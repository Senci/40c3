---
name: 40c3-design
description: Use when styling a page for 40C3 Model Citizens.
version: 0.2.0
author: Senci, Hermes Agent
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [40c3, design, web]
    related_skills: [40c3-monitor]
---

# 40C3 / Model Citizens

## When to use

Use for Congress-themed websites, slides and interface reskins. Preserve the existing information architecture unless a redesign was requested. This is a community interpretation, not an official release.

## Procedure

1. Inspect the target with `read_file` and capture the primary view before changing CSS. Identify the main action and one element that deserves emphasis.
2. Copy `assets/` intact next to the page, including both font licenses. Load `<link rel="stylesheet" href="assets/theme.css">` and add `class="c40"` to the root container. For light surfaces set `data-theme="light"` on that same element. Use the existing asset pipeline if available.
3. Set headlines in Jersey 10, optionally boxed with `<mark>` or tracked at .025em. Use Hack Regular for left-aligned text, Hack Bold underlined for small section headings. Never set numerical tables in the display face.
4. Begin with B (#031202) behind A (#DFEED5); reverse for light mode. Put B text on primary 0 (#75B54B). Pick one secondary color for a distinct meaning such as warnings. Give it a label too. Refer to `assets/theme.css` for the eleven additional sRGB tokens.
5. For a poster, contrast a rigid register of aligned labels with one unexpected citizen or annotation. Get illustrations from the [official guide](https://events.ccc.de/congress/2026/infos/styleguide/). For print consult the PDF's PSO Coated V3 values instead of reusing hex values as CMYK.

## React kit and local graphics

When working in this repository, prefer the existing `@40c3/react` exports over parallel one-off controls. Import `@40c3/react/styles.css` once and use a `.c40` wrapper with `data-theme="light"` or `"dark"`. Build with `bun run build`; use `bun run dev` for the responsive Components / Graphics / Foundations showcase. Public props, types and package-consumer examples are in the root README. Outside this repository, keep the standalone CSS workflow above when React is unnecessary.

Read the actual `design-assets/Styleguide.pdf`: physical page 3 covers typography, page 4 sRGB, pages 9–11 interfaces and accessibility, and pages 12–17 illustrations/patterns/logos. Printed numbers are one lower. Use sharp boxes, Jersey 10 hierarchy, underlined Hack Bold subheadings, deliberate accent blocks and a restrained citizen composition—not only green recoloring.

Use `Artwork` with a typed official asset key and meaningful `alt` (empty for decoration); `Banner` exposes three official SVG variants and `Pattern` supplies a hidden decorative background behind readable children. `artwork` contains 100 URL-only finished SVGs; `citizenParts` holds the 77 Citizen Creator parts, which `Citizen` / `composeCitizen` assemble into one image (try the generator page). For image-heavy pages use `Lightbox` (zoom, pan, vim keys, clipboard) instead of linking to raw files. Follow `design-assets/inventory.json` and the adjacent README rather than remembered counts. Never rewrite upstream bytes to satisfy a formatter or inject SVG strings into HTML.

UI glyphs are a separate 23-icon Lucide/Iconify subset with ISC/Feather MIT notices in `licenses/`, not official Congress artwork. Use `Icon` decoratively unless it needs a `label`; `IconButton` always requires an action label. Keep local font and glyph notices when packing or copying assets.

## Pitfalls

The fonts are not CC0. Keep their notices with distributed files. Preserve filename case, especially Hack-BoldItalic. Avoid body text in primary green on pale backgrounds.

## Verification

Check actual loaded faces in browser developer tools, not just computed family names. Inspect at narrow and wide widths with `vision_analyze`. Check contrast (4.5:1 for normal text), visible keyboard focus and readability without color. Report fallbacks or missing assets.
