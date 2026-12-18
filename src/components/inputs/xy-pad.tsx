import {
  useId,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { ControlHead, VALUE_KEYS } from "./control";
import { NumberField } from "./number-field";
import {
  constrain,
  decimalsOf,
  formatNumber,
  fraction,
} from "../../lib/values";
import { en, useCopy } from "../../i18n";

/** English strings of XYPad; set others with `LocaleProvider`. */
export const xyPadCopy = en.xyPad;

export type XY = { x: number; y: number };
export type XYAxis = {
  min: number;
  max: number;
  /** Default 1. */
  step?: number;
  /** Accessible name of the axis; default "X" / "Y". */
  label?: string;
};

type PadProps = {
  labelId: string;
  value: XY;
  onChange: (value: XY) => void;
  onChangeEnd?: ((value: XY) => void) | undefined;
  x: XYAxis;
  y: XYAxis;
  /** In steps; default 10. */
  largeStep?: number | undefined;
  format?: ((value: number, axis: "x" | "y") => string) | undefined;
  /** Top = `y.max` (colour brightness) instead of top = `y.min` (screen/SVG space). */
  invertY?: boolean;
  /** Snap to 0 within this distance while dragging; default 0.6 % of the range. */
  snap?: number | false;
  background?: ReactNode;
  areaStyle?: CSSProperties;
  aspect?: number | undefined;
  onDoubleClick?: (() => void) | undefined;
  disabled?: boolean | undefined;
  className?: string;
};

/**
 * The 2D pad shared by XYPad and the ColorPicker's saturation/brightness area: two
 * visually hidden range inputs (one tab stop) plus pointer drag on the surface.
 * @internal
 */
export function Pad({
  labelId,
  value,
  onChange,
  onChangeEnd,
  x,
  y,
  largeStep = 10,
  format,
  invertY = false,
  snap,
  background,
  areaStyle,
  aspect = 1,
  onDoubleClick,
  disabled = false,
  className = "",
}: PadProps) {
  const { hint } = useCopy("xyPad");
  const id = useId();
  const xInput = useRef<HTMLInputElement>(null);
  const last = useRef(value);
  const drag = useRef<{ px: number; py: number } | null>(null);
  const sx = x.step ?? 1;
  const sy = y.step ?? 1;
  const fit = (v: XY): XY => ({
    x: constrain(v.x, { min: x.min, max: x.max, step: sx }),
    y: constrain(v.y, { min: y.min, max: y.max, step: sy }),
  });
  const emit = (v: XY) => {
    last.current = v;
    if (v.x !== value.x || v.y !== value.y) onChange(v);
  };
  const end = () => onChangeEnd?.(last.current);
  const text = (v: number, axis: "x" | "y") =>
    format
      ? format(v, axis)
      : `${axis === "x" ? (x.label ?? "X") : (y.label ?? "Y")} ${formatNumber(
          v,
          decimalsOf(axis === "x" ? sx : sy),
        )}`;
  const fx = fraction(value.x, x.min, x.max);
  const fy = fraction(value.y, y.min, y.max);
  const top = invertY ? 1 - fy : fy;

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    last.current = value;
    const k = e.shiftKey ? largeStep : 1;
    const dir = invertY ? 1 : -1; // what "up" does to y
    let next: XY;
    switch (e.key) {
      case "ArrowLeft":
        next = { ...value, x: value.x - sx * k };
        break;
      case "ArrowRight":
        next = { ...value, x: value.x + sx * k };
        break;
      case "ArrowUp":
        next = { ...value, y: value.y + dir * sy * k };
        break;
      case "ArrowDown":
        next = { ...value, y: value.y - dir * sy * k };
        break;
      case "PageUp":
        next = { ...value, y: value.y + dir * sy * largeStep };
        break;
      case "PageDown":
        next = { ...value, y: value.y - dir * sy * largeStep };
        break;
      case "Home":
        next = { ...value, x: x.min };
        break;
      case "End":
        next = { ...value, x: x.max };
        break;
      default:
        return;
    }
    e.preventDefault();
    emit(fit(next));
  };

  const fromPointer = (e: PointerEvent<HTMLDivElement>): XY => {
    const r = e.currentTarget.getBoundingClientRect();
    let px = e.clientX;
    let py = e.clientY;
    const start = drag.current;
    if (start && e.shiftKey) {
      // constrain to the dominant axis of this drag
      if (Math.abs(px - start.px) > Math.abs(py - start.py)) py = start.py;
      else px = start.px;
    }
    const ux = r.width ? Math.min(1, Math.max(0, (px - r.left) / r.width)) : 0;
    const uy = r.height ? Math.min(1, Math.max(0, (py - r.top) / r.height)) : 0;
    const v = fit({
      x: x.min + ux * (x.max - x.min),
      y: invertY ? y.max - uy * (y.max - y.min) : y.min + uy * (y.max - y.min),
    });
    if (snap !== false) {
      const near = (n: number, a: XYAxis) =>
        a.min < 0 &&
        a.max > 0 &&
        Math.abs(n) <= (snap ?? (a.max - a.min) * 0.006)
          ? 0
          : n;
      return { x: near(v.x, x), y: near(v.y, y) };
    }
    return v;
  };

  return (
    <div
      className={`c40-pad ${className}`}
      data-disabled={disabled ? "" : undefined}
    >
      <div
        className="c40-pad-area"
        style={{ ...areaStyle, aspectRatio: String(aspect) }}
        onPointerDown={(e) => {
          if (disabled || e.button !== 0) return;
          e.preventDefault();
          e.currentTarget.setPointerCapture?.(e.pointerId);
          drag.current = { px: e.clientX, py: e.clientY };
          last.current = value;
          xInput.current?.focus({ preventScroll: true });
          emit(fromPointer(e));
        }}
        onPointerMove={(e) => {
          if (drag.current) emit(fromPointer(e));
        }}
        onPointerUp={() => {
          if (!drag.current) return;
          drag.current = null;
          end();
        }}
        onPointerCancel={() => {
          if (!drag.current) return;
          drag.current = null;
          end();
        }}
        onDoubleClick={onDoubleClick}
      >
        {background && (
          <div className="c40-pad-bg" aria-hidden="true">
            {background}
          </div>
        )}
        <span
          className="c40-pad-thumb"
          aria-hidden="true"
          style={{ left: `${fx * 100}%`, top: `${top * 100}%` }}
        />
      </div>
      <span id={`${id}-hint`} className="c40-visually-hidden">
        {hint}
      </span>
      {(["x", "y"] as const).map((axis) => {
        const a = axis === "x" ? x : y;
        const v = axis === "x" ? value.x : value.y;
        return (
          <input
            key={axis}
            ref={axis === "x" ? xInput : undefined}
            className="c40-visually-hidden"
            type="range"
            tabIndex={axis === "x" ? 0 : -1}
            min={a.min}
            max={a.max}
            step={a.step ?? 1}
            value={v}
            disabled={disabled}
            aria-label={a.label ?? axis.toUpperCase()}
            // the focused x input also moves y (Up/Down): announce both
            aria-valuetext={
              axis === "x"
                ? `${text(v, "x")}, ${text(value.y, "y")}`
                : text(v, "y")
            }
            aria-describedby={`${labelId} ${id}-hint`}
            onChange={(e) =>
              emit(fit({ ...value, [axis]: Number(e.target.value) }))
            }
            onKeyDown={onKey}
            onKeyUp={(e) => VALUE_KEYS.has(e.key) && end()}
          />
        );
      })}
    </div>
  );
}

