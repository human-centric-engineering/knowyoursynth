/**
 * The Doepfer Dark Energy II's library sounds, as specs for `lesson-writer.ts` (t-424): its own, since the first Dark
 * Energy's reach it as its family's sibling sounds. These show what is new on it: MODE, XFM to the left of its centre and
 * the clipped, inverted sawtooth. Its manual has no example sounds, so the settings are the app's. After an edit, write
 * the library again and run its check:
 *
 *   npx tsx scripts/app/sounds/write.ts dark-energy-ii
 *   npm run check:synths -- dark-energy-ii --compare
 *
 * See `.context/app/sound-specs.md`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';

export const SOUNDS: SoundSpec[] = [
  {
    id: 'de2-notch-drift',
    name: 'Notch Drift',
    ref: 'MODE a quarter of the way round, where the filter takes out one band and LFO2 slides the gap about',
    artist: 'Ambient',
    tags: ['pad', 'filter', 'slow'],
    level: 1,
    blurb: 'A wide, hollow pad with a slow swirl through it, like a phaser.',
    how: 'With MODE at 2.5 the filter does not cut the top or the bottom. It removes a narrow band at the cutoff and keeps the rest. LFO2 slides that gap slowly up and down through the harmonics, which is much of what a phaser pedal does.',
    bpm: 70,
    riff: [
      [0, 57, 3.8],
      [4, 52, 3.8],
      [8, 53, 3.8],
      [12, 48, 3.8],
    ],
    steps: [
      {
        title: 'Turn MODE to the notch',
        module: 'filter',
        why: 'The square and the saw together, so there are plenty of harmonics to take away from.',
        set: { 'vco.pw': 4, 'vcf.mode': 2.5, 'vcf.freq': 5.5 },
        listen: 'a full sound with a hole in it.',
      },
      {
        title: 'Slide the gap',
        module: 'filter',
        why: 'XFM’s source on LFO2, slow and wide.',
        set: { 'vcf.xfm_source': 'lfo2', 'vcf.xfm': 4, 'lfo2.range': 'low', 'lfo2.freq': 6 },
        listen: 'a slow swirl from low to high and back.',
      },
      {
        title: 'Slow the edges',
        module: 'env',
        why: 'A soft start and a long finish.',
        set: { 'adsr.attack': 6, 'adsr.release': 6.5 },
      },
    ],
    context: {
      'vcf.mode': 'In this sound: the notch. Either side of it the top or the bottom goes too.',
    },
    tweaks: [
      {
        id: 'vcf.mode',
        try: 'Turn MODE up to 5',
        hear: 'The body goes: a thin, airy high-pass sweep.',
      },
      { id: 'lfo2.freq', try: 'Turn LFO2 Frequ. up to 8', hear: 'A quicker, more obvious swirl.' },
    ],
  },
  {
    id: 'de2-closing-door',
    name: 'Closing Door',
    ref: 'XFM left of its centre: the envelope shuts the filter at the front of the note, then lets it open',
    artist: 'Synth bass',
    tags: ['bass', 'filter', 'env'],
    level: 2,
    blurb: 'A bass that starts muffled and opens up as it goes on.',
    how: 'On the first Dark Energy the envelope can only open the filter. Here XFM has a zero in the middle, and to its left the envelope works backwards: it closes the filter as it rises and lets it open as it falls. The note seems to be played in reverse.',
    bpm: 98,
    riff: [
      [0, 45, 0.9],
      [1, 45, 0.9],
      [2, 48, 0.9],
      [3, 40, 0.9],
    ],
    steps: [
      {
        title: 'An open, buzzing bass',
        module: 'osc',
        why: 'The square and the saw, an octave down, with the filter half open.',
        set: { 'vco.range': '-1', 'vco.pw': 5, 'vcf.freq': 6.5, 'vcf.res': 4 },
        listen: 'a bright low buzz.',
      },
      {
        title: 'Turn the envelope over',
        module: 'filter',
        why: 'XFM left of its centre.',
        set: { 'vcf.xfm': -3.5 },
        listen: 'the buzz shut away while the key is held.',
      },
      {
        title: 'Let it open again',
        module: 'env',
        why: 'As the envelope falls to a lower level, the filter comes back up.',
        set: { 'adsr.decay': 6, 'adsr.sustain': 5, 'vca.am': 9 },
        listen: 'each note starting dark and opening.',
      },
    ],
    context: { 'adsr.decay': 'In this sound: how long the note takes to open.' },
    tweaks: [
      {
        id: 'vcf.xfm',
        try: 'Turn XFM across to +2',
        hear: 'The usual way round: bright, then dark.',
      },
      { id: 'vcf.res', try: 'Turn Res up to 6.5', hear: 'A vowel as it opens.' },
    ],
  },
  {
    id: 'de2-bandpass-talker',
    name: 'Band-Pass Talker',
    ref: 'MODE fully right with high resonance, which turns a sawtooth into something close to a voice',
    artist: 'Synth lead',
    tags: ['lead', 'filter', 'vocal'],
    level: 2,
    blurb: 'A narrow, talking lead that says “wow” on every note.',
    how: 'A band-pass keeps only what is near the cutoff, as a mouth does. The envelope moves that band up and down through the harmonics of the saw, and the ear hears vowels. Track on half keeps the vowel in roughly the same place as the notes climb.',
    bpm: 94,
    riff: [
      [0, 60, 0.9],
      [1, 63, 0.45],
      [1.5, 65, 0.45],
      [2, 67, 1.4],
      [3.5, 65, 0.45],
      [4, 63, 0.9],
      [5, 60, 0.9],
      [6, 58, 1.8],
    ],
    steps: [
      {
        title: 'Turn MODE to the band-pass',
        module: 'filter',
        why: 'Fully right, with Res up to narrow the band.',
        set: { 'vcf.mode': 10, 'vcf.freq': 4.5, 'vcf.res': 6.5, 'vcf.track': 'half' },
        listen: 'a thin, nasal tone.',
      },
      {
        title: 'Open its mouth',
        module: 'env',
        why: 'The envelope lifts the band and lets it fall.',
        set: {
          'vcf.xfm': 2.5,
          'adsr.attack': 4,
          'adsr.decay': 6,
          'adsr.sustain': 4,
          'adsr.release': 4,
          'vca.am': 10,
        },
        listen: 'a “wow” on every note.',
      },
      {
        title: 'Add a little vibrato',
        module: 'osc',
        why: 'LFO1 into FM, only just.',
        set: { 'vco.fm': 1.3, 'lfo1.freq': 6.5 },
      },
    ],
    context: { 'vcf.freq': 'In this sound: which vowel it says.' },
    tweaks: [
      { id: 'vcf.freq', try: 'Turn Frequ. up to 6', hear: 'A smaller, sharper mouth.' },
      {
        id: 'vcf.mode',
        try: 'Turn MODE back to 0',
        hear: 'The body returns: an ordinary low-pass lead.',
      },
    ],
  },
  {
    id: 'de2-high-pass-strings',
    name: 'High-Pass Strings',
    ref: 'MODE at the top, taking the weight out of a moving square and saw as 1970s string machines sound',
    artist: 'String machine',
    tags: ['strings', 'filter', 'pwm'],
    level: 1,
    blurb: 'Thin, silvery strings that leave room for everything else.',
    how: 'With MODE at 5 the filter keeps what is over the cutoff and drops what is under it. The low body of the note goes and the bright, moving top stays. LFO2 on the square’s width gives the shimmer of several players.',
    bpm: 84,
    riff: [
      [0, 69, 1.9],
      [2, 72, 1.9],
      [4, 71, 1.9],
      [6, 67, 1.9],
    ],
    steps: [
      {
        title: 'Two waves, moving',
        module: 'osc',
        why: 'The square beside the saw, with LFO2 on its width.',
        set: { 'vco.pw': 5, 'vco.pwm': 6, 'lfo2.freq': 5.5 },
        listen: 'a thick, chorus-like buzz.',
      },
      {
        title: 'Take the weight out',
        module: 'filter',
        why: 'MODE at the top for the high-pass, with the cutoff following the keys.',
        set: { 'vcf.mode': 5, 'vcf.freq': 4, 'vcf.track': 'full', 'vcf.res': 1.5 },
        listen: 'only the bright top of the sound.',
      },
      {
        title: 'Bow it',
        module: 'env',
        why: 'A gentle start and finish.',
        set: { 'adsr.attack': 5.5, 'adsr.release': 5.5, 'vca.am': 8 },
      },
    ],
    context: { 'vcf.freq': 'In this sound: how much body is taken away.' },
    tweaks: [
      { id: 'vcf.freq', try: 'Turn Frequ. down to 2', hear: 'The body coming back.' },
      {
        id: 'vcf.mode',
        try: 'Turn MODE down to 2.5',
        hear: 'Fuller strings with a hollow middle.',
      },
    ],
  },
  {
    id: 'de2-upside-down-saw',
    name: 'Upside-Down Saw',
    ref: 'The II’s second sawtooth, clipped and turned over, which only shows itself beside the square',
    artist: 'Synth lead',
    tags: ['lead', 'analog', 'pwm'],
    level: 2,
    blurb: 'A hollow, reedy lead from two waves that partly cancel.',
    how: 'Alone, a saw turned over sounds the same as the right way up. Beside the square it does not: where one wave adds to the square, the other takes away. Flip Shape between its two saws while the square is narrow and the whole colour changes. The hardware also clips this saw, which is not modelled here.',
    bpm: 106,
    riff: [
      [0, 57, 0.45],
      [0.5, 60, 0.45],
      [1, 64, 0.9],
      [2, 62, 0.45],
      [2.5, 60, 0.45],
      [3, 55, 0.9],
    ],
    steps: [
      {
        title: 'Turn the saw over',
        module: 'osc',
        why: 'Shape down, with a narrow square beside it.',
        set: { 'vco.wave': 'clipped_inverted_saw', 'vco.pw': 2.5 },
        listen: 'a reedy buzz. Flip Shape up and back to compare.',
      },
      {
        title: 'Move the square',
        module: 'osc',
        why: 'A slow LFO2 on its width changes how much of the saw it cancels.',
        set: { 'vco.pwm': 3, 'lfo2.freq': 3 },
      },
      {
        title: 'Round it off',
        module: 'filter',
        why: 'The low-pass follows the keys, with a push from the envelope.',
        set: {
          'vcf.freq': 4,
          'vcf.track': 'full',
          'vcf.res': 3,
          'vcf.xfm': 2.5,
          'adsr.sustain': 6,
          'vca.am': 8,
        },
        listen: 'a warm lead with a hollow middle.',
      },
    ],
    context: { 'vco.pw': 'In this sound: how much of the saw the square takes away.' },
    tweaks: [
      {
        id: 'vco.wave',
        try: 'Move Shape up to the other saw',
        hear: 'A different colour from the same knobs.',
      },
      {
        id: 'vco.pw',
        try: 'Turn PW up to 7.5',
        hear: 'As narrow, on the other side: it changes again.',
      },
    ],
  },
];
