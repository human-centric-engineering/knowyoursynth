/**
 * The SH-101 family's map (t-275): the Roland SH-101 and Behringer's MS-1, which recreates it. The two share the ids of
 * every control they both have (`defs/sh-101-kit.ts`).
 *
 * To the MS-1: AUTO portamento becomes ON, since the first MS-1's switch is only OFF or ON, and the arpeggiator's three
 * buttons become its ARP button, with the order going across as the nearest the MS-1 has. Its speed does not carry: on
 * the SH-101 it is the LFO's, on the MS-1 TEMPO's. To the SH-101: the MS-1's additions have nowhere to go, and are
 * named. The LFO RATE slider carries by position, which is the same speed only with the MS-1's range switch on L.
 */
import type { FamilyMap } from '@/lib/app/synths/families/translate';

export const SH_101_FAMILY: FamilyMap = {
  family: 'sh-101',
  links: [
    {
      from: 'sh-101',
      to: 'ms-1',
      controls: {
        'porta.mode': {
          options: {
            auto: {
              to: 'on',
              lost: 'The MS-1’s GLIDE switch has no AUTO: every note glides, not only joined ones',
            },
          },
        },
        'arp.mode': {
          to: 'arp.on',
          options: {
            down: {
              to: 'on',
              lost: 'Set the order with STEP ►: the MS-1’s ARP button starts on up',
            },
            up_down: {
              to: 'on',
              lost: 'Set the order with STEP ►: the MS-1 has down and up, not up and down',
            },
            up: { to: 'on', lost: 'The MS-1’s arpeggiator runs at TEMPO, not at the LFO’s speed' },
          },
        },
      },
    },
    {
      from: 'ms-1',
      to: 'sh-101',
      controls: {
        'arp.on': {
          to: 'arp.mode',
          options: {
            on: {
              to: 'up',
              lost: 'The SH-101 has three orders, and its arpeggiator runs at the LFO’s speed',
            },
            latched: {
              to: 'up',
              lost: 'The SH-101’s arpeggiator latches with HOLD, and runs at the LFO’s speed',
            },
          },
        },
      },
      lacks: {
        'lfo.range': 'The SH-101’s LFO has one range, 0.1 to 30 Hz',
        'mix.tri': 'The SH-101 has no triangle wave',
        'mix.ext': 'The SH-101 has no audio input',
        'j.ext_audio': 'The SH-101 has no audio input',
        'vcf.fm_*': 'The SH-101 has no filter FM',
        'kbd.accent': 'The SH-101 has no accent',
        'arp.order': 'The SH-101’s arpeggiator has three orders, on its three buttons',
        'seq.tempo': 'The SH-101’s arpeggiator runs at LFO/CLK RATE, not at a tempo of its own',
        'j.vcf_cv': 'The SH-101 has no voltage input for its filter',
        'j.velocity_out': 'The SH-101’s keys do not sense how hard they are struck',
      },
    },
  ],
};
