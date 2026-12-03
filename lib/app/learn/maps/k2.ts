import { lessonStart, selector, type LessonMap, type MapLinks } from '@/lib/app/learn/lesson-map';

/**
 * The lesson on the Behringer K-2 (`f-learn` t-381), which copies Korg's MS-20 panel. It plays VCO 1, and lacks three
 * of the lesson's ideas, as the SH-09 does (`maps/sh-09.ts`):
 * - **One envelope for both.** ENVELOPE GENERATOR 2 always works the amplifier, and its EG2/EXT knob in the low-pass
 *   filter's CUTOFF FREQUENCY MODULATION is the envelope amount. Both of the lesson's envelopes stand for its ATTACK,
 *   DECAY, SUSTAIN and RELEASE. ENVELOPE GENERATOR 1 (delay, attack, release) is left alone: it moves nothing here.
 * - **No noise source in the mixer.** Noise is the fourth position of VCO 1's WAVE FORM, so it replaces the oscillator,
 *   and VCO1 LEVEL is the noise's level. The lesson reads noise as 0 whatever WAVE FORM says, and noise is none of its
 *   waves, so turned to noise by hand the drawings keep the wave they had, as on the SH-09.
 * - **No key tracking.** The MS-20's filters do not follow the keys unless patched.
 * The low-pass filter's MG/T.EXT knob is the LFO's route and depth at once, so there is no filter modulation switch
 * either. The high-pass filter sits fully open, so the lesson's filter is the low-pass alone.
 *
 * VCO 1's sawtooth is a reverse sawtooth: it falls slowly and rises at once, the Model D's mirrored, and sounds the
 * same. The square is the pulse with PW at 0; the wide and narrow pulses are the Model D's widths.
 *
 * The sounds are the Model D's (`maps/model-d.ts`) carried over through the two engines' curves (the same cutoff in Hz,
 * resonance on the engine's common scale, EG2/EXT square-law over its eight octaves), with the one envelope a
 * compromise between the Model D's two: the held sounds keep some sustain so the note does not die, which leaves the
 * filter open by that much too, so their amounts are a little lower. The Pluck plays 4' and the Pad a triangle, the
 * nearest wave to the shark tooth. Listening is still to do.
 */

/**
 * The modulation generator's triangle, WAVE FORM at the middle: the smooth sweep the lesson draws. Set from the start,
 * not as the LFO's route: the filter's MG knob carries the generator to the filter whatever its wave, so the lesson
 * reads the LFO as on the filter by that knob alone.
 */
const LFO_SHAPE = { 'mg.wave': 5 };

/**
 * Every sound starts from this: VCO 1 alone (VCO2 LEVEL down), nothing moving its pitch, the high-pass filter open with
 * no peak, the later filter circuit (FILTER 2), no hold on the envelope, no glide, no LFO on the filter.
 */
const QUIET = {
  'mix.vco2': 0,
  'fmod.mg': 0,
  'fmod.eg1': 0,
  'hpf.cutoff': 0,
  'hpf.peak': 0,
  'hpmod.mg': 0,
  'hpmod.eg2': 0,
  'lpf.type': '2',
  'lpmod.mg': 0,
  ...LFO_SHAPE,
  'mg.freq': 4.5,
  'eg2.hold': 0,
  'porta.time': 0,
  'tune.master': 0,
};

/** VCO 1's pulse at PW `pw` (0 is square; the Model D's wide pulse is 30% duty, its narrow 14%). */
const pulse = (pw: number) => ({ 'vco1.wave': 'pulse', 'vco1.pw': pw });

