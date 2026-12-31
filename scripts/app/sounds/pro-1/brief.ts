/**
 * The Pro-1's brief (`f-library-blueprint` t-495), from its definition's `toEngine()`: one voice of the Pro-One kind, two
 * oscillators, a matrix of three sources and five destinations, an LFO that is also the clock, and no effects of its own.
 */
import { chordOf, num, type Brief, type Played } from '@/scripts/app/sounds/brief-kit';

const lit = (p: Played, ...ids: string[]): boolean => ids.some((id) => p.values[id] === true);
const hearsA = (p: Played): boolean => num(p, 'mix.oscA') > 0 && lit(p, 'oscA.saw', 'oscA.pulse');
const lfoRuns = (p: Played): boolean => lit(p, 'lfo.saw', 'lfo.tri', 'lfo.pulse');
/** Oscillator B makes a wave, whatever its level: the matrix takes it before the mixer. */
const bRuns = (p: Played): boolean => lit(p, 'oscB.saw', 'oscB.tri', 'oscB.pulse');
const bIsSlow = (p: Played): boolean => p.values['oscB.lo'] === 'lo';

type Source = 'env' | 'oscB' | 'lfo';
const DESTS = ['mod.toAFreq', 'mod.toAPw', 'mod.toBFreq', 'mod.toBPw', 'mod.toFilter'];
/** A source is turned up, and one of these destinations listens to its bus, the WHEEL's or the DIRECT one. */
const reaches = (p: Played, source: Source, ...dests: string[]): boolean =>
  num(p, `mod.${source}Amt`) > 0 &&
  (source !== 'lfo' || lfoRuns(p)) &&
  (source !== 'oscB' || bRuns(p)) &&
  dests.some((id) => p.values[id] === p.values[`mod.${source}Route`]);

/** REPEAT fires the envelopes. DRONE holds the gate open and stops it. */
const repeats = (p: Played): boolean =>
  p.values['mode.repeat'] === true && p.values['mode.drone'] !== true;

export const BRIEF: Brief = {
  abilities: [
    {
      name: 'Sync, swept',
      why: 'Oscillator B holds the note while the envelope or the LFO drags Oscillator A: a tearing lead or a talking one. A Model D has no sync.',
      used: (p) =>
        p.values['oscA.sync'] === true &&
        hearsA(p) &&
        (reaches(p, 'env', 'mod.toAFreq') || reaches(p, 'lfo', 'mod.toAFreq')),
    },
    {
      name: 'Oscillator B shaking A’s pitch',
      why: 'Bells, glass and clanks. Only A is shaken, so B can still hold the note, where a Model D shakes all its oscillators at once.',
      used: (p) =>
        !bIsSlow(p) &&
        hearsA(p) &&
        reaches(p, 'oscB', 'mod.toAFreq') &&
        !reaches(p, 'oscB', 'mod.toBFreq'),
    },
    {
      name: 'Oscillator B shaking the filter',
      why: 'A growl with an amount and a route of its own, so the LFO is still free for something else. A Model D gives up its third oscillator for it.',
      used: (p) => !bIsSlow(p) && reaches(p, 'oscB', 'mod.toFilter'),
    },
    {
      name: 'A moving pulse width',
      why: 'The LFO or Oscillator B widens and narrows the pulse, so one oscillator sounds like several. A Model D’s widths are fixed.',
      used: (p) =>
        (['lfo', 'oscB'] as const).some(
          (source) =>
            (hearsA(p) && p.values['oscA.pulse'] === true && reaches(p, source, 'mod.toAPw')) ||
            (num(p, 'mix.oscB') > 0 &&
              p.values['oscB.pulse'] === true &&
              reaches(p, source, 'mod.toBPw'))
        ),
    },
    {
      name: 'A second LFO',
      why: 'LO FREQ slows Oscillator B down while the LFO does another job: two movements at two speeds, or one that moves and one that keeps time.',
      used: (p) =>
        bIsSlow(p) &&
        reaches(p, 'oscB', ...DESTS) &&
        (reaches(p, 'lfo', ...DESTS) || repeats(p) || p.arpeggiating),
    },
    {
      name: 'REPEAT on a held key',
      why: 'The LFO fires both envelopes for as long as a key is down: a line of pulses, a clap or a breathing pad from one finger.',
      used: repeats,
    },
    {
      name: 'The arpeggiator on the LFO’s clock',
      why: 'One LFO steps the notes and can move the filter or the width as well, so every note lands on the same part of the sweep.',
      used: (p) => p.arpeggiating && chordOf(p) >= 2,
    },
    {
      name: 'Resonance moved by a cable',
      why: 'RESO CV lets an envelope, the LFO or the keyboard change the squelch itself inside a note. A Model D has a jack for cutoff and none for resonance.',
      used: (p) =>
        p.sound.steps.some((s) => s.cables?.some(([, to]) => to === 'j.resoCv') ?? false),
    },
  ],
  mix: {
    lead: [0.17, 0.24],
    bass: [0.15, 0.22],
    seq: [0.11, 0.18],
    perc: [0.1, 0.15],
    fx: [0.07, 0.12],
    pad: [0.04, 0.08],
    keys: [0.04, 0.08],
    pluck: [0.04, 0.08],
    wind: [0.03, 0.06],
    drone: [0.02, 0.05],
  },
  ownEffects: [],
  rides: [
    'filter.cutoff',
    'filter.res',
    'filter.env',
    'fenv.decay',
    'aenv.decay',
    'oscA.freq',
    'oscA.pw',
    'oscB.freq',
    'mod.envAmt',
    'mod.oscBAmt',
    'mod.lfoAmt',
    'lfo.rate',
    'mix.noise',
    'glide.rate',
  ],
  leaveOut: [
    'Chords: it has one voice, and POLY only links several units on the hardware. The arpeggiator is the way to give it one.',
    'Its own sequencer: the switches do nothing here, and the app’s sequencer plays its patterns.',
    'A lane on the mod wheel: the wheel works by hand, but this synth declares none for a pattern to play. A lane rides the AMOUNT knob, on the DIRECT bus.',
    'A lane on LFO FREQUENCY under an arpeggio or REPEAT: it is their clock, so the line would leave the tempo.',
    'An arpeggio over two octaves: it plays the keys held and no more.',
    'REPEAT together with DRONE: the held gate stops it firing.',
  ],
};
