# M2 implementation verification / downstream review handoff

Task: `t_3997b2ed`. Workspace: `/home/senci/dev/40c3`. Date: **2026-12-13 (CET)**.

This is implementation evidence, **not independent approval**. Completion releases the pre-created independent review task `t_72807b78`; no same-card approval, push or deployment is intended.

## Base, scope and reproducibility

- Initial cwd was verified as `/home/senci/dev/40c3`, branch `main`, clean status.
- Parent/base HEAD was verified live: `5e11c28714d06b74d2a5c3de7e65c2c5eb09cd96`.
- Final exact commit SHA, final `git status --short` and post-commit check result are recorded in the task's structured completion metadata. A document cannot embed its own containing commit SHA without changing that SHA.
- A clean staged-index snapshot (before adding this report) had tree `87b543e843c99250fb20f5c10104aa82e31ae403` and passed frozen install plus the full gate under `.local/clean-check/`. Later test-console assertions/report changes were rechecked before handoff.
- Local runtime/tool versions observed: Bun **1.4.5**, TypeScript **6.0.2**, Node **v26.15.0**, Python **3.14.9**. Bun and all direct dependencies are pinned; CI uses frozen root installation.
- Existing `example.html`, `tests/check.py`, the original CSS, all six font binaries and their two notices remain unchanged from the parent. Both skill documents retain their original procedures and add kit-specific guidance.
- No profile/plugin/cron changes, delegation, remote writes, push, deployment or new board tasks.

## Commands actually exercised

All commands below were run from the workspace unless stated otherwise. Full gate output is retained locally under `.local/evidence/` and attached with the task handoff.

| Command / probe                                                                                                          | Result                                                                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pwd; git status --short; git rev-parse HEAD; bun --version`                                                             | Correct workspace, initially clean parent HEAD, Bun 1.4.5.                                                                                                                                                                             |
| `pdfinfo design-assets/Styleguide.pdf`                                                                                   | Real 18-page PDF, metadata title `40C3_Styleguide_V1-4_Kopie`.                                                                                                                                                                         |
| `pdftotext -layout design-assets/Styleguide.pdf -`                                                                       | Read typography, palette, interfaces, graphics and license; corrected physical/printed page references.                                                                                                                                |
| `pdftoppm -f 9 -l 9 -scale-to 1200 -png -singlefile design-assets/Styleguide.pdf .local/evidence/guide-interfaces`       | Rendered official dark interface examples and visually inspected them.                                                                                                                                                                 |
| `sha256sum design-assets/Styleguide.pdf`                                                                                 | `2e1c2af1e8fa80b7cef39c0c8ba0ea0dc709b19f5f24e28b2e89194b4bbb1c0e`.                                                                                                                                                                    |
| Python ZIP/Path/hash comparison of every archive SVG                                                                     | All **177** tracked SVGs byte-identical to their archive entries; 77 unique creator parts, no exact M1 artwork duplicates. Six WOFF2 fonts + two notices also byte-identical to archive copies.                                        |
| `python scripts/icons.py`                                                                                                | Regenerated ten audited offline Lucide/Iconify glyphs from the locked dependency.                                                                                                                                                      |
| `bun install --frozen-lockfile`                                                                                          | Passed in original tree and staged clean checkout.                                                                                                                                                                                     |
| `bun run dev --port 5179 --strictPort` then `curl -fsS http://127.0.0.1:5179/ -o .local/evidence/dev-response.html`      | Local development server returned actual HTML successfully; test server deliberately stopped afterward.                                                                                                                                |
| `bun run format` / `bun run format:check`                                                                                | Project source formatted; final check passed. Upstream art/font bytes and standalone HTML are excluded from formatting.                                                                                                                |
| `bun run lint`                                                                                                           | Passed, zero warnings; hooks and JSX accessibility rules enabled.                                                                                                                                                                      |
| `bun run typecheck`                                                                                                      | Passed; strict, unchecked-index and exact-optional checks cover source, showcase, scripts and nested browser tests.                                                                                                                    |
| `bun run test`                                                                                                           | **7 passed, 0 failed; 962 assertions**. Semantic controls, invalid field association, keyboard tabs, visual names, disabled behavior, exact inventory, SVG safety, glyph shape/attribute allowlist and no runtime markup/fetch checks. |
| `uv run --with pyyaml python tests/check.py`                                                                             | `OK: 2 skills, 14 colors, 6 font files, 2 notices`.                                                                                                                                                                                    |
| `bun run build`                                                                                                          | Produced portable ESM/types/CSS/assets in `dist/` and a production showcase + built-library browser consumer in `site-dist/`.                                                                                                          |
| `bun run test:consumer`                                                                                                  | Packed actual tarball, installed in isolated `.local/consumer`, rendered every component, resolved all 100 official URLs and passed TypeScript with `skipLibCheck: false`; invalid icon/asset IDs are rejected.                        |
| `bun run test:browser`                                                                                                   | **10 passed** across desktop 1440×1000 and mobile 360×800, Chromium.                                                                                                                                                                   |
| `bun run check`                                                                                                          | Full chain passed repeatedly, including in an index-only clean checkout without the original ignored archive/generated folders.                                                                                                        |
| `git diff --cached --check`                                                                                              | Empty output for M2 staged changes, including unmodified-byte creator SVG imports. No broad whitespace suppression.                                                                                                                    |
| `git diff --name-only 5e11c28714d06b74d2a5c3de7e65c2c5eb09cd96 -- example.html tests/check.py skills/40c3-design/assets` | Empty: legacy standalone example, Python checks, CSS/fonts/notices preserved.                                                                                                                                                          |

Clean snapshot command sequence:

