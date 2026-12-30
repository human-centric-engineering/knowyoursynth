/**
 * The Take 5's songs (`f-library-blueprint` t-517): part A is each sound's own riff, part B answers it, and the lanes
 * are controls its lesson says to turn. After an edit: `npx tsx scripts/app/sounds/write-songs.ts take-5`.
 */
import { moves, wave, type Lane } from '@/scripts/app/sounds/lane-kit';
import { heldThrough, type RiffSong } from '@/scripts/app/sounds/riff-songs';

/** For a riff of two bars: three times round, then the answer. */
const AAAB = [0, 0, 0, 1];
/** For a one-bar riff: eight bars of it. */
const LONG = [0, 0, 0, 1, 0, 0, 0, 1];
/** For a four-bar riff. */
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

export const SONGS: RiffSong[] = [
  // ── The organ gate ──
  {
    sound: 't5-click-organ',
    name: 'Key-click organ: the four chord',
    role: 'chord_stabs',
    genre: 'Gospel',
    rhythm:
      'A#3+D4+F4+G#4*0.75 A#3+D4+F4+G#4*0.75 C4+D#4+G4+A#4*0.5 D4+F4+G#4+A#4*1 C4+E4+G4+A#4*0.5 C4+E4+G4+A#4*0.5',
    lanes: swell('fx.time', 3, 6, 7.4),
    chain: LONG,
    notes:
      'F seventh, then B flat and C. TIME takes the speaker from slow to fast in the middle of each part, and back.',
  },
  {
    sound: 't5-chiff-pipes',
    name: 'Chapel pipes: the second line',
    role: 'chord_changes',
    genre: 'Baroque',
    chords: [
      'E2+B2+G3*2 A2+E3+C4*2 D3+A3*2 G2+D3+B3*2',
      'B4*1 A4*0.5 G4*0.5 C5*1 A4*1 F#4*0.5 G4*0.5 A4*1 G4*2',
    ],
    lanes: swell('osc1.shape', 1.5, 2.6, 4),
    chain: AAAB,
    notes:
      'G to D, then E minor, A minor, D and home. SHAPE draws a reed stop out slowly and pushes it back.',
  },
  {
    sound: 't5-talking-organ',
    name: 'Talking organ: what did you say',
    role: 'chord_stabs',
    genre: 'Psychedelic soul',
    chords: [
      'A3+C4+E4*0.5~0.4 -*0.5 A3+C4+E4*0.75~0.6 G3+C4+D4*0.75~0.6 B3+D#4+F#4*1~0.8 -*0.5',
      '-*3 A4*0.5~0.4 F#4*0.5~0.4',
    ],
    lanes: swell('vcf.cutoff', 4.4, 5.2, 6.4),
    chain: LONG,
    notes: 'E minor, then A minor and B. CUTOFF changes the word from “you” to “yeah”.',
  },
  // ── An LFO in every voice ──
  {
    sound: 't5-five-dice',
    name: 'Five dice: the house wins',
    role: 'chord_changes',
    genre: 'Electronica',
    chords: ['G2+D3+A#3+D4+F4*8 C3+G3+A#3+D4+E4*4 A2+E3+G3+C#4+F4*4'],
    lanes: build('vcf.resonance', 3.8, 5, 6.6),
    chain: AB,
    notes:
      'D minor, B flat and A minor, then G minor, C and an A that wants to go back. RESONANCE makes the blinks wetter.',
  },
  {
    sound: 't5-crickets',
    name: 'Field of crickets: a storm somewhere',
    role: 'ambient',
    genre: 'Ambient',
    chords: ['C4+G4*4 B3+F#4*4', '-*1 E5*3 -*1 D#5*3', '-*2.5 B4*1.5 -*2.5 A4*1.5'],
    lanes: swell('lfo2.freq', 6.3, 6.9, 7.5),
    chain: AAAB,
    notes:
      'E minor and D, then C and a B seventh. LFO 2 FREQUENCY quickens the trills as the air warms.',
  },
  {
    sound: 't5-uneven-tides',
    name: 'Uneven tides: the moon moves',
    role: 'chord_changes',
    genre: 'Minimalism',
    chords: ['F2+C3+G3+A3*8 G2+D3+A3+B3*8', '-*4 C4*4 -*4 E4*4'],
    lanes: build('lfo2.freq', 4.5, 5.1, 5.9),
    chain: AB,
    notes:
      'C and A minor, then F and G, a fifth note joining halfway each time. LFO 2 FREQUENCY brings the waves in faster.',
  },
  // ── SHAPE ridden by hand ──
  {
    sound: 't5-warm-pad',
    name: 'Warm pad: curtains open',
    role: 'chord_changes',
    genre: 'Film score',
    chords: [
      'D3+A3+C4*4 E3+B3+D4*4 F2+C3+A3*4 G2+D3+C4*4',
      'F4*3 E4*1 G4*3 B4*1 C5*2 A4*2 D4*2 F4*2',
    ],
    lanes: build('osc1.shape', 4, 5, 6.4),
    chain: AB,
    notes:
      'C, A minor, F and G, then climbing from D minor. SHAPE goes from round to reedy over the eight bars.',
  },
  {
    sound: 't5-sub-bass',
    name: 'Sub bass: under the road',
    role: 'bass_line',
    genre: 'Synthwave',
    b: 'G#1 . G#1 . | G#2 . G#1 . | A#1 . A#1 . | A#2 . C2 . | F1 . F1 . | F2 . F1 . | G1 . . . | B1 . . .',
    lanes: swell('osc1.shape', 6.6, 7.5, 8.6),
    chain: AAAB,
    notes: 'C minor, then A flat, B flat, F and G. SHAPE hollows the wave and thins it again.',
  },
  {
    sound: 't5-velocity-pluck',
    name: 'Pluck: second time brighter',
    role: 'lead_line',
    genre: 'Pop',
    b: 'A4 . . . | F4 . C5 . | A4 . . B4 | D5 . . . | G4 . C5 . | E5 . D5 . | B4 . . . | D5 . G4 .',
    lanes: swell('osc1.shape', 5.4, 6.4, 8),
    chain: AAAB,
    notes: 'C and A minor, then F, G and home by way of B. SHAPE thins the string in the middle.',
  },
  {
    sound: 't5-cars-vox',
    name: 'Machine choir: the windows up',
    role: 'chord_changes',
    genre: 'New wave',
    chords: ['G2+D3*2 F2+C3*2 D#3+A#3*2 A2+E3*2', 'A#3*1 D4*1 C4*2 G4*1 F4*1 E4*1 C#4*1'],
    lanes: swell('osc1.shape', 7.6, 8.4, 9.2),
    chain: AAAB,
    notes:
      'D minor, C and B flat, then G minor, F, E flat and A. SHAPE narrows the voices until they are nearly gone.',
  },
  {
    sound: 't5-faltermeyer-lead',
    name: 'Detective lead: down the alley',
    role: 'lead_line',
    genre: 'Synth-pop',
    b: 'C#4 . . F4 | . C#4 C#4 G#4 | . F4 . D#4 | . D#4 . . | A#4 . G4 D#4 | . A#4 . G4 | . C5 . G4 | E4 . . .',
    lanes: swell('osc1.shape', 6.8, 7.6, 8.8),
    chain: AAAB,
    notes:
      'F minor, then D flat, E flat and a C to turn on. SHAPE makes the lead more nasal as it runs.',
  },
  {
    sound: 't5-zawinul-lead',
    name: 'Fusion lead: the bridge',
    role: 'lead_line',
    genre: 'Jazz fusion',
    chords: [heldThrough('E5*0.5 D5*0.5 C5*1 B4*1 A4*0.5 C5*0.5 B4*1 F#4*1 G4*2')],
    lanes: swell('osc1.shape', 7, 8, 9),
    chain: AAAB,
    notes:
      'G, then from E down and home the long way. SHAPE goes from a saxophone to an oboe and back.',
  },
  {
    sound: 't5-baroque-oboe',
    name: 'Oboe: the slow movement',
    role: 'lead_line',
    genre: 'Baroque',
    chords: [heldThrough('G5*1 F5*0.5 E5*0.5 D5*1 E5*0.5 F5*0.5 D5*1 B4*1 C5*2')],
    lanes: swell('osc1.shape', 8.4, 9, 9.5),
    chain: AAAB,
    notes: 'C, then from the G and home. SHAPE squeezes the reed on the long notes.',
  },
  {
    sound: 't5-chiptune-lead',
    name: 'Chiptune: the castle',
    role: 'lead_line',
    genre: 'Chiptune',
    chords: [
      'A5*0.5 E5*0.5 C5*0.5 A4*0.5 B4*0.5 C5*0.5 E5*1~0.9 F5*0.5 C5*0.5 A4*0.5 F4*0.5 G4*0.5 B4*0.5 D5*1~0.9',
    ],
    lanes: swell('osc1.shape', 7.8, 8.6, 9.5),
    chain: AAAB,
    notes:
      'C and D minor, then A minor, F and G. SHAPE changes the chip’s pulse, as the games did.',
  },
  {
    sound: 't5-scarlatti-harpsichord',
    name: 'Harpsichord: the answer in the left hand',
    role: 'lead_line',
    genre: 'Baroque',
    b: 'D5 . C5 . | A#4 . A4 . | G4 . A4 . | C#5 . E5 .',
    chain: LONG,
    notes:
      'Up D minor, then back down it to the seventh that leads home. No lane: a harpsichord has no swell.',
  },
  {
    sound: 't5-highland-pipes',
    name: 'Pipes: the second part',
    role: 'lead_line',
    genre: 'Highland pipes',
    chords: ['A2+A3*8', 'E5*1 F#5*0.5 E5*0.5 C#5*1 A4*1 B4*0.5 C#5*0.5 D5*1 B4*1 G4*1'],
    chain: AAAB,
    notes:
      'The tune from its low A, then from the E above it, over the same drones. No lane: a chanter has one tone.',
  },
  // ── FM ──
  {
    sound: 't5-fm-bells',
    name: 'FM bells: the lower peal',
    role: 'lead_line',
    genre: 'Synth-pop',
    chords: ['A4*1 C5*1 F5*1 A5*2 G5*1 D5*2'],
    lanes: swell('mix.osc2', 3.2, 4.4, 5.6),
    chain: AAAB,
    notes: 'C, then F and G. OSC 2 is the FM depth here, so the bells harden and soften.',
  },
  {
    sound: 't5-fm-slap-bass',
    name: 'Slap bass: thumb and finger',
    role: 'bass_line',
    genre: 'Synth-funk',
    b: 'F1 . F1 F2 | . . F1 G#1 | A#1 . C2 . | D2 . F2 .',
    lanes: swell('mix.osc2', 4.2, 5.2, 6.4),
    chain: LONG,
    notes: 'C minor, then F and a climb back. OSC 2, the FM depth, slaps harder.',
  },
  {
    sound: 't5-steelpan',
    name: 'Steelpan: the road march',
    role: 'lead_line',
    genre: 'Calypso',
    b: 'F5 . A5 . | C6 . A5 G5 | . . F5 . | A5 . G5 . | . . B4 . | D5 . . . | G5 . F5 . | D5 . . .',
    chain: AAAB,
    notes: 'C, then F and G with the same skip. No lane.',
  },
  {
    sound: 't5-elfman-glock',
    name: 'Glockenspiel: snow again',
    role: 'lead_line',
    genre: 'Film score',
    chords: [heldThrough('A5*0.5 G5*0.5 E5*0.5 C5*0.5 F5*1 A5*1 B5*1 D5*1 G5*2')],
    chain: AAAB,
    notes: 'C, then A minor, F and G. No lane.',
  },
  {
    sound: 't5-music-box',
    name: 'Music box: the dancer turns',
    role: 'arp',
    genre: 'Music box',
    chords: ['A5*0.5 C6*0.5 F6*0.5 C6*0.5 B5*0.5 G5*0.5 D6*1'],
    lanes: swell('voice.vintage', 2.4, 4, 6),
    chain: LONG,
    notes: 'C, then F and G. VINTAGE lets the comb go out of tune and come back.',
  },
  {
    sound: 't5-gamelan-gong',
    name: 'Gong: the long cycle',
    role: 'percussive',
    genre: 'Gamelan',
    chords: ['C3*4~3.5 A2*4~3.5'],
    lanes: swell('mix.osc2', 4.2, 5, 6.2),
    chain: AAAB,
    notes: 'G and D, then C and A. OSC 2, the FM depth, is how hard the mallet is.',
  },
  // ── Envelope 1 on one oscillator ──
  {
    sound: 't5-sync-lead',
    name: 'Sync lead: over the fence',
    role: 'lead_line',
    genre: 'New wave',
    chords: [heldThrough('C5*0.5 D5*0.5 E5*1 G5*0.5 F#5*0.5 E5*1 D5*1 B4*1 D5*0.5 E5*1.5')],
    lanes: swell('env1.decay', 4.8, 5.6, 6.6),
    chain: AAAB,
    notes: 'E minor, then higher and round. ENV 1 DECAY makes each tear longer.',
  },
  {
    sound: 't5-sync-stab',
    name: 'Sync stab: last bar',
    role: 'chord_stabs',
    genre: 'Hard rock',
    rhythm: 'C3+G3+C4*1.5 D3+A3+D4*1.5 B2+F#3+B3*1',
    lanes: swell('env1.decay', 4.4, 5.2, 6.4),
    chain: LONG,
    notes: 'E, G and A, then C, D and B. ENV 1 DECAY stretches the last tear.',
  },
  {
    sound: 't5-computer-world-fm',
    name: 'Talking metal: reply',
    role: 'arp',
    genre: 'Electro',
    b: 'G#2 . G#2 . | D#3 . G#2 . | A#2 . . . | G3 . . .',
    lanes: swell('env1.decay', 4, 5, 6.2),
    chain: LONG,
    notes: 'C minor, then A flat and B flat. ENV 1 DECAY makes the machine finish its words.',
  },
  // ── Its own effect, played ──
  {
    sound: 't5-rotary-organ',
    name: 'Rotary organ: brakes off',
    role: 'chord_changes',
    genre: 'Rock',
    rhythm: 'G#3+C4+D#4*2 A#3+D4+F4*2 D#3+G3+A#3*2 G3+B3+D4*2',
    lanes: swell('fx.time', 2.5, 6.4, 7.5),
    chain: AAAB,
    notes:
      'C, B flat, F and G, then A flat, B flat, E flat and G. TIME switches the speaker from slow to fast in the middle, and back.',
  },
  {
    sound: 't5-reggae-bubble',
    name: 'Organ bubble: the turn',
    role: 'chord_stabs',
    genre: 'Reggae',
    rhythm: '-*0.5 D3+F3+A3*2 E3+G#3+B3*1.5',
    lanes: swell('fx.time', 2.4, 5.8, 7),
    chain: LONG,
    notes:
      'A minor, then D minor and E in the same bubble. TIME switches the speaker to fast in the middle of the bar, and back.',
  },
  {
    sound: 't5-ponty-violin',
    name: 'Fusion violin: open road',
    role: 'lead_line',
    genre: 'Jazz fusion',
    chords: [heldThrough('C6*1 B5*0.5 A5*0.5 G5*1 F#5*0.5 G5*0.5 A5*1.5 F#5*0.5 E5*2')],
    chain: AAAB,
    notes: 'E minor, then down from C and round to the same E. No lane.',
  },
  {
    sound: 't5-radio-lead',
    name: 'Old radio: between stations',
    role: 'lead_line',
    genre: '1930s swing',
    chords: [heldThrough('A5*1 G5*0.5 F5*0.5 D5*1 F5*1 E5*1 G4*1 C5*2')],
    lanes: swell('fx.time', 4.8, 5.8, 7),
    chain: AAAB,
    notes: 'C, then down from A and home. TIME moves the high-pass, as if the dial had slipped.',
  },
  {
    sound: 't5-hip-hop-keys',
    name: 'Lo-fi keys: side B',
    role: 'chord_changes',
    genre: 'Lo-fi hip hop',
    chords: [
      'A#2+D3+F3+A3*2 A2+C3+E3+G3*2 G2+A#2+D3+F3*2 A2+C#3+E3+G3*2',
      'D4*1.5 F4*0.5 E4*2 A#3*1.5 D4*0.5 C#4*2',
    ],
    lanes: swell('voice.vintage', 3, 4.6, 6.4),
    chain: AAAB,
    notes:
      'D minor, C, A minor and B, then B flat, A minor, G minor and A. VINTAGE warps the record.',
  },
  // ── Arpeggios ──
  {
    sound: 't5-bbd-arp',
    name: 'Echoing arpeggio: over the water',
    role: 'arp',
    genre: 'Synth-pop',
    chords: ['D3+F3+A3*4 E3+G#3+B3*4'],
    lanes: swell('vcf.resonance', 3.4, 4.6, 6),
    chain: AAAB,
    notes: 'A minor and F, then D minor and E. RESONANCE sharpens the drops.',
  },
  {
    sound: 't5-harp-gliss',
    name: 'Harp glissando: the page turns',
    role: 'arp',
    genre: 'Classical',
    chords: ['D3+F#3+A3+C4*4'],
    chain: LONG,
    notes: 'C, then a D seventh that asks a question. No lane: the pedals are set.',
  },
  {
    sound: 't5-einstein-organ',
    name: 'Organ arpeggio: count again',
    role: 'arp',
    genre: 'Minimalism',
    chords: ['G3+C4+E4*4 G3+B3+D4*4'],
    chain: AAAB,
    notes: 'A minor and F, then C and G. No lane: the counting is the piece.',
  },
  // ── Leads ──
  {
    sound: 't5-unison-lead',
    name: 'Unison lead: the solo',
    role: 'lead_line',
    genre: 'Hard rock',
    chords: [heldThrough('G5*1 E5*0.5 D5*0.5 C5*1 D5*1 F5*1 E5*0.5 D5*0.5 E5*2')],
    lanes: swell('drive.amount', 2.6, 3.6, 5),
    chain: AAAB,
    notes: 'A minor, then from the top and held on E. DRIVE leans into the amplifier.',
  },
  {
    sound: 't5-morricone-whistle',
    name: 'Whistler: high noon',
    role: 'lead_line',
    genre: 'Western soundtrack',
    chords: [heldThrough('G5*1 C6*1 G5*1 C6*1 A5*1 E5*1 D5*2')],
    chain: AAAB,
    notes: 'D minor, then C, A minor and home to D. No lane: nobody moves.',
  },
  {
    sound: 't5-handel-trill',
    name: 'Two-voice trill: the cadence',
    role: 'lead_line',
    genre: 'Baroque',
    chords: ['E5*2 F5*2 D5*2 B4*2'],
    chain: AAAB,
    notes: 'C, then up to F and down to the note before home. No lane.',
  },
  // ── Basses ──
  {
    sound: 't5-wobble-bass',
    name: 'Wobble bass: half time',
    role: 'bass_line',
    genre: 'Dubstep',
    chords: [heldThrough('D#2*4 D2*2 F#1*2')],
    lanes: {
      'lfo1.freq': [
        along([
          [0, 5.4],
          [0.4, 4.4],
          [0.6, 4.4],
          [1, 5.4],
        ]),
        along([
          [0, 5.4],
          [0.4, 6.8],
          [0.65, 6.8],
          [1, 5.4],
        ]),
      ],
    },
    chain: AAAB,
    notes:
      'G minor, B flat and F, then E flat, D and F sharp. LFO 1 FREQUENCY slows the wobble, then doubles it.',
  },
  {
    sound: 't5-italo-bass',
    name: 'Italo octaves: the coast road',
    role: 'bass_line',
    genre: 'Italo disco',
    b: 'D2 . D3 . | D2 . D3 . | D2 . D3 . | D2 . D3 . | F1 . F2 . | F1 . F2 . | E1 . E2 . | G#1 . G#2 .',
    lanes: swell('vcf.resonance', 1.6, 3.2, 5),
    chain: AAAB,
    notes: 'A minor, F and G, then D minor, F and E. RESONANCE bubbles up.',
  },
  // ── Pads, strings and brass ──
  {
    sound: 't5-vienna-pad',
    name: 'Cold strings: the empty square',
    role: 'chord_changes',
    genre: 'New wave',
    chords: [
      'C3+G3+C4*4 A#2+F3+A#3*4 A2+E3+A3*4 D3+F#3+A3*4',
      'D#4*1.5 G4*2.5 D4*1.5 F4*2.5 C#4*1.5 E4*2.5 C4*2 F#4*2',
    ],
    chain: AB,
    notes: 'G down to D, then C minor, B flat, A and D again. No lane.',
  },
  {
    sound: 't5-strobe-pad',
    name: 'Slow pad: before it drops',
    role: 'chord_changes',
    genre: 'Progressive house',
    chords: ['A2+E3*8 B2+F#3*8', '-*2 C#4*6 -*2 D#4*6', '-*4 G#4*4 -*4 F#4*4'],
    lanes: build('vcf.resonance', 0, 2, 4.4),
    chain: AB,
    notes: 'E and C sharp minor, then A and B. RESONANCE rises so slowly that you notice it late.',
  },
  {
    sound: 't5-alpert-trumpet',
    name: 'Bright trumpet: across the square',
    role: 'lead_line',
    genre: 'Jazz-pop',
    chords: [heldThrough('F5*0.5 D#5*0.5 D5*1 C5*1 A#4*0.5 C5*0.5 D5*1 A4*1 A#4*2')],
    chain: AAAB,
    notes: 'C minor, then from F down to B flat, where it can rest. No lane.',
  },
  // ── Wind ──
  {
    sound: 't5-swing-clarinet',
    name: 'Clarinet: the second chorus',
    role: 'lead_line',
    genre: 'Swing',
    chords: [heldThrough('D#5*0.5 G5*0.5 A#5*1 G5*0.5 F5*0.5 D#5*1 E5*0.5 G5*0.5 F5*1 D5*2')],
    chain: AAAB,
    notes: 'B flat, then E flat, a passing E, and home. No lane.',
  },
  {
    sound: 't5-pan-pipes',
    name: 'Pan pipes: the high meadow',
    role: 'lead_line',
    genre: 'Andean',
    chords: [heldThrough('G5*1.5 E5*0.5 D5*1 C5*1 E5*0.5 D5*0.5 C5*1 A4*2')],
    chain: AAAB,
    notes: 'A minor, then from the high G back down to it. No lane.',
  },
  {
    sound: 't5-toots-harmonica',
    name: 'Harmonica: last tram',
    role: 'lead_line',
    genre: 'Jazz',
    chords: [heldThrough('G#5*1 G5*0.5 F5*0.5 D#5*1 F5*1 D5*1 B4*1 C5*2')],
    lanes: swell('mix.noise', 0.8, 1.6, 2.6),
    chain: AAAB,
    notes:
      'C minor, then A flat falling through G and home. NOISE lets more breath through the reeds.',
  },
  // ── Plucks and keys ──
  {
    sound: 't5-musette-accordion',
    name: 'Accordion: round the floor',
    role: 'chord_changes',
    genre: 'Musette',
    chords: [
      'F#3+A3+D4*1 -*3 G#3+B3+E4*1 -*3',
      '-*1 F#5*0.5 E5*0.5 D5*1 A4*1 -*1 G#4*0.5 B4*0.5 E5*2',
    ],
    chain: AAAB,
    notes: 'A and E, then D and E. No lane: the bellows do the work.',
  },
  {
    sound: 't5-koto',
    name: 'Koto: leaves on it',
    role: 'lead_line',
    genre: 'Japanese traditional',
    chords: [heldThrough('E5*0.5 F5*0.5 A5*1 F5*1 E5*0.5 C5*0.5 B4*1 C5*1 A4*2')],
    chain: AAAB,
    notes: 'The five-note scale from A, then from E and back down. No lane.',
  },
  {
    sound: 't5-bossa-guitar',
    name: 'Nylon guitar: the shade',
    role: 'chord_stabs',
    genre: 'Bossa nova',
    rhythm: 'F3+A3+D4+F4*2 E3+G3+C#4+E4*2',
    chain: LONG,
    notes: 'A minor and E seventh, then D minor and an A that leans back. No lane.',
  },
  {
    sound: 't5-conga',
    name: 'Conga: the open hand',
    role: 'percussive',
    genre: 'Afro-Cuban',
    b: 'D4 . A3 A3 | D4 . A3 . | G3 . A3 . | D4 . D4 .',
    chain: LONG,
    notes: 'The low drum leads, then the high one answers. No lane.',
  },
  // ── Two controls on one voice, FM that moves, and Envelope 1 on one thing ──
  {
    sound: 't5-tearing-tide',
    name: 'Tearing tide: further out',
    role: 'chord_changes',
    genre: 'Ambient',
    chords: ['A#2+F3*8 G2+D3*4 A2+E3*4', '-*2 D4*3 F4*3 -*1 A#4*3 -*1 C#5*3'],
    lanes: build('lfo2.amt', 2.8, 3.8, 4.8),
    chain: AB,
    notes:
      'D minor, F and E minor, then B flat, G minor and an A that wants to go home. LFO 2 AMOUNT tears wider all the way.',
  },
  {
    sound: 't5-five-mouths',
    name: 'Five mouths: the second reading',
    role: 'chord_changes',
    genre: 'Vocal ambient',
    chords: ['F2+C3*4 E2+B2*4 D3+A3*4 G2+D3*4', 'A3*2 C4*2 B3*2 D4*2 F4*2 E4*2 D4*2 B3*2'],
    lanes: build('vcf.cutoff', 4.5, 5.1, 5.9),
    chain: AB,
    notes:
      'C, A minor, F and G, then F, E minor, D minor and G. CUTOFF opens the mouths a little more each bar.',
  },
  {
    sound: 't5-melting-glass',
    name: 'Melting glass: by the window',
    role: 'lead_line',
    genre: 'Electronica',
    chords: ['F#4*1 A4*1 D5*0.5 E5*1.5 D#5*1 B4*1 F#4*0.5 A4*1.5', 'D3*4 B2*4'],
    lanes: swell('env1.decay', 4.8, 5.8, 6.8),
    chain: AAAB,
    notes: 'E minor and C, then D and a B seventh. ENV 1 DECAY makes the glass slower to set.',
  },
  {
    sound: 't5-two-bells',
    name: 'Two bells: the other tower',
    role: 'lead_line',
    genre: 'Experimental electronica',
    chords: ['F4*1.5 C5*0.5 A4*1 E5*1 G#4*1.5 B4*0.5 D5*2', 'F3*4 E3*4'],
    lanes: swell('lfo1.amt', 2.2, 3, 4),
    chain: AAAB,
    notes:
      'A minor and G, then F and E. LFO 1 AMOUNT moves the two metals apart and back together.',
  },
  {
    sound: 't5-scrapyard-dice',
    name: 'Scrapyard dice: night shift',
    role: 'arp',
    genre: 'Industrial techno',
    b: 'F2 F2 F3 F2 | C3 F2 A3 F2 | G2 G2 G3 G2 | D3 F3 B2 G#2',
    lanes: swell('mix.osc2', 4, 5.2, 7),
    chain: LONG,
    notes: 'A minor, then F and G. OSC 2, the FM depth, goes from tubes to sheet metal.',
  },
  {
    sound: 't5-late-lips',
    name: 'Late-lipped brass: end titles',
    role: 'chord_stabs',
    genre: 'Film score',
    rhythm:
      'F2+C3+A3+C4*1.5 G2+D3+A#3+D4*0.5 A#2+F3+A#3+F4*2 C3+G3+C4+E4*1.5 A2+E3+A3+E4*0.5 A2+E3+A3+C#4*2',
    lanes: swell('voice.vintage', 3, 4.2, 5.6),
    chain: AAAB,
    notes:
      'D minor, C, B flat, G minor and A, then up from F through B flat and C. VINTAGE loosens the section.',
  },
  {
    sound: 't5-breath-on-glass',
    name: 'Breath on glass: it fades',
    role: 'lead_line',
    genre: 'New age',
    chords: [heldThrough('G5*1.5 E5*0.5 D5*2 C5*1 A4*0.5 G4*0.5 B4*2')],
    lanes: swell('vcf.resonance', 2.6, 3.8, 5.2),
    chain: AAAB,
    notes: 'E minor, then from G, falling, to a B left open. RESONANCE makes the squeaks sing.',
  },
  {
    sound: 't5-falling-blades',
    name: 'Falling blades: the cellar',
    role: 'arp',
    genre: 'Electro-industrial',
    chords: ['D3+F3+A3*4 E3+G#3+B3*4'],
    lanes: swell('env1.decay', 4, 4.8, 5.8),
    chain: AAAB,
    notes: 'A minor and F, then D minor and E from higher up. ENV 1 DECAY lengthens the blades.',
  },
  {
    sound: 't5-idling-engine',
    name: 'Idling engine: the open road',
    role: 'bass_line',
    genre: 'Dark techno',
    chords: [heldThrough('F1*3 A1*1 D2*2 E1*2')],
    lanes: swell('lfo1.freq', 5.6, 6.4, 7.6),
    chain: AAAB,
    notes: 'A minor and G, then F, D and E. LFO 1 FREQUENCY puts a foot down and lifts it.',
  },
];
