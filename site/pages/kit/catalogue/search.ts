// Catalogue search: a small, forgiving full-text match over everything an entry
// says about itself (name, both languages' purpose and a11y notes, prop names,
// types and descriptions, extra keywords). Pure functions, unit-tested.

/** Lowercase, no diacritics, British spelling folded to American (`colour` → `color`). */
export function normalize(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/ß/g, "ss")
    .toLowerCase()
    .replace(/colour/g, "color")
    .replace(/grey/g, "gray");
}

/**
 * Words of a text, each identifier also split at its camel-case humps, in reading
 * order: `onChangeEnd` → `onchangeend on change end`. Normalised.
 */
export function words(text: string): string[] {
  const out: string[] = [];
  for (const raw of text.split(/[^\p{L}\p{N}_]+/u)) {
    if (!raw) continue;
    out.push(normalize(raw));
    const humps = raw
      .replace(/([a-z\d])([A-Z])/g, "$1 $2")
      .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
      .split(" ");
    if (humps.length > 1) out.push(...humps.map(normalize));
  }
  return out.filter(Boolean);
}

/** Levenshtein distance, stopping early once it exceeds `max`. */
export function editDistance(a: string, b: string, max = 1): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const value = Math.min(
        prev[j]! + 1,
        row[j - 1]! + 1,
        prev[j - 1]! + cost,
      );
      row.push(value);
      best = Math.min(best, value);
    }
    if (best > max) return max + 1;
    prev = row;
  }
  return prev[b.length]!;
}

export type SearchDoc = {
  /** Unique words, for single-word matching. */
  words: ReadonlySet<string>;
  /** All words joined by single spaces (with a leading one), for phrases. */
  text: string;
  /** The normalised entry name, for ranking. */
  name: string;
};

/** Index one entry from all the text that describes it. */
export function makeDoc(name: string, parts: readonly string[]): SearchDoc {
  const list = words([name, ...parts].join(" \n "));
  return {
    words: new Set(list),
    text: ` ${list.join(" ")}`,
    name: normalize(name),
  };
}

/** Query → terms; a term with inner punctuation (`aria-pressed`) is a phrase of words. */
export function parseQuery(query: string): string[][] {
  return query
    .trim()
    .split(/\s+/)
    .map((term) =>
      term
        .split(/[^\p{L}\p{N}_]+/u)
        .map(normalize)
        .filter(Boolean),
    )
    .filter((term) => term.length > 0);
}

/** Typos are forgiven (one edit) for query words of 4+ letters against words of 5+. */
const close = (term: string, word: string) =>
  term.length >= 4 && word.length >= 5 && editDistance(term, word) <= 1;

function matchesTerm(doc: SearchDoc, term: readonly string[]): boolean {
  if (term.length > 1) return doc.text.includes(` ${term.join(" ")}`);
  const [word] = term;
  if (!word) return true;
  for (const w of doc.words)
    if (w.startsWith(word) || close(word, w)) return true;
  return false;
}

/**
 * 0 = no match; otherwise a rank (higher first): an exact name beats a name
 * prefix, which beats any other match. Every term must match somewhere.
 */
export function score(doc: SearchDoc, terms: readonly string[][]): number {
  if (!terms.length) return 1;
  if (!terms.every((term) => matchesTerm(doc, term))) return 0;
  const joined = terms.map((term) => term.join("")).join("");
  if (doc.name === joined) return 4;
  if (doc.name.startsWith(joined)) return 3;
  if (terms.some((term) => term.length === 1 && doc.name.includes(term[0]!)))
    return 2;
  return 1;
}
