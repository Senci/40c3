import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";

// The generator speaks the site language: pin English so the names below hold.
test.use({ locale: "en-US" });

const origin = () => new URL(test.info().project.use.baseURL ?? "").origin;
const isMobile = () => test.info().project.name === "mobile";
const stageImage = (page: Page) =>
  page.getByRole("img", { name: "Your citizen, as currently assembled" });
const status = (page: Page) => page.locator(".gen-status[role='status']");

type Spec = Record<string, unknown> & {
  transforms?: Record<string, Record<string, unknown>>;
  tint?: Record<string, string>;
};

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

const specIn = (url: string): Spec | null => {
  const raw = new URL(url).searchParams.get("c");
  return raw
    ? (JSON.parse(Buffer.from(raw, "base64").toString()) as Spec)
    : null;
};
const locksIn = (url: string) =>
  (new URL(url).searchParams.get("l") ?? "").split(",").filter(Boolean);

/** The current `?c=` spec once `check` holds for it. */
async function sharedSpec(
  page: Page,
  check: (s: Spec) => boolean = () => true,
) {
  await expect
    .poll(() => {
      const s = specIn(page.url());
      return !!s && check(s);
    })
    .toBe(true);
  return specIn(page.url())!;
}

const unicorn: Spec = {
  body: "Body/Body_Halfcircle",
  head: "Head/Head_Cat",
  eyes: "Eyes/Eyes0",
  nose: "Nose/Nose1",
  mouth: "Mouth/Mouth6",
  hair: null,
  hat: null,
  decoHead: ["Deco_Head/DecoHead_Horn", "Deco_Head/DecoHead_Blush"],
  decoBody: [],
  main: "#75b54b",
  accent: "#dfeed5",
  outline: "#031202",
  background: "#b78fbf",
  laptop: "#031202",
  sparkles: true,
};
const link = (spec: Spec, locks?: string) =>
  `/?c=${encodeURIComponent(Buffer.from(JSON.stringify(spec)).toString("base64"))}${
    locks ? `&l=${locks}` : ""
  }#/generator`;

/** Lockable option groups, mirroring the generator's lock keys. */
function groups(s: Spec): Record<string, string> {
  const j = (v: unknown) => JSON.stringify(v ?? null);
  const layers = [
    "body",
    "head",
    "eyes",
    "nose",
    "mouth",
    "hair",
    "hat",
    "decoHead",
    "decoBody",
    "laptop",
    "sparkles",
  ];
  const out: Record<string, string> = {};
  for (const l of layers) {
    if (l !== "laptop" && l !== "sparkles") out[`part.${l}`] = j(s[l]);
    out[`tint.${l}`] = j(s.tint?.[l]);
    out[`place.${l}`] = j(s.transforms?.[l]);
  }
  for (const c of ["main", "accent", "outline"]) out[`color.${c}`] = j(s[c]);
  out["scene.background"] = j([
    s.background,
    s.backgroundTo,
    s.backgroundAngle,
  ]);
  out["scene.pattern"] = j([
    s.pattern,
    s.patternColor,
    s.patternOpacity,
    s.patternScale,
    s.patternRotate,
  ]);
  out["scene.laptop"] = j(s.laptop);
  out["scene.sparkles"] = j(s.sparkles);
  out["scene.frame"] = j(s.frame);
  out["scene.order"] = j(s.order);
  return out;
}
const changedGroups = (a: Spec, b: Spec) => {
  const ga = groups(a);
  const gb = groups(b);
  return Object.keys(ga).filter((k) => ga[k] !== gb[k]);
};

