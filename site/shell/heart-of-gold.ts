// Heart of Gold mode: a CRT/scanline skin for the whole page, switched by the
// Konami code (↑↑↓↓←→←→BA), left with Escape, kept for this tab in
// sessionStorage. Anything else (e.g. a console command) can flip it with
// `window.dispatchEvent(new CustomEvent("c40:heart-of-gold", { detail: { on } }))`.
import { useEffect, useState } from "react";

export const HEART_OF_GOLD_EVENT = "c40:heart-of-gold";
const KEY = "c40-heart-of-gold";
export const KONAMI = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
] as const;

function stored(): boolean {
  try {
    return sessionStorage.getItem(KEY) === "on";
  } catch {
    return false;
  }
}
function store(on: boolean) {
  try {
    if (on) sessionStorage.setItem(KEY, "on");
    else sessionStorage.removeItem(KEY);
  } catch {
    /* private mode: the drive stays engaged for this page only */
  }
}

/** Ask every listener (this hook included) to switch the mode. */
export function setHeartOfGold(on: boolean) {
  window.dispatchEvent(
    new CustomEvent(HEART_OF_GOLD_EVENT, { detail: { on } }),
  );
}

const engaged = () => "heartOfGold" in document.documentElement.dataset;

/** Typing in a field never counts towards the code. */
function typing(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  )
    return true;
  return (
    target instanceof HTMLInputElement &&
    !["checkbox", "radio", "button", "submit", "reset"].includes(target.type)
  );
}

export function useHeartOfGold(): boolean {
  const [on, setOn] = useState(stored);
  useEffect(() => {
    const follow = (event: Event) => {
      const next = (event as CustomEvent<{ on?: unknown }>).detail?.on;
      if (typeof next !== "boolean") return;
      store(next);
      setOn(next);
    };
    let progress = 0;
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === "Escape" && engaged()) {
        // a dialog (lightbox) closes first; the mode goes on the next Escape
        if (!document.querySelector("dialog[open]")) setHeartOfGold(false);
        return;
      }
      if (typing(event.target)) return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      progress =
        key === KONAMI[progress] ? progress + 1 : key === KONAMI[0] ? 1 : 0;
      if (progress === KONAMI.length) {
        progress = 0;
        setHeartOfGold(!engaged());
      }
    };
    window.addEventListener(HEART_OF_GOLD_EVENT, follow);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(HEART_OF_GOLD_EVENT, follow);
      window.removeEventListener("keydown", onKey);
    };
  }, []);
  // mirrored on <html> so the scanlines also cover overscroll and the key handler can read it
  useEffect(() => {
    if (on) document.documentElement.dataset.heartOfGold = "";
    else delete document.documentElement.dataset.heartOfGold;
  }, [on]);
  return on;
}
