import {
  useCallback,
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { IconButton, type IconName } from "./primitives";

/* ---------- Kbd ---------- */
export type KbdProps = ComponentProps<"kbd">;
/** A key cap, for shortcuts and help sheets. */
export function Kbd({ className = "", ...props }: KbdProps) {
  return <kbd className={`c40-kbd ${className}`} {...props} />;
}

/* ---------- Toolbar ---------- */
export type ToolbarProps = ComponentProps<"div"> & { label: string };
/** `role="toolbar"` with one tab stop; Left/Right/Home/End move between its buttons. */
export function Toolbar({
  label,
  className = "",
  onKeyDown,
  ...props
}: ToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label={label}
      className={`c40-toolbar ${className}`}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
        if (event.defaultPrevented || !keys.includes(event.key)) return;
        // skip buttons hidden by CSS (e.g. collapsed tools on narrow screens)
        const buttons = [
          ...event.currentTarget.querySelectorAll<HTMLButtonElement>(
            "button:not(:disabled)",
          ),
        ].filter((b) => b.checkVisibility?.() ?? true);
        const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
        if (at < 0) return;
        event.preventDefault();
        event.stopPropagation();
        const next =
          event.key === "Home"
            ? 0
            : event.key === "End"
              ? buttons.length - 1
              : (at + (event.key === "ArrowRight" ? 1 : -1) + buttons.length) %
                buttons.length;
        buttons[next]?.focus();
      }}
      {...props}
    />
  );
}

/* ---------- ZoomPan ---------- */
export type ZoomPanView = {
  /** 1 = fitted to the viewport. */
  scale: number;
  x: number;
  y: number;
  /** Degrees, multiples of 90. */
  rotation: number;
  /** Rendered pixels per source pixel (1 = actual size). */
  pixelRatio: number;
};
export type ZoomPanHandle = {
  zoomBy: (factor: number, at?: { x: number; y: number }) => void;
  zoomTo: (pixelRatio: number) => void;
  panBy: (dx: number, dy: number) => void;
  rotateBy: (degrees: number) => void;
  fit: () => void;
  view: () => ZoomPanView;
};
export type ZoomPanProps = {
  src: string;
  alt: string;
  ref?: Ref<ZoomPanHandle>;
  onViewChange?: (view: ZoomPanView) => void;
  minScale?: number;
  maxScale?: number;
  className?: string;
  /** Touch/pen swipe on a fitted image: left/right (≥ 60 px) or down (≥ 100 px). */
  onSwipe?: (direction: "left" | "right" | "down") => void;
  /** A tap or click without movement on the empty area around the image. */
  onBackgroundTap?: () => void;
};
type Gesture = {
  x: number;
  y: number;
  multi: boolean;
  onImage: boolean;
  touch: boolean;
};
// `fitted` views are derived from the viewport at render time, so resizes re-centre them.
type View = { s: number; x: number; y: number; r: number; fitted?: boolean };
/**
 * A pannable, zoomable image viewport. Wheel / pinch zoom around the pointer, drag to pan,
 * double-click toggles 2×. Moves are eased unless the user prefers reduced motion.
 */
