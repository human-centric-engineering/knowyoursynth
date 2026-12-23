/**
 * The Behringer CRAVE's library sounds, as specs for `lesson-writer.ts` (t-419): its own, since the Mother-32's reach
 * it as its family's sibling sounds. These show what is the CRAVE's: the arpeggiator, played and latched, the SUSTAIN
 * level between the switch's all and nothing, and the reverse saw of its 3340 oscillator. The guide gives no knob
 * positions, so each lesson's are its own. After an edit, write the library again and run its check:
 *
 *   npx tsx scripts/app/sounds/write.ts crave
 *   npm run check:synths -- crave --compare
 *
 * See `.context/app/sound-specs.md`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { attack, cutoff, decay, lfo } from '@/scripts/app/sounds/mother-32/kit';

export const SOUNDS: SoundSpec[] = [
  {
    id: 'crave-arp-climber',
    name: 'Climbing Arp',
    ref: 'The CRAVE’s arpeggiator, which the Mother-32 has no answer to: hold a chord and it climbs it at TEMPO',
    artist: 'Synth arpeggio',
    tags: ['seq', 'arp', 'pluck'],
    level: 1,
    blurb: 'Hold a chord and it runs upwards by itself, crisp and even.',
    how: 'The CRAVE plays one note at a time, so a held chord is only its last key, until ARP is on. Then it steps through every held key at TEMPO. SUSTAIN OFF starts the envelope again on each step, which keeps the run crisp.',
    bpm: 116,
    riff: [
      [0, 45, 3.9],
      [0, 52, 3.9],
      [0, 57, 3.9],
      [0, 60, 3.9],
      [4, 41, 3.9],
      [4, 48, 3.9],
      [4, 57, 3.9],
      [4, 60, 3.9],
    ],
    steps: [
      {
        title: 'Turn the arpeggiator on',
        module: 'mode',
        why: 'One press of ARP, then hold a chord.',
        set: { 'arp.on': 'on' },
        listen: 'the held keys played one by one, upwards.',
      },
      {
        title: 'Pluck each step',
        module: 'env',
        why: 'SUSTAIN OFF and a short DECAY, so each step is its own note.',
        set: { 'eg.sustain': 'off', 'eg.decay': decay(0.25, 'crave') },
      },
      {
        title: 'Give it a snap',
        module: 'filter',
        why: 'CUTOFF down, and the envelope opening it on every step.',
        set: { 'vcf.cutoff': cutoff(380), 'vcf.resonance': 4.5, 'vcf.mod_amount': 4.5 },
        listen: 'a bright tick at the front of each step.',
      },
    ],
    context: { 'arp.on': 'In this sound: on while the chord is held. Let go and it stops.' },
    tweaks: [
      {
        id: 'vcf.cutoff',
        try: 'Turn CUTOFF slowly up as it runs',
        hear: 'The run opening out, the classic build.',
      },
      { id: 'eg.decay', try: 'Turn DECAY down to 4.5', hear: 'Clipped, ticking steps.' },
    ],
  },
  {
    id: 'crave-latched-sweep',
    name: 'Latched Sweep',
    ref: 'ARP pressed twice, so the pattern runs on with no hands on the keys, and both are free for the filter',
    artist: 'Synth arpeggio',
    tags: ['seq', 'arp', 'filter'],
    level: 2,
    blurb: 'An arpeggio that carries on by itself while the filter sweeps over it.',
    how: 'The second press of ARP latches the chord: it goes on after you let go, until a new chord takes over. That leaves the filter to the LFO, one slow sweep over many notes. The pulse, tuned an octave down, keeps it dark.',
    bpm: 124,
    riff: [
      [0, 57, 0.9],
      [0, 60, 0.9],
      [0, 64, 0.9],
      [0, 69, 0.9],
    ],
    steps: [
      {
        title: 'Latch a chord',
        module: 'mode',
        why: 'ARP pressed twice, then a chord played and let go.',
        set: { 'arp.on': 'latch' },
        listen: 'the notes going on after your hands have left.',
      },
      {
        title: 'Darker, shorter',
        module: 'osc',
        why: 'The pulse an octave down, and SUSTAIN OFF to separate the steps.',
        set: {
          'vco.wave': 'pulse',
          'vco.freq': -5,
          'eg.sustain': 'off',
          'eg.decay': decay(0.3, 'crave'),
        },
      },
      {
        title: 'Sweep over it',
        module: 'filter',
        why: 'The LFO, slower than a bar, on the cutoff.',
        set: {
          'vcf.cutoff': cutoff(700),
          'vcf.resonance': 6,
          'vcf.mod_source': 'lfo',
          'vcf.mod_amount': 4,
          'lfo.rate': lfo(0.2),
        },
        listen: 'the same few notes, brighter and darker in long waves.',
      },
    ],
    context: { 'arp.on': 'In this sound: latched. Turn it off to stop the notes.' },
    tweaks: [
      {
        id: 'vcf.resonance',
        try: 'Turn RESONANCE up to 7.5',
        hear: 'The sweep starts to whistle.',
      },
      {
        id: 'vcf.mode',
        try: 'Turn MODE to HI',
        hear: 'The body goes, and the pattern thins to a glitter.',
      },
    ],
  },
  {
    id: 'crave-half-sustain',
    name: 'Knock and Hold',
    ref: 'The SUSTAIN level knob, which the Mother-32 lacks: a loud front that settles to a quieter held note',
    artist: 'Synth bass',
    tags: ['bass', 'analog', 'filter'],
    level: 1,
    blurb: 'A bass that knocks, then stays: half pluck, half held note.',
    how: 'On the Mother-32 a held note is either at full or falling to nothing. The CRAVE’s SUSTAIN knob sets a level between. The envelope jumps to the top, falls by DECAY to that level and stays there, and as it drives the filter too, the note starts bright and holds dark.',
    bpm: 98,
    riff: [
      [0, 36, 1.4, 1],
      [1.5, 36, 0.4],
      [2, 43, 0.9],
      [3, 41, 0.4],
      [3.5, 39, 0.4],
    ],
    steps: [
      {
        title: 'Hold at a lower level',
        module: 'env',
        why: 'The switch stays ON; the SUSTAIN knob comes down, and DECAY is how fast it gets there.',
        set: { 'eg.sustain_level': 4, 'eg.decay': decay(0.18, 'crave') },
        listen: 'a knock, then a quieter note for as long as you hold it.',
      },
      {
        title: 'Take the filter with it',
        module: 'filter',
        why: 'CUTOFF low, with the same envelope opening it.',
        set: { 'vcf.cutoff': cutoff(140), 'vcf.resonance': 3.5, 'vcf.mod_amount': 5.5 },
        listen: 'a bright front and a dark, steady body.',
      },
    ],
    context: {
      'eg.sustain_level': 'In this sound: how loud, and how bright, the held part is.',
    },
    tweaks: [
      {
        id: 'eg.sustain_level',
        try: 'Turn the SUSTAIN knob to 8',
        hear: 'The knock almost gone: an organ-like bass.',
      },
      {
        id: 'eg.sustain',
        try: 'Turn the SUSTAIN switch to OFF',
        hear: 'No held part at all, only the pluck.',
      },
    ],
  },
  {
    id: 'crave-rubber-line',
    name: 'Rubber Line',
    ref: 'A gliding, accented line through a resonant filter; notes struck hard are accented, as the CRAVE does with MIDI',
    artist: 'Sequencer music',
    tags: ['bass', 'acid', 'seq'],
    level: 2,
    blurb: 'A squelching, sliding bass line that jumps out on its accents.',
    how: 'The reverse saw of the CRAVE’s 3340 oscillator sounds as any saw does here. The filter does the talking: low, resonant and thrown open by a short envelope. A note played hard is an accent, which lifts the filter and the loudness by a fixed amount, and GLIDE bends one note into the next.',
    bpm: 128,
    riff: [
      [0, 33, 0.2, 1],
      [0.25, 33, 0.2],
      [0.75, 45, 0.2],
      [1, 33, 0.2],
      [1.5, 36, 0.2, 1],
      [1.75, 33, 0.2],
      [2.25, 40, 0.2],
      [2.5, 33, 0.2, 1],
      [3, 31, 0.2],
      [3.25, 43, 0.2],
      [3.5, 33, 0.2],
      [3.75, 36, 0.2, 1],
    ],
    steps: [
      {
        title: 'Low and resonant',
        module: 'filter',
        why: 'CUTOFF well down and RESONANCE just short of the whistle.',
        set: { 'vcf.cutoff': cutoff(170), 'vcf.resonance': 7 },
        listen: 'a hollow, nasal thud.',
      },
      {
        title: 'Throw it open',
        module: 'env',
        why: 'SUSTAIN OFF and a short DECAY, with VCF MOD sending it to the cutoff.',
        set: { 'eg.sustain': 'off', 'eg.decay': decay(0.22, 'crave'), 'vcf.mod_amount': 4 },
        listen: 'a squelch on every note, and a louder one on the accents.',
      },
      {
        title: 'Slide',
        module: 'glide',
        why: 'A short GLIDE between the notes.',
        set: { 'glide.time': 3 },
      },
    ],
    context: {
      'vcf.resonance': 'In this sound: 7 squelches; from about 8 the filter whistles by itself.',
    },
    tweaks: [
      {
        id: 'vcf.cutoff',
        try: 'Turn CUTOFF up and down as it plays',
        hear: 'The line opening from a mutter to a scream.',
      },
      {
        id: 'vcf.mod_polarity',
        try: 'Turn MOD POLARITY to NEG and CUTOFF up to 6',
        hear: 'The squelch turned over: each note opens as it dies.',
      },
    ],
  },
  {
    id: 'crave-soft-reed',
    name: 'Soft Reed',
    ref: 'A narrow pulse with a slow front and a SUSTAIN level a little down, like a reed settling into its note',
    artist: 'Synth lead',
    tags: ['lead', 'analog', 'pwm'],
    level: 2,
    blurb: 'A nasal, woody lead that leans into each note and then relaxes.',
    how: 'A pulse well off its centre is thin and nasal, near an oboe. ATTACK gives the breath time to arrive, and SUSTAIN a little below full lets the note relax after it. A light vibrato on the pitch finishes it.',
    bpm: 80,
    riff: [
      [0, 62, 1.4],
      [1.5, 65, 0.45],
      [2, 69, 1.4],
      [3.5, 67, 0.45],
      [4, 65, 0.9],
      [5, 64, 0.9],
      [6, 62, 1.9],
    ],
    steps: [
      {
        title: 'A narrow pulse',
        module: 'osc',
        why: 'SHAPE on the pulse and PULSE WIDTH well left.',
        set: { 'vco.wave': 'pulse', 'vco.pw': 1.6 },
        listen: 'a thin, nasal buzz.',
      },
      {
        title: 'Shape the breath',
        module: 'env',
        why: 'A soft start, then a small fall to the held level.',
        set: {
          'eg.attack': attack(0.08, 'crave'),
          'eg.decay': decay(0.3, 'crave'),
          'eg.sustain_level': 6.5,
        },
      },
      {
        title: 'Round the tone',
        module: 'filter',
        why: 'CUTOFF down, with the envelope opening it as the note arrives.',
        set: { 'vcf.cutoff': cutoff(900), 'vcf.resonance': 2.5, 'vcf.mod_amount': 1.8 },
      },
      {
        title: 'A light vibrato',
        module: 'osc',
        why: 'The LFO on the pitch, only just.',
        set: { 'vcomod.amount': 0.7, 'lfo.rate': lfo(5) },
        listen: 'the note leaning in, settling and trembling a little.',
      },
    ],
    context: { 'vco.pw': 'In this sound: the reed. Nearer the centre it is a clarinet.' },
    tweaks: [
      { id: 'vco.pw', try: 'Turn PULSE WIDTH to 5', hear: 'Rounder and hollower: a clarinet.' },
      {
        id: 'eg.attack',
        try: 'Turn ATTACK down to 2',
        hear: 'The breath goes, and it is an organ stop.',
      },
    ],
  },
];
