import { useEffect, useId, useRef, useState, type ComponentProps } from "react";
import {
  citizenDataUrl,
  citizenSources,
  composeCitizen,
  loadCitizenSources,
  palette,
  type CitizenSpec,
} from "../citizen/citizen";
import { useCopy } from "../i18n";

export type CitizenProps = Omit<ComponentProps<"img">, "src" | "alt"> & {
  spec: CitizenSpec;
  alt: string;
  /** Loops head bob, blink, heartbeat and sparkles; stays still under reduced motion. */
  animate?: boolean;
  /** Clip to a circle, the way profile pictures are shown. */
  round?: boolean;
  /** Pre-loaded SVG sources (skips loading); keys from `citizenSources(spec)`. */
  sources?: Readonly<Record<string, string>>;
};
const FRAMES = 40;
export function Citizen({
  spec,
  alt,
  animate = false,
  round = false,
  sources,
  className = "",
  loading = "lazy",
  ...props
}: CitizenProps) {
  const ref = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState<Readonly<Record<string, string>>>({});
  const [frame, setFrame] = useState(0);
  // like a lazy <img>: part sources load once the image is near the viewport
  const [seen, setSeen] = useState(
    loading === "eager" || typeof IntersectionObserver === "undefined",
  );
  const keys = citizenSources(spec).join("|");
  useEffect(() => {
    const el = ref.current;
    if (seen || !el) return;
    const io = new IntersectionObserver(
      (entries) => entries.some((e) => e.isIntersecting) && setSeen(true),
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);
  // `sources` may be partial (e.g. a shuffle reel's parts while the spec has since been
  // edited): load only what it lacks instead of rendering an empty image
  const missing = keys
    .split("|")
    .filter((key) => !sources || !(key in sources))
    .join("|");
  useEffect(() => {
    if (!missing || !seen) return;
    let live = true;
    loadCitizenSources(missing.split("|")).then(
      (next) => live && setLoaded((prev) => ({ ...prev, ...next })),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [missing, seen]);
  useEffect(() => {
    if (
      !animate ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = window.setInterval(
      () => setFrame((f) => (f + 1) % FRAMES),
      60,
    );
    return () => window.clearInterval(timer);
  }, [animate]);
  const all = sources ? { ...loaded, ...sources } : loaded;
  const ready = keys.split("|").every((key) => key in all);
  const t = animate ? frame / FRAMES : 0;
  // While new parts load, keep showing the last citizen that could be drawn instead
  // of going blank (React's "state from the previous render" pattern, no refs).
  const [shown, setShown] = useState<CitizenSpec | null>(null);
  if (ready && shown !== spec) setShown(spec);
  const fallback =
    !ready && shown && citizenSources(shown).every((key) => key in all)
      ? shown
      : null;
  const drawn = ready ? spec : fallback;
  return (
    <img
      {...props}
      ref={ref}
      loading={loading}
      className={`c40-citizen${round ? " c40-citizen--round" : ""} ${className}`}
      src={drawn ? citizenDataUrl(composeCitizen(drawn, all, t)) : undefined}
      alt={alt}
      width={props.width ?? 1000}
      height={props.height ?? 1000}
      aria-busy={!ready && alt ? true : undefined}
    />
  );
}

export type StepperOption = { value: string; label: string };
export type StepperProps = {
  label: string;
  options: readonly StepperOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
};
/** A labelled select with previous/next buttons that wrap around. */
export function Stepper({
  label,
  options,
  value,
  onChange,
  className = "",
}: StepperProps) {
  const t = useCopy("stepper");
  const id = useId();
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const step = (by: number) => {
    const next = options[(index + by + options.length) % options.length];
    if (next) onChange(next.value);
  };
  return (
    <div className={`c40-stepper ${className}`}>
      <label htmlFor={id}>{label}</label>
      <div className="c40-stepper-row">
        <button
          type="button"
          className="c40-button c40-button--outline"
          aria-label={t.previous(label)}
          onClick={() => step(-1)}
        >
          ‹
        </button>
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="c40-button c40-button--outline"
          aria-label={t.next(label)}
          onClick={() => step(1)}
        >
          ›
        </button>
      </div>
    </div>
  );
}

export type SwatchColor = { id: string; name: string; hex: string };
export type SwatchesProps = {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  colors?: readonly SwatchColor[];
  className?: string;
};
/** A radio group of colour chips; defaults to the official palette. Names stay readable without colour. */
export function Swatches({
  label,
  value,
  onChange,
  colors = palette,
  className = "",
}: SwatchesProps) {
  const name = useId();
  return (
    <fieldset className={`c40-swatches ${className}`}>
      <legend>{label}</legend>
      <div className="c40-swatches-row">
        {colors.map((c) => (
          <label
            key={c.hex}
            className="c40-swatch"
            title={`${c.id} · ${c.name}`}
          >
            <input
              type="radio"
              name={name}
              value={c.hex}
              checked={value.toLowerCase() === c.hex.toLowerCase()}
              onChange={() => onChange(c.hex)}
              aria-label={`${c.name} (${c.hex})`}
            />
            <span
              style={{ background: c.hex }}
              data-none={c.hex === "transparent" ? "" : undefined}
              aria-hidden="true"
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export type ToggleProps = Omit<ComponentProps<"input">, "type" | "onChange"> & {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};
/** A native checkbox exposed as a switch. */
export function Toggle({
  label,
  checked,
  onChange,
  className = "",
  ...props
}: ToggleProps) {
  return (
    <label className={`c40-toggle ${className}`}>
      <input
        {...props}
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="c40-toggle-track" aria-hidden="true" />
      {label}
    </label>
  );
}

export type ChipGroupProps = {
  label: string;
  options: readonly StepperOption[];
  value: readonly string[];
  onChange: (value: string[]) => void;
  className?: string;
};
/** Multi-select as pressed/unpressed buttons. */
export function ChipGroup({
  label,
  options,
  value,
  onChange,
  className = "",
}: ChipGroupProps) {
  return (
    <fieldset className={`c40-chips ${className}`}>
      <legend>{label}</legend>
      <div className="c40-chips-row">
        {options.map((o) => {
          const on = value.includes(o.value);
          return (
            <button
              key={o.value}
              type="button"
              className="c40-chip"
              aria-pressed={on}
              onClick={() =>
                onChange(
                  on ? value.filter((v) => v !== o.value) : [...value, o.value],
                )
              }
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
