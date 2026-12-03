import { lessonStart, selector, type LessonMap, type MapLinks } from '@/lib/app/learn/lesson-map';

/**
 * The lesson on the Behringer Pro-1 (`f-learn` t-378), which copies Sequential's Pro-One. It has every idea the lesson
 * teaches: two four-knob envelopes, each with its own RELEASE, and a KEYBOARD AMOUNT knob for key tracking.
 *
 * The lesson plays Oscillator B, not A: only B has a triangle. Its waves are three switches that can be on together,
 * so each lesson wave is all three set, with the pulse's width for the square and the two pulses. OCTAVE counts from 0:
 * 2 is the Model D's 8'.
 *
 * The sounds are the Model D's (`maps/model-d.ts`) carried over through the two engines' curves: the same cutoff in Hz
 * (the two CUTOFF knobs share a curve, so the Pro-1's is the Model D's plus 5), the same envelope times in seconds,
 * Amount scaled for the Pro-1's 8 octaves to the Model D's 8.5. The Pad plays a triangle, the nearest wave to the
 * Model D's shark tooth.
 */

/** Oscillator B's wave switches, and its pulse width where the pulse is on (5 is square). */
const waveB = (saw: boolean, tri: boolean, pw?: number) => ({
  'oscB.saw': saw,
  'oscB.tri': tri,
  'oscB.pulse': pw !== undefined,
  ...(pw !== undefined ? { 'oscB.pw': pw } : {}),
});

/** The LFO on the DIRECT bus, so the FILTER switch on DIRECT hears it at its AMOUNT. */
const LFO_ROUTE = { 'mod.lfoRoute': 'direct' };

/**
 * Every sound starts from this: Oscillator B alone into the filter, following the keys, nothing on the modulation
 * buses but the LFO (at AMOUNT 0), a triangle LFO, no glide, no arpeggiator, no key tracking.
 */
const QUIET = {
  'mix.oscA': 0,
  'mix.noise': 0,
  'oscA.sync': false,
  'oscB.lo': 'normal',
  'oscB.kbd': true,
  'oscB.freq': 0,
  'mod.envAmt': 0,
  'mod.oscBAmt': 0,
  ...LFO_ROUTE,
  'mod.toAFreq': 'off',
  'mod.toAPw': 'off',
  'mod.toBFreq': 'off',
  'mod.toBPw': 'off',
  'lfo.saw': false,
  'lfo.tri': true,
  'lfo.pulse': false,
  'glide.mode': 'normal',
  'arp.mode': 'off',
  'mode.repeat': false,
  'mode.drone': false,
};

const LINKS: MapLinks = {
  wave: {
    control: 'oscB.saw',
    near: 0.84,
    options: {
      tri: waveB(false, true),
      saw: waveB(true, false),
      sq: waveB(false, false, 5),
      wide: waveB(false, false, 2.9),
      narrow: waveB(false, false, 1.2),
    },
  },
  range: selector('oscB.octave', { '32': '0', '16': '1', '8': '2', '4': '3' }),
  knobs: {
    cutoff: { control: 'filter.cutoff', at: [0, 10] },
    emphasis: { control: 'filter.res', at: [0, 10] },
    amount: { control: 'filter.env', at: [0, 10] },
    filterAttack: { control: 'fenv.attack', at: [0, 10] },
    filterDecay: { control: 'fenv.decay', at: [0, 10] },
    filterSustain: { control: 'fenv.sustain', at: [0, 10] },
    loudAttack: { control: 'aenv.attack', at: [0, 10] },
    loudDecay: { control: 'aenv.decay', at: [0, 10] },
    loudSustain: { control: 'aenv.sustain', at: [0, 10] },
  },
  release: {
    filterRelease: { kind: 'knob', control: 'fenv.release', on: 6, off: 0 },
    loudRelease: { kind: 'knob', control: 'aenv.release', on: 6, off: 0 },
  },
  more: {
    oscLevel: { control: 'mix.oscB', at: [0, 10] },
    noise: { control: 'mix.noise', at: [0, 10] },
    lfoRate: { control: 'lfo.rate', at: [0, 10] },
    lfoDepth: { control: 'mod.lfoAmt', at: [0, 10] },
    lfoToFilter: { control: 'mod.toFilter', on: 'direct', off: 'off' },
    lfoRoute: LFO_ROUTE,
    glide: { control: 'glide.rate', at: [0, 10] },
    keyTrack: [{ control: 'filter.kbd', on: 10, off: 0 }],
  },
};

