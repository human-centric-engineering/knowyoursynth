/**
 * The signal routing the Roland SH-101 and the Behringer MS-1 share. Their specs
 * (`.context/app/synth-data/sh-101/`, `ms-1/`) give both the same modules with the same ids and connections, numbered
 * differently, and the MS-1 its triangle, EXT AUDIO, filter FM and accent as well. Each synth's routing
 * (`routing/sh-101.ts`, `routing/ms-1.ts`) calls `sh101Routing()` with its own variant; block and edge ids are the
 * spec's, and controls and jacks are the definitions' (`defs/sh-101-kit.ts`).
 *
 * Three of the specs' modules are drawn as part of another: the random source inside the modulator, the trigger switch
 * inside the envelope, and the sequencer nowhere, since the app's own plays the keys.
 */
import type { RoutingBlock, RoutingEdge, SynthRouting } from '@/lib/app/synths/contract';
import type { Variant } from '@/lib/app/synths/defs/sh-101-kit';

/** Each connection by what it does: its id in the SH-101's spec and in the MS-1's (`''` where a synth has none). */
const IDS = {
  keysPorta: ['c01', 'c01'],
  portaVco: ['c02', 'c02'],
  bendVco: ['c03', 'c03'],
  modVco: ['c04', 'c04'],
  pushVco: ['c05', 'c05'],
  lfoMod: ['c06', 'c06'],
  noiseMod: ['c09', 'c09'],
  lfoPush: ['c11', 'c11'],
  lfoPw: ['c13', 'c13'],
  envPw: ['c14', 'c14'],
  pulseMix: ['c15', 'c15'],
  sawMix: ['c16', 'c16'],
  triMix: ['', 'c17'],
  vcoSub: ['c17', 'c18'],
  subMix: ['c18', 'c19'],
  noiseMix: ['c21', 'c22'],
  extMix: ['', 'c23'],
  mixVcf: ['c22', 'c24'],
  vcoFm: ['', 'c25'],
  subFm: ['', 'c27'],
  noiseFm: ['', 'c30'],
  fmVcf: ['', 'c31'],
  envVcf: ['c23', 'c32'],
  modVcf: ['c24', 'c33'],
  portaVcf: ['c25', 'c34'],
  bendVcf: ['c26', 'c35'],
  pushVcf: ['c27', 'c36'],
  keysAccent: ['', 'c37'],
  accentVcf: ['', 'c38'],
  vcfVca: ['c28', 'c39'],
  envVca: ['c29', 'c40'],
  gateVca: ['c30', 'c41'],
  vcaOut: ['c31', 'c42'],
  gateEnv: ['c32', 'c43'],
  lfoEnv: ['c33', 'c44'],
  clockArp: ['c36', ''],
  keysArp: ['c38', 'c48'],
  arpKeys: ['c39', 'c49'],
} as const;

const RANDOM = 'The random source is drawn as part of the modulator.';
const TRIGGER = 'The trigger switch is drawn as part of the envelope.';
const PUSH =
  'The push of the bender is the app’s mod wheel, which scales the LFO’s line into LFO MOD.';
const SEQUENCER = 'The app’s own sequencer plays the keys in place of the synth’s.';
const SAME_SUB = 'The sub-oscillator’s three waves share one line: its switch picks between them.';

