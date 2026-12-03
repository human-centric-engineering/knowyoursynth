import { lessonStart, type LessonMap, type MapLinks } from '@/lib/app/learn/lesson-map';

/**
 * The lesson on the Behringer ODYSSEY (`f-learn` t-378), which copies the ARP Odyssey's panel.
 *
 * The lesson plays VCO-1. It has no octave switch: FREQUENCY COARSE is a slider marked in the hertz middle C plays,
 * 20 Hz to 2 kHz over two decades (`vcoHz`), so each of the lesson's octaves is a place on it, 8' where middle C plays
 * 261.6 Hz, each octave 1.505 further. Its wave is picked in the mixer, sawtooth or pulse, and PULSE WIDTH narrows the
 * pulse from a square at the bottom.
 *
 * The two envelopes are the panel's two, as the ODYSSEY's own default has them: the ADSR on the VCF and the AR on the
 * VCA. The AR has no decay and no sustain, so the lesson's loudness Decay turns its RELEASE and its sustain and release
 * switch are marked absent, as on the SH-5 (`maps/sh-5.ts`). The VCF's second slider, on LFO, is the LFO's route and
 * depth at once; its first, on KYBD CV, is key tracking.
 *
 * The sounds are the Model D's (`maps/model-d.ts`) carried over through the two engines' curves: the same cutoff in
 * Hz on the ODYSSEY's 16 Hz to 16 kHz, the same envelope times in seconds, Amount for its 8 octaves to the Model D's
 * 8.5. The AR's RELEASE is the Model D's release. There is no triangle, so the Pad plays a sawtooth.
 */

/** FREQUENCY COARSE where middle C plays each octave: 8' at 261.6 Hz, an octave 10 × log₁₀₀ 2 apart. */
const COARSE = { '32': 2.573, '16': 4.078, '8': 5.583, '4': 7.088, '2': 8.593 } as const;

/** The VCF's second slider on the LFO sine, the smooth sweep the lesson draws. */
const LFO_ROUTE = { 'vcf.mod2_src': 'lfo_sine' };

/**
 * Every sound starts from this: VCO-1 alone into the filter, playing the keys, nothing moving it, noise (not the ring
 * modulator) on the mixer's first slider, the ADSR on the VCF and the AR fully on the VCA, both fired by the keys, the
 * VCF's first slider on the keyboard, no high-pass, no drive.
 */
const QUIET = {
  'mixer.vco2': 0,
  'mixer.noise_ring_src': 'noise',
  'vco1.kybd': 'audio_kybd_on',
  'vco1.fine': 5,
  'vco1.fm1': 0,
  'vco1.fm2': 0,
  'vco1.pwm': 0,
  'kbd.transpose': 'normal',
  'vcf.mod1_src': 'kybd_cv',
  ...LFO_ROUTE,
  'vcf.env_src': 'adsr',
  'vca.env_src': 'ar',
  'vca.env': 10,
  'vca.gain': 0,
  'hpf.cutoff': 0,
  'drive.on': false,
  'repeat.adsr': 'kybd_gate',
  'repeat.ar': 'kybd_gate',
};

/** VCO-1's pulse into the mixer at a width (0 is square). */
const pulse = (pw: number) => ({ 'mixer.vco1_src': 'pulse', 'vco1.pw': pw });

