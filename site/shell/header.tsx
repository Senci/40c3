import { useSyncExternalStore, type MouseEvent } from "react";
import { Artwork, IconButton, Tooltip } from "../../src";
import { langs, setLang, useLang, useSiteCopy } from "../i18n";
import { navigate, pageIds, routeHref, type PageId } from "../router";
import type { Theme } from "../theme";
import { SourceCorner } from "./credit";
import { SlopBand } from "./slop-band";
import { setHeartOfGold } from "./heart-of-gold";
import { InstallButton } from "./install";

/** The wordmark's accessible name: stays whole when narrow headers hide its text. */
const BRAND = "Model Citizens / Community Edition";

export type PageLoaders = Record<PageId, () => Promise<unknown>>;

/** DE/EN: two pressed-state buttons; the choice persists and rewrites `?lang=`. */
export function LanguageSwitch() {
  const lang = useLang();
  const t = useSiteCopy().shell;
  return (
    <Tooltip content={t.language} placement="bottom">
      <div className="lang-switch" role="group" aria-label={t.language}>
        {langs.map((code) => (
          <button
            key={code}
            type="button"
            lang={code}
            className="lang-option"
            aria-pressed={lang === code}
            onClick={() => setLang(code)}
          >
            {code.toUpperCase()}
          </button>
        ))}
      </div>
    </Tooltip>
  );
}

/** Plain left clicks stay in the app; modified clicks open a new tab as usual. */
export function onAppLink(event: MouseEvent<HTMLAnchorElement>) {
  if (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  event.preventDefault();
  navigate(event.currentTarget.href);
}

export function Header({
  page,
  theme,
  onTheme,
  preload,
  heartOfGold,
}: {
  page: PageId;
  theme: Theme;
  onTheme: (theme: Theme) => void;
  preload: PageLoaders;
  heartOfGold: boolean;
}) {
  const next = theme === "dark" ? "light" : "dark";
  const copy = useSiteCopy();
  const t = copy.shell;
  return (
    <header className="site-header">
      <a className="skip" href="#main">
        {t.skip}
      </a>
      {/* `.site-head` is a size container: the bar lays itself out by its own
          width (one row, or the page tabs on a row of their own), so the
          language, the install button and the viewport never make it overlap */}
      <div className="site-head">
        <div className="site-bar">
          <div className="site-brand">
            <a
              className="wordmark"
              href="./#/"
              aria-label={BRAND}
              onClick={onAppLink}
            >
              <Artwork
                asset="Assets/Logos/40C3_Logo_0.svg"
                alt=""
                loading="eager"
              />
              <span>
                MODEL CITIZENS
                <span className="muted"> / COMMUNITY EDITION</span>
              </span>
            </a>
          </div>
          <div className="site-actions">
            {/* first, so the right-aligned switches stay put when it appears */}
            <InstallButton />
            <LanguageSwitch />
            <IconButton
              className="theme-toggle"
              variant="outline"
              icon={theme === "dark" ? "sun" : "moon"}
              label={t.theme[next]}
              onClick={() => onTheme(next)}
            />
          </div>
          <nav className="site-nav" aria-label={t.pagesNav}>
            <ul>
              {pageIds.map((id) => (
                <li key={id}>
                  <a
                    href={routeHref({ page: id })}
                    aria-current={id === page ? "page" : undefined}
                    onClick={onAppLink}
                    onPointerEnter={() => void preload[id]()}
                    onFocus={() => void preload[id]()}
                  >
                    {copy.pages[id].label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <SourceCorner />
      </div>
      <SlopBand />
      {heartOfGold && <HeartOfGoldBadge />}
    </header>
  );
}

const coarseQuery = "(pointer: coarse)";
function subscribeCoarse(onChange: () => void) {
  const query = window.matchMedia?.(coarseQuery);
  query?.addEventListener("change", onChange);
  return () => query?.removeEventListener("change", onChange);
}
const isCoarse = () => window.matchMedia?.(coarseQuery).matches ?? false;

/** The Heart of Gold badge: docked bottom-centre, a button that lands the ship. */
function HeartOfGoldBadge() {
  const t = useSiteCopy().shell;
  // touch screens have no Esc key at hand: say that a tap lands too
  const coarse = useSyncExternalStore(subscribeCoarse, isCoarse, () => false);
  const exit = coarse ? t.landTouch : t.land;
  return (
    <button
      type="button"
      className="hog-badge"
      onClick={() => setHeartOfGold(false)}
    >
      {/* the superscript would read as "2276,709": readers get it in words */}
      <span aria-hidden="true">
        {t.heartOfGold}
        <sup>{t.heartOfGoldOdds}</sup>
        {t.heartOfGoldTail}
      </span>
      <span className="c40-visually-hidden">{t.heartOfGoldName}. </span>
      <span className="hog-exit">{exit}</span>
    </button>
  );
}
