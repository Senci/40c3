import {
  cloneElement,
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";

export type TooltipPlacement = "top" | "bottom" | "left" | "right";
export type TooltipProps = {
  /** Short supplementary text; `<Kbd>` hints are fine, interactive content is not. */
  content: ReactNode;
  /** One element that accepts DOM props (a button, link or input). */
  children: ReactElement;
  /** Preferred side; flips to the opposite one when it does not fit. Default `"top"`. */
  placement?: TooltipPlacement;
  /** Hover / focus delay in ms; default 400. */
  delay?: number;
  className?: string;
};

const GAP = 8;
const EDGE = 8;
const LONG_PRESS_MS = 500;
const TOUCH_SHOW_MS = 2000;
const OPPOSITE: Record<TooltipPlacement, TooltipPlacement> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};
type Box = { top: number; left: number; width: number; height: number };

/**
 * Where a tooltip of `size` goes next to `anchor` in a `vw`×`vh` viewport: the wanted
 * side if it fits, else the opposite one, else whichever has more room. The main axis
 * never overlaps the anchor; the cross axis is clamped into the viewport and `arrow`
 * is the anchor centre's offset along it.
 */
export function placeTooltip(
  anchor: Box,
  size: { width: number; height: number },
  want: TooltipPlacement,
  vw: number,
  vh: number,
): { side: TooltipPlacement; x: number; y: number; arrow: number } {
  const right = anchor.left + anchor.width;
  const bottom = anchor.top + anchor.height;
  const room: Record<TooltipPlacement, number> = {
    top: anchor.top - EDGE,
    bottom: vh - bottom - EDGE,
    left: anchor.left - EDGE,
    right: vw - right - EDGE,
  };
  const need = (p: TooltipPlacement) =>
    GAP + (p === "top" || p === "bottom" ? size.height : size.width);
  const flip = OPPOSITE[want];
  const side =
    room[want] >= need(want)
      ? want
      : room[flip] >= need(flip) || room[flip] > room[want]
        ? flip
        : want;
  const fit = (v: number, len: number, max: number) =>
    Math.max(EDGE, Math.min(v, max - EDGE - len));
  if (side === "top" || side === "bottom") {
    const x = fit(
      anchor.left + anchor.width / 2 - size.width / 2,
      size.width,
      vw,
    );
    const y = side === "top" ? anchor.top - GAP - size.height : bottom + GAP;
    return { side, x, y, arrow: anchor.left + anchor.width / 2 - x };
  }
  const y = fit(
    anchor.top + anchor.height / 2 - size.height / 2,
    size.height,
    vh,
  );
  const x = side === "left" ? anchor.left - GAP - size.width : right + GAP;
  return { side, x, y, arrow: anchor.top + anchor.height / 2 - y };
}

/** Only one tooltip is open at a time. */
let shown: { el: HTMLElement; close: () => void } | null = null;

const canHover = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(hover: hover)").matches;

/**
 * A 40C3 tooltip: a sharp reversed box with a stepped arrow. Opens on hover (only where
 * the device can hover) and on keyboard focus after `delay`, or on a ~500 ms touch
 * long-press for 2 s; never on a click. Escape closes it. The trigger is described by
 * it (`aria-describedby` → `role="tooltip"`). Shown in the top layer (`popover`) with
 * fixed coordinates, flipped and clamped to stay in the viewport and off its trigger.
 * Events are read on a `display: contents` wrapper, so the trigger keeps its own props.
 */
export function Tooltip({
  content,
  children,
  placement = "top",
  delay = 400,
  className = "",
}: TooltipProps) {
  const id = useId();
  const tip = useRef<HTMLSpanElement>(null);
  const anchor = useRef<Element | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const byTouch = useRef(false);
  const [open, setOpen] = useState(false);
  const described = (children.props as { "aria-describedby"?: string })[
    "aria-describedby"
  ];

  const clear = () => window.clearTimeout(timer.current);
  const show = (wrapper: HTMLElement, ms: number) => {
    anchor.current = wrapper.firstElementChild;
    clear();
    timer.current = window.setTimeout(() => setOpen(true), ms);
  };
  const hide = () => {
    clear();
    byTouch.current = false;
    setOpen(false);
  };
  const close = useEffectEvent(hide);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  useLayoutEffect(() => {
    const el = tip.current;
    const a = anchor.current;
    if (!open || !el || !a) return;
    if (shown && shown.el !== el) shown.close();
    shown = { el, close };
    try {
      el.showPopover?.();
    } catch {
      /* already open, or not connected */
    }
    const position = () => {
      const p = placeTooltip(
        a.getBoundingClientRect(),
        { width: el.offsetWidth, height: el.offsetHeight },
        placement,
        window.innerWidth,
        window.innerHeight,
      );
      el.dataset.side = p.side;
      el.style.left = `${Math.round(p.x)}px`;
      el.style.top = `${Math.round(p.y)}px`;
      el.style.setProperty("--arrow", `${Math.round(p.arrow)}px`);
    };
    position();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    document.addEventListener("keydown", onKey, true);
    const auto = byTouch.current
      ? window.setTimeout(close, TOUCH_SHOW_MS)
      : undefined;
    return () => {
      window.clearTimeout(auto);
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
      document.removeEventListener("keydown", onKey, true);
      if (shown?.el === el) shown = null;
      try {
        el.hidePopover?.();
      } catch {
        /* already closed */
      }
    };
  }, [open, placement]);

  return (
    <span
      className="c40-tooltip-anchor"
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse" && canHover())
          show(e.currentTarget, delay);
      }}
      onPointerLeave={() => {
        if (!byTouch.current) hide();
      }}
      onPointerDown={(e) => {
        hide();
        if (e.pointerType !== "touch") return;
        anchor.current = e.currentTarget.firstElementChild;
        timer.current = window.setTimeout(() => {
          byTouch.current = true;
          setOpen(true);
        }, LONG_PRESS_MS);
      }}
      onPointerUp={() => {
        if (!byTouch.current) clear();
      }}
      onPointerCancel={() => {
        if (!byTouch.current) clear();
      }}
      onContextMenu={(e) => {
        // the long-press opened the tooltip: suppress the system callout menu
        if (byTouch.current) e.preventDefault();
      }}
      onClickCapture={(e) => {
        // ...and the click that ends the long-press: it was for reading, not acting
        if (!byTouch.current) return;
        e.preventDefault();
        e.stopPropagation();
      }}
      onFocus={(e) => {
        let keyboard = true;
        try {
          keyboard = (e.target as Element).matches(":focus-visible");
        } catch {
          /* selector unsupported: treat focus as keyboard focus */
        }
        if (keyboard) show(e.currentTarget, delay);
      }}
      onBlur={hide}
    >
      {cloneElement(children, {
        "aria-describedby": described ? `${described} ${id}` : id,
      } as object)}
      <span
        ref={tip}
        id={id}
        role="tooltip"
        popover="manual"
        className={`c40-tooltip ${className}`}
        data-open={open ? "" : undefined}
      >
        {content}
      </span>
    </span>
  );
}
