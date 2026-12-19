// The catalogue's search index: one document per entry, built once from both
// languages (a German reader can search "dialog", an English one finds
// "Schieberegler"), the props, the signature and extra keywords.
import { catalogueCopy } from "./copy";
import { entries } from "./entries";
import { keywords } from "./keywords";
import { allNames, type CatalogueName } from "./names";
import { makeDoc, parseQuery, score, type SearchDoc } from "./search";

export const docs = Object.fromEntries(
  allNames.map((name) => {
    const entry = entries[name];
    const texts = Object.values(catalogueCopy).flatMap((copy) => [
      copy.entries[name].purpose,
      copy.entries[name].a11y,
      name.startsWith("use") ? copy.kinds.hook : copy.kinds.component,
    ]);
    return [
      name,
      makeDoc(name, [
        ...texts,
        keywords[name],
        entry.signature ?? "",
        entry.extends ?? "",
        ...entry.props.flatMap((row) => [row.name, row.type, row.description]),
      ]),
    ];
  }),
) as Record<CatalogueName, SearchDoc>;

/** Rank of every name for a query (0 = no match); an empty query matches all. */
export function rankAll(query: string): Record<CatalogueName, number> {
  const terms = parseQuery(query);
  return Object.fromEntries(
    allNames.map((name) => [name, score(docs[name], terms)]),
  ) as Record<CatalogueName, number>;
}
