// @vitest-environment happy-dom

/**
 * A section of the panel brought closer by a click on bare panel, and the ways back.
 *
 * @see components/app/panel/section-zoom.ts
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { closeUp, closest } from '@/components/app/panel/section-zoom';
import { SynthPanel } from '@/components/app/panel/synth-panel';
import { findStore, highlightStore, pendingStore } from '@/components/app/synth/stores';
import { SYNTH_DEFS } from '@/lib/app/synths/defs';
import modelD from '@/lib/app/synths/defs/model-d';
import neutron from '@/lib/app/synths/defs/neutron';
import system55 from '@/lib/app/synths/defs/system-55';
import { faceView } from '@/lib/app/synths/lib/patch';

const IDENTITY = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
const faceOf = (def: (typeof SYNTH_DEFS)[number]) => {
  const f = faceView(def);
  return { x: f.x, y: 0, w: f.w, h: f.h };
};
const face = faceOf(modelD);
const WHOLE = `${face.x} 0 ${face.w} ${face.h}`;
const centre = (r: { x: number; y: number; w: number; h: number }) => ({
  x: r.x + r.w / 2,
  y: r.y + r.h / 2,
});

beforeAll(() => {
  Object.assign(SVGElement.prototype, {
    getScreenCTM: () => ({ ...IDENTITY, inverse: () => IDENTITY }),
    setPointerCapture: () => undefined,
    releasePointerCapture: () => undefined,
  });
  if (typeof globalThis.DOMPoint === 'undefined' || !('matrixTransform' in DOMPoint.prototype)) {
    class Point {
      constructor(
        public x = 0,
        public y = 0
      ) {}
      matrixTransform() {
        return this;
      }
    }
    Object.assign(globalThis, { DOMPoint: Point });
  }
});
// Straight there, with no glide to wait for.
beforeEach(() => document.documentElement.setAttribute('data-less-movement', ''));
afterEach(() => {
  document.documentElement.removeAttribute('data-less-movement');
  findStore.set(null);
  highlightStore.set([]);
});

describe('closest', () => {
  it('stops where the usual knob is easy to read, so a panel of big knobs comes less close', () => {
    // The Neutron as the player draws it on a laptop: its knobs, 52 units across, come to 60 px.
    const px = 1121 / faceOf(neutron).w;
    expect(closest(neutron, px) * 52 * px).toBeCloseTo(60);
    expect(closest(neutron, px)).toBeLessThan(2.3);
    expect(closest(system55, px)).toBeGreaterThan(closest(neutron, px));
    expect(closest(neutron, px * 2)).toBe(1.5);
  });

  it('holds a small section to it', () => {
    const small = neutron.areas.map((a) => a.rects[0]).sort((a, b) => a.w * a.h - b.w * b.h)[0];
    const f = faceOf(neutron);
    expect(f.w / closeUp(neutron, f, centre(small), 2).w).toBeCloseTo(2);
  });
});

describe('closeUp', () => {
  it('stays on the face, in its proportions, 1.5 to 3 times closer, on every synth', () => {
    for (const def of SYNTH_DEFS) {
      const f = faceOf(def);
      for (const r of def.areas.flatMap((a) => a.rects)) {
        const to = closeUp(def, f, centre(r));
        expect(f.w / to.w, def.id).toBeGreaterThanOrEqual(1.499);
        expect(f.w / to.w, def.id).toBeLessThanOrEqual(3.001);
        expect(to.w / to.h).toBeCloseTo(f.w / f.h);
        expect(to.x).toBeGreaterThanOrEqual(f.x);
        expect(to.y).toBeGreaterThanOrEqual(0);
        expect(to.x + to.w).toBeLessThanOrEqual(f.x + f.w + 0.01);
        expect(to.y + to.h).toBeLessThanOrEqual(f.h + 0.01);
      }
    }
  });
});

describe('a click on bare panel', () => {
  const onChange = vi.fn();
  const drawn = (over: { sectionZoom?: boolean; areasOn?: boolean } = {}) => {
    const { container } = render(
      <SynthPanel
        def={modelD}
        values={modelD.init}
        cables={[]}
        sectionZoom
        onChange={onChange}
        onConnect={vi.fn()}
        onRemoveCable={vi.fn()}
        {...over}
      />
    );
    const svg = container.querySelector('svg') as SVGSVGElement;
    const mouse = { button: 0, buttons: 1, pointerType: 'mouse', pointerId: 1 };
    const click = (p: { x: number; y: number }, by: object = {}) => {
      const at = { clientX: p.x, clientY: p.y };
      fireEvent.pointerDown(svg, { ...mouse, ...at, ...by });
      fireEvent.click(svg, at);
    };
    return { svg, mouse, click, box: () => svg.getAttribute('viewBox') };
  };
  const [one, two] = modelD.areas.map((a) => centre(a.rects[0]));

  it('brings its section closer; the same section, Whole panel or Escape goes back', () => {
    const { click, box } = drawn();
    expect(box()).toBe(WHOLE);
    click(one);
    const close = box();
    expect(close).not.toBe(WHOLE);
    click(one);
    expect(box()).toBe(WHOLE);
    click(one);
    fireEvent.click(screen.getByRole('button', { name: /Whole panel/ }));
    expect(box()).toBe(WHOLE);
    expect(screen.queryByRole('button', { name: /Whole panel/ })).toBeNull();
    click(one);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(box()).toBe(WHOLE);
    // The first click after going back is a fresh one.
    click(one);
    expect(box()).toBe(close);
  });

  it('goes straight to another section, and moves about by drag and arrow key', () => {
    const { svg, mouse, click, box } = drawn();
    click(one);
    const first = box();
    click(two);
    expect(box()).not.toBe(WHOLE);
    expect(box()).not.toBe(first);

    const before = box();
    fireEvent.pointerDown(svg, { ...mouse, clientX: 500, clientY: 300 });
    fireEvent.pointerMove(svg, { ...mouse, clientX: 300, clientY: 200 });
    const dragged = box();
    expect(dragged).not.toBe(before);
    // Letting go of the drag is not a click.
    fireEvent.click(svg, { clientX: 300, clientY: 200 });
    expect(box()).toBe(dragged);

    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(box()).not.toBe(WHOLE);
  });

  it('is not a press that began on a control, a finger, or one putting down a held cable', () => {
    const { svg, mouse, click, box } = drawn();
    const knob = screen.getAllByRole('slider')[0];
    const hit = knob.querySelector('.kys-hit') ?? knob;
    fireEvent.pointerDown(hit, { ...mouse, clientX: one.x, clientY: one.y });
    fireEvent.click(svg, { clientX: one.x, clientY: one.y });
    expect(box()).toBe(WHOLE);
    click(one, { pointerType: 'touch' });
    expect(box()).toBe(WHOLE);
    act(() => pendingStore.set('j.filtCont'));
    click(one);
    expect(box()).toBe(WHOLE);
  });

  it('shows the whole panel for something out of sight, and stays for something in it', () => {
    const { click, box } = drawn();
    click(one);
    const close = box();
    const [x, y, w, h] = (close ?? '').split(' ').map(Number);
    const sees = (c: { x: number; y: number }) =>
      c.x >= x && c.x <= x + w && c.y >= y && c.y <= y + h;
    const near = modelD.controls.find(sees);
    const far = modelD.controls.find((c) => !sees(c));
    act(() => highlightStore.set([near?.id ?? '']));
    expect(box()).toBe(close);
    act(() => highlightStore.set([far?.id ?? '']));
    expect(box()).toBe(WHOLE);
    click(one);
    act(() => findStore.set({ kind: 'control', id: near?.id ?? '' }));
    expect(box()).toBe(WHOLE);
  });

  it('does nothing in the Areas view, or where it is not asked for', () => {
    for (const over of [{ areasOn: true }, { sectionZoom: false }]) {
      const { click, box, svg } = drawn(over);
      click(one);
      expect(box()).toBe(WHOLE);
      expect(svg.style.cursor).toBe('');
    }
  });
});
