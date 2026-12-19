import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Badge, Icon } from "../../../../src";
import { landOn, pushUrl, routeHref } from "../../../router";
import { CopyUsage } from "../../../shared/copy-usage";
import { onAppLink } from "../../../shell/header";
import { anchorId, claimHash, followKitHash } from "../landing";
import { useCatalogueCopy } from "./copy";
import type { DeepDive, Entry } from "./entries";
import type { CatalogueName } from "./names";
import { InlineCode, PropsTable } from "./props-table";

export { anchorId };
/** Shareable route of an entry or category: `#/kit/components/Slider`. */
export const anchorHref = (target: string) =>
  routeHref({ page: "kit", section: `components/${target}` });

const plainClick = (event: MouseEvent) =>
  event.button === 0 &&
  !event.metaKey &&
  !event.ctrlKey &&
  !event.shiftKey &&
  !event.altKey;

/**
 * Land on an entry or category and focus it. A deliberate jump adds a history
 * entry with its deep link, so Back returns to where you were.
 */
export function jumpTo(target: string): boolean {
  const el = document.getElementById(anchorId(target));
  if (!el) return false;
  pushUrl(anchorHref(target));
  claimHash(window.location.hash);
  landOn(el);
  return true;
}

/**
 * A real `#/kit/components/<name>` link (copyable, opens in a new tab) that jumps
 * in place on a plain click instead of going through the router.
 */
export function JumpLink({
  target,
  className,
  children,
  ...aria
}: {
  target: string;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
  "aria-current"?: "location" | "true";
}) {
  return (
    <a
      {...aria}
      href={anchorHref(target)}
      className={className}
      onClick={(event) => {
        if (plainClick(event) && jumpTo(target)) event.preventDefault();
      }}
    >
      {children}
    </a>
  );
}

/**
 * The entry's demo on another kit tab (`#/kit/inputs/Slider`): switches the
 * tab and lands on the demo itself. The generator is a page of its own.
 */
function DeepDiveLink({ tab, name }: { tab: DeepDive; name: string }) {
  const t = useCatalogueCopy();
  const label = (
    <>
      {t.deepDive}: {t.tabs[tab]}
      <Icon name="arrow-up-right" />
    </>
  );
  if (tab === "generator")
    return (
      <a className="cat-deep-dive" href="./#/generator" onClick={onAppLink}>
        {label}
      </a>
    );
  const href = routeHref({ page: "kit", section: `${tab}/${name}` });
  return (
    <a
      className="cat-deep-dive"
      href={href}
      onClick={(event) => {
        if (!plainClick(event)) return;
        event.preventDefault();
        pushUrl(href);
        followKitHash(window.location.hash);
      }}
    >
      {label}
    </a>
  );
}

/**
 * Mounts its children once they come near the viewport (and never while their tab
 * is hidden), so 43 live previews cost nothing until you scroll to them. Starts
 * well ahead (1200 px), so a fast fling rarely sees the placeholder.
 */
function LazyPreview({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(
    () => typeof IntersectionObserver === "undefined",
  );
  const t = useCatalogueCopy();
  useEffect(() => {
    const el = ref.current;
    if (shown || !el) return;
    const io = new IntersectionObserver(
      (records) => {
        if (records.some((r) => r.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "1200px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shown]);
  return (
    <div ref={ref} className="cat-preview-inner" data-ready={shown}>
      {shown ? (
        children
      ) : (
        <span className="cat-preview-wait muted">{t.loading}</span>
      )}
    </div>
  );
}

export function EntryCard({
  name,
  entry,
  open,
  onOpenChange,
}: {
  name: CatalogueName;
  entry: Entry;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useCatalogueCopy();
  const text = t.entries[name];
  const hook = name.startsWith("use");
  const id = anchorId(name);
  const { Preview } = entry;
  // the preview box keeps its mounted height from the start (no shift on mount)
  const [narrow, wide] = entry.previewSize;
  const size = {
    "--cat-preview-narrow": `${narrow}rem`,
    "--cat-preview-wide": `${wide}rem`,
  } as CSSProperties;
  return (
    <article
      id={id}
      className="cat-entry"
      aria-labelledby={`${id}-title`}
      data-kind={hook ? "hook" : "component"}
      style={size}
    >
      <header className="cat-entry-head">
        <h4 id={`${id}-title`}>
          <JumpLink target={name} className="cat-anchor">
            {name}
          </JumpLink>
        </h4>
        <Badge>{hook ? t.kinds.hook : t.kinds.component}</Badge>
      </header>
      <div className="cat-entry-body">
        <div className="cat-preview" role="group" aria-label={t.preview(name)}>
          <LazyPreview>
            <Preview />
          </LazyPreview>
        </div>
        <div className="cat-doc">
          <p className="cat-purpose">{text.purpose}</p>
          {entry.signature && (
            <pre className="cat-signature" lang="en" translate="no">
              <code>{entry.signature}</code>
            </pre>
          )}
          <CopyUsage label={t.usage(name)} code={entry.usage} />
          <p className="cat-a11y">
            <strong>{t.a11y}</strong> <InlineCode text={text.a11y} />
          </p>
          {entry.deepDive && <DeepDiveLink tab={entry.deepDive} name={name} />}
        </div>
      </div>
      <details
        className="cat-props"
        open={open}
        onToggle={(event) => {
          const next = event.currentTarget.open;
          if (next !== open) onOpenChange(next);
        }}
      >
        <summary>
          {hook ? t.api(entry.props.length) : t.props(entry.props.length)}
        </summary>
        {/* built on first open: 43 closed tables would be ~3,000 idle nodes */}
        {open && (
          <>
            {entry.extends && (
              <p className="cat-extends">
                {t.extends}{" "}
                <code lang="en" translate="no">
                  {entry.extends}
                </code>
              </p>
            )}
            <PropsTable name={name} rows={entry.props} />
          </>
        )}
      </details>
    </article>
  );
}
