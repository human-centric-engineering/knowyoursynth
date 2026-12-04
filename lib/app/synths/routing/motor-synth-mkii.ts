/**
 * MOTOR Synth MKII signal routing, projected from its spec (`.context/app/synth-data/motor-synth-mkii/
 * motor-synth-mkii.synth.json`, 0.13.0): block and edge ids are the spec's module and connection ids; switches, levels
 * and controls are the definition's (`defs/motor-synth-mkii.ts`). One note's path is drawn: Motor Voice 1, Motor Voice
 * 2 and the DCO, each from its own source through its own filter to the output. The meters follow the engine's first
 * voice, Motor Voice 1 (Voice 2 is its `layer` and the DCO its `layer2`), so only Voice 1's blocks carry one.
 *
 * Where the definition says more than the spec, it decides. The spec's cross mod sits after the filters (`c40`–`c42`)
 * and says the exact routing is not in its sources; the definition has Voice 2's motor modulate Voice 1's before its
 * filter (the MKI manual's "Voice 2 modulating"), so that is what is drawn (`x01`, `x02`), and Voice 1's filter goes
 * straight out (`x03`). The DCO goes through its own filter, or through Voice 1's or Voice 2's at ROUTE (`c20`, `c39`).
 * The modulators have no connections in the spec, only "any parameter"; the definition gives each two destinations from
 * a list, so each modulator has an edge to every place it can reach, live while one of its destinations is there and
 * its depth is off the centre (`mNa-…`, `mNb-…`, derived ids). LINK makes Voice 2 (and the DCO) follow Voice 1's
 * settings, so a LINK button sits on the blocks it reaches.
 *
 * Where it says less, it decides too. It has no audio input, and the app's sequencer stands in for the synth's own.
 */
import type { RoutingBlock, RoutingEdge, SynthRouting } from '@/lib/app/synths/contract';

const ENV_SPECS = [
  { label: 'Modes', value: 'ADSR, AD, AR, AD loop, ADS (DADSR and ADSHR on the hardware)' },
  { label: 'Curve', value: 'Per envelope' },
];
const FILTER_SPECS = [
  { label: 'Types', value: '24 dB low-pass, 12 dB band-pass, 12 dB high-pass, 24 dB all-pass' },
  { label: 'Cutoff', value: '20 Hz to 21.1 kHz' },
  { label: 'Resonance', value: 'Self-oscillates from about 87' },
];

