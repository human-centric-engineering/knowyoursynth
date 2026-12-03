import { lessonStart, selector, type LessonMap, type MapLinks } from '@/lib/app/learn/lesson-map';

/**
 * The lesson on the Roland SH-09 (`f-learn` t-378). It lacks three of the lesson's ideas, and the map says so:
 * - **One envelope.** A, D, S and R move the filter (by ENV) and, with VCA on ENV, the loudness. Both of the lesson's
 *   envelopes stand for the same four sliders, so turning one turns the other: that is the SH-09.
 * - **No noise source of its own.** Noise is one of the VCO's waveforms, so it replaces the oscillator.
 * - **No key tracking switch.** The filter always follows the keys, an octave for an octave.
 * Its filter's MOD slider is the LFO's route and depth at once, so there is no filter modulation switch either.
 *
 * The sounds are the Model D's (`maps/model-d.ts`) carried over through the two engines' curves, with two
 * differences. The cutoff is lowered by the phrase's distance below middle C, since this filter tracks the keys and
 * the Model D's (in the lesson's start) does not. And the one envelope is a compromise between the Model D's two:
 * the held sounds keep some sustain so the note does not die, the "wow" opens more slowly than the Model D's filter
 * and closes to half rather than to nothing. The Pad plays a sawtooth: there is no triangle or shark tooth.
 */

/** The modulator's sine, the smooth sweep the lesson draws. */
const LFO_ROUTE = { 'lfo.mode': 'sine' };

/**
 * Every sound starts from this: the VCO alone into the filter, no sub-oscillator, nothing moving, the envelope opening
 * the filter and shaping the loudness, every key restarting it.
 */
const QUIET = {
  'mix.sub': 0,
  'mix.ext': 0,
  'vco.mod': 0,
  ...LFO_ROUTE,
  'lfo.delay': 0,
  'vcf.envMode': 'env_pos',
  'vca.mode': 'env',
  'env.mode': 'gate_trig',
  'bend.vco': 0,
  'bend.vcf': 0,
};

/** A pulse of the given width, set by hand (0 is square). */
const pulse = (pw: number) => ({ 'vco.wave': 'pwm', 'vco.pwmMode': 'manual', 'vco.pw': pw });

const LINKS: MapLinks = {
  wave: {
    control: 'vco.wave',
    near: 1.5,
    options: {
      saw: { 'vco.wave': 'saw' },
      sq: { 'vco.wave': 'square' },
      wide: pulse(4.4),
      narrow: pulse(8),
    },
  },
  range: selector('vco.range', { '32': '32', '16': '16', '8': '8', '4': '4', '2': '2' }),
  knobs: {
    cutoff: { control: 'vcf.cutoff', at: [0, 10] },
    emphasis: { control: 'vcf.res', at: [0, 10] },
    amount: { control: 'vcf.env', at: [0, 10] },
    filterAttack: { control: 'env.attack', at: [0, 10] },
    filterDecay: { control: 'env.decay', at: [0, 10] },
    filterSustain: { control: 'env.sustain', at: [0, 10] },
    loudAttack: { control: 'env.attack', at: [0, 10] },
    loudDecay: { control: 'env.decay', at: [0, 10] },
    loudSustain: { control: 'env.sustain', at: [0, 10] },
  },
  release: {
    filterRelease: { kind: 'knob', control: 'env.release', on: 6.5, off: 0 },
    loudRelease: { kind: 'knob', control: 'env.release', on: 6.5, off: 0 },
  },
  more: {
    oscLevel: { control: 'mix.vco', at: [0, 10] },
    lfoRate: { control: 'lfo.rate', at: [0, 10] },
    lfoDepth: { control: 'vcf.mod', at: [0, 10] },
    lfoRoute: LFO_ROUTE,
    glide: { control: 'glide.time', at: [0, 10] },
    keyTrack: [],
  },
};

