/**
 * The D MINI's effects (`f-library-blueprint` t-510), timed to each sound's default pattern: every patch is here once, in
 * `EFFECTS` or, left dry on purpose, in `DRY` with why. It has none of its own. See `.context/app/patch-effects.md`.
 */
import type { PatternFx } from '@/lib/app/sequencer/pattern';
import { voiced } from '@/scripts/app/sounds/effects-kit';

const LOW = 'It is all low end: an echo or a room blurs it, and a chorus thins it.';

export const EFFECTS: Record<string, PatternFx> = {
  // ── The first fourteen ──
  'dmini-squelch-line': voiced(126, { drive: [0.2, 5000], echo: [0.75, 0.3, 0.16] }),
  'dmini-fifths-lead': voiced(96, { echo: [0.75, 0.32, 0.2], room: [2.4, 0.22] }),
  'dmini-unison-lead': voiced(104, { echo: [0.75, 0.35, 0.22], room: [2, 0.2] }),
  'dmini-three-note-pad': voiced(70, { chorus: [0.3, 0.45], room: [4, 0.32] }),
  'dmini-sweeping-pad': voiced(66, { chorus: [0.25, 0.4], room: [4.4, 0.32] }),
  'dmini-octave-organ': voiced(108, { chorus: [5, 0.25], room: [1.4, 0.18] }),
  'dmini-poly-pluck': voiced(118, {
    chorus: [0.5, 0.3],
    echo: [0.75, 0.32, 0.2],
    room: [1.6, 0.18],
  }),
  'dmini-ring-bells': voiced(80, { echo: [0.75, 0.3, 0.16], room: [3.6, 0.34] }),
  'dmini-ring-growl': voiced(98, { drive: [0.25, 4200], room: [0.9, 0.12] }),
  'dmini-random-bleeps': voiced(100, { echo: [0.75, 0.4, 0.24], room: [2.6, 0.26] }),
  'dmini-saw-zap': voiced(120, { echo: [0.75, 0.4, 0.24], room: [1.8, 0.2] }),
  'dmini-breathy-flute': voiced(84, { room: [2.6, 0.3] }),
  'dmini-brass-swell': voiced(116, { chorus: [0.5, 0.3], room: [1.6, 0.2] }),

  // ── From the Model D ──
  'popping-pluck': voiced(120, { echo: [0.75, 0.25, 0.16], room: [1.2, 0.16] }),
  'kids-indie-lead': voiced(123, {
    chorus: [0.5, 0.35],
    echo: [0.75, 0.3, 0.18],
    room: [1.8, 0.2],
  }),

  // ── Its own ──
  'dmini-anchor-and-kite': voiced(92, { room: [2.2, 0.26] }),
  'dmini-side-door': voiced(124, {
    chorus: [0.4, 0.3],
    echo: [0.75, 0.38, 0.22],
    room: [1.8, 0.2],
  }),
  'dmini-one-finger-riff': voiced(132, { drive: [0.3, 3800], room: [1.2, 0.16] }),
  'dmini-sweet-and-sour': voiced(84, { echo: [0.75, 0.3, 0.14], room: [4, 0.36] }),
  'dmini-loaded-dice': voiced(120, {
    chorus: [0.3, 0.35],
    echo: [0.75, 0.4, 0.2],
    room: [2.6, 0.24],
  }),
  'dmini-turned-while-recording': voiced(122, { echo: [0.75, 0.38, 0.2], room: [1.4, 0.16] }),
};

export const DRY: Record<string, string> = {
  'dmini-unison-bass': LOW,
  'seq-pulse':
    'It is meant to be tight: an echo or a room would fill the stops that make its rhythm.',
  'dmini-two-for-one':
    'Its echo is already in it: each key plays twice, and another repeat would muddle which note comes first.',
};
