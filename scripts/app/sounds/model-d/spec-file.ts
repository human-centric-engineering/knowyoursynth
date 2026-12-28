/**
 * The Model D's spec file (`model-d/sounds.ts`) as source, for the writers that change it: `write-livelier-songs.ts`
 * writes the riffs of the songs it composes there (t-350). Its hand-written sounds are the specs; its lane sounds
 * come from `lane-library.ts`.
 */
import { writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';

const ROOT = resolve(import.meta.dirname, '..', '..', '..', '..');
export const SPEC_FILE = join(ROOT, 'scripts', 'app', 'sounds', 'model-d', 'sounds.ts');

/** The file's source for these specs, before prettier. */
export function modelDSource(specs: SoundSpec[]): string {
  return `/**
 * The Behringer Model D's library sounds, as specs for \`lesson-writer.ts\`: its hand-written sounds, converted from
 * its JSON (t-350), and written here from now on; then the sounds played by their mod lanes, built from their own
 * specs by \`lane-library.ts\`. After an edit, write the library again and run its check:
 *
 *   npx tsx scripts/app/sounds/write.ts model-d
 *   npm run check:synths -- model-d --compare
 *
 * \`write-livelier-songs.ts\` writes the riffs of the livelier songs here, and writes this file whole as it does: keep
 * the specs plain literals, and what a sound needs saying in their text, never in a comment, a helper call or a
 * shared constant, which it would drop or flatten. \`write-lane-sounds.ts\`
 * writes the lane sounds' patterns into their batches. See \`.context/app/sound-specs.md\`.
 */
import type { Preset } from '@/lib/app/synths/contract';
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { laneSounds } from '@/scripts/app/sounds/model-d/lane-library';

export const SOUNDS: SoundSpec[] = ${JSON.stringify(specs, null, 2)};

/** Written by the lane kit, not \`lesson-writer.ts\`: last in the library. */
export const PRESETS: Preset[] = laneSounds();

/** The effects they come with, kept apart since a writer writes this file whole. */
export { EFFECTS } from '@/scripts/app/sounds/model-d/effects';
`;
}

/** Writes the spec file for these specs, formatted. */
export function writeModelDSpecs(specs: SoundSpec[]): void {
  writeFileSync(SPEC_FILE, modelDSource(specs));
  execFileSync('npx', ['prettier', '--write', SPEC_FILE], { cwd: ROOT, stdio: 'ignore' });
}
