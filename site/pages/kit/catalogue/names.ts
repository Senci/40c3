// The catalogue's table of contents: every public component and hook of
// `@40c3/react`, by category, in display order. Plain data (no imports) so the
// unit test can hold it against the barrel and Playwright can read it as is.

export const categories = [
  "actions",
  "inputs",
  "display",
  "navigation",
  "citizens",
  "motion",
  "hooks",
] as const;
export type CategoryId = (typeof categories)[number];

export const catalogueNames = {
  actions: ["Button", "IconButton", "LockToggle", "CornerLink"],
  inputs: [
    "FormControl",
    "Toggle",
    "Slider",
    "NumberField",
    "SegmentedControl",
    "ChipGroup",
    "Stepper",
    "Swatches",
    "ColorPicker",
    "XYPad",
    "OptionGrid",
  ],
  display: ["Badge", "Panel", "Icon", "Kbd", "Artwork", "Banner", "Pattern"],
  navigation: ["Tabs", "Toolbar", "Tooltip", "Lightbox", "ZoomPan"],
  citizens: ["Citizen", "ShuffleCitizen", "CitizenCrowd"],
  motion: [
    "Blinkenlights",
    "CircuitPulse",
    "Chaospost",
    "TypeLine",
    "Sparkles",
  ],
  hooks: [
    "useHistory",
    "useShuffle",
    "useLightbox",
    "useLoop",
    "useReducedMotion",
    "LocaleProvider",
    "useCopy",
    "useLocale",
  ],
} as const satisfies Record<CategoryId, readonly string[]>;

export type CatalogueName = (typeof catalogueNames)[CategoryId][number];

/** Every name, in display order. */
export const allNames: readonly CatalogueName[] = categories.flatMap(
  (id) => catalogueNames[id],
);
