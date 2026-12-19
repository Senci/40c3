// The Layers tab: the citizen's paint order as a design-tool layer list (front
// at the top). Rows select layers like the rail does; the arrows, Alt+↑/↓ in
// the list, ] [ on the page and a pointer drag on a row's grip restack them.
import {
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  Button,
  Icon,
  IconButton,
  Kbd,
  Tooltip,
  citizenItemLayer,
  citizenPaintOrder,
  partLabel,
  type CitizenItemKey,
  type CitizenSpec,
  type IconName,
} from "../../../src";
import { useLang, useMessages } from "../../i18n";
import { generatorCopy } from "./copy";
import { LockLine, backdrop, type Edit } from "./inspector";
import {
  OFFICIAL,
  customOrder,
  itemLabel,
  type ItemId,
  type OrderMove,
} from "./model";
import { useThumbs } from "./thumbs";

const STAR = "Assets/Icons_Deco/Star.svg";
const SINGLE_PARTS = ["body", "head", "eyes", "nose", "mouth", "hair", "hat"];

/** The part behind a single-part item (`"hair"` → `"Hair/Hair_Pony"`). */
const partOf = (spec: CitizenSpec, key: CitizenItemKey): string | null =>
  SINGLE_PARTS.includes(key)
    ? (spec[key as "body"] ?? null)
    : citizenItemLayer(key) === "decoHead" ||
        citizenItemLayer(key) === "decoBody"
      ? key
      : null;

/** A row's name: the layer ("Hair") or, for decorations, the part ("Horn"). */
export function itemKeyLabel(key: CitizenItemKey, lang: "en" | "de"): string {
  const layer = citizenItemLayer(key);
  return layer === "decoHead" || layer === "decoBody"
    ? partLabel(key, lang)
    : itemLabel(key as ItemId);
}

const MOVES: readonly {
  move: OrderMove;
  icon: IconName;
  keys: readonly string[];
}[] = [
  { move: "front", icon: "arrow-up-to-line", keys: ["Shift", "]"] },
  { move: "forward", icon: "arrow-up", keys: ["]"] },
  { move: "backward", icon: "arrow-down", keys: ["["] },
  { move: "back", icon: "arrow-down-to-line", keys: ["Shift", "["] },
];

type Drag = {
  id: number;
  key: CitizenItemKey;
  y0: number;
  active: boolean;
  /** Insertion gap in display order (0 = above the top row). */
  gap: number | null;
};

export type LayersPanelProps = {
  edit: Edit;
  /** The rail selection: its rows get a quiet marker when no single row is active. */
  selected: ItemId;
  /** The item the buttons, Alt+↑/↓ and ] [ move (`null`: none or several). */
  active: CitizenItemKey | null;
  onSelect: (key: CitizenItemKey) => void;
  onMove: (key: CitizenItemKey, to: OrderMove | number) => void;
  onReset: () => void;
};

