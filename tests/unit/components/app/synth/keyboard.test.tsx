// @vitest-environment happy-dom

/**
 * The on-screen keyboard: keys, mod wheel, octave shift and hold.
 *
 * @see components/app/synth/keyboard.tsx
 */

import { describe, it, expect, vi, afterEach, beforeAll } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { QWERTY } from '@/components/app/play/computer-keys';
import { Keyboard, OCTAVE_MAX, OCTAVE_MIN } from '@/components/app/synth/keyboard';
import type { KeyboardProps, PitchWheelProps } from '@/components/app/synth/keyboard';
import type { Dispatch, SetStateAction } from 'react';
import { notesStore } from '@/components/app/synth/stores';

beforeAll(() => {
  // happy-dom has no pointer capture; the wheel asks for it on press.
  Object.assign(HTMLElement.prototype, {
    setPointerCapture: () => undefined,
    releasePointerCapture: () => undefined,
  });
});

afterEach(() => {
  notesStore.set([]);
});

function setup(over: Partial<KeyboardProps> = {}) {
  const props: KeyboardProps = {
    octave: 0,
    onOctave: vi.fn(),
    wheel: 0,
    onWheel: vi.fn(),
    hold: false,
    onHold: vi.fn(),
    noteOn: vi.fn(),
    noteOff: vi.fn(),
    ...over,
  };
  const utils = render(<Keyboard {...props} />);
  return { ...utils, props };
}

const key = (n: number) => screen.getByRole('button', { name: `Note ${n}` });

