import { lessonStart, type LessonMap, type MapLinks } from '@/lib/app/learn/lesson-map';

/**
 * The lesson on the Behringer PRO-800 (`f-learn` t-382), which copies Sequential's Prophet-600. It has every idea the
 * lesson teaches, laid out much as the Pro-1's (`maps/pro-1.ts`): two four-knob envelopes, each with its own RELEASE,
 * ENVELOPE AMOUNT, NOISE, GLIDE and an LFO with a FILTER destination switch.
 *
 * It is an eight-voice polysynth. The owner ruled on 2026-12-03 that it goes on the picker anyway, played as one voice:
 * `base` keeps UNISON TRACK and both arpeggiator buttons off, so a held key plays one voice of its own, as the Default
 * patch has it. So GLIDE slides each voice from the note that voice last played, as the Prophet-600's does, not from the
 * note before; the lesson's LFO note says so, and that UNISON TRACK makes it slide note to note (a call recorded on t-382).
 *
 * The lesson plays OSC A, the oscillator the Default patch mixes in. Its waves are three switches that can be on
 * together, so each lesson wave is all three set, with PULSE WIDTH for the square and the two pulses (5 is square; the
 * Model D's wide pulse is 30% duty, its narrow 14%). FREQUENCY steps in whole octaves, five places two either side of
 * its middle, so an octave is a place on the knob: 5 is 8'. ENVELOPE AMOUNT turns either way from its centre; the
 * lesson's amount is its right half. KEYBOARD is a three-way switch, OFF, 1/2 and FULL; the lesson's key tracking is
 * FULL, so 1/2 reads as off. ENVELOPE AMOUNT left of its centre closes the filter, which the lesson does not teach; it
 * reads as an amount of 0.
 *
 * The sounds are the Model D's (`maps/model-d.ts`) carried over through the two engines' curves: the same cutoff in Hz
 * (CUTOFF runs 16 Hz to 20 kHz), the same envelope times in seconds, resonance on the engine's common scale, and
 * ENVELOPE AMOUNT for its seven octaves at +5 to the Model D's 8.5 at 10. The attacks the Model D gives as 0 are 0
 * here, and a release the Model D switches off is RELEASE at 0. The Pad plays a triangle, the nearest wave to the
 * shark tooth. Listening is still to do.
 */

/** OSC A's wave switches, and its pulse width where the pulse is on (5 is square). */
const waveA = (saw: boolean, tri: boolean, pw?: number) => ({
  'osc1.saw': saw,
  'osc1.tri': tri,
  'osc1.pulse': pw !== undefined,
  ...(pw !== undefined ? { 'osc1.pw': pw } : {}),
});

/** FREQUENCY's places: five octaves, 2.5 apart, 8' at the middle. */
const OCTAVE = { '32': 0, '16': 2.5, '8': 5, '4': 7.5, '2': 10 } as const;

/**
 * Every sound starts from this: OSC A alone into the filter (OSC B's LEVEL down), no sync, no Poly-Mod, a triangle LFO
 * reaching neither the oscillators' pitch nor their pulse widths, one voice a key (no unison, no arpeggiator).
 */
const QUIET = {
  'osc1.sync': false,
  'osc2.level': 0,
  'pmod.env': 0,
  'pmod.oscb': 0,
  'pmod.freqA': false,
  'pmod.filter': false,
  'lfo.shape': 'tri',
  'lfo.freq': false,
  'lfo.pw': false,
  'voice.unison': false,
  'arp.updn': false,
  'arp.assign': false,
};

