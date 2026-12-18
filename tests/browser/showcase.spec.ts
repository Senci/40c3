import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const origin = () => new URL(test.info().project.use.baseURL ?? "").origin;
for (const mode of ["dark", "light"])
  test(`${mode} responsive showcase and gallery`, async ({
    page,
  }, testInfo) => {
    const external: string[] = [];
    const errors: string[] = [];
    const svgRequests: string[] = [];
    page.on("request", (req) => {
      // gallery artwork arrives as <img>; citizen parts (hero shuffle) are fetched
      if (req.url().endsWith(".svg") && req.resourceType() === "image")
        svgRequests.push(req.url());
      if (!req.url().startsWith(origin()) && !req.url().startsWith("data:"))
        external.push(req.url());
    });
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("response", (response) => {
      if (response.status() >= 400)
        errors.push(`${response.status()} ${response.url()}`);
    });
    await page.goto("/");
    if (mode === "light")
      await page.getByRole("button", { name: "Switch to light mode" }).click();
    await expect(
      page.getByRole("heading", { name: "Difficult to model." }),
    ).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(svgRequests.length).toBeLessThan(10);
    expect(
      await page.evaluate(
        () => getComputedStyle(document.documentElement).scrollBehavior,
      ),
    ).toBe("auto");
    expect(
      await page.evaluate(() =>
        ["Hack", "Jersey 10"].every((name) =>
          Array.from(document.fonts).some(
            (face) => face.family.includes(name) && face.status === "loaded",
          ),
        ),
      ),
    ).toBe(true);
    expect(
      await page.evaluate(
        () =>
          document.fonts.check("16px Hack") &&
          document.fonts.check('24px "Jersey 10"'),
      ),
    ).toBe(true);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: `test-results/${testInfo.project.name}-${mode}-showcase.png`,
      fullPage: true,
    });
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.getByRole("button", { name: "Pause sample feed" }).click();
    await expect(page.getByText("Sample feed paused")).toBeVisible();
    await page.getByRole("button", { name: "Resume sample feed" }).click();
    await page.getByRole("tab", { name: "Components", exact: true }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(
      page.getByRole("tab", { name: "Citizens", exact: true }),
    ).toBeFocused();
    await expect(
      page.getByRole("img", {
        name: "A citizen assembled from official parts",
      }),
    ).toHaveAttribute("src", /^data:image\/svg\+xml/);
    await page.keyboard.press("ArrowRight");
    await expect(
      page.getByRole("tab", { name: "Graphics", exact: true }),
    ).toBeFocused();
    await page.getByLabel("Search graphics").fill("bip");
    await expect(page.getByText("1 graphic", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("img", { name: "bip", exact: true }),
    ).toBeVisible();
    await page
      .context()
      .grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.getByRole("button", { name: "Copy usage for bip" }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      '<Artwork asset="Assets/Citizens/bip.svg" alt="bip" />',
    );
    await expect(
      page
        .getByRole("status")
        .filter({ hasText: /Copied|Clipboard unavailable/ }),
    ).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: `test-results/${testInfo.project.name}-${mode}-gallery.png`,
      fullPage: true,
    });
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(external).toEqual([]);
    expect(errors).toEqual([]);
  });
test("demo registration validates and acknowledges local-only submission", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Reserve a seat" }).click();
  await expect(page.getByText("Enter a call sign.")).toBeVisible();
  await page.getByLabel("Call sign").fill("citizen-42");
  await page.getByRole("button", { name: "Reserve a seat" }).click();
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Seat reserved locally for citizen-42." }),
  ).toBeVisible();
});

