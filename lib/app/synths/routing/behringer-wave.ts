/**
 * Behringer WAVE signal routing, projected from its spec
 * (`.context/app/synth-data/behringer-wave/behringer-wave.synth.json`, 0.13.0): block and edge ids are the spec's module
 * and connection ids; switches and levels are the definition's (`defs/behringer-wave.ts`). It has no patch points, so
 * the routing places no jacks.
 *
 * The spec models one group's voice and the WAVE plays two, so one builder draws both: group A under the spec's own ids,
 * group B under the same ids with `b_` in front. They share the keyboard, the sequencer and the output. KEYB and GROUP
 * decide which of them sounds, so each group's way out holds only while it plays. The engine reports one voice:
 * group A's, group B's when KEYB plays B alone, and in a split the side of the last key. Only group A's blocks carry the
 * meters, since a block's meter cannot change with the keys, so a bass key in a split moves A's (as on the JP-8080).
 *
 * Edges with a letter after the spec's number are its connection to the second oscillator, which the definition wires
 * the same way: the spec draws the wave routes to the main one only. The `ring` block and the edges `x…` are derived
 * too: SW 5's product, the wheel's own routes, the key balance (KL), and the arpeggiators taking the held keys.
 * Waves 60 to 63 stand still, so nothing moves an oscillator on one of them.
 */
import type {
  RoutingBlock,
  RoutingEdge,
  RoutingLevel,
  RoutingWhen,
  SynthRouting,
} from '@/lib/app/synths/contract';
import { WHEEL } from '@/lib/app/synths/lib/patch';

type Group = 'a' | 'b';

const range = (from: number, to: number): number[] =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);
/** The waves of a table that modulation moves: all but the four plain ones at its end. */
const MOVING = range(0, 59);
/** MOD's arpeggiators. */
const ARPS: RoutingWhen = { id: 'seq.mod', in: [...range(11, 15), ...range(21, 25)] };
const ENV_TIMES = { label: 'Times', value: '0–10 on the knobs (about 1 ms to 20 s here)' };

