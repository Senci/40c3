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
/** German words for the part names (and the slot words of numbered parts). */
const partWordsDe: Readonly<Record<string, string>> = {
  Eyes: "Augen",
  Mouth: "Mund",
  Nose: "Nase",
  Cape: "Umhang",
  Ghost: "Geist",
  Halfcircle: "Halbkreis",
  Jacket: "Jacke",
  Rectangle: "Rechteck",
  Triangle: "Dreieck",
  Cat: "Katze",
  Creature: "Kreatur",
  Knight: "Ritter",
  Round: "Rund",
  Skull: "Schädel",
  Squared: "Eckig",
  Unicorn: "Einhorn",
  Long: "Lang",
  Pony: "Pferdeschwanz",
  Pot: "Topfschnitt",
  Beanie: "Mütze",
  Cap: "Kappe",
  Helmet: "Helm",
  Large: "Groß",
  Beard: "Bart",
  Blush: "Wangenrot",
  Catears: "Katzenohren",
  Earrings: "Ohrringe",
  Eyepatch: "Augenklappe",
  Glasses: "Brille",
  Lemon: "Zitrone",
  Mask: "Maske",
  Meow: "Miau",
  Bell: "Glocke",
  Collar: "Halsband",
  Keyboard: "Tastatur",
  MagicWand: "Zauberstab",
  Music: "Musik",
  Paw: "Pfote",
  Telephone: "Telefon",
};
/**
 * A part's display name: `"Eyes/Eyes7"` → "Eyes 7", `"Head/Head_Skull"` → "Skull";
 * with `"de"` "Augen 7", "Schädel". Words without a translation (Hoodie, Punk,
 * GNOME, Agent DECKT, Mate, Horn, Headset) are the same in German.
 */
export const partLabel = (name: string, locale: "en" | "de" = "en") => {
  const label = (name.split("/").pop() ?? name)
    .replace(/^(Body|Head|Hair|Hat|DecoHead|DecoBody)_/, "")
    .replace(/_/g, " ")
    .replace(/([a-z])(\d)/g, "$1 $2");
  return locale === "de"
    ? label.replace(/[A-Za-z]+/g, (word) => partWordsDe[word] ?? word)
    : label;
};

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
  /**
   * Per-decoration placement, keyed by part name: applied around that item's
   * own (auto-laid-out) centre, inside the shared `decoHead`/`decoBody` slot
   * transform. Entries for parts that are not picked are ignored.
   */
  decoTransforms?: Partial<Record<CitizenPartName, LayerTransform>>;
  /** Transforms the whole citizen (all but background and pattern) around 500,500. */
  frame?: LayerTransform;
  /**
   * Recolours one layer only (overrides `main` there): the primary green, or for
   * parts without green their light neutral or dark lines (`citizenTintTarget`).
   * `laptop` tints the base and lid outline; `sparkles` tints every star.
   */
  tint?: Partial<Record<CitizenLayer, string>>;
  /**
   * Fine-grained per-layer colours: replaces one official colour role (`main` =
   * green fill, `accent` = light neutral, `outline` = dark lines) inside one
   * layer only. A `tint` wins on the role it targets.
   */
  partColors?: Partial<Record<CitizenLayer, CitizenPartColors>>;
  /** With `background` set: linear gradient from `background` to this colour. */
  backgroundTo?: string | null;
  /** Gradient direction in degrees, CSS-style (default 180 = top to bottom). */
  backgroundAngle?: number;
  /**
   * Paint order of the citizen's items, back to front (background and pattern
   * always stay behind). Keys are `CitizenItemKey`s: a layer name, or a
   * decoration's part name. Keys for parts that aren't picked are ignored, and
   * picked items the list leaves out keep their default place relative to their
   * default neighbours (see `citizenPaintOrder`). Omit for the default order.
   */
  order?: readonly CitizenItemKey[];
};

