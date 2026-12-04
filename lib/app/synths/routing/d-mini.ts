/**
 * Behringer D MINI signal routing (t-387), projected from its spec (`.context/app/synth-data/d-mini/d-mini.synth.json`,
 * 0.13.0): block and edge ids are the spec's module and connection ids; switches, levels and jacks are the
 * definition's (`defs/d-mini.ts`).
 *
 * Where the definition says more than the spec, it decides: MOD DEPTH is squared and the mod wheel (MIDI CC 1) adds to
 * it, as `toEngine()` reads them. The spec's clock path (sync in, MIDI clock, the sequencer's clock) and the menu's MIDI
 * receive switch are not on the panel the app draws, so they are left out with their reasons.
 */
import type { RoutingLevel, RoutingWhen, SynthRouting } from '@/lib/app/synths/contract';
import { WHEEL } from '@/lib/app/synths/lib/patch';

const DEPTH: RoutingLevel[] = [{ sum: [{ id: 'mod.depth', pow: 2 }, WHEEL] }];
const DRY: RoutingWhen = { id: 'voice.mode', in: ['poly', 'uni', 'oct', 'fifth'] };
const RING: RoutingWhen = { id: 'voice.mode', in: ['ring', 'ringPoly'] };
const VCO_SPECS = [
  { label: 'Footage', value: "32', 16', 8', 4', 2', 1'" },
  {
    label: 'Waveforms',
    value: 'Triangle, ramp, sawtooth, square, medium pulse (75 %), narrow pulse (90 %)',
  },
];

