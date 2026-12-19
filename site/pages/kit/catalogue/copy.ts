// Every string of the component catalogue (the kit's Components tab), en + de.
// Kept out of site/i18n.ts so it ships with the lazy kit chunk only, not in the
// entry chunk every page loads. The unit test holds both key sets together.
import { useMessages, type Lang } from "../../../i18n";

const en = {
  eyebrow: "01 / THE WORKING PARTS",
  title: "Every part, on the bench.",
  aside: "Semantic first. Sharp by default.",
  intro:
    "Every component and hook that @40c3/react exports: a live preview, a copyable import and the props as the TypeScript types declare them. Helpers and constants without UI are listed at the end; the Inputs, Motion and Citizens tabs go deeper.",
  count: (n: number) => `${n} components & hooks`,
  label: "Component catalogue",
  index: "Component index",
  search: "Search components",
  searchHint:
    "Name, purpose, prop or keyword, e.g. onChange, undo or dialog. Press / to come back here.",
  placeholder: "Slider, colour, dialog…",
  results: (shown: number, total: number) =>
    shown === total
      ? `All ${total} components & hooks`
      : `${shown} of ${total} components & hooks match`,
  searchButton: "Search",
  searchLandmark: "Catalogue search",
  skipIndex: "Skip the index",
  indexEmpty: "No matches.",
  emptyTitle: "No citizen by that name.",
  empty: (query: string) =>
    `Nothing in the kit answers to “${query}”. Mostly harmless: try a prop such as onChange, or a plainer word like colour.`,
  clear: "Clear search",
  expandAll: "Show all props",
  categories: {
    actions: "Actions",
    inputs: "Inputs",
    display: "Display",
    navigation: "Navigation & overlays",
    citizens: "Citizens",
    motion: "Motion",
    hooks: "Hooks & i18n",
  },
  kinds: { component: "Component", hook: "Hook" },
  preview: (name: string) => `${name} preview`,
  loading: "Warming up the preview…",
  usage: (name: string) => `${name} usage`,
  props: (n: number) => `Props (${n})`,
  api: (n: number) => `Signature & returns (${n})`,
  propsOf: (name: string) => `Props of ${name}`,
  columns: {
    name: "Name",
    type: "Type",
    default: "Default",
    description: "Description",
  },
  required: "required",
  extends: "Also accepts",
  apiNote: "API notes are in English, like the source.",
  a11y: "Keyboard & a11y",
  deepDive: "Deep dive",
  tabs: {
    inputs: "Inputs tab",
    motion: "Motion tab",
    citizens: "Citizens tab",
    graphics: "Graphics tab",
    foundations: "Foundations tab",
    generator: "Citizen generator",
  },
  helpers: {
    title: "Helpers & constants",
    lead: (n: number) =>
      `${n} more exports have no UI of their own: functions and data the parts above build on. Their signatures and contracts are in the README.`,
    functions: "Functions",
    constants: "Constants & copy",
    readme: "Public exports in the README",
  },
  link: (name: string) => `Link to ${name}`,
  entries: {
    Button: {
      purpose:
        "The basic action: a filled primary or an outlined secondary button.",
      a11y: 'A native `<button>`: Enter and Space press it. Defaults to `type="button"`, so it never submits by accident.',
    },
    IconButton: {
      purpose:
        "A square button that shows only a glyph and always carries a label.",
      a11y: "`label` is required and becomes the accessible name; the glyph itself is hidden.",
    },
    LockToggle: {
      purpose:
        "Keep this when shuffling: a pressed/unpressed lock with a tooltip.",
      a11y: "`aria-pressed` true, false or mixed; the name stays constant while the state changes. 44 px on touch.",
    },
    CornerLink: {
      purpose:
        "A folded page corner that links somewhere, the classic fork-me corner.",
      a11y: "A real link with `label` as its name and title. Start the label with the `tag` text, so speech users can say what they see.",
    },
    FormControl: {
      purpose: "A labelled text input with hint and error text.",
      a11y: "Label, hint and error are wired with `for/id` and `aria-describedby`; an error sets `aria-invalid`.",
    },
    Toggle: {
      purpose: "An on/off switch for settings that apply at once.",
      a11y: 'A native checkbox with `role="switch"`: Space toggles it.',
    },
    Slider: {
      purpose: "One value on a range, with ticks, a readout and reset.",
      a11y: "Arrows step, Shift+Arrow and PageUp/PageDown jump, Home/End go to the ends, Escape while dragging restores.",
    },
    NumberField: {
      purpose: "A precise number: type it, step it or scrub the label.",
      a11y: '`role="spinbutton"` with clamping; Arrow, Shift (large), Alt (small), PageUp/PageDown, Home/End. −/+ buttons on touch.',
    },
    SegmentedControl: {
      purpose: "Two to five mutually exclusive choices, side by side.",
      a11y: "Native radios: one tab stop, arrows move and select. The choice is filled and underlined, not only coloured.",
    },
    ChipGroup: {
      purpose: "Pick several of a few options as pressable chips.",
      a11y: "Each chip is a button with `aria-pressed`; the group is labelled.",
    },
    Stepper: {
      purpose: "A select with previous/next buttons that wrap around.",
      a11y: "A native `<select>` plus two labelled buttons (‹ previous, › next).",
    },
    Swatches: {
      purpose:
        "The official palette as colour chips; names stay readable without colour.",
      a11y: 'A radio group: arrows move; every chip is named "name (hex)".',
    },
    ColorPicker: {
      purpose:
        "Palette first, then recent colours and a custom HSV and hex editor.",
      a11y: "Swatches are radios; the editor area is two sliders, the hue a slider, the hex a text field. Contrast is spelled out, not only coloured.",
    },
    XYPad: {
      purpose: "A 2D position: drag or click on a pad, or use the arrows.",
      a11y: "Two hidden range inputs with one tab stop: arrows move x/y, Shift moves faster, double-click resets.",
    },
    OptionGrid: {
      purpose: "A visual picker of thumbnail tiles, single or multiple.",
      a11y: "Native radios (one tab stop, arrows move) or checkboxes with `multiple`; every tile is named by its text.",
    },
    Badge: {
      purpose: "A small boxed label for status, counts and tags.",
      a11y: "Plain text. With `live` it becomes a polite status region for changing values.",
    },
    Panel: {
      purpose: "A sharp framed section for grouped content.",
      a11y: "A `<section>`: give it a heading or `aria-label` so it shows up as a region.",
    },
    Icon: {
      purpose: "41 Lucide glyphs, bundled offline, in the current text colour.",
      a11y: 'Decorative and `aria-hidden` unless you pass `label`, which makes it `role="img"`.',
    },
    Kbd: {
      purpose: "A key cap for shortcuts and help sheets.",
      a11y: "A native `<kbd>`: screen readers read the key name.",
    },
    Artwork: {
      purpose: "One of the 100 official SVGs by typed name, lazy-loaded.",
      a11y: '`alt` is required: describe it, or pass "" when it is decoration.',
    },
    Banner: {
      purpose:
        "The official announcement banner in dark, light or transparent.",
      a11y: "An image with your alt text.",
    },
    Pattern: {
      purpose:
        "An official pattern as a quiet background behind readable content.",
      a11y: "The pattern is hidden from assistive tech; only the children are read.",
    },
    Tabs: {
      purpose: "Switch between panels of one view.",
      a11y: "WAI-ARIA tabs: one tab stop, Left/Right move and select, Home/End jump; panels are focusable.",
    },
    Toolbar: {
      purpose: "A labelled row of tool buttons.",
      a11y: '`role="toolbar"` with one tab stop (roving `tabindex`): Left/Right/Home/End move between the buttons, and Tab comes back to the last one used.',
    },
    Tooltip: {
      purpose: "A short hint next to a control, never the only copy.",
      a11y: "Opens on hover, keyboard focus or a long press, never on click; Escape closes. The trigger is described by it.",
    },
    Lightbox: {
      purpose: "A modal image viewer with zoom, pan, vim keys and clipboard.",
      a11y: "A native modal `<dialog>`, so the page behind is inert; Escape, q or Back close it. j/k next/previous, + / − zoom, ? lists every key.",
    },
    ZoomPan: {
      purpose: "A pannable, zoomable image viewport on its own.",
      a11y: "Wheel or pinch zooms around the pointer, drag pans, double-click toggles 2×. Pair it with buttons for keyboard users.",
    },
    Citizen: {
      purpose:
        "A Model Citizen composed from the official parts into one image.",
      a11y: "One `<img>` with your alt text; the idle animation stops under reduced motion.",
    },
    ShuffleCitizen: {
      purpose: "A random citizen with a slot-machine Shuffle button.",
      a11y: "The result is announced in a polite live region; reduced motion gets a short crossfade instead of the reel.",
    },
    CitizenCrowd: {
      purpose: "An endless band of generated citizens marching past.",
      a11y: 'Decorative unless labelled. With `onSelect` every citizen is a button in one `role="toolbar"` with a single tab stop (roving `tabindex`): Left/Right/Home/End move and bring the citizen fully into view, Enter or Space picks it. Hover or focus pauses the band; the loop copies stay `inert`.',
    },
    Blinkenlights: {
      purpose:
        "A pixel LED wall: scrolling text, Game of Life, a heart or twinkle.",
      a11y: '`role="img"` with `label`, else hidden. Stops off-screen and shows one still frame under reduced motion.',
    },
    CircuitPulse: {
      purpose: "Light packets racing along an official circuit pattern.",
      a11y: "Decorative unless labelled; still under reduced motion.",
    },
    Chaospost: {
      purpose: "Tube mail: a capsule shoots from one station to the next.",
      a11y: "Decorative unless labelled; still under reduced motion.",
    },
    TypeLine: {
      purpose: "A terminal line that types, holds and erases rotating lines.",
      a11y: "Screen readers get every line at once, not the typing.",
    },
    Sparkles: {
      purpose: "Twinkling stars and LED pixels over a section.",
      a11y: "Decorative and non-interactive; still under reduced motion.",
    },
    useHistory: {
      purpose: "Undo and redo for any immutable value; one drag is one step.",
      a11y: "Bind Ctrl+Z / Ctrl+Shift+Z yourself, and disable the buttons with `canUndo` / `canRedo`.",
    },
    useShuffle: {
      purpose:
        "The shuffle reel behind ShuffleCitizen, for your own citizen previews.",
      a11y: "Put `announcement` in a polite live region; `reduced` tells you to skip the reel.",
    },
    useLightbox: {
      purpose:
        "State and trigger props for a set of thumbnails that open a Lightbox.",
      a11y: 'Triggers are native buttons with `aria-haspopup="dialog"`.',
    },
    useLoop: {
      purpose: "Shared play/pause logic for motion loops.",
      a11y: "Pauses off-screen, in hidden tabs and under reduced motion; `loopAttrs` hides unlabelled loops.",
    },
    useReducedMotion: {
      purpose: "Whether the user asked the OS for reduced motion.",
      a11y: "Follows the system setting live; false while rendering on a server.",
    },
    LocaleProvider: {
      purpose: "Sets the language of every kit component below it.",
      a11y: "English without a provider. Props beat `messages`, which beat `locale`.",
    },
    useCopy: {
      purpose: "One group of the kit's built-in strings in the current locale.",
      a11y: "Reuse the kit's wording in your own components next to it.",
    },
    useLocale: {
      purpose: 'The current kit locale, "en" or "de".',
      a11y: "Set `<html lang>` to match, so screen readers pick the right voice.",
    },
  },
  demo: {
    join: "Join assembly",
    later: "Later",
    soldOut: "Sold out",
    play: "Resume feed",
    pause: "Pause feed",
    feedPaused: "Feed paused",
    feedRunning: "Feed running",
    undo: "Undo",
    redo: "Redo",
    lockHead: "Lock head",
    lockColours: "Lock colours",
    lockSmall: "Lock background",
    openGenerator: "Build your own citizen in the generator",
    cornerTag: "BUILD",
    cornerNote: "Peels on hover.",
    callSign: "Call sign",
    callSignHint: "Demo only. Nothing leaves this browser.",
    callSignError: "No spaces in a call sign.",
    sparkles: "Sparkles",
    rotation: "Rotation",
    scale: "Scale",
    background: "Background",
    solid: "Solid",
    gradient: "Gradient",
    pattern: "Pattern",
    tracks: "Tracks",
    trackNames: ["Hardware", "Ethics", "Art", "Science"],
    head: "Head",
    outline: "Outline",
    mainColour: "Main colour",
    dark: "Dark",
    position: "Head position",
    tool: "Tool",
    toolNames: ["Shell", "Keys", "Picker", "Dice"],
    sample: "Sample",
    live: "Live",
    open: "Open",
    panelTitle: "Workbench 06",
    panelBody: "Bring your questions. No expertise required.",
    nextPrev: "next / previous image",
    bannerAlt: "40C3 Model Citizens announcement banner",
    patternText: "Question the interface.",
    tabsLabel: "Spec sheet",
    tabItems: [
      ["Overview", "Small kit, real interfaces."],
      ["Props", "Read straight from the types."],
      ["Notes", "Sharp by default."],
    ] as [string, string][],
    zoomTools: "Zoom tools",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    fit: "Fit",
    tooltip: "Tooltips explain; they never hold the only copy.",
    hoverMe: "Hover or focus me",
    openViewer: "Open three citizens",
    zoomAlt: "The Blinken box, an official 40C3 illustration",
    rotate: "Rotate",
    citizenAlt: "The default citizen",
    citizenPinkAlt: "The default citizen in magenta, round crop",
    crowdLabel: "Six citizens marching past",
    blinkenLabel: "LED matrix",
    circuitLabel: "Pulses on a circuit",
    chaospostLabel: "A Chaospost capsule in flight",
    typeLines: ["make congress", "echo 'be excellent to each other'"],
    addOne: "Add one",
    shuffle: "Spin the reel",
    zoom: (name: string) => `Open ${name}`,
    loopLabel: "Radar sweep",
    pausedLabel: "Paused",
  },
};

