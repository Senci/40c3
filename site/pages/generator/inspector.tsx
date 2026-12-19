// The inspector: controls for the item selected in the layer rail.
import type { CSSProperties, ReactNode } from "react";
import {
  Button,
  ColorPicker,
  IconButton,
  LockToggle,
  NO_COLOR,
  OptionGrid,
  SegmentedControl,
  Slider,
  Tabs,
  Toggle,
  Tooltip,
  XYPad,
  citizenColorRoles,
  citizenColorRolesOf,
  citizenOptions,
  citizenPatterns,
  citizenTintTarget,
  isIdentity,
  partLabel,
  transformLimits,
  type CitizenColorRole,
  type CitizenLayer,
  type CitizenPartName,
  type CitizenPattern,
  type CitizenSpec,
  type LayerTransform,
} from "../../../src";
import { useLang, useMessages } from "../../i18n";
import { generatorCopy } from "./copy";
import {
  NONE,
  OFFICIAL,
  backgroundMode,
  changed,
  decoTarget,
  itemLabel,
  layerInfo,
  lockName,
  rollable,
  rowKeys,
  summary,
  withFrame,
  withTint,
  withPartColor,
  recoloured,
  pruneDecoTransforms,
  withDecoTransform,
  withTransform,
  type BackgroundMode,
  type ItemId,
  type LockKey,
} from "./model";
import { usePartTexts, useThumbs } from "./thumbs";

/** The inspector strings in the current site language. */
const useT = () => useMessages(generatorCopy).inspector;

/** How the inspector edits the spec. */
export type Edit = {
  spec: CitizenSpec;
  /** A discrete change: one undo step. */
  push: (fn: (s: CitizenSpec) => CitizenSpec) => void;
  /** A live change (drag frame, key step): merged until `end()`. */
  live: (fn: (s: CitizenSpec) => CitizenSpec) => void;
  /** End of a continuous change: commit it as one undo step. */
  end: () => void;
  locks: ReadonlySet<LockKey>;
  setLock: (key: LockKey, locked: boolean) => void;
};

const pct = (v: number) => `${Math.round(v * 100)}%`;
const deg = (v: number) => `${Math.round(v)}°`;
const lim = transformLimits;
const ARROWS = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖", "↑"];

/** CSS for the thumbnail backdrop: the citizen's own background, or a checkerboard. */
export function backdrop(spec: CitizenSpec): CSSProperties {
  if (!spec.background) return {};
  return {
    background: spec.backgroundTo
      ? `linear-gradient(${spec.backgroundAngle ?? 180}deg, ${spec.background}, ${spec.backgroundTo})`
      : spec.background,
  };
}

function Thumb({
  src,
  style,
}: {
  src: string | undefined;
  style: CSSProperties;
}) {
  return (
    <span className="gen-thumb" style={style}>
      {src && <img src={src} alt="" draggable={false} />}
    </span>
  );
}
const noneThumb = <span className="gen-thumb gen-thumb--none" />;

function Note({ children }: { children: ReactNode }) {
  return <p className="gen-note">{children}</p>;
}

/** The lock for one option group, with its name: sits at the top of each group. */
export function LockLine({ edit, k }: { edit: Edit; k: LockKey }) {
  const copy = useMessages(generatorCopy);
  const locked = edit.locks.has(k);
  return (
    <div className="gen-lockline" data-locked={locked ? "" : undefined}>
      <LockToggle
        size="sm"
        locked={locked}
        label={copy.locks.lock(lockName(k))}
        onChange={(on) => edit.setLock(k, on)}
        placement="left"
      />
      <span aria-hidden="true">{lockName(k)}</span>
    </div>
  );
}

