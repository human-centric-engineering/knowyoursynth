// @vitest-environment happy-dom

/**
 * The sequencer on the synth page (`f-step-sequencer` t-80): opened from the player bar, it holds the sound's riff,
 * and the bar's Play and the sequencer are one transport. From `lg` up it is a rack module under the panel (t-281);
 * below it, in a bottom sheet.
 * The audio engine is a fake that records what it is sent; the page, the panel and the sequencer are real.
 *
 * @see components/app/synth/synth-page.tsx
 * @see components/app/sequencer/sequencer.tsx
 * @see components/app/sequencer/sequencer-rack.tsx
 */

import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { storeSound } from '@/tests/helpers/synth-session';
import { SynthPage } from '@/components/app/synth/synth-page';
import { getSynthDef } from '@/lib/app/synths/defs';
import { loadSynthDef } from '@/lib/app/synths/defs/load';
import type { CatalogueSound, CatalogueSynth, SynthDetail } from '@/lib/app/catalogue/read';
import { tallScreen } from '@/tests/helpers/synth-side';
import { glideMotion } from '@/components/app/synth/motion';

const { router, engine, events } = vi.hoisted(() => ({
  router: { push: vi.fn(), replace: vi.fn() },
  engine: {
    send: vi.fn(),
    setFx: vi.fn(),
    resume: vi.fn(),
    suspend: vi.fn(),
    running: false,
    frame: 0,
    ctx: { sampleRate: 48000 },
  },
  events: { fn: null as ((e: { type: string }) => void) | null },
}));

vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('@/lib/auth/client', () => ({ useSession: () => ({ data: null, isPending: false }) }));
vi.mock('@/components/app/synth/engine', () => ({
  getEngine: () => engine,
  listen: (f: (e: { type: string }) => void) => {
    events.fn = f;
    return () => {
      if (events.fn === f) events.fn = null;
    };
  },
}));

const def = getSynthDef('model-d');
if (!def) throw new Error('model-d is not registered');

const IDENTITY = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };

beforeAll(async () => {
  await loadSynthDef('model-d');
  Object.assign(SVGElement.prototype, {
    getScreenCTM: () => ({ ...IDENTITY, inverse: () => IDENTITY }),
    setPointerCapture: () => undefined,
    releasePointerCapture: () => undefined,
  });
});

const sound = (
  over: Partial<CatalogueSound> & Pick<CatalogueSound, 'id' | 'name'>
): CatalogueSound => ({
  ref: 'In the style of nobody',
  artist: 'Nobody',
  tags: ['bass'],
  level: 1,
  blurb: 'A test sound.',
  how: 'Because.',
  phrase: { bpm: 100, loop: true, steps: [[0, 36, 1]] },
  steps: [],
  context: {},
  tweaks: [],
  version: def.version,
  ...over,
});

const FAT_BASS = sound({
  id: 'fat-bass',
  name: 'Fat bass',
  phrase: {
    bpm: 90,
    loop: true,
    steps: [
      [0, 36, 1],
      [1, 43, 1],
    ],
  },
});
// A step of its own, as every library sound has: built on the Default patch (t-176), a sound with none would be the
// Default patch exactly, and choosing it would load nothing.
const WOBBLE = sound({
  id: 'wobble',
  name: 'Wobble lead',
  steps: [
    { title: 'Close the filter', module: 'filter', why: 'Darker.', set: { 'filter.cutoff': 2 } },
  ],
});

const MODEL_D: CatalogueSynth = {
  id: 'model-d',
  name: 'Model D',
  maker: 'Behringer',
  year: 2018,
  heritage: 'Modelled on the 1970 Minimoog Model D',
  summary: 'A test synth.',
  design: 'neutral',
  definitionVersion: def.version,
  kind: null,
  soundCount: 2,
};
const detail: SynthDetail = {
  synth: MODEL_D,
  sounds: [FAT_BASS, WOBBLE],
  lineage: null,
  notes: { unusual: {}, limits: { intro: null, items: [], shared: [] } },
  links: { count: 0, kinds: [] },
  soundLinks: {},
  siblingSounds: [],
  instruments: [],
  family: null,
};

