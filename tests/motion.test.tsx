import { Window } from "happy-dom";
import { afterEach, expect, test } from "bun:test";
const window = new Window();
Object.assign(globalThis, {
  window,
  document: window.document,
  navigator: window.navigator,
  HTMLElement: window.HTMLElement,
});
const { render, cleanup, fireEvent, act } =
  await import("@testing-library/react");
const { renderToString } = await import("react-dom/server");
const {
  Blinkenlights,
  BLINKEN_CANVAS_THRESHOLD,
  Chaospost,
  CircuitPulse,
  CitizenCrowd,
  Sparkles,
  TypeLine,
  blinkenPlayer,
  crowdMembers,
  defaultTypeLines,
  seeded,
  sparkField,
  textColumns,
} = await import("../src/components/motion");

const realMatchMedia = window.matchMedia.bind(window);
function mockReducedMotion(reduce: boolean) {
  Object.assign(window, {
    matchMedia: (query: string) => ({
      matches: reduce && query.includes("reduce"),
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }),
  });
}
afterEach(() => {
  cleanup();
  Object.assign(window, { matchMedia: realMatchMedia });
});

const loops = [
  <CitizenCrowd key="crowd" count={4} />,
  <Blinkenlights key="blinken" />,
  <CircuitPulse key="circuit" />,
  <Chaospost key="post" />,
  <Sparkles key="sparkles" count={5} />,
];

test("every loop renders on the server, decorative and playing by default", () => {
  for (const loop of loops) {
    const html = renderToString(loop);
    expect(html).toContain('class="c40-motion');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('data-playing="true"');
    expect(html).not.toContain("data-reduced");
  }
  const type = renderToString(<TypeLine />);
  expect(type).toContain("c40-visually-hidden");
  expect(type).toContain(defaultTypeLines[1]);
  expect(type).toContain(defaultTypeLines[3]);
});

test("a label turns a loop into a named image", () => {
  const { getByRole } = render(
    <Blinkenlights label="LED wall scrolling 40C3" />,
  );
  expect(getByRole("img").getAttribute("aria-label")).toBe(
    "LED wall scrolling 40C3",
  );
});

test("reduced motion renders a still frame: not playing, flagged reduced", () => {
  mockReducedMotion(true);
  const { container } = render(
    <>
      <CircuitPulse />
      <TypeLine lines={["make congress"]} />
      <Blinkenlights />
    </>,
  );
  const roots = container.querySelectorAll(".c40-motion");
  expect(roots.length).toBe(3);
  for (const root of roots) {
    expect(root.getAttribute("data-playing")).toBe("false");
    expect(root.getAttribute("data-reduced")).toBe("true");
  }
});

test("paused prop stops a loop without marking reduced motion", () => {
  mockReducedMotion(false);
  const { container } = render(<Chaospost paused />);
  const root = container.querySelector(".c40-motion")!;
  expect(root.getAttribute("data-playing")).toBe("false");
  expect(root.getAttribute("data-reduced")).toBeNull();
});

test("seeds are deterministic", () => {
  const a = seeded(7);
  const b = seeded(7);
  expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  expect(crowdMembers(8, 40)).toEqual(crowdMembers(8, 40));
  expect(crowdMembers(8, 40)).not.toEqual(crowdMembers(8, 41));
  expect(sparkField(6, 3, 20, 2, ["red"])).toEqual(
    sparkField(6, 3, 20, 2, ["red"]),
  );
  const life1 = blinkenPlayer("life", 16, 8, { seed: 5 });
  const life2 = blinkenPlayer("life", 16, 8, { seed: 5 });
  expect([...life1.step()]).toEqual([...life2.step()]);
  // crowd members strip the floor-less extras but keep the generated source
  const [first] = crowdMembers(1, 40);
  expect(first!.spec.background).toBeNull();
  expect(first!.spec.frame).toBeUndefined();
  expect(first!.source.body).toBe(first!.spec.body);
});

