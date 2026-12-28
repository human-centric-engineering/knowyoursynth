/**
 * Writes the patterns of the Model D's sounds played by their mod lanes: the thirty of `f-lane-sounds` t-301
 * (`lane-sounds.ts`) and the ten played on the mod wheel of `f-performance-wheels` t-312 (`wheel-sounds.ts`), each
 * set as its own batch. Each sound's chained, laned pattern goes into its set's batch and is the sound's default; the
 * sounds themselves are built by `lane-library.ts` and written into the library with the rest of the Model D's by
 * `write.ts`, which this runs last (t-350). Run again after changing a spec: the patterns its last run wrote (named
 * by the batch it wrote, so a renamed or dropped spec's included) are replaced, and nothing else is touched.
 *
 *   npx tsx scripts/app/sounds/model-d/write-lane-sounds.ts
 *
 * Then add the new sounds to the check baseline (`npm run check:synths -- model-d --add-sounds`). Printing goes
 * through `console`, as every script's does (the `scripts/**` override in `eslint.config.mjs`).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { z } from 'zod';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { laneInWords } from '@/scripts/app/sounds/lane-kit';
import type { LaneSoundSpec } from '@/scripts/app/sounds/lane-kit';
import { buildLaneSet } from '@/scripts/app/sounds/model-d/lane-library';
import { LANE_SOUNDS } from '@/scripts/app/sounds/model-d/lane-sounds';
import { WHEEL_SOUNDS } from '@/scripts/app/sounds/model-d/wheel-sounds';
import { writeLibrarySounds } from '@/scripts/app/sounds/write';
import { EFFECTS, SOUNDS as HAND } from '@/scripts/app/sounds/model-d/sounds';
import { librarySounds } from '@/scripts/app/sounds/generated';
import modelD from '@/lib/app/synths/defs/model-d';

const ROOT = resolve(import.meta.dirname, '..', '..', '..', '..');
const DATA = join(ROOT, 'prisma', 'seeds', 'app-knowyoursynth', 'data');
const DEFAULTS = join(DATA, 'pattern-defaults.json');

/** A set of lane sounds and the batch it is written as. */
interface LaneSet {
  specs: LaneSoundSpec[];
  batch: string;
  task: string;
  researchedAt: string;
}

const SETS: LaneSet[] = [
  {
    specs: LANE_SOUNDS,
    batch: join(DATA, 'patterns', 't301-model-d-lane-sounds.json'),
    task: 't-301',
    researchedAt: '2026-11-21',
  },
  {
    specs: WHEEL_SOUNDS,
    batch: join(DATA, 'patterns', 't312-model-d-wheel-sounds.json'),
    task: 't-312',
    researchedAt: '2026-11-24',
  },
];

// Each file is checked for the shape this script reads, and written back from the JSON as it came, so a field this
// script does not know, and every key's place, are kept.
const Json = z.record(z.string(), z.unknown());
const Items = z.array(z.unknown());
const BatchFile = z.object({ patterns: z.array(z.object({ sounds: z.array(z.string()) })) });
const DefaultsFile = z.object({ defaults: z.array(z.object({ sound: z.string() })) });
function readFile<T>(
  schema: z.ZodType<T>,
  path: string
): { raw: Record<string, unknown>; data: T } {
  const json: unknown = JSON.parse(readFileSync(path, 'utf8'));
  return { raw: Json.parse(json), data: schema.parse(json) };
}

/** The sounds this script wrote last time, by the batch it wrote them with: renamed or dropped specs included. */
const SLUG = 'model-d/';
// Read, not checked then read: a missing batch means a first run, any other failure stops.
function soundsBefore(batch: string): string[] {
  try {
    return readFile(BatchFile, batch).data.patterns.flatMap((p) => p.sounds);
  } catch (err) {
    if (err instanceof Error && 'code' in err && err.code === 'ENOENT') return [];
    throw err;
  }
}

/** No lead exists for a song written for its sound (`pattern-library.md`, Free leads, and a best guess). */
const RULING =
  'no free lead has this part, so the notes are written to the style and taken from no record (owner ruling, 2026-11-02)';

