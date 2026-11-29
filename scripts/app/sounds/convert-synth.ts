/**
 * Converts one synth's committed library into a spec file (`f-sound-specs` t-347), once, when its sounds move to
 * being written from specs: `scripts/app/sounds/<id>/sounds.ts`, then listed in `generated.ts`. It prints the
 * hand-written text it moved into a step's intro, so the conversion can be read before the library is written again.
 *
 *   npx tsx scripts/app/sounds/convert-synth.ts crema t-347
 *
 * It refuses to overwrite a spec file: after conversion the specs are the source. See `.context/app/sound-specs.md`.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { z } from 'zod';
import { getSynthDef } from '@/lib/app/synths/defs';
import { PresetSchema } from '@/lib/app/synths/validate';
import { specSource, toSoundSpec } from '@/scripts/app/sounds/convert';

const Library = z.object({ sounds: z.array(PresetSchema) });

const ROOT = resolve(import.meta.dirname, '..', '..', '..');

export function convertSynth(id: string, task: string): { file: string; moved: string[] } {
  const def = getSynthDef(id);
  if (!def) throw new Error(`no synth ${id}`);
  const dir = join(ROOT, 'scripts', 'app', 'sounds', id);
  const file = join(dir, 'sounds.ts');
  if (existsSync(file)) throw new Error(`${file} exists: its specs are the source now`);
  const lib = join(ROOT, 'prisma', 'seeds', 'app-knowyoursynth', 'data', 'sounds', `${id}.json`);
  const data = Library.parse(JSON.parse(readFileSync(lib, 'utf8')));
  const converted = data.sounds.map((s) => toSoundSpec(def, s));
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    file,
    specSource(
      def,
      converted.map((c) => c.spec),
      task
    )
  );
  execFileSync('npx', ['prettier', '--write', file], { cwd: ROOT, stdio: 'ignore' });
  const moved = converted.flatMap((c) =>
    c.moved.map((m) => `${m.sound} step ${m.step}: ${m.text}`)
  );
  return { file, moved };
}

if (process.argv[1] === import.meta.filename) {
  const [id, task] = process.argv.slice(2);
  if (!id || !task) throw new Error('usage: convert-synth.ts <synth id> <task, e.g. t-347>');
  const { file, moved } = convertSynth(id, task);
  console.log(`${file} written; ${moved.length} pieces of text moved into an intro`);
  for (const m of moved) console.log(`  ${m}`);
}
