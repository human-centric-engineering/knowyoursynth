/**
 * The SH-101's songs (`f-library-blueprint` t-520): part A is each sound's own riff, part B answers it, and what is
 * ridden is what the lesson names: the filter, the LFO's depth, the glide, or the pitch wheel, which is this synth's
 * bender and can be given to the filter. A lane never rides LFO/CLK RATE over an arpeggio, as that is its tempo. How they
 * are built is `riff-songs.ts`. After an edit: `npx tsx scripts/app/sounds/write-songs.ts sh-101`.
 */
import { holds, moves, wave, type Lane } from '@/scripts/app/sounds/lane-kit';
import type { RiffSong } from '@/scripts/app/sounds/riff-songs';

const beats = (...b: string[]): string => b.join(' | ');
const AAAB = [0, 0, 0, 1];
const AABB = [0, 0, 1, 1];
/** For a one-bar riff: eight bars of it. */
const LONG = [0, 0, 0, 1, 0, 0, 0, 1];
/** For a four-bar riff. */
const AB = [0, 1];
/** The same knob, further over part B: out and back once in a part of 32 steps. */
const swell = (id: string, rest: number, a: number, b: number): Record<string, [Lane, Lane]> => ({
  [id]: [wave(rest, a, 32), wave(rest, b, 32)],
});

