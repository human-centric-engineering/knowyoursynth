import type { SoundId } from '@/lib/app/learn/lesson';
import { lessonStart, selector, type LessonMap, type MapLinks } from '@/lib/app/learn/lesson-map';
import type { ControlValues } from '@/lib/app/synths/contract';

/**
 * The lesson on the Roland SH-5 (`f-learn` t-378), and the builder the Behringer MS-5 shares (`maps/ms-5.ts`): the
 * MS-5 copies the SH-5's panel and voice (`defs/sh5-kit.ts`), so it differs only in its ranges and so in its sounds.
 *
 * The lesson plays VCO-1. The two envelopes are the panel's two: the ADSR on the VCF and the AR on the VCA, the
 * classic way to have the filter and the loudness move differently. The AR has no decay and no sustain: it rises,
 * holds full while a key is down, and falls over its RELEASE. So the lesson's loudness Decay turns the AR's RELEASE
 * (with no sustain to fall to, the decay the lesson draws is the fade), and its sustain and release switch are marked
 * absent: always full, always on. The VCF's MOD slider is the LFO's route and depth at once.
 *
 * The sounds are the Model D's (`maps/model-d.ts`) carried over through the two engines' curves: the same cutoff in
 * Hz, the same envelope times in seconds, RESONANCE scaled for this filter ringing at 8, SENS. for its 8 octaves. The
 * AR's RELEASE is the Model D's release (its decay where its DECAY switch is on). The Pad plays a triangle, the
 * nearest wave to the Model D's shark tooth.
 */

/** LFO-2's sine on the VCF's MOD, the smooth sweep the lesson draws. */
const LFO_ROUTE = { 'vcf.mod_src': 'sine' };

/**
 * Every sound starts from this: VCO-1 alone through the VCF, the ADSR on the VCF and the AR on the VCA, both fired by
 * the keys, nothing moving, no glide (PORTAMENTO on VARIABLE at no time), no key follow.
 */
const QUIET = {
  'mixer.vco1_dest': 'vcf',
  'mixer.noise_dest': 'vcf',
  'mixer.vco2': 0,
  'mixer.ring': 0,
  'mixer.ext': 0,
  'vco1.mod': 0,
  'vco1.pitch': 0,
  'vcf.mode': 'lpf',
  ...LFO_ROUTE,
  'vcf.env': 'adsr',
  'vca.env': 'ar',
  'vca.hold': 0,
  'vca.mod': 0,
  'adsr.trig_src': 'kybd',
  'ar.trig_src': 'kybd',
  'lfo2.delay': 0,
  'ctrl.porta_mode': 'variable',
};

/** VCO-1's pulse at a width set by hand (0 is square, 10 the thinnest). */
const pulse = (pw: number) => ({ 'vco1.wave': 'pulse', 'vco1.pw_src': 'manual', 'vco1.pw': pw });

const LINKS: MapLinks = {
  wave: {
    control: 'vco1.wave',
    near: 1.6,
    options: {
      tri: { 'vco1.wave': 'tri' },
      saw: { 'vco1.wave': 'saw' },
      sq: { 'vco1.wave': 'square' },
      wide: pulse(4.3),
      narrow: pulse(7.7),
    },
  },
  range: selector('vco1.range', { '32': '32', '16': '16', '8': '8', '4': '4', '2': '2' }),
  knobs: {
    cutoff: { control: 'vcf.cutoff', at: [0, 10] },
    emphasis: { control: 'vcf.res', at: [0, 10] },
    amount: { control: 'vcf.sens', at: [0, 10] },
    filterAttack: { control: 'adsr.attack', at: [0, 10] },
    filterDecay: { control: 'adsr.decay', at: [0, 10] },
    filterSustain: { control: 'adsr.sustain', at: [0, 10] },
    loudAttack: { control: 'ar.attack', at: [0, 10] },
    loudDecay: { control: 'ar.release', at: [0, 10] },
  },
  release: {
    filterRelease: { kind: 'knob', control: 'adsr.release', on: 4.5, off: 0 },
  },
  more: {
    oscLevel: { control: 'mixer.vco1', at: [0, 10] },
    noise: { control: 'mixer.noise', at: [0, 10] },
    lfoRate: { control: 'lfo2.rate', at: [0, 10] },
    lfoDepth: { control: 'vcf.mod', at: [0, 10] },
    lfoRoute: LFO_ROUTE,
    glide: { control: 'ctrl.porta_time', at: [0, 10] },
    keyTrack: [{ control: 'vcf.kybd', on: 10, off: 0 }],
  },
};

