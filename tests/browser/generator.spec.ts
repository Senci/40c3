import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const mode of ["dark", "light"])
  test(`${mode} citizen generator`, async ({ page }) => {
    const external: string[] = [];
    const errors: string[] = [];
    page.on("request", (req) => {
      const url = req.url();
      if (
        !url.startsWith("http://127.0.0.1:4173") &&
        !url.startsWith("data:") &&
        !url.startsWith("blob:")
      )
        external.push(url);
    });
    page.on("pageerror", (err) => errors.push(err.message));
    await page.goto("/generator.html");
    if (mode === "light")
      await page.getByRole("button", { name: "Switch to light mode" }).click();
    await expect(
      page.getByRole("heading", { name: /Model yourself/ }),
    ).toBeVisible();
    const stage = page.getByRole("img", {
      name: "Your citizen, as currently assembled",
    });
    await expect(stage).toHaveAttribute("src", /^data:image\/svg\+xml/);
    expect(
      await stage.evaluate((img: HTMLImageElement) => img.naturalWidth),
    ).toBeGreaterThan(0);

    // parts, decos and colours change the composed image and the share link
    const before = await stage.getAttribute("src");
    await page.getByRole("button", { name: "Next Head" }).click();
    await page.getByRole("button", { name: "Glasses" }).click();
    await page.getByLabel("Teal (#13aea3)").first().check();
    await expect(stage).not.toHaveAttribute("src", before ?? "");
    expect(page.url()).toContain("#c=");

    // the link alone rebuilds the citizen
    const link = page.url();
    await page.goto("about:blank");
    await page.goto(link);
    await expect(page.getByRole("button", { name: "Glasses" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    for (const [label, ext] of [
      ["Download SVG", "svg"],
      ["Download GIF", "gif"],
    ] as const) {
      const download = page.waitForEvent("download");
      await page.getByRole("button", { name: label }).click();
      expect((await download).suggestedFilename()).toBe(`40c3-citizen.${ext}`);
    }

    await page.getByRole("button", { name: "Roll the dice" }).click();
    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations).toEqual([]);
    expect(external).toEqual([]);
    expect(errors).toEqual([]);
  });
