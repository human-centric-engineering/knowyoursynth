/**
 * Matriarch signal routing, projected from its spec (`.context/app/synth-data/matriarch/matriarch.synth.json`, 0.12.0):
 * block and edge ids are the spec's module and connection ids; switches, levels and jacks are the definition's
 * (`defs/matriarch.ts`).
 *
 * Where the definition says more than the spec, it decides: the modulation's routes are its AMOUNT knobs times the mod
 * wheel, PITCH AMT squared, and ENVELOPE AMT is curved, as `toEngine()` has them. FILTER MODE switches which wires join
 * the mixer, the two filters and the two VCAs, as `normals` does. The small modules that only choose a source are drawn
 * into what they feed: PITCH IN's chain into the oscillators, CUTOFF IN's into the filters and ENVELOPE AMT into the
 * filter envelope's wires. The paraphonic gates (`c02` and its like) and the pitch bend run beside the pitch from the
 * same block, so one wire stands for the three.
 *
 * The keys, the wheels, GLIDE, the arpeggiator and VOICE MODE are one block, as on the Grandmother, except the
 * arpeggiator, which the spec files as a module of its own.
 */
import type { RoutingEdge, RoutingLevel, SynthRouting } from '@/lib/app/synths/contract';
import { WHEEL } from '@/lib/app/synths/lib/patch';

const PITCH_MOD: RoutingLevel[] = [{ id: 'lfo.pitch', pow: 2 }, WHEEL];
const PW_MOD: RoutingLevel[] = ['lfo.pw', WHEEL];
const OCTAVES = { label: 'Octaves', value: "16', 8', 4', 2'" };
const WAVES = { label: 'Waveforms', value: 'Triangle, saw, square, narrow pulse' };
const TIMES = { label: 'Times', value: '2 ms to 10 s' };
const OSCS = [1, 2, 3, 4] as const;
/** The spec numbers each oscillator's wires in runs of its own. */
const IDS = {
  1: { pitch: 'c01', mix: 'c05', mod: 'c06', pw: 'c07', sync: '' },
  2: { pitch: 'c08', mix: 'c12', mod: 'c13', pw: 'c14', sync: 'c15' },
  3: { pitch: 'c16', mix: 'c20', mod: 'c21', pw: 'c22', sync: 'c23' },
  4: { pitch: 'c24', mix: 'c28', mod: 'c29', pw: 'c30', sync: 'c31' },
} as const;

const oscEdges = (n: 1 | 2 | 3 | 4): RoutingEdge[] => {
  const id = IDS[n],
    osc = `osc${n}`;
  return [
    { id: id.pitch, from: 'kbd', to: osc, signal: 'cv', label: 'pitch' },
    {
      id: id.mix,
      from: osc,
      to: 'mixer',
      signal: 'audio',
      levels: [`mix.${osc}`],
      breaks: `j.mix${n}`,
    },
    {
      id: id.mod,
      from: 'modosc',
      to: osc,
      signal: 'cv',
      label: 'pitch',
      when: { id: 'lfo.assign', in: ['all', n % 2 ? '13' : '24'] },
      levels: PITCH_MOD,
    },
    { id: id.pw, from: 'modosc', to: osc, signal: 'cv', label: 'pulse width', levels: PW_MOD },
    ...(n === 1
      ? []
      : [
          {
            id: id.sync,
            from: `osc${n - 1}`,
            to: osc,
            signal: 'audio' as const,
            label: 'sync',
            when: {
              all: [
                { id: 'osc.sync', eq: true },
                { id: `${osc}.sync`, eq: true },
              ],
            },
          },
        ]),
  ];
};

/**
 * One of the wires FILTER MODE chooses between, all into one jack. A cable there replaces whichever is chosen, so the
 * first of them breaks at it, its switch coming before the jack, and the rest fall silent.
 */
