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
    // the Components tab is the catalogue (tests/browser/catalogue.spec.ts)
    await expect(
      page.getByRole("searchbox", { name: "Search components" }),
    ).toBeVisible();
    await page.getByRole("tab", { name: "Components", exact: true }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(
      page.getByRole("tab", { name: "Inputs", exact: true }),
    ).toBeFocused();
    // arrow on past Inputs (and Motion, once it lands) to Citizens
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press("ArrowRight");
      if (
        await page
          .getByRole("tab", { name: "Citizens", exact: true })
          .evaluate((el) => el === document.activeElement)
      )
        break;
    }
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

test("a cold toolkit tab link lands on its tab, a tab click stays put", async ({
  page,
}) => {
  await page.goto("/#/kit/graphics");
  const graphics = page.getByRole("tab", { name: "Graphics", exact: true });
  await expect(graphics).toHaveAttribute("aria-selected", "true");
  // not left at the hero, screens above the panel: the tab is focused at the top
  await expect(graphics).toBeFocused();
  await expect(graphics).toBeInViewport();
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
  const top = async () => (await graphics.boundingBox())!.y;
  expect(await top()).toBeLessThan(200);
  // a plain visit to the kit stays at the top
  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  // clicking a tab keeps it where it was: no jump
  await page.goto("/#/kit/graphics");
  await expect(graphics).toBeFocused();
  await page.waitForTimeout(300);
  const citizens = page.getByRole("tab", { name: "Citizens", exact: true });
  await citizens.click();
  await expect(page).toHaveURL(/#\/kit\/citizens$/);
  await page.waitForTimeout(300);
  // (a shorter panel may clamp the scroll a little; the tab stays in view)
  await expect(citizens).toBeFocused();
  await expect(citizens).toBeInViewport();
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
    // the hero's button comes first (the catalogue has its own ShuffleCitizen)
    await page.getByRole("button", { name: "Shuffle" }).first().click();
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

test("inputs tab: every control drives the bench, one undo step per change", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/#/kit/inputs");
  await expect(
    page.getByRole("tab", { name: "Inputs", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(
    page.getByRole("heading", { name: "Turn the knobs. Undo the damage." }),
  ).toBeVisible();
  const readout = page.locator(".bench-readout");
  await expect(readout).toContainText("tilt 0°");
  const tilt = page.getByRole("slider", { name: "Tilt" });
  await tilt.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(readout).toContainText("tilt 2°");
  const undo = page.getByRole("button", { name: "Undo" });
  await expect(undo).toBeEnabled();
  await undo.click();
  await expect(readout).toContainText("tilt 1°");
  await page.getByRole("button", { name: "Redo" }).click();
  await expect(readout).toContainText("tilt 2°");
  // Ctrl+Z inside the bench, as promised in the lead
  await tilt.focus();
  await page.keyboard.press("Control+z");
  await expect(readout).toContainText("tilt 1°");
  await page.getByRole("spinbutton", { name: "Size" }).fill("150");
  await page.getByRole("spinbutton", { name: "Size" }).press("Enter");
  await expect(readout).toContainText("size 150%");
  await page.getByRole("radio", { name: "Circuit 1" }).check({ force: true });
  await expect(page.getByRole("radio", { name: "Circuit 1" })).toBeChecked();
  await page.getByRole("radio", { name: "Magenta (#eb5d9d)" }).check({
    force: true,
  });
  await expect(readout).toContainText("#eb5d9d");
  await expect(
    page.getByRole("img", { name: "The test subject, shaped by the controls" }),
  ).toHaveAttribute("src", /^data:image\/svg/);
  for (const name of [
    "Slider",
    "NumberField",
    "ColorPicker",
    "SegmentedControl",
    "XYPad",
    "OptionGrid",
    "useHistory",
    "ShuffleCitizen",
  ])
    await expect(
      page.getByRole("button", { name: `Copy ${name} usage` }),
    ).toBeVisible();
  await page.getByRole("button", { name: "Copy XYPad usage" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    'import { XYPad } from "@40c3/react";',
  );
  await page.getByRole("button", { name: "Reroll" }).click();
  await expect(page.locator(".shuffle-card .c40-badge")).toHaveText(
    /\d+ rolled/,
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test("kit hero says what the kit is and how to install it", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".hero-description")).toContainText(
    "React + TypeScript interface kit",
  );
  await page.getByRole("link", { name: "Get the kit" }).click();
  await expect(
    page.getByRole("heading", { name: "Get the kit. Three commands." }),
  ).toBeInViewport();
  // the in-page anchor scrolls; the route stays the kit
  expect(page.url()).not.toContain("#install");
  for (const label of ["pack command", "add command", "import usage"])
    await expect(
      page.getByRole("button", { name: `Copy ${label}` }),
    ).toBeVisible();
  await page.getByRole("link", { name: "Browse components" }).click();
  await expect(
    page.getByRole("tab", { name: "Components", exact: true }),
  ).toBeInViewport();
});

test("Konami code engages the Heart of Gold, Escape lands it", async ({
  page,
}) => {
  await page.goto("/");
  const app = page.locator(".c40.app");
  await expect(app).not.toHaveClass(/heart-of-gold/);
  await page.locator("h1").click();
  for (const key of [
    "ArrowUp",
    "ArrowUp",
    "ArrowDown",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "ArrowLeft",
    "ArrowRight",
    "b",
    "a",
  ])
    await page.keyboard.press(key);
  await expect(app).toHaveClass(/heart-of-gold/);
  const badge = page.getByRole("button", { name: /Heart of Gold/ });
  await expect(badge).toBeVisible();
  // the superscript reads as a power; touch screens are told a tap lands too
  const coarse = await page.evaluate(
    () => matchMedia("(pointer: coarse)").matches,
  );
  await expect(badge).toHaveAccessibleName(
    new RegExp(
      `^Heart of Gold, improbability two to the power of 276,709 to 1\\.\\s*${coarse ? "Tap or Esc" : "Esc"} to land$`,
    ),
  );
  await expect(badge.locator(".hog-exit")).toHaveText(
    coarse ? "Tap or Esc to land" : "Esc to land",
  );
  // docked clear of the header: tabs and switches stay usable
  const box = (await badge.boundingBox())!;
  for (const part of await page
    .locator(".site-nav a, .lang-option, .theme-toggle, .wordmark")
    .all()) {
    const b = (await part.boundingBox())!;
    const apart =
      b.x + b.width <= box.x ||
      box.x + box.width <= b.x ||
      b.y + b.height <= box.y ||
      box.y + box.height <= b.y;
    expect(apart, await part.innerText()).toBe(true);
  }
  expect(
    await page.evaluate(() => sessionStorage.getItem("c40-heart-of-gold")),
  ).toBe("on");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  // kept for this tab across reloads and page tabs
  await page.reload();
  await expect(app).toHaveClass(/heart-of-gold/);
  await page.keyboard.press("Escape");
  await expect(app).not.toHaveClass(/heart-of-gold/);
  expect(
    await page.evaluate(() => sessionStorage.getItem("c40-heart-of-gold")),
  ).toBeNull();
  // the shared event (used by the console command) switches the same mode
  await page.evaluate(() =>
    window.dispatchEvent(
      new CustomEvent("c40:heart-of-gold", { detail: { on: true } }),
    ),
  );
  await expect(app).toHaveClass(/heart-of-gold/);
  await page.getByRole("button", { name: /Heart of Gold/ }).click();
  await expect(app).not.toHaveClass(/heart-of-gold/);
  // typing the code into a text field doesn't count
  await page.getByLabel("Search components").focus();
  for (const key of ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown"])
    await page.keyboard.press(key);
  for (const key of ["ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight"])
    await page.keyboard.press(key);
  await page.keyboard.type("ba");
  await expect(app).not.toHaveClass(/heart-of-gold/);
});

test.describe(() => {
  // the service worker precaches every chunk and would bypass page.route
  test.use({ serviceWorkers: "block" });
  test("slow page code: Don't Panic; failed page code: Marvin", async ({
    page,
  }) => {
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    await page.route(/\/assets\/kit-[^/]*\.js$/, async (route) => {
      await held;
      await route.continue();
    });
    // abort the desktop chunk from the start: the header may prefetch it while idle
    await page.route(/\/assets\/desktop-[^/]*\.js$/, (route) => route.abort());
    await page.goto("/");
    const loading = page
      .getByRole("status")
      .filter({ hasText: /Don.t Panic\./ });
    await expect(loading).toBeVisible();
    await expect(page.locator(".dont-panic")).toHaveCSS(
      "font-family",
      /Jersey 10/,
    );
    release();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(loading).toHaveCount(0);

    await page.getByRole("link", { name: "Desktop theme" }).click();
    const alert = page.getByRole("alert");
    await expect(alert).toContainText("Brain the size of a planet");
    await expect(alert.getByRole("button", { name: "Reload" })).toBeVisible();
  });
});

test("install button appears only when the browser offers it", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();
  const install = page.getByRole("button", { name: "Install app" });
  await page.evaluate(() => {
    const event = new Event("beforeinstallprompt", { cancelable: true });
    Object.assign(event, {
      prompt: () => {
        (window as unknown as { prompted: boolean }).prompted = true;
        return Promise.resolve();
      },
    });
    window.dispatchEvent(event);
  });
  await expect(install).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await install.click();
  expect(
    await page.evaluate(
      () => (window as unknown as { prompted?: boolean }).prompted,
    ),
  ).toBe(true);
  await expect(install).toHaveCount(0);
});

test("offline and back: so long, and the fish return", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();
  await context.setOffline(true);
  await expect(
    page.getByRole("status").filter({ hasText: "thanks for all the fish" }),
  ).toBeVisible();
  await context.setOffline(false);
  await expect(
    page.getByRole("status").filter({ hasText: "The fish are back." }),
  ).toBeVisible();
});

for (const [date, shown] of [
  ["2027-05-25T12:00:00", true],
  ["2027-05-26T12:00:00", false],
] as const)
  test(`towel badge ${shown ? "on" : "off"} for ${date.slice(0, 10)}`, async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date(date));
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.getByText("Towel Day.")).toHaveCount(shown ? 1 : 0);
  });

test("shell gimmicks keep out of the way: footer and motion slots", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".site-footer")).toContainText("Mostly harmless.");
  await expect(page.locator(".site-footer abbr")).toHaveText("42");
  await expect(
    page.locator(
      '.site-footer a[rel="me"][href="https://chaos.social/@senci"]',
    ),
  ).toHaveText("@senci@chaos.social");
  // AI disclosure: in every footer, collapsed, one click to read
  const ai = page.locator(".site-footer details.footer-ai");
  await expect(ai.locator("summary")).toHaveText(
    "AI disclosure: built with AI agents",
  );
  await ai.locator("summary").click();
  await expect(ai).toContainText("AI Slop Ultras");
  await expect(ai.getByRole("link", { name: "How we work" })).toHaveAttribute(
    "href",
    "https://github.com/Senci/40c3#how-this-was-made-ai-disclosure",
  );
  // the crowd's citizens are buttons, so its slot is a labelled landmark;
  // purely decorative loop slots stay hidden from assistive tech
  const crowd = page.getByRole("complementary", { name: "Citizen crowd" });
  await expect(crowd).toHaveAttribute("data-slot", "crowd");
  await expect(crowd).not.toHaveAttribute("aria-hidden", /.*/);
  for (const slot of await page
    .locator(".motion-slot:not([data-slot='crowd'])")
    .all())
    await expect(slot).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(".hero-shuffle-wrap")).toHaveAttribute(
    "title",
    /Infinite Improbability Drive/,
  );
});