function PartPicker({ edit, layer }: { edit: Edit; layer: CitizenLayer }) {
  const lang = useLang();
  const t = useT();
  const { spec, push } = edit;
  const info = layerInfo(layer);
  const folder = info?.folder ?? "";
  // natural order, so "Eyes 10" follows "Eyes 9" instead of "Eyes 1"
  const names = folder
    ? (citizenOptions(folder) as CitizenPartName[]).sort((a, b) =>
        a.localeCompare(b, "en", { numeric: true }),
      )
    : [];
  const thumbs = useThumbs(
    names,
    {
      "#75b54b": spec.partColors?.[layer]?.main ?? spec.main ?? OFFICIAL.main,
      "#dfeed5":
        spec.partColors?.[layer]?.accent ?? spec.accent ?? OFFICIAL.accent,
      "#031202":
        spec.partColors?.[layer]?.outline ?? spec.outline ?? OFFICIAL.outline,
    },
    undefined,
    spec.tint?.[layer] ? { layer, color: spec.tint[layer] } : undefined,
  );
  const bg = backdrop(spec);
  const options = names.map((value) => ({
    value,
    label: partLabel(value, lang),
    thumb: <Thumb src={thumbs[value]} style={bg} />,
  }));
  if (layer === "laptop")
    return (
      <div className="gen-stack">
        <LockLine edit={edit} k="scene.laptop" />
        <Toggle
          label={t.laptop}
          checked={!!spec.laptop}
          onChange={(on) =>
            push((s) => ({ ...s, laptop: on ? OFFICIAL.outline : null }))
          }
        />
        <Note>{t.laptopNote}</Note>
      </div>
    );
  if (layer === "sparkles")
    return (
      <div className="gen-stack">
        <LockLine edit={edit} k="scene.sparkles" />
        <Toggle
          label={t.sparkles}
          checked={!!spec.sparkles}
          onChange={(on) => push((s) => ({ ...s, sparkles: on }))}
        />
        <Note>{t.sparklesNote}</Note>
      </div>
    );
  const label = t.parts(info?.label ?? layer);
  const lockKey = `part.${layer}` as LockKey;
  if (info?.multiple) {
    const key = layer as "decoHead" | "decoBody";
    const value = spec[key] ?? [];
    return (
      <div className="gen-stack">
        <LockLine edit={edit} k={lockKey} />
        <OptionGrid
          multiple
          label={label}
          hideLabel
          options={options}
          value={value}
          onChange={(v) =>
            push((s) =>
              pruneDecoTransforms({ ...s, [key]: v as CitizenPartName[] }),
            )
          }
        />
        <Note>
          {value.length === 0 ? t.decoEmpty : t.decoSome(value.length)}
        </Note>
      </div>
    );
  }
  const slot = layer as
    "body" | "head" | "eyes" | "nose" | "mouth" | "hair" | "hat";
  return (
    <div className="gen-stack">
      <LockLine edit={edit} k={lockKey} />
      <OptionGrid
        label={label}
        hideLabel
        options={
          info?.optional
            ? [
                { value: NONE, label: t.noneOption, thumb: noneThumb },
                ...options,
              ]
            : options
        }
        value={spec[slot] ?? NONE}
        onChange={(v) =>
          push((s) => ({
            ...s,
            [slot]: v === NONE ? null : (v as CitizenPartName),
          }))
        }
      />
    </div>
  );
}

function TintPicker({ edit, layer }: { edit: Edit; layer: CitizenLayer }) {
  const t = useT();
  const { spec, live, end, push } = edit;
  const name = itemLabel(layer);
  return (
    <div className="gen-stack">
      {layer === "laptop" &&
        (spec.laptop ? (
          <ColorPicker
            label={t.lid}
            value={spec.laptop}
            defaultValue={OFFICIAL.outline}
            onChange={(hex) => live((s) => ({ ...s, laptop: hex }))}
            onChangeEnd={end}
          />
        ) : (
          <div className="gen-empty">
            <p>{t.laptopOff}</p>
            <Button
              variant="outline"
              onClick={() => push((s) => ({ ...s, laptop: OFFICIAL.outline }))}
            >
              {t.switchOn}
            </Button>
          </div>
        ))}
      <LockLine edit={edit} k={`tint.${layer}`} />
      <ColorPicker
        label={layer === "laptop" ? t.edgeTint : t.tint(name)}
        value={spec.tint?.[layer] ?? NO_COLOR}
        defaultValue={NO_COLOR}
        allowNone={layer === "sparkles" ? t.sparklesDefault : t.useGlobal}
        contrastWith={spec.outline ?? OFFICIAL.outline}
        contrastLabel={t.outline}
        onChange={(hex) =>
          live((s) => withTint(s, layer, hex === NO_COLOR ? null : hex))
        }
        onChangeEnd={end}
      />
      <Note>{layer === "sparkles" ? t.sparklesTintNote : t.tintNote}</Note>
      {layer !== "laptop" && layer !== "sparkles" && (
        <PartColours edit={edit} layer={layer} />
      )}
    </div>
  );
}

const ROLE_ORDER: readonly CitizenColorRole[] = ["main", "accent", "outline"];