const BASSES: RiffSong[] = [
  {
    sound: 'sh101-three-floors-down',
    name: 'Three floors down: the lift',
    role: 'bass_line',
    genre: 'Bass music',
    b: beats(
      'C2:2 . . C2',
      '. . E2:2 .',
      'D2:2 . . D2',
      '. . F#2:2 .',
      'G2:2 . . F#2',
      '. . E2:2 .',
      'B1:2 . D2:2 .',
      'D#2:2 . B1:2 .'
    ),
    lanes: {
      'sub.wave': [
        holds({ 0: 'oct1_square', 16: 'oct2_square' }),
        holds({ 0: 'oct2_pulse', 16: 'oct2_square' }),
      ],
    },
    chain: AABB,
    notes:
      'E minor, then C and D climbing back to B. SUB OSC’s switch is moved once a bar: one floor down, two floors down, and two down with a buzz.',
  },
  {
    sound: 'sh101-steppers-dub-bass',
    name: 'Steppers’ bass: up the hill',
    role: 'bass_line',
    genre: 'Dub',
    b: beats(
      'C3:3 . . .',
      '. . D#3:2 .',
      'D3:3 . . .',
      'C3:2 . A#2:2 .',
      'A#2:3 . . .',
      '. . G2:2 .',
      'F2:4 . . .',
      'A2:2 . F#2:2 .'
    ),
    chain: AAAB,
    notes: 'G minor lifts to C for the last two bars and falls back through F sharp.',
  },
  {
    sound: 'sh101-garage-organ-bass',
    name: 'Garage organ: round the corner',
    role: 'bass_line',
    genre: 'UK garage',
    b: beats(
      'G#1:2 . . G#1',
      '. . G#2 .',
      '. C2:2 . .',
      'D#2 . . F2',
      '. . G1:2 .',
      '. G1 . .',
      'B1:2 . . D2',
      '. . F2:2 .'
    ),
    chain: AAAB,
    notes: 'A flat and G in place of C minor, with the same skip round the kick.',
  },
  {
    sound: 'sh101-grime-square',
    name: 'Cold square: the threat',
    role: 'bass_line',
    genre: 'Grime',
    b: beats(
      'F2:3 . . .',
      '. . F#2:2 .',
      'F2:2 . C3:2 .',
      '. . B2:2 .',
      'A#2:3 . . .',
      '. . . A2',
      'G#2:3 . . G2',
      '. . E2:2 .'
    ),
    chain: AAAB,
    notes: 'The answer climbs to C and comes down a semitone at a time.',
  },
  {
    sound: 'sh101-post-punk-pick',
    name: 'Post-punk eighths: the lift',
    role: 'bass_line',
    genre: 'Post-punk',
    b: beats(
      'F1:2 . F1:2 .',
      'F1:2 . F1:2 .',
      'C2:2 . C2:2 .',
      'C2:2 . D2:2 .',
      'E2:2 . E2:2 .',
      'E2:2 . D2:2 .',
      'B1:2 . B1:2 .',
      'G#1:2 . B1:2 .'
    ),
    chain: AAAB,
    notes: 'F, C and E carry the chorus and lead home to A. The eighths never stop.',
  },
  {
    sound: 'sh101-deep-house-round',
    name: 'Round house bass: next door',
    role: 'bass_line',
    genre: 'Deep house',
    b: beats(
      '. . D2:2 .',
      '. D2 . F2',
      '. . A2:2 .',
      '. G2 . F2',
      '. . E2:2 .',
      '. E2 . D2',
      '. . B1:2 .',
      '. G#1 . B1'
    ),
    chain: AAAB,
    notes: 'D minor and E, still leaving every beat to the kick.',
  },
  {
    sound: 'sh101-rave-offbeat',
    name: 'Off-beat rave: hands up',
    role: 'bass_line',
    genre: 'Rave',
    b: beats(
      '. . G2 .',
      '. . G2 .',
      '. . F2 .',
      '. . F2 G2',
      '. . D#2 .',
      '. . D#2 .',
      '. . D2 .',
      '. A2 G2 E2'
    ),
    lanes: swell('vcf.env', 6.5, 7.5, 9),
    chain: AAAB,
    notes: 'G, F and E flat walk down to D. ENV is pushed until every off-beat is a shout.',
  },
  {
    sound: 'sh101-ebm-hammer',
    name: 'Body music hammer: second shift',
    role: 'bass_line',
    genre: 'EBM',
    b: beats(
      'F1 F1 F2 F1',
      'F1 G#1 F1 F2',
      'E1 E1 E2 E1',
      'D2 E1 B1 D1',
      'G1 G1 G2 G1',
      'G1 A#1 G1 G2',
      'F2 F1 E2 E1',
      'D#2 D#1 D2 D1'
    ),
    lanes: swell('env.decay', 4.6, 5.6, 6.3),
    chain: AAAB,
    notes: 'F and G press against the E. D opens each stroke into a growl and closes it again.',
  },
  {
    sound: 'sh101-filter-house-bass',
    name: 'Under the lid: off it comes',
    role: 'bass_line',
    genre: 'French house',
    b: beats(
      'G1 . G1 A#1',
      '. G1 . D2',
      'F2 . D2 .',
      'C2 A#1 . G1',
      'A1 . A1 C2',
      '. A1 . E2',
      'G2 . E2 .',
      'C#2 . E2 A2'
    ),
    lanes: swell('vcf.freq', 4, 5.8, 8),
    chain: AAAB,
    notes:
      'G and A lead back to D. FREQ lifts the lid a little each time, and nearly all the way at the end.',
  },
  {
    sound: 'sh101-disco-octaves',
    name: 'Disco octaves: the middle eight',
    role: 'bass_line',
    genre: 'Disco',
    b: beats(
      'D2 . D3 .',
      'D2 . D3 D2',
      'G1 . G2 .',
      'G1 . B2 .',
      'C2 . C3 .',
      'C2 . C3 C2',
      'E2 . E3 .',
      'D3 . B2 G#2'
    ),
    lanes: swell('env.decay', 5.5, 6, 6.8),
    chain: AAAB,
    notes:
      'D minor, G, C and E, round the houses and back to A. D lets the strings ring longer in the middle.',
  },
  {
    sound: 'sh101-detroit-sequence-bass',
    name: 'Night shift: the last hour',
    role: 'bass_line',
    genre: 'Detroit techno',
    b: beats(
      'C#1 . C#1 F1',
      '. C#1 G#1 .',
      'C2 . C#1 .',
      'G#1 F1 . C#1',
      'D#1 . D#1 G1',
      '. D#1 A#1 .',
      'C2 . C1 .',
      'E1 G1 . A#1'
    ),
    lanes: swell('vcf.res', 5.5, 7.2, 8.3),
    chain: AAAB,
    notes:
      'D flat and E flat under the same circling shape. RES comes up until the gleam sings over the bass.',
  },
  {
    sound: 'sh101-wow-bass',
    name: 'Slow-mouth bass: louder',
    role: 'bass_line',
    genre: 'Electro-funk',
    b: beats(
      'C2:3 . . .',
      '. . C2 .',
      'D#2:3 . . .',
      'F2:2 . G2 .',
      'A#1:3 . . .',
      '. . A#1 .',
      'D2:3 . . .',
      'F#2:2 . A1:2 .'
    ),
    lanes: swell('vcf.env', 5, 5.8, 6.8),
    chain: AAAB,
    notes: 'C minor, then B flat and D to turn round on. ENV opens the mouth wider and wider.',
  },
  {
    sound: 'sh101-psy-roll',
    name: 'Three after the kick: the shift',
    role: 'bass_line',
    genre: 'Psychedelic trance',
    b: beats(
      '. F1 F1 F1',
      '. F1 F1 F1',
      '. E1 E1 E1',
      '. E1 E1 B1',
      '. F1 F1 F1',
      '. F1 F1 A1',
      '. G1 G1 G1',
      '. F1 D#1 B0'
    ),
    chain: AAAB,
    notes: 'One semitone up is all the change it needs. No lane, as the roll has to stay even.',
  },
  {
    sound: 'sh101-tuned-peak-bass',
    name: 'The note inside the note: two tunes',
    role: 'bass_line',
    genre: 'Minimal techno',
    b: beats(
      'G#1:2 . . G#1',
      '. . C2:2 .',
      'D#2:2 . . D#2',
      'C2:2 . . G#1',
      'F1:2 . . F1',
      '. . A#1:2 .',
      'G1:2 . D2:2 .',
      'B1:2 . F2:2 .'
    ),
    chain: AAAB,
    notes:
      'The bass goes to A flat, F and G, and the tune inside it follows a twelfth above, always in key.',
  },
  {
    sound: 'sh101-bleep-sub',
    name: 'Test tone bass: second reading',
    role: 'bass_line',
    genre: 'Bleep techno',
    b: beats(
      'D3:3 . . .',
      'D3 . F3 .',
      'C3:3 . . .',
      'G2 . C3 .',
      'A#2:3 . . .',
      'A#2 . D3 .',
      'E3:3 . . .',
      'B2 . G#2:2 .'
    ),
    chain: AAAB,
    notes: 'D minor, C and B flat, with an E to bring it home. A pure tone needs no lane.',
  },
  {
    sound: 'sh101-boom-sine',
    name: 'Falling boom: further to fall',
    role: 'bass_line',
    genre: 'Southern hip hop',
    b: beats(
      'A#1:6 . . .',
      '. . . .',
      '. . A#1:3 .',
      '. . . C2',
      'C#2:6 . . .',
      '. . . .',
      'C2:4 . . .',
      '. . E2 G2'
    ),
    lanes: swell('vcf.env', 1.6, 2.2, 3.4),
    chain: AAAB,
    notes:
      'B flat, D flat and C. ENV is turned up through the bar, so each boom drops from higher than the last.',
  },
  {
    sound: 'sh101-log-drum',
    name: 'Log drum: the answer',
    role: 'bass_line',
    genre: 'Amapiano',
    b: beats(
      '. . . F2',
      '. F2 E2 .',
      'C2 . A1 C2',
      '. D2 . .',
      '. . . E2',
      '. E2 D2 .',
      'B1 . G#1 B1',
      '. E1:3 . .'
    ),
    chain: AAAB,
    notes: 'F and E tumble the other way, and land on the same low E.',
  },
  {
    sound: 'sh101-rubber-pulse',
    name: 'Rubber band: tighter',
    role: 'bass_line',
    genre: 'Synth-pop',
    b: beats(
      'A#1 . A#1 .',
      'A#1 . A1 A#1',
      '. . D2 .',
      'F2 . D2 .',
      'C2 . C2 .',
      'C2 . A#1 C2',
      '. . E2 .',
      'G2 . E2 C#2'
    ),
    lanes: swell('vco.pw', 9, 6, 3.5),
    chain: AAAB,
    notes:
      'B flat and C, then home to D. PULSE WIDTH lets the band go slack in the middle and pulls it tight again.',
  },
  {
    sound: 'sh101-two-squeezes',
    name: 'Two squeezes: slower',
    role: 'bass_line',
    genre: 'Electroclash',
    b: beats(
      'C1 . C2 .',
      'C1 B1 . C1',
      '. C1 E1 .',
      'G1 . A1 .',
      'D1 . D2 .',
      'D1 C2 . D1',
      '. F#1 . A1',
      'C2 . B1 D#2'
    ),
    lanes: swell('env.decay', 5.6, 6.2, 7),
    chain: AAAB,
    notes: 'C and D lean on the E. D slows until you can hear the wave turn over in each note.',
  },
  {
    sound: 'sh101-one-oscillator-reese',
    name: 'One-oscillator reese: faster water',
    role: 'bass_line',
    genre: 'Drum & bass',
    b: beats(
      'G1:8 . . .',
      '. . . .',
      'A#1:6 . . .',
      '. . F1:2 .',
      'D#2:8 . . .',
      '. . . .',
      'E2:4 . . .',
      'C#2:4 . . .'
    ),
    lanes: swell('lfo.rate', 4, 5.2, 6.4),
    chain: AAAB,
    notes:
      'G minor and E flat, then a climb to D. LFO/CLK RATE quickens in the middle, and the roll becomes a snarl.',
  },
  {
    sound: 'sh101-told-to-slide',
    name: 'Slide when told: again',
    role: 'bass_line',
    genre: 'Electro house',
    b: beats(
      'G2:2 . . .',
      'A#1:2 . . .',
      'G2:4^ . . .',
      'A#1:3 . . .',
      'A2:2 . . .',
      'E2:2 . . .',
      'A2:4^ . . .',
      'E2:3 . . .'
    ),
    chain: AAAB,
    notes: 'The same trick going downwards: a step, then a slide, over G minor and A.',
  },
  {
    sound: 'sh101-every-note-slides',
    name: 'Every note slides: half asleep',
    role: 'bass_line',
    genre: 'Trip hop',
    b: beats(
      'A1:3 . . .',
      '. . E2:2 .',
      'G2:3 . . .',
      'F#2:2 . E2:2 .',
      'C2:3 . . .',
      '. . G1:2 .',
      'B1:3 . . .',
      'D#2:2 . F#2:2 .'
    ),
    lanes: swell('porta.time', 1.9, 2.4, 3.2),
    chain: AAAB,
    notes: 'A minor, C and B. PORTAMENTO lengthens over the bars until the notes hardly arrive.',
  },
  {
    sound: 'sh101-acid-by-fingers',
    name: 'Acid by fingers: open wide',
    role: 'bass_line',
    genre: 'Acid techno',
    b: beats(
      'C2 C2^ C3 C2',
      '. D#2^ C2 A#2',
      'C2 . C2^ D#3',
      'C3^ A#2 C2 .',
      'D2 D2^ D3 D2',
      '. F2^ D2 C3',
      'B1^ D2 . G#2',
      'E2^ D2 B1 G#1'
    ),
    lanes: swell('vcf.freq', 4.1, 5.3, 6.5),
    chain: AAAB,
    notes: 'C, D and an E to fall home from. FREQ opens and closes once in every two bars.',
  },
  {
    sound: 'sh101-warp-bass',
    name: 'Warping octaves: further down',
    role: 'bass_line',
    genre: 'Speed garage',
    b: beats(
      'C2 . . C2',
      '. . C3:4^ .',
      '. . C2:3 .',
      '. . . A#1',
      'D2 . . F2',
      '. . F#2:4^ .',
      '. . D2:3 .',
      '. . A1^ F#1'
    ),
    lanes: swell('porta.time', 2.4, 3, 4),
    chain: AAAB,
    notes:
      'C minor and D. PORTAMENTO stretches the long joins until the octave groans on its way down.',
  },
  {
    sound: 'sh101-slurred-pocket',
    name: 'Behind the beat: later still',
    role: 'bass_line',
    genre: 'Neo-soul',
    b: beats(
      'F2:3 . . D#2^',
      'F2:2 . . G2^',
      'G#2:2 . . G2^',
      'F2:3 . . .',
      'D#2:3 . . D2^',
      'D#2:2 . . C2^',
      'B1:3 . . .',
      'D2:2 . F2^ D2'
    ),
    chain: AAAB,
    notes: 'F minor, E flat and G, with a small note slurred into every one that matters.',
  },
  {
    sound: 'sh101-one-breath',
    name: 'One breath: a longer sentence',
    role: 'bass_line',
    genre: 'Acid jazz',
    b: beats(
      'G2^ A#2^ C3^ D3',
      '. . G2 .',
      'F2^ D2^ C2^ A#1',
      '. G1 . A#1',
      'A2^ G2^ E2^ C#2',
      'E2 . A1 .',
      'C2^ D2^ E2^ G2',
      '. A2 . C#2'
    ),
    lanes: swell('env.decay', 7, 7.8, 8.4),
    chain: AAAB,
    notes: 'G minor and A. D keeps the filter open further and further into each joined run.',
  },
  {
    sound: 'sh101-one-finger-sixteenths',
    name: 'One finger: four more chords',
    role: 'bass_line',
    genre: 'Italo disco',
    b: beats(
      'D2:15.5 . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      'A1:15.5 . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      'A#1:15.5 . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      'E1:15.5 . . .',
      '. . . .',
      '. . . .',
      '. . . .'
    ),
    chain: AB,
    notes: 'D, A, B flat and E: four keys in four bars, and sixty-four sixteenths.',
  },
  {
    sound: 'sh101-motorway-eighths',
    name: 'Motorway eighths: the next junction',
    role: 'bass_line',
    genre: 'Krautrock',
    b: beats(
      'G1:15.5 . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      'A1:11.5 . . .',
      '. . . .',
      '. . . .',
      'C2:3.5 . . .'
    ),
    lanes: swell('env.decay', 4.8, 5.8, 6.6),
    chain: AAAB,
    notes: 'Six bars of D, then G and A go by. D is the only thing that changes in between.',
  },
  {
    sound: 'sh101-triplet-roll',
    name: 'Triplets under a straight hand: claws',
    role: 'bass_line',
    genre: 'Footwork',
    b: beats(
      'A#1:3 . . .',
      'A#1:1.5 . C2:1.5 .',
      'C#2:3 . . .',
      '. . G#1:1.5 .',
      'F1:3 . . .',
      'F1:1.5 . G#1:1.5 .',
      'E1:3 . . .',
      'G1:3 . . .'
    ),
    chain: AAAB,
    notes: 'B flat minor and C, rolling in threes under the same straight hand.',
  },
  {
    sound: 'sh101-half-on-half-off',
    name: 'Half on, half off: lights up',
    role: 'bass_line',
    genre: 'Electro house',
    b: beats(
      'C1:7.5 . . .',
      '. . . .',
      'C1:3.5 . . .',
      'E1:3.5 . . .',
      'D1:7.5 . . .',
      '. . . .',
      'B0:3.5 . . .',
      'D#1:3.5 . . .'
    ),
    lanes: swell('vcf.freq', 5.6, 6.8, 8),
    chain: AAAB,
    notes: 'C, D and B. FREQ lights the blocks up one after another and dims them again.',
  },
  {
    sound: 'sh101-wobble-on-the-key',
    name: 'A wobble that waits: double time',
    role: 'bass_line',
    genre: 'Dubstep',
    b: beats(
      'F1:7.5 . . .',
      '. . . .',
      'D#1:7.5 . . .',
      '. . . .',
      'C#1:7.5 . . .',
      '. . . .',
      'C1:3.5 . . .',
      'E1:3.5 . . .'
    ),
    lanes: {
      'lfo.rate': [
        moves({ 0: 6.26, 15: 6.26, 16: 7.47, 31: 7.47 }),
        moves({
          0: 6.26,
          7: 6.26,
          8: 7.47,
          15: 7.47,
          16: 6.26,
          23: 6.26,
          24: 7.47,
          28: 8.69,
          31: 8.69,
        }),
      ],
    },
    chain: AAAB,
    notes:
      'F minor stepping down to C. LFO/CLK RATE doubles on the key change, and each new key starts the wobble open whatever its speed.',
  },
  {
    sound: 'sh101-keys-reset-the-clock',
    name: 'Press to start again: more cuts',
    role: 'bass_line',
    genre: 'Breakbeat',
    b: beats(
      'C2:3.5 . . .',
      'D#2:1.5 . F2:3.5 .',
      '. . C2:5.5 .',
      '. . . .',
      'A#1:3.5 . . .',
      'D2:1.5 . F2:1.5 .',
      'D2:5.5 . . .',
      '. . F#1:1.5 .'
    ),
    chain: AAAB,
    notes:
      'C minor, B flat and D, with your hand cutting in more often, so fewer notes reach a third strike.',
  },
  {
    sound: 'sh101-width-machine',
    name: 'The squeezing machine: full pressure',
    role: 'bass_line',
    genre: 'Industrial techno',
    b: beats(
      'G1:7.5 . . .',
      '. . . .',
      'F1:7.5 . . .',
      '. . . .',
      'C2:7.5 . . .',
      '. . . .',
      'B1:3.5 . . .',
      'D#1:3.5 . . .'
    ),
    lanes: swell('vco.pw', 9.5, 7, 4),
    chain: AAAB,
    notes:
      'G, F and C, then a B to grind home on. PULSE WIDTH eases the press off in the middle and brings it down again.',
  },
  {
    sound: 'sh101-random-vowels',
    name: 'A vowel every sixteenth: nonsense',
    role: 'bass_line',
    genre: 'Glitch',
    b: beats(
      'A#1:15.5 . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      'G1:7.5 . . .',
      '. . . .',
      'A1:3.5 . . .',
      'C#2:3.5 . . .'
    ),
    lanes: { 'vcf.mod': [wave(5.5, 2, 32), wave(5.5, 8.5, 32)] },
    chain: AAAB,
    notes:
      'D minor, then B flat, G and A. VCF MOD calms the babble in the verses and lets it loose at the end.',
  },
  {
    sound: 'sh101-human-touch-bass',
    name: 'A human touch: next chorus',
    role: 'bass_line',
    genre: 'Broken beat',
    b: beats(
      'D2 . . D2',
      '. F2 . G2',
      '. D2 . .',
      'A2 . G2 F2',
      'A#1 . . A#1',
      '. D2 . F2',
      '. E2 . .',
      'G#1 . B1 E2'
    ),
    chain: AAAB,
    notes: 'D minor, B flat and E. The tone varies by itself, so there is nothing to ride.',
  },
  {
    sound: 'sh101-joined-notes-share',
    name: 'Joined notes: three more phrases',
    role: 'bass_line',
    genre: 'IDM',
    b: beats(
      'F2^ G#2^ C3 .',
      'A#2^ G#2^ F2 .',
      'G2^ A#2^ D#3 .',
      '. . C#3 .',
      'C3^ G#2^ F2^ D#2',
      '. . D2 .',
      'F2^ D2^ B1 .',
      'G1^ B1^ D2 .'
    ),
    lanes: { 'vcf.mod': [wave(5.5, 3, 32), wave(5.5, 8, 32)] },
    chain: AAAB,
    notes:
      'Every joined run draws one tone. VCF MOD brings the runs closer together, then sends them far apart.',
  },
  {
    sound: 'sh101-sandpaper-bass',
    name: 'Sandpaper: coarse grain',
    role: 'bass_line',
    genre: 'Dark electro',
    b: beats(
      'F1:3 . . .',
      'F1 . G#1 .',
      'F1:3 . . .',
      '. . D#2:2 .',
      'C#2:3 . . .',
      'C#2 . F2 .',
      'D2:3 . . .',
      'B1:2 . G1:2 .'
    ),
    lanes: { 'vcf.mod': [wave(5, 2, 32), wave(5, 9, 32)] },
    chain: AAAB,
    notes:
      'F minor, D flat and G. VCF MOD smooths the wood first, then takes the coarse paper to it.',
  },
  {
    sound: 'sh101-tick-tock-bass',
    name: 'Tick-tock: two instruments',
    role: 'bass_line',
    genre: 'New beat',
    b: beats(
      'G1:7 . . .',
      '. . . .',
      'G1:3 . . .',
      'A#1:3 . . .',
      'D#2:7 . . .',
      '. . . .',
      'E2:3 . . .',
      'C#2:3 . . .'
    ),
    lanes: { 'vcf.mod': [wave(4.5, 2, 32), wave(4.5, 7, 32)] },
    chain: AAAB,
    notes:
      'G minor and E flat. VCF MOD draws the two tones together and then pulls them well apart.',
  },
  {
    sound: 'sh101-throat-bass',
    name: 'Throat bass: the threat',
    role: 'bass_line',
    genre: 'Dubstep',
    b: beats(
      'C#1:3 . . .',
      '. . C#1:2 .',
      'E1:3 . . .',
      'C#1:2 . B0:2 .',
      'D#1:3 . . .',
      '. . A#1:2 .',
      'G1:3 . . .',
      'E1:2 . C1:2 .'
    ),
    lanes: { 'vcf.mod': [wave(5, 2.5, 32), wave(5, 7.5, 32)] },
    chain: AAAB,
    notes: 'D flat and E flat, sinking to C. VCF MOD opens and closes the throat over two bars.',
  },
  {
    sound: 'sh101-lever-growl',
    name: 'Growl on a lever: longer pushes',
    role: 'bass_line',
    genre: 'Dubstep',
    b: beats(
      'C1:7 . . .',
      '. . . .',
      'C1:5 . . .',
      '. . D#1:2 .',
      'D1:7 . . .',
      '. . . .',
      'D1:4 . . .',
      'F#1:4 . . .'
    ),
    lanes: {
      '@bend': [
        moves({ 0: 0, 4: 0.9, 8: 0, 12: 0.6, 16: 0, 20: 0.9, 24: 0, 28: 0.7, 31: 0 }),
        moves({ 0: 0, 7: 1, 15: 0, 19: 1, 23: 0.1, 27: 1, 31: 0 }),
      ],
    },
    chain: AAAB,
    notes:
      'C and D under the G. The pitch wheel is the lever, and here it moves only the filter: one push for each half-bar, then longer ones.',
  },
  {
    sound: 'sh101-lever-dive',
    name: 'Dive and go dark: deeper water',
    role: 'bass_line',
    genre: 'Trap',
    b: beats(
      'F1:3 . . .',
      '. . F1 F1',
      '. . G#1:2 .',
      'F1:2 . . .',
      'C#2:3 . . .',
      '. . C#2 .',
      'D2:8 . . .',
      '. . . .'
    ),
    lanes: {
      '@bend': [moves({ 0: 0, 25: 0, 30: -1, 31: -0.7 }), moves({ 0: 0, 24: 0, 30: -1, 31: -0.7 })],
    },
    chain: AAAB,
    notes:
      'F minor, D flat and D. The pitch wheel is pulled all the way down through the last long note, an octave lower and much darker, and springs back for the next bar.',
  },
  {
    sound: 'sh101-lever-wah-funk',
    name: 'Wah under the thumb: another verse',
    role: 'bass_line',
    genre: 'P-funk',
    b: beats(
      'A2 . A2 .',
      'C3 A2 . G2',
      'A2 . . A2',
      'D3^ E3 C3 .',
      'B2 . B2 .',
      'D3 B2 . A2',
      'G2 . . F#2',
      'D2^ D#2 B1 .'
    ),
    lanes: {
      '@bend': [
        moves({ 0: -0.6, 8: 0.8, 16: -0.6, 24: 0.8, 31: -0.5 }),
        moves({ 0: -0.6, 6: 1, 12: -0.8, 18: 1, 24: -0.4, 28: 1, 31: -0.4 }),
      ],
    },
    chain: AAAB,
    notes:
      'A and B lift the same riff. The pitch wheel works the filter and nothing else, rocking once a bar and then faster.',
  },
  // ── The first basses ──
  {
    sound: 'sh101-deep-pulse-bass',
    name: 'Deep pulse bass: the long way home',
    role: 'bass_line',
    genre: 'Techno',
    b: beats(
      'C#3:3 . . .',
      '. . C#3:2 .',
      'F3:3 . . .',
      '. . D#3:2 .',
      'A#2:3 . . .',
      '. . A#2:2 .',
      'C3:6 . . .',
      '. . . .'
    ),
    lanes: swell('vcf.freq', 3.5, 4, 4.8),
    chain: AAAB,
    notes:
      'D flat and B flat minor, resolving on C. FREQ lets a little of the square through and takes it away.',
  },
  {
    sound: 'sh101-electric-bass',
    name: 'Electric bass: up the neck',
    role: 'bass_line',
    genre: 'Funk',
    b: beats('A3:2 . . A3', 'C4:2 . D4:2 .', '. A3 G4:2 .', 'E4:2 . D4:2 .'),
    chain: LONG,
    notes: 'The same figure on A, answering the bars of E.',
  },
  {
    sound: 'sh101-funky-bass',
    name: 'Funky bass: talking back',
    role: 'bass_line',
    genre: 'Electro-funk',
    b: beats('C3 . C3 C4', '. A#3 G3 .', 'C3 . . D3', 'F3 F#3 A3 .'),
    lanes: { 'vcf.env': [wave(6, 7, 16), wave(6, 8, 16)] },
    chain: LONG,
    notes: 'C, then D to turn round on. ENV throws each vowel further in the middle of the bar.',
  },
  {
    sound: 'sh101-lfo-chug',
    name: 'Chugging held note: into the light',
    role: 'bass_line',
    genre: 'Electro',
    b: beats(
      'D2:15.8 . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      'E2:7.8 . . .',
      '. . . .',
      'G2:7.8 . . .',
      '. . . .'
    ),
    lanes: swell('vcf.freq', 3.9, 5, 6),
    chain: AAAB,
    notes: 'D, E and G under one finger. FREQ opens the chug into a buzz and closes it.',
  },
  {
    sound: 'sh101-tuba',
    name: 'Tuba: the trio',
    role: 'bass_line',
    genre: 'Brass band',
    b: beats(
      'A#3:3 . . .',
      'F4:3 . . .',
      'A#3:3 . . .',
      'D4:3 . . .',
      'C4:3 . . .',
      'E4:2 . G4:2 .',
      'C4:6 . . .',
      '. . . .'
    ),
    chain: AAAB,
    notes: 'B flat and then C to lead back to F, as a march does in its second tune.',
  },
];

export const SONGS: RiffSong[] = [...BASSES];
