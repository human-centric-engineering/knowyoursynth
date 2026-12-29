/**
 * The D MINI's effects (`f-library-blueprint` t-510), timed to each sound's default pattern: every patch is here once, in
 * `EFFECTS` or, left dry on purpose, in `DRY` with why. It has none of its own. See `.context/app/patch-effects.md`.
 */
import type { PatternFx } from '@/lib/app/sequencer/pattern';
import { voiced } from '@/scripts/app/sounds/effects-kit';

const LOW = 'It is all low end: an echo or a room blurs it, and a chorus thins it.';

export const EFFECTS: Record<string, PatternFx> = {
  // ── The first fourteen ──
  'dmini-squelch-line': voiced(126, { drive: [0.2, 5000], echo: [0.75, 0.3, 0.16] }),
  'dmini-fifths-lead': voiced(96, { echo: [0.75, 0.32, 0.2], room: [2.4, 0.22] }),
  'dmini-unison-lead': voiced(104, { echo: [0.75, 0.35, 0.22], room: [2, 0.2] }),
  'dmini-three-note-pad': voiced(70, { chorus: [0.3, 0.45], room: [4, 0.32] }),
  'dmini-sweeping-pad': voiced(66, { chorus: [0.25, 0.4], room: [4.4, 0.32] }),
  'dmini-octave-organ': voiced(108, { chorus: [5, 0.25], room: [1.4, 0.18] }),
  'dmini-poly-pluck': voiced(118, {
    chorus: [0.5, 0.3],
    echo: [0.75, 0.32, 0.2],
    room: [1.6, 0.18],
  }),
  'dmini-ring-bells': voiced(80, { echo: [0.75, 0.3, 0.16], room: [3.6, 0.34] }),
  'dmini-ring-growl': voiced(98, { drive: [0.25, 4200], room: [0.9, 0.12] }),
  'dmini-random-bleeps': voiced(100, { echo: [0.75, 0.4, 0.24], room: [2.6, 0.26] }),
  'dmini-saw-zap': voiced(120, { echo: [0.75, 0.4, 0.24], room: [1.8, 0.2] }),
  'dmini-breathy-flute': voiced(84, { room: [2.6, 0.3] }),
  'dmini-brass-swell': voiced(116, { chorus: [0.5, 0.3], room: [1.6, 0.2] }),

  // ── From the Model D ──
  'nightcall-bass': voiced(90, { drive: [0.15, 4000], chorus: [0.4, 0.25] }),
  'industrial-pump-bass': voiced(90, { drive: [0.2, 3200], room: [0.8, 0.1] }),
  'radiophonic-gallop-bass': voiced(120, { echo: [1 / 3, 0.25, 0.14], room: [1.6, 0.18] }),
  'octave-sequence-bass': voiced(113, { echo: [0.75, 0.3, 0.14], room: [1.4, 0.12] }),
  'receding-arpeggio': voiced(100, { echo: [0.75, 0.42, 0.26], room: [3.6, 0.3] }),
  'rainbow-organ-arp': voiced(140, { echo: [0.5, 0.45, 0.3], room: [2.2, 0.2] }),
  'berlin-lfo-pulse': voiced(120, { echo: [0.75, 0.4, 0.24], room: [3, 0.24] }),
  'bright-seq-arp': voiced(126, { echo: [0.75, 0.3, 0.18], room: [1.2, 0.14] }),
  'tycho-awake-pluck': voiced(176, {
    chorus: [0.5, 0.4],
    echo: [1.5, 0.35, 0.22],
    room: [2.4, 0.24],
  }),
  'satchidananda-harp': voiced(100, { room: [3.4, 0.32] }),
  'tsugaru-shamisen': voiced(138, { room: [0.9, 0.16] }),
  'expanding-universe-pluck': voiced(90, { echo: [0.75, 0.38, 0.22], room: [2.6, 0.24] }),
  'mbira-nhemamusasa': voiced(120, { room: [1.4, 0.2] }),
  'dark-tail-pluck': voiced(46, { echo: [0.5, 0.35, 0.2], room: [4.4, 0.36] }),
  'looking-glass-marimba': voiced(108, { room: [1.8, 0.24] }),
  'sugar-plum-celesta': voiced(60, { room: [2.6, 0.3] }),
  'whatd-i-say-wurlitzer': voiced(177, { drive: [0.25, 4200], room: [1, 0.14] }),
  'paris-musette': voiced(100, { room: [1.4, 0.2] }),
  'jimmy-smith-organ': voiced(130, { drive: [0.18, 4600], room: [1.2, 0.16] }),
  'oldfield-tubular-bells': voiced(144, { room: [3.6, 0.32] }),
  'glass-harmonica': voiced(60, { chorus: [0.2, 0.25], room: [4, 0.36] }),
  'enola-gay-lead': voiced(140, {
    chorus: [0.5, 0.3],
    echo: [0.75, 0.28, 0.16],
    room: [1.6, 0.18],
  }),
  'computer-love-melody': voiced(128, { echo: [0.75, 0.3, 0.18], room: [1.8, 0.2] }),
  'telstar-clavioline': voiced(150, { echo: [0.5, 0.35, 0.2], room: [2.4, 0.28] }),
  'stately-swell-lead': voiced(108, { chorus: [0.3, 0.35], room: [3, 0.28] }),
  'fast-prog-lead': voiced(169, { echo: [0.75, 0.25, 0.14], room: [1.6, 0.18] }),
  'backwards-guitar-swell': voiced(103, { drive: [0.2, 4400], room: [2, 0.22] }),
  'clay-ocarina': voiced(201, { room: [2.8, 0.3] }),
  'tomita-french-horn': voiced(100, { chorus: [0.25, 0.25], room: [3.4, 0.32] }),
  'flight-strings': voiced(60, { chorus: [0.25, 0.35], room: [4.2, 0.36] }),
  'ascent-swell-pad': voiced(35, { echo: [0.5, 0.45, 0.24], room: [4.8, 0.4] }),
  'aguirre-choir': voiced(50, { chorus: [0.2, 0.45], room: [5, 0.42] }),
  'triangle-swell-pad': voiced(48, { room: [4.6, 0.32] }),
  'tanpura-drone': voiced(60, { room: [2.4, 0.24] }),
  'harbour-foghorn': voiced(50, { echo: [0.75, 0.3, 0.16], room: [4.4, 0.36] }),
  'inception-braam': voiced(50, { drive: [0.22, 3000], room: [4.2, 0.26] }),
  'popping-pluck': voiced(120, { echo: [0.75, 0.25, 0.16], room: [1.2, 0.16] }),
  'kids-indie-lead': voiced(123, {
    chorus: [0.5, 0.35],
    echo: [0.75, 0.3, 0.18],
    room: [1.8, 0.2],
  }),

  // ── Its own ──
  'dmini-round-for-three': voiced(104, { room: [3, 0.3] }),
  'dmini-shuffled-deck': voiced(116, { echo: [0.75, 0.35, 0.18], room: [1.4, 0.14] }),
  'dmini-stacked-sixteenths': voiced(136, {
    chorus: [0.4, 0.3],
    echo: [0.75, 0.38, 0.2],
    room: [2.4, 0.2],
  }),
  'dmini-bent-tin-clockwork': voiced(118, { drive: [0.2, 4800], echo: [0.75, 0.35, 0.18] }),
  'dmini-wobble-on-cue': voiced(140, { drive: [0.24, 3600] }),
  'dmini-undertow': voiced(60, { room: [4, 0.24] }),
  'dmini-finger-trills': voiced(100, {
    drive: [0.15, 4800],
    echo: [0.75, 0.3, 0.16],
    room: [1.6, 0.18],
  }),
  'dmini-twin-leads': voiced(112, {
    drive: [0.22, 4000],
    echo: [0.75, 0.25, 0.14],
    room: [1.8, 0.2],
  }),
  'dmini-held-breath': voiced(66, { echo: [0.5, 0.3, 0.16], room: [3.8, 0.36] }),
  'dmini-rusty-music-box': voiced(96, { echo: [0.75, 0.3, 0.14], room: [3, 0.3] }),
  'dmini-open-strings': voiced(72, { room: [4, 0.36] }),
  'dmini-small-hours': voiced(78, { chorus: [0.6, 0.35], room: [1.6, 0.2] }),
  'dmini-pocket-fairground': voiced(150, { room: [1.2, 0.18] }),
  'dmini-slow-lungs': voiced(60, { chorus: [0.2, 0.3], room: [4.2, 0.3] }),
  'dmini-one-key-cathedral': voiced(63, { chorus: [0.25, 0.4], room: [5, 0.42] }),
  'dmini-northern-lights': voiced(54, { echo: [0.75, 0.42, 0.22], room: [5, 0.42] }),
  'dmini-biscuit-tin': voiced(120, { drive: [0.2, 5200], room: [0.7, 0.14] }),
  'dmini-storm-door': voiced(60, { room: [3, 0.24] }),
  'dmini-somebody-at-the-door': voiced(120, { room: [0.9, 0.2] }),
  'dmini-red-alert': voiced(100, { drive: [0.3, 4000], room: [2.2, 0.26] }),
  'dmini-numbers-station': voiced(80, { drive: [0.2, 3200], echo: [0.5, 0.35, 0.16] }),
  'dmini-generator-room': voiced(60, { drive: [0.25, 3600], room: [3.4, 0.28] }),
  'dmini-robot-gossip': voiced(110, { echo: [0.25, 0.3, 0.14], room: [1.2, 0.18] }),
  'dmini-anchor-and-kite': voiced(92, { room: [2.2, 0.26] }),
  'dmini-side-door': voiced(124, {
    chorus: [0.4, 0.3],
    echo: [0.75, 0.38, 0.22],
    room: [1.8, 0.2],
  }),
  'dmini-one-finger-riff': voiced(132, { drive: [0.3, 3800], room: [1.2, 0.16] }),
  'dmini-sweet-and-sour': voiced(84, { echo: [0.75, 0.3, 0.14], room: [4, 0.36] }),
  'dmini-loaded-dice': voiced(120, {
    chorus: [0.3, 0.35],
    echo: [0.75, 0.4, 0.2],
    room: [2.6, 0.24],
  }),
  'dmini-turned-while-recording': voiced(122, { echo: [0.75, 0.38, 0.2], room: [1.4, 0.16] }),
};