/**
 * One paintable item: a single-part layer (`"hair"`), `"sparkles"`,
 * `"laptop"`, or one decoration by its part name (`"Deco_Body/DecoBody_Mate"`).
 */
export type CitizenItemKey =
  | "sparkles"
  | "body"
  | "head"
  | "eyes"
  | "nose"
  | "mouth"
  | "hair"
  | "hat"
  | "laptop"
  | CitizenPartName;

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

/**
 * Decoration auto layout, so several decorations never pile up on one spot.
 *
 * Body decorations are either worn or held:
 * - Worn (`wornBodyDecos`: collar, bell, keyboard) keep their fixed spot.
 * - Held (everything else, including parts added later) fill hand slots in pick
 *   order, counting held items only: slot 0 is the right hand (the part's own
 *   placement, so a lone held item renders exactly as before), slot 1 the left
 *   hand (mirrored around x = 500 and flipped). Further items alternate right
 *   and left (mirrored) up an arc around the citizen (centre 500,560, radius
 *   360): row 1 at 10° above horizontal (shoulder height, clear of tall
 *   items in the hands), row 2 at 42°, row 3+ another 32° up each (at most
 *   85°). Each row is a bit
 *   smaller and tilted further outwards. Those boxes are kept on the canvas and
 *   pulled inwards until they fit the avatar circle (radius 500), so the
 *   round crop never cuts them off.
 *
 * Head decorations sit in spots (face: glasses/eyepatch; top: horn/lemon/
 * catears; ears: earrings/headset; chin: beards/mask/meow/blush). Pieces that
 * are drawn to combine (moustache over beard, mask over beard, blush under
 * whiskers) stay layered. Pairs that would cover each other get a fixed nudge
 * (`HEAD_NUDGES`): the glasses go up on the forehead under an eyepatch, the
 * lemon tilts off the horn tip or the cat ear, the second pair of earrings
 * hangs lower. A decoration picked alone, or without its partner, keeps its
 * default placement.
 *
 * `spec.decoTransforms[name]` then moves one item around its laid-out centre,
 * and `spec.transforms.decoHead/decoBody` moves every item of the slot.
 */
export const wornBodyDecos: readonly CitizenPartName[] = [
  "Deco_Body/DecoBody_Bell",
  "Deco_Body/DecoBody_Collar",
  "Deco_Body/DecoBody_Keyboard",
];
/** Row ≥ 1 of the held-item arc: angle (degrees below horizontal), size, tilt. */
const heldSlot = (row: number) => ({
  angle: Math.max(-85, -10 - 32 * (row - 1)),
  k: Math.max(0.5, 0.82 - 0.1 * row),
  r: Math.min(40, 6 + 10 * row),
});
const ARC = { x: 500, y: 560, radius: 360 };
type Nudge = {
  when: readonly string[];
  dx: number;
  dy: number;
  k?: number;
  r?: number;
};
const HEAD_NUDGES: Record<string, Nudge> = {
  DecoHead_Glasses: { when: ["DecoHead_Eyepatch"], dx: 0, dy: -140, k: 0.85 },
  DecoHead_Lemon: {
    when: ["DecoHead_Catears"],
    dx: -10,
    dy: 70,
    k: 0.85,
    r: -15,
  },
  DecoHead_Earrings1: { when: ["DecoHead_Earrings0"], dx: 0, dy: -50, k: 0.85 },
};

const placeOf = (name: string): Place => {
  const [folder = "", file = ""] = name.split("/");
  return PLACE[file] ?? SLOT_PLACE[folder] ?? { x: 500, y: 500, s: 0.5 };
};
const viewBoxSize = (svg: string) => {
  const [, , vw = 100, vh = 100] = (
    /viewBox=["']([^"']+)["']/.exec(svg)?.[1] ?? "0 0 100 100"
  )
    .split(/[\s,]+/)
    .map(Number);
  return { vw, vh };
};
/**
 * `p` moved to x/y and resized by `k`, its box kept on the 1000 canvas and, with
 * `round`, pulled towards the centre until its corners fit the avatar circle.
 */
