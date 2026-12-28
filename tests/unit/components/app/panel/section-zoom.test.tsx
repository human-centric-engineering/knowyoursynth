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
import {
  findStore,
  highlightStore,
  laneStore,
  lessonAreaStore,
  moveStore,
  offerStore,
  pendingStore,
} from '@/components/app/synth/stores';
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
// Each click comes well after the last, unless a test holds the clock.
let now = 0;
beforeEach(() => {
  document.documentElement.setAttribute('data-less-movement', '');
  now = performance.now();
  vi.spyOn(performance, 'now').mockImplementation(() => now);
});
afterEach(() => vi.restoreAllMocks());
afterEach(() => {
  document.documentElement.removeAttribute('data-less-movement');
  findStore.set(null);
  highlightStore.set([]);
  pendingStore.set(null);
  offerStore.set([]);
  laneStore.set(null);
  moveStore.set(null);
  lessonAreaStore.set([]);
  document.querySelectorAll('[data-extra]').forEach((el) => el.remove());
});
/** Something else on the page beside the panel. */
const beside = (html: string) => {
  const div = document.createElement('div');
  div.dataset.extra = '';
  div.innerHTML = html;
  document.body.append(div);
  return div;
};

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
  it('puts the section in the part of the panel that is seen', () => {
    // Drawn twice as wide as its room, scrolled to the left: what is seen is the left half.
    const seen = { x: 0.25, y: 0.5, w: 0.5, h: 1 };
    for (const r of modelD.areas.flatMap((a) => a.rects)) {
      const p = centre(r);
      if (p.x > face.x + face.w / 2) continue;
      const to = closeUp(modelD, face, p, 3, seen);
      expect((p.x - to.x) / to.w).toBeLessThanOrEqual(0.5);
      expect((p.x - to.x) / to.w).toBeGreaterThanOrEqual(0);
    }
  });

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
      now += 1000;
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

    now += 1000;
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

  it('has classes of its own for the pointer, and still cannot be selected', () => {
    const { svg } = drawn();
    expect(svg.classList.contains('select-none')).toBe(true);
    expect(svg.classList.contains('kys-section-zoom')).toBe(true);
  });

  it('hears Escape past a drawer that is put away, and leaves it to one that is open', () => {
    const { click, box } = drawn();
    click(one);
    const close = box();
    // The Patches drawer is always on the page, hidden.
    const drawer = beside('<div role="dialog" hidden></div>').firstElementChild;
    drawer?.removeAttribute('hidden');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(box()).toBe(close);
    drawer?.setAttribute('hidden', '');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(box()).toBe(WHOLE);
  });

  it('leaves keys typed in a field, in a dialog or with a modifier alone', () => {
    const { click, box } = drawn();
    click(one);
    const close = box();
    const field = beside('<input />').firstElementChild as HTMLInputElement;
    fireEvent.keyDown(field, { key: 'Escape' });
    for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) {
      expect(fireEvent.keyDown(window, { key, metaKey: true })).toBe(true);
      expect(fireEvent.keyDown(window, { key, altKey: true })).toBe(true);
    }
    beside('<dialog open></dialog>');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(box()).toBe(close);
  });

  it('does not zoom for a click that puts a drawer or the strip away', () => {
    const { svg, mouse, click, box } = drawn();
    const drawer = beside('<div role="dialog"></div>');
    click(one);
    expect(box()).toBe(WHOLE);
    drawer.remove();
    const strip = beside('<div class="kys-design" data-open="true"></div>').firstElementChild;
    fireEvent.pointerDown(svg, { ...mouse, clientX: one.x, clientY: one.y });
    strip?.removeAttribute('data-open');
    fireEvent.click(svg, { clientX: one.x, clientY: one.y });
    expect(box()).toBe(WHOLE);
    // One that stays open through the press does not stop it.
    strip?.setAttribute('data-open', 'true');
    click(one);
    expect(box()).not.toBe(WHOLE);
  });

  it('shows the whole panel for an offer, a mod lane or a lesson section out of sight', () => {
    const { click, box } = drawn();
    const far = () => {
      const [x, y, w, h] = (box() ?? '').split(' ').map(Number);
      const out = (c: { x: number; y: number }) => c.x < x || c.x > x + w || c.y < y || c.y > y + h;
      return {
        id: modelD.controls.find(out)?.id ?? '',
        area: modelD.areas.find((a) => a.rects.every((r) => out(centre(r))))?.id ?? '',
      };
    };
    for (const mark of [
      () => offerStore.set([{ id: far().id }]),
      () => laneStore.set({ id: far().id, step: 0 }),
      () => lessonAreaStore.set([far().area]),
    ]) {
      click(one);
      expect(box()).not.toBe(WHOLE);
      act(mark);
      expect(box()).toBe(WHOLE);
      act(() => {
        offerStore.set([]);
        laneStore.set(null);
      });
    }
  });

  it('moves to a control that Tab reaches out of sight', () => {
    const { click, box } = drawn();
    click(one);
    const close = box();
    const [x, , w] = (close ?? '').split(' ').map(Number);
    const knob = screen.getAllByRole('slider')[0];
    const at = (left: number) =>
      vi.spyOn(knob, 'getBoundingClientRect').mockReturnValue(new DOMRect(left, 200, 40, 40));
    at(x + w / 2);
    fireEvent.focusIn(knob);
    expect(box()).toBe(close);
    at(x + w + 100 < face.x + face.w ? x + w + 100 : x - 200);
    fireEvent.focusIn(knob);
    expect(box()).not.toBe(close);
    expect(box()).not.toBe(WHOLE);
  });

  it('stops at every edge of the panel, its button in the left corner once at the right edge', () => {
    const { svg, mouse, click, box } = drawn();
    click(one);
    const dragTo = (dx: number, dy: number) => {
      now += 1000;
      fireEvent.pointerDown(svg, { ...mouse, clientX: 0, clientY: 0 });
      fireEvent.pointerMove(svg, { ...mouse, clientX: dx, clientY: dy });
      fireEvent.pointerUp(window);
      return (box() ?? '').split(' ').map(Number);
    };
    const corner = () =>
      screen.getByRole('button', { name: /Whole panel/ }).parentElement?.classList;
    const [x, y] = dragTo(9000, 9000);
    expect([x, y]).toEqual([face.x, 0]);
    expect(corner()?.contains('is-left')).toBe(false);
    const [x2, y2, w, h] = dragTo(-9000, -9000);
    expect(x2 + w).toBeCloseTo(face.x + face.w);
    expect(y2 + h).toBeCloseTo(face.h);
    expect(corner()?.contains('is-left')).toBe(true);
  });

  it('is shown whole when the Areas view comes on', () => {
    const props = {
      def: modelD,
      values: modelD.init,
      cables: [],
      sectionZoom: true,
      onChange,
      onConnect: vi.fn(),
      onRemoveCable: vi.fn(),
    };
    const { container, rerender } = render(<SynthPanel {...props} />);
    const svg = container.querySelector('svg') as SVGSVGElement;
    const at = { clientX: one.x, clientY: one.y };
    fireEvent.pointerDown(svg, { button: 0, buttons: 1, pointerType: 'mouse', ...at });
    fireEvent.click(svg, at);
    expect(svg.getAttribute('viewBox')).not.toBe(WHOLE);
    rerender(<SynthPanel {...props} areasOn />);
    expect(svg.getAttribute('viewBox')).toBe(WHOLE);
    expect(screen.queryByRole('button', { name: /Whole panel/ })).toBeNull();
  });

  it('takes no other click till it has settled, so a double-click changes nothing', () => {
    const { click, box } = drawn();
    onChange.mockClear();
    click(one);
    const close = box();
    const knob = screen.getAllByRole('slider')[0];
    now += 150;
    const down = { button: 0, buttons: 1, pointerType: 'mouse', pointerId: 1 };
    fireEvent.pointerDown(knob, { ...down, clientX: 10, clientY: 200 });
    fireEvent.pointerMove(knob, { ...down, clientX: 10, clientY: 100 });
    fireEvent.click(knob, { detail: 2 });
    fireEvent.doubleClick(knob);
    expect(onChange).not.toHaveBeenCalled();
    expect(box()).toBe(close);
  });

  it('keeps a held cable through a drag and on the way to Whole panel', () => {
    const { svg, mouse, click } = drawn();
    click(one);
    now += 1000;
    // Picked up from a jack, as a player does.
    fireEvent.click(screen.getAllByRole('button', { name: /output/i })[0]);
    const jack = pendingStore.get();
    expect(jack).not.toBeNull();
    fireEvent.pointerDown(svg, { ...mouse, clientX: 500, clientY: 300 });
    fireEvent.pointerMove(svg, { ...mouse, clientX: 300, clientY: 300 });
    fireEvent.pointerUp(window);
    fireEvent.click(svg, { clientX: 300, clientY: 300 });
    expect(pendingStore.get()).toBe(jack);
    const button = screen.getByRole('button', { name: /Whole panel/ });
    fireEvent.pointerLeave(svg, { ...mouse, relatedTarget: button });
    expect(pendingStore.get()).toBe(jack);
    fireEvent.pointerLeave(svg, { pointerType: 'mouse' });
    expect(pendingStore.get()).toBeNull();
  });

  it('forgets a drag that ended off the panel', () => {
    const { svg, mouse, click, box } = drawn();
    click(one);
    now += 1000;
    fireEvent.pointerDown(svg, { ...mouse, clientX: 500, clientY: 300 });
    fireEvent.pointerMove(svg, { ...mouse, clientX: 450, clientY: 300 });
    fireEvent.pointerUp(window);
    const left = box();
    fireEvent.pointerMove(svg, { ...mouse, clientX: 100, clientY: 100 });
    expect(box()).toBe(left);
  });

  it("stays while a lesson's line is pointed at and left, and goes back for one out of sight or a move", () => {
    const { click, box } = drawn();
    click(one);
    const [x, y, w, h] = (box() ?? '').split(' ').map(Number);
    const sees = (c: { x: number; y: number }) =>
      c.x >= x && c.x <= x + w && c.y >= y && c.y <= y + h;
    const near = modelD.controls.find(sees)?.id ?? '';
    const far = modelD.controls.find((c) => !sees(c))?.id ?? '';
    act(() => pendingStore.set(null));
    click(one);
    act(() => highlightStore.set([near, far]));
    click(one);
    const close = box();
    act(() => highlightStore.set([near]));
    act(() => highlightStore.set([near, far]));
    expect(box()).toBe(close);
    act(() => highlightStore.set([far]));
    expect(box()).toBe(WHOLE);
    act(() => highlightStore.set([near, far]));
    click(one);
    act(() => moveStore.set({ id: far, ids: [far] }));
    expect(box()).toBe(WHOLE);
  });

  it('leaves an Escape inside a drawer or the lesson card to it', () => {
    const { click, box } = drawn();
    click(one);
    const close = box();
    const button = beside('<aside class="kys-drawer"><button>x</button></aside>').querySelector(
      'button'
    );
    fireEvent.keyDown(button as HTMLButtonElement, { key: 'Escape' });
    expect(box()).toBe(close);
  });

  it('refuses the second click of a slow double-click, on the panel or on Whole panel', () => {
    const { svg, mouse, click } = drawn();
    const jack = screen.getAllByRole('button', { name: /output/i })[0];
    const second = () => {
      // Pressed before the panel has settled, let go after.
      now += 400;
      fireEvent.pointerDown(jack, mouse);
      now += 200;
      fireEvent.click(jack, { detail: 1 });
      // And one pressed just after it.
      fireEvent.pointerDown(jack, mouse);
      fireEvent.click(jack, { detail: 2 });
      expect(pendingStore.get()).toBeNull();
    };
    click(one);
    second();
    fireEvent.click(screen.getByRole('button', { name: /Whole panel/ }));
    second();
    // A click of its own is the jack's again.
    now += 1000;
    fireEvent.pointerDown(svg, mouse);
    fireEvent.click(jack, { detail: 1 });
    expect(pendingStore.get()).not.toBeNull();
  });

  it('stays while a lane out of sight is drawn in, and after an undo puts the lit controls back', () => {
    const { click, box } = drawn();
    click(one);
    const [x, y, w, h] = (box() ?? '').split(' ').map(Number);
    const sees = (c: { x: number; y: number }) =>
      c.x >= x && c.x <= x + w && c.y >= y && c.y <= y + h;
    const near = modelD.controls.find(sees)?.id ?? '';
    const far = modelD.controls.find((c) => !sees(c))?.id ?? '';
    const close = box();
    click(one);
    act(() => laneStore.set({ id: far, step: 0 }));
    click(one);
    act(() => laneStore.set({ id: far, step: 1, value: 3 }));
    expect(box()).toBe(close);

    click(one);
    act(() => {
      laneStore.set(null);
      highlightStore.set([far]);
    });
    click(one);
    act(() => highlightStore.set([near]));
    act(() => highlightStore.set([far]));
    expect(box()).toBe(close);
  });
});
