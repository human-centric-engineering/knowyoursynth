/**
 * A synth's "Unusual on…" notes, as served. Apart from `read.ts` because the tutor's tools read them too, and the seeds
 * load those tools: `read.ts` brings the sign-in configuration with it. It does not ask who is reading; the caller has
 * already checked they may play the synth.
 */
import { prisma } from '@/lib/db/client';
import { logger } from '@/lib/logging';
import { noteTargets } from '@/lib/app/catalogue/data';
import type { AppSynthDef } from '@/lib/app/synths/defs';

/**
 * The "Unusual on…" notes among a synth's note rows, by the id of what each is about. A note is checked against the
 * definition as a sound is: one on something the synth no longer has is left out rather than attached to nothing.
 */
export function servedUnusual(
  def: AppSynthDef,
  rows: readonly { kind: string; target: string | null; text: string }[]
): Record<string, string> {
  const targets = noteTargets(def);
  const unusual: Record<string, string> = {};
  for (const n of rows) {
    if (n.kind !== 'UNUSUAL' || !n.target) continue;
    if (targets.has(n.target)) unusual[n.target] = n.text;
    else
      logger.error('catalogue: unusual note on something the synth does not have, not served', {
        synthId: def.id,
        target: n.target,
      });
  }
  return unusual;
}

/** One synth's "Unusual on…" notes alone, by the id of the control, jack or section each is about: for the tutor. */
export async function getUnusualNotes(def: AppSynthDef): Promise<Record<string, string>> {
  const rows = await prisma.synthNote.findMany({
    where: { synthId: def.id, kind: 'UNUSUAL' },
    orderBy: { order: 'asc' },
    select: { kind: true, target: true, text: true },
  });
  return servedUnusual(def, rows);
}
