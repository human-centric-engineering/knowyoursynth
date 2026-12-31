/**
 * The SH-101's leads (`f-library-blueprint` t-520): one voice, so all the interest is in how the notes are joined, what
 * the pulse does under them, and what the lever is doing. Three are played by the filter's own whistle. Every control a
 * lesson depends on is set in it. Their songs are in `songs.ts`, their effects in `effects.ts`.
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
  trill,
  triplets,
  turn,
} from '@/scripts/app/sounds/sh-101/kit';

export const LEADS: SoundSpec[] = [
  // ── Joined and not joined ──
  {
    id: 'sh101-first-solo',
    name: 'First Solo',
    ref: 'A plain square lead with PORTAMENTO on AUTO, for a player’s first tune on a mono synth',
    artist: 'Synth-pop',
    tags: ['lead', 'glide', 'lesson'],
    level: 1,
    blurb: 'A friendly square wave that slides when you join two notes and steps when you do not.',
    how: 'A square is hollow and easy to hear over anything. There is nothing else in the sound to learn, so you can listen to your own hands. Overlap two keys and the pitch slides up like a singer. Lift first and it steps. In this tune the slides lead into the long notes.',
    bpm: 108,
    riff: line(
      'A4:2 . C5:2 .',
      'D5^ E5:3 . .',
      '. . D5:2 .',
      'C5:2 . A4:2 .',
      'G4:2 . A4:2 .',
      'B4^ C5:3 . .',
      '. . A4:2 .',
      'G4^ A4:3 . .'
    ),
    steps: [
      step('One square wave', 'mixer', 'PULSE alone with PULSE WIDTH at 0.', {
        'mix.saw': 0,
        'mix.sub': 0,
        'mix.pulse': 8,
        'vco.pw': 0,
        'vco.pwm_mode': 'man',
      }),
      step('Take the edge off', 'filter', 'FREQ above the middle, following the keys half-way.', {
        'vcf.freq': cutoff(2400),
        'vcf.res': 1,
        'vcf.env': 0,
        'vcf.kybd': 5,
      }),
      step('Make it easy to play', 'env', 'A soft start, full sustain and a short tail.', {
        'env.attack': attack(0.008),
        'env.decay': 0,
        'env.sustain': 10,
        'env.release': decay(0.15),
      }),
      step(
        'Slide with your fingers',
        'glide',
        'The switch on AUTO, and a slide of a tenth of a second.',
        { 'porta.mode': 'auto', 'porta.time': glide(0.1) },
        'the D sliding up to the E, and the other notes stepping.'
      ),
    ],
    context: { 'porta.mode': 'In this sound: AUTO, so only the notes you join will slide.' },
    tweaks: [
      turn('porta.mode', 'Move the switch to ON', 'Every note slides, and the tune turns seasick.'),
      turn('vco.pw', 'Raise PULSE WIDTH to 7', 'A thin, nasal voice instead of a hollow one.'),
    ],
  },
  {
    id: 'sh101-grace-notes',
    name: 'Leaning Notes',
    ref: 'Grace notes slid into the main ones, after the ornaments of North Indian melody',
    artist: 'Raga',
    tags: ['lead', 'glide', 'world'],
    level: 2,
    blurb: 'Hardly a note begins where it ends up. Each one is approached from its neighbour.',
    how: 'The small notes are played for one sixteenth and held into the note that follows, so AUTO bends one into the other. The slide is quick, but not so quick that it is over before you hear it. With the trigger switch on GATE the joined pair shares one envelope, so it is one note that leans, and not two.',
    bpm: 80,
    riff: line(
      'D4:6 . . .',
      '. . C#4^ D4^',
      'D#4^ D4:5 . .',
      '. . F#4^ G4',
      'A4:4 . . .',
      'A#4^ A4^ G4^ F#4',
      'D#4:3 . . F#4^',
      'D#4^ D4:3 . .'
    ),
    steps: [
      step('A bright string', 'mixer', 'Sawtooth with a thin pulse, for a wiry edge.', {
        'mix.saw': 7,
        'mix.pulse': 5,
        'vco.pw': 7,
        'vco.pwm_mode': 'man',
        'mix.sub': 0,
      }),
      step('Sing through the nose', 'filter', 'FREQ above the middle and a good deal of RES.', {
        'vcf.freq': cutoff(1500),
        'vcf.res': 5,
        'vcf.env': 1.5,
        'vcf.kybd': 6,
      }),
      step(
        'One envelope for each phrase',
        'env',
        'The trigger on GATE, so a joined note does not start again.',
        {
          'env.trigger': 'gate',
          'env.attack': attack(0.02),
          'env.decay': decay(0.8),
          'env.sustain': 6.5,
          'env.release': decay(0.2),
        }
      ),
      step(
        'Lean',
        'glide',
        'AUTO at about seven hundredths of a second.',
        { 'porta.mode': 'auto', 'porta.time': glide(0.07) },
        'the pitch curling into each long note.'
      ),
    ],
    context: {
      'env.trigger': 'In this sound: on GATE, so ornaments are part of the note they lead to.',
    },
    tweaks: [
      turn(
        'porta.time',
        'Ride PORTAMENTO from 0.8 up to 2.5',
        'Quick flicks loosening into long curves.'
      ),
      turn(
        'env.trigger',
        'Move the switch to GATE + TRIG',
        'Every ornament is struck, and the line turns into a keyboard’s.'
      ),
    ],
  },
  {
    id: 'sh101-elastic-lead',
    name: 'Elastic Lead',
    ref: 'PORTAMENTO played as a part of its own: short slides in the verse, long ones in the chorus',
    artist: 'Electro house',
    tags: ['lead', 'glide', '2000s'],
    level: 2,
    blurb: 'Wide jumps joined end to end. The knob decides whether they snap or stretch.',
    how: 'The notes are far apart and almost all joined, so there is always a slide going on. With PORTAMENTO low they snap from note to note and only a chirp is left. Turn it up and they do not arrive at all: the pitch is still on its way when the next note calls it back. It is the same riff, and the knob rewrites it.',
    bpm: 126,
    riff: line(
      'E4^ B4^ E5 .',
      '. E4^ D5 .',
      'E4^ B4^ G5 .',
      '. E5^ D5 .',
      'E4^ B4^ E5 .',
      '. E4^ D5 .',
      'C4^ G4^ E5^ C5',
      'D4^ A4^ F#5 .'
    ),
    steps: [
      step('A thick, simple wave', 'mixer', 'Saw and square, with the sub an octave down.', {
        'mix.saw': 8,
        'mix.pulse': 5,
        'vco.pw': 2,
        'vco.pwm_mode': 'man',
        'mix.sub': 5,
        'sub.wave': 'oct1_square',
      }),
      step('Bite', 'filter', 'FREQ in the middle, RES past the middle and a push from ENV.', {
        'vcf.freq': cutoff(1100),
        'vcf.res': 5.5,
        'vcf.env': 3,
        'vcf.kybd': 5,
      }),
      step('Keep it sounding', 'env', 'High sustain: a slide needs something to slide.', {
        'env.attack': 0,
        'env.decay': decay(0.3),
        'env.sustain': 7,
        'env.release': decay(0.12),
      }),
      step(
        'Stretch it',
        'glide',
        'AUTO, with the time in the range where it can go either way.',
        { 'porta.mode': 'auto', 'porta.time': 1.5 },
        'chirps between the notes, and clean starts after each gap.'
      ),
    ],
    context: { 'porta.time': 'In this sound: the knob you play. The song rides it.' },
    tweaks: [
      turn('porta.time', 'Ride PORTAMENTO from 0.5 up to 3.5', 'Snap, chirp, stretch, moan.'),
      turn('vcf.res', 'Raise RES to 8', 'The slides pick up a whistle of their own.'),
    ],
  },
  {
    id: 'sh101-acid-scream',
    name: 'Scream an Octave Up',
    ref: 'The high, resonant acid leads of 1990s hard trance',
    artist: 'Hard trance',
    tags: ['lead', 'acid', '90s'],
    level: 2,
    blurb: 'An acid line moved up until it stops being a bass and starts to scream.',
    how: 'RANGE at 4′ puts the sawtooth an octave up, and RES near the top makes the filter’s peak louder than the note. Joined notes slide. The filter is the singer here, and the sawtooth is only the breath behind it. Ride FREQ slowly and it climbs from a mutter to a shriek.',
    bpm: 140,
    riff: line(
      'D4 D4^ F4 D4',
      'A4 . D4^ C5',
      '. A4 D4^ F4',
      'G4^ F4 D4 .',
      'D4 D4^ F4 D4',
      'D5 . C5^ A4',
      '. F4^ G4 A4',
      'G4^ F4 E4^ C4'
    ),
    steps: [
      step('Up an octave', 'osc', 'The sawtooth alone, with RANGE at 4′.', {
        'mix.saw': 9,
        'mix.pulse': 0,
        'mix.sub': 0,
        'vco.range': '4',
      }),
      step(
        'Let the filter scream',
        'filter',
        'RES at 8.7, just short of whistling by itself, and a long throw from ENV.',
        { 'vcf.freq': cutoff(520), 'vcf.res': 8.7, 'vcf.env': 4, 'vcf.kybd': 4 },
        'a piercing “yow” on each note.'
      ),
      step('Quick and wet', 'env', 'A short decay and no sustain.', {
        'env.attack': 0,
        'env.decay': decay(0.22),
        'env.sustain': 0,
        'env.release': decay(0.12),
      }),
      step('Slide the joined ones', 'glide', 'AUTO, fast.', {
        'porta.mode': 'auto',
        'porta.time': glide(0.05),
      }),
    ],
    context: { 'vcf.freq': 'In this sound: how high it screams. The song rides it.' },
    tweaks: [
      turn('vcf.freq', 'Ride FREQ from 4.5 up to 7', 'The scream climbing out of the mix.'),
      turn('vcf.res', 'Raise RES to 9.6', 'It whistles over the top of its own notes.'),
    ],
  },
  // ── The pulse, moving ──
  {
    id: 'sh101-shimmer-solo',
    name: 'Shimmering Solo',
    ref: 'Pulse-width modulation on a single oscillator, in the leads of 1980s synth-pop',
    artist: 'Synth-pop',
    tags: ['lead', 'pwm', '80s'],
    level: 1,
    blurb: 'One oscillator that sounds like two players standing side by side.',
    how: 'The LFO widens and narrows the pulse a few times a second. As it moves, different harmonics fade in and out, and that is what the ear hears when two instruments play together slightly apart. No chorus and no second oscillator: only the PULSE WIDTH switch on LFO.',
    bpm: 114,
    riff: line(
      'F#4:3 . . A4',
      '. . B4:2 .',
      'C#5:4 . . .',
      '. . B4:2 .',
      'A4:3 . . F#4',
      '. . E4:2 .',
      'F#4:4 . . .',
      'E4:2 . C#4:2 .'
    ),
    steps: [
      step(
        'The pulse, alone',
        'mixer',
        'Only the pulse can shimmer, so nothing else is in the way.',
        {
          'mix.saw': 0,
          'mix.sub': 0,
          'mix.pulse': 9,
        }
      ),
      step(
        'Set it moving',
        'osc',
        'The PULSE WIDTH switch on LFO, with a wide sweep about three times a second.',
        { 'vco.pwm_mode': 'lfo', 'vco.pw': 7.5, 'lfo.rate': lfo(3) },
        'a watery movement inside each note.'
      ),
      step('Leave the top on', 'filter', 'FREQ high, as the shimmer is in the upper harmonics.', {
        'vcf.freq': cutoff(4200),
        'vcf.res': 0.5,
        'vcf.env': 0,
        'vcf.kybd': 4,
      }),
      step('Round the ends', 'env', 'A gentle attack and a tail of a third of a second.', {
        'env.attack': attack(0.02),
        'env.decay': 0,
        'env.sustain': 10,
        'env.release': decay(0.35),
      }),
    ],
    context: { 'vco.pw': 'In this sound: how far the pulse is swept, and so how thick it is.' },
    tweaks: [
      turn('vco.pwm_mode', 'Move the switch to MAN', 'The second player leaves the room.'),
      turn('lfo.rate', 'Raise LFO/CLK RATE to 7.5', 'The shimmer turns into a nervous warble.'),
    ],
  },
  {
    id: 'sh101-stadium-one',
    name: 'Stadium for One',
    ref: 'Big, slow synth-brass leads, from one swept pulse, a sawtooth and a sub',
    artist: 'Arena rock',
    tags: ['lead', 'brass', '80s'],
    level: 1,
    blurb: 'It sounds like a wall of brass. It is one oscillator with everything on.',
    how: 'SAW, PULSE and SUB OSC all come from the same oscillator and can all be up at once. The LFO moves the pulse slowly against the still sawtooth, and the two seem to drift apart and together like a section of players. A slight attack on the filter is the breath.',
    bpm: 96,
    riff: line(
      'G4:3 . . G4',
      'A4:2 . B4:2 .',
      'D5:6 . . .',
      '. . B4:2 .',
      'C5:3 . . B4',
      'A4:2 . G4:2 .',
      'A4:6 . . .',
      '. . D4:2 .'
    ),
    steps: [
      step('All three at once', 'mixer', 'SAW, PULSE and SUB OSC together.', {
        'mix.saw': 7,
        'mix.pulse': 7,
        'mix.sub': 5,
        'sub.wave': 'oct1_square',
      }),
      step(
        'Drift',
        'osc',
        'The pulse swept slowly by the LFO, a little over once every two seconds.',
        {
          'vco.pwm_mode': 'lfo',
          'vco.pw': 6,
          'lfo.rate': lfo(0.6),
        }
      ),
      step(
        'Breathe into it',
        'env',
        'An attack of a few hundredths of a second and a settling sustain.',
        {
          'env.attack': attack(0.045),
          'env.decay': decay(0.7),
          'env.sustain': 6,
          'env.release': decay(0.3),
        }
      ),
      step(
        'Open with the breath',
        'filter',
        'FREQ low enough for the envelope to lift it.',
        { 'vcf.freq': cutoff(620), 'vcf.res': 1, 'vcf.env': 4, 'vcf.kybd': 5 },
        'each note swelling open, then resting.'
      ),
    ],
    context: { 'env.attack': 'In this sound: the breath before the note.' },
    tweaks: [
      turn('vcf.env', 'Raise ENV to 6', 'The players lift their bells.'),
      turn('mix.sub', 'Lower SUB OSC to 0', 'The back row goes home.'),
    ],
  },
  {
    id: 'sh101-warehouse-hoover',
    name: 'Warehouse Hoover',
    ref: 'The droning, sliding leads of early 1990s hardcore, on one oscillator and its sub',
    artist: 'Hardcore',
    tags: ['lead', 'pwm', 'rave'],
    level: 2,
    blurb: 'A swarm in a bottle, dragged up and down the keyboard.',
    how: 'The full sound has a pulse-swept oscillator, a sub under it and a chorus over it. The first two are here: the LFO sweeps the pulse quickly and deeply, and the square two octaves down makes it groan. PORTAMENTO on ON drags the whole swarm from note to note. The rack’s chorus is the last part.',
    bpm: 145,
    riff: line(
      'E4:3 . . .',
      '. . E4 .',
      'G4:3 . . .',
      'F#4:2 . E4:2 .',
      'D4:3 . . .',
      '. . D4 .',
      'B3:4 . . .',
      'D4:2 . D#4:2 .'
    ),
    steps: [
      step(
        'Stir the swarm',
        'osc',
        'The pulse on the LFO, deep and quick.',
        {
          'mix.saw': 5,
          'mix.pulse': 9,
          'vco.pwm_mode': 'lfo',
          'vco.pw': 8.5,
          'lfo.rate': lfo(4.6),
        },
        'a thick, buzzing churn.'
      ),
      step('Groan underneath', 'mixer', 'The square two octaves down.', {
        'mix.sub': 8,
        'sub.wave': 'oct2_square',
      }),
      step('Drag it', 'glide', 'PORTAMENTO on ON, so it is always arriving from somewhere.', {
        'porta.mode': 'on',
        'porta.time': glide(0.1),
      }),
      step('Leave it loud', 'filter', 'FREQ high with a little RES.', {
        'vcf.freq': cutoff(3800),
        'vcf.res': 2,
        'vcf.env': 0,
        'vcf.kybd': 3,
      }),
      step('Hold it down', 'env', 'Full sustain and a short tail.', {
        'env.attack': 0,
        'env.decay': 0,
        'env.sustain': 10,
        'env.release': decay(0.15),
      }),
    ],
    context: { 'vco.pw': 'In this sound: how thick the swarm is.' },
    tweaks: [
      turn('lfo.rate', 'Ride LFO/CLK RATE from 5 up to 7.5', 'The swarm gets angry.'),
      turn('porta.time', 'Raise PORTAMENTO to 3', 'It swoops like a siren.'),
    ],
  },
  {
    id: 'sh101-oboe-squeeze',
    name: 'Squeezed Reed',
    ref: 'Double-reed instruments, with the envelope narrowing the pulse as the player blows',
    artist: 'Pastoral',
    tags: ['lead', 'pwm', 'wind'],
    level: 2,
    blurb: 'It starts round and tightens into a reed as the breath builds.',
    how: 'An oboe’s reed is a narrow slit, and the harder it is blown the tighter it closes. Put the PULSE WIDTH switch on ENV with a slow attack and the wave does the same: a square at first, then a thinner and thinner pulse as the envelope rises. The loudness and the reed grow together, because one envelope drives both.',
    bpm: 72,
    riff: line(
      'D5:4 . . .',
      'C5:2 . A4:2 .',
      'B4:3 . . C5',
      'A4:4 . . .',
      'G4:3 . . A4',
      'F4:2 . D4:2 .',
      'E4:3 . . G4',
      'A4:4 . . .'
    ),
    steps: [
      step('Let the breath close the reed', 'osc', 'The switch on ENV with PULSE WIDTH well up.', {
        'mix.saw': 0,
        'mix.sub': 0,
        'mix.pulse': 9,
        'vco.pwm_mode': 'env',
        'vco.pw': 8.5,
      }),
      step(
        'Blow slowly',
        'env',
        'An attack of over a tenth of a second, held at three quarters.',
        {
          'env.attack': attack(0.13),
          'env.decay': decay(0.6),
          'env.sustain': 7.5,
          'env.release': decay(0.18),
        },
        'the tone pinching as each note swells.'
      ),
      step('The wooden body', 'filter', 'FREQ in the upper middle with a small peak.', {
        'vcf.freq': cutoff(2200),
        'vcf.res': 3,
        'vcf.env': 0,
        'vcf.kybd': 5,
      }),
      step(
        'A player’s vibrato',
        'mod',
        'LFO MOD and the bender’s VCO slider, waiting for the mod wheel.',
        {
          'lfo.rate': lfo(5.2),
          'bend.vco': 1.7,
          'bend.lfo_mod': 4,
          'bend.vcf': 0,
        }
      ),
    ],
    context: { 'vco.pw': 'In this sound: how narrow the reed gets at full breath.' },
    tweaks: [
      turn('vco.pw', 'Lower PULSE WIDTH to 4', 'A clarinet: rounder, with the reed left open.'),
      turn('bend.lfo_mod', 'Bring the mod wheel in on the long notes', 'The player warming to it.'),
    ],
  },
  {
    id: 'sh101-one-squeeze-a-phrase',
    name: 'One Squeeze a Phrase',
    ref: 'The trigger on GATE and the pulse on ENV: a phrase that thins and fattens as a whole',
    artist: 'Jazz fusion',
    tags: ['lead', 'pwm', 'glide'],
    level: 3,
    blurb:
      'Joined notes are carried on one long change of tone, like a phrase played in a single bow.',
    how: 'Two switches make this. The envelope’s trigger on GATE means that joined notes do not start it again. The pulse on ENV means that whatever the envelope is doing can be heard as tone. So a run begins pinched and slowly opens out over all its notes, and lifting your finger pinches it again. You shape the tone of the line by where you breathe, without touching a slider.',
    bpm: 104,
    riff: line(
      'E4^ F#4^ G4^ B4^',
      'D5^ C#5^ B4 .',
      '. . A4^ B4^',
      'G4^ E4 . .',
      'D4^ E4^ G4^ A4^',
      'C5^ B4^ A4^ G4',
      '. . F#4^ G4^',
      'E4 . D4^ D#4'
    ),
    steps: [
      step('A pulse with room to move', 'osc', 'The switch on ENV with PULSE WIDTH at 9.', {
        'mix.saw': 0,
        'mix.pulse': 9,
        'mix.sub': 3,
        'sub.wave': 'oct1_square',
        'vco.pwm_mode': 'env',
        'vco.pw': 9,
      }),
      step(
        'One envelope for each run',
        'env',
        'The trigger on GATE and a decay of more than a second.',
        {
          'env.trigger': 'gate',
          'env.attack': 0,
          'env.decay': decay(1.3),
          'env.sustain': 3,
          'env.release': decay(0.12),
        },
        'a run starting thin and ending round.'
      ),
      step(
        'Keep the loudness out of it',
        'amp',
        'VCA on GATE, or the long decay would fade the run away.',
        {
          'vca.mode': 'gate',
        }
      ),
      step('Open, and still', 'filter', 'FREQ high with no push from ENV.', {
        'vcf.freq': cutoff(3000),
        'vcf.res': 1.5,
        'vcf.env': 0,
        'vcf.kybd': 5,
      }),
      step('Join them smoothly', 'glide', 'AUTO, quick enough for a fast run.', {
        'porta.mode': 'auto',
        'porta.time': glide(0.03),
      }),
    ],
    context: {
      'env.trigger': 'In this sound: GATE, so where you breathe is where the tone starts again.',
    },
    tweaks: [
      turn(
        'env.decay',
        'Ride D from 6.5 to 9',
        'The run opens at once, or not until its last note.'
      ),
      turn(
        'env.trigger',
        'Move the switch to GATE + TRIG',
        'Every note pinches, and the long line is gone.'
      ),
    ],
  },
  {
    id: 'sh101-cartridge-hero',
    name: 'Cartridge Hero',
    ref: 'The pulse-wave tunes of 1980s game consoles, which had only a few pulse widths to choose from',
    artist: 'Chiptune',
    tags: ['lead', 'pulse', '80s'],
    level: 1,
    blurb: 'A bright little pulse, running and jumping.',
    how: 'The sound chips in early consoles had a pulse wave with a handful of fixed widths, and no filter to speak of. A composer would change the width between sections to make one channel seem like several. So here the filter is wide open, the envelope is a plain switch, and PULSE WIDTH moves from section to section.',
    bpm: 150,
    riff: line(
      'G4 . B4 .',
      'D5 . G5 .',
      'F#5 D5 . B4',
      '. D5 . .',
      'E5 . C5 .',
      'G4 . E5 .',
      'D5 B4 . G4',
      '. A4:2 . .'
    ),
    steps: [
      step(
        'A quarter-width pulse',
        'osc',
        'PULSE alone, with PULSE WIDTH just past the middle: high for a quarter of the time.',
        {
          'mix.saw': 0,
          'mix.sub': 0,
          'mix.pulse': 8,
          'vco.pw': 5.4,
          'vco.pwm_mode': 'man',
        },
        'a bright, slightly nasal buzz.'
      ),
      step(
        'No filter',
        'filter',
        'FREQ fully up and everything else at 0, as the old chips had none.',
        {
          'vcf.freq': 10,
          'vcf.res': 0,
          'vcf.env': 0,
          'vcf.kybd': 0,
        }
      ),
      step('On and off', 'amp', 'VCA on GATE.', { 'vca.mode': 'gate' }),
    ],
    context: { 'vco.pw': 'In this sound: which character is on the screen. The song changes it.' },
    tweaks: [
      turn(
        'vco.pw',
        'Set PULSE WIDTH to 0, then to 8',
        'The brave hero, then the small annoying one.'
      ),
      turn('vco.range', 'Turn RANGE to 4′', 'The same tune, from a smaller machine.'),
    ],
  },
  {
    id: 'sh101-bright-up-high',
    name: 'Brighter as It Climbs',
    ref: 'KYBD, the slider that ties the filter to the keyboard, on a lead that covers two octaves',
    artist: 'Italo disco',
    tags: ['lead', 'lesson', '80s'],
    level: 1,
    blurb: 'A tune that opens up as it climbs, with nobody touching the filter.',
    how: 'At 0 the filter stays where it is while the notes move, so high notes lose their harmonics and sound shut in. At 10 the filter climbs as fast as the keys do. This tune goes up two octaves on purpose. Play it with KYBD at 8, then at 0, and listen to its top note.',
    bpm: 120,
    riff: line(
      'A3 . C4 .',
      'E4 . A4 .',
      'C5:2 . B4 .',
      'A4:2 . E4 .',
      'F3 . A3 .',
      'C4 . F4 .',
      'A4:2 . G4 .',
      'E4 . D#4 .'
    ),
    steps: [
      step('A sawtooth has the most to lose', 'mixer', 'SAW alone, with every harmonic in it.', {
        'mix.saw': 8,
        'mix.pulse': 0,
        'mix.sub': 0,
      }),
      step(
        'Tie the filter to the keys',
        'filter',
        'FREQ low enough to matter, and KYBD at 8.',
        { 'vcf.freq': cutoff(900), 'vcf.res': 3, 'vcf.env': 2.5, 'vcf.kybd': 8 },
        'the top notes ringing out as clearly as the low ones.'
      ),
      step('A plucked shape', 'env', 'A medium decay to a middling sustain.', {
        'env.attack': 0,
        'env.decay': decay(0.35),
        'env.sustain': 4,
        'env.release': decay(0.25),
      }),
    ],
    context: { 'vcf.kybd': 'In this sound: what keeps the high notes awake.' },
    tweaks: [
      turn('vcf.kybd', 'Lower KYBD to 0', 'The tune climbs into a cupboard.'),
      turn('kbd.transpose', 'Move TRANSPOSE to H', 'An octave up, and the filter goes with it.'),
    ],
  },
  // ── The filter’s whistle ──
  {
    id: 'sh101-desert-whistle',
    name: 'Whistle Across the Desert',
    ref: 'The lonely whistled tunes of 1960s Italian westerns, from a filter with no oscillator',
    artist: 'Spaghetti western',
    tags: ['lead', 'resonance', 'film'],
    level: 2,
    blurb: 'Someone is whistling a long way off. It is only the filter.',
    how: 'RES at 10 makes the filter sound by itself, and KYBD at 10 puts it under the keys. A little noise beside it is the breath between the teeth. Whistlers slide between notes and shake the long ones, so AUTO does the first and the mod wheel does the second: it sends the LFO to the filter, since that is where the pitch comes from here.',
    bpm: 84,
    riff: line(
      'A4:2 . D5^ .',
      'E5:6 . . .',
      '. . D5^ C5^',
      'D5:4 . . .',
      'A4:2 . C5^ .',
      'D5:3 . . E5^',
      'F5^ E5^ D5^ C5^',
      'A4:4 . . .'
    ),
    steps: [
      step('No oscillator', 'mixer', 'Only NOISE, and very little: the breath.', {
        'mix.saw': 0,
        'mix.pulse': 0,
        'mix.sub': 0,
        'mix.noise': 2,
      }),
      step(
        'Whistle',
        'filter',
        'RES and KYBD at 10. FREQ at 4.3 is concert pitch.',
        { 'vcf.res': 10, 'vcf.kybd': 10, 'vcf.freq': 4.3, 'vcf.env': 0 },
        'a clear, airy tone in tune with the keys.'
      ),
      step('Soft lips', 'env', 'A gentle start and a longer end.', {
        'env.trigger': 'gate',
        'env.attack': attack(0.05),
        'env.decay': 0,
        'env.sustain': 10,
        'env.release': decay(0.3),
      }),
      step('Slide between joined notes', 'glide', 'AUTO at a tenth of a second.', {
        'porta.mode': 'auto',
        'porta.time': glide(0.1),
      }),
      step(
        'Shake the long notes',
        'mod',
        'The bender’s VCF slider and LFO MOD, both low. Push the mod wheel to bring the vibrato in.',
        { 'lfo.rate': lfo(5.4), 'bend.vcf': 1, 'bend.lfo_mod': 1.3, 'bend.vco': 0 }
      ),
    ],
    context: { 'mix.noise': 'In this sound: the air between the teeth.' },
    tweaks: [
      turn(
        'bend.lfo_mod',
        'Push the mod wheel up on each long note',
        'The whistler’s cheeks trembling.'
      ),
      turn('mix.noise', 'Raise NOISE to 6', 'A colder wind and drier lips.'),
    ],
  },
  {
    id: 'sh101-hands-in-the-air',
    name: 'Hands in the Air',
    ref: 'The theremin, played with neither key nor string, from a filter whistle that never stops sliding',
    artist: 'Early electronic music',
    tags: ['lead', 'glide', 'resonance'],
    level: 3,
    blurb: 'One unbroken tone that swoops from note to note and shivers when it stops.',
    how: 'A theremin has no notes, only a pitch that follows the hand, so everything between two notes is heard. Join every key here and AUTO never lets go. The slide is long, and the trigger on GATE means that a phrase swells once and dies once however many notes are in it. The tone comes from the filter whistling, which is close to the sine a theremin makes.',
    bpm: 66,
    riff: line(
      'E4:4^ . . .',
      'B4:4^ . . .',
      'A4:2^ . G4:2^ .',
      'F#4:4 . . .',
      'E4:2^ . G4:2^ .',
      'C5:4^ . . .',
      'B4:2^ . A#4:2^ .',
      'B4:4 . . .'
    ),
    steps: [
      step('A sine from the filter', 'filter', 'RES and KYBD at 10, FREQ at 4.3.', {
        'vcf.res': 10,
        'vcf.kybd': 10,
        'vcf.freq': 4.3,
        'vcf.env': 0,
      }),
      step(
        'Almost nothing in the mixer',
        'mixer',
        'A trace of the sub-oscillator to set the whistle going.',
        {
          'mix.saw': 0,
          'mix.pulse': 0,
          'mix.sub': 1,
          'sub.wave': 'oct1_square',
        }
      ),
      step(
        'Never quite arrive',
        'glide',
        'AUTO with nearly half a second of slide.',
        { 'porta.mode': 'auto', 'porta.time': glide(0.45) },
        'the pitch drawing a line from note to note.'
      ),
      step('Swell once a phrase', 'env', 'The trigger on GATE, a slow attack and a slow release.', {
        'env.trigger': 'gate',
        'env.attack': attack(0.25),
        'env.decay': 0,
        'env.sustain': 10,
        'env.release': decay(0.5),
      }),
      step('A nervous hand', 'mod', 'Vibrato on the mod wheel, through the filter.', {
        'lfo.rate': lfo(6),
        'bend.vcf': 1,
        'bend.lfo_mod': 1.8,
        'bend.vco': 0,
      }),
    ],
    context: { 'porta.time': 'In this sound: the distance the hand has to travel.' },
    tweaks: [
      turn(
        'bend.lfo_mod',
        'Push the mod wheel up as each slide comes to rest',
        'The shiver at the end of the swoop.'
      ),
      turn('porta.time', 'Lower PORTAMENTO to 1', 'The hand becomes a keyboard player’s.'),
    ],
  },
  {
    id: 'sh101-bottle-pipe',
    name: 'Blown Bottle',
    ref: 'Noise through a filter tuned by the keys: a breath with a note in it',
    artist: 'Andean folk',
    tags: ['lead', 'noise', 'wind'],
    level: 2,
    blurb: 'More air than note, like blowing across the neck of a bottle.',
    how: 'A pan pipe is a tube and a rush of air, and the tube only lets one pitch through. Here NOISE is the air and the filter is the tube. RES at 9 is just short of whistling, so the filter picks its own pitch out of the hiss but does not sing alone. ENV gives the front of each note a puff that is sharper than the rest.',
    bpm: 92,
    riff: line(
      'E5:3 . . G5',
      'E5 D5 E5:2 .',
      'B4:4 . . .',
      '. . D5:2 .',
      'E5:3 . . G5',
      'A5 G5 E5:2 .',
      'D5 E5 D5 B4',
      'A4:4 . . .'
    ),
    steps: [
      step('Only air', 'mixer', 'NOISE full up and no oscillator at all.', {
        'mix.saw': 0,
        'mix.pulse': 0,
        'mix.sub': 0,
        'mix.noise': 10,
      }),
      step(
        'Cut the tube to length',
        'filter',
        'KYBD at 10 so each key is a tube of its own, and RES just below the whistle.',
        { 'vcf.res': 9, 'vcf.kybd': 10, 'vcf.freq': 4.3, 'vcf.env': 0.4 },
        'a windy note, clearly on pitch.'
      ),
      step('Puff', 'env', 'A soft attack, a quick fall and a held breath.', {
        'env.attack': attack(0.03),
        'env.decay': decay(0.12),
        'env.sustain': 6,
        'env.release': decay(0.15),
      }),
    ],
    context: { 'vcf.res': 'In this sound: how much tube and how much air.' },
    tweaks: [
      turn('vcf.res', 'Ride RES from 7.5 up to 9.8', 'From a gust in a doorway to a clear flute.'),
      turn('vcf.env', 'Raise ENV to 1.5', 'The puff chirps, as a hard blow does.'),
    ],
  },
  // ── The bender ──
  {
    id: 'sh101-late-vibrato',
    name: 'Vibrato When You Mean It',
    ref: 'Vibrato from pushing the bender lever, and never from a slider left up',
    artist: 'Smooth jazz',
    tags: ['lead', 'bender', 'expressive'],
    level: 1,
    blurb: 'The long notes start straight and only then begin to sing.',
    how: 'A singer does not wobble from the first instant. If you raise VCO MOD, every note shakes from start to end. Put the vibrato on the lever instead, and it is there only when you push. LFO MOD sets how much there is, and the bender’s VCO slider lets it through to the pitch. The mod wheel is the push.',
    bpm: 88,
    riff: line(
      'D5:6 . . .',
      '. . C5 A4',
      'A#4:6 . . .',
      '. . A4 G4',
      'A4:4 . . .',
      'F4:2 . G4:2 .',
      'A4:6 . . .',
      '. . F4 A4'
    ),
    steps: [
      step('A warm voice', 'mixer', 'Sawtooth with a soft pulse.', {
        'mix.saw': 6,
        'mix.pulse': 5,
        'vco.pw': 2,
        'vco.pwm_mode': 'man',
        'mix.sub': 0,
      }),
      step('Smooth it', 'filter', 'FREQ just above the middle, following the keys.', {
        'vcf.freq': cutoff(1600),
        'vcf.res': 2,
        'vcf.env': 1,
        'vcf.kybd': 6,
      }),
      step('Start softly, end softly', 'env', 'A short attack and a medium release.', {
        'env.attack': attack(0.03),
        'env.decay': decay(0.5),
        'env.sustain': 8,
        'env.release': decay(0.3),
      }),
      step(
        'Put the vibrato on the lever',
        'mod',
        'VCO MOD stays at 0. LFO MOD at 4.2 and the bender’s VCO slider at 1.7: a third of a semitone when the mod wheel is all the way up.',
        { 'vco.mod': 0, 'lfo.rate': lfo(5.5), 'bend.lfo_mod': 4.2, 'bend.vco': 1.7, 'bend.vcf': 0 },
        'nothing, until you push.'
      ),
    ],
    context: { 'bend.lfo_mod': 'In this sound: how deep the vibrato can go.' },
    tweaks: [
      turn(
        'bend.lfo_mod',
        'Bring the mod wheel up half-way through each long note',
        'The note relaxing into song.'
      ),
      turn(
        'vco.mod',
        'Raise VCO MOD to 1.5 and leave the wheel down',
        'Vibrato on everything, whether you mean it or not.'
      ),
    ],
  },
  {
    id: 'sh101-plunger-trumpet',
    name: 'Plunger Trumpet',
    ref: 'The “wah-wah” of a trumpet with a rubber plunger over its bell',
    artist: 'Early jazz',
    tags: ['lead', 'bender', 'brass'],
    level: 2,
    blurb: 'The hand opens and closes over the bell, and the trumpet talks.',
    how: 'The plunger does not change the note, only how much of it gets out. That is a filter moved by hand, so the bender’s VCF slider goes up and its VCO slider stays down. The filter rests nearly closed, with the hand over the bell. Push the lever and the hand comes away: “wah”.',
    bpm: 100,
    riff: line(
      'A#4:3 . . .',
      'A#4:3 . . .',
      'C#5 C5 A#4 G4',
      'F4:3 . . .',
      'A#4:3 . . .',
      'D5:3 . . .',
      'F5:2 . D#5 C5',
      'A#4:3 . . .'
    ),
    steps: [
      step(
        'Brass is a sawtooth',
        'mixer',
        'SAW with a thread of narrow pulse for the mute’s buzz.',
        {
          'mix.saw': 8,
          'mix.pulse': 4,
          'vco.pw': 7.5,
          'vco.pwm_mode': 'man',
          'mix.sub': 0,
        }
      ),
      step('Cover the bell', 'filter', 'FREQ low with RES for the nasal ring of a closed mute.', {
        'vcf.freq': cutoff(560),
        'vcf.res': 5,
        'vcf.env': 1.5,
        'vcf.kybd': 5,
      }),
      step('Lips', 'env', 'A slight attack and a steady hold.', {
        'env.attack': attack(0.025),
        'env.decay': decay(0.25),
        'env.sustain': 7.5,
        'env.release': decay(0.1),
      }),
      step(
        'Give the lever the plunger',
        'mod',
        'The bender’s VCF slider at 7 and its VCO slider at 0. Push the pitch wheel up on each long note.',
        { 'bend.vcf': 7, 'bend.vco': 0, 'bend.lfo_mod': 0 },
        '“oo-wah”, with the pitch standing still.'
      ),
    ],
    context: { 'bend.vcf': 'In this sound: how far the hand comes off the bell.' },
    tweaks: [
      turn('bend.vcf', 'Push the pitch wheel up and back twice on one note', '“Wah-wah.”'),
      turn('vcf.res', 'Raise RES to 7.5', 'A smaller plunger on a cheaper trumpet.'),
    ],
  },
  {
    id: 'sh101-bent-blue',
    name: 'Bent Blue Note',
    ref: 'String bends of the blues, with the lever raising pitch and brightness together',
    artist: 'Blues',
    tags: ['lead', 'bender', 'blues'],
    level: 2,
    blurb: 'Pushed up a tone, held there until it hurts, and let back down.',
    how: 'When a guitarist bends a string it gets tighter, so the note rises and brightens at once. Both bender sliders do that together: a whole tone on the VCO and a little on the VCF. Fretted notes step and bent notes lean. The song bends into the long notes and holds them.',
    bpm: 76,
    riff: line(
      'E4 G4 A4:2 .',
      'G4:6 . . .',
      '. . E4 D4',
      'E4:4 . . .',
      'E4 G4 A4:2 .',
      'D5:6 . . .',
      'B4 A4 G4 E4',
      'A4:4 . . .'
    ),
    steps: [
      step('A hot string', 'mixer', 'Sawtooth and pulse, both well up.', {
        'mix.saw': 8,
        'mix.pulse': 6,
        'vco.pw': 4,
        'vco.pwm_mode': 'man',
        'mix.sub': 0,
      }),
      step('A valve amplifier’s ceiling', 'filter', 'FREQ in the middle, with some RES to sing.', {
        'vcf.freq': cutoff(1300),
        'vcf.res': 4.5,
        'vcf.env': 2.5,
        'vcf.kybd': 5,
      }),
      step('Pick and hold', 'env', 'A long decay to a high sustain.', {
        'env.attack': 0,
        'env.decay': decay(0.9),
        'env.sustain': 6.5,
        'env.release': decay(0.25),
      }),
      step(
        'Bend the string',
        'mod',
        'VCO at 1.67 is two semitones, a whole tone. VCF at 3 brightens the note as it rises.',
        { 'bend.vco': 1.67, 'bend.vcf': 3, 'bend.lfo_mod': 0 },
        'the note straining upwards when you push the pitch wheel.'
      ),
    ],
    context: {
      'bend.vco': 'In this sound: a whole tone at full push, as far as most string bends go.',
    },
    tweaks: [
      turn(
        'bend.vco',
        'Push the pitch wheel up slowly on a long note and hold it',
        'The string complaining.'
      ),
      turn(
        'bend.vcf',
        'Set the VCF slider to 0 and bend again',
        'The pitch bends but the string does not tighten.'
      ),
    ],
  },
  {
    id: 'sh101-talking-lever',
    name: 'It Speaks, on One Note',
    ref: 'Vowels from a resonant filter under the bender, with the pitch left alone',
    artist: 'Funk',
    tags: ['lead', 'bender', 'vocal'],
    level: 3,
    blurb: 'The melody barely moves. The lever does the talking.',
    how: 'Vowels are peaks: move a resonant peak up and down and the ear hears “oo”, “oh”, “ah”, “ee”. With RES at 8 this filter has one strong peak, and with the bender’s VCF slider up the lever can put it anywhere in three octaves, above or below where FREQ rests. The tune stays on a few notes, so that you follow the mouth and not the melody. Play the rhythm with your left hand and not your right.',
    bpm: 98,
    riff: line(
      'D4:6 . . .',
      '. . D4:2 .',
      'D4:4 . . .',
      'F4:2 . D4:2 .',
      'C4:6 . . .',
      '. . C4:2 .',
      'D4:4 . . .',
      'G4:2 . F4:2 .'
    ),
    steps: [
      step(
        'A voice box',
        'mixer',
        'A narrow pulse is close to what vocal cords make. SAW fills it out.',
        {
          'mix.pulse': 8,
          'vco.pw': 6.5,
          'vco.pwm_mode': 'man',
          'mix.saw': 5,
          'mix.sub': 0,
        }
      ),
      step(
        'One strong peak',
        'filter',
        'RES at 8. FREQ rests at “oh”, and KYBD is down so vowels do not move with the notes.',
        {
          'vcf.freq': cutoff(720),
          'vcf.res': 8,
          'vcf.env': 0,
          'vcf.kybd': 0,
        }
      ),
      step('Steady breath', 'env', 'Full sustain with soft ends.', {
        'env.attack': attack(0.015),
        'env.decay': 0,
        'env.sustain': 10,
        'env.release': decay(0.1),
      }),
      step(
        'Move the mouth',
        'mod',
        'The bender’s VCF slider at 6 and its VCO slider at 0. Below the middle is “oo”, above it “ah” and then “ee”.',
        { 'bend.vcf': 6, 'bend.vco': 0, 'bend.lfo_mod': 0 },
        'vowels sliding into each other over one note.'
      ),
    ],
    context: { 'bend.vcf': 'In this sound: the reach of the jaw.' },
    tweaks: [
      turn(
        'bend.vcf',
        'Hold one note and move the pitch wheel slowly from bottom to top',
        '“Oo, oh, ah, ee.”'
      ),
      turn('vcf.res', 'Lower RES to 4', 'It mumbles: the peak is what carried the words.'),
    ],
  },
  {
    id: 'sh101-push-to-growl',
    name: 'Push to Growl',
    ref: 'LFO MOD sent to the filter by the bender’s VCF slider: a growl on the push of the lever',
    artist: 'Progressive house',
    tags: ['lead', 'bender', '2000s'],
    level: 2,
    blurb: 'Smooth until you lean on it.',
    how: 'The push of the lever brings in the LFO, and the two sliders beside it say where the LFO goes. VCO gives vibrato. VCF gives something else: the filter flutters and the note growls. With the LFO at nine cycles a second it is too fast for a wah and too slow for a tone, right where a saxophonist’s growl is.',
    bpm: 124,
    riff: line(
      'G4:4 . . .',
      '. . A#4 C5',
      'D5:6 . . .',
      '. . C5 A#4',
      'C5:4 . . .',
      '. . A#4 G4',
      'F4:6 . . .',
      '. . D4 F4'
    ),
    steps: [
      step('A smooth, wide voice', 'mixer', 'Sawtooth over the sub.', {
        'mix.saw': 8,
        'mix.pulse': 0,
        'mix.sub': 4,
        'sub.wave': 'oct1_square',
      }),
      step('Half open', 'filter', 'FREQ in the middle with enough RES to be bitten by.', {
        'vcf.freq': cutoff(1000),
        'vcf.res': 4.5,
        'vcf.env': 1.5,
        'vcf.kybd': 5,
      }),
      step('Hold it', 'env', 'A soft edge and full sustain.', {
        'env.attack': attack(0.015),
        'env.decay': 0,
        'env.sustain': 10,
        'env.release': decay(0.2),
      }),
      step(
        'Growl on the push',
        'mod',
        'LFO MOD at 6 and the bender’s VCF slider at 6, with the VCO slider down. Push the mod wheel.',
        { 'lfo.rate': lfo(9), 'bend.lfo_mod': 6, 'bend.vcf': 6, 'bend.vco': 0 },
        'a flutter in the throat as the mod wheel goes up.'
      ),
    ],
    context: { 'bend.lfo_mod': 'In this sound: how rough the growl is at full push.' },
    tweaks: [
      turn(
        'bend.lfo_mod',
        'Push the mod wheel up over a long note',
        'The note roughening as if the player leaned in.'
      ),
      turn('lfo.rate', 'Lower LFO/CLK RATE to 6', 'The growl slows into a wah.'),
    ],
  },
  // ── The modulator on the pitch ──
  {
    id: 'sh101-square-trill',
    name: 'Machine Trill',
    ref: 'The modulator’s square wave on the pitch: a trill no finger could keep this even',
    artist: 'Baroque pop',
    tags: ['lead', 'trill', '60s'],
    level: 2,
    blurb: 'Every held note flickers between two pitches, a whole tone apart.',
    how: 'A square wave has only two values, so on the pitch it gives two notes. They sit either side of the key you hold: at this setting, one semitone above it and one below. So to trill between D and E you hold D sharp, the key in the middle. It feels wrong for a minute, and then you stop thinking about it.',
    bpm: 110,
    riff: line(
      'D#5:4 . . .',
      'C#5:2 . B4:2 .',
      'A#4:4 . . .',
      'F#4:4 . . .',
      'G#4:4 . . .',
      'A#4:2 . C#5:2 .',
      'D#5:4 . . .',
      'A#4:4 . . .'
    ),
    steps: [
      step('A harpsichord’s cousin', 'mixer', 'A narrow pulse and a sawtooth.', {
        'mix.saw': 5,
        'mix.pulse': 7,
        'vco.pw': 6,
        'vco.pwm_mode': 'man',
        'mix.sub': 0,
      }),
      step(
        'Two notes from one key',
        'lfo',
        'WAVE FORM on SQUARE and VCO MOD at 2.89, which is one semitone each way. The rate is four trills to the beat.',
        { 'mod.waveform': 'square', 'vco.mod': trill(2), 'lfo.rate': clock(110, 4) },
        'a clean flicker between two notes.'
      ),
      step('Bright and thin', 'filter', 'FREQ high, with a little push on each key.', {
        'vcf.freq': cutoff(2800),
        'vcf.res': 2,
        'vcf.env': 1.5,
        'vcf.kybd': 5,
      }),
      step('Let it ring a little', 'env', 'A slow fall to a middling hold.', {
        'env.attack': 0,
        'env.decay': decay(0.8),
        'env.sustain': 5,
        'env.release': decay(0.25),
      }),
    ],
    context: {
      'vco.mod': 'In this sound: 2.89 for a whole tone. A hair more and the trill goes sour.',
    },
    tweaks: [
      turn('vco.mod', 'Raise VCO MOD to 3.54', 'A minor third: a cuckoo clock with a stuck door.'),
      turn('mod.waveform', 'Turn WAVE FORM to TRIANGLE', 'The two notes melt into a wide vibrato.'),
    ],
  },
  {
    id: 'sh101-key-in-the-middle',
    name: 'The Key in the Middle',
    ref: 'A square wave on the pitch, six semitones each way, so one key plays an octave as a flutter',
    artist: 'Space disco',
    tags: ['lead', 'trill', '70s'],
    level: 3,
    blurb:
      'You play a tune, and what comes out is that tune in fluttering octaves, a tritone away.',
    how: 'VCO MOD at 7.07 sends the square six semitones up and six down, which makes an octave. But the key you hold is in the middle of it, a tritone from both notes. To hear A you must play D sharp. The riff here is written that way: on the keys it looks like one tune, and what you hear is the same tune in another key. The LFO is set to sixteenths, so the octaves gallop in time.',
    bpm: 118,
    riff: line(
      'D#4:4 . . .',
      '. . F#4:2 .',
      'G#4:4 . . .',
      'F#4:4 . . .',
      'D#4:4 . . .',
      '. . C#4:2 .',
      'B3:4 . . .',
      'C#4:4 . . .'
    ),
    steps: [
      step(
        'Split the note into an octave',
        'lfo',
        'SQUARE on the pitch, with VCO MOD at 7.07, at two octaves’ gallop to each beat.',
        { 'mod.waveform': 'square', 'vco.mod': trill(12), 'lfo.rate': clock(118, 2) },
        'low, high, low, high from one held key.'
      ),
      step('Give it a body', 'mixer', 'Sawtooth and pulse, with no sub to confuse the octaves.', {
        'mix.saw': 7,
        'mix.pulse': 6,
        'vco.pw': 3,
        'vco.pwm_mode': 'man',
        'mix.sub': 0,
      }),
      step(
        'Keep both octaves even',
        'filter',
        'FREQ above the middle with some RES. KYBD cannot help, as the key does not move.',
        {
          'vcf.freq': cutoff(1900),
          'vcf.res': 3.5,
          'vcf.env': 1,
          'vcf.kybd': 4,
        }
      ),
      step('Hold on', 'env', 'Full sustain and a soft end.', {
        'env.attack': 0,
        'env.decay': 0,
        'env.sustain': 10,
        'env.release': decay(0.2),
      }),
    ],
    context: {
      'vco.mod': 'In this sound: exactly an octave. The key you hold is half-way between.',
    },
    tweaks: [
      turn('vco.mod', 'Lower VCO MOD to 5.4', 'A fifth apart: a hunting horn that cannot settle.'),
      turn('vcf.freq', 'Ride FREQ from 5.5 up to 8.5', 'The gallop coming over the hill.'),
    ],
  },
  {
    id: 'sh101-bad-reception',
    name: 'Bad Reception',
    ref: 'The modulator’s NOISE on the pitch: a tune heard through interference',
    artist: 'Lo-fi',
    tags: ['lead', 'noise', 'lo-fi'],
    level: 2,
    blurb: 'A simple tune on a radio that will not quite tune in.',
    how: 'With WAVE FORM on NOISE and a little VCO MOD, the pitch is shaken at random, far too fast to hear as vibrato. What you hear is a blur round the note, as if it were printed on rough paper. NOISE in the mixer would put a hiss beside the tune. This puts it inside.',
    bpm: 90,
    riff: line(
      'C5:3 . . E5',
      'D5:2 . B4:2 .',
      'C5:3 . . A4',
      'G4:4 . . .',
      'A4:3 . . B4',
      'C5:2 . E5:2 .',
      'D5:3 . . G4',
      'B4:4 . . .'
    ),
    steps: [
      step('A small loudspeaker', 'mixer', 'A square on its own.', {
        'mix.saw': 0,
        'mix.sub': 0,
        'mix.pulse': 8,
        'vco.pw': 3,
        'vco.pwm_mode': 'man',
      }),
      step(
        'Interference',
        'lfo',
        'WAVE FORM on NOISE and VCO MOD at 3. The rate slider does nothing now.',
        { 'mod.waveform': 'noise', 'vco.mod': 3 },
        'a fuzzy edge on every note.'
      ),
      step('Cut the lows and highs', 'filter', 'A resonant peak in the middle, like a cheap set.', {
        'vcf.freq': cutoff(1700),
        'vcf.res': 5,
        'vcf.env': 0,
        'vcf.kybd': 3,
      }),
      step('Smooth ends', 'env', 'Soft on and soft off.', {
        'env.attack': attack(0.02),
        'env.decay': 0,
        'env.sustain': 10,
        'env.release': decay(0.2),
      }),
    ],
    context: { 'vco.mod': 'In this sound: how far off the station you are. The song rides it.' },
    tweaks: [
      turn('vco.mod', 'Ride VCO MOD from 1 up to 5', 'The station drifting away and coming back.'),
      turn('mod.waveform', 'Turn WAVE FORM to TRIANGLE', 'The blur becomes a clean, wide vibrato.'),
    ],
  },
  // ── RANDOM, clocked by the keys ──
  {
    id: 'sh101-patchwork-lead',
    name: 'Patchwork Lead',
    ref: 'GATE OUT to EXT CLK IN and RANDOM on the filter, for a tune in changing colours',
    artist: 'Leftfield electronica',
    tags: ['lead', 'random', '2000s'],
    level: 2,
    blurb: 'Every note of the tune is cut from a different cloth.',
    how: 'The cable makes each key draw a new value from RANDOM, and VCF MOD hands it to the filter. In a bass that is a groove. In a tune it changes the phrasing: a bright note stands out as if you had leaned on it, and a dull one falls back. You wrote the melody, and chance decides which notes matter.',
    bpm: 106,
    riff: line(
      'E4:2 . F#4:2 .',
      'G4 . B4:2 .',
      'A4 G4 . E4',
      '. F#4:2 . .',
      'D4:2 . E4:2 .',
      'F#4 . A4:2 .',
      'G4 F#4 . D4',
      '. E4:2 . .'
    ),
    steps: [
      step('Harmonics to choose from', 'mixer', 'Sawtooth and a thin pulse.', {
        'mix.saw': 7,
        'mix.pulse': 6,
        'vco.pw': 5,
        'vco.pwm_mode': 'man',
        'mix.sub': 0,
      }),
      {
        title: 'A new colour with each key',
        module: 'patch',
        why: 'GATE OUT into EXT CLK IN, and RANDOM sent to the filter.',
        set: { 'mod.waveform': 'random', 'vcf.mod': 5 },
        cables: [['j.gate_out', 'j.ext_clk']],
        listen: 'bright and dull notes in no order.',
      },
      step('Set the middle shade', 'filter', 'FREQ in the middle with RES to sharpen each one.', {
        'vcf.freq': cutoff(1100),
        'vcf.res': 5.5,
        'vcf.env': 1,
        'vcf.kybd': 5,
      }),
      step('Let each one be seen', 'env', 'A firm sustain and a medium tail.', {
        'env.attack': 0,
        'env.decay': decay(0.4),
        'env.sustain': 6,
        'env.release': decay(0.25),
      }),
    ],
    context: { 'vcf.mod': 'In this sound: how loudly the patches clash.' },
    tweaks: [
      turn('vcf.mod', 'Ride VCF MOD from 1 up to 8', 'One cloth, then a quilt made in the dark.'),
      turn(
        'vco.mod',
        'Raise VCO MOD to 1.5',
        'The tune goes out of tune by a different amount each time.'
      ),
    ],
  },
  {
    id: 'sh101-village-band',
    name: 'Village Band',
    ref: 'GATE OUT to EXT CLK IN and RANDOM on the pitch, by a few cents, for a player who is nearly in tune',
    artist: 'Folktronica',
    tags: ['lead', 'random', 'folk'],
    level: 3,
    blurb: 'Each note is a little sharp or a little flat, and never by the same amount.',
    how: 'An oscillator hits every note perfectly, and people do not. RANDOM into VCO MOD moves the pitch, and the cable makes it move once a note, so each note has its own error and keeps it. VCO MOD is squared near the bottom of its travel, so 1.6 is about a third of a semitone at the most. That is the difference between a machine and a village band.',
    bpm: 116,
    riff: line(
      'D5:2 . A4 A4',
      'B4 A4 F#4:2 .',
      'G4:2 . B4 D5',
      'C#5:2 . A4:2 .',
      'D5:2 . A4 A4',
      'B4 A4 F#4:2 .',
      'E4 F#4 G4 E4',
      'D4:4 . . .'
    ),
    steps: [
      step('A squeezed box', 'mixer', 'A thin pulse and a sawtooth, like metal reeds.', {
        'mix.saw': 5,
        'mix.pulse': 8,
        'vco.pw': 6,
        'vco.pwm_mode': 'man',
        'mix.sub': 2,
        'sub.wave': 'oct1_square',
      }),
      {
        title: 'Miss by a little, differently each time',
        module: 'patch',
        why: 'GATE OUT into EXT CLK IN. RANDOM goes to the pitch, and VCO MOD keeps it small.',
        set: { 'mod.waveform': 'random', 'vco.mod': 1.6 },
        cables: [['j.gate_out', 'j.ext_clk']],
        listen: 'a tune played by someone enjoying it more than practising it.',
      },
      step('Out in the square', 'filter', 'FREQ fairly high, with a soft peak.', {
        'vcf.freq': cutoff(2300),
        'vcf.res': 2.5,
        'vcf.env': 1,
        'vcf.kybd': 5,
      }),
      step('Bellows', 'env', 'A short attack, a full hold and a short end.', {
        'env.attack': attack(0.02),
        'env.decay': decay(0.3),
        'env.sustain': 8,
        'env.release': decay(0.1),
      }),
    ],
    context: { 'vco.mod': 'In this sound: how much the band has had to drink. The song rides it.' },
    tweaks: [
      turn('vco.mod', 'Ride VCO MOD from 0.5 up to 3', 'Early in the evening, then much later.'),
      turn('vco.mod', 'Lower VCO MOD to 0', 'A very good, very dull player.'),
    ],
  },
  // ── The LFO strikes ──
  {
    id: 'sh101-tremolo-picking',
    name: 'Tremolo Picking',
    ref: 'The fast repeated strokes of a mandolin, struck by the LFO on a held key',
    artist: 'Neapolitan song',
    tags: ['lead', 'pluck', 'folk'],
    level: 2,
    blurb: 'Hold a note and a hand you do not have goes on picking it.',
    how: 'A mandolin’s notes die at once, so to hold one the player strikes it again and again. The LFO can do that: the trigger switch on LFO, a little over twelve strokes a second, and no sustain, so each stroke has to be followed by another. The melody is only long held notes. Lift your finger and the picking stops with it.',
    bpm: 95,
    riff: line(
      'E5:6 . . .',
      '. . D5:2 .',
      'C5:4 . . .',
      'B4:4 . . .',
      'A4:6 . . .',
      '. . B4:2 .',
      'G#4:4 . . .',
      'B4:4 . . .'
    ),
    steps: [
      step(
        'A hand that never tires',
        'env',
        'The trigger on LFO with eight strokes to the beat.',
        { 'env.trigger': 'lfo', 'lfo.rate': clock(95, 8) },
        'a rapid flutter as long as the key is down.'
      ),
      step('Short strokes', 'env', 'A quick decay with no sustain.', {
        'env.attack': 0,
        'env.decay': decay(0.11),
        'env.sustain': 0,
        'env.release': decay(0.09),
      }),
      step('Wire strings', 'mixer', 'A thin pulse with some sawtooth.', {
        'mix.saw': 6,
        'mix.pulse': 8,
        'vco.pw': 7,
        'vco.pwm_mode': 'man',
        'mix.sub': 0,
      }),
      step(
        'A small wooden body',
        'filter',
        'FREQ in the upper middle, struck open by each stroke.',
        {
          'vcf.freq': cutoff(1500),
          'vcf.res': 3,
          'vcf.env': 3,
          'vcf.kybd': 6,
        }
      ),
    ],
    context: { 'lfo.rate': 'In this sound: how fast the wrist goes.' },
    tweaks: [
      turn(
        'lfo.rate',
        'Ride LFO/CLK RATE from 7 up to 9',
        'The hand warming up, then showing off.'
      ),
      turn('env.decay', 'Raise D to 7', 'The strokes blur into a buzz.'),
    ],
  },
  {
    id: 'sh101-trance-gate-lead',
    name: 'Chopped Into Light',
    ref: 'The gated leads of late 1990s trance, cut by the LFO from long held notes',
    artist: 'Uplifting trance',
    tags: ['lead', 'gate', 'trance'],
    level: 2,
    blurb: 'Long notes sliced into sixteenths, with the pulse shimmering behind the slices.',
    how: 'The LFO opens and shuts the envelope four times a beat, so a long note comes out as a row of short ones. The same LFO sweeps the pulse width, since it is the only one there is. Each slice is therefore cut from the same part of the sweep, and the shimmer is locked to the chopping. Two effects, one clock.',
    bpm: 138,
    riff: line(
      'B4:7.5 . . .',
      '. . . .',
      'A4:3.5 . . .',
      'F#4:3.5 . . .',
      'G4:7.5 . . .',
      '. . . .',
      'A4:3.5 . . .',
      'D5:3.5 . . .'
    ),
    steps: [
      step('Slice it', 'env', 'The trigger on LFO at sixteenths, S high and R short: a gate.', {
        'env.trigger': 'lfo',
        'lfo.rate': clock(138, 4),
        'env.attack': 0,
        'env.decay': decay(0.1),
        'env.sustain': 7,
        'env.release': decay(0.03),
      }),
      step(
        'Shimmer with the same clock',
        'osc',
        'PULSE WIDTH on LFO, with a sawtooth beside it.',
        {
          'mix.saw': 6,
          'mix.pulse': 8,
          'mix.sub': 3,
          'sub.wave': 'oct1_square',
          'vco.pwm_mode': 'lfo',
          'vco.pw': 7,
        },
        'a bright, hard-edged flicker.'
      ),
      step('Reach for the ceiling', 'filter', 'FREQ high with some RES.', {
        'vcf.freq': cutoff(2600),
        'vcf.res': 3.5,
        'vcf.env': 1.5,
        'vcf.kybd': 5,
      }),
    ],
    context: { 'vcf.freq': 'In this sound: the lights. The song brings them up.' },
    tweaks: [
      turn('vcf.freq', 'Ride FREQ from 6 up to 9', 'The slices going from candles to floodlights.'),
      turn('env.release', 'Raise R to 6', 'The gaps fill in and the gate melts.'),
    ],
  },
  {
    id: 'sh101-flutter-shuffle',
    name: 'Shuffled Sighs',
    ref: 'A lead in triplets whose joined notes sigh downwards',
    artist: 'Glam rock',
    tags: ['lead', 'triplet', '70s'],
    level: 2,
    blurb: 'A stomping shuffle in which every other note falls into the next one.',
    how: 'A shuffle is long, short, long, short. Join the long to the short and AUTO slides it, while the short one is lifted early so that the next long note starts clean. The slide always falls in the same place in the beat, so it becomes part of the rhythm, like the drag of a boot.',
    bpm: 132,
    riff: triplets(
      'E4:2^ . D4',
      'E4:2 . G4',
      'A4:2^ . G4',
      'E4:2 . .',
      'B4:2^ . A4',
      'G4:2^ . E4',
      'D4:2 . E4',
      'G4:3 . .'
    ),
    steps: [
      step('Fat and simple', 'mixer', 'Saw, square and sub together.', {
        'mix.saw': 7,
        'mix.pulse': 6,
        'vco.pw': 1.5,
        'vco.pwm_mode': 'man',
        'mix.sub': 6,
        'sub.wave': 'oct1_square',
      }),
      step('A stack of old speakers', 'filter', 'FREQ in the middle and a firm push from ENV.', {
        'vcf.freq': cutoff(900),
        'vcf.res': 4,
        'vcf.env': 3.5,
        'vcf.kybd': 5,
      }),
      step('Stomp', 'env', 'A medium decay to a firm hold.', {
        'env.attack': 0,
        'env.decay': decay(0.25),
        'env.sustain': 6,
        'env.release': decay(0.06),
      }),
      step(
        'Drag the boot',
        'glide',
        'AUTO at a little under a tenth of a second.',
        { 'porta.mode': 'auto', 'porta.time': glide(0.08) },
        'the long notes sighing into the short ones.'
      ),
    ],
    context: { 'porta.time': 'In this sound: how heavy the boot is.' },
    tweaks: [
      turn('porta.time', 'Raise PORTAMENTO to 2.2', 'The short notes never quite land.'),
      turn('mix.sub', 'Lower SUB OSC to 0', 'The same tune in lighter shoes.'),
    ],
  },
  {
    id: 'sh101-west-coast-worm',
    name: 'Westside Worm',
    ref: 'The high, wandering sine-like leads of 1990s West Coast hip hop',
    artist: 'West Coast hip hop',
    tags: ['lead', 'glide', '90s'],
    level: 1,
    blurb: 'A thin, high line that slides lazily over the top of everything.',
    how: 'The tone is nearly pure and very high: a square an octave up, with the filter closed far enough to leave little but its lowest harmonic. PORTAMENTO on ON joins every note to the last. Nothing else is needed, as the whole sound is in the slide.',
    bpm: 92,
    riff: line(
      'A4:2 . C5:2 .',
      'D5:4 . . .',
      'C5:2 . D5 C5',
      'A4:4 . . .',
      'G4:2 . A4:2 .',
      'C5:2 . A4:2 .',
      'G4:2 . E4:2 .',
      'A4:4 . . .'
    ),
    steps: [
      step('Up an octave', 'osc', 'PULSE at its widest, a square, with RANGE at 4′.', {
        'mix.saw': 0,
        'mix.sub': 0,
        'mix.pulse': 8,
        'vco.pw': 0,
        'vco.pwm_mode': 'man',
        'vco.range': '4',
      }),
      step('Smooth it to a whistle', 'filter', 'FREQ just above the notes, moving with them.', {
        'vcf.freq': cutoff(800),
        'vcf.res': 4,
        'vcf.env': 0,
        'vcf.kybd': 10,
      }),
      step(
        'Slide to every note',
        'glide',
        'The switch on ON, a little over a tenth of a second.',
        { 'porta.mode': 'on', 'porta.time': glide(0.13) },
        'one long, curling line.'
      ),
      step('No rush', 'env', 'Soft at both ends.', {
        'env.attack': attack(0.02),
        'env.decay': 0,
        'env.sustain': 10,
        'env.release': decay(0.25),
      }),
    ],
    context: { 'porta.time': 'In this sound: how lazy the worm is.' },
    tweaks: [
      turn('porta.time', 'Raise PORTAMENTO to 3', 'So lazy that it misses its stops.'),
      turn('vcf.freq', 'Raise FREQ to 8.5', 'The square comes back, and the worm grows a shell.'),
    ],
  },
  {
    id: 'sh101-pulse-stairs',
    name: 'Snapped Reeds',
    ref: 'Short notes whose pulse snaps from thin to wide, in the staccato leads of new romantic pop',
    artist: 'New romantic',
    tags: ['lead', 'pwm', '80s'],
    level: 2,
    blurb: 'Clipped, reedy notes that bite first and speak after.',
    how: 'This is a lead that behaves like a pluck. The envelope squeezes the pulse almost flat at the start of each note and lets it go in about a tenth of a second, so the attack is a tiny quack and the rest is a round square. The loudness stays up under it, which a filter pluck could not manage without going dull.',
    bpm: 128,
    riff: line(
      'D5 . D5 C5',
      '. A4 . C5',
      'D5 . F5 .',
      'E5 . C5 .',
      'A#4 . A#4 A4',
      '. G4 . A4',
      'A#4 . D5 .',
      'C5 . A4 .'
    ),
    steps: [
      step('Squeeze the start', 'osc', 'The switch on ENV with PULSE WIDTH near the top.', {
        'mix.saw': 0,
        'mix.pulse': 9,
        'mix.sub': 3,
        'sub.wave': 'oct1_square',
        'vco.pwm_mode': 'env',
        'vco.pw': 9.4,
      }),
      step(
        'Let go quickly',
        'env',
        'A decay of a tenth of a second to a high sustain.',
        {
          'env.attack': 0,
          'env.decay': decay(0.12),
          'env.sustain': 4.5,
          'env.release': decay(0.1),
        },
        'a quack, then a note.'
      ),
      step('Keep the top', 'filter', 'FREQ high and still.', {
        'vcf.freq': cutoff(3600),
        'vcf.res': 1.5,
        'vcf.env': 0,
        'vcf.kybd': 5,
      }),
    ],
    context: { 'vco.pw': 'In this sound: the size of the quack. The song rides it.' },
    tweaks: [
      turn('vco.pw', 'Ride PULSE WIDTH from 5 up to 9.8', 'A polite cough growing into a duck.'),
      turn('env.decay', 'Raise D to 7', 'The quack stretches out into a “wow”.'),
    ],
  },
];
