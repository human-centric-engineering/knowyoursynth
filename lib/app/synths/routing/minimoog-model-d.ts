/**
 * Minimoog Model D signal routing (t-386), projected from its spec
 * (`.context/app/synth-data/minimoog-model-d/minimoog-model-d.synth.json`, 0.13.0): block and edge ids are the spec's
 * module and connection ids; switches, levels and jacks are the definition's (`defs/minimoog-model-d.ts`).
 *
 * Where the definition says more than the spec, it decides, as the Model D's routing does: the modulation mix's
 * crossfade (MODULATION MIX fully right silences source A, fully left source B) is read from `toEngine()`, and its
 * depth is the mod wheel alone, the Minimoog having no depth knob (spec b03).
 */
import type { RoutingLevel, SynthRouting } from '@/lib/app/synths/contract';
import { WHEEL } from '@/lib/app/synths/lib/patch';

const DEPTH: RoutingLevel[] = [WHEEL];
const SOURCE_A: RoutingLevel[] = [{ id: 'mod.mix', off: 10 }, ...DEPTH];
const SOURCE_B: RoutingLevel[] = ['mod.mix', ...DEPTH];
const OSC_SPECS = [
  { label: 'Frequency', value: '0.1 Hz to 20 kHz' },
  { label: 'Ranges', value: "LO, 32', 16', 8', 4', 2'" },
];
const WAVES_12 = 'Triangle, triangle-saw, sawtooth, square, wide pulse, narrow pulse';