for (const width of [320, 768, 1920])
  test(`AI slop band under the header at ${width}px: big, readable, linked`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const band = page.getByRole("link", { name: /^Premium AI slop\*/ });
    await expect(band).toBeVisible();
    await expect(band).toHaveAttribute(
      "href",
      "https://github.com/Senci/40c3#how-this-was-made-ai-disclosure",
    );
    expect(
      await band
        .locator("img")
        .evaluate((el) => (el as HTMLElement).offsetWidth),
    ).toBeGreaterThanOrEqual(width < 768 ? 72 : 108);
    const title = await band
      .locator("strong")
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(title, "headline-sized claim").toBeGreaterThanOrEqual(36);
    // its own row: below the header bar, never on top of it
    const head = (await page.locator(".site-head").boundingBox())!;
    expect(
      (await page.locator(".slop-stage").boundingBox())!.y,
    ).toBeGreaterThanOrEqual(head.y + head.height - 1);
    // the close button sits inside the viewport, even on the tilted tape
    const close = (await page
      .getByRole("button", { name: /Close the AI slop band/ })
      .boundingBox())!;
    expect(close.x + close.width).toBeLessThanOrEqual(width);
  });

test("AI slop band closes, and stays closed across pages and reloads", async ({
  page,
}) => {
  await page.goto("/");
  const band = page.locator(".slop-band");
  await expect(band).toBeVisible();
  await page
    .getByRole("button", { name: "Close the AI slop band (we'll remember)" })
    .click();
  await expect(band).toHaveCount(0);
  await expect(page.locator("main")).toBeFocused();
  await page.reload();
  await expect(page.locator("h1")).toBeVisible();
  await expect(band).toHaveCount(0);
  await page.goto("/#/desktop");
  await expect(page.locator("h1")).toBeVisible();
  await expect(band).toHaveCount(0);
});

