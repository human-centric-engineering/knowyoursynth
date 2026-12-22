/**
 * The Vermona PERfourMER MKII's library sounds, as specs for `lesson-writer.ts` (t-433). The spec's six example patches
 * (the four-layer stack, the rotating sequence, sync, static FM, the pulse-width breakup and the playable filter) come
 * first, with this lesson's settings where the guide gives none; the rest show what four linked channels can do: FM in
 * pairs, two four-note polys, LFOs in step with a phase between them, one channel shaking the next one's filter, a GLIDE
 * for each channel, an oscillator at LO as an LFO, and a drum on every channel. After an edit, write the library again
 * and run its check:
 *
 *   npx tsx scripts/app/sounds/write.ts perfourmer-mk2
 *   npm run check:synths -- perfourmer-mk2 --compare
 *
 * See `.context/app/sound-specs.md`.
 */
import type { ControlValue, ControlValues } from '@/lib/app/synths/contract';
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';

/** The same settings on each of the channels given. */
const on = (channels: number[], set: Record<string, ControlValue>): ControlValues =>
  Object.fromEntries(
    channels.flatMap((ch) => Object.entries(set).map(([id, v]) => [`ch${ch}.${id}`, v]))
  );
/** One setting on all four channels, a value for each. */
const each = (id: string, values: [ControlValue, ControlValue, ControlValue, ControlValue]) =>
  Object.fromEntries(values.map((v, i) => [`ch${i + 1}.${id}`, v]));
const ALL = [1, 2, 3, 4];

