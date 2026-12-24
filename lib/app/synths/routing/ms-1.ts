/**
 * Behringer MS-1 signal routing, projected from its spec (`.context/app/synth-data/ms-1/ms-1.synth.json`, 0.13.0) by the
 * builder the SH-101 and the MS-1 share (`routing/sh-101-voice.ts`).
 */
import type { SynthRouting } from '@/lib/app/synths/contract';
import { sh101Routing } from '@/lib/app/synths/routing/sh-101-voice';

export const routing: SynthRouting = sh101Routing('ms-1');
