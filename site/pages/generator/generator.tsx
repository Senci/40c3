import {
  memo,
  useDeferredValue,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  Badge,
  Button,
  Citizen,
  Icon,
  Kbd,
  LockToggle,
  Panel,
  Tooltip,
  citizenItemLayer,
  citizenPaintOrder,
  citizenSources,
  defaultCitizen,
  loadCitizenSources,
  partLabel,
  shuffleCitizen,
  useHistory,
  useShuffle,
  type CitizenItemKey,
  type CitizenPartName,
  type CitizenSpec,
  type IconName,
} from "../../../src";
import { replaceUrl } from "../../router";
import { PageTitle } from "../../shell/page-title";
import { useLang, useMessages } from "../../i18n";
import { generatorCopy } from "./copy";
import type { ExportFormat } from "./export";
import { Inspector, type Edit } from "./inspector";
import { LayersPanel, itemKeyLabel } from "./layers";
import {
  activeItem,
  allLockKeys,
  applyLocks,
  changed,
  decoTarget,
  describeChange,
  hasAnswer,
  itemOfKey,
  items,
  itemLabel,
  keepOrder,
  lockName,
  moveItem,
  mutate,
  rollRow,
  rowKeys,
  summary,
  withOrder,
  type ItemId,
  type LockKey,
  type OrderMove,
} from "./model";
import { Roster } from "./roster";
import { rosterCode } from "./roster-store";
import { locksFromUrl, specFromUrl, urlWithSpec } from "./spec-url";
import { DragSurface } from "./stage";
import "./generator.css";

const kb = (bytes: number) => `${Math.max(1, Math.round(bytes / 1024))} KB`;

// Survives a trip to another tab and back within this visit; a fresh load
// without `?c=` starts from a brand-new random citizen.
let remembered: { spec: CitizenSpec; locks: Set<LockKey> } | null = null;

const reducedMotion = () =>
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const isTextField = (el: EventTarget | null) =>
  el instanceof HTMLElement &&
  (el.isContentEditable ||
    el.tagName === "TEXTAREA" ||
    (el.tagName === "INPUT" &&
      /^(text|search|email|url|tel|password|number)$/i.test(
        (el as HTMLInputElement).type,
      )));

// Narrow layout: the 96/40 px avatar checks move from the stage to "Take it home".
const NARROW = "(max-width: 760px)";
const subscribeNarrow = (fn: () => void) => {
  const mq = window.matchMedia?.(NARROW);
  mq?.addEventListener("change", fn);
  return () => mq?.removeEventListener("change", fn);
};
const isNarrow = () => !!window.matchMedia?.(NARROW).matches;

const Preview = memo(Citizen);

type Status =
  | { kind: "text"; text: string }
  | { kind: "undo" | "redo"; before: CitizenSpec };

/** One roll in eight announces its improbability. */
const improbable = () => Math.random() < 1 / 8;
/** "2^276,709": a big, dry, deterministic-under-seed improbability. */
const improbability = (random: () => number, locale: string) =>
  Math.floor(100000 + random() * 900000).toLocaleString(locale);

function Tool({
  icon,
  label,
  tip,
  pressed,
  primary,
  busy,
  disabled,
  onClick,
  className = "",
}: {
  icon: IconName;
  label: string;
  tip: ReactNode;
  pressed?: boolean;
  primary?: boolean;
  busy?: boolean;
  disabled?: boolean;
  onClick: () => void;
  className?: string;
}) {
  return (
    <Tooltip content={tip} placement="bottom">
      <Button
        variant={primary ? "primary" : "outline"}
        className={`gen-tool ${className}`}
        aria-pressed={pressed}
        aria-busy={busy || undefined}
        disabled={disabled}
        onClick={onClick}
      >
        <span className="gen-tool-icon" aria-hidden="true">
          <Icon name={icon} />
        </span>
        <span className="gen-tool-text">{label}</span>
      </Button>
    </Tooltip>
  );
}

