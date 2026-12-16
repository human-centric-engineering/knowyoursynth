/**
 * Roland SE-02 signal routing (t-430), projected from its spec (`.context/app/synth-data/se-02/se-02.synth.json`,
 * 0.13.0): block and edge ids are the spec's module and connection ids; switches, levels and jacks are the
 * definition's (`defs/se-02.ts`).
 *
 * Where the definition says more than the spec, it decides: the XMOD and LFO depths are squared, as `toEngine()` reads
 * them, and WHL MIX splits the mod wheel between its LFO side (zero fully right) and its XM side (zero fully left). The
 * patch setup values behind the display (the PWM LFO, aftertouch, bend range, contour depth) and the MIDI clock path
 * are not on the panel the app draws, so they are left out with their reasons.
 */
import type { RoutingLevel, RoutingWhen, SynthRouting } from '@/lib/app/synths/contract';
import { WHEEL } from '@/lib/app/synths/lib/patch';

/** The mod wheel's LFO side: all of it with WHL MIX fully left, none fully right. */
const WHEEL_LFO: RoutingLevel[] = [WHEEL, { id: 'control.whlMix', off: 10 }];
/** The mod wheel's XM side: none with WHL MIX fully left, all of it fully right. */
const WHEEL_XM: RoutingLevel[] = [WHEEL, 'control.whlMix'];
const MWHL_ON = (id: string): RoutingWhen => ({ id, in: ['f', 'h'] });
const AMP_GATE: RoutingWhen = { id: 'env2.trigger', eq: 'gate' };
const VCO_SPECS = (third: string): { label: string; value: string }[] => [
  { label: 'Footage', value: "LO, 32', 16', 8', 4', 2'" },
  {
    label: 'Waveforms',
    value: `Triangle, ${third}, sawtooth, square, wide pulse, narrow pulse`,
  },
];