export type XYPadProps = {
  /** Group name, e.g. "Head position". */
  label: string;
  value: XY;
  onChange: (value: XY) => void;
  onChangeEnd?: (value: XY) => void;
  x: XYAxis;
  y: XYAxis;
  /** Shift+Arrow and PageUp/PageDown distance, in steps; default 10. */
  largeStep?: number;
  /** Reset target; double-clicking the pad also resets. */
  defaultValue?: XY;
  /** `aria-valuetext` per axis, e.g. `(v, axis) => \`${axis} ${v} px\``. */
  format?: (value: number, axis: "x" | "y") => string;
  /** Dimmed content behind the grid, e.g. a mini preview. */
  background?: ReactNode;
  /** Width / height; default 1. */
  aspect?: number;
  /** Show X/Y NumberFields under the pad; default true. */
  readout?: boolean;
  hideLabel?: boolean;
  disabled?: boolean;
  className?: string;
};

/**
 * A 2D position pad: drag or click anywhere (single-pointer alternative), arrows move
 * x/y, Shift moves faster. Two hidden range inputs announce each axis as a slider.
 * Positive y is down, as in SVG.
 */
export function XYPad({
  label,
  value,
  onChange,
  onChangeEnd,
  x,
  y,
  largeStep,
  defaultValue,
  format,
  background,
  aspect,
  readout = true,
  hideLabel = false,
  disabled = false,
  className = "",
}: XYPadProps) {
  const labelId = useId();
  const reset =
    defaultValue &&
    !disabled &&
    (value.x !== defaultValue.x || value.y !== defaultValue.y)
      ? () => {
          onChange(defaultValue);
          onChangeEnd?.(defaultValue);
        }
      : undefined;
  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className={`c40-xypad ${className}`}
    >
      <ControlHead
        label={label}
        id={labelId}
        hideLabel={hideLabel}
        onReset={reset}
      />
      <Pad
        labelId={labelId}
        value={value}
        onChange={onChange}
        onChangeEnd={onChangeEnd}
        x={x}
        y={y}
        largeStep={largeStep}
        format={format}
        background={background}
        aspect={aspect}
        onDoubleClick={reset}
        disabled={disabled}
        className="c40-xypad-pad"
      />
      {readout && (
        <div className="c40-xypad-readout">
          {(["x", "y"] as const).map((axis) => {
            const a = axis === "x" ? x : y;
            return (
              <NumberField
                key={axis}
                label={a.label ?? axis.toUpperCase()}
                value={value[axis]}
                min={a.min}
                max={a.max}
                step={a.step ?? 1}
                disabled={disabled}
                onChange={(v) => onChange({ ...value, [axis]: v })}
                onChangeEnd={(v) => onChangeEnd?.({ ...value, [axis]: v })}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
