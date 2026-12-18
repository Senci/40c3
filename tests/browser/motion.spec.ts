import { test, expect, type Page } from "@playwright/test";

// The kit's motion tab (MotionSection). The global config runs with reduced motion,
// so loops are opted back in per test where we need them moving.
const ROUTE = "/#/kit/motion";

type LoopReport = {
  name: string;
  playing: string | null;
  reduced: string | null;
  inView: boolean;
  farAway: boolean;
  states: string[];
};

// `scope` limits the report to one container: the shell's crowd and the kit's
// Chaospost divider live outside the Motion section and its pause switch.
async function loops(page: Page, scope = "body"): Promise<LoopReport[]> {
  return page.evaluate(
    (scope) =>
      [...document.querySelectorAll<HTMLElement>(`${scope} .c40-motion`)].map(
        (root) => {
          const r = root.getBoundingClientRect();
          const inView = r.bottom > 0 && r.top < innerHeight;
          // well beyond the observer's 64 px margin
          const farAway = r.top > innerHeight + 200 || r.bottom < -200;
          const states = document
            .getAnimations()
            .filter((a) => {
              const target = (a.effect as KeyframeEffect | null)?.target;
              return !!target && root.contains(target);
            })
            .map((a) => a.playState);
          return {
            name: root.className,
            playing: root.getAttribute("data-playing"),
            reduced: root.getAttribute("data-reduced"),
            inView,
            farAway,
            states,
          };
        },
      ),
    scope,
  );
}

async function open(page: Page) {
  await page.goto(ROUTE);
  const section = page.locator("section[aria-label='Motion loops']");
  await expect(section).toBeVisible();
  return section;
}

test.describe("motion loops (motion allowed)", () => {
  test.use({ reducedMotion: "no-preference" });

  test("visible loops run, off-screen loops pause", async ({ page }) => {
    const section = await open(page);
    await section.locator(".c40-crowd").scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    let report = await loops(page);
    const crowd = report.find((l) => l.name.includes("c40-crowd"))!;
    expect(crowd.inView).toBe(true);
    expect(crowd.playing).toBe("true");
    expect(crowd.states).toContain("running");
    for (const loop of report.filter((l) => l.farAway)) {
      expect(loop.playing, loop.name).toBe("false");
      expect(loop.states.every((s) => s === "paused")).toBe(true);
    }
    // scroll the last loop into view: the crowd is now far away and must pause
    await section.locator(".c40-motion").last().scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, innerHeight));
    await page.waitForTimeout(400);
    report = await loops(page);
    const crowdNow = report.find((l) => l.name.includes("c40-crowd"))!;
    if (crowdNow.farAway) {
      expect(crowdNow.playing).toBe("false");
      expect(crowdNow.states.every((s) => s === "paused")).toBe(true);
    }
  });

  test("pause all stops every loop", async ({ page }) => {
    const section = await open(page);
    await section.getByRole("button", { name: "Pause all loops" }).click();
    await page.waitForTimeout(200);
    for (const loop of await loops(
      page,
      "section[aria-label='Motion loops']",
    )) {
      expect(loop.playing, loop.name).toBe("false");
      expect(loop.states.filter((s) => s === "running")).toEqual([]);
    }
    await section.getByRole("button", { name: "Play all loops" }).click();
  });

  test("crowd citizens are buttons; focus pauses the band, the copy is inert", async ({
    page,
  }) => {
    const section = await open(page);
    const crowd = section.locator(".c40-crowd");
    await crowd.scrollIntoViewIfNeeded();
    const buttons = crowd.getByRole("button");
    await expect(buttons.first()).toHaveAccessibleName(
      "Edit citizen 1 in generator",
    );
    const lanes = crowd.locator(".c40-crowd-lane");
    await expect(lanes.nth(1)).toHaveAttribute("aria-hidden", "true");
    await expect(lanes.nth(1)).toHaveAttribute("inert", "");
    expect(await lanes.nth(1).locator("button").count()).toBe(0);
    await buttons.first().focus();
    await page.waitForTimeout(100);
    const track = await crowd
      .locator(".c40-crowd-track")
      .evaluate((el) => el.getAnimations()[0]?.playState);
    expect(track).toBe("paused");
    // picking a citizen takes it to the generator (Back returns here)
    await buttons.first().click();
    await expect(page).toHaveURL(/\?c=[^#]+#\/generator$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});

test("reduced motion shows still frames only", async ({ page }) => {
  await open(page);
  await page.waitForTimeout(300);
  for (const loop of await loops(page)) {
    expect(loop.reduced, loop.name).toBe("true");
    expect(loop.playing).toBe("false");
    expect(loop.states.filter((s) => s === "running")).toEqual([]);
  }
});

test("no horizontal overflow from the loops", async ({ page }) => {
  await open(page);
  const { scroll, width } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    width: innerWidth,
  }));
  expect(scroll).toBeLessThanOrEqual(width);
});
