/**
 * The Jupiter-6's brief (`f-library-blueprint` t-511): six voices that will do two jobs at once, and oscillators and a
 * filter that will do what the Jupiter-8's cannot.
 */
import { chordOf, num, type Brief, type Played } from '@/scripts/app/sounds/brief-kit';

/** Middle C, where the keyboard splits: C4 and up is the upper half. */
const SPLIT_AT = 60;
const TWELVE_UP = 12;

const lit = (p: Played, ...ids: string[]): number =>
  ids.filter((id) => p.values[id] === true).length;
const hearsVco1 = (p: Played): boolean => num(p, 'mix.balance') < 10;
const hearsVco2 = (p: Played): boolean => num(p, 'mix.balance') > 0;
const crossMod = (p: Played): boolean => num(p, 'vco1.xmod') > 0 || num(p, 'vco1.xmodEnv') > 0;
/** VCO-2 is at LOW, below the keyboard's reach: its RANGE has 12 steps there. */
const vco2Low = (p: Played): boolean => num(p, 'vco2.range') < TWELVE_UP;

export const BRIEF: Brief = {
  abilities: [
    {
      name: 'Waves stacked on one oscillator',
      why: 'Its wave buttons add up, like an organ’s stops, where the Jupiter-8 has you choose one. PULSE beats SQUARE, so those two never count as a pair.',
      used: (p) =>
        (hearsVco1(p) &&
          lit(p, 'vco1.tri', 'vco1.saw') + (lit(p, 'vco1.pulse', 'vco1.square') > 0 ? 1 : 0) > 1) ||
        (hearsVco2(p) && lit(p, 'vco2.tri', 'vco2.saw', 'vco2.pulse', 'vco2.noise') > 1),
    },
    {
      name: 'High-pass and band-pass',
      why: 'Two filter buttons, three filters: thin pads, vowels, whistles, and a groove with its floor taken out.',
      used: (p) => p.values['vcf.hpf'] === true,
    },
    {
      name: 'Sync, either way round',
      why: 'VCO-2 tears against VCO-1, or VCO-1 against VCO-2, which leaves cross mod free to work on the one that is locked.',
      used: (p) =>
        p.values['vco.sync12'] === true
          ? hearsVco2(p)
          : p.values['vco.sync21'] === true && hearsVco1(p),
    },
    {
      name: 'Cross mod for bells and metal',
      why: 'VCO-2 shakes VCO-1 at the speed of a note, with an envelope to make only the strike clang.',
      used: (p) => crossMod(p) && !vco2Low(p) && hearsVco1(p),
    },
    {
      name: 'VCO-2 as an LFO in every voice',
      why: 'At LOW it leaves the keyboard and wobbles its own voice through cross mod: six vibratos out of step, where LFO-1 moves every voice together.',
      used: (p) => crossMod(p) && vco2Low(p) && hearsVco1(p),
    },
    {
      name: 'A split keyboard',
      why: 'Four voices for one hand and two for the other, or two solo synths side by side. Both halves play the one panel here.',
      used: (p) =>
        p.values['kbd.keyMode'] !== 'whole' &&
        p.sound.phrase.steps.some(([, n]) => n < SPLIT_AT) &&
        p.sound.phrase.steps.some(([, n]) => n >= SPLIT_AT),
    },
    {
      name: 'UNISON on chords',
      why: 'Two voices a key and twelve oscillators on three keys, so the music is written in three parts.',
      used: (p) =>
        p.values['voice.assign'] === 'unison' && p.values['voice.solo'] !== true && chordOf(p) >= 2,
    },
  ],
  mix: {
    keys: [0.16, 0.26],
    lead: [0.1, 0.18],
    bass: [0.1, 0.17],
    pad: [0.1, 0.17],
    seq: [0.08, 0.14],
    strings: [0.04, 0.09],
    brass: [0.03, 0.08],
    wind: [0.03, 0.08],
  },
  ownEffects: [],
  rides: [
    'vcf.freq',
    'vcf.res',
    'vcf.env',
    'vcf.lfo',
    'vco2.range',
    'vcomod.env',
    'vco1.xmod',
    'vco1.xmodEnv',
    'pwm.depth',
    'voice.detune',
    'out.balance',
    'glide.time',
    'vca.lfo',
  ],
  leaveOut: [
    'Two different sounds in a split: both halves play the one panel here.',
    'An arpeggio under a line in a split: the arpeggiator takes the keys of both halves.',
    'Stepped GLISSANDO: it slides smoothly here.',
    'The bender: it is no lane, and the real one sends nothing over MIDI.',
    'A fourth key in UNISON, or a seventh voice: it would cut a note off.',
  ],
};
