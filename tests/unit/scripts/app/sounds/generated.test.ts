/**
 * The guard on the libraries written from specs (`f-sound-specs` t-347): every synth in `generated.ts` has a
 * library on disk that is exactly what its specs write, so a library edited by hand, a spec edited without running
 * `write.ts`, or a definition change that moves a readout fails here until the library is written again. And the two
 * commands: `write.ts` writes a library from its specs, `convert-synth.ts` turns one into specs once.
 *
 * @see scripts/app/sounds/generated.ts
 * @see scripts/app/sounds/write.ts
 * @see scripts/app/sounds/convert-synth.ts
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { getSynthDef } from '@/lib/app/synths/defs';
import { PresetSchema } from '@/lib/app/synths/validate';
import { GENERATED } from '@/scripts/app/sounds/generated';
import { writeSounds } from '@/scripts/app/sounds/lesson-writer';

const written = vi.hoisted(() => new Map<string, string>());
const made = vi.hoisted(() => [] as string[]);
vi.mock('node:fs', async (importOriginal) => {
  const fs = await importOriginal<typeof import('node:fs')>();
  return {
    ...fs,
    writeFileSync: (file: string, text: string) => written.set(file, text),
    mkdirSync: (dir: string) => made.push(dir),
    // a spec file a test writes exists only in `written`
    existsSync: (file: string) => written.has(file) || fs.existsSync(file),
  };
});
const prettier = vi.hoisted(() => vi.fn());
vi.mock('node:child_process', () => ({ execFileSync: prettier }));
let log: ReturnType<typeof vi.spyOn>;

const SOUNDS = join(process.cwd(), 'prisma/seeds/app-knowyoursynth/data/sounds');
const Library = z.object({ synth: z.string(), version: z.number(), sounds: z.array(PresetSchema) });
const onDisk = (id: string) =>
  Library.parse(JSON.parse(readFileSync(join(SOUNDS, `${id}.json`), 'utf8')));

beforeEach(() => {
  written.clear();
  made.length = 0;
  prettier.mockClear();
  // the setup restores spies after each test, so each one makes its own
  log = vi.spyOn(console, 'log').mockImplementation(() => {});
});

describe('the libraries written from specs', () => {
  const ids = Object.keys(GENERATED);

  it('include the Crema', () => {
    expect(ids).toContain('crema');
  });

  it.each(ids)('%s: the library on disk is what its specs write', async (id) => {
    const def = getSynthDef(id);
    expect(def, id).not.toBeNull();
    if (!def) return;
    const { SOUNDS: specs } = await GENERATED[id]();
    expect(writeSounds(def, specs)).toEqual(onDisk(id).sounds);
  });
});

describe('write.ts', () => {
  it('writes a library from its specs, keeping its synth and version, then formats it', async () => {
    const { main } = await import('@/scripts/app/sounds/write');
    await main(['crema']);
    const file = join(SOUNDS, 'crema.json');
    expect([...written.keys()]).toEqual([file]);
    expect(JSON.parse(written.get(file) ?? '')).toEqual(onDisk('crema'));
    expect(prettier).toHaveBeenCalledWith('npx', ['prettier', '--write', file], expect.anything());
    expect(log).toHaveBeenCalledWith('crema: 13 sounds written');
  });

  it('writes every one when none is named', async () => {
    const { main } = await import('@/scripts/app/sounds/write');
    await main([]);
    expect([...written.keys()]).toEqual(
      Object.keys(GENERATED).map((id) => join(SOUNDS, `${id}.json`))
    );
  });

  it('refuses a synth whose sounds are not written from specs', async () => {
    const { writeLibrary } = await import('@/scripts/app/sounds/write');
    await expect(writeLibrary('model-d')).rejects.toThrow(
      'model-d is not a synth whose sounds are written from specs'
    );
    expect(written.size).toBe(0);
  });
});

describe('convert-synth.ts', () => {
  it('writes a spec file that writes the library back as it is', async () => {
    const { convertSynth } = await import('@/scripts/app/sounds/convert-synth');
    // the 0-COAST's sounds are not specs yet, so its spec file does not exist
    const { file, moved } = convertSynth('0-coast', 't-0');
    expect(file).toBe(join(process.cwd(), 'scripts/app/sounds/0-coast/sounds.ts'));
    expect(made).toEqual([join(process.cwd(), 'scripts/app/sounds/0-coast')]);
    expect(written.get(file)).toContain('export const SOUNDS: SoundSpec[] = [');
    expect(moved.length).toBeGreaterThan(0);
    expect(moved[0]).toMatch(/^zc-[a-z0-9-]+ step \d+: /);
  });

  it('refuses to overwrite specs, which are the source once written', async () => {
    const { convertSynth } = await import('@/scripts/app/sounds/convert-synth');
    expect(() => convertSynth('crema', 't-0')).toThrow('its specs are the source now');
  });

  it('refuses a synth that does not exist', async () => {
    const { convertSynth } = await import('@/scripts/app/sounds/convert-synth');
    expect(() => convertSynth('nope', 't-0')).toThrow('no synth nope');
  });
});