export default function GeneratorPage() {
  const copy = useMessages(generatorCopy);
  const lang = useLang();
  const s = copy.stage;
  const history = useHistory<CitizenSpec>(
    () => specFromUrl() ?? remembered?.spec ?? shuffleCitizen(),
  );
  const spec = history.value;
  const [locks, setLocks] = useState<Set<LockKey>>(() =>
    specFromUrl() ? locksFromUrl() : new Set(remembered?.locks),
  );
  const [selected, setSelected] = useState<ItemId>("head");
  // the decoration each deco row's Place tab (and Move drag) edits; stale picks
  // fall back to "all" at render time via decoTarget
  const [decoPick, setDecoPick] = useState<
    Partial<Record<ItemId, CitizenPartName | null>>
  >({});
  const [animate, setAnimate] = useState(true);
  const [round, setRound] = useState(true);
  const [move, setMove] = useState(
    () => !window.matchMedia?.("(pointer: coarse)").matches,
  );
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState<ExportFormat | null>(null);
  const [exportStatus, setExportStatus] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "text", text: "" });
  const [answered, setAnswered] = useState(false);
  const narrow = useSyncExternalStore(subscribeNarrow, isNarrow, () => false);
  const headingId = useId();
  const liveRun = useRef(false);
  // What the running reel will say once it lands (dice or Mutate).
  const reelNote = useRef("");
  const [reelKind, setReelKind] = useState<"dice" | "mutate" | null>(null);

  const say = (text: string) => setStatus({ kind: "text", text });
  const touched = (next: CitizenSpec) => {
    setStatus((st) => (st.kind === "text" ? st : { kind: "text", text: "" }));
    if (!answered && hasAnswer(next)) {
      setAnswered(true);
      say(copy.status.answer);
    }
  };
  // A user edit stops a running reel, so it can't land over the newer citizen.
  const commit = (fn: (x: CitizenSpec) => CitizenSpec) => {
    touched(fn(spec));
    history.set(fn);
  };
  const push = (fn: (x: CitizenSpec) => CitizenSpec) => {
    reel.cancel();
    commit(fn);
  };
  const live = (fn: (x: CitizenSpec) => CitizenSpec) => {
    reel.cancel();
    liveRun.current = true;
    touched(fn(spec));
    history.set(fn, "replace");
  };
  const end = () => {
    liveRun.current = false;
    history.commit();
  };
  const setLock = (key: LockKey, on: boolean) =>
    setLocks((prev) => {
      const next = new Set(prev);
      if (on) next.add(key);
      else next.delete(key);
      return next;
    });
  const setLockMany = (keys: readonly LockKey[], on: boolean) =>
    setLocks((prev) => {
      const next = new Set(prev);
      for (const k of keys) {
        if (on) next.add(k);
        else next.delete(k);
      }
      return next;
    });
  const edit: Edit = { spec, push, live, end, locks, setLock };

  // Dice and Mutate share the kit's reel on the big preview. Its transform keeps
  // every lock in every frame, so the reel shows only what can actually change.
  const reel = useShuffle((landed) => {
    commit(() => landed);
    say(reelNote.current);
  });
  const rolling = reel.phase === "loading" || reel.phase === "spin";
  const mutating = rolling && reelKind === "mutate";
  const dicing = rolling && reelKind !== "mutate";

  const roll = () => {
    if (locks.size >= allLockKeys.length) return say(copy.status.allLocked);
    reelNote.current = improbable()
      ? copy.status.improbability(improbability(Math.random, copy.locale))
      : locks.size
        ? copy.status.rolledLocked(locks.size)
        : copy.status.rolled;
    setReelKind("dice");
    // the stacking is not a dice roll: new items slot in at their default spots
    reel.shuffle({
      transform: (rolled) => applyLocks(keepOrder(rolled, spec), spec, locks),
    });
  };
  const doMutate = () => {
    const m = mutate(spec, locks);
    if (m.changed.length === 0) return say(copy.status.noMutation);
    const note = copy.status.mutated(m.changed.map(lockName).join(", "));
    if (reducedMotion()) {
      push(() => m.spec);
      return say(note);
    }
    // a short reel of lock-respecting frames that lands on the computed mutation
    const frames = 4;
    reelNote.current = note;
    setReelKind("mutate");
    reel.shuffle({
      frames,
      transform: (rolled, i) =>
        i === frames - 1
          ? m.spec
          : applyLocks(keepOrder(rolled, spec), spec, locks),
    });
  };
  const undo = () => {
    if (!history.canUndo) return;
    reel.cancel();
    history.undo();
    setStatus({ kind: "undo", before: spec });
  };
  const redo = () => {
    if (!history.canRedo) return;
    reel.cancel();
    history.redo();
    setStatus({ kind: "redo", before: spec });
  };
  // Layers: one undo step per move, announced like "Hat moved in front of Hair."
  const decoItem = decoTarget(spec, selected, decoPick[selected]);
  const active = activeItem(spec, selected, decoItem);
  const nameOf = (key: CitizenItemKey) => itemKeyLabel(key, lang);
  const moveLayer = (key: CitizenItemKey, to: OrderMove | number) => {
    const next = moveItem(spec, key, to);
    if (next === spec) return;
    const before = citizenPaintOrder(spec).indexOf(key);
    const after = citizenPaintOrder(next);
    const i = after.indexOf(key);
    const l = copy.layers;
    push(() => next);
    say(
      i === after.length - 1
        ? l.movedFront(nameOf(key))
        : i === 0
          ? l.movedBack(nameOf(key))
          : i > before
            ? l.movedAbove(nameOf(key), nameOf(after[i - 1]!))
            : l.movedBelow(nameOf(key), nameOf(after[i + 1]!)),
    );
  };
  // Roster: loading a slot is one undo step; the roster announces it itself.
  const loadSaved = (next: CitizenSpec) => {
    reel.cancel();
    say("");
    if (rosterCode(next) !== rosterCode(spec)) push(() => next);
  };
  const selectItem = (key: CitizenItemKey) => {
    const layer = itemOfKey(key);
    setSelected(layer);
    const slot = citizenItemLayer(key);
    if (slot === "decoHead" || slot === "decoBody")
      setDecoPick((p) => ({ ...p, [layer]: key as CitizenPartName }));
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(urlWithSpec(spec, locks));
      say(copy.status.copied);
    } catch {
      say(copy.status.copyFailed);
    }
  };

  // Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, Ctrl+Y; text fields keep their own undo.
  // ] / [ restack the selected layer (Shift: to the front / back), with or
  // without Ctrl/Cmd as in Figma and Photoshop.
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (isTextField(e.target)) return;
    const bracket = { "]": 1, "}": 2, "[": -1, "{": -2 }[e.key];
    if (bracket && active) {
      e.preventDefault();
      const far = e.shiftKey || Math.abs(bracket) === 2;
      return moveLayer(
        active,
        bracket > 0 ? (far ? "front" : "forward") : far ? "back" : "backward",
      );
    }
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const key = e.key.toLowerCase();
    if (key === "z" && !e.shiftKey) undo();
    else if ((key === "z" && e.shiftKey) || (key === "y" && e.ctrlKey)) redo();
    else return;
    e.preventDefault();
  });
  // `c40.shuffle()` in the console navigates here and fires this.
  const onShuffleEvent = useEffectEvent(() => roll());
  useEffect(() => {
    const key = (e: KeyboardEvent) => onKey(e);
    const shuffle = () => onShuffleEvent();
    window.addEventListener("keydown", key);
    window.addEventListener("c40:shuffle", shuffle);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("c40:shuffle", shuffle);
    };
  }, []);

  // Discrete edits land in the URL at once; live drags are debounced, so the
  // last edit before leaving the page can't be lost to a cancelled timer.
  useEffect(() => {
    remembered = { spec, locks };
    const write = () => {
      const next = urlWithSpec(spec, locks);
      if (next !== window.location.href) replaceUrl(next);
    };
    if (!liveRun.current) return write();
    const timer = window.setTimeout(write, 250);
    return () => window.clearTimeout(timer);
  }, [spec, locks]);

  // The preview renders a deferred spec once its sources are in memory, so
  // controls stay responsive and a new citizen never flashes blank.
  const shown = useDeferredValue(spec);
  const [ready, setReady] = useState<{
    spec: CitizenSpec;
    sources: Readonly<Record<string, string>>;
  } | null>(null);
  useEffect(() => {
    let live = true;
    loadCitizenSources(citizenSources(shown)).then(
      (loaded) =>
        live &&
        setReady((prev) => ({
          spec: shown,
          sources: { ...prev?.sources, ...loaded },
        })),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [shown]);
  const view = ready?.spec ?? shown;
  const sources = ready ? { sources: ready.sources } : {};

  const run = async (format: ExportFormat) => {
    const label = format.toUpperCase();
    setBusy(format);
    setExportStatus(copy.export.start(label));
    try {
      // gifenc and the canvas code load on the first download, not with the page
      const { exportCitizen } = await import("./export");
      const saved = await exportCitizen(spec, format, { round });
      setExportStatus(copy.export.saved(label, saved.file, kb(saved.bytes)));
    } catch (error) {
      setExportStatus(
        copy.export.failed(
          label,
          error instanceof Error ? error.message : copy.export.unknown,
        ),
      );
    } finally {
      setBusy(null);
    }
  };

  const statusText =
    status.kind === "text"
      ? status.text
      : (status.kind === "undo" ? copy.status.undid : copy.status.redid)(
          describeChange(status.before, spec),
        );
  const moveTarget =
    selected === "scene"
      ? s.wholeCitizen
      : decoItem
        ? partLabel(decoItem, lang)
        : itemLabel(selected);
  const canMove = selected !== "colours";
  const allLocked = locks.size >= allLockKeys.length;
  const thumbs = (
    <span className="gen-thumbs" role="img" aria-label={s.thumbs}>
      <Preview
        spec={view}
        round
        loading="eager"
        alt=""
        width={96}
        height={96}
        {...sources}
      />
      <Preview
        spec={view}
        round
        loading="eager"
        alt=""
        width={40}
        height={40}
        {...sources}
      />
    </span>
  );

  const viewTools = (
    <>
      <Tool
        icon="link"
        label={s.link}
        className="gen-tool--icon"
        tip={s.linkTip}
        onClick={copyLink}
      />
      <Tool
        icon={animate ? "pause" : "play"}
        label={s.animate}
        tip={s.animateTip}
        pressed={animate}
        onClick={() => setAnimate((a) => !a)}
        className="gen-tool--icon"
      />
      <Tool
        icon="scan"
        label={s.round}
        tip={s.roundTip}
        pressed={round}
        onClick={() => setRound((r) => !r)}
        className="gen-tool--icon"
      />
    </>
  );

  return (
    <div className="workspace gen">
      <div className="gen-intro">
        <p className="eyebrow">
          <span className="signal-dot" />
          {copy.page.eyebrow}
        </p>
        <PageTitle>
          {copy.page.title1}
          <br />
          {copy.page.title2}
        </PageTitle>
        <p className="hero-description">{copy.page.intro}</p>
      </div>

      <div className="gen-workbench" id="workbench">
        <figure className="gen-stage">
          <div className="gen-toolbar" role="group" aria-label={s.toolbar}>
            <Tool
              icon="undo-2"
              label={s.undo}
              className="gen-tool--icon"
              tip={
                <>
                  {s.undoTip} <Kbd>{s.ctrl}</Kbd>+<Kbd>Z</Kbd>
                </>
              }
              disabled={!history.canUndo}
              onClick={undo}
            />
            <Tool
              icon="redo-2"
              label={s.redo}
              className="gen-tool--icon"
              tip={
                <>
                  {s.redoTip} <Kbd>{s.ctrl}</Kbd>+<Kbd>Shift</Kbd>+<Kbd>Z</Kbd>
                </>
              }
              disabled={!history.canRedo}
              onClick={redo}
            />
            <Tool
              icon="dices"
              label={s.dice}
              tip={s.diceTip}
              primary
              busy={dicing}
              onClick={roll}
              className="gen-roll"
            />
            <Tool
              icon="git-fork"
              label={s.mutate}
              tip={s.mutateTip}
              busy={mutating}
              onClick={doMutate}
            />
            <Tool
              icon="move"
              label={s.move}
              className="gen-tool--icon"
              tip={canMove ? s.moveTip : s.moveOffTip}
              pressed={move}
              onClick={() => setMove((m) => !m)}
            />

            {narrow && viewTools}
          </div>
          <div
            className="gen-view c40-shuffle"
            data-phase={reel.phase}
            data-move={move && canMove ? "" : undefined}
            data-dragging={dragging ? "" : undefined}
          >
            <DragSurface
              enabled={move}
              target={selected}
              decoItem={decoItem}
              spec={spec}
              live={live}
              end={end}
              onActive={setDragging}
            >
              <Preview
                spec={view}
                animate={animate && reel.phase === "idle" && !dragging}
                round={round}
                loading="eager"
                alt={s.alt}
                {...sources}
              />
              {reel.urls && (
                <div className="gen-reel" aria-hidden="true">
                  {reel.urls.map((url, i) => (
                    <img
                      key={i}
                      src={url}
                      alt=""
                      draggable={false}
                      className={`c40-citizen${round ? " c40-citizen--round" : ""}`}
                      data-on={i === reel.index ? "" : undefined}
                    />
                  ))}
                </div>
              )}
            </DragSurface>
            {move && canMove && (
              <p className="gen-move-hint" aria-hidden="true">
                {dragging
                  ? s.moving(moveTarget)
                  : s.moveHint(
                      moveTarget,
                      selected === "scene"
                        ? copy.inspector.frame
                        : copy.inspector.place,
                    )}
              </p>
            )}
          </div>
          <p className="gen-status" role="status">
            {statusText}
          </p>
          {!narrow && (
            <figcaption>
              <span className="gen-fig">
                <span className="fig">{s.fig}</span> {s.figText}
              </span>
              <span className="gen-viewtools">{viewTools}</span>
              {thumbs}
            </figcaption>
          )}
        </figure>

        <nav className="gen-rail" aria-label={copy.rail.legend}>
          <fieldset className="gen-rail-list">
            <legend className="c40-visually-hidden">{copy.rail.legend}</legend>
            {items.map((item) => {
              const keys = rowKeys(item.id);
              const locked = keys.filter((k) => locks.has(k)).length;
              const sum = summary(spec, item.id);
              const tweaked = changed(spec, item.id);
              const descId = `gen-row-${item.id}`;
              const row = (
                <label className="gen-row-main">
                  <input
                    type="radio"
                    name="gen-item"
                    value={item.id}
                    aria-label={item.label}
                    aria-describedby={descId}
                    checked={selected === item.id}
                    onChange={(e) => {
                      setSelected(item.id);
                      e.currentTarget.closest(".gen-row")?.scrollIntoView?.({
                        block: "nearest",
                        inline: "nearest",
                      });
                    }}
                  />
                  <span className="gen-row-name" aria-hidden="true">
                    {item.label}
                  </span>
                  <span id={descId} className="gen-row-desc">
                    <span className="gen-row-sum">{sum}</span>
                    {tweaked && (
                      <>
                        <span className="gen-dot" aria-hidden="true" />
                        <span className="c40-visually-hidden">
                          , {copy.rail.tweaked}
                        </span>
                      </>
                    )}
                    {locked > 0 && (
                      <>
                        <span className="gen-row-lock" aria-hidden="true">
                          <Icon name="lock" />
                        </span>
                        <span className="c40-visually-hidden">
                          , {copy.rail.locked}
                        </span>
                      </>
                    )}
                  </span>
                </label>
              );
              return (
                <div
                  key={item.id}
                  className={`gen-row${item.id === "colours" ? " gen-row--sep" : ""}`}
                  data-selected={selected === item.id ? "" : undefined}
                >
                  {sum.length > 11 ? (
                    <Tooltip content={`${item.label}: ${sum}`} placement="left">
                      {row}
                    </Tooltip>
                  ) : (
                    row
                  )}
                  <LockToggle
                    size="sm"
                    locked={
                      locked === keys.length
                        ? true
                        : locked > 0
                          ? "mixed"
                          : false
                    }
                    label={copy.rail.lockRow(item.label)}
                    onChange={(on) => setLockMany(keys, on)}
                    copy={{
                      locked: copy.rail.unlockRow(item.label),
                      unlocked: copy.rail.lockRowTip,
                      mixed: copy.rail.partlyLockedTip,
                    }}
                    placement="left"
                    className="gen-row-locktoggle"
                  />
                </div>
              );
            })}
          </fieldset>
          <div className="gen-rail-foot">
            <Tooltip content={copy.rail.lockAllTip}>
              <Button
                variant="outline"
                className="gen-small"
                disabled={allLocked}
                onClick={() => {
                  setLocks(new Set(allLockKeys));
                  say(copy.status.lockedAll);
                }}
              >
                <Icon name="lock" />
                <span className="gen-small-text">{copy.rail.lockAll}</span>
              </Button>
            </Tooltip>
            <Tooltip content={copy.rail.unlockAllTip}>
              <Button
                variant="outline"
                className="gen-small"
                disabled={locks.size === 0}
                onClick={() => {
                  setLocks(new Set());
                  say(copy.status.unlockedAll);
                }}
              >
                <Icon name="lock-open" />
                <span className="gen-small-text">{copy.rail.unlockAll}</span>
              </Button>
            </Tooltip>
          </div>
        </nav>

        <div className="gen-side">
          <Roster spec={spec} onLoad={loadSaved} ctrl={s.ctrl} />
          <Panel className="gen-panel">
            <Inspector
              item={selected}
              edit={edit}
              decoItem={decoItem}
              onDecoItem={(n) => setDecoPick((p) => ({ ...p, [selected]: n }))}
              headingId={headingId}
              layers={
                <LayersPanel
                  edit={edit}
                  selected={selected}
                  active={active}
                  onSelect={selectItem}
                  onMove={moveLayer}
                  onReset={() => {
                    push((x) => withOrder(x, null));
                    say(copy.layers.resetDone);
                  }}
                />
              }
              onRoll={() => {
                push((x) => rollRow(x, selected, shuffleCitizen(), locks));
                say(copy.status.rowRolled(itemLabel(selected)));
              }}
              onPreset={() => {
                push(() => defaultCitizen);
                say(copy.status.preset);
              }}
            />
          </Panel>

          <Panel
            className="gen-panel gen-export"
            aria-labelledby="export-title"
          >
            <h2 id="export-title">{copy.export.title}</h2>
            {narrow && thumbs}
            <p className="muted">{copy.export.note}</p>
            <p className="gen-note" id="round-note">
              {round ? copy.export.roundOn : copy.export.roundOff}
            </p>
            <div className="button-row">
              {(["gif", "png", "svg"] as const).map((f) => (
                <Tooltip key={f} content={copy.export.tips[f]}>
                  <Button
                    variant={f === "gif" ? "primary" : "outline"}
                    disabled={busy !== null}
                    aria-describedby="round-note"
                    onClick={() => run(f)}
                  >
                    <Icon name="download" />
                    {busy === f
                      ? copy.export.rendering
                      : copy.export.button(f.toUpperCase())}
                  </Button>
                </Tooltip>
              ))}
            </div>
            <Badge>{busy ? copy.export.busy : copy.export.idle}</Badge>
            <p className="gen-export-status" role="status">
              {exportStatus}
            </p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
