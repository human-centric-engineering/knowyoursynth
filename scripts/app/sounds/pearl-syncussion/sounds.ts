/**
 * The Syncussion SY-1's library sounds, as specs for `lesson-writer.ts`: converted from its JSON (t-355), and written
 * here from now on. After an edit, write the library again and run its check:
 *
 *   npx tsx scripts/app/sounds/write.ts pearl-syncussion
 *   npm run check:synths -- pearl-syncussion --compare
 *
 * See `.context/app/sound-specs.md`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';

export const SOUNDS: SoundSpec[] = [
  {
    id: 'disco-toms',
    name: 'Disco Toms',
    ref: 'Two tuned drums that fall in pitch as they ring, the synth-tom “pew” of late-1970s disco',
    artist: 'Disco-era synth drums',
    tags: ['perc', 'disco', '70s'],
    level: 1,
    blurb: 'Two tuned toms that fall in pitch as they ring, the “pew” of a 1979 dance record.',
    how: 'Each channel is one oscillator struck by a key and sweeping down from where it is struck. A falling pitch over a third of a second is what the ear hears as a synth tom rather than a note. Channel 2 is tuned higher, so the fill moves between two drums.',
    bpm: 116,
    riff: [
      [0, 48, 0.25],
      [0.5, 48, 0.25],
      [1, 72, 0.25],
      [1.5, 48, 0.25],
      [2, 72, 0.25],
      [2.5, 48, 0.25],
      [3, 72, 0.25],
      [3.25, 48, 0.25],
      [3.5, 72, 0.25],
    ],
    steps: [
      {
        title: 'One oscillator, tuned low',
        module: 'osc',
        why: 'OSC MODE starts at A, one oscillator, the classic drum-synth sound. TUNE sets the pitch the drum is struck at.',
        set: {
          'ch1.tune': 3.5,
          'ch1.sweep': 'down',
        },
        notes: {
          'ch1.tune':
            'a floor tom. The keys below middle C strike channel 1 at this pitch whichever key you press.',
        },
        listen:
          'a short, dull knock. It is still a click of a drum; the next steps give it length and its fall.',
      },
      {
        title: 'Let it ring',
        module: 'env',
        why: 'DECAY sets how long the drum rings, and the same decay closes the filter as it fades.',
        set: {
          'ch1.decay': 6.5,
          'ch1.width': 3,
        },
        notes: {
          'ch1.decay': 'long enough to hear the pitch move.',
          'ch1.width':
            'the strike opens the filter almost two octaves above TUNE and it falls back as the drum dies, a soft attack rather than a crack.',
        },
        listen:
          'a round tone with a little brightness at the front. Play some keys softly: a gentle hit is quieter and duller, as on a pad.',
      },
      {
        title: 'The falling sweep',
        module: 'mod',
        why: 'SWEEP is already DOWN: every strike starts at TUNE and slides down by RANGE at SPEED. This fall is the sound of the Syncussion.',
        set: {
          'ch1.sweepSpeed': 4,
          'ch1.sweepRange': 3.5,
        },
        notes: {
          'ch1.sweepSpeed': 'the time the fall takes. Slower is a lazy “peeew”, faster a thump.',
          'ch1.sweepRange': 'a fall of just over an octave.',
        },
        listen:
          'each hit dropping in pitch as it fades. Set SWEEP to OFF and the tom turns into a plain knock.',
      },
      {
        title: 'A second, higher tom',
        module: 'osc',
        why: 'Channel 2 is a whole second drum, played from middle C up. Set it like channel 1, a little higher.',
        set: {
          'ch2.tune': 5,
          'ch2.decay': 6,
          'ch2.width': 3,
          'ch2.sweepSpeed': 4,
          'ch2.sweepRange': 3.5,
          'ch2.sweep': 'down',
        },
        notes: {
          'ch2.width': 'a rack tom, a little shorter.',
          'ch2.sweepSpeed': 'the same fall.',
        },
        listen: 'the fill moving between a low and a high tom.',
      },
    ],
    context: {
      'ch1.sweepRange': 'In this sound: how far each tom falls. More is a deeper “pew”.',
      'ch1.tune': 'In this sound: the pitch of the low tom.',
    },
    tweaks: [
      {
        id: 'ch1.sweepSpeed',
        try: 'Move between 2 and 7',
        hear: 'From a long, lazy fall to a short thump.',
      },
      {
        id: 'ch1.sweep',
        try: 'Switch to UP',
        hear: 'The toms rise instead of fall, an odd, questioning sound.',
      },
    ],
  },
  {
    id: 'laser-zap',
    name: 'Laser Zap',
    ref: 'A high strike diving three octaves like a falling whistle, the laser shot of space disco',
    artist: 'Disco-era synth drums',
    tags: ['fx', 'disco', '70s'],
    level: 1,
    blurb: 'A high strike that dives three octaves, the ray-gun effect of late-1970s dance floors.',
    how: 'The pitch starts high and the sweep drags it down a long way, slowly enough to follow. With little filter movement the tone stays pure, so the ear hears a falling whistle rather than a drum.',
    bpm: 120,
    riff: [
      [0, 72, 0.25],
      [1.5, 72, 0.25],
      [2, 72, 0.25],
      [3, 72, 0.25],
    ],
    steps: [
      {
        title: 'Strike it high',
        module: 'osc',
        why: 'A laser starts where a tom would be a bell.',
        set: {
          'ch2.tune': 9,
          'ch2.sweep': 'down',
        },
        notes: {
          'ch2.tune': 'high and piercing.',
        },
        listen: 'a short high ping on the keys from middle C up.',
      },
      {
        title: 'A long, deep dive',
        module: 'mod',
        why: 'SWEEP is DOWN. Make the fall long and wide.',
        set: {
          'ch2.sweepRange': 10,
          'ch2.sweepSpeed': 3,
          'ch1.sweep': 'down',
        },
        notes: {
          'ch2.sweepRange': 'three octaves, the whole range.',
          'ch2.sweepSpeed': 'slow enough to hear the whole dive.',
        },
        listen: 'a “pyeeew” falling right down.',
      },
      {
        title: 'Let it ring, keep it pure',
        module: 'env',
        why: 'DECAY has to outlast the dive, and a narrow WIDTH keeps the tone a clean whistle.',
        set: {
          'ch2.decay': 7.5,
          'ch2.width': 2,
        },
        notes: {
          'ch2.decay': 'the shot rings through its fall.',
          'ch2.width': 'only a little brightness on the strike.',
        },
        listen: 'the full laser. Raise WIDTH and it gains a harsher, buzzier edge.',
      },
    ],
    context: {
      'ch2.sweepRange': 'In this sound: how far the laser dives.',
      'ch2.sweepSpeed': 'In this sound: how long the dive takes.',
    },
    tweaks: [
      {
        id: 'ch2.sweepSpeed',
        try: 'Move between 1 and 6',
        hear: 'From a slow, sinking siren to a quick zap.',
      },
      {
        id: 'ch2.sweep',
        try: 'Switch to UP',
        hear: 'A rising blip, the sound of a power-up.',
      },
    ],
  },
  {
    id: 'fm-bell',
    name: 'Metal Bell',
    ref: 'The Syncussion’s metallic mode',
    artist: 'Pearl Syncussion',
    tags: ['perc', 'experimental', '70s'],
    level: 2,
    blurb: 'A clangorous struck bell, the inharmonic ring of one oscillator bending another.',
    how: 'In mode B oscillator 1 is not heard: it bends the pitch of oscillator 2 hundreds of times a second (frequency modulation). That adds partials that do not line up with the pitch, which the ear hears as metal. A long decay and no sweep let it ring like a bell.',
    bpm: 90,
    riff: [
      [0, 72, 0.25, 0.9],
      [1.5, 72, 0.25, 0.9],
      [2.5, 72, 0.25, 0.5],
      [3, 72, 0.25, 0.9],
    ],
    steps: [
      {
        title: 'Switch to FM',
        module: 'osc',
        why: 'OSC MODE B: oscillator 1 frequency-modulates oscillator 2, and only oscillator 2 is heard.',
        set: {
          'ch2.mode': 'B',
          'ch2.tune': 6,
        },
        notes: {
          'ch2.mode': 'the tone turns hard and metallic at once.',
          'ch2.tune': 'a mid bell.',
        },
        listen:
          'a clang instead of a knock. Turn OSC MODE back to A to hear the plain oscillator again.',
      },
      {
        title: 'Hold the pitch',
        module: 'mod',
        why: 'A bell does not fall in pitch, so turn the sweep off.',
        set: {
          'ch2.sweep': 'off',
          'ch1.sweep': 'down',
        },
        listen: 'a steady, ringing pitch.',
      },
      {
        title: 'Let it ring bright',
        module: 'env',
        why: '',
        set: {
          'ch2.decay': 8.5,
          'ch2.width': 5,
        },
        notes: {
          'ch2.decay': 'a full second of ring.',
          'ch2.width':
            'the strike opens the filter three octaves, so the clang is bright, then mellows as it dies.',
        },
        listen:
          'the brightness fading while the bell keeps ringing. The soft hit in the riff is darker as well as quieter.',
      },
    ],
    context: {
      'ch2.mode': 'In this sound: B, the FM mode that makes it metallic.',
      'ch2.width': 'In this sound: how bright the bell is when struck.',
    },
    tweaks: [
      {
        id: 'ch2.tune',
        try: 'Move between 4 and 8',
        hear: 'The bell changes character, not just pitch: the clashing partials move against each other.',
      },
      {
        id: 'ch2.mode',
        try: 'Try E',
        hear: 'Noise joins the FM, like a struck sheet of thin metal.',
      },
    ],
  },
  {
    id: 'two-channel-snare',
    name: 'Two-Channel Snare',
    ref: 'A tuned body on one channel and a burst of noise on the other, struck together into an 808-like snare',
    artist: 'Pearl Syncussion',
    tags: ['perc', 'electro', '80s'],
    level: 2,
    blurb:
      'A snare built from two drums struck together: a tuned body on channel 1 and a burst of noise on channel 2.',
    how: 'A real snare is a drum skin and a rattle of wires. Here channel 1 is the skin, one oscillator with a quick pitch drop, and channel 2 in mode F is the wires, filtered noise. Struck together, from two keys at once, they read as one drum.',
    bpm: 100,
    riff: [
      [1, 48, 0.25],
      [1, 72, 0.25],
      [3, 48, 0.25],
      [3, 72, 0.25],
      [3.75, 72, 0.2, 0.4],
    ],
    steps: [
      {
        title: 'The body: a short, tuned knock',
        module: 'osc',
        why: 'Channel 1 is the drum skin.',
        set: {
          'ch1.tune': 4.5,
          'ch1.decay': 4.5,
          'ch1.sweep': 'down',
        },
        notes: {
          'ch1.tune': 'the snare’s note.',
          'ch1.decay': 'short, a knock not a tom.',
        },
        listen: 'a woody tock on the keys below middle C.',
      },
      {
        title: 'A quick drop on the body',
        module: 'mod',
        why: 'A fast, small sweep gives the skin its snap.',
        set: {
          'ch1.sweepSpeed': 7,
          'ch1.sweepRange': 2,
        },
        notes: {
          'ch1.sweepSpeed': 'a fifth down, very fast.',
        },
        listen: 'a tighter, punchier tock.',
      },
      {
        title: 'The wires: noise on channel 2',
        module: 'osc',
        why: 'OSC MODE F is noise alone. TUNE still sets the filter, so here it sets the noise’s colour.',
        set: {
          'ch2.mode': 'F',
          'ch2.tune': 7.5,
          'ch2.width': 6,
          'ch2.decay': 5,
          'ch2.sweep': 'down',
        },
        notes: {
          'ch2.tune': 'the filter sits about an octave above that, a mid hiss.',
          'ch2.decay': 'a bright burst that dies quickly.',
        },
        listen:
          'the two together on each beat. The riff strikes both channels at once, a key below middle C and one above.',
      },
    ],
    context: {
      'ch2.mode': 'In this sound: F, noise only, the snare wires.',
      'ch1.decay': 'In this sound: the length of the drum body.',
    },
    tweaks: [
      {
        id: 'ch2.decay',
        try: 'Move between 3.5 and 7',
        hear: 'From a tight electro snare to a long, washy one.',
      },
      {
        id: 'ch2.output',
        try: 'Pull down to 5',
        hear: 'Less rattle, more of the tuned body: a rimshot rather than a snare.',
      },
    ],
  },
  {
    id: 'robot-chatter',
    name: 'Robot Chatter',
    ref: 'The random-bleep sound of late-1970s sci-fi',
    artist: 'Pearl Syncussion',
    tags: ['fx', 'experimental', '70s'],
    level: 2,
    blurb:
      'A metallic voice that jumps to a new random pitch a dozen times a second while it rings.',
    how: 'The sample and hold picks a random pitch at the LFO speed and holds it until the next one. Over a struck FM tone with a long decay it sounds like a machine talking to itself. It works with the LFO wave switched off, because it uses only the LFO’s speed.',
    bpm: 110,
    riff: [
      [0, 48, 0.5],
      [1, 48, 0.5],
      [2, 48, 0.5],
      [3, 48, 0.5],
    ],
    steps: [
      {
        title: 'A ringing FM tone',
        module: 'osc',
        why: 'Channel 1 SWEEP OFF, so the pitch only moves where the sample and hold puts it.',
        set: {
          'ch1.mode': 'B',
          'ch1.tune': 5.5,
          'ch1.sweep': 'off',
        },
        notes: {
          'ch1.mode': 'the metallic FM mode.',
        },
        listen: 'a steady clang below middle C.',
      },
      {
        title: 'Ring long enough to talk',
        module: 'env',
        why: '',
        set: {
          'ch1.decay': 7,
        },
        listen: 'each hit ringing on through the beat.',
      },
      {
        title: 'Switch on the sample and hold',
        module: 'lfo',
        why: 'S/H takes a new random pitch at LFO SPEED, by up to LFO DEPTH. The LFO WAVE switch stays OFF.',
        set: {
          'ch1.sh': true,
          'ch1.lfoSpeed': 7,
          'ch1.lfoDepth': 6,
          'ch2.sweep': 'down',
        },
        notes: {
          'ch1.lfoSpeed': 'twelve new pitches a second.',
          'ch1.lfoDepth': 'up to a third either way.',
        },
        listen:
          'the chatter. Slow the LFO SPEED right down and it becomes a random melody instead.',
      },
    ],
    context: {
      'ch1.sh': 'In this sound: on, the random pitch steps.',
      'ch1.lfoSpeed': 'In this sound: how fast the robot chatters.',
    },
    tweaks: [
      {
        id: 'ch1.lfoDepth',
        try: 'Move between 3 and 10',
        hear: 'From a nervous flutter to wild leaps across an octave.',
      },
      {
        id: 'ch1.lfoWave',
        try: 'Switch to the square',
        hear: 'The LFO’s trill adds to the random steps.',
      },
    ],
  },
  {
    id: 'struck-harder',
    name: 'Struck Harder',
    ref: 'The Syncussion’s touch-sensitive mode D',
    artist: 'Pearl Syncussion',
    tags: ['perc', 'experimental', '70s'],
    level: 3,
    blurb:
      'A two-tone drum whose pitch bend follows how hard each hit is, soft hits low and hard hits swooping.',
    how: 'Mode D mixes both oscillators and replaces the sweep with the strike itself: oscillator 1 bends by as much as the hit is hard, and oscillator 2 bends with the decay. Played with soft and hard notes, one drum gives a whole range of sounds, as it did from the pads.',
    bpm: 100,
    riff: [
      [0, 48, 0.4, 0.35],
      [0.5, 48, 0.4, 0.6],
      [1, 48, 0.4, 1],
      [2, 48, 0.4, 0.35],
      [2.5, 48, 0.4, 0.8],
      [3, 48, 0.4, 1],
      [3.5, 48, 0.3, 0.5],
    ],
    steps: [
      {
        title: 'Switch to mode D',
        module: 'osc',
        why: 'OSC MODE D mixes the two oscillators, and the SWEEP faders no longer do anything: the hit sets the sweep.',
        set: {
          'ch1.mode': 'D',
          'ch1.tune': 4,
          'ch1.sweep': 'down',
          'ch2.sweep': 'down',
        },
        listen: 'two tones, slightly apart, swooping up into pitch as they are struck.',
      },
      {
        title: 'Give the hits room',
        module: 'env',
        why: '',
        set: {
          'ch1.decay': 6.5,
          'ch1.width': 5,
        },
        notes: {
          'ch1.width':
            'hard hits are brighter as well as louder, because the hit also sets how far the decay opens the filter.',
        },
        listen:
          'the riff’s soft and hard notes. Soft ones are quiet thuds; the hard ones on the beat swoop and crack.',
      },
    ],
    context: {
      'ch1.mode': 'In this sound: D, where how hard you hit sets the sweep.',
    },
    tweaks: [
      {
        id: 'ch1.tune',
        try: 'Move between 2 and 6',
        hear: 'The swoop keeps its shape at any pitch, from a deep boom to a tight ping.',
      },
    ],
  },
];