export const SOUNDS: SoundSpec[] = [
  {
    id: 'pf2-four-layer-stack',
    name: 'Four-Layer Stack',
    ref: 'Four different channels on one key, the way the guide suggests: a dark saw for weight, a pulse for colour and a synced pair for the attack',
    artist: 'Synth bass',
    tags: ['bass', 'layered', 'sync'],
    level: 2,
    blurb: 'A huge, wide bass with a hard edge at the front of every note.',
    how: 'In M1 all four channels play each note, and here each has a job. Channel 1 is a low, dark sawtooth. Channel 2 is a square whose width drifts, pushed to one side. Channels 3 and 4 are an oscillator and one synced to it; channel 3 is turned down, and channel 4’s envelope sweeps the synced pitch and dies away quickly, so all it adds is a bark at the start.',
    bpm: 104,
    riff: [
      [0, 48, 0.7],
      [0.75, 48, 0.2],
      [1.5, 51, 0.45],
      [2, 53, 0.7],
      [2.75, 53, 0.2],
      [3.25, 46, 0.7],
    ],
    steps: [
      {
        title: 'Channel 1: the weight',
        module: 'filter',
        why: 'Its sawtooth an octave down, with CUTOFF low and EG INT opening the filter a little on each note.',
        set: {
          'ch1.octave': '16',
          'ch1.cutoff': 3.8,
          'ch1.vcf_eg_int': 1.3,
          'ch1.decay': 6,
          'ch1.sustain': 5,
          'ch1.pan': -1.5,
        },
        listen: 'a solid, plain bass, a little to the left.',
      },
      {
        title: 'Channel 2: a moving pulse',
        module: 'osc',
        why: 'A square at the same pitch, with its LFO moving the width slowly (LFO INT right of centre, towards PWM), and some RESONANCE.',
        set: {
          'ch2.volume': 6,
          'ch2.wave': 'square',
          'ch2.octave': '16',
          'ch2.vco_lfo_int': 2,
          'ch2.lfo_speed': 3.2,
          'ch2.cutoff': 5,
          'ch2.resonance': 5,
          'ch2.pan': 2,
        },
        listen: 'a hollow, nasal voice on the right that never quite sits still.',
      },
      {
        title: 'Channels 3 and 4: the bark',
        module: 'osc',
        why: 'SYNC 4 on VCO locks channel 4 to channel 3, which stays silent. Channel 4 sits two octaves above it, and its envelope sweeps the pitch.',
        set: {
          'ch3.octave': '16',
          'ch4.sync': 'vco',
          'ch4.wave': 'square',
          'ch4.octave': '4',
          'ch4.vco_eg_int': 3,
          'ch4.volume': 5.5,
        },
        listen: 'a tearing edge on top of everything.',
      },
      {
        title: 'Keep the bark short',
        module: 'env',
        why: 'Channel 4 alone gets a short DECAY and no SUSTAIN, so it leaves the held note to the first two.',
        set: { 'ch4.decay': 4.8, 'ch4.sustain': 0 },
        listen: 'a hard front on each note, then the two low voices.',
      },
    ],
    context: {
      'ch3.volume':
        'In this sound: channel 3 is only the clock that channel 4 locks to, so it stays at 0. Turn it up and it joins the bass.',
    },
    tweaks: [
      {
        id: 'global.playmode',
        try: 'Set PLAYMODE to M2',
        hear: 'The layers come apart: each note is played by the next channel round.',
      },
      {
        id: 'ch4.vco_eg_int',
        try: 'Turn channel 4’s EG INT further right',
        hear: 'The bark climbs higher and turns into a zap.',
      },
    ],
  },
  {
    id: 'pf2-round-robin',
    name: 'Round Robin',
    ref: 'One sequence dealt out to four differently set channels in turn, the guide’s use for M2',
    artist: 'Berlin school',
    tags: ['seq', 'arp', 'stereo'],
    level: 1,
    blurb:
      'A single line of notes that hops across the speakers, changing its voice at every step.',
    how: 'In M2 each new note goes to the next channel round. The four are given different waves, filters and places in the stereo field, so a plain run of notes sounds like four players passing it along. The tune has twelve notes, three times round the four channels.',
    bpm: 112,
    riff: [
      [0, 57, 0.3],
      [0.5, 60, 0.3],
      [1, 64, 0.3],
      [1.5, 69, 0.3],
      [2, 57, 0.3],
      [2.5, 62, 0.3],
      [3, 65, 0.3],
      [3.5, 69, 0.3],
      [4, 55, 0.3],
      [4.5, 59, 0.3],
      [5, 62, 0.3],
      [5.5, 67, 0.3],
    ],
    steps: [
      {
        title: 'Take turns',
        module: 'mode',
        why: 'PLAYMODE at M2, and every channel turned up.',
        set: { 'global.playmode': 'M2', ...each('volume', [7, 7, 7, 7]) },
        listen: 'the same line as before: the four still sound alike.',
      },
      {
        title: 'Spread them out',
        module: 'out',
        why: 'PAN from fully left to fully right.',
        set: each('pan', [-5, -2, 2, 5]),
        listen: 'every note coming from a new place.',
      },
      {
        title: 'Four different voices',
        module: 'osc',
        why: 'Channel 1 keeps its sawtooth, channel 2 gets a square, channel 3 a triangle and channel 4 a sawtooth an octave up.',
        set: { 'ch2.wave': 'square', 'ch3.wave': 'triangle', 'ch4.octave': '4' },
      },
      {
        title: 'Plucked notes',
        module: 'env',
        why: 'A short DECAY and no SUSTAIN on all four, with a RELEASE that lets each ring into the next.',
        set: {
          ...each('decay', [6, 5.6, 6.6, 5.4]),
          ...each('sustain', [0, 0, 0, 0]),
          ...each('release', [6, 5.6, 6.6, 5.4]),
        },
      },
      {
        title: 'Filters that snap shut',
        module: 'filter',
        why: 'CUTOFF down and EG INT up, by a different amount on each. The triangle is dull enough to leave open.',
        set: {
          'ch1.cutoff': 4.2,
          'ch1.vcf_eg_int': 2,
          'ch2.cutoff': 4.8,
          'ch2.vcf_eg_int': 1.5,
          'ch4.cutoff': 5,
          'ch4.vcf_eg_int': 1.6,
          'ch4.resonance': 5.5,
        },
        listen: 'four players with one tune between them.',
      },
    ],
    context: {
      'global.playmode':
        'In this sound: M2 is the whole trick. Switch it to M1 while it plays and the four pile up on every note.',
    },
    tweaks: [
      {
        id: 'ch3.octave',
        try: 'Set channel 3’s OCTAVE to 16′',
        hear: 'Every fourth note drops to a bass note, and the line gains a rhythm.',
      },
      {
        id: 'ch2.volume',
        try: 'Turn channel 2’s VOLUME to 0',
        hear: 'A rest in every fourth place.',
      },
    ],
  },
  {
    id: 'pf2-sync-lead',
    name: 'Sync Scream',
    ref: 'A square synced to an oscillator two octaves below it and swept by its envelope, as the guide lays it out',
    artist: 'Synth lead',
    tags: ['lead', 'sync', 'bright'],
    level: 2,
    blurb: 'A tearing, vocal lead whose tone sweeps down through each note.',
    how: 'With SYNC on VCO, channel 2’s oscillator has to start again every time channel 1’s does. So it always sounds at channel 1’s pitch, and moving its own pitch changes the tone instead: more cycles are crammed in, and different overtones stand out. Channel 1 is turned down and only gives the time.',
    bpm: 118,
    riff: [
      [0, 57, 0.9],
      [1, 60, 0.4],
      [1.5, 62, 0.4],
      [2, 64, 1.4],
      [3.5, 62, 0.4],
      [4, 60, 0.9],
      [5, 55, 0.9],
      [6, 57, 1.8],
    ],
    steps: [
      {
        title: 'Listen to channel 2',
        module: 'mixer',
        why: 'Channel 1’s VOLUME down and channel 2’s up. Channel 1 is set to 16′ and channel 2 to a square at 4′, two octaves above.',
        set: {
          'ch1.volume': 0,
          'ch2.volume': 7,
          'ch1.octave': '16',
          'ch2.octave': '4',
          'ch2.wave': 'square',
        },
        listen: 'a high, hollow square.',
      },
      {
        title: 'Lock it to channel 1',
        module: 'osc',
        why: 'SYNC on VCO.',
        set: { 'ch2.sync': 'vco' },
        listen: 'the pitch dropping two octaves while the tone stays bright.',
      },
      {
        title: 'Sweep the tone',
        module: 'env',
        why: 'Channel 2’s EG INT to pitch well up, and an envelope that falls slowly to a middling level.',
        set: { 'ch2.vco_eg_int': 4, 'ch2.decay': 7, 'ch2.sustain': 4, 'ch2.release': 5 },
        listen: 'each note tearing downwards without changing its pitch.',
      },
      {
        title: 'Slide and shade',
        module: 'glide',
        why: 'The same GLIDE on both channels, so they move together, and CUTOFF a little down to take off the fizz.',
        set: { 'ch1.glide': 3.5, 'ch2.glide': 3.5, 'ch2.cutoff': 8 },
      },
    ],
    context: {
      'ch1.octave':
        'In this sound: channel 1 sets the note you hear, though you never hear channel 1.',
      'ch2.tune':
        'In this sound: TUNE on channel 2 changes the tone and leaves the note where it is.',
    },
    tweaks: [
      {
        id: 'ch2.sync',
        try: 'Set SYNC back to OFF',
        hear: 'The sweep becomes a plain falling pitch: this is what sync was turning into tone.',
      },
      {
        id: 'ch2.vco_eg_int',
        try: 'Turn EG INT left of centre',
        hear: 'The tone climbs through each note instead of falling.',
      },
    ],
  },
  {
    id: 'pf2-static-fm',
    name: 'Static FM',
    ref: 'One sine modulating the pitch of another with its amplifier held open, the guide’s recipe for a steady FM tone',
    artist: 'Industrial',
    tags: ['keys', 'fm', 'metallic'],
    level: 2,
    blurb: 'A clangy, glassy tone made of nothing but two sine waves.',
    how: 'Channel 1’s sine shifts channel 2’s frequency back and forth at the speed of a note, far too fast to hear as vibrato, and new overtones appear around channel 2’s pitch. TUNE puts channel 1 between the harmonics, so the overtones do not line up and the result is metallic. Channel 1’s MODE is ON, so the amount never changes: static FM.',
    bpm: 92,
    riff: [
      [0, 60, 0.4],
      [0.5, 67, 0.4],
      [1.5, 63, 0.4],
      [2, 60, 0.4],
      [2.5, 70, 0.4],
      [3.5, 67, 0.4],
    ],
    steps: [
      {
        title: 'One pure sine',
        module: 'mixer',
        why: 'Channel 1’s VOLUME down, channel 2’s up, and channel 2 on the sine.',
        set: { 'ch1.volume': 0, 'ch2.volume': 7.5, 'ch2.wave': 'sine' },
        listen: 'a soft, plain tone.',
      },
      {
        title: 'Set up the modulator',
        module: 'amp',
        why: 'Channel 1 on a sine too, five semitones up, with MODE on ON so it never stops.',
        set: { 'ch1.wave': 'sine', 'ch1.vca_mode': 'on', 'ch1.tune': 3.6 },
        listen: 'no change yet: nothing sends it anywhere.',
      },
      {
        title: 'Turn the FM up',
        module: 'osc',
        why: 'FM left of centre, towards VCO.',
        set: { 'ch2.fm': -3 },
        listen: 'the sine breaking up into a clang.',
      },
      {
        title: 'Strike it',
        module: 'env',
        why: 'Channel 2’s envelope falls to nothing and rings on a little.',
        set: { 'ch2.decay': 6.9, 'ch2.sustain': 0, 'ch2.release': 6.2 },
      },
    ],
    context: {
      'ch1.volume':
        'In this sound: channel 1 works at full strength with its VOLUME at 0, because FM is taken before that knob.',
    },
    tweaks: [
      {
        id: 'ch1.tune',
        try: 'Turn channel 1’s TUNE back to the centre',
        hear: 'The overtones line up, and the clang becomes a clear, reedy note.',
      },
      {
        id: 'ch1.cutoff',
        try: 'Change channel 1 to a sawtooth, then turn its CUTOFF down',
        hear: 'A harsh roar that softens again as the filter takes the modulator’s overtones away.',
      },
    ],
  },
  {
    id: 'pf2-pulse-breakup',
    name: 'Pulse Breakup',
    ref: 'A square whose width is thrown about by sample and hold until it drops out, the trick the guide describes for LFO INT',
    artist: 'Glitch',
    tags: ['fx', 'pwm', 'random'],
    level: 2,
    blurb: 'A held note that stutters and cuts out at random, differently in each ear.',
    how: 'LFO INT right of centre moves the square’s width. Past 3 o’clock the LFO can push the width all the way to nothing, and a square with no width is silent. S/H gives a new random width many times a second, so each step has its own tone, and some of them are gaps. Two channels do it at different speeds, one on each side.',
    bpm: 100,
    riff: [
      [0, 45, 3.6],
      [4, 48, 1.7],
      [6, 43, 1.7],
    ],
    steps: [
      {
        title: 'Two squares, left and right',
        module: 'osc',
        why: 'Channels 1 and 2 on squares, panned apart, channel 2 a touch sharp.',
        set: {
          ...on([1, 2], { wave: 'square' }),
          'ch2.volume': 7,
          'ch1.pan': -4,
          'ch2.pan': 4,
          'ch2.tune': 0.08,
        },
        listen: 'a wide, hollow note.',
      },
      {
        title: 'Random steps',
        module: 'lfo',
        why: 'Both LFOs on S/H, quick and at different speeds. Nothing moves until the next step sends them somewhere.',
        set: { ...on([1, 2], { lfo_wave: 'sh' }), 'ch1.lfo_speed': 6.2, 'ch2.lfo_speed': 6 },
      },
      {
        title: 'Break them up',
        module: 'osc',
        why: 'LFO INT nearly fully right, well past the point where the square starts to drop out.',
        set: { 'ch1.vco_lfo_int': 4.6, 'ch2.vco_lfo_int': 4.6 },
        listen: 'tones and holes chasing each other from side to side.',
      },
      {
        title: 'Take the edge off',
        module: 'filter',
        why: 'CUTOFF down and a little RESONANCE.',
        set: on([1, 2], { cutoff: 6.4, resonance: 3 }),
      },
    ],
    context: {
      'ch1.vco_lfo_int':
        'In this sound: how far right this is decides how many gaps there are. Below 3 o’clock there are none.',
    },
    tweaks: [
      {
        id: 'ch1.lfo_speed',
        try: 'Turn channel 1’s SPEED up a lot',
        hear: 'Its stutter blurs into a rough, crackling noise.',
      },
      {
        id: 'ch1.lfo_wave',
        try: 'Set channel 1’s LFO to the sine',
        hear: 'The gaps become regular: a pulse that opens and shuts.',
      },
    ],
  },
  {
    id: 'pf2-filter-whistle',
    name: 'Played Filter',
    ref: 'A filter whistling by itself and played from the keys, with the oscillator switched off',
    artist: 'Synth lead',
    tags: ['lead', 'filter', 'selfosc'],
    level: 1,
    blurb: 'A round, pure whistle, with no oscillator in it at all.',
    how: 'Past about 3 o’clock RESONANCE makes the filter sing a sine of its own at the cutoff. WAVE at EXT takes the oscillator away, and TRACK at 100 moves the cutoff with the keys, so the whistle plays in tune. The LFO gives it vibrato through the filter, because here the cutoff is the note.',
    bpm: 84,
    riff: [
      [0, 64, 1.4],
      [1.5, 67, 0.45],
      [2, 71, 1.9],
      [4, 69, 1.4],
      [5.5, 67, 0.45],
      [6, 64, 1.9],
    ],
    steps: [
      {
        title: 'Make the filter whistle',
        module: 'filter',
        why: 'RESONANCE past 3 o’clock, and CUTOFF down to where the whistle is a singable note.',
        set: { 'ch1.resonance': 9, 'ch1.cutoff': 4.73 },
        listen: 'a pure tone over the sawtooth, the same on every key.',
      },
      {
        title: 'Take the oscillator away',
        module: 'osc',
        why: 'WAVE at EXT, with nothing plugged into EXT IN.',
        set: { 'ch1.wave': 'off' },
        listen: 'the whistle alone.',
      },
      {
        title: 'Play it',
        module: 'filter',
        why: 'TRACK at 100 moves the cutoff an octave for every octave on the keys.',
        set: { 'ch1.track': '100' },
        listen: 'the whistle following the tune.',
      },
      {
        title: 'Make it sing',
        module: 'env',
        why: 'A gentle ATTACK and RELEASE, a short GLIDE, and a little of the LFO on the cutoff for vibrato. The whistle is quieter than an oscillator, so VOLUME goes up.',
        set: {
          'ch1.attack': 4,
          'ch1.release': 5.8,
          'ch1.glide': 3.5,
          'ch1.vcf_lfo_int': 1.2,
          'ch1.volume': 10,
        },
      },
    ],
    context: {
      'ch1.cutoff': 'In this sound: CUTOFF is the tuning knob, and TUNE does nothing.',
    },
    tweaks: [
      {
        id: 'ch1.wave',
        try: 'Set WAVE to the noise',
        hear: 'Breath around the whistle, like a wooden flute.',
      },
      {
        id: 'ch1.vcf_eg_int',
        try: 'Move EG INT a little either side of centre',
        hear: 'A swoop into every note: the envelope is bending the pitch.',
      },
    ],
  },
  {
    id: 'pf2-fm-bell-pairs',
    name: 'Two-Note Bells',
    ref: 'Two FM voices, each made of a pair of channels, playing two notes at once in D2',
    artist: 'Ambient',
    tags: ['keys', 'fm', 'bell'],
    level: 3,
    blurb: 'Soft, glassy bells in two parts, one on each side.',
    how: 'D2 ties channels 1 and 2 together as one voice and 3 and 4 as another, so there are two whole FM voices to play. In each the odd channel modulates the even one and is not heard itself. The modulator has its own, shorter envelope, so every note starts bright and clangy and softens as it rings: the FM is dynamic.',
    bpm: 76,
    riff: [
      [0, 60, 1.8],
      [0, 67, 1.8],
      [2, 63, 0.9],
      [2, 70, 0.9],
      [3, 65, 0.9],
      [3, 72, 0.9],
      [4, 58, 1.8],
      [4, 65, 1.8],
      [6, 62, 1.8],
      [6, 70, 1.8],
    ],
    steps: [
      {
        title: 'Two pairs',
        module: 'mode',
        why: 'PLAYMODE at D2. Channels 2 and 4 are the ones heard, panned apart; 1 and 3 are turned down.',
        set: {
          'global.playmode': 'D2',
          ...each('volume', [0, 7.5, 0, 7.5]),
          'ch2.pan': -2.5,
          'ch4.pan': 2.5,
        },
        listen: 'two notes at once, both sawtooths.',
      },
      {
        title: 'Four sines',
        module: 'osc',
        why: 'Sines everywhere, with the modulators at 4′ and tuned up, so the overtones they make fall between the harmonics.',
        set: { ...on(ALL, { wave: 'sine' }), ...on([1, 3], { octave: '4', tune: 3.6 }) },
      },
      {
        title: 'Ring',
        module: 'env',
        why: 'All four fall slowly to nothing, the modulators faster than the notes they shape.',
        set: {
          ...each('decay', [6.6, 8, 6.6, 8]),
          ...each('sustain', [0, 0, 0, 0]),
          ...each('release', [6.6, 7.6, 6.6, 7.6]),
        },
        listen: 'two soft, plain chimes.',
      },
      {
        title: 'Strike them',
        module: 'osc',
        why: 'FM 2 and FM 4 left of centre, towards VCO, by the same amount.',
        set: { 'ch2.fm': -3.2, 'ch4.fm': -3.2 },
        listen: 'a glassy strike that melts into a sine.',
      },
    ],
    context: {
      'ch3.fm':
        'In this sound: FM 3 stays at the centre. It would let the first voice modulate the second one’s modulator.',
    },
    tweaks: [
      {
        id: 'ch1.decay',
        try: 'Turn channel 1’s DECAY up',
        hear: 'One of the two bells stays metallic for longer, like a heavier piece of glass.',
      },
      {
        id: 'global.playmode',
        try: 'Set PLAYMODE to D1',
        hear: 'One note at a time again, each pair in turn.',
      },
    ],
  },
  {
    id: 'pf2-poly-brass',
    name: 'Four-Voice Brass',
    ref: 'All four channels set alike and played as a four-note polyphonic synth, one note to a channel',
    artist: 'Synth-pop',
    tags: ['brass', 'poly', 'chords'],
    level: 1,
    blurb: 'Broad, warm brass chords, slightly uneven the way four separate synths would be.',
    how: 'P1 gives each key a channel of its own, so four alike make a small polyphonic synth. There is no knob that sets all four, so every move is made four times, and small differences are part of the sound: here each channel is a hair out of tune with the rest and sits in its own place. The slow opening of the filter is what makes it brass.',
    bpm: 96,
    riff: [
      [0, 53, 1.4],
      [0, 57, 1.4],
      [0, 60, 1.4],
      [0, 65, 1.4],
      [1.5, 55, 0.4],
      [1.5, 58, 0.4],
      [1.5, 62, 0.4],
      [1.5, 67, 0.4],
      [2, 53, 1.8],
      [2, 57, 1.8],
      [2, 60, 1.8],
      [2, 69, 1.8],
      [4, 50, 1.8],
      [4, 53, 1.8],
      [4, 58, 1.8],
      [4, 65, 1.8],
      [6, 48, 1.8],
      [6, 55, 1.8],
      [6, 58, 1.8],
      [6, 64, 1.8],
    ],
    steps: [
      {
        title: 'One note to a channel',
        module: 'mode',
        why: 'PLAYMODE at P1, and all four turned up to the same level.',
        set: { 'global.playmode': 'P1', ...each('volume', [6.6, 6.6, 6.6, 6.6]) },
        listen: 'whole chords, very bright.',
      },
      {
        title: 'Filters down, envelopes on them',
        module: 'filter',
        why: 'CUTOFF low and EG INT up on every channel, so each note opens its own filter. TRACK at 50 keeps the high notes from sounding dull.',
        set: on(ALL, { cutoff: 4.6, vcf_eg_int: 1.7, track: '50' }),
      },
      {
        title: 'Blow into the notes',
        module: 'env',
        why: 'A short ATTACK and a DECAY to a high SUSTAIN. The filter opens a moment after the note starts.',
        set: on(ALL, { attack: 4.2, decay: 7, sustain: 6.5, release: 5.4 }),
        listen: 'the soft push at the front of a brass section.',
      },
      {
        title: 'Four separate players',
        module: 'osc',
        why: 'TUNE a hair away from centre and PAN a little apart on each.',
        set: { ...each('tune', [-0.05, 0.04, -0.02, 0.06]), ...each('pan', [-2.5, 1, -1, 2.5]) },
        listen: 'chords that are wider and less perfect.',
      },
    ],
    context: {
      'global.playmode':
        'In this sound: hold four notes, play a fifth and let it go. P1 brings back the note it took; P2 would not.',
    },
    tweaks: [
      {
        id: 'ch4.octave',
        try: 'Set channel 4’s OCTAVE to 4′',
        hear: 'One note of each chord jumps up an octave.',
      },
      {
        id: 'ch1.attack',
        try: 'Turn channel 1’s ATTACK up',
        hear: 'One player keeps coming in late.',
      },
    ],
  },
  {
    id: 'pf2-pulse-strings',
    name: 'Pulse Strings',
    ref: 'Four squares with their widths moved by four LFOs at different speeds, as an ensemble',
    artist: 'Dream pop',
    tags: ['strings', 'poly', 'pwm'],
    level: 2,
    blurb: 'A silvery string chord that shimmers without any effects.',
    how: 'Moving a square’s width slowly sounds like two oscillators drifting against each other. Here four channels each play one note of the chord, and each has its own LFO at its own speed, so no two notes shimmer together. That is what an ensemble effect imitates with delays.',
    bpm: 72,
    riff: [
      [0, 57, 3.8],
      [0, 64, 3.8],
      [0, 69, 3.8],
      [0, 72, 3.8],
      [4, 53, 3.8],
      [4, 65, 3.8],
      [4, 69, 3.8],
      [4, 76, 3.8],
    ],
    steps: [
      {
        title: 'Four squares, four notes',
        module: 'mode',
        why: 'PLAYMODE at P2, every VOLUME up and every WAVE on the square.',
        set: {
          'global.playmode': 'P2',
          ...each('volume', [6.4, 6.4, 6.4, 6.4]),
          ...on(ALL, { wave: 'square' }),
        },
        listen: 'a plain, hollow organ chord.',
      },
      {
        title: 'Move the widths',
        module: 'osc',
        why: 'LFO INT right of centre on all four, short of where the square would drop out.',
        set: on(ALL, { vco_lfo_int: 2.4 }),
      },
      {
        title: 'Each at its own speed',
        module: 'lfo',
        why: 'Four SPEEDs from about one cycle in three seconds to one a second.',
        set: each('lfo_speed', [2.3, 2.8, 3.2, 3.6]),
        listen: 'the chord shimmering, each note on its own.',
      },
      {
        title: 'Bow it',
        module: 'env',
        why: 'A slow ATTACK and a long RELEASE.',
        set: on(ALL, { attack: 6.6, release: 7.6 }),
      },
      {
        title: 'Soften and spread',
        module: 'filter',
        why: 'CUTOFF part way down, and PAN apart.',
        set: { ...on(ALL, { cutoff: 7 }), ...each('pan', [-3.5, -1.2, 1.2, 3.5]) },
      },
    ],
    context: {
      'ch1.vco_lfo_int':
        'In this sound: each channel’s LFO INT sets how deep its own note shimmers.',
    },
    tweaks: [
      {
        id: 'ch1.vco_lfo_int',
        try: 'Turn channel 1’s LFO INT left of centre, just off it',
        hear: 'That note’s shimmer turns into vibrato.',
      },
      {
        id: 'ch1.cutoff',
        try: 'Turn channel 1’s CUTOFF down',
        hear: 'One note sinks into the background and the chord changes its colour.',
      },
    ],
  },
  {
    id: 'pf2-phase-circle',
    name: 'Round the Room',
    ref: 'Four LFOs in step a quarter of a cycle apart, opening four panned filters one after another',
    artist: 'Drone music',
    tags: ['drone', 'stereo', 'sync'],
    level: 3,
    blurb: 'A held chord on one key that turns slowly around you.',
    how: 'With SYNC on LFO, a channel’s LFO runs in step with the one above it, and its SPEED knob sets how far behind. Half way is a quarter of a cycle, so down the chain the four are at 0, 90, 180 and 270 degrees. Each opens its own channel’s filter, and the channels are panned from left to right, so the brightness goes round. Channel 1’s SPEED sets the pace for all of them.',
    bpm: 60,
    riff: [[0, 45, 15.5]],
    steps: [
      {
        title: 'A chord on one key',
        module: 'osc',
        why: 'All four turned up: the root, the root an octave up, a fifth above that and two octaves up, by OCTAVE and TUNE.',
        set: {
          ...each('volume', [6.8, 6.2, 5.8, 5.4]),
          'ch1.octave': '16',
          'ch3.tune': 5,
          'ch4.octave': '4',
        },
        listen: 'an open, organ-like chord.',
      },
      {
        title: 'Place them',
        module: 'out',
        why: 'PAN from left to right.',
        set: each('pan', [-4.5, -1.6, 1.6, 4.5]),
      },
      {
        title: 'Close the filters and move them',
        module: 'filter',
        why: 'CUTOFF down with some RESONANCE, and LFO INT up, so each LFO opens and closes its own channel.',
        set: on(ALL, { cutoff: 5, resonance: 4.5, vcf_lfo_int: 7 }),
        listen: 'the whole chord wobbling at once.',
      },
      {
        title: 'Put the LFOs in step, a quarter apart',
        module: 'lfo',
        why: 'SYNC on LFO for channels 2 to 4 and their SPEED, now the phase, half way. Channel 1’s SPEED is slow.',
        set: {
          'ch1.lfo_speed': 2.2,
          ...on([2, 3, 4], { sync: 'lfo', lfo_speed: 5 }),
        },
        listen: 'the bright spot passing from one voice to the next.',
      },
      {
        title: 'Slow edges',
        module: 'env',
        why: 'A long ATTACK and RELEASE on every channel.',
        set: on(ALL, { attack: 7, release: 8 }),
      },
    ],
    context: {
      'ch1.lfo_speed':
        'In this sound: this one knob sets the speed of all four LFOs. The other three SPEED knobs only set their distance behind.',
    },
    tweaks: [
      {
        id: 'ch3.lfo_speed',
        try: 'Turn channel 3’s SPEED to fully left',
        hear: 'Channels 2 and 3 move as one, and the circle limps.',
      },
      {
        id: 'ch1.lfo_wave',
        try: 'Set channel 1’s LFO to S/H',
        hear: 'Channel 1 jumps about at random while the others still turn.',
      },
    ],
  },
  {
    id: 'pf2-filter-growl',
    name: 'Growl Bass',
    ref: 'One channel shaking the next one’s filter at the speed of the note itself',
    artist: 'Techno',
    tags: ['bass', 'fm', 'dirty'],
    level: 2,
    blurb: 'A rough, throaty bass that snarls at the start and calms down.',
    how: 'FM right of centre sends channel 1 to channel 2’s cutoff. At the speed of a bass note the filter opens and shuts many times a second, which roughens the tone the way a growl does. Channel 1 has a short envelope, so the growl is strongest at the front of the note.',
    bpm: 126,
    riff: [
      [0, 45, 0.4],
      [0.75, 45, 0.2],
      [1.5, 57, 0.2],
      [1.75, 45, 0.2],
      [2.5, 48, 0.4],
      [3.25, 43, 0.2],
      [3.5, 45, 0.2],
    ],
    steps: [
      {
        title: 'Move to channel 2',
        module: 'mixer',
        why: 'Channel 1’s VOLUME down and channel 2’s up, both an octave down.',
        set: { 'ch1.volume': 0, 'ch2.volume': 10, ...on([1, 2], { octave: '16' }) },
      },
      {
        title: 'Darken it',
        module: 'filter',
        why: 'Channel 2’s CUTOFF down with some RESONANCE.',
        set: { 'ch2.cutoff': 4.2, 'ch2.resonance': 5.5 },
        listen: 'a smooth, round bass.',
      },
      {
        title: 'Shake the filter',
        module: 'filter',
        why: 'FM right of centre, towards VCF, with channel 1 on the square and tuned up a fifth so the two do not line up.',
        set: { 'ch2.fm': 3.6, 'ch1.wave': 'square', 'ch1.tune': 5 },
        listen: 'a throaty rasp that never lets up.',
      },
      {
        title: 'Let it calm down',
        module: 'env',
        why: 'Channel 1’s envelope falls to nothing, taking the rasp with it. Channel 2’s falls more slowly.',
        set: { 'ch1.decay': 5.2, 'ch1.sustain': 0, 'ch2.decay': 6.6, 'ch2.sustain': 5 },
        listen: 'a snarl at the front, then the round bass.',
      },
    ],
    context: {
      'ch1.decay': 'In this sound: channel 1’s DECAY is how long the growl lasts, not the note.',
    },
    tweaks: [
      {
        id: 'ch1.tune',
        try: 'Turn channel 1’s TUNE slowly',
        hear: 'The growl changes its vowel, and beats near the centre.',
      },
      {
        id: 'ch2.fm',
        try: 'Take FM through the centre to the left',
        hear: 'The rasp goes, then a clanging pitch FM comes in instead.',
      },
    ],
  },
  {
    id: 'pf2-late-arrivals',
    name: 'Late Arrivals',
    ref: 'Four sawtooths in unison that slide to each new note at four different speeds',
    artist: 'Film scores',
    tags: ['lead', 'unison', 'glide'],
    level: 1,
    blurb: 'A big lead that smears apart at every leap and closes up again.',
    how: 'Each channel has its own GLIDE. In M1 all four set off for the new note together, but channel 1 is there at once and the others arrive one after another, so every leap opens into a moving cluster and settles on a unison. Small differences in TUNE keep even the settled notes thick.',
    bpm: 66,
    riff: [
      [0, 48, 1.9],
      [2, 60, 1.9],
      [4, 55, 1.9],
      [6, 67, 1.9],
    ],
    steps: [
      {
        title: 'Four in unison',
        module: 'mixer',
        why: 'Every VOLUME up, with TUNE a hair apart.',
        set: { ...each('volume', [6, 6, 6, 6]), ...each('tune', [0, 0.06, -0.06, 0.1]) },
        listen: 'one wide, slowly beating sawtooth.',
      },
      {
        title: 'Four different glides',
        module: 'glide',
        why: 'GLIDE at 0 on channel 1 and further up on each one after it.',
        set: each('glide', [0, 5.5, 7.2, 8.6]),
        listen: 'the leaps smearing out and closing up.',
      },
      {
        title: 'Spread them',
        module: 'out',
        why: 'PAN apart, the slowest at the edges.',
        set: each('pan', [0, -2, 3.5, -4.5]),
      },
      {
        title: 'Round them off',
        module: 'filter',
        why: 'CUTOFF part way down on all four, TRACK at 50 and a longer RELEASE.',
        set: on(ALL, { cutoff: 6.4, track: '50', release: 6.5 }),
      },
    ],
    context: {
      'ch4.glide':
        'In this sound: channel 4 is the last to arrive, so its GLIDE sets how long the smear lasts.',
    },
    tweaks: [
      {
        id: 'ch3.octave',
        try: 'Set channel 3’s OCTAVE to 16′',
        hear: 'A low voice sweeping underneath.',
      },
      {
        id: 'global.playmode',
        try: 'Set PLAYMODE to M2',
        hear: 'One channel at a time, each sliding from the last note it played itself.',
      },
    ],
  },
  {
    id: 'pf2-lo-wobble',
    name: 'Borrowed Wobble',
    ref: 'An oscillator slowed down to LO and used through FM as an extra LFO for the next channel’s filter',
    artist: 'Dubstep',
    tags: ['bass', 'wobble', 'pwm'],
    level: 3,
    blurb: 'A thick bass that wobbles steadily while its tone drifts on its own.',
    how: 'OCTAVE at LO lets go of the keys and slows channel 1’s oscillator to a few cycles a second. Sent through FM to channel 2’s cutoff it is an LFO, and because its MODE is ON it never stops. Channel 2’s own LFO is then free for something else, and moves the pulse width.',
    bpm: 140,
    riff: [
      [0, 45, 1.9],
      [2, 45, 0.9],
      [3, 48, 0.9],
      [4, 43, 1.9],
      [6, 40, 1.9],
    ],
    steps: [
      {
        title: 'A low square',
        module: 'osc',
        why: 'Channel 1’s VOLUME down, and channel 2 up on a square at 16′.',
        set: {
          'ch1.volume': 0,
          'ch2.volume': 8,
          'ch2.wave': 'square',
          'ch2.octave': '16',
        },
        listen: 'a heavy, hollow bass.',
      },
      {
        title: 'Turn channel 1 into an LFO',
        module: 'osc',
        why: 'Its OCTAVE at LO, WAVE on the sine and MODE on ON. TUNE sets how fast it goes.',
        set: {
          'ch1.octave': 'lo',
          'ch1.wave': 'sine',
          'ch1.vca_mode': 'on',
          'ch1.tune': 1.53,
        },
      },
      {
        title: 'Wobble the filter',
        module: 'filter',
        why: 'Channel 2’s CUTOFF down with some RESONANCE, and FM right of centre, towards VCF.',
        set: { 'ch2.cutoff': 4.6, 'ch2.resonance': 5, 'ch2.fm': 3.8 },
        listen: 'the bass opening and closing twice a beat.',
      },
      {
        title: 'Use the spare LFO',
        module: 'lfo',
        why: 'Channel 2’s own LFO, much slower, moves the square’s width.',
        set: { 'ch2.vco_lfo_int': 2.2, 'ch2.lfo_speed': 2.6 },
        listen: 'the tone thickening and thinning under the wobble.',
      },
    ],
    context: {
      'ch1.tune':
        'In this sound: TUNE on channel 1 is the wobble’s speed, set here to about two to the beat.',
    },
    tweaks: [
      {
        id: 'ch1.tune',
        try: 'Turn channel 1’s TUNE up and down',
        hear: 'The wobble speeding up to a rattle and slowing to a sweep.',
      },
      {
        id: 'ch1.wave',
        try: 'Set channel 1’s WAVE to the square',
        hear: 'The filter jumping between open and shut.',
      },
    ],
  },
  {
    id: 'pf2-one-finger-drums',
    name: 'One-Finger Drums',
    ref: 'A kick, a snare and two hats on the four channels, played in turn from one repeated note',
    artist: 'Drum machines',
    tags: ['perc', 'drums', 'noise'],
    level: 2,
    blurb: 'A dry little drum kit that plays a beat by itself from one key.',
    how: 'M2 gives each note to the next channel, so four different drums come round in order: kick, hat, snare, hat. The kick is a sine that its envelope drops from high to low. The others are white noise through differently set filters. If the beat starts on the wrong drum, the round had stopped part way: play single notes until the kick is next.',
    bpm: 118,
    riff: [
      [0, 60, 0.2],
      [0.5, 60, 0.2],
      [1, 60, 0.2],
      [1.5, 60, 0.2],
      [2, 60, 0.2],
      [2.5, 60, 0.2],
      [3, 60, 0.2],
      [3.5, 60, 0.2],
    ],
    steps: [
      {
        title: 'Take turns',
        module: 'mode',
        why: 'PLAYMODE at M2 and the four VOLUMEs up.',
        set: { 'global.playmode': 'M2', ...each('volume', [9.5, 9, 8, 7.5]) },
      },
      {
        title: 'Channel 1: the kick',
        module: 'osc',
        why: 'A sine at 32′ with EG INT dropping its pitch as the short envelope falls.',
        set: {
          'ch1.wave': 'sine',
          'ch1.octave': '32',
          'ch1.vco_eg_int': 4.6,
          'ch1.decay': 5.7,
          'ch1.sustain': 0,
          'ch1.release': 5.7,
        },
        listen: 'a round thump in place of every fourth note.',
      },
      {
        title: 'Channel 3: the snare',
        module: 'mixer',
        why: 'White noise with CUTOFF part way down and RESONANCE up, which gives it a body.',
        set: {
          'ch3.wave': 'noise',
          'ch3.cutoff': 6.6,
          'ch3.resonance': 5.5,
          'ch3.decay': 5.2,
          'ch3.sustain': 0,
          'ch3.release': 5.2,
        },
      },
      {
        title: 'Channels 2 and 4: the hats',
        module: 'env',
        why: 'White noise with the filters open and very short envelopes, the second shorter still, panned a little apart.',
        set: {
          ...on([2, 4], { wave: 'noise', sustain: 0, release: 3 }),
          'ch2.decay': 4.2,
          'ch4.decay': 3.6,
          'ch2.pan': -2,
          'ch4.pan': 2,
        },
        listen: 'a whole beat from one key.',
      },
    ],
    context: {
      'ch1.vco_eg_int':
        'In this sound: this is the click and drop of the kick. At the centre it is only a hum.',
    },
    tweaks: [
      {
        id: 'ch3.vcf_eg_int',
        try: 'Turn channel 3’s filter EG INT up',
        hear: 'The snare gains a crack at the front.',
      },
      {
        id: 'global.playmode',
        try: 'Set PLAYMODE to M1',
        hear: 'All four drums on every note, a clap of noise and thump.',
      },
    ],
  },
];
