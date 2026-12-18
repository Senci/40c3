import {
  citizenLayers,
  citizenOptions,
  citizenPatterns,
  palette,
  type CitizenLayer,
  type CitizenPartName,
  type CitizenSpec,
} from "./citizen";
import { contrastRatio, hexToRgb, luminance } from "../lib/color";

const lum = (hex: string) => {
  const rgb = hexToRgb(hex);
  return rgb ? luminance(rgb) : 0;
};
const round = (n: number, places = 2) => Number(n.toFixed(places));

/**
 * A fully random citizen: every part slot, palette colours for main/accent/outline (the
 * outline is always darker than main and background), solid or gradient background,
 * pattern, laptop, sparkles, occasional per-layer tints and a subtle frame jitter.
 * Deterministic for a seeded `random`. (`randomCitizen` stays the conservative variant.)
 */
export function shuffleCitizen(
  random: () => number = Math.random,
): CitizenSpec {
  const pick = <T>(list: readonly T[]) =>
    list[Math.min(list.length - 1, Math.floor(random() * list.length))] as T;
  const chance = (p: number) => random() < p;
  const between = (min: number, max: number) => min + random() * (max - min);
  const part = (folder: string) => pick(citizenOptions(folder));
  const maybe = (folder: string, p: number): CitizenPartName | null =>
    chance(p) ? part(folder) : null;

  const hexes = palette.map((c) => c.hex as string);
  const dark = "#031202";
  // main and backgrounds avoid the darkest colour so a darker outline always exists
  const bright = hexes.filter((h) => h !== dark);
  const main = pick(bright);
  const background = pick(bright.filter((h) => h !== main));
  const gradient = chance(0.4);
  const backgroundTo = gradient
    ? pick(bright.filter((h) => h !== background))
    : null;
  const floor = Math.min(
    lum(main),
    lum(background),
    backgroundTo ? lum(backgroundTo) : 1,
  );
  const outlines = hexes.filter(
    (h) => lum(h) < floor && (contrastRatio(h, main) ?? 0) >= 1.5,
  );
  const outline = outlines.length ? pick(outlines) : dark;
  const accent = pick(hexes.filter((h) => h !== main && h !== outline));

  const decoHead = citizenOptions("Deco_Head").filter(() => chance(0.15));
  const decoBody = citizenOptions("Deco_Body").filter(() => chance(0.12));
  const hasPattern = chance(0.5);
  const hasLaptop = chance(0.5);
  const tint: Partial<Record<CitizenLayer, string>> = {};
  for (const layer of citizenLayers)
    if (chance(0.2)) tint[layer] = pick(bright);

  const spec: CitizenSpec = {
    body: part("Body"),
    head: part("Head"),
    eyes: maybe("Eyes", 0.95),
    nose: maybe("Nose", 0.7),
    mouth: maybe("Mouth", 0.9),
    hair: maybe("Hair", 0.4),
    hat: maybe("Hat", 0.35),
    decoHead,
    decoBody,
    main,
    accent,
    outline,
    background,
    backgroundTo,
    backgroundAngle: gradient ? Math.round(between(0, 360)) : 180,
    pattern: hasPattern ? pick(citizenPatterns) : null,
    laptop: hasLaptop ? pick(hexes) : null,
    sparkles: chance(0.5),
    tint,
    frame: {
      rotate: round(between(-6, 6), 1),
      scale: round(between(0.95, 1.05)),
    },
  };
  if (hasPattern) {
    spec.patternColor = pick(hexes.filter((h) => h !== background));
    spec.patternOpacity = round(between(0.2, 0.5));
    spec.patternScale = round(between(0.6, 1.6));
    spec.patternRotate = Math.round(between(-180, 180));
  }
  return spec;
}
