import { selector, type LessonMap } from '@/lib/app/learn/lesson-map';

/**
 * The lesson on the Behringer Model D (`f-learn` t-376). Its panel is where the lesson's settings come from: the knobs
 * run 0–10 and the cutoff −5…5, so every knob maps end to end, and its wave shapes and octaves are the lesson's own.
 * It has no release knobs: each contour's DECAY switch makes the release copy the decay time.
 *
 * The sounds are the approved mock-up's settings (`learn-approaching-sound-design-mock-up`), on Oscillator 1 alone.
 */

/**
 * The LFO as the modulation: MOD MIX fully right, where its right source is, with the LFO as that source. With MOD
 * DEPTH at 0 and both modulation switches off it moves nothing.
 */
const LFO_ROUTE = { 'mod.mix': 10, 'mod.srcB': 'lfo' };

/**
 * Every sound starts from this: Oscillator 1 alone at 8 into the filter, nothing moving, no glide, no key tracking.
 * The LFO is already the modulation source at a middling rate, so Part 2's FILTER MODULATION switch on the panel does
 * what the lesson says.
 */
const QUIET = {
  'mix.osc1': 8,
  'mix.osc1On': true,
  'mix.osc2On': false,
  'mix.osc3On': false,
  'mix.noise': 0,
  'mix.noiseOn': false,
  'mix.extOn': false,
  ...LFO_ROUTE,
  // A triangle, for the smooth sweep the lesson draws.
  'lfo.shape': 'tri',
  'lfo.rate': 4.5,
  'mod.toFilter': false,
  'mod.toOsc': false,
  'mod.depth': 0,
  'ctl.glide': 0,
  'filter.mode': 'lp',
  'filter.kbd1': false,
  'filter.kbd2': false,
};

