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
