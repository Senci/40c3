// Thumbnails for the part and pattern pickers: each part's own SVG, recoloured to
// the citizen's colours. Sources load lazily per slot (only the open picker) and
// both the raw text and the recoloured data URLs are cached for the visit.
import { useEffect, useState } from "react";
import { citizenDataUrl, loadCitizenSources } from "../../../src";

const raw = new Map<string, string>();
const urls = new Map<string, string>();

function useSourceTexts(keys: readonly string[]) {
  const id = keys.join("|");
  const [, setTick] = useState(0);
  useEffect(() => {
    const missing = id.split("|").filter((k) => k && !raw.has(k));
    if (!missing.length) return;
    let live = true;
    loadCitizenSources(missing).then(
      (loaded) => {
        for (const [k, v] of Object.entries(loaded)) raw.set(k, v);
        if (live) setTick((t) => t + 1);
      },
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [id]);
}

/** `{ key: dataUrl }` for every loaded key, with official colours swapped via `colors`. */
export function useThumbs(
  keys: readonly string[],
  colors: Readonly<Record<string, string>>,
  /** Replace every colour with this one (patterns are single-colour line art). */
  all?: string,
): Record<string, string> {
  useSourceTexts(keys);
  const sig = `${Object.entries(colors).join(";")}|${all ?? ""}`;
  const out: Record<string, string> = {};
  for (const key of keys) {
    const text = raw.get(key);
    if (!text) continue;
    const cacheKey = `${key}|${sig}`;
    let url = urls.get(cacheKey);
    if (!url) {
      url = citizenDataUrl(
        text.replace(
          /#[0-9a-f]{6}/gi,
          (c) => all ?? colors[c.toLowerCase()] ?? c,
        ),
      );
      urls.set(cacheKey, url);
    }
    out[key] = url;
  }
  return out;
}
