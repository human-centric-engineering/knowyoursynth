/**
 * The signal routing the Moog Mother-32 and the Behringer CRAVE share. Their specs
 * (`.context/app/synth-data/mother-32/`, `crave/`) give both the same sixteen modules with the same ids and the same
 * connections, numbered differently, with the CRAVE's arpeggiator between MIDI and the sequencer. Each synth's routing
 * (`routing/mother-32.ts`, `routing/crave.ts`) calls `motherRouting()` with its own variant; block and edge ids are the
 * spec's, and controls and jacks are the definitions' (`defs/mother-32-kit.ts`).
 *
 * The sound path: the oscillator and the noise (or EXT AUDIO) into MIX, the ladder filter, the VCA and the output. The
 * envelope and the LFO reach the oscillator by the VCO MOD section and the cutoff by VCF MOD. The VC mixer and the
 * multiple are wired to nothing inside: they work only by cable.
 */
import type { RoutingBlock, RoutingEdge, SynthRouting } from '@/lib/app/synths/contract';
import type { Variant } from '@/lib/app/synths/defs/mother-32-kit';

/** The CRAVE's id for each of the Mother-32's connections the two share. */
const CRAVE_ID: Record<string, string> = {
  c03: 'c06',
  c04: 'c07',
  c05: 'c08',
  c06: 'c09',
  c07: 'c10',
  c08: 'c11',
  c09: 'c12',
  c10: 'c13',
  c11: 'c14',
  c12: 'c15',
  c13: 'c16',
  c14: 'c17',
  c15: 'c18',
  c16: 'c19',
  c17: 'c20',
  c18: 'c21',
  c19: 'c22',
  c20: 'c23',
  c21: 'c24',
};