/** One sound's settings: VCO-1, the VCF, the ADSR (attack, decay, sustain, release) and the AR (attack, release). */
export interface Sh5Sound {
  wave: ControlValues;
  range: string;
  cutoff: number;
  res: number;
  sens: number;
  adsr: [number, number, number, number];
  ar: [number, number];
}

const panel = (s: Sh5Sound): ControlValues => ({
  ...s.wave,
  'vco1.range': s.range,
  'vcf.cutoff': s.cutoff,
  'vcf.res': s.res,
  'vcf.sens': s.sens,
  'adsr.attack': s.adsr[0],
  'adsr.decay': s.adsr[1],
  'adsr.sustain': s.adsr[2],
  'adsr.release': s.adsr[3],
  'ar.attack': s.ar[0],
  'ar.release': s.ar[1],
});

/** The waves and octaves every SH-5-family sound uses; the rest is tuned per synth. */
export const SH5_WAVES = {
  saw: { 'vco1.wave': 'saw' },
  square: { 'vco1.wave': 'square' },
  tri: { 'vco1.wave': 'tri' },
};

/** A lesson map on the SH-5's panel, for the SH-5 itself or the MS-5. */
export function sh5FamilyMap(
  synthId: string,
  name: string,
  sounds: Record<SoundId, Sh5Sound>
): LessonMap {
  return {
    synthId,
    ...LINKS,
    absent: {
      loudSustain: {
        why: `The ${name}’s AR has no sustain: it holds full volume while a key is down. For a note that dies away while held, keep it short, or set the VCA to ADSR so the loudness follows the filter’s envelope.`,
        reads: 10,
      },
      loudRelease: {
        why: 'The AR always fades over its RELEASE, the Decay slider here. Turn it down for a note that stops dead.',
        reads: true,
      },
      lfoToFilter: {
        why: 'No switch: the VCF’s MOD slider is both. With its switch on LFO-2’s sine, up from 0 the LFO moves the cutoff; at 0 it does not.',
      },
    },
    base: lessonStart(LINKS, QUIET),
    sounds: {
      bass: panel(sounds.bass),
      acid: panel(sounds.acid),
      pluck: panel(sounds.pluck),
      pad: panel(sounds.pad),
      wow: panel(sounds.wow),
    },
    crops: {
      oscbank: {
        areas: ['vco1'],
        settings: ['range', 'wave'],
        caption: 'VCO-1’s RANGE and WAVE FORM switches, with PULSE WIDTH above them.',
      },
      filter: {
        areas: ['vcf'],
        settings: ['cutoff', 'emphasis'],
        caption: 'CUTOFF FREQ. and RESONANCE in the middle of the VCF.',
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
          'amount',
        ],
        caption:
          'SENS. and its AR / ADSR switch in the VCF, the VCA’s switch, then the AR above the ADSR.',
      },
      loudness: {
        areas: ['vca', 'env'],
        settings: ['loudAttack', 'loudDecay'],
        caption: 'The VCA’s AR / ADSR switch on AR hands the loudness to the AR, top right.',
      },
      mixer: {
        areas: ['mixer'],
        settings: ['oscLevel', 'noise'],
        caption: 'The mixer: a level and a destination switch for each source.',
      },
      controllers: {
        areas: ['controllers', 'lfo2', 'vcf'],
        settings: ['lfoRate', 'lfoDepth', 'lfoToFilter', 'glide'],
        caption: 'PORTAMENTO TIME on the left, LFO-2’s RATE, and the VCF’s MOD with its switch.',
      },
      voice: {
        areas: ['vcf'],
        settings: ['keyTrack', 'emphasis', 'cutoff', 'amount'],
        caption: 'KYBD FOLLOW is the VCF’s lower left slider.',
      },
    },
    where: {
      stages: 'VCO-1, VCF, VCA and the envelope generators',
      octave: 'RANGE on VCO-1',
      waves: 'WAVE FORM on VCO-1',
      filter: 'CUTOFF FREQ., then RESONANCE',
      contour: 'SENS. in the VCF, its switch on ADSR, then the ADSR',
      fade: 'The AR, with the VCA’s switch on AR: ATTACK and RELEASE (it has no sustain)',
    },
    meters: { filter: 'env2', loud: 'env1' },
    copy: {
      stations: { osc: 'VCO-1', filter: 'VCF', amp: 'VCA and AR' },
      envelopes: { filter: 'ADSR on the VCF', loud: 'AR on the VCA' },
      octave: `The ${name} counts in organ-pipe feet: 16' is an octave below 8', 4' an octave above.`,
      osc: 'There are two VCOs. Learn on VCO-1: up in the mixer, VCO-2 and the ring modulator down to 0.',
      env: `Two envelope generators: the ADSR, with all four sliders, and the AR, which only rises and falls. The lesson gives the ADSR to the filter and the AR to the loudness, each section’s AR / ADSR switch picking one. The AR holds full while a key is down, so its RELEASE is the loudness’s only fade.`,
      release: 'ADSR release on',
      mixer:
        'A level for each source and a switch for where it goes: through the VCF, the band-pass filter, both, or straight to the VCA. Keep them on VCF. The noise generator picks white or pink.',
      lfo: 'Set the VCF’s MOD switch to LFO-2’s sine, then raise MOD: there is no separate on switch. LFO-2’s RATE sets the speed.',
      voice: [
        'Hold a note and raise RESONANCE slowly. Listen for a thin whistle on top.',
        'Set SENS. to zero, so only CUTOFF FREQ. sets the whistle’s pitch.',
        'Turn VCO-1 down to 0 in the mixer. The whistle is now the whole sound.',
        'Raise KYBD FOLLOW to 10. The cutoff then moves an octave for every octave you play, so the whistle plays in tune.',
        'Leave a touch of NOISE in the mixer for a breathy, flute-like edge.',
      ],
      labels: {
        osc: 'VCO-1',
        emphasis: 'Resonance',
        amount: 'Sens.',
        envAmount: 'Sens.',
        depth: 'VCF MOD',
        toFilter: 'VCF MOD',
      },
    },
  };
}

