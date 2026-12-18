import { useId, useRef, useState, type PointerEvent } from "react";
import { ControlHead, VALUE_KEYS } from "./control";
import { IconButton } from "../primitives";
import {
  constrain,
  decimalsOf,
  formatNumber,
  parseNumber,
} from "../../lib/values";

/** Built-in strings of NumberField (one object, so a locale layer can swap it). */
export const numberFieldCopy = {
  decrease: (label: string) => `Decrease ${label}`,
  increase: (label: string) => `Increase ${label}`,
  between: (min: number, max: number) => `between ${min} and ${max}`,
  atLeast: (min: number) => `of at least ${min}`,
  atMost: (max: number) => `of at most ${max}`,
  invalid: (range: string) => `Enter a number ${range}`.trim(),
};

export type NumberFieldProps = {
  label: string;
  value: number;
  /** Fires on every step, scrub move and committed entry. */
  onChange: (value: number) => void;
  /** Fires on Enter/blur, key-up and the end of a scrub: commit history here. */
  onChangeEnd?: (value: number) => void;
  min?: number;
  max?: number;
  /** Default 1. */
  step?: number;
  /** Shift+Arrow and PageUp/PageDown; default `step * 10`. */
  largeStep?: number;
  /** Alt+Arrow; default `step / 10`. */
  smallStep?: number;
  defaultValue?: number;
  /** Shown inside the box after the number (e.g. `"°"`, `"%"`); not part of the value. */
  unit?: string;
  /** Alias of `unit`. */
  suffix?: string;
  /** Display multiplier: `scale={100}` shows 0.25 as 25. Typed values are divided back. */
  scale?: number;
  /** Drag the label horizontally (mouse/pen) to change the value; default true. */
  scrub?: boolean;
  /** Pixels of drag per step; default 2. */
  scrubPixelsPerStep?: number;
  hideLabel?: boolean;
  disabled?: boolean;
  id?: string;
  name?: string;
  className?: string;
};

/**
 * A numeric text field (`role="spinbutton"`) with min/max/step clamping, Arrow /
 * Shift / Alt / PageUp / PageDown / Home / End keys, Figma-style label scrubbing for
 * mouse and pen, and −/+ buttons on coarse pointers.
 */
