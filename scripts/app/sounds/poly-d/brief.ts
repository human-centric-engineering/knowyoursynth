/**
 * The Poly D's brief (`f-library-blueprint` t-507): a Model D whose oscillators can each take a note. Chords, stacks and
 * lines that pass from one oscillator to the next are what it adds to the family, with a chorus and a distortion of its
 * own. Its keyboard's 32-step sequencer is not in the app, so its songs are the app's.
 */
import { chordOf, num, rides, type Brief, type Played } from '@/scripts/app/sounds/brief-kit';

const mode = (p: Played, is: string): boolean => p.values['voice.mode'] === is;

const OSCS = [1, 2, 3, 4];

/**
 * Whether the oscillators that sound differ in wave or octave, so each note of a line has its own tone.
 * With OSC 4 CONTROL off, oscillator 4 is a drone and never takes a key.
 */
const mixedOscillators = (p: Played): boolean => {
  const keyed = OSCS.filter((n) => n < 4 || p.values['osc4.kbd'] !== false);
  const on = keyed.filter((n) => p.values[`mix.osc${n}On`] === true && num(p, `mix.osc${n}`) > 0);
  const tones = on.map((n) => `${p.values[`osc${n}.wave`]}/${p.values[`osc${n}.range`]}`);
  return new Set(tones).size > 1;
};

/** Oscillator 4 on the modulation bus, which only the mod wheel brings in. */
const osc4Modulates = (p: Played): boolean =>
  p.values['mod.srcA'] === 'osc4' &&
  num(p, 'mod.mix') < 10 &&
  (p.values['mod.toOsc'] === true || p.values['mod.toFilter'] === true) &&
  rides(p, '@wheel');

export const BRIEF: Brief = {
  abilities: [
    {
      name: 'Four notes through one filter',
      why: 'POLY gives each key an oscillator, and one ladder filter and contour open for them all: a chord that speaks as one voice.',
      used: (p) => mode(p, 'poly') && !p.arpeggiating && chordOf(p) >= 4,
    },
    {
      name: 'A different oscillator for every note',
      why: 'In POLY each new key takes the next oscillator. Set them to different waves or octaves and a plain line changes tone as it goes.',
      used: (p) => mode(p, 'poly') && mixedOscillators(p),
    },
    {
      name: 'Unison that splits',
      why: 'UNI puts all four on one key and shares them out as more are held: a huge lead that becomes a duet.',
      used: (p) => mode(p, 'uni'),
    },
    {
      name: 'The arpeggiator',
      why: 'Eight orders over one or two octaves, from a held chord. A Model D has none.',
      used: (p) => p.arpeggiating,
    },
    {
      name: 'Its own distortion',
      why: 'After the amplifier, so a chord growls against itself and a lead sustains like a fuzz guitar.',
      used: (p) => p.values['fx.distOn'] === true,
    },
    {
      name: 'The high-pass ladder',
      why: 'The filter turned over: thin chords and reeds with the bottom taken out.',
      used: (p) => p.values['filter.mode'] === 'hp',
    },
    {
      name: 'Oscillator 4 as a modulator',
      why: 'Clang, growl or a second LFO on the mod wheel, with three oscillators still sounding.',
      used: osc4Modulates,
    },
  ],
  mix: {
    lead: [0.14, 0.2],
    keys: [0.12, 0.18],
    bass: [0.1, 0.15],
    pad: [0.1, 0.15],
    seq: [0.1, 0.16],
    pluck: [0.05, 0.1],
    brass: [0.04, 0.08],
    strings: [0.04, 0.08],
  },
  ownEffects: ['Chorus', 'Distortion'],
  rides: ['filter.cutoff', 'filter.emphasis', 'filter.contour', 'fenv.decay', '@wheel', 'fx.dist'],
  leaveOut: [
    'Chords whose notes swell apart: they share one filter and one amplifier.',
    'Chords of more than four notes: it has four oscillators.',
    'Modulation that is always on: the mod wheel is its only depth, and starts at rest.',
  ],
  // Eight researched parts suit its patches, where the other libraries have thirty or more, so nearly all its library
  // patterns are songs written for it; and the mod wheel is its only modulation, heard only where a lane moves it
  targets: { twoPart: [0.5, 0.8], lanes: [0.25, 0.5] },
};
