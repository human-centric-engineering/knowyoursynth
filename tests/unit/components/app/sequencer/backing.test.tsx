// @vitest-environment happy-dom

/**
 * What plays along with the sequencer (`f-step-sequencer` t-266, t-267): the count-in a start asks the player for, a
 * pattern opened while one plays starting again from its top, and the Metronome, Count-in and Drums controls with what
 * they send the player. The engine is a fake that records what it is sent; the pattern model is real.
 *
 * @see components/app/sequencer/use-backing.ts
 * @see components/app/sequencer/use-sequencer.ts
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Sequencer } from '@/components/app/sequencer/sequencer';
import {
  COUNT_IN_BEATS,
  useSequencer,
  type Sequencer as SeqState,
} from '@/components/app/sequencer/use-sequencer';
import {
  backTo,
  useBacking,
  useBackingPref,
  type Backing,
} from '@/components/app/sequencer/use-backing';
import { importPhrase } from '@/lib/app/sequencer/import';
import { DRUM_VOICES } from '@/lib/app/synths/audio/backing';
import type { Phrase } from '@/lib/app/synths/contract';
import type { SynthMessage } from '@/lib/app/synths/audio/dsp-core';

vi.mock('@/lib/logging', () => ({
  logger: { warn: vi.fn(), error: vi.fn(), info: vi.fn(), debug: vi.fn() },
}));

const RIFF: Phrase = { bpm: 120, loop: true, steps: [[0, 48, 0.25]] };

let sent: SynthMessage[];
const engine = {
  send: (m: SynthMessage) => void sent.push(m),
  frame: 0,
  ctx: { sampleRate: 48000 },
};
let state: SeqState;
let backingNow: Backing;

function Harness({ riff = RIFF }: { riff?: Phrase }) {
  const seq = useSequencer({ engine, ensureAudio: async () => true, riff });
  const backing = useBacking(seq, useBackingPref());
  state = seq;
  backingNow = backing;
  return (
    <Sequencer
      seq={seq}
      playing={seq.playing}
      onPlay={() => void seq.play()}
      onStop={seq.stop}
      transport
      backing={backing}
    />
  );
}

const sentOf = <T extends SynthMessage['type']>(type: T) =>
  sent.filter((m): m is Extract<SynthMessage, { type: T }> => m.type === type);
const lastOf = <T extends SynthMessage['type']>(type: T) => sentOf(type).at(-1);
const button = (name: string) => screen.getByRole('button', { name });
const play = async () => {
  await act(async () => {
    fireEvent.click(button('Play'));
  });
};
const pickDrums = (option: string | RegExp) => {
  fireEvent.click(screen.getByRole('combobox', { name: 'Drums' }));
  fireEvent.click(screen.getByRole('option', { name: option }));
};

beforeEach(() => {
  sent = [];
  window.localStorage.clear();
});

describe('count-in', () => {
  it('counts in a bar when Play starts the pattern, with the matched drums and no metronome to begin with', async () => {
    render(<Harness />);
    await play();
    const start = lastOf('pattern');
    expect(start?.countIn).toBe(COUNT_IN_BEATS);
    expect(start?.backing?.click).toBe(false);
    expect(start?.backing?.drums).not.toBeNull();
  });

  it('plays straight away with Count-in off, and keeps that choice in this browser', async () => {
    const first = render(<Harness />);
    fireEvent.click(button('Count-in'));
    first.unmount();
    render(<Harness />);
    await play();
    expect(lastOf('pattern')?.countIn).toBeUndefined();
    expect(window.localStorage.getItem('kys.backing')).toContain('"countIn":false');
  });

  it('does not count in when asked not to (a lesson’s Replay)', async () => {
    render(<Harness />);
    await act(async () => {
      await state.play({ countIn: false });
    });
    expect(lastOf('pattern')?.countIn).toBeUndefined();
  });

  it('starts a pattern opened while one plays from its first step, counted in, as a new run', async () => {
    render(<Harness />);
    await play();
    const run = lastOf('pattern')?.run ?? 0;
    act(() => {
      state.load(
        { ...importPhrase({ bpm: 120, loop: true, steps: [[0, 36, 1]] }) },
        { id: null, name: 'Other', libraryId: 'lib-1', inspiredBy: 'House' }
      );
    });
    const restart = lastOf('pattern');
    expect(restart).toMatchObject({ run: run + 1, countIn: COUNT_IN_BEATS });
    expect(restart).not.toHaveProperty('index');
    expect(restart).not.toHaveProperty('beat');
    expect(restart?.loop.notes).toEqual([[0, 36, 1]]);
  });

  it('does not count in the sound’s default pattern, nor one the tutor writes, landing while it plays', async () => {
    render(<Harness />);
    await play();
    const quiet = { ...importPhrase({ bpm: 120, loop: true, steps: [[0, 36, 1]] }) };
    act(() => {
      state.load(quiet, { id: null, name: 'Default', libraryId: 'lib-1' }, { quiet: true });
    });
    expect(lastOf('pattern')?.loop.notes).toEqual([[0, 36, 1]]);
    expect(lastOf('pattern')?.countIn).toBeUndefined();
    act(() => {
      state.load(importPhrase(RIFF), { id: null, name: 'Tutor' }, { countIn: false });
    });
    expect(lastOf('pattern')?.loop.notes).toEqual([[0, 48, 0.25]]);
    expect(lastOf('pattern')?.countIn).toBeUndefined();
  });

  it('does not count in for another sound’s riff arriving while it plays', async () => {
    const { rerender } = render(<Harness />);
    await play();
    rerender(<Harness riff={{ bpm: 90, loop: true, steps: [[0, 40, 1]] }} />);
    const restart = lastOf('pattern');
    expect(restart?.loop.notes).toEqual([[0, 40, 1]]);
    expect(restart?.countIn).toBeUndefined();
  });
});

describe('metronome', () => {
  it('is off to begin with, and turned on while it plays is sent at once', async () => {
    render(<Harness />);
    pickDrums('Off');
    expect(button('Metronome').getAttribute('aria-pressed')).toBe('false');
    await play();
    fireEvent.click(button('Metronome'));
    expect(lastOf('patternBacking')).toEqual({
      type: 'patternBacking',
      backing: { click: true, drums: null },
    });
  });

  it('goes with the next start, and sends nothing while stopped', async () => {
    render(<Harness />);
    pickDrums('Off');
    fireEvent.click(button('Metronome'));
    expect(sentOf('patternBacking')).toEqual([]);
    await play();
    expect(lastOf('pattern')?.backing).toEqual({ click: true, drums: null });
  });
});

describe('drums', () => {
  it('are on Match to begin with; a beat chosen while it plays is sent, swung as the pattern is', async () => {
    render(<Harness />);
    await play();
    expect(screen.getByRole('combobox', { name: 'Drums' }).textContent).toMatch(/^.*Match: /);
    pickDrums('Funk');
    const drums = lastOf('patternBacking')?.backing.drums;
    expect(drums?.swing).toBe(state.pattern.swing);
    const kick = DRUM_VOICES.indexOf('kick');
    expect(drums?.hits.filter(([, v]) => v === kick).map(([s]) => s)).toEqual([0, 3, 11, 14]);
  });

  it('matches the beat to what the pattern was inspired by, and follows another pattern opened', async () => {
    render(<Harness />);
    act(() => {
      state.load(importPhrase(RIFF), {
        id: null,
        name: 'Deep one',
        libraryId: 'lib-1',
        inspiredBy: 'Deep house',
      });
    });
    pickDrums(/^Match: Four on the floor/);
    await play();
    const kick = DRUM_VOICES.indexOf('kick');
    expect(
      lastOf('pattern')
        ?.backing?.drums?.hits.filter(([, v]) => v === kick)
        .map(([s]) => s)
    ).toEqual([0, 4, 8, 12]);
    act(() => {
      state.load(importPhrase(RIFF), {
        id: null,
        name: 'Rubber',
        libraryId: 'lib-2',
        inspiredBy: 'Dub',
      });
    });
    expect(screen.getByRole('combobox', { name: 'Drums' }).textContent).toContain(
      'Match: One drop'
    );
  });

  it('puts the drums on Match and the Count-in on when a patch is chosen, from Off too, leaving the Metronome', async () => {
    render(<Harness />);
    pickDrums('Funk');
    act(() => backingNow.newPatch());
    expect(screen.getByRole('combobox', { name: 'Drums' }).textContent).toMatch(/^.*Match: /);
    pickDrums('Off');
    fireEvent.click(button('Count-in'));
    fireEvent.click(button('Metronome'));
    act(() => backingNow.newPatch());
    expect(screen.getByRole('combobox', { name: 'Drums' }).textContent).toMatch(/^.*Match: /);
    expect(button('Metronome').getAttribute('aria-pressed')).toBe('true');
    await play();
    expect(lastOf('pattern')?.countIn).toBe(COUNT_IN_BEATS);
  });

  it('turns the drums off and the Count-in on for a patch that wants no drums, the Default Saw (t-295)', () => {
    render(<Harness />);
    pickDrums('Funk');
    fireEvent.click(button('Count-in'));
    act(() => backingNow.newPatch('off'));
    expect(screen.getByRole('combobox', { name: 'Drums' }).textContent).toContain('Off');
    expect(button('Count-in').getAttribute('aria-pressed')).toBe('true');
  });

  it('keeps Drums and Count-in off through a reload, which is not a patch chosen', async () => {
    const first = render(<Harness />);
    pickDrums('Off');
    fireEvent.click(button('Count-in'));
    first.unmount();
    render(<Harness />);
    expect(screen.getByRole('combobox', { name: 'Drums' }).textContent).toContain('Off');
    await play();
    expect(lastOf('pattern')?.countIn).toBeUndefined();
  });

  it('keeps a beat chosen by name through a reload', () => {
    const first = render(<Harness />);
    pickDrums('Funk');
    first.unmount();
    render(<Harness />);
    expect(screen.getByRole('combobox', { name: 'Drums' }).textContent).toContain('Funk');
  });

  it('keeps a beat chosen by name across a re-render', () => {
    const { rerender } = render(<Harness />);
    pickDrums('Funk');
    rerender(<Harness />);
    expect(screen.getByRole('combobox', { name: 'Drums' }).textContent).toContain('Funk');
  });

  it('plays no beat for a style that has none, and says so', () => {
    render(<Harness />);
    act(() => {
      state.load(importPhrase(RIFF), {
        id: null,
        name: 'Haze',
        libraryId: 'lib-3',
        inspiredBy: 'Ambient',
      });
    });
    pickDrums('Match: none suits it');
    expect(screen.getByRole('combobox', { name: 'Drums' }).textContent).toContain(
      'Match: none suits it'
    );
  });
});

describe('what the tutor sets and keeps (f-tutor-guide t-441)', () => {
  const OTHER: Phrase = { bpm: 90, loop: true, steps: [[0, 60, 0.5]] };
  const addNote = () => act(() => void state.edit((p) => ({ ...p, transpose: p.transpose + 1 })));

  it('puts back only what is still as it was set', () => {
    render(<Harness />);
    act(() => backingNow.setDrums('off'));
    const was = { drums: backingNow.drums, metronome: backingNow.metronome };
    let back = () => {};
    act(() => void (back = backingNow.change({ drums: 'electro', metronome: !was.metronome })));
    expect(backingNow.drums).toBe('electro');
    act(() => backingNow.setDrums('auto'));
    act(() => back());
    expect(backingNow.drums).toBe('auto');
    expect(backingNow.metronome).toBe(was.metronome);
  });

  it('puts a kept pattern back with its Undo steps, and does not import its riff over it', () => {
    const { rerender } = render(<Harness />);
    addNote();
    const mine = state.pattern;
    const kept = state.keep();
    rerender(<Harness riff={OTHER} />);
    expect(state.pattern.bpm).toBe(90);
    let ok = false;
    act(() => void (ok = state.putBack(kept)));
    rerender(<Harness />);
    expect(ok).toBe(true);
    expect(state.pattern).toEqual(mine);
    act(() => state.undo());
    expect(state.pattern.transpose).toBe(mine.transpose - 1);
  });

  it('leaves a pattern the user has changed since, and takes one whose change was undone', () => {
    const { rerender } = render(<Harness />);
    addNote();
    const kept = state.keep();
    rerender(<Harness riff={OTHER} />);
    addNote();
    const theirs = state.pattern;
    let ok = true;
    act(() => void (ok = state.putBack(kept)));
    expect(ok).toBe(false);
    expect(state.pattern).toBe(theirs);
    act(() => state.undo());
    act(() => void (ok = state.putBack(kept)));
    expect(ok).toBe(true);
    expect(state.pattern).toEqual(kept.p);
  });
});

describe('putting the backing back (t-442)', () => {
  it('puts back each of the three still as it was left, and keeps one changed since', () => {
    const before = { metronome: false, countIn: false, drums: 'off' } as const;
    const left = { metronome: false, countIn: true, drums: 'electro' } as const;
    expect(backTo(left, before, left)).toEqual(before);
    expect(backTo({ ...left, metronome: true, drums: 'auto' }, before, left)).toEqual({
      metronome: true,
      countIn: false,
      drums: 'auto',
    });
    // Only what was set is put back.
    expect(backTo(left, before, { drums: 'electro' })).toEqual({ ...left, drums: 'off' });
  });
});
