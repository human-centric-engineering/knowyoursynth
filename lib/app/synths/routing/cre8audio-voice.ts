/**
 * The signal routing of the Cre8audio East Beast and West Pest. Their specs (`.context/app/synth-data/east-beast/`,
 * `west-pest/`) give both the same oscillator, LFO, controller, clock, sequencer and multi-tool, with the same ids and
 * the same connection numbers for them (c01, c02 and c08 to c13). Between those sit the East Beast's filter, envelope
 * and VCA, or the West Pest's wavefolder and dynamics controller. Block and edge ids are the specs'; controls and jacks
 * are the definitions' (`defs/cre8audio-kit.ts`).
 */
import type { RoutingBlock, RoutingEdge, SynthRouting } from '@/lib/app/synths/contract';
import type { Variant } from '@/lib/app/synths/defs/cre8audio-kit';
import { WHEEL } from '@/lib/app/synths/lib/patch';

export function cre8audioRouting(variant: Variant): SynthRouting {
  const east = variant === 'east-beast';

  const voiceBlocks: RoutingBlock[] = east
    ? [
        {
          id: 'vcf',
          name: 'PGH filter',
          module: 'filter',
          passes: true,
          controls: ['vcf.mode', 'vcf.cutoff', 'vcf.resonance', 'vcf.mod'],
          description:
            'Pittsburgh Modular’s state-variable filter: low, band or high pass, or two together. Its resonance rings but never sings by itself.',
          specs: [{ label: 'Slope', value: '12 dB per octave' }],
        },
        {
          id: 'env',
          name: 'Envelope',
          module: 'env',
          meter: 'env1',
          controls: ['env.attack', 'env.decay', 'env.sustain', 'env.release', 'ctrl.retrigger'],
          stages: {
            attack: 'env.attack',
            decay: 'env.decay',
            sustain: 'env.sustain',
            release: 'env.release',
          },
          description: 'One envelope, for the VCA and the filter.',
          specs: [{ label: 'Output', value: '0 to 10 V' }],
        },
        {
          id: 'vca',
          name: 'VCA and output',
          module: 'out',
          passes: true,
          controls: ['vca.volume'],
          description:
            'A linear amplifier, opened by the envelope, then volume and the output jack.',
        },
      ]
    : [
        {
          id: 'fold',
          name: 'Waveform contour',
          module: 'osc',
          symbol: 'util',
          passes: true,
          controls: ['fold.amount', 'fold.mod'],
          description:
            'A wavefolder. It folds the wave’s peaks back on themselves, which adds harmonics.',
          specs: [{ label: 'Folds', value: 'Up to 6' }],
        },
        {
          id: 'dyn',
          name: 'Dynamics controller',
          module: 'out',
          symbol: 'amp',
          passes: true,
          meter: 'env1',
          controls: [
            'dyn.sustain',
            'dyn.release',
            'dyn.release_mod',
            'dyn.resonance',
            'dyn.volume',
            'ctrl.retrigger',
          ],
          stages: {
            decay: 'dyn.release',
            sustain: 'dyn.sustain',
            release: 'dyn.release',
          },
          description:
            'A low-pass gate: filter and amplifier in one. Struck by the gate, it falls by release, darker as it gets quieter, and holds at sustain while the gate is high. volume follows it.',
        },
      ];

  const blocks: RoutingBlock[] = [
    {
      id: 'ctrl',
      name: 'Keys and MIDI',
      module: 'mode',
      symbol: 'midi',
      meter: 'gate',
      controls: ['osc.glide', 'ctrl.hold', 'ctrl.bend_range'],
      description:
        'The buttons and MIDI, turned into a pitch and a gate. Here the app’s keys, or your controller, are the notes.',
      specs: [
        { label: 'Buttons', value: '13, over 9 octaves' },
        { label: 'Gate', value: '5 V' },
      ],
    },
    {
      id: 'clk',
      name: 'Clock',
      module: 'mode',
      symbol: 'lfo',
      controls: ['clk.tempo'],
      description:
        'The tapped tempo, MIDI or an outside clock. Here it is the app’s tempo, four clocks a beat.',
    },
    {
      id: 'seq',
      name: 'Sequencer and arpeggiator',
      module: 'mode',
      symbol: 'util',
      passes: true,
      controls: ['seq.mode', 'seq.octaves', 'seq.gate_length', 'seq.random'],
      description:
        'Up to 32 steps, entered in turn or held as an arpeggio. Here the app’s sequencer stands for the first, and this is the arpeggiator.',
      specs: [{ label: 'Steps', value: '32' }],
    },
    {
      id: 'osc',
      name: 'Oscillator',
      module: 'osc',
      meter: 'osc2',
      controls: ['osc.wave', 'osc.fine', 'osc.fm', ...(east ? ['osc.width'] : [])],
      description: `One saw-core oscillator, shaped into a sine, triangle, saw${east ? ' or pulse' : ''}, two together, or a pitched noise.`,
      specs: [
        { label: 'FM', value: 'Linear' },
        ...(east ? [{ label: 'Pulse width', value: '50 to 1 %' }] : []),
      ],
    },
    ...voiceBlocks,
    {
      id: 'lfo',
      name: 'LFO',
      module: 'lfo',
      meter: 'lfo',
      controls: ['lfo.rate', 'lfo.range'],
      description: `A triangle${east ? '' : ', with a square at its own jack'}. It is wired to the oscillator’s fm${east ? '' : ', the folding and the release'}.`,
      specs: [
        { label: 'High', value: '2 to 500 Hz' },
        { label: 'Low', value: '41 s to 5 Hz' },
      ],
    },
    {
      id: 'mt',
      name: 'Multi-tool',
      module: 'patch',
      symbol: 'mod',
      controls: ['mt.mode', 'mt.quantise', 'mt.lfo_rate', 'mt.random_rate', 'mt.decay'],
      description:
        'A spare source at the multi jack: the mod wheel, a clocked LFO, a clocked random voltage or a decay. It is wired to nothing inside.',
      specs: [{ label: 'Output', value: '0 to 5 V' }],
    },
  ];

  const voiceEdges: RoutingEdge[] = east
    ? [
        {
          id: 'c02',
          from: 'lfo',
          to: 'osc',
          signal: 'cv',
          label: 'linear FM',
          levels: [{ id: 'osc.fm', pow: 2 }],
          breaks: 'j.fm',
        },
        { id: 'c03', from: 'osc', to: 'vcf', signal: 'audio', breaks: 'j.filter_in' },
        { id: 'c04', from: 'ctrl', to: 'env', signal: 'gate', breaks: 'j.env_in' },
        {
          id: 'c05',
          from: 'env',
          to: 'vcf',
          signal: 'cv',
          label: 'cutoff',
          levels: ['vcf.mod'],
          breaks: 'j.filter_mod',
        },
        {
          id: 'c06',
          from: 'env',
          to: 'vca',
          signal: 'cv',
          label: 'loudness',
          breaks: 'j.vca_mod',
        },
        { id: 'c07', from: 'vcf', to: 'vca', signal: 'audio', breaks: 'j.vca_in' },
      ]
    : [
        {
          id: 'c02',
          from: 'lfo',
          to: 'osc',
          signal: 'cv',
          label: 'linear FM',
          levels: [{ id: 'osc.fm', pow: 2 }],
          breaks: 'j.fm',
        },
        { id: 'c03', from: 'osc', to: 'fold', signal: 'audio', breaks: 'j.fold_in' },
        {
          id: 'c04',
          from: 'lfo',
          to: 'fold',
          signal: 'cv',
          label: 'folding',
          levels: ['fold.mod'],
          breaks: 'j.fold_mod',
        },
        { id: 'c05', from: 'fold', to: 'dyn', signal: 'audio', breaks: 'j.dyn_in' },
        { id: 'c06', from: 'ctrl', to: 'dyn', signal: 'gate', breaks: 'j.dyn_gate' },
        {
          id: 'c07',
          from: 'lfo',
          to: 'dyn',
          signal: 'cv',
          label: 'release',
          levels: ['dyn.release_mod'],
          breaks: 'j.dyn_mod',
        },
      ];
  const arp = { id: 'seq.mode', eq: 'arp' };
  const edges: RoutingEdge[] = [
    { id: 'c01', from: 'ctrl', to: 'osc', signal: 'cv', label: 'pitch' },
    ...voiceEdges,
    { id: 'c08', from: 'ctrl', to: 'seq', signal: 'gate', label: 'held keys', when: arp },
    { id: 'c09', from: 'seq', to: 'ctrl', signal: 'gate', label: 'notes', when: arp },
    { id: 'c11', from: 'clk', to: 'seq', signal: 'gate', label: 'clock', when: arp },
    { id: 'c12', from: 'clk', to: 'mt', signal: 'gate', label: 'clock' },
    {
      id: 'c13',
      from: 'ctrl',
      to: 'mt',
      signal: 'cv',
      label: 'mod wheel',
      levels: [WHEEL],
      when: { id: 'mt.mode', eq: 'quantized' },
    },
  ];

  return {
    synth: variant,
    out: east ? 'vca' : 'dyn',
    blocks,
    edges,
    jacks: {
      'j.pitch': 'osc',
      'j.fm': 'osc',
      'j.osc_out': 'osc',
      'j.midi_in': 'ctrl',
      'j.midi_out': 'ctrl',
      'j.midi_pitch': 'ctrl',
      'j.midi_gate': 'ctrl',
      'j.clock_in': 'clk',
      'j.clock_out': 'clk',
      'j.multi': 'mt',
      ...(east
        ? {
            'j.width_mod': 'osc',
            'j.filter_mod': 'vcf',
            'j.filter_in': 'vcf',
            'j.filter_out': 'vcf',
            'j.env_in': 'env',
            'j.env_out': 'env',
            'j.vca_in': 'vca',
            'j.vca_mod': 'vca',
            'j.output': 'vca',
            'j.lfo_out': 'lfo',
          }
        : {
            'j.sync': 'osc',
            'j.fold_in': 'fold',
            'j.fold_mod': 'fold',
            'j.fold_out': 'fold',
            'j.dyn_in': 'dyn',
            'j.dyn_mod': 'dyn',
            'j.dyn_gate': 'dyn',
            'j.output': 'dyn',
            'j.lfo_sqr': 'lfo',
            'j.lfo_tri': 'lfo',
          }),
    },
    omitted: {
      c10: 'MIDI clock into the clock: the app’s tempo stands for every clock source.',
    },
  };
}