/** Names of the layer's picked parts (one slot part, or every decoration). */
function partsOf(spec: CitizenSpec, layer: CitizenLayer): string[] {
  const v = (spec as Record<string, unknown>)[layer];
  if (Array.isArray(v)) return v as string[];
  return typeof v === "string" ? [v] : [];
}

/**
 * Fine-grained colours, collapsed: one picker per official colour role the
 * picked part uses, except the role the main tint picker already covers.
 */
function PartColours({ edit, layer }: { edit: Edit; layer: CitizenLayer }) {
  const t = useT();
  const { spec, live, end } = edit;
  const parts = partsOf(spec, layer);
  const texts = usePartTexts(parts);
  const loaded = parts.map((p) => texts[p]).filter((x): x is string => !!x);
  const used = new Set(loaded.flatMap((svg) => citizenColorRolesOf(svg)));
  const targets = loaded.map((svg) => {
    const hex = citizenTintTarget(svg, layer);
    return ROLE_ORDER.find((r) => citizenColorRoles[r] === hex) ?? null;
  });
  const roles = ROLE_ORDER.filter(
    (r) =>
      used.has(r) && !(targets.length > 0 && targets.every((x) => x === r)),
  );
  const own = spec.partColors?.[layer] ?? {};
  const set = Object.keys(own).length;
  if (roles.length === 0) return null;
  const name = itemLabel(layer);
  const global: Record<CitizenColorRole, string> = {
    main: spec.main ?? OFFICIAL.main,
    accent: spec.accent ?? OFFICIAL.accent,
    outline: spec.outline ?? OFFICIAL.outline,
  };
  return (
    <details className="gen-more" open={set > 0 || undefined}>
      <summary>{t.moreColours(roles.length, set)}</summary>
      <div className="gen-stack">
        {roles.map((role) => (
          <ColorPicker
            key={role}
            label={t.partColour(name, t.roleNames[role])}
            value={own[role] ?? NO_COLOR}
            defaultValue={NO_COLOR}
            allowNone={t.roleGlobal(global[role])}
            {...(role === "outline"
              ? {}
              : {
                  contrastWith: own.outline ?? global.outline,
                  contrastLabel: t.outline,
                })}
            onChange={(hex) =>
              live((s) =>
                withPartColor(s, layer, role, hex === NO_COLOR ? null : hex),
              )
            }
            onChangeEnd={end}
          />
        ))}
        <Note>{t.partColoursNote}</Note>
      </div>
    </details>
  );
}

function Placement({
  name,
  value,
  edit,
  apply,
  resetLabel,
  lockKey,
  chooser,
}: {
  name: string;
  value: LayerTransform | undefined;
  edit: Edit;
  apply: (s: CitizenSpec, patch: LayerTransform | null) => CitizenSpec;
  resetLabel: string;
  lockKey: LockKey;
  /** Shown under the lock: picks what the controls below edit. */
  chooser?: ReactNode;
}) {
  const t = useT();
  const { live, end, push } = edit;
  const v = value ?? {};
  return (
    <div className="gen-stack gen-place">
      <LockLine edit={edit} k={lockKey} />
      {chooser}
      <XYPad
        label={t.position(name)}
        value={{ x: v.x ?? 0, y: v.y ?? 0 }}
        defaultValue={{ x: 0, y: 0 }}
        x={{ ...lim.x }}
        y={{ ...lim.y }}
        format={(n, axis) => `${axis} ${Math.round(n)}`}
        onChange={(xy) => live((s) => apply(s, xy))}
        onChangeEnd={end}
        className="gen-xy"
      />
      <Slider
        label={t.scale}
        min={lim.scale.min}
        max={lim.scale.max}
        step={0.01}
        largeStep={0.1}
        value={v.scale ?? 1}
        defaultValue={1}
        ticks={[0.5, 1, 2]}
        snap={0.03}
        format={pct}
        onChange={(scale) => live((s) => apply(s, { scale }))}
        onChangeEnd={end}
      />
      <Slider
        label={t.rotate}
        min={lim.rotate.min}
        max={lim.rotate.max}
        step={1}
        largeStep={15}
        value={v.rotate ?? 0}
        defaultValue={0}
        ticks={[-90, 0, 90]}
        format={deg}
        onChange={(rotate) => live((s) => apply(s, { rotate }))}
        onChangeEnd={end}
      />
      <Toggle
        label={t.mirror}
        checked={!!v.flip}
        onChange={(flip) => push((s) => apply(s, { flip }))}
      />
      <div className="button-row">
        <Button
          variant="outline"
          disabled={isIdentity(value)}
          onClick={() => push((s) => apply(s, null))}
        >
          {resetLabel}
        </Button>
      </div>
    </div>
  );
}