const LINKS: MapLinks = {
  wave: {
    control: 'vco1.wave',
    near: 1.8,
    options: {
      tri: { 'vco1.wave': 'tri' },
      saw: { 'vco1.wave': 'rsaw' },
      sq: pulse(0),
      wide: pulse(4.8),
      narrow: pulse(8.6),
    },
  },
  range: selector('vco1.scale', { '32': '32', '16': '16', '8': '8', '4': '4' }),
  knobs: {
    cutoff: { control: 'lpf.cutoff', at: [0, 10] },
    emphasis: { control: 'lpf.peak', at: [0, 10] },
    amount: { control: 'lpmod.eg2', at: [0, 10] },
    filterAttack: { control: 'eg2.attack', at: [0, 10] },
    filterDecay: { control: 'eg2.decay', at: [0, 10] },
    filterSustain: { control: 'eg2.sustain', at: [0, 10] },
    loudAttack: { control: 'eg2.attack', at: [0, 10] },
    loudDecay: { control: 'eg2.decay', at: [0, 10] },
    loudSustain: { control: 'eg2.sustain', at: [0, 10] },
  },
  release: {
    filterRelease: { kind: 'knob', control: 'eg2.release', on: 4.5, off: 0 },
    loudRelease: { kind: 'knob', control: 'eg2.release', on: 4.5, off: 0 },
  },
  more: {
    oscLevel: { control: 'mix.vco1', at: [0, 10] },
    lfoRate: { control: 'mg.freq', at: [0, 10] },
    lfoDepth: { control: 'lpmod.mg', at: [0, 10] },
    lfoRoute: {},
    glide: { control: 'porta.time', at: [0, 10] },
    keyTrack: [],
  },
};

/** One sound: VCO 1's wave and SCALE, the low-pass filter, and ENVELOPE GENERATOR 2's attack, decay, sustain, release. */
const sound = (
  wave: Record<string, string | number>,
  scale: '32' | '16' | '8' | '4',
  cutoff: number,
  peak: number,
  amount: number,
  eg2: [number, number, number, number]
) => ({
  ...wave,
  'vco1.scale': scale,
  'lpf.cutoff': cutoff,
  'lpf.peak': peak,
  'lpmod.eg2': amount,
  'eg2.attack': eg2[0],
  'eg2.decay': eg2[1],
  'eg2.sustain': eg2[2],
  'eg2.release': eg2[3],
});

