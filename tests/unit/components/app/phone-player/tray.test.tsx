// @vitest-environment happy-dom

/**
 * The phone player's tray (`f-phone-player` t-408): the panel's own knob and fader drawn alone, in their tray mode, and
 * switches as segments. The tray scrolls with the page, so a vertical swipe over a knob must leave it alone and a
 * sideways drag turns it; a fader is taken by its cap only. A control turned in the tray calls the same change, with
 * the same id and value, as the panel's own part does.
 *
 * @see components/app/phone-player/tray.tsx
 * @see components/app/panel/parts.tsx
 */

import { describe, it, expect, vi, beforeAll } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  Tray,
  trayKind,
  segmentOptions,
  longestValue,
  MAX_SEGMENTS,
} from '@/components/app/phone-player/tray';
import { Knob, type PanelCtx } from '@/components/app/panel/parts';
import { trayCells } from '@/components/app/phone-player/phone-player';
import { getSynthDef, SYNTH_DEFS } from '@/lib/app/synths/defs';
import type { Control, KnobControl, SynthDef } from '@/lib/app/synths/contract';
import { formatValue } from '@/lib/app/synths/lib/patch';

const IDENTITY = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
beforeAll(() => {
  Object.assign(SVGElement.prototype, {
    getScreenCTM: () => ({ ...IDENTITY, inverse: () => IDENTITY }),
    setPointerCapture: () => undefined,
    releasePointerCapture: () => undefined,
  });
});

const modelD = getSynthDef('model-d')!;
const b2600 = getSynthDef('b2600')!;

function tray(def: SynthDef, ids: string[], onChange = vi.fn()) {
  render(
    <Tray
      def={def}
      values={def.init}
      target={null}
      cells={ids.map((id) => ({ id }))}
      onChange={onChange}
      onInspect={vi.fn()}
      head={null}
    />
  );
  return onChange;
}

const at = (x: number, y: number) => ({
  clientX: x,
  clientY: y,
  pointerId: 1,
  pointerType: 'touch',
});

describe('a knob in the tray', () => {
  it('lets the page scroll: its hit area pans vertically', () => {
    tray(modelD, ['filter.cutoff']);
    expect(screen.getByRole('slider', { name: /CUTOFF/ }).getAttribute('style')).toContain(
      'touch-action: pan-y'
    );
  });

  it('leaves a mostly vertical swipe to the page, and turns by a sideways drag (right raises)', () => {
    const onChange = tray(modelD, ['filter.cutoff']);
    const knob = screen.getByRole('slider', { name: /CUTOFF/ });
    fireEvent.pointerDown(knob, at(100, 100));
    fireEvent.pointerMove(knob, at(102, 60));
    fireEvent.pointerMove(knob, at(104, 20));
    fireEvent.pointerUp(knob, at(104, 20));
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.pointerDown(knob, at(100, 100));
    // The move that reads it as a turn starts the turn there: the knob does not jump by it.
    fireEvent.pointerMove(knob, at(140, 102));
    const first = onChange.mock.calls.at(-1);
    if (first) expect(Number(first[1])).toBeCloseTo(Number(modelD.init['filter.cutoff']), 5);
    fireEvent.pointerMove(knob, at(180, 102));
    expect(onChange).toHaveBeenCalled();
    const [id, v] = onChange.mock.calls.at(-1)!;
    expect(id).toBe('filter.cutoff');
    expect(Number(v)).toBeGreaterThan(Number(modelD.init['filter.cutoff']));
  });

  it('turns at once with a mouse, which does not scroll by dragging', () => {
    const onChange = tray(modelD, ['filter.cutoff']);
    const knob = screen.getByRole('slider', { name: /CUTOFF/ });
    fireEvent.pointerDown(knob, { ...at(100, 100), pointerType: 'mouse' });
    fireEvent.pointerMove(knob, { ...at(140, 100), pointerType: 'mouse' });
    expect(Number(onChange.mock.calls.at(-1)?.[1])).toBeGreaterThan(
      Number(modelD.init['filter.cutoff'])
    );
  });

  it('calls the same change as the panel’s own knob, for the same key', () => {
    const c = modelD.controls.find(
      (x): x is KnobControl => x.id === 'filter.cutoff' && x.type === 'knob'
    )!;
    const ctx: PanelCtx = {
      outline: false,
      theme: modelD.theme,
      ink: modelD.theme.ink,
      panelFill: modelD.theme.panel,
    };
    const panel = vi.fn();
    const { unmount } = render(
      <svg>
        <Knob c={c} value={modelD.init[c.id]} target={null} ctx={ctx} onChange={panel} />
      </svg>
    );
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowUp' });
    const panelCall = panel.mock.calls[0];
    unmount();

    const inTray = tray(modelD, ['filter.cutoff']);
    fireEvent.keyDown(screen.getByRole('slider', { name: /CUTOFF/ }), { key: 'ArrowUp' });
    expect(inTray.mock.calls[0]).toEqual(panelCall);
  });
});

