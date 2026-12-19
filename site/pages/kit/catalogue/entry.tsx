import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Badge, Icon } from "../../../../src";
import { useSiteCopy } from "../../../i18n";
import { focusElement, replaceUrl, routeHref } from "../../../router";
import { CopyUsage } from "../../../shared/copy-usage";
import type { DeepDive, Entry } from "./entries";
import type { CatalogueName } from "./names";
import { InlineCode, PropsTable } from "./props-table";

/** DOM id of an entry (`cat-Slider`) or a category (`cat-group-inputs`). */
export const anchorId = (target: string) =>
  /^[a-z]+$/.test(target) ? `cat-group-${target}` : `cat-${target}`;
/** Shareable route of an entry or category: `#/kit/components/Slider`. */
export const anchorHref = (target: string) =>
  routeHref({ page: "kit", section: `components/${target}` });

const plainClick = (event: MouseEvent) =>
  event.button === 0 &&
  !event.metaKey &&
  !event.ctrlKey &&
  !event.shiftKey &&
  !event.altKey;

/** Scroll to and focus an entry or category, and put its deep link in the address bar. */
export function jumpTo(target: string): boolean {
  const el = document.getElementById(anchorId(target));
  if (!el) return false;
  focusElement(el);
  replaceUrl(anchorHref(target));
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
  "aria-current"?: "location";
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

/** Switch the kit's own Tabs to a deep-dive tab (they are not routed after load). */
function DeepDiveLink({ tab }: { tab: DeepDive }) {
  const t = useSiteCopy().kit.components;
  return (
    <a
      className="cat-deep-dive"
      href={routeHref({ page: "kit", section: tab })}
      onClick={(event) => {
        if (!plainClick(event)) return;
        const button = document.querySelector<HTMLElement>(
          `.workspace [role="tab"][id$="-tab-${tab}"]`,
        );
        if (!button) return;
        event.preventDefault();
        button.click();
        focusElement(button);
      }}
    >
      {t.deepDive}: {t.tabs[tab]}
      <Icon name="arrow-up-right" />
    </a>
  );
}

/**
 * Mounts its children once they come near the viewport (and never while their tab
 * is hidden), so 43 live previews cost nothing until you scroll to them.
 */
function LazyPreview({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(
    () => typeof IntersectionObserver === "undefined",
  );
  const t = useSiteCopy().kit.components;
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
      { rootMargin: "600px 0px" },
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
  const t = useSiteCopy().kit.components;
  const text = t.entries[name];
  const hook = name.startsWith("use");
  const id = anchorId(name);
  const { Preview } = entry;
  return (
    <article
      id={id}
      className="cat-entry"
      aria-labelledby={`${id}-title`}
      data-kind={hook ? "hook" : "component"}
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
            <pre className="cat-signature" lang="en">
              <code>{entry.signature}</code>
            </pre>
          )}
          <CopyUsage label={t.usage(name)} code={entry.usage} />
          <p className="cat-a11y">
            <strong>{t.a11y}</strong> <InlineCode text={text.a11y} />
          </p>
          {entry.deepDive && <DeepDiveLink tab={entry.deepDive} />}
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
        {entry.extends && (
          <p className="cat-extends">
            {t.extends} <code>{entry.extends}</code>
          </p>
        )}
        <PropsTable name={name} rows={entry.props} />
      </details>
    </article>
  );
}
