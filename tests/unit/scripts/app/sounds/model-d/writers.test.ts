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
import { EFFECTS } from '@/scripts/app/sounds/model-d/effects';

const written = vi.hoisted(() => new Map<string, string>());
/** Files a test cannot read, and the error they give. */
const unreadable = vi.hoisted(() => new Map<string, string>());
vi.mock('node:fs', async (importOriginal) => {
  const fs = await importOriginal<typeof import('node:fs')>();
  return {
    ...fs,
    writeFileSync: (file: string, text: string) => written.set(file, text),
    readFileSync: (file: string, enc: BufferEncoding) => {
      const code = unreadable.get(file);
      if (code) throw Object.assign(new Error(`${code}: ${file}`), { code });
      return fs.readFileSync(file, enc);
    },
  };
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
  unreadable.clear();
  vi.doUnmock('@/scripts/app/sounds/write');
  vi.doUnmock('@/scripts/app/sounds/model-d/lane-library');
  vi.doUnmock('@/scripts/app/sounds/model-d/livelier-songs');
  vi.doUnmock('@/scripts/app/sounds/model-d/sounds');
  vi.doUnmock('@/scripts/app/sounds/lane-kit');
  vi.doUnmock('@/lib/app/synths/validate');
  prettier.mockClear();
  vi.resetModules();
  exit = vi.spyOn(process, 'exit').mockImplementation((() => undefined) as never);
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

/** `write.ts` with its library write failing. */
const failingWrite = () =>
  vi.doMock('@/scripts/app/sounds/write', () => ({
    writeLibrarySounds: () => {
      throw new Error('no library');
    },
  }));

describe('lane-library.ts', () => {
  it('builds the forty lane sounds the library ends with, in its order', async () => {
    const { laneSounds, LANE_SETS } = await import('@/scripts/app/sounds/model-d/lane-library');
    const sounds = laneSounds();
    expect(sounds.map((s) => s.id)).toEqual(LANE_SETS.flat().map((s) => s.id));
    const lib = Library.parse(disk(join(DATA, 'sounds/model-d.json'))).sounds;
    // the library adds each one's effects, which are kept apart from the kit's
    const written = sounds.map((s) => (s.id in EFFECTS ? { ...s, fx: EFFECTS[s.id] } : s));
    expect(written).toEqual(lib.slice(lib.length - sounds.length));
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

describe('lane-library.ts, refusing', () => {
  it('collects every sound its hands cannot play and the validator refuses, and laneSounds throws them', async () => {
    vi.doMock('@/scripts/app/sounds/lane-kit', async (orig) => ({
      ...(await orig<typeof import('@/scripts/app/sounds/lane-kit')>()),
      checkHands: () => {
        throw new Error('two hands are not enough');
      },
    }));
    vi.doMock('@/lib/app/synths/validate', async (orig) => ({
      ...(await orig<typeof import('@/lib/app/synths/validate')>()),
      validatePreset: () => ({
        ok: false,
        value: null,
        problems: [{ path: 'steps', message: 'bad' }],
      }),
    }));
    const { buildLaneSet, laneSounds, LANE_SETS } =
      await import('@/scripts/app/sounds/model-d/lane-library');
    const { problems } = buildLaneSet(LANE_SETS[1]);
    expect(problems).toContain('two hands are not enough');
    expect(problems.some((p) => p.endsWith('steps bad'))).toBe(true);
    expect(() => laneSounds()).toThrow('two hands are not enough');
  });
});

describe('write-lane-sounds.ts, refusing', () => {
  it('takes a batch that is not there yet as a first run', async () => {
    unreadable.set(join(DATA, 'patterns/t312-model-d-wheel-sounds.json'), 'ENOENT');
    await import('@/scripts/app/sounds/model-d/write-lane-sounds');
    await vi.waitFor(() => expect(exit).toHaveBeenCalledWith(0));
    expect(written.has(join(DATA, 'patterns/t312-model-d-wheel-sounds.json'))).toBe(true);
  });

  it('stops on a batch it cannot read, writing nothing', async () => {
    unreadable.set(join(DATA, 'patterns/t301-model-d-lane-sounds.json'), 'EACCES');
    await expect(import('@/scripts/app/sounds/model-d/write-lane-sounds')).rejects.toThrow(
      'EACCES'
    );
    expect(written.size).toBe(0);
  });

  it('stops on a sound the kit refuses, or one in two sets, writing nothing', async () => {
    vi.doMock('@/scripts/app/sounds/model-d/lane-library', async (orig) => {
      const real = await orig<typeof import('@/scripts/app/sounds/model-d/lane-library')>();
      const one = real.buildLaneSet(real.LANE_SETS[1]);
      return { ...real, buildLaneSet: () => ({ ...one, problems: ['refused'] }) };
    });
    await expect(import('@/scripts/app/sounds/model-d/write-lane-sounds')).rejects.toThrow(
      /refused[\s\S]*in two sets/
    );
    expect(written.size).toBe(0);
  });

  it('refuses a lane sound with a hand-written sound’s id, before writing anything', async () => {
    const { SOUNDS } = await import('@/scripts/app/sounds/model-d/sounds');
    vi.doMock('@/scripts/app/sounds/model-d/lane-library', async (orig) => {
      const real = await orig<typeof import('@/scripts/app/sounds/model-d/lane-library')>();
      return {
        ...real,
        buildLaneSet: (specs: Parameters<typeof real.buildLaneSet>[0]) => {
          const set = real.buildLaneSet(specs);
          return { ...set, sounds: set.sounds.map((x, k) => (k ? x : { ...x, id: SOUNDS[0].id })) };
        },
      };
    });
    await expect(import('@/scripts/app/sounds/model-d/write-lane-sounds')).rejects.toThrow(
      `${SOUNDS[0].id}: already a hand-written Model D sound`
    );
    expect(written.size).toBe(0);
  });

  it('stops when the library cannot be written, before its batches and defaults', async () => {
    failingWrite();
    await expect(import('@/scripts/app/sounds/model-d/write-lane-sounds')).rejects.toThrow(
      'no library'
    );
    expect(written.size).toBe(0);
  });
});

describe('write-livelier-songs.ts, refusing', () => {
  const songs = async () => (await import('@/scripts/app/sounds/model-d/livelier-songs')).LIVELIER;
  /** The livelier writer run on these songs: what it throws. */
  async function runWith(list: unknown[]) {
    const real = await import('@/scripts/app/sounds/model-d/livelier-songs');
    vi.doMock('@/scripts/app/sounds/model-d/livelier-songs', () => ({ ...real, LIVELIER: list }));
    return import('@/scripts/app/sounds/model-d/write-livelier-songs');
  }

  it('refuses a song on a transcription it cannot find, one that names a genre, and a composed one with none', async () => {
    const all = await songs();
    const composed = all.find((s) => typeof s.a === 'string');
    const onTranscription = all.find((s) => typeof s.a !== 'string');
    if (!composed || !onTranscription) throw new Error('both kinds are in the batch');
    await expect(
      runWith([
        { ...onTranscription, a: { from: 'researched:nobody/nothing' } },
        { ...onTranscription, genre: 'Funk' },
        { ...composed, genre: undefined },
      ])
    ).rejects.toThrow(
      /no transcription researched:nobody\/nothing[\s\S]*keeps its transcription's Inspired by[\s\S]*names its genre/
    );
    expect(written.size).toBe(0);
  });

  it('refuses a song off its transcription’s grid, and one for a sound the library has not', async () => {
    const all = await songs();
    const onTranscription = all.find((s) => typeof s.a !== 'string');
    const composed = all.find((s) => typeof s.a === 'string');
    if (!composed || !onTranscription) throw new Error('both kinds are in the batch');
    await expect(
      runWith([
        { ...onTranscription, bpm: onTranscription.bpm + 1 },
        { ...composed, sound: 'no-such-sound' },
      ])
    ).rejects.toThrow(/write it at the transcription's[\s\S]*not in the Model D's specs/);
  });

  it('refuses a sound reworked twice', async () => {
    const all = await songs();
    await expect(runWith([all[0], all[0]])).rejects.toThrow('a sound is reworked twice');
  });

  it('refuses a composed song whose sound has no spec', async () => {
    const all = await songs();
    const composed = all.find((s) => typeof s.a === 'string');
    vi.doMock('@/scripts/app/sounds/model-d/sounds', () => ({ SOUNDS: [], PRESETS: [] }));
    await expect(runWith([composed])).rejects.toThrow("not in the Model D's specs");
  });

  it('stops when the library cannot be written, before its batch and defaults', async () => {
    failingWrite();
    const { SPEC_FILE } = await import('@/scripts/app/sounds/model-d/spec-file');
    await expect(import('@/scripts/app/sounds/model-d/write-livelier-songs')).rejects.toThrow(
      'no library'
    );
    // only the specs, written first
    expect([...written.keys()]).toEqual([SPEC_FILE]);
  });
});
