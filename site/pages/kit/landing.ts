// Kit routes below the tab: `#/kit/components/Slider` (a catalogue entry or
// category) and `#/kit/inputs/Slider` (a component's demo on another tab, marked
// with `data-demo="Slider …"`). One place selects the tab and lands on the target,
// for cold loads, typed hashes, Back/Forward and in-page jumps alike.
import { landOn } from "../../router";

/** DOM id of an entry (`cat-Slider`) or a category (`cat-group-inputs`). */
export const anchorId = (target: string) =>
  /^[a-z]+$/.test(target) ? `cat-group-${target}` : `cat-${target}`;

let landed: string | null = null;

/** True once per new hash; jumps that already landed mark theirs first. */
export function claimHash(hash: string): boolean {
  if (hash === landed) return false;
  landed = hash;
  return true;
}

/** `#/kit/<tab>/<target>` → its parts (`#/` and `#/kit` are the Components tab). */
export function parseKitHash(hash: string) {
  const [page = "", tab = "", target = ""] = hash
    .replace(/^#\/?/, "")
    .split("/");
  if (page !== "" && page !== "kit") return null;
  let name = target;
  try {
    name = decodeURIComponent(target);
  } catch {
    /* keep it raw */
  }
  // `explicit`: the hash names a tab (`#/kit/graphics`), not just the page (`#/`)
  return { tab: tab || "components", target: name, explicit: tab !== "" };
}

const tabButton = (tab: string) =>
  document.querySelector<HTMLElement>(
    `.workspace [role="tab"][id$="-tab-${CSS.escape(tab)}"]`,
  );

/** The element a kit hash points at, if it is rendered. */
export function findKitTarget(tab: string, target: string): HTMLElement | null {
  if (tab === "components") return document.getElementById(anchorId(target));
  return document.querySelector<HTMLElement>(
    `[role="tabpanel"][id$="-panel-${CSS.escape(tab)}"] [data-demo~="${CSS.escape(target)}"]`,
  );
}

/**
 * Show the tab of `hash` and land on its target once it is rendered and visible
 * (lazy tabs such as Motion need a few frames). A bare tab link (`#/kit/graphics`)
 * lands on its selected tab, so the panel starts right below it instead of
 * screens down under the hero. Tab clicks claim their hash first and never land.
 * Returns false for non-kit hashes.
 */
export function followKitHash(hash: string): boolean {
  const route = parseKitHash(hash);
  if (!route) return false;
  landed = hash;
  const button = tabButton(route.tab);
  if (button && button.getAttribute("aria-selected") !== "true") button.click();
  if (!route.target && !route.explicit) return true;
  let tries = 0;
  const attempt = () => {
    if (landed !== hash) return; // a newer navigation took over
    const el = route.target
      ? findKitTarget(route.tab, route.target)
      : tabButton(route.tab);
    if (
      el &&
      (el.checkVisibility?.() ?? true) &&
      (route.target || el.getAttribute("aria-selected") === "true")
    )
      return landOn(el);
    if (++tries < 180) requestAnimationFrame(attempt);
  };
  requestAnimationFrame(attempt);
  return true;
}
