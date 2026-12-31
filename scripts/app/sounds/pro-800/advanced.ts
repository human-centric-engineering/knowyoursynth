/**
 * The Pro-800's eight patches for the abilities its brief was short of (`f-library-blueprint` t-517): chords for two
 * hands, glide on chords, and Poly-Mod, sync and stacked waves on whole chords. Their songs are in `songs.ts`, their
 * effects in `effects.ts`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { beatRiff } from '@/scripts/app/sounds/riff-songs';

export const ADVANCED: SoundSpec[] = [
  // ── Glide on chords ──
  {
    id: 'p8-sliding-choir',
    name: 'Sliding Choir',
    ref: 'Slow four-note chords whose voices all slide to their new notes by different distances',
    artist: 'Science-fiction soundtracks',
    tags: ['pad', 'glide', 'soundtrack'],
    level: 3,
    blurb: 'A soft pad whose chords melt into each other, every voice sliding by itself.',
    how: 'GLIDE works on all eight voices. Each voice slides from the last note it played to its new one, so in one chord some voices climb, some fall and some hardly move. For a moment there is no chord at all, only eight pitches on their way somewhere.',
    bpm: 66,
    riff: beatRiff('D3+A3+D4+F4*4 A#2+F3+D4+G4*4 C3+G3+E4+A4*4 A2+E3+C#4+G4*4'),
    steps: [
      {
        title: 'A hollow choir',
        module: 'osc',
        why: 'A triangle and a slightly sharp pulse: round, with a little breath in it.',
        set: {
          'osc1.saw': false,
          'osc1.tri': true,
          'osc2.saw': false,
          'osc2.pulse': true,
          'osc2.fine': 0.5,
          'osc2.level': 3.5,
        },
        listen: 'a soft, slowly beating tone.',
      },
      {
        title: 'Slow to speak, slow to leave',
        module: 'amp',
        why: 'A long attack and release, so the chords overlap and the slides happen inside the sound.',
        set: { 'aenv.attack': 5, 'aenv.release': 7 },
        listen: 'one chord still fading as the next one arrives.',
      },
      {
        title: 'Take the top off',
        module: 'filter',
        why: 'A lowish cutoff keeps the slides gentle. KEYBOARD at 1/2 lets higher notes stay a little brighter.',
        set: { 'vcf.cutoff': 5, 'vcf.res': 1.5, 'vcf.kbd': 'half' },
        listen: 'the same chords, further away.',
      },
      {
        title: 'Every voice slides',
        module: 'glide',
        why: 'GLIDE sends each voice from its last note to its new one. Eight voices take turns, so a four-note chord slides from the chord before last.',
        set: { 'glide.time': 4.5 },
        listen:
          'the chord arriving blurred and settling into tune. The first two chords have nothing to slide from.',
      },
    ],
    context: {
      'glide.time': 'In this sound: how long each chord takes to settle.',
      'aenv.release': 'In this sound: it overlaps the chords, so the slide is heard.',
    },
    tweaks: [
      {
        id: 'glide.time',
        try: 'Set to 2, then 7',
        hear: 'At 2 the chords only lean into place. At 7 they never quite arrive.',
      },
      {
        id: 'vcf.cutoff',
        try: 'Raise to 7',
        hear: 'The slides come forward and sound more like sirens than singers.',
      },
    ],
  },
  {
    id: 'p8-diving-stabs',
    name: 'Diving Stabs',
    ref: 'Short brass chords that swoop into tune, a different way every time',
    artist: 'Funk',
    tags: ['brass', 'glide', 'funk'],
    level: 3,
    blurb: 'Tight brass stabs that swoop into place, each note from its own direction.',
    how: 'A quarter of a second of GLIDE on a stab hardly longer than that: the chord is over almost as soon as it is in tune. Each voice comes from the last note it played, so the same chord never swoops the same way twice.',
    bpm: 104,
    riff: beatRiff(
      'E3+G#3+D4*0.75~0.35 E3+G#3+D4*0.75~0.35 G3+B3+F4*1~0.6 D3+F#3+C4*0.5~0.35 E3+G#3+D4*1~0.6',
      '-*3 B4*0.5~0.2 E5*0.5~0.2'
    ),
    steps: [
      {
        title: 'Two sawtooths',
        module: 'osc',
        why: 'The usual start for brass: two sawtooths a few cents apart.',
        set: { 'osc2.fine': 0.6, 'osc2.level': 5 },
        listen: 'a broad buzz.',
      },
      {
        title: 'The bite',
        module: 'filter',
        why: 'The filter starts nearly closed and the envelope throws it open. KEYBOARD at 1/2 lets higher notes stay a little brighter.',
        set: {
          'vcf.cutoff': 4.2,
          'vcf.kbd': 'half',
          'vcf.res': 1.5,
          'vcf.env': 3,
          'fenv.attack': 1.5,
          'fenv.decay': 5,
          'fenv.sustain': 3,
        },
        listen: 'a “wah” at the front of each chord.',
      },
      {
        title: 'Off quickly',
        module: 'amp',
        why: 'A short release, so there is silence between the stabs.',
        set: { 'aenv.release': 3 },
        listen: 'tight, punchy chords.',
      },
      {
        title: 'Swoop',
        module: 'glide',
        why: 'A short GLIDE on every voice. Too long, and the stab would stop before it was in tune.',
        set: { 'glide.time': 2.4 },
        listen:
          'the chords falling and climbing into place, like a horn section scooping up to a note.',
      },
    ],
    context: { 'glide.time': 'In this sound: the scoop at the front of each stab.' },
    tweaks: [
      {
        id: 'glide.time',
        try: 'Set to 0, then 4',
        hear: 'At 0 it is a plain brass section. At 4 the chords end before they get there.',
      },
      {
        id: 'vcf.env',
        try: 'Raise to +4.5',
        hear: 'A harder bark on every stab.',
      },
    ],
  },
  {
    id: 'p8-melting-bells',
    name: 'Melting Bells',
    ref: 'Glassy bell chords that bend as they ring, like a music box left in the sun',
    artist: 'Ambient',
    tags: ['keys', 'glide', 'bells', 'ambient'],
    level: 3,
    blurb: 'Glass bells that bend into tune after they have been struck.',
    how: 'Poly-Mod makes the bell: OSC B, two octaves up, shakes OSC A’s pitch. GLIDE then slides both together, so the bell keeps its tone while its note moves. No real bell can do that.',
    bpm: 72,
    riff: beatRiff('E4+G4+B4*3 D4+G4+A4*1 C4+E4+G4*3 B3+D4+F#4*1', '-*1.5 E5*2.5 -*1.5 D5*2.5'),
    steps: [
      {
        title: 'Two triangles',
        module: 'osc',
        why: 'The plainest wave on both, with OSC B two octaves up and silent in the mix.',
        set: {
          'osc1.saw': false,
          'osc1.tri': true,
          'osc2.freq': 10,
          'osc2.saw': false,
          'osc2.tri': true,
          'osc2.level': 0,
        },
        listen: 'only OSC A: a plain, flute-like tone.',
      },
      {
        title: 'Turn it to glass',
        module: 'mod',
        why: 'Poly-Mod sends OSC B to OSC A’s pitch, far too fast to hear as vibrato.',
        set: { 'pmod.oscb': 2.4, 'pmod.freqA': true },
        listen: 'high overtones that were not there before.',
      },
      {
        title: 'Struck and left',
        module: 'amp',
        why: 'No sustain and a long decay.',
        set: { 'aenv.decay': 7.8, 'aenv.sustain': 0, 'aenv.release': 7 },
        listen: 'each chord ringing down.',
      },
      {
        title: 'Soften the strike',
        module: 'filter',
        why: 'The cutoff follows the keys, so high bells are not duller than low ones.',
        set: { 'vcf.cutoff': 5.8, 'vcf.kbd': 'full' },
        listen: 'an even tone up and down the keys.',
      },
      {
        title: 'Let them melt',
        module: 'glide',
        why: 'GLIDE bends each bell from the last note its voice rang.',
        set: { 'glide.time': 3.4 },
        listen: 'the chord wilting into tune just after it is struck.',
      },
    ],
    context: {
      'pmod.oscb': 'In this sound: how much glass is in the bell.',
      'glide.time': 'In this sound: how long each bell bends for.',
    },
    tweaks: [
      {
        id: 'pmod.oscb',
        try: 'Set to 1, then 4',
        hear: 'At 1 it is nearly an electric piano. At 4 it clangs.',
      },
      {
        id: 'glide.time',
        try: 'Raise to 6',
        hear: 'The bells droop like warm wax and are never quite in tune.',
      },
    ],
  },
  // ── Chords for two hands ──
  {
    id: 'p8-eight-note-cloud',
    name: 'Eight-Note Cloud',
    ref: 'Six notes and then two more on top, all eight voices in one slow string chord',
    artist: 'Orchestral film score',
    tags: ['strings', 'chords', 'film'],
    level: 3,
    blurb: 'One enormous string chord: every voice the synth has, two hands wide.',
    how: 'Eight voices means eight notes. Six of them start wide and open at the bottom and close at the top, as an orchestra is spread from basses to cellos to violas, and the violins come in above with the last two. The levels are kept low, since eight voices add up to a lot of sound.',
    bpm: 60,
    riff: beatRiff(
      'D2+A2+F#3+A3+C#4+E4*8 G2+D3+B3+D4+F#4+A4*4 A2+E3+B3+D4+E4+G4*4',
      '-*2 F#4+A4*6 -*1 B4+D5*3 -*1 A4+C#5*3'
    ),
    steps: [
      {
        title: 'Thin strings',
        module: 'osc',
        why: 'Two sawtooths at low LEVELs. A single voice sounds small. Eight will not.',
        set: { 'osc1.level': 2.6, 'osc2.level': 2.4, 'osc2.fine': 0.7 },
        listen: 'one key: a thin, quiet string.',
      },
      {
        title: 'Bow them in',
        module: 'amp',
        why: 'A slow start and a long end, as a whole section would have.',
        set: { 'aenv.attack': 6, 'aenv.release': 6.8 },
        listen: 'hold a chord with both hands and let it grow.',
      },
      {
        title: 'Open as it swells',
        module: 'filter',
        why: 'The filter’s envelope is slower than the amplifier’s, so the chord is still getting brighter after it is loud.',
        set: {
          'vcf.cutoff': 4.4,
          'vcf.env': 2,
          'vcf.kbd': 'half',
          'fenv.attack': 7.2,
          'fenv.sustain': 8,
          'fenv.release': 7,
        },
        listen: 'the violins at the top arriving last.',
      },
      {
        title: 'A little unsteady',
        module: 'lfo',
        why: 'A trace of vibrato. It has to stay small: eight voices that wobble far would blur.',
        set: { 'lfo.rate': 6.6, 'lfo.amount': 0.4, 'lfo.freq': true },
        listen: 'the held chord shimmering slightly.',
      },
    ],
    context: {
      'osc1.level': 'In this sound: low, because eight notes add up.',
      'fenv.attack': 'In this sound: how late the brightness comes.',
    },
    tweaks: [
      {
        id: 'vcf.cutoff',
        try: 'Raise slowly to 6.5',
        hear: 'The whole orchestra stands up.',
      },
      {
        id: 'fenv.attack',
        try: 'Set to 3',
        hear: 'The chord is bright from the start, and the swell has gone.',
      },
    ],
  },
  {
    id: 'p8-gospel-hands',
    name: 'Two-Handed Gospel Keys',
    ref: 'Full church-piano voicings, three low notes and three or four high ones, with a walking middle',
    artist: 'Gospel',
    tags: ['keys', 'chords', 'gospel'],
    level: 3,
    blurb: 'A warm electric keyboard for both hands, with room for six notes at a time.',
    how: 'Gospel chords are played with every finger. On a synth with four or six voices, the next chord cuts off the last one’s ring. Here a six-note chord still leaves two voices for the notes that walk between chords. The tone is plain so that the harmony stays clear.',
    bpm: 72,
    riff: beatRiff(
      'C2+G2+E3+B3+D4+G4*1.5 A3+C4*0.5 E2+B2+G#3+D4+F4+B4*1.5 G#3+B3*0.5 A2+E3+C4+E4+G4+C5*1.5 G3+C4*0.5 D2+A2+F#3+C4+E4+A4*1 G2+D3+F3+A3+B3+E4*1'
    ),
    steps: [
      {
        title: 'A tine and its chime',
        module: 'osc',
        why: 'A triangle for the body and a quieter one an octave up. Both LEVELs are low, to leave room for six notes.',
        set: {
          'osc1.saw': false,
          'osc1.tri': true,
          'osc1.level': 4,
          'osc2.freq': 7.5,
          'osc2.saw': false,
          'osc2.tri': true,
          'osc2.level': 1.8,
        },
        listen: 'a small, round tone.',
      },
      {
        title: 'Struck keys',
        module: 'amp',
        why: 'A slow fall to a low sustain, and a release long enough to join one chord to the next.',
        set: { 'aenv.decay': 7.4, 'aenv.sustain': 2, 'aenv.release': 5.4 },
        listen: 'chords that lean on each other.',
      },
      {
        title: 'Clear at the front',
        module: 'filter',
        why: 'The envelope opens the filter a little at the strike. KEYBOARD at full keeps the top notes clear over a heavy left hand.',
        set: {
          'vcf.cutoff': 4.8,
          'vcf.env': 1.8,
          'vcf.kbd': 'full',
          'fenv.decay': 5.6,
          'fenv.sustain': 2,
        },
        listen: 'every note of a six-note chord, not a blur.',
      },
    ],
    context: {
      'osc1.level': 'In this sound: low, so that six notes do not swamp the filter.',
      'vcf.kbd': 'In this sound: it keeps the right hand clear.',
    },
    tweaks: [
      {
        id: 'osc2.level',
        try: 'Set to 0, then 4',
        hear: 'At 0 it is all wood. At 4 the chime takes over.',
      },
      {
        id: 'vcf.env',
        try: 'Raise to +3.5',
        hear: 'The keys are hit harder.',
      },
    ],
  },
  {
    id: 'p8-six-wave-wall',
    name: 'Six-Wave Wall',
    ref: 'Every wave switch down on both oscillators, under big stadium chords',
    artist: 'Stadium rock',
    tags: ['brass', 'stacked waves', 'rock'],
    level: 3,
    blurb: 'Six waves a voice and five notes a chord: thirty waves at once.',
    how: 'The wave switches add up. With sawtooth, triangle and pulse down on both oscillators each voice has six waves, and a five-note chord has thirty. The pulse fills in what the sawtooth leaves thin and the triangle holds up the bottom.',
    bpm: 116,
    riff: beatRiff(
      'A2+E3+A3+C#4+E4*1.5~1.2 A2+E3+A3+C#4+E4*0.5~0.3 G2+D3+G3+B3+D4*1.5~1.2 D3+A3+D4+F#4+A4*2.5~2.2 E3+B3+E4+G#4+B4*2~1.6'
    ),
    steps: [
      {
        title: 'Three waves on OSC A',
        module: 'osc',
        why: 'Put all three switches down. LEVEL comes down too, since three waves are louder than one.',
        set: {
          'osc1.saw': true,
          'osc1.tri': true,
          'osc1.pulse': true,
          'osc1.pw': 4,
          'osc1.level': 2.6,
        },
        listen: 'flick the switches one at a time to hear what each adds.',
      },
      {
        title: 'And three on OSC B',
        module: 'osc',
        why: 'The same again, a few cents sharp and with a narrower pulse.',
        set: {
          'osc2.saw': true,
          'osc2.tri': true,
          'osc2.pulse': true,
          'osc2.pw': 3,
          'osc2.fine': 0.8,
          'osc2.level': 2.4,
        },
        listen: 'a slow churn, thicker than any two waves.',
      },
      {
        title: 'Push it out',
        module: 'filter',
        why: 'A brass envelope that stays fairly open. KEYBOARD at 1/2 lets higher notes stay a little brighter.',
        set: {
          'vcf.cutoff': 4.8,
          'vcf.kbd': 'half',
          'vcf.env': 2.4,
          'fenv.attack': 2,
          'fenv.decay': 6,
          'fenv.sustain': 5,
        },
        listen: 'the chord leaning forward.',
      },
      {
        title: 'Let go slowly',
        module: 'amp',
        why: 'A medium release, for the size of the room.',
        set: { 'aenv.attack': 1, 'aenv.release': 4.8 },
        listen: 'the end of each chord hanging for a moment.',
      },
    ],
    context: {
      'osc1.pulse': 'In this sound: one of three waves on OSC A.',
      'osc2.tri': 'In this sound: it holds up the bottom.',
    },
    tweaks: [
      {
        id: 'osc2.fine',
        try: 'Set to 0, then 2',
        hear: 'At 0 the wall stands still. At 2 it sways and starts to sour.',
      },
      {
        id: 'vcf.cutoff',
        try: 'Raise to 6.5',
        hear: 'All six waves in full light.',
      },
    ],
  },
  // ── Poly-Mod and sync on whole chords ──
  {
    id: 'p8-tearing-chords',
    name: 'Tearing Chords',
    ref: 'Open fifths and fourths with the sync sweep of a rock lead on every note',
    artist: '1980s rock',
    tags: ['keys', 'sync', 'rock'],
    level: 3,
    blurb: 'The screaming sync lead, played as chords.',
    how: 'Most synths that can sweep sync play one note at a time. Poly-Mod is inside every voice, so each note of a chord tears by itself. OSC B holds the notes and is heard underneath, or the chord would be hard to follow through the noise.',
    bpm: 126,
    riff: beatRiff(
      'E3+B3+E4*0.75~0.5 E3+B3+E4*0.75~0.5 G3+D4+G4*1~0.7 A3+E4+A4*1.5~1.3 E3+B3+E4*0.75~0.5 E3+B3+E4*0.75~0.5 D3+A3+D4*1~0.7 E3+B3+E4*1.5~1.3'
    ),
    steps: [
      {
        title: 'Lock A to B',
        module: 'osc',
        why: 'SYNC makes OSC A start again with every cycle of OSC B. A is set an octave up, and B is turned up enough to carry the notes.',
        set: { 'osc1.sync': true, 'osc1.freq': 7.5, 'osc1.level': 5, 'osc2.level': 3.5 },
        listen: 'a harder octave, still in tune.',
      },
      {
        title: 'Sweep it',
        module: 'mod',
        why: 'Poly-Mod’s FIL ENV drags OSC A’s pitch down as the envelope falls. With SYNC on that changes the tone and not the note.',
        set: {
          'pmod.env': 2.2,
          'pmod.freqA': true,
          'fenv.decay': 5.6,
          'fenv.sustain': 1,
          'fenv.release': 4.5,
        },
        listen: 'a tear down through every chord.',
      },
      {
        title: 'Stay in the way',
        module: 'filter',
        why: 'The filter is open and has no envelope of its own, to leave the sweep to the sync. KEYBOARD at 1/2 lets higher notes stay a little brighter.',
        set: { 'vcf.cutoff': 6.8, 'vcf.res': 1, 'vcf.kbd': 'half' },
        listen: 'all of the tear, with only the fizz taken off.',
      },
      {
        title: 'Clean stops',
        module: 'amp',
        why: 'A short release keeps the rhythm.',
        set: { 'aenv.release': 3.2 },
        listen: 'gaps you could clap in.',
      },
    ],
    context: {
      'pmod.env': 'In this sound: how far each chord tears.',
      'osc2.level': 'In this sound: OSC B carries the notes under the noise.',
    },
    tweaks: [
      {
        id: 'pmod.env',
        try: 'Set to 1, then 3.5',
        hear: 'At 1 a small snarl. At 3.5 the chord rips from top to bottom.',
      },
      {
        id: 'fenv.decay',
        try: 'Raise to 7.5',
        hear: 'The sweep takes the whole chord to come down.',
      },
    ],
  },
  {
    id: 'p8-gravel-organ',
    name: 'Gravel Organ',
    ref: 'A hollow organ with OSC B grinding the filter, as if through a torn speaker',
    artist: 'Garage rock',
    tags: ['keys', 'poly-mod', 'organ', 'rock'],
    level: 3,
    blurb: 'A cheap organ through a broken amplifier, with no amplifier.',
    how: 'OSC B sounds an octave below OSC A and, through Poly-Mod, shakes the filter once for every cycle of its own wave. Being an octave apart, the grit stays in tune with each note, so chords growl and are not muddied.',
    bpm: 112,
    riff: beatRiff(
      'A3+C4+E4*1~0.8 A3+C4+E4*0.5~0.3 G3+C4+E4*1~0.8 A3+C4+E4*0.5~0.3 F3+A3+D4*1~0.8',
      '-*3 A4*0.5~0.4 G4*0.5~0.4'
    ),
    steps: [
      {
        title: 'Two hollow waves',
        module: 'osc',
        why: 'A square wave on OSC A, and a pulse on OSC B an octave down.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc1.level': 5,
          'osc2.freq': 2.5,
          'osc2.saw': false,
          'osc2.pulse': true,
          'osc2.pw': 3,
          'osc2.level': 2.5,
        },
        listen: 'a plain, hollow organ.',
      },
      {
        title: 'Tear the speaker',
        module: 'mod',
        why: 'Poly-Mod sends OSC B to the filter. A pulse wave slams it between two settings about a hundred times a second.',
        set: { 'pmod.oscb': 3.2, 'pmod.filter': true },
        listen: 'grit on every note, and no change of pitch.',
      },
      {
        title: 'Find the growl',
        module: 'filter',
        why: 'The cutoff has to sit low enough for the shaking to be heard. Some resonance gives it a throat.',
        set: { 'vcf.cutoff': 4.6, 'vcf.res': 3, 'vcf.kbd': 'full' },
        listen: 'turn CUTOFF up and down: the gravel is only in the middle.',
      },
      {
        title: 'On and off like an organ',
        module: 'amp',
        why: 'Full sustain and hardly any release.',
        set: { 'aenv.release': 2 },
        listen: 'notes that stop when you do.',
      },
    ],
    context: {
      'pmod.oscb': 'In this sound: how torn the speaker is.',
      'vcf.cutoff': 'In this sound: where the growl sits.',
    },
    tweaks: [
      {
        id: 'pmod.oscb',
        try: 'Set to 0, then 5',
        hear: 'At 0 the organ is clean. At 5 it is mostly gravel.',
      },
      {
        id: 'vcf.cutoff',
        try: 'Sweep from 3 to 7',
        hear: 'The growl opens its mouth and shuts it again.',
      },
    ],
  },
];
