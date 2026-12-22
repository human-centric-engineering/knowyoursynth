/**
 * Vermona Mono Lancet '15 signal routing (t-432), projected from its spec
 * (`.context/app/synth-data/mono-lancet-15/mono-lancet-15.synth.json`, 0.13.0): block and edge ids are the spec's module
 * and connection ids; switches, levels and the jack are the definition's (`defs/mono-lancet-15.ts`).
 *
 * The functions MIDI switches (CC 84 to 90) are at their factory settings, as `toEngine()` has them: the mod wheel sets the
 * pulse widths, and velocity goes nowhere. LFO INT and the pitch's EG INT are squared, as `toEngine()` squares them. The
 * Modular Dock is not drawn, so nothing here can cut the oscillators off the mix.
 */
import type { SynthRouting } from '@/lib/app/synths/contract';
import { WHEEL } from '@/lib/app/synths/lib/patch';

const EG_PITCH = [{ id: 'vco.eg_int', off: 0, pow: 2 }];
const LFO_PITCH = [{ id: 'vco.lfo_int', pow: 2 }];

export const routing: SynthRouting = {
  synth: 'mono-lancet-15',
  out: 'vca',
  blocks: [
    {
      id: 'midi',
      name: 'MIDI in',
      module: 'util',
      symbol: 'midi',
      meter: 'gate',
      description:
        'Notes, gates, the pitch wheel and the mod wheel over MIDI: what plays the voice. Here the app’s keyboard plays it.',
      specs: [
        { label: 'Pitch bend', value: '±5 semitones' },
        { label: 'Channel', value: '1, until you change it' },
      ],
    },
    {
      id: 'test',
      name: 'TRIG and SEQ',
      module: 'mode',
      symbol: 'midi',
      description:
        'Two test notes and four short sequences that play the voice with nothing plugged into MIDI IN. Here TRIG runs the sequencer under the panel.',
      specs: [{ label: 'Plays', value: 'Low note, high note, sequences 1 to 4' }],
    },
    {
      id: 'glide',
      name: 'Pitch and glide',
      module: 'glide',
      symbol: 'pitch',
      controls: ['glide.time', 'vco.tune'],
      description:
        'The note to play, slid into by GLIDE and tuned by TUNE, sent to both oscillators and, with TRACK, to the cutoff.',
    },
    {
      id: 'vco1',
      name: 'VCO 1',
      module: 'osc',
      meter: 'osc1',
      controls: ['vco1.oct', 'vco1.wave', 'vco.lfo_int', 'vco.eg_int'],
      description:
        'An analogue VCO, the pitch VCO 2 is tuned against. LFO INT and EG INT move both VCOs together.',
      specs: [
        { label: 'Footage', value: "32', 16', 8'" },
        { label: 'Waveforms', value: 'Square, sawtooth, triangle' },
      ],
    },
    {
      id: 'vco2',
      name: 'VCO 2',
      module: 'osc',
      meter: 'osc2',
      controls: ['vco2.oct', 'vco2.wave', 'vco2.detune'],
      description:
        'An analogue VCO with DETUNE against VCO 1, or white noise in its place. There is no oscillator sync.',
      specs: [
        { label: 'Footage', value: "16', 8', 4'" },
        { label: 'Waveforms', value: 'Square, sawtooth, white noise' },
        { label: 'Detune', value: 'At least ±7 semitones' },
      ],
    },
    {
      id: 'mix',
      name: 'Mix',
      module: 'mixer',
      passes: true,
      controls: ['mix.mix'],
      description:
        'Balances the two VCOs: both full at the centre, VCO 1 alone fully left, VCO 2 alone fully right.',
    },
    {
      id: 'vcf',
      name: 'Filter',
      module: 'filter',
      controls: ['vcf.cutoff', 'vcf.resonance', 'vcf.eg_int', 'vcf.lfo_int', 'vcf.track'],
      description:
        'A resonant low-pass that whistles on its own past about 3 o’clock. The EG, the LFO and the keys move its cutoff.',
      specs: [{ label: 'Slope', value: '24 dB per octave' }],
    },
    {
      id: 'eg',
      name: 'Envelope (EG)',
      module: 'env',
      meter: 'env1',
      controls: ['eg.attack', 'eg.decay', 'eg.sustain', 'eg.release'],
      stages: {
        attack: 'eg.attack',
        decay: 'eg.decay',
        sustain: 'eg.sustain',
        release: 'eg.release',
      },
      description:
        'The one ADSR, for the pitch, the cutoff and, with MODE on EG, the loudness. Every new note starts it again.',
    },
    {
      id: 'genv',
      name: 'Gate envelope',
      module: 'env',
      meter: 'env2',
      description:
        'A fixed envelope with just enough attack and release not to click: the loudness with MODE on the gate symbol.',
    },
    {
      id: 'vca',
      name: 'Amplifier',
      module: 'amp',
      controls: ['vca.mode', 'vca.volume'],
      description:
        'The loudness, from the EG, the gate envelope or, at ON, always open. VOLUME sets what reaches OUTPUT.',
    },
    {
      id: 'lfo',
      name: 'LFO',
      module: 'lfo',
      meter: 'lfo',
      controls: ['lfo.wave', 'lfo.speed'],
      description: 'A low-frequency oscillator for the pitch of both VCOs and the cutoff.',
      specs: [
        { label: 'Waves', value: 'Saw up, saw down, square, triangle, sine, sample & hold' },
        { label: 'Speed', value: '0.04 to 90 Hz' },
      ],
    },
  ],
  edges: [
    { id: 'c01', from: 'midi', to: 'glide', signal: 'cv', label: 'notes' },
    { id: 'c02', from: 'test', to: 'glide', signal: 'cv', label: 'notes' },
    { id: 'c03', from: 'midi', to: 'eg', signal: 'gate' },
    { id: 'c04', from: 'midi', to: 'genv', signal: 'gate' },
    { id: 'c05', from: 'test', to: 'eg', signal: 'gate' },
    { id: 'c06', from: 'test', to: 'genv', signal: 'gate' },
    { id: 'c07', from: 'glide', to: 'vco1', signal: 'cv', label: 'pitch' },
    { id: 'c09', from: 'lfo', to: 'vco1', signal: 'cv', label: 'pitch', levels: LFO_PITCH },
    { id: 'c10', from: 'eg', to: 'vco1', signal: 'cv', label: 'pitch', levels: EG_PITCH },
    {
      id: 'c11',
      from: 'midi',
      to: 'vco1',
      signal: 'cv',
      label: 'pulse width',
      when: { id: 'vco1.wave', eq: 'square' },
      levels: [WHEEL],
    },
    { id: 'c12', from: 'glide', to: 'vco2', signal: 'cv', label: 'pitch' },
    { id: 'c14', from: 'lfo', to: 'vco2', signal: 'cv', label: 'pitch', levels: LFO_PITCH },
    { id: 'c15', from: 'eg', to: 'vco2', signal: 'cv', label: 'pitch', levels: EG_PITCH },
    {
      id: 'c16',
      from: 'midi',
      to: 'vco2',
      signal: 'cv',
      label: 'pulse width',
      when: { id: 'vco2.wave', eq: 'square' },
      levels: [WHEEL],
    },
    { id: 'c17', from: 'vco1', to: 'mix', signal: 'audio', levels: [{ id: 'mix.mix', off: 5 }] },
    { id: 'c18', from: 'vco2', to: 'mix', signal: 'audio', levels: [{ id: 'mix.mix', off: -5 }] },
    { id: 'c19', from: 'mix', to: 'vcf', signal: 'audio' },
    {
      id: 'c20',
      from: 'eg',
      to: 'vcf',
      signal: 'cv',
      label: 'cutoff',
      levels: [{ id: 'vcf.eg_int', off: 0 }],
    },
    {
      id: 'c21',
      from: 'lfo',
      to: 'vcf',
      signal: 'cv',
      label: 'cutoff',
      levels: [{ id: 'vcf.lfo_int', pow: 2 }],
    },
    {
      id: 'c22',
      from: 'glide',
      to: 'vcf',
      signal: 'cv',
      label: 'key track',
      when: { id: 'vcf.track', in: ['50', '100'] },
    },
    { id: 'c25', from: 'vcf', to: 'vca', signal: 'audio' },
    {
      id: 'c26',
      from: 'eg',
      to: 'vca',
      signal: 'cv',
      label: 'loudness',
      when: { id: 'vca.mode', eq: 'eg' },
    },
    {
      id: 'c28',
      from: 'genv',
      to: 'vca',
      signal: 'cv',
      label: 'loudness',
      when: { id: 'vca.mode', eq: 'gate' },
    },
  ],
  jacks: { 'j.output': 'vca' },
  audioJacks: ['j.output'],
  omitted: {
    c08: 'Pitch bend is added to the note’s own pitch, on the line from the glide.',
    c13: 'Pitch bend is added to the note’s own pitch, on the line from the glide.',
    c23: 'Aftertouch opens the filter on the hardware; the app’s keyboard has no pressure.',
    c24: 'Velocity to the cutoff is off at the factory and is switched over MIDI (CC 88), not on the panel.',
    c27: 'Velocity to the loudness is off at the factory and is switched over MIDI (CC 87), not on the panel.',
  },
};
