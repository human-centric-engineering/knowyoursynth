/**
 * OSCar signal routing, projected from its spec (`.context/app/synth-data/oscar/oscar.synth.json`, 0.13.0):
 * block and edge ids are the spec's module and connection ids; switches, levels and jacks are the definition's
 * (`defs/oscar.ts`).
 *
 * Where the definition says less than the spec, it decides. The sequencer, its accompaniment envelope and the MIDI
 * interface are not modelled, so those modules and their connections are omitted, and the app's keyboard is the `kbd`
 * block. The special and edit waveforms are part of each oscillator (the spec's `wave.harmonics` is the harmonic
 * buttons, on both). The balance knobs are crossfades: OSC BALANCE silences oscillator 1 at one end (2) and oscillator
 * 2 at the other (1), and NOISE BALANCE the oscillators at NOISE and the noise at OSC, so each feed into the mix is
 * scaled by how far its knob is from the end that silences it.
 *
 * ENV 2's stages light RELEASE for its release, though at zero SUSTAIN LEVEL the engine falls at the DECAY rate then
 * (RELEASE is the delay, lit as such): a stage names one control, and a condition cannot say "SUSTAIN LEVEL above
 * zero". An edit wave with every harmonic taken out is silent, which the oscillator edges cannot see: they show it
 * on the mix while the edit wave is chosen.
 */
import type { RoutingEdge, RoutingLevel, SynthRouting } from '@/lib/app/synths/contract';
import { WHEEL } from '@/lib/app/synths/lib/patch';

const ARP = { id: 'alloc.function', in: ['arp', 'a_hold'] };
const OSC_CONTROLS = (n: 1 | 2): string[] => [
  `osc${n}.wave`,
  `osc${n}.special`,
  ...(n === 2 ? ['osc2.octave_shift', 'osc2.detune'] : []),
  'osc.pw',
  ...Array.from({ length: 24 }, (_, i) => `wave.h${i + 1}`),
];
const STANDARD = ['triangle', 'sawtooth', 'square', 'pulse', 'pwm'];
const SPECIALS = [
  'full_organ',
  'harpsichord',
  'strong_lead',
  'double_pulse',
  'triple_pulse',
  'edit',
];
const OSCS_IN: RoutingLevel = { id: 'mix.noise_balance', off: 5 };
const ENV_SPECS = [{ label: 'Stages', value: 'Attack, decay, sustain level, release' }];
/** An INTRO or MOD wheel route to an oscillator's pitch. */
const toOsc = (id: string, from: string, to: string, levels: RoutingLevel[]): RoutingEdge => ({
  id,
  from,
  to,
  signal: 'cv',
  label: 'pitch',
  levels,
});

