import { engineOf } from '@/lib/app/synths/lib/predict';
import { voicesOf } from '@/lib/app/synths/lib/soundkind';
import type { TutorPanel } from '@/lib/app/tutor/panel';

/** How many notes the patch plays at once as it is set, or null when the panel cannot be made into a sound. */
export function voicesNow({ def, values, cables }: TutorPanel): number | null {
  try {
    return voicesOf(
      engineOf(
        def,
        values,
        cables.map(([from, to]) => ({ from, to })),
        0
      )
    );
  } catch {
    return null; // the panel reports what it cannot play
  }
}