export const sh09Map: LessonMap = {
  synthId: 'sh-09',
  ...LINKS,
  absent: {
    noise: {
      why: 'The SH-09’s noise is one of its VCO’s waveforms, so it takes the oscillator’s place: set WAVEFORM to NOISE, and VCO in the mixer is the noise’s level.',
      reads: 0,
    },
    lfoToFilter: {
      why: 'No switch: the VCF’s MOD slider is both. Up from 0, the modulator moves the cutoff; at 0 it does not.',
    },
    keyTrack: {
      why: 'Nothing to switch: the SH-09’s filter always follows the keys, an octave for an octave.',
      reads: true,
    },
  },
  base: lessonStart(LINKS, QUIET),
  sounds: {
    bass: {
      'vco.wave': 'saw',
      'vco.range': '16',
      'vcf.cutoff': 5.7,
      'vcf.res': 2,
      'vcf.env': 4.9,
      'env.attack': 0,
      'env.decay': 6.8,
      'env.sustain': 6,
      'env.release': 6.7,
    },
    acid: {
      'vco.wave': 'square',
      'vco.range': '8',
      'vcf.cutoff': 5,
      'vcf.res': 8.4,
      'vcf.env': 8.5,
      'env.attack': 0,
      'env.decay': 6.2,
      'env.sustain': 3,
      'env.release': 0,
    },
    pluck: {
      'vco.wave': 'saw',
      'vco.range': '4',
      'vcf.cutoff': 5,
      'vcf.res': 2.9,
      'vcf.env': 7.3,
      'env.attack': 0,
      'env.decay': 6.4,
      'env.sustain': 0,
      'env.release': 6.4,
    },
    pad: {
      'vco.wave': 'saw',
      'vco.range': '8',
      'vcf.cutoff': 5.8,
      'vcf.res': 1.5,
      'vcf.env': 3.6,
      'env.attack': 10,
      'env.decay': 8.2,
      'env.sustain': 8,
      'env.release': 8.2,
    },
    wow: {
      'vco.wave': 'square',
      'vco.range': '16',
      'vcf.cutoff': 4.2,
      'vcf.res': 5.9,
      'vcf.env': 9.1,
      'env.attack': 7,
      'env.decay': 7.2,
      'env.sustain': 5,
      'env.release': 7,
    },
  },
  crops: {
    oscbank: {
      areas: ['vco'],
      settings: ['range', 'wave'],
      caption: 'RANGE and WAVEFORM in the VCO, with the pulse width beside them.',
    },
    filter: {
      areas: ['vcf'],
      settings: ['cutoff', 'emphasis'],
      caption: 'CUTOFF FREQ. and RESONANCE, the first two sliders of the VCF.',
    },
    contours: {
      areas: ['vcf', 'vca', 'env'],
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
      caption: 'The VCF’s ENV slider, then the one envelope, A, D, S and R, on the right.',
    },
    loudness: {
      areas: ['vca', 'env'],
      settings: ['loudAttack', 'loudDecay', 'loudSustain', 'loudRelease'],
      caption: 'The VCA switch on ENV hands the loudness to the same envelope.',
    },
    mixer: {
      areas: ['mixer'],
      settings: ['oscLevel', 'noise'],
      caption: 'The audio mixer: VCO, SUB OSC and EXT, each off at 0.',
    },
    controllers: {
      areas: ['portamento', 'modulator', 'vcf'],
      settings: ['lfoRate', 'lfoDepth', 'lfoToFilter', 'glide'],
      caption: 'PORTAMENTO on the left, the modulator’s RATE, and the VCF’s MOD slider.',
    },
    voice: {
      areas: ['vcf'],
      settings: ['emphasis', 'cutoff', 'amount', 'keyTrack'],
      caption: 'The VCF. Its cutoff always follows the keys, so there is no switch for it.',
    },
  },
  where: {
    stages: 'VCO, VCF, VCA and the envelope',
    octave: 'RANGE in the VCO',
    waves: 'WAVEFORM in the VCO: sawtooth, square and the pulse (no triangle)',
    filter: 'CUTOFF FREQ., then RESONANCE',
    contour: 'ENV in the VCF, then the envelope’s A, D and S',
    fade: 'The same envelope, with VCA on ENV: its A, D, S and R move the loudness too',
  },
  meters: { filter: 'env1', loud: 'env1' },
  copy: {
    stations: { osc: 'VCO', filter: 'VCF', amp: 'VCA and envelope' },
    envelopes: { filter: 'envelope on the VCF', loud: 'envelope on the VCA' },
    octave: "The SH-09 counts in organ-pipe feet: 16' is an octave below 8', 4' an octave above.",
    osc: 'One VCO, and a sub-oscillator an octave or two below it. Learn on the VCO alone: SUB OSC down to 0 in the mixer.',
    env: 'There is only one envelope. Its A, D, S and R open the filter (by ENV in the VCF) and, with the VCA switch on ENV, shape the loudness too, so both tabs here turn the same four sliders. For a filter sweep under a steady note, set the VCA to GATE.',
    release: 'R on',
    mixer:
      'A slider each for the VCO, the sub-oscillator and EXT, and no switches. Noise is not a source of its own: it is one of the VCO’s waveforms.',
    lfo: 'The modulator has a RATE and a MODE, and a MOD slider in the VCO and in the VCF sets how far it moves each. Use the sine for a smooth sweep.',
    voice: [
      'Hold a note and raise RESONANCE slowly. Listen for a thin whistle on top.',
      'Set ENV in the VCF to zero, so only CUTOFF FREQ. sets the whistle’s pitch.',
      'Turn VCO down to 0 in the mixer. The whistle is now the whole sound.',
      'Nothing to switch: the SH-09’s cutoff always follows the keys, so the whistle already plays in tune.',
      'There is no noise to add under it: on the SH-09 noise takes the VCO’s place.',
    ],
    labels: {
      osc: 'VCO',
      emphasis: 'Resonance',
      amount: 'ENV',
      envAmount: 'VCF ENV',
      depth: 'VCF MOD',
      toFilter: 'VCF MOD',
    },
  },
};
