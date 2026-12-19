import { expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import inventory from "../design-assets/inventory.json";
import { artwork } from "../src/catalog";
import icons from "../src/icons.json";
test("all official assets retain inventoried upstream bytes and safe SVG documents", async () => {
  let svgs = 0;
  for (const item of inventory) {
    const bytes = await readFile(`design-assets/${item.path}`);
    expect(bytes.byteLength).toBe(item.bytes);
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(item.sha256);
    if (item.path.endsWith(".svg")) {
      svgs++;
      const svg = bytes.toString();
      expect(svg).toMatch(/<svg[\s>]/);
      expect(svg).toMatch(/viewBox=/);
      expect(svg).not.toMatch(
        /<script|<foreignObject|\son\w+\s*=|javascript:|(?:href|src)\s*=\s*["'](?:https?:|\/\/)|url\(\s*["']?https?:/i,
      );
    }
  }
  const actual: string[] = [];
  for await (const name of new Bun.Glob("**/*").scan({
    cwd: "design-assets",
    onlyFiles: true,
  }))
    actual.push(name);
  expect(
    actual.filter((name) => /\.(svg|pdf|jpg|gpl|kpl)$/.test(name)).sort(),
  ).toEqual(inventory.map((item) => item.path).sort());
  expect(Object.keys(artwork).sort()).toEqual(
    inventory
      .filter(
        (item) =>
          item.path.endsWith(".svg") &&
          !item.path.startsWith("Citizen_Creator"),
      )
      .map((item) => item.path)
      .sort(),
  );
  expect(svgs).toBe(177);
  expect(Object.keys(artwork).length).toBe(100);
  expect(
    Object.keys(artwork).some((name) => name.startsWith("Citizen_Creator")),
  ).toBe(false);
});
test("offline Iconify subset permits only safe SVG shapes and attributes", () => {
  expect(Object.keys(icons).length).toBe(41);
  for (const shapes of Object.values(icons))
    for (const shape of shapes) {
      expect([
        "path",
        "circle",
        "line",
        "polyline",
        "rect",
        "polygon",
        "ellipse",
      ]).toContain(shape.tag);
      for (const key of Object.keys(shape.attrs))
        expect([
          "d",
          "cx",
          "cy",
          "r",
          "x",
          "y",
          "x1",
          "y1",
          "x2",
          "y2",
          "width",
          "height",
          "rx",
          "ry",
          "points",
          "strokeWidth",
          "strokeLinecap",
          "strokeLinejoin",
        ]).toContain(key);
    }
});
test("runtime source never injects markup or requests remote services", async () => {
  for (const file of [
    "src/index.tsx",
    "site/main.tsx",
    "site/app.tsx",
    "site/router.ts",
    "site/theme.ts",
    "site/pages/kit/kit.tsx",
    "site/pages/kit/catalogue/index.tsx",
    "site/pages/kit/catalogue/entries.tsx",
    "site/pages/kit/catalogue/entry.tsx",
    "site/pages/kit/catalogue/previews.tsx",
    "site/pages/kit/catalogue/props-table.tsx",
    "site/pages/kit/catalogue/names.ts",
    "site/pages/kit/citizens.tsx",
    "site/pages/kit/gallery.tsx",
    "site/pages/kit/foundations.tsx",
    "site/pages/generator/generator.tsx",
    "site/pages/generator/roster.tsx",
    "site/pages/generator/roster-store.ts",
    "site/pages/desktop/desktop.tsx",
    "site/pages/kit/inputs.tsx",
    "site/pages/kit/motion.tsx",
    "site/shell/heart-of-gold.ts",
    "site/shell/install.tsx",
    "site/shell/motion-slot.tsx",
    "site/shell/hero-citizen.tsx",
  ])
    expect(await readFile(file, "utf8")).not.toMatch(
      /dangerouslySetInnerHTML|innerHTML|\bfetch\(|https?:\/\//,
    );
  for (const file of ["src/catalog.ts", "src/citizen-catalog.ts"])
    expect(await readFile(file, "utf8")).not.toContain("data:image");
});
test("citizen part registry covers every official creator part", async () => {
  const { citizenParts } = await import("../src/citizen-catalog");
  expect(Object.keys(citizenParts).sort()).toEqual(
    inventory
      .filter(
        (item) =>
          item.path.startsWith("Citizen_Creator_Assets/") &&
          item.path.endsWith(".svg"),
      )
      .map((item) => item.path.slice(23, -4))
      .sort(),
  );
});
