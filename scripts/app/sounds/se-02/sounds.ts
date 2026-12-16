/**
 * The Roland SE-02's library sounds, as specs for `lesson-writer.ts` (t-430). The spec's four example patches (OSC 2
 * to the filter, OSC 3 pulse-width modulation, sync, noise) come first, with this lesson's settings where the guide
 * gives none; the rest are written to show what the SE-02 adds to its Model D reference: FEEDBACK, the three XMOD
 * routes, ENV1 on OSC 2, INVERT, the LFO firing the amp envelope, the one-shot LFO and the delay. After an edit, write
 * the library again and run its check:
 *
 *   npx tsx scripts/app/sounds/write.ts se-02
 *   npm run check:synths -- se-02 --compare
 *
 * See `.context/app/sound-specs.md`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';

export const SOUNDS: SoundSpec[] = [
  {
    id: 'se02-o2-filter',
    name: 'OSC 2 Sweeps the Filter',
    ref: 'OSC 2 at LO as a slow modulator on the cutoff through O2-FILTER, the guide’s first cross-modulation patch',
    artist: 'Synth lead',
    tags: ['lead', 'filter', 'modulation'],
    level: 1,
    blurb: 'A dark, resonant sawtooth whose filter opens and closes on its own.',
    how: 'OSC 2 is taken out of the mixer and set to LO, where it runs far too slowly to hear and leaves the keyboard. O2-FILTER sends it to the cutoff, so its triangle sweeps the filter up and down like a slow LFO, while OSC 1 plays. The guide says a sine; OSC 2 has none, so this uses the triangle.',
    bpm: 84,
    riff: [
      [0, 48, 1.8],
      [2, 51, 1.8],
      [4, 55, 1.8],
      [6, 53, 1.8],
    ],
    steps: [
      {
        title: 'A dark, resonant sawtooth',
        module: 'filter',
        why: 'CUTOFF part way down and EMPHASIS up, so the filter has a peak to sweep.',
        set: { 'filter.cutoff': -0.5, 'filter.emphasis': 5 },
        listen: 'a darker, slightly nasal saw.',
      },
      {
        title: 'OSC 2 as a slow modulator',
        module: 'osc',
        why: 'OSC 2 on the triangle at LO, where FINE tunes it over octaves: down, to about once a second. Its mixer level stays at 0: it is not heard, only used.',
        set: { 'osc2.wave': 'tri', 'osc2.range': 'lo', 'osc2.fine': -4, 'mix.osc2': 0 },
      },
      {
        title: 'Let OSC 2 move the cutoff',
        module: 'mod',
        why: 'O2-FILTER brings OSC 2 into the cutoff.',
        set: { 'xmod.o2Filter': 6 },
        notes: { 'xmod.o2Filter': 'a slow, deep sweep' },
        listen: 'the filter opening and closing on its own, about once a second.',
      },
    ],
    context: {
      'xmod.o2Filter':
        'In this sound: OSC 2 at LO stands in for an LFO, leaving the real LFO free for something else.',
    },
    tweaks: [
      {
        id: 'osc2.fine',
        try: 'Turn OSC 2’s FINE up',
        hear: 'At LO it is a wide tune: the sweep speeds up.',
      },
      {
        id: 'osc2.range',
        try: 'Set OSC 2’s RANGE to 8′',
        hear: 'Audio-rate filter FM: the sweep turns into a growl that changes with each note.',
      },
    ],
  },
  {
    id: 'se02-pwm-pad',
    name: 'Pulse-Width Pad',
    ref: 'Two squares, one slightly detuned, their pulse widths swept by OSC 3 at LO through O3-PW1,2, the guide’s PWM patch',
    artist: 'Synth-pop',
    tags: ['pad', 'pwm', 'analog'],
    level: 2,
    blurb: 'A soft, shimmering chorus-like pad from two pulse waves.',
    how: 'OSC 1 and OSC 2 play squares, OSC 2 a hair sharp so they beat. OSC 3 is set to LO on its rising saw, off the keyboard and out of the mixer, and O3-PW1,2 lets it sweep the width of both pulses: the tone thins and fattens over and over, which sounds like a chorus. A slow attack and long release make it a pad.',
    bpm: 72,
    riff: [
      [0, 57, 3.8],
      [4, 53, 3.8],
      [8, 55, 3.8],
      [12, 52, 3.8],
    ],
    steps: [
      {
        title: 'Two squares, slightly apart',
        module: 'osc',
        why: 'OSC 1 and OSC 2 on the square, OSC 2 a little sharp and mixed in below OSC 1.',
        set: {
          'osc1.wave': 'sq',
          'osc2.wave': 'sq',
          'osc2.fine': 0.15,
          'mix.osc2': 8,
        },
        notes: { 'osc2.fine': 'just enough to beat slowly' },
        listen: 'a hollow tone with a slow wobble in it.',
      },
      {
        title: 'OSC 3 as a slow modulator',
        module: 'osc',
        why: 'OSC 3 on its sawtooth at LO, tuned down with FINE and off the keyboard, so it runs at one slow rate. It stays out of the mixer.',
        set: {
          'osc3.wave': 'saw',
          'osc3.range': 'lo',
          'osc3.fine': -5,
          'osc3.kybd': false,
          'mix.osc3': 0,
        },
      },
      {
        title: 'Sweep the pulse widths',
        module: 'mod',
        why: 'O3-PW1,2 lets OSC 3 move the width of both squares.',
        set: { 'xmod.o3Pw': 5 },
        listen: 'the tone thinning and fattening, a shimmer like a chorus.',
      },
      {
        title: 'Soften it into a pad',
        module: 'env',
        why: 'CUTOFF part way down, and a slow ATTACK and long DECAY on the loudness, which REL on 2 makes the release too.',
        set: {
          'filter.cutoff': 1.5,
          'env2.attack': 5,
          'env2.decay': 6.5,
          'env2.sustain': 9,
          'env.rel': '2',
        },
        listen: 'each chord fading in and hanging on after you let go.',
      },
    ],
    context: {
      'xmod.o3Pw':
        'In this sound: O3-PW1,2 does nothing on a sawtooth. Both oscillators must be on a square or pulse for it to be heard.',
    },
    tweaks: [
      {
        id: 'osc3.fine',
        try: 'Turn OSC 3’s FINE up',
        hear: 'A faster shimmer, then a warble.',
      },
      {
        id: 'osc1.wave',
        try: 'Set OSC 1 to the sawtooth',
        hear: 'Only OSC 2 shimmers now: the sweep has nothing to move on a saw.',
      },
    ],
  },
  {
    id: 'se02-sync-lead',
    name: 'Sync Lead',
    ref: 'OSC 2 hard-synced to OSC 1 and swept by ENV1, the tearing sync lead',
    artist: 'Synth lead',
    tags: ['lead', 'sync', 'analog'],
    level: 2,
    blurb: 'A biting lead whose tone tears open at the start of each note.',
    how: 'With SYNC on, OSC 2 restarts every time OSC 1 does, so tuning it up changes its tone, not its pitch: the guide’s patch has you hear it both ways. ENV1 then pushes OSC 2’s pitch up at the start of each note and lets it fall back, so the harmonics sweep down through the note.',
    bpm: 104,
    riff: [
      [0, 60, 0.45],
      [0.5, 63, 0.45],
      [1, 67, 0.9],
      [2, 70, 0.45],
      [2.5, 67, 0.45],
      [3, 65, 0.9],
    ],
    steps: [
      {
        title: 'Hear OSC 2 alone, out of tune',
        module: 'osc',
        why: 'OSC 1 out of the mixer and OSC 2 in, on the sawtooth, tuned well up from OSC 1 with FINE.',
        set: { 'mix.osc1': 0, 'mix.osc2': 10, 'osc2.wave': 'saw', 'osc2.fine': 5 },
        listen: 'a saw a few semitones above the key you play.',
      },
      {
        title: 'Lock it to OSC 1',
        module: 'osc',
        why: 'SYNC on. OSC 2 now plays OSC 1’s pitch, and FINE changes its tone instead.',
        set: { 'osc.sync': true },
        listen: 'back in tune, with a harder, vocal edge.',
      },
      {
        title: 'Sweep it with ENV1',
        module: 'env',
        why: 'ENV1 to the right sends the filter envelope to OSC 2’s pitch. ENV 1 falls quickly with no sustain, so each note tears and settles.',
        set: {
          'osc.env1': 3.5,
          'env1.attack': 0,
          'env1.decay': 4.5,
          'env1.sustain': 0,
        },
        listen: 'a tearing sweep at the start of every note.',
      },
      {
        title: 'Take the edge off',
        module: 'filter',
        why: 'CUTOFF down a little, so the top of the sweep does not hurt.',
        set: { 'filter.cutoff': 2.5, 'filter.emphasis': 1.5 },
      },
    ],
    context: {
      'osc.sync':
        'In this sound: with SYNC on, OSC 2’s pitch control is a tone control. That is why ENV1 sweeps the harmonics, not the note.',
    },
    tweaks: [
      {
        id: 'osc.env1',
        try: 'Turn ENV1 left of centre',
        hear: 'The sweep rises into each note instead of falling.',
      },
      {
        id: 'osc.sync',
        try: 'Switch SYNC off',
        hear: 'ENV1 becomes a pitch dive: a laser zap on every note.',
      },
    ],
  },
  {
    id: 'se02-surf',
    name: 'Surf',
    ref: 'White noise alone through a resonant filter swept by a slow LFO, with slow swells: the guide’s ocean and wind patch',
    artist: 'Sound design',
    tags: ['fx', 'noise', 'ambient'],
    level: 1,
    blurb: 'Waves breaking on a beach, from noise and a slow filter sweep.',
    how: 'The oscillators are taken out and NOISE is turned up, so only hiss goes into the filter. A slow sine LFO sweeps the resonant cutoff up and down like waves rolling in. A slow attack and long release on the loudness let each held note swell and fade.',
    bpm: 60,
    riff: [
      [0, 60, 7.5],
      [8, 60, 7.5],
    ],
    steps: [
      {
        title: 'Noise only',
        module: 'mixer',
        why: 'OSC 1 out of the mixer and NOISE fully up.',
        set: { 'mix.osc1': 0, 'mix.noise': 10 },
        listen: 'a steady hiss.',
      },
      {
        title: 'A resonant filter, swept slowly',
        module: 'lfo',
        why: 'CUTOFF low with EMPHASIS up, and the LFO’s sine, slow, sent to the filter.',
        set: {
          'filter.cutoff': -1.5,
          'filter.emphasis': 6,
          'lfo.wave': 'sine',
          'lfo.rate': 2,
          'lfo.filter': 7,
        },
        listen: 'the hiss rising and falling like surf.',
      },
      {
        title: 'Swell in, fade out',
        module: 'env',
        why: 'A slow ATTACK and a long DECAY on ENV 2, the release too with REL on 2.',
        set: {
          'env2.attack': 7,
          'env2.decay': 8,
          'env2.sustain': 10,
          'env.rel': '2',
        },
        listen: 'each note washing in and slowly ebbing away.',
      },
    ],
    context: {},
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Turn the LFO’s RATE up',
        hear: 'Choppier water, then a wind gusting.',
      },
      {
        id: 'filter.emphasis',
        try: 'Turn EMPHASIS up near the top',
        hear: 'A whistling wind on the crest of each wave.',
      },
    ],
  },
  {
    id: 'se02-three-osc-bass',
    name: 'Three-Oscillator Bass',
    ref: 'Three sawtooths and a square stacked in octaves, through a ladder filter that snaps shut after each note',
    artist: 'Synth-funk',
    tags: ['bass', 'analog', 'fat'],
    level: 1,
    blurb: 'A thick, rounded bass with a bright snap on every note.',
    how: 'OSC 1 and OSC 2 play sawtooths an octave down, OSC 2 a touch sharp so they beat, and OSC 3 adds a square another octave below. The filter is low with a little EMPHASIS, and the filter envelope opens it at each note and falls back to a low SUSTAIN, so the note snaps and then rounds off.',
    bpm: 108,
    riff: [
      [0, 36, 0.4],
      [0.5, 36, 0.4],
      [1, 48, 0.4],
      [1.5, 36, 0.4],
      [2, 39, 0.4],
      [2.5, 41, 0.4],
      [3, 43, 0.4],
      [3.5, 46, 0.4],
    ],
    steps: [
      {
        title: 'Stack the three oscillators',
        module: 'osc',
        why: 'OSC 1 and OSC 2 on sawtooths at 16′, OSC 2 slightly sharp; OSC 3 on the square at 32′. All three in the mixer.',
        set: {
          'osc1.range': '16',
          'osc2.range': '16',
          'osc2.fine': 0.15,
          'osc3.range': '32',
          'osc3.wave': 'sq',
          'mix.osc2': 8,
          'mix.osc3': 6,
        },
        listen: 'a huge, buzzing low note.',
      },
      {
        title: 'A filter that snaps shut',
        module: 'filter',
        why: 'CUTOFF low with a little EMPHASIS, and CONTOUR opening it on each note. ENV 1 falls fast to a low SUSTAIN.',
        set: {
          'filter.cutoff': -1.5,
          'filter.emphasis': 3,
          'filter.contour': 6,
          'env1.decay': 4,
          'env1.sustain': 2,
        },
        listen: 'a bright snap at the start of each note, settling into a round tone.',
      },
      {
        title: 'Shape the loudness',
        module: 'env',
        why: 'ENV 2 falls a little after each note starts and holds high.',
        set: { 'env2.decay': 5, 'env2.sustain': 8 },
      },
    ],
    context: {
      'mix.osc3':
        'In this sound: three oscillators at once push the ladder into soft overdrive, part of the thick sound.',
    },
    tweaks: [
      {
        id: 'filter.contour',
        try: 'Turn CONTOUR down',
        hear: 'Less snap: a rounder, duller bass.',
      },
      {
        id: 'osc2.fine',
        try: 'Turn OSC 2’s FINE to 0',
        hear: 'The beating stops: tighter, more solid.',
      },
    ],
  },
  {
    id: 'se02-feedback-growl',
    name: 'Feedback Growl',
    ref: 'A sawtooth bass driven by FEEDBACK, the voice’s own output fed back into the filter',
    artist: 'Synth bass',
    tags: ['bass', 'drive', 'feedback'],
    level: 2,
    blurb: 'A dirty, snarling bass that gets angrier the harder the feedback is pushed.',
    how: 'FEEDBACK sends the amplifier’s output back into the filter beside the oscillators. A little thickens the sound; more overdrives the ladder and, with EMPHASIS, makes it growl. On a Model D players patch the headphone socket back into the external input for this; the SE-02 has it on a knob. The delay is never fed back, so it stays clean.',
    bpm: 118,
    riff: [
      [0, 33, 0.7],
      [1, 33, 0.3],
      [1.5, 36, 0.4],
      [2, 33, 0.7],
      [3, 31, 0.4],
      [3.5, 33, 0.4],
    ],
    steps: [
      {
        title: 'A low sawtooth',
        module: 'osc',
        why: 'OSC 1 and OSC 2 at 16′, OSC 2 a fifth up with FINE for a heavier root.',
        set: { 'osc1.range': '16', 'osc2.range': '16', 'osc2.fine': 7, 'mix.osc2': 6 },
        listen: 'a bright, buzzing low fifth.',
      },
      {
        title: 'Feed it back',
        module: 'mixer',
        why: 'FEEDBACK up sends the voice back into the filter.',
        set: { 'mix.feedback': 6 },
        notes: { 'mix.feedback': 'enough to overdrive the ladder' },
        listen: 'the tone thickening and starting to snarl.',
      },
      {
        title: 'A resonant filter for the growl',
        module: 'filter',
        why: 'CUTOFF part way down with EMPHASIS, and CONTOUR opening it on each note.',
        set: {
          'filter.cutoff': -1,
          'filter.emphasis': 4.5,
          'filter.contour': 4,
          'env1.decay': 5,
          'env1.sustain': 3,
        },
        listen: 'a growl on every note that fades into a dirty hum.',
      },
    ],
    context: {
      'mix.feedback':
        'In this sound: FEEDBACK is the Boomstar circuit Studio Electronics built into the SE-02.',
    },
    tweaks: [
      {
        id: 'mix.feedback',
        try: 'Turn FEEDBACK up to 10',
        hear: 'A screaming, unstable growl.',
      },
      {
        id: 'mix.feedback',
        try: 'Turn FEEDBACK to 0',
        hear: 'The same patch, clean: thinner and politer.',
      },
    ],
  },
  {
    id: 'se02-crossmod-bell',
    name: 'Cross-Mod Bell',
    ref: 'OSC 3 at audio rate modulating OSC 2’s pitch through O3-O2, a metallic FM bell',
    artist: 'Sound design',
    tags: ['keys', 'fm', 'bell'],
    level: 3,
    blurb: 'A clangy, metallic bell that rings out after each note.',
    how: 'O3-O2 lets OSC 3 move OSC 2’s pitch. With OSC 3 at audio rate this is frequency modulation: new, inharmonic tones appear, which is what makes a bell. Only OSC 2 is heard. OSC 3 is tuned a fifth and two octaves up, so the bell has a bright, clangy ring. The loudness dies away like a struck bell, and the filter closes as it does.',
    bpm: 80,
    riff: [
      [0, 72, 0.5],
      [1, 79, 0.5],
      [2, 76, 0.5],
      [3, 84, 0.9],
    ],
    steps: [
      {
        title: 'OSC 2 alone, on the triangle',
        module: 'osc',
        why: 'OSC 1 out and OSC 2 in, on its smooth triangle, the carrier that will be bent into a bell.',
        set: { 'mix.osc1': 0, 'mix.osc2': 10, 'osc2.wave': 'tri' },
        listen: 'a soft, flute-like tone.',
      },
      {
        title: 'OSC 3 into its pitch, at audio rate',
        module: 'mod',
        why: 'OSC 3 on the triangle at 2′, a fifth up with FINE, out of the mixer, and O3-O2 up.',
        set: {
          'osc3.wave': 'tri',
          'osc3.range': '2',
          'osc3.fine': 7,
          'mix.osc3': 0,
          'xmod.o3O2': 5,
        },
        notes: { 'xmod.o3O2': 'past here the bell turns to noise' },
        listen: 'a metallic, clangy tone.',
      },
      {
        title: 'Strike and ring out',
        module: 'env',
        why: 'No sustain on ENV 2 and a long DECAY, which REL on 2 lets ring past the key. The filter envelope closes CUTOFF with it.',
        set: {
          'env2.decay': 7,
          'env2.sustain': 0,
          'env.rel': '2',
          'filter.cutoff': 0.5,
          'filter.contour': 5,
          'env1.decay': 6.5,
          'env1.sustain': 0,
        },
        listen: 'each note struck bright and fading darker as it rings.',
      },
    ],
    context: {
      'xmod.o3O2':
        'In this sound: the SE-02 calls these routes cross-modulation; at audio rate it is frequency modulation, the bell-maker of FM synths.',
    },
    tweaks: [
      {
        id: 'osc3.fine',
        try: 'Nudge OSC 3’s FINE off 7',
        hear: 'The bell goes out of tune with itself: harsher and gong-like.',
      },
      {
        id: 'xmod.o3O2',
        try: 'Turn O3-O2 down to 2',
        hear: 'A gentler, glassier chime.',
      },
    ],
  },
  {
    id: 'se02-lfo-chop',
    name: 'LFO Chop',
    ref: 'The amp envelope fired by the LFO instead of the key, chopping a held chord-like stack into a rhythm',
    artist: 'Techno',
    tags: ['seq', 'rhythm', 'lfo'],
    level: 2,
    blurb: 'A held note chopped into fast, plucky pulses by the LFO.',
    how: 'LFO/GATE on LFO hands the amp envelope to the LFO: every cycle of it fires the envelope again, so the sound pulses at the LFO’s RATE while you hold a note, without playing a rhythm. A short DECAY and no SUSTAIN make each pulse a pluck. OSC 2 a fifth up makes the pulses ring.',
    bpm: 120,
    riff: [
      [0, 48, 3.8],
      [4, 51, 3.8],
    ],
    steps: [
      {
        title: 'A fifth stack',
        module: 'osc',
        why: 'OSC 2 in the mixer, a fifth above OSC 1.',
        set: { 'osc2.fine': 7, 'mix.osc2': 7 },
        listen: 'a bright, open fifth.',
      },
      {
        title: 'Pluck shape',
        module: 'env',
        why: 'ENV 2 with no SUSTAIN and a short DECAY, so it dies away fast.',
        set: { 'env2.decay': 3, 'env2.sustain': 0 },
        listen: 'a short pluck on each note, then silence while you hold it.',
      },
      {
        title: 'Hand it to the LFO',
        module: 'lfo',
        why: 'LFO/GATE on LFO and the LFO’s square at a RATE that plays sixteenths at about this tempo.',
        set: { 'env2.trigger': 'lfo', 'lfo.wave': 'sq1', 'lfo.rate': 6.4 },
        notes: { 'lfo.rate': 'about eight pulses a second' },
        listen: 'the held note chopped into a fast, even rhythm.',
      },
      {
        title: 'A filter for the pulses',
        module: 'filter',
        why: 'CUTOFF down a little with some EMPHASIS.',
        set: { 'filter.cutoff': 1, 'filter.emphasis': 4 },
      },
    ],
    context: {
      'env2.trigger':
        'In this sound: the spec does not say whether the hardware pulses with no key held; here the LFO fires the envelope whether or not a key is down.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Turn RATE down slowly',
        hear: 'The chops slowing to a pulse, then to single plucks.',
      },
      {
        id: 'lfo.filter',
        try: 'Turn the LFO’s FILTER up',
        hear: 'Each pulse opens the filter too, a sharper chop.',
      },
    ],
  },
  {
    id: 'se02-random-burble',
    name: 'Random Burble',
    ref: 'Sample and hold from the LFO stepping a resonant cutoff at random, into the delay',
    artist: 'Sound design',
    tags: ['fx', 'sample-hold', 'delay'],
    level: 2,
    blurb: 'The bubbling, computer-thinking sound of random filter steps, echoing away.',
    how: 'The LFO’s first wave, sample and hold, picks a new random level on every cycle and holds it. Sent to a resonant filter, it gives each step a different vowel. The delay repeats them, so the bubbles overlap.',
    bpm: 100,
    riff: [[0, 48, 7.8]],
    steps: [
      {
        title: 'A resonant filter',
        module: 'filter',
        why: 'CUTOFF low and EMPHASIS high, so every move of the cutoff is loud.',
        set: { 'filter.cutoff': -1, 'filter.emphasis': 7 },
        listen: 'a dark, ringing tone.',
      },
      {
        title: 'Random steps on the cutoff',
        module: 'lfo',
        why: 'The LFO on sample and hold, fairly fast, and its FILTER amount up.',
        set: { 'lfo.wave': 'sh', 'lfo.rate': 6, 'lfo.filter': 6 },
        listen: 'a burble of random blips.',
      },
      {
        title: 'Echo it',
        module: 'fx',
        why: 'The delay’s AMOUNT up, with a medium TIME and a few repeats.',
        set: { 'delay.time': 6.5, 'delay.regen': 5, 'delay.amount': 5 },
        listen: 'the blips repeating and tumbling over each other.',
      },
    ],
    context: {},
    tweaks: [
      {
        id: 'lfo.wave',
        try: 'Set WAVE to random, the last position',
        hear: 'The steps glide into each other: a wandering, liquid sound.',
      },
      {
        id: 'delay.regen',
        try: 'Turn REGEN up near the top',
        hear: 'The echoes pile up and never quite die.',
      },
    ],
  },
  {
    id: 'se02-echo-lead',
    name: 'Echo Lead',
    ref: 'A gliding two-oscillator lead with vibrato, into the delay',
    artist: 'Synth lead',
    tags: ['lead', 'glide', 'delay'],
    level: 1,
    blurb: 'A warm, singing lead that slides between notes and echoes behind itself.',
    how: 'OSC 2 an octave up beside OSC 1 brightens the lead, GLIDE slides between notes, and a touch of LFO on the oscillators adds vibrato. The delay after the voice repeats each phrase behind it; at DRY it would be gone and the sound wholly analogue.',
    bpm: 92,
    riff: [
      [0, 64, 0.9],
      [1, 67, 0.9],
      [2, 72, 1.4],
      [3.5, 71, 0.4],
      [4, 69, 1.8],
      [6, 67, 1.8],
    ],
    steps: [
      {
        title: 'Two oscillators an octave apart',
        module: 'osc',
        why: 'OSC 2 at 4′, a hair sharp, under OSC 1.',
        set: { 'osc2.range': '4', 'osc2.fine': 0.1, 'mix.osc2': 5 },
        listen: 'a brighter, fuller saw.',
      },
      {
        title: 'Slide and sing',
        module: 'glide',
        why: 'TYPE on EXP and GLIDE up a little; the LFO’s triangle, at about five cycles a second, just touches the pitch.',
        set: {
          'control.glideType': 'exp',
          'control.glide': 4,
          'lfo.rate': 6,
          'lfo.osc': 1.2,
        },
        listen: 'notes sliding into each other with a gentle vibrato.',
      },
      {
        title: 'Warm the tone',
        module: 'filter',
        why: 'CUTOFF part way down, and a little CONTOUR so each note blooms.',
        set: {
          'filter.cutoff': 1.5,
          'filter.emphasis': 2,
          'filter.contour': 3,
          'env1.decay': 5,
          'env1.sustain': 5,
        },
      },
      {
        title: 'Echoes',
        module: 'fx',
        why: 'The delay’s AMOUNT about half way, TIME long and a few repeats.',
        set: { 'delay.time': 7, 'delay.regen': 4, 'delay.amount': 5 },
        listen: 'each phrase repeating softly behind itself.',
      },
    ],
    context: {},
    tweaks: [
      {
        id: 'delay.amount',
        try: 'Turn AMOUNT down to DRY',
        hear: 'The echoes gone: the dry, purely analogue lead.',
      },
      {
        id: 'delay.time',
        try: 'Turn TIME right down',
        hear: 'A short, metallic doubling instead of echoes.',
      },
    ],
  },
  {
    id: 'se02-one-shot-zap',
    name: 'One-Shot Zap',
    ref: 'The LFO in 1X mode, one reverse-sawtooth run on the oscillators per note, a laser zap',
    artist: 'Sound design',
    tags: ['fx', 'perc', 'lfo'],
    level: 2,
    blurb: 'A laser zap: a fast pitch dive on every note.',
    how: 'MODE on 1X makes the LFO run once on each new note and stop, so it can shape a note like an envelope. On the reverse sawtooth, sent hard to the oscillators, it throws the pitch through a dive at the start of every note. A short, sustainless loudness makes it a zap.',
    bpm: 110,
    riff: [
      [0, 60, 0.3],
      [0.75, 60, 0.3],
      [1.5, 67, 0.3],
      [2, 60, 0.3],
      [3, 72, 0.3],
    ],
    steps: [
      {
        title: 'One LFO cycle per note',
        module: 'lfo',
        why: 'MODE on 1X, the LFO on the reverse sawtooth, fairly fast.',
        set: { 'lfo.mode': '1x', 'lfo.wave': 'rsaw', 'lfo.rate': 5 },
      },
      {
        title: 'Throw the pitch',
        module: 'lfo',
        why: 'The LFO’s OSC amount well up.',
        set: { 'lfo.osc': 7 },
        listen: 'every note starting with a fast pitch sweep.',
      },
      {
        title: 'Make it short',
        module: 'env',
        why: 'ENV 2 with no SUSTAIN and a short DECAY.',
        set: { 'env2.decay': 3.5, 'env2.sustain': 0 },
        listen: 'a short laser zap on each key.',
      },
    ],
    context: {
      'lfo.mode':
        'In this sound: SOS found the hardware’s 1X cycle starts at the middle of the wave; here it starts at the beginning and stops half way.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Turn RATE down',
        hear: 'A slower, longer swoop.',
      },
      {
        id: 'lfo.wave',
        try: 'Set WAVE to the sawtooth',
        hear: 'The pitch swoops up into each note instead of diving.',
      },
    ],
  },
  {
    id: 'se02-inverted-contour',
    name: 'Inverted Contour',
    ref: 'The filter envelope turned upside down with INVERT, so each note starts dark and opens up',
    artist: 'Synth-pop',
    tags: ['keys', 'filter', 'analog'],
    level: 2,
    blurb: 'A soft keys sound that starts muffled and blooms open as it holds.',
    how: 'NORM / INVERT turns the filter envelope upside down: with INVERT it pulls the cutoff down at the start of each note, and as it falls away the cutoff comes back up to where CUTOFF sets it. So every note starts dark and brightens, the opposite of most synth sounds.',
    bpm: 88,
    riff: [
      [0, 60, 1.8],
      [2, 64, 1.8],
      [4, 67, 1.8],
      [6, 65, 1.8],
    ],
    steps: [
      {
        title: 'A softer wave',
        module: 'osc',
        why: 'OSC 1 on the triangle + sawtooth, mellower than the saw alone.',
        set: { 'osc1.wave': 'triSaw' },
      },
      {
        title: 'Turn the envelope upside down',
        module: 'filter',
        why: 'CUTOFF fairly high, CONTOUR up and INVERT, so the envelope pulls the cutoff down. ENV 1 falls slowly with no sustain.',
        set: {
          'filter.cutoff': 2,
          'filter.emphasis': 2.5,
          'filter.contour': 5,
          'filter.polarity': 'invert',
          'env1.decay': 6.5,
          'env1.sustain': 0,
        },
        listen: 'each note starting muffled and opening up as you hold it.',
      },
      {
        title: 'A gentle start',
        module: 'env',
        why: 'A little ATTACK on ENV 2, and DECAY as the release.',
        set: { 'env2.attack': 2, 'env2.decay': 5, 'env2.sustain': 9, 'env.rel': '2' },
      },
    ],
    context: {
      'filter.polarity':
        'In this sound: INVERT is not on a Model D; it turns the filter envelope into a swell instead of a pluck.',
    },
    tweaks: [
      {
        id: 'filter.polarity',
        try: 'Switch to NORM',
        hear: 'The usual shape: bright at the start, darkening as it holds.',
      },
      {
        id: 'env1.decay',
        try: 'Turn ENV 1’s DECAY down',
        hear: 'The bloom comes faster, a wah on each note.',
      },
    ],
  },
];
