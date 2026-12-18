import { useRef, type CSSProperties } from "react";
import { artwork } from "../../catalog";
import { loopAttrs, motionColors, useLoop } from "./use-loop";

const PATTERNS = {
  0: "Assets/Patterns/Pattern0.svg",
  1: "Assets/Patterns/Pattern1.svg",
  2: "Assets/Patterns/Pattern2.svg",
  3: "Assets/Patterns/Pattern3.svg",
} as const;

export type CircuitPulseProps = {
  /** Which official circuit pattern carries the pulses. */
  pattern?: 0 | 1 | 2 | 3;
  /** Strip height in px; the pattern tiles horizontally to fill the width. */
  height?: number;
  /** Up to three pulse colours (CSS colours; palette tokens by default). */
  colors?: readonly string[];
  /** Seconds for a packet to cross one tile width. */
  duration?: number;
  /** Colour of the idle wires (defaults to the theme's line colour). */
  wire?: string;
  paused?: boolean;
  label?: string;
  className?: string;
};

/**
 * Data on the wire: light packets race along an official 40C3 circuit pattern.
 * The pattern is a CSS mask over gradient beams that only translate, so the
 * loop stays on the compositor.
 */
export function CircuitPulse({
  pattern = 0,
  height = 120,
  colors = [motionColors.primary, motionColors.teal, motionColors.amber],
  duration = 6,
  wire,
  paused = false,
  label,
  className = "",
}: CircuitPulseProps) {
  const ref = useRef<HTMLDivElement>(null);
  const state = useLoop(ref, paused);
  const [a = motionColors.primary, b = a, c = b] = colors;
  const style = {
    "--circuit-url": `url("${artwork[PATTERNS[pattern]]}")`,
    "--circuit-h": `${height}px`,
    "--circuit-duration": `${duration}s`,
    "--pulse-a": a,
    "--pulse-b": b,
    "--pulse-c": c,
    ...(wire ? { "--circuit-wire": wire } : {}),
  } as CSSProperties;
  return (
    <div
      ref={ref}
      className={`c40-motion c40-circuit ${className}`}
      data-pattern={pattern}
      style={style}
      {...loopAttrs(state, label)}
    >
      <div className="c40-circuit-wires" />
      <div className="c40-circuit-live">
        <div className="c40-circuit-beam c40-circuit-beam--x" />
        <div className="c40-circuit-beam c40-circuit-beam--y" />
      </div>
    </div>
  );
}
