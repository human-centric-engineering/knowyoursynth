/**
 * Writes a synth's songs (`<id>/songs.ts`, `riff-songs.ts`) into a pattern batch of their own, each as its sound's
 * default. Run again after changing one: the batch and the defaults it wrote are replaced, and nothing else is touched.
 *
 *   npx tsx scripts/app/sounds/write-songs.ts tb-303
 *
 * Nothing is written until every song passes. Printing goes through `console`, as every script's does.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { z } from 'zod';
import { getSynthDef } from '@/lib/app/synths/defs';
import { validatePreset } from '@/lib/app/synths/validate';
import { buildRiffSong, songKey, type RiffSong } from '@/scripts/app/sounds/riff-songs';

const DATA = join(
  resolve(import.meta.dirname, '..', '..', '..'),
  'prisma/seeds/app-knowyoursynth/data'
);
const DEFAULTS = join(DATA, 'pattern-defaults.json');
const Library = z.object({ sounds: z.array(z.unknown()) });
const Row = z.looseObject({ sound: z.string() });
const Defaults = z.looseObject({
  defaults: z.array(Row.extend({ pattern: z.string() })),
  notDefault: z.array(Row.extend({ reason: z.string() })),
});
/** The task each synth's songs were written for, which names their batch. */
const TASKS: Record<string, { task: string; at: string }> = {
  'tb-303': { task: 't-486', at: '2026-12-28' },
  'td-3': { task: 't-486', at: '2026-12-28' },
  'jupiter-6': { task: 't-511', at: '2026-12-30' },
  'jupiter-8': { task: 't-487', at: '2026-12-28' },
  'minimoog-model-d': { task: 't-489', at: '2026-12-29' },
  'd-mini': { task: 't-510', at: '2026-12-29' },
  'poly-d': { task: 't-507', at: '2026-12-29' },
  'jupiter-4': { task: 't-490', at: '2026-12-30' },
  'pro-800': { task: 't-517', at: '2026-12-30' },
  'take-5': { task: 't-517', at: '2026-12-30' },
  'donner-b1': { task: 't-519', at: '2026-12-31' },
  'pro-1': { task: 't-495', at: '2026-12-31' },
  'sh-101': { task: 't-520', at: '2026-12-31' },
  'sh-09': { task: 't-522', at: '2026-12-31' },
  'ms-1': { task: 't-521', at: '2026-12-31' },
  'sh-5': { task: 't-523', at: '2026-12-31' },
};
const RULING =
  'no free lead has this part, so the notes are written to the style and taken from no record (owner ruling, 2026-11-02)';

async function main([id]: string[]): Promise<void> {
  const def = getSynthDef(id);
  const made = TASKS[id];
  if (!def || !made) throw new Error(`Name a synth with songs: ${Object.keys(TASKS).join(', ')}`);
  const { SONGS } = (await import(
    pathToFileURL(join(import.meta.dirname, id, 'songs.ts')).href
  )) as { SONGS: RiffSong[] };
  const library = new Map(
    Library.parse(JSON.parse(readFileSync(join(DATA, 'sounds', `${id}.json`), 'utf8'))).sounds.map(
      (raw) => {
        const checked = validatePreset(def, raw);
        if (!checked.ok) throw new Error(JSON.stringify(checked.problems));
        return [checked.value.id, checked.value] as const;
      }
    )
  );
  const problems: string[] = [];
  const built = SONGS.flatMap((s) => {
    try {
      const sound = library.get(s.sound);
      if (!sound) throw new Error(`${s.sound}: not in the library`);
      return [{ s, pattern: buildRiffSong(def, sound, s) }];
    } catch (err) {
      problems.push(err instanceof Error ? err.message : String(err));
      return [];
    }
  });
  if (new Set(SONGS.map((s) => s.sound)).size !== SONGS.length)
    problems.push('a sound has two songs');
  const file = Defaults.parse(JSON.parse(readFileSync(DEFAULTS, 'utf8')));
  const mine = new Set(SONGS.map((s) => `${id}/${s.sound}`));
  const ours = `researched:${id}-songs/`;
  for (const d of file.defaults)
    if (mine.has(d.sound) && !d.pattern.startsWith(ours))
      problems.push(`${d.sound} already plays ${d.pattern}`);
  for (const d of file.notDefault)
    if (mine.has(d.sound) && d.reason.startsWith('An admin made'))
      problems.push(`${d.sound}: an admin chose its default, so it gets no song`);
  if (problems.length) throw new Error(problems.join('\n'));

  const batch = join(DATA, 'patterns', `${made.task.replace('-', '')}-${id}-songs.json`);
  const patterns = built.map(({ s, pattern }) => ({
    key: songKey(id, s.sound),
    name: s.name,
    role: s.role,
    tempo: {
      min: Math.max(20, Math.round(pattern.bpm * 0.85)),
      max: Math.round(pattern.bpm * 1.15),
    },
    inspiredBy: { kind: 'genre', label: s.genre },
    fidelity: 'in_the_style_of',
    sources: [],
    pattern,
    sounds: [`${id}/${s.sound}`],
    research: {
      work: 'An original pattern, written for the sound',
      part: `The whole song: parts ${pattern.chain.map((i) => 'AB'[i]).join('')}${pattern.lanes?.length ? `, with ${pattern.lanes.join(' and ')} on mod lanes` : ''}`,
      originalKey: null,
      originalBpm: null,
      leads: [],
      notes: `${s.notes} Part A is the sound's own riff. An original song for the sound: ${RULING}.`,
      listenedAt: null,
    },
  }));
  // Written without line breaks, so prettier keeps each note and step on one line: with them it keeps every one, and the
  // file is twice the size.
  writeFileSync(
    batch,
    `${JSON.stringify({ task: made.task, researchedBy: 'Claude Opus 5.6 (Claude Code), composed for the sound', researchedAt: made.at, patterns, notRecreated: [] })}\n`
  );
  writeFileSync(
    DEFAULTS,
    `${JSON.stringify(
      {
        ...file,
        notDefault: file.notDefault.filter((d) => !mine.has(d.sound)),
        defaults: [
          ...file.defaults.filter((d) => !d.pattern.startsWith(ours)),
          ...patterns.map((p) => ({ sound: p.sounds[0], pattern: p.key })),
        ],
      },
      null,
      2
    )}\n`
  );
  execFileSync('npx', ['prettier', '--write', batch, DEFAULTS], { stdio: 'ignore' });
  console.log(
    `${id}: ${built.length} songs written, ${built.filter((b) => b.pattern.lanes?.length).length} with lanes`
  );
  process.exit(0);
}

main(process.argv.slice(2)).catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
