import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const mode of ["dark", "light"])
  test(`${mode} desktop theme page`, async ({ page }) => {
    const external: string[] = [];
    const errors: string[] = [];
    page.on("request", (req) => {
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
    await page.goto("/desktop.html");
    if (mode === "light")
      await page.getByRole("button", { name: "Switch to light mode" }).click();
    await expect(
      page.getByRole("heading", { name: "Boot to citizen." }),
    ).toBeVisible();
    for (const name of [
      "Before the kernel says hello.",
      "Login and lock, same panel.",
      "A shell with opinions.",
      "Green where it counts.",
      "Pick a citizen.",
      "Wallpapers.",
      "Take it home.",
    ])
      await expect(page.getByRole("heading", { name })).toBeVisible();
    // every screenshot loads once scrolled into view
    const images = page.locator("main img");
    const count = await images.count();
    expect(count).toBeGreaterThan(30);
    for (let i = 0; i < count; i++) {
      const image = images.nth(i);
      await image.scrollIntoViewIfNeeded();
      await expect
        .poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth))
        .toBeGreaterThan(0);
      expect(await image.getAttribute("alt")).toBeTruthy();
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(external).toEqual([]);
    expect(errors).toEqual([]);
  });

test("showcase links to the desktop theme page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Desktop theme" }).click();
  await expect(
    page.getByRole("heading", { name: "Boot to citizen." }),
  ).toBeVisible();
});
test("screenshot lightbox: zoom, vim keys, command line, yank link", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/desktop.html");
  await page.getByRole("button", { name: /^Zoom: LUKS2 disk unlock$/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  const pos = dialog.locator(".c40-lightbox-pos");
  await expect(pos).toContainText(/^3\/\d+/);
  const fitted = await pos.textContent();
  await page.keyboard.press("+");
  await page.keyboard.press("+");
  await expect(pos).not.toHaveText(fitted ?? "");
  await page.keyboard.press("0");
  await page.keyboard.press("n");
  await expect(pos).toContainText(/^4\//);
  await page.keyboard.press("g");
  await page.keyboard.press("g");
  await expect(pos).toContainText(/^1\//);
  await page.keyboard.press(":");
  await page.keyboard.type("5");
  await page.keyboard.press("Enter");
  await expect(pos).toContainText(/^5\//);
  await page.keyboard.press("Y");
  await expect(dialog.getByRole("status")).toContainText("yanked http");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(
    /^http:\/\/127\.0\.0\.1:4173\//,
  );
  await page.keyboard.press("?");
  await expect(
    dialog.getByRole("region", { name: "Keyboard shortcuts" }),
  ).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.keyboard.press("Escape");
  await page.keyboard.press("q");
  await expect(dialog).toBeHidden();
});
