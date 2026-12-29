/**
 * The Minimoog's songs (`f-library-blueprint` t-489): part A is each sound's own riff, part B answers it, and the lanes
 * are the left hand, on the wheels and switches beside the keys. After an edit:
 * `npx tsx scripts/app/sounds/write-songs.ts minimoog-model-d`.
 */
import { holds, moves, wave } from '@/scripts/app/sounds/lane-kit';
import type { RiffSong } from '@/scripts/app/sounds/riff-songs';

const AAAB = [0, 0, 0, 1];
const LONG = [0, 0, 0, 1, 0, 0, 0, 1];

/** A whole tone on the pitch wheel, which reaches a fifth. */
const TONE = 2 / 7;

export const SONGS: RiffSong[] = [
  {
    sound: 'mm-late-bloom',
    name: 'Late Bloom: verse and answer',
    role: 'lead_line',
    genre: 'Progressive rock',
    chords: ['C5*1.5 A4*0.5 G4*2 F4*1 E4*0.5 C4*0.5 D4*2'],
    lanes: {
      '@wheel': [
        moves({ 0: 0, 10: 0, 14: 0.03, 16: 0, 26: 0, 30: 0.035, 31: 0 }),
        moves({ 0: 0, 10: 0, 14: 0.035, 16: 0, 25: 0, 30: 0.055, 31: 0 }),
      ],
    },
    chain: AAAB,
    notes:
      'The answer starts from the top and comes home to D. The mod wheel rises only at the end of each long note.',
  },
  {
    sound: 'mm-talking-bass',
    name: 'Talking bass: question, answer',
    role: 'bass_line',
    genre: 'Dubstep',
    chords: ['F2*1.5 C3*0.5 A#2*2 G#2*1.5 G2*0.5 C2*2'],
    lanes: {
      '@wheel': [
        moves({ 0: 0, 6: 0, 9: 0.45, 14: 0.5, 16: 0.05, 24: 0.05, 28: 0.6, 31: 0 }),
        moves({ 0: 0.1, 8: 0.7, 15: 0.3, 22: 0.3, 28: 0.85, 31: 0.1 }),
      ],
    },
    chain: AAAB,
    notes:
      'The mod wheel opens on the long notes and shuts for the short ones. Part B hardly shuts at all.',
  },
  {
    sound: 'mm-glass-to-iron',
    name: 'Glass to iron: the slow turn',
    role: 'arp',
    genre: 'Electronic',
    chords: ['G#3*0.5 D#4*0.5 C5*0.5 D#4*0.5 A#3*0.5 F4*0.5 D5*0.5 F4*0.5'],
    lanes: { '@wheel': [wave(0, 0.3, 16), wave(0, 0.6, 16)] },
    chain: LONG,
    notes:
      'C minor, then A flat and B flat. The mod wheel turns glass towards bells, and in part B on to iron.',
  },
  {
    sound: 'mm-falling-drums',
    name: 'Falling drums: the fill',
    role: 'percussive',
    genre: 'Electro',
    chords: ['C3*0.5 C3*0.25 C3*0.25 G2*0.5 C3*0.5 A2*0.5 G2*0.5 E2*0.5 E2*0.25 E2*0.25'],
    lanes: {
      '@wheel': [wave(0.12, 0.45, 16), moves({ 0: 0.12, 12: 1, 15: 0.3 })],
    },
    chain: LONG,
    notes:
      'Three bars of the beat and one of fill, where the mod wheel takes the toms from a thud to a full dive.',
  },
  {
    sound: 'mm-string-bender',
    name: 'String bender: two choruses',
    role: 'lead_line',
    genre: 'Blues rock',
    chords: ['C5*1.5 A4*0.5 G4*1.5 E4*0.5 D4*2 C4*0.125 D4*0.375 A3*1.5'],
    lanes: {
      '@bend': [
        moves({ 0: 0, 2: 0, 6: TONE, 10: TONE, 12: 0, 32: 0, 34: 0, 38: TONE, 42: TONE, 44: 0 }),
        moves({ 0: 0, 2: 0, 6: TONE, 10: TONE, 12: 0, 32: 0, 35: 0, 41: TONE, 45: TONE, 47: 0 }),
      ],
    },
    chain: AAAB,
    notes:
      'The pitch wheel pushes D up to E and G up to A, a whole tone each. Part B starts an octave higher and bends its long D slowly.',
  },
  {
    sound: 'mm-slip-and-land',
    name: 'Slip and land: up to F',
    role: 'bass_line',
    genre: 'Funk',
    chords: ['F2*0.75~0.4 F2*0.5~0.25 F3*0.75 D#3*0.5~0.3 C3*0.5~0.3 G2*0.5~0.3 B1*0.5~0.4'],
    lanes: {
      'ctl.glideOn': [
        holds({ 0: false, 5: true, 8: false }),
        holds({ 0: false, 5: true, 8: false, 14: true }),
      ],
    },
    chain: LONG,
    notes:
      'The GLIDE switch goes on for the leap of an octave and off for the rest. Part B slides down to its last note as well.',
  },
  {
    sound: 'mm-light-touch',
    name: 'Light touch: same hands, new chord',
    role: 'bass_line',
    genre: 'Funk',
    rhythm: 'A2*0.75 A3*0.25 G3*0.5 A2*0.25 C3*0.25 D3*0.75 A2*0.25 C3*0.5 B2*0.25 D3*0.25',
    chain: LONG,
    notes:
      'Part B is the riff’s rhythm and touch on A. No lane: the strength of each note does the moving.',
  },
  {
    sound: 'mm-own-medicine',
    name: 'Own medicine: a stronger dose',
    role: 'bass_line',
    genre: 'Hard rock',
    chords: [
      'A2*0.5~0.4 A2*0.5~0.4 C3*0.5~0.4 A2*0.5~0.4 D3*0.75~0.6 C3*0.25~0.2 A2*1~0.8 B2*0.5~0.4 B2*0.5~0.4 A2*0.5~0.4 G2*0.5~0.4 F#2*0.75~0.6 G2*0.25~0.2 D2*1~0.8',
    ],
    lanes: { 'mix.ext': [moves({ 0: 2, 24: 4, 31: 2 }), moves({ 0: 2, 24: 7.5, 31: 2 })] },
    chain: AAAB,
    notes:
      'The riff moves up to A, then B, and falls back. EXTERNAL INPUT VOLUME climbs through each part, furthest in part B.',
  },
  {
    sound: 'mm-one-finger-anthem',
    name: 'Anthem: second strain',
    role: 'lead_line',
    genre: 'Progressive rock',
    chords: ['D#4*0.75 F4*0.25 G4*1 G#4*0.5 G4*0.5 F4*1 D#4*0.5 F4*0.5 G4*0.5 A#4*0.5 G4*2'],
    chain: AAAB,
    notes:
      'The second strain climbs and stops on G, which wants the first one back. No lane: it is a march.',
  },
  {
    sound: 'open-buzz-bass',
    name: 'Open buzz: down a third',
    role: 'bass_line',
    genre: 'Synth-pop',
    chords: [
      'C2*0.5 C2*0.25 C2*0.25 E2*0.5 B1*0.25 C2*0.25 C2*0.5 C2*0.25 C2*0.25 G2*0.5 E2*0.25 D2*0.25 A2*0.5 A2*0.25 A2*0.25 G2*0.5 E2*0.25 G2*0.25 D2*0.5 D2*0.25 D2*0.25 F#2*0.5 D2*0.25 D#2*0.25',
    ],
    chain: AAAB,
    notes:
      'The same hammering on C, A and D, climbing back to E by a semitone. No lane: it is meant to be stubborn.',
  },
];
