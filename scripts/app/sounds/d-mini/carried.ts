/**
 * Model D patches brought to the D MINI (`f-library-blueprint` t-510). Few fit its panel as they are (one waveform for all
 * three VCOs, one contour, no glide), so each keeps its name, credit, tempo and riff, and its panel and lesson are written
 * again here for this one: MODE does what the Model D's three oscillators did apart. A patch that needs two waves, a glide
 * or a filter that moves apart from the loudness is left behind.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { SOUNDS as MODEL_D } from '@/scripts/app/sounds/model-d/sounds';

/** What is written again: everything that names a control. The rest is the Model D's unless it is given here. */
type Rewritten = Pick<SoundSpec, 'how' | 'steps' | 'context' | 'tweaks'> &
  Partial<Pick<SoundSpec, 'name' | 'ref' | 'blurb' | 'tags' | 'level' | 'bpm' | 'riff'>>;

export function carry(
  rewritten: Record<string, Rewritten>,
  modelD: readonly SoundSpec[]
): SoundSpec[] {
  return Object.entries(rewritten).map(([id, own]) => {
    const from = modelD.find((s) => s.id === id);
    if (!from) throw new Error(`${id}: not in the Model D's library`);
    const { name, ref, artist, tags, level, blurb, bpm, riff } = from;
    return { id, name, ref, artist, tags, level, blurb, bpm, riff, ...own };
  });
}

const CARRIED: Record<string, Rewritten> = {
  'seq-pulse': {
    how: 'A sequence like this needs notes that start and stop quickly. MODE on OCT puts three sawtooths on each key, the note with an octave above and an octave below, so a one-note line has both a floor and an edge. The D MINI has one contour for the filter and the loudness, and that suits it here: with no SUSTAIN and a short DECAY they shut together, and every note is the same small blip.',
    steps: [
      {
        title: 'Three octaves of sawtooth',
        module: 'mode',
        why: 'MODE on OCT stacks the three VCOs (voltage-controlled oscillators, which make the raw tone) an octave apart, and SCALE at 16′ moves the whole stack down an octave.',
        set: { 'voice.mode': 'oct', 'osc.scale': '16' },
        notes: { 'osc.scale': 'the lowest of the three is now two octaves under the key' },
        listen: 'a huge, bright buzz, low and high at once.',
      },
      {
        title: 'Shut the filter most of the way',
        module: 'filter',
        why: 'The low-pass filter takes the highs off. CUTOFF low leaves a dark body, and EMPHASIS puts a tick on the edge of it.',
        set: { 'filter.cutoff': -2.2, 'filter.emphasis': 4.2 },
        listen: 'a dark, slightly nasal tone.',
      },
      {
        title: 'One short blip a note',
        module: 'env',
        why: 'CNTR AMT opens the filter at the start of each note. SUSTAIN at 0 and a short DECAY close the filter and the loudness together.',
        set: { 'filter.contour': 5.2, 'contour.decay': 3.2, 'contour.sustain': 0 },
        listen: 'tight, even blips, however long you hold the key.',
      },
    ],
    context: {
      'voice.mode':
        'In this sound: OCT. The top VCO gives each blip its click and the bottom one its weight.',
    },
    tweaks: [
      {
        id: 'contour.decay',
        try: 'Turn DECAY slowly up to 4.5 and back while it plays',
        hear: 'The blips open into a rolling, wetter line, then tighten again.',
      },
      {
        id: 'voice.mode',
        try: 'Set MODE to UNI',
        hear: 'One octave in place of three: leaner, and the floor drops out.',
      },
    ],
  },
  'popping-pluck': {
    how: 'A pop is a note that is nearly all attack. The contour starts at once, has no SUSTAIN and is over in about a tenth of a second, and because it moves the filter as well as the loudness, the brightness goes with the note. The square wave makes it hollow, and OCT at 4′ puts two more squares above and below, so the pop has a high click and a wooden body.',
    steps: [
      {
        title: 'Hollow squares, up high',
        module: 'mode',
        why: 'WAVEFORM on the square, MODE on OCT and SCALE at 4′: the lowest of the three VCOs plays the key’s own pitch and the others sit one and two octaves above.',
        set: { 'voice.mode': 'oct', 'osc.scale': '4', 'osc.wave': 'sq' },
        listen: 'a bright, hollow, whistling tone.',
      },
      {
        title: 'Cut it to a pop',
        module: 'env',
        why: 'SUSTAIN at 0 and a very short DECAY leave only the front of each note.',
        set: { 'contour.decay': 2.9, 'contour.sustain': 0 },
        listen: 'a dry tick at each key.',
      },
      {
        title: 'Give the tick a mouth',
        module: 'filter',
        why: 'CUTOFF half way, with CNTR AMT to open it on each note and some EMPHASIS to round the movement into a pop.',
        set: { 'filter.cutoff': -0.4, 'filter.emphasis': 4.5, 'filter.contour': 4 },
        listen: 'a short, rubbery pop, like a cork.',
      },
    ],
    context: {
      'contour.decay':
        'In this sound: about a tenth of a second. It is the length of the pop, and holding a key longer changes nothing.',
    },
    tweaks: [
      {
        id: 'contour.decay',
        try: 'Turn DECAY up to 4',
        hear: 'The pops turn into little bells that run into each other.',
      },
      {
        id: 'filter.emphasis',
        try: 'Turn EMPHASIS up to 7.5',
        hear: 'Wetter and rounder, like drips.',
      },
    ],
  },
  'kids-indie-lead': {
    how: 'Indie synth hooks like "Kids" are bright, simple and slightly wonky. OCT gives the sawtooth an octave above and an octave below on one key. DETUNE pulls the three apart so they rub, and a light vibrato leans on the pitch the whole time.',
    steps: [
      {
        title: 'Sawtooths in octaves, rubbing',
        module: 'mode',
        why: 'MODE on OCT for the width, and a little DETUNE so the octaves are not quite true.',
        set: { 'voice.mode': 'oct', 'osc.detune': 0.9 },
        notes: { 'osc.detune': 'past “in tune”, well short of “wrong”' },
        listen: 'a wide, bright buzz that shimmers as you hold it.',
      },
      {
        title: 'Leave it open',
        module: 'filter',
        why: 'CUTOFF well up, with a touch of EMPHASIS to put a shine on the top.',
        set: { 'filter.cutoff': 1.7, 'filter.emphasis': 2 },
        listen: 'the fizz comes off and the tune stays bright.',
      },
      {
        title: 'Soft edges and a wobble',
        module: 'mod',
        why: 'A small ATTACK rounds the start of each note. OSC MOD sends the LFO (low-frequency oscillator, a slow wave that moves other controls) to the pitch, with MOD DEPTH barely up.',
        set: {
          'contour.attack': 1.6,
          'contour.decay': 3.6,
          'mod.toOsc': true,
          'mod.depth': 1.2,
          'lfo.rate': 5.4,
        },
        listen: 'a slightly seasick lead you want to sing along with.',
      },
    ],
    context: {
      'osc.detune':
        'In this sound: DETUNE is the wonkiness. It moves two of the VCOs, one up and one down.',
    },
    tweaks: [
      {
        id: 'mod.depth',
        try: 'Turn MOD DEPTH up to 2.2',
        hear: 'The wobble grows from charming to unwell.',
      },
      {
        id: 'osc.detune',
        try: 'Turn DETUNE to 0',
        hear: 'The octaves lock together: cleaner, and rather plain.',
      },
    ],
  },
};

export const FROM_MODEL_D = carry(CARRIED, MODEL_D);
