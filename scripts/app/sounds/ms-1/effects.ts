/**
 * The MS-1's effects (`f-library-blueprint` t-521). It has none of its own, so the outboard rack is all it gets: an echo or
 * a room for lines and arpeggios, a chorus where one oscillator wants company, and a little drive on what is meant to be
 * dirty. Subs, and patches whose lesson is in their gaps, stay dry. Timed to each sound's default pattern. See
 * `.context/app/patch-effects.md`.
 */
import type { PatternFx } from '@/lib/app/sequencer/pattern';
import { voiced } from '@/scripts/app/sounds/effects-kit';

export const EFFECTS: Record<string, PatternFx> = {
  // ── The first eight ──
  'ms1-fm-growl': voiced(128, { drive: [0.2, 5000], room: [1.2, 0.12] }),
  'ms1-accent-acid': voiced(126, { drive: [0.18, 6500], echo: [0.75, 0.3, 0.18] }),
  'ms1-velocity-pluck': voiced(120, { echo: [0.75, 0.32, 0.22], room: [1.8, 0.18] }),
  'ms1-audio-rate-clang': voiced(90, { echo: [0.75, 0.35, 0.22], room: [2.6, 0.24] }),
  'ms1-latched-octaves': voiced(132, {
    chorus: [0.6, 0.3],
    echo: [0.75, 0.32, 0.22],
    room: [2, 0.18],
  }),
  'ms1-soft-flute': voiced(80, { room: [3, 0.26] }),
  // ── Basses ──
  'ms1-pinch-of-grit': voiced(138, { drive: [0.2, 5000], room: [0.8, 0.12] }),
  'ms1-torn-in-quarters': voiced(172, { drive: [0.2, 4500], room: [1, 0.1] }),
  'ms1-chewed-bass': voiced(170, { drive: [0.18, 4500], room: [1.2, 0.1] }),
  'ms1-bite-then-butter': voiced(126, { room: [0.9, 0.1] }),
  'ms1-filter-fuzz': voiced(82, { drive: [0.25, 4500], room: [1.4, 0.14] }),
  'ms1-spitting-engine': voiced(136, { room: [0.8, 0.1] }),
  'ms1-hit-it-to-break-it': voiced(118, { drive: [0.2, 5000], room: [1.2, 0.14] }),
  'ms1-threes-on-top': voiced(134, { echo: [0.75, 0.3, 0.18], room: [1.4, 0.12] }),
  'ms1-squeal-on-demand': voiced(140, {
    drive: [0.18, 6500],
    echo: [0.75, 0.35, 0.22],
    room: [1.6, 0.14],
  }),
  'ms1-swell-and-sigh': voiced(78, { room: [1.8, 0.18] }),
  'ms1-acid-by-weight': voiced(122, { echo: [0.75, 0.32, 0.2], room: [1.2, 0.12] }),
  'ms1-fretless': voiced(88, { chorus: [0.6, 0.3], room: [1.6, 0.16] }),
  'ms1-steeper-than-the-keys': voiced(120, { chorus: [0.6, 0.25], room: [1, 0.12] }),
  'ms1-chainsaw-bass': voiced(160, { drive: [0.22, 5000], room: [1.4, 0.12] }),
  'ms1-long-pipe': voiced(92, { room: [2.6, 0.22] }),
  'ms1-razor-wire': voiced(114, { chorus: [0.5, 0.25], room: [1, 0.12] }),
  'ms1-growl-turns-over': voiced(140, { room: [1.2, 0.1] }),
  'ms1-pinch-and-punch': voiced(110, { chorus: [0.7, 0.3], room: [0.9, 0.12] }),
  'ms1-first-one-hardest': voiced(126, { echo: [0.75, 0.25, 0.14], room: [1, 0.12] }),
  'ms1-purr': voiced(118, { room: [1.2, 0.12] }),
  'ms1-church-pedal': voiced(66, { room: [4.6, 0.28] }),
  'ms1-broken-machines': voiced(96, { echo: [0.75, 0.3, 0.2], room: [1.8, 0.18] }),
  // ── Leads ──
  'ms1-hurdy-gurdy': voiced(104, { room: [1.8, 0.2] }),
  'ms1-overblown': voiced(112, { echo: [0.75, 0.28, 0.16], room: [2.4, 0.22] }),
  'ms1-amplifier-on-fire': voiced(96, {
    drive: [0.2, 5500],
    echo: [0.75, 0.3, 0.18],
    room: [2, 0.18],
  }),
  'ms1-growl-when-pushed': voiced(100, { echo: [0.75, 0.28, 0.18], room: [1.8, 0.18] }),
  'ms1-under-the-breath': voiced(76, {
    chorus: [0.5, 0.3],
    echo: [0.75, 0.35, 0.22],
    room: [3, 0.25],
  }),
  'ms1-sforzando-horn': voiced(84, { room: [3, 0.26] }),
  'ms1-shout-and-answer': voiced(118, { echo: [0.75, 0.3, 0.2], room: [1.6, 0.16] }),
  'ms1-two-notes-at-once': voiced(92, { echo: [0.75, 0.32, 0.2], room: [2.6, 0.22] }),
  'ms1-robot-at-the-door': voiced(90, { echo: [0.25, 0.35, 0.2], room: [1.2, 0.14] }),
  'ms1-gravel-throat': voiced(108, {
    drive: [0.18, 5500],
    echo: [0.5, 0.25, 0.16],
    room: [1.6, 0.16],
  }),
  'ms1-hive': voiced(150, { chorus: [0.8, 0.4], echo: [0.75, 0.28, 0.18], room: [1.8, 0.18] }),
  'ms1-flutter-tongue': voiced(72, { room: [3.2, 0.28] }),
  'ms1-musical-saw': voiced(69, { room: [2.8, 0.24] }),
  'ms1-glass-rims': voiced(60, { room: [4.4, 0.32] }),
  'ms1-longer-shadow': voiced(84, { echo: [1, 0.35, 0.2], room: [3.8, 0.28] }),
  'ms1-one-line-strings': voiced(114, { chorus: [0.6, 0.4], room: [3, 0.26] }),
  // ── Sequences ──
  'ms1-three-keys-six-notes': voiced(108, {
    chorus: [0.6, 0.35],
    echo: [0.75, 0.32, 0.22],
    room: [2, 0.18],
  }),
  'ms1-waterfall': voiced(92, { chorus: [0.3, 0.3], echo: [1, 0.4, 0.24], room: [4.4, 0.32] }),
  'ms1-two-fingers': voiced(116, { echo: [0.75, 0.3, 0.18], room: [3.2, 0.26] }),
  'ms1-down-to-the-cellar': voiced(120, {
    chorus: [0.4, 0.35],
    echo: [0.75, 0.35, 0.22],
    room: [3.4, 0.24],
  }),
  'ms1-change-the-order': voiced(118, {
    chorus: [0.5, 0.3],
    echo: [0.75, 0.35, 0.24],
    room: [2, 0.18],
  }),
  'ms1-shuffle-the-chord': voiced(94, {
    chorus: [0.4, 0.3],
    echo: [0.75, 0.35, 0.24],
    room: [2.4, 0.2],
  }),
  'ms1-garden-chimes': voiced(66, { echo: [1, 0.35, 0.2], room: [4.6, 0.34] }),
  'ms1-grinder-sparks': voiced(132, { echo: [0.75, 0.3, 0.18], room: [1.8, 0.18] }),
  'ms1-music-at-sea': voiced(100, { echo: [0.75, 0.35, 0.22], room: [3.4, 0.28] }),
  'ms1-clouds-passing': voiced(122, {
    chorus: [0.3, 0.3],
    echo: [0.75, 0.42, 0.26],
    room: [3, 0.22],
  }),
  'ms1-lights-on-off': voiced(136, {
    chorus: [0.6, 0.3],
    echo: [0.75, 0.32, 0.2],
    room: [2.2, 0.18],
  }),
  'ms1-coat-of-paint': voiced(126, { echo: [0.75, 0.35, 0.22], room: [2, 0.18] }),
  'ms1-press-the-lamp': voiced(140, {
    chorus: [0.6, 0.3],
    echo: [0.75, 0.32, 0.22],
    room: [1.8, 0.18],
  }),
  'ms1-rust-creeping-in': voiced(130, { echo: [0.75, 0.35, 0.22], room: [2, 0.18] }),
  'ms1-tune-in-the-accents': voiced(138, { echo: [0.75, 0.35, 0.22], room: [2, 0.18] }),
  'ms1-clave-in-the-hands': voiced(124, { echo: [0.75, 0.28, 0.16], room: [1.4, 0.16] }),
  'ms1-written-crescendo': voiced(112, { echo: [0.75, 0.3, 0.18], room: [2.4, 0.22] }),
  'ms1-one-key-whole-tune': voiced(104, { echo: [0.75, 0.35, 0.22], room: [2.8, 0.24] }),
  'ms1-tuned-to-one-note': voiced(106, { echo: [0.75, 0.35, 0.22], room: [2, 0.2] }),
  'ms1-harmonic-clock': voiced(128, { echo: [0.75, 0.3, 0.2], room: [2, 0.2] }),
  // ── Plucks ──
  'ms1-bottle-top-mbira': voiced(116, { room: [1.6, 0.2] }),
  'ms1-screw-in-the-strings': voiced(88, { room: [3, 0.26] }),
  'ms1-tines': voiced(84, { chorus: [0.7, 0.35], room: [2, 0.2] }),
  'ms1-dulcimer-bounce': voiced(120, { room: [2.4, 0.24] }),
  'ms1-ice-bells': voiced(72, { chorus: [0.3, 0.3], echo: [0.75, 0.4, 0.26], room: [4.6, 0.34] }),
  'ms1-steel-pan': voiced(112, { room: [1.8, 0.2] }),
  // ── Drums ──
  'ms1-dented-cowbell': voiced(98, { room: [1, 0.16] }),
  'ms1-scrapyard-gong': voiced(70, { room: [4.4, 0.32] }),
  'ms1-loose-wires': voiced(136, { echo: [0.75, 0.3, 0.2], room: [1.2, 0.16] }),
  'ms1-dice-drummer': voiced(128, { echo: [0.75, 0.3, 0.2], room: [1.4, 0.18] }),
  // ── Effects ──
  'ms1-geiger-counter': voiced(80, { room: [3.6, 0.26] }),
  'ms1-cicadas': voiced(60, { room: [2.6, 0.2] }),
  'ms1-cave-breathing': voiced(60, { room: [5, 0.36] }),
  'ms1-fireflies': voiced(70, { echo: [0.75, 0.4, 0.26], room: [4.6, 0.34] }),
};

