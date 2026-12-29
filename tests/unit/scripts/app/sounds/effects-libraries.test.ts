/**
 * Every synth's effects file (`scripts/app/sounds/<id>/effects.ts`, `f-library-blueprint` t-486): each patch voiced or
 * left dry on purpose, a dry one with a dry pattern, and each echo in time with what the patch plays. A synth joins by
 * having the file. The Model D's own test also covers its leads and the writers.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { PatternFxSchema, type PatternFx } from '@/lib/app/sequencer/pattern';
import { ECHO_BEATS, echoMs } from '@/scripts/app/sounds/effects-kit';

const DATA = join(process.cwd(), 'prisma/seeds/app-knowyoursynth/data');
const SPECS = join(process.cwd(), 'scripts/app/sounds');
const read = (path: string): unknown => JSON.parse(readFileSync(join(DATA, path), 'utf8'));

const Defaults = z.object({
  defaults: z.array(z.object({ sound: z.string(), pattern: z.string() })),
});
const Batch = z.object({
  patterns: z.array(
    z.object({
      key: z.string(),
      pattern: z.object({ bpm: z.number(), fx: z.unknown().optional() }),
    })
  ),
});
const Library = z.object({
  sounds: z.array(
    z.object({
      id: z.string(),
      phrase: z.object({ bpm: z.number() }),
      fx: PatternFxSchema.optional(),
    })
  ),
});

const defaults = new Map(
  Defaults.parse(read('pattern-defaults.json')).defaults.map((d) => [d.sound, d.pattern])
);
const patterns = new Map(
  readdirSync(join(DATA, 'patterns')).flatMap((f) =>
    Batch.parse(read(`patterns/${f}`)).patterns.map((p) => [p.key, p.pattern] as const)
  )
);
/** Libraries still being voiced, with the task that finishes each: a missing patch is allowed until none is missing. */
const IN_PROGRESS: Record<string, string> = { 'poly-d': 't-507' };
const synths = readdirSync(SPECS).filter((d) => existsSync(join(SPECS, d, 'effects.ts')));

describe('the effects files', () => {
  it('are found', () => {
    expect(synths).toEqual(expect.arrayContaining(['jupiter-8', 'model-d', 'tb-303', 'td-3']));
  });

  describe.each(synths)('%s', (id) => {
    const load = async () => {
      const { EFFECTS, DRY } = (await import(`@/scripts/app/sounds/${id}/effects.ts`)) as {
        EFFECTS: Record<string, PatternFx>;
        DRY: Record<string, string>;
      };
      const { sounds } = Library.parse(read(`sounds/${id}.json`));
      const patternOf = (sound: string) => patterns.get(defaults.get(`${id}/${sound}`) ?? '');
      return { EFFECTS, DRY, sounds, patternOf };
    };

    it('accounts for every patch once: with effects, or dry with a reason', async () => {
      const { EFFECTS, DRY, sounds } = await load();
      const listed = [...Object.keys(EFFECTS), ...Object.keys(DRY)].sort();
      const ids = sounds.map((s) => s.id).sort();
      if (id in IN_PROGRESS) {
        expect(new Set(listed).size).toBe(listed.length);
        expect(listed.filter((sound) => !ids.includes(sound))).toEqual([]);
        // Once every patch is listed this fails: take the synth out of IN_PROGRESS.
        expect(listed.length).toBeLessThan(ids.length);
      } else expect(listed).toEqual(ids);
      expect(Object.values(DRY).filter((why) => why.length < 10)).toEqual([]);
    });

    it('is what the library has', async () => {
      const { EFFECTS, sounds } = await load();
      const differ = sounds.filter(
        (s) => JSON.stringify(s.fx ?? null) !== JSON.stringify(EFFECTS[s.id] ?? null)
      );
      expect(differ.map((s) => s.id)).toEqual([]);
    });

    it('leaves a dry patch dry: its default pattern brings no effects either', async () => {
      const { DRY, patternOf } = await load();
      expect(Object.keys(DRY).filter((sound) => patternOf(sound)?.fx)).toEqual([]);
    });

    it('times every echo to a note length at the tempo the patch plays at', async () => {
      const { EFFECTS, sounds, patternOf } = await load();
      const adrift = sounds.filter((s) => {
        const time = EFFECTS[s.id]?.delay?.time;
        if (time === undefined) return false;
        const beat = 60000 / (patternOf(s.id)?.bpm ?? s.phrase.bpm);
        return !ECHO_BEATS.some((b) => Math.abs(echoMs(time) - b * beat) < 2);
      });
      expect(adrift.map((s) => s.id)).toEqual([]);
    });
  });
});
