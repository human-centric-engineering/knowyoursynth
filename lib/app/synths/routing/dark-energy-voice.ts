/**
 * The signal routing the three Doepfer Dark Energys share. Their specs (`.context/app/synth-data/dark-energy/`,
 * `dark-energy-ii/`, `dark-energy-iii/`) give one module graph with the same ids; the first has one connection more, the
 * oscillator's triangle into the filter (LFM, c10), so the later two number what follows one lower. Each synth's routing
 * calls `darkRouting()` with its own variant; block and edge ids are the spec's, and controls and jacks are the
 * definitions' (`defs/dark-energy-kit.ts`).
 *
 * The sound path: the oscillator (or External Audio with it) into the filter, the VCA and the output. The LFOs and the
 * envelope reach the four modulation inputs through a three-way switch each. AM is a block of its own, though the specs
 * keep it in the VCA, because on the first version a cable in VCA A breaks both its sources at once.
 */
import type { RoutingBlock, RoutingEdge, SynthRouting } from '@/lib/app/synths/contract';
import type { Variant } from '@/lib/app/synths/defs/dark-energy-kit';

export function darkRouting(variant: Variant): SynthRouting {
  const one = variant === 'dark-energy';
  const two = variant === 'dark-energy-ii';
  const three = variant === 'dark-energy-iii';
  /** A connection past c09, by its number on the first version. */
  const c = (n: number): string => `c${one ? n : n - 1}`;
  /** XFM is a plain depth on the first version and either way of its centre on the others. */
  const xfm: RoutingEdge['levels'] = [
    one ? { id: 'vcf.xfm', pow: 2 } : { id: 'vcf.xfm', off: 0, pow: 2 },
  ];

  const blocks: RoutingBlock[] = [
    {
      id: 'midi',
      name: 'MIDI / USB interface',
      module: 'mode',
      symbol: 'midi',
      meter: 'gate',
      description:
        'Turns MIDI into voltages. The note (CV1) and the gate are wired to the voice; pitch bend (CV2), velocity (CV3) and the mod wheel (CV4) only reach their sockets on the back.',
      specs: [
        { label: 'Note voltage', value: '0 to 5 V, 1 V an octave' },
        { label: 'Key priority', value: 'Highest note as shipped' },
      ],
    },
    {
      id: 'vco',
      name: 'VCO',
      module: 'osc',
      meter: 'osc1',
      controls: [
        'vco.tune',
        'vco.range',
        'vco.pw',
        'vco.wave',
        'vco.fm',
        'vco.fm_source',
        'vco.pwm',
        'vco.pwm_source',
      ],
      description: `One oscillator with a square that is always on and a second wave, ${two ? 'a sawtooth or a clipped, inverted one' : 'a sawtooth or a triangle'}, added by Shape.`,
      specs: [
        { label: 'Range', value: one ? '10 Hz to 12 kHz' : '32 Hz to 4.2 kHz' },
        { label: 'Core', value: one ? 'Triangle' : 'Sawtooth' },
        ...(two ? [{ label: 'Warm-up', value: '20 to 30 minutes' }] : []),
      ],
    },
    {
      id: 'vcf',
      name: 'VCF',
      module: 'filter',
      passes: true,
      makes: { id: 'vcf.res', from: 8 },
      controls: [
        'vcf.freq',
        'vcf.res',
        one ? 'vcf.lm' : 'vcf.mode',
        'vcf.track',
        'vcf.xfm',
        'vcf.xfm_source',
      ],
      description: one
        ? 'A low-pass filter from the CEM3394 chip, moved by the keys, the envelope or LFO2, and the oscillator itself.'
        : 'A multimode filter that fades from low-pass through notch and high-pass to band-pass, moved by the keys and by the envelope or LFO2.',
      specs: [
        { label: 'Slope', value: one ? '24 dB per octave' : '12 dB per octave' },
        { label: 'Range', value: 'About 12 octaves' },
      ],
    },
    {
      id: 'am',
      name: 'AM',
      module: 'amp',
      symbol: 'util',
      passes: true,
      controls: ['vca.am_source', 'vca.am'],
      description: `Picks the envelope or LFO1 for the amplifier and sets how much of it goes there.${one ? ' A cable in VCA A takes the place of either.' : ''}`,
    },
    {
      id: 'vca',
      name: 'VCA',
      module: 'amp',
      passes: true,
      controls: ['vca.amp'],
      description:
        'The loudness. Amp holds it open, and AM adds the envelope or LFO1; the two together stop at full.',
      specs: [
        {
          label: 'Response',
          value: one ? 'Linear, exponential below −20 dB' : two ? 'Exponential' : 'Linear',
        },
      ],
    },
    {
      id: 'adsr',
      name: 'Envelope',
      module: 'env',
      meter: 'env1',
      controls: ['adsr.attack', 'adsr.decay', 'adsr.sustain', 'adsr.release', 'adsr.range'],
      stages: {
        attack: 'adsr.attack',
        decay: 'adsr.decay',
        sustain: 'adsr.sustain',
        release: 'adsr.release',
      },
      description:
        'One envelope for the loudness, the filter, the pitch and the pulse width, in three speed ranges.',
      specs: [{ label: 'Output', value: '0 to about 8 V' }],
    },
    ...([1, 2] as const).map((n): RoutingBlock => ({
      id: `lfo${n}`,
      name: `LFO${n}`,
      module: 'lfo',
      meter: n === 1 ? 'lfo' : 'lfo2',
      controls: [`lfo${n}.freq`, `lfo${n}.range`, `lfo${n}.shape`],
      description: `A triangle or a square, for the ${n === 1 ? 'pitch and the loudness' : 'pulse width and the filter'}${three ? ', restarted by a pulse at its Reset socket' : ''}.`,
      specs: [{ label: 'Range', value: 'About a minute a cycle to 5 kHz' }],
    })),
    {
      id: 'out',
      name: 'Output',
      module: 'out',
      passes: true,
      description: 'The Audio socket, mono. There is no volume knob.',
      specs: [{ label: 'Level', value: 'About 1 V peak to peak' }],
    },
  ];

  const by = (id: string, eq: string): RoutingEdge['when'] => ({ id, eq });
  const edges: RoutingEdge[] = [
    { id: 'c01', from: 'midi', to: 'vco', signal: 'cv', label: 'note (CV1)' },
    { id: 'c02', from: 'midi', to: 'adsr', signal: 'gate', breaks: 'j.gate_in' },
    {
      id: 'c03',
      from: 'lfo1',
      to: 'vco',
      signal: 'cv',
      label: 'pitch',
      when: by('vco.fm_source', 'lfo1'),
      levels: [{ id: 'vco.fm', pow: 2 }],
    },
    {
      id: 'c04',
      from: 'adsr',
      to: 'vco',
      signal: 'cv',
      label: 'pitch',
      when: by('vco.fm_source', 'adsr'),
      levels: [{ id: 'vco.fm', pow: 2 }],
    },
    {
      id: 'c05',
      from: 'lfo2',
      to: 'vco',
      signal: 'cv',
      label: 'pulse width',
      when: by('vco.pwm_source', 'lfo2'),
      levels: ['vco.pwm'],
    },
    {
      id: 'c06',
      from: 'adsr',
      to: 'vco',
      signal: 'cv',
      label: 'pulse width',
      when: by('vco.pwm_source', 'adsr'),
      levels: ['vco.pwm'],
    },
    {
      id: 'c07',
      from: 'vco',
      to: 'vcf',
      signal: 'audio',
      // silent with Shape off, PW at 0 and nothing moving the width; PW at 10, as silent, cannot be told here
      levels: [{ sum: [{ id: 'vco.wave', off: 'off' }, 'vco.pw', 'vco.pwm'] }],
      raisedBy: 'j.vco_pw',
    },
    {
      id: 'c08',
      from: 'lfo2',
      to: 'vcf',
      signal: 'cv',
      label: 'cutoff',
      when: by('vcf.xfm_source', 'lfo2'),
      levels: xfm,
    },
    {
      id: 'c09',
      from: 'adsr',
      to: 'vcf',
      signal: 'cv',
      label: 'cutoff',
      when: by('vcf.xfm_source', 'adsr'),
      levels: xfm,
    },
    ...(one
      ? [
          {
            id: 'c10',
            from: 'vco',
            to: 'vcf',
            signal: 'cv' as const,
            label: 'linear FM',
            levels: ['vcf.lm'],
          },
        ]
      : []),
    {
      id: c(11),
      from: 'midi',
      to: 'vcf',
      signal: 'cv',
      label: 'key track',
      when: { id: 'vcf.track', in: ['half', 'full'] },
    },
    { id: c(12), from: 'vcf', to: 'vca', signal: 'audio' },
    {
      id: c(13),
      from: 'lfo1',
      to: 'am',
      signal: 'cv',
      when: by('vca.am_source', 'lfo1'),
    },
    {
      id: c(14),
      from: 'adsr',
      to: 'am',
      signal: 'cv',
      when: by('vca.am_source', 'adsr'),
    },
    {
      id: 'am',
      from: 'am',
      to: 'vca',
      signal: 'cv',
      label: 'loudness',
      levels: ['vca.am'],
      ...(one ? { breaks: 'j.vca_a' } : {}),
    },
    { id: c(15), from: 'vca', to: 'out', signal: 'audio' },
  ];

  const jacks: Record<string, string> = {
    'j.vco_f': 'vco',
    'j.vco_pw': 'vco',
    'j.vcf_f': 'vcf',
    'j.vca_a': 'vca',
    'j.gate_in': 'adsr',
    'j.ext_audio': 'vcf',
    ...(three
      ? { 'j.lfo1_reset': 'lfo1', 'j.lfo2_reset': 'lfo2' }
      : { 'j.lfo1_out': 'lfo1', 'j.env_out': 'adsr' }),
    'j.audio_out': 'out',
    'j.cv1': 'midi',
    'j.cv2': 'midi',
    'j.cv3': 'midi',
    'j.cv4': 'midi',
    'j.gate_out': 'midi',
    'j.midi_in': 'midi',
  };

  return {
    synth: variant,
    out: 'out',
    blocks,
    edges,
    jacks,
    omitted: {
      arp: 'The arpeggiator is set by MIDI messages in learn mode and has no control on the panel, so the app does not model it.',
    },
  };
}
