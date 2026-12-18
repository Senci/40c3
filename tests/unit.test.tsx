import { Window } from "happy-dom";
import { beforeEach, expect, test } from "bun:test";
const window = new Window();
Object.assign(globalThis, {
  window,
  document: window.document,
  navigator: window.navigator,
  HTMLElement: window.HTMLElement,
});
const { render, cleanup, fireEvent } = await import("@testing-library/react");
const {
  Button,
  FormControl,
  Tabs,
  Panel,
  Badge,
  Icon,
  IconButton,
  Artwork,
  Banner,
  Pattern,
} = await import("../src/index");
test("form field associates label, hint and invalid error", () => {
  const { getByLabelText, getByText } = render(
    <FormControl label="Call sign" hint="Public name" error="Required" />,
  );
  const input = getByLabelText("Call sign");
  expect(input.getAttribute("aria-invalid")).toBe("true");
  expect(input.getAttribute("aria-describedby")).toContain(
    getByText("Required").id,
  );
});
test("tabs support wrapping arrows, Home and End with linked panels", () => {
  const { getAllByRole, getByRole } = render(
    <Tabs
      label="Views"
      items={[
        { id: "one", label: "One", content: "First" },
        { id: "two", label: "Two", content: "Second" },
      ]}
    />,
  );
  const [one, two] = getAllByRole("tab");
  fireEvent.keyDown(one!, { key: "ArrowLeft" });
  expect(two!.getAttribute("aria-selected")).toBe("true");
  expect(document.activeElement).toBe(two!);
  expect(getByRole("tabpanel").textContent).toBe("Second");
  fireEvent.keyDown(two!, { key: "Home" });
  expect(one!.getAttribute("aria-selected")).toBe("true");
  fireEvent.keyDown(one!, { key: "End" });
  expect(two!.getAttribute("aria-selected")).toBe("true");
});
test("visual primitives expose names only when meaningful", () => {
  const { getByRole, container } = render(
    <Panel>
      <Badge>Offline</Badge>
      <IconButton label="Copy" icon="copy" />
      <Icon name="sun" label="Daylight" />
      <Artwork asset="Assets/Citizens/bip.svg" alt="bip citizen" />
      <Banner theme="light" alt="Congress announcement" />
      <Pattern asset="Assets/Patterns/Pattern_Dots.svg">
        Pattern content
      </Pattern>
    </Panel>,
  );
  expect(getByRole("button", { name: "Copy" })).toBeTruthy();
  expect(getByRole("img", { name: "Daylight" })).toBeTruthy();
  expect(
    getByRole("img", { name: "bip citizen" }).getAttribute("src"),
  ).toContain("bip.svg");
  expect(container.querySelector(".c40-pattern img")?.getAttribute("alt")).toBe(
    "",
  );
});
beforeEach(cleanup);
test("button defaults to non-submitting and respects disabled", () => {
  let count = 0;
  const { getByRole } = render(
    <Button disabled onClick={() => count++}>
      Join assembly
    </Button>,
  );
  const button = getByRole("button");
  expect(button.getAttribute("type")).toBe("button");
  fireEvent.click(button);
  expect(count).toBe(0);
});
const {
  Citizen,
  ChipGroup,
  Stepper,
  Swatches,
  Toggle,
  citizenSources,
  composeCitizen,
  defaultCitizen,
  randomCitizen,
} = await import("../src/index");
const { readFileSync } = await import("node:fs");
const sourcesFor = (spec: Parameters<typeof citizenSources>[0]) =>
  Object.fromEntries(
    citizenSources(spec).map((key) => [
      key,
      readFileSync(
        key.startsWith("Assets/")
          ? `design-assets/${key}`
          : `design-assets/Citizen_Creator_Assets/${key}.svg`,
        "utf8",
      ),
    ]),
  );
