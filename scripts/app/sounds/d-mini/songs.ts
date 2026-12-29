/**
 * The D MINI's songs (`f-library-blueprint` t-510): part A is each sound's own riff, part B answers it, and the lanes are
 * the knobs its sequencer records (MOTION). After an edit: `npx tsx scripts/app/sounds/write-songs.ts d-mini`.
 */
import { moves, wave } from '@/scripts/app/sounds/lane-kit';
import { heldThrough, type RiffSong } from '@/scripts/app/sounds/riff-songs';

const AAAB = [0, 0, 0, 1];
/** For a one-bar riff: eight bars of it. */
const LONG = [0, 0, 0, 1, 0, 0, 0, 1];

export const SONGS: RiffSong[] = [
  {
    sound: 'dmini-anchor-and-kite',
    name: 'Anchor and kite: a change of ground',
    role: 'lead_line',
    genre: 'Folk',
    chords: [
      'D2*4 E2*4',
      'D4*0.5 F4*0.5 A4*1 G4*0.5 F4*0.5 E4*1 E4*0.5 G#4*0.5 B4*1 D5*0.5 B4*0.5 G#4*1',
    ],
    lanes: { 'contour.decay': [wave(4.2, 5.6, 16), wave(4.2, 6.3, 16)] },
    chain: AAAB,
    notes:
      'The low note goes from A and F to D and E, and the tune follows. DECAY goes from plucked to sung and back once in each part.',
  },
  {
    sound: 'dmini-side-door',
    name: 'Side door: two more chords',
    role: 'chord_stabs',
    genre: 'House',
    rhythm: 'G#3+C4+D#4*2 A#3+D4+F4*1 G3+A#3+D4*1',
    lanes: { 'contour.decay': [wave(3, 4.4, 16), wave(3, 5.2, 16)] },
    chain: LONG,
    notes:
      'C minor for three bars, then A flat, B flat and G minor in the same rhythm. DECAY lets the chords ring for longer in the middle of each bar.',
  },
  {
    sound: 'dmini-one-finger-riff',
    name: 'One-finger riff: the chorus',
    role: 'lead_line',
    genre: 'Hard rock',
    chords: [heldThrough('C4*1.5 B3*0.5 G3*2 A3*1.5 G3*0.5 D3*1 E3*1')],
    chain: AAAB,
    notes: 'Three times round the muted riff, then long open chords from C. No lane.',
  },
  {
    sound: 'dmini-sweet-and-sour',
    name: 'Sweet and sour: sour first',
    role: 'chord_changes',
    genre: 'Electronic',
    chords: ['C4+F#4*1.5 D4+G#4*0.5 E4+B4*2 A3+E4*2 G4+D5*2'],
    lanes: { 'contour.decay': [wave(5, 6.4, 16), wave(5, 7, 16)] },
    chain: AAAB,
    notes:
      'Part B starts on two tritones and comes home by fifths. DECAY makes the bells grow and shrink.',
  },
  {
    sound: 'dmini-loaded-dice',
    name: 'Loaded dice: raise the stakes',
    role: 'chord_changes',
    genre: 'IDM',
    chords: ['F2*8', '-*1 A3+C4*3 -*1 G3+B3*3'],
    lanes: { 'mod.depth': [wave(2.5, 5.5, 16), wave(3, 6.5, 16)] },
    chain: AAAB,
    notes: 'A, then F. MOD DEPTH decides how wild the throws are, and part B throws furthest.',
  },
  {
    sound: 'dmini-two-for-one',
    name: 'Two for one: down to F',
    role: 'bass_line',
    genre: 'Italo disco',
    chords: ['B1*0.5 B1*0.5 B1*0.5 D#2*0.5 C#2*0.5 C#2*0.5 C#2*0.5 F2*0.5'],
    lanes: { 'filter.cutoff': [wave(-2.2, -0.4, 8), wave(-2.2, 0.6, 8)] },
    chain: LONG,
    notes:
      'What sounds is A for three bars, then F and G, six semitones from the keys pressed. CUTOFF opens and shuts once a bar.',
  },
  {
    sound: 'dmini-turned-while-recording',
    name: 'Turned while recording: both hands',
    role: 'bass_line',
    genre: 'Minimal techno',
    b: 'G#2 . G#2 D#3 | . G#2 C3 . | A#2 . A#2 F3 | . D3 A#2 G2',
    lanes: {
      'filter.cutoff': [wave(-2.6, -0.6, 16), wave(-2.6, 0.8, 16)],
      'contour.decay': [wave(2.4, 3.4, 16, 8), moves({ 0: 3.4, 8: 4.4, 15: 3.4 })],
    },
    chain: LONG,
    notes:
      'C minor, then A flat and B flat. The hands go opposite ways in part A, and up together in part B.',
  },
];
