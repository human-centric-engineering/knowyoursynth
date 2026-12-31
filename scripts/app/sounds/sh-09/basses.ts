/**
 * The SH-09's basses (`f-library-blueprint` t-522): one oscillator, its sub, and one envelope that can thin the pulse,
 * work upside down, or be struck by the modulator. The filter follows the keys, so a bass wants CUTOFF FREQ. higher than
 * it looks. Every control a lesson depends on is set in it. Songs are in `songs.ts`, effects in `effects.ts`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { beatRiff, riffLine as line } from '@/scripts/app/sounds/riff-songs';
import { rateFor, step, tweak } from '@/scripts/app/sounds/sh-09/kit';

export const BASSES: SoundSpec[] = [
  {
    id: 'sh09-soul-bass',
    name: 'Round Soul Bass',
    ref: 'A dark square bass that holds each note at one level, the plain, warm floor of a soul rhythm section',
    artist: 'Soul',
    tags: ['bass', 'soul', 'warm'],
    level: 1,
    blurb: 'A square wave with nearly all its edge filtered off: weight, and no fuss.',
    how: 'The filter does one job here: it takes the buzz off the square and leaves the body. Nothing moves it. The VCA is on GATE, so each note is as loud at its end as at its start, and the rhythm comes from when you let go.',
    bpm: 88,
    riff: beatRiff(
      'E2*1 E2*0.5 G2*0.5 A2*0.75 B2*0.25 A2*0.5 G2*0.5 E2*1 D2*0.5 E2*0.5 G2*0.75 F#2*0.25 D2*1'
    ),
    steps: [
      step(
        'osc',
        'Start with the square',
        'WAVEFORM on the square: hollow, with only every other harmonic, so it is rounder than the sawtooth before any filtering.',
        { 'vco.wave': 'square', 'vco.range': '8', 'mix.vco': 9, 'mix.sub': 0 },
        'a hollow, slightly buzzy line.'
      ),
      step(
        'filter',
        'Take the edge off',
        'A low cutoff and no resonance. ENV stays at 0, so the tone is the same all through a note.',
        { 'vcf.cutoff': 5.4, 'vcf.res': 0, 'vcf.env': 0 },
        'the buzz going, and the weight staying.'
      ),
      step(
        'amp',
        'Let the keys do the timing',
        'GATE opens the VCA while a key is down and shuts it when it comes up.',
        { 'vca.mode': 'gate' },
        'notes that stop exactly where your finger leaves.'
      ),
    ],
    context: { 'vcf.cutoff': 'How much of the square’s edge is left.' },
    tweaks: [
      tweak(
        'vcf.cutoff',
        'Raise CUTOFF FREQ. to 6.5',
        'The fingers come back: more edge on every note.'
      ),
      tweak(
        'mix.sub',
        'Bring SUB OSC up to 4',
        'An octave below joins in, and the bass gets wider than the song may need.'
      ),
    ],
  },
  {
    id: 'sh09-backwards-bass',
    name: 'Backwards Bass',
    ref: 'A bass whose filter shuts on the note and opens after it, so the attack is dark and the tail is bright',
    artist: 'Dub techno',
    tags: ['bass', 'inverted', 'techno'],
    level: 1,
    blurb: 'Turn the filter envelope upside down and every note opens instead of closing.',
    how: 'On most synths an envelope opens the filter at the start of a note. The switch beside VCF ENV turns this one over: at its peak the envelope holds the filter shut, and as it decays the filter climbs back to where CUTOFF FREQ. left it. So a note starts as a thud and brightens as it goes.',
    bpm: 118,
    riff: beatRiff('A1*1 -*0.5 A1*0.5 C2*1 -*0.5 E2*0.5 A1*1 -*0.5 G1*0.5 A1*1.5 D2*0.5'),
    steps: [
      step(
        'osc',
        'A sawtooth, for something to uncover',
        'The sweep is only heard if there are high harmonics to bring back.',
        { 'vco.wave': 'saw', 'vco.range': '8', 'mix.vco': 8, 'mix.sub': 4, 'sub.mode': 'sq1' },
        'a bright, buzzing bass.'
      ),
      step(
        'filter',
        'Turn the envelope over',
        'The switch to ENV inverted, with ENV up. CUTOFF FREQ. is now the bright end of the sweep, and not the dark one.',
        { 'vcf.envMode': 'env_inv', 'vcf.cutoff': 7, 'vcf.env': 5, 'vcf.res': 3 },
        'nearly silence: with the envelope full on, the filter is shut.'
      ),
      step(
        'env',
        'Let it open again',
        'No attack, so it shuts at once, and a medium decay to nothing. The VCA is on GATE, or the loudness would die just as the tone arrived.',
        {
          'env.attack': 0,
          'env.decay': 6.5,
          'env.sustain': 0,
          'env.release': 5,
          'vca.mode': 'gate',
        },
        'a dull thump on each note, and then a “wow” that opens out of it.'
      ),
    ],
    context: {
      'vcf.cutoff': 'Where the sweep ends, because the envelope pulls down from it.',
      'env.decay': 'How long the note takes to open.',
    },
    tweaks: [
      tweak(
        'vcf.envMode',
        'Move the switch back to ENV',
        'An ordinary bass again: bright first, dark after.'
      ),
      tweak(
        'env.decay',
        'Lower D to 5',
        'The opening is over almost before the thump has finished.'
      ),
    ],
  },
  {
    id: 'sh09-breathing-bass',
    name: 'Bass that Breathes In',
    ref: 'A legato bass phrase that starts closed and opens once, over the whole phrase',
    artist: 'Deep house',
    tags: ['bass', 'inverted', 'legato', 'house'],
    level: 2,
    blurb: 'Join the notes and the filter opens across all of them. Lift off and it shuts again.',
    how: 'The inverted envelope closes the filter and then lets it rise. With the envelope on GATE it only starts again on a key pressed after all were up, so notes joined together share one long opening. The phrase breathes in, and your gaps decide where the breaths are.',
    bpm: 120,
    riff: line(
      'D2:2^ . D2^ F2^',
      'G2:2^ . A2:2 .',
      '. . C2^ D2^',
      'F2:2^ . D2 .',
      'A#1:2^ . A#1^ D2^',
      'F2:2^ . G2:2 .',
      '. . A1^ C2^',
      'E2:2^ . C2 .'
    ),
    steps: [
      step(
        'osc',
        'Sawtooth and sub',
        'Plenty of harmonics for the filter to let back in.',
        { 'vco.wave': 'saw', 'vco.range': '8', 'mix.vco': 8, 'mix.sub': 5, 'sub.mode': 'sq1' },
        'a thick, bright line.'
      ),
      step(
        'filter',
        'Close it from the key',
        'ENV inverted: the envelope’s peak is the filter’s low point.',
        { 'vcf.envMode': 'env_inv', 'vcf.cutoff': 6.8, 'vcf.env': 5, 'vcf.res': 4 },
        'a muffled bass.'
      ),
      step(
        'env',
        'One envelope to a phrase',
        'The trigger switch on GATE, with a long decay. The VCA is on GATE too, so the loudness holds while the tone climbs.',
        {
          'env.mode': 'gate',
          'env.attack': 0,
          'env.decay': 7.4,
          'env.sustain': 0,
          'env.release': 4,
          'vca.mode': 'gate',
        },
        'joined notes getting brighter one after another, and the first note after a gap dark again.'
      ),
    ],
    context: { 'env.mode': 'GATE is what lets one opening last several notes.' },
    tweaks: [
      tweak(
        'env.mode',
        'Set it to GATE + TRIG',
        'Every note shuts the filter again, and the long breath is chopped into short ones.'
      ),
      tweak(
        'vcf.res',
        'Raise RESONANCE to 6.5',
        'The opening turns into a vowel that slides upward.'
      ),
    ],
  },
  {
    id: 'sh09-thin-to-fat',
    name: 'Thin to Fat',
    ref: 'A pulse bass that starts as a wire and swells into a square, a pluck made by the wave and not the filter',
    artist: 'Synth-pop',
    tags: ['bass', 'pwm', '80s'],
    level: 1,
    blurb: 'The envelope changes the shape of the wave. Each note starts thin and fills out.',
    how: 'With PULSE WIDTH MOD on ENV, the envelope narrows the pulse. It is at its height when the note starts, so the pulse is at its thinnest there, and as the envelope falls the pulse widens to a square. You hear a pluck, but the filter has not moved: ENV on the VCF is at 0.',
    bpm: 112,
    riff: beatRiff(
      'C2*0.5 C2*0.5 G2*0.5 C2*0.5 D#2*0.5 C2*0.5 A#1*0.5 C2*0.5 G#1*0.5 G#1*0.5 D#2*0.5 G#1*0.5 A#1*0.5 A#1*0.5 D2*0.5 F2*0.5'
    ),
    steps: [
      step(
        'osc',
        'Hand the pulse to the envelope',
        'WAVEFORM on Pulse Width Mod., the switch on ENV, and the slider high: that is how thin the pulse gets at the envelope’s peak.',
        { 'vco.wave': 'pwm', 'vco.pwmMode': 'env', 'vco.pw': 9, 'vco.range': '8', 'mix.vco': 9 },
        'a thin, reedy bass.'
      ),
      step(
        'env',
        'Let the envelope fall',
        'A short decay to nothing. The VCA is on GATE, so only the wave is plucked and the loudness stays.',
        {
          'env.attack': 0,
          'env.decay': 5.8,
          'env.sustain': 0,
          'env.release': 3,
          'vca.mode': 'gate',
        },
        'a wiry “t” at the front of each note, and a round body behind it.'
      ),
      step(
        'filter',
        'Keep the filter out of it',
        'Low enough to be a bass, and still.',
        { 'vcf.cutoff': 6.6, 'vcf.res': 0, 'vcf.env': 0 },
        'the same pluck, less glare.'
      ),
    ],
    context: {
      'vco.pw': 'How thin the front of the note is.',
      'vcf.env': 'At 0 on purpose: the filter takes no part.',
    },
    tweaks: [
      tweak(
        'vco.pw',
        'Lower PULSE WIDTH to 5',
        'A gentler pluck: the pulse has less far to come back.'
      ),
      tweak('env.decay', 'Raise D to 7', 'The note takes most of its length to fill out.'),
    ],
  },
  {
    id: 'sh09-nasal-growl',
    name: 'Growl on the Long Notes',
    ref: 'A bass whose pulse closes up while a note is held, round when short and snarling when long',
    artist: 'Post-punk',
    tags: ['bass', 'pwm', 'dark'],
    level: 2,
    blurb: 'Short notes stay round. Hold one and it narrows into a snarl.',
    how: 'The envelope narrows the pulse, and here it takes a slow attack to do it. A short note is over before the pulse has moved. A long one has time to thin right out. You play the tone by how long you hold a key, with no hand on the panel. The VCA is on GATE, so the slow attack is not heard as a slow start.',
    bpm: 132,
    riff: beatRiff('E2*0.5 E2*0.5 E2*0.5 E2*0.5 G2*2 A2*0.5 A2*0.5 B2*1 E2*2'),
    steps: [
      step(
        'osc',
        'A pulse the envelope can close',
        'The switch on ENV, and the slider nearly at the top for a very thin pulse at the end.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'env',
          'vco.pw': 9.3,
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 4,
          'sub.mode': 'sq1',
        },
        'a thin bass, for now.'
      ),
      step(
        'env',
        'Make it wait',
        'A slow attack, and sustain at the top so it stays thin once it gets there.',
        {
          'env.attack': 8,
          'env.decay': 5,
          'env.sustain': 10,
          'env.release': 2,
          'vca.mode': 'gate',
        },
        'round eighth notes, and long notes that tighten into a rasp.'
      ),
      step(
        'filter',
        'Leave the rasp in',
        'High enough that the thin pulse can bite.',
        { 'vcf.cutoff': 7.4, 'vcf.res': 2, 'vcf.env': 0 },
        'a growl that arrives late.'
      ),
    ],
    context: { 'env.attack': 'How long a note has to last before it snarls.' },
    tweaks: [
      tweak('env.attack', 'Lower A to 6', 'Even the eighth notes begin to close.'),
      tweak(
        'mix.sub',
        'Take SUB OSC out',
        'The low end falls away as the pulse thins. The sub was holding it up.'
      ),
    ],
  },
  {
    id: 'sh09-shimmer-bass',
    name: 'Shimmer Bass',
    ref: 'A slow pulse-width sweep under a plain eighth-note bass, the wide bass of early electronic pop',
    artist: 'Synth-pop',
    tags: ['bass', 'pwm', '80s', 'warm'],
    level: 1,
    blurb: 'One oscillator that sounds like two, slightly apart.',
    how: 'The LFO sweeps the pulse from wide to narrow and back. The harmonics slide against each other as two oscillators’ would if they were a hair out of tune. The sweep never stops for a new note, so every note catches it at a different place.',
    bpm: 124,
    riff: beatRiff(
      'F1*0.5 F1*0.5 F2*0.5 F1*0.5 G#1*0.5 G#1*0.5 C2*0.5 G#1*0.5 C#2*0.5 C#2*0.5 G#1*0.5 C#2*0.5 D#2*0.5 D#2*0.5 A#1*0.5 C2*0.5'
    ),
    steps: [
      step(
        'osc',
        'Sweep the pulse',
        'WAVEFORM on Pulse Width Mod. and the switch on LFO. The slider sets how far.',
        { 'vco.wave': 'pwm', 'vco.pwmMode': 'lfo', 'vco.pw': 7.5, 'vco.range': '8', 'mix.vco': 9 },
        'a bass that seems to turn slowly.'
      ),
      step(
        'lfo',
        'Slow it down',
        'Under one sweep a second. Faster than that and it stops sounding like two oscillators and starts to wobble.',
        { 'lfo.rate': 2.8 },
        'a slow, wide movement that has nothing to do with the beat.'
      ),
      step(
        'filter',
        'Round it off',
        'A medium cutoff with a small push from the envelope at each attack.',
        {
          'vcf.cutoff': 6.2,
          'vcf.res': 1,
          'vcf.env': 2,
          'env.attack': 0,
          'env.decay': 5.5,
          'env.sustain': 4,
          'env.release': 2,
        },
        'a soft front on every note, and the shimmer behind.'
      ),
    ],
    context: { 'lfo.rate': 'The speed of the shimmer.' },
    tweaks: [
      tweak('lfo.rate', 'Raise RATE to 6', 'The second oscillator seems to go badly out of tune.'),
      tweak(
        'vco.pwmMode',
        'Set the switch to MANUAL',
        'The movement stops, and one thin pulse is left.'
      ),
    ],
  },
  {
    id: 'sh09-late-wobble',
    name: 'Late Wobble',
    ref: 'Held sub notes that start still and begin to wobble by themselves, a bass for half-time garage',
    artist: 'UK garage',
    tags: ['bass', 'wobble', 'delayed', 'garage'],
    level: 2,
    blurb: 'Tap a note and it is clean. Hold it and the wobble fades in.',
    how: 'DELAY TIME is meant for vibrato, but it holds back the sine wherever it goes, and here it goes to the filter. A short note ends before the wobble arrives. A long one starts plain, then opens and closes in triplets. RATE is three to a beat at this tempo.',
    bpm: 134,
    riff: beatRiff('G1*0.5 -*1 G1*0.5 A#1*0.5 -*0.5 G1*1 D#2*4'),
    steps: [
      step(
        'osc',
        'Square over sub',
        'Two hollow waves an octave apart.',
        { 'vco.wave': 'square', 'vco.range': '8', 'mix.vco': 8, 'mix.sub': 7, 'sub.mode': 'sq1' },
        'a big, plain bass.'
      ),
      step(
        'filter',
        'Set the middle of the wobble',
        'The sine swings both ways from CUTOFF FREQ., so it sits halfway between dark and bright.',
        { 'vcf.cutoff': 5.6, 'vcf.res': 4, 'vcf.env': 0, 'env.release': 3 },
        'a dull, steady tone.'
      ),
      step(
        'lfo',
        'Send in the sine, late',
        'VCF MOD well up, three cycles to the beat, and DELAY TIME holding it back.',
        { 'lfo.mode': 'sine', 'lfo.rate': rateFor(134, 1 / 3), 'lfo.delay': 5, 'vcf.mod': 5 },
        'the short notes staying clean, and the long one starting to chew.'
      ),
    ],
    context: {
      'lfo.delay': 'How long a note must last before it moves.',
      'vcf.mod': 'How deep the wobble gets.',
    },
    tweaks: [
      tweak(
        'lfo.delay',
        'Drop DELAY TIME to 0',
        'Every note wobbles from the start, and the clean ones are gone.'
      ),
      tweak('vcf.mod', 'Raise VCF MOD to 7', 'The wobble closes all the way between beats.'),
    ],
  },
  {
    id: 'sh09-italo-octaves',
    name: 'Italo Octaves',
    ref: 'A sawtooth bass jumping between octaves on every eighth, the engine of Italo disco',
    artist: 'Italo disco',
    tags: ['bass', 'disco', '80s'],
    level: 1,
    blurb: 'Low, high, low, high: a tight sawtooth that keeps the floor moving.',
    how: 'The envelope is short, so there is air between the notes and the octave jumps stay clear. It moves the filter and the loudness together: one envelope does both jobs, which is why the note gets darker as it gets quieter.',
    bpm: 122,
    riff: beatRiff(
      'A1*0.5 A2*0.5 A1*0.5 A2*0.5 A1*0.5 A2*0.5 G2*0.5 E2*0.5 F1*0.5 F2*0.5 F1*0.5 F2*0.5 G1*0.5 G2*0.5 B1*0.5 D2*0.5'
    ),
    steps: [
      step(
        'osc',
        'The sawtooth',
        'Every harmonic, so the filter has something to pluck.',
        { 'vco.wave': 'saw', 'vco.range': '8', 'mix.vco': 9, 'mix.sub': 3, 'sub.mode': 'sq1' },
        'a bright, raw bass.'
      ),
      step(
        'env',
        'Short notes',
        'A quick decay to nothing, and a release to match.',
        { 'env.attack': 0, 'env.decay': 5.3, 'env.sustain': 0, 'env.release': 5 },
        'each note tucked in before the next.'
      ),
      step(
        'filter',
        'Pluck the filter too',
        'A low cutoff, with the same envelope opening it.',
        { 'vcf.cutoff': 5, 'vcf.res': 3, 'vcf.env': 4.5 },
        'a snap on every eighth note.'
      ),
    ],
    context: { 'env.decay': 'The gap between notes, as much as their length.' },
    tweaks: [
      tweak('env.decay', 'Raise D to 6.5', 'The octaves run into each other and the bounce goes.'),
      tweak(
        'vcf.env',
        'Ride VCF ENV between 3 and 6',
        'The snap gets harder and softer without the line changing.'
      ),
    ],
  },
  {
    id: 'sh09-held-eighths',
    name: 'One Finger, Eight to the Bar',
    ref: 'Straight eighth notes played by the modulator while the hand only holds a key, a machine-pumped disco bass',
    artist: 'Italo disco',
    tags: ['bass', 'disco', 'rhythm'],
    level: 1,
    blurb: 'Hold one key and the synth plays the eighth notes for you.',
    how: 'The envelope’s trigger switch is on LFO. The modulator starts the envelope again on every cycle, for as long as a key is down, so RATE is the speed of the bass and your hand is only choosing the root. The modulator keeps its own time and does not wait for your key, so the pulses are even but may not land on your downbeat.',
    bpm: 126,
    riff: beatRiff('D2*4 A#1*4 C2*4 A1*4'),
    steps: [
      step(
        'osc',
        'Sawtooth and sub',
        'A full sound, as there is only one note at a time to fill the bar.',
        { 'vco.wave': 'saw', 'vco.range': '8', 'mix.vco': 8, 'mix.sub': 5, 'sub.mode': 'sq1' },
        'a long, buzzing note.'
      ),
      step(
        'env',
        'Let the modulator strike',
        'The switch to LFO, and a short envelope with no sustain.',
        {
          'env.mode': 'lfo',
          'env.attack': 0,
          'env.decay': 5.4,
          'env.sustain': 0,
          'env.release': 5.4,
          'lfo.rate': rateFor(126, 0.5),
        },
        'the long note breaking into eighths.'
      ),
      step(
        'filter',
        'A knock on each one',
        'The same envelope opens the filter.',
        { 'vcf.cutoff': 5, 'vcf.res': 3, 'vcf.env': 4.5 },
        'a firm, even pump.'
      ),
    ],
    context: { 'lfo.rate': 'The tempo. Everything else about the rhythm is fixed.' },
    tweaks: [
      tweak(
        'lfo.rate',
        `Raise RATE to ${rateFor(126, 0.25)}`,
        'Twice as many notes, and you have not moved a finger.'
      ),
      tweak(
        'env.mode',
        'Set the switch to GATE + TRIG',
        'One pluck a key: the pump was all the modulator’s.'
      ),
    ],
  },
  {
    id: 'sh09-body-motor',
    name: 'Body Motor',
    ref: 'Sixteenth notes struck by the modulator with the filter opened by hand, a hard, sweaty machine bass',
    artist: 'EBM',
    tags: ['bass', 'ebm', 'rhythm', 'dark'],
    level: 2,
    blurb: 'A held key, sixteenths from the modulator, and one hand on the filter.',
    how: 'The modulator strikes the envelope four times a beat, so your left hand has nothing to do but hold a root. That frees the right one. Ride CUTOFF FREQ. and the whole engine opens and shuts while the rhythm runs on. The decay is shorter than the gap between strikes, which keeps the hits apart.',
    bpm: 118,
    riff: beatRiff('E2*3 G2*1 E2*3 D2*1'),
    steps: [
      step(
        'osc',
        'A hard edge',
        'The pulse, narrowed by hand, with a sub-oscillator to keep it heavy.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'manual',
          'vco.pw': 4,
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 6,
          'sub.mode': 'sq1',
        },
        'a thick, nasal drone.'
      ),
      step(
        'env',
        'Four strikes to the beat',
        'LFO trigger, and a decay a little under a sixteenth.',
        {
          'env.mode': 'lfo',
          'env.attack': 0,
          'env.decay': 4.6,
          'env.sustain': 0,
          'env.release': 4.6,
          'lfo.rate': rateFor(118, 0.25),
        },
        'a rattling stream of hits.'
      ),
      step(
        'filter',
        'Give the hand a filter',
        'Resonance up, and a cutoff low enough to climb from.',
        { 'vcf.cutoff': 4.8, 'vcf.res': 5, 'vcf.env': 5 },
        'dark, clipped knocks, waiting to be opened.'
      ),
    ],
    context: { 'vcf.cutoff': 'The control to ride.' },
    tweaks: [
      tweak(
        'vcf.cutoff',
        'Ride it from 4.8 up to 6.5 over two bars, and back',
        'The motor comes out from behind a door and goes back in.'
      ),
      tweak('env.decay', 'Raise D and R to 5.5', 'The hits smear into a growl.'),
    ],
  },
  {
    id: 'sh09-keys-against-clock',
    name: 'Keys against the Clock',
    ref: 'A dotted bass line cut into sixteenths by the modulator, two rhythms from one voice',
    artist: 'Electro house',
    tags: ['bass', 'rhythm', 'house'],
    level: 3,
    blurb: 'You play threes. The filter keeps knocking in fours.',
    how: 'The VCA is on GATE, so the loudness follows your fingers. The envelope is on LFO and only moves the filter. That makes two rhythms at once: the keys say when there is sound, and the modulator says when it is bright. Play dotted notes and the knocks fall in a different place inside each one.',
    bpm: 126,
    riff: beatRiff(
      'F2*0.75 F2*0.75 G#2*0.75 F2*0.75 C2*0.5 D#2*0.5 F2*0.75 F2*0.75 A#2*0.75 G#2*0.75 D#2*0.5 C2*0.5'
    ),
    steps: [
      step(
        'amp',
        'Loudness from the keys',
        'GATE: full on while a key is down.',
        {
          'vco.wave': 'saw',
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 5,
          'sub.mode': 'sq1',
          'vca.mode': 'gate',
        },
        'a plain dotted line.'
      ),
      step(
        'env',
        'Brightness from the modulator',
        'The envelope on LFO at four to the beat, sent only to the filter.',
        {
          'env.mode': 'lfo',
          'env.attack': 0,
          'env.decay': 4.8,
          'env.sustain': 0,
          'env.release': 4.8,
          'lfo.rate': rateFor(126, 0.25),
          'vcf.cutoff': 4.4,
          'vcf.env': 6,
        },
        'a steady tick inside every note, whatever the keys do.'
      ),
      step(
        'filter',
        'Make the tick speak',
        'Resonance gives each knock a pitch of its own.',
        { 'vcf.res': 6 },
        'a second, higher rhythm riding on the first.'
      ),
    ],
    context: {
      'vca.mode': 'On GATE the envelope cannot touch the loudness, so the rhythms stay apart.',
      'vcf.env': 'How loud the modulator’s rhythm is, next to yours.',
    },
    tweaks: [
      tweak('vcf.env', 'Ride VCF ENV from 3 to 7', 'The sixteenths come forward until they lead.'),
      tweak(
        'vca.mode',
        'Set the VCA to ENV',
        'Both rhythms collapse into one: now the modulator chops the loudness too.'
      ),
    ],
  },
  {
    id: 'sh09-dice-bass',
    name: 'Loaded Dice Bass',
    ref: 'A tight funk line with a new filter setting on each sixteenth, chosen by chance',
    artist: 'Electro-funk',
    tags: ['bass', 'sample-hold', 'funk'],
    level: 2,
    blurb: 'The notes are yours. How bright each one is, is not.',
    how: 'Random (S/H) picks a value and holds it until the next cycle. At four cycles to the beat each sixteenth gets its own brightness, so a line that repeats never repeats exactly. DELAY TIME does nothing here: it only holds back the sine.',
    bpm: 108,
    riff: beatRiff(
      'D2*0.25 D2*0.5 D2*0.25 F2*0.25 D2*0.25 -*0.25 C2*0.25 D2*0.25 D2*0.5 A2*0.25 G2*0.25 F2*0.25 D2*0.5 G1*0.25 G1*0.5 G2*0.25 F2*0.25 D2*0.25 -*0.25 A#1*0.25 C2*0.25 C2*0.5 C#2*0.25 D2*0.5 A1*0.5'
    ),
    steps: [
      step(
        'env',
        'A tight pluck',
        'Sawtooth, sub, and a decay about a sixteenth long.',
        {
          'vco.wave': 'saw',
          'vco.range': '8',
          'mix.vco': 8,
          'mix.sub': 5,
          'sub.mode': 'sq1',
          'env.attack': 0,
          'env.decay': 5.2,
          'env.sustain': 1,
          'env.release': 3.5,
        },
        'a dry, clipped bass.'
      ),
      step(
        'filter',
        'A resonant middle',
        'Halfway open, so chance can push it either way.',
        { 'vcf.cutoff': 6, 'vcf.res': 6, 'vcf.env': 2 },
        'a quacking edge, the same on every note.'
      ),
      step(
        'lfo',
        'Roll for every sixteenth',
        'The modulator on Random (S/H), at the speed of the line.',
        { 'lfo.mode': 'sh', 'lfo.rate': rateFor(108, 0.25), 'vcf.mod': 4 },
        'some notes barking and others nearly shut.'
      ),
    ],
    context: { 'vcf.mod': 'How far a roll can move the tone.' },
    tweaks: [
      tweak('vcf.mod', 'Raise VCF MOD to 7', 'Some notes vanish and others shout.'),
      tweak(
        'lfo.rate',
        `Lower RATE to ${rateFor(108, 1)}`,
        'One roll a beat, so the notes change in groups.'
      ),
    ],
  },
  {
    id: 'sh09-rubber-funk',
    name: 'Rubber Funk',
    ref: 'A narrow pulse two octaves under a square, bouncing and wet, a party-funk synth bass',
    artist: 'Funk',
    tags: ['bass', 'funk', '70s'],
    level: 2,
    blurb: 'The sub-oscillator’s narrow pulse gives the low end a rubbery twang.',
    how: 'SUB OSC has three settings, and the third is a narrow pulse two octaves down. It has far more harmonics than the squares, so it is heard as a twang and not only felt. Play high up the keys, as here, and the sub lands in the bass. The filter envelope stretches each note and lets it snap back.',
    bpm: 100,
    riff: line(
      'G3 . . G3',
      '. F3^ G3 .',
      'A#3 . G3 .',
      'F3 D3 . C3',
      'G3 . . G3',
      '. F3^ G3 .',
      'C4 . A#3^ G3',
      '. F3 D3 F3'
    ),
    steps: [
      step(
        'osc',
        'Send the sub down two octaves',
        'The switch to the pulse, 2 OCT DOWN, and more of it than of the VCO.',
        {
          'vco.wave': 'square',
          'vco.range': '8',
          'mix.vco': 4,
          'sub.mode': 'pulse2',
          'mix.sub': 9,
        },
        'a twanging bass with a hollow shadow above.'
      ),
      step(
        'filter',
        'Stretch it',
        'A low cutoff that the envelope pulls open, with resonance for the wet sound.',
        { 'vcf.cutoff': 3.4, 'vcf.res': 5.5, 'vcf.env': 5.5 },
        'a round “dwow” on each note.'
      ),
      step(
        'env',
        'Let it snap back',
        'A medium decay with a little sustain.',
        {
          'env.attack': 1,
          'env.decay': 5.7,
          'env.sustain': 2,
          'env.release': 3.5,
          'glide.time': 1,
        },
        'bounce, and a small slide into the joined notes.'
      ),
    ],
    context: {
      'sub.mode': 'The pulse is the twang.',
      'mix.vco': 'Low: the sub is the bass here, and the VCO is its overtone.',
    },
    tweaks: [
      tweak(
        'sub.mode',
        'Switch the sub to the square, 2 OCT DOWN',
        'The twang goes and a softer thud is left.'
      ),
      tweak('vcf.res', 'Push RESONANCE to 7.5', 'Rubber turns to jelly.'),
    ],
  },
  {
    id: 'sh09-roots-bass',
    name: 'Roots Bass',
    ref: 'A bass with almost no top at all, slow and enormous, for a one-drop',
    artist: 'Roots reggae',
    tags: ['bass', 'reggae', 'sub'],
    level: 1,
    blurb: 'Nothing but the bottom. You feel where it moves more than you hear it.',
    how: 'CUTOFF FREQ. sits close to the pitch of the note, and the filter falls away steeply above it. Because it follows the keys, the high notes stay as dark as the low ones. What is left of the square is nearly a sine.',
    bpm: 74,
    riff: beatRiff('-*1 A2*0.5 A2*0.5 C3*0.5 A2*0.5 G2*1 -*1 E2*0.5 G2*0.5 A2*1.5 E2*0.5'),
    steps: [
      step(
        'osc',
        'The square, and nothing under it',
        'These notes are low enough by themselves.',
        { 'vco.wave': 'square', 'vco.range': '8', 'mix.vco': 10, 'mix.sub': 0 },
        'a hollow line.'
      ),
      step(
        'filter',
        'Close the lid',
        'Down until only the first harmonic is left.',
        { 'vcf.cutoff': 4.4, 'vcf.res': 1, 'vcf.env': 0 },
        'a soft, heavy hum.'
      ),
      step(
        'env',
        'Soften the ends',
        'A few milliseconds of attack so there is no click, and a short release.',
        { 'env.attack': 3.5, 'env.decay': 7, 'env.sustain': 7, 'env.release': 4.5 },
        'round notes with a clear gap at the start of each bar.'
      ),
    ],
    context: { 'vcf.cutoff': 'How much of the note a small speaker will play.' },
    tweaks: [
      tweak('vcf.cutoff', 'Raise CUTOFF FREQ. to 5.5', 'You can hear a finger on the string.'),
      tweak(
        'env.attack',
        'Drop A to 0',
        'A small click on each note, which cuts through a busy mix.'
      ),
    ],
  },
  {
    id: 'sh09-dub-filter-hand',
    name: 'Dub Pressure',
    ref: 'A steppers bass with the filter worked from the desk, heavy one bar and hollow the next',
    artist: 'Dub',
    tags: ['bass', 'dub', 'reggae'],
    level: 2,
    blurb: 'The bass never changes its line. The mixing desk plays it.',
    how: 'Resonance on a bass does two things: it lifts the frequencies at the cutoff, and it thins what is below. Slide CUTOFF FREQ. up and the peak walks through the harmonics one at a time, so a steady line seems to talk. The engineer does that, and not the player.',
    bpm: 128,
    riff: beatRiff(
      'D2*0.5 -*0.5 D2*0.5 F2*0.5 -*0.5 D2*0.5 A1*1 D2*0.5 -*0.5 D2*0.5 F2*0.5 G2*0.5 F2*0.5 C2*1'
    ),
    steps: [
      step(
        'osc',
        'Weight from the sub',
        'A square an octave under the sawtooth.',
        { 'vco.wave': 'saw', 'vco.range': '8', 'mix.vco': 6, 'mix.sub': 9, 'sub.mode': 'sq1' },
        'a wide, rough bass.'
      ),
      step(
        'env',
        'Even notes',
        'Straight on, straight off.',
        { 'env.attack': 1.5, 'env.decay': 5, 'env.sustain': 8, 'env.release': 3 },
        'a marching line.'
      ),
      step(
        'filter',
        'Set the peak and leave it to the hand',
        'High resonance and a low cutoff, with no envelope. The song moves the slider.',
        { 'vcf.cutoff': 4.6, 'vcf.res': 7, 'vcf.env': 0 },
        'a dark hum with one ringing harmonic on top.'
      ),
    ],
    context: { 'vcf.cutoff': 'Move it slowly, and the harmonics come out one by one.' },
    tweaks: [
      tweak(
        'vcf.cutoff',
        'Ride it from 4.6 to 7 and back over two bars',
        'The line speaks a slow, round word.'
      ),
      tweak('vcf.res', 'Lower RESONANCE to 3', 'The same move now only gets brighter.'),
    ],
  },
  {
    id: 'sh09-walking-upright',
    name: 'Walking Upright',
    ref: 'A plucked, woody walking line, a double bass in a small room',
    artist: 'Jazz',
    tags: ['bass', 'jazz', 'plucked'],
    level: 2,
    blurb: 'A soft pluck, a woody body, and a tail that dies before the next beat.',
    how: 'A plucked string is brightest as it is let go and darker from then on. The envelope does that with a small push on the filter. The attack is a few milliseconds long, for the flesh of the finger, and the sustain is nearly nothing, because no string holds.',
    bpm: 138,
    riff: beatRiff(
      'F2*1 A2*1 C3*1 D3*1 D#3*1 D3*1 C3*1 A2*1 A#2*1 D3*1 F3*1 D3*1 C3*1 A2*1 G2*1 E2*1'
    ),
    steps: [
      step(
        'osc',
        'Narrow the pulse a little',
        'Set by hand. A slightly narrow pulse has the woody overtones a square lacks.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'manual',
          'vco.pw': 3,
          'vco.range': '16',
          'mix.vco': 10,
          'mix.sub': 0,
        },
        'a reedy, low tone.'
      ),
      step(
        'env',
        'A finger, and a dying string',
        'A touch of attack, and a decay a little longer than a beat.',
        { 'env.attack': 2.8, 'env.decay': 7, 'env.sustain': 1, 'env.release': 5 },
        'notes that fade as they are held.'
      ),
      step(
        'filter',
        'Darken it as it fades',
        'Low cutoff, small envelope.',
        { 'vcf.cutoff': 4.6, 'vcf.res': 1.5, 'vcf.env': 2.5 },
        'a thump with wood in it.'
      ),
    ],
    context: { 'env.attack': 'Soft, so the note is plucked and not switched on.' },
    tweaks: [
      tweak('vcf.env', 'Raise VCF ENV to 4', 'The string slaps the fingerboard.'),
      tweak('env.decay', 'Lower D to 6', 'A damped string, stopped by the left hand.'),
    ],
  },
  {
    id: 'sh09-fretless-singer',
    name: 'Fretless Singer',
    ref: 'A gliding bass with vibrato that comes late, a fretless line that sings its long notes',
    artist: 'Jazz fusion',
    tags: ['bass', 'glide', 'delayed', 'fusion'],
    level: 2,
    blurb: 'The notes slide into place, settle, and then begin to sing.',
    how: 'Two things make a fretless: the finger slides to each note, and it rocks once it is there. PORTAMENTO does the first. DELAY TIME does the second, by holding the vibrato back until the slide is over. Turn the delay off and the two get in each other’s way.',
    bpm: 80,
    riff: beatRiff('D3*2.5 A2*0.5 C3*1 G2*2.5 A2*0.5 A#2*0.5 C3*0.5 A2*3 E2*1 F2*1 G2*0.5 A2*2.5'),
    steps: [
      step(
        'osc',
        'A mellow sawtooth',
        'An octave down, with most of the edge filtered away.',
        {
          'vco.wave': 'saw',
          'vco.range': '16',
          'mix.vco': 10,
          'mix.sub': 0,
          'vcf.cutoff': 4.6,
          'vcf.res': 4,
          'vcf.env': 1.5,
        },
        'a warm, slightly nasal bass.'
      ),
      step(
        'glide',
        'Slide to the note',
        'About a tenth of a second.',
        {
          'glide.time': 1.5,
          'env.attack': 4,
          'env.decay': 7.5,
          'env.sustain': 6,
          'env.release': 4.5,
        },
        'each note arriving from the last one.'
      ),
      step(
        'lfo',
        'Then rock the finger',
        'A slow vibrato, faded in over most of a second.',
        { 'lfo.mode': 'sine', 'lfo.rate': 6.6, 'lfo.delay': 6, 'vco.mod': 1.6 },
        'long notes that settle first and sing after.'
      ),
    ],
    context: { 'lfo.delay': 'Longer than the glide, so they never overlap.' },
    tweaks: [
      tweak('glide.time', 'Raise PORTAMENTO to 2.5', 'The slides are the tune now.'),
      tweak(
        'vco.mod',
        'Ride VCO MOD from 0 to 2.5 on the long notes',
        'The vibrato deepens as if the player leaned in.'
      ),
    ],
  },
  {
    id: 'sh09-picked-bass',
    name: 'Picked Bass',
    ref: 'A thin pulse played in hard eighth notes high up the neck, a cold, driving post-punk bass',
    artist: 'Post-punk',
    tags: ['bass', 'dark', '80s'],
    level: 1,
    blurb: 'A thin pulse, played high, that carries the tune the guitar leaves out.',
    how: 'On MANUAL, PULSE WIDTH is a tone control: at 0 it is a square, and near the top it is thin and wiry like a plectrum on a string. Nothing sweeps it. The bass is high enough to be the melody.',
    bpm: 144,
    riff: beatRiff(
      'E3*0.5 E3*0.5 E3*0.5 G3*0.5 F#3*0.5 F#3*0.5 D3*0.5 D3*0.5 C3*0.5 C3*0.5 C3*0.5 E3*0.5 D3*0.5 D3*0.5 B2*0.5 B2*0.5'
    ),
    steps: [
      step(
        'osc',
        'Set the width by hand',
        'The switch in the middle, on MANUAL, and the slider past halfway.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'manual',
          'vco.pw': 6.5,
          'vco.range': '16',
          'mix.vco': 10,
          'mix.sub': 0,
        },
        'a wiry, hollow twang.'
      ),
      step(
        'env',
        'Pick every note',
        'A decay that falls most of the way, and a quick release.',
        { 'env.attack': 0, 'env.decay': 6.3, 'env.sustain': 3, 'env.release': 2.5 },
        'hard, even downstrokes.'
      ),
      step(
        'filter',
        'Take off the glare',
        'Mostly open, with a small click from the envelope.',
        { 'vcf.cutoff': 6, 'vcf.res': 1, 'vcf.env': 2.5 },
        'metal strings through an old amplifier.'
      ),
    ],
    context: { 'vco.pw': 'The tone control: square at 0, wire at the top.' },
    tweaks: [
      tweak(
        'vco.pw',
        'Move PULSE WIDTH from 0 to 9 while it plays',
        'A round bass gets thinner until only the pick is left.'
      ),
      tweak('vco.range', 'Set RANGE to 32′', 'An octave lower, where it stops being the tune.'),
    ],
  },
  {
    id: 'sh09-basement-pulse',
    name: 'Basement Pulse',
    ref: 'One low note on a narrow pulse, closing in, the bass of a low-budget horror film',
    artist: 'Horror film score',
    tags: ['bass', 'dark', 'film', '80s'],
    level: 2,
    blurb: 'A buzzing low pulse that stays on one note for too long.',
    how: 'A narrow pulse has nearly as much energy in its high harmonics as in its low ones, so it buzzes at any pitch. Put the sub-oscillator’s pulse under a square and shut the filter most of the way: the buzz is still there, behind a door. The envelope is slow to close, so each stab leaks a little light.',
    bpm: 96,
    riff: beatRiff(
      'E3*0.5 E3*0.5 E3*0.5 E3*0.5 E3*0.5 E3*0.5 F3*0.5 E3*0.5 E3*0.5 E3*0.5 E3*0.5 E3*0.5 D#3*0.5 D#3*0.5 B2*1'
    ),
    steps: [
      step(
        'osc',
        'Two low waves',
        'The square at 8′, with the sub’s narrow pulse two octaves under it.',
        {
          'vco.wave': 'square',
          'vco.range': '8',
          'mix.vco': 5,
          'sub.mode': 'pulse2',
          'mix.sub': 9,
        },
        'a coarse, buzzing bass.'
      ),
      step(
        'filter',
        'Shut the door',
        'A low cutoff, no resonance, and a small opening from the envelope.',
        { 'vcf.cutoff': 3.6, 'vcf.res': 2, 'vcf.env': 3 },
        'the buzz, muffled.'
      ),
      step(
        'env',
        'Even footsteps',
        'A decay longer than the notes, so they never quite finish.',
        { 'env.attack': 0, 'env.decay': 6.4, 'env.sustain': 2, 'env.release': 4 },
        'a pulse that keeps coming.'
      ),
    ],
    context: { 'vcf.cutoff': 'The door. Open it slowly.' },
    tweaks: [
      tweak('vcf.cutoff', 'Ride it from 3.6 to 5.5 over four bars', 'Whatever it is gets closer.'),
      tweak('env.decay', 'Lower D to 5', 'Footsteps turn into ticking.'),
    ],
  },
  {
    id: 'sh09-filter-sub',
    name: 'Bass from the Filter',
    ref: 'A pure sine bass sung by the filter alone, long and booming, for slow trap',
    artist: 'Trap',
    tags: ['bass', 'sub', 'sine'],
    level: 2,
    blurb: 'Turn the oscillator nearly off, turn the resonance up, and play the filter.',
    how: 'With RESONANCE at the top the filter rings by itself, on a sine wave at its own cutoff. It follows the keyboard, so it can play a tune. CUTOFF FREQ. is now a tuning control: at 4.3 the filter rings at the pitch of the key. The SH-09 has no sine wave to choose, and this is how to get one.',
    bpm: 140,
    riff: beatRiff('E2*2.5 E2*0.5 G2*1 E2*1.5 D2*0.5 B1*2'),
    steps: [
      step(
        'mixer',
        'Hush the oscillator',
        'SUB OSC at 0 and the VCO at 1, so quiet that you will not miss it. Its only job is to set the filter ringing at once.',
        { 'vco.wave': 'square', 'vco.range': '8', 'mix.vco': 1, 'mix.sub': 0 },
        'next to nothing.'
      ),
      step(
        'filter',
        'Make the filter ring',
        'RESONANCE at the top, and CUTOFF FREQ. on the key’s own pitch.',
        { 'vcf.res': 10, 'vcf.cutoff': 4.3, 'vcf.env': 0 },
        'a clean, deep sine.'
      ),
      step(
        'env',
        'A boom',
        'No attack, a long decay, and a release that lets the last note fall away.',
        { 'env.attack': 1, 'env.decay': 8, 'env.sustain': 0, 'env.release': 6.5, 'out.volume': 9 },
        'long, dying booms.'
      ),
    ],
    context: { 'vcf.cutoff': 'It tunes the bass. A tenth of the slider is more than a semitone.' },
    tweaks: [
      tweak(
        'vcf.env',
        'Raise VCF ENV to 1',
        'A thud at the front: the pitch starts high and drops.'
      ),
      tweak('vcf.cutoff', 'Move CUTOFF FREQ. to 5.2', 'The same line an octave up.'),
    ],
  },
  {
    id: 'sh09-kick-and-bass',
    name: 'Kick and Bass in One',
    ref: 'A sine that dives onto each note, a drum and a bass line played by one filter',
    artist: 'Miami bass',
    tags: ['bass', 'sub', 'drums', '80s'],
    level: 3,
    blurb: 'Each note starts with a kick drum, and the kick lands on the pitch.',
    how: 'The filter is ringing on its own, and the envelope moves it. That is a pitch sweep: high at the start, down to the key’s note. Make the sweep fast and the ear takes it for a drum. The VCA is on GATE, so the note holds after the drop. One envelope makes the kick, and your finger makes the bass.',
    bpm: 128,
    riff: beatRiff(
      'C2*0.75 C2*0.25 -*0.5 C2*0.5 D#2*0.5 -*0.5 G1*1 C2*0.75 C2*0.25 -*0.5 A#1*0.5 G1*0.5 -*0.5 A#1*1'
    ),
    steps: [
      step(
        'filter',
        'A ringing filter',
        'A trace of the square to start it, RESONANCE at the top, and the cutoff on the key’s pitch.',
        {
          'vco.wave': 'square',
          'vco.range': '8',
          'mix.vco': 1,
          'mix.sub': 0,
          'vcf.res': 10,
          'vcf.cutoff': 4.3,
        },
        'a plain sine.'
      ),
      step(
        'env',
        'Drop onto the note',
        'A very short decay to nothing, and a lot of VCF ENV: the filter starts about three octaves up and falls in under a tenth of a second.',
        { 'env.attack': 0, 'env.decay': 4.2, 'env.sustain': 0, 'env.release': 3, 'vcf.env': 4.5 },
        'a thump on the front of the note.'
      ),
      step(
        'amp',
        'Hold what is left',
        'The VCA on GATE. On ENV the bass would vanish with the thump.',
        { 'vca.mode': 'gate', 'out.volume': 9 },
        'a kick with a bass note coming out of it.'
      ),
    ],
    context: {
      'env.decay': 'How quickly the kick becomes a note.',
      'vcf.env': 'How high the kick starts.',
    },
    tweaks: [
      tweak(
        'env.decay',
        'Ride D from 4.2 to 6',
        'The thump stretches into a falling tom, and then a siren.'
      ),
      tweak('vca.mode', 'Set the VCA to ENV', 'Only the drum is left.'),
    ],
  },
  {
    id: 'sh09-lever-growl',
    name: 'Growl on the Lever',
    ref: 'A resonant bass whose filter is on the bender: push for a snarl, pull for a thud',
    artist: 'Industrial',
    tags: ['bass', 'bender', 'industrial'],
    level: 3,
    blurb: 'The bender has a slider for the filter. Put the growl there and play it with a thumb.',
    how: 'The BENDER lever moves two things, and each has its own slider. With VCO down and VCF up, the lever leaves the pitch alone and works the filter: one way it brightens, the other way it shuts. It springs back to the middle, so the tone always comes home. A slider would stay where you left it.',
    bpm: 112,
    riff: beatRiff('E2*0.75 E2*0.25 -*0.5 E2*0.5 G2*2 E2*0.75 E2*0.25 -*0.5 D2*0.5 A#1*2'),
    steps: [
      step(
        'osc',
        'A rough bass',
        'A narrow pulse over the sub-oscillator.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'manual',
          'vco.pw': 5,
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 6,
          'sub.mode': 'sq1',
        },
        'a nasal, heavy drone.'
      ),
      step(
        'filter',
        'Rest it in the middle',
        'Halfway closed with a strong peak, so there is somewhere to go in both directions.',
        {
          'vcf.cutoff': 5.2,
          'vcf.res': 6.5,
          'vcf.env': 2,
          'env.attack': 0,
          'env.decay': 5.5,
          'env.sustain': 7,
          'env.release': 3,
        },
        'a closed, throaty line.'
      ),
      step(
        'mod',
        'Put the filter on the lever',
        'The bender’s VCF slider up and its VCO slider down. The pitch wheel is the lever here, and the song moves it on the long notes.',
        { 'bend.vcf': 8, 'bend.vco': 0 },
        'a snarl when the pitch wheel goes up, and the pitch not moving at all.'
      ),
    ],
    context: {
      'bend.vcf': 'How far the lever can open or shut the filter.',
      'bend.vco': 'At 0, so the lever never bends the note.',
    },
    tweaks: [
      tweak(
        'bend.vcf',
        'Push the pitch wheel up through a long note, then let go',
        'The growl opens and drops back by itself.'
      ),
      tweak(
        'bend.vco',
        'Raise the bender’s VCO slider to 3',
        'The snarl now climbs in pitch as well.'
      ),
    ],
  },
  {
    id: 'sh09-upside-down-acid',
    name: 'Acid Upside Down',
    ref: 'A resonant bass line whose squelch runs backwards, sucked in and spat out',
    artist: 'Acid techno',
    tags: ['bass', 'acid', 'inverted', 'techno'],
    level: 3,
    blurb: 'All the resonance of an acid line, with the squelch going the wrong way.',
    how: 'An acid squelch is a resonant peak falling through the harmonics. Turn the envelope over and the peak rises instead. The note starts shut and the squelch comes at the end, just before the next one cuts it off. Accents turn into gulps. Lengthen the decay and fewer notes have time to open.',
    bpm: 134,
    riff: line(
      'A1 A1 A2 A1',
      'C2^ A1 . G1',
      'A1 A1 E2^ D2',
      '. C2 A1 .',
      'A1 A2 . A1',
      'D#2^ D2 A1 .',
      'G1 A1 C2 A1',
      'E2^ D#2 D2 C2'
    ),
    steps: [
      step(
        'osc',
        'Plain sawtooth',
        'The whole harmonic series, for the peak to walk through.',
        { 'vco.wave': 'saw', 'vco.range': '8', 'mix.vco': 9, 'mix.sub': 0 },
        'a bare, buzzing line.'
      ),
      step(
        'filter',
        'A peak, pulled downwards',
        'High resonance, with the envelope inverted. CUTOFF FREQ. is where the peak comes back to.',
        { 'vcf.envMode': 'env_inv', 'vcf.cutoff': 6.6, 'vcf.env': 5, 'vcf.res': 8 },
        'a line with its mouth shut.'
      ),
      step(
        'env',
        'Time the gulp',
        'A decay close to the length of a sixteenth. The VCA is on GATE, or the squelch would arrive in silence.',
        {
          'env.attack': 0,
          'env.decay': 4.8,
          'env.sustain': 0,
          'env.release': 4,
          'vca.mode': 'gate',
          'glide.time': 0.8,
        },
        'every note going “wip” and not “pew”.'
      ),
    ],
    context: { 'env.decay': 'How late the squelch comes. This is the slider to ride.' },
    tweaks: [
      tweak(
        'env.decay',
        'Ride D from 4.4 to 6.5',
        'The squelches slide later and later, until most notes never open.'
      ),
      tweak('vcf.envMode', 'Set the switch to ENV', 'The usual acid, squelch first.'),
    ],
  },
  {
    id: 'sh09-one-osc-reese',
    name: 'Reese from One Oscillator',
    ref: 'A churning, hollow bass from a fast pulse-width sweep, standing in for two detuned oscillators',
    artist: 'Jungle',
    tags: ['bass', 'pwm', 'jungle', 'dark'],
    level: 3,
    blurb: 'A bass that is usually two oscillators fighting. This is one, shaken.',
    how: 'Two sawtooths a little out of tune beat against each other, and that churning is the sound jungle was built on. The SH-09 has one oscillator, but its pulse can be swept. Set the sweep to a couple of times a second and to its full depth and the harmonics cancel and come back in much the same way. The sub-oscillator does not sweep, so the bottom holds still under it.',
    bpm: 166,
    riff: beatRiff('F1*1.5 G#1*0.5 F1*2 D#1*1.5 F1*0.5 C2*2'),
    steps: [
      step(
        'osc',
        'Shake the pulse hard',
        'The switch on LFO and the slider at the top.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'lfo',
          'vco.pw': 10,
          'vco.range': '8',
          'mix.vco': 10,
          'lfo.rate': 5,
        },
        'a rolling, hollow buzz.'
      ),
      step(
        'mixer',
        'Nail the bottom down',
        'The sub-oscillator is a plain square an octave below, and the sweep never touches it.',
        { 'mix.sub': 5, 'sub.mode': 'sq1' },
        'the churn above, and a steady floor.'
      ),
      step(
        'filter',
        'Darken it',
        'Low, with a slow opening by hand in the song. A little glide joins the notes.',
        { 'vcf.cutoff': 6, 'vcf.res': 2, 'vcf.env': 0, 'glide.time': 1.2, 'env.release': 3 },
        'a menacing, moving murk.'
      ),
    ],
    context: {
      'lfo.rate': 'The speed of the churn.',
      'vcf.cutoff': 'How much of the churn gets out.',
    },
    tweaks: [
      tweak(
        'lfo.rate',
        'Ride RATE from 3 to 6.5',
        'The beating speeds up, as if the oscillators were being pulled apart.'
      ),
      tweak('mix.sub', 'Take SUB OSC down to 0', 'The floor starts to heave with the rest.'),
    ],
  },
  {
    id: 'sh09-listens-to-itself',
    name: 'Bass that Hears Itself',
    ref: 'A bass whose own loudness opens its own filter, by a cable from the output back to the input',
    artist: 'Experimental electronic',
    tags: ['bass', 'follower', 'experimental'],
    level: 3,
    blurb:
      'Plug the output into the input, and the synth gets brighter because it is getting louder.',
    how: 'EXT AUDIO IN feeds an envelope follower, which turns loudness into a voltage. It is there so another instrument can open this filter. Give it the SH-09’s own output and it listens to itself: a louder note opens the filter, an open filter is louder still, and the two settle on a balance. VOLUME is now part of the sound.',
    bpm: 96,
    riff: beatRiff('A1*1.5 C2*0.5 D2*1 E2*1 A1*1.5 G1*0.5 A1*2'),
    steps: [
      step(
        'patch',
        'Plug it into itself',
        'A cable from OUTPUT to EXT AUDIO IN. EXT stays at 0 in the mixer, so the sound does not go round: only its loudness does.',
        { 'mix.ext': 0, 'out.volume': 9.5 },
        'no difference yet.',
        [['j.output', 'j.extIn']]
      ),
      step(
        'osc',
        'Be loud',
        'The sawtooth and the sub-oscillator both high. The follower needs something to follow.',
        { 'vco.wave': 'saw', 'vco.range': '8', 'mix.vco': 10, 'mix.sub': 8, 'sub.mode': 'sq1' },
        'a big, plain bass.'
      ),
      step(
        'filter',
        'Give the filter to the follower',
        'The switch up to ENV FOL’R and ENV well up. The cutoff starts low, and the sound opens it.',
        { 'vcf.envMode': 'env_fol', 'vcf.env': 9, 'vcf.cutoff': 5.4, 'vcf.res': 4 },
        'a warmer, wider bass.'
      ),
      step(
        'env',
        'Swell into it',
        'A slow attack makes the loudness climb, and the brightness follows.',
        { 'env.attack': 6.8, 'env.decay': 6, 'env.sustain': 8, 'env.release': 5 },
        'notes that bloom as they grow, and close as they die.'
      ),
    ],
    context: {
      'out.volume':
        'It is inside the loop: turn it down and the bass gets darker as well as quieter.',
      'vcf.env': 'How closely the filter listens.',
    },
    tweaks: [
      tweak(
        'out.volume',
        'Lower VOLUME to 6',
        'Quieter, and dull: the filter hardly hears anything.'
      ),
      tweak(
        'mix.ext',
        'Raise EXT to 6',
        'The sound itself goes round the loop now, and comes back thicker and rougher.'
      ),
    ],
  },
  {
    id: 'sh09-house-organ-bass',
    name: 'House Organ Bass',
    ref: 'A knocking square bass with a click at the front, an electronic organ’s pedals on a club system',
    artist: 'House',
    tags: ['bass', 'house', 'organ', '90s'],
    level: 1,
    blurb: 'A short knock, a hollow body, and off again. It lives between the kicks.',
    how: 'The envelope is so short that all it does is click. The VCA is on GATE and ignores it, so the click sits on the front of a note that otherwise holds steady. That is how a drawbar organ behaves: a knock from the contacts, and then a tone that does not move.',
    bpm: 124,
    riff: beatRiff(
      '-*0.5 C3*0.5 -*0.25 C3*0.25 -*0.5 G2*0.5 -*0.25 A#2*0.75 C3*0.5 -*0.5 C3*0.5 -*0.25 D#3*0.25 -*0.5 C3*0.5 -*0.25 A#2*0.25 G2*0.5 A#2*0.5'
    ),
    steps: [
      step(
        'osc',
        'Square and sub-square',
        'Two pipes an octave apart.',
        { 'vco.wave': 'square', 'vco.range': '16', 'mix.vco': 9, 'mix.sub': 0 },
        'a hollow, steady tone.'
      ),
      step(
        'amp',
        'On and off',
        'The VCA on GATE.',
        { 'vca.mode': 'gate' },
        'blocks of sound with square corners.'
      ),
      step(
        'filter',
        'Add the knock',
        'A very short decay on the filter, and a fair amount of it.',
        {
          'vcf.cutoff': 5,
          'vcf.res': 2,
          'vcf.env': 5,
          'env.attack': 0,
          'env.decay': 3.6,
          'env.sustain': 0,
          'env.release': 2,
        },
        'a wooden knock on each note.'
      ),
    ],
    context: { 'env.decay': 'The length of the knock, and not of the note.' },
    tweaks: [
      tweak('env.decay', 'Raise D to 5', 'The knock becomes a pluck and the organ is gone.'),
      tweak('vcf.cutoff', 'Raise CUTOFF FREQ. to 6.2', 'More of the pipe, and less of the pedal.'),
    ],
  },
  {
    id: 'sh09-motorway-eighths',
    name: 'Motorway Eighths',
    ref: 'Even eighth notes on one chord for as long as the road lasts, a motorik bass',
    artist: 'Krautrock',
    tags: ['bass', 'motorik', '70s'],
    level: 1,
    blurb: 'It does very little, for a long time, and that is the point.',
    how: 'Every note is the same length and the same loudness, and the filter never moves. What changes is slow enough to miss: two notes here, and one there. A pattern this plain lets you hear the tone itself, so set CUTOFF FREQ. with care.',
    bpm: 150,
    riff: beatRiff(
      'E2*0.5 E2*0.5 E2*0.5 E2*0.5 E2*0.5 E2*0.5 E2*0.5 B2*0.5 E2*0.5 E2*0.5 E2*0.5 E2*0.5 E2*0.5 E2*0.5 D2*0.5 D2*0.5'
    ),
    steps: [
      step(
        'osc',
        'Sawtooth over sub',
        'Both at the same level.',
        { 'vco.wave': 'saw', 'vco.range': '8', 'mix.vco': 7, 'mix.sub': 7, 'sub.mode': 'sq1' },
        'a full, open buzz.'
      ),
      step(
        'filter',
        'Find the tone and stay there',
        'A medium cutoff with a trace of resonance, and no envelope.',
        { 'vcf.cutoff': 6, 'vcf.res': 2.5, 'vcf.env': 0 },
        'a warm engine note.'
      ),
      step(
        'env',
        'Leave a small gap',
        'Full sustain and a quick release.',
        { 'env.attack': 1, 'env.decay': 4, 'env.sustain': 9, 'env.release': 2 },
        'eighth notes that touch and do not blur.'
      ),
    ],
    context: { 'vcf.cutoff': 'The whole character of the patch is here.' },
    tweaks: [
      tweak(
        'vcf.cutoff',
        'Ride it from 5.5 to 6.8 so slowly that nobody notices',
        'The road brightens, and you cannot say when.'
      ),
      tweak('env.release', 'Raise R to 5', 'The gaps close and the pulse turns to a hum.'),
    ],
  },
  {
    id: 'sh09-never-lets-go',
    name: 'Bass that Never Lets Go',
    ref: 'A bass held open between the notes, so the rests are full of the last one',
    artist: 'Industrial techno',
    tags: ['bass', 'hold', 'techno', 'dark'],
    level: 3,
    blurb: 'Lift every finger. It is still there, waiting, with the lid on.',
    how: 'With the VCA on HOLD the sound never stops, and keys no longer turn it on. They do two other things: they change its pitch, and they strike the envelope, which opens the filter. So a note is a burst of brightness on a tone that was already there. In the rests you hear the last pitch, dark.',
    bpm: 130,
    riff: beatRiff(
      'F1*0.25 -*0.5 F1*0.25 -*0.5 G#1*0.5 F1*0.25 -*0.75 C2*0.5 A#1*0.5 F1*0.25 -*0.5 F1*0.25 -*0.5 D#2*0.5 C#2*0.25 -*0.75 C2*1'
    ),
    steps: [
      step(
        'osc',
        'A deep, rough tone',
        'The sawtooth with a square under it.',
        { 'vco.wave': 'saw', 'vco.range': '8', 'mix.vco': 8, 'mix.sub': 6, 'sub.mode': 'sq1' },
        'an ordinary bass.'
      ),
      step(
        'amp',
        'Leave the door open',
        'The VCA on HOLD: no key is needed.',
        { 'vca.mode': 'hold' },
        'a drone that will not stop.'
      ),
      step(
        'filter',
        'Keep it dark until it is struck',
        'A low cutoff and a strong, short envelope. The keys now play the filter.',
        {
          'vcf.cutoff': 4.2,
          'vcf.res': 6,
          'vcf.env': 5.5,
          'env.attack': 0,
          'env.decay': 5.6,
          'env.sustain': 0,
          'env.release': 5.6,
        },
        'barks out of a low, constant hum.'
      ),
    ],
    context: {
      'vca.mode': 'HOLD is what fills the rests.',
      'vcf.cutoff': 'How much of the hum you hear between notes.',
    },
    tweaks: [
      tweak('vcf.cutoff', 'Ride it from 3.5 to 5.8', 'The hum rises to meet the barks.'),
      tweak(
        'vca.mode',
        'Set the VCA to ENV',
        'The same line with silence in the gaps, and much less menace.'
      ),
    ],
  },
  {
    id: 'sh09-hammer-ons',
    name: 'Hammer-ons',
    ref: 'A slippery finger-funk line where only the first note of each group is plucked',
    artist: 'Funk',
    tags: ['bass', 'funk', 'legato'],
    level: 3,
    blurb: 'Pluck one, hammer two. The left hand does the talking.',
    how: 'A bass player plucks a string and then hammers more notes out of it without plucking again. With the envelope on GATE the SH-09 does the same: a key pressed while another is down changes the pitch and leaves the envelope alone. The decay is long, so each hammered note is darker than the one before, as on a dying string. Play it detached and it is a different line.',
    bpm: 104,
    riff: line(
      'E2 . G2^ A2^',
      'A#2^ A2^ G2 .',
      'E2 . D3^ B2^',
      'G2 . E2 .',
      'A2 . C3^ D3^',
      'D#3^ D3^ C3 .',
      'B2^ A2^ G2^ F#2',
      '. E2 D2^ D#2'
    ),
    steps: [
      step(
        'osc',
        'A string',
        'A slightly narrow pulse with a square under it.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'manual',
          'vco.pw': 4,
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 4,
          'sub.mode': 'sq1',
        },
        'a woody buzz.'
      ),
      step(
        'env',
        'Pluck only after a gap',
        'The trigger switch on GATE. A long decay to a low sustain, and a short release.',
        {
          'env.mode': 'gate',
          'env.attack': 0,
          'env.decay': 6.6,
          'env.sustain': 1.5,
          'env.release': 3,
        },
        'groups of notes fading together, and a new pluck after each gap.'
      ),
      step(
        'filter',
        'Let the fade be heard',
        'The filter follows the same envelope down.',
        { 'vcf.cutoff': 4.8, 'vcf.res': 4, 'vcf.env': 5 },
        'bright first notes, with softer ones tumbling out of them.'
      ),
    ],
    context: {
      'env.mode': 'GATE: one pluck to a group.',
      'env.decay': 'How many hammered notes one pluck can carry.',
    },
    tweaks: [
      tweak(
        'env.mode',
        'Set it to GATE + TRIG',
        'Every note is plucked and the slipperiness is gone.'
      ),
      tweak(
        'env.decay',
        'Ride D from 5.5 to 7.5',
        'Short, and the hammered notes die. Long, and they ring on.'
      ),
    ],
  },
  {
    id: 'sh09-boogie-pop',
    name: 'Boogie Pop',
    ref: 'A fat, springy synth bass with a bright pop on the high notes, for early-1980s boogie',
    artist: 'Boogie',
    tags: ['bass', 'boogie', 'funk', '80s'],
    level: 2,
    blurb: 'Low notes push and high notes pop, with one setting for both.',
    how: 'The filter follows the keys, so a high note opens it as far above the note as a low one does. The pop comes from the envelope and the resonance: together they put a ring on the front of each note, and up high that ring lands where the ear is sharpest. Jump an octave and the bass answers itself.',
    bpm: 112,
    riff: beatRiff(
      'C2*0.5 C2*0.25 C3*0.25 -*0.25 C2*0.25 D#2*0.25 E2*0.25 G2*0.5 A2*0.25 A#2*0.25 C3*0.5 G2*0.5 F1*0.5 F1*0.25 F2*0.25 -*0.25 F1*0.25 G#1*0.25 A1*0.25 C2*0.5 D2*0.25 D#2*0.25 F2*0.5 A#1*0.5'
    ),
    steps: [
      step(
        'osc',
        'Both waves up',
        'The sawtooth for the pop, and the sub for the push.',
        { 'vco.wave': 'saw', 'vco.range': '8', 'mix.vco': 9, 'mix.sub': 7, 'sub.mode': 'sq1' },
        'a wide, coarse bass.'
      ),
      step(
        'filter',
        'Put a spring in it',
        'Resonance at the middle, and the envelope opening it four octaves.',
        { 'vcf.cutoff': 4.7, 'vcf.res': 5, 'vcf.env': 5.7 },
        'a chewy front on each note.'
      ),
      step(
        'env',
        'Not too short',
        'A decay that leaves some body, and a little sustain for the long notes.',
        { 'env.attack': 0, 'env.decay': 5.6, 'env.sustain': 3, 'env.release': 3 },
        'a bass that bounces on its own floor.'
      ),
    ],
    context: { 'vcf.env': 'The size of the pop.' },
    tweaks: [
      tweak('vcf.env', 'Ride it from 4 to 7', 'From a polite push to a slap.'),
      tweak('vcf.res', 'Lower RESONANCE to 2', 'It loses its spring and becomes a plain fat bass.'),
    ],
  },
  {
    id: 'sh09-ballad-floor',
    name: 'Ballad Floor',
    ref: 'Long, soft bass notes that swell in under a slow song and overlap nothing',
    artist: 'Pop ballad',
    tags: ['bass', 'soft', 'ballad'],
    level: 1,
    blurb: 'It arrives after the beat, stays warm, and leaves quietly.',
    how: 'A tenth of a second of attack is not heard as slow. It is heard as gentle. The release is longer than usual, so the bass leaves the way it came. One envelope sets both, and with VCF ENV up a little the note also warms as it rises.',
    bpm: 66,
    riff: beatRiff('C2*3 G1*1 A1*3 E2*1 F1*3 C2*1 G1*2 B1*2'),
    steps: [
      step(
        'osc',
        'A square and its shadow',
        'The sub-oscillator is quiet, just enough to widen it.',
        { 'vco.wave': 'square', 'vco.range': '8', 'mix.vco': 9, 'mix.sub': 3, 'sub.mode': 'sq1' },
        'a hollow, steady bass.'
      ),
      step(
        'env',
        'Soft hands',
        'A gentle attack and an unhurried release.',
        { 'env.attack': 6, 'env.decay': 6, 'env.sustain': 8, 'env.release': 6 },
        'notes that lean in and lean out.'
      ),
      step(
        'filter',
        'Warm it as it rises',
        'A low cutoff with a small lift from the envelope.',
        { 'vcf.cutoff': 4.8, 'vcf.res': 0.5, 'vcf.env': 1.5 },
        'a glow in the middle of each note.'
      ),
    ],
    context: { 'env.attack': 'The kindness of the note.' },
    tweaks: [
      tweak('env.attack', 'Raise A to 7.5', 'It comes in late enough to feel sleepy.'),
      tweak('vcf.env', 'Raise VCF ENV to 3.5', 'The swell turns into a brass player’s.'),
    ],
  },
  {
    id: 'sh09-chant-bass',
    name: 'Chanting Bass',
    ref: 'A bass that says “yoi” on every note, the filter opening and closing like a mouth',
    artist: 'Electro-funk',
    tags: ['bass', 'vocal', 'funk'],
    level: 2,
    blurb: 'A slow enough attack on the filter turns a bass into a mouth.',
    how: 'A filter that opens at once goes “ow”. One that takes a tenth of a second to open goes “yow”. So the attack is where the consonant is. RESONANCE makes the vowel, and the VCA is on GATE so that the slow attack shapes only the word, not the loudness.',
    bpm: 106,
    riff: beatRiff(
      'D2*0.75 D2*0.75 F2*0.5 D2*1 -*0.5 C2*0.5 D2*0.75 D2*0.75 G2*0.5 A2*1 F2*0.5 C2*0.5'
    ),
    steps: [
      step(
        'osc',
        'A voice box',
        'The sawtooth, with a little sub below.',
        { 'vco.wave': 'saw', 'vco.range': '8', 'mix.vco': 9, 'mix.sub': 4, 'sub.mode': 'sq1' },
        'a raw buzz.'
      ),
      step(
        'filter',
        'A mouth',
        'A low cutoff, a lot of envelope, and resonance for the vowel.',
        { 'vcf.cutoff': 3.8, 'vcf.res': 7, 'vcf.env': 5.5 },
        'a tone that wants to speak.'
      ),
      step(
        'env',
        'The consonant',
        'Attack slow enough to hear, a matching decay, and the VCA on GATE.',
        {
          'env.attack': 6,
          'env.decay': 5.8,
          'env.sustain': 2,
          'env.release': 3,
          'vca.mode': 'gate',
        },
        '“yoi, yoi”, one to a note.'
      ),
    ],
    context: { 'env.attack': 'The “y” at the front.', 'vcf.res': 'The vowel.' },
    tweaks: [
      tweak(
        'env.attack',
        'Ride A from 3 to 7',
        'The word changes from “ow” to “yow” to “ooh-wow”.'
      ),
      tweak(
        'vcf.cutoff',
        'Raise CUTOFF FREQ. to 4.8',
        'A smaller mouth: “yeah” in place of “yoi”.'
      ),
    ],
  },
  {
    id: 'sh09-tick-tock-bass',
    name: 'Tick-Tock Bass',
    ref: 'A low bass doubled two octaves up by a short click, the muted studio trick of 1960s pop sessions',
    artist: '1960s pop',
    tags: ['bass', '60s', 'plucked'],
    level: 2,
    blurb: 'A soft low note and a hard little click, played as one.',
    how: 'Studios used to double an upright bass with a muted electric one: the first gave the weight, and the second gave the tick. Here the sub-oscillator is the upright, two octaves below. The VCO above it is thin, and the filter lets it through only for an instant. After the tick, only the low note is left.',
    bpm: 126,
    riff: beatRiff('G3*1 B3*0.5 D4*0.5 E4*1 D4*0.5 B3*0.5 C4*1 E4*0.5 G4*0.5 D4*1 C4*0.5 A3*0.5'),
    steps: [
      step(
        'osc',
        'The upright, below',
        'The sub-oscillator’s square, two octaves under the keys.',
        { 'sub.mode': 'sq2', 'mix.sub': 9 },
        'a low tone under a bright one.'
      ),
      step(
        'mixer',
        'The muted one, above',
        'A narrow pulse set by hand, and not much of it.',
        { 'vco.wave': 'pwm', 'vco.pwmMode': 'manual', 'vco.pw': 7, 'vco.range': '8', 'mix.vco': 6 },
        'a wiry double, two octaves up.'
      ),
      step(
        'filter',
        'Let the tick through, once',
        'Nearly shut, with a big, very short opening.',
        {
          'vcf.cutoff': 2.8,
          'vcf.res': 1,
          'vcf.env': 6,
          'env.attack': 0,
          'env.decay': 5,
          'env.sustain': 1.5,
          'env.release': 3.5,
        },
        'a tick, and a round note left behind it.'
      ),
    ],
    context: { 'mix.vco': 'The level of the tick.', 'mix.sub': 'The level of the bass.' },
    tweaks: [
      tweak(
        'mix.vco',
        'Take the VCO down to 0',
        'Only the upright: warm, and hard to place in the mix.'
      ),
      tweak('env.decay', 'Raise D to 6.5', 'The tick opens out into a guitar.'),
    ],
  },
];