const LINKS: MapLinks = {
  wave: {
    control: 'mixer.vco1_src',
    near: 1.5,
    options: {
      saw: { 'mixer.vco1_src': 'saw' },
      sq: pulse(0),
      wide: pulse(4.4),
      narrow: pulse(8),
    },
  },
  range: {
    control: 'vco1.coarse',
    near: 0.75,
    options: {
      '32': { 'vco1.coarse': COARSE['32'] },
      '16': { 'vco1.coarse': COARSE['16'] },
      '8': { 'vco1.coarse': COARSE['8'] },
      '4': { 'vco1.coarse': COARSE['4'] },
      '2': { 'vco1.coarse': COARSE['2'] },
    },
  },
  knobs: {
    cutoff: { control: 'vcf.freq', at: [0, 10] },
    emphasis: { control: 'vcf.resonance', at: [0, 10] },
    amount: { control: 'vcf.env', at: [0, 10] },
    filterAttack: { control: 'adsr.attack', at: [0, 10] },
    filterDecay: { control: 'adsr.decay', at: [0, 10] },
    filterSustain: { control: 'adsr.sustain', at: [0, 10] },
    loudAttack: { control: 'ar.attack', at: [0, 10] },
    loudDecay: { control: 'ar.release', at: [0, 10] },
  },
  release: {
    filterRelease: { kind: 'knob', control: 'adsr.release', on: 6, off: 0 },
  },
  more: {
    oscLevel: { control: 'mixer.vco1', at: [0, 10] },
    noise: { control: 'mixer.noise_ring', at: [0, 10] },
    lfoRate: { control: 'lfo.freq', at: [0, 10] },
    lfoDepth: { control: 'vcf.mod2', at: [0, 10] },
    lfoRoute: LFO_ROUTE,
    glide: { control: 'kbd.portamento', at: [0, 10] },
    keyTrack: [{ control: 'vcf.mod1', on: 10, off: 0 }],
  },
};

