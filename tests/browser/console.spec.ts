import { test, expect, type Page } from "@playwright/test";

// Console hygiene: every route and kit tab, with a little interaction, must run
// without console errors or warnings, page errors, unhandled rejections or failed
// requests. The c40 console banner (console.log/info) is intentional and allowed.

type Watch = { issues: string[] };

const BAD_TEXT =
  /Content Security Policy|Mixed Content|unique "key" prop|not wrapped in act|hydrat|changing an? (un)?controlled input|Each child in a list/i;

function watch(page: Page): Watch {
  const w: Watch = { issues: [] };
  page.on("console", (msg) => {
    const type = msg.type();
    const text = msg.text();
    if (type === "error" || type === "warning" || type === "assert")
      w.issues.push(`console.${type}: ${text}`);
    else if (BAD_TEXT.test(text)) w.issues.push(`console.${type}: ${text}`);
  });
  page.on("pageerror", (error) =>
    w.issues.push(`pageerror: ${error.name}: ${error.message}`),
  );
  page.on("requestfailed", (request) =>
    w.issues.push(
      `requestfailed: ${request.url()} (${request.failure()?.errorText})`,
    ),
  );
  page.on("response", (response) => {
    if (response.status() >= 400)
      w.issues.push(`HTTP ${response.status()}: ${response.url()}`);
  });
  return w;
}

async function trackRejections(page: Page) {
  await page.addInitScript(() => {
    window.addEventListener("unhandledrejection", (event) => {
      console.error(`unhandledrejection: ${String(event.reason)}`);
    });
  });
}

async function settle(page: Page) {
  await page.waitForLoadState("load");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
}

async function visit(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator("h1").first()).toBeVisible();
  await settle(page);
}

test.describe("console stays clean", () => {
  test.use({ reducedMotion: "no-preference" });

  test.beforeEach(async ({ page }) => trackRejections(page));

  test("kit routes and every tab, shuffle, theme switch and Konami", async ({
    page,
  }) => {
    const w = watch(page);
    await visit(page, "/");
    await page.mouse.move(0, 0);
    await page.getByRole("button", { name: "Shuffle" }).first().click();
    await page.waitForTimeout(2400);
    for (const tab of [
      "components",
      "citizens",
      "graphics",
      "foundations",
      "inputs",
      "motion",
    ]) {
      await visit(page, `/#/kit/${tab}`);
      await page.mouse.wheel(0, 2400);
      await page.waitForTimeout(300);
    }
    await visit(page, "/");
    await page.getByRole("button", { name: "Switch to light mode" }).click();
    await page.getByRole("button", { name: "Switch to dark mode" }).click();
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
    await expect(page.locator(".c40.app")).toHaveClass(/heart-of-gold/);
    await page.keyboard.press("Escape");
    // the console commands log at level "log" only
    await page.evaluate(() => {
      const c40 = (window as unknown as { c40?: { help(): void } }).c40;
      c40?.help();
    });
    await settle(page);
    expect(w.issues).toEqual([]);
  });

  test("generator: dice, Mutate, undo, and a ?c= link", async ({ page }) => {
    const w = watch(page);
    await visit(page, "/");
    const href = await page
      .getByRole("link", { name: "Edit in generator" })
      .first()
      .getAttribute("href");
    await visit(page, "/#/generator");
    await page.mouse.move(0, 0);
    await page.getByRole("button", { name: "Roll the dice" }).click();
    await page.waitForTimeout(2600);
    await page.getByRole("button", { name: "Mutate" }).click();
    await page.waitForTimeout(1400);
    await page.getByRole("button", { name: "Undo" }).click();
    // an edit mid-reel cancels the reel cleanly
    await page.getByRole("button", { name: "Roll the dice" }).click();
    await page.waitForTimeout(300);
    await page.getByRole("button", { name: "Undo" }).click();
    await page.waitForTimeout(2200);
    await visit(page, href!);
    await expect(page).toHaveURL(/\?c=[^#]+#\/generator$/);
    expect(w.issues).toEqual([]);
  });

  test("desktop page with the screenshot lightbox", async ({ page }) => {
    const w = watch(page);
    await visit(page, "/#/desktop");
    await page
      .getByRole("button", { name: /^Zoom: / })
      .first()
      .click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("j");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await page.mouse.wheel(0, 6000);
    await page.waitForTimeout(800);
    expect(w.issues).toEqual([]);
  });

  test("404 page", async ({ page }) => {
    // GitHub Pages serves it with status 404 for unknown paths; vite preview's SPA
    // fallback answers 200 there, so the page itself is checked directly.
    const w = watch(page);
    await page.goto("/404.html");
    await expect(page.getByText(/Don.t Panic/i).first()).toBeVisible();
    await settle(page);
    expect(w.issues).toEqual([]);
  });
});