/** One motor voice's blocks and edges: `n` = 1 or 2. */
function motorVoice(n: 1 | 2): { blocks: RoutingBlock[]; edges: RoutingEdge[] } {
  const v = `v${n}`;
  const b = (s: string): string => `${v}_${s}`;
  const k = (s: string): string => `${v}.${s}`;
  const lead = n === 1;
  /** Voice 1's spec id `c`, or Voice 2's 19 on. */
  const id = (c: number): string => `c${String(n === 1 ? c : c + 19).padStart(2, '0')}`;
  const link = (c: string): string[] => (lead ? [] : [c]);
  return {
    blocks: [
      {
        id: b('drive_ctl'),
        name: `Voice ${n} ACCEL / BRAKE`,
        module: 'glide',
        symbol: 'pitch',
        controls: [
          k('from'),
          k('to'),
          k('accel'),
          k('brake'),
          k('accel_mode'),
          k('accel_curve'),
          k('detune'),
          ...link('link.accel'),
        ],
        description:
          'Turns the note into the speed each motor is driven at. ACCEL brings each note in from FROM as the motor speeds up, BRAKE takes it to TO as the key is let go; in GLIDE mode they are portamento up and down.',
        specs: [
          { label: 'FROM, TO', value: '±12 semitones' },
          { label: 'Modes', value: 'TARGET, GLIDE' },
          { label: 'Curve', value: '−2 exponential to +2 logarithmic' },
        ],
      },
      {
        id: b('motor'),
        name: `Voice ${n} motors`,
        module: 'osc',
        ...(lead ? { meter: 'osc1' as const } : {}),
        controls: [k('scale')],
        description:
          'Four brushless motors, one for each note. Their speed is the pitch, and it cannot change at once. Each is read four ways: the M pickup beside its coils, and the optical sine, saw and square tracks printed on its disc.',
        specs: [
          { label: 'Motors', value: '4 brushless DC motors' },
          { label: 'Readouts', value: 'M (electromagnetic), OPT SINE, OPT SAW, OPT SQ' },
          { label: 'Scale', value: "32', 16', 8', 4', 2'" },
        ],
      },
      {
        id: b('wave'),
        name: `Voice ${n} WAVE`,
        module: 'osc',
        passes: true,
        controls: [k('wave')],
        description: 'Chooses which of the motors’ four readings the voice hears.',
      },
      {
        id: b('tone'),
        name: `Voice ${n} ANALOG TONE`,
        module: 'filter',
        passes: true,
        controls: [k('tone_mode'), k('tone')],
        description:
          'A tilt EQ before the mix, following SCALE or set by hand. Not modelled: the sound passes through it untouched.',
      },
      {
        id: b('env'),
        name: `Voice ${n} amp envelope`,
        module: 'env',
        ...(lead
          ? {
              meter: 'env2' as const,
              stages: {
                attack: k('amp_attack'),
                decay: k('amp_decay'),
                sustain: k('amp_sustain'),
                release: k('amp_release'),
              },
            }
          : {}),
        controls: [
          k('amp_attack'),
          k('amp_decay'),
          k('amp_sustain'),
          k('amp_release'),
          k('amp_mode'),
          k('amp_curve'),
          ...link('link.env'),
        ],
        description: 'An envelope for each motor’s VCA, with a choice of shapes and a curve.',
        specs: ENV_SPECS,
      },
      {
        id: b('vca'),
        name: `Voice ${n} VCAs`,
        module: 'amp',
        controls: [k('vol')],
        description: 'One VCA for each motor, opened by its envelope; VOLUME sets its peak.',
      },
      {
        id: b('mix'),
        name: `Voice ${n} mix`,
        module: 'mixer',
        passes: true,
        description:
          'The four motors summed, with the DCO when it is routed here. On the hardware the voice is paraphonic from here on: one filter for the four.',
      },
      {
        id: b('drive'),
        name: `Voice ${n} DRIVE`,
        module: 'filter',
        passes: true,
        controls: [k('drive')],
        description:
          'Analogue drive before the filter, from clean at 0 to its strongest distortion at 100.',
      },
      {
        id: b('vcf'),
        name: `Voice ${n} filter`,
        module: 'filter',
        controls: [
          k('vcf_type'),
          k('cutoff'),
          k('resonance'),
          k('env_amt'),
          k('keytrack'),
          k('keytrack_amt'),
          k('keytrack_glide'),
          ...link('link.filter'),
        ],
        description:
          'An analogue multimode filter whose cutoff the filter envelope and the keys move.',
        specs: FILTER_SPECS,
      },
      {
        id: b('fenv'),
        name: `Voice ${n} filter envelope`,
        module: 'env',
        ...(lead
          ? {
              meter: 'env1' as const,
              stages: {
                attack: k('fenv_attack'),
                decay: k('fenv_decay'),
                sustain: k('fenv_sustain'),
                release: k('fenv_release'),
              },
            }
          : {}),
        controls: [
          k('fenv_attack'),
          k('fenv_decay'),
          k('fenv_sustain'),
          k('fenv_release'),
          k('fenv_curve'),
        ],
        description: 'The filter’s envelope, sent to its cutoff by FILTER ENV AMOUNT.',
      },
    ],
    edges: [
      { id: id(2), from: 'kbd', to: b('drive_ctl'), signal: 'cv', label: 'pitch' },
      { id: id(3), from: 'kbd', to: b('drive_ctl'), signal: 'gate' },
      {
        id: id(4),
        from: 'drift',
        to: b('drive_ctl'),
        signal: 'cv',
        label: 'drift',
        levels: ['osc.detune'],
      },
      { id: id(5), from: b('drive_ctl'), to: b('motor'), signal: 'cv', label: 'speed' },
      {
        id: id(6),
        from: b('motor'),
        to: b('wave'),
        signal: 'audio',
        label: 'M',
        when: { id: k('wave'), eq: 'm' },
      },
      {
        id: id(7),
        from: b('motor'),
        to: b('wave'),
        signal: 'audio',
        label: 'OPT SINE',
        when: { id: k('wave'), eq: 'opt_sine' },
      },
      {
        id: id(8),
        from: b('motor'),
        to: b('wave'),
        signal: 'audio',
        label: 'OPT SAW',
        when: { id: k('wave'), eq: 'opt_saw' },
      },
      {
        id: id(9),
        from: b('motor'),
        to: b('wave'),
        signal: 'audio',
        label: 'OPT SQ',
        when: { id: k('wave'), eq: 'opt_sq' },
      },
      { id: id(10), from: b('wave'), to: b('tone'), signal: 'audio' },
      { id: id(11), from: b('tone'), to: b('vca'), signal: 'audio' },
      { id: id(12), from: 'kbd', to: b('env'), signal: 'gate' },
      { id: id(13), from: b('env'), to: b('vca'), signal: 'cv', label: 'loudness' },
      { id: id(14), from: b('vca'), to: b('mix'), signal: 'audio', levels: [k('vol')] },
      { id: id(15), from: b('mix'), to: b('drive'), signal: 'audio' },
      { id: id(16), from: b('drive'), to: b('vcf'), signal: 'audio' },
      { id: id(17), from: 'kbd', to: b('fenv'), signal: 'gate' },
      {
        id: id(18),
        from: b('fenv'),
        to: b('vcf'),
        signal: 'cv',
        label: 'cutoff',
        levels: [{ id: k('env_amt'), off: 0 }],
      },
      {
        id: id(19),
        from: 'kbd',
        to: b('vcf'),
        signal: 'cv',
        label: 'key tracking',
        when: { id: k('keytrack'), eq: 'on' },
        levels: [{ id: k('keytrack_amt'), off: 0 }],
      },
      {
        id: id(20),
        from: 'dco_vca',
        to: b('mix'),
        signal: 'audio',
        label: 'DCO',
        when: { id: 'dco.route', eq: `${v}_filter` },
        levels: ['dco.vol'],
      },
    ],
  };
}

