// The Components tab: a searchable catalogue of every public component and hook,
// grouped by category, with a sticky index (sidebar on wide screens, a chip row on
// narrow ones). Deep links: `#/kit/components/<Name>` or `/<category>`.
import { useEffect, useId, useRef, useState } from "react";
import { Badge, Button, Icon, FormControl, Toggle } from "../../../../src";
import { useSiteCopy } from "../../../i18n";
import { entries } from "./entries";
import { EntryCard, JumpLink, jumpTo } from "./entry";
import {
  allNames,
  catalogueNames,
  categories,
  type CatalogueName,
} from "./names";
import "./catalogue.css";

export function Catalogue() {
  const t = useSiteCopy().kit.components;
  const titleId = useId();
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<ReadonlySet<CatalogueName>>(new Set());

  // A deep link (#/kit/components/Slider) lands on its entry: once after mount,
  // and again whenever such a link is typed or followed while the kit is open.
  useEffect(() => {
    const land = () => {
      const target = window.location.hash.split("/")[3];
      if (target) jumpTo(decodeURIComponent(target));
    };
    const frame = requestAnimationFrame(land);
    window.addEventListener("hashchange", land);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", land);
    };
  }, []);

  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (name: CatalogueName, category: string) => {
    if (!terms.length) return true;
    const text = [
      name,
      t.entries[name].purpose,
      category,
      ...entries[name].props.map((row) => row.name),
    ]
      .join(" ")
      .toLowerCase();
    return terms.every((term) => text.includes(term));
  };
  const groups = categories
    .map((id) => ({
      id,
      label: t.categories[id],
      names: catalogueNames[id].filter((name) =>
        matches(name, t.categories[id]),
      ),
    }))
    .filter((group) => group.names.length > 0);
  const shown = groups.reduce((sum, group) => sum + group.names.length, 0);
  const visible = groups.flatMap((group) => group.names);
  const allOpen = visible.length > 0 && visible.every((name) => open.has(name));

  const setEntryOpen = (name: CatalogueName, next: boolean) =>
    setOpen((prev) => {
      const copy = new Set(prev);
      if (next) copy.add(name);
      else copy.delete(name);
      return copy;
    });

  return (
    <section className="catalogue" aria-labelledby={titleId}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">{t.eyebrow}</p>
          <h2 id={titleId}>{t.title}</h2>
        </div>
        <Badge tone="accent">{t.count(allNames.length)}</Badge>
      </div>
      <p className="section-lead muted">{t.intro}</p>
      <div className="cat-layout">
        <nav className="cat-index" aria-label={t.index}>
          <ul className="cat-index-groups">
            {groups.map((group) => (
              <li key={group.id}>
                <JumpLink target={group.id} className="cat-index-cat">
                  {group.label}{" "}
                  <span className="cat-index-count">{group.names.length}</span>
                </JumpLink>
                <ul className="cat-index-names">
                  {group.names.map((name) => (
                    <li key={name}>
                      <JumpLink target={name}>{name}</JumpLink>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </nav>
        <div className="cat-main">
          <div className="cat-tools" role="search" aria-label={t.label}>
            <FormControl
              ref={searchRef}
              type="search"
              className="cat-search"
              label={t.search}
              hint={t.searchHint}
              placeholder={t.placeholder}
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <div className="cat-tools-row">
              <p className="cat-count" role="status">
                {t.results(shown, allNames.length)}
              </p>
              <Toggle
                label={t.expandAll}
                checked={allOpen}
                disabled={visible.length === 0}
                onChange={(on) => setOpen(on ? new Set(visible) : new Set())}
              />
            </div>
          </div>
          {shown === 0 && (
            <div className="cat-empty">
              <p className="cat-empty-title">{t.emptyTitle}</p>
              <p>{t.empty(query.trim())}</p>
              <Button
                variant="outline"
                onClick={() => {
                  setQuery("");
                  searchRef.current?.focus();
                }}
              >
                <Icon name="x" />
                {t.clear}
              </Button>
            </div>
          )}
          {groups.map((group) => (
            <section
              key={group.id}
              id={`cat-group-${group.id}`}
              className="cat-group"
              aria-labelledby={`cat-group-${group.id}-title`}
            >
              <h3
                id={`cat-group-${group.id}-title`}
                className="cat-group-title"
              >
                {group.label}{" "}
                <span className="cat-group-count">{group.names.length}</span>
              </h3>
              <div className="cat-entries">
                {group.names.map((name) => (
                  <EntryCard
                    key={name}
                    name={name}
                    entry={entries[name]}
                    open={open.has(name)}
                    onOpenChange={(next) => setEntryOpen(name, next)}
                  />
                ))}
              </div>
            </section>
          ))}
          <p className="cat-api-note muted">{t.apiNote}</p>
        </div>
      </div>
    </section>
  );
}
