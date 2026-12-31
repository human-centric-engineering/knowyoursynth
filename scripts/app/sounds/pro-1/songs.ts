/**
 * The Pro-1's songs (`f-library-blueprint` t-495): part A is each sound's own riff, part B answers it, and the lanes are
 * controls its lesson says to turn. The synth has one voice, so only the arpeggios hold chords. After an edit:
 * `npx tsx scripts/app/sounds/write-songs.ts pro-1`.
 */
import { moves, wave, type Lane } from '@/scripts/app/sounds/lane-kit';
import { heldThrough, type RiffSong } from '@/scripts/app/sounds/riff-songs';

/** For a riff of about two bars: three times round, then the answer. */
const AAAB = [0, 0, 0, 1];
/** For a riff a beat over two bars, where a fourth part would run past eight. */
const AAB = [0, 0, 1];
/** For a one-bar riff: eight bars of it. */
const LONG = [0, 0, 0, 1, 0, 0, 0, 1];
/** For a riff of three or four bars. */
const AB = [0, 1];

type Ride = (id: string, lo: number, a: number, b: number) => Record<string, [Lane, Lane]>;

/** Points as shares of the part, 0 to 1, so a move fits a part of any length. */
const along =
  (points: [share: number, value: number][]): Lane =>
  (c) =>
    moves(Object.fromEntries(points.map(([x, v]) => [Math.round(x * (c.len - 1)), v])))(c);

/** Up to the middle of the part and back, further in part B. */
const swell: Ride = (id, lo, a, b) => ({
  [id]: [(c) => wave(lo, a, c.len)(c), (c) => wave(lo, b, c.len)(c)],
});
/** One long rise over the whole of part A, and on up through part B, falling back at its end. For a chain of A then B. */
const build: Ride = (id, lo, a, b) => ({
  [id]: [
    along([
      [0, lo],
      [1, a],
    ]),
    along([
      [0, a],
      [0.8, b],
      [1, lo],
    ]),
  ],
});

/** `text` played `n` times over. */
const times = (n: number, text: string): string => Array<string>(n).fill(text).join(' ');
/** Two beats of eighths on a root and its octave in turn. */
const pump = (low: string, high: string): string => times(2, `${low} . ${high} .`);
/** Two beats of sixteenths with the octave third in each four. */
const drive = (low: string, high: string): string => times(2, `${low} ${low} ${high} ${low}`);
/** Two beats of sixteenths where the octave comes third, sixth and eighth. */
const skip = (low: string, high: string): string =>
  `${low} ${low} ${high} ${low} ${low} ${high} ${low} ${high}`;

