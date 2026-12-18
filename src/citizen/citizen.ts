import { artwork, type AssetName } from "../catalog";
import { citizenParts, type CitizenPartName } from "../citizen-catalog";
export { citizenParts, type CitizenPartName } from "../citizen-catalog";

/** The official 40C3 sRGB palette: 0–11 plus A (light) and B (dark). */
export const palette = [
  { id: "0", name: "Primary green", hex: "#75b54b" },
  { id: "1", name: "Teal", hex: "#13aea3" },
  { id: "2", name: "Lavender", hex: "#999fcd" },
  { id: "3", name: "Lilac", hex: "#b78fbf" },
  { id: "4", name: "Magenta", hex: "#eb5d9d" },
  { id: "5", name: "Rose", hex: "#eb6f83" },
  { id: "6", name: "Orange", hex: "#f28931" },
  { id: "7", name: "Amber", hex: "#fab93e" },
  { id: "8", name: "Sage", hex: "#7eae83" },
  { id: "9", name: "Moss", hex: "#3b5831" },
  { id: "10", name: "Sand", hex: "#b69d93" },
  { id: "11", name: "Umber", hex: "#584744" },
  { id: "A", name: "Neutral light", hex: "#dfeed5" },
  { id: "B", name: "Dark", hex: "#031202" },
] as const;
export type PaletteColor = (typeof palette)[number];

export const citizenSlots = [
  { id: "body", label: "Body", folder: "Body", optional: false },
  { id: "head", label: "Head", folder: "Head", optional: false },
  { id: "eyes", label: "Eyes", folder: "Eyes", optional: true },
  { id: "nose", label: "Nose", folder: "Nose", optional: true },
  { id: "mouth", label: "Mouth", folder: "Mouth", optional: true },
  { id: "hair", label: "Hair", folder: "Hair", optional: true },
  { id: "hat", label: "Hat", folder: "Hat", optional: true },
] as const;
export type CitizenSlot = (typeof citizenSlots)[number]["id"];

const names = Object.keys(citizenParts) as CitizenPartName[];
/** Part names per folder, e.g. `citizenOptions("Head")` → `["Head/Head_Cat", …]`. */
export const citizenOptions = (folder: string) =>
  names.filter((name) => name.startsWith(`${folder}/`));
export const partLabel = (name: string) =>
  (name.split("/").pop() ?? name)
    .replace(/^(Body|Head|Hair|Hat|DecoHead|DecoBody)_/, "")
    .replace(/_/g, " ")
    .replace(/([a-z])(\d)/g, "$1 $2");

export type CitizenSpec = {
  body: CitizenPartName;
  head: CitizenPartName;
  eyes?: CitizenPartName | null;
  nose?: CitizenPartName | null;
  mouth?: CitizenPartName | null;
  hair?: CitizenPartName | null;
  hat?: CitizenPartName | null;
  decoHead?: readonly CitizenPartName[];
  decoBody?: readonly CitizenPartName[];
  /** Replaces the official primary green in every part. */
  main?: string;
  /** Replaces the official light neutral (eye whites, horns, highlights). */
  accent?: string;
  /** Replaces the official dark outline. */
  outline?: string;
  /** Square fill behind the citizen; `null` keeps it transparent. */
  background?: string | null;
  /** Lid colour of the sticker-covered laptop in front; omit for none. */
  laptop?: string | null;
  /** Twinkling stars around the head. */
  sparkles?: boolean;
  /** Official circuit pattern tiled behind the citizen. */
  pattern?: CitizenPattern | null;
  /** Pattern line colour (default: `main`) and opacity (default 0.35). */
  patternColor?: string;
  patternOpacity?: number;
  /** Pattern tile size multiplier (default 1 = 500 px tiles). */
  patternScale?: number;
  /** Pattern rotation in degrees around the canvas centre (default 0). */
  patternRotate?: number;
  /**
   * Per-layer offset/scale/rotation/mirror, applied around each part's own
   * placement centre after placement and inside the animation, so the head bob
   * still moves every head-side layer and blinking eyes squash in place.
   * Layers are independent: `head` moves only the head shape, not the face
   * parts or hair/hat on it (use `frame` to move the whole citizen).
   * `decoHead`/`decoBody` share one transform per slot, applied to each
   * decoration around its own centre. `laptop` (base, lid, stickers) pivots
   * around 500,845; `sparkles` around the canvas centre.
   */
  transforms?: Partial<Record<CitizenLayer, LayerTransform>>;
  /** Transforms the whole citizen (all but background and pattern) around 500,500. */
  frame?: LayerTransform;
  /**
   * Replaces the official primary green inside one layer only (overrides `main`
   * there). `laptop` tints the base and lid outline; `sparkles` tints every star.
   */
  tint?: Partial<Record<CitizenLayer, string>>;
  /** With `background` set: linear gradient from `background` to this colour. */
  backgroundTo?: string | null;
  /** Gradient direction in degrees, CSS-style (default 180 = top to bottom). */
  backgroundAngle?: number;
};

