import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";

const origin = () => new URL(test.info().project.use.baseURL ?? "").origin;
const stageImage = (page: Page) =>
  page.getByRole("img", { name: "Your citizen, as currently assembled" });

/** A seeded Math.random, so a citizen shuffled on load is the same every run. */
async function seedRandom(page: Page, seed = 40) {
  await page.addInitScript((start: number) => {
    let s = start >>> 0;
    Math.random = () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }, seed);
}

const specIn = (url: string) =>
  Buffer.from(new URL(url).searchParams.get("c") ?? "", "base64").toString();

/** The current `?c=` payload once the debounced URL update contains `parts`. */
async function sharedSpec(page: Page, ...parts: string[]) {
  await expect
    .poll(() => {
      const json = specIn(page.url());
      return json !== "" && parts.every((part) => json.includes(part));
    })
    .toBe(true);
  return new URL(page.url()).searchParams.get("c")!;
}

for (const mode of ["dark", "light"])
  test(`${mode} citizen generator`, async ({ page }) => {
    const external: string[] = [];
    const errors: string[] = [];
    page.on("request", (req) => {
      const url = req.url();
      if (
        !url.startsWith(origin()) &&
        !url.startsWith("data:") &&
        !url.startsWith("blob:")
      )
        external.push(url);
    });
    page.on("pageerror", (err) => errors.push(err.message));
    await seedRandom(page);
    await page.goto("/#/generator");
    if (mode === "light")
      await page.getByRole("button", { name: "Switch to light mode" }).click();
    await expect(
      page.getByRole("heading", { name: /Model yourself/, level: 1 }),
    ).toBeVisible();
    await expect(page).toHaveTitle("40C3 / Citizen Generator");
    const stage = stageImage(page);
    await expect(stage).toHaveAttribute("src", /^data:image\/svg\+xml/);
    expect(
      await stage.evaluate((img: HTMLImageElement) => img.naturalWidth),
    ).toBeGreaterThan(0);

    // parts, decos and colours change the composed image and the share link
    await page.getByRole("button", { name: "Back to the unicorn" }).click();
    const before = await stage.getAttribute("src");
    await page.getByRole("button", { name: "Next Head" }).click();
    await page.getByRole("button", { name: "Glasses" }).click();
    await page.getByLabel("Teal (#13aea3)").first().check();
    await expect(stage).not.toHaveAttribute("src", before ?? "");
    await sharedSpec(page, "Glasses", "#13aea3");
    await expect(page).toHaveURL(/\?c=[^#]+#\/generator$/);

    // the link alone rebuilds the citizen
    const link = page.url();
    await page.goto("about:blank");
    await page.goto(link);
    await expect(page.getByRole("button", { name: "Glasses" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    // exports: the result is announced in a live region
    const status = page.locator(".gen-status[role='status']");
    for (const [label, ext] of [
      ["Download SVG", "svg"],
      ["Download GIF", "gif"],
    ] as const) {
      const download = page.waitForEvent("download");
      await page.getByRole("button", { name: label }).click();
      expect((await download).suggestedFilename()).toBe(`40c3-citizen.${ext}`);
      await expect(status).toContainText(
        `${ext.toUpperCase()} saved: 40c3-citizen.${ext}`,
      );
    }

    await page.getByRole("button", { name: "Roll the dice" }).click();
    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations).toEqual([]);
    expect(external).toEqual([]);
    expect(errors).toEqual([]);
  });

test("round crop gives the PNG transparent corners", async ({ page }) => {
  await page.goto("/#/generator");
  await page.getByRole("button", { name: "Back to the unicorn" }).click();
  // the unicorn sits on an opaque lilac background
  const corner = async () => {
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download PNG" }).click();
    const path = await (await download).path();
    const bytes = await readFile(path);
    return page.evaluate(async (b64: string) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      return ctx.getImageData(5, 5, 1, 1).data[3];
    }, bytes.toString("base64"));
  };
  expect(await corner()).toBe(0);
  await page.getByText("Round crop", { exact: true }).click();
  await expect(page.getByText("Round crop is off")).toBeVisible();
  expect(await corner()).toBe(255);
});

test("old generator.html#c= share links keep their citizen", async ({
  page,
}) => {
  await page.goto("/#/generator");
  await page.getByRole("button", { name: "Back to the unicorn" }).click();
  await page.getByRole("button", { name: "Glasses" }).click();
  // old links carried raw base64 in the hash; make sure `+` and `/` survive
  const spec = {
    ...JSON.parse(
      Buffer.from(await sharedSpec(page, "Glasses"), "base64").toString(),
    ),
    note: "?>?>~~~>>>???",
  };
  let raw = "";
  for (let pad = 0; pad < 3 && !/\+.*\/|\/.*\+/.test(raw); pad++)
    raw = Buffer.from(" ".repeat(pad) + JSON.stringify(spec)).toString(
      "base64",
    );
  expect(raw).toMatch(/[+/]/);
  for (const legacy of [`/generator.html#c=${raw}`, `/#c=${raw}`]) {
    await page.goto("about:blank");
    await page.goto(legacy);
    await expect(page).toHaveURL(/\/\?c=[^#]+#\/generator$/);
    await expect(page.getByRole("button", { name: "Glasses" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(
      JSON.parse(
        Buffer.from(
          new URL(page.url()).searchParams.get("c")!,
          "base64",
        ).toString(),
      ),
    ).toEqual(spec);
  }
});

test("the preview stays in view while editing", async ({ page }) => {
  await page.goto("/#/generator");
  const stage = stageImage(page);
  for (const heading of ["Colours", "Props", "Take it home"]) {
    await page
      .getByRole("heading", { name: heading, exact: true })
      .scrollIntoViewIfNeeded();
    const box = await stage.boundingBox();
    const height = page.viewportSize()!.height;
    expect(box).not.toBeNull();
    expect(box!.y).toBeGreaterThanOrEqual(-1);
    expect(box!.y + box!.height).toBeLessThanOrEqual(height);
  }
  if (test.info().project.name === "mobile") {
    const bar = await page.locator(".gen-stage").boundingBox();
    expect(bar!.height).toBeLessThanOrEqual(
      page.viewportSize()!.height * 0.42 + 1,
    );
    // the controls are still reachable underneath it
    await page.getByLabel("Teal (#13aea3)").first().check();
    await expect(page.getByLabel("Teal (#13aea3)").first()).toBeChecked();
  }
});

test("each fresh visit starts from a new random citizen", async ({ page }) => {
  const sources: string[] = [];
  for (let visit = 0; visit < 2; visit++) {
    await page.goto("about:blank");
    await page.goto("/#/generator");
    await expect(stageImage(page)).toHaveAttribute("src", /^data:image\/svg/);
    sources.push((await stageImage(page).getAttribute("src"))!);
  }
  expect(sources[0]).not.toBe(sources[1]);
  // …and the share link pins it
  await sharedSpec(page);
  const link = page.url();
  await page.goto("about:blank");
  await page.goto(link);
  await expect(stageImage(page)).toHaveAttribute("src", sources[1]!);
});

test("Roll the dice plays the reel and lands on a new citizen", async ({
  page,
}) => {
  await seedRandom(page, 7);
  await page.goto("/#/generator");
  const stage = stageImage(page);
  await expect(stage).toHaveAttribute("src", /^data:image\/svg/);
  const before = await stage.getAttribute("src");
  await page.getByRole("button", { name: "Roll the dice" }).click();
  await expect(stage).not.toHaveAttribute("src", before ?? "");
  await expect(page.locator(".gen-status")).toHaveText("New citizen rolled.");
  await expect(page.locator(".gen-reel")).toHaveAttribute("data-phase", "idle");
  // the rolled citizen is what the link now holds
  const rolled = await stage.getAttribute("src");
  await expect
    .poll(async () => {
      const url = page.url();
      const other = await page.context().newPage();
      await other.goto(url);
      const img = other.getByRole("img", {
        name: "Your citizen, as currently assembled",
      });
      await expect(img).toHaveAttribute("src", /^data:image\/svg/);
      const src = await img.getAttribute("src");
      await other.close();
      return src;
    })
    .toBe(rolled);
  await page.getByRole("button", { name: "Back to the unicorn" }).click();
  await expect(page.getByRole("button", { name: "Glasses" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
});
