// @vitest-environment happy-dom

/**
 * Mod lanes in the module and the hook (`f-step-sequencer` t-82): a lane is added and drawn (by pointer and from the
 * keyboard), a stroke is one Undo, playing sends each loop with the voice's settings where the lanes change them, a
 * lane for a control this synth lacks is kept and sends nothing, the panel moving resends the loop playing, and the
 * hook says what the lanes set on the step being heard. While a pattern longer than a page plays, the keys and the lanes
 * turn to the page the playhead is on (t-87), and a page chosen by hand holds until its next turn. The engine is a fake
 * that records what it is sent.
 *
 * @see components/app/sequencer/mod-lanes.tsx
 * @see components/app/sequencer/use-sequencer.ts
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useMemo } from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Sequencer } from '@/components/app/sequencer/sequencer';
import { laneStore } from '@/components/app/synth/stores';
import { moduleOf } from '@/lib/app/synths/lib/modules';
import { controlNames, nudged } from '@/components/app/sequencer/mod-lanes';
import type { MidiOut } from '@/components/app/sequencer/use-midi-out';
import { SYNTH_DEFS, getSynthDef } from '@/lib/app/synths/defs';
import {
  useSequencer,
  type LaneTarget,
  type Sequencer as SeqState,
} from '@/components/app/sequencer/use-sequencer';
import { importPhrase } from '@/lib/app/sequencer/import';
import { emptyStep, newPattern, type Pattern } from '@/lib/app/sequencer/pattern';
import type { SynthMessage } from '@/lib/app/synths/audio/dsp-core';
import type { LoopEvent } from '@/lib/app/synths/audio/pattern-player';
import type {
  Control,
  ControlValues,
  EngineParams,
  Phrase,
  SynthDef,
} from '@/lib/app/synths/contract';

vi.mock('@/lib/logging', () => ({
  logger: { warn: vi.fn(), error: vi.fn(), info: vi.fn(), debug: vi.fn() },
}));

/** Eight sixteenths: a note on steps 1, 3, 5 and 7. */
const RIFF: Phrase = {
  bpm: 120,
  loop: true,
  steps: [
    [0, 48, 0.25],
    [0.5, 51, 0.25],
    [1, 55, 0.25],
    [1.5, 60, 0.25],
  ],
};

const CUTOFF: Control = {
  id: 'cutoff',
  x: 0,
  y: 0,
  module: 'filter',
  help: '',
  type: 'knob',
  r: 10,
  style: 'pro1',
  kind: 'cont',
  min: 0,
  max: 100,
  def: 40,
};
const DEF = {
  id: 'test',
  controls: [CUTOFF],
  init: { cutoff: 40 },
} as unknown as SynthDef;
const PANEL: ControlValues = { cutoff: 40 };

/** The voice's settings for a set of lane values: just enough to tell which set made them. */
const madeFor = (set: ControlValues, panel = PANEL) =>
  ({ made: { ...panel, ...set } }) as unknown as EngineParams;

function fakeEngine() {
  const sent: SynthMessage[] = [];
  return {
    sent,
    send: vi.fn((m: SynthMessage) => void sent.push(m)),
    frame: 0,
    ctx: { sampleRate: 48000 },
  };
}

let engine: ReturnType<typeof fakeEngine>;
let state: SeqState;

/** Times the module has rendered: it reads `held` once a render. */
let renders = 0;

function Harness({
  panel = PANEL,
  def = DEF,
  midiOut,
  rack,
}: {
  panel?: ControlValues;
  def?: SynthDef;
  midiOut?: MidiOut;
  rack?: boolean;
}) {
  // Made afresh only when the panel or the synth changes, as the page does.
  const lanes = useMemo<LaneTarget>(
    () => ({ def, paramsFor: (set) => madeFor(set, panel) }),
    [def, panel]
  );
  const seq = useSequencer({ engine, ensureAudio: async () => true, riff: RIFF, lanes });
  state = seq;
  return (
    <Sequencer
      seq={{
        ...seq,
        held: () => {
          renders += 1;
          return seq.held();
        },
      }}
      playing={seq.playing}
      onPlay={() => void seq.play()}
      onStop={seq.stop}
      def={def}
      panel={panel}
      midiOut={midiOut}
      rack={rack}
      transport
    />
  );
}

const sentOf = <T extends SynthMessage['type']>(type: T) =>
  engine.sent.filter((m): m is Extract<SynthMessage, { type: T }> => m.type === type);
const cells = () =>
  within(screen.getByRole('group', { name: 'cutoff lane' })).getAllByRole('slider');
const addCutoff = () => {
  fireEvent.click(screen.getByRole('combobox', { name: 'Mod lane' }));
  fireEvent.click(screen.getByRole('option', { name: 'cutoff' }));
};
const valueOn = (step: number) => state.pattern.parts[0].steps[step].mod?.cutoff;
/** Copy, paste and clear are in the Edit menu: opened, then the item chosen. */
const menu = (name: string) => {
  fireEvent.click(screen.getByRole('button', { name: 'Copy, paste and clear' }));
  fireEvent.click(screen.getByRole('menuitem', { name }));
};
/** Lays the cells out 20 wide and 40 high, from the left. */
const layOut = () =>
  cells().forEach((c, k) => {
    c.getBoundingClientRect = () =>
      ({ left: k * 20, right: k * 20 + 18, top: 0, bottom: 40, height: 40, width: 18 }) as DOMRect;
  });

