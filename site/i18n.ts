// Site language: English and German messages for the shell, kit and desktop pages,
// plus the language store. Order: `?lang=` > localStorage `c40-lang` >
// navigator.language (de*) > en. `setLang` persists the choice, rewrites `?lang=`
// (other params and the hash stay) and re-renders every `useLang()` reader.
// Pages bring their own dictionaries with `useMessages({ en, de })`.
import { useSyncExternalStore } from "react";

export type Lang = "en" | "de";
export const langs: readonly Lang[] = ["en", "de"];
export const LANG_KEY = "c40-lang";
export const isLang = (value: unknown): value is Lang =>
  value === "en" || value === "de";

const en = {
  pages: {
    kit: {
      label: "Interface kit",
      title: "40C3 / Citizen Interface Kit",
      description:
        "An independent 40C3 React kit: build interfaces for citizens, not models.",
    },
    generator: {
      label: "Citizen generator",
      title: "40C3 / Citizen Generator",
      description:
        "Assemble your own 40C3 Model Citizen from the official parts and take it home as SVG, PNG or an animated fediverse avatar.",
    },
    desktop: {
      label: "Desktop theme",
      title: "40C3 / Desktop Theme",
      description:
        "An unofficial 40C3 Model Citizens theme for the whole Linux desktop: boot, disk unlock, login, shell, editors and more.",
    },
  },
  shell: {
    skip: "Skip to content",
    pagesNav: "Pages",
    theme: { light: "Switch to light mode", dark: "Switch to dark mode" },
    language: "Sprache / Language",
    languageNames: { en: "English", de: "Deutsch" },
    heartOfGold: "Heart of Gold · improbability 2",
    heartOfGoldOdds: "276,709",
    heartOfGoldTail: " : 1",
    land: "Esc to land",
    source: "Source code on GitHub: Senci/40c3",
    sourceLink: "Source on GitHub",
    madeAt: [
      "Made in Hamburg at the",
      ", an underground hackerspace since 2018.",
    ],
    footer: {
      harmless: "Mostly harmless. Answer:",
      answerTitle:
        "The Answer to the Ultimate Question of Life, the Universe, and Everything",
      question: ". Question: pending.",
      independent:
        "Independent community work, not endorsed by CCC. Code: MIT.",
      example: "Standalone CSS example",
      credits: {
        kit: "Official artwork CC0; fonts and Lucide glyphs retain their own licenses.",
        generator:
          "Citizen parts, icons and patterns: 40C3 design team, CC0. Part placement follows sebastian-tschen's Citizen Creator (CC0). GIF encoding: gifenc (MIT).",
        desktop:
          "Official artwork CC0; fonts, Bibata cursor (GPL-3.0) and Lucide glyphs keep their own licenses.",
      },
    },
    update: {
      updateTitle: "New build in orbit.",
      updateBody: "Reload to board; this page keeps working until you do.",
      reload: "Reload",
      later: "Later",
      offlineTitle: "So long, and thanks for all the fish.",
      offlineBody: "You\u2019re offline; pages you\u2019ve opened still work.",
      onlineTitle: "The fish are back.",
      onlineBody: "Online again.",
    },
    install: {
      label: "Install app",
      title: "Installs as an offline app. Towel not included.",
    },
    loading: {
      panic: "Don\u2019t Panic.",
      loading: "Assembling citizens…",
      failed: "This page didn\u2019t load.",
      marvin:
        "\u201cBrain the size of a planet, and they ask me to render a citizen.\u201d",
      marvinBy: "— Marvin, probably offline",
      hint: "You may be offline, or the site was updated in the meantime.",
      reload: "Reload",
    },
    hero: {
      edit: "Edit in generator",
      editTitle: "Take this citizen to the workbench",
      improbable: "Powered by the Infinite Improbability Drive",
      alt: "A random Model Citizen, new on every visit",
    },
    crowd: {
      slot: "Citizen crowd",
      label: "A crowd of Model Citizens marching past",
    },
    usage: {
      code: (label: string) => `${label} code`,
      copy: (label: string) => `Copy ${label}`,
      button: "Copy",
      copied: "Copied to clipboard.",
      failed: "Clipboard unavailable. Select the code above to copy.",
    },
  },
  kit: {
    eyebrow: "40C3 / MODEL CITIZENS / COMMUNITY REACT KIT",
    title: ["Difficult", "to model."],
    description:
      "A React + TypeScript interface kit in the 40C3 style: buttons, forms, value controls, lightbox, citizens and 100 official graphics.",
    tagline: "Interfaces for people who question systems.",
    getKit: "Get the kit",
    browse: "Browse components",
    note: "Local assets. Zero runtime requests outside your host.",
    fig: "FIG. 42 / A GOOD CITIZEN?",
    tag: "REFUSE THE DEFAULT.",
    towel: "Towel Day. You know where yours is.",
    spec: [
      "REACT 19 + TYPESCRIPT",
      "100 OFFICIAL SVGS",
      "KEYBOARD FIRST",
      "LIGHT ↔ DARK",
    ],
    installEyebrow: "00 / INSTALL",
    installTitle: "Get the kit. Three commands.",
    steps: {
      pack: ["Pack it", "Private and local-only: no registry, no CDN."],
      add: ["Add it", "React 19 and ReactDOM 19 are peers."],
      use: ["Use it", "Import the CSS once. Fonts and artwork ship inside."],
    },
    stepLabels: {
      pack: "pack command",
      add: "add command",
      use: "import usage",
    },
    tabsLabel: "Toolkit sections",
    tabs: {
      components: "Components",
      inputs: "Inputs",
      motion: "Motion",
      citizens: "Citizens",
      graphics: "Graphics",
      foundations: "Foundations",
    },
    components: {
      eyebrow: "01 / THE WORKING PARTS",
      title: "Every part, on the bench.",
      aside: "Semantic first. Sharp by default.",
      intro:
        "Every component and hook that @40c3/react exports: a live preview, a copyable import and the props as the TypeScript types declare them. The Inputs, Motion and Citizens tabs go deeper.",
      count: (n: number) => `${n} exports`,
      label: "Component catalogue",
      index: "Component index",
      search: "Search components",
      searchHint: "Name, purpose or prop, e.g. onChange or undo.",
      placeholder: "Slider, colour, aria…",
      results: (shown: number, total: number) =>
        shown === total
          ? `All ${total} exports`
          : `${shown} of ${total} exports match`,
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
      },
      link: (name: string) => `Link to ${name}`,
      entries: {
        Button: {
          purpose:
            "The basic action: a filled primary or an outlined secondary button.",
          a11y: 'A native <button>: Enter and Space press it. Defaults to type="button", so it never submits by accident.',
        },
        IconButton: {
          purpose:
            "A square button that shows only a glyph and always carries a label.",
          a11y: "`label` is required and becomes the accessible name; the glyph itself is hidden.",
        },
        LockToggle: {
          purpose:
            "Keep this when shuffling: a pressed/unpressed lock with a tooltip.",
          a11y: "aria-pressed true, false or mixed; the name stays constant while the state changes. 44 px on touch.",
        },
        CornerLink: {
          purpose:
            "A folded page corner that links somewhere, the classic fork-me corner.",
          a11y: "A real link with `label` as its name and title. Start the label with the `tag` text, so speech users can say what they see.",
        },
        FormControl: {
          purpose: "A labelled text input with hint and error text.",
          a11y: "Label, hint and error are wired with for/id and aria-describedby; an error sets aria-invalid.",
        },
        Toggle: {
          purpose: "An on/off switch for settings that apply at once.",
          a11y: 'A native checkbox with role="switch": Space toggles it.',
        },
        Slider: {
          purpose: "One value on a range, with ticks, a readout and reset.",
          a11y: "Arrows step, Shift+Arrow and PageUp/PageDown jump, Home/End go to the ends, Escape while dragging restores.",
        },
        NumberField: {
          purpose: "A precise number: type it, step it or scrub the label.",
          a11y: 'role="spinbutton" with clamping; Arrow, Shift (large), Alt (small), PageUp/PageDown, Home/End. −/+ buttons on touch.',
        },
        SegmentedControl: {
          purpose: "Two to five mutually exclusive choices, side by side.",
          a11y: "Native radios: one tab stop, arrows move and select. The choice is filled and underlined, not only coloured.",
        },
        ChipGroup: {
          purpose: "Pick several of a few options as pressable chips.",
          a11y: "Each chip is a button with aria-pressed; the group is labelled.",
        },
        Stepper: {
          purpose: "A select with previous/next buttons that wrap around.",
          a11y: "A native <select> plus two labelled buttons (‹ previous, › next).",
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
          a11y: "A <section>: give it a heading or aria-label so it shows up as a region.",
        },
        Icon: {
          purpose:
            "35 Lucide glyphs, bundled offline, in the current text colour.",
          a11y: 'Decorative and aria-hidden unless you pass `label`, which makes it role="img".',
        },
        Kbd: {
          purpose: "A key cap for shortcuts and help sheets.",
          a11y: "A native <kbd>: screen readers read the key name.",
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
          a11y: 'role="toolbar" with one tab stop; Left/Right/Home/End move between buttons.',
        },
        Tooltip: {
          purpose: "A short hint next to a control, never the only copy.",
          a11y: "Opens on hover, keyboard focus or a long press, never on click; Escape closes. The trigger is described by it.",
        },
        Lightbox: {
          purpose:
            "A modal image viewer with zoom, pan, vim keys and clipboard.",
          a11y: "A native modal <dialog>, so the page behind is inert; Escape, q or Back close it. j/k next/previous, + / − zoom, ? lists every key.",
        },
        ZoomPan: {
          purpose: "A pannable, zoomable image viewport on its own.",
          a11y: "Wheel or pinch zooms around the pointer, drag pans, double-click toggles 2×. Pair it with buttons for keyboard users.",
        },
        Citizen: {
          purpose:
            "A Model Citizen composed from the official parts into one image.",
          a11y: "One <img> with your alt text; the idle animation stops under reduced motion.",
        },
        ShuffleCitizen: {
          purpose: "A random citizen with a slot-machine Shuffle button.",
          a11y: "The result is announced in a polite live region; reduced motion gets a short crossfade instead of the reel.",
        },
        CitizenCrowd: {
          purpose: "An endless band of generated citizens marching past.",
          a11y: "Decorative unless labelled. With `onSelect` every citizen is a button, and hover or focus pauses the band.",
        },
        Blinkenlights: {
          purpose:
            "A pixel LED wall: scrolling text, Game of Life, a heart or twinkle.",
          a11y: 'role="img" with `label`, else hidden. Stops off-screen and shows one still frame under reduced motion.',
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
          purpose:
            "A terminal line that types, holds and erases rotating lines.",
          a11y: "Screen readers get every line at once, not the typing.",
        },
        Sparkles: {
          purpose: "Twinkling stars and LED pixels over a section.",
          a11y: "Decorative and non-interactive; still under reduced motion.",
        },
        useHistory: {
          purpose:
            "Undo and redo for any immutable value; one drag is one step.",
          a11y: "Bind Ctrl+Z / Ctrl+Shift+Z yourself, and disable the buttons with canUndo / canRedo.",
        },
        useShuffle: {
          purpose:
            "The shuffle reel behind ShuffleCitizen, for your own citizen previews.",
          a11y: "Put `announcement` in a polite live region; `reduced` tells you to skip the reel.",
        },
        useLightbox: {
          purpose:
            "State and trigger props for a set of thumbnails that open a Lightbox.",
          a11y: 'Triggers are native buttons with aria-haspopup="dialog".',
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
          purpose:
            "One group of the kit's built-in strings in the current locale.",
          a11y: "Reuse the kit's wording in your own components next to it.",
        },
        useLocale: {
          purpose: 'The current kit locale, "en" or "de".',
          a11y: "Set <html lang> to match, so screen readers pick the right voice.",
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
        toolNames: ["Terminal", "Keyboard", "Pipette", "Dice"],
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
        zoomAlt: "Barbara, an official citizen",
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
    },
    foundations: {
      eyebrow: "05 / FOUNDATIONS",
      title: "A terminal. With personality.",
      badge: "Guide v1.4",
      typeTitle: "Type with a point of view",
      typeBold: "Hack Bold / labels and subheadings",
      typeNote:
        "Local WOFF2 only. Jersey 10 for headings; Hack for readable, left-aligned text. The guide suggests .025em tracking and boxed headings.",
      colorTitle: "Color is a signal, not a shortcut.",
      colorNote:
        "A/B text pairs reverse in light mode. Green actions keep dark text in both themes. States always have a written label.",
      glyphs: "Community UI glyphs / Lucide via Iconify",
      iconUsage: "icon usage",
      iconNote:
        "Offline subset from @iconify-json/lucide 1.2.166. ISC / Feather-derived MIT; see distributed licenses. Official Icons_Deco assets belong in the Graphics collection, not this set.",
      bannerTitle: "Official announcement banner",
      bannerAlt: "40C3 Model Citizens official announcement",
      bannerUsage: "banner usage",
      pdfNote:
        "PDF physical pages 3–4: type / sRGB. Pages 9–11: interfaces / accessibility. Pages 12–17: citizens, styling, patterns, decorations and logos. These components are community work, not endorsed by CCC.",
    },
    gallery: {
      label: "Official graphic gallery",
      eyebrow: "04 / VISUAL VOCABULARY",
      title: "Citizens, not stock art.",
      badge: "Official assets · CC0",
      intro:
        "Unmodified source artwork from the Congress design package. Community interface glyphs are a separate Lucide subset, not official Congress icons.",
      search: "Search graphics",
      placeholder: "Try bip, Fairydust or Pattern…",
      collection: "Collection",
      all: "All",
      previewOn: { pale: "Preview on pale", dark: "Preview on dark" },
      previewNote: "Switch surfaces to inspect dark or pale artwork.",
      count: (n: number) => `${n} ${n === 1 ? "graphic" : "graphics"}`,
      zoom: (name: string) => `Zoom: ${name}`,
      caption: (asset: string) => `${asset} · official 40C3 artwork, CC0`,
      usage: (name: string) => `usage for ${name}`,
      banner: "Banner",
      empty: "No graphics match. Try another name or collection.",
      viewer: "Artwork viewer",
    },
    citizens: {
      officialAlt: (name: string) => `${name}, an official citizen`,
      eyebrow: "03 / CITIZEN PARTS",
      title: "Build a citizen. Break the mould.",
      badge: "77 official parts · CC0",
      intro: [
        "composes the official Citizen Creator parts into one image; the controls around it are ordinary kit components you can reuse for anything. The full workbench lives in the",
        "citizen generator",
        ".",
      ],
      demoAlt: "A citizen assembled from official parts",
      citizenUsage: "citizen usage",
      head: "Head",
      headDeco: "Head deco",
      skin: "Skin",
      animate: "Animate",
      laptop: "Laptop with stickers",
      controlsUsage: "controls usage",
      lookCloser: "Look closer.",
      lightbox: [
        "is built from",
        ",",
        "and",
        ": wheel, pinch or keys to zoom, drag to pan, and vim muscle memory for the rest —",
        "pan,",
        "flip,",
        "yanks the image,",
        "opens a command line,",
        "lists the rest.",
      ],
      openCitizen: "Open a citizen",
      lightboxUsage: "lightbox usage",
      viewer: "Citizen viewer",
    },
    inputs: {
      eyebrow: "02 / VALUE CONTROLS",
      title: "Turn the knobs. Undo the damage.",
      badge: "6 inputs · 2 hooks",
      lead: [
        "Every control below is live and drives the citizen. Drags are one undo step each:",
        "undoes,",
        "redoes. Labels double-click back to their default.",
      ],
      ctrl: "Ctrl",
      fig: "FIG. 42 / Test subject",
      history: "History",
      undo: "Undo",
      redo: "Redo",
      alt: "The test subject, shaped by the controls",
      tilt: "Tilt",
      size: "Size",
      backdrop: "Backdrop",
      offset: "Head offset",
      headX: "Head X",
      headY: "Head Y",
      skin: "Skin",
      outline: "Outline",
      head: "Head",
      plain: "Plain",
      circuit: "Circuit",
      improbable: "Powered by the Infinite Improbability Drive",
      rolled: (n: number) => `${n} rolled`,
      improbableBadge: "Improbable",
      reroll: "Reroll",
      shuffledAlt: "A shuffled citizen",
      shuffleNote:
        "Infinite Improbability Drive, citizen-sized. Each roll is a fresh spec from the official parts.",
      usage: (name: string) => `${name} usage`,
      recipes: {
        Slider: [
          "One number on a native range. Ticks snap while dragging.",
          "Arrows step · Shift/PgUp ×10 · Home/End · Esc restores",
        ],
        NumberField: [
          "A spinbutton you can type into, step or scrub by dragging its label.",
          "Arrows · Shift ×10 · Alt ÷10 · Enter commits",
        ],
        ColorPicker: [
          "The 14 official colours first; HSV, hex and eyedropper on request.",
          "Arrows walk the swatches · Custom opens the editor",
        ],
        SegmentedControl: [
          "Two to five exclusive choices as radios; state is filled and underlined.",
          "One tab stop · arrows move and select",
        ],
        XYPad: [
          "Two axes at once. Drag, click, or use the X/Y fields underneath.",
          "Arrows move · Shift ×10 · double-click resets",
        ],
        OptionGrid: [
          "Thumbnail tiles as radios, or checkboxes with multiple.",
          "One tab stop · arrows move",
        ],
        useHistory: [
          "Undo/redo for any value. Live drags replace; onChangeEnd commits one step.",
          "Wire Ctrl+Z / Ctrl+Shift+Z yourself",
        ],
        ShuffleCitizen: [
          "A random citizen plus a slot-machine reel. Reduced motion gets a crossfade.",
          "A plain button · result announced politely",
        ],
      },
    },
    motion: {
      label: "Motion loops",
      eyebrow: "05 / MOTION",
      title: "Things that blink.",
      reduced: "Reduced motion: still frames",
      loops: "Loops",
      intro: [
        "Seamless loops for the hacker crowd. Only transform and opacity move; every loop pauses off-screen, in hidden tabs and under reduced motion. Decorative unless you pass a",
        ".",
      ],
      play: "Play all loops",
      pause: "Pause all loops",
      newCrowd: "New crowd",
      crowdLabel: "A crowd of Model Citizens marching past",
      picked: (head: string, body: string) =>
        `Picked a citizen: ${head} on ${body}. Off to the workbench.`,
      patterns: "Blinkenlights pattern",
      usage: (title: string) => `${title} usage`,
      notes: {
        CitizenCrowd:
          "Generated citizens march past in step; now and then one hops or sways. With onSelect each is a button: hover or focus pauses the band.",
        Blinkenlights:
          "An LED wall after Project Blinkenlights: scroll text, Game of Life, Blinkenheart, twinkle.",
        CircuitPulse:
          "Data on the wire: light packets run along the official circuit pattern, used as a mask.",
        Chaospost:
          "Tube mail: the Chaospost capsule shoots from station to station, the receiver blinks, repeat.",
        TypeLine:
          "A terminal that types, holds and erases rotating lines. Screen readers get all lines at once.",
        Sparkles:
          "Official Star sparks and badge-LED pixels twinkle in stepped frames; overlay mode sits behind content.",
      },
    },
  },
  desktop: {
    eyebrow: "40C3 / MODEL CITIZENS / LINUX DESKTOP THEME",
    title: ["Boot to", "citizen."],
    description: [
      "One palette from power button to prompt: boot menu, disk unlock, login, lock screen, shell, terminals, editors, icons, cursor and your own face.",
      "Built for CachyOS + Hyprland + the Dux shell. Everything lives in",
      ".",
    ],
    installIt: "Install it",
    unofficial: [
      "Unofficial community theme.",
      "Official artwork CC0, not endorsed by CCC.",
    ],
    fig: "FIG. 00 / A CITIZEN, ANY CITIZEN",
    spec: ["BOOT + LUKS", "LOGIN + LOCK", "SHELL + TUI", "APPS + FACE"],
    jumpList: "On this page",
    jumps: {
      boot: "Boot",
      session: "Login",
      shell: "Shell",
      tools: "Tools",
      face: "Avatars",
      walls: "Wallpapers",
      downloads: "Downloads",
      install: "Install",
    },
    pictures: (n: number) => `${n} pictures`,
    zoom: (title: string) => `Zoom: ${title}`,
    viewer: "Screenshot viewer",
    sections: {
      boot: {
        index: "01 / POWER ON",
        title: "Before the kernel says hello.",
        lead: "The boot menu gets the 40C3 palette and wallpaper. The Plymouth splash shows the logo with a pixel loader in the eight official colours, and the same theme draws the disk-unlock prompt: a terminal-style panel with a pixel padlock, square bullets and two citizens standing guard. The white passphrase line underneath is systemd\u2019s own text and can\u2019t be restyled.",
        usage: "boot install",
      },
      session: {
        index: "02 / WHO GOES THERE",
        title: "Login and lock, same panel.",
        lead: "Login and lock screen share the LUKS panel as their background. The Dux clock, date and password widgets sit in its slots. A small wrapper turns off the greeter\u2019s built-in blur so the panel stays crisp; the lock screen draws the avatar row smaller than the greeter.",
        usage: "lock layout",
      },
      shell: {
        index: "03 / PROMPT",
        title: "A shell with opinions.",
        lead: "Every new terminal greets you with hardware facts and a congress block: a countdown bar to doors open, the hacker ethic of the day, a random official citizen, years since 1C3 and one of fifty-one easter eggs. Some only appear at 13:37, at 23:23, around 4am, on day one or by a 1-in-42 chance. The pure prompt, syntax highlighting, completion pager and fzf all use the palette.",
      },
      tools: {
        index: "04 / TOOLS",
        title: "Green where it counts.",
        lead: "LazyVim keeps tokyonight\u2019s plugin coverage with the 40C3 colours swapped in and a 40C3 dashboard. bat, micro, ranger and btop get matching themes; ranger uses the terminal palette, so it follows the terminal theme.",
      },
      face: {
        index: "05 / FACE",
        title: "Pick a citizen.",
        badge: "Citizen Creator parts · CC0",
        lead: "The profile picture is a citizen made in the 40C3 Citizen Creator, dressed up with the official unicorn horn and blush parts and a laptop covered in deco-icon stickers. Sixteen more citizens come from the same parts.",
      },
      walls: { index: "06 / BACKDROP", title: "Wallpapers." },
      downloads: {
        index: "07 / DOWNLOAD",
        title: "Ready-made. No clone.",
        badge: "GitHub release",
        lead: "Every part that doesn\u2019t need building comes packed in a release: download, extract, set. Each archive brings its own README with the steps; the checksums ride along.",
        size: "Size",
        license: "License",
        download: (file: string) => `Download ${file}`,
        checksums: "Check them against SHA256SUMS",
        release: "All files and release notes",
        usage: "cursor install",
        icons:
          "Icons aren\u2019t in the box: dux-icons builds them from your own palette and borrows app glyphs from the icon themes on your machine, so run icons/build.sh.",
        assets: {
          cursor: [
            "Cursor",
            "Bibata Modern in 40C3 green: XCursor and Hyprcursor, with LICENSE and NOTICE",
            "GPL-3.0 (Bibata)",
          ],
          wallpapers: [
            "Wallpapers",
            "Four 1920 \u00d7 1200 wallpapers, the login/lock panel and the profile picture as PNG and looping GIF",
            "CC0 artwork",
          ],
          terminals: [
            "Terminals + apps",
            "ghostty, kitty, alacritty, fish + fzf, the greeting, btop, bat, micro, ranger, LazyVim, Qt, Zen, Dux and Hermes",
            "MIT",
          ],
          bootLock: [
            "Boot + lock",
            "Plymouth splash and LUKS prompt, Limine colours, login and lock layout; install.sh and apply.py with --undo",
            "MIT \u00b7 CC0 artwork",
          ],
        },
      },
      install: {
        index: "08 / INSTALL",
        title: "Take it home.",
        lead: [
          "Every target has its own folder with the file to copy or a script to run. Edited configs are backed up with a",
          "suffix; root-owned parts come with",
          ".",
        ],
        clone: "clone",
        table: "Install reference (scrolls sideways)",
        head: ["Target", "Source", "Goes to / run"],
      },
    },
    profile: {
      title: "Profile picture",
      alt: "Profile picture: a green cat-eared unicorn citizen with blushing cheeks on a purple tile, behind a dark laptop covered in 40C3 stickers",
      caption: "the profile picture: a citizen, horned",
    },
    avatarTitle: (num: string, name: string) => `Avatar #${num} ${name}`,
    avatarAlt: (name: string) => `Avatar option ${name}`,
    wallpaperAlt: (name: string) => `Wallpaper: ${name}`,
    shots: {
      limine: [
        "Limine boot menu",
        "Limine boot menu on a dark green background with the 40C3 logo bottom right and a row of palette pixels",
      ],
      splash: [
        "Plymouth boot splash",
        "Boot splash: green 40C3 Model Citizens logo above a pixel loader filling in the eight 40C3 colours",
      ],
      luks: [
        "LUKS2 disk unlock",
        "Disk unlock prompt in a terminal-style panel titled LUKS2 encrypted volume, pixel padlock, passphrase field with pixel bullets, Luckycat and Blahaj on either side",
      ],
      luksCaps: [
        "LUKS with caps lock",
        "The same unlock prompt with an amber CAPS LOCK ON badge below the field",
      ],
      greeter: [
        "Login screen (greetd + Dux greeter)",
        "Login screen: 40C3 logo, a panel titled AUTH citizen access with avatar and password field, clock and date top right",
      ],
      lock: [
        "Lock screen (shown in the layout editor)",
        "Lock screen with the same panel, smaller avatar and password row, editor controls visible",
      ],
      greeting: [
        "fish greeting: hardware + congress gimmicks",
        "Terminal greeting: pixel 40C3 logo, hardware facts, countdown bar to doors open, hacker ethic of the day, a random citizen, an easter egg line, then a green fish prompt",
      ],
      fzf: [
        "fzf picker",
        "fzf fuzzy finder with green prompt, teal match count and highlighted matches",
      ],
      nvimDashboard: [
        "LazyVim dashboard",
        "LazyVim start screen with the 40C3 block logo and menu keys in amber",
      ],
      nvimCode: [
        "LazyVim editing Python",
        "Neovim editing Python: green keywords, amber strings, teal functions, dim green comments",
      ],
      bat: [
        "bat",
        "bat printing a shell script with line numbers in the 40C3 colours",
      ],
      ranger: [
        "ranger",
        "ranger file manager with green folders, a green selection bar and dark green borders",
      ],
      btop: [
        "btop",
        "btop resource monitor with green boxes and graphs going from green to amber to rose",
      ],
    },
    installRows: [
      ["Dux shell", "dux/theme.json", "~/.config/dms/themes/40c3/theme.json"],
      [
        "Terminals",
        "terminals/",
        "kitty include · ghostty theme = 40c3 · alacritty import",
      ],
      ["Hermes", "hermes/40c3.yaml", "hermes config set display.skin 40c3"],
      ["fish + fzf", "fish/40c3.fish", "~/.config/fish/conf.d/"],
      ["Greeting", "fastfetch/", "~/.config/fastfetch/"],
      ["Qt / KDE", "qt/", "color-schemes + qt6ct palette"],
      [
        "Icons / cursor",
        "icons/build.sh · cursor/build.sh",
        "builds into ~/.local/share/icons",
      ],
      ["TUI tools", "btop/ · micro/ · bat/ · ranger/", "see themes/README.md"],
      ["LazyVim", "nvim/40c3.lua", "~/.config/nvim/lua/plugins/"],
      [
        "Zen browser",
        "zen/userChrome.css",
        "profile chrome/ + dms-zen.css link",
      ],
      ["Boot + LUKS + greeter", "boot/", "sudo themes/boot/install.sh"],
      ["Login + lock layout", "lock/", "python3 themes/lock/apply.py"],
      [
        "Profile picture",
        "avatar/40c3-avatar.png",
        "~/.face + AccountsService",
      ],
      ["Wallpapers", "wallpapers/", "dms ipc call wallpaper set <png>"],
    ],
  },
};

/** The shape of the site dictionaries (German must match it key for key). */
export type SiteMessages = typeof en;

const de: SiteMessages = {
  pages: {
    kit: {
      label: "UI-Kit",
      title: "40C3 / Citizen-UI-Kit",
      description:
        "Ein unabhängiges 40C3-React-Kit: Interfaces für Citizens bauen, nicht für Modelle.",
    },
    generator: {
      label: "Citizen-Generator",
      title: "40C3 / Citizen-Generator",
      description:
        "Bau dir deinen eigenen 40C3 Model Citizen aus den offiziellen Teilen und nimm ihn mit: als SVG, PNG oder animierten Fediverse-Avatar.",
    },
    desktop: {
      label: "Desktop-Theme",
      title: "40C3 / Desktop-Theme",
      description:
        "Ein inoffizielles 40C3-Model-Citizens-Theme für den ganzen Linux-Desktop: Boot, Festplatten-Entsperrung, Login, Shell, Editoren und mehr.",
    },
  },
  shell: {
    skip: "Zum Inhalt springen",
    pagesNav: "Seiten",
    theme: {
      light: "Zum hellen Modus wechseln",
      dark: "Zum dunklen Modus wechseln",
    },
    language: "Sprache / Language",
    languageNames: { en: "English", de: "Deutsch" },
    heartOfGold: "Herz aus Gold · Unwahrscheinlichkeit 2",
    heartOfGoldOdds: "276.709",
    heartOfGoldTail: " : 1",
    land: "Esc zum Landen",
    source: "Source-Code auf GitHub: Senci/40c3",
    sourceLink: "Quellcode auf GitHub",
    madeAt: ["Gebaut in Hamburg, im Hackerspace", ", Untergrund seit 2018."],
    footer: {
      harmless: "Weitgehend harmlos. Antwort:",
      answerTitle:
        "Die Antwort auf die Frage nach dem Leben, dem Universum und dem ganzen Rest",
      question: ". Frage: wird noch berechnet.",
      independent:
        "Unabhängige Community-Arbeit, nicht vom CCC abgesegnet. Code: MIT.",
      example: "Standalone-CSS-Beispiel",
      credits: {
        kit: "Offizielles Artwork CC0; Fonts und Lucide-Glyphen behalten ihre eigenen Lizenzen.",
        generator:
          "Citizen-Teile, Icons und Muster: 40C3-Designteam, CC0. Die Platzierung der Teile folgt dem Citizen Creator von sebastian-tschen (CC0). GIF-Encoding: gifenc (MIT).",
        desktop:
          "Offizielles Artwork CC0; Fonts, Bibata-Cursor (GPL-3.0) und Lucide-Glyphen behalten ihre eigenen Lizenzen.",
      },
    },
    update: {
      updateTitle: "Neuer Build im Orbit.",
      updateBody:
        "Neu laden zum Einsteigen; bis dahin läuft diese Seite einfach weiter.",
      reload: "Neu laden",
      later: "Später",
      offlineTitle: "Macht\u2019s gut, und danke für den Fisch.",
      offlineBody:
        "Du bist offline; schon geöffnete Seiten funktionieren weiter.",
      onlineTitle: "Die Fische sind zurück.",
      onlineBody: "Wieder online.",
    },
    install: {
      label: "App installieren",
      title: "Installiert sich als Offline-App. Handtuch nicht inklusive.",
    },
    loading: {
      panic: "Keine Panik.",
      loading: "Citizens werden zusammengeschraubt…",
      failed: "Diese Seite wollte nicht laden.",
      marvin:
        "\u201eEin Gehirn so groß wie ein Planet, und man lässt mich einen Citizen rendern.\u201c",
      marvinBy: "— Marvin, vermutlich offline",
      hint: "Vielleicht bist du offline, oder die Seite wurde inzwischen aktualisiert.",
      reload: "Neu laden",
    },
    hero: {
      edit: "Im Generator bearbeiten",
      editTitle: "Ab auf die Werkbank mit diesem Citizen",
      improbable: "Angetrieben vom Unendlichen Unwahrscheinlichkeitsdrive",
      alt: "Ein zufälliger Model Citizen, bei jedem Besuch ein neuer",
    },
    crowd: {
      slot: "Citizen-Parade",
      label: "Eine Parade von Model Citizens zieht vorbei",
    },
    usage: {
      code: (label: string) => `Code: ${label}`,
      copy: (label: string) => `${label} kopieren`,
      button: "Kopieren",
      copied: "In die Zwischenablage kopiert.",
      failed:
        "Zwischenablage nicht verfügbar. Markier den Code oben und kopier ihn selbst.",
    },
  },
  kit: {
    eyebrow: "40C3 / MODEL CITIZENS / COMMUNITY-REACT-KIT",
    title: ["Schwer", "zu fassen."],
    description:
      "Ein Interface-Kit aus React und TypeScript im 40C3-Stil: Buttons, Formulare, Regler, Lightbox, Citizens und 100 offizielle Grafiken.",
    tagline: "Interfaces für Menschen, die Systeme hinterfragen.",
    getKit: "Kit holen",
    browse: "Komponenten ansehen",
    note: "Lokale Assets. Zur Laufzeit null Requests an fremde Hosts.",
    fig: "FIG. 42 / EIN GUTER CITIZEN?",
    tag: "VERWEIGERE DEN DEFAULT.",
    towel: "Handtuchtag. Du weißt, wo deins ist.",
    spec: [
      "REACT 19 + TYPESCRIPT",
      "100 OFFIZIELLE SVGS",
      "TASTATUR ZUERST",
      "HELL ↔ DUNKEL",
    ],
    installEyebrow: "00 / INSTALLATION",
    installTitle: "Kit holen. Drei Befehle.",
    steps: {
      pack: ["Packen", "Privat und rein lokal: keine Registry, kein CDN."],
      add: ["Einbinden", "React 19 und ReactDOM 19 sind Peer-Dependencies."],
      use: [
        "Loslegen",
        "Das CSS einmal importieren. Fonts und Artwork sind dabei.",
      ],
    },
    stepLabels: {
      pack: "Pack-Befehl",
      add: "Add-Befehl",
      use: "Import-Beispiel",
    },
    tabsLabel: "Bereiche des Kits",
    tabs: {
      components: "Komponenten",
      inputs: "Eingaben",
      motion: "Bewegung",
      citizens: "Citizens",
      graphics: "Grafiken",
      foundations: "Grundlagen",
    },
    components: {
      eyebrow: "01 / DIE BAUTEILE",
      title: "Jedes Teil auf der Werkbank.",
      aside: "Semantik zuerst. Scharfkantig ab Werk.",
      intro:
        "Alle Komponenten und Hooks, die @40c3/react exportiert: eine Live-Vorschau, ein kopierbarer Import und die Props, wie die TypeScript-Typen sie deklarieren. Die Tabs Eingaben, Bewegung und Citizens gehen tiefer.",
      count: (n: number) => `${n} Exporte`,
      label: "Komponentenkatalog",
      index: "Komponentenverzeichnis",
      search: "Komponenten durchsuchen",
      searchHint: "Name, Zweck oder Prop, z. B. onChange oder Rückgängig.",
      placeholder: "Slider, Farbe, aria…",
      results: (shown: number, total: number) =>
        shown === total
          ? `Alle ${total} Exporte`
          : `${shown} von ${total} Exporten passen`,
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
      },
      link: (name: string) => `Link zu ${name}`,
      entries: {
        Button: {
          purpose:
            "Die Grundaktion: gefüllt als Hauptaktion oder umrandet als Nebenaktion.",
          a11y: 'Ein nativer <button>: Enter und Leertaste lösen ihn aus. Standard ist type="button", er schickt also nie versehentlich ein Formular ab.',
        },
        IconButton: {
          purpose:
            "Ein quadratischer Button nur mit Glyphe, aber immer mit Namen.",
          a11y: "`label` ist Pflicht und wird zum zugänglichen Namen; die Glyphe selbst ist ausgeblendet.",
        },
        LockToggle: {
          purpose:
            "Beim Würfeln behalten: ein Schloss, gedrückt oder nicht, mit Tooltip.",
          a11y: "aria-pressed true, false oder mixed; der Name bleibt gleich, nur der Zustand wechselt. 44 px auf Touch.",
        },
        CornerLink: {
          purpose:
            "Eine umgeknickte Seitenecke als Link, die klassische Fork-me-Ecke.",
          a11y: "Ein echter Link mit `label` als Name und Titel. Beginn das Label mit dem `tag`-Text, damit Sprachsteuerung sagen kann, was sie sieht.",
        },
        FormControl: {
          purpose: "Ein beschriftetes Textfeld mit Hinweis und Fehlertext.",
          a11y: "Label, Hinweis und Fehler hängen über for/id und aria-describedby am Feld; ein Fehler setzt aria-invalid.",
        },
        Toggle: {
          purpose: "Ein Schalter für Einstellungen, die sofort greifen.",
          a11y: 'Eine native Checkbox mit role="switch": Leertaste schaltet.',
        },
        Slider: {
          purpose:
            "Ein Wert auf einer Skala, mit Rastern, Anzeige und Zurücksetzen.",
          a11y: "Pfeile gehen einen Schritt, Shift+Pfeil und Bild auf/ab springen, Pos1/Ende an die Enden, Escape beim Ziehen stellt zurück.",
        },
        NumberField: {
          purpose:
            "Eine genaue Zahl: tippen, schrittweise ändern oder am Label ziehen.",
          a11y: 'role="spinbutton" mit Begrenzung; Pfeile, Shift (groß), Alt (klein), Bild auf/ab, Pos1/Ende. −/+-Buttons auf Touch.',
        },
        SegmentedControl: {
          purpose:
            "Zwei bis fünf Optionen, die sich ausschließen, nebeneinander.",
          a11y: "Native Radios: ein Tab-Stopp, Pfeile wechseln und wählen. Die Wahl ist gefüllt und unterstrichen, nicht nur farbig.",
        },
        ChipGroup: {
          purpose: "Mehrere von wenigen Optionen als drückbare Chips wählen.",
          a11y: "Jeder Chip ist ein Button mit aria-pressed; die Gruppe ist beschriftet.",
        },
        Stepper: {
          purpose: "Eine Auswahlliste mit Zurück/Weiter-Buttons, die umlaufen.",
          a11y: "Ein natives <select> plus zwei beschriftete Buttons (‹ zurück, › weiter).",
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
          purpose:
            "Ein scharf gerahmter Abschnitt für zusammengehörige Inhalte.",
          a11y: "Eine <section>: gib ihr eine Überschrift oder aria-label, dann zählt sie als Region.",
        },
        Icon: {
          purpose:
            "35 Lucide-Glyphen, offline gebündelt, in der aktuellen Textfarbe.",
          a11y: 'Dekorativ und aria-hidden, außer du gibst `label` mit, dann wird sie role="img".',
        },
        Kbd: {
          purpose: "Eine Tastenkappe für Shortcuts und Hilfetafeln.",
          a11y: "Ein natives <kbd>: Screenreader lesen den Tastennamen.",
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
          a11y: 'role="toolbar" mit einem Tab-Stopp; Links/Rechts/Pos1/Ende wechseln zwischen den Buttons.',
        },
        Tooltip: {
          purpose:
            "Ein kurzer Hinweis neben einem Bedienelement, nie der einzige Text.",
          a11y: "Öffnet bei Hover, Tastaturfokus oder langem Druck, nie bei Klick; Escape schließt. Der Auslöser wird von ihm beschrieben.",
        },
        Lightbox: {
          purpose:
            "Ein modaler Bildbetrachter mit Zoom, Verschieben, vim-Tasten und Zwischenablage.",
          a11y: "Ein nativer modaler <dialog>, die Seite dahinter ist also inaktiv; Escape, q oder Zurück schließen. j/k weiter/zurück, + / − zoomen, ? zeigt alle Tasten.",
        },
        ZoomPan: {
          purpose: "Ein verschieb- und zoombarer Bildausschnitt für sich.",
          a11y: "Mausrad oder Pinch zoomt um den Zeiger, Ziehen verschiebt, Doppelklick schaltet 2×. Gib Tastaturnutzern Buttons dazu.",
        },
        Citizen: {
          purpose:
            "Ein Model Citizen, aus den offiziellen Teilen zu einem Bild zusammengesetzt.",
          a11y: "Ein <img> mit deinem Alt-Text; die Leerlauf-Animation stoppt bei reduzierter Bewegung.",
        },
        ShuffleCitizen: {
          purpose:
            "Ein zufälliger Citizen mit einarmigem Banditen als Würfel-Button.",
          a11y: "Das Ergebnis wird in einer höflichen Live-Region angesagt; reduzierte Bewegung bekommt statt der Walze eine kurze Überblendung.",
        },
        CitizenCrowd: {
          purpose:
            "Ein endloses Band generierter Citizens, die vorbeimarschieren.",
          a11y: "Dekorativ, außer beschriftet. Mit `onSelect` ist jeder Citizen ein Button, und Hover oder Fokus hält das Band an.",
        },
        Blinkenlights: {
          purpose:
            "Eine Pixel-LED-Wand: Lauftext, Game of Life, ein Herz oder Funkeln.",
          a11y: 'role="img" mit `label`, sonst ausgeblendet. Stoppt außer Sicht und zeigt bei reduzierter Bewegung ein Standbild.',
        },
        CircuitPulse: {
          purpose: "Lichtpakete rasen über ein offizielles Platinenmuster.",
          a11y: "Dekorativ, außer beschriftet; still bei reduzierter Bewegung.",
        },
        Chaospost: {
          purpose:
            "Rohrpost: eine Kapsel schießt von einer Station zur nächsten.",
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
          a11y: "Strg+Z / Strg+Shift+Z bindest du selbst, und mit canUndo / canRedo schaltest du die Buttons ab.",
        },
        useShuffle: {
          purpose:
            "Die Würfelwalze hinter ShuffleCitizen, für deine eigenen Citizen-Vorschauen.",
          a11y: "Steck `announcement` in eine höfliche Live-Region; `reduced` sagt dir, dass die Walze ausfällt.",
        },
        useLightbox: {
          purpose:
            "Zustand und Auslöser-Props für Vorschaubilder, die eine Lightbox öffnen.",
          a11y: 'Auslöser sind native Buttons mit aria-haspopup="dialog".',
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
          a11y: "Setz <html lang> passend, damit Screenreader die richtige Stimme wählen.",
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
        toolNames: ["Terminal", "Tastatur", "Pipette", "Würfel"],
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
        zoomAlt: "Barbara, ein offizieller Citizen",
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
    },
    foundations: {
      eyebrow: "05 / GRUNDLAGEN",
      title: "Ein Terminal. Mit Charakter.",
      badge: "Styleguide v1.4",
      typeTitle: "Schrift mit Haltung",
      typeBold: "Hack Bold / Labels und Zwischentitel",
      typeNote:
        "Nur lokale WOFF2. Jersey 10 für Überschriften, Hack für lesbaren, linksbündigen Text. Der Styleguide empfiehlt .025em Laufweite und gerahmte Überschriften.",
      colorTitle: "Farbe ist ein Signal, keine Abkürzung.",
      colorNote:
        "A/B-Textpaare tauschen im hellen Modus die Rollen. Grüne Aktionen behalten in beiden Themes dunklen Text. Zustände stehen immer auch als Text da.",
      glyphs: "Community-UI-Glyphen / Lucide via Iconify",
      iconUsage: "Icon-Beispiel",
      iconNote:
        "Offline-Auswahl aus @iconify-json/lucide 1.2.166. ISC / MIT (Feather); siehe mitgelieferte Lizenzen. Offizielle Icons_Deco-Assets gehören in die Grafiksammlung, nicht in dieses Set.",
      bannerTitle: "Offizielles Ankündigungsbanner",
      bannerAlt: "Offizielle Ankündigung von 40C3 Model Citizens",
      bannerUsage: "Banner-Beispiel",
      pdfNote:
        "PDF, physische Seiten 3–4: Schrift / sRGB. Seiten 9–11: Interfaces / Barrierefreiheit. Seiten 12–17: Citizens, Styling, Muster, Deko und Logos. Diese Komponenten sind Community-Arbeit, nicht vom CCC abgesegnet.",
    },
    gallery: {
      label: "Galerie der offiziellen Grafiken",
      eyebrow: "04 / BILDSPRACHE",
      title: "Citizens statt Stockfotos.",
      badge: "Offizielle Assets · CC0",
      intro:
        "Unverändertes Original-Artwork aus dem Designpaket des Congress. Die Community-Glyphen sind ein eigenes Lucide-Subset, keine offiziellen Congress-Icons.",
      search: "Grafiken suchen",
      placeholder: "Probier bip, Fairydust oder Pattern…",
      collection: "Sammlung",
      all: "Alle",
      previewOn: { pale: "Auf Hell ansehen", dark: "Auf Dunkel ansehen" },
      previewNote:
        "Wechsle den Untergrund, um dunkles oder helles Artwork zu prüfen.",
      count: (n: number) => `${n} ${n === 1 ? "Grafik" : "Grafiken"}`,
      zoom: (name: string) => `Vergrößern: ${name}`,
      caption: (asset: string) => `${asset} · offizielles 40C3-Artwork, CC0`,
      usage: (name: string) => `Beispiel für ${name}`,
      banner: "Banner",
      empty:
        "Keine Treffer. Versuch einen anderen Namen oder eine andere Sammlung.",
      viewer: "Artwork-Betrachter",
    },
    citizens: {
      officialAlt: (name: string) => `${name}, ein offizieller Citizen`,
      eyebrow: "03 / CITIZEN-TEILE",
      title: "Bau dir einen Citizen. Sprenge die Form.",
      badge: "77 offizielle Teile · CC0",
      intro: [
        "setzt die offiziellen Citizen-Creator-Teile zu einem Bild zusammen; die Regler drumherum sind ganz normale Kit-Komponenten, die du für alles nehmen kannst. Die komplette Werkbank steht im",
        "Citizen-Generator",
        ".",
      ],
      demoAlt: "Ein Citizen aus offiziellen Teilen",
      citizenUsage: "Citizen-Beispiel",
      head: "Kopf",
      headDeco: "Kopf-Deko",
      skin: "Haut",
      animate: "Animieren",
      laptop: "Laptop mit Stickern",
      controlsUsage: "Regler-Beispiel",
      lookCloser: "Schau genauer hin.",
      lightbox: [
        "besteht aus",
        ",",
        "und",
        ": Mausrad, Pinch oder Tasten zum Zoomen, Ziehen zum Schieben und Vim-Muskelgedächtnis für den Rest —",
        "schieben,",
        "blättern,",
        "yankt das Bild,",
        "öffnet eine Befehlszeile,",
        "zeigt den Rest.",
      ],
      openCitizen: "Citizen öffnen",
      lightboxUsage: "Lightbox-Beispiel",
      viewer: "Citizen-Betrachter",
    },
    inputs: {
      eyebrow: "02 / REGLER",
      title: "Dreh an den Knöpfen. Mach's rückgängig.",
      badge: "6 Eingaben · 2 Hooks",
      lead: [
        "Jeder Regler hier ist live und steuert den Citizen. Jedes Ziehen ist genau ein Undo-Schritt:",
        "macht rückgängig,",
        "stellt wieder her. Doppelklick aufs Label setzt zurück.",
      ],
      ctrl: "Strg",
      fig: "FIG. 42 / Versuchsperson",
      history: "Verlauf",
      undo: "Rückgängig",
      redo: "Wiederholen",
      alt: "Die Versuchsperson, geformt von den Reglern",
      tilt: "Neigung",
      size: "Größe",
      backdrop: "Hintergrund",
      offset: "Kopfversatz",
      headX: "Kopf X",
      headY: "Kopf Y",
      skin: "Haut",
      outline: "Kontur",
      head: "Kopf",
      plain: "Schlicht",
      circuit: "Platine",
      improbable: "Angetrieben vom Unendlichen Unwahrscheinlichkeitsdrive",
      rolled: (n: number) => `${n}× gewürfelt`,
      improbableBadge: "Unwahrscheinlich",
      reroll: "Neu würfeln",
      shuffledAlt: "Ein ausgewürfelter Citizen",
      shuffleNote:
        "Der Unendliche Unwahrscheinlichkeitsdrive im Citizen-Format. Jeder Wurf ist eine frische Spec aus den offiziellen Teilen.",
      usage: (name: string) => `${name}-Beispiel`,
      recipes: {
        Slider: [
          "Eine Zahl auf einem nativen Range-Input. Ticks rasten beim Ziehen ein.",
          "Pfeile steppen · Shift/Bild↑ ×10 · Pos1/Ende · Esc stellt wieder her",
        ],
        NumberField: [
          "Ein Spinbutton zum Tippen, Steppen oder Scrubben am Label.",
          "Pfeile · Shift ×10 · Alt ÷10 · Enter übernimmt",
        ],
        ColorPicker: [
          "Erst die 14 offiziellen Farben; HSV, Hex und Pipette auf Wunsch.",
          "Pfeile laufen durch die Farbfelder · Eigene Farbe öffnet den Editor",
        ],
        SegmentedControl: [
          "Zwei bis fünf exklusive Optionen als Radios; die Auswahl ist gefüllt und unterstrichen.",
          "Ein Tab-Stopp · Pfeile bewegen und wählen",
        ],
        XYPad: [
          "Zwei Achsen auf einmal. Ziehen, klicken oder die X/Y-Felder darunter nutzen.",
          "Pfeile bewegen · Shift ×10 · Doppelklick setzt zurück",
        ],
        OptionGrid: [
          "Vorschaukacheln als Radios, mit multiple als Checkboxen.",
          "Ein Tab-Stopp · Pfeile bewegen",
        ],
        useHistory: [
          "Undo/Redo für jeden Wert. Live-Ziehen ersetzt; onChangeEnd schreibt einen Schritt.",
          "Strg+Z / Strg+Shift+Z verdrahtest du selbst",
        ],
        ShuffleCitizen: [
          "Ein zufälliger Citizen plus Slotmachine-Walze. Bei reduzierter Bewegung gibt's eine Überblendung.",
          "Ein ganz normaler Button · das Ergebnis wird höflich angesagt",
        ],
      },
    },
    motion: {
      label: "Bewegte Loops",
      eyebrow: "05 / BEWEGUNG",
      title: "Dinge, die blinken.",
      reduced: "Reduzierte Bewegung: Standbilder",
      loops: "Loops",
      intro: [
        "Nahtlose Loops für die Hackerszene. Es bewegen sich nur transform und opacity; jeder Loop pausiert außerhalb des Sichtfelds, in versteckten Tabs und bei reduzierter Bewegung. Rein dekorativ, solange du kein",
        " mitgibst.",
      ],
      play: "Alle Loops abspielen",
      pause: "Alle Loops pausieren",
      newCrowd: "Neue Parade",
      crowdLabel: "Eine Parade von Model Citizens zieht vorbei",
      picked: (head: string, body: string) =>
        `Citizen gewählt: ${head} auf ${body}. Ab auf die Werkbank.`,
      patterns: "Blinkenlights-Muster",
      usage: (title: string) => `${title}-Beispiel`,
      notes: {
        CitizenCrowd:
          "Generierte Citizens marschieren im Gleichschritt vorbei; ab und zu hüpft oder schwankt einer. Mit onSelect wird jeder zum Button: Hover oder Fokus hält das Band an.",
        Blinkenlights:
          "Eine LED-Wand nach Project Blinkenlights: Lauftext, Game of Life, Blinkenheart, Funkeln.",
        CircuitPulse:
          "Daten auf der Leitung: Lichtpakete laufen das offizielle Platinenmuster entlang, das als Maske dient.",
        Chaospost:
          "Rohrpost: Die Chaospost-Kapsel schießt von Station zu Station, der Empfänger blinkt, und alles von vorn.",
        TypeLine:
          "Ein Terminal, das Zeilen tippt, stehen lässt und wieder löscht. Screenreader bekommen alle Zeilen auf einmal.",
        Sparkles:
          "Offizielle Star-Funken und Badge-LED-Pixel funkeln in Stufen; im Overlay-Modus hinter dem Inhalt.",
      },
    },
  },
  desktop: {
    eyebrow: "40C3 / MODEL CITIZENS / LINUX-DESKTOP-THEME",
    title: ["Vom Boot", "zum Citizen."],
    description: [
      "Eine Palette vom Einschaltknopf bis zum Prompt: Bootmenü, Festplatten-Entsperrung, Login, Sperrbildschirm, Shell, Terminals, Editoren, Icons, Cursor und dein eigenes Gesicht.",
      "Gebaut für CachyOS + Hyprland + die Dux-Shell. Alles liegt in",
      ".",
    ],
    installIt: "Installieren",
    unofficial: [
      "Inoffizielles Community-Theme.",
      "Offizielles Artwork CC0, nicht vom CCC abgesegnet.",
    ],
    fig: "FIG. 00 / EIN CITIZEN, IRGENDEIN CITIZEN",
    spec: ["BOOT + LUKS", "LOGIN + SPERRE", "SHELL + TUI", "APPS + GESICHT"],
    jumpList: "Auf dieser Seite",
    jumps: {
      boot: "Boot",
      session: "Login",
      shell: "Shell",
      tools: "Tools",
      face: "Avatare",
      walls: "Hintergründe",
      downloads: "Downloads",
      install: "Installation",
    },
    pictures: (n: number) => `${n} Bilder`,
    zoom: (title: string) => `Vergrößern: ${title}`,
    viewer: "Screenshot-Betrachter",
    sections: {
      boot: {
        index: "01 / STROM AN",
        title: "Bevor der Kernel Hallo sagt.",
        lead: "Das Bootmenü bekommt die 40C3-Palette und das Wallpaper. Der Plymouth-Splash zeigt das Logo mit einem Pixel-Loader in den acht offiziellen Farben, und dasselbe Theme zeichnet die Abfrage zum Entsperren der Festplatte: ein Panel im Terminal-Look mit Pixel-Vorhängeschloss, eckigen Punkten und zwei Citizens als Wache. Die weiße Passphrase-Zeile darunter ist Text von systemd selbst und lässt sich nicht umstylen.",
        usage: "Boot-Installation",
      },
      session: {
        index: "02 / WER DA?",
        title: "Login und Sperre, ein Panel.",
        lead: "Login und Sperrbildschirm teilen sich das LUKS-Panel als Hintergrund. Uhr, Datum und Passwortfeld von Dux sitzen in seinen Slots. Ein kleiner Wrapper schaltet den eingebauten Blur des Greeters ab, damit das Panel scharf bleibt; der Sperrbildschirm zeichnet die Avatar-Zeile kleiner als der Greeter.",
        usage: "Sperr-Layout",
      },
      shell: {
        index: "03 / PROMPT",
        title: "Eine Shell mit Meinung.",
        lead: "Jedes neue Terminal begrüßt dich mit Hardware-Fakten und einem Congress-Block: Countdown bis Einlass, die Hackerethik des Tages, ein zufälliger offizieller Citizen, die Jahre seit dem 1C3 und eins von einundfünfzig Easter Eggs. Manche tauchen nur um 13:37 auf, um 23:23, gegen vier Uhr morgens, an Tag eins oder mit einer Chance von 1 zu 42. Pure-Prompt, Syntax-Highlighting, Completion-Pager und fzf nutzen alle die Palette.",
      },
      tools: {
        index: "04 / WERKZEUG",
        title: "Grün, wo es zählt.",
        lead: "LazyVim behält die Plugin-Abdeckung von tokyonight, nur mit 40C3-Farben und einem 40C3-Dashboard. bat, micro, ranger und btop bekommen passende Themes; ranger nimmt die Terminalpalette und folgt so dem Terminal-Theme.",
      },
      face: {
        index: "05 / GESICHT",
        title: "Such dir einen Citizen aus.",
        badge: "Citizen-Creator-Teile · CC0",
        lead: "Das Profilbild ist ein Citizen aus dem 40C3 Citizen Creator, aufgehübscht mit dem offiziellen Einhorn-Horn, roten Bäckchen und einem Laptop voller Deko-Icon-Sticker. Sechzehn weitere Citizens stammen aus denselben Teilen.",
      },
      walls: { index: "06 / HINTERGRUND", title: "Hintergrundbilder." },
      downloads: {
        index: "07 / DOWNLOAD",
        title: "Fertig gepackt. Ohne Klonen.",
        badge: "GitHub-Release",
        lead: "Alles, was nicht gebaut werden muss, liegt fertig gepackt im Release: herunterladen, entpacken, einstellen. Jedes Archiv bringt eine README mit den Schritten mit; die Prüfsummen liegen daneben.",
        size: "Größe",
        license: "Lizenz",
        download: (file: string) => `${file} herunterladen`,
        checksums: "Mit SHA256SUMS prüfen",
        release: "Alle Dateien und Release-Notes",
        usage: "Cursor-Installation",
        icons:
          "Icons sind nicht dabei: dux-icons baut sie aus deiner eigenen Palette und leiht sich App-Glyphen aus den Icon-Themes auf deinem Rechner, also icons/build.sh ausführen.",
        assets: {
          cursor: [
            "Cursor",
            "Bibata Modern in 40C3-Grün: XCursor und Hyprcursor, mit LICENSE und NOTICE",
            "GPL-3.0 (Bibata)",
          ],
          wallpapers: [
            "Hintergrundbilder",
            "Vier Hintergründe in 1920 \u00d7 1200, das Login-/Sperr-Panel und das Profilbild als PNG und Endlos-GIF",
            "Artwork CC0",
          ],
          terminals: [
            "Terminals + Apps",
            "ghostty, kitty, alacritty, fish + fzf, die Begrüßung, btop, bat, micro, ranger, LazyVim, Qt, Zen, Dux und Hermes",
            "MIT",
          ],
          bootLock: [
            "Boot + Sperre",
            "Plymouth-Splash und LUKS-Abfrage, Limine-Farben, Login- und Sperr-Layout; install.sh und apply.py mit --undo",
            "MIT \u00b7 Artwork CC0",
          ],
        },
      },
      install: {
        index: "08 / INSTALLATION",
        title: "Nimm's mit nach Hause.",
        lead: [
          "Jedes Ziel hat einen eigenen Ordner mit der Datei zum Kopieren oder einem Skript zum Ausführen. Geänderte Configs werden mit der Endung",
          "gesichert; Teile, die root gehören, bringen",
          " mit.",
        ],
        clone: "Klonen",
        table: "Installationsübersicht (scrollt seitwärts)",
        head: ["Ziel", "Quelle", "Kommt nach / ausführen"],
      },
    },
    profile: {
      title: "Profilbild",
      alt: "Profilbild: ein grüner Einhorn-Citizen mit Katzenohren und roten Bäckchen auf lila Kachel, hinter einem dunklen Laptop voller 40C3-Sticker",
      caption: "das Profilbild: ein Citizen, gehörnt",
    },
    avatarTitle: (num: string, name: string) => `Avatar #${num} ${name}`,
    avatarAlt: (name: string) => `Avatar-Option ${name}`,
    wallpaperAlt: (name: string) => `Hintergrundbild: ${name}`,
    shots: {
      limine: [
        "Limine-Bootmenü",
        "Limine-Bootmenü auf dunkelgrünem Grund mit dem 40C3-Logo unten rechts und einer Reihe Palettenpixel",
      ],
      splash: [
        "Plymouth-Bootsplash",
        "Bootsplash: grünes 40C3-Model-Citizens-Logo über einem Pixel-Loader, der sich mit den acht 40C3-Farben füllt",
      ],
      luks: [
        "LUKS2-Entsperrung",
        "Entsperr-Abfrage in einem Terminal-Panel mit dem Titel LUKS2 encrypted volume, Pixel-Vorhängeschloss, Passphrase-Feld mit Pixelpunkten, links und rechts Luckycat und Blåhaj",
      ],
      luksCaps: [
        "LUKS mit Feststelltaste",
        "Dieselbe Abfrage mit einem bernsteinfarbenen CAPS-LOCK-ON-Badge unter dem Feld",
      ],
      greeter: [
        "Login (greetd + Dux-Greeter)",
        "Login-Bildschirm: 40C3-Logo, ein Panel mit dem Titel AUTH citizen access mit Avatar und Passwortfeld, Uhr und Datum oben rechts",
      ],
      lock: [
        "Sperrbildschirm (im Layout-Editor)",
        "Sperrbildschirm mit demselben Panel, kleinerem Avatar und Passwortzeile, Editor-Steuerung sichtbar",
      ],
      greeting: [
        "fish-Begrüßung: Hardware + Congress-Gimmicks",
        "Terminal-Begrüßung: Pixel-40C3-Logo, Hardware-Fakten, Countdown bis Einlass, Hackerethik des Tages, ein zufälliger Citizen, eine Easter-Egg-Zeile, dann ein grüner fish-Prompt",
      ],
      fzf: [
        "fzf-Auswahl",
        "fzf-Fuzzy-Finder mit grünem Prompt, türkiser Trefferzahl und hervorgehobenen Treffern",
      ],
      nvimDashboard: [
        "LazyVim-Dashboard",
        "LazyVim-Startbildschirm mit dem 40C3-Blocklogo und Menütasten in Bernstein",
      ],
      nvimCode: [
        "LazyVim mit Python",
        "Neovim mit Python: grüne Keywords, bernsteinfarbene Strings, türkise Funktionen, gedimmt grüne Kommentare",
      ],
      bat: [
        "bat",
        "bat zeigt ein Shellskript mit Zeilennummern in den 40C3-Farben",
      ],
      ranger: [
        "ranger",
        "Dateimanager ranger mit grünen Ordnern, grünem Auswahlbalken und dunkelgrünen Rahmen",
      ],
      btop: [
        "btop",
        "Ressourcenmonitor btop mit grünen Boxen und Graphen, die von Grün über Bernstein nach Rosa laufen",
      ],
    },
    installRows: [
      ["Dux-Shell", "dux/theme.json", "~/.config/dms/themes/40c3/theme.json"],
      [
        "Terminals",
        "terminals/",
        "kitty include · ghostty theme = 40c3 · alacritty import",
      ],
      ["Hermes", "hermes/40c3.yaml", "hermes config set display.skin 40c3"],
      ["fish + fzf", "fish/40c3.fish", "~/.config/fish/conf.d/"],
      ["Begrüßung", "fastfetch/", "~/.config/fastfetch/"],
      ["Qt / KDE", "qt/", "color-schemes + qt6ct-Palette"],
      [
        "Icons / Cursor",
        "icons/build.sh · cursor/build.sh",
        "baut nach ~/.local/share/icons",
      ],
      [
        "TUI-Tools",
        "btop/ · micro/ · bat/ · ranger/",
        "siehe themes/README.md",
      ],
      ["LazyVim", "nvim/40c3.lua", "~/.config/nvim/lua/plugins/"],
      [
        "Zen-Browser",
        "zen/userChrome.css",
        "Profil-chrome/ + dms-zen.css-Link",
      ],
      ["Boot + LUKS + Greeter", "boot/", "sudo themes/boot/install.sh"],
      ["Login- + Sperr-Layout", "lock/", "python3 themes/lock/apply.py"],
      ["Profilbild", "avatar/40c3-avatar.png", "~/.face + AccountsService"],
      ["Hintergrundbilder", "wallpapers/", "dms ipc call wallpaper set <png>"],
    ],
  },
};

/** Both site dictionaries (exported for the key-parity unit test). */
export const siteMessages: Readonly<Record<Lang, SiteMessages>> = { en, de };

/* ---------- the language store ---------- */

/** `?lang=` > localStorage > navigator.language (de*) > en. */
export function detectLang(): Lang {
  if (typeof window === "undefined") return "en";
  const param = langParam(window.location.search);
  if (param) return param;
  try {
    const stored = localStorage.getItem(LANG_KEY);
    if (isLang(stored)) return stored;
  } catch {
    /* storage blocked: fall through */
  }
  return navigator.language?.toLowerCase().startsWith("de") ? "de" : "en";
}

let current: Lang | null = null;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

/** The site language right now (detected once, then whatever `setLang` chose). */
export function getLang(): Lang {
  return (current ??= detectLang());
}

/** `search` with `lang=<lang>` set and every other parameter kept byte for byte. */
export function withLangParam(search: string, lang: Lang | null): string {
  const parts = search
    .replace(/^\?/, "")
    .split("&")
    .filter((part) => part && !part.startsWith("lang="));
  if (lang) parts.push(`lang=${lang}`);
  return parts.length ? `?${parts.join("&")}` : "";
}

/** The `lang` query parameter of a search string, if it is a known language. */
export function langParam(search: string): Lang | null {
  const value = /(?:^|[?&])lang=([^&]*)/.exec(search)?.[1];
  return isLang(value) ? value : null;
}

/**
 * `<html lang>`, `og:locale` and the canonical URL (`?lang=de` for German, the bare
 * site URL for English) for the current language. Title and description follow in
 * the app, per page.
 */
export function applyLang(lang: Lang) {
  document.documentElement.lang = lang;
  document
    .querySelector('meta[property="og:locale"]')
    ?.setAttribute("content", lang === "de" ? "de_DE" : "en_US");
  const canonical = document.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  );
  if (canonical) {
    const base = canonical.href.split("?")[0] ?? canonical.href;
    canonical.href = lang === "de" ? `${base}?lang=de` : base;
  }
}

/**
 * Switch the site language: remembers it (localStorage `c40-lang`), rewrites
 * `?lang=` with `history.replaceState` (other params such as `?c=` and the hash
 * stay as they are), sets `<html lang>` and re-renders every `useLang()` reader.
 */
export function setLang(lang: Lang) {
  if (!isLang(lang)) return;
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* private mode: the choice lasts for this visit only */
  }
  const url = new URL(window.location.href);
  url.search = withLangParam(url.search, lang);
  if (url.href !== window.location.href)
    history.replaceState(history.state, "", url);
  applyLang(lang);
  if (current === lang) return;
  current = lang;
  listeners.forEach((fn) => fn());
}

/** The current site language; re-renders on `setLang`. */
export function useLang(): Lang {
  return useSyncExternalStore(subscribe, getLang, () => "en");
}

/** Pick the dictionary for the current language: `useMessages({ en, de })`. */
export function useMessages<T>(dictionaries: Readonly<Record<Lang, T>>): T {
  return dictionaries[useLang()];
}

/** The site's own strings (shell, kit, desktop, page meta) in the current language. */
export function useSiteCopy(): SiteMessages {
  return useMessages(siteMessages);
}
