import { useEffect, useRef, useState, type ReactNode } from "react";

export type MotionState = {
  /** True while the slot is off-screen or the tab is hidden. */
  paused: boolean;
  /** `prefers-reduced-motion: reduce`: show a still frame. */
  reduced: boolean;
};

const reducedQuery = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)") ?? null;

/**
 * A reserved place for a decorative loop (CitizenCrowd, Blinkenlights,
 * CircuitPulse, Chaospost…). It reports whether the loop should run: paused
 * off-screen and in background tabs, still under reduced motion. CSS
 * animations inside pause by themselves via `data-paused`.
 * Empty slots render nothing visible until a component lands in them.
 */
export function MotionSlot({
  name,
  className = "",
  label,
  children,
}: {
  name: "crowd" | "hero-lights" | "circuit" | "chaospost";
  className?: string;
  /** Interactive loops (crowd buttons) get a labelled landmark instead of aria-hidden. */
  label?: string;
  children?: ReactNode | ((state: MotionState) => ReactNode);
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [reduced, setReduced] = useState(
    () => reducedQuery()?.matches ?? false,
  );
  useEffect(() => {
    const el = ref.current;
    const query = reducedQuery();
    const onReduce = () => setReduced(!!query?.matches);
    const onVisibility = () => setHidden(document.hidden);
    query?.addEventListener("change", onReduce);
    document.addEventListener("visibilitychange", onVisibility);
    let io: IntersectionObserver | undefined;
    if (el && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => setVisible(entries.some((e) => e.isIntersecting)),
        { rootMargin: "100px" },
      );
      io.observe(el);
    }
    return () => {
      io?.disconnect();
      query?.removeEventListener("change", onReduce);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);
  const state = { paused: !visible || hidden, reduced };
  const content = typeof children === "function" ? children(state) : children;
  const props = {
    className: `motion-slot slot-${name} ${className}`,
    "data-slot": name,
    "data-empty": content ? undefined : "",
    "data-paused": state.paused ? "" : undefined,
    "data-reduced": reduced ? "" : undefined,
  };
  // decorative loops are never announced; interactive ones get a labelled landmark
  return label ? (
    <aside ref={ref as React.Ref<HTMLElement>} aria-label={label} {...props}>
      {content}
    </aside>
  ) : (
    <div ref={ref} aria-hidden="true" {...props}>
      {content}
    </div>
  );
}
