/**
 * The SH-101's effects (`f-library-blueprint` t-520). It has none of its own, so the outboard rack is all it gets: an
 * echo or a room for lines, a chorus where one oscillator wants company, and a little drive where it is meant to be
 * dirty. Sub basses, gates and drums that live by their gaps stay dry. Timed to each sound's default pattern. See
 * `.context/app/patch-effects.md`.
 */
import type { PatternFx } from '@/lib/app/sequencer/pattern';
import { voiced } from '@/scripts/app/sounds/effects-kit';

export const EFFECTS: Record<string, PatternFx> = {
  // ── The first fifteen ──
  'sh101-pacific-bass': voiced(128, { echo: [0.75, 0.22, 0.12], room: [1.4, 0.12] }),
  'sh101-voodoo-sequence': voiced(118, { echo: [0.75, 0.35, 0.24], room: [1.6, 0.16] }),
  'sh101-worn-tape-lead': voiced(110, {
    chorus: [0.4, 0.35],
    echo: [0.75, 0.35, 0.22],
    room: [3, 0.25],
  }),
  'sh101-deep-pulse-bass': voiced(120, { room: [0.9, 0.1] }),
  'sh101-tuba': voiced(96, { room: [1.8, 0.2] }),
  'sh101-violin': voiced(76, { room: [2.8, 0.26] }),
  'sh101-synth-drum': voiced(112, { echo: [0.5, 0.25, 0.16], room: [1.3, 0.18] }),
  'sh101-jazz-organ': voiced(126, { chorus: [5, 0.25], room: [1.5, 0.18] }),
  'sh101-surf': voiced(60, { room: [4.6, 0.3] }),
  'sh101-random-filter': voiced(128, { echo: [0.75, 0.3, 0.2], room: [1.6, 0.15] }),
  'sh101-clocked-arp': voiced(120, {
    chorus: [0.6, 0.3],
    echo: [0.75, 0.32, 0.22],
    room: [2, 0.18],
  }),
  // ── Basses ──
  'sh101-garage-organ-bass': voiced(132, { room: [0.8, 0.12] }),
  'sh101-post-punk-pick': voiced(156, { chorus: [0.8, 0.35], room: [1, 0.12] }),
  'sh101-deep-house-round': voiced(122, { room: [1, 0.1] }),
  'sh101-ebm-hammer': voiced(124, { drive: [0.25, 5000], room: [0.8, 0.12] }),
  'sh101-filter-house-bass': voiced(126, { chorus: [0.5, 0.25], room: [1, 0.1] }),
  'sh101-detroit-sequence-bass': voiced(128, { echo: [0.75, 0.3, 0.18], room: [1.6, 0.14] }),
  'sh101-wow-bass': voiced(104, { chorus: [0.7, 0.3], room: [1, 0.1] }),
  'sh101-tuned-peak-bass': voiced(126, { echo: [0.75, 0.3, 0.16], room: [1.8, 0.16] }),
  'sh101-log-drum': voiced(113, { room: [1.4, 0.18] }),
  'sh101-rubber-pulse': voiced(116, { chorus: [0.6, 0.3], room: [0.9, 0.1] }),
  'sh101-two-squeezes': voiced(120, { drive: [0.22, 5000], room: [0.8, 0.1] }),
  'sh101-one-oscillator-reese': voiced(174, { drive: [0.2, 4000], room: [1.2, 0.1] }),
  'sh101-told-to-slide': voiced(124, { room: [1, 0.12] }),
  'sh101-every-note-slides': voiced(84, { room: [1.6, 0.16] }),
  'sh101-acid-by-fingers': voiced(132, { drive: [0.2, 6000], echo: [0.75, 0.3, 0.18] }),
  'sh101-warp-bass': voiced(130, { chorus: [0.4, 0.25], room: [0.9, 0.1] }),
  'sh101-one-breath': voiced(108, { chorus: [0.7, 0.25], room: [1, 0.12] }),
  'sh101-lowest-key-wins': voiced(120, { echo: [0.75, 0.3, 0.2], room: [2, 0.2] }),
  'sh101-one-finger-sixteenths': voiced(122, { chorus: [0.6, 0.3], room: [1, 0.12] }),
  'sh101-motorway-eighths': voiced(160, { echo: [0.75, 0.3, 0.16], room: [1.4, 0.14] }),
  'sh101-width-machine': voiced(132, { room: [1.8, 0.16] }),
  'sh101-random-vowels': voiced(117, { echo: [0.75, 0.25, 0.16], room: [1, 0.12] }),
  'sh101-joined-notes-share': voiced(102, {
    chorus: [0.5, 0.25],
    echo: [0.75, 0.28, 0.18],
    room: [1.6, 0.16],
  }),
  'sh101-sandpaper-bass': voiced(118, { drive: [0.24, 4500], room: [1.1, 0.12] }),
  'sh101-tick-tock-bass': voiced(106, { room: [1.4, 0.15] }),
  'sh101-throat-bass': voiced(146, { drive: [0.25, 4500], room: [1, 0.1] }),
};

/** The patches left dry, each with its reason. */
export const DRY: Record<string, string> = {
  'sh101-electric-bass':
    'An imitation of something close by: a bass guitar straight into the desk.',
  'sh101-funky-bass': 'Funk lives in its gaps, and the vowels need them clean.',
  'sh101-funny-cat': 'A small, cross animal in the same room as you.',
  'sh101-lfo-chug': 'The lesson is in the gaps between the strikes.',
  'sh101-three-floors-down': 'All low end, and the three sub waves have to be heard as they are.',
  'sh101-steppers-dub-bass': 'A sub: a room round it would only be mud.',
  'sh101-grime-square': 'Cold and bare on purpose.',
  'sh101-rave-offbeat': 'It has to be gone before the kick, and a tail would not be.',
  'sh101-disco-octaves': 'A bass player’s part, close and tight.',
  'sh101-psy-roll': 'Three clean sixteenths and a hole for the kick: any tail fills the hole.',
  'sh101-bleep-sub': 'A pure tone: its plainness is the point.',
  'sh101-boom-sine': 'All low end, and its own long fade is its tail.',
  'sh101-slurred-pocket': 'A soft bass that sits close, where the slurs can be heard.',
  'sh101-triplet-roll': 'Six strikes to the beat leave no room for a room.',
  'sh101-half-on-half-off': 'A gate is made of silences, and a tail would fill them.',
  'sh101-wobble-on-the-key': 'A sub that has to stay in the middle, dry and heavy.',
  'sh101-keys-reset-the-clock': 'The groove is in where the strikes are cut off.',
  'sh101-human-touch-bass': 'The lesson is a small difference, which effects would hide.',
  'sh101-lever-growl': 'The growl is the lever’s work, and nothing should stand in front of it.',
  'sh101-lever-dive': 'A trap sub: dry, so the fall goes all the way down.',
  'sh101-lever-wah-funk': 'A wah needs its short notes dry.',
};
