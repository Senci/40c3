import { useRef, type CSSProperties } from "react";
import { Artwork } from "../primitives";
import { loopAttrs, useLoop } from "./use-loop";

export type ChaospostProps = {
  /** Sending station name. */
  from?: string;
  /** Receiving station name. */
  to?: string;
  /** Capsule height in px. */
  size?: number;
  /** Seconds for one send + pause cycle (the shot itself takes ~40 %). */
  duration?: number;
  paused?: boolean;
  label?: string;
  className?: string;
};

/**
 * Chaospost tube mail: a capsule with the official Chaospost badge shoots through a
 * pipe from one station to the next, the receiving LED blinks, pause, repeat.
 */
export function Chaospost({
  from = "TX",
  to = "RX",
  size = 36,
  duration = 4.5,
  paused = false,
  label,
  className = "",
}: ChaospostProps) {
  const ref = useRef<HTMLDivElement>(null);
  const state = useLoop(ref, paused);
  const style = {
    "--post-size": `${size}px`,
    "--post-duration": `${duration}s`,
  } as CSSProperties;
  return (
    <div
      ref={ref}
      className={`c40-motion c40-post ${className}`}
      style={style}
      {...loopAttrs(state, label)}
    >
      <span className="c40-post-station" data-end="from">
        <span className="c40-post-led" />
        {from}
      </span>
      <div className="c40-post-pipe">
        <div className="c40-post-carrier">
          <span className="c40-post-capsule">
            <Artwork
              asset="Assets/Icons_Deco/Chaospost.svg"
              alt=""
              loading="eager"
              decoding="async"
              width={Math.round((size * 134.3) / 81.7)}
              height={size}
              draggable={false}
            />
          </span>
        </div>
      </div>
      <span className="c40-post-station" data-end="to">
        <span className="c40-post-led" />
        {to}
      </span>
    </div>
  );
}
