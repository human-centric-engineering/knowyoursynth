/**
 * The guard on the libraries written from specs (`f-sound-specs` t-347): every library on disk is written from specs
 * (t-355), and every synth in `generated.ts` has a library on disk that is exactly what its specs write, so a library edited by hand, a spec edited without running
 * `write.ts`, or a definition change that moves a readout fails here until the library is written again. And the two
 * commands: `write.ts` writes a library from its specs, `convert-synth.ts` turns one into specs once.
 *
 * @see scripts/app/sounds/generated.ts
 * @see scripts/app/sounds/write.ts
 * @see scripts/app/sounds/convert-synth.ts
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { z } from 'zod';
import { getSynthDef } from '@/lib/app/synths/defs';
import { PresetSchema } from '@/lib/app/synths/validate';
import { GENERATED, librarySounds } from '@/scripts/app/sounds/generated';
import { writeSounds, type SoundSpec } from '@/scripts/app/sounds/lesson-writer';

const written = vi.hoisted(() => new Map<string, string>());
const made = vi.hoisted(() => [] as string[]);
/** Files a test treats as not there yet. */
const missing = vi.hoisted(() => new Set<string>());
/** Files a test cannot read or write at all (not merely absent). */
const broken = vi.hoisted(() => new Set<string>());
vi.mock('node:fs', async (importOriginal) => {
  const fs = await importOriginal<typeof import('node:fs')>();
  return {
    ...fs,
    writeFileSync: (file: string, text: string, opts?: { flag?: string }) => {
      // `wx` refuses a file that is there, as the real one does; a file a test writes exists only in `written`
      if (broken.has(file)) throw Object.assign(new Error(`EACCES: ${file}`), { code: 'EACCES' });
      if (opts?.flag === 'wx' && (written.has(file) || (!missing.has(file) && fs.existsSync(file))))
        throw Object.assign(new Error(`EEXIST: ${file}`), { code: 'EEXIST' });
      written.set(file, text);
    },
    rmSync: (file: string) => written.delete(file),
    mkdirSync: (dir: string) => made.push(dir),
    readFileSync: (file: string, enc: BufferEncoding) => {
      if (missing.has(file)) throw Object.assign(new Error(`ENOENT: ${file}`), { code: 'ENOENT' });
      if (broken.has(file)) throw Object.assign(new Error(`EACCES: ${file}`), { code: 'EACCES' });
      return fs.readFileSync(file, enc);
    },
  };
});
const prettier = vi.hoisted(() => vi.fn());
vi.mock('node:child_process', () => ({ execFileSync: prettier }));
let log: MockInstance<typeof console.log>;

const SOUNDS = join(process.cwd(), 'prisma/seeds/app-knowyoursynth/data/sounds');
const Library = z.object({ synth: z.string(), version: z.number(), sounds: z.array(PresetSchema) });
const onDisk = (id: string) =>
  Library.parse(JSON.parse(readFileSync(join(SOUNDS, `${id}.json`), 'utf8')));

beforeEach(() => {
  written.clear();
  made.length = 0;
  missing.clear();
  broken.clear();
  prettier.mockClear();
  // the setup restores spies after each test, so each one makes its own
  log = vi.spyOn(console, 'log').mockImplementation(() => {});
});

const ARGV = process.argv;
afterEach(() => {
  process.argv = ARGV;
  // a script run as a command stays cached (a failed one as its failure): the next test imports it afresh
  vi.resetModules();
});

/** Imports a script as `tsx <script> <args>` would run it, its exit caught. */
async function runAsCommand(script: 'write' | 'convert-synth', args: string[]) {
  const exit = vi.spyOn(process, 'exit').mockImplementation((() => undefined) as never);
  const error = vi.spyOn(console, 'error').mockImplementation(() => {});
  process.argv = ['node', join(process.cwd(), 'scripts/app/sounds', `${script}.ts`), ...args];
  vi.resetModules();
  const done =
    script === 'write'
      ? import('@/scripts/app/sounds/write')
      : import('@/scripts/app/sounds/convert-synth');
  return { exit, error, done };
}