const v1 = motorVoice(1);
const v2 = motorVoice(2);

/** Where a modulator can go, as the definition's destination list names it, and the block it reaches. */
const MOD_REACH: { dests: string[]; to: string; label: string }[] = [
  { dests: ['pitch', 'v1_pitch'], to: 'v1_drive_ctl', label: 'pitch' },
  { dests: ['pitch', 'v2_pitch'], to: 'v2_drive_ctl', label: 'pitch' },
  { dests: ['pitch', 'dco_pitch'], to: 'dco', label: 'pitch' },
  { dests: ['dco_pw'], to: 'dco', label: 'pulse width' },
  { dests: ['cutoff', 'v1_cutoff'], to: 'v1_vcf', label: 'cutoff' },
  { dests: ['cutoff', 'v2_cutoff'], to: 'v2_vcf', label: 'cutoff' },
  { dests: ['cutoff', 'dco_cutoff'], to: 'dco_vcf', label: 'cutoff' },
  { dests: ['v1_amp'], to: 'v1_vca', label: 'loudness' },
  { dests: ['v2_amp'], to: 'v2_vca', label: 'loudness' },
  { dests: ['dco_amp'], to: 'dco_vca', label: 'loudness' },
];
const modEdges: RoutingEdge[] = ([1, 2, 3] as const).flatMap((n) =>
  (['a', 'b'] as const).flatMap((ab) =>
    MOD_REACH.map((r) => ({
      id: `m${n}${ab}-${r.to}-${r.label.replace(' ', '-')}`,
      from: `mod${n}`,
      to: r.to,
      signal: 'cv' as const,
      label: r.label,
      when: { id: `mod${n}.dest_${ab}`, in: r.dests },
      levels: [{ id: `mod${n}.depth_${ab}`, off: 0 }],
    }))
  )
);
const modBlock = (n: 1 | 2 | 3): RoutingBlock => ({
  id: `mod${n}`,
  name: `Modulator ${n}`,
  module: 'lfo',
  ...(n === 1 ? { meter: 'lfo' as const } : n === 2 ? { meter: 'lfo2' as const } : {}),
  controls: [
    `mod${n}.rate`,
    `mod${n}.shape`,
    `mod${n}.depth_a`,
    `mod${n}.depth_b`,
    `mod${n}.dest_a`,
    `mod${n}.dest_b`,
    `mod${n}.phase_reset`,
  ],
  description: `One modulator for every note, with two destinations (A and B) and a depth for each.`,
  specs: [
    { label: 'Shapes', value: 'Step, triangle, square, saw up, saw down' },
    { label: 'Rate', value: '0.02 Hz to 1 kHz here (to 32.76 kHz on the hardware)' },
  ],
});

