import { hueName } from "../lib/color";

/** Tool actions of the Lightbox top bar (keys of `C40Messages["lightbox"]["actions"]`). */
export type LightboxAction =
  | "prev"
  | "next"
  | "out"
  | "in"
  | "fit"
  | "rotate"
  | "yank"
  | "yank-link"
  | "download"
  | "open"
  | "fullscreen"
  | "help";

/**
 * Every built-in user-facing string of the kit, one group per component. Strings that
 * contain a value are functions. Swap the whole set with `<LocaleProvider locale>` or
 * single strings with `<LocaleProvider messages>`; component props (`label`, `alt`,
 * `copy`) still win over both.
 */
export type C40Messages = {
  /** Reset button of every value control (Slider, NumberField, XYPad, …). */
  control: {
    reset: (label: string) => string;
  };
  numberField: {
    decrease: (label: string) => string;
    increase: (label: string) => string;
    between: (min: number, max: number) => string;
    atLeast: (min: number) => string;
    atMost: (max: number) => string;
    /** `range` is one of the three above, or "" without bounds. */
    invalid: (range: string) => string;
  };
  colorPicker: {
    none: string;
    noneReadout: string;
    recent: string;
    recentSwatch: (hex: string) => string;
    custom: string;
    editor: (label: string) => string;
    area: string;
    saturation: string;
    brightness: string;
    hue: string;
    hueText: (h: number) => string;
    hex: string;
    hexError: string;
    dropper: string;
    copyHex: string;
    copied: string;
    versus: string;
    lowContrast: string;
  };
  xyPad: {
    hint: string;
  };
  lockToggle: {
    locked: string;
    unlocked: string;
    mixed: string;
  };
  /** `ShuffleCitizen` button/alt and the `useShuffle` live-region text. */
  shuffle: {
    label: string;
    alt: string;
    announcement: string;
  };
  lightbox: {
    label: string;
    tools: string;
    more: string;
    close: string;
    closeTitle: string;
    shortcuts: string;
    /** Tool button names by action. */
    actions: Record<LightboxAction, string>;
    /** `:help` rows: keys (separated by two spaces) and what they do. */
    keys: [string, string][];
    helpTitle: string;
    command: string;
    /** Status-line hint while no message is shown. */
    hint: string;
    yankedImage: (name: string) => string;
    yankedLink: (url: string) => string;
    clipboardImageError: string;
    clipboardError: string;
    written: (name: string) => string;
    fullscreenError: string;
    notCommand: (cmd: string) => string;
  };
  /** The ‹ › buttons of `Stepper`. */
  stepper: {
    previous: (label: string) => string;
    next: (label: string) => string;
  };
  /** `CitizenCrowd` group name and per-citizen button name (n starts at 1). */
  crowd: {
    label: string;
    select: (n: number) => string;
  };
};

/** The built-in English strings (the default without a `LocaleProvider`). */
export const en: C40Messages = {
  control: {
    reset: (label) => `Reset ${label}`,
  },
  numberField: {
    decrease: (label) => `Decrease ${label}`,
    increase: (label) => `Increase ${label}`,
    between: (min, max) => `between ${min} and ${max}`,
    atLeast: (min) => `of at least ${min}`,
    atMost: (max) => `of at most ${max}`,
    invalid: (range) => `Enter a number ${range}`.trim(),
  },
  colorPicker: {
    none: "None",
    noneReadout: "none",
    recent: "Recent",
    recentSwatch: (hex) => `Recent ${hex}`,
    custom: "Custom colour",
    editor: (label) => `${label}: custom colour`,
    area: "Saturation and brightness",
    saturation: "Saturation",
    brightness: "Brightness",
    hue: "Hue",
    hueText: (h) => `${h}° ${hueName(h)}`,
    hex: "Hex",
    hexError: "Use 3 or 6 hex digits, e.g. #75b54b",
    dropper: "Pick colour from screen",
    copyHex: "Copy hex",
    copied: "Copied",
    versus: "vs",
    lowContrast: "low contrast",
  },
  xyPad: {
    hint: "Arrow keys move, Shift moves faster",
  },
  lockToggle: {
    locked: "Locked: shuffle leaves it alone",
    unlocked: "Unlocked: fair game for the shuffle",
    mixed: "Partly locked: press to lock all of it",
  },
  shuffle: {
    label: "Shuffle",
    alt: "Random citizen",
    announcement: "New citizen",
  },
  lightbox: {
    label: "Image viewer",
    tools: "Image tools",
    more: "More tools",
    close: "Close viewer",
    closeTitle: "Close (q)",
    shortcuts: "Keyboard shortcuts",
    actions: {
      prev: "Previous image",
      next: "Next image",
      out: "Zoom out",
      in: "Zoom in",
      fit: "Fit to screen",
      rotate: "Rotate",
      yank: "Copy image",
      "yank-link": "Copy link",
      download: "Download",
      open: "Open original",
      fullscreen: "Fullscreen",
      help: "Keyboard shortcuts",
    },
    keys: [
      ["j  n  ]  /  k  p  [", "next / previous image"],
      ["l  /  h", "jump 10 images forward / back (stops at the ends)"],
      [
        "←  ↓  ↑  →  /  H  J  K  L",
        "pan a zoomed image (← → change image when fitted)",
      ],
      ["gg  /  G", "first / last image"],
      ["+  =  /  -", "zoom in / out (wheel, pinch, double-click too)"],
      ["0  /  1", "fit / actual pixels"],
      ["r  /  R", "rotate clockwise / back"],
      ["y  /  Y", "yank image / yank link"],
      ["d  /  o", "download / open original"],
      ["f", "fullscreen"],
      ["3j  2l  5+  …", "counts repeat a motion"],
      [":", "command line — :q  :w  :y  :42  :zoom 200  :fit  :help"],
      ["?", "this help"],
      ["q  Esc", "close"],
    ],
    helpTitle: ":help viewer",
    command: "Command",
    hint: "j/k next/prev · h/l ±10 · HJKL pan · ? help",
    yankedImage: (name) => `yanked image ${name}`,
    yankedLink: (url) => `yanked ${url}`,
    clipboardImageError: "E: clipboard unavailable — use d to download",
    clipboardError: "E: clipboard unavailable",
    written: (name) => `"${name}" written`,
    fullscreenError: "E: fullscreen unavailable",
    notCommand: (cmd) => `E492: Not an editor command: ${cmd}`,
  },
  stepper: {
    previous: (label) => `Previous ${label}`,
    next: (label) => `Next ${label}`,
  },
  crowd: {
    label: "Citizen crowd",
    select: (n) => `Edit citizen ${n} in generator`,
  },
};
