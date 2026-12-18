import { useCallback, useEffect, useRef, useState } from "react";
import {
  citizenSources,
  loadCitizenSources,
  type CitizenSpec,
} from "../citizen/citizen";
import { shuffleCitizen } from "../citizen/shuffle";

export type ShufflePhase = "idle" | "loading" | "spin" | "settle";
export type ShuffleOptions = {
  /** Specs shown per run, the last one is the result; default 10. */
  frames?: number;
  /** Random source for the specs (seed it for reproducible reels). */
  random?: () => number;
};
export type UseShuffle = {
  /** Start (or restart) a run. Safe to call while one is playing. */
  shuffle: () => void;
  /** The reel frame to show instead of your own spec, or `null` when idle. */
  spec: CitizenSpec | null;
  /** Increments on every swap: alternate a class on it to retrigger CSS glitches. */
  frame: number;
  phase: ShufflePhase;
  /** Text for a polite live region: "New citizen" once a run settles. */
  announcement: string;
  /** Preloaded part sources for every reel spec; pass to `Citizen` to avoid flicker. */
  sources: Readonly<Record<string, string>> | null;
};

/** Slot-machine pacing: ~50 ms between the first swaps, slowing to ~160 ms (~900 ms total). */
export function shuffleDelays(frames: number): number[] {
  const gaps = Math.max(0, frames - 1);
  return Array.from({ length: gaps }, (_, i) =>
    Math.round(50 + 110 * (gaps > 1 ? i / (gaps - 1) : 1) ** 2),
  );
}
const SETTLE_MS = 320;
const clearAll = (timers: { current: number[] }) => {
  timers.current.forEach((t) => window.clearTimeout(t));
  timers.current = [];
};
const FADE_MS = 150;

/**
 * Drives the shuffle motion graphic for any citizen preview: preloads a reel of random
 * specs, swaps through them at a slowing pace, then calls `onSettle(final)`. Under
 * `prefers-reduced-motion` it settles at once (pair with a 150 ms crossfade).
 */
export function useShuffle(
  onSettle: (spec: CitizenSpec) => void,
  { frames = 10, random = Math.random }: ShuffleOptions = {},
): UseShuffle {
  const [state, setState] = useState<{
    spec: CitizenSpec | null;
    frame: number;
    phase: ShufflePhase;
    announcement: string;
  }>({ spec: null, frame: 0, phase: "idle", announcement: "" });
  const [sources, setSources] = useState<Readonly<
    Record<string, string>
  > | null>(null);
  const run = useRef(0);
  const timers = useRef<number[]>([]);
  const settleRef = useRef(onSettle);
  useEffect(() => {
    settleRef.current = onSettle;
  });
  useEffect(
    () => () => {
      run.current++;
      clearAll(timers);
    },
    [],
  );

  const shuffle = useCallback(() => {
    const id = ++run.current;
    clearAll(timers);
    const reduce =
      typeof window !== "undefined" &&
      !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const n = reduce ? 1 : Math.max(1, Math.round(frames));
    const reel = Array.from({ length: n }, () => shuffleCitizen(random));
    const final = reel[n - 1]!;
    const later = (ms: number, fn: () => void) =>
      timers.current.push(
        window.setTimeout(() => run.current === id && fn(), ms),
      );
    const finish = () => {
      settleRef.current(final);
      setState((s) => ({
        spec: null,
        frame: s.frame + 1,
        phase: "settle",
        announcement: "",
      }));
      later(reduce ? FADE_MS : SETTLE_MS, () =>
        setState((s) => ({ ...s, phase: "idle", announcement: "New citizen" })),
      );
    };
    setState((s) => ({ ...s, phase: "loading", announcement: "" }));
    loadCitizenSources([...new Set(reel.flatMap(citizenSources))]).then(
      (loaded) => {
        if (run.current !== id) return;
        setSources((prev) => ({ ...prev, ...loaded }));
        const delays = shuffleDelays(n);
        let at = 0;
        reel.slice(0, -1).forEach((spec, i) => {
          later(at, () =>
            setState((s) => ({
              ...s,
              spec,
              frame: s.frame + 1,
              phase: "spin",
            })),
          );
          at += delays[i] ?? 0;
        });
        later(at, finish);
      },
      // sources unavailable: still give a new citizen, just without the reel
      () => run.current === id && finish(),
    );
  }, [frames, random]);

  return { ...state, shuffle, sources };
}
