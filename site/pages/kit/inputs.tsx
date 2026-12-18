import { useEffect, useRef, useState } from "react";
import {
  Badge,
  Citizen,
  ColorPicker,
  IconButton,
  Kbd,
  NumberField,
  OptionGrid,
  Panel,
  SegmentedControl,
  ShuffleCitizen,
  Slider,
  XYPad,
  citizenOptions,
  citizenParts,
  defaultCitizen,
  partLabel,
  useHistory,
  type CitizenPartName,
  type CitizenPattern,
  type CitizenSpec,
  type XY,
} from "../../../src";
import { CopyUsage } from "../../shared/copy-usage";

// New strings in this tab (one place, ready for DE/EN). Code samples stay English.
const copy = {
  eyebrow: "02 / VALUE CONTROLS",
  title: "Turn the knobs. Undo the damage.",
  badge: "6 inputs · 2 hooks",
  lead: [
    "Every control below is live and drives the citizen. Drags are one undo step each:",
    "undoes,",
    "redoes. Labels double-click back to their default.",
  ],
  fig: "FIG. 42 / Test subject",
  history: "History",
  undo: "Undo",
  redo: "Redo",
  alt: "The test subject, shaped by the controls",
  tilt: "Tilt",
  size: "Size",
  backdrop: "Backdrop",
  offset: "Head offset",
  headX: "Head X",
  headY: "Head Y",
  skin: "Skin",
  outline: "Outline",
  head: "Head",
  plain: "Plain",
  circuit: "Circuit",
  improbable: "Powered by the Infinite Improbability Drive",
  rolled: (n: number) => `${n} rolled`,
  improbableBadge: "Improbable",
  reroll: "Reroll",
  shuffledAlt: "A shuffled citizen",
  shuffleNote:
    "Infinite Improbability Drive, citizen-sized. Each roll is a fresh spec from the official parts.",
  usage: (name: string) => `${name} usage`,
} as const;

type Backdrop = "none" | CitizenPattern;
type Rig = {
  main: string;
  tilt: number;
  size: number;
  offset: XY;
  backdrop: Backdrop;
  head: CitizenPartName;
};
const start: Rig = {
  main: "#75b54b",
  tilt: 0,
  size: 1,
  offset: { x: 0, y: 0 },
  backdrop: "none",
  head: "Head/Head_Cat",
};
const heads = (citizenOptions("Head") as CitizenPartName[])
  .slice(0, 8)
  .map((value) => ({
    value,
    label: partLabel(value),
    thumb: citizenParts[value],
  }));
const backdrops: { value: Backdrop; label: string }[] = [
  { value: "none", label: copy.plain },
  { value: "Assets/Patterns/Pattern0.svg", label: `${copy.circuit} 0` },
  { value: "Assets/Patterns/Pattern1.svg", label: `${copy.circuit} 1` },
  { value: "Assets/Patterns/Pattern2.svg", label: `${copy.circuit} 2` },
];

const specOf = (rig: Rig): CitizenSpec => ({
  ...defaultCitizen,
  head: rig.head,
  main: rig.main,
  pattern: rig.backdrop === "none" ? null : rig.backdrop,
  frame: { rotate: rig.tilt, scale: rig.size },
  transforms: { head: { x: rig.offset.x, y: rig.offset.y } },
});

/** Ctrl/⌘+Z undoes, Ctrl/⌘+Shift+Z or Ctrl+Y redoes; text fields keep their own undo. */
function useUndoKeys(
  ref: React.RefObject<HTMLElement | null>,
  undo: () => void,
  redo: () => void,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onKey = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
      const target = event.target as HTMLElement;
      if (
        target instanceof HTMLInputElement &&
        target.type === "text" &&
        target.getAttribute("role") !== "spinbutton"
      )
        return;
      const key = event.key.toLowerCase();
      if (key === "z" && !event.shiftKey) undo();
      else if ((key === "z" && event.shiftKey) || key === "y") redo();
      else return;
      event.preventDefault();
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, [ref, undo, redo]);
}

