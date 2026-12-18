import { useRef, useState, type CSSProperties } from "react";
import { loopData, useLoop } from "./use-loop";

export type TypeLineProps = {
  /** Lines to type, hold and erase in turn. */
  lines?: readonly string[];
  /** Shell prompt before every line. */
  prompt?: string;
  /** Milliseconds per typed character. */
  charMs?: number;
  /** Background behind the text (the eraser is painted in it); defaults to the theme background. */
  background?: string;
  paused?: boolean;
  /** Screen-reader text; defaults to all lines, so the content is never lost. */
  label?: string;
  className?: string;
};

export const defaultTypeLines = [
  "ssh citizen@40c3.hamburg",
  "make congress",
  "echo 'be excellent to each other'",
  "mate --cold --count=2",
] as const;

/** Fractions of one line's loop: type, hold, then erase (in `motion.css`). */
export const TYPE_PHASE = 0.45;

/**
 * A terminal line that types, holds and erases rotating lines behind a blocky
 * blinking cursor. A cover in the background colour moves in `steps(n)` of `1ch`,
 * so only `transform` animates. The full text is always available to screen readers.
 */
export function TypeLine({
  lines = defaultTypeLines,
  prompt = "$",
  charMs = 70,
  background,
  paused = false,
  label,
  className = "",
}: TypeLineProps) {
  const ref = useRef<HTMLDivElement>(null);
  const state = useLoop(ref, paused);
  const [index, setIndex] = useState(0);
  const list = lines.length ? lines : [""];
  const line = list[index % list.length] ?? "";
  const n = Math.max(1, [...line].length);
  const style = {
    "--type-n": n,
    "--type-duration": `${Math.round((n * charMs) / TYPE_PHASE)}ms`,
    "--type-steps": `steps(${n}, end)`,
    ...(background ? { "--type-bg": background } : {}),
  } as CSSProperties;
  return (
    <div
      ref={ref}
      className={`c40-motion c40-typeline ${className}`}
      {...loopData(state)}
    >
      <span className="c40-visually-hidden">{label ?? list.join(" / ")}</span>
      <span className="c40-typeline-row" aria-hidden="true" style={style}>
        <span className="c40-typeline-prompt">{prompt}</span>
        <span className="c40-typeline-text">
          {line}
          <span
            key={index}
            className="c40-typeline-cover"
            onAnimationEnd={(event) => {
              if (event.target === event.currentTarget)
                setIndex((i) => (i + 1) % list.length);
            }}
          >
            <span className="c40-typeline-cursor" />
          </span>
        </span>
      </span>
    </div>
  );
}
