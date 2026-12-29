/**
 * The D MINI's songs (`f-library-blueprint` t-510): part A is each sound's own riff, part B answers it, and the lanes are
 * the knobs its sequencer records (MOTION). After an edit: `npx tsx scripts/app/sounds/write-songs.ts d-mini`.
 */
import { moves, ramp, wave } from '@/scripts/app/sounds/lane-kit';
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

  // ── The first fourteen ──
  {
    sound: 'dmini-unison-bass',
    name: 'Unison bass: the lift',
    role: 'bass_line',
    genre: 'Synth-pop',
    b: 'F2 . F2 . | F3 . F2 . | G2 . G2 . | G3 . D2 .',
    chain: LONG,
    notes:
      'C minor for three bars, then F and G with the same octave jump. No lane: it holds the floor.',
  },
  {
    sound: 'dmini-squelch-line',
    name: 'Squelch line: up a fourth',
    role: 'bass_line',
    genre: 'Acid house',
    b: 'F2 F2 F3 F2 | G#2 F2 Eb3 F2 | F2 C3 F2 F3 | G2 G2 Bb2 B2',
    lanes: { 'filter.contour': [wave(3.5, 6, 16), wave(3.5, 7.2, 16)] },
    chain: LONG,
    notes: 'C, then F and a climb back. CNTR AMT squelches hardest in the middle of each bar.',
  },
  {
    sound: 'dmini-fifths-lead',
    name: 'Fifths lead: the answer',
    role: 'lead_line',
    genre: 'Progressive rock',
    chords: [heldThrough('G#4*1 G4*1 F4*2 D#4*1 F4*1 D4*2')],
    chain: AAAB,
    notes: 'The tune climbs three times, then comes down by step to D. No lane.',
  },
  {
    sound: 'dmini-three-note-pad',
    name: 'Three-note pad: turn to the major',
    role: 'chord_changes',
    genre: 'Ambient',
    chords: ['F3+A3+C4*4 G3+B3+D4*4 G3+C4+E4*4 G#3+B3+E4*4'],
    chain: [0, 1],
    notes:
      'Down from A minor to E minor, then F, G and C, and an E major that leads back to A minor. No lane.',
  },
  {
    sound: 'dmini-octave-organ',
    name: 'Octave organ: the turnaround',
    role: 'lead_line',
    genre: 'Garage rock',
    chords: [heldThrough('G#4*0.5 G4*0.5 F4*1 D#4*0.5 F4*0.5 D4*1')],
    chain: LONG,
    notes: 'Three bars of the riff, then a run down to D that asks for it back. No lane.',
  },
  {
    sound: 'dmini-poly-pluck',
    name: 'Poly pluck: two more chords',
    role: 'chord_stabs',
    genre: 'Synth-pop',
    rhythm: 'A3+C4+F4*2.5 G3+C4+E4*0.75 A3+D4+F4*0.75',
    chain: LONG,
    notes: 'C, D minor and G for three bars, then F, C and D minor on the same beats. No lane.',
  },
  {
    sound: 'dmini-breathy-flute',
    name: 'Breathy flute: the way down',
    role: 'lead_line',
    genre: 'New age',
    chords: [heldThrough('C5*1 E5*1 D5*2 A4*1 C5*1 G4*2')],
    chain: AAAB,
    notes: 'The phrase rises three times, and the fourth falls to a low G. No lane.',
  },

  // ── From the Model D: new songs ──
  {
    sound: 'bright-seq-arp',
    name: 'Bright arpeggio: two brighter chords',
    role: 'arp',
    genre: 'Synth-pop',
    b: 'Bb3 F4 Bb4 F4 | D5 F4 Bb4 F5 | Bb3 F4 Bb4 F4 | D5 F4 C5 Bb4 | A3 E4 A4 E4 | C#5 E4 A4 E5 | A3 E4 A4 E4 | C#5 E4 G4 A4',
    lanes: { 'contour.decay': [wave(3.2, 4.2, 32), wave(3.2, 4.8, 32)] },
    chain: AAAB,
    notes:
      'D minor and C, then B flat and A major, which pulls back to D. DECAY lets the steps ring in the middle of each part.',
  },
  {
    sound: 'tanpura-drone',
    name: 'Tanpura: the fourth string',
    role: 'held',
    genre: 'Hindustani classical',
    chords: ['C3*8', '-*1 F3*7', '-*2 C4*2 C4*2 C4*2'],
    chain: AAAB,
    notes:
      'Low tonic, fifth and octave, and once in four rounds the fifth is a fourth, as some ragas tune it. No lane.',
  },
  {
    sound: 'invaders-march',
    name: 'Invaders march: they turn round',
    role: 'bass_line',
    genre: '1970s arcade games',
    b: 'G2 . D#2 . | F2 . D2 . | D#2 . D2 . | G2 . . .',
    chain: LONG,
    notes:
      'Four thumps for three bars, then twice as many: they have reached the edge and dropped a row. No lane.',
  },

  // ── Its own: sequences ──
  {
    sound: 'dmini-round-for-three',
    name: 'Round for three: the major verse',
    role: 'lead_line',
    genre: 'Renaissance',
    chords: [
      'G#4*1 A#4*1 C5*2 A#4*1 G#4*1 G4*2 F4*1 G4*1 G#4*2 G4*1 F4*1 D4*2',
      '-*4 D#5*1 C5*1 A#4*2 -*4 C5*2 B4*2',
      'G#2*4 D#3*4 F2*4 G2*4',
    ],
    lanes: { 'filter.cutoff': [wave(-0.6, 0.8, 64), wave(-0.6, 1.4, 64)] },
    chain: [0, 1],
    notes:
      'The round enters voice by voice, then a verse in A flat comes home by F minor and G. CUTOFF walks out and back once in each.',
  },
  {
    sound: 'dmini-shuffled-deck',
    name: 'Shuffled deck: a new suit',
    role: 'bass_line',
    genre: 'Electronica',
    b: 'Bb2 F3 . Bb2 | D3 . Bb2 A3 | C3 . G3 E3 | C3 E3 . A2',
    lanes: { 'lfo.rate': [wave(4.8, 6.2, 16), wave(4.8, 6.6, 16)] },
    chain: LONG,
    notes:
      'D minor, then B flat and C. LFO RATE speeds the shuffle up and lets it settle once a bar.',
  },
  {
    sound: 'dmini-every-note-yawns',
    name: 'Every note yawns: the stretch',
    role: 'bass_line',
    genre: 'Downtempo',
    chords: [heldThrough('C3*1 E3*0.5 G3*1 F#3*0.5 E3*1 D3*1 F#3*0.5 A3*1 G3*0.5 F#3*1')],
    lanes: { 'mod.depth': [wave(4.4, 6, 32), wave(4.4, 6.6, 32)] },
    chain: AAAB,
    notes:
      'E minor, then C and D in the same lazy rhythm. MOD DEPTH opens the mouth wider in the middle of each part.',
  },
  {
    sound: 'dmini-stacked-sixteenths',
    name: 'Stacked sixteenths: the build',
    role: 'arp',
    genre: 'Trance',
    b: 'D3 D3 A3 D3 | D3 F3 D3 A3 | E3 E3 B3 E3 | E3 G#3 B3 E4',
    lanes: { 'filter.cutoff': [wave(-2, 0, 16), ramp(-2, 1.6)] },
    chain: LONG,
    notes:
      'A minor, F and G, then D and E. CUTOFF breathes for three bars and opens all the way through the fourth.',
  },
  {
    sound: 'dmini-bent-tin-clockwork',
    name: 'Bent tin clockwork: a tooth missing',
    role: 'arp',
    genre: 'Industrial electronics',
    b: 'C3 . C3 G3 | . C3 E3 . | D3 . C4 . | A3 D3 . F#3',
    lanes: { 'osc.detune': [wave(0.4, 2.2, 16), wave(0.4, 4, 16)] },
    chain: LONG,
    notes:
      'E minor, then C and D. DETUNE bends it a little in each bar and nearly breaks it in the fourth.',
  },

  // ── Its own: basses ──
  {
    sound: 'dmini-three-floors-down',
    name: 'Three floors down: the other chord',
    role: 'bass_line',
    genre: 'Dub reggae',
    chords: [heldThrough('D2*1 -*0.5 D2*0.5 F2*0.5 G2*0.5 -*1 A2*0.5 G2*0.5 E2*1 E2*0.5 E2*1.5')],
    chain: AAAB,
    notes: 'A minor three times, then D minor and E, with the rests in the same places. No lane.',
  },
  {
    sound: 'dmini-wobble-on-cue',
    name: 'Wobble on cue: change gear',
    role: 'bass_line',
    genre: 'Dubstep',
    chords: [heldThrough('C3*3 D3*1 B2*2 D#3*2')],
    lanes: {
      'lfo.rate': [
        moves({ 0: 5.32, 14: 5.32, 16: 4.46, 22: 4.46, 24: 6.18, 30: 6.18, 31: 5.32 }),
        moves({ 0: 4.46, 10: 4.46, 12: 5.32, 14: 5.32, 16: 6.18, 30: 6.18, 31: 5.32 }),
      ],
    },
    chain: AAAB,
    notes:
      'E, G and D, then C and B. LFO RATE changes gear between one, two and four wobbles to the beat, a little before the note each time.',
  },
  {
    sound: 'dmini-undertow',
    name: 'Undertow: further out',
    role: 'bass_line',
    genre: 'Dark ambient',
    chords: ['D2*4 A#2*2 E2*2'],
    lanes: { 'osc.detune': [wave(0.8, 1.6, 32), wave(0.8, 2.4, 32)] },
    chain: AAAB,
    notes: 'A, F and G, then D, B flat and E. DETUNE quickens the tide and slows it again.',
  },
  {
    sound: 'dmini-grit-under-the-nails',
    name: 'Grit under the nails: dig in',
    role: 'bass_line',
    genre: 'Electro-funk',
    b: 'C2 . C2! . | . C3 . Bb2 | D2 . . D3 | . F2 F#2 F3',
    lanes: { 'mix.noise': [wave(1.5, 4.5, 16), wave(1.5, 6, 16)] },
    chain: LONG,
    notes:
      'G for three bars, then C, D and a climb. NOISE rubs the dirt in half way through each bar.',
  },

  // ── Its own: leads ──
  {
    sound: 'dmini-finger-trills',
    name: 'Finger trills: the long one',
    role: 'lead_line',
    genre: 'Jazz fusion',
    chords: [heldThrough('F4*0.5 A4*0.5 C5*1 B4*0.5 A4*0.5 G#4*1 B4*0.5 D5*0.5 E5*3')],
    lanes: {
      '@wheel': [
        moves({ 0: 0, 5: 0, 7: 0.0833, 11: 0.0833, 12: 0, 17: 0, 19: 0.0833, 23: 0.0833, 24: 0 }),
        moves({ 0: 0, 21: 0, 24: 0.0833, 30: 0.0833, 31: 0 }),
      ],
    },
    chain: AAAB,
    notes:
      'Trills on the two long notes of the phrase, then a climb to one long trill on E. The mod wheel brings each in after the note has started.',
  },
  {
    sound: 'dmini-twin-leads',
    name: 'Twin leads: the last climb',
    role: 'lead_line',
    genre: 'Classic rock',
    chords: [
      heldThrough(
        'C4+E4*0.5 D4+F#4*0.5 E4+G4*1.5 D4+F#4*0.5 C4+E4*1 D4+F#4*0.5 F#4+A4*0.5 A4+C5*0.5 B4+D#5*2.5'
      ),
    ],
    chain: AAAB,
    notes: 'E minor three times, then C and D up to a held pair over B. No lane.',
  },
  {
    sound: 'dmini-held-breath',
    name: 'Held breath: let it go',
    role: 'lead_line',
    genre: 'Film score',
    chords: [heldThrough('C5*2.5 B4*0.5 A4*1 G#4*4')],
    lanes: {
      '@wheel': [
        moves({ 0: 0, 5: 0, 8: 0.02, 10: 0, 21: 0, 24: 0.025, 26: 0 }),
        moves({ 0: 0, 5: 0, 8: 0.025, 10: 0, 20: 0, 27: 0.035, 31: 0 }),
      ],
    },
    chain: AAAB,
    notes:
      'Each long note stands still before the mod wheel makes it tremble, and part B ends on one that trembles most.',
  },

  // ── Its own: plucks ──
  {
    sound: 'dmini-double-stops',
    name: 'Double stops: over to C',
    role: 'chord_changes',
    genre: 'Bluegrass',
    chords: [
      'C4+E4*0.5 C4+G4*0.5 C4+E4*0.5 C4+D4*0.5 G3+E4*0.5 G3+C4*0.5 G3+E4*1 F#3+D4*0.5 A3+D4*0.5 C4+F#4*0.5 A4*0.5 F#3+C4*0.5 A3+D4*0.5 G3+B3*1',
    ],
    chain: AAAB,
    notes: 'G for three rounds, then C and D, and home. No lane.',
  },
  {
    sound: 'dmini-rusty-music-box',
    name: 'Rusty music box: the lid closes',
    role: 'lead_line',
    genre: 'Horror film score',
    chords: ['D5*0.5 F5*0.5 B5*1 A5*0.5 F5*0.5 D5*1 C5*0.5 E5*0.5 A5*1 G#5*0.5 F5*0.5 E5*1'],
    lanes: { 'mod.depth': [wave(0.8, 1.8, 32), wave(1.2, 2.6, 32)] },
    chain: AAAB,
    notes:
      'A sweet tune in C, then B diminished and A minor. MOD DEPTH bends the teeth further as each part goes on.',
  },
  {
    sound: 'dmini-open-strings',
    name: 'Open strings: across the room',
    role: 'lead_line',
    genre: 'Neo-classical',
    chords: ['G4*1.5 F4*0.5 D4*1 A#3*1 C4*1.5 A3*0.5 D4*2'],
    lanes: { 'contour.decay': [wave(5.4, 6.4, 32), wave(5.4, 6.8, 32)] },
    chain: AAAB,
    notes:
      'The tune sinks three times, and the fourth starts from the top. DECAY makes the hall larger and smaller.',
  },

  // ── Its own: keys, pads and a drone ──
  {
    sound: 'dmini-small-hours',
    name: 'Small hours: one more',
    role: 'chord_changes',
    genre: 'Neo-soul',
    chords: [
      'F2*2 E3*2 A2*2 A2*2',
      '-*0.5 E3+A3*0.5 -*0.5 E3+A3*0.5 -*0.5 G#3+D4*1.5 -*0.5 G3+C4*0.5 -*0.5 G3+C4*0.5 -*0.5 G3+C#4*1.5',
    ],
    lanes: { 'filter.contour': [wave(2.8, 4, 32), wave(2.8, 4.6, 32)] },
    chain: AAAB,
    notes:
      'D minor, G, C and A, then F, E and A minor, turning major to go round again. CNTR AMT is the weight of the hand.',
  },
  {
    sound: 'dmini-pocket-fairground',
    name: 'Pocket fairground: the second tune',
    role: 'chord_changes',
    genre: 'Fairground organ',
    chords: [
      'F3*1 A4+C5*1~0.5 A4+C5*1~0.5 C4*1 G4+E5*1~0.5 G4+E5*1~0.5 D4*1 F#4+C5*1~0.5 F#4+A4*1~0.5 G3*1 F4+B4*1~0.5 D4+G4*1~0.5',
    ],
    chain: [0, 1],
    notes: 'Once round in C, then F, C, D and G to send it round again. No lane.',
  },
  {
    sound: 'dmini-slow-lungs',
    name: 'Slow lungs: the second breath',
    role: 'chord_changes',
    genre: 'Ambient',
    chords: ['F3*8', '-*2 C4*6', '-*4 A4*2 G4*2'],
    lanes: { 'mod.depth': [wave(3.8, 5.2, 32), wave(3.8, 6, 32)] },
    chain: AAAB,
    notes:
      'A minor gathers a note at a time, then F does. MOD DEPTH makes the breaths deeper as the chord fills.',
  },
  {
    sound: 'dmini-one-key-cathedral',
    name: 'One-key cathedral: the far aisle',
    role: 'ambient',
    genre: 'New age',
    chords: ['F4*3 G4*1 A4*2 G4*2 C4*3 E4*1 D4*4'],
    lanes: { 'filter.cutoff': [wave(-1.2, 0, 64), wave(-1.2, 0.8, 64)] },
    chain: [0, 1],
    notes:
      'The tune goes down from D and back, then up to A and home. CUTOFF is the light: it comes and goes once in each part.',
  },
  {
    sound: 'dmini-northern-lights',
    name: 'Northern lights: the lower sky',
    role: 'chord_changes',
    genre: 'Ambient',
    chords: ['D4*4 F4*4', 'G3*2 A3*2 A3*2 C4*2'],
    lanes: { 'osc.detune': [wave(0.3, 0.9, 32), wave(0.3, 1.6, 32)] },
    chain: AAAB,
    notes:
      'The top line holds E while the lower one climbs towards it, then the held note moves too. DETUNE ripples the curtain.',
  },
  {
    sound: 'dmini-two-hums',
    name: 'Two hums: a tone lower',
    role: 'held',
    genre: 'Minimalism',
    chords: ['C3*16'],
    lanes: { 'osc.detune': [wave(0.1, 0.8, 64), wave(0.1, 1.2, 64)] },
    chain: [0, 1],
    notes: 'D for sixteen beats, then C. DETUNE eases the oscillators apart and back together.',
  },

  // ── Its own: percussion and effects ──
  {
    sound: 'dmini-biscuit-tin',
    name: 'Biscuit tin: the other lid',
    role: 'percussive',
    genre: 'Post-punk',
    b: 'D4 . D4 G4 | . D4 . . | F4 . D4 A4 | G4 C5 D5 C5',
    lanes: { 'contour.decay': [wave(2.4, 3.6, 16), wave(2.4, 4.2, 16)] },
    chain: LONG,
    notes:
      'A broken rhythm for three bars, then a busier one with a run at the end. DECAY goes from tap to clang and back in each bar.',
  },
  {
    sound: 'dmini-storm-door',
    name: 'Storm door: two gusts',
    role: 'held',
    genre: 'Radio drama',
    chords: ['C3*16'],
    lanes: {
      'filter.cutoff': [
        moves({ 0: -1.4, 10: -0.4, 16: 1, 34: -1.2, 44: -0.6, 63: -1.4 }),
        moves({ 0: -1.4, 6: 1.5, 12: 0.4, 18: 1.2, 44: -1.6, 63: -1.4 }),
      ],
    },
    chain: [0, 1],
    notes:
      'One long gust with a small one after it, then a double one that rattles the door. CUTOFF is the wind: quick up, slow down.',
  },
  {
    sound: 'dmini-somebody-at-the-door',
    name: 'Somebody at the door: they try again',
    role: 'held',
    genre: 'Domestic sound effects',
    chords: ['C5*2~2 C5*2~2 G4*2~2'],
    chain: [0, 1],
    notes: 'Two polite rings, then three with no pause between them, the last one low. No lane.',
  },
  {
    sound: 'dmini-red-alert',
    name: 'Red alert: all decks',
    role: 'held',
    genre: 'Science-fiction television',
    chords: ['D4*4 F4*4'],
    lanes: { 'lfo.rate': [wave(3.6, 4.4, 32), ramp(3.6, 5)] },
    chain: AAAB,
    notes:
      'A and C, then D and F. LFO RATE eases off after each alarm until part B, where it only gets faster.',
  },
  {
    sound: 'dmini-numbers-station',
    name: 'Numbers station: the other frequency',
    role: 'lead_line',
    genre: 'Shortwave radio',
    chords: ['A4+B4*3 C5+D#5*1 G4+A#4*2 A4+A#4*2'],
    lanes: { 'mod.depth': [wave(2.4, 4.4, 32), wave(2.4, 5.5, 32)] },
    chain: AAAB,
    notes:
      'Pairs of close notes, then lower pairs. MOD DEPTH loses the signal in the middle of each part and finds it again.',
  },
  {
    sound: 'dmini-generator-room',
    name: 'Generator room: full load',
    role: 'held',
    genre: 'Industrial sound design',
    chords: ['F2*8 D#2*4 C#2*4'],
    lanes: { 'lfo.rate': [wave(5.8, 7.6, 64), wave(5.8, 8.6, 64)] },
    chain: [0, 1],
    notes:
      'D, B flat and C, then F and two steps down. LFO RATE runs the engine up to speed and lets it slow.',
  },
  {
    sound: 'dmini-robot-gossip',
    name: 'Robot gossip: the reply',
    role: 'lead_line',
    genre: 'Science-fiction film',
    chords: [
      heldThrough(
        'G4*1 -*0.5 A4*0.25 A4*0.25 G4*0.5 E5*1.5 -*1 C5*0.25 D5*0.25 E5*0.25 G5*0.25 C5*2'
      ),
    ],
    lanes: { 'mod.depth': [wave(4.5, 7, 32), wave(4.5, 8, 32)] },
    chain: AAAB,
    notes:
      'One of them talks for three rounds and the other answers. MOD DEPTH is how worked up they are getting.',
  },
];
