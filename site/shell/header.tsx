import type { MouseEvent } from "react";
import { Artwork, IconButton } from "../../src";
import { navigate, pages, routeHref, type PageId } from "../router";
import type { Theme } from "../theme";
import { SourceCorner } from "./credit";
import { setHeartOfGold } from "./heart-of-gold";
import { InstallButton } from "./install";

const copy = {
  heartOfGold: "Heart of Gold · improbability 2",
  heartOfGoldOdds: "276,709",
  heartOfGoldTail: " : 1",
  land: "Esc to land",
} as const;

export type PageLoaders = Record<PageId, () => Promise<unknown>>;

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
  return (
    <header className="site-header">
      <a className="skip" href="#main">
        Skip to content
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
          {/* TODO(i18n): the DE/EN switch goes here, before the install button */}
          <InstallButton />
          <IconButton
            className="theme-toggle"
            variant="outline"
            icon={theme === "dark" ? "sun" : "moon"}
            label={`Switch to ${next} mode`}
            onClick={() => onTheme(next)}
          />
        </div>
      </div>
      <nav className="site-nav" aria-label="Pages">
        <ul>
          {pages.map((item) => (
            <li key={item.id}>
              <a
                href={routeHref({ page: item.id })}
                aria-current={item.id === page ? "page" : undefined}
                onClick={onAppLink}
                onPointerEnter={() => void preload[item.id]()}
                onFocus={() => void preload[item.id]()}
              >
                {item.label}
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
            {copy.heartOfGold}
            <sup>{copy.heartOfGoldOdds}</sup>
            {copy.heartOfGoldTail}
          </span>
          <span className="hog-exit">{copy.land}</span>
        </button>
      )}
    </header>
  );
}