export function ZoomPan({
  src,
  alt,
  ref,
  onViewChange,
  minScale = 0.25,
  maxScale = 16,
  className = "",
  onSwipe,
  onBackgroundTap,
}: ZoomPanProps) {
  const gesture = useRef<Gesture | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ vw: 0, vh: 0, nw: 0, nh: 0 });
  const [view, setView] = useState<View>({
    s: 1,
    x: 0,
    y: 0,
    r: 0,
    fitted: true,
  });
  const [dragging, setDragging] = useState(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const odd = Math.abs(view.r / 90) % 2 === 1;
  // fitted (scale 1) size of the rotated image's bounding box
  const bw = odd ? size.nh : size.nw;
  const bh = odd ? size.nw : size.nh;
  const fit =
    bw && bh && size.vw ? Math.min(size.vw / bw, size.vh / bh, 1e9) : 1;
  const w0 = bw * fit;
  const h0 = bh * fit;
  const centred = useCallback(
    (s: number, r: number): View => {
      const o = Math.abs(r / 90) % 2 === 1;
      const f =
        size.nw && size.vw
          ? Math.min(
              size.vw / (o ? size.nh : size.nw),
              size.vh / (o ? size.nw : size.nh),
            )
          : 1;
      const w = (o ? size.nh : size.nw) * f;
      const h = (o ? size.nw : size.nh) * f;
      return { s, r, x: (size.vw - w * s) / 2, y: (size.vh - h * s) / 2 };
    },
    [size],
  );
  const clamp = useCallback(
    (v: View): View => {
      const s = Math.min(maxScale, Math.max(minScale, v.s));
      const w = w0 * s;
      const h = h0 * s;
      const keep = 64; // never lose the image off-screen
      const x =
        w <= size.vw
          ? (size.vw - w) / 2
          : Math.min(keep, Math.max(size.vw - w - keep, v.x));
      const y =
        h <= size.vh
          ? (size.vh - h) / 2
          : Math.min(keep, Math.max(size.vh - h - keep, v.y));
      return { ...v, s, x, y };
    },
    [w0, h0, size, minScale, maxScale],
  );
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () =>
      setSize((s) => ({ ...s, vw: el.clientWidth, vh: el.clientHeight }));
    if (typeof ResizeObserver === "undefined") {
      const frame = window.setTimeout(measure, 0);
      window.addEventListener("resize", measure);
      return () => {
        window.clearTimeout(frame);
        window.removeEventListener("resize", measure);
      };
    }
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const from = useCallback(
    (v: View) => (v.fitted ? centred(1, v.r) : v),
    [centred],
  );
  const live = from(view);
  const zoomBy = useCallback(
    (factor: number, at?: { x: number; y: number }) =>
      setView((v0) => {
        const v = from(v0);
        const p = at ?? { x: size.vw / 2, y: size.vh / 2 };
        const s = Math.min(maxScale, Math.max(minScale, v.s * factor));
        const k = s / v.s;
        return clamp({
          ...v,
          s,
          x: p.x - (p.x - v.x) * k,
          y: p.y - (p.y - v.y) * k,
          fitted: false,
        });
      }),
    [clamp, from, size, minScale, maxScale],
  );
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomBy(Math.exp(-e.deltaY * 0.0015), {
        x: e.clientX - r.left,
        y: e.clientY - r.top,
      });
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [zoomBy]);
  const pixelRatio = size.nw ? (w0 * live.s) / (odd ? size.nh : size.nw) : 1;
  useEffect(() => {
    onViewChange?.({
      scale: live.s,
      x: live.x,
      y: live.y,
      rotation: live.r,
      pixelRatio,
    });
  }, [live.s, live.x, live.y, live.r, pixelRatio, onViewChange]);
  const pan = useCallback(
    (dx: number, dy: number) =>
      setView((v0) => {
        const v = from(v0);
        return clamp({ ...v, x: v.x + dx, y: v.y + dy, fitted: false });
      }),
    [clamp, from],
  );
  useImperativeHandle(
    ref,
    () => ({
      zoomBy,
      zoomTo: (ratio) => zoomBy(ratio / pixelRatio),
      panBy: pan,
      rotateBy: (deg) =>
        setView((v) => ({ ...v, s: 1, r: v.r + deg, fitted: true })),
      fit: () => setView((v) => ({ ...v, s: 1, fitted: true })),
      view: () => ({
        scale: live.s,
        x: live.x,
        y: live.y,
        rotation: live.r,
        pixelRatio,
      }),
    }),
    [zoomBy, pan, live, pixelRatio],
  );
  return (
    <div
      ref={box}
      className={`c40-zoompan${dragging ? " is-dragging" : ""} ${className}`}
      onPointerDown={(e) => {
        if (gesture.current && pointers.current.size)
          gesture.current.multi = true;
        else
          gesture.current = {
            x: e.clientX,
            y: e.clientY,
            multi: false,
            onImage: (e.target as Element).tagName === "IMG",
            touch: e.pointerType !== "mouse",
          };
        e.currentTarget.setPointerCapture?.(e.pointerId);
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        setDragging(true);
      }}
      onPointerMove={(e) => {
        const prev = pointers.current.get(e.pointerId);
        if (!prev) return;
        const all = [...pointers.current.values()];
        if (all.length === 2) {
          // pinch: zoom by the change in finger distance, around their midpoint
          const other = all.find((p) => p !== prev)!;
          const before = Math.hypot(prev.x - other.x, prev.y - other.y);
          const after = Math.hypot(e.clientX - other.x, e.clientY - other.y);
          const r = e.currentTarget.getBoundingClientRect();
          if (before > 0)
            zoomBy(after / before, {
              x: (e.clientX + other.x) / 2 - r.left,
              y: (e.clientY + other.y) / 2 - r.top,
            });
        } else {
          pan(e.clientX - prev.x, e.clientY - prev.y);
        }
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }}
      onPointerUp={(e) => {
        pointers.current.delete(e.pointerId);
        if (pointers.current.size) return;
        setDragging(false);
        const g = gesture.current;
        gesture.current = null;
        if (!g || g.multi || live.s > 1.01) return;
        const dx = e.clientX - g.x;
        const dy = e.clientY - g.y;
        if (g.touch && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy))
          onSwipe?.(dx < 0 ? "left" : "right");
        else if (g.touch && dy > 100 && dy > Math.abs(dx)) onSwipe?.("down");
        else if (Math.abs(dx) < 6 && Math.abs(dy) < 6 && !g.onImage)
          onBackgroundTap?.();
      }}
      onPointerCancel={(e) => {
        pointers.current.delete(e.pointerId);
        if (!pointers.current.size) {
          setDragging(false);
          gesture.current = null;
        }
      }}
      onDoubleClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        if (live.s > 1.01) setView((v) => ({ ...v, s: 1, fitted: true }));
        else zoomBy(2, { x: e.clientX - r.left, y: e.clientY - r.top });
      }}
    >
      <div
        className="c40-zoompan-layer"
        style={{
          width: w0,
          height: h0,
          transform: `translate(${live.x}px, ${live.y}px) scale(${live.s})`,
        }}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          onLoad={(e) => {
            const nw = e.currentTarget.naturalWidth || 1000;
            const nh = e.currentTarget.naturalHeight || 1000;
            setSize((s) => ({ ...s, nw, nh }));
          }}
          style={{
            width: odd ? h0 : w0,
            height: odd ? w0 : h0,
            transform: `translate(-50%, -50%) rotate(${view.r}deg)`,
          }}
        />
      </div>
    </div>
  );
}

