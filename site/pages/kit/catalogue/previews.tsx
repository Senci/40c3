// Small live previews for the catalogue, one per entry. They mount lazily (see
// entry.tsx), stay cheap and use the kit's own components only. Every visible
// string comes from ./copy.ts (`demo`).
import { useRef, useState } from "react";
import {
  Artwork,
  Badge,
  Banner,
  Blinkenlights,
  Button,
  Chaospost,
  ChipGroup,
  CircuitPulse,
  Citizen,
  CitizenCrowd,
  ColorPicker,
  CornerLink,
  FormControl,
  Icon,
  IconButton,
  Kbd,
  Lightbox,
  LocaleProvider,
  LockToggle,
  NumberField,
  OptionGrid,
  Panel,
  Pattern,
  SegmentedControl,
  Slider,
  Sparkles,
  Stepper,
  Swatches,
  Tabs,
  Toggle,
  Toolbar,
  Tooltip,
  TypeLine,
  XYPad,
  ZoomPan,
  artwork,
  citizenOptions,
  defaultCitizen,
  iconNames,
  loopAttrs,
  partLabel,
  ShuffleCitizen,
  useCopy,
  useHistory,
  useLightbox,
  useLocale,
  useLoop,
  useReducedMotion,
  useShuffle,
  type AssetName,
  type BlinkenPattern,
  type CitizenPartName,
  type CitizenSpec,
  type XY,
  type ZoomPanHandle,
} from "../../../../src";
import { useCatalogueCopy } from "./copy";

const useDemo = () => useCatalogueCopy().demo;

/** A one-line code-style readout, e.g. `phase → "idle"`. */
function Readout({ expr, value }: { expr: string; value: string }) {
  return (
    <p className="cat-readout">
      <code>{expr}</code> <span aria-hidden="true">→</span>{" "}
      <code className="cat-readout-value">{value}</code>
    </p>
  );
}

/* ---------- Actions ---------- */
export function ButtonPreview() {
  const d = useDemo();
  return (
    <div className="button-row">
      <Button>
        {d.join}
        <Icon name="arrow-up-right" />
      </Button>
      <Button variant="outline">{d.later}</Button>
      <Button disabled>{d.soldOut}</Button>
    </div>
  );
}
export function IconButtonPreview() {
  const d = useDemo();
  const [paused, setPaused] = useState(false);
  return (
    <div className="button-row">
      <IconButton
        icon={paused ? "play" : "pause"}
        label={paused ? d.play : d.pause}
        onClick={() => setPaused(!paused)}
      />
      <IconButton variant="outline" icon="undo-2" label={d.undo} />
      <IconButton variant="outline" icon="redo-2" label={d.redo} />
      <span className="muted" role="status">
        {paused ? d.feedPaused : d.feedRunning}
      </span>
    </div>
  );
}
export function LockTogglePreview() {
  const d = useDemo();
  const [locked, setLocked] = useState(false);
  return (
    <div className="button-row">
      <LockToggle label={d.lockHead} locked={locked} onChange={setLocked} />
      <LockToggle label={d.lockColours} locked="mixed" onChange={() => {}} />
      <LockToggle label={d.lockSmall} size="sm" locked onChange={() => {}} />
    </div>
  );
}
export function CornerLinkPreview() {
  const d = useDemo();
  return (
    <div className="cat-corner-stage">
      <CornerLink
        href="./#/generator"
        label={d.openGenerator}
        icon="arrow-up-right"
        tag={d.cornerTag}
      />
      <p className="muted">{d.cornerNote}</p>
    </div>
  );
}

