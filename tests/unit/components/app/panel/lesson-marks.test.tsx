// @vitest-environment happy-dom

/**
 * What a lesson step marks on the panel (`f-lesson-beside` t-458): every control it moves ringed and carrying the number
 * its line in the lesson card has, the cable it plugs outlined, and the rest of the panel dimmed, but no further than its
 * print can take.
 *
 * @see components/app/panel/lesson-focus.ts
 * @see components/app/panel/layers.tsx
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { SynthPanel } from '@/components/app/panel/synth-panel';
import {
  PAPER_VEIL,
  markBox,
  panelPrint,
  placeBadges,
  printBoxes,
  veilDepth,
  veiled,
  type MarkBox,
} from '@/components/app/panel/lesson-focus';
import { INK, PAPER } from '@/components/app/panel/parts';
import { contrast } from '@/components/app/synth/face-roles';
import { LessonCard } from '@/components/app/synth/lesson-card';
import { stepIds } from '@/components/app/synth/lesson';
import { findStore, guideStore, highlightStore } from '@/components/app/synth/stores';
import { SoundsFileSchema } from '@/lib/app/catalogue/data';
import { START_STEP, defaultPatchSound } from '@/lib/app/synths/default-patch';
import { getSynthDef } from '@/lib/app/synths/defs';
import { layoutDef } from '@/lib/app/synths/lib/layout';
import type { PatchCable, Preset, SynthDef } from '@/lib/app/synths/contract';

vi.mock('@/lib/auth/client', () => ({
  useSession: () => ({ data: null, isPending: false }),
}));

const THREE = ['model-d', 'crave', 'buchla-easel'] as const;

const defOf = (id: string): SynthDef => {
  const d = getSynthDef(id);
  if (!d) throw new Error(`${id} is not registered`);
  return layoutDef(d);
};
/** Every lesson of a synth: its library's, and the Default patch's own. */
const lessonsOf = (id: string, def: SynthDef): Preset[] => [
  ...SoundsFileSchema.parse(
    JSON.parse(
      readFileSync(
        join(process.cwd(), `prisma/seeds/app-knowyoursynth/data/sounds/${id}.json`),
        'utf8'
      )
    )
  ).sounds,
  defaultPatchSound(def),
];

const card = (def: SynthDef, preset: Preset, step: number | null) => (
  <LessonCard
    def={def}
    preset={preset}
    step={step}
    onStep={vi.fn()}
    section="build"
    onClose={vi.fn()}
    side="right"
    onSide={vi.fn()}
    inspector={null}
  />
);
const panel = (
  def: SynthDef,
  cables: PatchCable[] = [],
  over: { dimOn?: boolean; boxRings?: boolean } = {}
) => (
  <SynthPanel
    def={def}
    values={def.init}
    cables={cables}
    onChange={vi.fn()}
    onConnect={vi.fn()}
    onRemoveCable={vi.fn()}
    design="faithful"
    {...over}
  />
);
/** The page lights a step's controls; the card numbers them. */
const light = (preset: Preset, step: number | null) =>
  act(() => highlightStore.set(step != null && step >= 0 ? stepIds(preset.steps[step]) : []));
const dimmed = () => screen.queryByTestId('lesson-dim');

afterEach(() => {
  act(() => {
    highlightStore.set([]);
    findStore.set(null);
    guideStore.set(null);
  });
});

describe('every lesson step (t-458)', () => {
  it.each(THREE)(
    'rings each control and jack of every step of the %s, numbered as in the card',
    (id) => {
      const def = defOf(id);
      const lessons = lessonsOf(id, def);
      const faceplate = render(panel(def));
      const text = render(card(def, lessons[0], 0));
      let steps = 0;
      const wrong: string[] = [];
      for (const preset of lessons)
        preset.steps.forEach((step, k) => {
          text.rerender(card(def, preset, k));
          light(preset, k);
          steps++;
          const at = `${preset.id} step ${k + 1}`;
          // One look over the panel for all of it: there are thousands of parts, and a great many steps.
          const ringed = new Set<string | null>();
          const badges = new Map<string | null, string | null>();
          let dims = false;
          for (const e of faceplate.container.querySelectorAll(
            '[data-mark], [data-badge], [data-testid="lesson-dim"]'
          )) {
            if (e.hasAttribute('data-mark')) ringed.add(e.getAttribute('data-mark'));
            else if (e.hasAttribute('data-badge'))
              badges.set(e.getAttribute('data-badge'), e.textContent);
            else dims = true;
          }
          for (const x of stepIds(step)) if (!ringed.has(x)) wrong.push(`${at}: no ring on ${x}`);
          // The card's list, in its order: the controls, then the cables taken out and plugged in, by their inputs.
          const lines = [...text.container.querySelectorAll('.kys-card-moves > li')].map(
            (li) => li.querySelector('.kys-card-num')?.textContent
          );
          const moved = [
            ...Object.keys(step.set ?? {}),
            ...(step.unplug ?? []).map((c) => c[1]),
            ...(step.cables ?? []).map((c) => c[1]),
          ];
          if (lines.length !== moved.length)
            wrong.push(`${at}: ${lines.length} lines for ${moved.length} moves`);
          moved.forEach((x, i) => {
            const badge = badges.get(x);
            if (!badge || badge !== lines[i])
              wrong.push(`${at}: ${x} is ${badge} on the panel and ${lines[i]} in the card`);
          });
          if (dims !== moved.length > 0) wrong.push(`${at}: dimmed is ${dims}`);
        });
      expect(wrong).toEqual([]);
      expect(steps).toBeGreaterThan(15);
    },
    120_000
  );
});