/* ---------- Lightbox ---------- */
export type LightboxItem = {
  src: string;
  alt: string;
  title?: string;
  caption?: ReactNode;
  /** Full-size / original URL for download, open and copy-link; defaults to `src`. */
  href?: string;
};
export type LightboxProps = {
  items: readonly LightboxItem[];
  /** Index of the open item, or `null` when closed. */
  index: number | null;
  onIndexChange: (index: number | null) => void;
  label?: string;
};
type Mode = "NORMAL" | "COMMAND" | "HELP";
/** Built-in strings of the Lightbox chrome and `:help` (swap for a locale). */
export const lightboxCopy = {
  label: "Image viewer",
  tools: "Image tools",
  more: "More tools",
  close: "Close viewer",
  closeTitle: "Close (q)",
  shortcuts: "Keyboard shortcuts",
  /** Tool button names by action. */
  actions: {
    prev: "Previous image",
    next: "Next image",
    out: "Zoom out",
    in: "Zoom in",
    fit: "Fit to screen",
    rotate: "Rotate",
    yank: "Copy image",
    "yank-link": "Copy link",
    download: "Download",
    open: "Open original",
    fullscreen: "Fullscreen",
    help: "Keyboard shortcuts",
  } as Record<string, string>,
  /** `:help` rows: keys (separated by two spaces) and what they do. */
  keys: [] as [string, string][],
};
const KEYS: [string, string][] = [
  ["j  n  ]  /  k  p  [", "next / previous image"],
  ["l  /  h", "jump 10 images forward / back (stops at the ends)"],
  [
    "←  ↓  ↑  →  /  H  J  K  L",
    "pan a zoomed image (← → change image when fitted)",
  ],
  ["gg  /  G", "first / last image"],
  ["+  =  /  -", "zoom in / out (wheel, pinch, double-click too)"],
  ["0  /  1", "fit / actual pixels"],
  ["r  /  R", "rotate clockwise / back"],
  ["y  /  Y", "yank image / yank link"],
  ["d  /  o", "download / open original"],
  ["f", "fullscreen"],
  ["3j  2l  5+  …", "counts repeat a motion"],
  [":", "command line — :q  :w  :y  :42  :zoom 200  :fit  :help"],
  ["?", "this help"],
  ["q  Esc", "close"],
];
lightboxCopy.keys = KEYS;