export const sh5Map = sh5FamilyMap('sh-5', 'SH-5', {
  bass: {
    wave: SH5_WAVES.saw,
    range: '16',
    cutoff: 3.4,
    res: 1.7,
    sens: 4.3,
    adsr: [0, 4.8, 3, 4.8],
    ar: [0, 4.6],
  },
  acid: {
    wave: SH5_WAVES.square,
    range: '8',
    cutoff: 2.8,
    res: 7.3,
    sens: 7.4,
    adsr: [0, 4, 0, 4],
    ar: [0, 0.9],
  },
  pluck: {
    wave: SH5_WAVES.saw,
    range: '4',
    cutoff: 4,
    res: 2.5,
    sens: 6.4,
    adsr: [0, 3.8, 0, 3.8],
    ar: [0, 4.7],
  },
  pad: {
    wave: SH5_WAVES.tri,
    range: '8',
    cutoff: 4.6,
    res: 1.3,
    sens: 3.2,
    adsr: [8.3, 6.8, 6, 6.8],
    ar: [8.8, 6.8],
  },
  wow: {
    wave: SH5_WAVES.square,
    range: '16',
    cutoff: 2.6,
    res: 5.1,
    sens: 8,
    adsr: [6.2, 5.2, 1, 5.2],
    ar: [0, 5],
  },
});
