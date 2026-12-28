'use client';

/**
 * Bringing one section of the panel closer: a double-click on bare panel fills the panel's own space with that section.
 *
 * Only the SVG's `viewBox` moves, so everything on the panel works as it did, bigger, and nothing around it is laid out
 * again. The part shown keeps the panel's proportions, so some of the neighbouring sections show beside it.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent, PointerEvent, RefObject, SVGAttributes } from 'react';
import { pendingStore, spotStore } from '@/components/app/synth/stores';
import { lessMovement } from '@/components/app/ui/less-movement';
import type { SynthDef, ViewRect } from '@/lib/app/synths/contract';

/** At least this much closer, even for a section nearly as big as the panel; at most this, for a tiny one. */
const MIN = 1.6;
const MAX = 4;
/** Room left round a section, as a share of its size. */
const ROOM = 0.06;
const GLIDE_MS = 320;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const boxOf = (r: ViewRect) => `${r.x} ${r.y} ${r.w} ${r.h}`;
const holds = (r: ViewRect, p: { x: number; y: number }) =>
  p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

/** `r` kept on the face. */
const onFace = (r: ViewRect, face: ViewRect): ViewRect => ({
  ...r,
  x: clamp(r.x, face.x, face.x + face.w - r.w),
  y: clamp(r.y, face.y, face.y + face.h - r.h),
});

/** The part of the face to show for a double-click at `p`: the smallest section there, or what is round it. */
export function closeUp(def: SynthDef, face: ViewRect, p: { x: number; y: number }): ViewRect {
  const rect = def.areas
    .flatMap((a) => a.rects)
    .filter((r) => holds(r, p))
    .sort((a, b) => a.w * a.h - b.w * b.h)[0] ?? { x: p.x, y: p.y, w: 0, h: 0 };
  const need = Math.max(rect.w / face.w, rect.h / face.h) * (1 + ROOM * 2);
  const share = clamp(need, 1 / MAX, 1 / MIN);
  const w = face.w * share;
  const h = face.h * share;
  // Centred on the section, or where it does not all fit that way, on the pointer.
  const x = rect.w > w ? p.x : rect.x + rect.w / 2;
  const y = rect.h > h ? p.y : rect.y + rect.h / 2;
  return onFace({ x: x - w / 2, y: y - h / 2, w, h }, face);
}

/** Whether a press is on bare panel: every control, jack and cable has a pointer of its own. */
const isBare = (t: EventTarget) =>
  t instanceof Element && ['auto', 'default', 'move'].includes(getComputedStyle(t).cursor);

export function useSectionZoom(
  svgRef: RefObject<SVGSVGElement | null>,
  def: SynthDef,
  face: ViewRect,
  on: boolean
): {
  close: boolean;
  whole: () => void;
  handlers: SVGAttributes<SVGSVGElement>;
} {
  const [close, setClose] = useState(false);
  const goal = useRef<ViewRect | null>(null); // where it is going, or is; null for the whole panel
  const drawn = useRef<ViewRect>(face);
  const frame = useRef(0);
  const drag = useRef<{ x: number; y: number; from: ViewRect } | null>(null);
  const { x, y, w, h } = face;

  const draw = useCallback(
    (r: ViewRect) => {
      drawn.current = r;
      svgRef.current?.setAttribute('viewBox', boxOf(r));
    },
    [svgRef]
  );
  const go = useCallback(
    (to: ViewRect | null, glide = true) => {
      const end = to ?? { x, y, w, h };
      goal.current = to;
      setClose(!!to);
      cancelAnimationFrame(frame.current);
      if (!glide || lessMovement()) {
        draw(end);
        return;
      }
      const from = drawn.current;
      const t0 = performance.now();
      const step = (t: number) => {
        const k = clamp((t - t0) / GLIDE_MS, 0, 1);
        const e = 1 - (1 - k) ** 3;
        const mix = (a: number, b: number) => a + (b - a) * e;
        draw({
          x: mix(from.x, end.x),
          y: mix(from.y, end.y),
          w: mix(from.w, end.w),
          h: mix(from.h, end.h),
        });
        if (k < 1) frame.current = requestAnimationFrame(step);
      };
      frame.current = requestAnimationFrame(step);
    },
    [draw, x, y, w, h]
  );

  // Another synth or layout is shown whole.
  useEffect(() => {
    go(null, false);
    return () => cancelAnimationFrame(frame.current);
  }, [go, def]);

  useEffect(() => {
    if (!close) return undefined;
    const pan = (dx: number, dy: number) => {
      const r = goal.current;
      if (r) go(onFace({ ...r, x: r.x + dx * r.w, y: r.y + dy * r.h }, { x, y, w, h }));
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || document.querySelector('[role="menu"], [role="dialog"]')) return;
      if (e.key === 'Escape' && !pendingStore.get()) {
        e.preventDefault();
        go(null);
        return;
      }
      const at = document.activeElement;
      if (at && at !== document.body) return; // the arrows are the control's
      const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
        e.key
      ];
      if (!by) return;
      e.preventDefault();
      pan(by[0] * 0.6, by[1] * 0.6);
    };
    // What a search or the tour points at may be out of sight.
    const off = spotStore.subscribe(() => {
      if (spotStore.get()) go(null);
    });
    window.addEventListener('keydown', onKey, true);
    return () => {
      off();
      window.removeEventListener('keydown', onKey, true);
    };
  }, [close, go, x, y, w, h]);

  const onDoubleClick = (e: MouseEvent<SVGSVGElement>) => {
    const m = svgRef.current?.getScreenCTM();
    if (!m || !isBare(e.target)) return;
    e.preventDefault();
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const to = closeUp(def, face, p);
    const now = goal.current;
    // The section already shown: back to the whole panel.
    go(now && boxOf(now) === boxOf(to) ? null : to);
  };
  const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    drag.current =
      goal.current && e.button === 0 && e.pointerType === 'mouse' && isBare(e.target)
        ? { x: e.clientX, y: e.clientY, from: drawn.current }
        : null;
  };
  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    const px = svgRef.current?.getScreenCTM()?.a;
    if (!d || !px) return;
    if (!e.buttons) {
      drag.current = null;
      return;
    }
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) return;
    go(
      onFace(
        { ...d.from, x: d.from.x - (e.clientX - d.x) / px, y: d.from.y - (e.clientY - d.y) / px },
        face
      ),
      false
    );
  };

  return {
    close,
    whole: () => go(null),
    handlers: on
      ? {
          onDoubleClick,
          onPointerDownCapture: onPointerDown,
          onPointerMoveCapture: onPointerMove,
        }
      : {},
  };
}
