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
  expect(Object.keys(icons).length).toBe(10);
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
  for (const file of ["src/index.tsx", "showcase/main.tsx"])
    expect(await readFile(file, "utf8")).not.toMatch(
      /dangerouslySetInnerHTML|innerHTML|\bfetch\(|https?:\/\//,
    );
  const source = await readFile("src/catalog.ts", "utf8");
  expect(source).not.toContain("data:image");
});
