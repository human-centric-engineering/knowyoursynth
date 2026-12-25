/**
 * What a lesson step does to the panel (`f-lesson-beside` t-458), worked out apart from the drawing: how dark the rest of
 * it may go, the boxes its ringed parts take, and where their numbers stand. `layers.tsx` draws them.
 */

import { contrast, mix } from '@/components/app/synth/face-roles';
import type { Control, Jack, SynthDef } from '@/lib/app/synths/contract';
import { PALETTE } from '@/lib/app/synths/lib/palette';

/** What the panel outside a step's sections is veiled with: the night desk's near-black, or the paper's own colour. */
export const VEIL = PALETTE.dark.desk;
export const PAPER_VEIL = '#eef0ec';
/** The deepest the veil goes, as the design's boards have it. */
const DEEPEST = 0.5;
const LIGHTEST = 0.3;
/** What dimmed print keeps against its ground. */
const READABLE = 3;
/** Print this clear to begin with is what the veil answers to. */
const CLEAR = 4.5;

/** A colour printed on a ground, both as hex. */
export type Print = readonly [ink: string, ground: string];

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Every colour of print on a faceplate with what it is printed on: the legends, and the names of controls and jacks. */
export function panelPrint(def: SynthDef): Print[] {
  const { panel, panel2, ink } = def.theme;
  const seen = new Map<string, Print>();
  const plates = def.decor.flatMap((d) =>
    d.t === 'rect' && typeof d.fill === 'string' && HEX.test(d.fill)
      ? [{ x: d.x, y: d.y, w: d.w, h: d.h, fill: d.fill }]
      : []
  );
  const add = (colour: string, x: number, y: number) => {
    const plate = plates.findLast(
      (p) => x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h
    )?.fill;
    for (const ground of plate ? [plate] : [panel, panel2 ?? panel])
      if (HEX.test(colour) && HEX.test(ground)) seen.set(`${colour}|${ground}`, [colour, ground]);
  };
  // A line of text stands on its foot, so its ground is what is a little over that.
  for (const d of def.decor) if (d.t === 'text') add(d.fill ?? ink, d.x, d.y - 6);
  for (const c of def.controls) if (c.label) add(ink, c.x, c.y);
  for (const j of def.jacks) if (j.label) add(ink, j.x, j.y);
  return [...seen.values()];
}

/** A print's contrast under a veil: the ink and its ground both darken, so it falls slower than either does. */
export const veiled = ([ink, ground]: Print, depth: number, veil: string = VEIL): number =>
  contrast(mix(veil, depth, ink), mix(veil, depth, ground));

/**
 * How deep the veil is on a panel: as deep as the boards' where the print stays at 3:1 or better under it, and less
 * where some would not, down to `LIGHTEST`, which still sets the step's sections apart. Print the maker drew faint to
 * begin with (under body text's 4.5:1) cannot pay for a veil at all, so it has no say.
 */
export function veilDepth(prints: readonly Print[], veil: string = VEIL): number {
  const held = prints.filter((p) => contrast(...p) >= CLEAR);
  for (let d = DEEPEST; d > LIGHTEST; d -= 0.02)
    if (held.every((p) => veiled(p, d, veil) >= READABLE)) return Math.round(d * 100) / 100;
  return LIGHTEST;
}

/** A part's ring, in panel units: a circle's box, or a rounded one's. */
export interface MarkBox {
  x: number;
  y: number;
  /** Half its width and height, from `x`, `y` in its middle. */
  hw: number;
  hh: number;
  round: boolean;
}

const size = (c: Control) => ({
  w: 'w' in c && typeof c.w === 'number' ? c.w : 0,
  h: 'h' in c && typeof c.h === 'number' ? c.h : 0,
});

/** The box a control's or a jack's ring takes, near enough to stand a number on its edge (`Highlight` in `parts.tsx`). */
export function markBox(p: Control | Jack): MarkBox {
  const at = { x: p.x, y: p.y };
  if ('dir' in p) {
    const r = (p.r || 16) * 1.7;
    return { ...at, hw: r, hh: r, round: true };
  }
  if (p.type === 'knob') return { ...at, hw: p.r * 1.62, hh: p.r * 1.62, round: true };
  if (p.type === 'joystick') return { ...at, hw: p.r * 1.25, hh: p.r * 1.25, round: true };
  if (p.type === 'fader') {
    const along = (p.len || 200) / 2 + 14;
    return p.orient === 'h'
      ? { ...at, hw: along, hh: 26, round: false }
      : { ...at, hw: 26, hh: along, round: false };
  }
  if (p.type === 'select') {
    // A row of buttons is ringed one by one: its box is round all of them.
    const xs = p.options.map((o) => o.x ?? p.x);
    const ys = p.options.map((o) => o.y ?? p.y);
    const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
    const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
    return {
      x: (x0 + x1) / 2,
      y: (y0 + y1) / 2,
      hw: (x1 - x0) / 2 + p.w / 2 + 8,
      hh: (y1 - y0) / 2 + p.h / 2 + 8,
      round: false,
    };
  }
  const { w, h } = size(p);
  if (p.type === 'toggle') {
    // As far as its bat reaches past its nut.
    const reach = (p.w / 2) * ((p.lean || 0.42) + 0.42);
    const r = Math.max(Math.max(w, h) * 0.78, reach + 6);
    return { ...at, hw: r, hh: r, round: true };
  }
  return { ...at, hw: (w || 24) / 2 + 9, hh: (h || w || 24) / 2 + 9, round: false };
}

