/**
 * The Roland SH-5's and Behringer MS-5's signal routing, projected from their specs
 * (`.context/app/synth-data/sh-5/sh-5.synth.json`, `.context/app/synth-data/ms-5/ms-5.synth.json`, 0.13.0), which one
 * build script writes with shared module ids. Block ids are the specs' module ids; switches and levels are the kit's
 * control ids (`defs/sh5-kit.ts`). Edge ids are the SH-5 spec's connection ids, renumbered for the MS-5, whose MIDI
 * connections come between them (`MS5_IDS`).
 *
 * The keyboard CV and trigger inputs, the TRIG input and (on the MS-5) MIDI do nothing here: the keys always play, and
 * EXT never fires. So the specs' `cvin`, `exttrig` and `midi` modules and their connections are left out, and their
 * sockets sit on the keyboard's block. The mixer is one block, as the spec has it, with an edge for each source's
 * destination; the outside input has no block of its own, since its socket feeds the mixer directly.
 */
import type { RoutingEdge, RoutingWhen, SynthRouting } from '@/lib/app/synths/contract';
import type { Variant } from '@/lib/app/synths/defs/sh5-kit';

const eq = (id: string, v: string): RoutingWhen => ({ id, eq: v });
const inn = (id: string, v: string[]): RoutingWhen => ({ id, in: v });
const all = (...w: RoutingWhen[]): RoutingWhen => ({ all: w });
const LFO_SIG: [block: string, v: string][] = [
  ['lfo1', 'saw'],
  ['lfo2', 'sine'],
  ['lfo2', 'square'],
];

/** The SH-5 spec's connection ids as the MS-5 spec numbers them; one the MS-5 lacks maps to null. */
const MS5_IDS: Record<string, string | null> = {
  c03: 'c04',
  c04: 'c05',
  c05: 'c06',
  c06: 'c07',
  c07: 'c08',
  c08: 'c09',
  c09: 'c10',
  c10: 'c11',
  c11: 'c12',
  c12: 'c13',
  c13: 'c14',
  c14: 'c15',
  // the MS-5's guide lists no LFO-1 sawtooth on VCO-1's pulse width
  c15: null,
  c68: 'c69',
  c69: 'c70',
  c70: 'c71',
  c71: 'c72',
  c72: 'c73',
  c73: 'c75',
  c74: 'c76',
  c75: 'c77',
};