const ALL = "all";
/** Which decoration the Place tab edits: "All" (the slot transform) or one item. */
function DecoChooser({
  edit,
  layer,
  value,
  onChange,
}: {
  edit: Edit;
  layer: "decoHead" | "decoBody";
  value: CitizenPartName | null;
  onChange: (name: CitizenPartName | null) => void;
}) {
  const lang = useLang();
  const t = useT();
  const { spec } = edit;
  const list = spec[layer] ?? [];
  const thumbs = useThumbs(
    list,
    {
      "#75b54b": spec.partColors?.[layer]?.main ?? spec.main ?? OFFICIAL.main,
      "#dfeed5":
        spec.partColors?.[layer]?.accent ?? spec.accent ?? OFFICIAL.accent,
      "#031202":
        spec.partColors?.[layer]?.outline ?? spec.outline ?? OFFICIAL.outline,
    },
    undefined,
    spec.tint?.[layer] ? { layer, color: spec.tint[layer] } : undefined,
  );
  const bg = backdrop(spec);
  return (
    <OptionGrid
      label={t.decoItems(itemLabel(layer))}
      layout="row"
      tile={56}
      className="gen-deco-items"
      value={value ?? ALL}
      options={[
        {
          value: ALL,
          label: t.decoAll,
          thumb: (
            <span className="gen-thumb gen-thumb--all" style={bg}>
              {list
                .slice(0, 4)
                .map(
                  (n) => thumbs[n] && <img key={n} src={thumbs[n]} alt="" />,
                )}
            </span>
          ),
        },
        ...list.map((n) => ({
          value: n,
          label: partLabel(n, lang),
          thumb: <Thumb src={thumbs[n]} style={bg} />,
        })),
      ]}
      onChange={(v) => onChange(v === ALL ? null : (v as CitizenPartName))}
    />
  );
}

function Colours({ edit, onPreset }: { edit: Edit; onPreset: () => void }) {
  const t = useT();
  const { spec, live, end, push } = edit;
  const tints = recoloured(spec);
  const outline = spec.outline ?? OFFICIAL.outline;
  return (
    <div className="gen-stack">
      <LockLine edit={edit} k="color.main" />
      <ColorPicker
        label={t.skin}
        value={spec.main ?? OFFICIAL.main}
        defaultValue={OFFICIAL.main}
        contrastWith={outline}
        contrastLabel={t.outline}
        onChange={(main) => live((s) => ({ ...s, main }))}
        onChangeEnd={end}
      />
      <LockLine edit={edit} k="color.accent" />
      <ColorPicker
        label={t.accent}
        value={spec.accent ?? OFFICIAL.accent}
        defaultValue={OFFICIAL.accent}
        onChange={(accent) => live((s) => ({ ...s, accent }))}
        onChangeEnd={end}
      />
      <LockLine edit={edit} k="color.outline" />
      <ColorPicker
        label={t.outlineColour}
        value={outline}
        defaultValue={OFFICIAL.outline}
        onChange={(o) => live((s) => ({ ...s, outline: o }))}
        onChangeEnd={end}
      />
      <Note>{t.coloursNote}</Note>
      <div className="button-row">
        <Button
          variant="outline"
          disabled={tints === 0}
          onClick={() =>
            push((s) => {
              const next = { ...s };
              delete next.tint;
              delete next.partColors;
              return next;
            })
          }
        >
          {t.clearTints(tints)}
        </Button>
        <Tooltip content={t.presetTip}>
          <button type="button" className="gen-quiet" onClick={onPreset}>
            {t.preset}
          </button>
        </Tooltip>
      </div>
    </div>
  );
}

