// Exhaustive click-through of the Citizen generator: every part option of every
// slot is selected and deselected through the Part tab, every colour swatch,
// tint, scene option and placement control is set and reset, and locks, dice,
// Mutate, undo/redo, drag, copy link and the exports are exercised. Each step
// checks the share link (`?c=`), the composed SVG (well-formed, no
// undefined/NaN, the new part's nested <svg> on the canvas and actually painting
// pixels in its box) and that the page logged no errors.
import {
  test as base,
  expect,
  type Locator,
  type Page,
} from "@playwright/test";
import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
// GitHub runners are ~3x slower than a workstation at composing big citizens
const WAIT = process.env.CI ? 20_000 : 5_000;

type Spec = Record<string, unknown> & {
  decoHead?: string[];
  decoBody?: string[];
  transforms?: Record<string, Record<string, unknown>>;
  decoTransforms?: Record<string, Record<string, unknown>>;
  tint?: Record<string, string>;
  partColors?: Record<string, Record<string, string>>;
  frame?: Record<string, unknown>;
};

/** Fails the test on any console error/warning or uncaught page error. */
const test = base.extend<{ problems: string[] }>({
  problems: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on("console", (m) => {
        // the private QA config blocks service workers on purpose
        if (/Service Worker registration blocked/.test(m.text())) return;
        if (m.type() === "error" || m.type() === "warning")
          problems.push(`${m.type()}: ${m.text()}`);
      });
      page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
      page.on("requestfailed", (r) =>
        problems.push(`requestfailed: ${r.url().slice(0, 120)}`),
      );
      await use(problems);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});
// The generator speaks the site language: pin English so the names below hold.
test.use({ locale: "en-US" });
// long walks through many states, each waiting for a stable stage
test.describe.configure({ timeout: process.env.CI ? 240_000 : 120_000 });

test.skip(
  ({ isMobile }) => isMobile,
  "one exhaustive pass is enough; generator.spec.ts covers mobile",
);
test.describe.configure({ mode: "parallel" });

/* ------------------------------------------------------------- fixtures */

const PARTS = new URL(
  "../../design-assets/Citizen_Creator_Assets/",
  import.meta.url,
);
const partSvg = (name: string) =>
  readFileSync(new URL(`${name}.svg`, PARTS), "utf8");
const viewBoxOf = (name: string) =>
  /viewBox="([^"]+)"/.exec(partSvg(name))?.[1] ?? "";
const optionsOf = (folder: string) =>
  partNames.filter((n) => n.startsWith(`${folder}/`));
const partNames: string[] = (() => {
  // the generated registry is the source of truth for what the picker offers
  const reg = readFileSync(
    new URL("../../src/citizen-catalog.ts", import.meta.url),
    "utf8",
  );
  return [...reg.matchAll(/^ {2}"([A-Za-z_]+\/[A-Za-z0-9_]+)":/gm)].map(
    (m) => m[1]!,
  );
})();
/** Same as the kit's `partLabel`: the tile's accessible name. */
const partLabel = (name: string) =>
  (name.split("/").pop() ?? name)
    .replace(/^(Body|Head|Hair|Hat|DecoHead|DecoBody)_/, "")
    .replace(/_/g, " ")
    .replace(/([a-z])(\d)/g, "$1 $2");

/** A plain citizen: required parts only, transparent, no extras. */
const minimal: Spec = {
  body: "Body/Body_Halfcircle",
  head: "Head/Head_Round2",
  eyes: null,
  nose: null,
  mouth: null,
  hair: null,
  hat: null,
  decoHead: [],
  decoBody: [],
  background: null,
};
/** Something in every layer, for tints and placement. */
const full: Spec = {
  body: "Body/Body_Halfcircle",
  head: "Head/Head_Round2",
  eyes: "Eyes/Eyes0",
  nose: "Nose/Nose1",
  mouth: "Mouth/Mouth6",
  hair: "Hair/Hair_Pot",
  hat: "Hat/Hat_Cap",
  decoHead: ["Deco_Head/DecoHead_Horn"],
  decoBody: ["Deco_Body/DecoBody_MagicWand"],
  main: "#75b54b",
  accent: "#dfeed5",
  outline: "#031202",
  background: "#b78fbf",
  laptop: "#031202",
  sparkles: true,
};

const link = (spec: Spec, locks?: string) =>
  `/?c=${encodeURIComponent(Buffer.from(JSON.stringify(spec)).toString("base64"))}${
    locks ? `&l=${locks}` : ""
  }#/generator`;
const specIn = (url: string): Spec =>
  JSON.parse(
    Buffer.from(new URL(url).searchParams.get("c") ?? "", "base64").toString(),
  ) as Spec;
/** Equal as citizens: a key set to null means the same as a missing key. */
const same = (a: unknown, b: unknown) => {
  const norm = (v: unknown) =>
    JSON.stringify(v, (_k, x: unknown) =>
      x && typeof x === "object" && !Array.isArray(x)
        ? Object.fromEntries(
            Object.entries(x)
              .filter(([, y]) => y !== null && y !== undefined)
              .sort(([p], [q]) => p.localeCompare(q)),
          )
        : x,
    );
  return norm(a) === norm(b);
};

/* ---------------------------------------------------------------- page */

const stage = (page: Page) =>
  page.getByRole("img", { name: "Your citizen, as currently assembled" });
const panel = (page: Page) =>
  page.locator(".gen-inspector [role=tabpanel]:not([hidden])").first();
const status = (page: Page) => page.locator(".gen-status[role='status']");

async function open(page: Page, spec: Spec, locks?: string) {
  await page.goto(link(spec, locks));
  await expect(stage(page)).toHaveAttribute("src", /^data:image\/svg/);
  await expect(stage(page)).not.toHaveAttribute("aria-busy", "true");
  return state(page);
}

async function select(page: Page, item: string, tab?: string) {
  await page.getByRole("radio", { name: item, exact: true }).check();
  await expect(
    page.getByRole("heading", { name: item, level: 2, exact: true }),
  ).toBeVisible();
  if (tab) await page.getByRole("tab", { name: tab, exact: true }).click();
}

/** Switches are a visually hidden input under a styled track: click the label, like a user. */
async function flip(page: Page, name: string, on: boolean) {
  const sw = page.getByRole("switch", { name, exact: true });
  if ((await sw.isChecked()) !== on)
    await page.locator("label.c40-toggle").filter({ has: sw }).click();
  await expect(sw).toBeChecked({ checked: on });
}

type State = { spec: Spec; src: string };
/** The link and the stage, once the stage is stable (see `rolled`). */
async function state(page: Page): Promise<State> {
  return rolled(page);
}
async function rawState(page: Page): Promise<State> {
  return {
    spec: specIn(page.url()),
    src: (await stage(page).getAttribute("src")) ?? "",
  };
}

/**
 * Wait until the link satisfies `check` and the stage has redrawn: to `src`
 * when given (a return to an earlier state), otherwise to anything but `prev`.
 */
async function settle(
  page: Page,
  check: (s: Spec) => boolean,
  img: { prev?: string; src?: string; parts?: string[] } = {},
): Promise<State> {
  await expect
    .poll(() => check(specIn(page.url())), { timeout: WAIT })
    .toBe(true);
  const el = stage(page);
  // one poll for everything: under load the stage may still show the last drawable
  // citizen (by design) before aria-busy flips on, so check busy, src and the new
  // part together instead of one after the other
  await expect
    .poll(
      async () => {
        if ((await el.getAttribute("aria-busy")) === "true") return false;
        const src = (await el.getAttribute("src")) ?? "";
        if (img.src !== undefined) return src === img.src;
        if (img.prev !== undefined && src === img.prev) return false;
        const text = decodeURIComponent(src);
        return (img.parts ?? []).every((vb) =>
          text.includes(`viewBox="${vb}"`),
        );
      },
      { timeout: WAIT },
    )
    .toBe(true);
  return state(page);
}

