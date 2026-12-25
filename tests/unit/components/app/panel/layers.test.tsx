// @vitest-environment happy-dom

/**
 * The layers over the faceplate: the Areas view, the search spotlight, the
 * magnifier and the sound-map layers (dimming, sensitivity, "why is it dark?").
 *
 * @see components/app/panel/layers.tsx
 */

import { describe, it, expect, afterEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import {
  AreaLayer,
  DimLayer,
  DoorRings,
  HeatLayer,
  HeatRanks,
  InspectTargetLayer,
  Lens,
  LessonAreaLayer,
  LessonBadges,
  Locator,
  WheelLayer,
  heatColor,
  inspectRects,
} from '@/components/app/panel/layers';
import {
  MAP_OFF,
  badgeStore,
  findStore,
  focusStore,
  highlightStore,
  lensStore,
  lessonAreaStore,
  mapStore,
  moveStore,
} from '@/components/app/synth/stores';
import type { SoundMap } from '@/components/app/synth/stores';
import { WHEEL } from '@/lib/app/synths/lib/soundmap';
import { allPartsDef as def } from '@/tests/fixtures/synths/all-parts';
import { modelD } from '@/tests/fixtures/synths/model-d';
import type { ControlValues, PatchCable } from '@/lib/app/synths/contract';
import { getSynthDef } from '@/lib/app/synths/defs';
import { areaOf } from '@/lib/app/synths/lib/areas';

afterEach(() => {
  focusStore.set(null);
  findStore.set(null);
  lensStore.set(null);
  highlightStore.set([]);
  mapStore.set(MAP_OFF);
  badgeStore.set([]);
  moveStore.set(null);
  lessonAreaStore.set([]);
});

const inSvg = (node: ReactNode) => render(<svg>{node}</svg>);
const setMap = (m: Partial<SoundMap>) =>
  act(() => mapStore.set({ ...MAP_OFF, status: 'ready', ...m }));

describe('LessonAreaLayer (t-297)', () => {
  it("tints and outlines the open step's sections, and nothing else, with nothing to point at", () => {
    const { container } = inSvg(<LessonAreaLayer def={def} />);
    expect(container.querySelector('[data-lesson-area]')).toBeNull();

    act(() => lessonAreaStore.set(['right', 'nowhere']));

    const lit = [...container.querySelectorAll('[data-lesson-area]')];
    expect(lit.length).toBeGreaterThan(0);
    expect(lit.every((r) => r.getAttribute('data-lesson-area') === 'right')).toBe(true);
    expect(lit[0].getAttribute('fill-opacity')).toBe('0.1');
    expect(container.querySelector('mask#kysLessonEdge-right')).not.toBeNull();
    expect(screen.getByTestId('lesson-areas').getAttribute('pointer-events')).toBe('none');
    expect(screen.queryAllByRole('button')).toHaveLength(0);

    act(() => lessonAreaStore.set([]));
    expect(container.querySelector('[data-lesson-area]')).toBeNull();
  });

  it('draws them unseen and unoutlined while Explain sections tints every section', () => {
    const { container } = inSvg(<LessonAreaLayer def={def} quiet />);
    act(() => lessonAreaStore.set(['right']));

    const lit = [...container.querySelectorAll('[data-lesson-area]')];
    expect(lit.length).toBeGreaterThan(0);
    expect(lit.every((r) => r.getAttribute('fill-opacity') === '0')).toBe(true);
    expect(container.querySelector('mask#kysLessonEdge-right')).toBeNull();
    act(() => lessonAreaStore.set([]));
  });
});

describe('inspectRects and InspectTargetLayer (t-369)', () => {
  const md = getSynthDef('model-d');
  if (!md) throw new Error('model-d is not registered');
  const cutoff = md.controls.find((c) => c.id === 'filter.cutoff');
  if (!cutoff) throw new Error('no filter.cutoff');
  const cutoffArea = areaOf(md, cutoff);
  if (!cutoffArea) throw new Error('filter.cutoff is in no area');
  const at = { x: 0, y: 0, tip: false };

  it("takes a control's whole section, not just the control", () => {
    expect(inspectRects(md, { kind: 'control', id: 'filter.cutoff', ...at })).toEqual(
      cutoffArea.rects
    );
  });

  it("takes a section's own rects, and nothing for no focus or an unknown id", () => {
    expect(inspectRects(md, { kind: 'area', id: cutoffArea.id, ...at })).toEqual(cutoffArea.rects);
    expect(inspectRects(md, null)).toEqual([]);
    expect(inspectRects(md, { kind: 'control', id: 'nowhere', ...at })).toEqual([]);
  });

  it('takes a box around a control outside every section', () => {
    const bare = { ...md, areas: [] };
    expect(inspectRects(bare, { kind: 'control', id: 'filter.cutoff', ...at })).toEqual([
      { x: cutoff.x - 32, y: cutoff.y - 32, w: 64, h: 64 },
    ]);
  });

  it("takes both ends' sections for a cable, once when they share one", () => {
    const left = { ...cutoffArea, id: 'L', rects: [{ x: 0, y: 0, w: 100, h: 100 }] };
    const right = { ...cutoffArea, id: 'R', rects: [{ x: 200, y: 0, w: 100, h: 100 }] };
    const [j] = def.jacks;
    const patched = {
      ...md,
      areas: [left, right],
      jacks: [
        { ...j, id: 'a', x: 50, y: 50 },
        { ...j, id: 'b', x: 250, y: 50 },
        { ...j, id: 'c', x: 60, y: 60 },
      ],
    };
    const cable = (from: string, to: string) =>
      inspectRects(patched, { kind: 'cable', id: `${from}>${to}`, from, to, ...at });
    expect(cable('a', 'b')).toEqual([...left.rects, ...right.rects]);
    expect(cable('a', 'c')).toEqual(left.rects);
  });

  it("takes a mark's rect", () => {
    const rect = { x: 10, y: 20, w: 30, h: 40 };
    const marked = {
      ...md,
      marks: [{ id: 'clock', name: 'Clock', help: 'A clock.', module: cutoffArea.module, rect }],
    };
    expect(inspectRects(marked, { kind: 'mark', id: 'clock', ...at })).toEqual([rect]);
  });

  it('draws what is inspected unseen, following the focus, and takes no pointer', () => {
    const { container } = inSvg(<InspectTargetLayer def={md} />);
    expect(container.querySelector('[data-inspect-target]')).toBeNull();

    act(() => focusStore.set({ kind: 'control', id: 'filter.cutoff', ...at }));
    const drawn = [...container.querySelectorAll('[data-inspect-target]')];
    expect(drawn).toHaveLength(cutoffArea.rects.length);
    expect(drawn[0].getAttribute('x')).toBe(String(cutoffArea.rects[0].x));
    expect(drawn.every((r) => r.getAttribute('fill') === 'none')).toBe(true);
    expect(screen.getByTestId('inspect-target').getAttribute('pointer-events')).toBe('none');

    act(() => focusStore.set(null));
    expect(container.querySelector('[data-inspect-target]')).toBeNull();
  });
});

describe('AreaLayer', () => {
  it('tints every area, and lights the one in focus while the rest dims', () => {
    const { container } = inSvg(<AreaLayer def={def} />);
    const left = screen.getByRole('button', { name: 'Left: The left half.' });
    expect(left.getAttribute('fill-opacity')).toBe('0.2');
    // The two-rect area has square corners and one tab stop.
    expect(screen.getAllByRole('button')).toHaveLength(2);

    fireEvent.pointerEnter(left, { pointerType: 'mouse', clientX: 10, clientY: 20 });
    expect(focusStore.get()).toEqual({ kind: 'area', id: 'left', x: 10, y: 20, tip: true });
    expect(left.getAttribute('fill-opacity')).toBe('0.12');
    expect(container.querySelector('mask#kysAreaEdge')).not.toBeNull();
    expect(container.querySelector('path[fill="#05060a"]')).not.toBeNull();

    fireEvent.pointerMove(left, { pointerType: 'mouse', clientX: 11, clientY: 21 });
    expect(focusStore.get()).toMatchObject({ x: 11 });
    fireEvent.pointerMove(left, { pointerType: 'touch', clientX: 99, clientY: 21 });
    expect(focusStore.get()).toMatchObject({ x: 11 });
    fireEvent.pointerLeave(left);
    expect(focusStore.get()).toMatchObject({ id: 'left', tip: false });
  });

  it('keeps a pressed area up after the pointer leaves', () => {
    inSvg(<AreaLayer def={def} />);
    const right = screen.getByRole('button', { name: 'Right: The right half.' });
    fireEvent.click(right, { clientX: 5, clientY: 6 });
    expect(focusStore.get()).toMatchObject({ id: 'right', sticky: true });
    fireEvent.pointerLeave(right);
    expect(focusStore.get()).toMatchObject({ id: 'right', tip: true });
  });

  it('places the card under the area when it is reached from the keyboard', () => {
    inSvg(<AreaLayer def={def} />);
    fireEvent.focus(screen.getByRole('button', { name: 'Left: The left half.' }));
    expect(focusStore.get()).toMatchObject({ kind: 'area', id: 'left', tip: true });
  });
});

describe('Locator', () => {
  it('draws nothing with nothing to find, or when the thing found is unknown', () => {
    const { container } = inSvg(<Locator def={def} />);
    expect(container.querySelector('path')).toBeNull();
    act(() => findStore.set({ kind: 'control', id: 'nope' }));
    expect(container.querySelector('path')).toBeNull();
    act(() => findStore.set({ kind: 'areas', ids: ['nope'] }));
    expect(container.querySelector('path')).toBeNull();
  });

  it('spotlights one area, or several at once', () => {
    const { container } = inSvg(<Locator def={def} />);
    act(() => findStore.set({ kind: 'area', id: 'left' }));
    expect(container.querySelector('mask#kysFindEdge')).not.toBeNull();
    act(() => findStore.set({ kind: 'areas', ids: ['left', 'right'] }));
    const box = container.querySelector('rect[fill="none"]');
    expect(box?.getAttribute('width')).toBe('1600');
  });

  it.each([
    ['jack', 'j.in', 40],
    ['control', 'knob.d-silver', 58.5],
    ['control', 'fader.v', 62],
    ['control', 'menu.cont', 116],
    ['control', 'select.mode', 54],
    ['control', 'joy.x', 55],
    ['control', 'rocker.h', 55],
    ['control', 'toggle.2', 40],
  ] as const)('rings a %s (%s) at the size it needs', (kind, id, r) => {
    const { container } = inSvg(<Locator def={def} />);
    act(() => findStore.set({ kind, id }));
    const ring = container.querySelector('.kys-pulse > circle');
    expect(Number(ring?.getAttribute('r'))).toBeCloseTo(r);
  });
});

describe('Lens', () => {
  it('draws a magnified copy of the panel at the pointer', () => {
    const { container } = inSvg(<Lens view={def.view} zoom={2} source="kysPanelAll" />);
    expect(container.querySelector('use')).toBeNull();
    act(() => lensStore.set({ x: 100, y: 50 }));
    expect(container.querySelector('use')?.getAttribute('transform')).toBe(
      'translate(100 50) scale(2) translate(-100 -50)'
    );
  });
});

describe('DimLayer', () => {
  const cables: PatchCable[] = [{ from: 'j.out', to: 'j.in', color: '#fff' }];

  it('draws nothing until the sound map is ready', () => {
    const { container } = inSvg(
      <DimLayer def={def} cables={cables} values={def.init} outline={false} />
    );
    expect(container.querySelector('path')).toBeNull();
  });

  it('draws nothing when the sound map could not be worked out, as for off', () => {
    act(() => mapStore.set({ ...MAP_OFF, status: 'failed', key: 'k' }));
    const { container } = inSvg(
      <>
        <DimLayer def={def} cables={cables} values={def.init} outline={false} />
        <HeatLayer def={def} values={def.init} outline={false} />
        <HeatRanks def={def} values={def.init} outline={false} />
      </>
    );
    expect(container.querySelector('svg')?.innerHTML).toBe('');
  });

  it('washes unused parts, stripes the ones at zero, and never dims what a lesson points at', () => {
    setMap({
      state: { 'select.mode': 'on', 'knob.vcs3': 'zero', 'j.out>j.in': 'on' },
    });
    act(() => highlightStore.set(['toggle.2']));
    const { container } = inSvg(
      <DimLayer def={def} cables={cables} values={def.init} outline={false} />
    );
    const paths = container.querySelectorAll('path');
    expect(paths).toHaveLength(3);
    expect(paths[2].getAttribute('fill')).toBe('url(#kysStripes)');
  });

  it('fades towards the paper on the outline', () => {
    setMap({ state: {} });
    const { container } = inSvg(<DimLayer def={def} cables={[]} values={def.init} outline />);
    expect(container.querySelector('path')?.getAttribute('fill')).toBe('#eef0ec');
    // Nothing at zero: no stripes.
    expect(container.querySelectorAll('path')).toHaveLength(2);
  });
});

describe('heat', () => {
  it('heatColor runs yellow to red, and amber to white on a red faceplate', () => {
    expect(heatColor(0, modelD, false)).toBe('rgb(255 214 92)');
    expect(heatColor(1, modelD, false)).toBe('rgb(255 56 40)');
    expect(heatColor(1, def, false)).toBe('rgb(255 255 255)');
    expect(heatColor(1, def, true)).toBe('rgb(255 56 40)');
  });

  it('glows behind sensitive knobs, sliders and switches', () => {
    const { container } = inSvg(<HeatLayer def={def} values={def.init} outline={false} />);
    expect(container.querySelector('g')).toBeNull();
    setMap({
      heat: {
        'knob.d-silver': 1,
        'fader.v': 0.5,
        'fader.h': 0.2,
        'toggle.2': 0.3,
        'menu.hidden': 1,
      },
    });
    expect(container.querySelectorAll('radialGradient')).toHaveLength(2);
    expect(container.querySelectorAll('linearGradient')).toHaveLength(2);
  });

  it('numbers the three most sensitive shown controls', () => {
    const { container } = inSvg(<HeatRanks def={def} values={def.init} outline={false} />);
    expect(container.querySelector('text')).toBeNull();
    setMap({
      heat: { 'knob.d-silver': 1, 'fader.v': 0.5, 'button.plain': 0.4, 'menu.hidden': 0.3 },
      ranked: ['knob.d-silver', 'menu.hidden', 'fader.v', 'button.plain'],
    });
    // The hidden menu row is skipped, and only the first three ranks are considered.
    expect([...container.querySelectorAll('text')].map((t) => t.textContent)).toEqual(['1', '3']);
  });
});

describe('DoorRings', () => {
  const focusOn = (id: string) =>
    act(() => focusStore.set({ kind: 'control', id, x: 0, y: 0, tip: false }));

  it('rings only the dark control when what brings it in could not be worked out', () => {
    setMap({ state: { 'knob.pro1': 'dead' }, why: { 'knob.pro1': 'failed' } });
    const { container } = inSvg(<DoorRings def={def} values={def.init} />);
    focusOn('knob.pro1');
    expect(container.querySelectorAll('circle')).toHaveLength(2); // the dark control's own ring, drawn twice
    expect(container.querySelector('text')).toBeNull();
  });

  it('draws nothing unless the control in focus is dark', () => {
    setMap({ state: { 'knob.pro1': 'on' } });
    const { container } = inSvg(<DoorRings def={def} values={def.init} />);
    focusOn('knob.pro1');
    expect(container.querySelector('circle')).toBeNull();
  });

  it('rings a dark control and every control that would bring it in, saying what to do', () => {
    setMap({
      state: { 'knob.pro1': 'dead' },
      why: {
        'knob.pro1': [
          [{ id: 'knob.d-silver', v: 9 }, { id: WHEEL }, { id: 'slide.h', v: true }],
          [
            { id: 'knob.d-silver', v: 1 },
            { id: 'select.mode', v: 'two' },
            { id: 'rocker.h', v: false },
            { id: 'fader.v', v: 0 },
            { id: 'gone', v: 1 },
          ],
        ],
      },
    });
    const { container } = inSvg(<DoorRings def={def} values={def.init} />);
    focusOn('knob.pro1');
    const tags = [...container.querySelectorAll('text')].map((t) => t.textContent);
    expect(tags).toEqual([
      'TURN UP',
      'SWITCH ON',
      'OR SET TO TWO',
      'OR SWITCH OFF',
      'OR MOVE DOWN',
    ]);
    // Far-off doors get a line back to the dark control; the neighbour does not.
    expect(container.querySelectorAll('line').length).toBeGreaterThan(0);
  });

  it('flips a tag above a door near the bottom edge', () => {
    setMap({
      state: { 'knob.pro1': 'dead' },
      why: { 'knob.pro1': [[{ id: 'button.plain', v: true }]] },
    });
    const tall = { ...def, view: { w: def.view.w, h: 360 } };
    const { container } = inSvg(<DoorRings def={tall} values={def.init} />);
    focusOn('knob.pro1');
    const tag = container.querySelector('rect[rx="14"]');
    expect(Number(tag?.getAttribute('y'))).toBeLessThan(330);
  });
});

describe('LessonBadges', () => {
  it('numbers the lesson card’s moves on the panel, and rings the one being made (f-step-moves)', () => {
    const [a, b] = modelD.controls.filter((c) => c.type === 'knob');
    act(() => badgeStore.set([a.id, b.id]));
    const { container } = inSvg(<LessonBadges def={modelD} values={modelD.init} />);
    const badges = () => [...container.querySelectorAll('[data-testid="lesson-badges"] > g')];
    expect(badges().map((g) => g.textContent)).toEqual(['1', '2']);
    expect(container.querySelector('[data-now]')).toBeNull();
    act(() => moveStore.set({ id: b.id, ids: [b.id] }));
    expect(badges()[1]).toHaveAttribute('data-now');
    expect(badges()[1].querySelectorAll('circle')).toHaveLength(2);
    expect(badges()[0]).not.toHaveAttribute('data-now');
  });
});

describe('WheelLayer (t-308)', () => {
  const at = (set: ControlValues = {}): ControlValues => ({ ...modelD.init, ...set });

  it('arcs MOD DEPTH from the knob to the depth it and the wheel give, and rings the switches carrying it', () => {
    inSvg(
      <WheelLayer
        def={modelD}
        values={at({ 'mod.depth': 2, 'mod.toFilter': true })}
        up={{ depth: [{ id: 'mod.depth', value: 7 }], switches: ['mod.toFilter'] }}
      />
    );
    const arc = document.querySelector('[data-wheel-depth="mod.depth"]');
    expect(arc).not.toBeNull();
    const d = arc?.querySelector('path')?.getAttribute('d') ?? '';
    expect(d).toMatch(/^M[\d.-]+ [\d.-]+ A/);
    expect(document.querySelector('[data-wheel-switch="mod.toFilter"]')).not.toBeNull();
  });

  it('draws no arc where the wheel adds nothing past the knob', () => {
    inSvg(
      <WheelLayer
        def={modelD}
        values={at({ 'mod.depth': 7 })}
        up={{ depth: [{ id: 'mod.depth', value: 7 }], switches: [] }}
      />
    );
    expect(document.querySelector('[data-wheel-depth]')).toBeNull();
  });

  it('leaves out an id the panel has not got', () => {
    inSvg(
      <WheelLayer
        def={modelD}
        values={at()}
        up={{ depth: [{ id: 'no.such', value: 1 }], switches: ['no.such'] }}
      />
    );
    expect(document.querySelector('[data-testid="wheel-layer"]')?.childElementCount).toBe(0);
  });
});
