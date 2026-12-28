/**
 * The TB-303's songs (`f-library-blueprint` t-486): part A is each sound's own riff, part B answers it, and in most a
 * hand rides one knob, as an acid line is played. How they are built is `riff-songs.ts`; what a hand can do is
 * `.context/app/lane-sounds.md`. After an edit: `npx tsx scripts/app/sounds/write-songs.ts tb-303`.
 */
import { moves, ramp, wave } from '@/scripts/app/sounds/lane-kit';
import type { RiffSong } from '@/scripts/app/sounds/riff-songs';

const beats = (...b: string[]): string => b.join(' | ');
const AAAB = [0, 0, 0, 1];
const ABAB = [0, 1, 0, 1];
/** For a one-bar riff: eight bars of it. */
const LONG = [0, 0, 0, 1, 0, 0, 0, 1];

export const SONGS: RiffSong[] = [
  // ── Acid: one knob ridden over the line ──
  {
    sound: 'tb-lost-control',
    name: 'Acid house: slow open and shut',
    role: 'bass_line',
    genre: 'Acid house',
    b: beats(
      'C2 . . C2',
      '. . Eb2^ F2',
      'G2! . C2 .',
      'Bb2^ G2 . .',
      'C2 . C3! .',
      '. C2 Eb2^ F2',
      'G2 . F2! .',
      'Eb2^ C2 Bb1 .'
    ),
    lanes: { 'filter.cutoff': [wave(2, 5, 32), moves({ 0: 2, 22: 7.5, 31: 2 })] },
    chain: AAAB,
    notes:
      'Part A breathes open and shut once every two bars. Part B climbs to the G and B flat while CUT OFF FREQ is turned well up, then closes for the return.',
  },
  {
    sound: 'tb-acid-over',
    name: 'Acid house: build and release',
    role: 'bass_line',
    genre: 'Acid house',
    b: beats(
      'G1 . G2 G1',
      '. G1 Bb1^ C2',
      'D2! . C2 .',
      'Bb1^ G1 . F1',
      'G1 . G2! G1',
      '. G1 Bb1^ C2',
      'D2 . F2! .',
      'D2^ C2 Bb1 G1'
    ),
    lanes: { 'filter.cutoff': [ramp(3, 6.5), ramp(6.5, 3)] },
    chain: ABAB,
    notes:
      'CUT OFF FREQ rises through part A and falls through part B, so the four bars are one long breath with no jump where they join.',
  },
  {
    sound: 'tb-this-is-acid',
    name: 'Acid house: resonance pushed',
    role: 'bass_line',
    genre: 'Acid house',
    b: beats(
      'C2 C2 C3! C2',
      'C2 Eb2 C2! C2',
      'C2 C3! C2 C2',
      'Bb1 C2 C2! G1',
      'C2 C2 C3! C2',
      'C2 F2 Eb2! C2',
      'C2 C3! C2 Bb1',
      'G1 Bb1 C2! C2'
    ),
    lanes: { 'filter.res': [wave(6, 9, 32), moves({ 0: 6, 16: 10, 31: 6 })] },
    chain: AAAB,
    notes:
      'The line hardly moves; RESONANCE does the work, from a thick bass to a whistle and back. Part B takes it all the way up in its middle.',
  },
  {
    sound: 'tb-acieed',
    name: 'Acid house: envelope opened up',
    role: 'bass_line',
    genre: 'Acid house',
    b: beats(
      'A1 A2! A1 C3',
      'A1 A2! G2 E2',
      'A1 A2! A1 D3',
      'C3 A2! G2 E2',
      'A1 A2! A1 C3',
      'A1 E3! D3 C3',
      'A1 A2! G2 A2',
      'E2 G2! E2 D2'
    ),
    lanes: { 'filter.envMod': [wave(3, 6, 32), moves({ 0: 3, 20: 8.5, 31: 3 })] },
    chain: AAAB,
    notes:
      'ENV MOD grows and shrinks, so the same notes go from a mumble to a shout. Part B reaches up to E while it is fully open.',
  },
  {
    sound: 'tb-spank-spank',
    name: 'Chicago acid: envelope jabs',
    role: 'bass_line',
    genre: 'Acid house',
    b: beats(
      'E1 E2! . E1',
      'G2^ E2 . E1',
      '. E1 B1 E2!',
      '. D2 B1 E1',
      'E1 E2! . E1',
      'A2^ G2 . E1',
      '. G2! E2 D2',
      'B1 . E1 G1'
    ),
    lanes: { 'filter.envMod': [wave(4, 8, 32), wave(4, 9.5, 32)] },
    chain: AAAB,
    notes:
      'ENV MOD swells once in each pass, the hollow line turning into a slap. Part B answers a third higher and swells further.',
  },
  {
    sound: 'tb-into-the-nature',
    name: 'Acid techno: decay stretched',
    role: 'bass_line',
    genre: 'Acid techno',
    b: beats(
      'C2^ Eb2^ G2 C2',
      '. C3! Bb2^ G2',
      'F2^ G2 C2 .',
      'Eb2^ C2 Bb1 G1',
      'C2^ Eb2^ G2 C3!',
      '. C2 Bb2^ C3',
      'G2^ F2 Eb2 .',
      'C2 Bb1^ G1 .'
    ),
    lanes: { 'env.decay': [wave(2, 5, 32), moves({ 0: 2, 18: 8, 31: 2 })] },
    chain: AAAB,
    notes:
      'DECAY is ridden and nothing else: short ticks lengthen until the slides run together, then tighten again.',
  },
  {
    sound: 'tb-sheet-one',
    name: 'Minimal acid: one slow turn',
    role: 'bass_line',
    genre: 'Minimal techno',
    b: beats(
      'D1 . . D2!',
      '. . D1 .',
      '. A1! . .',
      'F1^ D1 . .',
      'D1 . . D2!',
      '. . C2 .',
      '. A1! . .',
      'D1 . F1^ D1'
    ),
    lanes: { 'filter.cutoff': [ramp(1.2, 4.5), ramp(4.5, 1.2)] },
    chain: ABAB,
    notes: 'Few notes and one hand. CUT OFF FREQ takes two bars to open and two to close.',
  },
  {
    sound: 'tb-chemical-beats',
    name: 'Big beat: decay let out',
    role: 'bass_line',
    genre: 'Big beat',
    b: beats(
      'E1 . E1 .',
      'G1^ A1 . E1',
      '. E2! . D2',
      'B1^ D2 E2 .',
      'E1 . E1 .',
      'G1^ A1 . B1',
      '. E2! . G2',
      'E2^ D2 B1 A1'
    ),
    lanes: { 'env.decay': [wave(4, 6.5, 32), moves({ 0: 4, 20: 9, 31: 4 })] },
    chain: AAAB,
    notes:
      'The riff stays put while DECAY lets each note ring longer. Part B climbs to G with it wide open, over a heavy break.',
  },
  {
    sound: 'tb-dont-laugh',
    name: 'Hard acid: two-bar climb',
    role: 'bass_line',
    genre: 'Acid techno',
    b: beats(
      'A1 A1 C2 A1',
      'E2! A1 A1 G2',
      'A1 A1 C2 A1',
      'A2! A1 G2^ E2',
      'A1 A1 D2 A1',
      'E2! A1 A1 A2',
      'C3! A2 G2 E2',
      'D2 C2 G1 A1'
    ),
    lanes: { 'filter.cutoff': [ramp(2, 6), ramp(6, 2)] },
    chain: ABAB,
    notes:
      'CUT OFF FREQ climbs through part A. Part B breaks out to a high C at the top of the climb and comes down with the knob.',
  },
  {
    sound: 'tb-tin-man',
    name: 'Slow acid: envelope like a tide',
    role: 'bass_line',
    genre: 'Ambient techno',
    b: beats(
      'F1 . . C2',
      '. . F2^ E2',
      '. . C2 .',
      '. A1^ C2 .',
      'G1 . . D2',
      '. . B1^ D2',
      '. . E2 .',
      '. D2^ C2 B1'
    ),
    lanes: { 'filter.envMod': [wave(1.5, 4.5, 32), wave(1.5, 6, 32)] },
    chain: AAAB,
    notes:
      'A sad line over A minor, F and G. ENV MOD comes in and out like a tide, further in for part B.',
  },
  {
    sound: 'tb-paranoid-jack',
    name: 'Jacking acid: resonance creeps',
    role: 'bass_line',
    genre: 'Acid house',
    b: beats(
      'G1 . G1 Bb1',
      '. G1 . D2!',
      '. C2 Bb1^ G1',
      '. F1 . G1',
      'G1 . G2! .',
      '. F2 D2^ C2',
      '. Bb1 . G1',
      '. Bb1^ G1 .'
    ),
    lanes: { 'filter.res': [wave(5.5, 9, 32), moves({ 0: 5.5, 24: 10, 31: 5.5 })] },
    chain: AAAB,
    notes:
      'RESONANCE creeps up behind the groove. In part B it is nearly singing when the line jumps to the high G.',
  },
  {
    sound: 'tb-redruth',
    name: 'Braindance: decay in and out',
    role: 'bass_line',
    genre: 'IDM',
    b: beats(
      'Bb1 . . Bb1',
      '. D2 . F2^',
      'G2 . F2 .',
      'D2 . C2! .',
      'G1 . . G1',
      '. Bb1 . D2^',
      'E2! . D2 .',
      'C2^ A1 . C2'
    ),
    lanes: { 'env.decay': [wave(2.5, 6, 32), wave(2.5, 7.5, 32)] },
    chain: AAAB,
    notes:
      'Part B moves under the D minor riff to B flat and G. DECAY is worked slowly, clipped at the ends and loose in the middle.',
  },
  {
    sound: 'tb-goa-roller',
    name: 'Goa trance: envelope rising',
    role: 'arp',
    genre: 'Goa trance',
    b: beats(
      'E2 F2 E2 B2!',
      'E2 F2 G2 E2',
      'E2 F2 E2 C3!',
      'B2 G2^ F2 E2',
      'E2 F2 E2 D3!',
      'C3 B2 G2 E2',
      'F2 G2 A2 B2!',
      'G2 F2 E2 D2'
    ),
    lanes: { 'filter.envMod': [ramp(3, 8), ramp(8, 3)] },
    chain: ABAB,
    notes:
      'ENV MOD opens through the rolling part A. Part B answers a fifth up, reaches D at the top, and closes again.',
  },
  {
    sound: 'tb-new-beat',
    name: 'New beat: cutoff heaves',
    role: 'bass_line',
    genre: 'New beat',
    b: beats(
      'A0 . A0 A1!',
      '. A0 . C2',
      '. A0 Bb0^ A0',
      '. . G0 .',
      'A0 . A0 A1!',
      '. A0 . E2',
      '. D2! C2^ A1',
      '. G1 E1 .'
    ),
    lanes: { 'filter.cutoff': [wave(1, 4, 32), wave(1, 6, 32)] },
    chain: AAAB,
    notes:
      'Slow and heavy. CUT OFF FREQ heaves up and sinks once a pass, and part B walks up to E at the top of it.',
  },
  {
    sound: 'tb-acid-trance',
    name: 'Acid trance: long climb',
    role: 'arp',
    genre: 'Acid trance',
    b: beats(
      'F2 A2 C3 F3!',
      'C3 A2 F2 C3',
      'G2 B2 D3 G3!',
      'D3 B2^ G2 D3',
      'A2 C3 E3 A3!',
      'E3 C3 A2 E3',
      'G2 B2 D3 G3!',
      'E3 D3 B2 G2'
    ),
    lanes: { 'filter.cutoff': [ramp(2.5, 7), ramp(7, 2.5)] },
    chain: ABAB,
    notes:
      'Part B turns the arpeggio through F, G and A minor. CUT OFF FREQ climbs all the way through A and comes down through B.',
  },
  {
    sound: 'tb-acid-thunder',
    name: 'Hard techno: decay rolls out',
    role: 'bass_line',
    genre: 'Techno',
    b: beats(
      'C1 . C1^ Eb1',
      '. C1 . C2!',
      'C1^ F1 . C1',
      '. Bb0 . C1',
      'C1 . C1^ G1',
      '. C1 . Eb2!',
      'C1^ G1 . F1',
      'Eb1^ C1 Bb0 .'
    ),
    lanes: { 'env.decay': [wave(3.5, 7, 32), moves({ 0: 3.5, 20: 10, 31: 3.5 })] },
    chain: AAAB,
    notes:
      'DECAY is let out until the low C rolls into the next note like thunder, most of all in part B, then pulled in.',
  },
  {
    sound: 'tb-ambient-acid-drift',
    name: 'Ambient acid: drifting whistle',
    role: 'ambient',
    genre: 'Ambient',
    b: beats(
      'C2:3 . . .',
      'G2^ C3:2 . .',
      'B2:3 . . .',
      'G2^ E2:2 . .',
      'A2:3 . . .',
      'E2^ G2:2 . .',
      'F#2:3 . . .',
      'A2^ B2:2 . .'
    ),
    lanes: { 'filter.res': [wave(4.5, 8.5, 32), wave(4.5, 9.5, 32)] },
    chain: AAAB,
    notes:
      'RESONANCE drifts up until the filter whistles over the slides, and back. Part B moves the harmony down from C.',
  },
  {
    sound: 'tb-manchester-acid',
    name: 'Manchester acid: resonance answered',
    role: 'bass_line',
    genre: 'Acid house',
    b: beats(
      'A1 . . A1',
      '. C2^ D2 .',
      '. A1 . .',
      'G1 . E1 .',
      'B1 . . B1',
      '. D2^ E2 .',
      '. G2! . E2',
      '. D2 . B1'
    ),
    lanes: { 'filter.res': [wave(4, 8, 32), wave(4, 9, 32)] },
    chain: AAAB,
    notes:
      'Part B drops to A and climbs back by B, with RESONANCE brought up a little further than in part A.',
  },
  {
    sound: 'tb-dub-drift',
    name: 'Dub techno: tail opened',
    role: 'bass_line',
    genre: 'Dub techno',
    b: beats(
      'Ab1:2 . . .',
      '. . Eb2^ C2:2',
      '. . . .',
      'Bb1:2 . . .',
      'G1:2 . . .',
      '. . Bb1^ C2:2',
      '. . . Eb2!',
      '. D2^ C2 .'
    ),
    lanes: { 'filter.cutoff': [wave(1.5, 4, 32), wave(1.5, 5.5, 32)] },
    chain: AAAB,
    notes:
      'Long notes with room round them. CUT OFF FREQ opens slowly behind the echo, and part B sinks to A flat and G.',
  },

  // ── Sequences: slow hands over fast notes ──
  {
    sound: 'tb-moondawn-pulse',
    name: 'Berlin school: resonance blooms',
    role: 'arp',
    genre: 'Berlin school',
    b: beats(
      'D2 D2 A2 D2',
      'D2 D2 C3 D2',
      'D2 D2 A2 D2',
      'D2 F2 E2 D2',
      'E2 E2 B2 E2',
      'E2 E2 D3 E2',
      'E2 E2 B2 E2',
      'G2 E2 D2 B1'
    ),
    lanes: { 'filter.res': [wave(3, 7, 32), wave(3, 8.5, 32)] },
    chain: AAAB,
    notes:
      'The sequence steps up to D and E for part B. RESONANCE blooms once in each pass, as slowly as the changes.',
  },
  {
    sound: 'tb-minor-arp',
    name: 'Minor arpeggio: decay opened',
    role: 'arp',
    genre: 'Synthwave',
    b: beats(
      'G2! Bb2 D3 G3',
      'D3 Bb2 G2 Bb2',
      'F2! A2 C3 F3',
      'C3 A2 F2 A2',
      'E2! G2 Bb2 E3',
      'Bb2 G2 E2 G2',
      'A1! C#2 E2 A2',
      'E2 C#2 A1 C#2'
    ),
    lanes: { 'env.decay': [wave(2.5, 5.5, 32), moves({ 0: 2.5, 24: 8, 31: 2.5 })] },
    chain: AAAB,
    notes:
      'Part B goes round by G minor, F and E diminished to A major, which pulls back to D minor. DECAY lengthens the notes into each other on the way.',
  },
  {
    sound: 'tb-dub-techno-pulse',
    name: 'Dub techno: offbeats open',
    role: 'percussive',
    genre: 'Dub techno',
    b: beats(
      '. . Ab1 .',
      '. . Ab1 .',
      '. . Ab1 .',
      '. . C2 .',
      '. . Bb1 .',
      '. . Bb1 .',
      '. . D2 .',
      '. . G1:2 .'
    ),
    lanes: { 'filter.cutoff': [wave(1, 4, 32), wave(1, 5.5, 32)] },
    chain: AAAB,
    notes:
      'Nothing on the beat. CUT OFF FREQ opens and closes over the offbeats and the echo fills the rest; part B falls to A flat.',
  },

  // ── Basses: a part B, and a hand where it helps ──
  {
    sound: 'tb-hi-nrg',
    name: 'Hi-NRG: decay driven',
    role: 'bass_line',
    genre: 'Hi-NRG',
    b: beats(
      'D2 . D3 D2',
      '. D3 D2 .',
      'D2 . D3 D2',
      '. D3 C3 A2',
      'E2 . E3 E2',
      '. E3 E2 .',
      'E1 . E2 E1',
      '. G#2 B2 E2'
    ),
    lanes: { 'env.decay': [wave(1, 3, 32), wave(1, 4.5, 32)] },
    chain: AAAB,
    notes:
      'Part B goes to D and then E, which wants to fall back to A. DECAY is loosened a little in the middle of each pass.',
  },
  {
    sound: 'tb-disco-octave',
    name: 'Disco: octaves answered',
    role: 'bass_line',
    genre: 'Disco',
    b: beats(
      'C2 C3 . C2',
      'C3 . Bb2 C3',
      '. C2 C3 .',
      'D3 . C3 G2',
      'B1 B2 . B1',
      'B2 . A2 B2',
      '. B1 B2 .',
      'F#2 . A2 B2'
    ),
    lanes: { 'filter.envMod': [wave(3, 5.5, 32), wave(3, 7, 32)] },
    chain: AAAB,
    notes: 'Part B takes the octaves to C and B, and ENV MOD gives them more snap there.',
  },
  {
    sound: 'tb-trip-hop-walk',
    name: 'Trip hop: resonance smoulders',
    role: 'bass_line',
    genre: 'Trip hop',
    b: beats(
      'D2 . . D2',
      '. . F2^ E2',
      '. . D2 .',
      'C2 . A1 .',
      'E1 . . E1',
      '. . G#1^ B1',
      '. . D2 .',
      '. C2^ B1 .'
    ),
    lanes: { 'filter.res': [wave(3, 6, 32), wave(3, 7, 32)] },
    chain: AAAB,
    notes: 'A walk to D minor and E. RESONANCE smoulders under it and never flares.',
  },
  {
    sound: 'tb-electro-funk',
    name: 'Electro: resonance turned by hand',
    role: 'bass_line',
    genre: 'Electro',
    b: beats(
      'F1 . . F1',
      '. . Ab1 .',
      'F1 . Eb2 .',
      'C2 . F1 .',
      'G1 . . G1',
      '. . Bb1 .',
      'G2 . F2 .',
      'D2 Bb1 G1 .'
    ),
    lanes: { 'filter.res': [wave(3, 7, 32), wave(3, 8, 32)] },
    chain: AAAB,
    notes:
      'Part B moves the hook to F and G. RESONANCE turns each pass from round to vocal and back.',
  },
  {
    sound: 'tb-trance-offbeat',
    name: 'Trance: offbeat resonance',
    role: 'bass_line',
    genre: 'Trance',
    b: beats(
      '. . D2 D3',
      '. . D2 D3',
      '. . D2 D3',
      '. . D2 D3',
      '. . E2 E3',
      '. . E2 E3',
      '. . E1 E2',
      '. . G1 B1'
    ),
    lanes: { 'filter.res': [wave(1, 5, 32), wave(1, 7, 32)] },
    chain: AAAB,
    notes:
      'The offbeats go on to D and E for part B, with RESONANCE pushed further than in part A.',
  },
  {
    sound: 'tb-city-pop',
    name: 'City pop: envelope with a smile',
    role: 'bass_line',
    genre: 'City pop',
    b: beats(
      'G1 . G2 .',
      '. G1 F2 .',
      'D2 . B1 .',
      '. G1 . A1',
      'C2 . C3 .',
      '. C2 B2 .',
      'A2 . E2 .',
      '. C2 C#2 .'
    ),
    lanes: { 'filter.envMod': [wave(3.5, 6, 32), wave(3.5, 7.5, 32)] },
    chain: AAAB,
    notes:
      'Part B goes round by G and C, with a C sharp that leads back to D. ENV MOD puts more pop in it.',
  },
  {
    sound: 'tb-microhouse',
    name: 'Microhouse: clicks become notes',
    role: 'percussive',
    genre: 'Microhouse',
    b: beats(
      '. . Eb1 .',
      '. . . Eb1',
      '. . . G1',
      '. . Bb1 .',
      '. F1 . .',
      '. . C2 .',
      '. . F1 .',
      '. . . D2'
    ),
    lanes: { 'env.decay': [wave(0, 2.5, 32), wave(0, 4, 32)] },
    chain: AAAB,
    notes:
      'DECAY grows from nothing, so clicks turn into notes and back. Part B moves to E flat and F.',
  },
  {
    sound: 'tb-chicago-jack-bam',
    name: 'Chicago house: jack and answer',
    role: 'bass_line',
    genre: 'Chicago house',
    b: beats(
      'F1 . . F1',
      '. . F1 .',
      'F#1 . . F1',
      '. . C2 .',
      'G1 . . G1',
      '. . Bb1 .',
      'C2 . Bb1 .',
      'G1 . F#1 .'
    ),
    lanes: { 'filter.res': [wave(5, 8, 32), wave(5, 9, 32)] },
    chain: AAAB,
    notes:
      'The same half-step push a fourth up in part B. RESONANCE is worked slowly through both.',
  },
  {
    sound: 'tb-deep-house-bass',
    name: 'Deep house: turnaround',
    role: 'bass_line',
    genre: 'Deep house',
    b: beats(
      'Bb1 . . Bb1',
      '. . Bb2 .',
      '. Bb1 . C#2',
      '. . Eb2 .',
      'C2 . . C2',
      '. . C3 .',
      '. G2 . E2',
      '. C2 . G1'
    ),
    chain: AAAB,
    notes:
      'Part B goes to B flat minor and then C, the chord that turns it back to F minor. No lane: the sound is meant to sit still.',
  },
  {
    sound: 'tb-surf-bass',
    name: 'Surf: up the neck',
    role: 'bass_line',
    genre: 'Surf rock',
    b: beats(
      'C3 . C3 C3',
      '. C3 C3 .',
      'B2 . B2 B2',
      '. B2 B2 .',
      'A2 . A2 A2',
      '. A2 A2 .',
      'B2 . B2 B2',
      '. A2 F#2 .'
    ),
    chain: AAAB,
    notes:
      'Part B starts at the top and comes down by C, B and A, then turns on B. No lane: it is all picking.',
  },
  {
    sound: 'tb-boom-bap',
    name: 'Boom bap: answer phrase',
    role: 'bass_line',
    genre: 'Boom bap',
    b: beats(
      'Bb1:2 . . .',
      '. . Bb1:2 .',
      '. D2:2 . .',
      '. . F2:2 .',
      'A1:2 . . .',
      '. . A1:2 .',
      '. C#2:2 . .',
      '. . E2:2 .'
    ),
    chain: AAAB,
    notes:
      'Part B sits on B flat and then A, which leads back to D minor. No lane: it is a sub, and stays one.',
  },
  {
    sound: 'tb-cumbia',
    name: 'Cumbia: second chord',
    role: 'bass_line',
    genre: 'Cumbia',
    b: beats(
      'F1 . . C2',
      'F1 . C2 .',
      'G1 . . D2',
      'G1 . D2 .',
      'A1 . . E2',
      'A1 . E2 .',
      'E1 . . B1',
      'E1 . G#1 .'
    ),
    chain: AAAB,
    notes:
      'Part B walks F, G, A and E, the old way home. No lane: root and fifth, played straight.',
  },

  // ── ACCENT ridden: the same line, shouting and muttering ──
  {
    sound: 'tb-washing-machine',
    name: 'Acid house: accents turned up',
    role: 'bass_line',
    genre: 'Acid house',
    b: beats(
      'A1 A1 A2! A1',
      '. A1 C3 A1',
      'A1 G2! A1 E2',
      '. A1 D2^ A1',
      'A1 A1 A2! A1',
      '. A1 E3 A1',
      'A1 D3! C3 A2',
      '. G2 E2^ A1'
    ),
    lanes: { 'amp.accent': [wave(3, 8, 32), wave(3, 10, 32)] },
    chain: AAAB,
    notes:
      'ACCENT is the lane: the marked notes sink into the line and then jump out of it. Part B puts them higher.',
  },
  {
    sound: 'tb-dissin',
    name: 'Acid techno: accents swell',
    role: 'bass_line',
    genre: 'Acid techno',
    b: beats(
      'Bb1 . Bb1 .',
      'D2^ F2! . Bb1',
      '. Bb1 A1 .',
      'Bb1 . F1^ A1!',
      'C2 . C2 .',
      'E2^ G2! . C2',
      '. A2 G2 .',
      'E2^ C2! A1 .'
    ),
    lanes: { 'amp.accent': [wave(2, 7, 32), wave(2, 10, 32)] },
    chain: AAAB,
    notes:
      'Part B lifts the riff to B flat and C. ACCENT swells once a pass, so the slid notes land harder in the middle.',
  },
  {
    sound: 'tb-hydraulix',
    name: 'Hard techno: accents hammered',
    role: 'bass_line',
    genre: 'Hard techno',
    b: beats(
      'F1 F1 F2! F1',
      'F1^ Bb1 F1 F2!',
      'F1 F1 Ab2! F1',
      'F1^ C2 F1 G2!',
      'F1 F1 F2! F1',
      'F1^ Eb2 F1 F2!',
      'Ab1 Ab1 Bb2! Ab1',
      'G1^ C2 E2 C2!'
    ),
    lanes: { 'amp.accent': [wave(4, 9, 32), wave(4, 10, 32)] },
    chain: AAAB,
    notes:
      'ACCENT is pushed until every marked note hits like a hammer. Part B adds A flat and G over the same low F.',
  },

  // ── The square wave ──
  {
    sound: 'tb-machines',
    name: 'Machine funk: second pattern',
    role: 'bass_line',
    genre: 'Electro',
    b: beats(
      'Bb1 Bb1 Bb2! Bb1',
      'Bb1 C#2 Bb1 F2',
      'Bb1 Bb1 Bb2! Bb1',
      'Ab2 . F2 C#2',
      'C2 C2 C3! C2',
      'C2 Eb2 C2 G2',
      'C2 C2 Bb1! C2',
      'Ab1 . G1 E1'
    ),
    chain: AAAB,
    notes:
      'The figure moves up to B flat and C and falls back to F. No lane: the machine does not flinch.',
  },
  {
    sound: 'tb-dmx-electro-acid',
    name: 'Electro acid: breakdown figure',
    role: 'bass_line',
    genre: 'Electro',
    b: beats(
      'A1 . . A1',
      '. . A2! .',
      '. A1 . C2',
      '. D2 . .',
      'B1 . . B1',
      '. . B2! .',
      '. F#2 . D2',
      'B1^ A1 G1 .'
    ),
    chain: AAAB,
    notes: 'Part B takes the hollow riff up to A and B and slides home to E. No lane.',
  },

  // ── A few more hands ──
  {
    sound: 'tb-slow-chord-arp',
    name: 'Slow arpeggio: light let in',
    role: 'arp',
    genre: 'Ambient',
    b: beats(
      'G2 . B2 .',
      'D3 . G3 .',
      'B3 G3 . .',
      'D3 . B2 .',
      'E2 . G#2 .',
      'B2 . E3 .',
      'G#3 E3 . .',
      'B2 . G#2 .'
    ),
    lanes: { 'filter.cutoff': [wave(3, 6, 32), wave(3, 7.5, 32)] },
    chain: AAAB,
    notes:
      'Part B plays G and E major, the second pulling back to A minor. CUT OFF FREQ lets the light in once a pass.',
  },
  {
    sound: 'tb-psy-gallop',
    name: 'Psytrance: gallop loosened',
    role: 'bass_line',
    genre: 'Psytrance',
    b: beats(
      '. F1 F1 F1',
      '. F1 F1 F1',
      '. G1 G1 G1',
      '. G1 G1 G1',
      '. E1 E1 E1',
      '. E1 E1 E1',
      '. D1 D1 D1',
      '. B0 B0 D1'
    ),
    lanes: { 'env.decay': [wave(0, 1.5, 32), wave(0, 3, 32)] },
    chain: AAAB,
    notes:
      'Three notes and a gap for the kick, all the way. DECAY softens the gallop and tightens it; part B steps through F, G and D.',
  },
  {
    sound: 'tb-adonis-groove',
    name: 'Early Chicago: resonance shows',
    role: 'bass_line',
    genre: 'Chicago house',
    b: beats(
      'D2 D2 D3 D2',
      'D2 D2 D3 D2',
      'C2 C2 C3 C2',
      'C2 C2 C3 C2',
      'B1 B1 B2 B1',
      'B1 B1 B2 B1',
      'E1 E1 E2 E1',
      'E1 G1 G#1 E1'
    ),
    lanes: { 'filter.res': [wave(2, 6, 32), wave(2, 7.5, 32)] },
    chain: AAAB,
    notes:
      'Part B comes down by D, C and B to E. RESONANCE shows itself in the middle of each pass and hides again.',
  },
  {
    sound: 'tb-log-drum',
    name: 'Amapiano: drum becomes bass',
    role: 'bass_line',
    genre: 'Amapiano',
    b: beats(
      'C#1 . . C#1',
      '. . F1 .',
      '. Ab1 . .',
      'C2 . . Ab1',
      'Eb1 . . Eb1',
      '. . G1 .',
      '. Bb1 . .',
      'C2 . G1 .'
    ),
    lanes: { 'env.decay': [wave(1, 3.5, 32), wave(1, 5, 32)] },
    chain: AAAB,
    notes: 'DECAY turns the knock into a note and back. Part B drops to C sharp and E flat.',
  },
  {
    sound: 'tb-ambient-house-glow',
    name: 'Ambient house: glow',
    role: 'ambient',
    genre: 'Ambient house',
    b: beats(
      'G1:2 . . .',
      'D2^ G2:2 . .',
      'F2:2 . . .',
      'D2^ Bb1:2 . .',
      'A1:2 . . .',
      'E2^ A2:2 . .',
      'G2:2 . . .',
      'E2^ C#2:2 . .'
    ),
    lanes: { 'filter.res': [wave(4, 7, 32), wave(4, 8, 32)] },
    chain: AAAB,
    notes:
      'RESONANCE glows and fades over the slides. Part B goes to G minor and A, which leads back to D.',
  },

  // ── The advanced patches' songs, then the rest ──
  {
    sound: 'tb-one-note-melody',
    name: 'Minimal acid: the accents answer',
    role: 'arp',
    genre: 'Minimal techno',
    b: beats(
      'C2 C2 C2! C2',
      'C2! C2 C2 C2!',
      'C2 C2! C2! C2!',
      'C2 C2 C2! C2',
      'G1 G1 G1! G1',
      'G1! G1! G1 G1',
      'G1 G1 G1! G1!',
      'G1! G1 A1 G1!'
    ),
    lanes: { 'amp.accent': [wave(5, 9.5, 32), wave(5, 10, 32)] },
    chain: AAAB,
    notes:
      'Part B is still one note at a time, C and then G. ACCENT is ridden, so the tune the filter plays grows and shrinks.',
  },
  {
    sound: 'tb-accent-ladder',
    name: 'Acid techno: ladder up a fourth',
    role: 'bass_line',
    genre: 'Acid techno',
    b: beats(
      'G1 G1 G2! G1',
      'G1 Bb1 G1 G1',
      'G1 G2! G1! F1',
      'G1 G1 D2 G1',
      'A1 A2! A1! A2!',
      'G1 A1 A1 C2',
      'A1! A2! A1! A2!',
      'C2^ A1 G1 E1'
    ),
    lanes: { 'amp.accent': [ramp(4, 9), ramp(9, 4)] },
    chain: ABAB,
    notes: 'The ladder moves to G and A. ACCENT climbs with it and comes back down.',
  },
  {
    sound: 'tb-three-over-four',
    name: 'Hypnotic techno: threes turn again',
    role: 'arp',
    genre: 'Techno',
    b: beats(
      'A1! A1 E2 A1!',
      'A1 E2 A1! A1',
      'E2 A1! A1 E2',
      'A1! A1 E2 A1!',
      'C2 G1 C2! C2',
      'G1 C2! C2 G1',
      'C2! C2 D2 D2!',
      'D2 A1 B1! D2'
    ),
    lanes: { 'amp.accent': [wave(4, 8.5, 32), wave(4, 10, 32)] },
    chain: AAAB,
    notes:
      'The threes go on over A and C. ACCENT is the lane, bringing the second rhythm forward and letting it go.',
  },
  {
    sound: 'tb-one-breath',
    name: 'Ambient acid: second breath',
    role: 'lead_line',
    genre: 'Ambient',
    b: beats(
      'F2:2^ . A2:2^ .',
      'C3:2^ . E3:2^ .',
      'D3:3 . . .',
      '. . A2^ C3',
      'G2:2^ . B2:2^ .',
      'D3:2^ . F3:2^ .',
      'E3:3 . . .',
      'C3:2^ . B2:2 .'
    ),
    lanes: { 'env.decay': [wave(6.5, 9.5, 32), wave(6.5, 10, 32)] },
    chain: AAAB,
    notes:
      'Part B breathes in over F and G and out on E. DECAY is ridden, so some phrases have longer lungs than others.',
  },
  {
    sound: 'tb-quiet-until-struck',
    name: 'Dark techno: edge of the sub',
    role: 'bass_line',
    genre: 'Techno',
    b: beats(
      'Db1 . Db1 .',
      '. Db1 . F1',
      'Db1 . . Db2!',
      '. Db1 . .',
      'Eb1 . Eb1 .',
      '. Bb1! . Ab1',
      'Eb1 . G1! .',
      '. Eb1 C1 .'
    ),
    lanes: { 'filter.cutoff': [wave(1, 2.4, 32), wave(1, 3, 32)] },
    chain: AAAB,
    notes: 'Part B drops to D flat and E flat. CUT OFF FREQ opens a crack in each pass and shuts.',
  },
  {
    sound: 'tb-filter-sings',
    name: 'Drone and whistle: bugle call',
    role: 'held',
    genre: 'Experimental electronic',
    b: beats(
      'D1:7 . . .',
      '. . . .',
      'F1:7 . . .',
      '. . . .',
      'G1:7 . . .',
      '. . . .',
      'E1:7 . . .',
      '. . . .'
    ),
    lanes: {
      'filter.cutoff': [
        moves({ 0: 3.5, 6: 5, 12: 4.2, 20: 6, 31: 3.5 }),
        moves({ 0: 3.5, 8: 6, 14: 5, 22: 7, 31: 3.5 }),
      ],
    },
    chain: AAAB,
    notes:
      'The drone is only there to be filtered. CUT OFF FREQ is the melody, walking up and down the harmonics by hand.',
  },
  {
    sound: 'tb-hole-in-the-middle',
    name: 'Electro-funk: hole moved along',
    role: 'bass_line',
    genre: 'Electro',
    b: beats(
      'A1 . A2! A1',
      '. C2 D2 A2!',
      '. . . E2^',
      'G2 . A1 .',
      'B1 . B2! B1',
      '. D2 F2 E2!',
      '. . . D2^',
      'B1 A1! . F#1'
    ),
    lanes: { 'filter.envMod': [wave(4, 7, 32), wave(4, 8.5, 32)] },
    chain: AAAB,
    notes: 'The same gap, over A and B. ENV MOD turns the thumb into a slap and back.',
  },
  {
    sound: 'tb-folded-octaves',
    name: 'Braindance: scale folded upward',
    role: 'arp',
    genre: 'IDM',
    b: beats(
      'A1 B2! C2 D3',
      'E2 F3! G2 A3',
      'G2 F3! E2 D3',
      'C2 D3! E2^ E3',
      'F2 G3! A2 B3',
      'C3 B2! A2 G3',
      'F2 E3! D2 C3',
      'B1 A2! G#1^ G#2'
    ),
    lanes: { 'filter.res': [wave(5, 8, 32), wave(5, 9, 32)] },
    chain: AAAB,
    notes:
      'Part B turns the scale round and walks it up. RESONANCE adds a third tune in the middle of each pass.',
  },
  {
    sound: 'tb-fives',
    name: 'Motorik: fives come round',
    role: 'arp',
    genre: 'Krautrock',
    b: beats(
      'Bb1 F2 Bb2 A2',
      'F2 Bb1 F2 Bb2',
      'A2 F2 Bb1 F2',
      'Bb2 A2 F2 Bb1',
      'C2 G2 C3 Bb2',
      'G2 C2 G2 C3',
      'Bb2 G2 C2 G2',
      'C3 Bb2 A2 C#2'
    ),
    lanes: { 'filter.res': [wave(2.5, 7, 32), wave(2.5, 8, 32)] },
    chain: AAAB,
    notes:
      'The five-note figure moves to B flat and C, and a C sharp turns it back to D. RESONANCE rises and falls across it.',
  },
  {
    sound: 'tb-talking-square',
    name: 'Acid funk: argument',
    role: 'lead_line',
    genre: 'P-funk',
    b: beats(
      'F3^ Ab3 . F3!',
      '. Eb3^ F3 .',
      'C4!^ Bb3^ Ab3 .',
      '. . F3^ G3',
      'G3^ Bb3 . G3!',
      '. F3^ G3 .',
      'C4!^ Bb3^ G3 .',
      'F3 . D3^ Eb3'
    ),
    lanes: { 'filter.cutoff': [wave(3.2, 5.2, 32), wave(3.2, 6, 32)] },
    chain: AAAB,
    notes: 'Part B answers back from higher up. CUT OFF FREQ moves the vowel from oh towards ee.',
  },
  {
    sound: 'tb-long-shadow',
    name: 'Dark ambient: longer shadow',
    role: 'ambient',
    genre: 'Dark ambient',
    b: beats(
      'C1:3 . . .',
      '. . D1^ C1',
      'C1:2 . . .',
      'B0:2 . D1:2 .',
      'A0:3 . . .',
      '. . C1^ B0',
      'B0:2 . . .',
      'D1:2 . F1:2 .'
    ),
    lanes: { 'filter.res': [wave(5.5, 8, 32), wave(5.5, 9, 32)] },
    chain: AAAB,
    notes:
      'Part B sinks to C, A and B, then rises by D and F to fall on E again. RESONANCE sharpens the edge of the shadow.',
  },
  {
    sound: 'tb-walking-acid',
    name: 'Acid jazz: walk the changes',
    role: 'bass_line',
    genre: 'Acid jazz',
    b: beats(
      'A1 . C#2! .',
      'E2 . G2! C#2^',
      'D2 . F2! .',
      'A2 . C3! F#2^',
      'G2 . B1! .',
      'D2 . F2! B1^',
      'C2 . A1! .',
      'D2 . G1! B1'
    ),
    lanes: { 'filter.res': [wave(4, 7.5, 32), wave(4, 9, 32)] },
    chain: AAAB,
    notes:
      'Part B walks A7, D minor and G7 back to C. RESONANCE goes from upright bass to 303 and back.',
  },
  {
    sound: 'tb-two-players',
    name: 'Acid breaks: the answer takes over',
    role: 'bass_line',
    genre: 'Breakbeat',
    b: beats(
      'Eb1 . Eb1 .',
      'F1^ Eb1 . .',
      '. Bb2! Eb3! .',
      'G3! F3! . .',
      'F1 . F1 .',
      'G1^ F1 . .',
      '. C3! F3! A3!',
      'G3! . F1 D1'
    ),
    lanes: { 'amp.accent': [wave(5, 9, 32), wave(5, 10, 32)] },
    chain: AAAB,
    notes:
      'The low player moves to E flat and F and the high one talks more. ACCENT is ridden, so the second player steps closer.',
  },
  {
    sound: 'tb-grace-notes',
    name: 'Celtic: second strain',
    role: 'lead_line',
    genre: 'Irish traditional music',
    b: beats(
      'C#4^ D4:3 . .',
      'E4^ D4 . B3',
      'C#4^ B3:3 . .',
      'A3^ B3 . G3',
      'F#3^ G3:3 . .',
      'A3^ B3 . D4',
      'B3^ A3:2 . F#3',
      'G3^ F#3 E3^ C#3'
    ),
    lanes: { 'filter.res': [wave(3, 6, 32), wave(3, 7, 32)] },
    chain: AAAB,
    notes:
      'The second strain starts high, as a folk tune does, and comes down to the first. RESONANCE makes the reed more nasal at its height.',
  },
  {
    sound: 'tb-round-bass',
    name: 'First bass: an answer',
    role: 'bass_line',
    genre: 'Synth-pop',
    b: beats('F1 . F1 .', 'Ab1 . . F1', '. G1 . G1', '. Bb1 . G1'),
    chain: LONG,
    notes:
      'A one-bar answer on F and G after three bars of the riff. No lane: it is the first bass to learn.',
  },
  {
    sound: 'tb-dark-rumble',
    name: 'Dark techno: envelope stirs',
    role: 'bass_line',
    genre: 'Techno',
    b: beats('C2 C2 Eb2! C2', 'C2 F1 C2 G1!', 'C2 C2 C2! Bb1', 'Ab1 C2 G1! Bb1'),
    lanes: { 'filter.envMod': [wave(1.5, 3, 16), wave(1.5, 4, 16)] },
    chain: LONG,
    notes: 'ENV MOD stirs under the rumble once a bar and never breaks the surface.',
  },
  {
    sound: 'tb-hollow-square',
    name: 'Chicago house: hollow answer',
    role: 'bass_line',
    genre: 'Chicago house',
    b: beats('F1 . F2 F1!', '. F1 Ab1^ Bb1', '. F1 G1 G2!', '. Bb1^ G1 .'),
    lanes: { 'filter.cutoff': [wave(3, 5, 16), wave(3, 6, 16)] },
    chain: LONG,
    notes:
      'The figure turns to F and G for a bar. CUT OFF FREQ opens and shuts once each time round.',
  },
  {
    sound: 'tb-blip',
    name: 'Minimal: blips regroup',
    role: 'percussive',
    genre: 'Minimal techno',
    b: beats('Ab3 . . Eb4', '. . C4 .', '. Bb3 . F4', '. . D4 .'),
    lanes: { 'env.decay': [wave(0, 2, 16), wave(0, 3, 16)] },
    chain: LONG,
    notes: 'Part B moves the blips to A flat and B flat. DECAY opens them slightly, so some ring.',
  },
  {
    sound: 'tb-pad-pulse',
    name: 'Slow pulse: the chords move',
    role: 'bass_line',
    genre: 'Synthwave',
    b: beats(
      'Bb1 . Bb1 .',
      'Bb1 . Bb1 .',
      'Bb1 . Bb1 .',
      'D2 . C2 .',
      'G1 . G1 .',
      'G1 . G1 .',
      'A1 . A1 .',
      'A1 . C#2 .'
    ),
    lanes: { 'filter.envMod': [wave(1.5, 3, 32), wave(1.5, 4, 32)] },
    chain: AAAB,
    notes: 'Part B goes to B flat, G and A. ENV MOD swells a little with it.',
  },
  {
    sound: 'tb-chill-glide',
    name: 'Downtempo: glide on',
    role: 'lead_line',
    genre: 'Downtempo',
    b: beats(
      'F3:6 . . .',
      '. . A3:2 .',
      'G3:6 . . .',
      '. . E3:2 .',
      'D3:6 . . .',
      '. . F3:2 .',
      'E3:4 . . .',
      'G#3:4 . . .'
    ),
    chain: AAAB,
    notes: 'Part B goes F, G, D minor and E, with long notes that lean into each other.',
  },
  {
    sound: 'tb-acid-eiffel',
    name: 'Deep acid: resonance at dusk',
    role: 'bass_line',
    genre: 'Deep house',
    b: beats(
      'F1 . C2 .',
      'F2^ E2 . C2',
      '. A1 . C2',
      'G1^ B1 D2 .',
      'E1 . B1 .',
      'E2^ D2 . B1',
      '. G#2! . E2',
      'D2^ B1 G#1 .'
    ),
    lanes: { 'filter.res': [wave(4, 7.5, 32), wave(4, 8.5, 32)] },
    chain: AAAB,
    notes:
      'Part B passes through F, G and E on its way home to A minor. RESONANCE rises and falls behind it.',
  },
  {
    sound: 'tb-ceephax',
    name: 'Acid chiptune: next level',
    role: 'lead_line',
    genre: 'Chiptune',
    b: beats(
      'F3 C3 F3 A3!',
      'G3 F3 C3 D3',
      'E3 B2 E3 G3!',
      'F3 E3 B2 C3',
      'D3 A2 D3 F3!',
      'E3 D3 A2 B2',
      'G2 B2 D3 G3!',
      'F3 D3 B2 G2'
    ),
    chain: AAAB,
    notes:
      'The tune steps down through F, E and D minor to G, which throws it back to the start. No lane: it is all notes.',
  },
  {
    sound: 'tb-rain-on-glass',
    name: 'Ambient: rain moves off',
    role: 'ambient',
    genre: 'Ambient',
    b: beats(
      'F4 . . C5',
      '. . A4 .',
      '. E5 . .',
      'G4 . . .',
      '. . D5 .',
      '. . B4 .',
      '. F5 . E5',
      '. G#4 . B4'
    ),
    lanes: { 'filter.cutoff': [wave(1.5, 3.2, 32), wave(1.5, 4, 32)] },
    chain: AAAB,
    notes: 'Part B falls on F, G and E. CUT OFF FREQ lets in a little more light each pass.',
  },
  {
    sound: 'tb-balearic-bass',
    name: 'Balearic: sunset turn',
    role: 'bass_line',
    genre: 'Balearic beat',
    b: beats(
      'D2 . . D2',
      '. . A1 .',
      'G1 . . G1',
      '. . B1 .',
      'C2 . . C2',
      '. . G1 .',
      'E1 . . E1',
      '. B1 G#1 .'
    ),
    chain: AAAB,
    notes: 'D minor, G, C and E: the long way back to A minor. No lane.',
  },
  {
    sound: 'tb-lofi-bass',
    name: 'Lo-fi: other side of the tape',
    role: 'bass_line',
    genre: 'Lo-fi hip hop',
    b: beats(
      'Bb1 . . .',
      '. . Bb1 .',
      '. . F1 .',
      'A1 . . .',
      'G1 . . .',
      '. . G1 .',
      '. . A1 .',
      'C#2 . A1 .'
    ),
    chain: AAAB,
    notes: 'Part B sits on B flat, G and A. No lane: it is a sub, and stays one.',
  },
  {
    sound: 'tb-motown-walk',
    name: 'Motown: the bridge',
    role: 'bass_line',
    genre: 'Motown',
    b: beats(
      'F2 . . F2',
      'A2 . C3 .',
      'D3 . C3 .',
      'A2 F2 . E2',
      'D2 . . D2',
      'F#2 . A2 .',
      'G2 . G1 .',
      'A1 . B1 .'
    ),
    chain: AAAB,
    notes:
      'The bridge goes to F and D7, then climbs G, A and B back to C. No lane: a bass guitar has none.',
  },
  {
    sound: 'tb-one-drop',
    name: 'Roots reggae: second chord',
    role: 'bass_line',
    genre: 'Roots reggae',
    b: beats(
      '. . F1 .',
      'A1 . C2 .',
      'D2 . . .',
      'C2 . A1 .',
      '. . G1 .',
      'B1 . D2 .',
      'E2 . . .',
      'D2 . B1 .'
    ),
    chain: AAAB,
    notes: 'The first beat stays empty, as it must. Part B moves to F and G.',
  },
  {
    sound: 'tb-afrobeat',
    name: 'Afrobeat: the other groove',
    role: 'bass_line',
    genre: 'Afrobeat',
    b: beats(
      'G1 . . G1',
      '. Bb1 . C2',
      '. D2 . C2',
      'Bb1 . G1 .',
      'A1 . . A1',
      '. C2 . D2',
      '. E2 . C2',
      '. A1 . C2'
    ),
    chain: AAAB,
    notes: 'Part B is the same rhythm on G and A, which is how these grooves breathe. No lane.',
  },
  {
    sound: 'tb-boom-chicka',
    name: 'Country: turnaround',
    role: 'bass_line',
    genre: 'Country',
    b: beats(
      'A1 . E2 .',
      'A1 . E2 .',
      'D2 . A1 .',
      'D2 . A1 .',
      'E2 . B1 .',
      'A1 . E2 .',
      'B1 . F#2 .',
      'B1 A1 G#1 F#1'
    ),
    chain: AAAB,
    notes: 'Four, seven and home, with a run down into E. No lane.',
  },
  {
    sound: 'tb-miami-bass',
    name: 'Miami bass: drop',
    role: 'bass_line',
    genre: 'Miami bass',
    b: beats(
      'C1:3 . . .',
      '. . C1 .',
      '. . D1:3 .',
      '. . B0 .',
      'A0:3 . . .',
      '. . A0 .',
      '. . B0:3 .',
      '. . D1 .'
    ),
    chain: AAAB,
    notes: 'Part B drops to C and then A, as low as the car will take it. No lane.',
  },
  {
    sound: 'tb-two-step',
    name: 'UK garage: skip on',
    role: 'bass_line',
    genre: 'UK garage',
    b: beats(
      'Bb1 . . Bb1',
      '. . . Db2',
      '. . Bb1 .',
      '. F1 . .',
      'C2 . . C2',
      '. . . E2',
      '. . G1 .',
      'Bb1 . E1 .'
    ),
    lanes: { 'filter.envMod': [wave(3, 5, 32), wave(3, 6, 32)] },
    chain: AAAB,
    notes: 'Part B skips through B flat minor and C. ENV MOD gives it a bit more bounce.',
  },
  {
    sound: 'tb-house-organ-bass',
    name: 'House: organ bass turns',
    role: 'bass_line',
    genre: 'Deep house',
    b: beats(
      'D2 . . D2',
      '. . D2 .',
      '. . D2 .',
      'F2 . E2 .',
      'G1 . . G1',
      '. . G1 .',
      '. . B1 .',
      'E2 . G#1 .'
    ),
    lanes: { 'filter.cutoff': [wave(4.5, 6.5, 32), wave(4.5, 7.5, 32)] },
    chain: AAAB,
    notes: 'Part B goes D minor, G and E. CUT OFF FREQ opens like a drawbar.',
  },
  {
    sound: 'tb-steelpan',
    name: 'Calypso: second verse',
    role: 'lead_line',
    genre: 'Calypso',
    b: beats(
      'F4 . A4 C5',
      '. A4 . C5',
      'D5 . C5 .',
      'A4 . F4 .',
      'G4 . B4 D5',
      '. B4 . D5',
      'F5 . D5 .',
      'B4 . . G4'
    ),
    chain: AAAB,
    notes: 'The tune answers from F and G. No lane.',
  },
  {
    sound: 'tb-sheffield-bleep',
    name: 'Bleep techno: new signal',
    role: 'percussive',
    genre: 'Bleep techno',
    b: beats(
      'C1 . . .',
      'C1 . G5 .',
      '. . C1 .',
      '. E5 . .',
      'D1 . . .',
      'D1 . A5 .',
      '. . D1 .',
      '. F#5 . B4'
    ),
    chain: AAAB,
    notes: 'The sub goes to C and D and the bleeps change number. No lane.',
  },
  {
    sound: 'tb-drill-glide',
    name: 'Drill: slide deeper',
    role: 'bass_line',
    genre: 'Drill',
    b: beats(
      'A0:3 . . .',
      '. . A0^ E1:2',
      '. . . .',
      'C#1:2 . . .',
      'B0:3 . . .',
      '. . B0^ F#1:2',
      '. . G#1^ F#1',
      '. . E1 .'
    ),
    chain: AAAB,
    notes: 'Part B slides under A and B. No lane: the slides do the moving.',
  },
  {
    sound: 'tb-trap-bounce',
    name: 'Trap: second drop',
    role: 'bass_line',
    genre: 'Trap',
    b: beats(
      'F0:5 . . .',
      '. . . .',
      '. . . .',
      'F0:2 . C1^ F1',
      'G0:5 . . .',
      '. . . .',
      '. . D1:3 .',
      '. . B0 .'
    ),
    chain: AAAB,
    notes: 'Part B falls to F and G at the bottom of the range. No lane: it is a sub.',
  },
  {
    sound: 'tb-phonk-cowbell',
    name: 'Phonk: cowbell climbs',
    role: 'lead_line',
    genre: 'Phonk',
    b: beats(
      'F4 . F4 A4',
      '. F4 . C5',
      '. . A4 .',
      'F4 . E4 .',
      'G4 . G4 B4',
      '. G4 . D5',
      'E5 . D5 .',
      'C5 B4 G#4 .'
    ),
    chain: AAAB,
    notes: 'The cowbell moves to F and G, with a G sharp to bring it home. No lane.',
  },
  {
    sound: 'tb-dembow',
    name: 'Reggaeton: the other two chords',
    role: 'bass_line',
    genre: 'Reggaeton',
    b: beats(
      'D2 . . D2',
      '. . D2 .',
      'D2 . . D2',
      '. . D2 .',
      'E1 . . E1',
      '. . E1 .',
      'E1 . . E1',
      '. . G#1 .'
    ),
    chain: AAAB,
    notes: 'Same rhythm, on D and E. No lane.',
  },
  {
    sound: 'tb-witch-house',
    name: 'Witch house: lower room',
    role: 'bass_line',
    genre: 'Witch house',
    b: beats(
      'Bb0:3 . . .',
      '. . D1^ C#1:3',
      '. . . .',
      'F1:3 . . .',
      'G0:3 . . .',
      '. . Bb0^ A0:3',
      '. . . .',
      'E1:3 . . .'
    ),
    chain: AAAB,
    notes:
      'Part B goes down to B flat and G, slower than it sounds. No lane: the room is the effect.',
  },
  {
    sound: 'tb-vaporwave',
    name: 'Vaporwave: elevator returns',
    role: 'bass_line',
    genre: 'Vaporwave',
    b: beats(
      'D2 . . D2',
      '. . F2 .',
      'A2 . . F2',
      '. . E2 .',
      'G1 . . G1',
      '. . B1 .',
      'D2 . . B1',
      '. . Bb1 .'
    ),
    chain: AAAB,
    notes: 'D minor and G, with a B flat that slips back to F. No lane.',
  },
  {
    sound: 'tb-electroclash',
    name: 'Electroclash: sneer',
    role: 'bass_line',
    genre: 'Electroclash',
    b: beats(
      'C2 C2 . C2',
      'D2 . C2 .',
      'E2 . D2 .',
      'C2 . B1 .',
      'A1 A1 . A1',
      'C2 . A1 .',
      'B1 . D#2 .',
      'F#2 . B1 .'
    ),
    chain: AAAB,
    notes:
      'C, A and B under the same stabs, the last one leaning back on E. No lane: it does not try.',
  },
  {
    sound: 'tb-ethio-jazz',
    name: 'Ethio-jazz: up a fourth',
    role: 'bass_line',
    genre: 'Ethio-jazz',
    b: beats(
      'F1 . Ab1 .',
      'Bb1 . . C2',
      '. Eb2 . C2',
      '. Bb1 Ab1 .',
      'G1 . Bb1 .',
      'C2 . . D2',
      '. F2 . D2',
      '. Bb1 G1 .'
    ),
    chain: AAAB,
    notes: 'The same shape on F and G, the scale’s missing notes still missing. No lane.',
  },
  {
    sound: 'tb-mbira',
    name: 'Mbira: second cycle',
    role: 'arp',
    genre: 'Zimbabwean mbira',
    b: beats(
      'C3 G3 E3 C4',
      'D3 A3 F#3 D4',
      'C3 G3 E3 C4',
      'B2 G3 D3 B3',
      'A2 E3 C3 A3',
      'B2 F#3 D3 B3',
      'C3 G3 E3 C4',
      'D3 A3 F#3 D4'
    ),
    lanes: { 'env.decay': [wave(2, 4, 32), wave(2, 5, 32)] },
    chain: AAAB,
    notes:
      'The cycle starts from a different place, as a second player would come in. DECAY lets the tines ring and damps them.',
  },
  {
    sound: 'tb-hijaz',
    name: 'Hijaz: the upper notes',
    role: 'lead_line',
    genre: 'Arabic classical',
    b: beats(
      'G4 . A4^ Bb4',
      '. C5 . Bb4',
      '. A4^ G4 .',
      'A4 . Bb4 .',
      'D5 . C5^ Bb4',
      '. A4 . G4',
      '. F#4^ Eb4 .',
      'F#4 . D4:2 .'
    ),
    lanes: { 'filter.res': [wave(4, 6.5, 32), wave(4, 7.5, 32)] },
    chain: AAAB,
    notes:
      'Part B climbs to the upper D before it comes down through the half steps to rest. RESONANCE leans on the high notes.',
  },
  {
    sound: 'tb-tumbi',
    name: 'Bhangra: answer',
    role: 'lead_line',
    genre: 'Bhangra',
    b: beats(
      'F5 F5 . F5',
      'Eb5 . C5 .',
      'Bb4 . C5 .',
      'Eb5 C5 Bb4 .',
      'G4 G4 . Bb4',
      'C5 . Eb5 .',
      'C5 . Bb4 .',
      'G4 . C5 .'
    ),
    lanes: { 'filter.res': [wave(5.5, 8, 32), wave(5.5, 9, 32)] },
    chain: AAAB,
    notes: 'Part B starts at the top and tumbles down to G. RESONANCE sharpens the twang.',
  },
  {
    sound: 'tb-theremin',
    name: 'Theremin: second phrase',
    role: 'lead_line',
    genre: 'Film scores',
    b: beats(
      'F4:4^ . . .',
      'A4:4^ . . .',
      'G4:4^ . . .',
      'E4:4^ . . .',
      'F4:4^ . . .',
      'D4:4^ . . .',
      'E4:4^ . . .',
      'G#3:4 . . .'
    ),
    chain: AAAB,
    notes:
      'One unbroken glide through F, A and G, down to the G sharp that wants to be A. No lane.',
  },
  {
    sound: 'tb-snowfall',
    name: 'Ambient: snow settles',
    role: 'ambient',
    genre: 'Ambient',
    b: beats(
      'C5:4 . . .',
      '. . G4:4 .',
      '. . . .',
      'E5:4 . . .',
      '. . D5:4 .',
      '. . . .',
      'B4:4 . . .',
      'G4:4 . . .'
    ),
    lanes: { 'filter.res': [wave(2, 4.5, 32), wave(2, 5.5, 32)] },
    chain: AAAB,
    notes: 'Fewer notes, lower down. RESONANCE gives each flake an edge and takes it away.',
  },
  {
    sound: 'tb-dub-siren',
    name: 'Dub: siren winds down',
    role: 'lead_line',
    genre: 'Dub',
    b: beats(
      'A3:3 . . .',
      'A4:3^ . . A3:3',
      '. . . .',
      'A4:3 . . .',
      'G3:3 . . .',
      'G4:3^ . . G3:3',
      '. . . .',
      'G4:4 . . .'
    ),
    chain: AAAB,
    notes: 'The siren drops to A and G, and the echo does the rest. No lane.',
  },
];
