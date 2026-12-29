/**
 * The D MINI's library (`f-library-blueprint` t-510): what a patch carried over from the Model D keeps and may not say, and
 * the lessons whose words promise an interval or a note length, held to what the panel gives the engine.
 */
import { describe, expect, it } from 'vitest';
import type { EngineParams } from '@/lib/app/synths/contract';
import dMini from '@/lib/app/synths/defs/d-mini';
import { presetState } from '@/lib/app/synths/lib/patch';
import { carry, FROM_MODEL_D } from '@/scripts/app/sounds/d-mini/carried';
import { SONGS } from '@/scripts/app/sounds/d-mini/songs';
import { SOUNDS } from '@/scripts/app/sounds/d-mini/sounds';
import { writeSounds } from '@/scripts/app/sounds/lesson-writer';
import { SOUNDS as MODEL_D } from '@/scripts/app/sounds/model-d/sounds';
import { buildRiffSong } from '@/scripts/app/sounds/riff-songs';

const written = new Map(writeSounds(dMini, SOUNDS).map((s) => [s.id, s]));
const engineOf = (id: string): EngineParams => {
  const sound = written.get(id)!;
  const { values } = presetState(dMini, sound, sound.steps.length - 1);
  return dMini.toEngine(values, { wheel: 0, patched: {} });
};

describe('the patches carried from the Model D', () => {
  it('keep its name, credit, tempo and riff', () => {
    expect(FROM_MODEL_D.length).toBeGreaterThan(0);
    for (const s of FROM_MODEL_D) {
      const { name, artist, bpm, riff } = MODEL_D.find((m) => m.id === s.id)!;
      expect(s, s.id).toMatchObject({ name, artist, bpm, riff });
    }
  });

  it('name nothing the D MINI lacks', () => {
    for (const s of FROM_MODEL_D)
      expect(JSON.stringify(s), s.id).not.toMatch(
        /OSC(\.|ILLATOR)? ?[123]\b|GLIDE|FILTER DECAY|LOUD|MOD MIX|FILTER MODE|KEYBOARD CONTROL|Behringer/
      );
  });

  it('refuse one the Model D does not have', () => {
    expect(() => carry({ nothing: { how: '', steps: [], context: {}, tweaks: [] } }, [])).toThrow(
      'not in the Model D'
    );
  });
});

describe('the lessons that count on the LFO', () => {
  it('put Two for One’s notes an octave apart, both inside an eighth note', () => {
    const { lfo, routes } = engineOf('dmini-two-for-one');
    const depth = routes.find((r) => r.src === 'lfo' && r.dst === 'pitchAll')!.amt;
    expect(2 * depth).toBeCloseTo(12, 1);
    const eighth = 60 / written.get('dmini-two-for-one')!.phrase.bpm / 2;
    expect(1 / lfo.rate / eighth).toBeCloseTo(1, 1);
    expect(lfo.keySync).toBe(true);
  });

  it('throw Loaded Dice on every sixteenth note', () => {
    const { lfo } = engineOf('dmini-loaded-dice');
    const sixteenth = 60 / written.get('dmini-loaded-dice')!.phrase.bpm / 4;
    expect(1 / lfo.rate / sixteenth).toBeCloseTo(1, 1);
    expect(lfo.keySync).toBe(true);
  });
});

describe('a song in POLY', () => {
  it('holds its low note under the tune, and takes neither for a slide', () => {
    const song = SONGS.find((s) => s.sound === 'dmini-anchor-and-kite')!;
    const { parts } = buildRiffSong(dMini, written.get(song.sound)!, song);
    for (const { steps } of parts) {
      expect(steps.some((s) => s.slide)).toBe(false);
      expect(Math.max(...steps[0].notes.map((n) => n.gate))).toBeGreaterThan(6);
    }
  });
});
