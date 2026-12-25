// @vitest-environment happy-dom

/**
 * The faceplate renderer, drawn from Model D.
 *
 * - Model D's panel in the hardware and outline views (snapshots), and the
 *   modular case a `layout` puts in place of the long faceplate.
 * - `design` (D11, revised): the neutral design, the default, leaves out Model D's
 *   brand marks and the modular case's maker and model name, and keeps its own colours
 *   and lettering; faithful draws the panel as the hardware prints it.
 * - Patching: press an output then an input to connect, the explanation is
 *   focused, Escape and a second press cancel, a cable press removes it.
 * - Dragging a plug onto another jack moves the cable.
 *
 * @see components/app/panel/synth-panel.tsx
 */

import { describe, it, expect, vi, afterEach, beforeAll } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { LAMP } from '@/lib/app/synths/lib/palette';
import { SynthPanel, neutralDef } from '@/components/app/panel/synth-panel';
import type { SynthPanelProps } from '@/components/app/panel/synth-panel';
import {
  MAP_OFF,
  findStore,
  focusStore,
  lensStore,
  mapStore,
  pendingStore,
} from '@/components/app/synth/stores';
import { modularDef } from '@/lib/app/synths/lib/layout';
import { modelD } from '@/tests/fixtures/synths/model-d';
import portedModelD from '@/lib/app/synths/defs/model-d';
import type { PatchCable, SynthDef } from '@/lib/app/synths/contract';

/** Screen = view units, so a pointer position is a panel position. */
const IDENTITY = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };

