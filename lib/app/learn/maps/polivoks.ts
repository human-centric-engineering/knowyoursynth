import { lessonStart, selector, type LessonMap, type MapLinks } from '@/lib/app/learn/lesson-map';

/**
 * The lesson on the Formanta Polivoks (`f-learn` t-379). Its knobs read 0 to 6, so every knob maps the lesson's ends
 * to 0 and 6. Its panel is printed in Russian; the copy names each control in English with the Russian beside it
 * where the reader has to find it (ЧАСТОТА СРЕЗА, the cutoff).
 *
 * The lesson plays Generator I. Both envelopes have all four stages, the sustain called the pedestal (ПЬЕДЕСТАЛ)
 * and the release the after-sound (ПОСЛЕЗВУЧ.), each a knob, so the lesson's release switch turns it up or to
 * nothing. The filter does not follow the keys and has no control for it (`keyTrack` absent). Its MODULATION knob is
 * the modulator's route and depth at once.
 *
 * The sounds are the Model D's (`maps/model-d.ts`) carried over through the two engines' curves: the same cutoff in
 * Hz (ЧАСТОТА СРЕЗА runs 100 Hz to 10 kHz, so the Model D's lowest cutoffs sit near the bottom), the same envelope
 * times in seconds, resonance for this filter, the envelope depth for its 5 octaves to the Model D's 8.5 (so the
 * deepest sweeps reach the top of the knob and stop there). The Pad plays a triangle, the nearest wave to the Model
 * D's shark tooth.
 */

/** The modulator's triangle, the smooth sweep the lesson draws. */
const LFO_ROUTE = { 'lfo.shape': 'triangle' };

/**
 * Every sound starts from this: Generator I alone into a low-pass filter, nothing moving the generators or the
 * loudness, one voice, both envelopes running once a key, the output on.
 */
const QUIET = {
  'mixer.gen2': 0,
  'mixer.ext': 0,
  'gen1.mod': 0,
  'gen2.mod': 0,
  'gen1.fm': 0,
  'vca.mod': 0,
  ...LFO_ROUTE,
  'vcf.mode': 'low_pass',
  'fenv.mode': 'single',
  'aenv.mode': 'single',
  'kbd.voices': '1',
  'gen.tune': 0,
  'out.enable': true,
};

const LINKS: MapLinks = {
  wave: selector('gen1.shape', {
    tri: 'triangle',
    saw: 'sawtooth',
    sq: 'square',
    wide: 'pulse_1',
    narrow: 'pulse_2',
  }),
  range: selector('gen1.range', { '32': "32'", '16': "16'", '8': "8'", '4': "4'", '2': "2'" }),
  knobs: {
    cutoff: { control: 'vcf.cutoff', at: [0, 6] },
    emphasis: { control: 'vcf.resonance', at: [0, 6] },
    amount: { control: 'vcf.env', at: [0, 6] },
    filterAttack: { control: 'fenv.attack', at: [0, 6] },
    filterDecay: { control: 'fenv.decay', at: [0, 6] },
    filterSustain: { control: 'fenv.pedestal', at: [0, 6] },
    loudAttack: { control: 'aenv.attack', at: [0, 6] },
    loudDecay: { control: 'aenv.decay', at: [0, 6] },
    loudSustain: { control: 'aenv.pedestal', at: [0, 6] },
  },
  release: {
    filterRelease: { kind: 'knob', control: 'fenv.release', on: 3, off: 0 },
    loudRelease: { kind: 'knob', control: 'aenv.release', on: 3, off: 0 },
  },
  more: {
    oscLevel: { control: 'mixer.gen1', at: [0, 6] },
    noise: { control: 'mixer.noise', at: [0, 6] },
    lfoRate: { control: 'lfo.rate', at: [0, 6] },
    lfoDepth: { control: 'vcf.mod', at: [0, 6] },
    lfoRoute: LFO_ROUTE,
    glide: { control: 'gen1.glide', at: [0, 6] },
    keyTrack: [],
  },
};

/** One sound: Generator I's shape and range, the filter, then each envelope's attack, decay, pedestal, after-sound. */
const sound = (
  shape: string,
  range: string,
  cutoff: number,
  resonance: number,
  depth: number,
  filter: [number, number, number, number],
  amp: [number, number, number, number]
) => ({
  'gen1.shape': shape,
  'gen1.range': range,
  'vcf.cutoff': cutoff,
  'vcf.resonance': resonance,
  'vcf.env': depth,
  'fenv.attack': filter[0],
  'fenv.decay': filter[1],
  'fenv.pedestal': filter[2],
  'fenv.release': filter[3],
  'aenv.attack': amp[0],
  'aenv.decay': amp[1],
  'aenv.pedestal': amp[2],
  'aenv.release': amp[3],
});