async function copyImage(url: string) {
  const blob = await (await fetch(url)).blob();
  let png = blob;
  if (blob.type !== "image/png") {
    const img = new Image();
    img.src = URL.createObjectURL(blob);
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.naturalWidth || 1000;
    c.height = img.naturalHeight || 1000;
    c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(img.src);
    png = await new Promise<Blob>((ok, fail) =>
      c.toBlob((b) => (b ? ok(b) : fail(new Error("encode"))), "image/png"),
    );
  }
  await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
}
const nameOf = (url: string) =>
  decodeURIComponent(url.split(/[?#]/)[0]?.split("/").pop() || "image");

/**
 * A modal image viewer: smooth zoom and pan, vim-style keys with counts and a `:` command
 * line, a top bar of labelled icon buttons, clipboard copy, download and a status line.
 */
export function Lightbox({
  items,
  index,
  onIndexChange,
  label = lightboxCopy.label,
}: LightboxProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const zp = useRef<ZoomPanHandle>(null);
  const cmdInput = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<Mode>("NORMAL");
  const [message, setMessage] = useState("");
  const [command, setCommand] = useState("");
  const [view, setView] = useState<ZoomPanView | null>(null);
  const [more, setMore] = useState(false);
  const pending = useRef("");
  // mirrors `mode` synchronously, so keys typed right after ":" land in the command line
  const commandMode = useRef(false);
  const commandText = useRef("");
  const open = index !== null && !!items[index];
  const item = open ? items[index] : undefined;
  const at = index ?? 0;
  const total = items.length;

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal?.();
      d.focus(); // keys go to the viewer, not the first toolbar button
    }
    if (!open && d.open) d.close?.();
  }, [open]);

  // While open: lock page scroll, and push a history entry so browser/Android Back closes.
  const closeFromHistory = useEffectEvent(() => onIndexChange(null));
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = "hidden";
    const h = window.history;
    const token = Math.random().toString(36).slice(2);
    const mine = () =>
      (h.state as { c40Lightbox?: string } | null)?.c40Lightbox;
    const base =
      h.state && typeof h.state === "object" ? (h.state as object) : {};
    try {
      // a still-pending entry from a just-closed viewer is reused, not stacked
      if (mine()) h.replaceState({ ...base, c40Lightbox: token }, "");
      else h.pushState({ ...base, c40Lightbox: token }, "");
    } catch {
      /* history unavailable (sandboxed frame) */
    }
    const onPop = () => {
      if (mine() !== token) closeFromHistory();
    };
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      html.style.overflow = overflow;
      // closed from the UI: drop our entry, unless a new viewer already took it over
      window.setTimeout(() => {
        if (mine() === token) h.back();
      }, 0);
    };
  }, [open]);

  const go = useCallback(
    (to: number) => {
      if (!total) return;
      onIndexChange(((to % total) + total) % total);
    },
    [total, onIndexChange],
  );
  const close = useCallback(() => {
    commandMode.current = false;
    setMode("NORMAL");
    setMessage("");
    setMore(false);
    onIndexChange(null);
  }, [onIndexChange]);
  /** Jumps clamp at the first and last image instead of wrapping. */
  const jump = (to: number) =>
    total && onIndexChange(Math.min(total - 1, Math.max(0, to)));
  const say = (text: string) => setMessage(text);
  const raw = item ? (item.href ?? item.src) : "";
  let url = raw;
  try {
    url = new URL(raw, document.baseURI).href;
  } catch {
    /* keep the relative URL */
  }

  const act = async (name: string, count = 1) => {
    const z = zp.current;
    const fitted = (view?.scale ?? 1) <= 1.001;
    const step = 80 * count;
    switch (name) {
      case "next":
        return go(at + count);
      case "prev":
        return go(at - count);
      case "first":
        return go(0);
      case "last":
        return go(total - 1);
      case "next10":
        return jump(at + 10 * count);
      case "prev10":
        return jump(at - 10 * count);
      case "left":
        return fitted ? go(at - count) : z?.panBy(step, 0);
      case "right":
        return fitted ? go(at + count) : z?.panBy(-step, 0);
      case "pan-left":
        return z?.panBy(step, 0);
      case "pan-right":
        return z?.panBy(-step, 0);
      case "up":
        return z?.panBy(0, step);
      case "down":
        return z?.panBy(0, -step);
      case "in":
        return z?.zoomBy(1.25 ** count);
      case "out":
        return z?.zoomBy(0.8 ** count);
      case "fit":
        return z?.fit();
      case "actual":
        return z?.zoomTo(1);
      case "rotate":
        return z?.rotateBy(90 * count);
      case "unrotate":
        return z?.rotateBy(-90 * count);
      case "yank":
        try {
          await copyImage(item?.href ?? item?.src ?? "");
          return say(`yanked image ${nameOf(url)}`);
        } catch {
          return say("E: clipboard unavailable — use d to download");
        }
      case "yank-link":
        try {
          await navigator.clipboard.writeText(url);
          return say(`yanked ${url}`);
        } catch {
          return say("E: clipboard unavailable");
        }
      case "download": {
        const a = document.createElement("a");
        a.href = url;
        a.download = nameOf(url);
        a.click();
        return say(`"${nameOf(url)}" written`);
      }
      case "open":
        window.open(url, "_blank", "noopener");
        return;
      case "fullscreen":
        if (document.fullscreenElement) await document.exitFullscreen?.();
        else
          await dialog.current
            ?.requestFullscreen?.()
            .catch(() => say("E: fullscreen unavailable"));
        return;
      case "help":
        return setMode((m) => (m === "HELP" ? "NORMAL" : "HELP"));
      case "close":
        return close();
    }
  };

  const run = (line: string) => {
    const [cmd = "", arg] = line.trim().replace(/^:/, "").split(/\s+/);
    if (/^\d+$/.test(cmd)) return go(Number(cmd) - 1);
    const map: Record<string, string> = {
      q: "close",
      quit: "close",
      "q!": "close",
      wq: "download",
      x: "close",
      w: "download",
      y: "yank",
      yank: "yank",
      fit: "fit",
      rot: "rotate",
      next: "next",
      n: "next",
      prev: "prev",
      N: "prev",
      help: "help",
      h: "help",
      fullscreen: "fullscreen",
      open: "open",
    };
    if (cmd === "zoom" && arg && Number(arg) > 0)
      return zp.current?.zoomTo(Number(arg) / 100);
    if (map[cmd]) return act(map[cmd]!);
    say(`E492: Not an editor command: ${cmd}`);
  };

  const onKey = (e: ReactKeyboardEvent) => {
    if (commandMode.current) {
      // keys typed before the command input has focus still belong to the command
      if (e.target !== cmdInput.current) {
        if (e.key.length === 1) {
          e.preventDefault();
          commandText.current += e.key;
          setCommand(commandText.current);
        } else if (e.key === "Enter") {
          e.preventDefault();
          commandMode.current = false;
          setMode("NORMAL");
          run(commandText.current);
        }
      }
      return;
    }
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (
      (e.target as HTMLElement).closest?.('[role="toolbar"]') &&
      ["ArrowLeft", "ArrowRight", "Home", "End", "Enter", " "].includes(e.key)
    )
      return;
    const k = e.key;
    if (k === "Escape") {
      e.preventDefault();
      if (mode === "HELP") return setMode("NORMAL");
      return close();
    }
    if (/^[1-9]$/.test(k) || (k === "0" && pending.current.match(/^\d+$/))) {
      pending.current += k;
      e.preventDefault();
      return;
    }
    const count = Number(pending.current.match(/^\d+/)?.[0] ?? 1) || 1;
    const prefix = pending.current.replace(/^\d+/, "");
    pending.current = "";
    const keys: Record<string, string> = {
      j: "next",
      k: "prev",
      l: "next10",
      h: "prev10",
      ArrowLeft: "left",
      ArrowRight: "right",
      ArrowUp: "up",
      ArrowDown: "down",
      H: "pan-left",
      L: "pan-right",
      K: "up",
      J: "down",
      n: "next",
      "]": "next",
      p: "prev",
      "[": "prev",
      G: "last",
      "+": "in",
      "=": "in",
      "-": "out",
      "0": "fit",
      r: "rotate",
      R: "unrotate",
      y: "yank",
      Y: "yank-link",
      d: "download",
      o: "open",
      f: "fullscreen",
      "?": "help",
      q: "close",
    };
    if (k === "g") {
      e.preventDefault();
      if (prefix === "g") return act("first");
      pending.current = "g";
      return;
    }
    if (k === ":") {
      e.preventDefault();
      commandMode.current = true;
      commandText.current = ":";
      setMode("COMMAND");
      setCommand(":");
      setTimeout(() => cmdInput.current?.focus(), 0);
      return;
    }
    if (count > 1 && k === "1") return;
    const name = k === "1" && count === 1 ? "actual" : keys[k];
    if (!name) return;
    e.preventDefault();
    void act(name, count);
  };

  // [icon, key, action, essential] — non-essential tools fold behind "More tools"
  // on narrow screens.
  const tools: [IconName, string, string, boolean][] = [
    ["chevron-left", "k", "prev", true],
    ["chevron-right", "j", "next", true],
    ["zoom-out", "-", "out", true],
    ["zoom-in", "+", "in", true],
    ["scan", "0", "fit", true],
    ["rotate-cw", "r", "rotate", false],
    ["copy", "y", "yank", false],
    ["link", "Y", "yank-link", false],
    ["download", "d", "download", false],
    ["external-link", "o", "open", false],
    ["expand", "f", "fullscreen", false],
    ["keyboard", "?", "help", false],
  ];
  const buttons = tools.map(
    ([icon, key, action, essential]) =>
      [
        icon,
        lightboxCopy.actions[action] ?? action,
        key,
        action,
        essential,
      ] as const,
  );
  return (
    <dialog
      ref={dialog}
      className="c40-lightbox"
      tabIndex={-1}
      aria-label={item?.title ? `${label}: ${item.title}` : label}
      onCancel={(e) => {
        e.preventDefault();
        if (mode === "HELP") setMode("NORMAL");
        else if (mode !== "COMMAND") close();
      }}
      onKeyDown={onKey}
    >
      {item && (
        <>
          <div className="c40-lightbox-bar" data-more={more ? "" : undefined}>
            <p className="c40-lightbox-title">
              <span className="c40-lightbox-fig">
                FIG. {String(at + 1).padStart(2, "0")}/
                {String(total).padStart(2, "0")}
              </span>
              <span>{item.title ?? nameOf(item.src)}</span>
            </p>
            <Toolbar label={lightboxCopy.tools}>
              {buttons.map(([icon, name, key, action, essential]) => (
                <IconButton
                  key={action}
                  className={essential ? "" : "c40-lightbox-extra"}
                  variant="outline"
                  icon={icon}
                  label={name}
                  title={`${name} (${key})`}
                  aria-keyshortcuts={key}
                  aria-pressed={action === "help" ? mode === "HELP" : undefined}
                  onClick={() => act(action)}
                />
              ))}
              <IconButton
                variant="outline"
                icon="ellipsis"
                label={lightboxCopy.more}
                className="c40-lightbox-more"
                aria-expanded={more}
                onClick={() => setMore((m) => !m)}
              />
            </Toolbar>
            <IconButton
              icon="x"
              label={lightboxCopy.close}
              title={lightboxCopy.closeTitle}
              className="c40-lightbox-close"
              aria-keyshortcuts="q Escape"
              onClick={close}
            />
          </div>
          <ZoomPan
            key={item.src}
            ref={zp}
            src={item.src}
            alt={item.alt}
            onViewChange={setView}
            className="c40-lightbox-stage"
            onSwipe={(d) =>
              d === "down" ? close() : go(at + (d === "left" ? 1 : -1))
            }
            onBackgroundTap={close}
          />
          {item.caption && (
            <p className="c40-lightbox-caption">{item.caption}</p>
          )}
          {mode === "HELP" && (
            <section
              className="c40-lightbox-help"
              // scrolls on small screens, so it must be reachable by keyboard (axe)
              // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
              tabIndex={0}
              aria-label={lightboxCopy.shortcuts}
            >
              <h2>:help viewer</h2>
              <dl>
                {lightboxCopy.keys.map(([keys, what]) => (
                  <div key={keys}>
                    <dt>
                      {keys.split(/\s{2,}/).map((k) => (
                        <Kbd key={k}>{k}</Kbd>
                      ))}
                    </dt>
                    <dd>{what}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          <div className="c40-lightbox-status">
            {mode === "COMMAND" ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  commandMode.current = false;
                  setMode("NORMAL");
                  run(command);
                  dialog.current?.focus();
                }}
              >
                <label
                  className="c40-visually-hidden"
                  htmlFor="c40-lightbox-cmd"
                >
                  Command
                </label>
                <input
                  id="c40-lightbox-cmd"
                  ref={cmdInput}
                  value={command}
                  autoComplete="off"
                  spellCheck={false}
                  onChange={(e) => {
                    if (!e.target.value.startsWith(":")) {
                      commandMode.current = false;
                      setMode("NORMAL");
                      dialog.current?.focus();
                    } else {
                      commandText.current = e.target.value;
                      setCommand(e.target.value);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      e.preventDefault();
                      e.stopPropagation();
                      commandMode.current = false;
                      setMode("NORMAL");
                      dialog.current?.focus();
                    }
                  }}
                />
              </form>
            ) : (
              <>
                <span className="c40-lightbox-mode">-- {mode} --</span>
                <span role="status" className="c40-lightbox-msg">
                  {message}
                </span>
                {!message && (
                  <span className="c40-lightbox-hint" aria-hidden="true">
                    j/k next/prev · h/l ±10 · HJKL pan · ? help
                  </span>
                )}
              </>
            )}
            <span className="c40-lightbox-pos">
              {at + 1}/{total} · {Math.round((view?.pixelRatio ?? 1) * 100)}%
              {view?.rotation
                ? ` · ${((view.rotation % 360) + 360) % 360}°`
                : ""}
            </span>
          </div>
        </>
      )}
    </dialog>
  );
}

/* ---------- useLightbox ---------- */
/** State + trigger props for a set of thumbnails: `<button {...trigger(i)}>` opens item i. */
export function useLightbox(count: number) {
  const [index, setIndex] = useState<number | null>(null);
  return {
    index,
    onIndexChange: setIndex,
    trigger: (i: number) => ({
      type: "button" as const,
      "aria-haspopup": "dialog" as const,
      onClick: () => i < count && setIndex(i),
    }),
  };
}
