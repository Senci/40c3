import { useEffect, useEffectEvent, useState, type CSSProperties } from "react";
import { Citizen } from "./citizen-ui";
import { Button, Icon } from "./primitives";
import type { CitizenSpec } from "../citizen/citizen";
import { shuffleCitizen } from "../citizen/shuffle";
import { useShuffle, type ShuffleOptions } from "../hooks/use-shuffle";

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
  className?: string;
};

/**
 * A random citizen with a 40C3 "Shuffle" button: a slot-machine reel with CRT glitches,
 * a tumbling die and an overshoot settle (instant crossfade under reduced motion).
 */
export function ShuffleCitizen({
  initial,
  onChange,
  size = 240,
  label = "Shuffle",
  alt = "Random citizen",
  round = false,
  animate = false,
  shuffle: options,
  className = "",
}: ShuffleCitizenProps) {
  const [spec, setSpec] = useState<CitizenSpec>(
    () => initial ?? shuffleCitizen(),
  );
  const reportInitial = useEffectEvent(() => onChange?.(spec));
  useEffect(() => {
    reportInitial();
  }, []);
  const reel = useShuffle((next) => {
    setSpec(next);
    onChange?.(next);
  }, options);
  const busy = reel.phase === "loading" || reel.phase === "spin";
  return (
    <div
      className={`c40-shuffle ${className}`}
      data-phase={reel.phase}
      style={{ "--size": `${size}px` } as CSSProperties}
    >
      <div
        className={`c40-shuffle-stage c40-shuffle-stage--${reel.frame % 2 ? "a" : "b"}`}
      >
        <Citizen
          spec={reel.spec ?? spec}
          alt={alt}
          round={round}
          animate={animate && reel.phase === "idle"}
          loading="eager"
          width={size}
          height={size}
          {...(reel.sources ? { sources: reel.sources } : {})}
        />
      </div>
      <Button
        className="c40-shuffle-button"
        aria-busy={busy || undefined}
        onClick={reel.shuffle}
      >
        <span className="c40-shuffle-dice" aria-hidden="true">
          <Icon name="dices" />
        </span>
        {label}
      </Button>
      <span role="status" aria-live="polite" className="c40-visually-hidden">
        {reel.announcement}
      </span>
    </div>
  );
}
