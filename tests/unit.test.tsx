import { Window } from "happy-dom";
import { beforeEach, expect, test } from "bun:test";
import type { CitizenPartName, CitizenSpec, UseShuffle } from "../src/index";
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
test("paint order: default order, custom order, unlisted and absent items", async () => {
  const { citizenItemLayer, citizenPaintOrder } = await import("../src/index");
  const { createHash } = await import("node:crypto");
  const hash = (svg: string) => createHash("sha256").update(svg).digest("hex");
  const busy = {
    ...defaultCitizen,
    hair: "Hair/Hair_Punk",
    hat: "Hat/Hat_Cap",
    decoHead: ["Deco_Head/DecoHead_Horn", "Deco_Head/DecoHead_Catears"],
    decoBody: ["Deco_Body/DecoBody_Mate"],
  } as const;
  // the built-in order, with Punk hair and cat ears behind the head
  expect(citizenPaintOrder(busy)).toEqual([
    "sparkles",
    "body",
    "Deco_Body/DecoBody_Mate",
    "hair",
    "Deco_Head/DecoHead_Catears",
    "head",
    "mouth",
    "nose",
    "eyes",
    "Deco_Head/DecoHead_Horn",
    "hat",
    "laptop",
  ]);
  // an explicit order equal to the default renders byte for byte the same
  for (const t of [0, 0.3, 0.75])
    expect(
      hash(
        composeCitizen(
          { ...busy, order: citizenPaintOrder(busy) },
          sourcesFor(busy),
          t,
        ),
      ),
    ).toBe(hash(composeCitizen(busy, sourcesFor(busy), t)));
  // where each part's nested <svg> sits in the output
  const sources = sourcesFor(busy);
  const at = (svg: string, name: string) => {
    const vb = /viewBox="([^"]+)"/.exec(sources[name]!)![1]!;
    const marker = `viewBox="${vb}">`;
    expect(svg.split(marker).length).toBe(2);
    return svg.indexOf(marker);
  };
  const lid = (svg: string) => svg.indexOf('<rect x="185" y="690"');
  const plain = composeCitizen(busy, sources, 0.3);
  expect(at(plain, "Hat/Hat_Cap")).toBeGreaterThan(at(plain, "Head/Head_Cat"));
  expect(lid(plain)).toBeGreaterThan(at(plain, "Deco_Body/DecoBody_Mate"));
  // hat behind the head, the mate in front of the laptop, horn at the very back
  const order = [
    "Deco_Head/DecoHead_Horn",
    "sparkles",
    "body",
    "hair",
    "Deco_Head/DecoHead_Catears",
    "hat",
    "head",
    "mouth",
    "nose",
    "eyes",
    "laptop",
    "Deco_Body/DecoBody_Mate",
  ] as const;
  const custom = composeCitizen({ ...busy, order }, sources, 0.3);
  expect(at(custom, "Hat/Hat_Cap")).toBeLessThan(at(custom, "Head/Head_Cat"));
  expect(at(custom, "Deco_Body/DecoBody_Mate")).toBeGreaterThan(lid(custom));
  expect(at(custom, "Deco_Head/DecoHead_Horn")).toBeLessThan(
    at(custom, "Body/Body_Halfcircle"),
  );
  // every item keeps its own bob: the mate (body side) moves a third as much
  // as the head side; the default has exactly one group per side
  const bob = 9 * Math.sin(4 * Math.PI * 0.3);
  const bodyBob = `<g transform="translate(0 ${(bob / 3).toFixed(2)})">`;
  const headBob = `<g transform="translate(0 ${bob.toFixed(2)})">`;
  const count = (svg: string, s: string) => svg.split(s).length - 1;
  expect([count(plain, bodyBob), count(plain, headBob)]).toEqual([1, 1]);
  expect(count(custom, bodyBob)).toBe(2);
  expect(count(custom, headBob)).toBe(2);
  const mate = at(custom, "Deco_Body/DecoBody_Mate");
  expect(custom.lastIndexOf(bodyBob, mate)).toBeGreaterThan(lid(custom));
  expect(custom.endsWith("</g></svg>")).toBe(true);
  expect(count(custom, "<g")).toBe(count(custom, "</g>"));
  // unlisted present items slot in after their default predecessor; keys for
  // parts that aren't picked drop out
  const partial = {
    ...busy,
    order: ["hat", "head", "laptop", "Deco_Head/DecoHead_Glasses", "nose"],
  } as const;
  expect(citizenPaintOrder(partial)).toEqual([
    "sparkles",
    "body",
    "Deco_Body/DecoBody_Mate",
    "hair",
    "Deco_Head/DecoHead_Catears",
    "hat",
    "head",
    "mouth",
    "laptop",
    "nose",
    "eyes",
    "Deco_Head/DecoHead_Horn",
  ]);
  // a new decoration lands right after its default predecessor (the horn,
  // which this order moved to the back), not on top of everything
  const added = {
    ...busy,
    decoHead: [...busy.decoHead, "Deco_Head/DecoHead_Glasses"],
    order: [...order],
  } as const;
  expect(citizenPaintOrder(added).slice(0, 3)).toEqual([
    "Deco_Head/DecoHead_Horn",
    "Deco_Head/DecoHead_Glasses",
    "sparkles",
  ]);
  const plainAdded = {
    ...added,
    order: [...order].filter((k) => k !== "Deco_Head/DecoHead_Horn"),
  };
  const g = citizenPaintOrder(plainAdded);
  expect(g.indexOf("Deco_Head/DecoHead_Horn")).toBe(g.indexOf("eyes") + 1);
  expect(g.indexOf("Deco_Head/DecoHead_Glasses")).toBe(g.indexOf("eyes") + 2);
  expect(citizenPaintOrder({ ...defaultCitizen, order: [] })).toEqual(
    citizenPaintOrder(defaultCitizen),
  );
  expect(citizenItemLayer("Deco_Head/DecoHead_Horn")).toBe("decoHead");
  expect(citizenItemLayer("Deco_Body/DecoBody_Mate")).toBe("decoBody");
  expect(citizenItemLayer("laptop")).toBe("laptop");
  expect(citizenItemLayer("Head/Head_Cat")).toBeNull();
  expect(citizenItemLayer("Deco_Head/Nope")).toBeNull();
  expect(citizenItemLayer("toString")).toBeNull();
});
test("generator layer order: moves, normalising, dice, Mutate, locks and links", async () => {
  const model = await import("../site/pages/generator/model");
  const { decodeSpec, encodeSpec } =
    await import("../site/pages/generator/spec-url");
  const { citizenPaintOrder } = await import("../src/index");
  const spec = {
    ...defaultCitizen,
    hat: "Hat/Hat_Cap",
    decoBody: ["Deco_Body/DecoBody_Mate"],
  } as const;
  const base = citizenPaintOrder(spec);
  const front = model.moveItem(spec, "hat", "front");
  expect(citizenPaintOrder(front).at(-1)).toBe("hat");
  expect(model.customOrder(front)).toBe(true);
  const back = model.moveItem(front, "hat", "back");
  expect(citizenPaintOrder(back)[0]).toBe("hat");
  // one step at a time; at the ends a move is a no-op (same object)
  const fwd = model.moveItem(spec, "eyes", "forward");
  const i = base.indexOf("eyes");
  expect(citizenPaintOrder(fwd)[i + 1]).toBe("eyes");
  expect(model.moveItem(fwd, "eyes", "backward").order).toBeUndefined();
  expect(model.moveItem(spec, "laptop", "front")).toBe(spec);
  expect(model.moveItem(spec, "sparkles", "back")).toBe(spec);
  expect(model.moveItem(spec, "hair", "front")).toBe(spec);
  // a numeric target is a back-to-front index
  expect(citizenPaintOrder(model.moveItem(spec, "laptop", 0))[0]).toBe(
    "laptop",
  );
  // back to default drops the field (short links, exact old renders)
  expect(model.withOrder(front, null)).not.toHaveProperty("order");
  expect(model.withOrder(spec, base)).not.toHaveProperty("order");
  expect(model.customOrder(spec)).toBe(false);
  // dice keep the stacking; gone items drop, new ones go to their defaults
  const rolled = { ...defaultCitizen, hat: "Hat/Hat_Beanie" } as const;
  const kept = model.keepOrder(rolled, back);
  expect(citizenPaintOrder(kept)[0]).toBe("hat");
  expect(kept.order).not.toContain("Deco_Body/DecoBody_Mate");
  expect(model.keepOrder(rolled, spec)).toBe(rolled);
  // the order lock: in the scene row, never rolled per row, Mutate swaps two
  expect(model.rowKeys("scene")).toContain("scene.order");
  expect(model.rollable("scene", new Set())).not.toContain("scene.order");
  expect(
    model.rollRow(front, "scene", spec, new Set(), () => 0.3).order,
  ).toEqual(front.order);
  const others = new Set(model.allLockKeys.filter((k) => k !== "scene.order"));
  const m = model.mutate(spec, others, () => 0.5);
  expect(m.changed).toEqual(["scene.order"]);
  expect(model.customOrder(m.spec)).toBe(true);
  expect(model.mutate(spec, new Set(model.allLockKeys)).changed).toEqual([]);
  expect(model.describeChange(spec, front)).toBe("Layer order");
  expect(model.lockName("scene.order")).toBe("Layer order");
  // the rail item behind a row, and what the Layers tab moves
  expect(model.itemOfKey("Deco_Body/DecoBody_Mate")).toBe("decoBody");
  expect(model.activeItem(spec, "hat", null)).toBe("hat");
  expect(model.activeItem(spec, "colours", null)).toBeNull();
  expect(model.activeItem({ ...spec, hat: null }, "hat", null)).toBeNull();
  expect(model.activeItem(spec, "decoBody", null)).toBe(
    "Deco_Body/DecoBody_Mate",
  );
  expect(model.activeItem(spec, "decoHead", null)).toBeNull();
  expect(model.activeItem(spec, "decoHead", "Deco_Head/DecoHead_Horn")).toBe(
    "Deco_Head/DecoHead_Horn",
  );
  // links: the order round-trips; junk keys, repeats and non-arrays go
  expect(decodeSpec(encodeSpec(front))).toEqual(front);
  const enc = (o: unknown) => btoa(JSON.stringify(o));
  expect(
    decodeSpec(
      enc({
        ...spec,
        order: [
          "hat",
          3,
          "nope",
          "hat",
          "Head/Head_Cat",
          "Deco_Head/DecoHead_Horn",
          "constructor",
        ],
      }),
    )!.order,
  ).toEqual(["hat", "Deco_Head/DecoHead_Horn"]);
  expect(decodeSpec(enc({ ...spec, order: "hat" }))).not.toHaveProperty(
    "order",
  );
  expect(
    decodeSpec(enc({ ...spec, order: Array(200).fill("hat") }))!.order,
  ).toEqual(["hat"]);
  const many = [
    ...Object.keys((await import("../src/index")).citizenParts).filter((n) =>
      n.startsWith("Deco_"),
    ),
    "body",
    "head",
    "eyes",
    "nose",
    "mouth",
    "hair",
    "hat",
    "laptop",
    "sparkles",
  ];
  expect(decodeSpec(enc({ ...spec, order: many }))!.order).toEqual(
    many as never,
  );
});
test("layer tints reach parts without green: eyes, hair, nose, mouth", async () => {
  const { citizenOptions, citizenTintTarget } = await import("../src/index");
  const src = (name: string) =>
    readFileSync(`design-assets/Citizen_Creator_Assets/${name}.svg`, "utf8");
  // green wins; otherwise light (eye whites, hair); noses and mouths: their lines
  expect(citizenTintTarget(src("Head/Head_Round1"), "head")).toBe("#75b54b");
  expect(citizenTintTarget(src("Eyes/Eyes4"), "eyes")).toBe("#dfeed5");
  expect(citizenTintTarget(src("Eyes/Eyes10"), "eyes")).toBe("#031202");
  expect(citizenTintTarget(src("Hair/Hair_Pot"), "hair")).toBe("#dfeed5");
  expect(citizenTintTarget(src("Mouth/Mouth6"), "mouth")).toBe("#031202");
  expect(citizenTintTarget("<svg/>", "eyes")).toBeNull();
  // every part of every folder has something a tint can change
  for (const folder of [
    "Body",
    "Head",
    "Eyes",
    "Nose",
    "Mouth",
    "Hair",
    "Hat",
    "Deco_Head",
    "Deco_Body",
  ])
    for (const name of citizenOptions(folder))
      expect(citizenTintTarget(src(name), "eyes"), name).not.toBeNull();
  // on the stage: only the tinted layer changes, the rest keeps its colours
  const spec = {
    ...defaultCitizen,
    eyes: "Eyes/Eyes4",
    hair: "Hair/Hair_Pot",
    tint: { eyes: "#eb5d9d", hair: "#13aea3" },
  } as const;
  const svg = composeCitizen(spec, sourcesFor(spec));
  expect(svg).toContain("#eb5d9d");
  expect(svg).toContain("#13aea3");
  const untinted = composeCitizen({ ...spec, tint: {} }, sourcesFor(spec));
  expect(untinted).not.toContain("#eb5d9d");
});