function edges(): RoutingEdge[] {
  const e: RoutingEdge[] = [
    { id: 'c01', from: 'kbd', to: 'ctrl', signal: 'cv', label: 'pitch' },
    { id: 'c03', from: 'ctrl', to: 'vco1', signal: 'cv', label: 'pitch' },
    {
      id: 'c04',
      from: 'ctrl',
      to: 'vco2',
      signal: 'cv',
      label: 'pitch',
      when: eq('vco2.kybd', 'on'),
    },
    { id: 'c05', from: 'ctrl', to: 'vcf', signal: 'cv', label: 'cutoff', levels: ['vcf.kybd'] },
    {
      id: 'c06',
      from: 'ctrl',
      to: 'vcf',
      signal: 'cv',
      label: 'bender',
      when: eq('ctrl.bend_dest', 'vcf'),
    },
  ];
  // frequency modulation of each VCO
  const fm = (n: 1 | 2, ids: string[], last: [string, string]) =>
    [...LFO_SIG, last].forEach(([from, v], i) =>
      e.push({
        id: ids[i],
        from,
        to: `vco${n}`,
        signal: 'cv',
        label: 'pitch',
        when: eq(`vco${n}.mod_src`, v),
        levels: [{ id: `vco${n}.mod`, pow: 2 }],
      })
    );
  fm(1, ['c07', 'c08', 'c09', 'c10'], ['sh', 'sh']);
  fm(2, ['c11', 'c12', 'c13', 'c14'], ['adsr', 'adsr']);
  // pulse width
  const pulse1 = eq('vco1.wave', 'pulse');
  (
    [
      ['c15', 'lfo1', 'saw'],
      ['c16', 'lfo2', 'tri'],
      ['c17', 'lfo2', 'square'],
    ] as const
  ).forEach(([id, from, v]) =>
    e.push({
      id,
      from,
      to: 'vco1',
      signal: 'cv',
      label: 'pulse width',
      when: all(pulse1, eq('vco1.pw_src', v)),
      levels: ['vco1.pw'],
    })
  );
  e.push(
    {
      id: 'c18',
      from: 'adsr',
      to: 'vco2',
      signal: 'cv',
      label: 'pulse width',
      when: all(eq('vco2.wave', 'pulse'), eq('vco2.pw_src', 'adsr')),
      levels: ['vco2.pw'],
    },
    {
      id: 'c19',
      from: 'vco1',
      to: 'vco2',
      signal: 'audio',
      label: 'sync',
      when: inn('vco.sync', ['weak', 'strong']),
    },
    { id: 'c20', from: 'lfo1', to: 'sh', signal: 'cv', when: eq('sh.src', 'saw') },
    { id: 'c21', from: 'lfo2', to: 'sh', signal: 'cv', when: eq('sh.src', 'tri') },
    {
      id: 'c22',
      from: 'noise',
      to: 'sh',
      signal: 'cv',
      label: 'random',
      when: eq('sh.src', 'random'),
    },
    {
      id: 'c23',
      from: 'vco1',
      to: 'ring',
      signal: 'audio',
      label: 'X',
      when: eq('ring.x', 'vco1'),
    },
    { id: 'c24', from: 'vco2', to: 'ring', signal: 'audio', label: 'Y', when: eq('ring.y', 'vco2') }
  );
  const shape = eq('ring.y', 'shape');
  (
    [
      ['c25', 'lfo1', 'saw'],
      ['c26', 'lfo2', 'sine'],
      ['c27', 'lfo2', 'square'],
      ['c28', 'noise', 'noise'],
    ] as const
  ).forEach(([id, from, v]) =>
    e.push({
      id,
      from,
      to: 'ring',
      signal: 'audio',
      label: 'Y',
      when: all(shape, eq('ring.shape', v)),
    })
  );
  // into the mixer, and on from it by each source's destination switch
  (
    [
      ['c29', 'noise', 'noise'],
      ['c30', 'vco1', 'vco1'],
      ['c31', 'vco2', 'vco2'],
      ['c32', 'ring', 'ring'],
    ] as const
  ).forEach(([id, from, src]) =>
    e.push({
      id,
      from,
      to: 'mixer',
      signal: 'audio',
      levels: [{ id: `mixer.${src}`, pow: 1.7 }],
    })
  );
  (['noise', 'vco1', 'vco2', 'ring', 'ext'] as const).forEach((src, i) => {
    const n = 33 + i * 3;
    const dest = `mixer.${src}_dest`;
    const level = [{ id: `mixer.${src}`, pow: 1.7 }];
    e.push(
      {
        id: `c${n}`,
        from: 'mixer',
        to: 'vcf',
        signal: 'audio',
        when: inn(dest, ['vcf', 'vcf_bpf']),
        levels: level,
      },
      {
        id: `c${n + 1}`,
        from: 'mixer',
        to: 'bpf',
        signal: 'audio',
        when: inn(dest, ['bpf', 'vcf_bpf']),
        levels: level,
      },
      {
        id: `c${n + 2}`,
        from: 'mixer',
        to: 'vca',
        signal: 'audio',
        when: eq(dest, 'vca'),
        levels: level,
      }
    );
  });
  // the VCF's modulation and envelopes, and the VCA's
  [...LFO_SIG, ['sh', 'sh'] as [string, string]].forEach(([from, v], i) =>
    e.push({
      id: `c${48 + i}`,
      from,
      to: 'vcf',
      signal: 'cv',
      label: 'cutoff',
      when: eq('vcf.mod_src', v),
      // near enough `vcfModOct`'s curve through the guide's marks, which no single power fits: dark at 0, faint low down
      levels: [{ id: 'vcf.mod', pow: 2 }],
    })
  );
  (
    [
      ['ar', 'ar', 52],
      ['fixenv', 'fixed', 54],
      ['adsr', 'adsr', 56],
    ] as const
  ).forEach(([from, v, n]) =>
    e.push(
      {
        id: `c${n}`,
        from,
        to: 'vcf',
        signal: 'cv',
        label: 'cutoff',
        when: eq('vcf.env', v),
        levels: ['vcf.sens'],
      },
      {
        id: `c${n + 1}`,
        from,
        to: 'vca',
        signal: 'cv',
        label: 'loudness',
        when: eq('vca.env', v),
        levels: [{ id: 'vca.hold', off: 10 }],
      }
    )
  );
  e.push(
    { id: 'c58', from: 'vcf', to: 'vca', signal: 'audio' },
    { id: 'c59', from: 'bpf', to: 'vca', signal: 'audio', levels: ['bpf.level'] }
  );
  LFO_SIG.forEach(([from, v], i) =>
    e.push({
      id: `c${60 + i}`,
      from,
      to: 'vca',
      signal: 'cv',
      label: 'tremolo',
      when: eq('vca.mod_src', v),
      levels: ['vca.mod'],
    })
  );
  e.push({
    id: 'c63',
    from: 'vca',
    to: 'pan',
    signal: 'audio',
    levels: [{ id: 'vca.out', pow: 1.7 }],
    breaks: 'j.exprIn',
  });
  // what fires the envelopes, and the keys restarting LFO-2's delay
  (
    [
      ['adsr', 'c64', 'c66', 'c68'],
      ['ar', 'c69', 'c71', 'c73'],
    ] as const
  ).forEach(([to, kb, sh, lfo]) =>
    e.push(
      { id: kb, from: 'kbd', to, signal: 'gate', when: eq(`${to}.trig_src`, 'kybd') },
      {
        id: sh,
        from: 'sh',
        to,
        signal: 'gate',
        label: 'trigger',
        when: eq(`${to}.trig_src`, 'sh'),
      },
      {
        id: lfo,
        from: 'lfo2',
        to,
        signal: 'gate',
        label: 'trigger',
        when: eq(`${to}.trig_src`, 'lfo2'),
      }
    )
  );
  e.push(
    { id: 'c74', from: 'kbd', to: 'fixenv', signal: 'gate' },
    { id: 'c75', from: 'kbd', to: 'lfo2', signal: 'gate', label: 'delay' }
  );
  return e;
}

