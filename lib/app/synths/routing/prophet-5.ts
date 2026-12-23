/**
 * Prophet-5 Rev 3 signal routing, projected from its spec (`.context/app/synth-data/prophet-5/prophet-5.synth.json`,
 * 0.12.0): block and edge ids are the spec's module and connection ids; switches and levels are the definition's
 * (`defs/prophet-5.ts`). One voice's path is drawn, with the LFO, pink noise, wheels and Wheel-Mod every voice shares.
 *
 * Where the definition says more than the spec, it decides. An oscillator reaches the mixer, and OSC B Poly-Mod, only
 * with a waveform on (`c09`, `c10`, `c17`); the LFO needs one too (`c21`). SOURCE MIX fades the LFO out as it brings
 * the noise in (`c21`, `c22`). The mod wheel is Wheel-Mod's only depth, so nothing leaves it with the wheel down
 * (`c24`–`c28`). A filter with RESONANCE past 7 makes a tone of its own with nothing going in.
 */
import type { RoutingEdge, RoutingWhen, SynthRouting } from '@/lib/app/synths/contract';
import { WHEEL } from '@/lib/app/synths/lib/patch';

const waveOn = (osc: string, waves: string[]): RoutingWhen => ({
  any: waves.map((w) => ({ id: `${osc}.${w}`, eq: true })),
});
const B_ON = waveOn('osc2', ['saw', 'tri', 'pulse']);
const ENV_SPECS = [
  { label: 'Stages', value: 'Attack, decay, sustain, release' },
  { label: 'Stage time', value: 'About 1 ms to 30 s; about half a second at 5' },
];
const adsr = (e: string): string[] =>
  ['attack', 'decay', 'sustain', 'release'].map((s) => `${e}.${s}`);
const stages = (e: string) => ({
  attack: `${e}.attack`,
  decay: `${e}.decay`,
  sustain: `${e}.sustain`,
  release: { id: `${e}.release`, when: { id: 'voice.release', eq: true } },
});
/** A modulation bus's line to one of its destinations, on that destination's switch. */
const send = (
  id: string,
  from: string,
  to: string,
  label: string,
  sw: string,
  levels?: string[]
): RoutingEdge => ({
  id,
  from,
  to,
  signal: from === 'pmod' ? 'audio' : 'cv',
  label,
  when: { id: `${from}.${sw}`, eq: true },
  ...(levels ? { levels } : {}),
});