export const DRY: Record<string, string> = {
  'dmini-unison-bass': LOW,
  'seq-pulse':
    'It is meant to be tight: an echo or a room would fill the stops that make its rhythm.',
  'dmini-two-for-one':
    'Its echo is already in it: each key plays twice, and another repeat would muddle which note comes first.',
  'planet-rock-bass': 'It leaves room for a drum machine: an echo or a room would fill it.',
  'riders-piano-bass': LOW,
  'muted-house-bass': 'The dead stops are what make it bounce, and a tail would cover them.',
  'bouncy-two-osc-bass':
    'Its spring is the contour, over in a fifth of a second: a room would soften it.',
  'heavy-slow-bass': LOW,
  'octave-seq-bass':
    'The octave jumps have to stay separate, and an echo would land on the next one.',
  'chopped-drive-bass': 'The LFO is the rhythm: repeats would fill the gaps it cuts.',
  'bluegrass-banjo': 'A fast roll is clear because each note is gone before the next.',
  'baroque-hoedown-pluck':
    'It is quick and close, and the squeak on each note is all the decoration it needs.',
  'baroque-line-voice': 'Two-part writing has to be heard note by note: a room would blur it.',
  'plain-pulse-lead': 'Being bare is its lesson: one wave behind a still filter.',
  'invaders-march': 'The arcade board had one small speaker and nothing after it.',
  'dmini-every-note-yawns':
    'An echo would open its mouth over a note that is closing, and each yawn should be heard alone.',
  'dmini-three-floors-down': LOW,
  'dmini-grit-under-the-nails':
    'The noise on each note must stop with it: a tail would turn the dirt to hiss.',
  'dmini-double-stops': 'Dry wood is the sound: two short strings, close to the ear.',
  'dmini-two-hums':
    'What you listen for is the beating of its own oscillators, and a chorus or a room would add beats of its own.',
};