describe('the rest of the panel', () => {
  const def = defOf('model-d');
  const lesson: Preset = {
    ...defaultPatchSound(def),
    id: 'one',
    steps: [
      { title: 'Close it', module: 'filter', why: 'Why.', set: { 'filter.cutoff': -2 } },
      { title: 'Listen', module: 'filter', why: 'Nothing to move.' },
    ],
  };

  it('dims for a step that moves something, and for nothing else', () => {
    render(panel(def));
    const text = render(card(def, lesson, 0));
    expect(dimmed()).not.toBeNull();
    // Nothing of the lesson's wash is left under it.
    expect(document.querySelector('[data-lesson-area]')?.getAttribute('fill-opacity')).toBe('0');
    for (const step of [1, START_STEP, null]) {
      text.rerender(card(def, lesson, step));
      expect(dimmed()).toBeNull();
    }
    text.rerender(card(def, lesson, 0));
    expect(dimmed()).not.toBeNull();
    text.unmount();
    expect(dimmed()).toBeNull();
  });

  it('leaves the panel to a search, and to a view that marks it for its own reason', () => {
    const plate = render(panel(def));
    render(card(def, lesson, 0));
    act(() => findStore.set({ kind: 'control', id: 'filter.cutoff' }));
    expect(dimmed()).toBeNull();
    act(() => findStore.set(null));
    expect(dimmed()).not.toBeNull();
    plate.rerender(panel(def, [], { dimOn: true }));
    expect(dimmed()).toBeNull();
  });

  it('outlines the cable the step plugs, and fades the others', () => {
    const crave = defOf('crave');
    const outs = crave.jacks.filter((j) => j.dir === 'out');
    const ins = crave.jacks.filter((j) => j.dir === 'in');
    const cables = [0, 1].map((i) => ({ from: outs[i].id, to: ins[i].id, color: '#e33' }));
    const patched: Preset = {
      ...lesson,
      steps: [
        { title: 'Patch', module: 'mod', why: 'Why.', cables: [[cables[0].from, cables[0].to]] },
      ],
    };
    const plate = render(panel(crave, cables));
    expect(plate.container.querySelector('[data-cable-mark]')).toBeNull();
    const text = render(card(crave, patched, 0));
    const marks = plate.container.querySelectorAll('[data-cable-mark]');
    expect(marks).toHaveLength(1);
    expect(marks[0].parentElement?.getAttribute('opacity')).toBe('1');
    expect(plate.container.querySelectorAll('g[opacity="0.32"]')).toHaveLength(1);
    text.rerender(card(crave, patched, null));
    expect(plate.container.querySelector('[data-cable-mark]')).toBeNull();
    expect(plate.container.querySelectorAll('g[opacity="0.32"]')).toHaveLength(0);
  });
});

describe('a ring round a rocker', () => {
  it("is a box in the player's frame, and the circle it was everywhere else, the phone's panel included", () => {
    const def = defOf('model-d');
    const rocker = def.controls.find((c) => c.type === 'rocker');
    if (!rocker) throw new Error('the Model D has no rocker');
    const ring = () => document.querySelector(`[data-mark="${rocker.id}"]`);
    const plate = render(panel(def));
    act(() => highlightStore.set([rocker.id]));
    expect(ring()?.querySelector('circle')).not.toBeNull();
    plate.rerender(panel(def, [], { boxRings: true }));
    expect(ring()?.querySelector('circle')).toBeNull();
    expect(ring()?.querySelector('rect')).not.toBeNull();
  });
});