const LINKS: MapLinks = {
  wave: {
    control: 'osc1.saw',
    // PULSE WIDTH thins either side of 5, so a width above it reads as its mirror below: 7.1 is the wide pulse. Its
    // tolerance spans the gaps between the three pulses, so any width on the pulse reads as the nearest of them.
    near: { 'osc1.pw': 1.25 },
    mirror: { 'osc1.pw': 5 },
    options: {
      tri: waveA(false, true),
      saw: waveA(true, false),
      sq: waveA(false, false, 5),
      wide: waveA(false, false, 2.9),
      narrow: waveA(false, false, 1.2),
    },
  },
  range: {
    control: 'osc1.freq',
    // The knob steps at 1.25 either side of each place; a hand-set FREQUENCY reads as the octave it plays.
    near: 1.25,
    // On a tie, exactly between two places, the knob rounds up an octave, and the first option wins. Number-like keys
    // iterate in ascending order whatever order they are written in, so '2' comes first and the higher octave wins.
    options: {
      '2': { 'osc1.freq': OCTAVE['2'] },
      '4': { 'osc1.freq': OCTAVE['4'] },
      '8': { 'osc1.freq': OCTAVE['8'] },
      '16': { 'osc1.freq': OCTAVE['16'] },
      '32': { 'osc1.freq': OCTAVE['32'] },
    },
  },
  knobs: {
    cutoff: { control: 'vcf.cutoff', at: [0, 10] },
    emphasis: { control: 'vcf.res', at: [0, 10] },
    amount: { control: 'vcf.env', at: [0, 5] },
    filterAttack: { control: 'fenv.attack', at: [0, 10] },
    filterDecay: { control: 'fenv.decay', at: [0, 10] },
    filterSustain: { control: 'fenv.sustain', at: [0, 10] },
    loudAttack: { control: 'aenv.attack', at: [0, 10] },
    loudDecay: { control: 'aenv.decay', at: [0, 10] },
    loudSustain: { control: 'aenv.sustain', at: [0, 10] },
  },
  release: {
    filterRelease: { kind: 'knob', control: 'fenv.release', on: 6, off: 0 },
    loudRelease: { kind: 'knob', control: 'aenv.release', on: 6, off: 0 },
  },
  more: {
    oscLevel: { control: 'osc1.level', at: [0, 10] },
    noise: { control: 'noise.level', at: [0, 10] },
    lfoRate: { control: 'lfo.rate', at: [0, 10] },
    lfoDepth: { control: 'lfo.amount', at: [0, 10] },
    lfoToFilter: { control: 'lfo.filter', on: true, off: false },
    lfoRoute: {},
    glide: { control: 'glide.time', at: [0, 10] },
    keyTrack: [{ control: 'vcf.kbd', on: 'full', off: 'off' }],
  },
};

/** One sound: OSC A's wave and octave, the filter, the filter envelope and the amplifier envelope, A D S R. */
const sound = (
  wave: Record<string, number | boolean>,
  octave: keyof typeof OCTAVE,
  cutoff: number,
  res: number,
  amount: number,
  fenv: [number, number, number, number],
  aenv: [number, number, number, number]
) => ({
  ...wave,
  'osc1.freq': OCTAVE[octave],
  'vcf.cutoff': cutoff,
  'vcf.res': res,
  'vcf.env': amount,
  'fenv.attack': fenv[0],
  'fenv.decay': fenv[1],
  'fenv.sustain': fenv[2],
  'fenv.release': fenv[3],
  'aenv.attack': aenv[0],
  'aenv.decay': aenv[1],
  'aenv.sustain': aenv[2],
  'aenv.release': aenv[3],
});

