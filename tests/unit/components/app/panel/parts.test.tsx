// @vitest-environment happy-dom

/**
 * The faceplate parts, drawn from a made-up synth with one of every part
 * (`tests/fixtures/synths/all-parts.ts`) so each drawing branch runs in both
 * views, and driven the way a player does: drag, keys, presses.
 *
 * @see components/app/panel/parts.tsx
 */

import { describe, it, expect, vi, afterEach, beforeAll } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MARK } from '@/lib/app/synths/lib/palette';
import { SynthPanel } from '@/components/app/panel/synth-panel';
import type { SynthPanelProps } from '@/components/app/panel/synth-panel';
import {
  leverStep,
  optionIndex,
  polar,
  swingStep,
  valueAngle,
  wavePath,
} from '@/components/app/panel/parts';
import { focusStore, highlightStore, meterStore } from '@/components/app/synth/stores';
import { allPartsDef } from '@/tests/fixtures/synths/all-parts';
import type {
  ButtonControl,
  Control,
  ControlValues,
  FaderControl,
  PatchCable,
  SelectControl,
} from '@/lib/app/synths/contract';

const IDENTITY = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };

beforeAll(() => {
  // happy-dom has no SVG geometry or pointer capture; the parts only need the identity.
  Object.assign(SVGElement.prototype, {
    getScreenCTM: () => ({ ...IDENTITY, inverse: () => IDENTITY }),
    setPointerCapture: () => undefined,
    releasePointerCapture: () => {
      throw new Error('already released');
    },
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
  highlightStore.set([]);
  meterStore.set({ gate: false, lfo: 0, overload: 0, power: false });
});

function props(over: Partial<SynthPanelProps> = {}): SynthPanelProps {
  return {
    def: allPartsDef,
    values: allPartsDef.init,
    cables: [],
    onChange: vi.fn(),
    onConnect: vi.fn(),
    onRemoveCable: vi.fn(),
    ...over,
  };
}

const with_ = (over: ControlValues) => ({ ...allPartsDef.init, ...over });

describe('every part draws in both views', () => {
  it.each([false, true])('outline=%s', (outline) => {
    const { container } = render(<SynthPanel {...props({ outline })} />);
    // Hardware-only artwork is left off the paper.
    expect(container.textContent?.includes('HW ONLY')).toBe(!outline);
    // The display prints the page title.
    expect(container.textContent).toContain('PAGE ONE');
    // The menu rows on page 1 are drawn, the one on page 2 is not.
    expect(screen.getByRole('slider', { name: 'DEPTH' })).toBeTruthy();
    expect(screen.queryByRole('slider', { name: 'HIDDEN' })).toBeNull();
    // The joystick's second axis is drawn by the first.
    expect(screen.getAllByRole('slider', { name: 'Joystick' })).toHaveLength(1);
    // Matrix jacks are its legends, not sockets.
    expect(screen.queryByRole('button', { name: 'ROW 1 output jack' })).toBeNull();
    expect(screen.getByRole('note', { name: 'Row one matrix row' })).toBeTruthy();
  });

  it('prints output names on plates (outPlates) and section names on tabs', () => {
    const { container } = render(<SynthPanel {...props()} />);
    expect(container.querySelector('rect[fill="#ffffff"][rx="3"]')).not.toBeNull();
    expect(container.querySelector('rect[stroke-width="1.6"][rx="4"]')).not.toBeNull();
  });

  it('draws the other theme options: black jacks, bezels, dotted rings, no cheeks', () => {
    const def = {
      ...allPartsDef,
      theme: {
        ...allPartsDef.theme,
        jack: 'black' as const,
        bezel: true,
        knobRing: 'dots' as const,
        button: 'black' as const,
        cheeks: 'none' as const,
        tabs: false,
        font: 'din' as const,
        weight: 600,
      },
    };
    const { container } = render(<SynthPanel {...props({ def })} />);
    expect(
      container.querySelector('rect[fill="url(#kysWood)"],rect[fill="url(#kysMetal)"]')
    ).toBeNull();
    expect(container.querySelectorAll('circle[fill="url(#kysBlack)"]').length).toBeGreaterThan(0);
  });

  it('page 2 shows its note and the menu row that lives there', () => {
    const { container } = render(<SynthPanel {...props({ values: with_({ page: 'p2' }) })} />);
    expect(container.textContent).toContain('PAGE TWO');
    expect(container.textContent).toContain('Nothing');
    expect(screen.getByRole('slider', { name: 'HIDDEN' })).toBeTruthy();
    expect(screen.queryByRole('slider', { name: 'DEPTH' })).toBeNull();
  });
});

describe('lamps', () => {
  const litCount = (container: HTMLElement) =>
    container.querySelectorAll('circle[fill="#fff"][opacity]').length;

  it('light from the meters and the panel values', () => {
    const { container } = render(<SynthPanel {...props()} />);
    const before = litCount(container);
    act(() =>
      meterStore.set({
        gate: true,
        lfo: 1,
        overload: 2,
        power: true,
        env1: 1,
        pulser: 1,
        seq: 0,
        voices: 1,
        oscs: 2,
      })
    );
    expect(litCount(container)).toBeGreaterThan(before);
  });

  it('light a { seq2 } lamp from Sequencer 2’s stage, not Sequencer 1’s', () => {
    const { container } = render(<SynthPanel {...props()} />);
    const lamp = () => container.querySelector('circle[cx="330"][cy="750"][opacity]');
    act(() => meterStore.set({ gate: false, lfo: 0, overload: 0, power: false, seq: 2, seq2: 0 }));
    expect(lamp()).toBeNull();
    act(() => meterStore.set({ gate: false, lfo: 0, overload: 0, power: false, seq: 0, seq2: 2 }));
    expect(lamp()).not.toBeNull();
  });

  it('light a { lab, bit } lamp green under a play head, red on an on bit, and not at all otherwise', () => {
    const { container } = render(<SynthPanel {...props()} />);
    // the fixture's lamp is SEQ1's bit 4 (0-based 3)
    const lamp = () => container.querySelector('circle[cx="350"][cy="750"][opacity]');
    const base = { gate: false, lfo: 0, overload: 0, power: false };
    const lab = (
      pos: [number, number],
      bits: [number, number],
      chained = false,
      length: [number, number] = [8, 8]
    ) => ({ pos, write: pos, bits, length, chained });
    act(() => meterStore.set({ ...base, lab: lab([0, 3], [0, 0]) }));
    // SEQ2's play head on its own bit 4 is not SEQ1's
    expect(lamp()).toBeNull();
    act(() => meterStore.set({ ...base, lab: lab([0, 0], [1 << 3, 0]) }));
    expect(lamp()?.getAttribute('fill')).toBe('#ff3b30');
    act(() => meterStore.set({ ...base, lab: lab([3, 0], [1 << 3, 0]) }));
    expect(lamp()?.getAttribute('fill')).toBe('#57e06a');
    // chained, the heads count along all sixteen: SEQ2's head at 3 is on SEQ1's bit 4
    act(() => meterStore.set({ ...base, lab: lab([0, 3], [0, 0], true) }));
    expect(lamp()?.getAttribute('fill')).toBe('#57e06a');
    // an on bit past SEQ1's LENGTH never plays, so it stays dark
    act(() => meterStore.set({ ...base, lab: lab([0, 0], [1 << 3, 0], false, [3, 8]) }));
    expect(lamp()).toBeNull();
    // chained with SEQ1 two bits long, the head at 3 is SEQ2's second bit, not SEQ1's fourth
    act(() => meterStore.set({ ...base, lab: lab([3, 3], [0, 0], true, [2, 8]) }));
    expect(lamp()).toBeNull();
  });

  it('light a { chan, on } lamp from its own channel, and stay dark with no channels', () => {
    const { container } = render(<SynthPanel {...props()} />);
    // the fixture's lamps are channel 2's (0-based 1): its gate, its envelope and its LFO
    const lamps = () =>
      [370, 390, 410].map((x) =>
        Number(
          container
            .querySelector(`circle[cx="${x}"][cy="750"][opacity]`)
            ?.getAttribute('opacity') ?? 0
        )
      );
    const base = { gate: true, lfo: 1, overload: 0, power: false, env1: 1 };
    const quiet = { gate: false, env1: 0, env2: 0, lfo: -1, lfoHz: 0 };
    act(() => meterStore.set(base));
    expect(lamps()).toEqual([0, 0, 0]);
    act(() =>
      meterStore.set({
        ...base,
        chans: [{ gate: true, env1: 1, env2: 1, lfo: 1, lfoHz: 1 }, quiet],
      })
    );
    expect(lamps()).toEqual([0, 0, 0]);
    act(() =>
      meterStore.set({
        ...base,
        chans: [quiet, { gate: true, env1: 0.5, env2: 1, lfo: 1, lfoHz: 1 }],
      })
    );
    const [gate, env, lfo] = lamps();
    expect(gate).toBeGreaterThan(0);
    expect(env).toBeCloseTo(gate / 2, 10);
    expect(lfo).toBe(gate);
  });

  it('draw ink dots on paper', () => {
    const { container } = render(<SynthPanel {...props({ outline: true })} />);
    expect(container.querySelectorAll('circle[fill="#1c2530"][opacity]').length).toBeGreaterThan(0);
  });
});

describe('knobs', () => {
  it('drag up to turn a continuous knob, Shift for fine moves', () => {
    const onChange = vi.fn();
    render(<SynthPanel {...props({ onChange })} />);
    const knob = screen.getByRole('slider', { name: 'D-SILVER' });
    fireEvent.pointerDown(knob, { clientX: 0, clientY: 100, pointerId: 1 });
    expect(focusStore.get()).toMatchObject({ kind: 'control', id: 'knob.d-silver', tip: false });
    fireEvent.pointerMove(knob, { clientX: 0, clientY: 81 });
    expect(onChange).toHaveBeenLastCalledWith('knob.d-silver', 6);
    fireEvent.pointerMove(knob, { clientX: 0, clientY: 10, shiftKey: true });
    expect(onChange).toHaveBeenLastCalledWith('knob.d-silver', 6);
    // A long drag stops at the end of the travel.
    fireEvent.pointerMove(knob, { clientX: 0, clientY: -2000 });
    expect(onChange).toHaveBeenLastCalledWith('knob.d-silver', 10);
    fireEvent.pointerUp(knob);
    // After the drag, moving does nothing.
    onChange.mockClear();
    fireEvent.pointerMove(knob, { clientX: 0, clientY: 0 });
    expect(onChange).not.toHaveBeenCalled();
  });

  it('a log knob moves by ratio and snaps to its step', () => {
    const onChange = vi.fn();
    render(<SynthPanel {...props({ onChange })} />);
    const knob = screen.getByRole('slider', { name: 'RATE' });
    fireEvent.keyDown(knob, { key: 'ArrowRight' });
    const [, v] = onChange.mock.calls[0];
    expect(v).toBeGreaterThan(5);
    expect((v as number) % 0.5).toBe(0);
    fireEvent.keyDown(knob, { key: 'ArrowLeft', shiftKey: true });
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('ignores keys that are not arrows, and double-click puts it back', () => {
    const onChange = vi.fn();
    render(<SynthPanel {...props({ onChange })} />);
    const knob = screen.getByRole('slider', { name: 'CUTOFF' });
    fireEvent.keyDown(knob, { key: 'a' });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.doubleClick(knob);
    expect(onChange).toHaveBeenCalledWith('knob.scaled', null);
  });

  it('an enum knob steps by drag, cycles on a press, and clamps from the keyboard', () => {
    const onChange = vi.fn();
    render(<SynthPanel {...props({ onChange })} />);
    const knob = screen.getByRole('slider', { name: 'knob.enum' });
    expect(knob.getAttribute('aria-valuetext')).toBe('a');

    fireEvent.pointerDown(knob, { clientX: 0, clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(knob, { clientX: 0, clientY: 52 });
    expect(onChange).toHaveBeenLastCalledWith('knob.enum', 'c');
    fireEvent.pointerUp(knob);

    onChange.mockClear();
    fireEvent.pointerDown(knob, { clientX: 0, clientY: 100, pointerId: 1 });
    fireEvent.pointerUp(knob);
    expect(onChange).toHaveBeenCalledWith('knob.enum', 'b');

    fireEvent.keyDown(knob, { key: 'ArrowDown' });
    expect(onChange).toHaveBeenLastCalledWith('knob.enum', 'a');
  });

  it('shows where a lesson wants it, for continuous and enum knobs', () => {
    const plain = render(<SynthPanel {...props()} />).container;
    const before = plain.querySelectorAll(`path[fill="${MARK}"]`).length;
    const target = with_({ 'knob.scaled': 4, 'knob.enum': 'b' });
    const marked = render(<SynthPanel {...props({ target })} />).container;
    expect(marked.querySelectorAll(`path[fill="${MARK}"]`).length).toBe(before + 2);
  });

  it('is ringed while a lesson points at it', () => {
    const { container } = render(<SynthPanel {...props()} />);
    act(() => highlightStore.set(['knob.cat', 'fader.v', 'select.mode', 'menu.cont', 'j.in']));
    expect(container.querySelectorAll('.kys-pulse').length).toBeGreaterThanOrEqual(6);
  });

  it('tells the inspector what the mouse is over, and lets go when it leaves', () => {
    render(<SynthPanel {...props()} />);
    const knob = screen.getByRole('slider', { name: 'PRO1' });
    fireEvent.pointerEnter(knob, { pointerType: 'mouse', clientX: 3, clientY: 4 });
    expect(focusStore.get()).toEqual({
      kind: 'control',
      id: 'knob.pro1',
      x: 3,
      y: 4,
      tip: true,
    });
    fireEvent.pointerMove(knob, { pointerType: 'mouse', clientX: 9, clientY: 4 });
    expect(focusStore.get()).toMatchObject({ x: 9 });
    fireEvent.pointerLeave(knob);
    expect(focusStore.get()).toMatchObject({ tip: false });
  });
});

describe('the PROTON’s knobs', () => {
  const draw = (over: Partial<Control>): string => {
    const knob = {
      id: 'k',
      type: 'knob',
      style: 'neutron',
      kind: 'enum',
      def: 'saw',
      options: [
        { v: 'saw', label: 'Sawtooth' },
        { v: 'sine', label: 'Sine' },
      ],
      x: 100,
      y: 100,
      r: 24,
      label: 'SHAPE',
      labelPos: 'bottom',
      help: 'x',
      ...over,
    } as Control;
    const { container } = render(
      <SynthPanel
        {...props({
          def: { ...allPartsDef, controls: [knob], jacks: [], decor: [], init: { k: 'saw' } },
          values: { k: 'saw' },
        })}
      />
    );
    return container.innerHTML;
  };

  it('prints a stepped knob’s option names, and leaves them off with an empty `labels`', () => {
    expect(draw({})).toContain('>Sawtooth<');
    const bare = draw({ scale: { labels: [] } });
    expect(bare).not.toContain('>Sawtooth<');
    expect(bare).toContain('>SHAPE<');
  });

  it('draws a black cap in place of the Neutron’s silver one', () => {
    expect(draw({})).toContain('#kysSilver');
    const black = draw({ cap: 'black' });
    expect(black).toContain('#1d1e21');
    expect(black).not.toContain('fill="url(#kysSilver)"');
  });
});

describe('switches and buttons', () => {
  it.each([
    ['slide.v', 'SRC', 'y'],
    ['slide.h', 'slide.h', true],
    ['rocker.h', 'rocker.h', false],
    ['rocker.3', 'rocker.3', 'r'],
    ['button.lamp', 'button.lamp', 0],
    ['toggle.3', 'toggle.3', 'd'],
  ])('%s steps to its next position on a press', (id, name, next) => {
    const onChange = vi.fn();
    render(<SynthPanel {...props({ onChange })} />);
    fireEvent.click(screen.getByRole('button', { name }));
    expect(onChange).toHaveBeenCalledWith(id, next);
    expect(focusStore.get()).toMatchObject({ kind: 'control', id });
  });

  it('steps from the keyboard on Enter and Space only', () => {
    const onChange = vi.fn();
    render(<SynthPanel {...props({ onChange })} />);
    const sw = screen.getByRole('button', { name: 'rocker.v' });
    fireEvent.keyDown(sw, { key: 'x' });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.keyDown(sw, { key: ' ' });
    expect(onChange).toHaveBeenCalledWith('rocker.v', true);
  });

  it.each([false, true])(
    'draws a round button, lit in its lamp’s colour (outline=%s)',
    (outline) => {
      const round: ButtonControl = {
        id: 'button.round',
        type: 'button',
        kind: 'bool',
        def: false,
        x: 700,
        y: 700,
        w: 90,
        h: 90,
        round: true,
        lamp: 'green',
        module: 'mode',
        help: 'A round button.',
      };
      const def = { ...allPartsDef, controls: [...allPartsDef.controls, round] };
      const caps = (on: boolean): (string | null)[] => {
        const { container, unmount } = render(
          <SynthPanel {...props({ def, outline, values: { ...def.init, 'button.round': on } })} />
        );
        const fills = [...container.querySelectorAll('circle[cx="700"][cy="700"]')].map((c) =>
          c.getAttribute('fill')
        );
        unmount();
        return fills;
      };
      if (outline) expect(caps(true).length).toBe(caps(false).length + 1);
      else {
        expect(caps(true)).toContain('#5fd08a');
        expect(caps(false)).not.toContain('#5fd08a');
        expect(caps(false)).toContain('#e4e8f2');
      }
    }
  );

  it('marks a lesson target on switches and on buttons', () => {
    const target = with_({ 'slide.v': 'z', 'rocker.v': true, 'button.plain': true });
    const { container } = render(<SynthPanel {...props({ target })} />);
    expect(container.querySelectorAll(`circle[fill="${MARK}"]`).length).toBe(3);
  });
});

describe('faders', () => {
  it('drag along the slot, clamped to the travel', () => {
    const onChange = vi.fn();
    render(<SynthPanel {...props({ onChange })} />);
    const fader = screen.getByRole('slider', { name: 'A' });
    fireEvent.pointerDown(fader, { clientX: 0, clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(fader, { clientX: 0, clientY: 50 });
    expect(onChange).toHaveBeenLastCalledWith('fader.v', 7);
    fireEvent.pointerMove(fader, { clientX: 0, clientY: -500 });
    expect(onChange).toHaveBeenLastCalledWith('fader.v', 10);
    fireEvent.pointerMove(fader, { clientX: 0, clientY: 50, shiftKey: true });
    expect(onChange).toHaveBeenLastCalledWith('fader.v', 3);
    fireEvent.pointerUp(fader);
    onChange.mockClear();
    fireEvent.pointerMove(fader, { clientX: 0, clientY: 0 });
    expect(onChange).not.toHaveBeenCalled();
  });

  it('a lever with its maximum at the bottom moves down for more, with a block cap in its colour', () => {
    const onChange = vi.fn();
    const base = allPartsDef.controls.find((c): c is FaderControl => c.id === 'fader.v')!;
    const lever: FaderControl = {
      ...base,
      id: 'fader.lever',
      label: 'LEVER',
      x: 600,
      maxAt: 'bottom',
      face: 'block',
      cap: 'green',
    };
    const def = { ...allPartsDef, controls: [...allPartsDef.controls, lever] };
    const { container } = render(
      <SynthPanel {...props({ onChange, def, values: { ...def.init, 'fader.lever': 2 } })} />
    );
    const fader = screen.getByRole('slider', { name: 'LEVER' });
    fireEvent.pointerDown(fader, { clientX: 0, clientY: 0, pointerId: 1 });
    // down by half the travel: 2 + 5
    fireEvent.pointerMove(fader, { clientX: 0, clientY: 50 });
    expect(onChange).toHaveBeenLastCalledWith('fader.lever', 7);
    fireEvent.pointerUp(fader);
    // the arrow keys keep up = more, as on any slider, whichever way the cap moves
    fireEvent.keyDown(fader, { key: 'ArrowUp' });
    expect(onChange).toHaveBeenLastCalledWith('fader.lever', 2.2);
    // at 2 the cap sits near the top, a fifth of the travel down
    const cap = [...container.querySelectorAll('rect')].find(
      (r) => r.getAttribute('fill') === '#2f9a4a'
    );
    expect(cap).toBeTruthy();
    // centre of the cap: top of the travel (500 − 50) plus 20 % of 100
    expect(Number(cap!.getAttribute('y')) + Number(cap!.getAttribute('height')) / 2).toBe(470);
  });

  it('prints a caption on a select’s cap in the ink that reads best on it', () => {
    const select: Control = {
      id: 'select.caps',
      type: 'select',
      x: 800,
      y: 500,
      w: 32,
      h: 40,
      kind: 'enum',
      options: [
        { v: 'red', label: 'Red', x: 780, y: 500, capColor: '#d9302b', caption: 'BRASS\n1' },
        { v: 'yellow', label: 'Yellow', x: 820, y: 500, capColor: '#efd23c', caption: 'STRING' },
        { v: 'lamp', label: 'Lamp', x: 860, y: 500, caption: 'PANEL' },
      ],
      def: 'red',
      module: 'mode',
      label: 'CAPS',
      help: 'Captioned buttons.',
    };
    const def = { ...allPartsDef, controls: [...allPartsDef.controls, select] };
    const { container } = render(
      <SynthPanel {...props({ def, values: { ...def.init, 'select.caps': 'red' } })} />
    );
    const ink = (t: string) =>
      [...container.querySelectorAll('text')]
        .find((x) => x.textContent?.startsWith(t))
        ?.getAttribute('fill');
    expect(ink('BRASS')).toBe('#f1f0e9');
    expect(ink('STRING')).toBe('#1b1b1d');
    expect(ink('PANEL')).toBe('#f1f0e9');
  });

  it('a slide of more than three positions takes the one clicked, and steps by the arrow keys', () => {
    const onChange = vi.fn();
    const long: Control = {
      id: 'slide.long',
      type: 'slide',
      x: 700,
      y: 500,
      w: 14,
      h: 60,
      orient: 'v',
      kind: 'enum',
      options: ['a', 'b', 'c', 'd', 'e', 'f'].map((v) => ({ v, label: v.toUpperCase() })),
      def: 'b',
      module: 'osc',
      label: 'LONG',
      help: 'A six-position slide.',
    };
    const def = { ...allPartsDef, controls: [...allPartsDef.controls, long] };
    render(
      <SynthPanel {...props({ onChange, def, values: { ...def.init, 'slide.long': 'b' } })} />
    );
    const hit = screen.getByRole('slider', { name: 'LONG' });
    // it says which of its six positions it is on
    expect(hit.getAttribute('aria-valuetext')).toBe('B');
    expect(hit.getAttribute('aria-valuenow')).toBe('1');
    // a panel drawn at its own scale: screen = view
    const svg = hit.closest('svg');
    if (!svg) throw new Error('the slide is drawn in an svg');
    const identity = new DOMMatrix();
    Object.defineProperty(svg, 'getScreenCTM', { value: () => identity, configurable: true });
    // the fifth sixth of the travel, from the top: option e
    fireEvent.click(hit, { clientX: 700, clientY: 500 - 30 + 45, detail: 1 });
    expect(onChange).toHaveBeenLastCalledWith('slide.long', 'e');
    // a click with no pointer (assistive tech) steps on from the value, as a short switch does
    fireEvent.click(hit, { clientX: 0, clientY: 0, detail: 0 });
    expect(onChange).toHaveBeenLastCalledWith('slide.long', 'c');
    fireEvent.keyDown(hit, { key: 'ArrowDown' });
    expect(onChange).toHaveBeenLastCalledWith('slide.long', 'c');
    fireEvent.keyDown(hit, { key: 'ArrowUp' });
    expect(onChange).toHaveBeenLastCalledWith('slide.long', 'a');
    onChange.mockClear();
    fireEvent.keyDown(hit, { key: 'Tab' });
    expect(onChange).not.toHaveBeenCalled();
  });

  it('a horizontal fader moves right for more, and keys step it', () => {
    const onChange = vi.fn();
    render(<SynthPanel {...props({ onChange })} />);
    const fader = screen.getByRole('slider', { name: 'fader.h' });
    expect(fader.getAttribute('aria-orientation')).toBe('horizontal');
    fireEvent.pointerDown(fader, { clientX: 0, clientY: 0, pointerId: 1 });
    fireEvent.pointerMove(fader, { clientX: 10, clientY: 0 });
    expect(onChange).toHaveBeenLastCalledWith('fader.h', 9);
    fireEvent.keyDown(fader, { key: 'ArrowUp' });
    expect(onChange).toHaveBeenLastCalledWith('fader.h', 8.2);
    fireEvent.keyDown(fader, { key: 'ArrowDown', shiftKey: true });
    expect(onChange).toHaveBeenLastCalledWith('fader.h', 7.95);
    fireEvent.keyDown(fader, { key: 'Tab' });
    expect(onChange).toHaveBeenCalledTimes(3);
    fireEvent.doubleClick(fader);
    expect(onChange).toHaveBeenLastCalledWith('fader.h', null);
  });

  it('marks a lesson target on vertical and horizontal faders', () => {
    const target = with_({ 'fader.v': 9, 'fader.h': 1 });
    const { container } = render(<SynthPanel {...props({ target })} />);
    expect(container.querySelector('path[d="M5 0 L-8 -7 L-8 7 Z"]')).not.toBeNull();
    expect(container.querySelector('path[d="M0 -5 L-7 8 L7 8 Z"]')).not.toBeNull();
  });
});

describe('select buttons', () => {
  it('choose an option, and pressing the lit one sets the off value', () => {
    const onChange = vi.fn();
    render(<SynthPanel {...props({ onChange })} />);
    fireEvent.click(screen.getByRole('radio', { name: 'select.mode: Two' }));
    expect(onChange).toHaveBeenLastCalledWith('select.mode', 'two');
    fireEvent.click(screen.getByRole('radio', { name: 'select.mode: One' }));
    expect(onChange).toHaveBeenLastCalledWith('select.mode', 'off');
    fireEvent.keyDown(screen.getByRole('radio', { name: 'select.mode: Three' }), { key: 'Enter' });
    expect(onChange).toHaveBeenLastCalledWith('select.mode', 'three');
    fireEvent.keyDown(screen.getByRole('radio', { name: 'select.mode: Three' }), { key: 'q' });
    expect(onChange).toHaveBeenCalledTimes(3);
  });

  it('has no button for a hidden option, and marks a lesson target', () => {
    const { container } = render(
      <SynthPanel {...props({ target: with_({ 'select.mode': 'three' }) })} />
    );
    expect(screen.queryByRole('radio', { name: 'select.mode: Off' })).toBeNull();
    expect(container.querySelector(`circle[r="6"][fill="${MARK}"]`)).not.toBeNull();
  });
});

describe('a matrix select', () => {
  const amount = (id: string): Control => ({
    id,
    type: 'knob',
    x: 900,
    y: 900,
    r: 10,
    style: 'solar',
    kind: 'cont',
    min: -100,
    max: 100,
    def: 0,
    module: 'mod',
    help: 'A point’s amount.',
    show: { id: 'mx', eq: id },
  });
  const matrix: SelectControl = {
    id: 'mx',
    type: 'select',
    x: 700,
    y: 700,
    w: 20,
    h: 20,
    kind: 'enum',
    def: 'a',
    options: [
      { v: 'a', label: 'A > Pitch', x: 700, y: 700, point: 'a' },
      { v: 'b', label: 'B > Pitch', x: 740, y: 700, point: 'b' },
    ],
    matrix: { on: 50 },
    ui: true,
    label: 'Point',
    module: 'mod',
    help: 'The matrix.',
  };
  const def = {
    ...allPartsDef,
    controls: [...allPartsDef.controls, matrix, amount('a'), amount('b')],
  };
  const draw = (values: ControlValues, onChange = vi.fn(), over: Partial<SynthPanelProps> = {}) =>
    render(
      <SynthPanel {...props({ def, onChange, values: { ...def.init, ...values }, ...over })} />
    );

  it('switches an unlit point on and picks it, by click or key', () => {
    const onChange = vi.fn();
    draw({ mx: 'a', a: 0, b: 0 }, onChange);
    fireEvent.click(screen.getByRole('button', { name: 'Point: B > Pitch, off' }));
    expect(onChange.mock.calls).toEqual([
      ['b', 50],
      ['mx', 'b'],
    ]);
    onChange.mockClear();
    fireEvent.keyDown(screen.getByRole('button', { name: 'Point: B > Pitch, off' }), { key: ' ' });
    expect(onChange.mock.calls).toEqual([
      ['b', 50],
      ['mx', 'b'],
    ]);
    fireEvent.keyDown(screen.getByRole('button', { name: 'Point: B > Pitch, off' }), { key: 'q' });
    fireEvent.keyDown(screen.getByRole('button', { name: 'Point: B > Pitch, off' }), {
      key: 'Enter',
      repeat: true,
    });
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('switches the picked lit point off, and says which point is on and picked', () => {
    const onChange = vi.fn();
    const { container } = draw({ mx: 'a', a: -30, b: 0 }, onChange);
    const picked = screen.getByRole('button', { name: 'Point: A > Pitch, on -30' });
    expect(picked.getAttribute('aria-current')).toBe('true');
    expect(
      screen.getByRole('button', { name: 'Point: B > Pitch, off' }).getAttribute('aria-current')
    ).toBeNull();
    expect(container.querySelectorAll('.kys-blink')).toHaveLength(1);
    fireEvent.click(picked);
    expect(onChange.mock.calls).toEqual([['a', 0]]);
  });

  it('marks a lesson target and pulses while highlighted', () => {
    const { container } = draw({ mx: 'a' }, vi.fn(), { target: { ...def.init, mx: 'b' } });
    expect(container.querySelector(`circle[r="5"][fill="${MARK}"]`)).not.toBeNull();
    const before = container.querySelectorAll('.kys-pulse').length;
    act(() => highlightStore.set(['mx']));
    expect(container.querySelectorAll('.kys-pulse').length - before).toBe(2);
  });

  it('decides on the panel’s own amount and sets it outright while a lane moves it', () => {
    const onChange = vi.fn();
    draw({ mx: 'a', a: 40 }, onChange, { moved: { a: 60 } });
    fireEvent.click(screen.getByRole('button', { name: 'Point: A > Pitch, on 40' }));
    // not rebased by the lane's move (40 + (0 - 60))
    expect(onChange.mock.calls).toEqual([['a', 0]]);
  });

  it('draws the picked ring in ink in the outline view', () => {
    const { container } = draw({ mx: 'a' }, vi.fn(), { outline: true });
    expect(container.querySelector('.kys-blink')?.getAttribute('stroke')).not.toBe(MARK);
  });
});

describe('a select’s sprung lever', () => {
  it('steps the choice the way it is pushed, stopping at the ends', () => {
    const onChange = vi.fn();
    const { rerender } = render(<SynthPanel {...props({ onChange })} />);
    const right = screen.getByRole('button', { name: 'page: push right' });
    const left = screen.getByRole('button', { name: 'page: push left' });
    fireEvent.click(right);
    expect(onChange).toHaveBeenLastCalledWith('page', 'p2');
    // at the first option, a push left stays there
    fireEvent.click(left);
    expect(onChange).toHaveBeenLastCalledWith('page', 'p1');
    rerender(<SynthPanel {...props({ onChange, values: with_({ page: 'p2' }) })} />);
    fireEvent.keyDown(screen.getByRole('button', { name: 'page: push left' }), { key: 'Enter' });
    expect(onChange).toHaveBeenLastCalledWith('page', 'p1');
    fireEvent.keyDown(screen.getByRole('button', { name: 'page: push right' }), { key: ' ' });
    expect(onChange).toHaveBeenLastCalledWith('page', 'p2');
  });

  it('leans while pressed and springs back on release', () => {
    const { container } = render(<SynthPanel {...props()} />);
    const right = screen.getByRole('button', { name: 'page: push right' });
    const bat = () => container.querySelector('line[x1="600"][y1="440"]');
    expect(bat()).toBeNull();
    fireEvent.pointerDown(right);
    expect(bat()?.getAttribute('x2')).toBe('618');
    fireEvent.pointerUp(right);
    expect(bat()).toBeNull();
    // a key press leans it too, until the key comes up
    fireEvent.keyDown(right, { key: 'Enter' });
    expect(bat()?.getAttribute('x2')).toBe('618');
    fireEvent.keyUp(right, { key: 'Enter' });
    expect(bat()).toBeNull();
  });

  it('lets the hover card go when the pointer leaves, and springs back', () => {
    const { container } = render(<SynthPanel {...props()} />);
    const right = screen.getByRole('button', { name: 'page: push right' });
    fireEvent.pointerEnter(right, { pointerType: 'mouse', clientX: 3, clientY: 4 });
    expect(focusStore.get()).toMatchObject({ id: 'page', tip: true });
    fireEvent.pointerDown(right);
    fireEvent.pointerLeave(right);
    expect(focusStore.get()).toMatchObject({ id: 'page', tip: false });
    expect(container.querySelector('line[x1="600"][y1="440"]')).toBeNull();
  });

  it('pulses with the lamps while the control is highlighted', () => {
    const { container } = render(<SynthPanel {...props()} />);
    const before = container.querySelectorAll('.kys-pulse').length;
    act(() => highlightStore.set(['page']));
    // one pulse per lamp, and one round the lever
    expect(container.querySelectorAll('.kys-pulse').length - before).toBe(3);
  });
});

describe('leverStep', () => {
  const sel = (over: Partial<SelectControl> = {}): SelectControl => ({
    id: 's',
    type: 'select',
    x: 0,
    y: 0,
    w: 10,
    h: 10,
    module: 'util',
    help: '',
    kind: 'enum',
    options: [
      { v: 'off', label: 'OFF', hide: true },
      { v: 'a', label: 'A' },
      { v: 'b', label: 'B' },
      { v: 'c', label: 'C' },
    ],
    def: 'b',
    ...over,
  });

  it('steps over an option with no button of its own', () => {
    expect(leverStep(sel(), 'a', -1)).toBe('a');
    expect(leverStep(sel(), 'a', 1)).toBe('b');
    expect(leverStep(sel(), 'c', 1)).toBe('c');
  });

  it('steps from the default when the value is not one of the choices', () => {
    expect(leverStep(sel(), 'gone', 1)).toBe('c');
    expect(leverStep(sel(), 'off', -1)).toBe('a');
  });
});

describe('a toggle with a long bat', () => {
  it('can be pressed on the bat’s end, past the nut', () => {
    const long: Control = {
      id: 'long',
      type: 'toggle',
      x: 100,
      y: 100,
      w: 30,
      lean: 3.6,
      module: 'util',
      help: '',
      kind: 'enum',
      options: [
        { v: 'u', label: 'U' },
        { v: 'm', label: 'M' },
        { v: 'd', label: 'D' },
      ],
      def: 'm',
    };
    render(
      <SynthPanel
        {...props({
          def: { ...allPartsDef, controls: [long] },
          values: { long: 'm' },
        })}
      />
    );
    const hit = screen.getByRole('button', { name: 'long' });
    // the bat reaches 3.6 radii (54) with its tip (6.3) beyond: the hit area spans it
    expect(Number(hit.getAttribute('height'))).toBeGreaterThanOrEqual(2 * (54 + 6));
    expect(hit.getAttribute('width')).toBe('40');
  });
});

describe('menu rows', () => {
  it('print the value, formatted when the control has a readout', () => {
    render(<SynthPanel {...props()} />);
    expect(screen.getByRole('slider', { name: 'DEPTH' }).getAttribute('aria-valuetext')).toBe('3');
    expect(screen.getByRole('slider', { name: 'TIME' }).getAttribute('aria-valuetext')).toBe(
      '3 ms'
    );
    expect(screen.getByRole('slider', { name: 'WAVE' }).getAttribute('aria-valuetext')).toBe(
      'Sine'
    );
  });

  it('change by drag and mark a lesson target', () => {
    const onChange = vi.fn();
    const target = with_({ 'menu.cont': 8, 'menu.enum': 'sq' });
    const { container } = render(<SynthPanel {...props({ onChange, target })} />);
    const row = screen.getByRole('slider', { name: 'DEPTH' });
    fireEvent.pointerDown(row, { clientX: 0, clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(row, { clientX: 0, clientY: 81 });
    expect(onChange).toHaveBeenLastCalledWith('menu.cont', 4);
    expect(container.querySelectorAll('path[d="M5 0 L-6 -6 L-6 6 Z"]')).toHaveLength(2);
  });
});

describe('joystick', () => {
  it('drags both axes to the pointer, clamped to ±1', () => {
    const onChange = vi.fn();
    render(<SynthPanel {...props({ onChange })} />);
    const stick = screen.getByRole('slider', { name: 'Joystick' });
    expect(stick.getAttribute('aria-valuetext')).toBe('left-right 0.50, up-down -0.50');
    fireEvent.pointerDown(stick, { clientX: 931, clientY: 500, pointerId: 1 });
    expect(onChange).toHaveBeenCalledWith('joy.x', 1);
    expect(onChange).toHaveBeenCalledWith('joy.y', 0);
    fireEvent.pointerMove(stick, { clientX: 900, clientY: 0 });
    expect(onChange).toHaveBeenLastCalledWith('joy.y', 1);
    fireEvent.pointerUp(stick);
    onChange.mockClear();
    fireEvent.pointerMove(stick, { clientX: 0, clientY: 0, pointerType: 'mouse' });
    expect(onChange).not.toHaveBeenCalled();
  });

  it('nudges from the keyboard and resets on double-click', () => {
    const onChange = vi.fn();
    render(<SynthPanel {...props({ onChange })} />);
    const stick = screen.getByRole('slider', { name: 'Joystick' });
    fireEvent.keyDown(stick, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith('joy.x', 0.6);
    fireEvent.keyDown(stick, { key: 'ArrowLeft', shiftKey: true });
    expect(onChange).toHaveBeenLastCalledWith('joy.x', 0.48);
    fireEvent.keyDown(stick, { key: 'ArrowUp' });
    expect(onChange).toHaveBeenLastCalledWith('joy.y', -0.4);
    fireEvent.keyDown(stick, { key: 'ArrowDown' });
    expect(onChange).toHaveBeenLastCalledWith('joy.y', -0.6);
    fireEvent.doubleClick(stick);
    expect(onChange).toHaveBeenCalledWith('joy.x', null);
    expect(onChange).toHaveBeenLastCalledWith('joy.y', null);
  });

  it('marks a lesson target', () => {
    const { container } = render(<SynthPanel {...props({ target: with_({ 'joy.x': -1 }) })} />);
    expect(container.querySelector(`circle[r="6"][fill="${MARK}"]`)).not.toBeNull();
  });
});

describe('pin matrix', () => {
  const pins: PatchCable[] = [{ from: 'm.r1', to: 'm.c2', color: '#fff' }];

  it('puts a pin in an empty hole and explains it', () => {
    const onConnect = vi.fn();
    render(<SynthPanel {...props({ onConnect })} />);
    const grid = screen.getByRole('grid');
    // (1160, 440): row 2, column 2.
    fireEvent.click(grid, { clientX: 1160, clientY: 440 });
    expect(onConnect).toHaveBeenCalledWith('m.r2', 'm.c2');
    expect(focusStore.get()).toMatchObject({ id: 'm.r2>m.c2', pin: true, sticky: true });
  });

  it('takes a pin out of its hole', () => {
    const onRemoveCable = vi.fn();
    const { container } = render(<SynthPanel {...props({ cables: pins, onRemoveCable })} />);
    expect(container.querySelectorAll('circle[fill="#f3f2ec"]')).toHaveLength(1);
    fireEvent.click(screen.getByRole('grid'), { clientX: 1160, clientY: 420 });
    expect(onRemoveCable).toHaveBeenCalledWith(0);
  });

  it('explains the hole under the mouse, and ignores presses off the grid', () => {
    const onConnect = vi.fn();
    render(<SynthPanel {...props({ onConnect })} />);
    const grid = screen.getByRole('grid');
    fireEvent.pointerMove(grid, { clientX: 1140, clientY: 420, pointerType: 'mouse' });
    expect(focusStore.get()).toMatchObject({ id: 'm.r1>m.c1', empty: true });
    fireEvent.pointerMove(grid, { clientX: 5000, clientY: 420 });
    fireEvent.pointerLeave(grid);
    expect(focusStore.get()).toBeNull();
    fireEvent.click(grid, { clientX: 5000, clientY: 5000 });
    expect(onConnect).not.toHaveBeenCalled();
  });

  it('rings the holes a lesson points at, fades dead pins, and draws on paper', () => {
    act(() => highlightStore.set(['m.r1', 'm.c2']));
    const { container } = render(<SynthPanel {...props({ cables: pins, outline: true })} />);
    expect(container.querySelectorAll(`.kys-pulse > circle[stroke="${MARK}"]`)).toHaveLength(1);
    expect(container.querySelectorAll(`.kys-pulse > rect[stroke="${MARK}"]`)).toHaveLength(2);
  });
});

describe('jacks', () => {
  it('draw banana sockets and label positions', () => {
    const { container } = render(<SynthPanel {...props()} />);
    expect(container.querySelector('circle[fill="#f0501e"]')).not.toBeNull();
    expect(container.querySelector('circle[fill="#123456"]')).not.toBeNull();
    // A `labelPos: 'none'` jack prints no label but keeps its name for assistive tech.
    expect(screen.getByRole('button', { name: 'IN 2 input jack' })).toBeTruthy();
  });

  it('hover tells the inspector, but keeps a just-plugged cable card up', () => {
    render(<SynthPanel {...props()} />);
    const j = screen.getByRole('button', { name: 'IN input jack' });
    act(() =>
      focusStore.set({
        kind: 'cable',
        id: 'j.out>j.in',
        from: 'j.out',
        to: 'j.in',
        at: 'j.in',
        x: 0,
        y: 0,
        tip: true,
      })
    );
    fireEvent.pointerMove(j, { pointerType: 'mouse', clientX: 1, clientY: 1 });
    expect(focusStore.get()).toMatchObject({ kind: 'cable', id: 'j.out>j.in' });
    fireEvent.pointerLeave(j);
    expect(focusStore.get()).toMatchObject({ kind: 'cable', tip: false });
  });
});

describe('geometry helpers', () => {
  it('polar: 0° is 12 o’clock, clockwise positive', () => {
    const [x, y] = polar(0, 0, 10, 90);
    expect(x).toBeCloseTo(10);
    expect(y).toBeCloseTo(0);
  });

  it('polar rounds to 1/1000 so server and browser trig render the same attribute', () => {
    const [x, y] = polar(806, 210, 53, -60);
    expect(x).toBe(760.101);
    expect(y).toBe(183.5);
  });

  it('optionIndex falls back to the first option', () => {
    expect(optionIndex({ options: [{ v: 'a', label: 'A' }] }, 'zzz')).toBe(0);
  });

  it('valueAngle spreads enum options over ±120°, honours `a`, and sweeps cont ±150°', () => {
    const opts = [
      { v: 'a', label: '' },
      { v: 'b', label: '' },
      { v: 'c', label: '' },
    ];
    expect(valueAngle({ kind: 'enum', options: opts, def: 'a' }, 'c')).toBe(120);
    expect(valueAngle({ kind: 'enum', options: [{ v: 1, label: '' }], def: 1 }, 1)).toBe(0);
    expect(valueAngle({ kind: 'enum', options: [{ v: 1, label: '', a: 33 }], def: 1 }, 1)).toBe(33);
    expect(valueAngle({ kind: 'cont', min: 0, max: 10, def: 0 }, 10)).toBe(150);
  });

  it('wavePath draws nothing for an unknown shape', () => {
    expect(wavePath('zigzag', 10)).toBe('');
  });
});

describe('swingStep: a cable swinging and settling', () => {
  /** Steps a belly let go `from` away from where it hangs (0, 0) for `seconds` at 60 frames a second. */
  const run = (from: number, len: number, seconds: number) => {
    let s = { px: from, py: 0, vx: 0, vy: 0 };
    const xs: number[] = [];
    for (let k = 0; k < seconds * 60; k++) {
      s = swingStep(s, 0, 0, len, 1 / 60);
      xs.push(s.px);
    }
    return xs;
  };
  /** The first frame on which the belly has crossed where it hangs. */
  const firstCross = (xs: number[]) => xs.findIndex((x) => x < 0);

  it('swings back past where it hangs, then settles there', () => {
    const xs = run(30, 300, 4);
    expect(Math.min(...xs)).toBeLessThan(0);
    expect(Math.abs(xs[xs.length - 1])).toBeLessThan(0.5);
  });

  it('swings past by less than it was moved: a heavy cable, not a spring', () => {
    expect(-Math.min(...run(30, 300, 4))).toBeLessThan(30 * 0.4);
  });

  it('swings slower the longer the cable', () => {
    expect(firstCross(run(30, 800, 4))).toBeGreaterThan(firstCross(run(30, 100, 4)));
  });
});
