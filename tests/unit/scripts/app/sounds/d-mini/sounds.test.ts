/**
 * The D MINI's library (`f-library-blueprint` t-510): what a patch carried over from the Model D keeps and may not say, and
 * the lessons whose words promise an interval or a note length, held to what the panel gives the engine.
 */
import { describe, expect, it } from 'vitest';
import type { EngineParams } from '@/lib/app/synths/contract';
import dMini from '@/lib/app/synths/defs/d-mini';
import { presetState } from '@/lib/app/synths/lib/patch';
import { BRIEF } from '@/scripts/app/sounds/d-mini/brief';
import { carry, FROM_MODEL_D } from '@/scripts/app/sounds/d-mini/carried';
import { SONGS } from '@/scripts/app/sounds/d-mini/songs';
import { SOUNDS } from '@/scripts/app/sounds/d-mini/sounds';
import { writeSounds } from '@/scripts/app/sounds/lesson-writer';
import { SOUNDS as MODEL_D } from '@/scripts/app/sounds/model-d/sounds';
import { buildRiffSong } from '@/scripts/app/sounds/riff-songs';
import { score } from '@/scripts/app/sounds/scorecard';

const written = new Map(writeSounds(dMini, SOUNDS).map((s) => [s.id, s]));
const engineOf = (id: string): EngineParams => {
  const sound = written.get(id)!;
  const { values } = presetState(dMini, sound, sound.steps.length - 1);
  return dMini.toEngine(values, { wheel: 0, patched: {} });
};

describe('the patches carried from the Model D', () => {
  /** The name it has in place of the Model D's, which counts the oscillators. */
  const RENAMED = ['bouncy-two-osc-bass'];
  /** A riff of its own: the line the record plays, or one POLY can hold. */
  const NEW_RIFF = ['nightcall-bass', 'tanpura-drone'];
  const OCTAVE_DOWN = ['muted-house-bass', 'tycho-awake-pluck'];

  it('keep its name, credit, tempo and riff', () => {
    expect(FROM_MODEL_D.length).toBeGreaterThan(0);
    for (const s of FROM_MODEL_D) {
      const { name, artist, bpm, riff } = MODEL_D.find((m) => m.id === s.id)!;
      expect(s, s.id).toMatchObject({ artist, bpm });
      expect(s.name === name, s.id).toBe(!RENAMED.includes(s.id));
      if (NEW_RIFF.includes(s.id)) continue;
      const by = OCTAVE_DOWN.includes(s.id) ? 12 : 0;
      const back = s.riff?.map(([at, note, ...rest]) => [at, note + by, ...rest]);
      expect(back, s.id).toEqual(riff);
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
    const depth = routes?.find((r) => r.src === 'lfo' && r.dst === 'pitchAll')?.amt ?? 0;
    expect(2 * depth).toBeCloseTo(12, 1);
    const eighth = 60 / written.get('dmini-two-for-one')!.phrase.bpm / 2;
    expect(1 / lfo.rate / eighth).toBeCloseTo(1, 1);
    expect(lfo.keySync).toBe(true);
  });

  it.each([
    // [sound, the tempo it plays at, beats to a cycle]
    ['chopped-drive-bass', 122, 1 / 4],
    ['berlin-lfo-pulse', 120, 1 / 4],
    ['dmini-every-note-yawns', 90, 1],
    ['dmini-wobble-on-cue', 140, 1 / 2],
    ['dmini-somebody-at-the-door', 120, 2],
    ['dmini-slow-lungs', 60, 2],
  ])('start %s’s LFO with the key, in time at %i bpm', (id, bpm, beats) => {
    const { lfo } = engineOf(id);
    expect((lfo.rate * 60 * beats) / bpm).toBeCloseTo(1, 1);
    expect(lfo.keySync).toBe(true);
  });

  it('ring Somebody at the Door a major third apart', () => {
    const { routes } = engineOf('dmini-somebody-at-the-door');
    const depth = routes?.find((r) => r.src === 'lfo' && r.dst === 'pitchAll')?.amt ?? 0;
    expect(2 * depth).toBeCloseTo(4, 1);
  });

  it('leave the vibrato and the trill to the mod wheel', () => {
    for (const id of ['dmini-held-breath', 'dmini-finger-trills'])
      expect(
        (engineOf(id).routes ?? []).filter((r) => r.src === 'lfo'),
        id
      ).toEqual([]);
  });

  it('throw Loaded Dice on every sixteenth note', () => {
    const { lfo } = engineOf('dmini-loaded-dice');
    const sixteenth = 60 / written.get('dmini-loaded-dice')!.phrase.bpm / 4;
    expect(1 / lfo.rate / sixteenth).toBeCloseTo(1, 1);
    expect(lfo.keySync).toBe(true);
  });
});

describe('a song on the mod wheel', () => {
  it('trills only the notes held for a beat or more', () => {
    const song = SONGS.find((s) => s.sound === 'dmini-finger-trills')!;
    const { parts } = buildRiffSong(dMini, written.get(song.sound)!, song);
    for (const { steps } of parts) {
      let gate = 0;
      steps.forEach((step, i) => {
        gate = step.notes[0]?.gate ?? gate;
        if (Number(step.mod?.['@wheel'] ?? 0) > 0) expect(gate, `step ${i + 1}`).toBeGreaterThan(4);
      });
    }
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

describe('the library against its brief', () => {
  const library = [...written.values()].map((sound) => {
    const song = SONGS.find((s) => s.sound === sound.id);
    return {
      sound,
      values: presetState(dMini, sound, sound.steps.length - 1).values,
      cables: 0,
      pattern: song ? buildRiffSong(dMini, sound, song) : null,
      ownFx: [],
      arpeggiating: false,
    };
  });

  it('is the size the owner asked for', () => {
    expect(BRIEF.size).toBe(100);
    expect(library).toHaveLength(100);
  });

  it('uses every ability in three patches or more, one of them a song', () => {
    expect(score(library, BRIEF).abilities.filter((a) => a.short)).toEqual([]);
  });

  it('counts an ability only where the panel is set to it', () => {
    const uses = (id: string) =>
      BRIEF.abilities
        .filter((a) => a.used(library.find((p) => p.sound.id === id)!))
        .map((a) => a.name);
    expect(uses('plain-pulse-lead')).toEqual([]);
    expect(uses('dmini-round-for-three')).toContain('Three notes at once');
    // RAND is lit, and heard: the pitch and the filter both take it.
    expect(uses('dmini-robot-gossip')).toContain('Random steps');
    // Its depth is 0 on the panel, and the mod wheel plays it.
    expect(uses('dmini-finger-trills')).toContain('An LFO each key restarts');
  });
});
