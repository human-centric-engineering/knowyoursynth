/**
 * The Jupiter-4's brief (`f-library-blueprint` t-490). Four voices with one oscillator each, where the Jupiter-8 has eight
 * with two: no sync, no cross modulation and no split. What it has instead is an ensemble of its own, an LFO that runs
 * up into the audible range, one clock for the arpeggio and a random filter, and a lever that can push the loudness.
 */
import { chordOf, num, rides, type Brief, type Played } from '@/scripts/app/sounds/brief-kit';

/** Where the LFO's cycles stop being heard one by one, in Hz. */
const AUDIO_RATE = 20;

/** The LFO's speed with LFO BEND, as `toEngine` has it. */
const lfoHz = (p: Played): number =>
  0.1 *
  Math.pow(800, num(p, 'lfo.rate') / 10) *
  Math.pow(2, (num(p, 'lfo.bend') / 5) * (p.values['lfo.bendWide'] === 'wide' ? 3 : 1));

const pwm = (p: Played): boolean =>
  p.values['vco.waveform'] === 'pulse' && p.values['vco.pwMode'] === 'mod' && num(p, 'vco.pw') > 0;

const LEVER = ['bend.vco', 'bend.vcf', 'bend.vca'];

/** The LFO moves something: always, or by the lever where a song pushes it. */
const lfoIsHeard = (p: Played): boolean =>
  num(p, 'vco.lfoMod') > 0 ||
  num(p, 'vcf.lfoMod') > 0 ||
  pwm(p) ||
  (rides(p, '@wheel') && num(p, 'bend.lfoMod') > 0 && LEVER.some((id) => p.values[id] === 'lfo'));

const poly = (p: Played): boolean => ['poly1', 'poly2'].includes(String(p.values['kbd.assign']));

export const BRIEF: Brief = {
  abilities: [
    {
      name: 'Four voices through its ensemble',
      why: 'One oscillator a note is thin alone. The stereo ensemble after the voices is what makes a four-note chord of them wide.',
      used: (p) => poly(p) && !p.arpeggiating && chordOf(p) >= 4 && p.values['ens.on'] === true,
    },
    {
      name: 'Strings from one oscillator',
      why: 'The LFO sweeps the pulse width and the ensemble spreads it: a string section with no second oscillator to detune.',
      used: (p) => pwm(p) && p.values['ens.on'] === true,
    },
    {
      name: 'An LFO at audio rate',
      why: 'It runs up to 80 Hz, and further with LFO BEND at WIDE, so it can ring the pitch, the filter or the pulse width into metal.',
      used: (p) => lfoHz(p) >= AUDIO_RATE && lfoIsHeard(p),
    },
    {
      name: 'Arpeggio and random filter on one clock',
      why: 'The trigger generator steps both, so each note of the arpeggio gets a brightness of its own.',
      used: (p) =>
        p.arpeggiating && num(p, 'trig.vcfMod') > 0 && p.values['trig.vcfClock'] === 'int',
    },
    {
      name: 'UNISON 2',
      why: 'Two voices to a key, so a duet is as thick as a lead.',
      used: (p) => p.values['kbd.assign'] === 'uni2' && !p.arpeggiating && chordOf(p) === 2,
    },
    {
      name: 'Chords that slide',
      why: 'Each voice glides from the last note it played, so one chord melts into the next.',
      used: (p) =>
        poly(p) &&
        chordOf(p) >= 3 &&
        p.values['kbd.portaOn'] === true &&
        num(p, 'kbd.portamento') > 0,
    },
    {
      name: 'The filter envelope upside down',
      why: 'POLARITY makes a note close as it speaks and open as it goes, like tape run backwards.',
      used: (p) => p.values['vcf.polarity'] === 'inverted' && num(p, 'vcf.envMod') > 0,
    },
    {
      name: 'The lever',
      why: 'One push can bend the pitch, open the filter or swell the loudness, or bring the LFO in on any of them. The mod wheel stands in for it here.',
      used: (p) =>
        rides(p, '@wheel') &&
        LEVER.some(
          (id) =>
            (p.values[id] === 'bend' && num(p, 'bend.sens') > 0) ||
            (p.values[id] === 'lfo' && num(p, 'bend.lfoMod') > 0)
        ),
    },
  ],
  mix: {
    pad: [0.1, 0.18],
    keys: [0.14, 0.22],
    seq: [0.12, 0.2],
    bass: [0.12, 0.18],
    lead: [0.12, 0.18],
    strings: [0.04, 0.1],
    brass: [0.04, 0.1],
    wind: [0.04, 0.08],
    fx: [0.03, 0.07],
  },
  ownEffects: ['Ensemble'],
  rides: [
    'vcf.cutoff',
    'vcf.res',
    'vcf.envMod',
    'vcf.lfoMod',
    'hpf.cutoff',
    'lfo.rate',
    'lfo.bend',
    'trig.vcfMod',
    'kbd.portamento',
    '@wheel',
  ],
  leaveOut: [
    'Sync, cross modulation and detuned pairs: it has one oscillator a voice.',
    'A bass under a pad in one patch: it has no split, and both hands share four voices.',
    'Chords of more than four notes, and a tune over a full one: a voice would be stolen.',
    'Arpeggios over two octaves or more: it plays the held notes where they are.',
  ],
  // Thirteen researched parts suit its patches, where the other libraries have thirty or more, so nearly all its library
  // patterns are songs written for it
  targets: { twoPart: [0.5, 0.8] },
};
