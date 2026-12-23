/**
 * `VcaParams.law`: how a VCA turns its control voltage into gain. Apart from the engine because the panel's live pointer
 * reads it too (`lib/live-pointer.ts`), on the main thread.
 */
import type { VcaParams } from '@/lib/app/synths/contract';

/** `'exp'`: 40 dB between a sliver of control voltage and all of it (reasoned; makers rarely say). */
const VCA_EXP = Math.LN10 * 2;

/** The gain of a VCA whose control voltage, all its sources together, stops at unity. */
export function vcaGainAt(law: NonNullable<VcaParams['law']>, cv: number): number {
  const x = cv > 1 ? 1 : cv;
  if (law === 'exp') return (Math.exp(VCA_EXP * x) - 1) / (Math.exp(VCA_EXP) - 1);
  // −90 dB at nothing up to −20 dB at a tenth, and linear from there; nothing at all is silence
  if (law === 'toe' && x < 0.1) return x <= 0 ? 0 : Math.pow(10, 35 * x - 4.5);
  return x;
}
