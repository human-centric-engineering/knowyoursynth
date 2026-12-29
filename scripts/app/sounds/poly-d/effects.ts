/**
 * The Poly D's effects (`f-library-blueprint` t-507), timed to each sound's default pattern: every patch is here once, in
 * `EFFECTS` or, left dry on purpose, in `DRY` with why. Its own chorus and distortion come first, so a patch that has
 * them on gets neither from the rack. See `.context/app/patch-effects.md`.
 */
import type { PatternFx } from '@/lib/app/sequencer/pattern';
import { voiced } from '@/scripts/app/sounds/effects-kit';

export const EFFECTS: Record<string, PatternFx> = {
  // ── The ten for the first listen ──
  'pd-chorus-pad': voiced(70, { room: [3.8, 0.3] }),
  'pd-hanging-chords': voiced(84, { echo: [0.75, 0.3, 0.16], room: [2.4, 0.22] }),
  'pd-gospel-organ': voiced(72, { room: [2.8, 0.26] }),
  'pd-airy-hp-chords': voiced(68, { echo: [0.75, 0.35, 0.18], room: [4.2, 0.34] }),
  'pd-round-robin': voiced(118, { echo: [0.75, 0.35, 0.2], room: [1.4, 0.16] }),
  'pd-uni-duo-lead': voiced(92, { echo: [0.75, 0.3, 0.18], room: [2, 0.2] }),
  'pd-rotating-arp': voiced(112, { echo: [0.75, 0.38, 0.2], room: [2.2, 0.2] }),
  'pd-heart-of-glass-seq': voiced(112, {
    chorus: [0.5, 0.3],
    echo: [0.75, 0.3, 0.16],
    room: [1.4, 0.16],
  }),
  'pd-dist-chords': voiced(96, { room: [1.6, 0.2] }),
  'pd-osc4-wobble': voiced(90, { drive: [0.2, 3600], room: [0.9, 0.1] }),
};

export const DRY: Record<string, string> = {};
