/**
 * The library's patches and patterns, in memory, behind the reads its two searches make (`f-tutor-guide` t-440):
 * `lib/app/catalogue/search.ts` and `lib/app/patterns/search.ts`. A patch is on a real synth, at its registered version.
 *
 *   vi.mock('@/lib/db/client', async () => {
 *     const { librarySearchDb } = await import('@/tests/helpers/library-search-db');
 *     return { prisma: librarySearchDb };
 *   });
 *
 * `synthSound.findMany` applies the filter it is given, so a test sees what the query would let through. Set
 * `store.ignoresWhere` to give back every row, for what the search checks again itself.
 */
import { vi } from 'vitest';
import type { LibraryPattern } from '@prisma/client';
import { importPhrase } from '@/lib/app/sequencer/import';
import { PATTERN_VERSION } from '@/lib/app/sequencer/pattern';
import type { Phrase } from '@/lib/app/synths/contract';
import { getSynthDef } from '@/lib/app/synths/defs';

export interface SynthRow {
  id: string;
  name: string;
  maker: string;
  listed: boolean;
  tryMe: 'LIVE' | 'COMING_SOON';
}
export interface PatchRow {
  synthId: string;
  slug: string;
  name: string;
  tags: string[];
  level: number;
  ref: string;
  artist: string;
  blurb: string;
  tryMe: boolean;
  definitionVersion: number;
  how: string;
  phrase: unknown;
  steps: unknown;
  context: unknown;
  tweaks: unknown;
}

const synth = (id: string, name: string, maker: string): SynthRow => ({
  id,
  name,
  maker,
  listed: true,
  tryMe: 'LIVE',
});

export const patchRow = (
  synthId: string,
  slug: string,
  over: Partial<PatchRow> = {}
): PatchRow => ({
  synthId,
  slug,
  name: slug,
  tags: ['pad'],
  level: 1,
  ref: '',
  artist: '',
  blurb: '',
  tryMe: true,
  definitionVersion: getSynthDef(synthId)?.version ?? 0,
  how: 'Because.',
  phrase: { bpm: 100, loop: true, steps: [[0, 48, 1]] },
  steps: [],
  context: {},
  tweaks: [],
  ...over,
});

const line = (notes: number[], bpm: number, len = 0.4): Phrase => ({
  bpm,
  loop: true,
  steps: notes.map((n, i) => [i * 0.5, n, len]),
});

export function patternRow(
  id: string,
  name: string,
  role: LibraryPattern['role'],
  over: Partial<LibraryPattern> & { notes?: number[]; bpm?: number } = {}
): LibraryPattern {
  const { notes = [36, 36, 43, 36], bpm = 120, ...rest } = over;
  const at = new Date('2026-10-31T00:00:00Z');
  return {
    id,
    key: `riff:model-d/${id}`,
    name,
    pattern: JSON.parse(JSON.stringify(importPhrase(line(notes, bpm)))),
    version: PATTERN_VERSION,
    role,
    bpmMin: null,
    bpmMax: null,
    inspiration: 'genre',
    inspiredBy: 'Funk',
    inspiredSongId: null,
    inspiredPartId: null,
    inspiredArtistId: null,
    inspiredSynthId: null,
    fidelity: 'in_the_style_of',
    sources: [],
    origin: 'ai_generated',
    madeBy: null,
    madeByUserId: null,
    madeAt: null,
    research: null,
    rightsRisk: 'none',
    rightsReason: null,
    status: 'enabled',
    statusReason: null,
    editedAt: null,
    createdAt: at,
    updatedAt: at,
    ...rest,
  };
}

export const store = {
  synths: [] as SynthRow[],
  patches: [] as PatchRow[],
  family: [] as string[],
  patterns: [] as LibraryPattern[],
  /** The category of the patches each pattern is played on. */
  playedOn: {} as Record<string, string>,
  /** Patterns no longer public since the library was kept. */
  gone: new Set<string>(),
  ignoresWhere: false,
};

/** Three synths, the first two of one family, and a pad on each. */
export function resetLibrary() {
  store.synths = [
    synth('model-d', 'Model D', 'Behringer'),
    synth('d-mini', 'D MINI', 'Behringer'),
    synth('cat', 'CAT', 'Behringer'),
  ];
  store.patches = [];
  store.family = ['model-d', 'd-mini'];
  store.patterns = [];
  store.playedOn = {};
  store.gone = new Set();
  store.ignoresWhere = false;
}

type Filter = Record<string, unknown>;
const isFilter = (x: unknown): x is Filter => typeof x === 'object' && x !== null;

/** The little of Prisma's `where` these reads use. */
function passes(row: Filter, where: Filter): boolean {
  return Object.entries(where).every(([key, want]) => {
    if (key === 'AND') return (want as Filter[]).every((w) => passes(row, w));
    const is = row[key];
    if (!isFilter(want)) return is === want;
    if ('has' in want) return Array.isArray(is) && is.includes(want.has);
    if (isFilter(is)) return passes(is, want);
    throw new Error(`fixture: no filter for ${key}`);
  });
}

const synthOf = (id: string) => store.synths.find((s) => s.id === id);
const withSynth = (p: PatchRow) => ({ ...p, synth: synthOf(p.synthId) });

export const librarySearchDb = {
  synth: {
    findFirst: vi.fn(async ({ where }: { where: Filter }) =>
      store.synths.find((s) => passes({ ...s }, where))
    ),
  },
  synthSound: {
    findMany: vi.fn(async ({ where }: { where: Filter }) =>
      store.patches.map(withSynth).filter((p) => store.ignoresWhere || passes({ ...p }, where))
    ),
    // One patch, with its own patterns, which is none here.
    findFirst: vi.fn(async ({ where }: { where: Filter }) => {
      const { synthId, slug } = where;
      const found = store.patches
        .map(withSynth)
        .find((p) => passes({ ...p }, store.ignoresWhere ? { synthId, slug } : where));
      return found ? { ...found, patterns: [] } : null;
    }),
  },
  synthFamily: {
    findFirst: vi.fn(async () => ({
      id: 'family',
      name: 'Family',
      defaultMember: store.family[0],
      members: store.family.map((id) => ({
        slug: id,
        label: id,
        synthId: id,
        differences: '',
        instrument: { id, name: id, maker: '', year: null, kind: 'synth' },
        synth: synthOf(id),
      })),
    })),
  },
  libraryPattern: {
    findMany: vi.fn(async (q: { where?: Filter }) => {
      // The second look at what is about to be offered asks by id.
      const again = JSON.stringify(q.where ?? {}).includes('"in"');
      return store.patterns.filter((p) => !again || !store.gone.has(p.id));
    }),
  },
  synthSoundPattern: {
    findMany: vi.fn(async () =>
      store.patterns.map((p) => ({
        patternId: p.id,
        sound: { tags: [store.playedOn[p.id] ?? 'bass'] },
      }))
    ),
  },
};