export const polivoksMap: LessonMap = {
  synthId: 'polivoks',
  ...LINKS,
  absent: {
    lfoToFilter: {
      why: 'No switch: the filter’s MODULATION knob (МОДУЛЯЦИЯ) is both. Up from 0, the modulator moves the cutoff; at 0 it does not.',
    },
    keyTrack: {
      why: 'No control: the Polivoks’s filter does not follow the keys, so high notes sound duller and a whistling filter keeps one pitch whatever you play.',
      reads: false,
    },
  },
  base: lessonStart(LINKS, QUIET),
  sounds: {
    bass: sound('sawtooth', "16'", 1, 1.2, 4.1, [0, 3.8, 1.8, 3.7], [0, 3.7, 6, 3.6]),
    acid: sound('square', "8'", 0.4, 5.2, 6, [0, 3.3, 0, 3.2], [0, 3.7, 4.8, 0]),
    pluck: sound('sawtooth', "4'", 1.5, 1.8, 6, [0, 3.2, 0, 3.1], [0, 3.7, 0, 3.6]),
    pad: sound('triangle', "8'", 2, 0.9, 3.1, [5.5, 4.9, 3.6, 4.7], [5.8, 4.9, 6, 4.7]),
    wow: sound('square', "16'", 0.2, 3.6, 6, [4.6, 4, 0.6, 3.9], [0, 3.9, 6, 3.8]),
  },
  crops: {
    oscbank: {
      areas: ['gen1'],
      settings: ['range', 'wave'],
      caption: 'Generator I: its range (ДИАПАЗОН) and waveform (ФОРМА) switches.',
    },
    filter: {
      areas: ['filter'],
      settings: ['cutoff', 'emphasis'],
      caption: 'ЧАСТОТА СРЕЗА, the cutoff, and РЕЗОНАНС, the filter’s top row.',
    },
    contours: {
      areas: ['filter', 'fenv', 'aenv'],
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
        'The filter envelope above the filter, its depth (ОГИБАЮЩАЯ) in the filter, and the amplifier envelope on the right.',
    },
    loudness: {
      areas: ['aenv'],
      settings: ['loudAttack', 'loudDecay', 'loudSustain', 'loudRelease'],
      caption: 'The amplifier envelope: attack, decay, pedestal and after-sound.',
    },
    mixer: {
      areas: ['mixer'],
      settings: ['oscLevel', 'noise'],
      caption: 'The mixer (МИКШЕР): the two generators, noise (ШУМ) and the external input.',
    },
    controllers: {
      areas: ['modulator', 'keys', 'filter'],
      settings: ['lfoRate', 'lfoDepth', 'lfoToFilter', 'glide'],
      caption:
        'The modulator’s rate and shape, glissando (ГЛИССАНДО), and the filter’s MODULATION.',
    },
    voice: {
      areas: ['filter'],
      settings: ['emphasis', 'cutoff', 'amount', 'keyTrack'],
      caption: 'The filter. It does not follow the keys.',
    },
  },
  where: {
    stages: 'Generator I, the filter, and the amplifier envelope',
    octave: 'Range (ДИАПАЗОН) on Generator I',
    waves: 'Waveform (ФОРМА) on Generator I',
    filter: 'Cutoff (ЧАСТОТА СРЕЗА), then resonance (РЕЗОНАНС)',
    contour: 'Envelope depth (ОГИБАЮЩАЯ) in the filter, then the filter envelope',
    fade: 'The amplifier envelope: attack, decay, pedestal and after-sound',
  },
  meters: { filter: 'env1', loud: 'env2' },
  copy: {
    stations: { osc: 'Generator I', filter: 'Filter', amp: 'Amplifier envelope' },
    envelopes: { filter: 'filter envelope', loud: 'amplifier envelope' },
    octave:
      "The Polivoks counts in organ-pipe feet on its range switch (ДИАПАЗОН): 16' is an octave below 8', 4' an octave above.",
    osc: 'There are two generators. Learn on Generator I: up in the mixer, Generator II down. Its knobs, like all the Polivoks’s, read 0 to 6.',
    env: 'Two envelopes with all four stages, one for the filter and one for the amplifier. The Polivoks calls sustain the pedestal (ПЬЕДЕСТАЛ) and release the after-sound (ПОСЛЕЗВУЧ.), each a knob of its own.',
    release: 'After-sound on',
    mixer:
      'A level knob each for the two generators, noise (ШУМ) and the external input (ВНЕШ.), and no switches: a source is off at 0.',
    lfo: 'The LFO is the modulator (МОДУЛЯТОР). Pick its triangle, then raise the filter’s MODULATION knob: there is no separate on switch.',
    voice: [
      'Hold a note and raise resonance (РЕЗОНАНС) slowly. Listen for a thin whistle on top.',
      'Set the filter’s envelope depth (ОГИБАЮЩАЯ) to zero, so only the cutoff sets the whistle’s pitch.',
      'Turn Generator I down in the mixer. The whistle is now the whole sound.',
      'There is no key follow: the filter keeps one pitch whatever you play, so set the note you want with the cutoff (ЧАСТОТА СРЕЗА).',
      'Leave a touch of noise (ШУМ) for a breathy, flute-like edge. Near the top the Polivoks’s filter turns harsh and gritty.',
    ],
    labels: {
      osc: 'Generator I',
      emphasis: 'Resonance',
      amount: 'Envelope depth',
      envAmount: 'Envelope depth',
      depth: 'Filter modulation',
      toFilter: 'Filter modulation',
    },
  },
};
