import { SH5_WAVES, sh5FamilyMap } from '@/lib/app/learn/maps/sh-5';

/**
 * The lesson on the Behringer MS-5 (`f-learn` t-378): the SH-5's map (`maps/sh-5.ts`), since the MS-5 copies the
 * SH-5's panel and voice. Only the sounds differ, carried over from the Model D's through the MS-5's own ranges: its
 * VCF starts at 35 Hz rather than 20, so the same cutoff in Hz sits lower on CUTOFF FREQ., and its attack runs to
 * 10 seconds rather than 7, so a slow attack sits lower on ATTACK.
 */
export const ms5Map = sh5FamilyMap('ms-5', 'MS-5', {
  bass: {
    wave: SH5_WAVES.saw,
    range: '16',
    cutoff: 2.8,
    res: 1.7,
    sens: 4.3,
    adsr: [0, 4.8, 3, 4.8],
    ar: [0, 4.6],
  },
  acid: {
    wave: SH5_WAVES.square,
    range: '8',
    cutoff: 2.2,
    res: 7.3,
    sens: 7.4,
    adsr: [0, 4, 0, 4],
    ar: [0, 0.9],
  },
  pluck: {
    wave: SH5_WAVES.saw,
    range: '4',
    cutoff: 3.5,
    res: 2.5,
    sens: 6.4,
    adsr: [0, 3.8, 0, 3.8],
    ar: [0, 4.7],
  },
  pad: {
    wave: SH5_WAVES.tri,
    range: '8',
    cutoff: 4.1,
    res: 1.3,
    sens: 3.2,
    adsr: [7.9, 6.8, 6, 6.8],
    ar: [8.4, 6.8],
  },
  wow: {
    wave: SH5_WAVES.square,
    range: '16',
    cutoff: 1.9,
    res: 5.1,
    sens: 8,
    adsr: [6.1, 5.2, 1, 5.2],
    ar: [0, 5],
  },
});