/** The routing for one of the two panels. */
export function sh5Routing(variant: Variant): SynthRouting {
  const ms5 = variant === 'ms5';
  const id = (c: string): string | null => (ms5 && c in MS5_IDS ? MS5_IDS[c] : c);
  const out: RoutingEdge[] = [];
  for (const e of edges()) {
    const renamed = id(e.id);
    if (renamed) out.push({ ...e, id: renamed });
  }
  const keys = ms5 ? 'Thirty-seven keys' : 'Forty-four keys';
  return {
    synth: ms5 ? 'ms-5' : 'sh-5',
    out: 'pan',
    blocks: [
      {
        id: 'kbd',
        name: 'Keyboard',
        module: 'util',
        symbol: 'midi',
        meter: 'gate',
        description: `${keys} give a pitch voltage and a trigger. Their pitch and trigger also go out of the back for other synthesizers.`,
        specs: [{ label: 'Keys', value: ms5 ? '37' : '44 (F to C)' }],
      },
      {
        id: 'ctrl',
        name: 'Controllers',
        module: 'glide',
        symbol: 'pitch',
        passes: true,
        controls: [
          'ctrl.tune',
          'ctrl.transpose',
          'ctrl.porta_mode',
          'ctrl.porta_time',
          'ctrl.bend_dest',
          'ctrl.bend_range',
        ],
        description:
          'TUNE, TRANSPOSE, portamento and the BENDER lever (here the pitch wheel), on the keyboard’s pitch before it reaches the VCOs and the VCF, or the bender on the cutoff alone.',
        specs: [
          { label: 'Tune', value: ms5 ? '±2 semitones' : '±1.5 semitones' },
          { label: 'Portamento', value: '0 to 6 s, or fixed (20 s)' },
          { label: 'Bender', value: 'Semitone, tone or fifth, or the VCF' },
        ],
      },
      {
        id: 'lfo1',
        name: 'LFO-1',
        module: 'lfo',
        meter: 'lfo2',
        controls: ['lfo1.reverse', 'lfo1.rate'],
        description: 'A sawtooth, falling or (reversed) rising, that restarts with each key.',
        specs: [{ label: 'Rate', value: '0.1 to 20 Hz' }],
      },
      {
        id: 'lfo2',
        name: 'LFO-2',
        module: 'lfo',
        meter: 'lfo',
        controls: ['lfo2.rate', 'lfo2.delay'],
        description:
          'Triangle, sine and square at once, restarting with each key; DELAY TIME holds the sine back after each new note.',
        specs: [
          { label: 'Rate', value: '0.1 to 20 Hz' },
          { label: 'Delay', value: '0 to 4 s, sine only' },
        ],
      },
      {
        id: 'sh',
        name: 'Sample and hold',
        module: 'lfo',
        controls: ['sh.src', 'sh.time', 'sh.lag'],
        description:
          'Samples LFO-1’s sawtooth, LFO-2’s triangle or noise and holds it until the next sample, gliding between them with LAG TIME. Its clock can fire the envelopes.',
        specs: [
          { label: 'Sample time', value: '2 s to 15 ms' },
          { label: 'Lag', value: ms5 ? '0 to 0.5 s' : '0 to 0.5 s (the MS-5’s figure)' },
        ],
      },
      {
        id: 'noise',
        name: 'Noise',
        module: 'osc',
        symbol: 'noise',
        controls: ['noise.colour'],
        description: 'White or pink noise.',
      },
      {
        id: 'vco1',
        name: 'VCO-1',
        module: 'osc',
        meter: 'osc1',
        controls: [
          'vco1.range',
          'vco1.pitch',
          'vco1.wave',
          'vco1.pw_src',
          'vco1.pw',
          'vco1.mod_src',
          'vco1.mod',
          'vco.sync',
        ],
        description:
          'Triangle, sawtooth, square or a pulse of 50 to 97 %, set by hand or swept by an LFO. Its SYNC switch locks VCO-2 to it.',
        specs: [
          { label: 'Range', value: '32′ to 2′' },
          { label: 'Pitch', value: '±7 semitones' },
        ],
      },
      {
        id: 'vco2',
        name: 'VCO-2',
        module: 'osc',
        meter: 'osc2',
        controls: [
          'vco2.range',
          'vco2.pitch',
          'vco2.wave',
          'vco2.pw_src',
          'vco2.pw',
          'vco2.mod_src',
          'vco2.mod',
          'vco2.kybd',
        ],
        description:
          'The second oscillator, whose pitch and pulse width the ADSR can sweep, and which can hold one pitch whatever key is played.',
        specs: [
          { label: 'Range', value: '32′ to 2′' },
          { label: 'Pitch', value: '±7 semitones' },
        ],
      },
      {
        id: 'ring',
        name: 'Ring modulator',
        module: 'mixer',
        passes: true,
        controls: ['ring.x', 'ring.y', 'ring.shape'],
        description: 'X (VCO-1 or the outside input) times Y (VCO-2, an LFO shape or noise).',
      },
      {
        id: 'mixer',
        name: 'Mixer',
        module: 'mixer',
        passes: true,
        controls: [
          'mixer.noise',
          'mixer.noise_dest',
          'mixer.vco1',
          'mixer.vco1_dest',
          'mixer.vco2',
          'mixer.vco2_dest',
          'mixer.ring',
          'mixer.ring_dest',
          'mixer.ext',
          'mixer.ext_dest',
          'ext.level',
        ],
        description:
          'Five levels, each sent through the VCF, the band-pass filter, both, or straight to the VCA by its own switch.',
      },
      {
        id: 'vcf',
        name: 'VCF',
        module: 'filter',
        passes: true,
        controls: [
          'vcf.mode',
          'vcf.cutoff',
          'vcf.res',
          'vcf.kybd',
          'vcf.env',
          'vcf.sens',
          'vcf.mod_src',
          'vcf.mod',
        ],
        description:
          'Low-pass, band-pass or high-pass, with resonance that oscillates above 8, moved by the keys, an envelope and an LFO or the sample and hold.',
        specs: [
          { label: 'Cutoff', value: ms5 ? '35 Hz to 20 kHz' : '20 Hz to 20 kHz' },
          {
            label: 'Slopes',
            value: ms5
              ? '4-pole low-pass, 1-pole high-pass'
              : '4-pole low-pass, 1-pole high-pass (the MS-5’s figure)',
          },
        ],
      },
      {
        id: 'bpf',
        name: 'Band pass filter',
        module: 'filter',
        passes: true,
        controls: ['bpf.freq', 'bpf.res', 'bpf.level'],
        description:
          'A band-pass filter beside the VCF, with no modulation, whose LEVEL balances it against the VCF.',
        specs: [{ label: 'Frequency', value: '100 Hz to 10 kHz' }],
      },
      {
        id: 'ar',
        name: 'AR envelope',
        module: 'env',
        meter: 'env1',
        controls: ['ar.trig_src', 'ar.attack', 'ar.release'],
        stages: { attack: 'ar.attack', release: 'ar.release' },
        description:
          'Rises, holds at the top while it is fired, and falls away: the ADSR with decay and sustain at 10.',
        specs: [
          { label: 'Attack', value: ms5 ? '0 to 10 s' : '0 to 7 s' },
          { label: 'Release', value: '0 to 15 s' },
        ],
      },
      {
        id: 'adsr',
        name: 'ADSR envelope',
        module: 'env',
        meter: 'env2',
        controls: ['adsr.trig_src', 'adsr.attack', 'adsr.decay', 'adsr.sustain', 'adsr.release'],
        stages: {
          attack: 'adsr.attack',
          decay: 'adsr.decay',
          sustain: 'adsr.sustain',
          release: 'adsr.release',
        },
        description:
          'Attack, decay, sustain and release, for the VCF, the VCA and VCO-2’s pitch and pulse width.',
        specs: [
          { label: 'Attack', value: ms5 ? '0 to 10 s' : '0 to 7 s' },
          { label: 'Decay', value: ms5 ? '0 to 15 s' : '0 to 15 s (the MS-5’s figure)' },
          { label: 'Release', value: '0 to 15 s' },
        ],
      },
      {
        id: 'fixenv',
        name: 'Fixed envelope',
        module: 'env',
        symbol: 'env',
        description:
          'A slow swell and fade with no controls, which the VCF and the VCA can choose instead of the AR or the ADSR. Its times are this app’s own.',
      },
      {
        id: 'vca',
        name: 'VCA',
        module: 'amp',
        passes: true,
        controls: ['vca.env', 'vca.hold', 'vca.mod_src', 'vca.mod'],
        description:
          'Shaped by the envelope its switch picks, with tremolo; HOLD opens it with no key, weakening both as it rises.',
      },
      {
        id: 'pan',
        name: 'Panning and outputs',
        module: 'out',
        passes: true,
        controls: ['vca.out', 'vca.pan', 'out.level', 'out.phones'],
        description: ms5
          ? 'OUT LEVEL, after the expression loop; PANNING between the left and right outputs, their level switch, and the headphones.'
          : 'OUT LEVEL, after the expression loop; PANNING between the stereo outputs, the mono output, their level switch, and the headphones.',
      },
    ],
    edges: out,
    jacks: {
      'j.kvOut': 'kbd',
      'j.kvIn': 'kbd',
      'j.ktOut': 'kbd',
      'j.ktIn': 'kbd',
      'j.trigIn': 'kbd',
      'j.audioIn': 'mixer',
      'j.pedVcf': 'vcf',
      'j.pedVco': 'ctrl',
      'j.exprOut': 'vca',
      'j.exprIn': 'pan',
      'j.outR': 'pan',
      'j.outL': 'pan',
      ...(ms5 ? {} : { 'j.outMono': 'pan' }),
      'j.phones': 'pan',
    },
    audioJacks: [
      'j.audioIn',
      'j.exprOut',
      'j.exprIn',
      'j.outR',
      'j.outL',
      ...(ms5 ? [] : ['j.outMono']),
      'j.phones',
    ],
    omitted: {
      cvin: 'The keyboard voltage and trigger inputs do nothing here: the keys always play.',
      exttrig: 'Nothing reaches the TRIG input here, so EXT never fires the envelopes.',
      ...(ms5
        ? {
            midi: 'MIDI and USB: the app plays the keys itself.',
            c03: 'MIDI does nothing here.',
            c68: 'MIDI does nothing here.',
            c74: 'MIDI does nothing here.',
            c71: 'The keyboard trigger input does nothing here.',
            c73: 'Nothing reaches the TRIG input here.',
          }
        : {
            c70: 'The keyboard trigger input does nothing here.',
            c72: 'Nothing reaches the TRIG input here.',
          }),
      c02: 'The keyboard voltage input does nothing here.',
      c65: 'The keyboard trigger input does nothing here.',
      c67: 'Nothing reaches the TRIG input here.',
    },
  };
}
