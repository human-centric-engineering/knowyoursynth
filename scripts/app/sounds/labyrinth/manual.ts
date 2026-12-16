/**
 * The Labyrinth manual's sounds (t-271): its guided start ("Exploring the Labyrinth", pages 12–15) and its eleven patch
 * sheets (pages 48–53), from the spec's `example_patches`. The sheets transcribe the cables and the quantiser mode;
 * their knobs are drawn, not written, so every other setting here is the lesson's own, chosen to do what the sheet's
 * text says it does. On the hardware the sequencers' voltages are random, stored as each bit is flipped on; here each
 * lesson sets them by hand under EDIT, so the sound plays the same every time it loads.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { held } from '@/scripts/app/sounds/lesson-writer';
import {
  QTZ,
  cutAt,
  decayAt,
  edit,
  modAt,
  modNote,
  run,
  seq,
  vcoAt,
} from '@/scripts/app/sounds/labyrinth/kit';

const SHEET =
  'The manual’s patch sheet transcribes the cables and the quantiser mode; its knobs are drawn, not written, so the settings here are this lesson’s.';

const PLAY_WHY =
  'RUN / STOP lit, on the app’s clock: both sequencers step a sixteenth at a time while Play runs. EDIT off shows the lamps live, green under each play head and red on each on bit.';

export const GUIDED: SoundSpec = {
  id: 'lab-first-steps',
  name: 'First Steps',
  ref: 'The manual’s guided start, “Exploring the Labyrinth”: four bits of SEQ1 playing a major arpeggio on the sine',
  artist: 'Moog Music',
  tags: ['seq', 'arpeggio', 'starter'],
  level: 1,
  blurb: 'Four lit bits of SEQ1 play a major arpeggio on the sine VCO, with rests between.',
  how: 'The manual starts from the panel as it comes: clear the sequencers, flip bits 1, 3, 5 and 6 of SEQ1 on as the write head passes, start the clock, then turn SEQ1 AMT to QTZ and CV RANGE to 12 o’clock so the bits’ voltages snap to a major scale. On the hardware those voltages are whatever the flips stored; this lesson sets them under EDIT to the root, a third, a fifth and the octave, so it plays the same each time.',
  bpm: 100,
  riff: held(4),
  steps: [
    {
      title: 'The sine',
      module: 'osc',
      why: 'The VCO at middle C into the mixer at unity; the folder path is clean with FOLD down. The Default patch already has both.',
      set: { 'vco.freq': vcoAt('C4'), 'mix.vco': 5 },
      listen: 'with a key, a soft sine blip with a short tail.',
    },
    {
      title: 'Four bits',
      module: 'mod',
      why: 'EDIT shows the BUFFER, the pattern the sound starts from. Light bits 1, 3, 5 and 6 of SEQ1 and give them the root, a third, a fifth and the octave; the quantiser snaps them to C major and SEQ1 AMT at QTZ plays them in tune.',
      set: {
        ...edit(),
        'seq.quantize': QTZ.major,
        'vco.seq1_amt': 10,
        ...seq(1, 'x.x.xx..', [0, 4, 7, 12], 5),
      },
      notes: {
        'seq1.cv_range': 'half of each voltage reaches the quantiser, as the manual sets it',
      },
      listen: 'nothing yet: the bits wait for the clock.',
    },
    {
      title: 'Run',
      module: 'mod',
      why: PLAY_WHY,
      set: { ...edit(false), ...run() },
      listen: 'C, E, G and the octave on the sine, each lit bit a note and each dark one a rest.',
    },
  ],
  context: {
    'seq1.cv_range':
      'In this sound: how wide the four voltages reach. Fully down every bit plays the root.',
    'seq.quantize': 'In this sound: the major scale every voltage snaps to.',
  },
  tweaks: [
    {
      id: 'seq1.cv_range',
      try: 'Turn SEQ1 CV RANGE fully clockwise',
      hear: 'The same bits spread twice as wide: the notes leap further, still in C major.',
    },
    {
      id: 'seq1.corrupt',
      try: 'Turn SEQ1 CORRUPT to 3',
      hear: 'Now and then a bit takes a new voltage as the write head passes: the rhythm holds and the melody wanders.',
    },
    {
      id: 'eg2.decay',
      try: 'Turn EG2 DECAY to 8',
      hear: 'Each note rings on into the next, a music box rather than a blip.',
    },
  ],
};

export const SHEETS: SoundSpec[] = [
  {
    id: 'lab-simple-start',
    name: 'A Simple Start',
    ref: 'The manual’s first patch sheet, “A Simple Start”: both sequencers on a minor-seventh chord, with a slow vibrato',
    artist: 'Moog Music',
    tags: ['seq', 'arpeggio', 'starter'],
    level: 1,
    blurb:
      'A minor-seventh figure on the sine, SEQ2’s bits repeating SEQ1’s notes between its own, with a gentle vibrato.',
    how:
      'No cables. SEQ1’s bits play the notes; SEQ2’s only fire the envelopes, so each of its bits repeats whatever note SEQ1 last played, and the two patterns together make the rhythm. A little MOD>VCO FM AMT with the MOD VCO slow is a vibrato, and MOD VCO FREQUENCY sets its speed. ' +
      SHEET,
    bpm: 96,
    riff: held(4),
    steps: [
      {
        title: 'Vibrato',
        module: 'osc',
        why: 'The MOD VCO slowed to an LFO, and a little of it frequency-modulating the VCO.',
        set: { 'mvco.freq': modAt(5.5), 'vco.fm_amt': 0.2 },
        listen: 'with a key, the sine with a gentle waver.',
      },
      {
        title: 'Two patterns',
        module: 'mod',
        why: 'Under EDIT, Minor 7th on the quantiser; SEQ1’s bits 3, 4, 5 and 7 on the chord’s tones, and SEQ2’s bits 2, 3, 4, 5 and 7, as the sheet flips them.',
        set: {
          ...edit(),
          'seq.quantize': QTZ.min7,
          ...seq(1, '..xxx.x.', [7, 10, 3, 12]),
          ...seq(2, '.xxxx.x.'),
        },
        listen: 'nothing yet.',
      },
      {
        title: 'Longer notes',
        module: 'env',
        why: 'EG2 DECAY up, so each note rings a little.',
        set: { 'eg2.decay': decayAt(0.6) },
      },
      {
        title: 'Run',
        module: 'mod',
        why: PLAY_WHY,
        set: { ...edit(false), ...run() },
        listen:
          'a gentle minor-seventh figure, SEQ2’s bits repeating SEQ1’s notes in between its own.',
      },
    ],
    context: {
      'vco.fm_amt': 'In this sound: the depth of the vibrato.',
      'trigmix.amount':
        'In this sound: at 12 o’clock both sequencers fire the envelopes, so both patterns are heard.',
    },
    tweaks: [
      {
        id: 'trigmix.amount',
        try: 'Turn EG TRIG MIX fully anticlockwise',
        hear: 'Only SEQ1’s bits sound: the figure thins to its four notes.',
      },
      {
        id: 'vco.fm_amt',
        try: 'Turn MOD>VCO FM AMT to 1',
        hear: 'A wide, wobbling siren in place of the vibrato.',
      },
    ],
  },
  {
    id: 'lab-lost',
    name: 'Lost in the Labyrinth',
    ref: 'The manual’s “Lost in the Labyrinth” sheet: one sequencer’s triggers rewriting the other’s bits, in metallic tones',
    artist: 'Moog Music',
    tags: ['seq', 'generative', 'metallic'],
    level: 2,
    blurb:
      'A bright, metallic line that never repeats: every note of SEQ1 flips a bit of SEQ2, so its pattern keeps changing.',
    how:
      'One cable, SEQ1 TRIG into BIT FLIP 2: each of SEQ1’s notes flips the bit under SEQ2’s write head, an off bit coming on with a new random voltage. SEQ2 plays the MOD VCO, at audio rate in the mixer and through the ring modulator, so its changing line is heard as metallic tones against the sine. ' +
      SHEET,
    bpm: 104,
    riff: held(4),
    steps: [
      {
        title: 'Two voices',
        module: 'osc',
        why: 'The MOD VCO up at audio rate, an octave over the VCO, following SEQ2 at QTZ.',
        set: { 'mvco.freq': modNote('C5'), 'mvco.seq2_amt': 10 },
        listen: 'nothing new until it is in the mix.',
      },
      {
        title: 'Metal',
        module: 'mixer',
        why: 'The ring modulator and the MOD VCO into the mixer under the VCO, and a touch of FOLD for shimmer.',
        set: {
          'mix.vco': 4,
          'mix.ring': 3,
          'mix.mvco': 2,
          'vcw.fold': 2,
          'eg2.decay': decayAt(0.3),
        },
        listen: 'with a key, a bell-like, metallic chime.',
      },
      {
        title: 'Patterns',
        module: 'mod',
        why: 'Under EDIT, Major 13th on the quantiser. SEQ1 plays three notes; SEQ2 starts with two bits, and its CV RANGE is low, so the voltages BIT FLIP gives it stay within an octave and a half.',
        set: {
          ...edit(),
          'seq.quantize': QTZ.maj13,
          ...seq(1, 'x..x.x..', [0, 7, 14]),
          ...seq(2, 'x...x...', [0, 12], 3),
        },
        listen: 'nothing yet.',
      },
      {
        title: 'One sequencer rewrites the other',
        module: 'patch',
        why: 'SEQ1 TRIG into BIT FLIP 2.',
        cables: [['j.seq1_trig', 'j.bitflip2']],
      },
      {
        title: 'Run',
        module: 'mod',
        why: PLAY_WHY,
        set: { ...edit(false), ...run() },
        listen:
          'a chiming pattern that keeps changing: watch SEQ2’s lamps fill and empty as SEQ1 plays.',
      },
    ],
    context: {
      'seq2.cv_range': 'In this sound: keeps the new random voltages near the root.',
      'mix.ring': 'In this sound: the metallic part of the tone.',
    },
    tweaks: [
      {
        id: 'mvco.freq',
        try: 'Turn MOD VCO FREQUENCY slowly either way',
        hear: 'The metal changes colour, from bell to gong to clang, as the two oscillators’ ratio moves.',
      },
      {
        id: 'mix.mvco',
        try: 'Turn MOD VCO LVL to 5',
        hear: 'SEQ2’s line comes forward as a second voice.',
      },
    ],
  },
  {
    id: 'lab-dry-brushes',
    name: 'Dry Brushes',
    ref: 'The manual’s “Dry Brushes” sheet: an envelope fading between noise through the filter and the folded MOD VCO',
    artist: 'Moog Music',
    tags: ['perc', 'drums', 'noise'],
    level: 2,
    blurb: 'Swishing brushes: each hit fades from filtered noise back to a soft, folded tick.',
    how:
      'Two cables. EG1 OUT into BLEND moves the crossfade on every hit, from the filter path towards the folder and back as EG1 falls; MOD VCO OUT into VCW IN gives the folder the slow MOD VCO in place of the mixer. The mixer is noise alone, band-passed. The sheet says to vary the lengths and to light CHAIN SEQ for a fill. ' +
      SHEET,
    bpm: 92,
    riff: held(4),
    steps: [
      {
        title: 'Noise',
        module: 'mixer',
        why: 'The VCO out of the mixer and noise in, driven past unity and a little bright.',
        set: { 'mix.vco': 0, 'mix.noise': 8, 'noise.tone': 7, 'out.volume': 9 },
      },
      {
        title: 'Brush',
        module: 'filter',
        why: 'The filter part way to band-pass, high up, and both envelopes short; BLEND fully clockwise, so at rest the filter path is heard.',
        set: {
          'vcf.cutoff': cutAt(3000),
          'vcf.mode': 4,
          'vcf.resonance': 2,
          'blend.amount': 10,
          'eg1.decay': decayAt(0.12),
          'eg2.decay': decayAt(0.16),
        },
        listen: 'with a key, a short, dry swish.',
      },
      {
        title: 'Folded ticks',
        module: 'filter',
        why: 'The MOD VCO slow, below 10 o’clock as the sheet asks, and the folder hard.',
        set: { 'mvco.freq': 2.5, 'vcw.fold': 7 },
      },
      {
        title: 'Cables',
        module: 'patch',
        why: 'EG1 OUT into BLEND, which pulls the crossfade on each hit; MOD VCO OUT into VCW IN.',
        cables: [
          ['j.eg1_out', 'j.blend'],
          ['j.mvco_out', 'j.vcw_in'],
        ],
      },
      {
        title: 'Two brush patterns',
        module: 'mod',
        why: 'Under EDIT, SEQ1 eight bits and SEQ2 five, so the two patterns drift against each other; SEQ2 nudges the cutoff, so its strokes are a different colour.',
        set: {
          ...edit(),
          'seq.quantize': QTZ.min7,
          'vcf.seq2_amt': 3,
          ...seq(1, 'x.xx.x.x'),
          ...seq(2, 'x..x.', [0, 7]),
        },
      },
      {
        title: 'Run',
        module: 'mod',
        why: PLAY_WHY,
        set: { ...edit(false), ...run() },
        listen:
          'soft brush strokes in an uneven, shuffling pattern that turns over every 40 steps.',
      },
    ],
    context: {
      'seq2.len':
        'In this sound: five against SEQ1’s eight, so the pattern takes 40 steps to come round.',
      'blend.amount': 'In this sound: where EG1 starts the crossfade from on each hit.',
    },
    tweaks: [
      {
        id: 'seq.chain',
        try: 'Light CHAIN SEQ for a bar, then put it out',
        hear: 'A fill: the two patterns run as one thirteen-bit line, then fall back apart.',
      },
      {
        id: 'eg1.decay',
        try: 'Turn EG1 DECAY to 6',
        hear: 'Each stroke lingers in the noise longer before it fades to the tick.',
      },
    ],
  },
  {
    id: 'lab-celestial',
    name: 'Celestial Conversations',
    ref: 'The manual’s “Celestial Conversations” sheet: bells on a handpan scale, with a second, slow-swelling timbre',
    artist: 'Moog Music',
    tags: ['seq', 'bell', 'ambient'],
    level: 3,
    blurb:
      'Soft bells on a handpan scale, answered by a swelling filtered tone that rises and falls with the MOD VCO.',
    how:
      'Four cables. The MOD VCO, slow, goes through U MIX into VCF VCA, so the filter path swells and fades on its own; EG2 OUT into BLEND leans each note towards it. EG1 OUT into BIT FLIP 1 flips SEQ1’s bit at each note that finds EG1 low, so EG1 DECAY decides how often the pattern changes. ' +
      SHEET,
    bpm: 84,
    riff: held(4),
    steps: [
      {
        title: 'Bells',
        module: 'filter',
        why: 'A little FOLD on the sine for a bell’s overtones, and a long EG2.',
        set: { 'vcw.fold': 3, 'eg2.decay': decayAt(1.5), 'eg1.decay': decayAt(0.4) },
        listen: 'with a key, a soft bell.',
      },
      {
        title: 'The second timbre',
        module: 'filter',
        why: 'The filter low-pass and resonant; the MOD VCO slow; U MIX 1 LVL up for its depth; BLEND a third of the way.',
        set: {
          'vcf.cutoff': cutAt(1500),
          'vcf.resonance': 4,
          'mvco.freq': modAt(0.5),
          'umix.lvl1': 6,
          'blend.amount': 3,
        },
      },
      {
        title: 'Cables',
        module: 'patch',
        why: 'EG2 OUT into BLEND; MOD VCO OUT into U MIX 1 and U MIX OUT into VCF VCA; EG1 OUT into BIT FLIP 1.',
        cables: [
          ['j.eg2_out', 'j.blend'],
          ['j.mvco_out', 'j.umix1'],
          ['j.umix_out', 'j.vcf_vca'],
          ['j.eg1_out', 'j.bitflip1'],
        ],
      },
      {
        title: 'Handpan',
        module: 'mod',
        why: 'Under EDIT, Hang Drum Tuning on the quantiser; SEQ1 four notes of it, SEQ2 two bits that repeat them.',
        set: {
          ...edit(),
          'seq.quantize': QTZ.hangDrum,
          ...seq(1, 'x.x..x.x', [0, 7, 3, 10], 6),
          ...seq(2, 'x...x...'),
        },
      },
      {
        title: 'Run',
        module: 'mod',
        why: PLAY_WHY,
        set: { ...edit(false), ...run() },
        listen:
          'bells on a handpan’s scale, a slow filtered swell behind them, the pattern slowly changing.',
      },
    ],
    context: {
      'umix.lvl1': 'In this sound: how far the MOD VCO opens the filter path’s VCA.',
      'eg1.decay': 'In this sound: how often EG1 is low enough to flip a bit of SEQ1.',
    },
    tweaks: [
      {
        id: 'mvco.freq',
        try: 'Turn MOD VCO FREQUENCY to 4',
        hear: 'The swell quickens into a pulsing tremolo.',
      },
      {
        id: 'eg1.decay',
        try: 'Turn EG1 DECAY to 2',
        hear: 'EG1 falls between notes, so nearly every note flips a bit: the pattern changes faster.',
      },
    ],
  },
  {
    id: 'lab-spiral-enigma',
    name: 'Spiral Enigma',
    ref: 'The manual’s “Spiral Enigma” sheet: unquantised zaps, with the MOD VCO modulating its own pitch',
    artist: 'Moog Music',
    tags: ['fx', 'generative', 'zap'],
    level: 3,
    blurb: 'Laser zaps spiralling down from high above, over a self-modulating, growling MOD VCO.',
    how:
      'Three cables. EG1 OUT into VCO 1V/OCT throws the VCO octaves up on each hit and lets it fall; MOD VCO OUT into its own 1V/OCT bends it by itself, a rough, unstable growl through the ring modulator; MIXER OUT into VCW IN feeds the folder the mixer whatever ORDER says. Unquantised, nothing snaps to a scale. The sheet says to run it slowly and vary the decays and lengths. ' +
      SHEET,
    bpm: 72,
    riff: held(4),
    steps: [
      {
        title: 'Low sine and a growl',
        module: 'osc',
        why: 'The VCO two octaves down; the MOD VCO at audio rate, heard through the ring modulator.',
        set: {
          'vco.freq': vcoAt('C2'),
          'mvco.freq': modAt(200),
          'mix.vco': 5,
          'mix.ring': 3,
          'vcw.fold': 4,
        },
      },
      {
        title: 'Envelopes',
        module: 'env',
        why: 'EG1 short for the zap’s fall; EG2 longer for its tail.',
        set: { 'eg1.decay': decayAt(0.25), 'eg2.decay': decayAt(0.6) },
      },
      {
        title: 'Cables',
        module: 'patch',
        why: 'EG1 OUT into VCO 1V/OCT; MOD VCO OUT into MOD VCO 1V/OCT; MIXER OUT into VCW IN.',
        cables: [
          ['j.eg1_out', 'j.vco_voct'],
          ['j.mvco_out', 'j.mvco_voct'],
          ['j.mixer_out', 'j.vcw_in'],
        ],
        listen: 'with a key, a zap falling from high above.',
      },
      {
        title: 'Unquantised',
        module: 'mod',
        why: 'Under EDIT, the quantiser off; SEQ1 eight bits, SEQ2 five, so the zaps fall in an uneven pattern.',
        set: {
          ...edit(),
          'seq.quantize': QTZ.unquantised,
          ...seq(1, 'x..x..x.', [0, 5, -7], 4),
          ...seq(2, 'x....'),
        },
      },
      {
        title: 'Run',
        module: 'mod',
        why: PLAY_WHY,
        set: { ...edit(false), ...run() },
        listen: 'zaps spiralling down in a lopsided pattern, a growl underneath.',
      },
    ],
    context: {
      'eg1.decay': 'In this sound: how long each zap takes to fall.',
      'seq.quantize': 'In this sound: off, so the voltages are heard as they are.',
    },
    tweaks: [
      {
        id: 'eg1.decay',
        try: 'Turn EG1 DECAY to 6',
        hear: 'Long, slow spirals that overlap, the pitch still falling as the next one starts.',
      },
      {
        id: 'mvco.freq',
        try: 'Turn MOD VCO FREQUENCY down to 6',
        hear: 'The growl slows into a lurching wobble.',
      },
    ],
  },
  {
    id: 'lab-swirling-magenta',
    name: 'Swirling Magenta',
    ref: 'The manual’s “Swirling Magenta” sheet: the folder fed the mixer and the MOD VCO together, on a Hirajoshi scale',
    artist: 'Moog Music',
    tags: ['seq', 'generative', 'metallic'],
    level: 3,
    blurb:
      'A glassy Hirajoshi line, its notes rewritten by SEQ2 as it plays, swirling through the folder.',
    how:
      'Five cables. The mixer and the MOD VCO meet in U MIX (MIXER OUT into U MIX 1, MOD VCO OUT into U MIX 2) and U MIX OUT feeds the folder, so the MOD VCO is folded into every note. SEQ2 TRIG into BIT FLIP 1 rewrites SEQ1 as it plays; EG2 OUT into TRIGGER sends each note back into the envelopes. U MIX 1 LVL and VCW BIAS set the colour. ' +
      SHEET,
    bpm: 98,
    riff: held(4),
    steps: [
      {
        title: 'Two sources for the folder',
        module: 'osc',
        why: 'The MOD VCO at audio rate, a fifth over the VCO; U MIX 1 LVL most of the way up.',
        set: { 'mvco.freq': modNote('G5'), 'umix.lvl1': 7 },
      },
      {
        title: 'Fold',
        module: 'filter',
        why: 'FOLD at half with some BIAS for even harmonics; EG2 short.',
        set: { 'vcw.fold': 5, 'vcw.bias': 2, 'eg2.decay': decayAt(0.35) },
      },
      {
        title: 'Cables',
        module: 'patch',
        why: 'MOD VCO OUT into U MIX 2, MIXER OUT into U MIX 1, U MIX OUT into VCW IN; SEQ2 TRIG into BIT FLIP 1; EG2 OUT into TRIGGER.',
        cables: [
          ['j.mvco_out', 'j.umix2'],
          ['j.mixer_out', 'j.umix1'],
          ['j.umix_out', 'j.vcw_in'],
          ['j.seq2_trig', 'j.bitflip1'],
          ['j.eg2_out', 'j.trigger'],
        ],
        listen: 'with a key, a glassy, buzzing chime.',
      },
      {
        title: 'Hirajoshi',
        module: 'mod',
        why: 'Under EDIT, Hirajoshi on the quantiser; SEQ1 five notes of it, with CV RANGE low so the voltages BIT FLIP gives it stay within two octaves; SEQ2 two bits.',
        set: {
          ...edit(),
          'seq.quantize': QTZ.hirajoshi,
          ...seq(1, 'x.xx.x.x', [0, 3, 7, 8, 12], 4),
          ...seq(2, '..x...x.'),
        },
      },
      {
        title: 'Run',
        module: 'mod',
        why: PLAY_WHY,
        set: { ...edit(false), ...run() },
        listen: 'a glassy line on the Hirajoshi scale that keeps rewriting itself.',
      },
    ],
    context: {
      'vcw.bias': 'In this sound: the colour of the folds.',
      'umix.lvl1': 'In this sound: how much of the mixer reaches the folder beside the MOD VCO.',
    },
    tweaks: [
      {
        id: 'vcw.bias',
        try: 'Turn VCW BIAS to −3',
        hear: 'The folds turn the other way: a different, more nasal glass.',
      },
      {
        id: 'umix.lvl1',
        try: 'Turn U MIX 1 LVL down to 2',
        hear: 'The MOD VCO takes over the folder: the notes fade under a steady metallic drone.',
      },
    ],
  },
  {
    id: 'lab-new-frontiers',
    name: 'New Frontiers',
    ref: 'The manual’s “New Frontiers” sheet: the MOD VCO sweeping the folder under a pentatonic line',
    artist: 'Moog Music',
    tags: ['seq', 'generative', 'sweep'],
    level: 2,
    blurb:
      'A pentatonic line whose brightness rises and falls as the slow MOD VCO sweeps the folder.',
    how:
      'Three cables. MOD VCO OUT into FOLD takes EG1’s place on the folder, so the slow MOD VCO sweeps its brightness up and down across many notes; MIXER OUT into VCW IN feeds the folder; SEQ2 TRIG into BIT FLIP 1 rewrites SEQ1 bit by bit. BLEND balances the folded path with the filtered one. ' +
      SHEET,
    bpm: 108,
    riff: held(4),
    steps: [
      {
        title: 'A slow sweep',
        module: 'filter',
        why: 'The MOD VCO slow; FOLD a little, VCW EG1/CV AMT setting how far the MOD VCO moves it.',
        set: { 'mvco.freq': modAt(0.3), 'vcw.fold': 2, 'vcw.eg1_amt': 3 },
      },
      {
        title: 'Both paths',
        module: 'filter',
        why: 'The filter low-pass with some resonance, and BLEND near the middle; EG2 short.',
        set: {
          'vcf.cutoff': cutAt(1200),
          'vcf.resonance': 4,
          'blend.amount': 4,
          'eg2.decay': decayAt(0.3),
        },
      },
      {
        title: 'Cables',
        module: 'patch',
        why: 'MOD VCO OUT into FOLD; MIXER OUT into VCW IN; SEQ2 TRIG into BIT FLIP 1.',
        cables: [
          ['j.mvco_out', 'j.fold'],
          ['j.mixer_out', 'j.vcw_in'],
          ['j.seq2_trig', 'j.bitflip1'],
        ],
      },
      {
        title: 'Pentatonic',
        module: 'mod',
        why: 'Under EDIT, Pentatonic on the quantiser; SEQ1 five notes, CV RANGE at half; SEQ2 one bit in seven.',
        set: {
          ...edit(),
          'seq.quantize': QTZ.pentatonic,
          ...seq(1, 'x.x.x.xx', [0, 2, 4, 7, 9], 5),
          ...seq(2, 'x......'),
        },
      },
      {
        title: 'Run',
        module: 'mod',
        why: PLAY_WHY,
        set: { ...edit(false), ...run() },
        listen:
          'a pentatonic line, slowly brightening and darkening, its notes now and then rewritten.',
      },
    ],
    context: {
      'vcw.eg1_amt': 'In this sound: how far the MOD VCO sweeps the folder.',
      'blend.amount': 'In this sound: the balance of folded and filtered.',
    },
    tweaks: [
      {
        id: 'blend.amount',
        try: 'Turn BLEND fully anticlockwise',
        hear: 'Only the folded path: the sweep is at its plainest.',
      },
      {
        id: 'mvco.freq',
        try: 'Turn MOD VCO FREQUENCY to 4',
        hear: 'The sweep speeds up until each note has its own brightness.',
      },
    ],
  },
  {
    id: 'lab-syndrums',
    name: 'Syndrums',
    ref: 'The manual’s “Syndrums” sheet: tuned electronic toms from the folded MOD VCO, with the clock clicking the folder',
    artist: 'Moog Music',
    tags: ['perc', 'drums', 'toms'],
    level: 2,
    blurb:
      'Tuned electronic toms with falling pitch, a noisy snap beside them and the clock ticking the folder.',
    how:
      'Two cables. MOD VCO OUT into VCW IN makes the folder a drum: EG1 drops the MOD VCO’s pitch on each hit, and SEQ2 tunes each tom. CLOCK OUT into FOLD adds a click on every step. The filter path is noise for the snap, and BLEND mixes the two. CORRUPT 1 adds variations. ' +
      SHEET,
    bpm: 112,
    riff: held(4),
    steps: [
      {
        title: 'Tom',
        module: 'osc',
        why: 'The MOD VCO low, following SEQ2 at QTZ, with EG1 throwing its pitch up on each hit and falling.',
        set: {
          'mvco.freq': modAt(110),
          'mvco.seq2_amt': 10,
          'mvco.eg_amt': 1.5,
          'eg1.decay': decayAt(0.12),
          'eg2.decay': decayAt(0.28),
        },
      },
      {
        title: 'Snap',
        module: 'mixer',
        why: 'Noise alone in the mixer, through the filter towards band-pass; BLEND a third of the way to it.',
        set: {
          'mix.vco': 0,
          'mix.noise': 5,
          'vcf.cutoff': cutAt(2500),
          'vcf.mode': 6,
          'blend.amount': 3,
        },
      },
      {
        title: 'Cables',
        module: 'patch',
        why: 'MOD VCO OUT into VCW IN; CLOCK OUT into FOLD, at the depth VCW EG1/CV AMT sets.',
        cables: [
          ['j.mvco_out', 'j.vcw_in'],
          ['j.clock_out', 'j.fold'],
        ],
        set: { 'vcw.eg1_amt': 2 },
        listen: 'with a key, a short tom with a noisy snap.',
      },
      {
        title: 'The pattern',
        module: 'mod',
        why: 'Under EDIT, SEQ2 tunes three toms; SEQ1 adds two more hits on the same pitches.',
        set: {
          ...edit(),
          ...seq(2, 'x..x..x.', [0, 5, 7]),
          ...seq(1, '..x...x.'),
        },
      },
      {
        title: 'Run',
        module: 'mod',
        why: PLAY_WHY,
        set: { ...edit(false), ...run() },
        listen: 'a tom pattern rolling over three pitches, with a snap on every hit.',
      },
    ],
    context: {
      'mvco.eg_amt': 'In this sound: how far each tom’s pitch drops.',
      'blend.amount': 'In this sound: the toms against the snap.',
    },
    tweaks: [
      {
        id: 'seq1.corrupt',
        try: 'Turn SEQ1 CORRUPT to 7',
        hear: 'Hits come and go as the write head flips SEQ1’s bits: a pattern that varies itself.',
      },
      {
        id: 'blend.amount',
        try: 'Turn BLEND to 8',
        hear: 'The snap takes over: brushed noise with a faint tom under it.',
      },
    ],
  },
  {
    id: 'lab-birds',
    name: 'Telemechanical Birds',
    ref: 'The manual’s “Telemechanical Birds” sheet: chirps clocked by the MOD VCO, their pitch bent by the ring modulator',
    artist: 'Moog Music',
    tags: ['fx', 'birds', 'generative'],
    level: 3,
    blurb: 'Chattering mechanical birds: fast, bent chirps on a clock of their own.',
    how:
      'Three cables. MOD VCO OUT into CLOCK 1 clocks both sequencers at the MOD VCO’s rate in place of the tempo, so the birds keep their own time. U MIX OUT (the ring modulator, normalled to U MIX 1) into VCO 1V/OCT bends the VCO’s pitch by itself, a warbling chirp. MIXER OUT into VCW VCA opens the folder path with the sound’s own level. EG1 DECAY makes the birds more or less artificial. ' +
      SHEET,
    bpm: 100,
    riff: held(4),
    steps: [
      {
        title: 'Chirp',
        module: 'osc',
        why: 'The VCO high, with EG1 throwing it up on each note and falling fast; EG2 short.',
        set: {
          'vco.freq': vcoAt('C6'),
          'vco.eg_amt': 1,
          'eg1.decay': decayAt(0.08),
          'eg2.decay': decayAt(0.12),
        },
        listen: 'with a key, a quick downward chirp.',
      },
      {
        title: 'Their own clock',
        module: 'osc',
        why: 'The MOD VCO at about seven cycles a second, its clock; U MIX 1 LVL a little, for the warble; BLEND to the filter path, which EG2 shapes.',
        set: { 'mvco.freq': modAt(7), 'umix.lvl1': 2, 'blend.amount': 7 },
      },
      {
        title: 'Cables',
        module: 'patch',
        why: 'U MIX OUT into VCO 1V/OCT; MOD VCO OUT into CLOCK 1; MIXER OUT into VCW VCA.',
        cables: [
          ['j.umix_out', 'j.vco_voct'],
          ['j.mvco_out', 'j.clock1'],
          ['j.mixer_out', 'j.vcw_vca'],
        ],
      },
      {
        title: 'Calls',
        module: 'mod',
        why: 'Under EDIT, SEQ1 five notes of a major scale; SEQ2 a shorter pattern, so the calls overlap.',
        set: {
          ...edit(),
          ...seq(1, 'xx.x.xx.', [0, 7, 12, 4, 9]),
          ...seq(2, 'x.x..x', [], 0),
        },
      },
      {
        title: 'Run',
        module: 'mod',
        why: 'RUN / STOP lit. With CLOCK 1 patched the MOD VCO steps the sequencers, not the app’s tempo, while Play runs. EDIT off shows the lamps live.',
        set: { ...edit(false), ...run() },
        listen: 'a flock of fast, warbling mechanical chirps.',
      },
    ],
    context: {
      'mvco.freq': 'In this sound: the birds’ clock, how fast they chatter.',
      'eg1.decay':
        'In this sound: each chirp’s fall. Short is artificial; longer, more like a bird.',
    },
    tweaks: [
      {
        id: 'eg1.decay',
        try: 'Turn EG1 DECAY to 4',
        hear: 'Longer, swooping calls: less machine, more bird.',
      },
      {
        id: 'mvco.freq',
        try: 'Turn MOD VCO FREQUENCY to 3',
        hear: 'The birds slow to a few lazy calls.',
      },
    ],
  },
  {
    id: 'lab-kicks-follow',
    name: 'Where You Lead Kicks Follow',
    ref: 'The manual’s “Where You Lead Kicks Follow” sheet: a lead on one envelope and a kick on the other',
    artist: 'Moog Music',
    tags: ['seq', 'drums', 'lead'],
    level: 2,
    blurb: 'A plucked lead from SEQ1 over a kick from SEQ2, each with an envelope of its own.',
    how:
      'Three cables split the Labyrinth into two voices. MOD VCO OUT into VCF IN and EG1 OUT into VCF VCA make the filter path a kick: the low MOD VCO, its pitch dropped by EG1. SEQ1 TRIG into EG2 TRIG gives EG2 to SEQ1 alone, so the folder path, the VCO, is a lead on SEQ1’s rhythm; EG TRIG MIX fully clockwise leaves EG1 to SEQ2. EG1 DECAY sets the kick and EG2 DECAY the lead. ' +
      SHEET,
    bpm: 118,
    riff: held(4),
    steps: [
      {
        title: 'Kick',
        module: 'osc',
        why: 'The MOD VCO low, with EG1 dropping its pitch; the filter low-pass and low.',
        set: {
          'mvco.freq': modAt(48),
          'mvco.eg_amt': 1.5,
          'vcf.cutoff': cutAt(300),
          'eg1.decay': decayAt(0.25),
        },
      },
      {
        title: 'Lead',
        module: 'filter',
        why: 'Some FOLD on the VCO for the lead, a short EG2, and BLEND at the middle for both voices.',
        set: { 'vcw.fold': 3, 'eg2.decay': decayAt(0.2), 'blend.amount': 5 },
      },
      {
        title: 'Who fires what',
        module: 'env',
        why: 'EG TRIG MIX fully clockwise: SEQ2 fires EG1.',
        set: { 'trigmix.amount': 10 },
      },
      {
        title: 'Cables',
        module: 'patch',
        why: 'MOD VCO OUT into VCF IN; EG1 OUT into VCF VCA; SEQ1 TRIG into EG2 TRIG.',
        cables: [
          ['j.mvco_out', 'j.vcf_in'],
          ['j.eg1_out', 'j.vcf_vca'],
          ['j.seq1_trig', 'j.eg2_trig'],
        ],
      },
      {
        title: 'Lead and kick',
        module: 'mod',
        why: 'Under EDIT, Minor 7th on the quantiser; SEQ1 a five-note lead, SEQ2 four on the floor.',
        set: {
          ...edit(),
          'seq.quantize': QTZ.min7,
          ...seq(1, 'x.xx.x.x', [12, 10, 7, 3, 7]),
          ...seq(2, 'x...x...'),
        },
      },
      {
        title: 'Run',
        module: 'mod',
        why: PLAY_WHY,
        set: { ...edit(false), ...run() },
        listen: 'a kick on every beat under a plucked minor-seventh lead.',
      },
    ],
    context: {
      'eg1.decay': 'In this sound: the kick’s length and the fall of its pitch.',
      'eg2.decay': 'In this sound: the lead’s length.',
      'trigmix.amount': 'In this sound: gives EG1, the kick, to SEQ2.',
    },
    tweaks: [
      {
        id: 'eg1.decay',
        try: 'Turn EG1 DECAY to 5',
        hear: 'A long, booming kick that sweeps down further.',
      },
      {
        id: 'eg2.decay',
        try: 'Turn EG2 DECAY to 6',
        hear: 'The lead rings on between its notes.',
      },
    ],
  },
  {
    id: 'lab-twinkle-toes',
    name: 'Twinkle Toes',
    ref: 'The manual’s “Twinkle Toes” sheet: two high voices, the second clocked by the first',
    artist: 'Moog Music',
    tags: ['seq', 'pluck', 'arpeggio'],
    level: 3,
    blurb:
      'Two twinkling voices an octave apart: the second steps only when the first plays, and answers it.',
    how:
      'Five cables make two voices. The folder path is the VCO, opened by EG1 (EG1 OUT into VCW VCA), which SEQ1 fires. The filter path is the MOD VCO (MOD VCO OUT into VCF IN), an octave up and playing SEQ2, plucked by EG2 on the cutoff and the VCA, which SEQ2 fires alone (SEQ2 TRIG into EG2 TRIG). SEQ1 TRIG into CLOCK 2 steps SEQ2 only on SEQ1’s notes. The CV RANGE knobs scale each voice; BLEND balances them. ' +
      SHEET,
    bpm: 96,
    riff: held(4),
    steps: [
      {
        title: 'Two voices',
        module: 'osc',
        why: 'The VCO at C5 and the MOD VCO an octave above it, following SEQ2 at QTZ.',
        set: {
          'vco.freq': vcoAt('C5'),
          'mvco.freq': modNote('C6'),
          'mvco.seq2_amt': 10,
        },
      },
      {
        title: 'Plucks',
        module: 'filter',
        why: 'The filter closed, with EG2 opening it; both envelopes short; EG TRIG MIX fully anticlockwise, so SEQ1 fires EG1.',
        set: {
          'vcf.cutoff': cutAt(400),
          'vcf.eg1_amt': 2,
          'vcf.resonance': 3,
          'eg1.decay': decayAt(0.15),
          'eg2.decay': decayAt(0.22),
          'trigmix.amount': 0,
          'blend.amount': 5,
        },
      },
      {
        title: 'Cables',
        module: 'patch',
        why: 'MOD VCO OUT into VCF IN; EG1 OUT into VCW VCA; EG2 OUT into CUTOFF; SEQ2 TRIG into EG2 TRIG; SEQ1 TRIG into CLOCK 2.',
        cables: [
          ['j.mvco_out', 'j.vcf_in'],
          ['j.eg1_out', 'j.vcw_vca'],
          ['j.eg2_out', 'j.cutoff'],
          ['j.seq2_trig', 'j.eg2_trig'],
          ['j.seq1_trig', 'j.clock2'],
        ],
      },
      {
        title: 'Call and answer',
        module: 'mod',
        why: 'Under EDIT, Pentatonic on the quantiser; SEQ1 five notes; SEQ2 four bits of three, stepped by SEQ1’s notes.',
        set: {
          ...edit(),
          'seq.quantize': QTZ.pentatonic,
          ...seq(1, 'x.xxx.x.', [0, 4, 7, 9, 12]),
          ...seq(2, 'x.xx', [0, 7, 2]),
        },
      },
      {
        title: 'Run',
        module: 'mod',
        why: PLAY_WHY,
        set: { ...edit(false), ...run() },
        listen: 'two twinkling pentatonic voices, the higher one answering the lower.',
      },
    ],
    context: {
      'seq1.cv_range': 'In this sound: how wide the lower voice reaches.',
      'seq2.cv_range': 'In this sound: how wide the upper voice reaches.',
      'blend.amount': 'In this sound: the balance of the two voices.',
    },
    tweaks: [
      {
        id: 'seq2.cv_range',
        try: 'Turn SEQ2 CV RANGE to 5',
        hear: 'The upper voice narrows to small steps around its root.',
      },
      {
        id: 'blend.amount',
        try: 'Turn BLEND to 8',
        hear: 'The upper voice comes forward and the lower one fades.',
      },
    ],
  },
  {
    id: 'lab-ooze',
    name: 'The Ooze',
    ref: 'The manual’s “The Ooze” sheet: a wobbling, unstable VCO with SEQ2 moving BLEND',
    artist: 'Moog Music',
    tags: ['bass', 'generative', 'wobble'],
    level: 3,
    blurb:
      'A low, oozing tone that wobbles and drifts, each SEQ2 step shifting it between folded and filtered.',
    how:
      'Five cables. The MOD VCO, slow, goes through U MIX into VCO 1V/OCT, a wobble whose depth is U MIX 1 LVL; NOISE OUT into MOD VCO 1V/OCT makes that wobble unsteady. SEQ2 CV into BLEND moves the crossfade step by step, and SEQ1 TRIG into BIT FLIP 2 keeps rewriting SEQ2. BIT SHIFT 2 changes how the two sequencers line up. ' +
      SHEET,
    bpm: 88,
    riff: held(4),
    steps: [
      {
        title: 'Low and thick',
        module: 'osc',
        why: 'The VCO an octave down, folded a little, with a little dark noise; the filter low-pass and resonant; EG2 long.',
        set: {
          'vco.freq': vcoAt('C3'),
          'mix.noise': 1,
          'noise.tone': 0,
          'vcw.fold': 2,
          'vcf.cutoff': cutAt(600),
          'vcf.resonance': 6,
          'eg2.decay': decayAt(0.8),
        },
      },
      {
        title: 'The wobble',
        module: 'osc',
        why: 'The MOD VCO at a few cycles a second, and U MIX 1 LVL low: it sets how far the MOD VCO bends the VCO.',
        set: { 'mvco.freq': modAt(3), 'umix.lvl1': 1.5 },
      },
      {
        title: 'Cables',
        module: 'patch',
        why: 'MOD VCO OUT into U MIX 1 and U MIX OUT into VCO 1V/OCT; NOISE OUT into MOD VCO 1V/OCT; SEQ2 CV into BLEND; SEQ1 TRIG into BIT FLIP 2.',
        cables: [
          ['j.mvco_out', 'j.umix1'],
          ['j.umix_out', 'j.vco_voct'],
          ['j.noise_out', 'j.mvco_voct'],
          ['j.seq2_cv', 'j.blend'],
          ['j.seq1_trig', 'j.bitflip2'],
        ],
        listen: 'with a key, a low tone that wobbles unsteadily.',
      },
      {
        title: 'Notes and blends',
        module: 'mod',
        why: 'Under EDIT, Minor 7th on the quantiser; SEQ1 three notes; SEQ2’s four voltages are four places on BLEND.',
        set: {
          ...edit(),
          'seq.quantize': QTZ.min7,
          ...seq(1, 'x..x.x..', [0, 7, 10]),
          ...seq(2, 'x.x.x.x.', [0, 24, 48, 12]),
        },
      },
      {
        title: 'Run',
        module: 'mod',
        why: PLAY_WHY,
        set: { ...edit(false), ...run() },
        listen: 'a slow, oozing bass figure, its tone shifting from folded to filtered and back.',
      },
    ],
    context: {
      'umix.lvl1': 'In this sound: how far the VCO wobbles. This is the ooze.',
      'seq2.cv_range': 'In this sound: how far SEQ2 moves BLEND.',
    },
    tweaks: [
      {
        id: 'umix.lvl1',
        try: 'Turn U MIX 1 LVL to 5',
        hear: 'The wobble deepens into a sickly, seasick pitch bend.',
      },
      {
        id: 'mix.noise',
        try: 'Turn NOISE LVL to 4',
        hear: 'A hiss under the ooze, and the tone more unstable.',
      },
    ],
  },
];