test("Blinkenlights frames: centred text, beating heart, canvas above threshold", () => {
  expect(textColumns("40C3").length).toBe(24);
  const text = blinkenPlayer("text", 32, 9, { text: "40C3" });
  const lit = [...text.frame].reduce((sum, on) => sum + on, 0);
  expect(lit).toBeGreaterThan(20);
  // centred: column 0 and 31 are dark on the static frame
  for (let y = 0; y < 9; y++) {
    expect(text.frame[y * 32]).toBe(0);
    expect(text.frame[y * 32 + 31]).toBe(0);
  }
  const heart = blinkenPlayer("heart", 16, 9);
  const big = heart.frame.reduce((s, v) => s + v, 0);
  const small = heart.step().reduce((s, v) => s + v, 0);
  expect(big).toBeGreaterThan(small);
  const { container } = render(<Blinkenlights cols={32} rows={9} />);
  expect(container.querySelectorAll(".c40-blinken-grid > i").length).toBe(288);
  cleanup();
  const big2 = render(<Blinkenlights cols={30} rows={20} />);
  expect(30 * 20).toBeGreaterThan(BLINKEN_CANVAS_THRESHOLD);
  expect(big2.container.querySelector("canvas")).not.toBeNull();
});

test("CitizenCrowd without onSelect stays decorative", () => {
  const { container } = render(<CitizenCrowd count={3} />);
  const root = container.querySelector(".c40-crowd")!;
  expect(root.getAttribute("aria-hidden")).toBe("true");
  expect(container.querySelectorAll("button").length).toBe(0);
  expect(container.querySelectorAll(".c40-crowd-person").length).toBe(6);
});

test("CitizenCrowd onSelect: one set of labelled buttons, inert hidden copy", () => {
  const picked: string[] = [];
  const { container, getAllByRole, getByRole } = render(
    <CitizenCrowd count={3} onSelect={(spec) => picked.push(spec.head)} />,
  );
  const group = getByRole("toolbar");
  expect(group.getAttribute("aria-label")).toBe("Citizen crowd");
  expect(group.getAttribute("aria-hidden")).toBeNull();
  const buttons = getAllByRole("button");
  expect(buttons.map((b) => b.getAttribute("aria-label"))).toEqual([
    "Edit citizen 1 in generator",
    "Edit citizen 2 in generator",
    "Edit citizen 3 in generator",
  ]);
  expect(buttons[0]!.getAttribute("title")).toBe("Edit citizen 1 in generator");
  fireEvent.click(buttons[1]!);
  expect(picked).toEqual([crowdMembers(3, 40)[1]!.source.head]);
  const [, copy] = container.querySelectorAll(".c40-crowd-lane");
  expect(copy!.getAttribute("aria-hidden")).toBe("true");
  expect(copy!.hasAttribute("inert")).toBe(true);
  expect(copy!.querySelectorAll("button").length).toBe(0);
});

test("CitizenCrowd onSelect: one tab stop, arrows rove, Enter-able buttons", () => {
  const picked: string[] = [];
  const { getAllByRole } = render(
    <CitizenCrowd count={4} onSelect={(spec) => picked.push(spec.head)} />,
  );
  const buttons = getAllByRole("button");
  const stops = () =>
    buttons.map((b) => b.tabIndex).filter((index) => index === 0).length;
  expect(buttons.map((b) => b.tabIndex)).toEqual([0, -1, -1, -1]);
  act(() => buttons[0]!.focus());
  fireEvent.keyDown(buttons[0]!, { key: "ArrowRight" });
  expect(document.activeElement).toBe(buttons[1]!);
  expect(buttons[1]!.tabIndex).toBe(0);
  expect(stops()).toBe(1);
  fireEvent.keyDown(buttons[1]!, { key: "End" });
  expect(document.activeElement).toBe(buttons[3]!);
  fireEvent.keyDown(buttons[3]!, { key: "ArrowRight" });
  expect(document.activeElement).toBe(buttons[0]!);
  fireEvent.keyDown(buttons[0]!, { key: "ArrowLeft" });
  expect(document.activeElement).toBe(buttons[3]!);
  fireEvent.keyDown(buttons[3]!, { key: "Home" });
  expect(document.activeElement).toBe(buttons[0]!);
  expect(stops()).toBe(1);
  // other keys are left alone (Enter/Space are the buttons' own)
  fireEvent.keyDown(buttons[0]!, { key: "a" });
  expect(document.activeElement).toBe(buttons[0]!);
  fireEvent.click(buttons[0]!);
  expect(picked).toHaveLength(1);
});

test("CitizenCrowd selectLabel names each citizen", () => {
  const { getAllByRole } = render(
    <CitizenCrowd
      count={2}
      onSelect={() => undefined}
      selectLabel={(spec, i) => `Remix #${i} ${spec.body.split("/")[1]}`}
      label="Assembly queue"
    />,
  );
  expect(getAllByRole("button")[0]!.getAttribute("aria-label")).toMatch(
    /^Remix #0 Body_/,
  );
});
