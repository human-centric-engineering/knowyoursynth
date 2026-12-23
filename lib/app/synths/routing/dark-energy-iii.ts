/**
 * Doepfer Dark Energy III signal routing, projected from its spec
 * (`.context/app/synth-data/dark-energy-iii/dark-energy-iii.synth.json`, 0.13.0) by the builder the three versions share
 * (`routing/dark-energy-voice.ts`).
 */
import type { SynthRouting } from '@/lib/app/synths/contract';
import { darkRouting } from '@/lib/app/synths/routing/dark-energy-voice';

export const routing: SynthRouting = darkRouting('dark-energy-iii');
