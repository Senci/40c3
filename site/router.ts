// A tiny hash router: `#/` (kit), `#/kit/<section>`, `#/generator`, `#/desktop`.
// The query string is left to the pages (the generator keeps `?c=<spec>` there),
// so a route and a citizen can share one URL: `./?c=…#/generator`.
import { useSyncExternalStore } from "react";
import { langParam, withLangParam } from "./i18n";

export type PageId = "kit" | "generator" | "desktop";
export type Route = { page: PageId; section?: string };

/** The page tabs in order; labels, titles and descriptions live in site/i18n.ts. */
export const pageIds: readonly PageId[] = ["kit", "generator", "desktop"];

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

/** The raw hash, re-read on link clicks, back/forward and typed hashes. */
export function useHash(): string {
  return useSyncExternalStore(subscribe, snapshot, () => "");
}

/** The current route, re-rendered on link clicks, back/forward and typed hashes. */
export function useRoute(): Route {
  return parseRoute(useHash());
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

/** A `?lang=` in the address bar survives in-app navigation (links stay shareable). */
function keepLang(url: URL): URL {
  const lang = langParam(window.location.search);
  if (lang && !langParam(url.search))
    url.search = withLangParam(url.search, lang);
  return url;
}

/** Push a new history entry. Leaving the generator drops its `?c=` query (not `?lang=`). */
export function navigate(href: string) {
  const url = keepLang(new URL(href, window.location.href));
  if (url.href === window.location.href) return;
  history.pushState(null, "", url);
  window.dispatchEvent(new Event(CHANGE));
}

/**
 * Add a history entry for an in-page jump (catalogue entry, deep dive) without
 * re-rendering the app: Back returns to where the jump started.
 */
export function pushUrl(href: string) {
  const url = keepLang(new URL(href, window.location.href));
  if (url.href !== window.location.href) history.pushState(null, "", url);
}

/** Rewrite the current entry (kit sub-tabs, generator spec) without a new history step. */
export function replaceUrl(href: string) {
  history.replaceState(
    history.state,
    "",
    keepLang(new URL(href, window.location.href)),
  );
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

let stopLanding: (() => void) | null = null;
/**
 * Put `target` at the top of the viewport (below its `scroll-margin`) at once and
 * focus it, then keep it there while the page above it is still settling: lazy
 * previews mounting and `content-visibility` estimates turning into real sizes
 * move it after a single scroll. Re-checked every frame until it has not moved
 * for 10 frames, 2.5 s have passed, or the user scrolls, touches or types.
 */
export function landOn(target: HTMLElement) {
  stopLanding?.();
  if (!target.hasAttribute("tabindex") && !isFocusable(target))
    target.setAttribute("tabindex", "-1");
  const place = () => {
    target.scrollIntoView({ block: "start", behavior: "instant" });
    return target.getBoundingClientRect().top;
  };
  let top = place();
  target.focus({ preventScroll: true });
  const inputs = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
  const started = performance.now();
  let still = 0;
  let frame = 0;
  const stop = () => {
    cancelAnimationFrame(frame);
    for (const type of inputs) window.removeEventListener(type, stop, true);
    if (stopLanding === stop) stopLanding = null;
  };
  stopLanding = stop;
  for (const type of inputs)
    window.addEventListener(type, stop, { capture: true, passive: true });
  let scrolled = window.scrollY;
  const check = () => {
    const now = target.getBoundingClientRect().top;
    if (!target.isConnected || performance.now() - started > 2500)
      return stop();
    if (Math.abs(now - top) <= 1) {
      scrolled = window.scrollY;
      if (++still >= 10) return stop();
    } else if (Math.abs(window.scrollY - scrolled) > 1) {
      // the page was scrolled (scrollbar, script): that is the user's call now
      return stop();
    } else {
      // the layout above moved the target: put it back
      top = place();
      scrolled = window.scrollY;
      still = 0;
    }
    frame = requestAnimationFrame(check);
  };
  frame = requestAnimationFrame(check);
}

function isFocusable(el: HTMLElement) {
  return /^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName);
}
