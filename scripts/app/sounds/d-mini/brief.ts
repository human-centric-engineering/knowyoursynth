/**
 * The D MINI's brief (`f-library-blueprint` t-510): what MODE does with three VCOs, and an LFO each key can restart. It
 * is in the Minimoog's family but holds few of its patches: one waveform, one contour, no glide, no keyboard tracking.
 *
 * The owner set its size at about 100 patches, being the small one of the family, and asked for the Model D's to be used
 * again wherever they work (2026-12-29): those are `carried.ts`.
 */
import { chordOf, num, rides, type Brief, type Played } from '@/scripts/app/sounds/brief-kit';

const mode = (p: Played, ...modes: string[]): boolean =>
  modes.includes(String(p.values['voice.mode']));

/** Whether its LFO is heard: sent somewhere, at a depth the panel or the mod wheel gives. */
const lfoHeard = (p: Played): boolean =>
  (p.values['mod.toOsc'] === true || p.values['mod.toFilter'] === true) &&
  (num(p, 'mod.depth') > 0 || rides(p, 'mod.depth', '@wheel'));

export const BRIEF: Brief = {
  size: 100,
  abilities: [
    {
      name: 'Three notes at once',
      why: 'POLY gives each key a VCO, through one filter and contour: small chords, and lines over a held note.',
      used: (p) => mode(p, 'poly') && chordOf(p) >= 2,
    },
    {
      name: 'A chord or an octave stack on one key',
      why: 'OCT and 5TH retune all three VCOs at a turn, so a one-finger line is a riff in power chords.',
      used: (p) => mode(p, 'oct', 'fifth'),
    },
    {
      name: 'The ring modulator',
      why: 'RING and RING POLY: bells, clangs and growls from two VCOs multiplied. A Model D has none.',
      used: (p) => mode(p, 'ring', 'ringPoly'),
    },
    {
      name: 'Random steps',
      why: 'RAND is a sample and hold: a new pitch or brightness every cycle, with no cable.',
      used: (p) => p.values['lfo.shape'] === 'rand' && lfoHeard(p),
    },
    {
      name: 'An LFO each key restarts',
      why: 'TRIGGER SYNC makes the LFO a second envelope: every note zaps, trills or swells the same way.',
      used: (p) => p.values['lfo.keySync'] === true && lfoHeard(p),
    },
    {
      name: 'Knobs recorded into the sequence',
      why: 'The hardware records knob moves with its steps (MOTION), all but MODE, SCALE, WAVEFORM and EMPHASIS. Here they are mod lanes.',
      used: (p) =>
        rides(
          p,
          'filter.cutoff',
          'filter.contour',
          'contour.decay',
          'osc.detune',
          'lfo.rate',
          'mod.depth',
          'mix.noise'
        ),
    },
  ],
  mix: {
    seq: [0.12, 0.2],
    keys: [0.1, 0.18],
    bass: [0.1, 0.18],
    pluck: [0.08, 0.15],
    fx: [0.08, 0.15],
    lead: [0.08, 0.15],
    pad: [0.05, 0.1],
  },
  ownEffects: [],
  rides: ['filter.cutoff', 'filter.contour', 'contour.decay', 'lfo.rate', 'mod.depth'],
  leaveOut: [
    'Gliding leads: it has no glide.',
    'Sounds that need two waves, or a filter that moves apart from the loudness: it has one WAVEFORM and one contour.',
    'Chords of four notes: it has three VCOs.',
  ],
};
