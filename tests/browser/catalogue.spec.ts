import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {
  allNames,
  catalogueNames,
  categories,
} from "../../site/pages/kit/catalogue/names";

// The Components tab is the catalogue: one entry per public component and hook
// (the unit test holds `names.ts` against the barrel), search, index, deep links,
// copy buttons, axe in both themes and no overflow from 320 to 1920 px.
test.use({ locale: "en-US" });

const total = allNames.length;

async function openCatalogue(page: Page, hash = "#/kit/components") {
  await page.goto(`/${hash}`);
  await expect(
    page.getByRole("heading", { level: 2, name: "Every part, on the bench." }),
  ).toBeVisible();
}

/** Scroll every entry into view once, so each lazy preview mounts. */
async function mountAll(page: Page) {
  for (const name of allNames) {
    // the preview, not the card: an expanded card can be taller than the viewport
    const preview = page.locator(`#cat-${name} .cat-preview`);
    await preview.scrollIntoViewIfNeeded();
    await expect(preview.locator(".cat-preview-inner")).toHaveAttribute(
      "data-ready",
      "true",
    );
  }
}

const noOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

test("every export has an entry: preview, usage, props, index link", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await openCatalogue(page);
  await expect(
    page.getByRole("tab", { name: "Components", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(page.getByText(`${total} exports`).first()).toBeVisible();
  await expect(
    page.getByRole("status").filter({ hasText: `All ${total} exports` }),
  ).toBeVisible();
  expect(await page.locator(".cat-entry").count()).toBe(total);
  const index = page.getByRole("navigation", { name: "Component index" });
  for (const id of categories)
    await expect(page.locator(`#cat-group-${id} .cat-entry`)).toHaveCount(
      catalogueNames[id].length,
    );
  for (const name of allNames) {
    const entry = page.locator(`#cat-${name}`);
    await expect(
      entry.getByRole("heading", { level: 4, name, exact: true }),
    ).toBeAttached();
    await expect(
      entry.getByRole("button", { name: `Copy ${name} usage` }),
    ).toBeAttached();
    await expect(entry.locator("pre code").last()).toContainText(
      'from "@40c3/react"',
    );
    await expect(
      entry.locator(".cat-props-table tbody tr").first(),
    ).toBeAttached();
    // the sidebar lists every name; phones show category chips only
    if (testInfo.project.name === "desktop")
      await expect(
        index.getByRole("link", { name, exact: true }),
      ).toBeAttached();
  }
  await mountAll(page);
  // headings never skip a level inside the catalogue (h2 > h3 > h4)
  const levels = await page
    .locator(".catalogue")
    .evaluate((root) =>
      [...root.querySelectorAll("h1, h2, h3, h4, h5, h6")].map((h) =>
        Number(h.tagName[1]),
      ),
    );
  expect(levels[0]).toBe(2);
  levels.forEach((level, i) => {
    if (i > 0) expect(level - levels[i - 1]!).toBeLessThanOrEqual(1);
  });
  expect(errors).toEqual([]);
});

test("search filters by name and prop, counts, and has an empty state", async ({
  page,
}) => {
  await openCatalogue(page);
  const search = page.getByRole("searchbox", { name: "Search components" });
  await search.fill("slider");
  await expect(page.locator(".cat-entry")).toHaveCount(1);
  await expect(page.locator("#cat-Slider")).toBeVisible();
  await expect(
    page.getByRole("status").filter({ hasText: `1 of ${total} exports match` }),
  ).toBeVisible();
  // a prop name finds every component that declares it
  await search.fill("onChangeEnd");
  await expect(page.locator(".cat-entry")).toHaveCount(4);
  for (const name of ["Slider", "NumberField", "ColorPicker", "XYPad"])
    await expect(page.locator(`#cat-${name}`)).toBeVisible();
  // several words narrow it down (all must match)
  await search.fill("hook undo");
  await expect(page.locator(".cat-entry")).toHaveCount(1);
  await expect(page.locator("#cat-useHistory")).toBeVisible();
  // the index follows the filter
  await expect(
    page.getByRole("navigation", { name: "Component index" }).getByRole("link"),
  ).not.toHaveCount(categories.length + total);
  await search.fill("towel");
  await expect(page.locator(".cat-entry")).toHaveCount(0);
  await expect(page.getByText("No citizen by that name.")).toBeVisible();
  await expect(
    page.getByText(/Nothing in the kit answers to “towel”/),
  ).toBeVisible();
  await expect(
    page.getByRole("status").filter({ hasText: `0 of ${total} exports match` }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(search).toBeFocused();
  await expect(search).toHaveValue("");
  await expect(page.locator(".cat-entry")).toHaveCount(total);
});

test("index links jump and focus; deep links land; deep dives switch tabs", async ({
  page,
}, testInfo) => {
  await openCatalogue(page);
  const index = page.getByRole("navigation", { name: "Component index" });
  if (testInfo.project.name === "desktop") {
    await index.getByRole("link", { name: "ColorPicker", exact: true }).click();
    await expect(page.locator("#cat-ColorPicker")).toBeFocused();
    await expect(page.locator("#cat-ColorPicker")).toBeInViewport();
    expect(new URL(page.url()).hash).toBe("#/kit/components/ColorPicker");
  }
  // category chips (the only index on phones)
  await index.getByRole("link", { name: /^Motion \d+$/ }).click();
  await expect(page.locator("#cat-group-motion")).toBeFocused();
  await expect(page.locator("#cat-group-motion")).toBeInViewport();
  expect(new URL(page.url()).hash).toBe("#/kit/components/motion");
  // a shared deep link opens the tab and lands on the entry
  await page.goto("about:blank");
  await openCatalogue(page, "#/kit/components/useHistory");
  await expect(page.locator("#cat-useHistory")).toBeFocused();
  await expect(page.locator("#cat-useHistory")).toBeInViewport();
  // the heading anchor puts its own link in the address bar
  await page
    .locator("#cat-Slider")
    .getByRole("link", { name: "Slider", exact: true })
    .click();
  expect(new URL(page.url()).hash).toBe("#/kit/components/Slider");
  await expect(page.locator("#cat-Slider")).toBeFocused();
  // deep dive into the Inputs tab
  await page
    .locator("#cat-Slider")
    .getByRole("link", { name: "Deep dive: Inputs tab" })
    .click();
  await expect(
    page.getByRole("tab", { name: "Inputs", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(
    page.getByRole("tab", { name: "Inputs", exact: true }),
  ).toBeFocused();
  expect(new URL(page.url()).hash).toBe("#/kit/inputs");
});

test("copy buttons copy the barrel import; props expand", async ({ page }) => {
  await openCatalogue(page);
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: "Copy Slider usage" }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('import { Slider } from "@40c3/react";');
  expect(copied).toContain("<Slider");
  await expect(
    page
      .locator("#cat-Slider")
      .getByRole("status")
      .filter({ hasText: /Copied|Clipboard unavailable/ }),
  ).toBeVisible();
  // one entry's props, then all of them
  const slider = page.locator("#cat-Slider details");
  await expect(slider).not.toHaveAttribute("open");
  await page.locator("#cat-Slider summary").click();
  await expect(slider).toHaveAttribute("open");
  await expect(
    page
      .locator("#cat-Slider")
      .getByRole("table", { name: "Props of Slider" })
      .getByRole("rowheader", { name: /onChangeEnd/ }),
  ).toBeVisible();
  await page.locator("label.c40-toggle", { hasText: "Show all props" }).click();
  await expect(page.locator(".cat-props[open]")).toHaveCount(total);
  await expect(
    page.getByRole("switch", { name: "Show all props" }),
  ).toBeChecked();
  await page.locator("label.c40-toggle", { hasText: "Show all props" }).click();
  await expect(page.locator(".cat-props[open]")).toHaveCount(0);
});

for (const mode of ["dark", "light"] as const)
  test(`catalogue passes axe in ${mode} mode`, async ({ page }) => {
    await openCatalogue(page);
    if (mode === "light")
      await page.getByRole("button", { name: "Switch to light mode" }).click();
    await mountAll(page);
    await page.locator("#cat-Slider summary").click();
    await page.locator("#cat-Tooltip").scrollIntoViewIfNeeded();
    expect(
      (await new AxeBuilder({ page }).include(".catalogue").analyze())
        .violations,
    ).toEqual([]);
    expect(await noOverflow(page)).toBe(true);
  });

test("no horizontal overflow at 320, 1440 and 1920 px", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "sets its own viewports");
  for (const width of [320, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await openCatalogue(page);
    await page
      .locator("label.c40-toggle", { hasText: "Show all props" })
      .click();
    await mountAll(page);
    expect(await noOverflow(page), `${width}px`).toBe(true);
    // nothing inside an entry pokes out of its card
    const poking = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>(".cat-entry")]
        .filter((card) => card.scrollWidth > card.clientWidth + 1)
        .map((card) => card.id),
    );
    expect(poking, `${width}px`).toEqual([]);
  }
});

test("German catalogue strings, search and empty state", async ({ page }) => {
  await page.goto("/?lang=de#/kit/components");
  await expect(
    page.getByRole("heading", {
      level: 2,
      name: "Jedes Teil auf der Werkbank.",
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("tab", { name: "Komponenten", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(
    page.getByRole("navigation", { name: "Komponentenverzeichnis" }),
  ).toBeVisible();
  await expect(
    page.getByRole("status").filter({ hasText: `Alle ${total} Exporte` }),
  ).toBeVisible();
  await expect(page.locator("#cat-Button .cat-purpose")).toHaveText(
    "Die Grundaktion: gefüllt als Hauptaktion oder umrandet als Nebenaktion.",
  );
  await expect(
    page.locator("#cat-Button").getByText("Tastatur & Barrierefreiheit"),
  ).toBeVisible();
  const search = page.getByRole("searchbox", {
    name: "Komponenten durchsuchen",
  });
  // German purposes are searchable too
  await search.fill("Rohrpost");
  await expect(page.locator(".cat-entry")).toHaveCount(1);
  await expect(page.locator("#cat-Chaospost")).toBeVisible();
  await search.fill("Handtuch");
  await expect(page.getByText("Kein Citizen dieses Namens.")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Suche leeren" }),
  ).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
  expect(
    (await new AxeBuilder({ page }).include(".catalogue").analyze()).violations,
  ).toEqual([]);
});