export const pro1Map: LessonMap = {
  synthId: 'pro-1',
  ...LINKS,
  base: lessonStart(LINKS, QUIET),
  sounds: {
    bass: {
      ...waveB(true, false),
      'oscB.octave': '1',
      'filter.cutoff': 3.4,
      'filter.res': 2,
      'filter.env': 4.3,
      'fenv.attack': 0,
      'fenv.decay': 6.5,
      'fenv.sustain': 3,
      'fenv.release': 6.2,
      'aenv.attack': 0,
      'aenv.decay': 6.4,
      'aenv.sustain': 10,
      'aenv.release': 6,
    },
    acid: {
      ...waveB(false, false, 5),
      'oscB.octave': '2',
      'filter.cutoff': 2.8,
      'filter.res': 8.6,
      'filter.env': 7.4,
      'fenv.attack': 0,
      'fenv.decay': 5.9,
      'fenv.sustain': 0,
      'fenv.release': 5.6,
      'aenv.attack': 0,
      'aenv.decay': 6.4,
      'aenv.sustain': 8,
      'aenv.release': 0,
    },
    pluck: {
      ...waveB(true, false),
      'oscB.octave': '3',
      'filter.cutoff': 4,
      'filter.res': 3,
      'filter.env': 6.4,
      'fenv.attack': 0,
      'fenv.decay': 5.8,
      'fenv.sustain': 0,
      'fenv.release': 5.5,
      'aenv.attack': 0,
      'aenv.decay': 6.4,
      'aenv.sustain': 0,
      'aenv.release': 6.1,
    },
    pad: {
      ...waveB(false, true),
      'oscB.octave': '2',
      'filter.cutoff': 4.6,
      'filter.res': 1.5,
      'filter.env': 3.2,
      'fenv.attack': 8.9,
      'fenv.decay': 7.9,
      'fenv.sustain': 6,
      'fenv.release': 7.4,
      'aenv.attack': 9.3,
      'aenv.decay': 7.9,
      'aenv.sustain': 10,
      'aenv.release': 7.4,
    },
    wow: {
      ...waveB(false, false, 5),
      'oscB.octave': '1',
      'filter.cutoff': 2.6,
      'filter.res': 6,
      'filter.env': 8,
      'fenv.attack': 7.4,
      'fenv.decay': 6.9,
      'fenv.sustain': 1,
      'fenv.release': 6.5,
      'aenv.attack': 0,
      'aenv.decay': 6.7,
      'aenv.sustain': 10,
      'aenv.release': 6.3,
    },
  },
  crops: {
    oscbank: {
      areas: ['oscB'],
      settings: ['range', 'wave'],
      caption: 'Oscillator B’s OCTAVE knob and its three wave switches, middle row.',
    },
    filter: {
      areas: ['filter'],
      settings: ['cutoff', 'emphasis'],
      caption: 'CUTOFF and RESONANCE, top row of the filter.',
    },
    contours: {
      areas: ['filter', 'fenv', 'amp'],
      settings: [
        'filterAttack',
        'filterDecay',
        'filterSustain',
        'filterRelease',
        'loudAttack',
        'loudDecay',
        'loudSustain',
        'loudRelease',
        'amount',
      ],
      caption:
        'ENVELOPE AMOUNT in the filter’s top row, then the filter envelope, then the amplifier envelope.',
    },
    loudness: {
      areas: ['amp'],
      settings: ['loudAttack', 'loudDecay', 'loudSustain', 'loudRelease'],
      caption: 'The bottom row is the amplifier’s envelope.',
    },
    mixer: {
      areas: ['mixer'],
      settings: ['oscLevel', 'noise'],
      caption: 'The mixer: a level for each oscillator and one for NOISE/EXT. Each is off at 0.',
    },
    controllers: {
      areas: ['modulation', 'lfo', 'glide'],
      settings: ['lfoRate', 'lfoDepth', 'lfoToFilter', 'glide'],
      caption:
        'The modulation section on the left, the LFO’s FREQUENCY below the oscillators, and glide’s RATE.',
    },
    voice: {
      areas: ['filter'],
      settings: ['keyTrack', 'emphasis', 'cutoff', 'amount'],
      caption: 'KEYBOARD AMOUNT is the filter’s last knob.',
    },
  },
  where: {
    stages: 'Oscillator B, Filter, Amplifier envelope',
    octave: 'OCTAVE on Oscillator B',
    waves: 'The wave switches on Oscillator B',
    filter: 'CUTOFF, then RESONANCE',
    contour: 'ENVELOPE AMOUNT, then the filter envelope knobs',
    fade: 'The amplifier envelope knobs, bottom row',
  },
  meters: { filter: 'env1', loud: 'env2' },
  copy: {
    stations: { osc: 'Oscillator B', filter: 'Filter', amp: 'Amplifier envelope' },
    envelopes: { filter: 'filter envelope', loud: 'amplifier envelope' },
    octave:
      "The Pro-1 counts whole octaves from 0 to 3: 2 plays where the lesson’s 8' does, 1 an octave lower.",
    osc: 'There are two oscillators. Learn on B, the one with a triangle: B up in the mixer, A down to 0. Its three wave switches can be on together; the lesson sets one at a time.',
    env: 'Two envelopes with all four knobs, the filter’s above the amplifier’s. RELEASE is a knob of its own; the lesson’s switch turns it up, or down to nothing so the note stops dead.',
    release: 'Release on',
    mixer:
      'A level knob for each source and no switches: a source is off at 0. NOISE/EXT is white noise, unless a cable is in the EXT socket.',
    lfo: 'Turn the LFO’s AMOUNT up with its ROUTE on DIRECT, then set the FILTER switch to DIRECT. On WHEEL instead, the mod wheel brings it in.',
    voice: [
      'Hold a note and raise RESONANCE slowly. Listen for a thin whistle on top.',
      'Set ENVELOPE AMOUNT to zero, so only CUTOFF sets the whistle’s pitch.',
      'Turn Oscillator B down to 0 in the mixer. The whistle is now the whole sound.',
      'Turn KEYBOARD AMOUNT to 10. The cutoff then moves an octave for every octave you play, so the whistle plays in tune.',
      'Leave a touch of NOISE/EXT in the mixer for a breathy, flute-like edge.',
    ],
    labels: {
      osc: 'Oscillator B',
      emphasis: 'Resonance',
      amount: 'Envelope amount',
      envAmount: 'Envelope amount',
      depth: 'LFO amount',
      toFilter: 'Filter on direct',
    },
  },
};
