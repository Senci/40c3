// One object per public component and hook of `@40c3/react`. Props come from the
// actual TypeScript types in `src/` (JSDoc wording kept where it exists); purposes
// and a11y notes are translated in ./copy.ts (`entries`).
// Row shorthand: `["label*", "string", "", "…"]` — a trailing `*` marks a required
// prop, `""` means no default, `→ name` is a hook's return field.
import type { ComponentType } from "react";
import type { CatalogueName } from "./names";
import * as P from "./previews";

export type PropRow = {
  name: string;
  type: string;
  default: string;
  description: string;
  required: boolean;
};
/** A kit tab that shows the entry in context, or the Citizen generator page. */
export type DeepDive =
  "inputs" | "motion" | "citizens" | "graphics" | "foundations" | "generator";
export type Entry = {
  /** Native attributes the component also accepts (spread onto its root). */
  extends?: string;
  /** Call signature for hooks. */
  signature?: string;
  props: readonly PropRow[];
  usage: string;
  deepDive?: DeepDive;
  /**
   * Mounted preview height in rem, `[phone-width card, wider card]` (measured at
   * 390 and 1440 px, en and de), reserved before the lazy preview mounts so
   * nothing below it moves.
   */
  previewSize: readonly [narrow: number, wide: number];
  Preview: ComponentType;
};

type Row = readonly [name: string, type: string, def: string, desc: string];
const rows = (...list: Row[]): PropRow[] =>
  list.map(([name, type, def, description]) => ({
    name: name.replace(/\*$/, ""),
    required: name.endsWith("*"),
    type,
    default: def,
    description,
  }));
const className: Row = [
  "className",
  "string",
  '""',
  "Extra classes on the root.",
];
const paused: Row = [
  "paused",
  "boolean",
  "false",
  "Stop the loop (it also stops off-screen, in hidden tabs and under reduced motion).",
];
const loopLabel: Row = [
  "label",
  "string",
  "",
  'Accessible name (`role="img"`); without it the loop is `aria-hidden`.',
];
const hideLabel: Row = [
  "hideLabel",
  "boolean",
  "false",
  "Visually hide the label (it is still announced).",
];
const imp = (...names: string[]) =>
  `import { ${names.join(", ")} } from "@40c3/react";\n\n`;

