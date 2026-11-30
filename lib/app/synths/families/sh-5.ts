/**
 * The SH-5 family's map (t-359): the Roland SH-5 and Behringer's MS-5, which reproduces its circuit. The two share
 * every control id (`defs/sh5-kit.ts`). What differs: VCO-1's pulse-width switch, which on the MS-5 has no LFO-1
 * sawtooth, and the SH-5's mono output. TUNE's and the attack sliders' wider ranges on the MS-5 are clamped on the
 * way to the SH-5 by the translation itself.
 */
import type { FamilyMap } from '@/lib/app/synths/families/translate';

export const SH_5_FAMILY: FamilyMap = {
  family: 'sh-5',
  links: [
    {
      from: 'sh-5',
      to: 'ms-5',
      controls: {
        'vco1.pw_src': {
          options: {
            saw: {
              to: 'tri',
              lost: 'The MS-5’s VCO-1 pulse-width switch has no LFO-1 sawtooth: LFO-2’s triangle is its nearest, a sweep that rises and falls rather than rising and snapping back',
            },
          },
        },
      },
      lacks: { 'j.outMono': 'The MS-5 has no mono output, only its left and right pair' },
    },
    { from: 'ms-5', to: 'sh-5' },
  ],
};