function Background({ edit }: { edit: Edit }) {
  const t = useT();
  const { spec, live, end, push } = edit;
  const mode = backgroundMode(spec);
  const choose = (m: BackgroundMode) =>
    push((s) => {
      if (m === "none") return { ...s, background: null, backgroundTo: null };
      const background = s.background ?? "#b78fbf";
      if (m === "solid") return { ...s, background, backgroundTo: null };
      return {
        ...s,
        background,
        backgroundTo:
          s.backgroundTo ?? (background === "#13aea3" ? "#999fcd" : "#13aea3"),
      };
    });
  return (
    <div className="gen-stack">
      <LockLine edit={edit} k="scene.background" />
      <SegmentedControl
        label={t.background}
        value={mode}
        options={[
          { value: "none", label: t.bgNone },
          { value: "solid", label: t.bgSolid },
          { value: "gradient", label: t.bgGradient },
        ]}
        onChange={choose}
      />
      {mode === "none" && <Note>{t.bgNoneNote}</Note>}
      {mode !== "none" && (
        <ColorPicker
          label={mode === "gradient" ? t.from : t.fill}
          value={spec.background ?? "#b78fbf"}
          onChange={(hex) => live((s) => ({ ...s, background: hex }))}
          onChangeEnd={end}
        />
      )}
      {mode === "gradient" && (
        <>
          <ColorPicker
            label={t.to}
            value={spec.backgroundTo ?? "#13aea3"}
            onChange={(hex) => live((s) => ({ ...s, backgroundTo: hex }))}
            onChangeEnd={end}
          />
          <Slider
            label={t.angle}
            min={0}
            max={360}
            step={1}
            largeStep={45}
            value={spec.backgroundAngle ?? 180}
            defaultValue={180}
            ticks={[0, 45, 90, 135, 180, 225, 270, 315, 360]}
            format={(v) => `${v}° ${ARROWS[Math.round(v / 45)] ?? ""}`}
            onChange={(v) => live((s) => ({ ...s, backgroundAngle: v }))}
            onChangeEnd={end}
          />
        </>
      )}
    </div>
  );
}

function Pattern({ edit }: { edit: Edit }) {
  const t = useT();
  const { spec, live, end, push } = edit;
  const colour = spec.patternColor ?? spec.main ?? OFFICIAL.main;
  const thumbs = useThumbs(citizenPatterns, {}, colour);
  const bg = backdrop(spec);
  return (
    <div className="gen-stack">
      <LockLine edit={edit} k="scene.pattern" />
      <OptionGrid
        label={t.pattern}
        hideLabel
        value={spec.pattern ?? NONE}
        options={[
          { value: NONE, label: t.noneOption, thumb: noneThumb },
          ...citizenPatterns.map((value, i) => ({
            value,
            label: t.circuit(i),
            thumb: <Thumb src={thumbs[value]} style={bg} />,
          })),
        ]}
        onChange={(v) =>
          push((s) => ({
            ...s,
            pattern: v === NONE ? null : (v as CitizenPattern),
          }))
        }
      />
      {spec.pattern ? (
        <>
          <ColorPicker
            label={t.lines}
            value={spec.patternColor ?? NO_COLOR}
            defaultValue={NO_COLOR}
            allowNone={t.sameAsSkin}
            onChange={(hex) =>
              live((s) => {
                const next = { ...s };
                if (hex === NO_COLOR) delete next.patternColor;
                else next.patternColor = hex;
                return next;
              })
            }
            onChangeEnd={end}
          />
          <Tooltip content={t.opacityTip}>
            <Slider
              label={t.opacity}
              min={0}
              max={1}
              step={0.01}
              largeStep={0.1}
              value={spec.patternOpacity ?? 0.35}
              defaultValue={0.35}
              format={pct}
              onChange={(v) => live((s) => ({ ...s, patternOpacity: v }))}
              onChangeEnd={end}
            />
          </Tooltip>
          <Slider
            label={t.tile}
            min={0.25}
            max={3}
            step={0.01}
            largeStep={0.25}
            value={spec.patternScale ?? 1}
            defaultValue={1}
            ticks={[1]}
            format={pct}
            onChange={(v) => live((s) => ({ ...s, patternScale: v }))}
            onChangeEnd={end}
          />
          <Slider
            label={t.patternRotate}
            min={-180}
            max={180}
            step={1}
            largeStep={15}
            value={spec.patternRotate ?? 0}
            defaultValue={0}
            ticks={[-90, 0, 90]}
            format={deg}
            onChange={(v) => live((s) => ({ ...s, patternRotate: v }))}
            onChangeEnd={end}
          />
        </>
      ) : (
        <Note>{t.noPattern}</Note>
      )}
    </div>
  );
}

