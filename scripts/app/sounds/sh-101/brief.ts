/**
 * The SH-101's brief (`f-library-blueprint` t-520), from its definition's `toEngine()` (`defs/sh-101-kit.ts`): one
 * oscillator, one envelope and one LFO, where the LFO is also the clock of the arpeggiator and can strike the envelope.
 * Its sub-oscillator is in the mix of sounds and not an ability: a Model D's second oscillator does the same job.
 */
import {
  chordOf,
  num,
  rides,
  slidesOf,
  type Brief,
  type Played,
} from '@/scripts/app/sounds/brief-kit';

/** The pulse is in the mix, and PULSE WIDTH's switch moves it from `source`. */
const pulseMovedBy = (p: Played, source: 'lfo' | 'env'): boolean =>
  num(p, 'mix.pulse') > 0 && num(p, 'vco.pw') > 0 && p.values['vco.pwm_mode'] === source;
/** The modulator reaches the pitch or the filter. */
const modulates = (p: Played): boolean => num(p, 'vco.mod') > 0 || num(p, 'vcf.mod') > 0;
/** GATE OUT is patched to EXT CLK IN, so RANDOM moves on with the keys and not with the LFO. */
const clockedByKeys = (p: Played): boolean =>
  p.sound.steps.some((s) =>
    s.cables?.some(([a, b]) => [a, b].includes('j.gate_out') && [a, b].includes('j.ext_clk'))
  );

export const BRIEF: Brief = {
  abilities: [
    {
      name: 'One oscillator sounding like two',
      why: 'The LFO sweeps the pulse width, so a single oscillator shimmers. A Model D’s pulses keep one width.',
      used: (p) => pulseMovedBy(p, 'lfo'),
    },
    {
      name: 'A pulse the envelope narrows',
      why: 'The wave itself changes shape as each note goes on, with the filter left alone.',
      used: (p) => pulseMovedBy(p, 'env'),
    },
    {
      name: 'An arpeggio in step with its LFO',
      why: 'The LFO is the arpeggiator’s clock, so one wobble of the filter, the pitch or the pulse lasts exactly one note.',
      used: (p) =>
        p.arpeggiating &&
        chordOf(p) >= 2 &&
        ((p.values['mod.waveform'] !== 'noise' && modulates(p)) || pulseMovedBy(p, 'lfo')),
    },
    {
      name: 'One held key that plays a rhythm',
      why: 'The LFO strikes the envelope over and over while a key is down, so the hand only changes the note.',
      used: (p) =>
        !p.arpeggiating &&
        p.values['env.trigger'] === 'lfo' &&
        (p.values['vca.mode'] === 'env' || num(p, 'vcf.env') > 0 || pulseMovedBy(p, 'env')),
    },
    {
      name: 'Random steps',
      why: 'RANDOM jumps to a new value and holds it, on the pitch or the filter. A Model D has only noise, which never holds.',
      used: (p) => p.values['mod.waveform'] === 'random' && modulates(p),
    },
    {
      name: 'A new value for every key',
      why: 'One cable, GATE OUT to EXT CLK IN, and RANDOM moves only when a note starts: a line with a new tone on each note.',
      used: (p) => p.values['mod.waveform'] === 'random' && modulates(p) && clockedByKeys(p),
    },
    {
      name: 'Slides only where notes are joined',
      why: 'PORTAMENTO on AUTO leaves the choice to the fingers. A Model D’s glide is on for every note or for none.',
      used: (p) =>
        !p.arpeggiating &&
        p.values['porta.mode'] === 'auto' &&
        num(p, 'porta.time') > 0 &&
        slidesOf(p) > 0,
    },
    {
      name: 'The lever on the filter',
      why: 'The bender moves the cutoff as well as the pitch, each as far as its own slider lets it.',
      used: (p) => rides(p, '@bend') && num(p, 'bend.vcf') > 0,
    },
  ],
  mix: {
    bass: [0.25, 0.38],
    lead: [0.15, 0.25],
    seq: [0.15, 0.25],
    fx: [0.06, 0.12],
    pluck: [0.04, 0.1],
    perc: [0.04, 0.1],
    keys: [0.03, 0.08],
  },
  ownEffects: [],
  rides: [
    'vcf.freq',
    'vcf.res',
    'vcf.env',
    'vcf.mod',
    'env.decay',
    'env.release',
    'vco.pw',
    'vco.mod',
    'mix.sub',
    'mix.noise',
    'porta.time',
  ],
  leaveOut: [
    'Chords and pads: it plays one note at a time.',
    'Two oscillators tuned apart: the sub-oscillator is always in tune, an octave or two down.',
    'A slow sweep over an arpeggio: the LFO is the arpeggio’s clock. The MS-1 can.',
    'Accents: how hard a key is struck changes nothing here. The MS-1 and the TB-303 have them.',
    'An arpeggio with LFO/CLK RATE ridden, unless the tempo is meant to go with it.',
    'Its own sequencer: the app’s plays its patterns.',
  ],
  // Two researched parts suit its patches, where other libraries have thirty or more, so nearly all its library
  // patterns are songs written for it
  targets: { twoPart: [0.6, 0.85] },
};
