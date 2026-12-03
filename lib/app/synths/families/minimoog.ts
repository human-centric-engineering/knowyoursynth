/**
 * The Minimoog family's map (t-386): Behringer's Model D and Moog's own reissue of the Minimoog Model D, which the
 * Behringer copies. The two share every control the panels have in common, under the Model D's ids
 * (`defs/minimoog-kit.ts`). What differs:
 *
 * - The Model D's MOD DEPTH knob, which the Minimoog lacks: its mod wheel is the only depth.
 * - The Model D's FILTER MODE (the Minimoog's filter is low-pass only) and its two decay switches, where the Minimoog
 *   has one for both contours. Going to the Minimoog, LOUD DECAY carries, since it is the one you hear: with it off
 *   the note stops dead, so the filter's release is never heard. Going back, DECAY sets LOUD DECAY and FILTER DECAY
 *   stays as it is, for the same reason.
 * - The Minimoog's GLIDE switch: with it off, its GLIDE knob does nothing, so the Model D's GLIDE goes to 0.
 * - The patch points: the Model D's LFO, mixer and contour jacks, and the Minimoog's top-panel trigger, pitch, gate
 *   and velocity. The jacks both have keep their ids.
 *
 * TUNE turns two semitones either way on the Minimoog, half a semitone less than on the Model D; the translation clamps
 * it. GLIDE carries by position, so a long glide on one is a different time on the other.
 *
 * Behringer's D MINI (t-387) joins them, built on the same voice but smaller. Its controls keep the Model D's ids where
 * the two agree (the filter, MOD DEPTH, LFO RATE, the two modulation switches, NOISE and its colour, VOLUME); what the
 * links rename or explain:
 *
 * - **One WAVEFORM and one SCALE** for all three VCOs carry to and from Oscillator 1's. The other two oscillators'
 *   waves, ranges and FREQUENCY knobs have nothing to go to: on the D MINI, MODE and DETUNE set the VCOs' intervals.
 *   SCALE's 1′ is above the others' 2′, and their LO below its 32′, so each carries as the nearest.
 * - **One contour** for the filter and the loudness carries to and from the loudness contour, the one you hear, and its
 *   CONTOUR DECAY to and from the switch that releases the loudness (LOUD DECAY, or the Minimoog's DECAY).
 * - **NOISE** carries as a level. The others' noise ON switch has no match: going to the D MINI, a level whose switch was
 *   off goes to 0, as it was not heard; coming from it, any level turns the switch on.
 * - **MODE, DETUNE, TRIGGER SYNC** and the LFO's SAW and RAND are the D MINI's own; the others' glide, tune, mod mix,
 *   mixer levels, keyboard control, filter contour and patch points are theirs.
 */
import type { FamilyMap } from '@/lib/app/synths/families/translate';

const NO_DEPTH =
  'The Minimoog has no MOD DEPTH knob: its mod wheel is the only modulation depth, so push the wheel up to hear it';

// ── The D MINI (t-387) ───────────────────────────────────────────────────
const dMiniLacks = (name: string): Record<string, string> => ({
  'voice.mode': `MODE has no match: the ${name}’s three oscillators always play one note, tuned with their own RANGE and FREQUENCY`,
  'osc.detune': `DETUNE has no match: the ${name}’s Oscillators 2 and 3 have FREQUENCY knobs of their own to detune them`,
  'lfo.keySync': `The ${name}’s LFO runs free: it cannot restart on each key`,
});
const TO_D_MINI_LACKS = {
  'osc2.*':
    'The D MINI’s three VCOs share one WAVEFORM and SCALE, and its MODE and DETUNE set their intervals',
  'osc3.*':
    'The D MINI’s three VCOs share one WAVEFORM and SCALE, and its MODE and DETUNE set their intervals',
  'mix.osc*':
    'The D MINI’s VCOs go into the filter at a fixed level, with no switch or level of their own',
  'mix.noiseOn': 'The D MINI has no noise switch: NOISE’s level alone sets it',
  'mix.ext*': 'The D MINI has no external input',
  'mod.mix': 'The D MINI’s only modulation source is its LFO',
  'mod.srcA': 'The D MINI’s only modulation source is its LFO',
  'mod.srcB': 'The D MINI’s only modulation source is its LFO',
  'filter.kbd*': 'The D MINI’s filter does not follow the keys',
  'fenv.*':
    'The D MINI has one contour for the filter and the loudness, and it takes the loudness contour’s settings',
  'ctl.glide': 'The D MINI has no glide',
  'ctl.tune': 'The D MINI has no master tuning knob: it tunes itself',
  'out.mainOn': 'The D MINI has no output switch',
  'out.a440': 'The D MINI has no A-440 tone',
  'out.phones': 'The D MINI has one VOLUME, for its headphone socket',
  'j.*': 'The D MINI has no patch points: only its headphone socket',
};
const SCALE_TO = {
  'osc.wave': { to: 'osc1.wave' },
  'osc.scale': {
    to: 'osc1.range',
    options: {
      '1': { to: '2', lost: 'Oscillator 1 goes no higher than 2′, an octave below SCALE’s 1′' },
    },
  },
  'contour.attack': { to: 'aenv.attack' },
  'contour.decay': { to: 'aenv.decay' },
  'contour.sustain': { to: 'aenv.sustain' },
  'mix.noise': { sets: { 'mix.noiseOn': true } },
};
const SCALE_FROM = {
  'osc1.wave': { to: 'osc.wave' },
  'osc1.range': {
    to: 'osc.scale',
    options: { lo: { to: '32', lost: 'The D MINI’s SCALE goes no lower than 32′' } },
  },
  'aenv.attack': { to: 'contour.attack' },
  'aenv.decay': { to: 'contour.decay' },
  'aenv.sustain': { to: 'contour.sustain' },
  'mix.noise': {
    dropWhen: {
      when: { id: 'mix.noiseOn', eq: false },
      reason: 'The D MINI has no noise switch: with it off there was no noise, so NOISE goes to 0',
      set: 0,
    },
  },
};

