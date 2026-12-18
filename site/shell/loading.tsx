import { Component, type ReactNode } from "react";

/** Shown while a page's code arrives. */
export function PageLoading() {
  return (
    <div className="page-loading" role="status">
      <span className="signal-dot" aria-hidden="true" />
      <span className="page-loading-label">Assembling citizens…</span>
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
        <p className="page-loading-label">This page didn&apos;t load.</p>
        <p className="muted">
          You may be offline, or the site was updated meanwhile.
        </p>
        <button
          type="button"
          className="c40-button c40-button--primary"
          onClick={() => window.location.reload()}
        >
          Reload
        </button>
      </div>
    );
  }
}
