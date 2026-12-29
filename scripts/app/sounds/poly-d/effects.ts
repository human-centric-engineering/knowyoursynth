/**
 * The Poly D's effects (`f-library-blueprint` t-507), timed to each sound's default pattern: every patch is here once, in
 * `EFFECTS` or, left dry on purpose, in `DRY` with why. Its own chorus and distortion come first, so a patch that has
 * them on gets neither from the rack. See `.context/app/patch-effects.md`.
 */
import type { PatternFx } from '@/lib/app/sequencer/pattern';
import { voiced } from '@/scripts/app/sounds/effects-kit';

export const EFFECTS: Record<string, PatternFx> = {
  // ── Chords and keys: a room to stand in, and an echo where they leave gaps ──
  'pd-poly-brass': voiced(108, { echo: [0.75, 0.25, 0.14], room: [1.6, 0.18] }),
  'pd-fifth-stab': voiced(124, { echo: [0.75, 0.42, 0.24], room: [1.8, 0.18] }),
  'pd-organ-keys': voiced(120, { room: [1.1, 0.16] }),
  'pd-poly-pluck': voiced(112, { echo: [0.75, 0.36, 0.22], room: [1.5, 0.16] }),
  'pd-glass-keys': voiced(90, { echo: [0.75, 0.35, 0.2], room: [2.8, 0.26] }),
  'pd-hanging-chords': voiced(84, { echo: [0.75, 0.3, 0.16], room: [2.4, 0.22] }),
  'pd-dist-chords': voiced(96, { room: [1.6, 0.2] }),
  'pd-feedback-chords': voiced(80, { room: [2, 0.2] }),
  'pd-dancing-own-chords': voiced(117, {
    chorus: [0.6, 0.3],
    echo: [0.75, 0.25, 0.12],
    room: [1.4, 0.14],
  }),
  'pd-bedroom-chords': voiced(80, { room: [1.2, 0.18] }),
  'pd-melancholy-hill-chords': voiced(120, { echo: [0.5, 0.25, 0.14], room: [1.6, 0.18] }),
  'pd-sleepyhead-chords': voiced(128, {
    chorus: [0.8, 0.35],
    echo: [0.75, 0.38, 0.2],
    room: [1.8, 0.2],
  }),
  'pd-nuvole-keys': voiced(72, { chorus: [0.3, 0.15], room: [3, 0.3] }),
  'pd-dub-techno-chord': voiced(124, { echo: [0.75, 0.62, 0.36], room: [3.6, 0.28] }),
  'pd-watering-flower-keys': voiced(92, { echo: [0.75, 0.4, 0.22], room: [2.6, 0.24] }),
  'pd-zouk-stabs': voiced(124, { echo: [0.5, 0.2, 0.12], room: [1.2, 0.16] }),
  'pd-gospel-organ': voiced(72, { room: [2.8, 0.26] }),
  'pd-montara-vibes': voiced(96, { room: [2.2, 0.24] }),
  'pd-street-life-keys': voiced(104, { echo: [0.75, 0.22, 0.12], room: [1.4, 0.16] }),
  'pd-musette-accordion': voiced(108, { room: [1.4, 0.2] }),
  'pd-qawwali-harmonium': voiced(96, { room: [2, 0.24] }),

  // ── Pads and drones: long rooms; an echo only where a tune leaves room for it ──
  'pd-chorus-pad': voiced(70, { room: [3.8, 0.3] }),
  'pd-drone-chords': voiced(72, { room: [3.4, 0.28] }),
  'pd-octave-voicing': voiced(70, { room: [3, 0.28] }),
  'pd-airy-hp-chords': voiced(68, { echo: [0.75, 0.35, 0.18], room: [4.2, 0.34] }),
  'pd-sonar-drone-pad': voiced(60, { echo: [0.75, 0.4, 0.2], room: [4.6, 0.36] }),
  'pd-silver-cloud-pad': voiced(112, { echo: [0.75, 0.32, 0.16], room: [2.4, 0.22] }),
  'pd-chillwave-pad': voiced(90, { echo: [0.75, 0.25, 0.12], room: [2.2, 0.24] }),
  'pd-lights-music-pad': voiced(124, { echo: [0.75, 0.3, 0.15], room: [2.6, 0.24] }),
  'pd-somnium-pad': voiced(50, { room: [5, 0.38] }),
  'pd-silence-answer-pad': voiced(54, { room: [4.4, 0.32] }),
  'pd-novus-pad': voiced(56, { room: [5, 0.38] }),
  'pd-chill-out-pad': voiced(60, { echo: [0.75, 0.42, 0.2], room: [4, 0.3] }),
  'pd-face-of-waters-pad': voiced(60, { room: [4.2, 0.32] }),
  'pd-photosynthesis-pad': voiced(72, { echo: [1, 0.38, 0.18], room: [4, 0.32] }),
  'pd-passion-pad': voiced(56, { room: [4.4, 0.34] }),
  'pd-namlook-air-pad': voiced(66, { echo: [1, 0.45, 0.2], room: [4.6, 0.34] }),
  'pd-planetary-pad': voiced(50, { room: [5, 0.36] }),
  'pd-magic-place-pad': voiced(60, { echo: [1, 0.5, 0.24], room: [4.8, 0.38] }),
  'pd-static-king-pad': voiced(48, { room: [4.6, 0.34] }),
  'pd-organ-drone': voiced(40, { room: [4, 0.26] }),
  'pd-heresy-drone': voiced(40, { room: [5, 0.34] }),
  'pd-aeolian-drone': voiced(40, { room: [4.4, 0.32] }),

  // ── Strings: a hall, and never a rack chorus on a solo player ──
  'pd-string-pad': voiced(66, { room: [3, 0.26] }),
  'pd-philly-strings': voiced(104, { room: [2.4, 0.24] }),
  'pd-loves-theme-strings': voiced(112, { room: [2.2, 0.24] }),
  'pd-out-of-africa-strings': voiced(60, { room: [3.8, 0.32] }),
  'pd-enta-omri-strings': voiced(72, { room: [2.2, 0.24] }),
  'pd-cajun-fiddle': voiced(132, { room: [0.9, 0.14] }),
  'pd-world-of-echo-cello': voiced(66, { echo: [0.75, 0.45, 0.26], room: [2.6, 0.24] }),

  // ── Arpeggios and sequences: echoes that fall between the notes, never on them ──
  'pd-arp-chords': voiced(110, { echo: [0.75, 0.36, 0.2], room: [1.8, 0.18] }),
  'pd-round-robin': voiced(118, { echo: [0.75, 0.35, 0.2], room: [1.4, 0.16] }),
  'pd-rotating-arp': voiced(112, { echo: [0.75, 0.38, 0.2], room: [2.2, 0.2] }),
  'pd-sparkle-arp': voiced(100, { echo: [0.75, 0.42, 0.22], room: [3, 0.26] }),
  'pd-supernature-arp': voiced(120, { echo: [0.75, 0.28, 0.14], room: [1.2, 0.14] }),
  'pd-mount-vision-arp': voiced(72, { echo: [0.75, 0.45, 0.24], room: [3.6, 0.3] }),
  'pd-heart-of-glass-seq': voiced(112, {
    chorus: [0.5, 0.3],
    echo: [0.75, 0.3, 0.16],
    room: [1.4, 0.16],
  }),
  'pd-number-one-arp': voiced(128, {
    chorus: [0.7, 0.35],
    echo: [0.75, 0.32, 0.18],
    room: [2, 0.2],
  }),
  'pd-smalltown-arp': voiced(120, {
    chorus: [0.4, 0.3],
    echo: [0.75, 0.3, 0.18],
    room: [2.2, 0.22],
  }),
  'pd-sunset-arp': voiced(100, { echo: [0.75, 0.36, 0.2], room: [2.4, 0.24] }),
  'pd-silhouettes-arp': voiced(108, { echo: [0.75, 0.32, 0.18], room: [2, 0.22] }),
  'pd-chip-meditation-arp': voiced(112, { echo: [1, 0.4, 0.22], room: [3.2, 0.28] }),
  'pd-overdrive-arp': voiced(118, { echo: [0.75, 0.36, 0.2], room: [2.4, 0.2] }),
  'pd-oh-lamour-seq': voiced(124, {
    chorus: [0.6, 0.3],
    echo: [0.75, 0.3, 0.18],
    room: [1.2, 0.14],
  }),
  'pd-sky-was-pink-arp': voiced(124, {
    chorus: [0.25, 0.35],
    echo: [0.75, 0.48, 0.26],
    room: [3.4, 0.28],
  }),
  'pd-chromium-echoes-seq': voiced(72, { echo: [0.75, 0.55, 0.32], room: [4.2, 0.32] }),
  'pd-computer-chatter': voiced(120, { echo: [0.75, 0.3, 0.16], room: [1.6, 0.18] }),

  // ── Plucks ──
  'pd-kora-pluck': voiced(108, { room: [1.6, 0.2] }),
  'pd-oud-pluck': voiced(80, { room: [1.4, 0.2] }),
  'pd-guzheng-pluck': voiced(84, { echo: [0.75, 0.22, 0.12], room: [2.2, 0.24] }),
  'pd-steel-guitar-pluck': voiced(72, { echo: [0.5, 0.3, 0.2], room: [2.4, 0.26] }),
  'pd-american-beauty-pluck': voiced(112, { echo: [0.75, 0.28, 0.14], room: [2, 0.24] }),
  'pd-soul-harp': voiced(84, { room: [2.6, 0.28] }),
  'pd-mandolin-tremolo': voiced(96, { room: [1.4, 0.18] }),
  'pd-sitar-buzz': voiced(80, { echo: [0.75, 0.28, 0.14], room: [2, 0.22] }),
  'pd-celtic-harp': voiced(84, { room: [2.8, 0.28] }),

  // ── Leads: an echo set under the line ──
  'pd-dist-lead': voiced(96, { echo: [0.75, 0.35, 0.22], room: [2, 0.18] }),
  'pd-uni-duo-lead': voiced(92, { echo: [0.75, 0.3, 0.18], room: [2, 0.2] }),
  'pd-buzz-lead': voiced(90, { chorus: [0.5, 0.35], room: [1.8, 0.2] }),
  'pd-rave-stab': voiced(132, { echo: [0.75, 0.3, 0.16], room: [1.8, 0.2] }),
  'pd-reed-lead': voiced(92, { echo: [0.75, 0.28, 0.16], room: [1.6, 0.2] }),
  'pd-gliding-solo': voiced(125, { echo: [0.75, 0.32, 0.2], room: [1.8, 0.18] }),
  'pd-clean-melody': voiced(128, { echo: [0.5, 0.28, 0.18], room: [1.4, 0.18] }),
  'pd-squelch-glide-lead': voiced(104, { echo: [0.75, 0.24, 0.14], room: [1, 0.12] }),
  'pd-steel-swell-duo': voiced(66, { echo: [0.75, 0.4, 0.24], room: [3.6, 0.32] }),
  'pd-funky-worm-lead': voiced(104, { echo: [0.5, 0.26, 0.16], room: [1.2, 0.14] }),
  'pd-summer-madness-lead': voiced(72, { echo: [0.75, 0.38, 0.24], room: [2.6, 0.26] }),
  'pd-expansions-lead': voiced(88, { echo: [0.75, 0.45, 0.28], room: [3, 0.26] }),
  'pd-magic-fly-lead': voiced(118, { echo: [1, 0.36, 0.22], room: [2.4, 0.22] }),
  'pd-wayward-lead': voiced(128, { echo: [0.75, 0.28, 0.16], room: [2.2, 0.2] }),
  'pd-bulletproof-lead': voiced(124, { echo: [0.75, 0.26, 0.16], room: [1, 0.12] }),
  'pd-polish-girl-lead': voiced(112, { echo: [0.75, 0.42, 0.24], room: [2.2, 0.24] }),
  'pd-over-and-over-riff': voiced(126, { echo: [0.25, 0.2, 0.12], room: [0.8, 0.12] }),
  'pd-french-disko-lead': voiced(132, { drive: [0.22, 4000], room: [0.9, 0.16] }),
  'pd-stratus-feedback-lead': voiced(120, { echo: [0.75, 0.28, 0.18], room: [1.4, 0.16] }),
  'pd-hari-meru-lead': voiced(96, { echo: [1 / 3, 0.3, 0.18], room: [1.4, 0.18] }),
  'pd-donence-lead': voiced(100, { echo: [0.5, 0.34, 0.22], room: [1.8, 0.2] }),
  'pd-rai-lead': voiced(112, { echo: [0.75, 0.32, 0.2], room: [1.6, 0.18] }),
  'pd-rhayader-lead': voiced(132, { echo: [0.75, 0.28, 0.18], room: [2.4, 0.24] }),
  'pd-morning-sunrise-lead': voiced(100, { echo: [0.75, 0.28, 0.18], room: [1.4, 0.16] }),
  'pd-lucifer-lead': voiced(120, {
    chorus: [0.4, 0.3],
    echo: [0.75, 0.32, 0.2],
    room: [1.6, 0.16],
  }),
  'pd-gaita-drone': voiced(108, { room: [1.8, 0.2] }),

  // ── Wind: a room and nothing that says synth ──
  'pd-tin-whistle': voiced(116, { room: [1.4, 0.2] }),
  'pd-ney-flute': voiced(56, { room: [3.4, 0.32] }),
  'pd-morning-mood-flute': voiced(80, { room: [2.8, 0.28] }),
  'pd-bansuri': voiced(60, { echo: [0.75, 0.3, 0.16], room: [3.2, 0.3] }),
  'pd-ocarina': voiced(92, { room: [2.4, 0.26] }),

  // ── Brass ──
  'pd-mariachi-trumpets': voiced(112, { room: [1.4, 0.2] }),
  'pd-funk-horn-section': voiced(108, { room: [0.9, 0.16] }),
  'pd-rock-horn-riff': voiced(120, { room: [1.4, 0.18] }),
  'pd-valkyries-brass': voiced(108, { room: [3, 0.28] }),
  'pd-ska-horns': voiced(144, { echo: [0.75, 0.24, 0.12], room: [1.1, 0.16] }),

  // ── Basses that can take a little ──
  'pd-acid-bass': voiced(126, { echo: [0.75, 0.32, 0.16], room: [1, 0.1] }),
  'pd-osc4-wobble': voiced(90, { drive: [0.2, 3600], room: [0.9, 0.1] }),
  'pd-hollywood-octave-bass': voiced(112, { room: [1.4, 0.12] }),
  'pd-ninos-parque-bass': voiced(124, { drive: [0.18, 3600], echo: [0.75, 0.22, 0.1] }),
  'pd-arp-bass': voiced(118, { echo: [0.75, 0.24, 0.12], room: [0.9, 0.1] }),
  'pd-dirty-talk-seq': voiced(120, { echo: [0.75, 0.28, 0.14], room: [1, 0.12] }),

  // ── Noise, drums and noises off ──
  'pd-noise-surf': voiced(40, { room: [3.4, 0.24] }),
  'pd-environments-ocean': voiced(40, { room: [4, 0.26] }),
  'pd-fly-like-eagle-whoosh': voiced(60, { echo: [0.75, 0.5, 0.28], room: [3.4, 0.28] }),
  'pd-feedback-howl': voiced(60, { echo: [0.75, 0.5, 0.24], room: [4, 0.3] }),
  'pd-singing-bowl': voiced(40, { room: [4.6, 0.32] }),
  'pd-syndrum-fall': voiced(118, { echo: [0.75, 0.35, 0.22], room: [1.4, 0.18] }),
  'pd-tom-fill': voiced(112, { room: [1.6, 0.22] }),

  // ── The thirteen new ones ──
  'pd-bells-on-the-wheel': voiced(96, { echo: [0.75, 0.35, 0.18], room: [3.2, 0.28] }),
  'pd-gravel-bass': voiced(140, { drive: [0.2, 4200], room: [0.8, 0.08] }),
  'pd-shutter-chords': voiced(128, { echo: [0.75, 0.38, 0.2], room: [2.6, 0.24] }),
  'pd-two-tone-siren': voiced(72, { echo: [0.75, 0.6, 0.34], room: [2.4, 0.22] }),
  'pd-two-clocks': voiced(88, { echo: [0.75, 0.38, 0.22], room: [2, 0.2] }),
  'pd-tissue-strings': voiced(104, { room: [2.4, 0.26] }),
  'pd-icicle-arp': voiced(108, {
    chorus: [0.3, 0.25],
    echo: [0.75, 0.42, 0.24],
    room: [3.6, 0.3],
  }),
  'pd-floor-gives-way': voiced(124, { chorus: [0.35, 0.3], room: [1.2, 0.12] }),
  'pd-one-becomes-four': voiced(100, { room: [2, 0.24] }),
  'pd-root-and-fifth': voiced(116, { room: [1, 0.12] }),
  'pd-garage-fuzz-organ': voiced(136, { room: [1.2, 0.2] }),
  'pd-four-singers': voiced(100, { echo: [0.75, 0.32, 0.18], room: [2, 0.22] }),
  'pd-first-chords': voiced(104, { echo: [0.75, 0.24, 0.12], room: [1.6, 0.18] }),
};

