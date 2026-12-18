import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import { loopAttrs, seeded, useLoop } from "./use-loop";

export type BlinkenPattern = "text" | "life" | "heart" | "twinkle";

export type BlinkenlightsProps = {
  /** What the matrix plays. */
  pattern?: BlinkenPattern;
  /** Scrolling text for `pattern="text"` (A–Z, 0–9, `!-.♥` and space). */
  text?: string;
  cols?: number;
  rows?: number;
  /** LED pitch in px. */
  cell?: number;
  /** LED colour (a hex value, so the canvas renderer can use it too). */
  color?: string;
  /** Frames per second; Blinkenlights ran at a handful of fps, so keep it low. */
  fps?: number;
  /** Seed for `life` and `twinkle`. */
  seed?: number;
  paused?: boolean;
  label?: string;
  className?: string;
};

/** Above this many LEDs the matrix draws into one canvas instead of DOM cells. */
export const BLINKEN_CANVAS_THRESHOLD = 400;

// classic 5×7 font, column-major, bit 0 = top row
const FONT: Record<string, readonly number[]> = {
  " ": [0, 0, 0],
  "!": [0x5f],
  "-": [0x08, 0x08, 0x08],
  ".": [0x60, 0x60],
  "♥": [0x0c, 0x1e, 0x3c, 0x1e, 0x0c],
  "0": [0x3e, 0x51, 0x49, 0x45, 0x3e],
  "1": [0x00, 0x42, 0x7f, 0x40, 0x00],
  "2": [0x42, 0x61, 0x51, 0x49, 0x46],
  "3": [0x21, 0x41, 0x45, 0x4b, 0x31],
  "4": [0x18, 0x14, 0x12, 0x7f, 0x10],
  "5": [0x27, 0x45, 0x45, 0x45, 0x39],
  "6": [0x3c, 0x4a, 0x49, 0x49, 0x30],
  "7": [0x01, 0x71, 0x09, 0x05, 0x03],
  "8": [0x36, 0x49, 0x49, 0x49, 0x36],
  "9": [0x06, 0x49, 0x49, 0x29, 0x1e],
  A: [0x7e, 0x11, 0x11, 0x11, 0x7e],
  B: [0x7f, 0x49, 0x49, 0x49, 0x36],
  C: [0x3e, 0x41, 0x41, 0x41, 0x22],
  D: [0x7f, 0x41, 0x41, 0x22, 0x1c],
  E: [0x7f, 0x49, 0x49, 0x49, 0x41],
  F: [0x7f, 0x09, 0x09, 0x01, 0x01],
  G: [0x3e, 0x41, 0x41, 0x51, 0x32],
  H: [0x7f, 0x08, 0x08, 0x08, 0x7f],
  I: [0x41, 0x7f, 0x41],
  J: [0x20, 0x40, 0x41, 0x3f, 0x01],
  K: [0x7f, 0x08, 0x14, 0x22, 0x41],
  L: [0x7f, 0x40, 0x40, 0x40, 0x40],
  M: [0x7f, 0x02, 0x04, 0x02, 0x7f],
  N: [0x7f, 0x04, 0x08, 0x10, 0x7f],
  O: [0x3e, 0x41, 0x41, 0x41, 0x3e],
  P: [0x7f, 0x09, 0x09, 0x09, 0x06],
  Q: [0x3e, 0x41, 0x51, 0x21, 0x5e],
  R: [0x7f, 0x09, 0x19, 0x29, 0x46],
  S: [0x46, 0x49, 0x49, 0x49, 0x31],
  T: [0x01, 0x01, 0x7f, 0x01, 0x01],
  U: [0x3f, 0x40, 0x40, 0x40, 0x3f],
  V: [0x1f, 0x20, 0x40, 0x20, 0x1f],
  W: [0x7f, 0x20, 0x18, 0x20, 0x7f],
  X: [0x63, 0x14, 0x08, 0x14, 0x63],
  Y: [0x03, 0x04, 0x78, 0x04, 0x03],
  Z: [0x61, 0x51, 0x49, 0x45, 0x43],
};

/** Text as columns of 7-bit LED masks, one blank column between glyphs. */
export function textColumns(text: string): number[] {
  const cols: number[] = [];
  for (const ch of text.toUpperCase()) {
    cols.push(...(FONT[ch] ?? FONT[" "]!), 0);
  }
  return cols;
}

