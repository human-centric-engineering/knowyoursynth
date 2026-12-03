import type { LessonSynth } from '@/components/app/learn/lesson-page';
import { getListedSynthDesign } from '@/lib/app/catalogue/read';
import { LESSON_MAPS } from '@/lib/app/learn/maps';
import { getSynthDef } from '@/lib/app/synths/defs';
import { logger } from '@/lib/logging';

/**
 * The synths the lesson's picker lists (`f-learn` t-376), read on the server: every synth with a lesson map, by its
 * name and its panel's design. Only these few facts go to the browser; the definition is fetched there.
 *
 * A synth the catalogue does not list is drawn neutral, its maker's marks shown only where approved. So is one whose
 * design could not be read (logged): the lesson needs nothing else from the tables, so it is still served.
 */
export async function lessonSynths(): Promise<LessonSynth[]> {
  const out: LessonSynth[] = [];
  for (const map of LESSON_MAPS) {
    const def = getSynthDef(map.synthId);
    if (!def) continue;
    const design =
      (await getListedSynthDesign(def.id).catch((err: unknown) => {
        logger.error(
          'Sound design lesson: the panel design could not be read, drawn neutral',
          err,
          {
            synthId: def.id,
          }
        );
        return null;
      })) ?? 'neutral';
    out.push({ id: def.id, name: def.name, maker: def.maker, design });
  }
  return out;
}