export const routing: SynthRouting = {
  synth: 'motor-synth-mkii',
  out: 'out',
  blocks: [
    {
      id: 'kbd',
      name: 'Keys and voices',
      module: 'mode',
      symbol: 'midi',
      meter: 'gate',
      controls: ['kbd.poly', 'pitch.all', 'arp.on', 'arp.latch', 'seq.tempo'],
      description:
        'Hands each note to a motor of each voice and to the DCO (or every motor to one note in UNISON), with its pitch and gate. The arpeggiator plays held keys in turn at MASTER TEMPO.',
      specs: [
        { label: 'Polyphony', value: '4 notes, up to 3 voices per note' },
        { label: 'Modes', value: 'POLY, UNISON (DUO on the hardware)' },
      ],
    },
    {
      id: 'drift',
      name: 'DRIFT | DETUNE',
      module: 'mod',
      controls: ['osc.detune'],
      description:
        'Lets the motors’ speeds wander, so they drift slightly in and out of tune with each other.',
    },
    ...v1.blocks,
    ...v2.blocks,
    {
      id: 'xmod',
      name: 'CROSS MOD',
      module: 'mod',
      controls: ['xmod.depth', 'xmod.mode'],
      description:
        'Voice 2’s motor modulates Voice 1’s: multiplied by it (RING) or swinging its speed (FM), by CROSS MOD.',
      specs: [{ label: 'Modes', value: 'FM, RING' }],
    },
    {
      id: 'dco',
      name: 'DCO',
      module: 'osc',
      controls: ['dco.waveshape', 'dco.pw', 'dco.fold', 'dco.sync', 'dco.detune'],
      description:
        'Four digital oscillators, one for each note, beside the motors: six waves including noise, pulse width and folding.',
      specs: [{ label: 'Waves', value: '6 including noise (named here by the app)' }],
    },
    {
      id: 'dco_env',
      name: 'DCO amp envelope',
      module: 'env',
      controls: [
        'dco.amp_attack',
        'dco.amp_decay',
        'dco.amp_sustain',
        'dco.amp_release',
        'dco.amp_mode',
        'dco.amp_curve',
        'link.env',
      ],
      description: 'The envelope of each DCO note’s VCA.',
      specs: ENV_SPECS,
    },
    {
      id: 'dco_vca',
      name: 'DCO VCAs',
      module: 'amp',
      controls: ['dco.vol'],
      description:
        'One VCA for each digital oscillator, opened by its envelope; DCO VOLUME sets its peak.',
    },
    {
      id: 'dco_vcf',
      name: 'DCO filter',
      module: 'filter',
      controls: [
        'dco.vcf_type',
        'dco.cutoff',
        'dco.resonance',
        'dco.drive',
        'dco.env_amt',
        'dco.keytrack',
        'dco.keytrack_amt',
        'dco.keytrack_glide',
        'dco.route',
        'link.filter',
      ],
      description:
        'A digital copy of the analogue filter, with the same types and knobs. ROUTE can send the DCO through Voice 1’s or Voice 2’s filter instead.',
      specs: FILTER_SPECS,
    },
    {
      id: 'dco_fenv',
      name: 'DCO filter envelope',
      module: 'env',
      controls: [
        'dco.fenv_attack',
        'dco.fenv_decay',
        'dco.fenv_sustain',
        'dco.fenv_release',
        'dco.fenv_curve',
      ],
      description: 'The DCO filter’s envelope, sent to its cutoff by FILTER ENV AMOUNT.',
    },
    modBlock(1),
    modBlock(2),
    modBlock(3),
    {
      id: 'out',
      name: 'Output',
      module: 'out',
      controls: ['out.volume'],
      description:
        'The three voices mixed to the main output and the headphones, at MASTER VOLUME.',
      specs: [
        { label: 'Main out', value: '1/4-inch TRS, mono or split (V1 tip, V2 ring)' },
        { label: 'Phones', value: '3.5 mm TRS' },
      ],
    },
  ],
  edges: [
    ...v1.edges,
    ...v2.edges,
    {
      id: 'x01',
      from: 'v2_drive_ctl',
      to: 'xmod',
      signal: 'cv',
      label: 'Voice 2’s speed',
      levels: ['xmod.depth'],
    },
    {
      id: 'x02',
      from: 'xmod',
      to: 'v1_motor',
      signal: 'audio',
      label: 'RING or FM',
      levels: ['xmod.depth'],
    },
    { id: 'x03', from: 'v1_vcf', to: 'out', signal: 'audio', label: 'Voice 1' },
    { id: 'c43', from: 'v2_vcf', to: 'out', signal: 'audio', label: 'Voice 2' },
    { id: 'c44', from: 'kbd', to: 'dco', signal: 'cv', label: 'pitch' },
    { id: 'c45', from: 'dco', to: 'dco_vca', signal: 'audio' },
    { id: 'c46', from: 'kbd', to: 'dco_env', signal: 'gate' },
    { id: 'c47', from: 'dco_env', to: 'dco_vca', signal: 'cv', label: 'loudness' },
    {
      id: 'c48',
      from: 'dco_vca',
      to: 'dco_vcf',
      signal: 'audio',
      when: { id: 'dco.route', eq: 'dco_filter' },
      levels: ['dco.vol'],
    },
    { id: 'c49', from: 'kbd', to: 'dco_fenv', signal: 'gate' },
    {
      id: 'c50',
      from: 'dco_fenv',
      to: 'dco_vcf',
      signal: 'cv',
      label: 'cutoff',
      levels: [{ id: 'dco.env_amt', off: 0 }],
    },
    { id: 'c51', from: 'dco_vcf', to: 'out', signal: 'audio', label: 'DCO' },
    ...modEdges,
  ],
  jacks: {},
  omitted: {
    input: 'The app has no audio input.',
    seq: 'The app’s own sequencer stands in for the synth’s; the arpeggiator is on the keys block.',
    c01: 'The synth’s sequencer into the keys: the app’s sequencer plays the notes instead.',
    c40: 'The spec’s cross mod after the filters: the definition modulates Voice 1’s motor before its filter (x01, x02).',
    c41: 'Voice 2’s filter into the cross mod: the definition takes Voice 2’s motor instead (x01).',
    c42: 'The cross mod to the output: Voice 1’s filter goes straight out here (x03).',
    c52: 'The audio input into Voice 1’s drive: the app has no audio input.',
  },
};
