/**
 * The SH-101's sound effects (`f-library-blueprint` t-520): sirens, weather and machines, from the modulator, the noise
 * and the filter's whistle. Most have no song, as they are single gestures. Their effects are in `effects.ts`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { riffLine as line } from '@/scripts/app/sounds/riff-songs';
import {
  attack,
  cutoff,
  decay,
  glide,
  lfo,
  step,
  trill,
  turn,
} from '@/scripts/app/sounds/sh-101/kit';

export const EFFECT_SOUNDS: SoundSpec[] = [
  {
    id: 'sh101-dub-siren',
    name: 'Sound System Siren',
    ref: 'The sirens that sound system operators play over dub records',
    artist: 'Dub',
    tags: ['fx', 'siren', 'dub'],
    level: 1,
    blurb: 'A swooping wail, let off once and left to the echo.',
    how: 'A siren is one oscillator and one LFO. The triangle takes the pitch up and down, VCO MOD says how far, and LFO/CLK RATE says how fast. Then you play it like an instrument: short bursts, long gaps, and an echo that does half of the work.',
    bpm: 75,
    riff: line(
      'A4:6 . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      'A4:2 . A4:2 .',
      'D5:4 . . .',
      '. . . .',
      '. . . .'
    ),
    steps: [
      step('A square wave', 'mixer', 'PULSE at its widest, and nothing with it.', {
        'mix.saw': 0,
        'mix.sub': 0,
        'mix.pulse': 8,
        'vco.pw': 0,
        'vco.pwm_mode': 'man',
      }),
      step(
        'Swoop',
        'lfo',
        'The triangle on the pitch, five times a second, half an octave each way.',
        { 'mod.waveform': 'triangle', 'lfo.rate': lfo(5), 'vco.mod': 7 },
        'a fast, wide wail.'
      ),
      step('On and off', 'amp', 'VCA on GATE.', { 'vca.mode': 'gate' }),
      step('A horn in a field', 'filter', 'FREQ in the upper middle, with a peak.', {
        'vcf.freq': cutoff(1800),
        'vcf.res': 4,
        'vcf.env': 0,
        'vcf.kybd': 2,
      }),
    ],
    context: { 'lfo.rate': 'In this sound: the operator’s favourite knob.' },
    tweaks: [
      turn(
        'lfo.rate',
        'Hold a key and move LFO/CLK RATE from 4 up to 9',
        'From an air raid to a laser gun.'
      ),
      turn('mod.waveform', 'Turn WAVE FORM to SQUARE', 'Two notes in place of a swoop.'),
    ],
  },
  {
    id: 'sh101-two-tone-horn',
    name: 'Two-Tone Horn',
    ref: 'The two-note horns of European fire engines, a fourth apart',
    artist: 'Street sounds',
    tags: ['fx', 'siren', 'trill'],
    level: 2,
    blurb: 'Nee-naw. You hold one key, and it is neither note.',
    how: 'A square wave on the pitch gives two notes with nothing in between. For a fourth, five semitones, VCO MOD goes to 4.56, which is two and a half each way. The key you hold sits in the middle and is never heard. The LFO turns over a little slower than once a second, so each note has time to blare.',
    bpm: 60,
    riff: [[0, 69, 7.5]],
    steps: [
      step('Two brass horns', 'mixer', 'Sawtooth and pulse at full strength.', {
        'mix.saw': 8,
        'mix.pulse': 8,
        'vco.pw': 4,
        'vco.pwm_mode': 'man',
        'mix.sub': 0,
      }),
      step(
        'Nee-naw',
        'lfo',
        'SQUARE on the pitch, slowly, with VCO MOD at 4.56 for a fourth.',
        { 'mod.waveform': 'square', 'lfo.rate': lfo(0.8), 'vco.mod': trill(5) },
        'two steady notes taking turns.'
      ),
      step('Blare', 'filter', 'FREQ high with a peak in the voice’s range.', {
        'vcf.freq': cutoff(2400),
        'vcf.res': 4,
        'vcf.env': 0,
        'vcf.kybd': 0,
      }),
      step('Air in the pipe', 'env', 'A slight attack and full sustain.', {
        'env.attack': attack(0.04),
        'env.decay': 0,
        'env.sustain': 10,
        'env.release': decay(0.2),
      }),
    ],
    context: { 'vco.mod': 'In this sound: a fourth. Raise it to 5.4 for a fifth.' },
    tweaks: [
      turn(
        'vco.tune',
        'Hold the key and turn TUNE slowly down from +50 to -50',
        'The engine goes past you.'
      ),
      turn('vcf.freq', 'Lower FREQ to 5', 'It turns the corner at the end of the street.'),
    ],
  },
  {
    id: 'sh101-ray-gun',
    name: 'Ray Gun',
    ref: 'Laser fire from a whistling filter thrown down by the envelope, with the LFO on the trigger',
    artist: 'Arcade games',
    tags: ['fx', 'zap', 'resonance'],
    level: 2,
    blurb: 'Hold a key for a burst. Let go before it overheats.',
    how: 'With RES at 10 the filter whistles, and ENV throws the whistle up and lets it fall: one zap. The trigger switch on LFO fires it again and again while the key is down. KYBD is up, so where you play decides the size of the gun.',
    bpm: 120,
    riff: line(
      'C4:4 . . .',
      '. . G4:2 .',
      'C5:4 . . .',
      '. . . .',
      'G3:6 . . .',
      '. . . .',
      'C5 . C5 .',
      'G4:3 . . .'
    ),
    steps: [
      step(
        'Only the filter',
        'mixer',
        'Every wave down, with a little NOISE to wake the whistle.',
        {
          'mix.saw': 0,
          'mix.pulse': 0,
          'mix.sub': 0,
          'mix.noise': 2,
        }
      ),
      step('Whistle', 'filter', 'RES at 10 and KYBD at 8.', {
        'vcf.res': 10,
        'vcf.kybd': 8,
        'vcf.freq': cutoff(500),
      }),
      step(
        'Throw it',
        'env',
        'ENV well up, with a fall of an eighth of a second and no sustain.',
        {
          'vcf.env': 5.5,
          'env.attack': 0,
          'env.decay': decay(0.13),
          'env.sustain': 0,
          'env.release': decay(0.1),
        },
        'a single “pyow”.'
      ),
      step('Hold the trigger', 'env', 'The trigger switch on LFO, at eight shots a second.', {
        'env.trigger': 'lfo',
        'lfo.rate': lfo(8),
      }),
    ],
    context: { 'lfo.rate': 'In this sound: shots a second.' },
    tweaks: [
      turn('env.decay', 'Raise D to 7 and lower LFO/CLK RATE to 5', 'A bigger, slower gun.'),
      turn('vcf.env', 'Lower ENV to 2.5', 'A water pistol.'),
    ],
  },
  {
    id: 'sh101-wind-in-the-wires',
    name: 'Wind in the Wires',
    ref: 'Noise through a high resonance, moved by a very slow LFO',
    artist: 'Radio drama',
    tags: ['fx', 'noise', 'ambient'],
    level: 1,
    blurb: 'An empty road, telegraph poles, and nobody for miles.',
    how: 'NOISE is every pitch at once, and the filter with RES at 8.5 lets one narrow band through, so the hiss turns into a moan. The LFO takes twelve seconds to go round, and carries the moan up and down as a gust does. Nothing is played here. Hold a key and wait, then hold another for a stronger wind.',
    bpm: 60,
    riff: [
      [0, 55, 7.6],
      [8, 64, 7.6],
    ],
    steps: [
      step('Air', 'mixer', 'NOISE full up, and no oscillator.', {
        'mix.saw': 0,
        'mix.pulse': 0,
        'mix.sub': 0,
        'mix.noise': 9,
      }),
      step(
        'Make it moan',
        'filter',
        'RES at 8.5 and FREQ in the middle.',
        { 'vcf.freq': cutoff(650), 'vcf.res': 8.5, 'vcf.env': 0, 'vcf.kybd': 3 },
        'a hollow note inside the hiss.'
      ),
      step('Gusts', 'lfo', 'The triangle as slow as it will go, sent to the filter.', {
        'mod.waveform': 'triangle',
        'lfo.rate': 0,
        'vcf.mod': 4,
      }),
      step('Rise and die away', 'env', 'A long attack and a longer release.', {
        'env.attack': attack(1.2),
        'env.decay': 0,
        'env.sustain': 10,
        'env.release': decay(2.5),
      }),
    ],
    context: { 'vcf.res': 'In this sound: how thin the wires are.' },
    tweaks: [
      turn('vcf.res', 'Raise RES to 9.6', 'The wires begin to sing.'),
      turn('vcf.freq', 'Move FREQ slowly between 4 and 7', 'You are the weather.'),
    ],
  },
  {
    id: 'sh101-rotor-blades',
    name: 'Rotor Blades',
    ref: 'A helicopter, from noise struck by the LFO',
    artist: 'War films',
    tags: ['fx', 'noise', 'machine'],
    level: 2,
    blurb: 'Chop, chop, chop, and the grass goes flat.',
    how: 'Each blade slaps the air as it passes. That is a short burst of low noise, eleven times a second, which is the LFO striking the envelope. ENV opens the filter at each slap, so it has a hard front and a soft back. The deep sub under it is the engine, and it is felt more than heard.',
    bpm: 60,
    riff: [[0, 36, 7.7]],
    steps: [
      step('Air and engine', 'mixer', 'NOISE high, and the buzzing sub on a low key.', {
        'mix.saw': 0,
        'mix.pulse': 0,
        'mix.noise': 10,
        'mix.sub': 9,
        'sub.wave': 'oct1_square',
      }),
      step('Turn the rotor', 'env', 'The trigger on LFO at eleven strikes a second.', {
        'env.trigger': 'lfo',
        'lfo.rate': lfo(11),
      }),
      step('Slap', 'env', 'A short decay to a little sustain, with a soft tail.', {
        'env.attack': 0,
        'env.decay': decay(0.08),
        'env.sustain': 2,
        'env.release': decay(0.08),
      }),
      step(
        'Low and heavy',
        'filter',
        'FREQ low, lifted by each slap.',
        { 'vcf.freq': cutoff(260), 'vcf.res': 2, 'vcf.env': 4, 'vcf.kybd': 0 },
        'a dull chop with weight behind it.'
      ),
    ],
    context: { 'lfo.rate': 'In this sound: the speed of the rotor.' },
    tweaks: [
      turn(
        'lfo.rate',
        'Start LFO/CLK RATE at 4 and bring it up to 8.3',
        'The machine starting up.'
      ),
      turn('vcf.freq', 'Lower FREQ to 2.5', 'It is behind the hill now.'),
    ],
  },
  {
    id: 'sh101-robot-gossip',
    name: 'Robot Gossip',
    ref: 'RANDOM on pitch and filter together, chopped into syllables by the same LFO',
    artist: 'Science fiction',
    tags: ['fx', 'random', 'vocal'],
    level: 3,
    blurb: 'It has a great deal to say and is rather pleased about it.',
    how: 'Speech changes in three ways at once: a new syllable, a new vowel, a new pitch. All three come from one LFO here. Its trigger makes the syllable. RANDOM on the filter makes the vowel, and RANDOM on the pitch makes the tune of the voice. As they share one random value, the high syllables are also the bright ones, just as when a person gets excited.',
    bpm: 100,
    riff: line(
      'C4:7 . . .',
      '. . . .',
      'C4:3 . . .',
      'C4:2 . . .',
      'G3:9 . . .',
      '. . . .',
      '. . . .',
      'E4:3 . . .'
    ),
    steps: [
      step('A voice box', 'mixer', 'A narrow pulse with a little sawtooth.', {
        'mix.saw': 4,
        'mix.pulse': 9,
        'mix.sub': 0,
        'vco.pw': 7,
        'vco.pwm_mode': 'man',
      }),
      step('Syllables', 'env', 'The trigger on LFO, nine to the second, with soft edges.', {
        'env.trigger': 'lfo',
        'lfo.rate': lfo(9),
        'env.attack': attack(0.008),
        'env.decay': decay(0.08),
        'env.sustain': 5,
        'env.release': decay(0.03),
      }),
      step('Vowels', 'filter', 'RES high, and RANDOM moving it.', {
        'mod.waveform': 'random',
        'vcf.mod': 5,
        'vcf.freq': cutoff(950),
        'vcf.res': 8,
        'vcf.env': 0,
        'vcf.kybd': 0,
      }),
      step(
        'Tone of voice',
        'lfo',
        'The same RANDOM on the pitch, by up to three semitones.',
        { 'vco.mod': 5 },
        'chatter that sounds as if it means something.'
      ),
    ],
    context: { 'vco.mod': 'In this sound: how excited it is.' },
    tweaks: [
      turn('vco.mod', 'Raise VCO MOD to 8', 'Scandal.'),
      turn('lfo.rate', 'Lower LFO/CLK RATE to 6', 'It is explaining something to a child.'),
    ],
  },
  {
    id: 'sh101-before-the-drop',
    name: 'Before the Drop',
    ref: 'The long rising sweeps that lead into the drop of a dance record',
    artist: 'EDM',
    tags: ['fx', 'riser', '2010s'],
    level: 1,
    blurb: 'Up, and up, and up, and then nothing.',
    how: 'Two things rise at once. Hold a low key, press a high one, let go of the low one straight after, and PORTAMENTO takes seconds to climb. On GATE the lowest key held is the one you hear, so the climb starts as the low key lifts. Meanwhile the envelope’s attack, just as slow, opens the filter and lets the noise in. When you lift your hands everything stops, and that silence is what the drop falls into.',
    bpm: 128,
    riff: line(
      'C3:2^ . C6:28 .',
      '. . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      '. . . .'
    ),
    steps: [
      step('A crowd of harmonics', 'mixer', 'Sawtooth, pulse and noise together.', {
        'mix.saw': 7,
        'mix.pulse': 6,
        'vco.pw': 5,
        'vco.pwm_mode': 'man',
        'mix.noise': 5,
        'mix.sub': 0,
      }),
      step(
        'Climb',
        'glide',
        'AUTO at three and a half seconds. Joining a low key to one three octaves up sets it off.',
        { 'porta.mode': 'auto', 'porta.time': glide(3.4) },
        'the pitch climbing without a step.'
      ),
      step(
        'One long breath in',
        'env',
        'The trigger on GATE, so the second key does not start it again, and an attack as long as the climb.',
        {
          'env.trigger': 'gate',
          'env.attack': attack(2.8),
          'env.decay': 0,
          'env.sustain': 10,
          'env.release': 0,
        }
      ),
      step('Open with it', 'filter', 'FREQ low, with ENV and KYBD both lifting it.', {
        'vcf.freq': cutoff(250),
        'vcf.res': 4,
        'vcf.env': 5,
        'vcf.kybd': 3,
      }),
    ],
    context: { 'porta.time': 'In this sound: the length of the climb. Match it to your bars.' },
    tweaks: [
      turn('porta.time', 'Lower PORTAMENTO to 6', 'It gets there early and has to wait.'),
      turn('mix.noise', 'Raise NOISE to 9', 'More wind and less note.'),
    ],
  },
  {
    id: 'sh101-rain-on-tin',
    name: 'Rain on a Tin Roof',
    ref: 'Noise struck quickly by the LFO, with RANDOM giving each drop a tone of its own',
    artist: 'Field recording',
    tags: ['fx', 'random', 'noise'],
    level: 2,
    blurb: 'Heavy drops on corrugated iron, no two on the same spot.',
    how: 'The LFO strikes a very short burst of noise eighteen times a second and in the same instant draws a new value for the filter. RES gives each burst a small pitch, as a sheet of tin would. The drops do come evenly, but because each lands on a different note, the ear cannot find the beat.',
    bpm: 60,
    riff: [[0, 60, 7.7]],
    steps: [
      step('Water', 'mixer', 'NOISE only.', {
        'mix.saw': 0,
        'mix.pulse': 0,
        'mix.sub': 0,
        'mix.noise': 10,
      }),
      step(
        'Drops',
        'env',
        'The trigger on LFO, fast, with a decay of a few hundredths of a second.',
        {
          'env.trigger': 'lfo',
          'lfo.rate': lfo(18),
          'env.attack': 0,
          'env.decay': decay(0.025),
          'env.sustain': 0,
          'env.release': decay(0.025),
        }
      ),
      step(
        'A different spot each time',
        'lfo',
        'RANDOM on the filter.',
        { 'mod.waveform': 'random', 'vcf.mod': 6 },
        'a patter that never settles.'
      ),
      step('Tin', 'filter', 'FREQ high and RES at 8.', {
        'vcf.freq': cutoff(2000),
        'vcf.res': 8,
        'vcf.env': 1.5,
        'vcf.kybd': 0,
      }),
    ],
    context: { 'env.decay': 'In this sound: the size of the drops.' },
    tweaks: [
      turn('lfo.rate', 'Lower LFO/CLK RATE to 7', 'It is easing off.'),
      turn('vcf.res', 'Lower RES to 2', 'Rain on grass.'),
    ],
  },
  {
    id: 'sh101-throttle',
    name: 'Throttle',
    ref: 'A motorbike engine under the bender lever',
    artist: 'Road movies',
    tags: ['fx', 'bender', 'machine'],
    level: 2,
    blurb: 'The lever is the throttle. Mind the neighbours.',
    how: 'An engine is a row of small explosions, and faster explosions make a higher note. So the oscillator plays a pitch low enough to hear the separate beats of it. The bender’s two sliders then do what a throttle does: VCO raises the revs, and VCF opens the exhaust. Push the lever and both go up together.',
    bpm: 90,
    riff: line(
      'G0:31.5 . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      '. . . .',
      '. . . .'
    ),
    steps: [
      step(
        'Explosions',
        'mixer',
        'A narrow pulse, the sub’s pulse two octaves down, and some noise for the exhaust.',
        {
          'mix.saw': 5,
          'mix.pulse': 9,
          'vco.pw': 7.5,
          'vco.pwm_mode': 'man',
          'mix.sub': 8,
          'sub.wave': 'oct2_pulse',
          'mix.noise': 3,
        }
      ),
      step('A silencer', 'filter', 'FREQ low with some RES.', {
        'vcf.freq': cutoff(330),
        'vcf.res': 4,
        'vcf.env': 0,
        'vcf.kybd': 0,
      }),
      step('Leave it running', 'env', 'Full sustain, and a cough at the end.', {
        'env.attack': attack(0.05),
        'env.decay': 0,
        'env.sustain': 10,
        'env.release': decay(0.25),
      }),
      step(
        'Open the throttle',
        'mod',
        'VCO at 10 for a whole octave of revs, and VCF at 6. Push the pitch wheel up.',
        { 'bend.vco': 10, 'bend.vcf': 6, 'bend.lfo_mod': 0 },
        'the engine rising and roaring together.'
      ),
    ],
    context: { 'bend.vcf': 'In this sound: how loud the exhaust gets as the revs climb.' },
    tweaks: [
      turn(
        'bend.vco',
        'Push the pitch wheel up slowly, let it fall, and push again',
        'Up through the gears.'
      ),
      turn('bend.vcf', 'Set the VCF slider to 0', 'A sewing machine.'),
    ],
  },
  {
    id: 'sh101-saucer-landing',
    name: 'Saucer Landing',
    ref: 'The flying saucers of 1950s cinema, with the wobble on the lever',
    artist: '1950s cinema',
    tags: ['fx', 'resonance', 'bender'],
    level: 2,
    blurb: 'A steady hum in the sky. Push the lever and it starts to wobble.',
    how: 'The filter’s whistle is the hum. LFO MOD and the bender’s VCF slider put the LFO on that whistle, but only as far as you push the lever, so the saucer can hang still and then begin to shake. PORTAMENTO on ON moves it from place to place without a step.',
    bpm: 60,
    riff: line('E5:7.5 . . .', '. . . .', 'B4:7.5 . . .', '. . . .'),
    steps: [
      step('A hum in the sky', 'filter', 'RES and KYBD at 10, FREQ at 4.3.', {
        'vcf.res': 10,
        'vcf.kybd': 10,
        'vcf.freq': 4.3,
        'vcf.env': 0,
      }),
      step('Nothing but the filter', 'mixer', 'A little NOISE for the engines.', {
        'mix.saw': 0,
        'mix.pulse': 0,
        'mix.sub': 0,
        'mix.noise': 2.5,
      }),
      step('Drift', 'glide', 'PORTAMENTO on ON at almost a second.', {
        'porta.mode': 'on',
        'porta.time': glide(0.8),
      }),
      step('Appear, disappear', 'env', 'Slow at both ends.', {
        'env.attack': attack(0.4),
        'env.decay': 0,
        'env.sustain': 10,
        'env.release': decay(1.5),
      }),
      step(
        'Wobble',
        'mod',
        'The bender’s VCF slider at 5 and LFO MOD at 7. Push the mod wheel up.',
        {
          'mod.waveform': 'triangle',
          'lfo.rate': lfo(6.5),
          'bend.vcf': 5,
          'bend.lfo_mod': 7,
          'bend.vco': 0,
        },
        'the hum shaking itself into a warble.'
      ),
    ],
    context: { 'bend.lfo_mod': 'In this sound: how frightened the audience should be.' },
    tweaks: [
      turn('bend.lfo_mod', 'Bring the mod wheel up slowly over a held note', 'It has seen you.'),
      turn('lfo.rate', 'Raise LFO/CLK RATE to 8.5 with the wheel up', 'It has fired.'),
    ],
  },
  {
    id: 'sh101-bakelite-bell',
    name: 'Bell in the Hall',
    ref: 'An old telephone’s two bells, struck in turn by one hammer',
    artist: 'Household sounds',
    tags: ['fx', 'trill', 'bell'],
    level: 2,
    blurb: 'Ring ring. It is in the hall, and it is for you.',
    how: 'Inside an old telephone a hammer swings between two bells tuned a little apart, about twenty times a second. The square wave on the pitch is the hammer. It moves so quickly that you do not hear two notes but a rattle with both inside it. RES at the right height makes the metal ring, and the rhythm does the rest.',
    bpm: 60,
    riff: [
      [0, 72, 0.4],
      [0.6, 72, 0.4],
      [3, 72, 0.4],
      [3.6, 72, 0.4],
      [6, 72, 0.4],
      [6.6, 72, 0.4],
    ],
    steps: [
      step(
        'Two small bells',
        'osc',
        'A narrow pulse, with RANGE at 2′ for something small and metal.',
        {
          'mix.saw': 0,
          'mix.sub': 0,
          'mix.pulse': 9,
          'vco.pw': 6,
          'vco.pwm_mode': 'man',
          'vco.range': '2',
        }
      ),
      step(
        'The hammer',
        'lfo',
        'SQUARE on the pitch at twenty a second, four semitones between the bells.',
        { 'mod.waveform': 'square', 'lfo.rate': lfo(20), 'vco.mod': trill(4) },
        'one rattling ring.'
      ),
      step('Metal', 'filter', 'FREQ high with RES past the middle.', {
        'vcf.freq': cutoff(4200),
        'vcf.res': 6.5,
        'vcf.env': 0,
        'vcf.kybd': 0,
      }),
      step('Let the bells die', 'env', 'Full while it rings, then a tail.', {
        'env.attack': 0,
        'env.decay': 0,
        'env.sustain': 10,
        'env.release': decay(0.5),
      }),
    ],
    context: { 'vco.mod': 'In this sound: the interval between the two bells.' },
    tweaks: [
      turn('lfo.rate', 'Lower LFO/CLK RATE to 7', 'Now you can hear there are two bells.'),
      turn('vco.range', 'Turn RANGE to 4′', 'A bigger telephone, in a richer house.'),
    ],
  },
];