function moved(
  p: Place,
  x: number,
  y: number,
  k: number,
  svg = "",
  round = false,
): Place {
  const out: Place = { ...p };
  if (p.w) out.w = p.w * k;
  if (p.h) out.h = p.h * k;
  if (p.s) out.s = p.s * k;
  const { vw, vh } = viewBoxSize(svg);
  const s = out.s ?? (out.w ? out.w / vw : out.h ? out.h / vh : 1);
  const w = vw * s;
  const h = vh * s;
  if (round)
    // pull the farthest corner inside the avatar circle (radius 500)
    for (let i = 0; i < 4; i++) {
      const d = Math.hypot(x - 500, y - 500);
      const over =
        Math.hypot(Math.abs(x - 500) + w / 2, Math.abs(y - 500) + h / 2) - 500;
      if (over <= 0 || d === 0) break;
      const t = Math.max(0, d - over) / d;
      x = 500 + (x - 500) * t;
      y = 500 + (y - 500) * t;
    }
  const fit = (c: number, size: number) =>
    size >= 1000 ? 500 : Math.min(1000 - size / 2, Math.max(size / 2, c));
  out.x = Math.round(fit(x, w));
  out.y = Math.round(fit(y, h));
  return out;
}
type Laid = { place: Place; rotate: number; flip: boolean };
/** Where each picked decoration goes; parts missing from the map keep their default. */
function decoLayout(
  spec: CitizenSpec,
  sources: Readonly<Record<string, string>>,
): Map<string, Laid> {
  const out = new Map<string, Laid>();
  let held = 0;
  for (const name of spec.decoBody ?? []) {
    if (wornBodyDecos.includes(name)) continue;
    const i = held++;
    if (i === 0) continue;
    const left = i % 2 === 1;
    const row = Math.floor(i / 2);
    const base = placeOf(name);
    if (row === 0) {
      out.set(name, {
        place: { ...base, x: 1000 - base.x },
        rotate: 0,
        flip: true,
      });
      continue;
    }
    const slot = heldSlot(row);
    const a = (slot.angle * Math.PI) / 180;
    const x = ARC.x + ARC.radius * Math.cos(a);
    out.set(name, {
      place: moved(
        base,
        left ? 1000 - x : x,
        ARC.y + ARC.radius * Math.sin(a),
        slot.k,
        sources[name],
        true,
      ),
      rotate: left ? -slot.r : slot.r,
      flip: left,
    });
  }
  const files = new Set(
    (spec.decoHead ?? []).map((n) => n.split("/")[1] ?? ""),
  );
  for (const name of spec.decoHead ?? []) {
    const nudge = HEAD_NUDGES[name.split("/")[1] ?? ""];
    if (!nudge?.when.some((w) => files.has(w))) continue;
    const base = placeOf(name);
    out.set(name, {
      place: moved(
        base,
        base.x + nudge.dx,
        base.y + nudge.dy,
        nudge.k ?? 1,
        sources[name],
      ),
      rotate: nudge.r ?? 0,
      flip: false,
    });
  }
  return out;
}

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

/** The three official colours a part can use, by role. */
export const citizenColorRoles = {
  main: "#75b54b",
  accent: "#dfeed5",
  outline: "#031202",
} as const;
export type CitizenColorRole = keyof typeof citizenColorRoles;
export type CitizenPartColors = Partial<Record<CitizenColorRole, string>>;

/** The colour roles one part's SVG source actually uses, in role order. */
export function citizenColorRolesOf(svg: string): CitizenColorRole[] {
  const text = svg.toLowerCase();
  return (Object.keys(citizenColorRoles) as CitizenColorRole[]).filter((r) =>
    text.includes(citizenColorRoles[r]),
  );
}

