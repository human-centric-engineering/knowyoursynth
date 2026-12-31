/**
 * The Pro-800's brief (`f-library-blueprint` t-517), from its definition's `toEngine()`: eight voices of the Prophet-600
 * kind, two oscillators each, Poly-Mod inside every voice, one LFO for all and no effects of its own.
 */
import { chordOf, num, type Brief, type Played } from '@/scripts/app/sounds/brief-kit';

const lit = (p: Played, ...ids: string[]): number =>
  ids.filter((id) => p.values[id] === true).length;
const WAVES_A = ['osc1.saw', 'osc1.tri', 'osc1.pulse'];
const WAVES_B = ['osc2.saw', 'osc2.tri', 'osc2.pulse'];
/** Oscillator B at the speed of a note, whatever its level: Poly-Mod takes it before the mixer. */
const shakes = (p: Played): boolean => num(p, 'pmod.oscb') > 0 && lit(p, ...WAVES_B) > 0;
const hearsA = (p: Played): boolean => num(p, 'osc1.level') > 0;
const hearsB = (p: Played): boolean => num(p, 'osc2.level') > 0;

export const BRIEF: Brief = {
  abilities: [
    {
      name: 'Poly-Mod bells',
      why: 'OSC B shakes OSC A’s pitch inside each voice, so whole chords can ring like metal or glass.',
      used: (p) => shakes(p) && p.values['pmod.freqA'] === true && hearsA(p),
    },
    {
      name: 'Poly-Mod on the filter',
      why: 'OSC B shakes the cutoff instead: a snarl or a vowel that leaves the pitch alone.',
      used: (p) => shakes(p) && p.values['pmod.filter'] === true,
    },
    {
      name: 'Sync swept by the envelope',
      why: 'The filter’s envelope drags OSC A while OSC B holds the note, on one voice or on a whole chord.',
      used: (p) =>
        p.values['osc1.sync'] === true &&
        p.values['pmod.freqA'] === true &&
        num(p, 'pmod.env') !== 0 &&
        hearsA(p),
    },
    {
      name: 'Waves stacked on one oscillator',
      why: 'The wave switches add up, so two oscillators can sound as six.',
      used: (p) => (hearsA(p) && lit(p, ...WAVES_A) > 1) || (hearsB(p) && lit(p, ...WAVES_B) > 1),
    },
    {
      name: 'Chords for two hands',
      why: 'Eight voices, so five to eight notes at once where most of its kind stop at four or six.',
      used: (p) => p.values['voice.unison'] !== true && chordOf(p) >= 5,
    },
    {
      name: 'Glide on chords',
      why: 'Every voice slides by itself, from the last note it played: chords smear into each other.',
      used: (p) => num(p, 'glide.time') > 0 && p.values['voice.unison'] !== true && chordOf(p) >= 3,
    },
    {
      name: 'Eight voices on one note',
      why: 'UNISON puts sixteen oscillators on one key, for leads and basses as wide as they get.',
      used: (p) => p.values['voice.unison'] === true,
    },
    {
      name: 'Two pulse widths moving',
      why: 'One LFO moves the width of both oscillators at once, its own stand-in for a chorus.',
      used: (p) =>
        p.values['lfo.pw'] === true &&
        num(p, 'lfo.amount') > 0 &&
        ((p.values['osc1.pulse'] === true && hearsA(p)) ||
          (p.values['osc2.pulse'] === true && hearsB(p))),
    },
  ],
  mix: {
    lead: [0.12, 0.2],
    keys: [0.12, 0.2],
    pad: [0.1, 0.18],
    bass: [0.08, 0.15],
    seq: [0.06, 0.12],
    brass: [0.06, 0.12],
    strings: [0.04, 0.09],
    pluck: [0.04, 0.09],
  },
  ownEffects: [],
  rides: [
    'vcf.cutoff',
    'vcf.res',
    'vcf.env',
    'fenv.decay',
    'fenv.attack',
    'aenv.decay',
    'aenv.release',
    'pmod.env',
    'pmod.oscb',
    'lfo.amount',
    'lfo.rate',
    'osc1.pw',
    'osc2.fine',
    'glide.time',
    'noise.level',
  ],
  leaveOut: [
    'Chords in UNISON: all eight voices go to one key here, though the real one can hold a chord on them.',
    'A bass under a pad in one patch: it has no split and no layers.',
    'Two modulations at two speeds: it has one LFO.',
    'An arpeggio at any tempo but 120, or over two octaves: here its clock and its range are fixed.',
    'The mod wheel, which adds to INITIAL AMOUNT: a lane rides the knob instead.',
  ],
  // Eight researched parts suit its patches, where other libraries have thirty or more, so nearly all its library
  // patterns are songs written for it
  targets: { twoPart: [0.6, 0.85] },
};
