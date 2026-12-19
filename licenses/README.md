# UI glyph provenance

`src/icons.json` is a 41-glyph offline subset of `@iconify-json/lucide` **1.2.166**, pinned in `bun.lock`. Names: arrow-down, arrow-down-to-line, arrow-up, arrow-up-right, arrow-up-to-line, check, chevron-left, chevron-right, copy, dices, download, ellipsis, expand, external-link, flip-horizontal-2, git-fork, github, grip-vertical, keyboard, link, lock, lock-open, minus, moon, move, pause, pipette, play, plus, redo-2, rotate-ccw, rotate-cw, save, scan, search, sun, terminal, undo-2, x, zoom-in, zoom-out. Data source: https://github.com/iconify/icon-sets/blob/master/json/lucide.json (the installed package, not mutable HEAD, is the reproducible input).

These are community Lucide glyphs exposed through Iconify, **not official 40C3 Icons_Deco artwork**. No Iconify runtime, API, CDN or icon fetch is used. XML is converted into audited shape/attribute data; groups are flattened, inherited stroke attributes live on the React SVG root. There is no raw SVG markup insertion.

`lucide.txt` preserves the full upstream ISC notice and the Feather-derived MIT notice, fetched 2026-12-13 from https://github.com/lucide-icons/lucide/blob/main/LICENSE. Keep both; several selected glyphs are Feather-derived. Regenerate with `python scripts/icons.py` after frozen installation and review the diff. This is an offline development step, not a runtime dependency.

Official design source provenance and CC0 context: `design-assets/README.md`. Font notices are copied intact into `dist/assets/fonts/`. All notices are retained in the packed package; source code has no new licensing claim overriding existing user work.
