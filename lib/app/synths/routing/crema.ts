/**
 * Waldorf Crema signal routing, projected from its spec (`.context/app/synth-data/crema/crema.synth.json`, 0.13.0): block
 * and edge ids are the spec's module and connection ids; switches, levels and controls are the definition's
 * (`defs/crema.ts`). The Crema has no patch points, so the routing places no jacks.
 *
 * Notes reach the two engines straight from MIDI or through the arpeggiator (`c001`, `c006`, `c007`), and the router
 * sends each its pitch and gate, both on every key or either side of the split (`c009`–`c012`). The Texture engine's
 * type makes the sound; the Animate LFO, the vibrato, the Wave or Mod envelope and Flavour move it (`c013`–`c016`),
 * and the wavetable types go through their filter, moved by the cutoff LFO and the Filter envelope (`c026`–`c028`).
 * It then goes through the ensemble to the Texture mix (`c029`, `c030`). Lines' envelope opens it into the Lines mix
 * (`c031`, `c032`). Each mix goes to Effect, to the shimmer reverb or straight out by its Send To (`c033`–`c035`,
 * `c037`–`c039`), and Effect feeds the reverb in series or goes out beside it in parallel (`c041`–`c043`). The engines
 * are mono here, so the right channel's copies of the output edges are left out and the left's stand for both.
 */
import type { RoutingEdge, RoutingWhen, SynthRouting } from '@/lib/app/synths/contract';
import { WHEEL } from '@/lib/app/synths/lib/patch';

const WT = Array.from({ length: 17 }, (_, i) => `wt${i + 1}`);
const FM = Array.from({ length: 6 }, (_, i) => `fm${i + 1}`);
const IS_WT: RoutingWhen = { id: 'tex.type', in: WT };
const ARP_ON: RoutingWhen = { id: 'arp.mode', eq: 'arp' };
const BY_WHEEL: RoutingWhen = {
  any: [
    { id: 'tex.ani_by', eq: 'mw' },
    { id: 'tex.vib_by', eq: 'mw' },
    { all: [IS_WT, { id: 'tex.cut_by', eq: 'mw' }] },
  ],
};