const path = (
  id: string,
  from: string,
  to: string,
  modes: string[],
  jack: { breaks: string } | { mutedBy: string }
): RoutingEdge => ({
  id,
  from,
  to,
  signal: 'audio',
  when: { id: 'vcf.mode', in: modes },
  ...('breaks' in jack ? { breaks: jack.breaks, ownWhen: true } : { mutedBy: [jack.mutedBy] }),
});

const cutoffEdges = (n: 1 | 2, ids: [string, string, string]): RoutingEdge[] => [
  {
    id: ids[0],
    from: 'env_f',
    to: `vcf${n}`,
    signal: 'cv',
    label: 'cutoff',
    levels: [{ id: 'vcf.env', off: 0, pow: 1.4 }],
    raisedBy: 'j.env_amt',
  },
  {
    id: ids[1],
    from: 'kbd',
    to: `vcf${n}`,
    signal: 'cv',
    label: 'keyboard tracking',
    levels: ['vcf.kbd'],
  },
  {
    id: ids[2],
    from: 'modosc',
    to: `vcf${n}`,
    signal: 'cv',
    label: 'cutoff',
    levels: ['lfo.cutoff', WHEEL],
  },
];

const REAR = 'the definition has no rear panel.';
const BESIDE = 'Runs beside the pitch from the same block, so one wire stands for both.';

