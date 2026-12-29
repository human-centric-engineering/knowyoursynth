/**
 * The Behringer D MINI's library sounds, as specs for `lesson-writer.ts` (t-387). Its spec has no example patches, so
 * these are written from what its panel does: the three VCOs stacked by MODE (unison, octaves, fifths), dealt out as
 * three-note chords in POLY, multiplied in the RING modes, and the one contour and four-wave LFO over them. The Model
 * D's and the Minimoog's libraries are listed beside them as sibling sounds. The first fourteen are here, the Model D's
 * that were written again for this panel in `carried.ts`, and the rest of its own in
 * `own.ts`, `lines.ts` and `textures.ts` (t-510). After an edit, write
 * the library again and run its check:
 *
 *   npx tsx scripts/app/sounds/write.ts d-mini
 *   npm run check:synths -- d-mini --compare
 *
 * See `.context/app/sound-specs.md`.
 */
import { FROM_MODEL_D } from '@/scripts/app/sounds/d-mini/carried';
import { LINES } from '@/scripts/app/sounds/d-mini/lines';
import { OWN } from '@/scripts/app/sounds/d-mini/own';
import { TEXTURES } from '@/scripts/app/sounds/d-mini/textures';
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';

export { EFFECTS } from '@/scripts/app/sounds/d-mini/effects';

/** A three-note chord at `beat`: each note a VCO of its own in POLY. */
const chord = (beat: number, notes: number[], len: number): [number, number, number][] =>
  notes.map((n) => [beat, n, len]);

