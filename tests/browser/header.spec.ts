import { expect, test, type Page } from "@playwright/test";

// The header must never overlap itself: every width from phone to wide desktop,
// both languages (German labels are longer) and with the Install button shown
// (Chromium fires `beforeinstallprompt`; a synthetic one forces it here).
const widths = [
  320, 360, 390, 414, 600, 761, 800, 1024, 1180, 1280, 1360, 1440, 1920,
];

/** Show the Install button as Chromium would. */
const offerInstall = (page: Page) =>
  page.evaluate(() => {
    const event = new Event("beforeinstallprompt", { cancelable: true });
    Object.assign(event, { prompt: () => Promise.resolve() });
    window.dispatchEvent(event);
  });

/** Boxes of the header's parts, and whether something else covers them. */
const measure = (page: Page) =>
  page.evaluate(() => {
    type Box = {
      name: string;
      left: number;
      top: number;
      right: number;
      bottom: number;
    };
    const boxes: Box[] = [];
    const covered: string[] = [];
    const add = (name: string, el: Element | null, rects?: DOMRect[]) => {
      if (!el) return;
      for (const r of rects ?? [el.getBoundingClientRect()]) {
        if (r.width < 1 || r.height < 1) continue;
        boxes.push({
          name,
          left: r.left,
          top: r.top,
          right: r.right,
          bottom: r.bottom,
        });
        // the four inner corners and the centre must hit the element itself
        // (catches the folded source corner, which is clipped to a triangle)
        for (const [x, y] of [
          [r.left + 2, r.top + 2],
          [r.right - 2, r.top + 2],
          [r.left + 2, r.bottom - 2],
          [r.right - 2, r.bottom - 2],
          [(r.left + r.right) / 2, (r.top + r.bottom) / 2],
        ] as const) {
          const hit = document.elementFromPoint(x, y);
          if (!hit || !(el.contains(hit) || hit.contains(el)))
            covered.push(
              `${name} at ${Math.round(x)},${Math.round(y)}: ${hit?.className}`,
            );
        }
      }
    };
    const text = document.querySelector(".wordmark > span");
    if (text) {
      const range = document.createRange();
      range.selectNodeContents(text);
      add("wordmark text", text, [...range.getClientRects()]);
    }
    add("logo", document.querySelector(".wordmark img"));
    document
      .querySelectorAll(".site-nav a")
      .forEach((a) => add(`tab ${a.textContent}`, a));
    add("language", document.querySelector(".lang-switch"));
    add("theme", document.querySelector(".theme-toggle"));
    add("install", document.querySelector(".install-app"));
    const overlaps: string[] = [];
    for (const [i, a] of boxes.entries())
      for (const b of boxes.slice(i + 1)) {
        if (a.name === b.name) continue;
        const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (x > 0.5 && y > 0.5) overlaps.push(`${a.name} × ${b.name}`);
      }
    const outside = boxes
      .filter((b) => b.left < -0.5 || b.right > innerWidth + 0.5)
      .map((b) => b.name);
    return {
      names: [...new Set(boxes.map((b) => b.name))],
      overlaps,
      covered,
      outside,
      overflow: document.documentElement.scrollWidth > innerWidth,
      height: document.querySelector(".site-header")!.getBoundingClientRect()
        .height,
    };
  });

for (const lang of ["en", "de"] as const)
  test(`header parts never overlap, ${lang}, 320–1920 px, with Install`, async ({
    page,
  }) => {
    test.skip(
      test.info().project.name === "mobile",
      "sets its own viewport widths",
    );
    await page.goto(`/?lang=${lang}#/`);
    await expect(page.locator("h1")).toBeVisible();
    await offerInstall(page);
    await expect(page.locator(".install-app")).toBeVisible();
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(
        () =>
          new Promise((done) =>
            requestAnimationFrame(() => requestAnimationFrame(done)),
          ),
      );
      const report = await measure(page);
      const at = `${lang} @ ${width}px`;
      expect(report.overlaps, at).toEqual([]);
      expect(report.covered, at).toEqual([]);
      expect(report.outside, at).toEqual([]);
      expect(report.overflow, at).toBe(false);
      // the logo, the three tabs and all switches are always on screen
      for (const part of ["logo", "language", "theme", "install"])
        expect(report.names, `${part} ${at}`).toContain(part);
      expect(
        report.names.filter((n) => n.startsWith("tab ")),
        at,
      ).toHaveLength(3);
      // the full name shows wherever there is room for it
      if (width >= 600 && width < 1240)
        expect(report.names, at).toContain("wordmark text");
    }
  });

test("the wordmark keeps its name when only the logo fits", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  await offerInstall(page);
  const home = page.getByRole("link", {
    name: "Model Citizens / Community Edition",
  });
  await expect(home).toBeVisible();
  await expect(home).toHaveAttribute("href", "./#/");
});

for (const [width, lang] of [
  [360, "en"],
  [390, "de"],
  [768, "de"],
  [1024, "en"],
  [1280, "de"],
  [1440, "en"],
] as const)
  test(`the Install button appearing shifts nothing (${width}px ${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`/?lang=${lang}#/`);
    await expect(page.locator("h1")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    const header = page.locator(".site-header");
    const before = (await header.boundingBox())!.height;
    const shift = await page.evaluate(async () => {
      let total = 0;
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & {
          value: number;
          hadRecentInput: boolean;
        })[])
          if (!entry.hadRecentInput) total += entry.value;
      });
      observer.observe({ type: "layout-shift" });
      const event = new Event("beforeinstallprompt", { cancelable: true });
      Object.assign(event, { prompt: () => Promise.resolve() });
      window.dispatchEvent(event);
      await new Promise((done) => setTimeout(done, 500));
      for (const entry of observer.takeRecords() as (PerformanceEntry & {
        value: number;
        hadRecentInput: boolean;
      })[])
        if (!entry.hadRecentInput) total += entry.value;
      observer.disconnect();
      return total;
    });
    await expect(page.locator(".install-app")).toBeVisible();
    expect((await header.boundingBox())!.height).toBe(before);
    expect(shift).toBe(0);
  });
