/**
 * The Behringer MS-1's library sounds, as specs for `lesson-writer.ts` (t-275): its own, since the SH-101's reach it as
 * its family's sibling sounds. Each shows something the SH-101 does not have: the triangle, the filter FM, the accent,
 * the velocity output, the fast LFO, EXT AUDIO, and the arpeggiator's latch and wider orders. The guide gives no slider
 * positions, so each lesson's are its own. After an edit, write the library again and run its check:
 *
 *   npx tsx scripts/app/sounds/write.ts ms-1
 *   npm run check:synths -- ms-1 --compare
 *
 * See `.context/app/sound-specs.md`.
 */
import { tempoMap } from '@/lib/app/synths/defs/sh-101-kit';
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { BASSES } from '@/scripts/app/sounds/ms-1/basses';
import { EFFECT_SOUNDS } from '@/scripts/app/sounds/ms-1/effect-sounds';
import { LEADS } from '@/scripts/app/sounds/ms-1/leads';
import { PERCUSSION, PLUCKS } from '@/scripts/app/sounds/ms-1/plucks';
import { SEQUENCES } from '@/scripts/app/sounds/ms-1/sequences';
import { beatRiff } from '@/scripts/app/sounds/riff-songs';
import { attack, cutoff, decay, glide, lfo, lfoHigh } from '@/scripts/app/sounds/sh-101/kit';

export { EFFECTS } from '@/scripts/app/sounds/ms-1/effects';

/** TEMPO at `bpm`, to a tenth. */
const tempo = (bpm: number): number => Math.round(tempoMap.fromBpm(bpm) * 10) / 10;