/** The riff with a cutoff lane at 80 on step 1 and 10 on step 3. */
function laned(): Pattern {
  const p = importPhrase(RIFF);
  p.lanes = ['cutoff'];
  p.parts[0].steps[0] = { ...p.parts[0].steps[0], mod: { cutoff: 80 } };
  p.parts[0].steps[2] = { ...p.parts[0].steps[2], mod: { cutoff: 10 } };
  return p;
}

beforeEach(() => {
  engine = fakeEngine();
});

describe('the lanes in the module', () => {
  it('names every control a lane can be given apart from the rest, on every synth', () => {
    for (const def of SYNTH_DEFS) {
      const names = [...controlNames(def).values()];
      const twice = names.filter((n, i) => names.indexOf(n) !== i);
      expect(twice, def.id).toEqual([]);
    }
    // The Pro-1's two OCTAVE knobs share their label and their module: each says which oscillator it is on.
    const pro1 = controlNames(getSynthDef('pro-1')!);
    expect([pro1.get('oscA.octave'), pro1.get('oscB.octave')]).toEqual([
      'OCTAVE · osc A',
      'OCTAVE · osc B',
    ]);
  });

  it('adds a lane for a control of the synth on the panel', () => {
    render(<Harness />);
    addCutoff();
    expect(state.pattern.lanes).toEqual(['cutoff']);
    expect(cells()).toHaveLength(8);
    expect(cells()[0]).toHaveAttribute('aria-valuetext', 'panel value, 40');
  });

  it('sets a value from the keyboard, starting at the panel’s, and clears it with Delete', () => {
    render(<Harness />);
    addCutoff();
    fireEvent.keyDown(cells()[0], { key: 'ArrowUp' });
    expect(valueOn(0)).toBe(42);
    fireEvent.keyDown(cells()[0], { key: 'PageUp' });
    expect(valueOn(0)).toBe(52);
    fireEvent.keyDown(cells()[0], { key: 'ArrowRight' });
    expect(cells()[1]).toHaveFocus();
    fireEvent.keyDown(cells()[0], { key: 'Delete' });
    expect(state.pattern.parts[0].steps[0].mod).toBeUndefined();
  });

  it('draws a stroke across the cells at their heights, undone as one', () => {
    render(<Harness />);
    addCutoff();
    cells().forEach((c, k) => {
      c.getBoundingClientRect = () =>
        ({
          left: k * 20,
          right: k * 20 + 18,
          top: 0,
          bottom: 40,
          height: 40,
          width: 18,
        }) as DOMRect;
    });
    const strip = screen.getByRole('group', { name: 'cutoff lane' });
    fireEvent.pointerDown(strip, { button: 0, clientX: 5, clientY: 0, pointerId: 1 });
    fireEvent.pointerMove(strip, { clientX: 25, clientY: 30, pointerId: 1 });
    fireEvent.pointerMove(strip, { clientX: 45, clientY: 20, pointerId: 1 });
    fireEvent.pointerUp(strip, { pointerId: 1 });
    expect([valueOn(0), valueOn(1), valueOn(2)]).toEqual([100, 25, 50]);
    // A move with the button up draws nothing
    fireEvent.pointerMove(strip, { clientX: 65, clientY: 0, pointerId: 1 });
    expect(valueOn(3)).toBeUndefined();
    act(() => state.undo());
    expect(state.pattern.parts[0].steps.every((s) => !s.mod)).toBe(true);
    expect(state.pattern.lanes).toEqual(['cutoff']);
  });

  it('keeps a lane for a control this synth lacks, says so, and removes a lane', () => {
    render(<Harness />);
    const p = laned();
    p.lanes = ['cutoff', 'gone'];
    p.parts[0].steps[1] = { ...p.parts[0].steps[1], mod: { gone: 3 } };
    act(() => void state.load(p, { id: null, name: 'test' }));
    fireEvent.click(screen.getByRole('tab', { name: 'gone' }));
    expect(
      screen.getByText('Not on this synth: kept with the pattern, and silent here.')
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'cutoff' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove the cutoff lane' }));
    expect(state.pattern.lanes).toEqual(['gone']);
    expect(state.pattern.parts[0].steps[1].mod).toEqual({ gone: 3 });
  });
});

/** The test synth with a second control, a stepped knob, for a lane to move to. */
const RES: Control = { ...CUTOFF, id: 'res', min: 0, max: 10, def: 2, step: 1 };
const DEF_RES = { ...DEF, controls: [CUTOFF, RES], init: { cutoff: 40, res: 2 } } as SynthDef;
const PANEL_RES: ControlValues = { cutoff: 40, res: 2 };

describe('the open lane on the panel, from the rack (`f-sequencer-tray`)', () => {
  const open = () => {
    const p = laned();
    p.parts[0].steps = Array.from({ length: 32 }, (_, i) => p.parts[0].steps[i] ?? emptyStep());
    act(() => void state.load(p, { id: null, name: 'test' }));
  };

  it('points at what the step chosen sets, or the one under the pointer, with no gap between two', () => {
    const { unmount } = render(<Harness rack />);
    open();
    expect(laneStore.get()).toEqual({ id: 'cutoff', step: 0, value: 80 });
    const seen: unknown[] = [];
    const stop = laneStore.subscribe(() => seen.push(laneStore.get()));
    fireEvent.pointerEnter(cells()[2]);
    expect(laneStore.get()).toEqual({ id: 'cutoff', step: 2, value: 10 });
    fireEvent.pointerLeave(screen.getByRole('group', { name: 'cutoff lane' }));
    expect(laneStore.get()).toEqual({ id: 'cutoff', step: 0, value: 80 });
    // A gap would have the page render, as it reads whose lane it is.
    expect(seen).not.toContain(null);
    stop();
    unmount();
    expect(laneStore.get()).toBeNull();
  });

  it('lets go of a step under the pointer once the page has turned from under it', () => {
    render(<Harness rack />);
    open();
    fireEvent.pointerEnter(cells()[2]);
    expect(laneStore.get()?.step).toBe(2);
    fireEvent.click(screen.getByRole('button', { name: /^Page 2,/ }));
    expect(laneStore.get()?.step).toBe(16);
  });

  it('points at nothing from the sheet, which covers the panel', () => {
    render(<Harness />);
    open();
    fireEvent.pointerEnter(cells()[2]);
    expect(laneStore.get()).toBeNull();
  });
});

describe('the lane tabs', () => {
  const twoLanes = () => {
    const p = laned();
    p.lanes = ['cutoff', 'gone'];
    return p;
  };

  it('shows one lane at a time, the one whose tab is chosen', () => {
    render(<Harness />);
    act(() => void state.load(twoLanes(), { id: null, name: 'test' }));
    expect(screen.getByRole('tab', { name: 'cutoff' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('group', { name: 'cutoff lane' })).toBeTruthy();
    expect(screen.queryByRole('group', { name: 'gone lane' })).toBeNull();

    fireEvent.keyDown(screen.getByRole('tab', { name: 'cutoff' }), { key: 'ArrowRight' });
    expect(screen.getByRole('tab', { name: 'gone' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('group', { name: 'gone lane' })).toBeTruthy();
    expect(screen.queryByRole('group', { name: 'cutoff lane' })).toBeNull();
  });

  it('draws each lane in the colour of the module it moves, on its tab and on its values (t-460)', () => {
    const AMP: Control = { ...CUTOFF, id: 'level', module: 'amp' };
    const def = { ...DEF, controls: [CUTOFF, AMP], init: { cutoff: 40, level: 40 } } as SynthDef;
    render(<Harness def={def} panel={{ cutoff: 40, level: 40 }} />);
    const p = laned();
    p.lanes = ['cutoff', 'level', 'gone'];
    act(() => void state.load(p, { id: null, name: 'test' }));
    const tone = (el: Element | null) =>
      el instanceof HTMLElement ? el.style.getPropertyValue('--lane-tone') : null;
    const lane = () => document.querySelector('.kys-seq-lane');
    const tab = (name: string) => screen.getByRole('tab', { name });
    expect(tone(tab('cutoff'))).toBe(moduleOf('filter').tone);
    expect(tone(tab('level'))).toBe(moduleOf('amp').tone);
    expect(moduleOf('filter').tone).not.toBe(moduleOf('amp').tone);
    expect(tone(lane())).toBe(moduleOf('filter').tone);
    expect(lane()?.getAttribute('data-module')).toBe('filter');
    fireEvent.click(tab('level'));
    expect(tone(lane())).toBe(moduleOf('amp').tone);
    expect(lane()?.getAttribute('data-module')).toBe('amp');
    // One for a control this synth has not got belongs to no module.
    fireEvent.click(tab('gone'));
    expect(lane()?.getAttribute('data-module')).toBeNull();
  });

  it('opens the tab of a lane just added', () => {
    render(<Harness />);
    const p = importPhrase(RIFF);
    p.lanes = ['gone'];
    p.parts[0].steps[1] = { ...p.parts[0].steps[1], mod: { gone: 3 } };
    act(() => void state.load(p, { id: null, name: 'test' }));
    fireEvent.click(screen.getByRole('combobox', { name: 'Mod lane' }));
    fireEvent.click(screen.getByRole('option', { name: 'cutoff' }));
    expect(state.pattern.lanes).toEqual(['gone', 'cutoff']);
    expect(screen.getByRole('tab', { name: 'cutoff' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('group', { name: 'cutoff lane' })).toBeTruthy();
  });

  it('opens the tab before when the last one is removed', () => {
    render(<Harness />);
    act(() => void state.load(twoLanes(), { id: null, name: 'test' }));
    fireEvent.click(screen.getByRole('tab', { name: 'gone' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove the gone lane' }));
    expect(state.pattern.lanes).toEqual(['cutoff']);
    expect(screen.getByRole('group', { name: 'cutoff lane' })).toBeTruthy();
  });

  it('shows every lane in View all, and offers it only with more than one lane', () => {
    render(<Harness />);
    act(() => void state.load(laned(), { id: null, name: 'test' }));
    expect(screen.queryByRole('button', { name: 'View all lanes' })).toBeNull();

    act(() => void state.load(twoLanes(), { id: null, name: 'test' }));
    // The tabs name the open lane, so the module has no select for it; View all gives each lane its own.
    expect(screen.queryByRole('combobox', { name: 'Lane' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'View all lanes' }));
    const dialog = screen.getByRole('dialog', { name: 'Mod lanes' });
    expect(within(dialog).getByRole('group', { name: 'cutoff lane' })).toBeTruthy();
    expect(within(dialog).getByRole('group', { name: 'gone lane' })).toBeTruthy();
    expect(within(dialog).getAllByRole('combobox', { name: 'Lane' })).toHaveLength(2);
  });

  it('opens the control list on a second press of the open tab, not the first press of another', () => {
    render(<Harness def={DEF_RES} panel={PANEL_RES} />);
    const p = laned();
    p.lanes = ['cutoff', 'res'];
    p.parts[0].steps[1] = { ...p.parts[0].steps[1], mod: { res: 3 } };
    act(() => void state.load(p, { id: null, name: 'test' }));
    fireEvent.click(screen.getByRole('tab', { name: /^res/ }));
    expect(screen.queryByRole('listbox', { name: 'Move the lane to' })).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: /^res/ }));
    const list = screen.getByRole('listbox', { name: 'Move the lane to' });
    fireEvent.keyDown(list, { key: 'Escape' });
    expect(screen.queryByRole('listbox', { name: 'Move the lane to' })).toBeNull();
  });

  it('moves the open lane to the control picked, its values carried to the same height', () => {
    render(<Harness def={DEF_RES} panel={PANEL_RES} />);
    act(() => void state.load(laned(), { id: null, name: 'test' }));
    fireEvent.click(screen.getByRole('tab', { name: /^cutoff/ }));
    fireEvent.click(screen.getByRole('option', { name: 'res' }));
    expect(state.pattern.lanes).toEqual(['res']);
    // Cutoff 80 and 10 of 0..100 are 80% and 10% up the lane: res (0..10, by 1) there is 8 and 1.
    expect(state.pattern.parts[0].steps[0].mod).toEqual({ res: 8 });
    expect(state.pattern.parts[0].steps[2].mod).toEqual({ res: 1 });
    expect(screen.getByRole('tab', { name: /^res/ })).toHaveAttribute('aria-selected', 'true');
  });

  it('clears the open lane in the part with Clear all, and keeps the lane', () => {
    render(<Harness />);
    act(() => void state.load(laned(), { id: null, name: 'test' }));
    const clear = screen.getByRole('button', { name: 'Clear the cutoff lane' });
    fireEvent.click(clear);
    expect(state.pattern.lanes).toEqual(['cutoff']);
    expect(state.pattern.parts[0].steps.every((s) => !s.mod)).toBe(true);
    expect(clear).toBeDisabled();
  });
});

describe('editing around the lanes', () => {
  it('shows Add lane under the steps with no lanes yet, and no button to show it (t-299)', () => {
    render(<Harness />);
    expect(screen.getByRole('group', { name: 'Mod lanes' })).toBeTruthy();
    expect(screen.getByRole('combobox', { name: 'Mod lane' }).textContent).toContain('Add lane');
    expect(screen.queryByRole('button', { name: 'Mod lanes' })).toBeNull();
  });

  it('shows the lanes of a pattern as it is opened', () => {
    render(<Harness />);
    act(() => void state.load(laned(), { id: null, name: 'test' }));
    expect(cells()).toHaveLength(8);
  });

  it('clears a cell on a double press, undone as one with the presses before it', () => {
    render(<Harness />);
    act(() => void state.load(laned(), { id: null, name: 'test' }));
    layOut();
    const strip = screen.getByRole('group', { name: 'cutoff lane' });
    // Two presses at the top of the first cell, then the double click they make
    for (let k = 0; k < 2; k++) {
      fireEvent.pointerDown(strip, { button: 0, clientX: 5, clientY: 0, pointerId: 1 });
      fireEvent.pointerUp(strip, { pointerId: 1 });
    }
    expect(valueOn(0)).toBe(100);
    fireEvent.doubleClick(cells()[0]);
    expect(valueOn(0)).toBeUndefined();
    act(() => state.undo());
    expect(valueOn(0)).toBe(80);
  });

  it('pastes a step copied before its lane was removed, without the lane’s value', () => {
    render(<Harness />);
    act(() => void state.load(laned(), { id: null, name: 'test' }));
    const first = structuredClone(state.pattern.parts[0].steps[0]);
    menu('Copy step');
    fireEvent.click(screen.getByRole('button', { name: 'Remove the cutoff lane' }));
    // The step emptied, so the paste is a change
    act(() => {
      state.edit((q) => ({
        ...q,
        parts: [
          { steps: q.parts[0].steps.map((x, i) => (i === 0 ? { on: false, notes: [] } : x)) },
        ],
      }));
    });
    menu('Paste step');
    const { mod: _mod, ...notes } = first;
    expect(state.pattern.parts[0].steps[0]).toEqual(notes);
  });

  it('keeps the lanes’ values through Clear', () => {
    render(<Harness />);
    act(() => void state.load(laned(), { id: null, name: 'test' }));
    menu('Clear');
    const steps = state.pattern.parts[0].steps;
    expect(steps.every((s) => s.notes.length === 0)).toBe(true);
    expect([valueOn(0), valueOn(2)]).toEqual([80, 10]);
  });

  it('moves a switch or a choice by one option on every press from the keyboard', () => {
    const at = {
      x: 0,
      y: 0,
      module: 'filter' as const,
      help: '',
      type: 'button' as const,
      w: 10,
      h: 10,
    };
    const sw: Control = { ...at, id: 'sw', kind: 'bool', def: false };
    const wave: Control = {
      ...at,
      id: 'wave',
      kind: 'enum',
      def: 'saw',
      options: [
        { v: 'saw', label: 'Saw' },
        { v: 'tri', label: 'Triangle' },
        { v: 'sq', label: 'Square' },
      ],
    };
    expect(nudged(sw, false, 1, 1 / 50)).toBe(true);
    expect(nudged(sw, true, -1, 1 / 10)).toBe(false);
    expect(nudged(sw, true, 1, 1 / 50)).toBe(true);
    expect(nudged(wave, 'tri', 1, 1 / 50)).toBe('sq');
    expect(nudged(wave, 'tri', -1, 1 / 10)).toBe('saw');
    expect(nudged(wave, 'sq', 1, 1 / 50)).toBe('sq');
  });
});

describe('the lanes playing', () => {
  it('sends each loop with the voice’s settings where the lanes change them', async () => {
    render(<Harness />);
    act(() => void state.load(laned(), { id: null, name: 'test' }));
    await act(async () => void (await state.play()));
    const start = sentOf('pattern').at(-1)!;
    // Sixteenths at 120 BPM: step 3 is half a beat in
    expect(start.loop.params).toEqual([
      [0, madeFor({ cutoff: 80 })],
      [0.25, null],
      [0.5, madeFor({ cutoff: 10 })],
      [0.75, null],
    ]);
    // And the values themselves, which MIDI out sends as CCs (t-90).
    expect(start.loop.mods).toEqual([
      [0, { cutoff: 80 }],
      [0.25, null],
      [0.5, { cutoff: 10 }],
      [0.75, null],
    ]);
    // With the lanes they are of, so MIDI out knows a wheel's lane from the loop's first step (t-313).
    expect(start.loop.lanes).toEqual(laned().lanes);
  });

  it('sends no settings at all for lanes this synth has no control for', async () => {
    render(<Harness />);
    const p = laned();
    p.lanes = ['gone'];
    p.parts[0].steps[0].mod = { gone: 80 };
    p.parts[0].steps[2].mod = { gone: 10 };
    act(() => void state.load(p, { id: null, name: 'test' }));
    await act(async () => void (await state.play()));
    expect(sentOf('pattern').at(-1)!.loop.params).toBeUndefined();
    expect(sentOf('pattern').at(-1)!.loop.mods).toBeUndefined();
    expect(sentOf('pattern').at(-1)!.loop.lanes).toBeUndefined();
    // And the pattern is held as it was
    expect(state.pattern).toEqual(p);
  });

  it('sends the loop playing again when the panel moves, with what the lanes leave alone moved', async () => {
    const { rerender } = render(<Harness />);
    act(() => void state.load(laned(), { id: null, name: 'test' }));
    await act(async () => void (await state.play()));
    act(() => state.onEvent(loopEvent()));
    const before = sentOf('patternEdit').length;
    rerender(<Harness panel={{ cutoff: 40, res: 9 }} />);
    const edit = sentOf('patternEdit').at(-1)!;
    expect(sentOf('patternEdit')).toHaveLength(before + 1);
    expect(edit.loop.params?.[0]).toEqual([0, madeFor({ cutoff: 80 }, { cutoff: 40, res: 9 })]);
  });

  it('sends the loop again at most once a moment while the panel keeps moving, with the newest panel', async () => {
    const { rerender } = render(<Harness />);
    // Every note a coin toss, so a loop compiled from fresh draws would almost surely differ
    const p = laned();
    p.parts[0].steps = p.parts[0].steps.map((x) =>
      x.notes.length > 0 ? { ...x, probability: 0.5 } : x
    );
    act(() => void state.load(p, { id: null, name: 'test' }));
    await act(async () => void (await state.play()));
    act(() => state.onEvent(loopEvent()));
    const before = sentOf('patternEdit').length;
    const queued = sentOf('patternNext').at(-1)!.loop;
    // The clock stands still over the three moves: on the wall clock, three renders of the module can outlast the
    // window under load (coverage, a full scoped run), and the third then goes at once instead of waiting.
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    try {
      rerender(<Harness panel={{ cutoff: 40, res: 1 }} />);
      rerender(<Harness panel={{ cutoff: 40, res: 2 }} />);
      rerender(<Harness panel={{ cutoff: 40, res: 3 }} />);
      expect(sentOf('patternEdit')).toHaveLength(before + 1);
      act(() => {
        vi.advanceTimersByTime(60);
      });
      expect(sentOf('patternEdit')).toHaveLength(before + 2);
    } finally {
      vi.useRealTimers();
    }
    expect(sentOf('patternEdit').at(-1)!.loop.params?.[0]).toEqual([
      0,
      madeFor({ cutoff: 80 }, { cutoff: 40, res: 3 }),
    ]);
    // The loop queued after it keeps its notes' draws: only its settings follow the panel
    expect(sentOf('patternNext').at(-1)!.loop?.notes).toEqual(queued?.notes);
  });

  it('sends nothing again for the panel moving when no lane plays on this synth', async () => {
    const { rerender } = render(<Harness />);
    const p = laned();
    p.lanes = ['gone'];
    p.parts[0].steps[0].mod = { gone: 80 };
    p.parts[0].steps[2].mod = { gone: 10 };
    act(() => void state.load(p, { id: null, name: 'test' }));
    await act(async () => void (await state.play()));
    const before = sentOf('patternEdit').length;
    rerender(<Harness panel={{ cutoff: 40, res: 9 }} />);
    await new Promise((r) => setTimeout(r, 80));
    expect(sentOf('patternEdit')).toHaveLength(before);
  });

  it('says what the lanes set on the step being heard, and nothing once stopped', async () => {
    render(<Harness />);
    act(() => void state.load(laned(), { id: null, name: 'test' }));
    await act(async () => void (await state.play()));
    act(() => state.onEvent(loopEvent()));
    await waitFor(() => expect(state.modShown).toEqual({ cutoff: 80 }));
    // Half a beat on at 120 BPM and 48 kHz: step 3
    engine.frame = 12000;
    await waitFor(() => expect(state.modShown).toEqual({ cutoff: 10 }));
    engine.frame = 6000;
    await waitFor(() => expect(state.modShown).toBeNull());
    engine.frame = 0;
    await waitFor(() => expect(state.modShown).toEqual({ cutoff: 80 }));
    act(() => state.stop());
    await waitFor(() => expect(state.modShown).toBeNull());
  });
});

describe('following the playhead across pages', () => {
  const stepKeys = () =>
    within(screen.getByRole('group', { name: /^Steps of part/ })).getAllByRole('button');
  const firstKey = () => stepKeys()[0].getAttribute('aria-label');
  const firstCell = () => cells()[0].getAttribute('aria-label');
  /** The playhead on this step: sixteenths at 120 BPM are an eighth of a second. */
  const playheadOn = (step: number) => {
    engine.frame = (step * 0.125 + 0.01) * 48000;
  };
  /** One frame: the module's own frame read is queued before this one, so it has run when this resolves. */
  const aFrame = () => act(async () => void (await new Promise(requestAnimationFrame)));
  const playLong = async () => {
    render(<Harness />);
    const p = newPattern(48);
    p.lanes = ['cutoff'];
    // a pattern with lanes opens with them shown
    act(() => void state.load(p, { id: null, name: 'long' }));
    await act(async () => void (await state.play()));
    act(() => state.onEvent(loopEvent({ beats: 12 })));
    playheadOn(0);
    await aFrame();
  };

  it('turns the keys and the lanes to the page being heard, leaving the chosen step where it is', async () => {
    await playLong();
    fireEvent.click(stepKeys()[2]);
    expect(firstKey()).toMatch(/^Step 1:/);

    playheadOn(16);
    await waitFor(() => expect(firstKey()).toMatch(/^Step 17:/));
    expect(firstCell()).toBe('cutoff, step 17');
    // the chosen step is off the page: none is current, and Tab reaches the key in its place
    expect(stepKeys().some((k) => k.getAttribute('aria-current'))).toBe(false);
    expect(
      stepKeys()
        .map((k) => k.tabIndex)
        .indexOf(0)
    ).toBe(2);

    // stopped, the keys go back to the page of the chosen step, which is still step 3
    act(() => state.stop());
    await waitFor(() => expect(firstKey()).toMatch(/^Step 1:/));
    expect(stepKeys()[2]).toHaveAttribute('aria-current', 'true');
  });

  it('holds a page chosen by hand while the playhead stays on its page, and gives way at its next turn', async () => {
    await playLong();
    playheadOn(16);
    await waitFor(() => expect(firstKey()).toMatch(/^Step 17:/));

    fireEvent.click(screen.getByRole('button', { name: /^Page 1/ }));
    expect(firstKey()).toMatch(/^Step 1:/);
    playheadOn(20);
    await aFrame();
    expect(state.position()).toMatchObject({ step: 20, part: 0 });
    expect(firstKey()).toMatch(/^Step 1:/);

    playheadOn(33);
    await waitFor(() => expect(firstKey()).toMatch(/^Step 33:/));
    expect(firstCell()).toBe('cutoff, step 33');
  });

  it('keeps focus on the keys as the page turns under a key holding it', async () => {
    await playLong();
    stepKeys()[4].focus();
    playheadOn(16);
    await waitFor(() => expect(firstKey()).toMatch(/^Step 17:/));
    expect(document.activeElement).toBe(stepKeys()[4]);
    expect(stepKeys()[4].getAttribute('aria-label')).toMatch(/^Step 21:/);
  });

  it('holds the page still while a lane is being drawn on, so the stroke stays on the steps it started on', async () => {
    await playLong();
    const strip = screen.getByRole('group', { name: 'cutoff lane' });
    fireEvent.pointerDown(strip, { button: 0, clientX: 0, clientY: 0, pointerId: 1 });
    playheadOn(16);
    await aFrame();
    expect(state.position()).toMatchObject({ step: 16, part: 0 });
    expect(firstCell()).toBe('cutoff, step 1');
    fireEvent.pointerMove(strip, { clientX: 0, clientY: 0, pointerId: 1 });
    fireEvent.pointerUp(strip, { pointerId: 1 });
    expect(valueOn(16)).toBeUndefined();

    // the stroke over, the next turn shows the page being heard
    playheadOn(33);
    await waitFor(() => expect(firstCell()).toBe('cutoff, step 33'));
  });

  it('renders the module once each time the playhead moves on, and not on the frames between (t-158)', async () => {
    await playLong();
    // a few frames on one step first: none of them renders
    renders = 0;
    for (let f = 0; f < 4; f++) await aFrame();
    expect(renders).toBe(0);

    for (let step = 1; step <= 6; step++) {
      playheadOn(step);
      for (let f = 0; f < 4; f++) await aFrame();
    }
    expect(state.position()).toMatchObject({ step: 6, part: 0 });
    expect(stepKeys()[6]).toHaveAttribute('aria-label', expect.stringMatching(/^Step 7:/));
    expect(renders).toBe(6);
  });
});

function loopEvent(over: Partial<LoopEvent> = {}): LoopEvent {
  return { type: 'loop', index: 0, start: true, beat: 0, beats: 2, bpm: 120, frame: 0, ...over };
}

describe('a lane’s CC (t-90)', () => {
  const midiOut = (over: Partial<MidiOut> = {}): MidiOut => ({
    status: 'on',
    echoed: () => false,
    connect: vi.fn(),
    outputs: [{ id: 'td3', name: 'TD-3' }],
    choice: { output: { id: 'td3', name: 'TD-3' }, channel: 1, plays: 'midi' },
    connected: true,
    sending: true,
    clock: false,
    following: false,
    ccs: {},
    program: null,
    setOutput: vi.fn(),
    setChannel: vi.fn(),
    setPlays: vi.fn(),
    setClock: vi.fn(),
    setCc: vi.fn(),
    setProgram: vi.fn(),
    out: { muted: true, message: vi.fn(), event: vi.fn() },
    ...over,
  });

  it('is chosen on the lane while an output is sent to, and taken off with No CC', () => {
    const out = midiOut({ ccs: { cutoff: 74 } });
    render(<Harness midiOut={out} />);
    addCutoff();
    const cc = screen.getByRole('combobox', { name: 'CC' });
    expect(cc.textContent).toContain('CC 74');
    fireEvent.click(cc);
    fireEvent.click(screen.getByRole('option', { name: 'CC 1' }));
    expect(out.setCc).toHaveBeenLastCalledWith('cutoff', 1);
    fireEvent.click(screen.getByRole('combobox', { name: 'CC' }));
    fireEvent.click(screen.getByRole('option', { name: 'No CC' }));
    expect(out.setCc).toHaveBeenLastCalledWith('cutoff', null);
    // Up to 119: 120 on are channel-mode messages.
    fireEvent.click(screen.getByRole('combobox', { name: 'CC' }));
    expect(screen.getByRole('option', { name: 'CC 119' })).toBeTruthy();
    expect(screen.queryByRole('option', { name: 'CC 120' })).toBeNull();
    // Nor Bank Select.
    expect(screen.queryByRole('option', { name: 'CC 0' })).toBeNull();
  });

  it('is not offered with no output, with Synth only, or with the output not connected', () => {
    const { rerender } = render(<Harness />);
    addCutoff();
    expect(screen.queryByRole('combobox', { name: 'CC' })).toBeNull();
    rerender(
      <Harness
        midiOut={midiOut({
          choice: { output: { id: 'td3', name: 'TD-3' }, channel: 1, plays: 'synth' },
          sending: false,
        })}
      />
    );
    expect(screen.queryByRole('combobox', { name: 'CC' })).toBeNull();
    // An output kept from an earlier visit, not connected yet.
    rerender(<Harness midiOut={midiOut({ status: 'off', connected: false, sending: false })} />);
    expect(screen.queryByRole('combobox', { name: 'CC' })).toBeNull();
    rerender(<Harness midiOut={midiOut()} />);
    expect(screen.getByRole('combobox', { name: 'CC' })).toBeTruthy();
  });

  it('is not offered on a lane this synth has no control for', () => {
    render(<Harness midiOut={midiOut()} />);
    const p = laned();
    p.lanes = ['gone'];
    p.parts[0].steps[0].mod = { gone: 80 };
    p.parts[0].steps[2].mod = { gone: 10 };
    // A pattern with lanes opens them.
    act(() => void state.load(p, { id: null, name: 'test' }));
    expect(screen.getByRole('group', { name: 'Mod lanes' }).textContent).toContain(
      'Not on this synth'
    );
    expect(screen.queryByRole('combobox', { name: 'CC' })).toBeNull();
  });
});

describe('a performance wheel’s lane (f-performance-wheels)', () => {
  const DEF_WHEEL = { ...DEF, performance: { wheel: { cc: 1 } } } as SynthDef;
  const out = (ccs: MidiOut['ccs'] = {}): MidiOut => ({
    status: 'on',
    echoed: () => false,
    connect: vi.fn(),
    outputs: [{ id: 'md', name: 'Model D' }],
    choice: { output: { id: 'md', name: 'Model D' }, channel: 1, plays: 'midi' },
    connected: true,
    sending: true,
    clock: false,
    following: false,
    ccs,
    program: null,
    setOutput: vi.fn(),
    setChannel: vi.fn(),
    setPlays: vi.fn(),
    setClock: vi.fn(),
    setCc: vi.fn(),
    setProgram: vi.fn(),
    out: { muted: true, message: vi.fn(), event: vi.fn() },
  });
  const wheelLaned = (): Pattern => {
    const p = importPhrase(RIFF);
    p.lanes = ['@wheel'];
    p.parts[0].steps[0] = { ...p.parts[0].steps[0], mod: { '@wheel': 0.9 } };
    return p;
  };

  it('plays a step it leaves alone where the hand has the wheel, and is sent as the wheel’s own CC', () => {
    render(<Harness def={DEF_WHEEL} panel={{ ...PANEL, '@wheel': 0.8 }} midiOut={out()} />);
    act(() => void state.load(wheelLaned(), { id: null, name: 'test' }));
    const wheel = within(screen.getByRole('group', { name: /Mod wheel lane/ })).getAllByRole(
      'slider'
    );
    expect(wheel[0].getAttribute('aria-valuetext')).toMatch(/90%$/);
    expect(wheel[1].getAttribute('aria-valuetext')).toMatch(/^your hand's value, .*80%$/);
    expect(screen.getByText('Sent as CC 1')).toBeTruthy();
    expect(screen.queryByRole('combobox', { name: 'CC' })).toBeNull();
  });

  it('keeps the wheel’s CC off another lane’s choices, and a lane given it before can still be cleared', () => {
    const midi = out({ cutoff: 1 });
    render(<Harness def={DEF_WHEEL} midiOut={midi} />);
    addCutoff();
    const cc = screen.getByRole('combobox', { name: 'CC' });
    expect(cc.textContent).toContain('CC 1 (the wheel’s)');
    expect(screen.getByText('Not sent: CC 1 is the Mod wheel’s. Choose another.')).toBeTruthy();
    fireEvent.click(cc);
    expect(screen.getByRole('option', { name: 'CC 2' })).toBeTruthy();
    // CC 1 is offered only as the value it had, not as one plain choice among the rest.
    expect(screen.queryByRole('option', { name: 'CC 1' })).toBeNull();
    fireEvent.click(screen.getByRole('option', { name: 'No CC' }));
    expect(midi.setCc).toHaveBeenLastCalledWith('cutoff', null);
  });

  it('sends the pitch wheel’s lane as pitch bend, read in semitones, the hand’s bend on a step it leaves alone (t-309)', () => {
    const def = { ...DEF, performance: { bend: { range: 2 } } } as SynthDef;
    const p = importPhrase(RIFF);
    p.lanes = ['@bend'];
    p.parts[0].steps[0] = { ...p.parts[0].steps[0], mod: { '@bend': 0.5 } };
    render(<Harness def={def} panel={{ ...PANEL, '@bend': -0.25 }} midiOut={out()} />);
    act(() => void state.load(p, { id: null, name: 'test' }));
    const bend = within(screen.getByRole('group', { name: /Pitch wheel lane/ })).getAllByRole(
      'slider'
    );
    expect(bend[0].getAttribute('aria-valuetext')).toMatch(/\+1 st$/);
    expect(bend[1].getAttribute('aria-valuetext')).toMatch(/^your hand's value, .*-0.5 st$/);
    expect(screen.getByText('Sent as pitch bend')).toBeTruthy();
    expect(screen.queryByRole('combobox', { name: 'CC' })).toBeNull();
  });
});
