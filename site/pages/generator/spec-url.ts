// The citizen lives in the query string (`?c=<base64 JSON>`), so a link is
// the save file and it can sit next to the `#/generator` route.
import { defaultCitizen, type CitizenSpec } from "../../../src";

export function encodeSpec(spec: CitizenSpec): string {
  return btoa(JSON.stringify(spec));
}

export function decodeSpec(raw: string | null): CitizenSpec | null {
  if (!raw) return null;
  try {
    // a `+` that arrived unescaped reads back as a space
    const parsed: unknown = JSON.parse(atob(raw.replace(/ /g, "+")));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
      return null;
    return { ...defaultCitizen, ...(parsed as Partial<CitizenSpec>) };
  } catch {
    return null; // a broken link falls back to the default citizen
  }
}

export const specFromUrl = () =>
  decodeSpec(new URLSearchParams(window.location.search).get("c"));

/** The same URL with `?c=` set to this spec, route hash kept. */
export function urlWithSpec(spec: CitizenSpec): string {
  const url = new URL(window.location.href);
  url.search = `?c=${encodeURIComponent(encodeSpec(spec))}`;
  return url.href;
}
