// The citizen lives in the query string (`?c=<base64 JSON>`), so a link is
// the save file and it can sit next to the `#/generator` route. Dice locks ride
// along as `&l=part.head,color.main` (old links without `l` simply have no locks).
import {
  citizenItemLayer,
  citizenLayers,
  citizenParts,
  citizenPatterns,
  defaultCitizen,
  type CitizenSpec,
} from "../../../src";
import { decodeLocks, encodeLocks, type LockKey } from "./model";

export function encodeSpec(spec: CitizenSpec): string {
  return btoa(JSON.stringify(spec));
}

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const isObject = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
const inFolder = (v: unknown, folder: string): v is string =>
  typeof v === "string" &&
  v.startsWith(`${folder}/`) &&
  Object.hasOwn(citizenParts, v);
const SLOTS = {
  eyes: "Eyes",
  nose: "Nose",
  mouth: "Mouth",
  hair: "Hair",
  hat: "Hat",
} as const;
const COLOURS = ["main", "accent", "outline", "patternColor"] as const;
const NULLABLE_COLOURS = ["background", "backgroundTo", "laptop"] as const;
const NUMBERS = [
  "patternOpacity",
  "patternScale",
  "patternRotate",
  "backgroundAngle",
] as const;
const TRANSFORM_NUMBERS = ["x", "y", "scale", "rotate"] as const;
/** More than every item key there is (9 layers + 24 decorations). */
const ORDER_MAX = 64;

function cleanTransform(v: unknown) {
  if (!isObject(v)) return undefined;
  const out: Record<string, unknown> = { ...v };
  for (const k of TRANSFORM_NUMBERS)
    if (k in out && !Number.isFinite(out[k])) delete out[k];
  if ("flip" in out && typeof out.flip !== "boolean") delete out.flip;
  return out;
}

/**
 * A hand-edited or truncated link must not blank the stage or crash the page:
 * unknown parts fall back (required) or drop (optional), and colours, numbers,
 * tints, transforms and paint-order keys of the wrong type are dropped. Valid values and unknown
 * extra keys pass through untouched, so a link round-trips byte for byte.
 */
export function sanitizeSpec(raw: Record<string, unknown>): CitizenSpec {
  const s: Record<string, unknown> = { ...raw };
  if (!inFolder(s.body, "Body")) s.body = defaultCitizen.body;
  if (!inFolder(s.head, "Head")) s.head = defaultCitizen.head;
  for (const [slot, folder] of Object.entries(SLOTS))
    if (s[slot] != null && !inFolder(s[slot], folder)) s[slot] = null;
  for (const [key, folder] of [
    ["decoHead", "Deco_Head"],
    ["decoBody", "Deco_Body"],
  ] as const)
    if (key in s)
      s[key] = Array.isArray(s[key])
        ? [...new Set(s[key].filter((n) => inFolder(n, folder)))]
        : [];
  for (const key of COLOURS)
    if (key in s && !(typeof s[key] === "string" && HEX.test(s[key])))
      delete s[key];
  for (const key of NULLABLE_COLOURS)
    if (
      key in s &&
      s[key] !== null &&
      !(typeof s[key] === "string" && HEX.test(s[key]))
    )
      s[key] = null;
  for (const key of NUMBERS)
    if (key in s && !Number.isFinite(s[key])) delete s[key];
  if ("sparkles" in s && typeof s.sparkles !== "boolean")
    s.sparkles = !!s.sparkles;
  if (
    s.pattern != null &&
    !(citizenPatterns as readonly unknown[]).includes(s.pattern)
  )
    s.pattern = null;
  if ("tint" in s) {
    const tint = isObject(s.tint) ? s.tint : {};
    s.tint = Object.fromEntries(
      Object.entries(tint).filter(
        ([layer, hex]) =>
          (citizenLayers as readonly string[]).includes(layer) &&
          typeof hex === "string" &&
          HEX.test(hex),
      ),
    );
  }
  if ("partColors" in s) {
    const all = isObject(s.partColors) ? s.partColors : {};
    s.partColors = Object.fromEntries(
      Object.entries(all).flatMap(([layer, roles]) => {
        if (
          !(citizenLayers as readonly string[]).includes(layer) ||
          !isObject(roles)
        )
          return [];
        const clean = Object.fromEntries(
          Object.entries(roles).filter(
            ([role, hex]) =>
              (role === "main" || role === "accent" || role === "outline") &&
              typeof hex === "string" &&
              HEX.test(hex),
          ),
        );
        return Object.keys(clean).length ? [[layer, clean]] : [];
      }),
    );
  }
  if ("transforms" in s) {
    const all = isObject(s.transforms) ? s.transforms : {};
    s.transforms = Object.fromEntries(
      Object.entries(all).flatMap(([layer, t]) => {
        const clean = cleanTransform(t);
        return (citizenLayers as readonly string[]).includes(layer) && clean
          ? [[layer, clean]]
          : [];
      }),
    );
  }
  if ("decoTransforms" in s) {
    const all = isObject(s.decoTransforms) ? s.decoTransforms : {};
    s.decoTransforms = Object.fromEntries(
      Object.entries(all).flatMap(([name, t]) => {
        const clean = cleanTransform(t);
        return (inFolder(name, "Deco_Head") || inFolder(name, "Deco_Body")) &&
          clean
          ? [[name, clean]]
          : [];
      }),
    );
  }
  if ("frame" in s) {
    const frame = cleanTransform(s.frame);
    if (frame) s.frame = frame;
    else delete s.frame;
  }
  // paint order: known item keys only, each once, at most ORDER_MAX
  if ("order" in s) {
    if (Array.isArray(s.order))
      s.order = [
        ...new Set(
          s.order.filter(
            (k): k is string =>
              typeof k === "string" && citizenItemLayer(k) !== null,
          ),
        ),
      ].slice(0, ORDER_MAX);
    else delete s.order;
  }
  return s as CitizenSpec;
}

export function decodeSpec(raw: string | null): CitizenSpec | null {
  if (!raw) return null;
  try {
    // a `+` that arrived unescaped reads back as a space
    const parsed: unknown = JSON.parse(atob(raw.replace(/ /g, "+")));
    if (!isObject(parsed)) return null;
    // Only the two required parts fall back to the default citizen: merging the
    // whole default used to smuggle its horn, laptop and sparkles into links that
    // simply left those keys out.
    return sanitizeSpec(parsed);
  } catch {
    return null; // a broken link falls back to the default citizen
  }
}

const params = () => new URLSearchParams(window.location.search);
export const specFromUrl = () => decodeSpec(params().get("c"));
export const locksFromUrl = () => decodeLocks(params().get("l"));

/** The same URL with `?c=` (and `&l=` when anything is locked) set, route hash kept. */
export function urlWithSpec(
  spec: CitizenSpec,
  locks: ReadonlySet<LockKey> = new Set(),
): string {
  const url = new URL(window.location.href);
  const l = encodeLocks(locks);
  url.search =
    `?c=${encodeURIComponent(encodeSpec(spec))}` +
    (l ? `&l=${encodeURIComponent(l)}` : "");
  return url.href;
}
