// Pure generator logic: rail items, lock keys, dice merging, Mutate, change descriptions.
import {
  citizenItemLayer,
  citizenOptions,
  citizenPaintOrder,
  hexToHsv,
  hsvToHex,
  isIdentity,
  palette,
  partLabel,
  transformLimits,
  type CitizenItemKey,
  type CitizenColorRole,
  type CitizenLayer,
  type CitizenPartColors,
  type CitizenPartName,
  type CitizenSpec,
  type LayerTransform,
} from "../../../src";
import { getLang } from "../../i18n";
import { generatorCopy, type GeneratorCopy } from "./copy";

/** The generator strings in the current site language (labels read it lazily). */
const msg = (): GeneratorCopy => generatorCopy[getLang()];

/** What the rail can select: every citizen layer, plus global colours and the scene. */
export type ItemId = CitizenLayer | "colours" | "scene";

type PartSlot = "body" | "head" | "eyes" | "nose" | "mouth" | "hair" | "hat";
type DecoSlot = "decoHead" | "decoBody";
export type LayerInfo = {
  id: CitizenLayer;
  label: string;
  /** Catalogue folder for part layers. */
  folder?: string;
  optional?: boolean;
  multiple?: boolean;
};

export const layers: readonly LayerInfo[] = [
  {
    id: "body",
    get label() {
      return msg().items.body;
    },
    folder: "Body",
  },
  {
    id: "head",
    get label() {
      return msg().items.head;
    },
    folder: "Head",
  },
  {
    id: "eyes",
    get label() {
      return msg().items.eyes;
    },
    folder: "Eyes",
    optional: true,
  },
  {
    id: "nose",
    get label() {
      return msg().items.nose;
    },
    folder: "Nose",
    optional: true,
  },
  {
    id: "mouth",
    get label() {
      return msg().items.mouth;
    },
    folder: "Mouth",
    optional: true,
  },
  {
    id: "hair",
    get label() {
      return msg().items.hair;
    },
    folder: "Hair",
    optional: true,
  },
  {
    id: "hat",
    get label() {
      return msg().items.hat;
    },
    folder: "Hat",
    optional: true,
  },
  {
    id: "decoHead",
    get label() {
      return msg().items.decoHead;
    },
    folder: "Deco_Head",
    multiple: true,
  },
  {
    id: "decoBody",
    get label() {
      return msg().items.decoBody;
    },
    folder: "Deco_Body",
    multiple: true,
  },
  {
    id: "laptop",
    get label() {
      return msg().items.laptop;
    },
  },
  {
    id: "sparkles",
    get label() {
      return msg().items.sparkles;
    },
  },
];
export const items: readonly { id: ItemId; label: string }[] = [
  ...layers,
  {
    id: "colours",
    get label() {
      return msg().items.colours;
    },
  },
  {
    id: "scene",
    get label() {
      return msg().items.scene;
    },
  },
];
export const itemLabel = (id: ItemId) =>
  items.find((i) => i.id === id)?.label ?? id;
export const layerInfo = (id: ItemId) => layers.find((l) => l.id === id);
export const isLayer = (id: ItemId): id is CitizenLayer =>
  id !== "colours" && id !== "scene";

export const OFFICIAL = {
  main: "#75b54b",
  accent: "#dfeed5",
  outline: "#031202",
} as const;
export const NONE = "none";

const PART_SLOTS: readonly string[] = [
  "body",
  "head",
  "eyes",
  "nose",
  "mouth",
  "hair",
  "hat",
];
const isPartSlot = (id: string): id is PartSlot => PART_SLOTS.includes(id);
const isDeco = (id: string): id is DecoSlot =>
  id === "decoHead" || id === "decoBody";

/* ----------------------------------------------------------------- locks */

export type ColourKey = "main" | "accent" | "outline";
export type SceneKey =
  "background" | "pattern" | "laptop" | "sparkles" | "frame" | "order";
/**
 * One lockable option. Dice, Mutate and per-row dice leave locked options alone.
 * `part.*` = the part choice, `tint.*` / `place.*` = a layer's tint / placement.
 */