export const odysseyMap: LessonMap = {
  synthId: 'behringer-odyssey',
  ...LINKS,
  absent: {
    loudSustain: {
      why: 'The AR has no sustain: it holds full volume while a key is down. For a note that dies away while held, keep it short, or set the VCA’s switch to ADSR so the loudness follows the filter’s envelope.',
      reads: 10,
    },
    loudRelease: {
      why: 'The AR always fades over its RELEASE, the Decay slider here. Turn it down for a note that stops dead.',
      reads: true,
    },
    lfoToFilter: {
      why: 'No switch: the VCF’s S/H / LFO slider is both. With its switch on LFO, up from the bottom the LFO moves the cutoff; at the bottom it does not.',
    },
  },
  base: lessonStart(LINKS, QUIET),
  sounds: {
    bass: {
      'mixer.vco1_src': 'saw',
      'vco1.coarse': COARSE['16'],
      'vcf.freq': 3.7,
      'vcf.resonance': 1.9,
      'vcf.env': 4.3,
      'adsr.attack': 0,
      'adsr.decay': 6.1,
      'adsr.sustain': 3,
      'adsr.release': 5.9,
      'ar.attack': 0,
      'ar.release': 5.9,
    },
    acid: {
      ...pulse(0),
      'vco1.coarse': COARSE['8'],
      'vcf.freq': 3.1,
      'vcf.resonance': 8.3,
      'vcf.env': 7.4,
      'adsr.attack': 0,
      'adsr.decay': 5.3,
      'adsr.sustain': 0,
      'adsr.release': 5,
      'ar.attack': 0,
      'ar.release': 0.3,
    },
    pluck: {
      'mixer.vco1_src': 'saw',
      'vco1.coarse': COARSE['4'],
      'vcf.freq': 4.3,
      'vcf.resonance': 2.9,
      'vcf.env': 6.4,
      'adsr.attack': 0,
      'adsr.decay': 5.1,
      'adsr.sustain': 0,
      'adsr.release': 4.8,
      'ar.attack': 0,
      'ar.release': 6,
    },
    pad: {
      'mixer.vco1_src': 'saw',
      'vco1.coarse': COARSE['8'],
      'vcf.freq': 4.7,
      'vcf.resonance': 1.4,
      'vcf.env': 3.2,
      'adsr.attack': 9.1,
      'adsr.decay': 7.8,
      'adsr.sustain': 6,
      'adsr.release': 7.7,
      'ar.attack': 9.5,
      'ar.release': 7.8,
    },
    wow: {
      ...pulse(0),
      'vco1.coarse': COARSE['16'],
      'vcf.freq': 2.9,
      'vcf.resonance': 5.8,
      'vcf.env': 8,
      'adsr.attack': 7.4,
      'adsr.decay': 6.5,
      'adsr.sustain': 1,
      'adsr.release': 6.3,
      'ar.attack': 0,
      'ar.release': 6.3,
    },
  },
  crops: {
    oscbank: {
      areas: ['vco1', 'mixer'],
      settings: ['range', 'wave'],
      caption:
        'VCO-1’s FREQUENCY COARSE and PULSE WIDTH, and the mixer’s VCO-1 switch, which picks the wave.',
    },
    filter: {
      areas: ['vcf'],
      rect: { x: 1192.8, y: 16.8, w: 418.6, h: 263.2 },
      settings: ['cutoff', 'emphasis'],
      caption: 'VCF FREQ and RESONANCE, top of the filter section.',
    },
    contours: {
      areas: ['vcf', 'vca', 'env'],
      settings: [
        'filterAttack',
        'filterDecay',
        'filterSustain',
        'filterRelease',
        'loudAttack',
        'loudDecay',
        'amount',
      ],
      caption:
        'The VCF’s ADSR / AR slider and the VCA’s, then the AR on top and the ADSR below it on the right.',
    },
    loudness: {
      areas: ['vca', 'env'],
      settings: ['loudAttack', 'loudDecay'],
      caption: 'The VCA’s AR / ADSR slider, its switch on AR, and the AR, top right.',
    },
    mixer: {
      areas: ['mixer'],
      settings: ['oscLevel', 'noise'],
      caption: 'The audio mixer: NOISE / RING MOD, VCO-1 and VCO-2, each with a switch below.',
    },
    controllers: {
      areas: ['controller', 'lfo_sh', 'vcf'],
      settings: ['lfoRate', 'lfoDepth', 'lfoToFilter', 'glide'],
      caption: 'PORTAMENTO on the left, LFO FREQ, and the VCF’s S/H / LFO slider.',
    },
    voice: {
      areas: ['vcf'],
      settings: ['keyTrack', 'emphasis', 'cutoff', 'amount'],
      caption: 'The VCF’s first slider, on KYBD CV, is key tracking.',
    },
  },
  where: {
    stages: 'VCO-1, the VCF, the VCA and the envelope generators',
    octave: 'FREQUENCY COARSE on VCO-1: there is no octave switch',
    waves: 'The mixer’s VCO-1 switch (sawtooth or pulse), and PULSE WIDTH',
    filter: 'VCF FREQ, then RESONANCE',
    contour: 'The VCF’s ADSR / AR slider, its switch on ADSR, then the ADSR',
    fade: 'The AR, with the VCA’s switch on AR: ATTACK and RELEASE (it has no sustain)',
  },
  meters: { filter: 'env1', loud: 'env2' },
  copy: {
    stations: { osc: 'VCO-1', filter: 'VCF', amp: 'VCA and AR' },
    envelopes: { filter: 'ADSR on the VCF', loud: 'AR on the VCA' },
    octave:
      "The ODYSSEY has no octave switch. FREQUENCY COARSE is marked in the hertz middle C plays, so 8' is about 262 Hz, 16' half that.",
    osc: 'There are two VCOs. Learn on VCO-1: up in the mixer, VCO-2 down. Its wave is picked by the switch under its mixer slider, sawtooth or pulse.',
    env: 'Two envelope generators: the ADSR, and the AR, which only rises and falls. The lesson gives the ADSR to the filter and the AR to the loudness, as the ODYSSEY starts out. The AR holds full while a key is down, so its RELEASE is the loudness’s only fade.',
    release: 'ADSR release on',
    mixer:
      'A slider for each source and a switch under it: the first picks noise or the ring modulator, the others each VCO’s sawtooth or pulse. Noise is white or pink.',
    lfo: 'No single “LFO to filter” switch. Set the VCF’s S/H / LFO switch to LFO, then raise its slider. LFO FREQ sets the speed.',
    voice: [
      'Hold a note and raise RESONANCE slowly. Listen for a thin whistle on top.',
      'Set the VCF’s ADSR / AR slider to zero, so only VCF FREQ sets the whistle’s pitch.',
      'Turn VCO-1 down to 0 in the mixer. The whistle is now the whole sound.',
      'Push the VCF’s first slider, on KYBD CV, to the top. The cutoff then moves an octave for every octave you play, so the whistle plays in tune.',
      'Leave a touch of NOISE in the mixer for a breathy, flute-like edge.',
    ],
    labels: {
      osc: 'VCO-1',
      emphasis: 'Resonance',
      amount: 'VCF ADSR',
      envAmount: 'VCF ADSR',
      depth: 'VCF LFO',
      toFilter: 'VCF LFO',
    },
  },
};
