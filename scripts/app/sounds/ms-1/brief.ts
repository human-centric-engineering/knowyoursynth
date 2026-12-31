/**
 * The MS-1's brief (`f-library-blueprint` t-521): the SH-101's voice (`defs/sh-101-kit.ts`) with filter FM, an accent,
 * a velocity socket, a faster LFO and an arpeggiator with its own tempo, and those are what set it apart. The last three
 * abilities are the SH-101's too, as the TD-3 shares the TB-303's.
 *
 * Two of its additions are not abilities, since a Model D has them: the triangle, and its own output fed back in.
 */
import { compileLoop } from '@/lib/app/sequencer/compile';
import { DEFAULT_VELOCITY } from '@/lib/app/sequencer/pattern';
import { lfoHz } from '@/lib/app/synths/defs/sh-101-kit';
import { accentsOf, chordOf, num, type Brief, type Played } from '@/scripts/app/sounds/brief-kit';

/** The modulator reaches the pitch or the filter. */
const modulates = (p: Played): boolean => num(p, 'vco.mod') > 0 || num(p, 'vcf.mod') > 0;
/** The SH-101's LFO stops here, in Hz. */
const SH101_TOP = 30;
/** The arpeggio orders that reach past one octave. The SH-101 has none. */
const WIDE = ['up_2_plus_1oct', 'down_2_plus_1oct', 'up_3_minus_1oct', 'down_3_minus_1oct'];
/** VELOCITY is patched to VCF CV IN. */
const touchOpensFilter = (p: Played): boolean =>
  p.sound.steps.some((s) =>
    s.cables?.some(([a, b]) => [a, b].includes('j.velocity_out') && [a, b].includes('j.vcf_cv'))
  );
/** Its notes are struck at more than one strength. */
const touchVaries = ({ pattern, sound }: Played): boolean => {
  const notes = pattern
    ? pattern.chain.flatMap((_, loop) => compileLoop(pattern, { loop, rng: () => 0 }).notes)
    : sound.phrase.steps;
  return new Set(notes.map((n) => n[3] ?? DEFAULT_VELOCITY)).size > 1;
};

export const BRIEF: Brief = {
  // The owner's ruling, 2026-12-31: it is nearly an SH-101, whose own library has 150
  size: 100,
  abilities: [
    {
      name: 'Filter FM locked to the note',
      why: 'A wave or a sub shakes the filter at its own pitch, unheard itself. A Model D gives up OSC 3 and holds the wheel up for it.',
      // The depth is squared: below 2 it is under a fifth of an octave. NOISE has no pitch, so it locks to nothing
      used: (p) => num(p, 'vcf.fm_amount') >= 2 && p.values['vcf.fm_source'] !== 'noise',
    },
    {
      name: 'Accents that open the filter',
      why: 'Notes struck hard jump out of a line, by an envelope of their own that falls back while the note holds.',
      // With ACCENT lit every note is accented, and with the filter open there is nothing to hear
      used: (p) => accentsOf(p) > 0 && p.values['kbd.accent'] !== true && num(p, 'vcf.freq') < 8,
    },
    {
      name: 'Touch on the filter',
      why: 'VELOCITY patched to VCF CV IN makes each note as bright as it is struck. The Model D’s keys do not feel touch.',
      used: (p) => touchOpensFilter(p) && touchVaries(p) && num(p, 'vcf.freq') < 8,
    },
    {
      name: 'An LFO as fast as a note',
      why: 'Up to 120 Hz, where vibrato turns to clang and wah to growl, with the oscillator still free to play.',
      used: (p) =>
        modulates(p) &&
        p.values['mod.waveform'] !== 'noise' &&
        lfoHz(num(p, 'lfo.rate'), String(p.values['lfo.range'])) > SH101_TOP,
    },
    {
      name: 'Wide or random arpeggios',
      why: 'Over two octaves or in no order, at TEMPO, so the LFO is free to sweep slowly across many notes.',
      used: (p) =>
        p.arpeggiating &&
        (WIDE.includes(String(p.values['arp.order'])) ||
          (p.values['arp.order'] === 'random' && chordOf(p) >= 2)),
    },
    {
      name: 'A pulse that moves',
      why: 'The LFO sweeps its width or the envelope narrows it, so one oscillator shimmers or changes shape. As on the SH-101.',
      used: (p) =>
        num(p, 'mix.pulse') > 0 && num(p, 'vco.pw') > 0 && p.values['vco.pwm_mode'] !== 'man',
    },
    {
      name: 'One held key that plays a rhythm',
      why: 'The LFO strikes the envelope over and over while a key is down. As on the SH-101.',
      used: (p) =>
        !p.arpeggiating &&
        p.values['env.trigger'] === 'lfo' &&
        (p.values['vca.mode'] === 'env' || num(p, 'vcf.env') > 0),
    },
    {
      name: 'Random steps',
      why: 'RANDOM jumps and holds, and here it can run free over an arpeggio, or crackle at 120 a second.',
      used: (p) => p.values['mod.waveform'] === 'random' && modulates(p),
    },
  ],
  mix: {
    bass: [0.3, 0.42],
    seq: [0.18, 0.28],
    lead: [0.1, 0.2],
    fx: [0.06, 0.12],
    perc: [0.05, 0.12],
    pluck: [0.05, 0.12],
  },
  ownEffects: [],
  // Few researched patterns fit it, and an accent or a touch patch needs its own riff's strengths: most are songs written for it
  targets: { twoPart: [0.6, 0.85] },
  rides: [
    'vcf.fm_amount',
    'vcf.freq',
    'vcf.res',
    'vcf.env',
    'vcf.mod',
    'env.decay',
    'lfo.rate',
    'mix.tri',
    'mix.sub',
    'vco.pw',
  ],
  leaveOut: [
    'Chords and pads: it plays one note at a time.',
    'Slides only where notes are joined: its GLIDE has no AUTO, so every note glides or none does. The SH-101 can.',
    'An arpeggio whose notes each hold one LFO cycle: its arpeggio runs at TEMPO. The SH-101 can.',
    'An outside instrument in EXT AUDIO: here only its own sockets can be patched in.',
    'The SH-101’s patches told again: a patch belongs here if it uses what the SH-101 lacks.',
    'Its own 64 patterns: the app’s sequencer plays its patterns.',
  ],
};