export type LockKey =
  | `part.${PartSlot | DecoSlot}`
  | `color.${ColourKey}`
  | `tint.${CitizenLayer}`
  | `place.${CitizenLayer}`
  | `scene.${SceneKey}`;

/** The keys behind one rail row, in display order. */
export function rowKeys(id: ItemId): LockKey[] {
  if (id === "colours") return ["color.main", "color.accent", "color.outline"];
  if (id === "scene")
    return ["scene.background", "scene.pattern", "scene.frame", "scene.order"];
  const own: LockKey =
    id === "laptop" || id === "sparkles" ? `scene.${id}` : `part.${id}`;
  return [own, `tint.${id}`, `place.${id}`];
}
export const allLockKeys: readonly LockKey[] = items.flatMap((i) =>
  rowKeys(i.id),
);
const lockKeySet = new Set<string>(allLockKeys);
export const isLockKey = (s: string): s is LockKey => lockKeySet.has(s);

/** Human name of a lock key, e.g. "Head part", "Skin colour", "Head placement". */
export function lockName(key: LockKey): string {
  const [kind = "", what = ""] = key.split(".");
  if (kind === "color")
    return msg().lockName.colour(msg().colourNames[what as ColourKey]);
  if (kind === "scene")
    return what === "laptop" || what === "sparkles"
      ? itemLabel(what)
      : msg().sceneNames[what as "background" | "pattern" | "frame" | "order"];
  const label = itemLabel(what as ItemId);
  return kind === "part"
    ? msg().lockName.part(label)
    : kind === "tint"
      ? msg().lockName.tint(label)
      : msg().lockName.place(label);
}

type Mutable = { -readonly [K in keyof CitizenSpec]: CitizenSpec[K] };
function copyField<K extends keyof CitizenSpec>(
  to: Mutable,
  from: CitizenSpec,
  key: K,
) {
  if (from[key] !== undefined) to[key] = from[key];
  else delete to[key];
}
const SCENE_FIELDS: Record<SceneKey, readonly (keyof CitizenSpec)[]> = {
  background: ["background", "backgroundTo", "backgroundAngle"],
  pattern: [
    "pattern",
    "patternColor",
    "patternOpacity",
    "patternScale",
    "patternRotate",
  ],
  laptop: ["laptop"],
  sparkles: ["sparkles"],
  frame: ["frame"],
  order: ["order"],
};

/** Copy the fields behind one lock key from `from` into a copy of `to`. */
export function copyKey(
  to: CitizenSpec,
  from: CitizenSpec,
  key: LockKey,
): CitizenSpec {
  const out: Mutable = { ...to };
  const [kind = "", what = ""] = key.split(".");
  if (kind === "part" || kind === "color")
    copyField(out, from, what as keyof CitizenSpec);
  else if (kind === "tint") {
    const layer = what as CitizenLayer;
    return withPartColors(
      withTint(out, layer, from.tint?.[layer] ?? null),
      layer,
      from.partColors?.[layer],
    );
  } else if (kind === "place") {
    const layer = what as CitizenLayer;
    const placed = withTransform(out, layer, from.transforms?.[layer] ?? null);
    return isDeco(layer) ? copyDecoSlot(placed, from, layer) : placed;
  } else
    for (const f of SCENE_FIELDS[what as SceneKey] ?? [])
      copyField(out, from, f);
  return out;
}

const same = (a: unknown, b: unknown) =>
  JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const fieldsOf = (spec: CitizenSpec, key: LockKey) =>
  copyKey({} as CitizenSpec, spec, key);
/** The lock keys whose options differ between two specs. */
export const changedKeys = (a: CitizenSpec, b: CitizenSpec) =>
  allLockKeys.filter((k) => !same(fieldsOf(a, k), fieldsOf(b, k)));

/** `rolled` with every locked option taken back from `current`. */
export function applyLocks(
  rolled: CitizenSpec,
  current: CitizenSpec,
  locks: ReadonlySet<LockKey>,
): CitizenSpec {
  let out = rolled;
  for (const key of locks) out = copyKey(out, current, key);
  return out;
}

