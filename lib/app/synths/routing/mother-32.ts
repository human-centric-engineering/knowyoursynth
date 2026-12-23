/**
 * Moog Mother-32 signal routing, projected from its spec
 * (`.context/app/synth-data/mother-32/mother-32.synth.json`, 0.13.0) by the builder it shares with the Behringer CRAVE,
 * which recreates it (`routing/mother-32-voice.ts`).
 */
import type { SynthRouting } from '@/lib/app/synths/contract';
import { motherRouting } from '@/lib/app/synths/routing/mother-32-voice';

export const routing: SynthRouting = motherRouting('mother-32');