/**
 * The official colour a layer tint replaces in one part's SVG source. Parts with
 * the primary green tint that; parts without it (eyes, hair, most face parts and
 * many decorations) tint their light neutral instead, and noses, mouths and
 * line-only parts their dark lines, so a tint always changes something visible.
 * `null` for a source that uses none of the three official colours.
 */
export function citizenTintTarget(
  svg: string,
  layer: CitizenLayer,
): "#75b54b" | "#dfeed5" | "#031202" | null {
  const has = (hex: string) => svg.toLowerCase().includes(hex);
  if (has("#75b54b")) return "#75b54b";
  const order =
    layer === "nose" || layer === "mouth"
      ? (["#031202", "#dfeed5"] as const)
      : (["#dfeed5", "#031202"] as const);
  return order.find(has) ?? null;
}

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

const SINGLE_ITEMS: readonly string[] = [
  "sparkles",
  "body",
  "head",
  "eyes",
  "nose",
  "mouth",
  "hair",
  "hat",
  "laptop",
];
/**
 * The layer an item key belongs to (`"Deco_Head/DecoHead_Horn"` → `"decoHead"`),
 * or `null` for anything that is not a valid `CitizenItemKey`.
 */
export function citizenItemLayer(key: string): CitizenLayer | null {
  if (SINGLE_ITEMS.includes(key)) return key as CitizenLayer;
  if (!Object.hasOwn(citizenParts, key)) return null;
  if (key.startsWith("Deco_Head/")) return "decoHead";
  if (key.startsWith("Deco_Body/")) return "decoBody";
  return null;
}
const isBackPart = (name: string) => !!PLACE[name.split("/")[1] ?? ""]?.back;

/** The built-in back-to-front order of the items a spec actually shows. */
function defaultPaintOrder(spec: CitizenSpec): CitizenItemKey[] {
  const decoHead = spec.decoHead ?? [];
  const out: CitizenItemKey[] = [];
  if (spec.sparkles) out.push("sparkles");
  out.push("body", ...(spec.decoBody ?? []));
  // hair styles and head decorations that sit behind the head (Punk, cat ears)
  if (spec.hair && isBackPart(spec.hair)) out.push("hair");
  out.push(...decoHead.filter(isBackPart), "head");
  if (spec.mouth) out.push("mouth");
  if (spec.nose) out.push("nose");
  if (spec.eyes) out.push("eyes");
  out.push(...decoHead.filter((n) => !isBackPart(n)));
  if (spec.hair && !isBackPart(spec.hair)) out.push("hair");
  if (spec.hat) out.push("hat");
  if (spec.laptop) out.push("laptop");
  return [...new Set(out)];
}

/**
 * The effective back-to-front paint order of a spec's items (background and
 * pattern excluded: they always stay behind). Without `spec.order` this is the
 * built-in order: sparkles, body, body decorations, back hair/head decorations,
 * head, mouth, nose, eyes, head decorations, hair, hat, laptop. With it, the
 * listed keys that are present keep their listed order; keys of parts that are
 * not picked are dropped, and present items the list leaves out (a decoration
 * added later) slot in right after their nearest default predecessor, or at
 * the very back if they have none. Pure; needs no sources.
 */