export const SONGS: RiffSong[] = [
  // ── The arpeggiator ──
  {
    sound: 'p1-one-clock-arp',
    name: 'One clock: the long way home',
    role: 'arp',
    genre: 'Italo disco',
    chords: ['D3+A3+F4*4~3.99 C3+G3+E4*4~3.99 B2+F3+D4*4~3.99 E3+G#3+B3*4~3.99'],
    lanes: build('mod.lfoAmt', 3, 6, 8),
    chain: AB,
    notes:
      'A minor, F, C and G, then D minor, C, B diminished and E. LFO AMOUNT opens each note further, bar by bar, while the clock stays put.',
  },
  {
    sound: 'p1-paper-lanterns',
    name: 'Paper lanterns: over the water',
    role: 'arp',
    genre: 'Minimalism',
    chords: ['F3+C4+E4+A4*4~3.99 D3+A3+C4+F4*4~3.99 G2+D3+B3+E4*4~3.99 B2+F#3+A3+D#4*4~3.99'],
    lanes: build('filter.cutoff', 4.4, 5.2, 6.2),
    chain: AB,
    notes:
      'Four wide chords, then four that lean further from home and stop on B. CUTOFF brings the lanterns nearer over all eight bars.',
  },
  {
    sound: 'p1-tearing-ladder',
    name: 'Tearing ladder: two rungs down',
    role: 'arp',
    genre: 'Electro',
    chords: ['A2+C3+E3+A3*3~2.99 C3+E3+G3*1~0.99 B2+D3+F#3+B3*3~2.99 D#3+F#3+A3*1~0.99'],
    lanes: swell('mod.envAmt', 5.5, 7.2, 8.6),
    chain: AAAB,
    notes:
      'E minor to C, then A minor to B. FIL ENV lengthens the rip in the middle of each pass, and most at the answer.',
  },
  {
    sound: 'p1-glass-staircase',
    name: 'Glass staircase: the upper landing',
    role: 'arp',
    genre: 'Ambient',
    chords: ['D4+F4+C5*3 -*1 E4+G4+B4*3 -*1 A3+C4+G4*3 -*1 G3+C4+F4*4~3.99'],
    lanes: build('filter.cutoff', 4.6, 5.4, 6.3),
    chain: AB,
    notes:
      'Three bells climb, climb again and are left to ring. Part B starts higher and comes down to rest on G. CUTOFF lets the light in slowly.',
  },
  {
    sound: 'p1-squeaking-climb',
    name: 'Squeaking climb: another floor',
    role: 'arp',
    genre: 'Acid house',
    chords: ['Bb2+F3+Bb3+F4*4~3.99 C3+G3+C4+G4*2~1.99 A2+E3+C#4+A4*2~1.99'],
    lanes: swell('filter.cutoff', 3.2, 4, 5),
    chain: AAAB,
    notes:
      'D, F and C, then B flat, C and A. CUTOFF lifts the squeal at the top of each climb and drops it again.',
  },
  // ── Sync ──
  {
    sound: 'sync-lead',
    name: 'Sync lead: the reply',
    role: 'lead_line',
    genre: 'New wave',
    b: 'F4:3 . . F4 | E4:2 . D4:2 . | E4:4 . . . | B3:2 . G#3:2 .',
    lanes: swell('fenv.decay', 5.4, 6.4, 7.3),
    chain: LONG,
    notes:
      'A bar in A minor three times, then a reply that ends on the G sharp and wants to go home. DECAY makes the tear longer on the held note.',
  },
  {
    sound: 'sync-twang-pluck',
    name: 'Twanging pluck: the far bank',
    role: 'lead_line',
    genre: 'Folk',
    chords: ['A4*0.5 B4*0.5 D5*1 B4*0.5 A4*0.5 G4*1 E4*0.5 G4*0.5 A4*3'],
    lanes: swell('mod.envAmt', 5.5, 7.2, 8.8),
    chain: AAAB,
    notes:
      'A tune that settles on D, then one that starts a fifth higher and stays there. FIL ENV makes the string twang harder in the middle.',
  },
  {
    sound: 'p1-rockit-scratch',
    name: 'Sync scratch: cut in',
    role: 'lead_line',
    genre: 'Electro',
    b: 'G4 G4 . . | B4 G4 . . | E4:2 . G4:2 . | . . G4 G4 | . . D5 B4 | A4:2 . G4:2 . | D4:2 . E4:2 . | . . E4 E4',
    lanes: swell('mod.envAmt', 4.6, 6.2, 8.2),
    chain: AAAB,
    notes:
      'The answer moves the pairs a beat over and up to D. FIL ENV pulls the scratch from a flick to a long scrape.',
  },
  {
    sound: 'sync-stab-block',
    name: 'Sync block: off the kerb',
    role: 'percussive',
    genre: 'Hip hop',
    b: 'A2 . . A2 | . . E3 . | C3 . . C2 | . A2 . E3',
    lanes: swell('mod.envAmt', 6.4, 8, 9.4),
    chain: LONG,
    notes: 'The same limp, a tone up and turned round at the end. FIL ENV knocks harder mid-bar.',
  },
  {
    sound: 'slow-vowel-pad',
    name: 'Slow vowels: an open mouth',
    role: 'ambient',
    genre: 'Film score',
    chords: ['D3*8 F3*4 E3*4'],
    lanes: build('oscA.freq', 0, 1.8, 3.6),
    chain: AB,
    notes:
      'Four notes in eight bars. SYNC holds the pitch, so turning Oscillator A’s FREQUENCY only changes the vowel.',
  },
  // ── Oscillator B on A's pitch ──
  {
    sound: 'polymod-glass-bells',
    name: 'Glass bells: across the lake',
    role: 'lead_line',
    genre: 'Ambient',
    chords: ['C5*2 E5*2 A4*1 B4*3 G4*2 F#4*2 G4*4'],
    chain: AB,
    notes:
      'A slow tune down to C, and one that turns through F sharp to G. No lane: AMOUNT OSC B would pull the bells out of tune.',
  },
  {
    sound: 'polymod-electric-piano',
    name: 'Poly-Mod piano: second verse',
    role: 'lead_line',
    genre: 'Soul',
    chords: ['A4*1 C5*1 B4*1.5 G4*0.5 E4*2 F4*1 D4*1'],
    lanes: swell('filter.env', 3.2, 4.4, 5.8),
    chain: AAAB,
    notes:
      'One hand in C, then a phrase that reaches up a third and falls back to D. ENVELOPE AMOUNT digs in on the long notes.',
  },
  {
    sound: 'bowed-glass-pad',
    name: 'Bowed glass: the second rim',
    role: 'held',
    genre: 'Ambient',
    chords: ['F5*4 E5*4 C5*4 B4*4'],
    chain: AB,
    notes: 'Four long notes going up and four coming down, ending on the B under home.',
  },
  {
    sound: 'fm-metal-clank',
    name: 'Metal clank: the night shift',
    role: 'percussive',
    genre: 'Industrial',
    b: 'C4 . . C3 | . . G3 . | C3 . C4 . | . G3 C4 C4',
    lanes: swell('mod.oscBAmt', 6.5, 8.6, 10),
    chain: LONG,
    notes:
      'A bar of clanks and one that stumbles into the next. AMOUNT OSC B goes from a tin to a girder.',
  },
  {
    sound: 'p1-africa-kalimba',
    name: 'Kalimba: before the rain',
    role: 'lead_line',
    genre: 'Pop rock',
    chords: ['A4*0.5 G#4*0.5 F#4*0.5 E4*0.5 F#4*1 A4*0.5 B4*0.5 C#5*0.5 B4*0.5 G#4*3'],
    chain: AAAB,
    notes:
      'Part B walks down from A, climbs to C sharp and hangs on the G sharp, so the last note wants the first.',
  },
  {
    sound: 'p1-music-non-stop',
    name: 'Clanks: the machine answers',
    role: 'percussive',
    genre: 'Electro',
    b: 'C4 . . G4 | . . C4 . | C5 . C4 . | . G4 . C5',
    chain: LONG,
    notes: 'Three hits and a gap, then a fuller bar with the high clank on the beat.',
  },
  // ── Oscillator B on the filter ──
  {
    sound: 'growl-funk-lead',
    name: 'Growling funk: louder than you',
    role: 'lead_line',
    genre: 'Funk',
    b: 'C5:2 . Eb5 D5:3 | . . C5 . | Bb4:3 . . . | A4 . F4:2 .',
    lanes: swell('mod.oscBAmt', 3, 5, 7.4),
    chain: LONG,
    notes:
      'A bar of G minor talk, then a higher one that ends on F. AMOUNT OSC B brings the growl up on the long notes and lets it go.',
  },
  {
    sound: 'tenor-sax-lead',
    name: 'Tenor line: last orders',
    role: 'lead_line',
    genre: 'Jazz',
    b: `G4:4^ . . . F4:2^ . Eb4:2^ . C4:6^ . . . . . Eb4:2^ . F4:3^ . . Eb4:3^ . . C4:2^ . Bb3:11 ${times(11, '.')}`,
    lanes: swell('filter.res', 3.6, 4.6, 5.6),
    chain: AAB,
    notes:
      'A phrase that rises and rests on C, twice, then one that starts at the top and slides down to B flat. RESONANCE leans into the middle of each. The growl is on the mod wheel, which the song leaves to you.',
  },
  {
    sound: 'p1-rattling-lute',
    name: 'Rattling lute: the well at noon',
    role: 'lead_line',
    genre: 'Desert blues',
    b: 'D4:2 . E4:2 . | G4:3 . . E4 | D4:4 . . . | C4:2 . D4:2 . | E4:2 . D4:2 . | C4:3 . . A3 | G3:4 . . . | G3:2 . B3:2 .',
    lanes: swell('mod.oscBAmt', 4, 6.5, 8.2),
    chain: AAAB,
    notes:
      'A phrase round A, three times, then one that starts a fourth up and comes down to G. AMOUNT OSC B loosens the rattle in the middle of each.',
  },
  // ── Pulse width ──
  {
    sound: 'pwm-strings',
    name: 'Moving strings: the other half',
    role: 'held',
    genre: '1970s string machines',
    chords: ['C5*2 B4*1 A4*1 G4*2.5 F#4*0.5 E4*1'],
    lanes: swell('mod.lfoAmt', 4, 6, 7.5),
    chain: AAAB,
    notes:
      'A line climbing from E to B, and one coming home from C. LFO AMOUNT widens the shimmer on the long notes.',
  },
  {
    sound: 'key-tracked-pwm-strings',
    name: 'Tracked strings: evening bus',
    role: 'held',
    genre: '1970s string machines',
    chords: ['F3*2 A3*2 D4*3 C4*1 B3*4'],
    chain: AB,
    notes: 'Three bars in A minor and three that go by way of F and D to B.',
  },
  {
    sound: 'p1-brokendate-pad',
    name: 'Drifting pad: wrong number',
    role: 'ambient',
    genre: 'Synthwave',
    chords: ['D4*4 C4*4 A3*4 B3*4'],
    chain: AB,
    notes: 'Four steps down from A to E, then four that start higher and wait on B.',
  },
  {
    sound: 'repeat-breathing-pad',
    name: 'Breathing pad: slow water',
    role: 'ambient',
    genre: 'Ambient',
    chords: ['F3*8 G3*4 E3*4'],
    chain: AB,
    notes:
      'Four held keys in eight bars. The breaths come from REPEAT, so the song leaves the LFO alone.',
  },
  {
    sound: 'p1-crimewave-chip',
    name: 'Chip run: bonus level',
    role: 'arp',
    genre: 'Chiptune',
    b: 'A4 C5 E5 A5 E5 C5 A4 E4 | C5 E5 G5 C6 G5 E5 C5 G4 | D5 F#5 A5 D6 A5 F#5 D5 A4 | B4 D#5 F#5 B5 F#5 D#5 B4 F#4',
    lanes: swell('oscA.pw', 1.6, 2.6, 4),
    chain: AAAB,
    notes:
      'Four chords played as fast single notes, then A minor, C, D and B major to turn it round. PULSE WIDTH fills the tone out mid-phrase.',
  },
  // ── A second LFO, and REPEAT ──
  {
    sound: 'radiophonic-drone',
    name: 'Two-speed drone: the signal moves',
    role: 'ambient',
    genre: 'Early electronic music',
    chords: ['F2*8 G2*8'],
    lanes: build('filter.res', 4.8, 6.4, 7.8),
    chain: AB,
    notes:
      'A and E, then F and G, four bars of each pair. RESONANCE sharpens the slow sweep until it nearly whistles.',
  },
  {
    sound: 'oscb-octave-seq',
    name: 'One-finger octaves: the bridge',
    role: 'bass_line',
    genre: 'Hi-NRG',
    chords: ['F2*2 F2*2 G2*2 E2*2'],
    chain: AAAB,
    notes:
      'Four held keys, then four more: the two clocks inside the patch make all the notes. No lane, because either clock would throw the octaves out.',
  },
  {
    sound: 'repeat-pulse',
    name: 'One-key pulse: the lift',
    role: 'bass_line',
    genre: 'Italo disco',
    chords: ['F2*2 F2*1 A2*1 C3*2 B2*1 G#2*1'],
    lanes: swell('fenv.decay', 3.4, 4.6, 5.8),
    chain: AAAB,
    notes:
      'Held keys over a stream of sixteenths, then a climb through F and C that ends on G sharp. The filter’s DECAY opens the pulses up.',
  },
  // ── Resonance moved by a cable ──
  {
    sound: 'liquid-reso-bass',
    name: 'Liquid bass: round the bend',
    role: 'bass_line',
    genre: 'Acid jazz',
    b: 'Ab1 . . Ab1 | Ab2 . Eb2:2 . | Bb1:2 . . F2 | G2:2 . B2 .',
    lanes: swell('filter.res', 0.8, 2, 3.4),
    chain: LONG,
    notes:
      'C minor, then A flat and B flat with a B natural to push it back. The cable is already moving the resonance; the RESONANCE knob makes it wetter mid-bar.',
  },
  {
    sound: 'squelch-funk-stabs',
    name: 'Squelching stabs: the fourth',
    role: 'percussive',
    genre: 'Funk',
    b: 'C4 . . C4 | C5:2 . . G4 | . . C4 . | D4:2 . F4 .',
    lanes: swell('filter.cutoff', 3.2, 3.9, 4.8),
    chain: LONG,
    notes:
      'The same stabs a fourth up, walking back through D and F. CUTOFF opens and shuts once a bar.',
  },
  // ── Basses ──
  {
    sound: 'pulse-bass',
    name: 'Pulse bass: under the lights',
    role: 'bass_line',
    genre: 'Synth-pop',
    b: 'Ab2 . Ab2 . | Ab3 . Ab2 . | Bb2 . Bb2 . | D3 . F3 .',
    lanes: swell('fenv.decay', 3.8, 4.6, 5.8),
    chain: LONG,
    notes:
      'Eighths in C minor, then A flat and B flat. DECAY loosens the notes in the middle of the bar.',
  },
  {
    sound: 'feedback-drive-bass',
    name: 'Driven bass: the wrong end of town',
    role: 'bass_line',
    genre: 'Industrial rock',
    b: 'C2 C2 . C2 | E2 . C2 . | D2 D2 . C3 | D2 . B1:2 .',
    lanes: swell('filter.cutoff', 4.6, 5.4, 6.4),
    chain: LONG,
    notes: 'A riff on E, then C and D and a B to fall back from. CUTOFF grinds open in the middle.',
  },
  {
    sound: 'triangle-sub-bass',
    name: 'Sub bass: two streets away',
    role: 'bass_line',
    genre: 'Dub',
    b: 'Db2:6 . . . . . Db2:2 . | C2:4 . . . E2:2 . G2:2 .',
    chain: LONG,
    notes: 'F minor kept low, then D flat and C. No lane: a sub that moves is not a sub.',
  },
  {
    sound: 'p1-fade-to-grey-bass',
    name: 'Cool octaves: last train',
    role: 'bass_line',
    genre: 'New romantic',
    b: `${pump('D2', 'D3')} ${pump('F1', 'F2')} ${pump('E1', 'E2')} E1 . G#1 . B1 . E2 .`,
    lanes: swell('filter.cutoff', 3.4, 4.2, 5.2),
    chain: AAAB,
    notes:
      'Octaves under A minor, F, C and G, then D, F and two of E, the last one broken open. CUTOFF breathes once a pass.',
  },
  {
    sound: 'p1-word-up-bass',
    name: 'Rubber funk bass: the turn',
    role: 'bass_line',
    genre: 'Funk',
    b: 'A1 . . A1 | C2 . D2 . | A2 . G2 . | . D2 C2 . | A1 . B1 . | . B1 D2 . | E2 . F#2 .',
    lanes: swell('fenv.decay', 3.8, 4.8, 6),
    chain: AAAB,
    notes:
      'Seven beats in E, three times, then the same length on A and B. DECAY makes the notes chewier halfway through.',
  },
  {
    sound: 'p1-egypt-bass',
    name: 'Boom bass: the desert road',
    role: 'bass_line',
    genre: 'Electro',
    b: 'C2 . . C2 | . . C2 . | . . B1 . | C2 . D2 . | A1 . . A1 | . . A1 . | . . G1 . | A1 . B1 .',
    chain: AAAB,
    notes: 'E minor with a lot of room in it, then C and A, stepping up to B.',
  },
  {
    sound: 'p1-super-freak-bass',
    name: 'Strutting bass: other side of the room',
    role: 'bass_line',
    genre: 'Funk',
    b: 'D2 . D2 D2 | . . D2 F2 | . D2 C2 . | D2 . . . | E2 . E2 E2 | . . E2 G2 | . E2 D2 . | C2 . B1 .',
    lanes: swell('filter.env', 3, 4.2, 5.6),
    chain: AAAB,
    notes:
      'A strut in A, then its own line on D and E. ENVELOPE AMOUNT barks louder in the middle.',
  },
  {
    sound: 'p1-let-the-music-play',
    name: 'Freestyle bass: one more floor',
    role: 'bass_line',
    genre: 'Freestyle',
    b: 'C2:2 . . C2 | . . C2 . | Eb2:2 . . F2 | . . D2 . | Ab1:2 . . Ab1 | . . Ab1 . | A1:2 . . A1 | . . F#1 .',
    lanes: swell('filter.res', 2.8, 4.4, 6.2),
    chain: AAAB,
    notes:
      'G minor, E flat and F, then C minor, A flat and a chromatic step to F sharp. RESONANCE makes the notes speak in the middle.',
  },
  {
    sound: 'p1-turbo-killer-bass',
    name: 'Night-drive bass: the tunnel',
    role: 'bass_line',
    genre: 'Darksynth',
    b: [drive('A1', 'A2'), drive('G1', 'G2'), drive('F#1', 'F#2'), drive('B1', 'B2')].join(' '),
    lanes: swell('filter.cutoff', 3.4, 4.4, 5.8),
    chain: AAAB,
    notes:
      'Sixteenths on E, C and D, then A, G, F sharp and B. CUTOFF goes into the tunnel and out.',
  },
  {
    sound: 'p1-seventeen-bass',
    name: 'Flat square bass: the refrain',
    role: 'bass_line',
    genre: 'Electroclash',
    b: 'Bb1:3 . . . | Bb1:2 . Bb1:2 . | C2:3 . . . | Db2:3 . . . | Eb2:3 . . . | Eb2:2 . Db2:2 . | C2:3 . . . | G1:3 . . .',
    chain: AAAB,
    notes:
      'A deadpan line in F minor, then B flat up to E flat and down to G. Nothing moves but the notes.',
  },
  {
    sound: 'p1-outstanding-bass',
    name: 'Sliding soul bass: Sunday',
    role: 'bass_line',
    genre: 'Soul',
    b: 'Ab1:4^ . . . | Ab2:2^ . Gb2:2^ . | Eb2:4^ . . . | C2:2^ . Db2:2^ . | B1:4^ . . . | B2:2^ . Bb2:2^ . | F2:4^ . . . | D2:4 . . .',
    chain: AAAB,
    notes:
      'Every note runs into the next, so all of them slide. Part B goes to A flat and B, and one clean D brings it home.',
  },
  // ── Leads ──
  {
    sound: 'whistle-filter-lead',
    name: 'Whistle: the empty street',
    role: 'lead_line',
    genre: 'Film score',
    chords: ['F5*1.5 E5*0.5 C5*2 D5*1 B4*1 A4*2'],
    chain: AAAB,
    notes:
      'A tune in A minor and a second line down from F. No lane on CUTOFF: here it is the tuning.',
  },
  {
    sound: 'synthwave-saw-lead',
    name: 'Wide saw lead: the coast road',
    role: 'lead_line',
    genre: 'Synthwave',
    chords: ['F5*1 E5*0.5 C5*1.5 D5*0.5 E5*0.5 B4*2 C5*1 D5*0.5 B4*0.5'],
    lanes: swell('filter.cutoff', 5, 5.8, 6.8),
    chain: AAAB,
    notes:
      'Two bars that fall from E, then two that reach F and hang on B. CUTOFF opens as the road does.',
  },
  {
    sound: 'prophet-brass-lead',
    name: 'Brass lead: the horn break',
    role: 'lead_line',
    genre: 'Funk',
    chords: ['Ab4*0.75 Ab4*0.25 G4*0.5 F4*1 Eb4*0.5 F4*1 G4*0.75 G4*0.25 Bb4*0.5 C5*1 D5*0.5 B4*1'],
    lanes: swell('filter.env', 4.6, 5.6, 6.8),
    chain: AAAB,
    notes:
      'A break in C minor, then the same rhythm down from A flat and up to a B natural. ENVELOPE AMOUNT makes the horn blare.',
  },
  {
    sound: 'waking-vibrato-lead',
    name: 'Waking lead: first light',
    role: 'lead_line',
    genre: 'Ambient',
    chords: [heldThrough('C5*1 D5*1 E5*4 D5*1 B4*1 C5*2 A4*6')],
    lanes: build('mod.lfoAmt', 0.7, 1.1, 1.6),
    chain: AB,
    notes:
      'Two long phrases, the second higher. The envelope wakes the vibrato in each note; LFO AMOUNT wakes it across the whole eight bars.',
  },
  {
    sound: 'pitch-dip-squiggle-lead',
    name: 'Squiggle: showing off',
    role: 'lead_line',
    genre: 'G-funk',
    b: 'Ab4:2 . C5 Eb5:3 | . . F5 Eb5 | C5:2 . D5:3 . | . . B4 G4',
    lanes: swell('mod.envAmt', 2, 3, 4),
    chain: LONG,
    notes:
      'A lick in C minor, then one from A flat that ends on two notes of G. FIL ENV makes the squiggle wider on the way.',
  },
  {
    sound: 'p1-vienna-solo',
    name: 'Cold solo: the second balcony',
    role: 'lead_line',
    genre: 'New romantic',
    b: `Ab4:4^ . . . Bb4:2^ . C5:2^ . D5:8^ ${times(7, '.')} Eb5:4^ . . . F5:4^ . . . G5:8^ ${times(7, '.')} F5:4^ . . . D5:4^ . . . B4:15 ${times(15, '.')}`,
    lanes: build('mod.lfoAmt', 0.5, 1.2, 1.9),
    chain: AB,
    notes:
      'Three and a half bars in C minor, then the same length climbing from A flat to G and stopping on B. LFO AMOUNT deepens the vibrato as a string player would, late.',
  },
  {
    sound: 'p1-inspector-norse',
    name: 'Bubbling lead: up the hill',
    role: 'lead_line',
    genre: 'Space disco',
    b: 'F4:2 . A4:2 . | C5:2 . D5:3 . | . . C5:2 . | A4:2 . F4:2 . | G4:2 . B4:3 . | . . D5:2 . | E5:2 . D5:2 . | B4:3 . . .',
    lanes: swell('filter.res', 2.6, 4, 5.6),
    chain: AAAB,
    notes:
      'A cheerful line in C, then F and G. RESONANCE makes it bubble in the middle of each pass.',
  },
  {
    sound: 'p1-video-killed-lead',
    name: 'Bright pop lead: middle eight',
    role: 'lead_line',
    genre: 'New wave',
    b: 'C#5:2 . E5:2 . | G#5:2 . F#5:2 . | E5:3 . . . | D#5:2 . E5:2 . | A4:2 . B4:2 . | C#5:2 . E5:2 . | D#5:7 . . . | . . . .',
    lanes: swell('mod.lfoAmt', 0.6, 1.1, 1.7),
    chain: AAAB,
    notes:
      'E major, then a turn to C sharp minor that stops on D sharp. LFO AMOUNT adds a little more wobble.',
  },
  {
    sound: 'p1-kids-in-america',
    name: 'Pumping eighths: the pre-chorus',
    role: 'lead_line',
    genre: 'New wave',
    b: `${times(4, 'F4 .')} ${times(2, 'E4 .')} ${times(2, 'C4 .')} ${times(4, 'D4 .')} ${times(2, 'E4 .')} F#4 . G#4 .`,
    lanes: swell('filter.cutoff', 4.2, 5, 6),
    chain: AAAB,
    notes:
      'Eighths that fall to A and climb back, then eighths that only climb. CUTOFF pushes the end of each bar.',
  },
  // ── Sequences ──
  {
    sound: 'p1-ninos-del-parque',
    name: 'Body-music sequence: the gate opens',
    role: 'bass_line',
    genre: 'EBM',
    b: `${times(2, 'A2 A2 C3 A2 E3 A2 D3 A2')} G2 G2 B2 G2 D3 G2 C3 G2 F#2 F#2 A2 F#2 C3 F#2 B2 D#3`,
    lanes: swell('filter.res', 3.8, 5.4, 7.2),
    chain: AAAB,
    notes:
      'Two bars on E, over and over, then A, G and F sharp. RESONANCE finds a second tune in the accents.',
  },
  {
    sound: 'p1-i-feel-space',
    name: 'Space-disco sequence: orbit',
    role: 'bass_line',
    genre: 'Space disco',
    b: `${times(2, 'B1 B2 F#2 B2 A2 B2 F#2 D2')} ${times(2, 'C#2 C#3 G#2 C#3 B2 C#3 G#2 F2')}`,
    lanes: swell('filter.cutoff', 3.9, 4.9, 6.2),
    chain: AAAB,
    notes: 'F sharp minor and D, then B minor and C sharp. CUTOFF makes one slow orbit a pass.',
  },
  {
    sound: 'p1-i-ran-arp',
    name: 'Fifths in motion: the skyline',
    role: 'arp',
    genre: 'New wave',
    b: `${times(4, 'E3 B3 E4 B3')} ${times(2, 'D3 A3 D4 A3')} ${times(2, 'F#3 C#4 F#4 C#4')}`,
    lanes: swell('filter.res', 2.4, 3.8, 5.4),
    chain: AAAB,
    notes:
      'B, G and A in fifths and octaves, then E, D and F sharp. RESONANCE brings the top notes out.',
  },
  {
    sound: 'p1-moskow-diskow',
    name: 'Train sequence: over the border',
    role: 'bass_line',
    genre: 'Electro-disco',
    b: [skip('Bb1', 'Bb2'), skip('Bb1', 'Bb2'), skip('C2', 'C3'), skip('A1', 'A2')].join(' '),
    lanes: swell('filter.cutoff', 2.9, 3.8, 5),
    chain: AAAB,
    notes: 'D, G and A on the rails, then B flat, C and A. CUTOFF is the train coming past.',
  },
  {
    sound: 'p1-do-ya-wanna-funk',
    name: 'Hi-NRG sequence: hands up',
    role: 'bass_line',
    genre: 'Hi-NRG',
    b: `${times(2, 'F1 F2 F1 F2 F1 F2 Eb2 F2')} G1 G2 G1 G2 G1 G2 F2 G2 G1 G2 A1 A2 B1 B2 D2 B1`,
    lanes: swell('filter.cutoff', 3.6, 4.6, 5.8),
    chain: AAAB,
    notes:
      'Octaves on C, A flat and B flat, then F and a G that climbs back. CUTOFF opens on every pass.',
  },
  {
    sound: 'p1-your-love-seq',
    name: 'House sequence: four in the morning',
    role: 'arp',
    genre: 'Chicago house',
    b: `${times(2, 'F#2 F#3 C#3 B2 F#3 C#3 B2 A2')} ${times(2, 'G#2 G#3 D#3 C#3 G#3 D#3 C#3 B2')}`,
    lanes: swell('filter.cutoff', 4, 5, 6.2),
    chain: AAAB,
    notes:
      'The same shape on C sharp and A, then F sharp and G sharp. CUTOFF rises and sinks once a pass.',
  },
  // ── Pads and strings ──
  {
    sound: 'smooth-layer-line',
    name: 'Smooth line: the second window',
    role: 'held',
    genre: 'Ambient',
    chords: ['F3*2 A3*2 C4*3 D4*1 E4*2 D4*2 B3*4'],
    lanes: build('filter.cutoff', 4.7, 5.4, 6.2),
    chain: AB,
    notes: 'A slow line in A minor, then one from F that rests on B. CUTOFF opens over eight bars.',
  },
  {
    sound: 'p1-14-31-pad',
    name: 'Dark pad: under the floor',
    role: 'ambient',
    genre: 'Ambient techno',
    chords: ['G3*8 A2*8'],
    lanes: build('lfo.rate', 1.6, 2.4, 3.6),
    chain: AB,
    notes:
      'D and B flat, then G and A. LFO FREQUENCY quickens the drift until it is nearly a pulse.',
  },
  {
    sound: 'p1-xtal-pad',
    name: 'Hazy pad: through frosted glass',
    role: 'ambient',
    genre: 'Ambient techno',
    chords: ['A3*4 G3*4 F#3*4 D3*4'],
    lanes: build('filter.cutoff', 3.5, 4.3, 5.2),
    chain: AB,
    notes: 'E, C, D and B, then A down to D. CUTOFF clears the glass a little and mists it again.',
  },
  {
    sound: 'p1-loves-theme-strings',
    name: 'Disco strings: the second theme',
    role: 'lead_line',
    genre: 'Disco',
    chords: ['A4*1.5 B4*0.5 C5*1 D5*1 F5*2 E5*1 C5*1 D5*1.5 C5*0.5 B4*1 A4*1 G4*4'],
    chain: AB,
    notes: 'Four bars that fall from C to E, and four that climb to F before they settle on G.',
  },
  {
    sound: 'p1-cello-sustain',
    name: 'Cello line: the long corridor',
    role: 'held',
    genre: 'Chamber music',
    chords: ['Bb2*4 A2*4 G2*4 A2*4'],
    lanes: build('mod.lfoAmt', 0.4, 1, 1.6),
    chain: AB,
    notes:
      'Eight bow strokes in D minor. LFO AMOUNT is the left hand: almost still at first, then singing.',
  },
  // ── Keys and plucks ──
  {
    sound: 'p1-1901-pluck',
    name: 'Bouncing pluck: spring',
    role: 'lead_line',
    genre: 'Indie pop',
    b: 'Bb3 . Bb3 . | F4 . Bb3 . | D4 . Bb3 . | C4 . Bb3 . | C4 . C4 . | G4 . C4 . | E4 . C4 . | Bb4 . C4 .',
    lanes: swell('filter.cutoff', 4.4, 5.2, 6.3),
    chain: AAAB,
    notes: 'A tune jumping off F and D, then off B flat and C. CUTOFF brightens the jumps.',
  },
  {
    sound: 'p1-cant-go-for-that',
    name: 'Dry keys: the answer is still no',
    role: 'lead_line',
    genre: 'Blue-eyed soul',
    b: 'Bb3 . . Bb3 | Db4 . Eb4 . | . . F4 Eb4 | Db4 . Bb3 . | C4 . . C4 | Eb4 . F4 . | . . Eb4 . | C4:3 . . .',
    lanes: swell('filter.cutoff', 4.1, 4.7, 5.5),
    chain: AAAB,
    notes: 'A dry line in F minor, then B flat and C. CUTOFF barely moves, and you notice.',
  },
  // ── Wind and brass ──
  {
    sound: 'open-trumpet-lead',
    name: 'Trumpet line: from the balcony',
    role: 'lead_line',
    genre: 'Jazz',
    b: `Eb5:4^ . . . D5:2^ . C5:2^ . Bb4:6^ . . . . . G4:2^ . Ab4:4^ . . . Bb4:4^ . . . C5:11 ${times(11, '.')}`,
    lanes: swell('mod.lfoAmt', 0.6, 1.6, 2.4),
    chain: AAB,
    notes:
      'A call that climbs to C, twice, then one that starts above it and comes back. LFO AMOUNT adds the shake to the long notes.',
  },
  {
    sound: 'hollow-clarinet',
    name: 'Clarinet line: the back room',
    role: 'lead_line',
    genre: 'Klezmer',
    b: `C5:4^ . . . Bb4:2^ . A4:2^ . G4:6^ . . . . . E4:2^ . F4:3^ . . G4:3^ . . A4:2^ . D4:11 ${times(11, '.')}`,
    chain: AAB,
    notes: 'A phrase in D minor twice, then one that falls from C and drops a fifth to rest.',
  },
  {
    sound: 'bassoon-reed-solo',
    name: 'Reed solo: the old joke',
    role: 'lead_line',
    genre: 'Chamber music',
    b: `G3:6^ . . . . . E3:2^ . F3:4^ . . . D3:4^ . . . E3:3^ . . C3:3^ . . B2:2^ . C3:11 ${times(11, '.')}`,
    lanes: swell('filter.cutoff', 4.2, 4.8, 5.4),
    chain: AAB,
    notes:
      'A phrase that goes up for a look, twice, then one that walks back down to C. CUTOFF opens the reed on the high notes.',
  },
  {
    sound: 'breathy-flute',
    name: 'Flute line: high pasture',
    role: 'lead_line',
    genre: 'Pastoral folk',
    b: `A5:4^ . . . G5:4^ . . . E5:6^ . . . . . F5:2^ . D5:4^ . . . B4:4^ . . . C5:11 ${times(11, '.')}`,
    lanes: swell('mod.lfoAmt', 0.6, 1.6, 2.4),
    chain: AAB,
    notes:
      'Up to G and back to D, twice, then down from A to C. LFO AMOUNT brings the flutter in and out.',
  },
  {
    sound: 'p1-songbird-sax',
    name: 'Smooth sax: the late show',
    role: 'lead_line',
    genre: 'Smooth jazz',
    b: `F#5:4^ . . . G5:2^ . F#5:2^ . D5:8^ ${times(7, '.')} B4:2^ . C#5:2^ . E5:4^ . . . F#5:4^ . . . E5:2^ . C#5:2^ . A4:11 ${times(11, '.')}`,
    chain: AB,
    notes:
      'A tune in D that rests at home, and a second that slides from note to note and rests on A.',
  },
  {
    sound: 'p1-down-under-flute',
    name: 'Bright flute: down the track',
    role: 'lead_line',
    genre: 'Pop rock',
    b: 'G5:3 . . . | F#5:2 . E5:2 . | D5:2 . E5:2 . | F#5:3 . . . | E5:2 . D5:2 . | C#5:2 . D5:2 . | B4:7 . . . | . . . .',
    lanes: swell('filter.env', 1.6, 2.4, 3.4),
    chain: AAAB,
    notes: 'B minor going up, then coming down from G. ENVELOPE AMOUNT makes the tongue sharper.',
  },
  {
    sound: 'p1-rosanna-brass',
    name: 'Soft brass: the key change that never comes',
    role: 'lead_line',
    genre: 'Pop rock',
    chords: ['C5*1.5 B4*0.5 A4*1 G4*1 F#4*2 G4*1 A4*1 B4*3 D4*1'],
    chain: AB,
    notes: 'Three bars in G that end on B, then three from C that climb back to it.',
  },
  {
    sound: 'p1-get-down-brass',
    name: 'Brass hits: the offbeats',
    role: 'percussive',
    genre: 'Funk',
    b: '. . Bb4 Bb4 | . . C5:2 . | . D5 . . | . D5 C5:2 . | . . Eb5 D5:3 | . . . . | . . . C5 | Bb4:2 . F4:2 .',
    lanes: swell('filter.env', 3.4, 4.4, 5.6),
    chain: AAAB,
    notes:
      'Hits in G minor that keep off the beat, then a higher set with a longer note in it. ENVELOPE AMOUNT turns them up.',
  },
  // ── Drums ──
  {
    sound: 'electro-tom',
    name: 'Electric toms: round the kit',
    role: 'percussive',
    genre: 'Synth-pop',
    b: 'G4 . G4 . | E4 E4 . C4 | G3 . . G3 | C3:2 . D3 G3',
    lanes: swell('mod.envAmt', 5, 6.4, 7.8),
    chain: LONG,
    notes:
      'A roll down the toms, then a sparser one that starts higher. FIL ENV makes them fall further.',
  },
  {
    sound: 'p1-miami-boom',
    name: 'Long boom: the car park',
    role: 'percussive',
    genre: 'Miami bass',
    b: 'C1:4 . . . | . . C1:2 . | . . Eb1:3 . | . . F1:2 .',
    chain: LONG,
    notes:
      'The boom on the one and off it, then a bar that walks up to F. Play it on something with a woofer.',
  },
];
