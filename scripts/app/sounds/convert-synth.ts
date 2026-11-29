/**
 * Converts one synth's committed library into a spec file (`f-sound-specs` t-347), once, when its sounds move to
 * being written from specs: `scripts/app/sounds/<id>/sounds.ts`, then listed in `generated.ts`. It prints the
 * hand-written text it moved into a step's intro, so the conversion can be read before the library is written again.
 *
 *   npx tsx scripts/app/sounds/convert-synth.ts crema t-347
 *
 * It refuses to overwrite a spec file: after conversion the specs are the source. See `.context/app/sound-specs.md`.
 */
import { mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { getSynthDef } from '@/lib/app/synths/defs';
import { libraryOf, specSource, toSoundSpec } from '@/scripts/app/sounds/convert';
import { GENERATED, OWN_WRITERS } from '@/scripts/app/sounds/generated';

const ROOT = resolve(import.meta.dirname, '..', '..', '..');

export function convertSynth(id: string, task: string): { file: string; moved: string[] } {
  const def = getSynthDef(id);
  if (!def) throw new Error(`no synth ${id}`);
  const dir = join(ROOT, 'scripts', 'app', 'sounds', id);
  const file = join(dir, 'sounds.ts');
  const already = `${id}'s sounds are written from specs already: its specs are the source now`;
  if (id in GENERATED || OWN_WRITERS.includes(id)) throw new Error(already);
  const lib = join(ROOT, 'prisma', 'seeds', 'app-knowyoursynth', 'data', 'sounds', `${id}.json`);
  const sounds = libraryOf(def, JSON.parse(readFileSync(lib, 'utf8')));
  const converted = sounds.map((s) => toSoundSpec(def, s));
  mkdirSync(dir, { recursive: true });
  // `wx`: the write itself refuses a spec file that is there, so nothing can come between a check and the write
  try {
    writeFileSync(
      file,
      specSource(
        def,
        converted.map((c) => c.spec),
        task
      ),
      { flag: 'wx' }
    );
  } catch (e) {
    if (e instanceof Error && 'code' in e && e.code === 'EEXIST') throw new Error(already);
    throw e;
  }
  try {
    execFileSync('npx', ['prettier', '--write', file], { cwd: ROOT, stdio: 'ignore' });
  } catch (e) {
    // a spec file left behind would refuse the next run as if it were the source
    rmSync(file);
    throw e;
  }
  const moved = converted.flatMap((c) =>
    c.moved.map((m) => `${m.sound} step ${m.step}: ${m.text}`)
  );
  return { file, moved };
}

/** The command: prints the spec file and every piece of text it moved. */
export function main(args: string[]): void {
  const [id, task] = args;
  if (!id || !task) throw new Error('usage: convert-synth.ts <synth id> <task, e.g. t-347>');
  const { file, moved } = convertSynth(id, task);
  console.log(`${file} written; ${moved.length} pieces of text moved into an intro`);
  for (const m of moved) console.log(`  ${m}`);
}

// run as a command (the path compared as Node resolves the main module, so a symlinked checkout still runs), and
// exit, as a script that loads the definitions can otherwise stay open
if (process.argv[1] && realpathSync(process.argv[1]) === import.meta.filename) {
  try {
    main(process.argv.slice(2));
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
}
