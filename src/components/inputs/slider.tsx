import {
  useId,
  useRef,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { ControlHead, VALUE_KEYS } from "./control";
import {
  constrain,
  decimalsOf,
  formatNumber,
  fraction,
} from "../../lib/values";

export type SliderProps = Omit<
  ComponentProps<"input">,
  | "type"
  | "value"
  | "defaultValue"
  | "onChange"
  | "step"
  | "min"
  | "max"
  | "children"
> & {
  label: string;
  value: number;
  /** Fires live while dragging or on every key step. */
  onChange: (value: number) => void;
  /** Fires on pointer-up and key-up: commit history here. */
  onChangeEnd?: (value: number) => void;
  min: number;
  max: number;
  /** Default 1. */
  step?: number;
  /** Shift+Arrow and PageUp/PageDown; default a tenth of the range, on the step grid. */
  largeStep?: number;
  /** Reset target: shows the reset button and enables label double-click. */
  defaultValue?: number;
  /** Visual detents, e.g. `[-90, 0, 90]`; the slider snaps to them while dragging. */
  ticks?: readonly number[];
  /** Magnetic distance to ticks while dragging; default `step * 3`. */
  snap?: number;
  /** Readout and `aria-valuetext`, e.g. `(v) => \`${Math.round(v * 100)} %\``. */
  format?: (value: number) => string;
  /** Appended to the default readout, e.g. `"°"` or `"%"`. */
  unit?: string;
  /** Visually hide the label (it is still announced). */
  hideLabel?: boolean;
  /** CSS background for the track (e.g. a hue gradient); replaces the accent fill. */
  track?: string;
};

/**
 * A single-value slider on a native `input[type=range]`: Arrow = step, Shift+Arrow and
 * PageUp/PageDown = large step, Home/End = min/max, Escape while dragging restores.
 */
export function Slider({
  label,
  value,
  onChange,
  onChangeEnd,
  min,
  max,
  step = 1,
  largeStep,
  defaultValue,
  ticks,
  snap,
  format,
  unit = "",
  hideLabel = false,
  track,
  id,
  className = "",
  onKeyDown,
  onKeyUp,
  onPointerDown,
  onPointerUp,
  disabled,
  style,
  ...props
}: SliderProps) {
  const generated = useId();
  const inputId = id ?? generated;
  const last = useRef(value);
  const drag = useRef<number | null>(null);
  const big =
    largeStep ?? Math.max(step, constrain((max - min) / 10, { step }));
  const text = format
    ? format(value)
    : `${formatNumber(value, decimalsOf(step))}${unit}`;
  const fit = (v: number) => constrain(v, { min, max, step });
  const emit = (v: number) => {
    last.current = v;
    if (v !== value) onChange(v);
  };
  const end = () => onChangeEnd?.(last.current);
  const reset =
    defaultValue !== undefined && value !== defaultValue && !disabled
      ? () => {
          emit(defaultValue);
          last.current = defaultValue;
          onChangeEnd?.(defaultValue);
        }
      : undefined;
  const nearest = ticks?.length
    ? ticks.reduce((a, b) =>
        Math.abs(b - value) < Math.abs(a - value) ? b : a,
      )
    : undefined;
  const p = fraction(value, min, max);
  return (
    <div
      className={`c40-slider${track ? " c40-slider--custom" : ""} ${className}`}
    >
      <ControlHead
        label={label}
        htmlFor={inputId}
        hideLabel={hideLabel}
        onReset={reset}
      >
        <output htmlFor={inputId} className="c40-readout">
          {text}
        </output>
      </ControlHead>
      <div className="c40-slider-body">
        <input
          {...props}
          id={inputId}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          aria-valuetext={text}
          style={
            {
              ...style,
              "--p": p,
              ...(track ? { "--track": track } : {}),
            } as CSSProperties
          }
          onChange={(e) => {
            let v = Number(e.target.value);
            const reach = snap ?? step * 3;
            if (drag.current !== null && ticks?.length && reach > 0) {
              const hit = ticks.find((t) => Math.abs(t - v) <= reach);
              if (hit !== undefined) v = hit;
            }
            emit(v);
          }}
          onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
            onKeyDown?.(e);
            if (e.defaultPrevented) return;
            if (drag.current === null) last.current = value;
            if (e.key === "Escape" && drag.current !== null) {
              e.preventDefault();
              emit(drag.current);
              return;
            }
            const up = ["ArrowUp", "ArrowRight", "PageUp"].includes(e.key);
            const down = ["ArrowDown", "ArrowLeft", "PageDown"].includes(e.key);
            const large = e.key.startsWith("Page") || e.shiftKey;
            if ((up || down) && large) {
              e.preventDefault();
              emit(fit(value + (up ? big : -big)));
            }
          }}
          onKeyUp={(e) => {
            onKeyUp?.(e);
            if (VALUE_KEYS.has(e.key)) end();
          }}
          onPointerDown={(e) => {
            onPointerDown?.(e);
            drag.current = value;
            last.current = value;
          }}
          onPointerUp={(e) => {
            onPointerUp?.(e);
            drag.current = null;
            end();
          }}
          onPointerCancel={() => {
            drag.current = null;
            end();
          }}
        />
        {ticks && ticks.length > 0 && (
          <div className="c40-slider-ticks" aria-hidden="true">
            {ticks.map((t) => (
              <span
                key={t}
                data-near={t === nearest ? "" : undefined}
                data-zero={t === 0 ? "" : undefined}
                style={{ "--p": fraction(t, min, max) } as CSSProperties}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