async function select(page: Page, item: string) {
  await page.getByRole("radio", { name: item, exact: true }).check();
  await expect(
    page.getByRole("heading", { name: item, level: 2, exact: true }),
  ).toBeVisible();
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
    await page.goto(link(unicorn));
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

    // layer rail → inspector; a part tile changes the image and the link
    const before = await stage.getAttribute("src");
    await select(page, "Head deco");
    await page.getByRole("checkbox", { name: "Glasses" }).check();
    await expect(stage).not.toHaveAttribute("src", before ?? "");
    await sharedSpec(page, (s) =>
      JSON.stringify(s.decoHead).includes("Glasses"),
    );

    // colour via the hex field of the custom editor
    await select(page, "Colours");
    const skin = page.getByRole("group", { name: "Skin", exact: true });
    await skin.getByRole("button", { name: "Custom colour" }).click();
    const src = await stage.getAttribute("src");
    await skin.getByLabel("Hex", { exact: true }).fill("#13aea4");
    await skin.getByLabel("Hex", { exact: true }).press("Enter");
    await sharedSpec(page, (s) => s.main === "#13aea4");
    await expect(stage).not.toHaveAttribute("src", src ?? "");

    // exports: announced in their own live region, with a dry sign-off
    const exportStatus = page.locator(".gen-export-status[role='status']");
    for (const [label, ext] of [
      ["Download SVG", "svg"],
      ["Download GIF", "gif"],
    ] as const) {
      const download = page.waitForEvent("download");
      // park the mouse: the kit's 1px hover lift jitters under a resting pointer
      await page.mouse.move(0, 0);
      await page.getByRole("button", { name: label }).click();
      expect((await download).suggestedFilename()).toBe(`40c3-citizen.${ext}`);
      await expect(exportStatus).toContainText(
        `${ext.toUpperCase()} saved: 40c3-citizen.${ext}`,
      );
    }
    await expect(exportStatus).toContainText("Mostly harmless.");

    await page.getByRole("button", { name: "Roll the dice" }).click();
    await expect(status(page)).toHaveText(/New citizen rolled|Improbability/);
    for (const item of ["Head", "Scene"]) {
      await select(page, item);
      const axe = await new AxeBuilder({ page }).analyze();
      expect(axe.violations).toEqual([]);
    }
    expect(external).toEqual([]);
    expect(errors).toEqual([]);
  });

test("the position pad moves the selected layer by keyboard", async ({
  page,
}) => {
  await page.goto(link(unicorn));
  await select(page, "Head");
  await page.getByRole("tab", { name: "Place" }).click();
  const before = await stageImage(page).getAttribute("src");
  const pad = page.getByRole("group", { name: "Head position" });
  const x = pad.getByRole("slider", { name: "X" });
  await x.focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Shift+ArrowDown");
  const spec = await sharedSpec(page, (s) => !!s.transforms?.head);
  expect(spec.transforms?.head).toEqual({ x: 3, y: 10 });
  await expect(stageImage(page)).not.toHaveAttribute("src", before ?? "");
  // and the scale slider shows percent
  await expect(page.getByRole("slider", { name: "Scale" })).toHaveAttribute(
    "aria-valuetext",
    "100%",
  );
});

test("undo and redo: buttons and keyboard shortcuts", async ({ page }) => {
  await page.goto(link(unicorn));
  const undo = page.getByRole("button", { name: "Undo" });
  const redo = page.getByRole("button", { name: "Redo" });
  await expect(undo).toBeDisabled();
  await expect(redo).toBeDisabled();
  const stage = stageImage(page);
  await expect(stage).toHaveAttribute("src", /^data:image\/svg/);
  const original = await stage.getAttribute("src");
  await select(page, "Head");
  await page.getByRole("radio", { name: "Knight" }).check();
  await sharedSpec(page, (s) => s.head === "Head/Head_Knight");
  await expect(undo).toBeEnabled();

  await page.keyboard.press("ControlOrMeta+z");
  await sharedSpec(page, (s) => s.head === "Head/Head_Cat");
  await expect(stage).toHaveAttribute("src", original ?? "");
  await expect(status(page)).toHaveText("Undid: Head.");
  await expect(redo).toBeEnabled();

  await page.keyboard.press("ControlOrMeta+Shift+z");
  await sharedSpec(page, (s) => s.head === "Head/Head_Knight");
  await expect(status(page)).toHaveText("Redid: Head.");

  await undo.click();
  await sharedSpec(page, (s) => s.head === "Head/Head_Cat");
  await redo.click();
  await sharedSpec(page, (s) => s.head === "Head/Head_Knight");

  // text fields keep their own undo
  await select(page, "Colours");
  const skin = page.getByRole("group", { name: "Skin", exact: true });
  await skin.getByRole("button", { name: "Custom colour" }).click();
  await skin.getByLabel("Hex", { exact: true }).fill("#123");
  await skin.getByLabel("Hex", { exact: true }).press("ControlOrMeta+z");
  expect(specIn(page.url())?.head).toBe("Head/Head_Knight");
});

