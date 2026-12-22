/**
 * The Vermona Mono Lancet '15's library sounds, as specs for `lesson-writer.ts` (t-432). The spec's three example patches
 * that need no Modular Dock (resonant bass, playable filter sine, noise hit) come first, with this lesson's settings where
 * the guide gives none; the rest show what one envelope, one LFO and two oscillators do here: EG INT either way on the
 * pitch and the cutoff, the gate and ON positions of MODE, noise in VCO 2's place, and the LFO up to audio rate. After
 * an edit, write the library again and run its check:
 *
 *   npx tsx scripts/app/sounds/write.ts mono-lancet-15
 *   npm run check:synths -- mono-lancet-15 --compare
 *
 * See `.context/app/sound-specs.md`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';

export const SOUNDS: SoundSpec[] = [
  {
    id: 'ml15-resonant-bass',
    name: 'Resonant Bass',
    ref: 'One sawtooth through a resonant filter that the envelope snaps open, the house and techno bass the guide mentions',
    artist: 'House and techno',
    tags: ['bass', 'filter', 'acid'],
    level: 1,
    blurb: 'A squelchy, rubbery bass line with a bright chirp on every note.',
    how: 'VCO 1’s sawtooth plays alone, an octave down. CUTOFF is low and RESONANCE high, so the filter has a strong peak, and EG INT throws that peak upwards at the start of each note. The envelope falls straight back with no sustain, and the peak sweeping down through the sawtooth’s harmonics is the squelch.',
    bpm: 122,
    riff: [
      [0, 45, 0.22, 1],
      [0.5, 45, 0.22],
      [0.75, 57, 0.22],
      [1.25, 45, 0.22],
      [1.75, 48, 0.22, 1],
      [2, 45, 0.22],
      [2.5, 52, 0.22],
      [2.75, 45, 0.22],
      [3.25, 43, 0.22, 1],
      [3.5, 45, 0.22],
    ],
    steps: [
      {
        title: 'One low sawtooth',
        module: 'osc',
        why: 'VCO 1 alone, an octave down at 16′, with a touch of GLIDE so the notes lean into each other.',
        set: { 'vco1.oct': '16', 'mix.mix': -5, 'glide.time': 2 },
        listen: 'a plain, buzzy bass.',
      },
      {
        title: 'A dark filter with a peak',
        module: 'filter',
        why: 'CUTOFF well down and RESONANCE up, short of the whistle at 3 o’clock.',
        set: { 'vcf.cutoff': 3, 'vcf.resonance': 7 },
        listen: 'a dull thud with a hollow, nasal ring.',
      },
      {
        title: 'Snap it open',
        module: 'env',
        why: 'EG INT right of centre opens the filter on each note, and with SUSTAIN at 0 the envelope falls straight back. The same envelope shapes the loudness, so the notes are short.',
        set: { 'vcf.eg_int': 3, 'eg.decay': 5.8, 'eg.sustain': 0 },
        listen: 'a chirp that sweeps down through every note.',
      },
    ],
    context: {
      'vcf.resonance':
        'In this sound: 7 is just under the point where the filter starts to whistle by itself.',
    },
    tweaks: [
      {
        id: 'vcf.cutoff',
        try: 'Turn CUTOFF slowly up and down as it plays',
        hear: 'The line opens from a mutter to a scream.',
      },
      {
        id: 'eg.decay',
        try: 'Turn DECAY down',
        hear: 'Shorter, drier notes with a tighter chirp.',
      },
    ],
  },
  {
    id: 'ml15-filter-whistle',
    name: 'Filter Whistle',
    ref: 'The self-oscillating filter played from the keys with TRACK at 100, the guide’s own suggestion, with a little noise for breath',
    artist: 'Synth lead',
    tags: ['lead', 'filter', 'selfosc'],
    level: 2,
    blurb: 'A pure, breathy whistle, made with no oscillator at all.',
    how: 'Past about 3 o’clock on RESONANCE the filter makes a sine wave of its own at the cutoff. TRACK at 100 moves the cutoff with the keys, so that sine plays in tune over about two and a half octaves. MIX goes fully right with VCO 2 on noise, so all that enters the filter is hiss, and the filter turns it into breath around the note.',
    bpm: 80,
    riff: [
      [0, 67, 1.4],
      [1.5, 69, 0.45],
      [2, 71, 1.9],
      [4, 74, 1.4],
      [5.5, 71, 0.45],
      [6, 69, 1.9],
    ],
    steps: [
      {
        title: 'Swap the oscillators for noise',
        module: 'mixer',
        why: 'VCO 2’s WAVE on noise and MIX fully right, so no pitched oscillator is heard.',
        set: { 'vco2.wave': 'noise', 'mix.mix': 5 },
        listen: 'plain hiss, the same on every key.',
      },
      {
        title: 'Make the filter whistle',
        module: 'filter',
        why: 'RESONANCE past 3 o’clock, and CUTOFF down to where the whistle is a singable note.',
        set: { 'vcf.resonance': 9, 'vcf.cutoff': 4.73 },
        listen: 'a clear, steady tone in the hiss, still the same on every key.',
      },
      {
        title: 'Play it from the keys',
        module: 'filter',
        why: 'TRACK at 100 moves the cutoff a full octave for each octave you play. EG INT stays at its centre, or the envelope would bend the note.',
        set: { 'vcf.track': '100', 'vcf.eg_int': 0 },
        listen: 'the whistle following the tune.',
      },
      {
        title: 'Soften the ends',
        module: 'env',
        why: 'A little ATTACK and RELEASE, and a short GLIDE, like a person whistling.',
        set: { 'eg.attack': 3.8, 'eg.release': 5.5, 'glide.time': 2.6 },
      },
    ],
    context: {
      'vcf.cutoff':
        'In this sound: CUTOFF is the tuning knob. Move it and the whole tune moves with it.',
    },
    tweaks: [
      {
        id: 'vcf.resonance',
        try: 'Turn RESONANCE down to about 7',
        hear: 'The whistle fades and only pitched breath is left, like a pan pipe.',
      },
      {
        id: 'vcf.lfo_int',
        try: 'Turn the filter’s LFO INT up a little',
        hear: 'Vibrato: the LFO is moving the cutoff, and here the cutoff is the note.',
      },
    ],
  },
  {
    id: 'ml15-noise-hat',
    name: 'Noise Hats',
    ref: 'White noise alone, cut into short ticks by the envelope: the use the guide suggests for MIX fully right',
    artist: 'Drum machines',
    tags: ['perc', 'noise', 'drums'],
    level: 1,
    blurb: 'Crisp, ticking hi-hats from nothing but hiss.',
    how: 'VCO 2 is switched to white noise and MIX turned fully right, so no pitched tone is left. An envelope with no sustain and a quick DECAY cuts the hiss into ticks. The filter stays high so they are bright.',
    bpm: 124,
    riff: [
      [0, 60, 0.12],
      [0.5, 60, 0.12],
      [1, 60, 0.12],
      [1.5, 60, 0.12],
      [2, 60, 0.12],
      [2.5, 60, 0.12],
      [3, 60, 0.12],
      [3.25, 60, 0.12],
      [3.5, 60, 0.12],
    ],
    steps: [
      {
        title: 'Only noise',
        module: 'mixer',
        why: 'VCO 2 on noise and MIX fully right.',
        set: { 'vco2.wave': 'noise', 'mix.mix': 5 },
        listen: 'a steady hiss.',
      },
      {
        title: 'Cut it into ticks',
        module: 'env',
        why: 'No ATTACK, no SUSTAIN and a short DECAY.',
        set: { 'eg.attack': 0, 'eg.decay': 4.8, 'eg.sustain': 0, 'eg.release': 3 },
        listen: 'short, dry ticks.',
      },
      {
        title: 'Shape the tone',
        module: 'filter',
        why: 'CUTOFF a little down, with some RESONANCE to give the hiss a metallic edge.',
        set: { 'vcf.cutoff': 8.8, 'vcf.resonance': 5 },
      },
    ],
    context: {
      'mix.mix':
        'In this sound: anywhere left of fully right lets VCO 1 back in, and the hats gain a pitch.',
    },
    tweaks: [
      {
        id: 'eg.decay',
        try: 'Turn DECAY up',
        hear: 'The closed hats become open ones, then a crash.',
      },
      {
        id: 'vcf.cutoff',
        try: 'Turn CUTOFF down to the middle',
        hear: 'Darker and heavier, towards a brushed snare.',
      },
    ],
  },
  {
    id: 'ml15-fat-bass',
    name: 'Two-Saw Bass',
    ref: 'Two sawtooths an octave apart, one slightly sharp, rounded off by the filter',
    artist: 'Synth bass',
    tags: ['bass', 'analog', 'fat'],
    level: 1,
    blurb: 'A wide, solid bass that moves a little on its own.',
    how: 'VCO 1 plays a sawtooth at 32′ and VCO 2 one an octave above it, with DETUNE a hair right of centre. The two drift in and out of step, which makes the bass sound wide and alive. The filter takes the buzz off, and the envelope gives each note a soft knock at the front.',
    bpm: 100,
    riff: [
      [0, 48, 0.7],
      [1, 48, 0.4],
      [1.5, 51, 0.4],
      [2, 53, 0.7],
      [3, 51, 0.4],
      [3.5, 46, 0.4],
    ],
    steps: [
      {
        title: 'Two sawtooths, an octave apart',
        module: 'osc',
        why: 'VCO 1 at 32′, VCO 2 at 16′, and MIX at the centre for both at full.',
        set: { 'vco1.oct': '32', 'vco2.oct': '16', 'mix.mix': 0 },
        listen: 'a big, buzzy bass, very steady.',
      },
      {
        title: 'Pull them apart',
        module: 'osc',
        why: 'DETUNE just right of centre.',
        set: { 'vco2.detune': 0.1 },
        listen: 'a slow swirl in the held notes.',
      },
      {
        title: 'Round it off',
        module: 'filter',
        why: 'CUTOFF down with a little RESONANCE, and EG INT opening it on each note.',
        set: { 'vcf.cutoff': 4, 'vcf.resonance': 2.5, 'vcf.eg_int': 1.6 },
      },
      {
        title: 'A knock at the front',
        module: 'env',
        why: 'The envelope falls to a middling SUSTAIN, for the loudness and the filter together.',
        set: { 'eg.decay': 6, 'eg.sustain': 5, 'eg.release': 4 },
        listen: 'each note starting firmly and settling back.',
      },
    ],
    context: {
      'eg.sustain':
        'In this sound: one envelope does two jobs, so SUSTAIN sets how loud and how bright the held note is.',
    },
    tweaks: [
      { id: 'vco2.detune', try: 'Turn DETUNE up a little more', hear: 'A faster, rougher beat.' },
      {
        id: 'vco1.wave',
        try: 'Set VCO 1 to the square',
        hear: 'A hollower, heavier bottom under the same buzz.',
      },
    ],
  },
  {
    id: 'ml15-fifth-lead',
    name: 'Gliding Fifths',
    ref: 'Two sawtooths a fifth apart with DETUNE fully right, sliding between notes with GLIDE',
    artist: 'Synth lead',
    tags: ['lead', 'analog', 'glide'],
    level: 1,
    blurb: 'A bold lead that sounds like two players in step.',
    how: 'DETUNE reaches seven semitones, a fifth, so VCO 2 can play a harmony that follows every key. With MIX at the centre the two are equal, GLIDE slides them together from note to note, and a slow vibrato from the LFO keeps the long notes moving.',
    bpm: 96,
    riff: [
      [0, 57, 0.9],
      [1, 60, 0.9],
      [2, 64, 1.4],
      [3.5, 62, 0.45],
      [4, 60, 0.9],
      [5, 55, 0.9],
      [6, 57, 1.9],
    ],
    steps: [
      {
        title: 'Add a fifth above',
        module: 'osc',
        why: 'DETUNE fully right puts VCO 2 a fifth up, and MIX at the centre brings it in.',
        set: { 'vco2.detune': 5, 'mix.mix': 0 },
        listen: 'every key sounding two notes, open and strong.',
      },
      {
        title: 'Slide between notes',
        module: 'glide',
        why: 'GLIDE part way up. It is always on here, however you play.',
        set: { 'glide.time': 3 },
        listen: 'both notes swooping together.',
      },
      {
        title: 'Vibrato',
        module: 'lfo',
        why: 'The LFO’s sine, a few times a second, with only a little LFO INT.',
        set: { 'lfo.wave': 'sine', 'lfo.speed': 6.4, 'vco.lfo_int': 1.2 },
      },
      {
        title: 'Smooth the edges',
        module: 'filter',
        why: 'CUTOFF part way down with a touch of RESONANCE, TRACK at 50 so the top notes stay bright, and a longer RELEASE.',
        set: { 'vcf.cutoff': 6.8, 'vcf.resonance': 2, 'vcf.track': '50', 'eg.release': 5.5 },
      },
    ],
    context: {
      'vco2.detune':
        'In this sound: DETUNE is an interval, not a thickener. Its ends are at least seven semitones, so tune the fifth by ear on the hardware.',
    },
    tweaks: [
      {
        id: 'vco2.detune',
        try: 'Turn DETUNE fully left',
        hear: 'VCO 2 drops a fifth below, and the lead turns darker.',
      },
      { id: 'glide.time', try: 'Turn GLIDE up', hear: 'Long, lazy swoops that barely land.' },
    ],
  },
  {
    id: 'ml15-gate-organ',
    name: 'Clicking Organ',
    ref: 'Two squares an octave apart on the gate envelope, with the ADSR left over for a filter click',
    artist: 'Garage house',
    tags: ['keys', 'organ', 'house'],
    level: 2,
    blurb: 'A hollow little organ with a click at the front of each note.',
    how: 'MODE on the gate symbol gives the loudness a fixed on-and-off shape, like an organ key. That frees the one ADSR for the filter: a very fast fall with no sustain opens the filter for an instant, which is the click. The tone is two squares an octave apart.',
    bpm: 120,
    riff: [
      [0, 57, 0.3],
      [0.75, 57, 0.2],
      [1.5, 60, 0.3],
      [2, 55, 0.3],
      [2.75, 57, 0.2],
      [3.5, 64, 0.3],
    ],
    steps: [
      {
        title: 'Two squares',
        module: 'osc',
        why: 'VCO 1 on the square at 8′, VCO 2 on the square at 4′ and a little quieter.',
        set: {
          'vco1.wave': 'square',
          'vco2.wave': 'square',
          'vco2.oct': '4',
          'mix.mix': -1.5,
        },
        listen: 'a hollow tone with an octave on top.',
      },
      {
        title: 'Gate the loudness',
        module: 'amp',
        why: 'MODE on the gate symbol. From here the ADSR no longer touches the loudness.',
        set: { 'vca.mode': 'gate' },
        listen: 'notes that switch cleanly on and off.',
      },
      {
        title: 'Put the ADSR on the filter',
        module: 'filter',
        why: 'CUTOFF down, and EG INT opening it with a very short DECAY and no SUSTAIN.',
        set: {
          'vcf.cutoff': 5.6,
          'vcf.eg_int': 2.6,
          'vcf.track': '50',
          'eg.decay': 4,
          'eg.sustain': 0,
        },
        listen: 'a click at the start, then a steady, soft organ note.',
      },
    ],
    context: {
      'vca.mode':
        'In this sound: on EG the notes would die with the click, because the same envelope would shape both.',
    },
    tweaks: [
      { id: 'vcf.eg_int', try: 'Turn EG INT back to the centre', hear: 'The click goes.' },
      {
        id: 'vca.mode',
        try: 'Set MODE to EG',
        hear: 'Only the click is left: a small wooden tap.',
      },
    ],
  },
  {
    id: 'ml15-kick',
    name: 'Lancet Kick',
    ref: 'A triangle dropped two octaves by EG INT at the start of each note: an analogue kick drum',
    artist: 'Techno',
    tags: ['perc', 'drums', 'kick'],
    level: 1,
    blurb: 'A round, thumping kick drum from one oscillator.',
    how: 'A kick drum is a low tone that falls very fast in pitch. EG INT for the oscillators, fully right, starts VCO 1’s triangle two octaves high and the envelope drops it to its low note. The same envelope fades it out.',
    bpm: 126,
    riff: [
      [0, 45, 0.4],
      [1, 45, 0.4],
      [2, 45, 0.4],
      [3, 45, 0.4],
    ],
    steps: [
      {
        title: 'A low, soft wave',
        module: 'osc',
        why: 'VCO 1’s triangle at 16′, alone.',
        set: { 'vco1.wave': 'triangle', 'vco1.oct': '16', 'mix.mix': -5 },
        listen: 'a deep, plain hum.',
      },
      {
        title: 'Make it a hit',
        module: 'env',
        why: 'No ATTACK or SUSTAIN, and a DECAY long enough to hear the thump.',
        set: { 'eg.attack': 0, 'eg.decay': 6.4, 'eg.sustain': 0, 'eg.release': 5.5 },
        listen: 'a dull bump.',
      },
      {
        title: 'Drop the pitch',
        module: 'osc',
        why: 'EG INT fully right bends the pitch up at the start and lets it fall.',
        set: { 'vco.eg_int': 5 },
        listen: 'the bump turning into a kick with a knock at the front.',
      },
    ],
    context: {
      'vco.eg_int':
        'In this sound: the pitch and the loudness follow one envelope, so DECAY sets the length and the drop together.',
    },
    tweaks: [
      { id: 'eg.decay', try: 'Turn DECAY up', hear: 'A long, booming kick, then a falling zap.' },
      {
        id: 'vco.eg_int',
        try: 'Turn EG INT back towards the centre',
        hear: 'Less knock: a rounder, softer thud.',
      },
    ],
  },
  {
    id: 'ml15-reverse-wah',
    name: 'Backwards Wah',
    ref: 'EG INT left of centre, so the envelope shuts the filter at each note and lets it open again',
    artist: 'Synth-pop',
    tags: ['keys', 'filter', 'analog'],
    level: 2,
    blurb: 'Notes that start muffled and open out as they hold.',
    how: 'EG INT works both ways from its centre. To the left the envelope pulls the cutoff down, so each note starts dark, and as the envelope falls the filter opens back up to where CUTOFF sits. MODE is on the gate, so the envelope’s fall does not take the loudness with it.',
    bpm: 84,
    riff: [
      [0, 57, 1.8],
      [2, 60, 1.8],
      [4, 64, 1.8],
      [6, 62, 1.8],
    ],
    steps: [
      {
        title: 'Two sawtooths, slightly apart',
        module: 'osc',
        why: 'MIX at the centre and DETUNE a hair to the right.',
        set: { 'mix.mix': 0, 'vco2.detune': 0.1 },
      },
      {
        title: 'Free the envelope',
        module: 'amp',
        why: 'MODE on the gate symbol holds the note at full while the envelope does something else.',
        set: { 'vca.mode': 'gate' },
      },
      {
        title: 'Turn the envelope upside down',
        module: 'filter',
        why: 'EG INT left of centre with some RESONANCE, and a slow DECAY to nothing.',
        set: {
          'vcf.cutoff': 7.2,
          'vcf.resonance': 4.5,
          'vcf.eg_int': -3,
          'eg.decay': 7.4,
          'eg.sustain': 0,
        },
        listen: 'each note starting under a blanket and opening with a slow “wow”.',
      },
    ],
    context: {
      'vcf.eg_int':
        'In this sound: left of the centre click is the envelope upside down, and it closes the filter instead of opening it.',
    },
    tweaks: [
      {
        id: 'vcf.eg_int',
        try: 'Turn EG INT the same way right of centre',
        hear: 'The usual shape: bright first, then dark.',
      },
      { id: 'eg.decay', try: 'Turn DECAY down', hear: 'A quick quack at the front of each note.' },
    ],
  },
  {
    id: 'ml15-brass',
    name: 'Small Brass',
    ref: 'Two detuned sawtooths with a filter that opens a moment after the note starts',
    artist: 'Synth-pop',
    tags: ['brass', 'analog', 'lead'],
    level: 2,
    blurb: 'A warm, punchy synth brass line.',
    how: 'Brass gets brighter as the player leans into a note. Here a short ATTACK opens the filter just after each note begins, and the envelope settles back to a SUSTAIN that keeps the tone warm. Two sawtooths slightly apart stand in for a pair of players.',
    bpm: 104,
    riff: [
      [0, 58, 0.45],
      [0.75, 58, 0.2],
      [1, 62, 0.9],
      [2, 60, 0.45],
      [2.75, 58, 0.2],
      [3, 55, 0.9],
    ],
    steps: [
      {
        title: 'A pair of sawtooths',
        module: 'osc',
        why: 'Both at 8′, equal in MIX, DETUNE a little right of centre.',
        set: { 'mix.mix': 0, 'vco2.detune': 0.15 },
        listen: 'a wide, bright buzz.',
      },
      {
        title: 'Close the filter, and let the envelope open it',
        module: 'filter',
        why: 'CUTOFF low, EG INT well right, and TRACK at 50 to keep the high notes bright.',
        set: {
          'vcf.cutoff': 4.2,
          'vcf.resonance': 1.5,
          'vcf.eg_int': 2.8,
          'vcf.track': '50',
        },
      },
      {
        title: 'Lean into the note',
        module: 'env',
        why: 'A short ATTACK, then a fall to a fairly high SUSTAIN.',
        set: { 'eg.attack': 3.8, 'eg.decay': 6.4, 'eg.sustain': 6, 'eg.release': 4.8 },
        listen: 'a small “bwah” on every note.',
      },
    ],
    context: {
      'eg.attack':
        'In this sound: ATTACK is the breath. Too short and it is a pluck, too long and it is a swell.',
    },
    tweaks: [
      { id: 'eg.attack', try: 'Turn ATTACK up', hear: 'A slow swell, more horn than trumpet.' },
      { id: 'vcf.eg_int', try: 'Turn EG INT up', hear: 'Brassier and louder at the front.' },
    ],
  },
  {
    id: 'ml15-random-burble',
    name: 'Random Burble',
    ref: 'The LFO’s sample and hold on a resonant cutoff, a new random brightness several times a second',
    artist: 'Space music',
    tags: ['seq', 'random', 'filter'],
    level: 1,
    blurb: 'A bubbling, computer-thinking pattern over a held note.',
    how: 'S/H gives a new random level on every cycle of the LFO. Sent to the cutoff of a resonant filter it picks out a different harmonic each time, so one held note burbles like a tune. The LFO runs freely: it has no clock sync, so its rhythm is its own.',
    bpm: 90,
    riff: [
      [0, 45, 3.9],
      [4, 48, 3.9],
    ],
    steps: [
      {
        title: 'A rich, low tone',
        module: 'osc',
        why: 'VCO 1’s sawtooth at 16′ with VCO 2’s square at 8′.',
        set: { 'vco1.oct': '16', 'vco2.wave': 'square', 'mix.mix': 0 },
      },
      {
        title: 'A filter that rings',
        module: 'filter',
        why: 'CUTOFF part way down and RESONANCE close to the whistle.',
        set: { 'vcf.cutoff': 5, 'vcf.resonance': 7.4 },
        listen: 'a nasal, ringing drone.',
      },
      {
        title: 'Random steps',
        module: 'lfo',
        why: 'WAVE on S/H at about eight steps a second, and the filter’s LFO INT well up.',
        set: { 'lfo.wave': 'sh', 'lfo.speed': 6.9, 'vcf.lfo_int': 7.5 },
        listen: 'the drone breaking up into burbling notes.',
      },
    ],
    context: {
      'lfo.wave':
        'In this sound: S/H is the LFO’s only random wave. The first Mono Lancet had one too, on a three-way switch.',
    },
    tweaks: [
      {
        id: 'lfo.wave',
        try: 'Set the LFO’s WAVE to the square',
        hear: 'Two notes in turn, a steady trill of brightness.',
      },
      { id: 'lfo.speed', try: 'Turn SPEED up', hear: 'The burble blurs into a rough gargle.' },
    ],
  },
  {
    id: 'ml15-open-drone',
    name: 'Always-On Drone',
    ref: 'MODE at ON, two oscillators a fifth apart and the slowest of sweeps on the filter',
    artist: 'Drone',
    tags: ['drone', 'ambient', 'analog'],
    level: 1,
    blurb: 'A deep, slowly breathing hum that never stops.',
    how: 'MODE at ON holds the amplifier open, so the synth sounds with no key pressed; a key only changes the pitch, and GLIDE makes that change slow. The LFO’s sine takes about fifteen seconds to open and close the filter once. The guide puts its slowest at 25.',
    bpm: 60,
    riff: [
      [0, 45, 7.8],
      [8, 43, 7.8],
    ],
    steps: [
      {
        title: 'Hold the amplifier open',
        module: 'amp',
        why: 'MODE at ON. Bring VOLUME down first if it is loud: this does not stop by itself.',
        set: { 'vca.mode': 'on' },
        listen: 'the sawtooth sounding with your hands off the keys.',
      },
      {
        title: 'Two low oscillators',
        module: 'osc',
        why: 'VCO 1 at 16′, VCO 2 at 16′ and a fifth above it, both at full.',
        set: { 'vco1.oct': '16', 'vco2.oct': '16', 'vco2.detune': 4.95, 'mix.mix': 0 },
        notes: { 'vco2.detune': 'just short of the end, so the fifth beats slowly' },
      },
      {
        title: 'A very slow sweep',
        module: 'lfo',
        why: 'The LFO’s sine near the bottom of SPEED, moving a dark, slightly resonant filter.',
        set: {
          'vcf.cutoff': 4.4,
          'vcf.resonance': 4,
          'lfo.wave': 'sine',
          'lfo.speed': 0.7,
          'vcf.lfo_int': 6.5,
        },
        listen: 'the hum brightening and darkening over many seconds.',
      },
      {
        title: 'Slide between pitches',
        module: 'glide',
        why: 'GLIDE well up, so a new key bends the drone to its note.',
        set: { 'glide.time': 6 },
      },
    ],
    context: {
      'vca.mode':
        'In this sound: ON takes both envelopes off the loudness. Set it back to EG or the gate to stop the drone.',
    },
    tweaks: [
      { id: 'vcf.resonance', try: 'Turn RESONANCE up', hear: 'Overtones singing one by one.' },
      { id: 'mix.mix', try: 'Turn MIX left', hear: 'The fifth fades and only the root is left.' },
    ],
  },
  {
    id: 'ml15-wind',
    name: 'Wind',
    ref: 'White noise through a resonant filter that a slow LFO moves up and down',
    artist: 'Sound design',
    tags: ['fx', 'noise', 'ambient'],
    level: 1,
    blurb: 'A lonely wind, rising and falling.',
    how: 'Noise is every pitch at once. A resonant filter picks out a band of it, which sounds like air moving past something, and a slow LFO moves that band up and down like gusts.',
    bpm: 60,
    riff: [
      [0, 60, 7.5],
      [8, 60, 7.5],
    ],
    steps: [
      {
        title: 'Only noise',
        module: 'mixer',
        why: 'VCO 2 on noise and MIX fully right.',
        set: { 'vco2.wave': 'noise', 'mix.mix': 5 },
        listen: 'a steady hiss.',
      },
      {
        title: 'Find the howl',
        module: 'filter',
        why: 'CUTOFF near the middle with RESONANCE high, short of the whistle.',
        set: { 'vcf.cutoff': 5, 'vcf.resonance': 7.2 },
        listen: 'a hollow, windy tone.',
      },
      {
        title: 'Gusts',
        module: 'lfo',
        why: 'The LFO’s triangle, slow, on the cutoff.',
        set: { 'lfo.wave': 'triangle', 'lfo.speed': 1.6, 'vcf.lfo_int': 6 },
        listen: 'the wind rising and dying away.',
      },
      {
        title: 'Blow in and fade',
        module: 'env',
        why: 'A slow ATTACK and a long RELEASE.',
        set: { 'eg.attack': 7.6, 'eg.release': 8 },
      },
    ],
    context: {},
    tweaks: [
      {
        id: 'vcf.resonance',
        try: 'Turn RESONANCE past 3 o’clock',
        hear: 'The wind finds a gap in the window and whistles.',
      },
      { id: 'lfo.speed', try: 'Turn SPEED up', hear: 'Gusts, then a flutter.' },
    ],
  },
  {
    id: 'ml15-rasp',
    name: 'Ninety-Hertz Rasp',
    ref: 'The LFO at its fastest on the pitch of both oscillators, fast enough to be heard as tone',
    artist: 'Industrial',
    tags: ['bass', 'fm', 'aggressive'],
    level: 3,
    blurb: 'A torn, metallic bass with a buzz inside it.',
    how: 'The LFO goes up to 90 cycles a second, which is a low note rather than a wobble. At that speed LFO INT stops sounding like vibrato: the pitch moves too fast to follow and turns into extra tones around the note. The LFO keeps one speed whatever you play, so each key clashes with it differently.',
    bpm: 112,
    riff: [
      [0, 45, 0.45],
      [0.5, 45, 0.2],
      [1, 48, 0.45],
      [2, 45, 0.45],
      [2.5, 43, 0.45],
      [3.25, 45, 0.45],
    ],
    steps: [
      {
        title: 'A hard, low tone',
        module: 'osc',
        why: 'VCO 1’s square at 16′ with VCO 2’s sawtooth at 16′.',
        set: { 'vco1.wave': 'square', 'vco1.oct': '16', 'vco2.oct': '16', 'mix.mix': 0 },
      },
      {
        title: 'Hear the LFO as a siren first',
        module: 'lfo',
        why: 'A sine to the pitch at a middling SPEED, so you can hear what LFO INT does.',
        set: { 'lfo.wave': 'sine', 'lfo.speed': 5, 'vco.lfo_int': 6 },
        listen: 'the note swooping up and down.',
      },
      {
        title: 'Run it up to the top',
        module: 'lfo',
        why: 'SPEED fully right.',
        set: { 'lfo.speed': 10 },
        listen: 'the swoop blurring into a harsh, clanging tone.',
      },
      {
        title: 'Shape it into a bass',
        module: 'filter',
        why: 'CUTOFF down with some RESONANCE, and the envelope opening it on each note.',
        set: {
          'vcf.cutoff': 4.6,
          'vcf.resonance': 4,
          'vcf.eg_int': 2.2,
          'eg.decay': 6,
          'eg.sustain': 4,
        },
      },
    ],
    context: {
      'lfo.speed':
        'In this sound: 90 Hz is the guide’s figure for the top of SPEED. Vermona’s product page says about 250 Hz.',
    },
    tweaks: [
      {
        id: 'vco.lfo_int',
        try: 'Turn the oscillators’ LFO INT down',
        hear: 'The clang shrinks to a rough edge on a clear note.',
      },
      {
        id: 'lfo.wave',
        try: 'Set the LFO’s WAVE to S/H',
        hear: 'The pitch jitters at random: a gritty, broken noise.',
      },
    ],
  },
];
