import { flushSync } from "react-dom";
import { useState } from "react";
import { useSiteCopy } from "../i18n";
import "./dont-press.css";

/** Page layouts the button shuffles through (`data-layout` on `.app`). */
export const layouts = [
  "normal",
  "upside-down",
  "sidebar",
  "sidebar-end",
] as const;
export type Layout = (typeof layouts)[number];

const reduced = () =>
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Any layout but the current one. */
export function nextLayout(current: Layout, random = Math.random) {
  const others = layouts.filter((layout) => layout !== current);
  return others[Math.floor(random() * others.length)] ?? "normal";
}

/**
 * A big, tempting button that says nothing about what it does. Pressing it
 * rearranges the page grid (header, page, crowd, footer) into another layout,
 * morphing there with a view transition where the browser has one and motion
 * is welcome. Nothing is stored: a reload brings the normal page back.
 */
export function DontPress({
  layout,
  onLayout,
}: {
  layout: Layout;
  onLayout: (next: Layout) => void;
}) {
  const t = useSiteCopy().shell;
  const [pressed, setPressed] = useState(0);
  const press = () => {
    const next = nextLayout(layout);
    const apply = () =>
      flushSync(() => {
        onLayout(next);
        setPressed((n) => n + 1);
      });
    const app = document.querySelector<HTMLElement>(".app");
    if (!app || reduced() || !document.startViewTransition) return apply();
    app.classList.add("layout-morph"); // names the areas only while morphing
    document
      .startViewTransition(apply)
      .finished.finally(() => app.classList.remove("layout-morph"));
  };
  return (
    <div className="dont-press">
      <button type="button" className="dont-press-button" onClick={press}>
        <span>{t.dontPress}</span>
      </button>
      <p className="c40-visually-hidden" role="status">
        {pressed > 0 ? t.dontPressAgain[(pressed - 1) % 2] : ""}
      </p>
    </div>
  );
}
