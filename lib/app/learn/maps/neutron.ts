import { lessonStart, selector, type LessonMap, type MapLinks } from '@/lib/app/learn/lesson-map';

/**
 * The lesson on the Behringer Neutron (`f-learn` t-381). It plays OSC 1.
 *
 * SHAPE is a knob that morphs through five waves (tone mod, pulse, sawtooth, triangle, sine at 0 to 4), so a lesson
 * wave is a place on it: the pulses are SHAPE on the pulse with WIDTH at the Model D's widths (WIDTH 5 is square).
 * RANGE is one button stepping 32', 16' and 8', so the lesson offers no 4' or 2'. OSC MIX crossfades the two
 * oscillators rather than setting a level, so the oscillator's level is absent: fully left is OSC 1 alone. The VCF's
 * MOD DEPTH is the LFO's route and depth at once (the LFO reaches it with nothing patched), so there is no filter
 * modulation switch either. ENVELOPE 1 is wired to the amplifier and ENVELOPE 2 to the filter, by ENV DEPTH.
 *
 * The sounds are the Model D's (`maps/model-d.ts`) carried over through the two engines' curves: the same cutoff in Hz
 * (FREQ runs 10 Hz to 15 kHz), the same envelope times in seconds, resonance on the engine's common scale, and ENV
 * DEPTH for its eight octaves to the Model D's 8.5. The attacks the Model D gives as 0 are 0 here. The Pluck plays 8',
 * an octave below the Model D's, since there is no 4'; the Pad plays a triangle, the nearest wave to the shark tooth.
 * The Neutron's filter is a 12 dB one to the Model D's 24 dB, so the same cutoff sounds brighter; listening is still to
 * do.
 */

/** SHAPE's places: the lesson's waves are three of its five. */
const SHAPE = { pulse: 1, saw: 2, tri: 3 } as const;

/**
 * The LFO's triangle, the smooth sweep the lesson draws (SHAPE morphs sine, triangle, saw, square, reverse saw). Set
 * from the start, not as the LFO's route: MOD DEPTH alone carries the LFO to the filter whatever its shape, so the
 * lesson reads the LFO as on the filter by MOD DEPTH alone.
 */
const LFO_SHAPE = { 'lfo.shape': 1 };

/**
 * Every sound starts from this: OSC 1 alone into the low-pass filter (OSC MIX fully left), no noise, nothing moving its
 * pulse width (ATT 2 carries the LFO to it), no sync, no glide, no key tracking, no LFO on the filter, the amplifier
 * shut between notes, and the overdrive and delay out of the way.
 */
const QUIET = {
  'osc.mix': -5,
  'osc.sync': false,
  'osc.para': false,
  'osc1.tune': 0,
  'osc1.width': 5,
  'mix.noise': 0,
  'vcf.mode': 'lp',
  'vcf.keyTrk': false,
  'vcf.modDepth': 0,
  ...LFO_SHAPE,
  'lfo.keySync': false,
  'vca.bias': 0,
  'att.2': 0,
  'porta.time': 0,
  'od.drive': 0,
  'delay.mix': 0,
};

/** A pulse on SHAPE at WIDTH `width` (5 is square; the Model D's wide pulse is 30% duty, its narrow 14%). */
const pulse = (width: number) => ({ 'osc1.shape': SHAPE.pulse, 'osc1.width': width });

