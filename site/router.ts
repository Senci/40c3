// A tiny hash router: `#/` (kit), `#/kit/<section>`, `#/generator`, `#/desktop`.
// The query string is left to the pages (the generator keeps `?c=<spec>` there),
// so a route and a citizen can share one URL: `./?c=…#/generator`.
import { useSyncExternalStore } from "react";

export type PageId = "kit" | "generator" | "desktop";
export type Route = { page: PageId; section?: string };

export const pages: readonly {
  id: PageId;
  label: string;
  title: string;
  description: string;
}[] = [
  {
    id: "kit",
    label: "Interface kit",
    title: "40C3 / Citizen Interface Kit",
    description:
      "An independent 40C3 React kit: build interfaces for citizens, not models.",
  },
  {
    id: "generator",
    label: "Citizen generator",
    title: "40C3 / Citizen Generator",
    description:
      "Assemble your own 40C3 Model Citizen from the official parts and take it home as SVG, PNG or an animated fediverse avatar.",
  },
  {
    id: "desktop",
    label: "Desktop theme",
    title: "40C3 / Desktop Theme",
    description:
      "An unofficial 40C3 Model Citizens theme for the whole Linux desktop: boot, disk unlock, login, shell, editors and more.",
  },
];

export function parseRoute(hash: string): Route {
  const [page, section] = hash.replace(/^#\/?/, "").split("/");
  if (page === "generator" || page === "desktop") return { page };
  if (page === "kit" && section) return { page: "kit", section };
  return { page: "kit" };
}

export function routeHref(route: Route): string {
  if (route.page === "kit")
    return route.section ? `./#/kit/${route.section}` : "./#/";
  return `./#/${route.page}`;
}

const CHANGE = "c40:route";
function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  window.addEventListener(CHANGE, onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(CHANGE, onChange);
  };
}
const snapshot = () => window.location.hash;

/** The current route, re-rendered on link clicks, back/forward and typed hashes. */
export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, snapshot, () => "");
  return parseRoute(hash);
}

// Set when a navigation changes the page, so the new page focuses its h1
// (not on first load: focus starts at the top of the document as usual).
let lastPage: PageId | null = null;
let focusPending = false;
export function notePage(page: PageId) {
  if (lastPage !== null && lastPage !== page) focusPending = true;
  lastPage = page;
}
export function takePendingFocus(): boolean {
  const pending = focusPending;
  focusPending = false;
  return pending;
}

/** Push a new history entry. Leaving the generator drops its `?c=` query. */
export function navigate(href: string) {
  const url = new URL(href, window.location.href);
  if (url.href === window.location.href) return;
  history.pushState(null, "", url);
  window.dispatchEvent(new Event(CHANGE));
}

/** Rewrite the current entry (kit sub-tabs, generator spec) without a new history step. */
export function replaceUrl(href: string) {
  history.replaceState(history.state, "", new URL(href, window.location.href));
}

/**
 * Legacy links: `./#c=<spec>` (the generator before it joined the app) becomes
 * `./?c=<spec>#/generator`. Run once before the first render.
 */
export function upgradeLegacyHash() {
  // read the raw value: URLSearchParams would turn base64 `+` into spaces
  const match = /^#c=([^&]*)/.exec(window.location.hash);
  if (!match?.[1]) return;
  let raw = match[1];
  try {
    raw = decodeURIComponent(raw);
  } catch {
    /* keep it as it came */
  }
  const url = new URL(window.location.href);
  url.search = `?c=${encodeURIComponent(raw)}`;
  url.hash = "#/generator";
  history.replaceState(null, "", url);
}

/**
 * In-page anchors (`href="#install"`) would replace the route hash, so they
 * scroll to and focus their target instead.
 */
export function handleInPageLinks() {
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const link = (event.target as Element | null)?.closest?.("a[href^='#']");
    const href = link?.getAttribute("href") ?? "";
    if (!link || href.startsWith("#/") || href.length < 2) return;
    const target = document.getElementById(decodeURIComponent(href.slice(1)));
    if (!target) return;
    event.preventDefault();
    focusElement(target);
  });
}

export function focusElement(target: HTMLElement) {
  if (!target.hasAttribute("tabindex") && !isFocusable(target))
    target.setAttribute("tabindex", "-1");
  const reduce = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  target.scrollIntoView({
    behavior: reduce ? "auto" : "smooth",
    block: "start",
  });
  target.focus({ preventScroll: true });
}
function isFocusable(el: HTMLElement) {
  return /^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName);
}
