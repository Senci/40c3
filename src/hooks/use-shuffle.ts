import { useCallback, useEffect, useRef, useState } from "react";
import {
  citizenDataUrl,
  citizenSources,
  composeCitizen,
  loadCitizenSources,
  type CitizenSpec,
} from "../citizen/citizen";
import { shuffleCitizen } from "../citizen/shuffle";
import { en, useCopy } from "../i18n";

/** English strings of the shuffle reel and `ShuffleCitizen`; set others with `LocaleProvider`. */
export const shuffleCopy = en.shuffle;

export type ShufflePhase = "idle" | "loading" | "spin" | "settle";
/** Maps every reel frame (the last one is the result), e.g. to keep locked parts. */
export type ShuffleTransform = (
  spec: CitizenSpec,
  index: number,
) => CitizenSpec;
/** Per-run overrides for `shuffle()`. */
export type ShuffleRunOptions = {
  /** Frames for this run only (e.g. 4 for a short reel). */
  frames?: number;
  /** Transform for this run only; replaces the hook's `transform`. */
  transform?: ShuffleTransform;
};
export type ShuffleOptions = {
  /** Specs shown per run, the last one is the result; default 12. */
  frames?: number;
  /**
   * Applied to every reel frame before it is composed, so the reel already shows
   * what the result will keep (e.g. locked parts). `index` runs 0…frames-1.
   */
  transform?: ShuffleTransform;
  /** Random source for the specs (seed it for reproducible reels). */
  random?: () => number;
  /** Live-region text once a run settles; default the locale's `shuffle.announcement`. */
  announcement?: string;
};
export type UseShuffle = {
  /**
   * Start (or restart) a run. Safe to call while one is playing. Optional per-run
   * `frames` / `transform` override the hook options for this run.
   */
  shuffle: (run?: ShuffleRunOptions) => void;
  /** Stop a running reel without settling: `onSettle` is not called. */
  cancel: () => void;
  /** The reel frame to show instead of your own spec, or `null` when idle. */
  spec: CitizenSpec | null;
  /** Increments on every swap: retrigger a glitch on it. */
  frame: number;
  /** `loading` = the reel is still being decoded (show a pending state). */
  phase: ShufflePhase;
  /** Text for a polite live region: "New citizen" once a run settles. */
  announcement: string;
  /** Preloaded part sources for every reel spec; pass to `Citizen` to avoid flicker. */
  sources: Readonly<Record<string, string>> | null;
  /**
   * Composed, already decoded image URLs of the running reel (`null` outside a run).
   * Stack them and show only `urls[index]`, so no `src` changes mid-run. The last URL
   * is exactly what `Citizen` renders for the settled spec (with `animate` off), so the
   * hand-over does not flash.
   */
  urls: readonly string[] | null;
  /** Index of the visible frame in `urls`. */
  index: number;
  /** The run honours `prefers-reduced-motion`: one frame, crossfaded in. */
  reduced: boolean;
};

/** Slot-machine pacing: ~90 ms between the first swaps, easing to ~280 ms (~1.7 s for 12). */
export function shuffleDelays(frames: number): number[] {
  const gaps = Math.max(0, frames - 1);
  return Array.from({ length: gaps }, (_, i) =>
    Math.round(90 + 190 * (gaps > 1 ? i / (gaps - 1) : 1) ** 2),
  );
}
const SETTLE_MS = 250;
const FADE_MS = 200;

type Reel = {
  /** The transformed specs that were composed (the last one is the result). */
  specs: CitizenSpec[];
  urls: string[];
  sources: Record<string, string>;
  /** Holds the decoded images (and their cache entries) for the run. */
  images: HTMLImageElement[];
};

type IdleWindow = {
  requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => number;
};
/** Yields to the browser between compositions, so no single task runs long. */
const idle = () =>
  new Promise<void>((done) => {
    const ric = (globalThis as IdleWindow).requestIdleCallback;
    if (ric) ric(() => done(), { timeout: 80 });
    else setTimeout(done, 0);
  });

/** Compose every spec of a reel and resolve once each image is decoded. */
async function prepareReel(specs: CitizenSpec[]): Promise<Reel> {
  const sources = await loadCitizenSources([
    ...new Set(specs.flatMap(citizenSources)),
  ]);
  const urls: string[] = [];
  const images: HTMLImageElement[] = [];
  const decoded: Promise<unknown>[] = [];
  for (const spec of specs) {
    await idle();
    const url = citizenDataUrl(composeCitizen(spec, sources));
    urls.push(url);
    if (typeof Image === "undefined") continue;
    const img = new Image();
    img.src = url;
    images.push(img);
    if (typeof img.decode === "function")
      decoded.push(img.decode().catch(() => undefined));
  }
  await Promise.all(decoded);
  return { specs, urls, sources, images };
}

const clearAll = (timers: { current: number[] }) => {
  timers.current.forEach((t) => window.clearTimeout(t));
  timers.current = [];
};
const prefersReduced = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

type Pending = { key: string; promise: Promise<Reel>; reel: Reel | null };
type Plan = { frames: number; transform: ShuffleTransform | undefined };

/**
 * Drives the shuffle motion graphic for any citizen preview. The next reel of random
 * specs is composed and decoded ahead of time (on mount and after every run, in idle
 * time), so a press starts at once; frames then swap at a slowing pace and
 * `onSettle(final)` fires on the last one. Under `prefers-reduced-motion` there is no
 * reel, only a 200 ms crossfade to the new citizen. A `transform` maps every frame
 * (a reel restarts its decode only when the transformed frames differ from the
 * prefetched ones); `cancel()` stops a run without settling.
 */