export const routing: SynthRouting = {
  synth: 'd-mini',
  out: 'out',
  blocks: [
    {
      id: 'kbd',
      name: 'Keys and MIDI',
      module: 'util',
      symbol: 'midi',
      meter: 'gate',
      description:
        'The 27 touch keys and MIDI in (DIN or USB): the notes and gates that play the voice. Here the app’s keyboard plays it.',
    },
    {
      id: 'seq',
      name: 'Sequencer',
      module: 'util',
      description:
        'Ten 16-step sequences, played at TEMPO, which send their notes and gates to the voice as the keys do.',
      specs: [
        { label: 'Steps', value: '16' },
        { label: 'Memories', value: '10' },
        { label: 'Tempo', value: '10 to 600 BPM' },
      ],
    },
    {
      id: 'voice',
      name: 'Mode and pitch',
      module: 'mode',
      controls: ['voice.mode', 'osc.scale', 'osc.detune', 'mod.toOsc'],
      description:
        'Deals the notes out to the three VCOs by MODE, sets their octave with SCALE, spreads them with DETUNE and adds the LFO’s pitch modulation.',
      specs: [{ label: 'Modes', value: 'Poly, Uni, Oct, 5th, Ring, Ring Poly' }],
    },
    {
      id: 'vco1',
      name: 'VCO 1',
      module: 'osc',
      controls: ['osc.wave'],
      meter: 'osc1',
      description: 'An analogue VCO. One WAVEFORM sets all three.',
      specs: VCO_SPECS,
    },
    {
      id: 'vco2',
      name: 'VCO 2',
      module: 'osc',
      meter: 'osc2',
      description: 'An analogue VCO, on the same waveform as VCO 1.',
      specs: VCO_SPECS,
    },
    {
      id: 'vco3',
      name: 'VCO 3',
      module: 'osc',
      meter: 'osc3',
      description: 'An analogue VCO, on the same waveform as VCO 1.',
      specs: VCO_SPECS,
    },
    {
      id: 'ring',
      name: 'Ring modulator',
      module: 'mixer',
      passes: true,
      description:
        'Multiplies two VCOs for a clangy, bell-like mix of their sum and difference, in the RING modes. The guide does not say which two; VCO 1 and VCO 2 is a guess.',
    },
    {
      id: 'noise',
      name: 'Noise',
      module: 'mixer',
      controls: ['noise.colour'],
      symbol: 'noise',
      description: 'White or pink noise.',
      specs: [{ label: 'Colours', value: 'White, pink' }],
    },
    {
      id: 'mixer',
      name: 'Mixer',
      module: 'mixer',
      controls: ['mix.noise'],
      passes: true,
      description:
        'Sums the VCOs (or the ring modulator) and noise into the filter. Only noise has a level.',
    },
    {
      id: 'lfo',
      name: 'LFO',
      module: 'lfo',
      controls: ['lfo.rate', 'lfo.shape', 'lfo.keySync', 'mod.depth'],
      meter: 'lfo',
      description:
        'A low-frequency oscillator, sent at MOD DEPTH to the VCOs and the cutoff. TRIGGER SYNC restarts it on each key.',
      specs: [
        { label: 'Rate', value: '0.065 to 200 Hz' },
        { label: 'Shapes', value: 'Sawtooth, triangle, square, random' },
      ],
    },
    {
      id: 'vcf',
      name: 'Filter',
      module: 'filter',
      controls: ['filter.cutoff', 'filter.emphasis', 'filter.contour', 'mod.toFilter'],
      description:
        'A 24 dB low-pass filter with EMPHASIS (resonance), which self-oscillates near the top.',
      specs: [{ label: 'Slope', value: '24 dB per octave' }],
    },
    {
      id: 'env',
      name: 'Contour',
      module: 'env',
      controls: ['contour.attack', 'contour.decay', 'contour.sustain', 'contour.decayOn'],
      meter: 'env2',
      // No release knob: the release takes the decay time with CONTOUR DECAY on, and is immediate with it off.
      stages: {
        attack: 'contour.attack',
        decay: 'contour.decay',
        sustain: 'contour.sustain',
        release: { id: 'contour.decay', when: { id: 'contour.decayOn', eq: true } },
      },
      description:
        'One attack, decay, sustain envelope for the filter and the loudness. Release is the decay time with CONTOUR DECAY on, immediate with it off.',
      specs: [
        { label: 'Attack', value: '1 ms to 7.5 s' },
        { label: 'Decay', value: '2 ms to 23 s' },
        { label: 'Release', value: '2 ms to 20 s' },
      ],
    },
    {
      id: 'vca',
      name: 'Amplifier',
      module: 'amp',
      description: 'Sets the loudness after the filter, from the contour.',
    },
    {
      id: 'out',
      name: 'Headphone output',
      module: 'out',
      controls: ['out.volume'],
      description: 'VOLUME and the headphone socket, the only audio output.',
      specs: [{ label: 'Output', value: '3.5 mm TRS, 5 mW into 32 Ω' }],
    },
  ],
  edges: [
    { id: 'c01', from: 'kbd', to: 'voice', signal: 'cv', label: 'notes' },
    { id: 'c03', from: 'seq', to: 'voice', signal: 'cv', label: 'notes' },
    { id: 'c04', from: 'kbd', to: 'env', signal: 'gate' },
    { id: 'c06', from: 'seq', to: 'env', signal: 'gate' },
    {
      id: 'c09',
      from: 'kbd',
      to: 'lfo',
      signal: 'gate',
      label: 'reset',
      when: { id: 'lfo.keySync', eq: true },
    },
    {
      id: 'c10',
      from: 'lfo',
      to: 'voice',
      signal: 'cv',
      label: 'pitch',
      when: { id: 'mod.toOsc', eq: true },
      levels: DEPTH,
    },
    { id: 'c11', from: 'voice', to: 'vco1', signal: 'cv', label: 'pitch' },
    { id: 'c12', from: 'vco1', to: 'mixer', signal: 'audio', when: DRY },
    { id: 'c13', from: 'voice', to: 'vco2', signal: 'cv', label: 'pitch' },
    { id: 'c14', from: 'vco2', to: 'mixer', signal: 'audio', when: DRY },
    { id: 'c15', from: 'voice', to: 'vco3', signal: 'cv', label: 'pitch' },
    { id: 'c16', from: 'vco3', to: 'mixer', signal: 'audio', when: DRY },
    { id: 'c17', from: 'vco1', to: 'ring', signal: 'audio', when: RING },
    { id: 'c18', from: 'vco2', to: 'ring', signal: 'audio', when: RING },
    { id: 'c19', from: 'ring', to: 'mixer', signal: 'audio', when: RING },
    {
      id: 'c20',
      from: 'noise',
      to: 'mixer',
      signal: 'audio',
      when: { id: 'noise.colour', eq: 'white' },
      levels: ['mix.noise'],
    },
    {
      id: 'c21',
      from: 'noise',
      to: 'mixer',
      signal: 'audio',
      when: { id: 'noise.colour', eq: 'pink' },
      levels: ['mix.noise'],
    },
    { id: 'c22', from: 'mixer', to: 'vcf', signal: 'audio' },
    {
      id: 'c23',
      from: 'env',
      to: 'vcf',
      signal: 'cv',
      label: 'cutoff',
      levels: ['filter.contour'],
    },
    {
      id: 'c24',
      from: 'lfo',
      to: 'vcf',
      signal: 'cv',
      label: 'cutoff',
      when: { id: 'mod.toFilter', eq: true },
      levels: DEPTH,
    },
    { id: 'c25', from: 'vcf', to: 'vca', signal: 'audio' },
    { id: 'c26', from: 'env', to: 'vca', signal: 'cv', label: 'loudness' },
    { id: 'c27', from: 'vca', to: 'out', signal: 'audio', levels: ['out.volume'] },
  ],
  jacks: {
    'j.phones': 'out',
  },
  omitted: {
    midi: 'MIDI in is drawn as part of the keys block: both play the voice, and the app’s keyboard stands in for them.',
    syncin:
      'The sync input clocks the sequencer from outside; the app’s transport is the clock, so it is not drawn.',
    c02: 'MIDI notes reach the voice through the keys block (the menu’s MIDI Rx switch is not on the panel).',
    c05: 'MIDI gates reach the contour through the keys block (the menu’s MIDI Rx switch is not on the panel).',
    c07: 'The sync input is not drawn: the app’s transport clocks the sequencer.',
    c08: 'MIDI clock is not drawn: the app’s transport clocks the sequencer.',
  },
};
