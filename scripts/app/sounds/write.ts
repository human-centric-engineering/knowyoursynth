/**
 * Writes the libraries of the synths in `generated.ts` from their specs (`f-sound-specs` t-347): each one's
 * `prisma/seeds/app-knowyoursynth/data/sounds/<id>.json` gets the sounds `lesson-writer.ts` writes, its `synth` and
 * `version` kept. Name synths to write only those; name none to write them all.
 *
 *   npx tsx scripts/app/sounds/write.ts crema
 *
 * Then run each one's check (`npm run check:synths -- <id> --compare`). See `.context/app/sound-specs.md`. Printing
 * goes through `console`, as every script's does (the `scripts/**` override in `eslint.config.mjs`).
 */
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { getSynthDef } from '@/lib/app/synths/defs';
import { GENERATED } from '@/scripts/app/sounds/generated';
import { writeSounds } from '@/scripts/app/sounds/lesson-writer';
import { z } from 'zod';

/** What a library keeps from its file: the sounds are written again. */
const Head = z.object({ synth: z.string(), version: z.number().int().min(1) });

const ROOT = resolve(import.meta.dirname, '..', '..', '..');
const DIR = join(ROOT, 'prisma', 'seeds', 'app-knowyoursynth', 'data', 'sounds');

/** A library file's synth and version, or null when there is no file. */
function readHead(file: string): z.infer<typeof Head> | null {
  let text: string;
  try {
    text = readFileSync(file, 'utf8');
  } catch (e) {
    if (e instanceof Error && 'code' in e && e.code === 'ENOENT') return null;
    throw e;
  }
  return Head.parse(JSON.parse(text));
}

/** Writes one synth's library from its specs; returns how many sounds it wrote. */
export async function writeLibrary(id: string): Promise<number> {
  const load = GENERATED[id];
  const def = getSynthDef(id);
  if (!load || !def) throw new Error(`${id} is not a synth whose sounds are written from specs`);
  const file = join(DIR, `${id}.json`);
  // a new synth's first library has no file yet: it is made on the definition's version (read, not checked first,
  // so nothing can come between a check and the read)
  const data = readHead(file) ?? { synth: id, version: def.version };
  const sounds = writeSounds(def, (await load()).SOUNDS);
  writeFileSync(
    file,
    `${JSON.stringify({ synth: data.synth, version: data.version, sounds }, null, 2)}\n`
  );
  execFileSync('npx', ['prettier', '--write', file], { cwd: ROOT, stdio: 'ignore' });
  return sounds.length;
}

export async function main(args: string[]): Promise<void> {
  for (const id of args.length ? args : Object.keys(GENERATED))
    console.log(`${id}: ${await writeLibrary(id)} sounds written`);
}

// run as a command (the path compared as Node resolves the main module, so a symlinked checkout still runs)
if (process.argv[1] && realpathSync(process.argv[1]) === import.meta.filename)
  main(process.argv.slice(2)).then(
    () => process.exit(0),
    (e: unknown) => {
      console.error(e);
      process.exit(1);
    }
  );
