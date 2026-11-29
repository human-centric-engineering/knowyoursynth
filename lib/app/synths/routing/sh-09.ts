/**
 * Roland SH-09 signal routing, projected from its spec (`.context/app/synth-data/sh-09/sh-09.synth.json`, 0.13.0):
 * block and edge ids are the spec's module and connection ids; switches, levels and jacks are the definition's
 * (`defs/sh-09.ts`).
 *
 * The external CV and gate inputs do nothing here (the keys always play), so the spec's `extin` module and the four
 * connections it makes are left out, and CV INPUT and GATE INPUT sit on the keyboard's block. Noise is drawn as the
 * spec draws it, a source the waveform switch puts on the VCO's output; the S/H is the spec's noise sampled by the
 * modulator. The mixer levels and VOLUME are curved as `toEngine()` curves them, and VCO MOD squared.
 */
import type { SynthRouting } from '@/lib/app/synths/contract';

// The key gate reaches the envelope in every mode: in LFO mode the LFO square gates it over and over (the manual's
// "repeated gating of the Envelope"), but only while a key is held.
const GATED = { id: 'env.mode', in: ['gate_trig', 'gate', 'lfo'] };

export const routing: SynthRouting = {
  synth: 'sh-09',
  out: 'out',
  blocks: [
    {
      id: 'kbd',
      name: 'Keyboard',
      module: 'util',
      symbol: 'midi',
      meter: 'gate',
      description:
        'The 32 keys give a pitch, a gate and a trigger, lowest note first on the hardware. Their pitch and gate also go out of the back for other synths.',
      specs: [
        { label: 'Keys', value: '32' },
        { label: 'Priority', value: 'Lowest note' },
        { label: 'CV', value: '1 V per octave' },
      ],
    },
    {
      id: 'extaudio',
      name: 'External audio in',
      module: 'mixer',
      symbol: 'input',
      passes: true,
      description:
        'Another instrument plugged into EXT AUDIO IN, for the mixer and the envelope follower.',
    },
    {
      id: 'porta',
      name: 'Portamento',
      module: 'glide',
      symbol: 'pitch',
      passes: true,
      controls: ['glide.time'],
      description:
        'Glides the keyboard’s pitch from note to note, for the VCO and the filter alike.',
      specs: [{ label: 'Time', value: '0 to about 5 s' }],
    },
    {
      id: 'bender',
      name: 'Bender',
      module: 'mod',
      symbol: 'mod',
      controls: ['bend.vco', 'bend.vcf'],
      description:
        'The spring-centred lever (here the pitch wheel), with sensitivity sliders for how far it bends the pitch and the cutoff.',
    },
    {
      id: 'lfo',
      name: 'Modulator',
      module: 'lfo',
      meter: 'lfo',
      controls: ['lfo.mode', 'lfo.rate', 'lfo.delay'],
      description:
        'An LFO with sine, square and random sample-and-hold. Its sine can be delayed after each new note; a separate, undelayed sine sweeps the pulse width.',
      specs: [
        { label: 'Rate', value: '0.2 to 25 Hz' },
        { label: 'Delay', value: '0 to 1.5 s, sine only' },
      ],
    },
    {
      id: 'noise',
      name: 'Noise',
      module: 'osc',
      symbol: 'noise',
      description: 'White noise, for the VCO’s NOISE setting and for the sample-and-hold.',
    },
    {
      id: 'vco',
      name: 'VCO',
      module: 'osc',
      meter: 'osc1',
      controls: ['vco.range', 'vco.tune', 'vco.wave', 'vco.pw', 'vco.pwmMode', 'vco.mod'],
      description:
        'The one oscillator: noise, sawtooth, square or a pulse whose width is set by hand, the LFO or the envelope.',
      specs: [
        { label: 'Range', value: '32′ to 2′' },
        { label: 'Tune', value: '±65 cents' },
        { label: 'Pulse width', value: '50 % down to narrow' },
      ],
    },
    {
      id: 'sub',
      name: 'Sub-oscillator',
      module: 'osc',
      meter: 'osc2',
      controls: ['sub.mode'],
      description:
        'A square one or two octaves below the VCO, or a narrow pulse two octaves below, locked to it.',
    },
    {
      id: 'mixer',
      name: 'Audio mixer',
      module: 'mixer',
      passes: true,
      controls: ['mix.vco', 'mix.sub', 'mix.ext'],
      description: 'Mixes the VCO, the sub-oscillator and the external input.',
    },
    {
      id: 'envfol',
      name: 'Envelope follower',
      module: 'mod',
      symbol: 'env',
      passes: true,
      description: 'Turns the loudness of the external input into a voltage that opens the filter.',
    },
    {
      id: 'vcf',
      name: 'VCF',
      module: 'filter',
      passes: true,
      controls: ['vcf.cutoff', 'vcf.res', 'vcf.envMode', 'vcf.env', 'vcf.mod'],
      description:
        'A resonant 24 dB per octave low-pass that follows the keyboard and rings as a sine near full resonance.',
      specs: [
        { label: 'Slope', value: '24 dB per octave' },
        { label: 'Cutoff', value: '10 Hz to 20 kHz' },
      ],
    },
    {
      id: 'env',
      name: 'Envelope',
      module: 'env',
      meter: 'env1',
      controls: ['env.mode', 'env.attack', 'env.decay', 'env.sustain', 'env.release'],
      stages: {
        attack: 'env.attack',
        decay: 'env.decay',
        sustain: 'env.sustain',
        release: 'env.release',
      },
      description:
        'One ADSR for the filter, the VCA and the pulse width, started by every note, by a fresh key only, or by the LFO.',
      specs: [
        { label: 'Attack', value: '1 ms to 2.5 s' },
        { label: 'Decay, release', value: '2 ms to 10 s' },
      ],
    },
    {
      id: 'vca',
      name: 'VCA',
      module: 'amp',
      passes: true,
      controls: ['vca.mode'],
      description:
        'Held open, switched by the keys, or shaped by the envelope. It never adds gain.',
    },
    {
      id: 'out',
      name: 'Output',
      module: 'out',
      passes: true,
      controls: ['out.volume'],
      description: 'VOLUME, to OUTPUT and the stereo PHONES socket.',
    },
  ],
  edges: [
    { id: 'c01', from: 'kbd', to: 'porta', signal: 'cv', label: 'pitch' },
    { id: 'c03', from: 'porta', to: 'vco', signal: 'cv', label: 'pitch' },
    { id: 'c04', from: 'porta', to: 'vcf', signal: 'cv', label: 'cutoff' },
    {
      id: 'c05',
      from: 'lfo',
      to: 'vco',
      signal: 'cv',
      label: 'pitch',
      levels: [{ id: 'vco.mod', pow: 2 }],
    },
    { id: 'c06', from: 'bender', to: 'vco', signal: 'cv', label: 'pitch', levels: ['bend.vco'] },
    { id: 'c07', from: 'bender', to: 'vcf', signal: 'cv', label: 'cutoff', levels: ['bend.vcf'] },
    { id: 'c08', from: 'vco', to: 'sub', signal: 'audio' },
    { id: 'c09', from: 'noise', to: 'vco', signal: 'audio', when: { id: 'vco.wave', eq: 'noise' } },
    {
      id: 'c10',
      from: 'noise',
      to: 'lfo',
      signal: 'audio',
      label: 'S/H',
      when: { id: 'lfo.mode', eq: 'sh' },
    },
    {
      id: 'c11',
      from: 'lfo',
      to: 'vco',
      signal: 'cv',
      label: 'pulse width',
      when: {
        all: [
          { id: 'vco.wave', eq: 'pwm' },
          { id: 'vco.pwmMode', eq: 'lfo' },
        ],
      },
      levels: ['vco.pw'],
    },
    {
      id: 'c12',
      from: 'env',
      to: 'vco',
      signal: 'cv',
      label: 'pulse width',
      when: {
        all: [
          { id: 'vco.wave', eq: 'pwm' },
          { id: 'vco.pwmMode', eq: 'env' },
        ],
      },
      levels: ['vco.pw'],
    },
    { id: 'c13', from: 'vco', to: 'mixer', signal: 'audio', levels: [{ id: 'mix.vco', pow: 1.7 }] },
    { id: 'c14', from: 'sub', to: 'mixer', signal: 'audio', levels: [{ id: 'mix.sub', pow: 1.7 }] },
    { id: 'c15', from: 'extaudio', to: 'mixer', signal: 'audio', levels: ['mix.ext'] },
    { id: 'c16', from: 'extaudio', to: 'envfol', signal: 'audio' },
    { id: 'c17', from: 'mixer', to: 'vcf', signal: 'audio' },
    {
      id: 'c18',
      from: 'env',
      to: 'vcf',
      signal: 'cv',
      label: 'cutoff',
      when: { id: 'vcf.envMode', in: ['env_pos', 'env_inv'] },
      levels: ['vcf.env'],
    },
    {
      id: 'c19',
      from: 'envfol',
      to: 'vcf',
      signal: 'cv',
      label: 'cutoff',
      when: { id: 'vcf.envMode', eq: 'env_fol' },
      levels: ['vcf.env'],
    },
    { id: 'c20', from: 'lfo', to: 'vcf', signal: 'cv', label: 'cutoff', levels: ['vcf.mod'] },
    { id: 'c21', from: 'vcf', to: 'vca', signal: 'audio' },
    {
      id: 'c22',
      from: 'env',
      to: 'vca',
      signal: 'cv',
      label: 'loudness',
      when: { id: 'vca.mode', eq: 'env' },
    },
    { id: 'c23', from: 'kbd', to: 'vca', signal: 'gate', when: { id: 'vca.mode', eq: 'gate' } },
    { id: 'c24', from: 'kbd', to: 'env', signal: 'gate', when: GATED },
    {
      id: 'c25',
      from: 'kbd',
      to: 'env',
      signal: 'gate',
      label: 'trigger',
      when: { id: 'env.mode', eq: 'gate_trig' },
    },
    {
      id: 'c26',
      from: 'lfo',
      to: 'env',
      signal: 'gate',
      label: 'trigger',
      when: { id: 'env.mode', eq: 'lfo' },
    },
    { id: 'c27', from: 'kbd', to: 'lfo', signal: 'gate', label: 'delay' },
    {
      id: 'c28',
      from: 'vca',
      to: 'out',
      signal: 'audio',
      levels: [{ id: 'out.volume', pow: 1.7 }],
    },
  ],
  jacks: {
    'j.output': 'out',
    'j.phones': 'out',
    'j.cvOut': 'kbd',
    'j.gateOut': 'kbd',
    'j.cvIn': 'kbd',
    'j.gateIn': 'kbd',
    'j.extIn': 'extaudio',
  },
  audioJacks: ['j.output', 'j.phones', 'j.extIn'],
  omitted: {
    extin: 'CV INPUT and GATE INPUT do nothing here: the keys always play.',
    c02: 'CV INPUT does nothing here.',
    c29: 'GATE INPUT does nothing here.',
    c30: 'GATE INPUT does nothing here.',
    c31: 'GATE INPUT does nothing here.',
  },
};