```sh
mkdir -p .local/clean-check
git checkout-index --all --prefix="$PWD/.local/clean-check/"
cd .local/clean-check
bun install --frozen-lockfile
bun run check
```

This copies tracked/indexed material only. No original `node_modules/`, `dist/`, `src/assets/` or `.local/styleguide/` is required. The build recreates generated runtime assets from tracked sources. Cached package/browser downloads are development tooling, not bundled remote runtime dependencies.

## Browser and accessibility coverage

- Both dark/light on desktop and mobile, no document horizontal overflow.
- Actual loaded Hack and Jersey 10 FontFace statuses checked, not just computed family names.
- Theme toggle accessible name, tab click + keyboard focus/activation, Home/End and wrapping arrows (unit + browser), local pause/resume, validation and local submission acknowledgement.
- Clipboard permission granted in tests; the exact copied JSX is read back from the real browser clipboard. UI also exposes selectable wrapped code and an unavailable-clipboard message.
- All six gallery collections exercised: Citizens, Boxes, Patterns, Icons_Deco, Logos and Banners. Every finished SVG is scrolled into view and decoded; empty search, category filter, pale/dark preview surfaces and copy usage are exercised.
- Foundations and announcement variant change with the selected theme. Official artwork and the separate community Lucide glyph subset are labelled distinctly.
- Axe reports **zero violations** on tested showcase, filtered gallery, foundations and built-consumer surfaces. This is automated accessibility evidence, not a screen-reader certification.
- Reduced-motion media enabled; HTML smooth scrolling becomes `auto`. Focus styles remain visible and disabled controls stay native.
- Main flows and built consumer record page/console errors and HTTP failures; tested flows were clear. Same-host-only requests verified in main showcase/gallery flows. Fewer than ten SVG requests occur before gallery interaction, despite a 100-entry registry.
- Original standalone example remains navigable from the built site and its theme control works.

Measured WCAG contrast ratios (calculated from the actual CSS tokens): main A/B text **15.88:1**, dark muted text on panel **8.32:1**, light muted text on panel **5.92:1**, dark text on primary green **7.76:1**, dark text on pink annotation **6.03:1**. Decorative source art is not body text.

## Payload and provenance

- `dist/index.js`: **19,436 bytes**, external React/runtime, no eager SVG markup.
- `dist/styles.css`: **5,182 bytes**, portable relative font URLs.
- Official runtime SVG files: **310,415 bytes total**, separate image resources, not concatenated into JavaScript.
- 100 finished runtime SVGs; **77 creator SVGs and the creator reference JPG remain source-only**, absent from registry/package/site build. PDF, palettes and announcement JPG are also source references rather than runtime payload.
- Inventory covers 182 unmodified upstream files: 177 SVGs, 2 JPGs, 2 palettes and PDF. Fonts/notices remain in their original source path and are copied for package use.
- Full source/license explanation and concrete print/font exclusions: `design-assets/README.md`. Offline glyph source/version and ISC/Feather MIT notices: `licenses/`.

## Screenshot and log paths

All paths below are relative to `/home/senci/dev/40c3/`:

- `test-results/desktop-dark-showcase.png`
- `test-results/desktop-light-showcase.png`
- `test-results/mobile-dark-showcase.png`
- `test-results/mobile-light-showcase.png`
- `test-results/desktop-dark-gallery.png`
- `test-results/desktop-light-gallery.png`
- `test-results/mobile-dark-gallery.png`
- `test-results/mobile-light-gallery.png`
- `test-results/desktop-citizen-collection.png`
- `test-results/mobile-citizen-collection.png`
- `test-results/desktop-dark-foundations.png`
- `test-results/desktop-light-foundations.png`
- `test-results/mobile-dark-foundations.png`
- `test-results/mobile-light-foundations.png`
- `.local/evidence/check.log`, `.local/evidence/clean-install.log`, `.local/evidence/clean-check.log`
- `.local/evidence/staged-whitespace.log`, `.local/evidence/guide-interfaces.png`

Representative screenshots and the full exact-head gate output are attached on completion. Screenshot runs scroll to the top before full-page capture to avoid offscreen fixed skip-link artifacts. Desktop/mobile screenshots were visually inspected against the guide.

## Regressions found and resolved before handoff

1. New control tests first failed on absent component exports, then passed after implementation.
2. Axe caught wordmark accessible-name mismatch, scrollable code without keyboard access, and inherited pale anchor text on primary green. Removed the redundant name override, wrapped code instead of creating horizontal scroll regions, and fixed primary anchor specificity.
3. An initial icon extractor lost nested group children. Shape allowlist tests caught this; the generator now flattens groups while validating inherited attributes. Copy/sun/pause glyphs render correctly.
4. Packed declaration tests with `skipLibCheck: false` exposed a missing JSON declaration dependency and an unconstrained icon-name type. Exported a literal name tuple/union instead; invalid name assertions now prove the contract.
5. The production built-package browser fixture caught `jsxDEV is not a function`, which Bun SSR alone missed. The library build now explicitly emits production automatic JSX, retaining React as a peer.
6. The actual light foundation banner initially stayed dark. A failing browser assertion now guards switching to the official Lightmode SVG.
7. A long-line read result was truncated while editing new showcase CSS; Prettier caught the unclosed block. The full stylesheet was restored, formatted into readable lines and all subsequent browser/build checks passed.

## Explicit limits / independent review still required

Only Chromium was exercised; no Firefox/WebKit or manual assistive-technology certification is claimed. CI configuration exists but no remote workflow was triggered. The kit targets browser bundlers; raw SSR asset URL mapping is a host integration concern documented in README. No real data polling, booking service, persistent settings, service worker, deployment or publication is implemented or implied. The legacy example is preserved rather than rewritten. Independent review remains the next task.