test("composeCitizen builds one self-contained, recoloured SVG", () => {
  const spec = { ...defaultCitizen, main: "#13aea3" };
  const svg = composeCitizen(spec, sourcesFor(spec), 0.3);
  expect(svg.startsWith("<svg")).toBe(true);
  expect(svg).toContain('viewBox="0 0 1000 1000"');
  expect(svg).toContain("#13aea3");
  expect(svg).not.toMatch(/<script|\son\w+=|href=/i);
  // per-part class prefixes keep the official stylesheets from colliding
  expect(svg).not.toMatch(/class="cls-1"|\.cls-1\b/);
  let seed = 1;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 25; i++) {
    const r = randomCitizen(random);
    expect(composeCitizen(r, sourcesFor(r))).toContain("</svg>");
  }
});
test("Citizen renders an image only, never inline markup", () => {
  const { getByRole } = render(
    <Citizen
      spec={defaultCitizen}
      sources={sourcesFor(defaultCitizen)}
      alt="My citizen"
      round
    />,
  );
  const img = getByRole("img", { name: "My citizen" });
  expect(img.getAttribute("src")).toStartWith("data:image/svg+xml");
  expect(img.className).toContain("c40-citizen--round");
});
test("citizen controls: stepper wraps, swatches, chips and switch report changes", () => {
  const seen: unknown[] = [];
  const options = [
    { value: "a", label: "A" },
    { value: "b", label: "B" },
  ];
  const { getByRole, getByLabelText } = render(
    <>
      <Stepper
        label="Head"
        options={options}
        value="a"
        onChange={(v) => seen.push(v)}
      />
      <Swatches
        label="Main colour"
        value="#75b54b"
        onChange={(v) => seen.push(v)}
      />
      <ChipGroup
        label="Deco"
        options={options}
        value={["a"]}
        onChange={(v) => seen.push(v)}
      />
      <Toggle label="Laptop" checked={false} onChange={(v) => seen.push(v)} />
    </>,
  );
  fireEvent.click(getByRole("button", { name: "Previous Head" }));
  expect(
    (getByLabelText("Primary green (#75b54b)") as HTMLInputElement).checked,
  ).toBe(true);
  fireEvent.click(getByLabelText("Teal (#13aea3)"));
  expect(getByRole("button", { name: "A" }).getAttribute("aria-pressed")).toBe(
    "true",
  );
  fireEvent.click(getByRole("button", { name: "B" }));
  fireEvent.click(getByRole("switch", { name: "Laptop" }));
  expect(seen).toEqual(["b", "#13aea3", ["a", "b"], true]);
});
const { Lightbox, Toolbar, Kbd } = await import("../src/index");
test("toolbar moves focus with arrows, Home and End", () => {
  const { getByRole } = render(
    <Toolbar label="Tools">
      <button type="button">A</button>
      <button type="button">B</button>
      <button type="button">C</button>
    </Toolbar>,
  );
  const a = getByRole("button", { name: "A" });
  a.focus();
  fireEvent.keyDown(a, { key: "ArrowLeft" });
  expect(document.activeElement?.textContent).toBe("C");
  fireEvent.keyDown(document.activeElement!, { key: "Home" });
  expect(document.activeElement?.textContent).toBe("A");
  expect(getByRole("toolbar", { name: "Tools" })).toBeTruthy();
});
test("lightbox: labelled tools, vim keys, counts, command line and close", () => {
  const seen: (number | null)[] = [];
  const items = ["one", "two", "three", "four"].map((name) => ({
    src: `/${name}.png`,
    alt: name,
    title: name,
  }));
  const { getByRole, container, rerender } = render(
    <Lightbox items={items} index={0} onIndexChange={(i) => seen.push(i)} />,
  );
  for (const name of [
    "Next image",
    "Zoom in",
    "Copy image",
    "Copy link",
    "Download",
    "Keyboard shortcuts",
    "Close viewer",
  ])
    expect(getByRole("button", { name })).toBeTruthy();
  const dialog = container.querySelector("dialog")!;
  fireEvent.keyDown(dialog, { key: "n" });
  fireEvent.keyDown(dialog, { key: "2" });
  fireEvent.keyDown(dialog, { key: "p" });
  fireEvent.keyDown(dialog, { key: "G" });
  fireEvent.keyDown(dialog, { key: "?" });
  expect(container.querySelector(".c40-lightbox-help")).toBeTruthy();
  fireEvent.keyDown(dialog, { key: "Escape" });
  expect(container.querySelector(".c40-lightbox-help")).toBeNull();
  fireEvent.keyDown(dialog, { key: ":" });
  const input = getByRole("textbox", { name: "Command" });
  fireEvent.change(input, { target: { value: ":3" } });
  fireEvent.submit(input.closest("form")!);
  fireEvent.keyDown(dialog, { key: "q" });
  expect(seen).toEqual([1, 2, 3, 2, null]);
  rerender(<Lightbox items={items} index={null} onIndexChange={() => {}} />);
  expect(container.querySelector(".c40-lightbox-bar")).toBeNull();
  render(<Kbd>q</Kbd>);
});
test("corner link is one named link with a decorative fold", async () => {
  const { CornerLink } = await import("../src/index");
  const { getByRole } = render(
    <CornerLink href="/source" label="Source code on GitHub" />,
  );
  const link = getByRole("link", { name: "Source code on GitHub" });
  expect(link.getAttribute("href")).toBe("/source");
  expect(link.querySelector("[aria-hidden='true'] svg")).toBeTruthy();
});
