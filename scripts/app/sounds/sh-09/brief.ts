/**
 * The SH-09's brief (`f-library-blueprint` t-522), from its definition's `toEngine()`: one oscillator and its sub, one
 * envelope that can work upside down, a vibrato that waits, and a VCA that can be left open.
 */
import { num, rides, type Brief, type Played } from '@/scripts/app/sounds/brief-kit';

/** The pulse is chosen and heard, and PULSE WIDTH MOD moves it from `source`. */
const pulseMovedBy = (p: Played, source: 'lfo' | 'env'): boolean =>
  p.values['vco.wave'] === 'pwm' &&
  p.values['vco.pwmMode'] === source &&
  num(p, 'vco.pw') > 0 &&
  num(p, 'mix.vco') > 0;
/** The modulator reaches the pitch or the filter. */
const modulates = (p: Played): boolean => num(p, 'vco.mod') > 0 || num(p, 'vcf.mod') > 0;
const envelopeMovesFilter = (p: Played): boolean =>
  num(p, 'vcf.env') > 0 && p.values['vcf.envMode'] !== 'env_fol';

export const BRIEF: Brief = {
  abilities: [
    {
      name: 'A filter that closes on the note',
      why: 'The envelope upside down: the note shuts and opens again, or fades up out of the dark. A Model D’s only opens.',
      used: (p) => p.values['vcf.envMode'] === 'env_inv' && num(p, 'vcf.env') > 0,
    },
    {
      name: 'A pulse the envelope narrows',
      why: 'The wave itself thins as each note goes on. A Model D’s pulses keep one width.',
      used: (p) => pulseMovedBy(p, 'env'),
    },
    {
      name: 'One oscillator sounding like two',
      why: 'The LFO sweeps the pulse width, and never waits for DELAY TIME, so the shimmer is there before the vibrato.',
      used: (p) => pulseMovedBy(p, 'lfo'),
    },
    {
      name: 'Vibrato that waits',
      why: 'DELAY TIME brings the sine in late on every note by itself, where a Model D needs a hand on the wheel.',
      used: (p) => p.values['lfo.mode'] === 'sine' && num(p, 'lfo.delay') > 0 && modulates(p),
    },
    {
      name: 'One held key that plays a rhythm',
      why: 'The LFO strikes the envelope over and over while a key is down, so the hand only changes the note.',
      used: (p) =>
        p.values['env.mode'] === 'lfo' &&
        (p.values['vca.mode'] === 'env' || envelopeMovesFilter(p) || pulseMovedBy(p, 'env')),
    },
    {
      name: 'Random steps',
      why: 'The modulator jumps to a new value and holds it, on the pitch or the filter. A Model D has only noise, which never holds.',
      used: (p) => p.values['lfo.mode'] === 'sh' && modulates(p),
    },
    {
      name: 'A drone the keys play over',
      why: 'The VCA on HOLD sounds with no key down, and each key still changes the pitch and strikes the filter.',
      used: (p) =>
        p.values['vca.mode'] === 'hold' &&
        (modulates(p) || envelopeMovesFilter(p) || pulseMovedBy(p, 'lfo')),
    },
    {
      name: 'The lever on the filter',
      why: 'The bender moves the cutoff as well as the pitch, each as far as its own slider lets it.',
      used: (p) => rides(p, '@bend') && num(p, 'bend.vcf') > 0,
    },
  ],
  mix: {
    lead: [0.2, 0.3],
    bass: [0.2, 0.3],
    seq: [0.08, 0.16],
    fx: [0.08, 0.15],
    perc: [0.04, 0.1],
    keys: [0.03, 0.08],
    strings: [0.03, 0.08],
  },
  ownEffects: [],
  // It plays one note at a time, and hardly any researched part was played on one, or on a voice like it: so nearly
  // every patch on a library pattern plays a song written for it, and the usual 60% would leave them short of 75%.
  targets: { twoPart: [0.6, 0.85] },
  rides: [
    'vcf.cutoff',
    'vcf.res',
    'vcf.env',
    'vcf.mod',
    'env.decay',
    'env.attack',
    'vco.pw',
    'vco.mod',
    'lfo.rate',
    'mix.sub',
    'glide.time',
  ],
  leaveOut: [
    'Chords and pads: it plays one note at a time.',
    'Two waves at once: WAVEFORM picks one, so noise takes the oscillator’s place and only the sub is left beside it.',
    'EXT AUDIO IN as a way to play another instrument: here there is no outside sound, so the few patches that use it plug in the SH-09’s own OUTPUT.',
    'Arpeggios: it has no arpeggiator.',
    'The sub two octaves down under a bass line at 16′: it falls below hearing and only rattles, which suits an engine or a frog and no tune.',
  ],
};