/** Offset (canvas units), scale, rotation (degrees) and horizontal mirror of a layer. */
export type LayerTransform = {
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
  flip?: boolean;
};
export type CitizenLayer =
  | "body"
  | "head"
  | "eyes"
  | "nose"
  | "mouth"
  | "hair"
  | "hat"
  | "decoHead"
  | "decoBody"
  | "laptop"
  | "sparkles";
export const citizenLayers: readonly CitizenLayer[] = [
  "body",
  "head",
  "eyes",
  "nose",
  "mouth",
  "hair",
  "hat",
  "decoHead",
  "decoBody",
  "laptop",
  "sparkles",
];
/** Slider ranges for `LayerTransform` fields; values outside are clamped. */
export const transformLimits = {
  x: { min: -500, max: 500, step: 1 },
  y: { min: -500, max: 500, step: 1 },
  scale: { min: 0.25, max: 3, step: 0.01 },
  rotate: { min: -180, max: 180, step: 1 },
} as const;

const clamp = (
  v: unknown,
  { min, max }: { min: number; max: number },
  fallback: number,
) =>
  typeof v === "number" && Number.isFinite(v)
    ? Math.min(max, Math.max(min, v))
    : fallback;
const normal = (t?: LayerTransform) => ({
  x: clamp(t?.x, transformLimits.x, 0),
  y: clamp(t?.y, transformLimits.y, 0),
  scale: clamp(t?.scale, transformLimits.scale, 1),
  rotate: clamp(t?.rotate, transformLimits.rotate, 0),
  flip: t?.flip === true,
});
/** True when the transform (after clamping) leaves a layer unchanged. */
export function isIdentity(t?: LayerTransform): boolean {
  const n = normal(t);
  return n.x === 0 && n.y === 0 && n.scale === 1 && n.rotate === 0 && !n.flip;
}
const num = (n: number) => String(+n.toFixed(3));
/** SVG transform for `t` around the pivot cx,cy; empty for the identity. */
function transformAt(t: LayerTransform | undefined, cx: number, cy: number) {
  if (isIdentity(t)) return "";
  const n = normal(t);
  const ops = [`translate(${num(cx + n.x)} ${num(cy + n.y)})`];
  if (n.rotate) ops.push(`rotate(${num(n.rotate)})`);
  if (n.scale !== 1 || n.flip)
    ops.push(`scale(${num(n.flip ? -n.scale : n.scale)} ${num(n.scale)})`);
  ops.push(`translate(${num(-cx)} ${num(-cy)})`);
  return ops.join(" ");
}
const wrapIn = (transform: string, inner: string) =>
  transform && inner ? `<g transform="${transform}">${inner}</g>` : inner;
