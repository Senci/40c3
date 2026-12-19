import { test, expect, type Locator, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";

// Layer order: the Layers tab, its buttons, keyboard, drag, history and links.
test.use({ locale: "en-US" });

type Spec = Record<string, unknown> & { order?: string[] };

const start: Spec = {
  body: "Body/Body_Halfcircle",
  head: "Head/Head_Cat",
  eyes: "Eyes/Eyes0",
  nose: "Nose/Nose1",
  mouth: "Mouth/Mouth6",
  hair: null,
  hat: "Hat/Hat_Cap",
  decoHead: ["Deco_Head/DecoHead_Horn", "Deco_Head/DecoHead_Blush"],
  decoBody: ["Deco_Body/DecoBody_Mate"],
  main: "#75b54b",
  accent: "#dfeed5",
  outline: "#031202",
  background: "#b78fbf",
  laptop: "#031202",
  sparkles: true,
};
/** The built-in order of `start`, back to front. */
const DEFAULT = [
  "sparkles",
  "body",
  "Deco_Body/DecoBody_Mate",
  "head",
  "mouth",
  "nose",
  "eyes",
  "Deco_Head/DecoHead_Horn",
  "Deco_Head/DecoHead_Blush",
  "hat",
  "laptop",
];

const link = (spec: Spec) =>
  `/?c=${encodeURIComponent(Buffer.from(JSON.stringify(spec)).toString("base64"))}#/generator`;
const specIn = (url: string): Spec =>
  JSON.parse(
    Buffer.from(new URL(url).searchParams.get("c") ?? "", "base64").toString(),
  ) as Spec;
/** The paint order the link holds (the default when it holds none). */
const orderIn = (page: Page) => specIn(page.url()).order ?? DEFAULT;
const status = (page: Page) => page.locator(".gen-status[role='status']");
const list = (page: Page) =>
  page.getByRole("listbox", { name: "Layers, front to back" });
/** Row keys as listed, front first. */
const rows = (page: Page) =>
  list(page)
    .getByRole("option")
    .evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.key));
const row = (page: Page, key: string) =>
  list(page).locator(`[data-key="${key}"]`);
const tool = (page: Page, name: string) =>
  page
    .getByRole("group", { name: "Layer order" })
    .getByRole("button", { name, exact: true });
const isMobile = () => test.info().project.name === "mobile";