/* ---------- Inputs ---------- */
export function FormControlPreview() {
  const d = useDemo();
  const [value, setValue] = useState("citizen 42");
  return (
    <FormControl
      label={d.callSign}
      hint={d.callSignHint}
      error={/\s/.test(value) ? d.callSignError : ""}
      value={value}
      onChange={(event) => setValue(event.target.value)}
    />
  );
}
export function TogglePreview() {
  const d = useDemo();
  const [on, setOn] = useState(true);
  return <Toggle label={d.sparkles} checked={on} onChange={setOn} />;
}
export function SliderPreview() {
  const d = useDemo();
  const [angle, setAngle] = useState(15);
  return (
    <Slider
      label={d.rotation}
      min={-180}
      max={180}
      unit="°"
      ticks={[-90, 0, 90]}
      defaultValue={0}
      value={angle}
      onChange={setAngle}
    />
  );
}
export function NumberFieldPreview() {
  const d = useDemo();
  const [scale, setScale] = useState(1.25);
  return (
    <NumberField
      label={d.scale}
      value={scale}
      onChange={setScale}
      min={0.2}
      max={3}
      step={0.05}
      scale={100}
      unit="%"
      defaultValue={1}
    />
  );
}
export function SegmentedControlPreview() {
  const d = useDemo();
  const [mode, setMode] = useState("solid");
  return (
    <SegmentedControl
      label={d.background}
      value={mode}
      onChange={setMode}
      defaultValue="solid"
      options={[
        { value: "solid", label: d.solid },
        { value: "gradient", label: d.gradient },
        { value: "pattern", label: d.pattern },
      ]}
    />
  );
}
export function ChipGroupPreview() {
  const d = useDemo();
  const [picked, setPicked] = useState<string[]>(["hardware"]);
  const ids = ["hardware", "ethics", "art", "science"] as const;
  return (
    <ChipGroup
      label={d.tracks}
      value={picked}
      onChange={setPicked}
      options={ids.map((value, i) => ({ value, label: d.trackNames[i]! }))}
    />
  );
}
const headNames = (citizenOptions("Head") as CitizenPartName[]).slice(0, 6);
export function StepperPreview() {
  const d = useDemo();
  const locale = useLocale();
  const heads = headNames.map((value) => ({
    value,
    label: partLabel(value, locale),
  }));
  const [head, setHead] = useState<string>(heads[0]!.value);
  return (
    <Stepper label={d.head} options={heads} value={head} onChange={setHead} />
  );
}
export function SwatchesPreview() {
  const d = useDemo();
  const [hex, setHex] = useState("#eb5d9d");
  return <Swatches label={d.outline} value={hex} onChange={setHex} />;
}
export function ColorPickerPreview() {
  const d = useDemo();
  const [hex, setHex] = useState("#75b54b");
  return (
    <ColorPicker
      label={d.mainColour}
      value={hex}
      onChange={setHex}
      defaultValue="#75b54b"
      contrastWith="#031202"
      contrastLabel={d.dark}
    />
  );
}
export function XYPadPreview() {
  const d = useDemo();
  const [pos, setPos] = useState<XY>({ x: 20, y: -10 });
  return (
    <div className="cat-xypad">
      <XYPad
        label={d.position}
        value={pos}
        onChange={setPos}
        x={{ min: -100, max: 100 }}
        y={{ min: -100, max: 100 }}
        defaultValue={{ x: 0, y: 0 }}
        readout={false}
      />
      <Readout expr="value" value={`{ x: ${pos.x}, y: ${pos.y} }`} />
    </div>
  );
}
export function OptionGridPreview() {
  const d = useDemo();
  const [tool, setTool] = useState("terminal");
  const icons = ["terminal", "keyboard", "pipette", "dices"] as const;
  return (
    <OptionGrid
      label={d.tool}
      value={tool}
      onChange={setTool}
      tile={80}
      options={icons.map((name, i) => ({
        value: name,
        label: d.toolNames[i]!,
        thumb: <Icon name={name} />,
      }))}
    />
  );
}