const FIRST: SoundSpec[] = [
  {
    id: 'dmini-unison-bass',
    name: 'Unison Bass',
    ref: 'All three VCOs on one note an octave down, pulled slightly apart, through a filter that closes after each note',
    artist: 'Synth-pop',
    tags: ['bass', 'unison', 'analog'],
    level: 1,
    blurb: 'A thick, rounded bass with a soft snap at the start of each note.',
    how: 'UNI puts all three VCOs on the one key, and a little DETUNE pulls them apart so they beat against each other and sound wider than one. SCALE at 16′ drops them an octave. The filter sits low and the contour opens it at each note, then falls to a low sustain, so every note starts bright and settles into a round tone.',
    bpm: 112,
    riff: [
      [0, 36, 0.45],
      [0.5, 36, 0.45],
      [1, 48, 0.45],
      [1.5, 36, 0.45],
      [2, 39, 0.45],
      [2.5, 41, 0.45],
      [3, 43, 0.45],
      [3.5, 46, 0.45],
    ],
    steps: [
      {
        title: 'Three VCOs on one note, an octave down',
        module: 'mode',
        why: 'MODE on UNI stacks all three VCOs on each key, SCALE at 16′ drops them an octave, and DETUNE pulls them a little apart.',
        set: { 'voice.mode': 'uni', 'osc.scale': '16', 'osc.detune': 1.2 },
        notes: { 'osc.detune': 'just enough to hear them beat' },
        listen: 'a wide, buzzing low note with a slow shimmer in it.',
      },
      {
        title: 'A filter that snaps shut',
        module: 'filter',
        why: 'CUTOFF low with a little EMPHASIS, and CNTR AMT opening it at each note. The contour falls fast to a low SUSTAIN.',
        set: {
          'filter.cutoff': -2,
          'filter.emphasis': 3,
          'filter.contour': 5,
          'contour.decay': 3.5,
          'contour.sustain': 3,
        },
        listen: 'a bright snap at the start of every note, settling into a round tone.',
      },
    ],
    context: {
      'voice.mode':
        'In this sound: UNI gives one key all three VCOs, the D MINI’s way to a fat mono bass.',
    },
    tweaks: [
      {
        id: 'osc.detune',
        try: 'Turn DETUNE to 0',
        hear: 'The three VCOs locked together: narrower and harder.',
      },
      {
        id: 'osc.wave',
        try: 'Set WAVEFORM to the square',
        hear: 'A hollower bass, like a reed.',
      },
    ],
  },
  {
    id: 'dmini-squelch-line',
    name: 'Squelch Line',
    ref: 'A resonant sawtooth line whose filter is kicked open on every note and drops straight back',
    artist: 'Acid house',
    tags: ['seq', 'acid', 'bass'],
    level: 2,
    blurb: 'A rubbery, squelching sixteenth-note line.',
    how: 'One sawtooth stack, an octave down, through a filter set low with high EMPHASIS. The contour has no sustain and a short decay, so each note kicks the cutoff up and drops straight back: the resonance makes that move squelch. The filter has no keyboard tracking, so the higher notes come through darker and rounder.',
    bpm: 126,
    riff: [
      [0, 36, 0.22],
      [0.25, 36, 0.22],
      [0.5, 48, 0.22],
      [0.75, 36, 0.22],
      [1, 39, 0.22],
      [1.25, 36, 0.22],
      [1.5, 46, 0.22],
      [1.75, 36, 0.22],
      [2, 36, 0.22],
      [2.25, 43, 0.22],
      [2.5, 36, 0.22],
      [2.75, 48, 0.22],
      [3, 39, 0.22],
      [3.25, 41, 0.22],
      [3.5, 36, 0.22],
      [3.75, 46, 0.22],
    ],
    steps: [
      {
        title: 'One tight sawtooth, an octave down',
        module: 'mode',
        why: 'MODE on UNI, so each note is all three VCOs in tune, and SCALE at 16′.',
        set: { 'voice.mode': 'uni', 'osc.scale': '16' },
        listen: 'a bright, buzzing low saw.',
      },
      {
        title: 'Resonance, kicked open on every note',
        module: 'filter',
        why: 'CUTOFF low, EMPHASIS high and CNTR AMT well up. A short DECAY and no SUSTAIN make each note a quick sweep down.',
        set: {
          'filter.cutoff': -2.5,
          'filter.emphasis': 7.5,
          'filter.contour': 6,
          'contour.decay': 3,
          'contour.sustain': 0,
        },
        notes: { 'filter.emphasis': 'high, for the squelch, short of whistling' },
        listen: 'a rubbery squelch on every note.',
      },
    ],
    context: {},
    tweaks: [
      {
        id: 'filter.contour',
        try: 'Turn CNTR AMT up and down while it plays',
        hear: 'The squelch growing from a soft blip to a wide-open zap.',
      },
      {
        id: 'contour.decay',
        try: 'Lower DECAY to 2',
        hear: 'Shorter, tighter blips.',
      },
    ],
  },
  {
    id: 'dmini-fifths-lead',
    name: 'Fifths Lead',
    ref: 'The three VCOs tuned as a root, a fifth and an octave below, a big singing lead with delayed-feeling vibrato',
    artist: 'Progressive rock',
    tags: ['lead', 'fifths', 'vibrato'],
    level: 2,
    blurb: 'A huge, organ-like lead that sounds a power chord on every key.',
    how: '5TH tunes the three VCOs as the note, a fifth above it and an octave below, so a single key sounds a power chord. The filter is partly open and the contour swells it a little at each note. OSC MOD sends a slow triangle LFO to the pitch for vibrato.',
    bpm: 96,
    riff: [
      [0, 60, 0.9],
      [1, 63, 0.9],
      [2, 65, 1.8],
      [4, 67, 0.9],
      [5, 70, 0.9],
      [6, 67, 1.8],
    ],
    steps: [
      {
        title: 'A power chord on one key',
        module: 'mode',
        why: 'MODE on 5TH: the note, a fifth above and an octave below.',
        set: { 'voice.mode': 'fifth' },
        listen: 'a full, hollow chord on every key.',
      },
      {
        title: 'Soften the top',
        module: 'filter',
        why: 'CUTOFF part way down with a touch of EMPHASIS, and a little contour so each note opens as it starts.',
        set: {
          'filter.cutoff': 1,
          'filter.emphasis': 2,
          'filter.contour': 3,
          'contour.attack': 1,
          'contour.decay': 5,
          'contour.sustain': 7,
          'contour.decayOn': true,
        },
        listen: 'a warmer lead with a soft bloom at the start of each note.',
      },
      {
        title: 'Vibrato',
        module: 'mod',
        why: 'OSC MOD on, MOD DEPTH low and the triangle LFO at about five cycles a second.',
        set: { 'mod.toOsc': true, 'mod.depth': 1.5, 'lfo.rate': 5.4, 'lfo.shape': 'tri' },
        listen: 'a gentle vibrato on every note.',
      },
    ],
    context: {
      'voice.mode':
        'In this sound: 5TH is the Minimoog player’s favourite tuning, the oscillators set a fifth and an octave apart, here on one switch.',
    },
    tweaks: [
      {
        id: 'voice.mode',
        try: 'Set MODE to OCT',
        hear: 'Octaves instead of the fifth: a cleaner, organ-like stack.',
      },
      {
        id: 'mod.depth',
        try: 'Turn MOD DEPTH to 0',
        hear: 'A straight tone with no vibrato.',
      },
    ],
  },
  {
    id: 'dmini-unison-lead',
    name: 'Wide Unison Lead',
    ref: 'Three sawtooths on one key, detuned wide, through an open, slightly resonant filter',
    artist: 'Synthwave',
    tags: ['lead', 'unison', 'detuned'],
    level: 1,
    blurb: 'A broad, buzzing lead that sounds like several synths at once.',
    how: 'UNI stacks all three VCOs on the key and DETUNE spreads them well apart, so they swirl against each other. The filter stays mostly open with a little EMPHASIS, and the contour holds the note at full while the key is down.',
    bpm: 104,
    riff: [
      [0, 67, 0.45],
      [0.5, 70, 0.45],
      [1, 72, 1.4],
      [2.5, 70, 0.45],
      [3, 67, 0.9],
    ],
    steps: [
      {
        title: 'Three VCOs, spread wide',
        module: 'mode',
        why: 'MODE on UNI and DETUNE well up.',
        set: { 'voice.mode': 'uni', 'osc.detune': 3 },
        listen: 'a swirling, chorus-like buzz.',
      },
      {
        title: 'Take a little top off',
        module: 'filter',
        why: 'CUTOFF a little down, with some EMPHASIS for edge, and a slower release.',
        set: { 'filter.cutoff': 2, 'filter.emphasis': 2.5, 'contour.decay': 4 },
        listen: 'a bright lead that rings on a moment after each note.',
      },
    ],
    context: {},
    tweaks: [
      {
        id: 'osc.detune',
        try: 'Turn DETUNE fully right',
        hear: 'The VCOs a half semitone apart: sour and wild.',
      },
    ],
  },
  {
    id: 'dmini-three-note-pad',
    name: 'Three-Note Pad',
    ref: 'Three-note chords in POLY, each note its own sawtooth, swelling slowly through a soft filter',
    artist: 'Ambient',
    tags: ['pad', 'paraphonic', 'chords'],
    level: 2,
    blurb: 'A slow, warm pad that plays three-note chords.',
    how: 'In POLY each held key takes a VCO of its own, so three keys sound three notes. They share the one filter and contour: a slow ATTACK swells the chord in and a long DECAY lets it fade after you let go. A little DETUNE puts each note slightly out of tune with the others, which warms the chord.',
    bpm: 70,
    riff: [
      ...chord(0, [57, 60, 64], 3.8),
      ...chord(4, [55, 59, 62], 3.8),
      ...chord(8, [53, 57, 60], 3.8),
      ...chord(12, [52, 55, 59], 3.8),
    ],
    steps: [
      {
        title: 'A note per VCO, slightly apart',
        module: 'osc',
        why: 'MODE stays on POLY. DETUNE a little up, so the three notes are not quite in tune with each other.',
        set: { 'osc.detune': 0.8 },
        listen: 'chords of up to three notes, with a slow shimmer.',
      },
      {
        title: 'A soft filter',
        module: 'filter',
        why: 'CUTOFF part way down and a little contour to open it as the chord swells.',
        set: { 'filter.cutoff': -0.5, 'filter.contour': 2.5 },
      },
      {
        title: 'Swell in, fade away',
        module: 'env',
        why: 'A slow ATTACK and a long DECAY, which with CONTOUR DECAY on is also the fade after you let go.',
        set: { 'contour.attack': 5.5, 'contour.decay': 6.5, 'contour.sustain': 8 },
        listen: 'each chord swelling in and fading slowly away.',
      },
    ],
    context: {
      'voice.mode':
        'In this sound: POLY. The D MINI is paraphonic: three notes, but one filter and one contour, so a new chord starts the swell again for all of them.',
    },
    tweaks: [
      {
        id: 'osc.wave',
        try: 'Set WAVEFORM to the triangle',
        hear: 'A softer, flute-like pad.',
      },
      {
        id: 'contour.attack',
        try: 'Lower ATTACK to 2',
        hear: 'Chords that start at once, like an organ.',
      },
    ],
  },
  {
    id: 'dmini-sweeping-pad',
    name: 'Sweeping Pad',
    ref: 'POLY chords through a resonant filter that a slow triangle LFO sweeps up and down',
    artist: 'Space rock',
    tags: ['pad', 'sweep', 'resonant'],
    level: 2,
    blurb: 'Slow chords with a resonant sweep moving through them.',
    how: 'Three-note chords in POLY go through a filter with plenty of EMPHASIS. FILTER MODULATION sends the LFO to the cutoff, and a slow triangle moves it up and down, so the resonance sweeps through the chord’s harmonics.',
    bpm: 66,
    riff: [...chord(0, [50, 57, 62], 7.8), ...chord(8, [48, 55, 60], 7.8)],
    steps: [
      {
        title: 'A resonant filter',
        module: 'filter',
        why: 'CUTOFF part way down with EMPHASIS high.',
        set: { 'filter.cutoff': -0.5, 'filter.emphasis': 6 },
        listen: 'a nasal, ringing chord.',
      },
      {
        title: 'Sweep it slowly',
        module: 'mod',
        why: 'FILTER MODULATION on, MOD DEPTH half way and the triangle LFO at under one cycle a second.',
        set: { 'mod.toFilter': true, 'mod.depth': 5, 'lfo.rate': 2.5, 'lfo.shape': 'tri' },
        listen: 'the resonance sweeping slowly up and down through the chord.',
      },
      {
        title: 'Let it breathe',
        module: 'env',
        why: 'A slow ATTACK and a long DECAY.',
        set: { 'contour.attack': 4.5, 'contour.decay': 6.5, 'contour.sustain': 9 },
      },
    ],
    context: {},
    tweaks: [
      {
        id: 'lfo.shape',
        try: 'Press RAND (key 44)',
        hear: 'The cutoff jumping to a new place each cycle instead of sweeping.',
      },
      {
        id: 'lfo.rate',
        try: 'Turn LFO RATE up to 5',
        hear: 'A faster, wah-like wobble.',
      },
    ],
  },
  {
    id: 'dmini-octave-organ',
    name: 'Octave Organ',
    ref: 'The three VCOs in octaves on square waves, held at full: a drawbar organ in miniature',
    artist: 'Soul and funk',
    tags: ['keys', 'organ', 'octaves'],
    level: 1,
    blurb: 'A bright, hollow organ tone with three octaves on every key.',
    how: 'OCT tunes the VCOs to the note and an octave either side of it, like three organ stops pulled at once. The square wave gives the hollow organ colour, and the contour is a plain gate: on at once, held, and off when you let go.',
    bpm: 108,
    riff: [
      [0, 60, 0.4],
      [0.5, 63, 0.4],
      [1, 65, 0.9],
      [2, 67, 0.4],
      [2.5, 70, 0.4],
      [3, 67, 0.9],
    ],
    steps: [
      {
        title: 'Three octaves of square',
        module: 'mode',
        why: 'MODE on OCT and WAVEFORM on the square.',
        set: { 'voice.mode': 'oct', 'osc.wave': 'sq' },
        listen: 'a hollow, three-octave tone.',
      },
      {
        title: 'Round it off',
        module: 'filter',
        why: 'CUTOFF a little down so the top octave does not whistle, and DECAY short so notes stop crisply.',
        set: { 'filter.cutoff': 2, 'contour.decay': 1.5 },
        listen: 'an organ: on at once and off at once.',
      },
    ],
    context: {},
    tweaks: [
      {
        id: 'mod.toOsc',
        try: 'Switch OSC MOD on and turn MOD DEPTH to 1 with LFO RATE at 6',
        hear: 'A fast vibrato, like a rotary speaker.',
      },
    ],
  },
  {
    id: 'dmini-poly-pluck',
    name: 'Poly Pluck',
    ref: 'Short three-note chords on the square wave, the filter plucked open on each one',
    artist: 'Synth-pop',
    tags: ['pluck', 'chords', 'paraphonic'],
    level: 1,
    blurb: 'Bright, short chord stabs that pluck and die away.',
    how: 'POLY gives each key in the chord a VCO. The filter is low and the contour, with no sustain, plucks it open on each chord and lets it close, while the loudness dies away with it.',
    bpm: 118,
    riff: [
      ...chord(0, [60, 64, 67], 0.3),
      ...chord(0.75, [60, 64, 67], 0.3),
      ...chord(1.5, [62, 65, 69], 0.3),
      ...chord(2.5, [59, 62, 67], 0.3),
      ...chord(3.25, [59, 62, 67], 0.3),
    ],
    steps: [
      {
        title: 'Square chords',
        module: 'osc',
        why: 'MODE stays on POLY; WAVEFORM on the square.',
        set: { 'osc.wave': 'sq' },
      },
      {
        title: 'Pluck the filter',
        module: 'filter',
        why: 'CUTOFF low and CNTR AMT up; the contour decays quickly to nothing.',
        set: {
          'filter.cutoff': -1.5,
          'filter.emphasis': 2,
          'filter.contour': 5,
          'contour.decay': 4,
          'contour.sustain': 0,
        },
        listen: 'short, bright chord stabs.',
      },
    ],
    context: {},
    tweaks: [
      {
        id: 'contour.decayOn',
        try: 'Switch CONTOUR DECAY off',
        hear: 'Each chord cut off the moment you let go.',
      },
    ],
  },
  {
    id: 'dmini-ring-bells',
    name: 'Ring Bells',
    ref: 'Two-note dyads through the ring modulator in RING POLY: the two notes multiplied into a struck, bell-like clang',
    artist: 'Electronic',
    tags: ['keys', 'ring-mod', 'bell'],
    level: 3,
    blurb: 'Metallic, bell-like tones that ring and fade.',
    how: 'RING POLY gives two held keys a VCO each, then sends only their product through the ring modulator, which sounds their sum and difference rather than either note. Played as two-note intervals, that is a clangy, inharmonic bell. The triangle wave keeps it pure, and the contour strikes it and lets it ring.',
    bpm: 80,
    riff: [
      [0, 72, 1.8],
      [0, 78, 1.8],
      [2, 70, 1.8],
      [2, 79, 1.8],
      [4, 67, 1.8],
      [4, 74, 1.8],
      [6, 65, 1.8],
      [6, 76, 1.8],
    ],
    steps: [
      {
        title: 'Multiply two notes',
        module: 'mode',
        why: 'MODE on RING POLY and WAVEFORM on the triangle. Play two keys at once: one note alone rings against whatever the other VCO last played.',
        set: { 'voice.mode': 'ringPoly', 'osc.wave': 'tri' },
        listen: 'a clangy, inharmonic tone from each pair of keys.',
      },
      {
        title: 'Strike and ring',
        module: 'env',
        why: 'No SUSTAIN, and a long DECAY, so each pair is struck and rings away.',
        set: { 'contour.decay': 6, 'contour.sustain': 0, 'filter.cutoff': 3 },
        listen: 'bells that ring on and fade.',
      },
    ],
    context: {
      'voice.mode':
        'In this sound: RING POLY. The guide does not say which VCOs the ring modulator takes; here it is VCO 1 times VCO 2.',
    },
    tweaks: [
      {
        id: 'osc.wave',
        try: 'Set WAVEFORM to the sawtooth',
        hear: 'A harsher, buzzier clang, like scrap metal.',
      },
    ],
  },
  {
    id: 'dmini-ring-growl',
    name: 'Ring Growl',
    ref: 'RING on one key with DETUNE up: two near-unison VCOs multiplied into a growling, pulsing bass',
    artist: 'Industrial',
    tags: ['bass', 'ring-mod', 'growl'],
    level: 2,
    blurb: 'A low, gnarly bass with a pulse running through it.',
    how: 'In RING both VCOs play the key and the ring modulator multiplies them. In tune, that is the note an octave up; DETUNE pulls them apart, so the product swells and sinks a few times a second, a growl the plain VCOs cannot make.',
    bpm: 98,
    riff: [
      [0, 36, 0.9],
      [1, 36, 0.45],
      [1.5, 39, 0.45],
      [2, 34, 1.4],
      [3.5, 36, 0.45],
    ],
    steps: [
      {
        title: 'Multiply, slightly out of tune',
        module: 'mode',
        why: 'MODE on RING, SCALE at 16′ and DETUNE well up.',
        set: { 'voice.mode': 'ring', 'osc.scale': '16', 'osc.detune': 4 },
        listen: 'a low tone pulsing a few times a second.',
      },
      {
        title: 'Darken it',
        module: 'filter',
        why: 'CUTOFF down with some EMPHASIS, and a little contour to give each note a bite.',
        set: { 'filter.cutoff': -1, 'filter.emphasis': 3.5, 'filter.contour': 3 },
        listen: 'a dark growl with a bite at the start.',
      },
    ],
    context: {},
    tweaks: [
      {
        id: 'osc.detune',
        try: 'Turn DETUNE back towards the centre',
        hear: 'The pulse slowing until the growl is a still tone an octave up.',
      },
    ],
  },
  {
    id: 'dmini-random-bleeps',
    name: 'Random Bleeps',
    ref: 'A resonant filter jumped to a random place several times a second by the RAND LFO',
    artist: 'Sci-fi soundtrack',
    tags: ['fx', 'sample-and-hold', 'resonant'],
    level: 2,
    blurb: 'A held note burbling with random computer bleeps.',
    how: 'RAND is sample and hold: the LFO jumps to a new random value each cycle. Sent to the cutoff of a filter with high EMPHASIS, each jump lands the resonance on a different harmonic, a stream of bleeps. TRIGGER SYNC starts the pattern afresh with each key.',
    bpm: 100,
    riff: [
      [0, 48, 3.8],
      [4, 51, 3.8],
    ],
    steps: [
      {
        title: 'A ringing filter',
        module: 'filter',
        why: 'MODE on UNI, the narrow pulse, CUTOFF low and EMPHASIS high.',
        set: {
          'voice.mode': 'uni',
          'osc.wave': 'narrow',
          'filter.cutoff': -1,
          'filter.emphasis': 7.5,
        },
        listen: 'a thin, ringing tone.',
      },
      {
        title: 'Random steps on the cutoff',
        module: 'lfo',
        why: 'Press RAND, turn LFO RATE up to several steps a second, switch FILTER MODULATION on and MOD DEPTH up; TRIGGER SYNC lit.',
        set: {
          'lfo.shape': 'rand',
          'lfo.rate': 6,
          'lfo.keySync': true,
          'mod.toFilter': true,
          'mod.depth': 6,
        },
        listen: 'a burbling stream of random bleeps.',
      },
    ],
    context: {
      'lfo.shape': 'In this sound: RAND, the D MINI’s sample and hold, chosen on key 44.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Turn LFO RATE down to 4',
        hear: 'Slow, deliberate steps: a computer thinking.',
      },
      {
        id: 'mod.toOsc',
        try: 'Switch OSC MOD on as well',
        hear: 'The pitch jumping with the filter: classic random-note bleeps.',
      },
    ],
  },
  {
    id: 'dmini-saw-zap',
    name: 'Saw Zap',
    ref: 'The saw LFO sweeping the pitch down fast on every note, restarted by each key',
    artist: 'Electro',
    tags: ['fx', 'zap', 'pitch-mod'],
    level: 2,
    blurb: 'Laser-like zaps that fall on every note.',
    how: 'OSC MOD sends the LFO to the pitch with MOD DEPTH high, and the saw shape ramps and drops once a cycle. TRIGGER SYNC restarts it at each key, so every note gets the same swoop. The contour has no sustain, so each zap dies away quickly.',
    bpm: 120,
    riff: [
      [0, 60, 0.3],
      [0.75, 60, 0.3],
      [1.5, 67, 0.3],
      [2, 60, 0.3],
      [3, 72, 0.3],
    ],
    steps: [
      {
        title: 'A saw on the pitch, restarted by each key',
        module: 'lfo',
        why: 'Press SAW and TRIGGER SYNC, turn LFO RATE up, switch OSC MOD on and MOD DEPTH well up.',
        set: {
          'lfo.shape': 'saw',
          'lfo.keySync': true,
          'lfo.rate': 5,
          'mod.toOsc': true,
          'mod.depth': 7,
        },
        listen: 'each note swooping through a wide sweep of pitch.',
      },
      {
        title: 'Short zaps',
        module: 'env',
        why: 'MODE on UNI, no SUSTAIN and a short DECAY.',
        set: { 'voice.mode': 'uni', 'contour.decay': 3.5, 'contour.sustain': 0 },
        listen: 'quick laser zaps.',
      },
    ],
    context: {},
    tweaks: [
      {
        id: 'lfo.shape',
        try: 'Press SQUARE (key 43)',
        hear: 'The pitch leaping between two notes instead of sweeping.',
      },
    ],
  },
  {
    id: 'dmini-breathy-flute',
    name: 'Breathy Flute',
    ref: 'The triangle with pink noise, a slow attack and gentle vibrato',
    artist: 'Folk',
    tags: ['wind', 'flute', 'noise'],
    level: 1,
    blurb: 'A soft, breathy flute with a gentle vibrato.',
    how: 'The triangle wave is the purest the VCOs make. Pink noise underneath it is the breath. A short ATTACK lets each note blow in rather than click, and a little triangle LFO on the pitch is the player’s vibrato.',
    bpm: 84,
    riff: [
      [0, 72, 0.9],
      [1, 74, 0.9],
      [2, 76, 1.8],
      [4, 79, 0.9],
      [5, 76, 0.9],
      [6, 74, 1.8],
    ],
    steps: [
      {
        title: 'A pure tone with breath',
        module: 'osc',
        why: 'MODE on UNI, WAVEFORM on the triangle, and a little pink noise.',
        set: {
          'voice.mode': 'uni',
          'osc.wave': 'tri',
          'mix.noise': 3,
          'noise.colour': 'pink',
        },
        listen: 'a soft tone with a hiss behind it.',
      },
      {
        title: 'Blow it in',
        module: 'env',
        why: 'CUTOFF down a little to soften the breath, a short ATTACK and a gentle release.',
        set: { 'filter.cutoff': 1.5, 'contour.attack': 3, 'contour.decay': 4 },
      },
      {
        title: 'Vibrato',
        module: 'mod',
        why: 'OSC MOD on, MOD DEPTH low and LFO RATE at about five cycles a second.',
        set: { 'mod.toOsc': true, 'mod.depth': 1.3, 'lfo.rate': 5.4 },
        listen: 'a breathy flute with a gentle wobble.',
      },
    ],
    context: {},
    tweaks: [
      {
        id: 'mix.noise',
        try: 'Turn NOISE up to 6',
        hear: 'More air than tone, like an overblown pan pipe.',
      },
    ],
  },
  {
    id: 'dmini-brass-swell',
    name: 'Brass Swell',
    ref: 'Three-note chords whose filter swells open and settles, the shape of a brass section',
    artist: 'Disco',
    tags: ['brass', 'chords', 'paraphonic'],
    level: 2,
    blurb: 'Punchy brass chords that swell open at the start of each one.',
    how: 'Brass gets brighter as it gets louder. Here the contour opens the filter with a short ATTACK and settles it back to a SUSTAIN, so every chord blares open and then sits down, three notes at a time in POLY.',
    bpm: 116,
    riff: [
      ...chord(0, [60, 64, 67], 0.9),
      ...chord(1.5, [62, 65, 69], 0.4),
      ...chord(2, [64, 67, 71], 1.8),
    ],
    steps: [
      {
        title: 'A filter that swells',
        module: 'filter',
        why: 'CUTOFF low, CNTR AMT well up and a little EMPHASIS.',
        set: { 'filter.cutoff': -1.5, 'filter.contour': 5.5, 'filter.emphasis': 1.5 },
      },
      {
        title: 'The brass shape',
        module: 'env',
        why: 'A short ATTACK for the swell, DECAY to fall back, and SUSTAIN for the held part.',
        set: { 'contour.attack': 2.5, 'contour.decay': 5, 'contour.sustain': 6 },
        listen: 'chords that blare open and settle.',
      },
    ],
    context: {},
    tweaks: [
      {
        id: 'osc.detune',
        try: 'Turn DETUNE to 1',
        hear: 'A looser section, as if several players.',
      },
    ],
  },
];

export const SOUNDS: SoundSpec[] = [...FIRST, ...FROM_MODEL_D, ...OWN, ...LINES, ...TEXTURES];
