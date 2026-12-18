import {
  useEffect,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";

const REDUCE = "(prefers-reduced-motion: reduce)";

function subscribeReduced(onChange: () => void) {
  const mq = window.matchMedia?.(REDUCE);
  mq?.addEventListener?.("change", onChange);
  return () => mq?.removeEventListener?.("change", onChange);
}
const getReduced = () => !!window.matchMedia?.(REDUCE).matches;

function subscribeHidden(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}
const getHidden = () => document.hidden === true;
const serverFalse = () => false;

/** True when the user asked the OS for reduced motion (false during SSR). */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReduced, getReduced, serverFalse);
}

export type LoopState = {
  /** Animations should advance: not paused, on screen, tab visible, motion allowed. */
  playing: boolean;
  /** `prefers-reduced-motion: reduce`: render one static frame. */
  reduced: boolean;
};

/**
 * Shared play/pause logic for every motion loop: pauses while the element is
 * off-screen, while the tab is hidden, when `paused` is set and under reduced motion.
 * Components put the result on their root as `data-playing` / `data-reduced`;
 * `motion.css` maps that to `animation-play-state` and `animation: none`.
 */
export function useLoop(
  ref: RefObject<Element | null>,
  paused = false,
): LoopState {
  const reduced = useReducedMotion();
  const hidden = useSyncExternalStore(subscribeHidden, getHidden, serverFalse);
  // assume visible until the observer reports, so nothing waits on a missing IO
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        const last = entries[entries.length - 1];
        if (last) setInView(last.isIntersecting);
      },
      { rootMargin: "64px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return { playing: !paused && inView && !hidden && !reduced, reduced };
}

/** `data-playing` / `data-reduced` for a loop's root element. */
export function loopData(state: LoopState) {
  return {
    "data-playing": state.playing ? "true" : "false",
    "data-reduced": state.reduced ? "true" : undefined,
  };
}

/** Root attributes shared by all loops (decorative unless labelled). */
export function loopAttrs(state: LoopState, label?: string) {
  return {
    ...loopData(state),
    ...(label
      ? { role: "img" as const, "aria-label": label }
      : { "aria-hidden": true as const }),
  };
}

/** Small deterministic PRNG (mulberry32) so seeded loops render identically in tests and SSR. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0 || 0x9e3779b9;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The 40C3 palette as CSS custom properties (resolved by the kit's `.c40` tokens). */
export const motionColors = {
  primary: "var(--color-primary, #75b54b)",
  neutral: "var(--color-neutral, #dfeed5)",
  dark: "var(--color-dark, #031202)",
  teal: "var(--color-additional-01, #13aea3)",
  lavender: "var(--color-additional-02, #999fcd)",
  lilac: "var(--color-additional-03, #b78fbf)",
  magenta: "var(--color-additional-04, #eb5d9d)",
  rose: "var(--color-additional-05, #eb6f83)",
  orange: "var(--color-additional-06, #f28931)",
  amber: "var(--color-additional-07, #fab93e)",
} as const;
