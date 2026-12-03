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
 */
import type { FamilyMap } from '@/lib/app/synths/families/translate';

const NO_DEPTH =
  'The Minimoog has no MOD DEPTH knob: its mod wheel is the only modulation depth, so push the wheel up to hear it';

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
  ],
};
