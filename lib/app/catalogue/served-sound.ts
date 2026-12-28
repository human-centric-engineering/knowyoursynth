/**
 * One library sound, read as its synth plays it: the columns, the check every reader of a stored sound makes, and the
 * read of a single one for a viewer. Apart from `read.ts` so the tutor's `read_sound` can load it without the rest of
 * the catalogue (`f-tutor-guide` t-442). It reads the scope, which brings the sign-in configuration with it, so the
 * tutor loads it as it runs, not as the seeds load its tools.
 */
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db/client';
import { logger } from '@/lib/logging';
import { designFromDb, type SynthDesign } from '@/lib/app/catalogue/designs';
import {
  playable,
  SCOPE_SOUND_COLUMNS,
  SCOPE_SYNTH_COLUMNS,
  servedSoundWhere,
  soundServed,
  type CatalogueScope,
} from '@/lib/app/catalogue/scope';
import { storedFx } from '@/lib/app/catalogue/stored-fx';
import type { Preset } from '@/lib/app/synths/contract';
import { getSynthDef, type AppSynthDef } from '@/lib/app/synths/defs';
import { validatePreset } from '@/lib/app/synths/validate';

/** The columns a sound is played from, as `validatePreset` reads them, and the synth it is on. */
export const SOUND_COLUMNS = {
  synthId: true,
  slug: true,
  definitionVersion: true,
  name: true,
  ref: true,
  artist: true,
  tags: true,
  level: true,
  blurb: true,
  how: true,
  phrase: true,
  steps: true,
  context: true,
  tweaks: true,
  fx: true,
} satisfies Prisma.SynthSoundSelect;

type SoundRow = Omit<Prisma.SynthSoundGetPayload<{ select: typeof SOUND_COLUMNS }>, 'synthId'>;

/**
 * A stored sound as its own synth plays it, or `null`, logged, when it is made on a definition version the registry
 * no longer has or fails validation on read. `quiet` logs it at debug level: a sibling's read finds the rows its own
 * synth's read already reports as errors, and would otherwise report each one again on every member's page.
 */
export function validSound(def: AppSynthDef, s: SoundRow, quiet = false): Preset | null {
  const report = (message: string, meta: Record<string, unknown>): void =>
    quiet ? logger.debug(message, meta) : logger.error(message, meta);
  if (s.definitionVersion !== def.version) {
    report('catalogue: sound made on a definition version the registry does not have', {
      synthId: def.id,
      sound: s.slug,
      version: s.definitionVersion,
      current: def.version,
    });
    return null;
  }
  const result = validatePreset(def, {
    id: s.slug,
    name: s.name,
    ref: s.ref,
    artist: s.artist,
    tags: s.tags,
    level: s.level,
    blurb: s.blurb,
    how: s.how,
    phrase: s.phrase,
    steps: s.steps,
    context: s.context,
    tweaks: s.tweaks,
    ...storedFx(s.fx),
  });
  if (!result.ok) {
    report('catalogue: stored sound fails validation, not served', {
      synthId: def.id,
      sound: s.slug,
      problems: result.problems,
    });
    return null;
  }
  return result.value;
}

/**
 * One library sound the viewer is served, as the synth page would open it, with its synth's design: what the panel at
 * that sound is drawn from (`/synths/[id]/panel.png?sound=`, t-405). Null when the viewer may not play the synth, is
 * not served the sound (a guest in try-me, an unticked one), or it fails validation (logged at debug level: the synth
 * page reports it).
 */
export async function getServedSound(
  id: string,
  slug: string,
  scope: CatalogueScope
): Promise<{ preset: Preset; design: SynthDesign } | null> {
  const def = getSynthDef(id);
  if (!def) return null;
  const row = await prisma.synthSound.findFirst({
    where: { synthId: id, slug, ...servedSoundWhere(scope) },
    select: {
      ...SOUND_COLUMNS,
      ...SCOPE_SOUND_COLUMNS,
      synth: { select: { ...SCOPE_SYNTH_COLUMNS, design: true } },
    },
  });
  if (!row || !playable(scope, row.synth) || !soundServed(scope, row)) return null;
  const preset = validSound(def, row, true);
  return preset ? { preset, design: designFromDb(row.synth.design) } : null;
}