const edges: RoutingEdge[] = [
  { id: 'c001', from: 'midi', to: 'arp', signal: 'gate', when: ARP_ON },
  { id: 'c004', from: 'clock', to: 'arp', signal: 'gate', label: 'tempo', when: ARP_ON },
  {
    id: 'c006',
    from: 'midi',
    to: 'route',
    signal: 'gate',
    when: { id: 'arp.mode', in: ['off', 'seq'] },
  },
  { id: 'c007', from: 'arp', to: 'route', signal: 'gate', when: ARP_ON },
  { id: 'c009', from: 'route', to: 'tex', signal: 'cv', label: 'pitch' },
  { id: 'c010', from: 'route', to: 'tex_env', signal: 'gate' },
  { id: 'c011', from: 'route', to: 'lines', signal: 'cv', label: 'pitch' },
  { id: 'c012', from: 'route', to: 'lines_env', signal: 'gate' },
  {
    id: 'c013',
    from: 'tex_mod',
    to: 'tex',
    signal: 'cv',
    label: 'Animate',
    when: { id: 'tex.ani_by', in: ['fixed', 'mw'] },
    levels: ['tex.animate'],
  },
  {
    id: 'c014',
    from: 'tex_mod',
    to: 'tex',
    signal: 'cv',
    label: 'vibrato',
    when: { id: 'tex.vib_by', in: ['fixed', 'mw'] },
    levels: ['tex.vib_depth'],
  },
  {
    id: 'c015',
    from: 'tex_env',
    to: 'tex',
    signal: 'cv',
    label: 'Wave / Mod env',
    when: { id: 'tex.type', in: [...WT, ...FM] },
    levels: [{ id: 'tex.depth', off: 0 }],
  },
  {
    id: 'c016',
    from: 'flavour',
    to: 'tex',
    signal: 'cv',
    label: 'drift',
    levels: ['flavour.amount'],
  },
  {
    id: 'c017',
    from: 'flavour',
    to: 'lines',
    signal: 'cv',
    label: 'drift',
    levels: ['flavour.amount'],
  },
  { id: 'c018', from: 'tex_env', to: 'tex', signal: 'cv', label: 'Amp env' },
  {
    id: 'c021',
    from: 'midi',
    to: 'tex',
    signal: 'cv',
    label: 'bend',
    levels: [{ id: 'tex.bend_range', off: 0 }],
  },
  {
    id: 'c022',
    from: 'midi',
    to: 'lines',
    signal: 'cv',
    label: 'bend',
    levels: [{ id: 'lines.bend_range', off: 0 }],
  },
  {
    id: 'c023',
    from: 'midi',
    to: 'tex_mod',
    signal: 'cv',
    label: 'mod wheel',
    when: BY_WHEEL,
    levels: [WHEEL],
  },
  {
    id: 'c025',
    from: 'midi',
    to: 'lines',
    signal: 'cv',
    label: 'mod wheel',
    levels: [WHEEL, 'lines.vibrato'],
  },
  { id: 'c026', from: 'tex', to: 'tex_flt', signal: 'audio' },
  {
    id: 'c027',
    from: 'tex_mod',
    to: 'tex_flt',
    signal: 'cv',
    label: 'cutoff',
    when: { all: [IS_WT, { id: 'tex.cut_by', in: ['fixed', 'mw'] }] },
    levels: ['tex.cut_depth'],
  },
  {
    id: 'c028',
    from: 'tex_env',
    to: 'tex_flt',
    signal: 'cv',
    label: 'Filter env',
    when: IS_WT,
    levels: [{ id: 'tex.filter_env', off: 0 }],
  },
  { id: 'c029', from: 'tex_flt', to: 'ens', signal: 'audio' },
  { id: 'c030', from: 'ens', to: 'tex_mix', signal: 'audio' },
  { id: 'c031', from: 'lines_env', to: 'lines', signal: 'cv' },
  { id: 'c032', from: 'lines', to: 'lines_mix', signal: 'audio' },
  {
    id: 'c033',
    from: 'tex_mix',
    to: 'fx1',
    signal: 'audio',
    when: { id: 'tex.send', eq: 'fx1' },
    levels: ['tex_mix.volume'],
  },
  {
    id: 'c034',
    from: 'tex_mix',
    to: 'fx2',
    signal: 'audio',
    when: {
      any: [
        { id: 'tex.send', eq: 'fx2' },
        {
          all: [
            { id: 'tex.send', eq: 'fx1' },
            { id: 'fx.routing', eq: 'parallel' },
          ],
        },
      ],
    },
    levels: ['tex_mix.volume'],
  },
  {
    id: 'c035',
    from: 'tex_mix',
    to: 'out',
    signal: 'audio',
    label: 'direct',
    when: { id: 'tex.send', eq: 'direct' },
    levels: ['tex_mix.volume'],
  },
  {
    id: 'c037',
    from: 'lines_mix',
    to: 'fx1',
    signal: 'audio',
    when: { id: 'lines.send', eq: 'fx1' },
    levels: ['lines_mix.volume'],
  },
  {
    id: 'c038',
    from: 'lines_mix',
    to: 'fx2',
    signal: 'audio',
    when: {
      any: [
        { id: 'lines.send', eq: 'fx2' },
        {
          all: [
            { id: 'lines.send', eq: 'fx1' },
            { id: 'fx.routing', eq: 'parallel' },
          ],
        },
      ],
    },
    levels: ['lines_mix.volume'],
  },
  {
    id: 'c039',
    from: 'lines_mix',
    to: 'out',
    signal: 'audio',
    label: 'direct',
    when: { id: 'lines.send', eq: 'direct' },
    levels: ['lines_mix.volume'],
  },
  {
    id: 'c041',
    from: 'fx1',
    to: 'fx2',
    signal: 'audio',
    when: { id: 'fx.routing', eq: 'serial' },
  },
  {
    id: 'c042',
    from: 'fx1',
    to: 'out',
    signal: 'audio',
    when: { id: 'fx.routing', eq: 'parallel' },
  },
  { id: 'c043', from: 'fx2', to: 'out', signal: 'audio' },
];