describe('a fader in the tray', () => {
  it('is taken by its cap alone, so a swipe over its slot scrolls', () => {
    tray(b2600, ['vcf.freq']);
    const hit = screen.getByRole('slider', { name: /FILTER FREQUENCY/ });
    // The cap's box: about the cap's size, not the 200-unit slot.
    expect(Number(hit.getAttribute('height'))).toBeLessThan(80);
  });
});

describe('a readout in the tray', () => {
  const easel = getSynthDef('buchla-easel')!;

  it('is whole, over the room of the longest the control can show', () => {
    tray(easel, [easel.mainControls![0]]);
    const c = easel.controls.find((x) => x.id === easel.mainControls![0])!;
    const value = document.querySelector('.kys-tray-value')!;
    expect(value.textContent).toBe(formatValue(c, easel.init[c.id], easel.init));
    const room = value.getAttribute('data-longest')!;
    expect(room.length).toBeGreaterThanOrEqual(value.textContent.length);
    const cell = value.closest('li')!;
    expect(Number(cell.style.getPropertyValue('--chars'))).toBe(room.length);
  });

  it('knows a switch’s longest position, and a knob’s longest reading at a value it can have', () => {
    const wave = getSynthDef('tb-303')!;
    const c = wave.controls.find((x) => x.id === 'osc.wave')!;
    const labels = c.kind === 'enum' ? c.options.map((o) => formatValue(c, o.v)) : [];
    expect(longestValue(wave, c).length).toBe(Math.max(...labels.map((l) => l.length)));
    const cutoff = modelD.controls.find((x) => x.id === 'filter.cutoff')!;
    expect(longestValue(modelD, cutoff)).toMatch(/ Hz$/);
  });

  it('is clear of a fader’s slot: one that runs far past its travel is drawn no longer than its cell', () => {
    tray(easel, [easel.mainControls![0]]);
    const svg = document.querySelector('.kys-tray-svg')!;
    const [, top, , height] = svg.getAttribute('viewBox')!.split(' ').map(Number);
    const slot = svg.querySelector('rect[rx="7"]')!;
    const from = Number(slot.getAttribute('y'));
    expect(from).toBeGreaterThan(top);
    expect(from + Number(slot.getAttribute('height'))).toBeLessThan(top + height);
  });
});

describe('switches in the tray', () => {
  const all: Control[] = SYNTH_DEFS.flatMap((d) => d.controls).filter((c) => !c.ui);
  const first = (pred: (c: Control) => boolean) => all.find(pred);

  it('draws a bool as Off | On', () => {
    const c = first((x) => x.kind === 'bool')!;
    expect(trayKind(c)).toBe('segments');
    expect(segmentOptions(c).map((o) => o.label)).toEqual(['Off', 'On']);
  });

  it('draws a slide, rocker or toggle of a few positions as segments named by their labels', () => {
    for (const type of ['slide', 'rocker', 'toggle'] as const) {
      const c = first(
        (x) =>
          x.type === type &&
          x.kind === 'enum' &&
          x.options.filter((o) => !o.hide).length <= MAX_SEGMENTS
      );
      if (!c) continue;
      expect(trayKind(c)).toBe('segments');
      expect(segmentOptions(c).every((o) => o.label.length > 0)).toBe(true);
    }
  });

  it('lists a hidden option only while it is the value', () => {
    const c = first((x) => x.kind === 'enum' && x.options.some((o) => o.hide));
    if (!c || c.kind !== 'enum') throw new Error('no switch with a hidden option');
    const hidden = c.options.find((o) => o.hide)!;
    expect(segmentOptions(c).some((o) => o.v === hidden.v)).toBe(false);
    expect(segmentOptions(c, hidden.v).some((o) => o.v === hidden.v)).toBe(true);
  });

  it('draws a select of more than four positions as a dropdown', () => {
    const c = first(
      (x) =>
        x.type === 'select' &&
        x.kind === 'enum' &&
        x.options.filter((o) => !o.hide).length > MAX_SEGMENTS
    )!;
    expect(trayKind(c)).toBe('dropdown');
  });

  it('sets the switch from a tapped segment', () => {
    const tb = getSynthDef('tb-303')!;
    const onChange = tray(tb, ['osc.wave']);
    const segs = screen.getAllByRole('radio');
    const off = segs.find((s) => s.getAttribute('aria-checked') === 'false')!;
    fireEvent.click(off);
    expect(onChange).toHaveBeenCalledWith('osc.wave', expect.anything());
  });
});

