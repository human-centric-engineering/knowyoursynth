import { lessonStart, type LessonMap, type MapLinks } from '@/lib/app/learn/lesson-map';

/**
 * The lesson on the Behringer CAT (`f-learn` t-379), which copies the Octave Cat's panel.
 *
 * The lesson plays VCO 1. Its four waves (sub, sawtooth, triangle, pulse) each have their own AUDIO LEVEL slider and
 * all play at once, so a lesson wave is one slider up and the others down, and there is no level for the oscillator
 * as a whole: the VCF's VCO 1 AUDIO switch lets it into the filter or not, and the map marks the level absent. Nor is
 * there an octave switch: COARSE tunes VCO 1 by 14.4 semitones a step, unison with VCO 2 at 5, so each of the
 * lesson's octaves is a place on it.
 *
 * The two envelopes (the panel's "transient generators") are the ADSR on the VCF and the AR on the VCA, as on the
 * SH-5 (`maps/sh-5.ts`): the AR has no decay and no sustain, so the lesson's loudness Decay turns its RELEASE. The
 * VCF's left MODULATION DEPTH, its switch on the LFO's sine, is the LFO's route and depth at once.
 *
 * The sounds are the Model D's (`maps/model-d.ts`) carried over through the two engines' curves: the same cutoff in
 * Hz (Fc runs 16 Hz to 20 kHz), the same envelope times in seconds, Q for its filter, the envelope depth for its six
 * octaves to the Model D's 8.5 (so the deepest sweeps sit at the top of the knob). The AR's RELEASE is the Model D's
 * release. The Pad plays a triangle, the nearest wave to the Model D's shark tooth.
 */

/** COARSE where VCO 1 plays each octave: 8' in unison at 5, an octave 12 / 14.4 of a step apart. */
const COARSE = { '32': 3.333, '16': 4.167, '8': 5, '4': 5.833, '2': 6.667 } as const;

/** VCO 1's wave sliders: one up, the others down; a pulse at the width given (0 is square). */
const waves = (saw: number, tri: number, pulse: number, pw?: number) => ({
  'vco1.saw': saw,
  'vco1.tri': tri,
  'vco1.pulse': pulse,
  ...(pw !== undefined ? { 'vco1.pw': pw } : {}),
});

/** The LFO's sine on the VCF's left MODULATION DEPTH, the smooth sweep the lesson draws. */
const LFO_ROUTE = { 'vcf.mod1Src': 'sine' };

/**
 * Every sound starts from this: VCO 1 alone (no sub, VCO 2's sliders down) into the filter, nothing moving its pitch,
 * the pulse width fixed (DC), the ADSR on the VCF and the AR on the VCA, no LFO delay, no repeat, no octave shift.
 */
const QUIET = {
  'vco1.sub': 0,
  'vco2.sub': 0,
  'vco2.square': 0,
  'vco2.saw': 0,
  'vco1.fine': 0,
  'vco1.mod1Depth': 0,
  'vco1.mod2Depth': 0,
  'vco1.pwmSrc': 'dc',
  'vco1.sync': 'off',
  'pitch.octave': 0,
  'pitch.kbdCtrl': 'poly',
  ...LFO_ROUTE,
  'vcf.mod2Src': 'adsr',
  'lfo.delay': 0,
  'vca.mode': 'ar',
  'trig.repeat': 'off',
};