beforeAll(() => {
  // happy-dom has no SVG geometry or pointer capture; the panel only needs the identity.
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

afterEach(() => {
  focusStore.set(null);
  findStore.set(null);
  lensStore.set(null);
  mapStore.set(MAP_OFF);
});

function props(over: Partial<SynthPanelProps> = {}): SynthPanelProps {
  return {
    def: modelD,
    values: modelD.init,
    cables: [],
    onChange: vi.fn(),
    onConnect: vi.fn(),
    onRemoveCable: vi.fn(),
    design: 'faithful',
    ...over,
  };
}

const jack = (label: string, dir: 'input' | 'output') =>
  screen.getByRole('button', { name: `${label} ${dir} jack` });

describe('Model D panel views', () => {
  it('draws the hardware view', () => {
    const { container } = render(<SynthPanel {...props()} />);
    const svg = container.querySelector('svg');
    expect(svg?.getAttribute('aria-label')).toBe('Behringer Model D front panel');
    // The front panel only: the view leaves out the 40-wide wood cheek at each end, and they are not drawn.
    expect(svg?.getAttribute('viewBox')).toBe('40 0 1920 716');
    expect(container.querySelector('rect[fill="url(#kysWood)"]')).toBeNull();
    // Every control and jack has its hit area.
    expect(screen.getAllByRole('slider')).toHaveLength(
      modelD.controls.filter((c) => c.type === 'knob').length
    );
    expect(container.innerHTML).toMatchSnapshot();
  });

  it('draws the outline view on paper', () => {
    const { container } = render(<SynthPanel {...props({ outline: true })} />);
    expect(container.querySelector('rect[fill="#f3f4ef"]')).not.toBeNull();
    // No cheeks here either: not wood, and not the dashed outlines they once were.
    expect(container.querySelector('rect[fill="url(#kysWood)"]')).toBeNull();
    expect(container.querySelector('rect[stroke-dasharray="7 6"]')).toBeNull();
    expect(container.innerHTML).toMatchSnapshot();
  });

  it('the two views differ', () => {
    const hw = render(<SynthPanel {...props()} />).container.innerHTML;
    const paper = render(<SynthPanel {...props({ outline: true })} />).container.innerHTML;
    expect(hw).not.toBe(paper);
  });

  it('draws the long faceplate when the definition has no layout', () => {
    // Model D has no `modular` spec, so its modular form is itself: the long view.
    expect(modularDef(modelD)).toBe(modelD);
    const { container } = render(<SynthPanel {...props()} />);
    expect(container.querySelector('rect[fill="url(#kysFace)"]')).not.toBeNull();
  });

  it('draws the modular case, in both views, when the definition has a layout', () => {
    const cut: SynthDef = {
      ...modelD,
      modular: {
        brand: 'MODEL D CASE',
        rows: [[{ cut: [0, 0, 1000, 716] }], [{ cut: [1000, 0, 2000, 716] }]],
      },
    };
    const def = modularDef(cut);
    expect(def.layout?.plates).toHaveLength(2);
    const hw = render(<SynthPanel {...props({ def })} />).container;
    // The case replaces the faceplate and its cheeks, and prints the brand on each plate.
    expect(hw.querySelector('rect[fill="url(#kysWood)"]')).toBeNull();
    expect(hw.querySelectorAll('rect[fill="url(#kysMetal)"]').length).toBeGreaterThan(0);
    expect(hw.textContent).toContain('MODEL D CASE');
    const paper = render(<SynthPanel {...props({ def, outline: true })} />).container;
    expect(paper.querySelectorAll('rect[stroke-width="2.5"]')).toHaveLength(2);
  });
});

describe('design prop (D11)', () => {
  // The ported definition carries the `brand` tags; the render fixture is the untagged prototype snapshot.
  const branded = portedModelD;
  const unbranded: SynthDef = { ...branded, decor: branded.decor.filter((d) => !d.brand) };
  const html = (over: Partial<SynthPanelProps>) =>
    render(<SynthPanel {...props({ def: branded, values: branded.init, ...over })} />).container
      .innerHTML;

  it('Model D has brand marks to leave out', () => {
    expect(branded.decor.filter((d) => d.brand).length).toBeGreaterThan(0);
  });

  it('neutral is the default; faithful draws the brand marks', () => {
    expect(html({ design: undefined })).toBe(html({ design: 'neutral' }));
    const withBrand = html({ design: 'faithful' });
    expect(withBrand).toContain('behringer');
    expect(withBrand).not.toBe(html({ def: unbranded, values: unbranded.init }));
  });

  it('neutral draws none of the brand marks, and nothing else is missing', () => {
    const neutral = html({ design: 'neutral' });
    expect(neutral).not.toContain('behringer');
    // The same as the panel with its brand items removed: every other item is still drawn.
    expect(neutral).toBe(html({ def: unbranded, values: unbranded.init, design: 'neutral' }));
  });

  it('neutral keeps every control and jack', () => {
    const { container } = render(
      <SynthPanel {...props({ def: branded, values: branded.init, design: 'neutral' })} />
    );
    expect(screen.getAllByRole('slider')).toHaveLength(
      branded.controls.filter((c) => c.type === 'knob').length
    );
    expect(container.querySelectorAll('[aria-label$=" jack"]')).toHaveLength(branded.jacks.length);
  });

  it("neutral keeps the synth's own colours and lettering (D11 revised)", () => {
    // Lettered in `helv` on a light face, so a swap to any house style would show.
    const light: SynthDef = {
      ...branded,
      theme: {
        ...branded.theme,
        font: 'helv',
        panel: '#d3d3cf',
        panel2: '#c4c4c0',
        ink: '#262626',
      },
    };
    const face = (c: HTMLElement) =>
      [...c.querySelectorAll('#kysFace stop')].map((st) => st.getAttribute('stop-color'));
    for (const design of ['neutral', 'faithful'] as const) {
      const c = render(
        <SynthPanel {...props({ def: light, values: light.init, design })} />
      ).container;
      expect(face(c)).toEqual(['#d3d3cf', '#c4c4c0']);
      const label = [...c.querySelectorAll('text')].find(
        (t) => t.getAttribute('fill') === '#262626'
      );
      expect(label?.getAttribute('style')).toContain('Archivo Narrow');
    }
  });

  it('neutral leaves out the brand marks on the outline view too', () => {
    const neutral = html({ outline: true, design: 'neutral' });
    expect(html({ outline: true })).toContain('behringer');
    expect(neutral).not.toContain('behringer');
    expect(neutral).toBe(
      html({ def: unbranded, values: unbranded.init, outline: true, design: 'neutral' })
    );
  });

  it('neutral prints no maker or model name on the modular case', () => {
    const def = modularDef({
      ...branded,
      modular: {
        brand: 'MODEL D CASE',
        rows: [[{ cut: [0, 0, 1000, 716] }], [{ cut: [1000, 0, 2000, 716] }]],
      },
    });
    for (const outline of [false, true]) {
      const faithful = html({ def, outline });
      const neutral = html({ def, outline, design: 'neutral' });
      // Only the hardware view prints the brand; the outline case is bare plates either way.
      if (!outline) expect(faithful).toContain('MODEL D CASE');
      expect(neutral).not.toContain('MODEL D CASE');
      expect(neutral).not.toContain('behringer');
    }
  });

  it("neutral picks the heat glow for the synth's own faceplate, as faithful does", () => {
    // A red faceplate takes the amber-to-white ramp in both designs: neutral keeps the face colour.
    const red: SynthDef = { ...branded, theme: { ...branded.theme, panel: '#c0281e' } };
    const knob = red.controls.find((c) => c.type === 'knob')?.id ?? '';
    mapStore.set({ ...MAP_OFF, heat: { [knob]: 1 }, ranked: [knob] });
    expect(html({ def: red, values: red.init, heatOn: true, design: 'neutral' })).toContain(
      'rgb(255 255 255)'
    );
  });
});

describe('english prop (a translated panel)', () => {
  // The Model D fixture, its section names printed in Russian, with an English table for two of them.
  const russian: SynthDef = {
    ...modelD,
    decor: [
      ...modelD.decor,
      { t: 'text', x: 100, y: 40, text: 'ФИЛЬТР' },
      { t: 'text', x: 300, y: 40, text: 'ШУМ' },
      { t: 'text', x: 500, y: 40, text: 'ГЛИССАНДО' },
    ],
    translation: { language: 'Russian', english: { ФИЛЬТР: 'FILTER (EN)', ШУМ: 'NOISE (EN)' } },
  };
  const printed = (english: boolean) =>
    render(<SynthPanel {...props({ def: russian, english })} />).container.textContent ?? '';

  it('prints what the hardware prints until it is switched to English', () => {
    const text = printed(false);
    expect(text).toContain('ФИЛЬТР');
    expect(text).not.toContain('FILTER (EN)');
  });

  it('switched to English, prints each string the table has in English and leaves the rest as printed', () => {
    const text = printed(true);
    expect(text).toContain('FILTER (EN)');
    expect(text).toContain('NOISE (EN)');
    expect(text).not.toContain('ФИЛЬТР');
    expect(text).toContain('ГЛИССАНДО');
  });

  it('never takes a printed string for an inherited member of the table', () => {
    const odd: SynthDef = {
      ...russian,
      decor: [...modelD.decor, { t: 'text', x: 100, y: 40, text: 'constructor' }],
    };
    const text = render(<SynthPanel {...props({ def: odd, english: true })} />).container
      .textContent;
    expect(text).toContain('constructor');
  });

  it('changes nothing on a panel with no translation', () => {
    const plain = render(<SynthPanel {...props()} />).container.innerHTML;
    const english = render(<SynthPanel {...props({ english: true })} />).container.innerHTML;
    expect(english).toBe(plain);
  });
});

describe('neutralDef', () => {
  it('blanks the case brand and keeps a definition without a layout layout-free', () => {
    expect(neutralDef(portedModelD).layout).toBeUndefined();
    const cased = modularDef({
      ...portedModelD,
      // An empty brand falls back to the synth's name.
      modular: { brand: '', rows: [[{ cut: [0, 0, 2000, 716] }]] },
    });
    expect(cased.layout?.brand).toBe('Model D');
    expect(neutralDef(cased).layout?.brand).toBe('');
  });
});

describe('patching', () => {
  it('connects an output to an input, whichever is pressed first, and explains the new cable', () => {
    const onConnect = vi.fn();
    render(<SynthPanel {...props({ onConnect })} />);

    fireEvent.click(jack('CUT CV', 'input'), { clientX: 10, clientY: 20 });
    expect(pendingStore.get()).toBe('j.cutCv');
    fireEvent.click(jack('FILT CONT', 'output'), { clientX: 30, clientY: 40 });

    expect(onConnect).toHaveBeenCalledWith('j.filtCont', 'j.cutCv');
    expect(pendingStore.get()).toBeNull();
    expect(focusStore.get()).toMatchObject({
      kind: 'cable',
      id: 'j.filtCont>j.cutCv',
      at: 'j.filtCont',
      x: 30,
      y: 40,
      sticky: true,
    });
  });

  it('places the explanation by the jack when it was chosen from the keyboard', () => {
    render(<SynthPanel {...props()} />);
    fireEvent.keyDown(jack('MIX', 'output'), { key: 'Enter' });
    fireEvent.keyDown(jack('EXT', 'input'), { key: ' ' });
    expect(focusStore.get()).toMatchObject({ kind: 'cable', id: 'j.mix>j.ext', tip: true });
  });

  it('starts again from a jack of the same direction, and cancels on a second press', () => {
    const onConnect = vi.fn();
    render(<SynthPanel {...props({ onConnect })} />);

    fireEvent.click(jack('MIX', 'output'));
    fireEvent.click(jack('MAIN', 'output'));
    expect(pendingStore.get()).toBe('j.main');

    fireEvent.click(jack('MAIN', 'output'));
    expect(pendingStore.get()).toBeNull();
    expect(onConnect).not.toHaveBeenCalled();
  });

  it('drops a held cable on Escape, on a press elsewhere and when the mouse leaves', () => {
    const { container } = render(<SynthPanel {...props()} />);
    const svg = container.querySelector('svg') as SVGSVGElement;

    fireEvent.click(jack('MIX', 'output'));
    // The pointer draws a loose cable from the held jack.
    fireEvent.pointerMove(svg, { clientX: 300, clientY: 300 });
    expect(container.querySelectorAll('path[stroke="#ffffff"]').length).toBeGreaterThan(0);
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    expect(pendingStore.get()).toBeNull();

    fireEvent.click(jack('MIX', 'output'));
    fireEvent.click(svg);
    expect(pendingStore.get()).toBeNull();

    fireEvent.click(jack('MIX', 'output'));
    fireEvent.pointerLeave(svg, { pointerType: 'touch' });
    expect(pendingStore.get()).toBe('j.mix');
    fireEvent.pointerLeave(svg, { pointerType: 'mouse' });
    expect(pendingStore.get()).toBeNull();
  });

  it('clears the search spotlight on a press', () => {
    const { container } = render(<SynthPanel {...props()} />);
    act(() => findStore.set({ kind: 'control', id: 'filter.cutoff' }));
    fireEvent.pointerDown(container.querySelector('svg') as SVGSVGElement);
    expect(findStore.get()).toBeNull();
  });
});

describe('cables', () => {
  const cables: PatchCable[] = [
    { from: 'j.filtCont', to: 'j.cutCv', color: '#ffb020' },
    { from: 'j.mix', to: 'nowhere', color: '#38c6ff' },
  ];

  it('walks a new patch in: the old cables out one by one, then the new in, while the patch is new at once', () => {
    vi.useFakeTimers();
    try {
      const old: PatchCable[] = [
        { from: 'j.filtCont', to: 'j.cutCv', color: '#aa0001' },
        { from: 'j.mix', to: 'j.ext', color: '#aa0002' },
      ];
      const next: PatchCable[] = [
        { from: 'j.lfoTri', to: 'j.loudCv', color: '#00aa01' },
        { from: 'j.lfoSq', to: 'j.oscCv', color: '#00aa02' },
      ];
      const count = (c: HTMLElement, colour: string) =>
        c.querySelectorAll(`path[stroke="${colour}"]`).length;
      const { container, rerender } = render(<SynthPanel {...props({ cables: old })} />);
      // Past the panel opening, when cables arriving are the stored panel and are just there.
      act(() => {
        vi.advanceTimersByTime(1500);
      });
      rerender(<SynthPanel {...props({ cables: next })} />);
      // Still the old cables drawn, before the first step.
      expect(count(container, '#aa0001')).toBe(1);
      expect(count(container, '#00aa01')).toBe(0);

      // Two steps out, then the first of the new is in, the other not yet.
      act(() => {
        vi.advanceTimersByTime(150 * 2 + 1);
      });
      expect(count(container, '#00aa01')).toBe(1);
      expect(count(container, '#00aa02')).toBe(0);
      act(() => {
        vi.advanceTimersByTime(3000);
      });
      expect(count(container, '#00aa01')).toBe(1);
      expect(count(container, '#00aa02')).toBe(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it('draws a cable between its jacks, and skips one whose jack is unknown', () => {
    const { container } = render(<SynthPanel {...props({ cables })} />);
    expect(container.querySelectorAll('path[stroke="#ffb020"]')).toHaveLength(1);
    expect(container.querySelectorAll('path[stroke="#38c6ff"]')).toHaveLength(0);
  });

  it('explains a cable under the mouse, and lets go of it when the mouse leaves', () => {
    const { container } = render(<SynthPanel {...props({ cables })} />);
    const cable = container.querySelector('path[stroke="#ffb020"]')?.parentElement as Element;
    fireEvent.pointerEnter(cable, { pointerType: 'mouse', clientX: 5, clientY: 6 });
    expect(focusStore.get()).toMatchObject({ kind: 'cable', id: 'j.filtCont>j.cutCv', tip: true });
    fireEvent.pointerMove(cable, { pointerType: 'mouse', clientX: 7, clientY: 8 });
    expect(focusStore.get()).toMatchObject({ x: 7, y: 8 });
    fireEvent.pointerLeave(cable);
    expect(focusStore.get()).toMatchObject({ tip: false });
    // The focused cable is drawn lit.
    expect(container.querySelector('path[stroke-opacity="0.85"]')).not.toBeNull();
  });

  it('removes a cable when it is pressed', () => {
    const onRemoveCable = vi.fn();
    const { container } = render(<SynthPanel {...props({ cables, onRemoveCable })} />);
    act(() =>
      focusStore.set({
        kind: 'cable',
        id: 'j.filtCont>j.cutCv',
        from: 'j.filtCont',
        to: 'j.cutCv',
        x: 0,
        y: 0,
        tip: true,
      })
    );
    fireEvent.click(container.querySelector('path[stroke="#ffb020"]') as Element);
    expect(onRemoveCable).toHaveBeenCalledWith(0);
    expect(focusStore.get()).toBeNull();
  });

  it('fades a cable the sound map finds dead', () => {
    act(() =>
      mapStore.set({
        ...MAP_OFF,
        status: 'ready',
        state: { 'j.filtCont>j.cutCv': 'dead' },
      })
    );
    const { container } = render(<SynthPanel {...props({ cables, dimOn: true })} />);
    expect(container.querySelector('g[opacity="0.32"]')).not.toBeNull();
  });

  describe('dragging a plug', () => {
    const plugsOf = (container: HTMLElement) =>
      container.querySelectorAll<SVGGElement>('g[style*="grab"]');
    const filtCont = modelD.jacks.find((j) => j.id === 'j.filtCont');
    const loudCont = modelD.jacks.find((j) => j.id === 'j.loudCont');

    it('moves the cable to the output it is dropped on', () => {
      const onMoveCable = vi.fn();
      const onRemoveCable = vi.fn();
      const { container } = render(
        <SynthPanel {...props({ cables, onMoveCable, onRemoveCable })} />
      );
      const [fromPlug] = plugsOf(container);
      fireEvent.pointerDown(fromPlug, { clientX: filtCont?.x, clientY: filtCont?.y, pointerId: 1 });
      // A twitch under five pixels is not a drag.
      fireEvent.pointerMove(fromPlug, { clientX: (filtCont?.x ?? 0) + 2, clientY: filtCont?.y });
      fireEvent.pointerMove(fromPlug, { clientX: loudCont?.x, clientY: loudCont?.y });
      expect(focusStore.get()).toMatchObject({ id: 'j.loudCont>j.cutCv', prospect: true });
      expect(container.querySelector('circle.kys-pulse[stroke="#fff"]')).not.toBeNull();
      fireEvent.pointerUp(fromPlug, { clientX: loudCont?.x, clientY: loudCont?.y });

      expect(onMoveCable).toHaveBeenCalledWith(0, 'from', 'j.loudCont');
      expect(focusStore.get()).toMatchObject({ id: 'j.loudCont>j.cutCv', sticky: true });
      // The click that ends a drag does not unplug the cable.
      fireEvent.click(fromPlug);
      expect(onRemoveCable).not.toHaveBeenCalled();
    });

    it('puts the plug back when it is dropped away from a jack, and a plain press unplugs it', () => {
      const onMoveCable = vi.fn();
      const onRemoveCable = vi.fn();
      const { container } = render(
        <SynthPanel {...props({ cables, onMoveCable, onRemoveCable })} />
      );
      const [, toPlug] = plugsOf(container);
      fireEvent.pointerDown(toPlug, { clientX: 0, clientY: 0, pointerId: 1 });
      fireEvent.pointerMove(toPlug, { clientX: 1000, clientY: 5 });
      fireEvent.pointerCancel(toPlug);
      expect(onMoveCable).not.toHaveBeenCalled();

      fireEvent.pointerDown(toPlug, { clientX: 0, clientY: 0, pointerId: 1 });
      fireEvent.pointerUp(toPlug);
      fireEvent.click(toPlug);
      expect(onRemoveCable).toHaveBeenCalledWith(0);
    });

    it('has no draggable plugs without onMoveCable', () => {
      const { container } = render(<SynthPanel {...props({ cables })} />);
      expect(plugsOf(container)).toHaveLength(0);
    });
  });
});

describe('controls', () => {
  it('turns a knob from the keyboard, clamped to its range', () => {
    const onChange = vi.fn();
    const values = { ...modelD.init, 'mix.osc1': 10 };
    render(<SynthPanel {...props({ values, onChange })} />);
    const knob = screen.getAllByRole('slider', { name: 'VOLUME' })[0];
    fireEvent.keyDown(knob, { key: 'ArrowUp' });
    expect(onChange).toHaveBeenLastCalledWith('mix.osc1', 10);
    fireEvent.keyDown(knob, { key: 'ArrowDown' });
    expect(onChange).toHaveBeenLastCalledWith('mix.osc1', 9.8);
  });

  it('flips a rocker when it is pressed', () => {
    const onChange = vi.fn();
    render(<SynthPanel {...props({ onChange })} />);
    fireEvent.click(screen.getByRole('button', { name: 'A-440' }));
    expect(onChange).toHaveBeenCalledWith('out.a440', true);
  });

  it('turns a control a mod lane holds from the panel’s own value, not the lane’s it draws', () => {
    const onChange = vi.fn();
    const values = { ...modelD.init, 'mix.osc1': 4, 'out.a440': false };
    const moved = { 'mix.osc1': 8, 'out.a440': true };
    render(<SynthPanel {...props({ values, moved, onChange })} />);
    const knob = screen.getAllByRole('slider', { name: 'VOLUME' })[0];
    expect(knob).toHaveAttribute('aria-valuenow', '8');
    // Drawn at 8 and nudged down a step: the panel's 4 moves down by as much
    fireEvent.keyDown(knob, { key: 'ArrowDown' });
    const [id, v] = onChange.mock.lastCall!;
    expect(id).toBe('mix.osc1');
    expect(v).toBeCloseTo(3.8);
    // Drawn on, the rocker pressed: the panel's own (off) is what flips
    fireEvent.click(screen.getByRole('button', { name: 'A-440' }));
    expect(onChange).toHaveBeenLastCalledWith('out.a440', true);
  });

  it('marks where a lesson wants a control to go', () => {
    const plain = render(<SynthPanel {...props()} />).container;
    const target = { ...modelD.init, 'filter.cutoff': -4 };
    const marked = render(<SynthPanel {...props({ target })} />).container;
    expect(plain.querySelectorAll(`path[fill="${LAMP}"]`)).toHaveLength(0);
    expect(marked.querySelectorAll(`path[fill="${LAMP}"]`)).toHaveLength(1);
  });
});

describe('magnifier', () => {
  it('follows the pointer while zoomed, holds still during a mouse drag, and goes when zoom is off', () => {
    const { container, rerender } = render(<SynthPanel {...props({ zoom: 2 })} />);
    const svg = container.querySelector('svg') as SVGSVGElement;
    fireEvent.pointerMove(svg, { clientX: 400, clientY: 300, pointerType: 'mouse' });
    expect(lensStore.get()).toEqual({ x: 400, y: 300 });
    expect(container.querySelector('use[href="#kysPanelAll"]')).not.toBeNull();
    fireEvent.pointerMove(svg, { clientX: 500, clientY: 300, pointerType: 'mouse', buttons: 1 });
    expect(lensStore.get()).toEqual({ x: 400, y: 300 });

    rerender(<SynthPanel {...props({ zoom: 0 })} />);
    expect(lensStore.get()).toBeNull();
  });
});

describe('SynthPanel touch plates and marks', () => {
  // the Model D fixture with one plate (C4) and one mark added
  const withPlate: SynthDef = {
    ...modelD,
    controls: [
      ...modelD.controls,
      {
        id: 'kb.plate1',
        type: 'button',
        x: 40,
        y: 40,
        w: 30,
        h: 60,
        note: 60,
        kind: 'bool',
        def: false,
        ui: true,
        module: 'mode',
        label: 'Plate 1',
        name: 'Touch plate 1 (C)',
        help: 'Plays C4.',
      },
    ],
    marks: [
      {
        id: 'sun',
        name: 'The sun',
        help: 'A marker.',
        module: 'mode',
        rect: { x: 100, y: 40, w: 20, h: 20 },
      },
    ],
  };

  it('plays a plate’s note while it is held and lets it go, without changing the patch', () => {
    const onNote = vi.fn();
    const onChange = vi.fn();
    render(<SynthPanel {...props({ def: withPlate, onNote, onChange })} />);
    const plate = screen.getByRole('button', { name: 'Plate 1' });

    fireEvent.pointerDown(plate, { pointerId: 1 });
    expect(onNote).toHaveBeenLastCalledWith(60, true);
    expect(plate.getAttribute('aria-pressed')).toBe('true');

    fireEvent.pointerUp(plate, { pointerId: 1 });
    expect(onNote).toHaveBeenLastCalledWith(60, false);
    expect(onNote).toHaveBeenCalledTimes(2);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('sends a momentary button’s press on each click, never a change to the patch', () => {
    const withPress: SynthDef = {
      ...modelD,
      controls: [
        ...modelD.controls,
        {
          id: 'transport.next',
          type: 'button',
          x: 40,
          y: 40,
          w: 30,
          h: 20,
          press: 'next',
          kind: 'bool',
          def: false,
          ui: true,
          module: 'mod',
          label: 'NEXT',
          help: 'Steps the sequencers.',
        },
      ],
    };
    const onPress = vi.fn();
    const onChange = vi.fn();
    render(<SynthPanel {...props({ def: withPress, onPress, onChange })} />);
    const next = screen.getByRole('button', { name: 'NEXT' });
    fireEvent.click(next);
    fireEvent.click(next);
    expect(onPress.mock.calls).toEqual([['next'], ['next']]);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('lets a plate’s note go once, however many release events follow', () => {
    const onNote = vi.fn();
    render(<SynthPanel {...props({ def: withPlate, onNote })} />);
    const plate = screen.getByRole('button', { name: 'Plate 1' });

    fireEvent.pointerDown(plate, { pointerId: 1 });
    // up, cancel and lost capture can all arrive for one press, before the plate redraws
    act(() => {
      fireEvent.pointerUp(plate, { pointerId: 1 });
      fireEvent.pointerCancel(plate, { pointerId: 1 });
      fireEvent.lostPointerCapture(plate, { pointerId: 1 });
    });

    expect(onNote.mock.calls).toEqual([
      [60, true],
      [60, false],
    ]);
  });

  it('lets a held plate’s note go when the panel goes away', () => {
    const onNote = vi.fn();
    const { unmount } = render(<SynthPanel {...props({ def: withPlate, onNote })} />);
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Plate 1' }), { pointerId: 1 });

    unmount();

    expect(onNote).toHaveBeenLastCalledWith(60, false);
    expect(onNote).toHaveBeenCalledTimes(2);
  });

  it('plays a plate from the keyboard: held on Enter or Space, let go on key up', () => {
    const onNote = vi.fn();
    render(<SynthPanel {...props({ def: withPlate, onNote })} />);
    const plate = screen.getByRole('button', { name: 'Plate 1' });
    expect(plate.getAttribute('tabindex')).toBe('0');

    fireEvent.keyDown(plate, { key: ' ' });
    fireEvent.keyDown(plate, { key: ' ', repeat: true });
    expect(onNote.mock.calls).toEqual([[60, true]]);

    fireEvent.keyUp(plate, { key: ' ' });
    expect(onNote).toHaveBeenLastCalledWith(60, false);
    expect(onNote).toHaveBeenCalledTimes(2);
  });

  it('points the hover card at a mark', () => {
    const { container } = render(<SynthPanel {...props({ def: withPlate })} />);
    const mark = container.querySelector('rect[aria-label="The sun"]');
    if (!mark) throw new Error('no mark drawn');
    fireEvent.pointerEnter(mark, { clientX: 5, clientY: 6, pointerType: 'mouse' });
    expect(focusStore.get()).toMatchObject({ kind: 'mark', id: 'sun', tip: true });
  });

  it('draws marks under the controls, so a control inside a mark keeps its own card', () => {
    const { container } = render(<SynthPanel {...props({ def: withPlate })} />);
    const mark = container.querySelector('rect[aria-label="The sun"]');
    if (!mark) throw new Error('no mark drawn');
    const plate = screen.getByRole('button', { name: 'Plate 1' });
    // later in the SVG is on top: the control must come after the mark
    expect(mark.compareDocumentPosition(plate) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