/* ---------- Display ---------- */
export function BadgePreview() {
  const d = useDemo();
  return (
    <div className="button-row">
      <Badge>{d.sample}</Badge>
      <Badge tone="accent">{d.live}</Badge>
    </div>
  );
}
export function PanelPreview() {
  const d = useDemo();
  return (
    <Panel aria-label={d.panelTitle} className="cat-panel-demo">
      <div className="panel-top">
        <strong>{d.panelTitle}</strong>
        <Badge tone="accent">{d.open}</Badge>
      </div>
      <p className="muted">{d.panelBody}</p>
    </Panel>
  );
}
export function IconPreview() {
  return (
    <ul className="cat-icons">
      {iconNames.map((name) => (
        <li key={name}>
          <Icon name={name} />
          <span>{name}</span>
        </li>
      ))}
    </ul>
  );
}
export function KbdPreview() {
  const d = useDemo();
  return (
    <p className="cat-kbd">
      <Kbd>Ctrl</Kbd> + <Kbd>Z</Kbd> <span className="muted">{d.undo}</span>
      <br />
      <Kbd>j</Kbd> / <Kbd>k</Kbd> <span className="muted">{d.nextPrev}</span>
    </p>
  );
}
export function ArtworkPreview() {
  return (
    <div className="cat-art">
      <Artwork asset="Assets/Citizens/bip.svg" alt="bip" />
      <Artwork asset="Assets/Citizens/bep.svg" alt="bep" />
      <Artwork asset="Assets/Icons_Deco/Chaosknoten.svg" alt="" />
    </div>
  );
}
export function BannerPreview() {
  const d = useDemo();
  return <Banner className="cat-banner" alt={d.bannerAlt} />;
}
export function PatternPreview() {
  const d = useDemo();
  return (
    <Pattern asset="Assets/Patterns/Pattern0.svg" className="cat-pattern">
      <strong>{d.patternText}</strong>
    </Pattern>
  );
}

/* ---------- Navigation & overlays ---------- */
export function TabsPreview() {
  const d = useDemo();
  return (
    <div className="cat-tabs">
      <Tabs
        label={d.tabsLabel}
        items={d.tabItems.map(([label, body], i) => ({
          id: String(i),
          label,
          content: <p className="muted">{body}</p>,
        }))}
      />
    </div>
  );
}
export function ToolbarPreview() {
  const d = useDemo();
  const [zoom, setZoom] = useState(100);
  return (
    <div className="cat-toolbar">
      <Toolbar label={d.zoomTools}>
        <IconButton
          variant="outline"
          icon="zoom-out"
          label={d.zoomOut}
          onClick={() => setZoom(Math.max(25, zoom / 2))}
        />
        <IconButton
          variant="outline"
          icon="zoom-in"
          label={d.zoomIn}
          onClick={() => setZoom(Math.min(800, zoom * 2))}
        />
        <IconButton
          variant="outline"
          icon="scan"
          label={d.fit}
          onClick={() => setZoom(100)}
        />
      </Toolbar>
      <Readout expr="zoom" value={`${zoom} %`} />
    </div>
  );
}
export function TooltipPreview() {
  const d = useDemo();
  return (
    <div className="button-row">
      <Tooltip content={d.tooltip}>
        <Button variant="outline">{d.hoverMe}</Button>
      </Tooltip>
      <Tooltip
        content={
          <>
            {d.undo} <Kbd>Ctrl</Kbd>+<Kbd>Z</Kbd>
          </>
        }
        placement="bottom"
      >
        <IconButton variant="outline" icon="undo-2" label={d.undo} />
      </Tooltip>
    </div>
  );
}
const viewerAssets: AssetName[] = [
  "Assets/Citizens/bip.svg",
  "Assets/Citizens/bep.svg",
  "Assets/Citizens/Mona.svg",
];
const viewerItems = viewerAssets.map((asset) => {
  const name = asset.split("/").pop()!.replace(".svg", "");
  return { src: artwork[asset], alt: name, title: name };
});
export function LightboxPreview() {
  const d = useDemo();
  const viewer = useLightbox(viewerItems.length);
  return (
    <>
      <Button variant="outline" {...viewer.trigger(0)}>
        <Icon name="expand" />
        {d.openViewer}
      </Button>
      <Lightbox
        items={viewerItems}
        index={viewer.index}
        onIndexChange={viewer.onIndexChange}
      />
    </>
  );
}
/** Keyboard users drive the viewport through its `ref`, as the a11y note advises. */
export function ZoomPanPreview() {
  const d = useDemo();
  const view = useRef<ZoomPanHandle>(null);
  const [scale, setScale] = useState(1);
  return (
    <div className="cat-zoompan">
      <ZoomPan
        ref={view}
        src={artwork["Assets/Boxes/Box_Blinken.svg"]}
        alt={d.zoomAlt}
        maxScale={6}
        onViewChange={(next) => setScale(next.scale)}
      />
      <div className="cat-toolbar">
        <Toolbar label={d.zoomTools}>
          <IconButton
            variant="outline"
            icon="zoom-out"
            label={d.zoomOut}
            onClick={() => view.current?.zoomBy(1 / 1.5)}
          />
          <IconButton
            variant="outline"
            icon="zoom-in"
            label={d.zoomIn}
            onClick={() => view.current?.zoomBy(1.5)}
          />
          <IconButton
            variant="outline"
            icon="rotate-cw"
            label={d.rotate}
            onClick={() => view.current?.rotateBy(90)}
          />
          <IconButton
            variant="outline"
            icon="scan"
            label={d.fit}
            onClick={() => view.current?.fit()}
          />
        </Toolbar>
        <Readout expr="view.scale" value={scale.toFixed(2)} />
      </div>
    </div>
  );
}

