import type { MouseEvent } from "react";
import { Artwork, IconButton, Tooltip } from "../../src";
import { langs, setLang, useLang, useSiteCopy } from "../i18n";
import { navigate, pageIds, routeHref, type PageId } from "../router";
import type { Theme } from "../theme";
import { SourceCorner } from "./credit";
import { setHeartOfGold } from "./heart-of-gold";
import { InstallButton } from "./install";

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
      <div className="site-bar">
        <a className="wordmark" href="./#/" onClick={onAppLink}>
          <Artwork
            asset="Assets/Logos/40C3_Logo_0.svg"
            alt=""
            loading="eager"
          />
          <span>
            MODEL CITIZENS<span className="muted"> / COMMUNITY EDITION</span>
          </span>
        </a>
        <div className="site-actions">
          <LanguageSwitch />
          <InstallButton />
          <IconButton
            className="theme-toggle"
            variant="outline"
            icon={theme === "dark" ? "sun" : "moon"}
            label={t.theme[next]}
            onClick={() => onTheme(next)}
          />
        </div>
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
      <SourceCorner />
      {heartOfGold && (
        <button
          type="button"
          className="hog-badge"
          onClick={() => setHeartOfGold(false)}
        >
          <span>
            {t.heartOfGold}
            <sup>{t.heartOfGoldOdds}</sup>
            {t.heartOfGoldTail}
          </span>
          <span className="hog-exit">{t.land}</span>
        </button>
      )}
    </header>
  );
}
