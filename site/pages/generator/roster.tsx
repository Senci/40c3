// The roster: ten save slots (2 x 5) for citizens, in a collapsible panel.
// Tap a filled slot to load it (one undo step in the editor), an empty one to
// save the citizen on stage there. Below the grid: Save (next free slot) and two
// one-shot modes, Replace and Delete: the next tap on a filled slot does that,
// offers Undo and leaves the mode (no confirm dialogs). Storage, decoding and
// cross-tab sync live in roster-store.ts.
import {
  memo,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from "react";
import {
  Badge,
  Button,
  Citizen,
  Icon,
  Kbd,
  Panel,
  Tooltip,
  partLabel,
  type CitizenSpec,
  type IconName,
} from "../../../src";
import { useLang, useMessages } from "../../i18n";
import { generatorCopy } from "./copy";
import {
  ROSTER_COLS,
  ROSTER_SIZE,
  emptyRoster,
  filledCount,
  firstEmpty,
  getRoster,
  readRosterOpen,
  rosterCode,
  setSlot,
  slotOf,
  subscribeRoster,
  tapAction,
  writeRosterOpen,
  type RosterMode,
  type Roster as Slots,
  type RosterSlot,
} from "./roster-store";

const Thumb = memo(Citizen);
const SERVER: Slots = emptyRoster();
const getServer = () => SERVER;

type Mode = RosterMode;

/** Ctrl/Cmd+S, but not with Alt or Shift (those belong to the browser). */
const isSaveKey = (e: globalThis.KeyboardEvent) =>
  (e.ctrlKey || e.metaKey) &&
  !e.altKey &&
  !e.shiftKey &&
  e.key.toLowerCase() === "s";

function Action({
  icon,
  label,
  tip,
  pressed,
  disabled,
  onClick,
}: {
  icon: IconName;
  label: string;
  tip: string;
  pressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <Tooltip content={tip}>
      <Button
        variant="outline"
        className="gen-roster-action"
        aria-pressed={pressed}
        disabled={disabled}
        onClick={onClick}
      >
        <Icon name={icon} />
        <span className="gen-roster-action-text">{label}</span>
      </Button>
    </Tooltip>
  );
}

export function Roster({
  spec,
  onLoad,
  ctrl,
}: {
  spec: CitizenSpec;
  /** Put this citizen on stage (one undo step); a no-op when it is already there. */
  onLoad: (spec: CitizenSpec) => void;
  /** "Ctrl" in the key hint. */
  ctrl: string;
}) {
  const r = useMessages(generatorCopy).roster;
  const lang = useLang();
  const slots = useSyncExternalStore(subscribeRoster, getRoster, getServer);
  const [open, setOpen] = useState(readRosterOpen);
  const code = rosterCode(spec);
  const current = slotOf(slots, code);
  const [picked, setPicked] = useState(() => Math.max(0, current));
  const [msg, setMsg] = useState("");
  const [undo, setUndo] = useState<{ slot: number; prev: RosterSlot } | null>(
    null,
  );
  const [modeState, setMode] = useState<Mode>(null);
  const tiles = useRef<(HTMLButtonElement | null)[]>([]);
  const focusPicked = useRef(false);
  const titleId = useId();
  const bodyId = useId();
  const noteId = useId();
  const filled = filledCount(slots);
  // a mode needs something to act on (another tab may have emptied the roster)
  const mode: Mode = filled && open ? modeState : null;

  const toggle = (next: boolean) => {
    setOpen(next);
    writeRosterOpen(next);
    if (!next) setMode(null);
  };
  const report = (ok: boolean, text: string) =>
    setMsg(ok ? text : `${text} ${r.storageFailed}`);
  const who = (s: CitizenSpec) =>
    `${partLabel(s.head, lang)}, ${partLabel(s.body, lang)}`;

  const save = (i: number) => {
    setUndo(null);
    const at = slotOf(slots, code);
    if (at >= 0) {
      setPicked(at);
      return setMsg(r.already(at + 1));
    }
    setPicked(i);
    report(setSlot(i, spec), r.saved(i + 1));
  };
  const load = (i: number) => {
    const s = slots[i];
    if (!s) return;
    setUndo(null);
    setPicked(i);
    onLoad(s.spec);
    setMsg(r.loaded(i + 1));
  };
  const replace = (i: number) => {
    const prev = slots[i];
    if (!prev) return;
    setPicked(i);
    if (prev.code === code) {
      setUndo(null);
      return setMsg(r.already(i + 1));
    }
    report(setSlot(i, spec), r.overwritten(i + 1));
    setUndo({ slot: i, prev });
  };
  const remove = (i: number) => {
    const prev = slots[i];
    if (!prev) return;
    report(setSlot(i, null), r.deleted(i + 1));
    setUndo({ slot: i, prev });
  };
  const restore = () => {
    if (!undo) return;
    report(
      setSlot(undo.slot, undo.prev?.spec ?? null),
      r.restored(undo.slot + 1),
    );
    setPicked(undo.slot);
    setUndo(null);
  };
  /** Save button and Ctrl/Cmd+S: the next free slot; a full roster asks which to replace. */
  const saveNext = (focus: boolean) => {
    const free = firstEmpty(slots);
    if (slotOf(slots, code) >= 0 || free >= 0) {
      setMode(null);
      return save(free);
    }
    setUndo(null);
    setMsg(r.full);
    focusPicked.current = focus;
    toggle(true);
    setMode("replace");
  };
  const tap = (i: number) => {
    setMode(null);
    ({ save, load, replace, delete: remove })[
      tapAction(mode, slots[i] ?? null)
    ](i);
  };
  const switchMode = (m: Exclude<Mode, null>) => {
    setMode(mode === m ? null : m);
    setUndo(null);
    setMsg("");
  };

  const onKey = useEffectEvent((e: globalThis.KeyboardEvent) => {
    if (mode && e.key === "Escape") return setMode(null);
    if (!isSaveKey(e)) return;
    e.preventDefault(); // never the browser's "Save page as"
    saveNext(true);
  });
  useEffect(() => {
    const key = (e: globalThis.KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    if (!open || !focusPicked.current) return;
    focusPicked.current = false;
    tiles.current[picked]?.focus();
  }, [open, picked]);

  // one tab stop: arrows walk the 2 x 5 grid, Home/End jump, Delete empties
  const onTileKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let to: number;
    switch (e.key) {
      case "ArrowRight":
        to = (i + 1) % ROSTER_SIZE;
        break;
      case "ArrowLeft":
        to = (i - 1 + ROSTER_SIZE) % ROSTER_SIZE;
        break;
      case "ArrowDown":
        to = i + ROSTER_COLS < ROSTER_SIZE ? i + ROSTER_COLS : i;
        break;
      case "ArrowUp":
        to = i - ROSTER_COLS >= 0 ? i - ROSTER_COLS : i;
        break;
      case "Home":
        to = 0;
        break;
      case "End":
        to = ROSTER_SIZE - 1;
        break;
      case "Delete":
      case "Backspace":
        e.preventDefault();
        setMode(null);
        return remove(i);
      default:
        return;
    }
    e.preventDefault();
    setPicked(to);
    tiles.current[to]?.focus();
  };

  const action =
    mode === "replace"
      ? r.actReplace
      : mode === "delete"
        ? r.actDelete
        : r.actLoad;

  return (
    <Panel className="gen-panel gen-roster" aria-labelledby={titleId}>
      <div className="gen-roster-head">
        <h2 className="gen-roster-title" id={titleId}>
          <Tooltip content={r.toggleTip} placement="bottom">
            <button
              type="button"
              className="gen-roster-toggle"
              aria-expanded={open}
              aria-controls={bodyId}
              onClick={() => toggle(!open)}
            >
              <Icon name="chevron-right" className="gen-roster-chevron" />
              {r.title}{" "}
              <Badge tone={filled ? "accent" : "neutral"}>
                {r.count(filled, ROSTER_SIZE)}
                <span className="c40-visually-hidden"> {r.countLabel}</span>
              </Badge>
            </button>
          </Tooltip>
        </h2>
        <div className="gen-roster-bar">
          <p className="gen-roster-status" role="status">
            {msg}
          </p>
          {undo && (
            <Tooltip content={r.undoTip}>
              <Button
                variant="outline"
                className="gen-roster-undo"
                onClick={restore}
              >
                <Icon name="undo-2" />
                {r.undo}
              </Button>
            </Tooltip>
          )}
        </div>
      </div>

      <div className="gen-roster-body" id={bodyId} hidden={!open}>
        <div
          className="gen-roster-grid"
          role="group"
          aria-label={r.slots}
          aria-describedby={noteId}
          data-mode={mode ?? undefined}
        >
          {slots.map((s, i) => (
            <button
              key={i}
              ref={(el) => {
                tiles.current[i] = el;
              }}
              type="button"
              className="gen-roster-slot"
              tabIndex={i === picked ? 0 : -1}
              data-picked={i === picked ? "" : undefined}
              data-empty={s ? undefined : ""}
              aria-current={i === current ? "true" : undefined}
              onClick={() => tap(i)}
              onFocus={() => setPicked(i)}
              onKeyDown={(e) => onTileKey(e, i)}
            >
              <span className="gen-roster-num" aria-hidden="true">
                {i + 1}
              </span>
              {s ? (
                <>
                  <Thumb spec={s.spec} alt="" width={96} height={96} />
                  <span className="c40-visually-hidden">
                    {r.slot(i + 1, who(s.spec), action)}
                  </span>
                  {mode && (
                    <span
                      className="gen-roster-mark"
                      data-mark={mode}
                      aria-hidden="true"
                    >
                      <Icon name={mode === "replace" ? "save" : "x"} />
                    </span>
                  )}
                </>
              ) : (
                <>
                  <span className="c40-visually-hidden">{r.empty(i + 1)} </span>
                  <Icon name="plus" className="gen-roster-plus" />
                  <span className="gen-roster-save">{r.saveHere}</span>
                </>
              )}
            </button>
          ))}
        </div>
        <div className="gen-roster-actions" role="group" aria-label={r.tools}>
          <Action
            icon="save"
            label={r.save}
            tip={r.saveTip}
            onClick={() => saveNext(false)}
          />
          <Action
            icon="arrow-down-to-line"
            label={r.replace}
            tip={r.replaceTip}
            pressed={mode === "replace"}
            disabled={!filled}
            onClick={() => switchMode("replace")}
          />
          <Action
            icon="x"
            label={r.remove}
            tip={r.removeTip}
            pressed={mode === "delete"}
            disabled={!filled}
            onClick={() => switchMode("delete")}
          />
        </div>
        <p className="gen-note" id={noteId} data-mode={mode ?? undefined}>
          {mode === "replace"
            ? r.replaceHint
            : mode === "delete"
              ? r.deleteHint
              : r.note}
        </p>
        <p className="gen-roster-keys">
          <Kbd>←↑↓→</Kbd> {r.keyPick} · <Kbd>{ctrl}</Kbd>+<Kbd>S</Kbd>{" "}
          {r.keySave} · <Kbd>{r.del}</Kbd> {r.keyDelete} · <Kbd>{r.esc}</Kbd>{" "}
          {r.keyCancel}
        </p>
      </div>
    </Panel>
  );
}