const LINKS: MapLinks = {
  wave: {
    control: 'vco1.saw',
    near: 1.7,
    options: {
      tri: waves(0, 10, 0),
      saw: waves(10, 0, 0),
      sq: waves(0, 0, 10, 0),
      wide: waves(0, 0, 10, 4.4),
      narrow: waves(0, 0, 10, 8),
    },
  },
  range: {
    control: 'vco1.coarse',
    near: 0.41,
    options: {
      '32': { 'vco1.coarse': COARSE['32'] },
      '16': { 'vco1.coarse': COARSE['16'] },
      '8': { 'vco1.coarse': COARSE['8'] },
      '4': { 'vco1.coarse': COARSE['4'] },
      '2': { 'vco1.coarse': COARSE['2'] },
    },
  },
  knobs: {
    cutoff: { control: 'vcf.fc', at: [0, 10] },
    emphasis: { control: 'vcf.q', at: [0, 10] },
    amount: { control: 'vcf.mod2Depth', at: [0, 10] },
    filterAttack: { control: 'adsr.attack', at: [0, 10] },
    filterDecay: { control: 'adsr.decay', at: [0, 10] },
    filterSustain: { control: 'adsr.sustain', at: [0, 10] },
    loudAttack: { control: 'ar.attack', at: [0, 10] },
    loudDecay: { control: 'ar.release', at: [0, 10] },
  },
  release: {
    filterRelease: { kind: 'knob', control: 'adsr.release', on: 6, off: 0 },
  },
  more: {
    oscOn: { control: 'vcf.vco1Audio', on: true, off: false },
    noise: { control: 'noise.level', at: [0, 10] },
    lfoRate: { control: 'lfo.rate', at: [0, 10] },
    lfoDepth: { control: 'vcf.mod1Depth', at: [0, 10] },
    lfoRoute: LFO_ROUTE,
    glide: { control: 'pitch.glide', at: [0, 10] },
    keyTrack: [{ control: 'vcf.kbd', on: 10, off: 0 }],
  },
};

/** One sound: VCO 1's wave and octave, the VCF, the ADSR (attack, decay, sustain, release) and the AR (attack, release). */
const sound = (
  wave: Record<string, number>,
  octave: keyof typeof COARSE,
  fc: number,
  q: number,
  depth: number,
  adsr: [number, number, number, number],
  ar: [number, number]
) => ({
  ...wave,
  'vco1.coarse': COARSE[octave],
  'vcf.fc': fc,
  'vcf.q': q,
  'vcf.mod2Depth': depth,
  'adsr.attack': adsr[0],
  'adsr.decay': adsr[1],
  'adsr.sustain': adsr[2],
  'adsr.release': adsr[3],
  'ar.attack': ar[0],
  'ar.release': ar[1],
});

