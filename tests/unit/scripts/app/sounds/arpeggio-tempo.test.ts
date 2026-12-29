/**
 * An arpeggio has its own clock on these synths, so nothing holds it to the drums but the RATE the patch was written
 * with. "Glassy Arpeggio" ran at 3.7 notes a beat over a sequence of its own (t-487).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Pattern } from '@/lib/app/sequencer/pattern';
import { getSynthDef } from '@/lib/app/synths/defs';
import { writeSounds } from '@/scripts/app/sounds/lesson-writer';
import { SOUNDS as JUPITER_8 } from '@/scripts/app/sounds/jupiter-8/sounds';
import { SOUNDS as POLY_D } from '@/scripts/app/sounds/poly-d/sounds';

const DATA = 'prisma/seeds/app-knowyoursynth/data';
const read = <T>(path: string) => JSON.parse(readFileSync(`${DATA}/${path}`, 'utf8')) as T;

const patterns = new Map(
  readdirSync(`${DATA}/patterns`)
    .filter((f) => f.endsWith('.json'))
    .flatMap(
      (f) => read<{ patterns: { key: string; pattern: Pattern }[] }>(`patterns/${f}`).patterns
    )
    .map((p) => [p.key, p.pattern])
);
const defaults = new Map(
  read<{ defaults: { sound: string; pattern: string }[] }>('pattern-defaults.json').defaults.map(
    (d) => [d.sound, d.pattern]
  )
);

describe.each([
  ['jupiter-8', JUPITER_8],
  ['poly-d', POLY_D],
])('the %s’s arpeggios', (id, sounds) => {
  const def = getSynthDef(id)!;
  const playing = writeSounds(def, sounds).flatMap((sound) => {
    const values = Object.assign({}, def.init, ...sound.steps.map((s) => s.set ?? {}));
    const { arp } = def.toEngine(values, { wheel: 0, patched: {} });
    const pattern = patterns.get(defaults.get(`${id}/${sound.id}`) ?? '');
    return arp?.on ? [{ id: sound.id, sixteenths: arp.bpm, pattern, riff: sound.phrase }] : [];
  });

  it('keep time with the pattern each opens with', () => {
    expect(playing.length).toBeGreaterThan(15);
    for (const { id, sixteenths, pattern, riff } of playing) {
      const perBeat = (sixteenths * 4) / (pattern?.bpm ?? riff.bpm);
      expect(Math.abs(perBeat / Math.round(perBeat) - 1), `${id}: ${perBeat} a beat`).toBeLessThan(
        0.012
      );
    }
  });

  it('are given chords to play, never a sequence of single notes', () => {
    for (const { id, pattern } of playing)
      if (pattern)
        expect(
          Math.max(...pattern.parts.flatMap((p) => p.steps.map((s) => s.notes.length))),
          id
        ).toBeGreaterThan(1);
  });
});