export const entries: Record<CatalogueName, Entry> = {
  /* ---------- Actions ---------- */
  Button: {
    extends: 'ComponentProps<"button">',
    props: rows(
      [
        "variant",
        '"primary" | "outline"',
        '"primary"',
        "Filled accent block or outlined secondary.",
      ],
      [
        "type",
        '"button" | "submit" | "reset"',
        '"button"',
        "Native type; never submits a form by accident.",
      ],
      ["disabled", "boolean", "false", "Native disabled state."],
      className,
    ),
    usage: `${imp("Button")}<Button onClick={join}>Join assembly</Button>\n<Button variant="outline">Later</Button>`,
    previewSize: [8.5, 6.0],
    Preview: P.ButtonPreview,
  },
  IconButton: {
    extends: 'Omit<ButtonProps, "children" | "aria-label">',
    props: rows(
      [
        "label*",
        "string",
        "",
        "Accessible name (`aria-label`); required, the glyph has none.",
      ],
      ["icon*", "IconName", "", "One of the 35 kit glyphs."],
      ["variant", '"primary" | "outline"', '"primary"', "As on `Button`."],
    ),
    usage: `${imp("IconButton")}<IconButton icon="pause" label="Pause feed" variant="outline" onClick={pause} />`,
    previewSize: [5.0, 6.0],
    Preview: P.IconButtonPreview,
  },
  LockToggle: {
    props: rows(
      [
        "locked*",
        'boolean | "mixed"',
        "",
        '`"mixed"` (aria-pressed="mixed") for a partly locked group; pressing it locks all.',
      ],
      [
        "onChange*",
        "(locked: boolean) => void",
        "",
        "Called with the next state.",
      ],
      [
        "label*",
        "string",
        "",
        'Accessible name, constant across states, e.g. "Lock head".',
      ],
      [
        "size",
        '"sm" | "md"',
        '"md"',
        "24 or 32 px (both 44 px on coarse pointers).",
      ],
      [
        "copy",
        "Partial<LockToggleCopy>",
        "locale",
        "Tooltip texts for the states.",
      ],
      ["placement", "TooltipPlacement", '"top"', "Tooltip side."],
      ["disabled", "boolean", "false", "Native disabled state."],
      className,
    ),
    usage: `${imp("LockToggle")}<LockToggle label="Lock head" locked={locked} onChange={setLocked} />`,
    deepDive: "generator",
    previewSize: [4.25, 5.0],
    Preview: P.LockTogglePreview,
  },
  CornerLink: {
    extends: 'Omit<ComponentProps<"a">, "children">',
    props: rows(
      ["href*", "string", "", "Link target."],
      [
        "label*",
        "string",
        "",
        'Accessible name and title, e.g. "Source code on GitHub".',
      ],
      ["icon", "IconName", '"github"', "Glyph on the fold."],
      ["tag", "string", '"SOURCE"', "Short text along the fold."],
      className,
    ),
    usage: `${imp("CornerLink")}<header style={{ position: "relative" }}>\n  <CornerLink href={repo} label="Source code on GitHub" />\n</header>`,
    previewSize: [10.25, 11.0],
    Preview: P.CornerLinkPreview,
  },

  /* ---------- Inputs ---------- */
  FormControl: {
    extends: 'ComponentProps<"input">',
    props: rows(
      ["label*", "string", "", "Visible `<label for>`."],
      ["hint", "string", "", "Help text, linked with `aria-describedby`."],
      [
        "error",
        "string",
        "",
        "Error text; sets `aria-invalid` and is linked too.",
      ],
      ["id", "string", "useId()", "Field id; generated when omitted."],
      className,
    ),
    usage: `${imp("FormControl")}<FormControl label="Call sign" hint="Demo only" error={error} value={value} onChange={(e) => setValue(e.target.value)} />`,
    previewSize: [10.25, 11.25],
    Preview: P.FormControlPreview,
  },
  Toggle: {
    extends: 'Omit<ComponentProps<"input">, "type" | "onChange">',
    props: rows(
      ["label*", "string", "", "Visible label."],
      ["checked*", "boolean", "", "Current state."],
      [
        "onChange*",
        "(checked: boolean) => void",
        "",
        "Called with the next state.",
      ],
      className,
    ),
    usage: `${imp("Toggle")}<Toggle label="Sparkles" checked={on} onChange={setOn} />`,
    deepDive: "citizens",
    previewSize: [5.0, 5.75],
    Preview: P.TogglePreview,
  },
  Slider: {
    extends:
      'Omit<ComponentProps<"input">, "type" | "value" | "defaultValue" | "onChange" | "step" | "min" | "max" | "children">',
    props: rows(
      ["label*", "string", "", "Visible label."],
      ["value*", "number", "", "Current value."],
      [
        "onChange*",
        "(value: number) => void",
        "",
        "Fires live while dragging or on every key step.",
      ],
      [
        "onChangeEnd",
        "(value: number) => void",
        "",
        "Fires on pointer-up and key-up: commit history here.",
      ],
      ["min*", "number", "", "Lower bound."],
      ["max*", "number", "", "Upper bound."],
      ["step", "number", "1", "Step size."],
      [
        "largeStep",
        "number",
        "range / 10",
        "Shift+Arrow and PageUp/PageDown, on the step grid.",
      ],
      [
        "defaultValue",
        "number",
        "",
        "Reset target: shows the reset button and enables label double-click.",
      ],
      [
        "ticks",
        "readonly number[]",
        "",
        "Visual detents, e.g. `[-90, 0, 90]`; the slider snaps to them while dragging.",
      ],
      [
        "snap",
        "number",
        "step * 3",
        "Magnetic distance to ticks while dragging.",
      ],
      [
        "format",
        "(value: number) => string",
        "",
        "Readout and `aria-valuetext`.",
      ],
      ["unit", "string", '""', 'Appended to the default readout, e.g. "°".'],
      hideLabel,
      [
        "track",
        "string",
        "",
        "CSS background for the track (e.g. a hue gradient); replaces the accent fill.",
      ],
      className,
    ),
    usage: `${imp("Slider")}<Slider label="Rotation" min={-180} max={180} unit="°" ticks={[0]}\n  defaultValue={0} value={angle} onChange={setAngle} />`,
    deepDive: "inputs",
    previewSize: [5.75, 6.75],
    Preview: P.SliderPreview,
  },
  NumberField: {
    props: rows(
      ["label*", "string", "", "Visible label; drag it to scrub."],
      ["value*", "number", "", "Current value."],
      [
        "onChange*",
        "(value: number) => void",
        "",
        "Fires on every step, scrub move and committed entry.",
      ],
      [
        "onChangeEnd",
        "(value: number) => void",
        "",
        "Fires on Enter/blur, key-up and the end of a scrub.",
      ],
      ["min", "number", "", "Lower bound (clamped)."],
      ["max", "number", "", "Upper bound (clamped)."],
      ["step", "number", "1", "Arrow step."],
      ["largeStep", "number", "step * 10", "Shift+Arrow and PageUp/PageDown."],
      ["smallStep", "number", "step / 10", "Alt+Arrow."],
      ["defaultValue", "number", "", "Reset target."],
      [
        "unit",
        "string",
        "",
        'Shown inside the box after the number (e.g. "°", "%"); not part of the value.',
      ],
      ["suffix", "string", "", "Alias of `unit`."],
      [
        "scale",
        "number",
        "1",
        "Display multiplier: `scale={100}` shows 0.25 as 25.",
      ],
      [
        "scrub",
        "boolean",
        "true",
        "Drag the label horizontally (mouse/pen) to change the value.",
      ],
      ["scrubPixelsPerStep", "number", "2", "Pixels of drag per step."],
      hideLabel,
      ["disabled", "boolean", "false", "Native disabled state."],
      ["id", "string", "", "Input id."],
      ["name", "string", "", "Form field name."],
      className,
    ),
    usage: `${imp("NumberField")}<NumberField label="Scale" value={scale} onChange={setScale}\n  min={0.2} max={3} step={0.05} scale={100} unit="%" />`,
    deepDive: "inputs",
    previewSize: [4.25, 5.0],
    Preview: P.NumberFieldPreview,
  },
  SegmentedControl: {
    props: rows(
      ["label*", "string", "", "Group name."],
      [
        "options*",
        "readonly SegmentedOption<T>[]",
        "",
        "`{ value, label, icon?, disabled? }`, 2–5 of them.",
      ],
      ["value*", "T extends string", "", "Selected value."],
      ["onChange*", "(value: T) => void", "", "Called with the picked value."],
      ["defaultValue", "T", "", "Reset target."],
      [
        "iconOnly",
        "boolean",
        "false",
        "Visually hide the option labels (still announced, and shown as `title`).",
      ],
      hideLabel,
      ["size", '"sm" | "md"', '"md"', "Segment height."],
      ["name", "string", "useId()", "Radio group name."],
      className,
    ),
    usage: `${imp("SegmentedControl")}<SegmentedControl label="Background" value={mode} onChange={setMode}\n  options={[{ value: "solid", label: "Solid" }, { value: "gradient", label: "Gradient" }]} />`,
    deepDive: "inputs",
    previewSize: [6.75, 7.0],
    Preview: P.SegmentedControlPreview,
  },
  ChipGroup: {
    props: rows(
      ["label*", "string", "", "Group name."],
      ["options*", "readonly StepperOption[]", "", "`{ value, label }` chips."],
      ["value*", "readonly string[]", "", "Pressed chips."],
      [
        "onChange*",
        "(value: string[]) => void",
        "",
        "Called with the new selection.",
      ],
      className,
    ),
    usage: `${imp("ChipGroup")}<ChipGroup label="Tracks" options={tracks} value={picked} onChange={setPicked} />`,
    deepDive: "citizens",
    previewSize: [9.75, 7.5],
    Preview: P.ChipGroupPreview,
  },
  Stepper: {
    props: rows(
      ["label*", "string", "", "Visible label of the select."],
      [
        "options*",
        "readonly StepperOption[]",
        "",
        "`{ value, label }` entries.",
      ],
      ["value*", "string", "", "Selected value."],
      [
        "onChange*",
        "(value: string) => void",
        "",
        "Called from the select and from ‹ / ›.",
      ],
      className,
    ),
    usage: `${imp("Stepper")}<Stepper label="Head" options={heads} value={head} onChange={setHead} />`,
    deepDive: "citizens",
    previewSize: [6.75, 7.5],
    Preview: P.StepperPreview,
  },
  Swatches: {
    props: rows(
      ["label*", "string", "", "Group name."],
      ["value*", "string", "", "Selected hex."],
      ["onChange*", "(hex: string) => void", "", "Called with the picked hex."],
      [
        "colors",
        "readonly SwatchColor[]",
        "palette",
        "`{ id, name, hex }`; the official 14 colours by default.",
      ],
      className,
    ),
    usage: `${imp("Swatches")}<Swatches label="Outline" value={hex} onChange={setHex} />`,
    deepDive: "citizens",
    previewSize: [13.0, 10.75],
    Preview: P.SwatchesPreview,
  },
  ColorPicker: {
    props: rows(
      ["label*", "string", "", "Group name."],
      [
        "value*",
        "string",
        "",
        "`#rrggbb` (`#rgb` and any case are accepted), or `NO_COLOR` with `allowNone`.",
      ],
      [
        "onChange*",
        "(hex: string) => void",
        "",
        "Fires live while dragging in the custom editor.",
      ],
      [
        "onChangeEnd",
        "(hex: string) => void",
        "",
        "Fires once per pick: swatch, end of a drag, hex entry, eyedropper.",
      ],
      [
        "swatches",
        "readonly SwatchColor[]",
        "palette",
        "The official 14-colour palette (0–11, A, B).",
      ],
      ["defaultValue", "string", "", "Reset target."],
      [
        "allowNone",
        "boolean | string",
        "false",
        'Adds a hatched "none" swatch that emits `NO_COLOR`; a string sets its name.',
      ],
      ["custom", "boolean", "true", "Show the custom HSV editor toggle."],
      [
        "defaultOpen",
        "boolean",
        "false",
        "Start with the custom editor expanded.",
      ],
      ["recent", "boolean", "true", "Show the shared recent custom colours."],
      [
        "contrastWith",
        "string",
        "",
        "Shows a contrast ratio against this hex, with a text warning below 3:1.",
      ],
      [
        "contrastLabel",
        "string",
        "",
        'Name for `contrastWith` in the readout, e.g. "Outline".',
      ],
      hideLabel,
      [
        "copy",
        "Partial<ColorPickerCopy>",
        "locale",
        "Override built-in strings (see `colorPickerCopy`).",
      ],
      className,
    ),
    usage: `${imp("ColorPicker")}<ColorPicker label="Main colour" value={hex} onChange={setHex}\n  contrastWith="#031202" contrastLabel="Outline" />`,
    deepDive: "inputs",
    previewSize: [13.25, 14.0],
    Preview: P.ColorPickerPreview,
  },
  XYPad: {
    props: rows(
      ["label*", "string", "", 'Group name, e.g. "Head position".'],
      ["value*", "XY", "", "`{ x, y }`."],
      [
        "onChange*",
        "(value: XY) => void",
        "",
        "Fires live while dragging or on every key step.",
      ],
      [
        "onChangeEnd",
        "(value: XY) => void",
        "",
        "Fires at the end of a drag or key press.",
      ],
      [
        "x*",
        "XYAxis",
        "",
        "`{ min, max, step?, label? }` for the horizontal axis.",
      ],
      [
        "y*",
        "XYAxis",
        "",
        "Same for the vertical axis; positive y is down, as in SVG.",
      ],
      [
        "largeStep",
        "number",
        "10",
        "Shift+Arrow and PageUp/PageDown distance, in steps.",
      ],
      [
        "defaultValue",
        "XY",
        "",
        "Reset target; double-clicking the pad also resets.",
      ],
      [
        "format",
        '(value: number, axis: "x" | "y") => string',
        "",
        "`aria-valuetext` per axis.",
      ],
      [
        "background",
        "ReactNode",
        "",
        "Dimmed content behind the grid, e.g. a mini preview.",
      ],
      ["aspect", "number", "1", "Width / height."],
      ["readout", "boolean", "true", "Show X/Y NumberFields under the pad."],
      hideLabel,
      ["disabled", "boolean", "false", "Disable both axes."],
      className,
    ),
    usage: `${imp("XYPad")}<XYPad label="Head position" value={pos} onChange={setPos}\n  x={{ min: -100, max: 100 }} y={{ min: -100, max: 100 }} defaultValue={{ x: 0, y: 0 }} />`,
    deepDive: "inputs",
    previewSize: [20.75, 21.75],
    Preview: P.XYPadPreview,
  },
  OptionGrid: {
    props: rows(
      ["label*", "string", "", "Group name (`<fieldset>`)."],
      [
        "options*",
        "readonly OptionGridOption[]",
        "",
        "`{ value, label, thumb?, disabled? }`; a string thumb is an image URL.",
      ],
      [
        "multiple",
        "false | true",
        "false",
        "Checkboxes instead of radios. A discriminated union: it switches the types of `value`, `onChange` and `defaultValue` below.",
      ],
      [
        "value*",
        "string  ·  with multiple: readonly string[]",
        "",
        "The selected value, or all checked values.",
      ],
      [
        "onChange*",
        "(value: string) => void  ·  with multiple: (value: string[]) => void",
        "",
        "Called with the new selection.",
      ],
      [
        "defaultValue",
        "string  ·  with multiple: readonly string[]",
        "",
        "Reset target.",
      ],
      ["tile", "number", "72", "Tile size in px (56 on coarse pointers)."],
      [
        "layout",
        '"grid" | "row"',
        '"grid"',
        '`"row"` is one horizontal scroll-snap strip.',
      ],
      hideLabel,
      ["name", "string", "useId()", "Input group name."],
      className,
    ),
    usage: `${imp("OptionGrid")}<OptionGrid label="Head" options={heads} value={head} onChange={setHead} />`,
    deepDive: "inputs",
    previewSize: [20.0, 11.0],
    Preview: P.OptionGridPreview,
  },

  /* ---------- Display ---------- */
  Badge: {
    extends: 'ComponentProps<"span">',
    props: rows(
      [
        "tone",
        '"neutral" | "accent"',
        '"neutral"',
        "Outlined or filled accent.",
      ],
      [
        "live",
        "boolean",
        "false",
        'Announce text changes politely (`role="status"`), e.g. for export progress.',
      ],
      className,
    ),
    usage: `${imp("Badge")}<Badge tone="accent">Live</Badge>`,
    previewSize: [4.0, 4.75],
    Preview: P.BadgePreview,
  },
  Panel: {
    extends: 'ComponentProps<"section">',
    props: rows(
      ["children", "ReactNode", "", "Panel content; give it a heading."],
      className,
    ),
    usage: `${imp("Panel")}<Panel aria-labelledby="bench">\n  <h3 id="bench">Workbench 06</h3>\n</Panel>`,
    previewSize: [9.5, 9.75],
    Preview: P.PanelPreview,
  },
  Icon: {
    props: rows(
      ["name*", "IconName", "", "One of `iconNames` (35 Lucide glyphs)."],
      [
        "label",
        "string",
        "",
        'Makes the glyph `role="img"` with this name; decorative (`aria-hidden`) without.',
      ],
      className,
    ),
    usage: `${imp("Icon")}<Icon name="terminal" />\n<Icon name="check" label="Done" />`,
    deepDive: "foundations",
    previewSize: [29.0, 22.0],
    Preview: P.IconPreview,
  },
  Kbd: {
    extends: 'ComponentProps<"kbd">',
    props: rows(["children", "ReactNode", "", "Key name."], className),
    usage: `${imp("Kbd")}<Kbd>Ctrl</Kbd> + <Kbd>Z</Kbd>`,
    previewSize: [5.75, 6.75],
    Preview: P.KbdPreview,
  },
  Artwork: {
    extends: 'Omit<ComponentProps<"img">, "src" | "alt">',
    props: rows(
      ["asset*", "AssetName", "", "Typed key of one of the 100 official SVGs."],
      ["alt*", "string", "", 'Meaningful text, or `""` for decoration.'],
      ["loading", '"lazy" | "eager"', '"lazy"', "Native image loading."],
      className,
    ),
    usage: `${imp("Artwork")}<Artwork asset="Assets/Citizens/bip.svg" alt="bip" />`,
    deepDive: "graphics",
    previewSize: [8.25, 9.0],
    Preview: P.ArtworkPreview,
  },
  Banner: {
    extends: 'Omit<ArtworkProps, "asset">',
    props: rows(
      [
        "theme",
        '"dark" | "light" | "transparent"',
        '"dark"',
        "Which official announcement banner.",
      ],
      ["alt*", "string", "", "Alt text of the banner."],
    ),
    usage: `${imp("Banner")}<Banner theme="light" alt="40C3 Model Citizens" />`,
    deepDive: "foundations",
    previewSize: [12.0, 16.25],
    Preview: P.BannerPreview,
  },
  Pattern: {
    extends: 'ComponentProps<"div">',
    props: rows(
      [
        "asset",
        "AssetName",
        '"Assets/Patterns/Pattern_Dots.svg"',
        "Decorative (hidden) background artwork.",
      ],
      [
        "children",
        "ReactNode",
        "",
        "Readable content in front of the pattern.",
      ],
      className,
    ),
    usage: `${imp("Pattern")}<Pattern asset="Assets/Patterns/Pattern0.svg">\n  <h2>Question the interface.</h2>\n</Pattern>`,
    previewSize: [10.25, 11.0],
    Preview: P.PatternPreview,
  },

  /* ---------- Navigation & overlays ---------- */
  Tabs: {
    props: rows(
      ["label*", "string", "", "Name of the tab list."],
      ["items*", "readonly TabItem[]", "", "`{ id, label, content }` per tab."],
      ["defaultId", "string", "first item", "Initially selected tab."],
    ),
    usage: `${imp("Tabs")}<Tabs label="Spec sheet" items={[\n  { id: "a", label: "Overview", content: <p>…</p> },\n  { id: "b", label: "Props", content: <p>…</p> },\n]} />`,
    previewSize: [8.5, 9.25],
    Preview: P.TabsPreview,
  },
  Toolbar: {
    extends: 'ComponentProps<"div">',
    props: rows(
      ["label*", "string", "", "Accessible name of the toolbar."],
      [
        "children",
        "ReactNode",
        "",
        "Buttons. One tab stop: arrows, Home and End move between them (roving `tabindex`).",
      ],
      className,
    ),
    usage: `${imp("Toolbar", "IconButton")}<Toolbar label="Zoom">\n  <IconButton icon="zoom-in" label="Zoom in" />\n  <IconButton icon="zoom-out" label="Zoom out" />\n</Toolbar>`,
    deepDive: "citizens",
    previewSize: [5.0, 5.75],
    Preview: P.ToolbarPreview,
  },
  Tooltip: {
    props: rows(
      [
        "content*",
        "ReactNode",
        "",
        "Short supplementary text; `<Kbd>` hints are fine, interactive content is not.",
      ],
      [
        "children*",
        "ReactElement",
        "",
        "One element that accepts DOM props (a button, link or input).",
      ],
      [
        "placement",
        '"top" | "bottom" | "left" | "right"',
        '"top"',
        "Preferred side; flips when it does not fit.",
      ],
      ["delay", "number", "400", "Hover / focus delay in ms."],
      className,
    ),
    usage: `${imp("Tooltip", "IconButton")}<Tooltip content="Undo (Ctrl+Z)">\n  <IconButton icon="undo-2" label="Undo" onClick={undo} />\n</Tooltip>`,
    previewSize: [5.0, 6.0],
    Preview: P.TooltipPreview,
  },
  Lightbox: {
    props: rows(
      [
        "items*",
        "readonly LightboxItem[]",
        "",
        "`{ src, alt, title?, caption?, href? }`; `href` is the original for download and copy-link.",
      ],
      [
        "index*",
        "number | null",
        "",
        "Index of the open item, or `null` when closed.",
      ],
      [
        "onIndexChange*",
        "(index: number | null) => void",
        "",
        "Navigation and close.",
      ],
      ["label", "string", '"Image viewer"', "Dialog name (from the locale)."],
    ),
    usage: `${imp("Lightbox", "useLightbox")}const viewer = useLightbox(items.length);\n<button {...viewer.trigger(0)}>Open</button>\n<Lightbox items={items} index={viewer.index} onIndexChange={viewer.onIndexChange} />`,
    deepDive: "citizens",
    previewSize: [5.0, 6.0],
    Preview: P.LightboxPreview,
  },
  ZoomPan: {
    props: rows(
      ["src*", "string", "", "Image URL."],
      ["alt*", "string", "", "Alt text."],
      [
        "ref",
        "Ref<ZoomPanHandle>",
        "",
        "`zoomBy`, `zoomTo`, `panBy`, `rotateBy`, `fit`, `view`.",
      ],
      [
        "onViewChange",
        "(view: ZoomPanView) => void",
        "",
        "`{ scale, x, y, rotation, pixelRatio }` after every move.",
      ],
      ["minScale", "number", "0.25", "Smallest zoom (1 = fitted)."],
      ["maxScale", "number", "16", "Largest zoom."],
      [
        "onSwipe",
        '(direction: "left" | "right" | "down") => void',
        "",
        "Touch/pen swipe on a fitted image.",
      ],
      [
        "onBackgroundTap",
        "() => void",
        "",
        "A tap or click without movement around the image.",
      ],
      className,
    ),
    usage: `import { useRef } from "react";\nimport { IconButton, ZoomPan, type ZoomPanHandle } from "@40c3/react";\n\nconst view = useRef<ZoomPanHandle>(null);\n<ZoomPan ref={view} src={url} alt="Poster" maxScale={8} />\n<IconButton icon="zoom-in" label="Zoom in" onClick={() => view.current?.zoomBy(1.5)} />`,
    deepDive: "citizens",
    previewSize: [19.5, 18.25],
    Preview: P.ZoomPanPreview,
  },

  /* ---------- Citizens ---------- */
  Citizen: {
    extends: 'Omit<ComponentProps<"img">, "src" | "alt">',
    props: rows(
      [
        "spec*",
        "CitizenSpec",
        "",
        "Parts, colours, transforms and scene (see `defaultCitizen`).",
      ],
      ["alt*", "string", "", "Alt text of the composed image."],
      [
        "animate",
        "boolean",
        "false",
        "Loops head bob, blink, heartbeat and sparkles; still under reduced motion.",
      ],
      [
        "round",
        "boolean",
        "false",
        "Clip to a circle, the way profile pictures are shown.",
      ],
      [
        "sources",
        "Readonly<Record<string, string>>",
        "",
        "Pre-loaded SVG sources (skips loading); keys from `citizenSources(spec)`.",
      ],
      [
        "loading",
        '"lazy" | "eager"',
        '"lazy"',
        "Parts load once the image nears the viewport.",
      ],
      className,
    ),
    usage: `${imp("Citizen", "defaultCitizen")}<Citizen spec={{ ...defaultCitizen, main: "#eb5d9d" }} alt="My citizen" round />`,
    deepDive: "citizens",
    previewSize: [10.25, 11.0],
    Preview: P.CitizenPreview,
  },
  ShuffleCitizen: {
    props: rows(
      [
        "initial",
        "CitizenSpec",
        "shuffleCitizen()",
        "Start from this citizen; omitted = a fresh one on every mount.",
      ],
      [
        "onChange",
        "(spec: CitizenSpec) => void",
        "",
        "Called with the starting citizen and every settled shuffle.",
      ],
      ["size", "number", "240", "Rendered size in CSS px."],
      ["label", "string", '"Shuffle"', "Button text (from the locale)."],
      [
        "alt",
        "string",
        '"Random citizen"',
        "Image alt text (from the locale).",
      ],
      ["round", "boolean", "false", "Round crop."],
      [
        "animate",
        "boolean",
        "false",
        "Idle animation (bob, blink, …) between shuffles.",
      ],
      [
        "shuffle",
        "ShuffleOptions",
        "",
        "Reel length and random source, see `useShuffle`.",
      ],
      [
        "actions",
        "(spec: CitizenSpec) => ReactNode",
        "",
        "Extra buttons in the Shuffle row, given the settled citizen.",
      ],
      className,
    ),
    usage: `${imp("ShuffleCitizen")}<ShuffleCitizen size={160} round onChange={setSpec} />`,
    deepDive: "inputs",
    previewSize: [15.25, 16.0],
    Preview: P.ShuffleCitizenPreview,
  },
  CitizenCrowd: {
    props: rows(
      ["count", "number", "20", "Distinct citizens in one lap."],
      [
        "size",
        "number",
        "96",
        "Base citizen size in px (each varies 80–118 %).",
      ],
      ["speed", "number", "36", "Marching speed in px per second."],
      [
        "seed",
        "number",
        "40",
        "Seed for specs, heights and who hops or sways.",
      ],
      [
        "citizens",
        "readonly CitizenSpec[]",
        "",
        "Bring your own citizens instead of generated ones.",
      ],
      [
        "reverse",
        "boolean",
        "false",
        "March to the right instead of the left.",
      ],
      paused,
      [
        "label",
        "string",
        "",
        "Accessible description; without it (and without `onSelect`) the crowd is decorative.",
      ],
      [
        "onSelect",
        "(spec: CitizenSpec) => void",
        "",
        "Makes every citizen a button in one tab stop (arrow keys move); hover or focus pauses the band.",
      ],
      [
        "selectLabel",
        "(spec: CitizenSpec, index: number) => string",
        '"Edit citizen N in generator"',
        "Accessible name and tooltip per citizen.",
      ],
      className,
    ),
    usage: `${imp("CitizenCrowd")}<CitizenCrowd count={12} size={72} label="Citizens marching past" />`,
    deepDive: "motion",
    previewSize: [7.0, 7.75],
    Preview: P.CitizenCrowdPreview,
  },

  /* ---------- Motion ---------- */
  Blinkenlights: {
    props: rows(
      [
        "pattern",
        '"text" | "life" | "heart" | "twinkle"',
        '"text"',
        "What the matrix plays.",
      ],
      [
        "text",
        "string",
        '"40C3"',
        'Scrolling text for `pattern="text"` (A–Z, 0–9, `!-.♥` and space).',
      ],
      ["cols", "number", "32", "Columns."],
      ["rows", "number", "9", "Rows."],
      ["cell", "number", "10", "LED pitch in px."],
      [
        "color",
        "string",
        '"#75b54b"',
        "LED colour (hex, so the canvas renderer can use it).",
      ],
      ["fps", "number", "8", "Frames per second."],
      ["seed", "number", "40", "Seed for `life` and `twinkle`."],
      paused,
      loopLabel,
      className,
    ),
    usage: `${imp("Blinkenlights")}<Blinkenlights pattern="heart" cols={16} rows={9} label="Beating Blinkenheart" />`,
    deepDive: "motion",
    previewSize: [12.75, 13.0],
    Preview: P.BlinkenlightsPreview,
  },
  CircuitPulse: {
    props: rows(
      [
        "pattern",
        "0 | 1 | 2 | 3",
        "0",
        "Which official circuit pattern carries the pulses.",
      ],
      [
        "height",
        "number",
        "120",
        "Strip height in px; the pattern tiles horizontally.",
      ],
      [
        "colors",
        "readonly string[]",
        "primary, teal, amber",
        "Up to three pulse colours.",
      ],
      [
        "duration",
        "number",
        "6",
        "Seconds for a packet to cross one tile width.",
      ],
      ["wire", "string", "theme line", "Colour of the idle wires."],
      paused,
      loopLabel,
      className,
    ),
    usage: `${imp("CircuitPulse")}<CircuitPulse pattern={2} height={80} />`,
    deepDive: "motion",
    previewSize: [6.75, 7.5],
    Preview: P.CircuitPulsePreview,
  },
  Chaospost: {
    props: rows(
      ["from", "string", '"TX"', "Sending station name."],
      ["to", "string", '"RX"', "Receiving station name."],
      ["size", "number", "36", "Capsule height in px."],
      ["duration", "number", "4.5", "Seconds for one send + pause cycle."],
      paused,
      loopLabel,
      className,
    ),
    usage: `${imp("Chaospost")}<Chaospost from="CCH" to="HH" />`,
    deepDive: "motion",
    previewSize: [5.25, 6.25],
    Preview: P.ChaospostPreview,
  },
  TypeLine: {
    props: rows(
      [
        "lines",
        "readonly string[]",
        "defaultTypeLines",
        "Lines to type, hold and erase in turn.",
      ],
      ["prompt", "string", '"$"', "Shell prompt before every line."],
      ["charMs", "number", "70", "Milliseconds per typed character."],
      [
        "background",
        "string",
        "theme background",
        "Behind the text (the eraser is painted in it).",
      ],
      paused,
      [
        "label",
        "string",
        "all lines",
        "Screen-reader text, so the content is never lost.",
      ],
      className,
    ),
    usage: `${imp("TypeLine")}<TypeLine lines={["make congress", "mate --cold"]} />`,
    deepDive: "motion",
    previewSize: [5.25, 6.0],
    Preview: P.TypeLinePreview,
  },
  Sparkles: {
    props: rows(
      ["count", "number", "18", "Number of sparks."],
      [
        "colors",
        "readonly string[]",
        "palette tokens",
        "Spark colours, picked per spark.",
      ],
      [
        "size",
        "number",
        "28",
        "Largest spark in px (the smallest is a third).",
      ],
      ["duration", "number", "2.4", "Seconds for one twinkle."],
      ["height", "number", "160", "Height in px; ignored with `overlay`."],
      [
        "overlay",
        "boolean",
        "false",
        "Cover the positioned parent as a non-interactive layer.",
      ],
      ["seed", "number", "40", "Layout seed."],
      paused,
      loopLabel,
      className,
    ),
    usage: `${imp("Sparkles")}<div style={{ position: "relative" }}>\n  <Sparkles overlay count={12} />\n  …\n</div>`,
    deepDive: "motion",
    previewSize: [8.25, 9.0],
    Preview: P.SparklesPreview,
  },

  /* ---------- Hooks & i18n ---------- */
  useHistory: {
    signature:
      "useHistory<T>(initial: T | (() => T), options?: HistoryOptions<T>): UseHistory<T>",
    props: rows(
      [
        "initial*",
        "T | (() => T)",
        "",
        "Starting value, or a lazy initializer that returns it; `T` itself must not be a function.",
      ],
      ["options.limit", "number", "100", "Maximum undo entries."],
      [
        "options.equals",
        "(a: T, b: T) => boolean",
        "Object.is",
        "Equal states are never pushed.",
      ],
      ["→ value", "T", "", "The present value."],
      [
        "→ set",
        '(next: T | ((prev: T) => T), mode?: "push" | "replace") => void',
        '"push"',
        '`"replace"` updates live until `commit()`.',
      ],
      [
        "→ commit",
        "() => void",
        "",
        'Turn the in-flight `"replace"` run into one entry.',
      ],
      ["→ undo / redo", "() => void", "", "Step through history."],
      ["→ canUndo / canRedo", "boolean", "", "For disabling the buttons."],
      [
        "→ reset",
        "(to: T) => void",
        "",
        "Jump to `to` and clear past and future.",
      ],
    ),
    usage: `${imp("useHistory", "Slider")}const h = useHistory(0);\n<Slider label="Angle" min={0} max={360} value={h.value}\n  onChange={(v) => h.set(v, "replace")} onChangeEnd={h.commit} />`,
    deepDive: "inputs",
    previewSize: [7.0, 8.0],
    Preview: P.UseHistoryPreview,
  },
  useShuffle: {
    signature:
      "useShuffle(onSettle: (spec: CitizenSpec) => void, options?: ShuffleOptions): UseShuffle",
    props: rows(
      [
        "onSettle*",
        "(spec: CitizenSpec) => void",
        "",
        "Called with the final frame of a run.",
      ],
      [
        "options.frames",
        "number",
        "12",
        "Specs shown per run; the last one is the result.",
      ],
      [
        "options.transform",
        "(spec: CitizenSpec, index: number) => CitizenSpec",
        "",
        "Maps every frame, e.g. to keep locked parts.",
      ],
      [
        "options.random",
        "() => number",
        "Math.random",
        "Random source (seed it for reproducible reels).",
      ],
      [
        "options.announcement",
        "string",
        "locale",
        "Live-region text once a run settles.",
      ],
      [
        "→ shuffle",
        "(run?: ShuffleRunOptions) => void",
        "",
        "Start or restart a run.",
      ],
      ["→ cancel", "() => void", "", "Stop a run without settling."],
      [
        "→ spec",
        "CitizenSpec | null",
        "",
        "The reel frame to show instead of your own spec; `null` when idle.",
      ],
      [
        "→ frame",
        "number",
        "",
        "Increments on every swap: retrigger a glitch on it.",
      ],
      [
        "→ sources",
        "Readonly<Record<string, string>> | null",
        "",
        "Preloaded part sources for every reel spec; pass them to `Citizen` to avoid flicker.",
      ],
      [
        "→ urls / index",
        "readonly string[] | null, number",
        "",
        "Composed frames: stack `urls` and show `urls[index]`.",
      ],
      [
        "→ phase",
        '"idle" | "loading" | "spin" | "settle"',
        "",
        "Where the run is.",
      ],
      ["→ announcement", "string", "", "Text for a polite live region."],
      [
        "→ reduced",
        "boolean",
        "",
        "The run honours reduced motion (one crossfaded frame).",
      ],
    ),
    usage: `${imp("useShuffle", "Citizen")}const reel = useShuffle(setSpec, { frames: 6 });\n<Citizen spec={reel.spec ?? spec} alt="Citizen"\n  {...(reel.sources ? { sources: reel.sources } : {})} />\n<button onClick={() => reel.shuffle()}>Shuffle</button>`,
    deepDive: "generator",
    previewSize: [10.25, 11.0],
    Preview: P.UseShufflePreview,
  },
  useLightbox: {
    signature: "useLightbox(count: number)",
    props: rows(
      [
        "count*",
        "number",
        "",
        "Number of items; triggers beyond it do nothing.",
      ],
      ["→ index", "number | null", "", "Pass to `Lightbox`."],
      [
        "→ onIndexChange",
        "(index: number | null) => void",
        "",
        "Pass to `Lightbox`.",
      ],
      [
        "→ trigger",
        "(i: number) => ButtonProps",
        "",
        '`type`, `aria-haspopup="dialog"` and `onClick` for thumbnail i.',
      ],
    ),
    usage: `${imp("useLightbox", "Lightbox")}const viewer = useLightbox(items.length);\n{items.map((item, i) => <button key={i} {...viewer.trigger(i)}>…</button>)}`,
    deepDive: "graphics",
    previewSize: [6.25, 7.0],
    Preview: P.UseLightboxPreview,
  },
  useLoop: {
    signature:
      "useLoop(ref: RefObject<Element | null>, paused?: boolean): LoopState",
    props: rows(
      [
        "ref*",
        "RefObject<Element | null>",
        "",
        "The loop's root element (watched with IntersectionObserver).",
      ],
      ["paused", "boolean", "false", "Your own pause switch."],
      [
        "→ playing",
        "boolean",
        "",
        "Not paused, on screen, tab visible, motion allowed.",
      ],
      [
        "→ reduced",
        "boolean",
        "",
        "`prefers-reduced-motion: reduce`: render one static frame.",
      ],
    ),
    usage: `import { useRef } from "react";\n${imp("useLoop", "loopAttrs")}const ref = useRef<HTMLDivElement>(null);\nconst state = useLoop(ref, paused);\n<div ref={ref} {...loopAttrs(state, "Radar sweep")} />`,
    previewSize: [11.75, 12.5],
    Preview: P.UseLoopPreview,
  },
  useReducedMotion: {
    signature: "useReducedMotion(): boolean",
    props: rows([
      "→ (result)",
      "boolean",
      "false on the server",
      "True when the OS asks for reduced motion; updates live.",
    ]),
    usage: `${imp("useReducedMotion")}const still = useReducedMotion();`,
    previewSize: [3.5, 4.25],
    Preview: P.UseReducedMotionPreview,
  },
  LocaleProvider: {
    props: rows(
      ["locale", '"en" | "de"', 'parent, else "en"', "Built-in dictionary."],
      [
        "messages",
        "DeepPartial<C40Messages>",
        "",
        "Single strings over the locale's dictionary.",
      ],
      ["children", "ReactNode", "", "Every kit component below follows it."],
    ),
    usage: `${imp("LocaleProvider")}<LocaleProvider locale="de" messages={{ shuffle: { label: "Neu würfeln" } }}>\n  <App />\n</LocaleProvider>`,
    previewSize: [5.5, 6.25],
    Preview: P.LocaleProviderPreview,
  },
  useCopy: {
    signature: "useCopy<K extends keyof C40Messages>(key: K): C40Messages[K]",
    props: rows(
      [
        "key*",
        "keyof C40Messages",
        "",
        '`"control"`, `"lightbox"`, `"shuffle"`, `"colorPicker"`, …',
      ],
      [
        "→ (result)",
        "C40Messages[K]",
        "",
        "That group's strings in the current locale.",
      ],
    ),
    usage: `${imp("useCopy")}const { close } = useCopy("lightbox");`,
    previewSize: [4.5, 4.25],
    Preview: P.UseCopyPreview,
  },
  useLocale: {
    signature: "useLocale(): C40Locale",
    props: rows([
      "→ (result)",
      '"en" | "de"',
      '"en"',
      "The current kit locale.",
    ]),
    usage: `${imp("useLocale")}const locale = useLocale();`,
    previewSize: [3.5, 4.25],
    Preview: P.UseLocalePreview,
  },
};
