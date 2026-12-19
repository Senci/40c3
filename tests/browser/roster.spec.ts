import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// The roster: ten citizen save slots (2 x 5) in a collapsible panel, kept in
// localStorage, synced across tabs, with undo for overwrite and delete.
test.use({ locale: "en-US" });

type Spec = Record<string, unknown>;
const KEY = "c40-roster-v1";
const OPEN_KEY = "c40-roster-open";

const citizen = (background: string, head = "Head/Head_Cat"): Spec => ({
  body: "Body/Body_Ghost",
  head,
  eyes: "Eyes/Eyes0",
  nose: "Nose/Nose1",
  mouth: "Mouth/Mouth6",
  hair: null,
  hat: "Hat/Hat_GNOME",
  main: "#75b54b",
  accent: "#dfeed5",
  outline: "#031202",
  background,
});
const A = citizen("#031202");
const B = citizen("#b78fbf", "Head/Head_Unicorn");
const b64 = (spec: Spec) =>
  Buffer.from(JSON.stringify(spec)).toString("base64");
const link = (spec: Spec, query = "") =>
  `/?c=${encodeURIComponent(b64(spec))}${query}#/generator`;
const specIn = (url: string): Spec =>
  JSON.parse(
    Buffer.from(new URL(url).searchParams.get("c") ?? "", "base64").toString(),
  ) as Spec;

const roster = (page: Page) =>
  page.getByRole("region", { name: /^(Roster|Kartei)/ });
const toggle = (page: Page) =>
  roster(page).getByRole("button", { name: /^(Roster|Kartei)/ });
const grid = (page: Page) =>
  roster(page).getByRole("group", { name: /Saved citizens|Gespeicherte/ });
const slot = (page: Page, n: number) =>
  grid(page)
    .getByRole("button")
    .nth(n - 1);
const said = (page: Page) => roster(page).locator(".gen-roster-status");
const stageImage = (page: Page) =>
  page.getByRole("img", { name: "Your citizen, as currently assembled" });

/** Seeds the roster (and open state) once per tab; reloads keep what the page wrote. */
async function seed(page: Page, slots: (Spec | null)[], open = false) {
  const raw = JSON.stringify(
    Array.from({ length: 10 }, (_, i) => (slots[i] ? b64(slots[i]) : null)),
  );
  await page.addInitScript(
    ([key, openKey, value, isOpen]) => {
      if (sessionStorage.getItem("roster-seeded")) return;
      sessionStorage.setItem("roster-seeded", "1");
      localStorage.setItem(key!, value!);
      localStorage.setItem(openKey!, isOpen!);
    },
    [KEY, OPEN_KEY, raw, open ? "1" : "0"],
  );
}
async function openRoster(page: Page) {
  if ((await toggle(page).getAttribute("aria-expanded")) !== "true")
    await toggle(page).click();
  await expect(grid(page)).toBeVisible();
}

test("collapsed by default; the open state survives a reload", async ({
  page,
}) => {
  await page.goto(link(A));
  await expect(toggle(page)).toHaveAttribute("aria-expanded", "false");
  await expect(toggle(page)).toContainText("0/10");
  await expect(grid(page)).toBeHidden();
  await toggle(page).click();
  await expect(toggle(page)).toHaveAttribute("aria-expanded", "true");
  await expect(grid(page).getByRole("button")).toHaveCount(10);
  await page.reload();
  await expect(toggle(page)).toHaveAttribute("aria-expanded", "true");
  await expect(grid(page)).toBeVisible();
  await toggle(page).click();
  await page.reload();
  await expect(toggle(page)).toHaveAttribute("aria-expanded", "false");
});

