/**
 * Songs built on a sound's own riff (`riff-songs.ts`, `f-library-blueprint` t-486): part A keeps the riff's notes, its
 * slides are marked as slides, and a lane is only on a control the lesson suggests turning.
 */
import { describe, expect, it } from 'vitest';
import { compileLoop, seededRng } from '@/lib/app/sequencer/compile';
import { getSynthDef } from '@/lib/app/synths/defs';
import { wave } from '@/scripts/app/sounds/lane-kit';
import { writeSounds } from '@/scripts/app/sounds/lesson-writer';
import {
  beatLine,
  heldThrough,
  beatRiff,
  buildRiffSong,
  riffLine,
  slidesMarked,
  type RiffSong,
} from '@/scripts/app/sounds/riff-songs';
import { SONGS } from '@/scripts/app/sounds/tb-303/songs';
import { SOUNDS } from '@/scripts/app/sounds/tb-303/sounds';

const def = getSynthDef('tb-303')!;
const soundOf = (id: string) =>
  writeSounds(
    def,
    SOUNDS.filter((s) => s.id === id)
  )[0];
const song = (id: string): RiffSong => SONGS.find((s) => s.sound === id)!;

describe('buildRiffSong', () => {
  it('keeps the riff as part A, pitch for pitch and in time', () => {
    const sound = soundOf('tb-lost-control');
    const { parts, stepSize } = buildRiffSong(def, sound, song('tb-lost-control'));
    expect(stepSize).toBe('1/16');
    const played = parts[0].steps.flatMap((s, i) => s.notes.map((n) => [i / 4, n.note]));
    expect(played).toEqual(sound.phrase.steps.map(([at, note]) => [at, note]));
  });

  it('cuts part B’s plain notes to the riff’s own length, and leaves a held one', () => {
    const { parts } = buildRiffSong(def, soundOf('tb-dub-drift'), song('tb-dub-drift'));
    const gates = parts[1].steps.flatMap((s) => (s.slide ? [] : s.notes.map((n) => n.gate)));
    expect(gates).toContain(2);
  });

  it('plays a held slide past the start of the note it slides to, in both parts', () => {
    const pattern = buildRiffSong(def, soundOf('tb-one-breath'), song('tb-one-breath'));
    for (const loop of [0, 3]) {
      const { notes } = compileLoop(pattern, { loop, rng: seededRng(1) });
      // the first phrase: four notes of two steps, slid together
      for (const k of [0, 1, 2])
        expect(notes[k][0] + notes[k][2], `loop ${loop} note ${k}`).toBeGreaterThan(
          notes[k + 1][0]
        );
    }
  });

  it('plays part B as softly as the riff', () => {
    const sound = soundOf('tb-snowfall');
    const { parts } = buildRiffSong(def, sound, song('tb-snowfall'));
    const riff = new Set(sound.phrase.steps.map((n) => n[3]));
    const heard = parts[1].steps.flatMap((s) => s.notes.map((n) => n.velocity));
    expect(heard.length).toBeGreaterThan(0);
    for (const v of heard) expect(riff).toContain(v);
    expect(Math.max(...heard.map((v) => v ?? 1))).toBeLessThan(0.8);
  });

  it('rides the lane over both parts', () => {
    const { lanes, parts } = buildRiffSong(
      def,
      soundOf('tb-lost-control'),
      song('tb-lost-control')
    );
    expect(lanes).toEqual(['filter.cutoff']);
    expect(parts.every((p) => p.steps.every((s) => s.mod?.['filter.cutoff'] !== undefined))).toBe(
      true
    );
  });

  it('refuses a lane on a control the lesson never suggests turning', () => {
    const lane: RiffSong['lanes'] = { 'osc.tuning': [wave(0, 1, 32), wave(0, 1, 32)] };
    expect(() =>
      buildRiffSong(def, soundOf('tb-lost-control'), { ...song('tb-lost-control'), lanes: lane })
    ).toThrow('none of its tweaks');
  });
});

describe('slidesMarked', () => {
  const step = (gate?: number) => ({ on: true, notes: gate ? [{ note: 36, gate }] : [] });

  it('marks a note that runs into the next, and only that one', () => {
    const marked = slidesMarked([step(2.1), step(), step(0.5), step(1), step(1)]);
    expect(marked.map((s) => !!s.slide)).toEqual([true, false, false, false, false]);
    expect(marked[0].notes[0].gate).toBe(2);
  });
});

describe('riffLine', () => {
  it('writes accents, held notes, rests, and a slide that runs into the next note', () => {
    expect(riffLine('C2 E2! . .', 'G2:3 . . .', 'C2^ D2 . .')).toEqual([
      [0, 36, 0.1375, 0.8],
      [0.25, 40, 0.1375, 1],
      [1, 43, 0.75, 0.8],
      [2, 36, 0.28, 0.8],
      [2.25, 38, 0.1375, 0.8],
    ]);
  });
});