const recipes: { name: string; what: string; keys: string; code: string }[] = [
  {
    name: "Slider",
    what: "One number on a native range. Ticks snap while dragging.",
    keys: "Arrows step · Shift/PgUp ×10 · Home/End · Esc restores",
    code: `<Slider label={copy.tilt} min={-180} max={180} unit="°"
  ticks={[-90, 0, 90]} defaultValue={0}
  value={tilt} onChange={setTilt} onChangeEnd={commit} />`,
  },
  {
    name: "NumberField",
    what: "A spinbutton you can type into, step or scrub by dragging its label.",
    keys: "Arrows · Shift ×10 · Alt ÷10 · Enter commits",
    code: `<NumberField label={copy.size} min={0.25} max={3} step={0.01}
  scale={100} unit="%" defaultValue={1}
  value={size} onChange={setSize} />`,
  },
  {
    name: "ColorPicker",
    what: "The 14 official colours first; HSV, hex and eyedropper on request.",
    keys: "Arrows walk the swatches · Custom opens the editor",
    code: `<ColorPicker label={copy.skin} value={hex} onChange={setHex}
  onChangeEnd={commit} contrastWith="#031202" contrastLabel={copy.outline} />`,
  },
  {
    name: "SegmentedControl",
    what: "Two to five exclusive choices as radios; state is filled and underlined.",
    keys: "One tab stop · arrows move and select",
    code: `<SegmentedControl label={copy.backdrop} options={[
  { value: "none", label: "Plain" },
  { value: "Assets/Patterns/Pattern0.svg", label: "Circuit 0" },
]} value={backdrop} onChange={setBackdrop} />`,
  },
  {
    name: "XYPad",
    what: "Two axes at once. Drag, click, or use the X/Y fields underneath.",
    keys: "Arrows move · Shift ×10 · double-click resets",
    code: `<XYPad label={copy.offset} value={xy} onChange={setXy}
  x={{ min: -150, max: 150 }} y={{ min: -150, max: 150 }}
  defaultValue={{ x: 0, y: 0 }} />`,
  },
  {
    name: "OptionGrid",
    what: "Thumbnail tiles as radios, or checkboxes with multiple.",
    keys: "One tab stop · arrows move",
    code: `<OptionGrid label="Head" options={heads.map((value) => ({
  value, label: partLabel(value), thumb: citizenParts[value],
}))} value={head} onChange={setHead} />`,
  },
  {
    name: "useHistory",
    what: "Undo/redo for any value. Live drags replace; onChangeEnd commits one step.",
    keys: "Wire Ctrl+Z / Ctrl+Shift+Z yourself",
    code: `const rig = useHistory(start);
<Slider … onChange={(v) => rig.set({ ...rig.value, tilt: v }, "replace")}
  onChangeEnd={rig.commit} />
<button disabled={!rig.canUndo} onClick={rig.undo}>Undo</button>`,
  },
  {
    name: "ShuffleCitizen",
    what: "A random citizen plus a slot-machine reel. Reduced motion gets a crossfade.",
    keys: "A plain button · result announced politely",
    code: `<ShuffleCitizen size={200} round animate label={copy.reroll}
  onChange={(spec) => save(spec)} alt="A random citizen" />`,
  },
];

