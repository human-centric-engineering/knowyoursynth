/**
 * The Dark Energy family's map (t-423, t-424, t-425): Doepfer's three versions. Their definitions are built from one kit
 * (`defs/dark-energy-kit.ts`), so what two of them share has the same id. XFM runs 0 to 10 on the first and −5 to 5 on the
 * others, where each side of the centre covers what the first one's whole travel does, so its numbers are halved going
 * forward and doubled coming back. A shape the other version lacks goes to its sawtooth.
 */
import type { ControlRule, FamilyMap } from '@/lib/app/synths/families/translate';

const NO_LFM = (name: string): string =>
  `The ${name} has no LFM: its oscillator does not reach the filter’s cutoff`;
const NO_MODE = 'The first Dark Energy has no MODE: its filter is always a low-pass';
const NO_RESET = (name: string): string =>
  `The ${name} has no reset sockets: its LFOs always run free`;
const NO_OUTPUTS =
  'The Dark Energy III has no LFO1 or Envelope output: its two reset sockets take their place';

const TRIANGLE: ControlRule = {
  options: {
    triangle: { to: 'saw', lost: 'The Dark Energy II has no triangle: its sawtooth is brighter' },
  },
};
const INVERTED = (name: string): ControlRule => ({
  options: {
    clipped_inverted_saw: {
      to: 'saw',
      lost: `The ${name} has no clipped, inverted sawtooth: its own is the plain one`,
    },
  },
});

export const DARK_ENERGY_FAMILY: FamilyMap = {
  family: 'dark-energy',
  links: [
    {
      from: 'dark-energy',
      to: 'dark-energy-ii',
      controls: { 'vcf.xfm': { scale: 0.5 }, 'vco.wave': TRIANGLE },
      lacks: { 'vcf.lm': NO_LFM('Dark Energy II') },
    },
    {
      from: 'dark-energy',
      to: 'dark-energy-iii',
      controls: { 'vcf.xfm': { scale: 0.5 } },
      lacks: {
        'vcf.lm': NO_LFM('Dark Energy III'),
        'j.lfo1_out': NO_OUTPUTS,
        'j.env_out': NO_OUTPUTS,
      },
    },
    {
      from: 'dark-energy-ii',
      to: 'dark-energy',
      controls: { 'vcf.xfm': { scale: 2 }, 'vco.wave': INVERTED('first Dark Energy') },
      lacks: { 'vcf.mode': NO_MODE },
    },
    {
      from: 'dark-energy-ii',
      to: 'dark-energy-iii',
      controls: { 'vco.wave': INVERTED('Dark Energy III') },
      lacks: { 'j.lfo1_out': NO_OUTPUTS, 'j.env_out': NO_OUTPUTS },
    },
    {
      from: 'dark-energy-iii',
      to: 'dark-energy',
      controls: { 'vcf.xfm': { scale: 2 } },
      lacks: { 'vcf.mode': NO_MODE, 'j.lfo*_reset': NO_RESET('first Dark Energy') },
    },
    {
      from: 'dark-energy-iii',
      to: 'dark-energy-ii',
      controls: { 'vco.wave': TRIANGLE },
      lacks: { 'j.lfo*_reset': NO_RESET('Dark Energy II') },
    },
  ],
};
