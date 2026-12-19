import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Metadata and the console API are viewport-independent: desktop project only.
test.describe("metadata and console", () => {
  test.skip(({ isMobile }) => isMobile, "checked on the desktop project");

  const SITE = "https://senci.github.io/40c3/";

  test("static SEO meta tags, canonical and Open Graph", async ({ page }) => {
    await page.goto("/");
    const meta = (selector: string) =>
      page.locator(selector).first().getAttribute("content");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    expect(
      await page.locator('link[rel="canonical"]').getAttribute("href"),
    ).toBe(SITE);
    expect(await meta('meta[property="og:type"]')).toBe("website");
    expect(await meta('meta[property="og:url"]')).toBe(SITE);
    expect(await meta('meta[property="og:site_name"]')).toBe(
      "40C3 Model Citizens",
    );
    expect(await meta('meta[property="og:locale"]')).toBe("en_US");
    expect(await meta('meta[property="og:title"]')).toContain("Model Citizens");
    expect(await meta('meta[property="og:description"]')).toBeTruthy();
    expect(await meta('meta[property="og:image"]')).toBe(`${SITE}og.png`);
    expect(await meta('meta[property="og:image:alt"]')).toBeTruthy();
    expect(await meta('meta[name="twitter:card"]')).toBe("summary_large_image");
    expect(await meta('meta[name="fediverse:creator"]')).toBe(
      "@senci@chaos.social",
    );
    expect(await page.locator('link[rel="me"]').getAttribute("href")).toBe(
      "https://chaos.social/@senci",
    );
    // the app still sets per-route titles
    await expect(page).toHaveTitle("40C3 / Citizen Interface Kit");
    await page.goto("/#/generator");
    await expect(page).toHaveTitle("40C3 / Citizen Generator");
  });

  test("JSON-LD parses with the expected types", async ({ page }) => {
    await page.goto("/");
    const blocks = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    const items = blocks.flatMap((text) => {
      const data = JSON.parse(text);
      return Array.isArray(data) ? data : [data];
    });
    const byType = Object.fromEntries(
      items.map((item) => [item["@type"], item]),
    );
    expect(Object.keys(byType).sort()).toEqual([
      "SoftwareSourceCode",
      "WebApplication",
      "WebSite",
    ]);
    for (const item of items)
      expect(item["@context"]).toBe("https://schema.org");
    expect(byType.WebSite.url).toBe(SITE);
    expect(byType.WebApplication).toMatchObject({
      applicationCategory: "DesignApplication",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0" },
      author: {
        "@type": "Person",
        sameAs: ["https://github.com/Senci", "https://chaos.social/@senci"],
      },
    });
    expect(byType.SoftwareSourceCode).toMatchObject({
      codeRepository: "https://github.com/Senci/40c3",
      programmingLanguage: "TypeScript",
    });
  });

  test("og.png, robots.txt and sitemap.xml are served", async ({ request }) => {
    const og = await request.get("./og.png");
    expect(og.status()).toBe(200);
    expect(og.headers()["content-type"]).toBe("image/png");
    const png = await og.body();
    expect(png.subarray(1, 4).toString()).toBe("PNG");
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);

    const robots = await request.get("./robots.txt");
    expect(robots.status()).toBe(200);
    expect(await robots.text()).toContain(`Sitemap: ${SITE}sitemap.xml`);

    const sitemap = await request.get("./sitemap.xml");
    expect(sitemap.status()).toBe(200);
    const xml = await sitemap.text();
    expect(xml).toContain(`<loc>${SITE}</loc>`);
    expect(xml).toContain("<lastmod>2026-12-18</lastmod>");
  });

  test("noscript fallback carries a real h1 and plain links", async ({
    request,
  }) => {
    const html = await (await request.get("./")).text();
    const noscript = html.match(/<noscript>([\s\S]*?)<\/noscript>/)?.[1] ?? "";
    expect(noscript).toMatch(/<h1>40C3 Model Citizens<\/h1>/);
    for (const href of ["./#/generator", "./#/desktop"])
      expect(noscript).toContain(`href="${href}"`);
    expect(html).toContain("The answer is 42.");
  });

  test("window.c40 answers 42 and drives the Heart of Gold", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    const banners: string[] = [];
    page.on("console", (msg) => {
      if (msg.text().includes("type c40.help()")) banners.push(msg.text());
    });
    await page.goto("/");
    await page.waitForFunction(() => typeof window.c40 === "object");
    expect(await page.evaluate(() => window.c40.answer())).toBe(42);
    expect(await page.evaluate(() => typeof window.c40.help)).toBe("function");
    expect(await page.evaluate(() => window.c40.version)).toMatch(/^\d+\.\d+/);
    expect(await page.evaluate(() => window.c40.source())).toBe(
      "https://github.com/Senci/40c3",
    );
    expect(await page.evaluate(() => window.c40.towel())).toContain(
      "massively useful",
    );
    const detail = await page.evaluate(
      () =>
        new Promise<unknown>((resolve) => {
          window.addEventListener(
            "c40:heart-of-gold",
            (event) => resolve(event.detail),
            { once: true },
          );
          window.c40.heartOfGold(true);
        }),
    );
    expect(detail).toEqual({ on: true });
    const shuffled = page.evaluate(
      () =>
        new Promise<boolean>((resolve) => {
          window.addEventListener("c40:shuffle", () => resolve(true), {
            once: true,
          });
        }),
    );
    await page.evaluate(() => window.c40.shuffle());
    expect(await shuffled).toBe(true);
    expect(page.url()).toMatch(/#\/generator$/);
    expect(banners).toHaveLength(1);
    expect(errors).toEqual([]);
  });
});

// The 404 page also runs on mobile (no horizontal overflow).
test("404 page says Don't Panic and links home", async ({ page }) => {
  const response = await page.goto("/404.html");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Don't Panic.",
  );
  const home = page.getByRole("link", { name: "Back to the Model Citizens" });
  await expect(home).toBeVisible();
  // locally the <base> falls back to "/", on GitHub Pages it is "/40c3/"
  expect(
    new URL(await home.evaluate((a) => (a as HTMLAnchorElement).href)).pathname,
  ).toBe("/");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(await page.evaluate(() => window.innerWidth));
});

test("404 page follows the saved theme, else the system", async ({ page }) => {
  const look = () =>
    page.evaluate(() => ({
      background: getComputedStyle(document.body).backgroundColor,
      theme: document
        .querySelector('meta[name="theme-color"]')!
        .getAttribute("content"),
    }));
  const dark = { background: "rgb(3, 18, 2)", theme: "#031202" };
  const light = { background: "rgb(223, 238, 213)", theme: "#dfeed5" };
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/404.html");
  expect(await look()).toEqual(light);
  // the choice from the site's theme toggle wins over the system
  await page.evaluate(() => localStorage.setItem("c40-theme", "dark"));
  await page.reload();
  expect(await look()).toEqual(dark);
  await page.emulateMedia({ colorScheme: "dark" });
  await page.evaluate(() => localStorage.setItem("c40-theme", "light"));
  await page.reload();
  expect(await look()).toEqual(light);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