async function openLayers(page: Page, spec: Spec, item = "Hat") {
  await page.goto(link(spec));
  await page.getByRole("radio", { name: item, exact: true }).check();
  await expect(
    page.getByRole("heading", { name: item, level: 2, exact: true }),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Layers", exact: true }).click();
  await expect(list(page)).toBeVisible();
}

async function expectOrder(page: Page, order: string[]) {
  await expect.poll(() => orderIn(page)).toEqual(order);
  await expect.poll(() => rows(page)).toEqual([...order].reverse());
}
const moved = (order: string[], key: string, to: number) => {
  const out = order.filter((k) => k !== key);
  out.splice(to, 0, key);
  return out;
};

test("buttons restack the selected layer, disable at the ends, undo, reset, links", async ({
  page,
}) => {
  await openLayers(page, start);
  await expectOrder(page, DEFAULT);
  const hat = row(page, "hat");
  await expect(hat).toHaveAttribute("aria-selected", "true");
  await expect(
    page.getByRole("button", { name: "Reset order", exact: true }),
  ).toHaveCount(0);

  await tool(page, "Bring forward").click();
  await expect(status(page)).toHaveText("Hat moved to the front.");
  await expectOrder(page, moved(DEFAULT, "hat", 10));
  for (const name of ["Bring forward", "Bring to front"])
    await expect(tool(page, name)).toHaveAttribute("aria-disabled", "true");
  // a disabled end is a no-op that keeps focus
  await tool(page, "Bring to front").click({ force: true });
  await expect(status(page)).toHaveText("Hat moved to the front.");

  await tool(page, "Send to back").click();
  await expect(status(page)).toHaveText("Hat moved to the back.");
  await expectOrder(page, moved(DEFAULT, "hat", 0));
  for (const name of ["Send backward", "Send to back"])
    await expect(tool(page, name)).toHaveAttribute("aria-disabled", "true");
  await expect(tool(page, "Bring forward")).not.toHaveAttribute(
    "aria-disabled",
    "true",
  );

  await tool(page, "Bring forward").click();
  await expect(status(page)).toHaveText("Hat moved in front of Sparkles.");
  await tool(page, "Send backward").click();
  await expect(status(page)).toHaveText("Hat moved to the back.");
  const back = moved(DEFAULT, "hat", 0);
  await expectOrder(page, back);

  // every move is one undo step
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(status(page)).toHaveText("Undid: Layer order.");
  await expectOrder(page, moved(DEFAULT, "hat", 1));
  await page.getByRole("button", { name: "Redo" }).click();
  await expectOrder(page, back);

  // the link carries the order through a reload
  await page.reload();
  await page.getByRole("radio", { name: "Hat", exact: true }).check();
  await page.getByRole("tab", { name: "Layers", exact: true }).click();
  await expectOrder(page, back);
  const img = page.getByRole("img", {
    name: "Your citizen, as currently assembled",
  });
  const vb = (name: string) =>
    /viewBox="([^"]+)"/.exec(
      readFileSync(`design-assets/Citizen_Creator_Assets/${name}.svg`, "utf8"),
    )![1]!;
  // the cap's nested <svg> now comes before (behind) the head's
  await expect
    .poll(async () => {
      const text = decodeURIComponent((await img.getAttribute("src")) ?? "");
      const cap = text.indexOf(`viewBox="${vb("Hat/Hat_Cap")}"`);
      const head = text.indexOf(`viewBox="${vb("Head/Head_Cat")}"`);
      return cap > -1 && head > cap;
    })
    .toBe(true);

  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations).toEqual([]);

  const reset = page.getByRole("button", { name: "Reset order", exact: true });
  await reset.click();
  await expect(status(page)).toHaveText("Layer order reset.");
  await expect.poll(() => specIn(page.url()).order).toBeUndefined();
  await expectOrder(page, DEFAULT);
  await expect(reset).toHaveCount(0);
});