type Added = {
  vb: string;
  x: number;
  y: number;
  w: number;
  h: number;
  onCanvas: number;
  painted: number;
};
type Report = {
  parseError: boolean;
  bad: string | null;
  natural: number;
  order: string[];
  added: Added[];
  removed: number;
};

/**
 * Decode the stage SVG in the page: well-formed, no undefined/NaN, which nested
 * part <svg>s are new compared with `prev`, how much of each lies on the canvas
 * and how many pixels changed inside its box (both rendered at 250 px).
 */
async function inspect(page: Page, src: string, prev: string): Promise<Report> {
  return page.evaluate(
    async ({ src, prev }) => {
      const text = (u: string) =>
        decodeURIComponent(u.slice(u.indexOf(",") + 1));
      const parse = (s: string) =>
        new DOMParser().parseFromString(s, "image/svg+xml");
      const svg = text(src);
      const doc = parse(svg);
      const nested = (d: Document) =>
        [...d.documentElement.querySelectorAll("svg")].map((e) => ({
          // class prefixes are numbered per compose, so a new layer renumbers the rest
          key: e.outerHTML.replace(/\bc\d+-/g, "c-"),
          vb: e.getAttribute("viewBox") ?? "",
          x: Number(e.getAttribute("x")),
          y: Number(e.getAttribute("y")),
          w: Number(e.getAttribute("width")),
          h: Number(e.getAttribute("height")),
        }));
      const now = nested(doc);
      const was = nested(parse(text(prev)));
      const pool = new Map<string, number>();
      for (const n of was) pool.set(n.key, (pool.get(n.key) ?? 0) + 1);
      const added = now.filter((n) => {
        const c = pool.get(n.key) ?? 0;
        if (c > 0) {
          pool.set(n.key, c - 1);
          return false;
        }
        return true;
      });
      const removed = [...pool.values()].reduce((a, b) => a + b, 0);
      const S = 250;
      const pixels = async (u: string) => {
        const img = new Image();
        img.src = u;
        await img.decode();
        const c = document.createElement("canvas");
        c.width = c.height = S;
        const ctx = c.getContext("2d")!;
        ctx.drawImage(img, 0, 0, S, S);
        return ctx.getImageData(0, 0, S, S).data;
      };
      const [a, b] = await Promise.all([pixels(src), pixels(prev)]);
      const k = S / 1000;
      const painted = (n: (typeof now)[number]) => {
        let count = 0;
        const x0 = Math.max(0, Math.floor(n.x * k));
        const y0 = Math.max(0, Math.floor(n.y * k));
        const x1 = Math.min(S, Math.ceil((n.x + n.w) * k));
        const y1 = Math.min(S, Math.ceil((n.y + n.h) * k));
        for (let y = y0; y < y1; y++)
          for (let x = x0; x < x1; x++) {
            const i = (y * S + x) * 4;
            if (
              Math.abs(a[i]! - b[i]!) +
                Math.abs(a[i + 1]! - b[i + 1]!) +
                Math.abs(a[i + 2]! - b[i + 2]!) +
                Math.abs(a[i + 3]! - b[i + 3]!) >
              40
            )
              count++;
          }
        return count;
      };
      const onCanvas = (n: (typeof now)[number]) => {
        const ix = Math.max(0, Math.min(1000, n.x + n.w) - Math.max(0, n.x));
        const iy = Math.max(0, Math.min(1000, n.y + n.h) - Math.max(0, n.y));
        return (ix * iy) / Math.max(1, n.w * n.h);
      };
      const el = document.querySelector<HTMLImageElement>(
        ".gen-view img[alt^='Your citizen']",
      );
      return {
        parseError: !!doc.querySelector("parsererror"),
        bad: /undefined|NaN|\[object|="null"/.exec(svg)?.[0] ?? null,
        natural: el?.naturalWidth ?? 0,
        order: now.map((n) => n.vb),
        added: added.map((n) => ({
          vb: n.vb,
          x: n.x,
          y: n.y,
          w: n.w,
          h: n.h,
          onCanvas: onCanvas(n),
          painted: painted(n),
        })),
        removed,
      };
    },
    { src, prev },
  );
}

/** The basic health of any composed stage image. */
function healthy(r: Report, what: string) {
  expect(r.parseError, `${what}: SVG parses`).toBe(false);
  expect(r.bad, `${what}: no undefined/NaN in the SVG`).toBeNull();
  expect(r.natural, `${what}: stage image decodes`).toBeGreaterThan(0);
}

/** Where each slot's part may sit (centre, canvas units). */
const REGION: Record<string, { x: [number, number]; y: [number, number] }> = {
  body: { x: [400, 600], y: [780, 940] },
  head: { x: [420, 580], y: [400, 580] },
  eyes: { x: [450, 550], y: [420, 500] },
  nose: { x: [450, 550], y: [510, 590] },
  mouth: { x: [450, 550], y: [590, 670] },
  hair: { x: [450, 560], y: [250, 620] },
  hat: { x: [450, 550], y: [200, 300] },
  decoHead: { x: [450, 700], y: [150, 720] },
  decoBody: { x: [450, 820], y: [740, 900] },
};

/** One new nested part, on the canvas, in its region, painting pixels. */
function placed(r: Report, slot: string, name: string) {
  const vb = viewBoxOf(name);
  const mine = r.added.filter((a) => a.vb === vb);
  expect(mine.length, `${name}: one new nested <svg>`).toBe(1);
  const a = mine[0]!;
  const cx = a.x + a.w / 2;
  const cy = a.y + a.h / 2;
  const reg = REGION[slot]!;
  // a second held body decoration goes into the left hand (mirrored)
  const mirrored = slot === "decoBody" && cx < 500 ? 1000 - cx : cx;
  expect(mirrored, `${name}: centre x`).toBeGreaterThanOrEqual(reg.x[0]);
  expect(mirrored, `${name}: centre x`).toBeLessThanOrEqual(reg.x[1]);
  expect(cy, `${name}: centre y`).toBeGreaterThanOrEqual(reg.y[0]);
  expect(cy, `${name}: centre y`).toBeLessThanOrEqual(reg.y[1]);
  expect(a.onCanvas, `${name}: mostly on the canvas`).toBeGreaterThan(0.6);
  expect(a.painted, `${name}: paints pixels in its box`).toBeGreaterThan(15);
  return a;
}

/* ----------------------------------------------------------- the parts */

const SLOTS = [
  { id: "body", label: "Body", folder: "Body", kind: "required" },
  { id: "head", label: "Head", folder: "Head", kind: "required" },
  { id: "eyes", label: "Eyes", folder: "Eyes", kind: "optional" },
  { id: "nose", label: "Nose", folder: "Nose", kind: "optional" },
  { id: "mouth", label: "Mouth", folder: "Mouth", kind: "optional" },
  { id: "hair", label: "Hair", folder: "Hair", kind: "optional" },
  { id: "hat", label: "Hat", folder: "Hat", kind: "optional" },
  { id: "decoHead", label: "Head deco", folder: "Deco_Head", kind: "multi" },
  { id: "decoBody", label: "Body deco", folder: "Deco_Body", kind: "multi" },
] as const;

const HEAD_VB = viewBoxOf(minimal.head as string);
/** Back-layer parts (drawn behind the head) per the engine's PLACE table. */
const BACK = new Set(["Hair/Hair_Punk", "Deco_Head/DecoHead_Catears"]);

test.describe("every part option", { tag: "@slow" }, () => {
  for (const slot of SLOTS)
    test(`${slot.label}: select and deselect each option`, async ({ page }) => {
      const names = optionsOf(slot.folder);
      expect(names.length).toBeGreaterThan(3);
      const start = await open(page, minimal);
      await select(page, slot.label, "Part");
      const grid = panel(page);
      // every tile has its own decoded thumbnail, in natural order
      const tiles = grid.locator(".c40-option input");
      const labels = await tiles.evaluateAll((els) =>
        els.map((e) => e.getAttribute("aria-label") ?? ""),
      );
      const expected = names.map(partLabel);
      expect(labels.filter((l) => l !== "None")).toEqual(
        [...expected].sort((a, b) =>
          a.localeCompare(b, "en", { numeric: true }),
        ),
      );
      await expect
        .poll(() =>
          grid
            .locator(".gen-thumb img")
            .evaluateAll((imgs) =>
              (imgs as HTMLImageElement[]).every(
                (i) => i.complete && i.naturalWidth > 0,
              )
                ? imgs.length
                : -1,
            ),
        )
        .toBe(names.length);

      for (const name of names) {
        const tile = grid.getByRole(
          slot.kind === "multi" ? "checkbox" : "radio",
          { name: partLabel(name), exact: true },
        );
        if (slot.kind !== "multi" && start.spec[slot.id] === name) continue;
        await tile.check();
        const on = await settle(
          page,
          (s) =>
            slot.kind === "multi"
              ? same(s[slot.id], [name])
              : s[slot.id] === name,
          { prev: start.src, parts: [viewBoxOf(name)] },
        );
        const r = await inspect(page, on.src, start.src);
        healthy(r, name);
        placed(r, slot.id, name);
        if (slot.id === "hair" || slot.id === "decoHead") {
          const me = r.order.indexOf(viewBoxOf(name));
          const head = r.order.indexOf(HEAD_VB);
          if (BACK.has(name))
            expect(me, `${name} sits behind the head`).toBeLessThan(head);
          else expect(me, `${name} sits on the head`).toBeGreaterThan(head);
        }
        // deselect: None, untick, or back to the original required part
        if (slot.kind === "multi") await tile.uncheck();
        else if (slot.kind === "optional")
          await grid.getByRole("radio", { name: "None", exact: true }).check();
        else
          await grid
            .getByRole("radio", {
              name: partLabel(start.spec[slot.id] as string),
              exact: true,
            })
            .check();
        const off = await settle(page, (s) => same(s, start.spec), {
          src: start.src,
        });
        expect(off.spec).toEqual(start.spec);
      }

      if (slot.kind === "multi") {
        // spot check: every decoration together with its neighbour
        for (let i = 0; i < names.length; i++) {
          const pair = [names[i]!, names[(i + 1) % names.length]!];
          for (const n of pair)
            await grid
              .getByRole("checkbox", { name: partLabel(n), exact: true })
              .check();
          const both = await settle(page, (s) => same(s[slot.id], pair), {
            prev: start.src,
            parts: pair.map(viewBoxOf),
          });
          const r = await inspect(page, both.src, start.src);
          healthy(r, pair.join("+"));
          for (const n of pair) placed(r, slot.id, n);
          await page.getByRole("button", { name: "Undo" }).click();
          await page.getByRole("button", { name: "Undo" }).click();
          await settle(page, (s) => same(s, start.spec), { src: start.src });
        }
      }
    });
});

/* ----------------------------------------------------- colours and tints */

const PALETTE: [string, string][] = [
  ["Primary green", "#75b54b"],
  ["Teal", "#13aea3"],
  ["Lavender", "#999fcd"],
  ["Lilac", "#b78fbf"],
  ["Magenta", "#eb5d9d"],
  ["Rose", "#eb6f83"],
  ["Orange", "#f28931"],
  ["Amber", "#fab93e"],
  ["Sage", "#7eae83"],
  ["Moss", "#3b5831"],
  ["Sand", "#b69d93"],
  ["Umber", "#584744"],
  ["Neutral light", "#dfeed5"],
  ["Dark", "#031202"],
];
const swatch = (scope: Locator, [name, hex]: [string, string]) =>
  scope.getByRole("radio", { name: `${name} (${hex})`, exact: true });

/**
 * The stage after a roll: wait until it is not busy, its image matches the link
 * (all parts present) and two reads in a row agree. Under CPU load the status
 * line can update before the last parts have loaded.
 */
async function rolled(page: Page): Promise<State> {
  let last = "";
  await expect
    .poll(
      async () => {
        const el = stage(page);
        if ((await el.getAttribute("aria-busy")) === "true") return false;
        const src = (await el.getAttribute("src")) ?? "";
        const text = decodeURIComponent(src);
        const spec = specIn(page.url());
        const parts = [
          spec.body,
          spec.head,
          spec.eyes,
          spec.nose,
          spec.mouth,
          spec.hair,
          spec.hat,
          ...(spec.decoHead ?? []),
          ...(spec.decoBody ?? []),
        ].filter(
          (n): n is string => typeof n === "string" && partNames.includes(n),
        );
        const ok =
          parts.every((n) => text.includes(`viewBox="${viewBoxOf(n)}"`)) &&
          src === last;
        last = src;
        return ok;
      },
      { timeout: WAIT, intervals: [250] },
    )
    .toBe(true);
  return rawState(page);
}

/** Undo returns to `before`, redo to `after`, both on the link and the stage. */
async function undoRedo(page: Page, before: State, after: State) {
  await page.getByRole("button", { name: "Undo" }).click();
  await settle(page, (s) => same(s, before.spec), { src: before.src });
  await page.getByRole("button", { name: "Redo" }).click();
  await settle(page, (s) => same(s, after.spec), { src: after.src });
}

test.describe("colours", { tag: "@slow" }, () => {
  for (const [group, key] of [
    ["Skin", "main"],
    ["Accent", "accent"],
    ["Outline", "outline"],
  ] as const)
    test(`${group}: every swatch, then back`, async ({ page }) => {
      const start = await open(page, {
        ...full,
        laptop: null,
        sparkles: false,
      });
      await select(page, "Colours");
      const picker = page.getByRole("group", { name: group, exact: true });
      for (const c of PALETTE) {
        if (c[1] === start.spec[key]) continue;
        await swatch(picker, c).check();
        const on = await settle(page, (s) => s[key] === c[1], {
          prev: start.src,
        });
        healthy(await inspect(page, on.src, start.src), `${group} ${c[0]}`);
        expect(on.src, `${group} ${c[0]} recolours`).toContain(
          encodeURIComponent(c[1]),
        );
        await swatch(
          picker,
          PALETTE.find((p) => p[1] === start.spec[key])!,
        ).check();
        await settle(page, (s) => same(s, start.spec), { src: start.src });
      }
      // one undo step per swatch pick
      await swatch(picker, PALETTE[6]!).check();
      const after = await settle(page, (s) => s[key] === PALETTE[6]![1], {
        prev: start.src,
      });
      await undoRedo(page, start, after);
    });

  test("custom colour: hex field, saturation/brightness area, hue", async ({
    page,
  }) => {
    const start = await open(page, { ...full, laptop: null });
    await select(page, "Colours");
    const skin = page.getByRole("group", { name: "Skin", exact: true });
    await skin.getByRole("button", { name: "Custom colour" }).click();
    const hex = skin.getByLabel("Hex", { exact: true });
    await hex.fill("#13aea4");
    await hex.press("Enter");
    const typed = await settle(page, (s) => s.main === "#13aea4", {
      prev: start.src,
    });
    healthy(await inspect(page, typed.src, start.src), "hex");
    // short form and an invalid entry
    await hex.fill("#f0a");
    await hex.press("Enter");
    await settle(page, (s) => s.main === "#ff00aa");
    await hex.fill("#zz");
    await hex.press("Enter");
    await expect(hex).toHaveAttribute("aria-invalid", "true");
    await hex.press("Escape");
    expect(specIn(page.url()).main).toBe("#ff00aa");

    const editor = page.getByRole("group", { name: "Skin: custom colour" });
    const before = await state(page);
    const sat = editor.getByRole("slider", { name: "Saturation" });
    await sat.focus();
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    const less = await settle(page, (s) => s.main !== before.spec.main, {
      prev: before.src,
    });
    healthy(await inspect(page, less.src, before.src), "saturation");
    const bright = editor.getByRole("slider", { name: "Brightness" });
    await bright.focus();
    await page.keyboard.press("Shift+ArrowDown");
    const darker = await settle(page, (s) => s.main !== less.spec.main, {
      prev: less.src,
    });
    const hue = editor.getByRole("slider", { name: "Hue" });
    await hue.focus();
    await page.keyboard.press("Shift+ArrowRight");
    const turned = await settle(page, (s) => s.main !== darker.spec.main, {
      prev: darker.src,
    });
    for (const s of [less, darker, turned])
      expect(s.spec.main).toMatch(/^#[0-9a-f]{6}$/);
    // each keyboard run is one undo step
    await undoRedo(page, darker, turned);
    // the reset button returns to the official green
    await skin.getByRole("button", { name: "Reset Skin" }).click();
    const reset = await settle(page, (s) => s.main === "#75b54b");
    // …and the preset loads Senci's citizen, one undo step away
    await page
      .getByRole("button", { name: "Start from Senci's citizen" })
      .click();
    const preset = await settle(
      page,
      (s) => s.head === "Head/Head_Cat" && s.decoHead?.length === 2,
      { prev: reset.src },
    );
    healthy(await inspect(page, preset.src, reset.src), "preset");
    await undoRedo(page, reset, preset);
  });

  test("every layer tint: set, reset, clear all", async ({ page }) => {
    const start = await open(page, full);
    const layers: [string, string, string | null][] = [
      ["body", "Body", "Body/Body_Halfcircle"],
      ["head", "Head", "Head/Head_Round2"],
      ["eyes", "Eyes", "Eyes/Eyes0"],
      ["nose", "Nose", "Nose/Nose1"],
      ["mouth", "Mouth", "Mouth/Mouth6"],
      ["hair", "Hair", "Hair/Hair_Pot"],
      ["hat", "Hat", "Hat/Hat_Cap"],
      ["decoHead", "Head deco", "Deco_Head/DecoHead_Horn"],
      ["decoBody", "Body deco", "Deco_Body/DecoBody_MagicWand"],
      ["laptop", "Laptop", null],
      ["sparkles", "Sparkles", null],
    ];
    const magenta = PALETTE[4]!;
    for (const [id, label] of layers) {
      await select(page, label, "Colour");
      const picker = page.getByRole("group", {
        name: id === "laptop" ? "Edge tint" : `${label} tint`,
        exact: true,
      });
      await swatch(picker, magenta).check();
      // every layer tint visibly changes the stage, green or not (eyes, hair, nose, mouth)
      const on = await settle(page, (s) => s.tint?.[id] === magenta[1], {
        prev: start.src,
      });
      healthy(await inspect(page, on.src, start.src), `${id} tint`);
      expect(on.src, `${id} tint changes the citizen`).not.toBe(start.src);
      // the hatched swatch says what it goes back to
      await picker
        .getByRole("radio", {
          name:
            id === "sparkles"
              ? "Gold and white, as shipped"
              : "Use the global skin colour",
          exact: true,
        })
        .check();
      await settle(page, (s) => same(s, start.spec), { src: start.src });
    }
    // three tints, then "Clear 3 layer tints"
    for (const [id, label] of [
      ["head", "Head"],
      ["hat", "Hat"],
      ["sparkles", "Sparkles"],
    ] as const) {
      await select(page, label, "Colour");
      await swatch(
        page.getByRole("group", { name: `${label} tint`, exact: true }),
        magenta,
      ).check();
      await settle(page, (s) => s.tint?.[id] === magenta[1]);
    }
    const tinted = await state(page);
    await select(page, "Colours");
    await page.getByRole("button", { name: "Clear 3 layer tints" }).click();
    const cleared = await settle(page, (s) => same(s, start.spec), {
      src: start.src,
    });
    await expect(
      page.getByRole("button", { name: "No layer tints" }),
    ).toBeDisabled();
    await undoRedo(page, tinted, cleared);
  });

  test("fine-grained part colours: collapsed, per role, cleared with tints", async ({
    page,
  }) => {
    // Eyes0 = light whites + dark lines; the eye tint takes the whites,
    // so the collapsed section offers the lines
    const start = await open(page, full);
    await select(page, "Eyes", "Colour");
    const more = page.locator("details.gen-more");
    await expect(more).toHaveCount(1);
    await expect(more).not.toHaveAttribute("open", "");
    const summary = more.locator("summary");
    await expect(summary).toHaveText("All other colours of this part (1)");
    await summary.click();
    const lines = page.getByRole("group", { name: "Eyes lines", exact: true });
    await expect(lines).toBeVisible();
    const teal = PALETTE.find(([, hex]) => hex === "#13aea3")!;
    await swatch(lines, teal).check();
    const on = await settle(
      page,
      (s) => s.partColors?.eyes?.outline === "#13aea3",
      { prev: start.src },
    );
    healthy(await inspect(page, on.src, start.src), "eyes lines");
    expect(decodeURIComponent(on.src)).toContain("#13aea3");
    await expect(summary).toHaveText(
      "All other colours of this part (1) · 1 set",
    );
    // the colour survives a reload via the link
    await page.reload();
    await expect
      .poll(async () => (await state(page)).spec.partColors?.eyes?.outline)
      .toBe("#13aea3");
    // Colours → clear removes it with the tints
    await select(page, "Colours");
    await page.getByRole("button", { name: "Clear 1 layer tint" }).click();
    await settle(page, (s) => same(s, start.spec), { src: start.src });
  });
});

/* ---------------------------------------------------------------- scene */

test.describe("scene", { tag: "@slow" }, () => {
  test("background: none, solid, gradient and its angle", async ({ page }) => {
    const start = await open(page, { ...minimal, background: "#b78fbf" });
    await select(page, "Scene", "Background");
    const mode = (m: string) =>
      page
        .getByRole("radiogroup", { name: "Background" })
        .or(page.getByRole("group", { name: "Background", exact: true }))
        .first()
        .getByRole("radio", { name: m, exact: true });
    await mode("None").check();
    const none = await settle(page, (s) => !s.background, { prev: start.src });
    healthy(await inspect(page, none.src, start.src), "bg none");
    expect(none.src).not.toContain("rect");
    await mode("Gradient").check();
    const grad = await settle(page, (s) => !!s.background && !!s.backgroundTo, {
      prev: none.src,
    });
    healthy(await inspect(page, grad.src, none.src), "gradient");
    expect(decodeURIComponent(grad.src)).toContain("linearGradient");
    const angle = page.getByRole("slider", { name: "Angle" });
    await angle.focus();
    await page.keyboard.press("Shift+ArrowRight");
    const turned = await settle(page, (s) => s.backgroundAngle === 225, {
      prev: grad.src,
    });
    healthy(await inspect(page, turned.src, grad.src), "angle");
    await undoRedo(page, grad, turned);
    // to colour via a swatch, then solid drops the gradient
    await swatch(
      page.getByRole("group", { name: "To", exact: true }),
      PALETTE[7]!,
    ).check();
    await settle(page, (s) => s.backgroundTo === "#fab93e");
    await mode("Solid").check();
    const solid = await settle(page, (s) => !!s.background && !s.backgroundTo);
    expect(decodeURIComponent(solid.src)).not.toContain("linearGradient");
    await swatch(
      page.getByRole("group", { name: "Fill", exact: true }),
      PALETTE[1]!,
    ).check();
    await settle(page, (s) => s.background === "#13aea3", { prev: solid.src });
    await mode("None").check();
    await settle(page, (s) => !s.background);
  });

  test("patterns: each one, colour, opacity, tile size, rotation", async ({
    page,
  }) => {
    const start = await open(page, { ...minimal, background: "#031202" });
    await select(page, "Scene", "Pattern");
    await expect
      .poll(() =>
        panel(page)
          .locator(".gen-thumb img")
          .evaluateAll(
            (imgs) =>
              (imgs as HTMLImageElement[]).filter(
                (i) => i.complete && i.naturalWidth > 0,
              ).length,
          ),
      )
      .toBe(4);
    for (let i = 0; i < 4; i++) {
      await panel(page)
        .getByRole("radio", { name: `Circuit ${i}`, exact: true })
        .check();
      const on = await settle(
        page,
        (s) => s.pattern === `Assets/Patterns/Pattern${i}.svg`,
        { prev: start.src },
      );
      const r = await inspect(page, on.src, start.src);
      healthy(r, `pattern ${i}`);
      expect(decodeURIComponent(on.src)).toContain("c40-citizen-pattern");
      expect(r.added.length, `pattern ${i} tile`).toBe(1);
      expect(r.added[0]!.painted, `pattern ${i} paints`).toBeGreaterThan(15);
      await panel(page)
        .getByRole("radio", { name: "None", exact: true })
        .check();
      await settle(page, (s) => same(s, start.spec), { src: start.src });
    }
    await panel(page)
      .getByRole("radio", { name: "Circuit 2", exact: true })
      .check();
    let last = await settle(page, (s) => !!s.pattern, { prev: start.src });
    await swatch(
      page.getByRole("group", { name: "Lines", exact: true }),
      PALETTE[4]!,
    ).check();
    last = await settle(page, (s) => s.patternColor === "#eb5d9d", {
      prev: last.src,
    });
    expect(last.src).toContain(encodeURIComponent("#eb5d9d"));
    for (const [name, key, want] of [
      ["Opacity", "patternOpacity", 0.45],
      ["Tile size", "patternScale", 1.25],
      ["Pattern rotate", "patternRotate", 15],
    ] as const) {
      const before = last;
      const slider = page.getByRole("slider", { name, exact: true });
      await slider.focus();
      await page.keyboard.press("Shift+ArrowRight");
      last = await settle(page, (s) => Math.abs(Number(s[key]) - want) < 1e-6, {
        prev: before.src,
      });
      healthy(await inspect(page, last.src, before.src), name);
      await undoRedo(page, before, last);
      // the reset button returns to the default
      await page.getByRole("button", { name: `Reset ${name}` }).click();
      const fallback = {
        patternOpacity: 0.35,
        patternScale: 1,
        patternRotate: 0,
      };
      last = await settle(
        page,
        (s) => s[key] === undefined || s[key] === fallback[key],
        { src: before.src },
      );
    }
    await page
      .getByRole("group", { name: "Lines", exact: true })
      .getByRole("radio", { name: "Same as skin", exact: true })
      .check();
    await settle(page, (s) => s.patternColor === undefined);
    await panel(page).getByRole("radio", { name: "None", exact: true }).check();
    await settle(page, (s) => !s.pattern);
  });

  test("laptop on/off with lid colour, sparkles on/off", async ({ page }) => {
    const start = await open(page, minimal);
    await select(page, "Laptop", "Show");
    await flip(page, "Laptop with stickers", true);
    const on = await settle(page, (s) => !!s.laptop, { prev: start.src });
    const r = await inspect(page, on.src, start.src);
    healthy(r, "laptop");
    expect(r.added.length, "four stickers").toBe(4);
    for (const a of r.added) expect(a.painted).toBeGreaterThan(5);
    await undoRedo(page, start, on);
    await page.getByRole("tab", { name: "Colour" }).click();
    await swatch(
      page.getByRole("group", { name: "Lid", exact: true }),
      PALETTE[1]!,
    ).check();
    const lid = await settle(page, (s) => s.laptop === "#13aea3", {
      prev: on.src,
    });
    healthy(await inspect(page, lid.src, on.src), "lid");
    await page.getByRole("tab", { name: "Show" }).click();
    await flip(page, "Laptop with stickers", false);
    await settle(page, (s) => same(s, { ...start.spec, laptop: null }), {
      src: start.src,
    });
    // the Colour tab offers to switch it back on
    await page.getByRole("tab", { name: "Colour" }).click();
    await page.getByRole("button", { name: "Switch it on" }).click();
    await settle(page, (s) => s.laptop === "#031202", { src: on.src });
    await page.getByRole("button", { name: "Undo" }).click();

    await select(page, "Sparkles", "Show");
    await flip(page, "Sparkles", true);
    const sp = await settle(page, (s) => s.sparkles === true, {
      prev: start.src,
    });
    const rs = await inspect(page, sp.src, start.src);
    healthy(rs, "sparkles");
    expect(rs.added.length, "a star is up at t=0").toBeGreaterThan(0);
    await flip(page, "Sparkles", false);
    await settle(page, (s) => s.sparkles === false, { src: start.src });
  });

  test("frame: position, zoom, rotate, mirror, fit", async ({ page }) => {
    const start = await open(page, full);
    await select(page, "Scene", "Frame");
    await placeAll(page, "Citizen", (s) => s.frame, start, "Fit to frame");
  });
});

/* ------------------------------------------------------------ placement */

/** XYPad keys, scale, rotate, mirror, undo/redo, then the reset button. */
async function placeAll(
  page: Page,
  name: string,
  get: (s: Spec) => Record<string, unknown> | undefined,
  start: State,
  reset: string,
) {
  const pad = page.getByRole("group", { name: `${name} position` });
  await pad.getByRole("slider", { name: "X" }).focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
  const right = await settle(page, (s) => same(get(s), { x: 3 }), {
    prev: start.src,
  });
  await page.keyboard.press("Shift+ArrowDown");
  const moved = await settle(page, (s) => same(get(s), { x: 3, y: 10 }), {
    prev: right.src,
  });
  healthy(await inspect(page, moved.src, start.src), `${name} move`);
  // every key press is one undo step
  await undoRedo(page, right, moved);
  let last = moved;
  for (const [slider, key, want] of [
    ["Scale", "scale", 1.1],
    ["Rotate", "rotate", 15],
  ] as const) {
    await page.getByRole("slider", { name: slider, exact: true }).focus();
    await page.keyboard.press("Shift+ArrowRight");
    const prev = last;
    last = await settle(page, (s) => get(s)?.[key] === want, {
      prev: prev.src,
    });
    healthy(await inspect(page, last.src, prev.src), `${name} ${slider}`);
  }
  await flip(page, "Mirror", true);
  const prev = last;
  last = await settle(page, (s) => get(s)?.flip === true, { prev: prev.src });
  healthy(await inspect(page, last.src, prev.src), `${name} mirror`);
  expect(get(last.spec)).toEqual({
    x: 3,
    y: 10,
    scale: 1.1,
    rotate: 15,
    flip: true,
  });
  await flip(page, "Mirror", false);
  await settle(page, (s) => !get(s)?.flip, { src: prev.src });
  const btn = page.getByRole("button", { name: reset, exact: true });
  await btn.click();
  await settle(page, (s) => same(s, start.spec), { src: start.src });
  await expect(btn).toBeDisabled();
}

const LAYERS: [string, string][] = [
  ["body", "Body"],
  ["head", "Head"],
  ["eyes", "Eyes"],
  ["nose", "Nose"],
  ["mouth", "Mouth"],
  ["hair", "Hair"],
  ["hat", "Hat"],
  ["decoHead", "Head deco"],
  ["decoBody", "Body deco"],
  ["laptop", "Laptop"],
  ["sparkles", "Sparkles"],
];
test.describe("placement", { tag: "@slow" }, () => {
  for (const half of [0, 1])
    test(`every layer's Place tab (${half ? "second" : "first"} half)`, async ({
      page,
    }) => {
      const start = await open(page, full);
      for (const [id, label] of LAYERS.filter((_, i) => i % 2 === half)) {
        await select(page, label, "Place");
        await placeAll(
          page,
          label,
          (s) => s.transforms?.[id],
          start,
          "Reset placement",
        );
      }
    });
});

/* ----------------------------------------- locks, dice, Mutate, history */

const ROWS = [
  "Body",
  "Head",
  "Eyes",
  "Nose",
  "Mouth",
  "Hair",
  "Hat",
  "Head deco",
  "Body deco",
  "Laptop",
  "Sparkles",
  "Colours",
  "Scene",
];

test.describe("locks and randomness", { tag: "@slow" }, () => {
  test("row locks, mixed state, lock all / unlock all", async ({ page }) => {
    await open(page, full);
    const lockRow = (row: string) =>
      page.getByRole("button", {
        name: new RegExp(`^(Lock|Unlock) all of ${row}$`),
      });
    for (const row of ROWS) {
      const btn = lockRow(row);
      await expect(btn).toHaveAttribute("aria-pressed", "false");
      await btn.click();
      await expect(btn).toHaveAttribute("aria-pressed", "true");
      await expect(
        page.getByRole("radio", { name: row, exact: true }),
      ).toHaveAccessibleDescription(/has locks/);
      await btn.click();
      await expect(btn).toHaveAttribute("aria-pressed", "false");
    }
    expect(new URL(page.url()).searchParams.get("l")).toBeNull();
    // one option lock makes its row "mixed"; pressing a mixed row locks the rest
    await select(page, "Head", "Part");
    await page.getByRole("button", { name: "Lock Head part" }).click();
    await expect(lockRow("Head")).toHaveAttribute("aria-pressed", "mixed");
    await expect
      .poll(() => new URL(page.url()).searchParams.get("l"))
      .toBe("part.head");
    await lockRow("Head").click();
    await expect(lockRow("Head")).toHaveAttribute("aria-pressed", "true");
    await expect
      .poll(() => new URL(page.url()).searchParams.get("l"))
      .toBe("part.head,tint.head,place.head");
    await page.getByRole("tab", { name: "Place" }).click();
    await expect(
      page.getByRole("button", { name: "Lock Head placement" }),
    ).toHaveAttribute("aria-pressed", "true");
    const all = page.getByRole("button", { name: "Lock all", exact: true });
    const none = page.getByRole("button", { name: "Unlock all", exact: true });
    await all.click();
    await expect(all).toBeDisabled();
    for (const row of ROWS)
      await expect(lockRow(row)).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByRole("button", { name: "Roll Head" }),
    ).toBeDisabled();
    await none.click();
    await expect(none).toBeDisabled();
    for (const row of ROWS)
      await expect(lockRow(row)).toHaveAttribute("aria-pressed", "false");
    await expect
      .poll(() => new URL(page.url()).searchParams.get("l"))
      .toBeNull();
  });

  test("dice, Mutate and per-row dice respect locks; undo/redo", async ({
    page,
  }) => {
    const start = await open(
      page,
      { ...full, tint: { hat: "#13aea3" }, transforms: { head: { x: 20 } } },
      "part.head,place.head,tint.hat,color.main,scene.background",
    );
    const held = (s: Spec) =>
      s.head === start.spec.head &&
      same(s.transforms?.head, { x: 20 }) &&
      s.tint?.hat === "#13aea3" &&
      s.main === start.spec.main &&
      s.background === start.spec.background;
    let prev = start;
    for (let i = 0; i < 4; i++) {
      await page.getByRole("button", { name: "Roll the dice" }).click();
      const next = await settle(page, (s) => !same(s, prev.spec), {
        prev: prev.src,
      });
      Object.assign(next, await rolled(page));
      expect(held(next.spec), "dice keep the locks").toBe(true);
      healthy(await inspect(page, next.src, prev.src), "dice");
      prev = next;
    }
    await undoRedo(page, (await stepBack(page)) ?? start, prev);
    for (let i = 0; i < 4; i++) {
      await page.getByRole("button", { name: "Mutate" }).click();
      const next = await settle(page, (s) => !same(s, prev.spec));
      Object.assign(next, await rolled(page));
      expect(held(next.spec), "Mutate keeps the locks").toBe(true);
      await expect(status(page)).toContainText("Mutated:");
      healthy(await inspect(page, next.src, prev.src), "mutate");
      prev = next;
    }
    // per-row dice on every row
    for (const row of ROWS) {
      await select(page, row);
      const before = await state(page);
      const roll = page.getByRole("button", { name: `Roll ${row}` });
      await expect(roll).toBeEnabled();
      await roll.click();
      await expect(status(page)).toHaveText(`New ${row}.`);
      const after = await rolled(page);
      expect(held(after.spec), `Roll ${row} keeps the locks`).toBe(true);
      // per-row dice never touch placement, the scene's frame included
      expect(after.spec.frame, `Roll ${row} keeps the frame`).toEqual(
        before.spec.frame,
      );
      expect(after.spec.transforms, `Roll ${row} keeps placement`).toEqual(
        before.spec.transforms,
      );
      healthy(await inspect(page, after.src, before.src), `roll ${row}`);
      if (!same(after.spec, before.spec)) await undoRedo(page, before, after);
    }
  });

  test("Move: dragging on the stage moves the selected layer, one undo step", async ({
    page,
  }) => {
    const start = await open(page, full);
    const move = page.getByRole("button", { name: "Move" });
    await expect(move).toHaveAttribute("aria-pressed", "true");
    const drag = async (dx: number, dy: number) => {
      // selecting a rail row may scroll the page: measure the stage each time
      await stage(page).scrollIntoViewIfNeeded();
      const box = (await stage(page).boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      for (let i = 1; i <= 5; i++)
        await page.mouse.move(
          box.x + box.width / 2 + (dx * i) / 5,
          box.y + box.height / 2 + (dy * i) / 5,
        );
      await page.mouse.up();
    };
    await select(page, "Hat");
    const k = 1000 / (await stage(page).boundingBox())!.width;
    await drag(40, -20);
    const moved = await settle(page, (s) => !!s.transforms?.hat, {
      prev: start.src,
    });
    const t = moved.spec.transforms!.hat!;
    expect(Math.abs(Number(t.x) - 40 * k)).toBeLessThanOrEqual(2);
    expect(Math.abs(Number(t.y) + 20 * k)).toBeLessThanOrEqual(2);
    healthy(await inspect(page, moved.src, start.src), "drag");
    await undoRedo(page, start, moved);
    // Scene drags the whole frame; Colours can't move
    await select(page, "Scene");
    await drag(-30, 0);
    await settle(page, (s) => !!s.frame && Number(s.frame.x) < 0);
    await select(page, "Colours");
    const frozen = page.url();
    await drag(30, 30);
    await page.waitForTimeout(200);
    expect(page.url()).toBe(frozen);
    // Move off: dragging does nothing
    await select(page, "Head");
    await move.click();
    await expect(move).toHaveAttribute("aria-pressed", "false");
    await drag(30, 30);
    await page.waitForTimeout(200);
    expect(page.url()).toBe(frozen);
  });
});

/* ---------------------------------------------------------- layer order */

const STAR_VB = /viewBox="([^"]+)"/.exec(
  readFileSync(
    new URL("../../design-assets/Assets/Icons_Deco/Star.svg", import.meta.url),
    "utf8",
  ),
)![1]!;
const LOGO_VB = /viewBox="([^"]+)"/.exec(
  readFileSync(
    new URL(
      "../../design-assets/Assets/Logos/40C3_Logo_0.svg",
      import.meta.url,
    ),
    "utf8",
  ),
)![1]!;
/** The nested <svg> viewBoxes an item paints (laptop: its first and last sticker). */
const itemVbs = (spec: Spec, key: string): string[] =>
  key === "sparkles"
    ? [STAR_VB]
    : key === "laptop"
      ? [LOGO_VB, STAR_VB]
      : [viewBoxOf(key.includes("/") ? key : (spec[key] as string))];

