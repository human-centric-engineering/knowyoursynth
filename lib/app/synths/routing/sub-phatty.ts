/**
 * Moog Sub Phatty signal routing, projected from its spec
 * (`.context/app/synth-data/sub-phatty/sub-phatty.synth.json`, 0.13.0): block and edge ids are the spec's module and
 * connection ids; switches, levels and jacks are the definition's (`defs/sub-phatty.ts`).
 *
 * Two oscillators, the sub oscillator under Osc 1 and noise into the mixer, the ladder filter, MultiDrive and the VCA.
 * The one mod bus takes the LFO or the filter envelope to pitch, cutoff and wave, as far as the mod wheel is up.
 *
 * `c33s` is the engine's, not the spec's: the mod bus's pitch reaches the sub oscillator with Osc 1's, as the sub
 * follows Osc 1 (`c07`). A gate set to OPEN bypasses its envelope, so the edges out of that envelope go too.
 */
import type { RoutingEdge, RoutingWhen, SynthRouting } from '@/lib/app/synths/contract';
import { WHEEL } from '@/lib/app/synths/lib/patch';

const envControls = (e: string): string[] =>
  [
    'attack',
    'decay',
    'sustain',
    'release',
    'delay',
    'hold',
    'vel_amt',
    'vel_time',
    'trigger',
    'repeat',
    'kb_amt',
    'gate_src',
  ].map((k) => `${e}.${k}`);
/** The keys start an envelope at KEYS and at KEYS + JACK. */
const keysGate = (e: string): RoutingWhen => ({ id: `${e}.gate_src`, in: ['keys', 'both'] });
const shaped = (e: string): RoutingWhen => ({ id: `${e}.gate_src`, in: ['keys', 'both', 'gate'] });
const modEdge = (
  id: string,
  to: string,
  label: string,
  amount: string,
  when?: RoutingWhen
): RoutingEdge => ({
  id,
  from: 'modbus',
  to,
  signal: 'cv',
  label,
  ...(when ? { when } : {}),
  levels: [amount, WHEEL],
});
const bothOscs: RoutingWhen = { id: 'mod.osc2_only', eq: false };

