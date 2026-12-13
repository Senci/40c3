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