test.describe("layer order", { tag: "@slow" }, () => {
  test("every item goes to the back and to the front of the stage image", async ({
    page,
  }) => {
    await open(page, full);
    await select(page, "Head", "Layers");
    const keys = await page
      .locator(".gen-layers-row")
      .evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.key!));
    expect(keys.length).toBe(11);
    const at = (order: string[], vbs: string[], last: boolean) => {
      const hits = order.flatMap((v, i) => (vbs.includes(v) ? [i] : []));
      return last ? Math.max(...hits) : Math.min(...hits);
    };
    for (const key of keys) {
      const mine = itemVbs(full, key);
      for (const [button, last] of [
        ["Send to back", false],
        ["Bring to front", true],
      ] as const) {
        const before = await rawState(page);
        await page.locator(`.gen-layers-row[data-key="${key}"]`).click();
        const tool = page.getByRole("button", { name: button, exact: true });
        if ((await tool.getAttribute("aria-disabled")) !== "true") {
          await tool.click();
          await settle(page, (s) => !same(s.order, before.spec.order), {
            prev: before.src,
          });
        }
        const after = await rawState(page);
        const r = await inspect(page, after.src, before.src);
        healthy(r, `${key} ${button}`);
        for (const other of keys) {
          if (other === key) continue;
          const theirs = itemVbs(full, other).filter((v) => !mine.includes(v));
          if (!theirs.length) continue;
          const a = at(r.order, mine, last);
          const b = at(r.order, theirs, last);
          if (last) expect(a, `${key} in front of ${other}`).toBeGreaterThan(b);
          else expect(a, `${key} behind ${other}`).toBeLessThan(b);
        }
      }
    }
    // Reset order brings back the built-in stacking and an order-free link
    await page
      .getByRole("button", { name: "Reset order", exact: true })
      .click();
    await expect.poll(() => specIn(page.url()).order).toBeUndefined();
  });
});