/** The first eight (t-275). The rest are in files by kind. */
const FIRST: SoundSpec[] = [
  {
    id: 'ms1-triangle-sub',
    name: 'Triangle Sub Bass',
    ref: 'The MS-1’s triangle, which the SH-101 has no slider for: a deep, clean bass with next to nothing on top',
    artist: 'Drum and bass',
    tags: ['bass', 'sub', 'clean'],
    level: 1,
    blurb: 'A smooth, deep bass with almost nothing on top.',
    how: 'A triangle is nearly a pure tone: its harmonics are few and faint. On an SH-101 you would get here by closing the filter on a sawtooth. On the MS-1 you push up one slider and it is nearly there. The filter, at about 420 Hz, has only the corners of the sub to round off.',
    bpm: 86,
    riff: [
      [0, 41, 1.4],
      [1.5, 41, 0.4],
      [2, 44, 0.9],
      [3, 39, 0.9],
      [4, 41, 1.4],
      [5.5, 48, 0.4],
      [6, 46, 1.8],
    ],
    steps: [
      {
        title: 'Change waves',
        module: 'mixer',
        why: 'The sawtooth down and the triangle up.',
        set: { 'mix.saw': 0, 'mix.tri': 9 },
        listen: 'the buzz going, and the note staying.',
      },
      {
        title: 'Give it a body',
        module: 'mixer',
        why: 'A touch of the sub-oscillator an octave below.',
        set: { 'mix.sub': 2.5 },
      },
      {
        title: 'Round the top and slide',
        module: 'glide',
        why: 'FREQ down enough to soften the sub’s square edges, and a short glide.',
        set: { 'vcf.freq': cutoff(420), 'porta.mode': 'on', 'porta.time': glide(0.06) },
      },
    ],
    context: { 'mix.tri': 'In this sound: nearly all of it.' },
    tweaks: [
      { id: 'mix.sub', try: 'Raise SUB OSC to 6', hear: 'A heavier, hollower floor.' },
      { id: 'vcf.res', try: 'Raise RES to 5', hear: 'A little hum around the upper notes.' },
    ],
  },
  {
    id: 'ms1-fm-growl',
    name: 'Filter FM Growl',
    ref: 'The MS-1’s FM SOURCE and FM AMOUNT: a sub wave shaking the filter at its own pitch',
    artist: 'Industrial techno',
    tags: ['bass', 'fm', 'distorted'],
    level: 2,
    blurb: 'A torn, growling bass that is still in tune.',
    how: 'An LFO moves a filter a few times a second. FM moves it hundreds of times, at the pitch of a sound, and the ear hears a new, rougher tone in place of a wobble. The source here is the sub-oscillator’s square, so the roughness stays locked to the note.',
    bpm: 128,
    riff: [
      [0, 41, 0.4],
      [0.75, 41, 0.2],
      [1.5, 41, 0.4],
      [2, 44, 0.4],
      [2.75, 41, 0.2],
      [3.25, 39, 0.6],
    ],
    steps: [
      {
        title: 'Set a plain bass',
        module: 'filter',
        why: 'The sawtooth through a filter part-closed, with the envelope opening it a little.',
        set: { 'vcf.freq': cutoff(300), 'vcf.res': 4, 'vcf.env': 3 },
      },
      {
        title: 'Shake the filter with a sound',
        module: 'mod',
        why: 'FM SOURCE on the square an octave down. It need not be up in the mixer.',
        set: { 'vcf.fm_source': 'sub1', 'vcf.fm_amount': 6.5 },
        listen: 'the tone splitting and growling, with the pitch unchanged.',
      },
      {
        title: 'Keep it short',
        module: 'env',
        why: 'A quick decay to a middling sustain.',
        set: { 'env.decay': decay(0.2), 'env.sustain': 5, 'env.release': decay(0.06) },
      },
    ],
    context: { 'vcf.fm_amount': 'In this sound: how torn it is.' },
    tweaks: [
      {
        id: 'vcf.fm_source',
        try: 'Turn FM SOURCE to Noise',
        hear: 'The growl loses its pitch and turns to grit.',
      },
      {
        id: 'vcf.freq',
        try: 'Move FREQ between 3 and 7',
        hear: 'The growl changing shape, like a mouth.',
      },
    ],
  },
  {
    id: 'ms1-accent-acid',
    name: 'Accented Acid Line',
    ref: 'The MS-1’s accent, which opens the filter on notes struck hard, on a sliding resonant line',
    artist: 'Acid house',
    tags: ['bass', 'acid', '80s'],
    level: 2,
    blurb: 'A squelching line where some notes jump out.',
    how: 'The SH-101 plays every note the same. The MS-1 listens to how hard you strike, and past a certain point it opens the filter further and lets it fall back. On a resonant line that gives you the jumping notes of an acid pattern without a second machine.',
    bpm: 126,
    riff: [
      [0, 45, 0.2, 1],
      [0.25, 45, 0.2],
      [0.5, 57, 0.2],
      [0.75, 45, 0.2, 1],
      [1.25, 48, 0.2],
      [1.5, 45, 0.2],
      [1.75, 55, 0.2, 1],
      [2, 45, 0.2],
      [2.5, 45, 0.2, 1],
      [2.75, 52, 0.2],
      [3, 57, 0.2],
      [3.25, 45, 0.2],
      [3.5, 43, 0.2, 1],
      [3.75, 45, 0.2],
    ],
    steps: [
      {
        title: 'Squeeze the filter',
        module: 'filter',
        why: 'FREQ low and RES high, with only a little from the envelope, so there is room for the accent.',
        set: { 'vcf.freq': cutoff(260), 'vcf.res': 7.5, 'vcf.env': 3.5 },
      },
      {
        title: 'Shorten the notes',
        module: 'env',
        why: 'No sustain and a quick decay.',
        set: { 'env.decay': decay(0.22), 'env.sustain': 0, 'env.release': decay(0.08) },
        listen: 'the hard notes in the riff opening up, and the others staying dark.',
      },
      {
        title: 'Slide a little',
        module: 'glide',
        why: 'GLIDE on, very short.',
        set: { 'porta.mode': 'on', 'porta.time': glide(0.03) },
      },
    ],
    context: {
      'kbd.accent': 'In this sound: off, so only the hard notes are accented. Lit, every one is.',
    },
    tweaks: [
      {
        id: 'kbd.accent',
        try: 'Press ACCENT',
        hear: 'Every note jumping, and the line losing its shape.',
      },
      { id: 'vcf.freq', try: 'Raise FREQ slowly to 6', hear: 'The squelch climbing to a scream.' },
    ],
  },
  {
    id: 'ms1-velocity-pluck',
    name: 'Pluck by Touch',
    ref: 'The MS-1’s VELOCITY output patched into VCF CV IN, so the filter opens as hard as you play',
    artist: 'House',
    tags: ['pluck', 'keys', 'velocity'],
    level: 3,
    blurb: 'A pluck that is soft under a light finger and bright under a firm one.',
    how: 'Inside the MS-1 velocity can only set off the accent, which is all or nothing. The VELOCITY socket gives it to you as a voltage, from 0 to 5 V. Patched to VCF CV IN, each volt opens the filter a little more, so your touch becomes the tone.',
    bpm: 120,
    riff: [
      [0, 57, 0.3, 0.8],
      [0.75, 60, 0.3, 0.4],
      [1.5, 64, 0.3, 0.6],
      [2, 67, 0.3, 0.85],
      [2.75, 64, 0.3, 0.35],
      [3.5, 60, 0.3, 0.55],
    ],
    steps: [
      {
        title: 'Patch the touch to the filter',
        module: 'patch',
        why: 'VELOCITY into VCF CV, both on the back.',
        cables: [['j.velocity_out', 'j.vcf_cv']],
      },
      {
        title: 'Leave the filter room',
        module: 'filter',
        why: 'FREQ well down, because the voltage only pushes it up.',
        set: { 'vcf.freq': cutoff(260), 'vcf.res': 3, 'vcf.env': 3.5, 'vcf.kybd': 5 },
        listen: 'soft notes dull, hard ones bright.',
      },
      {
        title: 'Pluck it',
        module: 'env',
        why: 'A medium decay and no sustain.',
        set: { 'env.decay': decay(0.45), 'env.sustain': 0, 'env.release': decay(0.3) },
      },
      {
        title: 'Thicken the wave',
        module: 'osc',
        why: 'The pulse beside the sawtooth, swept by the LFO.',
        set: {
          'mix.saw': 8,
          'mix.pulse': 8,
          'vco.pwm_mode': 'lfo',
          'vco.pw': 5,
          'lfo.rate': lfo(0.6),
        },
      },
    ],
    context: { 'vcf.freq': 'In this sound: the tone of the very softest note.' },
    tweaks: [
      { id: 'vcf.res', try: 'Raise RES to 6.5', hear: 'Hard notes begin to squeak.' },
      { id: 'env.decay', try: 'Raise D to 8', hear: 'Longer notes, more like a piano.' },
    ],
  },
  {
    id: 'ms1-audio-rate-clang',
    name: 'Fast LFO Clang',
    ref: 'The MS-1’s LFO RATE switch on H, which takes the modulator up to 120 Hz, a note of its own',
    artist: 'Industrial music',
    tags: ['fx', 'metallic', 'percussion'],
    level: 2,
    blurb: 'A cracked bell, different on every key.',
    how: 'The SH-101’s LFO stops at 30 Hz, a fast flutter. On H the MS-1’s goes on to 120 Hz, low bass. On the pitch it is no longer a vibrato: the two notes mix into others that fit neither, which is what makes a bell clang. The LFO keeps one speed, so each key clangs its own way.',
    bpm: 90,
    riff: [
      [0, 60, 0.4],
      [1, 67, 0.4],
      [1.5, 63, 0.4],
      [2.5, 72, 0.4],
      [3, 58, 0.9],
    ],
    steps: [
      {
        title: 'Speed the modulator up',
        module: 'lfo',
        why: 'LFO RATE on H, and the slider near its top.',
        set: { 'lfo.range': 'high', 'lfo.rate': lfoHigh(95) },
      },
      {
        title: 'Send it to the pitch',
        module: 'mod',
        why: 'The triangle wave with VCO MOD well up.',
        set: { 'mix.saw': 0, 'mix.tri': 9, 'vco.mod': 6.5 },
        listen: 'the note breaking into a cluster.',
      },
      {
        title: 'Strike it',
        module: 'env',
        why: 'An instant start, no sustain, and a long ring.',
        set: { 'env.decay': decay(1), 'env.sustain': 0, 'env.release': decay(1) },
      },
    ],
    context: { 'lfo.rate': 'In this sound: a second pitch, which sets the kind of metal.' },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Lower LFO/CLK RATE to 7',
        hear: 'The clang loosening into a gurgle.',
      },
      { id: 'mod.waveform', try: 'Turn WAVEFORM to Square', hear: 'Two clear notes fighting.' },
    ],
  },
  {
    id: 'ms1-latched-octaves',
    name: 'Latched Octave Run',
    ref: 'The MS-1’s arpeggiator pressed twice, climbing two octaves while your hands are on the sliders',
    artist: 'Trance',
    tags: ['seq', 'arp', '90s'],
    level: 2,
    blurb: 'A chord that goes on climbing by itself while the filter sweeps over it.',
    how: 'The SH-101’s arpeggiator plays the keys you hold and no others. The MS-1’s order 7 starts an octave below them and climbs over two octaves, so three keys make a six-note run. A second press of ARP latches it, and a slow modulator then has time to sweep across many notes, because the arpeggio runs at TEMPO and not at the LFO’s speed.',
    bpm: 132,
    // Held for two bars each: a chord let go sooner starts the climb again before it is over
    riff: beatRiff('A3+C4+E4*8 F3+A3+C4*8'),
    steps: [
      {
        title: 'Latch a chord',
        module: 'mode',
        why: 'ARP pressed twice, and STEP ► pressed until lamp 7 lights.',
        set: {
          'arp.on': 'latched',
          'arp.order': 'up_3_minus_1oct',
          'seq.tempo': tempo(132),
        },
        listen: 'three keys turning into a climb of six notes.',
      },
      {
        title: 'Pluck every step',
        module: 'env',
        why: 'A short decay and no sustain.',
        set: { 'env.decay': decay(0.2), 'env.sustain': 0, 'env.release': decay(0.12) },
      },
      {
        title: 'Sweep over the top',
        module: 'filter',
        why: 'VCF MOD with a triangle that takes eight seconds.',
        set: {
          'vcf.freq': cutoff(900),
          'vcf.res': 5,
          'vcf.env': 2,
          'vcf.mod': 4,
          'lfo.rate': lfo(0.12),
        },
      },
    ],
    context: { 'arp.on': 'In this sound: latched. Press it again to stop the notes.' },
    tweaks: [
      {
        id: 'arp.order',
        try: 'Press STEP ► until lamp 4 lights',
        hear: 'The same keys in a random order.',
      },
      {
        id: 'mix.sub',
        try: 'Raise SUB OSC to 6',
        hear: 'The climb gets a shadow an octave below.',
      },
    ],
  },
  {
    id: 'ms1-feedback-drive',
    name: 'Fed-Back Bass',
    ref: 'PHONES patched back into EXT AUDIO, a way to fatten a synth that has only one oscillator',
    artist: 'EBM',
    tags: ['bass', 'patched', '80s'],
    level: 3,
    blurb: 'A bass standing on its own shoulders.',
    how: 'The MS-1 lets an outside sound into its mixer, and the SH-101 does not. Give it its own output and the sound goes round again for as long as a key is down. Each trip is through the low filter, so what is added is mostly bottom: the bass gets louder and rounder, and the edge that RES gave it sinks back. EXT AUDIO sets how much comes round.',
    bpm: 122,
    riff: [
      [0, 40, 0.2],
      [0.5, 40, 0.2],
      [0.75, 40, 0.2],
      [1.25, 52, 0.2],
      [1.5, 40, 0.2],
      [2, 40, 0.2],
      [2.5, 43, 0.2],
      [2.75, 40, 0.2],
      [3.25, 50, 0.2],
      [3.5, 47, 0.2],
    ],
    steps: [
      {
        title: 'Set the bass',
        module: 'filter',
        why: 'Sawtooth and sub through a low filter.',
        set: { 'mix.saw': 7, 'mix.sub': 5, 'vcf.freq': cutoff(280), 'vcf.res': 3.5, 'vcf.env': 4 },
      },
      {
        title: 'Send it round again',
        module: 'patch',
        why: 'PHONES into EXT AUDIO, with its slider partly up.',
        cables: [['j.phones', 'j.ext_audio']],
        set: { 'mix.ext': 4 },
        listen: 'the bass getting thicker and heavier.',
      },
      {
        title: 'Cut it off',
        module: 'env',
        why: 'Short notes, so the extra weight does not run them together.',
        set: { 'env.decay': decay(0.25), 'env.sustain': 3, 'env.release': decay(0.05) },
      },
    ],
    context: { 'mix.ext': 'In this sound: the weight.' },
    tweaks: [
      { id: 'mix.ext', try: 'Raise EXT AUDIO to 9', hear: 'More weight still, and less edge.' },
      { id: 'vcf.res', try: 'Raise RES to 6', hear: 'The edge comes back, on top of the weight.' },
    ],
  },
  {
    id: 'ms1-soft-flute',
    name: 'Breathy Flute',
    ref: 'The triangle with a breath of noise, a concert flute played softly in its middle register',
    artist: 'Classical woodwind',
    tags: ['wind', 'lead', 'soft'],
    level: 1,
    blurb: 'A gentle flute with air in it and a little vibrato.',
    how: 'A flute played softly is close to a pure tone with air around it, so the triangle and a little noise are most of the way there. The envelope starts it as a breath would, and a shallow triangle on the pitch is the player’s vibrato.',
    bpm: 80,
    riff: [
      [0, 74, 0.9],
      [1, 77, 0.45],
      [1.5, 79, 0.45],
      [2, 81, 1.8],
      [4, 79, 0.9],
      [5, 77, 0.45],
      [5.5, 74, 0.45],
      [6, 72, 1.9],
    ],
    steps: [
      {
        title: 'Air and tone',
        module: 'mixer',
        why: 'The triangle, with a little noise and no sawtooth.',
        set: { 'mix.saw': 0, 'mix.tri': 9, 'mix.noise': 1.5 },
      },
      {
        title: 'Keep the air soft',
        module: 'filter',
        why: 'FREQ takes the hiss off the noise, and KYBD keeps the balance the same up the keyboard.',
        set: { 'vcf.freq': cutoff(1600), 'vcf.kybd': 6 },
      },
      {
        title: 'Breathe',
        module: 'env',
        why: 'A soft start and a soft end.',
        set: { 'env.attack': attack(0.07, 'ms-1'), 'env.release': decay(0.18) },
      },
      {
        title: 'A little vibrato',
        module: 'lfo',
        why: 'About five a second and barely any depth.',
        set: { 'lfo.rate': lfo(5), 'vco.mod': 1.2 },
        listen: 'the long notes shimmering slightly.',
      },
    ],
    context: { 'mix.noise': 'In this sound: the player’s breath.' },
    tweaks: [
      {
        id: 'mix.noise',
        try: 'Raise NOISE to 4',
        hear: 'A breathier player, close to the microphone.',
      },
      { id: 'mix.pulse', try: 'Raise PULSE to 5', hear: 'A hint of clarinet.' },
    ],
  },
];

export const SOUNDS: SoundSpec[] = [
  ...FIRST,
  ...BASSES,
  ...LEADS,
  ...SEQUENCES,
  ...EFFECT_SOUNDS,
  ...PLUCKS,
  ...PERCUSSION,
];