export const routing: SynthRouting = {
  synth: 'oscar',
  out: 'out',
  blocks: [
    {
      id: 'kbd',
      name: 'Keyboard',
      module: 'mode',
      symbol: 'midi',
      meter: 'gate',
      description:
        'Plays notes with new-note priority. On the hardware its 37 keys also pick voices, transposes, waveforms and harmonics with a button held.',
      specs: [
        { label: 'Keys', value: '37, numbered −12 to 24' },
        { label: 'Priority', value: 'New note' },
      ],
    },
    {
      id: 'perf',
      name: 'Wheels',
      module: 'mod',
      controls: ['perf.bend_amount'],
      description:
        'The self-centring BEND and MOD wheels: BEND moves the pitch by BEND AMOUNT, MOD brings in the wheel route of the LFO.',
      specs: [{ label: 'Bend', value: 'Up to about 14 semitones' }],
    },
    {
      id: 'clock',
      name: 'Tempo clock',
      module: 'mode',
      controls: ['clock.tempo'],
      description: 'A clock of its own for the envelope repeats and the arpeggiator.',
      specs: [{ label: 'Rate', value: 'A beat every 4 s to 32 a second' }],
    },
    {
      id: 'arp',
      name: 'Arpeggiator',
      module: 'mode',
      controls: ['arp.mode', 'arp.direction'],
      description:
        'Plays the held (HANDS-ON) or remembered (MEMORY) keys up, down or up and down, one a TEMPO beat.',
      specs: [
        { label: 'Directions', value: 'Up, down, up/down' },
        { label: 'Modes', value: 'Hands-on, memory' },
      ],
    },
    {
      id: 'alloc',
      name: 'Note assignment',
      module: 'mode',
      controls: ['alloc.function'],
      description:
        'Sends each note to both oscillators, or one key to each in DUO, makes the gate and holds it on in the HOLD positions.',
    },
    {
      id: 'glide',
      name: 'Glide',
      module: 'glide',
      controls: ['glide.type', 'glide.time'],
      description:
        'Portamento on both oscillators: normal, auto or glissando, timed by the octave or fixed.',
      specs: [{ label: 'Time', value: 'Up to 6 s an octave, or 1 s over any span' }],
    },
    {
      id: 'pitch',
      name: 'Pitch',
      module: 'osc',
      controls: ['pitch.octave', 'pitch.fine_tune', 'pitch.tune_transpose', 'pitch.interval'],
      description:
        'Adds the octave, the transposes, FINE TUNE and the bend to the note: TUNE/TRANSPOSE to both oscillators, INTERVAL to oscillator 2.',
      specs: [
        { label: 'Octaves', value: '32′ to 2′' },
        { label: 'Transposes', value: '−7 to +7 semitones' },
      ],
    },
    {
      id: 'osc1',
      name: 'Oscillator 1',
      module: 'osc',
      controls: OSC_CONTROLS(1),
      meter: 'osc1',
      description:
        'A digital oscillator on its WAVEFORM switch, or on a special waveform: one of five pre-sets or a wave built from 24 harmonics.',
      specs: [
        { label: 'Waveforms', value: 'Triangle, sawtooth, square, pulse, PWM, off' },
        { label: 'Special', value: '5 pre-set, 5 programmable, edit' },
      ],
    },
    {
      id: 'osc2',
      name: 'Oscillator 2',
      module: 'osc',
      controls: OSC_CONTROLS(2),
      meter: 'osc2',
      description:
        'As oscillator 1, with OCTAVE SHIFT and DETUNE against it, and a switch position that copies its wave.',
      specs: [
        { label: 'Octave shift', value: '−2 to +3' },
        { label: 'Detune', value: '±1 semitone' },
      ],
    },
    {
      id: 'noise',
      name: 'Noise',
      module: 'mixer',
      symbol: 'noise',
      description: 'White noise, balanced against the oscillators.',
    },
    {
      id: 'mix',
      name: 'Mix',
      module: 'mixer',
      controls: ['mix.osc_balance', 'mix.noise_balance'],
      passes: true,
      description:
        'OSC BALANCE sets one oscillator against the other, NOISE BALANCE the pair against noise.',
    },
    {
      id: 'drive',
      name: 'Filter drive',
      module: 'mixer',
      controls: ['mix.filter_drive'],
      passes: true,
      description:
        'The level into the filter, stored with each voice; set with VOLUME while STORE is held.',
    },
    {
      id: 'vcf',
      name: 'Dual filter',
      module: 'filter',
      controls: ['vcf.type', 'vcf.separation', 'vcf.frequency', 'vcf.q', 'vcf.env_amount'],
      passes: true,
      description:
        'Two 12 dB filters with linked cut-offs, up to four octaves apart: low-pass, high-pass or a band-pass pair, tracking oscillator 1 or not.',
      specs: [
        { label: 'Slope', value: '24 dB per octave at no separation, towards 12' },
        { label: 'Range', value: '16 Hz to 16 kHz' },
        { label: 'Separation', value: 'Up to 4 octaves' },
      ],
    },
    {
      id: 'vca',
      name: 'VCA',
      module: 'amp',
      passes: true,
      description: 'The output amplifier, opened by ENV 1.',
    },
    {
      id: 'env1',
      name: 'ENV 1 (volume)',
      module: 'amp',
      controls: ['env1.attack', 'env1.decay', 'env1.sustain', 'env1.release'],
      meter: 'env1',
      stages: {
        attack: 'env1.attack',
        decay: 'env1.decay',
        sustain: 'env1.sustain',
        release: 'env1.release',
      },
      description: 'An ADSR for the VCA, with a straight-line attack.',
      specs: [...ENV_SPECS, { label: 'Times', value: 'Attack to 15 s, decay and release to 60 s' }],
    },
    {
      id: 'env2',
      name: 'ENV 2 (filter)',
      module: 'env',
      controls: ['env2.attack', 'env2.decay', 'env2.sustain', 'env2.release'],
      meter: 'env2',
      stages: {
        delay: { id: 'env2.release', when: { id: 'env2.sustain', eq: 0 } },
        attack: 'env2.attack',
        decay: 'env2.decay',
        sustain: 'env2.sustain',
        release: 'env2.release',
      },
      description:
        'An ADSR for the filter; with SUSTAIN LEVEL at zero its RELEASE is a delay before the attack instead.',
      specs: [...ENV_SPECS, { label: 'Delay', value: 'Up to 1 s, at zero sustain' }],
    },
    {
      id: 'trigsel',
      name: 'Triggering',
      module: 'env',
      controls: ['trigsel.mode', 'trigsel.gate_time'],
      description:
        'Fires the envelopes from the keys (single or multiple), from the TEMPO clock (repeats) or from the trigger socket.',
    },
    {
      id: 'lfo',
      name: 'LFO',
      module: 'lfo',
      controls: ['lfo.wave', 'lfo.rate'],
      meter: 'lfo',
      description:
        'Triangle, sawtooth, one-way square or random; or routes ENV 2 or the keyboard to the modulation knobs instead.',
      specs: [{ label: 'Rate', value: 'A cycle in 30 s to 30 Hz' }],
    },
    {
      id: 'intro',
      name: 'INTRO route',
      module: 'lfo',
      controls: ['intro.delay', 'intro.pitch_mod', 'intro.filter_amount'],
      passes: true,
      description:
        'Takes the LFO to pitch and cut-off, back to nothing at each new note and faded in over the INTRO time.',
      specs: [{ label: 'Delay', value: 'Up to about 8 s' }],
    },
    {
      id: 'modw',
      name: 'MOD wheel route',
      module: 'mod',
      controls: ['modw.pitch_amount', 'modw.filter_amount'],
      passes: true,
      description:
        'Takes the LFO to pitch and cut-off by the MOD wheel, undelayed, at amounts of its own.',
    },
    {
      id: 'out',
      name: 'Output',
      module: 'out',
      controls: ['out.volume'],
      description: 'VOLUME and the AUDIO socket.',
    },
  ],
  edges: [
    { id: 'c01', from: 'kbd', to: 'alloc', signal: 'cv', label: 'notes' },
    { id: 'c02', from: 'kbd', to: 'arp', signal: 'cv', label: 'held keys', when: ARP },
    { id: 'c05', from: 'clock', to: 'arp', signal: 'gate', label: 'clock', when: ARP },
    { id: 'c06', from: 'arp', to: 'alloc', signal: 'cv', label: 'notes', when: ARP },
    { id: 'c15', from: 'alloc', to: 'glide', signal: 'cv', label: 'pitch' },
    { id: 'c17', from: 'glide', to: 'pitch', signal: 'cv', label: 'pitch' },
    {
      id: 'c19',
      from: 'perf',
      to: 'pitch',
      signal: 'cv',
      label: 'bend',
      levels: ['perf.bend_amount'],
    },
    { id: 'c20', from: 'pitch', to: 'osc1', signal: 'cv', label: 'pitch' },
    { id: 'c21', from: 'pitch', to: 'osc2', signal: 'cv', label: 'pitch' },
    {
      id: 'c22',
      from: 'osc1',
      to: 'mix',
      signal: 'audio',
      when: {
        any: [
          { id: 'osc1.wave', in: STANDARD },
          { id: 'osc1.special', in: SPECIALS },
        ],
      },
      levels: [{ id: 'mix.osc_balance', off: 5 }, OSCS_IN],
    },
    {
      id: 'c23',
      from: 'osc2',
      to: 'mix',
      signal: 'audio',
      // on OSC 1 it copies oscillator 1's wave, and is silent when that is OFF
      when: {
        any: [
          { id: 'osc2.wave', in: STANDARD },
          { id: 'osc2.special', in: SPECIALS },
          { id: 'osc1.wave', in: STANDARD },
          { id: 'osc1.special', in: SPECIALS },
        ],
      },
      levels: [{ id: 'mix.osc_balance', off: -5 }, OSCS_IN],
    },
    {
      id: 'c24',
      from: 'noise',
      to: 'mix',
      signal: 'audio',
      levels: [{ id: 'mix.noise_balance', off: -5 }],
    },
    { id: 'c25', from: 'mix', to: 'drive', signal: 'audio', levels: ['mix.filter_drive'] },
    { id: 'c26', from: 'drive', to: 'vcf', signal: 'audio' },
    {
      id: 'c27',
      from: 'alloc',
      to: 'vcf',
      signal: 'cv',
      label: 'tracking',
      when: { id: 'vcf.type', in: ['lp', 'bp', 'hp'] },
    },
    { id: 'c28', from: 'vcf', to: 'vca', signal: 'audio' },
    { id: 'c29', from: 'vca', to: 'out', signal: 'audio', levels: ['out.volume'] },
    { id: 'c30', from: 'alloc', to: 'trigsel', signal: 'gate' },
    {
      id: 'c31',
      from: 'clock',
      to: 'trigsel',
      signal: 'gate',
      label: 'repeats',
      // the arpeggiator's notes fire the envelopes instead, as the definition has it
      when: {
        all: [
          { id: 'trigsel.mode', in: ['rpt1', 'rpt2', 'rpt12'] },
          { id: 'alloc.function', in: ['norm', 'duo', 'n_hold', 'd_hold'] },
        ],
      },
    },
    { id: 'c32', from: 'trigsel', to: 'env1', signal: 'gate' },
    { id: 'c33', from: 'trigsel', to: 'env2', signal: 'gate' },
    { id: 'c34', from: 'env1', to: 'vca', signal: 'cv', label: 'loudness' },
    {
      id: 'c35',
      from: 'env2',
      to: 'vcf',
      signal: 'cv',
      label: 'cut-off',
      levels: [{ id: 'vcf.env_amount', off: 0 }],
    },
    {
      id: 'c36',
      from: 'env2',
      to: 'lfo',
      signal: 'cv',
      label: 'ENV routing',
      when: { id: 'lfo.wave', eq: 'env' },
    },
    {
      id: 'c37',
      from: 'alloc',
      to: 'lfo',
      signal: 'cv',
      label: 'KBD routing',
      when: { id: 'lfo.wave', eq: 'kbd' },
    },
    { id: 'c38', from: 'lfo', to: 'intro', signal: 'cv' },
    { id: 'c39', from: 'alloc', to: 'intro', signal: 'gate', label: 'reset' },
    toOsc('c40', 'intro', 'osc1', [{ id: 'intro.pitch_mod', off: 0 }]),
    toOsc('c41', 'intro', 'osc2', [{ id: 'intro.pitch_mod', off: 0 }]),
    {
      id: 'c42',
      from: 'intro',
      to: 'vcf',
      signal: 'cv',
      label: 'cut-off',
      levels: [{ id: 'intro.filter_amount', off: 0 }],
    },
    { id: 'c43', from: 'lfo', to: 'modw', signal: 'cv' },
    { id: 'c44', from: 'perf', to: 'modw', signal: 'cv', label: 'MOD wheel', levels: [WHEEL] },
    toOsc('c45', 'modw', 'osc1', ['modw.pitch_amount', WHEEL]),
    toOsc('c46', 'modw', 'osc2', ['modw.pitch_amount', WHEEL]),
    {
      id: 'c47',
      from: 'modw',
      to: 'vcf',
      signal: 'cv',
      label: 'cut-off',
      levels: ['modw.filter_amount', WHEEL],
    },
  ],
  jacks: {
    'jack.trig_tip': 'trigsel',
    'jack.trig_ring': 'trigsel',
    'jack.audio': 'out',
  },
  omitted: {
    seq: 'The sequencer is not modelled: the riff player under the keyboard plays the notes.',
    acc: 'The accompaniment envelope plays a running sequence, which is not modelled.',
    midi: 'The MIDI option is not modelled: the app’s keyboard is the kbd block.',
    c03: 'MIDI is not modelled.',
    c04: 'MIDI is not modelled.',
    c07: 'The sequencer is not modelled.',
    c08: 'The sequencer is not modelled.',
    c09: 'MIDI is not modelled.',
    c10: 'MIDI is not modelled.',
    c11: 'MIDI is not modelled.',
    c12: 'MIDI is not modelled.',
    c13: 'MIDI is not modelled.',
    c14: 'MIDI is not modelled.',
    c16: 'Oscillator 2’s pitch takes the same path as oscillator 1’s, drawn once as c15.',
    c18: 'Oscillator 2’s pitch takes the same path as oscillator 1’s, drawn once as c17.',
    c48: 'The accompaniment envelope plays a running sequence, which is not modelled.',
    c49: 'The accompaniment envelope plays a running sequence, which is not modelled.',
    c50: 'The accompaniment envelope plays a running sequence, which is not modelled.',
  },
};
