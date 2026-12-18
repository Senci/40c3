/** Pure sRGB helpers for the ColorPicker. Hex strings are always normalised to `#rrggbb`. */

export type RGB = { r: number; g: number; b: number };
/** Hue 0–360, saturation and value (brightness) 0–100. */
export type HSV = { h: number; s: number; v: number };

/** `#rgb`, `rgb`, `#rrggbb` or `rrggbb` (any case) → `#rrggbb`; anything else → `null`. */
export function parseHex(input: string): string | null {
  const hex = input.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{3}$/.test(hex))
    return `#${[...hex].map((c) => c + c).join("")}`;
  if (/^[0-9a-f]{6}$/.test(hex)) return `#${hex}`;
  return null;
}

export function hexToRgb(input: string): RGB | null {
  const hex = parseHex(input);
  if (!hex) return null;
  const n = Number.parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export const rgbToHex = ({ r, g, b }: RGB) =>
  `#${[r, g, b]
    .map((c) =>
      Math.round(Math.min(255, Math.max(0, c)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

export function rgbToHsv({ r, g, b }: RGB): HSV {
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const max = Math.max(R, G, B);
  const d = max - Math.min(R, G, B);
  let h = 0;
  if (d) {
    if (max === R) h = ((G - B) / d) % 6;
    else if (max === G) h = (B - R) / d + 2;
    else h = (R - G) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  return { h, s: max ? (d / max) * 100 : 0, v: max * 100 };
}

export function hsvToRgb({ h, s, v }: HSV): RGB {
  const S = Math.min(100, Math.max(0, s)) / 100;
  const V = Math.min(100, Math.max(0, v)) / 100;
  const f = (n: number) => {
    const k = (n + (((h % 360) + 360) % 360) / 60) % 6;
    return (V - V * S * Math.max(0, Math.min(k, 4 - k, 1))) * 255;
  };
  return { r: f(5), g: f(3), b: f(1) };
}

export const hexToHsv = (hex: string): HSV | null => {
  const rgb = hexToRgb(hex);
  return rgb && rgbToHsv(rgb);
};
export const hsvToHex = (hsv: HSV) => rgbToHex(hsvToRgb(hsv));

/** WCAG 2.x relative luminance of an sRGB colour. */
export function luminance({ r, g, b }: RGB): number {
  const lin = (c: number) => {
    const x = c / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG contrast ratio (1–21) between two hex colours, or `null` if either is invalid. */
export function contrastRatio(a: string, b: string): number | null {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  if (!x || !y) return null;
  const [hi, lo] = [luminance(x), luminance(y)].sort((p, q) => q - p) as [
    number,
    number,
  ];
  return (hi + 0.05) / (lo + 0.05);
}

/** A plain-language hue name for `aria-valuetext`, e.g. 210 → "blue". */
export function hueName(h: number): string {
  const hue = ((h % 360) + 360) % 360;
  const names: [number, string][] = [
    [15, "red"],
    [45, "orange"],
    [70, "yellow"],
    [160, "green"],
    [195, "cyan"],
    [255, "blue"],
    [290, "purple"],
    [335, "pink"],
    [360, "red"],
  ];
  return names.find(([end]) => hue < end)?.[1] ?? "red";
}

/** Most-recent-first list of distinct colours, capped at `max`. */
export function addRecentColor(
  list: readonly string[],
  hex: string,
  max = 8,
): string[] {
  const clean = parseHex(hex);
  if (!clean) return [...list];
  return [clean, ...list.filter((c) => c !== clean)].slice(0, max);
}