export const routing: SynthRouting = {
  synth: 'matriarch',
  out: 'out',
  blocks: [
    {
      id: 'kbd',
      name: 'Keyboard and voice assigner',
      module: 'util',
      symbol: 'midi',
      meter: 'gate',
      controls: ['glide', 'arp.play', 'arp.hold', 'arp.tap', 'para.voices', 'para.multi'],
      description:
        'The keys, MIDI, the wheels and GLIDE. VOICE MODE deals the held keys out: one to all four oscillators, one to a pair, or one each.',
      specs: [
        { label: 'Keys', value: '49, velocity and aftertouch' },
        { label: 'Notes', value: '1, 2 or 4' },
      ],
    },
    {
      id: 'arp',
      name: 'Arpeggiator and sequencer',
      module: 'util',
      controls: [
        'arp.rate',
        'arp.mode',
        'arp.dir',
        'arp.oct',
        'arp.seq',
        'arp.rest',
        'arp.tie',
        'arp.ratchet',
      ],
      description:
        'Plays the held keys one after another, and gives the clock the staircase wave and the synced delay run on.',
      specs: [
        { label: 'Tempo', value: '20 to 280 BPM' },
        { label: 'Sequences', value: '12, up to 256 steps' },
      ],
    },
    {
      id: 'modosc',
      name: 'Modulation',
      module: 'lfo',
      meter: 'lfo',
      controls: ['lfo.rate', 'lfo.wave', 'lfo.pitch', 'lfo.assign', 'lfo.cutoff', 'lfo.pw'],
      description:
        'A modulation oscillator that reaches audio rates, sent to the oscillators’ pitch and pulse width and to both cutoffs by its AMOUNT knobs and the mod wheel.',
      specs: [
        { label: 'Rate', value: '0.07 Hz to 1.3 kHz' },
        { label: 'Shapes', value: 'Sine, saw, ramp, square, staircase, smooth random' },
      ],
    },
    {
      id: 'snh',
      name: 'Sample and hold',
      module: 'lfo',
      description:
        'Samples the noise at each cycle of the modulation. It is wired to nothing inside: patch S/H OUT.',
    },
    ...OSCS.map((n) => ({
      id: `osc${n}`,
      name: `Oscillator ${n}`,
      module: 'osc' as const,
      meter: `osc${n}` as const,
      controls: [
        `osc${n}.oct`,
        ...(n === 1 ? ['osc.sync'] : [`osc${n}.freq`, `osc${n}.sync`]),
        `osc${n}.wave`,
      ],
      description:
        n === 1
          ? 'The oscillator the others are tuned against, and the first in the sync chain. SYNC ENABLE switches the whole chain on.'
          : `Tuned against Oscillator 1 by FREQUENCY, and synced to Oscillator ${n - 1} by its button.`,
      specs: [OCTAVES, ...(n === 1 ? [] : [{ label: 'Detune', value: '±7 semitones' }]), WAVES],
    })),
    {
      id: 'noise',
      name: 'Noise',
      module: 'mixer',
      symbol: 'noise',
      description: 'White noise, into the mixer and the sample and hold, and out of NOISE OUT.',
      specs: [{ label: 'Colour', value: 'White' }],
    },
    {
      id: 'mixer',
      name: 'Mixer',
      module: 'mixer',
      controls: ['mix.osc1', 'mix.osc2', 'mix.osc3', 'mix.osc4', 'mix.noise'],
      passes: true,
      description:
        'Five channels into the filters, each with an input jack that replaces what is wired to it. Above 11 o’clock they overdrive.',
      specs: [{ label: 'Channels', value: 'Four oscillators, noise' }],
    },
    {
      id: 'vcf1',
      name: 'Filter 1',
      module: 'filter',
      controls: ['vcf.cutoff', 'vcf.mode', 'vcf.spacing', 'vcf.res1', 'vcf.env', 'vcf.kbd'],
      passes: true,
      makes: { id: 'vcf.res1', from: 8 },
      description:
        'A ladder filter: high-pass in SERIES and PARALLEL, low-pass on the left in STEREO. SPACING moves it away from Filter 2.',
      specs: [{ label: 'Type', value: 'Moog ladder, 24 dB per octave' }],
    },
    {
      id: 'vcf2',
      name: 'Filter 2',
      module: 'filter',
      controls: ['vcf.cutoff', 'vcf.res2', 'vcf.env', 'vcf.kbd'],
      passes: true,
      makes: { id: 'vcf.res2', from: 8 },
      description:
        'A low-pass ladder filter: after Filter 1 in SERIES, on the right in STEREO, beside it in PARALLEL.',
      specs: [{ label: 'Type', value: 'Moog ladder, 24 dB per octave' }],
    },
    {
      id: 'filtsum',
      name: 'Filter sum',
      module: 'filter',
      passes: true,
      description: 'The two filters added together, which both VCAs hear in PARALLEL.',
    },
    {
      id: 'env_f',
      name: 'Filter envelope',
      module: 'env',
      meter: 'env1',
      controls: ['fenv.attack', 'fenv.decay', 'fenv.sustain', 'fenv.release'],
      stages: {
        attack: 'fenv.attack',
        decay: 'fenv.decay',
        sustain: 'fenv.sustain',
        release: 'fenv.release',
      },
      description: 'Sweeps both filters by ENVELOPE AMT, and opens VCA 1 with VCA MODE on SPLIT.',
      specs: [TIMES],
    },
    {
      id: 'env_a',
      name: 'Amplitude envelope',
      module: 'env',
      meter: 'env2',
      controls: ['aenv.attack', 'aenv.decay', 'aenv.sustain', 'aenv.release'],
      stages: {
        attack: 'aenv.attack',
        decay: 'aenv.decay',
        sustain: 'aenv.sustain',
        release: 'aenv.release',
      },
      description: 'Opens both VCAs, or VCA 2 alone with VCA MODE on SPLIT.',
      specs: [TIMES],
    },
    {
      id: 'vca1',
      name: 'VCA 1 (left)',
      module: 'amp',
      controls: ['vca.mode'],
      passes: true,
      description:
        'The left side’s level: its envelope times VCA 1 CV IN, or in DRONE the CV alone.',
    },
    {
      id: 'vca2',
      name: 'VCA 2 (right)',
      module: 'amp',
      controls: ['vca.mode'],
      passes: true,
      description:
        'The right side’s level: its envelope times VCA 2 CV IN, or in DRONE the CV alone.',
    },
    {
      id: 'dly',
      name: 'Stereo delay',
      module: 'fx',
      controls: ['dly.time', 'dly.spacing', 'dly.fb', 'dly.mix', 'dly.sync', 'dly.pingpong'],
      passes: true,
      description:
        'Two analogue delays, one a side. SPACING gives the left one its own time, and PING PONG feeds each into the other.',
      specs: [{ label: 'Time', value: '35 to 780 ms' }],
    },
    {
      id: 'ref',
      name: 'Fixed voltages',
      module: 'patch',
      description:
        'The steady voltages wired to the attenuators’ inputs, and to the VCAs in DRONE.',
    },
    ...([1, 2, 3] as const).map((n) => ({
      id: `att${n}`,
      name: `Attenuator ${n}`,
      module: 'patch' as const,
      controls: [`att${n}.amount`],
      passes: true,
      description:
        n === 1
          ? 'Scales what is patched in, or turns it upside down, by its knob and CV IN. It is added into Attenuator 2 until its OUTPUT has a cable.'
          : 'Scales what is patched in, or turns it upside down, by its knob and CV IN; with nothing patched, a steady voltage.',
      specs: [{ label: 'Range', value: 'Unity inverted to unity, off at centre' }],
    })),
    ...([1, 2] as const).map((n) => ({
      id: `mult${n}`,
      name: `Mult ${n}`,
      module: 'patch' as const,
      passes: true,
      description: 'Four joined jacks that copy one signal to three places.',
    })),
    {
      id: 'lfo2',
      name: 'LFO',
      module: 'lfo',
      meter: 'lfo2',
      controls: ['lfo2.rate'],
      description:
        'A second LFO, triangle and square. It is wired to nothing inside: patch TRI OUT or SQUARE OUT.',
      specs: [{ label: 'Rate', value: '0.07 to 520 Hz' }],
    },
    {
      id: 'out',
      name: 'Output',
      module: 'out',
      controls: ['out.volume'],
      passes: true,
      description: 'The dry sides and the delays, blended by MIX, at the MAIN VOLUME setting.',
    },
  ],
  edges: [
    ...OSCS.flatMap(oscEdges),
    {
      id: 'c32',
      from: 'noise',
      to: 'mixer',
      signal: 'audio',
      levels: ['mix.noise'],
      breaks: 'j.mix_noise',
    },
    {
      id: 'c34',
      from: 'arp',
      to: 'kbd',
      signal: 'cv',
      label: 'notes',
      when: {
        all: [
          { id: 'arp.play', eq: true },
          { id: 'arp.mode', eq: 'arp' },
        ],
      },
    },
    { id: 'c35', from: 'mixer', to: 'vcf1', signal: 'audio', breaks: 'j.vcf1_in' },
    path('c36', 'mixer', 'vcf2', ['stereo', 'parallel'], { breaks: 'j.vcf2_in' }),
    path('c37', 'vcf1', 'vcf2', ['series'], { mutedBy: 'j.vcf2_in' }),
    ...cutoffEdges(1, ['c41', 'c42', 'c43']),
    ...cutoffEdges(2, ['c44', 'c45', 'c46']),
    { id: 'c47', from: 'vcf1', to: 'filtsum', signal: 'audio' },
    { id: 'c48', from: 'vcf2', to: 'filtsum', signal: 'audio' },
    path('c49', 'vcf2', 'vca1', ['series'], { mutedBy: 'j.vca1_in' }),
    path('c50', 'vcf2', 'vca2', ['series'], { mutedBy: 'j.vca2_in' }),
    path('c51', 'vcf1', 'vca1', ['stereo'], { breaks: 'j.vca1_in' }),
    path('c52', 'vcf2', 'vca2', ['stereo'], { breaks: 'j.vca2_in' }),
    path('c53', 'filtsum', 'vca1', ['parallel'], { mutedBy: 'j.vca1_in' }),
    path('c54', 'filtsum', 'vca2', ['parallel'], { mutedBy: 'j.vca2_in' }),
    { id: 'c55', from: 'kbd', to: 'env_f', signal: 'gate', breaks: 'j.fenv_trig' },
    { id: 'c56', from: 'kbd', to: 'env_a', signal: 'gate', breaks: 'j.aenv_trig' },
    {
      id: 'c57',
      from: 'env_a',
      to: 'vca1',
      signal: 'cv',
      label: 'loudness',
      when: { id: 'vca.mode', eq: 'env' },
    },
    {
      id: 'c58',
      from: 'env_f',
      to: 'vca1',
      signal: 'cv',
      label: 'loudness',
      when: { id: 'vca.mode', eq: 'split' },
    },
    {
      id: 'c59',
      from: 'env_a',
      to: 'vca2',
      signal: 'cv',
      label: 'loudness',
      when: { id: 'vca.mode', in: ['env', 'split'] },
    },
    {
      id: 'c60',
      from: 'ref',
      to: 'vca1',
      signal: 'cv',
      label: 'drone',
      when: { id: 'vca.mode', eq: 'drone' },
      breaks: 'j.vca1_cv',
      ownWhen: true,
    },
    {
      id: 'c61',
      from: 'ref',
      to: 'vca2',
      signal: 'cv',
      label: 'drone',
      when: { id: 'vca.mode', eq: 'drone' },
      breaks: 'j.vca2_cv',
      ownWhen: true,
    },
    { id: 'c62', from: 'vca1', to: 'dly', signal: 'audio', label: 'left', breaks: 'j.dly_in1' },
    { id: 'c63', from: 'vca2', to: 'dly', signal: 'audio', label: 'right', breaks: 'j.dly_in2' },
    {
      id: 'c64',
      from: 'vca1',
      to: 'out',
      signal: 'audio',
      label: 'dry left',
      levels: [{ id: 'dly.mix', off: 10 }],
    },
    {
      id: 'c65',
      from: 'vca2',
      to: 'out',
      signal: 'audio',
      label: 'dry right',
      levels: [{ id: 'dly.mix', off: 10 }],
    },
    {
      id: 'c66',
      from: 'dly',
      to: 'out',
      signal: 'audio',
      label: 'wet left',
      levels: ['dly.mix'],
      raisedBy: 'j.dly_mix',
    },
    {
      id: 'c67',
      from: 'dly',
      to: 'out',
      signal: 'audio',
      label: 'wet right',
      levels: ['dly.mix'],
      raisedBy: 'j.dly_mix',
    },
    { id: 'c68', from: 'noise', to: 'snh', signal: 'cv', label: 'sampled' },
    { id: 'c69', from: 'modosc', to: 'snh', signal: 'gate', label: 'clock' },
    {
      id: 'c70',
      from: 'arp',
      to: 'modosc',
      signal: 'gate',
      label: 'steps',
      when: { id: 'lfo.wave', eq: 'stair' },
    },
    { id: 'c71', from: 'ref', to: 'att1', signal: 'cv', breaks: 'j.att1_in' },
    // not in the spec's connections, which say it in words: Attenuator 1 into Attenuator 2 until its OUTPUT has a cable
    {
      id: 'att12',
      from: 'att1',
      to: 'att2',
      signal: 'cv',
      levels: [{ id: 'att1.amount', off: 0 }],
      raisedBy: 'j.att1_cv',
      mutedBy: ['j.att1_out'],
    },
    { id: 'c72', from: 'ref', to: 'att2', signal: 'cv', breaks: 'j.att2_in' },
    { id: 'c73', from: 'ref', to: 'att3', signal: 'cv', breaks: 'j.att3_in' },
  ],
  jacks: {
    'j.arp_rate': 'arp',
    'j.arp_cv': 'kbd',
    'j.arp_vel': 'kbd',
    'j.arp_gate': 'kbd',
    'j.mod_rate': 'modosc',
    'j.mod_sync': 'modosc',
    'j.mod_out': 'modosc',
    'j.noise_out': 'noise',
    'j.sh_out': 'snh',
    ...Object.fromEntries(
      OSCS.flatMap((n) =>
        ['pitch', 'out', 'pwm', 'fm'].map((k) => [`j.osc${n}_${k}`, `osc${n}`] as const)
      )
    ),
    ...Object.fromEntries(OSCS.map((n) => [`j.mix${n}`, 'mixer'] as const)),
    'j.mix_noise': 'mixer',
    'j.mix_out': 'mixer',
    'j.vcf1_in': 'vcf1',
    'j.vcf1_out': 'vcf1',
    'j.vcf2_in': 'vcf2',
    'j.vcf2_out': 'vcf2',
    'j.cutoff1': 'vcf1',
    'j.cutoff2': 'vcf2',
    'j.env_amt': 'vcf1',
    'j.fenv_trig': 'env_f',
    'j.fenv_out': 'env_f',
    'j.fenv_end': 'env_f',
    'j.aenv_trig': 'env_a',
    'j.aenv_out': 'env_a',
    'j.aenv_end': 'env_a',
    'j.vca1_in': 'vca1',
    'j.vca1_cv': 'vca1',
    'j.vca2_in': 'vca2',
    'j.vca2_cv': 'vca2',
    'j.dly_in1': 'dly',
    'j.dly_in2': 'dly',
    'j.dly_fb': 'dly',
    'j.dly_mix': 'dly',
    'j.dly_time1': 'dly',
    'j.dly_time2': 'dly',
    ...Object.fromEntries(
      [1, 2, 3].flatMap((n) => ['in', 'cv', 'out'].map((k) => [`j.att${n}_${k}`, `att${n}`]))
    ),
    ...Object.fromEntries(
      [1, 2].flatMap((n) => [1, 2, 3, 4].map((k) => [`j.mult${n}_${k}`, `mult${n}`]))
    ),
    'j.lfo2_rate': 'lfo2',
    'j.lfo2_tri': 'lfo2',
    'j.lfo2_sq': 'lfo2',
  },
  chains: {
    ...Object.fromEntries(
      [1, 2, 3].map((n) => [
        `j.osc${n}_pitch`,
        OSCS.filter((k) => k > n).map((k) => ({ to: `osc${k}`, until: `j.osc${k}_pitch` })),
      ])
    ),
    'j.cutoff1': [{ to: 'vcf2', until: 'j.cutoff2' }],
    'j.env_amt': [{ to: 'vcf2' }],
  },
  omitted: {
    pitchbus: 'The chain of PITCH IN normals, drawn as the oscillators’ own jacks.',
    cutbus: 'The chain of CUTOFF IN normals, drawn as the filters’ own jacks.',
    vcfctl: 'ENVELOPE AMT, drawn as the level of the filter envelope’s wires.',
    instr: `The rear INSTRUMENT IN: ${REAR}`,
    exp: `The rear expression pedal: ${REAR}`,
    ...Object.fromEntries(
      ['c02', 'c04', 'c09', 'c11', 'c17', 'c19', 'c25', 'c27'].map((id) => [id, BESIDE])
    ),
    ...Object.fromEntries(
      ['c03', 'c10', 'c18', 'c26'].map((id) => [
        id,
        'PITCH IN’s chain, drawn as the oscillator’s own jack.',
      ])
    ),
    c33: `INSTRUMENT IN into the mixer: ${REAR}`,
    c38: 'CUTOFF 1 IN, drawn as the filter’s own jack.',
    c39: 'CUTOFF 2 IN, drawn as the filter’s own jack.',
    c40: 'The filter envelope into ENVELOPE AMT, drawn as the level of its wires.',
  },
};
