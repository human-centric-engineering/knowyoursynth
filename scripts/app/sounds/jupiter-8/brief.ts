/** The Jupiter-8's brief (`f-library-blueprint`): chords, and an arpeggio under a line. */
import { chordOf, num, rides, type Brief } from '@/scripts/app/sounds/brief-kit';

export const BRIEF: Brief = {
  abilities: [
    {
      name: 'Chords of four notes or more',
      why: 'Eight voices: progressions and voicings, where a Model D has one line.',
      used: (p) => chordOf(p) >= 4,
    },
    {
      name: 'Split and dual',
      why: 'SPLIT holds an arpeggio in the lower half under a line in the upper, and DUAL stacks two on every key. Both halves play the one panel here, so never two different sounds.',
      used: (p) => ['split', 'dual'].includes(String(p.values['kbd.keyMode'])),
    },
    {
      name: 'The arpeggiator',
      why: 'A held chord becomes a part of its own.',
      used: (p) => p.values['arp.mode'] !== 'off',
    },
    {
      name: 'Moving pulse width',
      why: 'One oscillator that shimmers like an ensemble, with no chorus.',
      used: (p) => num(p, 'pwm.amount') > 0 && p.values['pwm.mode'] !== 'manual',
    },
    {
      name: 'Cross modulation and sync',
      why: 'Bells and metal, and the tearing sync lead, in chords.',
      used: (p) => num(p, 'vco1.xmod') > 0 || p.values['vco2.sync'] === true,
    },
    {
      name: 'The high-pass filter',
      why: 'Thins a pad so it sits over a bass.',
      used: (p) => num(p, 'hpf.cutoff') > 0,
    },
    {
      name: 'Slow lanes over held chords',
      why: 'A hand opening the filter over eight bars, not over one note.',
      used: (p) => rides(p, 'vcf.cutoff', 'vcf.res', 'pwm.amount', 'hpf.cutoff') && chordOf(p) >= 3,
    },
  ],
  mix: {
    pad: [0.18, 0.28],
    keys: [0.12, 0.2],
    brass: [0.08, 0.15],
    strings: [0.06, 0.12],
    lead: [0.08, 0.15],
    seq: [0.08, 0.15],
  },
  ownEffects: [],
  rides: ['vcf.cutoff', 'vcf.res', 'pwm.amount', 'hpf.cutoff'],
  leaveOut: ['Acid lines and sub basses: other synths here do them better.'],
  // Its riffs are progressions of two or four bars, so where a Model D patch has a longer pattern, one of these has a
  // part B.
  targets: { twoPart: [0.25, 0.6] },
};
