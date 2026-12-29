/**
 * Model D patches brought to the D MINI (`f-library-blueprint` t-510). Few fit its panel as they are (one waveform for all
 * three VCOs, one contour, no glide), so each keeps its name, credit, tempo and riff, and its panel and lesson are written
 * again here for this one: MODE does what the Model D's three oscillators did apart. A patch that needs two waves, a glide
 * or a filter that moves apart from the loudness is left behind.
 */
import type { PhraseNote } from '@/lib/app/synths/contract';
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

/** A Model D riff an octave down, nearer to where the sound's library pattern plays. */
const octaveDown = (id: string): PhraseNote[] => {
  const riff = MODEL_D.find((s) => s.id === id)?.riff;
  if (!riff) throw new Error(`${id}: no riff in the Model D's library`);
  return riff.map(([at, note, ...rest]) => [at, note - 12, ...rest]);
};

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

  // ── Basses ──
  'planet-rock-bass': {
    how: 'Early electro basses are short and dry, so the drum machine has room. A square wave gives the hollow body. The contour has no SUSTAIN: it snaps the filter open and shut and takes the loudness with it, which is the small “bip” on every note.',
    steps: [
      {
        title: 'A hollow square, an octave down',
        module: 'mode',
        why: 'MODE on UNI puts all three VCOs on the key, WAVEFORM on the square and SCALE at 16′.',
        set: { 'voice.mode': 'uni', 'osc.wave': 'sq', 'osc.scale': '16' },
        listen: 'a solid, hollow low note.',
      },
      {
        title: 'Close the lid',
        module: 'filter',
        why: 'CUTOFF low with some EMPHASIS, and CNTR AMT to flick it open.',
        set: { 'filter.cutoff': -1.6, 'filter.emphasis': 4, 'filter.contour': 4 },
        listen: 'a wet “ow” at the front of the note.',
      },
      {
        title: 'Cut the note short',
        module: 'env',
        why: 'SUSTAIN at 0 and a short DECAY.',
        set: { 'contour.decay': 3.5, 'contour.sustain': 0 },
        listen: 'a bip, then nothing.',
      },
    ],
    context: {
      'contour.decay':
        'In this sound: under a fifth of a second, so the kick drum has the floor to itself.',
    },
    tweaks: [
      {
        id: 'filter.contour',
        try: 'Turn CNTR AMT down to 2',
        hear: 'The bip goes and a soft thud is left.',
      },
      {
        id: 'contour.decay',
        try: 'Turn DECAY up to 5',
        hear: 'The notes run together and the electro goes out of it.',
      },
    ],
  },
  'nightcall-bass': {
    // The record's bass keeps to one low key, where the Model D's riff jumps an octave.
    riff: [33, 33, 45, 33, 29, 29, 41, 31].map((note, i): PhraseNote => [i / 2, note, 0.4, 0.8]),
    how: 'OCT is this sound. One key plays the note with an octave above and one below, so the bass has a growl and a floor. The filter stays dark, and a slow contour lets each note glow for a moment and dim again, like lights going by.',
    steps: [
      {
        title: 'Octaves in the dark',
        module: 'mode',
        why: 'MODE on OCT with the sawtooth, and a little DETUNE for the throb.',
        set: { 'voice.mode': 'oct', 'osc.detune': 0.6 },

        listen: 'a deep buzz with a slow beat in it.',
      },
      {
        title: 'Dim the lights',
        module: 'filter',
        why: 'CUTOFF well down, and CNTR AMT to let a little light in at each note.',
        set: { 'filter.cutoff': -1.4, 'filter.emphasis': 2.5, 'filter.contour': 3 },
        listen: 'the fizz goes and the weight stays.',
      },
      {
        title: 'A slow glow',
        module: 'env',
        why: 'DECAY at a third of a second or so, down to a middling SUSTAIN.',
        set: { 'contour.decay': 4.2, 'contour.sustain': 4 },
        listen: 'each note opens, then settles.',
      },
    ],
    context: {
      'voice.mode':
        'In this sound: OCT, so the line can stay on a few low keys and still be heard on small speakers.',
    },
    tweaks: [
      {
        id: 'osc.detune',
        try: 'Turn DETUNE up to 1.6',
        hear: 'The throb gets faster and rougher.',
      },
      { id: 'filter.cutoff', try: 'Raise CUTOFF to 0', hear: 'The bass turns into the lead.' },
    ],
  },
  'riders-piano-bass': {
    how: 'An electric-piano bass is a soft hammer on a metal bar: a dull knock, then a round tone that fades while you hold it. The triangle wave has almost no edge, so it is most of the way there. The contour adds the knock, and with SUSTAIN at 0 the note dies away under your finger.',
    steps: [
      {
        title: 'A round, plain tone',
        module: 'mode',
        why: 'MODE on UNI, WAVEFORM on the triangle and SCALE at 16′.',
        set: { 'voice.mode': 'uni', 'osc.wave': 'tri', 'osc.scale': '16' },
        listen: 'a smooth, soft low note.',
      },
      {
        title: 'A hammer',
        module: 'filter',
        why: 'CUTOFF low, opened for a moment by CNTR AMT.',
        set: { 'filter.cutoff': -1.6, 'filter.contour': 3.4 },
        listen: 'a gentle knock at the front.',
      },
      {
        title: 'Let it die away',
        module: 'env',
        why: 'No SUSTAIN, and DECAY near a second.',
        set: { 'contour.decay': 5.4, 'contour.sustain': 0 },
        listen: 'hold a key: the note fades like a struck bar.',
      },
    ],
    context: { 'osc.wave': 'In this sound: the triangle, the softest wave the VCOs have.' },
    tweaks: [
      {
        id: 'osc.wave',
        try: 'Set WAVEFORM to the ramp',
        hear: 'A little more reed in the tone, as if it were played harder.',
      },
      {
        id: 'contour.decay',
        try: 'Turn DECAY down to 3.8',
        hear: 'A muted thump, closer to a double bass.',
      },
    ],
  },
  'muted-house-bass': {
    riff: octaveDown('muted-house-bass'),
    how: 'The bass sounds muffled because the filter hardly opens. Each note pushes it up a little and lets it fall, which is the “bw”. The dead stops matter as much as the notes: CONTOUR DECAY is off, so the sound ends the moment you let go.',
    steps: [
      {
        title: 'A square under a blanket',
        module: 'mode',
        why: 'MODE on UNI and WAVEFORM on the square. SCALE stays at 8′, as the keys are low already.',
        set: { 'voice.mode': 'uni', 'osc.wave': 'sq' },
        listen: 'a hollow low note, still bright.',
      },
      {
        title: 'Keep the filter nearly shut',
        module: 'filter',
        why: 'CUTOFF far down, some EMPHASIS and a modest CNTR AMT.',
        set: { 'filter.cutoff': -2.3, 'filter.emphasis': 3.5, 'filter.contour': 3 },
        listen: 'muffled and rubbery.',
      },
      {
        title: 'Stop dead',
        module: 'env',
        why: 'A short DECAY to a middling SUSTAIN, with CONTOUR DECAY off so there is no tail.',
        set: { 'contour.decay': 3.6, 'contour.sustain': 4.5, 'contour.decayOn': false },
        listen: '“bw”, held, then silence.',
      },
    ],
    context: { 'contour.decayOn': 'In this sound: off. The gaps are what make it bounce.' },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Sweep CUTOFF slowly up to 1 and back',
        hear: 'The filter sweep every house record of the time was built on.',
      },
      {
        id: 'contour.decayOn',
        try: 'Switch CONTOUR DECAY on',
        hear: 'The stops blur and the bounce goes.',
      },
    ],
  },
  'industrial-pump-bass': {
    how: 'A pulse wave is thin and hard, and three of them a hair out of tune grind against each other. The contour slams the filter open and shuts it, and a little white noise gets into the slam. The rest is the drive unit on the outboard rack.',
    steps: [
      {
        title: 'Three hard pulses',
        module: 'mode',
        why: 'MODE on UNI, WAVEFORM on the medium pulse and a little DETUNE.',
        set: { 'voice.mode': 'uni', 'osc.wave': 'wide', 'osc.detune': 0.8 },
        listen: 'a nasal, grinding low note.',
      },
      {
        title: 'Dirt',
        module: 'mixer',
        why: 'A little white noise. It goes through the filter as well, so it only shows when the filter opens.',
        set: { 'mix.noise': 2.5 },
        listen: 'a rasp over the buzz.',
      },
      {
        title: 'Slam it',
        module: 'filter',
        why: 'CUTOFF low and CNTR AMT high, with DECAY short and SUSTAIN near the bottom.',
        set: {
          'filter.cutoff': -1.5,
          'filter.emphasis': 3,
          'filter.contour': 5,
          'contour.decay': 3.4,
          'contour.sustain': 1.5,
        },
        listen: 'a slap with teeth in it.',
      },
    ],
    context: { 'mix.noise': 'In this sound: grit on the front of each note.' },
    tweaks: [
      { id: 'mix.noise', try: 'Turn NOISE up to 5', hear: 'The bass turns into a machine press.' },
      { id: 'osc.detune', try: 'Turn DETUNE to 0', hear: 'The grind stops: tighter and colder.' },
    ],
  },
  'bouncy-two-osc-bass': {
    name: 'Bouncy Octave Bass',
    ref: 'A bright, springy bass with an octave ringing above it, the synth-pop bounce of Howard Jones’s "What Is Love?"',
    blurb:
      'A bright, springy synth-pop bass: three octaves of pulse wave with a quick filter pluck.',
    how: 'The bounce is an octave above the note and a filter that plucks it. OCT puts the octave there on one key. The medium pulse is brighter than a square and hollower than a sawtooth, so the top octave rings without covering the low one.',
    steps: [
      {
        title: 'Pulses in octaves',
        module: 'mode',
        why: 'MODE on OCT and WAVEFORM on the medium pulse.',
        set: { 'voice.mode': 'oct', 'osc.wave': 'wide' },
        listen: 'a bright, reedy stack.',
      },
      {
        title: 'Pluck it',
        module: 'filter',
        why: 'CUTOFF below the middle and CNTR AMT well up.',
        set: { 'filter.cutoff': -1.2, 'filter.emphasis': 3, 'filter.contour': 4.2 },
        listen: 'a springy “dow”.',
      },
      {
        title: 'Let it bounce',
        module: 'env',
        why: 'A quick DECAY down to a low SUSTAIN.',
        set: { 'contour.decay': 3.7, 'contour.sustain': 2.5 },
        listen: 'notes that jump and settle.',
      },
    ],
    context: {
      'voice.mode':
        'In this sound: OCT. The top VCO is the spring and the bottom one is the floor.',
    },
    tweaks: [
      { id: 'osc.wave', try: 'Set WAVEFORM to the sawtooth', hear: 'Fuller and more ordinary.' },
      {
        id: 'filter.contour',
        try: 'Turn CNTR AMT up to 6',
        hear: 'The spring gets tighter and the pluck snappier.',
      },
    ],
  },
  'heavy-slow-bass': {
    how: 'This bass takes its time. The contour opens the filter with a growl at the start of the note and then needs over half a second to close it again, so a long note is a slow mouth shutting. With three sawtooths rubbing together there is plenty for it to shut on.',
    steps: [
      {
        title: 'Three saws, rubbing',
        module: 'mode',
        why: 'MODE on UNI and DETUNE part way up.',
        set: { 'voice.mode': 'uni', 'osc.detune': 1 },
        listen: 'a thick, slowly beating buzz.',
      },
      {
        title: 'A growl to close',
        module: 'filter',
        why: 'CUTOFF low, EMPHASIS up enough to hear it move, and CNTR AMT to open it.',
        set: { 'filter.cutoff': -2, 'filter.emphasis': 4, 'filter.contour': 4.2 },
        listen: 'a growl on the front of the note.',
      },
      {
        title: 'Take your time',
        module: 'env',
        why: 'DECAY past half a second, to a low SUSTAIN.',
        set: { 'contour.decay': 5.2, 'contour.sustain': 3 },
        listen: 'the growl sinking all the way through a held note.',
      },
    ],
    context: {
      'contour.decay': 'In this sound: slow. On fast lines it would never get the chance to close.',
    },
    tweaks: [
      {
        id: 'contour.decay',
        try: 'Turn DECAY up to 6.2',
        hear: 'The mouth takes over a second to shut.',
      },
      {
        id: 'filter.emphasis',
        try: 'Turn EMPHASIS up to 6.5',
        hear: 'The growl begins to say “wow”.',
      },
    ],
  },
  'radiophonic-gallop-bass': {
    how: 'The original was tape: one plucked string, copied at different speeds and spliced together by hand. What makes it gallop is that every note is the same pluck. The contour does that here, since it starts afresh on each key and never varies. EMPHASIS puts the twang of the string on the front.',
    steps: [
      {
        title: 'A string',
        module: 'mode',
        why: 'MODE on UNI with the sawtooth, and SCALE at 16′.',
        set: { 'voice.mode': 'uni', 'osc.scale': '16' },
        listen: 'a plain, bright low note.',
      },
      {
        title: 'A twang',
        module: 'filter',
        why: 'CUTOFF low, EMPHASIS well up and CNTR AMT high, so the resonance is dragged down through the note.',
        set: { 'filter.cutoff': -1.6, 'filter.emphasis': 5.4, 'filter.contour': 4.6 },
        listen: 'a hard “dang”.',
      },
      {
        title: 'The same pluck every time',
        module: 'env',
        why: 'No SUSTAIN and a DECAY of about a third of a second.',
        set: { 'contour.decay': 4.1, 'contour.sustain': 0 },
        listen: 'even, bouncing plucks.',
      },
    ],
    context: { 'filter.emphasis': 'In this sound: the twang. Without it the line is only a thud.' },
    tweaks: [
      {
        id: 'contour.decay',
        try: 'Turn DECAY down to 3.2',
        hear: 'The strings are damped and the horse is further off.',
      },
      {
        id: 'filter.emphasis',
        try: 'Turn EMPHASIS up to 7.5',
        hear: 'The twang becomes a sci-fi “pyow”.',
      },
    ],
  },

  // ── Sequences ──
  'octave-seq-bass': {
    how: 'The jumps are in the notes; the patch only has to stay out of their way. A square wave with a plain contour gives every step the same weight, so an octave leap is heard as a leap and not as a change of sound. DECAY is short of a full sixteenth, which keeps daylight between the notes.',
    steps: [
      {
        title: 'A firm square',
        module: 'mode',
        why: 'MODE on UNI and WAVEFORM on the square. SCALE stays at 8′, as the keys are low already.',
        set: { 'voice.mode': 'uni', 'osc.wave': 'sq' },
        listen: 'a steady, hollow low note.',
      },
      {
        title: 'A little bite',
        module: 'filter',
        why: 'CUTOFF just under the middle, a touch of EMPHASIS and a small CNTR AMT.',
        set: { 'filter.cutoff': -0.9, 'filter.emphasis': 2.6, 'filter.contour': 2.8 },
        listen: 'a click at the front of an even tone.',
      },
      {
        title: 'Daylight between notes',
        module: 'env',
        why: 'A short DECAY to a middling SUSTAIN.',
        set: { 'contour.decay': 2.8, 'contour.sustain': 4 },
        listen: 'play octaves quickly: each one is separate.',
      },
    ],
    context: { 'filter.contour': 'In this sound: small, so high and low notes stay alike.' },
    tweaks: [
      {
        id: 'osc.wave',
        try: 'Set WAVEFORM to the sawtooth',
        hear: 'Brighter and buzzier, nearer to a guitar.',
      },
      {
        id: 'contour.sustain',
        try: 'Turn SUSTAIN to 0',
        hear: 'The line shrinks to a row of ticks.',
      },
    ],
  },
  'octave-sequence-bass': {
    how: 'This line has to be the whole track for a minute at a time, so it needs both ends. OCT stacks three sawtooths an octave apart on each key: the low one is the bass, the high one is the hi-hat. The contour closes a little way on each step, just enough to mark the sixteenths.',
    steps: [
      {
        title: 'Bass and top at once',
        module: 'mode',
        why: 'MODE on OCT with the sawtooth, and a trace of DETUNE to keep it moving.',
        set: { 'voice.mode': 'oct', 'osc.detune': 0.3 },
        listen: 'one key, three octaves.',
      },
      {
        title: 'Open, but not all the way',
        module: 'filter',
        why: 'CUTOFF a little under the middle with some EMPHASIS, and CNTR AMT to lift each note.',
        set: { 'filter.cutoff': -1, 'filter.emphasis': 3, 'filter.contour': 3.2 },
        listen: 'a bright front on a darker note.',
      },
      {
        title: 'Mark the sixteenths',
        module: 'env',
        why: 'A short DECAY down to a low SUSTAIN.',
        set: { 'contour.decay': 3.2, 'contour.sustain': 3 },
        listen: 'an even, rolling pulse.',
      },
    ],
    context: { 'filter.cutoff': 'In this sound: the only knob you need for the next six minutes.' },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Take CUTOFF very slowly from −2.5 to 1.5',
        hear: 'The track arrives.',
      },
      { id: 'voice.mode', try: 'Set MODE to UNI', hear: 'The hi-hat and the floor both leave.' },
    ],
  },
  'receding-arpeggio': {
    how: 'The D MINI’s filter does not follow the keyboard, and here that is the point. CUTOFF stays where you put it while the notes climb past it, so the low ones come through whole and the high ones are cut away to a pip. Nobody plays them more softly. They just walk out of the light.',
    steps: [
      {
        title: 'A soft wave',
        module: 'mode',
        why: 'MODE on UNI and WAVEFORM on the ramp, between a triangle and a sawtooth.',
        set: { 'voice.mode': 'uni', 'osc.wave': 'shark' },
        listen: 'a mellow, slightly reedy note.',
      },
      {
        title: 'A fixed ceiling',
        module: 'filter',
        why: 'CUTOFF low and a small CNTR AMT. It stays put wherever you play.',
        set: { 'filter.cutoff': -1.2, 'filter.emphasis': 2, 'filter.contour': 1.8 },
        listen: 'play a low note, then one three octaves up: the high one is barely there.',
      },
      {
        title: 'Let them ring a little',
        module: 'env',
        why: 'No SUSTAIN and a DECAY of half a second.',
        set: { 'contour.decay': 4.8, 'contour.sustain': 0 },
        listen: 'round notes below, faint drops above.',
      },
    ],
    context: {
      'filter.cutoff':
        'In this sound: a ceiling. Every note above it is fainter than the one before.',
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Raise CUTOFF to 1',
        hear: 'The high notes step forward and the distance goes.',
      },
      {
        id: 'filter.emphasis',
        try: 'Turn EMPHASIS up to 6',
        hear: 'One note in the run, wherever it meets the cutoff, rings out.',
      },
    ],
  },
  'rainbow-organ-arp': {
    how: 'An electric organ of the 1960s has no envelope to speak of: the note is on, then it is off. So the contour is a plain gate and the brightness does not move. OCT adds the octaves an organist would get from the tabs, and the medium pulse gives the reedy buzz.',
    steps: [
      {
        title: 'Pull out three tabs',
        module: 'mode',
        why: 'MODE on OCT with WAVEFORM on the medium pulse.',
        set: { 'voice.mode': 'oct', 'osc.wave': 'wide' },
        listen: 'a thin, bright organ with three octaves on each key.',
      },
      {
        title: 'Take the glare off',
        module: 'filter',
        why: 'CUTOFF three quarters up. There is no CNTR AMT: an organ does not open and close.',
        set: { 'filter.cutoff': 1.8, 'filter.emphasis': 1 },
        listen: 'the same organ, a little further away.',
      },
      {
        title: 'On and off',
        module: 'env',
        why: 'SUSTAIN full and DECAY very short, so fast runs stay clear.',
        set: { 'contour.decay': 2.2, 'contour.sustain': 10 },
        listen: 'every note the same, however fast you go.',
      },
    ],
    context: { 'contour.sustain': 'In this sound: full, so the only rhythm is your fingers’.' },
    tweaks: [
      {
        id: 'osc.wave',
        try: 'Set WAVEFORM to the narrow pulse',
        hear: 'Thinner and more nasal, like a cheap combo organ.',
      },
      {
        id: 'osc.detune',
        try: 'Turn DETUNE to 0.5',
        hear: 'The tabs drift apart and the run starts to shimmer.',
      },
    ],
  },
  'chopped-drive-bass': {
    level: 3,
    how: 'The square LFO is a hand on a switch. Sent to the cutoff with MOD DEPTH up, it throws the filter open for half of each cycle and slams it shut for the rest, so one held key comes out as a row of short notes. LFO RATE sets their speed: here, sixteenths. TRIGGER SYNC starts the row on the open half, so the first note is never late.',
    steps: [
      {
        title: 'A dark bass',
        module: 'mode',
        why: 'MODE on UNI, the sawtooth, SCALE at 16′.',
        set: { 'voice.mode': 'uni', 'osc.scale': '16' },
        listen: 'a plain low buzz.',
      },
      {
        title: 'Nearly shut',
        module: 'filter',
        why: 'CUTOFF far down, with a little EMPHASIS for the edge of each chop.',
        set: { 'filter.cutoff': -2.8, 'filter.emphasis': 2.5 },
        listen: 'hardly anything: a rumble.',
      },
      {
        title: 'A hand on the switch',
        module: 'lfo',
        why: 'Press SQUARE, switch FILTER MODULATION on and turn MOD DEPTH well up. TRIGGER SYNC lit, and LFO RATE at eight a second.',
        set: {
          'lfo.shape': 'sq',
          'mod.toFilter': true,
          'mod.depth': 7.4,
          'lfo.rate': 6.01,
          'lfo.keySync': true,
        },
        notes: { 'lfo.rate': 'sixteenth notes at 122 beats a minute' },
        listen: 'hold one key: a steady row of sixteenths.',
      },
    ],
    context: {
      'mod.depth': 'In this sound: how hard the switch is thrown. Low down it only wobbles.',
    },
    tweaks: [
      {
        id: 'mod.depth',
        try: 'Turn MOD DEPTH down to 4',
        hear: 'The gaps fill in and the notes join up.',
      },
      {
        id: 'lfo.shape',
        try: 'Press SAW (key 41)',
        hear: 'Each chop sucks open and snaps shut, like something played backwards.',
      },
    ],
  },
  'berlin-lfo-pulse': {
    how: 'Berlin-school groups held a note and let a machine play it. Here the machine is the LFO. The triangle lifts the filter out of the dark and lowers it again eight times a second, so the held key pulses, softly and not chopped. Nothing plays the notes but the filter, so the smallest turn of CUTOFF or MOD DEPTH changes the whole pattern.',
    steps: [
      {
        title: 'Octaves to pulse',
        module: 'mode',
        why: 'MODE on OCT, SCALE at 16′ and a trace of DETUNE.',
        set: { 'voice.mode': 'oct', 'osc.scale': '16', 'osc.detune': 0.4 },
        listen: 'a wide, still buzz.',
      },
      {
        title: 'Down in the dark',
        module: 'filter',
        why: 'CUTOFF low and EMPHASIS up, so the pulse will have a colour as it rises.',
        set: { 'filter.cutoff': -2.4, 'filter.emphasis': 5 },
        listen: 'a low hum.',
      },
      {
        title: 'Let the machine play',
        module: 'lfo',
        why: 'The triangle LFO to the cutoff, eight times a second, started by the key.',
        set: {
          'mod.toFilter': true,
          'mod.depth': 7,
          'lfo.rate': 5.99,
          'lfo.keySync': true,
          'lfo.shape': 'tri',
        },
        notes: { 'lfo.rate': 'sixteenth notes at 120 beats a minute' },
        listen: 'hold a key and take your hands off everything else.',
      },
    ],
    context: {
      'lfo.rate':
        'In this sound: the tempo. A sequencer would be told it; here you find it by ear.',
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Move CUTOFF slowly between −3 and −1',
        hear: 'The pulse goes from a tick in the next room to a full band.',
      },
      { id: 'lfo.rate', try: 'Turn LFO RATE down to 5.13', hear: 'Half as many notes: eighths.' },
    ],
  },
  'bright-seq-arp': {
    how: 'Thin is the point. A narrow pulse has little in the bottom of it, so a fast pattern sits on top of a mix without filling it up. No SUSTAIN and a short DECAY make every step the same length whatever the fingers do.',
    steps: [
      {
        title: 'As thin as it goes',
        module: 'mode',
        why: 'MODE on UNI and WAVEFORM on the narrow pulse, with a little DETUNE for sparkle.',
        set: { 'voice.mode': 'uni', 'osc.wave': 'narrow', 'osc.detune': 0.4 },
        listen: 'a wiry, nasal buzz.',
      },
      {
        title: 'A bright pluck',
        module: 'filter',
        why: 'CUTOFF near the middle and CNTR AMT to open it at each step.',
        set: { 'filter.cutoff': -0.3, 'filter.emphasis': 3, 'filter.contour': 4.2 },
        listen: 'a crisp “tik” on the front.',
      },
      {
        title: 'All the same length',
        module: 'env',
        why: 'No SUSTAIN, and a DECAY a little over a sixteenth note.',
        set: { 'contour.decay': 3.5, 'contour.sustain': 0 },
        listen: 'even drops of sound.',
      },
    ],
    context: { 'osc.wave': 'In this sound: the narrow pulse, the thinnest wave on the knob.' },
    tweaks: [
      {
        id: 'filter.emphasis',
        try: 'Turn EMPHASIS slowly from 2 to 6.5 and back',
        hear: 'The pattern goes from dry to dripping.',
      },
      {
        id: 'contour.decay',
        try: 'Turn DECAY up to 4.6',
        hear: 'Each step rings right up to the next, like a toy glockenspiel.',
      },
    ],
  },

  // ── Plucks ──
  'tycho-awake-pluck': {
    riff: octaveDown('tycho-awake-pluck'),
    how: 'The glow comes from DETUNE and the softness from the ramp wave. A quick contour makes it a pluck, but DECAY is long enough for each note to glow right up to the next, so a simple line has no gaps in it. The haze that hangs over from note to note is the echo on the outboard rack.',
    steps: [
      {
        title: 'A warm wave, spread',
        module: 'mode',
        why: 'MODE on OCT, WAVEFORM on the ramp and a little DETUNE.',
        set: { 'voice.mode': 'oct', 'osc.wave': 'shark', 'osc.detune': 0.6 },
        listen: 'a soft, shimmering stack.',
      },
      {
        title: 'Round the pluck',
        module: 'filter',
        why: 'CUTOFF just under the middle and a moderate CNTR AMT.',
        set: { 'filter.cutoff': -0.6, 'filter.emphasis': 1.5, 'filter.contour': 3 },
        listen: 'a gentle opening on each note.',
      },
      {
        title: 'Leave a haze',
        module: 'env',
        why: 'DECAY past half a second to a very low SUSTAIN.',
        set: { 'contour.attack': 0.8, 'contour.decay': 5, 'contour.sustain': 1 },
        listen: 'each note still glowing when the next one takes its place.',
      },
    ],
    context: { 'osc.detune': 'In this sound: the sunlight. It is a slow shimmer, never a wobble.' },
    tweaks: [
      {
        id: 'contour.decay',
        try: 'Turn DECAY down to 3.6',
        hear: 'The haze burns off and a neat little pluck is left.',
      },
      { id: 'osc.detune', try: 'Turn DETUNE up to 1.5', hear: 'Old tape, left on a dashboard.' },
    ],
  },
  'satchidananda-harp': {
    how: 'A plucked string starts bright and goes dull as it fades, and one contour doing both jobs does exactly that. The triangle is close to a gut string. A long DECAY lets a cascade shine, though each new note still takes the place of the last: this is one string, played fast.',
    steps: [
      {
        title: 'A gut string',
        module: 'mode',
        why: 'MODE on UNI and WAVEFORM on the triangle.',
        set: { 'voice.mode': 'uni', 'osc.wave': 'tri' },
        listen: 'a plain, sweet tone.',
      },
      {
        title: 'A fingertip',
        module: 'filter',
        why: 'CUTOFF near the middle, opened by CNTR AMT.',
        set: { 'filter.cutoff': -0.2, 'filter.contour': 3.4 },
        listen: 'a soft brightness at the front.',
      },
      {
        title: 'Let it ring',
        module: 'env',
        why: 'No SUSTAIN and a DECAY of over a second.',
        set: { 'contour.decay': 6.1, 'contour.sustain': 0 },
        listen: 'a note that shines, then dims as it goes.',
      },
    ],
    context: {
      'contour.decay': 'In this sound: over a second, and it carries on after you let go.',
    },
    tweaks: [
      { id: 'osc.wave', try: 'Set WAVEFORM to the ramp', hear: 'Wire strings in place of gut.' },
      {
        id: 'contour.decay',
        try: 'Turn DECAY down to 4.5',
        hear: 'A hand laid on the strings after each note.',
      },
    ],
  },
  'tsugaru-shamisen': {
    how: 'The plectrum hits the skin as well as the string, so the attack is half drum. White noise is the slap: it goes through the same filter as the string, so it is heard while the filter is thrown open and gone as it shuts. EMPHASIS gives the buzz the Japanese call sawari.',
    steps: [
      {
        title: 'A tight string',
        module: 'mode',
        why: 'MODE on UNI and WAVEFORM on the narrow pulse.',
        set: { 'voice.mode': 'uni', 'osc.wave': 'narrow' },
        listen: 'a wiry, nasal tone.',
      },
      {
        title: 'The slap',
        module: 'mixer',
        why: 'White noise, for the plectrum on the skin.',
        set: { 'mix.noise': 3 },
        listen: 'a hiss under the note, for now.',
      },
      {
        title: 'Throw it open',
        module: 'filter',
        why: 'CUTOFF under the middle, EMPHASIS well up and CNTR AMT high.',
        set: { 'filter.cutoff': -1, 'filter.emphasis': 5, 'filter.contour': 5 },
        listen: 'a rasp that sweeps down.',
      },
      {
        title: 'Hard and short',
        module: 'env',
        why: 'No SUSTAIN and a DECAY of a quarter of a second.',
        set: { 'contour.decay': 3.9, 'contour.sustain': 0 },
        listen: 'a crack, a buzz, and it is over.',
      },
    ],
    context: { 'mix.noise': 'In this sound: the skin. The contour shuts it away with the string.' },
    tweaks: [
      { id: 'mix.noise', try: 'Turn NOISE to 0', hear: 'The skin is gone: a small lute.' },
      { id: 'filter.emphasis', try: 'Turn EMPHASIS up to 7', hear: 'More buzz on the string.' },
    ],
  },
  'bluegrass-banjo': {
    how: 'A banjo is all front. The head is stiff, so the note is loud at once and gone at once, and that is what keeps a fast roll clear. The narrow pulse is the twang; the short DECAY is the banjo.',
    steps: [
      {
        title: 'Twang',
        module: 'mode',
        why: 'MODE on UNI and WAVEFORM on the narrow pulse, in tune.',
        set: { 'voice.mode': 'uni', 'osc.wave': 'narrow' },
        listen: 'a bright, thin note.',
      },
      {
        title: 'A metal pick',
        module: 'filter',
        why: 'CUTOFF over the middle, some EMPHASIS and a little CNTR AMT.',
        set: { 'filter.cutoff': 0.3, 'filter.emphasis': 3.5, 'filter.contour': 2.8 },
        listen: 'a click at the front.',
      },
      {
        title: 'Gone at once',
        module: 'env',
        why: 'No SUSTAIN and a short DECAY.',
        set: { 'contour.decay': 3.7, 'contour.sustain': 0 },
        listen: 'play a fast roll: every note is separate.',
      },
    ],
    context: {
      'contour.decay': 'In this sound: a fifth of a second. Longer, and the roll turns to mud.',
    },
    tweaks: [
      { id: 'contour.decay', try: 'Turn DECAY up to 5', hear: 'The banjo becomes a harpsichord.' },
      {
        id: 'osc.wave',
        try: 'Set WAVEFORM to the square',
        hear: 'Rounder and woodier, like nylon strings.',
      },
    ],
  },
  'baroque-hoedown-pluck': {
    how: 'The joke is in the filter. EMPHASIS is high and CNTR AMT drags it down through every note, so each pluck squeaks as it goes by. A square wave keeps it hollow, which makes it sound pleased with itself.',
    steps: [
      {
        title: 'A hollow square',
        module: 'mode',
        why: 'MODE on UNI and WAVEFORM on the square.',
        set: { 'voice.mode': 'uni', 'osc.wave': 'sq' },
        listen: 'a round, hollow note.',
      },
      {
        title: 'A squeak',
        module: 'filter',
        why: 'CUTOFF low, EMPHASIS high and CNTR AMT well up.',
        set: { 'filter.cutoff': -1.2, 'filter.emphasis': 6.2, 'filter.contour': 4.8 },
        listen: 'a rubbery “boing”.',
      },
      {
        title: 'Keep it hopping',
        module: 'env',
        why: 'No SUSTAIN and a DECAY of a quarter of a second.',
        set: { 'contour.decay': 3.8, 'contour.sustain': 0 },
        listen: 'short, cheerful plucks.',
      },
    ],
    context: {
      'filter.emphasis':
        'In this sound: the squeak. Past 8 the filter starts to whistle a tune of its own.',
    },
    tweaks: [
      {
        id: 'filter.contour',
        try: 'Turn CNTR AMT up to 6.5',
        hear: 'The squeak starts higher and has further to fall.',
      },
      { id: 'osc.scale', try: 'Set SCALE to 4′', hear: 'The same tune, played by mice.' },
    ],
  },
  'expanding-universe-pluck': {
    how: 'When a pattern takes minutes to change, the tone has to be one you can live with. This is a triangle with hardly any filter movement and a clean, medium fade. 5TH adds a quiet lift: a fifth above and an octave below on every key, so even a single line has some harmony in it.',
    steps: [
      {
        title: 'A tone with company',
        module: 'mode',
        why: 'MODE on 5TH and WAVEFORM on the triangle.',
        set: { 'voice.mode': 'fifth', 'osc.wave': 'tri' },
        listen: 'a mild, open chord on each key.',
      },
      {
        title: 'Hardly any filter',
        module: 'filter',
        why: 'CUTOFF over the middle and only a little CNTR AMT.',
        set: { 'filter.cutoff': 0.8, 'filter.contour': 1.8 },
        listen: 'clear, with no edge.',
      },
      {
        title: 'A clean fade',
        module: 'env',
        why: 'A trace of ATTACK, no SUSTAIN and a DECAY near a second.',
        set: { 'contour.attack': 1, 'contour.decay': 5.4, 'contour.sustain': 0 },
        listen: 'soft notes that ring and make room.',
      },
    ],
    context: {
      'voice.mode':
        'In this sound: 5TH. Change one note of the pattern and the harmony changes with it.',
    },
    tweaks: [
      { id: 'voice.mode', try: 'Set MODE to UNI', hear: 'The line by itself, rather lonely.' },
      {
        id: 'contour.decay',
        try: 'Turn DECAY up to 6.5',
        hear: 'The notes ring on and the pattern softens.',
      },
    ],
  },
  'mbira-nhemamusasa': {
    how: 'An mbira is a metal tine with bottle tops or shells fixed beside it to buzz. The triangle is the tine. A little white noise through a resonant filter is the buzz: it rides on the front of each note and fades with it.',
    steps: [
      {
        title: 'The tine',
        module: 'mode',
        why: 'MODE on UNI and WAVEFORM on the triangle, with a little DETUNE as the tines are never quite true.',
        set: { 'voice.mode': 'uni', 'osc.wave': 'tri', 'osc.detune': 0.5 },
        listen: 'a soft, slightly uneasy tone.',
      },
      {
        title: 'The buzz',
        module: 'mixer',
        why: 'A little white noise.',
        set: { 'mix.noise': 1.8 },
        listen: 'a faint hiss beside it.',
      },
      {
        title: 'A thumb',
        module: 'filter',
        why: 'CUTOFF near the middle, some EMPHASIS and CNTR AMT to open it.',
        set: { 'filter.cutoff': 0.1, 'filter.emphasis': 3, 'filter.contour': 2.8 },
        listen: 'the buzz gathers on the front of the note.',
      },
      {
        title: 'Ring and fade',
        module: 'env',
        why: 'No SUSTAIN, with DECAY around half a second.',
        set: { 'contour.decay': 4.9, 'contour.sustain': 0 },
        listen: 'a warm, buzzing pluck.',
      },
    ],
    context: { 'mix.noise': 'In this sound: the shells. Players miss them if they are taken off.' },
    tweaks: [
      { id: 'mix.noise', try: 'Turn NOISE up to 3.5', hear: 'More shells.' },
      {
        id: 'contour.decay',
        try: 'Turn DECAY up to 5.8',
        hear: 'The tines ring right up to the next note, and the pattern joins into one long line.',
      },
    ],
  },
  'dark-tail-pluck': {
    how: 'With one contour the loudness and the brightness fall together, and that is what makes the tail dark: by the time the note is quiet the filter is nearly shut. SUSTAIN is not quite at the bottom, so a held key keeps a little light on, and a short one leaves only the ring.',
    steps: [
      {
        title: 'A soft stack',
        module: 'mode',
        why: 'MODE on OCT and WAVEFORM on the triangle.',
        set: { 'voice.mode': 'oct', 'osc.wave': 'tri' },
        listen: 'a rounded, three-octave tone.',
      },
      {
        title: 'Light on the front',
        module: 'filter',
        why: 'CUTOFF low, with CNTR AMT to open it.',
        set: { 'filter.cutoff': -1, 'filter.emphasis': 1.5, 'filter.contour': 3.8 },
        listen: 'a gleam that sinks.',
      },
      {
        title: 'A dark ring',
        module: 'env',
        why: 'DECAY past a second, down to a low SUSTAIN. It is the release too.',
        set: { 'contour.decay': 6.2, 'contour.sustain': 2 },
        listen: 'tap a key and wait: the tail goes on in the dark.',
      },
    ],
    context: {
      'contour.decay': 'In this sound: both the fall and the tail, over a second of each.',
    },
    tweaks: [
      { id: 'contour.sustain', try: 'Turn SUSTAIN up to 6', hear: 'Held notes stay lit.' },
      {
        id: 'contour.decay',
        try: 'Turn DECAY up to 7',
        hear: 'The ring lasts into the next phrase.',
      },
    ],
  },

  // ── Keys ──
  'looking-glass-marimba': {
    how: 'A marimba bar gives a pure low tone and a short, hard knock two octaves up. The triangle is the bar. The knock is the contour, which opens the filter for an instant. DECAY stays short, since rosewood does not ring.',
    steps: [
      {
        title: 'The bar',
        module: 'mode',
        why: 'MODE on UNI and WAVEFORM on the triangle.',
        set: { 'voice.mode': 'uni', 'osc.wave': 'tri' },
        listen: 'a plain, soft tone.',
      },
      {
        title: 'The mallet',
        module: 'filter',
        why: 'CUTOFF near the middle and CNTR AMT part way up.',
        set: { 'filter.cutoff': -0.4, 'filter.contour': 4 },
        listen: 'a knock at the front.',
      },
      {
        title: 'Rosewood',
        module: 'env',
        why: 'No SUSTAIN and a DECAY of a third of a second.',
        set: { 'contour.decay': 4.2, 'contour.sustain': 0 },
        listen: 'a woody note, soon gone.',
      },
    ],
    context: { 'contour.decay': 'In this sound: the difference between wood and metal.' },
    tweaks: [
      {
        id: 'contour.decay',
        try: 'Turn DECAY up to 5.8',
        hear: 'The wood turns to metal: a vibraphone.',
      },
      {
        id: 'filter.contour',
        try: 'Turn CNTR AMT down to 2',
        hear: 'Softer mallets, wrapped in wool.',
      },
    ],
  },
  'sugar-plum-celesta': {
    how: 'A celesta is a keyboard that strikes small steel plates, so it is a glockenspiel with better manners. SCALE at 4′ puts the triangle where the plates are, and OCT adds the shine an octave above. A soft strike and a long fade do the rest.',
    steps: [
      {
        title: 'Small steel plates',
        module: 'mode',
        why: 'MODE on OCT, WAVEFORM on the triangle and SCALE at 4′.',
        set: { 'voice.mode': 'oct', 'osc.wave': 'tri', 'osc.scale': '4' },
        listen: 'a high, glassy stack.',
      },
      {
        title: 'A felt hammer',
        module: 'filter',
        why: 'CUTOFF well up with a small CNTR AMT, so the strike is only a little brighter than the ring.',
        set: { 'filter.cutoff': 1.4, 'filter.contour': 2 },
        listen: 'a soft “ting”.',
      },
      {
        title: 'A ringing tail',
        module: 'env',
        why: 'No SUSTAIN and a DECAY of about a second.',
        set: { 'contour.decay': 5.8, 'contour.sustain': 0 },
        listen: 'notes that hang in the air on tiptoe.',
      },
    ],
    context: { 'osc.scale': 'In this sound: 4′, an octave up, where the instrument sounds.' },
    tweaks: [
      { id: 'contour.decay', try: 'Turn DECAY down to 4.4', hear: 'A toy piano.' },
      { id: 'osc.scale', try: 'Set SCALE to 2′', hear: 'A music box, very small.' },
    ],
  },
  'whatd-i-say-wurlitzer': {
    blurb:
      'A buzzy, barking electric piano that growls on the front of each note and rings softly after.',
    how: 'A hammer hits a steel reed, and the pickup barks as the reed swings too close. The square wave has the hollow of the reed. CNTR AMT makes the bark, and since the contour falls slowly, the growl wears off into a soft, round ring.',
    steps: [
      {
        title: 'The reed',
        module: 'mode',
        why: 'MODE on UNI, WAVEFORM on the square and a trace of DETUNE.',
        set: { 'voice.mode': 'uni', 'osc.wave': 'sq', 'osc.detune': 0.3 },
        listen: 'a hollow, organ-like tone.',
      },
      {
        title: 'The bark',
        module: 'filter',
        why: 'CUTOFF low, a little EMPHASIS and CNTR AMT well up.',
        set: { 'filter.cutoff': -1.2, 'filter.emphasis': 2.2, 'filter.contour': 4 },
        listen: 'a growl as the note starts.',
      },
      {
        title: 'The ring',
        module: 'env',
        why: 'DECAY near a second, to a very low SUSTAIN.',
        set: { 'contour.decay': 5.3, 'contour.sustain': 0.8 },
        listen: 'the growl wears off and the note stays.',
      },
    ],
    context: {
      'filter.contour':
        'In this sound: how hard you hit it. The D MINI has no touch, so this knob is your arm.',
    },
    tweaks: [
      {
        id: 'filter.contour',
        try: 'Turn CNTR AMT up to 5.5',
        hear: 'Played by someone with something to prove.',
      },
      {
        id: 'contour.decay',
        try: 'Turn DECAY down to 4.2',
        hear: 'Short and percussive, for the left hand.',
      },
    ],
  },
  'paris-musette': {
    how: 'A musette accordion has three reeds to a note: one true, one sharp and one flat. That is DETUNE, exactly: it leaves the first VCO alone, pushes the second up and pulls the third down by the same amount. The shimmer is the three of them beating.',
    steps: [
      {
        title: 'Three reeds',
        module: 'mode',
        why: 'MODE on UNI and WAVEFORM on the medium pulse, for a reedy tone.',
        set: { 'voice.mode': 'uni', 'osc.wave': 'wide' },
        listen: 'one thin, steady reed.',
      },
      {
        title: 'Tune them apart',
        module: 'osc',
        why: 'DETUNE up until they shiver.',
        set: { 'osc.detune': 1.7 },
        notes: { 'osc.detune': 'about a sixth of a semitone either side' },
        listen: 'a fast, sweet wobble that no LFO is making.',
      },
      {
        title: 'Squeeze',
        module: 'env',
        why: 'A little ATTACK, as the reeds take a moment to speak, and SUSTAIN full.',
        set: {
          'filter.cutoff': 1.2,
          'contour.attack': 2.4,
          'contour.decay': 2.6,
          'contour.sustain': 10,
        },
        listen: 'a note that leans in, then holds.',
      },
    ],
    context: {
      'osc.detune':
        'In this sound: the town. Paris likes it wide; other places tune their reeds closer.',
    },
    tweaks: [
      { id: 'osc.detune', try: 'Turn DETUNE down to 0.4', hear: 'A dry, modern accordion.' },
      {
        id: 'osc.detune',
        try: 'Turn DETUNE up to 3',
        hear: 'One that has been left out in the rain.',
      },
    ],
  },
  'jimmy-smith-organ': {
    how: 'A drawbar organ adds up plain tones at different pitches. OCT adds three. The “percussion” tab puts a pop on the front of each note, which here is a quick fall of the contour to a high SUSTAIN. The rotating speaker is a small, fast wobble of the pitch.',
    steps: [
      {
        title: 'Three drawbars',
        module: 'mode',
        why: 'MODE on OCT and WAVEFORM on the triangle.',
        set: { 'voice.mode': 'oct', 'osc.wave': 'tri' },
        listen: 'a clean, full organ tone.',
      },
      {
        title: 'The percussion tab',
        module: 'filter',
        why: 'CUTOFF near the middle, CNTR AMT up, and a quick DECAY to a high SUSTAIN.',
        set: {
          'filter.cutoff': -0.2,
          'filter.contour': 3.6,
          'contour.decay': 3,
          'contour.sustain': 6,
        },
        listen: 'a “tock” on every note, then the organ.',
      },
      {
        title: 'The speaker turns',
        module: 'mod',
        why: 'OSC MOD on, with the triangle LFO at six a second and MOD DEPTH barely up.',
        set: { 'mod.toOsc': true, 'mod.depth': 1.1, 'lfo.rate': 5.7, 'lfo.shape': 'tri' },
        listen: 'a shimmer round the held notes.',
      },
    ],
    context: {
      'lfo.rate':
        'In this sound: the speed of the speaker. Organists switch between slow and fast.',
    },
    tweaks: [
      { id: 'lfo.rate', try: 'Turn LFO RATE down to 3.2', hear: 'The speaker slows to a stroll.' },
      {
        id: 'contour.sustain',
        try: 'Turn SUSTAIN up to 10',
        hear: 'The pop goes: church, not club.',
      },
    ],
  },
  'oldfield-tubular-bells': {
    level: 3,
    blurb: 'A bright, clanging orchestral chime made by a ring modulator, with a long ring.',
    how: 'A long tube struck near the top gives a cluster of pitches that do not belong to one note. RING makes such a cluster: it multiplies two VCOs, and DETUNE at its end sets them far enough apart for the product to clang. Both are bright waves, so every harmonic of one is multiplied by every harmonic of the other.',
    steps: [
      {
        title: 'Multiply',
        module: 'mode',
        why: 'MODE on RING and WAVEFORM on the ramp. The ring modulator gives the sum and the difference of everything in the two waves.',
        set: { 'voice.mode': 'ring', 'osc.wave': 'shark' },
        listen: 'a hard, hollow tone, not a bell yet.',
      },
      {
        title: 'Bend the metal',
        module: 'osc',
        why: 'DETUNE well up, so the partials pull away from each other.',
        set: { 'osc.detune': 3.4 },
        listen: 'a slow, metallic churn.',
      },
      {
        title: 'Strike it',
        module: 'env',
        why: 'No SUSTAIN and a DECAY of over a second, with the filter closing a little as it fades.',
        set: {
          'filter.cutoff': 1.6,
          'filter.contour': 2,
          'contour.decay': 6.2,
          'contour.sustain': 0,
        },
        listen: 'a clang, then a long shimmer.',
      },
    ],
    context: {
      'osc.detune':
        'In this sound: the metal. Near the centre it is a flute, near the end a fire escape.',
    },
    tweaks: [
      {
        id: 'osc.detune',
        try: 'Turn DETUNE down to 1',
        hear: 'The clang calms to a slow, sweet beat.',
      },
      { id: 'osc.scale', try: 'Set SCALE to 16′', hear: 'A much longer tube.' },
    ],
  },
  'baroque-line-voice': {
    how: 'Quick counterpoint needs every note to be heard to begin. The front is what counts, so the contour has no ATTACK and a clear fall, and the voices are in tune with each other. OCT gives the brightness of a harpsichord’s second set of strings.',
    steps: [
      {
        title: 'Two sets of strings',
        module: 'mode',
        why: 'MODE on OCT with the sawtooth, exactly in tune.',
        set: { 'voice.mode': 'oct' },
        listen: 'a full, bright buzz.',
      },
      {
        title: 'A sharp front',
        module: 'filter',
        why: 'CUTOFF under the middle, CNTR AMT well up.',
        set: { 'filter.cutoff': -0.8, 'filter.emphasis': 2, 'filter.contour': 4 },
        listen: 'a crisp edge as each note starts.',
      },
      {
        title: 'Clear the way',
        module: 'env',
        why: 'A quick DECAY to a middling SUSTAIN, so a trill is as clear as a long note.',
        set: { 'contour.decay': 3.6, 'contour.sustain': 3.5 },
        listen: 'play something fast: nothing blurs.',
      },
    ],
    context: {
      'contour.decay':
        'In this sound: short, so each note has stepped back before the next one speaks.',
    },
    tweaks: [
      {
        id: 'osc.wave',
        try: 'Set WAVEFORM to the square',
        hear: 'The harpsichord turns into a small pipe organ.',
      },
      {
        id: 'contour.sustain',
        try: 'Turn SUSTAIN to 0',
        hear: 'Drier and more like plucked strings.',
      },
    ],
  },
  'glass-harmonica': {
    how: 'A wet finger takes a moment to make glass sing, and the glass goes on when the finger has left. So there is a slow ATTACK and a slow release, and between them the plainest tone the VCOs have. DETUNE is just enough for the glass to seem to turn.',
    steps: [
      {
        title: 'Glass',
        module: 'mode',
        why: 'MODE on UNI, WAVEFORM on the triangle and a trace of DETUNE.',
        set: { 'voice.mode': 'uni', 'osc.wave': 'tri', 'osc.detune': 0.3 },
        listen: 'a pure tone, slowly turning.',
      },
      {
        title: 'The finger',
        module: 'env',
        why: 'ATTACK at a quarter of a second and DECAY near a second for the fade.',
        set: { 'contour.attack': 4.8, 'contour.decay': 5.6, 'contour.sustain': 9 },
        listen: 'a note that arrives without a beginning.',
      },
      {
        title: 'Take the shine down',
        module: 'filter',
        why: 'CUTOFF over the middle and a little EMPHASIS.',
        set: { 'filter.cutoff': 0.6, 'filter.emphasis': 2.5 },
        listen: 'a rounder, paler glass.',
      },
    ],
    context: {
      'contour.attack':
        'In this sound: the finger finding its grip. Play a little ahead of the beat.',
    },
    tweaks: [
      { id: 'mix.noise', try: 'Turn NOISE to 1.5', hear: 'You can hear the finger.' },
      {
        id: 'contour.attack',
        try: 'Turn ATTACK up to 6',
        hear: 'Each glass takes its time to wake.',
      },
    ],
  },

  // ── Leads ──
  'plain-pulse-lead': {
    how: 'What this lead does not do is the lesson. No vibrato, no sweep, no shimmer: one pulse wave behind a still filter. On the D MINI that is only a few settings from the Default patch. It leaves the tune with nowhere to hide.',
    steps: [
      {
        title: 'One reedy wave',
        module: 'mode',
        why: 'MODE on UNI and WAVEFORM on the medium pulse, in tune.',
        set: { 'voice.mode': 'uni', 'osc.wave': 'wide' },
        listen: 'a cool, nasal tone.',
      },
      {
        title: 'A still filter',
        module: 'filter',
        why: 'CUTOFF over the middle and a little EMPHASIS. CNTR AMT stays almost at 0.',
        set: { 'filter.cutoff': 1, 'filter.emphasis': 2.2, 'filter.contour': 0.8 },
        listen: 'the same tone with the glare off.',
      },
      {
        title: 'On, then off',
        module: 'env',
        why: 'SUSTAIN high and a short DECAY.',
        set: { 'contour.attack': 0.8, 'contour.decay': 3, 'contour.sustain': 8.5 },
        listen: 'a note that starts, stays and stops.',
      },
    ],
    context: { 'osc.wave': 'In this sound: the medium pulse, halfway between hollow and thin.' },
    tweaks: [
      {
        id: 'osc.wave',
        try: 'Try each WAVEFORM in turn',
        hear: 'With nothing else moving, this is the clearest way to learn the six.',
      },
      { id: 'osc.detune', try: 'Turn DETUNE to 1', hear: 'Warmer, and no longer cool.' },
    ],
  },
  'enola-gay-lead': {
    how: 'The hook is cheerful and the sound is plain, with just enough brass in it to carry. OCT makes it big without making it loud, and a quick push from the contour puts a consonant on each note so the bouncing rhythm comes across.',
    steps: [
      {
        title: 'Squares in octaves',
        module: 'mode',
        why: 'MODE on OCT with WAVEFORM on the square.',
        set: { 'voice.mode': 'oct', 'osc.wave': 'sq' },
        listen: 'a clean, hollow stack.',
      },
      {
        title: 'A touch of brass',
        module: 'filter',
        why: 'CUTOFF over the middle and CNTR AMT to brighten the front.',
        set: { 'filter.cutoff': 0.6, 'filter.emphasis': 2, 'filter.contour': 2.4 },
        listen: 'a small “pah” on each note.',
      },
      {
        title: 'Neat edges',
        module: 'env',
        why: 'A hint of ATTACK, a short DECAY and SUSTAIN well up.',
        set: { 'contour.attack': 0.9, 'contour.decay': 3.5, 'contour.sustain': 6.5 },
        listen: 'tidy, bouncing notes.',
      },
    ],
    context: {
      'filter.contour': 'In this sound: the “pah”. It is the brass in a synth with no brass in it.',
    },
    tweaks: [
      {
        id: 'osc.detune',
        try: 'Turn DETUNE to 0.7',
        hear: 'Bigger, softer, and a few years later.',
      },
      { id: 'osc.wave', try: 'Set WAVEFORM to the sawtooth', hear: 'More brass, less charm.' },
    ],
  },
  'computer-love-melody': {
    how: 'A square wave behind a soft filter sounds a little like a clarinet and a little like a telephone, which is about right. The attack is exact and the tail is gentle: precise, and slightly sad about it.',
    steps: [
      {
        title: 'A square',
        module: 'mode',
        why: 'MODE on UNI and WAVEFORM on the square, with the smallest DETUNE.',
        set: { 'voice.mode': 'uni', 'osc.wave': 'sq', 'osc.detune': 0.3 },
        listen: 'a hollow, polite tone.',
      },
      {
        title: 'Soften it',
        module: 'filter',
        why: 'CUTOFF just over the middle, with a small CNTR AMT.',
        set: { 'filter.cutoff': 0.4, 'filter.emphasis': 1, 'filter.contour': 1.6 },
        listen: 'the corners rounded off.',
      },
      {
        title: 'A gentle tail',
        module: 'env',
        why: 'No ATTACK, and DECAY at a third of a second, which is the fade after each note as well.',
        set: { 'contour.decay': 4.3, 'contour.sustain': 6 },
        listen: 'an exact start and a soft end.',
      },
    ],
    context: { 'contour.decay': 'In this sound: the sadness, more or less.' },
    tweaks: [
      {
        id: 'contour.decay',
        try: 'Turn DECAY up to 5.5',
        hear: 'Each note hangs on a little too long.',
      },
      { id: 'osc.scale', try: 'Set SCALE to 4′', hear: 'A pocket calculator with feelings.' },
    ],
  },
  'telstar-clavioline': {
    level: 2,
    how: 'The clavioline was a small valve keyboard that clipped to the side of a piano. It made one thin, buzzing note at a time with a strong vibrato that never let up. The narrow pulse is the buzz, and the triangle LFO on the pitch is the vibrato, deeper than good taste allows.',
    steps: [
      {
        title: 'A thin buzz',
        module: 'mode',
        why: 'MODE on UNI and WAVEFORM on the narrow pulse.',
        set: { 'voice.mode': 'uni', 'osc.wave': 'narrow' },
        listen: 'a nasal, wiry tone.',
      },
      {
        title: 'A small speaker',
        module: 'filter',
        why: 'CUTOFF over the middle and some EMPHASIS, for the honk of a little cabinet.',
        set: { 'filter.cutoff': 1, 'filter.emphasis': 3.5 },
        listen: 'a pinched, eager tone.',
      },
      {
        title: 'A vibrato that never stops',
        module: 'mod',
        why: 'OSC MOD on, the triangle LFO at about six a second, and MOD DEPTH past where you would stop.',
        set: {
          'mod.toOsc': true,
          'mod.depth': 1.7,
          'lfo.rate': 5.6,
          'lfo.shape': 'tri',
          'contour.decay': 2.8,
        },
        listen: 'the future, as seen from 1962.',
      },
    ],
    context: { 'mod.depth': 'In this sound: about a third of a semitone each way.' },
    tweaks: [
      { id: 'mod.depth', try: 'Turn MOD DEPTH to 0', hear: 'It lands.' },
      {
        id: 'osc.wave',
        try: 'Set WAVEFORM to the medium pulse',
        hear: 'A larger, better-behaved instrument.',
      },
    ],
  },
  'stately-swell-lead': {
    level: 2,
    how: 'The notes are long and the change is inside them. ATTACK takes about a third of a second, and since the one contour moves the filter with the loudness, each note grows brighter as it grows louder. OCT puts a soft octave under the tune, like a train under a carriage.',
    steps: [
      {
        title: 'A tune with an octave',
        module: 'mode',
        why: 'MODE on OCT with the sawtooth.',
        set: { 'voice.mode': 'oct' },
        listen: 'a wide, even buzz.',
      },
      {
        title: 'Room to brighten',
        module: 'filter',
        why: 'CUTOFF under the middle, and CNTR AMT for the contour to lift it.',
        set: { 'filter.cutoff': -0.9, 'filter.emphasis': 1.5, 'filter.contour': 2.8 },
        listen: 'brighter at the front, for now.',
      },
      {
        title: 'Move the brightness inside',
        module: 'env',
        why: 'ATTACK at a third of a second, and a slow DECAY to a high SUSTAIN.',
        set: { 'contour.attack': 5.1, 'contour.decay': 5, 'contour.sustain': 7.5 },
        listen: 'each note opening after it has begun.',
      },
    ],
    context: { 'contour.attack': 'In this sound: slow enough to be seen from the platform.' },
    tweaks: [
      {
        id: 'contour.attack',
        try: 'Turn ATTACK down to 2',
        hear: 'The swell goes and a fanfare is left.',
      },
      {
        id: 'filter.contour',
        try: 'Turn CNTR AMT up to 4.5',
        hear: 'The notes open wider: brass.',
      },
    ],
  },
  'fast-prog-lead': {
    how: 'In a fast run nobody hears the end of a note, so everything goes into the beginning. The contour snaps the filter open at once and drops to a firm SUSTAIN, and DECAY is short so nothing trails into the next note. DETUNE is slight: a wide spread needs time to be heard, and there is none.',
    steps: [
      {
        title: 'Three saws, nearly true',
        module: 'mode',
        why: 'MODE on UNI with a small DETUNE.',
        set: { 'voice.mode': 'uni', 'osc.detune': 0.5 },
        listen: 'a solid, bright buzz.',
      },
      {
        title: 'All in the front',
        module: 'filter',
        why: 'CUTOFF near the middle, some EMPHASIS and CNTR AMT part way up.',
        set: { 'filter.cutoff': 0.2, 'filter.emphasis': 2.5, 'filter.contour': 3.4 },
        listen: 'a sharp, bright consonant.',
      },
      {
        title: 'Nothing trailing',
        module: 'env',
        why: 'A very short DECAY to a high SUSTAIN.',
        set: { 'contour.decay': 2.8, 'contour.sustain': 6.5 },
        listen: 'run up the keyboard: every note is clear.',
      },
    ],
    context: {
      'contour.decay': 'In this sound: a tenth of a second, both the snap and the release.',
    },
    tweaks: [
      {
        id: 'osc.detune',
        try: 'Turn DETUNE up to 2',
        hear: 'Lovely on one long note, mush in a run.',
      },
      {
        id: 'voice.mode',
        try: 'Set MODE to 5TH',
        hear: 'The same run in power chords. A cape is optional.',
      },
    ],
  },
  'backwards-guitar-swell': {
    level: 3,
    how: 'A note played backwards has its ending first: it creeps up from nothing and stops dead where the pick would be. ATTACK makes the creep. CONTOUR DECAY is off, so the note is cut the instant you let go, and the trick is to let go at the loudest point. With one contour the brightness climbs too, as it does on reversed tape.',
    steps: [
      {
        title: 'A string',
        module: 'mode',
        why: 'MODE on UNI with the sawtooth and a trace of DETUNE.',
        set: { 'voice.mode': 'uni', 'osc.detune': 0.4 },
        listen: 'a plain buzz.',
      },
      {
        title: 'Something to climb',
        module: 'filter',
        why: 'CUTOFF low and CNTR AMT up, so the filter will climb with the note.',
        set: { 'filter.cutoff': -1.3, 'filter.emphasis': 2.5, 'filter.contour': 4 },
        listen: 'forwards, for the moment.',
      },
      {
        title: 'Turn the tape round',
        module: 'env',
        why: 'ATTACK at about a quarter of a second, SUSTAIN full, and CONTOUR DECAY off for the dead stop.',
        set: { 'contour.attack': 4.8, 'contour.sustain': 10, 'contour.decayOn': false },
        listen: 'a note that is sucked in and cut off.',
      },
    ],
    context: { 'contour.attack': 'In this sound: the length of a note. Let go as it arrives.' },
    tweaks: [
      {
        id: 'contour.attack',
        try: 'Turn ATTACK up to 6',
        hear: 'Longer gulps, for long notes only: a short one is cut off before it arrives.',
      },
      {
        id: 'contour.decayOn',
        try: 'Switch CONTOUR DECAY on and turn DECAY to 5',
        hear: 'The spell breaks: only a slow note.',
      },
    ],
  },

  // ── Wind, brass and strings ──
  'clay-ocarina': {
    how: 'An ocarina is a closed vessel with a whistle on it, and it makes very nearly one pure tone. The triangle is that. The puff is a little pink noise, which the contour lets through at the front of the note and then shuts down to a trace.',
    steps: [
      {
        title: 'A pure tone',
        module: 'mode',
        why: 'MODE on UNI and WAVEFORM on the triangle.',
        set: { 'voice.mode': 'uni', 'osc.wave': 'tri' },
        listen: 'a round, plain whistle.',
      },
      {
        title: 'Breath',
        module: 'mixer',
        why: 'A little pink noise.',
        set: { 'mix.noise': 2.2, 'noise.colour': 'pink' },
        listen: 'air round the tone.',
      },
      {
        title: 'A puff at the front',
        module: 'filter',
        why: 'CUTOFF over the middle, opened by CNTR AMT as each note starts, falling to a high SUSTAIN.',
        set: {
          'filter.cutoff': 0.6,
          'filter.contour': 2,
          'contour.attack': 1.6,
          'contour.decay': 3.4,
          'contour.sustain': 6.5,
        },
        listen: '“tu”, “tu”.',
      },
    ],
    context: { 'mix.noise': 'In this sound: the breath. Clay leaks a little.' },
    tweaks: [
      { id: 'mix.noise', try: 'Turn NOISE up to 4.5', hear: 'A windier day.' },
      { id: 'osc.scale', try: 'Set SCALE to 16′', hear: 'A very large ocarina.' },
    ],
  },
  'tomita-french-horn': {
    how: 'A horn gets brighter as it gets louder, and this contour cannot do anything else: it moves both. A short swell in, a slow settle, and CUTOFF low enough that the brightness never turns to brass. DETUNE makes it a section and not a player.',
    steps: [
      {
        title: 'A horn section',
        module: 'mode',
        why: 'MODE on UNI with the sawtooth, SCALE at 8′ and a little DETUNE.',
        set: { 'voice.mode': 'uni', 'osc.detune': 0.7 },
        listen: 'several players, all too bright.',
      },
      {
        title: 'A hand in the bell',
        module: 'filter',
        why: 'CUTOFF low and CNTR AMT to lift it part of the way.',
        set: { 'filter.cutoff': -1.6, 'filter.emphasis': 1, 'filter.contour': 3 },
        listen: 'warm and covered.',
      },
      {
        title: 'Swell and settle',
        module: 'env',
        why: 'ATTACK at a tenth of a second or so, and a slow DECAY to a middling SUSTAIN.',
        set: { 'contour.attack': 3.8, 'contour.decay': 5.4, 'contour.sustain': 6 },
        listen: 'a note that blooms, then darkens.',
      },
    ],
    context: { 'filter.cutoff': 'In this sound: the hand in the bell.' },
    tweaks: [
      {
        id: 'filter.contour',
        try: 'Turn CNTR AMT up to 4.5',
        hear: 'The hand comes out: trombones.',
      },
      {
        id: 'contour.attack',
        try: 'Turn ATTACK up to 5',
        hear: 'The horns come from further away.',
      },
    ],
  },
  'flight-strings': {
    how: 'A quiet string section is mostly bow and air. Three detuned sawtooths are the players, pink noise is the rosin, and a slow ATTACK is the bow taking hold. CUTOFF stays low, so nothing is ever quite in front of you.',
    steps: [
      {
        title: 'A few players',
        module: 'mode',
        why: 'MODE on UNI with the sawtooth and DETUNE part way up.',
        set: { 'voice.mode': 'uni', 'osc.detune': 1.1 },
        listen: 'a slow, thick shimmer.',
      },
      {
        title: 'Hush',
        module: 'filter',
        why: 'CUTOFF under the middle, and a little pink noise for the bows.',
        set: {
          'filter.cutoff': -0.5,
          'filter.emphasis': 0.8,
          'mix.noise': 1.2,
          'noise.colour': 'pink',
        },
        listen: 'softer, with some air in it.',
      },
      {
        title: 'Draw the bow',
        module: 'env',
        why: 'A slow ATTACK, a slow release and a small CNTR AMT, so the tone warms as it swells.',
        set: {
          'filter.contour': 1.2,
          'contour.attack': 5.6,
          'contour.decay': 6,
          'contour.sustain': 9,
        },
        listen: 'one note leaning into the next.',
      },
    ],
    context: {
      'contour.decay':
        'In this sound: the release that carries each note into the silence after it.',
    },
    tweaks: [
      { id: 'osc.detune', try: 'Turn DETUNE to 0.3', hear: 'One player, close by.' },
      { id: 'mix.noise', try: 'Turn NOISE to 0', hear: 'Cleaner, and less like people.' },
    ],
  },

  // ── Pads and a drone ──
  'ascent-swell-pad': {
    how: 'Everything here is slow. ATTACK takes about a second and the release takes several, so the notes have no edges, only a middle. OCT on the triangle gives a tone with light above it and depth under it. Play one note, wait, and play another.',
    steps: [
      {
        title: 'A tone with depth',
        module: 'mode',
        why: 'MODE on OCT, WAVEFORM on the triangle and a little DETUNE.',
        set: { 'voice.mode': 'oct', 'osc.wave': 'tri', 'osc.detune': 0.5 },
        listen: 'a soft, slowly turning stack.',
      },
      {
        title: 'No edges',
        module: 'env',
        why: 'ATTACK at a second, DECAY at several, SUSTAIN high.',
        set: { 'contour.attack': 6.8, 'contour.decay': 7.4, 'contour.sustain': 9 },
        listen: 'the note rising, and later leaving.',
      },
      {
        title: 'Far away',
        module: 'filter',
        why: 'CUTOFF near the middle, with a little CNTR AMT so the light comes up with it.',
        set: { 'filter.cutoff': -0.3, 'filter.contour': 1.5 },
        listen: 'a glow that warms and cools.',
      },
    ],
    context: {
      'contour.attack': 'In this sound: about a second. Start each note before you need it.',
    },
    tweaks: [
      { id: 'osc.wave', try: 'Set WAVEFORM to the ramp', hear: 'A little sun on the edge of it.' },
      {
        id: 'contour.attack',
        try: 'Turn ATTACK down to 5',
        hear: 'It stops rising and starts arriving.',
      },
    ],
  },
  'aguirre-choir': {
    how: 'The original was a choir organ that played loops of tape, each one drifting. EMPHASIS puts one narrow peak on the sound, which the ear takes for a mouth saying “ooh”. The slow LFO moves that peak a little and the ear hears breath.',
    steps: [
      {
        title: 'Voices, spread',
        module: 'mode',
        why: 'MODE on UNI with the sawtooth and DETUNE well up.',
        set: { 'voice.mode': 'uni', 'osc.detune': 1.5 },
        listen: 'a thick, blurred buzz.',
      },
      {
        title: 'A mouth',
        module: 'filter',
        why: 'CUTOFF low with EMPHASIS up: one peak, and the ear hears a vowel.',
        set: { 'filter.cutoff': -0.8, 'filter.emphasis': 5 },
        listen: '“ooh”.',
      },
      {
        title: 'A slow breath',
        module: 'env',
        why: 'A slow ATTACK and a long release.',
        set: { 'contour.attack': 5.8, 'contour.decay': 6.6, 'contour.sustain': 9 },
        listen: 'voices coming out of the mist and going back.',
      },
      {
        title: 'They waver',
        module: 'mod',
        why: 'FILTER MODULATION on, with a slow triangle LFO and MOD DEPTH low.',
        set: { 'mod.toFilter': true, 'mod.depth': 2.4, 'lfo.rate': 2.4, 'lfo.shape': 'tri' },
        listen: 'the vowel moving, a little at a time.',
      },
    ],
    context: { 'filter.emphasis': 'In this sound: the mouth. Without it these are strings.' },
    tweaks: [
      { id: 'filter.cutoff', try: 'Move CUTOFF slowly up to 0.6', hear: '“Ooh” opens to “aah”.' },
      { id: 'mod.depth', try: 'Turn MOD DEPTH up to 4', hear: 'The tape is nearly worn through.' },
    ],
  },
  'triangle-swell-pad': {
    blurb:
      'A quiet, rounded pad that fades in over most of a second and takes several seconds to die away.',
    how: 'There is almost nothing here: three triangles a hair apart, and time. The DETUNE is so small that the beating takes seconds to come round, and that slow rise and fall is all the movement there is. No LFO is needed.',
    steps: [
      {
        title: 'Three triangles',
        module: 'mode',
        why: 'MODE on UNI, WAVEFORM on the triangle and the smallest useful DETUNE.',
        set: { 'voice.mode': 'uni', 'osc.wave': 'tri', 'osc.detune': 0.2 },
        listen: 'hold a note for ten seconds. It breathes.',
      },
      {
        title: 'In and out',
        module: 'env',
        why: 'ATTACK over half a second and DECAY at several.',
        set: { 'contour.attack': 6.2, 'contour.decay': 7.6, 'contour.sustain': 9 },
        listen: 'a note that fades in and takes its leave slowly.',
      },
      {
        title: 'A little air',
        module: 'mixer',
        why: 'A trace of pink noise, and CUTOFF under the middle.',
        set: { 'mix.noise': 1, 'noise.colour': 'pink', 'filter.cutoff': -0.6, 'filter.contour': 1 },
        listen: 'the tone sitting in a room.',
      },
    ],
    context: { 'osc.detune': 'In this sound: 0.2, or two hundredths of a semitone each way.' },
    tweaks: [
      { id: 'osc.detune', try: 'Turn DETUNE up to 0.6', hear: 'The breathing quickens.' },
      { id: 'mix.noise', try: 'Turn NOISE to 0', hear: 'The room goes and the tone floats.' },
    ],
  },
  'tanpura-drone': {
    how: 'A tanpura is never finished: four strings are plucked round and round so that each rings over the others. POLY gives three of the notes a VCO each, and the new plucks lift the ones still held. The narrow pulse and a high EMPHASIS give the buzz, which on the real thing comes from a thread under each string.',
    riff: [
      [0, 48, 7.9, 0.8],
      [1, 55, 6.9, 0.8],
      [2, 60, 1.9, 0.8],
      [4, 60, 1.9, 0.8],
      [6, 60, 1.9, 0.8],
    ],
    steps: [
      {
        title: 'A string each',
        module: 'mode',
        why: 'MODE on POLY and WAVEFORM on the narrow pulse, with a little DETUNE.',
        set: { 'voice.mode': 'poly', 'osc.wave': 'narrow', 'osc.detune': 0.4 },
        listen: 'three thin strings: low, fifth and octave.',
      },
      {
        title: 'The thread',
        module: 'filter',
        why: 'CUTOFF near the middle and EMPHASIS high, with CNTR AMT to sweep it on each pluck.',
        set: { 'filter.cutoff': -0.6, 'filter.emphasis': 5.5, 'filter.contour': 3 },
        listen: 'a buzz that opens like a flower.',
      },
      {
        title: 'Round and round',
        module: 'env',
        why: 'DECAY of over a second to a middling SUSTAIN, so the held strings never stop.',
        set: { 'contour.attack': 1.5, 'contour.decay': 6.2, 'contour.sustain': 4 },
        listen: 'hold the low notes and keep plucking the top one.',
      },
    ],
    context: {
      'voice.mode':
        'In this sound: POLY. The strings share one contour, so each pluck wakes them all.',
    },
    tweaks: [
      {
        id: 'filter.emphasis',
        try: 'Turn EMPHASIS up to 7',
        hear: 'The harmonics begin to sing by themselves.',
      },
      { id: 'contour.decay', try: 'Turn DECAY up to 7', hear: 'The plucks melt into one sound.' },
    ],
  },

  // ── Effects ──
  'harbour-foghorn': {
    how: 'SCALE at 16′ and a key at the bottom of the keyboard put a sawtooth so low that you can nearly count it. Two more, pulled away by DETUNE, beat against it, and that slow churn is the size of the thing. ATTACK is the air getting up to pressure.',
    steps: [
      {
        title: 'Very low',
        module: 'mode',
        why: 'MODE on UNI, SCALE at 16′ and DETUNE part way up.',
        set: { 'voice.mode': 'uni', 'osc.scale': '16', 'osc.detune': 1.8 },
        listen: 'a huge, grinding rattle.',
      },
      {
        title: 'Across the water',
        module: 'filter',
        why: 'CUTOFF low with a little EMPHASIS, and some CNTR AMT for the bellow.',
        set: { 'filter.cutoff': -1.8, 'filter.emphasis': 2, 'filter.contour': 1.8 },
        listen: 'the same thing, half a mile off.',
      },
      {
        title: 'Air pressure',
        module: 'env',
        why: 'ATTACK at a third of a second and a DECAY of over a second for the echo off the hills.',
        set: { 'contour.attack': 5.2, 'contour.decay': 6.2, 'contour.sustain': 9 },
        listen: 'it swells, bellows and dies away.',
      },
    ],
    context: {
      'osc.scale': 'In this sound: 16′. At 32′ there is only a rattle left, and no horn.',
    },
    tweaks: [
      { id: 'osc.detune', try: 'Turn DETUNE to 0', hear: 'A smaller boat.' },
      {
        id: 'filter.cutoff',
        try: 'Raise CUTOFF to 0',
        hear: 'It is much closer than you thought.',
      },
    ],
  },
  'inception-braam': {
    how: 'A braam is a brass section, a piano and a building, all hit together. 5TH stacks a power chord on one low key, with an octave below it that goes through the floor. The contour opens the filter fast and lets it sink for two seconds, and the drive on the outboard rack does the damage.',
    steps: [
      {
        title: 'A chord through the floor',
        module: 'mode',
        why: 'MODE on 5TH and DETUNE well up.',
        set: { 'voice.mode': 'fifth', 'osc.detune': 1.6 },
        listen: 'a low, wide, angry chord.',
      },
      {
        title: 'A blast',
        module: 'filter',
        why: 'CUTOFF low and CNTR AMT high.',
        set: { 'filter.cutoff': -1.8, 'filter.emphasis': 2, 'filter.contour': 4.8 },
        listen: 'a bright tear at the front.',
      },
      {
        title: 'And the long fall',
        module: 'env',
        why: 'A short swell in, DECAY at two seconds and a low SUSTAIN.',
        set: { 'contour.attack': 2.8, 'contour.decay': 6.8, 'contour.sustain': 3 },
        listen: '“braaam”.',
      },
    ],
    context: { 'voice.mode': 'In this sound: 5TH. No third, so it threatens without saying what.' },
    tweaks: [
      { id: 'contour.attack', try: 'Turn ATTACK up to 5', hear: 'You hear it coming.' },
      {
        id: 'osc.detune',
        try: 'Turn DETUNE up to 3',
        hear: 'The brass section stops agreeing with itself.',
      },
    ],
  },
  'invaders-march': {
    how: 'The arcade board had one simple circuit and four pitches. A square wave far down, a filter that only lets the thump out, and a very short DECAY are all it takes. The fear is in the tempo: as the aliens thin out, the loop speeds up.',
    steps: [
      {
        title: 'One simple circuit',
        module: 'mode',
        why: 'MODE on UNI, WAVEFORM on the square and SCALE at 16′.',
        set: { 'voice.mode': 'uni', 'osc.wave': 'sq', 'osc.scale': '16' },
        listen: 'a low, buzzing rattle.',
      },
      {
        title: 'Only the thump',
        module: 'filter',
        why: 'CUTOFF low and a little CNTR AMT.',
        set: { 'filter.cutoff': -1.3, 'filter.contour': 2.8 },
        listen: 'a dull knock with a note in it.',
      },
      {
        title: 'One step',
        module: 'env',
        why: 'No SUSTAIN and a short DECAY.',
        set: { 'contour.decay': 3.6, 'contour.sustain': 0 },
        listen: 'dum. dum. dum. dum.',
      },
    ],
    context: {
      'osc.scale': 'In this sound: 16′. The keys you press are an octave above what you hear.',
    },
    tweaks: [
      {
        id: 'seq.tempo',
        try: 'Turn TEMPO up a little at a time',
        hear: 'There are fewer of them, and they are angrier.',
      },
      { id: 'osc.wave', try: 'Set WAVEFORM to the narrow pulse', hear: 'A cheaper cabinet.' },
    ],
  },
};

export const FROM_MODEL_D = carry(CARRIED, MODEL_D);
