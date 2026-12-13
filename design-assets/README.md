# Official 40C3 style-guide import (M1)

Source page: https://events.ccc.de/congress/2026/infos/styleguide/
PDF: https://events.ccc.de/congress/2026/infos/styleguide/latest/Styleguide.pdf
Full archive: https://events.ccc.de/congress/2026/infos/styleguide/40c3-styleguide-full-latest.zip

Fetched 2026-12-13. PDF is 18 pages; embedded metadata title `40C3_Styleguide_V1-4_Kopie` (PDF v1.4); archive has the same PDF and matches the standalone PDF SHA-256. The official PDF states on p.18 that the styleguide is CC0 1.0 (public domain). Preserve its attribution and source context. Included assets inherit that stated permission where applicable; fonts are governed by their included upstream license files, retained already under `skills/40c3-design/assets/fonts/` (not duplicated here).

## Tracked contents

- `design-assets/Styleguide.pdf`: standalone guide, SHA-256 `2e1c2af1e8fa80b7cef39c0c8ba0ea0dc709b19f5f24e28b2e89194b4bbb1c0e`.
- `design-assets/Assets/`: all archive SVGs (Boxes, Citizens, Icons_Deco, Logos, Patterns), retained in source directory structure. These are source assets, not a web-ready trust guarantee: inspect before use and do not permit external references/scripts. Audit found no `<script>`, `javascript:` or external `href` in the imported SVGs.
- `design-assets/40C3_sRGB_Palette.gpl` and `.kpl`.
- `design-assets/Webbanner_Announcement.jpg`, `.svg`, `_Lightmode.svg`, `_Transparency.svg`.
- Existing project web fonts remain in `skills/40c3-design/assets/fonts/`; no duplicate copies imported.

## PDF-derived design facts for M2

- p.2: 40C3 brand/visual direction and core logo examples.
- p.3: color palette; use supplied palette files for exact values.
- pp.4–6: graphic illustrations and visual treatments.
- pp.7–9: typography; the project already carries Hack and Jersey 10 webfonts and their licenses.
- pp.10–17: applications and examples; use as visual guidance, not as additional independent assets.
- p.18: CC0 1.0 statement; also points to official style-guide page for occasional updates.

Web-ready asset mapping: palette files → CSS tokens; `Assets/Logos/` → brand marks; `Assets/Patterns/` → decorative backgrounds; `Assets/Icons_Deco/` → decoration (not a general-purpose icon set); `Assets/Boxes/` and `Assets/Citizens/` → illustrations; `Webbanner_Announcement*` → banner variants. Keep original SVGs local and sanitize/inline only if a web consumer requires it. Do not fetch remote SVG dependencies.

## Local-only material and reproducibility

`.local/styleguide/` is gitignored and contains the exact downloaded full ZIP plus a source copy of the PDF. The ZIP is retained locally as the reproducible source for omitted material; integrity test passed. ICC output profiles and their info PDFs (about 4.5 MB combined) are not copied into the public tree: print-only and unnecessary for web use. The archive's Citizen Creator assets are not imported as a web asset bundle; they are source components for the separate creator workflow. Other font formats and TTFs are omitted because current project fonts are already present and licensed; archive copies are locally reproducible. Re-download with:

```sh
mkdir -p .local/styleguide
curl -fL 'https://events.ccc.de/congress/2026/infos/styleguide/latest/Styleguide.pdf' -o .local/styleguide/Styleguide.pdf
curl -fL 'https://events.ccc.de/congress/2026/infos/styleguide/40c3-styleguide-full-latest.zip' -o .local/styleguide/40c3-styleguide-full-latest.zip
```

Fetched archive SHA-256: `1b9a210010adcd5e0af1b77a88b4707cef16a6a2e605408f107bb3820453f79b`. `unzip -t` reported no errors. Latest URLs are mutable; re-check PDF version, licenses, and hashes after retrieval.
