// Extra search words per entry: synonyms from other kits and the platform
// (dialog, checkbox, dropdown…), German words that the English API text lacks,
// and the helpers each entry uses. Not shown anywhere; only searched.
import type { CatalogueName } from "./names";

export const keywords: Record<CatalogueName, string> = {
  Button: "button action submit click cta Knopf Schaltfläche Aktion",
  IconButton: "icon button glyph toolbar Symbol Knopf",
  LockToggle:
    "lock unlock pin keep toggle aria-pressed pressed Schloss sperren behalten",
  CornerLink: "corner fork github link source Ecke Quelltext",
  FormControl:
    "input text field textbox form label hint error validation Eingabefeld Textfeld Formular Fehler",
  Toggle: "switch checkbox on off setting boolean Schalter Kontrollkästchen",
  Slider:
    "range slider knob fader Schieberegler Regler Schieber Bereich angle rotation",
  NumberField:
    "number numeric spinbutton stepper input scrub Zahl Zahlenfeld Eingabe",
  SegmentedControl:
    "segmented radio radiogroup buttons choice exclusive Optionsfeld Auswahl",
  ChipGroup: "chips tags multi select filter aria-pressed Mehrfachauswahl",
  Stepper:
    "dropdown select combobox previous next carousel Auswahlliste Auswahl",
  Swatches:
    "swatch palette color radio Farbe Farben Farbfeld Palette NO_COLOR palette",
  ColorPicker:
    "color picker hex hsv eyedropper pipette contrast Farbe Farbwähler Pipette Kontrast NO_COLOR contrastRatio colorPickerCopy hexToHsv hsvToHex",
  XYPad: "xy pad 2d position joystick drag coordinates Position Koordinaten",
  OptionGrid:
    "tiles thumbnails radio checkbox picker grid Kacheln Vorschaubilder Auswahl",
  Badge: "badge tag label pill status count chip Etikett Abzeichen",
  Panel: "panel card section box container frame Karte Rahmen Abschnitt",
  Icon: "icon glyph svg lucide symbol iconNames Symbol Piktogramm",
  Kbd: "keyboard key shortcut hotkey keycap Taste Tastatur Tastenkürzel",
  Artwork: "image picture svg graphic illustration artwork asset Bild Grafik",
  Banner: "banner header hero image logo Bild Kopfbild",
  Pattern: "pattern background texture decoration Muster Hintergrund",
  Tabs: "tabs tablist tabpanel sections Reiter Registerkarten",
  Toolbar:
    "toolbar buttons roving tabindex keyboard arrows Werkzeugleiste Werkzeuge",
  Tooltip: "tooltip hint popover title hover help Hinweis Kurzinfo",
  Lightbox:
    "dialog modal overlay viewer gallery image zoom fullscreen popup Bildbetrachter Galerie Vollbild lightboxCopy",
  ZoomPan: "zoom pan pinch image viewer viewport scale Zoomen Verschieben",
  Citizen:
    "avatar character profile picture person defaultCitizen composeCitizen citizenSources Figur Profilbild",
  ShuffleCitizen:
    "random shuffle dice reel slot machine randomize Zufall würfeln Würfel shuffleCitizen",
  CitizenCrowd: "crowd march parade marquee band Menge Parade",
  Blinkenlights:
    "led matrix pixel animation game of life heart Lauftext Animation",
  CircuitPulse: "circuit board data wire animation Platine Animation",
  Chaospost: "tube mail pneumatic animation Rohrpost Animation",
  TypeLine: "terminal typing typewriter shell prompt animation Schreibmaschine",
  Sparkles: "sparkle stars glitter twinkle animation Funkeln Sterne",
  useHistory:
    "undo redo history state ctrl z rückgängig wiederholen Verlauf historyInit",
  useShuffle: "random shuffle reel dice hook Zufall würfeln",
  useLightbox: "lightbox dialog modal trigger thumbnails gallery hook",
  useLoop:
    "loop animation pause play reduced motion intersection loopAttrs Animation Schleife",
  useReducedMotion:
    "reduced motion prefers-reduced-motion animation accessibility Bewegung",
  LocaleProvider:
    "i18n locale language translate translation german english context Sprache übersetzen Übersetzung",
  useCopy: "i18n strings messages translate copy text Texte übersetzen",
  useLocale: "i18n locale language translate Sprache",
};