export function useShuffle(
  onSettle: (spec: CitizenSpec) => void,
  {
    frames = 12,
    transform,
    random = Math.random,
    announcement: announcementProp,
  }: ShuffleOptions = {},
): UseShuffle {
  const t = useCopy("shuffle");
  const announcement = announcementProp ?? t.announcement;
  const [state, setState] = useState<
    Omit<UseShuffle, "shuffle" | "cancel" | "sources">
  >({
    spec: null,
    frame: 0,
    phase: "idle",
    announcement: "",
    urls: null,
    index: 0,
    reduced: false,
  });
  const [sources, setSources] = useState<Readonly<
    Record<string, string>
  > | null>(null);
  const run = useRef(0);
  const timers = useRef<number[]>([]);
  const settleRef = useRef(onSettle);
  const opts = useRef({ frames, transform, random, announcement });
  /** Random (untransformed) specs for the next run, per reel length. */
  const raw = useRef(new Map<number, CitizenSpec[]>());
  const next = useRef<Pending | null>(null);
  const playing = useRef<Reel | null>(null);
  /** The last run's plan: the idle prefetch prepares the same kind of reel. */
  const lastPlan = useRef<Plan | null>(null);
  useEffect(() => {
    settleRef.current = onSettle;
    opts.current = { frames, transform, random, announcement };
  });

  /** The next reel for `plan`, prepared now if it is not already on its way. */
  const prefetch = useCallback((plan?: Plan): Pending => {
    const { frames: f, transform: map } = plan ??
      lastPlan.current ?? {
        frames: opts.current.frames,
        transform: opts.current.transform,
      };
    const n = Math.max(1, Math.round(f));
    let base = raw.current.get(n);
    if (!base) {
      base = Array.from({ length: n }, () =>
        shuffleCitizen(opts.current.random),
      );
      raw.current.set(n, base);
    }
    const specs = map ? base.map((spec, i) => map(spec, i)) : base;
    const key = JSON.stringify(specs);
    if (next.current?.key === key) return next.current;
    const entry: Pending = {
      key,
      promise: idle().then(() => prepareReel(specs)),
      reel: null,
    };
    entry.promise.then(
      (reel) => {
        entry.reel = reel;
      },
      () => {
        if (next.current === entry) next.current = null;
      },
    );
    next.current = entry;
    return entry;
  }, []);

  useEffect(() => {
    prefetch();
    const runs = run;
    const pending = timers;
    return () => {
      runs.current++;
      clearAll(pending);
      playing.current = null;
    };
  }, [prefetch]);

  const cancel = useCallback(() => {
    run.current++;
    clearAll(timers);
    playing.current = null;
    setState((s) =>
      s.phase === "idle"
        ? s
        : { ...s, spec: null, urls: null, index: 0, phase: "idle" },
    );
  }, []);

  const shuffle = useCallback(
    (options?: ShuffleRunOptions) => {
      const id = ++run.current;
      clearAll(timers);
      const plan: Plan = {
        frames: options?.frames ?? opts.current.frames,
        transform:
          options && "transform" in options
            ? options.transform
            : opts.current.transform,
      };
      lastPlan.current = plan;
      const reduce = prefersReduced();
      const later = (ms: number, fn: () => void) =>
        timers.current.push(
          window.setTimeout(() => run.current === id && fn(), ms),
        );
      const done = () => {
        playing.current = null;
        setState((s) => ({
          ...s,
          spec: null,
          urls: null,
          index: 0,
          phase: "idle",
          announcement: opts.current.announcement,
        }));
        later(0, prefetch);
      };
      const start = (reel: Reel) => {
        if (next.current?.reel === reel) next.current = null;
        raw.current.delete(reel.specs.length);
        playing.current = reel;
        prefetch(); // in idle time, so a restart mid-run is instant too
        const final = reel.specs[reel.specs.length - 1]!;
        const last = reel.urls.length - 1;
        setSources((prev) => ({ ...prev, ...reel.sources }));
        if (reduce || last < 1) {
          // no reel: the new citizen fades in over the old one, then takes over
          setState((s) => ({
            ...s,
            spec: null,
            frame: s.frame + 1,
            phase: "settle",
            announcement: "",
            urls: last < 0 ? null : [reel.urls[last]!],
            index: 0,
            reduced: true,
          }));
          later(FADE_MS, () => settleRef.current(final));
          later(FADE_MS + 60, done);
          return;
        }
        const delays = shuffleDelays(reel.specs.length);
        let at = 0;
        reel.specs.slice(0, -1).forEach((spec, i) => {
          later(at, () =>
            setState((s) => ({
              ...s,
              spec,
              frame: s.frame + 1,
              phase: "spin",
              announcement: "",
              urls: reel.urls,
              index: i,
              reduced: false,
            })),
          );
          at += delays[i] ?? 0;
        });
        later(at, () => {
          settleRef.current(final);
          setState((s) => ({
            ...s,
            spec: null,
            frame: s.frame + 1,
            phase: "settle",
            urls: reel.urls,
            index: last,
          }));
        });
        later(at + SETTLE_MS, done);
      };

      const entry = prefetch(plan);
      if (entry.reel) return start(entry.reel);
      // still decoding: show the pending die and start as soon as the reel is ready
      setState((s) => ({
        ...s,
        spec: null,
        urls: null,
        phase: "loading",
        announcement: "",
      }));
      entry.promise.then(
        (reel) => {
          if (run.current === id) start(reel);
        },
        // sources unavailable: still give a new citizen, just without the reel
        () => {
          if (run.current !== id) return;
          const last = Math.max(1, Math.round(plan.frames)) - 1;
          const spec = shuffleCitizen(opts.current.random);
          settleRef.current(plan.transform ? plan.transform(spec, last) : spec);
          done();
        },
      );
    },
    [prefetch],
  );

  return { ...state, shuffle, cancel, sources };
}