export const k2Map: LessonMap = {
  synthId: 'k2',
  ...LINKS,
  absent: {
    noise: {
      why: 'The K-2’s noise is the last position of VCO 1’s WAVE FORM, so it takes the oscillator’s place: turn WAVE FORM to it, and VCO1 LEVEL is the noise’s level.',
      reads: 0,
    },
    lfoToFilter: {
      why: 'No switch: the low-pass filter’s MG/T.EXT knob is both. Up from 0, the modulation generator moves the cutoff; at 0 it does not.',
    },
    keyTrack: {
      why: 'Nothing to switch: the K-2’s filters do not follow the keys, as on the MS-20. The patch panel can send the keyboard to them.',
      reads: false,
    },
  },
  base: lessonStart(LINKS, QUIET),
  sounds: {
    bass: sound({ 'vco1.wave': 'rsaw' }, '16', 3.5, 2, 5.5, [0, 6, 6, 4.5]),
    acid: sound(pulse(0), '8', 2.8, 8.4, 8.6, [0, 5.3, 3, 0]),
    pluck: sound({ 'vco1.wave': 'rsaw' }, '4', 4.1, 2.9, 8, [0, 5.6, 0, 4.5]),
    pad: sound({ 'vco1.wave': 'tri' }, '8', 4.7, 1.5, 5, [8.5, 7.4, 8, 6.6]),
    wow: sound(pulse(0), '16', 2.6, 5.9, 8.9, [6.8, 6.3, 5, 5]),
  },
  crops: {
    oscbank: {
      areas: ['vco1'],
      settings: ['range', 'wave'],
      caption: 'VCO 1: WAVE FORM at the top, PW, and SCALE below.',
    },
    filter: {
      areas: ['lpf'],
      settings: ['cutoff', 'emphasis'],
      caption: 'CUTOFF FREQUENCY and PEAK in the low-pass filter.',
    },
    contours: {
      areas: ['lpf', 'lpmod', 'eg2'],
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
      caption: 'The low-pass filter’s EG2/EXT knob, then ENVELOPE GENERATOR 2 on the right.',
    },
    loudness: {
      areas: ['eg2', 'vca'],
      settings: ['loudAttack', 'loudDecay', 'loudSustain', 'loudRelease'],
      caption:
        'ENVELOPE GENERATOR 2 always works the amplifier: the same envelope as the filter’s.',
    },
    mixer: {
      areas: ['mixer'],
      settings: ['oscLevel', 'noise'],
      caption: 'The VCO MIXER: VCO1 LEVEL and VCO2 LEVEL.',
    },
    controllers: {
      areas: ['porta', 'mg', 'lpmod'],
      settings: ['lfoRate', 'lfoDepth', 'lfoToFilter', 'glide'],
      caption:
        'PORTAMENTO, the MODULATION GENERATOR’s FREQUENCY, and the low-pass filter’s MG/T.EXT.',
    },
    voice: {
      areas: ['lpf', 'lpmod'],
      settings: ['emphasis', 'cutoff', 'amount', 'keyTrack'],
      caption:
        'The low-pass filter. Its cutoff does not follow the keys, so there is no switch for it.',
    },
  },
  where: {
    stages: 'VCO 1, the low-pass filter, the amplifier and ENVELOPE GENERATOR 2',
    octave: 'SCALE on VCO 1',
    waves: 'WAVE FORM on VCO 1: triangle, sawtooth (reversed) and the pulse, with PW for its width',
    filter: 'The low-pass filter’s CUTOFF FREQUENCY, then PEAK',
    contour: 'EG2/EXT in the low-pass filter’s modulation, then ENVELOPE GENERATOR 2',
    fade: 'The same ENVELOPE GENERATOR 2: it always works the amplifier',
  },
  meters: { filter: 'env2', loud: 'env2' },
  copy: {
    stations: { osc: 'VCO 1', filter: 'Low-pass filter', amp: 'Envelope generator 2' },
    envelopes: { filter: 'envelope 2 on the filter', loud: 'envelope 2 on the amplifier' },
    octave:
      "The K-2 counts in organ-pipe feet: SCALE on VCO 1 runs 32' to 4', and 16' is an octave below 8'.",
    osc: 'There are two VCOs. Learn on VCO 1, with VCO2 LEVEL down in the mixer. Its sawtooth runs backwards, falling slowly and rising at once; it sounds the same as a forward one.',
    env: 'There are two envelope generators, but only the second works the sound: it always shapes the loudness, and EG2/EXT in the low-pass filter sets how far it opens the cutoff. So both tabs here turn the same ATTACK, DECAY, SUSTAIN and RELEASE. The first moves pitch, through EG1/EXT.',
    release: 'RELEASE on',
    mixer:
      'The VCO MIXER has a level for each VCO and nothing else. Noise is not a source of its own: it is the last position of VCO 1’s WAVE FORM.',
    lfo: 'The modulation generator is the K-2’s LFO. Its FREQUENCY sets the speed and WAVE FORM its shape; the low-pass filter’s MG/T.EXT knob sets how far it moves the cutoff.',
    voice: [
      'Hold a note and raise the low-pass filter’s PEAK slowly. Listen for a scream on top: the MS-20’s filters are known for it.',
      'Set EG2/EXT to zero, so only CUTOFF FREQUENCY sets the whistle’s pitch.',
      'Turn VCO1 LEVEL down in the mixer. The whistle is now the whole sound.',
      'There is no key tracking, so the whistle stays on one pitch whatever you play: tune it with CUTOFF FREQUENCY.',
      'There is no noise to add under it: on the K-2 noise takes VCO 1’s place.',
    ],
    labels: {
      osc: 'VCO 1',
      emphasis: 'Peak',
      amount: 'EG2/EXT',
      envAmount: 'EG2/EXT',
      depth: 'MG/T.EXT',
      toFilter: 'MG/T.EXT',
    },
  },
};