describe('Keyboard keys', () => {
  it('plays MIDI note 36 + 12 per octave from the first key (C), 3 octaves and a top C', () => {
    const { props } = setup({ octave: 1 });
    // Octave +1: the lowest key is C3 = 48, the top C is 48 + 36 = 84.
    expect(key(48)).toBeTruthy();
    expect(key(84)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Note 47' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Note 85' })).toBeNull();
    // 22 white keys + 15 sharps, which is 37 keys: 3 octaves of 12 plus the top C.
    expect(screen.getAllByRole('button', { name: /^Note / })).toHaveLength(37);

    fireEvent.pointerDown(key(52));
    expect(props.noteOn).toHaveBeenCalledExactlyOnceWith(52);
  });

  it('has the letters that play it, and none where the computer’s keys do not', () => {
    const { unmount } = setup({ deck: true });
    expect(key(48)).toHaveTextContent('A');
    expect(screen.getByText('Type, click or plug in a MIDI keyboard.')).toBeInTheDocument();
    unmount();
    setup({ deck: true, typed: false });
    expect(key(48)).not.toHaveTextContent('A');
    expect(screen.getByText('Click or plug in a MIDI keyboard.')).toBeInTheDocument();
  });

  it('shifts the keys down for a negative octave', () => {
    const { props } = setup({ octave: -1 });
    fireEvent.pointerDown(key(24));
    expect(props.noteOn).toHaveBeenCalledWith(24);
  });

  it('sounds a note on pointer down and releases it on pointer up anywhere in the window', () => {
    const { props } = setup();
    fireEvent.pointerDown(key(36));
    expect(props.noteOn).toHaveBeenCalledExactlyOnceWith(36);
    expect(props.noteOff).not.toHaveBeenCalled();

    fireEvent.pointerUp(window);

    expect(props.noteOff).toHaveBeenCalledExactlyOnceWith(36);
  });

  it('releases the note on pointer cancel too, and only once', () => {
    const { props } = setup();
    fireEvent.pointerDown(key(36));
    fireEvent.pointerCancel(window);
    fireEvent.pointerUp(window);
    expect(props.noteOff).toHaveBeenCalledExactlyOnceWith(36);
  });

  it('does nothing on pointer up when no key is down', () => {
    const { props } = setup();
    fireEvent.pointerUp(window);
    expect(props.noteOff).not.toHaveBeenCalled();
  });

  it('slides to another key while held: releases the old note and sounds the new one', () => {
    const { props } = setup();
    fireEvent.pointerDown(key(36));

    fireEvent.pointerEnter(key(38), { buttons: 1 });

    expect(props.noteOff).toHaveBeenCalledExactlyOnceWith(36);
    expect(props.noteOn).toHaveBeenLastCalledWith(38);
    expect(props.noteOn).toHaveBeenCalledTimes(2);

    fireEvent.pointerUp(window);
    expect(props.noteOff).toHaveBeenLastCalledWith(38);
  });

  it('ignores hovering onto a key when no button is held', () => {
    const { props } = setup();
    fireEvent.pointerEnter(key(38), { buttons: 0 });
    expect(props.noteOn).not.toHaveBeenCalled();
  });

  it('ignores a button-held hover when the press did not start on a key', () => {
    const { props } = setup();
    fireEvent.pointerEnter(key(38), { buttons: 1 });
    expect(props.noteOn).not.toHaveBeenCalled();
  });

  it('does not re-sound the key that is already down', () => {
    const { props } = setup();
    fireEvent.pointerDown(key(36));
    fireEvent.pointerEnter(key(36), { buttons: 1 });
    expect(props.noteOn).toHaveBeenCalledTimes(1);
    expect(props.noteOff).not.toHaveBeenCalled();
  });

  it('prevents the default on a key press so the page does not select text or scroll', () => {
    setup();
    expect(fireEvent.pointerDown(key(36))).toBe(false);
  });

  it('shows the keys in notesStore as active, and only those', () => {
    setup();
    const plain = key(40).className;
    act(() => notesStore.set([40, 37]));

    expect(key(40).className).not.toBe(plain);
    expect(key(40).className).toContain('bg-(--kys-accent)');
    expect(key(37).className).toContain('bg-(--kys-accent)'); // a sharp
    expect(key(41).className).not.toContain('bg-(--kys-accent)');

    act(() => notesStore.set([]));
    expect(key(40).className).toBe(plain);
  });

  it('labels the computer-key mapping on the keys, and the Cs under them', () => {
    setup({ octave: 0 });
    // The first key is C2 (note 36 = C2 in the C-1 convention): not a computer key, so blank, with C2 under it.
    expect(key(36).textContent).toBe('');
    // The QWERTY row starts on the second octave's C: 'A' is note 48, and keeps its letter.
    expect(key(48).textContent).toBe('A');
    expect(screen.getByText('C2')).toBeInTheDocument();
    expect(screen.getByText('C3')).toBeInTheDocument();
    expect(screen.getByText('C5')).toBeInTheDocument();
    expect(key(50).textContent).toBe('S');
    expect(key(49).textContent).toBe('W');
  });

  it('lets a held note go when it unmounts, and stops listening for pointer up', () => {
    const { props, unmount } = setup();
    fireEvent.pointerDown(key(36));
    unmount();
    expect(props.noteOff).toHaveBeenCalledExactlyOnceWith(36);
    fireEvent.pointerUp(window);
    expect(props.noteOff).toHaveBeenCalledTimes(1);
  });

  it('lets every held note go when the window loses focus, since their releases go elsewhere', () => {
    const { props } = setup();
    fireEvent.pointerDown(key(36), { pointerId: 1 });
    fireEvent.pointerDown(key(40), { pointerId: 2 });
    fireEvent(window, new Event('blur'));
    expect(vi.mocked(props.noteOff).mock.calls).toEqual([[36], [40]]);
    fireEvent.pointerUp(window, { pointerId: 1 });
    expect(props.noteOff).toHaveBeenCalledTimes(2);
  });

  it('keeps a held note sounding when Hold changes noteOff, and releases it through the new one', () => {
    const { props, rerender } = setup();
    fireEvent.pointerDown(key(36));
    const next = vi.fn();
    rerender(<Keyboard {...props} hold noteOff={next} />);
    expect(props.noteOff).not.toHaveBeenCalled();
    fireEvent.pointerUp(window);
    expect(next).toHaveBeenCalledExactlyOnceWith(36);
  });

  it('scrolls the keys by dragging the strip above them, while the keys themselves play rather than pan', () => {
    setup();
    const strip = screen.getByTestId('key-scroll-strip');
    const scroller = strip.parentElement?.parentElement;
    if (!scroller) throw new Error('no scroller');
    scroller.scrollLeft = 200;
    // Dragged left by 120px, the keys move with it: further right along the keyboard.
    fireEvent.pointerDown(strip, { pointerId: 3, clientX: 300 });
    fireEvent.pointerMove(strip, { pointerId: 3, clientX: 180 });
    expect(scroller.scrollLeft).toBe(320);
    fireEvent.pointerUp(strip, { pointerId: 3, clientX: 180 });
    fireEvent.pointerMove(strip, { pointerId: 3, clientX: 0 });
    expect(scroller.scrollLeft).toBe(320); // let go: no more scrolling
    expect(key(36).closest('.touch-none')).not.toBeNull();
    expect(key(36).closest('.touch-pan-x')).toBeNull();
  });
});

