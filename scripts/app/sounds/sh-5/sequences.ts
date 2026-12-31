/**
 * The SH-5's sequences (`f-library-blueprint` t-523). It has no sequencer, so these are of two kinds: lines you play that
 * lean on something only this panel has, and machines, where the sample and hold or a self-fired envelope makes a pattern
 * from one held key. Every machine's clock is set to its patch's tempo. Songs are in `songs.ts`, effects in `effects.ts`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { beatRiff } from '@/scripts/app/sounds/riff-songs';
import { lfoFor, sampleFor, step, tweak } from '@/scripts/app/sounds/sh-5/kit';

export const SEQUENCES: SoundSpec[] = [
  {
    id: 'sh5-berlin-two-filters',
    name: 'Berlin in Two Filters',
    ref: 'An even, rolling sixteenth-note line with a second filter opening slowly beside it',
    artist: 'Berlin school',
    tags: ['seq', 'bpf', '70s'],
    level: 2,
    blurb: 'The line repeats. The light on it does not.',
    how: 'A long sequence lives on slow change, and here the change has a filter to itself. VCO-1 goes through the VCF, plucked shut by the ADSR on every note, and that never alters. VCO-2 goes to the band-pass alone, a second copy of the line with its own colour. Ride FREQUENCY over a minute or two and the same few notes go from a mutter to a chime.',
    bpm: 118,
    riff: beatRiff(
      'C3*0.25 G3*0.25 C3*0.25 D#3*0.25 C3*0.25 G3*0.25 A#3*0.25 G3*0.25 C3*0.25 G3*0.25 C3*0.25 D#3*0.25 C3*0.25 F3*0.25 D#3*0.25 D3*0.25 C3*0.25 G3*0.25 C3*0.25 D#3*0.25 C3*0.25 G3*0.25 A#3*0.25 C4*0.25 G#2*0.25 D#3*0.25 G#2*0.25 C3*0.25 A#2*0.25 F3*0.25 D3*0.25 A#2*0.25'
    ),
    steps: [
      step(
        'filter',
        'The line',
        'VCO-1’s sawtooth into a low VCF, plucked by the ADSR.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'mixer.vco1': 8.5,
          'mixer.vco1_dest': 'vcf',
          'vcf.cutoff': 3.6,
          'vcf.res': 4,
          'vcf.sens': 4,
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 3.6,
          'adsr.sustain': 2,
          'adsr.release': 2.4,
        },
        'a round, steady pulse.'
      ),
      step(
        'mixer',
        'Its double',
        'VCO-2’s pulse an octave up, its switch on BPF.',
        {
          'vco2.wave': 'pulse',
          'vco2.range': '4',
          'vco2.pw_src': 'manual',
          'vco2.pw': 6,
          'vco2.pitch': 0,
          'mixer.vco2': 9,
          'mixer.vco2_dest': 'bpf',
        },
        'no change until the band-pass comes up.'
      ),
      step(
        'filter',
        'The light',
        'The band-pass in the middle, fairly narrow, its LEVEL up. FREQUENCY is the one to ride.',
        { 'bpf.freq': 4.5, 'bpf.res': 5.5, 'bpf.level': 7.5 },
        'a second line hiding in the first.'
      ),
    ],
    context: { 'bpf.freq': 'It moves one of the two lines and leaves the other as it was.' },
    tweaks: [
      tweak(
        'bpf.freq',
        'Ride FREQUENCY very slowly from 3 to 8',
        'A whole piece of music out of one short line.'
      ),
      tweak('bpf.level', 'Ride LEVEL (BPF) from 0 to 10', 'The double steps up beside the line.'),
    ],
  },
  {
    id: 'sh5-four-note-machine',
    name: 'Four-Note Machine',
    ref: 'A sequence of four notes from one held key, cut from an LFO by the sample and hold',
    artist: 'Early electronic music',
    tags: ['seq', 'sample-hold', 'self-fired'],
    level: 3,
    blurb: 'There is no sequencer on this synth. Here is a sequence.',
    how: 'LFO-1 is a falling slope. Sample it four times in each fall and the slope turns into four steps, always the same four. Send them to VCO-1’s pitch and you have a pattern: MOD at 5 makes each step a minor third. The sample and hold’s clock also fires the AR, which opens the VCF on every step. Your key fires the ADSR, which holds the VCA open, so the machine runs while you hold and stops when you let go. The four notes keep their distance from each other, but not an exact tuning to the key, so find the starting note by ear.',
    bpm: 122,
    riff: beatRiff('C3*4 G#2*2 A#2*2'),
    steps: [
      step(
        'lfo',
        'Cut four steps',
        'LFO-1 falls once in a beat, and SAMPLE TIME is a sixteenth. The S/H samples LFO-1’s sawtooth.',
        {
          'lfo1.reverse': 'saw',
          'lfo1.rate': lfoFor(122, 1),
          'sh.src': 'saw',
          'sh.time': sampleFor(122, 0.25),
          'sh.lag': 0,
        },
        'nothing yet.'
      ),
      step(
        'osc',
        'Give them to the pitch',
        'VCO-1’s MOD on S/H at 5, which is six semitones each way.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco1.mod_src': 'sh',
          'vco1.mod': 5,
          'mixer.vco1': 9,
          'mixer.vco2': 0,
        },
        'four falling notes, over and over.'
      ),
      step(
        'env',
        'Strike each one',
        'TRIG AR on S/H, the AR on the VCF, and the ADSR left with the keys to work the VCA.',
        {
          'ar.trig_src': 'sh',
          'ar.attack': 0,
          'ar.release': 2.2,
          'vcf.env': 'ar',
          'vcf.cutoff': 2.4,
          'vcf.res': 4.5,
          'vcf.sens': 6,
          'adsr.trig_src': 'kybd',
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 5,
          'adsr.sustain': 10,
          'adsr.release': 2,
        },
        'a plucked sequence that runs while you hold a key.'
      ),
    ],
    context: {
      'lfo1.rate': 'How many steps before it repeats.',
      'vco1.mod': 'How far apart the steps are.',
    },
    tweaks: [
      tweak('lfo1.reverse', 'Set REVERSE', 'The same four notes, climbing.'),
      tweak(
        'lfo1.rate',
        `Lower RATE (LFO-1) to ${lfoFor(122, 1.5)}`,
        'Six steps, closer together.'
      ),
      tweak('vco1.mod', 'Ride MOD (VCO-1) from 3 to 7', 'The pattern stretches, as if on elastic.'),
    ],
  },
  {
    id: 'sh5-up-the-hill',
    name: 'Up the Hill and Down',
    ref: 'Eight steps that climb and come back, sampled from LFO-2’s triangle, while a second oscillator holds the key',
    artist: 'Library music',
    tags: ['seq', 'sample-hold', '70s'],
    level: 3,
    blurb: 'It goes up, it comes down, and the ground stays where it is.',
    how: 'The sample and hold can also sample LFO-2’s triangle, which rises and falls. Eight samples to each cycle make a little hill of steps. VCO-1 walks it. VCO-2 has no S/H on its MOD switch, so it stays on your key and gives the hill some ground. The two are not tuned to each other in any scale: it is a machine, and it sounds like one.',
    bpm: 108,
    riff: beatRiff('D3*4 F3*4'),
    steps: [
      step(
        'lfo',
        'A hill in eight steps',
        'S/H on LFO-2’s triangle. LFO-2 takes two beats, and SAMPLE TIME is a sixteenth.',
        {
          'sh.src': 'tri',
          'lfo2.rate': lfoFor(108, 2),
          'lfo2.delay': 0,
          'sh.time': sampleFor(108, 0.25),
          'sh.lag': 0,
        },
        'nothing yet.'
      ),
      step(
        'osc',
        'A walker and some ground',
        'VCO-1’s square takes the S/H, an octave each way. VCO-2’s triangle an octave down takes nothing.',
        {
          'vco1.wave': 'square',
          'vco1.range': '4',
          'vco1.mod_src': 'sh',
          'vco1.mod': 7.07,
          'mixer.vco1': 7.5,
          'mixer.vco1_dest': 'vcf',
          'vco2.wave': 'tri',
          'vco2.range': '16',
          'vco2.mod': 0,
          'mixer.vco2': 7,
          'mixer.vco2_dest': 'vca',
        },
        'steps going up and down over a low note.'
      ),
      step(
        'env',
        'Tap each step',
        'TRIG AR on S/H, opening the VCF for a moment. The ADSR and the VCA stay with your key.',
        {
          'ar.trig_src': 'sh',
          'ar.attack': 0,
          'ar.release': 1.8,
          'vcf.env': 'ar',
          'vcf.cutoff': 2.8,
          'vcf.res': 3,
          'vcf.sens': 5.5,
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.trig_src': 'kybd',
          'adsr.attack': 0.5,
          'adsr.decay': 5,
          'adsr.sustain': 10,
          'adsr.release': 3,
        },
        'a clockwork walk.'
      ),
    ],
    context: { 'sh.src': 'The triangle goes both ways. The sawtooth beside it only goes one.' },
    tweaks: [
      tweak('vco1.mod', 'Ride MOD (VCO-1) from 3 to 9', 'A bump in the road, then an Alp.'),
      tweak('sh.lag', 'Raise LAG TIME to 3', 'The steps wear down into a slope.'),
    ],
  },
  {
    id: 'sh5-cellar-stairs',
    name: 'Cellar Stairs',
    ref: 'A short run of notes falling away below each key you play, like a dropped ball on a staircase',
    artist: 'Children’s television music',
    tags: ['seq', 'sample-hold', 'novelty'],
    level: 2,
    blurb: 'Every key trips and goes down the stairs.',
    how: 'LFO-1 starts again at the top of its fall with every key. Slow it down until one fall lasts two beats, and sample it eight times on the way, and each key you press sets off a run of falling notes. The ADSR fades the whole run, so it gets quieter towards the bottom. The rate of the steps comes from SAMPLE TIME and the length of the stairs from LFO-1.',
    bpm: 112,
    riff: beatRiff('C5*2 G4*2 A#4*2 F4*2'),
    steps: [
      step(
        'lfo',
        'Build the stairs',
        'S/H on LFO-1’s sawtooth, one fall in two beats, a sample every sixteenth.',
        {
          'lfo1.reverse': 'saw',
          'lfo1.rate': lfoFor(112, 2),
          'sh.src': 'saw',
          'sh.time': sampleFor(112, 0.25),
          'sh.lag': 0,
        },
        'nothing yet.'
      ),
      step(
        'osc',
        'Fall down them',
        'VCO-1’s triangle on the S/H, eight semitones each way.',
        {
          'vco1.wave': 'tri',
          'vco1.range': '8',
          'vco1.mod_src': 'sh',
          'vco1.mod': 5.8,
          'mixer.vco1': 10,
          'mixer.vco2': 0,
        },
        'a run of falling notes.'
      ),
      step(
        'env',
        'Fade as it goes',
        'A decay of a second and a half on the VCA, to nothing.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.trig_src': 'kybd',
          'adsr.attack': 0,
          'adsr.decay': 6.3,
          'adsr.sustain': 0,
          'adsr.release': 3.4,
          'vcf.cutoff': 7,
          'vcf.res': 3,
          'vcf.sens': 0,
          'vca.out': 9,
        },
        'bump, bump, bump, and quiet.'
      ),
    ],
    context: { 'lfo1.rate': 'How long the staircase is.' },
    tweaks: [
      tweak(
        'sh.time',
        `Raise SAMPLE TIME to ${sampleFor(112, 0.125)}`,
        'Twice as many stairs, half as deep.'
      ),
      tweak('lfo1.reverse', 'Set REVERSE', 'It falls upstairs.'),
    ],
  },
  {
    id: 'sh5-marbles-on-glass',
    name: 'Marbles on Glass',
    ref: 'A light, even line where every note lands on a slightly different part of the glass',
    artist: 'Ambient techno',
    tags: ['seq', 'sample-hold', 'high-pass'],
    level: 2,
    blurb: 'Same marble, same glass, never the same tick.',
    how: 'The VCF is on HPF with a sharp ridge of RESONANCE, so what you hear most is where the ridge is. The sample and hold moves it to a new place for each sixteenth note. A low-pass would make some notes dull and some bright. A high-pass makes some thick and some thin, and every one of them stays glassy.',
    bpm: 124,
    riff: beatRiff(
      'E4*0.25 B4*0.25 G4*0.25 B4*0.25 E4*0.25 B4*0.25 F#4*0.25 B4*0.25 D4*0.25 A4*0.25 F#4*0.25 A4*0.25 D4*0.25 A4*0.25 G4*0.25 F#4*0.25 C4*0.25 G4*0.25 E4*0.25 G4*0.25 C4*0.25 G4*0.25 B4*0.25 G4*0.25 D4*0.25 A4*0.25 F#4*0.25 A4*0.25 B4*0.25 A4*0.25 F#4*0.25 D4*0.25'
    ),
    steps: [
      step(
        'osc',
        'Marbles',
        'A square at 8′ and a triangle at 4′.',
        {
          'vco1.wave': 'square',
          'vco1.range': '8',
          'vco2.wave': 'tri',
          'vco2.range': '4',
          'vco2.pitch': 0,
          'mixer.vco1': 7,
          'mixer.vco2': 7,
        },
        'a plain, hollow line.'
      ),
      step(
        'filter',
        'Glass',
        'The VCF on HPF with RESONANCE at 6, following the keys.',
        {
          'vcf.mode': 'hpf',
          'vcf.cutoff': 5.4,
          'vcf.res': 6,
          'vcf.kybd': 7,
          'vcf.sens': 0,
        },
        'a thin, ringing edge.'
      ),
      step(
        'lfo',
        'A new spot each time',
        'The VCF’s MOD on S/H, RANDOM, a sample every sixteenth.',
        {
          'vcf.mod_src': 'sh',
          'vcf.mod': 5,
          'sh.src': 'random',
          'sh.time': sampleFor(124, 0.25),
          'sh.lag': 0,
        },
        'no two ticks the same.'
      ),
      step(
        'env',
        'Tick',
        'A short decay to nothing.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 3.6,
          'adsr.sustain': 0,
          'adsr.release': 3.4,
        },
        'marbles, dropped one by one.'
      ),
    ],
    context: { 'vcf.mod': 'How far from the last spot a marble may land.' },
    tweaks: [
      tweak('vcf.mod', 'Ride MOD (VCF) from 2.6 to 7', 'From tidy to scattered.'),
      tweak('adsr.decay', 'Raise DECAY to 5', 'The marbles roll before they stop.'),
    ],
  },
  {
    id: 'sh5-two-clocks',
    name: 'Two Clocks in One Shop',
    ref: 'One held note ticked by two envelopes on two clocks, one in fours and one in threes',
    artist: 'Minimalism',
    tags: ['seq', 'self-fired', 'polyrhythm'],
    level: 3,
    blurb: 'Two clocks on one wall. Listen for when they agree.',
    how: 'Both envelopes have left the keyboard. LFO-2 fires the ADSR in eighth notes, and that opens the VCA. The sample and hold fires the AR every dotted eighth, and that opens the VCF. Loudness counts twos and brightness counts threes, and they line up every six sixteenths. Neither is listening to your keys, so the ticking goes on after you lift your hand. Turn VCA OUT down to stop the shop.',
    bpm: 110,
    riff: beatRiff('A2*4 C3*4 G2*4 E2*4'),
    steps: [
      step(
        'osc',
        'A low, wide note',
        'A sawtooth, and a square an octave under it.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'square',
          'vco2.range': '16',
          'vco2.pitch': 0,
          'mixer.vco1': 8.5,
          'mixer.vco2': 6.5,
        },
        'a held note.'
      ),
      step(
        'env',
        'The first clock',
        'TRIG ADSR on LFO-2, in eighth notes, with the ADSR on the VCA.',
        {
          'adsr.trig_src': 'lfo2',
          'lfo2.rate': lfoFor(110, 0.5),
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 3.2,
          'adsr.sustain': 2,
          'adsr.release': 1.5,
        },
        'the note ticking in twos.'
      ),
      step(
        'env',
        'The second clock',
        'TRIG AR on S/H, every three sixteenths, with the AR on a resonant VCF.',
        {
          'ar.trig_src': 'sh',
          'sh.time': sampleFor(110, 0.75),
          'ar.attack': 0,
          'ar.release': 2.4,
          'vcf.env': 'ar',
          'vcf.cutoff': 3.2,
          'vcf.res': 5,
          'vcf.sens': 5,
        },
        'an accent that walks round the ticks.'
      ),
    ],
    context: {
      'sh.time': 'The brightness’s clock.',
      'lfo2.rate': 'The loudness’s clock.',
    },
    tweaks: [
      tweak(
        'sh.time',
        'Ride SAMPLE TIME from 2.5 to 4.5',
        'The second clock runs fast, then slow, and the pattern shifts.'
      ),
      tweak('vcf.sens', 'Ride SENS. from 2 to 7', 'Bring the second clock nearer.'),
    ],
  },
  {
    id: 'sh5-triplet-engine',
    name: 'Triplet Engine',
    ref: 'Long notes cut into triplets by their own envelope, a rolling twelve to the bar',
    artist: 'Krautrock',
    tags: ['seq', 'self-fired', '70s'],
    level: 2,
    blurb: 'You steer. It pedals, three turns to the beat.',
    how: 'LFO-2 fires the AR three times in every beat, and the AR opens the VCF and lets it fall. Your key fires the ADSR, which holds the VCA for as long as you like. Because each key starts LFO-2 again, the triplets always begin with your hand. Change notes on the beat and it is one long engine. Change off the beat and it stumbles, on purpose.',
    bpm: 132,
    riff: beatRiff('E3*3 G3*1 A3*2 B3*2 E3*3 D3*1 B2*4'),
    steps: [
      step(
        'osc',
        'Oil and iron',
        'A sawtooth and a pulse, an octave apart, tied by SYNC on STRONG.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'pulse',
          'vco2.pw_src': 'manual',
          'vco2.pw': 5,
          'vco2.range': '4',
          'vco2.pitch': 0,
          'vco.sync': 'strong',
          'mixer.vco1': 8,
          'mixer.vco2': 6,
        },
        'a hard, steady note.'
      ),
      step(
        'env',
        'Three to the beat',
        'TRIG AR on LFO-2, RATE set for triplets, and the AR on the VCF.',
        {
          'ar.trig_src': 'lfo2',
          'lfo2.rate': lfoFor(132, 1 / 3),
          'ar.attack': 0,
          'ar.release': 1.6,
          'vcf.env': 'ar',
          'vcf.cutoff': 3,
          'vcf.res': 4,
          'vcf.sens': 5,
        },
        'a chug.'
      ),
      step(
        'env',
        'Your foot on it',
        'The ADSR on the keys, and the VCA on the ADSR.',
        {
          'adsr.trig_src': 'kybd',
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 6,
          'adsr.sustain': 8,
          'adsr.release': 2,
        },
        'an engine that stops when you lift.'
      ),
    ],
    context: { 'lfo2.rate': 'The gears. This is third.' },
    tweaks: [
      tweak(
        'lfo2.rate',
        `Lower RATE (LFO-2) to ${lfoFor(132, 0.5)}`,
        'Down a gear, to plain eighths.'
      ),
      tweak('vcf.cutoff', 'Ride CUTOFF FREQ. from 2 to 5.5', 'The bonnet comes up.'),
    ],
  },
  {
    id: 'sh5-sync-sixteenths',
    name: 'Zip in Sixteenths',
    ref: 'Fast plucks with a synced zip on each, the depth of the zip ridden by hand',
    artist: 'Electro house',
    tags: ['seq', 'sync', 'hands-on'],
    level: 2,
    blurb: 'Sixteen small zips to the bar, all done up to different heights.',
    how: 'Each note throws VCO-2’s pitch up with the ADSR, and SYNC on STRONG turns the throw into a zip in the tone. At this speed you hardly hear the zips one by one, but you hear at once when they get longer. So MOD on VCO-2 is the performance: small for the verse, large for the drop.',
    bpm: 128,
    riff: beatRiff(
      'F3*0.25 F3*0.25 G#3*0.25 F3*0.25 C4*0.25 F3*0.25 G#3*0.25 A#3*0.25 F3*0.25 F3*0.25 G#3*0.25 F3*0.25 D#4*0.25 C4*0.25 A#3*0.25 G#3*0.25 C#3*0.25 C#3*0.25 F3*0.25 C#3*0.25 G#3*0.25 C#3*0.25 F3*0.25 G#3*0.25 D#3*0.25 D#3*0.25 G3*0.25 D#3*0.25 A#3*0.25 G3*0.25 D#3*0.25 C3*0.25'
    ),
    steps: [
      step(
        'osc',
        'Tie, and throw',
        'SYNC on STRONG, VCO-2 alone in the mixer, its MOD on ADSR in the middle.',
        {
          'vco1.range': '8',
          'vco2.wave': 'saw',
          'vco2.range': '8',
          'vco2.pitch': 1.5,
          'vco.sync': 'strong',
          'vco2.mod_src': 'adsr',
          'vco2.mod': 6,
          'mixer.vco1': 0,
          'mixer.vco2': 9.5,
        },
        'a buzz.'
      ),
      step(
        'env',
        'Short enough to repeat',
        'A fast decay to nothing, on the pitch and the VCA together.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 3.5,
          'adsr.sustain': 0,
          'adsr.release': 2.4,
        },
        'zip, zip, zip.'
      ),
      step(
        'filter',
        'Not too sharp',
        'The VCF three quarters open, with a small RESONANCE.',
        { 'vcf.cutoff': 7, 'vcf.res': 2, 'vcf.sens': 0, 'vca.out': 9 },
        'zips you could listen to all night.'
      ),
    ],
    context: { 'vco2.mod': 'How far each zip goes up.' },
    tweaks: [
      tweak(
        'vco2.mod',
        'Ride MOD (VCO-2) from 3 to 10',
        'From a tick to a shriek, on the same notes.'
      ),
      tweak('adsr.decay', 'Raise DECAY to 4.4', 'Each zip runs into the next.'),
    ],
  },
  {
    id: 'sh5-tin-factory',
    name: 'Tin Factory, Night Shift',
    ref: 'A mechanical loop of metal notes where the tuning is wrong in the same way every time',
    artist: 'Industrial',
    tags: ['seq', 'ring-mod', '80s'],
    level: 2,
    blurb: 'It makes tins. It does not know any tunes.',
    how: 'With KYBD FOLLOW off, VCO-2 is one fixed pitch, and the ring modulator multiplies every key by it. The sums and differences land somewhere new on each key, so a scale on the keyboard comes out as a set of unrelated clangs. They are the same clangs every time round, and after three times round they are a riff.',
    bpm: 116,
    riff: beatRiff(
      'C4*0.5 F4*0.25 C4*0.25 G#4*0.5 C4*0.5 D4*0.25 D4*0.25 A#4*0.5 F4*0.5 C4*0.25 B4*0.25 C4*0.5 F4*0.25 C4*0.25 G#4*0.5 C4*0.5 E4*0.25 E4*0.25 C5*0.25 A4*0.25 G4*0.5 F4*0.5'
    ),
    steps: [
      step(
        'osc',
        'One pitch that never moves',
        'VCO-2’s square at 4′, tuned to nothing in particular, with KYBD FOLLOW off.',
        {
          'vco1.wave': 'square',
          'vco1.range': '8',
          'vco2.wave': 'square',
          'vco2.range': '4',
          'vco2.pitch': 3.4,
          'vco2.kybd': 'off',
          'vco.sync': 'off',
        },
        'only VCO-1, a hollow line.'
      ),
      step(
        'mixer',
        'Press the metal',
        'RING MOD up and VCO-1 nearly down.',
        {
          'ring.x': 'vco1',
          'ring.y': 'vco2',
          'mixer.vco1': 3,
          'mixer.vco2': 0,
          'mixer.ring': 9,
          'mixer.ring_dest': 'vcf',
        },
        'clangs where the notes were.'
      ),
      step(
        'env',
        'Stamp',
        'A short decay on the VCA, and the VCF closing with it.',
        {
          'vcf.cutoff': 5.4,
          'vcf.res': 2.5,
          'vcf.sens': 3,
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 3.7,
          'adsr.sustain': 0,
          'adsr.release': 3,
          'vca.out': 8.5,
        },
        'a line of stamped tin.'
      ),
    ],
    context: { 'vco2.kybd': 'Off: that is what puts every note out of order.' },
    tweaks: [
      tweak('vco2.pitch', 'Ride PITCH (VCO-2) from −3 to 5', 'The factory changes its product.'),
      tweak('mixer.vco1', 'Raise VCO-1 to 7', 'The tune comes out from behind the tins.'),
    ],
  },
  {
    id: 'sh5-frost-line',
    name: 'Frost Line',
    ref: 'A quick, thin run of notes with the bottom taken off, cold and clear',
    artist: 'Trance',
    tags: ['seq', 'high-pass', '90s'],
    level: 1,
    blurb: 'It sits on top of the mix and leaves no footprints.',
    how: 'An arpeggio is easy to lose under a bass, and easy to drown a bass with. With the VCF on HPF there is nothing low in it to fight over. The ADSR pushes the cutoff up as each note starts and lets it settle, so in a high-pass the note begins thin and thickens. That is the reverse of a pluck, and it keeps the start of each note out of the way of the kick.',
    bpm: 136,
    riff: beatRiff(
      'A4*0.25 C5*0.25 E5*0.25 A4*0.25 C5*0.25 E5*0.25 A5*0.25 E5*0.25 F4*0.25 A4*0.25 C5*0.25 F4*0.25 A4*0.25 C5*0.25 F5*0.25 C5*0.25 G4*0.25 B4*0.25 D5*0.25 G4*0.25 B4*0.25 D5*0.25 G5*0.25 D5*0.25 E4*0.25 G4*0.25 B4*0.25 E4*0.25 G4*0.25 B4*0.25 E5*0.25 B4*0.25'
    ),
    steps: [
      step(
        'osc',
        'Something with an edge',
        'Two sawtooths at 8′, an eighth of a semitone apart.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'saw',
          'vco2.range': '8',
          'vco2.pitch': 0.12,
          'vco.sync': 'off',
          'mixer.vco1': 8,
          'mixer.vco2': 8,
        },
        'a wide, busy line.'
      ),
      step(
        'filter',
        'Freeze it',
        'The VCF on HPF, well up, with a push from the ADSR.',
        { 'vcf.mode': 'hpf', 'vcf.cutoff': 5.6, 'vcf.res': 3, 'vcf.sens': 2 },
        'only the frost.'
      ),
      step(
        'env',
        'Keep it brief',
        'A quarter-second fall.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 3.8,
          'adsr.sustain': 2,
          'adsr.release': 3.2,
        },
        'cold sparks in a row.'
      ),
    ],
    context: { 'vcf.mode': 'HPF: turn CUTOFF FREQ. down for more, and up for less.' },
    tweaks: [
      tweak(
        'vcf.cutoff',
        'Ride CUTOFF FREQ. from 7.5 down to 3',
        'A build-up: the thaw, all the way to the floor.'
      ),
      tweak('adsr.release', 'Raise RELEASE to 5', 'The sparks hang in the air.'),
    ],
  },
  {
    id: 'sh5-side-to-side',
    name: 'Side to Side',
    ref: 'A plucked line that crosses from one speaker to the other as it plays',
    artist: 'Early stereo pop',
    tags: ['seq', 'pan', '70s'],
    level: 1,
    blurb: 'It walks across the room. Use headphones.',
    how: 'PANNING sits right after the VCA, a rare thing on a synth of this age, when most had one output. It is a plain knob: at −5 the sound is all in the left output, at 5 all in the right. Nothing on the panel can move it, so your hand does, a slow turn across every bar or two while the other hand plays.',
    bpm: 114,
    riff: beatRiff(
      'G3*0.5 D4*0.5 A#3*0.5 D4*0.5 F3*0.5 D4*0.5 A3*0.5 D4*0.5 D#3*0.5 A#3*0.5 G3*0.5 A#3*0.5 F3*0.5 C4*0.5 A3*0.5 C4*0.5'
    ),
    steps: [
      step(
        'osc',
        'A clear pluck',
        'A sawtooth and a square at 8′ and 4′.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'square',
          'vco2.range': '4',
          'vco2.pitch': 0.04,
          'mixer.vco1': 8,
          'mixer.vco2': 6,
        },
        'a bright pair.'
      ),
      step(
        'filter',
        'With a point on it',
        'A low VCF and a firm push, falling in a third of a second.',
        {
          'vcf.cutoff': 4.2,
          'vcf.res': 3.5,
          'vcf.sens': 4,
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 4,
          'adsr.sustain': 1,
          'adsr.release': 3.4,
        },
        'a neat pluck, easy to follow with your ears.'
      ),
      step(
        'amp',
        'Start on the left',
        'PANNING at −3. Turn it slowly across as you play.',
        { 'vca.pan': -3 },
        'the line leaning on one speaker.'
      ),
    ],
    context: { 'vca.pan': 'Left is −5, right is 5. The slower you turn it, the bigger the room.' },
    tweaks: [
      tweak('vca.pan', 'Ride PANNING from −5 to 5 over two bars', 'The line walks past you.'),
      tweak('vcf.sens', 'Lower SENS. to 2.5', 'Softer shoes.'),
    ],
  },
  {
    id: 'sh5-babble',
    name: 'Babble',
    ref: 'A machine muttering syllables, one filter wandering at random beside one that stays put',
    artist: 'Glitch',
    tags: ['seq', 'formant', 'sample-hold'],
    level: 3,
    blurb: 'It has a great deal to say and no language to say it in.',
    how: 'Two resonances make a vowel. The band-pass filter holds one still. The VCF, on BPF too, gets a new random position for each sixteenth note, with a little LAG TIME so that it slides there as a jaw would. So each note is a different vowel, joined to the last. Your keys give the words their pitch, and the short gaps give them consonants.',
    bpm: 104,
    riff: beatRiff(
      'A2*0.25 A2*0.25 C3*0.25 A2*0.25 -*0.25 A2*0.25 G2*0.5 A2*0.25 C3*0.25 D3*0.25 C3*0.25 A2*0.5 -*0.5 E2*0.25 E2*0.25 G2*0.25 E2*0.25 -*0.25 G2*0.25 A2*0.5 A2*0.25 A2*0.25 G2*0.25 E2*0.25 D2*0.5 E2*0.5'
    ),
    steps: [
      step(
        'mixer',
        'A voice box',
        'A narrow pulse at 8′ into VCF + BPF.',
        {
          'vco1.wave': 'pulse',
          'vco1.range': '8',
          'vco1.pw_src': 'manual',
          'vco1.pw': 7.5,
          'mixer.vco1': 7.6,
          'mixer.vco1_dest': 'vcf_bpf',
          'mixer.vco2': 0,
        },
        'a thin buzz.'
      ),
      step(
        'filter',
        'The part that stays',
        'The band-pass near 1.6 kHz, narrow.',
        { 'bpf.freq': 6, 'bpf.res': 7, 'bpf.level': 6.5 },
        'the buzz, with a nose.'
      ),
      step(
        'filter',
        'The part that talks',
        'The VCF on BPF, its MOD on S/H, RANDOM, a sample every sixteenth, with some LAG TIME.',
        {
          'vcf.mode': 'bpf',
          'vcf.cutoff': 4.7,
          'vcf.res': 5,
          'vcf.sens': 0,
          'vcf.mod_src': 'sh',
          'vcf.mod': 4.6,
          'sh.src': 'random',
          'sh.time': sampleFor(104, 0.25),
          'sh.lag': 2.6,
        },
        'syllables.'
      ),
      step(
        'env',
        'Consonants',
        'A soft start and a quick stop.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 1.6,
          'adsr.decay': 4,
          'adsr.sustain': 6,
          'adsr.release': 1.4,
        },
        'a very busy little speech.'
      ),
    ],
    context: { 'sh.lag': 'How well it pronounces things.' },
    tweaks: [
      tweak('sh.lag', 'Ride LAG TIME from 0 to 6', 'From a stammer to a drawl.'),
      tweak('bpf.freq', 'Ride FREQUENCY from 4.5 to 7.5', 'A bigger creature, then a smaller one.'),
    ],
  },
  {
    id: 'sh5-locked-fifths-run',
    name: 'Fifths on Rails',
    ref: 'A running line in fifths that never beats, both oscillators held in step',
    artist: 'Medieval electronica',
    tags: ['seq', 'fifth', 'sync'],
    level: 1,
    blurb: 'Two monks, running, exactly in step.',
    how: 'VCO-2 is a fifth above VCO-1, and SYNC on WEAK locks the interval true. In a fast line you would not notice the two sliding past each other as a slow beat. You would notice that some notes come out louder and some thinner, depending on where the beat was. Locked, every note is the same, and the line runs as if on rails.',
    bpm: 126,
    riff: beatRiff(
      'D3*0.5 F3*0.25 G3*0.25 A3*0.5 G3*0.25 F3*0.25 E3*0.5 G3*0.25 E3*0.25 D3*0.5 C3*0.5 D3*0.5 F3*0.25 G3*0.25 A3*0.5 C4*0.5 A3*0.25 G3*0.25 F3*0.25 E3*0.25 D3*1'
    ),
    steps: [
      step(
        'osc',
        'Build the fifth',
        'A pulse at 8′, and another at 4′ with PITCH nearly five semitones down.',
        {
          'vco1.wave': 'pulse',
          'vco1.range': '8',
          'vco1.pw_src': 'manual',
          'vco1.pw': 4,
          'vco2.wave': 'pulse',
          'vco2.range': '4',
          'vco2.pw_src': 'manual',
          'vco2.pw': 6,
          'vco2.pitch': -4.95,
          'mixer.vco1': 8,
          'mixer.vco2': 7,
        },
        'a bare fifth.'
      ),
      step(
        'osc',
        'Lay the rails',
        'SYNC on WEAK.',
        { 'vco.sync': 'weak' },
        'every note with the same weight.'
      ),
      step(
        'env',
        'Run',
        'A short decay on the VCF and the VCA together.',
        {
          'vcf.cutoff': 4.8,
          'vcf.res': 2.5,
          'vcf.kybd': 4,
          'vcf.sens': 3,
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 4.1,
          'adsr.sustain': 3,
          'adsr.release': 2.6,
        },
        'a plucked, ancient-sounding dance.'
      ),
    ],
    context: { 'vco.sync': 'WEAK is the rails.' },
    tweaks: [
      tweak(
        'vco.sync',
        'Set SYNC to OFF',
        'Some notes fat, some thin: the two are drifting past each other.'
      ),
      tweak('vcf.sens', 'Ride SENS. from 1 to 5', 'The monks pick up speed.'),
    ],
  },
  {
    id: 'sh5-third-envelope',
    name: 'The LFO Is an Envelope',
    ref: 'Plucks shaped by a falling LFO that starts again with every key, leaving both envelopes free',
    artist: 'IDM',
    tags: ['seq', 'lfo', '90s'],
    level: 2,
    blurb: 'Short of an envelope? There is one in the LFO section.',
    how: 'LFO-1’s sawtooth starts at the top and falls, and it starts again whenever you press a key. For its first cycle that is exactly a decay. Set it slower than the notes and it never gets round to a second cycle, so nobody would call it an LFO. It closes the VCF here. The ADSR is then free to move VCO-2’s pulse width at another speed, and the AR to work the VCA.',
    bpm: 120,
    riff: beatRiff(
      'B2*0.5 B2*0.25 F#3*0.25 D3*0.5 B2*0.5 A2*0.5 E3*0.5 C#3*0.5 A2*0.5 G2*0.5 G2*0.25 D3*0.25 B2*0.5 G2*0.5 F#2*0.5 C#3*0.5 A#2*0.5 F#3*0.5'
    ),
    steps: [
      step(
        'lfo',
        'A slope for every key',
        'LFO-1 on its falling sawtooth, one fall in a beat and a half. The VCF’s MOD switch on it, and MOD up.',
        {
          'lfo1.reverse': 'saw',
          'lfo1.rate': lfoFor(120, 1.5),
          'vcf.mod_src': 'saw',
          'vcf.mod': 6.5,
          'vcf.cutoff': 4.4,
          'vcf.res': 4,
          'vcf.sens': 0,
        },
        'each note closing down, with no envelope in sight.'
      ),
      step(
        'osc',
        'Put the ADSR to other work',
        'VCO-2’s pulse width on the ADSR, with a slow rise. VCO-1’s sawtooth under it.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'mixer.vco1': 7,
          'vco2.wave': 'pulse',
          'vco2.range': '8',
          'vco2.pitch': 0.05,
          'vco2.pw_src': 'adsr',
          'vco2.pw': 9,
          'mixer.vco2': 8.5,
          'adsr.attack': 4.4,
          'adsr.decay': 5,
          'adsr.sustain': 5,
          'adsr.release': 4,
        },
        'a tone that thins as the filter closes.'
      ),
      step(
        'amp',
        'And the AR to the gate',
        'The VCA on the AR.',
        { 'vca.env': 'ar', 'vca.hold': 0, 'ar.attack': 0, 'ar.release': 2 },
        'three shapes in each note, at three speeds.'
      ),
    ],
    context: { 'lfo1.rate': 'The decay. Lower is longer.' },
    tweaks: [
      tweak(
        'lfo1.rate',
        'Raise RATE (LFO-1) to 5.5',
        'The slope starts coming round again inside a note, and gives itself away.'
      ),
      tweak('vcf.mod', 'Ride MOD (VCF) from 4 to 8', 'A steeper slope.'),
    ],
  },
  {
    id: 'sh5-ramps',
    name: 'Ramps, Not Plucks',
    ref: 'A line where every note opens towards its end and is cut off at its brightest',
    artist: 'Leftfield techno',
    tags: ['seq', 'lfo', 'reverse'],
    level: 2,
    blurb: 'Every note is played backwards, and the tune still goes forwards.',
    how: 'REVERSE turns LFO-1’s sawtooth into a rising ramp. It starts again at the bottom with each key, so the filter opens all through the note. Set the ramp to the length of an eighth note, and it gets to the top just as the next key sends it down again. The accent ends up on the end of the note, where your ear does not expect it.',
    bpm: 122,
    riff: beatRiff(
      'E3*0.5 E3*0.5 G3*0.5 E3*0.5 B3*0.5 A3*0.5 G3*0.5 D3*0.5 E3*0.5 E3*0.5 G3*0.5 B3*0.5 D4*0.5 B3*0.5 A3*0.5 F#3*0.5'
    ),
    steps: [
      step(
        'lfo',
        'Turn the slope round',
        'LFO-1 on REVERSE, one ramp to an eighth note.',
        { 'lfo1.reverse': 'rev', 'lfo1.rate': lfoFor(122, 0.5) },
        'nothing yet.'
      ),
      step(
        'filter',
        'Climb it',
        'The VCF’s MOD on the ramp, about five octaves from bottom to top.',
        {
          'vcf.cutoff': 4.6,
          'vcf.res': 4.5,
          'vcf.sens': 0,
          'vcf.mod_src': 'saw',
          'vcf.mod': 7,
        },
        'each note opening its mouth and being cut off.'
      ),
      step(
        'osc',
        'A tone worth opening',
        'Two sawtooths, slightly apart, under a plain gate.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'saw',
          'vco2.range': '8',
          'vco2.pitch': 0.1,
          'vco.sync': 'off',
          'mixer.vco1': 8,
          'mixer.vco2': 8,
          'vca.env': 'ar',
          'vca.hold': 0,
          'ar.attack': 0,
          'ar.release': 0.8,
        },
        'a line that leans forward.'
      ),
    ],
    context: { 'lfo1.reverse': 'It decides which end of the note has the accent.' },
    tweaks: [
      tweak('lfo1.reverse', 'Turn REVERSE off', 'Plucks again, and a much more ordinary tune.'),
      tweak(
        'lfo1.rate',
        `Lower RATE (LFO-1) to ${lfoFor(122, 1)}`,
        'Only half the climb fits, and the line turns shy.'
      ),
    ],
  },
  {
    id: 'sh5-reeds-in-a-row',
    name: 'Reeds in a Row',
    ref: 'A quick, even line on two reeds, one steady and one pinched by the envelope',
    artist: 'Systems music',
    tags: ['seq', 'pwm', '70s'],
    level: 1,
    blurb: 'Two reed players who practise far too much.',
    how: 'VCO-1 is a square and stays one. VCO-2’s pulse follows the ADSR: it is thin when the note starts and has filled out by the end. Side by side the two make a “twee” at the front of each note, as a reed does when it catches. The VCF stays open and still.',
    bpm: 144,
    riff: beatRiff(
      'E4*0.5 G4*0.5 A4*0.5 D4*0.5 E4*0.5 B4*0.5 A4*0.5 G4*0.5 E4*0.5 G4*0.5 D5*0.5 B4*0.5 A4*0.5 E4*0.5 G4*0.5 D4*0.5'
    ),
    steps: [
      step(
        'osc',
        'The steady reed',
        'VCO-1’s square at 8′.',
        { 'vco1.wave': 'square', 'vco1.range': '8', 'mixer.vco1': 7.5 },
        'a clarinet, more or less.'
      ),
      step(
        'osc',
        'The pinched reed',
        'VCO-2’s pulse at 8′, slightly sharp, its width on the ADSR.',
        {
          'vco2.wave': 'pulse',
          'vco2.range': '8',
          'vco2.pitch': 0.08,
          'vco2.pw_src': 'adsr',
          'vco2.pw': 9,
          'mixer.vco2': 8,
        },
        'a catch at the front of each note.'
      ),
      step(
        'env',
        'Tongue it',
        'A quick fall to half, and a short release.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0.6,
          'adsr.decay': 3.6,
          'adsr.sustain': 4,
          'adsr.release': 1.8,
          'vcf.cutoff': 6.8,
          'vcf.res': 1.5,
          'vcf.sens': 0,
        },
        'neat, dry, unstoppable.'
      ),
    ],
    context: { 'vco2.pw': 'How hard the second player bites.' },
    tweaks: [
      tweak(
        'vco2.pw',
        'Lower PULSE WIDTH (VCO-2) to 4',
        'The catch goes, and both reeds sound alike.'
      ),
      tweak(
        'vcf.cutoff',
        'Ride CUTOFF FREQ. from 5 to 8',
        'They walk towards the front of the stage.'
      ),
    ],
  },
  {
    id: 'sh5-own-hat',
    name: 'Tune with Its Own Hat',
    ref: 'A bouncing line that brings a hi-hat with it, ticked by the synth itself',
    artist: 'Lo-fi house',
    tags: ['seq', 'self-fired', 'split'],
    level: 3,
    blurb: 'It could not find a drummer, so it brought a tin.',
    how: 'The tune goes straight to the VCA and never sees the VCF. That leaves the VCF for the noise: it sits shut, and the AR throws it open for an instant every sixteenth. TRIG AR is on LFO-2, so the hat starts again with each key and stays with the tune. Hold a note and the hat runs on over it. Lift, and both stop, as they share the one VCA.',
    bpm: 118,
    riff: beatRiff(
      'C4*0.75 G3*0.25 A#3*0.5 C4*0.5 D#4*1 C4*0.5 G3*0.5 F3*0.75 F3*0.25 G#3*0.5 C4*0.5 A#3*1 G3*1'
    ),
    steps: [
      step(
        'mixer',
        'The tune takes the side door',
        'VCO-1’s square at 8′, its switch on VCA.',
        {
          'vco1.wave': 'square',
          'vco1.range': '8',
          'mixer.vco1': 5,
          'mixer.vco1_dest': 'vca',
          'mixer.vco2': 0,
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.trig_src': 'kybd',
          'adsr.attack': 0,
          'adsr.decay': 5.6,
          'adsr.sustain': 5,
          'adsr.release': 1.6,
        },
        'a plain hollow tune.'
      ),
      step(
        'filter',
        'The tin gets the filter',
        'White noise into the VCF on BPF, set low, where there is little noise to hear.',
        {
          'noise.colour': 'white',
          'mixer.noise': 9,
          'mixer.noise_dest': 'vcf',
          'vcf.mode': 'bpf',
          'vcf.cutoff': 1.5,
          'vcf.res': 1,
          'vcf.env': 'ar',
          'vcf.sens': 9,
        },
        'a faint rumble under the tune, and a splash at each key.'
      ),
      step(
        'env',
        'Tick it',
        'TRIG AR on LFO-2, in sixteenths, with a very short release.',
        {
          'ar.trig_src': 'lfo2',
          'lfo2.rate': lfoFor(118, 0.25),
          'ar.attack': 0,
          'ar.release': 0.9,
        },
        'tsk, tsk, tsk, tsk.'
      ),
    ],
    context: {
      'mixer.vco1_dest': 'On VCA, so the hat’s filter cannot chop the tune.',
      'mixer.noise': 'How big the tin is.',
    },
    tweaks: [
      tweak('mixer.noise', 'Ride NOISE from 5 to 10', 'The drummer turns up after all.'),
      tweak(
        'lfo2.rate',
        `Lower RATE (LFO-2) to ${lfoFor(118, 0.5)}`,
        'Eighths: a more sensible hat.'
      ),
    ],
  },
  {
    id: 'sh5-own-echo',
    name: 'Its Own Echo',
    ref: 'Single notes that repeat and fade by themselves, an echo with no echo unit',
    artist: 'Space disco',
    tags: ['seq', 'lfo', 'echo'],
    level: 2,
    blurb: 'Play one note. Hear it four times.',
    how: 'LFO-2’s square chops the VCA, on and nearly off, in dotted eighths. The ADSR has a long decay, so each chop is quieter than the last, and the VCF closes along with it, so each is duller too. Quieter and duller each time is what a tape echo does. LFO-2 starts high with every key, so the first repeat is always your finger. Leave room: it takes a bar to finish speaking.',
    bpm: 112,
    riff: beatRiff('E4*3 G4*1 D4*4 C4*3 E4*1 B3*4'),
    steps: [
      step(
        'osc',
        'Something short to say',
        'A sawtooth and a square at 8′ and 4′.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'square',
          'vco2.range': '4',
          'vco2.pitch': 0.05,
          'mixer.vco1': 8.5,
          'mixer.vco2': 6.5,
        },
        'a bright, held note.'
      ),
      step(
        'env',
        'Let it die slowly',
        'A decay of a second and a half on the ADSR, over both the VCA and the VCF.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 6.6,
          'adsr.sustain': 0,
          'adsr.release': 5,
          'vcf.cutoff': 4,
          'vcf.res': 3,
          'vcf.sens': 4.5,
        },
        'one long note, fading.'
      ),
      step(
        'amp',
        'Chop it into echoes',
        'The VCA’s MOD on LFO-2’s square at the top, three sixteenths to a cycle.',
        {
          'vca.mod_src': 'square',
          'vca.mod': 10,
          'lfo2.rate': lfoFor(112, 0.75),
          'lfo2.delay': 0,
          'vca.out': 8.5,
        },
        'a note, and its echoes.'
      ),
    ],
    context: { 'adsr.decay': 'How many echoes you get.' },
    tweaks: [
      tweak('adsr.decay', 'Ride DECAY from 5 to 8', 'Two echoes, then a canyon.'),
      tweak(
        'lfo2.rate',
        `Raise RATE (LFO-2) to ${lfoFor(112, 0.5)}`,
        'The canyon walls come closer.'
      ),
    ],
  },
];
