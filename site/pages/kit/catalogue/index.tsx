// The Components tab: a searchable catalogue of every public component and hook,
// grouped by category, with a sticky index (sidebar on wide screens, a chip row on
// narrow ones) that follows the scroll position. Deep links:
// `#/kit/components/<Name>` or `/<category>`; kit.tsx lands on them.
import { useEffect, useId, useRef, useState } from "react";
import { Badge, Button, Icon, FormControl, Toggle } from "../../../../src";
import { readmeExports } from "../../../shell/credit";
import { useCatalogueCopy } from "./copy";
import { entries } from "./entries";
import { EntryCard, JumpLink } from "./entry";
import {
  allNames,
  catalogueNames,
  categories,
  helperNames,
  type CatalogueName,
  type CategoryId,
} from "./names";
import { rankAll } from "./search-index";
import "./catalogue.css";

const categoryOf = Object.fromEntries(
  categories.flatMap((id) => catalogueNames[id].map((name) => [name, id])),
) as Record<CatalogueName, CategoryId>;

const helperCount = helperNames.functions.length + helperNames.constants.length;

/** Is the user typing somewhere (so `/` is a character, not a shortcut)? */
const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/** Bring the search field into view and focus it (`/`, the search chip). */
function focusSearch(input: HTMLInputElement | null) {
  if (!input) return;
  input.scrollIntoView({ block: "center", behavior: "instant" });
  input.focus({ preventScroll: true });
}

/** Scroll `el` into view inside its own scroll box only (never the page). */
function reveal(el: HTMLElement, box: HTMLElement) {
  const outer = box.getBoundingClientRect();
  const inner = el.getBoundingClientRect();
  if (box.scrollWidth > box.clientWidth + 1) {
    if (inner.left < outer.left) box.scrollLeft += inner.left - outer.left - 8;
    else if (inner.right > outer.right)
      box.scrollLeft += inner.right - outer.right + 8;
  }
  if (box.scrollHeight > box.clientHeight + 1) {
    if (inner.top < outer.top) box.scrollTop += inner.top - outer.top - 24;
    else if (inner.bottom > outer.bottom)
      box.scrollTop += inner.bottom - outer.bottom + 24;
  }
}

export function Catalogue() {
  const t = useCatalogueCopy();
  const titleId = useId();
  const searchRef = useRef<HTMLInputElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<ReadonlySet<CatalogueName>>(new Set());
  const [here, setHere] = useState<CatalogueName | null>(null);

  const filtering = query.trim() !== "";
  const ranks = rankAll(query);
  const groups = categories
    .map((id) => {
      const ranked = catalogueNames[id]
        .map((name, order) => ({ name, order, rank: ranks[name] }))
        .filter((hit) => hit.rank > 0)
        .sort((a, b) => b.rank - a.rank || a.order - b.order);
      return {
        id,
        label: t.categories[id],
        names: ranked.map((hit) => hit.name),
      };
    })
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

  // `/` jumps to the search field from anywhere on the tab
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.defaultPrevented) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (typing(event.target) || document.querySelector("dialog[open]"))
        return;
      if (!(searchRef.current?.checkVisibility?.() ?? true)) return;
      event.preventDefault();
      focusSearch(searchRef.current);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Scroll spy: the entry crossing a band at 30–40 % of the viewport height is
  // "here"; the index marks it (and its category) with aria-current.
  const shownKey = visible.join(",");
  useEffect(() => {
    const root = resultsRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const cards = [...root.querySelectorAll<HTMLElement>(".cat-entry")];
    const inBand = new Set<Element>();
    const io = new IntersectionObserver(
      (records) => {
        for (const r of records)
          if (r.isIntersecting) inBand.add(r.target);
          else inBand.delete(r.target);
        const first = cards.find((card) => inBand.has(card));
        if (first) return setHere(first.id.slice(4) as CatalogueName);
        // above the first card: nothing is current yet
        const top = cards[0]?.getBoundingClientRect().top ?? 0;
        if (top > innerHeight * 0.3) setHere(null);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    cards.forEach((card) => io.observe(card));
    return () => io.disconnect();
  }, [shownKey]);

  // keep the current link visible in the chip row / sidebar (never scrolls the page)
  useEffect(() => {
    const nav = navRef.current;
    if (!nav || !here) return;
    const link = [...nav.querySelectorAll<HTMLElement>("[aria-current]")].find(
      (el) => el.checkVisibility?.() ?? true,
    );
    const box =
      link?.closest<HTMLElement>(".cat-index-groups") ?? (link ? nav : null);
    if (!link || !box) return;
    reveal(link, box.scrollWidth > box.clientWidth + 1 ? box : nav);
  }, [here]);

  const hereCategory = here ? categoryOf[here] : null;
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
      <p className="cat-api-note muted">{t.apiNote}</p>
      <div className="cat-layout">
        {/* search comes first in the tab order; the index can be skipped */}
        <div className="cat-tools" role="search" aria-label={t.searchLandmark}>
          <FormControl
            ref={searchRef}
            type="search"
            className="cat-search"
            label={t.search}
            hint={t.searchHint}
            placeholder={t.placeholder}
            autoComplete="off"
            spellCheck={false}
            aria-keyshortcuts="/"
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
        <a className="cat-skip" href="#cat-results">
          {t.skipIndex}
        </a>
        <nav className="cat-index" aria-label={t.index} ref={navRef}>
          <button
            type="button"
            className="cat-index-search"
            aria-keyshortcuts="/"
            onClick={() => focusSearch(searchRef.current)}
          >
            <Icon name="search" />
            {t.searchButton}
          </button>
          {shown === 0 ? (
            <p className="cat-index-empty muted">{t.indexEmpty}</p>
          ) : (
            <ul className="cat-index-groups">
              {groups.map((group) => (
                <li key={group.id}>
                  <JumpLink
                    target={group.id}
                    className="cat-index-cat"
                    {...(hereCategory === group.id
                      ? { "aria-current": "true" as const }
                      : {})}
                  >
                    {group.label}{" "}
                    <span className="cat-index-count">
                      {group.names.length}
                    </span>
                  </JumpLink>
                  <ul className="cat-index-names">
                    {group.names.map((name) => (
                      <li key={name}>
                        <JumpLink
                          target={name}
                          {...(here === name
                            ? { "aria-current": "location" as const }
                            : {})}
                        >
                          {name}
                        </JumpLink>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
              {!filtering && (
                <li>
                  <JumpLink target="helpers" className="cat-index-cat">
                    {t.helpers.title}
                  </JumpLink>
                </li>
              )}
            </ul>
          )}
        </nav>
        <div className="cat-main" id="cat-results" ref={resultsRef}>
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
            <div
              key={group.id}
              id={`cat-group-${group.id}`}
              className="cat-group"
            >
              <h3 className="cat-group-title">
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
            </div>
          ))}
          {!filtering && (
            <div id="cat-group-helpers" className="cat-group cat-helpers">
              <h3 className="cat-group-title">
                {t.helpers.title}{" "}
                <span className="cat-group-count">{helperCount}</span>
              </h3>
              <p className="muted">{t.helpers.lead(helperCount)}</p>
              {(["functions", "constants"] as const).map((kind) => (
                <div key={kind} className="cat-helper-list">
                  <h4>{t.helpers[kind]}</h4>
                  <ul lang="en" translate="no">
                    {helperNames[kind].map((name) => (
                      <li key={name}>
                        <code>{name}</code>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <a className="cat-deep-dive" href={readmeExports}>
                {t.helpers.readme}
                <Icon name="external-link" />
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
