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
  await expect(
    page.getByText(`${total} components & hooks`).first(),
  ).toBeVisible();
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: `All ${total} components & hooks` }),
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
    // props tables are built on first open (C-21)
    await expect(entry.locator(".cat-props summary")).toHaveText(
      /^(Props|Signature & returns) \(\d+\)$/,
    );
    await expect(entry.locator(".cat-props-table")).toHaveCount(0);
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
  // the exact name first; ColorPicker contains sliders, so it is found too
  await expect(page.locator(".cat-entry").first()).toHaveId("cat-Slider");
  await expect(page.locator("#cat-ColorPicker")).toBeVisible();
  await search.fill("spinbutton");
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: `1 of ${total} components & hooks match` }),
  ).toBeVisible();
  // synonyms, typos and German words (C-07)
  for (const [query, name] of [
    ["dialog", "Lightbox"],
    ["checkbox", "Toggle"],
    ["sliderr", "Slider"],
    ["Schieberegler", "Slider"],
    ["keyboard", "Kbd"],
  ] as const) {
    await search.fill(query);
    await expect(page.locator(`#cat-${name}`), query).toBeVisible();
  }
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
    page
      .getByRole("status")
      .filter({ hasText: `0 of ${total} components & hooks match` }),
  ).toBeVisible();
  // the index says so instead of showing an empty list (C-17)
  await expect(
    page
      .getByRole("navigation", { name: "Component index" })
      .getByText("No matches."),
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
  // deep dive into the Inputs tab lands on the Slider demo itself (C-30)
  await page
    .locator("#cat-Slider")
    .getByRole("link", { name: "Deep dive: Inputs tab" })
    .click();
  await expect(
    page.getByRole("tab", { name: "Inputs", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  const demo = page.locator('[role="tabpanel"]:visible [data-demo~="Slider"]');
  await expect(demo).toBeFocused();
  await expect(demo).toBeInViewport();
  expect(new URL(page.url()).hash).toBe("#/kit/inputs/Slider");
  // Back returns to the catalogue entry, tab and all (C-14)
  await page.goBack();
  expect(new URL(page.url()).hash).toBe("#/kit/components/Slider");
  await expect(
    page.getByRole("tab", { name: "Components", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#cat-Slider")).toBeFocused();
  await expect(page.locator("#cat-Slider")).toBeInViewport();
  await page.goForward();
  await expect(
    page.getByRole("tab", { name: "Inputs", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(demo).toBeInViewport();
});

test("copy buttons copy the barrel import; props expand", async ({ page }) => {
  await openCatalogue(page);
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: "Copy Slider usage" }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('import { Slider } from "@40c3/react";');
  expect(copied).toContain("<Slider");
  // the button itself says so; the card does not move (C-18)
  const copyButton = page.locator("#cat-Slider .usage button");
  await expect(copyButton).toHaveAccessibleName("Slider usage copied");
  const shownWord = copyButton.locator(".usage-swap > :not([data-off])");
  await expect(shownWord).toHaveText("Copied");
  await expect(
    page
      .locator("#cat-Slider")
      .getByRole("status")
      .filter({ hasText: "Copied to clipboard." }),
  ).toBeAttached();
  await expect(shownWord).toHaveText("Copy", { timeout: 4000 });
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
    page
      .getByRole("status")
      .filter({ hasText: `Alle ${total} Komponenten & Hooks` }),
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
  // code stays English for screen readers and translators (C-15)
  await expect(page.locator("#cat-Slider .usage pre")).toHaveAttribute(
    "lang",
    "en",
  );
  await expect(page.locator("#cat-Slider .usage pre")).toHaveAttribute(
    "translate",
    "no",
  );
  // German purposes and keywords are searchable too
  await search.fill("Schieberegler");
  await expect(page.locator("#cat-Slider")).toBeVisible();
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

test("a cold deep link lands with the entry heading in view and focused (C-01, C-31)", async ({
  page,
}) => {
  for (const name of ["useCopy", "Toolbar", "ColorPicker"]) {
    await page.goto("about:blank");
    await page.goto(`/#/kit/components/${name}`);
    const entry = page.locator(`#cat-${name}`);
    await expect(entry).toBeFocused();
    // still there once lazy previews and real card sizes have settled
    await page.waitForTimeout(800);
    await expect(entry.getByRole("heading", { level: 4 })).toBeInViewport({
      ratio: 1,
    });
    await expect(entry).toBeFocused();
  }
  // from another page, the same
  await page.goto("/#/generator");
  await page.evaluate(() => (location.hash = "#/kit/components/Toolbar"));
  await expect(page.locator("#cat-Toolbar")).toBeFocused();
  await page.waitForTimeout(800);
  await expect(
    page.locator("#cat-Toolbar").getByRole("heading", { level: 4 }),
  ).toBeInViewport({ ratio: 1 });
});

test("search is the first stop; the index can be skipped; / and the search chip find it (C-03, C-20)", async ({
  page,
}, testInfo) => {
  await openCatalogue(page);
  const search = page.getByRole("searchbox", { name: "Search components" });
  await page.locator(".catalogue .cat-layout").evaluate((el) => {
    // start right before the catalogue's controls
    const before = document.createElement("button");
    before.textContent = "start";
    el.before(before);
    before.focus();
  });
  await page.keyboard.press("Tab");
  await expect(search).toBeFocused();
  await page.keyboard.press("Tab"); // the switch
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip the index" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("#cat-results")).toBeFocused();
  // `/` from anywhere on the tab (not while typing)
  await page.locator("#cat-Kbd").scrollIntoViewIfNeeded();
  await page.locator("#cat-Kbd h4 a").focus();
  await page.keyboard.press("/");
  await expect(search).toBeFocused();
  await expect(search).toHaveValue("");
  await search.fill("a/b");
  await expect(search).toHaveValue("a/b");
  await search.fill("");
  if (testInfo.project.name === "mobile") {
    // phones: a search chip rides in the sticky index row
    await page.locator("#cat-useLocale").scrollIntoViewIfNeeded();
    const chip = page
      .getByRole("navigation", { name: "Component index" })
      .getByRole("button", { name: "Search" });
    await expect(chip).toBeInViewport();
    await chip.click();
    await expect(search).toBeFocused();
    await expect(search).toBeInViewport();
  }
});

test("the index marks where you are (C-04) and jumps add history (C-14)", async ({
  page,
}, testInfo) => {
  await openCatalogue(page);
  const index = page.getByRole("navigation", { name: "Component index" });
  await index.getByRole("link", { name: /^Motion \d+$/ }).click();
  await expect(page).toHaveURL(/#\/kit\/components\/motion$/);
  await page.locator("#cat-Chaospost").scrollIntoViewIfNeeded();
  await page.evaluate(() =>
    window.scrollBy(
      0,
      document.querySelector("#cat-Chaospost")!.getBoundingClientRect().top -
        innerHeight * 0.32,
    ),
  );
  await expect(
    index.getByRole("link", { name: /^Motion \d+$/ }),
  ).toHaveAttribute("aria-current", "true");
  if (testInfo.project.name === "desktop")
    await expect(
      index.getByRole("link", { name: "Chaospost", exact: true }),
    ).toHaveAttribute("aria-current", "location");
  await expect(index.locator("[aria-current]")).toHaveCount(2);
  // a second jump, then Back twice: each jump was a history entry
  await index.getByRole("link", { name: /^Inputs \d+$/ }).click();
  await expect(page).toHaveURL(/#\/kit\/components\/inputs$/);
  await page.goBack();
  await expect(page).toHaveURL(/#\/kit\/components\/motion$/);
  await expect(page.locator("#cat-group-motion")).toBeFocused();
  await expect(page.locator("#cat-group-motion")).toBeInViewport();
  await page.goBack();
  await expect(page).toHaveURL(/#\/kit\/components$/);
  await expect(
    page.getByRole("tab", { name: "Components", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
});

test("every deep dive lands on its demo; the generator gets a page link (C-06, C-30)", async ({
  page,
}) => {
  await openCatalogue(page);
  const dives = await page
    .locator(".cat-deep-dive")
    .evaluateAll((links) =>
      links
        .map((a) => a.getAttribute("href") ?? "")
        .filter((href) => href.startsWith("./#/")),
    );
  expect(dives.length).toBeGreaterThan(20);
  const byTab = new Map<string, string[]>();
  for (const href of dives) {
    const [, , tab, name] = href.replace(/^\.\/#/, "").split("/");
    if (href.endsWith("#/generator")) continue;
    expect(tab && name, href).toBeTruthy();
    byTab.set(tab!, [...(byTab.get(tab!) ?? []), name!]);
  }
  expect(dives).toContain("./#/generator");
  for (const [tab, names] of byTab) {
    await page.getByRole("tab", { name: new RegExp(`^${tab}$`, "i") }).click();
    const panel = page.locator('[role="tabpanel"]:visible');
    for (const name of names)
      await expect(
        panel.locator(`[data-demo~="${name}"]`).first(),
        `${tab}/${name}`,
      ).toBeAttached();
  }
  // a typed deep link into a lazy tab waits for it
  await page.goto("about:blank");
  await page.goto("/#/kit/motion/TypeLine");
  const demo = page.locator('[data-demo~="TypeLine"]');
  await expect(demo).toBeFocused();
  await expect(demo).toBeInViewport();
});

test("Toolbar preview is one tab stop with arrow keys (C-02)", async ({
  page,
}) => {
  await openCatalogue(page, "#/kit/components/Toolbar");
  const preview = page.locator("#cat-Toolbar .cat-preview");
  await preview.scrollIntoViewIfNeeded();
  const toolbar = preview.getByRole("toolbar", { name: "Zoom tools" });
  const buttons = toolbar.getByRole("button");
  await expect(buttons).toHaveCount(3);
  expect(
    await buttons.evaluateAll((all) =>
      all.map((b) => (b as HTMLElement).tabIndex),
    ),
  ).toEqual([0, -1, -1]);
  await buttons.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(buttons.nth(1)).toBeFocused();
  await page.keyboard.press("Tab");
  // Tab leaves the toolbar: focus is no longer on any of its buttons
  expect(
    await toolbar.evaluate((el) => el.contains(document.activeElement)),
  ).toBe(false);
  await page.keyboard.press("Shift+Tab");
  await expect(buttons.nth(1)).toBeFocused();
});

test("previews: ZoomPan has keyboard tools, OptionGrid labels fit (C-10, C-11)", async ({
  page,
}) => {
  await openCatalogue(page, "#/kit/components/ZoomPan");
  const zoom = page.locator("#cat-ZoomPan .cat-preview");
  await zoom.scrollIntoViewIfNeeded();
  const readout = zoom.locator(".cat-readout-value");
  await expect(readout).toHaveText("1.00");
  await zoom.getByRole("button", { name: "Zoom in" }).click();
  await expect(readout).not.toHaveText("1.00");
  await zoom.getByRole("button", { name: "Fit" }).click();
  await expect(readout).toHaveText("1.00");
  const grid = page.locator("#cat-OptionGrid .cat-preview");
  await grid.scrollIntoViewIfNeeded();
  await expect(grid.locator(".cat-preview-inner")).toHaveAttribute(
    "data-ready",
    "true",
  );
  const cut = await grid.evaluate((root) =>
    [...root.querySelectorAll<HTMLElement>("label *")]
      .filter(
        (el) =>
          el.children.length === 0 &&
          el.textContent?.trim() &&
          el.scrollWidth > el.clientWidth + 1,
      )
      .map((el) => el.textContent),
  );
  expect(cut).toEqual([]);
});

test("structure: no region landmarks per code block, helpers listed, note up front (C-12, C-13, C-16, C-29)", async ({
  page,
}) => {
  await openCatalogue(page);
  // one labelled section for the whole catalogue; code samples and categories
  // are not landmarks (live previews may demo a Panel, which is one)
  const landmarks = await page.evaluate(
    () =>
      [
        ...document.querySelectorAll(
          ".catalogue [role=region], .catalogue section, .catalogue pre[aria-label]",
        ),
      ].filter((el) => !el.closest(".cat-preview")).length,
  );
  expect(landmarks).toBe(0);
  // the API note comes before the first entry
  const order = await page.evaluate(() => {
    const note = document.querySelector(".cat-api-note")!;
    const first = document.querySelector(".cat-entry")!;
    return (
      note.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING
    );
  });
  expect(order).toBeTruthy();
  // helpers & constants account for the rest of the barrel
  const helpers = page.locator("#cat-group-helpers");
  await expect(
    helpers.getByRole("heading", { level: 3, name: /Helpers & constants \d+/ }),
  ).toBeAttached();
  await expect(
    helpers.locator("code", { hasText: /^loopAttrs$/ }),
  ).toBeAttached();
  await expect(
    helpers.locator("code", { hasText: /^defaultCitizen$/ }),
  ).toBeAttached();
  await expect(
    helpers.getByRole("link", { name: "Public exports in the README" }),
  ).toHaveAttribute("href", /#public-exports$/);
  // identifiers are never hyphenated
  expect(
    await page
      .locator("#cat-useHistory .cat-a11y code")
      .first()
      .evaluate((el) => getComputedStyle(el).hyphens),
  ).toBe("manual");
});

test("no layout shift while scrolling the catalogue or loading the kit (C-08, C-09)", async ({
  page,
}) => {
  await page.addInitScript(() => {
    (window as unknown as { __cls: number }).__cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & {
        value: number;
        hadRecentInput: boolean;
      })[])
        if (!entry.hadRecentInput)
          (window as unknown as { __cls: number }).__cls += entry.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  await openCatalogue(page);
  await page.waitForTimeout(500);
  const load = await page.evaluate(
    () => (window as unknown as { __cls: number }).__cls,
  );
  expect(load, "cold load").toBeLessThan(0.1);
  await page.evaluate(
    () => ((window as unknown as { __cls: number }).__cls = 0),
  );
  // a fast fling through every entry
  await page.evaluate(
    () =>
      new Promise<void>((done) => {
        const box = document
          .querySelector(".catalogue")!
          .getBoundingClientRect();
        let y = box.top + scrollY;
        const end = box.bottom + scrollY;
        const step = () => {
          window.scrollTo({ top: y, behavior: "instant" });
          y += 90;
          if (y < end) requestAnimationFrame(step);
          else done();
        };
        step();
      }),
  );
  await page.waitForTimeout(500);
  const scroll = await page.evaluate(
    () => (window as unknown as { __cls: number }).__cls,
  );
  expect(scroll, "scroll").toBeLessThan(0.1);
});

test.describe("with motion", () => {
  test.use({ reducedMotion: "no-preference" });
  test("useLoop preview sweeps a beam inside a still box (C-28)", async ({
    page,
  }) => {
    await openCatalogue(page, "#/kit/components/useLoop");
    const loop = page.locator("#cat-useLoop .cat-loop");
    await loop.scrollIntoViewIfNeeded();
    await expect(loop).toBeVisible();
    const [box, beam] = await loop.evaluate((el) => [
      getComputedStyle(el).animationName,
      getComputedStyle(el, "::before").animationName,
    ]);
    expect(box).toBe("none");
    expect(beam).toBe("cat-sweep");
  });
});

test("1024 px shows the sidebar index with every name (C-19)", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "sets its own viewport");
  await page.setViewportSize({ width: 1024, height: 800 });
  await openCatalogue(page);
  await expect(
    page
      .getByRole("navigation", { name: "Component index" })
      .getByRole("link", { name: "ColorPicker", exact: true }),
  ).toBeVisible();
});