/** One group's blocks and edges. */
function group(g: Group): { blocks: RoutingBlock[]; edges: RoutingEdge[] } {
  const lead = g === 'a';
  const b = (x: string): string => (lead ? x : `b_${x}`);
  const k = (x: string): string => `${g}.${x}`;
  const G = lead ? 'Group A' : 'Group B';
  const is = (ctl: string, ...values: (string | number)[]): RoutingWhen => ({
    id: k(ctl),
    in: values,
  });
  const sounds: RoutingWhen = {
    any: [
      { id: 'kbd.keyb', in: lead ? [1, ...range(4, 9)] : [1, ...range(4, 8)] },
      {
        all: [
          { id: 'kbd.keyb', in: [0, 2, 3] },
          { id: 'kbd.group', eq: g },
        ],
      },
    ],
  };
  const mainMoves = is('wave', ...MOVING);
  /** The sub on SW 0 plays the main's wave, and on SW 1, 2, 4 and 5 its own. */
  const subMoves: RoutingWhen = {
    any: [
      { all: [is('sw', 0), mainMoves] },
      { all: [is('sw', 1, 2, 4, 5), is('subWave', ...MOVING)] },
    ],
  };
  const subByEnv1: RoutingWhen = { all: [is('sw', 0, 1, 4, 5), subMoves] };
  const subByEnv3: RoutingWhen = { all: [is('sw', 2), subMoves] };
  const both = (...w: RoutingWhen[]): RoutingWhen => ({ all: w });
  const ringOn = is('sw', 5);
  const eoOn = is('eo', ...range(1, 9));
  const env3Pitch: RoutingLevel[] = [{ id: k('e3att'), off: 5 }];
  const cv = (
    id: string,
    from: string,
    to: string,
    label: string,
    when?: RoutingWhen,
    levels?: RoutingLevel[]
  ): RoutingEdge => ({
    id: b(id),
    from,
    to: b(to),
    signal: 'cv',
    label,
    ...(when ? { when } : {}),
    ...(levels ? { levels } : {}),
  });
  /** One source on both oscillators' waves. */
  const waves = (
    id: string,
    from: string,
    label: string,
    when: RoutingWhen,
    levels?: RoutingLevel[]
  ): RoutingEdge[] => [
    cv(id, from, 'osc_main', label, both(when, mainMoves), levels),
    cv(`${id}s`, from, 'osc_sub', label, both(when, subMoves), levels),
  ];
  return {
    blocks: [
      {
        id: b('osc_main'),
        name: `${G} main oscillator`,
        module: 'osc',
        ...(lead ? { meter: 'osc1' as const } : {}),
        controls: [k('table'), k('wave'), k('uw'), k('semit')],
        description:
          'A digital oscillator reading one of the 64 waves of the wavetable. WAVES-OSC picks the wave it starts from, and the envelopes, the LFO, the keys and the wheels can move it.',
        specs: [
          { label: 'Wavetables', value: '30 factory (64 waves each); 64 user' },
          { label: 'Waves 60–63', value: 'Saw, pulse, square, triangle' },
        ],
      },
      {
        id: b('osc_sub'),
        name: `${G} sub oscillator`,
        module: 'osc',
        ...(lead ? { meter: 'osc2' as const } : {}),
        controls: [k('sw'), k('subWave'), k('detu')],
        description:
          'A second digital oscillator on the same wavetable. SW makes it follow the main, play its own waves, sync the main, ring-modulate it or turn into noise, or switches it off.',
        specs: [
          { label: 'Detune', value: 'Four slight steps, +5 and +12, +24, −12, −24 semitones' },
        ],
      },
      {
        id: b('ring'),
        name: `${G} ring modulator`,
        module: 'osc',
        description: 'The main oscillator times the sub, at SW 5.',
      },
      {
        id: b('dac'),
        name: `${G} digital sum`,
        module: 'mixer',
        passes: true,
        description:
          'The two oscillators added together digitally and turned into an analogue signal. There are no level controls.',
      },
      {
        id: b('vcf'),
        name: `${G} filter`,
        module: 'filter',
        controls: [k('cutoff'), k('res'), k('kf'), k('mf'), k('vf'), k('tf')],
        description:
          'An analogue low-pass, 24 dB an octave, resonant enough to whistle on its own.',
        specs: [
          { label: 'Chip', value: 'V2044A, a clone of the SSM2044' },
          { label: 'Slope', value: '24 dB per octave' },
        ],
      },
      {
        id: b('env1'),
        name: `${G} envelope 1`,
        module: 'env',
        ...(lead
          ? {
              meter: 'env1' as const,
              stages: { attack: k('e1a'), decay: k('e1d'), sustain: k('e1s'), release: k('e1r') },
            }
          : {}),
        controls: [k('e1a'), k('e1d'), k('e1s'), k('e1r'), k('env1Vcf'), k('env1Wave')],
        description:
          'An ADSR that opens the filter and sweeps the wavetable, each by its own depth.',
        specs: [ENV_TIMES],
      },
      {
        id: b('vca'),
        name: `${G} amplifier`,
        module: 'amp',
        controls: [k('level'), k('ml'), k('vl'), k('kl'), k('tl')],
        description:
          'The analogue amplifier. Envelope 2 opens it, and ENV 2 → LOUDNESS sets the group’s level.',
      },
      {
        id: b('env2'),
        name: `${G} envelope 2`,
        module: 'env',
        ...(lead
          ? {
              meter: 'env2' as const,
              stages: { attack: k('e2a'), decay: k('e2d'), sustain: k('e2s'), release: k('e2r') },
            }
          : {}),
        controls: [k('e2a'), k('e2d'), k('e2s'), k('e2r')],
        description: 'An ADSR on the loudness of each note.',
        specs: [ENV_TIMES],
      },
      {
        id: b('env3'),
        name: `${G} envelope 3`,
        module: 'env',
        controls: [k('e3a'), k('e3d'), k('e3att'), k('eo'), k('es')],
        description:
          'Attack and decay only, up or down on the pitch of either oscillator, or through the sub’s waves at SW 2.',
        specs: [ENV_TIMES],
      },
      {
        id: b('lfo'),
        name: `${G} LFO`,
        module: 'lfo',
        ...(lead ? { meter: 'lfo' as const } : {}),
        controls: [k('lfoDelay'), k('lfoWave'), k('lfoRate'), k('mo'), k('ms'), k('mw')],
        description:
          'Fades in after each key and moves the waves, the filter, the loudness or the pitch, as the Digital and Tuning pages set.',
        specs: [
          { label: 'Waveforms', value: 'Triangle, ramp, sawtooth, square' },
          { label: 'Rate', value: '0.2 to 12 Hz' },
          { label: 'Delay', value: 'Up to 10 s' },
        ],
      },
    ],
    edges: [
      cv('c02', 'kbd', 'osc_main', 'note'),
      cv('c03', 'kbd', 'osc_sub', 'note'),
      cv('c04', 'kbd', 'osc_main', 'pitch bend', is('bd', 1, 5, 6)),
      cv('c04s', 'kbd', 'osc_sub', 'pitch bend', is('bd', 1, 4, 5, 6)),
      cv('c05', b('lfo'), 'osc_main', 'vibrato', is('mo', 'on'), [WHEEL]),
      cv('c06', b('lfo'), 'osc_sub', 'vibrato', is('ms', 'on'), [WHEEL]),
      cv('c07', b('env3'), 'osc_main', 'pitch', eoOn, env3Pitch),
      cv('c08', b('env3'), 'osc_sub', 'pitch', is('es', 'on'), env3Pitch),
      cv('c09', b('env1'), 'osc_main', 'waves', mainMoves, [k('env1Wave')]),
      cv('c09s', b('env1'), 'osc_sub', 'waves', subByEnv1, [k('env1Wave')]),
      cv('c10', b('env3'), 'osc_sub', 'waves', subByEnv3, [k('e3att')]),
      ...waves('c11', b('lfo'), 'waves', is('mw', ...range(3, 9))),
      ...waves('x11w', b('lfo'), 'waves, by the wheel', is('mw', 1), [WHEEL]),
      ...waves('x11m', 'kbd', 'waves, by the wheel', is('mw', 2), [WHEEL]),
      ...waves('c12', 'kbd', 'waves, by key', is('kw', ...range(1, 7))),
      ...waves('x12b', 'kbd', 'waves, by the bender', is('bd', 3, 6, 7)),
      {
        id: b('c14'),
        from: b('osc_sub'),
        to: b('osc_main'),
        signal: 'audio',
        label: 'sync',
        when: is('sw', 4),
      },
      { id: b('c15'), from: b('osc_main'), to: b('dac'), signal: 'audio' },
      {
        id: b('c16'),
        from: b('osc_sub'),
        to: b('dac'),
        signal: 'audio',
        when: is('sw', 0, 1, 2, 4),
      },
      {
        id: b('c16n'),
        from: b('osc_sub'),
        to: b('dac'),
        signal: 'audio',
        label: 'noise',
        when: is('sw', 6),
        levels: [k('subWave')],
      },
      { id: b('x16m'), from: b('osc_main'), to: b('ring'), signal: 'audio', when: ringOn },
      { id: b('x16s'), from: b('osc_sub'), to: b('ring'), signal: 'audio', when: ringOn },
      { id: b('x16r'), from: b('ring'), to: b('dac'), signal: 'audio', when: ringOn },
      { id: b('c17'), from: b('dac'), to: b('vcf'), signal: 'audio' },
      cv('c18', b('env1'), 'vcf', 'cutoff', undefined, [k('env1Vcf')]),
      cv('c19', 'kbd', 'vcf', 'key follow', is('kf', ...range(1, 7))),
      cv('c20', b('lfo'), 'vcf', 'cutoff', is('mf', ...range(4, 9))),
      cv('x20w', b('lfo'), 'vcf', 'cutoff, by the wheel', is('mf', 1), [WHEEL]),
      cv('x20m', 'kbd', 'vcf', 'cutoff, by the wheel', is('mf', 2), [WHEEL]),
      cv('x20b', 'kbd', 'vcf', 'cutoff, by the bender', is('bd', 2, 5, 7)),
      cv('c22', 'kbd', 'vcf', 'velocity', is('vf', 'low', 'medium', 'high')),
      cv('c23', 'kbd', 'vcf', 'emphasis, by the wheel', is('mf', 3), [WHEEL]),
      { id: b('c24'), from: b('vcf'), to: b('vca'), signal: 'audio' },
      cv('c25', b('env2'), 'vca', 'loudness'),
      cv('c26', b('lfo'), 'vca', 'tremolo', is('ml', 'on')),
      cv('c27', 'kbd', 'vca', 'velocity', is('vl', 'low', 'medium', 'high')),
      cv('x27', 'kbd', 'vca', 'key balance', is('kl', 0, 1, 2, 3, 5, 6, 7)),
      { id: b('c30'), from: 'kbd', to: b('env1'), signal: 'gate' },
      { id: b('c31'), from: 'kbd', to: b('env2'), signal: 'gate' },
      { id: b('c32'), from: 'kbd', to: b('env3'), signal: 'gate' },
      { id: b('x32'), from: 'kbd', to: b('lfo'), signal: 'gate', label: 'delay' },
      {
        id: b('c33'),
        from: b('vca'),
        to: 'out',
        signal: 'audio',
        label: lead ? 'group A' : 'group B',
        when: sounds,
        levels: [
          { id: k('level'), pow: 1.7 },
          { id: 'out.volume', pow: 1.7 },
        ],
      },
    ],
  };
}

