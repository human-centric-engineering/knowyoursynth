/**
 * The SH-5's brief (`f-library-blueprint` t-523), from its definition's `toEngine()` (`defs/sh5-kit.ts`): two
 * oscillators, a ring modulator and noise, each sent its own way through two filters or round them, and envelopes that
 * can fire themselves.
 */
import { num, rides, type Brief, type Played } from '@/scripts/app/sounds/brief-kit';

const SOURCES = ['noise', 'vco1', 'vco2', 'ring'] as const;
type Source = (typeof SOURCES)[number];
/** Where a source goes and is heard. The band-pass is silent with its LEVEL down. */
const waysOut = (p: Played, id: Source): string[] => {
  if (num(p, `mixer.${id}`) <= 0) return [];
  const dest = String(p.values[`mixer.${id}_dest`]);
  const ways = dest === 'vcf_bpf' ? ['vcf', 'bpf'] : [dest];
  return ways.filter((w) => w !== 'bpf' || num(p, 'bpf.level') > 0);
};
const reaches = (p: Played, way: string): boolean =>
  SOURCES.some((id) => waysOut(p, id).includes(way));
/** Two sources are heard by different ways. */
const splits = (p: Played): boolean =>
  new Set(SOURCES.map((id) => waysOut(p, id).join('+')).filter(Boolean)).size > 1;
/** The ring modulator has both its inputs: nothing here plays EXT IN but the synth itself. */
const rings = (p: Played): boolean =>
  waysOut(p, 'ring').length > 0 && p.values['ring.x'] === 'vco1';
type Vco = 'vco1' | 'vco2';
const VCOS: Vco[] = ['vco1', 'vco2'];
/** An oscillator is heard, by itself or in the ring modulator. */
const hears = (p: Played, id: Vco): boolean =>
  waysOut(p, id).length > 0 || (rings(p) && (id === 'vco1' || p.values['ring.y'] === 'vco2'));
/** An envelope the filter or the loudness follows is fired by the sample and hold's clock or LFO-2, with no key. */
const firesItself = (p: Played, env: 'ar' | 'adsr'): boolean =>
  ['sh', 'lfo2'].includes(String(p.values[`${env}.trig_src`])) &&
  ((p.values['vca.env'] === env && num(p, 'vca.hold') < 10) ||
    (p.values['vcf.env'] === env && num(p, 'vcf.sens') > 0 && reaches(p, 'vcf')));

export const BRIEF: Brief = {
  abilities: [
    {
      name: 'Ring modulation',
      why: 'VCO-1 times VCO-2, an LFO or noise: bells, gongs and broken speech a Model D has no part for.',
      used: rings,
    },
    {
      name: 'Two filters side by side',
      why: 'The band-pass holds a second peak still while the VCF moves, which is how a voice makes a vowel.',
      used: (p) => reaches(p, 'vcf') && reaches(p, 'bpf'),
    },
    {
      name: 'Each source its own way out',
      why: 'One goes through the filter while another goes round it, so an attack or a sub stays put as the filter closes.',
      used: splits,
    },
    {
      name: 'Sync swept by hand or envelope',
      why: 'SYNC on STRONG holds VCO-2 to VCO-1’s note, so moving its pitch tears the tone and not the tune.',
      // MOD is squared: 4 is a sweep of nearly four semitones, and less is only vibrato
      used: (p) =>
        p.values['vco.sync'] === 'strong' &&
        hears(p, 'vco2') &&
        (num(p, 'vco2.mod') >= 4 || rides(p, 'vco2.pitch', 'vco2.mod')),
    },
    {
      name: 'High-pass and band-pass',
      why: 'The main filter can take the bottom away, or leave only a band, where a Model D’s is always low-pass.',
      used: (p) => p.values['vcf.mode'] !== 'lpf' && reaches(p, 'vcf'),
    },
    {
      name: 'Envelopes that fire themselves',
      why: 'The sample and hold’s clock or LFO-2 strikes the AR or the ADSR, key or no key, each on its own clock.',
      used: (p) => firesItself(p, 'ar') || firesItself(p, 'adsr'),
    },
    {
      name: 'Sample and hold, with lag',
      why: 'Random steps, or patterns that repeat when it samples an LFO, on the pitch or the filter, jumped or slid.',
      // On the VCF, MOD up to 2.5 is only a waver
      used: (p) =>
        (p.values['vcf.mod_src'] === 'sh' && num(p, 'vcf.mod') > 2.5 && reaches(p, 'vcf')) ||
        (p.values['vco1.mod_src'] === 'sh' && num(p, 'vco1.mod') > 0 && hears(p, 'vco1')),
    },
    {
      name: 'Pulses that move',
      why: 'An LFO sweeps VCO-1’s width and the ADSR VCO-2’s, together if wanted. A Model D’s pulses keep one width.',
      used: (p) =>
        VCOS.some(
          (o) =>
            p.values[`${o}.wave`] === 'pulse' &&
            p.values[`${o}.pw_src`] !== 'manual' &&
            num(p, `${o}.pw`) > 0 &&
            hears(p, o)
        ),
    },
  ],
  mix: {
    fx: [0.16, 0.26],
    lead: [0.16, 0.26],
    bass: [0.1, 0.2],
    perc: [0.08, 0.15],
    seq: [0.08, 0.15],
    keys: [0.05, 0.1],
    brass: [0.03, 0.08],
    strings: [0.03, 0.07],
  },
  // The researched patterns come in batches whose rosters go by the records their sounds are credited to, and no SH-5
  // patch credits one, so nearly every library pattern here is a song written for its sound. At 60% of them the library
  // would be short of its 75% with a library pattern.
  targets: { twoPart: [0.6, 0.85] },
  ownEffects: [],
  rides: [
    'vcf.cutoff',
    'vcf.res',
    'vcf.sens',
    'vcf.mod',
    'bpf.freq',
    'bpf.level',
    'vco2.pitch',
    'vco2.mod',
    'mixer.ring',
    'mixer.noise',
    'sh.time',
    'sh.lag',
    'lfo2.rate',
    'adsr.decay',
    'vca.pan',
  ],
  leaveOut: [
    'Chords and pads of more than two notes: it plays one key at a time, and its two oscillators can hold one interval.',
    'EXT IN, the TRIG socket and the pedals: here nothing outside reaches them.',
    'Movement on the band-pass from inside: it has no modulation, so a hand or a lane moves it.',
    'Arpeggios: it has no arpeggiator.',
    'Self-running patches as songs: an envelope on the S/H clock or LFO-2 keeps its own time, so set its rate to the tempo or let it run free on purpose.',
  ],
};