export const routing: SynthRouting = {
  synth: 'minimoog-model-d',
  out: 'out',
  blocks: [
    {
      id: 'kbd',
      name: 'Keyboard and MIDI',
      module: 'util',
      symbol: 'midi',
      meter: 'gate',
      description:
        'The 44 keys, and MIDI notes merged with them: the keyboard’s pitch, gate and velocity. Low-note priority by default.',
      specs: [{ label: 'Keys', value: '44, F to C, with velocity and after pressure' }],
    },
    {
      id: 'extv',
      name: 'Ext V-Trig input',
      module: 'util',
      symbol: 'input',
      description:
        'A +5 V trigger from other gear on the top patch panel, which fires both contours.',
    },
    {
      id: 'lhc',
      name: 'Pitch and mod wheels',
      module: 'mod',
      description:
        'The left-hand wheels: the pitch wheel bends a fifth either way and springs back, and the mod wheel sets how much of the modulation mix is used.',
      specs: [{ label: 'Pitch bend', value: '±7 semitones' }],
    },
    {
      id: 'glide',
      name: 'Glide',
      module: 'glide',
      controls: ['ctl.glide', 'ctl.glideOn'],
      description:
        'Slows the keyboard’s pitch from one note to the next, with the GLIDE switch on, over the GLIDE time.',
      specs: [{ label: 'Time', value: '1 ms to 10 s per octave' }],
    },
    {
      id: 'pitch',
      name: 'Pitch bus',
      module: 'osc',
      controls: ['ctl.tune'],
      description:
        'Adds up the glided keyboard pitch, the pitch wheel, TUNE, the OSCILLATOR input and the oscillator modulation, and sets the oscillators’ pitch.',
    },
    {
      id: 'osc1',
      name: 'Oscillator-1',
      module: 'osc',
      controls: ['osc1.range', 'osc1.wave'],
      meter: 'osc1',
      description:
        'The reference oscillator: no frequency knob, its pitch set by RANGE and the master TUNE.',
      specs: [...OSC_SPECS, { label: 'Waveforms', value: WAVES_12 }],
    },
    {
      id: 'osc2',
      name: 'Oscillator-2',
      module: 'osc',
      controls: ['osc2.range', 'osc2.freq', 'osc2.wave'],
      meter: 'osc2',
      description: 'An oscillator with a FREQUENCY knob to detune it against Oscillator-1.',
      specs: [...OSC_SPECS, { label: 'Waveforms', value: WAVES_12 }],
    },
    {
      id: 'osc3',
      name: 'Oscillator-3',
      module: 'osc',
      controls: ['osc3.range', 'osc3.freq', 'osc3.wave', 'osc3.kbd'],
      meter: 'osc3',
      description:
        'An oscillator that doubles as a modulation source. With OSC. 3 CONTROL off it runs free, usually at LO as a second LFO.',
      specs: [
        ...OSC_SPECS,
        {
          label: 'Waveforms',
          value: 'Triangle, reverse sawtooth, sawtooth, square, wide pulse, narrow pulse',
        },
      ],
    },
    {
      id: 'noise',
      name: 'Noise',
      module: 'mixer',
      controls: ['noise.colour'],
      symbol: 'noise',
      description:
        'White or pink noise: a sound source in the mixer and source B of the modulation mix.',
      specs: [{ label: 'Colours', value: 'White, pink' }],
    },
    {
      id: 'extin',
      name: 'External input',
      module: 'mixer',
      symbol: 'input',
      description:
        'Audio from outside into the mixer. With nothing plugged into EXT. SIGNAL, the main output is fed back here, the loop used for overdrive.',
      specs: [{ label: 'Input impedance', value: '1 MΩ' }],
    },
    {
      id: 'mixer',
      name: 'Mixer',
      module: 'mixer',
      controls: [
        'mix.osc1On',
        'mix.osc1',
        'mix.osc2On',
        'mix.osc2',
        'mix.osc3On',
        'mix.osc3',
        'mix.extOn',
        'mix.ext',
        'mix.noiseOn',
        'mix.noise',
      ],
      passes: true,
      description:
        'Five channels, each with a volume knob and an on/off switch, into the filter. The OVERLOAD lamp shows when it is driven hard.',
      specs: [{ label: 'Channels', value: 'Oscillators 1–3, external input, noise' }],
    },
    {
      id: 'lfo',
      name: 'LFO',
      module: 'lfo',
      controls: ['lfo.rate', 'lfo.shape'],
      meter: 'lfo',
      description:
        'The reissue’s own LFO, on the left-hand panel: a triangle with its knob pushed down, a square with it pulled up.',
      specs: [
        { label: 'Rate', value: '0.05 to 200 Hz' },
        { label: 'Shapes', value: 'Triangle, square' },
      ],
    },
    {
      id: 'modbus',
      name: 'Modulation mix',
      module: 'mod',
      controls: ['mod.srcA', 'mod.srcB', 'mod.mix', 'mod.toOsc', 'mod.toFilter'],
      passes: true,
      description:
        'Crossfades source A (Oscillator-3 or the filter contour) with source B (noise or the LFO), scales the result by the mod wheel, and sends it to oscillator pitch, filter cutoff or both.',
    },
    {
      id: 'vcf',
      name: 'Ladder filter',
      module: 'filter',
      controls: [
        'filter.cutoff',
        'filter.emphasis',
        'filter.contour',
        'filter.kbd1',
        'filter.kbd2',
      ],
      description:
        'Moog’s transistor ladder low-pass with EMPHASIS (resonance); it self-oscillates at high settings.',
      specs: [
        { label: 'Slope', value: '24 dB per octave (4 poles)' },
        { label: 'Cutoff', value: '10 Hz to 20 kHz' },
      ],
    },
    {
      id: 'fenv',
      name: 'Filter contour',
      module: 'env',
      controls: ['fenv.attack', 'fenv.decay', 'fenv.sustain'],
      meter: 'env1',
      // No release knob: the release takes the decay time with DECAY on, and is immediate with it off.
      stages: {
        attack: 'fenv.attack',
        decay: 'fenv.decay',
        sustain: 'fenv.sustain',
        release: { id: 'fenv.decay', when: { id: 'env.decay', eq: true } },
      },
      description:
        'An attack, decay, sustain contour for the cutoff. Release is the decay time with the DECAY switch on, and immediate with it off.',
      specs: [
        { label: 'Attack', value: '1 ms to 10 s' },
        { label: 'Decay', value: '4 ms to over 35 s' },
      ],
    },
    {
      id: 'aenv',
      name: 'Loudness contour',
      module: 'env',
      controls: ['aenv.attack', 'aenv.decay', 'aenv.sustain', 'env.decay'],
      meter: 'env2',
      stages: {
        attack: 'aenv.attack',
        decay: 'aenv.decay',
        sustain: 'aenv.sustain',
        release: { id: 'aenv.decay', when: { id: 'env.decay', eq: true } },
      },
      description:
        'An attack, decay, sustain contour for the amplifier. The one DECAY switch sets both contours’ release.',
      specs: [
        { label: 'Attack', value: '1 ms to 10 s' },
        { label: 'Decay', value: '4 ms to over 35 s' },
      ],
    },
    {
      id: 'vca1',
      name: 'VCA 1',
      module: 'amp',
      description: 'The amplifier the loudness contour opens on each note.',
      specs: [{ label: 'Dynamic range', value: '80 dB' }],
    },
    {
      id: 'a440',
      name: 'A-440',
      module: 'out',
      controls: ['out.a440'],
      description: 'A steady 440 Hz tuning tone, added after VCA 1 so it sounds with no key held.',
    },
    {
      id: 'vca2',
      name: 'VCA 2',
      module: 'amp',
      description:
        'A second amplifier, set by the LOUDNESS input on the top patch panel: full level with nothing plugged in.',
    },
    {
      id: 'out',
      name: 'Output',
      module: 'out',
      controls: ['out.volume', 'out.mainOn', 'out.phones'],
      description:
        'Main VOLUME and the MAIN OUTPUT switch to the HIGH and LOW outputs, and the headphones with their own volume.',
    },
  ],
  edges: [
    { id: 'c01', from: 'kbd', to: 'glide', signal: 'cv', label: 'pitch' },
    { id: 'c02', from: 'glide', to: 'pitch', signal: 'cv', label: 'pitch' },
    { id: 'c03', from: 'lhc', to: 'pitch', signal: 'cv', label: 'pitch bend' },
    { id: 'c04', from: 'pitch', to: 'osc1', signal: 'cv', label: 'pitch' },
    { id: 'c05', from: 'pitch', to: 'osc2', signal: 'cv', label: 'pitch' },
    {
      id: 'c06',
      from: 'pitch',
      to: 'osc3',
      signal: 'cv',
      label: 'pitch',
      when: { id: 'osc3.kbd', eq: true },
    },
    {
      id: 'c07',
      from: 'osc3',
      to: 'modbus',
      signal: 'cv',
      label: 'source A',
      when: { id: 'mod.srcA', eq: 'osc3' },
      levels: SOURCE_A,
    },
    {
      id: 'c08',
      from: 'fenv',
      to: 'modbus',
      signal: 'cv',
      label: 'source A',
      when: { id: 'mod.srcA', eq: 'eg' },
      levels: SOURCE_A,
    },
    {
      id: 'c09',
      from: 'noise',
      to: 'modbus',
      signal: 'cv',
      label: 'source B',
      when: { id: 'mod.srcB', eq: 'noise' },
      levels: SOURCE_B,
      breaks: 'j.modSrc',
    },
    {
      id: 'c10',
      from: 'lfo',
      to: 'modbus',
      signal: 'cv',
      label: 'source B',
      when: { id: 'mod.srcB', eq: 'lfo' },
      levels: SOURCE_B,
    },
    { id: 'c11', from: 'lhc', to: 'modbus', signal: 'cv', label: 'mod wheel', levels: [WHEEL] },
    {
      id: 'c12',
      from: 'modbus',
      to: 'pitch',
      signal: 'cv',
      label: 'pitch',
      when: { id: 'mod.toOsc', eq: true },
      levels: DEPTH,
    },
    {
      id: 'c13',
      from: 'modbus',
      to: 'vcf',
      signal: 'cv',
      label: 'cutoff',
      when: { id: 'mod.toFilter', eq: true },
      levels: DEPTH,
    },
    ...[1, 2, 3].map((n) => ({
      id: `c1${n + 3}`,
      from: `osc${n}`,
      to: 'mixer',
      signal: 'audio' as const,
      when: { id: `mix.osc${n}On`, eq: true },
      levels: [`mix.osc${n}`],
    })),
    {
      id: 'c17',
      from: 'noise',
      to: 'mixer',
      signal: 'audio',
      label: 'white',
      when: {
        all: [
          { id: 'mix.noiseOn', eq: true },
          { id: 'noise.colour', eq: 'white' },
        ],
      },
      levels: ['mix.noise'],
    },
    {
      id: 'c18',
      from: 'noise',
      to: 'mixer',
      signal: 'audio',
      label: 'pink',
      when: {
        all: [
          { id: 'mix.noiseOn', eq: true },
          { id: 'noise.colour', eq: 'pink' },
        ],
      },
      levels: ['mix.noise'],
    },
    {
      id: 'c19',
      from: 'extin',
      to: 'mixer',
      signal: 'audio',
      when: { id: 'mix.extOn', eq: true },
      levels: ['mix.ext'],
    },
    {
      id: 'c20',
      from: 'out',
      to: 'extin',
      signal: 'audio',
      label: 'feedback',
      breaks: 'j.ext',
    },
    { id: 'c21', from: 'mixer', to: 'vcf', signal: 'audio' },
    {
      id: 'c22',
      from: 'fenv',
      to: 'vcf',
      signal: 'cv',
      label: 'cutoff',
      levels: ['filter.contour'],
    },
    {
      id: 'c23',
      from: 'kbd',
      to: 'vcf',
      signal: 'cv',
      label: 'keyboard tracking',
      when: {
        any: [
          { id: 'filter.kbd1', eq: true },
          { id: 'filter.kbd2', eq: true },
        ],
      },
    },
    { id: 'c24', from: 'kbd', to: 'fenv', signal: 'gate' },
    { id: 'c25', from: 'kbd', to: 'aenv', signal: 'gate' },
    { id: 'c26', from: 'extv', to: 'fenv', signal: 'gate' },
    { id: 'c27', from: 'extv', to: 'aenv', signal: 'gate' },
    { id: 'c28', from: 'vcf', to: 'vca1', signal: 'audio' },
    { id: 'c29', from: 'aenv', to: 'vca1', signal: 'cv', label: 'loudness' },
    { id: 'c30', from: 'vca1', to: 'vca2', signal: 'audio' },
    {
      id: 'c31',
      from: 'a440',
      to: 'vca2',
      signal: 'audio',
      when: { id: 'out.a440', eq: true },
    },
    { id: 'c32', from: 'vca2', to: 'out', signal: 'audio' },
  ],
  jacks: {
    'j.modSrc': 'modbus',
    'j.oscCv': 'pitch',
    'j.extTrig': 'extv',
    // the keyboard's pitch, not the bus: TUNE, the OSCILLATOR input and modulation do not reach it
    'j.pitchOut': 'kbd',
    'j.gateOut': 'kbd',
    'j.ext': 'extin',
    'j.velOut': 'kbd',
    'j.cutCv': 'vcf',
    'j.loudCv': 'vca2',
    'j.main': 'out',
    'j.phones': 'out',
  },
};