export const catMap: LessonMap = {
  synthId: 'cat',
  ...LINKS,
  absent: {
    oscLevel: {
      why: 'VCO 1 has no level of its own: each of its waves has an AUDIO LEVEL slider, so turn those. The VCF’s VCO 1 AUDIO switch lets it into the filter, or takes it out.',
    },
    loudSustain: {
      why: 'The AR has no sustain: it holds full volume while a key is down. For a note that dies away while held, keep it short, or set the VCA switch to ADSR so the loudness follows the filter’s envelope.',
      reads: 10,
    },
    loudRelease: {
      why: 'The AR always fades over its R, the Decay slider here. Turn it down for a note that stops dead.',
      reads: true,
    },
    lfoToFilter: {
      why: 'No switch: the VCF’s left MODULATION DEPTH knob is both. With its switch on the LFO’s sine, up from 0 the LFO moves the cutoff; at 0 it does not.',
    },
  },
  base: lessonStart(LINKS, QUIET),
  sounds: {
    bass: sound(waves(10, 0, 0), '16', 3.6, 1.9, 5.7, [0, 6.8, 3, 6.8], [0, 6.6]),
    acid: sound(waves(0, 0, 10, 0), '8', 3, 8.3, 9.9, [0, 6, 0, 6], [0, 1.2]),
    pluck: sound(waves(10, 0, 0), '4', 4.2, 2.9, 8.5, [0, 5.9, 0, 5.9], [0, 6.7]),
    pad: sound(waves(0, 10, 0), '8', 4.8, 1.4, 4.3, [8.9, 8.4, 6, 8.4], [9.2, 8.4]),
    wow: sound(waves(0, 0, 10, 0), '16', 2.8, 5.8, 10, [7.4, 7.2, 1, 7.2], [0, 7]),
  },
  crops: {
    oscbank: {
      areas: ['vco1'],
      settings: ['range', 'wave'],
      caption: 'VCO 1: COARSE at the top, PULSE WIDTH, and the four AUDIO LEVEL sliders below.',
    },
    filter: {
      areas: ['vcf'],
      settings: ['cutoff', 'emphasis'],
      caption: 'Fc and Q, the VCF’s two sliders at the bottom.',
    },
    contours: {
      areas: ['vcf', 'adsr', 'ar', 'vca'],
      settings: [
        'filterAttack',
        'filterDecay',
        'filterSustain',
        'filterRelease',
        'loudAttack',
        'loudDecay',
        'amount',
      ],
      caption:
        'The VCF’s right MODULATION DEPTH, its switch on ADSR, then the ADSR above the AR, and the VCA switch.',
    },
    loudness: {
      areas: ['ar', 'vca'],
      settings: ['loudAttack', 'loudDecay'],
      caption: 'The VCA switch on AR hands the loudness to the AR, its A and R.',
    },
    mixer: {
      areas: ['vco1', 'vcf', 'noise'],
      settings: ['oscLevel', 'noise'],
      caption:
        'No mixer as such: VCO 1’s AUDIO LEVEL sliders, the VCF’s VCO 1 AUDIO switch, and NOISE on the right.',
    },
    controllers: {
      areas: ['pitch', 'lfo', 'vcf'],
      settings: ['lfoRate', 'lfoDepth', 'lfoToFilter', 'glide'],
      caption: 'GLIDE and the LFO’s FREQ on the left, and the VCF’s left MODULATION DEPTH.',
    },
    voice: {
      areas: ['vcf'],
      settings: ['keyTrack', 'emphasis', 'cutoff', 'amount'],
      caption: 'The VCF’s KEYBOARD CONTROL knob, top right, is key tracking.',
    },
  },
  where: {
    stages: 'VCO 1, the VCF, the VCA and the transient generators',
    octave: 'COARSE on VCO 1: there is no octave switch',
    waves: 'VCO 1’s AUDIO LEVEL sliders: one up, the others down',
    filter: 'Fc, then Q',
    contour: 'The VCF’s right MODULATION DEPTH, its switch on ADSR, then the ADSR',
    fade: 'The AR, with the VCA switch on AR: A and R (it has no sustain)',
  },
  meters: { filter: 'env1', loud: 'env2' },
  copy: {
    stations: { osc: 'VCO 1', filter: 'VCF', amp: 'VCA and AR' },
    envelopes: { filter: 'ADSR on the VCF', loud: 'AR on the VCA' },
    octave:
      "The CAT has no octave switch. VCO 1's COARSE knob tunes it a little over an octave a step, in unison with VCO 2 at the middle: 16' is just short of one step below, 32' just short of two.",
    osc: 'There are two VCOs. Learn on VCO 1, with VCO 2’s sliders down. Its four waves each have a level slider and play at once, so pick a wave by turning one up and the others down.',
    env: 'Two envelopes, which the CAT calls transient generators: the ADSR, and the AR, which only rises and falls. The lesson gives the ADSR to the filter and the AR to the loudness. The AR holds full while a key is down, so its R is the loudness’s only fade.',
    release: 'ADSR release on',
    mixer:
      'There is no mixer section: VCO 1’s and VCO 2’s wave sliders are their levels, NOISE has its own, and VCO 1 AUDIO in the VCF lets VCO 1 in or out.',
    lfo: 'Set the VCF’s left MODULATION DEPTH switch to the LFO’s sine, then raise the knob: there is no separate on switch. The LFO’s FREQ sets the speed.',
    voice: [
      'Hold a note and raise Q slowly. Listen for a thin whistle on top.',
      'Set the VCF’s right MODULATION DEPTH to zero, so only Fc sets the whistle’s pitch.',
      'Switch VCO 1 AUDIO off in the VCF. The whistle is now the whole sound.',
      'Turn KEYBOARD CONTROL in the VCF to MAX. The cutoff then moves an octave for every octave you play, so the whistle plays in tune.',
      'Leave a touch of NOISE for a breathy, flute-like edge.',
    ],
    labels: {
      osc: 'VCO 1',
      emphasis: 'Q',
      amount: 'Mod depth (ADSR)',
      envAmount: 'Mod depth',
      depth: 'Mod depth (LFO)',
      toFilter: 'Mod depth (LFO)',
    },
  },
};
