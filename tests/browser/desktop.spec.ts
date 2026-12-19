import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const origin = () => new URL(test.info().project.use.baseURL ?? "").origin;

for (const mode of ["dark", "light"])
  test(`${mode} desktop theme page`, async ({ page }) => {
    const external: string[] = [];
    const errors: string[] = [];
    page.on("request", (req) => {
      if (!req.url().startsWith(origin()) && !req.url().startsWith("data:"))
        external.push(req.url());
    });
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("response", (response) => {
      if (response.status() >= 400)
        errors.push(`${response.status()} ${response.url()}`);
    });
    await page.goto("/#/desktop");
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
      "Ready-made. No clone.",
      "Take it home.",
    ])
      await expect(page.getByRole("heading", { name })).toBeVisible();
    // every screenshot loads once scrolled into view
    const images = page.locator("main img:not(.motion-slot img)");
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
  await expect(page).toHaveURL(/#\/desktop$/);
  await expect(page).toHaveTitle("40C3 / Desktop Theme");
});

test("old desktop.html links land on the desktop tab", async ({ page }) => {
  await page.goto("/desktop.html");
  await expect(page).toHaveURL(/\/#\/desktop$/);
  await expect(
    page.getByRole("heading", { name: "Boot to citizen.", level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Desktop theme" }),
  ).toHaveAttribute("aria-current", "page");
});

test("in-page anchors scroll without leaving the route", async ({ page }) => {
  await page.goto("/#/desktop");
  await page.getByRole("link", { name: "Install it" }).click();
  await expect(
    page.getByRole("heading", { name: "Take it home." }),
  ).toBeInViewport();
  await expect(page).toHaveURL(/#\/desktop$/);
});
test("screenshot lightbox: zoom, vim keys, command line, yank link", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/#/desktop");
  await page.getByRole("button", { name: /^Zoom: LUKS2 disk unlock$/ }).click();
  // one viewer for screenshots, avatars and wallpapers alike: a neutral name
  const dialog = page.getByRole("dialog", { name: "Image viewer" });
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
    new RegExp(`^${origin().replaceAll(".", "\\.")}/`),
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

test("jump list: every section one tap away, images reserve their space", async ({
  page,
}) => {
  await page.goto("/#/desktop");
  const jump = page.getByRole("navigation", { name: "On this page" });
  await expect(jump.getByRole("link")).toHaveCount(8);
  // every screenshot has its size up front (no layout shift) and decodes off-thread
  const images = await page.locator("main img").evaluateAll((imgs) =>
    imgs.map((img) => ({
      w: img.getAttribute("width"),
      h: img.getAttribute("height"),
      decoding: img.getAttribute("decoding"),
      loading: img.getAttribute("loading"),
      hero: !!img.closest(".hero-art"),
      // decorative motion loops (Chaospost capsule) are not screenshots
      loop: !!img.closest(".c40-motion"),
    })),
  );
  const shots = images.filter((img) => !img.hero && !img.loop);
  expect(shots.length).toBeGreaterThan(30);
  for (const img of shots) {
    expect(Number(img.w)).toBeGreaterThan(0);
    expect(Number(img.h)).toBeGreaterThan(0);
    expect(img.decoding).toBe("async");
    expect(img.loading).toBe("lazy");
  }
  await jump.getByRole("link", { name: /^Avatars/ }).click();
  await expect(
    page.getByRole("heading", { name: "Pick a citizen." }),
  ).toBeInViewport();
  await expect(page).toHaveURL(/#\/desktop$/);
  await expect(jump.getByRole("link", { name: /^Avatars/ })).toHaveAttribute(
    "aria-current",
    "true",
  );
  // the sticky jump list stays on screen and never covers the heading it jumped to
  const nav = (await jump.boundingBox())!;
  const heading = (await page
    .getByRole("heading", { name: "Pick a citizen." })
    .boundingBox())!;
  expect(nav.y).toBeLessThanOrEqual(1);
  expect(heading.y).toBeGreaterThanOrEqual(nav.y + nav.height - 1);
  await jump.getByRole("link", { name: "Install" }).click();
  await expect(
    page.getByRole("heading", { name: "Take it home." }),
  ).toBeInViewport();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test("downloads link the latest release assets, in English and German", async ({
  page,
}) => {
  // network-free: only the hrefs are checked, nothing is downloaded
  const assets = [
    "40C3-Cursor.tar.gz",
    "40C3-wallpapers.zip",
    "40C3-terminals.zip",
    "40C3-boot-lock.zip",
  ];
  // pinned to the tag, not releases/latest (a later release may lack these files)
  const latest =
    "https://github.com/Senci/40c3/releases/download/desktop-theme-v1/";
  for (const [path, label, heading] of [
    ["/#/desktop", (f: string) => `Download ${f}`, "Ready-made. No clone."],
    [
      "/?lang=de#/desktop",
      (f: string) => `${f} herunterladen`,
      "Fertig gepackt. Ohne Klonen.",
    ],
  ] as const) {
    await page.goto(path);
    const section = page.locator("#downloads");
    await page
      .getByRole("navigation", { name: /On this page|Auf dieser Seite/ })
      .getByRole("link", { name: "Downloads" })
      .click();
    await expect(page.getByRole("heading", { name: heading })).toBeInViewport();
    const links = section.locator(
      'a[href*="/releases/download/desktop-theme-v1/40C3-"]',
    );
    await expect(links).toHaveCount(assets.length);
    for (const file of assets) {
      const link = section.getByRole("link", {
        name: label(file),
        exact: true,
      });
      await expect(link).toHaveAttribute("href", latest + file);
      await expect(link).toHaveAttribute("download", "");
    }
    // every card names its size and license
    const cards = section.locator(".download");
    await expect(cards).toHaveCount(assets.length);
    for (const card of await cards.all()) {
      await expect(card.locator("dd").first()).toHaveText(
        /^\d+([.,]\d)? (KB|MB)$/,
      );
      await expect(card.locator("dd").nth(1)).toHaveText(/GPL-3\.0|MIT|CC0/);
    }
    await expect(
      section.getByRole("link", { name: /SHA256SUMS/ }),
    ).toHaveAttribute("href", `${latest}SHA256SUMS`);
    expect(
      (await new AxeBuilder({ page }).include("#downloads").analyze())
        .violations,
    ).toEqual([]);
  }
});
