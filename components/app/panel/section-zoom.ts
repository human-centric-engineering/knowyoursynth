'use client';

/**
 * Bringing one section of the panel closer: a click on bare panel fills the panel's own space with that section.
 *
 * Only the SVG's `viewBox` moves, so everything on the panel works as it did, bigger, and nothing around it is laid out
 * again. The part shown keeps the panel's proportions, so some of the neighbouring sections show beside it.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent, PointerEvent, RefObject, SVGAttributes } from 'react';
import {
  laneStore,
  lessonAreaStore,
  litStore,
  moveStore,
  offerStore,
  pendingStore,
  spotStore,
} from '@/components/app/synth/stores';
import { afterPress } from '@/components/app/synth/after-press';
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
/** How long after a click the panel takes no other: a double-click's second would land on whatever has moved under it. */
const SETTLE_MS = 500;
/** The height the Whole panel button takes at the top of the panel, in px. */
const BUTTON_PX = 52;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const boxOf = (r: ViewRect) => `${r.x} ${r.y} ${r.w} ${r.h}`;
const holds = (r: ViewRect, p: { x: number; y: number }) =>
  p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

/** `r` kept on the face, or moved past its top edge by up to `over`. */
const onFace = (r: ViewRect, face: ViewRect, over = 0): ViewRect => ({
  ...r,
  x: clamp(r.x, face.x, face.x + face.w - r.w),
  y: clamp(r.y, face.y - over, face.y + face.h - r.h),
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

/** The part of the panel's drawing that can be seen, as shares of it: its middle, and its size. */
interface Seen {
  x: number;
  y: number;
  w: number;
  h: number;
}
const ALL: Seen = { x: 0.5, y: 0.5, w: 1, h: 1 };

/** The panel can be drawn bigger than its scroller and the window: what of it is on the screen. */
function seenOf(svg: SVGSVGElement): Seen {
  const b = svg.getBoundingClientRect();
  if (!b.width || !b.height) return ALL;
  const s = svg.closest('.kys-panel-scroller')?.getBoundingClientRect();
  const left = Math.max(b.left, s?.left ?? 0, 0);
  const right = Math.min(b.right, s?.right ?? Infinity, window.innerWidth);
  const top = Math.max(b.top, s?.top ?? 0, 0);
  const bottom = Math.min(b.bottom, s?.bottom ?? Infinity, window.innerHeight);
  if (right <= left || bottom <= top) return ALL;
  return {
    x: ((left + right) / 2 - b.left) / b.width,
    y: ((top + bottom) / 2 - b.top) / b.height,
    w: (right - left) / b.width,
    h: (bottom - top) / b.height,
  };
}

/** The part of the face to show for a click at `p`: the smallest section there, or what is round it, where it is seen. */
export function closeUp(
  def: SynthDef,
  face: ViewRect,
  p: { x: number; y: number },
  most = MAX,
  seen = ALL
): ViewRect {
  const rect = sectionAt(def, p) ?? { x: p.x, y: p.y, w: 0, h: 0 };
  const need = Math.max(rect.w / face.w / seen.w, rect.h / face.h / seen.h) * (1 + ROOM * 2);
  const share = clamp(need, 1 / most, 1 / MIN);
  const w = face.w * share;
  const h = face.h * share;
  // Centred on the section, or where it does not all fit that way, on the pointer.
  const x = rect.w > w * seen.w ? p.x : rect.x + rect.w / 2;
  const y = rect.h > h * seen.h ? p.y : rect.y + rect.h / 2;
  return onFace({ x: x - w * seen.x, y: y - h * seen.y, w, h }, face);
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

/** What takes an Escape pressed inside it: the drawers and the lesson card. */
const OWN_ESCAPE = '.kys-drawer, .kys-card';

/** The last is the sequencer's tools, whose popovers have no role. */
const OPEN =
  '[role="menu"], [role="listbox"], [role="dialog"], dialog[open], .kys-seq-tool[aria-expanded="true"]';
/** What a press or Escape would put away before it is the panel's: a menu, a drawer or a dialog that is showing. */
const isOpen = () => [...document.querySelectorAll(OPEN)].some((el) => !el.closest('[hidden]'));
/** The Sound Design strip stays open through some presses on the panel, so it is looked at before and after. */
const stripOpen = () => document.querySelector('.kys-design[data-open]') !== null;

/** Everything the page is marking on the panel, by a name for each mark. */
function marked(def: SynthDef): Map<string, { x: number; y: number }> {
  const ids = [...litStore.get(), ...offerStore.get().map((o) => o.id), laneStore.get()?.id ?? ''];
  const marks = new Map<string, { x: number; y: number }>();
  for (const id of ids) {
    const at = controlMap(def)[id] ?? jackMap(def)[id];
    if (at) marks.set(id, at);
  }
  for (const id of lessonAreaStore.get()) {
    def.areas
      .find((a) => a.id === id)
      ?.rects.forEach((r, i) =>
        marks.set(`area ${id} ${i}`, { x: r.x + r.w / 2, y: r.y + r.h / 2 })
      );
  }
  return marks;
}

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
  const press = useRef<{
    x: number;
    y: number;
    from: ViewRect;
    moved: boolean;
    strip: boolean;
    up: boolean;
  } | null>(null);
  const settled = useRef(0); // when the panel takes clicks again
  const refused = useRef(false); // the press under way came before that
  const zoomed = useRef(false); // the last single click was the zoom's: a second with it is no control's
  const settle = () => {
    settled.current = performance.now() + SETTLE_MS;
    zoomed.current = true;
  };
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

  // Moving about can go a little past the top edge, to bring what is there out from under the Whole panel button.
  const over = useCallback(
    (r: ViewRect) => {
      const px = ((svgRef.current?.getScreenCTM()?.a ?? 1) * drawn.current.w) / r.w;
      return px ? BUTTON_PX / px : 0;
    },
    [svgRef]
  );

  // Another synth or layout is shown whole, and so is the Areas view.
  useEffect(() => {
    go(null, false);
    return () => cancelAnimationFrame(frame.current);
  }, [go, def, on]);

  useEffect(() => {
    if (!close) return undefined;
    const pan = (dx: number, dy: number) => {
      const r = goal.current;
      if (!r) return;
      const to = { ...r, x: r.x + dx * r.w, y: r.y + dy * r.h };
      go(onFace(to, { x, y, w, h }, over(r)));
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      const t = e.target;
      if (t instanceof Element && t.closest('input, textarea, select, [contenteditable]')) return;
      // Turned away behind the routing view, the panel is inert.
      if (isOpen() || svgRef.current?.closest('[inert]')) return;
      if (e.key === 'Escape' && !pendingStore.get()) {
        // A drawer or card that Escape puts away has it first.
        if (t instanceof Element && t.closest(OWN_ESCAPE)) return;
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
    // What is newly pointed at may be out of sight: the whole panel is shown for it, at once, since the page goes on to
    // measure where it is and scroll to it.
    const first = marked(def);
    const known = new Set(first.keys());
    const keyOf = (m: Map<string, unknown>) => [...m.keys()].sort().join('|');
    const sets = new Set([keyOf(first)]);
    const onMark = () => {
      const now = marked(def);
      const r = goal.current;
      // The same marks as at some time since it came closer are only put back: after a line of the lesson was pointed
      // at, or an undo, or as an open lane is drawn in.
      const key = keyOf(now);
      if (!r || sets.has(key)) return;
      const fresh = [...now].filter(([id]) => !known.has(id));
      const hidden = now.size > 0 && ![...now.values()].some((at) => holds(r, at));
      if (hidden || fresh.some(([, at]) => !holds(r, at))) go(null, false);
      sets.add(key);
      fresh.forEach(([id]) => known.add(id));
    };
    // A lesson's move turns what it lights, which must be seen.
    const onMove = () => {
      const r = goal.current;
      const ids = moveStore.get()?.ids ?? [];
      const at = ids.flatMap((id) => controlMap(def)[id] ?? jackMap(def)[id] ?? []);
      if (r && at.some((c) => !holds(r, c))) go(null, false);
    };
    const off = [
      spotStore.subscribe(() => {
        if (spotStore.get()) go(null, false);
      }),
      moveStore.subscribe(onMove),
      ...[litStore, offerStore, laneStore, lessonAreaStore].map((s) => s.subscribe(onMark)),
    ];
    // Tab can reach a control that is out of sight: the view moves to it.
    const svg = svgRef.current;
    const onFocus = (e: FocusEvent) => {
      const m = svg?.getScreenCTM();
      const r = goal.current;
      if (!m || !r || !(e.target instanceof Element)) return;
      const box = e.target.getBoundingClientRect();
      const back = m.inverse();
      const from = new DOMPoint(box.left, box.top).matrixTransform(back);
      const to = new DOMPoint(box.right, box.bottom).matrixTransform(back);
      const apart = to.x < r.x || from.x > r.x + r.w || to.y < r.y || from.y > r.y + r.h;
      if (!apart) return;
      const at = { x: (from.x + to.x - r.w) / 2, y: (from.y + to.y - r.h) / 2 };
      go(onFace({ ...r, ...at }, { x, y, w, h }));
    };
    svg?.addEventListener('focusin', onFocus);
    window.addEventListener('keydown', onKey, true);
    return () => {
      off.forEach((f) => f());
      svg?.removeEventListener('focusin', onFocus);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [close, go, over, svgRef, def, x, y, w, h]);

  const onClick = (e: MouseEvent<SVGSVGElement>) => {
    const p = press.current;
    press.current = null;
    const m = svgRef.current?.getScreenCTM();
    // Not the panel's own either, which would drop a cable that is being held.
    const second = zoomed.current && e.detail > 1;
    const stop = p?.moved || refused.current || second || performance.now() < settled.current;
    refused.current = false;
    if (stop) {
      e.stopPropagation();
      return;
    }
    zoomed.current = false;
    // A click that began on a control, ended a drag, puts down a cable or is the second of a double-click is not for this.
    if (!m || !p || e.detail > 1 || pendingStore.get() || !isBare(e.target)) return;
    if (p.strip && !stripOpen()) return; // it put the strip away
    const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    // As drawn whole: the panel's own width does not change as it comes closer.
    const px = (m.a * drawn.current.w) / face.w;
    const to = closeUp(def, face, at, closest(def, px), seenOf(e.currentTarget));
    // The section already shown: back to the whole panel.
    const section = sectionAt(def, at);
    const now = goal.current;
    // Where there is no section, the same place is one that would hardly move the view.
    const again =
      now &&
      (section ? section === shown.current : Math.hypot(to.x - now.x, to.y - now.y) < now.w * 0.05);
    shown.current = section;
    settle();
    go(again ? null : to);
  };
  const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    refused.current = performance.now() < settled.current;
    if (refused.current) {
      press.current = null;
      e.stopPropagation();
      return;
    }
    // Not a finger or a pen, which swipe the panel and tap it to put things away; nor a press that puts something away.
    const ours = e.button === 0 && e.pointerType === 'mouse' && isBare(e.target) && !isOpen();
    press.current = ours
      ? {
          x: e.clientX,
          y: e.clientY,
          // Where a glide under way is going, so that a drag does not leave it part of the way.
          from: goal.current ?? drawn.current,
          moved: false,
          strip: stripOpen(),
          up: false,
        }
      : null;
    const p = press.current;
    if (p) {
      // It may end off the panel, which hears nothing of it.
      afterPress(() => {
        p.up = true;
      });
    }
  };
  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    const p = press.current;
    if (!p || p.up || !e.buttons) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (!p.moved && Math.hypot(dx, dy) < SLOP) return;
    if (!p.moved && goal.current) e.currentTarget.setPointerCapture(e.pointerId); // on past the panel's edge
    p.moved = true;
    const m = svgRef.current?.getScreenCTM();
    if (!m?.a || !goal.current) return;
    const px = (m.a * drawn.current.w) / p.from.w;
    const to = { ...p.from, x: p.from.x - dx / px, y: p.from.y - dy / px };
    go(onFace(to, face, over(p.from)), false);
  };

  return {
    close,
    whole: () => {
      settle();
      go(null);
    },
    handlers: on
      ? {
          style: { cursor: close ? NEAR : BARE },
          onClickCapture: onClick,
          // A control's double-click puts it back to the patch: not when the first click was the zoom's.
          onDoubleClickCapture: (e) => {
            if (zoomed.current) e.stopPropagation();
          },
          onPointerDownCapture: onPointerDown,
          onPointerMoveCapture: onPointerMove,
        }
      : {},
  };
}
