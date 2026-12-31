/**
 * The SH-09's sequences (`f-library-blueprint` t-522): what its modulator plays while a key is held, and lines that lean
 * on it. The modulator keeps its own time and never starts again with a key, so its rate is set to the tempo (`rateFor`)
 * and the words never promise it the downbeat. Songs are in `songs.ts`, effects in `effects.ts`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { beatRiff, riffLine as line } from '@/scripts/app/sounds/riff-songs';
import { rateFor, step, tweak } from '@/scripts/app/sounds/sh-09/kit';

export const SEQUENCES: SoundSpec[] = [
  {
    id: 'sh09-drift-apart',
    name: 'Drifting Apart',
    ref: 'A pattern of eighths with a pulse inside it running a shade too fast, so the two slide past each other',
    artist: 'Minimalism',
    tags: ['seq', 'rhythm', 'minimal'],
    level: 3,
    blurb: 'Set one clock very slightly wrong, on purpose, and listen for a minute.',
    how: 'The keys play at the song’s tempo. The modulator strikes the filter’s envelope at almost the same speed, about one part in thirty faster. At first the two fall together. Then the pulse creeps ahead, until it lands between the notes and answers them, and at last it comes round again. Nothing is changing but the gap. The VCA is on GATE, so you always hear the keys.',
    bpm: 126,
    riff: beatRiff(
      'E3*0.5 B3*0.5 G3*0.5 D4*0.5 E3*0.5 B3*0.5 A3*0.5 E4*0.5 E3*0.5 B3*0.5 G3*0.5 F#4*0.5 E3*0.5 D4*0.5 A3*0.5 B3*0.5'
    ),
    steps: [
      step(
        'osc',
        'A clean wave',
        'The square, and the VCA on GATE so the keys are always heard.',
        { 'vco.wave': 'square', 'vco.range': '8', 'mix.vco': 9, 'mix.sub': 0, 'vca.mode': 'gate' },
        'a hollow, even pattern.'
      ),
      step(
        'env',
        'A second clock',
        'The trigger switch on LFO. RATE is just over two strikes to the beat.',
        {
          'env.mode': 'lfo',
          'env.attack': 0,
          'env.decay': 4.8,
          'env.sustain': 0,
          'env.release': 4.8,
          'lfo.rate': rateFor(126, 0.484),
        },
        'no change yet: the envelope has nowhere to go.'
      ),
      step(
        'filter',
        'Let it be heard',
        'The envelope to the filter, from a low cutoff with resonance.',
        { 'vcf.cutoff': 4.2, 'vcf.res': 5.5, 'vcf.env': 5 },
        'a knock that starts on the notes and slowly walks away from them.'
      ),
    ],
    context: { 'lfo.rate': 'The whole piece. A few hundredths change how long the journey takes.' },
    tweaks: [
      tweak(
        'lfo.rate',
        `Set RATE to ${rateFor(126, 0.5)}, exactly two to the beat`,
        'The two clocks agree, and the music stops moving.'
      ),
      tweak('vcf.env', 'Ride VCF ENV from 2 to 7', 'The second player steps forward and back.'),
    ],
  },
  {
    id: 'sh09-tune-by-dice',
    name: 'Tune by Dice',
    ref: 'A held key that throws out a new, plucked pitch on every beat of the modulator, a melody nobody wrote',
    artist: 'Early computer music',
    tags: ['seq', 'sample-hold', 'rhythm', 'random'],
    level: 1,
    blurb: 'Hold one key. The synth composes. It is not very good, and you cannot stop listening.',
    how: 'The same modulator does two jobs. On Random (S/H) it picks a new pitch each cycle, and with the envelope on LFO it strikes a new note each cycle. As both come from one clock, every pitch gets its own pluck. VCO MOD sets how far the notes may stray from the key, here up to an octave each way. They will not be in any scale.',
    bpm: 112,
    riff: beatRiff('C4*4 G3*4'),
    steps: [
      step(
        'lfo',
        'Throw the dice',
        'Random (S/H) on the pitch, at the top of the slider.',
        { 'lfo.mode': 'sh', 'lfo.rate': rateFor(112, 0.5), 'vco.mod': 10 },
        'a held note leaping about.'
      ),
      step(
        'env',
        'Pluck each throw',
        'The trigger switch on LFO, and a short envelope.',
        {
          'env.mode': 'lfo',
          'env.attack': 0,
          'env.decay': 5.4,
          'env.sustain': 0,
          'env.release': 5.4,
        },
        'a line of separate notes.'
      ),
      step(
        'filter',
        'Give the notes a shape',
        'The square, with the filter plucked too.',
        {
          'vco.wave': 'square',
          'vco.range': '8',
          'mix.vco': 9,
          'vcf.cutoff': 5.6,
          'vcf.res': 4,
          'vcf.env': 3,
        },
        'a small machine thinking aloud.'
      ),
    ],
    context: { 'vco.mod': 'How wild it may be.' },
    tweaks: [
      tweak(
        'vco.mod',
        'Lower VCO MOD to 4',
        'The notes stay close to the key: less mad, and more like a bird.'
      ),
      tweak('lfo.rate', `Raise RATE to ${rateFor(112, 0.25)}`, 'Twice as many ideas a bar.'),
    ],
  },
  {
    id: 'sh09-pump-no-kick',
    name: 'Pump without a Kick',
    ref: 'A sustained line that ducks on every beat as though a drum were pushing it down',
    artist: 'French house',
    tags: ['seq', 'inverted', 'rhythm', 'house'],
    level: 2,
    blurb: 'The sound of a compressor and a kick drum, with neither of them there.',
    how: 'In a club mix the kick pushes the synth down, and it swells back before the next one. Here the modulator strikes an inverted envelope once a beat. Each strike shuts the filter, and the decay lets it open again. The VCA is on GATE, so the note itself is steady. The modulator keeps the tempo but not your place in the bar, so the dip may fall before or after a real drum. By itself, it makes you hear one.',
    bpm: 124,
    riff: beatRiff('A2*4 F2*4 G2*4 E2*3 G2*1'),
    steps: [
      step(
        'osc',
        'A wide, held tone',
        'The pulse swept by the LFO, over the sub-oscillator.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'lfo',
          'vco.pw': 6,
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 6,
          'sub.mode': 'sq1',
          'vca.mode': 'gate',
        },
        'a thick, moving drone.'
      ),
      step(
        'filter',
        'Push down, not up',
        'ENV inverted, and deep. CUTOFF FREQ. is the top of the swell.',
        { 'vcf.envMode': 'env_inv', 'vcf.cutoff': 7.2, 'vcf.env': 5.5, 'vcf.res': 2.5 },
        'the drone going dark and staying there.'
      ),
      step(
        'env',
        'Once a beat',
        'The trigger switch on LFO at one strike to the beat. Decay and release are the same, so the swell carries on when the strike ends.',
        {
          'env.mode': 'lfo',
          'env.attack': 0,
          'env.decay': 6.6,
          'env.sustain': 0,
          'env.release': 6.6,
          'lfo.rate': rateFor(124, 1),
        },
        'a deep, regular breath: down, and up.'
      ),
    ],
    context: {
      'env.release': 'With D, how fast it swells back.',
      'vcf.env': 'How hard the missing kick hits.',
    },
    tweaks: [
      tweak('vcf.env', 'Ride VCF ENV from 2 to 7', 'The drum that is not there gets louder.'),
      tweak('env.decay', 'Lower D and R to 5.5', 'It springs back at once: a nervous flutter.'),
    ],
  },
  {
    id: 'sh09-octave-bounce',
    name: 'Octave Bounce from One Key',
    ref: 'A held key that leaps between two octaves by itself, even and tireless',
    artist: 'Hi-NRG',
    tags: ['seq', 'trill', 'disco', '80s'],
    level: 1,
    blurb: 'The oldest trick in disco, without the sore wrist.',
    how: 'The modulator’s square wave jumps between two values, so on the pitch it makes two notes. VCO MOD at 7.07 makes them an octave apart. They sit half an octave above the key and half an octave below it, so the key you press is never the note you hear. To bounce on A you play the D sharp in the middle.',
    bpm: 128,
    riff: beatRiff('D#3*4 B2*4 C#3*4 A#2*4'),
    steps: [
      step(
        'osc',
        'A bright square',
        'The VCA on GATE: the key only opens it.',
        { 'vco.wave': 'square', 'vco.range': '8', 'mix.vco': 9, 'mix.sub': 0, 'vca.mode': 'gate' },
        'a held note, in the wrong key.'
      ),
      step(
        'lfo',
        'Jump an octave',
        'The modulator on the square, two jumps to the beat. VCO MOD is set by ear until the two notes are the same note.',
        { 'lfo.mode': 'square', 'lfo.rate': rateFor(128, 1), 'vco.mod': 7.07 },
        'low, high, low, high, now in the right key.'
      ),
      step(
        'filter',
        'Round it',
        'A medium cutoff. The filter follows the keys and not the jumps, so the high note is a little darker than it might be.',
        { 'vcf.cutoff': 6.2, 'vcf.res': 3, 'vcf.env': 0 },
        'a clean, springy bounce.'
      ),
    ],
    context: { 'vco.mod': 'The interval. An octave is a narrow target.' },
    tweaks: [
      tweak(
        'vco.mod',
        'Lower VCO MOD to 5.4',
        'A fifth. Now neither note is an octave of the other, and the key sounds foreign.'
      ),
      tweak('lfo.rate', `Raise RATE to ${rateFor(128, 0.5)}`, 'Double time.'),
    ],
  },
  {
    id: 'sh09-three-on-four',
    name: 'Three on Four',
    ref: 'A sixteenth-note sequence in fours with a filter turning over it in threes',
    artist: 'Berlin school',
    tags: ['seq', 'polyrhythm', '70s', 'hypnotic'],
    level: 3,
    blurb: 'The notes repeat every bar. The accent never lands in the same place until the third.',
    how: 'Each turn of the modulator lasts three sixteenths, and the line goes in groups of four. So the bright moment moves along by one note each time, and it takes three beats for the pattern of accents to come back to where it was. You hear a rhythm that nobody is playing. It is made of one slow idea laid over another.',
    bpm: 118,
    riff: line(
      'A2 E3 A3 E3',
      'C4 E3 A3 G3',
      'A2 E3 A3 E3',
      'D4 E3 C4 B3',
      'F2 C3 A3 C3',
      'C4 C3 A3 G3',
      'G2 D3 B3 D3',
      'D4 D3 B3 E3'
    ),
    steps: [
      step(
        'osc',
        'A line of plucks',
        'The sawtooth with a short envelope.',
        {
          'vco.wave': 'saw',
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 3,
          'sub.mode': 'sq1',
          'env.attack': 0,
          'env.decay': 5.5,
          'env.sustain': 1,
          'env.release': 4.5,
        },
        'an even stream of sixteenths.'
      ),
      step(
        'filter',
        'Leave it half shut',
        'A resonant filter in the middle of its travel, with only a little envelope.',
        { 'vcf.cutoff': 5.4, 'vcf.res': 5.5, 'vcf.env': 2 },
        'a darker stream, all one colour.'
      ),
      step(
        'lfo',
        'Turn it in threes',
        'The sine on the filter, one turn every three sixteenths. DELAY TIME at 0, or each new note would send it back to rest.',
        { 'lfo.mode': 'sine', 'lfo.rate': rateFor(118, 0.75), 'lfo.delay': 0, 'vcf.mod': 3.5 },
        'an accent rolling across the beat.'
      ),
    ],
    context: {
      'lfo.rate': 'Three sixteenths to a turn.',
      'lfo.delay': 'It has to be 0 here: these notes are too short for anything to fade in.',
    },
    tweaks: [
      tweak(
        'lfo.rate',
        `Set RATE to ${rateFor(118, 1)}`,
        'One turn a beat. The accent settles down, and so does the music.'
      ),
      tweak(
        'vcf.mod',
        'Ride VCF MOD from 1 to 6',
        'The hidden rhythm comes up through the visible one.'
      ),
    ],
  },
  {
    id: 'sh09-wave-plucks',
    name: 'Plucked by the Wave',
    ref: 'Sixteenths made only by a pulse snapping thin and wide, with the filter and the loudness standing still',
    artist: 'Electroclash',
    tags: ['seq', 'pwm', 'rhythm'],
    level: 2,
    blurb: 'No filter sweep and no volume envelope. The wave does the plucking.',
    how: 'The modulator strikes the envelope, and the envelope goes to one place, the pulse width. At each strike the pulse snaps thin, and it is wide again before the next. The VCA is on GATE and VCF ENV is at 0, so nothing gets louder or brighter in the usual way. It is a dry, wiry rhythm, unlike a filter’s.',
    bpm: 130,
    riff: beatRiff('D3*2 F3*1 D3*1 C3*2 A2*1 C3*1'),
    steps: [
      step(
        'osc',
        'Envelope to pulse',
        'Pulse Width Mod., the switch on ENV, and the slider near the top.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'env',
          'vco.pw': 9.5,
          'vco.range': '8',
          'mix.vco': 10,
          'mix.sub': 3,
          'sub.mode': 'sq1',
          'vca.mode': 'gate',
        },
        'a held, wiry note.'
      ),
      step(
        'env',
        'Strike it in sixteenths',
        'The trigger switch on LFO, with a decay shorter than a step.',
        {
          'env.mode': 'lfo',
          'env.attack': 0,
          'env.decay': 4.6,
          'env.sustain': 0,
          'env.release': 4.6,
          'lfo.rate': rateFor(130, 0.25),
        },
        'ticks with a round note between them.'
      ),
      step(
        'filter',
        'Leave the filter alone',
        'Open enough for the ticks, and quite still.',
        { 'vcf.cutoff': 7.2, 'vcf.res': 2, 'vcf.env': 0 },
        'a rhythm of edges.'
      ),
    ],
    context: { 'vco.pw': 'How sharp the tick is.', 'vcf.env': 'At 0: this is not a filter sound.' },
    tweaks: [
      tweak(
        'vco.pw',
        'Ride PULSE WIDTH from 3 to 9.5',
        'The rhythm fades up out of a plain square.'
      ),
      tweak(
        'vca.mode',
        'Set the VCA to ENV',
        'Now it is an ordinary pluck, and the odd thing about it is gone.'
      ),
    ],
  },
  {
    id: 'sh09-pedal-sequencer',
    name: 'Sequence over its Own Pedal',
    ref: 'A sparse sequence whose last note always hangs on in the dark behind it',
    artist: 'Dark ambient',
    tags: ['seq', 'hold', 'ambient', 'dark'],
    level: 3,
    blurb: 'With the VCA held open, a rest is not silence. It is whatever you played last.',
    how: 'HOLD keeps the VCA open, so the oscillator is always heard through a nearly shut filter. Each key moves the pitch and gives the filter one bright moment. After that, the note stays as a hum until another key moves it. Write the rests with care, because they are the harmony: the note before a gap is the one that fills it.',
    bpm: 92,
    riff: beatRiff(
      'D3*0.5 A3*0.5 D3*0.5 -*1 F3*0.5 E3*0.5 -*0.5 D3*0.5 A3*0.5 C4*0.5 -*1 G3*0.5 A#2*0.5 C3*0.5'
    ),
    steps: [
      step(
        'amp',
        'Hold it open',
        'The VCA on HOLD.',
        {
          'vco.wave': 'saw',
          'vco.range': '8',
          'mix.vco': 7,
          'mix.sub': 6,
          'sub.mode': 'sq1',
          'vca.mode': 'hold',
        },
        'a loud drone that ignores your fingers.'
      ),
      step(
        'filter',
        'Put it out of sight',
        'A low cutoff with a sharp peak.',
        { 'vcf.cutoff': 3.6, 'vcf.res': 7, 'vcf.env': 0 },
        'a dark hum, with a shadow of the wave in it.'
      ),
      step(
        'env',
        'Strike it with the keys',
        'A big, medium-length envelope on the filter.',
        {
          'vcf.env': 5,
          'env.mode': 'gate_trig',
          'env.attack': 0,
          'env.decay': 6.5,
          'env.sustain': 0,
          'env.release': 6.5,
        },
        'bright notes ringing out of the hum, each leaving its pitch behind.'
      ),
    ],
    context: { 'vca.mode': 'On ENV the rests would be empty.' },
    tweaks: [
      tweak(
        'vcf.cutoff',
        'Ride CUTOFF FREQ. from 3 to 5.5',
        'The hum rises until it stands level with the notes.'
      ),
      tweak(
        'vcf.res',
        'Raise RESONANCE to 8.5',
        'The hum starts to sing one of its own harmonics.'
      ),
    ],
  },
  {
    id: 'sh09-mallet-circle',
    name: 'Mallet Circle',
    ref: 'Soft wooden bars struck in a turning six-note figure, made from a filter with next to nothing going in',
    artist: 'Minimalism',
    tags: ['seq', 'sine', 'mallet', 'minimal'],
    level: 2,
    blurb: 'The filter rings like a struck bar, and the pattern goes round like a wheel.',
    how: 'A struck wooden bar is nearly a sine wave that dies away. The filter at full RESONANCE is the sine, and the envelope on the VCA does the dying. A tiny amount of VCF ENV starts each note a touch sharp for the knock of the stick. The figure is six notes long against a bar of eight, so it never starts in the same place twice running.',
    bpm: 138,
    riff: beatRiff(
      'E4*0.5 B3*0.5 G4*0.5 E4*0.5 D4*0.5 B3*0.5 E4*0.5 B3*0.5 G4*0.5 E4*0.5 D4*0.5 B3*0.5 E4*0.5 B3*0.5 A4*0.5 F#4*0.5'
    ),
    steps: [
      step(
        'filter',
        'A bar of wood',
        'A trace of the square to start it, RESONANCE at the top, and the cutoff on the key’s pitch.',
        {
          'vco.wave': 'square',
          'vco.range': '8',
          'mix.vco': 1,
          'mix.sub': 0,
          'vcf.res': 10,
          'vcf.cutoff': 4.3,
        },
        'a pure, held whistle.'
      ),
      step(
        'env',
        'Strike it',
        'No attack, and a decay of a third of a second.',
        {
          'env.attack': 0.5,
          'env.decay': 6.1,
          'env.sustain': 0,
          'env.release': 6.1,
          'out.volume': 9,
        },
        'round, soft notes.'
      ),
      step(
        'filter',
        'The stick',
        'A very little VCF ENV: too much and it is a drum.',
        { 'vcf.env': 0.35 },
        'a small knock at the front.'
      ),
    ],
    context: { 'env.decay': 'How well the bar rings.' },
    tweaks: [
      tweak('env.decay', 'Ride D and R from 5 to 7', 'Dry wood warms into a vibraphone.'),
      tweak('vcf.env', 'Raise VCF ENV to 2', 'The stick has become a drum.'),
    ],
  },
  {
    id: 'sh09-ratchet-hand',
    name: 'Ratchets by Hand',
    ref: 'A pulse that doubles and doubles again as one slider goes up, the roll before the drop',
    artist: 'Techno',
    tags: ['seq', 'rhythm', 'techno', 'build'],
    level: 3,
    blurb: 'Eighths, sixteenths, thirty-seconds, on one key and one slider.',
    how: 'With the envelope on LFO, RATE is not a speed of wobble. It is how many notes there are. One octave of RATE doubles them. The slider is about 1.4 to a doubling, so the hand learns three places: eighths, sixteenths, thirty-seconds. Between them you hear the pulse accelerate, which no sequencer’s ratchet does.',
    bpm: 132,
    riff: beatRiff('G2*4 G2*2 A#2*2'),
    steps: [
      step(
        'osc',
        'Something hard',
        'The sawtooth and the sub, both high.',
        {
          'vco.wave': 'saw',
          'vco.range': '8',
          'mix.vco': 9,
          'out.volume': 9,
          'mix.sub': 5,
          'sub.mode': 'sq1',
        },
        'a buzzing drone.'
      ),
      step(
        'env',
        'Cut it into eighths',
        'The trigger switch on LFO, with a decay short enough to survive being doubled twice.',
        {
          'env.mode': 'lfo',
          'env.attack': 0,
          'env.decay': 4.6,
          'env.sustain': 0,
          'env.release': 4.6,
          'lfo.rate': rateFor(132, 0.5),
        },
        'a plain, dry pulse.'
      ),
      step(
        'filter',
        'Give it teeth',
        'Resonance, and plenty of envelope.',
        { 'vcf.cutoff': 5, 'vcf.res': 5.5, 'vcf.env': 5 },
        'a hard knock, ready to multiply.'
      ),
    ],
    context: {
      'lfo.rate': `Eighths at ${rateFor(132, 0.5)}, sixteenths at ${rateFor(132, 0.25)}, thirty-seconds at ${rateFor(132, 0.125)}.`,
    },
    tweaks: [
      tweak(
        'lfo.rate',
        `Ride RATE from ${rateFor(132, 0.5)} up to ${rateFor(132, 0.125)}, and drop it back on the bar line`,
        'A roll that runs away and is caught.'
      ),
      tweak('env.decay', 'Raise D and R to 6', 'The fast notes fuse into a growl.'),
    ],
  },
  {
    id: 'sh09-telegraph',
    name: 'Telegraph Office',
    ref: 'One pitch, long and short, tapping out a message in the middle of the night',
    artist: 'Radiophonic',
    tags: ['seq', 'rhythm', 'minimal'],
    level: 1,
    blurb: 'Dots and dashes. There is no tune, and you will still learn it by heart.',
    how: 'With one pitch and one loudness, the only thing left to play with is how long the notes are. The VCA is on GATE, so they are exactly as long as you hold them. It is the best patch here for hearing what GATE does: any envelope, even a short one, would round off the message.',
    bpm: 104,
    riff: beatRiff(
      'A4*0.25~0.12 A4*0.25~0.12 A4*0.25~0.12 -*0.25 A4*0.5~0.4 A4*0.5~0.4 A4*0.5~0.4 -*0.5 A4*0.25~0.12 A4*0.25~0.12 A4*0.25~0.12 -*0.25 A4*0.25~0.12 A4*0.5~0.4 A4*0.25~0.12 A4*0.5~0.4 A4*0.25~0.12 A4*0.75~0.4 A4*0.25~0.12 A4*0.5~0.4 A4*0.75~0.7'
    ),
    steps: [
      step(
        'osc',
        'A buzzer',
        'The square, at normal pitch.',
        { 'vco.wave': 'square', 'vco.range': '8', 'mix.vco': 7, 'mix.sub': 0 },
        'a flat beep.'
      ),
      step(
        'amp',
        'A contact',
        'The VCA on GATE: closed or open.',
        { 'vca.mode': 'gate' },
        'dots and dashes with clean ends.'
      ),
      step(
        'filter',
        'An old earpiece',
        'Resonance at a high cutoff, for a small, honking speaker.',
        { 'vcf.cutoff': 5.6, 'vcf.res': 6.5, 'vcf.env': 0 },
        'a message from a long way off.'
      ),
    ],
    context: { 'vca.mode': 'GATE keeps the lengths exact.' },
    tweaks: [
      tweak(
        'vcf.cutoff',
        'Ride CUTOFF FREQ. from 5 to 7',
        'The signal fades and comes back, as short wave does.'
      ),
      tweak(
        'vca.mode',
        'Set the VCA to ENV and raise R to 6',
        'The dots smear into the dashes, and the message is lost.'
      ),
    ],
  },
  {
    id: 'sh09-rain-on-tin',
    name: 'Rain on a Tin Roof',
    ref: 'High, tiny plucks at uneven brightness, like drops on metal',
    artist: 'Ambient',
    tags: ['seq', 'sample-hold', 'ambient'],
    level: 1,
    blurb: 'No two drops hit the roof the same way.',
    how: 'Each note is a very short pluck two octaves up. Random (S/H) gives the filter a new setting several times a second, so one drop is a tick and the next is a ping. The notes are a gentle pattern, but the ear follows the brightness, and that has no pattern at all.',
    bpm: 106,
    riff: beatRiff(
      'A3*0.25 E4*0.5 C4*0.25 G4*0.5 E4*0.25 B4*0.25 A3*0.5 E4*0.25 D4*0.25 A4*0.5 C5*0.25 G4*0.25 E4*0.25 A3*0.5 C4*0.25 F3*0.25 C4*0.5 A4*0.25 G4*0.5 E4*0.25 C4*0.25 G3*0.5 B3*0.25 E4*0.25'
    ),
    steps: [
      step(
        'osc',
        'Go up',
        'The square at 2′.',
        { 'vco.wave': 'square', 'vco.range': '2', 'mix.vco': 9, 'mix.sub': 0 },
        'a piercing, busy line.'
      ),
      step(
        'env',
        'Make drops',
        'A decay of about a seventh of a second.',
        { 'env.attack': 0, 'env.decay': 5, 'env.sustain': 0, 'env.release': 5.4 },
        'small, dry plucks.'
      ),
      step(
        'lfo',
        'Scatter them',
        'Random (S/H) on a resonant filter, faster than the notes.',
        {
          'vcf.cutoff': 6.4,
          'vcf.res': 6,
          'vcf.env': 2,
          'lfo.mode': 'sh',
          'lfo.rate': 8,
          'vcf.mod': 4,
        },
        'ticks, pings and near silences.'
      ),
    ],
    context: { 'vcf.mod': 'How uneven the rain is.' },
    tweaks: [
      tweak('vcf.mod', 'Lower VCF MOD to 0', 'A leaking tap: every drop the same.'),
      tweak('env.release', 'Raise D and R to 6.5', 'The roof starts to ring.'),
    ],
  },
  {
    id: 'sh09-motorway-lights',
    name: 'Motorway Lights',
    ref: 'A rising and falling figure on a slowly turning pulse, passing overhead at an even speed',
    artist: 'Kosmische',
    tags: ['seq', 'pwm', '70s', 'hypnotic'],
    level: 1,
    blurb: 'The same eight notes, with the light on them always changing.',
    how: 'The pulse sweep runs at its own slow speed, and the notes at the tempo. As they never line up, each time round the same note has a slightly different shape. You could loop it for ten minutes. The filter hardly matters here, as the movement is already in the wave.',
    bpm: 134,
    riff: beatRiff(
      'D3*0.5 A3*0.5 D4*0.5 F#4*0.5 A4*0.5 F#4*0.5 D4*0.5 A3*0.5 C3*0.5 G3*0.5 C4*0.5 E4*0.5 G4*0.5 E4*0.5 C4*0.5 G3*0.5'
    ),
    steps: [
      step(
        'osc',
        'A turning pulse',
        'Pulse Width Mod. on LFO, fairly deep.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'lfo',
          'vco.pw': 7.5,
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 2,
          'sub.mode': 'sq1',
        },
        'a hollow, swirling line.'
      ),
      step(
        'lfo',
        'Slow it right down',
        'One turn every couple of seconds.',
        { 'lfo.rate': 2 },
        'a tone that drifts from full to thin and back.'
      ),
      step(
        'env',
        'Run the notes together',
        'A soft pluck with a release that reaches the next note.',
        {
          'env.attack': 1.5,
          'env.decay': 6.4,
          'env.sustain': 3,
          'env.release': 5.6,
          'vcf.cutoff': 6.4,
          'vcf.res': 2,
          'vcf.env': 2,
        },
        'lights going by.'
      ),
    ],
    context: { 'lfo.rate': 'Kept well away from the tempo.' },
    tweaks: [
      tweak('lfo.rate', 'Raise RATE to 5', 'The road surface has got worse.'),
      tweak('vcf.cutoff', 'Ride CUTOFF FREQ. from 5 to 7.5', 'A tunnel, and then the open road.'),
    ],
  },
  {
    id: 'sh09-answering-stab',
    name: 'Answering Stab',
    ref: 'A bright, short stab that only ever comes off the beat, a reply to a drum',
    artist: 'Detroit techno',
    tags: ['seq', 'stab', 'techno'],
    level: 2,
    blurb: 'Two sizes of envelope in one sound: a snap on the filter and a tail on the note.',
    how: 'There is one envelope for both the filter and the loudness, so they cannot have different lengths. But they can have different depths. A small VCF ENV from an open filter hardly closes, and a big one from a shut filter is dark long before the note has died. This is the second kind: it snaps, and leaves a dull tail for the echo to pick up.',
    bpm: 128,
    riff: beatRiff(
      '-*0.5 C4*0.25 -*0.5 C4*0.25 -*0.5 D#4*0.5 -*0.25 C4*0.75 -*0.5 -*0.5 A#3*0.25 -*0.5 A#3*0.25 -*0.5 G3*0.5 -*0.25 A#3*0.25 -*0.5 F4*0.5'
    ),
    steps: [
      step(
        'osc',
        'A dense wave',
        'The sawtooth, with a loud square an octave below.',
        { 'vco.wave': 'saw', 'vco.range': '8', 'mix.vco': 9, 'mix.sub': 8, 'sub.mode': 'sq1' },
        'a thick lead.'
      ),
      step(
        'env',
        'One envelope, medium long',
        'Under half a second, and the same on release.',
        { 'env.attack': 0, 'env.decay': 6.3, 'env.sustain': 0, 'env.release': 6.3 },
        'a pluck with some length to it.'
      ),
      step(
        'filter',
        'Snap it shut early',
        'A low cutoff with a deep envelope and some resonance.',
        { 'vcf.cutoff': 3.4, 'vcf.res': 5, 'vcf.env': 6 },
        'a bright “tk” and a dark “um”.'
      ),
    ],
    context: {
      'vcf.env': 'The snap.',
      'env.decay': 'The tail, and the snap as well: they share it.',
    },
    tweaks: [
      tweak('vcf.cutoff', 'Ride CUTOFF FREQ. from 3 to 5.5', 'The tail lights up behind the snap.'),
      tweak('env.decay', 'Lower D and R to 5', 'A dry click of a stab.'),
    ],
  },
  {
    id: 'sh09-iron-fifths',
    name: 'Iron Fifths',
    ref: 'A hard, dry figure of roots and fifths marching in sixteenths',
    artist: 'EBM',
    tags: ['seq', 'ebm', '80s', 'dark'],
    level: 2,
    blurb: 'Nothing sings, nothing swings, and nobody smiles.',
    how: 'A dry sequence is mostly a matter of release. With R near the bottom, each note is cut off dead, and the silence after it is as hard as the note. The pulse is narrowed by hand for a metal edge. The line uses only roots, fifths and one flattened second, so there is no major or minor to soften it.',
    bpm: 120,
    riff: line(
      'D2 D2 A2 D2',
      'D2 A2 D2 D3',
      'D2 D2 A2 D2',
      'D#2 D2 C3 A2',
      'D2 D2 A2 D2',
      'D2 A2 D2 D3',
      'F2 F2 C3 F2',
      'D#2 D#2 A#2 C2'
    ),
    steps: [
      step(
        'osc',
        'Cut the metal',
        'A narrow pulse, set by hand, with the sub’s pulse far beneath.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'manual',
          'vco.pw': 7,
          'vco.range': '4',
          'mix.vco': 9,
          'sub.mode': 'pulse2',
          'mix.sub': 6,
        },
        'a clattering line.'
      ),
      step(
        'env',
        'Stop it dead',
        'A short decay to a low level, and almost no release.',
        { 'env.attack': 0, 'env.decay': 4.8, 'env.sustain': 2, 'env.release': 1 },
        'hard notes and hard gaps.'
      ),
      step(
        'filter',
        'Harden the front',
        'The envelope opens a resonant filter for an instant.',
        { 'vcf.cutoff': 5.4, 'vcf.res': 5, 'vcf.env': 4 },
        'hammers.'
      ),
    ],
    context: { 'env.release': 'The silence. Do not give it any.' },
    tweaks: [
      tweak('vcf.cutoff', 'Ride CUTOFF FREQ. from 4.5 to 7.5', 'The factory doors open.'),
      tweak('env.release', 'Raise R to 5', 'The gaps fill in, and all the discipline goes.'),
    ],
  },
  {
    id: 'sh09-suction',
    name: 'Suction',
    ref: 'Sixteenths that each open into the next, a sequence that seems to play in reverse',
    artist: 'Minimal techno',
    tags: ['seq', 'inverted', 'minimal', 'techno'],
    level: 2,
    blurb: 'Every note is sucked towards the one that follows it.',
    how: 'With an inverted envelope the brightest part of a note is its end. In a fast line, that means the brightest moment is just before each new note, and the attack that follows is the darkest. The ear hears the tail as a pick-up. It is the sound of tape running backwards, and the notes are still in the right order.',
    bpm: 128,
    riff: line(
      'G2 . G3 G2',
      '. A#3 G2 .',
      'G2 F3 . G2',
      'D3 . C3 D3',
      'G2 . G3 G2',
      '. A#3 G2 .',
      'D#2 D#3 . D#2',
      'F3 . F2 D3'
    ),
    steps: [
      step(
        'osc',
        'A wave with a top',
        'The sawtooth, and the VCA on GATE so the end of each note is as loud as the start.',
        {
          'vco.wave': 'saw',
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 4,
          'sub.mode': 'sq1',
          'vca.mode': 'gate',
        },
        'a bright, square-edged sequence.'
      ),
      step(
        'filter',
        'Pull it shut',
        'ENV inverted and deep, with resonance to mark the movement.',
        { 'vcf.envMode': 'env_inv', 'vcf.cutoff': 7, 'vcf.env': 5.5, 'vcf.res': 5 },
        'dull thuds.'
      ),
      step(
        'env',
        'Let go before the end',
        'A decay a little shorter than a sixteenth.',
        { 'env.attack': 0, 'env.decay': 4.7, 'env.sustain': 0, 'env.release': 3 },
        'a line of small gulps.'
      ),
    ],
    context: { 'env.decay': 'Too long, and no note has time to open.' },
    tweaks: [
      tweak('env.decay', 'Ride D from 4 to 6.2', 'The gulps get later, then vanish.'),
      tweak('vcf.res', 'Raise RESONANCE to 8', 'Each gulp whistles.'),
    ],
  },
  {
    id: 'sh09-chance-gate',
    name: 'Gate by Chance',
    ref: 'A held drone broken into an irregular rhythm by a filter that opens only sometimes',
    artist: 'Glitch',
    tags: ['seq', 'sample-hold', 'glitch', 'random'],
    level: 3,
    blurb: 'Let chance decide which sixteenths you hear.',
    how: 'Set the filter low enough and a random step has to be a high one before anything gets through. Low steps are silence. So Random (S/H), usually a change of tone, becomes a drummer who decides at the last moment. CUTOFF FREQ. is the odds. Turn it down and most steps fail, turn it up and most of them win.',
    bpm: 120,
    riff: beatRiff('E2*4 E2*2 G2*1 D2*1'),
    steps: [
      step(
        'osc',
        'A bright drone',
        'The sawtooth with no sub, so that a closed filter really is silence.',
        { 'vco.wave': 'saw', 'vco.range': '4', 'mix.vco': 10, 'mix.sub': 0, 'vca.mode': 'gate' },
        'a flat, raw buzz.'
      ),
      step(
        'filter',
        'Stack the odds',
        'A cutoff well below the note.',
        { 'vcf.cutoff': 3.8, 'vcf.res': 4, 'vcf.env': 0 },
        'next to nothing.'
      ),
      step(
        'lfo',
        'Deal',
        'Random (S/H) at sixteenths, with VCF MOD at the top.',
        { 'lfo.mode': 'sh', 'lfo.rate': rateFor(120, 0.25), 'vcf.mod': 10 },
        'bursts, stabs and holes, in time and in no pattern.'
      ),
    ],
    context: { 'vcf.cutoff': 'The odds of being heard.' },
    tweaks: [
      tweak(
        'vcf.cutoff',
        'Ride CUTOFF FREQ. from 2.5 to 5.5',
        'A few lucky steps turn into a crowd.'
      ),
      tweak('lfo.rate', `Set RATE to ${rateFor(120, 0.5)}`, 'Slower decisions, and heavier ones.'),
    ],
  },
  {
    id: 'sh09-clockwork-waltz',
    name: 'Clockwork Waltz',
    ref: 'A small, wound-up tune in three, with a tick on every note',
    artist: 'Toy music',
    tags: ['seq', 'waltz', 'toy'],
    level: 1,
    blurb: 'Wind it up, put it on the table, and it turns round and round.',
    how: 'The tick is the envelope on a resonant filter, so short that the filter rings once and stops. The tone behind it is the square, an octave up and very plain. In three-four time the ear leans on the first of each three without any accent being played. That is why the SH-09, which has no accents, can still waltz.',
    bpm: 168,
    riff: beatRiff(
      'G3*1 D4*0.5 B4*0.5 D4*1 G3*1 E4*0.5 C5*0.5 E4*1 F#3*1 D4*0.5 A4*0.5 C5*1 G3*1 B4*1 G4*1'
    ),
    steps: [
      step(
        'osc',
        'A small, plain voice',
        'The square at 4′.',
        { 'vco.wave': 'square', 'vco.range': '4', 'mix.vco': 9, 'mix.sub': 0 },
        'a toy organ.'
      ),
      step(
        'env',
        'Wind the spring',
        'A short decay to nothing, and a release to match.',
        { 'env.attack': 0, 'env.decay': 5.8, 'env.sustain': 0, 'env.release': 5.4 },
        'little plucks.'
      ),
      step(
        'filter',
        'Add the tick',
        'High resonance and a quick push.',
        { 'vcf.cutoff': 5.8, 'vcf.res': 7, 'vcf.env': 3 },
        'a metal comb, and a mechanism behind it.'
      ),
    ],
    context: { 'vcf.res': 'The mechanism.' },
    tweaks: [
      tweak('vcf.res', 'Lower RESONANCE to 1', 'The mechanism stops and only the tune is left.'),
      tweak('vco.range', 'Set RANGE to 2′', 'A smaller toy.'),
    ],
  },
  {
    id: 'sh09-wakes-up',
    name: 'Sequence that Wakes Up',
    ref: 'A legato line that runs perfectly still for a bar and then starts to ripple, by itself',
    artist: 'Progressive trance',
    tags: ['seq', 'delayed', 'legato', 'trance'],
    level: 3,
    blurb: 'The delay counts from the first note of the phrase. By the second bar it is awake.',
    how: 'DELAY TIME begins again on each new note, but only when the note is a new attack. Set the trigger switch to GATE and join the notes, and the whole phrase counts as one. So the sine takes a second and a half to fade in while sixteen notes go by. Lift your hands at the end of the phrase and it goes back to sleep.',
    bpm: 128,
    riff: line(
      'C3^ G3^ C4^ G3^',
      'D#4^ C4^ G3^ C4^',
      'C3^ G3^ C4^ G3^',
      'F4^ C4^ G3^ C4^',
      'G#2^ D#3^ G#3^ D#3^',
      'C4^ G#3^ D#3^ G#3^',
      'A#2^ F3^ A#3^ F3^',
      'D4^ A#3^ F3^ G3'
    ),
    steps: [
      step(
        'osc',
        'A smooth stream',
        'The sawtooth, with the VCA on GATE. The notes touch, so there are no edges.',
        {
          'vco.wave': 'saw',
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 3,
          'sub.mode': 'sq1',
          'vca.mode': 'gate',
        },
        'an unbroken run.'
      ),
      step(
        'env',
        'One phrase, one start',
        'The trigger switch on GATE.',
        { 'env.mode': 'gate', 'vcf.cutoff': 5.4, 'vcf.res': 5.5, 'vcf.env': 0 },
        'the same run, darker.'
      ),
      step(
        'lfo',
        'Wake it late',
        'The sine on the filter, two turns to the beat, with DELAY TIME at the top.',
        { 'lfo.mode': 'sine', 'lfo.rate': rateFor(128, 0.5), 'lfo.delay': 10, 'vcf.mod': 4.5 },
        'a flat first bar, and a second one that ripples.'
      ),
    ],
    context: {
      'env.mode': 'On GATE + TRIG each note would send it back to sleep.',
      'lfo.delay': 'How long it lies in.',
    },
    tweaks: [
      tweak(
        'env.mode',
        'Set it to GATE + TRIG',
        'It never wakes: every note starts the wait again.'
      ),
      tweak('vcf.mod', 'Ride VCF MOD from 2 to 6.5', 'A light sleeper, and then a loud one.'),
    ],
  },
  {
    id: 'sh09-neon-line',
    name: 'Neon Line',
    ref: 'A rolling sawtooth line in sixteenths with a filter that a hand can open',
    artist: 'Italo disco',
    tags: ['seq', 'disco', '80s'],
    level: 1,
    blurb: 'Plain, quick and bright. Much of the 1980s was built on it.',
    how: 'A tune this fast needs a sound that stays out of its way. A short pluck keeps each note clear of the next, and the filter does the dressing up. Move CUTOFF FREQ. over eight bars and one pattern will carry a whole intro.',
    bpm: 126,
    riff: line(
      'A3 A3 E4 A3',
      'D4 A3 C4 B3',
      'A3 A3 E4 A3',
      'G4 E4 D4 C4',
      'F3 F3 C4 F3',
      'D4 C4 A3 G3',
      'G3 G3 D4 G3',
      'E4 D4 B3 G#3'
    ),
    steps: [
      step(
        'osc',
        'The sawtooth',
        'Alone, at normal pitch.',
        { 'vco.wave': 'saw', 'vco.range': '8', 'mix.vco': 9, 'mix.sub': 0 },
        'a harsh, busy line.'
      ),
      step(
        'env',
        'Keep the notes apart',
        'A decay a little longer than a step.',
        { 'env.attack': 0, 'env.decay': 5.4, 'env.sustain': 1, 'env.release': 5 },
        'sixteen clear notes to the bar.'
      ),
      step(
        'filter',
        'Dim the sign',
        'A medium cutoff and a little envelope.',
        { 'vcf.cutoff': 5.4, 'vcf.res': 3.5, 'vcf.env': 2.5 },
        'a glow, ready to be turned up.'
      ),
    ],
    context: { 'vcf.cutoff': 'The slider the song rides.' },
    tweaks: [
      tweak('vcf.cutoff', 'Ride it from 4.5 to 8 and back', 'The sign flickers on.'),
      tweak('env.decay', 'Raise D to 6.5', 'The notes ring into one another.'),
    ],
  },
  {
    id: 'sh09-sliding-stairs',
    name: 'Sliding Staircase',
    ref: 'A whole-tone figure where every step melts into the next, with no floor to stand on',
    artist: 'IDM',
    tags: ['seq', 'glide', 'idm'],
    level: 2,
    blurb: 'The scale has no home note, and the glide has no corners.',
    how: 'PORTAMENTO is about as long as the notes here, so each pitch is reached just as it is time to leave. Large leaps never quite arrive. The scale is whole tones, which have no semitone to pull you home. Shorten the glide and the same notes are only a scale. The envelope still plucks each one, and that is what keeps the time.',
    bpm: 110,
    riff: beatRiff(
      'C4*0.5 E4*0.5 D4*0.5 F#4*0.5 G#3*0.5 A#3*0.5 F#4*0.5 E4*0.5 D4*0.5 A#4*0.5 G#4*0.5 E4*0.5 F#3*0.5 G#3*0.5 A#3*0.5 D4*0.5'
    ),
    steps: [
      step(
        'osc',
        'A soft, hollow wave',
        'The square with a rounded top.',
        {
          'vco.wave': 'square',
          'vco.range': '8',
          'mix.vco': 10,
          'mix.sub': 0,
          'vcf.cutoff': 5.4,
          'vcf.res': 4,
          'vcf.env': 2.5,
        },
        'an odd, even scale.'
      ),
      step(
        'env',
        'Mark the steps',
        'A pluck on every note, so the rhythm is not lost.',
        { 'env.attack': 0, 'env.decay': 6.2, 'env.sustain': 2, 'env.release': 5 },
        'clear steps.'
      ),
      step(
        'glide',
        'Melt them',
        'Nearly a quarter of a second between notes.',
        { 'glide.time': 2.1 },
        'stairs that move while you stand on them.'
      ),
    ],
    context: { 'glide.time': 'As long as a note.' },
    tweaks: [
      tweak(
        'glide.time',
        'Ride PORTAMENTO from 0 to 3.5',
        'A tidy staircase starts to run like wax.'
      ),
      tweak('env.sustain', 'Raise S to 8', 'The steps go, and only the slide is left.'),
    ],
  },
];
