/**
 * Waldorf Protein signal routing, projected from its spec (`.context/app/synth-data/protein/protein.synth.json`, 0.13.0):
 * block and edge ids are the spec's module and connection ids; switches, levels and controls are the definition's
 * (`defs/protein.ts`). The Protein has no patch points, so the routing places no jacks.
 *
 * One layer's voice, as the app plays Layer A: notes reach the layers straight from MIDI or through the arpeggiator
 * (`c001`, `c006`, `c007`), whose pitch goes to both oscillators (`c009`, `c013`, `c018`). The oscillators and Dirt meet
 * in the oscillator sum, at their levels (`c016`, `c021`, `c023`), and go through the filter and the amplifier
 * (`c024`, `c028`). The Wave envelope sweeps each oscillator's position, with more for harder notes (`c014`, `c015`,
 * `c019`, `c020`); the Filter envelope and the key move the cutoff (`c025`–`c027`), and the Amp envelope and velocity
 * open the amplifier (`c029`, `c030`). The envelopes, the LFOs and the mod wheel feed the matrix (`c034`–`c038`,
 * `c040`), which reaches the targets a slot names (`c043`–`c058`). Layer A's FX setting sends the amplifier dry to the
 * output, through FX 1 and FX 2, or through FX 2 only (`c059`–`c062`, `c067`). The voice is mono here, so the right
 * channel's copies of those edges are left out and the left's stand for both.
 *
 * Two edges have derived ids, for paths the definition wires that the spec has no connection for: `mm-dirt`, the
 * matrix's Dirt target, and `layers-mm`, the Keytrack and Velocity sources, which come from the note.
 */
import type { RoutingEdge, RoutingWhen, SynthRouting } from '@/lib/app/synths/contract';
import { WHEEL } from '@/lib/app/synths/lib/patch';

const SLOTS = [1, 2, 3, 4, 5, 6, 7, 8];
/** The matrix sources and targets the definition models: a slot with any other sends nothing. */
const SOURCES_ON = [
  'wenv',
  'fenv',
  'aenv',
  'lfo1',
  'lfo1mw',
  'lfo2',
  'lfo2mw',
  'mw',
  'key',
  'vel',
  'const',
];
const TARGETS_ON = [
  'wave1',
  'wave2',
  'pitch',
  'o1pitch',
  'o2pitch',
  'o1vol',
  'o2vol',
  'dirt',
  'cutoff',
  'res',
  'volume',
  'lfo1speed',
  'lfo2speed',
  'fenva',
  'fenvd',
  'fenvr',
  'aenva',
  'aenvd',
  'aenvr',
];
/** The wheel-scaled LFOs have no second scale left for Volume, so the definition leaves that pair out. */
const WHEEL_LFOS = ['lfo1mw', 'lfo2mw'];
/** While some matrix slot pairs one of `sources` with one of `targets`. */
const slotWhen = (sources: string[], targets: string[]): RoutingWhen => ({
  any: SLOTS.map((k) => ({
    all: [
      { id: `mm.s${k}.source`, in: sources },
      { id: `mm.s${k}.target`, in: targets },
    ],
  })),
});
/** Dirt's settings other than Ring: the wheel-scaled LFOs reach the Dirt target only on these. */
const NOT_RING: RoutingWhen = {
  id: 'dirt.type',
  in: ['static', 'crackle', 'geiger', 'click', 'burst1', 'burst2', 'burst3'],
};
/** Where a wheel-scaled LFO's slot sends something: any target but Volume, and Dirt only off Ring. */
const wheelLfoWhen = (sources: string[], targets: string[]): RoutingWhen => {
  const t = targets.filter((x) => x !== 'volume');
  return {
    any: [
      slotWhen(
        sources,
        t.filter((x) => x !== 'dirt')
      ),
      ...(t.includes('dirt') ? [{ all: [NOT_RING, slotWhen(sources, ['dirt'])] }] : []),
    ],
  };
};
/** While some slot sends a modelled source to one of `targets`. */
const targetIn = (targets: string[]): RoutingWhen => ({
  any: [
    slotWhen(
      SOURCES_ON.filter((x) => !WHEEL_LFOS.includes(x)),
      targets
    ),
    wheelLfoWhen(WHEEL_LFOS, targets),
  ],
});
/** While some slot sends one of `sources` to a modelled target. */
const sourceIn = (sources: string[]): RoutingWhen => ({
  any: [
    slotWhen(
      sources.filter((x) => !WHEEL_LFOS.includes(x)),
      TARGETS_ON
    ),
    wheelLfoWhen(
      sources.filter((x) => WHEEL_LFOS.includes(x)),
      TARGETS_ON
    ),
  ],
});
/** While the filter filters: on LP or HP, not Drive or Bypass. */
const FILTERING: RoutingWhen = { id: 'vcf.type', in: ['lp', 'hp'] };

