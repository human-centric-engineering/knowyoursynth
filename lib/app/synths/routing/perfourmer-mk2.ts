/**
 * Vermona PERfourMER MKII signal routing (t-433), projected from its spec
 * (`.context/app/synth-data/perfourmer-mk2/perfourmer-mk2.synth.json`, 0.13.0): block and edge ids are the spec's module
 * and connection ids; switches, levels and jacks are the definition's (`defs/perfourmer-mk2.ts`).
 *
 * The four channels are the same row of blocks, joined by SYNC and FM. LFO INT and FM each send to one place on either
 * side of centre, so their lines carry signal on that side only; LFO INT's sides are the panel's (FRQ left, PWM right),
 * which the spec's notes have the other way round. The edit functions are at the settings `toEngine()` has them at.
 */
import type {
  RoutingBlock,
  RoutingEdge,
  RoutingLevel,
  SynthRouting,
} from '@/lib/app/synths/contract';
import { WHEEL } from '@/lib/app/synths/lib/patch';

type Channel = 1 | 2 | 3 | 4;
const CHANNELS: Channel[] = [1, 2, 3, 4];
/** Each channel's first connection in the spec: the same run of them for each. */
const FIRST: Record<Channel, number> = { 1: 5, 2: 27, 3: 53, 4: 79 };
/** The connection `k` places into channel `ch`'s run (0 = its pitch). */
const cid = (ch: Channel, k: number): string => `c${String(FIRST[ch] + k).padStart(3, '0')}`;

const BEND = 'Pitch bend is added to the note’s own pitch, on the line from the voice management.';
const TOUCH = 'Aftertouch opens the filter on the hardware; the app’s keyboard has no pressure.';
const VELOCITY = 'Velocity to the loudness is an edit function, not on the panel, and is off here.';
const SEND =
  'The same line as the one to the mix: the amplifier’s output, which the OUT socket taps.';
const CLOCK = 'LFO MIDI CLOCK SYNC is an edit function, not on the panel, and is off here.';