/** Keeps user colour strings (or anything else a hand-edited link holds) from breaking out of an attribute. */
const safe = (c: unknown) => String(c).replace(/["'<>&]/g, "");
export const citizenPatterns = [
  "Assets/Patterns/Pattern0.svg",
  "Assets/Patterns/Pattern1.svg",
  "Assets/Patterns/Pattern2.svg",
  "Assets/Patterns/Pattern3.svg",
] as const satisfies readonly AssetName[];
export type CitizenPattern = (typeof citizenPatterns)[number];

/** The repo author's own citizen, built in the official Citizen Creator. */
export const defaultCitizen: CitizenSpec = {
  body: "Body/Body_Halfcircle",
  head: "Head/Head_Cat",
  eyes: "Eyes/Eyes0",
  nose: "Nose/Nose1",
  mouth: "Mouth/Mouth6",
  decoHead: ["Deco_Head/DecoHead_Horn", "Deco_Head/DecoHead_Blush"],
  main: "#75b54b",
  accent: "#dfeed5",
  outline: "#031202",
  background: "#b78fbf",
  laptop: "#031202",
  sparkles: true,
};

// Placement on a 1000×1000 canvas: centre x/y plus a target width (w), height (h) or scale (s).
// Adapted from sebastian-tschen/40c3-citizen-creator (CC0) so citizens line up with that tool.
type Place = {
  x: number;
  y: number;
  w?: number;
  h?: number;
  s?: number;
  back?: boolean;
};
const SLOT_PLACE: Record<string, Place> = {
  Head: { x: 500, y: 500, s: 0.5 },
  Body: { x: 500, y: 850, s: 0.5 },
  Hair: { x: 500, y: 320, w: 520 },
  Hat: { x: 500, y: 270, w: 480 },
  Eyes: { x: 500, y: 460, w: 300 },
  Nose: { x: 500, y: 548, h: 80 },
  Mouth: { x: 500, y: 630, w: 200 },
  Deco_Head: { x: 500, y: 480, w: 350 },
  Deco_Body: { x: 760, y: 820, h: 300 },
};
const PLACE: Record<string, Place> = {
  Head_Creature: { x: 490, y: 540, s: 0.5 },
  Head_Knight: { x: 500, y: 450, s: 0.5 },
  Head_Triangle: { x: 500, y: 440, s: 0.5 },
  Head_Unicorn: { x: 520, y: 500, s: 0.5 },
  Body_Cape: { x: 500, y: 890, s: 0.5 },
  Body_Ghost: { x: 500, y: 890, s: 0.5 },
  Body_Halfcircle: { x: 500, y: 860, s: 0.5 },
  Body_Jacket: { x: 500, y: 870, s: 0.5 },
  Body_Rectangle: { x: 500, y: 845, s: 0.5 },
  Body_Triangle: { x: 500, y: 900, s: 0.5 },
  Hair_Long: { x: 500, y: 590, w: 540 },
  Hair_Pony: { x: 520, y: 285, w: 270 },
  Hair_Pot: { x: 500, y: 310, w: 520 },
  Hair_Punk: { x: 500, y: 300, w: 600, back: true },
  Hat_Beanie: { x: 500, y: 240, w: 480 },
  Hat_Cap: { x: 500, y: 255, w: 480 },
  Hat_GNOME: { x: 500, y: 260, w: 480 },
  Hat_Helmet: { x: 500, y: 250, s: 0.5 },
  Hat_Large: { x: 500, y: 250, w: 760 },
  Nose1: { x: 500, y: 548, w: 120 },
  DecoHead_Beard0: { x: 500, y: 700, w: 340 },
  DecoHead_Beard1: { x: 500, y: 590, w: 260 },
  DecoHead_Beard2: { x: 500, y: 640, w: 420 },
  DecoHead_Blush: { x: 500, y: 560, w: 400 },
  DecoHead_Catears: { x: 500, y: 300, w: 560, back: true },
  DecoHead_Earrings0: { x: 500, y: 600, w: 600 },
  DecoHead_Earrings1: { x: 500, y: 600, w: 520 },
  DecoHead_Eyepatch: { x: 560, y: 465, w: 330 },
  DecoHead_Glasses: { x: 500, y: 465, w: 340 },
  DecoHead_Headset: { x: 500, y: 440, w: 520 },
  DecoHead_Horn: { x: 500, y: 190, h: 280 },
  DecoHead_Lemon: { x: 660, y: 300, w: 160 },
  DecoHead_Mask: { x: 500, y: 640, w: 410 },
  DecoHead_Meow: { x: 500, y: 590, w: 520 },
  DecoBody_Bell: { x: 500, y: 770, w: 90 },
  DecoBody_Collar: { x: 500, y: 800, w: 400 },
  DecoBody_Keyboard: { x: 500, y: 880, w: 600 },
  DecoBody_MagicWand: { x: 780, y: 780, h: 380 },
  DecoBody_Mate: { x: 780, y: 810, h: 320 },
  DecoBody_Music: { x: 760, y: 850, w: 300 },
  DecoBody_Paw: { x: 740, y: 840, h: 260 },
  DecoBody_Telephone: { x: 790, y: 810, h: 320 },
};

type Sticker = {
  asset: AssetName;
  x: number;
  y: number;
  w: number;
  color: string;
};
const STICKERS: Sticker[] = [
  {
    asset: "Assets/Logos/40C3_Logo_0.svg",
    x: 500,
    y: 800,
    w: 120,
    color: "#75b54b",
  },
  {
    asset: "Assets/Icons_Deco/Icon_Blinkenheart.svg",
    x: 320,
    y: 770,
    w: 110,
    color: "#eb6f83",
  },
  {
    asset: "Assets/Icons_Deco/Chaosknoten.svg",
    x: 680,
    y: 880,
    w: 100,
    color: "#13aea3",
  },
  {
    asset: "Assets/Icons_Deco/Star.svg",
    x: 330,
    y: 900,
    w: 66,
    color: "#fab93e",
  },
];
const STAR: AssetName = "Assets/Icons_Deco/Star.svg";
const SPARKS = [
  { x: 210, y: 210, w: 70, phase: 0, light: false },
  { x: 800, y: 300, w: 56, phase: 0.33, light: true },
  { x: 160, y: 520, w: 50, phase: 0.66, light: true },
  { x: 830, y: 130, w: 64, phase: 0.5, light: false },
];

/** Every source a spec needs, as registry keys (parts) or artwork keys (stickers, sparkles). */
export function citizenSources(spec: CitizenSpec): string[] {
  const keys: string[] = [spec.body, spec.head];
  for (const slot of ["eyes", "nose", "mouth", "hair", "hat"] as const) {
    const part = spec[slot];
    if (part) keys.push(part);
  }
  keys.push(...(spec.decoHead ?? []), ...(spec.decoBody ?? []));
  if (spec.laptop) keys.push(...STICKERS.map((s) => s.asset));
  if (spec.sparkles) keys.push(STAR);
  if (spec.pattern) keys.push(spec.pattern);
  return [...new Set(keys)];
}

const cache = new Map<string, Promise<string>>();
/** Loads SVG text for the given keys from the package's own asset URLs (no remote requests). */
export async function loadCitizenSources(
  keys: readonly string[],
): Promise<Record<string, string>> {
  const entries = await Promise.all(
    keys.map(async (key) => {
      const url =
        citizenParts[key as CitizenPartName] ?? artwork[key as AssetName];
      if (!url) throw new Error(`Unknown citizen source: ${key}`);
      let text = cache.get(url);
      if (!text) {
        text = fetch(url).then((r) => {
          if (!r.ok) throw new Error(`${r.status} ${url}`);
          return r.text();
        });
        cache.set(url, text);
      }
      return [key, await text] as const;
    }),
  );
  return Object.fromEntries(entries);
}

const COLOR_RE = /#[0-9a-f]{6}/gi;
function nest(
  svg: string,
  uid: string,
  box: { x: number; y: number; w?: number; h?: number; s?: number },
  colors: Record<string, string>,
) {
  // bundlers that inline small SVGs as data URLs (Vite's default) rewrite `"` to `'`
  const vb = /viewBox=["']([^"']+)["']/.exec(svg)?.[1] ?? "0 0 100 100";
  const [, , vw = 100, vh = 100] = vb.split(/[\s,]+/).map(Number);
  const s = box.s ?? (box.w ? box.w / vw : box.h ? box.h / vh : 1);
  const w = vw * s;
  const h = vh * s;
  const start = svg.indexOf(">", svg.indexOf("<svg")) + 1;
  const inner = svg
    .slice(start, svg.lastIndexOf("</svg>"))
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\sid=("[^"]*"|'[^']*')/g, "")
    .replace(
      /<style[^>]*>([\s\S]*?)<\/style>/g,
      (_, css: string) =>
        `<style>${css.replace(/\.([A-Za-z_][\w-]*)/g, `.${uid}-$1`)}</style>`,
    )
    .replace(
      /\sclass=(?:"([^"]*)"|'([^']*)')/g,
      (_, dq: string | undefined, sq: string | undefined) =>
        ` class="${(dq ?? sq ?? "")
          .split(/\s+/)
          .filter(Boolean)
          .map((c) => `${uid}-${c}`)
          .join(" ")}"`,
    )
    .replace(COLOR_RE, (c) => colors[c.toLowerCase()] ?? c);
  return `<svg x="${(box.x - w / 2).toFixed(2)}" y="${(box.y - h / 2).toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" viewBox="${vb}">${inner}</svg>`;
}

const around = (x: number, y: number, sx: number, sy: number) =>
  `translate(${x} ${y}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${-x} ${-y})`;

/**
 * Composes a citizen into one standalone 1000×1000 SVG document.
 * `t` (0–1) is the position in the animation loop: head bob, blink, heartbeat, sparkles.
 * Pure: pass the SVG text for every key from `citizenSources(spec)`.
 */
export function composeCitizen(
  spec: CitizenSpec,
  sources: Readonly<Record<string, string>>,
  t = 0,
): string {
  const main = safe(spec.main ?? "#75b54b");
  const colors: Record<string, string> = {
    "#75b54b": main,
    "#dfeed5": safe(spec.accent ?? "#dfeed5"),
    "#031202": safe(spec.outline ?? "#031202"),
  };
  const tints = spec.tint ?? {};
  const tf = spec.transforms ?? {};
  const colorsFor = (layer: CitizenLayer) =>
    tints[layer] ? { ...colors, "#75b54b": safe(tints[layer]) } : colors;
  let uid = 0;
  const part = (
    name: string | null | undefined,
    layer: CitizenLayer,
    wrap = (inner: string) => inner,
  ) => {
    if (!name) return "";
    const svg = sources[name];
    if (!svg) throw new Error(`Missing source for ${name}`);
    const [folder = "", file = ""] = name.split("/");
    const place = PLACE[file] ??
      SLOT_PLACE[folder] ?? { x: 500, y: 500, s: 0.5 };
    return wrapIn(
      transformAt(tf[layer], place.x, place.y),
      wrap(nest(svg, `c${uid++}`, place, colorsFor(layer))),
    );
  };
  const isBack = (name: string) => PLACE[name.split("/")[1] ?? ""]?.back;
  const decoHead = spec.decoHead ?? [];
  const backs = [spec.hair, ...decoHead].filter(
    (n): n is CitizenPartName => !!n && !!isBack(n),
  );
  const loop = 2 * Math.PI * t;
  const bob = 9 * Math.sin(2 * loop);
  const blink =
    t >= 0.7 && t < 0.8 ? Math.max(0.08, Math.abs(t - 0.75) * 20) : 1;
  const out: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">`,
  ];
  if (spec.background && spec.backgroundTo) {
    const a =
      ((clamp(spec.backgroundAngle, { min: -1e6, max: 1e6 }, 180) % 360) *
        Math.PI) /
      180;
    const dx = Math.sin(a);
    const dy = -Math.cos(a);
    const half = 500 * (Math.abs(dx) + Math.abs(dy));
    out.push(
      `<defs><linearGradient id="c40-citizen-background" gradientUnits="userSpaceOnUse" x1="${num(500 - dx * half)}" y1="${num(500 - dy * half)}" x2="${num(500 + dx * half)}" y2="${num(500 + dy * half)}">`,
      `<stop offset="0" stop-color="${safe(spec.background)}"/><stop offset="1" stop-color="${safe(spec.backgroundTo)}"/>`,
      `</linearGradient></defs>`,
      `<rect width="1000" height="1000" fill="url(#c40-citizen-background)"/>`,
    );
  } else if (spec.background)
    out.push(
      `<rect width="1000" height="1000" fill="${safe(spec.background)}"/>`,
    );
  if (spec.pattern) {
    const tile = sources[spec.pattern] ?? "";
    const [, , vw = 1, vh = 1] = (
      /viewBox=["']([^"']+)["']/.exec(tile)?.[1] ?? ""
    )
      .split(/[\s,]+/)
      .map(Number);
    const w = 500 * clamp(spec.patternScale, { min: 0.05, max: 20 }, 1);
    const turn = clamp(spec.patternRotate, { min: -360, max: 360 }, 0);
    const h = (w * vh) / vw;
    const recolor = Object.fromEntries(
      (tile.match(/#[0-9a-f]{6}/gi) ?? []).map((c) => [
        c.toLowerCase(),
        spec.patternColor ? safe(spec.patternColor) : main,
      ]),
    );
    out.push(
      `<defs><pattern id="c40-citizen-pattern" patternUnits="userSpaceOnUse" width="${num(w)}" height="${h.toFixed(2)}"${turn ? ` patternTransform="rotate(${num(turn)} 500 500)"` : ""}>`,
      nest(tile, `c${uid++}`, { x: w / 2, y: h / 2, w }, recolor),
      `</pattern></defs>`,
      `<rect width="1000" height="1000" fill="url(#c40-citizen-pattern)" opacity="${clamp(spec.patternOpacity, { min: 0, max: 1 }, 0.35)}"/>`,
    );
  }
  const frame = transformAt(spec.frame, 500, 500);
  if (frame) out.push(`<g transform="${frame}">`);
  if (spec.sparkles) {
    const stars: string[] = [];
    for (const sp of SPARKS) {
      const k = Math.max(0, Math.sin(2 * Math.PI * (t + sp.phase)));
      if (k < 0.05) continue;
      const star = tints.sparkles
        ? safe(tints.sparkles)
        : sp.light
          ? "#dfeed5"
          : "#fab93e";
      stars.push(
        `<g transform="${around(sp.x, sp.y, k, k)}">${nest(sources[STAR] ?? "", `c${uid++}`, { x: sp.x, y: sp.y, w: sp.w }, { "#75b54b": star })}</g>`,
      );
    }
    out.push(wrapIn(transformAt(tf.sparkles, 500, 500), stars.join("")));
  }
  const back = (n: CitizenPartName) =>
    part(n, n === spec.hair ? "hair" : "decoHead");
  out.push(`<g transform="translate(0 ${(bob / 3).toFixed(2)})">`);
  out.push(
    part(spec.body, "body"),
    ...(spec.decoBody ?? []).map((n) => part(n, "decoBody")),
    "</g>",
  );
  out.push(`<g transform="translate(0 ${bob.toFixed(2)})">`);
  out.push(
    ...backs.map(back),
    part(spec.head, "head"),
    part(spec.mouth, "mouth"),
    part(spec.nose, "nose"),
  );
  if (spec.eyes)
    out.push(
      part(
        spec.eyes,
        "eyes",
        (inner) => `<g transform="${around(500, 460, 1, blink)}">${inner}</g>`,
      ),
    );
  out.push(
    ...decoHead.filter((n) => !isBack(n)).map((n) => part(n, "decoHead")),
  );
  if (spec.hair && !isBack(spec.hair)) out.push(part(spec.hair, "hair"));
  out.push(part(spec.hat, "hat"), "</g>");
  if (spec.laptop) {
    const laptop: string[] = [];
    const edge = tints.laptop ? safe(tints.laptop) : main;
    const p = (t * 2) % 1;
    const beat =
      Math.exp(-((p - 0.1) ** 2) / 0.002) +
      0.6 * Math.exp(-((p - 0.25) ** 2) / 0.002);
    laptop.push(
      `<path d="M150 965 H850 L895 1000 H105 Z" fill="${edge}" opacity=".55" stroke="${edge}" stroke-width="10"/>`,
      `<rect x="185" y="690" width="630" height="285" rx="22" fill="${safe(spec.laptop)}" stroke="${edge}" stroke-width="10"/>`,
    );
    for (const st of STICKERS) {
      const k = st.asset.includes("Blinkenheart") ? 1 + 0.18 * beat : 1;
      laptop.push(
        `<g transform="${around(st.x, st.y, k, k)}">${nest(sources[st.asset] ?? "", `c${uid++}`, st, { "#75b54b": st.color })}</g>`,
      );
    }
    out.push(wrapIn(transformAt(tf.laptop, 500, 845), laptop.join("")));
  }
  if (frame) out.push("</g>");
  out.push("</svg>");
  return out.join("");
}

