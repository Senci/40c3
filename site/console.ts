// Nerdy devtools extras: a one-time console banner and `window.c40`.
// Installed once from site/main.tsx (an explicit call: package.json marks
// non-CSS modules side-effect free, so a bare import would be tree-shaken). Everything here is console.log/info only,
// so the browser tests' console-error checks never see it.
//
// Window events (listen with `window.addEventListener`):
//   "c40:shuffle"        c40.shuffle() navigates to #/generator, then fires
//                        this (no detail). The generator page may listen and
//                        reroll its citizen. It fires right away when already
//                        on the generator, else after the hashchange plus a
//                        short delay so the lazy page chunk can mount.
//   "c40:heart-of-gold"  c40.heartOfGold(on?) fires this with detail { on }.
//                        The shell may listen and toggle a CRT mode.
import { version as packageVersion } from "../package.json";
import { getLang, isLang, langs, setLang, type Lang } from "./i18n";

const repo = "https://github.com/Senci/40c3";
const mastodon = "https://chaos.social/@senci";
const site = "https://senci.github.io/40c3/";

const green = "#75b54b";
const dark = "#031202";
const pale = "#dfeed5";
const box = `color:${green};background:${dark};font-family:Hack,monospace;`;
const big = `${box}font-size:15px;font-weight:bold;padding:2px 8px;`;
const text = `${box}padding:2px 8px;`;
const hint = `color:${dark};background:${green};font-family:Hack,monospace;font-weight:bold;padding:2px 8px;`;

const art = String.raw`
   ___   ___   ___ ____       .-"""-.
  / / | / _ \ / __|__ /      / .-. .-\    MODEL_
 / /| || (_) | (__ |_ \     |  (o) (o)|   CITIZENS
/_/ |_| \___/ \___|___/     |    ^    |
                             \  '-'  /    40th Chaos
                              '-...-'     Communication Congress`;

const towelArt = String.raw`
   ________________________
  |\______________________/|
  ||  |  |  |  |  |  |  |  ||
  ||  |  |  |  |  |  |  |  ||
  ||__|__|__|__|__|__|__|__||
  |/ ~~~~~~~~~~~~~~~~~~~~~~ \|
  '--------------------------'`;

const buildHash: string =
  (import.meta.env.VITE_BUILD_HASH as string | undefined)?.slice(0, 12) ??
  import.meta.env.MODE;

type Command = { command: string; does: string };
const commands: Command[] = [
  { command: "c40.help()", does: "this table" },
  { command: "c40.answer()", does: "the Answer, computed thoroughly" },
  { command: "c40.shuffle()", does: "open the generator and reroll a citizen" },
  {
    command: "c40.heartOfGold(on?)",
    does: "Infinite Improbability Drive (CRT mode)",
  },
  { command: "c40.towel()", does: "the most massively useful thing" },
  { command: "c40.babelfish()", does: "translate this page into Vogon poetry" },
  { command: "c40.source()", does: "where the source code lives" },
  { command: "c40.credits()", does: "who made this, and with what" },
  {
    command: "c40.lang(code?)",
    does: 'switch the site language: "en" or "de"',
  },
  { command: "c40.version", does: "package version + build" },
];

export interface C40Console {
  help(): void;
  answer(): 42;
  shuffle(): void;
  heartOfGold(on?: boolean): boolean;
  towel(): string;
  babelfish(): string[];
  source(): string;
  credits(): void;
  lang(code?: string): Lang;
  readonly version: string;
}

declare global {
  interface Window {
    c40: C40Console;
  }
  interface WindowEventMap {
    "c40:shuffle": CustomEvent<undefined>;
    "c40:heart-of-gold": CustomEvent<{ on: boolean }>;
  }
}

let improbable = false;

const vogon = [
  "Oh freddled",
  "Thy micturations are to me as plurdled",
  "Groop I implore thee, my foonting",
  "Gruntbuggly, see if I don't, the",
  "And hooptiously drangle me with crinkly",
  "Bindlewurdles of",
];

