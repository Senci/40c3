// The citizen lives in the query string (`?c=<base64 JSON>`), so a link is
// the save file and it can sit next to the `#/generator` route. Dice locks ride
// along as `&l=part.head,color.main` (old links without `l` simply have no locks).
import { defaultCitizen, type CitizenSpec } from "../../../src";
import { decodeLocks, encodeLocks, type LockKey } from "./model";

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
    // Only the two required parts fall back to the default citizen: merging the
    // whole default used to smuggle its horn, laptop and sparkles into links that
    // simply left those keys out.
    const { body, head } = defaultCitizen;
    return { body, head, ...(parsed as Partial<CitizenSpec>) };
  } catch {
    return null; // a broken link falls back to the default citizen
  }
}

const params = () => new URLSearchParams(window.location.search);
export const specFromUrl = () => decodeSpec(params().get("c"));
export const locksFromUrl = () => decodeLocks(params().get("l"));

/** The same URL with `?c=` (and `&l=` when anything is locked) set, route hash kept. */
export function urlWithSpec(
  spec: CitizenSpec,
  locks: ReadonlySet<LockKey> = new Set(),
): string {
  const url = new URL(window.location.href);
  const l = encodeLocks(locks);
  url.search =
    `?c=${encodeURIComponent(encodeSpec(spec))}` +
    (l ? `&l=${encodeURIComponent(l)}` : "");
  return url.href;
}
