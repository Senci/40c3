# Official 40C3 source assets

Source: https://events.ccc.de/congress/2026/infos/styleguide/
PDF: https://events.ccc.de/congress/2026/infos/styleguide/latest/Styleguide.pdf
Archive: https://events.ccc.de/congress/2026/infos/styleguide/40c3-styleguide-full-latest.zip

Fetched 2026-12-13. `Styleguide.pdf` is the real 18-page PDF, metadata title `40C3_Styleguide_V1-4_Kopie`. SHA-256: `2e1c2af1e8fa80b7cef39c0c8ba0ea0dc709b19f5f24e28b2e89194b4bbb1c0e`. The standalone download and archive copy are byte-identical. Physical PDF page 18 explicitly dedicates the styleguide under **CC0 1.0 (public domain)**. The accompanying design package is distributed in that context; font terms are separate. No separate license restrictions were found in the Citizen Creator directory. This is a community import, not an official product.

## Exact tracked inventory

`inventory.json` records path, byte length and SHA-256 for **182 upstream files** in this directory (documentation and the inventory itself excluded):

- **177 SVGs**: 97 under `Assets/`, 3 announcement banners, **77 unique Citizen Creator parts** under `Citizen_Creator_Assets/`.
- 2 JPGs: announcement and creator interface reference.
- 2 palettes (GPL/KPL) and the styleguide PDF.

Correction to the M1 handoff: M1 tracked **100 SVGs**, not 99. Its `Assets/` directory had 97, plus 3 banners. All **177 SVG files in the full archive are now tracked byte-for-byte**. Creator parts have 77 distinct hashes, total 120,326 bytes, and no byte-identical duplicates among the M1 artwork. They are practical reusable source components, so M2 imports them rather than excluding the creator workflow wholesale. The creator reference JPG is also retained unmodified.

`tests/assets.test.ts` verifies the inventory, SVG safety restrictions and runtime/source separation. M2 additionally compared every tracked SVG directly with its ZIP entry: all match. Original whitespace and XML formatting are preserved. No broad whitespace suppression was added.

## Runtime versus source-only

`Assets/` and the three SVG banners form the **100-entry artwork URL registry** (`src/catalog.ts`). SVGs remain separate lazy `<img>` resources, never injected markup or base64 in JavaScript. Logos, Citizens, Boxes, Patterns and Icons_Deco are browsable in the showcase. `Artwork`, `Banner` and `Pattern` use this registry. Official decorative icons are **not** community UI glyphs.

The 77 Citizen Creator parts form a **second URL registry**, `citizenParts` (`src/citizen-catalog.ts`), copied unmodified into `dist/assets/official/Citizen_Creator_Assets/`. They are raw material, not finished illustrations: `composeCitizen` loads the parts a citizen needs, nests them into one SVG (class names prefixed per part so the official stylesheets don't collide, colours swapped by exact hex) and the `Citizen` component shows the result as an `<img>` data URL — still never injected markup. The citizen generator page is built on the same functions. The creator reference JPG, the PDF, palettes and announcement JPG stay source references, not runtime dependencies. The source directories are not Vite's public directory.

## Guide application / page references

These are **physical PDF pages** (the printed page number is one lower):

- 2: Model Citizens concept, retro/modern contrast and questioning models.
- 3: Jersey 10 headings, optional boxes / .025em tracking, Hack Regular body, underlined Hack Bold subheadings.
- 4: exact sRGB palette: B dark, A pale, 0 green as key colors.
- 5: CMYK and print-profile guidance; not web color values.
- 6–8: secondary palette pairings; accents should remain deliberate.
- 9–10: sharp outlined or filled interface panels, inverted hover title bars, boxed headings, light/dark examples.
- 11: restraint, readable headings and explicit accessibility/contrast warning.
- 12–14: citizens, shapes and one-tone/outline/boxed artwork styling.
- 15–17: patterns, decorative icons and logo variants.
- 18: CC0 statement and update pointer.

The kit follows type, key colors, square framing, hierarchy, one playful citizen and restrained secondary highlights. Monitor layout, glyph choices, keyboard behavior and responsive breakpoints are **community conventions**, not claimed as CCC rules. Supporting semantic surface/border tokens are community additions chosen for contrast.

## Archive-only material and duplication

The full ZIP is retained locally under ignored `.local/styleguide/`, SHA-256 `1b9a210010adcd5e0af1b77a88b4707cef16a6a2e605408f107bb3820453f79b`. `unzip -t` passed upstream import validation. A clean checkout needs none of this ignored material.

- The six WOFF2 fonts and two font notices from `fonts/` already exist **byte-identically** in `skills/40c3-design/assets/fonts/`; do not duplicate them in source. The build copies them with their notices into the portable package. Alternate TTF and WOFF formats duplicate those faces; supported modern browsers use WOFF2.
- `pso-coated_v3/PSOcoated_v3.icc` (2,195,228 bytes), `pso-uncoated_v3_fogra52/PSOuncoated_v3_FOGRA52.icc` (2,195,580 bytes), and the accompanying information PDFs (36,013 and 35,872 bytes) remain archive-only. These are printer/output-profile payloads, not illustrations or browser dependencies; adding them would add about 4.46 MB without a browser use. The official PDF retains print instructions and the archive source is recoverable. Their separate redistribution terms were not established; no CC0 claim is made for ICC vendor profiles.

All archive SVGs and both JPG references are tracked. No unique drawing is excluded for size. To refresh sources, download the above archive into `.local/styleguide/`, inspect its license/version, compare the PDF, regenerate the inventory, and review exact byte changes. Never overwrite upstream SVGs just to satisfy a formatter.