export type InspectorProps = {
  item: ItemId;
  edit: Edit;
  /** The decoration chosen in the Place tab (`null` = all of the slot). */
  decoItem?: CitizenPartName | null;
  onDecoItem?: (name: CitizenPartName | null) => void;
  onRoll: () => void;
  onPreset: () => void;
  headingId: string;
  /** The Layers tab (paint order); shared by every layer's inspector. */
  layers?: ReactNode;
};

export function Inspector({
  item,
  edit,
  decoItem,
  onDecoItem,
  onRoll,
  onPreset,
  headingId,
  layers,
}: InspectorProps) {
  const lang = useLang();
  const t = useT();
  const copy = useMessages(generatorCopy);
  const { spec, locks } = edit;
  const label = itemLabel(item);
  const info = layerInfo(item);
  const lockedHere = rowKeys(item).filter((k) => locks.has(k)).length;
  const canRoll = rollable(item, locks).length > 0;
  let body: ReactNode;
  if (item === "colours") body = <Colours edit={edit} onPreset={onPreset} />;
  else if (item === "scene")
    body = (
      <Tabs
        label={t.sceneTabs}
        items={[
          {
            id: "frame",
            label: t.frame,
            content: (
              <div className="gen-stack">
                <Note>{t.frameNote}</Note>
                <Placement
                  name={t.citizen}
                  value={spec.frame}
                  edit={edit}
                  apply={withFrame}
                  resetLabel={t.fit}
                  lockKey="scene.frame"
                />
              </div>
            ),
          },
          {
            id: "background",
            label: t.background,
            content: <Background edit={edit} />,
          },
          { id: "pattern", label: t.pattern, content: <Pattern edit={edit} /> },
        ]}
      />
    );
  else if (info) {
    const layer = info.id;
    const deco = layer === "decoHead" || layer === "decoBody" ? layer : null;
    const one = decoTarget(spec, layer, decoItem);
    const absent =
      (layer === "laptop" && !spec.laptop) ||
      (layer === "sparkles" && !spec.sparkles) ||
      summary(spec, layer) === copy.summary.none;
    body = (
      <Tabs
        label={t.tabs(label)}
        items={[
          {
            id: "part",
            label: layer === "laptop" || layer === "sparkles" ? t.show : t.part,
            content: <PartPicker edit={edit} layer={layer} />,
          },
          {
            id: "colour",
            label: t.colour,
            content: <TintPicker edit={edit} layer={layer} />,
          },
          {
            id: "place",
            label: t.place,
            content: (
              <div className="gen-stack">
                {absent && <Note>{t.absent(label)}</Note>}
                <Placement
                  name={one ? partLabel(one, lang) : label}
                  value={
                    one ? spec.decoTransforms?.[one] : spec.transforms?.[layer]
                  }
                  edit={edit}
                  apply={(s, patch) =>
                    one
                      ? withDecoTransform(s, one, patch)
                      : withTransform(s, layer, patch)
                  }
                  resetLabel={t.resetPlacement}
                  lockKey={`place.${layer}`}
                  chooser={
                    deco &&
                    (spec[deco] ?? []).length > 1 && (
                      <>
                        <DecoChooser
                          edit={edit}
                          layer={deco}
                          value={one}
                          onChange={(n) => onDecoItem?.(n)}
                        />
                        <Note>{t.decoAllNote}</Note>
                      </>
                    )
                  }
                />
                {deco === "decoBody" && !absent && <Note>{t.decoAuto}</Note>}
              </div>
            ),
          },
          ...(layers
            ? [{ id: "layers", label: copy.layers.tab, content: layers }]
            : []),
        ]}
      />
    );
  }
  return (
    <section className="gen-inspector" aria-labelledby={headingId}>
      <div className="gen-inspector-head">
        <h2 id={headingId} tabIndex={-1}>
          {label}
        </h2>
        <span className="gen-inspector-sub">
          {summary(spec, item)}
          {changed(spec, item) && (
            <span className="gen-dot" aria-hidden="true" />
          )}
          {lockedHere > 0 && (
            <span className="gen-locked">
              {lockedHere} {t.lockedBadge}
            </span>
          )}
        </span>
        <Tooltip
          content={canRoll ? t.rollTip : t.rollAllLocked}
          placement="left"
        >
          <IconButton
            variant="outline"
            icon="dices"
            label={t.roll(label)}
            className="gen-roll-one"
            disabled={!canRoll}
            onClick={onRoll}
          />
        </Tooltip>
      </div>
      {body}
    </section>
  );
}