describe('Keyboard with several pointers', () => {
  const down = (n: number, pointerId: number) => fireEvent.pointerDown(key(n), { pointerId });

  it('holds a chord: each finger sounds its own note and none cuts another off', () => {
    const { props } = setup();
    down(36, 1);
    down(40, 2);
    down(43, 3);
    expect(vi.mocked(props.noteOn).mock.calls).toEqual([[36], [40], [43]]);
    expect(props.noteOff).not.toHaveBeenCalled();
  });

  it('releases each note on its own pointer up or cancel, and leaves the rest sounding', () => {
    const { props } = setup();
    down(36, 1);
    down(40, 2);
    down(43, 3);

    fireEvent.pointerUp(window, { pointerId: 2 });
    expect(props.noteOff).toHaveBeenCalledExactlyOnceWith(40);

    fireEvent.pointerCancel(window, { pointerId: 1 });
    expect(props.noteOff).toHaveBeenLastCalledWith(36);

    fireEvent.pointerUp(window, { pointerId: 9 }); // a pointer that never pressed a key
    expect(props.noteOff).toHaveBeenCalledTimes(2);

    fireEvent.pointerUp(window, { pointerId: 3 });
    expect(vi.mocked(props.noteOff).mock.calls).toEqual([[40], [36], [43]]);
  });

  it('slides one finger to another key without touching the others', () => {
    const { props } = setup();
    down(36, 1);
    down(40, 2);

    fireEvent.pointerEnter(key(41), { pointerId: 2, buttons: 1 });

    expect(props.noteOff).toHaveBeenCalledExactlyOnceWith(40);
    expect(props.noteOn).toHaveBeenLastCalledWith(41);
    fireEvent.pointerUp(window, { pointerId: 1 });
    expect(props.noteOff).toHaveBeenLastCalledWith(36);
  });

  it('sounds a note two fingers share once, and stops it only when the last lets go', () => {
    const { props } = setup();
    down(36, 1);
    fireEvent.pointerEnter(key(36), { pointerId: 2, buttons: 1 }); // pointer 2 never pressed: ignored
    down(38, 2);
    fireEvent.pointerEnter(key(36), { pointerId: 2, buttons: 1 }); // slides onto the note pointer 1 holds
    expect(vi.mocked(props.noteOn).mock.calls).toEqual([[36], [38]]);
    expect(props.noteOff).toHaveBeenCalledExactlyOnceWith(38);

    fireEvent.pointerUp(window, { pointerId: 1 });
    expect(props.noteOff).toHaveBeenCalledTimes(1); // pointer 2 still holds 36

    fireEvent.pointerUp(window, { pointerId: 2 });
    expect(props.noteOff).toHaveBeenLastCalledWith(36);
    expect(props.noteOff).toHaveBeenCalledTimes(2);
  });
});

