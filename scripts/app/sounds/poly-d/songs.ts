/**
 * The Poly D's songs (`f-library-blueprint` t-507): part A is each sound's own riff, part B answers it, and the lanes are
 * knobs its lesson says to turn, or the mod wheel. After an edit: `npx tsx scripts/app/sounds/write-songs.ts poly-d`.
 */
import { moves, wave, type Lane } from '@/scripts/app/sounds/lane-kit';
import { heldThrough, type RiffSong } from '@/scripts/app/sounds/riff-songs';

/** For a riff of two bars, or of one and a half: three times round, then the answer. */
const AAAB = [0, 0, 0, 1];
/** For a one-bar riff: eight bars of it. */
const LONG = [0, 0, 0, 1, 0, 0, 0, 1];
/** For a four-bar riff. */
const AB = [0, 1];

type Ride = (id: string, lo: number, a: number, b: number) => Record<string, [Lane, Lane]>;

/** One hand on one knob, the same move in both parts and further in part B: `shape(lo, hi)` for each. */
const hand =
  (shape: (lo: number, hi: number) => Lane): Ride =>
  (id, lo, a, b) => ({ [id]: [shape(lo, a), shape(lo, b)] });
/** Points as shares of the part, 0 to 1, so a move fits a part of any length. */
const along =
  (points: [share: number, value: number][]): Lane =>
  (c) =>
    moves(Object.fromEntries(points.map(([x, v]) => [Math.round(x * (c.len - 1)), v])))(c);

/** Up to the middle of the part and back. */
const swell = hand((lo, hi) => (c) => wave(lo, hi, c.len)(c));
/** Up and back twice: once for each chord of two. */
const twice = hand((lo, hi) => (c) => wave(lo, hi, c.len / 2)(c));
/** Still until the last third, then up to its end. */
const late = hand((lo, hi) =>
  along([
    [0, lo],
    [0.62, lo],
    [0.9, hi],
    [1, lo],
  ])
);
/** Open at the start, shut by the middle, open again. */
const dip = hand((lo, hi) => (c) => wave(lo, hi, c.len, c.len / 2)(c));
/** One long rise over the whole of part A, and on up through part B, falling back at its end. */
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