export function motherRouting(variant: Variant): SynthRouting {
  const crave = variant === 'crave';
  const vco = crave ? 'OSC' : 'VCO';
  const c = (id: string): string => (crave ? CRAVE_ID[id] : id);
  const arpOn = { id: 'arp.on', in: ['on', 'latch'] };

  const blocks: RoutingBlock[] = [
    {
      id: 'midi',
      name: crave ? 'MIDI / USB' : 'MIDI in',
      module: 'mode',
      symbol: 'midi',
      description:
        'Notes, pitch bend, velocity and clock from outside. Here the app’s keys, or your controller, are the notes.',
      specs: [{ label: 'Pitch bend', value: '±12 semitones as shipped' }],
    },
    ...(crave
      ? [
          {
            id: 'arp',
            name: 'Arpeggiator',
            module: 'mode' as const,
            symbol: 'util' as const,
            passes: true,
            controls: ['arp.on'],
            description:
              'Plays the held keys one at a time at the tempo, while they are held or latched.',
            specs: [{ label: 'Orders', value: '8 (upwards here)' }],
          },
        ]
      : []),
    {
      id: 'clock',
      name: 'Tempo',
      module: 'mode',
      symbol: 'lfo',
      controls: ['seq.tempo'],
      description: `The clock of the sequencer${crave ? ' and the arpeggiator' : ''}. Here it is the app’s tempo.`,
      specs: [{ label: 'Range', value: '20 to 300 BPM' }],
    },
    {
      id: 'seq',
      name: 'Keyboard and sequencer',
      module: 'mode',
      symbol: 'midi',
      meter: 'gate',
      description:
        'Thirteen keys and a 32-step sequencer, giving the pitch and gate the patch plays from. An accent lifts the cutoff and the amplifier by a fixed amount.',
      specs: [
        { label: 'Steps', value: '32' },
        { label: 'Patterns', value: '64' },
      ],
    },
    {
      id: 'glide',
      name: 'Glide',
      module: 'glide',
      symbol: 'util',
      passes: true,
      controls: ['glide.time'],
      description: 'Slides each note into the next, before the oscillator and the KB output.',
      ...(crave ? { specs: [{ label: 'Time', value: '0 to 2 s' }] } : {}),
    },
    {
      id: 'vco',
      name: crave ? 'Oscillator' : 'VCO',
      module: 'osc',
      meter: 'osc1',
      controls: ['vco.freq', 'vco.wave', 'vco.pw'],
      description: crave
        ? 'A 3340 oscillator with a reverse saw and a pulse, both always at their own jacks. SHAPE picks the one MIX hears.'
        : 'A Moog oscillator with a sawtooth and a pulse, both always at their own jacks. VCO WAVE picks the one MIX hears.',
      specs: [
        { label: 'Tuning', value: 'About ±1 octave' },
        { label: 'Pulse width', value: crave ? '5 to 95 %' : '2 to 98 %' },
      ],
    },
    {
      id: 'vcomod',
      name: `${vco} modulation`,
      module: 'osc',
      symbol: 'util',
      passes: true,
      controls: ['vcomod.source', 'vcomod.amount', 'vcomod.dest'],
      description: `Picks the envelope (or the ${vco} MOD input in its place) or the LFO, scales it, and sends it to the pitch or the pulse width.`,
    },
    {
      id: 'noise',
      name: 'Noise',
      module: 'mixer',
      symbol: 'noise',
      description: 'White noise, wired to the right-hand side of MIX.',
      specs: [{ label: 'Colour', value: 'White' }],
    },
    {
      id: 'mix',
      name: 'Mix',
      module: 'mixer',
      passes: true,
      controls: ['mix.mix'],
      description:
        'A crossfade, by knob and by voltage, from the oscillator to the noise, or to EXT AUDIO in its place.',
    },
    {
      id: 'vcf',
      name: 'Filter',
      module: 'filter',
      passes: true,
      makes: { id: 'vcf.resonance', from: 8 },
      controls: [
        'vcf.mode',
        'vcf.cutoff',
        'vcf.resonance',
        'vcf.mod_source',
        'vcf.mod_amount',
        'vcf.mod_polarity',
      ],
      description:
        'A ladder filter. In low pass its resonance sings by itself from about 3 o’clock; in high pass it has none of its own.',
      specs: [
        { label: 'Slope', value: '24 dB per octave' },
        { label: 'Cutoff', value: '20 Hz to 20 kHz' },
      ],
    },
    {
      id: 'eg',
      name: 'Envelope',
      module: 'env',
      meter: 'env1',
      controls: ['eg.attack', 'eg.decay', ...(crave ? ['eg.sustain_level'] : []), 'eg.sustain'],
      stages: {
        attack: 'eg.attack',
        decay: 'eg.decay',
        sustain: crave ? 'eg.sustain_level' : 'eg.sustain',
        release: 'eg.decay',
      },
      description:
        'One envelope for the amplifier, the filter and the oscillator. DECAY is also its release; SUSTAIN OFF skips the hold.',
      specs: crave
        ? [
            { label: 'Attack', value: '2 ms to 3 s' },
            { label: 'Decay', value: '2 ms to 5 s' },
            { label: 'Output', value: '0 to +8 V' },
          ]
        : [
            { label: 'Attack', value: '1.25 ms to 3 s' },
            { label: 'Decay', value: '1.25 ms to 7 s' },
            { label: 'Output', value: '0 to +7.5 V' },
          ],
    },
    {
      id: 'vca',
      name: 'Amplifier',
      module: 'amp',
      passes: true,
      controls: ['vca.mode'],
      description: 'Opened by the envelope, or held open with VCA MODE ON; VCA CV adds to either.',
    },
    {
      id: 'lfo',
      name: 'LFO',
      module: 'lfo',
      meter: 'lfo',
      controls: ['lfo.rate', 'lfo.wave'],
      description:
        'A triangle and a square, both always at their own jacks. The switch picks the one the two MOD SOURCE switches carry.',
      specs: [{ label: 'Rate', value: '0.1 to 350 Hz' }],
    },
    {
      id: 'vcmix',
      name: 'VC mixer',
      module: 'patch',
      controls: ['vcmix.mix'],
      description:
        'A spare mixer, wired to nothing inside: it fades from MIX 1 (0 V until patched) to MIX 2 (+5 V until patched), by knob and by voltage.',
    },
    {
      id: 'mult',
      name: 'Multiple',
      module: 'patch',
      passes: true,
      description: 'Copies one signal to two outputs.',
    },
    ...(crave
      ? []
      : [
          {
            id: 'assign',
            name: 'Assignable output',
            module: 'patch' as const,
            passes: true,
            description:
              'One of sixteen sources, chosen in the setup pages: as shipped, and here, the clock.',
          },
        ]),
    {
      id: 'out',
      name: 'Output',
      module: 'out',
      passes: true,
      controls: ['vca.volume'],
      description: crave
        ? 'VOLUME, to the VCA/LINE and PHONES jacks.'
        : 'VOLUME, to the VCA jack and the output at the back.',
    },
  ];

  const edges: RoutingEdge[] = [
    ...(crave
      ? [
          {
            id: 'c01',
            from: 'midi',
            to: 'seq',
            signal: 'cv' as const,
            label: 'notes',
            when: { id: 'arp.on', eq: 'off' },
          },
          {
            id: 'c02',
            from: 'midi',
            to: 'arp',
            signal: 'cv' as const,
            label: 'notes',
            when: arpOn,
          },
          { id: 'c03', from: 'arp', to: 'seq', signal: 'cv' as const, label: 'notes', when: arpOn },
          {
            id: 'c04',
            from: 'clock',
            to: 'arp',
            signal: 'gate' as const,
            label: 'clock',
            when: arpOn,
          },
        ]
      : [
          { id: 'c01', from: 'midi', to: 'seq', signal: 'cv' as const, label: 'notes' },
          { id: 'c02', from: 'midi', to: 'clock', signal: 'gate' as const, label: 'clock' },
          { id: 'c22', from: 'clock', to: 'assign', signal: 'gate' as const, label: 'clock' },
        ]),
    { id: c('c03'), from: 'clock', to: 'seq', signal: 'gate', label: 'clock' },
    { id: c('c04'), from: 'seq', to: 'glide', signal: 'cv', label: 'pitch' },
    { id: c('c05'), from: 'midi', to: 'glide', signal: 'cv', label: 'pitch bend' },
    { id: c('c06'), from: 'glide', to: 'vco', signal: 'cv', label: 'pitch' },
    { id: c('c07'), from: 'seq', to: 'eg', signal: 'gate', breaks: 'j.gate_in' },
    {
      id: c('c08'),
      from: 'eg',
      to: 'vcomod',
      signal: 'cv',
      when: { id: 'vcomod.source', eq: 'eg' },
      breaks: 'j.vco_mod',
    },
    {
      id: c('c09'),
      from: 'lfo',
      to: 'vcomod',
      signal: 'cv',
      when: { id: 'vcomod.source', eq: 'lfo' },
    },
    {
      id: c('c10'),
      from: 'vcomod',
      to: 'vco',
      signal: 'cv',
      label: 'pulse width',
      when: { id: 'vcomod.dest', eq: 'pw' },
      levels: ['vcomod.amount'],
    },
    {
      id: c('c11'),
      from: 'vcomod',
      to: 'vco',
      signal: 'cv',
      label: 'pitch',
      when: { id: 'vcomod.dest', eq: 'freq' },
      levels: [{ id: 'vcomod.amount', pow: 2 }],
    },
    {
      id: c('c12'),
      from: 'vco',
      to: 'mix',
      signal: 'audio',
      levels: [{ id: 'mix.mix', off: 5 }],
      raisedBy: 'j.mix_cv',
    },
    {
      id: c('c13'),
      from: 'noise',
      to: 'mix',
      signal: 'audio',
      levels: [{ id: 'mix.mix', off: -5 }],
      raisedBy: 'j.mix_cv',
      breaks: 'j.ext_audio',
    },
    { id: c('c14'), from: 'mix', to: 'vcf', signal: 'audio' },
    {
      id: c('c15'),
      from: 'eg',
      to: 'vcf',
      signal: 'cv',
      label: 'cutoff',
      when: { id: 'vcf.mod_source', eq: 'eg' },
      levels: ['vcf.mod_amount'],
    },
    {
      id: c('c16'),
      from: 'lfo',
      to: 'vcf',
      signal: 'cv',
      label: 'cutoff',
      when: { id: 'vcf.mod_source', eq: 'lfo' },
      levels: ['vcf.mod_amount'],
    },
    { id: c('c17'), from: 'seq', to: 'vcf', signal: 'cv', label: 'accent' },
    { id: c('c18'), from: 'seq', to: 'vca', signal: 'cv', label: 'accent' },
    { id: c('c19'), from: 'vcf', to: 'vca', signal: 'audio' },
    {
      id: c('c20'),
      from: 'eg',
      to: 'vca',
      signal: 'cv',
      label: 'loudness',
      when: { id: 'vca.mode', eq: 'eg' },
    },
    { id: c('c21'), from: 'vca', to: 'out', signal: 'audio', levels: ['vca.volume'] },
  ];

  const jacks: Record<string, string> = {
    'j.ext_audio': 'mix',
    'j.mix_cv': 'mix',
    'j.vca_cv': 'vca',
    'j.vca_out': 'out',
    'j.noise_out': 'noise',
    'j.vcf_cutoff': 'vcf',
    'j.vcf_res': 'vcf',
    'j.vcf_out': 'vcf',
    'j.vco_1voct': 'vco',
    'j.vco_linfm': 'vco',
    'j.saw_out': 'vco',
    'j.pulse_out': 'vco',
    'j.vco_mod': 'vcomod',
    'j.lfo_rate': 'lfo',
    'j.lfo_tri': 'lfo',
    'j.lfo_sq': 'lfo',
    'j.mix1': 'vcmix',
    'j.mix2': 'vcmix',
    'j.vcmix_ctrl': 'vcmix',
    'j.vcmix_out': 'vcmix',
    'j.mult_in': 'mult',
    'j.mult1': 'mult',
    'j.mult2': 'mult',
    'j.assign': crave ? 'seq' : 'assign',
    'j.gate_in': 'eg',
    'j.eg_out': 'eg',
    'j.kb_out': 'glide',
    'j.gate_out': 'seq',
    'j.tempo': 'clock',
    'j.run_stop': 'seq',
    'j.reset': 'seq',
    'j.hold': 'seq',
    'j.midi_in': 'midi',
    ...(crave ? { 'j.midi_out': 'midi', 'j.phones': 'out' } : {}),
  };

  const ASSIGN = 'The ASSIGN output’s other sources: the app gives it no setting to choose them.';
  const NO_ASSIGN = 'The ASSIGN output is not modelled: its source is chosen in SynthTool.';
  const omitted: Record<string, string> = crave
    ? {
        assign: NO_ASSIGN,
        c05: 'MIDI clock into the tempo: the clock source is chosen in SynthTool, and the app’s tempo stands for it.',
        c25: NO_ASSIGN,
        c26: NO_ASSIGN,
        c27: NO_ASSIGN,
        c28: NO_ASSIGN,
        c29: NO_ASSIGN,
      }
    : { c23: ASSIGN, c24: ASSIGN, c25: ASSIGN, c26: ASSIGN };

  return { synth: variant, out: 'out', blocks, edges, jacks, omitted };
}