const LINKS: MapLinks = {
  wave: {
    control: 'osc1.shape',
    // SHAPE's waves sit 1 apart. On the pulse, any WIDTH reads as the nearest of the three pulses, a width above 5 as
    // its mirror below (t-383).
    near: { 'osc1.shape': 0.45, 'osc1.width': 5 },
    mirror: { 'osc1.width': 5 },
    options: {
      tri: { 'osc1.shape': SHAPE.tri },
      saw: { 'osc1.shape': SHAPE.saw },
      sq: pulse(5),
      wide: pulse(2.8),
      narrow: pulse(1),
    },
  },
  range: selector('osc1.range', { '32': '32', '16': '16', '8': '8' }),
  knobs: {
    cutoff: { control: 'vcf.freq', at: [0, 10] },
    emphasis: { control: 'vcf.reso', at: [0, 10] },
    amount: { control: 'vcf.envDepth', at: [0, 10] },
    filterAttack: { control: 'env2.a', at: [0, 10] },
    filterDecay: { control: 'env2.d', at: [0, 10] },
    filterSustain: { control: 'env2.s', at: [0, 10] },
    loudAttack: { control: 'env1.a', at: [0, 10] },
    loudDecay: { control: 'env1.d', at: [0, 10] },
    loudSustain: { control: 'env1.s', at: [0, 10] },
  },
  release: {
    filterRelease: { kind: 'knob', control: 'env2.r', on: 6.5, off: 0 },
    loudRelease: { kind: 'knob', control: 'env1.r', on: 6.5, off: 0 },
  },
  more: {
    noise: { control: 'mix.noise', at: [0, 10] },
    // RATE runs from 0.02 Hz into the audio range; this is the part that sounds like movement, 0.2 to 20 Hz.
    lfoRate: { control: 'lfo.rate', at: [2, 6] },
    lfoDepth: { control: 'vcf.modDepth', at: [0, 10] },
    lfoRoute: {},
    glide: { control: 'porta.time', at: [0, 10] },
    keyTrack: [{ control: 'vcf.keyTrk', on: true, off: false }],
  },
};

/** One sound: OSC 1's wave and octave, the VCF, ENVELOPE 2 (the filter's) and ENVELOPE 1 (the loudness's), A D S R. */
const sound = (
  wave: Record<string, number>,
  octave: '32' | '16' | '8',
  freq: number,
  reso: number,
  depth: number,
  env2: [number, number, number, number],
  env1: [number, number, number, number]
) => ({
  ...wave,
  'osc1.range': octave,
  'vcf.freq': freq,
  'vcf.reso': reso,
  'vcf.envDepth': depth,
  'env2.a': env2[0],
  'env2.d': env2[1],
  'env2.s': env2[2],
  'env2.r': env2[3],
  'env1.a': env1[0],
  'env1.d': env1[1],
  'env1.s': env1[2],
  'env1.r': env1[3],
});