function channel(ch: Channel): {
  blocks: RoutingBlock[];
  edges: RoutingEdge[];
  jacks: Record<string, string>;
  omitted: Record<string, string>;
} {
  const p = (s: string): string => `ch${ch}.${s}`;
  const b = (s: string): string => `ch${ch}_${s}`;
  const from = (s: string): string => `ch${ch - 1}_${s}`;
  const half = (id: string, side: 'up' | 'down', pow = 1): RoutingLevel => ({
    id: p(id),
    off: 0,
    side,
    ...(pow === 1 ? {} : { pow }),
  });
  // the first channel has the synth's plain meters, and the envelope stages with them; the others have their own
  const lead = ch === 1;
  const meter = <M extends 'env1' | 'env2' | 'lfo'>(m: M) =>
    ch === 1 ? m : (`ch${ch}:${m}` as const);
  return {
    blocks: [
      {
        id: b('vco'),
        name: `VCO ${ch}`,
        module: 'osc',
        meter: `osc${ch}`,
        controls: [
          p('wave'),
          p('octave'),
          p('tune'),
          p('glide'),
          p('vco_eg_int'),
          p('vco_lfo_int'),
          ...(lead ? [] : [p('sync'), p('fm')]),
        ],
        description: lead
          ? 'Channel 1’s analogue VCO, or white noise in its place. Channel 2 can sync to it.'
          : `Channel ${ch}’s analogue VCO, or white noise in its place. It can sync to channel ${ch - 1}’s, and channel ${ch - 1} can modulate its frequency.`,
        specs: [
          { label: 'Waveforms', value: 'Sine, triangle, square, sawtooth, white noise' },
          { label: 'Octaves', value: "32', 16', 8', 4', HI, LO" },
          { label: 'Tune', value: 'About ±7 semitones' },
        ],
      },
      {
        id: b('mix'),
        name: `Source ${ch}`,
        module: 'mixer',
        passes: true,
        description: `Channel ${ch}’s oscillator and whatever comes in at EXT IN ${ch}, added together on the way to its filter.`,
      },
      {
        id: b('vcf'),
        name: `Filter ${ch}`,
        module: 'filter',
        controls: [p('cutoff'), p('resonance'), p('vcf_eg_int'), p('vcf_lfo_int'), p('track')],
        description: `Channel ${ch}’s resonant low-pass, which whistles on its own past about 3 o’clock.`,
        specs: [
          { label: 'Slope', value: '24 dB per octave' },
          { label: 'Tracking', value: '0, 50 or 100 %' },
        ],
      },
      {
        id: b('eg'),
        name: `Envelope ${ch}`,
        module: 'env',
        meter: meter('env1'),
        ...(lead
          ? {
              stages: {
                attack: p('attack'),
                decay: p('decay'),
                sustain: p('sustain'),
                release: p('release'),
              },
            }
          : {}),
        controls: [p('attack'), p('decay'), p('sustain'), p('release')],
        description: `Channel ${ch}’s ADSR, for its pitch, its cutoff and, with MODE on EG, its loudness. Every new note starts it again.`,
      },
      {
        id: b('genv'),
        name: `Gate envelope ${ch}`,
        module: 'env',
        meter: meter('env2'),
        description: `A fixed on-and-off shape: channel ${ch}’s loudness with MODE on the gate symbol.`,
      },
      {
        id: b('vca'),
        name: `Amplifier ${ch}`,
        module: 'amp',
        controls: [p('vca_mode'), p('volume')],
        description: `Channel ${ch}’s loudness, from its envelope, its gate envelope or, at ON, always open. VOLUME sets what goes to the mix${ch < 4 ? `; channel ${ch + 1}’s FM is taken before it` : ''}.`,
      },
      {
        id: b('out'),
        name: `Pan ${ch}`,
        module: 'out',
        passes: true,
        controls: [p('pan')],
        description: `Channel ${ch} on its way to the stereo mix, through the INSERT return when something is plugged in there.`,
      },
      {
        id: b('lfo'),
        name: `LFO ${ch}`,
        module: 'lfo',
        meter: meter('lfo'),
        controls: [p('lfo_wave'), p('lfo_speed')],
        description: `Channel ${ch}’s low-frequency oscillator, for its pitch, its pulse width and its cutoff.${lead ? '' : ` It can run in step with channel ${ch - 1}’s.`}`,
        specs: [
          { label: 'Waves', value: 'Falling sawtooth or square, sine, sample & hold' },
          { label: 'Speed', value: '0.05 to 250 Hz' },
        ],
      },
    ],
    edges: [
      { id: cid(ch, 0), from: 'voices', to: b('vco'), signal: 'cv', label: 'pitch' },
      {
        id: cid(ch, 2),
        from: b('eg'),
        to: b('vco'),
        signal: 'cv',
        label: 'pitch',
        levels: [{ id: p('vco_eg_int'), off: 0, pow: 2 }],
      },
      {
        id: cid(ch, 3),
        from: b('lfo'),
        to: b('vco'),
        signal: 'cv',
        label: 'pitch',
        levels: [half('vco_lfo_int', 'down', 2)],
      },
      {
        id: cid(ch, 4),
        from: b('lfo'),
        to: b('vco'),
        signal: 'cv',
        label: 'pulse width',
        when: { id: p('wave'), eq: 'square' },
        levels: [half('vco_lfo_int', 'up')],
      },
      {
        id: cid(ch, 5),
        from: 'midi',
        to: b('vco'),
        signal: 'cv',
        label: 'pulse width',
        when: { id: p('wave'), eq: 'square' },
        levels: [WHEEL],
      },
      {
        id: cid(ch, 6),
        from: b('vco'),
        to: b('mix'),
        signal: 'audio',
        when: { id: p('wave'), in: ['sine', 'triangle', 'square', 'saw', 'noise'] },
      },
      { id: cid(ch, 7), from: b('mix'), to: b('vcf'), signal: 'audio' },
      {
        id: cid(ch, 8),
        from: b('eg'),
        to: b('vcf'),
        signal: 'cv',
        label: 'cutoff',
        levels: [{ id: p('vcf_eg_int'), off: 0 }],
      },
      {
        id: cid(ch, 9),
        from: b('lfo'),
        to: b('vcf'),
        signal: 'cv',
        label: 'cutoff',
        levels: [{ id: p('vcf_lfo_int'), pow: 2 }],
      },
      {
        id: cid(ch, 10),
        from: 'voices',
        to: b('vcf'),
        signal: 'cv',
        label: 'key track',
        when: { id: p('track'), in: ['50', '100'] },
      },
      { id: cid(ch, 12), from: b('vcf'), to: b('vca'), signal: 'audio' },
      { id: cid(ch, 13), from: 'voices', to: b('eg'), signal: 'gate' },
      { id: cid(ch, 14), from: 'voices', to: b('genv'), signal: 'gate' },
      {
        id: cid(ch, 15),
        from: b('eg'),
        to: b('vca'),
        signal: 'cv',
        label: 'loudness',
        when: { id: p('vca_mode'), eq: 'eg' },
      },
      {
        id: cid(ch, 17),
        from: b('genv'),
        to: b('vca'),
        signal: 'cv',
        label: 'loudness',
        when: { id: p('vca_mode'), eq: 'gate' },
      },
      {
        id: cid(ch, 19),
        from: b('vca'),
        to: b('out'),
        signal: 'audio',
        levels: [p('volume')],
        breaks: `j.ch${ch}.insert`,
        ownLevels: true,
      },
      { id: cid(ch, 20), from: b('out'), to: 'master', signal: 'audio' },
      ...(lead
        ? []
        : ([
            {
              id: cid(ch, 22),
              from: from('vco'),
              to: b('vco'),
              signal: 'cv',
              label: 'sync',
              when: { id: p('sync'), eq: 'vco' },
            },
            {
              id: cid(ch, 23),
              from: from('lfo'),
              to: b('lfo'),
              signal: 'cv',
              label: 'sync',
              when: { id: p('sync'), eq: 'lfo' },
            },
            {
              id: cid(ch, 24),
              from: from('vca'),
              to: b('vco'),
              signal: 'cv',
              label: 'FM',
              levels: [half('fm', 'down', 2)],
            },
            {
              id: cid(ch, 25),
              from: from('vca'),
              to: b('vcf'),
              signal: 'cv',
              label: 'FM',
              levels: [half('fm', 'up', 2)],
            },
          ] satisfies RoutingEdge[])),
    ],
    jacks: {
      [`j.ch${ch}.ext_in`]: b('mix'),
      [`j.ch${ch}.vco_out`]: b('vco'),
      [`j.ch${ch}.out`]: b('vca'),
      [`j.ch${ch}.insert`]: b('out'),
    },
    omitted: {
      [cid(ch, 1)]: BEND,
      [cid(ch, 11)]: TOUCH,
      [cid(ch, 16)]: VELOCITY,
      [cid(ch, 18)]: SEND,
      [cid(ch, 21)]: CLOCK,
    },
  };
}