export function sh101Routing(variant: Variant): SynthRouting {
  const ms1 = variant === 'ms-1';
  const c = (k: keyof typeof IDS): string => IDS[k][ms1 ? 1 : 0];
  const arpOn = ms1
    ? { id: 'arp.on', in: ['on', 'latched'] }
    : { id: 'arp.mode', in: ['down', 'up_down', 'up'] };
  const glide = ms1 ? 'Glide' : 'Portamento';

  const blocks: RoutingBlock[] = [
    {
      id: 'kbd',
      name: 'Keyboard',
      module: 'util',
      symbol: 'midi',
      meter: 'gate',
      controls: ['kbd.transpose', 'kbd.hold'],
      description: `The 32 keys give a pitch and a gate${ms1 ? ', and how hard each was struck' : ''}. The trigger switch decides which key plays when several are down. HOLD keeps the last one going.`,
      specs: [
        { label: 'Keys', value: '32' },
        { label: 'Priority', value: 'Last on GATE + TRIG, lowest on GATE and LFO' },
        { label: 'CV', value: '1 V per octave' },
      ],
    },
    {
      id: 'arp',
      name: 'Arpeggiator',
      module: 'mode',
      symbol: 'util',
      passes: true,
      controls: ms1 ? ['arp.on', 'arp.order', 'seq.tempo'] : ['arp.mode'],
      description: ms1
        ? 'Plays the held keys one at a time at TEMPO, in one of eight orders, while they are held or latched.'
        : 'Plays the held keys one at a time, one for each cycle of the LFO, while they are held or HOLD is on.',
      specs: [{ label: 'Orders', value: ms1 ? '8' : 'Down, up and down, up' }],
    },
    {
      id: 'porta',
      name: glide,
      module: 'glide',
      symbol: 'pitch',
      passes: true,
      controls: ['porta.time', 'porta.mode'],
      description: 'Slides the pitch from note to note, for the VCO and the filter alike.',
      specs: [{ label: 'Time', value: '0 to 5 s' }],
    },
    {
      id: 'bend',
      name: 'Bender',
      module: 'mod',
      symbol: 'mod',
      controls: ['bend.vco', 'bend.vcf'],
      description:
        'The spring-centred lever (here the pitch wheel), with a slider each for how far it bends the pitch and the cutoff.',
      specs: [{ label: 'Pitch', value: 'Up to ±1 octave' }],
    },
    {
      id: 'lfo',
      name: 'LFO',
      module: 'lfo',
      meter: 'lfo',
      controls: ms1 ? ['lfo.rate', 'lfo.range'] : ['lfo.rate'],
      description: `One LFO, whose triangle also sweeps the pulse width and feeds the push of the bender${ms1 ? '' : ', and which clocks the arpeggiator'}.`,
      specs: [{ label: 'Rate', value: ms1 ? '0.1 to 120 Hz in three ranges' : '0.1 to 30 Hz' }],
    },
    {
      id: 'modsel',
      name: 'Modulator',
      module: 'lfo',
      symbol: 'util',
      passes: true,
      controls: ['mod.waveform'],
      description:
        'Picks one signal for the two MOD sliders: the LFO’s triangle or square, a random step on each of its cycles, or the noise.',
    },
    {
      id: 'lfomod',
      name: 'LFO MOD',
      module: 'mod',
      symbol: 'util',
      passes: true,
      controls: ['bend.lfo_mod'],
      description:
        'The LFO’s triangle, let through while the bender is pushed (here the mod wheel), by way of the bender’s two sliders.',
    },
    {
      id: 'noise',
      name: 'Noise',
      module: 'osc',
      symbol: 'noise',
      description: `White noise, for the mixer${ms1 ? ', the filter FM' : ''} and the modulator.`,
    },
    {
      id: 'vco',
      name: 'VCO',
      module: 'osc',
      meter: 'osc1',
      controls: ['vco.range', 'vco.tune', 'vco.pw', 'vco.pwm_mode', 'vco.mod'],
      description: `The one oscillator, making a pulse${ms1 ? ', a sawtooth and a triangle' : ' and a sawtooth'} at the same time.`,
      specs: [
        { label: 'Range', value: '16′ to 2′' },
        { label: 'Tune', value: '±50 cents' },
        { label: 'Pulse width', value: '50 % down to narrow' },
      ],
    },
    {
      id: 'sub',
      name: 'Sub-oscillator',
      module: 'osc',
      meter: 'osc2',
      controls: ['sub.wave'],
      description:
        'A square one or two octaves below the VCO, or a narrow pulse two octaves below, locked to it.',
    },
    ...(ms1
      ? [
          {
            id: 'ext',
            name: 'External audio',
            module: 'mixer' as const,
            symbol: 'input' as const,
            passes: true,
            description: 'Another sound, plugged into EXT AUDIO on the back.',
          },
        ]
      : []),
    {
      id: 'mixer',
      name: 'Source mixer',
      module: 'mixer',
      passes: true,
      controls: [
        'mix.pulse',
        'mix.saw',
        ...(ms1 ? ['mix.tri'] : []),
        'mix.sub',
        'mix.noise',
        ...(ms1 ? ['mix.ext'] : []),
      ],
      description: `A level each for the VCO’s waves, the sub-oscillator${ms1 ? ', the noise and the external audio' : ' and the noise'}.`,
    },
    ...(ms1
      ? [
          {
            id: 'fmsel',
            name: 'Filter FM',
            module: 'mod' as const,
            symbol: 'util' as const,
            passes: true,
            controls: ['vcf.fm_source', 'vcf.fm_amount'],
            description:
              'Moves the cutoff with a sound: one of the VCO’s waves, a sub wave or the noise, whatever its level in the mixer.',
          },
        ]
      : []),
    {
      id: 'vcf',
      name: 'VCF',
      module: 'filter',
      passes: true,
      makes: { id: 'vcf.res', from: 9.5 },
      controls: ['vcf.freq', 'vcf.res', 'vcf.env', 'vcf.mod', 'vcf.kybd'],
      description: 'A resonant low-pass filter that sings by itself near full resonance.',
      specs: ms1
        ? [{ label: 'Slope', value: '24 dB per octave' }]
        : [{ label: 'Cutoff', value: '10 Hz to 20 kHz' }],
    },
    {
      id: 'env',
      name: 'Envelope',
      module: 'env',
      meter: 'env1',
      controls: ['env.trigger', 'env.attack', 'env.decay', 'env.sustain', 'env.release'],
      stages: {
        attack: 'env.attack',
        decay: 'env.decay',
        sustain: 'env.sustain',
        release: 'env.release',
      },
      description:
        'One ADSR for the filter, the VCA and the pulse width, started by every key, by a fresh key only, or by the LFO.',
      specs: [
        { label: 'Attack', value: ms1 ? '2 ms to 4 s' : '1.5 ms to 4 s' },
        { label: 'Decay, release', value: '2 ms to 10 s' },
      ],
    },
    ...(ms1
      ? [
          {
            id: 'accent',
            name: 'Accent',
            module: 'mod' as const,
            symbol: 'util' as const,
            passes: true,
            controls: ['kbd.accent'],
            description:
              'Opens the filter further on a key struck hard, or on every key with ACCENT lit, then lets it fall back.',
          },
        ]
      : []),
    {
      id: 'vca',
      name: 'VCA',
      module: 'amp',
      passes: true,
      controls: ['vca.mode'],
      description: 'Shaped by the envelope, or switched by the keys.',
    },
    {
      id: 'out',
      name: 'Output',
      module: 'out',
      passes: true,
      controls: ['out.volume'],
      description: `VOLUME, to ${ms1 ? 'MAIN OUTPUT' : 'OUTPUT'} and PHONES.`,
    },
  ];

  const level = (id: string) => [{ id, pow: 1.7 }];
  const pwm = (src: string) => ({ id: 'vco.pwm_mode', eq: src });
  const edges: RoutingEdge[] = [
    {
      id: c('keysPorta'),
      from: 'kbd',
      to: 'porta',
      signal: 'cv',
      label: 'pitch',
      breaks: 'j.cv_in',
    },
    { id: c('portaVco'), from: 'porta', to: 'vco', signal: 'cv', label: 'pitch' },
    {
      id: c('bendVco'),
      from: 'bend',
      to: 'vco',
      signal: 'cv',
      label: 'pitch',
      levels: ['bend.vco'],
    },
    {
      id: c('modVco'),
      from: 'modsel',
      to: 'vco',
      signal: 'cv',
      label: 'pitch',
      levels: [{ id: 'vco.mod', pow: 2 }],
    },
    {
      id: c('pushVco'),
      from: 'lfomod',
      to: 'vco',
      signal: 'cv',
      label: 'pitch',
      levels: ['bend.vco'],
    },
    {
      id: c('lfoMod'),
      from: 'lfo',
      to: 'modsel',
      signal: 'cv',
      when: { id: 'mod.waveform', in: ['triangle', 'square', 'random'] },
    },
    {
      id: c('noiseMod'),
      from: 'noise',
      to: 'modsel',
      signal: 'cv',
      when: { id: 'mod.waveform', eq: 'noise' },
    },
    {
      id: c('lfoPush'),
      from: 'lfo',
      to: 'lfomod',
      signal: 'cv',
      levels: ['bend.lfo_mod', '@wheel'],
    },
    {
      id: c('lfoPw'),
      from: 'lfo',
      to: 'vco',
      signal: 'cv',
      label: 'pulse width',
      when: pwm('lfo'),
      levels: ['vco.pw'],
    },
    {
      id: c('envPw'),
      from: 'env',
      to: 'vco',
      signal: 'cv',
      label: 'pulse width',
      when: pwm('env'),
      levels: ['vco.pw'],
    },
    {
      id: c('pulseMix'),
      from: 'vco',
      to: 'mixer',
      signal: 'audio',
      label: 'pulse',
      levels: level('mix.pulse'),
    },
    {
      id: c('sawMix'),
      from: 'vco',
      to: 'mixer',
      signal: 'audio',
      label: 'sawtooth',
      levels: level('mix.saw'),
    },
    { id: c('vcoSub'), from: 'vco', to: 'sub', signal: 'audio' },
    { id: c('subMix'), from: 'sub', to: 'mixer', signal: 'audio', levels: level('mix.sub') },
    { id: c('noiseMix'), from: 'noise', to: 'mixer', signal: 'audio', levels: level('mix.noise') },
    { id: c('mixVcf'), from: 'mixer', to: 'vcf', signal: 'audio' },
    { id: c('envVcf'), from: 'env', to: 'vcf', signal: 'cv', label: 'cutoff', levels: ['vcf.env'] },
    {
      id: c('modVcf'),
      from: 'modsel',
      to: 'vcf',
      signal: 'cv',
      label: 'cutoff',
      levels: ['vcf.mod'],
    },
    {
      id: c('portaVcf'),
      from: 'porta',
      to: 'vcf',
      signal: 'cv',
      label: 'cutoff',
      levels: ['vcf.kybd'],
    },
    {
      id: c('bendVcf'),
      from: 'bend',
      to: 'vcf',
      signal: 'cv',
      label: 'cutoff',
      levels: ['bend.vcf'],
    },
    {
      id: c('pushVcf'),
      from: 'lfomod',
      to: 'vcf',
      signal: 'cv',
      label: 'cutoff',
      levels: ['bend.vcf'],
    },
    { id: c('vcfVca'), from: 'vcf', to: 'vca', signal: 'audio' },
    {
      id: c('envVca'),
      from: 'env',
      to: 'vca',
      signal: 'cv',
      label: 'loudness',
      when: { id: 'vca.mode', eq: 'env' },
    },
    {
      id: c('gateVca'),
      from: 'kbd',
      to: 'vca',
      signal: 'gate',
      when: { id: 'vca.mode', eq: 'gate' },
      follows: 'j.gate_in',
    },
    { id: c('vcaOut'), from: 'vca', to: 'out', signal: 'audio', levels: level('out.volume') },
    // in the LFO mode too: its pulses start the envelope only while a key is down
    { id: c('gateEnv'), from: 'kbd', to: 'env', signal: 'gate', breaks: 'j.gate_in' },
    {
      id: c('lfoEnv'),
      from: 'lfo',
      to: 'env',
      signal: 'gate',
      label: 'trigger',
      when: { id: 'env.trigger', eq: 'lfo' },
    },
    { id: c('keysArp'), from: 'kbd', to: 'arp', signal: 'gate', label: 'keys', when: arpOn },
    { id: c('arpKeys'), from: 'arp', to: 'kbd', signal: 'gate', label: 'notes', when: arpOn },
    ...(ms1
      ? ([
          {
            id: c('triMix'),
            from: 'vco',
            to: 'mixer',
            signal: 'audio',
            label: 'triangle',
            levels: level('mix.tri'),
          },
          { id: c('extMix'), from: 'ext', to: 'mixer', signal: 'audio', levels: ['mix.ext'] },
          {
            id: c('vcoFm'),
            from: 'vco',
            to: 'fmsel',
            signal: 'audio',
            when: { id: 'vcf.fm_source', in: ['pulse', 'saw'] },
          },
          {
            id: c('subFm'),
            from: 'sub',
            to: 'fmsel',
            signal: 'audio',
            when: { id: 'vcf.fm_source', in: ['sub1', 'sub2', 'sub2p'] },
          },
          {
            id: c('noiseFm'),
            from: 'noise',
            to: 'fmsel',
            signal: 'audio',
            when: { id: 'vcf.fm_source', eq: 'noise' },
          },
          {
            id: c('fmVcf'),
            from: 'fmsel',
            to: 'vcf',
            signal: 'audio',
            label: 'cutoff',
            levels: [{ id: 'vcf.fm_amount', pow: 2 }],
          },
          { id: c('keysAccent'), from: 'kbd', to: 'accent', signal: 'gate' },
          { id: c('accentVcf'), from: 'accent', to: 'vcf', signal: 'cv', label: 'cutoff' },
        ] satisfies RoutingEdge[])
      : ([
          {
            id: c('clockArp'),
            from: 'lfo',
            to: 'arp',
            signal: 'gate',
            label: 'clock',
            when: arpOn,
          },
        ] satisfies RoutingEdge[])),
  ];

  const jacks: Record<string, string> = {
    'j.output': 'out',
    'j.phones': 'out',
    'j.cv_out': 'kbd',
    'j.gate_out': 'kbd',
    'j.cv_in': 'porta',
    'j.gate_in': 'env',
    'j.ext_clk': 'modsel',
    'j.hold': 'kbd',
    ...(ms1 ? { 'j.ext_audio': 'ext', 'j.vcf_cv': 'vcf', 'j.velocity_out': 'kbd' } : {}),
  };

  const omitted: Record<string, string> = ms1
    ? {
        sh: RANDOM,
        c08: RANDOM,
        c10: RANDOM,
        c07: 'The LFO’s square is drawn with its triangle, on one line into the modulator.',
        c12: PUSH,
        c20: SAME_SUB,
        c21: SAME_SUB,
        c26: 'Drawn with the pulse, on one line into the filter FM.',
        c28: SAME_SUB,
        c29: SAME_SUB,
        trig: TRIGGER,
        c45: TRIGGER,
        c46: 'The arpeggiator’s tempo is its own knob here.',
        seq: SEQUENCER,
        c47: SEQUENCER,
        c50: SEQUENCER,
        c51: SEQUENCER,
      }
    : {
        sh: RANDOM,
        c08: RANDOM,
        c10: RANDOM,
        c07: 'The LFO’s square is drawn with its triangle, on one line into the modulator.',
        c12: PUSH,
        c19: SAME_SUB,
        c20: SAME_SUB,
        trig: TRIGGER,
        c34: TRIGGER,
        c35: 'The clock is drawn straight from the LFO to the arpeggiator.',
        seq: SEQUENCER,
        c37: SEQUENCER,
        c40: SEQUENCER,
        c41: SEQUENCER,
      };

  return {
    synth: variant,
    out: 'out',
    blocks,
    edges,
    jacks,
    audioJacks: ['j.output', 'j.phones', ...(ms1 ? ['j.ext_audio'] : [])],
    omitted,
  };
}
