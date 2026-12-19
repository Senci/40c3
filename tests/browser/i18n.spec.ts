import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// German / English: the DE/EN switch, persistence, ?lang= links, meta, axe and
// layout with the longer German strings. Runs on both projects (1440 and 360 px).

const noOverflow = (page: Page) =>
  page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );

test("switching to DE persists across reload and page tabs", async ({
  page,
}) => {
  await page.goto("/?c=keep#/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  const switcher = page.getByRole("group", { name: "Sprache / Language" });
  await expect(switcher.getByRole("button", { name: "EN" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await switcher.getByRole("button", { name: "DE" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  await expect(
    page.getByRole("heading", { level: 1, name: "Schwer zu fassen." }),
  ).toBeVisible();
  await expect(page).toHaveTitle("40C3 / Citizen-UI-Kit");
  expect(
    await page.locator('meta[name="description"]').getAttribute("content"),
  ).toContain("Interfaces für Citizens");
  // ?lang= is rewritten in place: other params and the hash stay
  const url = new URL(page.url());
  expect(url.search).toBe("?c=keep&lang=de");
  expect(url.hash).toBe("#/");
  expect(await page.evaluate(() => localStorage.getItem("c40-lang"))).toBe(
    "de",
  );

  // a page tab keeps the language (and the ?lang= in the address bar)
  const nav = page.getByRole("navigation", { name: "Seiten" });
  await nav.getByRole("link", { name: "Desktop-Theme" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Vom Boot zum Citizen." }),
  ).toBeVisible();
  await expect(page).toHaveTitle("40C3 / Desktop-Theme");
  expect(new URL(page.url()).searchParams.get("lang")).toBe("de");

  // reload without the parameter: localStorage still says German
  await page.goto("/#/desktop");
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  await expect(page).toHaveTitle("40C3 / Desktop-Theme");
  await expect(
    page.getByRole("link", { name: "Zum Inhalt springen" }),
  ).toBeAttached();

  // and back
  await page
    .getByRole("group", { name: "Sprache / Language" })
    .getByRole("button", { name: "EN" })
    .click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveTitle("40C3 / Desktop Theme");
  await expect(
    page.getByRole("heading", { level: 1, name: "Boot to citizen." }),
  ).toBeVisible();
});

test("a ?lang=de link opens German without touching the stored choice", async ({
  page,
}) => {
  await page.goto("/?lang=de#/desktop");
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  await expect(page).toHaveTitle("40C3 / Desktop-Theme");
  await expect(
    page.getByRole("heading", { name: "Bevor der Kernel Hallo sagt." }),
  ).toBeVisible();
  expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toBe(
    "https://senci.github.io/40c3/?lang=de",
  );
  expect(
    await page.evaluate(() => localStorage.getItem("c40-lang")),
  ).toBeNull();
  // ?lang=en wins over a stored German choice
  await page.evaluate(() => localStorage.setItem("c40-lang", "de"));
  await page.goto("/?lang=en#/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveTitle("40C3 / Citizen Interface Kit");
});

test("hreflang alternates, sitemap and console c40.lang()", async ({
  page,
  request,
  isMobile,
}) => {
  test.skip(isMobile, "metadata is viewport-independent");
  await page.goto("/");
  const alternates = await page
    .locator('link[rel="alternate"][hreflang]')
    .evaluateAll((links) =>
      links.map(
        (l) => `${l.getAttribute("hreflang")} ${l.getAttribute("href")}`,
      ),
    );
  expect(alternates).toEqual([
    "en https://senci.github.io/40c3/?lang=en",
    "de https://senci.github.io/40c3/?lang=de",
    "x-default https://senci.github.io/40c3/",
  ]);
  const ld = await page
    .locator('script[type="application/ld+json"]')
    .textContent();
  expect(JSON.parse(ld ?? "[]")[0].inLanguage).toEqual(["en", "de"]);
  const xml = await (await request.get("./sitemap.xml")).text();
  expect(xml).toContain('hreflang="de"');
  expect(xml).toContain("<loc>https://senci.github.io/40c3/?lang=de</loc>");

  expect(await page.evaluate(() => window.c40.lang("de"))).toBe("de");
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  await expect(page).toHaveTitle("40C3 / Citizen-UI-Kit");
  expect(await page.evaluate(() => window.c40.lang("tlh"))).toBe("de");
  expect(await page.evaluate(() => window.c40.lang("en"))).toBe("en");
  await expect(page).toHaveTitle("40C3 / Citizen Interface Kit");
});

for (const path of ["/#/", "/#/desktop"])
  test(`axe and layout in German: ${path}`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("c40-lang", "de"));
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await noOverflow(page)).toBe(true);
    if (path === "/#/") {
      // every kit tab with the longer German strings
      for (const tab of [
        "Eingaben",
        "Bewegung",
        "Citizens",
        "Grafiken",
        "Grundlagen",
        "Komponenten",
      ]) {
        await page.getByRole("tab", { name: tab, exact: true }).click();
        await expect(
          page.getByRole("tab", { name: tab, exact: true }),
        ).toHaveAttribute("aria-selected", "true");
        expect(await noOverflow(page), tab).toBe(true);
      }
      await page.getByRole("tab", { name: "Eingaben", exact: true }).click();
      await expect(page.getByRole("slider", { name: "Neigung" })).toBeVisible();
    }
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

test("Lightbox chrome and :help in German", async ({ page }) => {
  await page.goto("/?lang=de#/desktop");
  await page
    .getByRole("button", { name: "Vergrößern: Limine-Bootmenü" })
    .click();
  const viewer = page.getByRole("dialog", {
    name: "Bildbetrachter: Limine-Bootmenü",
  });
  await expect(viewer).toBeVisible();
  await expect(
    viewer.getByRole("button", { name: "Betrachter schließen" }),
  ).toBeVisible();
  await expect(
    viewer.getByRole("button", { name: "Nächstes Bild" }),
  ).toBeVisible();
  await viewer.press("?");
  const help = viewer.getByRole("region", { name: "Tastenkürzel" });
  await expect(help).toBeVisible();
  await expect(
    help.getByRole("heading", { name: ":help Betrachter" }),
  ).toBeVisible();
  await expect(help).toContainText("nächstes / vorheriges Bild");
  await viewer.press("?");
  await viewer.press(":");
  await page.keyboard.type("frobnicate");
  await page.keyboard.press("Enter");
  await expect(viewer.getByRole("status")).toHaveText(
    "E492: Kein Editor-Befehl: frobnicate",
  );
  await viewer.press("q");
  await expect(viewer).toBeHidden();
});

test("the Citizen generator in German", async ({ page }) => {
  await page.goto("/?lang=de#/generator");
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  await expect(
    page.getByRole("img", {
      name: "Dein Citizen, so wie er gerade zusammengebaut ist",
    }),
  ).toHaveAttribute("src", /^data:image\/svg/);
  // the layer rail
  const rail = page.getByRole("navigation", { name: "Bearbeiten" });
  for (const row of ["Körper", "Kopf", "Augen", "Kopf-Deko", "Farben", "Szene"])
    await expect(
      rail.getByRole("radio", { name: row, exact: true }),
    ).toBeAttached();
  await expect(
    rail.getByRole("button", { name: "Kopf komplett sperren" }),
  ).toBeVisible();
  // part names are German too: "Augen 7", "Katze", never "Eyes 7" or "Cat"
  await expect(rail).not.toContainText(/\b(Eyes|Mouth|Nose) \d/);
  for (const name of ["Katze", "Einhorn", "Schädel", "Rund 0", "Ritter"])
    await expect(
      page.getByRole("radio", { name, exact: true }).first(),
    ).toBeAttached();
  await expect(
    page.getByRole("radio", { name: "Skull", exact: true }),
  ).toHaveCount(0);
  // the inspector tabs for the selected head
  const tabs = page.getByRole("tablist", { name: "Kopf: Einstellungen" });
  for (const tab of ["Teil", "Farbe", "Position"])
    await expect(
      tabs.getByRole("tab", { name: tab, exact: true }),
    ).toBeVisible();
  await tabs.getByRole("tab", { name: "Position", exact: true }).click();
  await expect(page.getByRole("slider", { name: "Drehung" })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Platzierung zurücksetzen" }),
  ).toBeVisible();
  // the scene has its own tabs
  await rail.getByRole("radio", { name: "Szene", exact: true }).check();
  await expect(
    page
      .getByRole("tablist", { name: "Szenen-Einstellungen" })
      .getByRole("tab", { name: "Hintergrund" }),
  ).toBeVisible();
  // dice tooltip on keyboard focus
  const dice = page.getByRole("button", { name: "Würfeln", exact: true });
  await page.keyboard.press("Tab");
  await dice.focus();
  await expect(
    page
      .getByRole("tooltip")
      .filter({ hasText: "Unendlichen Unwahrscheinlichkeitsdrive anwerfen" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { name: "Mitnehmen" })).toBeVisible();
  await expect(page.getByRole("button", { name: "GIF laden" })).toBeVisible();
  expect(await noOverflow(page)).toBe(true);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
