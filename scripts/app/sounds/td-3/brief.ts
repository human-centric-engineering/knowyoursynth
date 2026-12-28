/** The TD-3's brief (`f-library-blueprint`): the 303's voice with a distortion pedal built in, and that is what sets it apart. */
import { accentsOf, num, rides, slidesOf, type Brief } from '@/scripts/app/sounds/brief-kit';

export const BRIEF: Brief = {
  abilities: [
    {
      name: 'Slides',
      why: 'A slid step glides into the next without a new attack: the 303’s own phrasing.',
      used: (p) => slidesOf(p) > 0,
    },
    {
      name: 'Accents that sweep the filter',
      why: 'An accent is louder and pushes the filter too, so a line of one pitch has a melody.',
      used: (p) => accentsOf(p) > 0 && num(p, 'amp.accent') >= 5,
    },
    {
      name: 'The squelch',
      why: 'High resonance with a short, deep envelope.',
      used: (p) =>
        num(p, 'filter.res') >= 7 && num(p, 'filter.envMod') >= 5 && num(p, 'env.decay') <= 5,
    },
    {
      name: 'The filter ridden by hand',
      why: 'An acid track is one line, and a hand on CUT OFF FREQ, RESONANCE, ENV MOD or DECAY.',
      used: (p) => rides(p, 'filter.cutoff', 'filter.res', 'filter.envMod', 'env.decay'),
    },
    {
      name: 'Its own distortion',
      why: 'DRIVE, TONE and LEVEL after the VCA: fuzz bass, hard acid, organs and noise the TB-303 needs a pedal for.',
      used: (p) => p.values['dist.on'] === true,
    },
    {
      name: 'The distortion ridden by hand',
      why: 'DRIVE and TONE move under the line, so a riff can go from clean to torn without a new note.',
      used: (p) => rides(p, 'dist.drive', 'dist.tone'),
    },
    {
      name: 'The square wave',
      why: 'Hollower than its saw, and with slides nearly a voice.',
      used: (p) => p.values['osc.wave'] === 'sq',
    },
  ],
  mix: { bass: [0.5, 0.7], seq: [0.1, 0.25], lead: [0.05, 0.15], pluck: [0.03, 0.1] },
  ownEffects: ['dist.on'],
  rides: ['filter.cutoff', 'filter.res', 'filter.envMod', 'env.decay', 'dist.drive', 'dist.tone'],
  leaveOut: [
    'Pads, strings and chords: one oscillator, one note, and an envelope with no attack or sustain.',
    'Vibrato: it has no LFO and no wheel.',
  ],
  // Its songs are a hand on the filter, more than any other synth's. Its riffs are one- and two-bar loops, so where a
  // Model D patch has a longer pattern, one of these has a part B.
  targets: { lanes: [0.25, 0.4], twoPart: [0.25, 0.6] },
};
