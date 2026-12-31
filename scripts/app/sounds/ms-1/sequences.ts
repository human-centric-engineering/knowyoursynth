/**
 * The MS-1's arpeggios and sequences (`f-library-blueprint` t-521). Its arpeggiator runs at TEMPO, in sixteenths, so
 * the LFO is free to go at any speed of its own, which an SH-101's never is; and four of its orders cover two octaves.
 * The LFO is not tied to the beat either, so no lesson here says where in the bar it turns. Their songs are in
 * `songs.ts`, their effects in `effects.ts`.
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
import { step, turn } from '@/scripts/app/sounds/sh-101/kit';

export const SEQUENCES: SoundSpec[] = [
  // ── Over two octaves ──
  {
    id: 'ms1-three-keys-six-notes',
    name: 'Three Keys, Six Notes',
    ref: 'The arpeggiator’s fifth order: up through the keys you hold, then up again an octave higher',
    artist: 'Synthwave',
    tags: ['seq', 'arp', '80s'],
    level: 1,
    blurb: 'Hold three keys and get six notes. The other three are free.',
    how: 'With ARP on, the MS-1 plays the keys you hold one after another. STEP ► picks the order, and in the fifth it carries on into the octave above before it starts again. So a small chord makes a long climb. Six notes do not fit evenly into a beat of four, and that is a good thing: the top of the climb keeps landing somewhere new.',
    bpm: 108,
    riff: beatRiff('A3+C4+E4*4 F3+A3+C4*4 D3+F3+A3*4 E3+G#3+B3*4'),
    steps: [
      step(
        'Turn it on and choose the order',
        'mode',
        'ARP pressed once, then STEP ► until lamp 5 lights. TEMPO is the speed, in sixteenths.',
        arp('up_2_plus_1oct', 108),
        'three keys climbing through two octaves.'
      ),
      step('Two waves', 'mixer', 'Sawtooth and pulse.', {
        ...mix({ saw: 6, pulse: 7 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 2,
      }),
      step('Short steps', 'env', 'A quick decay with a little tail.', adsr(0, 0.2, 1, 0.18)),
      step(
        'A soft top',
        'filter',
        'Half-open, with the envelope giving each step a front.',
        vcf(700, 3, 3, 5)
      ),
    ],
    context: { 'arp.order': 'In this sound: up over two octaves, the fifth lamp.' },
    tweaks: [
      turn(
        'arp.order',
        'Press STEP ► until lamp 1 lights',
        'The same keys over one octave: half the climb.'
      ),
      turn('vcf.freq', 'Raise FREQ slowly to 8', 'The sun coming up over the motorway.'),
    ],
  },
  {
    id: 'ms1-waterfall',
    name: 'Waterfall',
    ref: 'The sixth order, down over two octaves, on a triangle with a long release',
    artist: 'Ambient',
    tags: ['seq', 'arp', 'triangle'],
    level: 1,
    blurb: 'It is always falling, and it never gets to the bottom.',
    how: 'The sixth order starts at the top of the octave above and comes down through both. As soon as it lands it is at the top again. The triangle has soft edges, and with a long release each note is still sounding when the next begins to speak over it. One voice can only hold one pitch, so what you hear ringing is the envelope never quite closing.',
    bpm: 92,
    riff: beatRiff('D4+F#4+A4+C#5*8 G3+B3+D4+F#4*8'),
    steps: [
      step(
        'Downwards',
        'mode',
        'ARP on, and STEP ► until lamp 6 lights.',
        arp('down_2_plus_1oct', 92),
        'four keys falling through two octaves.'
      ),
      step('Soft water', 'mixer', 'The triangle, with a very little pulse to catch the light.', {
        ...mix({ tri: 9, pulse: 2 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 6,
      }),
      step(
        'No hard landings',
        'env',
        'A slightly soft start and a long release.',
        adsr(0.008, 0.4, 5, 0.6)
      ),
      step(
        'Take the glare off',
        'filter',
        'FREQ above the middle, following the keys a little.',
        vcf(2600, 1, 0, 4)
      ),
    ],
    context: { 'env.release': 'In this sound: how much water there is.' },
    tweaks: [
      turn('env.release', 'Lower R to 2', 'Drips in place of a fall.'),
      turn('arp.order', 'Press STEP ► until lamp 5 lights', 'The water runs uphill.'),
    ],
  },
  {
    id: 'ms1-two-fingers',
    name: 'Two Fingers',
    ref: 'Two keys a fifth apart, spread over two octaves by the arpeggiator',
    artist: 'Horror film scores',
    tags: ['seq', 'arp', 'dark'],
    level: 1,
    blurb: 'Two fingers and something is coming up the stairs.',
    how: 'You do not need a chord to feed an arpeggiator. Two keys over two octaves make a figure of four notes, which fits the beat exactly and says neither major nor minor. That is why it sounds uneasy: the ear is waiting to be told. Move one finger by a semitone and the whole pattern goes cold.',
    bpm: 116,
    riff: beatRiff('C3+G3*8 C3+G#3*4 B2+G3*4'),
    steps: [
      step(
        'Four steps a beat',
        'mode',
        'ARP on, lamp 5.',
        arp('up_2_plus_1oct', 116),
        'one small figure, round and round.'
      ),
      step('A cold, thin wave', 'mixer', 'A narrow pulse with the sub square.', {
        ...mix({ pulse: 9, sub: 4 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 6,
        'sub.wave': 'oct1_square',
      }),
      step('Stiff steps', 'env', 'Even, and cut short.', adsr(0, 0.13, 2, 0.06)),
      step(
        'Bad light',
        'filter',
        'Some RES, and ENV for a knock on each step.',
        vcf(420, 5, 3.5, 3)
      ),
    ],
    context: { 'vcf.freq': 'In this sound: how close it is. The song brings it nearer.' },
    tweaks: [
      turn('vcf.freq', 'Ride FREQ from 4 up to 7', 'It has reached the landing.'),
      turn(
        'arp.order',
        'Press STEP ► until lamp 4 lights',
        'Two notes in no order. Worse, somehow.'
      ),
    ],
  },
  {
    id: 'ms1-down-to-the-cellar',
    name: 'Down to the Cellar',
    ref: 'The eighth order: down over two octaves, ending an octave below the keys',
    artist: 'Darkwave',
    tags: ['seq', 'arp', 'dark'],
    level: 2,
    blurb: 'Your hand is in the middle of the keyboard. The bass is not.',
    how: 'The last two orders reach below your hand and not above it. Each time round, the eighth plays your keys as they are and then again an octave lower. A chord in a comfortable place becomes its own bass line. With KYBD part-way up, the filter closes a little as the notes go down, so the cellar is darker than the stairs.',
    bpm: 120,
    riff: beatRiff('E3+G3+B3+D4*8 C3+E3+G3+B3*8'),
    steps: [
      step(
        'Down and under',
        'mode',
        'ARP on, and STEP ► until lamp 8 lights.',
        arp('down_3_minus_1oct', 120),
        'eight notes down from four keys, to an octave below the lowest.'
      ),
      step('Heavier at the bottom', 'mixer', 'Sawtooth with a sub.', {
        ...mix({ saw: 8, sub: 5 }),
        'sub.wave': 'oct1_square',
      }),
      step('Darker at the bottom', 'filter', 'KYBD at 7, with FREQ low.', vcf(300, 4.5, 3, 7)),
      step('Damp walls', 'env', 'Short, with a little ring.', adsr(0, 0.18, 1, 0.16)),
    ],
    context: { 'vcf.kybd': 'In this sound: how much darker the cellar is than the stairs.' },
    tweaks: [
      turn('vcf.kybd', 'Lower KYBD to 0', 'The lights are the same on every step.'),
      turn('vcf.env', 'Ride ENV from 1.5 up to 6', 'Someone is running down.'),
    ],
  },
  {
    id: 'ms1-change-the-order',
    name: 'Change the Order',
    ref: 'One latched chord, with STEP ► pressed as it plays',
    artist: 'Space disco',
    tags: ['seq', 'arp', 'latch'],
    level: 2,
    blurb: 'The chord hardly moves. The path through it does.',
    how: 'A second press of ARP latches it, so the notes go on with both hands off the keys. That leaves a hand free for STEP ►, which goes round the eight orders. Each press sends the same few keys along another road: up, down, both, anywhere, and then the four that cover two octaves. It is a way to write a tune by changing one thing that is not a note.',
    bpm: 118,
    riff: beatRiff('F3+G#3+C4+D#4*8 F3+A#3+C#4+F4*8'),
    steps: [
      step(
        'Latch it',
        'mode',
        'ARP pressed twice. Play a chord, let go, and it carries on. It starts on lamp 1, up.',
        arp('up_1', 118, 'latched'),
        'the notes going on without you.'
      ),
      step('A round pulse', 'mixer', 'Pulse and triangle.', {
        ...mix({ pulse: 7, tri: 7 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 3,
      }),
      step('Bounce', 'env', 'A medium decay.', adsr(0, 0.22, 0.5, 0.15)),
      step(
        'Let each road be heard',
        'filter',
        'Open enough for the high notes, with RES to make them glint.',
        vcf(900, 4.5, 2.5, 6)
      ),
    ],
    context: { 'arp.order': 'In this sound: what the song plays. It is changed once a bar.' },
    tweaks: [
      turn('arp.order', 'Press STEP ► once every bar', 'Eight different patterns from one chord.'),
      turn('vcf.res', 'Raise RES to 7.5', 'The high steps start to chime.'),
    ],
  },
  // ── In no order ──
  {
    id: 'ms1-shuffle-the-chord',
    name: 'Shuffle the Chord',
    ref: 'The random order over a pulse that the LFO sweeps in its own time',
    artist: 'Downtempo',
    tags: ['seq', 'arp', 'random'],
    level: 1,
    blurb: 'The right notes, dealt out like cards.',
    how: 'In the fourth order the arpeggiator picks from your keys at random. It can only choose notes you are holding, so nothing it does can be wrong. Meanwhile the LFO is sweeping the pulse width about once every three seconds. On an SH-101 the LFO is the arpeggiator’s clock and could not go so slowly. Here the two know nothing about each other, so the pattern never comes round the same way twice.',
    bpm: 94,
    riff: beatRiff('G3+A#3+D4+F4*8 D#3+G3+A#3+D4*8'),
    steps: [
      step(
        'Deal the cards',
        'mode',
        'ARP on, and STEP ► until lamp 4 lights.',
        arp('random', 94),
        'the chord in a new order every time.'
      ),
      step(
        'Only the pulse',
        'mixer',
        'With a little triangle for body.',
        mix({ pulse: 9, tri: 4 })
      ),
      step(
        'A slow sweep of its own',
        'osc',
        'PULSE WIDTH on LFO, with the LFO far slower than the notes.',
        { 'vco.pwm_mode': 'lfo', 'vco.pw': 8, ...lfoAt(0.35) },
        'the tone of the whole run leaning one way, then the other.'
      ),
      step('Soft hands', 'env', 'A medium decay with some release.', adsr(0.003, 0.25, 1, 0.3)),
      step('Lamp light', 'filter', 'FREQ in the middle.', vcf(1300, 2, 1.5, 5)),
    ],
    context: { 'arp.order': 'In this sound: random. Only the notes you hold are in the pack.' },
    tweaks: [
      turn('arp.order', 'Press STEP ► until lamp 3 lights', 'The same cards, in a neat order.'),
      turn('vco.pw', 'Lower PULSE WIDTH to 0', 'The sweep stops, and the shuffle is all there is.'),
    ],
  },
  {
    id: 'ms1-garden-chimes',
    name: 'Chimes in the Garden',
    ref: 'Wind chimes: a few tuned tubes, struck in whatever order the wind likes',
    artist: 'New age',
    tags: ['seq', 'arp', 'chimes'],
    level: 1,
    blurb: 'A few pipes on a string, and enough of a breeze.',
    how: 'Wind chimes are tuned so that any two sound well together, because the maker cannot know which the wind will knock. That is the same bargain as the random order: choose the notes with care, then give up control. The filter is whistling on its own, following the keys, so each step is close to a pure tone with a small tap from the pulse at the front.',
    bpm: 66,
    riff: beatRiff('D4+E4+A4+B4+D5*8 C4+E4+G4+B4+D5*8'),
    steps: [
      step(
        'The breeze',
        'mode',
        'ARP on, lamp 4, and TEMPO slow.',
        arp('random', 66),
        'five notes in no order.'
      ),
      step(
        'Metal tubes',
        'filter',
        'RES at 10 makes the filter sing, and KYBD at 10 tunes it to the keys. FREQ sets which octave.',
        { ...vcf(520, 10, 0, 10), 'vcf.freq': harmonic(2) }
      ),
      step('The tap', 'mixer', 'A little pulse to set it ringing.', {
        ...mix({ pulse: 2 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 7,
      }),
      step('Let them ring', 'env', 'No sustain and a long fade.', adsr(0, 0.9, 0, 0.9)),
    ],
    context: { 'env.release': 'In this sound: how long each tube rings.' },
    tweaks: [
      turn('env.release', 'Lower R to 3', 'Someone is holding the tubes.'),
      turn('seq.tempo', 'Raise TEMPO to 6.5', 'A storm.'),
    ],
  },
  {
    id: 'ms1-grinder-sparks',
    name: 'Sparks from the Grinder',
    ref: 'The random order through a filter shaken by the sub: each key has its own kind of spark',
    artist: 'Industrial techno',
    tags: ['seq', 'arp', 'fm'],
    level: 3,
    blurb: 'Metal on a wheel, and the notes flying off anywhere.',
    how: 'FM SOURCE follows the note, so every key in the chord shakes the filter at its own speed. KYBD is at 0, so the cutoff does not follow. The two are at a different distance for each key, and that makes each a different sort of rasp. Put them in random order and you get a pattern of tones as well as notes, though you have written neither.',
    bpm: 132,
    riff: beatRiff('E2+B2+D3+G3*8 F2+C3+D#3+G#3*8'),
    steps: [
      step('Anywhere', 'mode', 'ARP on, lamp 4.', arp('random', 132)),
      step('Hard metal', 'mixer', 'Sawtooth and pulse.', {
        ...mix({ saw: 8, pulse: 7 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 5,
      }),
      step(
        'Sparks',
        'mod',
        'FM SOURCE on the square two octaves down.',
        fm('sub2', 7),
        'a different rasp on each of the four keys.'
      ),
      step('The wheel stays put', 'filter', 'KYBD at 0 and RES up.', vcf(520, 6.5, 2, 0)),
      step('Gone at once', 'env', 'Very short.', adsr(0, 0.1, 0, 0.05)),
    ],
    context: {
      'vcf.fm_amount':
        'In this sound: how hard the metal is pressed to the wheel. The song leans on it.',
    },
    tweaks: [
      turn('vcf.fm_amount', 'Ride FM AMOUNT from 2 up to 9', 'From a polish to a cut.'),
      turn(
        'vcf.kybd',
        'Raise KYBD to 10',
        'All four keys make the same spark at different heights.'
      ),
    ],
  },
  // ── The LFO on its own time ──
  {
    id: 'ms1-music-at-sea',
    name: 'Music Box at Sea',
    ref: 'Vibrato over an arpeggio, which needs an LFO that is not also the clock',
    artist: 'Dream pop',
    tags: ['seq', 'arp', 'vibrato'],
    level: 1,
    blurb: 'A music box in a cabin, on a night with a bit of a swell.',
    how: 'An SH-101 steps its arpeggio with the LFO, so anything the LFO bends is bent in the same way on every note. Here TEMPO steps the notes and the LFO is left over. Give it a slow, shallow turn on the pitch and the whole run rises and falls across several notes, like a tune heard on a ship. No single note sounds out of tune. The sea does.',
    bpm: 100,
    riff: beatRiff('C4+E4+G4*4 A3+C4+E4*4 F3+A3+C4*4 G3+B3+D4*4'),
    steps: [
      step('Wind it up', 'mode', 'ARP on, lamp 5, over two octaves.', arp('up_2_plus_1oct', 100)),
      step(
        'Small teeth',
        'mixer',
        'Triangle, with a thin pulse for the pluck. RANGE at 4′ is an octave up.',
        {
          ...mix({ tri: 9, pulse: 3 }),
          'vco.pwm_mode': 'man',
          'vco.pw': 7,
          'vco.range': '4',
        }
      ),
      step('Pluck', 'env', 'No sustain.', adsr(0, 0.3, 0, 0.3)),
      step(
        'Put to sea',
        'lfo',
        'The triangle on the pitch, slow and shallow.',
        { ...lfoAt(0.7), 'mod.waveform': 'triangle', 'vco.mod': 1.8 },
        'the whole run leaning up, then down.'
      ),
      step('Behind the cabin door', 'filter', 'A little off the top.', vcf(4200, 1, 0, 3)),
    ],
    context: {
      'vco.mod': 'In this sound: the height of the waves. The song has some weather in it.',
    },
    tweaks: [
      turn('vco.mod', 'Ride VCO MOD from 1 up to 3', 'Flat calm to seasick.'),
      turn('lfo.rate', 'Raise LFO/CLK RATE to 7', 'Not the sea any more: a nervous vibrato.'),
    ],
  },
  {
    id: 'ms1-clouds-passing',
    name: 'Clouds Passing',
    ref: 'RANDOM so slow that each value lasts for a dozen notes of the arpeggio',
    artist: 'Berlin school',
    tags: ['seq', 'arp', 'random'],
    level: 2,
    blurb: 'The same view, under a sky that keeps changing its mind.',
    how: 'RANDOM jumps to a new value once in every cycle of the LFO and holds it. When the LFO is also the clock, every note gets its own value. Here it goes at about one jump every two seconds while sixteen notes go by, so the light changes for a whole phrase at once. It is less like dice and more like weather: you notice that it has turned, and not when.',
    bpm: 122,
    riff: beatRiff('D3+F3+A3+C4*8 A#2+D3+F3+A3*8'),
    steps: [
      step(
        'A long run',
        'mode',
        'ARP latched, lamp 7: from an octave below the keys, up through two.',
        arp('up_3_minus_1oct', 122, 'latched')
      ),
      step('Two waves', 'mixer', 'Sawtooth with a little pulse.', {
        ...mix({ saw: 8, pulse: 4 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 4,
      }),
      step(
        'The weather',
        'lfo',
        'WAVEFORM on Random, about once every two seconds, sent to the filter.',
        { ...lfoAt(0.5), 'mod.waveform': 'random', 'vcf.mod': 4.5 },
        'the tone changing for a dozen notes together.'
      ),
      step('Room for sun and rain', 'filter', 'FREQ in the middle.', vcf(720, 5, 2, 5)),
      step('Neat steps', 'env', 'A quick decay.', adsr(0, 0.16, 1, 0.12)),
    ],
    context: { 'vcf.mod': 'In this sound: how much difference the clouds make.' },
    tweaks: [
      turn(
        'lfo.rate',
        'Raise LFO/CLK RATE to 7.7',
        'A change for every note, as an SH-101 would do it.'
      ),
      turn('vcf.mod', 'Ride VCF MOD from 2 up to 7', 'Haze to thunder.'),
    ],
  },
  {
    id: 'ms1-lights-on-off',
    name: 'Lights On, Lights Off',
    ref: 'A slow square wave on the filter, over an arpeggio that takes no notice',
    artist: 'Progressive trance',
    tags: ['seq', 'arp', 'trance'],
    level: 2,
    blurb: 'Someone has found the switch and will not leave it alone.',
    how: 'A square wave has only two values, so on the filter it is a light switch: bright for a second or so, then dark for the same. The arpeggio goes straight through both. It sounds as if there are two synths taking turns, one near and one far off. The LFO runs on time of its own, so the change may come in the middle of a run, and it is better for it.',
    bpm: 136,
    riff: beatRiff('F#3+A3+C#4*4 D3+F#3+A3*4 E3+G#3+B3*4 C#3+E3+G#3*4'),
    steps: [
      step('Two octaves, going up', 'mode', 'ARP on, lamp 5.', arp('up_2_plus_1oct', 136)),
      step('Bright waves', 'mixer', 'Sawtooth and pulse.', {
        ...mix({ saw: 8, pulse: 7 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 3,
      }),
      step(
        'Half-way between',
        'filter',
        'FREQ in the middle, with the square to push it both ways.',
        vcf(950, 4, 1.5, 5)
      ),
      step(
        'Find the switch',
        'lfo',
        'WAVEFORM on Square, a little faster than once every two seconds.',
        { ...lfoAt(0.57), 'mod.waveform': 'square', 'vcf.mod': 3.6 },
        'a bright second, then a dark one.'
      ),
      step('Crisp', 'env', 'Short, with a little tail.', adsr(0, 0.15, 1, 0.14)),
    ],
    context: { 'vcf.mod': 'In this sound: the difference between on and off. The song widens it.' },
    tweaks: [
      turn('vcf.mod', 'Ride VCF MOD from 1 up to 6', 'A dimmer, then a proper switch.'),
      turn('mod.waveform', 'Turn WAVEFORM to Triangle', 'A sunrise and a sunset instead.'),
    ],
  },
  {
    id: 'ms1-stutter-steps',
    name: 'Stutter Steps',
    ref: 'The LFO striking the envelope while TEMPO moves the notes: two clocks on one arpeggio',
    artist: 'Glitch',
    tags: ['seq', 'arp', 'stutter'],
    level: 3,
    blurb: 'Every step trips over its own feet, and then gets on with it.',
    how: 'The arpeggiator chooses the note. The envelope’s switch is on LFO, so the LFO decides when it is struck. On an SH-101 those would be the same clock, and each note would be struck once. Here the LFO runs four times as fast as the steps. A step lasts for half its time, so it gets about two strikes and a silence. Move LFO/CLK RATE and the stutter changes while the tune keeps its tempo.',
    bpm: 84,
    riff: beatRiff('A3+C4+D4+G4*8 F3+A3+C4+E4*8'),
    steps: [
      step(
        'Slow steps',
        'mode',
        'ARP on, lamp 6, and TEMPO at 84, so there is time to trip.',
        arp('down_2_plus_1oct', 84)
      ),
      step(
        'A second clock',
        'env',
        'The envelope’s switch on LFO, with the LFO at about 22 strikes a second.',
        { 'env.trigger': 'lfo', ...lfoAt(22.4) },
        'each note breaking into quick strikes.'
      ),
      step(
        'Tiny strikes',
        'env',
        'As short as they will go and still be heard.',
        adsr(0, 0.035, 0, 0.03)
      ),
      step('Sharp edges', 'mixer', 'A thin pulse with some sawtooth.', {
        ...mix({ pulse: 9, saw: 5 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 6,
      }),
      step('Glassy', 'filter', 'FREQ high, with RES and ENV for a click.', vcf(1500, 5, 3, 6)),
    ],
    context: { 'lfo.rate': 'In this sound: the stutter. TEMPO is the tune.' },
    tweaks: [
      turn(
        'lfo.rate',
        'Ride LFO/CLK RATE from 7 up to 10',
        'One trip a step, then a drum roll on each.'
      ),
      turn(
        'env.trigger',
        'Move the envelope switch to GATE + TRIG',
        'It stops stuttering and plays each note once.'
      ),
    ],
  },
  {
    id: 'ms1-coat-of-paint',
    name: 'A Coat of Paint for Every Step',
    ref: 'GATE OUT to EXT CLK IN under an arpeggio: RANDOM follows the steps, and the LFO is still free for the pulse',
    artist: 'Progressive house',
    tags: ['seq', 'arp', 'patched'],
    level: 3,
    blurb: 'A new colour on each note, and the light in the room moving slowly over all of them.',
    how: 'There are two jobs here that want the LFO at different speeds: a new brightness for every note, and a pulse sweep that takes several seconds. The cable solves it. GATE OUT goes high for each step of the arpeggio, and in EXT CLK IN it moves RANDOM on, so the LFO has nothing to do with the notes. PULSE WIDTH still takes the LFO’s own triangle, whatever WAVEFORM says, and that can be as slow as you like.',
    bpm: 126,
    riff: beatRiff('C3+D#3+G3+A#3*8 G#2+C3+D#3+G3*8'),
    steps: [
      step('The steps', 'mode', 'ARP on, lamp 5.', arp('up_2_plus_1oct', 126)),
      patch(
        'A colour for each',
        'GATE OUT into EXT CLK, with WAVEFORM on Random and VCF MOD up.',
        [['j.gate_out', 'j.ext_clk']],
        { 'mod.waveform': 'random', 'vcf.mod': 4.2 },
        'a different brightness on every step.'
      ),
      step('Something to paint', 'mixer', 'The pulse, with a sub.', {
        ...mix({ pulse: 9, sub: 4 }),
        'sub.wave': 'oct1_square',
      }),
      step(
        'The light in the room',
        'osc',
        'PULSE WIDTH on LFO, taking about five seconds to go over and back.',
        { 'vco.pwm_mode': 'lfo', 'vco.pw': 8, ...lfoAt(0.2) },
        'a slow lean in the tone, underneath the quick changes.'
      ),
      step(
        'A clear finish',
        'filter',
        'RES up, so the colours are easy to tell apart.',
        vcf(800, 5.5, 1.5, 5)
      ),
      step('Tidy', 'env', 'Short.', adsr(0, 0.17, 1, 0.1)),
    ],
    context: { 'vcf.mod': 'In this sound: how many tins of paint are open.' },
    tweaks: [
      turn('vcf.mod', 'Ride VCF MOD from 1 up to 7', 'Magnolia, then everything in the shop.'),
      turn(
        'lfo.rate',
        'Raise LFO/CLK RATE to 5',
        'The pulse shimmers faster, and the colours keep to the notes.'
      ),
    ],
  },
  {
    id: 'ms1-press-the-lamp',
    name: 'Press the Lamp',
    ref: 'The ACCENT button used as a chorus switch over a running arpeggio',
    artist: 'Eurodance',
    tags: ['seq', 'arp', 'accent'],
    level: 2,
    blurb: 'One button, and the whole room puts its hands up.',
    how: 'An arpeggiator plays its notes at the strength you struck the chord, so there are no hard ones in the middle of a run. ACCENT is the way round that: while it is lit, every note is accented. Each one jumps an octave and a half up the filter and falls back, whatever the envelope is doing. It is one press on and one press off, which makes it a good thing to save for the chorus.',
    bpm: 140,
    riff: beatRiff('A3+C4+E4*4 G3+B3+D4*4 F3+A3+C4*4 G3+C4+E4*4'),
    steps: [
      step('Up two octaves', 'mode', 'ARP on, lamp 5. ACCENT is off for now.', {
        ...arp('up_2_plus_1oct', 140),
        'kbd.accent': false,
      }),
      step('Big bright waves', 'mixer', 'Sawtooth, pulse and sub.', {
        ...mix({ saw: 9, pulse: 6, sub: 3 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 3,
        'sub.wave': 'oct1_square',
      }),
      step(
        'Hold something back',
        'filter',
        'FREQ lower than you want it, so the lamp has work to do.',
        vcf(480, 5, 1.5, 5)
      ),
      step(
        'Room to fall back',
        'env',
        'A decay long enough for the accent to be heard dropping.',
        adsr(0, 0.25, 3, 0.1),
        'a run that is a little too dark. Now press ACCENT.'
      ),
    ],
    context: { 'kbd.accent': 'In this sound: the chorus. The song presses it twice.' },
    tweaks: [
      turn(
        'kbd.accent',
        'Press ACCENT on the first beat of a bar, and again four bars later',
        'Verse, chorus, verse.'
      ),
      turn(
        'vcf.freq',
        'Raise FREQ to 9',
        'It is all chorus, and the lamp does nothing you can hear.'
      ),
    ],
  },
  // ── Sequences ──
  {
    id: 'ms1-rust-creeping-in',
    name: 'Rust Creeping In',
    ref: 'A bright, clean sequence that filter FM slowly corrodes',
    artist: 'Dark techno',
    tags: ['seq', 'fm', 'techno'],
    level: 2,
    blurb: 'It was shiny once.',
    how: 'The usual way to build a sequence is to open the filter. This one leaves the filter where it is and brings in FM AMOUNT instead. The notes do not get brighter, they get rougher, a little at a time, until the shine has gone. FM SOURCE is on the square an octave down, so at the end there is a low note in it that was not there at the start.',
    bpm: 130,
    riff: line(
      'D3 . D3 F3',
      'A3 . D3 .',
      'C4 . A3 F3',
      '. G3 . E3',
      'D3 . D3 F3',
      'A3 . D3 .',
      'A#3 . A3 F3',
      '. E3 . C3'
    ),
    steps: [
      step('Clean steel', 'mixer', 'The pulse with a little sawtooth.', {
        ...mix({ pulse: 8, saw: 4 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 2,
      }),
      step('Fixed in place', 'filter', 'It will not be touched again.', vcf(850, 4, 2.5, 5)),
      step('Regular', 'env', 'Short steps.', adsr(0, 0.16, 1, 0.09)),
      step(
        'The first spot',
        'mod',
        'FM SOURCE on the square an octave down. FM AMOUNT rests at 1.5, where nothing shows.',
        fm('sub1', 1.5),
        'still clean. The song brings in the rust.'
      ),
    ],
    context: { 'vcf.fm_amount': 'In this sound: the years going by.' },
    tweaks: [
      turn('vcf.fm_amount', 'Ride FM AMOUNT from 1.5 up to 8', 'Twenty winters in eight bars.'),
      turn(
        'vcf.fm_source',
        'Turn FM SOURCE to Noise with FM AMOUNT up',
        'It is not rust now, it is sand.'
      ),
    ],
  },
  {
    id: 'ms1-six-kinds-of-dirt',
    name: 'Six Kinds of Dirt',
    ref: 'FM SOURCE turned through its six positions under one repeating line',
    artist: 'Rhythmic noise',
    tags: ['seq', 'fm', 'lesson'],
    level: 3,
    blurb: 'A tour of the knob, one kind of dirt at a time.',
    how: 'The six positions are three pairs. Pulse and sawtooth are at the pitch of the note, so they roughen it and leave it where it is. The two squares are one and two octaves down, and add a low tone each. The narrow pulse is two octaves down as well, but it is a kick and not a push. Noise has no pitch, and tears at random. The line and the amount stay the same all the way, so whatever changes is the knob.',
    bpm: 124,
    riff: line(
      'G2 G2 . G2',
      'A#2 . G2 .',
      'G2 G2 . G2',
      'D3 . C3 .',
      'G2 G2 . G2',
      'A#2 . G2 .',
      'F2 F2 . F2',
      'G#2 . F#2 .'
    ),
    steps: [
      step('A plain line', 'mixer', 'Sawtooth.', mix({ saw: 9 })),
      step('An honest filter', 'filter', 'Half-way, with some RES.', vcf(420, 5, 1.5, 4)),
      step('Even', 'env', 'Short and steady.', adsr(0, 0.15, 4, 0.05)),
      step(
        'The first kind',
        'mod',
        'FM SOURCE on the pulse, with FM AMOUNT at 7. The song turns the knob from here.',
        fm('pulse', 7),
        'a rough line, still at its own pitch.'
      ),
    ],
    context: { 'vcf.fm_source': 'In this sound: the tour. Each stop is half a bar or more.' },
    tweaks: [
      turn(
        'vcf.fm_source',
        'Turn FM SOURCE one position at a time',
        'Rough, rougher, low, lower, spitting, sand.'
      ),
      turn(
        'vcf.fm_amount',
        'Lower FM AMOUNT to 4 and go round again',
        'Six faint stains. The squares are the last to go.'
      ),
    ],
  },
  {
    id: 'ms1-tune-in-the-accents',
    name: 'The Tune Is in the Accents',
    ref: 'A running line whose hard notes, heard by themselves, are a second and slower tune',
    artist: 'Trance',
    tags: ['seq', 'accent', 'melodic'],
    level: 3,
    blurb: 'Two tunes on one voice. You choose which to listen to.',
    how: 'The line runs in sixteenths without a stop. The accents pick out some of the higher notes, and those notes make a slow melody of their own. The ear puts them together because they are all brighter than their neighbours, even though they are not next to each other. Composers for the solo violin did it with high and low strings. Here it is done with how hard the note is struck.',
    bpm: 138,
    riff: line(
      'A3! E3 A2 E3',
      'A2 E3 C4! E3',
      'A2 E3 B3! E3',
      'A2 E3 G3! E3',
      'F3! C3 F2 C3',
      'F2 C3 A3! C3',
      'G2 D3 G3! D3',
      'G2 D3 E3! D3'
    ),
    steps: [
      step(
        'One clear wave',
        'mixer',
        'The sawtooth with some triangle under it.',
        mix({ saw: 8, tri: 4 })
      ),
      step(
        'Dim, with a spotlight',
        'filter',
        'FREQ low enough that plain notes stay in the background. KYBD at 5 helps the high ones.',
        vcf(330, 5.5, 1.5, 5)
      ),
      step('Neat', 'env', 'Short, with a small tail.', adsr(0, 0.2, 1.5, 0.12)),
      step(
        'Pick out the tune',
        'mode',
        'ACCENT off. Two notes in each group of eight are played hard.',
        { 'kbd.accent': false },
        'a slow melody standing in front of a fast one.'
      ),
    ],
    context: {
      'vcf.freq':
        'In this sound: how far back the running notes stand. The song brings them forward.',
    },
    tweaks: [
      turn(
        'vcf.freq',
        'Ride FREQ from 4 up to 7.5',
        'The background catches up until there is one tune again.'
      ),
      turn(
        'kbd.accent',
        'Press ACCENT',
        'Every note is in the spotlight, and the slow tune is gone.'
      ),
    ],
  },
  {
    id: 'ms1-clave-in-the-hands',
    name: 'Clave in the Hands',
    ref: 'The son clave, the five-stroke rhythm of Cuban music, as five accents in a running line',
    artist: 'Latin house',
    tags: ['seq', 'accent', 'latin'],
    level: 2,
    blurb: 'Nobody is playing the clave. Everybody can hear it.',
    how: 'The son clave is five strokes in two bars, three in one and two in the other. In sixteenths it all fits in one bar. Here it is not played by a drum: it is where the hard notes fall in a line that never stops. The notes in between go up and down as they please. Your foot will follow the accents and not the tune.',
    bpm: 124,
    riff: line(
      'C3! D#3 G3 C3!',
      'D#3 G3 C4! G3',
      'D#3 C3 D#3! G3',
      'C4! G3 D#3 C3',
      'A#2! D3 F3 A#2!',
      'D3 F3 A#3! F3',
      'D3 A#2 D3! F3',
      'G3! F3 D3 B2'
    ),
    steps: [
      step('A woody wave', 'mixer', 'Square and triangle.', {
        ...mix({ pulse: 7, tri: 7 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 0,
      }),
      step('Short as a stick', 'env', 'No sustain.', adsr(0, 0.12, 0, 0.06)),
      step('A filter to knock on', 'filter', 'RES up and FREQ low.', vcf(330, 6, 2, 4)),
      step(
        'Five strokes',
        'mode',
        'ACCENT off, with the hard notes on the clave.',
        { 'kbd.accent': false },
        'three strokes, then two, inside the running line.'
      ),
    ],
    context: { 'env.decay': 'In this sound: the size of the sticks. The song lets them ring.' },
    tweaks: [
      turn('env.decay', 'Ride D from 4 up to 6.5', 'Sticks, then bars of wood.'),
      turn('vcf.freq', 'Raise FREQ to 8', 'The clave melts away.'),
    ],
  },
  {
    id: 'ms1-written-crescendo',
    name: 'A Crescendo with No Hands',
    ref: 'Two bars that grow brighter because each note is struck a little harder',
    artist: 'Minimalism',
    tags: ['seq', 'velocity', 'hypnotic'],
    level: 2,
    blurb: 'It gets nearer and nearer, and nobody is touching the filter.',
    how: 'You could make this swell by raising FREQ for two bars and dropping it again. Here nothing on the panel moves. The strength of the notes climbs from two tenths to eight, and the cable from VELOCITY to VCF CV turns that into light. The difference is at the turn: a hand has to bring a slider back down, but the next note can simply be soft.',
    bpm: 112,
    riff: struck(
      line(
        'E3 G3 B3 G3',
        'E3 G3 B3 G3',
        'E3 G3 C4 G3',
        'E3 G3 C4 G3',
        'D3 G3 B3 G3',
        'D3 G3 B3 G3',
        'D3 F#3 A3 F#3',
        'D3 F#3 A3 C4'
      ),
      '1112 1222 2223 2333 3344 4455 5566 6778'
    ),
    steps: [
      patch('Strength into light', 'VELOCITY into VCF CV.', TOUCH),
      step(
        'Begin in the distance',
        'filter',
        'FREQ low, with KYBD up so the figure keeps its shape.',
        vcf(130, 3, 2, 6)
      ),
      step(
        'Sawtooth and triangle',
        'mixer',
        'A wave that sounds well dark or bright.',
        mix({ saw: 8, tri: 5 })
      ),
      step(
        'Keep it running',
        'env',
        'Even notes.',
        adsr(0, 0.18, 3, 0.1),
        'two bars of slow approach, and then it is far away again.'
      ),
    ],
    context: { 'vcf.freq': 'In this sound: how far away it starts.' },
    tweaks: [
      turn('vcf.freq', 'Raise FREQ to 6', 'It begins close by, and has nowhere to come from.'),
      turn('vcf.res', 'Raise RES to 7', 'You can hear each step of the approach.'),
    ],
  },
  {
    id: 'ms1-echoes-by-hand',
    name: 'Echoes by Hand',
    ref: 'Repeats that get softer and darker, written into the notes and not made by a delay',
    artist: 'Ambient dub',
    tags: ['seq', 'velocity', 'dub'],
    level: 1,
    blurb: 'There is no delay on this. There is only a player with good manners.',
    how: 'A tape echo does two things to a sound each time it comes round: it gets quieter, and it loses its top. With VELOCITY patched to the filter, a note struck less hard is a darker one, and that is most of the trick. Each stroke here is followed by three repeats at falling strength, three sixteenths apart. The effects are off, so what you hear is all in the riff.',
    bpm: 98,
    riff: struck(
      line(
        'D3 . . D3',
        '. A3 D3 .',
        'A3 D3 . A3',
        '. . A3 .',
        'C4 . . C4',
        '. G3 C4 .',
        'G3 C4 . G3',
        '. . G3 .'
      ),
      '85 83 62 42 85 83 62 42'
    ),
    steps: [
      patch('Soft is dark', 'VELOCITY into VCF CV.', TOUCH),
      step(
        'Leave them somewhere to go',
        'filter',
        'FREQ low, with a little RES.',
        vcf(120, 4, 2.5, 5)
      ),
      step(
        'A short, warm stroke',
        'env',
        'No sustain and a little release.',
        adsr(0, 0.22, 0, 0.2)
      ),
      step(
        'Dub colours',
        'mixer',
        'Sawtooth and pulse.',
        { ...mix({ saw: 7, pulse: 7 }), 'vco.pwm_mode': 'man', 'vco.pw': 2 },
        'a stroke and its echoes, two lines of them crossing.'
      ),
    ],
    context: { 'vcf.freq': 'In this sound: how much top each repeat has left to lose.' },
    tweaks: [
      turn(
        'vcf.freq',
        'Raise FREQ to 8',
        'All the repeats are equally bright, and they stop being echoes.'
      ),
      turn('env.release', 'Raise R to 7', 'The strokes blur into a room.'),
    ],
  },
  {
    id: 'ms1-one-key-whole-tune',
    name: 'One Key, a Whole Tune',
    ref: 'VELOCITY patched into CV IN, so how hard you strike decides which note you get',
    artist: '1960s electronic studios',
    tags: ['seq', 'velocity', 'patched'],
    level: 3,
    blurb: 'It is the same key every time. Look.',
    how: 'CV IN takes over from the keyboard: whatever voltage arrives there is the pitch, at one volt an octave. VELOCITY gives up to five volts. Plug one into the other, and the MS-1 has a keyboard with one note on it and five octaves of touch. The riff plays middle C from start to finish. Every pitch you hear is a strength. No hand is this exact, but a sequencer can write down its strengths, and it does not mind.',
    bpm: 104,
    // Sixty semitones to full strength, up from C2 with RANGE on 16’ and TRANSPOSE on L
    riff: (
      [
        [0, 9],
        [0.5, 12],
        [0.75, 16],
        [1.25, 19],
        [1.75, 21],
        [2, 19],
        [2.5, 16],
        [3, 14],
        [3.5, 16],
        [4, 9],
        [4.5, 12],
        [4.75, 17],
        [5.25, 21],
        [5.75, 24],
        [6, 21],
        [6.5, 17],
        [7, 16],
        [7.5, 11],
      ] as const
    ).map(([at, semis]) => [at, 60, 0.22, Math.round((semis / 60) * 10000) / 10000]),
    steps: [
      patch(
        'Take the pitch away from the keys',
        'VELOCITY into CV IN. The keys still start the notes, and no longer choose them.',
        [['j.velocity_out', 'j.cv_in']],
        undefined,
        'a tune, though only one key goes down.'
      ),
      step(
        'Bring it into reach',
        'osc',
        'RANGE at 16′ and TRANSPOSE on L, as the lightest touch is already middle C.',
        {
          'vco.range': '16',
          'kbd.transpose': 'L',
        }
      ),
      step('A studio tone', 'mixer', 'Triangle and square.', {
        ...mix({ tri: 8, pulse: 5 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 0,
      }),
      step(
        'Follow the voltage',
        'filter',
        'KYBD follows CV IN now, so the tone keeps up with the tune.',
        vcf(1400, 3, 1, 6)
      ),
      step('Separate', 'env', 'Short notes.', adsr(0, 0.25, 1, 0.15)),
    ],
    context: { 'vco.range': 'In this sound: where the tune sits, as the keys have no say.' },
    tweaks: [
      turn(
        'porta.mode',
        'Turn GLIDE on with its slider at 2',
        'It slides from one strength to the next.'
      ),
      turn('mix.sub', 'Raise SUB OSC to 6', 'The sub follows the voltage too.'),
    ],
  },
  {
    id: 'ms1-tuned-to-one-note',
    name: 'Tuned to One Note',
    ref: 'The LFO set to 110 Hz, the pitch of a low A, and sent to the oscillator',
    artist: 'Experimental techno',
    tags: ['seq', 'lfo', 'metallic'],
    level: 2,
    blurb: 'One key rings true. The rest are cousins, and some do not get on.',
    how: 'At 110 a second the LFO is the note A. Let it bend the oscillator and it adds new tones above and below, each 110 cycles from the last. Play an A and they all land on notes that belong to A, so it sounds full and in tune. Play a C and they do not, so it clangs. The same goes for every other key in its own way. The line keeps coming back to A, and you can hear it come home.',
    bpm: 106,
    riff: line(
      'A3 . . A4',
      '. C4 . .',
      'A3 . E4 .',
      '. G4 . A4',
      'A3 . . A4',
      '. D4 . .',
      'A3 . F4 .',
      '. E4 . C4'
    ),
    steps: [
      step(
        'A pure wave',
        'mixer',
        'The triangle, so the new tones are easy to hear.',
        mix({ tri: 10 })
      ),
      step(
        'Make a note of the LFO',
        'lfo',
        'LFO RATE on H and the slider at 9.86, by ear if you can: it should go smooth on A.',
        {
          'lfo.range': 'high',
          'lfo.rate': 9.86,
          'mod.waveform': 'triangle',
        }
      ),
      step(
        'Bend the pitch with it',
        'mod',
        'VCO MOD at 6: more than four semitones each way. A bend that wide pulls every note a little sharp, so TUNE comes down to meet it.',
        { 'vco.mod': 6, 'vco.tune': -18 },
        'every A sounding sweet, and the other notes sour.'
      ),
      step('Struck', 'env', 'A bar of metal, not a held note.', adsr(0, 0.6, 0, 0.4)),
      step('Wide open', 'filter', 'Leave it all in, less the harshest part.', vcf(6000, 1, 0, 0)),
    ],
    context: {
      'lfo.rate': 'In this sound: a tuning control. A hair either way and A goes sour too.',
    },
    tweaks: [
      turn('vco.mod', 'Ride VCO MOD from 3 up to 7', 'Glass, then tin, then scrap.'),
      turn('lfo.rate', 'Lower LFO/CLK RATE to 9.3', 'Now nobody is at home.'),
    ],
  },
  {
    id: 'ms1-harmonic-clock',
    name: 'Clock with a Singing Spring',
    ref: 'A whistling filter that follows the keys, shaken by the note’s own pulse',
    artist: 'Detroit electro',
    tags: ['seq', 'fm', 'bells'],
    level: 2,
    blurb: 'Tick, and a tiny bell inside the tick.',
    how: 'This is two-operator FM, done with a filter. RES at 10 makes the filter whistle, and KYBD at 10 keeps the whistle at one fixed interval from the key. FM SOURCE on the pulse then shakes the whistle at the pitch of the note. New tones appear above and below the whistle, each one note’s width from the last. They do not all agree with the key, which is why it sounds like metal and not like an organ. But they sit in the same places on every key, so it is one bell all the way up. A little pulse in the mixer reminds you of the tune.',
    bpm: 128,
    riff: line(
      'E4 . B3 .',
      'G4 E4 . B3',
      '. D4 . F#4',
      'E4 . B3 .',
      'E4 . C4 .',
      'G4 E4 . C4',
      '. D4 . A4',
      'F#4 . D4 .'
    ),
    steps: [
      step(
        'Make it whistle',
        'filter',
        'RES and KYBD both at 10. FREQ sets how far above the key it sings.',
        { ...vcf(780, 10, 0, 10), 'vcf.freq': harmonic(3) },
        'a plain whistle that plays in tune.'
      ),
      step('The tune', 'mixer', 'PULSE at 4 and all the rest down.', {
        ...mix({ pulse: 4 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 0,
      }),
      step(
        'Shake it with the note',
        'mod',
        'FM SOURCE on the pulse, half-way.',
        fm('pulse', 5),
        'a bell in the whistle, the same on every key.'
      ),
      step('Tick', 'env', 'A quick decay with a little ring.', adsr(0, 0.22, 0, 0.18)),
    ],
    context: {
      'vcf.fm_amount': 'In this sound: whistle at 0, bell at 5, clatter at 8. The song rides it.',
    },
    tweaks: [
      turn('vcf.fm_amount', 'Ride FM AMOUNT from 2 up to 7.5', 'The spring being wound.'),
      turn('vcf.fm_source', 'Turn FM SOURCE to the square an octave down', 'A bigger clock.'),
    ],
  },
];