const page = () => {
  storeSound(def, FAT_BASS);
  return render(<SynthPage detail={detail} synths={[MODEL_D]} viewParam={null} />);
};
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const sent = () => engine.send.mock.calls.map((c) => c[0] as { type: string });
const lastSent = (type: string) =>
  sent()
    .filter((m) => m.type === type)
    .at(-1);
const sequencer = () => screen.getByRole('region', { name: 'Sequencer' });
const press = async (name: string | RegExp) => {
  await act(async () => {
    fireEvent.click(button(name));
  });
};

/** Media queries answered as a phone would: narrower than `lg`, with a touch screen. */
function phone() {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches: query === '(max-width: 1023px)' || query === '(pointer: coarse)',
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }) as unknown as MediaQueryList
  );
}

beforeEach(() => {
  window.localStorage.clear();
  tallScreen();
  engine.send.mockReset();
  engine.resume.mockReset().mockResolvedValue(undefined);
  engine.suspend.mockReset().mockResolvedValue(undefined);
  engine.running = false;
  events.fn = null;
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('the sequencer on the synth page', () => {
  it('opens from the bar, under the panel, holding the sound’s riff', () => {
    page();
    expect(screen.queryByRole('region', { name: 'Sequencer' })).toBeNull();
    fireEvent.click(button('Sequencer'));
    expect(button('Sequencer').getAttribute('aria-pressed')).toBe('true');
    const keys = within(sequencer()).getAllByRole('button', { name: /^Step \d+:/ });
    expect(keys.map((k) => k.getAttribute('aria-label'))).toEqual([
      'Step 1: C2, on',
      'Step 2: rest',
      'Step 3: rest',
      'Step 4: rest',
      'Step 5: G2, on',
      'Step 6: rest',
      'Step 7: rest',
      'Step 8: rest',
    ]);
    fireEvent.click(button('Sequencer'));
    expect(screen.queryByRole('region', { name: 'Sequencer' })).toBeNull();
  });

  it('puts the open Learn sound design strip away, as the two are too tall together', async () => {
    page();
    const strip = () => screen.getByRole('button', { name: 'Learn sound design' });
    await press('Learn sound design');
    expect(strip().getAttribute('aria-expanded')).toBe('true');
    await press('Sequencer');
    expect(strip().getAttribute('aria-expanded')).toBe('false');
    // And opening the strip puts the keys back in the tray.
    await press('Learn sound design');
    expect(strip().getAttribute('aria-expanded')).toBe('true');
    expect(screen.queryByRole('region', { name: 'Sequencer' })).toBeNull();
  });

  it('sits in the Play deck’s tray as a rack module, which its power switch puts away (t-281, t-455)', async () => {
    page();
    fireEvent.click(button('Sequencer'));
    const rack = sequencer().closest('.kys-rack');
    expect(rack).not.toBeNull();
    expect(rack?.closest('.kys-deck-tray')?.getAttribute('data-tray')).toBe('sequencer');
    // In the keys' place, with keys of its own on its last line (t-459).
    expect(button('Note 48').closest('.kys-rack')).toBe(rack);
    // Its help is on the faceplate (t-282), and only there.
    const help = screen.getAllByRole('button', { name: 'How the sequencer works' });
    expect(help).toHaveLength(1);
    expect(help[0].closest('.kys-rack-plate')).not.toBeNull();
    // Its Run lamp is lit while the pattern plays.
    expect(rack?.hasAttribute('data-running')).toBe(false);
    await press('Play');
    expect(sequencer().closest('.kys-rack')?.hasAttribute('data-running')).toBe(true);
    await press('Stop');
    fireEvent.click(button('Put the sequencer away'));
    expect(screen.queryByRole('region', { name: 'Sequencer' })).toBeNull();
    expect(button('Note 48').closest('.kys-rack')).toBeNull();
    expect(button('Sequencer').getAttribute('aria-pressed')).toBe('false');
    // Focus goes back to the bar's button, which brings the module back, rather than to the top of the page.
    expect(document.activeElement).toBe(button('Sequencer'));
    fireEvent.click(button('Sequencer'));
    expect(sequencer()).toBeTruthy();
  });

  it('scrolls nothing when the bar opens it: the frame has it in view, and the panel gives it the room (t-456)', async () => {
    const scrolled = vi.fn();
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      value: scrolled,
    });
    try {
      page();
      fireEvent.click(button('Sequencer'));
      await act(async () => {
        await new Promise((r) => requestAnimationFrame(() => r(undefined)));
      });
      expect(sequencer()).toBeTruthy();
      expect(scrolled).not.toHaveBeenCalled();
    } finally {
      Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
    }
  });

  it('puts Count-in, Metronome and Drums on the pattern’s line, at its end (t-281)', () => {
    page();
    fireEvent.click(button('Sequencer'));
    const row = within(sequencer()).getByRole('toolbar', { name: 'Patterns' });
    const along = within(row).getByRole('group', { name: 'Play along' });
    expect(row.lastElementChild).toBe(along);
    expect(within(along).getByRole('button', { name: 'Count-in' })).toBeTruthy();
    expect(within(along).getByRole('button', { name: 'Metronome' })).toBeTruthy();
    expect(within(along).getByRole('combobox', { name: 'Drums' })).toBeTruthy();
  });

  it('makes Play play the pattern while it is open: the riff’s notes, as the pattern player plays them', async () => {
    page();
    fireEvent.click(button('Sequencer'));
    await press('Play');
    expect(lastSent('phrase')).toBeUndefined();
    expect(lastSent('pattern')).toEqual({
      type: 'pattern',
      bpm: 90,
      loop: { notes: FAT_BASS.phrase.steps, beats: 2 },
      run: expect.any(Number),
      muted: false,
      // Play counts in a bar (t-266), with the drums on Match for the patch (t-277).
      countIn: 4,
      backing: { click: false, drums: expect.objectContaining({ hits: expect.any(Array) }) },
    });
    // One transport, on the bar: the dock has no Play of its own.
    expect(within(sequencer()).queryByRole('button', { name: /^(Play|Stop)$/ })).toBeNull();
    await press('Stop');
    expect(lastSent('stopPattern')).toEqual({ type: 'stopPattern' });
    expect(button('Play')).toBeTruthy();
  });

  it('asks the engine to run inside the click on Play, before anything is awaited (iOS refuses it after)', async () => {
    page();
    fireEvent.click(button('Sequencer'));
    fireEvent.click(button('Play'));
    expect(engine.resume).toHaveBeenCalledTimes(1);
    await act(async () => {});
    expect(lastSent('pattern')).toMatchObject({ type: 'pattern' });
  });

  it('hands the engine’s loop events to the sequencer, which queues the next loop', async () => {
    page();
    fireEvent.click(button('Sequencer'));
    await press('Play');
    act(() =>
      events.fn?.({
        type: 'loop',
        index: 0,
        start: true,
        beat: 0,
        beats: 2,
        bpm: 90,
        frame: 0,
      } as { type: string })
    );
    expect(lastSent('patternNext')).toEqual({
      type: 'patternNext',
      loop: { notes: FAT_BASS.phrase.steps, beats: 2 },
    });
    act(() => events.fn?.({ type: 'patternEnd' }));
    expect(button('Play')).toBeTruthy();
  });

  it('shows the pattern playing on the Sequencer button only while the sequencer is closed (t-225)', async () => {
    page();
    const lamp = () => within(button('Sequencer')).queryByTestId('seq-step-lamp');
    fireEvent.click(button('Sequencer'));
    await press('Play');
    expect(lamp()).toBeNull();
    fireEvent.click(button('Sequencer'));
    expect(button('Stop')).toBeTruthy();
    expect(lamp()).toBeTruthy();
    fireEvent.click(button('Sequencer'));
    expect(lamp()).toBeNull();
    fireEvent.click(button('Sequencer'));
    await press('Stop');
    expect(lamp()).toBeNull();
  });

  it('shows the riff playing on the Sequencer button, and Play keeping its time, as any pattern (t-234)', async () => {
    page();
    const lamp = () => within(button('Sequencer')).queryByTestId('seq-step-lamp');
    await press('Play');
    expect(screen.queryByRole('region', { name: 'Sequencer' })).toBeNull();
    expect(lamp()).toBeTruthy();
    expect(button('Stop').classList.contains('is-stepped')).toBe(true);
    await press('Stop');
    expect(lamp()).toBeNull();
    expect(button('Play').classList.contains('is-stepped')).toBe(false);
  });

  it('plays the riff through the sequencer, which plays on as the pattern when it is opened', async () => {
    page();
    await press('Play');
    // The riff is the sequencer's run (t-234): the engine's own riff player is not used.
    expect(lastSent('pattern')).toBeTruthy();
    expect(lastSent('phrase')).toBeUndefined();
    const runs = sent().filter((m) => m.type === 'pattern').length;
    await act(async () => {
      fireEvent.click(button('Sequencer'));
    });
    // Opened, it is the same run: not started again.
    expect(sent().filter((m) => m.type === 'pattern')).toHaveLength(runs);
    expect(button('Stop')).toBeTruthy();
    // Closed, Stop stops it and Play plays the riff again, through the sequencer.
    fireEvent.click(button('Sequencer'));
    await press('Stop');
    expect(sent().at(-1)?.type).toBe('stopPattern');
    await press('Play');
    expect(sent().at(-1)?.type).toBe('pattern');
    expect(button('Stop')).toBeTruthy();
  });

  it('loads the next sound’s riff when another sound is chosen', () => {
    page();
    fireEvent.click(button('Sequencer'));
    fireEvent.click(button(/^Choose a patch/));
    fireEvent.click(
      within(screen.getByRole('dialog', { name: 'Patches' }))
        .getAllByRole('button')
        .filter((b) => b.textContent?.includes('Wobble lead'))[0]
    );
    const keys = within(sequencer()).getAllByRole('button', { name: /^Step \d+:/ });
    expect(keys[0].getAttribute('aria-label')).toBe('Step 1: C2, on');
    expect(keys).toHaveLength(4);
  });

  it('keeps the pattern’s edits when it is closed and opened again', () => {
    page();
    fireEvent.click(button('Sequencer'));
    fireEvent.click(within(sequencer()).getByRole('button', { name: 'Copy, paste and clear' }));
    fireEvent.click(within(sequencer()).getByRole('menuitem', { name: 'Clear' }));
    fireEvent.click(button('Sequencer'));
    fireEvent.click(button('Sequencer'));
    const keys = within(sequencer()).getAllByRole('button', { name: /^Step \d+:/ });
    expect(keys.every((k) => k.getAttribute('aria-label')?.endsWith('rest'))).toBe(true);
  });

  it('puts a note played on the computer keyboard on the chosen step while it is open, and only then', () => {
    page();
    // Closed, a key plays and changes nothing.
    fireEvent.keyDown(window, { key: 'a', code: 'KeyA' });
    fireEvent.keyUp(window, { key: 'a', code: 'KeyA' });
    fireEvent.click(button('Sequencer'));
    const first = () =>
      within(sequencer())
        .getAllByRole('button', { name: /^Step \d+:/ })[0]
        .getAttribute('aria-label');
    expect(first()).toBe('Step 1: C2, on');
    // A is C3 at the keyboard's octave.
    fireEvent.keyDown(window, { key: 'a', code: 'KeyA' });
    fireEvent.keyUp(window, { key: 'a', code: 'KeyA' });
    expect(first()).toBe('Step 1: C3, on');
  });

  it('can be written with a mouse alone: a key on the rack goes on the chosen step, and sounds (t-459)', () => {
    page();
    fireEvent.click(button('Sequencer'));
    const steps = () => within(sequencer()).getAllByRole('button', { name: /^Step \d+:/ });
    const step = (n: number) => steps()[n - 1].getAttribute('aria-label');
    engine.send.mockClear();
    fireEvent.pointerDown(within(sequencer()).getByRole('button', { name: 'Note 52' }));
    expect(lastSent('noteOn')).toMatchObject({ n: 52 });
    fireEvent.pointerUp(window);
    expect(step(1)).toBe('Step 1: E3, on');

    // Step record: each key goes on the next step.
    fireEvent.click(within(sequencer()).getByRole('combobox', { name: 'Keys' }));
    fireEvent.click(screen.getByRole('option', { name: 'Step record' }));
    for (const n of [48, 50]) {
      fireEvent.pointerDown(within(sequencer()).getByRole('button', { name: `Note ${n}` }));
      fireEvent.pointerUp(window);
    }
    expect([1, 2].map(step)).toEqual(['Step 1: C3, on', 'Step 2: D3, on']);
  });

  it('records the wheels on the rack over the loop, live (t-459)', async () => {
    page();
    fireEvent.click(button('Sequencer'));
    fireEvent.click(within(sequencer()).getByRole('combobox', { name: 'Keys' }));
    fireEvent.click(screen.getByRole('option', { name: 'Live record' }));
    await press('Play');
    act(() =>
      events.fn?.({ type: 'loop', index: 0, start: true, beat: 0, beats: 2, bpm: 90, frame: 0 } as {
        type: string;
      })
    );
    engine.send.mockClear();
    fireEvent.keyDown(within(sequencer()).getByRole('slider', { name: 'Mod wheel' }), {
      key: 'ArrowRight',
    });
    await act(() => new Promise((r) => setTimeout(r, 80)));
    const edit = lastSent('patternEdit') as unknown as { loop: { mods?: unknown[] } };
    expect(edit.loop.mods?.[0]).toEqual([0, { '@wheel': 0.05 }]);
  });

  it('rings the open lane’s control on the panel, with the chosen step and what it sets there (t-459)', () => {
    page();
    fireEvent.click(button('Sequencer'));
    expect(screen.queryByTestId('lane-mark')).toBeNull();
    const add = (name: string) => {
      fireEvent.click(within(sequencer()).getByRole('combobox', { name: 'Mod lane' }));
      fireEvent.click(screen.getByRole('option', { name }));
    };
    add('CUTOFF FREQUENCY');
    const mark = () => screen.getByTestId('lane-mark');
    expect(mark().getAttribute('data-lane')).toBe('filter.cutoff');
    expect(mark().textContent).toBe('STEP 1');
    // Nothing set there yet, so nothing is marked on the knob.
    expect(mark().querySelector('[data-lane-value]')).toBeNull();
    const cell = within(sequencer()).getByRole('slider', { name: 'CUTOFF FREQUENCY, step 1' });
    fireEvent.keyDown(cell, { key: 'PageUp' });
    expect(mark().querySelector('[data-lane-value]')).not.toBeNull();
    // Another step chosen: the mark, the readout and the lane's column go with it.
    fireEvent.click(within(sequencer()).getByRole('button', { name: /^Step 5:/ }));
    expect(mark().textContent).toBe('STEP 5');
    expect(sequencer().querySelector('.kys-seq-lane-readout')?.textContent).toMatch(
      /^Step 5: panel/
    );
    expect(
      sequencer().querySelector('.kys-seq-lane-cell[data-chosen]')?.getAttribute('aria-label')
    ).toBe('CUTOFF FREQUENCY, step 5');
    // Another lane opened: the ring moves to its control.
    add('EMPHASIS');
    expect(mark().getAttribute('data-lane')).toBe('filter.emphasis');
    // Put away, the panel is left as it was.
    fireEvent.click(button('Put the sequencer away'));
    expect(screen.queryByTestId('lane-mark')).toBeNull();
  });

  it('opens the pattern library over the rack, and puts it away by Escape or a press elsewhere (t-459)', async () => {
    page();
    fireEvent.click(button('Sequencer'));
    const library = () => within(sequencer()).getByRole('button', { name: 'Library' });
    const pop = () => sequencer().querySelector('.kys-seq-lib-pop[data-shown]');
    fireEvent.click(library());
    expect(pop()).not.toBeNull();
    library().focus();
    fireEvent.keyDown(library(), { key: 'Escape' });
    expect(pop()).toBeNull();
    expect(document.activeElement).toBe(library());
    fireEvent.click(library());
    fireEvent.pointerDown(button('Play'));
    expect(pop()).toBeNull();
  });

  it('in arp mode, plays a key through the pattern instead of sounding it, and lets it go there', async () => {
    page();
    fireEvent.click(button('Sequencer'));
    fireEvent.click(within(sequencer()).getByRole('combobox', { name: 'Keys' }));
    fireEvent.click(screen.getByRole('option', { name: 'Arp' }));
    engine.send.mockClear();
    await act(async () => {
      fireEvent.keyDown(window, { key: 'a', code: 'KeyA' });
    });
    // A is C3: the pattern starts with it on every step that plays, and the page sends no note of its own
    const types = sent().map((m) => m.type);
    expect(types).toContain('pattern');
    expect(types).not.toContain('noteOn');
    const start = sent().find(
      (m): m is { type: 'pattern'; loop: { notes: number[][] } } => m.type === 'pattern'
    );
    const pitches = start?.loop.notes.map((n) => n[1]) ?? [];
    expect(pitches.length).toBeGreaterThan(0);
    expect(pitches.every((n) => n === 48)).toBe(true);
    engine.send.mockClear();
    fireEvent.keyUp(window, { key: 'a', code: 'KeyA' });
    // letting go stops what the press started, and sends no note-off for a note the page never played
    const after = sent().map((m) => m.type);
    expect(after).toContain('stopPattern');
    expect(after).not.toContain('noteOff');
  });

  it('in arp mode, keeps a note playing while another input still holds it', async () => {
    // Under `lg`, where the piano is on the page beside the sequencer's sheet. Above it the two share a tray (t-455).
    phone();
    page();
    fireEvent.click(button('Sequencer'));
    fireEvent.click(within(sequencer()).getByRole('combobox', { name: 'Keys' }));
    fireEvent.click(screen.getByRole('option', { name: 'Arp' }));
    // C3 on the computer keyboard and on the piano
    await act(async () => {
      fireEvent.keyDown(window, { key: 'a', code: 'KeyA' });
    });
    fireEvent.pointerDown(button('Note 48'));
    engine.send.mockClear();
    fireEvent.keyUp(window, { key: 'a', code: 'KeyA' });
    // the piano still holds C3: the arp plays on, and the page sounds nothing of its own
    expect(sent().map((m) => m.type)).not.toContain('stopPattern');
    expect(sent().map((m) => m.type)).not.toContain('noteOff');
    fireEvent.pointerUp(button('Note 48'));
    expect(sent().map((m) => m.type)).toContain('stopPattern');
    expect(sent().map((m) => m.type)).not.toContain('noteOff');
  });

  it('sends the note-off for a key the page sounds after an arp key whose release never came', async () => {
    // Under `lg`, where the piano is on the page beside the sequencer's sheet. Above it the two share a tray (t-455).
    phone();
    page();
    fireEvent.click(button('Sequencer'));
    const keysTo = (mode: string) => {
      fireEvent.click(within(sequencer()).getByRole('combobox', { name: 'Keys' }));
      fireEvent.click(screen.getByRole('option', { name: mode }));
    };
    keysTo('Arp');
    await act(async () => {
      fireEvent.keyDown(window, { key: 'a', code: 'KeyA' });
    });
    // its key-up is lost; back in Edit step, C3 is played on the piano
    keysTo('Edit step');
    fireEvent.pointerDown(button('Note 48'));
    engine.send.mockClear();
    fireEvent.pointerUp(button('Note 48'));
    expect(sent().map((m) => m.type)).toContain('noteOff');
  });

  it('in live record, writes the mod wheel and the pitch wheel moved on screen into their lanes (t-310)', async () => {
    // Under `lg`, where the piano is on the page beside the sequencer's sheet. Above it the two share a tray (t-455).
    phone();
    page();
    fireEvent.click(button('Sequencer'));
    fireEvent.click(within(sequencer()).getByRole('combobox', { name: 'Keys' }));
    fireEvent.click(screen.getByRole('option', { name: 'Live record' }));
    // The sheet's own Play, as it can cover the bar's.
    await act(async () => {
      fireEvent.click(within(sequencer()).getByRole('button', { name: 'Play' }));
    });
    act(() =>
      events.fn?.({ type: 'loop', index: 0, start: true, beat: 0, beats: 2, bpm: 90, frame: 0 } as {
        type: string;
      })
    );
    engine.send.mockClear();
    fireEvent.keyDown(screen.getAllByRole('slider', { name: 'Mod wheel' })[0], { key: 'ArrowUp' });
    fireEvent.keyDown(screen.getAllByRole('slider', { name: 'Pitch wheel' })[0], {
      key: 'ArrowUp',
    });
    // written once the wheels have been still for a moment, and the loop playing sent again with them
    await act(() => new Promise((r) => setTimeout(r, 80)));
    // on the first step, where the playhead was; the steps after it are left to the hand
    const edit = lastSent('patternEdit') as unknown as { loop: { mods?: unknown[] } };
    expect(edit.loop.mods?.[0]).toEqual([0, { '@wheel': 0.05, '@bend': 0.25 }]);
    expect(edit.loop.mods?.slice(1)).toEqual([[0.25, null]]);
  });

  it('opens in a docked bottom sheet on a phone, with the panel live above it', () => {
    phone();
    page();
    fireEvent.click(button('Sequencer'));
    const sheet = screen.getByRole('dialog', { name: 'Sequencer' });
    expect(within(sheet).getAllByRole('button', { name: /^Step \d+:/ })).toHaveLength(8);
    // The sheet can cover the bar, so it carries a Play of its own.
    expect(within(sheet).getByRole('button', { name: 'Play' })).toBeTruthy();
    // Docked, not modal: the bar beside the panel is still in reach.
    expect(screen.getByRole('navigation', { name: 'Beside the panel' })).toBeTruthy();
    fireEvent.click(button('Sequencer'));
    expect(screen.queryByRole('dialog', { name: 'Sequencer' })).toBeNull();
  });
});

