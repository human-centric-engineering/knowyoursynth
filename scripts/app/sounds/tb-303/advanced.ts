/**
 * The TB-303's advanced patches (`f-library-blueprint` t-486): each is about one hard thing this synth does with a
 * handful of knobs, where the line and the settings only work together. Their songs are in `songs.ts`.
 */
import { cells } from '@/scripts/app/sounds/lane-kit';
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';

/** A riff in the kit's tokens, on sixteenths: `!` accented, `^` slid into the next, `:3` held three steps. */
const line = (...b: string[]): SoundSpec['riff'] =>
  cells(b.join(' '), b.join(' ').split(/\s+/).length).flatMap((c) =>
    c.note === null
      ? []
      : [
          [
            c.i / 4,
            c.note,
            c.slide ? c.gate / 4 + 0.03 : c.gate > 1 ? c.gate / 4 : 0.1375,
            c.accent ? 1 : 0.8,
          ],
        ]
  );

export const ADVANCED: SoundSpec[] = [
  {
    id: 'tb-one-note-melody',
    name: 'One-Note Melody',
    ref: 'A single pitch for two bars, with the tune played entirely by the accents',
    artist: 'Minimal acid',
    tags: ['seq', 'acid', 'minimal', 'techno'],
    level: 3,
    blurb: 'One note, repeated. The melody you hear is the filter, struck harder on the accents.',
    how: 'Every step is the same A, so nothing in the pitch can hold your ear. RESONANCE makes the filter peak audible as a tone of its own, and each accent throws that peak higher. Where accents fall together the sweep charges up, so a pair is a rising interval and a lone accent a single high note.',
    bpm: 126,
    riff: line(
      'A1 A1 A1! A1',
      'A1 A1! A1! A1',
      'A1 A1 A1 A1!',
      'A1 A1 A1! A1',
      'A1! A1! A1! A1',
      'A1 A1 A1! A1',
      'A1 A1! A1 A1',
      'A1! A1! A1 A1'
    ),
    steps: [
      {
        title: 'A plain pulse',
        module: 'osc',
        why: 'A sawtooth with the filter low and hardly any envelope, so the unaccented notes are flat and dark. They are the page the melody is written on.',
        set: { 'osc.wave': 'saw', 'filter.cutoff': 2.5, 'filter.envMod': 2 },
        listen: 'a dull, even run of one note.',
      },
      {
        title: 'Give the filter a voice',
        module: 'filter',
        why: 'High RESONANCE turns the cutoff into a pitch you can follow, and it also sets how far an accent pushes it.',
        set: { 'filter.res': 8.5 },
        listen: 'a faint whistle sitting above the note.',
      },
      {
        title: 'Accents as notes',
        module: 'env',
        why: 'With ACCENT nearly full, each accented step sweeps the whistle up. Two in a row go higher than one, because the second starts before the first has died away.',
        set: { 'amp.accent': 9.5 },
        listen: 'the tune: single peaks, then pairs and a run of three that climb.',
      },
      {
        title: 'Darken the page',
        module: 'env',
        why: 'DECAY only sets the ordinary notes: an accented one always closes quickly. Keeping it short holds the notes in between dark, so the accents stand clear of them.',
        set: { 'env.decay': 2.5 },
        listen: 'the melody coming into focus.',
      },
    ],
    context: {
      'amp.accent': 'The melody’s range. Lower it and the tune flattens into the pulse.',
      'filter.res': 'What makes the peaks sound pitched, and what sets how far accents reach.',
      'filter.envMod': 'Low, so the ordinary notes stay out of the way.',
    },
    tweaks: [
      {
        id: 'amp.accent',
        try: 'Lower it to 2, then bring it back slowly',
        hear: 'The tune sinks into the pulse and climbs out again.',
      },
      {
        id: 'filter.cutoff',
        try: 'Raise to 4',
        hear: 'The whole melody moves up, though the note is the same.',
      },
    ],
  },
  {
    id: 'tb-accent-ladder',
    name: 'Accent Ladder',
    ref: 'Runs of one, two, three and four accents, each reaching higher than the last',
    artist: 'Acid techno',
    tags: ['bass', 'acid', 'techno', '90s'],
    level: 3,
    blurb: 'A bassline that climbs by accents: longer runs of them charge the filter higher.',
    how: 'The accent sweep does not fall back at once, so accents in a row build on each other. This line has a run of one, then two, three and four, and the last note of each run is brighter than the last note of the run before. ENV MOD is moderate, so the climb stands out from the ordinary notes.',
    bpm: 132,
    riff: line(
      'D2 D2 D3! D2',
      'D2 F2 D2 D2',
      'D2 D3! D2! C2',
      'D2 D2 A1 D2',
      'D2 D3! D2! D3!',
      'C2 D2 D2 F2',
      'D2! D3! D2! D3!',
      'F2^ D2 C2 A1'
    ),
    steps: [
      {
        title: 'Low and half shut',
        module: 'filter',
        why: 'The filter starts low enough to leave the accents somewhere to go.',
        set: { 'osc.wave': 'saw', 'filter.cutoff': 2.2, 'filter.res': 8 },
        listen: 'a thick bass with an edge of whistle.',
      },
      {
        title: 'A moderate envelope',
        module: 'filter',
        why: 'Enough ENV MOD to shape every note, and little enough that an accent is still an event.',
        set: { 'filter.envMod': 4, 'env.decay': 3.5 },
        listen: 'a small, even squelch on every step.',
      },
      {
        title: 'Climb the ladder',
        module: 'env',
        why: 'With ACCENT high, each accent adds to what is left of the one before. A run of four ends far brighter than a single one.',
        set: { 'amp.accent': 9 },
        listen: 'four climbs, each a rung higher, with the slide bringing it back down.',
      },
    ],
    context: {
      'amp.accent': 'The height of each rung.',
      'env.decay':
        'How long the ordinary notes stay bright. Long settings fill in the space round the rungs.',
      'filter.res': 'The accent’s reach grows with it.',
    },
    tweaks: [
      {
        id: 'amp.accent',
        try: 'Turn it from 3 up to 10 over eight bars',
        hear: 'The ladder grows out of a flat line.',
      },
      {
        id: 'filter.res',
        try: 'Drop to 4',
        hear: 'The rungs nearly vanish: the sweep depends on RESONANCE.',
      },
    ],
  },
  {
    id: 'tb-three-over-four',
    name: 'Three Over Four',
    ref: 'Accents every third sixteenth across a straight four-to-the-floor pulse',
    artist: 'Polyrhythmic techno',
    tags: ['seq', 'acid', 'techno', 'hypnotic'],
    level: 3,
    blurb:
      'A steady run of sixteenths whose accents go round in threes, so the pattern seems to turn.',
    how: 'The notes run straight, four to a beat, but every third one is accented. The accents and the beat only meet every three beats, so your ear keeps finding a new downbeat. A square wave and a tight decay keep the ordinary steps even, and the filter marks out the threes.',
    bpm: 130,
    riff: line(
      'E2! E2 B1 E2!',
      'E2 B1 E2! E2',
      'B1 E2! E2 B1',
      'E2! E2 B1 E2!',
      'E2 B1 E2! E2',
      'B1 E2! E2 B1',
      'E2! E2 B1 E2!',
      'E2 B1 G2! F#2'
    ),
    steps: [
      {
        title: 'An even machine',
        module: 'osc',
        why: 'The square wave is hollow and steady, which keeps the unaccented steps plain.',
        set: { 'osc.wave': 'sq', 'filter.cutoff': 3, 'filter.res': 6.5 },
        listen: 'a level run of sixteenths with a dip to the low B.',
      },
      {
        title: 'Tight steps',
        module: 'env',
        why: 'A short DECAY and a modest ENV MOD give each step the same small click.',
        set: { 'filter.envMod': 3.5, 'env.decay': 2 },
        listen: 'the run turning crisp.',
      },
      {
        title: 'Bring out the threes',
        module: 'env',
        why: 'ACCENT is what makes the second rhythm. At 0 there is only the straight pulse; turned up, the threes roll across it.',
        set: { 'amp.accent': 8 },
        listen:
          'tap your foot in four and follow the bright notes: they slip across the beat and come back to it.',
      },
    ],
    context: {
      'amp.accent': 'The balance between the two rhythms.',
      'env.decay': 'Short, so the steps between the threes stay plain.',
    },
    tweaks: [
      {
        id: 'amp.accent',
        try: 'Turn it down to 0 and slowly up again',
        hear: 'The rhythm in threes comes out of the straight one.',
      },
      {
        id: 'env.decay',
        try: 'Raise to 5',
        hear: 'The plain steps brighten, and the threes are harder to pick out.',
      },
    ],
  },
  {
    id: 'tb-one-breath',
    name: 'One Breath',
    ref: 'Whole phrases slid together, so the envelope is struck once and the tune rides its fall',
    artist: 'Ambient acid',
    tags: ['lead', 'acid', 'ambient', 'expressive'],
    level: 3,
    blurb: 'A singing line in long slid phrases: one attack, then every note on the same breath.',
    how: 'A slid note does not strike the envelope again, so in a chain of slides only the first note opens the filter. The rest are played while it closes, each darker than the one before. DECAY sets how long a phrase the breath will carry, and the filter is left open enough that its end is still heard.',
    bpm: 92,
    riff: line(
      'A2:2^ . C3:2^ .',
      'E3:2^ . D3:2^ .',
      'C3:3 . . .',
      '. . G2^ A2',
      'C3:2^ . D3:2^ .',
      'G3:2^ . E3:2^ .',
      'D3:3 . . .',
      'B2:2^ . G2:2 .'
    ),
    steps: [
      {
        title: 'A rounded voice',
        module: 'osc',
        why: 'The square wave has a reed’s hollowness, which suits a line that never stops for breath.',
        set: { 'osc.wave': 'sq', 'filter.cutoff': 4, 'filter.res': 5.5 },
        listen: 'a plain hollow line, gliding.',
      },
      {
        title: 'One long envelope',
        module: 'env',
        why: 'DECAY nearly full, so the filter takes a whole phrase to close. The slid notes do not strike it again.',
        set: { 'filter.envMod': 5, 'env.decay': 9 },
        listen: 'each phrase starting bright and darkening as it goes.',
      },
      {
        title: 'No accents',
        module: 'env',
        why: 'An accent would break the breath. The shape comes from the slides alone.',
        set: { 'amp.accent': 0 },
        listen: 'the phrases, not the notes.',
      },
    ],
    context: {
      'env.decay': 'The length of a breath. Shorter, and the end of each phrase goes dark.',
      'filter.envMod': 'How bright a phrase starts.',
      'filter.cutoff': 'Where the breath ends up. Too low and the last notes vanish.',
    },
    tweaks: [
      {
        id: 'env.decay',
        try: 'Lower to 4',
        hear: 'The line runs out of breath halfway through each phrase.',
      },
      { id: 'filter.envMod', try: 'Raise to 8', hear: 'Every phrase opens with a cry.' },
    ],
  },
  {
    id: 'tb-quiet-until-struck',
    name: 'Quiet Until Struck',
    ref: 'A sub bass that only shows its resonance on the accents',
    artist: 'Dark techno',
    tags: ['bass', 'dark', 'techno', 'sub'],
    level: 3,
    blurb: 'A muffled sub, with five sudden flashes of acid where the accents fall.',
    how: 'ENV MOD is almost off, so an ordinary note never opens the filter and stays a sub. RESONANCE is high all the same, waiting. An accent has its own path to the filter, one that does not go through ENV MOD, so the few accented notes flash open against the dark.',
    bpm: 124,
    riff: line(
      'F1 . F1 .',
      '. F1 . Ab1',
      'F1 . . F2!',
      '. F1 . .',
      'F1 . F1 .',
      '. C2! . Bb1',
      'F1 . Eb2! .',
      '. F1 Ab1 .'
    ),
    steps: [
      {
        title: 'Down to a sub',
        module: 'filter',
        why: 'The cutoff is almost shut and ENV MOD is at its lowest useful setting, so only the bottom of the note gets through.',
        set: { 'osc.wave': 'saw', 'filter.cutoff': 1.2, 'filter.envMod': 0.5 },
        listen: 'a dark, round pulse.',
      },
      {
        title: 'Load the filter',
        module: 'filter',
        why: 'RESONANCE goes high while nothing is moving the filter, so it adds weight and hardly any whistle yet.',
        set: { 'filter.res': 9 },
        listen: 'the bass getting thicker, still dark.',
      },
      {
        title: 'Strike it',
        module: 'env',
        why: 'The accents reach the filter directly. ACCENT at full makes each one a flash, and an accented note always closes fast, whatever DECAY says.',
        set: { 'amp.accent': 10, 'env.decay': 4 },
        listen: 'the flashes: F, C and E flat out of nowhere.',
      },
    ],
    context: {
      'filter.envMod': 'Kept near nothing on purpose. This is what hides the ordinary notes.',
      'amp.accent': 'The only thing that opens the filter.',
      'filter.res': 'Silent until an accent moves the filter through it.',
    },
    tweaks: [
      {
        id: 'filter.envMod',
        try: 'Raise to 5',
        hear: 'Every note squelches and the flashes are lost among them.',
      },
      {
        id: 'filter.cutoff',
        try: 'Open it from 1 to 3 over eight bars',
        hear: 'The sub slowly shows its edge.',
      },
    ],
  },
  {
    id: 'tb-filter-sings',
    name: 'The Filter Sings',
    ref: 'Resonance at full, with the cutoff played as the melody over a held low note',
    artist: 'Experimental electronic',
    tags: ['fx', 'experimental', 'acid', 'whistle'],
    level: 3,
    blurb: 'A low drone with a whistle on top. Turn CUT OFF FREQ and you are playing the whistle.',
    how: 'At full RESONANCE the filter picks out a narrow band of the sawtooth’s harmonics and makes it sing. Over a long low note, turning CUT OFF FREQ steps the whistle through those harmonics, the notes of a bugle. The 303 cannot play two notes, but this is as near as it comes.',
    bpm: 80,
    riff: line(
      'A1:7 . . .',
      '. . . .',
      'A1:7 . . .',
      '. . . .',
      'G1:7 . . .',
      '. . . .',
      'E1:7 . . .',
      '. . . .'
    ),
    steps: [
      {
        title: 'A rich low note',
        module: 'osc',
        why: 'A sawtooth has every harmonic, so there is something for the filter to find wherever it is set.',
        set: { 'osc.wave': 'saw' },
        listen: 'a low, held note.',
      },
      {
        title: 'All the way up',
        module: 'filter',
        why: 'RESONANCE at full narrows the filter’s peak until it can pick out one harmonic at a time.',
        set: { 'filter.res': 10, 'filter.cutoff': 4 },
        listen: 'a whistle above the drone.',
      },
      {
        title: 'Take the envelope away',
        module: 'filter',
        why: 'ENV MOD at 0 leaves only a trace of envelope, and DECAY at full spreads that trace over the whole note. What moves the filter now is your hand.',
        set: { 'filter.envMod': 0, 'env.decay': 10, 'amp.accent': 0 },
        listen: 'the whistle almost standing still.',
      },
      {
        title: 'Play the knob',
        module: 'filter',
        why: 'Turn CUT OFF FREQ slowly. The whistle goes up in steps, close together at the top and far apart at the bottom, because those are the harmonics.',
        set: { 'filter.cutoff': 5 },
        listen: 'each harmonic lighting up as you pass it.',
      },
    ],
    context: {
      'filter.cutoff': 'The melody. Move it slowly and stop on the notes you like.',
      'filter.res': 'At full. Any lower and the harmonics run together.',
      'filter.envMod': 'At 0, so your hand does nearly all the playing.',
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Turn it slowly from 3 to 7 and back',
        hear: 'A bugle call over the drone.',
      },
      {
        id: 'filter.res',
        try: 'Drop to 7',
        hear: 'The separate notes melt into one smooth sweep.',
      },
    ],
  },
  {
    id: 'tb-hole-in-the-middle',
    name: 'Hole in the Middle',
    ref: 'A funk line built round the beat it leaves out',
    artist: 'Electro-funk',
    tags: ['bass', 'funk', 'electro', 'syncopated'],
    level: 3,
    blurb: 'A clipped, off-balance bass that never plays on the third beat.',
    how: 'The hook here is a silence. Notes crowd up to beat three and stop, then pick up just after it, so the drums own that beat. For a gap to be heard, everything round it has to be short, so the notes are cut off early, DECAY is low and nothing slides into the hole. The one slide comes after it, to start things moving again.',
    bpm: 108,
    riff: line(
      'E1 . E2! E1',
      '. G1 A1 E2!',
      '. . . B1^',
      'D2 . E1 .',
      'E1 . E2! E1',
      '. G1 Bb1 A1!',
      '. . . G1^',
      'E1 D2! . B1'
    ),
    steps: [
      {
        title: 'Dry and close',
        module: 'filter',
        why: 'A middling filter with a fair amount of envelope gives a plucked, finger-funk attack.',
        set: { 'osc.wave': 'saw', 'filter.cutoff': 3.2, 'filter.res': 5, 'filter.envMod': 5.5 },
        listen: 'a plucky bass with a rounded front.',
      },
      {
        title: 'Shut the filter',
        module: 'env',
        why: 'DECAY short, so each note has gone dark by the time it stops. A note that stopped bright would leave its edge hanging over the gap.',
        set: { 'env.decay': 1.8 },
        listen: 'the hole on beat three getting deeper.',
      },
      {
        title: 'Lean on the edges',
        module: 'env',
        why: 'The accents sit on either side of the gap, which makes it sound wider.',
        set: { 'amp.accent': 6.5 },
        listen: 'a push, nothing, and the slide that picks it up.',
      },
    ],
    context: {
      'env.decay': 'Short, so nothing bright leads into the gap.',
      'amp.accent': 'Marks the edges of the gap.',
      'filter.envMod': 'The pluck at the front of each note.',
    },
    tweaks: [
      {
        id: 'env.decay',
        try: 'Raise to 6',
        hear: 'Each note stays bright to its end, and the gap loses its edge.',
      },
      {
        id: 'filter.envMod',
        try: 'Move it between 4 and 8',
        hear: 'The pluck goes from a thumb to a slap.',
      },
    ],
  },
  {
    id: 'tb-folded-octaves',
    name: 'Folded Octaves',
    ref: 'A simple falling scale, broken up by moving notes into other octaves',
    artist: 'IDM',
    tags: ['seq', 'idm', 'acid', 'melodic'],
    level: 3,
    blurb: 'A plain scale in disguise: every other note has been thrown up or down an octave.',
    how: 'Take the octaves away and the line is a scale walking down. The TB-303’s UP and DOWN buttons move single steps by an octave, and that is all it takes to turn a scale into leaps. A slide across a leap swoops a whole octave, so they are saved for the ends of phrases.',
    bpm: 138,
    riff: line(
      'A2 G3! F2 E3',
      'D2 C3! B1 A2',
      'G2 F3! E2 D3',
      'C2 B2! A1^ A2',
      'F2 E3! D2 C3',
      'B1 A2! G1 F2',
      'E2 D3! C2 B2',
      'A1 G#2! E1^ E2'
    ),
    steps: [
      {
        title: 'Clear enough to follow',
        module: 'filter',
        why: 'The filter is fairly open and RESONANCE moderate, so the pitches read plainly across three octaves.',
        set: { 'osc.wave': 'saw', 'filter.cutoff': 4.5, 'filter.res': 6 },
        listen: 'a busy, leaping line.',
      },
      {
        title: 'Even it out',
        module: 'env',
        why: 'A small envelope and a short DECAY give high and low notes the same shape, so they sound like one player.',
        set: { 'filter.envMod': 3, 'env.decay': 2.5 },
        listen: 'the leaps joining into a pattern.',
      },
      {
        title: 'Point to the tune',
        module: 'env',
        why: 'The accents are on the second note of each beat, which picks a slower scale out of the fast one.',
        set: { 'amp.accent': 6 },
        listen: 'the accented notes on their own: G, C, F, B, walking down.',
      },
    ],
    context: {
      'amp.accent': 'Brings out the hidden scale.',
      'filter.cutoff': 'Open, so low notes and high ones are equally clear.',
    },
    tweaks: [
      { id: 'amp.accent', try: 'Raise to 10', hear: 'The slow scale jumps out in front.' },
      {
        id: 'osc.wave',
        try: 'Switch to the square',
        hear: 'The low notes hollow out and the leaps sound wider.',
      },
      { id: 'filter.res', try: 'Raise to 9', hear: 'The whistle starts a third tune of its own.' },
    ],
  },
  {
    id: 'tb-fives',
    name: 'Fives',
    ref: 'A five-note figure going round against sixteen steps',
    artist: 'Krautrock',
    tags: ['seq', 'hypnotic', 'motorik', '70s'],
    level: 3,
    blurb:
      'Five notes repeating over a four-beat pulse, so the same figure keeps landing somewhere new.',
    how: 'The figure is five sixteenths long and the bar is sixteen, so it starts one step later each time round. After two bars it has nearly come full circle, and two extra notes set it straight. No accents mark the beat, because the fun is in losing it. The filter moves slowly, so the figure never changes colour and only its place does.',
    bpm: 122,
    riff: line(
      'D2 A2 D3 C3',
      'A2 D2 A2 D3',
      'C3 A2 D2 A2',
      'D3 C3 A2 D2',
      'A2 D3 C3 A2',
      'D2 A2 D3 C3',
      'A2 D2 A2 D3',
      'C3 A2 F2 E2'
    ),
    steps: [
      {
        title: 'A neutral colour',
        module: 'osc',
        why: 'The square wave with a half-open filter is even across the figure, so no note marks the start.',
        set: { 'osc.wave': 'sq', 'filter.cutoff': 4, 'filter.res': 4 },
        listen: 'five notes going round.',
      },
      {
        title: 'Soft edges',
        module: 'env',
        why: 'A small envelope and a medium DECAY keep each note bright to its end, which hides the joins between one five and the next.',
        set: { 'filter.envMod': 2, 'env.decay': 4.5 },
        listen: 'the figure turning into a texture.',
      },
      {
        title: 'Leave out the accents',
        module: 'env',
        why: 'An accent would tell you where you are. Without one, you decide where the figure starts.',
        set: { 'amp.accent': 0 },
        listen: 'count the beat, then stop counting and hear it shift.',
      },
    ],
    context: {
      'env.decay': 'How soft or clicky each note is.',
      'filter.res': 'The one knob to ride: slowly, across the whole eight bars.',
    },
    tweaks: [
      {
        id: 'filter.res',
        try: 'Turn it slowly from 2 to 8 and back',
        hear: 'The figure grows a voice without changing a note.',
      },
      {
        id: 'env.decay',
        try: 'Lower to 1',
        hear: 'The notes turn to clicks and the fives are easy to count.',
      },
    ],
  },
  {
    id: 'tb-talking-square',
    name: 'Talking Square',
    ref: 'Slides and a resonant square wave pushed until they form vowels',
    artist: 'Acid funk',
    tags: ['lead', 'acid', 'funk', 'vocal'],
    level: 3,
    blurb: 'A square wave that seems to talk, its vowels made by slides moving under a fixed peak.',
    how: 'A vowel is a peak at one frequency while the pitch moves. Here RESONANCE makes the peak and CUT OFF FREQ holds it still, and the slides move the note underneath. The envelope opens the mouth at the start of each word. Accents are the stressed syllables.',
    bpm: 104,
    riff: line(
      'C3^ Eb3 . C3!',
      '. Bb2^ C3 .',
      'F3!^ Eb3^ C3 .',
      '. . G2^ Bb2',
      'C3^ Eb3 . F3!',
      '. Eb3^ G3 .',
      'F3!^ Eb3^ C3 .',
      'Bb2 . G2^ C3'
    ),
    steps: [
      {
        title: 'A hollow throat',
        module: 'osc',
        why: 'The square wave has only every other harmonic, which leaves the gaps a voice has.',
        set: { 'osc.wave': 'sq', 'filter.cutoff': 4 },
        listen: 'a hollow, sliding tone.',
      },
      {
        title: 'Form the vowel',
        module: 'filter',
        why: 'RESONANCE high enough for a clear peak and short of a whistle. This is the shape of the mouth.',
        set: { 'filter.res': 7.5 },
        listen: 'an “ah” that stays put while the notes slide.',
      },
      {
        title: 'Open the mouth',
        module: 'filter',
        why: 'The envelope sweeps the peak at the start of each word, and a medium DECAY makes the sweep slow enough to hear as speech.',
        set: { 'filter.envMod': 5.5, 'env.decay': 5 },
        listen: '“wah” and “yow” at the start of each phrase.',
      },
      {
        title: 'Stress some syllables',
        module: 'env',
        why: 'ACCENT pushes the peak further on the marked notes, as a voice does when it leans on a word.',
        set: { 'amp.accent': 6 },
        listen: 'a sentence with an argument in it.',
      },
    ],
    context: {
      'filter.cutoff': 'Which vowel it is resting on.',
      'filter.res': 'How clear the vowel is.',
      'env.decay': 'How slowly the mouth moves.',
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Move it slowly between 3 and 6',
        hear: 'The vowel goes from “oh” to “ee”.',
      },
      { id: 'env.decay', try: 'Lower to 2', hear: 'The words turn into quacks.' },
    ],
  },
  {
    id: 'tb-long-shadow',
    name: 'Long Shadow',
    ref: 'A slow Phrygian line whose decay is longer than the gaps between its notes',
    artist: 'Dark ambient',
    tags: ['bass', 'dark', 'ambient', 'slow'],
    level: 3,
    blurb: 'A slow, menacing bass, with every note still closing when the next one falls.',
    how: 'DECAY is longer than the space between the notes, so the filter never gets all the way shut before it is struck again. A note after a long rest sweeps down into the dark, and one that comes quickly stays lit. The rhythm is shaping the tone. The half step from E to F gives it the menace.',
    bpm: 72,
    riff: line(
      'E1:3 . . .',
      '. . F1^ E1',
      'E1:2 . . .',
      'D1:2 . F1:2 .',
      'E1:3 . . .',
      '. . G1^ F1',
      'F1:2 . . .',
      'D1:2 . B0:2 .'
    ),
    steps: [
      {
        title: 'Low and dark',
        module: 'filter',
        why: 'The cutoff is near the bottom, so the shadow has somewhere to fall to.',
        set: { 'osc.wave': 'saw', 'filter.cutoff': 1.8, 'filter.res': 7 },
        listen: 'a low growl.',
      },
      {
        title: 'Cast it',
        module: 'env',
        why: 'A big envelope with DECAY nearly full. Each note throws a long sweep that the next one cuts across.',
        set: { 'filter.envMod': 6, 'env.decay': 8.5 },
        listen: 'notes after a rest falling into the dark, and close ones staying lit.',
      },
      {
        title: 'A little weight',
        module: 'env',
        why: 'No note here is accented, so ACCENT only matters if you mark one. It is left low for that.',
        set: { 'amp.accent': 2 },
        listen: 'the half step, E to F, over and over.',
      },
    ],
    context: {
      'env.decay': 'The length of the shadow. The whole patch is in this knob.',
      'filter.envMod': 'How bright a note starts.',
      'filter.cutoff': 'Where the shadow ends.',
    },
    tweaks: [
      {
        id: 'env.decay',
        try: 'Lower to 3',
        hear: 'Every note is the same length and the menace goes.',
      },
      {
        id: 'filter.res',
        try: 'Move it between 5 and 9',
        hear: 'The shadow gets an edge, then a howl.',
      },
    ],
  },
  {
    id: 'tb-walking-acid',
    name: 'Walking Acid',
    ref: 'A jazz walking bass, with its half-step approaches played as slides',
    artist: 'Acid jazz',
    tags: ['bass', 'jazz', 'acid', 'walking'],
    level: 3,
    blurb: 'A walking bass through a blues turnaround that squelches on the way to each chord.',
    how: 'A walking bass aims for the root of the next chord and gets there from a half step away. Here that last step is a slide, so the filter carries over the bar line and the arrival has no attack. The accents are on beats two and four, where a drummer’s hi-hat would be, and RESONANCE keeps it acid.',
    bpm: 126,
    riff: line(
      'C2 . E2! .',
      'G2 . A2! E2^',
      'F2 . A2! .',
      'C3 . D3! B1^',
      'C2 . G2! .',
      'Bb2 . A2! Ab2^',
      'G2 . F2! .',
      'D2 . B1! C#2'
    ),
    steps: [
      {
        title: 'An upright with a secret',
        module: 'osc',
        why: 'A square wave under a low filter is close to an upright bass.',
        set: { 'osc.wave': 'sq', 'filter.cutoff': 2.8, 'filter.envMod': 3.5, 'env.decay': 4 },
        listen: 'a woody walk.',
      },
      {
        title: 'Turn it acid',
        module: 'filter',
        why: 'RESONANCE brings out the filter without changing the walk.',
        set: { 'filter.res': 7 },
        listen: 'the same walk with a wet edge.',
      },
      {
        title: 'Swing the weight',
        module: 'env',
        why: 'ACCENT on two and four leans the line back, and those notes jump out of the filter.',
        set: { 'amp.accent': 5.5 },
        listen: 'the backbeat, and the slides that land each chord.',
      },
    ],
    context: {
      'filter.res': 'The balance between jazz and acid.',
      'amp.accent': 'The weight on beats two and four.',
      'env.decay': 'How long the string stays bright.',
    },
    tweaks: [
      {
        id: 'filter.res',
        try: 'Turn it down to 1, then slowly up to 9',
        hear: 'An upright bass turning into a 303.',
      },
      { id: 'osc.wave', try: 'Switch to the sawtooth', hear: 'Less wood, more bite.' },
    ],
  },
  {
    id: 'tb-two-players',
    name: 'Two Players',
    ref: 'A call low down and an answer two octaves up, on one oscillator',
    artist: 'Acid breaks',
    tags: ['bass', 'acid', 'breakbeat', 'call and response'],
    level: 3,
    blurb: 'One voice playing two parts: a dark bass that asks and a bright squeal that answers.',
    how: 'The 303 plays one note at a time, but your ear splits notes far apart in pitch and tone into two players. The low part is unaccented and stays dark. The high part is all accents, so ACCENT and RESONANCE make it a different instrument. No slide ever joins the two, since that would give the game away.',
    bpm: 134,
    riff: line(
      'G1 . G1 .',
      'Bb1^ G1 . .',
      '. . G3! .',
      'F3! G3! . .',
      'G1 . G1 .',
      'C2^ Bb1 . .',
      '. D3! F3! .',
      'G3! . D1 F1'
    ),
    steps: [
      {
        title: 'The low player',
        module: 'filter',
        why: 'A low cutoff and a small envelope keep the bottom part round and dark.',
        set: { 'osc.wave': 'saw', 'filter.cutoff': 2.4, 'filter.envMod': 3 },
        listen: 'both parts, dull, clearly one instrument.',
      },
      {
        title: 'The high player',
        module: 'env',
        why: 'Only the top notes are accented. With ACCENT up they are louder and brighter, and the two parts come apart.',
        set: { 'filter.res': 8, 'amp.accent': 9 },
        listen: 'a second player joining in.',
      },
      {
        title: 'Keep them separate',
        module: 'env',
        why: 'A short DECAY shuts the low notes down quickly, so they are dark before the answer comes.',
        set: { 'env.decay': 3 },
        listen: 'a conversation. Try following one part and then the other.',
      },
    ],
    context: {
      'amp.accent': 'How different the two players are.',
      'filter.cutoff': 'Keeps the low part dark. Raise it and the players start to sound alike.',
      'filter.res': 'Gives the high part its squeal.',
    },
    tweaks: [
      {
        id: 'amp.accent',
        try: 'Lower to 0',
        hear: 'The second player leaves: it is one line jumping about.',
      },
      {
        id: 'filter.cutoff',
        try: 'Move it between 2 and 5',
        hear: 'The low player steps forward and back.',
      },
    ],
  },
  {
    id: 'tb-grace-notes',
    name: 'Grace Notes',
    ref: 'A pipe-like tune ornamented with quick slides from the note next door',
    artist: 'Celtic electronic',
    tags: ['lead', 'folk', 'melodic', 'ornamented'],
    level: 3,
    blurb:
      'A folk melody with little slid ornaments, the way a piper or a fiddler decorates a tune.',
    how: 'An ornament has to be quicker than the note it decorates. A sixteenth slid into a longer note does it: the slide bends the pitch, and since the envelope is not struck again the two sound like one note with a flick at the front. The filter is open and steady, so nothing competes with the tune.',
    bpm: 100,
    riff: line(
      'E3^ D3:3 . .',
      'F#3^ G3 . A3',
      'B3^ A3:3 . .',
      'G3^ F#3 . D3',
      'E3^ D3:3 . .',
      'F#3^ G3 . B3',
      'C#4^ D4:2 . B3',
      'A3^ F#3 E3^ D3'
    ),
    steps: [
      {
        title: 'A clear reed',
        module: 'osc',
        why: 'A square wave with the filter well open and a little RESONANCE for a nasal, pipe-like tone.',
        set: { 'osc.wave': 'sq', 'filter.cutoff': 6, 'filter.res': 4.5 },
        listen: 'a bright, plain tune.',
      },
      {
        title: 'Hold it steady',
        module: 'filter',
        why: 'Next to no envelope, so the tone does not change and the slides are heard as pitch.',
        set: { 'filter.envMod': 1, 'env.decay': 8, 'amp.accent': 0 },
        listen: 'the flick at the front of each long note.',
      },
    ],
    context: {
      'filter.cutoff': 'The brightness of the pipe.',
      'filter.envMod': 'Almost off. More would put a “wow” on every ornament.',
      'env.decay': 'Long, so what envelope there is moves too slowly to notice.',
    },
    tweaks: [
      {
        id: 'filter.res',
        try: 'Move it between 2 and 7',
        hear: 'The reed goes from round to nasal.',
      },
      { id: 'filter.envMod', try: 'Raise to 5', hear: 'Each ornament turns into a mew.' },
    ],
  },
];