export const routing: SynthRouting = {
  synth: 'prophet-5',
  out: 'out',
  blocks: [
    {
      id: 'kbd',
      name: 'Keyboard and voices',
      module: 'util',
      symbol: 'pitch',
      meter: 'gate',
      controls: ['voice.unison', 'glide.time'],
      description:
        'Gives each key one of the five voices, or all five to the lowest key with UNISON on, where GLIDE slides between notes. Here the app’s keyboard plays it.',
      specs: [
        { label: 'Keys', value: '61' },
        { label: 'Voices', value: '5' },
        { label: 'Programs', value: '120, in three files of 40' },
      ],
    },
    {
      id: 'wheels',
      name: 'Pitch and mod wheels',
      module: 'util',
      symbol: 'mod',
      description:
        'The wheels beside the keys: the pitch wheel bends all the voices, and the mod wheel sets how much of Wheel-Mod is used.',
      specs: [{ label: 'Pitch bend', value: 'About a fifth either way' }],
    },
    {
      id: 'osc_a',
      name: 'Oscillator A',
      module: 'osc',
      meter: 'osc1',
      controls: ['osc1.freq', 'osc1.saw', 'osc1.pulse', 'osc1.pw', 'osc1.sync'],
      description:
        'The oscillator Poly-Mod works on: a sawtooth and a pulse that can be on together, with hard sync to Oscillator B.',
      specs: [
        { label: 'Waveforms', value: 'Sawtooth, pulse' },
        { label: 'Pulse width', value: 'About 1 to 99 %' },
      ],
    },
    {
      id: 'osc_b',
      name: 'Oscillator B',
      module: 'osc',
      meter: 'osc2',
      controls: [
        'osc2.freq',
        'osc2.fine',
        'osc2.saw',
        'osc2.tri',
        'osc2.pulse',
        'osc2.pw',
        'osc2.lo',
        'osc2.kbd',
      ],
      description:
        'The second oscillator, a Poly-Mod source and the sync master for A. LO FREQ makes it an LFO in each voice, and KEYBOARD off a drone.',
      specs: [
        { label: 'Waveforms', value: 'Sawtooth, triangle, pulse' },
        { label: 'Pulse width', value: 'About 1 to 99 %' },
        { label: 'Fine', value: 'Up to a semitone up' },
        { label: 'LO FREQ', value: 'About 0.4 to 30 Hz' },
      ],
    },
    {
      id: 'noise',
      name: 'White noise',
      module: 'mixer',
      symbol: 'noise',
      description: 'White noise for the mixer.',
    },
    {
      id: 'mixer',
      name: 'Mixer',
      module: 'mixer',
      controls: ['osc1.level', 'osc2.level', 'noise.level'],
      passes: true,
      description: 'The levels of Oscillator A, Oscillator B and noise going into the filter.',
    },
    {
      id: 'pmod',
      name: 'Poly-Mod',
      module: 'mod',
      controls: ['pmod.env', 'pmod.oscb', 'pmod.freqA', 'pmod.pwA', 'pmod.filter'],
      passes: true,
      description:
        'Adds the filter envelope and Oscillator B inside each voice, and sends the sum to Oscillator A’s pitch, its pulse width and the filter, by switch.',
    },
    {
      id: 'vcf',
      name: 'Filter',
      module: 'filter',
      controls: ['vcf.cutoff', 'vcf.res', 'vcf.env', 'vcf.kbd'],
      passes: true,
      makes: { id: 'vcf.res', from: 7.2 },
      description:
        'A resonant low-pass filter in each voice. With RESONANCE above about 7 it oscillates by itself, a sine wave at the cutoff.',
      specs: [{ label: 'Slope', value: '24 dB per octave (4 poles), low-pass' }],
    },
    {
      id: 'env_f',
      name: 'Filter envelope',
      module: 'env',
      meter: 'env1',
      controls: adsr('fenv'),
      stages: stages('fenv'),
      description: 'An ADSR for the filter, and a Poly-Mod source.',
      specs: ENV_SPECS,
    },
    {
      id: 'env_a',
      name: 'Amplifier envelope',
      module: 'env',
      meter: 'env2',
      controls: [...adsr('aenv'), 'voice.release'],
      stages: stages('aenv'),
      description:
        'An ADSR for the VCA. The RELEASE switch, off, cuts this release and the filter envelope’s to a minimum.',
      specs: ENV_SPECS,
    },
    {
      id: 'vca',
      name: 'VCA',
      module: 'amp',
      passes: true,
      description: 'Shapes each voice with the amplifier envelope.',
    },
    {
      id: 'lfo',
      name: 'LFO',
      module: 'lfo',
      meter: 'lfo',
      controls: ['lfo.rate', 'lfo.saw', 'lfo.tri', 'lfo.sq'],
      description: 'One LFO for all the voices, with three shapes that can be on together.',
      specs: [
        { label: 'Rate', value: 'About 0.04 to 20 Hz' },
        { label: 'Shapes', value: 'Sawtooth, triangle, square' },
      ],
    },
    {
      id: 'pink',
      name: 'Pink noise',
      module: 'mod',
      symbol: 'noise',
      description: 'Noise with its highs softened, used only as a source for Wheel-Mod.',
    },
    {
      id: 'wmod',
      name: 'Wheel-Mod',
      module: 'mod',
      controls: ['wmod.mix', 'wmod.freqA', 'wmod.freqB', 'wmod.pwA', 'wmod.pwB', 'wmod.filter'],
      passes: true,
      description:
        'Blends the LFO and pink noise by SOURCE MIX, scales the blend by the mod wheel and sends it, the same to every voice, wherever a switch is on.',
    },
    {
      id: 'out',
      name: 'Output',
      module: 'out',
      controls: ['out.volume', 'out.tune', 'out.a440'],
      description: 'The five voices summed, with VOLUME, MASTER TUNE and the A-440 tuning tone.',
    },
  ],
  edges: [
    { id: 'c01', from: 'kbd', to: 'osc_a', signal: 'cv', label: 'pitch' },
    {
      id: 'c02',
      from: 'kbd',
      to: 'osc_b',
      signal: 'cv',
      label: 'pitch',
      when: { id: 'osc2.kbd', eq: true },
    },
    {
      id: 'c03',
      from: 'kbd',
      to: 'vcf',
      signal: 'cv',
      label: 'keyboard tracking',
      when: { id: 'vcf.kbd', eq: true },
    },
    { id: 'c04', from: 'wheels', to: 'osc_a', signal: 'cv', label: 'pitch bend' },
    { id: 'c05', from: 'wheels', to: 'osc_b', signal: 'cv', label: 'pitch bend' },
    { id: 'c06', from: 'kbd', to: 'env_f', signal: 'gate' },
    { id: 'c07', from: 'kbd', to: 'env_a', signal: 'gate' },
    {
      id: 'c08',
      from: 'osc_b',
      to: 'osc_a',
      signal: 'audio',
      label: 'sync',
      when: { id: 'osc1.sync', eq: true },
    },
    {
      id: 'c09',
      from: 'osc_a',
      to: 'mixer',
      signal: 'audio',
      when: waveOn('osc1', ['saw', 'pulse']),
      levels: ['osc1.level'],
    },
    {
      id: 'c10',
      from: 'osc_b',
      to: 'mixer',
      signal: 'audio',
      when: B_ON,
      levels: ['osc2.level'],
    },
    {
      id: 'c11',
      from: 'noise',
      to: 'mixer',
      signal: 'audio',
      levels: [{ id: 'noise.level', pow: 1.7 }],
    },
    { id: 'c12', from: 'mixer', to: 'vcf', signal: 'audio' },
    {
      id: 'c13',
      from: 'env_f',
      to: 'vcf',
      signal: 'cv',
      label: 'cutoff',
      levels: ['vcf.env'],
    },
    { id: 'c14', from: 'vcf', to: 'vca', signal: 'audio' },
    { id: 'c15', from: 'env_a', to: 'vca', signal: 'cv', label: 'loudness' },
    { id: 'c16', from: 'env_f', to: 'pmod', signal: 'cv', levels: ['pmod.env'] },
    {
      id: 'c17',
      from: 'osc_b',
      to: 'pmod',
      signal: 'audio',
      when: B_ON,
      levels: ['pmod.oscb'],
    },
    send('c18', 'pmod', 'osc_a', 'pitch', 'freqA'),
    send('c19', 'pmod', 'osc_a', 'pulse width', 'pwA'),
    send('c20', 'pmod', 'vcf', 'cutoff', 'filter'),
    {
      id: 'c21',
      from: 'lfo',
      to: 'wmod',
      signal: 'cv',
      when: waveOn('lfo', ['saw', 'tri', 'sq']),
      levels: [{ id: 'wmod.mix', off: 5 }],
    },
    { id: 'c22', from: 'pink', to: 'wmod', signal: 'cv', levels: ['wmod.mix'] },
    { id: 'c23', from: 'wheels', to: 'wmod', signal: 'cv', label: 'mod wheel', levels: [WHEEL] },
    send('c24', 'wmod', 'osc_a', 'pitch', 'freqA', [WHEEL]),
    send('c25', 'wmod', 'osc_b', 'pitch', 'freqB', [WHEEL]),
    send('c26', 'wmod', 'osc_a', 'pulse width', 'pwA', [WHEEL]),
    send('c27', 'wmod', 'osc_b', 'pulse width', 'pwB', [WHEEL]),
    send('c28', 'wmod', 'vcf', 'cutoff', 'filter', [WHEEL]),
    {
      id: 'c29',
      from: 'vca',
      to: 'out',
      signal: 'audio',
      levels: [{ id: 'out.volume', pow: 1.7 }],
    },
  ],
  jacks: {},
  omitted: {
    programmer:
      'Memory, tuning and tape: it stores settings and carries no signal. The definition prints it only.',
  },
};
