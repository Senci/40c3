import { useEffect, useRef, type ReactNode } from "react";
import { takePendingFocus } from "../router";

/**
 * The page's h1. After a tab switch (not on first load) it takes focus, so
 * keyboard and screen reader users land at the start of the new page.
 */
export function PageTitle({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!takePendingFocus()) return;
    window.scrollTo(0, 0);
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <h1 ref={ref} tabIndex={-1} className="page-title">
      {children}
    </h1>
  );
}
