import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "no-preference" });

test("hero shuffle reel stays stacked on the citizen, never below it", async ({
  page,
}) => {
  await page.goto("/");
  const shuffle = page.locator(".hero-art .c40-shuffle");
  const stage = shuffle.locator(".c40-shuffle-stage");
  await expect(stage.locator("img.c40-citizen").first()).toBeVisible();
  const before = await stage.boundingBox();
  await shuffle.getByRole("button", { name: /shuffle/i }).click();
  await expect(shuffle).toHaveAttribute("data-phase", "spin");
  const frames = shuffle.locator(".c40-shuffle-reel img");
  expect(await frames.count()).toBeGreaterThan(1);
  for (let i = 0; i < 5; i++) {
    const box = await stage.boundingBox();
    expect(Math.abs((box?.height ?? 0) - (before?.height ?? 0))).toBeLessThan(
      2,
    );
    for (const pos of await frames.evaluateAll((els) =>
      els.map((el) => getComputedStyle(el).position),
    ))
      expect(pos).toBe("absolute");
    await page.waitForTimeout(120);
  }
  await expect(shuffle).toHaveAttribute("data-phase", "idle", {
    timeout: 4000,
  });
});