/* ------------------------------------------------- decoration layout */

test.describe("decoration layout", { tag: "@slow" }, () => {
  const held = ["MagicWand", "Mate", "Music", "Paw"].map(
    (n) => `Deco_Body/DecoBody_${n}`,
  );
  const [wand, mate] = held as [string, string];
  /** Centre (canvas units) of each part's nested <svg> on the stage. */
  const centres = (page: Page, src: string, names: string[]) =>
    page.evaluate(
      ({ src, vbs }) => {
        const svg = decodeURIComponent(src.slice(src.indexOf(",") + 1));
        const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
        return vbs.map((vb) => {
          const e = [...doc.documentElement.querySelectorAll("svg")].find(
            (n) => n.getAttribute("viewBox") === vb,
          );
          const n = (a: string) => Number(e?.getAttribute(a));
          return { x: n("x") + n("width") / 2, y: n("y") + n("height") / 2 };
        });
      },
      { src, vbs: names.map(viewBoxOf) },
    );

  test("held body decos spread over the hands; Place and Move edit one item", async ({
    page,
  }) => {
    const start = await open(page, { ...full, decoBody: held });
    const c = await centres(page, start.src, held);
    for (let i = 0; i < c.length; i++)
      for (let j = i + 1; j < c.length; j++)
        expect(
          Math.hypot(c[i]!.x - c[j]!.x, c[i]!.y - c[j]!.y),
          `${held[i]} vs ${held[j]}`,
        ).toBeGreaterThan(80);
    expect(c[0]!.x).toBeGreaterThan(500); // right hand
    expect(c[1]!.x).toBeLessThan(500); // left hand

    await select(page, "Body deco", "Place");
    const chooser = page.getByRole("group", { name: "Body deco to place" });
    await expect(chooser.getByRole("radio", { name: "All" })).toBeChecked();
    await chooser.getByRole("radio", { name: "Mate", exact: true }).check();
    const pad = page.getByRole("group", { name: "Mate position" });
    await pad.getByRole("slider", { name: "X" }).focus();
    for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
    const moved = await settle(
      page,
      (s) => same(s.decoTransforms, { [mate]: { x: 3 } }) && !s.transforms,
      { prev: start.src },
    );
    // only the mate moved: around its own left-hand centre
    const svg = decodeURIComponent(moved.src);
    expect(svg).toContain("translate(223 810) translate(-220 -810)");
    expect(await centres(page, moved.src, held)).toEqual(c);
    healthy(await inspect(page, moved.src, start.src), "deco item move");

    // the link round-trips the per-item placement
    await page.reload();
    await expect(stage(page)).toHaveAttribute("src", moved.src);
    expect(specIn(page.url()).decoTransforms).toEqual({ [mate]: { x: 3 } });

    // Move drag follows the chosen item
    await select(page, "Body deco", "Place");
    await page
      .getByRole("group", { name: "Body deco to place" })
      .getByRole("radio", { name: "MagicWand", exact: true })
      .check();
    const box = (await stage(page).boundingBox())!;
    const k = 1000 / box.width;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    for (let i = 1; i <= 5; i++)
      await page.mouse.move(
        box.x + box.width / 2 + 8 * i,
        box.y + box.height / 2 - 4 * i,
      );
    await page.mouse.up();
    const dragged = await settle(page, (s) => !!s.decoTransforms?.[wand], {
      prev: moved.src,
    });
    const t = dragged.spec.decoTransforms![wand]!;
    expect(Math.abs(Number(t.x) - 40 * k)).toBeLessThanOrEqual(2);
    expect(Math.abs(Number(t.y) + 20 * k)).toBeLessThanOrEqual(2);
    expect(dragged.spec.decoTransforms![mate]).toEqual({ x: 3 });
    expect(dragged.spec.transforms).toBeUndefined();

    // Reset placement resets the chosen item only; "All" edits the slot
    await page.getByRole("button", { name: "Reset placement" }).click();
    await settle(page, (s) => same(s.decoTransforms, { [mate]: { x: 3 } }));
    await page
      .getByRole("group", { name: "Body deco to place" })
      .getByRole("radio", { name: "All" })
      .check();
    await page
      .getByRole("group", { name: "Body deco position" })
      .getByRole("slider", { name: "Y" })
      .focus();
    await page.keyboard.press("ArrowDown");
    await settle(
      page,
      (s) =>
        same(s.transforms?.decoBody, { y: 1 }) &&
        same(s.decoTransforms, { [mate]: { x: 3 } }),
    );
  });
});

