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
