/**
 * The Model D's effects (`f-patch-effects` t-484): every patch voiced or left dry on purpose, and each echo in time with
 * what the patch plays.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import modelD from '@/lib/app/synths/defs/model-d';
import { DRY, EFFECTS } from '@/scripts/app/sounds/model-d/effects';
import { ECHO_BEATS, echoMs, voiced } from '@/scripts/app/sounds/effects-kit';
import { librarySounds } from '@/scripts/app/sounds/generated';
import { writeSounds } from '@/scripts/app/sounds/lesson-writer';
import { PRESETS, SOUNDS } from '@/scripts/app/sounds/model-d/sounds';

const DATA = join(process.cwd(), 'prisma/seeds/app-knowyoursynth/data');
const read = (path: string): unknown => JSON.parse(readFileSync(join(DATA, path), 'utf8'));

const defaults = new Map(
  z
    .object({ defaults: z.array(z.object({ sound: z.string(), pattern: z.string() })) })
    .parse(read('pattern-defaults.json'))
    .defaults.map((d) => [d.sound, d.pattern])
);
const Batch = z.object({
  patterns: z.array(
    z.object({
      key: z.string(),
      pattern: z.object({ bpm: z.number(), fx: z.unknown().optional() }),
    })
  ),
});
const tempos = new Map(
  readdirSync(join(DATA, 'patterns')).flatMap((f) =>
    Batch.parse(read(`patterns/${f}`)).patterns.map((p) => [p.key, p.pattern.bpm] as const)
  )
);
/** The patterns that bring effects of their own, which a dry patch must not have as its default. */
const wetPatterns = new Set(
  readdirSync(join(DATA, 'patterns')).flatMap((f) =>
    Batch.parse(read(`patterns/${f}`)).patterns.flatMap((p) => (p.pattern.fx ? [p.key] : []))
  )
);
/** Every patch's id, and the tempo it plays at: its default pattern's, or its own riff's. */
const played = new Map(
  [
    ...SOUNDS.map((s) => ({ id: s.id, bpm: s.bpm })),
    ...PRESETS.map((s) => ({ id: s.id, bpm: s.phrase.bpm })),
  ].map(({ id, bpm }) => {
    const pattern = defaults.get(`model-d/${id}`);
    return [id, (pattern ? tempos.get(pattern) : undefined) ?? bpm] as const;
  })
);

describe("the Model D's effects", () => {
  it('accounts for every patch once: with effects, or dry with a reason', () => {
    expect(played.size).toBeGreaterThan(200);
    const listed = [...Object.keys(EFFECTS), ...Object.keys(DRY)];
    expect(listed.slice().sort()).toEqual([...played.keys()].sort());
  });

  it('leaves a dry patch dry: its default pattern brings no effects either', () => {
    expect(wetPatterns.size).toBeGreaterThan(0);
    const wet = Object.keys(DRY).filter((id) =>
      wetPatterns.has(defaults.get(`model-d/${id}`) ?? '')
    );
    expect(wet).toEqual([]);
  });

  it('gives every lead effects', () => {
    const leads = [...SOUNDS, ...PRESETS].filter((s) => s.tags[0] === 'lead').map((s) => s.id);
    expect(leads.length).toBeGreaterThan(40);
    expect(leads.filter((id) => !EFFECTS[id])).toEqual([]);
  });

  it('times every echo to a note length at the tempo the patch plays at', () => {
    const echoes = Object.entries(EFFECTS).flatMap(([id, fx]) =>
      fx.delay ? [{ id, ms: echoMs(fx.delay.time) }] : []
    );
    expect(echoes.length).toBeGreaterThan(100);
    const adrift = echoes.filter(({ id, ms }) => {
      const beat = 60000 / (played.get(id) ?? NaN);
      return !ECHO_BEATS.some((b) => Math.abs(ms - b * beat) < 2);
    });
    expect(adrift).toEqual([]);
  });
});

describe('voiced', () => {
  it('writes the units a player thinks in as the rack takes them', () => {
    const fx = voiced(120, {
      chorus: [0.1, 0.5],
      echo: [0.5, 0.3, 0.2],
      room: [5, 0.4],
      drive: [0.3, 700],
    });
    expect(fx.delay && echoMs(fx.delay.time)).toBeCloseTo(250, 0);
    expect(fx.chorus?.rate).toBe(0);
    expect(fx.reverb?.size).toBe(1);
    expect(fx.drive?.tone).toBe(0);
  });

  it('refuses an echo longer than the rack has, or off the beat', () => {
    expect(() => voiced(50, { echo: [1, 0.3, 0.2] })).toThrow();
    expect(() => voiced(120, { echo: [0.6, 0.3, 0.2] })).toThrow('no note length');
  });
});

describe('librarySounds', () => {
  const one = SOUNDS.slice(0, 1);
  it('writes the effects onto the sound they are for', () => {
    const fx = voiced(120, { room: [2, 0.2] });
    const [sound] = librarySounds(modelD, { SOUNDS: one, EFFECTS: { [one[0].id]: fx } });
    expect(sound).toEqual({ ...writeSounds(modelD, one)[0], fx });
  });

  it('refuses effects for a sound the library does not have', () => {
    const fx = voiced(120, { room: [2, 0.2] });
    expect(() => librarySounds(modelD, { SOUNDS: one, EFFECTS: { nobody: fx } })).toThrow('nobody');
  });
});