export function Inputs() {
  const rig = useHistory<Rig>(start);
  const bench = useRef<HTMLDivElement>(null);
  const [shuffled, setShuffled] = useState(0);
  useUndoKeys(bench, rig.undo, rig.redo);
  const live = <K extends keyof Rig>(key: K) => ({
    onChange: (value: Rig[K]) =>
      rig.set((prev) => ({ ...prev, [key]: value }), "replace"),
    onChangeEnd: () => rig.commit(),
  });
  const pick = <K extends keyof Rig>(key: K) => ({
    onChange: (value: Rig[K]) => rig.set((prev) => ({ ...prev, [key]: value })),
  });
  const value = rig.value;
  return (
    <section aria-labelledby="inputs-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">{copy.eyebrow}</p>
          <h2 id="inputs-title">{copy.title}</h2>
        </div>
        <Badge>{copy.badge}</Badge>
      </div>
      <p className="muted section-lead">
        {copy.lead[0]} <Kbd>Ctrl</Kbd> <Kbd>Z</Kbd> {copy.lead[1]}{" "}
        <Kbd>Ctrl</Kbd> <Kbd>Shift</Kbd> <Kbd>Z</Kbd> {copy.lead[2]}
      </p>
      <div className="input-bench" ref={bench}>
        <Panel className="bench-stage">
          <div className="panel-top">
            <h3>{copy.fig}</h3>
            <div
              className="bench-history"
              role="group"
              aria-label={copy.history}
            >
              <IconButton
                variant="outline"
                icon="undo-2"
                label={copy.undo}
                disabled={!rig.canUndo}
                onClick={rig.undo}
              />
              <IconButton
                variant="outline"
                icon="redo-2"
                label={copy.redo}
                disabled={!rig.canRedo}
                onClick={rig.redo}
              />
            </div>
          </div>
          <Citizen
            className="bench-citizen"
            spec={specOf(value)}
            alt={copy.alt}
            width={320}
            height={320}
          />
          <p className="bench-readout" aria-live="polite">
            <code>
              tilt {value.tilt}° · size {Math.round(value.size * 100)}% · head{" "}
              {value.offset.x},{value.offset.y} · {value.main}
            </code>
          </p>
        </Panel>
        <Panel className="bench-controls">
          <Slider
            label={copy.tilt}
            min={-180}
            max={180}
            unit="°"
            ticks={[-90, 0, 90]}
            defaultValue={0}
            value={value.tilt}
            {...live("tilt")}
          />
          <NumberField
            label={copy.size}
            min={0.25}
            max={3}
            step={0.01}
            scale={100}
            unit="%"
            defaultValue={1}
            value={value.size}
            {...live("size")}
          />
          <SegmentedControl
            label={copy.backdrop}
            options={backdrops}
            defaultValue="none"
            value={value.backdrop}
            {...pick("backdrop")}
          />
          <XYPad
            label={copy.offset}
            x={{ min: -150, max: 150, label: copy.headX }}
            y={{ min: -150, max: 150, label: copy.headY }}
            defaultValue={{ x: 0, y: 0 }}
            value={value.offset}
            {...live("offset")}
          />
        </Panel>
        <Panel className="bench-wide">
          <ColorPicker
            label={copy.skin}
            value={value.main}
            defaultValue="#75b54b"
            contrastWith="#031202"
            contrastLabel={copy.outline}
            {...live("main")}
          />
          <OptionGrid
            label={copy.head}
            options={heads}
            tile={64}
            defaultValue={start.head}
            value={value.head}
            onChange={(head) =>
              rig.set((prev) => ({ ...prev, head: head as CitizenPartName }))
            }
          />
        </Panel>
      </div>

      <div className="recipe-cards">
        <Panel className="recipe-card shuffle-card" title={copy.improbable}>
          <div className="panel-top">
            <h3>ShuffleCitizen</h3>
            <Badge>
              {shuffled ? copy.rolled(shuffled) : copy.improbableBadge}
            </Badge>
          </div>
          <ShuffleCitizen
            size={160}
            round
            label={copy.reroll}
            alt={copy.shuffledAlt}
            onChange={() => setShuffled((n) => n + 1)}
          />
          <p className="muted">{copy.shuffleNote}</p>
        </Panel>
        {recipes.map((recipe) => (
          <article className="recipe-card" key={recipe.name}>
            <h3>
              <code>{recipe.name}</code>
            </h3>
            <p>{recipe.what}</p>
            <p className="muted recipe-keys">{recipe.keys}</p>
            <CopyUsage
              label={copy.usage(recipe.name)}
              code={`import { ${recipe.name} } from "@40c3/react";\n${recipe.code}`}
            />
          </article>
        ))}
      </div>
    </section>
  );
}
