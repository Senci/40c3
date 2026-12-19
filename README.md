# 40C3 · Model Citizens

> A model citizen is supposed to fit the form. This repo is for the ones who don't.

An unofficial, community-built toolkit for the 40th Chaos Communication Congress, made in Hamburg at the [Computerfreunde Barmbek](https://computerfreunde-barmbek.de/) — an underground hackerspace since 2018, and at every Congress since 35C3: a **React interface kit**, a **citizen generator**, a **whole-desktop Linux theme** and two agent skills — all drawn from the [official 40C3 style guide](https://events.ccc.de/congress/2026/infos/styleguide/). Not affiliated with or endorsed by CCC.

Jersey 10 headlines, Hack for everything you actually read, square frames, boxed accents and citizens with an attitude. Light and dark are real surface systems, not filters. Official artwork stays byte-for-byte unmodified; the components, layouts and keyboard behaviour are community work.

## One site, three tabs, one palette

Live at **[senci.github.io/40c3](https://senci.github.io/40c3/)**, deployed from `main` by `.github/workflows/pages.yml`. It is one page (`index.html` → `site/main.tsx`) with a shared header: page tabs, a theme toggle that remembers your choice (applied before first paint), and the green stepped corner that leads back here. Each tab is its own lazily loaded chunk, so the kit never downloads the GIF encoder or the desktop screenshots.

| Tab                                                                        | Route         | Source                               | What it's for                                                                                                                                                                    |
| -------------------------------------------------------------------------- | ------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Interface kit](https://senci.github.io/40c3/)                             | `#/`          | `site/pages/kit/`                    | The component catalogue, inputs, motion, citizen parts, the searchable official graphics gallery and the foundations. Toolkit tabs link as `#/kit/citizens`, `#/kit/graphics`, … |
| [Citizen generator](https://senci.github.io/40c3/#/generator)              | `#/generator` | `site/pages/generator/`              | Model yourself, then break the model. Starts from a fresh random citizen; the link (`?c=…#/generator`) is the save file. Take it home as SVG, PNG or a looping fediverse GIF.    |
| [Desktop theme](https://senci.github.io/40c3/#/desktop)                    | `#/desktop`   | `site/pages/desktop/`, `themes/`     | Boot to citizen: boot menu, disk unlock, login, shell, editors, icons, cursor and your own face. Every screenshot opens in the lightbox; install steps for every part.           |
| [Consumer fixture](https://senci.github.io/40c3/consumer.html) (for tests) | —             | `consumer.html`, `site/consumer.tsx` | Imports the **built** package, not the source, so the published exports are what gets tested.                                                                                    |

The kit's **Components** tab is the catalogue (`site/pages/kit/catalogue/`): one entry for every exported component and hook, grouped by category, each with a live preview, a copyable `@40c3/react` import, a props table taken from the TypeScript types, and keyboard/a11y notes. Search filters by name, purpose or prop; entries deep-link as `#/kit/components/Slider`. A unit test fails when an export has no entry, or when a documented prop is missing from its type. The Inputs, Motion and Citizens tabs stay as deep dives.

Old links keep working: `generator.html#c=…` (every citizen shared on Mastodon) redirects to `./?c=…#/generator`, and `desktop.html` to `./#/desktop`.

```text
site/
  main.tsx  app.tsx  router.ts  theme.ts  pwa.ts  consumer.tsx
  shell/    header, footer, credit (all outbound links), page title, loading, update notice
  shared/   copy-usage
  styles/   base.css (document, hero, sections), shell.css (header, tabs, footer)
  pages/kit/        kit.tsx + catalogue/, inputs, motion, citizens, gallery, foundations, kit.css
  pages/generator/  generator.tsx, spec-url.ts, export.ts (+ gifenc types), generator.css
  pages/desktop/    desktop.tsx, desktop.css
```

## Citizen generator

The Congress asks what lies beyond models and citizenship. The generator's answer: whatever you stack on top of them.

- Every official Citizen Creator part — 7 bodies, 10 heads, 12 eyes, 6 noses, 10 mouths, 4 hairs, 5 hats, 14 head decos, 9 body decos — with previous/next steppers, plus "Roll the dice".
- Recolour skin and accent from the 14 official palette colours; pick a background, tile one of the official circuit patterns behind it, put a sticker-covered laptop in front, add sparkles.
- Preview round and at real avatar sizes (96 px, 40 px), animated: head bob, blink, a beating Blinkenheart, twinkling stars.
- **Take it home:** SVG (1000 × 1000), PNG (1024 × 1024) or GIF (400 × 400, 40 frames, loops forever — the size Mastodon shows avatars at).
- **The link is the save file:** your citizen lives in the address bar (`?c=…#/generator`); without a link, every visit starts from a new random citizen. Nothing is uploaded; there is no server.

Part placement follows [sebastian-tschen's Citizen Creator](https://github.com/sebastian-tschen/40c3-citizen-creator) (CC0), so citizens line up with that tool. The page is built from the kit's own `Citizen`, `Stepper`, `Swatches`, `ChipGroup` and `Toggle` components — nothing on it is a one-off.

## Lightbox

Every image on the pages opens in `Lightbox` — a viewer for people who never take their hands off the keyboard.

- Wheel, pinch or keys to zoom around the pointer; drag to pan; double-click toggles 2×. Moves are eased, and stay instant under reduced motion.
- Vim keys with counts:

  | Keys                                                                                                     | Action                                                                  |
  | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
  | <kbd>j</kbd> / <kbd>k</kbd> (also <kbd>n</kbd> / <kbd>p</kbd>, <kbd>]</kbd> / <kbd>[</kbd>)              | next / previous image (wraps)                                           |
  | <kbd>l</kbd> / <kbd>h</kbd>                                                                              | jump 10 images forward / back, stopping at the first/last               |
  | <kbd>←</kbd> <kbd>↓</kbd> <kbd>↑</kbd> <kbd>→</kbd>, <kbd>H</kbd> <kbd>J</kbd> <kbd>K</kbd> <kbd>L</kbd> | pan a zoomed image (<kbd>←</kbd>/<kbd>→</kbd> change image when fitted) |
  | <kbd>gg</kbd> / <kbd>G</kbd>                                                                             | first / last image                                                      |
  | <kbd>+</kbd> <kbd>-</kbd> <kbd>0</kbd> <kbd>1</kbd>                                                      | zoom in, out, fit, actual pixels                                        |
  | <kbd>r</kbd> / <kbd>R</kbd>                                                                              | rotate clockwise / back                                                 |
  | <kbd>y</kbd> / <kbd>Y</kbd>                                                                              | yank the image / its link to the clipboard                              |
  | <kbd>d</kbd> <kbd>o</kbd> <kbd>f</kbd>                                                                   | download, open the original, fullscreen                                 |
  | <kbd>?</kbd>, <kbd>q</kbd> / <kbd>Esc</kbd>                                                              | help, quit                                                              |

  Counts multiply: `3j` skips three, `2l` jumps twenty.

- A `:` command line — `:q`, `:w`, `:y`, `:42`, `:zoom 200`, `:fit`, `:help` — and a status line that answers `E492: Not an editor command` when you get creative.
- A top bar of labelled icon buttons (`Toolbar`, arrow keys move between them) for everyone who'd rather click. Close is pinned top-right; on phones the secondary tools fold behind "More tools".
- Touch: tap the empty stage to close, swipe down to close, swipe left/right on a fitted image to flip. Opening pushes a history entry, so the browser or Android Back button closes the viewer; page scroll is locked while it is open.

## Desktop theme

[`themes/`](themes/README.md) carries the palette across a whole Linux desktop, from power button to prompt: Limine boot menu, Plymouth splash, LUKS2 unlock, greetd login and lock screen, fish greeting and prompt, kitty/ghostty/alacritty, LazyVim, bat, ranger, btop, micro, fzf, Qt/KDE, GTK, Zen, icons, cursor, wallpapers and a Citizen Creator profile picture. [`themes/README.md`](themes/README.md) has every screenshot and install step.

![LUKS2 unlock](themes/boot/screenshots/3-luks.png)

### Download

Ready-made archives live in the [latest release](https://github.com/Senci/40c3/releases/latest) (also linked from the Desktop tab's Downloads section, via `releaseAsset()` in `site/shell/credit.tsx`). `scripts/release-themes.sh` builds them into `dist-themes/` (gitignored); `gh release upload <tag> dist-themes/* --clobber` publishes them.

| File                                                                                                | Size    | Install                                                                                    | License           |
| --------------------------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------ | ----------------- |
| [`40C3-Cursor.tar.gz`](https://github.com/Senci/40c3/releases/latest/download/40C3-Cursor.tar.gz)   | 10.4 MB | `tar -xzf 40C3-Cursor.tar.gz -C ~/.local/share/icons && hyprctl setcursor 40C3-Cursor 24`  | GPL-3.0 (Bibata)  |
| [`40C3-wallpapers.zip`](https://github.com/Senci/40c3/releases/latest/download/40C3-wallpapers.zip) | 1.3 MB  | unzip, then `dms ipc call wallpaper set <png>`; `avatar/40c3-avatar.png` → `~/.face`       | CC0 artwork       |
| [`40C3-terminals.zip`](https://github.com/Senci/40c3/releases/latest/download/40C3-terminals.zip)   | 16 KB   | terminals, fish, fastfetch, TUI tools, LazyVim, Qt, Zen, Dux, Hermes — table in its README | MIT               |
| [`40C3-boot-lock.zip`](https://github.com/Senci/40c3/releases/latest/download/40C3-boot-lock.zip)   | 268 KB  | `sudo boot/install.sh` (`--undo`), `python3 lock/apply.py` (`--undo`)                      | MIT · CC0 artwork |
| [`SHA256SUMS`](https://github.com/Senci/40c3/releases/latest/download/SHA256SUMS)                   | —       | `sha256sum -c SHA256SUMS --ignore-missing`                                                 | —                 |

The icon theme is built locally with `themes/icons/build.sh` (it borrows glyphs from your installed icon themes, so it isn't redistributed). The cursor is a modified [Bibata Modern](https://github.com/ful1e5/Bibata_Cursor) (GPL-3.0); `themes/cursor/build.sh` reproduces it from upstream source.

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

| Export                                       | Contract                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Button` / `ButtonProps`                     | Native button; defaults to `type="button"`. `variant="primary"` or `"outline"`; native disabled behaviour.                                                                                                                                                                                                                                                                                                                                                                                       |
| `IconButton` / `IconButtonProps`             | Requires `label` and `icon: IconName`; decorative inner glyph, accessible button name.                                                                                                                                                                                                                                                                                                                                                                                                           |
| `FormControl` / `FormControlProps`           | Native input with required `label`, optional `hint`/`error`. Stable `useId` association, combined `aria-describedby`, invalid state. Explicit `id` supported.                                                                                                                                                                                                                                                                                                                                    |
| `Panel` / `PanelProps`                       | Native `section` with sharp border/surface. Supply a heading and `aria-labelledby` when it is a named landmark.                                                                                                                                                                                                                                                                                                                                                                                  |
| `Badge` / `BadgeProps`                       | Neutral or `tone="accent"` inline label. No live-region semantics unless `live` is set (`role="status"`, polite) — use it for export progress.                                                                                                                                                                                                                                                                                                                                                   |
| `Tabs` / `TabsProps`, `TabItem`              | Required `label`, array of `{id, label, content}`, optional `defaultId`. IDs must be unique, stable strings. Automatic activation; Left/Right wrap, Home/End jump. One tab stop, linked hidden panels. Mounted panels preserve local state. Empty items render an empty tablist. Horizontal LTR only.                                                                                                                                                                                            |
| `Icon` / `IconProps`                         | 35 audited local Lucide shapes; `name: IconName`. Decorative by default; `label` makes it a named image. No runtime Iconify API.                                                                                                                                                                                                                                                                                                                                                                 |
| `Artwork` / `ArtworkProps`                   | Required `asset: AssetName` and `alt` (empty for decoration). Local `<img>`, lazy by default; pass `loading="eager"` for above-fold artwork. Native sizing props.                                                                                                                                                                                                                                                                                                                                |
| `Banner` / `BannerProps`                     | Official SVG announcement; required `alt`, `theme="dark"`, `"light"` or `"transparent"`.                                                                                                                                                                                                                                                                                                                                                                                                         |
| `Pattern` / `PatternProps`                   | Responsive, clipped decorative background plus arbitrary children. Optional `asset`, default official dots; background hidden from assistive tech.                                                                                                                                                                                                                                                                                                                                               |
| `Citizen` / `CitizenProps`                   | Required `spec: CitizenSpec` and `alt`. Composes the official parts into one `<img>` (data URL — never injected markup). `animate` loops bob/blink/heartbeat/sparkles and stays still under reduced motion; `round` clips to a circle. Lazy by default; parts load once it nears the viewport. When `spec` changes, the previous citizen stays visible (`aria-busy`) until the new parts have loaded.                                                                                            |
| `Stepper` / `StepperProps`                   | Labelled native `select` between previous/next buttons (`Previous {label}` / `Next {label}`) that wrap around. `options: {value, label}[]`, controlled `value` + `onChange`.                                                                                                                                                                                                                                                                                                                     |
| `Swatches` / `SwatchesProps`                 | Colour radio group in a `fieldset`; defaults to the 14 official colours. Every chip is named `Name (#hex)`, so it works without seeing colour. `transparent` renders as a struck-through chip.                                                                                                                                                                                                                                                                                                   |
| `ChipGroup` / `ChipGroupProps`               | Multi-select as toggle buttons with `aria-pressed`, in a labelled `fieldset`. Controlled `value: string[]`.                                                                                                                                                                                                                                                                                                                                                                                      |
| `Toggle` / `ToggleProps`                     | Native checkbox with `role="switch"` and a visible label. Controlled `checked` + `onChange(boolean)`.                                                                                                                                                                                                                                                                                                                                                                                            |
| `Lightbox` / `LightboxProps`, `LightboxItem` | Modal `<dialog>` viewer. `items: {src, alt, title?, caption?, href?}[]`, controlled `index` (`null` = closed) + `onIndexChange`. Pinned Close, touch swipe/tap close, Back closes (pushes one history entry), scroll lock. Vim keys with counts, `:` command line, status line (`role="status"`), clipboard copy with a written fallback, download, fullscreen, help sheet. Escape/q close and focus returns to the page.                                                                        |
| `useLightbox(count)`                         | State plus `trigger(i)` props (`type`, `aria-haspopup`, `onClick`) for the buttons that open item `i`.                                                                                                                                                                                                                                                                                                                                                                                           |
| `ZoomPan` / `ZoomPanProps`                   | Pan/zoom viewport for one image: wheel and pinch zoom around the pointer, drag to pan, double-click 2×, clamped so the image never gets lost. Imperative `ref` (`zoomBy`, `zoomTo`, `panBy`, `rotateBy`, `fit`, `view`) and `onViewChange`; `onSwipe(direction)` (touch, fitted) and `onBackgroundTap`.                                                                                                                                                                                          |
| `Toolbar` / `ToolbarProps`                   | `role="toolbar"` with a required `label` and one tab stop (roving `tabindex`): Left/Right/Home/End move focus between its enabled, visible buttons; Tab returns to the last used one.                                                                                                                                                                                                                                                                                                            |
| `CornerLink` / `CornerLinkProps`             | Folded page corner with a pixel-stepped edge — the classic "fork me" corner, 40C3 style. Required `href` and `label` (accessible name); optional `icon` (default `github`) and `tag` (default `SOURCE`). Place it in a positioned container; it peels on hover and focus.                                                                                                                                                                                                                        |
| `Kbd` / `KbdProps`                           | Native `kbd` key cap for shortcuts and help sheets.                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `artwork`, `AssetName`                       | 100-entry readonly URL registry / literal key union. URLs only; does not embed SVG bodies.                                                                                                                                                                                                                                                                                                                                                                                                       |
| `citizenParts`, `CitizenPartName`            | 77-entry URL registry of the official Citizen Creator parts, keyed like `"Head/Head_Cat"`.                                                                                                                                                                                                                                                                                                                                                                                                       |
| `composeCitizen`, `citizenSources`           | Pure composer: spec + SVG sources + loop position `t` (0–1) → one standalone 1000 × 1000 SVG string. `citizenSources(spec)` lists the keys it needs; `loadCitizenSources(keys)` fetches them from the package's own asset URLs.                                                                                                                                                                                                                                                                  |
| `defaultCitizen`, `randomCitizen`, `palette` | The repo author's unicorn; a random complete citizen (pass your own `random` for reproducible results); the official palette as `{id, name, hex}`. Also `citizenSlots`, `citizenOptions(folder)`, `citizenPatterns`, `partLabel(name, locale?)` ("Eyes 7" / German "Augen 7"), `citizenDataUrl`, and for the optional per-layer `transforms`/`tint`, `frame`, `backgroundTo`/`backgroundAngle` and `patternScale`/`patternRotate` spec fields: `citizenLayers`, `transformLimits`, `isIdentity`. |
| `iconNames`, `IconName`                      | Readonly 35-name community UI glyph list / literal union.                                                                                                                                                                                                                                                                                                                                                                                                                                        |

### Value inputs, shuffle and history

Every value control has a visible label (or `hideLabel`: no header row is rendered unless a reset button is due), a 24 px reset button (`Reset {label}`, with a tooltip) while `value !== defaultValue`, visible focus, ≥ 24 px targets (44 px under `pointer: coarse`) and works in both themes. Continuous controls fire `onChange` live and `onChangeEnd` on pointer-up / key-up / commit — record history there. No new dependencies; all are native inputs underneath.

| Export                                                                | Props (beyond `label`, `className`, `hideLabel`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Slider` / `SliderProps`                                              | Native `input[type=range]` plus native input attributes. `value`, `onChange`, `onChangeEnd?`, `min`, `max`, `step=1`, `largeStep` (Shift+Arrow, PageUp/Down; default a tenth of the range), `defaultValue?` (reset button + label double-click), `ticks?` (snap while dragging within `snap`, default `step*3`), `format?` (readout + `aria-valuetext`), `unit?`, `track?` (CSS background, e.g. a hue gradient). Escape while dragging restores.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `NumberField` / `NumberFieldProps`                                    | Text input with `role="spinbutton"`. `value`, `onChange`, `onChangeEnd?`, `min?`, `max?`, `step=1`, `largeStep=step*10` (Shift, PageUp/Down), `smallStep=step/10` (Alt), Home/End, `defaultValue?`, `unit?`/`suffix?`, `scale?` (display multiplier, e.g. 100 for %), `scrub=true` (drag the label with mouse/pen; Shift ×10, Alt ×0.1), `scrubPixelsPerStep=2`, `disabled?`. Values clamp to min/max and snap to `smallStep`; bad input sets `aria-invalid` with a message, Escape reverts. −/+ buttons appear on non-fine pointers.                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `ColorPicker` / `ColorPickerProps`                                    | `value` (`#rrggbb`), `onChange` (live), `onChangeEnd?` (once per pick), `swatches=palette` (the 14 official colours first), `defaultValue?`, `allowNone?` (hatched swatch emitting `NO_COLOR` = `"transparent"`; a string names it), `custom=true` (inline editor: saturation/brightness area with two hidden range inputs, hue slider, hex field accepting `#rgb`/`#rrggbb`, eyedropper button when `window.EyeDropper` exists), `defaultOpen?`, `recent=true` (shared in-memory row of the last 8 custom colours; `pushRecentColor`, `getRecentColors`), `contrastWith?` + `contrastLabel?` (ratio badge, "low contrast" below 3:1), `copy?` (strings, see below). The editor has a copy-hex button. Escape in the editor collapses it.                                                                                                                                                                                                                                                                |
| `SegmentedControl` / `SegmentedControlProps<T>`, `SegmentedOption<T>` | 2–5 native radios, one tab stop. `options: {value, label, icon?, disabled?}[]`, `value`, `onChange`, `defaultValue?`, `iconOnly?`, `size="md"`. Checked = filled + underlined (not colour-only).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `XYPad` / `XYPadProps`, `XY`, `XYAxis`                                | 2D position. `value: {x, y}`, `onChange`, `onChangeEnd?`, `x`/`y: {min, max, step?, label?}`, `largeStep=10` (steps), `defaultValue?` (reset + double-click), `format?(v, axis)`, `background?`, `aspect=1`, `readout=true` (X/Y `NumberField`s), `disabled?`. Click/drag anywhere (Shift locks the axis, snaps to 0 near the centre), arrows move x/y, two hidden range inputs announce each axis. +y is down (SVG).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `OptionGrid` / `OptionGridProps`                                      | Thumbnail tiles. `options: {value, label, thumb?, disabled?}[]` — a string `thumb` is an image URL, any other node renders as is. Single: `value: string` + radios; `multiple`: `value: string[]` + checkboxes. `defaultValue?`, `tile=72` (px), `layout="grid"` or `"row"` (scroll-snap strip).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `useHistory(initial, {limit=100, equals=Object.is}?)`                 | `{value, set(next \| fn, "push" \| "replace"), commit, undo, redo, canUndo, canRedo, reset(to)}`. A `"replace"` run (drag frames) becomes one undo step on `commit()`. Pure reducers `historyInit/Set/Commit/Undo/Redo/CanUndo/CanRedo` and `HistoryState` are exported too.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `shuffleCitizen(random?)`                                             | A citizen with _everything_ random: parts, palette main/accent/outline (outline always darker than main and background), solid or gradient background, pattern (50 %), laptop (50 %), sparkles, per-layer tints (20 % each), a subtle frame jitter. Deterministic with a seeded `random`. (`randomCitizen` stays unchanged.)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `ShuffleCitizen` / `ShuffleCitizenProps`                              | A `Citizen` plus a dice "Shuffle" button. `initial?` (else a fresh `shuffleCitizen()` per mount), `onChange?(spec)` (on mount and after each settled shuffle), `size=240`, `label="Shuffle"`, `alt="Random citizen"`, `round?`, `animate?`, `shuffle?: {frames, random, announcement}`, `actions?(spec)` (extra buttons in the Shuffle row, given the settled spec — e.g. "Edit in generator"). The next reel (12 frames) is composed and decoded in idle time on mount and after every run, so a press starts at once (the die turns slowly while a reel is still decoding). The frames are stacked `<img>`s toggled by opacity — no `src` swaps — paced ~90 → ~280 ms (~1.7 s), with a `translateX` jitter, a scanline bar, a `rotate` die and a 250 ms `scale` overshoot (Web Animations; transform/opacity only). The last frame equals the settled `Citizen`, so nothing flashes. Clicking again restarts; reduced motion gets a 200 ms crossfade and no reel; "New citizen" is announced politely. |
| `useShuffle(onSettle, {frames=12, transform, random, announcement}?)` | The same reel for your own preview: `{shuffle, cancel, spec, frame, phase, announcement, sources, urls, index, reduced}`. `transform(spec, index)` maps every frame before it is composed (e.g. keep locked parts, or land on a computed result at `index === frames - 1`); `shuffle({frames, transform})` overrides both for one run (short 4-frame reels); `cancel()` stops a run without calling `onSettle` (call it on user edits). Best: keep showing your settled spec and stack `urls` (already decoded) over it, showing only `urls[index]`; `phase` is `loading` (still decoding), `spin`, `settle` or `idle`. The older pattern (show `spec ?? yourSpec`, pass `sources` to `Citizen`, alternate `c40-shuffle-stage--a/--b` on `frame` parity) still works and gets a transform-only jitter. `shuffleDelays(n)` gives the pacing.                                                                                                                                                              |
| `CitizenCrowd` / `CitizenCrowdProps`, `crowdMembers`, `CrowdMember`   | An endless marquee of generated citizens. `count=20`, `size=96`, `speed=36` (px/s), `seed=40`, `citizens?`, `reverse?`, `paused?`, `label?`, `onSelect?(spec)`, `selectLabel?(spec, i)`. Decorative (`aria-hidden`) unless labelled. With `onSelect` the first lane becomes buttons in one `role="toolbar"` with a single tab stop (roving `tabindex`): Left/Right/Home/End move, the focused citizen is wound fully into the band, Enter/Space picks it; the loop copies stay `inert` spans. Hover or focus pauses the band.                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `Tooltip` / `TooltipProps`, `placeTooltip`                            | `content` (text, `<Kbd>` hints fine), one `children` element, `placement="top"` (`"bottom"`, `"left"`, `"right"`), `delay=400` ms. Sharp reversed box, Hack 12 px, stepped arrow, `steps()` fade-in. Opens on hover (only under `hover: hover`) and on keyboard focus (`:focus-visible`), never on pointer-down; a ~500 ms touch long-press shows it for 2 s (and swallows that press's click). Escape closes; one tooltip at a time. The trigger gets `aria-describedby` → `role="tooltip"`. Rendered in the top layer (`popover="manual"`) at fixed coordinates, flipped/clamped to the viewport and never over its trigger. The trigger sits in a `display: contents` wrapper.                                                                                                                                                                                                                                                                                                                        |
| `LockToggle` / `LockToggleProps`, `lockToggleCopy`                    | `locked`, `onChange(locked)`, `label` (constant name, e.g. "Lock head"), `size="md"` (32 px) or `"sm"` (24 px), both 44 px on coarse pointers; `copy?`, `placement?`, `disabled?`. A button with `aria-pressed` and the lock / lock-open icon: green fill when locked, outline when not, with a tooltip "Locked: shuffle leaves it alone" / "Unlocked: fair game for the shuffle". `locked="mixed"` (`aria-pressed="mixed"`, hatched corner) marks a partly locked group; pressing it calls `onChange(true)`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Colour and number helpers                                             | `parseHex`, `hexToRgb`, `rgbToHex`, `rgbToHsv`, `hsvToRgb`, `hexToHsv`, `hsvToHex`, `luminance`, `contrastRatio`, `hueName`, `addRecentColor`; `clamp`, `constrain`, `snapToStep`, `parseNumber`, `formatNumber`, `decimalsOf`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

### Languages (English / Deutsch)

The kit speaks English by default and German on request. Wrap your app (or any subtree) in `LocaleProvider`:

```tsx
import { LocaleProvider } from "@40c3/react";

<LocaleProvider locale="de">
  <App />
</LocaleProvider>;

// single strings over a locale (deep-partial; functions and arrays replace whole)
<LocaleProvider
  locale="de"
  messages={{ shuffle: { label: "Mischen" }, lightbox: { close: "Zu" } }}
>
  <App />
</LocaleProvider>;
```

| Export                                                | Contract                                                                                                                                                                                                                                                                                                                                  |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LocaleProvider` / `LocaleProviderProps`              | `locale?: "en" \| "de"` (omitted = the surrounding provider's, else `"en"`), `messages?: DeepPartial<C40Messages>` laid over it, `children`. Nested providers inherit. Priority: component props (`label`, `alt`, `copy`, `selectLabel`, `announcement`) > `messages` > `locale`. Without any provider everything is English, as before.  |
| `en`, `de`, `c40Messages`, `C40Messages`, `C40Locale` | The two dictionaries (`c40Messages = { en, de }`) and their shape: one group per component — `control`, `numberField`, `colorPicker`, `xyPad`, `lockToggle`, `shuffle`, `lightbox` (chrome, tool names, `:help` rows, status-line messages), `stepper`, `crowd`. Strings that contain a value are functions, e.g. `control.reset(label)`. |
| `useCopy(group)`, `useLocale()`                       | Read one group in the current locale (`useCopy("lightbox").close`) / the current locale, for your own components next to the kit's.                                                                                                                                                                                                       |
| `mergeMessages(base, patch)`, `DeepPartial<T>`        | The merge `LocaleProvider` uses: plain objects merge recursively; functions, arrays and strings replace.                                                                                                                                                                                                                                  |

German copy uses the informal _du_, keeps technical terms Germans keep (SVG, PNG, GIF, Hex, Pinch, yank) and calls the shuffle **Würfeln**. The per-module constants `controlCopy`, `numberFieldCopy`, `colorPickerCopy`, `xyPadCopy`, `shuffleCopy`, `lockToggleCopy` and `lightboxCopy` still exist: they are the English groups (`en.control`, …). `ColorPicker` and `LockToggle` also take a per-instance `copy`.

The site uses the same provider with its own `site/i18n.ts` (shell, kit and desktop pages): language from `?lang=` > localStorage `c40-lang` > `navigator.language` > English, a DE/EN switch in the header, `hreflang` alternates in `index.html` and the sitemap, and `c40.lang("de")` in the console.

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

The code is [MIT](LICENSE). Everything below keeps its own terms.

The real [PDF v1.4](design-assets/Styleguide.pdf), exact hashes, source and licence context, physical-versus-printed page references and the runtime mapping are documented in [design-assets/README.md](design-assets/README.md). The repo tracks **all 177 archive SVGs**: 100 finished assets and banner variants, plus the 77 Citizen Creator parts that the `Citizen` component and the generator compose. Both JPG references are tracked; `inventory.json` lists 182 upstream files. The PDF, palettes and print references are never shipped to browsers.

Official design assets are provided in the guide's CC0 context. Fonts are **not CC0**: keep the included [Hack](skills/40c3-design/assets/fonts/Hack-License.txt) and [Jersey 10](skills/40c3-design/assets/fonts/jersey-10_License.txt) terms. The 35 offline Lucide/Iconify glyphs carry separate [ISC and Feather MIT notices](licenses/lucide.txt); [glyph provenance](licenses/README.md) keeps them apart from the official Icons_Deco. The generator's GIF encoder is [gifenc](https://github.com/mattdesl/gifenc) (MIT, site only — not part of the package). Don't imply CCC endorsement, and don't relabel third-party fonts or profile content as CC0.

Built by a citizen of the [Computerfreunde Barmbek](https://computerfreunde-barmbek.de/). Say hi when you see us at Congress — and bring your own model to break.

Exact tested commands, outcomes and screenshots from the M2 review are in [docs/M2-VERIFICATION.md](docs/M2-VERIFICATION.md). Development and test downloads are separate from the runtime, which never leaves your host.
