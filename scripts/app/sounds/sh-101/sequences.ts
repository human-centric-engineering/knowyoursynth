/**
 * The SH-101's arpeggios and sequences (`f-library-blueprint` t-520). Its arpeggiator has no clock of its own: it steps
 * once for each cycle of the LFO, so LFO/CLK RATE is the tempo, and whatever the modulator is sent to is locked to the
 * notes. Every arpeggio here uses that. Their songs are in `songs.ts`, their effects in `effects.ts`.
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
  trill,
  turn,
} from '@/scripts/app/sounds/sh-101/kit';

export const SEQUENCES: SoundSpec[] = [
  // ── The arpeggiator and the LFO that clocks it ──
  {
    id: 'sh101-first-arpeggio',
    name: 'Hold Three Keys',
    ref: 'The arpeggiator on UP, with its clock, the LFO, also opening the filter',
    artist: 'Synth-pop',
    tags: ['seq', 'arp', 'lesson'],
    level: 1,
    blurb: 'Hold a chord and it climbs by itself. Every note opens and closes a little.',
    how: 'One voice cannot play a chord, but it can play the notes one after another. The arpeggiator does that, taking one step for each cycle of the LFO. So LFO/CLK RATE is the tempo. And because the same LFO can also move the filter, each note gets exactly one “wah”, and always in time.',
    bpm: 112,
    riff: beatRiff('A3+C4+E4*4 F3+A3+C4*4 C4+E4+G4*4 G3+B3+D4*4'),
    steps: [
      step(
        'Set it climbing',
        'mode',
        'ARPEGGIO on UP, with LFO/CLK RATE at four notes to the beat. Hold three keys.',
        { 'arp.mode': 'up', 'lfo.rate': clock(112, 4) },
        'the chord played as a run, over and over.'
      ),
      step('Keep the notes short', 'env', 'A medium decay to nothing.', {
        'env.attack': 0,
        'env.decay': decay(0.2),
        'env.sustain': 1,
        'env.release': decay(0.15),
      }),
      step('A bright wave', 'mixer', 'Sawtooth and pulse.', {
        'mix.saw': 6,
        'mix.pulse': 7,
        'vco.pw': 3,
        'vco.pwm_mode': 'man',
        'mix.sub': 0,
      }),
      step(
        'One “wah” a note',
        'filter',
        'WAVE FORM on TRIANGLE and VCF MOD up. The LFO that moves the notes now moves the filter too.',
        {
          'mod.waveform': 'triangle',
          'vcf.mod': 3.5,
          'vcf.freq': cutoff(900),
          'vcf.res': 3,
          'vcf.env': 2,
          'vcf.kybd': 5,
        }
      ),
    ],
    context: { 'lfo.rate': 'In this sound: the tempo of the arpeggio.' },
    tweaks: [
      turn(
        'arp.mode',
        'Move ARPEGGIO to DOWN, then to U&D',
        'The run falls, then climbs and falls.'
      ),
      turn(
        'lfo.rate',
        'Raise LFO/CLK RATE to 8.78',
        'Twice the notes, and twice the wahs, still together.'
      ),
    ],
  },
  {
    id: 'sh101-glass-runs',
    name: 'Glass Runs',
    ref: 'The LFO sweeping the pulse once for each note of an arpeggio',
    artist: 'New age',
    tags: ['seq', 'arp', 'pwm'],
    level: 1,
    blurb: 'Clear, high runs, each note with a small ripple in it.',
    how: 'PULSE WIDTH on LFO usually makes a slow shimmer. Here the LFO is going at the speed of the notes, so the pulse is swept once inside each one. You do not hear a shimmer any more. You hear a tone with a little glassy catch at the front, the same on every note because the sweep and the step are one thing.',
    bpm: 126,
    riff: beatRiff('D4+F#4+A4*4 B3+D4+F#4*4 G3+B3+D4*4 A3+C#4+E4*4'),
    steps: [
      step('Up and down in sixteenths', 'mode', 'ARPEGGIO on U&D at four notes to the beat.', {
        'arp.mode': 'up_down',
        'lfo.rate': clock(126, 4),
      }),
      step(
        'Sweep the pulse inside each note',
        'osc',
        'The switch on LFO, with the pulse alone an octave up.',
        {
          'mix.saw': 0,
          'mix.pulse': 9,
          'mix.sub': 0,
          'vco.pwm_mode': 'lfo',
          'vco.pw': 8,
          'vco.range': '4',
        },
        'a small catch in the tone of every note.'
      ),
      step('Let them ring', 'env', 'A medium decay with a longer release.', {
        'env.attack': 0,
        'env.decay': decay(0.35),
        'env.sustain': 1,
        'env.release': decay(0.4),
      }),
      step('Clear glass', 'filter', 'FREQ high, following the keys.', {
        'vcf.freq': cutoff(3800),
        'vcf.res': 1,
        'vcf.env': 0,
        'vcf.kybd': 5,
      }),
    ],
    context: { 'vco.pw': 'In this sound: the depth of the catch in the glass.' },
    tweaks: [
      turn('vco.pw', 'Lower PULSE WIDTH to 0', 'The glass goes flat: plain square notes.'),
      turn('env.release', 'Raise R to 8', 'The runs melt together.'),
    ],
  },
  {
    id: 'sh101-dice-arpeggio',
    name: 'Every Step a Dice Throw',
    ref: 'RANDOM on the filter with the arpeggiator: one clock picks the note and its brightness',
    artist: 'Chicago acid',
    tags: ['seq', 'arp', 'random'],
    level: 2,
    blurb: 'The notes go round in order. How bright each one is, nobody knows.',
    how: 'RANDOM draws a new value on each cycle of the LFO, and the arpeggiator takes a new note on each cycle too. So every note has its own brightness, chosen as it starts and held until it ends. The run repeats but the pattern of light and dark never does, and the ear hears accents that nobody wrote.',
    bpm: 124,
    riff: beatRiff('E3+G3+B3+D4*8 A3+C4+E4+G4*8'),
    steps: [
      step('Four keys, going up', 'mode', 'ARPEGGIO on UP in sixteenths.', {
        'arp.mode': 'up',
        'lfo.rate': clock(124, 4),
      }),
      step(
        'Throw the dice',
        'lfo',
        'WAVE FORM on RANDOM, and VCF MOD well up.',
        { 'mod.waveform': 'random', 'vcf.mod': 6 },
        'accents in new places every time round.'
      ),
      step(
        'A ringing filter',
        'filter',
        'FREQ in the lower middle with RES high, so the throws are easy to tell apart.',
        {
          'vcf.freq': cutoff(560),
          'vcf.res': 6.5,
          'vcf.env': 2.5,
          'vcf.kybd': 3,
        }
      ),
      step('Short and dry', 'env', 'A quick decay and nothing held.', {
        'env.attack': 0,
        'env.decay': decay(0.16),
        'env.sustain': 0,
        'env.release': decay(0.1),
      }),
      step('A plain sawtooth', 'mixer', 'With a little sub for weight.', {
        'mix.saw': 8,
        'mix.sub': 4,
        'mix.pulse': 0,
        'sub.wave': 'oct1_square',
      }),
    ],
    context: { 'vcf.mod': 'In this sound: how much is at stake on each throw. The song rides it.' },
    tweaks: [
      turn('vcf.mod', 'Ride VCF MOD from 1 up to 8.5', 'From a polite run to a gambler’s.'),
      turn(
        'mod.waveform',
        'Turn WAVE FORM to TRIANGLE',
        'The dice are taken away: every note is the same.'
      ),
    ],
  },
  {
    id: 'sh101-fruit-machine',
    name: 'Fruit Machine',
    ref: 'RANDOM on the pitch with the arpeggiator: a run that lands on any note but the one you hold',
    artist: 'Arcade games',
    tags: ['seq', 'arp', 'random'],
    level: 3,
    blurb: 'The wheels spin and stop anywhere. It never pays out.',
    how: 'The arpeggiator gives each step a note, and RANDOM pushes that note up or down by an amount no scale would allow. What is left of your chord is only its general height, so the line still goes up when you move your hand up. The rhythm is perfectly even, and that is what makes it sound like a machine and not a mistake.',
    bpm: 140,
    riff: beatRiff('C4+G4+C5*4 D4+A4+D5*4 F4+C5+F5*4 G4+D5+G5*4'),
    steps: [
      step('Spin the wheels', 'mode', 'ARPEGGIO on U&D in sixteenths.', {
        'arp.mode': 'up_down',
        'lfo.rate': clock(140, 4),
      }),
      step(
        'Stop them anywhere',
        'lfo',
        'RANDOM on the pitch, with VCO MOD at 6: as much as four semitones each way.',
        { 'mod.waveform': 'random', 'vco.mod': 6 },
        'a tumble of notes in no key at all.'
      ),
      step('A game’s loudspeaker', 'mixer', 'A square and nothing else.', {
        'mix.saw': 0,
        'mix.pulse': 9,
        'mix.sub': 0,
        'vco.pw': 2,
        'vco.pwm_mode': 'man',
      }),
      step('Bright and clipped', 'env', 'A short decay to nothing.', {
        'env.attack': 0,
        'env.decay': decay(0.11),
        'env.sustain': 0,
        'env.release': decay(0.06),
      }),
      step('Leave the lid off', 'filter', 'FREQ high.', {
        'vcf.freq': cutoff(5000),
        'vcf.res': 1,
        'vcf.env': 0,
        'vcf.kybd': 0,
      }),
    ],
    context: { 'vco.mod': 'In this sound: how far from your chord a wheel may stop.' },
    tweaks: [
      turn('vco.mod', 'Lower VCO MOD to 2', 'Nearly your chord, played by someone wearing gloves.'),
      turn('vco.mod', 'Raise VCO MOD to 9', 'Jackpot, or a fault.'),
    ],
  },
  {
    id: 'sh101-octave-answer',
    name: 'The Tail Answers',
    ref: 'A square wave on the pitch of an arpeggio: the note while the key is down, and an octave away in its tail',
    artist: 'Berlin school',
    tags: ['seq', 'arp', 'trill'],
    level: 3,
    blurb: 'Every note is answered by its own octave as it dies away.',
    how: 'The arpeggiator holds each note for the first half of an LFO cycle and lets it go for the second. A square wave changes over at just those two moments. So with SQUARE on the pitch, the note you hear while it is held and the note you hear in its release are different: here an octave apart, six semitones each side of the key. That puts the keys a tritone out, so the chord is written that way. RELEASE decides how loud the answer is.',
    bpm: 104,
    riff: beatRiff('D#4+F#4+A#4*4 B3+D#4+F#4*4 F#3+A#3+C#4*4 G#3+C4+D#4*4'),
    steps: [
      step(
        'Three notes to the beat',
        'mode',
        'ARPEGGIO on UP, slow enough to hear both halves of a step.',
        {
          'arp.mode': 'up',
          'lfo.rate': clock(104, 3),
        }
      ),
      step(
        'Change the pitch half-way',
        'lfo',
        'SQUARE on the pitch, with VCO MOD at 7.07: an octave from one half to the other.',
        { 'mod.waveform': 'square', 'vco.mod': trill(12) }
      ),
      step(
        'Let the tail speak',
        'env',
        'Full while the note is held, with a release long enough to hear the second half.',
        {
          'env.attack': 0,
          'env.decay': decay(0.3),
          'env.sustain': 7,
          'env.release': decay(0.35),
        },
        'a call and, softer, an answer from each step.'
      ),
      step('A round wave', 'mixer', 'Pulse with a little sawtooth.', {
        'mix.saw': 4,
        'mix.pulse': 8,
        'mix.sub': 0,
        'vco.pw': 2,
        'vco.pwm_mode': 'man',
      }),
      step('Soften it', 'filter', 'FREQ above the middle.', {
        'vcf.freq': cutoff(1900),
        'vcf.res': 2,
        'vcf.env': 1.5,
        'vcf.kybd': 5,
      }),
    ],
    context: { 'env.release': 'In this sound: the loudness of the answer.' },
    tweaks: [
      turn('env.release', 'Lower R to 0', 'The answers stop, and only the calls are left.'),
      turn('vco.mod', 'Lower VCO MOD to 5.4', 'The answer comes at a fifth.'),
    ],
  },
  {
    id: 'sh101-light-and-shade',
    name: 'Light and Shade',
    ref: 'A square wave on the filter of an arpeggio, splitting each note into a bright front and a dark tail',
    artist: '1980s electro',
    tags: ['seq', 'arp', '80s'],
    level: 2,
    blurb:
      'Each note is bright for its first half and muffled for its second, like a shutter closing.',
    how: 'The LFO’s square is high for half a cycle and low for the other half, and the arpeggiator holds each note for exactly the same half. Send the square to the filter and the note and its tail get two different tones. It sounds like an echo from the next room, but there is no echo: the envelope’s release is the tail, and the square has shut the door on it.',
    bpm: 100,
    riff: beatRiff('C4+D#4+G4*4 G#3+C4+D#4*4 F3+G#3+C4*4 G3+B3+D4*4'),
    steps: [
      step(
        'An arpeggio with room in it',
        'mode',
        'ARPEGGIO on DOWN, with three notes to the beat.',
        {
          'arp.mode': 'down',
          'lfo.rate': clock(100, 3),
        }
      ),
      step(
        'Give each note a tail',
        'env',
        'High sustain, and a release that lasts until the next step.',
        {
          'env.attack': 0,
          'env.decay': decay(0.2),
          'env.sustain': 7,
          'env.release': decay(0.5),
        }
      ),
      step('Lots to cover up', 'mixer', 'Sawtooth and a narrow pulse.', {
        'mix.saw': 8,
        'mix.pulse': 6,
        'mix.sub': 0,
        'vco.pw': 5,
        'vco.pwm_mode': 'man',
      }),
      step(
        'Shut the door half-way through',
        'lfo',
        'SQUARE on the filter, with FREQ half-way between open and shut.',
        {
          'mod.waveform': 'square',
          'vcf.mod': 5.5,
          'vcf.freq': cutoff(800),
          'vcf.res': 3.5,
          'vcf.env': 0,
          'vcf.kybd': 5,
        },
        'a bright note, then its shadow.'
      ),
    ],
    context: { 'vcf.mod': 'In this sound: the thickness of the door. The song rides it.' },
    tweaks: [
      turn('vcf.mod', 'Ride VCF MOD from 1 up to 8', 'The shadow going from grey to black.'),
      turn('env.release', 'Lower R to 0', 'No tail, so no shadow.'),
    ],
  },
  {
    id: 'sh101-triplet-ladder',
    name: 'Triplet Ladder',
    ref: 'An arpeggio in triplets over a straight beat',
    artist: 'Space disco',
    tags: ['seq', 'arp', 'triplet'],
    level: 2,
    blurb: 'Threes rolling over a four-square drum, like a wheel along railings.',
    how: 'Three keys at three notes to the beat means the run starts again on every beat, so it is easy to follow. Add a fourth key and it does not: the top of the ladder lands somewhere new each time. The rate is set by hand, as the LFO knows nothing of your tempo. At this one, 7.2 or so on LFO/CLK RATE is a triplet.',
    bpm: 120,
    riff: beatRiff('A3+C4+E4*4 A3+C4+E4+G4*4 F3+A3+C4*4 G3+B3+D4+F4*4'),
    steps: [
      step(
        'Three to the beat',
        'mode',
        'ARPEGGIO on UP, with LFO/CLK RATE at six cycles a second.',
        { 'arp.mode': 'up', 'lfo.rate': clock(120, 3) },
        'three keys fitting a beat, and four keys spilling over it.'
      ),
      step(
        'A little breath on each',
        'lfo',
        'The triangle on the filter, one swell for each note.',
        {
          'mod.waveform': 'triangle',
          'vcf.mod': 4,
        }
      ),
      step('A soft, square wave', 'mixer', 'Pulse with the sub an octave under it.', {
        'mix.saw': 0,
        'mix.pulse': 8,
        'vco.pw': 2,
        'vco.pwm_mode': 'man',
        'mix.sub': 5,
        'sub.wave': 'oct1_square',
      }),
      step('Hollow it', 'filter', 'FREQ in the middle with some RES.', {
        'vcf.freq': cutoff(760),
        'vcf.res': 4.5,
        'vcf.env': 1.5,
        'vcf.kybd': 5,
      }),
      step('Roll', 'env', 'A medium decay with a little tail.', {
        'env.attack': 0,
        'env.decay': decay(0.24),
        'env.sustain': 1.5,
        'env.release': decay(0.2),
      }),
    ],
    context: { 'lfo.rate': 'In this sound: a triplet at this tempo.' },
    tweaks: [
      turn('lfo.rate', 'Raise LFO/CLK RATE to 8.4', 'Six to the beat: the wheel at full speed.'),
      turn('vcf.freq', 'Raise FREQ to 7', 'The ladder in daylight.'),
    ],
  },
  {
    id: 'sh101-one-voice-chord',
    name: 'A Chord from One Voice',
    ref: 'The very fast arpeggios of 1980s computer music, which made one channel sound like three',
    artist: 'Chiptune',
    tags: ['seq', 'arp', '80s'],
    level: 2,
    blurb: 'It is only one note at a time, but so fast that you hear a chord, with a purr in it.',
    how: 'Play three notes quickly enough and the ear stops hearing a run and starts hearing a chord. At sixteen notes a second it is just on the edge. The envelope must not get in the way, so the VCA is on GATE and each note is a plain block. This is how old computers with three voices managed tunes that seemed to need five.',
    bpm: 120,
    riff: beatRiff('C4+E4+G4*2 C4+E4+A4*2 C4+F4+A4*2 B3+D4+G4*2'),
    steps: [
      step(
        'Faster than you can follow',
        'mode',
        'ARPEGGIO on UP with eight notes to the beat.',
        { 'arp.mode': 'up', 'lfo.rate': clock(120, 8) },
        'a purring chord.'
      ),
      step('Plain blocks', 'amp', 'VCA on GATE, so no envelope shapes them.', {
        'vca.mode': 'gate',
      }),
      step(
        'A sound chip’s wave',
        'osc',
        'The pulse alone, and the LFO sweeping its width once a note for some grain.',
        {
          'mix.saw': 0,
          'mix.sub': 0,
          'mix.pulse': 8,
          'vco.pwm_mode': 'lfo',
          'vco.pw': 5,
        }
      ),
      step('No filter to speak of', 'filter', 'FREQ high and the rest at 0.', {
        'vcf.freq': cutoff(7000),
        'vcf.res': 0,
        'vcf.env': 0,
        'vcf.kybd': 0,
      }),
    ],
    context: { 'lfo.rate': 'In this sound: just fast enough to fool the ear.' },
    tweaks: [
      turn('lfo.rate', 'Lower LFO/CLK RATE slowly to 6', 'The chord comes apart into its notes.'),
      turn('lfo.rate', 'Raise LFO/CLK RATE to 10', 'The purr tightens into a buzz.'),
    ],
  },
  {
    id: 'sh101-coast-road',
    name: 'Coast Road',
    ref: 'The running arpeggiated basses of Italo disco',
    artist: 'Italo disco',
    tags: ['seq', 'arp', 'bass'],
    level: 1,
    blurb: 'Hold two notes an octave apart and drive.',
    how: 'The simplest arpeggio is one note and its octave. With ARPEGGIO on UP it bounces low, high, low, high, which is a whole disco bass line from two fingers that do not move. The LFO opens the filter a little on each bounce. All you play is the chord change, once a bar.',
    bpm: 122,
    riff: beatRiff('D2+D3*4 A#1+A#2*4 F2+F3*4 C2+C3*4'),
    steps: [
      step(
        'Bounce',
        'mode',
        'ARPEGGIO on UP in sixteenths, with only two keys held.',
        { 'arp.mode': 'up', 'lfo.rate': clock(122, 4) },
        'low, high, low, high.'
      ),
      step('Solid underneath', 'mixer', 'Saw and square, and a sub to anchor the low one.', {
        'mix.saw': 7,
        'mix.pulse': 5,
        'vco.pw': 2,
        'vco.pwm_mode': 'man',
        'mix.sub': 5,
        'sub.wave': 'oct1_square',
      }),
      step('Tight', 'env', 'A short decay to a low hold.', {
        'env.attack': 0,
        'env.decay': decay(0.13),
        'env.sustain': 1.5,
        'env.release': decay(0.08),
      }),
      step(
        'Wind in the window',
        'filter',
        'FREQ low, with a swell from the LFO and a push from ENV.',
        {
          'mod.waveform': 'triangle',
          'vcf.mod': 2.5,
          'vcf.freq': cutoff(340),
          'vcf.res': 3,
          'vcf.env': 4,
          'vcf.kybd': 4,
        }
      ),
    ],
    context: { 'vcf.freq': 'In this sound: whether the window is up or down. The song winds it.' },
    tweaks: [
      turn('vcf.freq', 'Ride FREQ from 4.5 up to 7', 'The road opening out on to the sea.'),
      turn('arp.mode', 'Move ARPEGGIO to DOWN', 'The bounce turns over: high, low, high, low.'),
    ],
  },
  {
    id: 'sh101-curling-steps',
    name: 'Curling Steps',
    ref: 'The LFO’s triangle on the pitch of the arpeggio it clocks, so each note bends up and back once',
    artist: 'Exotica',
    tags: ['seq', 'arp', 'world'],
    level: 2,
    blurb: 'Every note of the run curls upwards and falls back, always by the same amount.',
    how: 'Vibrato is an LFO on the pitch at any speed you like. When that LFO is also the arpeggiator’s clock, it goes round exactly once in each note. So it is not vibrato any more but an ornament: a bend at the front of every note, as regular as the notes. VCO MOD says how far it bends.',
    bpm: 90,
    riff: beatRiff('E4+G4+A4+C5*4 D4+G4+A4+B4*4 C4+E4+G4+A4*4 B3+D#4+F#4+A4*4'),
    steps: [
      step(
        'Eighth notes',
        'mode',
        'ARPEGGIO on U&D at two notes to the beat: slow, so the curl can be heard.',
        {
          'arp.mode': 'up_down',
          'lfo.rate': clock(90, 2),
        }
      ),
      step(
        'Curl each one',
        'lfo',
        'The triangle on the pitch, with VCO MOD at 3.2: a little over a semitone.',
        { 'mod.waveform': 'triangle', 'vco.mod': 3.2 },
        'a bend at the start of every note.'
      ),
      step('A plucked reed', 'mixer', 'A narrow pulse with a little sub.', {
        'mix.saw': 0,
        'mix.pulse': 9,
        'vco.pw': 6,
        'vco.pwm_mode': 'man',
        'mix.sub': 3,
        'sub.wave': 'oct1_square',
      }),
      step('Let it fade', 'env', 'A decay longer than the note, and a gentle tail.', {
        'env.attack': 0,
        'env.decay': decay(0.6),
        'env.sustain': 2,
        'env.release': decay(0.45),
      }),
      step('Warm', 'filter', 'FREQ just above the middle.', {
        'vcf.freq': cutoff(1700),
        'vcf.res': 2.5,
        'vcf.env': 1.5,
        'vcf.kybd': 5,
      }),
    ],
    context: { 'vco.mod': 'In this sound: the size of the curl.' },
    tweaks: [
      turn('vco.mod', 'Raise VCO MOD to 5', 'Each note whoops.'),
      turn('mod.waveform', 'Turn WAVE FORM to SQUARE', 'The curl becomes a jump.'),
    ],
  },
  {
    id: 'sh101-gliding-ladder',
    name: 'Gliding Ladder',
    ref: 'PORTAMENTO on ON with the arpeggiator. AUTO will not do it, as the arpeggiator never joins two notes',
    artist: 'Psychedelic trance',
    tags: ['seq', 'arp', 'glide'],
    level: 2,
    blurb: 'A run with the corners worn off. It pours from note to note.',
    how: 'AUTO slides only when a new key goes down before the last is up. The arpeggiator always lets go first, half-way through each step, so on AUTO nothing happens however you hold the keys. ON does not ask: it slides to every note. A slide of about half a step’s length keeps the tune and rounds the corners.',
    bpm: 138,
    riff: beatRiff('E3+B3+E4+G4*4 C3+G3+C4+E4*4 D3+A3+D4+F#4*4 B2+F#3+B3+D4*4'),
    steps: [
      step('Wide steps', 'mode', 'ARPEGGIO on U&D in sixteenths, with the keys spread out.', {
        'arp.mode': 'up_down',
        'lfo.rate': clock(138, 4),
      }),
      step(
        'Pour',
        'glide',
        'The switch on ON, not AUTO, with a slide of a twentieth of a second.',
        { 'porta.mode': 'on', 'porta.time': glide(0.05) },
        'a liquid run with no hard edges.'
      ),
      step(
        'A wet filter',
        'filter',
        'RES up, FREQ low, and one swell from the LFO in every step.',
        {
          'mod.waveform': 'triangle',
          'vcf.mod': 4,
          'vcf.freq': cutoff(520),
          'vcf.res': 6.5,
          'vcf.env': 2,
          'vcf.kybd': 4,
        }
      ),
      step(
        'Keep it flowing',
        'env',
        'A decay to a middling sustain, with a tail to cover the gaps.',
        {
          'env.attack': 0,
          'env.decay': decay(0.15),
          'env.sustain': 4,
          'env.release': decay(0.25),
        }
      ),
      step('Saw and sub', 'mixer', 'Plenty for the filter to work on.', {
        'mix.saw': 8,
        'mix.pulse': 0,
        'mix.sub': 4,
        'sub.wave': 'oct1_square',
      }),
    ],
    context: { 'porta.mode': 'In this sound: ON. On AUTO the arpeggio has no slides at all.' },
    tweaks: [
      turn('porta.mode', 'Move the switch to AUTO', 'The corners come back at once.'),
      turn(
        'porta.time',
        'Raise PORTAMENTO to 3',
        'It pours so slowly that it never reaches a note.'
      ),
    ],
  },
  {
    id: 'sh101-zap-ladder',
    name: 'Ladder of Sparks',
    ref: 'A nearly whistling filter thrown down by the envelope on each step of an arpeggio',
    artist: 'Techno',
    tags: ['seq', 'arp', 'resonance'],
    level: 2,
    blurb: 'A run of small electric shocks, each one falling through the notes.',
    how: 'RES at 9 is just short of whistling, so when the envelope drops the filter you hear the peak fall as a chirp. With a very short decay the chirp is a spark. KYBD is down, so every spark falls from the same height whatever the note, and the run becomes half tune and half drum.',
    bpm: 132,
    riff: beatRiff('F3+G#3+C4*8 C#3+F3+G#3*4 D#3+G3+A#3*4'),
    steps: [
      step('Sixteenths, downwards', 'mode', 'ARPEGGIO on DOWN.', {
        'arp.mode': 'down',
        'lfo.rate': clock(132, 4),
      }),
      step(
        'Load the filter',
        'filter',
        'RES at 9, FREQ low, ENV high and KYBD at 0. A little of the LFO widens each fall.',
        {
          'vcf.res': 9,
          'vcf.freq': cutoff(240),
          'vcf.env': 6.5,
          'vcf.kybd': 0,
          'mod.waveform': 'triangle',
          'vcf.mod': 1.5,
        }
      ),
      step(
        'Discharge it',
        'env',
        'A very short decay with no sustain.',
        {
          'env.attack': 0,
          'env.decay': decay(0.09),
          'env.sustain': 0,
          'env.release': decay(0.06),
        },
        'a spark on each step.'
      ),
      step(
        'A wave underneath',
        'mixer',
        'Sawtooth, pulse and sub, all high: the resonance takes a good deal of them away.',
        {
          'mix.saw': 8,
          'mix.pulse': 7,
          'vco.pw': 4,
          'vco.pwm_mode': 'man',
          'mix.sub': 7,
          'sub.wave': 'oct1_square',
        }
      ),
    ],
    context: { 'env.decay': 'In this sound: the length of a spark. The song rides it.' },
    tweaks: [
      turn('env.decay', 'Ride D from 4 up to 6.5', 'Sparks drawing out into laser beams.'),
      turn('vcf.res', 'Lower RES to 4', 'The electricity is cut off.'),
    ],
  },
  {
    id: 'sh101-big-wheel',
    name: 'Big Wheel',
    ref: 'The sub-oscillator’s two-octave pulse under a swept arpeggio',
    artist: 'Krautrock',
    tags: ['seq', 'arp', 'pwm'],
    level: 1,
    blurb: 'A slow, heavy run with a deep shadow two octaves under every step.',
    how: 'The sub-oscillator follows the oscillator note for note, so it arpeggiates as well. Set to two octaves down it is far enough away to seem like a second instrument playing the same part very low. Slow notes give it time to be heard. The pulse is swept once in each, so every step seems to turn over.',
    bpm: 95,
    riff: beatRiff('G3+A#3+D4*4 D#3+G3+A#3*4 F3+A3+C4*4 D3+F#3+A3*4'),
    steps: [
      step('A slow turn', 'mode', 'ARPEGGIO on U&D with three notes to the beat.', {
        'arp.mode': 'up_down',
        'lfo.rate': clock(95, 3),
      }),
      step(
        'Two octaves of shadow',
        'mixer',
        'SUB OSC high, with its switch on the pulse two octaves down.',
        { 'mix.saw': 0, 'mix.pulse': 8, 'mix.sub': 8, 'sub.wave': 'oct2_pulse' },
        'the same run, very low, with a buzz.'
      ),
      step('Turn the wave over', 'osc', 'PULSE WIDTH on LFO, one sweep a note.', {
        'vco.pwm_mode': 'lfo',
        'vco.pw': 7.5,
      }),
      step('Heavy but not dark', 'filter', 'FREQ in the middle.', {
        'vcf.freq': cutoff(1100),
        'vcf.res': 2,
        'vcf.env': 2,
        'vcf.kybd': 5,
      }),
      step('Give each step its weight', 'env', 'A long decay and some tail.', {
        'env.attack': 0,
        'env.decay': decay(0.45),
        'env.sustain': 3,
        'env.release': decay(0.25),
      }),
    ],
    context: { 'sub.wave': 'In this sound: the shadow, two octaves down.' },
    tweaks: [
      turn(
        'sub.wave',
        'Move the SUB OSC switch to 1 octave down',
        'The shadow moves up close and loses its buzz.'
      ),
      turn('mix.sub', 'Lower SUB OSC to 0', 'The wheel lifts off the ground.'),
    ],
  },
  {
    id: 'sh101-shaker-ladder',
    name: 'Shaker in the Run',
    ref: 'Noise mixed into an arpeggio, so it carries its own percussion',
    artist: 'Balearic',
    tags: ['seq', 'arp', 'perc'],
    level: 2,
    blurb: 'A marimba and a shaker, played by the same hand at the same moment.',
    how: 'NOISE goes through the same filter and the same envelope as the oscillator, so it starts and stops with every note. Mixed at about half it does not sound like hiss, but like something being shaken in time. The LFO’s triangle opens the filter for an instant and the shaker is loudest there, just after the note begins.',
    bpm: 110,
    riff: beatRiff('E4+G#4+B4*4 C#4+E4+G#4*4 A3+C#4+E4*4 B3+D#4+F#4*4'),
    steps: [
      step('Sixteenths, up and down', 'mode', 'ARPEGGIO on U&D.', {
        'arp.mode': 'up_down',
        'lfo.rate': clock(110, 4),
      }),
      step('Wood', 'mixer', 'The square alone, for the hollow bar of a marimba.', {
        'mix.saw': 0,
        'mix.pulse': 8,
        'mix.sub': 0,
        'vco.pw': 0,
        'vco.pwm_mode': 'man',
      }),
      step('Strike it', 'env', 'A short decay to nothing.', {
        'env.attack': 0,
        'env.decay': decay(0.14),
        'env.sustain': 0,
        'env.release': decay(0.12),
      }),
      step(
        'Add the shaker',
        'mixer',
        'NOISE at 5, with the triangle opening the filter on every step.',
        {
          'mix.noise': 5,
          'mod.waveform': 'triangle',
          'vcf.mod': 4,
          'vcf.freq': cutoff(1300),
          'vcf.res': 2,
          'vcf.env': 2,
          'vcf.kybd': 5,
        },
        'a “tch” in every note.'
      ),
    ],
    context: { 'mix.noise': 'In this sound: how full the shaker is.' },
    tweaks: [
      turn('mix.noise', 'Raise NOISE to 9', 'The shaker takes over from the marimba.'),
      turn('mix.pulse', 'Lower PULSE to 0', 'Only the shaker is left, still keeping time.'),
    ],
  },
  {
    id: 'sh101-pinched-runs',
    name: 'Pinched Runs',
    ref: 'The envelope narrowing the pulse on every step of an arpeggio, with the LFO opening the filter',
    artist: 'Synthwave',
    tags: ['seq', 'arp', 'pwm'],
    level: 2,
    blurb: 'Each note starts as a pinch and opens into a tone, sixteen times a bar.',
    how: 'There are two movements in each step. The envelope has the pulse: thin at the start and square by the end. The LFO has the filter: open at the start and closed by the middle. One is the attack and the other is the breath. They cannot drift apart, as the LFO is what starts the envelope.',
    bpm: 98,
    riff: beatRiff('F#3+A3+C#4+E4*4 D3+F#3+A3+C#4*4 E3+G#3+B3+D4*4 C#3+E3+G#3+B3*4'),
    steps: [
      step('Four keys, sixteenths', 'mode', 'ARPEGGIO on UP.', {
        'arp.mode': 'up',
        'lfo.rate': clock(98, 4),
      }),
      step('Pinch', 'osc', 'PULSE WIDTH on ENV, near the top.', {
        'mix.saw': 0,
        'mix.pulse': 9,
        'mix.sub': 4,
        'sub.wave': 'oct1_square',
        'vco.pwm_mode': 'env',
        'vco.pw': 9.2,
      }),
      step(
        'Let go',
        'env',
        'A decay about as long as the step.',
        {
          'env.attack': 0,
          'env.decay': decay(0.18),
          'env.sustain': 1.5,
          'env.release': decay(0.15),
        },
        'a pinch, and then a round tail.'
      ),
      step('Breathe', 'lfo', 'The triangle on the filter.', {
        'mod.waveform': 'triangle',
        'vcf.mod': 4,
        'vcf.freq': cutoff(1100),
        'vcf.res': 2.5,
        'vcf.env': 0,
        'vcf.kybd': 5,
      }),
    ],
    context: { 'vco.pw': 'In this sound: how hard each note is pinched.' },
    tweaks: [
      turn('vco.pw', 'Lower PULSE WIDTH to 3', 'The pinch is gone and the run goes soft.'),
      turn('vcf.mod', 'Raise VCF MOD to 8', 'More breath than note.'),
    ],
  },
  {
    id: 'sh101-washed-out-run',
    name: 'Washed-Out Run',
    ref: 'A long release on an arpeggio, for a run that smears into one chord',
    artist: 'Ambient techno',
    tags: ['seq', 'arp', 'ambient'],
    level: 2,
    blurb: 'A run seen through a wet window.',
    how: 'One voice cannot let two notes ring together, so a long release does not give you a chord. It fills the gaps: each note holds on until the next one takes its place, and a slow attack takes away the edges between them. What is left is a surface with ripples in it. The LFO’s swell on the filter is the only thing marking time.',
    bpm: 98,
    riff: beatRiff('D4+E4+A4*8 B3+D4+G4*8'),
    steps: [
      step('Six to the beat', 'mode', 'ARPEGGIO on U&D, quick.', {
        'arp.mode': 'up_down',
        'lfo.rate': clock(98, 6),
      }),
      step(
        'Rub out the edges',
        'env',
        'A slight attack, full sustain and a release longer than any gap.',
        {
          'env.attack': attack(0.025),
          'env.decay': 0,
          'env.sustain': 10,
          'env.release': decay(1.2),
        },
        'notes running into one another like wet paint.'
      ),
      step('Mark the time', 'lfo', 'A small swell on the filter for each step.', {
        'mod.waveform': 'triangle',
        'vcf.mod': 2.5,
      }),
      step('A thin wave', 'mixer', 'A pulse, narrowed.', {
        'mix.saw': 0,
        'mix.pulse': 8,
        'mix.sub': 2,
        'sub.wave': 'oct1_square',
        'vco.pw': 5.5,
        'vco.pwm_mode': 'man',
      }),
      step('Rain on the glass', 'filter', 'FREQ in the middle.', {
        'vcf.freq': cutoff(1200),
        'vcf.res': 3,
        'vcf.env': 0,
        'vcf.kybd': 4,
      }),
    ],
    context: { 'env.release': 'In this sound: how wet the paint is.' },
    tweaks: [
      turn('env.attack', 'Lower A to 0', 'The window is wiped: every note has an edge.'),
      turn('vcf.freq', 'Ride FREQ from 4.5 up to 7.5', 'The weather clearing, very slowly.'),
    ],
  },
  {
    id: 'sh101-five-over-four',
    name: 'Five Keys, Four Beats',
    ref: 'Five held notes at four notes to the beat, so the run comes round in a new place each time',
    artist: 'Minimalism',
    tags: ['seq', 'arp', 'rhythm'],
    level: 3,
    blurb: 'The hand does not move, the drums do not move, and yet the tune keeps shifting.',
    how: 'Four keys in sixteenths repeat on every beat. Hold five and the run takes five sixteenths, so its lowest note falls one step later in each beat, and it is five beats before the two agree again. You have written a long pattern by holding one chord. Listen for the low note as it walks across the drum.',
    bpm: 126,
    riff: beatRiff('C3+G3+C4+D4+G4*16'),
    steps: [
      step(
        'Hold five',
        'mode',
        'ARPEGGIO on UP in sixteenths, and five keys down.',
        { 'arp.mode': 'up', 'lfo.rate': clock(126, 4) },
        'the low C arriving late, and later, and then on time.'
      ),
      step(
        'Make the low note plain',
        'filter',
        'KYBD low, so the bottom of the run stays as bright as the top.',
        {
          'vcf.freq': cutoff(1300),
          'vcf.res': 2.5,
          'vcf.env': 2.5,
          'vcf.kybd': 2,
          'mod.waveform': 'triangle',
          'vcf.mod': 1.5,
        }
      ),
      step('Mallets', 'env', 'A short decay with a small tail.', {
        'env.attack': 0,
        'env.decay': decay(0.17),
        'env.sustain': 0,
        'env.release': decay(0.14),
      }),
      step('Metal and wood', 'mixer', 'Pulse with a little sawtooth.', {
        'mix.saw': 3,
        'mix.pulse': 8,
        'mix.sub': 0,
        'vco.pw': 4,
        'vco.pwm_mode': 'man',
      }),
    ],
    context: {
      'arp.mode': 'In this sound: UP. On U&D five keys take eight steps, and the shifting stops.',
    },
    tweaks: [
      turn(
        'arp.mode',
        'Move ARPEGGIO to U&D',
        'Eight steps for each round, so it locks to the beat.'
      ),
      turn(
        'kbd.hold',
        'Turn HOLD on and add a sixth key',
        'Six against four, with both hands free.'
      ),
    ],
  },
  {
    id: 'sh101-three-over-two',
    name: 'Three Over Two',
    ref: 'An arpeggio with three notes to every two beats, crossing the drum',
    artist: 'Dub techno',
    tags: ['seq', 'arp', 'rhythm'],
    level: 3,
    blurb: 'Slow notes that lean across the beat and never stand on it for long.',
    how: 'LFO/CLK RATE is free to be any speed, and the useful ones are not only twos and fours. At three notes to two beats, one note in three lands on the beat and the others fall either side of it. Nothing is out of time: it comes round exactly every two beats. The long, soft notes make room for you to hear the crossing.',
    bpm: 120,
    riff: beatRiff('C4+D#4+G4+A#4*8 G#3+C4+D#4+G4*8'),
    steps: [
      step(
        'Three notes to two beats',
        'mode',
        'ARPEGGIO on UP, with LFO/CLK RATE at three cycles a second.',
        { 'arp.mode': 'up', 'lfo.rate': clock(120, 1.5) },
        'a slow run that leans on the drum.'
      ),
      step('Room between them', 'env', 'A gentle front, a long fall and a tail.', {
        'env.attack': attack(0.008),
        'env.decay': decay(0.5),
        'env.sustain': 2,
        'env.release': decay(0.6),
      }),
      step(
        'One long swell a note',
        'lfo',
        'The triangle on the filter, slow enough now to hear it open and shut.',
        {
          'mod.waveform': 'triangle',
          'vcf.mod': 5,
          'vcf.freq': cutoff(480),
          'vcf.res': 5,
          'vcf.env': 1,
          'vcf.kybd': 4,
        }
      ),
      step('A dark, full wave', 'mixer', 'Sawtooth, with the square below.', {
        'mix.saw': 8,
        'mix.pulse': 0,
        'mix.sub': 5,
        'sub.wave': 'oct1_square',
      }),
    ],
    context: { 'lfo.rate': 'In this sound: three against two. Neither the beat nor its half.' },
    tweaks: [
      turn(
        'lfo.rate',
        'Raise LFO/CLK RATE to 6.47',
        'The notes land on the beat, and the lean goes.'
      ),
      turn('vcf.mod', 'Ride VCF MOD from 2 up to 7.5', 'A murmur growing into a row of long wahs.'),
    ],
  },
  // ── Sequences ──
  {
    id: 'sh101-any-note-one-key',
    name: 'Any Note from One Key',
    ref: 'GATE OUT to EXT CLK IN with RANDOM on the pitch: one key, tapped, plays a new note each time',
    artist: 'Computer music',
    tags: ['seq', 'random', 'patch'],
    level: 2,
    blurb: 'One finger tapping one key, and a tune nobody has heard before.',
    how: 'Tap one key over and over. The cable clocks RANDOM each time the gate goes up, and VCO MOD sends the new value to the pitch. Your finger decides when and the machine decides what. It is not in any key, but it has a rhythm, and a rhythm is enough to make it sound meant.',
    bpm: 112,
    riff: line(
      'C4 . C4 C4',
      '. C4 . C4',
      'C4 . . C4',
      '. C4 C4 .',
      'C4 . C4 C4',
      '. C4 . .',
      'C4 C4 . C4',
      '. . C4 .'
    ),
    steps: [
      step('Blips', 'env', 'A short decay to nothing.', {
        'env.attack': 0,
        'env.decay': decay(0.13),
        'env.sustain': 0,
        'env.release': decay(0.1),
      }),
      {
        title: 'Draw a pitch with every tap',
        module: 'patch',
        why: 'GATE OUT into EXT CLK IN, with RANDOM on the pitch and VCO MOD high.',
        set: { 'mod.waveform': 'random', 'vco.mod': 7.5 },
        cables: [['j.gate_out', 'j.ext_clk']],
        listen: 'one key giving a different note each time.',
      },
      step('A small, clean wave', 'mixer', 'The square with a touch of the sub.', {
        'mix.saw': 0,
        'mix.pulse': 9,
        'mix.sub': 3,
        'sub.wave': 'oct1_square',
        'vco.pw': 0,
        'vco.pwm_mode': 'man',
      }),
      step('Glass beads', 'filter', 'FREQ above the middle with RES to make each one ring.', {
        'vcf.freq': cutoff(1500),
        'vcf.res': 5,
        'vcf.env': 2,
        'vcf.kybd': 0,
      }),
    ],
    context: { 'vco.mod': 'In this sound: how far a tap may throw the note. The song rides it.' },
    tweaks: [
      turn(
        'vco.mod',
        'Ride VCO MOD from 3 up to 9',
        'A mutter in a small room, then a fight in a large one.'
      ),
      turn('vco.mod', 'Lower VCO MOD to 0', 'Morse code.'),
    ],
  },
  {
    id: 'sh101-thinking-computer',
    name: 'The Computer Is Thinking',
    ref: 'RANDOM on the pitch of one held key: the bubbling of film and television computers',
    artist: 'Science fiction',
    tags: ['seq', 'random', 'fx'],
    level: 1,
    blurb: 'Hold any key and it works something out, very busily.',
    how: 'RANDOM is a wave made of steps: the LFO picks a value, keeps it for one cycle and picks another. On the pitch, with one key held, that is a stream of notes from nowhere. No envelope is needed, so the VCA is on GATE. It is the whole recipe of a science fiction computer, and it takes three sliders.',
    bpm: 120,
    riff: line(
      'C4:15 . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      'G4:7 . . .',
      '. . . .',
      'C5:7 . . .',
      '. . . .'
    ),
    steps: [
      step(
        'Pick notes from nowhere',
        'lfo',
        'WAVE FORM on RANDOM, quick, with VCO MOD high.',
        { 'mod.waveform': 'random', 'lfo.rate': lfo(12), 'vco.mod': 8 },
        'a stream of bleeps with no gaps.'
      ),
      step('Leave the key in charge', 'amp', 'VCA on GATE: it thinks for as long as you hold it.', {
        'vca.mode': 'gate',
      }),
      step('A clean bleep', 'mixer', 'The square and nothing else.', {
        'mix.saw': 0,
        'mix.sub': 0,
        'mix.pulse': 8,
        'vco.pw': 0,
        'vco.pwm_mode': 'man',
      }),
      step('Round it', 'filter', 'FREQ just over the middle.', {
        'vcf.freq': cutoff(2000),
        'vcf.res': 2,
        'vcf.env': 0,
        'vcf.kybd': 4,
      }),
    ],
    context: { 'lfo.rate': 'In this sound: how hard it is thinking.' },
    tweaks: [
      turn('lfo.rate', 'Lower LFO/CLK RATE to 5', 'It has nearly got it.'),
      turn('vco.mod', 'Lower VCO MOD to 4', 'A smaller problem.'),
    ],
  },
  {
    id: 'sh101-berlin-lines',
    name: 'Night Train Sequence',
    ref: 'The long, slowly changing sequences of 1970s Berlin, eight notes that go round for minutes',
    artist: 'Berlin school',
    tags: ['seq', '70s', 'hypnotic'],
    level: 2,
    blurb: 'Eight notes, round and round, and one hand on the filter.',
    how: 'The notes hardly change, so the listener starts to hear everything else. FREQ goes up and the line comes forward. D gets longer and the notes begin to touch. The pattern is only there to be coloured. RES is high enough to ring but not to squeal, so that the hand on FREQ can be heard doing it.',
    bpm: 116,
    riff: line(
      'D3 D3 A3 D3',
      'F3 D3 C4 A3',
      'D3 D3 A3 D3',
      'F3 E3 G3 A3',
      'D3 D3 A3 D3',
      'F3 D3 C4 A3',
      'D3 D4 A3 F3',
      'E3 G3 C3 E3'
    ),
    steps: [
      step('A sawtooth with a floor', 'mixer', 'SAW, and the square an octave below.', {
        'mix.saw': 8,
        'mix.sub': 5,
        'mix.pulse': 0,
        'sub.wave': 'oct1_square',
      }),
      step('Ring, not squeal', 'filter', 'FREQ low, RES in the middle and a firm push.', {
        'vcf.freq': cutoff(320),
        'vcf.res': 5.5,
        'vcf.env': 4.5,
        'vcf.kybd': 4,
      }),
      step(
        'Eight equal notes',
        'env',
        'A decay just shorter than the step.',
        {
          'env.attack': 0,
          'env.decay': decay(0.17),
          'env.sustain': 0,
          'env.release': decay(0.12),
        },
        'a line like wheels over rail joints.'
      ),
    ],
    context: { 'vcf.freq': 'In this sound: the only thing that travels. The song rides it.' },
    tweaks: [
      turn(
        'vcf.freq',
        'Ride FREQ from 4 up to 7.5 as slowly as you can bear',
        'The train coming out of the tunnel.'
      ),
      turn('env.decay', 'Raise D to 7', 'The joints smooth out into a hum.'),
    ],
  },
  {
    id: 'sh101-peak-hour',
    name: 'Peak Hour Line',
    ref: 'The hard, resonant sequences of 1990s warehouse techno, with slides where the keys overlap',
    artist: 'Warehouse techno',
    tags: ['seq', 'glide', '90s'],
    level: 2,
    blurb: 'A few notes, over and over, with a whip-crack where two of them join.',
    how: 'Most of this line is one note. The interest is in the two or three places where a key is pressed before the last is released, and AUTO cracks the pitch across an octave. Since those joins always come in the same spots, they become the hook. RES is high enough for the crack to whistle.',
    bpm: 135,
    riff: line(
      'G3 G3 . G3',
      'G3^ G4 . G3',
      'G3 . G3 A#3',
      '. G3 F4^ G3',
      'G3 G3 . G3',
      'G3^ G4 . G3',
      'C4 . A#3 G3',
      '. F3 F3^ D4'
    ),
    steps: [
      step(
        'A hard edge',
        'mixer',
        'Sawtooth and pulse together, well up, with the sub to stand on.',
        {
          'mix.saw': 10,
          'mix.pulse': 9,
          'mix.sub': 5,
          'sub.wave': 'oct1_square',
          'vco.pw': 4,
          'vco.pwm_mode': 'man',
        }
      ),
      step('Load it with resonance', 'filter', 'RES at 8 and a long throw.', {
        'vcf.freq': cutoff(360),
        'vcf.res': 8,
        'vcf.env': 5,
        'vcf.kybd': 3,
      }),
      step('Tight', 'env', 'A short decay, no sustain.', {
        'env.attack': 0,
        'env.decay': decay(0.14),
        'env.sustain': 0,
        'env.release': decay(0.1),
      }),
      step(
        'Crack the whip',
        'glide',
        'AUTO at four hundredths of a second.',
        { 'porta.mode': 'auto', 'porta.time': glide(0.04) },
        'an octave snapping past where two notes join.'
      ),
    ],
    context: { 'porta.mode': 'In this sound: AUTO. The joins are the hook.' },
    tweaks: [
      turn(
        'porta.mode',
        'Move the switch to OFF',
        'The hook goes, though every note is still there.'
      ),
      turn('env.decay', 'Raise D to 6.8', 'The line opens up and starts to shout.'),
    ],
  },
  {
    id: 'sh101-pebbles',
    name: 'Pebbles',
    ref: 'Tiny clicks and blips, each with its own tone, for minimal techno',
    artist: 'Minimal techno',
    tags: ['seq', 'random', 'techno'],
    level: 2,
    blurb: 'Small stones dropped on a table one at a time. No two ring alike.',
    how: 'At this length a note is hardly a note, more a knock with a colour. So the colour is all there is to hear, and the cable gives a new one to each. KYBD is up, so the pitch you play still counts for something: higher keys are smaller pebbles. Leave plenty of gaps.',
    bpm: 125,
    riff: line(
      'D4 . . A4',
      '. . F4 .',
      '. C5 . .',
      'D4 . . D5',
      '. . A4 .',
      'F4 . . C4',
      '. . D4 .',
      '. G4 . E4'
    ),
    steps: [
      step(
        'Very short',
        'env',
        'A decay of less than a tenth of a second.',
        {
          'env.attack': 0,
          'env.decay': decay(0.07),
          'env.sustain': 0,
          'env.release': decay(0.04),
        },
        'knocks more than notes.'
      ),
      {
        title: 'A new stone each time',
        module: 'patch',
        why: 'GATE OUT into EXT CLK IN, and RANDOM well into the filter.',
        set: { 'mod.waveform': 'random', 'vcf.mod': 6 },
        cables: [['j.gate_out', 'j.ext_clk']],
      },
      step(
        'Make them ring',
        'filter',
        'RES at 8, so what is left of each note has a pitch of its own.',
        {
          'vcf.freq': cutoff(1500),
          'vcf.res': 8,
          'vcf.env': 3,
          'vcf.kybd': 7,
        }
      ),
      step('Stone', 'mixer', 'The square, a little noise for grit, and no sawtooth.', {
        'mix.saw': 0,
        'mix.pulse': 10,
        'mix.sub': 0,
        'mix.noise': 3,
        'vco.pw': 0,
        'vco.pwm_mode': 'man',
      }),
    ],
    context: { 'env.decay': 'In this sound: how hard the table is.' },
    tweaks: [
      turn('env.decay', 'Raise D to 5.5', 'The stones turn into bells.'),
      turn('vcf.mod', 'Lower VCF MOD to 0', 'The same pebble, dropped again and again.'),
    ],
  },
  {
    id: 'sh101-ratchet',
    name: 'Ratchet',
    ref: 'The LFO striking the envelope faster than the notes change, for a rattle inside a sequence',
    artist: 'Modular techno',
    tags: ['seq', 'rhythm', 'techno'],
    level: 2,
    blurb: 'Slow notes that rattle, and a few quick ones that slip between the teeth.',
    how: 'A ratchet is one step of a sequence struck several times. With the trigger switch on LFO every held key does it, and how long you hold decides how many strikes you get: a long note rattles and a short one clicks once. The rhythm of the tune and the rhythm of the rattle are played by the same finger.',
    bpm: 130,
    riff: line(
      'E3:3.5 . . .',
      'E3 . G3 .',
      'B3:3.5 . . .',
      'A3 . E3 .',
      'D3:3.5 . . .',
      'D3 . F#3 .',
      'A3:1.5 . G3:1.5 .',
      'F#3 . D3 .'
    ),
    steps: [
      step(
        'Eight strikes to the beat',
        'env',
        'The trigger switch on LFO and the rate well up.',
        { 'env.trigger': 'lfo', 'lfo.rate': clock(130, 8) },
        'long notes rattling and short ones clicking.'
      ),
      step('Teeth', 'env', 'A very short decay.', {
        'env.attack': 0,
        'env.decay': decay(0.045),
        'env.sustain': 0,
        'env.release': decay(0.04),
      }),
      step('Metal', 'mixer', 'A narrow pulse with the sub’s buzz.', {
        'mix.saw': 5,
        'mix.pulse': 8,
        'vco.pw': 6,
        'vco.pwm_mode': 'man',
        'mix.sub': 6,
        'sub.wave': 'oct2_pulse',
      }),
      step('Oil', 'filter', 'FREQ in the lower middle and a firm push on each tooth.', {
        'vcf.freq': cutoff(430),
        'vcf.res': 5,
        'vcf.env': 5,
        'vcf.kybd': 4,
      }),
    ],
    context: { 'lfo.rate': 'In this sound: the number of teeth on the wheel.' },
    tweaks: [
      turn(
        'lfo.rate',
        'Lower LFO/CLK RATE to 8.53',
        'Six teeth to the beat: the ratchet goes round in threes.'
      ),
      turn('env.decay', 'Raise D to 5.5', 'The teeth wear down and the rattle blurs.'),
    ],
  },
  {
    id: 'sh101-threes-in-the-filter',
    name: 'Threes in the Filter',
    ref: 'A filter swept every three sixteenths under a sequence in fours',
    artist: 'Progressive house',
    tags: ['seq', 'rhythm', 'hypnotic'],
    level: 3,
    blurb:
      'The notes count in four and the filter counts in three, and they agree once in every three beats.',
    how: 'The sequence is even sixteenths with no accents at all. The LFO opens the filter once every three of them, so every third note is bright, and that is the rhythm you hear. Because three does not go into sixteen, the bright notes fall in new places in each bar. One line now carries two.',
    bpm: 128,
    riff: line(
      'A3 A3 A3 A3',
      'A3 A3 A3 A3',
      'A3 A3 A3 A3',
      'A3 A3 A3 A3',
      'F3 F3 F3 F3',
      'F3 F3 F3 F3',
      'G3 G3 G3 G3',
      'G3 G3 G3 G3'
    ),
    steps: [
      step('Even notes', 'env', 'A short decay, the same for all.', {
        'env.attack': 0,
        'env.decay': decay(0.12),
        'env.sustain': 1,
        'env.release': decay(0.08),
      }),
      step(
        'Open the filter every third note',
        'lfo',
        'The triangle on the filter, with four sweeps to every three beats.',
        { 'mod.waveform': 'triangle', 'lfo.rate': clock(128, 4 / 3), 'vcf.mod': 6 },
        'one bright note in every three.'
      ),
      step(
        'Set the dark ones low',
        'filter',
        'FREQ low and RES up, so only the top of the sweep is bright.',
        {
          'vcf.freq': cutoff(420),
          'vcf.res': 5,
          'vcf.env': 1.5,
          'vcf.kybd': 3,
        }
      ),
      step('A wave worth opening', 'mixer', 'Sawtooth with a sub.', {
        'mix.saw': 9,
        'mix.sub': 4,
        'mix.pulse': 0,
        'sub.wave': 'oct1_square',
      }),
    ],
    context: { 'lfo.rate': 'In this sound: three sixteenths. The notes themselves are plain.' },
    tweaks: [
      turn('lfo.rate', 'Lower LFO/CLK RATE to 5.4', 'One sweep a beat: tidy, and much duller.'),
      turn('vcf.mod', 'Lower VCF MOD to 0', 'All that is left is one note, repeated.'),
    ],
  },
  {
    id: 'sh101-slides-for-accents',
    name: 'Slides for Accents',
    ref: 'A sequence whose stresses are made by joining notes, since this keyboard cannot feel a harder touch',
    artist: 'Tech house',
    tags: ['seq', 'glide', 'groove'],
    level: 2,
    blurb: 'All the notes are equally loud. The groove is in which ones lean on the next.',
    how: 'The SH-101’s keys do not know how hard you play, so you cannot accent a note by hitting it. Joining does the job. On AUTO a joined note slides, and with the trigger on GATE it is not struck again either, so it arrives as a smooth fall after a hard one. Strong, weak, strong, weak, and all of it from how long you hold.',
    bpm: 127,
    riff: line(
      'C3^ D#3 . C3',
      '. G3^ F3 .',
      'C3^ D#3 . A#2',
      '. C3 . .',
      'C3^ D#3 . C3',
      '. A#3^ G3 .',
      'F3^ D#3 . C3',
      '. A#2^ B2 .'
    ),
    steps: [
      step('A firm little wave', 'mixer', 'A square with some saw.', {
        'mix.saw': 5,
        'mix.pulse': 8,
        'vco.pw': 1.5,
        'vco.pwm_mode': 'man',
        'mix.sub': 4,
        'sub.wave': 'oct1_square',
      }),
      step(
        'Strike once for each phrase',
        'env',
        'The trigger on GATE: a joined note gets what is left of the one before.',
        {
          'env.trigger': 'gate',
          'env.attack': 0,
          'env.decay': decay(0.22),
          'env.sustain': 1,
          'env.release': decay(0.07),
        },
        'strong, weak; strong, weak.'
      ),
      step(
        'Bright when struck',
        'filter',
        'ENV high, so a struck note is bright and a joined one is dull.',
        {
          'vcf.freq': cutoff(380),
          'vcf.res': 4.5,
          'vcf.env': 5,
          'vcf.kybd': 4,
        }
      ),
      step('Lean', 'glide', 'AUTO, about five hundredths of a second.', {
        'porta.mode': 'auto',
        'porta.time': glide(0.05),
      }),
    ],
    context: { 'env.trigger': 'In this sound: GATE, so the notes you join are the weak ones.' },
    tweaks: [
      turn(
        'env.trigger',
        'Move the switch to GATE + TRIG',
        'Every note is strong, and the groove lies down flat.'
      ),
      turn('porta.time', 'Raise PORTAMENTO to 2', 'The leaning notes begin to stagger.'),
    ],
  },
  {
    id: 'sh101-reed-clock',
    name: 'Clockwork Reeds',
    ref: 'A sequence whose tone comes from the envelope narrowing the pulse, and not from the filter',
    artist: 'Electropop',
    tags: ['seq', 'pwm', '80s'],
    level: 1,
    blurb: 'A neat little machine with a reed in it.',
    how: 'In most sequences the filter opens and closes on every note. Here it stands still and the wave does the moving: thin at first, then hollow. The result is lighter and drier than a filter’s “ow”, and it stays clear when a bass is playing under it.',
    bpm: 119,
    riff: line(
      'G4 . D4 G4',
      '. A#4 . D4',
      'F4 . D4 F4',
      '. A4 . C5',
      'D#4 . A#3 D#4',
      '. G4 . A#3',
      'F4 . C4 F4',
      '. A4 . F#4'
    ),
    steps: [
      step(
        'Put the pulse on the envelope',
        'osc',
        'The switch on ENV, with PULSE WIDTH near the top and no other wave.',
        {
          'mix.saw': 0,
          'mix.sub': 0,
          'mix.pulse': 9,
          'vco.pwm_mode': 'env',
          'vco.pw': 9,
        }
      ),
      step(
        'Tick',
        'env',
        'A decay of a sixth of a second to nothing.',
        {
          'env.attack': 0,
          'env.decay': decay(0.17),
          'env.sustain': 0,
          'env.release': decay(0.12),
        },
        'a reedy tick, then a hollow tock.'
      ),
      step('Leave the filter still', 'filter', 'FREQ high, ENV at 0.', {
        'vcf.freq': cutoff(3200),
        'vcf.res': 1,
        'vcf.env': 0,
        'vcf.kybd': 5,
      }),
    ],
    context: { 'vco.pw': 'In this sound: how much reed there is in the clock.' },
    tweaks: [
      turn('vco.pwm_mode', 'Move the switch to LFO', 'The reed stops ticking and starts to swim.'),
      turn('env.decay', 'Raise D to 7', 'The clock needs winding: each tick lasts longer.'),
    ],
  },
];