export const modelDMap: LessonMap = {
  synthId: 'model-d',
  wave: selector('osc1.wave', {
    tri: 'tri',
    shark: 'shark',
    saw: 'saw',
    sq: 'sq',
    wide: 'wide',
    narrow: 'narrow',
  }),
  range: selector('osc1.range', { '32': '32', '16': '16', '8': '8', '4': '4', '2': '2' }),
  knobs: {
    cutoff: { control: 'filter.cutoff', at: [-5, 5] },
    emphasis: { control: 'filter.emphasis', at: [0, 10] },
    amount: { control: 'filter.contour', at: [0, 10] },
    filterAttack: { control: 'fenv.attack', at: [0, 10] },
    filterDecay: { control: 'fenv.decay', at: [0, 10] },
    filterSustain: { control: 'fenv.sustain', at: [0, 10] },
    loudAttack: { control: 'aenv.attack', at: [0, 10] },
    loudDecay: { control: 'aenv.decay', at: [0, 10] },
    loudSustain: { control: 'aenv.sustain', at: [0, 10] },
  },
  release: {
    filterRelease: { kind: 'switch', control: 'env.filterDecay', on: true, off: false },
    loudRelease: { kind: 'switch', control: 'env.loudDecay', on: true, off: false },
  },
  more: {
    oscLevel: { control: 'mix.osc1', at: [0, 10] },
    lfoRate: { control: 'lfo.rate', at: [0, 10] },
    lfoDepth: { control: 'mod.depth', at: [0, 10] },
    lfoToFilter: { control: 'mod.toFilter', on: true, off: false },
    lfoRoute: LFO_ROUTE,
    glide: { control: 'ctl.glide', at: [0, 10] },
    keyTrack: [
      { control: 'filter.kbd1', on: true, off: false },
      { control: 'filter.kbd2', on: true, off: false },
    ],
    noise: { control: 'mix.noise', at: [0, 10] },
    oscOn: { control: 'mix.osc1On', on: true, off: false },
    noiseOn: { control: 'mix.noiseOn', on: true, off: false },
  },
  base: {
    ...QUIET,
    'osc1.wave': 'saw',
    'osc1.range': '8',
    'filter.cutoff': 0.5,
    'filter.emphasis': 2,
    'filter.contour': 5,
    'fenv.attack': 0,
    'fenv.decay': 4,
    'fenv.sustain': 4,
    'aenv.attack': 0,
    'aenv.decay': 4.5,
    'aenv.sustain': 6.5,
    'env.filterDecay': true,
    'env.loudDecay': true,
  },
  sounds: {
    bass: {
      'osc1.wave': 'saw',
      'osc1.range': '16',
      'filter.cutoff': -1.6,
      'filter.emphasis': 2,
      'filter.contour': 4,
      'fenv.attack': 0,
      'fenv.decay': 4.5,
      'fenv.sustain': 3,
      'aenv.attack': 0,
      'aenv.decay': 4,
      'aenv.sustain': 10,
      'env.filterDecay': true,
      'env.loudDecay': true,
    },
    acid: {
      'osc1.wave': 'sq',
      'osc1.range': '8',
      'filter.cutoff': -2.2,
      'filter.emphasis': 8.6,
      'filter.contour': 7,
      'fenv.attack': 0,
      'fenv.decay': 3.2,
      'fenv.sustain': 0,
      'aenv.attack': 0,
      'aenv.decay': 4,
      'aenv.sustain': 8,
      'env.filterDecay': true,
      'env.loudDecay': false,
    },
    pluck: {
      'osc1.wave': 'saw',
      'osc1.range': '4',
      'filter.cutoff': -1,
      'filter.emphasis': 3,
      'filter.contour': 6,
      'fenv.attack': 0,
      'fenv.decay': 3,
      'fenv.sustain': 0,
      'aenv.attack': 0,
      'aenv.decay': 4.2,
      'aenv.sustain': 0,
      'env.filterDecay': true,
      'env.loudDecay': true,
    },
    pad: {
      'osc1.wave': 'shark',
      'osc1.range': '8',
      'filter.cutoff': -0.4,
      'filter.emphasis': 1.5,
      'filter.contour': 3,
      'fenv.attack': 7.2,
      'fenv.decay': 7,
      'fenv.sustain': 6,
      'aenv.attack': 7.6,
      'aenv.decay': 7,
      'aenv.sustain': 10,
      'env.filterDecay': true,
      'env.loudDecay': true,
    },
    wow: {
      'osc1.wave': 'sq',
      'osc1.range': '16',
      'filter.cutoff': -2.4,
      'filter.emphasis': 6,
      'filter.contour': 7.5,
      'fenv.attack': 5.2,
      'fenv.decay': 5.6,
      'fenv.sustain': 1,
      'aenv.attack': 0,
      'aenv.decay': 5,
      'aenv.sustain': 10,
      'env.filterDecay': true,
      'env.loudDecay': true,
    },
  },
  crops: {
    oscbank: {
      areas: ['oscbank', 'mixer'],
      rect: { x: 388, y: 120, w: 860, h: 240 },
      settings: ['range', 'wave'],
      caption: 'Oscillator 1’s RANGE and WAVEFORM knobs, top row of the oscillator bank.',
    },
    filter: {
      areas: ['switches', 'filter'],
      rect: { x: 1250, y: 112, w: 465, h: 200 },
      settings: ['cutoff', 'emphasis'],
      caption: 'CUTOFF FREQUENCY and EMPHASIS, top row of the filter section.',
    },
    contours: {
      areas: ['switches', 'filter', 'loudness'],
      settings: [
        'filterAttack',
        'filterDecay',
        'filterSustain',
        'loudAttack',
        'loudDecay',
        'loudSustain',
        'filterRelease',
        'loudRelease',
        'amount',
      ],
      caption:
        'The two contours share one block: filter contour on top, loudness contour below, DECAY switches on the left.',
    },
    loudness: {
      areas: ['switches', 'loudness'],
      rect: { x: 1250, y: 420, w: 465, h: 270 },
      settings: ['loudAttack', 'loudDecay', 'loudSustain'],
      caption: 'The loudness contour is the Model D’s amplifier envelope.',
    },
    mixer: {
      areas: ['mixer'],
      settings: ['oscLevel', 'noise'],
      caption:
        'The mixer: a volume and a rocker for each oscillator, the external input and noise.',
    },
    controllers: {
      // From the controllers column across to the switch column, where FILTER MODULATION sits left of the filter.
      areas: ['controllers', 'switches'],
      rect: { x: 55, y: 150, w: 1297, h: 500 },
      settings: ['lfoRate', 'lfoDepth', 'glide', 'lfoToFilter'],
      caption:
        'The controllers column on the left holds the LFO, MOD MIX, MOD DEPTH and GLIDE; the FILTER MODULATION switch is near the top of the column of switches left of the filter, below the filter mode rocker.',
    },
    voice: {
      areas: ['switches', 'filter'],
      rect: { x: 1250, y: 112, w: 465, h: 300 },
      settings: ['keyTrack', 'emphasis', 'cutoff', 'amount'],
      caption: 'KEYBOARD CONTROL 1 and 2 are the blue rockers left of the filter knobs.',
    },
  },
  where: {
    stages: 'Oscillator bank, Filter, Loudness contour',
    octave: 'RANGE on Oscillator 1',
    waves: 'WAVEFORM on Oscillator 1',
    filter: 'CUTOFF FREQUENCY, then EMPHASIS',
    contour: 'AMOUNT OF CONTOUR, then the filter contour knobs',
    fade: 'The loudness contour knobs and its DECAY switch',
  },
  meters: { filter: 'env1', loud: 'env2' },
  copy: {
    stations: { osc: 'Oscillator bank', filter: 'Filter', amp: 'Loudness contour' },
    envelopes: { filter: 'filter contour', loud: 'loudness contour' },
    octave: "The Model D counts in organ-pipe feet: 16' is an octave below 8', 4' an octave above.",
    osc: 'There are three oscillators. Learn on one: Oscillator 1 on in the mixer, 2 and 3 switched off.',
    env: 'Moog calls envelopes contours, and there’s no Release knob. A DECAY switch makes the release copy the decay time; switch it off and the note stops dead when you let go.',
    release: 'DECAY switch (release = decay)',
    mixer:
      'Each source has a volume knob and its own on/off rocker, so you can keep a level set and drop the source in and out. The noise switch picks white or pink.',
    lfo: 'No single “LFO to filter” knob. Turn MOD MIX fully right so the LFO is the source, set MOD DEPTH, then flip the FILTER MODULATION switch on.',
    voice: [
      'Hold a note and raise Emphasis slowly. Listen for a thin whistle on top.',
      'Set Amount of contour to zero, so only the Cutoff knob sets the whistle’s pitch.',
      'Turn Oscillator 1 down in the mixer. The whistle is now the whole sound.',
      'Switch on both KEYBOARD CONTROL rockers. Together they move the cutoff an octave for every octave you play, so the whistle plays in tune.',
      'Leave a touch of noise in the mixer for a breathy, flute-like edge.',
    ],
    labels: {
      osc: 'Oscillator 1',
      emphasis: 'Emphasis',
      amount: 'Amount',
      envAmount: 'Contour amount',
      depth: 'Mod depth',
      toFilter: 'Filter modulation',
    },
  },
};