// Locks travel in the link as `&l=part.head,color.main`; unknown names are ignored.
export const encodeLocks = (locks: ReadonlySet<LockKey>) =>
  allLockKeys.filter((k) => locks.has(k)).join(",");
export const decodeLocks = (raw: string | null): Set<LockKey> =>
  new Set(
    (raw ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(isLockKey),
  );

/* ------------------------------------------------------------- summaries */

/** Short "what is there" text for a rail row, e.g. "Cat" or "2 picked". */
export function summary(spec: CitizenSpec, id: ItemId): string {
  if (isPartSlot(id)) {
    const part = spec[id];
    return part ? partLabel(part, getLang()) : msg().summary.none;
  }
  if (isDeco(id)) {
    const list = spec[id] ?? [];
    if (list.length === 0) return msg().summary.none;
    return list.length === 1
      ? partLabel(list[0]!, getLang())
      : msg().summary.picked(list.length);
  }
  const { on, off } = msg().summary;
  if (id === "laptop") return spec.laptop ? on : off;
  if (id === "sparkles") return spec.sparkles ? on : off;
  if (id === "colours") return spec.main ?? OFFICIAL.main;
  if (!spec.background) return msg().summary.transparent;
  return spec.backgroundTo ? msg().summary.gradient : msg().summary.solid;
}

/** Tweaked beyond the part choice: placement, tint, custom colours, framing. */
export function changed(spec: CitizenSpec, id: ItemId): boolean {
  if (isLayer(id))
    return (
      !isIdentity(spec.transforms?.[id]) ||
      !!spec.tint?.[id] ||
      !!spec.partColors?.[id] ||
      (isDeco(id) &&
        (spec[id] ?? []).some((n) => !isIdentity(spec.decoTransforms?.[n])))
    );
  if (id === "colours")
    return (
      (spec.main ?? OFFICIAL.main) !== OFFICIAL.main ||
      (spec.accent ?? OFFICIAL.accent) !== OFFICIAL.accent ||
      (spec.outline ?? OFFICIAL.outline) !== OFFICIAL.outline
    );
  return !isIdentity(spec.frame);
}

/** "Head", "Head and Eyes" or "4 things" — for undo/redo announcements. */
export function describeChange(a: CitizenSpec, b: CitizenSpec): string {
  const keys = changedKeys(a, b);
  const rows = items.filter((i) => rowKeys(i.id).some((k) => keys.includes(k)));
  const t = msg().change;
  if (keys.length === 1 && keys[0] === "scene.order")
    return msg().sceneNames.order;
  if (rows.length === 0) return t.nothing;
  if (rows.length === 1) return rows[0]!.label;
  if (rows.length === 2) return t.two(rows[0]!.label, rows[1]!.label);
  return t.many(rows.length);
}

/** True if any value is exactly 42 (or 0.42, shown as 42 %), or a colour is #424242. */
export function hasAnswer(spec: CitizenSpec): boolean {
  let hit = false;
  JSON.stringify(spec, (_key, v: unknown) => {
    if (typeof v === "number" && (v === 42 || v === 0.42)) hit = true;
    if (typeof v === "string" && v.toLowerCase() === "#424242") hit = true;
    return v;
  });
  return hit;
}

/* ------------------------------------------------------------ transforms */

/** Drop default fields so links stay short and "changed" stays honest. */
export function cleanTransform(t: LayerTransform): LayerTransform | undefined {
  const out: LayerTransform = {};
  if (t.x) out.x = Math.round(t.x);
  if (t.y) out.y = Math.round(t.y);
  if (t.scale !== undefined && t.scale !== 1)
    out.scale = Math.round(t.scale * 100) / 100;
  if (t.rotate) out.rotate = Math.round(t.rotate);
  if (t.flip) out.flip = true;
  return isIdentity(out) ? undefined : out;
}

export function withTransform(
  spec: CitizenSpec,
  layer: CitizenLayer,
  patch: LayerTransform | null,
): CitizenSpec {
  const next = { ...(spec.transforms ?? {}) };
  const t = patch && cleanTransform({ ...next[layer], ...patch });
  if (t) next[layer] = t;
  else delete next[layer];
  const out: CitizenSpec = { ...spec, transforms: next };
  if (Object.keys(next).length === 0) delete out.transforms;
  return out;
}

export function withFrame(
  spec: CitizenSpec,
  patch: LayerTransform | null,
): CitizenSpec {
  const t = patch && cleanTransform({ ...spec.frame, ...patch });
  const out = { ...spec };
  if (t) out.frame = t;
  else delete out.frame;
  return out;
}

/* ------------------------------------------------- per-item decorations */

type DecoTransforms = NonNullable<CitizenSpec["decoTransforms"]>;
/** The decoration slot a part belongs to. */
export const decoSlotOf = (name: string): DecoSlot =>
  name.startsWith("Deco_Head/") ? "decoHead" : "decoBody";
function setDecoTransforms(
  spec: CitizenSpec,
  entries: [string, LayerTransform][],
): CitizenSpec {
  const out = { ...spec };
  if (entries.length)
    out.decoTransforms = Object.fromEntries(entries) as DecoTransforms;
  else delete out.decoTransforms;
  return out;
}
const decoEntries = (spec: CitizenSpec) =>
  Object.entries(spec.decoTransforms ?? {}) as [string, LayerTransform][];

/** Patch (or with `null` reset) one decoration's own placement. */
export function withDecoTransform(
  spec: CitizenSpec,
  name: CitizenPartName,
  patch: LayerTransform | null,
): CitizenSpec {
  const t =
    patch && cleanTransform({ ...spec.decoTransforms?.[name], ...patch });
  const rest = decoEntries(spec).filter(([n]) => n !== name);
  return setDecoTransforms(spec, t ? [...rest, [name, t]] : rest);
}

/** `to` with one slot's per-item placements taken from `from` (others kept). */
function copyDecoSlot(
  to: CitizenSpec,
  from: CitizenSpec,
  slot: DecoSlot,
): CitizenSpec {
  return setDecoTransforms(to, [
    ...decoEntries(to).filter(([n]) => decoSlotOf(n) !== slot),
    ...decoEntries(from).filter(([n]) => decoSlotOf(n) === slot),
  ]);
}

/** Drops per-item placements of decorations that are no longer picked. */
export function pruneDecoTransforms(spec: CitizenSpec): CitizenSpec {
  if (!spec.decoTransforms) return spec;
  const picked = new Set<string>([
    ...(spec.decoHead ?? []),
    ...(spec.decoBody ?? []),
  ]);
  const keep = decoEntries(spec).filter(([n]) => picked.has(n));
  return keep.length === decoEntries(spec).length
    ? spec
    : setDecoTransforms(spec, keep);
}

/**
 * The decoration the Place tab and Move drag edit in a slot: the chosen one while
 * it is still picked and the slot holds more than one, else `null` (= all items).
 */
export function decoTarget(
  spec: CitizenSpec,
  id: ItemId,
  chosen: CitizenPartName | null | undefined,
): CitizenPartName | null {
  if (!isDeco(id) || !chosen) return null;
  const list = spec[id] ?? [];
  return list.length > 1 && list.includes(chosen) ? chosen : null;
}

export function withTint(
  spec: CitizenSpec,
  layer: CitizenLayer,
  hex: string | null,
): CitizenSpec {
  const next = { ...(spec.tint ?? {}) };
  if (hex) next[layer] = hex;
  else delete next[layer];
  const out: CitizenSpec = { ...spec, tint: next };
  if (Object.keys(next).length === 0) delete out.tint;
  return out;
}

/** Sets (or with `null` clears) one colour role inside one layer. */
export function withPartColor(
  spec: CitizenSpec,
  layer: CitizenLayer,
  role: CitizenColorRole,
  hex: string | null,
): CitizenSpec {
  const roles = { ...(spec.partColors?.[layer] ?? {}) };
  if (hex) roles[role] = hex;
  else delete roles[role];
  return withPartColors(spec, layer, roles);
}

/** Replaces every fine-grained colour of one layer (empty = none). */
export function withPartColors(
  spec: CitizenSpec,
  layer: CitizenLayer,
  roles: CitizenPartColors | null | undefined,
): CitizenSpec {
  const next = { ...(spec.partColors ?? {}) };
  if (roles && Object.keys(roles).length) next[layer] = { ...roles };
  else delete next[layer];
  const out: CitizenSpec = { ...spec, partColors: next };
  if (Object.keys(next).length === 0) delete out.partColors;
  return out;
}

/** Layers with a tint or any fine-grained colour. */
export const recoloured = (spec: CitizenSpec): number =>
  new Set([
    ...Object.keys(spec.tint ?? {}),
    ...Object.keys(spec.partColors ?? {}),
  ]).size;

export type BackgroundMode = "none" | "solid" | "gradient";
export const backgroundMode = (spec: CitizenSpec): BackgroundMode =>
  !spec.background ? "none" : spec.backgroundTo ? "gradient" : "solid";

/* ------------------------------------------------------- dice and Mutate */

type Random = () => number;
const pickFrom = <T>(random: Random, list: readonly T[]) =>
  list[Math.min(list.length - 1, Math.floor(random() * list.length))] as T;
const signed = (random: Random, min: number, max: number) =>
  (random() < 0.5 ? -1 : 1) * Math.round(min + random() * (max - min));
const within = (v: number, l: { min: number; max: number }) =>
  Math.min(l.max, Math.max(l.min, v));
const wrapDeg = (v: number) => ((((v + 180) % 360) + 360) % 360) - 180;

const optionsOf = (slot: PartSlot | DecoSlot) =>
  citizenOptions(layerInfo(slot)?.folder ?? "") as CitizenPartName[];

/** A different part for a slot (decorations: one item on or off). */
function nudgePart(
  spec: CitizenSpec,
  slot: PartSlot | DecoSlot,
  random: Random,
): CitizenSpec {
  const options = optionsOf(slot);
  if (isDeco(slot)) {
    const now = spec[slot] ?? [];
    const item = pickFrom(random, options);
    return pruneDecoTransforms({
      ...spec,
      [slot]: now.includes(item)
        ? now.filter((n) => n !== item)
        : [...now, item],
    });
  }
  return {
    ...spec,
    [slot]: pickFrom(
      random,
      options.filter((o) => o !== spec[slot]),
    ),
  };
}

/** Nudge a colour's hue (or lightness, for greys) by a small, visible amount. */
export function nudgeColour(hex: string, random: Random): string {
  const from = hex.toLowerCase();
  const hsv = hexToHsv(from) ?? { h: 0, s: 0, v: 50 };
  if (hsv.s > 8 && random() < 0.6) {
    const out = hsvToHex({
      ...hsv,
      h: (hsv.h + signed(random, 12, 30) + 360) % 360,
    });
    if (out !== from) return out;
  }
  const d = signed(random, 10, 18);
  const v = hsv.v + d > 100 || hsv.v + d < 0 ? hsv.v - d : hsv.v + d;
  const out = hsvToHex({ ...hsv, v });
  return out !== from
    ? out
    : hsvToHex({ ...hsv, v: hsv.v > 50 ? hsv.v - 25 : hsv.v + 25 });
}

const present = (spec: CitizenSpec, layer: CitizenLayer) =>
  layer === "laptop"
    ? !!spec.laptop
    : layer === "sparkles"
      ? !!spec.sparkles
      : isDeco(layer)
        ? (spec[layer] ?? []).length > 0
        : !!spec[layer as PartSlot];

/** A small change to the option behind one key, or null if it doesn't apply. */
function mutateKey(
  spec: CitizenSpec,
  key: LockKey,
  random: Random,
): CitizenSpec | null {
  const [kind = "", what = ""] = key.split(".");
  if (kind === "part") return nudgePart(spec, what as PartSlot, random);
  if (kind === "color") {
    const k = what as ColourKey;
    return { ...spec, [k]: nudgeColour(spec[k] ?? OFFICIAL[k], random) };
  }
  if (kind === "tint") {
    const layer = what as CitizenLayer;
    const tint = spec.tint?.[layer];
    return tint && present(spec, layer)
      ? withTint(spec, layer, nudgeColour(tint, random))
      : null;
  }
  if (kind === "place") {
    const layer = what as CitizenLayer;
    if (!present(spec, layer)) return null;
    const t = spec.transforms?.[layer] ?? {};
    const lim = transformLimits;
    const r = random();
    return withTransform(
      spec,
      layer,
      r < 0.4
        ? { x: within((t.x ?? 0) + signed(random, 15, 40), lim.x) }
        : r < 0.8
          ? { y: within((t.y ?? 0) + signed(random, 15, 40), lim.y) }
          : {
              rotate: within(
                (t.rotate ?? 0) + signed(random, 4, 12),
                lim.rotate,
              ),
            },
    );
  }
  switch (what as SceneKey) {
    case "sparkles":
      return { ...spec, sparkles: !spec.sparkles };
    case "background":
      return spec.background
        ? { ...spec, background: nudgeColour(spec.background, random) }
        : null;
    case "pattern":
      return spec.pattern
        ? {
            ...spec,
            patternRotate: wrapDeg(
              (spec.patternRotate ?? 0) + signed(random, 10, 30),
            ),
          }
        : null;
    case "laptop":
      return spec.laptop
        ? { ...spec, laptop: nudgeColour(spec.laptop, random) }
        : null;
    case "order": {
      // one item swaps places with its neighbour
      const order = citizenPaintOrder(spec);
      if (order.length < 2) return null;
      const i = Math.floor(random() * (order.length - 1));
      return withOrder(spec, [
        ...order.slice(0, i),
        order[i + 1]!,
        order[i]!,
        ...order.slice(i + 2),
      ]);
    }
    case "frame":
      return withFrame(spec, {
        rotate: within(
          (spec.frame?.rotate ?? 0) + signed(random, 3, 8),
          transformLimits.rotate,
        ),
      });
  }
  return null;
}

/**
 * Mutate: 1–3 random unlocked options change a little (a part swap, a colour nudge,
 * a placement shift, sparkles on/off). `changed` lists the keys that moved.
 */
export function mutate(
  spec: CitizenSpec,
  locks: ReadonlySet<LockKey>,
  random: Random = Math.random,
): { spec: CitizenSpec; changed: LockKey[] } {
  const pool = allLockKeys.filter((k) => !locks.has(k));
  const want = 1 + Math.floor(random() * 3);
  let out = spec;
  const done: LockKey[] = [];
  while (done.length < want && pool.length) {
    const [key] = pool.splice(Math.floor(random() * pool.length), 1);
    if (!key) break;
    const next = mutateKey(out, key, random);
    if (next && changedKeys(out, next).length > 0) {
      out = next;
      done.push(key);
    }
  }
  return { spec: out, changed: done };
}

/** A fresh, different pick for a part row (decorations: a new set of one or two). */
function rerollPart(
  spec: CitizenSpec,
  slot: PartSlot | DecoSlot,
  random: Random,
): CitizenSpec {
  if (!isDeco(slot)) return nudgePart(spec, slot, random);
  const now = [...(spec[slot] ?? [])].sort();
  for (let i = 0; i < 6; i++) {
    const count = random() < 0.6 ? 1 : 2;
    const next = [...optionsOf(slot)]
      .sort(() => random() - 0.5)
      .slice(0, count)
      .sort();
    if (!same(next, now)) return pruneDecoTransforms({ ...spec, [slot]: next });
  }
  return spec;
}

const isPlacement = (key: LockKey) =>
  key.startsWith("place.") || key === "scene.frame" || key === "scene.order";

/**
 * Per-row dice: a new part (or lid colour), maybe a palette tint; the colour and
 * scene rows reroll from `fresh`. Locked options stay, and so does placement
 * (layer placement, the scene's frame and the layer order are not dice rolls).
 */
export function rollRow(
  spec: CitizenSpec,
  id: ItemId,
  fresh: CitizenSpec,
  locks: ReadonlySet<LockKey>,
  random: Random = Math.random,
): CitizenSpec {
  let out = spec;
  for (const key of rowKeys(id)) {
    if (locks.has(key) || isPlacement(key)) continue;
    if (key.startsWith("part."))
      out = rerollPart(out, key.slice(5) as PartSlot | DecoSlot, random);
    else if (key === "scene.laptop")
      out = {
        ...out,
        laptop: pickFrom(
          random,
          palette.filter((c) => c.hex !== out.laptop),
        ).hex,
      };
    else if (key === "scene.sparkles") out = { ...out, sparkles: true };
    else if (key.startsWith("tint.")) {
      const layer = key.slice(5) as CitizenLayer;
      out = withTint(
        out,
        layer,
        random() < (layer === "sparkles" ? 0.8 : 0.3)
          ? pickFrom(random, palette).hex
          : null,
      );
    } else out = copyKey(out, fresh, key);
  }
  return out;
}

/** Rollable options left in a row (placement never rolls). */
export const rollable = (id: ItemId, locks: ReadonlySet<LockKey>) =>
  rowKeys(id).filter((k) => !isPlacement(k) && !locks.has(k));

/* ----------------------------------------------------------- layer order */

/** Moves in the Layers tab: one step or all the way, towards the front or back. */
export type OrderMove = "front" | "forward" | "backward" | "back";

/** The built-in paint order of what the spec shows (ignoring `spec.order`). */
export function defaultOrder(spec: CitizenSpec): CitizenItemKey[] {
  const rest = { ...spec };
  delete rest.order;
  return citizenPaintOrder(rest);
}
/** True when the effective paint order differs from the built-in one. */
export const customOrder = (spec: CitizenSpec) =>
  !same(citizenPaintOrder(spec), defaultOrder(spec));

/**
 * `spec` painted in `order` (back to front). An order equal to the built-in one
 * (or `null`) drops the field, so links stay short and old renders stay exact.
 */
export function withOrder(
  spec: CitizenSpec,
  order: readonly CitizenItemKey[] | null,
): CitizenSpec {
  const out = { ...spec };
  delete out.order;
  if (!order) return out;
  const resolved = citizenPaintOrder({ ...out, order });
  if (!same(resolved, citizenPaintOrder(out))) out.order = resolved;
  return out;
}

/**
 * `key` moved one step or to an end (`OrderMove`), or to back-to-front index
 * `to` (counted after taking it out). Unchanged if the key isn't painted.
 */
export function moveItem(
  spec: CitizenSpec,
  key: CitizenItemKey,
  to: OrderMove | number,
): CitizenSpec {
  const order = citizenPaintOrder(spec);
  const from = order.indexOf(key);
  if (from < 0) return spec;
  const rest = order.filter((k) => k !== key);
  const last = rest.length;
  const at =
    to === "front"
      ? last
      : to === "back"
        ? 0
        : to === "forward"
          ? Math.min(last, from + 1)
          : to === "backward"
            ? Math.max(0, from - 1)
            : Math.min(last, Math.max(0, Math.round(to)));
  if (at === from) return spec;
  rest.splice(at, 0, key);
  return withOrder(spec, rest);
}

/**
 * Dice keep the current stacking: `rolled` painted in `current`'s order, with
 * new items at their default spots and gone ones dropped.
 */
export function keepOrder(
  rolled: CitizenSpec,
  current: CitizenSpec,
): CitizenSpec {
  if (!current.order) return rolled;
  return withOrder(
    rolled,
    citizenPaintOrder({ ...rolled, order: current.order }),
  );
}

/** The rail item that edits a paint-order item. */
export const itemOfKey = (key: CitizenItemKey): CitizenLayer =>
  citizenItemLayer(key) ?? "body";

/**
 * The item the Layers tab (and the ] [ shortcuts) move for the rail selection:
 * the layer itself, or for a decoration row the chosen item, or the only one.
 * `null` when the layer isn't painted or a deco slot has \"All\" of several.
 */
export function activeItem(
  spec: CitizenSpec,
  id: ItemId,
  decoItem: CitizenPartName | null,
): CitizenItemKey | null {
  if (!isLayer(id)) return null;
  const order = citizenPaintOrder(spec);
  if (isDeco(id)) {
    const list = (spec[id] ?? []).filter((n) => order.includes(n));
    if (decoItem && list.includes(decoItem)) return decoItem;
    return list.length === 1 ? list[0]! : null;
  }
  return order.includes(id as CitizenItemKey) ? (id as CitizenItemKey) : null;
}