describe('the sequencer while a sound loads (f-default-patch t-172)', () => {
  // Off for every other test (`tests/setup.ts`), so a load there is over at once.
  beforeEach(() => vi.mocked(glideMotion).mockReturnValue(true));
  afterEach(() => vi.mocked(glideMotion).mockReturnValue(false));

  /** A control turned, which finishes a glide at once: the load is over. */
  const settle = () =>
    act(() => {
      fireEvent.keyDown(screen.getAllByRole('slider', { name: /^TUNE/ })[0], { key: 'ArrowUp' });
    });
  const choose = (name: string) => {
    fireEvent.click(button(/^Choose a patch/));
    fireEvent.click(
      within(screen.getByRole('dialog', { name: 'Patches' }))
        .getAllByRole('button')
        .filter((b) => b.textContent?.includes(name))[0]
    );
  };

  it('stops for the load, waiting on Play, and starts again from the top, counted in, once the sound has loaded (t-278)', async () => {
    page();
    settle();
    fireEvent.click(button('Sequencer'));
    await press('Play');
    // Outside a load, the synth plays the pattern.
    expect(lastSent('pattern')).toMatchObject({ muted: false });
    const runs = sent().filter((m) => m.type === 'pattern').length;

    choose('Wobble lead');
    expect(lastSent('stopPattern')).toEqual({ type: 'stopPattern' });
    expect(button('Stop').querySelector('.animate-spin')).not.toBeNull();

    await act(async () => {
      fireEvent.keyDown(screen.getAllByRole('slider', { name: /^TUNE/ })[0], { key: 'ArrowUp' });
    });
    expect(lastSent('pattern')).toMatchObject({ muted: false, countIn: 4 });
    expect(sent().filter((m) => m.type === 'pattern')).toHaveLength(runs + 1);
    expect(button('Stop').querySelector('.animate-spin')).toBeNull();
  });

  it('waits for the load before Play starts the pattern', async () => {
    page();
    settle();
    fireEvent.click(button('Sequencer'));
    choose('Wobble lead');
    // Not awaited: the load is a glide in real time, and Play decides at once whether it waits.
    fireEvent.click(button('Play'));
    expect(lastSent('pattern')).toBeUndefined();
    await act(async () => {
      fireEvent.keyDown(screen.getAllByRole('slider', { name: /^TUNE/ })[0], { key: 'ArrowUp' });
    });
    expect(lastSent('pattern')).toMatchObject({ muted: false });
  });

  it('plays the Model D’s Default Saw groove with its drums on Match, matched to its style (t-303)', async () => {
    page();
    settle();
    fireEvent.click(button('Sequencer'));
    choose('Default Saw');
    settle();
    expect(screen.getByRole('combobox', { name: 'Drums' }).textContent).toMatch(/Match: /);
    await press('Play');
    expect(lastSent('pattern')).toMatchObject({ type: 'pattern', muted: false, bpm: 116 });
    expect(lastSent('pattern')).toHaveProperty('backing.drums');
  });
});
