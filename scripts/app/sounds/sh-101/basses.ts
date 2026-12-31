/**
 * The SH-101's basses (`f-library-blueprint` t-520): what one oscillator, its sub-oscillator and one envelope can hold
 * up, and what the LFO, the bender and AUTO portamento do to a line. Every control a lesson depends on is set in it.
 * Their songs are in `songs.ts`, their effects in `effects.ts`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { riffLine as line } from '@/scripts/app/sounds/riff-songs';
import {
  attack,
  clock,
  cutoff,
  decay,
  glide,
  lfo,
  step,
  turn,
} from '@/scripts/app/sounds/sh-101/kit';

export const BASSES: SoundSpec[] = [
  // ── The mixer: one oscillator and what is under it ──
  {
    id: 'sh101-three-floors-down',
    name: 'Three Floors Down',
    ref: 'The three positions of the SUB OSC switch, heard under one steady line',
    artist: 'Bass music',
    tags: ['bass', 'sub', 'lesson'],
    level: 1,
    blurb: 'One bass line with three different cellars. The switch beside SUB OSC picks which.',
    how: 'The sub-oscillator is a second wave cut from the first, so it is always in tune. Its switch has three positions: a square one octave down, a square two octaves down, and a narrow pulse two octaves down. The first is warm, the second is deep, and the third is deep but buzzes, so you can still follow it on small speakers.',
    bpm: 100,
    riff: line(
      'E2:2 . . E2',
      '. . G2:2 .',
      'E2:2 . . D2',
      '. . B1:2 .',
      'E2:2 . . E2',
      '. . A2:2 .',
      'G2:2 . D2:2 .',
      'E2:2 . B1:2 .'
    ),
    steps: [
      step(
        'Leave only the sub',
        'mixer',
        'The sawtooth is down to a whisper, so nearly all you hear is the sub-oscillator.',
        { 'mix.saw': 2, 'mix.pulse': 0, 'mix.sub': 9, 'sub.wave': 'oct1_square' },
        'a hollow, steady tone below the note you play.'
      ),
      step(
        'Round it off',
        'filter',
        'FREQ takes the buzz off the square and leaves a few harmonics to tell the notes by.',
        { 'vcf.freq': cutoff(420), 'vcf.res': 1, 'vcf.env': 0, 'vcf.kybd': 4 }
      ),
      step(
        'Give it a clean end',
        'env',
        'Full sustain and a short release: on, then off.',
        { 'env.attack': 0, 'env.decay': 0, 'env.sustain': 10, 'env.release': decay(0.05) },
        'notes like blocks, all one height.'
      ),
    ],
    context: { 'sub.wave': 'In this sound: which cellar you are in. The song changes it.' },
    tweaks: [
      turn(
        'sub.wave',
        'Move the SUB OSC switch to 2 octaves down, square, then to 2 octaves down, pulse',
        'The floor drops an octave, then starts to buzz.'
      ),
      turn(
        'mix.saw',
        'Raise SAW to 7',
        'The line moves up to the front and the sub becomes a shadow.'
      ),
    ],
  },
  {
    id: 'sh101-steppers-dub-bass',
    name: 'Steppers’ Bass',
    ref: 'The sub-heavy bass lines of steppers’ dub, made for a wall of speakers',
    artist: 'Steppers dub',
    tags: ['bass', 'sub', 'dub'],
    level: 1,
    blurb: 'Long, round notes with almost no top at all. It moves air more than it makes a sound.',
    how: 'A pulse at its widest is a square, and a square with the filter nearly shut is close to a pure tone. The sub-oscillator an octave below fills the rest. A few hundredths of a second of attack take the click off, so each note leans in like someone pushing a heavy door.',
    bpm: 142,
    riff: line(
      'G2:3 . . .',
      '. . A#2:2 .',
      'C3:3 . . .',
      'A#2:2 . G2:2 .',
      'F2:3 . . .',
      '. . G2:2 .',
      'D2:4 . . .',
      'F2:2 . D2:2 .'
    ),
    steps: [
      step(
        'A square and its sub',
        'mixer',
        'PULSE with the width at 0, which is a square, and SUB OSC an octave under it.',
        {
          'mix.saw': 0,
          'mix.pulse': 7,
          'mix.sub': 8,
          'sub.wave': 'oct1_square',
          'vco.pw': 0,
          'vco.pwm_mode': 'man',
        }
      ),
      step(
        'Shut nearly everything out',
        'filter',
        'FREQ so low that only the bottom of the wave is left.',
        { 'vcf.freq': cutoff(190), 'vcf.res': 0, 'vcf.env': 0, 'vcf.kybd': 5 },
        'a tone you feel in the chest before you hear it.'
      ),
      step(
        'Lean into each note',
        'env',
        'A slight attack and a rounded end, with no decay between.',
        {
          'env.attack': attack(0.025),
          'env.decay': 0,
          'env.sustain': 10,
          'env.release': decay(0.12),
        }
      ),
    ],
    context: { 'vcf.freq': 'In this sound: how much of the line a small speaker can hear.' },
    tweaks: [
      turn(
        'vcf.freq',
        'Raise FREQ to 5 and bring it back',
        'The square’s hollow voice comes up, then sinks.'
      ),
      turn('env.attack', 'Lower A to 0', 'A small knock at the front of every note.'),
    ],
  },
  {
    id: 'sh101-garage-organ-bass',
    name: 'Garage Organ Bass',
    ref: 'The hollow, organ-like basses of 1990s UK garage',
    artist: 'UK garage',
    tags: ['bass', 'organ', '90s'],
    level: 1,
    blurb: 'A short, woody bass that skips round the kick drum.',
    how: 'Two squares an octave apart are the first two pipes of an organ. The filter leaves them hollow rather than bright, and a short decay to half level gives each note a knock and then a hum. The gaps do the rest: a garage bass is as much about where it is not.',
    bpm: 132,
    riff: line(
      'C2:2 . . C2',
      '. . C3 .',
      '. D#2:2 . .',
      'F2 . . G2',
      '. . C2:2 .',
      '. C2 . .',
      'A#1:2 . . A#2',
      '. . G1:2 .'
    ),
    steps: [
      step(
        'Two pipes',
        'mixer',
        'The square and the sub an octave below it, level with each other.',
        {
          'mix.saw': 0,
          'mix.pulse': 8,
          'mix.sub': 8,
          'sub.wave': 'oct1_square',
          'vco.pw': 0,
          'vco.pwm_mode': 'man',
        }
      ),
      step(
        'Keep it hollow',
        'filter',
        'FREQ low, with a small push from the envelope and KYBD half up so the high notes speak too.',
        { 'vcf.freq': cutoff(330), 'vcf.res': 2, 'vcf.env': 3, 'vcf.kybd': 5 },
        'a wooden “dup” rather than a buzz.'
      ),
      step('Knock, then hum', 'env', 'A short decay to half level, and a short tail.', {
        'env.attack': 0,
        'env.decay': decay(0.09),
        'env.sustain': 5,
        'env.release': decay(0.06),
      }),
    ],
    context: { 'env.sustain': 'In this sound: how much hum is left after the knock.' },
    tweaks: [
      turn('env.sustain', 'Lower S to 0', 'Only the knock: it turns into a drum with a pitch.'),
      turn('vcf.freq', 'Raise FREQ to 6.5', 'A brighter organ, further from the speakers’ floor.'),
    ],
  },
  {
    id: 'sh101-grime-square',
    name: 'Cold Square Bass',
    ref: 'The bare square-wave basses of early 2000s grime',
    artist: 'Grime',
    tags: ['bass', 'square', '2000s'],
    level: 1,
    blurb: 'One square wave, wide open and switched on and off. There is nothing to hide behind.',
    how: 'This patch is nearly nothing. The VCA is on GATE, so the envelope does no work: a note is on while the key is down. The filter is far enough open to let the square’s hollow edge through. All of the character comes from the notes and from the silence between them.',
    bpm: 140,
    riff: line(
      'F2:3 . . .',
      '. . . F2',
      'G#2:3 . . G2',
      '. . F2:2 .',
      'C2:3 . . .',
      '. . . C2',
      'D#2:3 . . E2',
      '. . C2:2 .'
    ),
    steps: [
      step('One square', 'mixer', 'PULSE alone, with PULSE WIDTH at 0.', {
        'mix.saw': 0,
        'mix.sub': 0,
        'mix.pulse': 9,
        'vco.pw': 0,
        'vco.pwm_mode': 'man',
      }),
      step(
        'Switch it',
        'amp',
        'VCA on GATE: full on while the key is down.',
        { 'vca.mode': 'gate' },
        'hard edges at both ends of the note.'
      ),
      step(
        'Take off the glare',
        'filter',
        'FREQ in the middle keeps the bite and drops the fizz.',
        {
          'vcf.freq': cutoff(1100),
          'vcf.res': 1,
          'vcf.env': 0,
          'vcf.kybd': 3,
        }
      ),
    ],
    context: { 'vca.mode': 'In this sound: a light switch. The envelope sliders do nothing here.' },
    tweaks: [
      turn('vcf.freq', 'Lower FREQ to 4', 'The same line heard through a wall.'),
      turn('vco.pw', 'Raise PULSE WIDTH to 6', 'A thinner, meaner tone with less floor.'),
    ],
  },
  {
    id: 'sh101-post-punk-pick',
    name: 'Post-Punk Eighths',
    ref: 'The driving eighth-note basses of late 1970s post-punk, played with a pick',
    artist: 'Post-punk',
    tags: ['bass', '70s', 'rock'],
    level: 1,
    blurb: 'Straight eighths with a scrape on the front of each one.',
    how: 'A pick makes a scratch before the string sounds. Here NOISE is that scratch. It is mixed low, and since the envelope opens the filter only for an instant, the noise is heard at the front of the note and then shut away. What stays is a narrow pulse, thin and stubborn like an old bass amplifier turned up.',
    bpm: 156,
    riff: line(
      'A1:2 . A1:2 .',
      'A1:2 . A1:2 .',
      'C2:2 . C2:2 .',
      'C2:2 . B1:2 .',
      'G1:2 . G1:2 .',
      'G1:2 . G1:2 .',
      'D2:2 . D2:2 .',
      'E2:2 . G2:2 .'
    ),
    steps: [
      step(
        'A thin string',
        'osc',
        'The pulse narrowed by hand, with a little sawtooth for the wire.',
        { 'mix.pulse': 8, 'mix.saw': 3, 'mix.sub': 0, 'vco.pw': 5, 'vco.pwm_mode': 'man' },
        'a nasal, reedy bass.'
      ),
      step('Add the scrape', 'mixer', 'Some NOISE. Until the filter is closed it only hisses.', {
        'mix.noise': 4,
      }),
      step(
        'Let the scrape out for an instant',
        'filter',
        'FREQ low and ENV high: the filter opens with the pick and closes behind it.',
        { 'vcf.freq': cutoff(300), 'vcf.res': 2, 'vcf.env': 5.5, 'vcf.kybd': 3 }
      ),
      step(
        'Drive it on',
        'env',
        'A quick decay to a firm sustain, and almost no gap before the next.',
        {
          'env.attack': 0,
          'env.decay': decay(0.07),
          'env.sustain': 3.5,
          'env.release': decay(0.04),
        }
      ),
    ],
    context: { 'mix.noise': 'In this sound: the pick on the string.' },
    tweaks: [
      turn('mix.noise', 'Raise NOISE to 8', 'A worn-out pick and a very cheap amplifier.'),
      turn(
        'vcf.freq',
        'Ride FREQ from 4.9 up to 6.5 and back',
        'The bass steps forward for the chorus.'
      ),
    ],
  },
  // ── The filter and the envelope ──
  {
    id: 'sh101-deep-house-round',
    name: 'Round House Bass',
    ref: 'The soft, off-beat basses of late 1980s deep house',
    artist: 'Deep house',
    tags: ['bass', 'house', '80s'],
    level: 1,
    blurb: 'Warm, short and never in a hurry. It sits in the holes the kick leaves.',
    how: 'The sawtooth and the sub in equal parts, with the filter closed until the saw has lost its edge. The envelope opens it just enough for a soft “b” at the front. With the release a little longer than the gap allows, the notes nearly touch.',
    bpm: 122,
    riff: line(
      '. . A1:2 .',
      '. A1 . C2',
      '. . E2:2 .',
      '. D2 . C2',
      '. . F1:2 .',
      '. F1 . A1',
      '. . G1:2 .',
      '. B1 . D2'
    ),
    steps: [
      step('Half wood, half floor', 'mixer', 'SAW and SUB OSC side by side.', {
        'mix.saw': 6,
        'mix.sub': 7,
        'mix.pulse': 0,
        'sub.wave': 'oct1_square',
      }),
      step(
        'Close it down',
        'filter',
        'A low FREQ with a small lift from the envelope.',
        { 'vcf.freq': cutoff(240), 'vcf.res': 1.5, 'vcf.env': 3, 'vcf.kybd': 5 },
        'a round “bom” with no buzz in it.'
      ),
      step('Let the notes lean on each other', 'env', 'A medium decay and a soft tail.', {
        'env.attack': 0,
        'env.decay': decay(0.28),
        'env.sustain': 4,
        'env.release': decay(0.12),
      }),
    ],
    context: { 'vcf.freq': 'In this sound: how late in the night it is.' },
    tweaks: [
      turn(
        'vcf.freq',
        'Raise FREQ slowly from 4.2 to 6',
        'The bass coming out from under the chords.'
      ),
      turn('env.release', 'Lower R to 2', 'The same line played by a tidier, stiffer hand.'),
    ],
  },
  {
    id: 'sh101-rave-offbeat',
    name: 'Off-Beat Rave Bass',
    ref: 'The bouncing off-beat basses of early 1990s rave',
    artist: 'Rave',
    tags: ['bass', 'rave', '90s'],
    level: 1,
    blurb: 'A bright bark on every off-beat, straight between the kicks.',
    how: 'The kick has the beat and the bass has the gap, so neither has to give way. The sound is a saw with a sub under it, and the envelope throws the filter wide open and shuts it at once. No sustain: by the time the next kick lands the note is gone.',
    bpm: 138,
    riff: line(
      '. . D2 .',
      '. . D2 .',
      '. . D2 .',
      '. . F2 D2',
      '. . C2 .',
      '. . C2 .',
      '. . A#1 .',
      '. A#1 A1 C2'
    ),
    steps: [
      step('Saw over square', 'mixer', 'The sawtooth for the bark and the sub for the weight.', {
        'mix.saw': 8,
        'mix.sub': 6,
        'mix.pulse': 0,
        'sub.wave': 'oct1_square',
      }),
      step(
        'Throw it open',
        'filter',
        'FREQ low, ENV high and a little RES for the edge.',
        { 'vcf.freq': cutoff(150), 'vcf.res': 3.5, 'vcf.env': 6.5, 'vcf.kybd': 2 },
        'a “wow” squeezed into a tenth of a second.'
      ),
      step(
        'Get out of the way',
        'env',
        'No sustain, and a decay that is over before the next kick.',
        {
          'env.attack': 0,
          'env.decay': decay(0.2),
          'env.sustain': 0,
          'env.release': decay(0.15),
        }
      ),
    ],
    context: { 'vcf.env': 'In this sound: how wide the bark is. The song rides it.' },
    tweaks: [
      turn('vcf.env', 'Ride ENV from 4 up to 8 over two bars', 'A mutter that builds to a shout.'),
      turn('env.decay', 'Raise D to 7.5', 'The bark becomes a growl and gets in the kick’s way.'),
    ],
  },
  {
    id: 'sh101-ebm-hammer',
    name: 'Body Music Hammer',
    ref: 'The hard sixteenth-note basses of 1980s EBM',
    artist: 'EBM',
    tags: ['bass', 'industrial', '80s'],
    level: 1,
    blurb: 'Sixteenths like a machine press, each one shut off dead.',
    how: 'Every slider in this sound is there to make the notes shorter and harder. The pulse and the saw are mixed at once, which one oscillator here can do. The envelope is a spike with nothing after it. The line hardly moves, because what matters is that it never stops.',
    bpm: 124,
    riff: line(
      'E1 E1 E2 E1',
      'E1 G1 E1 E2',
      'E1 E1 E2 E1',
      'D2 E1 B1 D1',
      'E1 E1 E2 E1',
      'E1 G1 E1 E2',
      'C2 C1 C2 C1',
      'D2 D1 D#2 D#1'
    ),
    steps: [
      step(
        'Two waves from one oscillator',
        'mixer',
        'SAW and PULSE together, both from the same VCO, so they lock into one hard wave.',
        {
          'mix.saw': 7,
          'mix.pulse': 7,
          'mix.sub': 4,
          'sub.wave': 'oct1_square',
          'vco.pw': 4,
          'vco.pwm_mode': 'man',
        },
        'a denser buzz than either wave has alone.'
      ),
      step('Make it spit', 'filter', 'A low FREQ thrown a long way by the envelope.', {
        'vcf.freq': cutoff(170),
        'vcf.res': 4,
        'vcf.env': 6,
        'vcf.kybd': 4,
      }),
      step('Cut it dead', 'env', 'A very short decay, no sustain and hardly any release.', {
        'env.attack': 0,
        'env.decay': decay(0.1),
        'env.sustain': 0,
        'env.release': decay(0.04),
      }),
    ],
    context: { 'env.decay': 'In this sound: the length of the hammer’s stroke.' },
    tweaks: [
      turn(
        'env.decay',
        'Ride D from 4.6 up to 6.2 and back',
        'The hammer opens into a growl and shuts again.'
      ),
      turn('vcf.res', 'Raise RES to 7', 'A squelch on every stroke: less factory, more acid.'),
    ],
  },
  {
    id: 'sh101-filter-house-bass',
    name: 'Under the Lid',
    ref: 'The slow filter sweeps of 1990s filter house, on the bass alone',
    artist: 'Filter house',
    tags: ['bass', 'house', '90s'],
    level: 1,
    blurb: 'A funky line that starts under water and comes up for air.',
    how: 'The envelope hardly touches the filter here. FREQ is yours to move, slowly, over whole bars. RES puts a soft ring at the edge of the sweep, so the ear can follow it upwards. The line itself is loud and busy, but you do not find that out until the lid is off.',
    bpm: 126,
    riff: line(
      'D2 . D2 F2',
      '. D2 . A2',
      'C3 . A2 .',
      'G2 F2 . D2',
      'D2 . D2 F2',
      '. D2 . C2',
      'A1 . C2 .',
      'D2 . F2 E2'
    ),
    steps: [
      step(
        'A bright, busy wave',
        'mixer',
        'SAW and PULSE full up: there has to be something to uncover.',
        {
          'mix.saw': 8,
          'mix.pulse': 6,
          'mix.sub': 5,
          'sub.wave': 'oct1_square',
          'vco.pw': 3,
          'vco.pwm_mode': 'man',
        }
      ),
      step(
        'Clip the notes',
        'env',
        'A short decay to a middling sustain keeps the line on its toes.',
        {
          'env.attack': 0,
          'env.decay': decay(0.14),
          'env.sustain': 5,
          'env.release': decay(0.05),
        }
      ),
      step(
        'Put the lid on',
        'filter',
        'FREQ right down, with RES up to mark the edge. ENV stays low, so your hand does the work.',
        { 'vcf.freq': 4, 'vcf.res': 5, 'vcf.env': 1.5, 'vcf.kybd': 3 },
        'the line as if the party were next door.'
      ),
    ],
    context: { 'vcf.freq': 'In this sound: the lid. The song lifts it and puts it back.' },
    tweaks: [
      turn(
        'vcf.freq',
        'Raise FREQ from 4 to 8 as slowly as you can',
        'The whole room filling up with it.'
      ),
      turn(
        'vcf.res',
        'Raise RES to 7.5 and sweep FREQ again',
        'A whistle riding on top of the sweep.'
      ),
    ],
  },
  {
    id: 'sh101-disco-octaves',
    name: 'Disco Octaves',
    ref: 'The octave-jumping basses of late 1970s disco',
    artist: 'Disco',
    tags: ['bass', 'disco', '70s'],
    level: 1,
    blurb: 'Low, high, low, high. The feet do not get a choice.',
    how: 'A bass guitarist plays this with a thumb and a popping finger. Here KYBD does the popping: the filter follows the keys, so the high octave comes out brighter than the low one without any change of touch. The decay is the length of the string before the hand stops it.',
    bpm: 118,
    riff: line(
      'A1 . A2 .',
      'A1 . A2 A1',
      'A1 . A2 .',
      'G2 . A2 .',
      'F1 . F2 .',
      'F1 . F2 F1',
      'G1 . G2 .',
      'E2 . G2 E2'
    ),
    steps: [
      step('A plain string', 'mixer', 'Mostly sawtooth, with the sub kept low.', {
        'mix.saw': 8,
        'mix.sub': 3,
        'mix.pulse': 0,
        'sub.wave': 'oct1_square',
      }),
      step(
        'Let the top pop',
        'filter',
        'KYBD at 8, so the cutoff climbs nearly an octave when the line does.',
        { 'vcf.freq': cutoff(620), 'vcf.res': 2, 'vcf.env': 3.5, 'vcf.kybd': 8 },
        'the high notes snapping and the low ones thudding.'
      ),
      step('Stop the string', 'env', 'A decay of about a fifth of a second, down to nothing.', {
        'env.attack': 0,
        'env.decay': decay(0.22),
        'env.sustain': 0,
        'env.release': decay(0.08),
      }),
    ],
    context: { 'vcf.kybd': 'In this sound: how much brighter the popped octave is.' },
    tweaks: [
      turn(
        'vcf.kybd',
        'Lower KYBD to 0',
        'Both octaves go equally dull, and the bounce goes flat.'
      ),
      turn(
        'env.decay',
        'Ride D between 5 and 6.8',
        'A tight verse and a loose chorus from the same line.'
      ),
    ],
  },
  {
    id: 'sh101-detroit-sequence-bass',
    name: 'Night Shift Bass',
    ref: 'The restless, resonant sequences of late 1980s Detroit techno',
    artist: 'Detroit techno',
    tags: ['bass', 'techno', '80s'],
    level: 2,
    blurb: 'A minor-key line with a gleam on it, circling the same few notes.',
    how: 'RES is the control to know here. In the middle of its travel it leaves a ring at the cutoff, and the envelope drags that ring through every note. Turned up, the ring gets louder and the bass under it gets thinner, because the filter gives to one and takes from the other. The sub is there to pay the bass back.',
    bpm: 128,
    riff: line(
      'F1 . F1 G#1',
      '. F1 C2 .',
      'D#2 . F1 .',
      'C2 G#1 . F1',
      'F1 . F1 G#1',
      '. F1 C2 .',
      'C#2 . C#1 .',
      'D#2 D#1 . E1'
    ),
    steps: [
      step(
        'Saw, with a debt to pay',
        'mixer',
        'SUB OSC high, to replace what the resonance will take.',
        {
          'mix.saw': 7,
          'mix.sub': 7,
          'mix.pulse': 0,
          'sub.wave': 'oct1_square',
        }
      ),
      step(
        'Drag a ring through it',
        'filter',
        'RES past the middle, and the envelope opening the filter about three octaves.',
        { 'vcf.freq': cutoff(180), 'vcf.res': 5.5, 'vcf.env': 4.5, 'vcf.kybd': 3 },
        'a gleam falling through each note.'
      ),
      step('Short, not dead', 'env', 'A medium decay to a low sustain.', {
        'env.attack': 0,
        'env.decay': decay(0.19),
        'env.sustain': 1.5,
        'env.release': decay(0.08),
      }),
    ],
    context: { 'vcf.res': 'In this sound: the gleam. The song turns it up until it sings.' },
    tweaks: [
      turn(
        'vcf.res',
        'Ride RES from 3 up to 8',
        'From a dull thud to a line with a voice of its own.'
      ),
      turn(
        'mix.sub',
        'Lower SUB OSC to 0 with RES at 8',
        'How much bass the resonance takes away.'
      ),
    ],
  },
  {
    id: 'sh101-wow-bass',
    name: 'Slow-Mouth Bass',
    ref: 'The “wow” basses of early 1980s electro-funk, made by an envelope with an attack',
    artist: 'Electro-funk',
    tags: ['bass', 'funk', '80s'],
    level: 2,
    blurb: 'Each note opens its mouth after it has started. “Wow”, not “ow”.',
    how: 'Most basses open the filter at once and let it fall, which says “ow”. Give the envelope an attack and the filter has to climb first: “wow”. The VCA is on GATE, so the slow attack does not make the note late. The note is there from the start with its mouth shut.',
    bpm: 104,
    riff: line(
      'G1:3 . . .',
      '. . G1 .',
      'A#1:3 . . .',
      'C2:2 . D2 .',
      'G1:3 . . .',
      '. . F2 .',
      'D2:3 . . .',
      'C2:2 . F1:2 .'
    ),
    steps: [
      step(
        'Something to say it with',
        'mixer',
        'Sawtooth and the buzzing sub, for a full row of harmonics.',
        {
          'mix.saw': 8,
          'mix.sub': 6,
          'mix.pulse': 0,
          'sub.wave': 'oct2_pulse',
        }
      ),
      step(
        'Let the note start without the envelope',
        'amp',
        'VCA on GATE. Now the envelope belongs to the filter alone.',
        { 'vca.mode': 'gate' }
      ),
      step(
        'Open slowly, close slowly',
        'env',
        'An attack of about a tenth of a second, then a fall of twice that.',
        { 'env.attack': attack(0.09), 'env.decay': decay(0.3), 'env.sustain': 0, 'env.release': 1 }
      ),
      step(
        'Shape the vowel',
        'filter',
        'FREQ low, RES high enough to speak, and a long throw from ENV.',
        { 'vcf.freq': cutoff(150), 'vcf.res': 6.5, 'vcf.env': 5, 'vcf.kybd': 2 },
        'a “w” at the front of every note.'
      ),
    ],
    context: { 'env.attack': 'In this sound: how long the “w” is.' },
    tweaks: [
      turn('env.attack', 'Lower A to 0', 'The “w” is gone: “ow”.'),
      turn('env.attack', 'Raise A to 6.5', '“Wooow”, too slow for the short notes to finish.'),
      turn('vcf.env', 'Ride ENV from 3.5 to 6.5', 'From a mumble to a shout.'),
    ],
  },
  {
    id: 'sh101-psy-roll',
    name: 'Three After the Kick',
    ref: 'The rolling basses of psychedelic trance: three sixteenths in the gap after every kick',
    artist: 'Psychedelic trance',
    tags: ['bass', 'trance', '90s'],
    level: 2,
    blurb: 'Kick, bass, bass, bass. All three have to be the same, and all three have to be short.',
    how: 'At this speed a sixteenth lasts a tenth of a second, and the kick needs the first one. The bass has to start cleanly, say its note and be silent again three times before the next kick. So D is matched to the tempo, S is at 0, and GATE + TRIG gives each note a fresh envelope, so no two differ.',
    bpm: 144,
    riff: line(
      '. E1 E1 E1',
      '. E1 E1 E1',
      '. E1 E1 E1',
      '. E1 E1 G1',
      '. E1 E1 E1',
      '. E1 E1 E1',
      '. D1 D1 D1',
      '. D1 F1 D#1'
    ),
    steps: [
      step(
        'One saw, no sub',
        'mixer',
        'The notes are low already. A sub under them would only blur the kick.',
        {
          'mix.saw': 9,
          'mix.sub': 0,
          'mix.pulse': 0,
        }
      ),
      step(
        'Every note the same',
        'env',
        'A fresh envelope for each key, over within a sixteenth.',
        {
          'env.trigger': 'gate_trig',
          'env.attack': 0,
          'env.decay': decay(0.12),
          'env.sustain': 0,
          'env.release': decay(0.05),
        }
      ),
      step(
        'A tight pluck',
        'filter',
        'FREQ low and a firm throw from ENV, with KYBD down so the tone never moves.',
        { 'vcf.freq': cutoff(130), 'vcf.res': 2.5, 'vcf.env': 5.5, 'vcf.kybd': 0 },
        'three equal knocks after each beat, and a hole where the kick goes.'
      ),
    ],
    context: { 'env.decay': 'In this sound: it has to finish before the next sixteenth.' },
    tweaks: [
      turn('env.decay', 'Raise D to 7', 'The knocks run together and the roll turns to mud.'),
      turn(
        'vcf.freq',
        'Ride FREQ from 3.4 up to 5.5 over eight bars',
        'The roll brightening as the night goes on.'
      ),
    ],
  },
  {
    id: 'sh101-tuned-peak-bass',
    name: 'The Note Inside the Note',
    ref: 'A resonant filter tuned to one harmonic, so every note carries its own fifth above',
    artist: 'Minimal techno',
    tags: ['bass', 'techno', 'resonance'],
    level: 3,
    blurb: 'A plain bass with a second, higher tune inside it, always an octave and a fifth above.',
    how: 'A sawtooth holds every harmonic. The third is an octave and a fifth above the note. Set FREQ so the filter’s peak sits on it, and RES makes that one harmonic ring out like a second voice. With KYBD at 10 the peak moves exactly as far as the keys do, so the second voice stays in tune with every note you play.',
    bpm: 126,
    riff: line(
      'C2:2 . . C2',
      '. . D#2:2 .',
      'G1:2 . . G1',
      'A#1:2 . . C2',
      'C2:2 . . C2',
      '. . F2:2 .',
      'D#2:2 . D2:2 .',
      'A#1:2 . G1:2 .'
    ),
    steps: [
      step('All the harmonics', 'mixer', 'A sawtooth alone, which has every one of them.', {
        'mix.saw': 8,
        'mix.pulse': 0,
        'mix.sub': 0,
      }),
      step(
        'Tune the peak',
        'filter',
        'KYBD at 10 ties the cutoff to the keys. FREQ then sets one interval for all of them: here three times the pitch of the note.',
        { 'vcf.kybd': 10, 'vcf.res': 8.5, 'vcf.freq': 5.75, 'vcf.env': 0 },
        'a clear high note over each low one, in tune with it.'
      ),
      step(
        'Bring the floor back',
        'mixer',
        'Resonance has thinned the bottom. The sub puts it back.',
        {
          'mix.sub': 6,
          'sub.wave': 'oct1_square',
        }
      ),
      step('Hold and let go', 'env', 'A steady note, so there is time to hear both voices.', {
        'env.attack': 0,
        'env.decay': decay(0.3),
        'env.sustain': 7,
        'env.release': decay(0.08),
      }),
    ],
    context: {
      'vcf.freq': 'In this sound: which harmonic rings. A hair either way and it goes dull.',
      'vcf.kybd': 'In this sound: it has to be at 10, or the second voice drifts off the harmonic.',
    },
    tweaks: [
      turn(
        'vcf.freq',
        'Move FREQ slowly from 4.5 to 6.5',
        'The voice hops up from harmonic to harmonic like a bugle.'
      ),
      turn('vcf.kybd', 'Lower KYBD to 5', 'Some notes ring and others do not.'),
    ],
  },
  // ── The filter as an oscillator ──
  {
    id: 'sh101-bleep-sub',
    name: 'Test Tone Bass',
    ref: 'The sine-wave sub-basses of 1990 bleep techno, close to a studio test tone',
    artist: 'Bleep techno',
    tags: ['bass', 'sub', 'techno'],
    level: 2,
    blurb: 'A pure tone with no harmonics at all. The oscillator is not even in the mix.',
    how: 'The SH-101 has no sine wave, but its filter can make one. With RES at the top the filter whistles by itself, and that whistle is very nearly a sine. KYBD at 10 lets the keys play it in tune. A trace of noise wakes the whistle up each time, since it starts from almost nothing.',
    bpm: 122,
    riff: line(
      'A2:3 . . .',
      'A2 . C3 .',
      'A2:3 . . .',
      'E2 . G2 .',
      'F2:3 . . .',
      'F2 . A2 .',
      'G2:3 . . .',
      'E2 . D2:2 .'
    ),
    steps: [
      step(
        'Silence the oscillator',
        'mixer',
        'Every slider down but a trace of NOISE, to set the whistle off.',
        {
          'mix.saw': 0,
          'mix.pulse': 0,
          'mix.sub': 0,
          'mix.noise': 1.5,
        }
      ),
      step(
        'Make the filter the instrument',
        'filter',
        'RES at 10 so it whistles, KYBD at 10 so the keys tune it, and FREQ at 4.3, where middle C comes out as middle C.',
        { 'vcf.res': 10, 'vcf.kybd': 10, 'vcf.freq': 4.3, 'vcf.env': 0 },
        'a smooth, round tone like a flute with the breath taken out.'
      ),
      step(
        'Take the clicks off',
        'env',
        'A pure tone clicks when it is cut, so round off both ends.',
        {
          'env.attack': attack(0.008),
          'env.decay': 0,
          'env.sustain': 10,
          'env.release': decay(0.08),
        }
      ),
    ],
    context: {
      'vcf.freq': 'In this sound: the tuning. It does what TUNE does for the oscillator.',
    },
    tweaks: [
      turn(
        'mix.sub',
        'Raise SUB OSC to 5',
        'A square creeps in under the sine and the tone grows teeth.'
      ),
      turn(
        'vcf.freq',
        'Raise FREQ to 5.2',
        'The whole line an octave higher, in the bleep’s own range.'
      ),
    ],
  },
  {
    id: 'sh101-boom-sine',
    name: 'Falling Boom',
    ref: 'The long, dropping drum-machine booms that carry the bass in southern hip hop',
    artist: 'Southern hip hop',
    tags: ['bass', 'sub', 'drum'],
    level: 2,
    blurb: 'A kick drum that turns into a bass note and takes its time dying.',
    how: 'The envelope cannot reach the oscillator’s pitch on an SH-101, but it can reach the filter’s, and here the filter is the thing that sounds. ENV throws the whistle up at the hit and lets it slide down to the note. That drop is the beater. The rest is a long, slow fade.',
    bpm: 140,
    riff: line(
      'F2:6 . . .',
      '. . . .',
      '. . F2:3 .',
      '. . . F2',
      'D#2:6 . . .',
      '. . . .',
      'C2:4 . . .',
      '. . C2 D#2'
    ),
    steps: [
      step(
        'Whistle from the filter',
        'filter',
        'RES and KYBD at 10, with FREQ at 4.3 to bring it in tune.',
        {
          'vcf.res': 10,
          'vcf.kybd': 10,
          'vcf.freq': 4.3,
        }
      ),
      step(
        'Wake it up',
        'mixer',
        'No sawtooth. A little of the sub-oscillator strikes the whistle and warms it.',
        {
          'mix.saw': 0,
          'mix.pulse': 0,
          'mix.sub': 2.5,
          'sub.wave': 'oct1_square',
          'mix.noise': 1,
        }
      ),
      step(
        'Drop it on to the note',
        'env',
        'ENV sets how high the hit starts. With no sustain, the same decay brings down the pitch and the loudness.',
        {
          'vcf.env': 1.6,
          'env.attack': 0,
          'env.decay': decay(1.3),
          'env.sustain': 0,
          'env.release': decay(0.25),
        },
        'a “doom” that sinks as it fades.'
      ),
    ],
    context: { 'vcf.env': 'In this sound: how far the boom falls.' },
    tweaks: [
      turn('vcf.env', 'Ride ENV from 1 up to 3.5', 'From a soft boom to a cartoon drop.'),
      turn('env.decay', 'Lower D to 6', 'A plain kick drum with no tail to it.'),
    ],
  },
  {
    id: 'sh101-log-drum',
    name: 'Log Drum Bass',
    ref: 'The woody, tumbling drum-basses of South African amapiano',
    artist: 'Amapiano',
    tags: ['bass', 'drum', '2020s'],
    level: 2,
    blurb: 'Half drum and half bass: a hollow knock that has a tune.',
    how: 'A log drum is struck, so it is loudest and highest at the first instant. The whistling filter gives the hollow body. ENV makes it drop on to the note, and the narrow sub pulse adds the wood. The notes come in little runs across the beat, and the long one at the end is where the dancers land.',
    bpm: 113,
    riff: line(
      '. . . A1',
      '. A1 C2 .',
      'E2 . D2 C2',
      '. A1 . .',
      '. . . G1',
      '. G1 A1 .',
      'C2 . A1 G1',
      '. E1:3 . .'
    ),
    steps: [
      step('A hollow body', 'filter', 'RES near the top so the filter rings, tuned to the keys.', {
        'vcf.res': 9.4,
        'vcf.kybd': 10,
        'vcf.freq': 5.21,
      }),
      step('The wood', 'mixer', 'The narrow sub pulse, with a tick of noise for the stick.', {
        'mix.saw': 0,
        'mix.pulse': 5,
        'vco.pw': 0,
        'vco.pwm_mode': 'man',
        'mix.sub': 6,
        'sub.wave': 'oct1_square',
        'mix.noise': 1.5,
      }),
      step(
        'Strike it',
        'env',
        'A quick drop and a medium fade, with the tail left to ring.',
        {
          'vcf.env': 2.4,
          'env.attack': 0,
          'env.decay': decay(0.32),
          'env.sustain': 0,
          'env.release': decay(0.3),
        },
        'a knock with a note inside it.'
      ),
    ],
    context: { 'env.decay': 'In this sound: how dry the wood is.' },
    tweaks: [
      turn('env.decay', 'Ride D from 5 up to 7', 'A dry knock swelling into a long, singing drum.'),
      turn('mix.sub', 'Raise SUB OSC to 9', 'A bigger log.'),
    ],
  },
  // ── The pulse, moved ──
  {
    id: 'sh101-rubber-pulse',
    name: 'Rubber Band Bass',
    ref: 'A pulse wave narrowed by the envelope, with the filter left open',
    artist: 'Synth-pop',
    tags: ['bass', 'pwm', '80s'],
    level: 1,
    blurb: 'It twangs like a band stretched over a box, and the filter has nothing to do with it.',
    how: 'Set the PULSE WIDTH switch to ENV and the envelope squeezes the wave. At the hit the pulse is a thin sliver, which sounds nasal and tight. As the envelope falls the wave relaxes into a full square. The filter stands open and still, so the whole twang comes from the shape of the wave.',
    bpm: 116,
    riff: line(
      'D2 . D2 .',
      'D2 . C2 D2',
      '. . F2 .',
      'G2 . F2 .',
      'D2 . D2 .',
      'D2 . C2 D2',
      '. . A1 .',
      'C2 . A1 C2'
    ),
    steps: [
      step(
        'The pulse, and only the pulse',
        'mixer',
        'No sawtooth: its shape never changes, so it would hide this.',
        {
          'mix.saw': 0,
          'mix.pulse': 9,
          'mix.sub': 4,
          'sub.wave': 'oct1_square',
        }
      ),
      step(
        'Hand the width to the envelope',
        'osc',
        'The switch on ENV. PULSE WIDTH is now how hard the envelope squeezes.',
        { 'vco.pwm_mode': 'env', 'vco.pw': 9 }
      ),
      step(
        'Snap it',
        'env',
        'A decay of about a quarter of a second to a low sustain.',
        {
          'env.attack': 0,
          'env.decay': decay(0.25),
          'env.sustain': 2,
          'env.release': decay(0.06),
        },
        'a pinched start that opens into a round note.'
      ),
      step('Leave the filter alone', 'filter', 'Half open and still. ENV at 0.', {
        'vcf.freq': cutoff(1900),
        'vcf.res': 0,
        'vcf.env': 0,
        'vcf.kybd': 4,
      }),
    ],
    context: { 'vco.pw': 'In this sound: how tightly the band is stretched. The song rides it.' },
    tweaks: [
      turn('vco.pw', 'Ride PULSE WIDTH from 3 up to 9.5', 'From a plain square to a hard twang.'),
      turn(
        'vco.pwm_mode',
        'Move the switch to MAN',
        'The twang stops: one thin tone from start to end.'
      ),
    ],
  },
  {
    id: 'sh101-two-squeezes',
    name: 'Two Squeezes',
    ref: 'One envelope on the pulse width and the filter at once',
    artist: 'Electroclash',
    tags: ['bass', 'pwm', '2000s'],
    level: 2,
    blurb: 'A sour, chewy bass: the wave opens as the filter closes.',
    how: 'There is one envelope, and it can do two jobs at the same time. As it falls the filter shuts, which makes the note duller. As it falls the pulse also widens, which makes the note fuller. One takes away and the other gives back, so the note seems to turn over in the mouth.',
    bpm: 120,
    riff: line(
      'E1 . E2 .',
      'E1 D2 . E1',
      '. E1 G1 .',
      'A1 . B1 .',
      'E1 . E2 .',
      'E1 D2 . E1',
      '. C2 . C1',
      'B1 . B0 D1'
    ),
    steps: [
      step('A pulse the envelope squeezes', 'osc', 'The switch on ENV and PULSE WIDTH high.', {
        'mix.saw': 0,
        'mix.pulse': 9,
        'mix.sub': 5,
        'sub.wave': 'oct2_square',
        'vco.pwm_mode': 'env',
        'vco.pw': 8.5,
      }),
      step(
        'Give the filter the same envelope',
        'filter',
        'FREQ low, RES up and ENV high: thin and bright together, then fat and dark together.',
        { 'vcf.freq': cutoff(210), 'vcf.res': 5.5, 'vcf.env': 5.5, 'vcf.kybd': 3 },
        'a sour edge at the front that melts into weight.'
      ),
      step('Set the time for both', 'env', 'One decay, two movements.', {
        'env.attack': 0,
        'env.decay': decay(0.24),
        'env.sustain': 1,
        'env.release': decay(0.08),
      }),
    ],
    context: { 'env.decay': 'In this sound: the speed of both squeezes at once.' },
    tweaks: [
      turn(
        'env.decay',
        'Ride D from 5 to 7',
        'The chew slows down until you can hear both halves of it.'
      ),
      turn('vco.pw', 'Lower PULSE WIDTH to 0', 'Only the filter moves, and the sourness goes.'),
    ],
  },
  {
    id: 'sh101-one-oscillator-reese',
    name: 'One-Oscillator Reese',
    ref: 'The churning basses of drum and bass, usually made with two detuned oscillators',
    artist: 'Liquid drum and bass',
    tags: ['bass', 'pwm', '90s'],
    level: 2,
    blurb: 'It churns as if two oscillators were rubbing together. There is only one.',
    how: 'Two saws slightly out of tune beat against each other. The SH-101 has one, so it cheats: the LFO sweeps the pulse width, and to the ear a wave whose width keeps moving is very like two waves sliding past each other. The sub stays perfectly still underneath, which a detuned pair’s cannot.',
    bpm: 174,
    riff: line(
      'D2:8 . . .',
      '. . . .',
      'F2:6 . . .',
      '. . C2:2 .',
      'A#1:8 . . .',
      '. . . .',
      'C2:4 . . .',
      'A1:4 . . .'
    ),
    steps: [
      step(
        'Set the wave moving',
        'osc',
        'The switch on LFO with PULSE WIDTH high, and the LFO a little under one cycle a second.',
        {
          'mix.saw': 0,
          'mix.pulse': 8,
          'vco.pwm_mode': 'lfo',
          'vco.pw': 8,
          'lfo.rate': 4,
        },
        'a slow, liquid swirl on a single held note.'
      ),
      step('Nail down the bottom', 'mixer', 'SUB OSC high: this part does not move at all.', {
        'mix.sub': 8,
        'sub.wave': 'oct1_square',
      }),
      step('Darken it', 'filter', 'FREQ down until the swirl growls instead of buzzing.', {
        'vcf.freq': cutoff(520),
        'vcf.res': 2,
        'vcf.env': 0,
        'vcf.kybd': 3,
      }),
      step('Keep it rolling', 'env', 'Full sustain and a soft end.', {
        'env.attack': attack(0.01),
        'env.decay': 0,
        'env.sustain': 10,
        'env.release': decay(0.1),
      }),
    ],
    context: { 'lfo.rate': 'In this sound: how fast the two imaginary oscillators rub.' },
    tweaks: [
      turn(
        'lfo.rate',
        'Ride LFO/CLK RATE from 3 up to 6.5',
        'A slow roll tightening into a snarl.'
      ),
      turn('vcf.freq', 'Raise FREQ to 7.5', 'The growl opens and the wave’s edges come through.'),
    ],
  },
  // ── AUTO portamento ──
  {
    id: 'sh101-told-to-slide',
    name: 'Slide When Told',
    ref: 'PORTAMENTO on AUTO: the same two notes, once apart and once joined',
    artist: 'Electro house',
    tags: ['bass', 'glide', 'lesson'],
    level: 1,
    blurb:
      'Two jumps, each played twice: once it steps and once it slides, and your fingers choose which.',
    how: 'Most glides are on or off. AUTO listens to your hands. Lift one key before you press the next and the pitch jumps. Press the next while the first is still down and it slides. Listen to the low D going up to the A: the first time there is a gap, and the second time the notes are joined.',
    bpm: 124,
    riff: line(
      'D2:2 . . .',
      'A2:2 . . .',
      'D2:4^ . . .',
      'A2:3 . . .',
      'D2:2 . . .',
      'C3:2 . . .',
      'D2:4^ . . .',
      'C3:3 . . .'
    ),
    steps: [
      step('A steady bass', 'mixer', 'Sawtooth and sub, nothing clever.', {
        'mix.saw': 7,
        'mix.sub': 6,
        'mix.pulse': 0,
        'sub.wave': 'oct1_square',
      }),
      step(
        'Soften it',
        'filter',
        'FREQ low enough to be a bass and open enough to hear the slide.',
        {
          'vcf.freq': cutoff(520),
          'vcf.res': 3,
          'vcf.env': 2.5,
          'vcf.kybd': 5,
        }
      ),
      step(
        'Hold the notes level',
        'env',
        'High sustain, so the pitch is the only thing that moves.',
        {
          'env.attack': 0,
          'env.decay': decay(0.2),
          'env.sustain': 7,
          'env.release': decay(0.06),
        }
      ),
      step(
        'Let your fingers decide',
        'glide',
        'The switch on AUTO, and a slide of about a tenth of a second.',
        { 'porta.mode': 'auto', 'porta.time': glide(0.12) },
        'jump, slide, jump, slide.'
      ),
    ],
    context: { 'porta.mode': 'In this sound: AUTO. The joined notes slide and the others do not.' },
    tweaks: [
      turn('porta.mode', 'Move the switch to ON', 'Every note slides, joined or not.'),
      turn(
        'porta.time',
        'Raise PORTAMENTO to 3',
        'The slides take so long that they are the tune.'
      ),
    ],
  },
  {
    id: 'sh101-every-note-slides',
    name: 'Every Note Slides',
    ref: 'PORTAMENTO on ON, for the lazy, slurred basses of 1990s downtempo',
    artist: 'Trip-hop',
    tags: ['bass', 'glide', '90s'],
    level: 1,
    blurb: 'It never quite lands where it is going until the note is half over.',
    how: 'With the switch on ON the pitch travels to every note, whether or not you join them. A long slide makes the line sound tired in a good way. It also changes how far apart notes seem: a jump of an octave has further to go, so it whoops, and a step only leans.',
    bpm: 84,
    riff: line(
      'E2:3 . . .',
      '. . B1:2 .',
      'D2:3 . . .',
      'C#2:2 . B1:2 .',
      'E1:3 . . .',
      '. . E2:2 .',
      'G2:3 . . .',
      'F#2:2 . D2:2 .'
    ),
    steps: [
      step(
        'A dull, heavy wave',
        'mixer',
        'Square and sub, with a little saw to follow the slide by.',
        {
          'mix.pulse': 6,
          'vco.pw': 0,
          'vco.pwm_mode': 'man',
          'mix.sub': 7,
          'mix.saw': 3,
          'sub.wave': 'oct1_square',
        }
      ),
      step('Smoke in the room', 'filter', 'FREQ low and RES off.', {
        'vcf.freq': cutoff(380),
        'vcf.res': 1,
        'vcf.env': 2,
        'vcf.kybd': 5,
      }),
      step(
        'Slide to everything',
        'glide',
        'The switch on ON, and a time of nearly a fifth of a second.',
        { 'porta.mode': 'on', 'porta.time': glide(0.18) },
        'each note arriving late, from wherever the last one was.'
      ),
      step('Sag', 'env', 'A slow decay to a soft hold.', {
        'env.attack': attack(0.006),
        'env.decay': decay(0.6),
        'env.sustain': 5,
        'env.release': decay(0.14),
      }),
    ],
    context: { 'porta.time': 'In this sound: how tired the player is.' },
    tweaks: [
      turn(
        'porta.time',
        'Ride PORTAMENTO from 0.5 up to 3',
        'Wide awake, then falling asleep at the keys.'
      ),
      turn(
        'porta.mode',
        'Move the switch to AUTO',
        'The slides vanish, as no two notes here are joined.'
      ),
    ],
  },
  {
    id: 'sh101-acid-by-fingers',
    name: 'Acid by Fingers',
    ref: 'Acid lines played from a keyboard, with the slides made by joining the notes',
    artist: 'Acid techno',
    tags: ['bass', 'acid', '90s'],
    level: 2,
    blurb: 'It squelches and slides like a sequencer’s acid line, but you play the slides.',
    how: 'An acid box has a slide button for each step. The SH-101 on AUTO has your fingers: overlap two keys and the pitch slides, and lift between them and it steps. There are no accents, since a harder touch changes nothing here. The excitement has to come from which notes you join, and from a hand on FREQ.',
    bpm: 132,
    riff: line(
      'A1 A1^ A2 A1',
      '. C2^ A1 G2',
      'A1 . A1^ C3',
      'A2^ G2 A1 .',
      'A1 A1^ A2 A1',
      '. D2^ C2 A1',
      'G1^ A1 . E2',
      'D#2^ D2 C2 G1'
    ),
    steps: [
      step('A sawtooth on its own', 'mixer', 'No sub: acid lives in the middle.', {
        'mix.saw': 9,
        'mix.sub': 0,
        'mix.pulse': 0,
      }),
      step(
        'Squelch',
        'filter',
        'RES high, FREQ low and a long throw from ENV.',
        { 'vcf.freq': cutoff(230), 'vcf.res': 8, 'vcf.env': 5, 'vcf.kybd': 2 },
        'a wet, rubbery bite on each note.'
      ),
      step('Short notes', 'env', 'A quick decay and nothing held.', {
        'env.attack': 0,
        'env.decay': decay(0.2),
        'env.sustain': 0,
        'env.release': decay(0.08),
      }),
      step(
        'Join two notes to slide',
        'glide',
        'AUTO, and about sixty thousandths of a second: quick enough to arrive in time.',
        { 'porta.mode': 'auto', 'porta.time': glide(0.06) },
        'the joined pairs swooping and the rest stepping.'
      ),
    ],
    context: {
      'porta.mode': 'In this sound: the slide button, worked by overlapping the keys.',
      'vcf.freq': 'In this sound: the hand that makes it acid. The song rides it.',
    },
    tweaks: [
      turn(
        'vcf.freq',
        'Ride FREQ from 3.5 up to 6.5 and back',
        'The line opening its mouth and closing it.'
      ),
      turn('porta.mode', 'Move the switch to OFF', 'The same notes, suddenly polite.'),
    ],
  },
  {
    id: 'sh101-warp-bass',
    name: 'Warping Octaves',
    ref: 'The bending, elastic basses of late 1990s speed garage',
    artist: 'Speed garage',
    tags: ['bass', 'glide', '90s'],
    level: 2,
    blurb: 'Long notes that melt down an octave before the next one lands.',
    how: 'The trick is a slow slide over a big jump. Hold a low note, press the one an octave above without letting go, and the pitch has a long way to travel. AUTO keeps the short notes clean, so only the joined pairs warp. RES gives the filter a peak for the bending harmonics to pass through.',
    bpm: 130,
    riff: line(
      'G1 . . G1',
      '. . G2:4^ .',
      '. . G1:3 .',
      '. . . F1',
      'G1 . . A#1',
      '. . A#2:4^ .',
      '. . A#1:3 .',
      '. . F2^ G2'
    ),
    steps: [
      step('Hollow and heavy', 'mixer', 'A pulse off square, with the sub under it.', {
        'mix.saw': 3,
        'mix.pulse': 8,
        'vco.pw': 3,
        'vco.pwm_mode': 'man',
        'mix.sub': 6,
        'sub.wave': 'oct1_square',
      }),
      step('A peak to bend through', 'filter', 'FREQ low with RES past the middle.', {
        'vcf.freq': cutoff(430),
        'vcf.res': 5.5,
        'vcf.env': 3,
        'vcf.kybd': 2,
      }),
      step('Hold it up', 'env', 'Plenty of sustain, or the warp would happen in silence.', {
        'env.attack': 0,
        'env.decay': decay(0.3),
        'env.sustain': 6.5,
        'env.release': decay(0.07),
      }),
      step(
        'Melt the octave',
        'glide',
        'AUTO, with a slide of nearly a third of a second.',
        { 'porta.mode': 'auto', 'porta.time': glide(0.3) },
        'the joined octave sagging like a tape slowing down.'
      ),
    ],
    context: { 'porta.time': 'In this sound: how slowly the octave melts. The song rides it.' },
    tweaks: [
      turn(
        'porta.time',
        'Ride PORTAMENTO from 1 up to 4',
        'A quick swoop stretching into a long groan.'
      ),
      turn('vcf.res', 'Raise RES to 8', 'The warp whistles on its way down.'),
    ],
  },
  {
    id: 'sh101-slurred-pocket',
    name: 'Behind the Beat',
    ref: 'The slurred, late-sounding basses of neo-soul',
    artist: 'Neo-soul',
    tags: ['bass', 'glide', 'soul'],
    level: 2,
    blurb: 'Grace notes slurred into the main ones, like a fretless player thinking about it.',
    how: 'The little notes are played just before the ones that matter and held into them, so AUTO bends the first into the second. Because the slide starts on the beat and lands after it, the line seems to sit back. The tone is soft enough that you hear the bend and not a buzz.',
    bpm: 86,
    riff: line(
      'C2:3 . . A#1^',
      'C2:2 . . D#2^',
      'F2:2 . . F2^',
      'G2:3 . . .',
      'G#1:3 . . G1^',
      'G#1:2 . . C2^',
      'D2:3 . . .',
      'G1:2 . B1^ G1'
    ),
    steps: [
      step('Fingers on a soft string', 'mixer', 'A square with a little saw and a little sub.', {
        'mix.pulse': 7,
        'vco.pw': 1.5,
        'vco.pwm_mode': 'man',
        'mix.saw': 3,
        'mix.sub': 4,
        'sub.wave': 'oct1_square',
      }),
      step('Warm, not bright', 'filter', 'FREQ low, a small knock from ENV and half of KYBD.', {
        'vcf.freq': cutoff(300),
        'vcf.res': 2,
        'vcf.env': 3.2,
        'vcf.kybd': 5,
      }),
      step('A string that fades', 'env', 'A long decay to a low hold.', {
        'env.attack': 0,
        'env.decay': decay(0.7),
        'env.sustain': 3,
        'env.release': decay(0.1),
      }),
      step(
        'Slur the small notes',
        'glide',
        'AUTO at about eight hundredths of a second.',
        { 'porta.mode': 'auto', 'porta.time': glide(0.08) },
        'each short note leaning into the long one after it.'
      ),
    ],
    context: { 'porta.time': 'In this sound: how far behind the beat the note lands.' },
    tweaks: [
      turn(
        'porta.time',
        'Raise PORTAMENTO to 2.2',
        'So far back that it nearly falls off the chair.'
      ),
      turn('vcf.env', 'Raise ENV to 5', 'A sharper pluck: fingernail and not flesh.'),
    ],
  },
  {
    id: 'sh101-one-breath',
    name: 'One Breath, Four Notes',
    ref: 'The envelope switch on GATE, where joined notes share a single envelope',
    artist: 'Acid jazz',
    tags: ['bass', 'glide', 'funk'],
    level: 3,
    blurb:
      'Join four notes and the filter closes once across all of them. Lift a finger and it opens again.',
    how: 'On GATE + TRIG every key starts the envelope, so every note says “ow”. On GATE only a key pressed after all the others are up can start it. Join a run and the filter opens on the first note and goes on closing through the rest, so the run is phrased as one word. AUTO slides on the same joins, so your fingers now control two things at once.',
    bpm: 108,
    riff: line(
      'D2^ F2^ G2^ A2',
      '. . D2 .',
      'C3^ A2^ G2^ F2',
      '. D2 . C2',
      'D2^ F2^ G2^ G#2',
      'A2 . D2 .',
      'G2^ F2^ D2^ C2',
      '. A1 . C2'
    ),
    steps: [
      step('A voice with an edge', 'mixer', 'The sawtooth and the buzzing sub.', {
        'mix.saw': 8,
        'mix.sub': 5,
        'mix.pulse': 0,
        'sub.wave': 'oct2_pulse',
      }),
      step(
        'A long “ow”',
        'filter',
        'FREQ low, RES high and a wide throw, so it is easy to hear when it restarts.',
        {
          'vcf.freq': cutoff(190),
          'vcf.res': 6,
          'vcf.env': 6,
          'vcf.kybd': 2,
        }
      ),
      step(
        'One envelope for each phrase',
        'env',
        'The trigger switch on GATE, and a decay as long as four notes.',
        {
          'env.trigger': 'gate',
          'env.attack': 0,
          'env.decay': decay(0.75),
          'env.sustain': 1.5,
          'env.release': decay(0.06),
        },
        'the run darkening as it goes, and the next lone note bright again.'
      ),
      step('Slide inside the breath', 'glide', 'AUTO, quick, on the same joined notes.', {
        'porta.mode': 'auto',
        'porta.time': glide(0.04),
      }),
    ],
    context: {
      'env.trigger': 'In this sound: GATE. It decides whether you play notes or phrases.',
    },
    tweaks: [
      turn(
        'env.trigger',
        'Move the switch to GATE + TRIG',
        'Every note bites, and the phrase breaks into syllables.'
      ),
      turn('env.decay', 'Ride D from 6 to 8.5', 'How far into the run the light lasts.'),
    ],
  },
  {
    id: 'sh101-lowest-key-wins',
    name: 'The Lowest Key Wins',
    ref: 'The keyboard’s low-note priority with the envelope on GATE: hold one key and tap below it',
    artist: 'Progressive rock',
    tags: ['bass', 'technique', '70s'],
    level: 3,
    blurb:
      'One finger holds a high note while another taps low ones, and each time you let go the high note comes back.',
    how: 'One voice can only play one key. When two are down, the trigger switch decides which: on GATE + TRIG it is the last, and on GATE it is the lowest. So hold a high A and tap notes under it. Each tap drops the pitch, and each release springs it back to the A. The envelope started with the held key, so nothing is struck again and it all sounds like one long note being shaken.',
    bpm: 120,
    riff: [
      [0, 57, 3.9, 0.8],
      [0.5, 45, 0.25, 0.8],
      [1, 48, 0.25, 0.8],
      [1.5, 50, 0.25, 0.8],
      [2, 52, 0.25, 0.8],
      [2.5, 50, 0.25, 0.8],
      [3, 48, 0.25, 0.8],
      [3.5, 45, 0.25, 0.8],
      [4, 55, 3.9, 0.8],
      [4.5, 43, 0.25, 0.8],
      [5, 47, 0.25, 0.8],
      [5.5, 50, 0.25, 0.8],
      [6, 53, 0.25, 0.8],
      [6.5, 50, 0.25, 0.8],
      [7, 47, 0.25, 0.8],
      [7.5, 43, 0.25, 0.8],
    ],
    steps: [
      step(
        'A firm, even tone',
        'mixer',
        'Sawtooth and square together, so high and low both cut through.',
        {
          'mix.saw': 7,
          'mix.pulse': 6,
          'mix.sub': 0,
          'vco.pw': 2,
          'vco.pwm_mode': 'man',
        }
      ),
      step('Even from top to bottom', 'filter', 'FREQ in the middle with KYBD well up.', {
        'vcf.freq': cutoff(1300),
        'vcf.res': 3.5,
        'vcf.env': 1.5,
        'vcf.kybd': 7,
      }),
      step(
        'Let the lowest key win',
        'env',
        'The trigger switch on GATE. Full sustain, so the held note is there to come back to.',
        {
          'env.trigger': 'gate',
          'env.attack': 0,
          'env.decay': decay(0.3),
          'env.sustain': 8,
          'env.release': decay(0.08),
        },
        'a held high note with a bass line flickering through it.'
      ),
    ],
    context: {
      'env.trigger': 'In this sound: on GATE the lowest key plays, whichever you pressed last.',
    },
    tweaks: [
      turn(
        'env.trigger',
        'Move the switch to GATE + TRIG',
        'The last key plays, and each tap strikes the envelope afresh.'
      ),
      turn('porta.time', 'Set PORTAMENTO to AUTO with its time at 1', 'The taps turn into yodels.'),
    ],
  },
  // ── The LFO strikes the envelope ──
  {
    id: 'sh101-one-finger-sixteenths',
    name: 'One-Finger Sixteenths',
    ref: 'The pumping sixteenth-note basses of Italo disco, from one held key a bar',
    artist: 'Italo disco',
    tags: ['bass', 'disco', '80s'],
    level: 1,
    blurb: 'Hold a key and the bass runs. All you have to do is change the chord.',
    how: 'The ENV trigger switch on LFO gives the envelope to the LFO, which strikes it once every cycle for as long as a key is down. LFO/CLK RATE is set to sixteenths at this tempo. Each time you press a new key the LFO starts again from the top, so the strikes always line up with your hand.',
    bpm: 122,
    riff: line(
      'A1:15.5 . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      'F1:15.5 . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      'C2:15.5 . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      'G1:15.5 . . .',
      '. . . .',
      '. . . .',
      '. . . .'
    ),
    steps: [
      step(
        'Let the LFO strike the notes',
        'env',
        'The switch on LFO and the rate at four strikes a beat.',
        { 'env.trigger': 'lfo', 'lfo.rate': clock(122, 4) },
        'an even pulse for as long as you hold the key.'
      ),
      step('Make each strike short', 'env', 'No sustain and a quick decay.', {
        'env.attack': 0,
        'env.decay': decay(0.13),
        'env.sustain': 0,
        'env.release': decay(0.08),
      }),
      step(
        'A bright, square bass',
        'mixer',
        'Pulse with a little saw, and the sub an octave under.',
        {
          'mix.pulse': 7,
          'vco.pw': 3,
          'vco.pwm_mode': 'man',
          'mix.saw': 5,
          'mix.sub': 5,
          'sub.wave': 'oct1_square',
        }
      ),
      step('Open it on every strike', 'filter', 'FREQ low with the envelope lifting it.', {
        'vcf.freq': cutoff(260),
        'vcf.res': 3,
        'vcf.env': 5,
        'vcf.kybd': 3,
      }),
    ],
    context: { 'lfo.rate': 'In this sound: how many strikes to the beat.' },
    tweaks: [
      turn('vcf.freq', 'Ride FREQ from 4.3 up to 6.5', 'The pulse climbing towards the chorus.'),
      turn(
        'env.trigger',
        'Move the switch to GATE + TRIG',
        'One strike a bar: that is all your hand is doing.'
      ),
    ],
  },
  {
    id: 'sh101-motorway-eighths',
    name: 'Motorway Eighths',
    ref: 'The steady, forward-leaning pulse of 1970s krautrock',
    artist: 'Krautrock',
    tags: ['bass', '70s', 'hypnotic'],
    level: 1,
    blurb: 'Two strikes to the beat, dead level, for as long as the road lasts.',
    how: 'The LFO strikes the envelope in eighths, which no hand would keep this even for twenty minutes. S is not quite at 0, so there is a hum between the strikes and the note never really stops. Then the music is all in small changes: a longer decay, a slightly brighter filter.',
    bpm: 160,
    riff: line(
      'D2:15.5 . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      'D2:11.5 . . .',
      '. . . .',
      '. . . .',
      'C2:3.5 . . .'
    ),
    steps: [
      step('Two strikes a beat', 'env', 'The trigger switch on LFO and the rate at eighths.', {
        'env.trigger': 'lfo',
        'lfo.rate': clock(160, 2),
      }),
      step(
        'Leave a hum between them',
        'env',
        'A medium decay to a low sustain, with a release that carries over.',
        {
          'env.attack': 0,
          'env.decay': decay(0.12),
          'env.sustain': 2.5,
          'env.release': decay(0.35),
        },
        'a pulse with no holes in it.'
      ),
      step('Plain and solid', 'mixer', 'Sawtooth and a little sub.', {
        'mix.saw': 8,
        'mix.sub': 4,
        'mix.pulse': 0,
        'sub.wave': 'oct1_square',
      }),
      step('A dusty windscreen', 'filter', 'FREQ low and a small push from ENV.', {
        'vcf.freq': cutoff(420),
        'vcf.res': 2.5,
        'vcf.env': 3,
        'vcf.kybd': 3,
      }),
    ],
    context: { 'env.decay': 'In this sound: the only thing that changes for miles.' },
    tweaks: [
      turn('env.decay', 'Ride D from 3.5 up to 6.5', 'Short dashes stretching into one long line.'),
      turn('lfo.rate', 'Raise LFO/CLK RATE by about 1.2', 'Twice as many strikes: sixteenths.'),
    ],
  },
  {
    id: 'sh101-triplet-roll',
    name: 'Triplets Under a Straight Hand',
    ref: 'The rolling triplet basses of halftime and footwork, struck by the LFO',
    artist: 'Footwork',
    tags: ['bass', 'triplet', '2010s'],
    level: 2,
    blurb: 'You play plain quarters and halves. The bass answers in threes.',
    how: 'The LFO does not care how your bar is divided. Set it to six strikes a beat and each note you hold rolls in quick triplets, while your hand and the drums stay straight. Pressing a key starts the LFO again, so the roll always begins with you, and a short press cuts it off after two or three strikes.',
    bpm: 79,
    riff: line(
      'F1:3 . . .',
      'F1:1.5 . G#1:1.5 .',
      'F1:3 . . .',
      '. . C2:1.5 .',
      'D#1:3 . . .',
      'D#1:1.5 . F1:1.5 .',
      'C2:3 . . .',
      'A#1:3 . . .'
    ),
    steps: [
      step(
        'Six to the beat',
        'env',
        'The trigger switch on LFO, with the rate at six strikes a beat.',
        { 'env.trigger': 'lfo', 'lfo.rate': clock(79, 6) },
        'a purr of triplets under each key.'
      ),
      step('Tight strikes', 'env', 'A very short decay with nothing held.', {
        'env.attack': 0,
        'env.decay': decay(0.08),
        'env.sustain': 0,
        'env.release': decay(0.05),
      }),
      step('All floor', 'mixer', 'The sub at the front with a pulse to give it edges.', {
        'mix.saw': 0,
        'mix.pulse': 5,
        'vco.pw': 4,
        'vco.pwm_mode': 'man',
        'mix.sub': 9,
        'sub.wave': 'oct1_square',
      }),
      step('A dark drum', 'filter', 'FREQ low, with ENV giving each strike a tap.', {
        'vcf.freq': cutoff(210),
        'vcf.res': 3,
        'vcf.env': 5,
        'vcf.kybd': 4,
      }),
    ],
    context: { 'lfo.rate': 'In this sound: threes. The hand on the keys stays in twos.' },
    tweaks: [
      turn(
        'lfo.rate',
        'Lower LFO/CLK RATE to 6.95, four strikes a beat',
        'The roll goes straight, and half the fun goes with it.'
      ),
      turn('vcf.env', 'Ride ENV from 3 up to 6.5', 'The purr growing claws.'),
    ],
  },
  {
    id: 'sh101-half-on-half-off',
    name: 'Half On, Half Off',
    ref: 'The LFO opening the envelope for half of each cycle: a gate made from a held note',
    artist: 'Electro house',
    tags: ['bass', 'gate', '2000s'],
    level: 2,
    blurb: 'A held note chopped into equal blocks of sound and silence.',
    how: 'With the trigger switch on LFO the envelope is held open for the first half of every cycle and let go for the second. Put S at 10 and there is no decay to hear: the note is simply on, then off, for equal lengths. It is a gate with the edges of a ruler, and LFO/CLK RATE says how fine the lines are.',
    bpm: 128,
    riff: line(
      'E1:7.5 . . .',
      '. . . .',
      'E1:3.5 . . .',
      'G1:3.5 . . .',
      'A1:7.5 . . .',
      '. . . .',
      'A1:3.5 . . .',
      'B1:3.5 . . .'
    ),
    steps: [
      step(
        'A thick, level wave',
        'mixer',
        'Everything the oscillator has, so the silences count.',
        {
          'mix.saw': 8,
          'mix.pulse': 7,
          'vco.pw': 2,
          'vco.pwm_mode': 'man',
          'mix.sub': 6,
          'sub.wave': 'oct1_square',
        }
      ),
      step(
        'Chop it in half',
        'env',
        'The trigger on LFO at eighths, S at 10 and R at 0.',
        {
          'env.trigger': 'lfo',
          'lfo.rate': clock(128, 2),
          'env.attack': 0,
          'env.decay': 0,
          'env.sustain': 10,
          'env.release': 0,
        },
        'on, off, on, off, with hard corners.'
      ),
      step('Bring it down to size', 'filter', 'FREQ in the middle, with some RES.', {
        'vcf.freq': cutoff(700),
        'vcf.res': 4.5,
        'vcf.env': 0,
        'vcf.kybd': 2,
      }),
    ],
    context: { 'env.sustain': 'In this sound: at 10, so the blocks have flat tops.' },
    tweaks: [
      turn('vcf.freq', 'Ride FREQ from 4.5 up to 8', 'The blocks lighting up one after another.'),
      turn('env.release', 'Raise R to 6', 'The off half fills with tail and the ruler goes soft.'),
    ],
  },
  {
    id: 'sh101-wobble-on-the-key',
    name: 'A Wobble That Waits for You',
    ref: 'The wobbling basses of dubstep, with the wobble started by the key',
    artist: 'Dubstep',
    tags: ['bass', 'wobble', '2000s'],
    level: 3,
    blurb: 'The wobble starts when you do, every time, at whatever speed you like.',
    how: 'The usual way is to send the LFO to the filter, but then it is wherever it happens to be when you press the key. Here the LFO strikes the envelope and the envelope moves the filter. In this mode a new key puts the LFO back to the start, so the wobble always begins open. The VCA is on GATE, so the note itself never dips. A and D shape the wobble, which a plain LFO wave would not let you do.',
    bpm: 142,
    riff: line(
      'F1:11.5 . . .',
      '. . . .',
      '. . . .',
      'G#1:3.5 . . .',
      'C2:7.5 . . .',
      '. . . .',
      'A#1:7.5 . . .',
      '. . . .'
    ),
    steps: [
      step(
        'Weight, with something to filter',
        'mixer',
        'Sawtooth on top and the square two octaves down.',
        {
          'mix.saw': 8,
          'mix.pulse': 5,
          'vco.pw': 5,
          'vco.pwm_mode': 'man',
          'mix.sub': 8,
          'sub.wave': 'oct2_square',
        }
      ),
      step('Keep the note level', 'amp', 'VCA on GATE. The envelope is now free for the filter.', {
        'vca.mode': 'gate',
      }),
      step(
        'Let the LFO strike the filter',
        'env',
        'The trigger on LFO, at three strikes to every two beats, with a rise and a fall drawn by A and D.',
        {
          'env.trigger': 'lfo',
          'lfo.rate': clock(142, 1.5),
          'env.attack': attack(0.05),
          'env.decay': decay(0.35),
          'env.sustain': 0,
          'env.release': decay(0.1),
        }
      ),
      step(
        'Give it a mouth',
        'filter',
        'FREQ low, RES up and a long throw.',
        { 'vcf.freq': cutoff(120), 'vcf.res': 5.5, 'vcf.env': 6.5, 'vcf.kybd': 0 },
        '“wah, wah, wah”, the first one exactly on the key.'
      ),
    ],
    context: {
      'lfo.rate': 'In this sound: the speed of the wobble. The song changes it by section.',
      'env.decay': 'In this sound: the shape of each “ah”.',
    },
    tweaks: [
      turn(
        'lfo.rate',
        'Set LFO/CLK RATE to 7.5, then 8.7',
        'The wobble doubling, then doubling again.'
      ),
      turn('env.attack', 'Raise A to 7', 'A slower mouth: “oo-ah”.'),
    ],
  },
  {
    id: 'sh101-keys-reset-the-clock',
    name: 'Press to Start Again',
    ref: 'A held-key rhythm that a new key starts from the top, used to break up the bar',
    artist: 'Breakbeat',
    tags: ['bass', 'rhythm', '90s'],
    level: 3,
    blurb:
      'The strikes come in threes, but your hand keeps cutting in, and the groove is in the cuts.',
    how: 'The LFO strikes every three sixteenths, which on its own would wander across the bar. In this mode each new key starts it again at once. So where you press is where the count restarts: some notes get three strikes and some get one. You are playing the rhythm by deciding when to interrupt it.',
    bpm: 134,
    riff: line(
      'G1:5.5 . . .',
      '. . A#1:3.5 .',
      '. . G1:5.5 .',
      '. . . .',
      'F2:3.5 . . .',
      'D2:3.5 . . .',
      'C2:5.5 . . .',
      '. . D2:1.5 .'
    ),
    steps: [
      step(
        'A strike every three sixteenths',
        'env',
        'The trigger on LFO at four strikes to every three beats.',
        {
          'env.trigger': 'lfo',
          'lfo.rate': clock(134, 4 / 3),
          'env.attack': 0,
          'env.decay': decay(0.17),
          'env.sustain': 0,
          'env.release': decay(0.1),
        },
        'a lurching pulse that starts again with each key.'
      ),
      step('A tough little bass', 'mixer', 'The narrow pulse with the sub under it.', {
        'mix.saw': 4,
        'mix.pulse': 8,
        'vco.pw': 5.5,
        'vco.pwm_mode': 'man',
        'mix.sub': 6,
        'sub.wave': 'oct1_square',
      }),
      step('Punch', 'filter', 'A quick, bright opening on each strike.', {
        'vcf.freq': cutoff(220),
        'vcf.res': 4.5,
        'vcf.env': 5.5,
        'vcf.kybd': 3,
      }),
    ],
    context: { 'env.trigger': 'In this sound: LFO, which a new key always restarts.' },
    tweaks: [
      turn(
        'lfo.rate',
        'Raise LFO/CLK RATE to 7.2',
        'The strikes double, and your cuts turn into stutters.'
      ),
      turn(
        'env.decay',
        'Ride D from 4.5 to 6.5',
        'Clipped and dry, then long enough to blur the count.'
      ),
    ],
  },
  {
    id: 'sh101-width-machine',
    name: 'The Squeezing Machine',
    ref: 'The LFO striking the envelope, and the envelope squeezing the pulse',
    artist: 'Industrial techno',
    tags: ['bass', 'pwm', 'techno'],
    level: 3,
    blurb:
      'One held key, a wave crushed thin and let go four times a beat, and a filter that never moves.',
    how: 'Three parts of the panel are chained. The LFO strikes the envelope. The envelope narrows the pulse. The VCA is on GATE, so nothing gets quieter: the only thing that changes is the shape of the wave. It sounds like a machine breathing through a pipe. RES is off, to prove that the filter is not doing it.',
    bpm: 132,
    riff: line(
      'E1:7.5 . . .',
      '. . . .',
      'F1:7.5 . . .',
      '. . . .',
      'E1:7.5 . . .',
      '. . . .',
      'A#1:3.5 . . .',
      'A1:3.5 . . .'
    ),
    steps: [
      step(
        'Hand the width to the envelope',
        'osc',
        'PULSE alone, the switch on ENV and PULSE WIDTH near the top.',
        {
          'mix.saw': 0,
          'mix.pulse': 9,
          'mix.sub': 4,
          'sub.wave': 'oct1_square',
          'vco.pwm_mode': 'env',
          'vco.pw': 9.5,
        }
      ),
      step(
        'Hand the envelope to the LFO',
        'env',
        'The trigger on LFO at sixteenths, with a decay as long as the strike.',
        {
          'env.trigger': 'lfo',
          'lfo.rate': clock(132, 4),
          'env.attack': 0,
          'env.decay': decay(0.16),
          'env.sustain': 0,
          'env.release': decay(0.12),
        }
      ),
      step(
        'Stop the loudness from joining in',
        'amp',
        'VCA on GATE, so the note stays level.',
        { 'vca.mode': 'gate' },
        'the tone pinching and spreading while the volume stands still.'
      ),
      step(
        'Keep the filter out of it',
        'filter',
        'Open enough to hear the edges, with RES and ENV at 0.',
        {
          'vcf.freq': cutoff(2600),
          'vcf.res': 0,
          'vcf.env': 0,
          'vcf.kybd': 0,
        }
      ),
    ],
    context: { 'vco.pw': 'In this sound: how hard the machine squeezes. The song rides it.' },
    tweaks: [
      turn(
        'vco.pw',
        'Ride PULSE WIDTH from 4 up to 9.8',
        'From a gentle pulse to a wave crushed almost to nothing.'
      ),
      turn(
        'vca.mode',
        'Move the VCA switch to ENV',
        'Now the loudness pulses too, and it becomes an ordinary chug.'
      ),
    ],
  },
  // ── RANDOM ──
  {
    id: 'sh101-random-vowels',
    name: 'A New Vowel Every Sixteenth',
    ref: 'RANDOM on the filter and the LFO on the envelope: one clock strikes the note and changes its tone',
    artist: 'Glitch',
    tags: ['bass', 'random', '2000s'],
    level: 3,
    blurb: 'Hold one key and it babbles in perfect time.',
    how: 'The LFO does two jobs on the same tick. With the trigger switch on LFO it strikes the envelope, and with WAVE FORM on RANDOM it draws a new value for the filter. So each strike comes with a tone of its own, held until the next one. No cable is needed, because both come from the one clock.',
    bpm: 117,
    riff: line(
      'D2:15.5 . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      'F2:7.5 . . .',
      '. . . .',
      'C2:3.5 . . .',
      'A1:3.5 . . .'
    ),
    steps: [
      step('Strike in sixteenths', 'env', 'The trigger on LFO, with short strikes.', {
        'env.trigger': 'lfo',
        'lfo.rate': clock(117, 4),
        'env.attack': 0,
        'env.decay': decay(0.12),
        'env.sustain': 0,
        'env.release': decay(0.06),
      }),
      step(
        'Draw a tone for each',
        'lfo',
        'WAVE FORM on RANDOM, sent to the filter by VCF MOD.',
        { 'mod.waveform': 'random', 'vcf.mod': 5.5 },
        'every strike landing on a different vowel.'
      ),
      step('Something to speak with', 'mixer', 'Sawtooth, with the sub to keep it a bass.', {
        'mix.saw': 8,
        'mix.pulse': 0,
        'mix.sub': 5,
        'sub.wave': 'oct1_square',
      }),
      step('A clear mouth', 'filter', 'FREQ in the lower middle and RES high.', {
        'vcf.freq': cutoff(380),
        'vcf.res': 7,
        'vcf.env': 2,
        'vcf.kybd': 0,
      }),
    ],
    context: { 'vcf.mod': 'In this sound: how far apart the vowels are. The song rides it.' },
    tweaks: [
      turn('vcf.mod', 'Ride VCF MOD from 1 up to 8', 'From a steady chug to complete nonsense.'),
      turn(
        'mod.waveform',
        'Turn WAVE FORM to TRIANGLE',
        'Every strike comes out the same, because the wave is always at the same point.'
      ),
    ],
  },
  {
    id: 'sh101-human-touch-bass',
    name: 'A Human Touch',
    ref: 'GATE OUT patched to EXT CLK IN, for a bass whose tone varies a little on each note',
    artist: 'Broken beat',
    tags: ['bass', 'random', 'funk'],
    level: 2,
    blurb: 'No two notes are quite alike, as if someone with fingers were playing.',
    how: 'A real bass player never plucks twice in the same place. The cable from GATE OUT to EXT CLK IN makes RANDOM draw a new value each time a key goes down. VCF MOD is kept low, so the difference is small: this note a shade brighter, the next a shade duller. You may not notice it until you take the cable out.',
    bpm: 112,
    riff: line(
      'A1 . . A1',
      '. C2 . D2',
      '. A1 . .',
      'E2 . D2 C2',
      'F1 . . F1',
      '. A1 . C2',
      '. G1 . .',
      'B1 . D2 E2'
    ),
    steps: [
      step('A finger on a string', 'mixer', 'Pulse and saw together, with a little sub.', {
        'mix.saw': 5,
        'mix.pulse': 6,
        'vco.pw': 3,
        'vco.pwm_mode': 'man',
        'mix.sub': 4,
        'sub.wave': 'oct1_square',
      }),
      step('Pluck it', 'env', 'A medium decay to a low hold.', {
        'env.attack': 0,
        'env.decay': decay(0.3),
        'env.sustain': 2,
        'env.release': decay(0.06),
      }),
      step('Warm the tone', 'filter', 'FREQ low with a push from the envelope.', {
        'vcf.freq': cutoff(260),
        'vcf.res': 2.5,
        'vcf.env': 4,
        'vcf.kybd': 4,
      }),
      {
        title: 'Draw a new value with every key',
        module: 'patch',
        why: 'GATE OUT goes high as each note starts, and in EXT CLK IN it clocks RANDOM. VCF MOD sets how much of it the filter hears.',
        set: { 'mod.waveform': 'random', 'vcf.mod': 2.4 },
        cables: [['j.gate_out', 'j.ext_clk']],
        listen: 'small differences from note to note.',
      },
    ],
    context: { 'vcf.mod': 'In this sound: how careless the player is.' },
    tweaks: [
      turn('vcf.mod', 'Raise VCF MOD to 6', 'The player is now four different players.'),
      turn('vcf.mod', 'Lower VCF MOD to 0', 'A machine again. That is what the cable was for.'),
    ],
  },
  {
    id: 'sh101-joined-notes-share',
    name: 'Joined Notes Share a Colour',
    ref: 'GATE OUT stays high across joined notes, so RANDOM is clocked only when a finger lifts',
    artist: 'IDM',
    tags: ['bass', 'random', 'glide'],
    level: 3,
    blurb: 'Each phrase picks its own tone, and every note joined to it wears the same one.',
    how: 'RANDOM is clocked by GATE OUT, and the gate only goes high again after it has dropped. Join two notes and it never drops, so both keep the value the first one drew. Lift your finger and the next note draws again. AUTO slides on the same joins. The way you connect the notes now decides both the pitch between them and the colour they share.',
    bpm: 102,
    riff: line(
      'C2^ D#2^ G2 .',
      'A#2 . G2 .',
      'F2^ D#2^ C2 .',
      '. . A#1 .',
      'G#1^ C2^ D#2^ G2',
      '. . F2 .',
      'D2^ F2^ G#2 .',
      'G2 . B1 .'
    ),
    steps: [
      step('A reedy wave', 'mixer', 'A sawtooth with a thin pulse beside it.', {
        'mix.saw': 7,
        'mix.pulse': 5,
        'vco.pw': 6,
        'vco.pwm_mode': 'man',
        'mix.sub': 4,
        'sub.wave': 'oct1_square',
      }),
      step('A level note', 'env', 'High sustain, so the colour is easy to compare.', {
        'env.attack': 0,
        'env.decay': decay(0.25),
        'env.sustain': 6.5,
        'env.release': decay(0.08),
      }),
      {
        title: 'Clock RANDOM from the gate',
        module: 'patch',
        why: 'GATE OUT into EXT CLK IN, with RANDOM sent well into the filter.',
        set: { 'mod.waveform': 'random', 'vcf.mod': 5.5 },
        cables: [['j.gate_out', 'j.ext_clk']],
        listen: 'a different tone for every phrase.',
      },
      step('Make the colours plain', 'filter', 'FREQ in the middle and RES up.', {
        'vcf.freq': cutoff(560),
        'vcf.res': 6,
        'vcf.env': 1,
        'vcf.kybd': 2,
      }),
      step(
        'Slide inside the phrase',
        'glide',
        'AUTO: the notes that share a colour also share a slide.',
        { 'porta.mode': 'auto', 'porta.time': glide(0.06) },
        'the tone changing only when the line breaks.'
      ),
    ],
    context: {
      'mod.waveform': 'In this sound: a new value for each phrase and not for each note.',
    },
    tweaks: [
      turn(
        'vcf.mod',
        'Ride VCF MOD from 2 up to 8',
        'Phrases from the same mouth, then from strangers.'
      ),
      turn('porta.time', 'Raise PORTAMENTO to 2.5', 'The joined notes smear into one long word.'),
    ],
  },
  // ── NOISE and SQUARE on the modulator ──
  {
    id: 'sh101-sandpaper-bass',
    name: 'Sandpaper Bass',
    ref: 'The modulator on NOISE, shaking the filter',
    artist: 'Dark electro',
    tags: ['bass', 'noise', 'dark'],
    level: 2,
    blurb: 'A rough edge that no distortion made. The filter is trembling too fast to follow.',
    how: 'Set WAVE FORM to NOISE and the modulator stops being an LFO. It becomes a fast, shapeless flutter. Send it to the filter and the cutoff jitters hundreds of times a second, so every harmonic near it is scratched. It is not the same as noise in the mixer: with no note playing there is no noise either, because all it can do is damage the sound that is there.',
    bpm: 118,
    riff: line(
      'C2:3 . . .',
      'C2 . D#2 .',
      'C2:3 . . .',
      '. . A#1:2 .',
      'G#1:3 . . .',
      'G#1 . C2 .',
      'G1:3 . . .',
      'A#1:2 . B1:2 .'
    ),
    steps: [
      step('A clean bass first', 'mixer', 'A sawtooth and a sub, smooth enough to spoil.', {
        'mix.saw': 8,
        'mix.sub': 6,
        'mix.pulse': 0,
        'sub.wave': 'oct1_square',
      }),
      step(
        'Bring the filter to the edge',
        'filter',
        'FREQ in the lower middle with RES up, where a small shake is easy to hear.',
        {
          'vcf.freq': cutoff(480),
          'vcf.res': 5,
          'vcf.env': 2.5,
          'vcf.kybd': 3,
        }
      ),
      step(
        'Shake it',
        'lfo',
        'WAVE FORM on NOISE and VCF MOD half up. LFO/CLK RATE makes no difference now.',
        { 'mod.waveform': 'noise', 'vcf.mod': 5 },
        'a grain in the tone, like a needle in a dusty groove.'
      ),
      step('Hold it long enough to feel', 'env', 'A slow decay to a firm sustain.', {
        'env.attack': 0,
        'env.decay': decay(0.35),
        'env.sustain': 5,
        'env.release': decay(0.08),
      }),
    ],
    context: { 'vcf.mod': 'In this sound: how coarse the paper is. The song rides it.' },
    tweaks: [
      turn('vcf.mod', 'Ride VCF MOD from 0 up to 9', 'Smooth wood sanded down to splinters.'),
      turn('vco.mod', 'Raise VCO MOD to 2', 'The pitch frays as well, like a torn speaker.'),
    ],
  },
  {
    id: 'sh101-tick-tock-bass',
    name: 'Tick-Tock Bass',
    ref: 'A square wave on the filter, for a held note that flips between two tones',
    artist: 'New beat',
    tags: ['bass', '80s', 'hypnotic'],
    level: 2,
    blurb: 'One long note with two faces: bright, dark, bright, dark.',
    how: 'A triangle on the filter goes “wah”. A square has only two positions, so the filter jumps from one to the other with nothing in between. A held note turns into two notes of the same pitch that take turns. The LFO runs free of the keys here, so the bright half may fall on the beat or off it, and each start is a small surprise.',
    bpm: 106,
    riff: line(
      'D2:7 . . .',
      '. . . .',
      'D2:3 . . .',
      'F2:3 . . .',
      'A#1:7 . . .',
      '. . . .',
      'C2:3 . . .',
      'A1:3 . . .'
    ),
    steps: [
      step('A full wave', 'mixer', 'Saw and pulse, to give both faces something to show.', {
        'mix.saw': 7,
        'mix.pulse': 6,
        'vco.pw': 4,
        'vco.pwm_mode': 'man',
        'mix.sub': 5,
        'sub.wave': 'oct1_square',
      }),
      step(
        'Two tones',
        'lfo',
        'WAVE FORM on SQUARE at four flips a beat, two of each, sent to the filter.',
        { 'mod.waveform': 'square', 'lfo.rate': clock(106, 2), 'vcf.mod': 4.5 },
        'the tone switching with no slide between.'
      ),
      step('Set the middle', 'filter', 'FREQ is halfway between the two. RES sharpens both.', {
        'vcf.freq': cutoff(420),
        'vcf.res': 4.5,
        'vcf.env': 0,
        'vcf.kybd': 3,
      }),
      step('Level notes', 'env', 'Full sustain. The filter keeps the time.', {
        'env.attack': 0,
        'env.decay': 0,
        'env.sustain': 10,
        'env.release': decay(0.06),
      }),
    ],
    context: { 'vcf.mod': 'In this sound: how far apart the two tones are. The song rides it.' },
    tweaks: [
      turn(
        'vcf.mod',
        'Ride VCF MOD from 1 up to 7',
        'A flicker growing into two separate instruments.'
      ),
      turn(
        'mod.waveform',
        'Turn WAVE FORM to TRIANGLE',
        'The corners go: tick-tock becomes wah-wah.'
      ),
    ],
  },
  {
    id: 'sh101-throat-bass',
    name: 'Throat Bass',
    ref: 'The LFO near the top of its range on the filter, for a growl made of very fast wahs',
    artist: 'Tearout',
    tags: ['bass', 'dark', '2010s'],
    level: 2,
    blurb: 'A wah at twenty-six a second is no longer a wah. It is a throat.',
    how: 'Slowly, a triangle on the filter says “wah”. As it speeds up, the wahs run together, and past about twenty a second the ear stops counting and hears a rough tone instead. That is as fast as this LFO goes, so it stays a growl and never becomes a new pitch. The bass note goes on underneath, undisturbed.',
    bpm: 146,
    riff: line(
      'F1:3 . . .',
      '. . F1:2 .',
      'G#1:3 . . .',
      'F1:2 . D#1:2 .',
      'F1:3 . . .',
      '. . C2:2 .',
      'B1:3 . . .',
      'A#1:2 . G#1:2 .'
    ),
    steps: [
      step('Plenty to chew on', 'mixer', 'Sawtooth and a thin pulse, over the sub.', {
        'mix.saw': 8,
        'mix.pulse': 5,
        'vco.pw': 6,
        'vco.pwm_mode': 'man',
        'mix.sub': 6,
        'sub.wave': 'oct1_square',
      }),
      step('Half shut', 'filter', 'FREQ in the lower middle with RES up.', {
        'vcf.freq': cutoff(400),
        'vcf.res': 5.5,
        'vcf.env': 2,
        'vcf.kybd': 2,
      }),
      step(
        'Wah too fast to hear',
        'lfo',
        'The triangle at about twenty-six cycles a second, sent to the filter.',
        { 'mod.waveform': 'triangle', 'lfo.rate': lfo(26), 'vcf.mod': 5 },
        'a gargle inside every note.'
      ),
      step('Give it room', 'env', 'A firm sustain, so the throat has time to work.', {
        'env.attack': 0,
        'env.decay': decay(0.3),
        'env.sustain': 6.5,
        'env.release': decay(0.07),
      }),
    ],
    context: { 'vcf.mod': 'In this sound: how open the throat is. The song rides it.' },
    tweaks: [
      turn('vcf.mod', 'Ride VCF MOD from 1 up to 7.5', 'A purr turning into a threat.'),
      turn(
        'lfo.rate',
        'Lower LFO/CLK RATE slowly to 6',
        'The growl comes apart into separate wahs.'
      ),
    ],
  },
  // ── The bender on the filter ──
  {
    id: 'sh101-lever-growl',
    name: 'Growl on a Lever',
    ref: 'The bender with its VCO slider down and its VCF slider up: a lever that opens the filter',
    artist: 'Dubstep',
    tags: ['bass', 'bender', '2000s'],
    level: 2,
    blurb: 'Push the lever and the bass snarls. The pitch does not move at all.',
    how: 'On most synths the pitch wheel bends the pitch, and that is that. The SH-101 has two sliders beside the lever, one for the VCO and one for the VCF. With the first at 0 and the second up, the pitch wheel becomes a filter control that springs back to the middle when you let go. It is the most playable cutoff on the panel.',
    bpm: 140,
    riff: line(
      'G1:7 . . .',
      '. . . .',
      'G1:5 . . .',
      '. . F1:2 .',
      'D#1:7 . . .',
      '. . . .',
      'F1:4 . . .',
      'A#1:4 . . .'
    ),
    steps: [
      step('A wave with teeth', 'mixer', 'Sawtooth, a thin pulse and a deep sub.', {
        'mix.saw': 8,
        'mix.pulse': 6,
        'vco.pw': 6,
        'vco.pwm_mode': 'man',
        'mix.sub': 7,
        'sub.wave': 'oct1_square',
      }),
      step(
        'Keep its mouth shut',
        'filter',
        'FREQ low and RES up. ENV stays at 0: the lever does the opening.',
        {
          'vcf.freq': cutoff(190),
          'vcf.res': 6,
          'vcf.env': 0,
          'vcf.kybd': 0,
        }
      ),
      step(
        'Give the lever the filter',
        'mod',
        'The bender’s VCF slider up and its VCO slider at 0. Move the pitch wheel while you hold a note.',
        { 'bend.vcf': 9, 'bend.vco': 0, 'bend.lfo_mod': 0 },
        'a snarl as you push and a mutter as you let go.'
      ),
      step('Hold the note under it', 'env', 'Full sustain, so there is always something to open.', {
        'env.attack': 0,
        'env.decay': 0,
        'env.sustain': 10,
        'env.release': decay(0.07),
      }),
    ],
    context: { 'bend.vcf': 'In this sound: how wide the lever opens the mouth.' },
    tweaks: [
      turn(
        'bend.vcf',
        'Hold a note and push the pitch wheel up and back, once a beat',
        'A slow wobble in your own time.'
      ),
      turn(
        'bend.vco',
        'Raise the bender’s VCO slider to 2',
        'The growl lifts a little in pitch as it opens.'
      ),
    ],
  },
  {
    id: 'sh101-lever-dive',
    name: 'Dive and Go Dark',
    ref: 'The bender on the pitch and the filter together, for notes that fall away',
    artist: 'Trap',
    tags: ['bass', 'bender', '2010s'],
    level: 2,
    blurb:
      'At the end of the phrase the bass falls off a cliff and the lights go out on the way down.',
    how: 'When something falls in the real world it gets lower and duller together. With both bender sliders up, one pull of the lever does both: the pitch drops as far as the VCO slider allows, and the filter closes as far as the VCF slider allows. The song pulls it on the last long note of each phrase and lets it spring back.',
    bpm: 140,
    riff: line(
      'C2:3 . . .',
      '. . C2 C2',
      '. . D#2:2 .',
      'C2:2 . . .',
      'G#1:3 . . .',
      '. . G#1 .',
      'G1:8 . . .',
      '. . . .'
    ),
    steps: [
      step(
        'A deep, plain bass',
        'mixer',
        'A square with its sub, and enough saw to hear the filter close.',
        {
          'mix.pulse': 7,
          'vco.pw': 0,
          'vco.pwm_mode': 'man',
          'mix.saw': 5,
          'mix.sub': 7,
          'sub.wave': 'oct1_square',
        }
      ),
      step(
        'Open enough to lose something',
        'filter',
        'FREQ in the middle, so there is light to put out.',
        {
          'vcf.freq': cutoff(620),
          'vcf.res': 3,
          'vcf.env': 2,
          'vcf.kybd': 3,
        }
      ),
      step('Long notes', 'env', 'High sustain and a clean end.', {
        'env.attack': 0,
        'env.decay': decay(0.3),
        'env.sustain': 8,
        'env.release': decay(0.1),
      }),
      step(
        'Both sliders up',
        'mod',
        'VCO at 10 is a full octave. VCF at 6 takes the filter down with it. Pull the pitch wheel down on a long note.',
        { 'bend.vco': 10, 'bend.vcf': 6, 'bend.lfo_mod': 0 },
        'the note sinking and dimming together.'
      ),
    ],
    context: {
      'bend.vco': 'In this sound: the height of the cliff, an octave.',
      'bend.vcf': 'In this sound: how dark it is at the bottom.',
    },
    tweaks: [
      turn(
        'bend.vcf',
        'Set the VCF slider to 0 and pull the pitch wheel down',
        'It falls but stays bright, like a cartoon.'
      ),
      turn('bend.vco', 'Lower the VCO slider to 4', 'A stumble instead of a fall.'),
    ],
  },
  {
    id: 'sh101-lever-wah-funk',
    name: 'Wah Under the Thumb',
    ref: 'The funk player’s wah pedal, worked from the SH-101’s lever while the other hand plays',
    artist: 'P-funk',
    tags: ['bass', 'bender', 'funk'],
    level: 3,
    blurb: 'A rubbery line, and a thumb on the lever rocking it open and shut across the beat.',
    how: 'A wah pedal is a resonant filter under a foot. Here it is under a thumb. The notes are short and the envelope gives each a small bite, but the big movement is yours: rock the lever slowly, against the rhythm of the notes, so that the same riff says something else each time round. Both ways count. Up is open, and down past the middle is darker than the panel is set.',
    bpm: 102,
    riff: line(
      'E2 . E2 .',
      'G2 E2 . D2',
      'E2 . . E2',
      'A2^ B2 G2 .',
      'E2 . E2 .',
      'G2 E2 . D2',
      'C2 . . C2',
      'D2^ D#2 E2 .'
    ),
    steps: [
      step('A wave that likes a filter', 'mixer', 'The sawtooth and the narrow sub pulse.', {
        'mix.saw': 8,
        'mix.sub': 6,
        'mix.pulse': 0,
        'sub.wave': 'oct2_pulse',
      }),
      step(
        'Set the pedal half-way',
        'filter',
        'FREQ in the middle of the lever’s reach, with RES high for the vowel.',
        {
          'vcf.freq': cutoff(430),
          'vcf.res': 7,
          'vcf.env': 2.5,
          'vcf.kybd': 2,
        }
      ),
      step('Short and springy', 'env', 'A quick decay to a low hold.', {
        'env.attack': 0,
        'env.decay': decay(0.22),
        'env.sustain': 3,
        'env.release': decay(0.06),
      }),
      step(
        'Put the wah on the lever',
        'mod',
        'VCF at 7 and VCO at 0. Rock the pitch wheel slowly while the riff goes round.',
        { 'bend.vcf': 7, 'bend.vco': 0, 'bend.lfo_mod': 0 },
        'the same notes going “wah”, then “wow”, then “ooh”.'
      ),
      step('Slur the joined pairs', 'glide', 'AUTO, quick: only the hammered notes slide.', {
        'porta.mode': 'auto',
        'porta.time': glide(0.05),
      }),
    ],
    context: { 'bend.vcf': 'In this sound: how far the pedal travels.' },
    tweaks: [
      turn(
        'bend.vcf',
        'Rock the pitch wheel once a bar, then twice',
        'The riff stays the same and the sentence changes.'
      ),
      turn('vcf.res', 'Raise RES to 8.5', 'A wah with a cold.'),
    ],
  },
];