export const MINIMOOG_FAMILY: FamilyMap = {
  family: 'minimoog',
  links: [
    {
      from: 'model-d',
      to: 'minimoog-model-d',
      controls: { 'env.loudDecay': { to: 'env.decay' } },
      lacks: {
        'mod.depth': NO_DEPTH,
        'filter.mode': 'The Minimoog’s filter is low-pass only',
        'env.filterDecay':
          'The Minimoog has one DECAY switch for both contours, and it takes LOUD DECAY’s setting',
        'j.lfoCv': 'The Minimoog has no LFO CV input',
        'j.lfoTri': 'The Minimoog has no LFO outputs',
        'j.lfoSq': 'The Minimoog has no LFO outputs',
        'j.mix': 'The Minimoog has no mixer output',
        'j.fcGate': 'The Minimoog has no gate input for the filter contour alone',
        'j.lcGate': 'The Minimoog has no gate input for the loudness contour alone',
        'j.filtCont': 'The Minimoog has no contour outputs',
        'j.loudCont': 'The Minimoog has no contour outputs',
      },
    },
    {
      from: 'minimoog-model-d',
      to: 'model-d',
      controls: {
        'env.decay': { to: 'env.loudDecay' },
        'ctl.glide': {
          dropWhen: {
            when: { id: 'ctl.glideOn', eq: false },
            reason:
              'The Model D has no GLIDE switch: with the Minimoog’s off there was no glide, so its GLIDE goes to 0',
            set: 0,
          },
        },
      },
      lacks: {
        'ctl.glideOn': 'The Model D has no GLIDE switch: its GLIDE knob alone sets the slide',
        'j.extTrig': 'The Model D has no trigger input for both contours at once',
        'j.pitchOut': 'The Model D has no pitch output',
        'j.gateOut': 'The Model D has no gate output',
        'j.velOut': 'The Model D has no velocity output',
      },
    },
    {
      from: 'd-mini',
      to: 'model-d',
      controls: { ...SCALE_TO, 'contour.decayOn': { to: 'env.loudDecay' } },
      lacks: dMiniLacks('Model D'),
    },
    {
      from: 'model-d',
      to: 'd-mini',
      controls: { ...SCALE_FROM, 'env.loudDecay': { to: 'contour.decayOn' } },
      lacks: {
        ...TO_D_MINI_LACKS,
        'filter.mode': 'The D MINI’s filter is low-pass only',
        'env.filterDecay':
          'The D MINI has one CONTOUR DECAY switch, and it takes LOUD DECAY’s setting',
      },
    },
    {
      from: 'd-mini',
      to: 'minimoog-model-d',
      controls: { ...SCALE_TO, 'contour.decayOn': { to: 'env.decay' } },
      lacks: { ...dMiniLacks('Minimoog'), 'mod.depth': NO_DEPTH },
    },
    {
      from: 'minimoog-model-d',
      to: 'd-mini',
      controls: { ...SCALE_FROM, 'env.decay': { to: 'contour.decayOn' } },
      lacks: {
        ...TO_D_MINI_LACKS,
        'ctl.glideOn': 'The D MINI has no glide',
      },
    },
  ],
};
