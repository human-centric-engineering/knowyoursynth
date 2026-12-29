/**
 * The first patches that are the D MINI's own (`f-library-blueprint` t-510), one or two for each ability in its brief: what MODE does with three VCOs,
 * the ring modulator, the random LFO, the LFO each key restarts, and knobs played into the sequence. Their songs are in
 * `songs.ts`, with these riffs as part A.
 */
import { beatRiff, riffLine } from '@/scripts/app/sounds/riff-songs';
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';

const LFO = 'the LFO (low-frequency oscillator, a slow wave that moves other controls)';

export const OWN: SoundSpec[] = [
  {
    id: 'dmini-anchor-and-kite',
    name: 'Anchor and Kite',
    ref: 'One long low note with a tune over it, the held note struck again by every note of the tune',
    artist: 'Folk',
    tags: ['keys', 'paraphonic', 'two-hands'],
    level: 2,
    blurb: 'A low note held by one hand, breathing in time with the tune in the other.',
    how: 'In POLY each key gets a VCO of its own, but all of them go through one filter and one contour, and every new key starts that contour again. So the low note you hold does not sit still: each note of the tune strikes it afresh. On a synth with a contour for each note the bass would fade behind the melody. Here the two hands move as one.',
    bpm: 92,
    riff: beatRiff(
      'A2*4 F2*4',
      'E4*0.5 A4*0.5 C5*1 B4*0.5 A4*0.5 G4*1 F4*0.5 A4*0.5 C5*1 D5*0.5 C5*0.5 A4*1'
    ),
    steps: [
      {
        title: 'A key each',
        module: 'mode',
        why: 'MODE on POLY, so a held low note keeps its own VCO while the tune takes the other two. A little DETUNE keeps the hands from sounding like one instrument.',
        set: { 'voice.mode': 'poly', 'osc.detune': 0.4 },
        listen: 'hold a low A and play above it: two notes, both plain and buzzing.',
      },
      {
        title: 'Warm the sawtooth',
        module: 'filter',
        why: 'CUTOFF below the middle, and CNTR AMT to brighten the start of each note.',
        set: { 'filter.cutoff': -0.8, 'filter.emphasis': 1.5, 'filter.contour': 3.5 },
        listen: 'a duller, rounder pair of notes.',
      },
      {
        title: 'A contour they share',
        module: 'env',
        why: 'DECAY at about half a second and SUSTAIN half way, so each strike falls back but never to nothing.',
        set: { 'contour.attack': 0.8, 'contour.decay': 4.8, 'contour.sustain': 4.5 },
        listen: 'keep the low note down: it swells again every time the other hand plays.',
      },
    ],
    context: {
      'voice.mode':
        'In this sound: POLY. Three VCOs and one contour, which is why the held note moves with the tune.',
    },
    tweaks: [
      {
        id: 'contour.decay',
        try: 'Turn DECAY down to 3.5, then up to 6.5',
        hear: 'Short, it is a plucked lute. Long, the notes run together like an accordion.',
      },
      {
        id: 'contour.sustain',
        try: 'Turn SUSTAIN up to 10',
        hear: 'The strikes vanish and the low note stands still, like an organ.',
      },
    ],
  },
  {
    id: 'dmini-side-door',
    name: 'Side Door',
    ref: 'Clipped three-note minor chords that never land on the first beat',
    artist: 'House',
    tags: ['keys', 'stab', 'chords'],
    level: 1,
    blurb: 'Short minor chords, all of them just off the beat.',
    how: 'Three keys, three VCOs, one filter. A house stab is usually a chord sampled from a record and played back whole, so its notes open and shut as one. The D MINI does that by nature, since its three notes share a contour. DECAY is the knob to play: a little more of it and the chord stops knocking and starts to sing.',
    bpm: 124,
    riff: beatRiff('-*0.5 C4+D#4+G4*0.75~0.2 C4+D#4+G4*0.75~0.2 A#3+D4+F4*1~0.2 C4+D#4+G4*1~0.3'),
    steps: [
      {
        title: 'Three saws, not quite together',
        module: 'osc',
        why: 'MODE stays on POLY and WAVEFORM on the sawtooth. DETUNE a little up roughens the chord.',
        set: { 'osc.detune': 0.7 },
        listen: 'hold three keys: a bright, slightly sour chord.',
      },
      {
        title: 'Knock, and shut',
        module: 'env',
        why: 'SUSTAIN at 0 and a short DECAY, so the chord is gone almost before your hand is.',
        set: { 'contour.decay': 3.6, 'contour.sustain': 0 },
        listen: 'a chord that knocks and stops.',
      },
      {
        title: 'Round the front off',
        module: 'filter',
        why: 'CUTOFF down, CNTR AMT up to open it on each chord, and some EMPHASIS for the vowel in the middle.',
        set: { 'filter.cutoff': -1.4, 'filter.emphasis': 3.5, 'filter.contour': 5 },
        listen: 'a warm “dup” where the buzz was.',
      },
    ],
    context: {
      'contour.decay':
        'In this sound: DECAY is the length and the brightness at once, since one contour does both.',
    },
    tweaks: [
      {
        id: 'contour.decay',
        try: 'Turn DECAY slowly between 3 and 5.2 while it plays',
        hear: 'The chords open out from a knock to a ring, and close again.',
      },
      {
        id: 'osc.wave',
        try: 'Set WAVEFORM to the square',
        hear: 'Hollower and more like an organ.',
      },
    ],
  },
  {
    id: 'dmini-one-finger-riff',
    name: 'One-Finger Riff',
    ref: 'A palm-muted riff in power chords, played with a single finger',
    artist: 'Hard rock',
    tags: ['lead', 'fifths', 'riff'],
    level: 1,
    blurb: 'A crunching rock riff in power chords, a whole chord to each key.',
    how: 'A power chord is a note, the fifth above it and an octave: no third, so it is neither major nor minor and takes any amount of dirt. 5TH tunes the VCOs to exactly that, a fifth above the key and an octave below it. Whatever line one finger plays comes out as chords. Short notes sound muted and long ones ring, so the riff is all in how long you hold.',
    bpm: 132,
    riff: beatRiff(
      'E3*0.5~0.2 E3*0.5~0.2 G3*1 E3*0.5~0.2 A3*1 G3*0.5 E3*0.5~0.2 E3*0.5~0.2 B3*1 A3*0.5 G3*0.5 D3*1'
    ),
    steps: [
      {
        title: 'A chord on every key',
        module: 'mode',
        why: 'MODE on 5TH, with a touch of DETUNE to thicken it like a second guitar.',
        set: { 'voice.mode': 'fifth', 'osc.detune': 0.5 },
        listen: 'press one key: a full, open chord.',
      },
      {
        title: 'Take it off the top',
        module: 'filter',
        why: 'CUTOFF near the middle with a little EMPHASIS, and CNTR AMT to put a pick on the front of each note.',
        set: { 'filter.cutoff': 0.2, 'filter.emphasis': 2.5, 'filter.contour': 3 },
        listen: 'thicker and darker, with a scrape at the start.',
      },
      {
        title: 'Let the hand do the muting',
        module: 'env',
        why: 'A short DECAY and SUSTAIN well up: the chord holds while you hold and stops soon after you let go.',
        set: { 'contour.decay': 3, 'contour.sustain': 7 },
        listen: 'tap a key, then hold it: a chug, then a chord.',
      },
    ],
    context: {
      'voice.mode':
        'In this sound: 5TH. On a Minimoog this is three oscillators tuned by ear; here it is one click.',
    },
    tweaks: [
      {
        id: 'voice.mode',
        try: 'Set MODE to UNI',
        hear: 'The same riff with the chords taken out. It is a bass line now.',
      },
      {
        id: 'osc.wave',
        try: 'Set WAVEFORM to the narrow pulse',
        hear: 'Thin and wiry, like a guitar plugged straight into the desk.',
      },
    ],
  },
  {
    id: 'dmini-sweet-and-sour',
    name: 'Sweet and Sour Bells',
    ref: 'Two-note chords multiplied together: fifths that ring true, and one tritone that does not',
    artist: 'Electronic',
    tags: ['keys', 'ring-mod', 'bell'],
    level: 3,
    blurb: 'Bells that chime sweetly on some pairs of keys and clang on others.',
    how: 'A ring modulator multiplies two notes and gives you their sum and their difference, and neither of the notes you played. Play a fifth and its two pitches are as two to three: the difference is one, an octave under the lower key, and the sum is five, a major third high above. All of it belongs to one chord, so it rings sweet. A tritone has no such simple ratio, so its sum and difference belong to nothing, and it clangs. RING POLY lets your fingers choose.',
    bpm: 84,
    riff: beatRiff('E4+B4*1.5 D4+A4*0.5 G4+D5*2 F4+B4*2 E4+B4*2'),
    steps: [
      {
        title: 'Multiply two keys',
        module: 'mode',
        why: 'MODE on RING POLY gives the first two keys a VCO each and sends only their product on. WAVEFORM on the triangle keeps it clean enough to hear why.',
        set: { 'voice.mode': 'ringPoly', 'osc.wave': 'tri' },
        listen: 'hold E and the B above it, then F and the same B: a chord, then an argument.',
      },
      {
        title: 'Strike it',
        module: 'env',
        why: 'No SUSTAIN and a long DECAY, so each pair is hit once and rings away. DECAY is the size of the bell.',
        set: { 'contour.decay': 6, 'contour.sustain': 0 },
        listen: 'a chime that fades over a second or so.',
      },
      {
        title: 'Let the clang fade first',
        module: 'filter',
        why: 'In a real bell the high partials die before the low ones. CUTOFF part way down with CNTR AMT opening it does the same.',
        set: { 'filter.cutoff': 0.6, 'filter.contour': 3 },
        listen: 'a bright strike that mellows as it rings.',
      },
    ],
    context: {
      'voice.mode':
        'In this sound: RING POLY. It needs two keys down. Try every interval you know, since each is its own bell.',
    },
    tweaks: [
      {
        id: 'contour.decay',
        try: 'Turn DECAY down to 4.5, then up to 7',
        hear: 'From a toy glockenspiel to a church.',
      },
      {
        id: 'osc.wave',
        try: 'Set WAVEFORM to the square',
        hear: 'Every harmonic is multiplied as well: the sweet bells turn sour too.',
      },
    ],
  },
  {
    id: 'dmini-loaded-dice',
    name: 'Loaded Dice',
    ref: 'Held chords whose brightness is thrown to a new random place on every sixteenth note',
    artist: 'IDM',
    tags: ['seq', 'sample-and-hold', 'chords'],
    level: 2,
    blurb: 'Held chords that flicker at random, exactly in time.',
    how: 'RAND makes the LFO a sample and hold: it jumps to a random level, waits, and jumps again. Sent to the filter, it rolls a new brightness for the chord each time. What makes it music is the timing. LFO RATE is set to eight jumps a second, which is sixteenth notes at this tempo, and TRIGGER SYNC starts the count again at each key, so the dice always land on the beat.',
    bpm: 120,
    riff: beatRiff('A2*8', '-*1 C4+E4*3 -*1 B3+D4*3'),
    steps: [
      {
        title: 'A chord with something to flicker',
        module: 'filter',
        why: 'MODE stays on POLY. CUTOFF near the middle and EMPHASIS well up, so a small move of the filter is easy to hear.',
        set: { 'filter.cutoff': -0.6, 'filter.emphasis': 5.5 },
        listen: 'a nasal, held chord.',
      },
      {
        title: 'Roll the dice',
        module: 'lfo',
        why: `Press RAND, and send ${LFO} to the cutoff with FILTER MODULATION and MOD DEPTH.`,
        set: { 'lfo.shape': 'rand', 'mod.toFilter': true, 'mod.depth': 5.5 },
        listen: 'the chord’s brightness jumping about, out of time.',
      },
      {
        title: 'Load them',
        module: 'lfo',
        why: 'LFO RATE sets how often it jumps, and TRIGGER SYNC lines the jumps up with your playing.',
        set: { 'lfo.rate': 5.99, 'lfo.keySync': true },
        notes: { 'lfo.rate': 'sixteenth notes at 120 beats a minute' },
        listen: 'random colours, in strict time.',
      },
      {
        title: 'Hold it up',
        module: 'env',
        why: 'SUSTAIN high, so the chord stays while the dice roll, and a soft start and end.',
        set: { 'contour.attack': 1.5, 'contour.decay': 4.5, 'contour.sustain': 8 },
        listen: 'a chord that never stops moving and never moves the same way twice.',
      },
    ],
    context: {
      'lfo.shape':
        'In this sound: RAND. A Minimoog has nothing like it on its panel; here it is one key.',
    },
    tweaks: [
      {
        id: 'mod.depth',
        try: 'Turn MOD DEPTH slowly from 2.5 to 6.5 while it plays',
        hear: 'From a candle to a faulty strip light.',
      },
      {
        id: 'lfo.keySync',
        try: 'Press TRIGGER SYNC to turn it off',
        hear: 'The jumps slip off the beat, and it stops being a rhythm.',
      },
    ],
  },
  {
    id: 'dmini-two-for-one',
    name: 'Two for One',
    ref: 'An octave-jumping disco bass where every key plays two notes, the high one first',
    artist: 'Italo disco',
    tags: ['bass', 'octaves', 'lfo'],
    level: 3,
    blurb: 'Press one key and get two bass notes, an octave apart.',
    how: 'The square LFO is not a wobble here but a second player. It holds the pitch six semitones above the key for the first half of its cycle and six below for the second, and those two notes are an octave apart. TRIGGER SYNC starts the cycle at each key, so the high note is always first, and LFO RATE makes one cycle last an eighth note at this tempo. The price: no VCO ever plays the key you press. Press D♯ and you hear two As.',
    bpm: 120,
    riff: beatRiff('D#2*0.5 D#2*0.5 D#2*0.5 F#2*0.5 D#2*0.5 D#2*0.5 C#2*0.5 A#1*0.5'),
    steps: [
      {
        title: 'One solid note',
        module: 'mode',
        why: 'MODE on UNI, so all three VCOs move together, with the plain sawtooth.',
        set: { 'voice.mode': 'uni' },
        listen: 'a hard, plain bass note.',
      },
      {
        title: 'Split it in two',
        module: 'lfo',
        why: `Press SQUARE and switch OSC MOD on, so ${LFO} throws the pitch up and down. MOD DEPTH sets how far: this position is six semitones each way.`,
        set: { 'lfo.shape': 'sq', 'mod.toOsc': true, 'mod.depth': 7.07 },
        notes: { 'mod.depth': 'a hair either side and the octave is out of tune' },
        listen: 'hold a key: two notes an octave apart, taking turns.',
      },
      {
        title: 'Lock it to your fingers',
        module: 'lfo',
        why: 'TRIGGER SYNC lit starts every key on the high note, and LFO RATE fits both notes into an eighth.',
        set: { 'lfo.keySync': true, 'lfo.rate': 5.13 },
        notes: { 'lfo.rate': 'one high, one low, in each eighth note at 120 beats a minute' },
        listen: 'play steady eighths: sixteenths come out.',
      },
      {
        title: 'Shape it as a bass',
        module: 'filter',
        why: 'CUTOFF low with some EMPHASIS, and a short contour to give each key a push.',
        set: {
          'filter.cutoff': -1.2,
          'filter.emphasis': 3.5,
          'filter.contour': 3.5,
          'contour.decay': 3.4,
          'contour.sustain': 4.5,
        },
        listen: 'a galloping disco bass.',
      },
    ],
    context: {
      'lfo.keySync':
        'In this sound: TRIGGER SYNC does the work. Without it the two notes come round when they like.',
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Turn CUTOFF slowly between −2.2 and 0.6 while it plays',
        hear: 'The gallop goes under a blanket and comes out again.',
      },
      {
        id: 'lfo.rate',
        try: 'Turn LFO RATE up to 6',
        hear: 'Four notes to a key: high, low, high, low.',
      },
    ],
  },
  {
    id: 'dmini-turned-while-recording',
    name: 'Turned While Recording',
    ref: 'A sixteen-step line that repeats exactly while its CUTOFF and DECAY do not',
    artist: 'Minimal techno',
    tags: ['seq', 'motion', 'mono'],
    level: 2,
    blurb: 'A plain little sequence brought to life by two knobs.',
    how: 'The notes here are nothing much, and they never change. The D MINI’s sequencer records knob moves along with the steps (it calls them MOTION), so a loop like this is finished with the hands: one on CUTOFF, one on DECAY. Here the two hands are the sequencer’s mod lanes. When both knobs are up the line floods, and when both are down it is only a tick.',
    bpm: 122,
    riff: riffLine('C3 . C3 G3', '. C3 D#3 .', 'C3 . A#3 C3', '. G3 F3 D#3'),
    steps: [
      {
        title: 'A square, an octave down',
        module: 'mode',
        why: 'MODE on UNI for one solid note, WAVEFORM on the square and SCALE at 16′.',
        set: { 'voice.mode': 'uni', 'osc.wave': 'sq', 'osc.scale': '16' },
        listen: 'a hollow, low tone.',
      },
      {
        title: 'Give the knobs something to do',
        module: 'filter',
        why: 'CUTOFF low, EMPHASIS well up and CNTR AMT half way: now a small turn of CUTOFF or DECAY changes the line a lot.',
        set: { 'filter.cutoff': -2, 'filter.emphasis': 5.8, 'filter.contour': 4.5 },
        listen: 'a wet chirp at the front of each note.',
      },
      {
        title: 'Start from a tick',
        module: 'env',
        why: 'No SUSTAIN, and DECAY short. This is where the line rests before the hands get to it.',
        set: { 'contour.decay': 2.8, 'contour.sustain': 0 },
        listen: 'a small, dry, ticking line.',
      },
    ],
    context: {
      'filter.cutoff': 'In this sound: one hand’s knob. It swells and sinks once a bar.',
      'contour.decay':
        'In this sound: the other hand’s. It lengthens the notes over a longer stretch.',
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'In the sequencer’s Mod lanes, draw the CUTOFF lane to climb for a whole bar and drop at the end',
        hear: 'A build and a release, from the same sixteen notes.',
      },
      {
        id: 'contour.decay',
        try: 'Clear the DECAY lane and leave DECAY at 2.8',
        hear: 'The brightness still moves, but the line stays dry and small.',
      },
    ],
  },
];