test("all gallery collections, empty search, foundations and local example", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "Graphics", exact: true }).click();
  await expect(page.getByText("100 graphics", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Preview on pale" }).click();
  await expect(
    page.getByRole("button", { name: "Preview on dark" }),
  ).toBeVisible();
  for (const category of [
    "Citizens",
    "Boxes",
    "Patterns",
    "Icons_Deco",
    "Logos",
    "Banners",
  ]) {
    await page.getByLabel("Collection").selectOption(category);
    const imgs = page.locator(".graphic-preview img");
    expect(await imgs.count()).toBeGreaterThan(0);
    for (const image of await imgs.all()) {
      await image.scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          image.evaluate(
            (node) =>
              (node as HTMLImageElement).complete &&
              (node as HTMLImageElement).naturalWidth > 0,
          ),
        )
        .toBe(true);
    }
  }
  await page.getByLabel("Search graphics").fill("no-such-artwork");
  await expect(
    page.getByText("No graphics match. Try another name or collection."),
  ).toBeVisible();
  await page.getByLabel("Search graphics").fill("");
  await page.getByLabel("Collection").selectOption("Citizens");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: `test-results/${testInfo.project.name}-citizen-collection.png`,
    fullPage: true,
  });
  for (const theme of ["dark", "light"]) {
    await page.getByRole("tab", { name: "Foundations", exact: true }).click();
    if (theme === "light")
      await page.getByRole("button", { name: "Switch to light mode" }).click();
    if (theme === "light")
      await expect(
        page.getByRole("img", {
          name: "40C3 Model Citizens official announcement",
        }),
      ).toHaveAttribute("src", /Lightmode/);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: `test-results/${testInfo.project.name}-${theme}-foundations.png`,
      fullPage: true,
    });
  }
  await page.getByRole("link", { name: "Standalone CSS example" }).click();
  await expect(
    page.getByRole("button", { name: "Invert theme" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Invert theme" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-theme", "light");
});
test("built library browser consumer resolves CSS, fonts and SVG URLs", async ({
  page,
}) => {
  const failures: string[] = [];
  page.on("pageerror", (error) => {
    failures.push(error.message);
    console.error(error.message);
  });
  page.on("response", (response) => {
    if (response.status() >= 400) failures.push(response.url());
  });
  await page.goto("/consumer.html");
  await expect(
    page.getByRole("heading", { name: "Built package consumer" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Consumer button" })).toHaveCSS(
    "min-height",
    "44px",
  );
  await expect
    .poll(() =>
      page
        .getByRole("img", { name: "Consumer bip" })
        .evaluate((node) => (node as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0);
  await page.getByRole("tab", { name: "Second" }).press("Home");
  await expect(page.getByRole("tab", { name: "First" })).toBeFocused();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  expect(failures).toEqual([]);
});

test("page tabs: one app, history, focus and titles", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Pages" });
  const kit = page.getByRole("heading", {
    name: "Difficult to model.",
    level: 1,
  });
  const generator = page.getByRole("heading", {
    name: /Model yourself/,
    level: 1,
  });
  const desktop = page.getByRole("heading", {
    name: "Boot to citizen.",
    level: 1,
  });
  await expect(kit).toBeVisible();
  await expect(
    nav.getByRole("link", { name: "Interface kit" }),
  ).toHaveAttribute("aria-current", "page");
  // the kit doesn't download the generator's GIF encoder or the screenshots
  const loaded = () =>
    page.evaluate(() =>
      performance.getEntriesByType("resource").map((entry) => entry.name),
    );
  expect(
    (await loaded()).some((url) =>
      /\/(generator|desktop)-[^/]*\.js$|\.png$/.test(url),
    ),
  ).toBe(false);

  await nav.getByRole("link", { name: "Citizen generator" }).click();
  await expect(page).toHaveURL(/#\/generator$/);
  await expect(generator).toBeFocused();
  await expect(page).toHaveTitle("40C3 / Citizen Generator");
  await expect(
    nav.getByRole("link", { name: "Citizen generator" }),
  ).toHaveAttribute("aria-current", "page");
  await expect(
    nav.getByRole("link", { name: "Interface kit" }),
  ).not.toHaveAttribute("aria-current", "page");
  await nav.getByRole("link", { name: "Desktop theme" }).click();
  await expect(desktop).toBeFocused();
  await expect(page).toHaveTitle("40C3 / Desktop Theme");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.goBack();
  await expect(generator).toBeVisible();
  await expect(page).toHaveURL(/#\/generator$/);
  await page.goBack();
  await expect(kit).toBeVisible();
  await expect(page).toHaveTitle("40C3 / Citizen Interface Kit");
  await page.goForward();
  await expect(generator).toBeVisible();

  // the skip link lands in the page, not on a route called #main
  await page.reload();
  await expect(generator).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await expect(page).toHaveURL(/#\/generator$/);
});

test("toolkit tabs have their own links", async ({ page }) => {
  await page.goto("/#/kit/graphics");
  await expect(
    page.getByRole("tab", { name: "Graphics", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await page.getByRole("tab", { name: "Foundations", exact: true }).click();
  await expect(page).toHaveURL(/#\/kit\/foundations$/);
  await page.keyboard.press("ArrowLeft");
  await expect(page).toHaveURL(/#\/kit\/graphics$/);
  await page.reload();
  await expect(
    page.getByRole("tab", { name: "Graphics", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
});

test("theme choice survives reloads and tab switches", async ({ page }) => {
  await page.goto("/");
  const app = page.locator(".c40.app");
  await expect(app).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await expect(app).toHaveAttribute("data-theme", "light");
  await page.reload();
  // set before first paint by the inline script, then kept by React
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(app).toHaveAttribute("data-theme", "light");
  expect(
    await page.evaluate(() => ({
      meta: document
        .querySelector('meta[name="theme-color"]')
        ?.getAttribute("content"),
      scheme: getComputedStyle(document.documentElement).colorScheme,
      background: getComputedStyle(document.documentElement).backgroundColor,
    })),
  ).toEqual({
    meta: "#dfeed5",
    scheme: "light",
    background: "rgb(223, 238, 213)",
  });
  await page.getByRole("link", { name: "Desktop theme" }).click();
  await expect(app).toHaveAttribute("data-theme", "light");
  await expect(
    page.getByRole("heading", { name: "Boot to citizen.", level: 1 }),
  ).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await page.reload();
  await expect(app).toHaveAttribute("data-theme", "dark");
  expect(
    await page.evaluate(() =>
      document
        .querySelector('meta[name="theme-color"]')
        ?.getAttribute("content"),
    ),
  ).toBe("#031202");
});

test("every route: readable text, big tap targets, no overflow", async ({
  page,
}) => {
  for (const route of ["/", "/#/generator", "/#/desktop"]) {
    await page.goto(route);
    await expect(page.locator("h1")).toBeVisible();
    const report = await page.evaluate(() => {
      const small: string[] = [];
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
      );
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const el = node.parentElement;
        if (!el || !node.textContent?.trim() || !el.checkVisibility()) continue;
        if (el.closest(".c40-sr-only, [aria-hidden='true'], .skip")) continue;
        const size = parseFloat(getComputedStyle(el).fontSize);
        if (size < 12)
          small.push(`${size}px ${node.textContent.trim().slice(0, 30)}`);
      }
      const links = [...document.querySelectorAll(".site-nav a")].map(
        (a) => a.getBoundingClientRect().height,
      );
      return {
        small,
        links,
        overflow: document.documentElement.scrollWidth > innerWidth,
      };
    });
    // the audit's 12px floor is for phones; desktop keeps the kit's own scale
    if (test.info().project.name === "mobile")
      expect(report.small, route).toEqual([]);
    expect(Math.min(...report.links)).toBeGreaterThanOrEqual(44);
    expect(report.overflow).toBe(false);
    // all three page tabs fit on screen
    for (const link of await page.locator(".site-nav a").all()) {
      const box = (await link.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width);
    }
  }
});

for (const route of ["/", "/#/desktop"])
  test(`hero citizen on ${route} is new per visit and shuffles`, async ({
    page,
  }) => {
    const hero = page.getByRole("img", {
      name: "A random Model Citizen, new on every visit",
    });
    const visits: string[] = [];
    for (let visit = 0; visit < 2; visit++) {
      await page.goto("about:blank");
      await page.goto(route);
      await expect(hero).toHaveAttribute("src", /^data:image\/svg/);
      visits.push((await hero.getAttribute("src"))!);
    }
    expect(visits[0]).not.toBe(visits[1]);
    await page.getByRole("button", { name: "Shuffle" }).click();
    await expect(hero).not.toHaveAttribute("src", visits[1]!);
    await expect(hero).toHaveAttribute("src", /^data:image\/svg/);
    await expect(
      page.getByRole("status").filter({ hasText: "New citizen" }),
    ).toBeAttached();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
