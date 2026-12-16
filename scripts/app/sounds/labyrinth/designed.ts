/**
 * Sounds designed for the Labyrinth (t-271) by the method in `.context/app/sequencer-synths.md`: each shows one thing
 * only this synth does. Two sequencers of different lengths turning a melody over against a filter pattern; CORRUPT
 * letting a melody wander while its rhythm holds; CHAIN SEQ joining the two into one sixteen-bit line; and, with the
 * sequencers stopped, the folder and the through-zero FM played from the keys.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { held } from '@/scripts/app/sounds/lesson-writer';
import {
  QTZ,
  cutAt,
  decayAt,
  edit,
  modAt,
  notes,
  run,
  seq,
  vcoAt,
} from '@/scripts/app/sounds/labyrinth/kit';

const PLAY_WHY =
  'RUN / STOP lit, on the app’s clock: both sequencers step a sixteenth at a time while Play runs. EDIT off shows the lamps live, green under each play head and red on each on bit.';

export const DESIGNED: SoundSpec[] = [
  {
    id: 'lab-five-against-eight',
    name: 'Five Against Eight',
    ref: 'An eight-bit melody against a five-bit filter pattern: the two lengths take 40 steps to line up again',
    artist: 'Minimalism',
    tags: ['seq', 'minimal', 'polyrhythm'],
    level: 2,
    blurb:
      'A plucked eight-bit melody whose brightness follows a five-bit pattern, so each time round it is lit differently.',
    how: 'The Labyrinth’s two sequencers can be different lengths. Here SEQ1, eight bits long, plays the notes and fires the envelopes, and SEQ2, five bits long, only moves the cutoff (VCF SEQ2 AMT; EG TRIG MIX fully anticlockwise keeps its triggers out). Eight against five comes round every 40 steps, two and a half bars, so the same melody is heard with its accents in new places. ORDER VCW→VCF gives the filter the folded sine, which has harmonics for it to work on.',
    bpm: 112,
    riff: held(4),
    steps: [
      {
        title: 'A folded tone',
        module: 'filter',
        why: 'The VCO an octave down, folded; ORDER VCW→VCF sends the folded sound into the filter, and BLEND fully clockwise is the filter path alone.',
        set: {
          'vco.freq': vcoAt('C3'),
          'vcw.fold': 4,
          'vcw.order': 'vcwVcf',
          'blend.amount': 10,
        },
        listen: 'with a key, a reedy, folded tone.',
      },
      {
        title: 'Pluck',
        module: 'filter',
        why: 'The filter low with resonance and EG1 opening it; both envelopes short.',
        set: {
          'vcf.cutoff': cutAt(500),
          'vcf.resonance': 5,
          'vcf.eg1_amt': 1.5,
          'eg1.decay': decayAt(0.15),
          'eg2.decay': decayAt(0.3),
        },
        listen: 'with a key, a resonant pluck.',
      },
      {
        title: 'Eight and five',
        module: 'mod',
        why: 'Under EDIT, SEQ1 an eight-bit melody in C major and SEQ2 five bits, two of them on: the root, and an octave that opens the cutoff an octave further. EG TRIG MIX fully anticlockwise: only SEQ1 fires the envelopes.',
        set: {
          ...edit(),
          ...seq(1, 'x.xx.x.x', [0, 4, 7, 9, 12]),
          ...seq(2, 'x..x.', [0, 12]),
          'vcf.seq2_amt': 10,
          'trigmix.amount': 0,
        },
        notes: { 'trigmix.amount': 'SEQ2’s bits move the filter but play no notes' },
      },
      {
        title: 'Run',
        module: 'mod',
        why: PLAY_WHY,
        set: { ...edit(false), ...run() },
        listen:
          'the same melody each bar, its bright notes falling in different places until it comes round after 40 steps.',
      },
    ],
    context: {
      'seq2.len': 'In this sound: five bits against SEQ1’s eight, the whole idea.',
      'vcf.seq2_amt': 'In this sound: how far SEQ2’s octave bit opens the filter.',
    },
    tweaks: [
      {
        id: 'seq2.len',
        try: 'Set SEQ2 LENGTH to 3 (under EDIT)',
        hear: 'Three against eight: the bright notes cycle faster, round every 24 steps.',
      },
      {
        id: 'trigmix.amount',
        try: 'Turn EG TRIG MIX to 12 o’clock',
        hear: 'SEQ2’s bits play notes too, repeating SEQ1’s: a busier, syncopated line.',
      },
    ],
  },
  {
    id: 'lab-slow-corruption',
    name: 'Slow Corruption',
    ref: 'A pentatonic melody that wanders note by note while its rhythm stays fixed: CORRUPT below 12 o’clock',
    artist: 'Generative music',
    tags: ['seq', 'generative', 'ambient'],
    level: 2,
    blurb:
      'A soft pentatonic melody that rewrites itself a note at a time, its rhythm never changing.',
    how: 'CORRUPT changes the bit under the write head as it passes. Up to 12 o’clock it changes only the voltages, about one pass in four at 12 o’clock, so the rhythm holds while the notes drift; past 12 o’clock it flips bits too. At 3 the melody drifts slowly, always in the pentatonic scale. BUFFER brings back the pattern the sound started with. A slow vibrato and a long EG2 make it a music box left running.',
    bpm: 90,
    riff: held(4),
    steps: [
      {
        title: 'A soft voice',
        module: 'osc',
        why: 'The sine a little folded with some BIAS, a slow vibrato from the MOD VCO, and a long EG2.',
        set: {
          'vcw.fold': 2,
          'vcw.bias': 1,
          'mvco.freq': modAt(4.5),
          'vco.fm_amt': 0.15,
          'eg2.decay': decayAt(0.9),
        },
        listen: 'with a key, a soft, ringing note with a slight waver.',
      },
      {
        title: 'A melody',
        module: 'mod',
        why: 'Under EDIT, Pentatonic on the quantiser and five notes on SEQ1.',
        set: {
          ...edit(),
          'seq.quantize': QTZ.pentatonic,
          ...seq(1, 'x.x.xx.x', [0, 7, 4, 9, 12], 6),
        },
      },
      {
        title: 'Corrupt it',
        module: 'mod',
        why: 'SEQ1 CORRUPT at 3: now and then a note takes a new voltage as the write head passes.',
        set: { 'seq1.corrupt': 3 },
      },
      {
        title: 'Run',
        module: 'mod',
        why: PLAY_WHY,
        set: { ...edit(false), ...run() },
        listen: 'the melody slowly changing its notes, the rhythm the same every bar.',
      },
    ],
    context: {
      'seq1.corrupt':
        'In this sound: how quickly the melody wanders. Below 12 o’clock the rhythm never changes.',
      'seq1.cv_range': 'In this sound: how far a corrupted note can stray from the root.',
    },
    tweaks: [
      {
        id: 'seq1.corrupt',
        try: 'Turn SEQ1 CORRUPT to 8',
        hear: 'Bits flip as well: notes drop out and new ones appear, and the rhythm starts to change.',
      },
      {
        id: 'seq.buffer',
        try: 'Click BUFFER',
        hear: 'The melody snaps back to the one the sound started with, then begins to wander again.',
      },
    ],
  },
  {
    id: 'lab-sixteen-bit-line',
    name: 'Sixteen-Bit Line',
    ref: 'Both sequencers chained into one sixteen-bit bassline that repeats once a bar',
    artist: 'Sequencer music',
    tags: ['bass', 'seq', 'chain'],
    level: 2,
    blurb: 'A folded, punchy bassline sixteen steps long: SEQ1’s eight bits, then SEQ2’s.',
    how: 'Each sequencer has eight bits; CHAIN SEQ joins them into one sixteen-bit pattern, SEQ1’s bits then SEQ2’s, a whole bar of sixteenths. The VCO is low and folded, with EG1 opening the folder on each note for a punchy attack. ORDER VCF→VCW filters before folding, so the filter’s resonance is folded too.',
    bpm: 116,
    riff: held(4),
    steps: [
      {
        title: 'A low, folded voice',
        module: 'osc',
        why: 'The VCO two octaves down and the mixer a little past unity; ORDER VCF→VCW with the folder heard alone; EG1 opens FOLD on each note.',
        set: {
          'vco.freq': vcoAt('C2'),
          'mix.vco': 6,
          'vcw.order': 'vcfVcw',
          'vcw.fold': 3,
          'vcw.eg1_amt': 2,
          'vcf.cutoff': cutAt(900),
          'vcf.resonance': 5,
          'eg1.decay': decayAt(0.12),
          'eg2.decay': decayAt(0.22),
        },
        listen: 'with a key, a punchy, buzzing bass note.',
      },
      {
        title: 'Two halves',
        module: 'mod',
        why: 'Under EDIT, Minor 7th on the quantiser; SEQ1 the first half of the line, SEQ2 the second.',
        set: {
          ...edit(),
          'seq.quantize': QTZ.min7,
          ...seq(1, 'x.xx..x.', [0, 0, 12, 10]),
          ...seq(2, 'x..x.xx.', [0, 7, 3, 12]),
        },
      },
      {
        title: 'Chain',
        module: 'mod',
        why: 'CHAIN SEQ lit: one sixteen-bit pattern.',
        set: { 'seq.chain': true },
      },
      {
        title: 'Run',
        module: 'mod',
        why: PLAY_WHY,
        set: { ...edit(false), ...run() },
        listen:
          'a sixteen-step bassline that repeats once a bar, the play head crossing all sixteen lamps.',
      },
    ],
    context: {
      'seq.chain': 'In this sound: joins the two eight-bit halves into one bar.',
      'vcw.eg1_amt': 'In this sound: the bite at the start of each note.',
    },
    tweaks: [
      {
        id: 'seq.chain',
        try: 'Put CHAIN SEQ out',
        hear: 'Each sequencer loops its own half: two eight-step lines playing at once.',
      },
      {
        id: 'vcw.fold',
        try: 'Turn FOLD to 7',
        hear: 'A brighter, glassier bass that cuts through.',
      },
    ],
  },
  {
    id: 'lab-folded-bass',
    name: 'Folded Bass',
    ref: 'A plucked bass from the sine and the wavefolder, played from the keys with the sequencers stopped',
    artist: 'West Coast synthesis',
    tags: ['bass', 'keys', 'pluck'],
    level: 1,
    blurb: 'A round, plucked bass that starts bright and softens as the folds fall away.',
    how: 'With the sequencers stopped, a key transposes the quantised root and fires both envelopes, so the Labyrinth plays like a keyboard synth. A sine through the wavefolder is a West Coast bass: EG1 on FOLD makes each note start bright and fold back to the plain sine as it falls, with no filter at all. QTZ SCALE on Chromatic lets every key sound.',
    bpm: 104,
    riff: notes([
      [0, 'C2', 0.5],
      [0.75, 'C2', 0.25],
      [1.5, 'Eb2', 0.5],
      [2, 'F2', 0.5],
      [3, 'G2', 0.25],
      [3.5, 'Bb1', 0.5],
      [4, 'C2', 0.5],
      [4.75, 'C2', 0.25],
      [5.5, 'Eb2', 0.5],
      [6, 'G2', 0.5],
      [7, 'F2', 0.5],
    ]),
    steps: [
      {
        title: 'Every key',
        module: 'mod',
        why: 'Under EDIT, Chromatic on the quantiser: a key transposes the root by its own semitones. RUN / STOP stays dark, so keys play notes.',
        set: { ...edit(), 'seq.quantize': QTZ.chromatic },
      },
      {
        title: 'Folds that fall',
        module: 'filter',
        why: 'The mixer a little hot; some FOLD with BIAS, and EG1 adding more on each note; EG1 a little shorter than EG2.',
        set: {
          ...edit(false),
          'mix.vco': 6,
          'vcw.fold': 2,
          'vcw.bias': 1.5,
          'vcw.eg1_amt': 2.5,
          'eg1.decay': decayAt(0.2),
          'eg2.decay': decayAt(0.45),
        },
        listen: 'a bass note that starts bright and buzzing and rounds off to a sine.',
      },
    ],
    context: {
      'vcw.eg1_amt': 'In this sound: how bright each note starts.',
      'eg1.decay': 'In this sound: how fast the brightness falls away.',
    },
    tweaks: [
      {
        id: 'vcw.bias',
        try: 'Turn VCW BIAS to 0',
        hear: 'Symmetrical folds: hollower, more like a square.',
      },
      {
        id: 'eg1.decay',
        try: 'Turn EG1 DECAY to 6',
        hear: 'The brightness lingers: a buzzier, more aggressive bass.',
      },
    ],
  },
  {
    id: 'lab-thru-zero-bells',
    name: 'Through-Zero Bells',
    ref: 'Clear FM bells from the MOD VCO modulating the sine through zero, played from the keys',
    artist: 'FM synthesis',
    tags: ['keys', 'bell', 'fm'],
    level: 2,
    blurb: 'Clear, inharmonic bells whose tone stays the same up and down the keyboard.',
    how: 'The MOD VCO at audio rate modulates the VCO through zero, so the VCO keeps its pitch while sidebands gather round it; at a ratio of three and a half, they are a bell’s inharmonic partials. With MOD VCO SEQ2 AMT at QTZ, a key transposes the MOD VCO with the VCO, so the ratio and the bell hold on every key. The filter, at QTZ too, follows the keys as well; EG1 opens it for each bright strike.',
    bpm: 80,
    riff: notes([
      [0, 'C5', 1.5],
      [1.5, 'G4', 0.5],
      [2, 'E5', 2],
      [4, 'D5', 1],
      [5, 'C5', 1],
      [6, 'A4', 2],
    ]),
    steps: [
      {
        title: 'Every key',
        module: 'mod',
        why: 'Under EDIT, Chromatic on the quantiser, so keys transpose by semitones; RUN / STOP stays dark.',
        set: { ...edit(), 'seq.quantize': QTZ.chromatic },
      },
      {
        title: 'The modulator',
        module: 'osc',
        why: 'The MOD VCO three and a half times the VCO’s middle C, following the keys at QTZ; MOD>VCO FM AMT a third of the way.',
        set: {
          ...edit(false),
          'mvco.freq': modAt(261.63 * 3.5),
          'mvco.seq2_amt': 10,
          'vco.fm_amt': 3,
          'mix.ring': 1,
        },
        listen: 'with a key, a held, clangorous tone.',
      },
      {
        title: 'Strike and ring',
        module: 'filter',
        why: 'BLEND to the filter path; the cutoff following the keys, with EG1 opening it for the strike; EG2 long.',
        set: {
          'blend.amount': 10,
          'vcf.cutoff': cutAt(1500),
          'vcf.seq2_amt': 10,
          'vcf.eg1_amt': 1,
          'eg1.decay': decayAt(0.6),
          'eg2.decay': decayAt(2.2),
        },
        listen: 'a struck bell that rings for a couple of seconds, bright at first and mellowing.',
      },
    ],
    context: {
      'vco.fm_amt': 'In this sound: how many partials the bell has.',
      'mvco.freq':
        'In this sound: the ratio that makes it a bell; move it and it becomes a gong or a chime.',
    },
    tweaks: [
      {
        id: 'mvco.freq',
        try: 'Turn MOD VCO FREQUENCY to 9.75',
        hear: 'A ratio of four: harmonic, an organ-like chime in place of the bell.',
      },
      {
        id: 'vco.fm_amt',
        try: 'Turn MOD>VCO FM AMT to 6',
        hear: 'A harsher, clanging gong.',
      },
    ],
  },
];
