import { Component, type ReactNode } from "react";

const copy = {
  panic: "Don\u2019t Panic.",
  loading: "Assembling citizens…",
  failed: "This page didn\u2019t load.",
  marvin: "“Brain the size of a planet, and they ask me to render a citizen.”",
  marvinBy: "— Marvin, probably offline",
  hint: "You may be offline, or the site was updated in the meantime.",
  reload: "Reload",
} as const;

/** Shown while a page's code arrives, in large friendly letters. */
export function PageLoading() {
  return (
    <div className="page-loading" role="status">
      <p className="dont-panic">{copy.panic}</p>
      <p className="page-loading-note">
        <span className="signal-dot" aria-hidden="true" />
        {copy.loading}
      </p>
    </div>
  );
}

/** A page chunk that fails to load (offline, stale deploy) gets a way out. */
export class PageError extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="page-loading" role="alert">
        <p className="page-loading-label">{copy.failed}</p>
        <blockquote className="marvin">
          <p>{copy.marvin}</p>
          <footer>{copy.marvinBy}</footer>
        </blockquote>
        <p className="muted">{copy.hint}</p>
        <button
          type="button"
          className="c40-button c40-button--primary"
          onClick={() => window.location.reload()}
        >
          {copy.reload}
        </button>
      </div>
    );
  }
}
