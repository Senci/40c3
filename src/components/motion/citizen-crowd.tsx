import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import type { CitizenSpec } from "../../citizen/citizen";
import { shuffleCitizen } from "../../citizen/shuffle";
import { Citizen } from "../citizen-ui";
import { loopAttrs, loopData, seeded, useLoop } from "./use-loop";
import { useCopy } from "../../i18n";

export type CitizenCrowdProps = {
  /** Distinct citizens in one lap (the track renders them twice for a seamless loop). */
  count?: number;
  /** Base citizen size in px; each one varies between 80 % and 118 %. */
  size?: number;
  /** Marching speed in px per second. */
  speed?: number;
  /** Seed for the crowd (specs, heights, who hops or sways). */
  seed?: number;
  /** Bring your own citizens instead of generated ones. */
  citizens?: readonly CitizenSpec[];
  /** March to the right instead of the left. */
  reverse?: boolean;
  paused?: boolean;
  /** Accessible description; without it (and without `onSelect`) the crowd is decorative. */
  label?: string;
  /**
   * Makes every citizen a real button (e.g. "open in the generator"), grouped as one
   * `role="toolbar"` with a single tab stop: Left/Right/Home/End move between the
   * citizens and bring the focused one fully into the band, Enter/Space picks it.
   * Hovering or focusing the crowd pauses the band (WCAG 2.2.2) and the hovered
   * citizen hops. Receives the citizen as generated, background and frame included.
   */
  onSelect?: (spec: CitizenSpec) => void;
  /** Accessible name and tooltip per citizen; default "Edit citizen N in generator". */
  selectLabel?: (spec: CitizenSpec, index: number) => string;
  className?: string;
};

export type CrowdMember = {
  /** The citizen as drawn in the crowd (no background, pattern or frame). */
  spec: CitizenSpec;
  /** The citizen as generated or passed in. */
  source: CitizenSpec;
  /** Height factor. */
  scale: number;
  /** "hop" jumps, "sway" waves, "bounce" squashes, "nod" headbangs, "turn" looks back; "" just marches. */
  move: "" | "hop" | "sway" | "bounce" | "nod" | "turn";
  /** Walks mirrored (faces the other way). */
  flip: boolean;
  /** Seconds of delay for the hop/sway so they don't sync. */
  delay: number;
};

/** The deterministic crowd behind `CitizenCrowd`, exported for tests and custom layouts. */
export function crowdMembers(
  count: number,
  seed: number,
  citizens?: readonly CitizenSpec[],
): CrowdMember[] {
  const random = seeded(seed);
  return Array.from(
    { length: Math.max(1, Math.round(count)) },
    (_, i): CrowdMember => {
      const base = citizens?.length
        ? citizens[i % citizens.length]!
        : shuffleCitizen(random);
      const roll = random();
      // a crowd stands on the floor: no square, pattern or tilted frame
      const { frame: _frame, ...rest } = base;
      void _frame;
      return {
        spec: { ...rest, background: null, backgroundTo: null, pattern: null },
        source: base,
        scale: 0.8 + random() * 0.38,
        move:
          roll < 0.14
            ? "hop"
            : roll < 0.26
              ? "sway"
              : roll < 0.36
                ? "bounce"
                : roll < 0.45
                  ? "nod"
                  : roll < 0.51
                    ? "turn"
                    : "",
        delay: Math.round(random() * 40) / 10,
        flip: random() < 0.3,
      };
    },
  );
}

/**
 * A congress crowd: generated citizens march past in an endless marquee, bobbing in
 * step, now and then one hops or sways. Pure CSS loops on composited layers; every
 * citizen image is composed once.
 */