test("save, thumbnail, load (one undo step), current-slot highlight and reload", async ({
  page,
}) => {
  await page.goto(link(A));
  await openRoster(page);
  await expect(slot(page, 1)).toHaveAccessibleName("Slot 1, empty. Save here");
  const original = await stageImage(page).getAttribute("src");
  await slot(page, 1).click();
  await expect(said(page)).toHaveText("Saved to slot 1.");
  await expect(toggle(page)).toContainText("1/10");
  await expect(slot(page, 1)).toHaveAccessibleName("Slot 1: Cat, Ghost. Load");
  await expect(slot(page, 1)).toHaveAttribute("aria-current", "true");
  await expect(slot(page, 1).locator("img")).toHaveAttribute(
    "src",
    /^data:image\/svg\+xml/,
  );
  expect(
    await slot(page, 1)
      .locator("img")
      .evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth),
  ).toBeGreaterThan(0);

  // a new citizen: the slot no longer matches
  await page.goto(link(B));
  await openRoster(page);
  await expect(slot(page, 1)).not.toHaveAttribute("aria-current", "true");
  const fox = await stageImage(page).getAttribute("src");
  await slot(page, 1).click();
  await expect(said(page)).toHaveText("Loaded slot 1.");
  await expect.poll(() => specIn(page.url())).toEqual(A);
  await expect(stageImage(page)).toHaveAttribute("src", original!);
  await expect(slot(page, 1)).toHaveAttribute("aria-current", "true");
  // loading is one undo step in the editor
  await page.getByRole("button", { name: "Undo", exact: true }).first().click();
  await expect.poll(() => specIn(page.url())).toEqual(B);
  await expect(stageImage(page)).toHaveAttribute("src", fox!);
  await expect(slot(page, 1)).not.toHaveAttribute("aria-current", "true");

  // saved slots survive a reload
  await page.reload();
  await expect(toggle(page)).toContainText("1/10");
  await expect(slot(page, 1)).toHaveAccessibleName("Slot 1: Cat, Ghost. Load");
});

const tool = (page: Page, name: string) =>
  roster(page)
    .getByRole("group", { name: /Roster actions|Kartei-Aktionen/ })
    .getByRole("button", { name, exact: true });
const marks = (page: Page) => grid(page).locator(".gen-roster-mark");
const hint = (page: Page) => roster(page).locator(".gen-note");
/** Every action label sits on one line. */
const labelLines = (page: Page) =>
  roster(page)
    .locator(".gen-roster-action-text")
    .evaluateAll((els) =>
      els.map((e) => {
        const r = e.getBoundingClientRect();
        const lh = parseFloat(getComputedStyle(e).lineHeight) || 14;
        return Math.round(r.height / lh);
      }),
    );

test("Replace and Delete modes: one tap, Undo, then the mode ends", async ({
  page,
}) => {
  await seed(page, [A, null, citizen("#13aea3")], true);
  await page.goto(link(B));
  await expect(grid(page)).toBeVisible();
  const replace = tool(page, "Replace");
  const remove = tool(page, "Delete");
  const undo = roster(page).getByRole("button", { name: "Undo" });
  await expect(undo).toHaveCount(0);
  await expect(marks(page)).toHaveCount(0);
  await expect(replace).toHaveAttribute("aria-pressed", "false");

  // Replace: overlays on the two filled tiles, the hint says what a tap does
  await replace.click();
  await expect(replace).toHaveAttribute("aria-pressed", "true");
  await expect(marks(page)).toHaveCount(2);
  await expect(hint(page)).toHaveText("Tap a slot to replace it.");
  await expect(slot(page, 1)).toHaveAccessibleName(
    "Slot 1: Cat, Ghost. Replace",
  );
  await slot(page, 1).click();
  await expect(said(page)).toHaveText("Slot 1 replaced.");
  await expect(replace).toHaveAttribute("aria-pressed", "false");
  await expect(marks(page)).toHaveCount(0);
  await expect(slot(page, 1)).toHaveAccessibleName(
    "Slot 1: Unicorn, Ghost. Load",
  );
  await expect(slot(page, 1)).toHaveAttribute("aria-current", "true");
  await undo.click();
  await expect(said(page)).toHaveText("Slot 1 restored.");
  await expect(slot(page, 1)).toHaveAccessibleName("Slot 1: Cat, Ghost. Load");
  await expect(undo).toHaveCount(0);

  // tapping the active mode again, or Esc, cancels it
  await replace.click();
  await replace.click();
  await expect(replace).toHaveAttribute("aria-pressed", "false");
  await remove.click();
  await expect(remove).toHaveAttribute("aria-pressed", "true");
  await expect(hint(page)).toHaveText("Tap a slot to delete it.");
  await page.keyboard.press("Escape");
  await expect(remove).toHaveAttribute("aria-pressed", "false");
  await expect(marks(page)).toHaveCount(0);

  // Delete: one tap empties the slot, Undo brings it back
  await remove.click();
  await expect(
    grid(page).locator(".gen-roster-mark[data-mark='delete']"),
  ).toHaveCount(2);
  await slot(page, 3).click();
  await expect(said(page)).toHaveText("Slot 3 deleted.");
  await expect(slot(page, 3)).toHaveAccessibleName("Slot 3, empty. Save here");
  await expect(remove).toHaveAttribute("aria-pressed", "false");
  await expect(toggle(page)).toContainText("1/10");
  await undo.click();
  await expect(slot(page, 3)).toHaveAccessibleName("Slot 3: Cat, Ghost. Load");
  await expect(toggle(page)).toContainText("2/10");

  // an empty tile saves in any mode
  await remove.click();
  await slot(page, 2).click();
  await expect(said(page)).toHaveText("Saved to slot 2.");
  await expect(remove).toHaveAttribute("aria-pressed", "false");
  // the stage never moved
  expect(specIn(page.url())).toEqual(B);
});