describe('trayCells', () => {
  const main = modelD.mainControls ?? [];

  it('is the main controls, and a chosen chip’s control at the end when it is not one of them', () => {
    expect(trayCells({ def: modelD, main, step: null, chosen: null }).map((c) => c.id)).toEqual(
      main
    );
    const cells = trayCells({ def: modelD, main, step: null, chosen: 'lfo.rate' });
    expect(cells.at(-1)).toEqual({ id: 'lfo.rate', own: true });
    expect(trayCells({ def: modelD, main, step: null, chosen: main[1] })).toHaveLength(main.length);
  });

  it('is a step’s own controls, in its order and numbered, leaving its cables out', () => {
    const cells = trayCells({
      def: modelD,
      main,
      chosen: null,
      step: {
        title: 'Patch it',
        module: 'filter',
        why: '',
        set: { 'filter.emphasis': 5, 'filter.cutoff': 2 },
        cables: [['j.lfoTri', 'j.cutCv']],
      },
    });
    expect(cells).toEqual([
      { id: 'filter.emphasis', n: 1 },
      { id: 'filter.cutoff', n: 2 },
    ]);
  });

  it('leaves out a panel mode a step sets', () => {
    const mode = modelD.controls.find((c) => c.id !== 'filter.cutoff')!;
    const def = {
      ...modelD,
      controls: modelD.controls.map((c): Control => (c === mode ? { ...c, ui: true } : c)),
    };
    const cells = trayCells({
      def,
      main,
      chosen: null,
      step: { title: 'Mode', module: 'filter', why: '', set: { [mode.id]: 1, 'filter.cutoff': 2 } },
    });
    expect(cells).toEqual([{ id: 'filter.cutoff', n: 1 }]);
  });
});

describe('the tray’s cells', () => {
  const findIn = (pred: (c: Control) => boolean) => {
    for (const d of SYNTH_DEFS) {
      const c = d.controls.find((x) => !x.ui && pred(x));
      if (c) return { def: d, c };
    }
    throw new Error('no such control in the registry');
  };

  it('sets a select of many positions from its dropdown', () => {
    const { def, c } = findIn((x) => trayKind(x) === 'dropdown');
    const onChange = tray(def, [c.id]);
    const select = screen.getByRole('combobox');
    const opts = segmentOptions(c);
    fireEvent.change(select, { target: { value: String(opts.length - 1) } });
    expect(onChange).toHaveBeenCalledWith(c.id, opts[opts.length - 1].v);
  });

  it('draws a continuous control the panel draws some other way as a plain slider', () => {
    const { def, c } = findIn((x) => trayKind(x) === 'range' && x.kind === 'cont');
    const onChange = tray(def, [c.id]);
    const range = screen.getByRole('slider');
    if (c.kind !== 'cont') throw new Error('not continuous');
    fireEvent.change(range, { target: { value: String(c.max) } });
    expect(onChange).toHaveBeenCalledWith(c.id, c.max);
  });

  it('numbers a step’s cells, marks this patch’s own, skips an unknown id, and opens the Inspector from a name', () => {
    const onInspect = vi.fn();
    render(
      <Tray
        def={modelD}
        values={modelD.init}
        target={null}
        cells={[{ id: 'filter.cutoff', n: 1 }, { id: 'lfo.rate', own: true }, { id: 'no.such' }]}
        onChange={vi.fn()}
        onInspect={onInspect}
        head="Head"
      />
    );
    const cells = screen.getAllByRole('listitem');
    expect(cells).toHaveLength(2);
    expect(cells[0].querySelector('.kys-tray-num')?.textContent).toBe('1');
    expect(cells[1].hasAttribute('data-own')).toBe(true);
    expect(cells[1].textContent).toContain('This patch’s');
    fireEvent.click(screen.getByRole('button', { name: 'LFO RATE' }));
    expect(onInspect).toHaveBeenCalledWith('lfo.rate');
  });
});