export function LayersPanel({
  edit,
  selected,
  active,
  onSelect,
  onMove,
  onReset,
}: LayersPanelProps) {
  const lang = useLang();
  const copy = useMessages(generatorCopy);
  const t = copy.layers;
  const { spec } = edit;
  const order = citizenPaintOrder(spec);
  const rows = [...order].reverse(); // front first, like every design tool
  const n = rows.length;
  const at = active ? order.indexOf(active) : -1;
  const listRef = useRef<HTMLUListElement>(null);
  const focusNext = useRef<CitizenItemKey | null>(null);
  const drag = useRef<Drag | null>(null);
  const swallowClick = useRef(false);
  const [drop, setDrop] = useState<{ key: CitizenItemKey; gap: number } | null>(
    null,
  );

  const thumbs = useThumbs(
    rows.map((k) => partOf(spec, k)).filter((p): p is string => !!p),
    {
      "#75b54b": spec.main ?? OFFICIAL.main,
      "#dfeed5": spec.accent ?? OFFICIAL.accent,
      "#031202": spec.outline ?? OFFICIAL.outline,
    },
  );
  const star = useThumbs([STAR], {}, spec.tint?.sparkles ?? "#fab93e");
  const bg = backdrop(spec);

  // Keyboard moves and selection re-render (and re-order) the rows: keep focus
  // on the row that was acted on.
  useLayoutEffect(() => {
    const key = focusNext.current;
    if (!key) return;
    focusNext.current = null;
    for (const el of listRef.current?.children ?? [])
      if ((el as HTMLElement).dataset.key === key) (el as HTMLElement).focus();
  });

  const tabStop = active && order.includes(active) ? active : rows[0];
  const pick = (key: CitizenItemKey) => {
    focusNext.current = key;
    if (key !== active) onSelect(key);
  };

  const onRowKey = (e: KeyboardEvent<HTMLLIElement>, key: CitizenItemKey) => {
    const i = rows.indexOf(key);
    if (e.key === "Escape" && drag.current) {
      drag.current = null;
      setDrop(null);
      return;
    }
    if (e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      e.preventDefault();
      focusNext.current = key;
      if (key !== active) onSelect(key);
      onMove(
        key,
        e.key === "ArrowUp"
          ? e.shiftKey
            ? "front"
            : "forward"
          : e.shiftKey
            ? "back"
            : "backward",
      );
      return;
    }
    const target =
      e.key === "ArrowUp"
        ? rows[i - 1]
        : e.key === "ArrowDown"
          ? rows[i + 1]
          : e.key === "Home"
            ? rows[0]
            : e.key === "End"
              ? rows[n - 1]
              : e.key === "Enter" || e.key === " "
                ? key
                : undefined;
    if (!target) return;
    e.preventDefault();
    pick(target);
  };

  /* ------------------------------------------------- pointer drag (grip) */
  const gapAt = (y: number) => {
    const els = [...(listRef.current?.children ?? [])];
    for (let i = 0; i < els.length; i++) {
      const r = els[i]!.getBoundingClientRect();
      if (y < r.top + r.height / 2) return i;
    }
    return els.length;
  };
  /** A gap right above or below the dragged row would change nothing. */
  const noOp = (key: CitizenItemKey, gap: number) => {
    const i = rows.indexOf(key);
    return gap === i || gap === i + 1;
  };
  const onDown = (e: PointerEvent<HTMLLIElement>, key: CitizenItemKey) => {
    swallowClick.current = false;
    if (e.button !== 0) return;
    // touch and pens drag by the grip only, so the page still scrolls
    const grip = (e.target as Element).closest(".gen-layers-grip");
    if (e.pointerType !== "mouse" && !grip) return;
    drag.current = {
      id: e.pointerId,
      key,
      y0: e.clientY,
      active: false,
      gap: null,
    };
  };
  const onDragMove = (e: PointerEvent<HTMLUListElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.active) {
      if (Math.abs(e.clientY - d.y0) < 5) return;
      d.active = true;
      listRef.current?.setPointerCapture?.(e.pointerId);
      if (d.key !== active) onSelect(d.key);
    }
    const gap = gapAt(e.clientY);
    d.gap = gap;
    setDrop((prev) =>
      prev?.gap === gap && prev.key === d.key ? prev : { key: d.key, gap },
    );
  };
  const onDragEnd = (e: PointerEvent<HTMLUListElement>, commit: boolean) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setDrop(null);
    if (!d.active) return;
    swallowClick.current = true;
    if (!commit || d.gap === null || noOp(d.key, d.gap)) return;
    // display gap → back-to-front index after taking the row out
    const from = rows.indexOf(d.key);
    const gap = d.gap > from ? d.gap - 1 : d.gap;
    focusNext.current = d.key;
    onMove(d.key, n - 1 - gap);
  };

  const showDrop = drop && !noOp(drop.key, drop.gap) ? drop : null;
  const deco = selected === "decoHead" || selected === "decoBody";
  const isLayerRow = (key: CitizenItemKey) =>
    citizenItemLayer(key) === selected;
  let note: ReactNode = null;
  if (!active)
    note =
      deco && rows.some(isLayerRow) ? (
        <p className="gen-note">{t.pickOne(itemLabel(selected))}</p>
      ) : (
        <p className="gen-note">{t.empty(itemLabel(selected))}</p>
      );

  return (
    <div className="gen-stack gen-layers">
      <div className="gen-layers-head">
        <LockLine edit={edit} k="scene.order" />
        {customOrder(spec) && (
          <Tooltip content={t.resetTip}>
            <Button
              variant="outline"
              className="gen-layers-reset"
              onClick={onReset}
            >
              <Icon name="rotate-ccw" />
              {t.reset}
            </Button>
          </Tooltip>
        )}
      </div>
      <div className="gen-layers-tools" role="group" aria-label={t.tools}>
        {MOVES.map(({ move, icon, keys }) => {
          const off =
            at < 0 ||
            (move === "front" || move === "forward" ? at === n - 1 : at === 0);
          return (
            <Tooltip
              key={move}
              placement="bottom"
              content={
                <>
                  {t[move]}{" "}
                  {keys.map((k, i) => (
                    <span key={k}>
                      {i > 0 && "+"}
                      <Kbd>{k}</Kbd>
                    </span>
                  ))}
                </>
              }
            >
              <IconButton
                variant="outline"
                icon={icon}
                label={t[move]}
                className="gen-layers-move"
                data-move={move}
                aria-keyshortcuts={keys.join("+")}
                // aria-disabled keeps focus on the button at the end of the stack
                aria-disabled={off || undefined}
                onClick={() => {
                  if (!off && active) onMove(active, move);
                }}
              />
            </Tooltip>
          );
        })}
      </div>
      {note}
      <ul
        ref={listRef}
        role="listbox"
        aria-label={t.list}
        className="gen-layers-list"
        data-dragging={drop ? "" : undefined}
        onPointerMove={onDragMove}
        onPointerUp={(e) => onDragEnd(e, true)}
        onPointerCancel={(e) => onDragEnd(e, false)}
      >
        {rows.map((key, i) => {
          const part = partOf(spec, key);
          const layer = citizenItemLayer(key);
          const src =
            key === "sparkles" ? star[STAR] : part ? thumbs[part] : undefined;
          const sub =
            layer === "decoHead" || layer === "decoBody"
              ? itemLabel(layer)
              : part
                ? partLabel(part, lang)
                : null;
          return (
            <li
              key={key}
              role="option"
              aria-selected={key === active}
              aria-posinset={i + 1}
              aria-setsize={n}
              tabIndex={key === tabStop ? 0 : -1}
              className="gen-layers-row"
              data-key={key}
              data-group={!active && isLayerRow(key) ? "" : undefined}
              data-lifted={drop?.key === key ? "" : undefined}
              data-drop={
                showDrop?.gap === i
                  ? "before"
                  : showDrop?.gap === n && i === n - 1
                    ? "after"
                    : undefined
              }
              onPointerDown={(e) => onDown(e, key)}
              onClick={() => {
                if (swallowClick.current) {
                  swallowClick.current = false;
                  return;
                }
                pick(key);
              }}
              onKeyDown={(e) => onRowKey(e, key)}
            >
              <span className="gen-layers-grip" aria-hidden="true">
                <Icon name="grip-vertical" />
              </span>
              <span
                className="gen-layers-thumb gen-thumb"
                style={bg}
                aria-hidden="true"
              >
                {key === "laptop" ? (
                  <span
                    className="gen-layers-lid"
                    style={{
                      background: spec.laptop ?? OFFICIAL.outline,
                      borderColor:
                        spec.tint?.laptop ?? spec.main ?? OFFICIAL.main,
                    }}
                  />
                ) : (
                  src && <img src={src} alt="" draggable={false} />
                )}
              </span>
              <span className="gen-layers-name">
                {itemKeyLabel(key, lang)}
                {sub && <span className="gen-layers-sub">{sub}</span>}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="gen-note gen-layers-help">
        {t.note}{" "}
        <span className="gen-layers-keys">
          {t.keys}: <Kbd>Alt</Kbd>+<Kbd>↑</Kbd>/<Kbd>↓</Kbd> {t.keysList},{" "}
          <Kbd>]</Kbd> <Kbd>[</Kbd> {t.keysAnywhere} ({t.keysShift}).
        </span>{" "}
        {t.backdrop}
      </p>
    </div>
  );
}
