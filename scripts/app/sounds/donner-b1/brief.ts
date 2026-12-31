/**
 * The Donner B1's brief (`f-library-blueprint` t-519), from its definition's `toEngine()`: the 303's voice, one oscillator,
 * one decay envelope, slides and accents, with a saturation and then a delay built in. The delay is what sets it apart.
 */
import {
  accentsOf,
  num,
  rides,
  slidesOf,
  type Brief,
  type Played,
} from '@/scripts/app/sounds/brief-kit';

const echoes = (p: Played): boolean => p.values['dly.on'] === true && num(p, 'dly.level') > 0;
/** The delay's TIME in seconds, as the definition reads the knob: 40 ms to half a second. */
const echoTime = (p: Played): number => 0.04 * Math.pow(0.5 / 0.04, num(p, 'dly.time') / 10);
/** The echoes that fall on the grid, in beats: a sixteenth, a triplet, an eighth, a dotted eighth, a quarter. */
const DIVISIONS = [1 / 4, 1 / 3, 1 / 2, 2 / 3, 3 / 4, 1];
/** Its first echo lands within a twenty-fifth of a division: at 120 BPM a sixteenth is then no more than 5 ms out. */
const inTime = (p: Played): boolean => {
  const beats = (echoTime(p) * (p.pattern?.bpm ?? p.sound.phrase.bpm)) / 60;
  return DIVISIONS.some((d) => Math.abs(beats / d - 1) <= 0.04);
};

export const BRIEF: Brief = {
  abilities: [
    {
      name: 'Slides',
      why: 'A slid step glides into the next without a new attack, and the rest do not: the 303’s own phrasing. A Model D glides on every note or none.',
      used: (p) => slidesOf(p) > 0,
    },
    {
      name: 'Accents that sweep the filter',
      why: 'An accent is louder and pushes the filter too, so a line of one pitch has a melody.',
      used: (p) => accentsOf(p) > 0 && num(p, 'vca.accent') >= 5,
    },
    {
      name: 'The squelch',
      why: 'High resonance with a short, deep envelope.',
      used: (p) =>
        num(p, 'vcf.resonance') >= 7 && num(p, 'vcf.depth') >= 5 && num(p, 'env.decay') <= 5,
    },
    {
      name: 'The filter ridden by hand',
      why: 'An acid track is one line, and a hand on CUT OFF, RESONANCE, DEPTH or DECAY.',
      used: (p) => rides(p, 'vcf.cutoff', 'vcf.resonance', 'vcf.depth', 'env.decay'),
    },
    {
      name: 'An echo that joins the riff',
      why: 'Its own delay set to a division of the tempo plays between the notes: eighths become sixteenths, and one line becomes two.',
      used: (p) => echoes(p) && inTime(p),
    },
    {
      name: 'The echo thrown by hand',
      why: 'LEVEL or FEEDBACK turned up on one note and down again, as a dub engineer does, and TIME bends the pitch of what is still sounding.',
      used: (p) => echoes(p) && rides(p, 'dly.level', 'dly.feedback', 'dly.time'),
    },
    {
      name: 'Its own saturation',
      why: 'DRIVE and TONE after the VCA, so an accent breaks up more than the notes round it: hard acid and fuzz bass with no pedal.',
      used: (p) => p.values['sat.on'] === true && num(p, 'sat.drive') >= 4,
    },
  ],
  mix: {
    bass: [0.4, 0.55],
    seq: [0.13, 0.22],
    pluck: [0.08, 0.16],
    lead: [0.08, 0.15],
    fx: [0.05, 0.1],
    keys: [0.03, 0.08],
  },
  ownEffects: ['Saturation', 'Delay'],
  rides: [
    'vcf.cutoff',
    'vcf.resonance',
    'vcf.depth',
    'env.decay',
    'vca.accent',
    'dly.level',
    'dly.feedback',
    'dly.time',
    'sat.drive',
    'sat.tone',
    'vco.pitch',
  ],
  leaveOut: [
    'Pads, strings and chords: one oscillator, one note, and an envelope with no attack or sustain.',
    'Vibrato and a wobble that runs by itself: it has no LFO. A lane on PITCH or CUT OFF is a hand doing it.',
    'A long slid melody: a slide does not start the envelope again, so the line fades as it goes.',
    'Its own sequencer and arpeggiator: the app’s sequencer plays its patterns here.',
    'An echo longer than half a second, or a second delay from the rack on top of its own.',
  ],
  targets: {
    // Its own saturation and delay come first, and most patches use one or both. The rack is only for what it lacks, a
    // room or a chorus, and for the few that use neither: well under half (owner ruling, 2026-12-31)
    effects: [0.15, 0.45],
    // Its songs are a hand on the filter or the echo, as the 303's are on the filter
    lanes: [0.25, 0.4],
  },
};