test("partColors recolour one role of one layer; a tint wins on its target", async () => {
  const { citizenColorRolesOf } = await import("../src/index");
  const { sanitizeSpec } = await import("../site/pages/generator/spec-url");
  const eyes = readFileSync(
    "design-assets/Citizen_Creator_Assets/Eyes/Eyes4.svg",
    "utf8",
  );
  expect(citizenColorRolesOf(eyes)).toEqual(["accent", "outline"]);
  const spec = {
    ...defaultCitizen,
    eyes: "Eyes/Eyes4",
    partColors: { eyes: { outline: "#13aea3", accent: "#123456" } },
  } as CitizenSpec;
  const svg = composeCitizen(spec, sourcesFor(spec));
  expect(svg).toContain("#13aea3");
  expect(svg).toContain("#123456");
  // the tint targets the eye whites (light), so it beats the light override
  const both = composeCitizen(
    { ...spec, tint: { eyes: "#eb5d9d" } },
    sourcesFor(spec),
  );
  expect(both).toContain("#eb5d9d");
  expect(both).not.toContain("#123456");
  expect(both).toContain("#13aea3");
  // links: unknown layers/roles and non-hex values are dropped
  const clean = sanitizeSpec({
    ...defaultCitizen,
    partColors: {
      eyes: { outline: "#13aea3", glow: "#ffffff", accent: "red" },
      nope: { main: "#000000" },
      hair: "x",
    },
  } as unknown as CitizenSpec);
  expect(clean.partColors).toEqual({ eyes: { outline: "#13aea3" } });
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
test("decorations: held items fill hand slots, worn keep spots, head pairs de-overlap", () => {
  const B = (n: string) => `Deco_Body/DecoBody_${n}` as CitizenPartName;
  const H = (n: string) => `Deco_Head/DecoHead_${n}` as CitizenPartName;
  const vb = (name: string) =>
    /viewBox="([^"]+)"/.exec(
      sourcesFor({
        ...defaultCitizen,
        decoHead: [],
        decoBody: [name as never],
      })[name] ?? "",
    )?.[1];
  /** Nested part box (canvas units) for a part, found by its own viewBox. */
  const box = (svg: string, name: string) => {
    const m = new RegExp(
      `<svg x="([-\\d.]+)" y="([-\\d.]+)" width="([\\d.]+)" height="([\\d.]+)" viewBox="${vb(name)}"`,
    ).exec(svg);
    if (!m) throw new Error(`no box for ${name}`);
    const [x, y, w, h] = m.slice(1).map(Number) as [
      number,
      number,
      number,
      number,
    ];
    return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 };
  };
  const compose = (spec: Parameters<typeof composeCitizen>[0]) =>
    composeCitizen(spec, sourcesFor(spec));
  const held = [
    "Agent_DECKT",
    "MagicWand",
    "Mate",
    "Music",
    "Paw",
    "Telephone",
  ].map(B);
  const six = { ...defaultCitizen, decoBody: held };
  const svg = compose(six);
  const boxes = held.map((n) => box(svg, n));
  for (let i = 0; i < boxes.length; i++) {
    const a = boxes[i]!;
    // on the canvas
    expect(a.x).toBeGreaterThanOrEqual(0);
    expect(a.y).toBeGreaterThanOrEqual(0);
    expect(a.x + a.w).toBeLessThanOrEqual(1000.01);
    expect(a.y + a.h).toBeLessThanOrEqual(1000.01);
    for (const b of boxes.slice(i + 1))
      expect(Math.hypot(a.cx - b.cx, a.cy - b.cy)).toBeGreaterThan(80);
  }
  // slot 0 = the right hand, exactly where a lone item goes; slot 1 = mirrored left hand
  const alone = compose({ ...defaultCitizen, decoBody: [held[0]!] });
  expect(boxes[0]).toEqual(box(alone, held[0]!));
  expect(boxes[0]!.cx).toBeGreaterThan(500);
  expect(boxes[1]!.cx).toBeLessThan(500);
  // items beyond the two hands stay inside the round avatar crop
  for (const b of boxes.slice(2))
    expect(
      Math.hypot(
        Math.abs(b.cx - 500) + b.w / 2,
        Math.abs(b.cy - 500) + b.h / 2,
      ),
    ).toBeLessThanOrEqual(501);
  expect(svg).toContain(
    `translate(${1000 - 780} 780) scale(-1 1) translate(-${1000 - 780} -780)`,
  );
  // worn items keep their spot among held ones and don't take a hand slot
  const worn = ["Collar", "Bell", "Keyboard"].map(B);
  const mixed = compose({
    ...defaultCitizen,
    decoBody: [worn[0]!, held[1]!, worn[1]!, held[2]!, worn[2]!],
  });
  for (const n of worn)
    expect(box(mixed, n)).toEqual(
      box(compose({ ...defaultCitizen, decoBody: [n] }), n),
    );
  expect(box(mixed, held[1]!)).toEqual(
    box(compose({ ...defaultCitizen, decoBody: [held[1]!] }), held[1]!),
  );
  expect(box(mixed, held[2]!).cx).toBeLessThan(500);
  // head: glasses go up on the forehead under an eyepatch; alone they stay put
  const face = { ...defaultCitizen, decoHead: [H("Glasses"), H("Eyepatch")] };
  const glasses = box(compose(face), H("Glasses"));
  const glassesAlone = box(
    compose({ ...defaultCitizen, decoHead: [H("Glasses")] }),
    H("Glasses"),
  );
  expect(glassesAlone.cy).toBeCloseTo(465, 0);
  expect(glasses.cy).toBeLessThan(glassesAlone.cy - 100);
  expect(box(compose(face), H("Eyepatch"))).toEqual(
    box(
      compose({ ...defaultCitizen, decoHead: [H("Eyepatch")] }),
      H("Eyepatch"),
    ),
  );
});
test("decoTransforms move one decoration around its own centre, clamped", () => {
  const wand = "Deco_Body/DecoBody_MagicWand" as const;
  const mate = "Deco_Body/DecoBody_Mate" as const;
  const spec = { ...defaultCitizen, decoBody: [wand, mate] };
  const src = sourcesFor(spec);
  const plain = composeCitizen(spec, src);
  const moved = composeCitizen(
    { ...spec, decoTransforms: { [wand]: { x: 40, rotate: 10 } } },
    src,
  );
  // the wand (right hand, 780,780) moves; the mate (left hand) is untouched
  const wrapper =
    '<g transform="translate(820 780) rotate(10) translate(-780 -780)">';
  expect(moved).toContain(wrapper);
  expect(moved.length - plain.length).toBe(`${wrapper}</g>`.length);
  expect(moved).toContain(
    "translate(220 810) scale(-1 1) translate(-220 -810)",
  );
  // values clamp like layer transforms; unpicked and identity entries do nothing
  const wild = composeCitizen(
    { ...spec, decoTransforms: { [mate]: { x: 9999, scale: 99 } } },
    src,
  );
  expect(wild).toContain(
    `translate(${220 + 500} 810) scale(3 3) translate(-220 -810)`,
  );
  expect(
    composeCitizen(
      {
        ...spec,
        decoTransforms: {
          "Deco_Body/DecoBody_Paw": { x: 50 },
          [wand]: { x: 0, scale: 1 },
        },
      },
      src,
    ),
  ).toBe(plain);
  // the slot transform still moves every item, outside the per-item one
  const both = composeCitizen(
    {
      ...spec,
      transforms: { decoBody: { y: 5 } },
      decoTransforms: { [wand]: { x: 40 } },
    },
    src,
  );
  expect(both).toContain(
    '<g transform="translate(780 785) translate(-780 -780)"><g transform="translate(820 780) translate(-780 -780)">',
  );
});
test("generator: per-item deco placement edits, locks, prunes and survives links", async () => {
  const { decodeSpec, encodeSpec } =
    await import("../site/pages/generator/spec-url");
  const {
    applyLocks,
    changed,
    decoTarget,
    pruneDecoTransforms,
    withDecoTransform,
  } = await import("../site/pages/generator/model");
  const wand = "Deco_Body/DecoBody_MagicWand" as const;
  const mate = "Deco_Body/DecoBody_Mate" as const;
  const horn = "Deco_Head/DecoHead_Horn" as const;
  const spec = { ...defaultCitizen, decoBody: [wand, mate] };
  const one = withDecoTransform(spec, wand, { x: 12.4 });
  expect(one.decoTransforms).toEqual({ [wand]: { x: 12 } });
  expect(changed(one, "decoBody")).toBe(true);
  expect(changed(one, "decoHead")).toBe(false);
  expect(withDecoTransform(one, wand, null)).not.toHaveProperty(
    "decoTransforms",
  );
  // the chooser falls back to "all" for a lone or unpicked item
  expect(decoTarget(one, "decoBody", wand)).toBe(wand);
  expect(decoTarget({ ...one, decoBody: [wand] }, "decoBody", wand)).toBeNull();
  expect(decoTarget(one, "decoBody", horn)).toBeNull();
  expect(decoTarget(one, "head", wand)).toBeNull();
  // dice: an unlocked slot loses its per-item placement, a locked one keeps it
  const both = withDecoTransform(one, horn, { y: -9 });
  const rolled = { ...defaultCitizen, decoBody: [wand, mate] };
  expect(applyLocks(rolled, both, new Set())).not.toHaveProperty(
    "decoTransforms",
  );
  expect(
    applyLocks(rolled, both, new Set(["place.decoBody"] as const))
      .decoTransforms,
  ).toEqual({ [wand]: { x: 12 } });
  // unpicking an item drops its entry
  expect(
    pruneDecoTransforms({ ...both, decoBody: [mate] }).decoTransforms,
  ).toEqual({ [horn]: { y: -9 } });
  // links: valid entries round-trip, junk is dropped
  expect(decodeSpec(encodeSpec(both))).toEqual(both);
  const fixed = decodeSpec(
    btoa(
      JSON.stringify({
        ...spec,
        decoTransforms: {
          [wand]: { x: "far", y: 4, flip: "yes" },
          "Head/Head_Cat": { x: 1 },
          "Deco_Body/Nope": { x: 1 },
          [mate]: 7,
        },
      }),
    ),
  )!;
  expect(fixed.decoTransforms).toEqual({ [wand]: { y: 4 } });
  expect(
    decodeSpec(btoa(JSON.stringify({ ...spec, decoTransforms: [1] })))!
      .decoTransforms,
  ).toEqual({});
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
test("toolbar is one tab stop: roving tabindex follows arrows, clicks and disabled buttons (C-02)", async () => {
  const { useState } = await import("react");
  function Tools() {
    const [off, setOff] = useState(false);
    return (
      <>
        <Toolbar label="Tools">
          <button type="button" disabled={off}>
            A
          </button>
          <button type="button">B</button>
          <button type="button">C</button>
        </Toolbar>
        <button type="button" onClick={() => setOff(true)}>
          disable A
        </button>
      </>
    );
  }
  const { getByRole } = render(<Tools />);
  const [a, b, c] = ["A", "B", "C"].map((name) =>
    getByRole("button", { name }),
  ) as [HTMLElement, HTMLElement, HTMLElement];
  const stops = () => [a, b, c].map((el) => el.tabIndex);
  expect(stops()).toEqual([0, -1, -1]);
  a.focus();
  fireEvent.keyDown(a, { key: "ArrowRight" });
  expect(document.activeElement).toBe(b);
  expect(stops()).toEqual([-1, 0, -1]);
  fireEvent.keyDown(b, { key: "End" });
  expect(document.activeElement).toBe(c);
  expect(stops()).toEqual([-1, -1, 0]);
  // focusing a button another way (a click) moves the stop as well
  fireEvent.focusIn(a);
  expect(stops()).toEqual([0, -1, -1]);
  // the tab stop never stays on a disabled button
  fireEvent.click(getByRole("button", { name: "disable A" }));
  expect(stops()).toEqual([-1, 0, -1]);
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
test("lightbox toolbar: one tab stop, arrows move inside it, vim keys still work from it (C-02)", () => {
  const seen: (number | null)[] = [];
  const items = ["one", "two", "three"].map((name) => ({
    src: `/${name}.png`,
    alt: name,
  }));
  const { getByRole } = render(
    <Lightbox items={items} index={0} onIndexChange={(i) => seen.push(i)} />,
  );
  const toolbar = getByRole("toolbar");
  const buttons = [...toolbar.querySelectorAll("button")];
  expect(buttons.length).toBeGreaterThan(5);
  expect(buttons.filter((b) => b.tabIndex === 0)).toHaveLength(1);
  const first = buttons.find((b) => b.tabIndex === 0)!;
  first.focus();
  // an arrow moves within the toolbar and does not pan or page the image
  fireEvent.keyDown(first, { key: "ArrowRight" });
  expect(document.activeElement).not.toBe(first);
  expect(toolbar.contains(document.activeElement)).toBe(true);
  expect(buttons.filter((b) => b.tabIndex === 0)).toEqual([
    document.activeElement as HTMLButtonElement,
  ]);
  expect(seen).toEqual([]);
  // vim keys bubble from a focused tool to the viewer
  fireEvent.keyDown(document.activeElement!, { key: "j" });
  fireEvent.keyDown(document.activeElement!, { key: "q" });
  expect(seen).toEqual([1, null]);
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
test("lightbox: j/k next/prev, l/h jump 10 and clamp, counts multiply", () => {
  const seen: (number | null)[] = [];
  const items = Array.from({ length: 25 }, (_, i) => ({
    src: `/${i}.png`,
    alt: `image ${i}`,
  }));
  const { container, rerender } = render(
    <Lightbox items={items} index={0} onIndexChange={(i) => seen.push(i)} />,
  );
  const dialog = container.querySelector("dialog")!;
  for (const key of ["j", "k", "l", "h", "3", "j", "2", "l", "n", "p"])
    fireEvent.keyDown(dialog, { key });
  rerender(
    <Lightbox items={items} index={20} onIndexChange={(i) => seen.push(i)} />,
  );
  fireEvent.keyDown(dialog, { key: "l" });
  // H J K L pan instead of navigating
  for (const key of ["H", "J", "K", "L"]) fireEvent.keyDown(dialog, { key });
  expect(seen).toEqual([1, 24, 10, 0, 3, 20, 1, 24, 24]);
  expect(container.querySelector(".c40-lightbox-help")).toBeNull();
  fireEvent.keyDown(dialog, { key: "?" });
  expect(container.querySelector(".c40-lightbox-help")?.textContent).toContain(
    "jump 10 images",
  );
  expect(
    container.querySelector(".c40-lightbox-close")?.closest('[role="toolbar"]'),
  ).toBeNull();
});

const lib = await import("../src/index");
const { act } = await import("@testing-library/react");
test("value helpers clamp, snap and parse typed numbers", () => {
  expect(lib.clamp(12, 0, 10)).toBe(10);
  expect(lib.snapToStep(0.1 + 0.2, 0.1)).toBe(0.3);
  expect(lib.constrain(7.3, { min: -5, max: 5, step: 0.5 })).toBe(5);
  expect(lib.constrain(-2.26, { min: -5, max: 5, step: 0.5 })).toBe(-2.5);
  expect(lib.constrain(Number.NaN, { min: 1, max: 3 })).toBe(1);
  expect(lib.parseNumber("\u221212,5")).toBe(-12.5);
  expect(lib.parseNumber(" .5 ")).toBe(0.5);
  for (const bad of ["", "-", "1.2.3", "abc", "1e999", "12px"])
    expect(lib.parseNumber(bad)).toBeNull();
  expect(lib.decimalsOf(0.01)).toBe(2);
  expect(lib.formatNumber(1.23456, 2)).toBe("1.23");
});
test("colour helpers validate hex, round-trip HSV and measure contrast", () => {
  expect(lib.parseHex("#ABC")).toBe("#aabbcc");
  expect(lib.parseHex("75B54B")).toBe("#75b54b");
  for (const bad of ["#abcd", "#12345g", "red", "", "#1234567"])
    expect(lib.parseHex(bad)).toBeNull();
  for (const c of lib.palette)
    expect(lib.hsvToHex(lib.hexToHsv(c.hex)!)).toBe(c.hex);
  expect(lib.hexToHsv("#ff0000")).toEqual({ h: 0, s: 100, v: 100 });
  expect(lib.contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
  expect(lib.contrastRatio("#75b54b", "#dfeed5")).toBeCloseTo(2.05, 1);
  expect(lib.contrastRatio("#3b5831", "#dfeed5")!).toBeGreaterThan(3);
  expect(lib.contrastRatio("nope", "#fff")).toBeNull();
  expect(lib.hueName(210)).toBe("blue");
  let recent: string[] = [];
  for (let i = 0; i < 10; i++)
    recent = lib.addRecentColor(recent, `#00000${i}`);
  recent = lib.addRecentColor(recent, "#000005");
  expect(recent).toHaveLength(8);
  expect(recent[0]).toBe("#000005");
  expect(new Set(recent).size).toBe(8);
  expect(lib.addRecentColor(recent, "nope")).toEqual(recent);
});
test("history: push, replace runs commit as one step, undo/redo, limit, reset", () => {
  const { historyInit, historySet, historyCommit, historyUndo, historyRedo } =
    lib;
  let s = historyInit(0);
  s = historySet(s, 1);
  s = historySet(s, 1); // equal: ignored
  expect(s.past).toEqual([0]);
  for (const v of [2, 3, 4]) s = historySet(s, v, "replace");
  expect(lib.historyCanUndo(s)).toBe(true);
  s = historyCommit(s);
  expect(s.past).toEqual([0, 1]);
  expect(s.present).toBe(4);
  s = historyUndo(s);
  expect(s.present).toBe(1);
  s = historyRedo(s);
  expect(s.present).toBe(4);
  s = historyUndo(historyUndo(s));
  s = historySet(s, 9);
  expect(lib.historyCanRedo(s)).toBe(false);
  // an uncommitted run is committed by undo
  s = historyUndo(
    historySet(historySet(historyInit(0), 5, "replace"), 6, "replace"),
  );
  expect(s.present).toBe(0);
  expect(s.future).toEqual([6]);
  // a run that returns to its start adds nothing
  s = historyCommit(
    historySet(historySet(historyInit(0), 5, "replace"), 0, "replace"),
  );
  expect(s.past).toEqual([]);
  let big = historyInit(0);
  for (let i = 1; i <= 150; i++) big = historySet(big, i);
  expect(big.past).toHaveLength(100);
  expect(big.past[0]).toBe(50);
  expect(historySet(historyInit(0), 1, "push", { limit: 2 }).past).toEqual([0]);

  let api: ReturnType<typeof lib.useHistory<number>> | undefined;
  function Probe() {
    api = lib.useHistory(() => 1);
    return null;
  }
  render(<Probe />);
  act(() => api!.set((v) => v + 1));
  act(() => api!.set(10, "replace"));
  act(() => api!.set(11, "replace"));
  act(() => api!.commit());
  expect(api!.value).toBe(11);
  act(() => api!.undo());
  expect(api!.value).toBe(2);
  expect(api!.canRedo).toBe(true);
  act(() => api!.reset(7));
  expect([api!.value, api!.canUndo, api!.canRedo]).toEqual([7, false, false]);
});
test("Slider: labelled range, large steps clamp, readout, reset and double-click", () => {
  const changes: number[] = [];
  const ends: number[] = [];
  const { getByRole, getByLabelText, container } = render(
    <lib.Slider
      label="Rotate"
      value={170}
      min={-180}
      max={180}
      defaultValue={0}
      ticks={[-90, 0, 90]}
      unit="°"
      onChange={(v) => changes.push(v)}
      onChangeEnd={(v) => ends.push(v)}
    />,
  );
  const input = getByLabelText("Rotate") as HTMLInputElement;
  expect(input.type).toBe("range");
  expect(input.getAttribute("aria-valuetext")).toBe("170°");
  expect(container.querySelector("output")?.textContent).toBe("170°");
  expect(container.querySelectorAll(".c40-slider-ticks span")).toHaveLength(3);
  fireEvent.keyDown(input, { key: "ArrowRight", shiftKey: true });
  fireEvent.keyDown(input, { key: "PageDown" });
  fireEvent.keyUp(input, { key: "PageDown" });
  expect(changes).toEqual([180, 134]);
  expect(ends).toEqual([134]);
  fireEvent.click(getByRole("button", { name: "Reset Rotate" }));
  fireEvent.doubleClick(container.querySelector("label")!);
  expect(changes.slice(-2)).toEqual([0, 0]);
  cleanup();
  const { queryByRole } = render(
    <lib.Slider
      label="Zoom"
      value={1}
      min={0}
      max={2}
      step={0.01}
      defaultValue={1}
      onChange={() => {}}
    />,
  );
  expect(queryByRole("button", { name: "Reset Zoom" })).toBeNull();
});
test("NumberField: spinbutton clamps, steps with modifiers and rejects bad input", () => {
  const changes: number[] = [];
  const ends: number[] = [];
  const { getByRole } = render(
    <lib.NumberField
      label="X"
      value={10}
      min={-500}
      max={500}
      unit="px"
      defaultValue={0}
      onChange={(v) => changes.push(v)}
      onChangeEnd={(v) => ends.push(v)}
    />,
  );
  const input = getByRole("spinbutton", { name: "X" }) as HTMLInputElement;
  expect(input.getAttribute("aria-valuetext")).toBe("10px");
  expect(input.getAttribute("aria-valuemax")).toBe("500");
  fireEvent.keyDown(input, { key: "ArrowUp" });
  fireEvent.keyDown(input, { key: "ArrowUp", shiftKey: true });
  fireEvent.keyDown(input, { key: "ArrowDown", altKey: true });
  fireEvent.keyDown(input, { key: "End" });
  fireEvent.keyUp(input, { key: "End" });
  expect(changes).toEqual([11, 20, 9.9, 500]);
  expect(ends).toEqual([500]);
  fireEvent.change(input, { target: { value: "abc" } });
  fireEvent.keyDown(input, { key: "Enter" });
  expect(input.getAttribute("aria-invalid")).toBe("true");
  expect(getByRole("spinbutton").getAttribute("aria-describedby")).toBeTruthy();
  fireEvent.keyDown(input, { key: "Escape" });
  expect(input.value).toBe("10");
  fireEvent.change(input, { target: { value: "9999" } });
  fireEvent.blur(input);
  expect(changes.at(-1)).toBe(500);
  expect(ends.at(-1)).toBe(500);
  fireEvent.click(getByRole("button", { name: "Increase X" }));
  expect(changes.at(-1)).toBe(11);
  fireEvent.click(getByRole("button", { name: "Reset X" }));
  expect(changes.at(-1)).toBe(0);
  cleanup();
  const scaled: number[] = [];
  const { getByRole: get2 } = render(
    <lib.NumberField
      label="Scale"
      value={0.5}
      min={0.25}
      max={3}
      step={0.01}
      scale={100}
      unit="%"
      onChange={(v) => scaled.push(v)}
    />,
  );
  const s = get2("spinbutton") as HTMLInputElement;
  expect(s.value).toBe("50");
  fireEvent.change(s, { target: { value: "125" } });
  fireEvent.keyDown(s, { key: "Enter" });
  expect(scaled).toEqual([1.25]);
});
test("ColorPicker: palette radios, custom hex editor, recent row and contrast", () => {
  const changes: string[] = [];
  const ends: string[] = [];
  const view = (value: string) => (
    <lib.ColorPicker
      label="Skin"
      value={value}
      defaultValue="#75b54b"
      allowNone="No fill"
      contrastWith="#031202"
      contrastLabel="Outline"
      onChange={(v) => changes.push(v)}
      onChangeEnd={(v) => ends.push(v)}
    />
  );
  const { getByRole, getByLabelText, rerender, container } = render(
    view("#75B54B"),
  );
  expect(getByRole("group", { name: "Skin" })).toBeTruthy();
  expect(
    (getByLabelText("Primary green (#75b54b)") as HTMLInputElement).checked,
  ).toBe(true);
  expect(container.querySelectorAll('input[type="radio"]')).toHaveLength(15);
  fireEvent.click(getByLabelText("Teal (#13aea3)"));
  fireEvent.click(getByLabelText("No fill"));
  expect(changes).toEqual(["#13aea3", "transparent"]);
  expect(ends).toEqual(["#13aea3", "transparent"]);
  expect(
    container.querySelector(".c40-colorpicker-contrast")?.textContent,
  ).toBe("vs Outline 7.8:1");
  const toggle = getByRole("button", { name: "Custom colour" });
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(toggle);
  expect(toggle.getAttribute("aria-expanded")).toBe("true");
  expect(getByRole("group", { name: "Skin: custom colour" })).toBeTruthy();
  expect(getByLabelText("Saturation")).toBeTruthy();
  expect(getByLabelText("Brightness")).toBeTruthy();
  expect(getByLabelText("Hue").getAttribute("aria-valuetext")).toMatch(/°/);
  const hex = getByLabelText("Hex") as HTMLInputElement;
  fireEvent.change(hex, { target: { value: "#12g" } });
  fireEvent.keyDown(hex, { key: "Enter" });
  expect(hex.getAttribute("aria-invalid")).toBe("true");
  fireEvent.change(hex, { target: { value: "ABC" } });
  fireEvent.keyDown(hex, { key: "Enter" });
  expect(changes.at(-1)).toBe("#aabbcc");
  expect(ends.at(-1)).toBe("#aabbcc");
  expect(lib.getRecentColors()[0]).toBe("#aabbcc");
  rerender(view("#aabbcc"));
  expect((getByLabelText("Recent #aabbcc") as HTMLInputElement).checked).toBe(
    true,
  );
  expect(
    container.querySelector(".c40-colorpicker-contrast")?.textContent,
  ).toBe("vs Outline 9.8:1");
  // the SV area moves with arrows; up = brighter
  const sat = getByLabelText("Saturation");
  fireEvent.keyDown(sat, { key: "ArrowRight", shiftKey: true });
  expect(changes.at(-1)).not.toBe("#aabbcc");
  fireEvent.keyDown(getByLabelText("Hue"), { key: "Escape" });
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(getByRole("button", { name: "Reset Skin" }));
  expect(changes.at(-1)).toBe("#75b54b");
  cleanup();
  const low = render(
    <lib.ColorPicker
      label="Eyes"
      value="#031202"
      contrastWith="#031202"
      onChange={() => {}}
    />,
  );
  expect(
    low.container.querySelector(".c40-colorpicker-contrast")?.textContent,
  ).toContain("low contrast");
  expect(
    low.queryByRole("button", { name: "Pick colour from screen" }),
  ).toBeNull();
});
test("SegmentedControl, XYPad and OptionGrid use native inputs", () => {
  const seen: unknown[] = [];
  const { getByRole, getByLabelText, getAllByRole } = render(
    <>
      <lib.SegmentedControl
        label="Background"
        options={[
          { value: "none", label: "None" },
          { value: "solid", label: "Solid" },
          { value: "gradient", label: "Gradient", icon: "move" },
        ]}
        value="solid"
        defaultValue="none"
        iconOnly
        onChange={(v: "none" | "solid" | "gradient") => seen.push(v)}
      />
      <lib.XYPad
        label="Head position"
        value={{ x: 0, y: 0 }}
        x={{ min: -500, max: 500 }}
        y={{ min: -500, max: 500 }}
        defaultValue={{ x: 0, y: 0 }}
        onChange={(v) => seen.push(v)}
      />
      <lib.OptionGrid
        label="Head"
        options={[
          { value: "a", label: "Cat", thumb: "/cat.svg" },
          { value: "b", label: "Skull", thumb: <b>S</b> },
        ]}
        value="a"
        onChange={(v) => seen.push(v)}
      />
      <lib.OptionGrid
        multiple
        label="Deco"
        options={[
          { value: "x", label: "Horn" },
          { value: "y", label: "Blush" },
        ]}
        value={["x"]}
        defaultValue={[]}
        onChange={(v) => seen.push(v)}
      />
    </>,
  );
  expect(getByRole("group", { name: "Background" })).toBeTruthy();
  fireEvent.click(getByLabelText("Gradient"));
  const pad = getByRole("group", { name: "Head position" });
  const x = getByLabelText("X", { selector: 'input[type="range"]' });
  // the one tab stop announces both axes, since Up/Down move y from it
  expect(x.getAttribute("aria-valuetext")).toBe("X 0, Y 0");
  expect(
    getByLabelText("Y", { selector: 'input[type="range"]' }).tabIndex,
  ).toBe(-1);
  fireEvent.keyDown(x, { key: "ArrowUp" });
  fireEvent.keyDown(x, { key: "ArrowRight", shiftKey: true });
  expect(pad.querySelectorAll('[role="spinbutton"]')).toHaveLength(2);
  fireEvent.click(getByLabelText("Skull"));
  fireEvent.click(getByLabelText("Blush"));
  fireEvent.click(getByRole("button", { name: "Reset Deco" }));
  expect(getAllByRole("checkbox")).toHaveLength(2);
  expect(seen).toEqual([
    "gradient",
    { x: 0, y: -1 },
    { x: 10, y: 0 },
    "b",
    ["x", "y"],
    [],
  ]);
});
test("shuffleCitizen randomises everything within limits, deterministically", () => {
  const seeded = (seed: number) => () =>
    (seed = (seed * 16807) % 2147483647) / 2147483647;
  expect(lib.shuffleCitizen(seeded(7))).toEqual(lib.shuffleCitizen(seeded(7)));
  const random = seeded(42);
  const hexes = lib.palette.map((c) => c.hex as string);
  const lum = (h: string) => lib.luminance(lib.hexToRgb(h)!);
  const seen = { pattern: 0, laptop: 0, gradient: 0, tint: 0 };
  for (let i = 0; i < 200; i++) {
    const s = lib.shuffleCitizen(random);
    const parts = [
      s.body,
      s.head,
      s.eyes,
      s.nose,
      s.mouth,
      s.hair,
      s.hat,
      ...(s.decoHead ?? []),
      ...(s.decoBody ?? []),
    ].filter(Boolean);
    for (const p of parts) expect(lib.citizenParts[p!]).toBeTruthy();
    for (const c of [s.main, s.accent, s.outline, s.background])
      expect(hexes).toContain(c!);
    expect(lum(s.outline!)).toBeLessThan(lum(s.main!));
    expect(lum(s.outline!)).toBeLessThan(lum(s.background!));
    if (s.backgroundTo) {
      seen.gradient++;
      expect(lum(s.outline!)).toBeLessThan(lum(s.backgroundTo));
      expect(s.backgroundAngle).toBeGreaterThanOrEqual(0);
      expect(s.backgroundAngle).toBeLessThanOrEqual(360);
    }
    if (s.pattern) {
      seen.pattern++;
      expect(lib.citizenPatterns).toContain(s.pattern);
      expect(s.patternOpacity).toBeGreaterThanOrEqual(0.2);
      expect(s.patternOpacity).toBeLessThanOrEqual(0.5);
      expect(s.patternScale).toBeGreaterThanOrEqual(0.6);
      expect(s.patternScale).toBeLessThanOrEqual(1.6);
      expect(hexes).toContain(s.patternColor!);
    }
    if (s.laptop) seen.laptop++;
    seen.tint += Object.keys(s.tint ?? {}).length;
    expect(Math.abs(s.frame!.rotate!)).toBeLessThanOrEqual(6);
    expect(s.frame!.scale).toBeGreaterThanOrEqual(0.95);
    expect(s.frame!.scale).toBeLessThanOrEqual(1.05);
    expect(composeCitizen(s, sourcesFor(s))).toContain("</svg>");
  }
  // roughly 50 % pattern/laptop, 20 % tint per layer (11 layers)
  expect(seen.pattern).toBeGreaterThan(60);
  expect(seen.pattern).toBeLessThan(140);
  expect(seen.laptop).toBeGreaterThan(60);
  expect(seen.laptop).toBeLessThan(140);
  expect(seen.gradient).toBeGreaterThan(30);
  expect(seen.tint / 200 / 11).toBeCloseTo(0.2, 1);
});
test("ShuffleCitizen renders a citizen, a dice Shuffle button and a live region", () => {
  const delays = lib.shuffleDelays(12);
  expect(delays).toHaveLength(11);
  expect(delays[0]).toBe(90);
  expect(delays.at(-1)).toBe(280);
  expect([...delays].sort((a, b) => a - b)).toEqual(delays);
  const total = delays.reduce((a, b) => a + b, 0);
  expect(total).toBeGreaterThan(1600);
  expect(total).toBeLessThan(2000);
  expect(lib.shuffleDelays(1)).toEqual([]);
  const reported: unknown[] = [];
  const { getByRole, container } = render(
    <lib.ShuffleCitizen
      initial={defaultCitizen}
      onChange={(s) => reported.push(s)}
      size={160}
    />,
  );
  expect(reported).toEqual([defaultCitizen]);
  expect(getByRole("img", { name: "Random citizen" })).toBeTruthy();
  const button = getByRole("button", { name: "Shuffle" });
  expect(button.querySelector(".c40-shuffle-dice svg")).toBeTruthy();
  expect(getByRole("status")).toBeTruthy();
  fireEvent.click(button);
  expect(
    container.querySelector(".c40-shuffle")?.getAttribute("data-phase"),
  ).toBe("loading");
  cleanup();
  const fresh = render(<lib.ShuffleCitizen />);
  expect(fresh.getByRole("img", { name: "Random citizen" })).toBeTruthy();
});
test("composeCitizen accepts single-quoted sources (bundler-inlined data URLs)", () => {
  const spec = { ...defaultCitizen, sparkles: true };
  const double = sourcesFor(spec);
  const single = Object.fromEntries(
    Object.entries(double).map(([k, v]) => [k, v.replace(/"/g, "'")]),
  );
  const a = composeCitizen(spec, double);
  const b = composeCitizen(spec, single);
  expect(b).not.toMatch(/class='/);
  const classes = (svg: string) => svg.match(/class="c\d+-[^"]+"/g) ?? [];
  expect(classes(b)).toEqual(classes(a));
  expect(classes(b).length).toBeGreaterThan(0);
  // nested viewBoxes are read from either quote style
  const boxes = (svg: string) =>
    [...svg.matchAll(/<svg x="[^"]+" y="[^"]+" width="([^"]+)"/g)].map(
      (m) => m[1],
    );
  expect(boxes(b)).toEqual(boxes(a));
});
test("composeCitizen keeps hand-edited colour strings inside their attributes", () => {
  const spec = {
    ...defaultCitizen,
    background: '#fff"/><rect fill="red',
    laptop: "#000'><x",
    main: '#123"<',
    pattern: "Assets/Patterns/Pattern1.svg" as const,
    patternColor: '"><y',
    patternOpacity: '1"/><z' as unknown as number,
    tint: { head: 5 as unknown as string },
  };
  const svg = composeCitizen(spec, sourcesFor(spec));
  expect(svg).not.toMatch(/fill="red|<x|<y|<z|'>/);
  expect(svg).toContain('opacity="0.35"');
  // valid specs are untouched: the hex colours come through as they are
  const ok = { ...spec, background: "#b78fbf", laptop: "#031202" };
  const good = composeCitizen(
    {
      ...ok,
      main: "#13aea3",
      patternColor: "#eb5d9d",
      patternOpacity: 0.5,
      tint: {},
    },
    sourcesFor(ok),
  );
  for (const c of [
    'fill="#b78fbf"',
    'fill="#031202"',
    "#13aea3",
    "#eb5d9d",
    'opacity="0.5"',
  ])
    expect(good).toContain(c);
});
test("generator links: hand-edited specs are repaired, valid ones round-trip", async () => {
  const { decodeSpec, encodeSpec } =
    await import("../site/pages/generator/spec-url");
  const enc = (o: unknown) => btoa(JSON.stringify(o));
  const valid = {
    ...defaultCitizen,
    hair: null,
    tint: { hat: "#13aea3" },
    transforms: { hat: { x: -40, scale: 1.2, flip: true } },
    frame: { scale: 0.9 },
    pattern: "Assets/Patterns/Pattern2.svg",
    patternOpacity: 0.5,
    backgroundTo: null,
    note: "unknown keys survive",
  };
  expect(decodeSpec(encodeSpec(valid as never))).toEqual(valid as never);
  const fixed = decodeSpec(
    enc({
      body: "Body/Nope",
      head: "Eyes/Eyes0",
      eyes: "Nose/Nose1",
      hat: "Hat/Hat_Nope",
      decoHead: "Deco_Head/DecoHead_Horn",
      decoBody: ["Deco_Body/DecoBody_Bell", "Deco_Body/Nope", 3],
      main: '#123"<',
      background: 7,
      laptop: "#000'><x",
      pattern: "Assets/Patterns/Nope.svg",
      patternOpacity: "1",
      tint: { head: 5, nope: "#fff", hat: "#eb5d9d" },
      transforms: "x",
      frame: { scale: "big", rotate: 4 },
      sparkles: 1,
    }),
  )!;
  expect(fixed).toMatchObject({
    body: defaultCitizen.body,
    head: defaultCitizen.head,
    eyes: null,
    hat: null,
    decoHead: [],
    decoBody: ["Deco_Body/DecoBody_Bell"],
    background: null,
    laptop: null,
    pattern: null,
    tint: { hat: "#eb5d9d" },
    transforms: {},
    frame: { rotate: 4 },
    sparkles: true,
  });
  expect(fixed).not.toHaveProperty("main");
  expect(fixed).not.toHaveProperty("patternOpacity");
  expect(decodeSpec(enc([1, 2]))).toBeNull();
  expect(decodeSpec("%%%")).toBeNull();
});
test("generator per-row dice never touch placement or the scene frame", async () => {
  const { rollRow, rollable } = await import("../site/pages/generator/model");
  const spec = {
    ...defaultCitizen,
    frame: { scale: 1.3, x: 40 },
    transforms: { head: { x: 12 } },
  };
  const fresh = {
    ...defaultCitizen,
    frame: { rotate: 5 },
    background: "#13aea3",
  };
  for (const row of ["scene", "head", "colours"] as const) {
    const out = rollRow(spec, row, fresh, new Set(), () => 0.3);
    expect(out.frame).toEqual(spec.frame);
    expect(out.transforms).toEqual(spec.transforms);
  }
  expect(rollable("scene", new Set())).toEqual([
    "scene.background",
    "scene.pattern",
  ]);
});
test("placeTooltip keeps the side that fits, flips otherwise, and never overlaps", () => {
  const size = { width: 100, height: 30 };
  const mid = { top: 300, left: 300, width: 40, height: 20 };
  const top = lib.placeTooltip(mid, size, "top", 800, 600);
  expect(top.side).toBe("top");
  expect(top.y + size.height).toBeLessThanOrEqual(mid.top);
  expect(top.x).toBe(270);
  expect(top.arrow).toBe(50);
  // no room above: flips below the trigger
  const edge = { top: 10, left: 300, width: 40, height: 20 };
  const flipped = lib.placeTooltip(edge, size, "top", 800, 600);
  expect(flipped.side).toBe("bottom");
  expect(flipped.y).toBeGreaterThanOrEqual(edge.top + edge.height);
  // near the left edge: clamped into the viewport, arrow still on the trigger centre
  const left = { top: 300, left: 0, width: 20, height: 20 };
  const clamped = lib.placeTooltip(left, size, "bottom", 800, 600);
  expect(clamped.x).toBe(8);
  expect(clamped.arrow).toBe(2);
  expect(lib.placeTooltip(left, size, "left", 800, 600).side).toBe("right");
});
test("Tooltip describes its trigger and LockToggle is a labelled pressed toggle", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const html = renderToStaticMarkup(
    <lib.Tooltip content="Undo">
      <button type="button" aria-describedby="hint">
        Undo
      </button>
    </lib.Tooltip>,
  );
  expect(html).toContain('role="tooltip"');
  expect(html).toContain('popover="manual"');
  const id = /<span id="([^"]+)" role="tooltip"/.exec(html)?.[1];
  expect(id).toBeTruthy();
  expect(html).toContain(`aria-describedby="hint ${id}"`);

  let locked = false;
  const { getByRole, rerender } = render(
    <lib.LockToggle
      label="Lock head"
      locked={locked}
      onChange={(v) => (locked = v)}
    />,
  );
  const button = getByRole("button", { name: "Lock head" });
  expect(button.getAttribute("aria-pressed")).toBe("false");
  const tip = document.getElementById(
    button.getAttribute("aria-describedby") ?? "",
  );
  expect(tip?.getAttribute("role")).toBe("tooltip");
  expect(tip?.textContent).toBe(lib.lockToggleCopy.unlocked);
  fireEvent.click(button);
  expect(locked).toBe(true);
  rerender(
    <lib.LockToggle
      label="Lock head"
      size="sm"
      locked={locked}
      onChange={(v) => (locked = v)}
      copy={{ locked: "Gesperrt" }}
    />,
  );
  expect(button.getAttribute("aria-pressed")).toBe("true");
  expect(button.className).toContain("c40-lock--sm");
  expect(tip?.textContent).toBe("Gesperrt");
  cleanup();
});
test("ShuffleCitizen renders actions for the settled spec in the button row", () => {
  const seen: unknown[] = [];
  const { getByRole } = render(
    <lib.ShuffleCitizen
      initial={defaultCitizen}
      actions={(spec) => {
        seen.push(spec);
        return (
          <button type="button" data-head={spec.head}>
            Edit in generator
          </button>
        );
      }}
    />,
  );
  const edit = getByRole("button", { name: "Edit in generator" });
  expect(edit.getAttribute("data-head")).toBe(defaultCitizen.head);
  expect(edit.parentElement).toBe(
    getByRole("button", { name: "Shuffle" }).parentElement,
  );
  expect(edit.parentElement?.className).toContain("c40-shuffle-actions");
  expect(seen.at(-1)).toBe(defaultCitizen);
  cleanup();
});

test("useShuffle: transform maps every frame, per-run frames, cancel never settles", async () => {
  const { act } = await import("@testing-library/react");
  const keep = (spec: CitizenSpec) => ({
    ...spec,
    head: defaultCitizen.head,
  });
  let api: UseShuffle | null = null;
  const settled: CitizenSpec[] = [];
  const seen: string[] = [];
  function Harness() {
    const reel = lib.useShuffle((spec) => settled.push(spec), { frames: 3 });
    api = reel;
    if (reel.spec) seen.push(reel.spec.head);
    return null;
  }
  render(<Harness />);
  const wait = (ms: number) =>
    act(() => new Promise<void>((done) => setTimeout(done, ms)));
  const until = async (ok: () => boolean) => {
    for (let i = 0; i < 100 && !ok(); i++) await wait(50);
  };
  await act(async () => api!.shuffle({ frames: 2, transform: keep }));
  await until(() => settled.length > 0 && api!.phase === "idle");
  expect(settled).toHaveLength(1);
  expect(settled[0]!.head).toBe(defaultCitizen.head);
  expect(seen.every((head) => head === defaultCitizen.head)).toBe(true);
  // the index reaches the transform: the last frame is the result
  const last = { ...defaultCitizen, hat: "Hat/Hat_GNOME" } as CitizenSpec;
  await act(async () =>
    api!.shuffle({ frames: 2, transform: (s, i) => (i === 1 ? last : s) }),
  );
  await until(() => settled.length > 1 && api!.phase === "idle");
  expect(settled[1]).toEqual(last);
  // cancel: back to idle at once, onSettle never fires for that run
  await act(async () => api!.shuffle());
  act(() => api!.cancel());
  expect(api!.phase).toBe("idle");
  await wait(1200);
  expect(settled).toHaveLength(2);
  cleanup();
});
test("LockToggle supports a mixed (partly locked) state that locks all", () => {
  let next = false;
  const { getByRole } = render(
    <lib.LockToggle
      label="Lock all of Head"
      locked="mixed"
      onChange={(v) => (next = v)}
    />,
  );
  const button = getByRole("button", { name: "Lock all of Head" });
  expect(button.getAttribute("aria-pressed")).toBe("mixed");
  const tip = document.getElementById(
    button.getAttribute("aria-describedby") ?? "",
  );
  expect(tip?.textContent).toBe(lib.lockToggleCopy.mixed);
  fireEvent.click(button);
  expect(next as boolean).toBe(true);
  cleanup();
});
test("OptionGrid with hideLabel renders no empty header; reset has a tooltip", () => {
  const { container, getByRole } = render(
    <>
      <lib.OptionGrid
        label="Heads"
        hideLabel
        options={[
          { value: "a", label: "A" },
          { value: "b", label: "B" },
        ]}
        value="a"
        onChange={() => undefined}
      />
      <lib.Slider
        label="Rotate"
        value={10}
        defaultValue={0}
        min={-180}
        max={180}
        onChange={() => undefined}
      />
    </>,
  );
  const grid = container.querySelector(".c40-optiongrid")!;
  expect(grid.querySelector(".c40-ctl-head")).toBeNull();
  expect(getByRole("group", { name: "Heads" })).toBe(grid as HTMLElement);
  const reset = getByRole("button", { name: "Reset Rotate" });
  const tip = document.getElementById(
    reset.getAttribute("aria-describedby") ?? "",
  );
  expect(tip?.getAttribute("role")).toBe("tooltip");
  expect(tip?.textContent).toBe("Reset Rotate");
  cleanup();
});
test("Citizen keeps the previous image while new parts load", async () => {
  const { act } = await import("@testing-library/react");
  const sources = sourcesFor(defaultCitizen);
  const { getByRole, rerender } = render(
    <lib.Citizen
      spec={defaultCitizen}
      alt="Me"
      sources={sources}
      loading="eager"
    />,
  );
  const img = getByRole("img", { name: "Me" });
  const before = img.getAttribute("src");
  expect(before).toMatch(/^data:image\/svg/);
  const other = { ...defaultCitizen, hat: "Hat/Hat_GNOME" } as CitizenSpec;
  rerender(
    <lib.Citizen spec={other} alt="Me" sources={sources} loading="eager" />,
  );
  // parts for the hat are still loading: the old citizen stays, marked busy
  expect(img.getAttribute("src")).toBe(before);
  expect(img.getAttribute("aria-busy")).toBe("true");
  for (let i = 0; i < 40 && img.getAttribute("aria-busy"); i++)
    await act(() => new Promise<void>((done) => setTimeout(done, 25)));
  expect(img.getAttribute("aria-busy")).toBeNull();
  expect(img.getAttribute("src")).not.toBe(before);
  cleanup();
});

// ---------- i18n (LocaleProvider, en/de dictionaries, site messages) ----------
test("i18n: en and de dictionaries have identical key sets (library, site, generator)", async () => {
  const { c40Messages } = await import("../src/index");
  const { siteMessages, withLangParam } = await import("../site/i18n");
  const { generatorCopy } = await import("../site/pages/generator/copy");
  const { catalogueCopy } = await import("../site/pages/kit/catalogue/copy");
  /** Every leaf path with its kind: arrays compare by length, functions by arity. */
  const shape = (value: unknown, path = ""): string[] => {
    if (typeof value === "function") return [`${path}:fn${value.length}`];
    if (Array.isArray(value))
      return [
        `${path}:array${value.length}`,
        ...value.flatMap((v, i) => shape(v, `${path}[${i}]`)),
      ];
    if (value && typeof value === "object")
      return Object.keys(value)
        .sort()
        .flatMap((k) =>
          shape((value as Record<string, unknown>)[k], `${path}.${k}`),
        );
    return [`${path}:${typeof value}`];
  };
  for (const set of [c40Messages, siteMessages, generatorCopy, catalogueCopy]) {
    const en = shape(set.en);
    expect(en.length).toBeGreaterThan(20);
    expect(shape(set.de)).toEqual(en);
  }
  // no German string is left empty or identical by accident in the library set
  const leaves = (v: unknown): unknown[] =>
    v && typeof v === "object" ? Object.values(v).flatMap(leaves) : [v];
  expect(leaves(c40Messages.de).every((s) => s !== "")).toBe(true);
  expect(c40Messages.de.lightbox.close).not.toBe(c40Messages.en.lightbox.close);
  // ?lang= rewrite keeps every other parameter byte for byte (base64 `+`, `%2B`)
  expect(withLangParam("?c=ab%2Bc+d%3D&l=part.head", "de")).toBe(
    "?c=ab%2Bc+d%3D&l=part.head&lang=de",
  );
  expect(withLangParam("?lang=en&c=x", "de")).toBe("?c=x&lang=de");
  expect(withLangParam("", "en")).toBe("?lang=en");
});

test("i18n: LocaleProvider switches built-in strings; props and messages win", () => {
  const {
    LocaleProvider,
    Stepper,
    Slider,
    LockToggle,
    de,
    en,
    numberFieldCopy,
  } = lib;
  const options = [
    { value: "a", label: "A" },
    { value: "b", label: "B" },
  ];
  const stepper = (
    <Stepper label="Kopf" options={options} value="a" onChange={() => {}} />
  );
  // no provider: English, exactly as before
  let view = render(stepper);
  expect(view.getByRole("button", { name: "Previous Kopf" })).toBeTruthy();
  expect(numberFieldCopy).toBe(en.numberField);
  cleanup();
  view = render(<LocaleProvider locale="de">{stepper}</LocaleProvider>);
  expect(view.getByRole("button", { name: "Kopf: zurück" })).toBeTruthy();
  cleanup();
  view = render(
    <LocaleProvider locale="de">
      <Slider
        label="Neigung"
        min={0}
        max={10}
        value={3}
        defaultValue={0}
        onChange={() => {}}
      />
    </LocaleProvider>,
  );
  expect(
    view.getByRole("button", { name: "Neigung zurücksetzen" }),
  ).toBeTruthy();
  cleanup();
  // messages override single strings; a nested provider inherits the locale
  view = render(
    <LocaleProvider locale="de">
      <LocaleProvider messages={{ stepper: { next: (l) => `${l} vor` } }}>
        {stepper}
      </LocaleProvider>
    </LocaleProvider>,
  );
  expect(view.getByRole("button", { name: "Kopf vor" })).toBeTruthy();
  expect(view.getByRole("button", { name: "Kopf: zurück" })).toBeTruthy();
  cleanup();
  // the per-instance `copy` prop beats the provider
  view = render(
    <LocaleProvider locale="de">
      <LockToggle
        locked
        label="Kopf sperren"
        onChange={() => {}}
        copy={{ locked: "Fest" }}
      />
    </LocaleProvider>,
  );
  expect(view.getByRole("button", { name: "Kopf sperren" })).toBeTruthy();
  expect(de.lockToggle.locked).not.toBe("Fest");
  cleanup();
});

test("catalogue: one entry per exported component and hook, props from the types", async () => {
  const barrel = await import("../src/index");
  const { allNames, catalogueNames, categories, helperNames } =
    await import("../site/pages/kit/catalogue/names");
  const { entries } = await import("../site/pages/kit/catalogue/entries");
  const { catalogueCopy } = await import("../site/pages/kit/catalogue/copy");
  // every PascalCase function (component) and use* function (hook) of the barrel
  const exported = Object.entries(barrel)
    .filter(
      ([name, value]) =>
        typeof value === "function" && /^(?:[A-Z]|use[A-Z])/.test(name),
    )
    .map(([name]) => name)
    .sort();
  expect(exported.length).toBeGreaterThan(40);
  expect([...allNames].sort() as string[]).toEqual(exported);
  expect(new Set(allNames).size).toBe(allNames.length);
  expect(Object.keys(entries).sort() as string[]).toEqual(exported);
  expect(categories.every((id) => catalogueNames[id].length > 0)).toBe(true);
  // the rest of the barrel is listed as helpers & constants, sorted by kind, so
  // the catalogue accounts for every runtime export
  const runtime = Object.keys(barrel).sort();
  const listed: string[] = [
    ...allNames,
    ...helperNames.functions,
    ...helperNames.constants,
  ].sort();
  expect(listed).toEqual(runtime);
  for (const name of helperNames.functions)
    expect(typeof (barrel as Record<string, unknown>)[name]).toBe("function");
  for (const name of helperNames.constants)
    expect(typeof (barrel as Record<string, unknown>)[name]).not.toBe(
      "function",
    );
  // the source of every type, to check that no prop is invented
  let source = "";
  for await (const file of new Bun.Glob("src/**/*.{ts,tsx}").scan("."))
    source += `\n${await Bun.file(file).text()}`;
  const block = (type: string) => {
    const start = source.search(
      new RegExp(`\\btype ${type}\\b(<[^\\n]*?>)? =`),
    );
    if (start < 0) return "";
    // up to the first `;` outside braces and parentheses
    let depth = 0;
    for (let i = start; i < source.length; i++) {
      const c = source[i];
      if (c === "{" || c === "(") depth++;
      else if (c === "}" || c === ")") depth--;
      else if (c === ";" && depth === 0) return source.slice(start, i);
    }
    return source.slice(start);
  };
  const typeText = (type: string, seen = new Set<string>()): string => {
    if (seen.has(type)) return "";
    seen.add(type);
    const text = block(type);
    const refs = text.match(/\b[A-Z]\w*(?:Props|Base)\b/g) ?? [];
    return text + refs.map((ref) => typeText(ref, seen)).join("\n");
  };
  const native = new Set([
    "type",
    "disabled",
    "children",
    "loading",
    "id",
    "className",
  ]);
  for (const name of allNames) {
    const entry = entries[name];
    for (const lang of ["en", "de"] as const) {
      const text = catalogueCopy[lang].entries[name];
      expect(text.purpose.length).toBeGreaterThan(10);
      expect(text.a11y.length).toBeGreaterThan(10);
    }
    expect(entry.usage).toContain('from "@40c3/react"');
    expect(entry.usage).toMatch(new RegExp(`import \\{[^}]*\\b${name}\\b`));
    expect(entry.props.length).toBeGreaterThan(0);
    expect(new Set(entry.props.map((row) => row.name)).size).toBe(
      entry.props.length,
    );
    if (name.startsWith("use")) {
      expect(entry.signature).toStartWith(`${name}`);
      // every field of a named return type has a `→` row (C-05)
      const returned = /\): (\w+)(?:<\w+>)?$/.exec(entry.signature ?? "")?.[1];
      const body = returned ? block(returned) : "";
      if (body.includes("{")) {
        const fields = [...body.matchAll(/^\s+(\w+)\??:/gm)].map((m) => m[1]!);
        const documented = entry.props
          .filter((row) => row.name.startsWith("→ "))
          .flatMap((row) => row.name.slice(2).split(" / "));
        expect(fields.length).toBeGreaterThan(1);
        for (const field of fields)
          if (!documented.includes(field))
            throw new Error(`${name}: return field "${field}" is undocumented`);
      }
      continue;
    }
    const types =
      typeText(`${name}Props`) +
      (entry.extends?.match(/\b[A-Z]\w*Props\b/g) ?? [])
        .map((ref) => typeText(ref))
        .join("\n");
    if (!types) throw new Error(`${name}: no ${name}Props type found`);
    for (const row of entry.props) {
      if (entry.extends && native.has(row.name)) continue;
      if (!new RegExp(`(?:^|[\\s{;])${row.name}\\??:`, "m").test(types))
        throw new Error(`${name}: prop "${row.name}" is not in its type`);
    }
  }
});

test("catalogue: deep dives point at a tab that shows the entry (C-06)", async () => {
  const { entries } = await import("../site/pages/kit/catalogue/entries");
  const files: Record<string, string> = {
    inputs: "site/pages/kit/inputs.tsx",
    motion: "site/pages/kit/motion.tsx",
    citizens: "site/pages/kit/citizens.tsx",
    graphics: "site/pages/kit/gallery.tsx",
    foundations: "site/pages/kit/foundations.tsx",
  };
  let generator = "";
  for await (const file of new Bun.Glob("site/pages/generator/*.tsx").scan("."))
    generator += await Bun.file(file).text();
  let dives = 0;
  for (const [name, entry] of Object.entries(entries)) {
    if (!entry.deepDive) continue;
    dives++;
    const source =
      entry.deepDive === "generator"
        ? generator
        : await Bun.file(files[entry.deepDive]!).text();
    if (!new RegExp(`\\b${name}\\b`).test(source))
      throw new Error(`${name}: the ${entry.deepDive} tab never uses it`);
    // kit tabs mark the demo, so the link can land on it (C-30)
    if (entry.deepDive !== "generator") expect(source).toMatch(/data-demo=/);
  }
  expect(dives).toBeGreaterThan(20);
});

test("catalogue search: synonyms, both languages, typos, phrases, ranking (C-07)", async () => {
  const { normalize, editDistance } =
    await import("../site/pages/kit/catalogue/search");
  const { rankAll } = await import("../site/pages/kit/catalogue/search-index");
  expect(normalize("Colour Größe")).toBe("color grosse");
  expect(editDistance("sliderr", "slider")).toBe(1);
  expect(editDistance("colr", "color")).toBe(1);
  expect(editDistance("abc", "xyz")).toBe(2);
  const find = (query: string) =>
    Object.entries(rankAll(query))
      .filter(([, rank]) => rank > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([name]) => name);
  const expectFinds = (query: string, names: string[]) => {
    const hits = find(query);
    for (const name of names)
      if (!hits.includes(name))
        throw new Error(`"${query}" misses ${name}: ${hits.join(", ")}`);
  };
  // every query the audit saw fail, plus German words
  expectFinds("dialog", ["Lightbox"]);
  expectFinds("modal", ["Lightbox"]);
  expectFinds("checkbox", ["Toggle", "OptionGrid"]);
  expectFinds("radio", ["SegmentedControl", "Swatches", "OptionGrid"]);
  expectFinds("dropdown", ["Stepper"]);
  expectFinds("keyboard", ["Kbd"]);
  expectFinds("Escape", ["Slider", "Tooltip", "Lightbox"]);
  expectFinds("spinbutton", ["NumberField"]);
  expectFinds("aria-pressed", ["LockToggle", "ChipGroup"]);
  expectFinds("animation", ["Blinkenlights", "useLoop"]);
  expectFinds("translate", ["LocaleProvider", "useCopy"]);
  expectFinds("sliderr", ["Slider"]);
  expectFinds("colr", ["ColorPicker"]);
  expectFinds("Schieberegler", ["Slider"]);
  expectFinds("Regler", ["Slider"]);
  expectFinds("Tastatur", ["Kbd"]);
  expectFinds("Farbe", ["ColorPicker", "Swatches"]);
  expectFinds("würfeln", ["ShuffleCitizen"]);
  expectFinds("wurfeln", ["ShuffleCitizen"]);
  expectFinds("onChangeEnd", ["Slider", "NumberField", "ColorPicker", "XYPad"]);
  expectFinds("hook undo", ["useHistory"]);
  expect(find("hook undo")).toEqual(["useHistory"]);
  // colour and color find the same entries
  expect(find("colour").sort()).toEqual(find("color").sort());
  expectFinds("colour", ["Icon", "Blinkenlights", "ColorPicker", "Swatches"]);
  // the placeholder's examples all work
  for (const example of ["Slider", "colour", "dialog", "Farbe"])
    expect(find(example).length).toBeGreaterThan(0);
  // less noise: no substring hits inside words, i18n only for the i18n entries
  expect(find("use")).not.toContain("CitizenCrowd");
  expect(find("i18n")).not.toContain("useHistory");
  expect(find("towel")).toEqual([]);
  // an exact name ranks first
  expect(find("slider")[0]).toBe("Slider");
  expect(find("toggle")[0]).toBe("Toggle");
});

test("catalogue docs: real TypeScript, complete snippets, copy out of the entry chunk (C-22..C-26)", async () => {
  const { entries } = await import("../site/pages/kit/catalogue/entries");
  const { siteMessages } = await import("../site/i18n");
  // the catalogue's ~30 KB of strings live in the lazy kit chunk, not site/i18n.ts
  expect("components" in siteMessages.en.kit).toBe(false);
  for (const [name, entry] of Object.entries(entries)) {
    for (const row of entry.props)
      // no pseudo-TS such as `{ frames?, transform? }`
      expect(row.type, `${name}.${row.name}`).not.toMatch(/\w\?\s*[,}]/);
    // a snippet that calls a React hook imports it
    for (const hook of ["useRef", "useState", "useEffect"])
      if (entry.usage.includes(`${hook}(`) || entry.usage.includes(`${hook}<`))
        expect(entry.usage, name).toMatch(
          new RegExp(`import \\{[^}]*\\b${hook}\\b[^}]*\\} from "react"`),
        );
  }
  const row = (name: keyof typeof entries, prop: string) =>
    entries[name].props.find((r) => r.name === prop)!;
  expect(row("useShuffle", "→ shuffle").type).toBe(
    "(run?: ShuffleRunOptions) => void",
  );
  expect(row("useShuffle", "→ urls / index").type).toContain(
    "readonly string[] | null",
  );
  expect(row("useHistory", "initial").description).toMatch(/lazy initializer/);
  expect(row("OptionGrid", "onChange").type).toContain(
    "(value: string) => void",
  );
  expect(row("OptionGrid", "onChange").type).toContain(
    "with multiple: (value: string[]) => void",
  );
  // the LocaleProvider example overrides something visible
  expect(entries.LocaleProvider.usage).not.toContain('label: "Würfeln"');
});

test("partLabel names parts in English and German", () => {
  expect(lib.partLabel("Eyes/Eyes7")).toBe("Eyes 7");
  expect(lib.partLabel("Eyes/Eyes7", "de")).toBe("Augen 7");
  expect(lib.partLabel("Head/Head_Round0", "de")).toBe("Rund 0");
  expect(lib.partLabel("Head/Head_Skull", "de")).toBe("Schädel");
  expect(lib.partLabel("Deco_Body/DecoBody_MagicWand", "de")).toBe(
    "Zauberstab",
  );
  expect(lib.partLabel("Deco_Body/DecoBody_Agent_DECKT", "de")).toBe(
    "Agent DECKT",
  );
  // every part has a German name; only words that are German too stay as they are
  const same = new Set([
    "Hoodie",
    "Punk",
    "GNOME",
    "Agent DECKT",
    "Mate",
    "Horn",
    "Headset",
  ]);
  for (const name of Object.keys(lib.citizenParts)) {
    const en = lib.partLabel(name);
    const de = lib.partLabel(name, "de");
    expect(de, name).not.toMatch(/\b(Eyes|Mouth|Nose)\b/);
    if (de === en) expect(same.has(en.replace(/ \d+$/, "")), name).toBe(true);
  }
});
test("generator roster: encode, decode, sanitise, corrupt storage and quota", async () => {
  // the store reads the global localStorage; happy-dom keeps one on its window
  Object.assign(globalThis, { localStorage: window.localStorage });
  window.localStorage.clear();
  const store = await import("../site/pages/generator/roster-store");
  const { encodeSpec } = await import("../site/pages/generator/spec-url");
  const empty = Array(10).fill(null);
  // missing, broken and foreign values are an empty roster, never a crash
  for (const raw of [null, "", "{", '{"a":1}', "42", '"x"'])
    expect(store.parseRoster(raw)).toEqual(empty);
  const cat = { ...defaultCitizen, head: "Head/Head_Cat" } as const;
  const parsed = store.parseRoster(
    JSON.stringify([
      encodeSpec(cat),
      42,
      "not base64 !!",
      btoa(JSON.stringify({ ...cat, head: "Head/Nope", main: "red" })),
      null,
      ...Array(9).fill(encodeSpec(defaultCitizen)),
    ]),
  );
  expect(parsed).toHaveLength(10);
  expect(parsed[0]).toEqual({ code: encodeSpec(cat), spec: cat });
  expect(parsed[1]).toBeNull();
  expect(parsed[2]).toBeNull();
  // a hand-edited slot is sanitised like a ?c= link
  expect(parsed[3]!.spec.head).toBe(defaultCitizen.head);
  expect(parsed[3]!.spec).not.toHaveProperty("main");
  expect(parsed[3]!.code).toBe(encodeSpec(parsed[3]!.spec));
  expect(parsed[4]).toBeNull();
  expect(parsed[9]!.spec).toEqual(defaultCitizen);
  // round trip, always ten entries
  const back = store.parseRoster(store.serializeRoster(parsed));
  expect(back).toEqual(parsed);
  expect(JSON.parse(store.serializeRoster([parsed[0]!]))).toHaveLength(10);
  expect(store.slotOf(parsed, encodeSpec(cat))).toBe(0);
  expect(store.slotOf(parsed, "nope")).toBe(-1);
  expect(store.firstEmpty(parsed)).toBe(1);
  expect(store.filledCount(parsed)).toBe(7);

  // the store: saves land in localStorage and read back as the same snapshot
  expect(store.getRoster()).toEqual(empty);
  expect(store.getRoster()).toBe(store.getRoster());
  let heard = 0;
  const stop = store.subscribeRoster(() => heard++);
  expect(store.setSlot(2, cat)).toBe(true);
  expect(heard).toBe(1);
  expect(JSON.parse(window.localStorage.getItem(store.ROSTER_KEY)!)[2]).toBe(
    encodeSpec(cat),
  );
  expect(store.getRoster()[2]!.spec).toEqual(cat);
  // another tab wrote garbage: the roster reads empty instead of throwing
  window.localStorage.setItem(store.ROSTER_KEY, "][");
  expect(store.getRoster()).toEqual(empty);
  // a full or blocked storage keeps the roster in memory and reports it
  const quota = () => {
    throw new Error("QuotaExceededError");
  };
  Object.assign(globalThis, {
    localStorage: { getItem: () => null, setItem: quota },
  });
  try {
    expect(store.setSlot(5, cat)).toBe(false);
    expect(store.getRoster()[5]!.spec).toEqual(cat);
    expect(store.setSlot(5, null)).toBe(false);
    expect(store.getRoster()[5]).toBeNull();
    expect(store.readRosterOpen()).toBe(false);
    store.writeRosterOpen(true); // swallowed
  } finally {
    Object.assign(globalThis, { localStorage: window.localStorage });
    stop();
  }
  store.writeRosterOpen(true);
  expect(store.readRosterOpen()).toBe(true);
  // a tap: empty slots save in every mode, filled ones follow the mode
  const full = parsed[0]!;
  expect(store.tapAction(null, null)).toBe("save");
  expect(store.tapAction("replace", null)).toBe("save");
  expect(store.tapAction("delete", null)).toBe("save");
  expect(store.tapAction(null, full)).toBe("load");
  expect(store.tapAction("replace", full)).toBe("replace");
  expect(store.tapAction("delete", full)).toBe("delete");
});