test("dice keep locked options, and everything locked changes nothing", async ({
  page,
}) => {
  await seedRandom(page, 3);
  const start: Spec = {
    ...unicorn,
    tint: { head: "#eb5d9d" },
    transforms: { head: { x: 20, rotate: 10 } },
  };
  await page.goto(link(start));
  const lockHead = page.getByRole("button", {
    name: "Lock all of Head",
    exact: true,
  });
  await lockHead.click();
  await expect(lockHead).toHaveAttribute("aria-pressed", "true");
  for (let i = 0; i < 3; i++) {
    const before = specIn(page.url())!;
    await page.getByRole("button", { name: "Roll the dice" }).click();
    const after = await sharedSpec(
      page,
      (s) => JSON.stringify(s) !== JSON.stringify(before),
    );
    expect(after.head).toBe("Head/Head_Cat");
    expect(after.tint?.head).toBe("#eb5d9d");
    expect(after.transforms?.head).toEqual({ x: 20, rotate: 10 });
  }
  expect(locksIn(page.url())).toEqual(["part.head", "tint.head", "place.head"]);

  await page.getByRole("button", { name: "Lock all", exact: true }).click();
  const frozen = new URL(page.url()).searchParams.get("c");
  await page.getByRole("button", { name: "Roll the dice" }).click();
  await expect(status(page)).toContainText("Everything is locked");
  await page.getByRole("button", { name: "Mutate" }).click();
  await expect(status(page)).toContainText("Evolution needs a little chaos");
  await page.waitForTimeout(400);
  expect(new URL(page.url()).searchParams.get("c")).toBe(frozen);
});

test("Mutate changes one to three unlocked options, one undo step", async ({
  page,
}) => {
  await seedRandom(page, 11);
  await page.goto(link(unicorn, "color.main,part.head"));
  for (let run = 0; run < 5; run++) {
    const before = specIn(page.url())!;
    await page.getByRole("button", { name: "Mutate" }).click();
    const after = await sharedSpec(
      page,
      (s) => JSON.stringify(s) !== JSON.stringify(before),
    );
    const moved = changedGroups(before, after);
    expect(moved.length).toBeGreaterThanOrEqual(1);
    expect(moved.length).toBeLessThanOrEqual(3);
    expect(moved).not.toContain("color.main");
    expect(moved).not.toContain("part.head");
    await expect(status(page)).toContainText("Mutated:");
    if (run === 0) {
      await page.getByRole("button", { name: "Undo" }).click();
      await sharedSpec(
        page,
        (s) => JSON.stringify(s) === JSON.stringify(unicorn),
      );
    }
  }
});

