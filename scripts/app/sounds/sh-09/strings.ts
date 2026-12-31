/**
 * The SH-09's bowed strings, long tones, brass and wind (`f-library-blueprint` t-522): long notes, where the modulator, the
 * delay and a slow envelope have time to work. Songs are in `songs.ts`, effects in `effects.ts`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { beatRiff, riffLine as line } from '@/scripts/app/sounds/riff-songs';
import { step, tweak } from '@/scripts/app/sounds/sh-09/kit';

export const STRINGS: SoundSpec[] = [
  {
    id: 'sh09-solo-cello',
    name: 'Cello in an Empty Room',
    ref: 'A single bowed string, low and close, with the vibrato arriving late',
    artist: 'Chamber music',
    tags: ['strings', 'delayed', 'soft'],
    level: 2,
    blurb: 'One player, one bow, and no hurry.',
    how: 'A bow takes a moment to grip, so the note starts soft and brightens. One slow attack on both the filter and the VCA does that. The player’s left hand comes to rest, and only then begins to rock: that is DELAY TIME. A short portamento is the shift between positions. None of the three is remarkable. Together, they are a cello.',
    bpm: 64,
    riff: beatRiff('D3*3 E3*0.5 F3*0.5 A3*2 G3*1 F3*1 E3*3 C3*1 D3*4'),
    steps: [
      step(
        'osc',
        'A string',
        'The sawtooth, with no sub. A single string has no octave below it.',
        { 'vco.wave': 'saw', 'vco.range': '8', 'mix.vco': 10, 'mix.sub': 0 },
        'a raw buzz.'
      ),
      step(
        'env',
        'The bow',
        'A slow attack and a gentle release.',
        {
          'env.attack': 6.6,
          'env.decay': 6,
          'env.sustain': 8,
          'env.release': 5.5,
          'vcf.cutoff': 5,
          'vcf.res': 2,
          'vcf.env': 2,
        },
        'notes that are drawn, and not struck.'
      ),
      step(
        'lfo',
        'The left hand',
        'A narrow vibrato after a long wait, and a short glide.',
        { 'lfo.mode': 'sine', 'lfo.rate': 6.7, 'lfo.delay': 6.5, 'vco.mod': 1.5, 'glide.time': 1 },
        'a note that holds still, and then warms.'
      ),
    ],
    context: {
      'lfo.delay': 'The moment the hand settles.',
      'env.attack': 'The weight of the bow.',
    },
    tweaks: [
      tweak('env.attack', 'Lower A to 4', 'A shorter, firmer stroke.'),
      tweak('vcf.env', 'Ride VCF ENV from 1 to 4', 'The player leans into the string.'),
    ],
  },
  {
    id: 'sh09-tape-choir-strings',
    name: 'Strings off an Old Tape',
    ref: 'A string section played from worn tape, never quite steady',
    artist: 'Symphonic rock',
    tags: ['strings', 'sample-hold', '70s'],
    level: 3,
    blurb: 'The tape is old, the motor is tired, and it is all the better for it.',
    how: 'The old tape keyboards wavered because their tapes did. A small amount of Random (S/H) on the pitch is that unsteady motor. The strings are a pulse narrowed by hand, since the modulator is busy and cannot sweep it. The attack is slow, but not as slow as you might think: the tapes started at once and were only soft.',
    bpm: 72,
    riff: beatRiff('A3*2 C4*2 B3*2 E4*2 D4*3 C4*1 B3*4'),
    steps: [
      step(
        'osc',
        'A thin section',
        'A pulse, narrowed by hand, with the sub for the cellos.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'manual',
          'vco.pw': 5,
          'vco.range': '4',
          'mix.vco': 9,
          'mix.sub': 5,
          'sub.mode': 'sq1',
        },
        'a reedy tone.'
      ),
      step(
        'env',
        'Bows in a box',
        'A soft start and a medium release, behind a fairly low filter.',
        {
          'env.attack': 5.6,
          'env.decay': 6,
          'env.sustain': 8,
          'env.release': 5.6,
          'vcf.cutoff': 5.6,
          'vcf.res': 2,
          'vcf.env': 1,
        },
        'strings, more or less.'
      ),
      step(
        'lfo',
        'Wear out the motor',
        'Random (S/H) on the pitch: a very little, five times a second.',
        { 'lfo.mode': 'sh', 'lfo.rate': 6.6, 'vco.mod': 1 },
        'a flutter that has no pattern.'
      ),
    ],
    context: { 'vco.mod': 'The age of the tape.' },
    tweaks: [
      tweak('vco.mod', 'Ride VCO MOD from 0.5 to 2.5', 'The tape is getting older as you listen.'),
      tweak(
        'lfo.mode',
        'Set the modulator to the sine',
        'A healthy vibrato, and not nearly as sad.'
      ),
    ],
  },
  {
    id: 'sh09-bowed-metal',
    name: 'Bowed Saw',
    ref: 'A carpenter’s saw played with a bow, sliding and trembling between notes',
    artist: 'Vaudeville',
    tags: ['strings', 'sine', 'glide', 'delayed'],
    level: 2,
    blurb: 'Bend the blade, draw the bow, and look serious.',
    how: 'A bowed saw is nearly a sine that can only slide from note to note. The ringing filter is the sine, and PORTAMENTO is the bending blade. The player’s knee gives the tremble, late and wide. It goes to VCF MOD, because the filter is the voice, and there even 0.2 is a lot.',
    bpm: 66,
    riff: beatRiff('E4*2 G4*1 F#4*0.5 E4*0.5 B4*3 A4*1 G4*1.5 F#4*0.5 E4*1 C5*1 B4*4'),
    steps: [
      step(
        'filter',
        'A blade',
        'A trace of the sawtooth, RESONANCE at the top, and the cutoff on the key’s pitch.',
        {
          'vco.wave': 'saw',
          'vco.range': '8',
          'mix.vco': 1,
          'mix.sub': 0,
          'vcf.res': 10,
          'vcf.cutoff': 4.3,
          'vcf.env': 0,
        },
        'a smooth, glassy tone.'
      ),
      step(
        'glide',
        'Bend it',
        'A quarter of a second from note to note, with a bow’s attack.',
        {
          'glide.time': 2.3,
          'env.attack': 6,
          'env.decay': 5,
          'env.sustain': 10,
          'env.release': 6.4,
        },
        'one long wail with corners in it.'
      ),
      step(
        'lfo',
        'Shake a knee',
        'The delayed sine to the filter.',
        { 'lfo.mode': 'sine', 'lfo.rate': 6.6, 'lfo.delay': 5, 'vcf.mod': 0.18 },
        'long notes trembling.'
      ),
    ],
    context: {
      'vcf.mod': 'The knee. Small numbers only.',
      'glide.time': 'How stiff the blade is.',
    },
    tweaks: [
      tweak('glide.time', 'Ride PORTAMENTO from 1.5 to 4', 'The blade gets softer.'),
      tweak('vcf.mod', 'Raise VCF MOD to 0.4', 'The act is nearly over, and he wants applause.'),
    ],
  },
  {
    id: 'sh09-spiccato-machine',
    name: 'Spiccato Machine',
    ref: 'Short, bouncing bow strokes in a driving eighth-note figure under a chase',
    artist: 'Thriller score',
    tags: ['strings', 'rhythm', 'film'],
    level: 2,
    blurb: 'The bow bounces and the hero runs.',
    how: 'A bounced bow has a scratch, a short note and a gap. The scratch is a little resonance opened quickly by the envelope. The gap is made by R. Leave the attack just above 0: a bow grips faster than a finger presses, but it does have to grip. The sub is a second section, an octave down.',
    bpm: 138,
    riff: beatRiff(
      'D4*0.5 D4*0.5 D4*0.5 F4*0.5 D4*0.5 D4*0.5 E4*0.5 D4*0.5 C4*0.5 C4*0.5 C4*0.5 E4*0.5 A#3*0.5 A#3*0.5 C4*0.5 C#4*0.5'
    ),
    steps: [
      step(
        'osc',
        'Two sections',
        'The sawtooth, and the square an octave down.',
        { 'vco.wave': 'saw', 'vco.range': '8', 'mix.vco': 9, 'mix.sub': 6, 'sub.mode': 'sq1' },
        'a coarse, wide tone.'
      ),
      step(
        'env',
        'Bounce',
        'A quick start, a short fall and a short release.',
        { 'env.attack': 2, 'env.decay': 5.5, 'env.sustain': 1.5, 'env.release': 4 },
        'tight strokes with air between them.'
      ),
      step(
        'filter',
        'Rosin',
        'The envelope opens a mildly resonant filter.',
        { 'vcf.cutoff': 5.3, 'vcf.res': 3, 'vcf.env': 3 },
        'a scratch at the front of each note.'
      ),
    ],
    context: { 'env.decay': 'The length of the stroke.' },
    tweaks: [
      tweak(
        'vcf.env',
        'Ride VCF ENV from 1.5 to 5',
        'The players press harder. The car gets closer.'
      ),
      tweak('env.decay', 'Raise D to 7', 'The bow stops bouncing and begins to pull.'),
    ],
  },
  {
    id: 'sh09-glass-harmonics',
    name: 'Harmonics on a Violin',
    ref: 'A cold, thin, high string touched and not pressed, swelling out of nothing',
    artist: 'Spectral music',
    tags: ['strings', 'soft', 'cold'],
    level: 2,
    blurb: 'The highest, thinnest sound a string has, and hardly any of it.',
    how: 'Touch a string lightly at a quarter of its length and only one high partial sounds, with a breath of the bow. Here the filter is on the fourth harmonic with strong resonance, and the oscillator is turned down until that harmonic is louder than its own note. The slow attack is a bow being very careful.',
    bpm: 54,
    riff: beatRiff('A3*4 G#3*3 C#4*1 B3*4 E3*4'),
    steps: [
      step(
        'osc',
        'The string you cannot hear',
        'The sawtooth, played low in the mix.',
        { 'vco.wave': 'saw', 'vco.range': '8', 'mix.vco': 6, 'mix.sub': 0 },
        'a quiet buzz.'
      ),
      step(
        'filter',
        'A light finger',
        'Strong resonance, two octaves above the key, on the fourth harmonic.',
        { 'vcf.cutoff': 6.12, 'vcf.res': 9.2, 'vcf.env': 0 },
        'a whistle over a shadow.'
      ),
      step(
        'env',
        'A careful bow',
        'Half a second to arrive, and longer to leave.',
        { 'env.attack': 7.8, 'env.decay': 6, 'env.sustain': 9, 'env.release': 7.4 },
        'light on ice.'
      ),
    ],
    context: { 'vcf.cutoff': 'Which partial the finger is touching.' },
    tweaks: [
      tweak(
        'vcf.cutoff',
        'Move CUTOFF FREQ. to 5.74',
        'The finger moves to the third harmonic, a fifth above the octave.'
      ),
      tweak('vcf.res', 'Lower RESONANCE to 4', 'The finger presses, and it is only a violin.'),
    ],
  },
  {
    id: 'sh09-hurdy-gurdy',
    name: 'Hurdy-Gurdy',
    ref: 'A wheel rubbing a string without a break, with a buzz that jumps with the crank',
    artist: 'Medieval dance',
    tags: ['strings', 'rhythm', 'medieval', 'folk'],
    level: 3,
    blurb: 'A string bowed by a wheel, so the bow never has to turn round.',
    how: 'The wheel never stops, so the tone never does. The VCA is on GATE and the notes are joined. The rhythm comes from the player’s wrist, which jerks the crank and makes a loose bridge rattle. Here the modulator strikes the envelope, and it narrows the pulse: a buzz that jumps, on a tone that does not get any louder.',
    bpm: 108,
    riff: line(
      'D4^ E4^ F4^ G4^',
      'A4:2^ . G4^ F4^',
      'E4^ F4^ G4^ E4^',
      'D4:3^ . . C4^',
      'D4^ E4^ F4^ G4^',
      'A4^ C5^ A4^ G4^',
      'F4^ E4^ C4^ E4^',
      'D4:4 . . .'
    ),
    steps: [
      step(
        'osc',
        'A wheel on a string',
        'The pulse, with its width given to the envelope.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'env',
          'vco.pw': 9,
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 5,
          'sub.mode': 'sq1',
          'vca.mode': 'gate',
        },
        'a nasal, steady tone.'
      ),
      step(
        'filter',
        'A wooden body',
        'A resonant bump, held still.',
        { 'vcf.cutoff': 6.6, 'vcf.res': 4, 'vcf.env': 0 },
        'something old, in a barrel.'
      ),
      step(
        'env',
        'Jerk the crank',
        'LFO trigger twice a beat, with a short decay on the pulse width.',
        {
          'env.mode': 'lfo',
          'lfo.rate': 6,
          'env.attack': 0,
          'env.decay': 5.4,
          'env.sustain': 0,
          'env.release': 5.4,
        },
        'a buzz that skips under the tune.'
      ),
    ],
    context: { 'vco.pw': 'How loose the bridge is.', 'lfo.rate': 'The wrist.' },
    tweaks: [
      tweak(
        'vco.pw',
        'Ride PULSE WIDTH from 4 to 9.5',
        'The dancers have arrived, and the wrist gets to work.'
      ),
      tweak('lfo.rate', 'Raise RATE to 7.4', 'The jig doubles.'),
    ],
  },
  {
    id: 'sh09-section-of-one',
    name: 'Section of One',
    ref: 'A slow, warm string line that sounds like six players and is one pulse wave',
    artist: 'Disco ballad',
    tags: ['strings', 'pwm', 'warm', '70s'],
    level: 1,
    blurb: 'Six violins, five of them imaginary.',
    how: 'Players in a section are never quite in tune with one another, and the beating between them is what makes strings sound wide. A swept pulse beats too. Set RATE to about one a second, up an octave, with the sub below for violas, and give it a slow bow. It is not a string section, but it does the job.',
    bpm: 76,
    riff: beatRiff('E4*1.5 D4*0.5 C4*2 G4*1.5 F4*0.5 E4*2 A4*1.5 G4*0.5 F4*1 E4*1 D4*4'),
    steps: [
      step(
        'osc',
        'Violins',
        'The pulse on LFO, up an octave, with a deep sweep.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'lfo',
          'vco.pw': 7.5,
          'vco.range': '4',
          'mix.vco': 9,
          'lfo.rate': 3.5,
        },
        'a shimmering tone.'
      ),
      step(
        'mixer',
        'Violas',
        'The sub, an octave down.',
        { 'sub.mode': 'sq1', 'mix.sub': 5 },
        'a fuller section.'
      ),
      step(
        'env',
        'Bows',
        'Slow to start and slow to stop, through a soft filter.',
        {
          'env.attack': 6.8,
          'env.decay': 6,
          'env.sustain': 9,
          'env.release': 6.4,
          'vcf.cutoff': 5.7,
          'vcf.res': 0.5,
          'vcf.env': 1,
        },
        'long, warm strokes.'
      ),
    ],
    context: { 'lfo.rate': 'How badly the players are tuned.' },
    tweaks: [
      tweak('lfo.rate', 'Lower RATE to 1.8', 'A better section, and a smaller one.'),
      tweak('vcf.cutoff', 'Ride CUTOFF FREQ. from 4.5 to 7', 'They take their mutes off.'),
    ],
  },
  {
    id: 'sh09-fog-note',
    name: 'Fog on One Note',
    ref: 'A single long note, dark and slowly turning, doing the work of a chord',
    artist: 'Dub techno',
    tags: ['drone', 'pwm', 'ambient'],
    level: 1,
    blurb: 'You do not need three notes. You need one, and patience.',
    how: 'Some sounds fill the room and ask for nothing. One voice can do it if the tone keeps moving. The pulse turns slowly, the sub sits two octaves down, and the attack and release are so long that one note leans on the next. Choose the notes for the bass under them, and let the ear fill in the chord.',
    bpm: 70,
    riff: beatRiff('D4*6 C4*2 A3*6 C4*2'),
    steps: [
      step(
        'osc',
        'Something that turns',
        'The pulse, swept very slowly.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'lfo',
          'vco.pw': 8,
          'lfo.rate': 1.2,
          'vco.range': '8',
          'mix.vco': 8,
        },
        'a hollow, shifting tone.'
      ),
      step(
        'mixer',
        'Depth',
        'The square two octaves below.',
        { 'sub.mode': 'sq2', 'mix.sub': 7 },
        'a floor under it.'
      ),
      step(
        'env',
        'No edges',
        'A second to come in, and longer to go.',
        {
          'env.attack': 8.6,
          'env.decay': 7,
          'env.sustain': 9,
          'env.release': 8.4,
          'vcf.cutoff': 4.8,
          'vcf.res': 2.5,
          'vcf.env': 1.5,
        },
        'fog.'
      ),
    ],
    context: { 'vcf.cutoff': 'The thickness of the fog.' },
    tweaks: [
      tweak(
        'vcf.cutoff',
        'Ride CUTOFF FREQ. from 4 to 6.5, very slowly',
        'It lifts, and there is a harbour.'
      ),
      tweak('vco.pw', 'Lower PULSE WIDTH to 2', 'The turning stops, and the note is just a note.'),
    ],
  },
  {
    id: 'sh09-opening-hand',
    name: 'Opening like a Hand',
    ref: 'A held note that starts closed and unfolds for several seconds',
    artist: 'New age',
    tags: ['drone', 'inverted', 'ambient', 'soft'],
    level: 2,
    blurb: 'It is loud from the start and bright only at the end.',
    how: 'A swell usually means a slow attack, and then you wait in silence. Here there is no wait. The inverted envelope shuts the filter at the start and takes several seconds to let it go. So the note is there at once, soft and dark, and then opens. RESONANCE draws a slow line up through the harmonics as it goes.',
    bpm: 60,
    riff: beatRiff('G3*4 D4*4 E4*4 C4*4'),
    steps: [
      step(
        'osc',
        'A rich, wide wave',
        'The sawtooth with the sub below.',
        {
          'vco.wave': 'saw',
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 5,
          'sub.mode': 'sq1',
          'vca.mode': 'gate',
        },
        'a flat, bright tone.'
      ),
      step(
        'filter',
        'A closed hand',
        'ENV inverted, deep, with resonance to mark the movement.',
        { 'vcf.envMode': 'env_inv', 'vcf.cutoff': 7, 'vcf.env': 5, 'vcf.res': 5 },
        'a dark hum.'
      ),
      step(
        'env',
        'Open it',
        'A little attack for the join, and a decay of several seconds.',
        { 'env.attack': 3, 'env.decay': 8.8, 'env.sustain': 0, 'env.release': 6 },
        'one long “oo” becoming an “ah”.'
      ),
    ],
    context: { 'env.decay': 'How slowly the hand opens.' },
    tweaks: [
      tweak('env.decay', 'Ride D from 7.5 to 9.5', 'The hand opens, and then almost does not.'),
      tweak('vcf.res', 'Raise RESONANCE to 8', 'You can hear each harmonic being let go.'),
    ],
  },
  {
    id: 'sh09-muted-trumpet',
    name: 'Muted Trumpet',
    ref: 'A small, tight, buzzing horn close to the microphone, after midnight',
    artist: 'Cool jazz',
    tags: ['brass', 'jazz', 'soft'],
    level: 2,
    blurb: 'It says very little, and it says it into your ear.',
    how: 'A metal mute takes out a trumpet’s body and leaves a narrow, buzzing band. That is a thin pulse through a resonant filter. The attack is the tongue: quick, but not instant. The filter opens only a little with the breath, since a muted horn cannot get much brighter. Leave rests. They are most of the style.',
    bpm: 78,
    riff: beatRiff(
      '-*1 G4*0.5 A#4*0.5 C5*1.5 A#4*0.5 -*0.5 F4*0.5 G4*2.5 -*0.5 -*0.5 D#4*0.5 F4*0.5 G4*0.5 A#4*1 G4*0.5 F4*0.5 D4*3.5 C4*0.5'
    ),
    steps: [
      step(
        'osc',
        'Lips',
        'A narrow pulse, set by hand.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'manual',
          'vco.pw': 7.2,
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 0,
        },
        'a nasal buzz.'
      ),
      step(
        'filter',
        'A metal mute',
        'A strong bump, and little else.',
        { 'vcf.cutoff': 6, 'vcf.res': 5.5, 'vcf.env': 1.4 },
        'a small, pinched horn.'
      ),
      step(
        'env',
        'The tongue',
        'A quick, soft start.',
        {
          'env.attack': 4.2,
          'env.decay': 6,
          'env.sustain': 7,
          'env.release': 4.2,
          'glide.time': 0.7,
        },
        'a “tah”, very close.'
      ),
      step(
        'lfo',
        'The slightest shake',
        'A narrow, late vibrato.',
        { 'lfo.mode': 'sine', 'lfo.rate': 6.7, 'lfo.delay': 6.5, 'vco.mod': 1.2 },
        'long notes with a tremor at the end.'
      ),
    ],
    context: { 'vcf.res': 'The mute.' },
    tweaks: [
      tweak('vcf.res', 'Lower RESONANCE to 1', 'The mute comes out.'),
      tweak(
        'vcf.cutoff',
        'Ride CUTOFF FREQ. between 5.4 and 7',
        'A hand opens and closes over the bell.'
      ),
    ],
  },
  {
    id: 'sh09-tuba-parade',
    name: 'Tuba on Parade',
    ref: 'A big, round, breathy brass bass going up the street, one note to a step',
    artist: 'New Orleans brass band',
    tags: ['brass', 'low', 'parade'],
    level: 1,
    blurb: 'Oom. Mind the kerb. Pah.',
    how: 'A tuba is mostly its first few harmonics, with a soft “puh” where the breath gets it going. A gentle ATTACK moves the filter and the VCA together, which is the breath. The filter opens less than two octaves, so it never blares. A little sag after the start is a man running out of air while walking.',
    bpm: 98,
    riff: beatRiff(
      'A#2*1 F2*0.5 A#2*0.5 D3*1 A#2*0.5 G2*0.5 C3*0.75 C3*0.25 A2*0.5 C3*0.5 F2*1 G2*0.5 A2*0.5'
    ),
    steps: [
      step(
        'osc',
        'Brass',
        'The sawtooth, down an octave.',
        { 'vco.wave': 'saw', 'vco.range': '16', 'mix.vco': 10, 'mix.sub': 0 },
        'a rasp.'
      ),
      step(
        'env',
        'Breath',
        'A soft attack and a slight fall.',
        { 'env.attack': 4.8, 'env.decay': 6.2, 'env.sustain': 6, 'env.release': 4 },
        'a push at the front of each note.'
      ),
      step(
        'filter',
        'A great deal of pipe',
        'A low cutoff, which the breath opens less than two octaves.',
        { 'vcf.cutoff': 4.4, 'vcf.res': 1, 'vcf.env': 2.5 },
        'round, slow, cheerful notes.'
      ),
    ],
    context: { 'env.attack': 'The size of the breath.' },
    tweaks: [
      tweak('vcf.env', 'Raise VCF ENV to 4.5', 'A trombone has pushed in.'),
      tweak('env.sustain', 'Lower S to 2', 'He is very out of breath.'),
    ],
  },
  {
    id: 'sh09-bamboo-breath',
    name: 'Bamboo and Breath',
    ref: 'A breathy flute where you hear the air first and the note second',
    artist: 'Meditation music',
    tags: ['wind', 'noise', 'soft', 'world'],
    level: 2,
    blurb: 'There is no oscillator. It is breath, all the way through.',
    how: 'NOISE goes into a filter that is on the point of ringing. The filter pulls a pitch out of the hiss, and since it follows the keys, you can play a tune on breath. The pitch is not quite steady, because noise is not, and that is why it sounds blown. The delayed sine adds a slow waver to the long notes.',
    bpm: 60,
    riff: beatRiff('D4*2.5 F4*0.5 G4*3 A4*0.5 G4*0.5 F4*0.5 D4*0.5 C4*1 D4*3 A3*1 C4*0.5 D4*2.5'),
    steps: [
      step(
        'osc',
        'Air',
        'WAVEFORM to NOISE.',
        { 'vco.wave': 'noise', 'mix.vco': 6, 'mix.sub': 0 },
        'a hiss.'
      ),
      step(
        'filter',
        'Bamboo',
        'RESONANCE very near the top, with the cutoff on the pitch of the key.',
        { 'vcf.res': 9.7, 'vcf.cutoff': 4.3, 'vcf.env': 0.5 },
        'a note in the breath.'
      ),
      step(
        'env',
        'Lungs',
        'A soft start and a slow finish, with a small slide between notes.',
        {
          'env.attack': 5.6,
          'env.decay': 6,
          'env.sustain': 8,
          'env.release': 6,
          'glide.time': 1.2,
        },
        'air first, and then a flute.'
      ),
      step(
        'lfo',
        'The head moves',
        'A slow, small, late waver on the filter.',
        { 'lfo.mode': 'sine', 'lfo.rate': 6, 'lfo.delay': 6, 'vcf.mod': 0.15 },
        'long notes shaking gently.'
      ),
    ],
    context: { 'vcf.res': 'The balance of note and air.' },
    tweaks: [
      tweak('vcf.res', 'Ride RESONANCE from 8.5 to 10', 'From a sigh to a whistle.'),
      tweak('mix.vco', 'Raise the VCO slider to 9', 'He is blowing much too hard.'),
    ],
  },
  {
    id: 'sh09-horns-that-fall',
    name: 'Horns that Fall Off',
    ref: 'Short, bright horn stabs that drop away at the end, a soul section with its elbows out',
    artist: 'Soul',
    tags: ['brass', 'bender', 'soul', '60s'],
    level: 2,
    blurb: 'Hit the note, hold it, and let it drop off the edge of the table.',
    how: 'A horn section ends a stab by letting the pitch slide away while the breath stops, so the note falls and dulls together. One pull on the lever does both here, with the VCO slider set for a drop of nine semitones and the VCF slider beside it. The envelope is the blow: a short attack, and a bright front.',
    bpm: 112,
    riff: beatRiff('-*0.5 A#3*0.5 D4*0.5 F4*1.5 -*1 -*0.5 F4*0.25 F4*0.25 G4*0.5 F4*0.5 D4*2'),
    steps: [
      step(
        'osc',
        'The section',
        'The sawtooth, with the sub for the baritone.',
        { 'vco.wave': 'saw', 'vco.range': '8', 'mix.vco': 10, 'mix.sub': 5, 'sub.mode': 'sq1' },
        'a wide buzz.'
      ),
      step(
        'env',
        'Blow',
        'A short attack, a small fall and a high sustain.',
        {
          'env.attack': 3.8,
          'env.decay': 5.8,
          'env.sustain': 7,
          'env.release': 3.6,
          'vcf.cutoff': 5,
          'vcf.res': 1.5,
          'vcf.env': 4,
        },
        'stabs with a hard front.'
      ),
      step(
        'mod',
        'Fall off',
        'The bender’s VCO up to 7.5 for a drop of nine semitones, and its VCF at 5. The song pulls the pitch wheel down as the long notes end.',
        { 'bend.vco': 7.5, 'bend.vcf': 5 },
        'the last note tumbling away.'
      ),
    ],
    context: { 'bend.vco': 'The height of the table.' },
    tweaks: [
      tweak(
        'bend.vco',
        'Pull the pitch wheel down just before you let a long note go',
        'A fall. Do it too early and it is only a wrong note.'
      ),
      tweak('env.attack', 'Raise A to 6', 'A section with its heart broken.'),
    ],
  },
];
