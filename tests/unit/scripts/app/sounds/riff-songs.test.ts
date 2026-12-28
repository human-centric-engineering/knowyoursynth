/**
 * Songs built on a sound's own riff (`riff-songs.ts`, `f-library-blueprint` t-486): part A keeps the riff's notes, its
 * slides are marked as slides, and a lane is only on a control the lesson suggests turning.
 */
import { describe, expect, it } from 'vitest';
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