const edges: RoutingEdge[] = [
  { id: 'c001', from: 'midi', to: 'arp', signal: 'gate', when: { id: 'arp.mode', eq: 'arp' } },
  {
    id: 'c004',
    from: 'clock',
    to: 'arp',
    signal: 'gate',
    label: 'tempo',
    when: { id: 'arp.mode', eq: 'arp' },
  },
  {
    id: 'c006',
    from: 'midi',
    to: 'layers',
    signal: 'gate',
    when: { id: 'arp.mode', in: ['off', 'seq'] },
  },
  { id: 'c007', from: 'arp', to: 'layers', signal: 'gate', when: { id: 'arp.mode', eq: 'arp' } },
  { id: 'c009', from: 'layers', to: 'pitch', signal: 'cv', label: 'pitch' },
  {
    id: 'c010',
    from: 'midi',
    to: 'pitch',
    signal: 'cv',
    label: 'bend',
    levels: [
      {
        sum: [
          { id: 'osc1.bend', off: 0 },
          { id: 'osc2.bend', off: 0 },
        ],
      },
    ],
  },
  {
    id: 'c011',
    from: 'flavour',
    to: 'pitch',
    signal: 'cv',
    label: 'drift',
    levels: [
      { id: 'flavour.amount', off: 0 },
      {
        sum: [
          { id: 'osc1.bend', off: 0 },
          { id: 'osc2.bend', off: 0 },
        ],
      },
    ],
  },
  { id: 'c013', from: 'pitch', to: 'osc1', signal: 'cv', label: 'pitch' },
  {
    id: 'c014',
    from: 'wenv',
    to: 'osc1',
    signal: 'cv',
    label: 'Wave',
    levels: [
      {
        sum: [
          { id: 'osc1.env_amnt', off: 0 },
          { id: 'osc1.env_vel', off: 0 },
        ],
      },
    ],
  },
  {
    id: 'c015',
    from: 'midi',
    to: 'osc1',
    signal: 'cv',
    label: 'velocity',
    levels: [{ id: 'osc1.env_vel', off: 0 }],
  },
  { id: 'c016', from: 'osc1', to: 'mix', signal: 'audio', levels: ['osc1.level'] },
  {
    id: 'c017',
    from: 'clock',
    to: 'lfo1',
    signal: 'gate',
    label: 'tempo',
    when: { id: 'lfo1.clocked', eq: 'clocked' },
  },
  { id: 'c018', from: 'pitch', to: 'osc2', signal: 'cv', label: 'pitch' },
  {
    id: 'c019',
    from: 'wenv',
    to: 'osc2',
    signal: 'cv',
    label: 'Wave',
    levels: [
      {
        sum: [
          { id: 'osc2.env_amnt', off: 0 },
          { id: 'osc2.env_vel', off: 0 },
        ],
      },
    ],
  },
  {
    id: 'c020',
    from: 'midi',
    to: 'osc2',
    signal: 'cv',
    label: 'velocity',
    levels: [{ id: 'osc2.env_vel', off: 0 }],
  },
  { id: 'c021', from: 'osc2', to: 'mix', signal: 'audio', levels: ['osc2.level'] },
  {
    id: 'c022',
    from: 'clock',
    to: 'lfo2',
    signal: 'gate',
    label: 'tempo',
    when: { id: 'lfo2.clocked', eq: 'clocked' },
  },
  { id: 'c023', from: 'dirt', to: 'mix', signal: 'audio', levels: ['dirt.level'] },
  { id: 'c024', from: 'mix', to: 'vcf', signal: 'audio' },
  {
    id: 'c025',
    from: 'fenv',
    to: 'vcf',
    signal: 'cv',
    label: 'cutoff',
    when: FILTERING,
    levels: [
      {
        sum: [
          { id: 'vcf.env_amnt', off: 0 },
          { id: 'vcf.env_vel', off: 0 },
        ],
      },
    ],
  },
  {
    id: 'c026',
    from: 'midi',
    to: 'vcf',
    signal: 'cv',
    label: 'velocity',
    when: FILTERING,
    levels: [{ id: 'vcf.env_vel', off: 0 }],
  },
  {
    id: 'c027',
    from: 'layers',
    to: 'vcf',
    signal: 'cv',
    label: 'track',
    when: FILTERING,
    levels: [{ id: 'vcf.track', off: 0 }],
  },
  { id: 'c028', from: 'vcf', to: 'amp', signal: 'audio' },
  { id: 'c029', from: 'aenv', to: 'amp', signal: 'cv' },
  { id: 'c030', from: 'midi', to: 'amp', signal: 'cv', label: 'velocity', levels: ['amp.vel'] },
  { id: 'c031', from: 'layers', to: 'wenv', signal: 'gate' },
  { id: 'c032', from: 'layers', to: 'fenv', signal: 'gate' },
  { id: 'c033', from: 'layers', to: 'aenv', signal: 'gate' },
  { id: 'c034', from: 'wenv', to: 'mm', signal: 'cv', when: sourceIn(['wenv']) },
  { id: 'c035', from: 'fenv', to: 'mm', signal: 'cv', when: sourceIn(['fenv']) },
  { id: 'c036', from: 'aenv', to: 'mm', signal: 'cv', when: sourceIn(['aenv']) },
  { id: 'c037', from: 'lfo1', to: 'mm', signal: 'cv', when: sourceIn(['lfo1', 'lfo1mw']) },
  { id: 'c038', from: 'lfo2', to: 'mm', signal: 'cv', when: sourceIn(['lfo2', 'lfo2mw']) },
  {
    id: 'c040',
    from: 'midi',
    to: 'mm',
    signal: 'cv',
    label: 'mod wheel',
    when: sourceIn(['mw', 'lfo1mw', 'lfo2mw']),
    levels: [WHEEL],
  },
  {
    id: 'layers-mm',
    from: 'layers',
    to: 'mm',
    signal: 'cv',
    label: 'key, velocity',
    when: sourceIn(['key', 'vel']),
  },
  { id: 'mm-dirt', from: 'mm', to: 'dirt', signal: 'cv', label: 'level', when: targetIn(['dirt']) },
  { id: 'c043', from: 'mm', to: 'osc1', signal: 'cv', label: 'Wave', when: targetIn(['wave1']) },
  { id: 'c044', from: 'mm', to: 'osc2', signal: 'cv', label: 'Wave', when: targetIn(['wave2']) },
  { id: 'c045', from: 'mm', to: 'pitch', signal: 'cv', label: 'pitch', when: targetIn(['pitch']) },
  { id: 'c046', from: 'mm', to: 'osc1', signal: 'cv', label: 'pitch', when: targetIn(['o1pitch']) },
  { id: 'c047', from: 'mm', to: 'osc2', signal: 'cv', label: 'pitch', when: targetIn(['o2pitch']) },
  { id: 'c048', from: 'mm', to: 'osc1', signal: 'cv', label: 'level', when: targetIn(['o1vol']) },
  { id: 'c049', from: 'mm', to: 'osc2', signal: 'cv', label: 'level', when: targetIn(['o2vol']) },
  {
    id: 'c050',
    from: 'mm',
    to: 'vcf',
    signal: 'cv',
    label: 'cutoff',
    when: { all: [targetIn(['cutoff']), FILTERING] },
  },
  {
    id: 'c051',
    from: 'mm',
    to: 'vcf',
    signal: 'cv',
    label: 'resonance',
    when: { all: [targetIn(['res']), FILTERING] },
  },
  { id: 'c052', from: 'mm', to: 'amp', signal: 'cv', label: 'volume', when: targetIn(['volume']) },
  {
    id: 'c054',
    from: 'mm',
    to: 'lfo1',
    signal: 'cv',
    label: 'speed',
    when: targetIn(['lfo1speed']),
  },
  {
    id: 'c055',
    from: 'mm',
    to: 'aenv',
    signal: 'cv',
    label: 'times',
    when: targetIn(['aenva', 'aenvd', 'aenvr']),
  },
  {
    id: 'c056',
    from: 'mm',
    to: 'lfo2',
    signal: 'cv',
    label: 'speed',
    when: targetIn(['lfo2speed']),
  },
  {
    id: 'c058',
    from: 'mm',
    to: 'fenv',
    signal: 'cv',
    label: 'times',
    when: targetIn(['fenva', 'fenvd', 'fenvr']),
  },
  { id: 'c059', from: 'amp', to: 'fx1', signal: 'audio', when: { id: 'layer_a.fx', eq: 'fx1' } },
  { id: 'c060', from: 'amp', to: 'fx2', signal: 'audio', when: { id: 'layer_a.fx', eq: 'fx2' } },
  {
    id: 'c061',
    from: 'amp',
    to: 'out',
    signal: 'audio',
    label: 'dry',
    when: { id: 'layer_a.fx', eq: 'out' },
  },
  { id: 'c062', from: 'fx2', to: 'out', signal: 'audio' },
  { id: 'c067', from: 'fx1', to: 'fx2', signal: 'audio' },
];