/** Builds a set and checks every sound in it (`lane-library.ts`); writes nothing. */
function build(set: LaneSet) {
  return { set, ...buildLaneSet(set.specs) };
}

/** A built set's batch: its laned patterns, each with the research record a written-for-the-sound song carries. */
function batchOf({ set, built }: ReturnType<typeof build>) {
  return {
    task: set.task,
    researchedBy: 'Claude Opus 5.5 (Claude Code), composed for the sound',
    researchedAt: set.researchedAt,
    patterns: built.map(({ spec, pattern }) => ({
      key: spec.pattern.key,
      name: spec.pattern.name,
      role: spec.pattern.role,
      tempo: {
        min: Math.max(20, Math.round(pattern.bpm * 0.85)),
        max: Math.round(pattern.bpm * 1.15),
      },
      inspiredBy: { kind: 'genre', label: spec.pattern.genre },
      fidelity: 'in_the_style_of',
      sources: [],
      pattern,
      sounds: [`model-d/${spec.id}`],
      research: {
        work: `An original pattern, written for ${spec.name}`,
        part: `The whole song: parts ${pattern.chain.map((p) => 'AB'[p]).join('')}, with ${pattern.lanes!.map(laneInWords).join(' and ')} on mod lanes`,
        originalKey: null,
        originalBpm: null,
        leads: [],
        notes: `${spec.pattern.notes} An original song for the sound: ${RULING}.`,
        listenedAt: null,
      },
    })),
    notRecreated: [],
  };
}

// Every set is built and checked before any file is written, so a refused sound leaves every file as it was. The sets
// are written as one: what any set's last run wrote is this script's, so a sound may move from one set to the other.
const builds = SETS.map(build);
const problems = builds.flatMap((b) => b.problems);
const sounds = builds.flatMap((b) => b.sounds);
const ids = new Set<string>();
for (const s of sounds)
  if (ids.has(s.id)) problems.push(`${s.id}: in two sets`);
  else ids.add(s.id);
// a lane sound's id is its own: none of the hand-written sounds may have it (checked before anything is written)
for (const id of ids)
  if (HAND.some((s) => s.id === id)) problems.push(`${id}: already a hand-written Model D sound`);
const mineBefore = new Set(
  SETS.flatMap((set) => soundsBefore(set.batch))
    .filter((k) => k.startsWith(SLUG))
    .map((k) => k.slice(SLUG.length))
);
if (problems.length) throw new Error(problems.join('\n'));

// The whole library as it will be written, before any file is: a refusal there leaves every file as it was. Then
// the library first, from what was checked here, and the batches and defaults after it.
const library = librarySounds(modelD, { SOUNDS: HAND, PRESETS: sounds, EFFECTS });
writeLibrarySounds(modelD, library);

const replaced = new Set([...ids, ...mineBefore]);
for (const b of builds) writeFileSync(b.set.batch, `${JSON.stringify(batchOf(b), null, 2)}\n`);
const defaults = readFile(DefaultsFile, DEFAULTS);
const mine = new Set([...replaced].map((id) => `${SLUG}${id}`));
const keptDefaults = Items.parse(defaults.raw.defaults).filter(
  (_, i) => !mine.has(defaults.data.defaults[i].sound)
);
writeFileSync(
  DEFAULTS,
  `${JSON.stringify(
    {
      ...defaults.raw,
      defaults: [
        ...keptDefaults,
        ...builds.flatMap((b) =>
          b.built.map(({ spec }) => ({ sound: `${SLUG}${spec.id}`, pattern: spec.pattern.key }))
        ),
      ],
    },
    null,
    2
  )}\n`
);

execFileSync('npx', ['prettier', '--write', DEFAULTS, ...SETS.map((s) => s.batch)], {
  cwd: ROOT,
  stdio: 'ignore',
});
console.log(
  `${builds.map((b) => `${b.sounds.length} (${b.set.task})`).join(' and ')} lane sounds' patterns written; the library has ${library.length}`
);
// a script that loads the definitions can otherwise stay open
process.exit(0);
