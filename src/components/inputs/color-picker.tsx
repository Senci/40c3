import {
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import { ControlHead } from "./control";
import { Pad } from "./xy-pad";
import { Slider } from "./slider";
import { Badge, IconButton } from "../primitives";
import { palette } from "../../citizen/citizen";
import type { SwatchColor } from "../citizen-ui";
import {
  addRecentColor,
  contrastRatio,
  hexToHsv,
  hsvToHex,
  hueName,
  parseHex,
  rgbToHex,
  type HSV,
} from "../../lib/color";

/** Built-in strings of ColorPicker; swap the object or pass `copy` per instance. */
export const colorPickerCopy = {
  none: "None",
  noneReadout: "none",
  recent: "Recent",
  recentSwatch: (hex: string) => `Recent ${hex}`,
  custom: "Custom colour",
  editor: (label: string) => `${label}: custom colour`,
  area: "Saturation and brightness",
  saturation: "Saturation",
  brightness: "Brightness",
  hue: "Hue",
  hueText: (h: number) => `${h}° ${hueName(h)}`,
  hex: "Hex",
  hexError: "Use 3 or 6 hex digits, e.g. #75b54b",
  dropper: "Pick colour from screen",
  copyHex: "Copy hex",
  copied: "Copied",
  versus: "vs",
  lowContrast: "low contrast",
};
export type ColorPickerCopy = typeof colorPickerCopy;

/** The value the "none" swatch emits. */
export const NO_COLOR = "transparent";

/* In-memory recent colours, shared by every ColorPicker on the page (max 8). */
let recent: readonly string[] = [];
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
/** Add a custom colour to the shared recent row (most recent first, max 8). */
export function pushRecentColor(hex: string) {
  const next = addRecentColor(recent, hex);
  if (next.join() === recent.join()) return;
  recent = next;
  listeners.forEach((fn) => fn());
}
/** Current shared recent colours, most recent first. */
export const getRecentColors = () => recent;
const noRecent: readonly string[] = [];
const noop = () => () => undefined;

type EyeDropperCtor = new () => { open: () => Promise<{ sRGBHex: string }> };
const eyeDropper = () =>
  (window as unknown as { EyeDropper?: EyeDropperCtor }).EyeDropper;
/** EyeDropper results are hex in Chromium, but accept `rgb()` too. */
function fromScreen(text: string): string | null {
  const rgb = /rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(text);
  return rgb
    ? rgbToHex({ r: Number(rgb[1]), g: Number(rgb[2]), b: Number(rgb[3]) })
    : parseHex(text);
}

const HUE_TRACK =
  "linear-gradient(90deg, #f00 0%, #ff0 16.67%, #0f0 33.33%, #0ff 50%, #00f 66.67%, #f0f 83.33%, #f00 100%)";

export type ColorPickerProps = {
  label: string;
  /** `#rrggbb` (`#rgb` and any case are accepted), or `NO_COLOR` with `allowNone`. */
  value: string;
  /** Fires live while dragging in the custom editor. */
  onChange: (hex: string) => void;
  /** Fires once per pick: swatch click, end of a drag, hex entry, eyedropper. */
  onChangeEnd?: (hex: string) => void;
  /** Default: the official 14-colour palette (0–11, A, B). */
  swatches?: readonly SwatchColor[];
  defaultValue?: string;
  /** Adds a hatched "none" swatch that emits `NO_COLOR`; a string sets its name. */
  allowNone?: boolean | string;
  /** Show the custom HSV editor toggle; default true. */
  custom?: boolean;
  /** Start with the custom editor expanded. */
  defaultOpen?: boolean;
  /** Show the shared recent custom colours; default true. */
  recent?: boolean;
  /** Shows a contrast ratio against this hex, with a text warning below 3:1. */
  contrastWith?: string;
  /** Name for `contrastWith` in the readout, e.g. "Outline". */
  contrastLabel?: string;
  hideLabel?: boolean;
  /** Override built-in strings (see `colorPickerCopy`). */
  copy?: Partial<ColorPickerCopy>;
  className?: string;
};

/**
 * Palette-first colour input: the official swatches as radios, a recent-colours row,
 * and an inline custom editor (saturation/brightness area, hue slider, hex field,
 * optional eyedropper) for fine-grained colours.
 */
export function ColorPicker({
  label,
  value,
  onChange,
  onChangeEnd,
  swatches = palette,
  defaultValue,
  allowNone = false,
  custom = true,
  defaultOpen = false,
  recent: showRecent = true,
  contrastWith,
  contrastLabel,
  hideLabel = false,
  copy,
  className = "",
}: ColorPickerProps) {
  const t = { ...colorPickerCopy, ...copy };
  const id = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const current = parseHex(value) ?? value.toLowerCase();
  const [open, setOpen] = useState(defaultOpen);
  const [hsv, setHsv] = useState<HSV>(
    () => hexToHsv(current) ?? { h: 0, s: 0, v: 0 },
  );
  const [draft, setDraft] = useState<string | null>(null);
  const [hexError, setHexError] = useState(false);
  const [copied, setCopied] = useState(false);
  const recentAll = useSyncExternalStore(
    subscribe,
    getRecentColors,
    () => noRecent,
  );
  const canDrop = useSyncExternalStore(
    noop,
    () => typeof window !== "undefined" && !!eyeDropper(),
    () => false,
  );
  // Keep our own HSV while it still produces the value (so hue survives grey/black);
  // otherwise derive it from the value the parent gave us.
  const shown: HSV =
    hsvToHex(hsv) === current ? hsv : (hexToHsv(current) ?? hsv);
  const chips: readonly SwatchColor[] = allowNone
    ? [
        {
          id: "none",
          name: typeof allowNone === "string" ? allowNone : t.none,
          hex: NO_COLOR,
        },
        ...swatches,
      ]
    : swatches;
  const inPalette = (hex: string) =>
    chips.some((c) => c.hex.toLowerCase() === hex);
  const recents = showRecent
    ? recentAll.filter((hex) => !inPalette(hex))
    : noRecent;
  const offPalette = !inPalette(current) && current !== NO_COLOR;

  const pick = (hex: string) => {
    if (hex !== current) onChange(hex);
    onChangeEnd?.(hex);
  };
  const live = (next: HSV) => {
    setHsv(next);
    const hex = hsvToHex(next);
    if (hex !== current) onChange(hex);
  };
  const commitCustom = (hex: string) => {
    if (!inPalette(hex)) pushRecentColor(hex);
    onChangeEnd?.(hex);
  };
  const setCustom = (hex: string) => {
    setHsv(hexToHsv(hex) ?? shown);
    setDraft(null);
    setHexError(false);
    if (hex !== current) onChange(hex);
    commitCustom(hex);
  };
  const commitDraft = () => {
    if (draft === null) return;
    const hex = parseHex(draft);
    if (!hex) return setHexError(true);
    setCustom(hex);
  };
  const reset =
    defaultValue !== undefined &&
    (parseHex(defaultValue) ?? defaultValue.toLowerCase()) !== current
      ? () => {
          const d = parseHex(defaultValue) ?? defaultValue.toLowerCase();
          setDraft(null);
          setHexError(false);
          pick(d);
        }
      : undefined;
  const ratio =
    contrastWith && current !== NO_COLOR
      ? contrastRatio(current, contrastWith)
      : null;

  const swatch = (c: SwatchColor, kind: "palette" | "recent") => {
    const hex = c.hex.toLowerCase();
    return (
      <label
        key={`${kind}-${hex}`}
        className="c40-swatch c40-swatch--sm"
        title={kind === "palette" ? `${c.id} · ${c.name}` : c.name}
      >
        <input
          type="radio"
          name={`${id}-swatch`}
          value={hex}
          checked={current === hex}
          onChange={() => pick(hex)}
          aria-label={
            hex === NO_COLOR || kind === "recent"
              ? c.name
              : `${c.name} (${hex})`
          }
        />
        <span
          style={{ background: hex === NO_COLOR ? undefined : hex }}
          data-none={hex === NO_COLOR ? "" : undefined}
          aria-hidden="true"
        />
      </label>
    );
  };

  return (
    <fieldset
      aria-labelledby={`${id}-label`}
      className={`c40-colorpicker ${className}`}
    >
      <ControlHead
        label={label}
        id={`${id}-label`}
        hideLabel={hideLabel}
        onReset={reset}
      >
        <output className="c40-readout" aria-live="off">
          {current === NO_COLOR ? t.noneReadout : current}
        </output>
      </ControlHead>
      <div className="c40-colorpicker-swatches">
        {chips.map((c) => swatch(c, "palette"))}
      </div>
      {recents.length > 0 && (
        <div className="c40-colorpicker-recent">
          <span className="c40-colorpicker-sub" aria-hidden="true">
            {t.recent}
          </span>
          {recents.map((hex) =>
            swatch({ id: hex, name: t.recentSwatch(hex), hex }, "recent"),
          )}
        </div>
      )}
      {ratio !== null && (
        <Badge
          className="c40-colorpicker-contrast"
          tone={ratio < 3 ? "neutral" : "accent"}
        >
          {t.versus} {contrastLabel ?? contrastWith} {ratio.toFixed(1)}:1
          {ratio < 3 ? ` · ${t.lowContrast}` : ""}
        </Badge>
      )}
      {custom && (
        <button
          ref={toggleRef}
          type="button"
          className="c40-colorpicker-toggle"
          aria-expanded={open}
          aria-controls={`${id}-editor`}
          data-active={offPalette ? "" : undefined}
          onClick={() => setOpen((o) => !o)}
        >
          <span
            className="c40-colorpicker-chip"
            aria-hidden="true"
            style={offPalette ? { background: current } : undefined}
          />
          {t.custom}
        </button>
      )}
      {custom && open && (
        <div
          id={`${id}-editor`}
          role="group"
          aria-label={t.editor(label)}
          className="c40-colorpicker-editor"
          onKeyDownCapture={(e) => {
            if (e.key !== "Escape" || draft !== null) return;
            e.preventDefault();
            setOpen(false);
            toggleRef.current?.focus();
          }}
        >
          <span id={`${id}-area`} className="c40-visually-hidden">
            {t.area}
          </span>
          <Pad
            labelId={`${id}-area`}
            className="c40-colorpicker-area"
            value={{ x: Math.round(shown.s), y: Math.round(shown.v) }}
            x={{ min: 0, max: 100, label: t.saturation }}
            y={{ min: 0, max: 100, label: t.brightness }}
            invertY
            snap={false}
            aspect={4 / 3}
            format={(v, axis) =>
              `${axis === "x" ? t.saturation : t.brightness} ${Math.round(v)} %`
            }
            areaStyle={
              {
                "--hue": `hsl(${Math.round(shown.h)} 100% 50%)`,
              } as CSSProperties
            }
            onChange={({ x, y }) => live({ h: shown.h, s: x, v: y })}
            onChangeEnd={({ x, y }) =>
              commitCustom(hsvToHex({ h: shown.h, s: x, v: y }))
            }
          />
          <Slider
            label={t.hue}
            className="c40-colorpicker-hue"
            min={0}
            max={359}
            value={Math.round(shown.h)}
            track={HUE_TRACK}
            format={t.hueText}
            onChange={(h) => live({ ...shown, h })}
            onChangeEnd={(h) => commitCustom(hsvToHex({ ...shown, h }))}
          />
          <div className="c40-colorpicker-hex">
            <label htmlFor={`${id}-hex`} className="c40-ctl-label">
              {t.hex}
            </label>
            <input
              id={`${id}-hex`}
              type="text"
              inputMode="text"
              autoComplete="off"
              spellCheck={false}
              maxLength={7}
              value={draft ?? (current === NO_COLOR ? "" : current)}
              placeholder="#75b54b"
              aria-invalid={hexError ? true : undefined}
              aria-describedby={hexError ? `${id}-hex-error` : undefined}
              onChange={(e) => {
                setDraft(e.target.value);
                setHexError(false);
              }}
              onBlur={commitDraft}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  commitDraft();
                } else if (e.key === "Escape" && draft !== null) {
                  e.preventDefault();
                  setDraft(null);
                  setHexError(false);
                }
              }}
            />
            {current !== NO_COLOR && (
              <IconButton
                variant="outline"
                icon={copied ? "check" : "copy"}
                label={t.copyHex}
                className="c40-colorpicker-copy"
                onClick={() => {
                  navigator.clipboard?.writeText(current).then(
                    () => {
                      setCopied(true);
                      window.setTimeout(() => setCopied(false), 1500);
                    },
                    () => undefined,
                  );
                }}
              />
            )}
            <span role="status" className="c40-visually-hidden">
              {copied ? `${t.copied} ${current}` : ""}
            </span>
            {canDrop && (
              <IconButton
                variant="outline"
                icon="pipette"
                label={t.dropper}
                className="c40-colorpicker-dropper"
                onClick={async () => {
                  const Ctor = eyeDropper();
                  if (!Ctor) return;
                  try {
                    const { sRGBHex } = await new Ctor().open();
                    const hex = fromScreen(sRGBHex);
                    if (hex) setCustom(hex);
                  } catch {
                    /* cancelled (AbortError) */
                  }
                }}
              />
            )}
          </div>
          {hexError && (
            <small className="c40-error" id={`${id}-hex-error`}>
              {t.hexError}
            </small>
          )}
        </div>
      )}
    </fieldset>
  );
}