/* -------------------------------------------------------- view & export */

test.describe("view and export", { tag: "@slow" }, () => {
  test.use({ permissions: ["clipboard-read", "clipboard-write"] });
  test("copy link, animate, round crop, SVG/PNG/GIF downloads", async ({
    page,
  }) => {
    const start = await open(page, full, "part.hat");
    await page.getByRole("button", { name: "Copy link" }).click();
    await expect(status(page)).toHaveText("Link copied.");
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(specIn(copied)).toEqual(start.spec);
    expect(new URL(copied).searchParams.get("l")).toBe("part.hat");
    expect(new URL(copied).hash).toBe("#/generator");

    const animate = page.getByRole("button", { name: "Animate" });
    await expect(animate).toHaveAttribute("aria-pressed", "true");
    await animate.click();
    await expect(animate).toHaveAttribute("aria-pressed", "false");
    await animate.click();
    await expect(animate).toHaveAttribute("aria-pressed", "true");
    const round = page.getByRole("button", { name: "Round crop" });
    await expect(stage(page)).toHaveClass(/c40-citizen--round/);
    await round.click();
    await expect(round).toHaveAttribute("aria-pressed", "false");
    await expect(stage(page)).not.toHaveClass(/c40-citizen--round/);
    await round.click();
    await expect(stage(page)).toHaveClass(/c40-citizen--round/);
    // view toggles are not edits
    await expect(page.getByRole("button", { name: "Undo" })).toBeDisabled();

    for (const [ext, magic] of [
      ["svg", "<svg"],
      ["png", "\u0089PNG"],
      ["gif", "GIF89a"],
    ] as const) {
      const download = page.waitForEvent("download");
      await page.mouse.move(0, 0);
      await page
        .getByRole("button", { name: `Download ${ext.toUpperCase()}` })
        .click();
      const file = await download;
      expect(file.suggestedFilename()).toBe(`40c3-citizen.${ext}`);
      const bytes = await readFile((await file.path())!);
      expect(bytes.length, `${ext} size`).toBeGreaterThan(
        ext === "svg" ? 5000 : 2000,
      );
      expect(bytes.subarray(0, magic.length).toString("latin1")).toBe(magic);
      if (ext === "svg") {
        const text = bytes.toString("utf8");
        expect(text).not.toMatch(/undefined|NaN/);
        expect(text).toContain("c40-round-crop");
      }
    }
    await expect(
      page.locator(".gen-export-status[role='status']"),
    ).toContainText("GIF saved");
  });
});

