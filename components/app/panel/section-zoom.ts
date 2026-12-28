'use client';

/**
 * Bringing one section of the panel closer: a click on bare panel fills the panel's own space with that section.
 *
 * Only the SVG's `viewBox` moves, so everything on the panel works as it did, bigger, and nothing around it is laid out
 * again. The part shown keeps the panel's proportions, so some of the neighbouring sections show beside it.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent, PointerEvent, RefObject, SVGAttributes } from 'react';
import { litStore, pendingStore, spotStore } from '@/components/app/synth/stores';
import { lessMovement } from '@/components/app/ui/less-movement';
import { controlMap, jackMap } from '@/lib/app/synths/lib/patch';
import type { SynthDef, ViewRect } from '@/lib/app/synths/contract';

/** At least this much closer, even for a section nearly as big as the panel, and at most this. */
const MIN = 1.5;
const MAX = 3;
/** How big a knob is let get on the screen, in px: easy to read and turn, with its neighbours still in sight. */
const KNOB_PX = 60;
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

/** The smallest section at `p`; null where there is none. */
const sectionAt = (def: SynthDef, p: { x: number; y: number }): ViewRect | null =>
  def.areas
    .flatMap((a) => a.rects)
    .filter((r) => holds(r, p))
    .sort((a, b) => a.w * a.h - b.w * b.h)[0] ?? null;

/** The most a panel is brought closer, drawn whole at `px` to the panel unit: till its usual knob is `KNOB_PX` across. */
export function closest(def: SynthDef, px: number): number {
  const knobs = def.controls
    .flatMap((c) => (c.type === 'knob' ? c.r * 2 : []))
    .sort((a, b) => a - b);
  // A panel of sliders and buttons has too few to say: a common knob's share of the width.
  const usual = knobs.length > 4 ? knobs[knobs.length >> 1] : def.view.w * 0.022;
  return clamp(KNOB_PX / (usual * (px || 1)), MIN, MAX);
}

/** The part of the face to show for a click at `p`: the smallest section there, or what is round it. */
export function closeUp(
  def: SynthDef,
  face: ViewRect,
  p: { x: number; y: number },
  most = MAX
): ViewRect {
  const rect = sectionAt(def, p) ?? { x: p.x, y: p.y, w: 0, h: 0 };
  const need = Math.max(rect.w / face.w, rect.h / face.h) * (1 + ROOM * 2);
  const share = clamp(need, 1 / most, 1 / MIN);
  const w = face.w * share;
  const h = face.h * share;
  // Centred on the section, or where it does not all fit that way, on the pointer.
  const x = rect.w > w ? p.x : rect.x + rect.w / 2;
  const y = rect.h > h ? p.y : rect.y + rect.h / 2;
  return onFace({ x: x - w / 2, y: y - h / 2, w, h }, face);
}

/** The pointer over bare panel: a click there brings the section closer; once it is close, the panel can be dragged. */
const BARE = 'zoom-in';
const NEAR = 'move';
/** How far a press can wander and still be a click, in px. */
const SLOP = 4;

/** Whether a press is on bare panel: a control or jack has a role, and a cable a pointer of its own. */
const isBare = (t: EventTarget) =>
  t instanceof Element &&
  // The first thing with a role is the panel itself.
  t.closest('[role], .kys-hit') instanceof SVGSVGElement &&
  ['auto', 'default', BARE, NEAR].includes(getComputedStyle(t).cursor);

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
  const shown = useRef<ViewRect | null>(null); // the section last brought closer
  const drawn = useRef<ViewRect>(face);
  const frame = useRef(0);
  // The press on bare panel, until the next: where it began, and whether it has become a drag.
  const press = useRef<{ x: number; y: number; from: ViewRect; moved: boolean } | null>(null);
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
    // What a search, the tour or a lesson points at may be out of sight: the whole panel is shown for it.
    const off = [
      spotStore.subscribe(() => {
        if (spotStore.get()) go(null);
      }),
      litStore.subscribe(() => {
        const r = goal.current;
        const at = litStore.get().flatMap((id) => controlMap(def)[id] ?? jackMap(def)[id] ?? []);
        if (r && at.some((c) => !holds(r, c))) go(null);
      }),
    ];
    window.addEventListener('keydown', onKey, true);
    return () => {
      off.forEach((f) => f());
      window.removeEventListener('keydown', onKey, true);
    };
  }, [close, go, def, x, y, w, h]);

  const onClick = (e: MouseEvent<SVGSVGElement>) => {
    const p = press.current;
    press.current = null;
    const m = svgRef.current?.getScreenCTM();
    // A click that began on a control, ended a drag, puts down a cable or is the second of a double-click is not for this.
    if (!m || !p || p.moved || e.detail > 1 || pendingStore.get() || !isBare(e.target)) return;
    const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    // As drawn whole: the panel's own width does not change as it comes closer.
    const px = (m.a * drawn.current.w) / face.w;
    const to = closeUp(def, face, at, closest(def, px));
    // The section already shown: back to the whole panel.
    const section = sectionAt(def, at);
    const again = goal.current && section === shown.current;
    shown.current = section;
    go(again ? null : to);
  };
  const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    // Not a finger, which swipes the panel and taps it to put things away.
    press.current =
      e.button === 0 && e.pointerType !== 'touch' && isBare(e.target)
        ? { x: e.clientX, y: e.clientY, from: drawn.current, moved: false }
        : null;
  };
  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    const p = press.current;
    if (!p || !e.buttons) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (!p.moved && Math.hypot(dx, dy) < SLOP) return;
    p.moved = true;
    const px = svgRef.current?.getScreenCTM()?.a;
    if (!px || !goal.current) return;
    go(onFace({ ...p.from, x: p.from.x - dx / px, y: p.from.y - dy / px }, face), false);
  };

  return {
    close,
    whole: () => go(null),
    handlers: on
      ? {
          style: { cursor: close ? NEAR : BARE },
          onClickCapture: onClick,
          onPointerDownCapture: onPointerDown,
          onPointerMoveCapture: onPointerMove,
        }
      : {},
  };
}
