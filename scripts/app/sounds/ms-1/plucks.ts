/**
 * The MS-1's plucks and drums (`f-library-blueprint` t-521): sounds that are struck, where touch, the accent and filter
 * FM say how hard and on what. Their songs are in `songs.ts`, their effects in `effects.ts`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import {
  adsr,
  arp,
  fm,
  harmonic,
  lfoAt,
  mix,
  patch,
  struck,
  TOUCH,
  vcf,
} from '@/scripts/app/sounds/ms-1/kit';
import { beatRiff, riffLine as line } from '@/scripts/app/sounds/riff-songs';
import { clock, step, turn } from '@/scripts/app/sounds/sh-101/kit';

export const PLUCKS: SoundSpec[] = [
  {
    id: 'ms1-bottle-top-mbira',
    name: 'Bottle-Top Mbira',
    ref: 'The mbira, a Zimbabwean thumb piano, with bottle tops fixed to it so that it buzzes',
    artist: 'Mbira music',
    tags: ['pluck', 'fm', 'acoustic'],
    level: 2,
    blurb: 'A soft metal note, and a rattle that is meant to be there.',
    how: 'Bottle tops and shells are put on an mbira on purpose. The buzz is part of the sound, and players miss it if it is gone. The clean metal tongue here is the triangle. The rattle is filter FM from the pulse, and it follows each note as the real one does. The envelope opens the filter only at the start, so the rattle dies first and the note is left alone at the end.',
    bpm: 116,
    riff: line(
      'G3 . D4 .',
      'B3 G4 . D4',
      'E3 . C4 .',
      'G3 E4 . C4',
      'G3 . D4 .',
      'B3 G4 . D4',
      'F#3 . C4 .',
      'A3 D4 . F#4'
    ),
    steps: [
      step(
        'A metal tongue',
        'mixer',
        'Triangle, with a little sawtooth for the rattle to work on.',
        mix({ tri: 9, saw: 3 })
      ),
      step('A thumb', 'env', 'A quick start, no sustain, and a short ring.', adsr(0, 0.35, 0, 0.3)),
      step(
        'A gourd',
        'filter',
        'Part-closed, following the keys, with ENV to open the front.',
        vcf(480, 2.5, 3.5, 7)
      ),
      step(
        'Bottle tops',
        'mod',
        'FM SOURCE on the pulse.',
        { ...fm('pulse', 5.8), 'vco.pwm_mode': 'man', 'vco.pw': 4 },
        'a buzz at the front of each note, gone before the note is.'
      ),
    ],
    context: { 'vcf.fm_amount': 'In this sound: how many bottle tops there are.' },
    tweaks: [
      turn('vcf.fm_amount', 'Lower FM AMOUNT to 0', 'Clean, and somehow less alive.'),
      turn('env.decay', 'Ride D from 5 up to 7', 'Longer tongues, in a bigger gourd.'),
    ],
  },
  {
    id: 'ms1-screw-in-the-strings',
    name: 'A Screw in the Strings',
    ref: 'The prepared piano, with bolts and rubber wedged between its strings',
    artist: 'Prepared piano',
    tags: ['pluck', 'lfo', 'metallic'],
    level: 3,
    blurb: 'A respectable piano with a pocketful of hardware in it.',
    how: 'A bolt between two strings makes them clang at pitches that are not the key’s. A fast LFO on the pitch does the same: it adds tones a fixed distance either side of each harmonic. The distance does not change with the key, so some notes come out as gongs and some as thuds, as they do on a real prepared piano where each string has its own bolt. VELOCITY opens the filter, so a hard blow shows more of the metal.',
    bpm: 88,
    riff: struck(
      line(
        'C3 . G3 .',
        'D#4 . . C3',
        '. F#3 . .',
        'A#3:2 . G3 .',
        'C3 . G#3 .',
        'D4 . . C3',
        '. B2 . .',
        'F3:2 . D#3 .'
      ),
      '8473 6 74 8574 8 63'
    ),
    steps: [
      step('Strings', 'mixer', 'Triangle and pulse.', {
        ...mix({ tri: 8, pulse: 6 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 4,
      }),
      step('Hammers', 'env', 'No sustain, a longish fade.', adsr(0, 0.5, 0, 0.2)),
      patch('The weight of the hand', 'VELOCITY into VCF CV.', TOUCH, vcf(300, 2, 1.5, 4)),
      step(
        'Bolts',
        'lfo',
        'LFO RATE on H at 83 a second, on the pitch.',
        { ...lfoAt(83), 'mod.waveform': 'triangle', 'vco.mod': 4.2 },
        'a different clang on each key.'
      ),
    ],
    context: { 'lfo.rate': 'In this sound: which bolts you used.' },
    tweaks: [
      turn('lfo.rate', 'Move LFO/CLK RATE between 8.5 and 10', 'The piano is prepared again.'),
      turn('vco.mod', 'Lower VCO MOD to 0', 'The tuner has been.'),
    ],
  },
  {
    id: 'ms1-tines',
    name: 'Tines',
    ref: 'The electric pianos of 1970s soul, whose thin metal tines bark when struck hard',
    artist: 'Soul',
    tags: ['pluck', 'velocity', 'keys'],
    level: 2,
    blurb: 'Round when you are kind to it. It barks when you are not.',
    how: 'An electric piano hits a thin metal rod beside a pickup. Gently, it is almost a pure tone. Hard, the rod swings too close and the tone turns to a bark. The triangle is the gentle part. A narrow pulse has all the bark, but the filter hides it until VELOCITY opens up. The riff is a phrase of single notes with both sorts in it, since the MS-1 can only play one at a time.',
    bpm: 84,
    riff: struck(
      line(
        'D4:2 . F4 A4',
        '. C5:2 . A4',
        'G4:2 . F4 .',
        'D4:3 . . C4',
        'A#3:2 . D4 F4',
        '. A4:2 . G4',
        'F4:2 . E4 .',
        'C#4:3 . . A3'
      ),
      '634 85 63 74 634 85 63 82'
    ),
    steps: [
      step('Rod and bark', 'mixer', 'Triangle up, with a narrow pulse behind it.', {
        ...mix({ tri: 10, pulse: 5 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 7,
      }),
      step('Hide the bark', 'filter', 'FREQ low, moving with the keys.', vcf(170, 1.5, 2, 8)),
      patch(
        'Let it out by touch',
        'VELOCITY into VCF CV.',
        TOUCH,
        undefined,
        'round notes and barking ones, by strength alone.'
      ),
      step(
        'A long ring',
        'env',
        'It fades while you hold it, and stops when you let go.',
        adsr(0, 1.1, 0, 0.16)
      ),
    ],
    context: { 'mix.pulse': 'In this sound: the bark, waiting behind the filter.' },
    tweaks: [
      turn('mix.pulse', 'Raise PULSE to 9', 'A badly adjusted one, and some prefer it.'),
      turn('vcf.freq', 'Raise FREQ to 7', 'It barks at everything.'),
    ],
  },
  {
    id: 'ms1-dulcimer-bounce',
    name: 'Bouncing Hammers',
    ref: 'The hammered dulcimer, whose light sticks bounce on the string, each bounce softer than the last',
    artist: 'Appalachian folk',
    tags: ['pluck', 'velocity', 'folk'],
    level: 1,
    blurb: 'Drop the stick and let it do some of the work.',
    how: 'A dulcimer player can let a hammer fall and bounce, so one stroke gives three or four notes that fade away. With VELOCITY on the filter the later ones are darker, which is how the ear knows they are bounces and not strokes. Look at the strengths in the riff: eight, five, three, then a new stroke. Played all at eight it would be a machine gun.',
    bpm: 120,
    riff: struck(
      line(
        'D4 D4 D4 A4',
        'A4 A4 F#4 F#4',
        'G4 G4 G4 B4',
        'B4 B4 A4 A4',
        'F#4 F#4 F#4 D5',
        'D5 D5 A4 A4',
        'E4 E4 E4 C#4',
        'C#4 C#4 A3 A3'
      ),
      '8538 5385 8538 5385 8538 5385 8538 5385'
    ),
    steps: [
      step('A pair of strings', 'mixer', 'Sawtooth and triangle.', mix({ saw: 7, tri: 6 })),
      step('Light sticks', 'env', 'A quick decay with some ring after it.', adsr(0, 0.25, 0, 0.35)),
      patch(
        'Each bounce is weaker',
        'VELOCITY into VCF CV.',
        TOUCH,
        vcf(260, 2, 2, 6),
        'groups of notes falling away: strong, less, least.'
      ),
    ],
    context: { 'vcf.freq': 'In this sound: how clearly you hear the last bounce.' },
    tweaks: [
      turn('vcf.freq', 'Lower FREQ to 3', 'The last bounce is only a tap.'),
      turn('env.release', 'Raise R to 7.5', 'Nobody has damped the strings.'),
    ],
  },
  {
    id: 'ms1-ice-bells',
    name: 'Ice Bells',
    ref: 'High triangle notes with a trace of a 120 Hz LFO on the pitch',
    artist: 'Ambient',
    tags: ['pluck', 'lfo', 'bells'],
    level: 1,
    blurb: 'Small, cold and very clear.',
    how: 'The fast LFO usually makes something ugly. Play high enough, with little enough of it, and it is lovely. The new tones it adds are only 120 cycles away from the note, and up here that is less than a couple of semitones. So they do not clang. They crowd in close and beat, like frost on the edge of the sound. The same setting two octaves lower would be a dustbin lid.',
    bpm: 72,
    riff: line(
      'E4 . B4 .',
      '. . G4 .',
      'F#4:2 . . D5',
      '. . . .',
      'E4 . C5 .',
      '. . B4 .',
      'A4:2 . . F#4',
      '. . D4 .'
    ),
    steps: [
      step('High and pure', 'osc', 'The triangle alone, with RANGE at 2′: two octaves up.', {
        ...mix({ tri: 9 }),
        'vco.range': '2',
      }),
      step('Struck, and left', 'env', 'No sustain and a long fade.', adsr(0, 1.3, 0, 1.2)),
      step(
        'Frost',
        'lfo',
        'LFO RATE on H with the slider at 10, and a little VCO MOD.',
        { 'lfo.range': 'high', 'lfo.rate': 10, 'mod.waveform': 'triangle', 'vco.mod': 1.8 },
        'a shimmer very close to each note.'
      ),
      step('Clear air', 'filter', 'Fully open.', {
        'vcf.freq': 10,
        'vcf.res': 0,
        'vcf.env': 0,
        'vcf.kybd': 0,
      }),
    ],
    context: { 'vco.mod': 'In this sound: the frost. A little is plenty.' },
    tweaks: [
      turn('vco.mod', 'Raise VCO MOD to 4', 'The ice cracks.'),
      turn('vco.range', 'Turn RANGE to 8′', 'Not ice now. A dustbin lid.'),
    ],
  },
  {
    id: 'ms1-steel-pan',
    name: 'Steel Pan',
    ref: 'The steel pan of Trinidad, a tuned oil drum whose hard strokes flare into a second, higher note',
    artist: 'Calypso',
    tags: ['pluck', 'accent', 'triangle'],
    level: 2,
    blurb: 'Sunshine, from the bottom of an oil drum.',
    how: 'Each note on a pan is tuned with its octave beside it. A soft stroke brings out the low one, and a hard stroke wakes the other. Here RES is set to ring at the octave above, and KYBD at 10 keeps it there on every key. A plain note mostly hides it, and an accent throws the filter upwards through it, which is the flare. You can hear the pan tighten and relax.',
    bpm: 112,
    riff: line(
      'G4! . B4 D5',
      '. G4 . B4',
      'E4! . G4 C5',
      '. G4! . E4',
      'D4! . F#4 A4',
      '. C5 . A4',
      'B4! . A4 G4',
      '. D4! . F#4'
    ),
    steps: [
      step('A tuned dent', 'mixer', 'Triangle, with some pulse for the flare to find.', {
        ...mix({ tri: 9, pulse: 4 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 2,
      }),
      step('Its octave', 'filter', 'KYBD at 10 and RES up, with FREQ on the octave above.', {
        ...vcf(523, 6.5, 1, 10),
        'vcf.freq': harmonic(2),
      }),
      step('Rubber sticks', 'env', 'A quick decay with a short ring.', adsr(0.003, 0.3, 0, 0.2)),
      step(
        'Wake it',
        'mode',
        'ACCENT off. The hard notes are in the riff.',
        { 'kbd.accent': false },
        'a flare upwards on the hard strokes.'
      ),
    ],
    context: { 'vcf.res': 'In this sound: how well the pan was tuned.' },
    tweaks: [
      turn('vcf.res', 'Ride RES from 4 up to 8.5', 'Rust, then chrome.'),
      turn('kbd.accent', 'Press ACCENT', 'A whole band of show-offs.'),
    ],
  },
];

export const PERCUSSION: SoundSpec[] = [
  {
    id: 'ms1-wrist-hats',
    name: 'It Is All in the Wrist',
    ref: 'Shaker and hi-hat patterns, where every stroke is the same but for its weight',
    artist: 'House',
    tags: ['perc', 'accent', 'hats'],
    level: 1,
    blurb: 'Sixteen strokes to the bar, and only the hard ones have any teeth.',
    how: 'A drummer’s hats are not even. The hand comes down harder on some strokes, and that is what swings. Noise through a part-closed filter gives a soft “sh”, and an accent opens it to a “ts”. The hard strokes here are mostly off the beat. No pitch is involved, so any key will do, as long as you hit it like you mean it.',
    bpm: 122,
    riff: line(
      'C4 C4 C4! C4',
      'C4 C4 C4! C4',
      'C4 C4 C4! C4',
      'C4! C4 C4! C4!',
      'C4 C4 C4! C4',
      'C4 C4 C4! C4',
      'C4 C4! C4 C4',
      'C4! C4 C4! C4'
    ),
    steps: [
      step('Only noise', 'mixer', 'NOISE up and the rest down.', mix({ noise: 9 })),
      step('Tiny strokes', 'env', 'As short as a grain of rice.', adsr(0, 0.045, 0, 0.03)),
      step(
        'Shut the lid',
        'filter',
        'Low enough that a plain stroke is only a “sh”.',
        vcf(1900, 4, 0, 0)
      ),
      step('The wrist', 'mode', 'ACCENT off.', { 'kbd.accent': false }, '“sh sh ts sh”.'),
    ],
    context: { 'vcf.freq': 'In this sound: how soft a soft stroke is.' },
    tweaks: [
      turn('env.decay', 'Ride D from 3.6 up to 5', 'The hat opens a crack.'),
      turn('vcf.freq', 'Raise FREQ to 10', 'All teeth. It might be a machine.'),
    ],
  },
  {
    id: 'ms1-slap-and-tone',
    name: 'Slap and Tone',
    ref: 'The conga’s two main strokes: the open tone, and the slap with the fingers',
    artist: 'Afro-Cuban',
    tags: ['perc', 'accent', 'congas'],
    level: 2,
    blurb: 'Same drum, same place. The difference is in the hand.',
    how: 'An open tone is a round note with the drum’s own pitch. A slap is hit so the skin cracks. On the MS-1 the accent makes the second out of the first. The filter is ringing near the note, and an accent throws it an octave and a half up for an instant, taking a lick of noise with it. Tune the drums by playing different keys: a low one, a middle one and a high one is a set.',
    bpm: 104,
    riff: line(
      'C4! . C4 C4',
      '. G3 G3 .',
      'C4! . C4 .',
      'D4! D4 G3 G3',
      'C4! . C4 C4',
      '. G3 G3! .',
      'C4 C4! . C4',
      'D4! . G3 G3'
    ),
    steps: [
      step('Skin', 'mixer', 'Triangle, with a little noise.', mix({ tri: 8, noise: 2.5 })),
      step(
        'Shell',
        'filter',
        'RES high and KYBD at 10, so the ring is tuned with the note.',
        vcf(300, 7.5, 1, 10)
      ),
      step('Hand', 'env', 'Short, and no sustain.', adsr(0, 0.15, 0, 0.09)),
      step(
        'Slap or tone',
        'mode',
        'ACCENT off.',
        { 'kbd.accent': false },
        'cracks and round notes, from the same keys.'
      ),
    ],
    context: { 'vcf.res': 'In this sound: how tight the skin is.' },
    tweaks: [
      turn('env.decay', 'Ride D from 4 up to 6', 'A damped drum, then an open one.'),
      turn('mix.noise', 'Raise NOISE to 6', 'The skin is old.'),
    ],
  },
  {
    id: 'ms1-brushes',
    name: 'Brushes',
    ref: 'Wire brushes on a snare drum: a tap, and the sweeps between',
    artist: 'Jazz brushes',
    tags: ['perc', 'velocity', 'jazz'],
    level: 2,
    blurb: 'It is late, and the band is thinking of going home.',
    how: 'A drummer with brushes hardly leaves the skin. There are taps on two and four, and in between a stirring that you would miss only if it stopped. VELOCITY into the filter gives you all of that from one sound: a firm note opens the noise into a tap, and a light one keeps it down to a swish. A little attack takes the edge off, since a brush has no point to it.',
    bpm: 96,
    riff: struck(
      line(
        'C4:3 . . C4',
        'C4:2 . C4 C4',
        'C4:3 . . C4',
        'C4:2 . C4 .',
        'C4:3 . . C4',
        'C4:2 . C4 C4',
        'C4:2 . C4 C4',
        'C4:2 . C4 C4'
      ),
      '32 723 32 73 32 723 322 834'
    ),
    steps: [
      step('Wire', 'mixer', 'Noise only.', mix({ noise: 9 })),
      step(
        'On the skin',
        'filter',
        'FREQ low, with a little RES to make a drum of it.',
        vcf(420, 3, 0.5, 0)
      ),
      patch(
        'How hard you press',
        'VELOCITY into VCF CV.',
        TOUCH,
        undefined,
        'swishes, and a tap on two and four.'
      ),
      step(
        'Stir',
        'env',
        'A soft edge, and enough sustain for the long strokes.',
        adsr(0.02, 0.12, 3.5, 0.07)
      ),
    ],
    context: { 'env.attack': 'In this sound: brush or stick.' },
    tweaks: [
      turn('env.attack', 'Lower A to 0', 'Sticks, and the neighbours complain.'),
      turn('vcf.freq', 'Raise FREQ to 6.5', 'Thinner wire.'),
    ],
  },
  {
    id: 'ms1-dented-cowbell',
    name: 'Dented Cowbell',
    ref: 'The cowbell of go-go and funk, with a dent in it',
    artist: 'Go-go',
    tags: ['perc', 'fm', 'cowbell'],
    level: 1,
    blurb: 'Tonk. It has been dropped a few times.',
    how: 'A cowbell has two tones that do not agree, and a clank where they meet. A square through a resonant filter gives one of each: the note, and the ring of the filter. FM ties them together roughly, so you do not hear two notes but one piece of bent metal. Play one key and let the rhythm do the talking.',
    bpm: 98,
    riff: line(
      'A4 . . A4',
      '. . A4 .',
      'E4 . A4 A4',
      '. A4 . .',
      'A4 . . A4',
      '. . A4 .',
      'E4 . A4 .',
      'E4 E4 A4 .'
    ),
    steps: [
      step('Metal', 'mixer', 'A square wave.', {
        ...mix({ pulse: 9 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 1,
      }),
      step(
        'A second tone',
        'filter',
        'RES high, with FREQ away from the note.',
        vcf(1250, 7.5, 0.5, 0)
      ),
      step(
        'The dent',
        'mod',
        'FM SOURCE on the square an octave down.',
        fm('sub1', 5),
        'the two tones locked into one clank.'
      ),
      step('Tonk', 'env', 'Short.', adsr(0, 0.11, 0, 0.07)),
    ],
    context: { 'vcf.freq': 'In this sound: where the dent is.' },
    tweaks: [
      turn('vcf.freq', 'Move FREQ between 5 and 7.5', 'A drawer full of cowbells.'),
      turn('env.decay', 'Raise D to 6', 'It has been hung up properly.'),
    ],
  },
  {
    id: 'ms1-scrapyard-gong',
    name: 'Scrapyard Gong',
    ref: 'Sheet steel hung on a chain and struck, as in the metal percussion of 1980s industrial music',
    artist: 'Industrial music',
    tags: ['perc', 'lfo', 'metallic'],
    level: 2,
    blurb: 'Hit it and stand back. It has things to say.',
    how: 'A sheet of steel rings at dozens of pitches with no order to them. Two sources of clang get you close. The fast LFO bends the oscillator and spreads its tones out evenly. FM from the square two octaves down shakes the filter at a rate that does not match, and scatters them again. Low notes are best, since there is more room above them for the wreckage.',
    bpm: 70,
    riff: line(
      'C2:6 . . .',
      '. . . .',
      'F#2:4 . . .',
      '. . . .',
      'C2:4 . . .',
      'D#2:4 . . .',
      'A1:8 . . .',
      '. . . .'
    ),
    steps: [
      step('Steel', 'mixer', 'Triangle, pulse and a dusting of noise.', {
        ...mix({ tri: 8, pulse: 6, noise: 1 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 5,
      }),
      step('The blow', 'env', 'At once, then a very long fade.', adsr(0, 2.2, 0, 1.6)),
      step(
        'Spread it',
        'lfo',
        'LFO RATE on H at 77 a second, deep on the pitch.',
        { ...lfoAt(77), 'mod.waveform': 'triangle', 'vco.mod': 6.6 },
        'a clang with no note in it.'
      ),
      step('Scatter it', 'mod', 'FM SOURCE on the square two octaves down.', fm('sub2', 5.5)),
      step(
        'It darkens as it dies',
        'filter',
        'ENV opens it, and the fade closes it again.',
        vcf(420, 4, 4, 2)
      ),
    ],
    context: { 'vco.mod': 'In this sound: how thin the sheet is.' },
    tweaks: [
      turn('vco.mod', 'Lower VCO MOD to 3', 'A thick plate, with nearly a note in it.'),
      turn('vcf.env', 'Raise ENV to 6.5', 'Struck by someone larger.'),
    ],
  },
  {
    id: 'ms1-loose-wires',
    name: 'Loose Wires',
    ref: 'The wires under a snare drum, rattling after the stroke',
    artist: 'Breakbeat',
    tags: ['perc', 'lfo', 'snare'],
    level: 2,
    blurb: 'The snare is fine. It is the wires that want tightening.',
    how: 'Plain noise makes a snare that hisses. Real wires slap against the skin, many times over, as it shakes. A square wave from the LFO at 90 a second does the slapping: it throws the filter open and shut so the noise comes in quick flaps. The triangle underneath is the drum. On the lowest keys you can hear the two apart.',
    bpm: 136,
    riff: line(
      '. . . .',
      'C4 . . C4',
      '. C4 . .',
      'C4 . . .',
      '. . . .',
      'C4 . . C4',
      '. C4 . G3',
      'C4 . G3 G3'
    ),
    steps: [
      step('Drum and wires', 'mixer', 'Noise and the triangle.', mix({ noise: 9, tri: 7 })),
      step(
        'Slapping',
        'lfo',
        'WAVEFORM on Square, LFO RATE on H.',
        { ...lfoAt(90), 'mod.waveform': 'square', 'vcf.mod': 5.5 },
        'the hiss breaking into a rattle.'
      ),
      step(
        'A drum’s mouth',
        'filter',
        'Half-open, with a push at the front.',
        vcf(1300, 2.5, 2, 0)
      ),
      step('Crack', 'env', 'Short.', adsr(0, 0.16, 0, 0.12)),
    ],
    context: { 'vcf.mod': 'In this sound: how loose the wires are.' },
    tweaks: [
      turn('vcf.mod', 'Lower VCF MOD to 0', 'Somebody has tightened them.'),
      turn('lfo.rate', 'Lower LFO/CLK RATE to 7', 'So loose that you can count the slaps.'),
    ],
  },
  {
    id: 'ms1-drum-roll',
    name: 'Drum Roll, Please',
    ref: 'The circus drum roll, from one key held down',
    artist: 'Circus band',
    tags: ['perc', 'gated', 'snare'],
    level: 1,
    blurb: 'Hold the key. Hold it. Now let go, and hope he lands.',
    how: 'Nobody has to play a roll here. With the envelope’s switch on LFO the strokes come by themselves for as long as you hold the key, sixteen a second. The skill is in the filter, as a real roll starts as a murmur and grows. So one hand holds the key, and the other opens FREQ. Then let go, and play the last stroke on its own.',
    bpm: 120,
    riff: line(
      'C4:15 . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      'G3:2 . . .',
      '. . . .',
      'C4:7 . . .',
      '. . . .'
    ),
    steps: [
      step('A snare', 'mixer', 'Noise and the triangle.', mix({ noise: 8, tri: 6 })),
      step(
        'Two sticks',
        'env',
        'The switch on LFO, at sixteen strokes a second: eight to the beat.',
        { 'env.trigger': 'lfo', 'lfo.range': 'low', 'lfo.rate': clock(120, 8) },
        'a roll, for as long as you hold.'
      ),
      step('Each stroke', 'env', 'A very short decay.', adsr(0, 0.05, 1, 0.09)),
      step(
        'A murmur',
        'filter',
        'FREQ below the middle. The other hand opens it.',
        vcf(650, 2.5, 1, 0)
      ),
    ],
    context: {
      'vcf.freq': 'In this sound: how near the trapeze artist is to letting go. The song opens it.',
    },
    tweaks: [
      turn('vcf.freq', 'Ride FREQ from 4.5 up to 8.5 while you hold', 'He has let go.'),
      turn('lfo.rate', 'Lower LFO/CLK RATE to 7.7', 'A roll by someone still learning.'),
    ],
  },
  {
    id: 'ms1-dice-drummer',
    name: 'The Dice Drummer',
    ref: 'The random order over four keys that are really four drums',
    artist: 'Leftfield techno',
    tags: ['perc', 'arp', 'random'],
    level: 3,
    blurb: 'Give a robot four drums and no instructions.',
    how: 'First build a sound that is a different drum on each key: a filter that follows the keyboard and rings, with noise in it. Low keys thump, middle ones knock and high ones tick. Then hold four keys and let the random order choose. It plays without a mistake and without an idea in its head, and every so often it comes up with something you would have been proud of. Change a key and you have changed a drum.',
    bpm: 128,
    riff: beatRiff('C2+G2+D#4+C6*8 C2+A#2+F4+C6*8'),
    steps: [
      step('Skin and noise', 'mixer', 'Triangle with plenty of noise.', mix({ tri: 8, noise: 5 })),
      step(
        'A drum to each key',
        'filter',
        'KYBD at 10 and RES high, so each key has its own ring.',
        vcf(420, 7, 2, 10),
        'a thump at the bottom of the keyboard and a tick at the top.'
      ),
      step('Dry hits', 'env', 'Short.', adsr(0, 0.1, 0, 0.05)),
      step(
        'Hire the robot',
        'mode',
        'ARP on, lamp 4.',
        arp('random', 128),
        'a beat that nobody is playing.'
      ),
    ],
    context: { 'arp.order': 'In this sound: the drummer.' },
    tweaks: [
      turn(
        'arp.order',
        'Press STEP ► until lamp 1 lights',
        'The same four drums in a neat row. It is much worse.'
      ),
      turn('vcf.res', 'Ride RES from 5 up to 9', 'The drums turn from boxes into bottles.'),
    ],
  },
];