/* ------------------------------------------------------ hand-edited links */

test.describe("hand-edited links", { tag: "@slow" }, () => {
  // regression: a quote in a colour broke the SVG (blank stage), an unknown part
  // name left the stage loading forever, and a non-string tint crashed the page
  const bad: [string, Spec, (s: Spec) => boolean][] = [
    [
      "quote in background",
      { ...minimal, background: '#fff"/><rect fill="red' },
      (s) => s.background === null,
    ],
    [
      "quote in laptop",
      { ...minimal, laptop: '#000"><x' },
      (s) => s.laptop === null,
    ],
    [
      "quote in skin",
      { ...minimal, main: '#123"<' },
      (s) => s.main === undefined,
    ],
    [
      "bad pattern values",
      {
        ...minimal,
        pattern: "Assets/Patterns/Pattern1.svg",
        patternOpacity: '1"/><x',
        patternColor: '"<',
      },
      (s) => s.patternOpacity === undefined && s.patternColor === undefined,
    ],
    [
      "unknown pattern",
      { ...minimal, pattern: "Assets/Patterns/Nope.svg" },
      (s) => s.pattern === null,
    ],
    [
      "unknown head",
      { ...minimal, head: "Head/Head_Nope" },
      (s) => s.head === "Head/Head_Cat",
    ],
    ["unknown hat", { ...minimal, hat: "Hat/Hat_Nope" }, (s) => s.hat === null],
    [
      "part from another folder",
      { ...minimal, eyes: "Nose/Nose1" },
      (s) => s.eyes === null,
    ],
    [
      "deco as a string",
      {
        ...minimal,
        decoHead: "Deco_Head/DecoHead_Horn" as unknown as string[],
      },
      (s) => same(s.decoHead, []),
    ],
    [
      "non-string tint",
      {
        ...minimal,
        tint: { head: 5, nope: "#fff" } as unknown as Record<string, string>,
      },
      (s) => same(s.tint, {}),
    ],
    [
      "string transforms",
      {
        ...minimal,
        transforms: { head: { x: "12" } } as never,
        frame: { scale: "big" } as never,
      },
      (s) => same(s.transforms, { head: {} }) && same(s.frame, {}),
    ],
  ];
  test("load without blanking the stage or crashing", async ({ page }) => {
    for (const [what, spec, fixed] of bad) {
      await page.goto("about:blank");
      await page.goto(link(spec));
      await expect(page.getByRole("heading", { level: 1 }), what).toBeVisible();
      await expect(stage(page), what).toHaveAttribute(
        "src",
        /^data:image\/svg/,
      );
      await expect(stage(page), what).not.toHaveAttribute("aria-busy", "true");
      const src = (await stage(page).getAttribute("src"))!;
      const r = await inspect(page, src, src);
      healthy(r, what);
      expect(decodeURIComponent(src), what).not.toMatch(/fill="red|<x/);
      // the link is repaired as soon as anything is edited
      await select(page, "Sparkles", "Show");
      await flip(page, "Sparkles", true);
      const now = await settle(page, (s) => s.sparkles === true);
      expect(fixed(now.spec), `${what}: ${JSON.stringify(now.spec)}`).toBe(
        true,
      );
    }
  });
});

/** The state one undo step back (then redone), or null if there is none. */
async function stepBack(page: Page): Promise<State | null> {
  const undo = page.getByRole("button", { name: "Undo" });
  if (!(await undo.isEnabled())) return null;
  const now = await state(page);
  await undo.click();
  const back = await settle(page, (s) => !same(s, now.spec));
  await page.getByRole("button", { name: "Redo" }).click();
  await settle(page, (s) => same(s, now.spec), { src: now.src });
  return back;
}