test("a link round-trips parts, transforms, tints, frame and locks", async ({
  page,
}) => {
  const spec: Spec = {
    ...unicorn,
    hat: "Hat/Hat_Cap",
    tint: { hat: "#13aea3", sparkles: "#eb6f83" },
    transforms: { hat: { x: -40, y: 12, scale: 1.2, rotate: -15, flip: true } },
    frame: { scale: 0.9, rotate: 5 },
    background: "#999fcd",
    backgroundTo: "#fab93e",
    backgroundAngle: 135,
    pattern: "Assets/Patterns/Pattern2.svg",
    patternOpacity: 0.5,
  };
  const locks = "part.hat,tint.hat,color.outline,scene.pattern";
  await page.goto(link(spec, locks));
  await expect(stageImage(page)).toHaveAttribute("src", /^data:image\/svg/);
  // nothing is lost or rewritten on load
  await page.waitForTimeout(300);
  expect(specIn(page.url())).toEqual(spec);
  expect(locksIn(page.url())).toEqual(locks.split(","));
  await select(page, "Hat");
  await expect(
    page.getByRole("button", { name: "Lock Hat part" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("tab", { name: "Place" }).click();
  await expect(page.getByRole("slider", { name: "Rotate" })).toHaveValue("-15");
  await expect(page.getByRole("switch", { name: "Mirror" })).toBeChecked();
  // the Hat row shows it carries locks
  await expect(
    page.getByRole("radio", { name: "Hat", exact: true }),
  ).toHaveAccessibleDescription(/has locks/);

  // …and a reload keeps the locks
  await page.reload();
  await select(page, "Hat");
  await expect(
    page.getByRole("button", { name: "Lock Hat part" }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("old share links still load", async ({ page }) => {
  // v1 links: `?c=` without locks, and older `#c=` / generator.html#c= hashes
  await page.goto(link(unicorn));
  await select(page, "Head deco");
  await expect(page.getByRole("checkbox", { name: "Horn" })).toBeChecked();
  expect(locksIn(page.url())).toEqual([]);

  const spec = { ...unicorn, note: "?>?>~~~>>>???" };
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
    await select(page, "Head deco");
    await expect(page.getByRole("checkbox", { name: "Horn" })).toBeChecked();
    expect(specIn(page.url())).toEqual(spec);
  }
  // a link that leaves optional keys out does not inherit the default's horn
  await page.goto(link({ body: "Body/Body_Cape", head: "Head/Head_Skull" }));
  await select(page, "Head deco");
  await expect(page.getByRole("checkbox", { name: "Horn" })).not.toBeChecked();
});

test("an edit right before leaving survives the Back button", async ({
  page,
}) => {
  // regression: the URL write was debounced and cancelled on unmount, so a
  // reset/dice/edit just before navigating away was lost on Back
  await page.goto(link(unicorn));
  await select(page, "Head");
  await page.getByRole("radio", { name: "Skull" }).check();
  await page.evaluate(() => {
    window.location.hash = "#/";
  });
  await expect(page.getByRole("heading", { level: 1 })).not.toHaveText(
    /Model yourself/,
  );
  await page.goBack();
  await select(page, "Head");
  await expect(page.getByRole("radio", { name: "Skull" })).toBeChecked();
});

test.describe("with motion", () => {
  test.use({ reducedMotion: "no-preference" });
  test("an edit during the dice reel wins over the reel's result", async ({
    page,
  }) => {
    // regression: a reel that settled after a reset/edit overwrote it
    await page.goto(link(unicorn));
    await expect(stageImage(page)).toHaveAttribute("src", /^data:image\/svg/);
    await select(page, "Head");
    await page.getByRole("button", { name: "Roll the dice" }).click();
    await page.getByRole("radio", { name: "Skull" }).check();
    await page.waitForTimeout(3000); // the reel takes ~1.8 s
    expect(specIn(page.url())?.head).toBe("Head/Head_Skull");
    await expect(page.locator(".gen-view")).toHaveAttribute(
      "data-phase",
      "idle",
    );
  });
});

test("round crop gives the PNG and the GIF transparent corners", async ({
  page,
}) => {
  await page.goto(link(unicorn));
  // the unicorn sits on an opaque lilac background: [corner alpha, centre alpha]
  const alphas = async (format: "PNG" | "GIF") => {
    const download = page.waitForEvent("download");
    await page.mouse.move(0, 0);
    await page.getByRole("button", { name: `Download ${format}` }).click();
    const path = await (await download).path();
    const bytes = await readFile(path);
    return page.evaluate(
      async ([b64, mime]) => {
        const img = new Image();
        img.src = `data:${mime};base64,${b64}`;
        await img.decode();
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0);
        const at = (x: number, y: number) =>
          ctx.getImageData(x, y, 1, 1).data[3];
        return [at(5, 5), at(img.width / 2, img.height / 2)];
      },
      [bytes.toString("base64"), `image/${format.toLowerCase()}`] as const,
    );
  };
  expect(await alphas("PNG")).toEqual([0, 255]);
  expect(await alphas("GIF")).toEqual([0, 255]);
  const round = page.getByRole("button", { name: "Round crop" });
  await expect(round).toHaveAttribute("aria-pressed", "true");
  await round.click();
  await expect(page.getByText("Round crop is off")).toBeVisible();
  expect(await alphas("PNG")).toEqual([255, 255]);
  expect(await alphas("GIF")).toEqual([255, 255]);
});

test("tooltips open on keyboard focus with role=tooltip", async ({ page }) => {
  await page.goto(link(unicorn));
  const mutate = page.getByRole("button", { name: "Mutate" });
  await page.keyboard.press("Tab"); // keyboard modality, so focus is :focus-visible
  await mutate.focus();
  const tip = page
    .getByRole("tooltip")
    .filter({ hasText: "Evolution, but faster" });
  await expect(tip).toBeVisible();
  await expect(mutate).toHaveAttribute(
    "aria-describedby",
    (await tip.getAttribute("id"))!,
  );
  await page.keyboard.press("Escape");
  await expect(tip).toBeHidden();
  const dice = page.getByRole("button", { name: "Roll the dice" });
  await dice.focus();
  await expect(
    page
      .getByRole("tooltip")
      .filter({ hasText: "Infinite Improbability Drive" }),
  ).toBeVisible();
});

test("the c40:shuffle event rolls like the dice", async ({ page }) => {
  await page.goto(link(unicorn));
  await expect(stageImage(page)).toHaveAttribute("src", /^data:image\/svg/);
  const before = new URL(page.url()).searchParams.get("c");
  await page.evaluate(() =>
    window.dispatchEvent(new CustomEvent("c40:shuffle")),
  );
  await expect
    .poll(() => new URL(page.url()).searchParams.get("c"), { timeout: 5000 })
    .not.toBe(before);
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
  const url = page.url();
  await page.goto("about:blank");
  await page.goto(url);
  await expect(stageImage(page)).toHaveAttribute("src", sources[1]!);
});

test("the preview stays in view while editing", async ({ page }) => {
  await page.goto(link(unicorn));
  const stage = stageImage(page);
  await select(page, "Colours");
  for (const target of [
    page.getByRole("group", { name: "Outline", exact: true }),
    page.getByRole("heading", { name: "Take it home" }),
  ]) {
    await target.scrollIntoViewIfNeeded();
    const box = await stage.boundingBox();
    const height = page.viewportSize()!.height;
    expect(box).not.toBeNull();
    expect(box!.y).toBeGreaterThanOrEqual(-1);
    expect(box!.y + box!.height).toBeLessThanOrEqual(height);
  }
  if (isMobile()) {
    const bar = await page.locator(".gen-stage").boundingBox();
    expect(bar!.height).toBeLessThanOrEqual(
      page.viewportSize()!.height * 0.42 + 1,
    );
    // the layer strip stays reachable under it
    const strip = await page.locator(".gen-rail").boundingBox();
    expect(strip!.y).toBeGreaterThanOrEqual(bar!.y + bar!.height - 1);
    expect(strip!.y).toBeLessThan(page.viewportSize()!.height / 2);
  }
});

test("no sideways overflow at any common width", async ({ page }) => {
  const widths = isMobile() ? [320, 360, 390, 414] : [768, 1024, 1440, 1920];
  await page.goto(link(unicorn));
  for (const width of widths) {
    await page.setViewportSize({ width, height: isMobile() ? 720 : 900 });
    for (const item of ["Head", "Scene"]) {
      await select(page, item);
      await page.waitForTimeout(100);
      const [scroll, inner] = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        window.innerWidth,
      ]);
      expect(scroll, `${width}px, ${item}`).toBeLessThanOrEqual(inner);
    }
  }
});
