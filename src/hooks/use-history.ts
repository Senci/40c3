import { useCallback, useState } from "react";

/**
 * Undo/redo state, `{past, present, future}` (Redux-undo style). A run of `"replace"`
 * updates (live drag frames) is anchored at its starting value and becomes one entry on
 * `commit`, a push, an undo or a redo.
 */
export type HistoryState<T> = {
  past: readonly T[];
  present: T;
  future: readonly T[];
  /** Value before the in-flight `"replace"` run, if one is open. */
  anchor: { value: T } | null;
};
export type HistoryOptions<T> = {
  /** Maximum undo entries; default 100. */
  limit?: number;
  /** Equal states are never pushed; default `Object.is`. */
  equals?: (a: T, b: T) => boolean;
};
export type HistoryMode = "push" | "replace";

export const historyInit = <T>(present: T): HistoryState<T> => ({
  past: [],
  present,
  future: [],
  anchor: null,
});

export function historyCommit<T>(
  s: HistoryState<T>,
  { limit = 100, equals = Object.is }: HistoryOptions<T> = {},
): HistoryState<T> {
  if (!s.anchor) return s;
  if (equals(s.anchor.value, s.present)) return { ...s, anchor: null };
  return {
    past: [...s.past, s.anchor.value].slice(-limit),
    present: s.present,
    future: [],
    anchor: null,
  };
}

export function historySet<T>(
  s: HistoryState<T>,
  next: T,
  mode: HistoryMode = "push",
  options: HistoryOptions<T> = {},
): HistoryState<T> {
  const { limit = 100, equals = Object.is } = options;
  if (mode === "replace") {
    if (equals(s.present, next)) return s;
    return { ...s, present: next, anchor: s.anchor ?? { value: s.present } };
  }
  const base = s.anchor ? s.anchor.value : s.present;
  if (equals(base, next))
    return s.anchor ? { ...s, present: next, anchor: null } : s;
  return {
    past: [...s.past, base].slice(-limit),
    present: next,
    future: [],
    anchor: null,
  };
}

export function historyUndo<T>(
  state: HistoryState<T>,
  options: HistoryOptions<T> = {},
): HistoryState<T> {
  const s = historyCommit(state, options);
  const previous = s.past.at(-1);
  if (!s.past.length) return s;
  return {
    past: s.past.slice(0, -1),
    present: previous as T,
    future: [s.present, ...s.future],
    anchor: null,
  };
}

export function historyRedo<T>(
  state: HistoryState<T>,
  options: HistoryOptions<T> = {},
): HistoryState<T> {
  const s = historyCommit(state, options);
  if (!s.future.length) return s;
  const [next, ...rest] = s.future;
  return {
    past: [...s.past, s.present].slice(-(options.limit ?? 100)),
    present: next as T,
    future: rest,
    anchor: null,
  };
}

export const historyCanUndo = <T>(
  s: HistoryState<T>,
  equals: (a: T, b: T) => boolean = Object.is,
) => s.past.length > 0 || (!!s.anchor && !equals(s.anchor.value, s.present));
export const historyCanRedo = <T>(s: HistoryState<T>) => s.future.length > 0;

export type UseHistory<T> = {
  value: T;
  /** `"push"` (default) records an undo step; `"replace"` updates live until `commit()`. */
  set: (next: T | ((prev: T) => T), mode?: HistoryMode) => void;
  /** Turn the in-flight `"replace"` run into one history entry. */
  commit: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  /** Jump to `to` and clear past and future. */
  reset: (to: T) => void;
};

/**
 * Undo/redo for any immutable value (`T` must not itself be a function). Continuous
 * controls call `set(v, "replace")` from `onChange` and `commit()` from `onChangeEnd`,
 * so one drag is one undo step; discrete controls just `set(v)`.
 */
export function useHistory<T>(
  initial: T | (() => T),
  options: HistoryOptions<T> = {},
): UseHistory<T> {
  const [state, setState] = useState<HistoryState<T>>(() =>
    historyInit(
      typeof initial === "function" ? (initial as () => T)() : initial,
    ),
  );
  const { limit = 100, equals = Object.is } = options;
  const set = useCallback(
    (next: T | ((prev: T) => T), mode: HistoryMode = "push") =>
      setState((s) =>
        historySet(
          s,
          typeof next === "function"
            ? (next as (prev: T) => T)(s.present)
            : next,
          mode,
          { limit, equals },
        ),
      ),
    [limit, equals],
  );
  const commit = useCallback(
    () => setState((s) => historyCommit(s, { limit, equals })),
    [limit, equals],
  );
  const undo = useCallback(
    () => setState((s) => historyUndo(s, { limit, equals })),
    [limit, equals],
  );
  const redo = useCallback(
    () => setState((s) => historyRedo(s, { limit, equals })),
    [limit, equals],
  );
  const reset = useCallback((to: T) => setState(historyInit(to)), []);
  return {
    value: state.present,
    set,
    commit,
    undo,
    redo,
    canUndo: historyCanUndo(state, equals),
    canRedo: historyCanRedo(state),
    reset,
  };
}
