/**
 * The guard on the song batches (`f-library-blueprint` t-507): each synth's batch on disk is exactly what
 * `write-songs.ts` writes from its `songs.ts`, so a song, a riff or a lane edited without running it fails here.
 *
 * @see scripts/app/sounds/write-songs.ts
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

const written = vi.hoisted(() => new Map<string, string>());
/** What a test puts in a file's place, by its path. */
const swapped = vi.hoisted(() => new Map<string, string>());
vi.mock('node:fs', async (importOriginal) => {
  const fs = await importOriginal<typeof import('node:fs')>();
  return {
    ...fs,
    readFileSync: (file: string, enc: BufferEncoding) =>
      swapped.get(file) ?? fs.readFileSync(file, enc),
    writeFileSync: (file: string, text: string) => written.set(file, text),
  };
});
vi.mock('node:child_process', () => ({ execFileSync: vi.fn() }));

const SCRIPTS = join(process.cwd(), 'scripts/app/sounds');
const DATA = join(process.cwd(), 'prisma/seeds/app-knowyoursynth/data');
const DEFAULTS = join(DATA, 'pattern-defaults.json');
const Defaults = z.object({
  defaults: z.array(z.object({ sound: z.string(), pattern: z.string() })),
});
const defaultsOf = (text: string) =>
  Defaults.parse(JSON.parse(text))
    .defaults.map((d) => `${d.sound} ${d.pattern}`)
    .sort();
const synths = readdirSync(SCRIPTS).filter((id) => existsSync(join(SCRIPTS, id, 'songs.ts')));

const ARGV = process.argv;
beforeEach(() => {
  written.clear();
  swapped.clear();
});
afterEach(() => {
  process.argv = ARGV;
  vi.resetModules();
});

/** Runs the script as `tsx write-songs.ts <args>` would, and gives its exit code and what it said. */
async function writeSongs(...args: string[]): Promise<{ code: unknown; said: string }> {
  const exit = vi.spyOn(process, 'exit').mockImplementation((() => undefined) as never);
  const said = [vi.spyOn(console, 'log'), vi.spyOn(console, 'error')];
  for (const spy of said) spy.mockImplementation(() => {});
  process.argv = ['node', join(SCRIPTS, 'write-songs.ts'), ...args];
  await import('@/scripts/app/sounds/write-songs');
  await vi.waitFor(() => expect(exit).toHaveBeenCalled(), { timeout: 20_000 });
  return { code: exit.mock.calls[0][0], said: said.flatMap((s) => s.mock.calls).join('\n') };
}

describe('the song batches', () => {
  it('finds the synths with songs', () => {
    expect(synths).toContain('poly-d');
  });

  it.each(synths)('%s: the batch and its defaults are what its songs write', async (id) => {
    const run = await writeSongs(id);
    expect(run.said).toContain('songs written');
    expect(run.code).toBe(0);
    const batch = [...written.keys()].filter((file) => file.endsWith(`-${id}-songs.json`));
    expect(batch).toHaveLength(1);
    expect(JSON.parse(written.get(batch[0])!)).toEqual(JSON.parse(readFileSync(batch[0], 'utf8')));
    expect(defaultsOf(written.get(DEFAULTS)!)).toEqual(defaultsOf(readFileSync(DEFAULTS, 'utf8')));
  });

  it('writes nothing for a synth with no songs', async () => {
    const run = await writeSongs('no-such-synth');
    expect(run.code).toBe(1);
    expect(run.said).toContain('Name a synth with songs');
    expect(written.size).toBe(0);
  });

  it('writes nothing when a song’s sound is not in the library', async () => {
    swapped.set(join(DATA, 'sounds/tb-303.json'), JSON.stringify({ sounds: [] }));
    const run = await writeSongs('tb-303');
    expect(run.code).toBe(1);
    expect(run.said).toContain('not in the library');
    expect(written.size).toBe(0);
  });

  it('writes nothing when the library has a sound that is not valid', async () => {
    swapped.set(join(DATA, 'sounds/tb-303.json'), JSON.stringify({ sounds: [{ id: 'broken' }] }));
    const run = await writeSongs('tb-303');
    expect(run.code).toBe(1);
    expect(written.size).toBe(0);
  });

  it('writes nothing over a default that is another pattern', async () => {
    const file = z
      .looseObject({ defaults: z.array(z.looseObject({ sound: z.string() })) })
      .parse(JSON.parse(readFileSync(DEFAULTS, 'utf8')));
    const taken = file.defaults.find((d) =>
      String(d.pattern).startsWith('researched:tb-303-songs/')
    )!;
    taken.pattern = 'researched:someone/else';
    swapped.set(DEFAULTS, JSON.stringify(file));
    const run = await writeSongs('tb-303');
    expect(run.code).toBe(1);
    expect(run.said).toContain('already plays researched:someone/else');
    expect(written.size).toBe(0);
  });
});