/** Data URL for an `<img>`: composed markup is only ever rendered as an image, never injected. */
export const citizenDataUrl = (svg: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/** A random but complete citizen; pass your own `random` for reproducible results. */
export function randomCitizen(random: () => number = Math.random): CitizenSpec {
  const pick = <T>(list: readonly T[]) =>
    list[Math.floor(random() * list.length)] as T;
  const maybe = (folder: string, chance: number) =>
    random() < chance ? pick(citizenOptions(folder)) : null;
  const colors = palette.filter((c) => c.id !== "B").map((c) => c.hex);
  const main = random() < 0.6 ? "#75b54b" : pick(colors);
  const decoHead = citizenOptions("Deco_Head").filter(() => random() < 0.12);
  return {
    body: pick(citizenOptions("Body")),
    head: pick(citizenOptions("Head")),
    eyes: pick(citizenOptions("Eyes")),
    nose: maybe("Nose", 0.7),
    mouth: pick(citizenOptions("Mouth")),
    hair: maybe("Hair", 0.3),
    hat: maybe("Hat", 0.3),
    decoHead,
    decoBody: random() < 0.3 ? [pick(citizenOptions("Deco_Body"))] : [],
    main,
    accent: "#dfeed5",
    outline: "#031202",
    background: pick(colors.filter((c) => c !== main)),
    laptop: random() < 0.4 ? "#031202" : null,
    sparkles: random() < 0.4,
  };
}