/* ---------- Citizens ---------- */
const pinkCitizen: CitizenSpec = { ...defaultCitizen, main: "#eb5d9d" };
export function CitizenPreview() {
  const d = useDemo();
  return (
    <div className="cat-citizens">
      <Citizen spec={defaultCitizen} alt={d.citizenAlt} />
      <Citizen spec={pinkCitizen} alt={d.citizenPinkAlt} round />
    </div>
  );
}
export function ShuffleCitizenPreview() {
  return <ShuffleCitizen size={150} initial={defaultCitizen} round />;
}
export function CitizenCrowdPreview() {
  const d = useDemo();
  return (
    <div className="cat-crowd">
      <CitizenCrowd count={6} size={64} label={d.crowdLabel} />
    </div>
  );
}

/* ---------- Motion ---------- */
const blinkenPatterns: readonly BlinkenPattern[] = [
  "text",
  "life",
  "heart",
  "twinkle",
];
export function BlinkenlightsPreview() {
  const d = useDemo();
  const [pattern, setPattern] = useState<BlinkenPattern>("heart");
  return (
    <div className="cat-stack">
      <Blinkenlights
        pattern={pattern}
        cols={24}
        rows={9}
        cell={7}
        label={d.blinkenLabel}
      />
      <SegmentedControl
        label={d.pattern}
        size="sm"
        value={pattern}
        onChange={setPattern}
        options={blinkenPatterns.map((value) => ({ value, label: value }))}
      />
    </div>
  );
}
export function CircuitPulsePreview() {
  const d = useDemo();
  return <CircuitPulse height={72} pattern={1} label={d.circuitLabel} />;
}
export function ChaospostPreview() {
  const d = useDemo();
  return <Chaospost from="CCH" to="HH" label={d.chaospostLabel} />;
}
export function TypeLinePreview() {
  const d = useDemo();
  // on a solid terminal strip: the eraser is painted in the page background
  return (
    <div className="cat-terminal">
      <TypeLine lines={d.typeLines} background="var(--c40-bg)" />
    </div>
  );
}
export function SparklesPreview() {
  return <Sparkles height={96} count={12} />;
}