test("Save fills the next free slot; on a full roster it enters Replace", async ({
  page,
}) => {
  const nine = Array.from({ length: 9 }, (_, i) =>
    citizen(`#${(i + 1).toString(16).repeat(6)}`),
  );
  await seed(page, [null, ...nine], true);
  await page.goto(link(B));
  const save = tool(page, "Save");
  await save.click();
  await expect(said(page)).toHaveText("Saved to slot 1.");
  await save.click();
  await expect(said(page)).toHaveText("Already saved in slot 1.");
  await page.goto(link(A));
  await save.click();
  await expect(said(page)).toHaveText("Roster full. Tap a slot to replace it.");
  await expect(tool(page, "Replace")).toHaveAttribute("aria-pressed", "true");
  await expect(marks(page)).toHaveCount(10);
  await slot(page, 4).click();
  await expect(said(page)).toHaveText("Slot 4 replaced.");
  await expect(slot(page, 4)).toHaveAttribute("aria-current", "true");
});

test("a second tab sees saves and deletes at once", async ({ page }) => {
  await seed(page, [], true);
  await page.goto(link(A));
  await expect(grid(page)).toBeVisible();
  const other = await page.context().newPage();
  await other.goto(link(B));
  await expect(grid(other)).toBeVisible();

  await slot(page, 1).click();
  await expect(slot(other, 1)).toHaveAccessibleName("Slot 1: Cat, Ghost. Load");
  await expect(toggle(other)).toContainText("1/10");
  await tool(other, "Save").click();
  await expect(said(other)).toHaveText("Saved to slot 2.");
  await expect(slot(page, 2)).toHaveAccessibleName(
    "Slot 2: Unicorn, Ghost. Load",
  );
  await tool(other, "Delete").click();
  await slot(other, 1).click();
  await expect(slot(page, 1)).toHaveAccessibleName("Slot 1, empty. Save here");
  await other.close();
});

test("keyboard: one tab stop, arrows, Enter per mode, Delete, Esc and Ctrl+S", async ({
  page,
}) => {
  await seed(page, [], true);
  await page.goto(link(A));
  await expect(grid(page)).toBeVisible();
  const tabStops = await grid(page)
    .getByRole("button")
    .evaluateAll((els) => els.filter((e) => e.tabIndex === 0).length);
  expect(tabStops).toBe(1);
  await slot(page, 1).focus();
  const focused = () =>
    page.evaluate(() =>
      [...document.querySelectorAll(".gen-roster-slot")].indexOf(
        document.activeElement!,
      ),
    );
  await page.keyboard.press("ArrowRight");
  expect(await focused()).toBe(1);
  await page.keyboard.press("ArrowDown");
  expect(await focused()).toBe(6);
  await page.keyboard.press("ArrowDown"); // bottom row stays
  expect(await focused()).toBe(6);
  await page.keyboard.press("ArrowUp");
  expect(await focused()).toBe(1);
  await page.keyboard.press("End");
  expect(await focused()).toBe(9);
  await page.keyboard.press("ArrowRight"); // wraps
  expect(await focused()).toBe(0);
  await page.keyboard.press("ArrowLeft");
  expect(await focused()).toBe(9);
  await page.keyboard.press("Home");
  expect(await focused()).toBe(0);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  // arrows only pick: nothing is loaded or saved
  await expect(said(page)).toHaveText("");
  await page.keyboard.press("Enter");
  await expect(said(page)).toHaveText("Saved to slot 3.");
  await expect(slot(page, 3)).toHaveAttribute("aria-current", "true");

  // Enter follows the mode: Delete mode empties the picked tile
  await tool(page, "Delete").click();
  await slot(page, 3).focus();
  await page.keyboard.press("Enter");
  await expect(said(page)).toHaveText("Slot 3 deleted.");
  await expect(tool(page, "Delete")).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press("Enter"); // empty again: saves
  await expect(said(page)).toHaveText("Saved to slot 3.");
  // the Delete key works directly, without a mode
  await page.keyboard.press("Delete");
  await expect(said(page)).toHaveText("Slot 3 deleted.");
  await expect(slot(page, 3)).toBeFocused();

  // Ctrl+S: the next free slot, from anywhere on the page
  await page.locator("body").click({ position: { x: 2, y: 2 } });
  await page.keyboard.press("Control+s");
  await expect(said(page)).toHaveText("Saved to slot 1.");
  await page.keyboard.press("Control+s");
  await expect(said(page)).toHaveText("Already saved in slot 1.");
});

