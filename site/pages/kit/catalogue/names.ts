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

/**
 * The rest of the barrel: exports without UI (plain functions and data), listed
 * by name at the end of the catalogue. The unit test checks that these plus the
 * names above are exactly the runtime exports of `src/index.tsx`.
 */
export const helperNames = {
  functions: [
    "composeCitizen",
    "citizenSources",
    "loadCitizenSources",
    "citizenDataUrl",
    "randomCitizen",
    "shuffleCitizen",
    "citizenOptions",
    "partLabel",
    "isIdentity",
    "citizenPaintOrder",
    "citizenItemLayer",
    "citizenTintTarget",
    "citizenColorRolesOf",
    "loopAttrs",
    "loopData",
    "blinkenPlayer",
    "crowdMembers",
    "sparkField",
    "textColumns",
    "shuffleDelays",
    "seeded",
    "mergeMessages",
    "placeTooltip",
    "clamp",
    "constrain",
    "snapToStep",
    "decimalsOf",
    "formatNumber",
    "parseNumber",
    "contrastRatio",
    "luminance",
    "parseHex",
    "hexToRgb",
    "rgbToHex",
    "hexToHsv",
    "hsvToHex",
    "hsvToRgb",
    "rgbToHsv",
    "hueName",
    "getRecentColors",
    "addRecentColor",
    "pushRecentColor",
    "historyInit",
    "historySet",
    "historyCommit",
    "historyUndo",
    "historyRedo",
    "historyCanUndo",
    "historyCanRedo",
  ],
  constants: [
    "defaultCitizen",
    "palette",
    "artwork",
    "citizenParts",
    "citizenSlots",
    "citizenLayers",
    "citizenColorRoles",
    "citizenPatterns",
    "transformLimits",
    "wornBodyDecos",
    "iconNames",
    "NO_COLOR",
    "motionColors",
    "defaultTypeLines",
    "BLINKEN_CANVAS_THRESHOLD",
    "TYPE_PHASE",
    "c40Messages",
    "en",
    "de",
    "colorPickerCopy",
    "lightboxCopy",
    "lockToggleCopy",
    "numberFieldCopy",
    "shuffleCopy",
  ],
} as const;
