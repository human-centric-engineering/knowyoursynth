/**
 * The SH-101's plucked and struck sounds and its keyboards (`f-library-blueprint` t-520): what one envelope can do in
 * half a second, on the filter, on the pulse, or on the filter's own whistle. Their songs are in `songs.ts`, their
 * effects in `effects.ts`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { beatRiff, riffLine as line } from '@/scripts/app/sounds/riff-songs';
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

export const PLUCKS: SoundSpec[] = [
  {
    id: 'sh101-nylon-string',
    name: 'Nylon String',
    ref: 'A classical guitar, one string at a time',
    artist: 'Bossa nova',
    tags: ['pluck', 'guitar', 'acoustic'],
    level: 1,
    blurb: 'A soft, round pluck that dies away like a real string.',
    how: 'A plucked string loses its high harmonics first. So the filter closes a little ahead of the loudness, and both come from the one envelope: FREQ low, ENV up and a long decay. A pulse a third of the way to narrow gives the hollow sound of nylon, where a sawtooth would be steel.',
    bpm: 130,
    riff: line(
      'E4 . G4 .',
      'B4 . A4 G4',
      '. E4 . D4',
      '. B3 . D4',
      'C4 . E4 .',
      'G4 . F#4 E4',
      '. D#4 . F#4',
      '. B4 . A4'
    ),
    steps: [
      step('Nylon, not steel', 'mixer', 'The pulse, slightly narrowed, and no sawtooth.', {
        'mix.saw': 0,
        'mix.sub': 0,
        'mix.pulse': 9,
        'vco.pw': 3.5,
        'vco.pwm_mode': 'man',
      }),
      step(
        'Let it die',
        'env',
        'No sustain. The decay is the string, and the release is a finger resting on it.',
        {
          'env.attack': 0,
          'env.decay': decay(0.7),
          'env.sustain': 0,
          'env.release': decay(0.3),
        }
      ),
      step(
        'Lose the top first',
        'filter',
        'FREQ low and ENV up, with KYBD so the high strings speak.',
        { 'vcf.freq': cutoff(480), 'vcf.res': 1, 'vcf.env': 4, 'vcf.kybd': 6 },
        'a bright start that mellows as it fades.'
      ),
    ],
    context: { 'vcf.env': 'In this sound: fingernail or fingertip.' },
    tweaks: [
      turn('vcf.env', 'Lower ENV to 2.5', 'The flesh of the thumb.'),
      turn('vco.pw', 'Raise PULSE WIDTH to 7.5', 'Played right up against the bridge.'),
    ],
  },
  {
    id: 'sh101-koto-bend',
    name: 'Pressed String',
    ref: 'The koto, whose player presses the string behind the bridge to bend the note',
    artist: 'Koto music',
    tags: ['pluck', 'glide', 'world'],
    level: 2,
    blurb: 'A sharp pluck, and now and then a note that is pulled up after it has sounded.',
    how: 'The bend comes after the pluck, so it must not pluck again. With the trigger on GATE a joined note only moves the pitch, and AUTO makes that move a slide. Pluck D, press E, and only then lift D. On GATE the lowest key held is the one you hear, so the note bends as D comes up: one string, struck once, pulled up a tone. Notes with a gap between them are plucked as usual.',
    bpm: 84,
    riff: line(
      'D5:2^ . E5:2 .',
      'B4 . A4 .',
      'E4:4 . . .',
      '. . F4^ E4',
      'A4:2^ . B4:2 .',
      'D5 . E5 .',
      'F5^ E5:3 . .',
      '. . B4 .'
    ),
    steps: [
      step('Silk and wood', 'mixer', 'A narrow pulse with a little sawtooth.', {
        'mix.saw': 4,
        'mix.pulse': 9,
        'mix.sub': 0,
        'vco.pw': 6.5,
        'vco.pwm_mode': 'man',
      }),
      step('Strike once', 'env', 'The trigger on GATE, with a long decay and nothing held.', {
        'env.trigger': 'gate',
        'env.attack': 0,
        'env.decay': decay(1.1),
        'env.sustain': 0,
        'env.release': decay(0.5),
      }),
      step(
        'Press behind the bridge',
        'glide',
        'AUTO, slow enough to hear the hand press.',
        { 'porta.mode': 'auto', 'porta.time': glide(0.11) },
        'the note bending up with no second pluck.'
      ),
      step('Snap', 'filter', 'FREQ above the middle, with a good push from ENV.', {
        'vcf.freq': cutoff(900),
        'vcf.res': 2.5,
        'vcf.env': 4,
        'vcf.kybd': 6,
      }),
    ],
    context: { 'env.trigger': 'In this sound: GATE, so a bend is not a second pluck.' },
    tweaks: [
      turn(
        'env.trigger',
        'Move the switch to GATE + TRIG',
        'Every bend is struck as well: a keyboard and not a koto.'
      ),
      turn('porta.time', 'Raise PORTAMENTO to 2.6', 'A slower, sadder hand.'),
    ],
  },
  {
    id: 'sh101-wire-snap',
    name: 'Wire Snap',
    ref: 'A pluck made by the envelope on the pulse width alone',
    artist: 'Minimal wave',
    tags: ['pluck', 'pwm', '80s'],
    level: 1,
    blurb: 'A thin wire let go: it snaps, then hums for a moment.',
    how: 'You do not need a filter to make a pluck. PULSE WIDTH on ENV gives a wave that starts as a hair-thin spike and widens as the envelope falls, and that is a snap by itself. FREQ is fully up here and ENV is at 0, so whatever you hear change is the wave.',
    bpm: 134,
    riff: line(
      'F4 . F4 G#4',
      '. C5 . A#4',
      'G#4 . F4 .',
      'D#4 . F4 .',
      'C#4 . C#4 F4',
      '. G#4 . F4',
      'D#4 . G4 .',
      'A#4 . G4 .'
    ),
    steps: [
      step(
        'Snap the wave',
        'osc',
        'The switch on ENV with PULSE WIDTH at 9.5, and only the pulse in the mixer.',
        {
          'mix.saw': 0,
          'mix.sub': 0,
          'mix.pulse': 10,
          'vco.pwm_mode': 'env',
          'vco.pw': 9.5,
        }
      ),
      step(
        'Let it hum',
        'env',
        'A decay of a third of a second to nothing.',
        {
          'env.attack': 0,
          'env.decay': decay(0.32),
          'env.sustain': 0,
          'env.release': decay(0.2),
        },
        'thin, then round, then gone.'
      ),
      step('Keep the filter out of it', 'filter', 'FREQ at 10, and the rest at 0.', {
        'vcf.freq': 10,
        'vcf.res': 0,
        'vcf.env': 0,
        'vcf.kybd': 0,
      }),
    ],
    context: { 'vco.pw': 'In this sound: how tight the wire is.' },
    tweaks: [
      turn('vco.pw', 'Lower PULSE WIDTH to 5', 'A slack wire.'),
      turn(
        'vco.pwm_mode',
        'Move the switch to MAN',
        'It stays thin to the end, and nothing snaps.'
      ),
    ],
  },
  {
    id: 'sh101-music-box',
    name: 'Bent Music Box',
    ref: 'A music box whose teeth have worn unevenly, with a new tone drawn for each note',
    artist: 'Lullabies',
    tags: ['pluck', 'random', 'bell'],
    level: 2,
    blurb: 'A small tune on a cylinder that has been dropped at least once.',
    how: 'RANGE at 2′ puts a square two octaves up, where it sounds like a tooth of metal. The cable from GATE OUT to EXT CLK IN gives each note its own random value, and that goes to both the filter and, very slightly, the pitch. So every tooth is a little bent in its own way, which a new music box would not be.',
    bpm: 96,
    riff: line(
      'G4 . C5 .',
      'E5 . D5 C5',
      'A4 . C5 .',
      'G4:2 . . .',
      'F4 . A4 .',
      'D5 . C5 A4',
      'B4 . D5 .',
      'C5:2 . . .'
    ),
    steps: [
      step('A row of metal teeth', 'osc', 'A square two octaves up.', {
        'mix.saw': 0,
        'mix.sub': 0,
        'mix.pulse': 9,
        'vco.pw': 0,
        'vco.pwm_mode': 'man',
        'vco.range': '2',
      }),
      step('Ting', 'env', 'A long fall with nothing held.', {
        'env.attack': 0,
        'env.decay': decay(0.8),
        'env.sustain': 0,
        'env.release': decay(0.8),
      }),
      step('Small and clear', 'filter', 'FREQ in the upper middle.', {
        'vcf.freq': cutoff(2400),
        'vcf.res': 3,
        'vcf.env': 2,
        'vcf.kybd': 4,
      }),
      {
        title: 'Bend the teeth',
        module: 'patch',
        why: 'GATE OUT into EXT CLK IN, with RANDOM on the filter and a very little on the pitch.',
        set: { 'mod.waveform': 'random', 'vcf.mod': 3, 'vco.mod': 1.2 },
        cables: [['j.gate_out', 'j.ext_clk']],
        listen: 'each note slightly wrong in a way of its own.',
      },
    ],
    context: { 'vco.mod': 'In this sound: how badly it was dropped.' },
    tweaks: [
      turn('vco.mod', 'Raise VCO MOD to 2.5', 'It fell down the stairs.'),
      turn('vco.mod', 'Set VCO MOD and VCF MOD to 0', 'As it was in the shop.'),
    ],
  },
  {
    id: 'sh101-whistled-marimba',
    name: 'Rosewood Bars',
    ref: 'A marimba from the filter’s own whistle, struck by the sub-oscillator',
    artist: 'Chamber percussion',
    tags: ['pluck', 'mallet', 'resonance'],
    level: 2,
    blurb: 'Soft mallets on warm wood, from a filter that thinks it is a bar of rosewood.',
    how: 'A marimba bar is close to a pure tone, with a thump at the front where the mallet lands. The filter whistling at RES 9.7 gives the tone. A little of the square is the wood, and a touch of ENV drops the pitch into place in the first instant, which is the thump. KYBD at 10 puts the bars in tune.',
    bpm: 112,
    riff: line(
      'C4 G4 C5 G4',
      'E4 G4 C5 G4',
      'D4 G4 B4 G4',
      'E4 G4 B4 G4',
      'A3 E4 A4 E4',
      'C4 E4 A4 E4',
      'F3 C4 F4 C4',
      'G3 D4 G4 B4'
    ),
    steps: [
      step('The bar', 'filter', 'RES at 9.7 and KYBD at 10, tuned with FREQ at 4.3.', {
        'vcf.res': 9.7,
        'vcf.kybd': 10,
        'vcf.freq': 4.3,
      }),
      step('The wood', 'mixer', 'A square and no sawtooth.', {
        'mix.saw': 0,
        'mix.pulse': 6,
        'vco.pw': 0,
        'vco.pwm_mode': 'man',
        'mix.sub': 0,
      }),
      step(
        'The mallet',
        'env',
        'A small push from ENV, and a fall of a quarter of a second.',
        {
          'vcf.env': 1.2,
          'env.attack': 0,
          'env.decay': decay(0.26),
          'env.sustain': 0,
          'env.release': decay(0.22),
        },
        'a soft knock, then a round tone.'
      ),
    ],
    context: { 'vcf.env': 'In this sound: how hard the mallet’s head is.' },
    tweaks: [
      turn('vcf.env', 'Raise ENV to 3', 'A hard plastic mallet.'),
      turn('env.decay', 'Raise D and R to 7.5', 'Someone has put the resonators back.'),
    ],
  },
  {
    id: 'sh101-harp-sweep',
    name: 'Harp Sweep',
    ref: 'A harpist’s glissando, from the arpeggiator at speed over a wide chord',
    artist: 'Impressionism',
    tags: ['pluck', 'arp', 'harp'],
    level: 2,
    blurb: 'Hold a wide chord and a hand runs up and down the strings.',
    how: 'A harpist sets the pedals to a chord and sweeps. Hold the chord, and the arpeggiator does the sweep at eight notes a beat. A sixth and a ninth in the chord keep the steps small and the colour rich. The LFO that clocks it also sweeps the pulse once for each string, so they do not all sound like the same one.',
    bpm: 72,
    riff: beatRiff(
      'C4+E4+G4+A4+D5+E5*4 A3+C4+E4+G4+B4+E5*4 F3+A3+C4+E4+G4+C5*4 G3+C4+D4+F4+A4+D5*4'
    ),
    steps: [
      step(
        'Sweep',
        'mode',
        'ARPEGGIO on U&D with eight strings to the beat.',
        { 'arp.mode': 'up_down', 'lfo.rate': clock(72, 8) },
        'a run up the strings and down again.'
      ),
      step(
        'Strings that ring',
        'env',
        'A long decay and a longer release, though each new note cuts the last.',
        {
          'env.attack': 0,
          'env.decay': decay(0.8),
          'env.sustain': 1,
          'env.release': decay(0.9),
        }
      ),
      step('Gut', 'osc', 'The pulse, with the LFO sweeping its width a little on every note.', {
        'mix.saw': 0,
        'mix.pulse': 9,
        'mix.sub': 0,
        'vco.pwm_mode': 'lfo',
        'vco.pw': 5,
      }),
      step('A gilded frame', 'filter', 'FREQ above the middle, with a push on every note.', {
        'vcf.freq': cutoff(1100),
        'vcf.res': 1.5,
        'vcf.env': 3.5,
        'vcf.kybd': 6,
      }),
    ],
    context: { 'arp.mode': 'In this sound: the direction of the hand.' },
    tweaks: [
      turn('arp.mode', 'Move ARPEGGIO to DOWN', 'The hand comes only one way.'),
      turn('vcf.freq', 'Raise FREQ to 7.5', 'Closer to the strings.'),
    ],
  },
  {
    id: 'sh101-buzzing-bridge',
    name: 'Buzzing Bridge',
    ref: 'The sitar, whose flat bridge makes the string buzz longer as it dies',
    artist: 'Raga',
    tags: ['pluck', 'pwm', 'glide'],
    level: 3,
    blurb:
      'A pluck with a buzz that opens out after it, and notes pulled sideways into each other.',
    how: 'On a sitar the buzz moves through the string after the pluck. The envelope on the pulse width does the same: the wave widens all the time the note is dying, so the tone keeps changing until the end. RES near the bottom of the buzz makes it whine. The bends are joined notes, with AUTO to slide them and the trigger on GATE so they are not plucked twice. The string underneath is the sub.',
    bpm: 92,
    riff: line(
      'C4:2^ . D4:2 .',
      'D#4^ D4 C4 .',
      'G3:3 . . A#3^',
      'C4:4 . . .',
      'F4:2^ . G4:2 .',
      'G#4^ G4^ F4^ D#4',
      'D4:3 . . D#4^',
      'D4^ C4:3 . .'
    ),
    steps: [
      step('A string that changes as it dies', 'osc', 'PULSE WIDTH on ENV at 9.6.', {
        'mix.saw': 0,
        'mix.pulse': 10,
        'vco.pwm_mode': 'env',
        'vco.pw': 9.6,
      }),
      step('Pluck once, bend after', 'env', 'The trigger on GATE, and a decay of over a second.', {
        'env.trigger': 'gate',
        'env.attack': 0,
        'env.decay': decay(1.4),
        'env.sustain': 1.5,
        'env.release': decay(0.4),
      }),
      step(
        'The flat bridge',
        'filter',
        'A strong peak that follows the keys and falls with the note.',
        { 'vcf.freq': cutoff(900), 'vcf.res': 7, 'vcf.env': 3, 'vcf.kybd': 8 },
        'a whine sliding down through each pluck.'
      ),
      step('Pull the string', 'glide', 'AUTO, about a tenth of a second.', {
        'porta.mode': 'auto',
        'porta.time': glide(0.09),
      }),
      step('The strings beneath', 'mixer', 'A low SUB OSC, an octave down.', {
        'mix.sub': 3,
        'sub.wave': 'oct1_square',
      }),
    ],
    context: { 'env.decay': 'In this sound: how slowly the buzz travels down the string.' },
    tweaks: [
      turn('env.decay', 'Lower D to 5.5', 'The buzz is over at once: a banjo.'),
      turn('vcf.res', 'Raise RES to 8.6', 'The bridge needs filing.'),
    ],
  },
  {
    id: 'sh101-one-note-stab',
    name: 'One-Note Stab',
    ref: 'The short, hard stabs of early techno, from one voice with everything in the mixer',
    artist: 'Early techno',
    tags: ['pluck', 'stab', '90s'],
    level: 1,
    blurb: 'One key, one hit. It sounds like more fingers than it is.',
    how: 'A stab wants to be a chord, and this synth has one voice. So fill the mixer: saw, a thin pulse, the sub an octave down and some noise, all on one key. The filter snaps shut on the lot. In a room it is big enough, and the rhythm is what people remember.',
    bpm: 130,
    riff: line(
      'F4 . . F4',
      '. . F4 .',
      '. . . F4',
      '. G#4 . .',
      'F4 . . F4',
      '. . F4 .',
      '. D#4 . D#4',
      '. . C4 .'
    ),
    steps: [
      step('Everything at once', 'mixer', 'SAW, PULSE, SUB OSC and NOISE.', {
        'mix.saw': 9,
        'mix.pulse': 8,
        'vco.pw': 6,
        'vco.pwm_mode': 'man',
        'mix.sub': 7,
        'sub.wave': 'oct1_square',
        'mix.noise': 3,
      }),
      step(
        'Snap it shut',
        'filter',
        'FREQ in the lower middle, RES half up and ENV high.',
        { 'vcf.freq': cutoff(480), 'vcf.res': 4.5, 'vcf.env': 5.5, 'vcf.kybd': 3 },
        'a bark with a tail.'
      ),
      step('Hit and go', 'env', 'A decay of a sixth of a second and no sustain.', {
        'env.attack': 0,
        'env.decay': decay(0.17),
        'env.sustain': 0,
        'env.release': decay(0.16),
      }),
    ],
    context: { 'vcf.freq': 'In this sound: how far away the warehouse is.' },
    tweaks: [
      turn('vcf.freq', 'Raise FREQ to 7', 'You are inside the warehouse.'),
      turn('env.decay', 'Raise D and R to 6.8', 'The stab turns into a shout.'),
    ],
  },
  {
    id: 'sh101-dripping-tap',
    name: 'Dripping Tap',
    ref: 'Drops of water, from a whistle that rises, each falling in a slightly different place',
    artist: 'Ambient',
    tags: ['pluck', 'random', 'water'],
    level: 2,
    blurb: 'Plip. Plop. Plip. The sink is half full.',
    how: 'A drum falls in pitch as it dies, and a drop does the opposite: the bubble shrinks, so the note goes up. That takes an attack. The envelope climbs for a few hundredths of a second and the filter’s whistle climbs with it, and then the key is up and it stops. The cable gives every drop its own height.',
    bpm: 100,
    riff: line(
      'C5 . . .',
      '. . G4 .',
      '. . . C5',
      '. . . .',
      'E5 . . .',
      '. G4 . .',
      '. . C5 .',
      'A4 . . .'
    ),
    steps: [
      step('A whistle', 'filter', 'RES at 10, following the keys, with a small push from ENV.', {
        'vcf.res': 10,
        'vcf.kybd': 8,
        'vcf.freq': cutoff(300),
        'vcf.env': 3,
        'vcf.mod': 0,
      }),
      step(
        'Start it off',
        'mixer',
        'No sawtooth, and a trace of the square to set the whistle going.',
        {
          'mix.saw': 0,
          'mix.pulse': 2,
          'vco.pw': 0,
          'vco.pwm_mode': 'man',
          'mix.sub': 0,
        }
      ),
      step(
        'Rise, then stop',
        'env',
        'An attack of eight hundredths of a second, and a quick end.',
        {
          'env.attack': attack(0.08),
          'env.decay': decay(0.1),
          'env.sustain': 0,
          'env.release': decay(0.05),
        },
        'a note that bends up and vanishes.'
      ),
      {
        title: 'No two drops alike',
        module: 'patch',
        why: 'GATE OUT into EXT CLK IN, with RANDOM on the filter.',
        set: { 'mod.waveform': 'random', 'vcf.mod': 2.5 },
        cables: [['j.gate_out', 'j.ext_clk']],
      },
    ],
    context: { 'env.attack': 'In this sound: the rise. A drop goes up where a drum goes down.' },
    tweaks: [
      turn('env.attack', 'Lower A to 0', 'It falls instead of rising: a small drum.'),
      turn('vcf.freq', 'Lower FREQ to 3', 'A cave.'),
    ],
  },
  {
    id: 'sh101-sunrise-pluck',
    name: 'Sunrise Pluck',
    ref: 'The bright, opening plucks of 2000s trance',
    artist: 'Trance',
    tags: ['pluck', 'trance', '2000s'],
    level: 1,
    blurb: 'Short and shy at first. By the end of the breakdown it fills the field.',
    how: 'D is the slider that tells the story. When it is low each note is a dot. As it rises the filter stays open longer and the notes begin to reach for each other, until the dots have become a line. The notes themselves never change.',
    bpm: 136,
    riff: line(
      'A4 E4 C5 E4',
      'B4 E4 C5 A4',
      'G4 D4 B4 D4',
      'A4 D4 B4 G4',
      'F4 C4 A4 C4',
      'G4 C4 A4 F4',
      'E4 B3 G#4 B3',
      'B4 E4 G#4 D5'
    ),
    steps: [
      step('Bright and full', 'mixer', 'Sawtooth and a narrow pulse.', {
        'mix.saw': 10,
        'mix.pulse': 9,
        'mix.sub': 0,
        'vco.pw': 5,
        'vco.pwm_mode': 'man',
      }),
      step('Closed until it is hit', 'filter', 'FREQ in the lower middle and ENV high.', {
        'vcf.freq': cutoff(420),
        'vcf.res': 2.5,
        'vcf.env': 6,
        'vcf.kybd': 5,
      }),
      step(
        'Dots',
        'env',
        'A short decay, no sustain and a small tail.',
        {
          'env.attack': 0,
          'env.decay': decay(0.12),
          'env.sustain': 0,
          'env.release': decay(0.12),
        },
        'a quick, clean pick on every note.'
      ),
    ],
    context: { 'env.decay': 'In this sound: night at 4, morning at 7. The song rides it.' },
    tweaks: [
      turn('env.decay', 'Ride D from 4 up to 7 over eight bars', 'The sun coming up.'),
      turn('vcf.freq', 'Raise FREQ to 7 as well', 'Midday.'),
    ],
  },
];

export const KEYBOARDS: SoundSpec[] = [
  {
    id: 'sh101-pinched-clav',
    name: 'Pinched Clav',
    ref: 'The funky electric clavichord of the 1970s, from the envelope on the pulse width',
    artist: '1970s funk',
    tags: ['keys', 'pwm', 'funk'],
    level: 1,
    blurb: 'Wiry, percussive and far too pleased with itself.',
    how: 'A clavinet’s hammer pins the string to a post, so the note starts tight and wiry. A narrow pulse is wiry, and the envelope on the width makes it tightest at the front. A short release is the yarn that damps the string when the key comes up. Then leave holes: this part is as much rests as notes.',
    bpm: 100,
    riff: line(
      'E4 . E4 G4',
      '. E4 D4 .',
      'E4 . . B4',
      '. A4 G4 .',
      'E4 . E4 G4',
      '. E4 D4 .',
      'A3 . B3 D4',
      '. D#4 E4 .'
    ),
    steps: [
      step('Wire', 'osc', 'PULSE WIDTH on ENV at 8.8, with the pulse alone.', {
        'mix.saw': 0,
        'mix.sub': 0,
        'mix.pulse': 10,
        'vco.pwm_mode': 'env',
        'vco.pw': 8.8,
      }),
      step(
        'Hammer and yarn',
        'env',
        'A medium decay to a low hold, and a release that stops at once.',
        {
          'env.attack': 0,
          'env.decay': decay(0.35),
          'env.sustain': 2.5,
          'env.release': decay(0.03),
        },
        'a tight twang, stopped dead.'
      ),
      step('A pickup’s bark', 'filter', 'FREQ high with a small peak and a push.', {
        'vcf.freq': cutoff(1700),
        'vcf.res': 3.5,
        'vcf.env': 2.5,
        'vcf.kybd': 5,
      }),
    ],
    context: { 'env.release': 'In this sound: the yarn. Without it nothing is funky.' },
    tweaks: [
      turn('env.release', 'Raise R to 6', 'The yarn has worn out.'),
      turn('vcf.res', 'Raise RES to 6.5', 'Through a wah pedal that nobody is moving.'),
    ],
  },
  {
    id: 'sh101-parlour-harmonium',
    name: 'Parlour Harmonium',
    ref: 'A pumped reed organ, whose reeds are never quite steady',
    artist: 'Folk hymns',
    tags: ['keys', 'pwm', 'organ'],
    level: 1,
    blurb: 'A wheezing little organ in the corner of a cold room.',
    how: 'Reeds fed by a pair of feet are never quite even. The LFO moves the pulse slowly, about once in a second and a half, and that is the bellows. A slow attack is the time a reed takes to speak. The sub is the sixteen-foot stop, pulled out for the hymn.',
    bpm: 80,
    riff: line(
      'G4:3 . . A4',
      'B4:3 . . .',
      'A4:3 . . G4',
      'D4:3 . . .',
      'E4:3 . . G4',
      'C5:2 . B4:2 .',
      'A4:3 . . F#4',
      'G4:3 . . .'
    ),
    steps: [
      step('Reeds and bellows', 'osc', 'PULSE WIDTH on LFO, slow and not too deep.', {
        'mix.saw': 0,
        'mix.pulse': 8,
        'vco.pwm_mode': 'lfo',
        'vco.pw': 6,
        'lfo.rate': lfo(0.7),
      }),
      step('Pull a stop', 'mixer', 'SUB OSC an octave down.', {
        'mix.sub': 5,
        'sub.wave': 'oct1_square',
      }),
      step(
        'Let the reed wake up',
        'env',
        'An attack of a twentieth of a second, and full sustain.',
        {
          'env.attack': attack(0.05),
          'env.decay': 0,
          'env.sustain': 10,
          'env.release': decay(0.12),
        },
        'a breath before each note.'
      ),
      step('A wooden box', 'filter', 'FREQ in the upper middle.', {
        'vcf.freq': cutoff(1600),
        'vcf.res': 1,
        'vcf.env': 0,
        'vcf.kybd': 5,
      }),
    ],
    context: { 'lfo.rate': 'In this sound: the feet on the pedals.' },
    tweaks: [
      turn('lfo.rate', 'Raise LFO/CLK RATE to 6', 'Pedalling for dear life.'),
      turn('mix.sub', 'Raise SUB OSC to 9', 'Every stop out for the last verse.'),
    ],
  },
  {
    id: 'sh101-quill-harpsichord',
    name: 'Quills',
    ref: 'The harpsichord, whose strings are plucked by quills and cannot be played louder or softer',
    artist: 'Baroque',
    tags: ['keys', 'pluck', 'baroque'],
    level: 1,
    blurb: 'Bright, brittle and all one loudness, as the real one is.',
    how: 'However hard you strike a harpsichord it plays just as loud, and so does an SH-101, so they suit each other. RANGE at 4′ and a very narrow pulse with a sawtooth give the bright, thin strings. The filter hardly closes, because these strings stay bright until they stop.',
    bpm: 108,
    riff: line(
      'D4 F4 A4 D5',
      'C#5 A4 E4 A4',
      'D5 A4 F4 D4',
      'E4 G4 A#4 E4',
      'F4 A4 D5 F5',
      'E5 C5 A4 G4',
      'F4 D4 A#4 G4',
      'E4 A4 C#4 E4'
    ),
    steps: [
      step('Brass strings', 'osc', 'A narrow pulse and the sawtooth, with RANGE at 4′.', {
        'mix.saw': 7,
        'mix.pulse': 9,
        'mix.sub': 0,
        'vco.pw': 7.5,
        'vco.pwm_mode': 'man',
        'vco.range': '4',
      }),
      step(
        'Quill and damper',
        'env',
        'A long decay with nothing held, and a quick stop when the key comes up.',
        {
          'env.attack': 0,
          'env.decay': decay(1),
          'env.sustain': 0,
          'env.release': decay(0.12),
        },
        'a sharp pluck that rings until you let go.'
      ),
      step('Bright to the end', 'filter', 'FREQ high, with only a little from ENV.', {
        'vcf.freq': cutoff(4200),
        'vcf.res': 1,
        'vcf.env': 2,
        'vcf.kybd': 5,
      }),
    ],
    context: { 'vco.range': 'In this sound: the four-foot stop.' },
    tweaks: [
      turn('vco.range', 'Turn RANGE to 8′', 'The other keyboard.'),
      turn('vcf.freq', 'Lower FREQ to 6', 'The lute stop: felt against the strings.'),
    ],
  },
  {
    id: 'sh101-toy-piano',
    name: 'Toy Piano',
    ref: 'A child’s piano, whose hammers hit metal rods and not strings',
    artist: 'Toytronica',
    tags: ['keys', 'bell', 'toy'],
    level: 2,
    blurb: 'Clinky, small and charmingly out of tune.',
    how: 'A rod does not ring in the neat steps a string does, so it sounds sour. The filter can add that sourness: RES at 9 rings at a pitch of its own, and with KYBD at 6 that pitch does not keep up with the keys. Some notes agree with their ring and some do not. TUNE is a little flat, since nobody has tuned a toy piano.',
    bpm: 114,
    riff: line(
      'C5 . E5 .',
      'G5 . E5 C5',
      'D5 . F5 .',
      'A5:2 . G5 .',
      'E5 . C5 .',
      'A4 . C5 E5',
      'D5 B4 G4 B4',
      'C5:2 . . .'
    ),
    steps: [
      step('A rod, struck', 'mixer', 'The square, with a little noise for the plastic hammer.', {
        'mix.saw': 0,
        'mix.pulse': 9,
        'mix.sub': 0,
        'mix.noise': 1.5,
        'vco.pw': 0,
        'vco.pwm_mode': 'man',
      }),
      step(
        'Make it sour',
        'filter',
        'RES at 9, high up, with KYBD only half keeping pace.',
        { 'vcf.freq': cutoff(2100), 'vcf.res': 9, 'vcf.env': 1, 'vcf.kybd': 6 },
        'a second, slightly wrong note inside each one.'
      ),
      step('Clink', 'env', 'A quick fall with a little ring.', {
        'env.attack': 0,
        'env.decay': decay(0.35),
        'env.sustain': 0,
        'env.release': decay(0.3),
      }),
      step('Never tuned', 'osc', 'TUNE a quarter of a semitone flat.', { 'vco.tune': -25 }),
    ],
    context: {
      'vcf.kybd':
        'In this sound: at 10 the ring would agree with every key, and the charm would go.',
    },
    tweaks: [
      turn('vcf.kybd', 'Raise KYBD to 10', 'A better toy, and a duller one.'),
      turn('vcf.freq', 'Lower FREQ to 6.3', 'The rods get longer.'),
    ],
  },
  {
    id: 'sh101-picture-palace',
    name: 'Picture Palace',
    ref: 'The quivering cinema organs of the 1920s',
    artist: 'Silent film music',
    tags: ['keys', 'pwm', 'organ'],
    level: 2,
    blurb: 'It rises out of the floor in coloured lights, trembling all over.',
    how: 'A theatre organ’s tremulant shakes the wind, so everything shakes: the pitch, the tone and the loudness. One LFO can reach three places here. It sweeps the pulse, it moves the pitch a little and it moves the filter a little, all at the same speed, as they would if it were the air that shook. Joined notes slide, because the organist cannot resist it.',
    bpm: 90,
    riff: line(
      'E4:3 . . G4',
      'C5:4 . . .',
      'B4:2^ . C5^ D5',
      'A4:4 . . .',
      'F4:3 . . A4',
      'D5:4 . . .',
      'C5:2^ . B4^ A4',
      'G4:4 . . .'
    ),
    steps: [
      step('Pipes', 'mixer', 'The pulse, and the sub an octave below.', {
        'mix.saw': 0,
        'mix.pulse': 8,
        'mix.sub': 6,
        'sub.wave': 'oct1_square',
      }),
      step(
        'Shake the wind',
        'lfo',
        'One LFO at six and a half a second, on the pulse, the pitch and the filter.',
        {
          'vco.pwm_mode': 'lfo',
          'vco.pw': 5,
          'mod.waveform': 'triangle',
          'lfo.rate': lfo(6.5),
          'vco.mod': 1.6,
          'vcf.mod': 1.8,
        },
        'a tremble in everything at once.'
      ),
      step('A plush theatre', 'filter', 'FREQ in the middle.', {
        'vcf.freq': cutoff(1500),
        'vcf.res': 1.5,
        'vcf.env': 0,
        'vcf.kybd': 5,
      }),
      step('Speak at once', 'env', 'Full sustain and soft ends.', {
        'env.attack': attack(0.015),
        'env.decay': 0,
        'env.sustain': 10,
        'env.release': decay(0.15),
      }),
      step('Swoon', 'glide', 'AUTO at a tenth of a second.', {
        'porta.mode': 'auto',
        'porta.time': glide(0.1),
      }),
    ],
    context: { 'vco.mod': 'In this sound: the tremulant. Every pipe has it.' },
    tweaks: [
      turn('vco.mod', 'Raise VCO MOD to 2.6', 'The heroine is tied to the railway line.'),
      turn('vco.mod', 'Set VCO MOD and VCF MOD to 0', 'Church.'),
    ],
  },
  {
    id: 'sh101-garage-band-organ',
    name: 'Transistor Organ',
    ref: 'The thin, bright portable organs of 1960s garage bands',
    artist: 'Garage rock',
    tags: ['keys', 'organ', '60s'],
    level: 2,
    blurb: 'Reedy, cheap and loud, with the vibrato switched on for good.',
    how: 'These organs were a box of transistors with a vibrato switch. The VCA is on GATE, so a key is on or off. A pulse at a quarter width is the reedy tab, and VCO MOD is the vibrato switch: a third of a semitone, seven times a second, on every note from the first instant. On a violin that would be bad taste. Here it is the sound.',
    bpm: 144,
    riff: line(
      'A4 . A4 C5',
      '. A4 . G4',
      'E4 . G4 .',
      'A4:2 . . .',
      'D5 . D5 E5',
      '. D5 . C5',
      'A4 . C5 .',
      'G4 E4 D4 G4'
    ),
    steps: [
      step(
        'The reedy tab',
        'osc',
        'A quarter-width pulse with a thread of sawtooth, an octave up.',
        {
          'mix.saw': 3,
          'mix.pulse': 9,
          'mix.sub': 0,
          'vco.pw': 5.4,
          'vco.pwm_mode': 'man',
          'vco.range': '4',
        }
      ),
      step('On or off', 'amp', 'VCA on GATE.', { 'vca.mode': 'gate' }),
      step(
        'The vibrato switch',
        'lfo',
        'The triangle on the pitch, quick and shallow.',
        { 'mod.waveform': 'triangle', 'lfo.rate': lfo(7), 'vco.mod': 1.7 },
        'a nervous shake that never lets up.'
      ),
      step('A cheap amplifier', 'filter', 'FREQ in the upper middle, with a peak.', {
        'vcf.freq': cutoff(3000),
        'vcf.res': 3,
        'vcf.env': 0,
        'vcf.kybd': 3,
      }),
    ],
    context: { 'vco.mod': 'In this sound: the vibrato switch, always on.' },
    tweaks: [
      turn('vco.mod', 'Lower VCO MOD to 0', 'Someone has found the switch.'),
      turn('vco.pw', 'Set PULSE WIDTH to 0', 'The flute tab.'),
    ],
  },
];