test("Ctrl+S on a full roster opens it in Replace mode and focuses a slot", async ({
  page,
}) => {
  const ten = Array.from({ length: 10 }, (_, i) =>
    citizen(`#${(i + 1).toString(16).repeat(6)}`),
  );
  await seed(page, ten, false);
  await page.goto(link(B));
  await expect(toggle(page)).toContainText("10/10");
  await expect(grid(page)).toBeHidden();
  await page.keyboard.press("Control+s");
  await expect(said(page)).toHaveText("Roster full. Tap a slot to replace it.");
  await expect(toggle(page)).toHaveAttribute("aria-expanded", "true");
  await expect(slot(page, 1)).toBeFocused();
  await expect(tool(page, "Replace")).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(tool(page, "Replace")).toHaveAttribute("aria-pressed", "false");
});

test("corrupt storage reads as an empty roster", async ({ page }) => {
  await page.addInitScript(
    ([key]) => {
      if (sessionStorage.getItem("roster-seeded")) return;
      sessionStorage.setItem("roster-seeded", "1");
      localStorage.setItem(key!, "{not json");
    },
    [KEY],
  );
  await page.goto(link(A));
  await expect(toggle(page)).toContainText("0/10");
  await openRoster(page);
  await slot(page, 4).click();
  await expect(said(page)).toHaveText("Saved to slot 4.");
});

test("axe in both themes and modes, German strings, no overflow or wrapping at 320/360/1440", async ({
  page,
}) => {
  await seed(page, [A, null, B], true);
  await page.goto(link(A));
  await expect(slot(page, 1)).toHaveAttribute("aria-current", "true");
  await page.keyboard.press("Delete"); // nothing focused: no-op
  await slot(page, 1).focus();
  await page.keyboard.press("Delete"); // shows Undo too
  await expect(
    roster(page).getByRole("button", { name: "Undo" }),
  ).toBeVisible();
  for (const theme of ["dark", "light"]) {
    if (theme === "light")
      await page.getByRole("button", { name: "Switch to light mode" }).click();
    for (const mode of [null, "Replace", "Delete"]) {
      if (mode) await tool(page, mode).click();
      const axe = await new AxeBuilder({ page })
        .include(".gen-roster")
        .analyze();
      expect(axe.violations).toEqual([]);
      if (mode) await page.keyboard.press("Escape");
    }
  }
  for (const width of [320, 360, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await expect
      .poll(() =>
        page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        ),
      )
      .toBeLessThanOrEqual(0);
    // 2 x 5 still fits with touch-sized tiles
    const box = await slot(page, 5).boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    const tops = await grid(page)
      .getByRole("button")
      .evaluateAll(
        (els) =>
          [
            ...new Set(
              els.map((e) => Math.round(e.getBoundingClientRect().top)),
            ),
          ].length,
      );
    expect(tops).toBe(2);
    expect(await labelLines(page)).toEqual([1, 1, 1]);
  }

  await page.goto(link(A, "&lang=de"));
  await expect(toggle(page)).toContainText("Kartei");
  await expect(slot(page, 2)).toHaveAccessibleName(
    "Platz 2, leer. Hier sichern",
  );
  await tool(page, "Sichern").click();
  await expect(said(page)).toHaveText("In Platz 1 gesichert.");
  await expect(slot(page, 1)).toHaveAccessibleName(
    "Platz 1: Katze, Geist. Laden",
  );
  await tool(page, "Ersetzen").click();
  await expect(hint(page)).toHaveText(
    "Tipp einen Platz an, um ihn zu ersetzen.",
  );
  await tool(page, "Löschen").click();
  await expect(hint(page)).toHaveText(
    "Tipp einen Platz an, um ihn zu löschen.",
  );
  for (const width of [320, 360]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    ).toBeLessThanOrEqual(0);
    expect(await labelLines(page)).toEqual([1, 1, 1]);
  }
  const axe = await new AxeBuilder({ page }).include(".gen-roster").analyze();
  expect(axe.violations).toEqual([]);
});