// the official Icon_Blinkenheart, 13×8, and a smaller beat
const BIG_HEART = [
  "..XXX...XXX..",
  ".XXXXX.XXXXX.",
  "XXXXXXXXXXXXX",
  "XXXXXXXXXXXXX",
  ".XXXXXXXXXXX.",
  "..XXXXXXXXX..",
  "....XXXXX....",
  "......X......",
];
const SMALL_HEART = [
  ".XX.XX.",
  "XXXXXXX",
  "XXXXXXX",
  ".XXXXX.",
  "..XXX..",
  "...X...",
];
const BEAT = [1, 0, 1, 1, 0, 0, 0, 0];

function stamp(
  frame: Uint8Array,
  cols: number,
  rows: number,
  shape: readonly string[],
) {
  const top = Math.floor((rows - shape.length) / 2);
  const left = Math.floor((cols - (shape[0]?.length ?? 0)) / 2);
  shape.forEach((line, y) => {
    for (let x = 0; x < line.length; x++) {
      const gx = left + x;
      const gy = top + y;
      if (line[x] === "X" && gx >= 0 && gy >= 0 && gx < cols && gy < rows)
        frame[gy * cols + gx] = 1;
    }
  });
}

export type BlinkenPlayer = {
  /** The current frame, `cols × rows` of 0/1. */
  frame: Uint8Array;
  /** Advance one tick and return the new frame. */
  step: () => Uint8Array;
};

/** A deterministic frame generator; tick 0 is the static frame shown under reduced motion. */
export function blinkenPlayer(
  pattern: BlinkenPattern,
  cols: number,
  rows: number,
  { text = "40C3", seed = 40 }: { text?: string; seed?: number } = {},
): BlinkenPlayer {
  const size = cols * rows;
  const random = seeded(seed);
  let tick = 0;
  if (pattern === "text") {
    const glyphs = textColumns(text);
    const width = glyphs.length;
    const top = Math.max(0, Math.floor((rows - 7) / 2));
    // start centred, then scroll in from the right edge
    const start = cols - Math.max(0, Math.floor((cols - width + 1) / 2));
    const draw = () => {
      const frame = new Uint8Array(size);
      const offset = (start + tick) % (width + cols);
      for (let x = 0; x < cols; x++) {
        const bits = glyphs[x + offset - cols] ?? 0;
        for (let y = 0; y < 7 && top + y < rows; y++)
          if (bits & (1 << y)) frame[(top + y) * cols + x] = 1;
      }
      return frame;
    };
    const player = {
      frame: draw(),
      step: () => {
        tick++;
        player.frame = draw();
        return player.frame;
      },
    };
    return player;
  }
  if (pattern === "heart") {
    const draw = () => {
      const frame = new Uint8Array(size);
      stamp(
        frame,
        cols,
        rows,
        BEAT[tick % BEAT.length] ? BIG_HEART : SMALL_HEART,
      );
      return frame;
    };
    const player = {
      frame: draw(),
      step: () => {
        tick++;
        player.frame = draw();
        return player.frame;
      },
    };
    return player;
  }
  if (pattern === "twinkle") {
    const draw = () => {
      const frame = new Uint8Array(size);
      for (let i = 0; i < size; i++) frame[i] = random() < 0.12 ? 1 : 0;
      return frame;
    };
    const player = {
      frame: draw(),
      step: () => {
        player.frame = draw();
        return player.frame;
      },
    };
    return player;
  }
  // Game of Life on a torus: random soup plus a glider, reseeded when it settles
  const soup = () => {
    const frame = new Uint8Array(size);
    for (let i = 0; i < size; i++) frame[i] = random() < 0.22 ? 1 : 0;
    const glider = [
      [1, 0],
      [2, 1],
      [0, 2],
      [1, 2],
      [2, 2],
    ];
    for (const [x, y] of glider) frame[(y! % rows) * cols + (x! % cols)] = 1;
    return frame;
  };
  const player = {
    frame: soup(),
    step: () => {
      const prev = player.frame;
      const next = new Uint8Array(size);
      let alive = 0;
      let changed = 0;
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          let n = 0;
          for (let dy = -1; dy <= 1; dy++)
            for (let dx = -1; dx <= 1; dx++) {
              if (!dx && !dy) continue;
              n +=
                prev[
                  ((y + dy + rows) % rows) * cols + ((x + dx + cols) % cols)
                ]!;
            }
          const i = y * cols + x;
          const on = n === 3 || (n === 2 && prev[i] === 1) ? 1 : 0;
          next[i] = on;
          alive += on;
          if (on !== prev[i]) changed++;
        }
      tick++;
      player.frame =
        alive === 0 || changed === 0 || tick % 240 === 0 ? soup() : next;
      return player.frame;
    },
  };
  return player;
}

