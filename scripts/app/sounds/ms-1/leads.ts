/**
 * The MS-1's leads (`f-library-blueprint` t-521): tunes for the triangle, for touch, and for a filter or a pitch moved
 * faster than an SH-101 can move it. Their songs are in `songs.ts`, their effects in `effects.ts`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import {
  adsr,
  fm,
  harmonic,
  lfoAt,
  mix,
  patch,
  struck,
  TOUCH,
  vcf,
} from '@/scripts/app/sounds/ms-1/kit';
import { riffLine as line } from '@/scripts/app/sounds/riff-songs';
import { glide, step, turn } from '@/scripts/app/sounds/sh-101/kit';

export const LEADS: SoundSpec[] = [
  // ── Filter FM ──
  {
    id: 'ms1-hurdy-gurdy',
    name: 'Wheel and Strings',
    ref: 'The hurdy-gurdy, a string rubbed by a wheel, with a loose bridge that buzzes against the wood',
    artist: 'Medieval folk',
    tags: ['lead', 'fm', 'folk'],
    level: 2,
    blurb: 'A wheel, a string, and a small piece of wood that will not sit still.',
    how: 'One bridge of a hurdy-gurdy stands on two feet, and one foot is loose. It rattles on the soundboard as the string moves, and that rattle is half the character of the instrument. Filter FM is a good match, because it is also a buzz that belongs to the note. The square an octave down makes the foot come down on every other cycle. There is no vibrato and no fading: a wheel never runs out of bow.',
    bpm: 104,
    riff: line(
      'D4:3 . . E4',
      'F4:2 . E4 D4',
      'G4:3 . . A4',
      'G4 F4 E4 D4',
      'F4:2 . A4:2 .',
      'G4 F4 E4 C4',
      'D4:2 . E4 C4',
      'D4:4 . . .'
    ),
    steps: [
      step('A rubbed string', 'mixer', 'Sawtooth with a narrow pulse.', {
        ...mix({ saw: 7, pulse: 5 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 6,
      }),
      step(
        'A wooden box',
        'filter',
        'FREQ in the middle with some RES, and KYBD part-way.',
        vcf(1100, 4, 0, 5)
      ),
      step(
        'The loose foot',
        'mod',
        'FM SOURCE on the square an octave down.',
        fm('sub1', 5.2),
        'a rattle inside the note.'
      ),
      step(
        'The wheel',
        'env',
        'No decay. A turn of the wrist starts each note.',
        adsr(0.015, 0.1, 10, 0.05)
      ),
    ],
    context: {
      'vcf.fm_amount': 'In this sound: how loose the bridge is. The song jerks the wheel.',
    },
    tweaks: [
      turn(
        'vcf.fm_amount',
        'Ride FM AMOUNT from 3 up to 7',
        'The player turning the wheel harder.'
      ),
      turn(
        'vcf.fm_source',
        'Turn FM SOURCE to Pulse',
        'The foot is glued down: a plain fiddle-like tone.'
      ),
    ],
  },
  {
    id: 'ms1-kazoo',
    name: 'Kazoo',
    ref: 'The kazoo: a hum, with a paper skin buzzing on top',
    artist: 'Jug band',
    tags: ['lead', 'fm', 'novelty'],
    level: 1,
    blurb: 'It costs almost nothing and it is never quite serious.',
    how: 'A kazoo makes no note of its own. You hum, and a thin skin adds a buzz at the pitch of your hum. So start with a hum, the triangle, and let FM do the skin’s job. The triangle has little for the filter to work on, which is why a bit of pulse is in there too. A quick rise at the start of each note is the “doo”.',
    bpm: 126,
    riff: line(
      'G4 . G4 A4',
      'B4:2 . G4:2 .',
      'C5 . B4 A4',
      'G4:3 . . .',
      'E4 . E4 F#4',
      'G4:2 . E4:2 .',
      'D4 . G4 F#4',
      'G4:3 . . .'
    ),
    steps: [
      step('The hum', 'mixer', 'Triangle, with some pulse.', {
        ...mix({ tri: 8, pulse: 5 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 5,
      }),
      step('The paper', 'mod', 'FM SOURCE on the sawtooth.', fm('saw', 5.8), 'a silly buzz.'),
      step('The tube', 'filter', 'RES gives it a nose.', vcf(1250, 5.5, 0, 3)),
      step('“Doo”', 'env', 'A slight rise into each note.', adsr(0.03, 0.2, 8, 0.05)),
      step('A wobble of the lips', 'lfo', 'A little vibrato.', {
        ...lfoAt(6),
        'mod.waveform': 'triangle',
        'vco.mod': 1.3,
      }),
    ],
    context: { 'vcf.fm_amount': 'In this sound: the paper.' },
    tweaks: [
      turn(
        'vcf.fm_amount',
        'Lower FM AMOUNT to 0',
        'The paper falls off and you are only humming.'
      ),
      turn('vcf.res', 'Raise RES to 8', 'A cheaper kazoo.'),
    ],
  },
  {
    id: 'ms1-overblown',
    name: 'Overblown Pipe',
    ref: 'A flute blown too hard on purpose, until it splits',
    artist: 'Folk rock',
    tags: ['lead', 'fm', 'wind'],
    level: 2,
    blurb: 'Gentle for a bar. Then the player leans in and the note cracks.',
    how: 'Blow a flute harder and it does not just get louder. The tone splits, and air and rough overtones come through. Here the triangle is the easy tone and the noise is the air. FM AMOUNT is the lean: the square an octave down shakes the filter, so every other cycle comes out different, and the note splits in two. Ride it on the long notes, as a player would.',
    bpm: 112,
    riff: line(
      'E4:3 . . G4',
      'A4:4 . . .',
      '. . B4 A4',
      'G4 E4 D4:2 .',
      'E4:3 . . A4',
      'B4:4 . . .',
      '. . D5 B4',
      'A4 G4 E4:2 .'
    ),
    steps: [
      step(
        'Tone and air',
        'mixer',
        'Triangle, some sawtooth and a breath of noise.',
        mix({ tri: 8, saw: 4, noise: 1.5 })
      ),
      step(
        'Close to the note',
        'filter',
        'FREQ a little above the tune, moving with it.',
        vcf(950, 3.5, 1.5, 8)
      ),
      step('Tongue it', 'env', 'A quick breath at the start.', adsr(0.02, 0.15, 8, 0.1)),
      step(
        'A steady stream',
        'mod',
        'FM SOURCE on the square an octave down, resting at 2.5.',
        fm('sub1', 2.5),
        'a soft flute with a slight edge. The song blows harder.'
      ),
    ],
    context: { 'vcf.fm_amount': 'In this sound: how hard the player is blowing.' },
    tweaks: [
      turn(
        'vcf.fm_amount',
        'Push FM AMOUNT up to 7.5 on the long notes and let it back',
        'The note splitting and healing.'
      ),
      turn('mix.noise', 'Raise NOISE to 4', 'More air than flute.'),
    ],
  },
  {
    id: 'ms1-amplifier-on-fire',
    name: 'Amplifier on Fire',
    ref: 'A whistling filter torn by the sub, with a glide between the notes',
    artist: 'Industrial metal',
    tags: ['lead', 'fm', 'distorted'],
    level: 3,
    blurb: 'Not much is left of the guitar, or the amplifier. The tune got out.',
    how: 'RES is high enough to whistle, and the whistle follows the keys an octave above them. The square an octave down then drags it up and down by more than two octaves, hundreds of times a second. The whistle has no time to settle on a pitch, so it spreads into a scream that still begins and ends where the key says. GLIDE smears one note into the next. A loud sawtooth underneath stops the tune from getting lost.',
    bpm: 96,
    riff: line(
      'E4:4 . . .',
      'G4:2 . F#4:2 .',
      'E4:3 . . D4',
      'E4:4 . . .',
      'B4:4 . . .',
      'A#4:2 . G4:2 .',
      'F#4:3 . . D#4',
      'E4:4 . . .'
    ),
    steps: [
      step(
        'Whistle an octave up',
        'filter',
        'RES at 9.5, KYBD at 10, and FREQ on the second harmonic.',
        {
          ...vcf(523, 9.5, 0, 10),
          'vcf.freq': harmonic(2),
        }
      ),
      step('Something to burn', 'mixer', 'Sawtooth and pulse, not too loud.', {
        ...mix({ saw: 7, pulse: 4 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 4,
      }),
      step(
        'Light it',
        'mod',
        'FM SOURCE on the square an octave down, deep.',
        fm('sub1', 7),
        'a scream with the tune inside it.'
      ),
      step('Smear', 'glide', 'GLIDE on, a little over a twentieth of a second.', {
        'porta.mode': 'on',
        'porta.time': glide(0.07),
      }),
      step('Never let up', 'env', 'Full, all the time.', adsr(0.004, 0.3, 10, 0.12)),
    ],
    context: { 'vcf.fm_amount': 'In this sound: the fire. The song fans it.' },
    tweaks: [
      turn('vcf.fm_amount', 'Ride FM AMOUNT from 4 up to 9', 'Smoke, flame, nothing left.'),
      turn('vcf.res', 'Lower RES to 4', 'The fire is out and it only growls.'),
    ],
  },
  // ── Touch ──
  {
    id: 'ms1-growl-when-pushed',
    name: 'Growl When Pushed',
    ref: 'Rhythm and blues saxophone, where the player hums into the horn on the notes that matter',
    artist: 'Rhythm and blues',
    tags: ['lead', 'velocity', 'fm'],
    level: 3,
    blurb: 'Play nicely and it is smooth. Dig in and it snarls at you.',
    how: 'The FM is always on, but at low strength the filter is shut down where there are few harmonics to tear. VELOCITY lifts the filter, and the harder you strike the more of the tearing is let out. So one hand controls loud and quiet, smooth and rough, all at once, which is what a saxophone player does with breath. The two notes in this riff that growl are only struck harder. Nothing else changed.',
    bpm: 100,
    riff: struck(
      line(
        '. . G3 A#3',
        'C4:3 . . D4',
        'F4:4 . . .',
        'D4 C4 A#3 G3',
        'A#3:2 . C4:2 .',
        '. . G3 A#3',
        'C#4:2 . C4 A#3',
        'G3:4 . . .'
      ),
      '34 46 8 5433 45 34 854 6'
    ),
    steps: [
      step('A reed', 'mixer', 'Sawtooth and a narrow pulse.', {
        ...mix({ saw: 7, pulse: 6 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 5,
      }),
      step('A closed throat', 'filter', 'FREQ low, with KYBD half-way.', vcf(190, 3.5, 1.5, 5)),
      patch(
        'Breath',
        'VELOCITY into VCF CV: up to nearly two and a half octaves for the hardest note here.',
        TOUCH,
        undefined,
        'soft notes dull, firm ones open.'
      ),
      step(
        'The hum in the horn',
        'mod',
        'FM SOURCE on the square an octave down.',
        fm('sub1', 5.8),
        'a growl that shows only on the hard notes.'
      ),
      step('Lean and slur', 'env', 'A soft start and a full middle.', {
        ...adsr(0.025, 0.3, 8, 0.08),
        'porta.mode': 'on',
        'porta.time': glide(0.03),
      }),
    ],
    context: { 'vcf.freq': 'In this sound: how hard you must play before it growls.' },
    tweaks: [
      turn('vcf.freq', 'Raise FREQ to 6', 'It growls at everyone.'),
      turn(
        'vcf.fm_amount',
        'Lower FM AMOUNT to 0',
        'Bright and dull notes, and good manners throughout.'
      ),
    ],
  },
  {
    id: 'ms1-under-the-breath',
    name: 'Under the Breath',
    ref: 'A tune shaped by touch, as a singer shapes a line: up to the middle of the phrase and away again',
    artist: 'Synth-pop ballad',
    tags: ['lead', 'velocity', 'expressive'],
    level: 2,
    blurb: 'It is the same tune with every note equal. Then nobody would cry.',
    how: 'Singers do not give each word the same weight. They lean towards one in the phrase and fall away from it. On most mono synths every note comes out alike, and the shape has to be put in with a slider. With VELOCITY on the filter the shape is in your fingers. This riff has two phrases, and each grows to its highest note and sinks after it.',
    bpm: 76,
    riff: struck(
      line(
        'E4:2 . F4 G4',
        'A4:3 . . G4',
        'C5:4 . . .',
        'B4 A4 G4:2 .',
        'D4:2 . E4 F4',
        'G4:3 . . F4',
        'A4:4 . . .',
        'G4 E4 D4:2 .'
      ),
      '234 65 8 543 234 65 7 432'
    ),
    steps: [
      step('A clear voice', 'mixer', 'Triangle and pulse.', {
        ...mix({ tri: 7, pulse: 6 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 3,
      }),
      step(
        'A quiet place to begin',
        'filter',
        'FREQ low, and KYBD well up so high notes are not lost.',
        vcf(270, 3, 1, 7)
      ),
      patch(
        'Give it to your fingers',
        'VELOCITY into VCF CV.',
        TOUCH,
        undefined,
        'each phrase opening to its top note and closing.'
      ),
      step('Breath and vibrato', 'env', 'A soft start and end, with a trace of vibrato.', {
        ...adsr(0.03, 0.3, 8, 0.25),
        ...lfoAt(5.2),
        'mod.waveform': 'triangle',
        'vco.mod': 1,
      }),
    ],
    context: { 'vcf.freq': 'In this sound: the quietest you can be and still be understood.' },
    tweaks: [
      turn('vcf.freq', 'Raise FREQ to 8', 'Every note is bright and the shape is gone.'),
      turn('vco.mod', 'Raise VCO MOD to 2', 'More vibrato. Too much, probably.'),
    ],
  },
  // ── Accents ──
  {
    id: 'ms1-sforzando-horn',
    name: 'Horns, Suddenly',
    ref: 'The sforzando of orchestral brass: a loud front, and at once a quiet note behind it',
    artist: 'Orchestral brass',
    tags: ['lead', 'accent', 'brass'],
    level: 2,
    blurb: '“Fp”, it says in the score, and the back row wakes up.',
    how: 'In a sforzando the front of the note is hard and bright, and the player drops back straight away while still holding it. That is just what the MS-1’s accent does to a held note: the filter opens for a moment and falls, while the envelope goes on. The plain notes have the usual slow brass swell from the envelope. So you have two ways to start a note, and you choose with your hand.',
    bpm: 84,
    riff: line(
      'C4:6! . . .',
      '. . D#4:2 .',
      'G4:6! . . .',
      '. . F4:2 .',
      'D#4:3 . . D4',
      'C4:4 . . .',
      'A#3:4! . . .',
      'D4:4 . . .'
    ),
    steps: [
      step(
        'Brass',
        'mixer',
        'The sawtooth, with some triangle for the bell of the horn.',
        mix({ saw: 8, tri: 4 })
      ),
      step('A slow bloom', 'filter', 'ENV opens it as the note swells.', vcf(300, 2, 2.5, 5)),
      step('Lips', 'env', 'A rise of about a fourteenth of a second.', adsr(0.07, 0.5, 8, 0.2)),
      step(
        'Two ways in',
        'mode',
        'ACCENT off, so only the notes struck hard are “fp”.',
        { 'kbd.accent': false },
        'a burst at the front of the hard notes, and a swell on the rest.'
      ),
    ],
    context: {
      'env.attack':
        'In this sound: how slowly the plain notes speak. The accent does not wait for it.',
    },
    tweaks: [
      turn('kbd.accent', 'Press ACCENT', 'Every entry is a fright.'),
      turn('vcf.res', 'Raise RES to 5', 'The burst turns to a “wah”, with a mute in.'),
    ],
  },
  {
    id: 'ms1-shout-and-answer',
    name: 'Shout and Answer',
    ref: 'One tune shared between hard notes and soft ones, like a leader and a chorus',
    artist: 'Freestyle',
    tags: ['lead', 'accent', '80s'],
    level: 1,
    blurb: 'Hey! (hey.) Ho! (ho.)',
    how: 'The hard notes ask and the plain ones answer. It is one sound, and the only difference is the accent, which opens the filter for a moment. Because the accent only happens on notes struck hard, you can hold a conversation with one hand. Try it on any two notes: hard, soft, soft, hard, soft, soft.',
    bpm: 118,
    riff: line(
      'D4! . F4! .',
      '. D4 . F4',
      'G4! . A4! .',
      '. G4 . A4',
      'C5! . A4! .',
      '. C5 . A4',
      'G4! F4 . D4',
      '. C4 D4:2 .'
    ),
    steps: [
      step('A square voice', 'mixer', 'Pulse with a little sawtooth.', {
        ...mix({ pulse: 8, saw: 4 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 2,
      }),
      step(
        'Quiet by default',
        'filter',
        'FREQ below the middle, so the plain notes are the quiet ones.',
        vcf(420, 5, 1.5, 4)
      ),
      step('Clear words', 'env', 'Short, with some sustain.', adsr(0, 0.25, 4, 0.1)),
      step(
        'The shout',
        'mode',
        'ACCENT off: your hand does it.',
        { 'kbd.accent': false },
        'pairs of bright notes with darker pairs after them.'
      ),
    ],
    context: { 'vcf.freq': 'In this sound: how far off the answer is.' },
    tweaks: [
      turn('vcf.freq', 'Lower FREQ to 4', 'The answer comes from the next street.'),
      turn('vcf.res', 'Ride RES from 3 up to 8', 'The shouts pick up an accent of another kind.'),
    ],
  },
  // ── The LFO past 30 Hz ──
  {
    id: 'ms1-two-notes-at-once',
    name: 'Two Notes at Once',
    ref: 'A fast square wave on the pitch, jumping a fifth and back thirty-four times a second',
    artist: 'Experimental rock',
    tags: ['lead', 'lfo', 'dissonant'],
    level: 3,
    blurb: 'One oscillator is in two places. It says it can explain.',
    how: 'A square wave on the pitch is a trill: this note, that note. Speed it up and there is a point where the ear gives up on the turns and hears both notes together, with a hard buzz where they are joined. VCO MOD at 5.4 puts them a fifth apart, three and a half semitones either side of the key. The key itself is the weakest thing in it, so the tune comes out as pairs around the key.',
    bpm: 92,
    riff: line(
      'A3:4 . . .',
      'C4:2 . D4:2 .',
      'F4:4 . . .',
      'E4:2 . C4:2 .',
      'D4:4 . . .',
      'A3:2 . C4:2 .',
      'G3:4 . . .',
      'G#3:4 . . .'
    ),
    steps: [
      step(
        'A simple wave to split',
        'mixer',
        'Triangle and a little sawtooth, with RANGE at 4′, an octave up.',
        { ...mix({ tri: 9, saw: 3 }), 'vco.range': '4' }
      ),
      step(
        'A trill you can follow',
        'lfo',
        'WAVEFORM on Square, with VCO MOD at 5.4 and the LFO at eight a second.',
        { ...lfoAt(8), 'mod.waveform': 'square', 'vco.mod': 5.4 },
        'two notes a fifth apart, taking turns.'
      ),
      step(
        'Too fast to follow',
        'lfo',
        'LFO RATE on M, at about thirty-four a second.',
        lfoAt(34),
        'the two notes closing up into one rough chord.'
      ),
      step('Smooth the joins', 'filter', 'FREQ above the middle.', vcf(3200, 2, 0, 5)),
      step('Hold them there', 'env', 'Held full.', adsr(0.01, 0.3, 9, 0.2)),
    ],
    context: {
      'lfo.rate':
        'In this sound: what joins the two notes. The song slows it until they come apart.',
    },
    tweaks: [
      turn('lfo.rate', 'Ride LFO/CLK RATE from 9 down to 5.5', 'The chord unravels into a trill.'),
      turn(
        'vco.mod',
        'Raise VCO MOD to 7.07',
        'The two notes are an octave apart, and friendlier.'
      ),
    ],
  },
  {
    id: 'ms1-robot-at-the-door',
    name: 'Robot at the Door',
    ref: 'The buzzing robot voices of 1960s television, made by cutting speech with a low tone',
    artist: 'Science-fiction television',
    tags: ['lead', 'lfo', 'robot'],
    level: 2,
    blurb: 'It is very polite. It has no idea what a door is.',
    how: 'The old trick was to multiply an actor’s voice by a low steady tone, so the voice came through in thirty or so slices a second. Here the slicing is done by a square wave on the filter at just over that rate. RES and the envelope give each note a vowel, so it seems to speak. The slicing stays at one speed whatever the note, and that is why it sounds like a machine and not a person with a cold.',
    bpm: 90,
    riff: line(
      'C4:2 . C4 .',
      'C4 D#4:3 . .',
      '. C4 . C4',
      'G3:3 . . .',
      'C4:2 . D#4 .',
      'C4 A#3:3 . .',
      '. F3 . F3',
      'C4:3 . . .'
    ),
    steps: [
      step('A throat', 'mixer', 'A pulse and a sawtooth.', {
        ...mix({ pulse: 8, saw: 5 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 5,
      }),
      step('A mouth', 'filter', 'RES well up, with ENV to open it.', vcf(430, 6.5, 3, 0)),
      step(
        'Syllables',
        'env',
        'A slight attack, so each note says “wa”.',
        adsr(0.05, 0.25, 4, 0.05)
      ),
      step(
        'Slice it',
        'lfo',
        'LFO RATE on M, at 35 a second, with WAVEFORM on Square.',
        { ...lfoAt(35), 'mod.waveform': 'square', 'vcf.mod': 5 },
        'a voice coming through a grating.'
      ),
    ],
    context: { 'vcf.freq': 'In this sound: the vowels. The song moves its lips.' },
    tweaks: [
      turn(
        'vcf.freq',
        'Move FREQ between 4 and 7 as it plays',
        'It is trying to tell you something.'
      ),
      turn('vcf.mod', 'Lower VCF MOD to 0', 'It was a person after all.'),
    ],
  },
  {
    id: 'ms1-gravel-throat',
    name: 'Gravel in the Throat',
    ref: 'RANDOM on the pitch at a hundred jumps a second, very shallow',
    artist: 'Post-punk',
    tags: ['lead', 'random', 'rough'],
    level: 2,
    blurb: 'Forty years of cigarettes, and still in tune, near enough.',
    how: 'Slow RANDOM on the pitch plays wrong notes. At a hundred jumps a second there is no time for a jump to be a note. Each is only a small error in one or two cycles of the wave, and together they are heard as roughness. It is not the same as noise, which has no steps in it, or as FM, which repeats exactly. This is gravel: small, separate stones.',
    bpm: 108,
    riff: line(
      'E4:3 . . D4',
      'E4:2 . G4:2 .',
      'E4:3 . . D4',
      'B3:4 . . .',
      'C4:3 . . B3',
      'C4:2 . E4:2 .',
      'D4:3 . . C4',
      'B3:4 . . .'
    ),
    steps: [
      step('A plain voice', 'mixer', 'Sawtooth and triangle.', mix({ saw: 7, tri: 6 })),
      step('A chest', 'filter', 'FREQ in the middle, with some RES.', vcf(1000, 3.5, 1, 4)),
      step(
        'Gravel',
        'lfo',
        'WAVEFORM on Random, LFO RATE on H at a hundred a second, and VCO MOD low.',
        { ...lfoAt(100), 'mod.waveform': 'random', 'vco.mod': 2.4 },
        'the note going hoarse.'
      ),
      step('Sing it', 'env', 'A soft edge at both ends.', adsr(0.02, 0.2, 9, 0.12)),
    ],
    context: { 'vco.mod': 'In this sound: how much gravel. Past 4 the note breaks up.' },
    tweaks: [
      turn('vco.mod', 'Raise VCO MOD to 4', 'More gravel than voice.'),
      turn(
        'lfo.rate',
        'Lower LFO/CLK RATE to 4',
        'The stones get further apart, and you hear each one as a wrong note.'
      ),
    ],
  },
  {
    id: 'ms1-hive',
    name: 'Bees in the Box',
    ref: 'The LFO sweeping the pulse width at 38 a second, between a shimmer and a tone',
    artist: 'Hardstyle',
    tags: ['lead', 'pwm', 'buzzy'],
    level: 2,
    blurb: 'Do not lift the lid.',
    how: 'Sweep a pulse at five a second and it sounds like several players. At thirty-eight they become a swarm. The ear can no longer hear the sweep go round, but it is not yet a note of its own either. The bees stay at one speed for low notes and high, so a low key sounds crowded and a high one only blurred. It takes a second oscillator, or three, to do this on most synths.',
    bpm: 150,
    riff: line(
      'F4:2 . F4 G#4',
      '. F4 . C5',
      'A#4:2 . G#4 A#4',
      '. G#4 . F4',
      'D#4:2 . D#4 F4',
      '. D#4 . G#4',
      'G4:2 . F4 G4',
      '. E4 . C4'
    ),
    steps: [
      step(
        'A box with one pulse in it',
        'mixer',
        'The pulse, with sawtooth behind it.',
        mix({ pulse: 9, saw: 4 })
      ),
      step(
        'Let them in',
        'osc',
        'PULSE WIDTH on LFO, with LFO RATE on M.',
        { 'vco.pwm_mode': 'lfo', 'vco.pw': 9, ...lfoAt(38) },
        'a thick, angry hum round every note.'
      ),
      step('The lid', 'filter', 'Fairly open.', vcf(2400, 3, 2, 4)),
      step('Keep it moving', 'env', 'Firm, with a short tail.', adsr(0, 0.25, 7, 0.1)),
      step('Slide', 'glide', 'A quick GLIDE.', { 'porta.mode': 'on', 'porta.time': glide(0.03) }),
    ],
    context: { 'vco.pw': 'In this sound: how many bees. The song shakes the box.' },
    tweaks: [
      turn('vco.pw', 'Ride PULSE WIDTH from 3 up to 10', 'A few, then all of them.'),
      turn('lfo.range', 'Move LFO RATE to L', 'Half the speed, and they are nearly asleep.'),
    ],
  },
  {
    id: 'ms1-flutter-tongue',
    name: 'Flutter-Tongue',
    ref: 'The flute player’s rolled “r”, which breaks a note into a purring stream',
    artist: 'Modern classical flute',
    tags: ['lead', 'gated', 'wind'],
    level: 2,
    blurb: 'Rrrrrrr, but in tune.',
    how: 'A flautist can roll the tongue while blowing, and the air comes in little bursts, about twenty-five a second. Here the envelope’s switch is on LFO, so while a key is down the LFO strikes the note at that speed. The release is longer than the gap, so the stream is broken up but never cut. The first strike comes with your finger, as each new key starts the LFO again.',
    bpm: 72,
    riff: line(
      'A4:6 . . .',
      '. . G4 A4',
      'C5:4 . . .',
      'B4:2 . G4:2 .',
      'E4:6 . . .',
      '. . F#4 G4',
      'A4:4 . . .',
      'F4:4 . . .'
    ),
    steps: [
      step(
        'A soft flute',
        'mixer',
        'Triangle with a breath of noise.',
        mix({ tri: 10, noise: 1.8 })
      ),
      step(
        'Not too shrill',
        'filter',
        'FREQ well above the note, moving with it.',
        vcf(1500, 1, 1, 7)
      ),
      step(
        'Roll the “r”',
        'env',
        'The switch on LFO, with the LFO at 25 a second.',
        { 'env.trigger': 'lfo', ...lfoAt(25) },
        'the note breaking into a purr.'
      ),
      step(
        'Bursts, not gaps',
        'env',
        'A decay and release that both outlast the gap.',
        adsr(0.004, 0.06, 2, 0.08)
      ),
    ],
    context: { 'lfo.rate': 'In this sound: the tongue. The song slows it down and speeds it up.' },
    tweaks: [
      turn('lfo.rate', 'Ride LFO/CLK RATE from 7.5 up to 10', 'A lazy tongue and a quick one.'),
      turn(
        'env.trigger',
        'Move the envelope switch to GATE + TRIG',
        'The tongue is still, and each note starts and dies away.'
      ),
    ],
  },
  // ── The triangle ──
  {
    id: 'ms1-musical-saw',
    name: 'Musical Saw',
    ref: 'A carpenter’s saw, bent across the knee and bowed',
    artist: 'Vaudeville',
    tags: ['lead', 'triangle', 'glide'],
    level: 1,
    blurb: 'It is a saw. It is not a sawtooth. It is very sad.',
    how: 'A bowed saw gives an almost pure tone, and the player finds the notes by bending the blade. There is no way to jump from one to the next, so everything slides. The triangle is the pure tone and GLIDE is the bending. The wobble is wide and never stops, because the player’s knee does it. Leave big gaps between your notes and let the slide be heard.',
    bpm: 69,
    riff: line(
      'G4:4 . . .',
      'E5:4 . . .',
      'D5:2 . C5:2 .',
      'A4:4 . . .',
      'F4:4 . . .',
      'D5:4 . . .',
      'C5:2 . B4:2 .',
      'G4:4 . . .'
    ),
    steps: [
      step('A blade', 'mixer', 'The triangle by itself.', mix({ tri: 10 })),
      step(
        'Bend it',
        'glide',
        'GLIDE on, for about a quarter of a second.',
        { 'porta.mode': 'on', 'porta.time': glide(0.25) },
        'every note sliding in from the last.'
      ),
      step('The knee', 'lfo', 'A wide vibrato at about six a second.', {
        ...lfoAt(5.8),
        'mod.waveform': 'triangle',
        'vco.mod': 1.8,
      }),
      step('The bow', 'env', 'A slow start and a long fade.', adsr(0.12, 0.3, 10, 0.5)),
      step('Smooth steel', 'filter', 'A little off the top.', vcf(3000, 0, 0, 5)),
    ],
    context: { 'porta.time': 'In this sound: the bend of the blade.' },
    tweaks: [
      turn('porta.time', 'Raise GLIDE to 4', 'A bigger saw, and less skill.'),
      turn('vco.mod', 'Lower VCO MOD to 0', 'The knee stops, and so does the crying.'),
    ],
  },
  {
    id: 'ms1-glass-rims',
    name: 'Wet Finger on Glass',
    ref: 'Wine glasses rubbed round the rim, tuned with water',
    artist: 'Glass harp',
    tags: ['lead', 'triangle', 'soft'],
    level: 1,
    blurb: 'It starts from nowhere, and the table hums a little afterwards.',
    how: 'A rubbed glass speaks slowly: the finger has to get it moving. So the attack is long, a third of a second, and you must play ahead of the beat. The release is long too, since glass goes on ringing. RES puts a slight edge on the tone just where the filter is, and that is the squeak of the finger. The triangle does the rest.',
    bpm: 60,
    riff: line(
      'D5:4 . . .',
      'A4:4 . . .',
      'B4:4 . . .',
      'F#4:4 . . .',
      'G4:4 . . .',
      'E5:4 . . .',
      'C#5:4 . . .',
      'A4:4 . . .'
    ),
    steps: [
      step(
        'Clear glass',
        'mixer',
        'Triangle, with the faintest sawtooth.',
        mix({ tri: 9, saw: 1.5 })
      ),
      step(
        'Get it moving',
        'env',
        'A slow rise and a slower fall.',
        adsr(0.33, 0.5, 10, 0.9),
        'notes that arrive late and leave later.'
      ),
      step(
        'The squeak',
        'filter',
        'RES up, with the filter following the keys.',
        vcf(1050, 6.5, 0, 10)
      ),
    ],
    context: { 'env.attack': 'In this sound: a dry finger or a wet one.' },
    tweaks: [
      turn('env.attack', 'Lower A to 2', 'Not rubbed but tapped, with a spoon.'),
      turn('vcf.res', 'Raise RES to 9', 'Now it is setting your teeth on edge.'),
    ],
  },
  {
    id: 'ms1-longer-shadow',
    name: 'Its Shadow Takes Longer Steps',
    ref: 'A whistling filter that moves three semitones for every two on the keys, beside the oscillator’s own tune',
    artist: 'Science-fiction film',
    tags: ['lead', 'patched', 'eerie'],
    level: 3,
    blurb: 'Two voices leave middle C together. One of them has longer legs.',
    how: 'The triangle plays the tune. The filter is whistling, and it plays along, but it does not keep step. KYBD at 9 gives it nine tenths of an octave to each octave, and CV OUT into VCF CV IN gives it six tenths more. That is one and a half. So for each whole tone in the tune the whistle goes a tone and a half, and the space between them widens as you climb and closes as you come home. The tune keeps to whole tones, so that the whistle always lands on a note.',
    bpm: 84,
    riff: line(
      'C4:4 . . .',
      'D4:4 . . .',
      'F#4:6 . . .',
      '. . E4:2 .',
      'D4:4 . . .',
      'G#4:4 . . .',
      'F#4:4 . . .',
      'D4:2 . E4:2 .'
    ),
    steps: [
      step('The one who walks', 'mixer', 'The triangle, not too loud.', mix({ tri: 6 })),
      step(
        'The shadow',
        'filter',
        'RES at 10, KYBD at 9, and FREQ an octave above middle C.',
        { ...vcf(523, 10, 0, 9), 'vcf.freq': harmonic(2) },
        'a whistle over the tune, a little flat of it on the high notes.'
      ),
      patch(
        'Longer steps',
        'CV OUT into VCF CV.',
        [['j.cv_out', 'j.vcf_cv']],
        undefined,
        'the whistle pulling away as the tune goes up, and meeting it at middle C.'
      ),
      step('Slowly', 'env', 'A soft start and a soft end.', adsr(0.05, 0.3, 10, 0.25)),
    ],
    context: {
      'vcf.kybd': 'In this sound: the length of the shadow’s legs. The cable adds the rest.',
    },
    tweaks: [
      turn('vcf.kybd', 'Lower KYBD to 4', 'The two walk in step, an octave apart.'),
      turn(
        'mix.tri',
        'Ride TRIANGLE from 6 down to 2',
        'The walker fades, and the shadow goes on alone.'
      ),
    ],
  },
  {
    id: 'ms1-one-line-strings',
    name: 'Strings on One Line',
    ref: 'The high string lines that hang over disco records',
    artist: 'Disco strings',
    tags: ['lead', 'strings', 'pwm'],
    level: 1,
    blurb: 'Twelve players in dinner jackets, all on the same note.',
    how: 'A string section sounds wide because no two players agree exactly. A swept pulse does something like it with one oscillator, since the two edges of the wave drift apart and together. The triangle underneath is steady, and keeps the tune from going seasick. On an SH-101 the steady part would have to be the sub, an octave down. Here it is at the same pitch, so the line stays high.',
    bpm: 114,
    riff: line(
      'A4:6 . . .',
      '. . B4 C5',
      'D5:4 . . .',
      'C5:2 . B4:2 .',
      'A4:6 . . .',
      '. . G4 A4',
      'E5:4 . . .',
      'D5:4 . . .'
    ),
    steps: [
      step(
        'The players',
        'mixer',
        'The pulse, with the triangle under it at the same pitch.',
        mix({ pulse: 8, tri: 6 })
      ),
      step(
        'Disagree a little',
        'osc',
        'PULSE WIDTH on LFO, at about four a second.',
        { 'vco.pwm_mode': 'lfo', 'vco.pw': 6.5, ...lfoAt(3.8) },
        'one voice turning into a row of them.'
      ),
      step('Bows', 'env', 'A soft start and a soft end.', adsr(0.09, 0.3, 10, 0.3)),
      step('Rosin', 'filter', 'Bright, but not sharp.', vcf(3800, 1, 0, 4)),
    ],
    context: { 'mix.tri': 'In this sound: the leader, who holds the section together.' },
    tweaks: [
      turn('mix.tri', 'Lower TRIANGLE to 0', 'Thinner, and a bit lost.'),
      turn('vco.pw', 'Raise PULSE WIDTH to 9.5', 'A larger section, and less rehearsal.'),
    ],
  },
];
