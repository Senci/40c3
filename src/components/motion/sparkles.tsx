import { useMemo, useRef, type CSSProperties } from "react";
import { artwork } from "../../catalog";
import { loopAttrs, motionColors, seeded, useLoop } from "./use-loop";

export type SparklesProps = {
  /** Number of sparks. */
  count?: number;
  /** Spark colours, picked per spark (CSS colours; palette tokens by default). */
  colors?: readonly string[];
  /** Largest spark in px (the smallest is a third of it). */
  size?: number;
  /** Seconds for one twinkle (each spark varies around it). */
  duration?: number;
  /** Height in px; ignored with `overlay`. */
  height?: number;
  /** Cover the positioned parent as a non-interactive layer instead of taking space. */
  overlay?: boolean;
  seed?: number;
  paused?: boolean;
  label?: string;
  className?: string;
};

export type Spark = {
  x: number;
  y: number;
  size: number;
  color: string;
  /** Official Star or a square badge-LED pixel. */
  kind: "star" | "pixel";
  delay: number;
  duration: number;
};

/** Seeded spark layout behind `Sparkles`. */
export function sparkField(
  count: number,
  seed: number,
  size: number,
  duration: number,
  colors: readonly string[],
): Spark[] {
  const random = seeded(seed);
  return Array.from({ length: Math.max(0, Math.round(count)) }, () => {
    const pixel = random() < 0.3;
    return {
      x: Math.round(random() * 880) / 10 + 6,
      y: Math.round(random() * 760) / 10 + 14,
      size: Math.round(
        pixel
          ? size * (0.15 + random() * 0.1)
          : size * (0.33 + random() * 0.67),
      ),
      color:
        colors[Math.floor(random() * colors.length)] ?? motionColors.primary,
      kind: pixel ? "pixel" : "star",
      delay: -Math.round(random() * duration * 10) / 10,
      duration: Math.round(duration * (0.7 + random() * 0.6) * 10) / 10,
    };
  });
}

const DEFAULT_COLORS = [
  motionColors.primary,
  motionColors.amber,
  motionColors.magenta,
  motionColors.teal,
] as const;

/**
 * Twinkling official Star sparks and badge-LED pixels drifting over a section.
 * The Star SVG is used as a CSS mask, so it takes any palette colour unmodified.
 */
export function Sparkles({
  count = 18,
  colors = DEFAULT_COLORS,
  size = 28,
  duration = 2.4,
  height = 160,
  overlay = false,
  seed = 40,
  paused = false,
  label,
  className = "",
}: SparklesProps) {
  const ref = useRef<HTMLDivElement>(null);
  const state = useLoop(ref, paused);
  const sparks = useMemo(
    () => sparkField(count, seed, size, duration, colors),
    [count, seed, size, duration, colors],
  );
  const style = {
    "--spark-url": `url("${artwork["Assets/Icons_Deco/Star.svg"]}")`,
    ...(overlay ? {} : { height: `${height}px` }),
  } as CSSProperties;
  return (
    <div
      ref={ref}
      className={`c40-motion c40-sparkles ${className}`}
      data-overlay={overlay ? "true" : undefined}
      style={style}
      {...loopAttrs(state, label)}
    >
      {sparks.map((s, i) => (
        <span
          key={i}
          className="c40-spark"
          data-kind={s.kind}
          style={
            {
              left: `${s.x}%`,
              top: `${s.y}%`,
              "--spark-size": `${s.size}px`,
              "--spark-color": s.color,
              "--spark-delay": `${s.delay}s`,
              "--spark-duration": `${s.duration}s`,
            } as CSSProperties
          }
        >
          <span />
        </span>
      ))}
    </div>
  );
}