export function CitizenCrowd({
  count = 20,
  size = 96,
  speed = 36,
  seed = 40,
  citizens,
  reverse = false,
  paused = false,
  label,
  onSelect,
  selectLabel: selectLabelProp,
  className = "",
}: CitizenCrowdProps) {
  const t = useCopy("crowd");
  const selectLabel =
    selectLabelProp ??
    ((_spec: CitizenSpec, index: number) => t.select(index + 1));
  const ref = useRef<HTMLDivElement>(null);
  const state = useLoop(ref, paused);
  const members = useMemo(
    () => crowdMembers(count, seed, citizens),
    [count, seed, citizens],
  );
  // overlap neighbours a little: citizens sit in a 1000×1000 canvas with air around them
  // one lap = the exact width of one lane (same rounding as the CSS widths)
  const lap = members.reduce(
    (sum, m) => sum + Math.round(size * m.scale) * 0.78,
    0,
  );
  // enough lanes to cover the band plus one lap, so no gap ever shows at any width
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry?.contentRect.width ?? 0),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const copies = Math.max(2, Math.ceil(width / Math.max(1, lap)) + 1);
  // roving tabindex: the crowd is one tab stop; arrows move between citizens
  const [active, setActive] = useState(0);
  const current = Math.min(active, members.length - 1);
  const buttons = () => [
    ...(ref.current?.querySelectorAll<HTMLButtonElement>(
      ".c40-crowd-lane:first-child > button",
    ) ?? []),
  ];
  // Bring a focused citizen wholly into the band. The march is paused while the
  // crowd has focus, so wind it to where the citizen stands mid-band (it resumes
  // from there, no jump); without a march (reduced motion) scroll the band.
  const reveal = (button: HTMLElement) => {
    const root = ref.current;
    const track = root?.firstElementChild as HTMLElement | null;
    if (!root || !track) return;
    root.scrollLeft = 0;
    const band = root.getBoundingClientRect();
    const march = track
      .getAnimations?.()
      ?.find(
        (a) =>
          (a as CSSAnimation).animationName === "c40-crowd-march" &&
          a.effect?.getComputedTiming().duration,
      );
    if (march && lap > 0) {
      const at =
        button.getBoundingClientRect().left -
        track.getBoundingClientRect().left;
      const shift = Math.min(
        lap,
        Math.max(0, at + button.offsetWidth / 2 - band.width / 2),
      );
      const duration = Number(march.effect!.getComputedTiming().duration);
      const progress = shift / lap;
      march.currentTime = (reverse ? 1 - progress : progress) * duration;
    }
    const box = button.getBoundingClientRect();
    if (box.left < band.left) root.scrollLeft -= band.left - box.left;
    else if (box.right > band.right) root.scrollLeft += box.right - band.right;
  };
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(event.key)) return;
    const list = buttons();
    const at = list.indexOf(event.currentTarget);
    if (at < 0) return;
    event.preventDefault();
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? list.length - 1
          : (at + (event.key === "ArrowRight" ? 1 : -1) + list.length) %
            list.length;
    list[next]?.focus({ preventScroll: true });
  };
  const style = {
    "--crowd-size": `${size}px`,
    "--crowd-lap": `${lap.toFixed(2)}px`,
    "--crowd-duration": `${Math.max(4, lap / Math.max(1, speed)).toFixed(2)}s`,
  } as CSSProperties;
  const lane = (copy: number) =>
    members.map((m, i) => {
      const px = Math.round(size * m.scale);
      const props = {
        className: "c40-crowd-person",
        "data-step": i % 2 ? "b" : "a",
        "data-flip": m.flip ? "true" : undefined,
        style: {
          "--px": `${px}px`,
          "--delay": `${m.delay}s`,
        } as CSSProperties,
      };
      const image = (
        <Citizen
          spec={m.spec}
          alt=""
          width={px}
          height={px}
          data-move={m.move || undefined}
          draggable={false}
        />
      );
      // only the first lane is interactive; the loop copy stays inert spans
      if (onSelect && copy === 0) {
        const name = selectLabel(m.source, i);
        return (
          <button
            key={`${copy}-${i}`}
            type="button"
            {...props}
            aria-label={name}
            title={name}
            tabIndex={i === current ? 0 : -1}
            onClick={() => onSelect(m.source)}
            onKeyDown={onKeyDown}
            onFocus={(event) => {
              // a click or Tab lands here too: this citizen keeps the tab stop
              setActive(i);
              reveal(event.currentTarget);
            }}
          >
            {image}
          </button>
        );
      }
      return (
        <span key={`${copy}-${i}`} {...props}>
          {image}
        </span>
      );
    });
  const a11y = onSelect
    ? {
        ...loopData(state),
        role: "toolbar" as const,
        "aria-label": label ?? t.label,
      }
    : loopAttrs(state, label);
  return (
    <div
      ref={ref}
      className={`c40-motion c40-crowd ${className}`}
      data-reverse={reverse ? "true" : undefined}
      data-selectable={onSelect ? "true" : undefined}
      style={style}
      {...a11y}
      onBlur={
        onSelect
          ? (event) => {
              // focus may scroll the clipped band to reveal a citizen; reset when
              // leaving so the marquee copy still covers the seam
              const root = event.currentTarget;
              if (!root.contains(event.relatedTarget as HTMLElement | null))
                root.scrollLeft = 0;
            }
          : undefined
      }
    >
      <div className="c40-crowd-track">
        <div className="c40-crowd-lane">{lane(0)}</div>
        {/* seamless-loop copies: hidden from assistive tech and the tab order */}
        {Array.from({ length: copies - 1 }, (_, i) => (
          <div key={i} className="c40-crowd-lane" aria-hidden="true" inert>
            {lane(i + 1)}
          </div>
        ))}
      </div>
    </div>
  );
}