export const pro800Map: LessonMap = {
  synthId: 'pro-800',
  ...LINKS,
  base: lessonStart(LINKS, QUIET),
  sounds: {
    bass: sound(waveA(true, false), '16', 3.6, 2, 2.4, [0, 6.1, 3, 6.1], [0, 6, 10, 6]),
    acid: sound(waveA(false, false, 5), '8', 3, 8.4, 4.3, [0, 5.6, 0, 5.6], [0, 6, 8, 0]),
    pluck: sound(waveA(true, false), '4', 4.2, 2.9, 3.6, [0, 5.4, 0, 5.4], [0, 6, 0, 6]),
    pad: sound(waveA(false, true), '8', 4.8, 1.5, 1.8, [7.4, 7.3, 6, 7.3], [7.7, 7.3, 10, 7.3]),
    wow: sound(waveA(false, false, 5), '16', 2.8, 5.9, 4.6, [6.3, 6.4, 1, 6.4], [0, 6.2, 10, 6.2]),
  },
  crops: {
    oscbank: {
      areas: ['oscA'],
      settings: ['range', 'wave'],
      caption: 'OSC A’s FREQUENCY knob, its three SHAPE switches and PULSE WIDTH, top row.',
    },
    filter: {
      areas: ['filter'],
      settings: ['cutoff', 'emphasis'],
      caption: 'CUTOFF and RESONANCE, the first two knobs of the filter.',
    },
    contours: {
      areas: ['filter', 'fenv', 'aenv'],
      settings: [
        'filterAttack',
        'filterDecay',
        'filterSustain',
        'filterRelease',
        'loudAttack',
        'loudDecay',
        'loudSustain',
        'loudRelease',
        'amount',
      ],
      caption:
        'ENVELOPE AMOUNT in the filter’s top row, then the filter envelope below it, then the amplifier’s.',
    },
    loudness: {
      areas: ['aenv'],
      settings: ['loudAttack', 'loudDecay', 'loudSustain', 'loudRelease'],
      caption: 'The bottom row, AMPLIFIER, is the amplifier’s envelope.',
    },
    mixer: {
      // The column of LEVEL and NOISE knobs at the right-hand end of the oscillators and Poly-Mod.
      areas: ['oscA', 'oscB', 'noise'],
      rect: { x: 1178, y: 0, w: 165, h: 471 },
      settings: ['oscLevel', 'noise'],
      caption:
        'No mixer section: each oscillator’s LEVEL ends its row, and NOISE sits below them. Each is off at 0.',
    },
    controllers: {
      areas: ['lfo', 'glide'],
      settings: ['lfoRate', 'lfoDepth', 'lfoToFilter', 'glide'],
      caption:
        'LFO-MOD along the bottom: FREQUENCY, INITIAL AMOUNT and the FILTER destination switch, then GLIDE.',
    },
    voice: {
      areas: ['filter'],
      settings: ['keyTrack', 'emphasis', 'cutoff', 'amount'],
      caption: 'KEYBOARD is the three-way switch at the end of the filter’s top row.',
    },
  },
  where: {
    stages: 'OSC A, the filter, the amplifier envelope',
    octave: 'FREQUENCY on OSC A',
    waves: 'The SHAPE switches on OSC A, with PULSE WIDTH for the pulses',
    filter: 'CUTOFF, then RESONANCE',
    contour: 'ENVELOPE AMOUNT, then the filter envelope knobs',
    fade: 'The AMPLIFIER knobs, bottom row',
  },
  meters: { filter: 'env1', loud: 'env2' },
  copy: {
    stations: { osc: 'OSC A', filter: 'Filter', amp: 'Amplifier' },
    envelopes: { filter: 'filter envelope', loud: 'amplifier envelope' },
    octave:
      "FREQUENCY steps in whole octaves: the middle plays where the lesson’s 8' does, and each step either side is an octave, two each way.",
    osc: 'There are two oscillators. Learn on OSC A: its LEVEL up, OSC B’s down to 0. Its three SHAPE switches can be on together; the lesson sets one at a time. It is a polysynth, but with UNISON TRACK off each key plays one voice of its own.',
    env: 'Two envelopes with all four knobs, the filter’s above the amplifier’s. RELEASE is a knob of its own; the lesson’s switch turns it up, or down to nothing so the note stops dead.',
    release: 'Release on',
    mixer:
      'No mixer section: OSC A’s and OSC B’s LEVEL knobs end their rows, with NOISE below them. A source is off at 0.',
    lfo: 'Turn LFO-MOD’s INITIAL AMOUNT up, then switch its FILTER destination on. The mod wheel adds more on top. With eight voices, GLIDE slides each voice from the note it last played, so a tune smears rather than sliding note to note; UNISON TRACK puts all eight on one key, and then it slides as a one-voice synth does.',
    voice: [
      'Hold a note and raise RESONANCE slowly. Listen for a thin whistle on top.',
      'Set ENVELOPE AMOUNT to its centre, so only CUTOFF sets the whistle’s pitch.',
      'Turn OSC A’s LEVEL down to 0. The whistle is now the whole sound.',
      'Set KEYBOARD to FULL. The cutoff then moves an octave for every octave you play, so the whistle plays in tune.',
      'Leave a touch of NOISE for a breathy, flute-like edge.',
    ],
    labels: {
      osc: 'OSC A',
      emphasis: 'Resonance',
      amount: 'Envelope amount',
      envAmount: 'Envelope amount',
      depth: 'Initial amount',
      toFilter: 'LFO to filter',
    },
  },
};