function uiStrings(): string[] {
  const seen = new Set<string>();
  for (const el of document.querySelectorAll<HTMLElement>(
    "h1, h2, nav a, button, label",
  )) {
    const value = (el.textContent ?? "").replace(/\s+/g, " ").trim();
    if (value && value.length <= 40) seen.add(value);
    if (seen.size >= vogon.length) break;
  }
  return seen.size ? [...seen] : ["Model Citizens"];
}

export const c40: C40Console = {
  help() {
    console.log("%c c40 — commands for hitchhikers ", hint);
    console.table(
      Object.fromEntries(commands.map((c) => [c.command, { does: c.does }])),
    );
  },
  answer() {
    console.log(
      "%c42%c “I checked it very thoroughly,” said the computer, “and that quite definitely is the answer. I think the problem, to be quite honest with you, is that you’ve never actually known what the question is.” — Deep Thought",
      big,
      text,
    );
    return 42;
  },
  shuffle() {
    const fire = () => window.dispatchEvent(new CustomEvent("c40:shuffle"));
    if (location.hash.startsWith("#/generator")) fire();
    else {
      window.addEventListener("hashchange", () => setTimeout(fire, 400), {
        once: true,
      });
      location.hash = "#/generator";
    }
    console.log("%cRerolling a citizen. Probability: 1 : 2^276,709.", text);
  },
  heartOfGold(on?: boolean) {
    improbable = on ?? !improbable;
    window.dispatchEvent(
      new CustomEvent("c40:heart-of-gold", { detail: { on: improbable } }),
    );
    console.log(
      improbable
        ? "%cInfinite Improbability Drive engaged. Please do not be alarmed by the whale."
        : "%cImprobability back to normality. Anything you still can’t cope with is therefore your own problem.",
      text,
    );
    return improbable;
  },
  towel() {
    const line =
      "A towel is about the most massively useful thing an interstellar hitchhiker can have.";
    console.log(`%c${towelArt}\n\n${line}`, text);
    return line;
  },
  babelfish() {
    const poem = uiStrings().map(
      (value, i) => `${vogon[i % vogon.length]} ${value.toLowerCase()}.`,
    );
    console.log(
      `%cBabel fish inserted. Translating to Vogon poetry (third worst in the Universe):\n\n${poem.join("\n")}\n\nPlease rate this poem. Wrong answers lead to the airlock.`,
      text,
    );
    return poem;
  },
  source() {
    console.log(`%cSource: ${repo}`, text);
    return repo;
  },
  credits() {
    console.log(
      `%cModel Citizens — an independent community kit for 40C3 (not an official CCC release).
Made by Senad Ličina — GitHub Senci, Mastodon @senci@chaos.social (${mastodon})
at Computerfreunde Barmbek, a Hamburg hackerspace.
Built with AI coding agents (Claude via Hermes Agent), reviewed and shipped by a human. AI Slop Ultras: we disclose.
Artwork: official 40C3 styleguide (CC0). Fonts: Jersey 10 (OFL), Hack (MIT/Bitstream Vera).
Live: ${site}
So long, and thanks for all the fish.`,
      text,
    );
  },
  lang(code?: string) {
    if (code === undefined) {
      console.log(`%cSite language: ${getLang()}. Try c40.lang("de").`, text);
      return getLang();
    }
    const next = code.toLowerCase();
    if (!isLang(next)) {
      console.log(
        `%cNo babel fish for "${code}". Known languages: ${langs.join(", ")}.`,
        text,
      );
      return getLang();
    }
    setLang(next);
    console.log(
      next === "de"
        ? "%cBabel fish inserted: the page speaks German now. Keine Panik."
        : "%cBabel fish removed: the page speaks English again.",
      text,
    );
    return next;
  },
  get version() {
    return `${packageVersion}+${buildHash}`;
  },
};

declare global {
  // survives HMR re-imports, so the banner logs once per page load
  var __c40Banner: boolean | undefined;
}

export function installConsole(): void {
  window.c40 = c40;
  if (globalThis.__c40Banner) return;
  globalThis.__c40Banner = true;
  console.log(
    `%c${art}%c\n%cDon't Panic.%c  v${c40.version}  %c type c40.help() `,
    `${text}line-height:1.2;`,
    "",
    big,
    `color:${pale};background:${dark};font-family:Hack,monospace;padding:2px 0;`,
    hint,
  );
}