describe('Keyboard octave and hold', () => {
  it('shifts the octave by one each way', () => {
    const { props } = setup({ octave: 0 });
    fireEvent.click(screen.getByRole('button', { name: 'Octave up' }));
    expect(props.onOctave).toHaveBeenLastCalledWith(1);
    fireEvent.click(screen.getByRole('button', { name: 'Octave down' }));
    expect(props.onOctave).toHaveBeenLastCalledWith(-1);
  });

  it('clamps the octave at the lowest and highest', () => {
    const low = setup({ octave: OCTAVE_MIN });
    fireEvent.click(screen.getByRole('button', { name: 'Octave down' }));
    expect(low.props.onOctave).toHaveBeenCalledWith(OCTAVE_MIN);
    low.unmount();

    const high = setup({ octave: OCTAVE_MAX });
    fireEvent.click(screen.getByRole('button', { name: 'Octave up' }));
    expect(high.props.onOctave).toHaveBeenCalledWith(OCTAVE_MAX);
  });

  it('shows the octave with a sign', () => {
    const { rerender, props } = setup({ octave: 2 });
    expect(screen.getByText('+2')).toBeTruthy();
    rerender(<Keyboard {...props} octave={-1} />);
    expect(screen.getByText('-1')).toBeTruthy();
    rerender(<Keyboard {...props} octave={0} />);
    expect(screen.getByText('0')).toBeTruthy();
  });

  it('toggles hold through onHold with the opposite of the current state', () => {
    const off = setup({ hold: false });
    const holdBtn = screen.getByRole('button', { name: 'Hold' });
    expect(holdBtn.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(holdBtn);
    expect(off.props.onHold).toHaveBeenCalledWith(true);
    off.unmount();

    const on = setup({ hold: true });
    const pressed = screen.getByRole('button', { name: 'Hold' });
    expect(pressed.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(pressed);
    expect(on.props.onHold).toHaveBeenCalledWith(false);
  });
});

describe('Keyboard mod wheel', () => {
  it('exposes its value as a percentage', () => {
    setup({ wheel: 0.4 });
    const wheel = screen.getByRole('slider', { name: 'Mod wheel' });
    expect(wheel.getAttribute('aria-valuenow')).toBe('40');
  });

  /** What the arrow key's change makes of the hand's wheel at `hand`: the keys step it by an updater. */
  const stepped = (onWheel: KeyboardProps['onWheel'], hand: number): number => {
    const arg = vi.mocked(onWheel).mock.lastCall?.[0];
    return typeof arg === 'function' ? arg(hand) : (arg ?? NaN);
  };

  it('nudges up and down by 5% with the arrow keys', () => {
    const { props } = setup({ wheel: 0.5 });
    const wheel = screen.getByRole('slider', { name: 'Mod wheel' });
    fireEvent.keyDown(wheel, { key: 'ArrowUp' });
    expect(stepped(props.onWheel, 0.5)).toBeCloseTo(0.55);
    fireEvent.keyDown(wheel, { key: 'ArrowDown' });
    expect(stepped(props.onWheel, 0.5)).toBeCloseTo(0.45);
  });

  it('steps from where the hand has the wheel, not where a lane draws it', () => {
    // A lane draws the wheel at 0.9; the hand left it at 0.
    const { props } = setup({ wheel: 0.9 });
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Mod wheel' }), { key: 'ArrowUp' });
    expect(stepped(props.onWheel, 0)).toBeCloseTo(0.05);
  });

  it('stays within 0 and 1 at the ends', () => {
    const top = setup({ wheel: 0.99 });
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Mod wheel' }), { key: 'ArrowUp' });
    expect(stepped(top.props.onWheel, 0.99)).toBe(1);
    top.unmount();

    const bottom = setup({ wheel: 0.02 });
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Mod wheel' }), { key: 'ArrowDown' });
    expect(stepped(bottom.props.onWheel, 0.02)).toBe(0);
  });

  it('reads a pointer press as position: the top of the wheel is 1, the bottom 0', () => {
    const { props } = setup();
    const wheel = screen.getByRole('slider', { name: 'Mod wheel' });
    wheel.getBoundingClientRect = () => new DOMRect(0, 100, 36, 100);

    fireEvent.pointerDown(wheel, { clientY: 125 });
    expect(props.onWheel).toHaveBeenLastCalledWith(0.75);

    fireEvent.pointerDown(wheel, { clientY: 50 }); // above the wheel: clamped
    expect(props.onWheel).toHaveBeenLastCalledWith(1);
    fireEvent.pointerDown(wheel, { clientY: 400 }); // below: clamped
    expect(props.onWheel).toHaveBeenLastCalledWith(0);
  });

  it('follows a drag only while a button is held', () => {
    const { props } = setup();
    const wheel = screen.getByRole('slider', { name: 'Mod wheel' });
    wheel.getBoundingClientRect = () => new DOMRect(0, 0, 36, 100);

    fireEvent.pointerMove(wheel, { clientY: 20, buttons: 0 });
    expect(props.onWheel).not.toHaveBeenCalled();

    fireEvent.pointerMove(wheel, { clientY: 20, buttons: 1 });
    expect(props.onWheel).toHaveBeenCalledExactlyOnceWith(0.8);
  });

  it('reads "Mod" when nothing says where it reaches', () => {
    setup();
    expect(screen.getByText('Mod')).toBeTruthy();
    expect(screen.queryByTestId('wheel-says')).toBeNull();
  });

  it('lights a lamp under it where it reaches, and the wheel is described by where', () => {
    setup({ wheelSays: { from: 'LFO', to: '→ Oscillators · Filter' } });
    const says = screen.getByTestId('wheel-says');
    expect(says.textContent).toBe('LFO → Oscillators · Filter');
    const wheel = screen.getByRole('slider', { name: 'Mod wheel' });
    expect(wheel.getAttribute('aria-describedby')).toBe(says.id);
    const lamp = screen.getByRole('button', {
      name: 'Where the mod wheel reaches: Oscillators · Filter',
    });
    expect(lamp.getAttribute('data-reach')).toBe('yes');
    expect(screen.getByText('Mod')).toBeTruthy();
  });

  it('leaves the lamp dark when it reaches nothing, and a click opens what would send it somewhere', () => {
    const hint = 'Switch on OSCILLATOR MODULATION or Filter modulation.';
    setup({ wheelSays: { to: 'Nowhere', hint } });
    expect(screen.getByTestId('wheel-says').textContent).toBe(`Nowhere ${hint}`);
    const lamp = screen.getByRole('button', { name: 'Where the mod wheel reaches: nowhere' });
    expect(lamp.getAttribute('data-reach')).toBe('no');
    expect(screen.queryByRole('dialog')).toBeNull();

    fireEvent.click(lamp);
    const card = screen.getByRole('dialog');
    expect(card.textContent).toContain(hint);

    fireEvent.click(lamp);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('opens the readout while a mouse is over the lamp, and closes it as it leaves', () => {
    setup({ wheelSays: { to: '→ Filter' }, wheel: 0.4 });
    const lamp = screen.getByTestId('wheel-lamp');
    fireEvent.pointerEnter(lamp, { pointerType: 'mouse' });
    expect(screen.getByRole('dialog').textContent).toContain('40%');
    fireEvent.pointerLeave(lamp, { pointerType: 'mouse' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('marks the wheel in the lanes’ colour only while a lane plays it', () => {
    const { rerender, props } = setup({ wheel: 0.6 });
    expect(screen.queryByTestId('wheel-lane-mark')).toBeNull();
    const wheel = screen.getByRole('slider', { name: 'Mod wheel' });
    expect(wheel.getAttribute('aria-valuetext')).toBe('60%');
    rerender(<Keyboard {...props} wheelLane />);
    expect(screen.getByTestId('wheel-lane-mark')).toBeTruthy();
    expect(wheel.getAttribute('aria-valuetext')).toBe('60%, played by a lane');
  });
});

describe('QWERTY', () => {
  it('starts on a at 0 and runs a one-octave-and-a-bit row to the semicolon', () => {
    expect(QWERTY.a).toBe(0);
    expect(QWERTY.k).toBe(12);
    expect(QWERTY[';']).toBe(16);
  });

  it('maps every key to its own distinct semitone from 0 to 16', () => {
    const semis = Object.values(QWERTY).sort((a, b) => a - b);
    expect(semis).toEqual(Array.from({ length: 17 }, (_, i) => i));
  });

  it('puts the black keys on the row above, one semitone above their white neighbour', () => {
    expect(QWERTY.w).toBe(QWERTY.a + 1);
    expect(QWERTY.e).toBe(QWERTY.d - 1);
    expect(QWERTY.t).toBe(QWERTY.f + 1);
    expect(QWERTY.u).toBe(QWERTY.j - 1);
  });
});

describe('Keyboard pitch wheel (`f-performance-wheels` t-309)', () => {
  const bend = (over: Partial<Omit<PitchWheelProps, 'onChange'>> = {}) => ({
    value: 0,
    range: 2,
    lane: false,
    ...over,
    onChange: vi.fn<Dispatch<SetStateAction<number>>>(),
  });
  const wheel = () => screen.getByRole('slider', { name: 'Pitch wheel' });
  /** The last value handed to `onChange`, an updater read from the hand at `hand`. */
  const last = (onChange: ReturnType<typeof bend>['onChange'], hand = 0): number => {
    const arg = onChange.mock.lastCall?.[0];
    return typeof arg === 'function' ? arg(hand) : (arg ?? NaN);
  };

  it('is drawn only on a synth that has one, left of the mod wheel', () => {
    setup();
    expect(screen.queryByRole('slider', { name: 'Pitch wheel' })).toBeNull();
    cleanupAndSetup({ bend: bend() });
    const sliders = screen.getAllByRole('slider').map((s) => s.getAttribute('aria-label'));
    expect(sliders).toEqual(['Pitch wheel', 'Mod wheel']);
  });

  it('says where it is in semitones, by its range, and that a lane plays it', () => {
    setup({ bend: bend({ value: 0.5, range: 2 }) });
    expect(wheel().getAttribute('aria-valuenow')).toBe('1');
    expect(wheel().getAttribute('aria-valuetext')).toBe('+1 semitone');
    cleanupAndSetup({ bend: bend({ value: -1, range: 2, lane: true }) });
    expect(wheel().getAttribute('aria-valuetext')).toBe('−2 semitones, played by a lane');
    expect(screen.getByTestId('bend-lane-mark')).toBeTruthy();
    cleanupAndSetup({ bend: bend({ value: 0 }) });
    expect(wheel().getAttribute('aria-valuetext')).toBe('centre');
  });

  it('reads a press as position, the top 1, the middle 0, the bottom -1, and springs back on release', () => {
    const b = bend();
    setup({ bend: b });
    wheel().getBoundingClientRect = () => new DOMRect(0, 100, 36, 100);
    fireEvent.pointerDown(wheel(), { clientY: 125 });
    expect(b.onChange).toHaveBeenLastCalledWith(0.5);
    fireEvent.pointerMove(wheel(), { clientY: 175, buttons: 1 });
    expect(b.onChange).toHaveBeenLastCalledWith(-0.5);
    fireEvent.pointerMove(wheel(), { clientY: 400, buttons: 1 }); // below it: clamped
    expect(b.onChange).toHaveBeenLastCalledWith(-1);
    fireEvent.pointerUp(wheel());
    expect(b.onChange).toHaveBeenLastCalledWith(0);
  });

  it('springs back when the pointer is taken away from it, too', () => {
    const b = bend();
    setup({ bend: b });
    fireEvent.pointerDown(wheel(), { clientY: 0 });
    fireEvent.pointerCancel(wheel());
    expect(b.onChange).toHaveBeenLastCalledWith(0);
  });

  it('bends with the arrow keys from where the hand has it, held to its ends, and springs back on the key up', () => {
    const b = bend({ value: 0.9 }); // a lane draws it; the hand left it at rest
    setup({ bend: b });
    fireEvent.keyDown(wheel(), { key: 'ArrowUp' });
    expect(last(b.onChange, 0)).toBeCloseTo(0.25);
    expect(last(b.onChange, 0.9)).toBe(1);
    fireEvent.keyDown(wheel(), { key: 'ArrowDown' });
    expect(last(b.onChange, -0.9)).toBe(-1);
    // ArrowUp is still down: letting go of ArrowDown alone leaves it bent.
    const calls = b.onChange.mock.calls.length;
    fireEvent.keyUp(wheel(), { key: 'ArrowDown' });
    expect(b.onChange.mock.calls).toHaveLength(calls);
    fireEvent.keyUp(wheel(), { key: 'ArrowUp' });
    expect(b.onChange).toHaveBeenLastCalledWith(0);
  });

  it('bends rather than scrolling the page with the arrow keys', () => {
    setup({ bend: bend() });
    expect(fireEvent.keyDown(wheel(), { key: 'ArrowUp' })).toBe(false); // default prevented
    expect(fireEvent.keyDown(wheel(), { key: 'Tab' })).toBe(true);
  });
});

/** Unmounts what `setup` rendered and renders again with `over`. */
function cleanupAndSetup(over: Partial<KeyboardProps>) {
  cleanup();
  return setup(over);
}

describe('Keyboard wheels played along with (`f-performance-wheels` t-311)', () => {
  const pitch = (): PitchWheelProps => ({ value: 0, range: 2, lane: false, onChange: vi.fn() });

  it('draws no ghost and no sign when not playing along', () => {
    setup({ bend: pitch() });
    expect(screen.queryByTestId('wheel-ghost')).toBeNull();
    expect(screen.queryByTestId('bend-ghost')).toBeNull();
    expect(screen.queryByTestId('follow-sign')).toBeNull();
  });

  it('draws the lanes’ wheels as ghosts where they are, and says it to a screen reader', () => {
    setup({
      wheel: 0.2,
      bend: pitch(),
      along: { wheel: 0.75, bend: 0.5, follow: null },
    });
    // 84% of the wheel's height is its travel, 8% each end the thumb's margin.
    expect(screen.getByTestId('wheel-ghost').style.top).toBe(`${0.25 * 84 + 8}%`);
    expect(screen.getByTestId('bend-ghost').style.top).toBe(`${0.25 * 84 + 8}%`);
    const mod = screen.getByRole('slider', { name: 'Mod wheel' });
    expect(mod.getAttribute('aria-valuetext')).toBe('20%, the lane at 75%');
    const pb = screen.getByRole('slider', { name: 'Pitch wheel' });
    expect(pb.getAttribute('aria-valuetext')).toBe('centre, the lane at +1 semitone');
  });

  it('leaves out the ghost of a wheel whose lane sets nothing on the step', () => {
    setup({ bend: pitch(), along: { wheel: 0.5, bend: null, follow: null } });
    expect(screen.getByTestId('wheel-ghost')).toBeTruthy();
    expect(screen.queryByTestId('bend-ghost')).toBeNull();
  });

  it('asks the hand to follow until there is something to say, then says how close it is', () => {
    const { rerender, props } = setup({ along: { wheel: 0.5, bend: null, follow: null } });
    const sign = () => screen.getByTestId('follow-sign');
    expect(sign().textContent).toBe('Follow the outline');
    expect(sign().getAttribute('data-level')).toBe('none');
    rerender(
      <Keyboard
        {...props}
        along={{ wheel: 0.5, bend: null, follow: { level: 'with', label: 'Right with it' } }}
      />
    );
    expect(sign().textContent).toBe('Right with it');
    expect(sign().getAttribute('data-level')).toBe('with');
    expect(sign().getAttribute('role')).toBe('status');
  });
});

describe('Keyboard on the sequencer’s rack (`f-sequencer-tray` t-459)', () => {
  const strip = (over: Partial<KeyboardProps> = {}) => setup({ deck: 'strip', ...over });

  it('plays its keys, moves them an octave and holds them, by names the sequencer’s own tools do not have', () => {
    const { props } = strip();
    fireEvent.pointerDown(key(48), { pointerId: 1 });
    expect(props.noteOn).toHaveBeenCalledExactlyOnceWith(48);
    fireEvent.pointerUp(window, { pointerId: 1 });
    expect(props.noteOff).toHaveBeenCalledExactlyOnceWith(48);
    fireEvent.click(screen.getByRole('button', { name: 'Keys an octave higher' }));
    expect(props.onOctave).toHaveBeenLastCalledWith(1);
    fireEvent.click(screen.getByRole('button', { name: 'Keys an octave lower' }));
    expect(props.onOctave).toHaveBeenLastCalledWith(-1);
    fireEvent.click(screen.getByRole('button', { name: 'Hold notes' }));
    expect(props.onHold).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole('button', { name: /^Octave/ })).toBeNull();
  });

  it('leaves Hold to the arp, whose own is beside it', () => {
    strip({ holds: false });
    expect(screen.queryByRole('button', { name: 'Hold notes' })).toBeNull();
  });

  it('has its wheels on their sides: up is to the right, by hand and by the arrows', () => {
    const bend = { value: 0, range: 2, lane: false, onChange: vi.fn() };
    const { props } = strip({ bend });
    const mod = screen.getByRole('slider', { name: 'Mod wheel' });
    expect(mod.getAttribute('aria-orientation')).toBe('horizontal');
    mod.getBoundingClientRect = () => new DOMRect(100, 0, 80, 26);
    fireEvent.pointerDown(mod, { clientX: 160, clientY: 13 });
    expect(props.onWheel).toHaveBeenLastCalledWith(0.75);
    fireEvent.pointerMove(mod, { clientX: 500, clientY: 13, buttons: 1 }); // past its end: clamped
    expect(props.onWheel).toHaveBeenLastCalledWith(1);
    fireEvent.keyDown(mod, { key: 'ArrowRight' });
    const step = vi.mocked(props.onWheel).mock.lastCall?.[0];
    expect(typeof step === 'function' && step(0.5)).toBeCloseTo(0.55);

    const pitch = screen.getByRole('slider', { name: 'Pitch wheel' });
    pitch.getBoundingClientRect = () => new DOMRect(0, 0, 80, 26);
    fireEvent.pointerDown(pitch, { clientX: 20, clientY: 13 });
    expect(bend.onChange).toHaveBeenLastCalledWith(-0.5);
    fireEvent.pointerUp(pitch);
    expect(bend.onChange).toHaveBeenLastCalledWith(0);
  });
});

describe('Keyboard split readout (t-372)', () => {
  it('says where a split keyboard divides, by note name', () => {
    setup({ split: 53 });
    expect(screen.getByText('Split F3')).toBeInTheDocument();
  });

  it('says nothing when the keyboard is not split', () => {
    setup({ split: null });
    expect(screen.queryByText(/^Split /)).toBeNull();
  });
});