/** A capital's width in the panel's lettering, in its size. */
const CAPITAL = 0.55;
const LINE = 1.08;

const textBox = (
  text: string,
  size: number,
  x: number,
  y: number,
  anchor: 'middle' | 'start' | 'end' = 'middle'
): MarkBox => {
  const lines = text.split('\n');
  const hw = (Math.max(...lines.map((l) => l.length)) * size * CAPITAL) / 2;
  const hh = (lines.length * size * LINE) / 2;
  const from = anchor === 'start' ? hw : anchor === 'end' ? -hw : 0;
  // A line stands on its foot, and the others hang under it.
  return { x: x + from, y: y - size * 0.8 + hh, hw, hh, round: false };
};

/** The boxes the panel's print takes, near enough: its legends, and the names beside its controls. */
export function printBoxes(def: SynthDef): MarkBox[] {
  const legends = def.decor.flatMap((d) =>
    d.t === 'text' && !d.rotate ? [textBox(d.text, d.size ?? 17, d.x, d.y, d.anchor)] : []
  );
  const names = def.controls.flatMap((c) => {
    if (!c.label || !c.labelPos || c.labelPos === 'none') return [];
    const size = c.labelSize || (c.type === 'knob' ? 17 : 12);
    const lines = c.label.split('\n').length;
    const { x, y, hw, hh } = markBox(c);
    const gap = c.labelGap || 0;
    if (c.labelPos === 'top')
      return [textBox(c.label, size, x, y - hh - gap - (lines - 1) * size * LINE)];
    if (c.labelPos === 'bottom') return [textBox(c.label, size, x, y + hh + gap + size)];
    const side = y + size * 0.35 - ((lines - 1) * size * LINE) / 2;
    return c.labelPos === 'left'
      ? [textBox(c.label, size, x - hw - gap, side, 'end')]
      : [textBox(c.label, size, x + hw + gap, side, 'start')];
  });
  return [...legends, ...names];
}

export interface Spot {
  x: number;
  y: number;
}

/** Which way off a part its number may stand, the best first: a part's name is over it more often than not. */
const WAYS: readonly (readonly [number, number])[] = [
  [1, 1],
  [-1, 1],
  [1, 0],
  [-1, 0],
  [1, -1],
  [-1, -1],
  [0, 1],
  [0, -1],
];

/** How far a circle of radius `r` at `s` reaches into a box, 0 for not at all. */
const into = (s: Spot, r: number, b: MarkBox): number => {
  const dx = Math.max(0, Math.abs(s.x - b.x) - b.hw);
  const dy = Math.max(0, Math.abs(s.y - b.y) - b.hh);
  return Math.max(0, r - (b.round ? Math.hypot(s.x - b.x, s.y - b.y) - b.hw : Math.hypot(dx, dy)));
};

/**
 * Where each marked part's number stands: on the edge of its ring, on the side where it covers least of the other marked
 * parts, of the numbers before it, of the controls about it and of the print. `r` is a number's radius, and `view` the
 * panel's face.
 */
export function placeBadges(
  marked: readonly MarkBox[],
  r: number,
  view: { x: number; w: number; h: number },
  others: readonly MarkBox[] = [],
  print: readonly MarkBox[] = []
): Spot[] {
  const placed: Spot[] = [];
  marked.forEach((b, i) => {
    let best: Spot = { x: b.x, y: b.y };
    let least = Infinity;
    WAYS.forEach(([wx, wy], rank) => {
      // Round a ring the corners are on the circle, not on its box.
      const k = b.round && wx && wy ? Math.SQRT1_2 : 1;
      // On the ring's edge, but no nearer than leaves the part itself in sight: a small one's ring is about it closely.
      const [dx, dy] = [Math.max(b.hw, r * 1.6), Math.max(b.hh, r * 1.6)];
      const s = {
        x: Math.min(view.x + view.w - r, Math.max(view.x + r, b.x + wx * k * dx)),
        y: Math.min(view.h - r, Math.max(r, b.y + wy * k * dy)),
      };
      const onNumbers = placed.reduce(
        (sum, p) => sum + Math.max(0, 2 * r - Math.hypot(p.x - s.x, p.y - s.y)),
        0
      );
      const onMarked = marked.reduce((sum, m, j) => sum + (j === i ? 0 : into(s, r, m)), 0);
      const onOthers = others.reduce((sum, o) => sum + into(s, r, o), 0);
      const onPrint = print.reduce((sum, t) => sum + into(s, r, t), 0);
      const cost = rank * r * 0.04 + onNumbers * 8 + onMarked * 2 + onOthers * 0.6 + onPrint * 1.2;
      if (cost < least) {
        least = cost;
        best = s;
      }
    });
    placed.push(best);
  });
  return placed;
}
