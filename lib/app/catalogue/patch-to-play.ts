/**
 * One library patch, as something outside its synth's page plays it (`f-play-anywhere` t-479): the finished panel, its
 * riff and the effects it comes with. The synth's own read (`getSynthDetail`) carries its whole library, over a megabyte
 * for some, which a press on Home should not wait for.
 *
 * It is served by the rule the synth's page goes by (`getServedSound`): a guest in the preview has the ticked patches of
 * the live synths and nothing else.
 */
import { prisma } from '@/lib/db/client';
import type { CatalogueScope } from '@/lib/app/catalogue/scope';
import { getServedSound } from '@/lib/app/catalogue/served-sound';
import { ENABLED, parsedHeadOf, playedDefault, PLACES } from '@/lib/app/patterns/library';
import type { Pattern, PatternFx } from '@/lib/app/sequencer/pattern';
import type { Phrase } from '@/lib/app/synths/contract';
import { getSynthDef } from '@/lib/app/synths/defs';
import { presetState, type PanelState } from '@/lib/app/synths/lib/patch';

export interface PatchToPlay {
  synthId: string;
  slug: string;
  name: string;
  panel: PanelState;
  /** Its riff: its default pattern's notes. */
  phrase: Phrase;
  /** Its default pattern, where that plays more than its riff (a part B, or mod lanes: `playedDefault`). */
  pattern: Pattern | null;
  /** The effects it comes with: its own, or its default pattern's. */
  fx: PatternFx | null;
}

/** The patch, or null for one the viewer is not served: the same answer as for one that does not exist. */
export async function getPatchToPlay(
  synthId: string,
  slug: string,
  scope: CatalogueScope
): Promise<PatchToPlay | null> {
  const def = getSynthDef(synthId);
  const served = def ? await getServedSound(synthId, slug, scope) : null;
  if (!def || !served) return null;
  const { preset } = served;
  const row = await prisma.synthSound.findFirst({
    where: { synthId, slug },
    select: { patterns: { ...PLACES, where: { pattern: ENABLED } } },
  });
  const head = parsedHeadOf(row?.patterns ?? [])?.pattern ?? null;
  return {
    synthId,
    slug,
    name: preset.name,
    panel: presetState(def, preset),
    phrase: preset.phrase,
    pattern: head && playedDefault(head) ? head : null,
    fx: preset.fx ?? head?.fx ?? null,
  };
}