export const routing: SynthRouting = {
  synth: 'crema',
  out: 'out',
  blocks: [
    {
      id: 'midi',
      name: 'MIDI / USB',
      module: 'mode',
      symbol: 'midi',
      meter: 'gate',
      controls: ['tex.velo_sens', 'lines.velo_sens'],
      description:
        'Notes, velocity, the pitch wheel and the mod wheel, from MIDI or USB: the Crema has no keyboard. Here the app’s keyboard and MIDI input play it. Each engine’s Velo Sens sets how hard a key must be struck on the hardware; the app plays both engines at one loudness, so it is not modelled.',
      specs: [{ label: 'Inputs', value: '3.5 mm TRS MIDI, USB-C' }],
    },
    {
      id: 'clock',
      name: 'Tempo',
      module: 'mode',
      symbol: 'util',
      controls: ['arp.bpm'],
      description: 'The tempo the arpeggiator follows: the Arp page’s BPM, 120 by default.',
    },
    {
      id: 'arp',
      name: 'Arpeggiator',
      module: 'mode',
      symbol: 'util',
      controls: ['arp.mode', 'arp.step', 'arp.direction', 'arp.octaves', 'arp.gate', 'arp.swing'],
      description:
        'Plays the held notes one after another at the step length, up, down, both ways or at random, through one to four octaves. Here it plays both engines, and straight.',
      specs: [
        { label: 'Orders', value: 'Up, Down, Up-Down, Down-Up, Random' },
        { label: 'Range', value: '1 to 4 octaves' },
      ],
    },
    {
      id: 'route',
      name: 'Engine routing and split',
      module: 'mode',
      symbol: 'util',
      controls: ['route.split', 'tex.transpose', 'lines.transpose'],
      description:
        'Every note goes to both engines, or with a split set, Texture below the split note and Lines from it up. Each engine has its own transpose. MIDI channels, Min and Max Note and velocity are not modelled.',
      specs: [{ label: 'Voices', value: '8 per engine (Streichfett up to 128)' }],
    },
    {
      id: 'flavour',
      name: 'Flavour',
      module: 'mod',
      symbol: 'mod',
      controls: ['flavour.amount'],
      description:
        'Small structured variations to each note, mostly its wave position and pitch. Here a slow random wander of both engines’ pitch.',
    },
    {
      id: 'tex',
      name: 'Texture engine',
      module: 'osc',
      meter: 'osc1',
      controls: [
        'tex.type',
        'tex.variation',
        'tex.depth',
        'tex.octave',
        'tex.semi',
        'tex.feedback',
        'tex.bend_range',
      ],
      description:
        'One of 24 types: the Streichfett string machine (Variation morphs Violin to Choir; Depth a phaser), 17 wavetables (Variation the start position) or six four-operator FM types (Variation the FM amount, with feedback).',
      specs: [
        { label: 'Types', value: '1 Streichfett, 17 wavetables, 6 FM' },
        { label: 'Registrations', value: 'Violin, Viola, Cello, Brass, Organ, Choir' },
      ],
    },
    {
      id: 'tex_mod',
      name: 'Texture modulators',
      module: 'lfo',
      meter: 'lfo',
      controls: [
        'tex.animate',
        'tex.ani_speed',
        'tex.ani_by',
        'tex.ani_wave',
        'tex.vib_depth',
        'tex.vib_speed',
        'tex.vib_by',
        'tex.cut_depth',
        'tex.cut_speed',
        'tex.cut_by',
        'tex.cut_wave',
      ],
      description:
        'The Animate LFO, which sweeps the registrations, the wavetable or the FM amount; a vibrato; and for the wavetables a cutoff LFO. Each runs fixed or is brought in by the mod wheel; on aftertouch it does nothing here.',
      specs: [{ label: 'Speeds', value: '0.05 to 40 Hz' }],
    },
    {
      id: 'tex_flt',
      name: 'Texture filter',
      module: 'filter',
      passes: true,
      controls: ['tex.cutoff', 'tex.resonance', 'tex.filter_env'],
      description:
        'A resonant low-pass for the wavetable types only: open at 0.70, saturating above it, whistling above resonance 0.80. The string and FM types pass straight through.',
    },
    {
      id: 'tex_env',
      name: 'Texture envelopes',
      module: 'env',
      meter: 'env2',
      controls: [
        ...['amp', 'wave', 'filter', 'mod'].flatMap((e) =>
          ['attack', 'decay', 'sustain', 'release'].map((s) => `tenv.${e}.${s}`)
        ),
      ],
      stages: {
        attack: 'tenv.amp.attack',
        decay: 'tenv.amp.decay',
        sustain: 'tenv.amp.sustain',
        release: 'tenv.amp.release',
      },
      description:
        'Four ADSR envelopes fired by each Texture note: Amp for every type, Wave (the table) and Filter (the cutoff) for the wavetables, Mod (the FM amount) for FM.',
      specs: [
        { label: 'Attack', value: '1 ms to 10 s' },
        { label: 'Decay / release', value: '5 ms to 20 s' },
      ],
    },
    {
      id: 'ens',
      name: 'Ensemble',
      module: 'fx',
      symbol: 'fx',
      passes: true,
      controls: ['ens.amount', 'ens.type'],
      description:
        'The Streichfett ensemble: three delay lines swept a third of a cycle apart, Strings, Str+Ch or Chorus. Drawn as on the hardware, Texture’s alone; in the app, while Texture’s Volume is above 0, it takes both engines’ sum, Lines too, with Texture’s phaser before it.',
    },
    {
      id: 'tex_mix',
      name: 'Texture mix',
      module: 'mixer',
      passes: true,
      controls: ['tex_mix.volume', 'tex_mix.pan', 'tex.send'],
      description:
        'The Texture engine’s volume, opened by its Amp envelope, and where it goes: Effect, the shimmer reverb or straight out. While Texture’s Volume is above 0, its Send To carries Lines too in the app. Pan is not modelled.',
    },
    {
      id: 'lines',
      name: 'Lines engine',
      module: 'osc',
      meter: 'osc2',
      controls: [
        'lines.shape',
        'lines.core',
        'lines.detune',
        'lines.tremolo',
        'lines.vibrato',
        'lines.pwm',
        'lines.octave',
        'lines.mode',
        'lines.glide',
        'lines.glide_amount',
        'lines.bend_range',
      ],
      description:
        'A polyphonic virtual analogue from the Streichfett’s solo section: two oscillators on Pulse or Saw, Shape blending through its sounds, Detune, Tremolo, Vibrato and PWM, and glide.',
      specs: [{ label: 'Oscillators', value: '2, Pulse or Saw' }],
    },
    {
      id: 'lines_env',
      name: 'Lines envelope',
      module: 'env',
      controls: ['lines_env.attack', 'lines_env.decay', 'lines_env.mode'],
      description:
        'Attack and decay (Trigger), or a fixed sustain held while the key is down and a release at Decay (Sustain).',
    },
    {
      id: 'lines_mix',
      name: 'Lines mix',
      module: 'mixer',
      passes: true,
      controls: ['lines_mix.volume', 'lines_mix.pan', 'lines.send'],
      description:
        'The Lines engine’s volume and where it goes: Effect, the shimmer reverb or straight out. Drawn as on the hardware, each engine with its own Send To; in the app both follow one, Texture’s while Texture’s Volume is above 0 and Lines’ only while it is at 0. Pan is not modelled.',
    },
    {
      id: 'fx1',
      name: 'Effect',
      module: 'fx',
      symbol: 'fx',
      passes: true,
      controls: [
        'fx1.type',
        'fx1.control',
        'fx1.control2',
        'fx1.amount',
        'fx1.amount2',
        'fx.routing',
      ],
      description:
        'Chorus, Flanger and Phaser in three flavours each, Tremolo, Drive, or Delay in three flavours. In series it feeds the shimmer reverb; in parallel the engines reach both, side by side.',
      specs: [{ label: 'Types', value: '14, and Bypass' }],
    },
    {
      id: 'fx2',
      name: 'Shimmer and reverb',
      module: 'fx',
      symbol: 'fx',
      passes: true,
      controls: [
        'fx2.reverb',
        'fx2.decay',
        'fx2.color',
        'fx2.mod_depth',
        'fx2.shimmer',
        'fx2.shimmer_pitch',
        'fx2.shimmer_pitch2',
        'fx2.shimmer_mode',
        'fx2.pitch_steps',
      ],
      description:
        'A reverb with pitch shifters in its loop: each trip round the tail climbs or falls by the interval. Single, Mirror or Double; with the reverb at 0 there is neither.',
      specs: [{ label: 'Shift', value: '−12 to +12 semitones' }],
    },
    {
      id: 'out',
      name: 'Output',
      module: 'out',
      passes: true,
      controls: ['out.volume', 'out.preset_gain'],
      description:
        'The sound’s Preset Gain and the master Volume, to the stereo outputs and the headphones.',
    },
  ],
  edges,
  jacks: {},
  omitted: {
    seq: 'The step sequencer: its recorded steps are not modelled, so Seq plays the keys as they are.',
    c002: 'MIDI notes into the sequencer: the sequencer is not modelled.',
    c003: 'MIDI clock into the tempo: the app’s tempo is the Arp page’s BPM.',
    c005: 'The tempo into the sequencer: the sequencer is not modelled.',
    c008: 'The sequencer into the router: the sequencer is not modelled.',
    c019: 'Velocity into the Texture amplifier: both engines play at one loudness here.',
    c020: 'Velocity into the Lines amplifier: both engines play at one loudness here.',
    c024: 'Aftertouch into the Texture modulators: the app’s keyboard sends none, so AT does nothing.',
    c036: 'The Texture mix to the right output: the engines are mono here, and the left channel’s edge (c035) stands for both.',
    c040: 'The Lines mix to the right output: the left channel’s edge (c039) stands for both.',
    c044: 'Effect to the right output: the left channel’s edge (c042) stands for both.',
    c045: 'The shimmer reverb to the right output: the left channel’s edge (c043) stands for both.',
  },
};