export function citizenPaintOrder(spec: CitizenSpec): CitizenItemKey[] {
  const base = defaultPaintOrder(spec);
  if (!spec.order) return base;
  const present = new Set<string>(base);
  const out = [
    ...new Set(spec.order.filter((k) => present.has(k))),
  ] as CitizenItemKey[];
  base.forEach((key, i) => {
    if (out.includes(key)) return;
    let at = 0;
    for (let j = i - 1; j >= 0; j--) {
      const p = out.indexOf(base[j]!);
      if (p >= 0) {
        at = p + 1;
        break;
      }
    }
    out.splice(at, 0, key);
  });
  return out;
}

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
  const layout = decoLayout(spec, sources);
  const colorsFor = (layer: CitizenLayer, svg: string) => {
    const own = spec.partColors?.[layer];
    const target = tints[layer] ? citizenTintTarget(svg, layer) : null;
    if (!target && !own) return colors;
    const out = { ...colors };
    if (own)
      for (const role of Object.keys(citizenColorRoles) as CitizenColorRole[])
        if (own[role]) out[citizenColorRoles[role]] = safe(own[role]);
    if (target) out[target] = safe(tints[layer]!);
    return out;
  };
  let uid = 0;
  const part = (
    name: string | null | undefined,
    layer: CitizenLayer,
    wrap = (inner: string) => inner,
  ) => {
    if (!name) return "";
    const svg = sources[name];
    if (!svg) throw new Error(`Missing source for ${name}`);
    const deco = layer === "decoHead" || layer === "decoBody";
    const laid = deco ? layout.get(name) : undefined;
    const place = laid?.place ?? placeOf(name);
    let inner = wrap(nest(svg, `c${uid++}`, place, colorsFor(layer, svg)));
    if (deco) {
      const at = (t: LayerTransform | undefined) =>
        transformAt(t, place.x, place.y);
      inner = wrapIn(at(laid), inner);
      inner = wrapIn(at(spec.decoTransforms?.[name as CitizenPartName]), inner);
    }
    return wrapIn(transformAt(tf[layer], place.x, place.y), inner);
  };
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
  const sparkles = () => {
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
    return wrapIn(transformAt(tf.sparkles, 500, 500), stars.join(""));
  };
  const laptop = () => {
    const parts: string[] = [];
    const edge = tints.laptop ? safe(tints.laptop) : main;
    const p = (t * 2) % 1;
    const beat =
      Math.exp(-((p - 0.1) ** 2) / 0.002) +
      0.6 * Math.exp(-((p - 0.25) ** 2) / 0.002);
    parts.push(
      `<path d="M150 965 H850 L895 1000 H105 Z" fill="${edge}" opacity=".55" stroke="${edge}" stroke-width="10"/>`,
      `<rect x="185" y="690" width="630" height="285" rx="22" fill="${safe(spec.laptop)}" stroke="${edge}" stroke-width="10"/>`,
    );
    for (const st of STICKERS) {
      const k = st.asset.includes("Blinkenheart") ? 1 + 0.18 * beat : 1;
      parts.push(
        `<g transform="${around(st.x, st.y, k, k)}">${nest(sources[st.asset] ?? "", `c${uid++}`, st, { "#75b54b": st.color })}</g>`,
      );
    }
    return wrapIn(transformAt(tf.laptop, 500, 845), parts.join(""));
  };
  const item = (key: CitizenItemKey): string => {
    switch (key) {
      case "sparkles":
        return sparkles();
      case "laptop":
        return laptop();
      case "eyes":
        return part(
          spec.eyes,
          "eyes",
          (inner) =>
            `<g transform="${around(500, 460, 1, blink)}">${inner}</g>`,
        );
      case "body":
      case "head":
      case "nose":
      case "mouth":
      case "hair":
      case "hat":
        return part(spec[key], key);
      default:
        return part(key, citizenItemLayer(key) ?? "decoHead");
    }
  };
  // Body-side items bob a third as much as head-side ones; consecutive items of
  // one side share a group, so the default order yields exactly two groups.
  const sideOf = (key: CitizenItemKey) =>
    key === "sparkles" || key === "laptop"
      ? null
      : key === "body" || citizenItemLayer(key) === "decoBody"
        ? "body"
        : "head";
  let open: "body" | "head" | null = null;
  for (const key of citizenPaintOrder(spec)) {
    const side = sideOf(key);
    if (side !== open || side === null) {
      if (open !== null) out.push("</g>");
      if (side !== null)
        out.push(
          `<g transform="translate(0 ${(side === "body" ? bob / 3 : bob).toFixed(2)})">`,
        );
      open = side;
    }
    out.push(item(key));
  }
  if (open !== null) out.push("</g>");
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