describe('the veil', () => {
  it.each(THREE)('keeps the print of the %s at 3:1 or better', (id) => {
    const prints = panelPrint(defOf(id));
    const depth = veilDepth(prints);
    // Print that is under 3:1 with no veil at all (the Easel's dark red on its red strip) cannot be brought to it.
    const readable = prints.filter((p) => contrast(...p) >= 3);
    expect(readable.length).toBeGreaterThan(1);
    for (const p of readable) expect(veiled(p, depth), p.join(' on ')).toBeGreaterThanOrEqual(3);
    expect(depth).toBeGreaterThanOrEqual(0.3);
  });

  it('is lighter where the print could not take the deepest', () => {
    expect(veilDepth(panelPrint(defOf('model-d')))).toBe(0.5);
    const crave = panelPrint(defOf('crave'));
    expect(veilDepth(crave)).toBeLessThan(0.5);
    expect(crave.some((p) => contrast(...p) >= 3 && veiled(p, 0.5) < 3)).toBe(true);
  });

  it('keeps the outline drawing readable too', () => {
    const depth = veilDepth([[INK, PAPER]], PAPER_VEIL);
    expect(veiled([INK, PAPER], depth, PAPER_VEIL)).toBeGreaterThanOrEqual(3);
  });
});

describe('placeBadges', () => {
  const ring = (x: number, y: number): MarkBox => ({ x, y, hw: 40, hh: 40, round: true });
  const view = { x: 0, w: 1000, h: 500 };

  it("stands a number on its ring's edge, below and to the right where that is free", () => {
    const [s] = placeBadges([ring(200, 200)], 12, view);
    expect(s.x).toBeGreaterThan(200);
    expect(s.y).toBeGreaterThan(200);
    expect(Math.hypot(s.x - 200, s.y - 200)).toBeCloseTo(40);
  });

  it('keeps clear of other numbers and parts, and inside the panel', () => {
    const all = [ring(200, 200), ring(270, 250), ring(985, 480)];
    const spots = placeBadges(all, 12, view, [ring(130, 250)]);
    for (const [i, a] of spots.entries())
      for (const b of spots.slice(i + 1))
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(24);
    expect(spots[2].x).toBeLessThanOrEqual(988);
    expect(spots[2].y).toBeLessThanOrEqual(488);
  });

  it('keeps off the print beside a small switch where there is a clear side', () => {
    // SUSTAIN over it, ON and OFF at its sides: only under it is free.
    const def = defOf('crave');
    const c = def.controls.find((x) => x.id === 'eg.sustain');
    if (!c) throw new Error('the CRAVE has no SUSTAIN switch');
    const r = 26;
    const print = printBoxes(def);
    const [s] = placeBadges([markBox(c)], r, { x: 0, ...def.view }, [], print);
    expect(s.x).toBe(c.x);
    expect(s.y).toBeGreaterThan(c.y);
    for (const p of print) {
      const dx = Math.max(0, Math.abs(s.x - p.x) - p.hw);
      const dy = Math.max(0, Math.abs(s.y - p.y) - p.hh);
      expect(Math.hypot(dx, dy)).toBeGreaterThan(r * 0.75);
    }
  });

  it('has a box for every kind of part on every panel here', () => {
    for (const id of THREE) {
      const def = defOf(id);
      for (const p of [...def.controls, ...def.jacks]) {
        const b = markBox(p);
        expect([b.x, b.y, b.hw, b.hh].every(Number.isFinite), `${id} ${p.id}`).toBe(true);
      }
    }
  });
});

describe('reduced motion', () => {
  it('stops every animation the marks and the card have', () => {
    const css = readFileSync(join(process.cwd(), 'components/app/synth/synth.css'), 'utf8');
    for (const name of ['kys-pulse', 'kys-fade', 'kys-card']) {
      const moves = [
        ...css.matchAll(new RegExp(`\\n\\.${name} \\{[^}]*\\banimation: (?!none)`, 'g')),
      ];
      const stops = [
        ...css.matchAll(
          new RegExp(
            `prefers-reduced-motion: reduce\\) \\{(?:(?!\\n\\})[^])*?\\.${name}\\b[^{]*\\{\\s*animation: none`,
            'g'
          )
        ),
      ];
      expect(moves.length, name).toBeGreaterThan(0);
      // The two have the same weight, so the one that stops it has to come after the one that starts it.
      expect(stops.at(-1)?.index ?? -1, name).toBeGreaterThan(moves.at(-1)?.index ?? Infinity);
    }
  });
});