describe('chords by the beat', () => {
  const jupiter = getSynthDef('jupiter-8')!;
  const riff = (...lines: string[]) => ({
    ...soundOf('tb-lost-control'),
    steps: [{ title: 'Init', module: 'osc' as const, why: '', set: {}, listen: '' }],
    id: 'test',
    phrase: { bpm: 100, loop: true, steps: beatRiff(...lines) },
  });
  const spec = (part: Partial<RiffSong>): RiffSong => ({
    sound: 'test',
    name: 'Test',
    role: 'chord_changes',
    genre: 'Test',
    chain: [0, 1],
    notes: 'A test.',
    ...part,
  });
  const partB = (sound: ReturnType<typeof riff>, part: Partial<RiffSong>) =>
    buildRiffSong(jupiter, sound, spec(part)).parts[1].steps.flatMap((s, i) =>
      s.notes.map((n) => [i / 4, n.note, Math.round((n.gate / 4) * 100) / 100])
    );

  it('reads chords, rests and a length of its own', () => {
    expect(beatLine('C4+E4*1.5 -*0.5 | G4*2~0.3')).toEqual([
      { at: 0, beats: 1.5, notes: [60, 64] },
      { at: 2, beats: 2, notes: [67], held: 0.3 },
    ]);
    expect(() => beatLine('C4')).toThrow('not a chord');
  });

  it('holds part B through where the riff is legato', () => {
    expect(partB(riff('C4+E4*4'), { chords: ['F4+A4*2 G4*2'] })).toEqual([
      [0, 65, 1.9],
      [0, 69, 1.9],
      [2, 67, 1.9],
    ]);
  });

  it('lets part B ring over itself where the riff does', () => {
    const bells = riff('C5*1~1.8 D5*1~1.8 E5*1~1.8 F5*1~1');
    expect(partB(bells, { chords: ['G5*1 A5*1 B5*2'] })).toEqual([
      [0, 79, 1.8],
      [1, 81, 1.8],
      [2, 83, 1.9],
    ]);
  });

  it('keeps part B as short as a riff of stabs', () => {
    const stabs = riff('C4*1~0.25 C4*1~0.25 C4*1~0.25 C4*1~0.25');
    expect(partB(stabs, { chords: ['F4*2 G4*2'] })).toEqual([
      [0, 65, 0.25],
      [2, 67, 0.25],
    ]);
  });

  it('lets a riff’s notes ring over the next, in either hand', () => {
    const partA = (...lines: string[]) =>
      buildRiffSong(jupiter, riff(...lines), spec({ chords: ['C4*4'] })).parts[0].steps.flatMap(
        (s) => s.notes.map((n) => [n.note, Math.round((n.gate / 4) * 10) / 10, !!s.slide])
      );
    expect(partA('C5*2~2.8 E5*2~2')).toEqual([
      [72, 2.8, false],
      [76, 2, false],
    ]);
    expect(partA('C3*4~3', '-*1 E4+G4*3~3')).toEqual([
      [48, 3, false],
      [64, 3, false],
      [67, 3, false],
    ]);
  });

  it('leaves one hand’s held note alone on a mono patch whose keyboard is split', () => {
    const jupiter6 = getSynthDef('jupiter-6')!;
    const partA = (set: Record<string, string | boolean>) => {
      const hands = riff('C3*4~3.9', '-*1 E4*3~2.9');
      const sound = { ...hands, steps: [{ ...hands.steps[0], set }] };
      return buildRiffSong(jupiter6, sound, spec({ chords: ['C4*4'] })).parts[0].steps.flatMap(
        (s) => s.notes.map((n) => [n.note, Math.round((n.gate / 4) * 10) / 10, !!s.slide])
      );
    };
    // one voice: the high note takes it over, so the low one slides into it
    expect(partA({ 'voice.solo': true })).toEqual([
      [48, 1, true],
      [64, 2.9, false],
    ]);
    // a voice for each hand: both sound
    expect(partA({ 'voice.solo': true, 'kbd.keyMode': 'split2' })).toEqual([
      [48, 3.9, false],
      [64, 2.9, false],
    ]);
  });

  describe('on a solo patch split at C4', () => {
    const jupiter6 = getSynthDef('jupiter-6')!;
    const build = (set: Record<string, string | boolean>, ...lines: string[]) => {
      const hands = riff(...lines);
      const sound = { ...hands, steps: [{ ...hands.steps[0], set }] };
      return buildRiffSong(jupiter6, sound, spec({ chords: ['C4*4'] }));
    };
    const heard = (pattern: ReturnType<typeof build>) =>
      pattern.parts[0].steps.flatMap((s) =>
        s.notes.map((n) => [n.note, Math.round((n.gate / 4) * 10) / 10, !!s.slide])
      );
    const solo = (...lines: string[]) =>
      build({ 'voice.solo': true, 'kbd.keyMode': 'split2' }, ...lines);

    it('slides a note held into the next in the same half', () => {
      expect(heard(solo('C3*1~1.3 D3*3~2.9'))).toEqual([
        [48, 1, true],
        [50, 2.9, false],
      ]);
      expect(heard(solo('E4*1~1.3 F4*3~2.9'))).toEqual([
        [64, 1, true],
        [65, 2.9, false],
      ]);
    });

    it('keeps both notes whole where one is held across the split, either way', () => {
      expect(heard(solo('C3*4~3.9', '-*1 E4*3~2.9'))).toEqual([
        [48, 3.9, false],
        [64, 2.9, false],
      ]);
      expect(heard(solo('E4*4~3.9', '-*1 C3*3~2.9'))).toEqual([
        [64, 3.9, false],
        [48, 2.9, false],
      ]);
    });

    it('counts the split key itself in the upper half', () => {
      expect(heard(solo('B3*1~1.3 C4*3~2.9'))).toEqual([
        [59, 1.3, false],
        [60, 2.9, false],
      ]);
      expect(heard(solo('C4*1~1.3 D4*3~2.9'))).toEqual([
        [60, 1, true],
        [62, 2.9, false],
      ]);
    });

    it('holds a note under the other half’s slides', () => {
      expect(heard(solo('C3*4~3.9', '-*1 E4*1~1.3 F4*1~1.3 G4*1~0.9'))).toEqual([
        [48, 3.9, false],
        [64, 1, true],
        [65, 1, true],
        [67, 0.9, false],
      ]);
    });

    it('slides past the other half’s notes to the next in its own', () => {
      const pattern = solo('C3*2~2.3 D3*2~1.9', '-*0.25 E4*0.5~0.4 G4*3.25~0.5');
      expect(heard(pattern)).toEqual([
        [48, 2, true],
        [64, 0.4, false],
        [67, 0.5, false],
        [50, 1.9, false],
      ]);
      const { notes } = compileLoop(pattern, { loop: 0, rng: seededRng(1) });
      const [low, , , next] = notes;
      expect(next[1]).toBe(50);
      expect(low[0] + low[2]).toBeGreaterThan(next[0]);
    });

    it('leaves a step both hands start on as written, as its mark would hold them both', () => {
      expect(heard(solo('C3*1~1.3 D3*3~2.9', 'E4*4~0.1'))).toEqual([
        [48, 1.3, false],
        [64, 0.1, false],
        [50, 2.9, false],
      ]);
    });

    it('marks no slide where the split patch is not solo', () => {
      expect(heard(build({ 'kbd.keyMode': 'split2' }, 'C3*1~1.3 D3*3~2.9'))).toEqual([
        [48, 1.3, false],
        [50, 2.9, false],
      ]);
    });
  });

  it('plays the riff’s rhythm on other chords', () => {
    const stabs = riff('C4+E4*1.5~0.25 C4+E4*2.5~2.4');
    expect(partB(stabs, { rhythm: 'F4+A4*1 G4+B4*3' })).toEqual([
      [0, 65, 0.25],
      [0, 69, 0.25],
      [1.5, 67, 2.4],
      [1.5, 71, 2.4],
    ]);
  });

  it('refuses a chord that falls between the riff’s notes, where it would not be heard', () => {
    const stabs = riff('C4+E4*2 C4+E4*2');
    expect(() => partB(stabs, { rhythm: 'F4+A4*1 G4+B4*1 F4+A4*2' })).toThrow('at beat 1');
  });

  it('refuses a part B that is longer or shorter than the riff', () => {
    for (const part of [{ chords: ['F4*3'] }, { rhythm: 'F4*5' }])
      expect(() => partB(riff('C4*4'), part)).toThrow('beats in a part of 4');
  });
});

describe('heldThrough', () => {
  it('holds each note for as long as it is written, less the gap before the next', () => {
    expect(heldThrough('D#4*2 C4*0.25 A3+C4*1')).toBe('D#4*2~1.9 C4*0.25~0.15 A3+C4*1~0.9');
  });

  it('leaves a rest, and a note whose length is given', () => {
    expect(heldThrough('-*0.5 G4*2~0.3 -*1')).toBe('-*0.5 G4*2~0.3 -*1');
  });
});
