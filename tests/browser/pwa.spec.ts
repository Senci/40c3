import { test, expect, type Page } from "@playwright/test";

test.skip(
  ({ isMobile }) => isMobile,
  "PWA install and offline behaviour is checked on the desktop project",
);

async function controlled(page: Page): Promise<string> {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.reload();
  await expect
    .poll(() =>
      page.evaluate(() => navigator.serviceWorker.controller?.scriptURL ?? ""),
    )
    .toMatch(/\/sw\.js$/);
  return page.evaluate(() => navigator.serviceWorker.controller!.scriptURL);
}

test("web app manifest is linked, valid and its icons load", async ({
  page,
}) => {
  await page.goto("/");
  const link = page.locator('link[rel="manifest"]');
  await expect(link).toHaveCount(1);
  const href = await link.evaluate((el) => (el as HTMLLinkElement).href);
  const response = await page.request.get(href);
  expect(response.status()).toBe(200);
  const manifest = await response.json();
  expect(manifest).toMatchObject({
    name: "40C3 Model Citizens",
    short_name: "40C3",
    start_url: "./",
    scope: "./",
    display: "standalone",
    background_color: "#031202",
    theme_color: "#031202",
  });
  const icons: { src: string; sizes: string; purpose?: string }[] =
    manifest.icons;
  expect(icons.map((icon) => icon.sizes)).toEqual(
    expect.arrayContaining(["any", "192x192", "512x512"]),
  );
  expect(icons.some((icon) => icon.purpose === "maskable")).toBe(true);
  for (const icon of icons) {
    const res = await page.request.get(new URL(icon.src, href).href);
    expect(res.status(), icon.src).toBe(200);
    expect(res.headers()["content-type"]).toMatch(/^image\//);
  }
  for (const shortcut of manifest.shortcuts as { url: string }[])
    expect(shortcut.url).toMatch(/^\.\/#\/(generator|desktop)$/);
  for (const rel of ["icon", "apple-touch-icon"]) {
    const iconHref = await page
      .locator(`link[rel="${rel}"]`)
      .first()
      .evaluate((el) => (el as HTMLLinkElement).href);
    expect((await page.request.get(iconHref)).status(), rel).toBe(200);
  }
});

test("service worker registers and controls the page", async ({ page }) => {
  const scriptURL = await controlled(page);
  expect(new URL(scriptURL).pathname).toBe("/sw.js");
  const caches = await page.evaluate(() => window.caches.keys());
  expect(caches.some((name) => /^c40-[0-9a-f]{12}$/.test(name))).toBe(true);
});

test("app shell renders offline", async ({ page, context }) => {
  await controlled(page);
  await context.setOffline(true);
  try {
    await page.reload();
    await expect(page.locator("header").first()).toBeVisible();
    await page.goto("/#/generator");
    await page.reload();
    await expect(page.locator("header").first()).toBeVisible();
    expect(page.url()).toMatch(/#\/generator$/);
  } finally {
    await context.setOffline(false);
  }
});
