/**
 * The Minimoog's songs (`f-library-blueprint` t-489): part A is each sound's own riff, part B answers it, and the lanes
 * are the left hand, on the wheels and switches beside the keys. After an edit:
 * `npx tsx scripts/app/sounds/write-songs.ts minimoog-model-d`.
 */
import { holds, moves, ramp, wave } from '@/scripts/app/sounds/lane-kit';
import { WHEEL_PORT_SONGS } from '@/scripts/app/sounds/minimoog-model-d/wheel-ports';
import { heldThrough, type RiffSong } from '@/scripts/app/sounds/riff-songs';

const AAAB = [0, 0, 0, 1];
const LONG = [0, 0, 0, 1, 0, 0, 0, 1];

/** A semitone and a whole tone on the pitch wheel, which reaches a fifth. */
const SEMI = 1 / 7;
const TONE = 2 / 7;

const OWN: RiffSong[] = [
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
    chords: ['F2*0.75~0.4 F2*0.5~0.25 F3*0.75~0.65 D#3*0.5~0.3 C3*0.5~0.3 G2*0.5~0.3 B1*0.5~0.4'],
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
  // ── The pitch wheel ──
  {
    sound: 'mm-dive-bomb',
    name: 'Dive bomb: over the edge twice',
    role: 'lead_line',
    genre: 'Hard rock',
    chords: [heldThrough('G4*0.5 A4*0.5 B4*0.5 D5*0.5 E5*1 G5*1 F#5*0.5 D5*0.5 B4*3~2.5')],
    lanes: {
      '@bend': [
        moves({ 0: 0, 24: 0, 29: -1, 30: -1, 31: -0.5 }),
        moves({ 0: 0, 12: 0, 15: TONE, 16: 0, 23: 0, 29: -1, 30: -1, 31: -0.5 }),
      ],
    },
    chain: AAAB,
    notes:
      'Every line ends with the pitch wheel pulled right back. Part B pushes its high G up a tone first, then falls from B.',
  },
  {
    sound: 'mm-brass-fall',
    name: 'Section falls: the shout chorus',
    role: 'lead_line',
    genre: 'Big band',
    chords: [
      heldThrough(
        'A#4*0.5~0.3 -*0.5 A#4*0.25 C5*0.75~0.6 D5*0.5~0.3 C5*0.5~0.3 A#4*1~0.8 G#4*0.5~0.3 A#4*0.5~0.3 C5*0.5~0.3 F5*2.5~1.9'
      ),
    ],
    lanes: {
      '@bend': [
        moves({ 0: 0, 24: 0, 29: -0.7, 30: -0.7, 31: -0.35 }),
        moves({ 0: 0, 25: 0, 29: -0.9, 30: -0.9, 31: -0.45 }),
      ],
    },
    chain: AAAB,
    notes:
      'The answer is a minor third up. The pitch wheel drops the last note of every line, furthest in part B.',
  },
  {
    sound: 'mm-meend',
    name: 'Meend: one string, many notes',
    role: 'lead_line',
    genre: 'Raga',
    chords: [heldThrough('A4*2 A#4*1 A4*1 G4*2 F#4*1 D4*1')],
    lanes: {
      '@bend': [
        moves({
          0: 0,
          2: 0,
          4: SEMI,
          5: SEMI,
          7: 0,
          8: 0,
          9: 0,
          11: TONE,
          12: 0,
          18: 0,
          21: 3 * SEMI,
          22: 3 * SEMI,
          24: 0,
        }),
        moves({ 0: 0, 2: 0, 4: SEMI, 5: SEMI, 7: 0, 16: 0, 18: 0, 20: TONE, 21: TONE, 23: 0 }),
      ],
    },
    chain: AAAB,
    notes:
      'Each long pluck is pushed to the next note of the scale and let back: D to E flat, G to A, E flat to F sharp. All of it is the pitch wheel.',
  },
  {
    sound: 'mm-tape-stop',
    name: 'Tape stop: hand on the reel',
    role: 'arp',
    genre: 'House',
    chords: [
      'A3*0.5~0.3 A4*0.25~0.2 A3*0.25~0.2 C4*0.5~0.3 G4*0.25~0.2 E4*0.25~0.2 A4*0.25~0.24 A4*0.25~0.24 A4*0.25~0.24 A4*0.25~0.24 A4*0.25~0.24 A4*0.25~0.24 A4*0.25~0.24 A4*0.25~0.24',
    ],
    lanes: {
      '@bend': [holds({ 0: 0 }), moves({ 0: 0, 8: 0, 15: -0.75 })],
      'filter.cutoff': [holds({ 0: 1.8 }), moves({ 0: 1.8, 8: 1.8, 15: -1.7 })],
    },
    chain: LONG,
    notes:
      'Three bars run and the fourth sticks on one note and sinks, the pitch wheel in one hand and CUTOFF FREQUENCY in the other.',
  },
  {
    sound: 'mm-upright-walk',
    name: 'Upright walk: round the block',
    role: 'bass_line',
    genre: 'Jazz',
    chords: [heldThrough('D3*1 C3*1 A2*1 F2*1 G2*1 A#2*1 C3*0.75 G2*0.25 E2*1')],
    lanes: {
      '@bend': [
        moves({ 0: 0, 11: 0, 12: -SEMI, 14: 0 }),
        moves({ 0: -SEMI, 2: 0, 19: 0, 20: -SEMI, 22: 0 }),
      ],
    },
    chain: AAAB,
    notes:
      'Four in the bar in F. The pitch wheel leans into one note of part A and two of part B, from a semitone under.',
  },
  // ── Glide, switched ──
  {
    sound: 'mm-slide-rule',
    name: 'Slide rule: more slides than sense',
    role: 'bass_line',
    genre: 'Acid house',
    chords: [
      heldThrough(
        'A1*0.25~0.15 A2*0.25 C3*0.25 A1*0.25~0.15 G1*0.25~0.15 G2*0.25 A#2*0.25 G1*0.25~0.15 F1*0.25~0.15 F2*0.25 A2*0.25 F2*0.25 E1*0.25~0.15 E2*0.25 G2*0.25 G#2*0.25~0.24'
      ),
    ],
    lanes: {
      'ctl.glideOn': [
        holds({ 0: false, 2: true, 4: false, 9: true, 12: false }),
        holds({ 0: false, 2: true, 4: false, 6: true, 8: false, 10: true, 12: false, 14: true }),
      ],
    },
    chain: LONG,
    notes:
      'Part A melts two groups of notes together with the GLIDE switch. Part B steps the bass down to E and slides in every beat.',
  },
  {
    sound: 'mm-worm-turns',
    name: 'The worm turns: round the corner',
    role: 'lead_line',
    genre: 'West Coast hip-hop',
    chords: [
      heldThrough(
        'G5*0.25 A5*0.25 C6*1.5 A5*0.25 G5*0.25 A5*0.25 C6*0.25 A5*1 G5*0.25 E5*0.25 D5*1.5 E5*0.25 G5*0.25 A4*1.5'
      ),
    ],
    lanes: {
      'ctl.glideOn': [
        holds({ 0: false, 2: true, 8: false, 12: true, 16: false, 18: true, 24: false, 26: true }),
        holds({ 0: false, 2: true, 8: false, 18: true, 24: false, 26: true }),
      ],
    },
    chain: AAAB,
    notes:
      'The GLIDE switch goes on for the note each run is heading to and off for the run itself. Part B drops an octave and more at its end.',
  },
  {
    sound: 'mm-dub-siren',
    name: 'Siren: hop, hop, hop, wail',
    role: 'percussive',
    genre: 'Dub',
    chords: [heldThrough('E4*1 A4*1 E4*1 C5*1')],
    lanes: { 'ctl.glideOn': [holds({ 0: false }), holds({ 0: true })] },
    chain: LONG,
    notes:
      'Three bars hop between two notes. For the fourth the GLIDE switch goes on and the siren wails up to C.',
  },
  {
    sound: 'mm-stairs-and-slides',
    name: 'Stairs and slides: the second landing',
    role: 'lead_line',
    genre: 'Progressive rock',
    chords: [
      heldThrough(
        'F4*0.25 G4*0.25 A#4*0.25 C5*0.25 D#5*0.25 F5*0.25 G5*0.25 A#5*0.25 C6*1 F5*1 D#5*0.25 F5*0.25 G5*0.25 A#5*0.25 C6*0.5 A#5*0.5 G5*0.75 D4*1.25'
      ),
    ],
    lanes: {
      'ctl.glideOn': [
        holds({ 0: false, 12: true, 16: false, 27: true }),
        holds({ 0: false, 12: true, 16: false, 27: true }),
      ],
    },
    chain: AAAB,
    notes:
      'The climb again a minor third higher. The GLIDE switch goes on for the two drops in each part.',
  },
  // ── Touch ──
  {
    sound: 'mm-felt-hammer',
    name: 'Felt hammer: the bridge',
    role: 'lead_line',
    genre: 'Soul',
    rhythm: 'D#4*0.5 G4*0.5 A#4*1 D5*0.5 C5*0.5 A#4*1 G#4*0.5 A#4*0.5 C5*0.75 D5*0.25 F4*2',
    chain: AAAB,
    notes:
      'The riff’s rhythm and touch over E flat, turning on F. The strongest note is still the third.',
  },
  {
    sound: 'mm-ghost-notes',
    name: 'Ghost notes: up to G',
    role: 'bass_line',
    genre: 'Funk',
    rhythm:
      'G2*0.5 G2*0.25 G2*0.25 A#2*0.5 G2*0.25 F2*0.25 G2*0.25 G2*0.25 C3*0.5 A2*0.25 G2*0.25 C2*0.5',
    chain: LONG,
    notes:
      'The same hands on G. The quiet notes stay quiet and the bar falls to C, to be pulled back to D.',
  },
  {
    sound: 'mm-soft-mallet',
    name: 'Soft mallet: the hidden tune',
    role: 'arp',
    genre: 'Minimalism',
    rhythm:
      'A3*0.25 E4*0.25 C4*0.25 A4*0.25 E4*0.25 C4*0.25 G4*0.25 E4*0.25 F3*0.25 F4*0.25 C4*0.25 A4*0.25 F4*0.25 C4*0.25 B4*0.25 F4*0.25',
    chain: LONG,
    notes:
      'The pattern moves to A minor and F. The accents still pick out two notes in each eight, a tune inside it.',
  },
  {
    sound: 'mm-quiet-horn',
    name: 'Horn that listens: second thoughts',
    role: 'lead_line',
    genre: 'Chamber jazz',
    rhythm: 'F3*1 A3*0.5 C4*0.5 D4*2 F4*1 D4*0.5 C4*0.5 E4*2',
    chain: AAAB,
    notes: 'The same swell of touch over F, ending on E and left open.',
  },
  {
    sound: 'mm-threes-in-fours',
    name: 'Threes in fours: down to F',
    role: 'arp',
    genre: 'Berlin school',
    rhythm:
      'F2*0.25 C3*0.25 F3*0.25 A3*0.25 F2*0.25 C3*0.25 F3*0.25 G3*0.25 G2*0.25 D3*0.25 G3*0.25 B3*0.25 G2*0.25 D3*0.25 B3*0.25 G3*0.25',
    chain: LONG,
    notes: 'The accents keep walking in threes while the harmony goes to F and G.',
  },
  // ── Oscillator 3 and the contour on the wheel ──
  {
    sound: 'mm-robot-choir',
    name: 'Robot choirboy: the gearbox',
    role: 'lead_line',
    genre: 'Industrial',
    chords: [heldThrough('F4*1 G4*0.5 A4*0.5 C5*2 B4*1 G#4*1 E4*2')],
    lanes: {
      '@wheel': [
        moves({ 0: 0, 8: 0, 14: 0.12, 18: 0, 24: 0, 31: 0.2 }),
        moves({ 0: 0.05, 8: 0.1, 16: 0.35, 24: 0.5, 31: 0.05 }),
      ],
    },
    chain: AAAB,
    notes:
      'Part A lets the machine show on two long notes. In part B the mod wheel climbs and does not hide it.',
  },
  {
    sound: 'mm-trill-seeker',
    name: 'Trill seeker: ornaments',
    role: 'lead_line',
    genre: 'Baroque',
    chords: [heldThrough('E5*0.5 D5*0.5 C5*0.5 B4*0.5 C5*2 A4*0.5 B4*0.5 C5*0.5 A4*0.5 G4*2')],
    lanes: {
      '@wheel': [
        moves({
          0: 0,
          9: 0,
          10: SEMI / 2,
          15: SEMI / 2,
          16: 0,
          25: 0,
          26: SEMI / 2,
          29: SEMI / 2,
          30: 0,
        }),
        moves({
          0: 0,
          9: 0,
          10: SEMI / 2,
          15: SEMI / 2,
          16: 0,
          25: 0,
          26: SEMI / 2,
          30: SEMI / 2,
          31: 0,
        }),
      ],
    },
    chain: AAAB,
    notes:
      'Down the scale in part B. The mod wheel goes to the same place each time, a semitone either side of the note, and off again.',
  },
  {
    sound: 'mm-storm-lantern',
    name: 'Storm lantern: the wind gets in',
    role: 'ambient',
    genre: 'Dark ambient',
    chords: [heldThrough('A#2*4 A2*4')],
    lanes: {
      '@wheel': [moves({ 0: 0.02, 16: 0.02, 31: 0.18 }), moves({ 0: 0.18, 12: 0.5, 31: 0.05 })],
    },
    chain: AAAB,
    notes:
      'Two low notes answer three. The mod wheel lets the wind in at the end of part A and has the shutter open in part B.',
  },
  {
    sound: 'mm-switchboard',
    name: 'Switchboard: nobody is on duty',
    role: 'percussive',
    genre: 'Radio drama',
    chords: [
      'G4*0.25~0.15 G4*0.25~0.15 C6*0.5~0.4 A4*0.25~0.15 E4*0.25~0.15 B5*0.5~0.4 D#4*0.5~0.2 F5*0.5~0.4 G4*0.25~0.15 F4*0.25~0.15 C#5*0.5~0.45',
    ],
    lanes: { '@wheel': [moves({ 0: 0, 15: 0.3 }), moves({ 0: 0.3, 10: 0.8, 15: 0.1 })] },
    chain: LONG,
    notes:
      'Plain beeps to begin with. The mod wheel connects them to something worse, and in part B it answers.',
  },
  {
    sound: 'mm-laser-bass',
    name: 'Laser bass: fire at will',
    role: 'bass_line',
    genre: 'Techno',
    chords: [
      'E1*0.5~0.3 E1*0.25~0.2 E2*0.25~0.2 E1*0.5~0.3 F1*0.25~0.2 E1*0.25~0.2 E1*0.5~0.3 F2*0.25~0.2 E2*0.25~0.2 D2*0.25~0.2 B1*0.25~0.2 G1*0.25~0.2 F1*0.25~0.2',
    ],
    lanes: { '@wheel': [wave(0.05, 0.3, 16), moves({ 0: 0.1, 12: 0.95, 15: 0.3 })] },
    chain: LONG,
    notes:
      'A thump for three bars, warmer in the middle of each. In the fourth the mod wheel goes to the top for the run down.',
  },
  {
    sound: 'mm-gong-room',
    name: 'Gong room: the last guest',
    role: 'ambient',
    genre: 'Gamelan',
    chords: [heldThrough('A#2*2 F3*2 G3*2 D3*2')],
    lanes: {
      '@wheel': [
        moves({ 0: 0.4, 7: 0.02, 8: 0.4, 15: 0.02, 16: 0.4, 23: 0.02, 24: 0.4, 31: 0.02 }),
        moves({ 0: 0.6, 7: 0.02, 8: 0.6, 15: 0.02, 16: 0.6, 23: 0.02, 24: 0.6, 31: 0.02 }),
      ],
    },
    chain: AAAB,
    notes:
      'Every strike has the mod wheel up, and every ring has it coming down. Part B is hit harder.',
  },
  // ── Feedback ──
  {
    sound: 'mm-amp-on-ten',
    name: 'Amp on ten: the reply',
    role: 'lead_line',
    genre: 'Blues rock',
    chords: [heldThrough('E5*1.5 D5*0.5 C5*0.5 D5*0.5 E5*1 G5*0.5 E5*0.5 A4*3')],
    chain: AAAB,
    notes: 'The reply starts high and falls to the key note. No lane: the amp is already on ten.',
  },
  {
    sound: 'mm-chapel-reeds',
    name: 'Chapel reeds: second verse',
    role: 'lead_line',
    genre: 'Hymn',
    chords: [heldThrough('E4*1 G4*0.5 A4*0.5 B4*2 A4*1 F#4*1 G4*2')],
    chain: AAAB,
    notes:
      'Three verses and a lower one that comes home. No lane: it is a pump organ, and both feet are busy.',
  },
  {
    sound: 'mm-breaking-point',
    name: 'Breaking point: up, and off',
    role: 'held',
    genre: 'Drone',
    chords: [heldThrough('C2*4 D2*4')],
    lanes: {
      'mix.ext': [ramp(1, 6), moves({ 0: 6, 24: 9, 31: 1.5 })],
      'filter.cutoff': [ramp(-2, -0.6), moves({ 0: -0.6, 24: 1, 31: -1.8 })],
    },
    chain: AAAB,
    notes:
      'Part A winds up EXTERNAL INPUT VOLUME and CUTOFF FREQUENCY together. Part B goes to the end of both and shuts the door.',
  },
  // ── Three oscillators ──
  {
    sound: 'mm-organum',
    name: 'Organum: the far wall',
    role: 'lead_line',
    genre: 'Medieval chant',
    chords: [heldThrough('A4*1 G4*0.5 F4*0.5 E4*1 F4*0.5 G4*0.5 A4*1 G4*0.5 E4*0.5 D4*2')],
    chain: AAAB,
    notes:
      'The answer begins on the fifth and steps down to the same last note. No lane: it is sung straight.',
  },
  {
    sound: 'mm-rave-stab',
    name: 'Rave stab: hands up',
    role: 'chord_stabs',
    genre: 'Rave',
    chords: ['D4*0.75~0.4 D4*0.75~0.4 F4*0.5~0.3 D4*0.5~0.3 C4*0.75~0.4 A#3*0.75~0.5'],
    chain: LONG,
    notes: 'The same shape a fourth higher. Every chord is minor, which is the rule on this patch.',
  },
  {
    sound: 'mm-three-way-split',
    name: 'Three-way split: the argument',
    role: 'arp',
    genre: 'Berlin school',
    chords: [
      'A#2*0.25~0.2 F3*0.25~0.2 D3*0.25~0.2 F3*0.25~0.2 G3*0.25~0.2 F3*0.25~0.2 D3*0.25~0.2 F3*0.25~0.2 G2*0.25~0.2 D3*0.25~0.2 A#2*0.25~0.2 D3*0.25~0.2 A2*0.25~0.2 E3*0.25~0.2 C#3*0.25~0.2 E3*0.25~0.24',
    ],
    chain: LONG,
    notes:
      'The sequence walks to B flat, G and A while Oscillator 3 holds its D. The last chord wants D, which has been there all along.',
  },
  // ── The filter, by hand ──
  {
    sound: 'mm-slow-dawn',
    name: 'Slow dawn: and the day after',
    role: 'held',
    genre: 'Ambient',
    chords: [heldThrough('F2*8 G2*4 C3*4')],
    lanes: { 'filter.cutoff': [ramp(-1.8, 0.6), moves({ 0: 0.6, 36: 2.6, 63: -1.8 })] },
    chain: [0, 1],
    notes:
      'One turn of CUTOFF FREQUENCY over the whole song: up for a part and a half and down for the rest.',
  },
  {
    sound: 'mm-glitter-filter',
    name: 'Glitter filter: lid off',
    role: 'arp',
    genre: 'House',
    chords: [
      'F3*0.5~0.2 F4*0.25~0.2 F3*0.25~0.2 A3*0.5~0.2 C5*0.5~0.3 D3*0.5~0.2 D4*0.25~0.2 D3*0.25~0.2 G3*0.5~0.2 B4*0.5~0.3 E3*0.5~0.2 E4*0.25~0.2 E3*0.25~0.2 G3*0.5~0.2 B4*0.5~0.3 A2*0.5~0.2 A3*0.25~0.2 A2*0.25~0.2 E3*0.5~0.2 C4*0.5~0.3',
    ],
    lanes: {
      'filter.cutoff': [
        moves({ 0: -2.4, 28: -0.6, 31: -1.6 }),
        moves({ 0: -1.8, 26: 3, 31: -0.8 }),
      ],
    },
    chain: AAAB,
    notes:
      'Part A opens the filter part way and thinks better of it, three times. Part B takes the lid off.',
  },
  {
    sound: 'mm-vowel-bass',
    name: 'Vowel movement: a full sentence',
    role: 'bass_line',
    genre: 'Funk',
    chords: [heldThrough('C3*1 C3*0.5 D3*0.5 F3*1.5 D3*0.5 C3*1 A#2*0.5 F2*0.5 G2*2')],
    lanes: {
      'filter.cutoff': [
        moves({ 0: -2, 8: -2, 11: 0.6, 15: -1.6, 24: -2, 28: 0, 31: -2 }),
        moves({ 0: -1, 8: -1.6, 11: 1.2, 15: -1, 24: -1.6, 28: 1, 31: -2 }),
      ],
      'filter.emphasis': [
        moves({ 0: 4, 8: 4, 11: 6.5, 15: 4, 24: 4, 28: 6, 31: 4 }),
        moves({ 0: 5, 8: 4.5, 11: 7, 15: 5, 24: 4.5, 28: 7, 31: 4 }),
      ],
    },
    chain: AAAB,
    notes:
      'CUTOFF FREQUENCY and EMPHASIS open together on the long notes, one hand to each. Part B speaks up.',
  },
  {
    sound: 'mm-elbow-grease',
    name: 'Elbow grease: the chase',
    role: 'arp',
    genre: 'Funk',
    chords: [
      'A3*0.25~0.15 A3*0.25~0.15 -*0.25 C4*0.25~0.15 A3*0.25~0.15 D4*0.25~0.2 -*0.25 D#4*0.25~0.15 E4*0.5~0.35 D4*0.25~0.15 C4*0.25~0.15 -*0.25 B3*0.25~0.15 A#3*0.25~0.15 A3*0.25~0.24',
    ],
    lanes: { 'filter.cutoff': [wave(-1.5, 0.8, 8), wave(-1.2, 1.6, 8)] },
    chain: LONG,
    notes: 'Up a fourth for part B. CUTOFF FREQUENCY rocks once every two beats, wider in part B.',
  },
  {
    sound: 'mm-wet-finger',
    name: 'Wet finger: after dinner',
    role: 'lead_line',
    genre: 'Parlour music',
    chords: [heldThrough('C5*2 B4*1 G4*1 F#4*2 D4*1 F#4*1')],
    chain: AAAB,
    notes:
      'A slow answer that never quite lands on E, so the first line has to. No lane: both hands are wet.',
  },
  {
    sound: 'mm-rain-on-tin',
    name: 'Rain on tin: the downpour',
    role: 'ambient',
    genre: 'Sound design',
    chords: [heldThrough('E4*4 A3*4')],
    lanes: { '@wheel': [moves({ 0: 0.01, 31: 0.15 }), moves({ 0: 0.15, 14: 0.7, 31: 0.02 })] },
    chain: AAAB,
    notes:
      'A few drips, three times, a little heavier each time round. In part B the mod wheel brings the sky down and lets it pass.',
  },
  {
    sound: 'mm-mandolin-moon',
    name: 'Mandolin: table by the wall',
    role: 'lead_line',
    genre: 'Italian folk',
    chords: [heldThrough('G5*0.5 F5*0.5 E5*2 D5*0.5 E5*0.5 F5*2 D5*0.5 B4*0.5 C5*1')],
    lanes: {
      '@wheel': [
        moves({ 0: 0, 4: 0, 6: 0.3, 11: 0.4, 12: 0, 16: 0, 18: 0.3, 23: 0.35, 24: 0 }),
        moves({ 0: 0, 4: 0, 6: 0.35, 11: 0.45, 12: 0, 16: 0, 18: 0.4, 23: 0.5, 24: 0 }),
      ],
    },
    chain: AAAB,
    notes: 'Short notes are picked once. The mod wheel flutters the two long ones in each part.',
  },
];

export const SONGS: RiffSong[] = [...OWN, ...WHEEL_PORT_SONGS];
