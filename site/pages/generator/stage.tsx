// The preview: drag-to-move surface over the big citizen ("Move" mode).
import { useRef, type ReactNode } from "react";
import {
  transformLimits,
  type CitizenSpec,
  type LayerTransform,
} from "../../../src";
import { isLayer, withFrame, withTransform, type ItemId } from "./model";

const clampTo = (v: number, { min, max }: { min: number; max: number }) =>
  Math.round(Math.min(max, Math.max(min, v)));

type Drag = {
  id: number;
  px: number;
  py: number;
  width: number;
  base: LayerTransform;
  frame: LayerTransform;
};

/**
 * While `enabled`, a pointer drag on the preview moves the selected layer (or the
 * whole citizen for "scene"). Pointer px become 1000-canvas units, undoing the
 * frame's zoom/rotation/mirror for layers inside it. Frames are rAF-batched, and
 * one drag is one undo step. The XYPad in the inspector is the keyboard twin.
 */
export function DragSurface({
  enabled,
  target,
  spec,
  live,
  end,
  onActive,
  children,
}: {
  enabled: boolean;
  target: ItemId;
  spec: CitizenSpec;
  live: (fn: (s: CitizenSpec) => CitizenSpec) => void;
  end: () => void;
  onActive: (active: boolean) => void;
  children: ReactNode;
}) {
  const drag = useRef<Drag | null>(null);
  const raf = useRef(0);
  const pending = useRef<LayerTransform | null>(null);
  const movable = enabled && target !== "colours";

  const apply = (xy: LayerTransform) =>
    live((s) =>
      target === "scene"
        ? withFrame(s, xy)
        : isLayer(target)
          ? withTransform(s, target, xy)
          : s,
    );
  const flush = () => {
    cancelAnimationFrame(raf.current);
    raf.current = 0;
    if (pending.current) apply(pending.current);
    pending.current = null;
  };
  const position = (e: React.PointerEvent, d: Drag): LayerTransform => {
    let dx = ((e.clientX - d.px) * 1000) / d.width;
    let dy = ((e.clientY - d.py) * 1000) / d.width;
    if (target !== "scene") {
      // into the frame's own coordinates
      const a = (-(d.frame.rotate ?? 0) * Math.PI) / 180;
      const k = d.frame.scale ?? 1;
      [dx, dy] = [
        (dx * Math.cos(a) - dy * Math.sin(a)) / k,
        (dx * Math.sin(a) + dy * Math.cos(a)) / k,
      ];
      if (d.frame.flip) dx = -dx;
    }
    if (e.shiftKey) {
      if (Math.abs(dx) > Math.abs(dy)) dy = 0;
      else dx = 0;
    }
    return {
      x: clampTo((d.base.x ?? 0) + dx, transformLimits.x),
      y: clampTo((d.base.y ?? 0) + dy, transformLimits.y),
    };
  };

  return (
    <div
      className="gen-drag"
      data-move={movable ? "" : undefined}
      onPointerDown={(e) => {
        if (!movable || e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture?.(e.pointerId);
        const base =
          target === "scene"
            ? (spec.frame ?? {})
            : isLayer(target)
              ? (spec.transforms?.[target] ?? {})
              : {};
        drag.current = {
          id: e.pointerId,
          px: e.clientX,
          py: e.clientY,
          width: e.currentTarget.getBoundingClientRect().width || 1,
          base,
          frame: spec.frame ?? {},
        };
        onActive(true);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        pending.current = position(e, d);
        if (!raf.current)
          raf.current = requestAnimationFrame(() => {
            raf.current = 0;
            if (pending.current) apply(pending.current);
            pending.current = null;
          });
      }}
      onPointerUp={(e) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        pending.current = position(e, d);
        flush();
        drag.current = null;
        onActive(false);
        end();
      }}
      onPointerCancel={() => {
        if (!drag.current) return;
        flush();
        drag.current = null;
        onActive(false);
        end();
      }}
    >
      {children}
    </div>
  );
}
