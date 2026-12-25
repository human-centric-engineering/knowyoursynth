/** The proportions of a synth's panel, for a picture's place to be kept before it arrives. No database, no session. */
import { getSynthDef } from '@/lib/app/synths/defs';
import { layoutDef } from '@/lib/app/synths/lib/layout';
import { faceView } from '@/lib/app/synths/lib/patch';

interface Size {
  width: number;
  height: number;
}

/** Worked out once for each synth: a definition does not change while the app runs. */
const sizes = new Map<string, Size | null>();

/** The proportions of a synth's panel, as its pictures are drawn; null for one the app has no definition for. */
export function panelSize(synthId: string): Size | null {
  const held = sizes.get(synthId);
  if (held !== undefined) return held;
  const def = getSynthDef(synthId);
  const face = def && faceView(layoutDef(def));
  const size = face ? { width: Math.round(face.w), height: Math.round(face.h) } : null;
  sizes.set(synthId, size);
  return size;
}
