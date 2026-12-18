// One theme for the whole site: stored choice, else the system preference.
// index.html runs the same logic inline before first paint (no flash).
import { useEffect, useState } from "react";

export type Theme = "dark" | "light";
export const THEME_KEY = "c40-theme";
const colors: Record<Theme, string> = { dark: "#031202", light: "#dfeed5" };

function stored(): Theme | null {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return value === "dark" || value === "light" ? value : null;
  } catch {
    return null;
  }
}
const system = (): Theme =>
  window.matchMedia?.("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";

export function initialTheme(): Theme {
  const preset = document.documentElement.dataset.theme;
  if (preset === "dark" || preset === "light") return preset;
  return stored() ?? system();
}

/** Paint `<html>` and the browser chrome to match, so overscroll never flashes white. */
export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", colors[theme]);
}

export function useTheme(): [Theme, (theme: Theme) => void] {
  const [theme, setTheme] = useState<Theme>(initialTheme);
  useEffect(() => applyTheme(theme), [theme]);
  // Follow the system until the visitor picks a side.
  useEffect(() => {
    const query = window.matchMedia?.("(prefers-color-scheme: light)");
    if (!query) return;
    const follow = () => {
      if (!stored()) setTheme(query.matches ? "light" : "dark");
    };
    query.addEventListener("change", follow);
    return () => query.removeEventListener("change", follow);
  }, []);
  const choose = (next: Theme) => {
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* private mode: the choice lasts for this visit only */
    }
    setTheme(next);
  };
  return [theme, choose];
}