test("keyboard: ] [ with Shift/Ctrl anywhere, arrows and Alt+arrows in the list", async ({
  page,
}) => {
  test.skip(isMobile(), "hardware keyboard shortcuts: desktop only");
  await openLayers(page, start);
  await page.getByRole("heading", { name: "Hat", level: 2 }).focus();
  await page.keyboard.press("BracketLeft");
  await expect(status(page)).toHaveText("Hat moved behind Blush.");
  await expectOrder(page, moved(DEFAULT, "hat", 8));
  await page.keyboard.press("Shift+BracketRight");
  await expect(status(page)).toHaveText("Hat moved to the front.");
  await page.keyboard.press("ControlOrMeta+BracketLeft");
  await expect(status(page)).toHaveText("Hat moved behind Laptop.");
  await page.keyboard.press("ControlOrMeta+Shift+BracketLeft");
  await expect(status(page)).toHaveText("Hat moved to the back.");
  await page.keyboard.press("BracketRight");
  await expect(status(page)).toHaveText("Hat moved in front of Sparkles.");
  await expectOrder(page, moved(DEFAULT, "hat", 1));

  // text fields keep their brackets
  await page.getByRole("radio", { name: "Colours", exact: true }).check();
  const skin = page.getByRole("group", { name: "Skin", exact: true });
  await skin.getByRole("button", { name: "Custom colour" }).click();
  const before = page.url();
  await skin.getByLabel("Hex", { exact: true }).press("BracketRight");
  expect(page.url()).toBe(before);

  // the list: one tab stop, arrows select (and follow in the inspector)
  await page.getByRole("radio", { name: "Hat", exact: true }).check();
  await page.getByRole("tab", { name: "Layers", exact: true }).click();
  const hat = row(page, "hat");
  await expect(hat).toHaveAttribute("tabindex", "0");
  await hat.focus();
  // front first: Laptop … Head, Mate, Body, Hat, Sparkles
  await page.keyboard.press("ArrowUp");
  await expect(row(page, "body")).toBeFocused();
  await expect(row(page, "body")).toHaveAttribute("aria-selected", "true");
  await expect(
    page.getByRole("heading", { name: "Body", level: 2 }),
  ).toBeVisible();
  await page.keyboard.press("Home");
  await expect(row(page, "laptop")).toBeFocused();
  await expect(
    page.getByRole("heading", { name: "Laptop", level: 2 }),
  ).toBeVisible();
  await page.keyboard.press("End");
  await expect(row(page, "sparkles")).toBeFocused();
  await page.keyboard.press("ArrowUp"); // Hat
  await page.keyboard.press("ArrowUp"); // Body
  await page.keyboard.press("ArrowUp"); // Mate: a decoration picks its item
  const mate = row(page, "Deco_Body/DecoBody_Mate");
  await expect(mate).toBeFocused();
  await expect(
    page.getByRole("heading", { name: "Body deco", level: 2 }),
  ).toBeVisible();
  await page.keyboard.press("Alt+ArrowUp");
  await expect(status(page)).toHaveText("Mate moved in front of Head.");
  await expect(mate).toBeFocused();
  await page.keyboard.press("Alt+Shift+ArrowUp");
  await expect(status(page)).toHaveText("Mate moved to the front.");
  await expect(mate).toBeFocused();
  await page.keyboard.press("Alt+ArrowDown");
  await expect(status(page)).toHaveText("Mate moved behind Laptop.");
  expect(orderIn(page).at(-2)).toBe("Deco_Body/DecoBody_Mate");
});

/** Drag `from`'s grip to just above `to` with a mouse or a finger. */
async function dragRow(page: Page, from: Locator, to: Locator) {
  // both rows clear of the sticky stage and layer strip: centre the target
  await to.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await from.scrollIntoViewIfNeeded();
  const grip = from.locator(".gen-layers-grip");
  const a = (await grip.boundingBox())!;
  const b = (await to.boundingBox())!;
  const x = a.x + a.width / 2;
  const y0 = a.y + a.height / 2;
  const y1 = b.y + 4;
  if (!isMobile()) {
    await page.mouse.move(x, y0);
    await page.mouse.down();
    for (let i = 1; i <= 8; i++)
      await page.mouse.move(x, y0 + ((y1 - y0) * i) / 8);
    await expect(to).toHaveAttribute("data-drop", "before");
    await page.mouse.up();
    return;
  }
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", y: number) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y }],
    });
  await touch("touchStart", y0);
  for (let i = 1; i <= 8; i++)
    await touch("touchMove", y0 + ((y1 - y0) * i) / 8);
  await expect(to).toHaveAttribute("data-drop", "before");
  await touch("touchEnd", y1);
}

test("drag a row by its grip to restack it (mouse or touch), one undo step", async ({
  page,
}) => {
  await openLayers(page, start);
  const before = page.url();
  // dragging the bottom row (Sparkles) above the top row (Laptop)
  await dragRow(page, row(page, "sparkles"), row(page, "laptop"));
  await expect(status(page)).toHaveText("Sparkles moved to the front.");
  await expectOrder(page, moved(DEFAULT, "sparkles", 10));
  await expect(row(page, "sparkles")).toHaveAttribute("aria-selected", "true");
  await expect(list(page).locator("[data-drop]")).toHaveCount(0);
  // and a middle row between two others
  await dragRow(page, row(page, "head"), row(page, "hat"));
  await expect(status(page)).toHaveText("Head moved in front of Hat.");
  await page.getByRole("button", { name: "Undo" }).click();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect.poll(() => page.url()).toBe(before);
  await expectOrder(page, DEFAULT);
});