const a = group('a');
const b = group('b');

export const routing: SynthRouting = {
  synth: 'behringer-wave',
  out: 'out',
  blocks: [
    {
      id: 'kbd',
      name: 'Keyboard and the two groups',
      module: 'mode',
      symbol: 'midi',
      meter: 'gate',
      controls: [
        'kbd.keyb',
        'kbd.splt',
        'kbd.group',
        'sys.tune',
        'a.kw',
        'a.bd',
        'a.bi',
        'a.tw',
        'a.tm',
        'b.kw',
        'b.bd',
        'b.bi',
        'b.tw',
        'b.tm',
      ],
      description:
        'KEYB sends each key to one group, to both, or to B below the split and A from it, and shares out the eight voices. It sends pitch, velocity and both wheels too.',
      specs: [
        { label: 'Voices', value: '8' },
        { label: 'Keys', value: '49, with velocity and channel aftertouch' },
        { label: 'Groups', value: 'A and B' },
      ],
    },
    {
      id: 'seq',
      name: 'Arpeggiators and sequencer',
      module: 'mode',
      controls: ['seq.mod', 'seq.div', 'seq.bpm', 'seq.gat'],
      description:
        'The two arpeggiators play the held keys one after another. The hardware’s own step sequencer is not modelled.',
      specs: [
        { label: 'Modes', value: 'Up, down, up/down, random, moving' },
        { label: 'Tempo', value: '40 to 240 BPM' },
      ],
    },
    ...a.blocks,
    ...b.blocks,
    {
      id: 'out',
      name: 'Outputs',
      module: 'out',
      controls: ['out.basis', 'out.volume'],
      description:
        'MASTER VOLUME sets the main outputs and the headphones. BASIS spreads the notes between left and right on the hardware; the app’s voices are mono.',
      specs: [{ label: 'Outputs', value: 'Channels 1 and 2, eight voice outputs, headphones' }],
    },
  ],
  edges: [
    { id: 'x01', from: 'kbd', to: 'seq', signal: 'cv', label: 'held keys', when: ARPS },
    { id: 'c01', from: 'seq', to: 'kbd', signal: 'cv', label: 'notes', when: ARPS },
    ...a.edges,
    ...b.edges,
  ],
  jacks: {},
  omitted: {
    c13: 'Aftertouch to the waves: the app’s keyboard sends none.',
    c21: 'Aftertouch to the filter: the app’s keyboard sends none.',
    c28: 'The wheel to the LFO’s depth: drawn as levels on the LFO’s own edges (`c05`, `c06`, `x11w`, `x20w`).',
    c29: 'The expression pedal: the app has none.',
  },
};
