import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const mode of ["dark", "light"])
  test(`${mode} responsive showcase and gallery`, async ({
    page,
  }, testInfo) => {
    const external: string[] = [];
    const errors: string[] = [];
    const svgRequests: string[] = [];
    page.on("request", (req) => {
      if (req.url().endsWith(".svg")) svgRequests.push(req.url());
      if (
        !req.url().startsWith("http://127.0.0.1:4173") &&
        !req.url().startsWith("data:")
      )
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
