# 40C3 · Model Citizens

A community **React interface kit**, offline graphic gallery and two agent skills based on the [official 40C3 guide](https://events.ccc.de/congress/2026/infos/styleguide/). Not affiliated with or endorsed by CCC.

Jersey 10 headlines, Hack body text, square frames, boxed accents and a citizen with an attitude. Light/dark are real surface systems, not image filters. Official artwork stays unmodified; the UI components, layout and keyboard conventions are community work.

**Live site:** [senci.github.io/40c3](https://senci.github.io/40c3/) (interface kit) · [desktop theme](https://senci.github.io/40c3/desktop.html), deployed from `main` by `.github/workflows/pages.yml`.

## Desktop theme

[`themes/`](themes/README.md) carries the palette across a whole Linux desktop: Limine boot menu, Plymouth splash, LUKS2 unlock, greetd login and lock screen, fish greeting and prompt, kitty/ghostty/alacritty, LazyVim, bat, ranger, btop, micro, fzf, Qt/KDE, GTK, Zen, icons, cursor, wallpapers and a Citizen Creator profile picture. [`themes/README.md`](themes/README.md) has every screenshot and install step.

![LUKS2 unlock](themes/boot/screenshots/3-luks.png)

## Run locally

Requires **Bun 1.4.5**, Python 3 + `uv`, and Playwright's Chromium. Dependencies are exact-versioned in `bun.lock`.

```sh
bun install --frozen-lockfile
bunx playwright install chromium # Linux CI: add --with-deps
bun run dev                     # localhost only; prints the local URL
bun run build                   # dist/ library + site-dist/ showcase
bun run check                   # complete quality gate, including browser tests
```

`check` runs format verification, ESLint (React hooks + JSX a11y), strict TypeScript, unit/asset checks, the existing Python skill/font checks, production build, an isolated packed-package consumer and desktop/mobile Chromium interactions + axe. First it builds the library so the separate browser consumer can resolve the actual public exports. CI uses frozen installation and the same command; it does not deploy. `bun run format` intentionally excludes upstream artwork, fonts and the unchanged standalone HTML.

The showcase has Components, searchable/filterable Graphics and Foundations tabs. Copy buttons write only on explicit click, with selectable code and a clear fallback when the clipboard is unavailable. Registration and feed controls are local demonstrations, **not real bookings or live data**. No API/CDN/font/icon requests leave the serving host. Runtime requires serving the local assets; no service worker/offline cache is claimed.

## Reuse the built package

The package is deliberately **private/local-only**, with React/ReactDOM 19 as peers. There is no publishing step.

```sh
bun run build
bun pm pack --destination .local
# From your own React app:
bun add /absolute/path/to/40c3/.local/40c3-react-0.1.0.tgz
```

```tsx
import {
  Button,
  IconButton,
  FormControl,
  Panel,
  Badge,
  Tabs,
  Icon,
  Artwork,
  Banner,
  Pattern,
} from "@40c3/react";
import "@40c3/react/styles.css";

export function Assembly() {
  return (
    <main className="c40" data-theme="dark">
      <Panel aria-labelledby="assembly-title">
        <h1 id="assembly-title">Difficult to model.</h1>
        <Badge tone="accent">Open workbench</Badge>
        <FormControl label="Call sign" hint="Choose a public name." />
        <Button onClick={() => console.log("Join requested")}>
          Join assembly
        </Button>
        <IconButton icon="copy" label="Copy assembly address" />
        <Artwork
          asset="Assets/Citizens/bip.svg"
          alt="bip, a Model Citizen"
          width={200}
        />
      </Panel>
    </main>
  );
}
```

### Public exports

Every component has a matching exported `…Props` type. `TabItem`, `AssetName` and `IconName` are exported too. Native attributes/events/ref props are accepted where a component wraps a native element; these are React 19 components.

| Export                             | Contract                                                                                                                                                                                                                                                                                              |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button` / `ButtonProps`           | Native button; defaults to `type="button"`. `variant="primary"` or `"outline"`; native disabled behavior.                                                                                                                                                                                             |
| `IconButton` / `IconButtonProps`   | Requires `label` and `icon: IconName`; decorative inner glyph, accessible button name.                                                                                                                                                                                                                |
| `FormControl` / `FormControlProps` | Native input with required `label`, optional `hint`/`error`. Stable `useId` association, combined `aria-describedby`, invalid state. Explicit `id` supported.                                                                                                                                         |
| `Panel` / `PanelProps`             | Native `section` with sharp border/surface. Supply a heading and `aria-labelledby` when it is a named landmark.                                                                                                                                                                                       |
| `Badge` / `BadgeProps`             | Neutral or `tone="accent"` inline label. No implicit live-region or status semantics.                                                                                                                                                                                                                 |
| `Tabs` / `TabsProps`, `TabItem`    | Required `label`, array of `{id, label, content}`, optional `defaultId`. IDs must be unique, stable strings. Automatic activation; Left/Right wrap, Home/End jump. One tab stop, linked hidden panels. Mounted panels preserve local state. Empty items render an empty tablist. Horizontal LTR only. |
| `Icon` / `IconProps`               | Ten audited local Lucide shapes; `name: IconName`. Decorative by default; `label` makes it a named image. No runtime Iconify API.                                                                                                                                                                     |
| `Artwork` / `ArtworkProps`         | Required `asset: AssetName` and `alt` (empty for decoration). Local `<img>`, lazy by default; pass `loading="eager"` for above-fold artwork. Native sizing props.                                                                                                                                     |
| `Banner` / `BannerProps`           | Official SVG announcement; required `alt`, `theme="dark"`, `"light"` or `"transparent"`.                                                                                                                                                                                                              |
| `Pattern` / `PatternProps`         | Responsive, clipped decorative background plus arbitrary children. Optional `asset`, default official dots; background hidden from assistive tech.                                                                                                                                                    |
| `artwork`, `AssetName`             | 100-entry readonly URL registry / literal key union. URLs only; does not embed SVG bodies.                                                                                                                                                                                                            |
| `iconNames`, `IconName`            | Readonly ten-name community UI glyph list / literal union.                                                                                                                                                                                                                                            |

Additional package subpaths: `@40c3/react/styles.css` and `@40c3/react/assets/*`. CSS URLs are relative to the installed package and local font files ship with notices. Import CSS **once** and retain the generated asset directory. Use a browser bundler that processes static `new URL(..., import.meta.url)` and CSS asset URLs (Vite is exercised). The package is browser-oriented: raw Node SSR produces file-scheme asset URLs unless your SSR pipeline maps them; static rendering tests do not promise an SSR deployment adapter.

### Tokens and theme

Set `.c40` and `data-theme="light"` or `"dark"` on the same wrapper. No runtime theme provider is needed. The showcase initially follows OS preference and offers a labelled toggle; the library leaves that choice to the host app.

- Official palette: `--color-dark`, `--color-neutral`, `--color-primary`, `--color-additional-01` through `--color-additional-11`.
- Portable semantic tokens: `--c40-bg`, `--c40-fg`, `--c40-muted`, `--c40-line`, `--c40-surface`, `--c40-accent`. Override on your scoped wrapper. These supporting tokens are community additions, not new official colors.
- Local families: Hack (regular/bold/italic/bold italic) and Jersey 10 (Latin + extended subset). Body text remains left-aligned. Normal text needs 4.5:1 contrast; do not put pale text on green actions or green text on pale surfaces.
- Native controls have visible focus, at least 44px main control targets, semantic names and reduced-motion overrides. Decorative patterns are low opacity and never encode information.

The separate `/consumer.html` fixture imports **built package exports and CSS**, not library source. `bun run test:consumer` also packs a tarball, installs it in `.local/consumer`, renders every component, verifies every official URL resolves, and checks strict declaration types including invalid icon/asset rejection with `skipLibCheck: false`.

## Agent skills and standalone CSS

| Skill                                        | Try this prompt                                                                         |
| -------------------------------------------- | --------------------------------------------------------------------------------------- |
| [40c3-design](skills/40c3-design/SKILL.md)   | Restyle this schedule using 40C3 typography and the light palette. Keep its structure.  |
| [40c3-monitor](skills/40c3-monitor/SKILL.md) | Turn these event timestamps into a keyboard-driven live monitor with selectable graphs. |

Copy the two folders inside `skills/` into your agent's active skills directory, preserving `assets/`, then start a new session. The skills remain portable without React: open [example.html](example.html) directly for the original **no-build, no-CDN** dark/light type specimen, or copy `skills/40c3-design/assets/` intact and load its `theme.css` on a `.c40` wrapper. No original font files, notices or legacy tests were replaced.

## Sources, licensing and scope

The real [PDF v1.4](design-assets/Styleguide.pdf), exact hashes, source/license context, physical-versus-printed page references, archive exclusions and runtime mapping are documented in [design-assets/README.md](design-assets/README.md). The repo tracks **all 177 archive SVGs**: 100 finished assets/banner variants plus 77 source-only creator parts. Both JPG references are tracked. `inventory.json` enumerates 182 upstream files. Creator parts, PDF, palettes and print references are not eagerly shipped to browsers.

Official design assets are provided in the guide's CC0 context. Fonts are **not CC0**: preserve the included [Hack](skills/40c3-design/assets/fonts/Hack-License.txt) and [Jersey 10](skills/40c3-design/assets/fonts/jersey-10_License.txt) terms. The ten offline Lucide/Iconify glyphs have separate [ISC and Feather MIT notices](licenses/lucide.txt); [glyph provenance](licenses/README.md) distinguishes them from official Icons_Deco. Do not imply CCC endorsement or blanket-license third-party font/profile content as CC0.

For exact tested commands, outcomes, screenshots and review handoff see [docs/M2-VERIFICATION.md](docs/M2-VERIFICATION.md). Development/test dependency downloads are separate from the entirely same-host runtime.