export const SONGS: RiffSong[] = [
  // ── Chords ──
  {
    sound: 'pd-poly-brass',
    name: 'Four-note brass: the lift',
    role: 'chord_stabs',
    genre: 'Synth-pop',
    rhythm: 'F4+A4+C5+E5*1.5 E4+G4+B4+D5*0.5 D4+G4+B4+F5*2',
    lanes: swell('fenv.attack', 0.6, 1.8, 2.6),
    chain: LONG,
    notes:
      'C, D minor and E minor, then F and a G that wants to go home. ATTACK turns the middle stabs into swells.',
  },
  {
    sound: 'pd-organ-keys',
    name: 'Combo organ: the bridge',
    role: 'chord_stabs',
    genre: 'Garage rock',
    rhythm: 'A3+C4+F4*1 B3+D4+G4*0.5 A3+C4+F4*0.5 G3+C4+E4*2',
    chain: LONG,
    notes: 'C, F and G round and round, then the same rhythm from F down to C. No lane.',
  },
  {
    sound: 'pd-poly-pluck',
    name: 'Plucked chords: up to F',
    role: 'chord_stabs',
    genre: 'Synth-pop',
    rhythm: 'C4+F4+A4*1.5 D4+G4+B4*1 C4+E4+A4*1.5',
    lanes: late('fenv.decay', 2.6, 3.4, 4.2),
    chain: LONG,
    notes:
      'C, D minor and G for three bars, then F, G and A minor. DECAY lets only the last chord of each bar ring.',
  },
  {
    sound: 'pd-glass-keys',
    name: 'Glass keys: a darker pane',
    role: 'chord_changes',
    genre: 'Synth-pop',
    rhythm: 'A3+C4+G4*1 B3+D4+A4*1 C4+E4+B4*2',
    lanes: swell('filter.emphasis', 5, 6.4, 7.2),
    chain: LONG,
    notes:
      'Three bars in C, then A minor climbing step by step back to it. EMPHASIS makes the glass ring harder in the middle of each bar.',
  },
  {
    sound: 'pd-hanging-chords',
    name: 'Hanging chords: over F and G',
    role: 'chord_changes',
    genre: 'Ambient',
    chords: [
      'F2*4 G2*4',
      'A3+C4+E4*4~0.5 B3+D4+F4*4~0.5',
      '-*2 G4*1~0.9 E4*1~0.9 -*2 A4*1~0.9 B4*1~0.9',
    ],
    chain: AAAB,
    notes:
      'C and D minor, then F and G. The chords are only touched, and hang on until a tune note clears them. No lane.',
  },
  {
    sound: 'pd-dist-chords',
    name: 'Distorted chords: down to F',
    role: 'chord_stabs',
    genre: 'Industrial',
    rhythm: 'F2+C3+F3*1.5 G2+D3+G3*1 E2+B2+E3*1.5',
    lanes: swell('fx.dist', 4, 5.5, 7),
    chain: LONG,
    notes: 'A, C and G, then F, G and E. DIST digs in through the middle of each bar.',
  },
  {
    sound: 'pd-feedback-chords',
    name: 'Feedback chord grit: the drop',
    role: 'chord_changes',
    genre: 'Industrial rock',
    rhythm: 'A#2+F3+A#3*1.5 C3+G3+C4*0.5 G2+D3+G3*2 A2+E3+A3*1.5 C3+G3+C4*0.5 A2+E3+A3*2',
    lanes: twice('mix.ext', 3, 4.4, 5.4),
    chain: AAAB,
    notes:
      'Fifths on D, C and F, then B flat, G and A. EXTERNAL INPUT feeds more of the synth back into itself, once a bar.',
  },
  {
    sound: 'pd-dancing-own-chords',
    name: 'Pulsing heartbreak chords: the chorus',
    role: 'chord_stabs',
    genre: 'Electropop',
    rhythm: 'D3+F#3+A3+D4*2 B2+D3+F#3+C#4*1 E3+G#3+B3+D4*1',
    lanes: late('filter.contour', 2.5, 3.4, 4.4),
    chain: LONG,
    notes:
      'F sharp minor to E, then D, B minor and E without the pulse stopping. AMOUNT OF CONTOUR gives the last beat of each bar more bite.',
  },
  {
    sound: 'pd-bedroom-chords',
    name: 'Wobbly bedroom chords: the other side',
    role: 'chord_changes',
    genre: 'Lo-fi indie',
    rhythm: 'G2+B2+D3+F#3*4 F#2+A2+C#3+E3*4 B2+D3+F#3+A3*1.5 E3+G#3+B3+D4*2.5 A2+C#3+E3+G#3*4',
    lanes: build('filter.cutoff', -0.8, -0.2, 0.5),
    chain: AB,
    notes:
      'Four sevenths walk down from D to A, then start again lower, from G. CUTOFF opens the window a crack at a time.',
  },
  {
    sound: 'pd-melancholy-hill-chords',
    name: 'Bright hilltop chords: the view',
    role: 'chord_changes',
    genre: 'Indie pop',
    rhythm: 'D#3+F#3+A#3+D#4*4 B2+F#3+B3+D#4*2 C#3+F3+G#3+C#4*2',
    chain: AAAB,
    notes: 'F sharp and G sharp minor, then D sharp minor, B and C sharp. No lane.',
  },
  {
    sound: 'pd-sleepyhead-chords',
    name: 'Chirpy pop chords: the turn',
    role: 'chord_stabs',
    genre: 'Electropop',
    rhythm: 'A3+C#4+E4+A4*1.5 B3+D#4+F#4+B4*1 G#3+B3+E4+G#4*0.5 F#3+A3+C#4+F#4*1',
    lanes: late('filter.emphasis', 3, 4.6, 5.6),
    chain: LONG,
    notes: 'E, then A, B and F sharp minor. EMPHASIS chirps on the last chord of each bar.',
  },
  {
    sound: 'pd-zouk-stabs',
    name: 'Bright zouk stabs: the call',
    role: 'chord_stabs',
    genre: 'Zouk',
    rhythm: 'A3+C4+F4+A4*2 G3+C4+E4+G4*1 G3+B3+D4+F4*1',
    chain: LONG,
    notes: 'C, D minor and G, then F, C and G on the same offbeats. No lane.',
  },
  {
    sound: 'pd-dub-techno-chord',
    name: 'Dub techno chord: one step down',
    role: 'chord_stabs',
    genre: 'Dub techno',
    rhythm: 'D#3+F#3+A#3*4',
    lanes: swell('filter.cutoff', -2.2, -1, -0.2),
    chain: LONG,
    notes:
      'F minor for three bars and E flat minor for one. CUTOFF does the rest, opening and shutting once a bar.',
  },
  {
    sound: 'pd-montara-vibes',
    name: 'Soft vibraphone: the second eight',
    role: 'chord_changes',
    genre: 'Latin jazz',
    chords: ['A3+C4+E4+G4*2~1.4 A4*0.5 G4*0.5 E4*1 G3+B3+D4+F4*2~1.4 G4*0.5 F4*0.5 D4*1'],
    chain: AAAB,
    notes:
      'E minor and D minor sevenths, then A minor and G, each answered by a short run. No lane.',
  },
  {
    sound: 'pd-street-life-keys',
    name: 'Jazz-funk electric piano: the lift',
    role: 'chord_changes',
    genre: 'Jazz-funk',
    rhythm: 'A2+E3+G3+B3*2.5 B2+F#3+A3+D4*1.5 C3+G3+B3+E4*1.5 B2+F#3+A3+D#4*2.5',
    chain: AAAB,
    notes: 'E minor walking down, then A minor climbing to a B seventh that leads back. No lane.',
  },
  {
    sound: 'pd-qawwali-harmonium',
    name: 'Qawwali harmonium: the reply',
    role: 'chord_changes',
    genre: 'Qawwali',
    rhythm: 'F3+G#3+C4*2 G#3+C4+D#4*1 F3+G#3+C4*1 A#3+D4+F4*2 C4+D#4+G4*2',
    chain: AAAB,
    notes:
      'C minor and its neighbours, then F minor climbing home by step. No lane: the hands swell it.',
  },
  {
    sound: 'pd-gospel-organ',
    name: 'Gospel organ: the amen',
    role: 'chord_changes',
    genre: 'Gospel',
    chords: [
      'E2*1 F2*1 F#2*1 F#2*1 G2*1 D2*1 G2*2',
      'G3+C4+E4*1.5 A3+C4+F4*0.5 A3+C4+D#4*2 B3+D4+G4*1.5 A3+C4+F#4*0.5 B3+D4+F4*2',
    ],
    lanes: swell('filter.cutoff', 0.5, 1, 1.8),
    chain: AAAB,
    notes:
      'The bass climbs through F sharp to G, as a preacher would want. CUTOFF opens on the shout.',
  },
  {
    sound: 'pd-machine-gun-clav',
    name: 'Clav-like funk keys: the four chord',
    role: 'chord_stabs',
    genre: 'Funk',
    rhythm:
      'F3+C4*0.5 G#3*0.25 F3+C4*0.5 A#3*0.25 F3+C4*0.5 C4*0.5 D#4*0.25 C4*0.5 A#3*0.25 G#3*0.5',
    lanes: late('filter.emphasis', 4, 5.4, 6.4),
    chain: LONG,
    notes: 'C minor, then the same chop on F. EMPHASIS quacks at the end of each bar.',
  },
  {
    sound: 'pd-nuvole-keys',
    name: 'Pedalled piano chords: the clouds move',
    role: 'arp',
    genre: 'Contemporary classical',
    chords: ['G2*4 E2*4', '-*0.5 G3*0.5 B3*0.5 D4*2.5 -*0.5 G3*0.5 B3*0.5 E4*2.5'],
    lanes: swell('aenv.decay', 5, 6, 6.6),
    chain: AAAB,
    notes:
      'A minor and F, then G and E minor, every note left to ring. DECAY is the pedal, held a little longer in part B.',
  },

  {
    sound: 'pd-watering-flower-keys',
    name: 'Watering-can keys: other flowers',
    role: 'arp',
    genre: 'Ambient',
    chords: ['A4*0.5 C5*0.5 E5*0.5 C5*0.5 B4*0.5 D5*0.5 G5*0.5 D5*0.5~0.4'],
    lanes: swell('aenv.decay', 3.8, 4.8, 5.6),
    chain: LONG,
    notes:
      'Drops of C and D minor, then of A minor and G. DECAY lets them pool in the middle of each bar.',
  },

  // ── Pads and strings ──
  {
    sound: 'pd-chorus-pad',
    name: 'Chorus pad: a step towards home',
    role: 'chord_changes',
    genre: 'Synth-pop',
    chords: [
      'D3*4 E3*4',
      '-*0.5 A3*3.5 -*0.5 B3*3.5',
      '-*1 F4*3 -*1 G#4*3',
      '-*1.5 C5*1 A4*1.5 -*1.5 D5*1 B4*1.5',
    ],
    lanes: twice('filter.cutoff', -1, -0.2, 0.6),
    chain: AAAB,
    notes:
      'A minor and F, then D minor and an E that leads back. CUTOFF opens and shuts once for each chord.',
  },
  {
    sound: 'pd-string-pad',
    name: 'Slow string chords: the long way back',
    role: 'chord_changes',
    genre: 'Disco',
    chords: ['C3*2 B2*2 A2*2 D3*2', 'C4+E4+G4*4 C4+F#4+A4*4'],
    lanes: twice('filter.cutoff', 0.8, 1.4, 2),
    chain: AAAB,
    notes:
      'The bass walks down from G, then down again from C to A and D. CUTOFF brightens each bow stroke, one to a chord.',
  },
  {
    sound: 'pd-drone-chords',
    name: 'Chords over a drone: further away',
    role: 'ambient',
    genre: 'Drone',
    chords: ['A#3+D4*2 C4+F4*2 A3+E4*4', 'F4*1 G4*1 A4*1.5 G4*0.5 A4*2 G4*1 C4*1'],
    chain: AAAB,
    notes:
      'The low note never moves. Over it, B flat, F and A minor go further from it than before. No lane.',
  },
  {
    sound: 'pd-octave-voicing',
    name: 'Spread octave chords: falling',
    role: 'chord_changes',
    genre: 'Film score',
    rhythm: 'F4+A4+C5+E5*1.5 E4+G4+B4+D5*2.5 D4+F4+A4+C5*1.5 E4+G#4+B4+D5*2.5',
    chain: AAAB,
    notes:
      'Sevenths climb from C, then fall from F to an E seventh. Close under the hand, wide in the room. No lane.',
  },
  {
    sound: 'pd-airy-hp-chords',
    name: 'Airy high-pass chords: thinner air',
    role: 'ambient',
    genre: 'Ambient',
    chords: [
      'C4*4 A3*4',
      '-*0.5 E4*3.5 -*0.5 E4*3.5',
      '-*1 A4*3 -*1 G4*3',
      '-*1.5 B4*2.5 -*1.5 C5*1.5 B4*1',
    ],
    lanes: twice('filter.cutoff', -0.5, 0.5, 1.3),
    chain: AAAB,
    notes:
      'E minor and D minor, then A minor twice. The filter is a high-pass, so opening CUTOFF takes body away from each chord and leaves air.',
  },
  {
    sound: 'pd-silver-cloud-pad',
    name: 'Shimmering motorik chords: the bend in the road',
    role: 'chord_changes',
    genre: 'Krautrock',
    chords: [
      'B3+D4*4 E3+G#3+B3*4 A3+C#4*4 E3+G#3+B3*4',
      'F#4*1 A4*1 B4*1 A4*1 G#4*1.5 F#4*0.5 E4*2 E4*1 A4*1 C#5*1 E5*1 D5*1 B4*1 G#4*2',
    ],
    lanes: build('filter.cutoff', 0.8, 1.4, 2),
    chain: AB,
    notes:
      'A major all the way: a tune over four chords, then another over B minor, E and home. CUTOFF opens slowly down the whole length of the road.',
  },
  {
    sound: 'pd-chillwave-pad',
    name: 'Hazy afternoon pad: evening',
    role: 'chord_changes',
    genre: 'Chillwave',
    chords: [
      'G2*1.5 G2*0.5 D2*2 C2*1.5 C2*0.5 G2*2 F2*1.5 F2*0.5 C2*2 A1*1.5 A1*0.5 E2*2',
      'A#3+D4+F4*4 G3+C4+E4*4 A3+C4+E4*4 G3+C#4+E4*4',
    ],
    lanes: twice('filter.cutoff', -1.2, -0.6, 0.2),
    chain: AB,
    notes:
      'D minor falling by step, then G minor, C, F and an A that turns back to D minor. CUTOFF lets the sun in twice in each part.',
  },
  {
    sound: 'pd-lights-music-pad',
    name: 'Bright dance-floor pad: hands up',
    role: 'chord_changes',
    genre: 'Synth-pop',
    chords: ['A2+C#3+E3*8 B2+D#3+F#3*8', 'C#4*3 E4*1 G#4*2 F#4*2 F#4*3 G#4*1 B4*2 A4*2'],
    chain: AB,
    notes: 'E and C sharp minor, then A and B with the tune climbing over them. No lane.',
  },
  {
    sound: 'pd-chill-out-pad',
    name: 'Ambient house drift: past the pylons',
    role: 'ambient',
    genre: 'Ambient house',
    chords: ['F2+C3*8 G2+D3*8', '-*2 A3*3 G3*1 A3*2 -*2 B3*2 A3*1 G3*1 D4*2'],
    chain: AB,
    notes: 'C and A minor, then F and G with a slow tune that never hurries. No lane.',
  },
  {
    sound: 'pd-photosynthesis-pad',
    name: 'Psybient glow pad: deeper green',
    role: 'ambient',
    genre: 'Psychedelic ambient',
    chords: ['F2+C3+F3*8 E2+B2+E3*8', '-*1 A3*2 G3*1 A3*1 C4*3 -*1 G3*2 F#3*1 G3*1 B3*3'],
    lanes: build('filter.emphasis', 2.5, 4, 5),
    chain: AB,
    notes: 'A minor and G, then F and E minor. EMPHASIS brings the vowel up over the whole song.',
  },
  {
    sound: 'pd-passion-pad',
    name: 'Desert passion pad: night',
    role: 'ambient',
    genre: 'Ambient',
    chords: ['A#1+F2+A#2*8 A1+E2+A2*8', 'F3*3 G3*1 F3*2 D3*2 E3*3 F3*1 E3*4'],
    lanes: twice('filter.cutoff', -1.3, -0.6, 0.1),
    chain: AB,
    notes: 'Bare fifths on D and C, then on B flat and A. CUTOFF opens with each gust.',
  },
  {
    sound: 'pd-static-king-pad',
    name: 'Slow requiem pad: the grave',
    role: 'ambient',
    genre: 'Neoclassical ambient',
    chords: ['C#2+G#2+F3*8 C2+G2+E3*8', '-*2 G#3*3 A#3*1 G#3*2 -*2 G3*3 F3*1 G3*2'],
    chain: AB,
    notes: 'F minor and E flat, then D flat and a C major that asks for F minor again. No lane.',
  },
  {
    sound: 'pd-novus-pad',
    name: 'Cathedral choir pad: the west window',
    role: 'chord_changes',
    genre: 'New age',
    chords: ['D3+A3+D4+F4*8~6 E3+B3+E4+G#4*8~7.2'],
    chain: AB,
    notes: 'E minor and F, then D minor and E major, with a breath between chords. No lane.',
  },
  {
    sound: 'pd-planetary-pad',
    name: 'Planetary unfolding pad: the far side',
    role: 'ambient',
    genre: 'Ambient',
    chords: ['A#2+F3+D4*8~6 C3+G3+E4*8~7.2'],
    chain: AB,
    notes: 'D minor and F over the drone, then B flat and C, which lean against it. No lane.',
  },
  {
    sound: 'pd-philly-strings',
    name: 'Silky Philly strings: the second verse',
    role: 'chord_changes',
    genre: 'Philly soul',
    chords: [
      'D3+F3+A3*4 G3+B3+D4*4 C3+E3+G3*4 E3+G#3+B3*4',
      'F4*2 E4*1 D4*1 F4*3 G4*1 E4*2 G4*1 C5*1 B4*2 D5*2',
    ],
    chain: AB,
    notes: 'A minor down to E, then round by fifths: D minor, G, C and E. No lane.',
  },
  {
    sound: 'pd-loves-theme-strings',
    name: 'Sweeping disco strings: up again',
    role: 'chord_changes',
    genre: 'Disco',
    chords: ['A3+C4+E4*4 G3+B3+D4*4', 'E5*1 D5*0.5 E5*0.5 G5*2 D5*1 B4*0.5 D5*0.5 G5*2'],
    chain: AAAB,
    notes: 'C and D minor, then A minor and G, the tune reaching higher each time. No lane.',
  },
  {
    sound: 'pd-out-of-africa-strings',
    name: 'Wide plains strings: the river',
    role: 'chord_changes',
    genre: 'Film score',
    chords: [
      'F#2+C#3+F#3*4 G#2+D#3+G#3*4 F2+C3+F3*4 A#2+F3+A#3*4',
      'A#3*2 C#4*1 F4*1 D#4*3 C4*1 C4*2 G#3*1 C4*1 C#4*4',
    ],
    lanes: swell('filter.cutoff', -0.3, 0.3, 0.9),
    chain: AB,
    notes:
      'D flat falling to A flat, then G flat, A flat, F minor and B flat minor under a longer tune. CUTOFF opens with the view.',
  },
  {
    sound: 'pd-enta-omri-strings',
    name: 'Gliding Arabic strings: the return',
    role: 'lead_line',
    genre: 'Arabic classical',
    chords: [heldThrough('A#4*1 A4*1 G4*1.5 F#4*0.5 G4*1 F#4*1 D#4*1 D4*1')],
    chain: AAAB,
    notes: 'The hijaz scale on D: up to A, then over the top and down to where it began. No lane.',
  },
  {
    sound: 'pd-cajun-fiddle',
    name: 'Cajun fiddle: the turn',
    role: 'lead_line',
    genre: 'Cajun',
    chords: [
      heldThrough(
        'E5*0.5 F#5*0.5 E5*0.5 C#5*0.5 D5*0.5 B4*0.5 G#4*1 A4*0.5 B4*0.5 C#5*0.5 E5*0.5 C#5*0.5 B4*0.5 A4*1'
      ),
    ],
    chain: AAAB,
    notes: 'A two-step in A: the first strain three times, then the turn. No lane.',
  },
  {
    sound: 'pd-world-of-echo-cello',
    name: 'Lonely cello: the lower strings',
    role: 'lead_line',
    genre: 'Minimalism',
    chords: [heldThrough('G#2*2 C3*1 D#3*1 D3*3 G2*1')],
    chain: AAAB,
    notes: 'C minor climbing to G, then down to A flat and G on the bottom string. No lane.',
  },

  // ── Arpeggios ──
  {
    sound: 'pd-arp-chords',
    name: 'Arpeggio chords: up to C',
    role: 'arp',
    genre: 'Synth-pop',
    rhythm: 'C4+E4+G4*4 G3+B3+D4*4',
    chain: AAAB,
    notes: 'Hold A minor and F, then C and G. The arpeggiator does the running. No lane.',
  },
  {
    sound: 'pd-arp-bass',
    name: 'Latched arpeggio bass: the change',
    role: 'arp',
    genre: 'Italo disco',
    rhythm: 'G#1+D#2*4 G1+D2*4',
    lanes: swell('fenv.decay', 2.1, 2.9, 3.6),
    chain: AAAB,
    notes: 'C and B flat, then A flat and G, two fingers at a time. DECAY loosens the pluck.',
  },
  {
    sound: 'pd-rotating-arp',
    name: 'Rotating arpeggio: two new chords',
    role: 'arp',
    genre: 'Electronic',
    rhythm: 'G#3+C4+D#4*4 G3+B3+D4*4',
    chain: AAAB,
    notes:
      'C minor and B flat, then A flat and G. Three notes on four oscillators, so no bar repeats the last. No lane.',
  },
  {
    sound: 'pd-sparkle-arp',
    name: 'Chorus sparkle arp: evening light',
    role: 'arp',
    genre: 'Ambient',
    rhythm: 'F3+A3+C4*4 G3+B3+D4*4',
    chain: AAAB,
    notes: 'C and A minor, then F and G. No lane: the chorus moves enough.',
  },
  {
    sound: 'pd-supernature-arp',
    name: 'Menacing disco arpeggio: the creature wakes',
    role: 'arp',
    genre: 'Space disco',
    rhythm: 'C2+G2+C3*8 B1+F#2+B2*8',
    lanes: build('filter.emphasis', 4, 5.6, 7),
    chain: AB,
    notes: 'Fifths on E and D, then on C and B. EMPHASIS bites harder all the way through.',
  },
  {
    sound: 'pd-heart-of-glass-seq',
    name: 'Glassy disco sequence: the middle eight',
    role: 'arp',
    genre: 'Disco',
    rhythm: 'A2+C#3+E3+A3*8 B2+D#3+F#3+B3*8',
    lanes: build('filter.emphasis', 3.5, 5, 6.2),
    chain: AB,
    notes:
      'E and F sharp minor, then A and B. EMPHASIS rises the whole way, until the glass rings.',
  },
  {
    sound: 'pd-number-one-arp',
    name: 'Heavenly climbing arpeggio: higher still',
    role: 'arp',
    genre: 'Synth-pop',
    rhythm: 'D4+F#4+A4*8 E4+G#4+B4*8',
    chain: AB,
    notes: 'A and B minor, then D and E. No lane: it only wants to climb.',
  },
  {
    sound: 'pd-sunset-arp',
    name: 'Falling sunset arpeggio: last light',
    role: 'arp',
    genre: 'Indie',
    rhythm: 'F3+A3+C4+E4*8 G3+B3+D4+F4*8',
    lanes: build('aenv.decay', 4, 5, 5.8),
    chain: AB,
    notes:
      'C and A minor sevenths, then F and G. DECAY grows from the first note to nearly the last, so the notes run together as the sun goes.',
  },
  {
    sound: 'pd-chip-meditation-arp',
    name: 'Chip meditation arpeggio: breathe out',
    role: 'arp',
    genre: 'Electronic',
    rhythm: 'C4+E4+G4+B4*8 B3+D4+G4+A4*8',
    lanes: build('aenv.decay', 4, 5, 5.8),
    chain: AB,
    notes:
      'E minor and D minor sevenths, then C and G. DECAY blurs the ripples a little more with every bar.',
  },
  {
    sound: 'pd-dirty-talk-seq',
    name: 'Italo bass sequence: the build',
    role: 'arp',
    genre: 'Italo disco',
    rhythm: 'G#1+D#2+F#2*8 G1+D2+F2*8',
    lanes: build('filter.emphasis', 3, 4.6, 6),
    chain: AB,
    notes:
      'Sevenths on C and B flat, then on A flat and G. EMPHASIS is one long build, let go in the last bar.',
  },
  {
    sound: 'pd-sky-was-pink-arp',
    name: 'Pink sky arpeggio: one cloud',
    role: 'arp',
    genre: 'Progressive house',
    rhythm: 'F#3+A3+C#4+E4*16',
    chain: AB,
    notes:
      'Four bars of A major seventh and four of F sharp minor. The filter contour is the whole journey. No lane.',
  },
  {
    sound: 'pd-chromium-echoes-seq',
    name: 'Cosmic echo arpeggio: the reply',
    role: 'arp',
    genre: 'Ambient',
    rhythm: 'B3+D4+F#4+A4*16',
    lanes: build('aenv.decay', 4.8, 6, 6.8),
    chain: AB,
    notes:
      'D major seventh, then B minor seventh, sent out and heard back. DECAY is the distance, growing all the way.',
  },

  // ── Lines that change oscillator, and plucks ──
  {
    sound: 'pd-round-robin',
    name: 'Rotating oscillators: the same trick lower',
    role: 'arp',
    genre: 'Electronic',
    chords: ['G#2*0.5 G#2*0.5 C3*0.5 G#2*0.5 D#3*0.5 G#2*0.5 G2*0.5 A#2*0.5'],
    chain: LONG,
    notes:
      'C minor, then A flat. The notes are plain eighths: the colours come from whose turn it is. No lane.',
  },
  {
    sound: 'pd-kora-pluck',
    name: 'Kora pluck: the other hand',
    role: 'arp',
    genre: 'West African',
    b: 'D4 A4 F4 D5 | D4 A4 F4 C5 | E4 A#4 G4 C5 | E4 C5 G4 E4',
    chain: LONG,
    notes: 'F for three bars, then D minor and C with the same rolling fingers. No lane.',
  },
  {
    sound: 'pd-oud-pluck',
    name: 'Oud-like pluck: up the neck',
    role: 'lead_line',
    genre: 'Arabic classical',
    chords: ['A3*0.5 A#3*0.5 A3*0.5 G3*0.5 F#3*0.5 G3*0.5 F#3*0.5 D#3*0.5'],
    chain: LONG,
    notes: 'The hijaz scale on D, from the bottom and then from the top. No lane.',
  },
  {
    sound: 'pd-guzheng-pluck',
    name: 'Guzheng bend: the lower strings',
    role: 'lead_line',
    genre: 'Chinese classical',
    chords: [heldThrough('A4*1 G4*0.5 E4*0.5 G4*1 A4*0.5 C5*0.5 D5*0.5 C5*0.5 A4*1 G4*2')],
    chain: AAAB,
    notes: 'Five notes and no more, C D E G A: the phrase starts high, then low. No lane.',
  },
  {
    sound: 'pd-steel-guitar-pluck',
    name: 'Hawaiian steel slide: the tide',
    role: 'lead_line',
    genre: 'Hawaiian',
    chords: [heldThrough('C5*1 E5*1 G5*2 F#5*1 D5*1 G4*2')],
    lanes: twice('aenv.decay', 5.4, 6.4, 7),
    chain: AAAB,
    notes:
      'G, then C and D sevenths sliding back to G. DECAY holds the long notes up, one in each bar.',
  },
  {
    sound: 'pd-american-beauty-pluck',
    name: 'Tinkling marimba: the question',
    role: 'arp',
    genre: 'Film score',
    b: 'A4 . C5 A4 | . E5 C5 . | G4 . B4 G4 | . D5 B4 .',
    chain: LONG,
    notes: 'C and F, then A minor and G in the same skipping rhythm. No lane.',
  },
  {
    sound: 'pd-celtic-harp',
    name: 'Celtic harp: the second strain',
    role: 'lead_line',
    genre: 'Celtic folk',
    chords: ['G4*1 B4*1 D5*1 G5*1 F#5*1 D5*1 E5*1 A4*1'],
    lanes: swell('aenv.decay', 4.8, 5.8, 6.4),
    chain: AAAB,
    notes:
      'D major rising, then G, with an A at the end to turn it round. DECAY lets the strings mingle.',
  },
  {
    sound: 'pd-sitar-buzz',
    name: 'Sitar-like buzz: the descent',
    role: 'lead_line',
    genre: 'Hindustani classical',
    chords: [heldThrough('A4*0.5 A#4*0.5 A4*1 G4*0.5 F#4*0.5 G4*1 F#4*0.5 D#4*0.5 D#4*1 D4*2')],
    lanes: swell('filter.emphasis', 4, 5.8, 7),
    chain: AAAB,
    notes: 'Up from D and home, then from A down to D. EMPHASIS is the buzz, strongest halfway.',
  },
  {
    sound: 'pd-mandolin-tremolo',
    name: 'Mandolin tremolo: the balcony',
    role: 'lead_line',
    genre: 'Film score',
    rhythm: 'F5*1 E5*0.5 D5*0.5 C5*1',
    chain: AAAB,
    notes:
      'A slow waltz bar, every note picked eight to the beat, then the same shape a step higher. No lane.',
  },

  // ── Leads ──
  {
    sound: 'pd-dist-lead',
    name: 'Fuzz lead: the climb',
    role: 'lead_line',
    genre: 'Progressive rock',
    chords: [heldThrough('F4*1.5 G4*0.5 A4*1 C5*1.5 A4*0.5 G4*1 D4*2')],
    lanes: swell('filter.emphasis', 3.5, 5, 6.4),
    chain: AAAB,
    notes:
      'D minor pentatonic. The answer starts lower and ends on the note the riff begins with. EMPHASIS makes it sing.',
  },
  {
    sound: 'pd-uni-duo-lead',
    name: 'Unison duo lead: apart and together',
    role: 'lead_line',
    genre: 'Melodic rock',
    chords: ['C4+E4*1 D4+F4*1 E4+G4*1.5 G4*0.5 F4+A4*1 D4+B4*1'],
    chain: AAAB,
    notes:
      'Thirds, two saws to a note, then a single G that takes all four before the pair opens out again. No lane.',
  },
  {
    sound: 'pd-rave-stab',
    name: 'Unison rave stab: down a third',
    role: 'chord_stabs',
    genre: 'Rave',
    b: 'F3 . . F3 | . . A3 . | . . E3 . | G3 . . .',
    chain: LONG,
    notes: 'A, C and G, then F, E and G, all four oscillators on every hit. No lane.',
  },
  {
    sound: 'pd-reed-lead',
    name: 'Thin reed lead: the other bank',
    role: 'lead_line',
    genre: 'Electronic',
    chords: [heldThrough('E4*1 G4*0.5 A4*0.5 B4*1.5 A4*0.5 G4*2 F#4*1 D4*1')],
    lanes: dip('filter.cutoff', 0.1, 0.8, 1.4),
    chain: AAAB,
    notes:
      'G major, then its E minor side. CUTOFF is a high-pass here: thin at each end of the part, with some body in the middle.',
  },
  {
    sound: 'pd-french-disko-lead',
    name: 'Thin buzzing organ lead: the refrain',
    role: 'lead_line',
    genre: 'Indie pop',
    chords: [heldThrough('F4*0.5 A4*0.5 C5*0.5 A4*0.5 G4*1 B4*0.5 G4*0.5')],
    lanes: dip('filter.cutoff', -0.8, 0.1, 0.8),
    chain: LONG,
    notes:
      'A minor for three bars, then F and G. The high-pass CUTOFF thins both ends of the bar and lets the bottom in between.',
  },
  {
    sound: 'pd-funky-worm-lead',
    name: 'Squealing worm lead: back underground',
    role: 'lead_line',
    genre: 'Funk',
    chords: [heldThrough('C6*0.5 A#5*0.5 G5*1 F5*0.5 G5*0.5 A#5*1 G5*0.5 F5*0.5 D5*1 G5*2')],
    lanes: swell('filter.emphasis', 6, 7.2, 8),
    chain: AAAB,
    notes: 'G minor pentatonic, up and then back down its hole. EMPHASIS is the squeal.',
  },
  {
    sound: 'pd-summer-madness-lead',
    name: 'Sweet slow-burn lead: cooling off',
    role: 'lead_line',
    genre: 'Soul',
    chords: [heldThrough('D5*2 C5*1 A4*1 B4*3 G4*1')],
    chain: AAAB,
    notes: 'The phrase leans up to A three times, then lets go down to G. No lane.',
  },
  {
    sound: 'pd-expansions-lead',
    name: 'Spiritual space lead: the answer',
    role: 'lead_line',
    genre: 'Spiritual jazz',
    chords: [heldThrough('A#4*1.5 C5*0.5 D5*2 C5*1 A#4*1 G4*2')],
    chain: AAAB,
    notes: 'D minor pentatonic, then a reply from B flat down to G. No lane.',
  },
  {
    sound: 'pd-magic-fly-lead',
    name: 'Space disco lead: re-entry',
    role: 'lead_line',
    genre: 'Space disco',
    chords: [heldThrough('F4*1 A4*0.5 C5*0.5 D5*1.5 C5*0.5 B4*1 G4*1 E4*2')],
    chain: AAAB,
    notes: 'A minor, then F and G bringing it down to E. No lane.',
  },
  {
    sound: 'pd-wayward-lead',
    name: 'Arena prog lead: the second line',
    role: 'lead_line',
    genre: 'Progressive rock',
    chords: [heldThrough('A#4*0.5 C5*0.5 D5*0.5 E5*0.5 F5*1 E5*0.5 D5*0.5 C5*1 E5*1 D5*2')],
    lanes: swell('fx.dist', 3, 4.5, 6),
    chain: AAAB,
    notes:
      'A run up D minor, then the same run from B flat, landing on D. DIST pushes the long notes.',
  },
  {
    sound: 'pd-bulletproof-lead',
    name: 'Bright square hook: the chorus',
    role: 'lead_line',
    genre: 'Electropop',
    chords: ['F4*0.5 F4*0.5 A4*0.5 C5*0.5 B4*0.5 G4*0.5 E4*1'],
    lanes: swell('filter.cutoff', 0.4, 1.4, 2.2),
    chain: LONG,
    notes: 'A minor for three bars, then F and E minor. CUTOFF flashes open once a bar.',
  },
  {
    sound: 'pd-polish-girl-lead',
    name: 'Woozy chillwave lead: sunburn',
    role: 'lead_line',
    genre: 'Chillwave',
    chords: [heldThrough('A4*1 C#5*0.5 E5*0.5 F#5*1.5 E5*0.5 D#5*1 B4*1 C#5*2')],
    chain: AAAB,
    notes: 'C sharp minor pentatonic, then A and B underneath it in the ear. No lane.',
  },
  {
    sound: 'pd-over-and-over-riff',
    name: 'Buzzing dance-rock riff: and over',
    role: 'lead_line',
    genre: 'Dance-punk',
    chords: ['F3*0.5 F3*0.5 F3*0.5 A3*0.5 G3*0.5 G3*0.5 B3*0.5 G3*0.5'],
    lanes: late('fx.dist', 3.5, 5, 6.5),
    chain: LONG,
    notes: 'A for three bars, then F and G. DIST piles in at the end of each bar.',
  },
  {
    sound: 'pd-gaita-drone',
    name: 'Bagpipe and chanter: the second part',
    role: 'lead_line',
    genre: 'Galician folk',
    chords: [
      heldThrough(
        'E5*0.5 D5*0.5 E5*1 F5*0.5 E5*0.5 D5*0.5 C5*0.5 B4*0.5 C5*0.5 D5*0.5 B4*0.5 A4*2'
      ),
    ],
    chain: AAAB,
    notes:
      'The chanter goes up to E and F for the second part, and the drone never moves. No lane.',
  },
  {
    sound: 'pd-stratus-feedback-lead',
    name: 'Overdriven fusion lead: the break',
    role: 'lead_line',
    genre: 'Jazz fusion',
    chords: ['D5*0.25 B4*0.25 A4*0.25 G4*0.25 E4*1~0.9 G4*0.5~0.45 A4*0.5~0.45 E4*1~0.9'],
    lanes: swell('mix.ext', 2.5, 4, 5),
    chain: LONG,
    notes: 'E minor pentatonic up, then down. EXTERNAL INPUT feeds back hardest on the held note.',
  },
  {
    sound: 'pd-hari-meru-lead',
    name: 'Ethio-jazz lead: the long note',
    role: 'lead_line',
    genre: 'Ethio-jazz',
    chords: [heldThrough('D5*0.5 E5*0.5 F#5*1 E5*0.5 D5*0.5 C#5*1 A#4*0.5 C#5*0.5 A4*3')],
    lanes: swell('filter.emphasis', 2.8, 4.4, 5.6),
    chain: AAAB,
    notes:
      'A scale with a flat second and a bright third, first from A, then from D back to it. EMPHASIS puts the reed in it.',
  },
  {
    sound: 'pd-donence-lead',
    name: 'Anatolian psych lead: over the pass',
    role: 'lead_line',
    genre: 'Anatolian rock',
    chords: [heldThrough('E5*1 F5*0.5 E5*0.5 D5*1.5 C5*0.5 B4*1 C5*0.5 B4*0.5 G#4*1 A4*1')],
    chain: AAAB,
    notes:
      'A minor with a raised seventh: the answer comes down from E to the G sharp and home. No lane.',
  },
  {
    sound: 'pd-rai-lead',
    name: 'Raï keyboard lead: the reply',
    role: 'lead_line',
    genre: 'Raï',
    chords: [
      heldThrough(
        'C5*0.5 D5*0.25 C5*0.25 A#4*0.5 C5*0.5 D5*1 C5*0.25 A#4*0.25 A4*0.5 G4*0.5 A#4*0.5 A4*3'
      ),
    ],
    chain: AAAB,
    notes: 'The same trills a third higher, falling back to the same long A. No lane.',
  },
  {
    sound: 'pd-rhayader-lead',
    name: 'Flute-like prog lead: landing',
    role: 'lead_line',
    genre: 'Progressive rock',
    chords: [heldThrough('B4*0.5 C#5*0.5 D5*0.5 E5*0.5 F#5*1 E5*0.5 D5*0.5 C#5*0.5 A4*0.5 D5*3')],
    chain: AAAB,
    notes: 'D major skipping up to A and stopping on E, then the last run lands on D. No lane.',
  },
  {
    sound: 'pd-morning-sunrise-lead',
    name: 'Soulful lead: the sun is up',
    role: 'lead_line',
    genre: 'Jazz-funk',
    chords: [heldThrough('G#4*1 C5*0.5 D#5*0.5 F5*1.5 D#5*0.5 D5*1 A#4*0.5 C5*0.5 G4*2')],
    lanes: swell('filter.emphasis', 2.8, 4.4, 5.4),
    chain: AAAB,
    notes:
      'C minor, then A flat and B flat coming to rest on G. EMPHASIS bends the long notes into vowels.',
  },
  {
    sound: 'pd-lucifer-lead',
    name: 'Pulsing prog-pop lead: the change',
    role: 'lead_line',
    genre: 'Progressive pop',
    chords: ['C4*0.5 C4*0.5 E4*0.5 C4*0.5 D4*0.5 D4*0.5 F#4*0.5 D4*0.5'],
    lanes: swell('filter.emphasis', 2.5, 4.2, 5.6),
    chain: LONG,
    notes:
      'E minor for three bars, then C and D without the pulse letting up. EMPHASIS winds it up.',
  },
  {
    sound: 'pd-musette-accordion',
    name: 'Musette accordion: under the bridges',
    role: 'lead_line',
    genre: 'Musette',
    chords: [heldThrough('D5*1 F5*0.5 E5*0.5 D5*1 A4*1 G#4*1 B4*0.5 D5*0.5 C5*2')],
    chain: AAAB,
    notes: 'A minor, then D minor and an E seventh that comes to rest on C. No lane.',
  },

  // ── Wind ──
  {
    sound: 'pd-tin-whistle',
    name: 'Tin whistle: the second part of the jig',
    role: 'lead_line',
    genre: 'Irish traditional',
    rhythm: 'G5*0.25 E5*0.25 C5*0.5 A5*0.5 G5*0.5 E5*0.25 G5*0.25 E5*0.5 D5*1',
    chain: LONG,
    notes:
      'A jig in C, the second part a third higher, ending on D so it has to go round again. No lane.',
  },
  {
    sound: 'pd-ney-flute',
    name: 'Breathy ney: the higher breath',
    role: 'lead_line',
    genre: 'Turkish classical',
    chords: [heldThrough('A4*3 A#4*1 A4*2 G4*2 A4*1 F#4*1 D#4*2 D4*4')],
    lanes: twice('mix.noise', 2.5, 3.4, 4.2),
    chain: AB,
    notes:
      'The hijaz scale from D, then from A and slowly down again. NOISE is the breath, one to a phrase.',
  },
  {
    sound: 'pd-morning-mood-flute',
    name: 'Morning flute: across the valley',
    role: 'lead_line',
    genre: 'Orchestral',
    chords: [
      heldThrough(
        'A5*0.5 G5*0.5 E5*0.5 D5*0.5 E5*0.5 G5*0.5 A5*0.5 G5*0.5 E5*0.5 D5*0.5 C5*0.5 D5*0.5 C5*2'
      ),
    ],
    chain: AAAB,
    notes: 'Five notes of C major, first from G and then from A, coming to rest on C. No lane.',
  },
  {
    sound: 'pd-ocarina',
    name: 'Clay ocarina: the way home',
    role: 'lead_line',
    genre: 'Folk',
    chords: [heldThrough('A4*1 C5*0.5 D5*0.5 E5*1.5 D5*0.5 C5*1 A4*1 C5*2')],
    lanes: swell('mix.noise', 1.5, 2.4, 3),
    chain: AAAB,
    notes: 'The tune stops on D three times and gets home to C on the fourth. NOISE is the breath.',
  },
  {
    sound: 'pd-bansuri',
    name: 'Bansuri: the upper half',
    role: 'lead_line',
    genre: 'Hindustani classical',
    chords: [heldThrough('A4*2 B4*1 C5*1 B4*3 A4*0.5 G#4*0.5 F4*1 E4*3')],
    lanes: twice('mix.noise', 2, 3, 3.8),
    chain: AB,
    notes:
      'A morning scale on E, up to A and back, then the upper half and slowly home. NOISE is the breath, one to a phrase.',
  },

  // ── Brass ──
  {
    sound: 'pd-mariachi-trumpets',
    name: 'Mariachi trumpets: the answer',
    role: 'lead_line',
    genre: 'Mariachi',
    chords: ['A4+C5*0.5 A4+C5*0.5 B4+D5*1 A4+C5*0.5 G4+B4*0.5 F#4+A4*1'],
    chain: LONG,
    notes:
      'Thirds in G, two oscillators to a trumpet, then a step higher and down to D seventh. No lane.',
  },
  {
    sound: 'pd-funk-horn-section',
    name: 'Funk horn section: the hit',
    role: 'chord_stabs',
    genre: 'Funk',
    rhythm: 'D#4+G4+C5*1 D4+F4+A#4*0.5 C4+D#4+G#4*1.5 C4+F4+A4*1',
    lanes: late('filter.contour', 4.2, 5.2, 6.4),
    chain: LONG,
    notes:
      'B flat and its neighbours, then C minor, A flat and F. AMOUNT OF CONTOUR is how hard they blow: hardest on the last hit.',
  },
  {
    sound: 'pd-rock-horn-riff',
    name: 'Rock horn riff: from D',
    role: 'lead_line',
    genre: 'Jazz-rock',
    chords: ['D3+D4*0.5 E3+E4*0.5 F3+F4*0.5 G3+G4*1.5~0.9 E3+E4*0.5 G3+G4*0.5'],
    lanes: swell('fx.dist', 2, 3.4, 4.6),
    chain: LONG,
    notes: 'Down from A, then up from D, in octaves. DIST puts the edge on the held note.',
  },
  {
    sound: 'pd-banda-tuba',
    name: 'Banda tuba: the walk',
    role: 'bass_line',
    genre: 'Banda',
    chords: ['A#1*1 F2*1 A#1*1 D2*1 C2*1 G2*1 C2*0.5 D2*0.5 E2*1'],
    chain: AAAB,
    notes: 'F and C, then B flat and C with a walk back up to F. No lane.',
  },
  {
    sound: 'pd-valkyries-brass',
    name: 'Charging brass: the second call',
    role: 'lead_line',
    genre: 'Orchestral',
    chords: [
      'D3+D4*0.75~0.6 F#3+F#4*0.25~0.2 A3+A4*1~0.9 F#3+F#4*0.75~0.6 A3+A4*0.25~0.2 D4+D5*1~0.9',
    ],
    chain: LONG,
    notes: 'A call in B minor, and the same shape in D above it. No lane.',
  },
  {
    sound: 'pd-ska-horns',
    name: 'Ska horn skank: the tag',
    role: 'lead_line',
    genre: 'Ska',
    chords: ['F4+A4*0.5 E4+G4*0.5 D4+F4*1 B3+D4*0.5 D4+F4*0.5 C4+E4*1'],
    chain: LONG,
    notes: 'Thirds in C, then a run down through G to finish. No lane.',
  },

  // ── Basses ──
  {
    sound: 'pd-unison-bass',
    name: 'Four-saw unison bass: the drop',
    role: 'bass_line',
    genre: 'Rave',
    b: 'G#1 . G#1 G#2 | G#1 . D#2 . | A#1 . F2 A#2 | D2 . F2 .',
    lanes: late('filter.emphasis', 2.2, 3.6, 5),
    chain: LONG,
    notes:
      'C minor, then A flat and B flat in the same rhythm. EMPHASIS growls at the end of each bar.',
  },
  {
    sound: 'pd-acid-bass',
    name: 'Driven acid line: up a fourth',
    role: 'bass_line',
    genre: 'Acid house',
    b: 'F2 . F3 . | F2 G#2 C3 . | D#2 . F2 . | G2 . A#2 B2',
    lanes: swell('filter.cutoff', -2.4, -1.2, -0.2),
    chain: LONG,
    notes: 'C for three bars, then F and a climb back up. CUTOFF opens and shuts once a bar.',
  },
  {
    sound: 'pd-sub-bass',
    name: 'Clean sub bass: the hook',
    role: 'bass_line',
    genre: 'Hip-hop',
    chords: [heldThrough('D#2*1.5 D#2*0.5 D2*2 G#1*1.5 A#1*0.5 G1*2')],
    chain: AAAB,
    notes:
      'C, B flat and G, then from E flat down to the same low G. No lane: a sub should not wander.',
  },
  {
    sound: 'pd-feedback-growl',
    name: 'Feedback growl: the lower road',
    role: 'bass_line',
    genre: 'Funk rock',
    chords: [heldThrough('F1*1 F1*0.5 G1*0.5 E1*1.5 G#1*0.5')],
    lanes: swell('mix.ext', 3, 4.4, 5.6),
    chain: LONG,
    notes: 'A and G, then F and E. EXTERNAL INPUT feeds more back on the long note, and it growls.',
  },
  {
    sound: 'pd-osc4-wobble',
    name: 'Oscillator 4 wobble bass: push the wheel',
    role: 'bass_line',
    genre: 'Dubstep',
    chords: [heldThrough('G#1*2 G#1*1 C2*1 G1*4')],
    lanes: {
      '@wheel': [
        moves({ 0: 0, 6: 0.05, 14: 0.3, 16: 0.1, 24: 0.5, 31: 0 }),
        moves({ 0: 0.1, 12: 0.6, 16: 0.2, 26: 0.9, 31: 0.05 }),
      ],
    },
    chain: AAAB,
    notes:
      'C and B flat, then A flat and G. The mod wheel brings the wobble in on the long notes, deepest in part B.',
  },
  {
    sound: 'pd-sunshine-bass',
    name: 'Sunshine bass: under the trees',
    role: 'bass_line',
    genre: 'Jazz-funk',
    chords: [heldThrough('F1*1.5 C2*0.5 E2*1 D2*1 B1*1.5 F#2*0.5 E2*1 G#1*1')],
    chain: AAAB,
    notes: 'A minor, D and G, then F and a B half-diminished to E. No lane.',
  },
  {
    sound: 'pd-between-sheets-bass',
    name: 'Silk sheets bass: the bridge',
    role: 'bass_line',
    genre: 'Quiet storm',
    chords: [heldThrough('G1*1.5 G1*0.5 B1*1 D2*1 F#1*1.5 F#1*0.5 A#1*1 C#2*1')],
    chain: AAAB,
    notes: 'B minor and A, then G and an F sharp that leads home. No lane.',
  },
  {
    sound: 'pd-outstanding-bass',
    name: 'Bouncing bass: over the bar',
    role: 'bass_line',
    genre: 'Funk',
    b: 'G#1 . . G#1 | C2 . D#2 . | A#1 . . . | D2 . A#1 .',
    chain: LONG,
    notes: 'C minor, then A flat and B flat. No lane.',
  },
  {
    sound: 'pd-jealous-bass',
    name: 'Rubbery electro-funk bass: the turnaround',
    role: 'bass_line',
    genre: 'Electro-funk',
    b: 'C2 . . C2 | C3 . B2 . | A1 . . B1 | B2 . D2 .',
    lanes: late('filter.contour', 3.8, 4.8, 5.8),
    chain: LONG,
    notes:
      'E minor, then C, A and B with the same octave jump. AMOUNT OF CONTOUR snaps harder on the way back to the top.',
  },
  {
    sound: 'pd-deep-house-bass',
    name: 'Deep house organ bass: two steps down',
    role: 'bass_line',
    genre: 'Deep house',
    b: '. . C#2 . | . . C#2 . | . . D#2 . | . D#2 C2 .',
    chain: LONG,
    notes: 'F minor off the beat, then D flat and E flat, still never on the beat. No lane.',
  },
  {
    sound: 'pd-reese-bass',
    name: 'Churning Reese bass: lower',
    role: 'bass_line',
    genre: 'Jungle',
    chords: [heldThrough('F1*2 F1*1 G#1*1 E1*3 G1*1')],
    lanes: dip('filter.cutoff', -1.9, -0.8, 0.2),
    chain: AAAB,
    notes: 'A and G, then F and E. CUTOFF starts open, shuts down over the churn and opens again.',
  },
  {
    sound: 'pd-fantastic-voyage-bass',
    name: 'Barking funk bass: the flat side',
    role: 'bass_line',
    genre: 'Funk',
    b: 'A#1 . . A#1 | D2 . F2 . | C2 . E2 . | G2 . C2 .',
    chain: LONG,
    notes: 'D minor, then B flat and C. No lane.',
  },
  {
    sound: 'pd-drill-slide-bass',
    name: 'Sliding drill bass: the switch',
    role: 'bass_line',
    genre: 'UK drill',
    chords: ['D1*1.5~1.4 D1*0.5~0.4 A1*1~0.9 F#1*1~0.9 C#1*1.5~1.4 E1*0.5~0.4 C#2*2~1.9'],
    chain: AAAB,
    notes:
      'F sharp minor, then D and C sharp with a jump of an octave to slide back from. No lane.',
  },
  {
    sound: 'pd-ninos-parque-bass',
    name: 'Minimal synth bass: no way out',
    role: 'bass_line',
    genre: 'EBM',
    chords: ['G#1*0.5 G#1*0.5 G#2*0.5 G#1*0.5 A#1*0.5 A#1*0.5 G2*0.5 B1*0.5'],
    lanes: dip('filter.cutoff', -1.9, -0.8, 0.2),
    chain: LONG,
    notes:
      'C minor hammered for three bars, then A flat, B flat and B. CUTOFF opens each bar and slams shut in the middle.',
  },
  {
    sound: 'pd-hollywood-octave-bass',
    name: 'Neon octave bass: the bridge ahead',
    role: 'bass_line',
    genre: 'Synthwave',
    chords: ['D2*0.5 D3*0.5 D2*0.5 D3*0.5 E2*0.5 E3*0.5 E2*0.5 G#2*0.5'],
    lanes: late('fenv.decay', 2.2, 3, 3.8),
    chain: LONG,
    notes:
      'A minor, F and G in octaves, then D and E. DECAY opens up on the last beat, like a gear change.',
  },
  {
    sound: 'pd-haboglabotribin-bass',
    name: 'Jazz-funk bass: the reply',
    role: 'bass_line',
    genre: 'Jazz-funk',
    b: 'F2 . F3 D#3 | C3 . . F2 | G#2 . A#2 . | C3 . B2 .',
    lanes: late('filter.emphasis', 4.6, 6, 7),
    chain: LONG,
    notes:
      'C minor, then F with the same skip and a slip back through B. EMPHASIS squelches on the last beat.',
  },
  {
    sound: 'pd-agenda-bass',
    name: 'Synth-punk bass: the shout',
    role: 'bass_line',
    genre: 'Synth-punk',
    chords: ['C2*0.5 C2*0.5 C2*0.5 E2*0.5 D2*0.5 D2*0.5 F#2*0.5 D2*0.5'],
    lanes: dip('fx.dist', 4, 5.6, 7),
    chain: LONG,
    notes: 'E and A, then C and D. DIST starts filthy, eases off and piles back in every bar.',
  },
  {
    sound: 'pd-bass-pedals',
    name: 'Prog bass pedals: the left foot',
    role: 'bass_line',
    genre: 'Progressive rock',
    chords: [heldThrough('C1*4 B0*4')],
    lanes: swell('filter.cutoff', -1.8, -1, -0.3),
    chain: AAAB,
    notes:
      'E and D, then C and B, each held for a whole bar. CUTOFF lifts the note while the foot stays down.',
  },

  // ── The thirteen new ones ──
  {
    sound: 'pd-bells-on-the-wheel',
    name: 'Bells on the wheel: into the tower',
    role: 'lead_line',
    genre: 'Electronic',
    chords: ['C4*1 G4*0.5 E4*0.5 B4*1 F#4*0.5 D4*0.5'],
    lanes: {
      '@wheel': [
        along([
          [0, 0],
          [0.5, 0.05],
          [1, 0.18],
        ]),
        along([
          [0, 0.2],
          [0.7, 0.45],
          [1, 0],
        ]),
      ],
    },
    chain: LONG,
    notes:
      'E minor, then C and B minor. The mod wheel starts each bar on a soft pluck and turns it to metal by the end; part B goes right into the bell.',
  },
  {
    sound: 'pd-gravel-bass',
    name: 'Gravel bass: swallow and spit',
    role: 'bass_line',
    genre: 'Dubstep',
    chords: ['C2*1.5~1.4 C2*0.5~0.4 E2*1~0.9 C2*0.5~0.4 B1*0.5~0.4 D2*3~2.9 B1*1~0.9'],
    lanes: {
      '@wheel': [
        along([
          [0, 0],
          [0.5, 0.05],
          [0.8, 0.5],
          [1, 0],
        ]),
        along([
          [0, 0.1],
          [0.3, 0.5],
          [0.5, 0.1],
          [0.85, 0.9],
          [1, 0],
        ]),
      ],
      'filter.cutoff': [
        along([
          [0, -1.6],
          [0.5, -1.6],
          [0.8, -0.8],
          [1, -1.6],
        ]),
        along([
          [0, -1.6],
          [0.5, -1.2],
          [0.85, 0],
          [1, -1.6],
        ]),
      ],
    },
    chain: AAAB,
    notes:
      'E minor, then C and D. The mod wheel roughens the long note while CUTOFF opens over it, and part B snarls twice.',
  },
  {
    sound: 'pd-shutter-chords',
    name: 'Shutter chords: strobe',
    role: 'chord_changes',
    genre: 'Trance',
    chords: ['D2*4 E2*4', 'A4*3 F4*1 G#4*2 B4*2', '-*0.5 D4*3.5 -*0.5 E4*3.5'],
    lanes: {
      '@wheel': [
        along([
          [0, 0],
          [1, 0.3],
        ]),
        along([
          [0, 0.3],
          [0.9, 0.7],
          [1, 0],
        ]),
      ],
    },
    chain: AAAB,
    notes:
      'A minor and F, then D minor and E. The mod wheel breaks the chords up a little more each bar, and is let go at the end.',
  },
  {
    sound: 'pd-two-tone-siren',
    name: 'Two-tone siren: all clear',
    role: 'percussive',
    genre: 'Dub',
    chords: ['D5*2 -*0.5 D5*1 -*0.5 A4*3 -*1'],
    lanes: {
      '@wheel': [
        along([
          [0, 0.1],
          [0.4, 0.3],
          [0.5, 0.15],
          [0.9, 0.45],
          [1, 0.1],
        ]),
        along([
          [0, 0.6],
          [0.45, 0.8],
          [0.9, 0],
          [1, 0.1],
        ]),
      ],
    },
    chain: AAAB,
    notes:
      'One held key at a time. The mod wheel pulls the two tones apart, and in part B lets the siren run down to a single note.',
  },
  {
    sound: 'pd-two-clocks',
    name: 'Two clocks: hands passing',
    role: 'lead_line',
    genre: 'Psychedelic rock',
    chords: [heldThrough('C5*1.5 A4*0.5 G4*2 F4*1 G4*0.5 E4*0.5 D4*2')],
    lanes: {
      '@wheel': [
        along([
          [0, 0],
          [0.25, 0],
          [0.45, 0.3],
          [0.7, 0.1],
          [1, 0.3],
        ]),
        along([
          [0, 0.1],
          [0.45, 0.45],
          [0.7, 0.15],
          [0.95, 0.5],
          [1, 0.3],
        ]),
      ],
      'mod.mix': [
        along([
          [0, 2],
          [1, 5],
        ]),
        along([
          [0, 5],
          [0.8, 8],
          [1, 2],
        ]),
      ],
    },
    chain: AAAB,
    notes:
      'D minor, with the answer from high C. The mod wheel sways the long notes, and MODULATION MIX goes from the slow clock to the quick one.',
  },
  {
    sound: 'pd-tissue-strings',
    name: 'Tissue-paper strings: held to the light',
    role: 'chord_changes',
    genre: 'Disco',
    chords: ['A3+C4*4 G3+B3*4', 'F4*2 A4*1 G4*1 G4*2 F4*1 D4*1'],
    lanes: twice('filter.cutoff', 0.4, 1.4, 2.2),
    chain: AAAB,
    notes:
      'C and A minor, then F and G under a falling tune. CUTOFF is a high-pass here: each chord thins out and fills again.',
  },
  {
    sound: 'pd-icicle-arp',
    name: 'Icicle arpeggio: thaw',
    role: 'arp',
    genre: 'Ambient',
    rhythm: 'C4+E4+G4*4 B3+D4+F#4*4',
    lanes: dip('filter.cutoff', 0, 1.2, 1.8),
    chain: AAAB,
    notes:
      'E minor and D, then C and B minor. The high-pass CUTOFF is thinnest at the ends of each part and lets some body in between.',
  },
  {
    sound: 'pd-floor-gives-way',
    name: 'The floor gives way: wait for it',
    role: 'lead_line',
    genre: 'French house',
    chords: [
      'C#2*0.5~0.4 C#3*0.25~0.2 C#2*0.25~0.2 F2*0.5~0.4 C#2*0.5~0.4 D#2*0.5~0.4 D#3*0.25~0.2 D#2*0.25~0.2 G2*0.5~0.4 A#2*0.5~0.4',
    ],
    lanes: {
      'filter.cutoff': [
        (): number => -3.5,
        along([
          [0, -3],
          [0.85, 1.8],
          [1, -1],
        ]),
      ],
    },
    chain: LONG,
    notes:
      'F minor with the floor in for three bars. In the fourth, over D flat and E flat, the high-pass CUTOFF drains the bottom away, and it lands again on the one.',
  },
  {
    sound: 'pd-one-becomes-four',
    name: 'One becomes four: the whole section',
    role: 'lead_line',
    genre: 'Big band',
    chords: ['G#3*1 C4*0.5 D#4*0.5 C4+F4*1.5 D4+F4*0.5 B3+D4+F4+G4*3~2.6 G3*1'],
    lanes: late('filter.contour', 4, 5.4, 6.4),
    chain: AAAB,
    notes:
      'One note, then two, then four, in C minor and then to a G seventh. AMOUNT OF CONTOUR blows the full chord open.',
  },
  {
    sound: 'pd-root-and-fifth',
    name: 'Root and fifth: the chorus',
    role: 'bass_line',
    genre: 'Synth rock',
    chords: ['F1*0.5~0.4 F1*0.5~0.4 F1+C2*1~0.8 G1*0.5~0.4 G1+D2*0.5~0.4 E1+B1*1~0.8'],
    lanes: late('fx.dist', 3, 4.6, 6),
    chain: LONG,
    notes: 'A, C and D, then F, G and E. DIST leans on the last fifth of every bar.',
  },
  {
    sound: 'pd-garage-fuzz-organ',
    name: 'Garage fuzz organ: the other two chords',
    role: 'chord_stabs',
    genre: 'Garage rock',
    chords: ['A4+D5*0.5~0.3 A4+D5*0.5~0.3 C5+F5*1~0.8 G#4+B4*0.5~0.3 G#4+B4*0.5~0.3 E4+B4*1~0.8'],
    chain: LONG,
    notes: 'Three bars on A, then up to D and back by way of E. No lane: turn it up and leave it.',
  },
  {
    sound: 'pd-four-singers',
    name: 'Four singers in turn: another key',
    role: 'arp',
    genre: 'Minimalism',
    chords: ['F3*0.5 A3*0.5 C4*0.5 B3*1 D4*0.5 G4*0.5 E4*0.5'],
    lanes: swell('filter.cutoff', -0.4, 0.5, 1.2),
    chain: LONG,
    notes:
      'Seven notes in A minor, then seven from F and G. Four oscillators cannot share seven notes evenly, so no bar is cast like the last. CUTOFF brings the singers nearer.',
  },
  {
    sound: 'pd-first-chords',
    name: 'First chords: two more',
    role: 'chord_changes',
    genre: 'Synth-pop',
    chords: [
      'F2*1.5 C3*0.5 F2*2 G2*1.5 D3*0.5 G2*2',
      '-*0.5 A3+C4*1~0.5 A3+C4*1~0.5 C4+F4*1.5~1.2 -*0.5 B3+D4*1~0.5 B3+D4*1~0.5 D4+G4*1.5~1.2',
    ],
    chain: AAAB,
    notes: 'C and A minor, then F and G: the four chords of a thousand songs. No lane.',
  },
];