export const neutronMap: LessonMap = {
  synthId: 'neutron',
  ...LINKS,
  absent: {
    oscLevel: {
      why: 'OSC MIX is not a level: it crossfades OSC 1 and OSC 2. Fully left is OSC 1 alone, at full level. To take the oscillators out, a cable into the VCF’s IN jack replaces them.',
    },
    lfoToFilter: {
      why: 'No switch: the VCF’s MOD DEPTH knob is both. With nothing patched into FREQ MOD, up from 0 the LFO moves the cutoff; at 0 it does not.',
    },
  },
  base: lessonStart(LINKS, QUIET),
  sounds: {
    bass: sound(
      { 'osc1.shape': SHAPE.saw },
      '16',
      4.2,
      2,
      4.3,
      [0, 6.8, 3, 7.4],
      [0, 6.6, 10, 7.2]
    ),
    acid: sound(pulse(5), '8', 3.6, 8.4, 7.4, [0, 6.1, 0, 6.7], [0, 6.6, 8, 2.5]),
    pluck: sound({ 'osc1.shape': SHAPE.saw }, '8', 4.7, 2.9, 6.4, [0, 6, 0, 6.6], [0, 6.7, 0, 7.3]),
    pad: sound(
      { 'osc1.shape': SHAPE.tri },
      '8',
      5.3,
      1.5,
      3.2,
      [9.3, 8.2, 6, 8.8],
      [9.7, 8.2, 10, 8.8]
    ),
    wow: sound(pulse(5), '16', 3.4, 5.9, 8, [8.1, 7.1, 1, 7.7], [0, 6.9, 10, 7.5]),
  },
  crops: {
    oscbank: {
      areas: ['osc1', 'oscmix'],
      settings: ['range', 'wave'],
      caption: 'OSC 1: SHAPE and WIDTH, and the RANGE button that steps the OCTAVE lamps.',
    },
    filter: {
      areas: ['vcf'],
      settings: ['cutoff', 'emphasis'],
      caption: 'FREQ and RESO, the top two knobs of the VCF.',
    },
    contours: {
      areas: ['vcf', 'env1', 'env2'],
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
        'ENV DEPTH at the foot of the VCF, then ENVELOPE 1 above ENVELOPE 2, each A, D, S and R.',
    },
    loudness: {
      areas: ['env1', 'vcabias'],
      settings: ['loudAttack', 'loudDecay', 'loudSustain', 'loudRelease'],
      caption: 'ENVELOPE 1 is wired to the amplifier. VCA BIAS at 0 keeps it shut between notes.',
    },
    mixer: {
      areas: ['osc1', 'oscmix', 'noise'],
      settings: ['oscLevel', 'noise'],
      caption: 'OSC MIX between the oscillators, and NOISE below the LFO.',
    },
    controllers: {
      areas: ['vcf', 'lfo', 'slew'],
      settings: ['lfoRate', 'lfoDepth', 'lfoToFilter', 'glide'],
      caption: 'The LFO’s RATE, the VCF’s MOD DEPTH, and PORTA TIME on the right.',
    },
    voice: {
      areas: ['vcf'],
      settings: ['keyTrack', 'emphasis', 'cutoff', 'amount'],
      caption: 'The VCF. KEY TRK, below RESO, makes the cutoff follow the keys.',
    },
  },
  where: {
    stages: 'OSC 1, the VCF and ENVELOPE 1, which works the amplifier',
    octave: 'RANGE on OSC 1, which steps the OCTAVE lamps: 32, 16 and 8',
    waves: 'SHAPE on OSC 1, with WIDTH for the pulses',
    filter: 'FREQ, then RESO',
    contour: 'ENV DEPTH in the VCF, then ENVELOPE 2',
    fade: 'ENVELOPE 1: A, D, S and R',
  },
  meters: { filter: 'env2', loud: 'env1' },
  copy: {
    stations: { osc: 'OSC 1', filter: 'VCF', amp: 'Envelope 1' },
    envelopes: { filter: 'envelope 2', loud: 'envelope 1' },
    octave:
      "The Neutron counts in organ-pipe feet, but only three: RANGE steps OSC 1 through 32', 16' and 8', lit on the OCTAVE lamps. 8' is the highest.",
    osc: 'There are two oscillators. Learn on OSC 1, with OSC MIX fully left so OSC 2 is out. SHAPE morphs through its waves rather than switching them: one bright lamp is a pure wave, two dimmer ones a blend.',
    env: 'Two envelopes with all four stages. ENVELOPE 1 is wired to the amplifier, so it is the loudness’s; ENVELOPE 2 moves the filter, by ENV DEPTH. Each has its own R knob.',
    release: 'R on',
    mixer:
      'There is no mixer as such. OSC MIX crossfades the two oscillators, so neither can be turned down on its own, and NOISE adds white noise on top.',
    lfo: 'The LFO reaches the filter without a cable: raise the VCF’s MOD DEPTH and it moves the cutoff. RATE sets the speed and SHAPE morphs its wave; a cable into FREQ MOD takes over from it.',
    voice: [
      'Hold a note and raise RESO slowly. Listen for a thin whistle on top.',
      'Set ENV DEPTH to zero, so only FREQ sets the whistle’s pitch.',
      'The oscillators have no off switch: OSC MIX only moves between them, so they stay under the whistle. To hear the whistle alone, put a cable into the VCF’s IN jack, which takes their place.',
      'Press KEY TRK so its lamp lights. The cutoff then follows the keys, so the whistle plays in tune.',
      'Raise NOISE a touch for a breathy, flute-like edge.',
    ],
    labels: {
      osc: 'OSC 1',
      emphasis: 'Reso',
      amount: 'Env depth',
      envAmount: 'Env depth',
      depth: 'Mod depth',
      toFilter: 'Mod depth',
    },
  },
};
