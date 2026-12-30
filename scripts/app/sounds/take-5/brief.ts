/**
 * The Take 5's brief (`f-library-blueprint` t-517), from its definition's `toEngine()`: five voices whose oscillators
 * change shape under one knob, an Envelope 1 that can be spared from the filter, and one effect and a reverb of its own.
 */
import { chordOf, num, rides, type Brief, type Played } from '@/scripts/app/sounds/brief-kit';

/** Envelope 1 is let off the filter and sent to one of `to`. */
const auxTo = (p: Played, ...to: string[]): boolean =>
  p.values['env.routing'] !== 'filter-amp' &&
  num(p, 'env1.amount') !== 0 &&
  to.includes(String(p.values['env1.dest']));
/** The effects that change what a sound is, where a delay, a chorus or a reverb only changes where it is. */
const COLOURS = ['tape1', 'tape2', 'flanger', 'phaser', 'hpf', 'dist', 'rotary'];
/** The LFO shapes that jump, which is where voices out of step are plain to hear. */
const JUMPS = ['saw', 'rsaw', 'sq', 'sh'];
const jumps = (p: Played, n: 1 | 2): boolean =>
  num(p, `lfo${n}.amt`) !== 0 &&
  p.values[`lfo${n}.dest`] !== 'none' &&
  JUMPS.includes(String(p.values[`lfo${n}.shape`]));

export const BRIEF: Brief = {
  abilities: [
    {
      name: 'SHAPE ridden by hand',
      why: 'One knob runs from sine through sawtooth to a thin pulse, so a tune can change instrument as it plays.',
      used: (p) => rides(p, 'osc1.shape', 'osc2.shape'),
    },
    {
      name: 'Envelope 1 on one thing',
      why: 'ENV ROUTING spares it from the filter, for one oscillator’s pitch or for the resonance alone.',
      used: (p) => auxTo(p, 'osc1', 'osc2', 'res'),
    },
    {
      name: 'Organ gate with a click',
      why: 'The third routing plays the keys as an organ’s, all on or all off, and leaves Envelope 1 to make the click or the chiff.',
      used: (p) =>
        p.values['env.routing'] === 'aux-filtergate' && auxTo(p, 'osc-all', 'osc1', 'osc2', 'res'),
    },
    {
      name: 'FM between the oscillators',
      why: 'Sine into sine, as a digital synth does it, through an analogue filter.',
      used: (p) => p.values['osc.fm'] === true && num(p, 'mix.osc2') > 0,
    },
    {
      name: 'An LFO in every voice',
      why: 'Each note has its own copy, out of step with the others, so one chord moves in five places.',
      used: (p) =>
        p.values['voice.unison'] !== true && chordOf(p) >= 2 && (jumps(p, 1) || jumps(p, 2)),
    },
    {
      name: 'Its effect as part of the sound',
      why: 'Rotating speaker, tape, phaser, flanger, distortion or high-pass, saved with the patch and turned by hand.',
      used: (p) => p.values['fx.on'] === true && COLOURS.includes(String(p.values['fx.type'])),
    },
    {
      name: 'Arpeggios over octaves',
      why: 'Up to three octaves, in five orders and at any division of its own clock.',
      used: (p) =>
        p.values['arp.on'] === true &&
        (p.values['arp.octave'] !== '1' || p.values['arp.mode'] !== 'up'),
    },
    {
      name: 'Voices drifting apart',
      why: 'VINTAGE lets the tuning wander, from a well-kept old synth to a broken one.',
      used: (p) => num(p, 'voice.vintage') >= 3,
    },
  ],
  mix: {
    lead: [0.12, 0.2],
    keys: [0.12, 0.2],
    bass: [0.1, 0.17],
    pad: [0.08, 0.16],
    perc: [0.05, 0.1],
    fx: [0.05, 0.1],
    seq: [0.05, 0.12],
    brass: [0.03, 0.08],
    pluck: [0.03, 0.08],
  },
  ownEffects: ['One of eleven effects', 'Reverb', 'Overdrive'],
  rides: [
    'osc1.shape',
    'vcf.cutoff',
    'vcf.resonance',
    'vcf.drive',
    'env1.amount',
    'env1.decay',
    'env2.release',
    'mix.osc2',
    'mix.noise',
    'lfo1.freq',
    'lfo1.amt',
    'drive.amount',
    'glide.time',
    'fx.time',
    'fx.mix',
    'voice.vintage',
  ],
  leaveOut: [
    'Chords of six notes: it has five voices, and the first note would be cut off.',
    'Chords in unison: UNISON plays one note here.',
    'Its own sequencer: the app’s plays its patterns.',
    'RING MOD: the effect passes the sound through dry here.',
    'Two sounds at once: it has no split and no layers.',
  ],
  targets: {
    // Its own effect and reverb come first, and 169 patches use one or both: the rack is for what one effect leaves out
    effects: [0.2, 0.45],
    // It has 126 researched parts already, and a patch opens with only one pattern
    twoPart: [0.2, 0.6],
    // Two hundred patches, most of them one good trick well explained: to reach 15% would take a dozen more for the count
    advanced: [0.1, 0.3],
  },
};