export type CatalogueCopy = typeof en;

const de: CatalogueCopy = {
  eyebrow: "01 / DIE BAUTEILE",
  title: "Jedes Teil auf der Werkbank.",
  aside: "Semantik zuerst. Scharfkantig ab Werk.",
  intro:
    "Alle Komponenten und Hooks, die @40c3/react exportiert: eine Live-Vorschau, ein kopierbarer Import und die Props, wie die TypeScript-Typen sie deklarieren. Hilfsfunktionen und Konstanten ohne UI stehen am Ende; die Tabs Eingaben, Bewegung und Citizens gehen tiefer.",
  count: (n: number) => `${n} Komponenten & Hooks`,
  label: "Komponentenkatalog",
  index: "Komponentenverzeichnis",
  search: "Komponenten durchsuchen",
  searchHint:
    "Name, Zweck, Prop oder Stichwort, z. B. onChange, Rückgängig oder Dialog. Mit / kommst du hierher zurück.",
  placeholder: "Slider, Farbe, Dialog…",
  results: (shown: number, total: number) =>
    shown === total
      ? `Alle ${total} Komponenten & Hooks`
      : `${shown} von ${total} Komponenten & Hooks passen`,
  searchButton: "Suchen",
  searchLandmark: "Katalogsuche",
  skipIndex: "Verzeichnis überspringen",
  indexEmpty: "Keine Treffer.",
  emptyTitle: "Kein Citizen dieses Namens.",
  empty: (query: string) =>
    `Nichts im Kit hört auf „${query}“. Weitgehend harmlos: Versuch’s mit einer Prop wie onChange oder einem schlichteren Wort wie Farbe.`,
  clear: "Suche leeren",
  expandAll: "Alle Props zeigen",
  categories: {
    actions: "Aktionen",
    inputs: "Eingaben",
    display: "Anzeige",
    navigation: "Navigation & Overlays",
    citizens: "Citizens",
    motion: "Bewegung",
    hooks: "Hooks & i18n",
  },
  kinds: { component: "Komponente", hook: "Hook" },
  preview: (name: string) => `Vorschau ${name}`,
  loading: "Vorschau wärmt sich auf…",
  usage: (name: string) => `${name}-Beispiel`,
  props: (n: number) => `Props (${n})`,
  api: (n: number) => `Signatur & Rückgabe (${n})`,
  propsOf: (name: string) => `Props von ${name}`,
  columns: {
    name: "Name",
    type: "Typ",
    default: "Standard",
    description: "Beschreibung",
  },
  required: "Pflicht",
  extends: "Nimmt außerdem",
  apiNote: "API-Hinweise auf Englisch, wie im Quelltext.",
  a11y: "Tastatur & Barrierefreiheit",
  deepDive: "Mehr dazu",
  tabs: {
    inputs: "Tab Eingaben",
    motion: "Tab Bewegung",
    citizens: "Tab Citizens",
    graphics: "Tab Grafiken",
    foundations: "Tab Grundlagen",
    generator: "Citizen-Generator",
  },
  helpers: {
    title: "Hilfsfunktionen & Konstanten",
    lead: (n: number) =>
      `${n} weitere Exporte haben keine eigene UI: Funktionen und Daten, auf denen die Teile oben aufbauen. Signaturen und Verträge stehen im README.`,
    functions: "Funktionen",
    constants: "Konstanten & Texte",
    readme: "Öffentliche Exporte im README",
  },
  link: (name: string) => `Link zu ${name}`,
  entries: {
    Button: {
      purpose:
        "Die Grundaktion: gefüllt als Hauptaktion oder umrandet als Nebenaktion.",
      a11y: 'Ein nativer `<button>`: Enter und Leertaste lösen ihn aus. Standard ist `type="button"`, er schickt also nie versehentlich ein Formular ab.',
    },
    IconButton: {
      purpose: "Ein quadratischer Button nur mit Glyphe, aber immer mit Namen.",
      a11y: "`label` ist Pflicht und wird zum zugänglichen Namen; die Glyphe selbst ist ausgeblendet.",
    },
    LockToggle: {
      purpose:
        "Beim Würfeln behalten: ein Schloss, gedrückt oder nicht, mit Tooltip.",
      a11y: "`aria-pressed` true, false oder mixed; der Name bleibt gleich, nur der Zustand wechselt. 44 px auf Touch.",
    },
    CornerLink: {
      purpose:
        "Eine umgeknickte Seitenecke als Link, die klassische Fork-me-Ecke.",
      a11y: "Ein echter Link mit `label` als Name und Titel. Beginn das Label mit dem `tag`-Text, damit Sprachsteuerung sagen kann, was sie sieht.",
    },
    FormControl: {
      purpose: "Ein beschriftetes Textfeld mit Hinweis und Fehlertext.",
      a11y: "Label, Hinweis und Fehler hängen über `for/id` und `aria-describedby` am Feld; ein Fehler setzt `aria-invalid`.",
    },
    Toggle: {
      purpose: "Ein Schalter für Einstellungen, die sofort greifen.",
      a11y: 'Eine native Checkbox mit `role="switch"`: Leertaste schaltet.',
    },
    Slider: {
      purpose:
        "Ein Wert auf einer Skala, mit Rastern, Anzeige und Zurücksetzen.",
      a11y: "Pfeile gehen einen Schritt, Shift+Pfeil und Bild auf/ab springen, Pos1/Ende an die Enden, Escape beim Ziehen stellt zurück.",
    },
    NumberField: {
      purpose:
        "Eine genaue Zahl: tippen, schrittweise ändern oder am Label ziehen.",
      a11y: '`role="spinbutton"` mit Begrenzung; Pfeile, Shift (groß), Alt (klein), Bild auf/ab, Pos1/Ende. −/+-Buttons auf Touch.',
    },
    SegmentedControl: {
      purpose: "Zwei bis fünf Optionen, die sich ausschließen, nebeneinander.",
      a11y: "Native Radios: ein Tab-Stopp, Pfeile wechseln und wählen. Die Wahl ist gefüllt und unterstrichen, nicht nur farbig.",
    },
    ChipGroup: {
      purpose: "Mehrere von wenigen Optionen als drückbare Chips wählen.",
      a11y: "Jeder Chip ist ein Button mit `aria-pressed`; die Gruppe ist beschriftet.",
    },
    Stepper: {
      purpose: "Eine Auswahlliste mit Zurück/Weiter-Buttons, die umlaufen.",
      a11y: "Ein natives `<select>` plus zwei beschriftete Buttons (‹ zurück, › weiter).",
    },
    Swatches: {
      purpose:
        "Die offizielle Palette als Farbchips; Namen bleiben ohne Farbe lesbar.",
      a11y: "Eine Radiogruppe: Pfeile wechseln; jeder Chip heißt „Name (Hex)“.",
    },
    ColorPicker: {
      purpose:
        "Erst die Palette, dann letzte Farben und ein eigener HSV- und Hex-Editor.",
      a11y: "Farbchips sind Radios; die Editorfläche sind zwei Slider, der Farbton ein Slider, Hex ein Textfeld. Kontrast steht als Text da, nicht nur als Farbe.",
    },
    XYPad: {
      purpose:
        "Eine 2D-Position: auf dem Pad ziehen oder klicken, oder Pfeiltasten.",
      a11y: "Zwei versteckte Range-Inputs mit einem Tab-Stopp: Pfeile bewegen x/y, Shift schneller, Doppelklick setzt zurück.",
    },
    OptionGrid: {
      purpose:
        "Eine visuelle Auswahl aus Vorschaukacheln, einzeln oder mehrfach.",
      a11y: "Native Radios (ein Tab-Stopp, Pfeile wechseln) oder mit `multiple` Checkboxen; jede Kachel heißt wie ihr Text.",
    },
    Badge: {
      purpose: "Ein kleines gerahmtes Label für Status, Zahlen und Tags.",
      a11y: "Schlichter Text. Mit `live` wird es eine höfliche Statusregion für wechselnde Werte.",
    },
    Panel: {
      purpose: "Ein scharf gerahmter Abschnitt für zusammengehörige Inhalte.",
      a11y: "Eine `<section>`: gib ihr eine Überschrift oder `aria-label`, dann zählt sie als Region.",
    },
    Icon: {
      purpose:
        "41 Lucide-Glyphen, offline gebündelt, in der aktuellen Textfarbe.",
      a11y: 'Dekorativ und `aria-hidden`, außer du gibst `label` mit, dann wird sie `role="img"`.',
    },
    Kbd: {
      purpose: "Eine Tastenkappe für Shortcuts und Hilfetafeln.",
      a11y: "Ein natives `<kbd>`: Screenreader lesen den Tastennamen.",
    },
    Artwork: {
      purpose:
        "Eine der 100 offiziellen SVGs über ihren typisierten Namen, lazy geladen.",
      a11y: '`alt` ist Pflicht: beschreib das Bild oder gib "" für Dekoration.',
    },
    Banner: {
      purpose:
        "Das offizielle Ankündigungsbanner in dunkel, hell oder transparent.",
      a11y: "Ein Bild mit deinem Alt-Text.",
    },
    Pattern: {
      purpose:
        "Ein offizielles Muster als ruhiger Hintergrund hinter lesbarem Inhalt.",
      a11y: "Das Muster ist für Hilfstechnik ausgeblendet; gelesen werden nur die Kinder.",
    },
    Tabs: {
      purpose: "Zwischen Bereichen einer Ansicht wechseln.",
      a11y: "WAI-ARIA-Tabs: ein Tab-Stopp, Links/Rechts wechseln und wählen, Pos1/Ende springen; Panels sind fokussierbar.",
    },
    Toolbar: {
      purpose: "Eine beschriftete Reihe von Werkzeug-Buttons.",
      a11y: '`role="toolbar"` mit einem Tab-Stopp (wandernder `tabindex`): Links/Rechts/Pos1/Ende wechseln zwischen den Buttons, und Tab kehrt zum zuletzt benutzten zurück.',
    },
    Tooltip: {
      purpose:
        "Ein kurzer Hinweis neben einem Bedienelement, nie der einzige Text.",
      a11y: "Öffnet bei Hover, Tastaturfokus oder langem Druck, nie bei Klick; Escape schließt. Der Auslöser wird von ihm beschrieben.",
    },
    Lightbox: {
      purpose:
        "Ein modaler Bildbetrachter mit Zoom, Verschieben, vim-Tasten und Zwischenablage.",
      a11y: "Ein nativer modaler `<dialog>`, die Seite dahinter ist also inaktiv; Escape, q oder Zurück schließen. j/k weiter/zurück, + / − zoomen, ? zeigt alle Tasten.",
    },
    ZoomPan: {
      purpose: "Ein verschieb- und zoombarer Bildausschnitt für sich.",
      a11y: "Mausrad oder Pinch zoomt um den Zeiger, Ziehen verschiebt, Doppelklick schaltet 2×. Gib Tastaturnutzern Buttons dazu.",
    },
    Citizen: {
      purpose:
        "Ein Model Citizen, aus den offiziellen Teilen zu einem Bild zusammengesetzt.",
      a11y: "Ein `<img>` mit deinem Alt-Text; die Leerlauf-Animation stoppt bei reduzierter Bewegung.",
    },
    ShuffleCitizen: {
      purpose:
        "Ein zufälliger Citizen mit einarmigem Banditen als Würfel-Button.",
      a11y: "Das Ergebnis wird in einer höflichen Live-Region angesagt; reduzierte Bewegung bekommt statt der Walze eine kurze Überblendung.",
    },
    CitizenCrowd: {
      purpose: "Ein endloses Band generierter Citizens, die vorbeimarschieren.",
      a11y: 'Dekorativ, außer beschriftet. Mit `onSelect` ist jeder Citizen ein Button in einer `role="toolbar"` mit einem Tab-Stopp (wandernder `tabindex`): Links/Rechts/Pos1/Ende wechseln und holen den Citizen ganz ins Bild, Enter oder Leertaste wählt ihn. Hover oder Fokus hält das Band an; die Loop-Kopien bleiben `inert`.',
    },
    Blinkenlights: {
      purpose:
        "Eine Pixel-LED-Wand: Lauftext, Game of Life, ein Herz oder Funkeln.",
      a11y: '`role="img"` mit `label`, sonst ausgeblendet. Stoppt außer Sicht und zeigt bei reduzierter Bewegung ein Standbild.',
    },
    CircuitPulse: {
      purpose: "Lichtpakete rasen über ein offizielles Platinenmuster.",
      a11y: "Dekorativ, außer beschriftet; still bei reduzierter Bewegung.",
    },
    Chaospost: {
      purpose: "Rohrpost: eine Kapsel schießt von einer Station zur nächsten.",
      a11y: "Dekorativ, außer beschriftet; still bei reduzierter Bewegung.",
    },
    TypeLine: {
      purpose:
        "Eine Terminalzeile, die wechselnde Zeilen tippt, hält und löscht.",
      a11y: "Screenreader bekommen alle Zeilen auf einmal, nicht das Tippen.",
    },
    Sparkles: {
      purpose: "Funkelnde Sterne und LED-Pixel über einem Abschnitt.",
      a11y: "Dekorativ und nicht bedienbar; still bei reduzierter Bewegung.",
    },
    useHistory: {
      purpose:
        "Rückgängig und Wiederholen für jeden unveränderlichen Wert; ein Ziehen ist ein Schritt.",
      a11y: "Strg+Z / Strg+Shift+Z bindest du selbst, und mit `canUndo` / `canRedo` schaltest du die Buttons ab.",
    },
    useShuffle: {
      purpose:
        "Die Würfelwalze hinter ShuffleCitizen, für deine eigenen Citizen-Vorschauen.",
      a11y: "Steck `announcement` in eine höfliche Live-Region; `reduced` sagt dir, dass die Walze ausfällt.",
    },
    useLightbox: {
      purpose:
        "Zustand und Auslöser-Props für Vorschaubilder, die eine Lightbox öffnen.",
      a11y: 'Auslöser sind native Buttons mit `aria-haspopup="dialog"`.',
    },
    useLoop: {
      purpose: "Gemeinsame Start/Stopp-Logik für Bewegungsschleifen.",
      a11y: "Pausiert außer Sicht, in versteckten Tabs und bei reduzierter Bewegung; `loopAttrs` blendet unbeschriftete Schleifen aus.",
    },
    useReducedMotion: {
      purpose: "Ob das System um reduzierte Bewegung bittet.",
      a11y: "Folgt der Systemeinstellung live; beim Rendern auf dem Server false.",
    },
    LocaleProvider: {
      purpose: "Setzt die Sprache aller Kit-Komponenten darunter.",
      a11y: "Ohne Provider Englisch. Props schlagen `messages`, und die schlagen `locale`.",
    },
    useCopy: {
      purpose:
        "Eine Gruppe der eingebauten Kit-Texte in der aktuellen Sprache.",
      a11y: "Nutz die Formulierungen des Kits in deinen eigenen Komponenten daneben.",
    },
    useLocale: {
      purpose: 'Die aktuelle Kit-Sprache, "en" oder "de".',
      a11y: "Setz `<html lang>` passend, damit Screenreader die richtige Stimme wählen.",
    },
  },
  demo: {
    join: "Zur Assembly",
    later: "Später",
    soldOut: "Ausverkauft",
    play: "Feed fortsetzen",
    pause: "Feed pausieren",
    feedPaused: "Feed pausiert",
    feedRunning: "Feed läuft",
    undo: "Rückgängig",
    redo: "Wiederholen",
    lockHead: "Kopf sperren",
    lockColours: "Farben sperren",
    lockSmall: "Hintergrund sperren",
    openGenerator: "Bauen: deinen eigenen Citizen im Generator",
    cornerTag: "BAUEN",
    cornerNote: "Schält sich bei Hover.",
    callSign: "Rufzeichen",
    callSignHint: "Nur eine Demo. Nichts verlässt diesen Browser.",
    callSignError: "Keine Leerzeichen im Rufzeichen.",
    sparkles: "Funkeln",
    rotation: "Drehung",
    scale: "Größe",
    background: "Hintergrund",
    solid: "Einfarbig",
    gradient: "Verlauf",
    pattern: "Muster",
    tracks: "Tracks",
    trackNames: ["Hardware", "Ethik", "Kunst", "Wissenschaft"],
    head: "Kopf",
    outline: "Umriss",
    mainColour: "Hauptfarbe",
    dark: "Dunkel",
    position: "Kopfposition",
    tool: "Werkzeug",
    toolNames: ["Shell", "Tasten", "Pipette", "Würfel"],
    sample: "Beispiel",
    live: "Live",
    open: "Offen",
    panelTitle: "Werkbank 06",
    panelBody: "Bring deine Fragen mit. Vorwissen nicht nötig.",
    nextPrev: "nächstes / voriges Bild",
    bannerAlt: "Ankündigungsbanner 40C3 Model Citizens",
    patternText: "Hinterfrag das Interface.",
    tabsLabel: "Datenblatt",
    tabItems: [
      ["Überblick", "Kleines Kit, echte Interfaces."],
      ["Props", "Direkt aus den Typen gelesen."],
      ["Notizen", "Scharfkantig ab Werk."],
    ],
    zoomTools: "Zoom-Werkzeuge",
    zoomIn: "Vergrößern",
    zoomOut: "Verkleinern",
    fit: "Einpassen",
    tooltip: "Tooltips erklären; der einzige Text sind sie nie.",
    hoverMe: "Hover oder Fokus",
    openViewer: "Drei Citizens öffnen",
    zoomAlt: "Die Blinken-Box, eine offizielle 40C3-Illustration",
    rotate: "Drehen",
    citizenAlt: "Der Standard-Citizen",
    citizenPinkAlt: "Der Standard-Citizen in Magenta, rund zugeschnitten",
    crowdLabel: "Sechs Citizens marschieren vorbei",
    blinkenLabel: "LED-Matrix",
    circuitLabel: "Pulse auf einer Platine",
    chaospostLabel: "Eine Chaospost-Kapsel im Flug",
    typeLines: ["make congress", "echo 'seid exzellent zueinander'"],
    addOne: "Eins dazu",
    shuffle: "Walze drehen",
    zoom: (name: string) => `${name} öffnen`,
    loopLabel: "Radarschwenk",
    pausedLabel: "Pausiert",
  },
};

export const catalogueCopy: Readonly<Record<Lang, CatalogueCopy>> = { en, de };

/** The catalogue's strings in the current site language. */
export const useCatalogueCopy = (): CatalogueCopy => useMessages(catalogueCopy);
