/**
 * The SH-5's basses (`f-library-blueprint` t-523). What a Model D cannot do under a song: a low note that goes round the
 * filter while the rest goes through it, a second filter that holds a body still, a sync edge torn by an envelope, and a
 * filter struck by its own clock. Songs are in `songs.ts`, effects in `effects.ts`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { beatRiff } from '@/scripts/app/sounds/riff-songs';
import { lfoFor, sampleFor, step, tweak } from '@/scripts/app/sounds/sh-5/kit';

export const BASSES: SoundSpec[] = [
  {
    id: 'sh5-floor-stays-put',
    name: 'The Floor Stays Put',
    ref: 'A plucked synth bass whose low note goes round the filter, so it never thins as the filter closes',
    artist: 'Synth-pop',
    tags: ['bass', 'split', '80s'],
    level: 1,
    blurb: 'The buzz closes down on every note. The floor under it does not move.',
    how: 'Each source in the mixer has its own way out. Here the sawtooth goes through the VCF, which the ADSR plucks shut, and VCO-2’s triangle an octave down goes straight to the VCA. The VCA follows the AR, which simply holds while a key is down. So the top of the sound moves and the bottom stays exactly where it is.',
    bpm: 108,
    riff: beatRiff(
      'E2*0.75 E2*0.25 -*0.5 E2*0.5 G2*0.5 A2*0.5 B2*0.5 A2*0.5 E2*0.75 E2*0.25 -*0.5 D2*0.5 D2*0.5 E2*1 B1*0.5'
    ),
    steps: [
      step(
        'mixer',
        'Send the low note round the filter',
        'VCO-2’s triangle at 16′, with its switch on VCA. VCO-1’s sawtooth keeps its switch on VCF.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'mixer.vco1': 8,
          'mixer.vco1_dest': 'vcf',
          'vco2.wave': 'tri',
          'vco2.range': '16',
          'mixer.vco2': 6,
          'mixer.vco2_dest': 'vca',
        },
        'a buzz with a round note an octave under it.'
      ),
      step(
        'amp',
        'Hold the loudness still',
        'The VCA on the AR: full at once, and gone when you let go.',
        { 'vca.env': 'ar', 'ar.attack': 0, 'ar.release': 1.5, 'vca.hold': 0 },
        'notes that stay level for as long as you hold them.'
      ),
      step(
        'filter',
        'Pluck only the top',
        'The VCF low, opened by the ADSR, which falls back in a third of a second.',
        {
          'vcf.cutoff': 2.8,
          'vcf.res': 3,
          'vcf.env': 'adsr',
          'vcf.sens': 5.5,
          'adsr.attack': 0,
          'adsr.decay': 3.7,
          'adsr.sustain': 0,
          'adsr.release': 3,
        },
        'a bright pluck that closes, and a floor that does not.'
      ),
    ],
    context: {
      'mixer.vco2_dest': 'The whole idea. On VCA, no filter setting can touch the low note.',
    },
    tweaks: [
      tweak(
        'mixer.vco2_dest',
        'Set VCO-2’s switch to VCF',
        'The floor sinks away with the pluck, as it would on most synths.'
      ),
      tweak('vcf.sens', 'Raise SENS. to 7.5', 'A sharper pluck, on the same floor.'),
    ],
  },
  {
    id: 'sh5-fifth-in-basement',
    name: 'Fifth in the Basement',
    ref: 'Two low sawtooths a fifth apart, held in step by weak sync so the interval never beats',
    artist: 'Doom rock',
    tags: ['bass', 'fifth', 'sync'],
    level: 1,
    blurb: 'One key, a power chord, and nothing between the two notes that wobbles.',
    how: 'VCO-2 is tuned a fifth up, and a hair more. Left alone, the two sawtooths slide through each other, and low down you hear that as a slow churn. SYNC on WEAK pulls VCO-2 into step with VCO-1 wherever the interval is already nearly true, so the chord stands still like a slab.',
    bpm: 72,
    riff: beatRiff('A2*2 -*0.5 A2*0.5 C3*1 G2*2 -*0.5 G2*0.5 E2*1 F2*2 E2*2 A2*4'),
    steps: [
      step(
        'osc',
        'Stack a fifth',
        'VCO-1’s sawtooth at 16′. VCO-2’s an octave higher, with PITCH brought back down nearly five semitones: that leaves a fifth, and a hair over.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '16',
          'mixer.vco1': 8,
          'vco2.wave': 'saw',
          'vco2.range': '8',
          'vco2.pitch': -4.95,
          'mixer.vco2': 7.5,
        },
        'a power chord under one finger.'
      ),
      step(
        'osc',
        'Lock them',
        'SYNC to WEAK. It holds an interval without forcing the two on to one note, as STRONG would.',
        { 'vco.sync': 'weak' },
        'the churn between the two notes gone.'
      ),
      step(
        'filter',
        'Take the glare off',
        'The VCF part closed, with the ADSR opening it a little on each note.',
        {
          'vcf.cutoff': 4.6,
          'vcf.res': 2,
          'vcf.sens': 2.5,
          'adsr.attack': 0,
          'adsr.decay': 6,
          'adsr.sustain': 5,
          'adsr.release': 3,
        },
        'a heavy, dark chord with an edge at the front.'
      ),
    ],
    context: { 'vco.sync': 'WEAK keeps the fifth. STRONG would turn it into a bright unison.' },
    tweaks: [
      tweak(
        'vco.sync',
        'Set SYNC to OFF',
        'The slab starts to churn: the two notes are sliding through each other again.'
      ),
      tweak(
        'vcf.cutoff',
        'Ride CUTOFF FREQ. from 3.5 to 6.5',
        'The slab turning to face the light.'
      ),
    ],
  },
  {
    id: 'sh5-boxwood',
    name: 'Boxwood Bass',
    ref: 'A short, hollow bass that sounds like a wooden box, made with the band-pass filter alone',
    artist: 'Minimal house',
    tags: ['bass', 'bpf', 'house'],
    level: 1,
    blurb: 'A square wave in a box. The big filter sits this one out.',
    how: 'VCO-1 is sent to the band-pass filter and nowhere else, so the VCF has nothing to do. The band-pass lets one region through and holds it there: nothing on the panel can move it but your hand. That fixed bump is what a wooden body does to a string. It stays in the same place whichever note you play, and the ear takes it for a box.',
    bpm: 122,
    riff: beatRiff(
      'C2*0.25 -*0.5 C2*0.25 -*0.5 D#2*0.25 C2*0.25 -*0.5 G1*0.5 A#1*0.25 -*0.25 C2*0.5 C2*0.25 -*0.5 C2*0.25 -*0.5 F2*0.25 D#2*0.25 -*0.5 C2*0.25 A#1*0.25 G1*0.5 A#1*0.5'
    ),
    steps: [
      step(
        'mixer',
        'Use the other filter',
        'A square wave at 8′, its switch on BPF. It is silent until the band-pass LEVEL comes up.',
        {
          'vco1.wave': 'square',
          'vco1.range': '8',
          'mixer.vco1': 9,
          'mixer.vco1_dest': 'bpf',
          'mixer.vco2': 0,
        },
        'nothing yet.'
      ),
      step(
        'filter',
        'Build the box',
        'The band low, a medium RESONANCE for the shape of the body, and LEVEL up.',
        { 'bpf.freq': 1.6, 'bpf.res': 6, 'bpf.level': 10 },
        'a hollow, woody note.'
      ),
      step(
        'env',
        'Knock on it',
        'A short decay to nothing on the ADSR, which the VCA follows.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 3.5,
          'adsr.sustain': 0,
          'adsr.release': 3,
          'vca.out': 9,
        },
        'a knock with a note in it.'
      ),
    ],
    context: { 'bpf.freq': 'The size of the box. Lower is bigger.' },
    tweaks: [
      tweak(
        'bpf.freq',
        'Ride FREQUENCY from 1 to 4',
        'The box shrinks from a tea chest to a cigar box.'
      ),
      tweak('bpf.res', 'Lower RESONANCE to 2', 'The box goes soft: cardboard.'),
    ],
  },
  {
    id: 'sh5-torn-paper',
    name: 'Torn Paper Bass',
    ref: 'A bass with a ripping edge on every note, from synced VCO-2 swept by the envelope over a steady low triangle',
    artist: 'Old-school electro',
    tags: ['bass', 'sync', 'split'],
    level: 2,
    blurb: 'A rip at the front of every note, and a calm bass beneath it.',
    how: 'With SYNC on STRONG, VCO-2 has to start its wave again every time VCO-1 does. Push its pitch up and it still sounds VCO-1’s note, but the wave is cut short in a new place, which tears the tone. The ADSR does the pushing and lets go in a fifth of a second. VCO-1 is heard too, but as a triangle straight into the VCA, so the bottom is never torn.',
    bpm: 116,
    riff: beatRiff(
      'G2*0.5 -*0.25 G2*0.25 F2*0.25 G2*0.25 -*0.5 A#2*0.5 G2*0.5 D2*0.5 F2*0.5 G2*0.5 -*0.25 G2*0.25 C3*0.25 A#2*0.25 -*0.5 G2*0.5 F2*0.5 D2*1'
    ),
    steps: [
      step(
        'osc',
        'Tie VCO-2 to VCO-1',
        'SYNC on STRONG, with VCO-2’s sawtooth set a little sharp so the tie already shows.',
        {
          'vco1.wave': 'tri',
          'vco1.range': '8',
          'vco2.wave': 'saw',
          'vco2.range': '8',
          'vco2.pitch': 3,
          'vco.sync': 'strong',
          'mixer.vco1': 0,
          'mixer.vco2': 8,
          'mixer.vco2_dest': 'vcf',
        },
        'a hard, buzzing note, and still the key you play.'
      ),
      step(
        'env',
        'Tear it',
        'VCO-2’s MOD switch on ADSR, with MOD well up, and a short decay.',
        {
          'vco2.mod_src': 'adsr',
          'vco2.mod': 7.5,
          'adsr.attack': 0,
          'adsr.decay': 3.2,
          'adsr.sustain': 0,
          'adsr.release': 2,
          'vca.env': 'ar',
          'ar.attack': 0,
          'ar.release': 1.5,
          'vca.hold': 0,
        },
        'a rip at the start of every note.'
      ),
      step(
        'mixer',
        'Lay the bass under it',
        'VCO-1’s triangle up, its switch on VCA, and the VCF closed a little over the rip.',
        {
          'mixer.vco1': 6,
          'mixer.vco1_dest': 'vca',
          'vcf.cutoff': 6.2,
          'vcf.res': 2,
          'vcf.sens': 0,
        },
        'paper tearing over a warm low note.'
      ),
    ],
    context: {
      'vco.sync': 'STRONG is what keeps the tune while VCO-2’s pitch goes flying.',
      'vco2.mod': 'How far the envelope throws VCO-2: a little over an octave here.',
    },
    tweaks: [
      tweak('vco2.mod', 'Raise MOD (VCO-2) to 10', 'A longer rip, two octaves of it.'),
      tweak(
        'vco.sync',
        'Set SYNC to OFF',
        'The rip becomes a pitch dive, and the tune falls apart.'
      ),
      tweak(
        'vco2.pitch',
        'Ride PITCH (VCO-2) from 0 to 7',
        'The body of the note changes colour under the rip.'
      ),
    ],
  },
  {
    id: 'sh5-talking-floorboards',
    name: 'Talking Floorboards',
    ref: 'A bass that says vowels, one filter for the throat and one for the mouth',
    artist: 'Electro-funk',
    tags: ['bass', 'formant', 'funk'],
    level: 3,
    blurb: 'Something under the house is trying to say “wow”.',
    how: 'A vowel is two peaks in the tone at once. The VCF on BPF makes the lower one, and the envelope swings it up and back in each note, as an opening jaw does. The band-pass filter makes the upper one, and nothing moves that but a hand. Ride its FREQUENCY and the same line changes from “wow” to “yeah”.',
    bpm: 100,
    riff: beatRiff(
      'D2*1 -*0.25 D2*0.25 F2*0.5 D2*0.75 C2*0.25 D2*1 -*0.5 A1*0.5 C2*0.5 D2*0.5 F2*0.75 D2*0.25 G2*0.5 F2*0.5'
    ),
    steps: [
      step(
        'mixer',
        'Feed both filters',
        'One sawtooth at 8′, its switch on VCF + BPF.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'mixer.vco1': 9,
          'mixer.vco1_dest': 'vcf_bpf',
          'mixer.vco2': 0,
        },
        'a plain buzz.'
      ),
      step(
        'filter',
        'The throat',
        'The VCF on BPF, low and resonant, with the ADSR lifting it an octave and a half and letting it down.',
        {
          'vcf.mode': 'bpf',
          'vcf.cutoff': 3.6,
          'vcf.res': 5,
          'vcf.env': 'adsr',
          'vcf.sens': 1.9,
          'adsr.attack': 3.6,
          'adsr.decay': 3.6,
          'adsr.sustain': 1,
          'adsr.release': 2,
          'vca.env': 'ar',
          'ar.attack': 0.5,
          'ar.release': 1.5,
          'vca.hold': 0,
        },
        '“wuh, wuh”.'
      ),
      step(
        'filter',
        'The mouth',
        'The band-pass a little over 1 kHz, narrow, and loud enough to hear beside the first. FREQUENCY is the one to ride.',
        { 'bpf.freq': 5.2, 'bpf.res': 7.5, 'bpf.level': 6 },
        'a word instead of a wah.'
      ),
    ],
    context: {
      'bpf.freq': 'The second peak of the vowel. It alone turns “ow” into “ay”.',
      'adsr.attack': 'How slowly the jaw drops.',
    },
    tweaks: [
      tweak(
        'bpf.freq',
        'Ride FREQUENCY from 4.5 to 7',
        'The floorboards change their mind, from “wow” to “yeah”.'
      ),
      tweak('vcf.sens', 'Raise SENS. to 3', 'A bigger mouth and a cruder word.'),
    ],
  },
  {
    id: 'sh5-note-nobody-played',
    name: 'The Note Nobody Played',
    ref: 'A deep bass an octave under both oscillators, made by multiplying two triangles a fifth apart',
    artist: 'Dub techno',
    tags: ['bass', 'ring-mod', 'sub'],
    level: 2,
    blurb: 'Neither oscillator is playing the low note you hear. The ring modulator worked it out.',
    how: 'The ring modulator gives back the sum and the difference of what goes in. Two triangles a fifth apart are in the ratio 3 to 2. The difference is 1, which is an octave below the lower of the two, and the sum is 5, a soft third on top. Both VCOs are silent in the mixer: only their product comes out. SYNC on WEAK keeps the fifth exact, so the low note holds still.',
    bpm: 120,
    riff: beatRiff('F3*1.5 F3*0.5 -*1 G#3*0.5 F3*0.5 D#3*1.5 F3*0.5 -*0.5 C3*1 C3*0.5'),
    steps: [
      step(
        'osc',
        'Tune a fifth',
        'VCO-1’s triangle at 8′. VCO-2’s at 4′ with PITCH down nearly five semitones, which leaves a fifth, and SYNC on WEAK to make it exact.',
        {
          'vco1.wave': 'tri',
          'vco1.range': '8',
          'vco2.wave': 'tri',
          'vco2.range': '4',
          'vco2.pitch': -4.95,
          'vco2.kybd': 'on',
          'vco.sync': 'weak',
        },
        'only VCO-1 so far.'
      ),
      step(
        'mixer',
        'Hear only the product',
        'RING MOD up, with X on VCO-1 and Y on VCO-2, and both VCOs down.',
        {
          'ring.x': 'vco1',
          'ring.y': 'vco2',
          'mixer.vco1': 0,
          'mixer.vco2': 0,
          'mixer.ring': 10,
          'mixer.ring_dest': 'vcf',
        },
        'a note an octave lower than either.'
      ),
      step(
        'filter',
        'Leave the depth',
        'The VCF closed over the upper part, with a small push from the ADSR.',
        {
          'vcf.cutoff': 3.3,
          'vcf.res': 1,
          'vcf.sens': 2,
          'adsr.attack': 0,
          'adsr.decay': 4.4,
          'adsr.sustain': 5,
          'adsr.release': 3,
          'vca.out': 9,
        },
        'a deep, soft bass with a trace of a chord in its attack.'
      ),
    ],
    context: {
      'vco2.pitch': 'It makes the fifth. Move it far and the product is a bell, and not a bass.',
    },
    tweaks: [
      tweak(
        'vco2.pitch',
        'Set PITCH (VCO-2) to −6.95',
        'A fourth instead of a fifth, and the hidden note drops to an octave and a half under.'
      ),
      tweak('vcf.cutoff', 'Ride CUTOFF FREQ. from 3 to 6', 'The third on top comes out of hiding.'),
    ],
  },
  {
    id: 'sh5-width-hits-first',
    name: 'Width Hits First',
    ref: 'A bass that starts thin and wiry and fattens into a square within the note',
    artist: 'New romantic pop',
    tags: ['bass', 'pwm', '80s'],
    level: 1,
    blurb: 'All wire for a moment, then all wood. No filter moves.',
    how: 'VCO-2’s pulse width can follow the ADSR. When the envelope is at its peak the pulse is at its thinnest, and as it falls the wave opens out into a square. So the pick is in the shape of the wave and not in the filter, which stays where you set it. The VCA is on the AR, so nothing gets quieter while it happens.',
    bpm: 138,
    riff: beatRiff(
      'A2*0.5 A2*0.5 A2*0.5 E2*0.5 A2*0.5 A2*0.5 C3*0.5 A2*0.5 F2*0.5 F2*0.5 F2*0.5 C3*0.5 G2*0.5 G2*0.5 B2*0.5 G2*0.5'
    ),
    steps: [
      step(
        'osc',
        'Give the width to the envelope',
        'VCO-2 on the pulse at 8′, its PW switch on ADSR and PULSE WIDTH high. VCO-1 is out.',
        {
          'mixer.vco1': 0,
          'vco2.wave': 'pulse',
          'vco2.range': '8',
          'vco2.pw_src': 'adsr',
          'vco2.pw': 9,
          'mixer.vco2': 9,
          'mixer.vco2_dest': 'vcf',
        },
        'a thin, reedy bass.'
      ),
      step(
        'env',
        'Let it fatten',
        'A decay of a third of a second to nothing on the ADSR. The VCA listens to the AR.',
        {
          'adsr.attack': 0,
          'adsr.decay': 3.7,
          'adsr.sustain': 0,
          'adsr.release': 1.5,
          'vca.env': 'ar',
          'ar.attack': 0,
          'ar.release': 1.5,
          'vca.hold': 0,
        },
        'a wiry front and a round tail.'
      ),
      step(
        'filter',
        'Round the corners',
        'The VCF still, and closed enough to lose the fizz.',
        { 'vcf.cutoff': 5.6, 'vcf.res': 1, 'vcf.sens': 0 },
        'a pick, then a string.'
      ),
    ],
    context: { 'vco2.pw': 'How thin the wave is when the note is struck.' },
    tweaks: [
      tweak(
        'adsr.decay',
        'Ride DECAY from 2.5 to 5',
        'From a click at the front to a note that never quite fattens.'
      ),
      tweak(
        'vco2.pw',
        'Lower PULSE WIDTH (VCO-2) to 5',
        'A softer pick: thumb instead of plectrum.'
      ),
    ],
  },
  {
    id: 'sh5-slow-blade',
    name: 'Slow Blade',
    ref: 'A sustained bass whose pulse width drifts, wide and warm from one oscillator',
    artist: 'Deep house',
    tags: ['bass', 'pwm', 'house'],
    level: 1,
    blurb: 'One oscillator that sounds like two, turning over about once a bar.',
    how: 'LFO-2’s triangle sweeps VCO-1’s pulse from square to thin and back, and the moving edge sounds like a second, slightly detuned oscillator. The LFO starts again with every key, always from the square end. So a short note is round, and only a long one goes through the whole turn.',
    bpm: 121,
    riff: beatRiff('F2*1.5 G#2*0.5 -*0.5 F2*1 D#2*0.5 C2*2.5 D#2*0.5 F2*1'),
    steps: [
      step(
        'osc',
        'Sweep the pulse',
        'VCO-1 on the pulse at 8′, its PW switch on LFO-2’s triangle, PULSE WIDTH for the depth and the LFO at a bar long.',
        {
          'vco1.wave': 'pulse',
          'vco1.range': '8',
          'vco1.pw_src': 'tri',
          'vco1.pw': 8.5,
          'lfo2.rate': lfoFor(121, 4),
          'mixer.vco1': 9,
          'mixer.vco2': 0,
        },
        'a hollow bass that slowly turns its edge to you.'
      ),
      step(
        'filter',
        'Warm it',
        'The VCF part closed and still.',
        { 'vcf.cutoff': 4.9, 'vcf.res': 1.5, 'vcf.sens': 1.5 },
        'the turning felt more than heard.'
      ),
      step(
        'env',
        'Let it lean',
        'A slight fall to a strong sustain.',
        {
          'adsr.attack': 0.5,
          'adsr.decay': 5,
          'adsr.sustain': 7,
          'adsr.release': 3,
          'vca.env': 'adsr',
          'vca.hold': 0,
        },
        'long notes that sit back.'
      ),
    ],
    context: {
      'vco1.pw_src': 'The triangle rises and falls. The sawtooth beside it would jump once a turn.',
    },
    tweaks: [
      tweak('lfo2.rate', 'Raise RATE (LFO-2) to 5', 'A quick shimmer, more chorus than blade.'),
      tweak(
        'vcf.cutoff',
        'Ride CUTOFF FREQ. from 4 to 6.5',
        'The edge catches the light as it turns.'
      ),
    ],
  },
  {
    id: 'sh5-clocked-eighths',
    name: 'Clocked Eighths',
    ref: 'Held bass notes chopped into even eighths by a filter that LFO-2 strikes',
    artist: 'Italo disco',
    tags: ['bass', 'self-fired', 'disco'],
    level: 2,
    blurb: 'The hand changes the note. A clock does the plucking.',
    how: 'The two envelopes have two bosses. The VCA’s ADSR is fired by the keys, so a note lasts as long as you hold it. The AR moves the filter, and its TRIG switch is on LFO-2, so the filter is struck twice in every beat while the note goes on underneath. LFO-2 starts again with each key, so the first pluck always lands with your finger.',
    bpm: 118,
    riff: beatRiff('A2*4 F2*2 G2*2'),
    steps: [
      step(
        'osc',
        'Two sawtooths',
        'Both VCOs at 8′ and 16′, a hair apart.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'saw',
          'vco2.range': '16',
          'vco2.pitch': 0.05,
          'vco.sync': 'off',
          'mixer.vco1': 7.5,
          'mixer.vco2': 7.5,
        },
        'a wide, bright bass.'
      ),
      step(
        'filter',
        'Give the filter to the AR',
        'The VCF low, its envelope switch on AR and SENS. well up.',
        {
          'vcf.cutoff': 2.6,
          'vcf.res': 4,
          'vcf.env': 'ar',
          'vcf.sens': 5.5,
          'ar.attack': 0,
          'ar.release': 2.2,
        },
        'the filter opening while a key is down.'
      ),
      step(
        'env',
        'Give the AR to the clock',
        'TRIG AR on LFO-2, and RATE at two pulses to the beat. The ADSR stays with the keys.',
        {
          'ar.trig_src': 'lfo2',
          'lfo2.rate': lfoFor(118, 0.5),
          'adsr.trig_src': 'kybd',
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 5,
          'adsr.sustain': 9,
          'adsr.release': 2,
        },
        'one held key, eight plucks to the bar.'
      ),
    ],
    context: {
      'ar.trig_src': 'On LFO-2 the AR ignores the keys and keeps the beat.',
      'ar.release': 'How long each pluck rings. Its first half is held open by the clock.',
    },
    tweaks: [
      tweak(
        'ar.release',
        'Ride RELEASE (AR) from 1 to 4',
        'Dots, then dashes, then one long smear.'
      ),
      tweak(
        'lfo2.rate',
        `Raise RATE (LFO-2) to ${lfoFor(118, 0.25)}`,
        'Sixteenths, from the same held key.'
      ),
      tweak(
        'vcf.sens',
        'Ride SENS. from 4 to 7',
        'The clock stepping forward and back in the mix.'
      ),
    ],
  },
  {
    id: 'sh5-pump-from-within',
    name: 'Pump from Within',
    ref: 'A bass that ducks on the beat and swells after it, with no kick drum telling it to',
    artist: 'French house',
    tags: ['bass', 'self-fired', 'house'],
    level: 2,
    blurb: 'It gets out of the way of a kick drum that is not there.',
    how: 'House producers duck a bass with a compressor that listens to the kick. Here LFO-2 fires the ADSR once a beat, and the ADSR has a slow attack: the VCA starts each beat shut and swells through the first half. Its release carries over the second. The AR, fired by your key, only opens the filter. The ADSR is not listening to you at all, so the pulse goes on after you let go.',
    bpm: 124,
    riff: beatRiff('C3*4 G#2*4 A#2*4 F2*3 G2*1'),
    steps: [
      step(
        'osc',
        'Something thick',
        'Two sawtooths at 8′, a tenth of a semitone apart.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'saw',
          'vco2.range': '8',
          'vco2.pitch': 0.1,
          'vco.sync': 'off',
          'mixer.vco1': 8,
          'mixer.vco2': 8,
        },
        'a broad, slowly turning buzz.'
      ),
      step(
        'filter',
        'The key opens the filter',
        'The VCF on the AR, fired by the keys, with a slow attack.',
        {
          'vcf.cutoff': 3.6,
          'vcf.res': 2,
          'vcf.env': 'ar',
          'vcf.sens': 3,
          'ar.trig_src': 'kybd',
          'ar.attack': 6.2,
          'ar.release': 4,
        },
        'long notes that brighten.'
      ),
      step(
        'env',
        'The clock works the volume',
        'TRIG ADSR on LFO-2, one pulse to the beat, with an attack of a fifth of a second.',
        {
          'adsr.trig_src': 'lfo2',
          'lfo2.rate': lfoFor(124, 1),
          'adsr.attack': 4,
          'adsr.decay': 5,
          'adsr.sustain': 9,
          'adsr.release': 3.2,
          'vca.env': 'adsr',
          'vca.hold': 0,
        },
        'the bass breathing in on every beat.'
      ),
    ],
    context: { 'adsr.attack': 'How long it hides from the kick.' },
    tweaks: [
      tweak('adsr.attack', 'Ride ATTACK (ADSR) from 2 to 4.6', 'From a throb to a deep pump.'),
      tweak(
        'adsr.trig_src',
        'Set TRIG ADSR to KYBD',
        'The pump stops, and it is only a long note again.'
      ),
    ],
  },
  {
    id: 'sh5-threes-under-fours',
    name: 'Threes under Fours',
    ref: 'A plucked line in even time with a filter pulse in dotted eighths rolling through it',
    artist: 'Progressive house',
    tags: ['bass', 'self-fired', 'polyrhythm'],
    level: 3,
    blurb: 'Your fingers count four. Its filter counts three.',
    how: 'The keys fire the ADSR, which plucks the VCA. LFO-2 fires the AR, which strikes the filter every three sixteenths. A key sets LFO-2 back to its start, so the two would meet on every note if every note were new. This line holds its notes for a whole bar, and in the space between two keys the threes get out of step with the drums and come home again.',
    bpm: 126,
    riff: beatRiff('D2*4 D2*4 F2*4 C2*4'),
    steps: [
      step(
        'osc',
        'A hollow pair',
        'A square and a sawtooth, an octave apart.',
        {
          'vco1.wave': 'square',
          'vco1.range': '8',
          'vco2.wave': 'saw',
          'vco2.range': '4',
          'vco2.pitch': 0,
          'vco.sync': 'strong',
          'mixer.vco1': 8,
          'mixer.vco2': 5.5,
        },
        'a solid, organ-like bass.'
      ),
      step(
        'env',
        'Four from the hand',
        'The VCA on the ADSR, fired by the keys, with a slow fall.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.trig_src': 'kybd',
          'adsr.attack': 0,
          'adsr.decay': 8,
          'adsr.sustain': 4,
          'adsr.release': 2,
        },
        'long notes, sinking a little.'
      ),
      step(
        'env',
        'Three from the clock',
        'The VCF on the AR, TRIG AR on LFO-2, and RATE at a pulse every three sixteenths.',
        {
          'vcf.cutoff': 2.4,
          'vcf.res': 5.5,
          'vcf.env': 'ar',
          'vcf.sens': 5.5,
          'ar.trig_src': 'lfo2',
          'ar.attack': 0,
          'ar.release': 2.8,
          'lfo2.rate': lfoFor(126, 0.75),
        },
        'a rolling accent that walks across the bar.'
      ),
    ],
    context: { 'lfo2.rate': 'Three sixteenths to a pulse. Two would make it square.' },
    tweaks: [
      tweak(
        'lfo2.rate',
        `Lower RATE (LFO-2) to ${lfoFor(126, 1)}`,
        'One to the beat, and the roll goes flat.'
      ),
      tweak('vcf.res', 'Ride RESONANCE from 4 to 7.5', 'The threes start to whistle.'),
    ],
  },
  {
    id: 'sh5-top-and-bottom',
    name: 'Top and Bottom Only',
    ref: 'A bass with a clean low note and a thin edge, and nothing in the middle where the singer is',
    artist: 'Pop production',
    tags: ['bass', 'high-pass', 'split'],
    level: 2,
    blurb: 'It leaves a hole in its own middle and invites you to sing in it.',
    how: 'VCO-2’s triangle goes straight to the VCA, which gives the bottom. VCO-1’s sawtooth goes through the VCF set to high-pass, so only its edge is left. What is missing is the muddy region between. An engineer would cut that with an equaliser. Here it never gets made.',
    bpm: 104,
    riff: beatRiff(
      'C2*0.75 C2*0.25 -*0.5 G2*0.5 A#2*0.5 G2*0.25 F2*0.25 D#2*0.5 C2*0.5 G#1*0.75 G#1*0.25 -*0.5 D#2*0.5 A#1*0.5 A#1*0.5 B1*0.5 A#1*0.5'
    ),
    steps: [
      step(
        'mixer',
        'The bottom',
        'VCO-2 on the triangle at 8′, its switch on VCA.',
        {
          'vco2.wave': 'tri',
          'vco2.range': '8',
          'mixer.vco2': 10,
          'mixer.vco2_dest': 'vca',
          'mixer.vco1': 0,
        },
        'a pure, round low note.'
      ),
      step(
        'filter',
        'The top',
        'VCO-1’s sawtooth at 8′ into the VCF, its mode on HPF and CUTOFF FREQ. high enough to leave only an edge.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'mixer.vco1': 9.5,
          'mixer.vco1_dest': 'vcf',
          'vcf.mode': 'hpf',
          'vcf.cutoff': 6.8,
          'vcf.res': 3,
          'vcf.kybd': 3,
          'vcf.sens': 0,
        },
        'a wire laid along the top of the note.'
      ),
      step(
        'env',
        'Keep it short',
        'A medium fall and a quick stop.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 4.8,
          'adsr.sustain': 4,
          'adsr.release': 1.8,
        },
        'a tidy bass that stays out of the way.'
      ),
    ],
    context: { 'vcf.mode': 'HPF: a higher CUTOFF FREQ. here means thinner, and not brighter.' },
    tweaks: [
      tweak('vcf.mode', 'Set the VCF to LPF', 'The hole fills up, and so does the mix.'),
      tweak('vcf.cutoff', 'Ride CUTOFF FREQ. from 5.5 to 8', 'The hole gets wider.'),
    ],
  },
  {
    id: 'sh5-through-a-keyhole',
    name: 'Through a Keyhole',
    ref: 'A narrow, nasal bass with neither lows nor highs, the filter on band-pass',
    artist: 'Trip-hop',
    tags: ['bass', 'bpf', 'lo-fi'],
    level: 1,
    blurb: 'A bass overheard from the next room, through the smallest gap.',
    how: 'The VCF’s mode switch in its middle, BPF, takes away what is above the cutoff and what is below it too. A Model D can only take the top off. What is left sounds like an old record or a small speaker, and it leaves the real low end free for something else. The ADSR nudges the gap up and lets it fall on each note.',
    bpm: 84,
    riff: beatRiff(
      'E2*1 -*0.5 E2*0.25 G2*0.25 E2*0.5 D2*0.5 B1*1 E2*0.75 E2*0.25 A#2*0.5 A2*0.5 G2*0.5 E2*0.5 D2*1'
    ),
    steps: [
      step(
        'osc',
        'A full bass',
        'The sawtooth at 8′, and VCO-2’s square an octave under it.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'square',
          'vco2.range': '16',
          'mixer.vco1': 9,
          'mixer.vco2': 7,
        },
        'everything, at once.'
      ),
      step(
        'filter',
        'Close the door on it',
        'The VCF on BPF at a few hundred hertz, with some RESONANCE.',
        { 'vcf.mode': 'bpf', 'vcf.cutoff': 4.2, 'vcf.res': 3.5, 'vcf.sens': 1.5 },
        'the same bass, down the hall.'
      ),
      step(
        'env',
        'Lazy fingers',
        'A slow fall to a low sustain.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0.5,
          'adsr.decay': 5.2,
          'adsr.sustain': 4,
          'adsr.release': 3,
        },
        'notes that slump.'
      ),
    ],
    context: { 'vcf.mode': 'BPF: a gap, with a wall on each side.' },
    tweaks: [
      tweak('vcf.cutoff', 'Ride CUTOFF FREQ. from 3 to 6.5', 'The keyhole moves up the door.'),
      tweak('vcf.mode', 'Set the VCF to LPF', 'The door opens.'),
    ],
  },
  {
    id: 'sh5-four-step-filter',
    name: 'Four-Step Filter',
    ref: 'Held notes with a repeating pattern of four filter steps, sampled from LFO-1',
    artist: 'Techno',
    tags: ['bass', 'sample-hold', 'techno'],
    level: 3,
    blurb: 'Sample and hold is not only for random. Feed it a slope and it draws stairs.',
    how: 'The sample and hold takes a reading of whatever you give it and keeps it until the next. Give it LFO-1’s falling sawtooth, and sample four times in each fall, and you get four steps down, over and over. On the cutoff that is a pattern a sequencer might have written. LFO-1 starts again with each key and the sampling clock does not, so where the stairs begin can shift by a step, but their shape does not.',
    bpm: 130,
    riff: beatRiff('E2*4 E2*2 G2*2 D2*4 E2*3 B1*1'),
    steps: [
      step(
        'osc',
        'A plain low buzz',
        'The sawtooth at 8′ with a square an octave down.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'square',
          'vco2.range': '16',
          'mixer.vco1': 8,
          'mixer.vco2': 7,
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 5,
          'adsr.sustain': 8,
          'adsr.release': 2,
        },
        'long, level notes.'
      ),
      step(
        'lfo',
        'Cut the slope into stairs',
        'The S/H on LFO-1’s sawtooth. LFO-1 takes a beat to fall, and SAMPLE TIME is a sixteenth.',
        {
          'sh.src': 'saw',
          'lfo1.reverse': 'saw',
          'lfo1.rate': lfoFor(130, 1),
          'sh.time': sampleFor(130, 0.25),
          'sh.lag': 0,
        },
        'no change yet: nothing is listening to it.'
      ),
      step(
        'filter',
        'Walk the filter down them',
        'The VCF resonant, its MOD switch on S/H and MOD up for a spread of about four octaves from top to bottom.',
        { 'vcf.cutoff': 4.4, 'vcf.res': 5.5, 'vcf.sens': 0, 'vcf.mod_src': 'sh', 'vcf.mod': 6 },
        'four falling steps to the beat, from one held key.'
      ),
    ],
    context: {
      'sh.src': 'On a repeating wave the steps repeat. On RANDOM they never would.',
      'lfo1.rate': 'How many samples fit in one slope, and so how many steps the pattern has.',
    },
    tweaks: [
      tweak('lfo1.reverse', 'Set REVERSE', 'The stairs go up.'),
      tweak(
        'lfo1.rate',
        `Lower RATE (LFO-1) to ${lfoFor(130, 1.5)}`,
        'Six steps, rolling across the four.'
      ),
      tweak('vcf.mod', 'Ride MOD (VCF) from 3.5 to 7', 'From a hint of stairs to a cliff.'),
    ],
  },
  {
    id: 'sh5-liquid-dice',
    name: 'Liquid Dice',
    ref: 'A dub bass whose tone slides from one random place to the next',
    artist: 'Dub',
    tags: ['bass', 'sample-hold', 'dub'],
    level: 2,
    blurb: 'Every half beat it picks a new tone, and then it pours itself there.',
    how: 'The sample and hold takes a new random value every half beat and sends it to the cutoff. LAG TIME is what makes this patch: it turns each jump into a slide, so nothing clicks and the filter seems to swim. A triangle goes round the filter to the VCA, so the bottom stays firm while the top swims.',
    bpm: 74,
    riff: beatRiff('-*0.5 A2*0.5 A2*1 C3*0.5 A2*0.5 G2*1 -*0.5 D2*0.5 D2*1 E2*0.5 G2*0.5 A2*1'),
    steps: [
      step(
        'mixer',
        'A firm bottom',
        'VCO-2’s triangle at 16′ straight to the VCA, and VCO-1’s sawtooth into the VCF.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'mixer.vco1': 8,
          'mixer.vco1_dest': 'vcf',
          'vco2.wave': 'tri',
          'vco2.range': '16',
          'mixer.vco2': 7,
          'mixer.vco2_dest': 'vca',
        },
        'a round bass with a bright top.'
      ),
      step(
        'filter',
        'Something to swim in',
        'The VCF low, with a medium RESONANCE, its MOD switch on S/H.',
        { 'vcf.cutoff': 4, 'vcf.res': 5, 'vcf.sens': 0, 'vcf.mod_src': 'sh', 'vcf.mod': 5.5 },
        'the tone jumping about.'
      ),
      step(
        'lfo',
        'Pour, don’t jump',
        'RANDOM, a sample every half beat, and LAG TIME well up.',
        { 'sh.src': 'random', 'sh.time': sampleFor(74, 0.5), 'sh.lag': 5.5 },
        'the tone sliding from place to place.'
      ),
      step(
        'env',
        'Round the notes',
        'A soft edge at each end.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 1,
          'adsr.decay': 6,
          'adsr.sustain': 7,
          'adsr.release': 3.4,
        },
        'a lazy, wet bass.'
      ),
    ],
    context: { 'sh.lag': 'At 0 it is dice. Up here it is water.' },
    tweaks: [
      tweak(
        'sh.lag',
        'Ride LAG TIME from 0 to 8',
        'From clicks, to pouring, to hardly moving at all.'
      ),
      tweak(
        'vcf.mod',
        'Raise MOD (VCF) to 7.5',
        'Some notes nearly close, and others nearly scream.'
      ),
    ],
  },
  {
    id: 'sh5-plectrum',
    name: 'Plectrum',
    ref: 'A picked bass guitar: a flick of noise through the filter, and the string going round it',
    artist: 'Post-punk',
    tags: ['bass', 'split', 'imitation'],
    level: 2,
    blurb: 'A pick is only a flick of noise, if the string is somewhere else.',
    how: 'The noise goes through the VCF, and the ADSR shuts the VCF within a tenth of a second, so all that gets through is a click of the pick. The string goes to the VCA by itself, where the AR holds it. With one route for everything, a filter that closed on the noise would close on the string as well.',
    bpm: 152,
    riff: beatRiff(
      'D3*0.5 D3*0.5 D3*0.5 D3*0.5 A2*0.5 A2*0.5 C3*0.5 A2*0.5 A#2*0.5 A#2*0.5 A#2*0.5 D3*0.5 C3*0.5 C3*0.5 E3*0.5 C3*0.5'
    ),
    steps: [
      step(
        'mixer',
        'The string goes round',
        'VCO-1 on a slightly narrow pulse at 16′, its switch on BPF for a little body, and the band-pass wide.',
        {
          'vco1.wave': 'pulse',
          'vco1.range': '16',
          'vco1.pw_src': 'manual',
          'vco1.pw': 4,
          'mixer.vco1': 9.5,
          'mixer.vco1_dest': 'bpf',
          'bpf.freq': 3,
          'bpf.res': 1.5,
          'bpf.level': 10,
          'mixer.vco2': 0,
        },
        'a plain, woody string.'
      ),
      step(
        'filter',
        'The pick goes through',
        'White noise into the VCF, shut, with the ADSR throwing it open for an instant.',
        {
          'noise.colour': 'white',
          'mixer.noise': 8,
          'mixer.noise_dest': 'vcf',
          'vcf.cutoff': 0,
          'vcf.res': 0,
          'vcf.env': 'adsr',
          'vcf.sens': 9.5,
          'adsr.attack': 0,
          'adsr.decay': 1.8,
          'adsr.sustain': 0,
          'adsr.release': 0.5,
        },
        'a click at the front of each note.'
      ),
      step(
        'amp',
        'Hold the string',
        'The VCA on the AR, with a short release.',
        { 'vca.env': 'ar', 'vca.hold': 0, 'ar.attack': 0, 'ar.release': 2, 'vca.out': 9 },
        'a pick, and a string that rings until you lift.'
      ),
    ],
    context: { 'mixer.noise': 'How hard you dig in.' },
    tweaks: [
      tweak('adsr.decay', 'Raise DECAY to 3', 'A softer, scrapier pick.'),
      tweak('mixer.noise', 'Ride NOISE from 4 to 9', 'From a thumb to a coin.'),
      tweak('bpf.freq', 'Raise FREQUENCY to 5', 'You are picking nearer the bridge.'),
    ],
  },
  {
    id: 'sh5-wide-saws-small-room',
    name: 'Wide Saws, Small Room',
    ref: 'Two detuned sawtooths with a slow sway between them, the plain big synth bass',
    artist: 'Arena synth-pop',
    tags: ['bass', 'detuned', '80s'],
    level: 1,
    blurb: 'Two saws and a small lie about their tuning.',
    how: 'Two sawtooths on the same note sound like one. Move the second by a tenth of a semitone and the two slide past each other a couple of times a second, and the ear hears width. Leave SYNC off here: it would pull them together and undo the work.',
    bpm: 112,
    riff: beatRiff(
      'C3*0.5 C3*0.5 -*0.5 C3*0.5 G2*1 A#2*1 G#2*0.5 G#2*0.5 -*0.5 G#2*0.5 D#2*1 A#2*0.5 B2*0.5'
    ),
    steps: [
      step(
        'osc',
        'Tell the lie',
        'Both sawtooths at 16′, VCO-2’s PITCH at 0.12 and SYNC off.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '16',
          'vco2.wave': 'saw',
          'vco2.range': '16',
          'vco2.pitch': 0.12,
          'vco.sync': 'off',
          'mixer.vco1': 8,
          'mixer.vco2': 8,
        },
        'a slow swirl in every held note.'
      ),
      step(
        'filter',
        'Make it speak',
        'A half-closed VCF with a good push from the ADSR.',
        { 'vcf.cutoff': 4.2, 'vcf.res': 2, 'vcf.sens': 4 },
        'a bright front on each note.'
      ),
      step(
        'env',
        'Stand it up',
        'A quick fall to a firm sustain.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 4.4,
          'adsr.sustain': 5,
          'adsr.release': 2.4,
        },
        'a big, square-shouldered bass.'
      ),
    ],
    context: { 'vco2.pitch': 'The lie. Keep it small.' },
    tweaks: [
      tweak(
        'vco2.pitch',
        'Raise PITCH (VCO-2) to 0.3',
        'The sway turns into a wobble, and then into being out of tune.'
      ),
      tweak(
        'vco.sync',
        'Set SYNC to WEAK',
        'The width collapses: the two have been made to agree.'
      ),
    ],
  },
  {
    id: 'sh5-fretless-elbow',
    name: 'Fretless Elbow',
    ref: 'A sliding, singing bass with a fixed nose, like a fretless played near the bridge',
    artist: 'Art rock',
    tags: ['bass', 'glide', 'formant'],
    level: 2,
    blurb: 'The notes slide. The nose stays on.',
    how: 'A fretless bass has a honk that sits in one place up the spectrum while the notes slide underneath. The band-pass filter does that here: it has no way to follow the keys, so its bump stays still. The VCF beside it does the opposite. It follows the keys and dips a little within each note. PORTAMENTO joins every note to the last, and LFO-2 adds a slow vibrato that waits.',
    bpm: 78,
    riff: beatRiff('C3*2.5 B2*0.5 G2*1 A2*2 E2*1 G2*1 F2*2.5 E2*0.5 D2*1 G2*3 B2*1'),
    steps: [
      step(
        'mixer',
        'One string, two filters',
        'VCO-1’s sawtooth at 16′ into VCF + BPF.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '16',
          'mixer.vco1': 9,
          'mixer.vco1_dest': 'vcf_bpf',
          'mixer.vco2': 0,
        },
        'a dull buzz.'
      ),
      step(
        'filter',
        'Body and nose',
        'The VCF low and following the keys, and the band-pass as a narrow bump near 700 Hz.',
        {
          'vcf.cutoff': 4.4,
          'vcf.res': 1,
          'vcf.kybd': 5,
          'vcf.sens': 1.8,
          'bpf.freq': 4.2,
          'bpf.res': 7,
          'bpf.level': 4.5,
        },
        'a round note that talks through its nose.'
      ),
      step(
        'glide',
        'Take the frets out',
        'PORTAMENTO on VARIABLE, at about a tenth of a second, and an attack a finger might make.',
        {
          'ctrl.porta_mode': 'variable',
          'ctrl.porta_time': 1.3,
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 1.8,
          'adsr.decay': 6,
          'adsr.sustain': 6,
          'adsr.release': 3.4,
        },
        'notes that lean into each other.'
      ),
      step(
        'lfo',
        'Roll the finger',
        'LFO-2’s sine on VCO-1, held back a second and a half.',
        { 'vco1.mod_src': 'sine', 'vco1.mod': 1.1, 'lfo2.rate': 5.2, 'lfo2.delay': 3.8 },
        'long notes that begin to sing.'
      ),
    ],
    context: { 'bpf.freq': 'The nose. It does not follow the keys, and that is the point of it.' },
    tweaks: [
      tweak('bpf.level', 'Ride LEVEL (BPF) from 1 to 8', 'From a hum to a full-on honk.'),
      tweak('ctrl.porta_time', 'Raise PORTAMENTO TIME to 2.5', 'Slides you could hang washing on.'),
    ],
  },
  {
    id: 'sh5-knuckles',
    name: 'Knuckles',
    ref: 'A snappy, hollow funk bass, two pulses and a resonant pluck',
    artist: 'Funk',
    tags: ['bass', 'funk', 'pulse'],
    level: 1,
    blurb: 'Short, rude and right on the front of the beat.',
    how: 'Two narrow pulses an octave apart, locked by SYNC on STRONG so they strike as one. RESONANCE is well up and the ADSR snaps the VCF shut in a fifth of a second, which puts a “dow” on the front. The gaps in the line do as much work as the notes.',
    bpm: 102,
    riff: beatRiff(
      'E2*0.25 -*0.25 E2*0.25 G2*0.25 -*0.25 A2*0.25 -*0.25 E2*0.25 D3*0.25 -*0.25 B2*0.25 A2*0.25 G2*0.25 -*0.25 E2*0.5 -*0.5 E2*0.25 E2*0.25 -*0.25 A#2*0.25 A2*0.25 G2*0.25 E2*0.25 -*0.25 D2*0.5 B1*0.25 D2*0.75'
    ),
    steps: [
      step(
        'osc',
        'Two reeds, one stroke',
        'Pulses at 8′ and 4′, both half narrow, with SYNC on STRONG.',
        {
          'vco1.wave': 'pulse',
          'vco1.pw_src': 'manual',
          'vco1.pw': 5,
          'vco1.range': '8',
          'vco2.wave': 'pulse',
          'vco2.pw_src': 'manual',
          'vco2.pw': 6,
          'vco2.range': '4',
          'vco.sync': 'strong',
          'mixer.vco1': 9,
          'mixer.vco2': 6.5,
        },
        'a hard, clean honk.'
      ),
      step(
        'filter',
        'Say “dow”',
        'Low cutoff, high RESONANCE and a strong push.',
        { 'vcf.cutoff': 2.6, 'vcf.res': 6, 'vcf.sens': 5.5 },
        'the honk with its mouth open.'
      ),
      step(
        'env',
        'Snap it shut',
        'A fifth of a second, and nothing after.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 3.6,
          'adsr.sustain': 1,
          'adsr.release': 2,
        },
        'knuckles on a table.'
      ),
    ],
    context: { 'vcf.res': 'The “d” in “dow”.' },
    tweaks: [
      tweak('vcf.sens', 'Ride SENS. from 3.5 to 7', 'From a mumble to a bark.'),
      tweak('adsr.decay', 'Raise DECAY to 4.6', 'The funk leaks out: a gap is a note as well.'),
    ],
  },
  {
    id: 'sh5-gravel-pit',
    name: 'Gravel Pit',
    ref: 'A clean low note with a churning copy of itself ground up beside it',
    artist: 'Industrial',
    tags: ['bass', 'ring-mod', 'split'],
    level: 2,
    blurb: 'One half of it is a bass. The other half has been through a crusher.',
    how: 'The ring modulator’s Y input can take an LFO in place of VCO-2. Multiply VCO-1 by a sine at 18 times a second and you get two copies of the note, one 18 Hz above and one 18 Hz below, with the note itself gone. The two churn against each other, and low down that is gravel. The clean triangle goes straight to the VCA beside it.',
    bpm: 92,
    riff: beatRiff('C2*1.5 C2*0.5 D#2*1 C2*0.5 F#2*0.5 F2*1.5 D#2*0.5 C2*1 -*0.5 A#1*0.5'),
    steps: [
      step(
        'osc',
        'The clean half',
        'VCO-2’s triangle at 8′, straight to the VCA.',
        {
          'vco2.wave': 'tri',
          'vco2.range': '8',
          'mixer.vco2': 6.5,
          'mixer.vco2_dest': 'vca',
          'mixer.vco1': 0,
        },
        'a plain, deep note.'
      ),
      step(
        'mixer',
        'The crusher',
        'VCO-1’s sawtooth into X, the shape switch on LFO-2’s sine into Y, and RING MOD up into the VCF.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'ring.x': 'vco1',
          'ring.y': 'shape',
          'ring.shape': 'sine',
          'lfo2.rate': 9.7,
          'lfo2.delay': 0,
          'mixer.ring': 10,
          'mixer.ring_dest': 'vcf',
        },
        'a grinding churn on top of the note.'
      ),
      step(
        'filter',
        'Keep the dust down',
        'The VCF closed until the churn is a rumble, and resonant enough to growl.',
        {
          'vcf.cutoff': 4.8,
          'vcf.res': 4,
          'vcf.sens': 2,
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 5.5,
          'adsr.sustain': 6,
          'adsr.release': 2.4,
        },
        'a bass with stones in it.'
      ),
    ],
    context: {
      'ring.shape': 'What the sawtooth is multiplied by. The sine splits it cleanly in two.',
    },
    tweaks: [
      tweak(
        'lfo2.rate',
        'Lower RATE (LFO-2) to 6',
        'The gravel slows until you can count the stones.'
      ),
      tweak('mixer.ring', 'Ride RING MOD from 4 to 10', 'More lorries.'),
    ],
  },
  {
    id: 'sh5-tide-bass',
    name: 'Tide Bass',
    ref: 'A slow bass that opens and closes like water, on the envelope that has no controls',
    artist: 'Ambient techno',
    tags: ['bass', 'swell', 'ambient'],
    level: 1,
    blurb: 'The third envelope has no knobs. It only knows how to be a tide.',
    how: 'Between AR and ADSR the switches have a middle position, a fixed envelope with a slow rise and a slow fall and no controls at all. Here it moves the filter: each long note opens over a third of a second and, once you let go, closes over twice that. The ADSR holds the loudness, with a release long enough to let the closing be heard.',
    bpm: 92,
    riff: beatRiff('D3*3 -*1 A#2*3 -*1 C3*3 -*1 G2*3 A2*1'),
    steps: [
      step(
        'osc',
        'Deep water',
        'The sawtooth at 8′, and VCO-2’s triangle an octave under.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'tri',
          'vco2.range': '16',
          'vco2.pitch': 0,
          'mixer.vco1': 8,
          'mixer.vco2': 8,
        },
        'a wide low buzz.'
      ),
      step(
        'filter',
        'Give it to the fixed envelope',
        'The VCF’s envelope switch in the middle, a low cutoff, and SENS. for the height of the tide.',
        { 'vcf.env': 'fixed', 'vcf.cutoff': 2.8, 'vcf.res': 3, 'vcf.sens': 6.5 },
        'the tone coming in.'
      ),
      step(
        'env',
        'Let it go out',
        'A long release on the ADSR, so the VCA is still open as the filter closes.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 1.5,
          'adsr.decay': 5,
          'adsr.sustain': 9,
          'adsr.release': 5.2,
        },
        'and going out again in the gap.'
      ),
    ],
    context: { 'vcf.env': 'FIXED: a swell and a fade, and no arguments.' },
    tweaks: [
      tweak('vcf.sens', 'Ride SENS. from 4 to 9', 'A calm day, then a spring tide.'),
      tweak('vcf.res', 'Raise RESONANCE to 6', 'You can hear the water’s edge moving.'),
    ],
  },
  {
    id: 'sh5-factory-gate',
    name: 'Factory Gate',
    ref: 'A cold, marching bass in sixteenths, hard on and hard off',
    artist: 'EBM',
    tags: ['bass', 'ebm', '80s'],
    level: 1,
    blurb: 'It clocks in, it clocks out, and it never smiles.',
    how: 'Two sawtooths an octave apart, tied by SYNC on STRONG so that every sixteenth is the same as the last. The ADSR opens the VCF and drops it again inside each step. RELEASE is short, so there is a clean slot of silence before the next one, and that slot is what makes it march.',
    bpm: 120,
    riff: beatRiff(
      'F2*0.25 F2*0.25 F3*0.25 F2*0.25 F2*0.25 F2*0.25 G#2*0.25 F2*0.25 F2*0.25 F2*0.25 F3*0.25 F2*0.25 D#2*0.25 D#2*0.25 C2*0.25 D#2*0.25 F2*0.25 F2*0.25 F3*0.25 F2*0.25 F2*0.25 F2*0.25 G#2*0.25 A#2*0.25 C#2*0.25 C#2*0.25 C#3*0.25 C#2*0.25 D#2*0.25 D#2*0.25 G2*0.25 E2*0.25'
    ),
    steps: [
      step(
        'osc',
        'Two in step',
        'Sawtooths at 16′ and 8′ with SYNC on STRONG.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '16',
          'vco2.wave': 'saw',
          'vco2.range': '8',
          'vco.sync': 'strong',
          'mixer.vco1': 8,
          'mixer.vco2': 7.5,
        },
        'a stern, bright bass.'
      ),
      step(
        'filter',
        'A hard bite',
        'The VCF half closed, with a push from the ADSR.',
        { 'vcf.cutoff': 3.4, 'vcf.res': 4, 'vcf.sens': 4.5 },
        'teeth on every step.'
      ),
      step(
        'env',
        'Clock in, clock out',
        'A quick fall, no sustain and a very short release.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 3,
          'adsr.sustain': 2,
          'adsr.release': 0.8,
        },
        'boots.'
      ),
    ],
    context: { 'adsr.release': 'The slot between the steps. Longer, and they stop marching.' },
    tweaks: [
      tweak('vcf.cutoff', 'Ride CUTOFF FREQ. from 2.8 to 5', 'The gates open.'),
      tweak('adsr.release', 'Raise RELEASE to 3.5', 'The march turns into a jog.'),
    ],
  },
  {
    id: 'sh5-wire-in-the-rubber',
    name: 'Wire in the Rubber',
    ref: 'A soft plucked bass with a thread of clanging metal in its own filter beside it',
    artist: 'Leftfield house',
    tags: ['bass', 'ring-mod', 'bpf', 'split'],
    level: 3,
    blurb: 'Rubber on the outside, and something in it that rattles.',
    how: 'Three jobs for two oscillators. VCO-1 goes through the VCF as the rubber. VCO-2 is never heard by itself: it holds one high pitch with KYBD FOLLOW off, and only meets VCO-1 in the ring modulator. That product goes to the band-pass filter, which keeps a thin slice. So each key has the same rubber and a different rattle.',
    bpm: 119,
    riff: beatRiff(
      'A2*0.5 -*0.25 A2*0.25 -*0.5 C3*0.25 A2*0.25 -*0.5 E3*0.5 D3*0.25 C3*0.25 A2*0.5 F2*0.5 -*0.25 F2*0.25 -*0.5 A2*0.25 F2*0.25 -*0.5 G2*0.5 G2*0.25 G#2*0.75'
    ),
    steps: [
      step(
        'filter',
        'The rubber',
        'VCO-1’s sawtooth at 16′ through a low VCF, plucked by the ADSR.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '16',
          'mixer.vco1': 9.5,
          'mixer.vco1_dest': 'vcf',
          'vcf.cutoff': 3.3,
          'vcf.res': 3,
          'vcf.sens': 4,
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 4,
          'adsr.sustain': 2,
          'adsr.release': 2.6,
        },
        'a soft, elastic pluck.'
      ),
      step(
        'osc',
        'A pitch that does not move',
        'VCO-2 on the square at 2′, tuned off the scale, with KYBD FOLLOW off and its slider down.',
        {
          'vco2.wave': 'square',
          'vco2.range': '2',
          'vco2.pitch': 2.6,
          'vco2.kybd': 'off',
          'mixer.vco2': 0,
        },
        'no change: it is waiting for the ring modulator.'
      ),
      step(
        'mixer',
        'The wire',
        'RING MOD to the band-pass filter, high and narrow.',
        {
          'ring.x': 'vco1',
          'ring.y': 'vco2',
          'mixer.ring': 8,
          'mixer.ring_dest': 'bpf',
          'bpf.freq': 6.8,
          'bpf.res': 6,
          'bpf.level': 6,
        },
        'a rattle that changes with every key.'
      ),
    ],
    context: {
      'vco2.kybd': 'Off, so the rattle is in a different key from each note.',
      'mixer.ring_dest': 'The metal has a filter to itself, and the pluck cannot dull it.',
    },
    tweaks: [
      tweak('mixer.ring', 'Ride RING MOD from 3 to 9', 'From a clean bass to a bag of spoons.'),
      tweak(
        'vco2.kybd',
        'Set KYBD FOLLOW (VCO-2) to on',
        'The rattle falls into tune, and gets polite.'
      ),
      tweak('bpf.freq', 'Lower FREQUENCY to 4.5', 'Bigger spoons.'),
    ],
  },
  {
    id: 'sh5-two-storeys',
    name: 'Two Storeys',
    ref: 'A rock bass with a square on the ground floor and a sawtooth two octaves up',
    artist: 'Glam rock',
    tags: ['bass', 'octaves', '70s'],
    level: 1,
    blurb: 'A stomp downstairs and a buzz upstairs, and one key works both.',
    how: 'VCO-1’s square at 32′ gives the stomp and VCO-2’s sawtooth at 8′ the buzz. A gap of two octaves leaves each one its own room. TRANSPOSE is on H, so the line sits under your hand in the middle of the keyboard. SYNC on STRONG keeps the attack the same every time.',
    bpm: 128,
    riff: beatRiff('A2*1 A2*0.5 A2*0.5 C3*1 D3*1 A2*1 A2*0.5 G2*0.5 E2*1 G2*1'),
    steps: [
      step(
        'osc',
        'Build upwards',
        'The square at 32′, the sawtooth at 8′, SYNC on STRONG and TRANSPOSE on H.',
        {
          'vco1.wave': 'square',
          'vco1.range': '32',
          'vco2.wave': 'saw',
          'vco2.range': '8',
          'vco.sync': 'strong',
          'ctrl.transpose': 'h',
          'mixer.vco1': 9,
          'mixer.vco2': 7,
        },
        'a deep stomp with a buzz on top.'
      ),
      step(
        'filter',
        'Boots, not slippers',
        'The VCF part closed, with some RESONANCE and a short push.',
        { 'vcf.cutoff': 4.6, 'vcf.res': 3, 'vcf.sens': 3 },
        'a bite at the front.'
      ),
      step(
        'env',
        'Hold your ground',
        'A quick fall to a strong sustain.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 4,
          'adsr.sustain': 7,
          'adsr.release': 1.8,
        },
        'a bass that will not sit down.'
      ),
    ],
    context: { 'vco1.range': 'The ground floor.' },
    tweaks: [
      tweak('vco2.range', 'Set RANGE (VCO-2) to 4′', 'A third storey: more shout, less body.'),
      tweak(
        'vcf.cutoff',
        'Ride CUTOFF FREQ. from 3.5 to 6.5',
        'The crowd coming in from the street.'
      ),
    ],
  },
  {
    id: 'sh5-side-door-reese',
    name: 'Side-Door Reese',
    ref: 'A dark, moving detuned bass with a clean sub beside it and a hollow above',
    artist: 'Drum and bass',
    tags: ['bass', 'detuned', 'split', '90s'],
    level: 2,
    blurb: 'The churn is upstairs. The sub came in by the side door.',
    how: 'A sawtooth pair that churns also makes the lowest octave come and go, and a dance floor needs that to stay. So the work is shared out. VCO-1’s pulse is swept by LFO-2, which churns like two oscillators, and it goes through both filters. VCO-2 is a plain triangle that takes the side door, straight to the VCA, and nothing moves it.',
    bpm: 170,
    riff: beatRiff('F2*3 G#2*1 F2*2 D#2*2 C#2*3 D#2*1 C2*4'),
    steps: [
      step(
        'osc',
        'Churn from one oscillator',
        'VCO-1’s pulse at 8′, swept by LFO-2’s triangle.',
        {
          'vco1.wave': 'pulse',
          'vco1.range': '8',
          'vco1.pw_src': 'tri',
          'vco1.pw': 9.5,
          'lfo2.rate': 2.8,
          'mixer.vco1': 9,
          'mixer.vco1_dest': 'vcf_bpf',
        },
        'a phasey, turning buzz.'
      ),
      step(
        'mixer',
        'The side door',
        'VCO-2’s triangle at 8′ straight to the VCA.',
        {
          'vco2.wave': 'tri',
          'vco2.range': '8',
          'mixer.vco2': 7.5,
          'mixer.vco2_dest': 'vca',
        },
        'a sub that holds still while the top turns.'
      ),
      step(
        'filter',
        'Two dark windows',
        'The VCF low, and the band-pass a good way above it, so there is a hollow between the two.',
        {
          'vcf.cutoff': 4,
          'vcf.res': 2,
          'vcf.sens': 0,
          'bpf.freq': 5.4,
          'bpf.res': 5,
          'bpf.level': 5,
          'vca.env': 'ar',
          'vca.hold': 0,
          'ar.attack': 1,
          'ar.release': 2,
        },
        'a dark growl with a clean floor.'
      ),
    ],
    context: { 'mixer.vco2_dest': 'The side door. Nothing that moves can reach the sub.' },
    tweaks: [
      tweak(
        'bpf.freq',
        'Ride FREQUENCY from 3.5 to 7.5',
        'The upper window slides, and the growl talks.'
      ),
      tweak('lfo2.rate', 'Raise RATE (LFO-2) to 5', 'The churn gets nervous.'),
    ],
  },
];