export const routing: SynthRouting = {
  synth: 'se-02',
  out: 'out',
  blocks: [
    {
      id: 'midi',
      name: 'MIDI, USB and the keys',
      module: 'util',
      symbol: 'midi',
      meter: 'gate',
      description:
        'Notes, gates and the mod wheel (CC 1) over MIDI or USB, or from a K-25m keyboard: what plays the voice. Here the app’s keyboard plays it. Velocity is not received.',
    },
    {
      id: 'seq',
      name: 'Step sequencer',
      module: 'util',
      description:
        'Sixteen steps a pattern, each with its note, gate length, glide and a recorded knob move, sending notes and gates to the voice as the keys do.',
      specs: [
        { label: 'Steps', value: '16' },
        { label: 'Patterns', value: '128' },
        { label: 'Tempo', value: '40 to 300 BPM' },
      ],
    },
    {
      id: 'pitch',
      name: 'Pitch and glide',
      module: 'glide',
      symbol: 'pitch',
      controls: ['osc.tune', 'control.glide', 'control.glideType'],
      description:
        'The note to play, tuned by TUNE and slid into by GLIDE, sent to the oscillators and, with KEY TRACK, to the cutoff.',
    },
    {
      id: 'modwheel',
      name: 'Mod wheel mix',
      module: 'mod',
      passes: true,
      controls: ['control.whlMix', 'xmod.toMw'],
      description:
        'WHL MIX splits what the mod wheel adds between the LFO (left) and the cross-modulation XMOD TO MW picks (right).',
    },
    {
      id: 'osc1',
      name: 'OSC 1',
      module: 'osc',
      meter: 'osc1',
      controls: ['osc1.range', 'osc1.wave', 'xmod.o3Pw'],
      description:
        'An analogue VCO, the pitch OSC 2 and 3 are tuned against, and the master for SYNC. O3-PW1,2 moves its pulse width.',
      specs: VCO_SPECS('triangle + sawtooth'),
    },
    {
      id: 'osc2',
      name: 'OSC 2',
      module: 'osc',
      meter: 'osc2',
      controls: ['osc2.range', 'osc2.fine', 'osc2.wave', 'osc.sync', 'osc.env1', 'xmod.o3O2'],
      description:
        'An analogue VCO that can sync to OSC 1 and take ENV 1 and OSC 3 on its pitch. At LO it leaves the keyboard.',
      specs: VCO_SPECS('triangle + sawtooth'),
    },
    {
      id: 'osc3',
      name: 'OSC 3',
      module: 'osc',
      meter: 'osc3',
      controls: ['osc3.range', 'osc3.fine', 'osc3.wave', 'osc3.kybd'],
      description:
        'An analogue VCO, and the source of O3-O2 and O3-PW1,2. With KYBD off it holds one pitch.',
      specs: VCO_SPECS('reverse sawtooth'),
    },
    {
      id: 'noise',
      name: 'Noise',
      module: 'mixer',
      symbol: 'noise',
      description: 'White noise.',
      specs: [{ label: 'Colour', value: 'White' }],
    },
    {
      id: 'mixer',
      name: 'Mixer',
      module: 'mixer',
      passes: true,
      controls: ['mix.osc1', 'mix.osc2', 'mix.osc3', 'mix.noise', 'mix.feedback'],
      description:
        'The three oscillators, noise and the voice’s own output (FEEDBACK, taken before the delay) into the filter. The external input joins here with no level.',
    },
    {
      id: 'vcf',
      name: 'Filter',
      module: 'filter',
      controls: [
        'filter.cutoff',
        'filter.emphasis',
        'filter.kt13',
        'filter.kt23',
        'filter.contour',
        'filter.polarity',
        'xmod.o2Filter',
      ],
      description:
        'A 24 dB ladder low-pass with EMPHASIS (resonance), which self-oscillates. ENV 1, the keys, the LFO and OSC 2 move its cutoff.',
      specs: [
        { label: 'Slope', value: '24 dB per octave' },
        { label: 'Floor', value: 'About 50 Hz (SOS)' },
      ],
    },
    {
      id: 'env1',
      name: 'Filter envelope (ENV 1)',
      module: 'env',
      meter: 'env1',
      controls: ['env1.attack', 'env1.decay', 'env1.sustain', 'env.mtrig'],
      // No release knob: DECAY is the release with REL on 1,2, and the release is immediate otherwise.
      stages: {
        attack: 'env1.attack',
        decay: 'env1.decay',
        sustain: 'env1.sustain',
        release: { id: 'env1.decay', when: { id: 'env.rel', eq: '1_2' } },
      },
      description:
        'An attack, decay, sustain envelope for the cutoff and OSC 2’s pitch. DECAY is its release with REL on 1,2.',
      specs: [{ label: 'Times', value: '10 ms to 10 s' }],
    },
    {
      id: 'env2',
      name: 'Amp envelope (ENV 2)',
      module: 'env',
      meter: 'env2',
      controls: ['env2.attack', 'env2.decay', 'env2.sustain', 'env.rel', 'env2.trigger'],
      stages: {
        attack: 'env2.attack',
        decay: 'env2.decay',
        sustain: 'env2.sustain',
        release: { id: 'env2.decay', when: { id: 'env.rel', in: ['2', '1_2'] } },
      },
      description:
        'An attack, decay, sustain envelope for the loudness, fired by the keys or by the LFO. DECAY is its release with REL on 2 or 1,2.',
      specs: [{ label: 'Times', value: '10 ms to 10 s' }],
    },
    {
      id: 'vca',
      name: 'Amplifier',
      module: 'amp',
      description:
        'Sets the loudness from ENV 2. Its output feeds the delay, the output and FEEDBACK.',
    },
    {
      id: 'lfo',
      name: 'LFO',
      module: 'lfo',
      meter: 'lfo',
      controls: [
        'lfo.rate',
        'lfo.wave',
        'lfo.osc',
        'lfo.filter',
        'lfo.mwhlOsc',
        'lfo.mwhlFil',
        'lfo.mode',
      ],
      description:
        'A low-frequency oscillator to the pitch (OSC) and the cutoff (FILTER), which can also fire the amp envelope. MODE runs it once per note, restarts it on each key or leaves it free.',
      specs: [
        {
          label: 'Waves',
          value: 'Sample & hold, sine, triangle, sawtooth, reverse sawtooth, three squares, random',
        },
      ],
    },
    {
      id: 'delay',
      name: 'Delay',
      module: 'fx',
      symbol: 'fx',
      controls: ['delay.time', 'delay.regen', 'delay.amount'],
      description:
        'A digital delay after the amplifier. AMOUNT at DRY leaves the analogue sound alone.',
      specs: [{ label: 'Time', value: 'About 20 ms to 1 s' }],
    },
    {
      id: 'out',
      name: 'Output',
      module: 'out',
      controls: ['out.volume'],
      description:
        'The rear VOLUME, OUTPUT and PHONES: the mono voice on both sides of a stereo jack.',
    },
  ],
  edges: [
    { id: 'c01', from: 'midi', to: 'pitch', signal: 'cv', label: 'notes' },
    { id: 'c03', from: 'seq', to: 'pitch', signal: 'cv', label: 'notes' },
    { id: 'c05', from: 'pitch', to: 'osc1', signal: 'cv', label: 'pitch' },
    {
      id: 'c06',
      from: 'pitch',
      to: 'osc2',
      signal: 'cv',
      label: 'pitch',
      when: { id: 'osc2.range', in: ['32', '16', '8', '4', '2'] },
    },
    {
      id: 'c07',
      from: 'pitch',
      to: 'osc3',
      signal: 'cv',
      label: 'pitch',
      when: { id: 'osc3.kybd', eq: true },
    },
    {
      id: 'c08',
      from: 'pitch',
      to: 'vcf',
      signal: 'cv',
      label: 'key track',
      when: {
        any: [
          { id: 'filter.kt13', eq: true },
          { id: 'filter.kt23', eq: true },
        ],
      },
    },
    { id: 'c09', from: 'midi', to: 'env1', signal: 'gate' },
    { id: 'c10', from: 'midi', to: 'env2', signal: 'gate', when: AMP_GATE },
    { id: 'c13', from: 'seq', to: 'env1', signal: 'gate' },
    { id: 'c14', from: 'seq', to: 'env2', signal: 'gate', when: AMP_GATE },
    {
      id: 'c15',
      from: 'lfo',
      to: 'env2',
      signal: 'gate',
      label: 'trigger',
      when: { id: 'env2.trigger', eq: 'lfo' },
    },
    {
      id: 'c16',
      from: 'midi',
      to: 'lfo',
      signal: 'gate',
      label: 'reset',
      when: { id: 'lfo.mode', in: ['1x', 'key'] },
    },
    {
      id: 'c17',
      from: 'osc1',
      to: 'osc2',
      signal: 'audio',
      label: 'sync',
      when: { id: 'osc.sync', eq: true },
    },
    {
      id: 'c18',
      from: 'env1',
      to: 'osc2',
      signal: 'cv',
      label: 'pitch',
      levels: [{ id: 'osc.env1', off: 0 }],
    },
    {
      id: 'c19',
      from: 'osc3',
      to: 'osc2',
      signal: 'audio',
      label: 'pitch (FM)',
      levels: [{ id: 'xmod.o3O2', pow: 2 }],
    },
    {
      id: 'c20',
      from: 'osc3',
      to: 'osc1',
      signal: 'audio',
      label: 'pulse width',
      levels: ['xmod.o3Pw'],
    },
    {
      id: 'c21',
      from: 'osc3',
      to: 'osc2',
      signal: 'audio',
      label: 'pulse width',
      levels: ['xmod.o3Pw'],
    },
    {
      id: 'c25',
      from: 'lfo',
      to: 'osc1',
      signal: 'cv',
      label: 'pitch',
      levels: [{ id: 'lfo.osc', pow: 2 }],
    },
    {
      id: 'c26',
      from: 'lfo',
      to: 'osc2',
      signal: 'cv',
      label: 'pitch',
      levels: [{ id: 'lfo.osc', pow: 2 }],
    },
    {
      id: 'c27',
      from: 'lfo',
      to: 'osc3',
      signal: 'cv',
      label: 'pitch',
      levels: [{ id: 'lfo.osc', pow: 2 }],
    },
    { id: 'c28', from: 'osc1', to: 'mixer', signal: 'audio', levels: ['mix.osc1'] },
    { id: 'c29', from: 'osc2', to: 'mixer', signal: 'audio', levels: ['mix.osc2'] },
    { id: 'c30', from: 'osc3', to: 'mixer', signal: 'audio', levels: ['mix.osc3'] },
    { id: 'c31', from: 'noise', to: 'mixer', signal: 'audio', levels: ['mix.noise'] },
    {
      id: 'c32',
      from: 'vca',
      to: 'mixer',
      signal: 'audio',
      label: 'feedback',
      levels: ['mix.feedback'],
    },
    { id: 'c33', from: 'mixer', to: 'vcf', signal: 'audio' },
    {
      id: 'c34',
      from: 'env1',
      to: 'vcf',
      signal: 'cv',
      label: 'cutoff',
      levels: ['filter.contour'],
    },
    {
      id: 'c36',
      from: 'osc2',
      to: 'vcf',
      signal: 'audio',
      label: 'cutoff (FM)',
      levels: [{ id: 'xmod.o2Filter', pow: 2 }],
    },
    {
      id: 'c37',
      from: 'lfo',
      to: 'vcf',
      signal: 'cv',
      label: 'cutoff',
      levels: [{ id: 'lfo.filter', pow: 2 }],
    },
    { id: 'c39', from: 'midi', to: 'modwheel', signal: 'cv', label: 'mod wheel', levels: [WHEEL] },
    {
      id: 'c41',
      from: 'modwheel',
      to: 'osc1',
      signal: 'cv',
      label: 'LFO to pitch',
      when: MWHL_ON('lfo.mwhlOsc'),
      levels: WHEEL_LFO,
    },
    {
      id: 'c42',
      from: 'modwheel',
      to: 'vcf',
      signal: 'cv',
      label: 'LFO to cutoff',
      when: MWHL_ON('lfo.mwhlFil'),
      levels: WHEEL_LFO,
    },
    {
      id: 'c43',
      from: 'modwheel',
      to: 'vcf',
      signal: 'cv',
      label: 'OSC 2 to cutoff',
      when: { id: 'xmod.toMw', eq: 'a' },
      levels: WHEEL_XM,
    },
    {
      id: 'c44',
      from: 'modwheel',
      to: 'osc2',
      signal: 'cv',
      label: 'OSC 3 to pitch',
      when: { id: 'xmod.toMw', eq: 'b' },
      levels: WHEEL_XM,
    },
    {
      id: 'c45',
      from: 'modwheel',
      to: 'osc1',
      signal: 'cv',
      label: 'OSC 3 to pulse width',
      when: { id: 'xmod.toMw', eq: 'c' },
      levels: WHEEL_XM,
    },
    { id: 'c46', from: 'vcf', to: 'vca', signal: 'audio' },
    { id: 'c47', from: 'env2', to: 'vca', signal: 'cv', label: 'loudness' },
    { id: 'c48', from: 'vca', to: 'delay', signal: 'audio' },
    { id: 'c49', from: 'vca', to: 'out', signal: 'audio', label: 'dry', levels: ['out.volume'] },
    {
      id: 'c50',
      from: 'delay',
      to: 'out',
      signal: 'audio',
      label: 'echoes',
      levels: ['delay.amount', 'out.volume'],
    },
  ],
  jacks: {
    'j.trigOut': 'seq',
    'j.trigIn': 'seq',
    'j.cvIn': 'midi',
    'j.gateIn': 'midi',
    'j.vcfCv': 'vcf',
    'j.extIn': 'mixer',
    'j.output': 'out',
    'j.phones': 'out',
  },
  audioJacks: ['j.extIn', 'j.output', 'j.phones'],
  omitted: {
    cvin: 'The rear CV and GATE inputs are drawn with the keys block: the app’s keyboard plays the pitch and gate, and a cable in either does nothing here.',
    pwm_lfo:
      'The PWM LFO (firmware 1.10) is set in patch setup behind the display, not on the panel, and is not drawn.',
    c02: 'The rear CV input is not modelled: the app’s keyboard plays the pitch.',
    c04: 'Pitch bend and its range are set in patch setup, not on the panel, and are not drawn.',
    c11: 'The rear GATE input is not modelled: the app’s keyboard plays the gate.',
    c12: 'The rear GATE input is not modelled: the app’s keyboard plays the gate.',
    c22: 'The PWM LFO is set in patch setup, not on the panel.',
    c23: 'The PWM LFO is set in patch setup, not on the panel.',
    c24: 'The PWM LFO is set in patch setup, not on the panel.',
    c35: 'Velocity to the contour is speculative: the MIDI chart says velocity is not received.',
    c38: 'Aftertouch depth is set in patch setup, not on the panel; the app’s keyboard has no pressure.',
    c40: 'Aftertouch depth is set in patch setup, not on the panel; the app’s keyboard has no pressure.',
    c51: 'MIDI clock sync of the LFO is not modelled: it runs free.',
    c52: 'MIDI clock sync of the delay is not modelled: it runs free.',
    c53: 'MIDI clock is not drawn: the app’s transport clocks the sequencer.',
    c54: 'Key trigger is a pattern setting behind the display, not on the panel.',
  },
};
