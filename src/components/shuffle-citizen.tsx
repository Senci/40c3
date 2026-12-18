import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Citizen } from "./citizen-ui";
import { Button, Icon } from "./primitives";
import type { CitizenSpec } from "../citizen/citizen";
import { shuffleCitizen } from "../citizen/shuffle";
import { useShuffle, type ShuffleOptions } from "../hooks/use-shuffle";
import { useCopy } from "../i18n";

export type ShuffleCitizenProps = {
  /** Start from this citizen; omitted = a fresh `shuffleCitizen()` on every mount. */
  initial?: CitizenSpec;
  /** Called with the starting citizen on mount and with every settled shuffle. */
  onChange?: (spec: CitizenSpec) => void;
  /** Rendered size in CSS px; default 240. */
  size?: number;
  /** Button text; default "Shuffle". */
  label?: string;
  /** Image alt text; default "Random citizen". */
  alt?: string;
  round?: boolean;
  /** Idle animation (bob, blink, …) between shuffles. */
  animate?: boolean;
  /** Reel length and random source, see `useShuffle`. */
  shuffle?: ShuffleOptions;
  /** Extra buttons in the Shuffle row, given the current settled citizen. */
  actions?: (spec: CitizenSpec) => ReactNode;
  className?: string;
};

/** Element.animate where available (not in every test DOM); cancelling never rejects. */
const play = (
  el: Element | null,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions,
) => {
  if (typeof el?.animate !== "function") return null;
  const a = el.animate(keyframes, options);
  a.finished?.catch(() => undefined);
  return a;
};

/**
 * A random citizen with a 40C3 "Shuffle" button: a slot-machine reel of pre-decoded
 * frames with a CRT jitter and scanline, a tumbling die and an overshoot settle (a
 * 200 ms crossfade under reduced motion). Only transform and opacity animate.
 */
export function ShuffleCitizen({
  initial,
  onChange,
  size = 240,
  label: labelProp,
  alt: altProp,
  round = false,
  animate = false,
  shuffle: options,
  actions,
  className = "",
}: ShuffleCitizenProps) {
  const t = useCopy("shuffle");
  const label = labelProp ?? t.label;
  const alt = altProp ?? t.alt;
  const [spec, setSpec] = useState<CitizenSpec>(
    () => initial ?? shuffleCitizen(),
  );
  const stage = useRef<HTMLDivElement>(null);
  const reelBox = useRef<HTMLDivElement>(null);
  const dice = useRef<HTMLSpanElement>(null);
  const reportInitial = useEffectEvent(() => onChange?.(spec));
  useEffect(() => {
    reportInitial();
  }, []);
  const reel = useShuffle((next) => {
    setSpec(next);
    onChange?.(next);
  }, options);
  const { phase, frame, reduced } = reel;
  const busy = phase === "loading" || phase === "spin";

  // the glitch: a two-step horizontal jitter on every swap
  useEffect(() => {
    if (phase !== "spin") return;
    const a = play(
      stage.current,
      [{ transform: "translateX(-5px)" }, { transform: "translateX(4px)" }],
      { duration: 90, easing: "steps(2, jump-none)" },
    );
    return () => a?.cancel();
  }, [phase, frame]);
  // the landing: a scale overshoot, or a crossfade under reduced motion
  useEffect(() => {
    if (phase !== "settle") return;
    const a = reduced
      ? play(reelBox.current, [{ opacity: 0 }, { opacity: 1 }], {
          duration: 200,
          easing: "linear",
        })
      : play(
          stage.current,
          [
            { transform: "scale(0.94)" },
            { transform: "scale(1.04)", offset: 0.6 },
            { transform: "scale(1)" },
          ],
          { duration: 250, easing: "ease-out" },
        );
    return () => a?.cancel();
  }, [phase, reduced]);
  // the die tumbles while the reel runs, and turns slowly while it is still decoding
  useEffect(() => {
    if (!busy) return;
    const a = play(
      dice.current,
      [{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }],
      phase === "loading"
        ? { duration: 1200, iterations: Infinity }
        : { duration: 360, iterations: Infinity, easing: "steps(4)" },
    );
    return () => a?.cancel();
  }, [busy, phase]);

  return (
    <div
      className={`c40-shuffle ${className}`}
      data-phase={phase}
      data-reduced={reduced ? "" : undefined}
      style={{ "--size": `${size}px` } as CSSProperties}
    >
      <div ref={stage} className="c40-shuffle-stage">
        <Citizen
          spec={spec}
          alt={alt}
          round={round}
          animate={animate && phase === "idle"}
          loading="eager"
          width={size}
          height={size}
          {...(reel.sources ? { sources: reel.sources } : {})}
        />
        {reel.urls && (
          <div ref={reelBox} className="c40-shuffle-reel" aria-hidden="true">
            {reel.urls.map((url, i) => (
              <img
                key={i}
                src={url}
                alt=""
                width={size}
                height={size}
                draggable={false}
                className={`c40-citizen${round ? " c40-citizen--round" : ""}`}
                data-on={i === reel.index ? "" : undefined}
              />
            ))}
          </div>
        )}
      </div>
      <div className="c40-shuffle-actions">
        <Button
          className="c40-shuffle-button"
          aria-busy={busy || undefined}
          data-pending={phase === "loading" ? "" : undefined}
          onClick={() => reel.shuffle()}
        >
          <span ref={dice} className="c40-shuffle-dice" aria-hidden="true">
            <Icon name="dices" />
          </span>
          {label}
        </Button>
        {actions?.(spec)}
      </div>
      <span role="status" aria-live="polite" className="c40-visually-hidden">
        {reel.announcement}
      </span>
    </div>
  );
}
