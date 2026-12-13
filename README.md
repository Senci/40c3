# 40C3 · Model Citizens

Two community agent skills for designing with the [official 40C3 style guide](https://events.ccc.de/congress/2026/infos/styleguide/). Not affiliated with CCC.

| Skill | Try this prompt |
|---|---|
| [40c3-design](skills/40c3-design/SKILL.md) | Restyle this schedule using 40C3 typography and the light palette. Keep its structure. |
| [40c3-monitor](skills/40c3-monitor/SKILL.md) | Turn these event timestamps into a keyboard-driven live monitor with selectable graphs. |

Clone the repository and copy the two folders inside `skills/` into your agent’s active skills directory, preserving `assets/`. Start a new session. Or use the CSS alone: open [example.html](example.html) locally to compare dark and light mode. No CDN or build step.

The palette and typography follow the [PDF v1.4](https://events.ccc.de/congress/2026/infos/styleguide/latest/Styleguide.pdf), pp. 2–3 and 8–9. The compact monitor layout, shortcuts and Iconify workflow are project conventions. The event design and assets are CC0 except for fonts. Unmodified WOFF2 fonts from [package v5](https://events.ccc.de/congress/2026/infos/styleguide/40c3-styleguide-full-v5.zip) retain the included [Hack](skills/40c3-design/assets/fonts/Hack-License.txt) and [Jersey 10](skills/40c3-design/assets/fonts/jersey-10_License.txt) terms. Icon licenses depend on the chosen set; this repository distributes no icons.

Check the skills and assets: `uv run --with pyyaml python tests/check.py`.
