/**
 * The Minimoog's effects (`f-library-blueprint` t-489), timed to each sound's default pattern. See
 * `.context/app/patch-effects.md`.
 */
import type { PatternFx } from '@/lib/app/sequencer/pattern';
import { voiced } from '@/scripts/app/sounds/effects-kit';

export const EFFECTS: Record<string, PatternFx> = {
  'mm-late-bloom': voiced(76, { echo: [0.75, 0.34, 0.2], room: [2.8, 0.26] }),
  'mm-talking-bass': voiced(140, { drive: [0.2, 4000], room: [1.2, 0.12] }),
  'mm-glass-to-iron': voiced(104, { echo: [0.75, 0.38, 0.22], room: [3, 0.28] }),
  'mm-falling-drums': voiced(112, { echo: [0.75, 0.25, 0.14], room: [1.6, 0.22] }),
  'mm-string-bender': voiced(108, {
    drive: [0.25, 5000],
    echo: [0.5, 0.28, 0.18],
    room: [1.8, 0.2],
  }),
  'mm-light-touch': voiced(98, { chorus: [0.6, 0.3], room: [1, 0.14] }),
  'mm-own-medicine': voiced(118, { room: [1.4, 0.16] }),
  'mm-one-finger-anthem': voiced(126, { chorus: [0.5, 0.3], room: [2.6, 0.26] }),
  'open-buzz-bass': voiced(128, { chorus: [0.4, 0.35], room: [1.2, 0.14] }),
};
