/**
 * Behringer CRAVE signal routing, projected from its spec (`.context/app/synth-data/crave/crave.synth.json`, 0.13.0) by
 * the builder it shares with the Moog Mother-32 it recreates (`routing/mother-32-voice.ts`).
 */
import type { SynthRouting } from '@/lib/app/synths/contract';
import { motherRouting } from '@/lib/app/synths/routing/mother-32-voice';

export const routing: SynthRouting = motherRouting('crave');