/**
 * A pixel LED wall in homage to Project Blinkenlights: scrolling text, Game of Life,
 * the beating Blinkenheart or random twinkle. DOM cells up to 400 LEDs, one canvas above.
 * The frame timer only runs while the matrix is visible and playing.
 */
export function Blinkenlights({
  pattern = "text",
  text = "40C3",
  cols = 32,
  rows = 9,
  cell = 10,
  color = "#75b54b",
  fps = 8,
  seed = 40,
  paused = false,
  label,
  className = "",
}: BlinkenlightsProps) {
  const ref = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const state = useLoop(ref, paused);
  const canvas = cols * rows > BLINKEN_CANVAS_THRESHOLD;
  const first = useMemo(
    () => blinkenPlayer(pattern, cols, rows, { text, seed }).frame,
    [pattern, cols, rows, text, seed],
  );
  // one player per configuration, kept across pause/play so the loop resumes in place
  const player = useMemo(
    () => blinkenPlayer(pattern, cols, rows, { text, seed }),
    [pattern, cols, rows, text, seed],
  );

  useEffect(() => {
    const el = canvasRef.current;
    if (!canvas || !el) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    el.width = cols * cell * dpr;
    el.height = rows * cell * dpr;
    ctx.scale(dpr, dpr);
    const draw = (frame: Uint8Array) => {
      ctx.clearRect(0, 0, cols * cell, rows * cell);
      ctx.fillStyle = color;
      for (let i = 0; i < frame.length; i++) {
        ctx.globalAlpha = frame[i] ? 1 : 0.14;
        ctx.fillRect(
          (i % cols) * cell + 1,
          Math.floor(i / cols) * cell + 1,
          cell - 2,
          cell - 2,
        );
      }
    };
    // reduced motion always shows the designed still frame (centred text, big heart)
    draw(state.reduced ? first : player.frame);
    if (!state.playing) return;
    const timer = window.setInterval(
      () => draw(player.step()),
      1000 / Math.max(1, fps),
    );
    return () => window.clearInterval(timer);
  }, [
    canvas,
    cols,
    rows,
    cell,
    color,
    first,
    fps,
    player,
    state.playing,
    state.reduced,
  ]);

  useEffect(() => {
    const grid = ref.current?.firstElementChild;
    if (canvas || !grid) return;
    const cells = grid.children;
    // React rendered `first`; the player may be further along (resumed loop): repaint
    // everything once, then flip only the LEDs that change
    let shown: Uint8Array | null = null;
    const paint = (frame: Uint8Array) => {
      for (let i = 0; i < frame.length; i++)
        if (!shown || frame[i] !== shown[i])
          (cells[i] as HTMLElement | undefined)?.toggleAttribute(
            "data-on",
            frame[i] === 1,
          );
      shown = frame;
    };
    paint(state.reduced ? first : player.frame);
    if (!state.playing) return;
    const timer = window.setInterval(
      () => paint(player.step()),
      1000 / Math.max(1, fps),
    );
    return () => window.clearInterval(timer);
  }, [canvas, first, fps, player, state.playing, state.reduced]);

  const style = {
    "--blinken-on": color,
    "--blinken-cell": `${cell}px`,
    "--blinken-cols": cols,
    "--blinken-rows": rows,
  } as CSSProperties;
  return (
    <div
      ref={ref}
      className={`c40-motion c40-blinken ${className}`}
      data-pattern={pattern}
      style={style}
      {...loopAttrs(state, label)}
    >
      {canvas ? (
        <canvas
          ref={canvasRef}
          className="c40-blinken-canvas"
          width={cols * cell}
          height={rows * cell}
        />
      ) : (
        <div className="c40-blinken-grid">
          {Array.from(first, (on, i) => (
            <i key={i} data-on={on ? "" : undefined} />
          ))}
        </div>
      )}
    </div>
  );
}
