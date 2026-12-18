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
test("composeCitizen output for old specs is byte-identical to before transforms", async () => {
  const { createHash } = await import("node:crypto");
  const hash = (svg: string) => createHash("sha256").update(svg).digest("hex");
  const busy = {
    ...defaultCitizen,
    pattern: "Assets/Patterns/Pattern2.svg",
    patternColor: "#eb5d9d",
    hair: "Hair/Hair_Punk",
    hat: "Hat/Hat_Cap",
    decoBody: ["Deco_Body/DecoBody_Mate"],
  } as const;
  const expected = {
    default: [
      "f5a537ca0d6d3a65344e4f2a70e44a34044bc47b941619c28ed86da2226899ed",
      "7c867194dc81fb2b593b794b6790d0dc5bcd4873a18b33c93b7322d0dfec5d28",
      "3b4d51bc9d52d32f1ba29cb6635924fa3d365a2ee78bfe4ec16ba92267c46fd2",
    ],
    busy: [
      "0d24f1a1ef86438b2d28e84ac1b9a2c62f9b24ea0c15385f01d84b902828c360",
      "2b11232bb81b371c87dda019e31a0d64c6ce1dec5c07975fb5a9da0f276d216f",
      "a5bd102706984cdcce8c56010b70165cf7a7369f64b420e20a50557d3507166c",
    ],
  };
  const ts = [0, 0.3, 0.75];
  for (const [name, spec] of [
    ["default", defaultCitizen],
    ["busy", busy],
  ] as const)
    expect(
      ts.map((t) => hash(composeCitizen(spec, sourcesFor(spec), t))),
    ).toEqual(expected[name]);
  // identity transforms, empty tints and a lone backgroundTo change nothing
  const noop = {
    ...defaultCitizen,
    transforms: { head: {}, eyes: { x: 0, scale: 1, flip: false } },
    frame: { rotate: 0 },
    tint: {},
    backgroundTo: null,
  };
  expect(hash(composeCitizen(noop, sourcesFor(noop)))).toBe(
    expected.default[0]!,
  );
  let seed = 1;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const all: string[] = [];
  for (let i = 0; i < 25; i++) {
    const r = randomCitizen(random);
    all.push(composeCitizen(r, sourcesFor(r), i / 25));
  }
  expect(hash(all.join(""))).toBe(
    "2993e305f920822d28f133ce28b0bef2f5dc5fe99f3462ecabd86bdbfee7d233",
  );
});
test("citizen layer transforms, frame, tint, gradient and pattern options", async () => {
  const { citizenLayers, isIdentity, transformLimits } =
    await import("../src/index");
  expect(citizenLayers).toHaveLength(11);
  expect(transformLimits.scale).toEqual({ min: 0.25, max: 3, step: 0.01 });
  expect(isIdentity()).toBe(true);
  expect(isIdentity({ x: 0, y: 0, scale: 1, rotate: 0, flip: false })).toBe(
    true,
  );
  expect(isIdentity({ x: Number.NaN })).toBe(true);
  expect(isIdentity({ flip: true })).toBe(false);
  expect(isIdentity({ scale: 1.5 })).toBe(false);

  const spec = {
    ...defaultCitizen,
    transforms: {
      head: { x: 10, flip: true },
      eyes: { y: -20, scale: 10 },
      laptop: { rotate: -400 },
      decoHead: { y: 5 },
    },
    frame: { rotate: 10 },
    tint: { head: "#eb5d9d", sparkles: "#13aea3", laptop: "#f28931" },
    backgroundTo: "#031202",
    backgroundAngle: 90,
  };
  const svg = composeCitizen(spec, sourcesFor(spec), 0.75);
  // head pivots on its placement centre (500,500); mirrored and offset
  expect(svg).toContain(
    '<g transform="translate(510 500) scale(-1 1) translate(-500 -500)">',
  );
  // eyes: scale clamped to 3, blink still squashes around the eye line inside
  expect(svg).toContain(
    '<g transform="translate(500 440) scale(3 3) translate(-500 -460)"><g transform="translate(500 460) scale(1.000 ',
  );
  // decorations share one transform, each around its own centre
  expect(svg).toContain("translate(500 195) translate(-500 -190)");
  expect(svg).toContain("translate(500 565) translate(-500 -560)");
  // laptop rotation clamped to -180 around 500,845
  expect(svg).toContain("translate(500 845) rotate(-180) translate(-500 -845)");
  // frame wraps everything but background, closing before </svg>
  expect(svg).toContain(
    '<rect width="1000" height="1000" fill="url(#c40-citizen-background)"/><g transform="translate(500 500) rotate(10) translate(-500 -500)">',
  );
  expect(svg.endsWith("</g></g></svg>")).toBe(true);
  // gradient: unique id, 90° runs left to right
  expect(svg.match(/id="c40-citizen-background"/g)).toHaveLength(1);
  expect(svg).toContain('x1="0" y1="500" x2="1000" y2="500"');
  expect(svg).toContain('stop-color="#b78fbf"');
  // tints: head only, sparkles and laptop edge, body stays green
  expect(svg).toContain("#eb5d9d");
  expect(svg).toContain('stroke="#f28931"');
  expect(svg).toContain("#13aea3");
  // sparkles come before the body group; the amber laptop star sticker stays
  expect(svg.split('<g transform="translate(0 ')[0]).not.toContain("#fab93e");
  expect(svg).toContain("#75b54b");
  const plain = composeCitizen(defaultCitizen, sourcesFor(defaultCitizen));
  expect(plain).not.toContain("#eb5d9d");

  const down = composeCitizen(
    { ...defaultCitizen, backgroundTo: "#000000" },
    sourcesFor(defaultCitizen),
  );
  expect(down).toContain('x1="500" y1="0" x2="500" y2="1000"');
  const none = composeCitizen(
    { ...defaultCitizen, background: null, backgroundTo: "#000000" },
    sourcesFor(defaultCitizen),
  );
  expect(none).not.toContain("linearGradient");

  const tiled = {
    ...defaultCitizen,
    pattern: "Assets/Patterns/Pattern1.svg",
    patternScale: 0.5,
    patternRotate: 45,
  } as const;
  const pat = composeCitizen(tiled, sourcesFor(tiled));
  expect(pat).toContain('width="250"');
  expect(pat).toContain('patternTransform="rotate(45 500 500)"');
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
