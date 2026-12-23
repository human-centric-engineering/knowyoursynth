/**
 * A synth's catalogue rows as the seed would write them, shaped as the database returns them to the read layer.
 *
 * A test mocks `@/lib/db/client` with `synth.findFirst` and `synthNote.findMany`, resolves them with these, and calls
 * `getSynthDetail(id)`. What comes back is the synth's real content in the shape the API serves and the synth page
 * receives: every sound, the lineage and the notes. Reading the seed data here is allowed: tests are outside the
 * seed-data boundary (`tests/unit/lib/app/catalogue/seed-data-boundary.test.ts`).
 */

import { planCatalogue } from '@/lib/app/catalogue/seed';
import type { Preset } from '@/lib/app/synths/contract';
import { loadCatalogueData } from '@/prisma/seeds/app-knowyoursynth/catalogue-data';

let data: ReturnType<typeof loadCatalogueData> | undefined;
let planned: ReturnType<typeof planCatalogue> | undefined;

/** The seed data, read and validated once per test module. */
export const catalogueData = () => (data ??= loadCatalogueData());

/** A synth's seeded patches. The seed's own tests hold each one to the contract, so they are typed here, not parsed. */
export const seededPatches = (synthId: string): Preset[] =>
  (catalogueData().sounds.find((s) => s.synth === synthId)?.sounds ?? []) as unknown as Preset[];

const none = (): StoredSoundPattern[] => [];

/** One place on a stored sound's pattern list, as the detail reads it to name the sound's riff (t-224). */
export interface StoredSoundPattern {
  patternId: string;
  pattern: { status: string; name: string; pattern: unknown };
}

export function synthRows(id: string) {
  // Planned once per test module: reading and validating every synth's sounds is the slow part, and it is the same
  // for every id.
  const rows = (planned ??= planCatalogue(catalogueData()));
  const synth = rows.synths.find((s) => s.id === id);
  const lineage = rows.lineage.find((l) => l.synthId === id);
  if (!synth || !lineage) throw new Error(`the seed data has no ${id}`);
  const sounds = rows.sounds.filter((s) => s.synthId === id);
  return {
    /** What `prisma.synth.findFirst` returns for the synth. */
    stored: {
      ...synth,
      // The try-me columns' database defaults (`f-try-me` t-400): the seed never writes them, so a synth is Coming
      // Soon and no sound ticked until an admin says otherwise. Only a guest in try-me reads them.
      tryMe: 'COMING_SOON' as const,
      _count: { sounds: sounds.length },
      // Each with its pattern list as the read asks for it (t-224): none here, so each riff is named for its sound, as
      // the seed names a sound's riff pattern.
      sounds: sounds.map((s, i) => ({
        id: `row-${i}`,
        editedAt: null,
        tryMe: false,
        ...s,
        patterns: none(),
      })),
      lineage: { ...lineage, editedAt: null },
      // The databank instrument it models (`f-link-suggestions` t-186): one, as most synths have.
      bankInstruments: [{ instrument: { id: `${id}-instrument`, name: synth.name } }],
    },
    /** What `prisma.synthNote.findMany` returns for the synth: its own notes and the shared limits. */
    noteRows: rows.notes
      .filter((n) => n.synthId === id || n.synthId === null)
      .map(({ kind, synthId, target, title, text }) => ({ kind, synthId, target, title, text })),
  };
}
