# 40C3 · Model Citizens

> A model citizen is supposed to fit the form. This repo is for the ones who don't.

An unofficial, community-built toolkit for the 40th Chaos Communication Congress, made in Hamburg at the [Computerfreunde Barmbek](https://computerfreunde-barmbek.de/) — an underground hackerspace since 2018, and at every Congress since 35C3: a **React interface kit**, a **citizen generator**, a **whole-desktop Linux theme** and two agent skills — all drawn from the [official 40C3 style guide](https://events.ccc.de/congress/2026/infos/styleguide/). Not affiliated with or endorsed by CCC.

Jersey 10 headlines, Hack for everything you actually read, square frames, boxed accents and citizens with an attitude. Light and dark are real surface systems, not filters. Official artwork stays byte-for-byte unmodified; the components, layouts and keyboard behaviour are community work.

## Three pages, one palette

Live at **[senci.github.io/40c3](https://senci.github.io/40c3/)**, deployed from `main` by `.github/workflows/pages.yml`. The green stepped corner on every page leads back here.

| Page                                                                           | Source                    | What it's for                                                                                                                                                                        |
| ------------------------------------------------------------------------------ | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Interface kit](https://senci.github.io/40c3/)                                 | `index.html`              | Components, citizen parts, the searchable official graphics gallery and the foundations (type, colour, glyphs). Copy-ready usage on every card; every graphic opens in the lightbox. |
| [Citizen generator](https://senci.github.io/40c3/generator.html)               | `generator.html`          | Model yourself, then break the model. Assemble a citizen from the 77 official parts and take it home as SVG, PNG or a looping fediverse GIF.                                         |
| [Desktop theme](https://senci.github.io/40c3/desktop.html)                     | `desktop.html`, `themes/` | Boot to citizen: boot menu, disk unlock, login, shell, editors, icons, cursor and your own face. Every screenshot opens in the lightbox; install steps for every part.               |
| [Consumer fixture](https://senci.github.io/40c3/consumer.html) (for the tests) | `consumer.html`           | Imports the **built** package, not the source, so the published exports are what gets tested.                                                                                        |

## Citizen generator

The Congress asks what lies beyond models and citizenship. The generator's answer: whatever you stack on top of them.

- Every official Citizen Creator part — 7 bodies, 10 heads, 12 eyes, 6 noses, 10 mouths, 4 hairs, 5 hats, 14 head decos, 9 body decos — with previous/next steppers, plus "Roll the dice".
- Recolour skin and accent from the 14 official palette colours; pick a background, tile one of the official circuit patterns behind it, put a sticker-covered laptop in front, add sparkles.
- Preview round and at real avatar sizes (96 px, 40 px), animated: head bob, blink, a beating Blinkenheart, twinkling stars.
- **Take it home:** SVG (1000 × 1000), PNG (1024 × 1024) or GIF (400 × 400, 40 frames, loops forever — the size Mastodon shows avatars at).
- **The link is the save file:** your citizen lives in the URL hash. Nothing is uploaded; there is no server.

Part placement follows [sebastian-tschen's Citizen Creator](https://github.com/sebastian-tschen/40c3-citizen-creator) (CC0), so citizens line up with that tool. The page is built from the kit's own `Citizen`, `Stepper`, `Swatches`, `ChipGroup` and `Toggle` components — nothing on it is a one-off.

## Lightbox

Every image on the pages opens in `Lightbox` — a viewer for people who never take their hands off the keyboard.

- Wheel, pinch or keys to zoom around the pointer; drag to pan; double-click toggles 2×. Moves are eased, and stay instant under reduced motion.
- Vim keys with counts: <kbd>h</kbd> <kbd>j</kbd> <kbd>k</kbd> <kbd>l</kbd> pan, <kbd>n</kbd>/<kbd>p</kbd> flip, <kbd>gg</kbd>/<kbd>G</kbd> first/last, <kbd>+</kbd>/<kbd>-</kbd>/<kbd>0</kbd>/<kbd>1</kbd> zoom, fit and actual pixels, <kbd>r</kbd> rotate, <kbd>y</kbd> yank the image to the clipboard, <kbd>Y</kbd> yank its link, <kbd>d</kbd> download, <kbd>o</kbd> open the original, <kbd>f</kbd> fullscreen, <kbd>?</kbd> help, <kbd>q</kbd> quit. `3n` skips three.
- A `:` command line — `:q`, `:w`, `:y`, `:42`, `:zoom 200`, `:fit`, `:help` — and a status line that answers `E492: Not an editor command` when you get creative.
- A top bar of labelled icon buttons (`Toolbar`, arrow keys move between them) for everyone who'd rather click.

## Desktop theme

[`themes/`](themes/README.md) carries the palette across a whole Linux desktop, from power button to prompt: Limine boot menu, Plymouth splash, LUKS2 unlock, greetd login and lock screen, fish greeting and prompt, kitty/ghostty/alacritty, LazyVim, bat, ranger, btop, micro, fzf, Qt/KDE, GTK, Zen, icons, cursor, wallpapers and a Citizen Creator profile picture. [`themes/README.md`](themes/README.md) has every screenshot and install step.

![LUKS2 unlock](themes/boot/screenshots/3-luks.png)

## Run locally

Requires **Bun 1.4.5**, Python 3 + `uv`, and Playwright's Chromium. Dependencies are exact-versioned in `bun.lock`.

```sh
bun install --frozen-lockfile
bunx playwright install chromium # Linux CI: add --with-deps
bun run dev                     # localhost only; prints the local URL
bun run build                   # dist/ library + site-dist/ pages
bun run check                   # the whole gate, browser tests included
```

`check` runs format verification, ESLint (React hooks + JSX a11y), strict TypeScript, unit and asset checks, the Python skill/font checks, the production build, an isolated packed-package consumer, and desktop + mobile Chromium interactions with axe on every page. It builds the library first, so the consumer resolves the real public exports. CI uses a frozen install and the same command; it does not deploy. `bun run format` deliberately leaves upstream artwork, fonts and the standalone HTML alone.

Copy buttons write only on an explicit click, with selectable code and a clear fallback when the clipboard is unavailable. Registration and feed controls are local demonstrations, **not real bookings or live data**. No API, CDN, font or icon request leaves the serving host — mistrust authority, promote decentralisation. No service worker or offline cache is claimed.

## Reuse the built package

The package is deliberately **private and local-only**, with React/ReactDOM 19 as peers. There is no publishing step.

```sh
bun run build
bun pm pack --destination .local
# From your own React app:
bun add /absolute/path/to/40c3/.local/40c3-react-0.1.0.tgz
```

```tsx
import {
  Artwork,
  Badge,
  Button,
  Citizen,
  FormControl,
  IconButton,
  Panel,
  defaultCitizen,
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
        <Artwork asset="Assets/Citizens/bip.svg" alt="bip, a Model Citizen" />
        <Citizen
          spec={{ ...defaultCitizen, head: "Head/Head_Skull" }}
          animate
          round
          alt="My citizen"
        />
      </Panel>
    </main>
  );
}
```

### Public exports

Every component has a matching exported `…Props` type. `TabItem`, `AssetName`, `IconName`, `CitizenSpec`, `CitizenPartName`, `CitizenPattern`, `CitizenLayer`, `LayerTransform`, `StepperOption`, `LightboxItem`, `ZoomPanView` and `ZoomPanHandle` are exported too. Components that wrap a native element accept its attributes, events and ref; these are React 19 components.

| Export                                       | Contract                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button` / `ButtonProps`                     | Native button; defaults to `type="button"`. `variant="primary"` or `"outline"`; native disabled behaviour.                                                                                                                                                                                                                                                                                                                                          |
| `IconButton` / `IconButtonProps`             | Requires `label` and `icon: IconName`; decorative inner glyph, accessible button name.                                                                                                                                                                                                                                                                                                                                                              |
| `FormControl` / `FormControlProps`           | Native input with required `label`, optional `hint`/`error`. Stable `useId` association, combined `aria-describedby`, invalid state. Explicit `id` supported.                                                                                                                                                                                                                                                                                       |
| `Panel` / `PanelProps`                       | Native `section` with sharp border/surface. Supply a heading and `aria-labelledby` when it is a named landmark.                                                                                                                                                                                                                                                                                                                                     |
| `Badge` / `BadgeProps`                       | Neutral or `tone="accent"` inline label. No implicit live-region or status semantics.                                                                                                                                                                                                                                                                                                                                                               |
| `Tabs` / `TabsProps`, `TabItem`              | Required `label`, array of `{id, label, content}`, optional `defaultId`. IDs must be unique, stable strings. Automatic activation; Left/Right wrap, Home/End jump. One tab stop, linked hidden panels. Mounted panels preserve local state. Empty items render an empty tablist. Horizontal LTR only.                                                                                                                                               |
| `Icon` / `IconProps`                         | 23 audited local Lucide shapes; `name: IconName`. Decorative by default; `label` makes it a named image. No runtime Iconify API.                                                                                                                                                                                                                                                                                                                    |
| `Artwork` / `ArtworkProps`                   | Required `asset: AssetName` and `alt` (empty for decoration). Local `<img>`, lazy by default; pass `loading="eager"` for above-fold artwork. Native sizing props.                                                                                                                                                                                                                                                                                   |
| `Banner` / `BannerProps`                     | Official SVG announcement; required `alt`, `theme="dark"`, `"light"` or `"transparent"`.                                                                                                                                                                                                                                                                                                                                                            |
| `Pattern` / `PatternProps`                   | Responsive, clipped decorative background plus arbitrary children. Optional `asset`, default official dots; background hidden from assistive tech.                                                                                                                                                                                                                                                                                                  |
| `Citizen` / `CitizenProps`                   | Required `spec: CitizenSpec` and `alt`. Composes the official parts into one `<img>` (data URL — never injected markup). `animate` loops bob/blink/heartbeat/sparkles and stays still under reduced motion; `round` clips to a circle. Lazy by default; parts load once it nears the viewport.                                                                                                                                                      |
| `Stepper` / `StepperProps`                   | Labelled native `select` between previous/next buttons (`Previous {label}` / `Next {label}`) that wrap around. `options: {value, label}[]`, controlled `value` + `onChange`.                                                                                                                                                                                                                                                                        |
| `Swatches` / `SwatchesProps`                 | Colour radio group in a `fieldset`; defaults to the 14 official colours. Every chip is named `Name (#hex)`, so it works without seeing colour. `transparent` renders as a struck-through chip.                                                                                                                                                                                                                                                      |
| `ChipGroup` / `ChipGroupProps`               | Multi-select as toggle buttons with `aria-pressed`, in a labelled `fieldset`. Controlled `value: string[]`.                                                                                                                                                                                                                                                                                                                                         |
| `Toggle` / `ToggleProps`                     | Native checkbox with `role="switch"` and a visible label. Controlled `checked` + `onChange(boolean)`.                                                                                                                                                                                                                                                                                                                                               |
| `Lightbox` / `LightboxProps`, `LightboxItem` | Modal `<dialog>` viewer. `items: {src, alt, title?, caption?, href?}[]`, controlled `index` (`null` = closed) + `onIndexChange`. Vim keys with counts, `:` command line, status line (`role="status"`), clipboard copy with a written fallback, download, fullscreen, help sheet. Escape/q close and focus returns to the page.                                                                                                                     |
| `useLightbox(count)`                         | State plus `trigger(i)` props (`type`, `aria-haspopup`, `onClick`) for the buttons that open item `i`.                                                                                                                                                                                                                                                                                                                                              |
| `ZoomPan` / `ZoomPanProps`                   | Pan/zoom viewport for one image: wheel and pinch zoom around the pointer, drag to pan, double-click 2×, clamped so the image never gets lost. Imperative `ref` (`zoomBy`, `zoomTo`, `panBy`, `rotateBy`, `fit`, `view`) and `onViewChange`.                                                                                                                                                                                                         |
| `Toolbar` / `ToolbarProps`                   | `role="toolbar"` with a required `label`; Left/Right/Home/End move focus between its enabled buttons.                                                                                                                                                                                                                                                                                                                                               |
| `CornerLink` / `CornerLinkProps`             | Folded page corner with a pixel-stepped edge — the classic "fork me" corner, 40C3 style. Required `href` and `label` (accessible name); optional `icon` (default `github`) and `tag` (default `SOURCE`). Place it in a positioned container; it peels on hover and focus.                                                                                                                                                                           |
| `Kbd` / `KbdProps`                           | Native `kbd` key cap for shortcuts and help sheets.                                                                                                                                                                                                                                                                                                                                                                                                 |
| `artwork`, `AssetName`                       | 100-entry readonly URL registry / literal key union. URLs only; does not embed SVG bodies.                                                                                                                                                                                                                                                                                                                                                          |
| `citizenParts`, `CitizenPartName`            | 77-entry URL registry of the official Citizen Creator parts, keyed like `"Head/Head_Cat"`.                                                                                                                                                                                                                                                                                                                                                          |
| `composeCitizen`, `citizenSources`           | Pure composer: spec + SVG sources + loop position `t` (0–1) → one standalone 1000 × 1000 SVG string. `citizenSources(spec)` lists the keys it needs; `loadCitizenSources(keys)` fetches them from the package's own asset URLs.                                                                                                                                                                                                                     |
| `defaultCitizen`, `randomCitizen`, `palette` | The repo author's unicorn; a random complete citizen (pass your own `random` for reproducible results); the official palette as `{id, name, hex}`. Also `citizenSlots`, `citizenOptions(folder)`, `citizenPatterns`, `partLabel`, `citizenDataUrl`, and for the optional per-layer `transforms`/`tint`, `frame`, `backgroundTo`/`backgroundAngle` and `patternScale`/`patternRotate` spec fields: `citizenLayers`, `transformLimits`, `isIdentity`. |
| `iconNames`, `IconName`                      | Readonly 23-name community UI glyph list / literal union.                                                                                                                                                                                                                                                                                                                                                                                           |

Additional package subpaths: `@40c3/react/styles.css` and `@40c3/react/assets/*`. CSS URLs are relative to the installed package and local font files ship with their notices. Import the CSS **once** and keep the generated asset directory. Use a browser bundler that processes static `new URL(..., import.meta.url)` and CSS asset URLs (Vite is exercised). The package is browser-oriented: raw Node SSR produces file-scheme asset URLs unless your SSR pipeline maps them; static rendering tests do not promise an SSR deployment adapter.

### Tokens and theme

Set `.c40` and `data-theme="light"` or `"dark"` on the same wrapper. No runtime theme provider needed. The pages follow your OS preference at first and offer a labelled toggle; the library leaves that choice to the host app.

- Official palette: `--color-dark`, `--color-neutral`, `--color-primary`, `--color-additional-01` through `--color-additional-11`.
- Portable semantic tokens: `--c40-bg`, `--c40-fg`, `--c40-muted`, `--c40-line`, `--c40-surface`, `--c40-accent`. Override them on your scoped wrapper. These supporting tokens are community additions, not new official colours.
- Local families: Hack (regular/bold/italic/bold italic) and Jersey 10 (Latin + extended subset). Body text stays left-aligned. Normal text needs 4.5:1 contrast; never pale text on green actions or green text on pale surfaces.
- Native controls have visible focus, at least 44 px main targets, semantic names and reduced-motion overrides. Decorative patterns are low-opacity and never carry information.

`bun run test:consumer` packs a tarball, installs it in `.local/consumer`, renders every component, checks that every official and citizen-part URL resolves, and type-checks the declarations — including rejection of unknown icons, assets and citizen parts — with `skipLibCheck: false`.

## Agent skills and standalone CSS

| Skill                                        | Try this prompt                                                                         |
| -------------------------------------------- | --------------------------------------------------------------------------------------- |
| [40c3-design](skills/40c3-design/SKILL.md)   | Restyle this schedule using 40C3 typography and the light palette. Keep its structure.  |
| [40c3-monitor](skills/40c3-monitor/SKILL.md) | Turn these event timestamps into a keyboard-driven live monitor with selectable graphs. |

Copy the two folders inside `skills/` into your agent's active skills directory, keeping `assets/`, then start a new session. The skills stay portable without React: open [example.html](example.html) directly for the original **no-build, no-CDN** dark/light type specimen, or copy `skills/40c3-design/assets/` intact and load its `theme.css` on a `.c40` wrapper.

## Sources, licensing and scope

The real [PDF v1.4](design-assets/Styleguide.pdf), exact hashes, source and licence context, physical-versus-printed page references and the runtime mapping are documented in [design-assets/README.md](design-assets/README.md). The repo tracks **all 177 archive SVGs**: 100 finished assets and banner variants, plus the 77 Citizen Creator parts that the `Citizen` component and the generator compose. Both JPG references are tracked; `inventory.json` lists 182 upstream files. The PDF, palettes and print references are never shipped to browsers.

Official design assets are provided in the guide's CC0 context. Fonts are **not CC0**: keep the included [Hack](skills/40c3-design/assets/fonts/Hack-License.txt) and [Jersey 10](skills/40c3-design/assets/fonts/jersey-10_License.txt) terms. The 23 offline Lucide/Iconify glyphs carry separate [ISC and Feather MIT notices](licenses/lucide.txt); [glyph provenance](licenses/README.md) keeps them apart from the official Icons_Deco. The generator's GIF encoder is [gifenc](https://github.com/mattdesl/gifenc) (MIT, site only — not part of the package). Don't imply CCC endorsement, and don't relabel third-party fonts or profile content as CC0.

Built by a citizen of the [Computerfreunde Barmbek](https://computerfreunde-barmbek.de/). Say hi when you see us at Congress — and bring your own model to break.

Exact tested commands, outcomes and screenshots from the M2 review are in [docs/M2-VERIFICATION.md](docs/M2-VERIFICATION.md). Development and test downloads are separate from the runtime, which never leaves your host.