const PARTS = CHANNELS.map(channel);
const jacks: Record<string, string> = {
  ...Object.fromEntries(PARTS.flatMap((x) => Object.entries(x.jacks))),
  'j.out_l': 'master',
  'j.out_r': 'master',
  'j.phones': 'master',
};

export const routing: SynthRouting = {
  synth: 'perfourmer-mk2',
  out: 'master',
  blocks: [
    {
      id: 'midi',
      name: 'MIDI in',
      module: 'util',
      symbol: 'midi',
      meter: 'gate',
      description:
        'Notes, the pitch wheel and the mod wheel over MIDI. Here the app’s keyboard plays all four channels, as when they share one MIDI channel.',
      specs: [{ label: 'Pitch bend', value: 'About ±5 semitones' }],
    },
    {
      id: 'test',
      name: 'TRIG and SELECT',
      module: 'mode',
      symbol: 'midi',
      description:
        'Single test notes and short sequences that play a channel with nothing plugged into MIDI IN. Here TRIG runs the sequencer under the panel.',
      specs: [{ label: 'Plays', value: '4 single notes, 12 sequences' }],
    },
    {
      id: 'voices',
      name: 'Playmode',
      module: 'mode',
      controls: ['global.playmode', 'global.master_tune'],
      description:
        'Deals the keys out to the four channels: all together, in turn, in pairs or one note each. MASTER TUNE moves every channel’s pitch.',
      specs: [{ label: 'Voices', value: '1, 2 or 4' }],
    },
    {
      id: 'ref',
      name: '440 Hz',
      module: 'osc',
      controls: ['global.trig_lock'],
      description: 'A steady 440 Hz tone to tune the channels against, with the switch at 440Hz.',
      specs: [{ label: 'Frequency', value: '440 Hz' }],
    },
    ...PARTS.flatMap((x) => x.blocks),
    {
      id: 'master',
      name: 'Master mix',
      module: 'out',
      controls: ['global.master_volume'],
      description:
        'The four panned channels and the 440 Hz tone in stereo, for the main outputs and the headphones. Each channel’s own OUT is taken before it.',
    },
  ],
  edges: [
    { id: 'c001', from: 'midi', to: 'voices', signal: 'cv', label: 'notes' },
    {
      id: 'c002',
      from: 'test',
      to: 'voices',
      signal: 'cv',
      label: 'notes',
      when: { id: 'global.trig_lock', in: ['normal', '440'] },
    },
    {
      id: 'c004',
      from: 'ref',
      to: 'master',
      signal: 'audio',
      when: { id: 'global.trig_lock', eq: '440' },
    },
    ...PARTS.flatMap((x) => x.edges),
  ],
  jacks,
  audioJacks: Object.keys(jacks),
  omitted: {
    clock:
      'The MIDI clock only times the LFOs when their edit function is on, which it is not here.',
    c003: 'The clock is left out, and this line with it.',
    ...Object.fromEntries(PARTS.flatMap((x) => Object.entries(x.omitted))),
  },
};