test("ticker loops without a gap: one-lap shift, enough copies at any width", async ({
  page,
}) => {
  for (const width of [320, 1440, 2560]) {
    await page.setViewportSize({ width, height: 700 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await expect
      .poll(() =>
        page.evaluate(() => {
          const ticker = document.querySelector<HTMLElement>(".slop-ticker")!;
          const track = ticker.querySelector<HTMLElement>(".slop-track")!;
          const lanes = [...track.querySelectorAll<HTMLElement>(".slop-lane")];
          const lap = parseFloat(getComputedStyle(lanes[0]!).width);
          const shift = parseFloat(track.style.getPropertyValue("--slop-lap"));
          // layout sizes (the tape is tilted, so no bounding boxes)
          return (
            Math.abs(shift - lap) < 0.05 &&
            Math.abs(lanes[1]!.offsetLeft - lanes[0]!.offsetLeft - lap) < 1 &&
            lanes.length * lap - lap >= ticker.offsetWidth
          );
        }),
      )
      .toBe(true);
  }
});

test("Don't press: rearranges the page grid, says please, and a reload restores it", async ({
  page,
}) => {
  await page.goto("/");
  const app = page.locator(".app");
  await expect(app).toHaveAttribute("data-layout", "normal");
  const button = page.getByRole("button", { name: "Don't press" });
  await button.click();
  await expect(app).not.toHaveAttribute("data-layout", "normal");
  await expect(
    page.getByRole("status").filter({ hasText: "Please" }),
  ).toHaveText("Please do not press this button again.");
  const first = await app.getAttribute("data-layout");
  await button.click();
  await expect(app).not.toHaveAttribute("data-layout", first!);
  await expect(page.getByText("We did say please.")).toBeAttached();
  // whatever the layout: no sideways scrolling, no axe violations
  for (let i = 0; i < 6; i++) {
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
    await button.click();
  }
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.reload();
  await expect(app).toHaveAttribute("data-layout", "normal");
});

for (const width of [320, 1920])
  test(`no sideways overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of [
      "/",
      "/#/kit/inputs",
      "/#/kit/graphics",
      "/#/desktop",
    ]) {
      await page.goto("about:blank");
      await page.goto(route);
      await expect(page.locator("h1")).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
        `${route} at ${width}px`,
      ).toBe(true);
    }
  });

test("hero citizen: Edit in generator takes the same citizen to the workbench", async ({
  page,
}) => {
  await page.goto("/");
  const hero = page.getByRole("img", {
    name: "A random Model Citizen, new on every visit",
  });
  await expect(hero).toHaveAttribute("src", /^data:image\/svg/);
  const edit = page.getByRole("link", { name: "Edit in generator" });
  await expect(edit).toHaveAttribute(
    "title",
    "Take this citizen to the workbench",
  );
  const href = (await edit.getAttribute("href"))!;
  expect(href).toMatch(/^\.\/\?c=[^#]+#\/generator$/);
  const spec = (raw: string) =>
    JSON.parse(
      Buffer.from(
        decodeURIComponent(new URL(raw, "http://x/").searchParams.get("c")!),
        "base64",
      ).toString(),
    );
  const sent = spec(href);
  expect(sent.body).toMatch(/^Body\//);
  await edit.click();
  await expect(page).toHaveURL(/\?c=[^#]+#\/generator$/);
  await expect(
    page.getByRole("heading", { name: /Model yourself/, level: 1 }),
  ).toBeVisible();
  expect(spec(page.url())).toEqual(sent);
  // the generator shows that citizen: same parts in its own preview
  const generated = page.locator("main img[src^='data:image/svg']").first();
  await expect(generated).toBeVisible();
  // Back returns to the kit through the router
  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "Difficult to model.", level: 1 }),
  ).toBeVisible();
});