export const routing: SynthRouting = {
  synth: 'protein',
  out: 'out',
  blocks: [
    {
      id: 'midi',
      name: 'MIDI / USB',
      module: 'mode',
      symbol: 'midi',
      meter: 'gate',
      description:
        'Notes, velocity, the pitch wheel and the mod wheel, from MIDI or USB: the Protein has no keyboard. Here the app’s keyboard and MIDI input play it.',
      specs: [{ label: 'Inputs', value: '3.5 mm TRS MIDI, USB-C' }],
    },
    {
      id: 'clock',
      name: 'Tempo',
      module: 'mode',
      symbol: 'util',
      controls: ['arp.bpm'],
      description:
        'The tempo the arpeggiator and the clocked LFOs follow: the Arp page’s BPM, 120 by default.',
    },
    {
      id: 'arp',
      name: 'Arpeggiator',
      module: 'mode',
      symbol: 'util',
      controls: ['arp.mode', 'arp.step', 'arp.direction', 'arp.octaves', 'arp.gate'],
      description:
        'Plays the held notes one after another at the step length, up, down, both ways or at random, through one to four octaves.',
      specs: [
        { label: 'Orders', value: 'Up, Down, Up-Down, Down-Up, Random' },
        { label: 'Range', value: '1 to 4 octaves' },
      ],
    },
    {
      id: 'layers',
      name: 'Layers A–D',
      module: 'mode',
      symbol: 'util',
      controls: ['layer_a.voice'],
      description:
        'Four layers share eight voices. The app plays Layer A, Poly, Mono or Legato; its gate fires the three envelopes and its pitch goes to both oscillators and the filter’s key tracking.',
      specs: [
        { label: 'Voices', value: '8, shared by 4 layers' },
        { label: 'Voice modes', value: 'Poly, Mono, Legato' },
      ],
    },
    {
      id: 'pitch',
      name: 'Pitch and glide',
      module: 'glide',
      passes: true,
      controls: ['pitch.glide', 'osc1.bend', 'osc2.bend', 'pitch.chord', 'pitch.scale'],
      description:
        'Glides both oscillators from note to note, and bends each by its own Pitch Bend range. Chord and Scale are not modelled.',
    },
    {
      id: 'flavour',
      name: 'Flavour',
      module: 'mod',
      symbol: 'mod',
      controls: ['flavour.amount'],
      description:
        'Small structured variations to each note, mostly its wave position and pitch. Here a slow random wander of the pitch, heard only with a Pitch Bend range above 0.',
    },
    {
      id: 'osc1',
      name: 'Wavetable oscillator 1',
      module: 'osc',
      meter: 'osc1',
      controls: [
        'osc1.table',
        'osc1.wave',
        'osc1.level',
        'osc1.env_amnt',
        'osc1.env_vel',
        'osc1.semitone',
        'osc1.detune',
        'osc1.fixed',
      ],
      description:
        'One of 64 wavetables, at a position (Wave 0–60) or the triangle, square or saw (61–63). The Wave envelope and the matrix move the position.',
      specs: [
        { label: 'Tables', value: '64, the Microwave 1’s' },
        { label: 'Waves per table', value: '61, plus triangle, square, saw' },
      ],
    },
    {
      id: 'osc2',
      name: 'Wavetable oscillator 2',
      module: 'osc',
      meter: 'osc2',
      controls: [
        'osc2.table',
        'osc2.wave',
        'osc2.level',
        'osc2.env_amnt',
        'osc2.env_vel',
        'osc2.semitone',
        'osc2.detune',
        'osc2.fixed',
      ],
      description:
        'The same as Oscillator 1, with its own table, position, level, tuning and envelope amount.',
    },
    {
      id: 'dirt',
      name: 'Dirt',
      module: 'mixer',
      symbol: 'noise',
      controls: ['dirt.type', 'dirt.level'],
      description:
        'White noise (Static), or the two oscillators ring-modulated (Ring). The crackles, clicks and bursts play as Static here.',
    },
    {
      id: 'mix',
      name: 'Oscillator sum',
      module: 'mixer',
      passes: true,
      description:
        'The two oscillators and Dirt, each at its own level, into the filter. There is no mixer section.',
    },
    {
      id: 'vcf',
      name: 'Filter',
      module: 'filter',
      passes: true,
      controls: [
        'vcf.type',
        'vcf.slope',
        'vcf.cutoff',
        'vcf.resonance',
        'vcf.env_amnt',
        'vcf.env_vel',
        'vcf.track',
      ],
      description:
        'One slot: a resonant low-pass or high-pass at 24 or 12 dB, modelled on a CEM chip; Drive, which distorts instead; or Bypass.',
      specs: [
        { label: 'Modes', value: 'LP, HP, Drive, Bypass' },
        { label: 'Slope', value: '24 or 12 dB per octave' },
      ],
    },
    {
      id: 'amp',
      name: 'Amplifier',
      module: 'amp',
      passes: true,
      controls: ['amp.volume', 'amp.vel', 'amp.pan'],
      description:
        'Opened by the Amp envelope, louder for harder notes at Amp Vel, at the sound’s Volume. Pan is not modelled.',
    },
    {
      id: 'wenv',
      name: 'Wave envelope',
      module: 'env',
      controls: ['wenv.attack', 'wenv.decay', 'wenv.sustain', 'wenv.release'],
      description:
        'An ADSR fired by each note that sweeps the oscillators through their tables, at each one’s Env Amnt.',
    },
    {
      id: 'fenv',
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
      description: 'An ADSR fired by each note that moves the cutoff, at the filter’s Env Amnt.',
      specs: [
        { label: 'Attack', value: '1 ms to 10 s' },
        { label: 'Decay / release', value: '5 ms to 20 s' },
      ],
    },
    {
      id: 'aenv',
      name: 'Amp envelope',
      module: 'env',
      meter: 'env2',
      controls: ['aenv.attack', 'aenv.decay', 'aenv.sustain', 'aenv.release'],
      stages: {
        attack: 'aenv.attack',
        decay: 'aenv.decay',
        sustain: 'aenv.sustain',
        release: 'aenv.release',
      },
      description: 'An ADSR fired by each note that shapes its loudness.',
    },
    {
      id: 'lfo1',
      name: 'LFO 1',
      module: 'lfo',
      meter: 'lfo',
      controls: ['lfo1.speed', 'lfo1.ratio', 'lfo1.shape', 'lfo1.clocked', 'lfo1.global'],
      description:
        'Seven shapes, free from about 0.02 to 20 Hz or clocked to the tempo, one per voice or one for all. It reaches the sound only through the matrix.',
      specs: [{ label: 'Shapes', value: 'Sine, Triangle, Pulse, Saw, Saw Up, Random, S&H' }],
    },
    {
      id: 'lfo2',
      name: 'LFO 2',
      module: 'lfo',
      meter: 'lfo2',
      controls: ['lfo2.speed', 'lfo2.ratio', 'lfo2.shape', 'lfo2.clocked', 'lfo2.global'],
      description: 'The same as LFO 1. It too reaches the sound only through the matrix.',
    },
    {
      id: 'mm',
      name: 'Modulation matrix',
      module: 'mod',
      passes: true,
      controls: SLOTS.flatMap((k) => [`mm.s${k}.source`, `mm.s${k}.target`, `mm.s${k}.amount`]),
      description:
        'Eight slots, each one source to one target by an amount from −1.00 to +1.00. The envelopes, the LFOs and the mod wheel come in here, and go on to the targets the slots name.',
      specs: [
        { label: 'Slots', value: '8' },
        { label: 'Sources / targets', value: '26 / 27 on the hardware' },
      ],
    },
    {
      id: 'fx1',
      name: 'Effect 1',
      module: 'fx',
      symbol: 'fx',
      passes: true,
      controls: ['fx1.type', 'fx1.amount', 'fx1.value', 'layer_a.fx'],
      description:
        'Chorus, Flanger, Phaser, Tremolo, Drive, Compressor, EQ, Delay or Reverb, always feeding Effect 2. Off, it lets the sound through.',
    },
    {
      id: 'fx2',
      name: 'Effect 2',
      module: 'fx',
      symbol: 'fx',
      passes: true,
      controls: ['fx2.type', 'fx2.amount', 'fx2.value'],
      description: 'The second slot, any type Effect 1 is not using.',
    },
    {
      id: 'out',
      name: 'Output',
      module: 'out',
      passes: true,
      controls: ['out.volume', 'layer_a.volume'],
      description:
        'Layer A’s volume and the master Volume, to the stereo outputs and the headphones.',
    },
  ],
  edges,
  jacks: {},
  omitted: {
    seq: 'The step sequencer: its recorded steps are not modelled, so Seq plays the keys as they are.',
    c002: 'MIDI notes into the sequencer: the sequencer is not modelled.',
    c003: 'MIDI clock into the tempo: the app’s tempo is the Arp page’s BPM.',
    c005: 'The tempo into the sequencer: the sequencer is not modelled.',
    c008: 'The sequencer into the layers: the sequencer is not modelled.',
    c012: 'Flavour on the wave position: only its pitch wander is modelled.',
    c039: 'MIDI CCs, pedal, expression and breath into the matrix: not modelled.',
    c041: 'Aftertouch into the matrix: the app’s keyboard sends none, so the AT sources are not modelled.',
    c042: 'The matrix’s Random sources: not modelled.',
    c053: 'The matrix on Pan: the app’s voice is mono, so pan is not modelled.',
    c057: 'The matrix on the Wave envelope’s times: not modelled.',
    c063: 'The right channel into FX 1: the voice is mono here, and the left channel’s edge (c059) stands for both.',
    c064: 'The right channel into FX 2: the left channel’s edge (c060) stands for both.',
    c065: 'The right channel dry to the output: the left channel’s edge (c061) stands for both.',
    c066: 'FX 2 to the right output: the left channel’s edge (c062) stands for both.',
  },
};
