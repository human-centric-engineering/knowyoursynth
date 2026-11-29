/**
 * The Model D's two writers and what they share (t-350): the lane writer writes its sets' patterns into their batches
 * and defaults, the livelier writer its songs into theirs and their riffs into the Model D's specs, and both write the
 * library with `write.ts`. Each is run with the file system caught: what it would write is what is on disk, so a spec
 * changed without running its writer fails here.
 *
 * @see scripts/app/sounds/model-d/write-lane-sounds.ts
 * @see scripts/app/sounds/model-d/write-livelier-songs.ts
 * @see scripts/app/sounds/model-d/lane-library.ts
 * @see scripts/app/sounds/model-d/spec-file.ts
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { z } from 'zod';

const written = vi.hoisted(() => new Map<string, string>());
vi.mock('node:fs', async (importOriginal) => {
  const fs = await importOriginal<typeof import('node:fs')>();
  return { ...fs, writeFileSync: (file: string, text: string) => written.set(file, text) };
});
const prettier = vi.hoisted(() => vi.fn());
vi.mock('node:child_process', () => ({ execFileSync: prettier }));

const ROOT = process.cwd();
const DATA = join(ROOT, 'prisma/seeds/app-knowyoursynth/data');
const disk = (file: string): unknown => JSON.parse(readFileSync(file, 'utf8'));
const Library = z.object({ sounds: z.array(z.object({ id: z.string() }).passthrough()) });
const Defaults = z
  .object({ defaults: z.array(z.object({ sound: z.string() }).passthrough()) })
  .passthrough();
/** A file with its defaults in order of sound: each writer puts its own last, so their order is the last run's. */
function bySound(file: unknown): unknown {
  const d = Defaults.safeParse(file);
  if (!d.success) return file;
  return {
    ...d.data,
    defaults: [...d.data.defaults].sort((a, b) => a.sound.localeCompare(b.sound)),
  };
}

let exit: MockInstance<typeof process.exit>;
beforeEach(() => {
  written.clear();
  prettier.mockClear();
  vi.resetModules();
  exit = vi.spyOn(process, 'exit').mockImplementation((() => undefined) as never);
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

describe('lane-library.ts', () => {
  it('builds the forty lane sounds the library ends with, in its order', async () => {
    const { laneSounds, LANE_SETS } = await import('@/scripts/app/sounds/model-d/lane-library');
    const sounds = laneSounds();
    expect(sounds.map((s) => s.id)).toEqual(LANE_SETS.flat().map((s) => s.id));
    const lib = Library.parse(disk(join(DATA, 'sounds/model-d.json'))).sounds;
    expect(sounds).toEqual(lib.slice(lib.length - sounds.length));
  });
});

describe('spec-file.ts', () => {
  it('writes the Model D’s specs as its spec file, the lane sounds after them', async () => {
    const { modelDSource, writeModelDSpecs, SPEC_FILE } =
      await import('@/scripts/app/sounds/model-d/spec-file');
    writeModelDSpecs([]);
    expect(written.get(SPEC_FILE)).toBe(modelDSource([]));
    expect(modelDSource([])).toContain('export const SOUNDS: SoundSpec[] = [];');
    expect(modelDSource([])).toContain('export const PRESETS: Preset[] = laneSounds();');
    expect(prettier).toHaveBeenCalledWith(
      'npx',
      ['prettier', '--write', SPEC_FILE],
      expect.anything()
    );
  });
});

describe('write-lane-sounds.ts', () => {
  it('writes each set’s batch, the defaults and the library as they are on disk', async () => {
    await import('@/scripts/app/sounds/model-d/write-lane-sounds');
    await vi.waitFor(() => expect(exit).toHaveBeenCalledWith(0));
    const files = [
      join(DATA, 'patterns/t301-model-d-lane-sounds.json'),
      join(DATA, 'patterns/t312-model-d-wheel-sounds.json'),
      join(DATA, 'pattern-defaults.json'),
      join(DATA, 'sounds/model-d.json'),
    ];
    expect([...written.keys()].sort()).toEqual([...files].sort());
    for (const f of files)
      expect(bySound(JSON.parse(written.get(f) ?? '')), f).toEqual(bySound(disk(f)));
  });
});

describe('write-livelier-songs.ts', () => {
  it('writes its batch, the defaults, the specs and the library as they are on disk', async () => {
    const { SPEC_FILE, modelDSource } = await import('@/scripts/app/sounds/model-d/spec-file');
    const { SOUNDS } = await import('@/scripts/app/sounds/model-d/sounds');
    await import('@/scripts/app/sounds/model-d/write-livelier-songs');
    await vi.waitFor(() => expect(exit).toHaveBeenCalledWith(0));
    const files = [
      join(DATA, 'patterns/t304-model-d-livelier-songs.json'),
      join(DATA, 'pattern-defaults.json'),
      join(DATA, 'sounds/model-d.json'),
    ];
    for (const f of files)
      expect(bySound(JSON.parse(written.get(f) ?? '')), f).toEqual(bySound(disk(f)));
    // the composed songs' riffs are the ones the specs hold already, so the spec file is written as it is
    expect(written.get(SPEC_FILE)).toBe(modelDSource(SOUNDS));
  });
});