const LOW = 'All low end: a room or an echo would blur the one thing it is for.';
const TIGHT = 'Meant to be tight: the gap after each note is part of the groove.';

export const DRY: Record<string, string> = {
  'pd-sub-bass': LOW,
  'pd-drill-slide-bass': LOW,
  'pd-between-sheets-bass': LOW,
  'pd-bass-pedals': LOW,
  'pd-deep-house-bass': LOW,
  'pd-sunshine-bass': LOW,
  'pd-self-osc-kick': 'A kick drum: all low end, and it has to stop before the next one.',
  'pd-funk-bass': TIGHT,
  'pd-autobahn-bass': TIGHT,
  'pd-outstanding-bass': TIGHT,
  'pd-fantastic-voyage-bass': TIGHT,
  'pd-haboglabotribin-bass': TIGHT,
  'pd-unison-bass': TIGHT,
  'pd-jealous-bass': TIGHT,
  'pd-machine-gun-clav': TIGHT,
  'pd-feedback-growl': 'All low end, and its own feedback already fills the space round it.',
  'pd-glide-whistle': 'Imitates a slide whistle blown right beside you.',
  'pd-agenda-bass':
    'Its own distortion is on and it is meant to be in your face: a room would push it back.',
  'pd-reese-bass':
    'The slow beating of its oscillators is the sound, and its own chorus is already on it.',
  'pd-banda-tuba': 'Imitates a tuba heard close by, in the street, where there is no room to hear.',
  'pd-noise-snare': 'A dry drum machine snare: the tight stop is what makes it one.',
  'pd-detroit-hats': 'Hi-hats at sixteenths: any tail would fill the gaps that make the rhythm.',
  'pd-new-jack-snare': 'A short, cracking snare: the dead stop after it is the style.',
  'pd-samba-shaker': 'A shaker at sixteenths, heard close by: a tail would smear the accents.',
  'pd-invader-march': 'Imitates an arcade cabinet’s own small speaker, close to the player.',
};