describe('the libraries written from specs', () => {
  const ids = Object.keys(GENERATED);

  it('include the Crema', () => {
    expect(ids).toContain('crema');
  });

  // every synth's: a library added as JSON, or one left out of `generated.ts`, fails here until it is written from
  // specs (`convert-synth.ts` turns a JSON library into them once)
  it('are every library there is', () => {
    const libraries = readdirSync(SOUNDS)
      .filter((f) => f.endsWith('.json'))
      .map((f) => f.slice(0, -'.json'.length));
    expect(libraries.filter((id) => !ids.includes(id))).toEqual([]);
    expect(libraries.length).toBeGreaterThan(50);
  });

  it.each(ids)('%s: the library on disk is what its specs write', async (id) => {
    const def = getSynthDef(id);
    expect(def, id).not.toBeNull();
    if (!def) return;
    const mod = await GENERATED[id]();
    // against the file as parsed, not through the schema, which would strip a field added by hand
    const raw: unknown = JSON.parse(readFileSync(join(SOUNDS, `${id}.json`), 'utf8'));
    expect(raw).toEqual({
      synth: id,
      version: onDisk(id).version,
      sounds: librarySounds(def, mod),
    });
  });
});

describe('librarySounds', () => {
  it('refuses a kit-written sound with the id of one of the specs', async () => {
    const def = getSynthDef('crema');
    if (!def) throw new Error('no crema');
    const { SOUNDS: specs } = await GENERATED.crema();
    const [first] = writeSounds(def, specs);
    expect(() => librarySounds(def, { SOUNDS: specs, PRESETS: [first] })).toThrow(
      `crema: two sounds are ${first.id}`
    );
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

  it('starts a new synth’s library on its definition’s version when it has no file yet', async () => {
    const { writeLibrary } = await import('@/scripts/app/sounds/write');
    const file = join(SOUNDS, 'crema.json');
    missing.add(file);
    await writeLibrary('crema');
    const out = z
      .object({ synth: z.string(), version: z.number() })
      .parse(JSON.parse(written.get(file) ?? '{}'));
    expect(out.synth).toBe('crema');
    expect(out.version).toBe(getSynthDef('crema')?.version);
  });

  it('stops on a library file it cannot read, rather than starting the synth afresh', async () => {
    const { writeLibrary } = await import('@/scripts/app/sounds/write');
    broken.add(join(SOUNDS, 'crema.json'));
    await expect(writeLibrary('crema')).rejects.toThrow('EACCES');
    expect(written.size).toBe(0);
  });

  it('refuses a registered synth whose sounds are not written from specs', async () => {
    const { writeLibrary } = await import('@/scripts/app/sounds/write');
    // a synth with a definition but no spec module: the Crema, taken out of the list write.ts reads for the test
    const { GENERATED: list } = await import('@/scripts/app/sounds/generated');
    const crema = list.crema;
    delete list.crema;
    try {
      await expect(writeLibrary('crema')).rejects.toThrow(
        'crema is not a synth whose sounds are written from specs'
      );
    } finally {
      list.crema = crema;
    }
    expect(written.size).toBe(0);
  });

  it('refuses a synth whose sounds are not written from specs', async () => {
    const { writeLibrary } = await import('@/scripts/app/sounds/write');
    await expect(writeLibrary('no-such-synth')).rejects.toThrow(
      'no-such-synth is not a synth whose sounds are written from specs'
    );
    expect(written.size).toBe(0);
  });
});

describe('write.ts as a command', () => {
  it('writes the named library and exits 0', async () => {
    const { exit, done } = await runAsCommand('write', ['crema']);
    await done;
    await vi.waitFor(() => expect(exit).toHaveBeenCalledWith(0));
    expect([...written.keys()]).toEqual([join(SOUNDS, 'crema.json')]);
  });

  it('prints the error and exits 1 for a synth it cannot write', async () => {
    const { exit, error, done } = await runAsCommand('write', ['no-such-synth']);
    await done;
    await vi.waitFor(() => expect(exit).toHaveBeenCalledWith(1));
    expect(String(error.mock.calls[0]?.[0])).toContain('no-such-synth is not a synth');
  });
});

/**
 * The 0-COAST as a synth whose sounds are not yet written from specs: off the list `convert-synth.ts` reads, and its
 * spec file not there. (Its library was converted in t-353; the commands' tests need one that is not.)
 */
function asUnconverted(): void {
  vi.doMock('@/scripts/app/sounds/generated', async (importOriginal) => {
    const real = await importOriginal<typeof import('@/scripts/app/sounds/generated')>();
    const { '0-coast': _gone, ...rest } = real.GENERATED;
    void _gone;
    return { ...real, GENERATED: rest };
  });
  missing.add(join(process.cwd(), 'scripts/app/sounds/0-coast/sounds.ts'));
}

describe('convert-synth.ts as a command', () => {
  beforeEach(asUnconverted);
  afterEach(() => vi.doUnmock('@/scripts/app/sounds/generated'));
  it('prints the spec file and what it moved', async () => {
    const { done } = await runAsCommand('convert-synth', ['0-coast', 't-0']);
    await done;
    const lines = log.mock.calls.map((c) => String(c[0]));
    expect(lines[0]).toMatch(
      /0-coast\/sounds\.ts written; \d+ pieces of text moved into an intro$/
    );
    expect(lines[1]).toMatch(/^ {2}zc-/);
  });

  it('exits 0 once it has printed', async () => {
    const { exit, done } = await runAsCommand('convert-synth', ['0-coast', 't-0']);
    await done;
    expect(exit).toHaveBeenCalledWith(0);
  });

  it('says how to run it, and exits 1, when a synth or task is missing', async () => {
    const { exit, error, done } = await runAsCommand('convert-synth', ['0-coast']);
    await done;
    expect(String(error.mock.calls[0]?.[0])).toContain(
      'usage: convert-synth.ts <synth id> <task, e.g. t-347>'
    );
    expect(exit).toHaveBeenCalledWith(1);
  });
});

describe('convert-synth.ts', () => {
  beforeEach(asUnconverted);
  afterEach(() => vi.doUnmock('@/scripts/app/sounds/generated'));
  it('writes a spec file whose specs write back every sound, step and setting of the library', async () => {
    const { convertSynth } = await import('@/scripts/app/sounds/convert-synth');
    // the 0-COAST's sounds are not specs yet, so its spec file does not exist
    const { file, moved } = convertSynth('0-coast', 't-0');
    expect(file).toBe(join(process.cwd(), 'scripts/app/sounds/0-coast/sounds.ts'));
    expect(made).toEqual([join(process.cwd(), 'scripts/app/sounds/0-coast')]);
    const src = written.get(file) ?? '';
    const marker = 'export const SOUNDS: SoundSpec[] = ';
    expect(src).toContain(marker);
    // prettier is mocked, so the list is still the JSON the converter printed
    const specs = z
      .array(z.custom<SoundSpec>((x) => typeof x === 'object' && x !== null))
      .parse(JSON.parse(src.slice(src.indexOf(marker) + marker.length).replace(/;\s*$/, '')));
    const coast = getSynthDef('0-coast');
    if (!coast) throw new Error('no 0-coast');
    const back = writeSounds(coast, specs);
    const shape = (
      list: { id: string; steps: { set?: unknown; cables?: unknown; unplug?: unknown }[] }[]
    ) => list.map((x) => [x.id, x.steps.map((st) => [st.set, st.cables, st.unplug])]);
    expect(shape(back)).toEqual(shape(onDisk('0-coast').sounds));
    expect(moved.length).toBeGreaterThan(0);
    expect(moved[0]).toMatch(/^zc-[a-z0-9-]+ step \d+: /);
  });

  it('takes its spec file away again when formatting it fails, so the next run is not refused', async () => {
    const { convertSynth } = await import('@/scripts/app/sounds/convert-synth');
    prettier.mockImplementationOnce(() => {
      throw new Error('prettier failed');
    });
    expect(() => convertSynth('0-coast', 't-0')).toThrow('prettier failed');
    expect(written.size).toBe(0);
  });

  it('refuses to overwrite specs, which are the source once written', async () => {
    const { convertSynth } = await import('@/scripts/app/sounds/convert-synth');
    expect(() => convertSynth('crema', 't-0')).toThrow('its specs are the source now');
  });

  it('refuses to write over a spec file that is there, by the write itself', async () => {
    const { convertSynth } = await import('@/scripts/app/sounds/convert-synth');
    convertSynth('0-coast', 't-0');
    expect(() => convertSynth('0-coast', 't-0')).toThrow(
      "0-coast's sounds are written from specs already"
    );
  });

  it('stops on a spec file it cannot write', async () => {
    const { convertSynth } = await import('@/scripts/app/sounds/convert-synth');
    broken.add(join(process.cwd(), 'scripts/app/sounds/0-coast/sounds.ts'));
    expect(() => convertSynth('0-coast', 't-0')).toThrow('EACCES');
  });

  it('refuses a synth already written from specs', async () => {
    const { convertSynth } = await import('@/scripts/app/sounds/convert-synth');
    expect(() => convertSynth('subharmonicon', 't-0')).toThrow(
      "subharmonicon's sounds are written from specs already"
    );
  });

  it('refuses a synth that does not exist', async () => {
    const { convertSynth } = await import('@/scripts/app/sounds/convert-synth');
    expect(() => convertSynth('nope', 't-0')).toThrow('no synth nope');
  });
});