/** The patches left without effects, each with the reason. */
export const DRY: Record<string, string> = {
  'ms1-triangle-sub': 'All low end: a room round it would only be mud.',
  'ms1-feedback-drive':
    'The weight is its own output coming round, and it should be heard doing it alone.',
  'ms1-octave-below-ghost': 'All low end, and the note nobody played has to be found in it.',
  'ms1-pull-the-pin':
    'The burst is louder for coming out of nothing, and a tail would be something.',
  'ms1-lean-on-the-one': 'A tight, close bass: the lean is in the gaps after it.',
  'ms1-only-the-hard-ones':
    'The dark notes are nearly silent, and an echo would be taken for them.',
  'ms1-ghosts-and-thumps': 'The ghosts are the quietest things in it, and a room would cover them.',
  'ms1-trapdoor': 'The end of each note is the lesson, and a tail would hide it.',
  'ms1-dancehall-pump': 'The pump is made of the gaps between strikes, on a sub that sits close.',
  'ms1-console-bass': 'A console had no effects.',
  'ms1-kazoo': 'Somebody next to you, with a kazoo.',
  'ms1-stutter-steps': 'The stutter is made of gaps, and an echo would fill them.',
  'ms1-six-kinds-of-dirt': 'Six textures to tell apart, which effects would make alike.',
  'ms1-echoes-by-hand':
    'The echoes are played by hand. With a real one on, the lesson would not be true.',
  'ms1-wrist-hats': 'Hats as close as they were struck: the wrist is a small difference.',
  'ms1-slap-and-tone': 'A drum in your lap, and the slaps need to stay sharp.',
  'ms1-brushes': 'A close microphone on a snare drum.',
  'ms1-drum-roll': 'The roll is single strokes, and a room would run them together too soon.',
  'ms1-wobble-to-clang': 'You are to hear the wobble become a tone, with nothing else in the way.',
  'ms1-rhythm-becomes-a-note': 'The gaps between the taps are what turns into the hum.',
  'ms1-road-drill': 'It is right outside the window.',
  'ms1-dial-up': 'A small loudspeaker inside a beige box.',
};