export function NumberField({
  label,
  value,
  onChange,
  onChangeEnd,
  min,
  max,
  step = 1,
  largeStep = step * 10,
  smallStep = step / 10,
  defaultValue,
  unit,
  suffix,
  scale = 1,
  scrub = true,
  scrubPixelsPerStep = 2,
  hideLabel = false,
  disabled = false,
  id,
  name,
  className = "",
}: NumberFieldProps) {
  const generated = useId();
  const inputId = id ?? generated;
  const input = useRef<HTMLInputElement>(null);
  const last = useRef(value);
  const scrubbing = useRef<{ x: number; start: number; moved: boolean } | null>(
    null,
  );
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState(false);
  const after = unit ?? suffix ?? "";
  const shown = formatNumber(value * scale, decimalsOf(smallStep * scale));
  const fit = (v: number) => constrain(v, { min, max, step: smallStep });
  const emit = (v: number) => {
    last.current = v;
    if (v !== value) onChange(v);
  };
  const end = () => onChangeEnd?.(last.current);
  const range =
    min !== undefined && max !== undefined
      ? numberFieldCopy.between(min * scale, max * scale)
      : min !== undefined
        ? numberFieldCopy.atLeast(min * scale)
        : max !== undefined
          ? numberFieldCopy.atMost(max * scale)
          : "";
  const commit = () => {
    if (draft === null) return;
    const parsed = parseNumber(draft);
    if (parsed === null) {
      setError(numberFieldCopy.invalid(range));
      return;
    }
    const v = fit(parsed / scale);
    setDraft(null);
    setError(null);
    emit(v);
    onChangeEnd?.(v);
  };
  const base = () => {
    const typed = draft === null ? null : parseNumber(draft);
    return typed === null ? value : typed / scale;
  };
  const stepBy = (by: number) => {
    setDraft(null);
    setError(null);
    emit(fit(base() + by));
  };
  const reset =
    defaultValue !== undefined && value !== defaultValue && !disabled
      ? () => {
          setDraft(null);
          setError(null);
          emit(defaultValue);
          onChangeEnd?.(defaultValue);
        }
      : undefined;
  const errorId = `${inputId}-error`;
  const canScrub = scrub && !disabled;
  const stopScrub = (e: PointerEvent<HTMLDivElement>) => {
    const s = scrubbing.current;
    scrubbing.current = null;
    setActive(false);
    if (!s) return;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
    if (s.moved) end();
    else input.current?.focus();
  };
  return (
    <div
      className={`c40-number${active ? " is-scrubbing" : ""} ${className}`}
      data-disabled={disabled ? "" : undefined}
    >
      <div className="c40-number-box">
        <div
          className={`c40-number-label${canScrub ? " c40-number-label--scrub" : ""}`}
          onPointerDown={(e) => {
            if (
              !canScrub ||
              e.pointerType === "touch" ||
              e.button !== 0 ||
              (e.target as Element).closest?.("button")
            )
              return;
            e.preventDefault();
            e.currentTarget.setPointerCapture?.(e.pointerId);
            last.current = value;
            scrubbing.current = { x: e.clientX, start: value, moved: false };
          }}
          onPointerMove={(e) => {
            const s = scrubbing.current;
            if (!s) return;
            const dx = e.clientX - s.x;
            if (!s.moved && Math.abs(dx) < 3) return;
            if (!s.moved) setActive(true);
            s.moved = true;
            const by = e.shiftKey ? largeStep : e.altKey ? smallStep : step;
            emit(fit(s.start + Math.round(dx / scrubPixelsPerStep) * by));
          }}
          onPointerUp={stopScrub}
          onPointerCancel={stopScrub}
        >
          <ControlHead
            label={label}
            htmlFor={inputId}
            hideLabel={hideLabel}
            onReset={reset}
          />
        </div>
        <span className="c40-number-input">
          <IconButton
            variant="outline"
            icon="minus"
            label={numberFieldCopy.decrease(label)}
            className="c40-number-step"
            disabled={disabled || (min !== undefined && value <= min)}
            onClick={() => {
              stepBy(-step);
              end();
            }}
          />
          <input
            ref={input}
            id={inputId}
            name={name}
            type="text"
            inputMode="decimal"
            role="spinbutton"
            autoComplete="off"
            spellCheck={false}
            disabled={disabled}
            value={draft ?? shown}
            aria-valuenow={value * scale}
            aria-valuemin={min === undefined ? undefined : min * scale}
            aria-valuemax={max === undefined ? undefined : max * scale}
            aria-valuetext={`${shown}${after}`}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            onChange={(e) => {
              setDraft(e.target.value);
              setError(null);
            }}
            onBlur={commit}
            onKeyDown={(e) => {
              last.current = value;
              const by = e.shiftKey ? largeStep : e.altKey ? smallStep : step;
              switch (e.key) {
                case "Enter":
                  e.preventDefault();
                  return commit();
                case "Escape":
                  if (draft === null && !error) return;
                  e.preventDefault();
                  setDraft(null);
                  setError(null);
                  return;
                case "ArrowUp":
                  e.preventDefault();
                  return stepBy(by);
                case "ArrowDown":
                  e.preventDefault();
                  return stepBy(-by);
                case "PageUp":
                  e.preventDefault();
                  return stepBy(largeStep);
                case "PageDown":
                  e.preventDefault();
                  return stepBy(-largeStep);
                case "Home":
                  if (min === undefined) return;
                  e.preventDefault();
                  return stepBy(min - base());
                case "End":
                  if (max === undefined) return;
                  e.preventDefault();
                  return stepBy(max - base());
              }
            }}
            onKeyUp={(e) => {
              if (
                VALUE_KEYS.has(e.key) &&
                !["ArrowLeft", "ArrowRight"].includes(e.key)
              )
                end();
            }}
          />
          {after && (
            <span className="c40-number-unit" aria-hidden="true">
              {after}
            </span>
          )}
          <IconButton
            variant="outline"
            icon="plus"
            label={numberFieldCopy.increase(label)}
            className="c40-number-step"
            disabled={disabled || (max !== undefined && value >= max)}
            onClick={() => {
              stepBy(step);
              end();
            }}
          />
        </span>
      </div>
      {error && (
        <small className="c40-error" id={errorId}>
          {error}
        </small>
      )}
    </div>
  );
}
