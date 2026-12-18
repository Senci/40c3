/** Pure number helpers shared by the value controls (Slider, NumberField, XYPad). */

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** Decimal places of a step, so `0.1 + 0.2` style noise never reaches the UI. */
export function decimalsOf(step: number): number {
  if (!Number.isFinite(step)) return 0;
  const text = String(step);
  const exp = /e-(\d+)$/.exec(text);
  if (exp) return Number(exp[1]);
  const dot = text.indexOf(".");
  return dot < 0 ? 0 : text.length - dot - 1;
}

/** Round to the nearest multiple of `step` counted from `origin`, then trim float noise. */
export function snapToStep(value: number, step: number, origin = 0): number {
  if (!(step > 0)) return value;
  const n = Math.round((value - origin) / step) * step + origin;
  return Number(n.toFixed(decimalsOf(step) + decimalsOf(origin)));
}

export type Bounds = {
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
};
/** Clamp to `[min, max]` and snap to `step` (counted from `min` when given). */
export function constrain(
  value: number,
  { min = -Infinity, max = Infinity, step }: Bounds,
): number {
  if (Number.isNaN(value)) return Number.isFinite(min) ? min : 0;
  const snapped = step
    ? snapToStep(value, step, Number.isFinite(min) ? min : 0)
    : value;
  return clamp(snapped, min, max);
}

/**
 * Lenient number parser for typed input: accepts `−` (U+2212), a decimal comma and
 * surrounding whitespace. Returns `null` for anything that isn't one finite number.
 */
export function parseNumber(text: string): number | null {
  const clean = text
    .trim()
    .replace(/\u2212/g, "-")
    .replace(",", ".");
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(clean)) return null;
  const n = Number(clean);
  return Number.isFinite(n) ? n : null;
}

/** Display a number with at most `decimals` places and no trailing zeros. */
export const formatNumber = (value: number, decimals: number) =>
  String(Number(value.toFixed(Math.min(20, Math.max(0, decimals)))));

/** Position of `value` within `[min, max]` as 0–1. */
export const fraction = (value: number, min: number, max: number) =>
  max === min ? 0 : clamp((value - min) / (max - min), 0, 1);
