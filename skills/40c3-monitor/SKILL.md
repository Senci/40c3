---
name: 40c3-monitor
description: Use when building dense 40C3 live dashboards.
version: 0.2.0
author: Senci, Hermes Agent
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [40c3, design, web]
    related_skills: [40c3-design]
---

# 40C3 / Monitor

## When to use

Build a compact operator screen for a changing data source. These density and interaction choices extend the [Congress guide](https://events.ccc.de/congress/2026/infos/styleguide/); they are not CCC rules. For a static report label its capture time instead of implying a live feed.

## Procedure

1. Inspect a read-only sample and establish stable IDs, units, timestamps and which counts are subsets. Never sum overlapping stages. Keep credentials, paths and raw records out of public examples.
2. Put connection state, last successful time and pause in one narrow strip. Use Hack at 12–14px, Jersey 10 for the title, square corners, 1px rules and 4–8px gutters. Use #DFEED5 on #031202, selected tabs in #031202 on #75B54B. Increase touch targets on coarse pointers.
3. Choose plots from the data: ID matrix for drill-down, stacked bars for mutually exclusive stages, event lanes for timestamped jobs, time series for measured counts. Label axes and units; expose exact values as text. Never draw history before the first measurement.
4. Implement a labelled tablist with one selected tab, arrow navigation and one visible tabpanel. Bind number keys only outside editing controls. Preserve selection, filters and focus across refreshes. Stack the event log below the chart on narrow screens.
5. Pick one family at [Iconify](https://iconify.design/). Check its own license. Bundle audited SVG shapes locally with currentColor, hide decorative icons from assistive technology and give icon-only buttons accessible names.
6. Poll only one request at a time with a timeout. Keep a bounded history, show stale data explicitly on failure and recover on the next success. Pause display updates without stopping workers. Never use raw event text as HTML.

## Reuse the repository monitor kit

Use `Panel`, `Badge`, `Button`, `IconButton`, `FormControl` and `Tabs` from `@40c3/react` where the React kit is available; preserve the standalone CSS path for no-build pages. Import portable CSS once. `Tabs` implements horizontal LTR automatic activation with wrapping Left/Right and Home/End, linked hidden panels and a roving tab stop. Give every tab a stable unique ID and the tablist a name; do not bind monitor shortcuts inside input fields. `FormControl` associates labels, hints and validation errors without caller-maintained ID wiring.

The showcase monitor is explicitly static sample data with local pause/resume state, not evidence of a live connection. Its form reserves nothing externally. When adapting it to real data, follow the polling, timeouts, source validation and stale-state rules above rather than implying the demo already implements a backend.

Use the offline `Icon` / `IconButton` subset and retain `licenses/lucide.txt`. Official `Icons_Deco` are artwork, not accessible action names. Use `Pattern` only decoratively, and keep diagrams and actual numeric values understandable without color.

Run `bun install --frozen-lockfile` and `bun run check` before handing off changes. Browser checks cover desktop/mobile, both themes, tab keyboard navigation, validation, asset decoding, clipboard feedback and axe. Exercise the packed consumer and the built `/consumer.html` fixture: SSR rendering alone can miss production JSX runtime failures. Keep declaration checks with `skipLibCheck: false`; missing transitive declaration files can silently turn icon names into `any` otherwise. Do not waive contrast findings: anchor color inheritance can override a green action's intended dark foreground.

## Pitfalls

A downloaded record is not a reviewed record. A proposal is not an executed change. Distinguish no data from zero; mark the scope of filters and separate global counters.

## Verification

Exercise every tab by click and keyboard, inspect a record, pause and resume, disconnect and reconnect. Verify timestamps advance and counts agree with the source. Check 360px and desktop widths for clipping and inspect network traffic for unintended external requests.
