/**
 * Cre8audio West Pest signal routing, projected from its spec (`.context/app/synth-data/west-pest/west-pest.synth.json`,
 * 0.13.0) by the builder the pair share (`routing/cre8audio-voice.ts`).
 */
import type { SynthRouting } from '@/lib/app/synths/contract';
import { cre8audioRouting } from '@/lib/app/synths/routing/cre8audio-voice';

export const routing: SynthRouting = cre8audioRouting('west-pest');
