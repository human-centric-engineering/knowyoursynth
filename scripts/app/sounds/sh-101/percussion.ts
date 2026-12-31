/**
 * The SH-101's drums (`f-library-blueprint` t-520): the filter's whistle for skins, the noise for metal, and one voice
 * to share between them. Their songs are in `songs.ts`, their effects in `effects.ts`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { riffLine as line } from '@/scripts/app/sounds/riff-songs';
import { clock, cutoff, decay, lfo, step, turn } from '@/scripts/app/sounds/sh-101/kit';

export const PERCUSSION: SoundSpec[] = [
  {
    id: 'sh101-kick-from-a-whistle',
    name: 'Kick from a Whistle',
    ref: 'The analogue kick drum: a tone that falls very quickly to a low note',
    artist: 'House',
    tags: ['perc', 'kick', 'drum'],
    level: 1,
    blurb: 'A round, deep kick with no oscillator in it.',
    how: 'A kick drum is a low note that starts high. RES at 10 makes the filter whistle, FREQ sets the low note, and ENV throws it up for an instant. KYBD is at 0, so every key plays the same drum. A little of the sub gives the filter something to grip, or the first hit would be late.',
    bpm: 124,
    riff: line(
      'C2 . . .',
      'C2 . . .',
      'C2 . . .',
      'C2 . . C2',
      'C2 . . .',
      'C2 . . .',
      'C2 . . C2',
      '. . C2 .'
    ),
    steps: [
      step(
        'A whistle, tuned low',
        'filter',
        'RES at 10, KYBD at 0, and FREQ down at about fifty-five cycles a second.',
        {
          'vcf.res': 10,
          'vcf.kybd': 0,
          'vcf.freq': cutoff(55),
        }
      ),
      step('Something to grip', 'mixer', 'SUB OSC and a little noise, with no sawtooth.', {
        'mix.saw': 0,
        'mix.pulse': 0,
        'mix.sub': 7,
        'sub.wave': 'oct1_square',
        'mix.noise': 2,
      }),
      step(
        'Drop it',
        'env',
        'ENV at 4.5 with a fall of just over half a second.',
        {
          'vcf.env': 4.5,
          'env.attack': 0,
          'env.decay': decay(0.6),
          'env.sustain': 0,
          'env.release': decay(0.3),
        },
        'a knock that sinks into a thud.'
      ),
    ],
    context: { 'vcf.env': 'In this sound: how hard the beater is.' },
    tweaks: [
      turn('vcf.env', 'Raise ENV to 6.5', 'A plastic beater: more click.'),
      turn('env.decay', 'Raise D and R to 7.5', 'A drum you could drive through.'),
    ],
  },
  {
    id: 'sh101-tape-snare',
    name: 'Cardboard Snare',
    ref: 'The snares of early drum machines: a short tone with a burst of noise',
    artist: 'Early hip hop',
    tags: ['perc', 'snare', 'drum'],
    level: 1,
    blurb: 'Tight, papery and a little bit cheap.',
    how: 'A snare is two sounds: the drum, which has a note, and the wires under it, which hiss. The square is the drum and NOISE is the wires. They have to share one envelope, so the balance between the two sliders is all the control you get. It is enough.',
    bpm: 92,
    riff: line(
      '. . . .',
      'G3 . . .',
      '. . . G3',
      'G3 . . .',
      '. . . .',
      'G3 . . .',
      '. G3 . .',
      'G3 . G3 G3'
    ),
    steps: [
      step('Drum and wires', 'mixer', 'The square at half and NOISE at the top.', {
        'mix.saw': 0,
        'mix.sub': 0,
        'mix.pulse': 5,
        'vco.pw': 0,
        'vco.pwm_mode': 'man',
        'mix.noise': 10,
      }),
      step('Crack', 'env', 'A fall of an eighth of a second.', {
        'env.attack': 0,
        'env.decay': decay(0.13),
        'env.sustain': 0,
        'env.release': decay(0.1),
      }),
      step(
        'Paper, not steel',
        'filter',
        'FREQ in the upper middle, with a push from ENV for the stick.',
        { 'vcf.freq': cutoff(1500), 'vcf.res': 2, 'vcf.env': 3.5, 'vcf.kybd': 0 },
        'a crack, and a short rustle after it.'
      ),
    ],
    context: { 'mix.noise': 'In this sound: the wires under the drum.' },
    tweaks: [
      turn('mix.noise', 'Lower NOISE to 4', 'The wires are thrown off: a small tom.'),
      turn('env.decay', 'Raise D and R to 6.8', 'A bigger room and a bigger haircut.'),
    ],
  },
  {
    id: 'sh101-held-hats',
    name: 'Hats from One Held Key',
    ref: 'Sixteenth-note hi-hats struck by the LFO',
    artist: 'House',
    tags: ['perc', 'hats', 'noise'],
    level: 2,
    blurb: 'Hold a key and there is your top end, for as long as you like.',
    how: 'Noise with the bottom taken away is a hi-hat. This filter only takes away the top, so the trick is RES: up at 9 with FREQ very high it lifts one bright band out of the hiss and thins the rest. The LFO strikes it in sixteenths. D is the pedal: short is closed and long is open.',
    bpm: 122,
    riff: line(
      'C5:15.5 . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      'C5:15.5 . . .',
      '. . . .',
      '. . . .',
      '. . . .'
    ),
    steps: [
      step('Metal from air', 'mixer', 'NOISE and nothing else.', {
        'mix.saw': 0,
        'mix.pulse': 0,
        'mix.sub': 0,
        'mix.noise': 10,
      }),
      step('Lift the top out', 'filter', 'FREQ near nine thousand cycles, and RES at 9.', {
        'vcf.freq': cutoff(9000),
        'vcf.res': 9,
        'vcf.env': 0,
        'vcf.kybd': 0,
      }),
      step(
        'Sixteenths',
        'env',
        'The trigger on LFO, with a very short decay.',
        {
          'env.trigger': 'lfo',
          'lfo.rate': clock(122, 4),
          'env.attack': 0,
          'env.decay': decay(0.04),
          'env.sustain': 0,
          'env.release': decay(0.04),
        },
        'a dry tick, dead in time.'
      ),
    ],
    context: { 'env.decay': 'In this sound: the foot on the pedal. The song rides it.' },
    tweaks: [
      turn('env.decay', 'Ride D from 3 up to 5.5', 'The hats opening before the change.'),
      turn('lfo.rate', 'Lower LFO/CLK RATE to 6.5', 'Eighths.'),
    ],
  },
  {
    id: 'sh101-clap-by-length',
    name: 'As Many Claps as You Hold',
    ref: 'The hand clap: several strikes in a row and then a tail, with the LFO doing the strikes',
    artist: '1980s electro',
    tags: ['perc', 'clap', 'noise'],
    level: 3,
    blurb: 'A few people clapping, not quite together.',
    how: 'A recorded clap is several hands landing a few hundredths of a second apart. Set the trigger to LFO at the top of its range and each strike is a hand. A new key starts the LFO again from the beginning, so a note held for a tenth of a second always gives the same three hands. Lift the key and the release is the room. How long you hold is how many people came.',
    bpm: 112,
    riff: [
      [1, 60, 0.2, 0.8],
      [3, 60, 0.2, 0.8],
      [5, 60, 0.2, 0.8],
      [6.75, 60, 0.2, 0.8],
      [7, 60, 0.2, 0.8],
    ],
    steps: [
      step('Hands', 'mixer', 'NOISE alone.', {
        'mix.saw': 0,
        'mix.pulse': 0,
        'mix.sub': 0,
        'mix.noise': 10,
      }),
      step(
        'Skin',
        'filter',
        'A broad peak at about fifteen hundred cycles, opened further by each strike.',
        {
          'vcf.freq': cutoff(1500),
          'vcf.res': 3,
          'vcf.env': 3,
          'vcf.kybd': 0,
        }
      ),
      step(
        'Several at once, nearly',
        'env',
        'The trigger on LFO at twenty-eight strikes a second, each very short.',
        {
          'env.trigger': 'lfo',
          'lfo.rate': lfo(28),
          'env.attack': 0,
          'env.decay': decay(0.022),
          'env.sustain': 3,
        },
        'a burst of three.'
      ),
      step('The room', 'env', 'A release of a fifth of a second, heard when the key comes up.', {
        'env.release': decay(0.22),
      }),
    ],
    context: {
      'env.trigger': 'In this sound: LFO, started again by every key, so each clap is the same.',
    },
    tweaks: [
      turn('lfo.rate', 'Lower LFO/CLK RATE to 8', 'They are not even trying to clap together.'),
      turn('env.release', 'Raise R to 7', 'A swimming pool.'),
    ],
  },
  {
    id: 'sh101-woodblock',
    name: 'Woodblock',
    ref: 'A struck block of wood, from a very short square through a ringing filter',
    artist: 'Latin percussion',
    tags: ['perc', 'wood', 'drum'],
    level: 1,
    blurb: 'Tock. Two sizes, high and low.',
    how: 'Wood stops at once, so the envelope is as short as it can be and still have a pitch. The square is hollow, like the slot in the block, and RES at 7 with KYBD up makes each key a block of its own size. The pattern does the talking, because there is not much of a sound to listen to.',
    bpm: 104,
    riff: line(
      'G5 . . G5',
      '. . G5 .',
      '. . C5 .',
      'C5 . . .',
      'G5 . . G5',
      '. . G5 .',
      '. . C5 .',
      'C5 . G5 .'
    ),
    steps: [
      step('A hollow block', 'mixer', 'The square alone.', {
        'mix.saw': 0,
        'mix.sub': 0,
        'mix.pulse': 10,
        'vco.pw': 0,
        'vco.pwm_mode': 'man',
      }),
      step('Make it ring', 'filter', 'RES at 7, following the keys.', {
        'vcf.freq': cutoff(900),
        'vcf.res': 7,
        'vcf.env': 2,
        'vcf.kybd': 9,
      }),
      step(
        'Tock',
        'env',
        'A fall of a twentieth of a second.',
        {
          'env.attack': 0,
          'env.decay': decay(0.055),
          'env.sustain': 0,
          'env.release': decay(0.05),
        },
        'a dry knock with a note in it.'
      ),
    ],
    context: { 'env.decay': 'In this sound: how dry the wood is.' },
    tweaks: [
      turn('env.decay', 'Raise D and R to 5.5', 'Not wood any more but a glass bottle.'),
      turn('vcf.res', 'Lower RES to 2', 'A plastic lunch box.'),
    ],
  },
  {
    id: 'sh101-whistle-bongos',
    name: 'Bongos by Ear',
    ref: 'Hand drums from the whistling filter, with KYBD choosing the size of the drum',
    artist: 'Afro-Cuban jazz',
    tags: ['perc', 'bongo', 'drum'],
    level: 2,
    blurb: 'Small drums, large drums and a thumb in between.',
    how: 'One drum is a whistle that falls. A family of drums needs a different whistle for each key, and that is KYBD. At 10 they would be exactly in tune, which drums are not, so it is at 7: lower keys give lower drums but the gaps are not a scale’s. A breath of noise is the palm.',
    bpm: 116,
    riff: line(
      'C5 . C5 G4',
      '. C5 . C5',
      'E4 . C5 .',
      'G4 E4 . .',
      'C5 . C5 G4',
      '. C5 . G4',
      'E4 . E4 G4',
      'C5 G4 E4 .'
    ),
    steps: [
      step('Skin', 'filter', 'RES at 9.8, with KYBD at 7 so each key is a drum of its own size.', {
        'vcf.res': 9.8,
        'vcf.kybd': 7,
        'vcf.freq': cutoff(230),
      }),
      step('Palm', 'mixer', 'A little square and a little noise, and no sawtooth.', {
        'mix.saw': 0,
        'mix.pulse': 4,
        'vco.pw': 0,
        'vco.pwm_mode': 'man',
        'mix.sub': 0,
        'mix.noise': 4,
      }),
      step(
        'Slap',
        'env',
        'A small push from ENV, and a fall of a seventh of a second.',
        {
          'vcf.env': 2,
          'env.attack': 0,
          'env.decay': decay(0.14),
          'env.sustain': 0,
          'env.release': decay(0.12),
        },
        'a tight skin with a tone under it.'
      ),
    ],
    context: { 'vcf.kybd': 'In this sound: how different the drums are from each other.' },
    tweaks: [
      turn('vcf.kybd', 'Lower KYBD to 0', 'One drum, whatever you play.'),
      turn('env.decay', 'Raise D and R to 6', 'Congas.'),
    ],
  },
  {
    id: 'sh101-kitchen-drawer',
    name: 'Kitchen Drawer',
    ref: 'GATE OUT to EXT CLK IN, so that each hit of a pattern is on a different object',
    artist: 'Glitch',
    tags: ['perc', 'random', 'glitch'],
    level: 2,
    blurb: 'Spoons, pans, a grater. You choose when, and not what.',
    how: 'One key, tapped in a rhythm. RANDOM into both the filter and the pitch makes each tap a different size and a different metal, and the cable makes sure it changes with the tap and not in the middle of one. The rhythm repeats every bar. The objects never do.',
    bpm: 118,
    riff: line(
      'C4 . . C4',
      '. C4 C4 .',
      'C4 . C4 .',
      '. C4 . C4',
      'C4 . . C4',
      '. C4 C4 .',
      'C4 C4 . C4',
      '. . C4 C4'
    ),
    steps: [
      step('Metal and noise', 'mixer', 'A thin pulse, and NOISE beside it.', {
        'mix.saw': 0,
        'mix.sub': 0,
        'mix.pulse': 8,
        'vco.pw': 7,
        'vco.pwm_mode': 'man',
        'mix.noise': 6,
      }),
      step('Clatter', 'env', 'A short fall.', {
        'env.attack': 0,
        'env.decay': decay(0.09),
        'env.sustain': 0,
        'env.release': decay(0.08),
      }),
      step('Let things ring', 'filter', 'RES at 8, in the upper middle.', {
        'vcf.freq': cutoff(1300),
        'vcf.res': 8,
        'vcf.env': 2,
        'vcf.kybd': 0,
      }),
      {
        title: 'Reach in without looking',
        module: 'patch',
        why: 'GATE OUT into EXT CLK IN, with RANDOM on the filter and the pitch, both well up.',
        set: { 'mod.waveform': 'random', 'vcf.mod': 7, 'vco.mod': 9 },
        cables: [['j.gate_out', 'j.ext_clk']],
        listen: 'a different object for every tap.',
      },
    ],
    context: { 'vcf.mod': 'In this sound: how much is in the drawer.' },
    tweaks: [
      turn('vcf.mod', 'Lower VCF MOD to 2', 'Only the spoons.'),
      turn('mix.noise', 'Lower NOISE to 0', 'Everything has been washed and dried.'),
    ],
  },
  {
    id: 'sh101-one-voice-kit',
    name: 'A Kit from One Patch',
    ref: 'Low keys for the kick and high keys for the hats, from noise and a filter that follows the keyboard',
    artist: 'Lo-fi house',
    tags: ['perc', 'kit', 'drum'],
    level: 3,
    blurb: 'A whole beat on one voice, with nothing changed but the key.',
    how: 'Put noise and a square into a filter with KYBD at 10, then play very far apart. On a low key the filter is nearly shut: the noise is gone, and only a thud gets out. On a high key it is wide open: the noise pours out and the square is a tick. In the middle you get both, and that is a snare. One voice cannot play two drums at once, so the hits have to take turns, which is what makes the beat interlock.',
    bpm: 120,
    riff: line(
      'C2 . C7 .',
      'C5 . C7 C2',
      '. C7 C2 .',
      'C5 . C7 C7',
      'C2 . C7 .',
      'C5 . C7 C2',
      '. C2 C7 .',
      'C5 . C5 C7'
    ),
    steps: [
      step('One pile of sound', 'mixer', 'NOISE high, the square, and the sub for the thud.', {
        'mix.saw': 0,
        'mix.pulse': 5,
        'vco.pw': 0,
        'vco.pwm_mode': 'man',
        'mix.sub': 8,
        'sub.wave': 'oct1_square',
        'mix.noise': 8,
      }),
      step(
        'Let the keyboard sort it out',
        'filter',
        'KYBD at 10, FREQ in the lower middle, and RES to give the thud a skin.',
        { 'vcf.kybd': 10, 'vcf.freq': cutoff(420), 'vcf.res': 6, 'vcf.env': 3 },
        'a thud low down, a crack in the middle and a tick at the top.'
      ),
      step('One stick', 'env', 'A fall of a tenth of a second for all of them.', {
        'env.attack': 0,
        'env.decay': decay(0.12),
        'env.sustain': 0,
        'env.release': decay(0.1),
      }),
    ],
    context: { 'vcf.kybd': 'In this sound: what makes one patch into three drums.' },
    tweaks: [
      turn('vcf.kybd', 'Lower KYBD to 3', 'Three drums turn into one drum hit three times.'),
      turn('env.decay', 'Lower D and R to 3', 'A tighter, drier kit.'),
    ],
  },
  {
    id: 'sh101-lever-cuica',
    name: 'Laughing Drum',
    ref: 'The cuíca, a Brazilian drum rubbed from the inside, whose pitch is bent with a finger',
    artist: 'Samba',
    tags: ['perc', 'bender', 'brazil'],
    level: 3,
    blurb: 'It laughs, it squeaks and it complains, all on the lever.',
    how: 'The player rubs a stick tied to the skin and presses the skin with the other hand, which bends the squeak. The rub is a narrow pulse with some noise in it. The press is the lever, and it goes to both pitch and filter, because a tighter skin is higher and brighter. Keep the notes short, and move the lever while they sound and not between them.',
    bpm: 100,
    riff: line(
      'E4 . E4 G4',
      '. E4 . E4',
      'G4:2 . E4 .',
      '. E4 G4 .',
      'E4 . E4 G4',
      '. E4 . G4',
      'A4:2 . G4 .',
      'E4 E4 . G4'
    ),
    steps: [
      step('The rub', 'mixer', 'A narrow pulse, with noise for the damp cloth.', {
        'mix.saw': 0,
        'mix.sub': 0,
        'mix.pulse': 10,
        'vco.pw': 6.5,
        'vco.pwm_mode': 'man',
        'mix.noise': 2.5,
      }),
      step('A hollow drum', 'filter', 'A strong peak that follows the keys.', {
        'vcf.freq': cutoff(760),
        'vcf.res': 7.5,
        'vcf.env': 2,
        'vcf.kybd': 7,
      }),
      step('Short strokes', 'env', 'A fall of a sixth of a second.', {
        'env.attack': 0,
        'env.decay': decay(0.18),
        'env.sustain': 1.5,
        'env.release': decay(0.06),
      }),
      step(
        'Press the skin',
        'mod',
        'The bender’s VCO slider at 5, half an octave, and its VCF slider at 3. Keep the pitch wheel moving.',
        { 'bend.vco': 5, 'bend.vcf': 3, 'bend.lfo_mod': 0 },
        'squeaks that laugh when you push and groan when you pull.'
      ),
    ],
    context: { 'bend.vco': 'In this sound: how far the skin can be pressed.' },
    tweaks: [
      turn('bend.vco', 'Rock the pitch wheel up and down once in each beat', 'A laugh.'),
      turn('bend.vcf', 'Set the VCF slider to 0', 'The pitch laughs but the drum does not.'),
    ],
  },
];
