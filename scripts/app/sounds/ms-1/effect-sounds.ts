/**
 * The MS-1's effects and noises (`f-library-blueprint` t-521): what happens when a wobble goes past the speed the ear
 * can follow, and machines, weather and insects made with it. Their songs are in `songs.ts`, their effects in
 * `effects.ts`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { adsr, fm, harmonic, lfoAt, mix, patch, vcf } from '@/scripts/app/sounds/ms-1/kit';
import { riffLine as line } from '@/scripts/app/sounds/riff-songs';
import { step, turn } from '@/scripts/app/sounds/sh-101/kit';

export const EFFECT_SOUNDS: SoundSpec[] = [
  {
    id: 'ms1-wobble-to-clang',
    name: 'From Wobble to Clang',
    ref: 'One slider, LFO/CLK RATE, taken from under one turn a second to over a hundred',
    artist: 'Electronic studies',
    tags: ['fx', 'lfo', 'lesson'],
    level: 1,
    blurb: 'Vibrato, siren, gargle, bell. It is all the same slider.',
    how: 'Nothing is changed here but a speed. At one turn a second you hear the pitch go up and down. At six it is a vibrato. Around twenty you lose count, and it gargles. Somewhere past thirty the wobble is gone and in its place there is a new, clanging tone. There was never a join. The ear has two ways of hearing the same thing, and it changes over without telling you.',
    bpm: 80,
    riff: line(
      'A3:16 . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      'E4:8 . . .',
      '. . . .',
      'A3:8 . . .',
      '. . . .'
    ),
    steps: [
      step('A pure, held tone', 'mixer', 'The triangle alone.', mix({ tri: 10 })),
      step('Hold it', 'env', 'Full while the key is down.', adsr(0.01, 0.3, 10, 0.3)),
      step(
        'A slow wobble',
        'lfo',
        'LFO RATE on H, so one slider goes all the way. It starts at about one turn a second.',
        { 'lfo.range': 'high', 'lfo.rate': 2, 'mod.waveform': 'triangle', 'vco.mod': 5 },
        'the pitch going slowly up and down.'
      ),
      step('Out of the way', 'filter', 'Open, so you hear it all.', {
        'vcf.freq': 9,
        'vcf.res': 0,
        'vcf.env': 0,
        'vcf.kybd': 0,
      }),
    ],
    context: {
      'lfo.rate': 'In this sound: the whole lesson. The song takes it to the top and back.',
    },
    tweaks: [
      turn(
        'lfo.rate',
        'Ride LFO/CLK RATE slowly from 2 up to 10',
        'Try to catch the moment when it stops being a wobble.'
      ),
      turn(
        'mod.waveform',
        'Turn WAVEFORM to Square and do it again',
        'Two notes, then a trill, then a rasp.'
      ),
    ],
  },
  {
    id: 'ms1-rhythm-becomes-a-note',
    name: 'When a Rhythm Becomes a Note',
    ref: 'The LFO striking the envelope faster and faster, until the strikes are a pitch',
    artist: 'Musique concrète',
    tags: ['fx', 'gated', 'lesson'],
    level: 2,
    blurb: 'Tap, tap, tap, taptaptap, and then a hum.',
    how: 'A note is only something that happens quickly enough. Here is a high tone cut into short strikes by the LFO. Three a second is a rhythm. Twenty is a rattle. At a hundred you cannot hear a strike at all, and in their place there is a low, rough hum under the tone that was not there before. Nobody has tuned an oscillator down there. All of its pitch is in the timing. That is worth knowing, as it is true of every sound there is.',
    bpm: 90,
    riff: line(
      'C6:16 . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      'C6:16 . . .',
      '. . . .',
      '. . . .',
      '. . . .'
    ),
    steps: [
      step('A high tone', 'mixer', 'Triangle and pulse.', {
        ...mix({ tri: 9, pulse: 6 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 3,
      }),
      step('Leave it open', 'filter', 'FREQ near the top.', vcf(7000, 0, 0, 0)),
      step('Short strikes', 'env', 'A quick decay to nothing.', adsr(0, 0.035, 0, 0.004)),
      step(
        'Strike it',
        'env',
        'The switch on LFO, with LFO RATE on H and the slider at 4: about three a second.',
        { 'env.trigger': 'lfo', 'lfo.range': 'high', 'lfo.rate': 4 },
        'separate taps while you hold the key.'
      ),
    ],
    context: { 'lfo.rate': 'In this sound: tempo at the bottom and pitch at the top.' },
    tweaks: [
      turn('lfo.rate', 'Ride LFO/CLK RATE from 4 up to 10', 'Taps, a rattle, a purr, a hum.'),
      turn(
        'env.decay',
        'Raise D to 5.5',
        'The strikes run into each other, and the hum is softer when it comes.'
      ),
    ],
  },
  {
    id: 'ms1-geiger-counter',
    name: 'Something in the Rock',
    ref: 'RANDOM at its fastest on a whistling filter, for the crackle of a Geiger counter',
    artist: 'Science-fiction film',
    tags: ['fx', 'random', 'noise'],
    level: 1,
    blurb: 'You could put that rock down now.',
    how: 'At 120 jumps a second RANDOM no longer sounds like a set of values. Every jump kicks the whistling filter, and each kick is a small click at a different height. Some are too low to notice and some are sharp, so the clicks seem to come at uneven times, though the LFO is perfectly regular. FREQ sets how many you hear. Hold the key longer to go nearer the rock.',
    bpm: 80,
    riff: line(
      'C4:2 . . .',
      '. . C4:2 .',
      'C4:4 . . .',
      '. . . C4',
      'C4:6 . . .',
      '. . C4:2 .',
      'C4:8 . . .',
      '. . . .'
    ),
    steps: [
      step(
        'Next to nothing',
        'mixer',
        'A pinch of noise to keep the filter awake.',
        mix({ noise: 1.5 })
      ),
      step('A filter ready to click', 'filter', 'RES near the top.', vcf(700, 9.2, 0, 0)),
      step(
        'As fast as it goes',
        'lfo',
        'WAVEFORM on Random, LFO RATE on H and the slider at 10, with VCF MOD well up.',
        { 'lfo.range': 'high', 'lfo.rate': 10, 'mod.waveform': 'random', 'vcf.mod': 8 },
        'a dry, uneven crackle.'
      ),
      step('Near or far', 'env', 'On while the key is down.', adsr(0, 0.1, 10, 0.05)),
    ],
    context: { 'vcf.freq': 'In this sound: how much there is in the rock.' },
    tweaks: [
      turn('vcf.freq', 'Lower FREQ to 4', 'Safer, but not safe.'),
      turn('lfo.rate', 'Lower LFO/CLK RATE to 6', 'The clicks turn out to be little whistles.'),
    ],
  },
  {
    id: 'ms1-cicadas',
    name: 'Cicadas at Noon',
    ref: 'A very high whistle chopped up by a fast LFO, for insects in a hot field',
    artist: 'Field recordings',
    tags: ['fx', 'lfo', 'nature'],
    level: 2,
    blurb: 'It is too hot to do anything, and they will not stop telling you.',
    how: 'A cicada clicks a plate in its side about a hundred times a second, and its hollow body rings at one high pitch. The ringing is the filter, whistling near the top of its range. The clicking is the LFO’s square, which throws the whistle up and down so quickly that it turns into a rasp. The slow swell of the whole field is the envelope. Several keys at once would be better, but one cicada is enough for most people.',
    bpm: 60,
    riff: line(
      'C4:12 . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      'D4:10 . . .',
      '. . . .',
      '. . . .',
      'A#3:4 . . .'
    ),
    steps: [
      step(
        'A hollow body',
        'filter',
        'RES at 10 and FREQ very high. KYBD low, so each key is a slightly different insect.',
        vcf(4200, 10, 0, 2)
      ),
      step('Dry grass', 'mixer', 'A little noise.', mix({ noise: 2 })),
      step(
        'The plate',
        'lfo',
        'WAVEFORM on Square, LFO RATE on H.',
        { ...lfoAt(105), 'mod.waveform': 'square', 'vcf.mod': 1.5 },
        'a high whistle turning into a rasp.'
      ),
      step(
        'One starts, and stops',
        'env',
        'A second to rise and a second to fall.',
        adsr(1.1, 0.5, 9, 1)
      ),
    ],
    context: { 'lfo.rate': 'In this sound: the temperature. They click faster in the heat.' },
    tweaks: [
      turn('lfo.rate', 'Lower LFO/CLK RATE to 7', 'Evening: these are crickets.'),
      turn('vcf.mod', 'Raise VCF MOD to 4', 'A larger and more worrying insect.'),
    ],
  },
  {
    id: 'ms1-road-drill',
    name: 'Seven in the Morning',
    ref: 'A road drill, from noise and a low pulse struck eighteen times a second',
    artist: 'Industrial soundscape',
    tags: ['fx', 'gated', 'machine'],
    level: 2,
    blurb: 'They have been at it since seven. They stop when you get up.',
    how: 'A road drill is a hammer worked by air, and it goes at about eighteen blows a second. The LFO strikes the envelope at that speed for as long as you hold the key. Each blow needs a thud and a clatter. The thud is a low pulse, and the clatter is FM from the noise, which tears the thud and not the air around it. When the key is let go there is no spin-down. It simply stops, and that is the best part.',
    bpm: 84,
    riff: line(
      'F1:7 . . .',
      '. . . .',
      'F1:3 . . .',
      'F1:3 . . .',
      '. . F#1:9 .',
      '. . . .',
      '. . . .',
      '. . E1:2 .'
    ),
    steps: [
      step('Thud and dust', 'mixer', 'Pulse, sub, and a fair amount of noise.', {
        ...mix({ pulse: 9, sub: 6, noise: 4 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 4,
        'sub.wave': 'oct1_square',
      }),
      step(
        'The hammer',
        'env',
        'The switch on LFO, eighteen times a second.',
        { 'env.trigger': 'lfo', ...lfoAt(18) },
        'blows, too fast to count.'
      ),
      step('Each blow', 'env', 'Short and hard.', adsr(0, 0.035, 0, 0.02)),
      step('Concrete', 'mod', 'FM SOURCE on Noise, deep.', fm('noise', 7)),
      step(
        'Out in the street',
        'filter',
        'Half-open, with a push on each blow.',
        vcf(520, 4.5, 3, 0)
      ),
    ],
    context: { 'lfo.rate': 'In this sound: the pressure in the hose.' },
    tweaks: [
      turn('lfo.rate', 'Lower LFO/CLK RATE to 7', 'Someone is standing on the hose.'),
      turn('vcf.freq', 'Lower FREQ to 4', 'You have closed the window.'),
    ],
  },
  {
    id: 'ms1-cave-breathing',
    name: 'The Cave Breathes Back',
    ref: 'Noise with a faint note in it, sent round and round through PHONES and EXT AUDIO',
    artist: 'Dark ambient',
    tags: ['fx', 'patched', 'drone'],
    level: 2,
    blurb: 'You only said “hello”.',
    how: 'The cable takes the output back to the mixer, so the noise goes through the filter again and again. Hiss is different every time, so it does not add up. A steady note does. There is one in here, a triangle so faint that you may not have noticed it, and each trip round brings it further out of the hiss. That is how a cave answers: it keeps what is steady and loses the rest. The slow LFO on the filter is the breathing.',
    bpm: 60,
    riff: line(
      'D3:14 . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      'A2:14 . . .',
      '. . . .',
      '. . . .',
      '. . . .'
    ),
    steps: [
      step('Air', 'mixer', 'Noise, with a faint triangle under it.', mix({ noise: 8, tri: 4 })),
      step('The size of the cave', 'filter', 'RES high and FREQ low.', vcf(330, 7.5, 0, 6)),
      patch(
        'The echo',
        'PHONES into EXT AUDIO, with its slider well up.',
        [['j.phones', 'j.ext_audio']],
        { 'mix.ext': 8 },
        'a note coming forward out of the hiss.'
      ),
      step('Breathing', 'lfo', 'The triangle on the filter, once every seven seconds or so.', {
        ...lfoAt(0.14),
        'mod.waveform': 'triangle',
        'vcf.mod': 1.6,
      }),
      step('In no hurry', 'env', 'A slow start and a slow end.', adsr(1.4, 1, 9, 1.8)),
    ],
    context: { 'mix.ext': 'In this sound: how far back the cave goes.' },
    tweaks: [
      turn('mix.ext', 'Lower EXT AUDIO to 0', 'The note sinks back into the wind.'),
      turn('vcf.freq', 'Move FREQ between 4 and 6', 'The cave has other rooms.'),
    ],
  },
  {
    id: 'ms1-fireflies',
    name: 'Fireflies',
    ref: 'GATE OUT to EXT CLK IN and RANDOM on a high triangle: small lights, never twice in one place',
    artist: 'Electronic nature sounds',
    tags: ['fx', 'random', 'patched'],
    level: 1,
    blurb: 'There. No, there. Behind you.',
    how: 'The cable makes RANDOM wait for you: it picks a new value when a key goes down and holds it until the next. With that on the pitch, each touch of the same key is a light in a new place, up to five semitones either way. The notes are short, high and soft, with a long fade, and there is a good deal of dark between them. Play slowly. If you try to make a tune they go out.',
    bpm: 70,
    riff: line(
      'E5 . . .',
      '. E5 . .',
      '. . . E5',
      '. . . .',
      'E5 . E5 .',
      '. . . .',
      '. E5 . .',
      '. . E5 .'
    ),
    steps: [
      step('A small light', 'mixer', 'The triangle by itself.', mix({ tri: 9 })),
      step('On, and fading', 'env', 'A soft start and a long fade.', adsr(0.015, 0.3, 0, 0.8)),
      patch(
        'Somewhere else each time',
        'GATE OUT into EXT CLK, with WAVEFORM on Random and VCO MOD at 6.5.',
        [['j.gate_out', 'j.ext_clk']],
        { 'mod.waveform': 'random', 'vco.mod': 6.5 },
        'a new pitch on every touch of one key.'
      ),
      step('Night air', 'filter', 'A little off the top.', vcf(4000, 1, 0, 0)),
    ],
    context: { 'vco.mod': 'In this sound: how big the garden is.' },
    tweaks: [
      turn('vco.mod', 'Raise VCO MOD to 9.5', 'A field, with the wood behind it.'),
      turn('env.release', 'Lower R to 3', 'Sparks, not fireflies.'),
    ],
  },
  {
    id: 'ms1-dial-up',
    name: 'Please Wait While We Connect You',
    ref: 'The handshake of a 1990s modem: two whistles, a gargle, and a long scrape',
    artist: '1990s home computing',
    tags: ['fx', 'lfo', 'retro'],
    level: 2,
    blurb: 'Nobody can use the telephone now.',
    how: 'Two modems greet each other with whistles, and then they flip between tones faster and faster until it is only a scrape. The scrape is still two tones. The square wave does the flipping, on a filter that whistles in tune with the keys. As the LFO speeds up you hear the tones, then a gargle, then a rasp. The song goes through it in the right order.',
    bpm: 100,
    riff: line(
      'A5:4 . . .',
      '. . . .',
      'C6:3 . . .',
      'A5:3 . . .',
      'E5:8 . . .',
      '. . . .',
      'G5:8 . . .',
      '. . . .'
    ),
    steps: [
      step(
        'A line tone',
        'filter',
        'RES and KYBD at 10, with FREQ at 4.3, so the filter whistles the key you play.',
        { ...vcf(262, 10, 0, 10), 'vcf.freq': harmonic(1) }
      ),
      step('A bad line', 'mixer', 'A little noise and a trace of pulse.', {
        ...mix({ noise: 1.5, pulse: 1 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 0,
      }),
      step(
        'Two tones',
        'lfo',
        'WAVEFORM on Square to the filter, with LFO RATE on H and the slider at 5.5: eight flips a second.',
        { 'lfo.range': 'high', 'lfo.rate': 5.5, 'mod.waveform': 'square', 'vcf.mod': 1 },
        'a whistle flipping between two notes.'
      ),
      step('On the line', 'env', 'On and off.', adsr(0, 0.1, 10, 0.02)),
    ],
    context: { 'lfo.rate': 'In this sound: how far through the handshake you are.' },
    tweaks: [
      turn('lfo.rate', 'Ride LFO/CLK RATE from 4 up to 10', 'Hello, hello, and then the scrape.'),
      turn('vcf.mod', 'Raise VCF MOD to 3', 'A worse line, and a slower one.'),
    ],
  },
];