/* ---------- Hooks & i18n ---------- */
export function UseHistoryPreview() {
  const d = useDemo();
  const h = useHistory(3);
  return (
    <div className="cat-stack">
      <div className="button-row">
        <Button variant="outline" onClick={() => h.set((n) => n + 1)}>
          <Icon name="plus" />
          {d.addOne}
        </Button>
        <IconButton
          variant="outline"
          icon="undo-2"
          label={d.undo}
          disabled={!h.canUndo}
          onClick={h.undo}
        />
        <IconButton
          variant="outline"
          icon="redo-2"
          label={d.redo}
          disabled={!h.canRedo}
          onClick={h.redo}
        />
      </div>
      <Readout expr="h.value" value={String(h.value)} />
    </div>
  );
}
export function UseShufflePreview() {
  const d = useDemo();
  const [spec, setSpec] = useState<CitizenSpec>(defaultCitizen);
  const reel = useShuffle(setSpec, { frames: 5 });
  return (
    <div className="cat-shuffle">
      <Citizen
        spec={reel.spec ?? spec}
        alt={d.citizenAlt}
        {...(reel.sources ? { sources: reel.sources } : {})}
      />
      <div className="cat-stack">
        <Button variant="outline" onClick={() => reel.shuffle()}>
          <Icon name="dices" />
          {d.shuffle}
        </Button>
        <Readout expr="reel.phase" value={`"${reel.phase}"`} />
        <span className="c40-visually-hidden" role="status">
          {reel.announcement}
        </span>
      </div>
    </div>
  );
}
const thumbs: AssetName[] = [
  "Assets/Icons_Deco/Icon_Cat.svg",
  "Assets/Icons_Deco/Icon_TV.svg",
  "Assets/Icons_Deco/Icon_USB.svg",
];
const thumbItems = thumbs.map((asset) => {
  const name = asset.split("/").pop()!.replace(".svg", "");
  return { src: artwork[asset], alt: name, title: name };
});
export function UseLightboxPreview() {
  const d = useDemo();
  const viewer = useLightbox(thumbItems.length);
  return (
    <>
      <ul className="cat-thumbs">
        {thumbItems.map((item, i) => (
          <li key={item.src}>
            <button
              {...viewer.trigger(i)}
              className="c40-lightbox-trigger"
              aria-label={d.zoom(item.alt)}
            >
              <img src={item.src} alt="" />
            </button>
          </li>
        ))}
      </ul>
      <Lightbox
        items={thumbItems}
        index={viewer.index}
        onIndexChange={viewer.onIndexChange}
      />
    </>
  );
}
export function UseLoopPreview() {
  const d = useDemo();
  const ref = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const state = useLoop(ref, paused);
  return (
    <div className="cat-stack">
      <div ref={ref} className="cat-loop" {...loopAttrs(state, d.loopLabel)} />
      <Toggle label={d.pausedLabel} checked={paused} onChange={setPaused} />
      <Readout
        expr="state"
        value={`{ playing: ${state.playing}, reduced: ${state.reduced} }`}
      />
    </div>
  );
}
export function UseReducedMotionPreview() {
  return (
    <Readout expr="useReducedMotion()" value={String(useReducedMotion())} />
  );
}
function ShuffleWord() {
  return <code className="cat-readout-value">{useCopy("shuffle").label}</code>;
}
export function LocaleProviderPreview() {
  return (
    <ul className="cat-locales">
      <li>
        <code>{'<LocaleProvider locale="en">'}</code>
        <LocaleProvider locale="en">
          <ShuffleWord />
        </LocaleProvider>
      </li>
      <li>
        <code>{'<LocaleProvider locale="de">'}</code>
        <LocaleProvider locale="de">
          <ShuffleWord />
        </LocaleProvider>
      </li>
    </ul>
  );
}
export function UseCopyPreview() {
  const t = useCopy("lightbox");
  return <Readout expr='useCopy("lightbox").close' value={`"${t.close}"`} />;
}
export function UseLocalePreview() {
  return <Readout expr="useLocale()" value={`"${useLocale()}"`} />;
}
