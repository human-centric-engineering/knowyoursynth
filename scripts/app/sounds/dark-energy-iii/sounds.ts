/**
 * The Doepfer Dark Energy III's library sounds, as specs for `lesson-writer.ts` (t-425): its own, since the first Dark
 * Energy's reach it as its family's sibling sounds. These show what is new on it: the two LFO resets, patched from the
 * Gate socket on the back, and the linear VCA. Its manual has no example sounds, so the settings are the app's. After an
 * edit, write the library again and run its check:
 *
 *   npx tsx scripts/app/sounds/write.ts dark-energy-iii
 *   npm run check:synths -- dark-energy-iii --compare
 *
 * See `.context/app/sound-specs.md`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';

export const SOUNDS: SoundSpec[] = [
  {
    id: 'de3-locked-wobble',
    name: 'Locked Wobble',
    ref: 'Gate into Reset LFO2, so the filter’s wobble starts afresh with every key, as dubstep basses do',
    artist: 'Dubstep',
    tags: ['bass', 'patch', 'lfo'],
    level: 2,
    blurb: 'A wobbling bass whose wobble always lands on the beat.',
    how: 'An LFO runs by itself, so on most small synths a wobble starts wherever it happens to be. The III has a socket that restarts each LFO. A cable from Gate, on the back, to Reset LFO2 puts the wobble at the same place at the front of every note.',
    bpm: 140,
    riff: [
      [0, 41, 1.9],
      [2, 41, 0.9],
      [3, 44, 0.9],
      [4, 36, 1.9],
      [6, 39, 1.9],
    ],
    steps: [
      {
        title: 'A heavy square and saw',
        module: 'osc',
        why: 'Both waves with the filter down.',
        set: { 'vco.pw': 5, 'vcf.freq': 4.3, 'vcf.res': 5 },
        listen: 'a dark, thick bass.',
      },
      {
        title: 'Wobble the filter',
        module: 'filter',
        why: 'XFM’s source on LFO2, wide.',
        set: { 'vcf.xfm_source': 'lfo2', 'vcf.xfm': 4.5, 'lfo2.freq': 6.1 },
        listen: 'a wobble that starts somewhere new on each note.',
      },
      {
        title: 'Lock it to the keys',
        module: 'patch',
        why: 'Gate on the back to Reset LFO2 on the front.',
        cables: [['j.gate_out', 'j.lfo2_reset']],
        listen: 'every note opening the same way.',
      },
    ],
    context: { 'lfo2.freq': 'In this sound: how many wobbles fit in a note.' },
    tweaks: [
      { id: 'lfo2.freq', try: 'Turn LFO2 Frequ. up to 7.5', hear: 'A faster growl.' },
      {
        id: 'lfo2.shape',
        try: 'Move LFO2 Shape to the square',
        hear: 'The wobble turns into steps.',
      },
    ],
  },
  {
    id: 'de3-neat-trill',
    name: 'Neat Trill',
    ref: 'LFO1’s square on the pitch, restarted by every key, so a trill always begins on its upper note',
    artist: 'Chiptune',
    tags: ['lead', 'patch', 'lfo'],
    level: 2,
    blurb: 'A bright arcade lead whose trill starts the same way every time.',
    how: 'LFO1’s square moves the pitch between two notes. Left to itself it would start each note on either one. Gate into Reset LFO1 starts it on the upper note every time, so the trill sounds played.',
    bpm: 126,
    riff: [
      [0, 69, 0.45],
      [0.5, 72, 0.45],
      [1, 76, 0.9],
      [2, 74, 0.45],
      [2.5, 72, 0.45],
      [3, 67, 0.9],
    ],
    steps: [
      {
        title: 'A plain square',
        module: 'osc',
        why: 'Shape off and PW just off its centre.',
        set: { 'vco.wave': 'off', 'vco.pw': 4 },
        listen: 'a hollow, game-console tone.',
      },
      {
        title: 'Trill it',
        module: 'lfo',
        why: 'LFO1’s square into FM, two semitones from top to bottom.',
        set: { 'lfo1.shape': 'square', 'lfo1.freq': 7.7, 'vco.fm': 1.83 },
        listen: 'a trill that starts on either note.',
      },
      {
        title: 'Start it in the same place',
        module: 'patch',
        why: 'Gate to Reset LFO1.',
        cables: [['j.gate_out', 'j.lfo1_reset']],
        listen: 'every trill starting on the upper note.',
      },
    ],
    context: { 'vco.fm': 'In this sound: how far apart the two notes are.' },
    tweaks: [
      { id: 'vco.fm', try: 'Turn FM up to 4.47', hear: 'The trill jumps an octave.' },
      { id: 'lfo1.freq', try: 'Turn LFO1 Frequ. down to 6', hear: 'A slower, siren-like trill.' },
    ],
  },
  {
    id: 'de3-linear-swell',
    name: 'Linear Swell',
    ref: 'A slow fade in on the III’s linear amplifier, which is heard sooner than on the II’s exponential one',
    artist: 'Ambient',
    tags: ['pad', 'slow', 'analog'],
    level: 1,
    blurb: 'A soft triangle pad that rises evenly and sinks away.',
    how: 'How a slow note grows depends on the amplifier. On the II’s exponential one a long attack is nearly silent for most of its time and then rushes up. The III’s is linear, so the note can be heard early and grows evenly. The triangle, which the II does not have, keeps it soft.',
    bpm: 68,
    riff: [
      [0, 60, 3.8],
      [4, 55, 3.8],
      [8, 57, 3.8],
      [12, 53, 3.8],
    ],
    steps: [
      {
        title: 'The triangle, with a thin square',
        module: 'osc',
        why: 'Shape down, and PW near its end so that only a little of the square is there, moving slowly.',
        set: { 'vco.wave': 'triangle', 'vco.pw': 2, 'vco.pwm': 2, 'lfo2.freq': 3 },
        listen: 'a soft tone with a faint reed in it.',
      },
      {
        title: 'Take the edge off',
        module: 'filter',
        why: 'The low-pass follows the keys.',
        set: { 'vcf.freq': 5, 'vcf.track': 'full' },
      },
      {
        title: 'Fade it in',
        module: 'env',
        why: 'A long rise and a long fall.',
        set: { 'adsr.attack': 7, 'adsr.release': 7 },
        listen: 'each note growing evenly from nothing.',
      },
    ],
    context: { 'adsr.attack': 'In this sound: how long each note takes to arrive.' },
    tweaks: [
      {
        id: 'vco.wave',
        try: 'Move Shape up to the saw',
        hear: 'The same swell, bright and stringy.',
      },
      { id: 'vcf.mode', try: 'Turn MODE up to 2.5', hear: 'A hollow, glassy version.' },
    ],
  },
  {
    id: 'de3-reset-clang',
    name: 'Struck Clang',
    ref: 'LFO1 at audio speed on the pitch, restarted on each note so every strike has the same front',
    artist: 'Industrial',
    tags: ['perc', 'fm', 'patch'],
    level: 3,
    blurb: 'A clanging metal strike with a hard, even front.',
    how: 'LFO1 on high is a second oscillator, and FM lets it shake the first one hard enough to make metal. It runs freely, so the first instant of each hit would differ. Gate into Reset LFO1 starts both the envelope and the shaking together. The band-pass keeps only the clang.',
    bpm: 110,
    riff: [
      [0, 57, 0.3, 1],
      [0.75, 57, 0.2],
      [1.5, 64, 0.3],
      [2, 57, 0.3, 1],
      [2.75, 52, 0.2],
      [3.5, 69, 0.3],
    ],
    steps: [
      {
        title: 'Make metal',
        module: 'osc',
        why: 'The triangle and square, shaken by LFO1 on high.',
        set: {
          'vco.wave': 'triangle',
          'vco.pw': 5,
          'vco.fm': 7,
          'lfo1.range': 'audio',
          'lfo1.freq': 6,
        },
        listen: 'a harsh, ringing clang.',
      },
      {
        title: 'Strike it',
        module: 'env',
        why: 'Straight up and down, with no Sustain.',
        set: { 'adsr.decay': 6, 'adsr.sustain': 0, 'adsr.release': 5.5, 'vca.am': 7 },
      },
      {
        title: 'Keep the middle',
        module: 'filter',
        why: 'MODE fully right, with a push from the envelope.',
        set: { 'vcf.mode': 10, 'vcf.freq': 6, 'vcf.res': 4, 'vcf.xfm': 2 },
        listen: 'a smaller, harder object.',
      },
      {
        title: 'Even out the front',
        module: 'patch',
        why: 'Gate to Reset LFO1.',
        cables: [['j.gate_out', 'j.lfo1_reset']],
      },
    ],
    context: { 'lfo1.freq': 'In this sound: what the object is made of.' },
    tweaks: [
      { id: 'lfo1.freq', try: 'Turn LFO1 Frequ. up to 8', hear: 'Thinner, brighter metal.' },
      { id: 'vco.fm', try: 'Turn FM down to 4', hear: 'A duller, more tuneful knock.' },
    ],
  },
  {
    id: 'de3-velocity-pluck',
    name: 'Touch Pluck',
    ref: 'CV3, the velocity, patched to the filter, for a pluck that answers how hard you play',
    artist: 'Synth pluck',
    tags: ['pluck', 'patch', 'velocity'],
    level: 1,
    blurb: 'A pluck that is soft when you play softly and bright when you hit it.',
    how: 'Velocity reaches nothing inside a Dark Energy. It comes out of CV3 on the back, and one cable to VCF F lets it open the filter. On the hardware you first switch velocity on for CV3 with the Learn button. The accents in the phrase show the difference.',
    bpm: 104,
    riff: [
      [0, 57, 0.4, 1],
      [0.5, 60, 0.4],
      [1, 64, 0.4],
      [1.5, 69, 0.4, 1],
      [2, 67, 0.4],
      [2.5, 64, 0.4],
      [3, 60, 0.4, 1],
      [3.5, 55, 0.4],
    ],
    steps: [
      {
        title: 'A dark pluck',
        module: 'env',
        why: 'The filter low and following the keys, and an envelope that only falls.',
        set: {
          'vco.pw': 3.5,
          'vcf.freq': 2,
          'vcf.track': 'full',
          'vcf.res': 3.5,
          'vcf.xfm': 2.5,
          'adsr.decay': 5.5,
          'adsr.sustain': 0,
          'adsr.release': 5,
          'vca.am': 9,
        },
        listen: 'every note as dull as the last.',
      },
      {
        title: 'Let your touch open it',
        module: 'patch',
        why: 'CV3 on the back to VCF F.',
        cables: [['j.cv3', 'j.vcf_f']],
        listen: 'hard notes ringing out over soft ones.',
      },
    ],
    context: { 'vcf.freq': 'In this sound: how dark the softest note is.' },
    tweaks: [
      { id: 'adsr.decay', try: 'Turn Decay down to 4', hear: 'Short, dry ticks.' },
      { id: 'vcf.mode', try: 'Turn MODE to 10', hear: 'A small, wooden, marimba-like pluck.' },
    ],
  },
];
