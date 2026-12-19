import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "no-preference" });

for (const width of [360, 1440, 2560]) {
  test(`citizen crowd never shows a gap at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const crowd = page.locator(".slot-crowd .c40-crowd");
    await crowd.scrollIntoViewIfNeeded();
    await expect(crowd.locator(".c40-crowd-lane").nth(1)).toBeAttached();
    // walk the whole loop: the lanes must cover the band at every moment
    const gaps = await crowd.evaluate(async (band) => {
      const track = band.querySelector<HTMLElement>(".c40-crowd-track")!;
      const march = track
        .getAnimations()
        .find((a) => (a as CSSAnimation).animationName === "c40-crowd-march");
      if (!march) return ["no march animation"];
      march.pause();
      const total = Number(march.effect?.getComputedTiming().duration);
      const out: string[] = [];
      for (let i = 0; i <= 40; i++) {
        march.currentTime = (total * i) / 40.001;
        await new Promise(requestAnimationFrame);
        const b = band.getBoundingClientRect();
        const t = track.getBoundingClientRect();
        if (t.left > b.left + 0.5 || t.right < b.right - 0.5)
          out.push(
            `${i}/40: track ${t.left}..${t.right}, band ${b.left}..${b.right}`,
          );
      }
      return out;
    });
    expect(gaps).toEqual([]);
  });
}

for (const motion of ["no-preference", "reduce"] as const)
  test.describe(`crowd keyboard (${motion} motion)`, () => {
    test.use({ reducedMotion: motion });
    test("one tab stop; arrows move and reveal; Enter opens the generator", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 800 });
      await page.goto("/");
      const crowd = page.locator(".slot-crowd").getByRole("toolbar");
      await crowd.scrollIntoViewIfNeeded();
      const buttons = crowd.getByRole("button");
      await expect(buttons).toHaveCount(20);
      const tabbable = () =>
        crowd.evaluate((el) =>
          [...el.querySelectorAll("button")]
            .map((b, i) => (b.tabIndex === 0 ? i : -1))
            .filter((i) => i >= 0),
        );
      expect(await tabbable()).toEqual([0]);
      // Tab from the element before the crowd lands on the one tab stop
      await buttons.first().focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      await expect(buttons.first()).toBeFocused();
      // a fully visible citizen at every step (the band is clipped)
      const inBand = () =>
        page.evaluate(() => {
          const band = document
            .querySelector(".slot-crowd .c40-crowd")!
            .getBoundingClientRect();
          const b = document.activeElement!.getBoundingClientRect();
          return b.left >= band.left - 1 && b.right <= band.right + 1;
        });
      expect(await inBand()).toBe(true);
      for (let i = 1; i < 20; i++) {
        await page.keyboard.press("ArrowRight");
        await expect(buttons.nth(i)).toBeFocused();
        expect(await inBand(), `citizen ${i + 1}`).toBe(true);
      }
      expect(await tabbable()).toEqual([19]);
      await page.keyboard.press("ArrowRight"); // wraps
      await expect(buttons.first()).toBeFocused();
      await page.keyboard.press("End");
      await expect(buttons.last()).toBeFocused();
      await page.keyboard.press("Home");
      await expect(buttons.first()).toBeFocused();
      await page.keyboard.press("ArrowLeft"); // wraps back
      await expect(buttons.last()).toBeFocused();
      await page.keyboard.press("ArrowLeft");
      await expect(buttons.nth(18)).toBeFocused();
      expect(await tabbable()).toEqual([18]);
      // Tab leaves the crowd in one step
      await page.keyboard.press("Tab");
      expect(
        await crowd.evaluate((el) => el.contains(document.activeElement)),
      ).toBe(false);
      // Shift+Tab comes back to the citizen last used
      await page.keyboard.press("Shift+Tab");
      await expect(buttons.nth(18)).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(/\?c=[^#]+#\/generator$/);
    });
  });