export const routing: SynthRouting = {
  synth: 'sub-phatty',
  out: 'out',
  blocks: [
    {
      id: 'keys',
      name: 'Keyboard and wheels',
      module: 'mode',
      symbol: 'midi',
      meter: 'gate',
      controls: ['pitch.priority'],
      description:
        'The 25 keys, which send a note, a gate and how hard the key was struck, with the pitch and mod wheels beside them.',
      specs: [
        { label: 'Keys', value: '25, velocity' },
        { label: 'Voices', value: 'One' },
      ],
    },
    {
      id: 'pitch',
      name: 'Pitch',
      module: 'glide',
      symbol: 'pitch',
      passes: true,
      controls: [
        'pitch.fine',
        'pitch.glide',
        'pitch.octave',
        'pitch.transpose',
        'pitch.bend_up',
        'pitch.bend_down',
        'pitch.legato_glide',
      ],
      description:
        'The note both oscillators play: the key, moved by OCTAVE, TRANSPOSE, FINE TUNE and the pitch wheel, and slid by GLIDE RATE.',
      specs: [{ label: 'Octave', value: '±2' }],
    },
    {
      id: 'lfo',
      name: 'LFO',
      module: 'lfo',
      meter: 'lfo',
      controls: ['lfo.rate', 'lfo.reset', 'lfo.range', 'lfo.kb_track'],
      description: 'One LFO: triangle, square, sawtooth, ramp or sample and hold.',
      specs: [{ label: 'Rate', value: '0.1–100 Hz (0.01–1000 Hz with LFO RANGE)' }],
    },
    {
      id: 'modbus',
      name: 'Modulation',
      module: 'mod',
      symbol: 'mod',
      passes: true,
      controls: [
        'mod.source',
        'mod.pitch_amt',
        'mod.osc2_only',
        'mod.filter_amt',
        'mod.wave_amt',
        'mod.wave_dest',
      ],
      description:
        'Sends one source to pitch, cutoff and wave shape, each by its own amount, and all of them only as far as the mod wheel is up.',
    },
    {
      id: 'osc1',
      name: 'Oscillator 1',
      module: 'osc',
      meter: 'osc1',
      controls: ['osc1.octave', 'osc1.wave'],
      description:
        'A shape that sweeps from triangle through sawtooth and square to a narrow pulse, 16′ to 2′.',
      specs: [{ label: 'Waves', value: 'Triangle → saw → square → narrow pulse' }],
    },
    {
      id: 'osc2',
      name: 'Oscillator 2',
      module: 'osc',
      meter: 'osc2',
      controls: ['osc2.octave', 'osc2.wave', 'osc2.freq', 'osc2.beat', 'osc.sync'],
      description:
        'The same as Oscillator 1, tuned against it by FREQUENCY and BEAT FREQ, and hard-synced to it.',
      specs: [
        { label: 'Frequency', value: '±7 semitones' },
        { label: 'Beat', value: '±3.5 Hz' },
      ],
    },
    {
      id: 'sub',
      name: 'Sub oscillator',
      module: 'osc',
      meter: 'osc3',
      description: 'A square an octave below Oscillator 1.',
    },
    { id: 'noise', name: 'Noise', module: 'mixer', symbol: 'noise', description: 'Pink noise.' },
    {
      id: 'mixer',
      name: 'Mixer',
      module: 'mixer',
      passes: true,
      controls: ['mixer.osc1', 'mixer.sub', 'mixer.osc2', 'mixer.noise'],
      description: 'Four channels into the filter; past 6 each overdrives its input.',
    },
    {
      id: 'vcf',
      name: 'Ladder filter',
      module: 'filter',
      passes: true,
      controls: ['vcf.cutoff', 'vcf.res', 'vcf.eg_amt', 'vcf.kb_amt', 'vcf.poles'],
      description: 'The Moog ladder low-pass, at 6, 12, 18 or 24 dB an octave.',
      specs: [
        { label: 'Cutoff', value: '20 Hz–20 kHz' },
        { label: 'Slope', value: '24 dB/oct (6, 12 or 18 with FILTER SLOPE)' },
      ],
    },
    {
      id: 'drive',
      name: 'MultiDrive',
      module: 'filter',
      symbol: 'fx',
      passes: true,
      controls: ['vcf.drive'],
      description: 'Overdrive after the filter.',
    },
    {
      id: 'feg',
      name: 'Filter envelope',
      module: 'env',
      meter: 'env1',
      controls: envControls('feg'),
      description: 'An ADSR with delay and hold, on the cutoff and the mod bus. It can repeat.',
      specs: [{ label: 'Stages', value: '1 ms–10 s' }],
      stages: {
        delay: 'feg.delay',
        attack: 'feg.attack',
        hold: 'feg.hold',
        decay: 'feg.decay',
        sustain: 'feg.sustain',
        release: 'feg.release',
      },
    },
    {
      id: 'aeg',
      name: 'Amplifier envelope',
      module: 'env',
      meter: 'env2',
      controls: envControls('aeg'),
      description: 'An ADSR with hold on the loudness. It can repeat, with a delay in each round.',
      specs: [{ label: 'Stages', value: '1 ms–10 s' }],
      stages: {
        delay: { id: 'aeg.delay', when: { id: 'aeg.repeat', eq: 'on' } },
        attack: 'aeg.attack',
        hold: 'aeg.hold',
        decay: 'aeg.decay',
        sustain: 'aeg.sustain',
        release: 'aeg.release',
      },
    },
    {
      id: 'vca',
      name: 'VCA',
      module: 'amp',
      passes: true,
      description: 'The amplifier, opened by the amplifier envelope.',
    },
    {
      id: 'out',
      name: 'Output',
      module: 'out',
      passes: true,
      controls: ['out.master', 'out.phones'],
      description: 'The main output and the headphones.',
    },
  ],
  edges: [
    { id: 'c01', from: 'keys', to: 'pitch', signal: 'cv', label: 'note' },
    { id: 'c03', from: 'keys', to: 'pitch', signal: 'cv', label: 'bend' },
    { id: 'c05', from: 'pitch', to: 'osc1', signal: 'cv', label: 'pitch' },
    { id: 'c06', from: 'pitch', to: 'osc2', signal: 'cv', label: 'pitch' },
    { id: 'c07', from: 'osc1', to: 'sub', signal: 'cv', label: 'pitch' },
    {
      id: 'c08',
      from: 'osc1',
      to: 'osc2',
      signal: 'cv',
      label: 'sync',
      when: { id: 'osc.sync', eq: true },
    },
    { id: 'c09', from: 'osc1', to: 'mixer', signal: 'audio', levels: ['mixer.osc1'] },
    { id: 'c10', from: 'sub', to: 'mixer', signal: 'audio', levels: ['mixer.sub'] },
    { id: 'c11', from: 'osc2', to: 'mixer', signal: 'audio', levels: ['mixer.osc2'] },
    { id: 'c12', from: 'noise', to: 'mixer', signal: 'audio', levels: ['mixer.noise'] },
    { id: 'c13', from: 'mixer', to: 'vcf', signal: 'audio' },
    {
      id: 'c14',
      from: 'pitch',
      to: 'vcf',
      signal: 'cv',
      label: 'key track',
      levels: ['vcf.kb_amt'],
    },
    {
      id: 'c15',
      from: 'feg',
      to: 'vcf',
      signal: 'cv',
      label: 'cutoff',
      when: shaped('feg'),
      levels: [{ id: 'vcf.eg_amt', off: 0 }],
    },
    { id: 'c16', from: 'vcf', to: 'drive', signal: 'audio' },
    { id: 'c17', from: 'drive', to: 'vca', signal: 'audio' },
    { id: 'c18', from: 'aeg', to: 'vca', signal: 'cv', when: shaped('aeg') },
    { id: 'c19', from: 'vca', to: 'out', signal: 'audio' },
    { id: 'c20', from: 'keys', to: 'feg', signal: 'gate', when: keysGate('feg') },
    { id: 'c21', from: 'keys', to: 'aeg', signal: 'gate', when: keysGate('aeg') },
    {
      id: 'c26',
      from: 'keys',
      to: 'lfo',
      signal: 'gate',
      label: 'reset',
      when: { id: 'lfo.reset', eq: true },
    },
    { id: 'c28', from: 'pitch', to: 'lfo', signal: 'cv', label: 'rate', levels: ['lfo.kb_track'] },
    { id: 'c29', from: 'keys', to: 'modbus', signal: 'cv', label: 'depth', levels: [WHEEL] },
    {
      id: 'c31',
      from: 'lfo',
      to: 'modbus',
      signal: 'cv',
      when: { id: 'mod.source', in: ['triangle', 'square', 'saw', 'ramp', 'sh'] },
    },
    {
      id: 'c32',
      from: 'feg',
      to: 'modbus',
      signal: 'cv',
      when: { all: [{ id: 'mod.source', eq: 'feg' }, shaped('feg')] },
    },
    modEdge('c33', 'osc1', 'pitch', 'mod.pitch_amt', bothOscs),
    modEdge('c33s', 'sub', 'pitch', 'mod.pitch_amt', bothOscs),
    modEdge('c34', 'osc2', 'pitch', 'mod.pitch_amt'),
    modEdge('c35', 'vcf', 'cutoff', 'mod.filter_amt'),
    modEdge('c36', 'osc1', 'wave', 'mod.wave_amt', { id: 'mod.wave_dest', in: ['osc1', 'both'] }),
    modEdge('c37', 'osc2', 'wave', 'mod.wave_amt', { id: 'mod.wave_dest', in: ['osc2', 'both'] }),
    {
      id: 'c38',
      from: 'keys',
      to: 'feg',
      signal: 'cv',
      label: 'velocity',
      levels: [{ sum: ['feg.vel_amt', 'feg.vel_time'] }],
    },
    {
      id: 'c39',
      from: 'keys',
      to: 'aeg',
      signal: 'cv',
      label: 'velocity',
      levels: [{ sum: ['aeg.vel_amt', 'aeg.vel_time'] }],
    },
  ],
  jacks: { 'j.phones': 'out' },
  audioJacks: ['j.phones'],
  omitted: {
    midi: 'The MIDI and USB sockets: the app’s keyboard stands for whatever plays the synth.',
    gatein: 'The KB GATE socket: the sockets on the back are not modelled.',
    c02: 'Notes from MIDI: the app plays the synth from its own keyboard, which the keyboard block stands for.',
    c04: 'Pitch bend from MIDI: the same as the pitch wheel’s here.',
    c22: 'MIDI’s gate to the filter envelope: the app’s keyboard stands for it.',
    c23: 'MIDI’s gate to the amplifier envelope: the app’s keyboard stands for it.',
    c24: 'The KB GATE socket to the filter envelope: the sockets on the back are not modelled.',
    c25: 'The KB GATE socket to the amplifier envelope: the sockets on the back are not modelled.',
    c27: 'MIDI clock to the LFO: LFO MIDI sync is not modelled, so the LFO runs freely.',
    c30: 'The mod wheel from MIDI: the same as the mod wheel’s here.',
    c40: 'Velocity from MIDI: the app’s keyboard stands for it.',
  },
};
