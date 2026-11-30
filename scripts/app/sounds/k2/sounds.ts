/**
 * The K-2's library sounds, as specs for `lesson-writer.ts`: converted from its JSON (t-353), and written
 * here from now on. After an edit, write the library again and run its check:
 *
 *   npx tsx scripts/app/sounds/write.ts k2
 *   npm run check:synths -- k2 --compare
 *
 * See `.context/app/sound-specs.md`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';

export const SOUNDS: SoundSpec[] = [
  {
    id: 'acid-scream',
    name: 'Screaming Acid Bass',
    ref: 'A snarling bass whose resonant filter squeals shut on every note, as on Aphex Twin’s early acid tracks',
    artist: 'Richard D. James',
    tags: ['bass', 'techno', '90s'],
    level: 1,
    blurb: 'A snarling, resonant bass line that squeals as the filter closes on each note.',
    how: 'One reverse sawtooth into a low-pass filter with PEAK almost at its limit, so the filter rings at its own pitch. Envelope 2 flicks the cutoff open at the start of every note and lets it fall back. The FILTER 2 circuit is the more aggressive of the two, which is what gives the squeal its edge.',
    bpm: 128,
    riff: [
      [0, 36, 0.22],
      [0.5, 36, 0.22],
      [1, 48, 0.22],
      [1.5, 36, 0.22],
      [2, 43, 0.22],
      [2.5, 36, 0.22],
      [3, 46, 0.22],
      [3.5, 39, 0.22],
    ],
    steps: [
      {
        title: 'One reverse sawtooth, low down',
        module: 'osc',
        why: 'One reverse sawtooth, an octave down, gives the filter plenty to bite on. Oscillator 2 is kept silent so the pitch stays single and clean for the squeal later.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '16',
          'mix.vco1': 8,
          'mix.vco2': 0,
          'vco2.wave': 'rsaw',
        },
        notes: {
          'vco2.wave':
            'VCO means voltage-controlled oscillator, the part that makes the raw tone. A reverse sawtooth has every harmonic, so it is the brightest, buzziest wave on the switch. A triangle would leave the filter far less to work on.',
          'vco1.scale':
            'Korg’s octave switch, marked in organ-pipe feet. 16′ is an octave below 8′, down in bass territory.',
          'mix.vco2':
            'the mixer. Oscillator 1 goes in fairly hot and Oscillator 2 is off. Its waveform is set back to reverse saw so nothing odd is waiting if you bring it up.',
        },
        listen:
          'a raw, buzzy saw, because the low-pass is still at its starting 2.3 kHz. Hold a low note and remember it; the next step takes most of that buzz away.',
      },
      {
        title: 'Close the filter and wind up PEAK',
        module: 'filter',
        why: 'The low-pass filter takes the top off the saw and PEAK makes it ring. This is where the squeal comes from, before anything moves.',
        set: {
          'lpf.cutoff': 3.2,
          'lpf.peak': 8.6,
          'lpf.type': '2',
          'hpf.cutoff': 0,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass filter keeps what is below the cutoff and removes what is above. At 176 Hz only the body of the note gets through, so on its own it is a thud. Raise it and the bass gets buzzier and less controlled.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance, a boost right at the cutoff. Near the top the filter rings at its own pitch. Below about 7 this turns into an ordinary filtered bass.',
          'lpf.type':
            'the harder of the two filter circuits, and the switch covers both filters. It distorts sooner and sounds angrier; FILTER 1 gives a rounder, more polite version.',
          'hpf.cutoff':
            'the high-pass filter removes bass below its cutoff. At 12 Hz it lets everything through.',
        },
        listen:
          'a dark thud with a whistle on top. Flip between FILTER 1 and 2 on a held note to hear the edge change.',
      },
      {
        title: 'Flick it open on each note',
        module: 'env',
        why: 'Envelope 2 now kicks the cutoff up at the start of every note and lets it fall back. The sweep past the resonant peak is the “wow” of an acid line. EG2/EXT (low-pass) 6.4.',
        set: {
          'lpmod.eg2': 6.4,
          'eg2.attack': 0,
          'eg2.decay': 4.4,
          'eg2.sustain': 1.5,
          'eg2.release': 2,
          'eg2.hold': 0,
        },
        notes: {
          'lpmod.eg2':
            'EG2 is envelope generator 2, which shapes each note over time. This knob sets how far it pushes the low-pass cutoff; it is the size of the sweep and the knob to ride by hand while a pattern plays.',
          'eg2.hold':
            'the cutoff jumps up the instant you play and starts falling straight away, so the squeal lands on the beat.',
          'eg2.decay':
            'how long the squeal lasts. Short is percussive; long turns each note into a slow sweep.',
          'eg2.release':
            'the envelope settles low while held and dies quickly after. It also drives the VCA (voltage-controlled amplifier), so held notes get quieter too.',
        },
        listen:
          'a sharp “wow” at the front of each note. Sweep DECAY while a riff plays to hear it tighten and loosen.',
      },
      {
        title: 'Keep the notes short',
        module: 'amp',
        why: 'The level is set and nothing is allowed to slide between notes. With the short release from the last step, notes stop before the next one starts, which keeps a fast pattern readable.',
        set: {
          'out.volume': 9,
          'porta.time': 0,
        },
        notes: {
          'out.volume':
            'the overall output level. The squeal is loud at its peak, so set this by ear against the rest of the track.',
          'porta.time':
            'no glide, so each note jumps straight to its pitch. Turning it up would make the line slide from note to note.',
        },
        listen:
          'clean gaps between notes in a fast riff. Then drop the low-pass PEAK below 7 and hear the squeal turn into a plain filtered bass.',
      },
    ],
    context: {
      'lpf.peak':
        'This is the squeal. Below about 7 the sound turns into an ordinary filtered bass.',
      'lpf.cutoff':
        'Where the note sits between flicks. Raise it and the bass gets buzzier and less controlled.',
      'lpmod.eg2': 'The size of the sweep. This is the knob to ride by hand while a pattern plays.',
      'eg2.decay':
        'How long the squeal lasts. Short is percussive; long turns each note into a slow sweep.',
      'lpf.type':
        'FILTER 2 is the harder-edged circuit. Switch to FILTER 1 for a rounder, more polite version of the same patch.',
    },
    tweaks: [
      {
        id: 'lpmod.eg2',
        try: 'Sweep between 3 and 8 while the pattern runs',
        hear: 'The classic acid build, from a muted thump to a full screaming sweep.',
      },
      {
        id: 'lpf.type',
        try: 'Switch to FILTER 1',
        hear: 'Same shape, less bite: the resonance is smoother and the distortion backs off.',
      },
      {
        id: 'hpf.cutoff',
        try: 'Raise to 3',
        hear: 'The bottom drops out and the squeal is left on its own — thinner, more piercing.',
      },
    ],
  },
  {
    id: 'ms20-lead',
    name: 'Two-Filter Lead',
    ref: 'Two filters squeezed into a narrow, vocal band: a singing lead close to Vangelis’s Blade Runner solos',
    artist: 'Vangelis',
    tags: ['lead', 'soundtrack', '80s'],
    level: 1,
    blurb: 'A singing lead with a hollow, vocal middle, made by squeezing both filters together.',
    how: 'This is the patch that shows what two filters in series are for. The high-pass takes the bass out from below and the low-pass takes the top off from above, leaving a narrow band in the middle. With a little PEAK on each, that band takes on a vocal quality no single filter can give you.',
    bpm: 72,
    riff: [
      [0, 64, 1.4],
      [1.5, 67, 0.7],
      [2.25, 69, 1.4],
      [3.75, 72, 2.2],
      [6, 69, 0.7],
      [6.75, 67, 1.2],
    ],
    steps: [
      {
        title: 'Two sawtooths, half a semitone apart',
        module: 'osc',
        why: 'Two sawtooths make the raw material for the lead. Both are on 8′, so they play the same octave, and the offset on Oscillator 2 keeps them from locking into one tone. Reverse saw on both: VCO stands for voltage-controlled oscillator, the part that makes the raw tone. A sawtooth has every harmonic, which the two filters need to carve a band from.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0.2,
          'mix.vco1': 7,
          'mix.vco2': 6,
        },
        notes: {
          'vco2.scale':
            'Korg’s octave switch in organ-pipe feet. 8′ is the pitch of the key you play, and on this synth the same footage means the same octave on both oscillators.',
          'vco2.pitch':
            'tunes Oscillator 2 against Oscillator 1. Half a semitone gives a fast beat that thickens the tone. Back it towards 0 for a cleaner note.',
          'mix.vco2':
            'the mixer. The second saw sits a little lower so the first defines the pitch.',
        },
        listen:
          'hold a note and bring VCO2 LEVEL down to 0 and back. The tone goes from thin and still to wide and moving.',
      },
      {
        title: 'Cut the bass with the high-pass',
        module: 'filter',
        why: 'The high-pass filter strips the bass from under the saws. On its own that sounds weedy; it is the lower half of a squeeze the next step completes.',
        set: {
          'hpf.cutoff': 3.6,
          'hpf.peak': 4.2,
        },
        notes: {
          'hpf.cutoff':
            'a high-pass filter removes everything below its cutoff. This is the bottom edge of the band. Raise it and the lead gets thinner and more nasal; at 0 it turns back into an ordinary low-pass lead.',
          'hpf.peak':
            'PEAK is Korg’s word for resonance, a boost right at the cutoff. A little gives the bottom edge some body; a lot makes it honk.',
        },
        listen:
          'sweep the high-pass CUTOFF between 0 and 6 while a note rings. The body drains out and the sound goes from full to reedy.',
      },
      {
        title: 'Cut the top with the low-pass',
        module: 'filter',
        why: 'Now the low-pass filter closes in from above. With 144 Hz as the floor and 788 Hz as the ceiling, what survives is a narrow band with a resonant edge at each end: the hollow, vocal middle of this lead.',
        set: {
          'lpf.cutoff': 5.4,
          'lpf.peak': 4.6,
          'lpf.type': '1',
        },
        notes: {
          'lpf.cutoff':
            'the low-pass removes everything above its cutoff. Bring it closer to the high-pass and the band narrows, more vocal and more hollow; raise it and the saw’s buzz comes back.',
          'lpf.peak':
            'resonance at the top edge. The two peaks together behave like the formants of a voice.',
          'lpf.type':
            'the smoother of the two circuits, and it applies to both filters. It keeps the peaks singing rather than tearing.',
        },
        listen:
          'move the low-pass CUTOFF slowly down towards 4 and back while holding a note. The vowel shifts from open to closed and nasal.',
      },
      {
        title: 'Let it bloom',
        module: 'env',
        why: 'Envelope 2 shapes each note over time, and here it also nudges the low-pass open, so each note opens up slightly after it starts instead of arriving all at once. EG2/EXT (low-pass) 3.4.',
        set: {
          'lpmod.eg2': 3.4,
          'eg2.attack': 2.2,
          'eg2.decay': 5.5,
          'eg2.sustain': 7,
          'eg2.release': 4.5,
        },
        notes: {
          'lpmod.eg2':
            'EG2 is envelope generator 2. This knob sets how far it lifts the low-pass above 788 Hz, widening the band at the front of each note.',
          'eg2.attack':
            'a slightly soft start for brightness and loudness, since envelope 2 also opens the amplifier. It takes the click off without making the lead slow.',
          'eg2.sustain':
            'the bloom settles back over about half a second to a level that keeps held notes full.',
          'eg2.release': 'notes fade out over more than half a second, so a phrase joins up.',
        },
        listen: 'held notes open, then settle a little. Set EG2/EXT to 0 and the band goes static.',
      },
      {
        title: 'Vibrato and a little glide',
        module: 'mod',
        why: 'Vibrato and a little glide make the lead sound played rather than programmed. Both are kept small on purpose. Pitch MG/T.EXT 1.1.',
        set: {
          'mg.wave': 5,
          'mg.freq': 5.4,
          'fmod.mg': 1.1,
          'porta.time': 2.4,
        },
        notes: {
          'mg.wave':
            'MG is the modulation generator, Korg’s name for an LFO (low-frequency oscillator), a slow wave that moves other controls. At the centre it is a triangle, which rises and falls evenly for smooth vibrato.',
          'mg.freq': 'the vibrato speed, just under two wobbles a second.',
          'fmod.mg':
            'how far the MG moves the pitch of both oscillators. Keep it under about 2 or it stops sounding like a player. The mod wheel adds to this knob, so vibrato can come in part-way through a note.',
          'porta.time':
            'the pitch slides from the previous note instead of jumping. At 0 notes jump; higher gives long swoops.',
        },
        listen:
          'play a slow legato phrase. Each note slides in and then wavers gently. Push the mod wheel on a long note to deepen the vibrato.',
      },
    ],
    context: {
      'hpf.cutoff':
        'The bottom edge of the band. Raise it and the lead gets thinner and more nasal; drop it to 0 and the patch turns into an ordinary low-pass lead.',
      'lpf.cutoff':
        'The top edge. Bring the two cutoffs closer together and the band narrows, which makes the tone more vocal and more hollow.',
      'hpf.peak': 'Emphasis at the bottom edge. A little gives the tone body; a lot makes it honk.',
      'lpf.peak': 'Emphasis at the top edge.',
      'fmod.mg': 'Vibrato depth. Keep it under about 2 or it stops sounding like a player.',
    },
    tweaks: [
      {
        id: 'hpf.cutoff',
        try: 'Sweep between 0 and 6 while a note rings',
        hear: 'The body drains out of the sound and it goes from full to reedy — a whole tonal range one filter cannot reach.',
      },
      {
        id: 'lpf.peak',
        try: 'Raise to 8',
        hear: 'The top edge starts to whistle, moving the lead towards a flute or a bottle.',
      },
      {
        id: 'vco2.pitch',
        try: 'Set to 2.9 (a fifth up)',
        hear: 'A hollow, organ-like lead. Small offsets thicken; big ones harmonise.',
      },
    ],
  },
  {
    id: 'ring-bell',
    name: 'Ring Mod Bell',
    ref: 'A metallic, inharmonic bell that rings out and fades, the sting of 1970s sci-fi television',
    artist: 'Classic technique',
    tags: ['perc', 'fx', '70s'],
    level: 2,
    blurb: 'A metallic, inharmonic bell that rings out and fades.',
    how: 'The RING position on Oscillator 2’s waveform switch multiplies the two oscillators together instead of adding them. The result is the sum and difference of their frequencies, which are not whole-number harmonics — so it sounds like metal rather than a note. Tuning the oscillators to an odd interval makes it more bell-like.',
    bpm: 84,
    riff: [
      [0, 72, 1.8],
      [2, 67, 1.8],
      [4, 76, 1.8],
      [6, 64, 1.8],
    ],
    steps: [
      {
        title: 'Turn Oscillator 2 into the ring modulator',
        module: 'osc',
        why: 'Switching Oscillator 2 to RING turns it into a ring modulator: instead of a second tone you get the two oscillators multiplied together. That is the source of the metallic clang.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '8',
          'vco2.wave': 'ring',
          'vco2.scale': '8',
          'mix.vco1': 3.5,
          'mix.vco2': 9,
        },
        notes: {
          'vco1.scale':
            'VCO is voltage-controlled oscillator. The triangle is soft and hollow, a simple input for the ring modulator; a pulse would give a rougher, more gong-like clang.',
          'vco2.scale':
            'RING replaces Oscillator 2’s output with the two oscillators multiplied, which gives their sum and difference frequencies rather than the notes themselves.',
          'mix.vco2':
            'with RING selected, VCO2 LEVEL is the amount of ring modulation, so it leads. Oscillator 1 is still one of the two inputs, so it stays in the patch; its level sets how much plain triangle is heard beside the metal.',
        },
        listen:
          'with both on 8′ and no detune, the ring output is fairly plain and still sounds like a note. The next step makes it metal.',
      },
      {
        title: 'Tune to an awkward interval',
        module: 'osc',
        why: 'Detuning Oscillator 2 by an odd interval pushes the ring modulator’s sum and difference tones off the harmonic series. The note stops sounding like a note and starts sounding like struck metal.',
        set: {
          'vco2.pitch': 1.7,
        },
        notes: {
          'vco2.pitch':
            'just over a major third, not an octave or a fifth, so the new tones land between the harmonics. Every position sounds like a different piece of metal; this is the main control of the patch.',
        },
        listen:
          'hold a note and turn PITCH slowly. Near 2.9 (a fifth) and 4.9 (an octave) the tone settles and turns more musical; in between it clangs. Turn VCO1 LEVEL to 0 for only the metal, and up for a clearer pitch.',
      },
      {
        title: 'Open the filter and take the bass out',
        module: 'filter',
        why: 'Bells live in the upper middle. The low-pass is opened to let the clang through, and the high-pass takes out the weight that would make it sound like a note rather than a strike.',
        set: {
          'lpf.cutoff': 8,
          'lpf.peak': 1.5,
          'hpf.cutoff': 3.2,
          'hpf.peak': 1,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass removes what is above the cutoff. Opened this far it keeps the bright inharmonic tones. A touch of PEAK, Korg’s word for resonance, adds a slight edge without a whistle.',
          'hpf.peak':
            'the high-pass removes what is below the cutoff. It takes the body out so the sound reads as metal. Drop it to 0 and a thicker, bassier tone comes back under the clang.',
        },
        listen: 'the sound getting lighter and brighter, with less weight under it on low keys.',
      },
      {
        title: 'Strike and ring',
        module: 'env',
        why: 'Envelope 2 now gives the shape of anything struck: all the energy at the start, then a slow fade. It also opens the amplifier, so it sets the bell’s loudness over time.',
        set: {
          'eg2.attack': 0,
          'eg2.decay': 7.4,
          'eg2.sustain': 0,
          'eg2.release': 5.5,
          'eg2.hold': 0,
        },
        notes: {
          'eg2.hold':
            'EG2, envelope generator 2, jumps to full at once with no pause at the top. That is the strike.',
          'eg2.decay':
            'how long the bell rings as it fades. Long decay with zero sustain is what makes it a strike rather than a held note.',
          'eg2.sustain':
            'nothing is held, so the bell dies away on its own even with the key down.',
          'eg2.release':
            'let go early and the ring still tails off over about a second instead of stopping dead.',
        },
        listen:
          'tap a key, then hold one. Both ring out and fade. Shorten DECAY and it turns from a bell into a clank.',
      },
    ],
    context: {
      'vco2.pitch':
        'The interval between the two oscillators sets which inharmonic tones appear. Every position sounds like a different piece of metal — this is the main control of the patch.',
      'mix.vco1':
        'How much plain Oscillator 1 is heard alongside the ring output. At 0 you get only the metal; turn it up and a recognisable pitch comes back.',
      'eg2.decay':
        'How long the bell rings. Long decay with zero sustain is what makes it a strike rather than a held note.',
      'hpf.cutoff': 'Takes the body out so it reads as metal rather than as a bass note.',
    },
    tweaks: [
      {
        id: 'vco2.pitch',
        try: 'Move slowly from 0 to 5',
        hear: 'Every position is a different bell. Around 1.5 and 3.5 are the most metallic.',
      },
      {
        id: 'vco1.wave',
        try: 'Switch to pulse',
        hear: 'More harmonics into the ring modulator, so a rougher, more gong-like clang.',
      },
      {
        id: 'eg2.decay',
        try: 'Cut to 2',
        hear: 'A short metallic tick rather than a bell — the start of synthetic percussion.',
      },
    ],
  },
  {
    id: 'sh-burble',
    name: 'Random Step Burble',
    ref: 'Hold one key and a random melody chatters away by itself, like a 1960s computer thinking',
    artist: 'Classic technique',
    tags: ['fx', 'ambient', '70s'],
    level: 2,
    blurb: 'A chattering, random melody that plays itself while you hold one key.',
    how: 'The sample and hold reads the noise generator on every tick of its clock and holds the reading until the next one. Patched to oscillator pitch, that gives a new random note on every tick. This is what the patch panel is for: nothing on the front panel can do it, and it takes two cables.',
    bpm: 60,
    riff: [[0, 60, 7.8]],
    steps: [
      {
        title: 'One plain oscillator',
        module: 'osc',
        why: 'A single pulse wave gives a clear, simple tone, so each random step will be easy to pick out at speed.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 5,
          'vco1.scale': '8',
          'mix.vco1': 7,
          'mix.vco2': 0,
        },
        notes: {
          'vco1.pw':
            'VCO means voltage-controlled oscillator. PW is pulse width: near 0 a hollow square, towards 10 a thin, nasal pulse. 5 sits between, bright but not harsh.',
          'vco1.scale':
            'Korg’s octave switch in organ-pipe feet; 8′ is the pitch of the key you play.',
          'mix.vco2':
            'only Oscillator 1 in the mixer, so the random notes come out as single, clear pitches.',
        },
        listen: 'an ordinary buzzy note for now, with the filter at its starting 2.3 kHz.',
      },
      {
        title: 'Open the filter',
        module: 'filter',
        why: 'The steps are the interest here, so the filter stays fairly open. A bit of resonance gives each new step a ping as it lands.',
        set: {
          'lpf.cutoff': 6.6,
          'lpf.peak': 4.4,
          'hpf.cutoff': 1.5,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass removes what is above the cutoff. At 1.8 kHz most of the pulse gets through. This is how bright the chatter is.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance, a boost at the cutoff. With it up, each step pings at its own pitch, the classic “computer thinking” sound.',
          'hpf.cutoff': 'the high-pass trims only the lowest rumble; the body of the note stays.',
        },
        listen:
          'a slightly hollow, ringing edge on a held note. Once the steps are running, push PEAK to 9 and each step rings out.',
      },
      {
        title: 'Hold the note open',
        module: 'amp',
        why: 'Envelope 2 opens the amplifier on every note. Here it stays fully open while a key is held, so one held key keeps the sound running and the stepping is left to the sample and hold.',
        set: {
          'eg2.attack': 0,
          'eg2.decay': 6,
          'eg2.sustain': 10,
          'eg2.release': 2,
        },
        notes: {
          'eg2.attack': 'EG2, envelope generator 2, reaches full straight away.',
          'eg2.sustain':
            'with sustain at maximum there is nothing to decay to, so the level stays at full for as long as you hold.',
          'eg2.release': 'the sound stops quickly when you let go.',
        },
        listen:
          'a held note that does not change at all. Later, lower SUSTAIN and the pattern fades out under you.',
      },
      {
        title: 'Clock the sample and hold from the modulation generator',
        module: 'util',
        why: 'The modulation generator becomes the clock for the sample and hold, so its speed will be the speed of the burble. The sound does not change yet: the sample and hold is ticking, but its output goes nowhere. Cable MG OUT (pulse) → CLOCK: the pulse output only swings one way, which makes it a clean clock. CLOCK tells the S&H (sample and hold) when to take a reading, which it holds until the next tick.',
        set: {
          'mg.freq': 6.4,
          'mg.wave': 5,
        },
        notes: {
          'mg.freq':
            'MG is the modulation generator, Korg’s name for an LFO (low-frequency oscillator). About three ticks a second; faster chatters, slower wanders.',
          'mg.wave': 'at the centre the pulse output is a square, so the ticks are evenly spaced.',
        },
        cables: [['j.mgPulse', 'j.shClock']],
        listen: 'nothing new yet. The next cable makes the ticks audible.',
      },
      {
        title: 'Send the steps to pitch',
        module: 'mod',
        why: 'Now the random readings reach pitch. Each tick lands on a new random note, and one held key plays a chattering melody by itself. Cable S&H OUT → VCO 1+2 CV IN: with nothing patched into S&H IN, the sample and hold reads noise, so every held value is random. VCO 1+2 CV IN is the pitch CV (control voltage) input for both oscillators; here it adds to the note you play.',
        cables: [['j.shOut', 'j.vco12Cv']],
        listen:
          'a new pitch about three times a second, each one pinging through the resonant filter. Turn FREQUENCY to speed the burble up or slow it down, and play other keys: the random steps move with the key.',
      },
    ],
    context: {
      'mg.freq':
        'The speed of the burble, because the modulation generator is clocking the sample and hold.',
      'lpf.peak':
        'With resonance up, each step pings at its own pitch — the classic "computer thinking" sound.',
      'lpf.cutoff': 'How bright the chatter is.',
      'eg2.sustain':
        'Full sustain keeps the sound running so you can hear the steps; lower it and the pattern fades under you.',
    },
    tweaks: [
      {
        id: 'mg.freq',
        try: 'Slow to 3, then push to 9',
        hear: 'Slow gives a lazy random melody; fast turns into a rattle where the steps blur into a texture.',
      },
      {
        id: 'porta.time',
        try: 'Raise to 3',
        hear: 'The steps slide into each other rather than jumping — a drunken siren instead of a computer.',
      },
      {
        id: 'lpf.peak',
        try: 'Push to 9',
        hear: 'Each step rings out. Try turning the oscillator level down so the filter is nearly all you hear.',
      },
    ],
  },
  {
    id: 'delayed-sweep',
    name: 'Delayed Pitch Sweep',
    ref: 'Each note waits, then slides upward part way through, a trick of early electronic library music',
    artist: 'Classic technique',
    tags: ['fx', 'lead', '70s'],
    level: 2,
    blurb: 'Each note sits still, then slides upward part way through.',
    how: 'Envelope 1 has a DELAY stage before its attack, and it is wired to oscillator pitch through the EG1/EXT knob. Set a delay of a second or so and the note starts normally, waits, then climbs. Very few synths can do this without a cable; here it is two knobs.',
    bpm: 64,
    riff: [
      [0, 55, 3.6],
      [4, 60, 3.6],
    ],
    steps: [
      {
        title: 'A simple held tone',
        module: 'osc',
        why: 'A plain, steady tone is enough here, because the point is a pitch move that arrives later. Two oscillators give it a little movement so a long held note does not sound dead.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'mix.vco1': 7,
          'mix.vco2': 4,
          'vco2.wave': 'sq',
          'vco2.scale': '8',
          'vco2.pitch': -0.15,
        },
        notes: {
          'mix.vco1':
            'VCO is voltage-controlled oscillator. The bright saw carries the tone and the hollow square adds body. 8′ is the pitch of the key played, the same octave on both.',
          'vco2.pitch':
            'Oscillator 2 sits a touch flat, so the two beat slowly against each other.',
          'mix.vco2': 'the square sits well under the saw as support.',
        },
        listen: 'a slow swirl on a held note from the detune. Nothing else moves yet.',
      },
      {
        title: 'Filter it warm',
        module: 'filter',
        why: 'A medium filter setting keeps the tone warm, so when the pitch climbs later it stays pleasant rather than piercing. EG2/EXT (low-pass) 1.6.',
        set: {
          'lpf.cutoff': 5.6,
          'lpf.peak': 3,
          'hpf.cutoff': 0.8,
          'lpmod.eg2': 1.6,
        },
        notes: {
          'lpf.peak':
            'the low-pass removes what is above 902 Hz, taking the fizz off the saw. PEAK, Korg’s word for resonance, adds a little colour at the cutoff.',
          'hpf.cutoff': 'the high-pass is almost out of the way, only trimming sub-bass rumble.',
          'lpmod.eg2':
            'EG2 is envelope generator 2. A small amount lifts the cutoff at the start of each note for a little brightness on the front.',
        },
        listen: 'a rounder, darker note than before, with a faint brighter start.',
      },
      {
        title: 'Hold the note',
        module: 'amp',
        why: 'Envelope 2 opens the amplifier, and here it keeps the note sounding for as long as the key is held, so it is still there when the delayed sweep arrives.',
        set: {
          'eg2.attack': 1.5,
          'eg2.decay': 6,
          'eg2.sustain': 9,
          'eg2.release': 4,
        },
        notes: {
          'eg2.attack': 'a slightly soft start that takes the click off the front.',
          'eg2.sustain':
            'the level barely drops after the start, so held notes stay nearly full. The small filter lift from the last step settles over the same time.',
          'eg2.release': 'notes fade over about half a second after you let go.',
        },
        listen:
          'an even, held note. Hold it for a couple of seconds; in the next steps something happens part way through.',
      },
      {
        title: 'Set envelope 1 to wait, then rise',
        module: 'env',
        why: 'Envelope 1 is the simpler of the two envelopes, and it is wired to oscillator pitch. This step sets its shape; nothing is heard yet, because its depth knob is still at 0.',
        set: {
          'eg1.delay': 7,
          'eg1.attack': 5,
          'eg1.release': 5,
        },
        notes: {
          'eg1.delay':
            'EG1, envelope generator 1, waits this long after you press a key before it starts to rise. That wait is the whole trick, and a delay stage is rare on a monosynth.',
          'eg1.attack':
            'once the wait is over, how long the climb takes. Short is a jump; long is a slide.',
          'eg1.release': 'after you let go, how long the pitch takes to come back down.',
        },
        listen: 'no change yet. The next step connects this envelope to pitch.',
      },
      {
        title: 'Send envelope 1 to pitch',
        module: 'mod',
        why: 'The EG1/EXT knob in the frequency modulation section is how envelope 1 reaches the pitch of both oscillators. Turning it up makes the delayed climb audible.',
        set: {
          'fmod.eg1': 3.4,
        },
        notes: {
          'fmod.eg1':
            'how far envelope 1 moves the pitch. Around 3 is a few semitones, a musical lift; past 6 it leaves the keyboard behind and becomes a siren. The EXT half of the name means a cable in the FREQ socket would take the envelope’s place here.',
        },
        listen:
          'hold a note. It sits still for a little under a second, climbs over about a quarter of a second, then stays up. Let go and it falls back as it fades. Notes shorter than 830 ms never climb at all.',
      },
    ],
    context: {
      'eg1.delay': 'How long the note waits before it starts to climb. This is the whole trick.',
      'eg1.attack': 'How long the climb takes. Short is a jump, long is a slide.',
      'fmod.eg1':
        'How far the pitch climbs. Around 3 is a few semitones; past 6 it leaves the keyboard behind.',
      'eg1.release': 'How the pitch comes back down when you let go.',
      'eg2.sustain':
        'High sustain keeps the note alive long enough for the delayed sweep to arrive.',
    },
    tweaks: [
      {
        id: 'fmod.eg1',
        try: 'Raise to 7',
        hear: 'A dramatic rising whistle instead of a musical interval — the classic tape-machine-speeding-up effect.',
      },
      {
        id: 'eg1.delay',
        try: 'Cut to 0',
        hear: 'The sweep happens at the front of the note instead, which is the usual synth pitch blip.',
      },
      {
        id: 'eg1.attack',
        try: 'Set to 0 with delay still at 7',
        hear: 'The pitch jumps in one step part way through the note.',
      },
    ],
  },
  {
    id: 'noise-wind',
    name: 'Wind and Weather',
    ref: 'No oscillators, just a resonant band of noise gusting like the wind in a 1970s radio drama',
    artist: 'Classic technique',
    tags: ['fx', 'ambient', '70s'],
    level: 1,
    blurb: 'No oscillators at all: a resonant band of noise that rises and falls like wind.',
    how: 'The fourth position on Oscillator 1’s waveform switch replaces the oscillator with the noise generator. Noise holds every frequency at once, so the two filters can pick out a narrow band of it, and the ear hears that band as a pitch — like wind across a gap. The modulation generator moves the band slowly so the wind gusts on its own.',
    bpm: 40,
    riff: [[0, 60, 7.8]],
    steps: [
      {
        title: 'Noise instead of an oscillator',
        module: 'osc',
        why: 'There are no oscillators in this sound. The fourth position on Oscillator 1’s waveform switch swaps the oscillator for the noise generator, and noise holds every frequency at once: the raw material for wind.',
        set: {
          'vco1.wave': 'noise',
          'mix.vco1': 9.5,
          'mix.vco2': 0,
        },
        notes: {
          'vco1.wave':
            'VCO is voltage-controlled oscillator, but in this position there is no oscillator at all, just noise. It costs you an oscillator, where most synths give noise its own mixer channel.',
          'mix.vco1':
            'now the noise level, set high so there is plenty for the filters to pick from.',
          'mix.vco2': 'Oscillator 2 is silent, so nothing pitched is heard.',
        },
        listen:
          'a steady hiss, slightly dulled by the low-pass at its starting 2.3 kHz. It is the same on every key, because noise has no pitch.',
      },
      {
        title: 'Squeeze a band out of it',
        module: 'filter',
        why: 'The two filters close in on the noise from both sides and leave a narrow band. With resonance on both edges the ear hears that band as a howl with a rough pitch, like wind across a gap.',
        set: {
          'hpf.cutoff': 3.4,
          'hpf.peak': 6,
          'lpf.cutoff': 5,
          'lpf.peak': 6.8,
          'lpf.type': '1',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass removes everything below 126 Hz; PEAK is Korg’s word for resonance, a boost at the cutoff. Raising this cutoff turns weather into steam.',
          'lpf.peak':
            'the low-pass removes everything above 600 Hz. Its PEAK is how whistly the wind is: lower for distant surf, higher for a howling gale.',
          'lpf.type':
            'the smoother of the two circuits, applied to both filters, so the peaks whistle without tearing.',
        },
        listen:
          'the hiss turning into a hollow, whistling band. Move the low-pass CUTOFF by hand to hear the wind’s pitch change.',
      },
      {
        title: 'Let it swell',
        module: 'amp',
        why: 'Envelope 2 opens the amplifier on every note. A long attack and a long release make each gust fade in and out rather than switching on.',
        set: {
          'eg2.attack': 6.4,
          'eg2.decay': 6,
          'eg2.sustain': 10,
          'eg2.release': 6.6,
          'out.volume': 9,
        },
        notes: {
          'eg2.attack':
            'EG2, envelope generator 2, takes over half a second to reach full, so a gust arrives slowly when you press a key.',
          'eg2.sustain': 'at full sustain the level simply stays up while you hold.',
          'eg2.release': 'the wind dies away over a couple of seconds after you let go.',
          'out.volume':
            'the overall output. A narrow band of noise is quiet, so it needs more level here.',
        },
        listen: 'press and release a key. The wind rises, holds, then trails away.',
      },
      {
        title: 'Move the band slowly',
        module: 'mod',
        why: 'The modulation generator now moves the band up and down by itself, so the wind gusts without you touching anything.',
        set: {
          'mg.wave': 5,
          'mg.freq': 1.2,
          'lpmod.mg': 4.4,
          'hpmod.mg': 2.4,
        },
        notes: {
          'mg.wave':
            'MG is the modulation generator, Korg’s name for an LFO (low-frequency oscillator), a slow wave that moves other controls. A triangle rises and falls evenly, like a gust.',
          'mg.freq':
            'about one rise and fall every five seconds. This is how often the wind swells.',
          'lpmod.mg':
            'how far the MG moves the top edge of the band, which is how far each gust travels.',
          'hpmod.mg':
            'a smaller move on the bottom edge, so the whole band shifts rather than just stretching.',
        },
        listen:
          'hold a key for ten seconds. The whistle rises and falls in pitch. Set both MG/T.EXT knobs to 0 and it goes static.',
      },
    ],
    context: {
      'lpf.peak':
        'How whistly the wind is. Lower it for distant surf; raise it for a howling gale.',
      'hpf.cutoff': 'The bottom of the band. Raising it turns weather into steam.',
      'mg.freq': 'How often the wind rises and falls.',
      'lpmod.mg': 'How far each gust travels.',
      'eg2.attack': 'How slowly a gust arrives when you press a key.',
    },
    tweaks: [
      {
        id: 'lpf.peak',
        try: 'Drop to 2 and lower the cutoff to 3',
        hear: 'The whistle goes and distant surf is left.',
      },
      {
        id: 'mg.freq',
        try: 'Push to 7',
        hear: 'Fast flutter instead of wind — closer to a helicopter or a flag.',
      },
      {
        id: 'eg2.decay',
        try: 'Attack 0, decay 2, sustain 0, cutoff 8',
        hear: 'A snare-like burst. Noise plus a fast envelope is how synth percussion starts.',
      },
    ],
  },
  {
    id: 'rubber-funk',
    name: 'Rubber Funk Bass',
    ref: 'A round, bouncing bass with a soft quack on every note, close to Daft Punk’s Homework basslines',
    artist: 'Daft Punk',
    tags: ['bass', 'house', '90s'],
    level: 1,
    blurb: 'A round, bouncing bass with a soft quack on the front of every note.',
    how: 'Two oscillators an octave apart give weight and definition at once. The low-pass sits fairly closed with moderate resonance, and envelope 2 flicks it open for a fraction of a second on each note — that flick is the quack. FILTER 1 is the rounder of the two circuits, which keeps it warm rather than harsh.',
    bpm: 118,
    riff: [
      [0, 36, 0.35],
      [0.75, 36, 0.2],
      [1.5, 43, 0.35],
      [2, 41, 0.4],
      [2.75, 36, 0.2],
      [3.25, 39, 0.2],
      [3.5, 41, 0.4],
    ],
    steps: [
      {
        title: 'Saw plus square, an octave apart',
        module: 'osc',
        why: 'Two oscillators an octave apart give weight and definition at once. The sawtooth carries the harmonics the filter will work on, and the square an octave above it adds a clear, hollow tone that helps the line read.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '16',
          'vco2.wave': 'sq',
          'vco2.scale': '8',
          'vco2.pitch': -0.1,
          'mix.vco1': 8,
          'mix.vco2': 6.5,
        },
        notes: {
          'vco1.scale':
            'VCO is voltage-controlled oscillator. The saw has every harmonic, and 16′ puts it an octave below the key played, in bass range.',
          'vco2.scale':
            'on this synth the same footage means the same pitch on both oscillators, so 8′ here is an octave above Oscillator 1. The square is hollow and solid.',
          'vco2.pitch':
            'a slight flat offset so the two drift against each other instead of locking.',
          'mix.vco2':
            'the saw leads. Turn the square down and the bass gets thinner but more defined.',
        },
        listen: 'mute VCO2 LEVEL and bring it back. The note gains a firmer, hollow middle.',
      },
      {
        title: 'Close the low-pass part way',
        module: 'filter',
        why: 'This is the resting tone between the envelope’s flicks: dark and round.',
        set: {
          'lpf.cutoff': 3.6,
          'lpf.peak': 4.4,
          'lpf.type': '1',
          'hpf.cutoff': 0,
          'hpf.peak': 0,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass removes what is above the cutoff, so at 232 Hz the bass is mostly body. Raise it and the quack turns into a buzz.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance, a boost at the cutoff. A moderate amount gives the coming sweep a vocal edge without screaming; past about 7 the low end starts to disappear.',
          'lpf.type':
            'the rounder of the two circuits, covering both filters. It keeps the bass warm rather than harsh.',
          'hpf.peak': 'the high-pass is fully out of the way, so none of the low end is lost.',
        },
        listen: 'a muffled, round bass note. The front edge comes in the next step.',
      },
      {
        title: 'Flick it open',
        module: 'env',
        why: 'Envelope 2 now flicks the filter open at the start of every note and lets it close again. That quick flick is the rubbery quack. EG2/EXT (low-pass) 5.4.',
        set: {
          'lpmod.eg2': 5.4,
          'eg2.attack': 0,
          'eg2.decay': 4.6,
          'eg2.sustain': 3,
          'eg2.release': 2.2,
          'eg2.hold': 0,
        },
        notes: {
          'lpmod.eg2':
            'EG2 is envelope generator 2. This knob sets how far it opens the low-pass above 232 Hz: lower for a smooth dub bass, higher for a sharper funk bass.',
          'eg2.hold':
            'the filter opens instantly and starts closing at once, so the quack sits right on the beat.',
          'eg2.sustain':
            'the filter closes over about a fifth of a second to a low level. The same envelope drives the amplifier, so held notes also settle quieter.',
          'eg2.release': 'notes stop quickly after you let go.',
        },
        listen:
          'a soft “wow” on the front of each note. Sweep DECAY while playing a line to hear the bounce get shorter or longer.',
      },
      {
        title: 'Keep it tight',
        module: 'amp',
        why: 'The shape is done; this step makes sure notes neither slide nor run into each other, which keeps a bassline funky rather than muddy.',
        set: {
          'porta.time': 0,
          'out.volume': 8.5,
        },
        notes: {
          'porta.time':
            'no glide, so every note jumps straight to pitch and the quack lands in time.',
          'out.volume': 'the overall output level.',
        },
        listen:
          'the gaps in a syncopated line, kept clean by the 150 ms release. Raise RELEASE to about 5 and the notes blur into each other.',
      },
    ],
    context: {
      'lpf.cutoff':
        'How dark the bass sits between flicks. Raise it and the quack turns into a buzz.',
      'lpmod.eg2':
        'The size of the quack. Lower for a smooth dub bass, higher for a sharper funk bass.',
      'eg2.decay': 'How long the quack lasts. Around a fifth of a second is the sweet spot.',
      'lpf.peak': 'Adds the vocal edge. Past about 7 the low end starts to disappear.',
      'mix.vco2':
        'The octave-up square is the weight. Turn it down and the bass gets thinner but more defined.',
    },
    tweaks: [
      {
        id: 'eg2.decay',
        try: 'Move between 1.5 and 5',
        hear: 'Short is a percussive pluck; long turns each note into a slow opening sweep.',
      },
      {
        id: 'porta.time',
        try: 'Raise to 2',
        hear: 'Notes slide into each other — a lazier, more slurred groove.',
      },
      {
        id: 'lpf.type',
        try: 'Switch to FILTER 2',
        hear: 'Harder and dirtier. The same patch moves from house towards techno.',
      },
    ],
  },
  {
    id: 'wobble-bass',
    name: 'Wobble Bass',
    ref: 'One held bass note growling open and shut in tempo, the wobble of late-2000s dubstep',
    artist: 'Classic technique',
    tags: ['bass', 'dubstep', '00s'],
    level: 1,
    blurb: 'A heavy bass note that opens and closes in time, all by itself.',
    how: 'The modulation generator is sent to the low-pass cutoff instead of to pitch. At a few cycles a second the filter opens and shuts repeatedly while you hold one note, and high resonance makes each pass across the cutoff growl. The WAVE FORM knob decides whether the wobble is smooth or jerky.',
    bpm: 140,
    riff: [
      [0, 33, 1.9],
      [2, 36, 1.9],
      [4, 31, 1.9],
      [6, 34, 1.9],
    ],
    steps: [
      {
        title: 'A thick low pair',
        module: 'osc',
        why: 'Two sawtooths low down fill out the bottom. They sit an octave apart, and the upper one is tuned a little sharp so the pair beats and the note never sounds still. Reverse saw on both: VCO is voltage-controlled oscillator. Saws have every harmonic, which gives the filter something to sweep past.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '32',
          'vco2.wave': 'rsaw',
          'vco2.scale': '16',
          'vco2.pitch': 0.25,
          'mix.vco1': 8,
          'mix.vco2': 7,
        },
        notes: {
          'vco2.scale':
            'Korg’s octave switch in organ-pipe feet. 32′ on Oscillator 1 is two octaves below the key played; 16′ on Oscillator 2 is one octave below.',
          'vco2.pitch':
            'Oscillator 2 sits slightly sharp of the octave, which gives a rough, fast beat.',
          'mix.vco2': 'both in almost equally.',
        },
        listen: 'a deep, grinding low note with some movement in it.',
      },
      {
        title: 'Low cutoff, high resonance',
        module: 'filter',
        why: 'The wobble will be the cutoff sweeping past the harmonics, so the filter starts low, with plenty of resonance to exaggerate each pass.',
        set: {
          'lpf.cutoff': 3,
          'lpf.peak': 7.4,
          'lpf.type': '2',
          'hpf.cutoff': 0,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass removes what is above the cutoff. This is the bottom of the sweep, how dark it gets at the closed end.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance, a boost at the cutoff. This high, each pass across the harmonics growls; that is what turns a filter sweep into a wobble.',
          'lpf.type':
            'the harder of the two circuits, covering both filters. It distorts sooner and adds grit.',
          'hpf.cutoff': 'the high-pass is out of the way, so the sub stays.',
        },
        listen:
          'a dark note with a whistle on top. Sweep CUTOFF by hand; that is the movement the last step automates.',
      },
      {
        title: 'Hold the note open',
        module: 'amp',
        why: 'Envelope 2 opens the amplifier. Full sustain keeps the note at a steady level while held, so the filter does all the moving.',
        set: {
          'eg2.attack': 0.5,
          'eg2.decay': 6,
          'eg2.sustain': 10,
          'eg2.release': 2.4,
          'out.volume': 8.5,
        },
        notes: {
          'eg2.attack': 'nearly instant, with the click just softened.',
          'eg2.sustain': 'no drop at all while the key is down.',
          'eg2.release': 'a short tail so notes stop cleanly.',
          'out.volume': 'the overall output.',
        },
        listen:
          'an unchanging held note. EG2/EXT is still at 0, so the envelope does not touch the filter.',
      },
      {
        title: 'Send the modulation generator to the cutoff',
        module: 'mod',
        why: 'The modulation generator goes to the low-pass cutoff instead of to pitch. The filter now opens and shuts about twice a second while you hold one note: the wobble.',
        set: {
          'mg.wave': 5,
          'mg.freq': 5.6,
          'lpmod.mg': 5.4,
        },
        notes: {
          'mg.wave':
            'MG is the modulation generator, Korg’s name for an LFO (low-frequency oscillator). At the centre it is a triangle, a smooth sweep up and down. Turn it to either end for a sawtooth that ramps and snaps back.',
          'mg.freq': 'the wobble speed. Match it to the track by ear.',
          'lpmod.mg':
            'the wobble depth, how far the cutoff travels. Too little is a tremble; too much sounds like a siren.',
        },
        listen:
          'hold a low note and the growl opens and closes on its own. Turn FREQUENCY while holding to hear the wobble go from half-time to fast.',
      },
    ],
    context: {
      'mg.freq': 'The speed of the wobble. Match it to the track by ear.',
      'lpmod.mg':
        'How far the filter travels on each wobble. Too little and it is a tremble; too much and it sounds like a siren.',
      'lpf.peak': 'The growl. This is what turns a filter sweep into a wobble.',
      'mg.wave':
        'At the centre the wobble is a smooth triangle. Turned to either end it becomes a sawtooth, so the filter ramps and then snaps back.',
      'lpf.cutoff': 'The bottom of the sweep — how dark it gets at the closed end.',
    },
    tweaks: [
      {
        id: 'mg.wave',
        try: 'Turn fully clockwise',
        hear: 'The smooth wobble becomes a ramp that resets sharply — more aggressive, more rhythmic.',
      },
      {
        id: 'mg.freq',
        try: 'Push to 8',
        hear: 'The wobble speeds past rhythm into a buzzing growl on the note itself.',
      },
      {
        id: 'hpf.cutoff',
        try: 'Raise to 3 with PEAK at 5',
        hear: 'The bass thins into a mid-range talking sound — the two filters chasing each other.',
      },
    ],
  },
  {
    id: 'filter-kick',
    name: 'Filter Kick Drum',
    ref: 'A deep kick made from the filter alone, its pitch dropping fast, as 1980s electro and 1990s techno used',
    artist: 'Classic technique',
    tags: ['perc', 'techno', '80s'],
    level: 2,
    blurb: 'A deep kick drum made from the filter alone, with no oscillators at all.',
    how: 'Wind PEAK up until the low-pass whistles on its own: the filter has become an oscillator, and the cutoff is its pitch. A fast envelope on the cutoff drops that pitch sharply at the start of each hit, and a fast envelope on the amplifier cuts it short. That pitch drop is what the ear reads as a drum.',
    bpm: 126,
    riff: [
      [0, 36, 0.3],
      [1, 36, 0.3],
      [2, 36, 0.3],
      [2.5, 36, 0.3],
      [3, 36, 0.3],
    ],
    steps: [
      {
        title: 'Almost nothing in the mixer',
        module: 'mixer',
        why: 'The filter is going to make this sound itself, so the mixer is almost empty. A whisper of triangle stays in so each hit has something to strike the filter with: from cold, a resonant filter takes a moment to get going, and the first kick would be missing.',
        set: {
          'mix.vco1': 3.5,
          'mix.vco2': 0,
          'vco1.wave': 'tri',
          'vco1.scale': '32',
          'vco2.wave': 'rsaw',
        },
        notes: {
          'vco1.scale':
            'VCO is voltage-controlled oscillator. A triangle has very few harmonics, and 32′, two octaves below the key, keeps it low and out of the way.',
          'mix.vco2':
            'just enough of Oscillator 1 to kick the filter. Turn it up and you hear the note as well as the drum. Oscillator 2 is off, its switch back on reverse saw.',
        },
        listen: 'a quiet, soft low tone. The drum appears in the next two steps.',
      },
      {
        title: 'Make the filter sing',
        module: 'filter',
        why: 'With PEAK near maximum the low-pass filter rings on its own at the cutoff frequency: the filter has become an oscillator, and the cutoff is its pitch.',
        set: {
          'lpf.cutoff': 2.4,
          'lpf.peak': 9.8,
          'lpf.type': '1',
          'hpf.cutoff': 0,
          'hpf.peak': 0,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass normally removes what is above the cutoff. Ringing, it is now the pitch of the drum: lower for a deeper kick, higher for a tom.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance, a boost at the cutoff. Anything below about 9 and the filter stops ringing, so the drum disappears. This is the sound source.',
          'lpf.type':
            'the smoother of the two circuits, covering both filters, so the tone stays round rather than distorted.',
          'hpf.peak': 'the high-pass is fully open so none of the low end is lost.',
        },
        listen:
          'hold a key and a steady, deep hum rings under the triangle. It is the filter itself.',
      },
      {
        title: 'Drop the pitch on every hit',
        module: 'env',
        why: 'Envelope 2 pushes the cutoff up sharply on every hit and lets it fall back. Because the cutoff is the pitch, that is a pitch drop, and the ear reads a fast pitch drop as the click and thump of a kick. EG2/EXT (low-pass) 3.8.',
        set: {
          'lpmod.eg2': 3.8,
          'eg2.attack': 0,
          'eg2.decay': 5,
          'eg2.sustain': 0,
          'eg2.hold': 0,
        },
        notes: {
          'lpmod.eg2':
            'EG2 is envelope generator 2. This knob is the size of the drop: a little gives a soft thud; a lot gives a hard electro click.',
          'eg2.hold': 'the cutoff jumps up the instant you play and starts falling straight away.',
          'eg2.decay': 'the length of the hit. Longer turns the kick into a tom or a bass note.',
          'eg2.sustain':
            'envelope 2 also opens the VCA (voltage-controlled amplifier), so with nothing sustained every hit dies away by itself, however long you hold the key.',
        },
        listen:
          'the hum is gone, replaced by a “boom” with a click at the front. Sweep EG2/EXT while tapping a key.',
      },
      {
        title: 'Cut it short',
        module: 'amp',
        why: 'The last step sets the tail after you let go and the overall level. Most of the length already comes from the decay, so this is a tidy-up.',
        set: {
          'eg2.release': 2,
          'out.volume': 9,
        },
        notes: {
          'eg2.release':
            'if you let go during the hit, it still fades over about a seventh of a second rather than cutting off with a click.',
          'out.volume': 'the overall output. A kick needs level to hit.',
        },
        listen:
          'tap a steady four-to-the-floor on one low key. Every hit is identical. Try the low-pass CUTOFF at 3.5 for a tom.',
      },
    ],
    context: {
      'lpf.peak':
        'Anything below about 9 and the filter stops ringing, so the drum disappears. This is the sound source.',
      'mix.vco1':
        'Just enough oscillator to strike the filter on each hit. Turn it up and you hear the note as well as the drum.',
      'lpf.cutoff': 'The pitch of the drum. Lower for a deeper kick, higher for a tom.',
      'lpmod.eg2':
        'The size of the pitch drop. A little gives a soft thud; a lot gives a hard electro click.',
      'eg2.decay': 'The length of the hit. Longer turns the kick into a tom or a bass note.',
    },
    tweaks: [
      {
        id: 'lpf.cutoff',
        try: 'Raise to 6',
        hear: 'The kick becomes a tom. Try playing a pattern up and down the keyboard.',
      },
      {
        id: 'eg2.decay',
        try: 'Raise to 6',
        hear: 'A long booming 808-style kick with a tail.',
      },
      {
        id: 'mix.vco1',
        try: 'Raise to 5',
        hear: 'The oscillator comes through under the thump — a bass note with a kick on the front of it.',
      },
    ],
  },
  {
    id: 'noise-snare',
    name: 'Noise Snare',
    ref: 'A short, bright crack of filtered noise, the snare of early drum machines and electro',
    artist: 'Classic technique',
    tags: ['perc', 'electro', '80s'],
    level: 1,
    blurb: 'A short, bright crack of filtered noise.',
    how: 'A snare drum is mostly noise with a little pitch underneath. The waveform switch puts the noise generator where Oscillator 1 was, the high-pass takes the weight out so it cracks rather than thumps, and envelope 2 is set short so the whole thing is over in about a fifth of a second.',
    bpm: 120,
    riff: [
      [0, 60, 0.2],
      [1, 60, 0.2],
      [2, 60, 0.2],
      [2.5, 60, 0.2],
      [3, 60, 0.2],
      [3.75, 60, 0.2],
    ],
    steps: [
      {
        title: 'Noise instead of an oscillator',
        module: 'osc',
        why: 'A snare is mostly noise with a little pitch under it. The fourth waveform position swaps Oscillator 1 for the noise generator, which is the raw material.',
        set: {
          'vco1.wave': 'noise',
          'mix.vco1': 9,
          'mix.vco2': 0,
        },
        notes: {
          'vco1.wave':
            'VCO is voltage-controlled oscillator, but in this position there is no oscillator, only noise, every frequency at once.',
          'mix.vco1': 'now the noise level, set high.',
          'mix.vco2': 'Oscillator 2 stays off, so there is no pitched note.',
        },
        listen:
          'a steady hiss while the key is held. The envelope that turns it into a hit comes last.',
      },
      {
        title: 'Take the weight out',
        module: 'filter',
        why: 'A snare lives in the upper middle. The two filters trim the noise from both ends, so it cracks rather than thumps or hisses.',
        set: {
          'hpf.cutoff': 4.6,
          'hpf.peak': 3.2,
          'lpf.cutoff': 8,
          'lpf.peak': 2.6,
          'lpf.type': '2',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass removes everything below 288 Hz, taking out the rumble. Lower is a deep, wet snare; higher a tight rimshot. PEAK, Korg’s word for resonance, gives it a pitch of its own so it cuts through.',
          'lpf.peak':
            'the low-pass takes the very top off, so it is a crack rather than a hiss. This is how bright the crack is.',
          'lpf.type':
            'the harder of the two circuits, covering both filters, for a slightly rougher edge.',
        },
        listen: 'the hiss narrowing into a brighter, papery band with a faint ring in it.',
      },
      {
        title: 'Make it a hit, not a note',
        module: 'env',
        why: 'Envelope 2 opens the amplifier, and here it is set as short as a drum: every press gives the same burst however long you hold the key.',
        set: {
          'eg2.attack': 0,
          'eg2.decay': 4.4,
          'eg2.sustain': 0,
          'eg2.release': 1.6,
          'eg2.hold': 0,
          'out.volume': 9,
        },
        notes: {
          'eg2.hold':
            'EG2, envelope generator 2, jumps straight to full. That instant start is the crack.',
          'eg2.sustain':
            'the burst dies away in under a fifth of a second. Longer becomes a cymbal or a hi-hat wash.',
          'eg2.release': 'a short tail if you let go early.',
          'out.volume': 'the overall output.',
        },
        listen:
          'a short crack on every tap. Play it on the off-beats against the filter kick for a basic electro pattern.',
      },
    ],
    context: {
      'hpf.cutoff': 'How thin the snare is. Low is a deep, wet snare; high is a tight rimshot.',
      'eg2.decay': 'The length of the hit. Longer becomes a cymbal or a hi-hat wash.',
      'lpf.cutoff': 'How bright the crack is.',
      'hpf.peak':
        'A little resonance gives the snare a pitch of its own, which helps it cut through.',
    },
    tweaks: [
      {
        id: 'eg2.decay',
        try: 'Raise to 6.5',
        hear: 'A cymbal or open hi-hat instead of a snare.',
      },
      {
        id: 'hpf.cutoff',
        try: 'Drop to 2',
        hear: 'A fatter, deeper hit — closer to a tom than a snare.',
      },
      {
        id: 'lpf.peak',
        try: 'Raise to 8',
        hear: 'The noise takes on a pitch, moving it towards a metallic ting.',
      },
    ],
  },
  {
    id: 'laser-zap',
    name: 'Laser Zap',
    ref: 'A whistle that falls out of the top of the keyboard: the zap of 1970s and 1980s arcade machines',
    artist: 'Classic technique',
    tags: ['fx', 'games', '70s'],
    level: 1,
    blurb: 'A falling whistle that drops out of the top of the keyboard.',
    how: 'Envelope 1 is wired to oscillator pitch. Set it to snap up instantly and fall back slowly, wind the EG1/EXT knob a long way up, and every note starts far above where you played it and slides down. A simple tone works best — the point is the movement, not the timbre.',
    bpm: 110,
    riff: [
      [0, 72, 0.5],
      [1, 72, 0.5],
      [2.5, 76, 0.5],
      [3.5, 69, 0.5],
    ],
    steps: [
      {
        title: 'One plain oscillator',
        module: 'osc',
        why: 'A simple tone works best here: the point is the pitch movement, not the timbre.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 4,
          'vco1.scale': '8',
          'mix.vco1': 8,
          'mix.vco2': 0,
        },
        notes: {
          'vco1.pw':
            'VCO is voltage-controlled oscillator. PW is pulse width, from a hollow square near 0 to thin and nasal towards 10. At 4 it is bright enough to follow as it falls without being harsh.',
          'vco1.scale':
            'Korg’s octave switch in organ-pipe feet; 8′ is the pitch of the key you play.',
          'mix.vco2': 'one oscillator only, so the fall is one clear line.',
        },
        listen: 'a plain, buzzy note.',
      },
      {
        title: 'Leave the filter open',
        module: 'filter',
        why: 'Nothing should get in the way of the pitch drop, so both filters are left mostly out of the way.',
        set: {
          'lpf.cutoff': 8,
          'lpf.peak': 2.4,
          'hpf.cutoff': 1.5,
        },
        notes: {
          'lpf.peak':
            'the low-pass removes what is above the cutoff. This high, the pulse comes through bright, even when the pitch is far up. A little PEAK, Korg’s word for resonance, adds some edge.',
          'hpf.cutoff': 'the high-pass removes only the lowest rumble.',
        },
        listen: 'the note a little brighter and harder than before.',
      },
      {
        title: 'Set envelope 1 to fall',
        module: 'env',
        why: 'Envelope 1 is the simpler of the two envelopes and is wired to oscillator pitch. It rises, holds while the key is down, and falls when you let go. Here it is set to jump up at once and fall back fairly slowly.',
        set: {
          'eg1.delay': 0,
          'eg1.attack': 0,
          'eg1.release': 4,
        },
        notes: {
          'eg1.delay':
            'EG1, envelope generator 1, starts the moment you press a key, with no wait.',
          'eg1.attack':
            'it reaches the top at once, so the pitch will jump to its peak instantly. Raise it for a rise-then-fall instead.',
          'eg1.release':
            'how fast it falls after you let go. Quick is an arcade laser; slow is a falling bomb.',
        },
        listen: 'no change yet; the depth knob is still at 0.',
      },
      {
        title: 'Wind the pitch depth up',
        module: 'mod',
        why: 'The EG1/EXT knob in the frequency modulation section sets how far envelope 1 moves the pitch of both oscillators. Wound up high, every note starts far above where you played it.',
        set: {
          'fmod.eg1': 7.6,
        },
        notes: {
          'fmod.eg1':
            'how far above the played note the zap starts. This is the main control. High settings take it well off the top of the keyboard.',
        },
        listen:
          'tap a key briefly. The note starts as a high whistle and falls as you let go. Hold a key instead and it stays up there, because envelope 1 holds until release.',
      },
      {
        title: 'Short notes',
        module: 'amp',
        why: 'The amplifier envelope is set so the sound ends while the pitch is still falling. It never settles on a note, which is what makes it read as a zap rather than a bend.',
        set: {
          'eg2.attack': 0,
          'eg2.decay': 5.2,
          'eg2.sustain': 0,
          'eg2.release': 2.2,
          'out.volume': 8.5,
        },
        notes: {
          'eg2.attack':
            'EG2, envelope generator 2, opens the VCA (voltage-controlled amplifier) at once.',
          'eg2.sustain':
            'the sound fades out over about a third of a second, even if you hold the key.',
          'eg2.release': 'a quick tail after you let go.',
          'out.volume': 'the overall output.',
        },
        listen:
          'short taps. Each one is a falling “pew” that is gone before it lands. Raise DECAY and you hear the pitch settle, which turns the zap into a bend.',
      },
    ],
    context: {
      'fmod.eg1': 'How far above the played note the zap starts. This is the main control.',
      'eg1.release': 'How fast it falls. Quick is an arcade laser; slow is a falling bomb.',
      'eg2.decay': 'How long the whole sound lasts. It should end before the pitch settles.',
      'eg1.attack':
        'At 0 the pitch is at the top instantly. Raise it and you get a rise-then-fall instead.',
    },
    tweaks: [
      {
        id: 'eg1.attack',
        try: 'Raise to 3',
        hear: 'The pitch sweeps up before it falls — a rising whistle rather than a drop.',
      },
      {
        id: 'eg1.delay',
        try: 'Raise to 4',
        hear: 'The note sits still on its own pitch, then leaps up part way through before it fades.',
      },
      {
        id: 'lpf.peak',
        try: 'Push to 9 and drop the cutoff to 4',
        hear: 'The resonance whistles along with the drop, adding a second falling tone.',
      },
    ],
  },
  {
    id: 'vocal-pad',
    name: 'Vocal Band Pad',
    ref: 'A slow, breathy pad with a voice-like hump in the middle, for 1970s library and TV music',
    artist: 'Classic technique',
    tags: ['pad', 'ambient', '70s'],
    level: 2,
    blurb: 'A slow, breathy pad with a voice-like formant in the middle.',
    how: 'Two resonant filters closed in on each other leave a narrow band, and a resonant peak at each edge of that band behaves like the formants in a human voice. A slow attack and release make it a pad; a slow sweep of the high-pass makes the vowel change as the note holds.',
    bpm: 52,
    riff: [
      [0, 52, 3.8],
      [0, 59, 3.8],
      [0, 64, 3.8],
      [4, 55, 3.8],
      [4, 62, 3.8],
      [4, 67, 3.8],
    ],
    steps: [
      {
        title: 'Two detuned sawtooths',
        module: 'osc',
        why: 'Two sawtooths give the filters every harmonic to shape, and a slight detune gives the slow drift a pad wants.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0.18,
          'mix.vco1': 7.5,
          'mix.vco2': 7,
        },
        notes: {
          'vco2.scale':
            'VCO is voltage-controlled oscillator. A sawtooth has every harmonic. 8′ on both is the same octave, the pitch of the key played.',
          'vco2.pitch':
            'Oscillator 2 sits a little sharp, so the pair beats and swirls on a held chord or note.',
          'mix.vco2': 'both in almost equally, for the widest effect.',
        },
        listen: 'a bright, moving buzz. The filters will turn it into a voice.',
      },
      {
        title: 'Close the two filters in',
        module: 'filter',
        why: 'The two filters close in on each other and leave a narrow band. A resonant peak at each edge behaves like the formants in a human voice, which is where the vocal quality comes from.',
        set: {
          'hpf.cutoff': 4,
          'hpf.peak': 6.2,
          'lpf.cutoff': 6,
          'lpf.peak': 5.8,
          'lpf.type': '1',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass takes away everything below 190 Hz. This is the lower formant: around 3 sounds like “aw”, around 5 like “ee”. PEAK is Korg’s word for resonance; too much and the pad honks.',
          'lpf.peak':
            'the low-pass takes the top off above 1.2 kHz. This is the upper formant. Bring the two cutoffs closer for a narrower, more nasal voice.',
          'lpf.type': 'the smoother circuit, covering both filters, which suits a pad.',
        },
        listen:
          'the buzz turning into a hollow “ah”. Move the high-pass CUTOFF between 3 and 5 to change the vowel.',
      },
      {
        title: 'Slow in, slow out',
        module: 'amp',
        why: 'A long attack and a long release is most of what makes a pad a pad. Envelope 2 opens the amplifier, so these settings decide how each chord arrives and leaves.',
        set: {
          'eg2.attack': 6,
          'eg2.hold': 3,
          'eg2.decay': 6.5,
          'eg2.sustain': 8,
          'eg2.release': 7,
          'out.volume': 8.5,
        },
        notes: {
          'eg2.attack': 'EG2, envelope generator 2, fades each note in over about half a second.',
          'eg2.hold': 'keeps the envelope at full for a moment before the decay begins.',
          'eg2.sustain': 'a gentle settle to a level that stays full while held.',
          'eg2.release': 'chords fade out over nearly three seconds, so changes overlap.',
          'out.volume': 'the overall output.',
        },
        listen:
          'notes swelling in and trailing away. Play a slow line and hear each note blend into the next.',
      },
      {
        title: 'Let the vowel move',
        module: 'mod',
        why: 'A very slow modulation generator moves the lower formant, so the vowel changes while the note holds.',
        set: {
          'mg.wave': 5,
          'mg.freq': 0.9,
          'hpmod.mg': 2.6,
          'lpmod.mg': 1.2,
        },
        notes: {
          'mg.wave':
            'MG is the modulation generator, Korg’s name for an LFO (low-frequency oscillator), a slow wave that moves other controls. A triangle rises and falls evenly.',
          'mg.freq': 'about one cycle every six seconds. Keep it well under one cycle a second.',
          'hpmod.mg':
            'how far the MG moves the lower formant, the main source of the vowel change.',
          'lpmod.mg': 'a smaller move on the upper formant, so the band shifts as a whole.',
        },
        listen: 'hold a note for ten seconds. The vowel slides from “aw” towards “ee” and back.',
      },
    ],
    context: {
      'hpf.cutoff':
        'The lower formant. Moving it changes the vowel — around 3 sounds like "aw", around 5 like "ee".',
      'lpf.cutoff':
        'The upper formant. Bring the two closer together for a narrower, more nasal voice.',
      'hpf.peak': 'How strongly the lower formant sings. Too much and the pad honks.',
      'eg2.attack': 'How slowly the chord arrives.',
      'mg.freq': 'How slowly the vowel drifts. Keep it well under one cycle a second.',
    },
    tweaks: [
      {
        id: 'hpf.cutoff',
        try: 'Sweep between 2 and 6 while a chord holds',
        hear: 'The pad moves through a set of vowels. This is the sound two filters make that one cannot.',
      },
      {
        id: 'vco2.pitch',
        try: 'Raise to 0.4',
        hear: 'Wider detune, faster beating — a bigger, more washed-out pad.',
      },
      {
        id: 'lpf.peak',
        try: 'Drop to 2',
        hear: 'The formant softens and the pad turns into a plain warm string sound.',
      },
    ],
  },
  {
    id: 'fifth-stab',
    name: 'Hollow Fifth Stab',
    ref: 'A short, hollow stab with a fifth built in, so one finger plays a Detroit techno chord',
    artist: 'Classic technique',
    tags: ['keys', 'techno', '90s'],
    level: 1,
    blurb: 'A short, hollow stab with a fifth built into the sound.',
    how: 'Tuning Oscillator 2 a fifth above Oscillator 1 means a single key plays an interval, so a one-finger line sounds like a chord. Oscillator 2 is a square wave, which is hollow because it has no even harmonics, and Oscillator 1 a pulse. A short envelope on both filter and amplifier makes it a stab rather than a held note.',
    bpm: 130,
    riff: [
      [0, 52, 0.35],
      [0.75, 52, 0.35],
      [2, 57, 0.35],
      [2.75, 55, 0.35],
      [4, 52, 0.35],
      [5.5, 59, 0.35],
      [6, 57, 0.7],
    ],
    steps: [
      {
        title: 'Tune a fifth into the sound',
        module: 'osc',
        why: 'Tuning Oscillator 2 a fifth above Oscillator 1 builds an interval into every key, so a one-finger line sounds like a chord. Hollow waves give it the classic organ-like stab.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 5,
          'vco1.scale': '8',
          'vco2.wave': 'sq',
          'vco2.scale': '8',
          'vco2.pitch': 2.9,
          'mix.vco1': 8,
          'mix.vco2': 6.5,
        },
        notes: {
          'vco1.pw':
            'VCO is voltage-controlled oscillator. PW is pulse width: near 0 a hollow square, towards 10 thin and reedy. 5 is in between; narrower makes the stab thinner.',
          'vco2.scale':
            'a square is hollow because it has no even harmonics. Same footage means same octave on both.',
          'vco2.pitch':
            'the PITCH knob moves Oscillator 2 about an octave either way, so near 2.9 is a fifth. Near 4.9 is an octave; small values just detune.',
          'mix.vco2': 'the root leads and the fifth sits slightly under it.',
        },
        listen:
          'every key sounds a two-note chord. Set PITCH to 0 and it collapses back into one note.',
      },
      {
        title: 'Thin it out from below',
        module: 'filter',
        why: 'A little high-pass keeps the stab out of the way of a bassline, and the low-pass sits open enough for the hollow tone to read.',
        set: {
          'hpf.cutoff': 2.8,
          'hpf.peak': 2,
          'lpf.cutoff': 6.4,
          'lpf.peak': 4.8,
          'lpf.type': '2',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass removes what is below 83 Hz, leaving room underneath for the bass. PEAK is Korg’s word for resonance, here just a touch.',
          'lpf.peak':
            'the low-pass removes what is above 1.6 kHz. Moderate resonance gives the stab a slight bark.',
          'lpf.type': 'the harder of the two circuits, covering both filters, for a bit more bite.',
        },
        listen: 'a less boomy chord on low keys, with a firmer middle.',
      },
      {
        title: 'Stab it',
        module: 'env',
        why: 'Envelope 2 shapes both brightness and loudness here: every press is a short, bright hit that closes at once. EG2/EXT (low-pass) 4.',
        set: {
          'lpmod.eg2': 4,
          'eg2.attack': 0,
          'eg2.decay': 5,
          'eg2.sustain': 0,
          'eg2.release': 2.2,
          'eg2.hold': 0,
          'out.volume': 8.5,
        },
        notes: {
          'lpmod.eg2':
            'EG2 is envelope generator 2. This is the brightness flick at the front of each stab.',
          'eg2.hold': 'the stab hits instantly with no pause at the top.',
          'eg2.sustain':
            'it rings for under a third of a second and dies away even if you hold. Short keeps it percussive.',
          'eg2.release': 'a quick tail if you let go early.',
          'out.volume': 'the overall output.',
        },
        listen:
          'a stabbing off-beat chord. Play a syncopated one-finger pattern and lengthen DECAY to hear it turn into a pad.',
      },
    ],
    context: {
      'vco2.pitch':
        'The interval built into every note. Near 2.9 is a fifth; near 4.9 is an octave; small values just detune.',
      'lpmod.eg2': 'The brightness flick at the front of each stab.',
      'eg2.decay': 'How long the stab rings. Short keeps it percussive.',
      'hpf.cutoff': 'How much room is left underneath for a bassline.',
      'vco1.pw': 'Narrower pulse makes the stab thinner and more reedy.',
    },
    tweaks: [
      {
        id: 'vco2.pitch',
        try: 'Set to 1.25 (a minor third)',
        hear: 'The stab turns minor and darker without touching the keyboard.',
      },
      {
        id: 'eg2.decay',
        try: 'Raise to 7 with sustain at 6',
        hear: 'A held organ chord instead of a stab.',
      },
      {
        id: 'vco1.pw',
        try: 'Turn to 9',
        hear: 'A thin, nasal, almost oboe-like stab that cuts through a mix.',
      },
    ],
  },
  {
    id: 'sh-melody',
    name: 'Stepped Bass Sequence',
    ref: 'A pattern that wanders over a held root by itself, Tangerine Dream’s sequencer albums on one key',
    artist: 'Tangerine Dream',
    tags: ['seq', 'ambient', '70s'],
    level: 3,
    blurb: 'A running pattern that plays itself from one held key.',
    how: 'Three cables. The modulation generator’s pulse output clocks the sample and hold, the sample and hold reads noise and sends random voltages to Oscillator 2 only, and the same clock retriggers envelope 1. Oscillator 1 holds the root while Oscillator 2 wanders, which is why the result sounds like a pattern rather than noise.',
    bpm: 96,
    riff: [[0, 36, 7.8]],
    steps: [
      {
        title: 'A root and a wanderer',
        module: 'osc',
        why: 'Oscillator 1 will hold the note you play, and Oscillator 2 will be the one moved around by the sample and hold later. That split is why the result sounds like a pattern rather than noise. Reverse saw on both: VCO is voltage-controlled oscillator. Saws have every harmonic, so both parts read through the filter.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '16',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0,
          'mix.vco1': 6.5,
          'mix.vco2': 7.5,
        },
        notes: {
          'vco2.scale':
            'Korg’s octave switch in organ-pipe feet. Oscillator 1 is an octave below the key as the root; Oscillator 2 sits an octave above it.',
          'vco2.pitch': 'Oscillator 2 in tune for now.',
          'mix.vco2': 'the wanderer is a little louder than the root so its steps stand out.',
        },
        listen: 'a plain octave pair on a held note.',
      },
      {
        title: 'Filter with a ping',
        module: 'filter',
        why: 'A moderate cutoff and enough resonance that each new step pings as it arrives.',
        set: {
          'lpf.cutoff': 5,
          'lpf.peak': 6,
          'lpf.type': '1',
          'hpf.cutoff': 0.5,
        },
        notes: {
          'lpf.cutoff': 'the low-pass removes what is above 600 Hz, rounding off the saws.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance. This is how much each step will ping as it lands.',
          'lpf.type': 'the smoother of the two circuits, covering both filters.',
          'hpf.cutoff': 'the high-pass is practically out of the way.',
        },
        listen: 'a darker octave pair with a slight ring.',
      },
      {
        title: 'Hold the note',
        module: 'amp',
        why: 'Envelope 2 opens the amplifier. Full sustain means a single held key keeps the sequence running.',
        set: {
          'eg2.attack': 0,
          'eg2.decay': 5,
          'eg2.sustain': 10,
          'eg2.release': 2.5,
          'out.volume': 8.5,
        },
        notes: {
          'eg2.attack': 'EG2, envelope generator 2, reaches full at once.',
          'eg2.sustain': 'at full sustain the level simply stays up while held.',
          'eg2.release': 'a short tail after you let go.',
          'out.volume': 'the overall output.',
        },
        listen: 'a steady note. The pattern comes in the next steps.',
      },
      {
        title: 'Clock the sample and hold',
        module: 'util',
        why: 'The modulation generator’s pulse output becomes the clock for the sample and hold, so its FREQUENCY knob is now the tempo of the sequence. Cable MG OUT (pulse) → CLOCK: the pulse output only swings one way, a clean clock. CLOCK tells the S&H (sample and hold) when to take a new reading and hold it.',
        set: {
          'mg.freq': 6.8,
          'mg.wave': 5,
        },
        notes: {
          'mg.freq':
            'MG is the modulation generator, Korg’s name for an LFO (low-frequency oscillator). Just under four steps a second.',
          'mg.wave':
            'at the centre the pulse output is an even square, so the steps are evenly spaced.',
        },
        cables: [['j.mgPulse', 'j.shClock']],
        listen: 'nothing new yet. The sample and hold is ticking, but its output is not connected.',
      },
      {
        title: 'Send the steps to Oscillator 2 only',
        module: 'mod',
        why: 'The random steps go to Oscillator 2 only. The root stays put and only the upper oscillator moves, which keeps the pattern anchored to the note you hold. Cable S&H OUT → VCO 2 CV IN: the sample and hold reads noise when nothing is in S&H IN, so each step is a random voltage. VCO 2 CV IN is the pitch CV (control voltage) input for Oscillator 2 alone. VCO 1+2 CV IN would move both and lose the anchor.',
        cables: [['j.shOut', 'j.vco2Cv']],
        listen:
          'the upper line jumping to a new pitch about four times a second over a steady root. Change key and the whole pattern moves with you.',
      },
      {
        title: 'Retrigger envelope 1 on every step',
        module: 'env',
        why: 'The same clock now fires envelope 1 on every step. A small amount of it on pitch gives each step a blip, so you hear the rhythm arrive. Cable MG OUT (pulse) → EG1 TRIG IN: fires envelope 1 in time with the clock rather than the keyboard.',
        set: {
          'eg1.attack': 0,
          'eg1.release': 1.5,
          'fmod.eg1': 1.2,
        },
        notes: {
          'eg1.release':
            'EG1 is envelope generator 1. It jumps up at once and falls back quickly after each tick.',
          'fmod.eg1':
            'how far envelope 1 moves the pitch of both oscillators. Keep it under about 2 so it is a blip, not a bend.',
        },
        cables: [['j.mgPulse', 'j.eg1Trig']],
        listen:
          'a small “bip” at the front of each step. Set EG1/EXT to 0 and the rhythm goes vaguer; keep portamento TIME at 0 or the steps smear.',
      },
    ],
    context: {
      'mg.freq': 'The tempo of the sequence, because the modulation generator is the clock.',
      'lpf.peak': 'How much each step pings as it lands.',
      'mix.vco2': 'How prominent the wandering oscillator is against the held root.',
      'fmod.eg1':
        'The small blip on each step that makes the rhythm audible. Keep it under about 2.',
      'porta.time': 'At 0 the steps jump. Any glide at all smears them into a slide.',
    },
    tweaks: [
      {
        id: 'porta.time',
        try: 'Raise to 1.5',
        hear: 'The steps slide into each other, turning the sequence into a burbling drift.',
      },
      {
        id: 'mg.freq',
        try: 'Slow to 4',
        hear: 'A slow, deliberate pattern instead of a chatter.',
      },
      {
        id: 'mix.vco1',
        try: 'Turn to 0',
        hear: 'The anchor disappears and the whole thing becomes random — which is why the root note matters.',
      },
    ],
  },
  {
    id: 'feedback-howl',
    name: 'Feedback Howl',
    ref: 'The synth listens to itself until the filter chases its own howl, as on industrial and noise records',
    artist: 'Classic technique',
    tags: ['fx', 'industrial', '90s'],
    level: 3,
    blurb: 'The synth listens to itself and the filter chases its own output.',
    how: 'This is what the external signal processor is for. Patch the main output back into SIGNAL IN, and the envelope follower produces a voltage that rises with how loud the synth currently is. Send that to the low-pass cutoff and you have a loop: louder opens the filter, which makes it louder still, until the filter shuts it down again. It never settles, which is the point.',
    bpm: 70,
    riff: [
      [0, 40, 3.8],
      [4, 45, 3.8],
    ],
    steps: [
      {
        title: 'A rough starting tone',
        module: 'osc',
        why: 'The feedback loop needs harmonics to work on. Two sawtooths an octave apart and badly detuned give it plenty and start the sound off unstable. Reverse saw on both: VCO is voltage-controlled oscillator. Saws have every harmonic.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '16',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0.6,
          'mix.vco1': 7.5,
          'mix.vco2': 6.5,
        },
        notes: {
          'vco2.scale':
            'Korg’s octave switch in organ-pipe feet. Oscillator 1 an octave below the key, Oscillator 2 at the key.',
          'vco2.pitch':
            'Oscillator 2 pulled well out of its octave, so the pair sounds sour and rough.',
          'mix.vco2': 'both in fairly hot.',
        },
        listen: 'a harsh, beating drone.',
      },
      {
        title: 'Set the filter low and angry',
        module: 'filter',
        why: 'The cutoff starts almost closed so there is somewhere for the feedback to push it. FILTER 2 and high PEAK give the loop its bite.',
        set: {
          'lpf.cutoff': 2.8,
          'lpf.peak': 7.8,
          'lpf.type': '2',
          'hpf.cutoff': 1.2,
          'hpf.peak': 3,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass removes what is above 134 Hz. This is where the filter sits before the feedback pushes it anywhere.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance. This is the peak the loop will chase, and it sets how violent the howl is.',
          'lpf.type': 'the harder of the two circuits, covering both filters. It distorts sooner.',
          'hpf.peak': 'the high-pass trims sub rumble, with a little resonance at the bottom.',
        },
        listen: 'a dark, growling thud with a whistle on top.',
      },
      {
        title: 'Hold it open',
        module: 'amp',
        why: 'Envelope 2 opens the amplifier. The loop needs time to run, so the note is held fully open.',
        set: {
          'eg2.attack': 1.5,
          'eg2.decay': 6,
          'eg2.sustain': 10,
          'eg2.release': 4,
          'out.volume': 8.5,
        },
        notes: {
          'eg2.attack': 'EG2, envelope generator 2, starts with a slightly soft front.',
          'eg2.sustain': 'the level stays at full for as long as you hold.',
          'eg2.release': 'about half a second of tail.',
          'out.volume': 'the overall output.',
        },
        listen: 'a steady held growl.',
      },
      {
        title: 'Feed the output back to the signal processor',
        module: 'util',
        why: 'The main output goes back into the external signal processor, which turns an incoming sound into voltages the synth can use. Its envelope follower makes a voltage that rises with how loud the synth is right now. Cable SIGNAL OUT → SIGNAL IN: the synth’s own output into the processor’s input.',
        set: {
          'esp.level': 6.5,
        },
        notes: {
          'esp.level':
            'the preamp gain, how hard the output drives the follower. Turn it down and the loop goes quiet; up and it never settles.',
        },
        cables: [['j.signalOut', 'j.espIn']],
        listen: 'no change yet. The follower is working, but its output goes nowhere.',
      },
      {
        title: 'Close the loop',
        module: 'mod',
        why: 'ENV OUT, the envelope follower, goes to the low-pass cutoff. Louder opens the filter, which makes it louder still, until the filter shuts it down again. It never settles, which is the point. Cable ENV OUT → CUTOFF FREQ (low-pass): that socket takes envelope 2’s place at the low-pass EG2/EXT knob. EG2/EXT (low-pass) 4.6.',
        set: {
          'lpmod.eg2': 4.6,
        },
        notes: {
          'lpmod.eg2':
            'EG2 is envelope generator 2, but with the cable in, this knob is the feedback amount. Small values give a slow, heaving movement; large ones make it howl and tear.',
        },
        cables: [['j.espEnvOut', 'j.cutoffLp']],
        listen:
          'hold a note and the tone surges and chokes by itself. Ride EG2/EXT from 2 to 7 to hear it go from growl to scream.',
      },
    ],
    context: {
      'lpmod.eg2':
        'The feedback amount, because the CUTOFF FREQ cable replaced envelope 2 at this knob. Small values give a slow breathing; large ones make it howl and tear.',
      'esp.level':
        'How hard the output is driven into the follower. Turn it down and the loop goes quiet; up and it never settles.',
      'lpf.peak': 'The resonance the loop is chasing. This sets how violent the howl is.',
      'lpf.cutoff': 'Where the filter starts before the feedback pushes it anywhere.',
    },
    tweaks: [
      {
        id: 'lpmod.eg2',
        try: 'Move slowly between 2 and 8',
        hear: 'Low is a slow breathing swell; high is an unstable tearing howl that fights itself.',
      },
      {
        id: 'esp.level',
        try: 'Drop to 3',
        hear: 'The loop is too weak to sustain itself and the sound settles into an ordinary filtered tone.',
      },
      {
        id: 'hpf.peak',
        try: 'Raise to 7',
        hear: 'A second resonant peak joins in and the howl gains a hollow, throat-like quality.',
      },
    ],
  },
  {
    id: 'tremolo-drone',
    name: 'Held Drone with Tremolo',
    ref: 'A continuous tone that swells and fades by itself, built for 1970s minimal and drone records',
    artist: 'Classic technique',
    tags: ['drone', 'ambient', '70s'],
    level: 2,
    blurb: 'A continuous tone that swells and fades on its own.',
    how: 'The INITIAL GAIN socket adds to whatever envelope 2 is doing at the amplifier. Send the modulation generator there and the sound pulses without you touching anything. Here the modulation generator does two jobs at once: it opens the amplifier rhythmically and moves both filters, so the swell and the tone change together.',
    bpm: 44,
    riff: [
      [0, 41, 7.8],
      [0, 48, 7.8],
    ],
    steps: [
      {
        title: 'A wide detuned pair',
        module: 'osc',
        why: 'Two sawtooths an octave apart and a good way off in tuning drift against each other slowly, which keeps a drone alive rather than static. Reverse saw on both: VCO is voltage-controlled oscillator. Saws have every harmonic for the filters to shape.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '16',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0.35,
          'mix.vco1': 7.5,
          'mix.vco2': 7,
        },
        notes: {
          'vco2.scale':
            'Korg’s octave switch in organ-pipe feet. Oscillator 1 an octave below the key, Oscillator 2 at the key.',
          'vco2.pitch':
            'the drift between the two. Small offsets give a slow beat; larger ones give an interval.',
          'mix.vco2': 'both in almost equally.',
        },
        listen: 'a thick, restless held tone.',
      },
      {
        title: 'Warm and narrow',
        module: 'filter',
        why: 'A little high-pass stops the drone becoming muddy, and a moderate low-pass with some resonance gives it a centre.',
        set: {
          'hpf.cutoff': 2.2,
          'hpf.peak': 3.6,
          'lpf.cutoff': 5.2,
          'lpf.peak': 5.2,
          'lpf.type': '1',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass removes everything below 55 Hz, clearing out the mud. PEAK is Korg’s word for resonance.',
          'lpf.peak':
            'the low-pass takes the top off above 687 Hz. Its resonance gives the drone a pitch centre of its own, under the oscillators.',
          'lpf.type': 'the smoother of the two circuits, covering both filters.',
        },
        listen: 'a warmer, rounder drone with a faint ring in the middle.',
      },
      {
        title: 'Long envelope',
        module: 'amp',
        why: 'Envelope 2 opens the amplifier. Slow in, slow out and full sustain, so the keyboard fades the drone in and out rather than switching it.',
        set: {
          'eg2.attack': 7,
          'eg2.decay': 7,
          'eg2.sustain': 10,
          'eg2.release': 8,
          'out.volume': 8.5,
        },
        notes: {
          'eg2.attack': 'EG2, envelope generator 2, takes about a second to fade the drone in.',
          'eg2.sustain': 'at full sustain the drone simply stays up while held.',
          'eg2.release': 'after you let go it dies away over five seconds.',
          'out.volume': 'the overall output.',
        },
        listen: 'press and release a key. The drone swells in and takes a long time to fade.',
      },
      {
        title: 'Pulse the amplifier',
        module: 'mod',
        why: 'The INITIAL GAIN socket adds to whatever envelope 2 is doing at the amplifier. With the modulation generator patched there, the drone swells and fades on its own. Cable MG OUT (triangle) → INITIAL GAIN: the MG’s first output, marked reverse saw / triangle / saw, which swings both ways, into the VCA (voltage-controlled amplifier) control.',
        set: {
          'mg.wave': 5,
          'mg.freq': 2.2,
        },
        notes: {
          'mg.wave':
            'MG is the modulation generator, Korg’s name for an LFO (low-frequency oscillator). A triangle rises and falls evenly, a smooth swell.',
          'mg.freq': 'about one swell every three seconds.',
        },
        cables: [['j.mgTri', 'j.initialGain']],
        listen: 'a slow pulse in the level while the note holds.',
      },
      {
        title: 'Move the filters at the same time',
        module: 'mod',
        why: 'The same modulation generator also reaches both cutoffs through the panel knobs. Because it is one source, the loudness and the tone move together, which sounds deliberate rather than like two unrelated wobbles.',
        set: {
          'lpmod.mg': 3.2,
          'hpmod.mg': 1.4,
        },
        notes: {
          'lpmod.mg':
            'how much the MG moves the low-pass cutoff, so how much the tone changes on each pulse.',
          'hpmod.mg': 'a smaller move on the high-pass, so the bottom shifts slightly too.',
        },
        listen:
          'each swell now also gets brighter. Turn low-pass MG/T.EXT to 0 to hear the loudness move on its own.',
      },
    ],
    context: {
      'mg.freq':
        'The speed of the pulse, since the modulation generator is driving both the amplifier and the filters.',
      'lpmod.mg': 'How much the tone changes on each pulse, as against how much the loudness does.',
      'eg2.attack': 'How slowly the drone fades in when you press a key.',
      'vco2.pitch':
        'The drift between the two oscillators. Small offsets give a slow beat; larger ones give an interval.',
      'lpf.peak': 'Gives the drone a pitch centre of its own, under the oscillators.',
    },
    tweaks: [
      {
        id: 'mg.freq',
        try: 'Slow to 0.6',
        hear: 'A very long swell, closer to breathing than tremolo.',
      },
      {
        id: 'mg.wave',
        try: 'Turn fully anticlockwise',
        hear: 'The pulse becomes a reverse sawtooth: each swell jumps up at once and fades away slowly.',
      },
      {
        id: 'vco2.pitch',
        try: 'Set to 2.9',
        hear: 'A fifth instead of a detune. The drone turns from one thick note into an open interval.',
      },
    ],
  },
  {
    id: 'growl-fm',
    name: 'Audio-Rate Growl',
    ref: 'Pitch shaken faster than the ear can follow, so a lead turns harsh and metallic, for industrial textures',
    artist: 'Classic technique',
    tags: ['lead', 'industrial', '90s'],
    level: 3,
    blurb: 'A harsh, metallic lead made by shaking the pitch faster than the ear can follow.',
    how: 'Push the modulation generator up to audio rate and send it to pitch. Below about twenty cycles a second that is vibrato; above it, the ear stops hearing the wobble and starts hearing new frequencies instead, which is frequency modulation. The result is inharmonic and metallic, and the two filters shape what survives.',
    bpm: 100,
    riff: [
      [0, 45, 0.9],
      [1, 48, 0.45],
      [1.5, 50, 1.4],
      [3, 43, 0.9],
      [4, 50, 1.9],
    ],
    steps: [
      {
        title: 'One oscillator to be shaken',
        module: 'osc',
        why: 'The source is kept simple: with FM (frequency modulation) the interest comes from the modulation, not from stacking oscillators.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'mix.vco1': 8.5,
          'mix.vco2': 0,
        },
        notes: {
          'vco1.scale':
            'VCO is voltage-controlled oscillator. A saw has every harmonic, so there is plenty for the modulation to smear. 8′ is the pitch of the key played.',
          'mix.vco2': 'one oscillator only.',
        },
        listen: 'a plain, bright buzz.',
      },
      {
        title: 'Run the modulation generator flat out',
        module: 'mod',
        why: 'The modulation generator is pushed to the top of its range. At about twenty-two cycles a second it is just into the range the ear hears as tone rather than wobble.',
        set: {
          'mg.freq': 10,
          'mg.wave': 5,
        },
        notes: {
          'mg.freq':
            'MG is the modulation generator, Korg’s name for an LFO (low-frequency oscillator), normally a slow wave that moves other controls. Up here every position gives a different set of inharmonic tones, so it acts as a tone control, not a speed control.',
          'mg.wave':
            'a smooth shape, so the modulation adds fewer extra harsh tones than a saw would.',
        },
        listen: 'no change yet. The MG is running but not yet sent anywhere.',
      },
      {
        title: 'Send it to pitch, hard',
        module: 'mod',
        why: 'The MG now shakes the pitch of the oscillator. Below about twenty cycles a second that would be vibrato; this fast the ear hears new frequencies instead, which is what FM means. Pitch MG/T.EXT 4.2.',
        set: {
          'fmod.mg': 4.2,
        },
        notes: {
          'fmod.mg':
            'how far the MG moves the pitch of both oscillators, so it is the FM amount and the whole sound. At 1 it is a rasp, at 4 a metallic growl, past 7 the note is gone and only clang is left.',
        },
        listen:
          'the clean buzz turning rough and metallic. Sweep MG/T.EXT from 0 to 7 on a held note, then try FREQUENCY between 8 and 10.',
      },
      {
        title: 'Filter the mess',
        module: 'filter',
        why: 'FM throws off a lot of harsh upper harmonics. The two filters tame them and pick out a band so it sounds intentional rather than broken.',
        set: {
          'lpf.cutoff': 5.6,
          'lpf.peak': 5.6,
          'lpf.type': '2',
          'hpf.cutoff': 2.4,
          'hpf.peak': 4,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass removes what is above 902 Hz; this is how much of the harshness survives. PEAK is Korg’s word for resonance.',
          'lpf.type':
            'the harder of the two circuits, covering both filters. It adds its own grit.',
          'hpf.peak':
            'the high-pass trims the low rumble, and its resonance picks out a band of the clang and emphasises it.',
        },
        listen: 'the fizz gone from the top, and a honking, nasal growl left in the middle.',
      },
      {
        title: 'Shape each note',
        module: 'env',
        why: 'Envelope 2 opens the amplifier and, through EG2/EXT, gives the filter a short sweep at the front of each note, so it bites and then settles. EG2/EXT (low-pass) 3.4.',
        set: {
          'lpmod.eg2': 3.4,
          'eg2.attack': 0,
          'eg2.decay': 3.6,
          'eg2.sustain': 6,
          'eg2.release': 2.4,
          'out.volume': 8,
        },
        notes: {
          'lpmod.eg2':
            'EG2 is envelope generator 2. This sets how far it opens the low-pass on each note.',
          'eg2.attack': 'the bite lands at once.',
          'eg2.sustain':
            'the sweep falls back within a tenth of a second to a level that keeps held notes growling.',
          'out.volume': 'a short tail, and the overall output.',
        },
        listen:
          'a brighter snarl on the front of each note, then a steady growl. Play short, spaced notes to hear the bite.',
      },
    ],
    context: {
      'fmod.mg':
        'The FM amount. This is the whole sound: at 1 it is a rasp, at 4 a metallic growl, past 7 the note is gone and only clang is left.',
      'mg.freq':
        'The modulating frequency. Every position gives a different set of inharmonic tones, so up here it is a tone control, not a speed control.',
      'lpf.cutoff': 'How much of the harshness survives.',
      'hpf.peak':
        'Picks out a band of the clang and emphasises it, which makes the sound read as deliberate.',
    },
    tweaks: [
      {
        id: 'mg.freq',
        try: 'Move slowly between 8 and 10',
        hear: 'The metallic character changes completely with each position, like retuning a bell.',
      },
      {
        id: 'fmod.mg',
        try: 'Drop to 1.2',
        hear: 'A gritty rasp on an otherwise normal lead — a useful amount for a mix.',
      },
      {
        id: 'lpf.peak',
        try: 'Push to 8',
        hear: 'The resonance picks one of the clang tones and sings it, turning the growl into a metallic lead.',
      },
    ],
  },
  {
    id: 'oizo-flat-bass',
    name: 'Fat Buzzing Bass',
    ref: 'The thick, buzzing bass of Mr Oizo’s "Flat Beat", sitting low and refusing to move',
    artist: 'Mr Oizo',
    tags: ['bass', 'electro', '90s'],
    level: 1,
    blurb: 'A thick, buzzing bass that sits low and refuses to move.',
    how: 'Almost all of this is in the mixer and the filter type. Both oscillators are run high enough to push the filter into distortion, FILTER 2 is the circuit that distorts soonest, and the cutoff stays put rather than sweeping. What movement there is comes from a small flick of envelope 2, just enough to give each note a front edge.',
    bpm: 104,
    riff: [
      [0, 34, 0.45],
      [0.75, 34, 0.25],
      [1.5, 34, 0.45],
      [2.25, 37, 0.25],
      [2.5, 34, 0.45],
      [3.25, 41, 0.25],
      [3.5, 39, 0.45],
    ],
    steps: [
      {
        title: 'A pulse and a sawtooth, same octave',
        module: 'osc',
        why: 'A pulse and a sawtooth in the same octave make one fat tone rather than two notes. The pulse gives the hollow body, and the saw fills in the harmonics between.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 3,
          'vco1.scale': '16',
          'vco2.wave': 'rsaw',
          'vco2.scale': '16',
          'vco2.pitch': -0.08,
          'mix.vco1': 8.5,
          'mix.vco2': 7,
        },
        notes: {
          'vco1.pw':
            'VCO is voltage-controlled oscillator. PW is pulse width; near 0 is a fat square and higher values thin it out. 3 is a slightly narrowed square.',
          'vco2.scale':
            'Korg’s octave switch in organ-pipe feet. 16′ is an octave below the key, and the same footage means the same octave on both.',
          'vco2.pitch': 'a slight flat offset so the pair moves a little instead of locking.',
          'mix.vco2': 'both high on purpose. Next step, this drives the filter into distortion.',
        },
        listen: 'a thick, hollow buzz.',
      },
      {
        title: 'Overload the filter',
        module: 'filter',
        why: 'With both mixer levels up, the filter is fed more than it can take cleanly. FILTER 2, the circuit that distorts soonest, gives the buzz its dirt.',
        set: {
          'lpf.cutoff': 4.2,
          'lpf.peak': 5.6,
          'lpf.type': '2',
          'hpf.cutoff': 0,
          'hpf.peak': 0,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass removes what is above 348 Hz. Low is a thud; past about 6 it turns harsh. It stays put here rather than sweeping.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance, a boost at the cutoff. A little emphasis; too much and the low end drains away.',
          'lpf.type':
            'the harder-edged circuit, covering both filters. On FILTER 1 the same patch is clean and much politer.',
          'hpf.peak': 'the high-pass is fully out of the way.',
        },
        listen:
          'flip FILTER 1 and 2 on a held note. FILTER 2 fuzzes; FILTER 1 is round. Then turn VCO1 LEVEL down to hear the dirt go.',
      },
      {
        title: 'A small flick, not a sweep',
        module: 'env',
        why: 'Only a small flick of envelope on the cutoff. The note should arrive already buzzing, with a short edge on the front rather than a filter sweep. EG2/EXT (low-pass) 3.2.',
        set: {
          'lpmod.eg2': 3.2,
          'eg2.attack': 0,
          'eg2.decay': 5.2,
          'eg2.sustain': 6,
          'eg2.release': 2.2,
          'eg2.hold': 0,
        },
        notes: {
          'lpmod.eg2': 'EG2 is envelope generator 2. A small amount, just enough for a front edge.',
          'eg2.hold': 'the edge lands at once.',
          'eg2.sustain':
            'the edge falls back over a third of a second. High sustain keeps the note buzzing for its whole length; envelope 2 also sets loudness, so the level holds too.',
          'eg2.release': 'notes stop quickly.',
        },
        listen: 'a slight “dt” on the front of each note, then steady buzz.',
      },
      {
        title: 'No glide, plenty of level',
        module: 'amp',
        why: 'Nothing slides and the level is up. This kind of bass works by being blunt.',
        set: {
          'porta.time': 0,
          'out.volume': 8.5,
        },
        notes: {
          'porta.time': 'no glide, so each note starts where it means to.',
          'out.volume': 'the overall output.',
        },
        listen:
          'a stubborn, flat riff on one or two notes. The sound barely changes over the length of a note, which is the character.',
      },
    ],
    context: {
      'lpf.type':
        'FILTER 2 is where the dirt comes from. On FILTER 1 the same patch is clean and much politer.',
      'mix.vco1':
        'How hard the filter is driven. This is a distortion control as much as a level control.',
      'lpf.cutoff': 'How buzzy the bass sits. Low is a thud; past about 6 it turns harsh.',
      'lpf.peak': 'A little emphasis at the cutoff. Too much and the low end drains away.',
      'eg2.sustain':
        'High sustain keeps the note buzzing for its whole length instead of dying back.',
      'vco1.pw':
        'Near 0 the pulse is a square and the tone is fat. Turn it up and the bass thins out.',
    },
    tweaks: [
      {
        id: 'vco1.pw',
        try: 'Turn to 8',
        hear: 'Thin and nasal instead of fat — the same line but pushed up out of the bottom.',
      },
      {
        id: 'lpf.cutoff',
        try: 'Raise to 6',
        hear: 'The buzz takes over and the bass starts to sound like a lead.',
      },
      {
        id: 'lpf.type',
        try: 'Switch to FILTER 1',
        hear: 'The dirt goes. Useful for hearing how much of this sound is the filter circuit.',
      },
      {
        id: 'eg2.decay',
        try: 'Drop to 3 with sustain at 2',
        hear: 'A short plucked bass rather than a held buzz.',
      },
    ],
  },
  {
    id: 'prodigy-fuzz-bass',
    name: 'Distorted Riff Bass',
    ref: 'Two saws fighting each other, driven until the filter fuzzes: the riff bass of The Prodigy’s "Girls"',
    artist: 'The Prodigy',
    tags: ['bass', 'rave', '00s'],
    level: 2,
    blurb: 'A snarling riff bass, badly detuned and driven until it fuzzes.',
    how: 'Two sawtooths tuned far enough apart to fight each other, both run hard into FILTER 2 so the filter clips. A slow movement from the modulation generator keeps the tone shifting, so a repeated riff never sounds quite the same twice. The high-pass takes out the rumble that all that detuning creates.',
    bpm: 132,
    riff: [
      [0, 40, 0.45],
      [0.5, 40, 0.45],
      [1, 47, 0.45],
      [1.5, 45, 0.9],
      [2.5, 40, 0.45],
      [3, 43, 0.45],
      [3.5, 45, 0.45],
    ],
    steps: [
      {
        title: 'Detune the two oscillators hard',
        module: 'osc',
        why: 'Two sawtooths in the same octave, detuned hard. A small detune thickens; this much makes them beat fast enough to sound rough before the filter has done anything.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '16',
          'vco2.wave': 'rsaw',
          'vco2.scale': '16',
          'vco2.pitch': 0.42,
          'mix.vco1': 9,
          'mix.vco2': 8.5,
        },
        notes: {
          'vco2.scale':
            'VCO is voltage-controlled oscillator. Saws have every harmonic. 16′ is an octave below the key, the same octave on both.',
          'vco2.pitch': 'the amount of fight between the two. Deliberately rough.',
          'mix.vco2':
            'both near the top. This is level and distortion at once, since it overloads the filter next.',
        },
        listen: 'a sour, grinding pair that sounds slightly out of tune.',
      },
      {
        title: 'Drive the filter and take the rumble out',
        module: 'filter',
        why: 'Both levels near the top overload FILTER 2. The high-pass then removes the low beating from the detune, which stops the riff turning to mud.',
        set: {
          'lpf.cutoff': 5,
          'lpf.peak': 6,
          'lpf.type': '2',
          'hpf.cutoff': 1.8,
          'hpf.peak': 2.4,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass removes what is above 600 Hz. PEAK is Korg’s word for resonance: the edge on the fuzz. Above about 8 it starts to whistle over the riff.',
          'lpf.type': 'the harder of the two circuits, covering both filters. It clips sooner.',
          'hpf.peak':
            'the high-pass clears the mud under the detune. Take it to 0 and the riff loses its definition.',
        },
        listen:
          'a fuzzed, snarling note. Back both mixer levels off and it cleans up more than turning VOLUME down would.',
      },
      {
        title: 'Bite on every note',
        module: 'env',
        why: 'A short sweep of the cutoff at the front of each note gives the riff its attack without softening the fuzz behind it. EG2/EXT (low-pass) 4.2.',
        set: {
          'lpmod.eg2': 4.2,
          'eg2.attack': 0,
          'eg2.decay': 4.6,
          'eg2.sustain': 7,
          'eg2.release': 2,
          'eg2.hold': 0,
        },
        notes: {
          'lpmod.eg2':
            'EG2 is envelope generator 2. This sets how far it opens the low-pass on each note.',
          'eg2.hold': 'the bite lands instantly.',
          'eg2.sustain':
            'the sweep falls back over about a fifth of a second, and the high sustain keeps held notes loud and fuzzed.',
          'eg2.release': 'notes stop short.',
        },
        listen: 'a harder “bap” on the front of each note of a riff.',
      },
      {
        title: 'Keep the tone moving',
        module: 'mod',
        why: 'A slow triangle on the cutoff, kept small. You should not hear it as a wobble; it just stops a repeated riff sounding static.',
        set: {
          'mg.wave': 5,
          'mg.freq': 3.2,
          'lpmod.mg': 2.2,
          'out.volume': 8,
        },
        notes: {
          'mg.wave':
            'MG is the modulation generator, Korg’s name for an LFO (low-frequency oscillator). A triangle moves smoothly both ways.',
          'mg.freq':
            'about one cycle every two seconds, slower than most riffs repeat, so each pass sounds slightly different.',
          'lpmod.mg':
            'how far the MG moves the cutoff. Keep it low enough that you notice it only when it is gone.',
          'out.volume': 'the overall output.',
        },
        listen:
          'loop a one-bar riff, then set MG/T.EXT to 0. The riff goes flatter and more mechanical.',
      },
    ],
    context: {
      'vco2.pitch':
        'The amount of fight between the two oscillators. Small values thicken; this much is deliberately rough.',
      'mix.vco2':
        'Level and distortion at once. Backing both mixer knobs off cleans the sound up more than lowering the volume does.',
      'lpf.peak': 'The edge on the fuzz. Above about 8 it starts to whistle over the riff.',
      'hpf.cutoff':
        'Clears the mud the detuning makes. Take it to 0 and the riff loses its definition.',
      'lpmod.mg': 'The slow drift. Keep it low enough that you notice it only when it is gone.',
    },
    tweaks: [
      {
        id: 'vco2.pitch',
        try: 'Set to 4.9 (an octave up)',
        hear: 'The fight stops and the riff becomes clean and wide instead of rough.',
      },
      {
        id: 'lpf.cutoff',
        try: 'Sweep between 3 and 7 while the riff plays',
        hear: 'The classic filter ride, from a muffled thud to a full snarl.',
      },
      {
        id: 'hpf.cutoff',
        try: 'Raise to 4',
        hear: 'All the weight goes and the riff sits in the middle, ready for a separate sub underneath.',
      },
    ],
  },
  {
    id: 'hopkins-driving-bass',
    name: 'Swelling Wobble Bass',
    ref: 'A rolling bass whose wobble only grows into the long notes, as in Jon Hopkins’s "Open Eye Signal"',
    artist: 'Jon Hopkins',
    tags: ['bass', 'techno', '10s'],
    level: 3,
    blurb: 'A rolling bass whose wobble is not there at first and grows into the long notes.',
    how: 'Three cables build something the front panel cannot do. The modulation generator goes into the patch-panel VCA instead of straight to a filter, envelope 1 controls that VCA, and its output goes to the high-pass cutoff. Because envelope 1 waits before it opens, the wobble is absent for the first part of a note and then fades up — so short notes stay plain and held ones open out.',
    bpm: 122,
    riff: [
      [0, 36, 1.9],
      [2, 36, 0.45],
      [2.5, 43, 1.9],
      [4.5, 41, 0.45],
      [5, 36, 2.9],
    ],
    steps: [
      {
        title: 'A firm low pair',
        module: 'osc',
        why: 'A sawtooth for the harmonics and a square an octave up for definition. The square stops the bass disappearing on small speakers.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '16',
          'vco2.wave': 'sq',
          'vco2.scale': '8',
          'vco2.pitch': -0.12,
          'mix.vco1': 8,
          'mix.vco2': 5.5,
        },
        notes: {
          'vco1.scale':
            'VCO is voltage-controlled oscillator. The saw has every harmonic; 16′ is an octave below the key.',
          'vco2.scale':
            'an octave above Oscillator 1, since the same footage means the same pitch on both. The square is hollow and firm.',
          'vco2.pitch': 'a slight flat offset so the two move against each other.',
          'mix.vco2': 'the saw leads; the square is support.',
        },
        listen: 'a solid bass with a clear middle.',
      },
      {
        title: 'Set both filters',
        module: 'filter',
        why: 'The low-pass gives the bass its weight. The high-pass is the one that will be moved later, so it starts low: there is no point modulating a filter that is already out of the way.',
        set: {
          'lpf.cutoff': 5.2,
          'lpf.peak': 6,
          'lpf.type': '2',
          'hpf.cutoff': 2.2,
          'hpf.peak': 4.6,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass removes what is above 687 Hz. This is the weight underneath, which stays steady while the top moves. PEAK is Korg’s word for resonance.',
          'lpf.type': 'the harder of the two circuits, covering both filters.',
          'hpf.peak':
            'the high-pass trims below 55 Hz. Its resonance is what the wobble will sweep through; without it the movement is much harder to hear.',
        },
        listen: 'a full, slightly nasal bass.',
      },
      {
        title: 'Hold the note',
        module: 'amp',
        why: 'Envelope 2 opens the amplifier. The sustain is high so a note lasts long enough for the wobble to arrive, and a short attack keeps the rhythm tight.',
        set: {
          'eg2.attack': 0.8,
          'eg2.decay': 5.5,
          'eg2.sustain': 8,
          'eg2.release': 2.4,
          'out.volume': 8,
        },
        notes: {
          'eg2.attack': 'EG2, envelope generator 2, starts almost at once.',
          'eg2.sustain': 'a small settle, then held notes stay full.',
          'eg2.release': 'notes stop cleanly.',
          'out.volume': 'the overall output.',
        },
        listen: 'an even held note. Nothing moves yet.',
      },
      {
        title: 'Modulation generator into the patch-panel VCA',
        module: 'util',
        why: 'The modulation generator goes into the spare VCA on the patch panel instead of straight to a filter. A VCA (voltage-controlled amplifier) here is an amplifier for control voltages, so something else can decide how much of the wobble gets out. Cable MG OUT (triangle) → VCA IN: the MG’s first output, marked reverse saw / triangle / saw, which swings both ways, into the spare VCA.',
        set: {
          'mg.wave': 5,
          'mg.freq': 7.6,
        },
        notes: {
          'mg.wave':
            'MG is the modulation generator, Korg’s name for an LFO (low-frequency oscillator). A triangle gives a smooth up-and-down wobble.',
          'mg.freq': 'about six wobbles a second. Set it against the tempo by ear.',
        },
        cables: [['j.mgTri', 'j.vcaIn']],
        listen: 'no change yet; the VCA’s output goes nowhere.',
      },
      {
        title: 'Envelope 1 opens the VCA',
        module: 'env',
        why: 'Envelope 1 now controls the spare VCA. With a delay before its attack, it holds the VCA shut for the first part of each note and then opens it, so the wobble fades in. Cable EG 1 OUT → CONTROL INPUT: CONTROL INPUT sets the VCA’s gain.',
        set: {
          'eg1.delay': 5,
          'eg1.attack': 5.5,
          'eg1.release': 3.5,
        },
        notes: {
          'eg1.delay':
            'EG1, envelope generator 1, waits about a quarter of a second before it starts. Notes shorter than this never wobble at all.',
          'eg1.attack': 'how gradually the wobble fades up once the delay is over.',
          'eg1.release': 'how quickly the VCA closes after you let go.',
        },
        cables: [['j.eg1Out', 'j.vcaCtrl']],
        listen: 'still no change; the VCA output is not patched yet.',
      },
      {
        title: 'Out to the high-pass cutoff',
        module: 'mod',
        why: 'The VCA output goes to the high-pass cutoff. Short notes stay plain and long ones open out into a wobble, which is what gives the line both plain and moving notes. Cable VCA OUT → CUTOFF FREQ (high-pass): that socket takes envelope 2’s place at the high-pass EG2/EXT knob.',
        set: {
          'hpmod.eg2': 4.4,
        },
        notes: {
          'hpmod.eg2':
            'with the cable in, this is the wobble depth, the main control of the patch.',
        },
        cables: [['j.vcaOut', 'j.cutoffHp']],
        listen:
          'play a line mixing short and long notes. The short ones are solid; on the long ones, the top starts to throb about a quarter of a second in. Change DELAY TIME to move where the wobble starts.',
      },
    ],
    context: {
      'hpmod.eg2':
        'The depth of the wobble, because the CUTOFF FREQ cable replaced envelope 2 at this knob. This is the main control of the patch.',
      'eg1.delay':
        'How long each note stays still before the wobble starts to arrive. Notes shorter than this never wobble at all, which is why the line has both plain and moving notes in it.',
      'eg1.attack': 'How gradually the wobble fades up once the delay is over.',
      'mg.freq': 'The speed of the wobble. Set it against the tempo by ear.',
      'hpf.peak':
        'The resonance the wobble sweeps through. Without it the movement is much harder to hear.',
      'lpf.cutoff': 'The weight underneath, which stays steady while the top moves.',
    },
    tweaks: [
      {
        id: 'eg1.delay',
        try: 'Drop to 0',
        hear: 'The wobble is there from the first moment. Hearing both tells you what the delay stage is for.',
      },
      {
        id: 'mg.freq',
        try: 'Raise to 9',
        hear: 'The wobble tightens into a buzz that arrives part way through each note.',
      },
      {
        id: 'hpmod.eg2',
        try: 'Push to 7',
        hear: 'The high-pass swings far enough to strip the bass out completely at the top of each cycle.',
      },
    ],
  },
  {
    id: 'chem-squiggle-line',
    name: 'Random Squiggle Line',
    ref: 'One held note whose resonant filter jumps several times a second, like The Chemical Brothers’ "The Big Jump"',
    artist: 'The Chemical Brothers',
    tags: ['seq', 'big beat', '00s'],
    level: 2,
    blurb: 'A held note whose filter jumps to a new setting several times a second.',
    how: 'Two cables. The modulation generator’s pulse output clocks the sample and hold, and the sample and hold — which reads noise unless you tell it otherwise — sends a new random voltage to the low-pass cutoff on every tick. High resonance makes each random setting ring at its own pitch, so one held key produces a line that sounds written.',
    bpm: 126,
    riff: [
      [0, 40, 1.9],
      [2, 40, 1.4],
      [3.5, 45, 0.45],
      [4, 43, 1.9],
      [6, 38, 1.9],
    ],
    steps: [
      {
        title: 'One bright oscillator',
        module: 'osc',
        why: 'A pulse wave has plenty of harmonics for the filter to pick from, and reads clearly when the cutoff is jumping about.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 5,
          'vco1.scale': '8',
          'mix.vco1': 8,
          'mix.vco2': 0,
        },
        notes: {
          'vco1.pw':
            'VCO is voltage-controlled oscillator. PW is pulse width, from a hollow square near 0 to thin and nasal towards 10. 5 sits in between.',
          'vco1.scale':
            'Korg’s octave switch in organ-pipe feet; 8′ is the pitch of the key you play.',
          'mix.vco2': 'one oscillator only.',
        },
        listen: 'a plain, bright note.',
      },
      {
        title: 'Resonant and part closed',
        module: 'filter',
        why: 'The random steps will move the cutoff up and down from here. Resonance makes each setting audible as a pitch rather than just a change in brightness.',
        set: {
          'lpf.cutoff': 3.4,
          'lpf.peak': 7.4,
          'lpf.type': '2',
          'hpf.cutoff': 2,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass removes what is above 202 Hz. This is the centre the steps move around.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance, a boost at the cutoff. This is what turns random brightness into a random tune.',
          'lpf.type': 'the harder of the two circuits, covering both filters, for more squelch.',
          'hpf.cutoff': 'the high-pass trims the lowest rumble.',
        },
        listen: 'a dark, whistling note.',
      },
      {
        title: 'Hold the note open',
        module: 'amp',
        why: 'Envelope 2 opens the amplifier. Full sustain keeps the sound running, so all the movement comes from the filter.',
        set: {
          'eg2.attack': 0,
          'eg2.decay': 5,
          'eg2.sustain': 10,
          'eg2.release': 2,
          'out.volume': 8.5,
        },
        notes: {
          'eg2.attack': 'EG2, envelope generator 2, reaches full at once.',
          'eg2.sustain': 'at full sustain the level stays up while held.',
          'eg2.release': 'a short tail.',
          'out.volume': 'the overall output.',
        },
        listen: 'an even, held note.',
      },
      {
        title: 'Clock the sample and hold',
        module: 'util',
        why: 'The modulation generator’s pulse output becomes the clock for the sample and hold. Its FREQUENCY knob now sets how often a new value arrives. Cable MG OUT (pulse) → CLOCK: the pulse only swings one way, a clean clock. CLOCK tells the S&H (sample and hold) when to take a reading and hold it.',
        set: {
          'mg.freq': 8.2,
          'mg.wave': 5,
        },
        notes: {
          'mg.freq':
            'MG is the modulation generator, Korg’s name for an LFO (low-frequency oscillator). About eight new values a second, the speed of the squiggle.',
          'mg.wave': 'at the centre the pulse output is an even square.',
        },
        cables: [['j.mgPulse', 'j.shClock']],
        listen: 'no change yet; the sample and hold’s output is not connected.',
      },
      {
        title: 'Random values to the cutoff',
        module: 'mod',
        why: 'Random values now go to the low-pass cutoff. One held key produces a line that sounds written. Cable S&H OUT → CUTOFF FREQ (low-pass): with nothing in S&H IN it reads noise, so each value is random. That socket takes envelope 2’s place at the low-pass EG2/EXT knob. EG2/EXT (low-pass) 4.2.',
        set: {
          'lpmod.eg2': 4.2,
        },
        notes: {
          'lpmod.eg2':
            'with the cable in, this sets how far each step moves the filter. Small values give a nervous flicker; large ones leap octaves.',
        },
        cables: [['j.shOut', 'j.cutoffLp']],
        listen:
          'a fast, bubbling run of resonant pitches over one held note. Keep portamento TIME at 0 so the steps snap; any glide smooths them into a slither.',
      },
    ],
    context: {
      'mg.freq': 'The speed of the squiggle, because the modulation generator is the clock.',
      'lpmod.eg2':
        'How far the filter jumps on each step, since the cable replaced envelope 2 at this knob. Small values give a nervous flicker; large ones leap octaves.',
      'lpf.peak':
        'How much each step rings. This is what turns random brightness into a random tune.',
      'lpf.cutoff': 'The centre the steps move around.',
      'porta.time': 'At 0 the steps snap. Any glide smooths them into a slither.',
    },
    tweaks: [
      {
        id: 'mg.freq',
        try: 'Slow to 5',
        hear: 'A lazy random melody instead of a squiggle — you hear each step land.',
      },
      {
        id: 'lpf.peak',
        try: 'Push to 9.5',
        hear: 'The filter sings a tune of its own over the top of the note.',
      },
      {
        id: 'porta.time',
        try: 'Raise to 2.5',
        hear: 'The filter slides between its random settings, which sounds like a drunk siren.',
      },
    ],
  },
  {
    id: 'smd-hook-line',
    name: 'Plucked Hook Line',
    ref: 'A short, bright pluck that stops dead, made for one repeated hook, as Simian Mobile Disco write them',
    artist: 'Simian Mobile Disco',
    tags: ['seq', 'house', '00s'],
    level: 1,
    blurb: 'A short, bright pluck built for one repeated phrase.',
    how: 'The whole sound is in the envelope. A square wave, a moderately resonant filter and a very short decay give a pluck that stops dead, which is what lets a fast repeated line stay readable. The high-pass keeps it clear of anything playing underneath.',
    bpm: 124,
    riff: [
      [0, 60, 0.25],
      [0.5, 60, 0.25],
      [1, 67, 0.25],
      [1.5, 65, 0.25],
      [2, 60, 0.25],
      [2.5, 63, 0.25],
      [3, 67, 0.25],
      [3.5, 62, 0.25],
    ],
    steps: [
      {
        title: 'A square and its octave',
        module: 'osc',
        why: 'Squares are hollow and cut through. A second one an octave up adds sparkle to the front of each pluck without making the note ambiguous. VCO2 square: a true square for Oscillator 2.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 2,
          'vco1.scale': '8',
          'vco2.wave': 'sq',
          'vco2.scale': '4',
          'vco2.pitch': 0.1,
          'mix.vco1': 7.5,
          'mix.vco2': 5,
        },
        notes: {
          'vco1.pw':
            'VCO is voltage-controlled oscillator. PW is pulse width; near 0 is a square, so 2 is close to square, just a little thinner.',
          'vco2.scale':
            'Korg’s octave switch in organ-pipe feet. Oscillator 2 sits an octave above Oscillator 1.',
          'vco2.pitch': 'a slight offset so the two do not lock.',
          'mix.vco2': 'the octave on top sits lower; turn it down for a rounder, more muted hook.',
        },
        listen: 'a bright, hollow organ-like note.',
      },
      {
        title: 'Leave room underneath',
        module: 'filter',
        why: 'The high-pass keeps the hook out of the way of a bassline, and moderate resonance on the low-pass gives the pluck a ping.',
        set: {
          'hpf.cutoff': 3.2,
          'hpf.peak': 2.6,
          'lpf.cutoff': 6.2,
          'lpf.peak': 5.4,
          'lpf.type': '1',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass removes what is below 109 Hz, leaving room underneath for a bass part. PEAK is Korg’s word for resonance.',
          'lpf.peak':
            'the low-pass removes what is above 1.4 kHz. Its resonance is the ping on each note; past about 7 it starts to overpower the note itself.',
          'lpf.type': 'the smoother of the two circuits, covering both filters.',
        },
        listen: 'a lighter note on low keys with a slight ring in the middle.',
      },
      {
        title: 'Pluck it',
        module: 'env',
        why: 'The whole sound is in the envelope: a very short decay gives a pluck that stops dead, which keeps a fast repeated line readable. EG2/EXT (low-pass) 4.6.',
        set: {
          'lpmod.eg2': 4.6,
          'eg2.attack': 0,
          'eg2.decay': 4.2,
          'eg2.sustain': 0,
          'eg2.release': 1.6,
          'eg2.hold': 0,
          'out.volume': 8.5,
        },
        notes: {
          'lpmod.eg2':
            'EG2 is envelope generator 2. This is the brightness flick at the front, most of what makes it a pluck rather than a blip.',
          'eg2.hold': 'the pluck starts at once.',
          'eg2.sustain':
            'the most important control here. Each note is over in about a sixth of a second; longer and the notes run together.',
          'out.volume': 'a short tail, and the overall output.',
        },
        listen:
          'play a fast repeated phrase. Every note is distinct. Slowly lengthen DECAY and hear the hook blur.',
      },
    ],
    context: {
      'eg2.decay':
        'The length of the pluck, and the single most important control here. Longer and the notes run together.',
      'lpmod.eg2':
        'The brightness flick at the front of each note. This is most of what makes it a pluck rather than a blip.',
      'hpf.cutoff': 'How much room is left underneath for a bass part.',
      'lpf.peak': 'The ping on each note. Past about 7 it starts to overpower the note itself.',
      'mix.vco2': 'The octave on top. Turn it down for a rounder, more muted hook.',
    },
    tweaks: [
      {
        id: 'eg2.decay',
        try: 'Raise to 5.5',
        hear: 'The plucks bleed into each other and the hook becomes a wash.',
      },
      {
        id: 'vco1.pw',
        try: 'Turn to 7',
        hear: 'Thinner and more nasal — it cuts harder through a busy track.',
      },
      {
        id: 'eg2.sustain',
        try: 'Raise to 6',
        hear: 'The notes hold instead of plucking, which turns the hook into a stab line.',
      },
    ],
  },
  {
    id: 'soulwax-nite-bass',
    name: 'Pumping Electro Bass',
    ref: 'Soulwax’s Nite Versions pump on basses like this: wide open for a moment, then clamped shut',
    artist: 'Soulwax',
    tags: ['bass', 'electro', '00s'],
    level: 2,
    blurb: 'A hard bass that holds wide open for a moment before it clamps shut.',
    how: 'The HOLD stage on envelope 2 is doing the work. After the attack the envelope sits at full for a set time and only then starts its decay, so every note is bright and loud for a fixed moment and then drops. That plateau is what makes the line pump rather than simply pluck.',
    bpm: 128,
    riff: [
      [0, 38, 0.45],
      [0.75, 38, 0.45],
      [1.5, 38, 0.45],
      [2.25, 45, 0.45],
      [3, 43, 0.45],
      [3.75, 38, 0.45],
    ],
    steps: [
      {
        title: 'A narrow pulse over a square',
        module: 'osc',
        why: 'A narrow pulse gives the reedy upper edge the filter sweep will show off, and a square an octave below keeps it anchored. VCO2 square: hollow and solid, the weight.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 6.5,
          'vco1.scale': '8',
          'vco2.wave': 'sq',
          'vco2.scale': '16',
          'vco2.pitch': 0,
          'mix.vco1': 8,
          'mix.vco2': 7.5,
        },
        notes: {
          'vco1.pw':
            'VCO is voltage-controlled oscillator. PW is pulse width; past the middle it gets thin and reedy.',
          'vco2.scale':
            'Korg’s octave switch in organ-pipe feet. Oscillator 2 at 16′ sits an octave below Oscillator 1.',
          'vco2.pitch': 'the two in tune, for a hard, solid tone.',
          'mix.vco2': 'both in strongly.',
        },
        listen: 'a thin, nasal top over a round bottom.',
      },
      {
        title: 'Hard filter',
        module: 'filter',
        why: 'A low cutoff with plenty of resonance, on the dirtier circuit. The note only gets bright when the envelope says so.',
        set: {
          'lpf.cutoff': 3.4,
          'lpf.peak': 6.6,
          'lpf.type': '2',
          'hpf.cutoff': 1.4,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass removes what is above 202 Hz, so at rest the note is mostly body.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance, the edge on the sweep. It also thins the low end, which is why the square is there.',
          'lpf.type':
            'the grittier of the two circuits, covering both filters. FILTER 1 makes the same shape smoother and more polite.',
          'hpf.cutoff': 'the high-pass trims only the lowest rumble.',
        },
        listen: 'a dark, slightly whistling note.',
      },
      {
        title: 'Hold, then drop',
        module: 'env',
        why: 'HOLD is doing the work. After the attack, envelope 2 sits at full for a set time and only then decays, so each note is bright and loud for a fixed moment and then drops. That plateau is what makes the line pump. EG2/EXT (low-pass) 5.4.',
        set: {
          'lpmod.eg2': 5.4,
          'eg2.attack': 0,
          'eg2.hold': 3,
          'eg2.decay': 4.4,
          'eg2.sustain': 1.5,
          'eg2.release': 1.8,
        },
        notes: {
          'lpmod.eg2':
            'EG2 is envelope generator 2. This sets how far the filter opens during the hold.',
          'eg2.attack': 'full at once.',
          'eg2.hold': 'how long each note stays wide open before it shuts.',
          'eg2.sustain':
            'how hard it clamps once the hold is over. Short is a snap; long is a sag.',
          'eg2.release': 'notes stop short.',
        },
        listen: 'a flat-topped “bwah” that cuts off. Turn HOLD from 0 to 5 while a line plays.',
      },
      {
        title: 'Blunt and loud',
        module: 'amp',
        why: 'No glide and plenty of level. The shape of each note is the whole point, so nothing should smear between them.',
        set: {
          'porta.time': 0,
          'out.volume': 8.5,
        },
        notes: {
          'porta.time': 'each note jumps straight to pitch.',
          'out.volume': 'the overall output.',
        },
        listen:
          'straight eighth notes. Each one opens, holds and clamps the same way, which is the pumping feel.',
      },
    ],
    context: {
      'eg2.hold':
        'How long each note stays wide open before it shuts. This is the control that makes the line pump.',
      'eg2.decay': 'How hard it clamps once the hold is over. Short is a snap; long is a sag.',
      'lpmod.eg2': 'How far the filter opens during the hold.',
      'lpf.peak':
        'The edge on the sweep. It also thins the low end, which is why the square is there.',
      'lpf.type':
        'FILTER 2 for the grit. FILTER 1 makes the same shape sound smoother and more polite.',
    },
    tweaks: [
      {
        id: 'eg2.hold',
        try: 'Set to 0',
        hear: 'The plateau goes and each note becomes an ordinary pluck. This is the clearest way to hear what HOLD does.',
      },
      {
        id: 'eg2.hold',
        try: 'Raise to 5',
        hear: 'The note stays open so long that it runs into the next one — a sustained line with a hard edge.',
      },
      {
        id: 'vco1.pw',
        try: 'Drop to 2',
        hear: 'Fatter and less reedy, closer to a plain square bass.',
      },
    ],
  },
  {
    id: 'boysnoize-square-bass',
    name: 'Ring-Edged Square Bass',
    ref: 'Blunt and square with a ring-mod edge on top: the hard, distorted electro bass of Boys Noize',
    artist: 'Boys Noize',
    tags: ['bass', 'electro', '00s'],
    level: 1,
    blurb: 'A blunt square bass with a hard metallic edge on top of it.',
    how: 'Oscillator 2 is switched to RING, so instead of adding a second note it multiplies the two oscillators together. Set an octave apart, the tones they produce between them still belong to the note, so the result sharpens the attack and adds a metallic edge rather than turning the bass into a bell.',
    bpm: 130,
    riff: [
      [0, 36, 0.4],
      [0.5, 36, 0.4],
      [1.25, 43, 0.4],
      [1.75, 36, 0.4],
      [2.5, 41, 0.4],
      [3, 36, 0.4],
      [3.5, 39, 0.4],
    ],
    steps: [
      {
        title: 'A plain square',
        module: 'osc',
        why: 'A plain square is the starting point for something that is about to be roughened up: hollow, solid and simple.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 1,
          'vco1.scale': '16',
          'mix.vco1': 8,
        },
        notes: {
          'vco1.pw':
            'VCO is voltage-controlled oscillator. PW is pulse width; near 0 the pulse is a square. Any higher and the bass thins out quickly.',
          'vco1.scale': 'Korg’s octave switch in organ-pipe feet. 16′ is an octave below the key.',
          'mix.vco1': 'Oscillator 1 into the mixer. Oscillator 2 is still off.',
        },
        listen: 'a round, hollow bass note.',
      },
      {
        title: 'Ring modulation on top',
        module: 'osc',
        why: 'Oscillator 2 is switched to RING, so instead of adding a second note it multiplies the two oscillators together. An octave apart, the tones it makes still line up with the note, so you get a hard metallic edge rather than a clang.',
        set: {
          'vco2.wave': 'ring',
          'vco2.scale': '8',
          'vco2.pitch': 0,
          'mix.vco2': 5,
        },
        notes: {
          'vco2.wave': 'replaces Oscillator 2’s output with the two oscillators multiplied.',
          'vco2.pitch':
            'an octave above Oscillator 1 and exactly in tune, so the edge stays with the note. Move PITCH and you get clashing metallic tones instead.',
          'mix.vco2':
            'with RING selected this is the amount of ring modulation. At 0 it is an ordinary square bass; turn it up and the edge takes over.',
        },
        listen:
          'bring VCO2 LEVEL up from 0 to 5 on a held note. A harder, buzzier edge appears on top.',
      },
      {
        title: 'Filter it hard',
        module: 'filter',
        why: 'The filter is fairly closed, on the dirtier circuit, so the metallic edge comes through as grit rather than as a separate ringing tone.',
        set: {
          'lpf.cutoff': 4.4,
          'lpf.peak': 4.8,
          'lpf.type': '2',
          'hpf.cutoff': 1.2,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass removes what is above 399 Hz. Low keeps the edge as grit rather than clang.',
          'lpf.peak': 'PEAK is Korg’s word for resonance, a moderate boost at the cutoff.',
          'lpf.type':
            'the harder of the two circuits, covering both filters. It adds its own distortion on top of the ring modulation.',
          'hpf.cutoff': 'the high-pass trims only sub rumble.',
        },
        listen: 'a darker, gritty bass. Open the low-pass to 7 to hear the clang come back.',
      },
      {
        title: 'Short and hard',
        module: 'env',
        why: 'A quick decay to a middling sustain: enough body to carry a club track, short enough to stay punchy. EG2/EXT (low-pass) 4.',
        set: {
          'lpmod.eg2': 4,
          'eg2.attack': 0,
          'eg2.decay': 4.6,
          'eg2.sustain': 5,
          'eg2.release': 1.8,
          'out.volume': 8.5,
        },
        notes: {
          'lpmod.eg2': 'EG2 is envelope generator 2. A moderate flick of the filter on every note.',
          'eg2.attack': 'the hit lands at once.',
          'eg2.sustain':
            'the flick falls back over about a fifth of a second. Envelope 2 also sets loudness, so held notes settle at about half level.',
          'out.volume': 'short tail, and the overall output.',
        },
        listen: 'a hard, clipped front on each note, then a steady growl.',
      },
    ],
    context: {
      'mix.vco2':
        'How much ring modulation is mixed in. At 0 it is an ordinary square bass; turn it up and the edge takes over.',
      'vco2.pitch':
        'The interval feeding the ring modulator. At 0 it is a clean octave and the edge stays in tune with the note; move it and you get clashing metallic tones instead.',
      'lpf.cutoff':
        'How much of the metallic edge survives. Low keeps it as grit rather than clang.',
      'lpf.type': 'FILTER 2 adds its own distortion on top of the ring modulation.',
      'vco1.pw': 'Near 0 is a square. Any higher and the bass thins out quickly.',
    },
    tweaks: [
      {
        id: 'vco2.pitch',
        try: 'Set to 1.7',
        hear: 'The ring modulation stops agreeing with the note and the bass turns clangy and detuned.',
      },
      {
        id: 'mix.vco2',
        try: 'Turn to 9',
        hear: 'The metal takes over and the note underneath almost disappears.',
      },
      {
        id: 'lpf.cutoff',
        try: 'Raise to 6.5',
        hear: 'The full ring modulation comes through — much harsher, good for a stab rather than a bassline.',
      },
    ],
  },
  {
    id: 'ymo-tight-bass',
    name: 'Tight Pop Bass',
    ref: 'Clean and polite, a rounded bass with a short bloom, like Yellow Magic Orchestra’s late-1970s electro-pop',
    artist: 'Yellow Magic Orchestra',
    tags: ['bass', 'synth-pop', '70s'],
    level: 1,
    blurb: 'A clean, rounded bass with a short bloom on every note.',
    how: 'The opposite approach to most bass patches here: nothing is driven hard. A triangle carries the weight, a square adds just enough edge to be heard, and FILTER 1 — the smoother circuit — keeps the whole thing polite. All the character is in a short, precise envelope.',
    bpm: 116,
    riff: [
      [0, 40, 0.4],
      [1, 40, 0.4],
      [1.5, 47, 0.4],
      [2, 45, 0.4],
      [3, 40, 0.4],
      [3.5, 43, 0.4],
      [4, 47, 0.8],
      [5.5, 45, 0.4],
      [6, 40, 0.8],
    ],
    steps: [
      {
        title: 'Triangle for weight, square for edge',
        module: 'osc',
        why: 'Nothing is driven hard in this patch. A triangle carries the weight and a square adds just enough edge to give each note a definite shape. VCO1 triangle: VCO is voltage-controlled oscillator. A triangle has almost no harmonics, so it gives a clean, round bottom.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '16',
          'vco2.wave': 'sq',
          'vco2.scale': '16',
          'vco2.pitch': 0.06,
          'mix.vco1': 8.5,
          'mix.vco2': 4,
        },
        notes: {
          'vco2.scale':
            'Korg’s octave switch in organ-pipe feet. 16′ is an octave below the key, the same octave on both.',
          'vco2.pitch': 'barely off, for a very slow drift.',
          'mix.vco2': 'the square is kept low. Past about 6 the tone stops being polite.',
        },
        listen:
          'a soft, round note with a faint hollow edge. Mute VCO2 LEVEL to hear how plain the triangle is alone.',
      },
      {
        title: 'The smoother filter',
        module: 'filter',
        why: 'FILTER 1 with modest resonance. This patch is about restraint, and the other circuit would add a dirt that does not belong here.',
        set: {
          'lpf.cutoff': 4.4,
          'lpf.peak': 3.4,
          'lpf.type': '1',
          'hpf.cutoff': 0,
          'hpf.peak': 0,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass removes what is above 399 Hz. This patch lives fairly low; raise it and it turns into an ordinary buzzy bass.',
          'lpf.peak': 'PEAK is Korg’s word for resonance, a small boost at the cutoff.',
          'lpf.type':
            'the smoother of the two circuits, covering both filters. On FILTER 2 the patch loses its cleanness.',
          'hpf.peak': 'the high-pass is fully out of the way.',
        },
        listen: 'a warm, rounded bass with the square’s edge softened.',
      },
      {
        title: 'A short bloom',
        module: 'env',
        why: 'A modest filter sweep and a quick decay to a middling sustain. The note opens, settles and holds: precise rather than punchy. EG2/EXT (low-pass) 3.6.',
        set: {
          'lpmod.eg2': 3.6,
          'eg2.attack': 0,
          'eg2.decay': 4.4,
          'eg2.sustain': 4,
          'eg2.release': 1.8,
          'eg2.hold': 0,
          'out.volume': 8.5,
        },
        notes: {
          'lpmod.eg2':
            'EG2 is envelope generator 2. This is the small bloom at the start of each note.',
          'eg2.hold': 'the note starts at once.',
          'eg2.sustain':
            'the bloom settles within a fifth of a second. Sustain is where the note sits after that, in brightness and loudness; it gives the line its evenness.',
          'out.volume': 'short tail, and the overall output.',
        },
        listen:
          'a small “bow” on the front of each note. Play a steady octave line and hear every note match.',
      },
      {
        title: 'Nothing else',
        module: 'amp',
        why: 'No glide and no pitch modulation. A bass part this exposed is easier to play in time with a machine than to decorate. Pitch MG/T.EXT 0.',
        set: {
          'porta.time': 0,
          'fmod.mg': 0,
        },
        notes: {
          'porta.time': 'each note jumps straight to pitch.',
          'fmod.mg':
            'MG is the modulation generator, Korg’s name for an LFO (low-frequency oscillator). At 0 it does not touch pitch, so there is no vibrato.',
        },
        listen:
          'nothing new; this step makes sure nothing wobbles. Push the mod wheel and vibrato appears, which is exactly what this patch avoids.',
      },
    ],
    context: {
      'mix.vco2':
        'How much edge sits on the round bottom. Past about 6 the tone stops being polite.',
      'lpf.cutoff':
        'The overall darkness. This patch lives fairly low — raise it and it turns into an ordinary buzzy bass.',
      'lpmod.eg2': 'The small bloom at the start of each note.',
      'eg2.sustain':
        'Where the note settles after the bloom. This is what gives the line its evenness.',
      'lpf.type': 'FILTER 1 is the point. On FILTER 2 the same patch loses its cleanness.',
    },
    tweaks: [
      {
        id: 'vco1.wave',
        try: 'Switch to the reverse sawtooth',
        hear: 'Far more harmonics: the bass stops being rounded and starts to buzz.',
      },
      {
        id: 'lpf.type',
        try: 'Switch to FILTER 2',
        hear: 'A grit arrives that this style does not want — useful for hearing what the switch does.',
      },
      {
        id: 'eg2.decay',
        try: 'Raise to 6 with sustain at 8',
        hear: 'A held, organ-like bass instead of a plucked one.',
      },
    ],
  },
  {
    id: 'nin-mechanical-bass',
    name: 'Gated Machine Bass',
    ref: 'A held note chopped into hard on-off pieces, the mechanical synth bass of Nine Inch Nails',
    artist: 'Nine Inch Nails',
    tags: ['bass', 'industrial', '90s'],
    level: 2,
    blurb: 'A held note chopped into hard pieces by a square wave.',
    how: 'One cable does it. The modulation generator’s pulse output goes to INITIAL GAIN, which adds to whatever the amplifier is already doing. Because a pulse only has two states, the sound is either on or off — no fade between them. That is a gate rather than a tremolo, and it turns a sustained note into machinery.',
    bpm: 100,
    riff: [
      [0, 33, 1.9],
      [2, 33, 0.9],
      [3, 36, 0.9],
      [4, 31, 1.9],
      [6, 38, 1.9],
    ],
    steps: [
      {
        title: 'Two rough sawtooths',
        module: 'osc',
        why: 'Two sawtooths an octave apart and deliberately sharp, so the upper one grinds against the lower one’s harmonics. Once the gate starts chopping, a clean tone would sound thin. Reverse saw on both: VCO is voltage-controlled oscillator. Saws have every harmonic.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '32',
          'vco2.wave': 'rsaw',
          'vco2.scale': '16',
          'vco2.pitch': 0.3,
          'mix.vco1': 8,
          'mix.vco2': 7,
        },
        notes: {
          'vco2.scale':
            'Korg’s octave switch in organ-pipe feet. Oscillator 1 two octaves below the key, Oscillator 2 one octave below.',
          'vco2.pitch': 'Oscillator 2 pushed sharp of its octave for the grind.',
          'mix.vco2': 'both in strongly.',
        },
        listen: 'a heavy, rough low drone.',
      },
      {
        title: 'Dirty filter',
        module: 'filter',
        why: 'FILTER 2 with the cutoff part closed and a good deal of resonance. The high-pass stops the bottom from thumping each time the gate opens.',
        set: {
          'lpf.cutoff': 4,
          'lpf.peak': 6.4,
          'lpf.type': '2',
          'hpf.cutoff': 1.6,
          'hpf.peak': 3,
        },
        notes: {
          'lpf.cutoff': 'the low-pass removes what is above 304 Hz, darkening the saws.',
          'lpf.peak': 'PEAK is Korg’s word for resonance. This is the grind inside each burst.',
          'lpf.type': 'the harder of the two circuits, covering both filters. It distorts sooner.',
          'hpf.peak': 'the high-pass trims below 36 Hz so gate edges do not thump.',
        },
        listen: 'a dark, dirty growl.',
      },
      {
        title: 'Hold the note open',
        module: 'amp',
        why: 'The amplifier envelope stays up so the gate has something to chop. Without sustain there would be nothing to interrupt.',
        set: {
          'eg2.attack': 0,
          'eg2.decay': 5.5,
          'eg2.sustain': 8,
          'eg2.release': 2,
          'out.volume': 7.5,
        },
        notes: {
          'eg2.attack':
            'EG2, envelope generator 2, opens the VCA (voltage-controlled amplifier) at once.',
          'eg2.sustain': 'the level must stay high. Lower it and there is nothing left to chop.',
          'eg2.release': 'notes stop short.',
          'out.volume': 'the overall output, a little lower because the gate adds level.',
        },
        listen: 'a steady held growl.',
      },
      {
        title: 'Chop it with the pulse output',
        module: 'util',
        why: 'The modulation generator’s pulse output goes to INITIAL GAIN, which adds to what the amplifier is already doing. A pulse has only two states, so the sound is switched rather than faded: a gate, not a tremolo. Cable MG OUT (pulse) → INITIAL GAIN: the MG’s pulse output into the amplifier’s control.',
        set: {
          'mg.freq': 7.4,
        },
        notes: {
          'mg.freq':
            'MG is the modulation generator, Korg’s name for an LFO (low-frequency oscillator). About five chops a second; everything about this patch follows from this rate.',
        },
        cables: [['j.mgPulse', 'j.initialGain']],
        listen:
          'the held note chopped into hard, even pieces. Turn FREQUENCY to set the chop against the tempo.',
      },
      {
        title: 'Move the filter with it',
        module: 'mod',
        why: 'A little of the same generator goes to the cutoff, so each burst is also brighter than the gaps. That is what makes it sound like a machine rather than a switch.',
        set: {
          'lpmod.mg': 2.6,
          'mg.wave': 5,
        },
        notes: {
          'lpmod.mg':
            'how much the MG moves the cutoff, so how much brighter each burst is. It comes from the same generator as the gate, so the two stay locked together.',
          'mg.wave':
            'the centre of the knob, triangle on the first output and square on the pulse output, so the gate is evenly on and off.',
        },
        listen:
          'each chop now has a brighter edge. Set MG/T.EXT to 0 and the chops go flat and dull.',
      },
    ],
    context: {
      'mg.freq': 'The rate of the gate. Everything about this patch follows from it.',
      'lpmod.mg':
        'How much brighter each burst is. The pulse is doing both jobs from one source, so they stay locked together.',
      'lpf.peak': 'The grind inside each burst.',
      'eg2.sustain': 'Must stay high. Lower it and there is nothing left for the gate to chop.',
      'hpf.cutoff': 'Stops the bottom end thumping on every gate edge.',
    },
    tweaks: [
      {
        id: 'mg.freq',
        try: 'Raise to 9.5',
        hear: 'The gate passes into audio rate and stops being a rhythm — it becomes a tone of its own.',
      },
      {
        id: 'mg.freq',
        try: 'Drop to 5',
        hear: 'A slow, deliberate stutter you could build a bar around.',
      },
      {
        id: 'lpmod.mg',
        try: 'Raise to 5',
        hear: 'Each burst opens much brighter, which reads as a harder, more percussive machine.',
      },
    ],
  },
  {
    id: 'dub-techno-sub',
    name: 'Deep Dub Sub',
    ref: 'A soft, nearly pure low tone you feel more than hear, under Basic Channel’s dub techno',
    artist: 'Dub techno',
    tags: ['bass', 'dub', '90s'],
    level: 1,
    blurb: 'A soft, almost pure low tone that you feel more than hear.',
    how: 'A triangle two octaves down with the filter closed on top of it. A triangle has hardly any harmonics to begin with, and what is left after the filter is close to a pure tone. Slow attack and release, and a little glide between notes, so nothing ever starts sharply.',
    bpm: 120,
    riff: [
      [0, 33, 3.4],
      [4, 31, 1.9],
      [6, 36, 1.9],
    ],
    steps: [
      {
        title: 'One triangle, right down',
        module: 'osc',
        why: 'One triangle right down low. A triangle has hardly any harmonics to begin with, and at this depth it is nearly a sine: a tone you feel more than hear.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '32',
          'mix.vco1': 9,
          'mix.vco2': 0,
          'vco2.wave': 'rsaw',
        },
        notes: {
          'vco1.scale':
            'VCO is voltage-controlled oscillator. 32′ on Korg’s organ-pipe footage switch puts it two octaves below the key.',
          'mix.vco2':
            'one oscillator only, high in the mixer. Oscillator 2 is off, its switch back on reverse saw.',
        },
        listen:
          'a soft, deep tone. On small speakers it may be barely there; check it on something that can reproduce low bass.',
      },
      {
        title: 'Close the filter right down',
        module: 'filter',
        why: 'Very low cutoff and almost no resonance. Anything that survives above the fundamental would give the note an edge this style does not want.',
        set: {
          'lpf.cutoff': 2.6,
          'lpf.peak': 1.8,
          'lpf.type': '1',
          'hpf.cutoff': 0,
          'hpf.peak': 0,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass removes what is above 117 Hz. Above about 4 you start to hear the triangle’s own harmonics and it stops being a sub.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance. Keep it low; more adds a hollow tone that fights the fundamental.',
          'lpf.type': 'the smoother of the two circuits, covering both filters.',
          'hpf.peak': 'the high-pass is fully out of the way.',
        },
        listen: 'the last trace of edge gone. Only a pure, round low note is left.',
      },
      {
        title: 'No sharp edges',
        module: 'amp',
        why: 'A slow-ish attack and a long release mean notes fade in and out of each other rather than being struck.',
        set: {
          'eg2.attack': 2.4,
          'eg2.decay': 6,
          'eg2.sustain': 9,
          'eg2.release': 5,
          'eg2.hold': 0,
          'out.volume': 9,
        },
        notes: {
          'eg2.attack':
            'EG2, envelope generator 2, takes the click off so each note arrives softly.',
          'eg2.hold': 'a slight settle, then held notes stay nearly full.',
          'eg2.release': 'each note tails off for almost a second, overlapping the next.',
          'out.volume': 'the overall output. Low notes need more level to be felt.',
        },
        listen: 'a line with no hard edges at all.',
      },
      {
        title: 'Slide between notes',
        module: 'glide',
        why: 'A little portamento joins the notes up, which is most of what makes a sub line sound dubby rather than programmed.',
        set: {
          'porta.time': 2.2,
        },
        notes: {
          'porta.time':
            'the pitch slides from the previous note instead of jumping. Too much and the pitch never settles.',
        },
        listen:
          'play a slow two- or three-note line. Each note bends gently into the next. Set TIME to 0 to hear it turn stiff.',
      },
    ],
    context: {
      'lpf.cutoff':
        'How pure the tone is. Above about 4 you start to hear the triangle’s own harmonics and it stops being a sub.',
      'porta.time': 'The slide between notes. Too much and the pitch never settles.',
      'eg2.attack': 'How softly each note arrives.',
      'out.volume':
        'Low notes need more level to be felt. Check this patch on something that can actually reproduce it.',
      'lpf.peak': 'Keep it low. Resonance here adds a hollow tone that fights the fundamental.',
    },
    tweaks: [
      {
        id: 'lpf.cutoff',
        try: 'Raise to 4.5',
        hear: 'The triangle’s harmonics appear and the sub becomes an ordinary bass note.',
      },
      {
        id: 'vco1.wave',
        try: 'Switch to the pulse',
        hear: 'Far more to filter out: a hollow, woody tone rather than a pure one.',
      },
      {
        id: 'porta.time',
        try: 'Raise to 4',
        hear: 'Long slides that arrive late — the note is still moving when the next one starts.',
      },
    ],
  },
  {
    id: 'ebm-sequence',
    name: 'Hard EBM Sequence',
    ref: 'Short, clipped sequence notes that snap downward as they end, the EBM of Front 242 and Nitzer Ebb',
    artist: 'EBM',
    tags: ['seq', 'industrial', '80s'],
    level: 2,
    blurb: 'A short, clipped sequence line with a downward snap at the end of every note.',
    how: 'The notes are short and the filter shuts fast, so the line is all attack. Envelope 1 is sent to pitch, and because it holds its level until the key is released, each note sits slightly sharp and then drops as it ends. On a fast pattern that reads as a mechanical snap rather than a pitch bend.',
    bpm: 134,
    riff: [
      [0, 45, 0.22],
      [0.5, 45, 0.22],
      [1, 45, 0.22],
      [1.5, 52, 0.22],
      [2, 45, 0.22],
      [2.5, 50, 0.22],
      [3, 48, 0.22],
      [3.5, 45, 0.22],
    ],
    steps: [
      {
        title: 'A hard pulse pair',
        module: 'osc',
        why: 'A narrow pulse is thin and aggressive; the square underneath gives it enough body to survive being cut very short.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 6,
          'vco1.scale': '8',
          'vco2.wave': 'sq',
          'vco2.scale': '8',
          'vco2.pitch': -0.1,
          'mix.vco1': 8,
          'mix.vco2': 6,
        },
        notes: {
          'vco1.pw':
            'VCO is voltage-controlled oscillator. PW is pulse width; past the middle the pulse gets thin and nasal.',
          'vco2.scale': 'the square adds body. Same footage, same octave.',
          'vco2.pitch': 'a slight flat offset for thickness.',
          'mix.vco2': 'the pulse leads.',
        },
        listen: 'a hard, reedy note.',
      },
      {
        title: 'Bright but not open',
        module: 'filter',
        why: 'The high-pass takes out anything that would blur the rhythm, and the resonant low-pass gives every note a hard front edge.',
        set: {
          'hpf.cutoff': 2.6,
          'hpf.peak': 3.4,
          'lpf.cutoff': 5,
          'lpf.peak': 5.5,
          'lpf.type': '2',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass removes what is below 72 Hz, keeping the pattern crisp. PEAK is Korg’s word for resonance.',
          'lpf.peak':
            'the low-pass removes what is above 600 Hz, with a resonant bark at the cutoff.',
          'lpf.type': 'the harder of the two circuits, covering both filters.',
        },
        listen: 'a tighter, barking tone with less boom.',
      },
      {
        title: 'Cut every note short',
        module: 'env',
        why: 'No sustain at all and a very quick decay. The gaps between notes are as much a part of this style as the notes. EG2/EXT (low-pass) 5.',
        set: {
          'lpmod.eg2': 5,
          'eg2.attack': 0,
          'eg2.decay': 4,
          'eg2.sustain': 0,
          'eg2.release': 1.4,
          'eg2.hold': 0,
          'out.volume': 8.5,
        },
        notes: {
          'lpmod.eg2': 'EG2 is envelope generator 2. This is the brightness of the front edge.',
          'eg2.hold': 'every note starts at once.',
          'eg2.sustain':
            'the length of each note, about an eighth of a second. This decides whether the line is hard or flowing.',
          'out.volume': 'a very short tail, and the overall output.',
        },
        listen: 'short, clipped notes with silence between. Play a sixteenth-note pattern.',
      },
      {
        title: 'A snap on the way out',
        module: 'mod',
        why: 'Envelope 1 is sent to pitch. It rises at once and holds while the key is down, so the pitch sits a little high for the note and drops when the key lets go. On a fast pattern that reads as a snap.',
        set: {
          'fmod.eg1': 1.4,
          'eg1.attack': 0,
          'eg1.delay': 0,
          'eg1.release': 1.2,
        },
        notes: {
          'fmod.eg1':
            'how far envelope 1 lifts the pitch of both oscillators, and so how hard the snap is. Past about 3 it becomes an obvious bend.',
          'eg1.delay': 'EG1 is envelope generator 1. It reaches the top instantly with no wait.',
          'eg1.release': 'how fast the pitch falls away when the note ends.',
        },
        listen:
          'a tiny downward flick at the end of each note. Set EG1/EXT to 3 and it turns into a clear bend.',
      },
    ],
    context: {
      'fmod.eg1':
        'How far the pitch sits above the note, and so how hard the snap is at the end of it. Past about 3 it becomes an obvious bend.',
      'eg1.release': 'How fast the pitch falls away when the note ends.',
      'eg2.decay':
        'The length of each note. This is the control that decides whether the line is hard or flowing.',
      'lpmod.eg2': 'The brightness of the front edge.',
      'hpf.cutoff':
        'Keeps the pattern crisp by removing the low end that would otherwise smear it.',
    },
    tweaks: [
      {
        id: 'fmod.eg1',
        try: 'Set to 0',
        hear: 'The snap goes and the line becomes an ordinary short sequence.',
      },
      {
        id: 'eg2.decay',
        try: 'Raise to 5',
        hear: 'The notes join up and the mechanical feel is lost.',
      },
      {
        id: 'lpf.peak',
        try: 'Raise to 8',
        hear: 'Each note squeals as it opens — harder, closer to acid than to EBM.',
      },
    ],
  },
  {
    id: 'acid-303-line',
    name: 'Sliding Acid Line',
    ref: 'A squelchy line where every note slides into the next, straight out of Chicago acid house',
    artist: 'Acid house',
    tags: ['seq', 'acid', '80s'],
    level: 2,
    blurb: 'A squelchy line where every note slides into the next.',
    how: 'The sliding is the point. Portamento is set long enough that notes never quite arrive before the next one starts, and the filter is closed with a fair amount of resonance so each note squelches as the envelope opens it. FILTER 1 keeps it rubbery rather than screaming.',
    bpm: 125,
    riff: [
      [0, 40, 0.22],
      [0.5, 40, 0.45],
      [1.25, 52, 0.22],
      [1.75, 40, 0.22],
      [2.25, 47, 0.45],
      [3, 40, 0.22],
      [3.5, 43, 0.45],
    ],
    steps: [
      {
        title: 'One pulse, low',
        module: 'osc',
        why: 'A single oscillator keeps the pitch slides clean. Two would slide together and sound like a chorus rather than a line.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 5,
          'vco1.scale': '16',
          'mix.vco1': 8.5,
          'mix.vco2': 0,
        },
        notes: {
          'vco1.pw':
            'VCO is voltage-controlled oscillator. PW is pulse width, from a hollow square near 0 to thin towards 10. 5 sits in between.',
          'vco1.scale': 'Korg’s octave switch in organ-pipe feet; 16′ is an octave below the key.',
          'mix.vco2': 'one oscillator only.',
        },
        listen: 'a plain, buzzy bass note.',
      },
      {
        title: 'Closed and resonant',
        module: 'filter',
        why: 'A low cutoff with enough resonance to squelch. FILTER 1 is the rounder circuit, which keeps this on the rubbery side.',
        set: {
          'lpf.cutoff': 3.4,
          'lpf.peak': 7.2,
          'lpf.type': '1',
          'hpf.cutoff': 1,
        },
        notes: {
          'lpf.cutoff': 'the low-pass removes what is above 202 Hz, so the note is dark at rest.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance, the squelch. Around 7 is rubbery; above 9 the filter starts to whistle over the line.',
          'lpf.type':
            'the rounder of the two circuits, covering both filters. FILTER 2 gives a harsher squelch.',
          'hpf.cutoff': 'the high-pass trims only sub rumble.',
        },
        listen: 'a dark, whistling note.',
      },
      {
        title: 'Open and shut on every note',
        module: 'env',
        why: 'A decent sweep with a short decay: the filter opens and closes inside each note, which is the “wow” of an acid line. EG2/EXT (low-pass) 5.6.',
        set: {
          'lpmod.eg2': 5.6,
          'eg2.attack': 0,
          'eg2.decay': 4.2,
          'eg2.sustain': 1,
          'eg2.release': 1.8,
          'eg2.hold': 0,
        },
        notes: {
          'lpmod.eg2':
            'EG2 is envelope generator 2. This sets how far the filter opens on each note.',
          'eg2.hold': 'the sweep starts at once.',
          'eg2.decay':
            'how long the squelch lasts. Short is percussive; long turns each note into a sweep.',
          'eg2.sustain': 'the filter and the level fall almost to rest while the key is held.',
          'eg2.release': 'notes stop short.',
        },
        listen: 'a “wow” on every note. Ride EG2/EXT while a pattern plays.',
      },
      {
        title: 'Slide everything',
        module: 'glide',
        why: 'Enough portamento that the pitch is still travelling when the note ends. On a fast pattern that is what makes the line liquid.',
        set: {
          'porta.time': 2.4,
          'out.volume': 8.5,
        },
        notes: {
          'porta.time':
            'the slide between notes. At 0 this is a plain resonant bass; this is the control that makes it acid.',
          'out.volume': 'the overall output.',
        },
        listen:
          'play a fast line with big jumps. Every note bends into the next. Set TIME to 0 and back to hear the difference.',
      },
    ],
    context: {
      'porta.time':
        'The slide. At 0 this is a plain resonant bass; this is the control that makes it acid.',
      'lpf.peak':
        'The squelch. Around 7 is rubbery; above 9 the filter starts to whistle over the line.',
      'lpmod.eg2': 'How far the filter opens on each note.',
      'eg2.decay':
        'How long the squelch lasts. Short is percussive, long turns each note into a sweep.',
      'lpf.type': 'FILTER 1 for a round squelch, FILTER 2 for a harsher one.',
    },
    tweaks: [
      {
        id: 'porta.time',
        try: 'Drop to 0',
        hear: 'Every note arrives exactly on its pitch. Much tighter, and much less like acid.',
      },
      {
        id: 'lpf.cutoff',
        try: 'Ride between 2 and 6 while the pattern runs',
        hear: 'The standard acid performance: the line builds from a mutter to a squeal without touching anything else.',
      },
      {
        id: 'lpf.type',
        try: 'Switch to FILTER 2',
        hear: 'Harder and dirtier. The same line moves from Chicago towards modern techno.',
      },
    ],
  },
  {
    id: 'royksopp-windup',
    name: 'Winding-Up Bass',
    ref: 'A bass that keeps winding up and never arrives, the endless climb of Röyksopp’s "Vision One"',
    artist: 'Röyksopp',
    tags: ['bass', 'electronic', '00s'],
    level: 2,
    blurb: 'A bass that sounds like it is being continuously wound up and never gets there.',
    how: 'The modulation generator is turned to its sawtooth end, where it ramps up and then snaps back to the start. Sent to the filter and, in a small amount, to pitch, it climbs repeatedly — and because the reset is instant, the ear hears the rise but not the fall, so the sound seems to keep going up. The trick is old and works every time.',
    bpm: 112,
    riff: [
      [0, 36, 3.8],
      [4, 41, 3.8],
    ],
    steps: [
      {
        title: 'A thick low pair',
        module: 'osc',
        why: 'Two sawtooths slightly apart. The climb that comes later is easier to hear on a tone that already has plenty of harmonics.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '16',
          'vco2.wave': 'rsaw',
          'vco2.scale': '16',
          'vco2.pitch': 0.2,
          'mix.vco1': 8,
          'mix.vco2': 6.5,
        },
        notes: {
          'vco2.scale':
            'VCO is voltage-controlled oscillator. Saws have every harmonic. 16′ on Korg’s organ-pipe footage switch is an octave below the key, the same octave on both.',
          'vco2.pitch': 'Oscillator 2 a little sharp, so the pair beats and sounds thick.',
          'mix.vco2': 'the first saw leads.',
        },
        listen: 'a wide, buzzy bass note.',
      },
      {
        title: 'Start the filter low',
        module: 'filter',
        why: 'The climb needs somewhere to climb from, so the filter starts low. High resonance makes the rising cutoff sing as it passes each harmonic.',
        set: {
          'lpf.cutoff': 3.2,
          'lpf.peak': 7,
          'lpf.type': '2',
          'hpf.cutoff': 1.4,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass removes what is above 176 Hz. This is the bottom of each wind-up.',
          'lpf.peak': 'PEAK is Korg’s word for resonance, the singing edge.',
          'lpf.type': 'the harder of the two circuits, covering both filters.',
          'hpf.cutoff': 'the high-pass trims only sub rumble.',
        },
        listen: 'a dark note with a whistle on top. Sweep CUTOFF up by hand to preview the climb.',
      },
      {
        title: 'Hold the note',
        module: 'amp',
        why: 'Full sustain and a longish release, so a single note lasts long enough for several turns of the climb.',
        set: {
          'eg2.attack': 0.6,
          'eg2.decay': 6,
          'eg2.sustain': 10,
          'eg2.release': 4,
          'out.volume': 8,
        },
        notes: {
          'eg2.attack': 'EG2, envelope generator 2, opens the amplifier almost at once.',
          'eg2.sustain': 'at full sustain held notes stay at full level.',
          'eg2.release': 'about half a second of tail.',
          'out.volume': 'the overall output.',
        },
        listen: 'an even held note.',
      },
      {
        title: 'Turn the generator to sawtooth',
        module: 'mod',
        why: 'The modulation generator is turned to its sawtooth end, where it ramps up and then snaps back. Sent to the filter, it climbs repeatedly, and because the reset is instant the ear hears the rise more than the fall.',
        set: {
          'mg.wave': 10,
          'mg.freq': 3.4,
          'lpmod.mg': 4.4,
        },
        notes: {
          'mg.wave':
            'MG is the modulation generator, Korg’s name for an LFO (low-frequency oscillator). At the clockwise end it is a slow rise and instant reset. At the centre it is a triangle and the effect is lost.',
          'mg.freq':
            'each climb takes about a second and a half. Slow is the whole point; fast just sounds like a wobble.',
          'lpmod.mg': 'how far the filter climbs on each turn.',
        },
        listen: 'hold a note. The tone keeps rising, resets, rises again.',
      },
      {
        title: 'A little of the same on pitch',
        module: 'mod',
        why: 'A small amount of the same sawtooth on pitch as well. Enough to feel, not enough to sound out of tune. Pitch MG/T.EXT 1.2.',
        set: {
          'fmod.mg': 1.2,
        },
        notes: {
          'fmod.mg':
            'how far the MG moves the pitch of both oscillators. Small amounts add to the illusion that it keeps going up; large ones make it a siren.',
        },
        listen:
          'the note now leans slightly sharp as each climb goes on, then drops back at the reset. Set it to 0 and back to hear the effect.',
      },
    ],
    context: {
      'mg.wave':
        'At the clockwise end this is a sawtooth: a slow rise and an instant reset. At the centre it is a triangle, which rises and falls evenly and loses the effect.',
      'mg.freq':
        'How long each wind-up takes. Slow is the whole point — fast just sounds like a wobble.',
      'lpmod.mg': 'How far the filter climbs on each turn.',
      'fmod.mg': 'The pitch climb. Small amounts add to the illusion; large ones make it a siren.',
      'lpf.peak': 'The resonance that sings as the cutoff passes each harmonic on the way up.',
    },
    tweaks: [
      {
        id: 'mg.wave',
        try: 'Turn fully anticlockwise',
        hear: 'A reverse sawtooth: it now winds down instead of up, which sounds like something losing power.',
      },
      {
        id: 'mg.freq',
        try: 'Raise to 6',
        hear: 'The climbs come fast enough to turn into a rhythmic ratchet.',
      },
      {
        id: 'fmod.mg',
        try: 'Raise to 3',
        hear: 'The pitch climb becomes obvious and the bass turns into a siren.',
      },
    ],
  },
  {
    id: 'kimbie-lofi-bass',
    name: 'Lo-Fi Noise Bass',
    ref: 'A bass note with hiss filtered into it so it sounds recorded, as rough as Mount Kimbie make theirs',
    artist: 'Mount Kimbie',
    tags: ['bass', 'electronic', '10s'],
    level: 2,
    blurb:
      'A bass note with a bed of hiss filtered into it, so it sounds recorded rather than generated.',
    how: 'The fourth waveform position swaps Oscillator 1 for the noise generator — but Oscillator 2 carries on as normal. That gives a pitched note and a layer of noise going through the same two filters together, which is what makes it read as a rough recording rather than a clean synth line.',
    bpm: 108,
    riff: [
      [0, 38, 1.4],
      [1.5, 38, 0.45],
      [2, 45, 1.4],
      [3.5, 43, 0.45],
      [4, 38, 1.9],
      [6, 36, 1.9],
    ],
    steps: [
      {
        title: 'Noise in place of Oscillator 1',
        module: 'osc',
        why: 'The noise generator takes Oscillator 1’s place, but Oscillator 2 carries on as normal. That gives a pitched note and a layer of hiss going through the same filters together.',
        set: {
          'vco1.wave': 'noise',
          'mix.vco1': 4,
          'vco2.wave': 'rsaw',
          'vco2.scale': '16',
          'vco2.pitch': 0,
          'mix.vco2': 8.5,
        },
        notes: {
          'vco2.wave':
            'VCO is voltage-controlled oscillator, but this position swaps Oscillator 1 for the noise generator.',
          'mix.vco1': 'now the noise level, the amount of grit.',
          'vco2.pitch': 'Oscillator 2 plays the note, an octave below the key, in tune.',
          'mix.vco2':
            'the note itself. Keep it well above the noise or the pitch stops being clear.',
        },
        listen: 'a bright bass note with hiss round it.',
      },
      {
        title: 'Filter the pair together',
        module: 'filter',
        why: 'Both go through the same filters, which is what glues them together. The high-pass keeps the noise from piling up at the bottom, and the low-pass keeps it from hissing over the top.',
        set: {
          'hpf.cutoff': 1.8,
          'hpf.peak': 2.4,
          'lpf.cutoff': 4.2,
          'lpf.peak': 5,
          'lpf.type': '2',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass removes what is below 42 Hz. PEAK is Korg’s word for resonance.',
          'lpf.peak':
            'the low-pass removes what is above 348 Hz; this sets how much hiss comes through with the note.',
          'lpf.type':
            'the harder of the two circuits, covering both filters, for a slightly dirty edge.',
        },
        listen: 'the hiss turning into a soft, dark rumble inside the note, like tape.',
      },
      {
        title: 'A soft front',
        module: 'env',
        why: 'A slight attack rather than an instant one takes the click off the front of each note, which helps the sound pass as something recorded. EG2/EXT (low-pass) 3.4.',
        set: {
          'lpmod.eg2': 3.4,
          'eg2.attack': 1.6,
          'eg2.decay': 5,
          'eg2.sustain': 5,
          'eg2.release': 2.4,
          'out.volume': 8.5,
        },
        notes: {
          'lpmod.eg2': 'EG2 is envelope generator 2. A small lift of the filter on each note.',
          'eg2.attack': 'the soft front. At 0 the note clicks, which gives the game away.',
          'eg2.sustain': 'the note settles to half level and brightness while held.',
          'out.volume': 'a short tail, and the overall output.',
        },
        listen: 'rounded note starts. Set ATTACK to 0 and hear the click come back.',
      },
      {
        title: 'Let the tone drift',
        module: 'mod',
        why: 'A very slow movement on the cutoff and a hint of glide. Too slow to hear as modulation, but it keeps repeated notes from sounding identical.',
        set: {
          'mg.wave': 5,
          'mg.freq': 2,
          'lpmod.mg': 1.8,
          'porta.time': 1.2,
        },
        notes: {
          'mg.wave':
            'MG is the modulation generator, Korg’s name for an LFO (low-frequency oscillator). A triangle moves smoothly.',
          'mg.freq': 'about one cycle every three and a half seconds.',
          'lpmod.mg': 'the slow drift in brightness.',
          'porta.time': 'a short slide between notes, softening the changes.',
        },
        listen: 'repeat one note for a few bars. Some come out slightly brighter than others.',
      },
    ],
    context: {
      'mix.vco1':
        'The noise level, because Oscillator 1 has been swapped for the noise generator. This is the amount of grit.',
      'mix.vco2': 'The note itself. Keep it well above the noise or the pitch stops being clear.',
      'lpf.cutoff': 'How much hiss comes through with the note.',
      'hpf.cutoff': 'Stops the noise piling up underneath the bass.',
      'eg2.attack': 'The soft front. At 0 the note clicks, which gives the game away.',
      'lpmod.mg': 'The slow drift that stops repeated notes sounding identical.',
    },
    tweaks: [
      {
        id: 'mix.vco1',
        try: 'Raise to 7',
        hear: 'The noise takes over and the bass turns into filtered weather with a pitch behind it.',
      },
      {
        id: 'mix.vco1',
        try: 'Turn to 0',
        hear: 'A clean, ordinary sawtooth bass. Switching between the two shows how much work the noise is doing.',
      },
      {
        id: 'porta.time',
        try: 'Raise to 3',
        hear: 'The pitch sags between notes, which adds to the worn, second-hand feel.',
      },
    ],
  },
  {
    id: 'yorke-amok-lead',
    name: 'Unsteady Narrow Lead',
    ref: 'A thin, nervous, slurring lead that never sits still, from the restless world of Atoms for Peace’s AMOK',
    artist: 'Thom Yorke',
    tags: ['lead', 'electronic', '10s'],
    level: 2,
    blurb: 'A thin, nervous lead that slides between notes and never quite sits still.',
    how: 'Two narrow pulses a hair apart give a reedy tone with a slow beat in it. The high-pass takes the body out so the line sits above a track rather than in it, and FILTER 2 adds an edge. What makes it restless is two very slow movements that have nothing to do with the notes: a fraction of a semitone of drift on the pitch, and a slow rise and fall of the low-pass. Portamento slurs every note into the next.',
    bpm: 92,
    riff: [
      [0, 64, 0.9],
      [1, 67, 0.45],
      [1.5, 69, 1.4],
      [3, 67, 0.9],
      [4, 62, 0.9],
      [5, 64, 0.45],
      [5.5, 60, 2.4],
    ],
    steps: [
      {
        title: 'Two narrow pulses',
        module: 'osc',
        why: 'Both oscillators go to thin pulse waves at the same octave, with the second pulled a fraction flat. The result is reedy and narrow, with a slow beat running through it. WAVE FORM narrow pulse on VCO 2.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 7,
          'vco1.scale': '8',
          'vco2.wave': 'npulse',
          'vco2.scale': '8',
          'vco2.pitch': -0.09,
          'mix.vco1': 7.5,
          'mix.vco2': 5.5,
        },
        notes: {
          'vco1.pw':
            'VCO means voltage-controlled oscillator, the part that makes the raw tone. PW is pulse width; at 7 it leans towards the thin, nasal end. Lower it for a fuller tone.',
          'vco2.wave':
            'Oscillator 2 has no PW knob, so its narrow pulse is fixed. It matches the reedy colour of Oscillator 1.',
          'vco2.scale':
            'SCALE is Korg’s octave switch, in organ-pipe feet. The two switches have different ranges, but 8′ on both is the same octave.',
          'vco2.pitch':
            'Oscillator 2 a fifth of a semitone flat, so the two pulses drift in and out of step.',
          'mix.vco2': 'the mixer. Oscillator 2 sits lower, as colour.',
        },
        listen:
          'hold a note and hear the slow beat. Turn VCO2 LEVEL to 0 and it goes still and thinner.',
      },
      {
        title: 'Take the body out',
        module: 'filter',
        why: 'The two filters in series take weight off the bottom and brightness off the top, leaving a narrow band that sits above a track rather than in it.',
        set: {
          'hpf.cutoff': 3.4,
          'hpf.peak': 3,
          'lpf.cutoff': 5.2,
          'lpf.peak': 5.4,
          'lpf.type': '2',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter removes everything below this point. The body of the note goes, leaving room for bass and kick. Raise it and the line thins further.',
          'hpf.peak':
            'PEAK is Korg’s word for resonance, a boost at the cutoff. A little gives the bottom edge of the band a slight honk.',
          'lpf.peak':
            'the low-pass filter cuts the highs. With this much resonance the top of the band gets a nasal, vocal edge.',
          'lpf.type':
            'the harder of the two circuits, and it switches both filters. It gives the top an edge.',
        },
        listen:
          'the tone going from buzzy to narrow and vocal. Flip between FILTER 1 and FILTER 2 on a held note to hear the edge come and go.',
      },
      {
        title: 'Soft front, long tail',
        module: 'amp',
        why: 'Envelope 2 shapes the loudness of every note. Here it softens the front and lets the tail hang on, so quick phrases blur slightly together.',
        set: {
          'eg2.attack': 2.4,
          'eg2.decay': 5.6,
          'eg2.sustain': 6.5,
          'eg2.release': 4.2,
          'out.volume': 8.5,
        },
        notes: {
          'eg2.attack':
            'envelope 2 (EG, envelope generator) opens the VCA, the voltage-controlled amplifier. 32 ms is a short fade in that takes the click off the start without sounding slow.',
          'eg2.sustain':
            'after the peak the level eases down over half a second to about two thirds, so held notes settle a little quieter.',
          'eg2.release':
            'how long a note fades after you let go. Long enough that notes overlap where the line moves quickly; shorter makes them separate.',
          'out.volume': 'the overall output level.',
        },
        listen:
          'a soft front on each note and a tail after you let go. Play a quick run and hear the notes run into each other.',
      },
      {
        title: 'Two slow movements',
        module: 'mod',
        why: 'One slow modulation generator now moves both the pitch and the low-pass, well under a cycle a second, so the line wanders in a way that has nothing to do with the notes. MG/T.EXT 1.5 (pitch). MG/T.EXT 2.6 (low-pass).',
        set: {
          'mg.wave': 5,
          'mg.freq': 3.2,
          'fmod.mg': 1.5,
          'lpmod.mg': 2.6,
        },
        notes: {
          'mg.wave':
            'MG is Korg’s name for the LFO (low-frequency oscillator), a source of slow, repeating movement. A triangle rises and falls smoothly; at 0.56 Hz one cycle takes nearly two seconds.',
          'fmod.mg':
            'how far the MG moves the pitch of both oscillators. A fraction of a semitone, which sounds like an instrument drifting out of tune rather than vibrato. Past about 2 it turns into ordinary vibrato.',
          'lpmod.mg':
            'how far the same MG sweeps the low-pass cutoff, so the tone opens and closes under the line in step with the drift.',
        },
        listen:
          'hold one long note and hear the pitch sag and lift while the tone brightens and darkens. Turn FREQUENCY up to hear it become a wobble.',
      },
      {
        title: 'Slur the notes together',
        module: 'glide',
        why: 'Portamento makes each note slide into the next instead of jumping, which stops the line sounding typed in.',
        set: {
          'porta.time': 2.6,
        },
        notes: {
          'porta.time':
            'the glide time, about a third of a second here. At 0 the pitch jumps; higher and every interval becomes a slow slur.',
        },
        listen:
          'play two notes a few semitones apart and hear the pitch travel between them. Set TIME to 0 and the patch turns stiff and much of its character goes.',
      },
    ],
    context: {
      'fmod.mg':
        'The drift. Keep it under about 2 — past that it turns into ordinary vibrato and the unease goes.',
      'lpmod.mg':
        'How far the tone opens and closes under the line. Both movements run from one modulation generator, so they drift in step.',
      'mg.freq':
        'The speed of the drift. Slower than the phrase is the point: the two should never line up.',
      'hpf.cutoff':
        'How much body the lead keeps. Raise it and the line thins out and sits higher above the track.',
      'porta.time':
        'The slide between notes. At 0 the patch turns stiff and much of the character goes.',
      'vco2.pitch':
        'The slow beat between the two oscillators. A hair either side of 0 is all it needs.',
    },
    tweaks: [
      {
        id: 'porta.time',
        try: 'Raise to 4',
        hear: 'Long slides that arrive late — the line stops landing on the beat.',
      },
      {
        id: 'fmod.mg',
        try: 'Raise to 3',
        hear: 'The drift becomes a seasick wobble.',
      },
      {
        id: 'lpf.type',
        try: 'Switch to FILTER 1',
        hear: 'Rounder and politer: the same line with the edge sanded off.',
      },
      {
        id: 'hpf.cutoff',
        try: 'Drop to 0',
        hear: 'The body comes back and it stops being a lead and starts being a bass.',
      },
    ],
  },
  {
    id: 'radiohead-warped-keys',
    name: 'Warped Electric Keys',
    ref: 'Softly struck electric keys with a slow wow like stretched tape, the warped sound of Radiohead’s Kid A',
    artist: 'Radiohead',
    tags: ['keys', 'electronic', '00s'],
    level: 2,
    blurb:
      'Struck keys with a soft attack and a slow wow, as though the tape carrying them is stretched.',
    how: 'A triangle gives the soft, hollow tone of an electric piano, and a square an octave up adds the tine. Both are struck rather than held: instant attack, a decay of about a second, and a low sustain. The warp is a very slow modulation generator on pitch, well under a cycle a second and deep enough to hear — the sound of a tape that has been played too many times.',
    bpm: 76,
    riff: [
      [0, 55, 1.8],
      [0, 64, 1.8],
      [2, 57, 1.8],
      [2, 65, 1.8],
      [4, 53, 1.8],
      [4, 60, 1.8],
      [6, 58, 1.8],
      [6, 62, 1.8],
    ],
    steps: [
      {
        title: 'Triangle with a square on top',
        module: 'osc',
        why: 'A soft triangle at the root and a quiet square an octave up. Together they give the hollow body and hard tine of an electric piano.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '8',
          'vco2.wave': 'sq',
          'vco2.scale': '4',
          'vco2.pitch': 0.12,
          'mix.vco1': 8,
          'mix.vco2': 3.2,
        },
        notes: {
          'vco1.wave':
            'VCO means voltage-controlled oscillator, the part that makes the raw tone. A triangle is close to a pure tone, which is where the softness comes from.',
          'vco2.scale':
            'SCALE is the octave switch in organ-pipe feet. Oscillator 2’s range sits an octave above Oscillator 1’s, so 4′ against 8′ is one octave up. The square adds the hard edge.',
          'vco2.pitch': 'nudges Oscillator 2 a little sharp so the two do not lock together.',
          'mix.vco2': 'the mixer. The square is kept low so it adds edge without taking over.',
        },
        listen:
          'turn VCO2 LEVEL up and the tone gets glassier and harder; down to 0 and it goes soft and flute-like.',
      },
      {
        title: 'Strike, do not hold',
        module: 'env',
        why: 'Envelope 2 now gives every note the shape of something struck: it hits at once, dies back over about a second, and a little is left while the key is held.',
        set: {
          'eg2.attack': 0,
          'eg2.decay': 6.4,
          'eg2.sustain': 2.4,
          'eg2.release': 3.4,
          'eg2.hold': 0,
        },
        notes: {
          'eg2.attack':
            'envelope 2 (EG2, the envelope generator that opens the amplifier) reaches full straight away, so the note starts with a hit.',
          'eg2.sustain':
            'the level falls for about a second to a quarter of full. At SUSTAIN 0 the note vanishes; at 10 it stops sounding struck.',
          'eg2.release':
            'a short fade after you let go, so notes end softly rather than cutting off.',
          'eg2.hold': 'no pause at full before the decay starts.',
        },
        listen:
          'hold a note and hear it hit, then sink to a quiet tail. Tap short notes and they sound plucked.',
      },
      {
        title: 'Darken it as it decays',
        module: 'filter',
        why: 'Envelope 2 now sweeps the low-pass as well as the volume, so the tone dulls as the note dies, as a struck string does. EG2/EXT 3.4 (low-pass).',
        set: {
          'lpf.cutoff': 4.6,
          'lpf.peak': 2.6,
          'lpf.type': '1',
          'lpmod.eg2': 3.4,
          'hpf.cutoff': 1.8,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass filter keeps the lows and cuts the highs. This is the resting point, fairly dark.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance, a boost at the cutoff. A little keeps the top from going woolly.',
          'lpf.type': 'the smoother of the two circuits.',
          'lpmod.eg2':
            'how far envelope 2 lifts the cutoff on each note. The brightness arrives with the hit and falls with the decay.',
          'hpf.cutoff': 'the high-pass filter trims only the sub-bass.',
        },
        listen:
          'a bright strike and a dark tail. Turn EG2/EXT to 0 and the decay sounds unnaturally even.',
      },
      {
        title: 'Warp the pitch',
        module: 'mod',
        why: 'A slow bend on the pitch gives the wow of a stretched tape. MG/T.EXT 2.2 (pitch).',
        set: {
          'mg.wave': 5,
          'mg.freq': 2.4,
          'fmod.mg': 2.2,
        },
        notes: {
          'mg.wave':
            'MG, the modulation generator, is Korg’s name for the LFO (low-frequency oscillator). A triangle at about a third of a cycle a second bends the pitch smoothly sharp and flat.',
          'fmod.mg':
            'the depth of the bend on both oscillators, about half a semitone. This is the whole character of the patch. Less sounds like a slight detune; more sounds seasick.',
        },
        listen:
          'hold a note and hear the pitch lean flat and back, about one slow bend per note. Turn FREQUENCY up and it stops sounding like tape and becomes vibrato.',
      },
    ],
    context: {
      'fmod.mg':
        'The depth of the warp — about half a semitone here. This is the whole character of the patch.',
      'mg.freq': 'The speed of the warp. Keep it slow: one slow bend per note or so.',
      'eg2.decay': 'How long each key rings before it dies back to the sustain.',
      'eg2.sustain':
        'How much is left while the key is held. At 0 the note vanishes; at 10 it stops being a struck sound.',
      'mix.vco2':
        'The tine on the front of the strike. Turn it up and the keys get glassier and harder.',
      'lpmod.eg2':
        'The tone dulling as the note fades. Take it to 0 and the decay sounds unnaturally even.',
    },
    tweaks: [
      {
        id: 'mg.freq',
        try: 'Drop to 1.2',
        hear: 'One slow bend across several notes — badly aligned tape rather than a wobble.',
      },
      {
        id: 'fmod.mg',
        try: 'Raise to 4',
        hear: 'The warp turns into a queasy, seasick pitch swing.',
      },
      {
        id: 'eg2.decay',
        try: 'Cut to 4',
        hear: 'Short, dry plinks — closer to a toy piano.',
      },
      {
        id: 'mix.vco2',
        try: 'Raise to 6',
        hear: 'A harder, bell-like strike on every note.',
      },
    ],
  },
  {
    id: 'portishead-harsh-lead',
    name: 'Wiry Detuned Lead',
    ref: 'Two oscillators pulled far apart to grind and sour: a wiry lead from Portishead’s harsher Third',
    artist: 'Portishead',
    tags: ['lead', 'electronic', '00s'],
    level: 2,
    blurb:
      'A hard, wiry lead with two oscillators pulled far enough apart to grind against each other.',
    how: 'Both oscillators run at almost full level into FILTER 2, which distorts as it is driven — that is where the grit comes from rather than from any effect. They are detuned by well over a semitone, so instead of a pleasant chorus you get a fast, sour beating. The high-pass takes the bottom out and a fair amount of PEAK on the low-pass gives the midrange its nasal bite.',
    bpm: 84,
    riff: [
      [0, 58, 1.4],
      [1.5, 61, 0.9],
      [2.5, 63, 2.4],
      [5, 61, 0.9],
      [6, 58, 1.9],
    ],
    steps: [
      {
        title: 'A saw and a square, sourly detuned',
        module: 'osc',
        why: 'A saw and a square, both loud, pulled a semitone and a half apart. Too far to sound like one instrument and not far enough to sound like two, so they grind.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'sq',
          'vco2.scale': '8',
          'vco2.pitch': 0.62,
          'mix.vco1': 9,
          'mix.vco2': 8.5,
        },
        notes: {
          'vco1.wave':
            'VCO means voltage-controlled oscillator. The reverse sawtooth is bright and buzzy, full of harmonics.',
          'vco2.wave':
            'the square is hollower. 8′ on both oscillators is the same octave on this synth.',
          'vco2.pitch':
            'Oscillator 2 a semitone and a half sharp. Pull it back under 0.2 and the lead turns sweet.',
          'mix.vco2':
            'both near the top. That much level drives the filters hard, which the next step uses.',
        },
        listen:
          'a fast, sour beating on every note. Set PITCH to 0 and hear it go clean and still.',
      },
      {
        title: 'Drive FILTER 2',
        module: 'filter',
        why: 'The low-pass closes to the midrange and FILTER 2 is driven hard by the loud mixer, so the grit comes from the filter itself rather than from an effect.',
        set: {
          'lpf.cutoff': 4.8,
          'lpf.peak': 7,
          'lpf.type': '2',
        },
        notes: {
          'lpf.cutoff':
            'the low-pass filter cuts the highs above this point. Around 500 Hz leaves a boxy midrange tone.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance, a boost at the cutoff. At 7 it gives the midrange a nasal bite; past 8 it starts to whistle over the note.',
          'lpf.type':
            'the more aggressive circuit. It overloads sooner than FILTER 1, and with both oscillators near full it answers with distortion.',
        },
        listen:
          'flip to FILTER 1 on a held note. The patch stays loud but goes clean; back on FILTER 2 the grit returns.',
      },
      {
        title: 'Take the bottom out',
        module: 'filter',
        why: 'The high-pass takes the bottom out, which is what makes the lead wiry rather than fat.',
        set: {
          'hpf.cutoff': 3.8,
          'hpf.peak': 5,
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter removes everything below this. Low notes lose their weight, leaving hard midrange and nothing underneath. This is the difference between a lead and a bass here.',
          'hpf.peak':
            'resonance on the high-pass, a boost at 166 Hz. With the low-pass resonance at the other end, the sound is squeezed into a narrow, honky band.',
        },
        listen:
          'play low on the keyboard and hear how little weight there is. Turn the high-pass CUTOFF down to 0 and the body comes back.',
      },
      {
        title: 'Play it hard',
        module: 'amp',
        why: 'Envelope 2 sets how each note is played: fast in, held nearly at full and stopped quickly, so the distortion is there from the first moment. EG2/EXT 2.4 (low-pass).',
        set: {
          'eg2.attack': 0.8,
          'eg2.decay': 5.5,
          'eg2.sustain': 8.5,
          'eg2.release': 2.6,
          'lpmod.eg2': 2.4,
          'out.volume': 7,
        },
        notes: {
          'eg2.attack':
            'envelope 2 (EG2) opens the VCA, the voltage-controlled amplifier. Ten milliseconds is effectively instant.',
          'eg2.sustain':
            'a small dip after the peak, then held notes stay close to full and keep grinding.',
          'eg2.release': 'a short tail, so notes end cleanly.',
          'lpmod.eg2':
            'envelope 2 also lifts the low-pass cutoff a little at the start of each note, for extra bite on the front.',
          'out.volume': 'kept down because the driven filter is already loud.',
        },
        listen: 'a brighter snarl at the start of each note that settles within half a second.',
      },
    ],
    context: {
      'vco2.pitch':
        'The sourness. Around 0.6 is a fast grinding beat; pull it back under 0.2 and the lead turns sweet.',
      'lpf.type': 'FILTER 2 is doing the distorting. On FILTER 1 the same patch is loud but clean.',
      'lpf.peak':
        'The nasal bite. Past 8 the resonance starts to whistle over the top of the note.',
      'hpf.cutoff':
        'How much bottom is left. This is the difference between a lead and a bass here.',
      'mix.vco1':
        'The drive into the filter. Both levels near the top is what overloads it — turn them down for the same patch, clean.',
      'out.volume':
        'Kept down because the filter is being driven hard and the output is already loud.',
    },
    tweaks: [
      {
        id: 'mix.vco2',
        try: 'Drop to 3',
        hear: 'The grinding stops and a plain, hard saw lead is left.',
      },
      {
        id: 'vco2.pitch',
        try: 'Set to 5 (an octave up)',
        hear: 'The two lock into tune and the sourness becomes brightness.',
      },
      {
        id: 'lpf.type',
        try: 'Switch to FILTER 1',
        hear: 'Same notes, no dirt — you can hear exactly what the circuit was adding.',
      },
      {
        id: 'hpf.peak',
        try: 'Raise to 8',
        hear: 'A honking resonance at the bottom edge, like a cheap speaker.',
      },
    ],
  },
  {
    id: 'aphex-glass-pad',
    name: 'Glass Fifths Pad',
    ref: 'A clean, glassy pad of open fifths fading in and out with no edges, from Aphex Twin’s Selected Ambient Works',
    artist: 'Aphex Twin',
    tags: ['pad', 'ambient', '90s'],
    level: 2,
    blurb: 'A clean, glassy pad built on open fifths, fading in and out with no edges.',
    how: 'A triangle and a square a fifth apart give a hollow, bell-like tone with very few harmonics to get in the way. The low-pass stays high with just enough PEAK to put a shine on the top, and the high-pass clears the bottom so nothing muddies the chord. Everything else is the envelope: a slow fade in, a hold at full, and a release long enough that chords overlap.',
    bpm: 60,
    riff: [
      [0, 60, 3.8],
      [0, 67, 3.8],
      [0, 72, 3.8],
      [4, 58, 3.8],
      [4, 65, 3.8],
      [4, 70, 3.8],
    ],
    steps: [
      {
        title: 'A triangle and a fifth',
        module: 'osc',
        why: 'A triangle and a square a fifth apart. Both are low in harmonics, so the tone is clean and hollow, and a fifth is open enough to sit under anything without deciding between major and minor.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '8',
          'vco2.wave': 'sq',
          'vco2.scale': '8',
          'vco2.pitch': 2.92,
          'mix.vco1': 8,
          'mix.vco2': 4.6,
        },
        notes: {
          'vco1.wave':
            'VCO means voltage-controlled oscillator, the raw tone source. A triangle is soft and nearly pure.',
          'vco2.wave': 'a square is hollow and woody. 8′ on both is the same octave on this synth.',
          'vco2.pitch': 'tunes Oscillator 2 up a fifth. At 0 both play the same note.',
          'mix.vco2': 'the fifth sits under the root, so you still hear which note you played.',
        },
        listen:
          'each key gives two notes, the root and the fifth above. Turn VCO2 LEVEL to 0 to hear the plain triangle.',
      },
      {
        title: 'Shine, not bite',
        module: 'filter',
        why: 'The filters barely cut here. The low-pass stays open with a little resonance for a shine on top, and the high-pass clears the bottom so nothing muddies the chord.',
        set: {
          'lpf.cutoff': 7,
          'lpf.peak': 3.4,
          'lpf.type': '1',
          'hpf.cutoff': 2.6,
          'hpf.peak': 1.5,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass filter cuts highs above this point. It stays where it started, well open, because there is little to cut.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance, a boost at the cutoff. A small amount lifts the top edge, which reads as glass. Past about 6 it whistles and the glass turns to metal.',
          'lpf.type': 'the smoother circuit, for a clean tone.',
          'hpf.peak':
            'the high-pass filter removes the lows below about 72 Hz, with a slight bump there.',
        },
        listen:
          'a faint sheen at the top of the note. Sweep the low-pass PEAK from 0 to 5 to hear the glass appear.',
      },
      {
        title: 'Fade in, hold, fade out',
        module: 'amp',
        why: 'Envelope 2 turns the sound into a pad: a slow fade in, a pause at full and a long fade out, with no edges anywhere.',
        set: {
          'eg2.attack': 7,
          'eg2.hold': 6,
          'eg2.decay': 7,
          'eg2.sustain': 8.5,
          'eg2.release': 8,
          'out.volume': 9,
        },
        notes: {
          'eg2.attack':
            'envelope 2 (EG2) opens the VCA, the voltage-controlled amplifier. Nearly a second to arrive; below about 5 it stops being a pad.',
          'eg2.hold':
            'the K-2’s extra stage keeps envelope 2 at full before the decay begins, so the note does not start sinking the moment it arrives.',
          'eg2.sustain': 'a slow, small drop to a high level.',
          'eg2.release':
            'the fade after you let go, long enough for one chord to still be fading as the next arrives. Most of what makes a pad sound continuous.',
          'out.volume': 'the overall output level, set high.',
        },
        listen:
          'no edge at the start or end. Let go of a note and hear it take several seconds to die away.',
      },
      {
        title: 'A slow shimmer',
        module: 'mod',
        why: 'A very slow movement on the low-pass cutoff moves the top edge up and down. Small enough that you notice it only when it stops. MG/T.EXT 2.2 (low-pass).',
        set: {
          'mg.wave': 5,
          'mg.freq': 1.6,
          'lpmod.mg': 2.2,
        },
        notes: {
          'mg.wave':
            'MG, the modulation generator, is Korg’s name for the LFO (low-frequency oscillator). At 0.24 Hz one cycle takes about four seconds.',
          'lpmod.mg':
            'how far the MG sweeps the low-pass cutoff. Keep it small; this pad is about stillness.',
        },
        listen:
          'hold a note for ten seconds and hear the shine rise and fall. Turn MG/T.EXT to 0 and the pad goes static.',
      },
    ],
    context: {
      'eg2.attack': 'How long the chord takes to arrive. Below about 5 it stops being a pad.',
      'eg2.hold':
        'Keeps the chord at full before the decay begins, so it does not start sinking the moment it arrives.',
      'eg2.release':
        'The overlap between chords. This is most of what makes a pad sound continuous.',
      'vco2.pitch':
        'The fifth. At 0 both oscillators play the same note; at 2.92 they are a fifth apart.',
      'lpf.peak':
        'The shine on the top. Past about 6 it starts to whistle and the glass turns to metal.',
      'lpmod.mg': 'The slow shimmer. Keep it small — this pad is about stillness.',
    },
    tweaks: [
      {
        id: 'vco2.pitch',
        try: 'Set to 2.1 (a fourth)',
        hear: 'A more suspended, unresolved chord under the same notes.',
      },
      {
        id: 'lpf.peak',
        try: 'Raise to 7',
        hear: 'The top edge sings and the pad turns metallic.',
      },
      {
        id: 'eg2.attack',
        try: 'Cut to 3',
        hear: 'The chords arrive almost at once — an organ rather than a pad.',
      },
      {
        id: 'hpf.cutoff',
        try: 'Raise to 5',
        hear: 'All the weight goes and the pad floats well above the bass.',
      },
    ],
  },
  {
    id: 'ymo-bright-lead',
    name: 'Bright Melodic Lead',
    ref: 'Two saws an octave apart with a light vibrato, carrying a tune over a busy Yellow Magic Orchestra arrangement',
    artist: 'Yellow Magic Orchestra',
    tags: ['lead', 'electronic', '70s'],
    level: 1,
    blurb: 'A clean, carrying lead line with an octave on top and a light vibrato.',
    how: 'Two sawtooths an octave apart, both well up in the mixer, with the filter left open enough that the top octave still comes through. There is a small filter movement on each note so it has a front edge rather than just switching on, and a light vibrato so the long notes sound played. Everything about this patch is aimed at being heard over a busy arrangement.',
    bpm: 128,
    riff: [
      [0, 72, 0.45],
      [0.5, 74, 0.45],
      [1, 76, 0.9],
      [2, 74, 0.45],
      [2.5, 72, 0.45],
      [3, 69, 0.9],
      [4, 71, 0.45],
      [4.5, 72, 0.45],
      [5, 74, 1.4],
      [6.5, 72, 1.4],
    ],
    steps: [
      {
        title: 'Saw with a saw an octave above',
        module: 'osc',
        why: 'Two sawtooths an octave apart. The upper octave is what makes a lead carry over a busy arrangement. WAVE FORM reverse saw on both VCOs.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'rsaw',
          'vco2.scale': '4',
          'vco2.pitch': 0.08,
          'mix.vco1': 8,
          'mix.vco2': 5.4,
        },
        notes: {
          'vco2.wave':
            'VCO means voltage-controlled oscillator. The reverse sawtooth is bright and buzzy, with every harmonic.',
          'vco2.scale':
            'SCALE is the octave switch in organ-pipe feet. Oscillator 2’s range sits an octave above Oscillator 1’s, so 4′ puts it one octave up.',
          'vco2.pitch': 'a slight offset so the octave is not locked, adding a little movement.',
          'mix.vco2':
            'the octave is quieter than the root, so it adds brightness without changing which note you hear.',
        },
        listen: 'raise VCO2 LEVEL and the lead cuts through more; lower it and the line sits back.',
      },
      {
        title: 'Open, with a little edge',
        module: 'filter',
        why: 'The filters stay open enough to keep the top octave, with a little resonance to sharpen the tone.',
        set: {
          'lpf.cutoff': 6.4,
          'lpf.peak': 3.6,
          'lpf.type': '1',
          'hpf.cutoff': 1.4,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass filter cuts the highs. Slightly below where it started, taking off some fizz while keeping the octave.',
          'lpf.peak':
            'Korg’s word for resonance, a boost at the cutoff. Enough to sharpen the tone, not enough to squeal.',
          'lpf.type': 'the cleaner of the two circuits.',
          'hpf.cutoff': 'the high-pass filter only trims sub-bass.',
        },
        listen:
          'sweep the low-pass CUTOFF down to 4 and hear the upper octave disappear into the root. Too low and the octave you added is lost.',
      },
      {
        title: 'A front edge on each note',
        module: 'env',
        why: 'Envelope 2 now sweeps the low-pass on each note as well as the volume, giving every note a front edge you can hear at speed. EG2/EXT 3.2 (low-pass).',
        set: {
          'lpmod.eg2': 3.2,
          'eg2.attack': 0.4,
          'eg2.decay': 5.2,
          'eg2.sustain': 7.5,
          'eg2.release': 2.4,
          'out.volume': 8.5,
        },
        notes: {
          'lpmod.eg2':
            'how far envelope 2 (EG2, the main envelope generator) lifts the cutoff on each note. Raise it for a more percussive, plucked line.',
          'eg2.attack': 'near instant, so the edge lands on the beat.',
          'eg2.sustain':
            'the brightness falls back over about a third of a second and settles a little lower while the note holds.',
          'eg2.release': 'short, so fast notes stay separate.',
          'out.volume': 'overall output level.',
        },
        listen:
          'a quick bright “tah” at the start of each note. Play a fast run with EG2/EXT at 0 and hear the notes run together.',
      },
      {
        title: 'A little vibrato',
        module: 'mod',
        why: 'A light vibrato, shallow and about five cycles a second. It only shows on the long notes, which is where a player would use it. MG/T.EXT 1.2 (pitch).',
        set: {
          'mg.wave': 5,
          'mg.freq': 7.2,
          'fmod.mg': 1.2,
        },
        notes: {
          'mg.wave':
            'MG, the modulation generator, is Korg’s name for the LFO (low-frequency oscillator). Five to six cycles a second is about what a hand does.',
          'fmod.mg':
            'the vibrato depth on both oscillators. Keep it under about 2 or it stops sounding like a player.',
        },
        listen:
          'long notes waver gently while short ones barely show it. Raise MG/T.EXT to 4 to hear it turn into a warble.',
      },
    ],
    context: {
      'mix.vco2':
        'The octave on top. This is the knob that decides whether the lead cuts through or sits back.',
      'lpf.cutoff': 'How bright the line is. Too low and the octave you added disappears.',
      'lpmod.eg2':
        'The edge at the front of each note. Raise it for a more percussive, plucked line.',
      'fmod.mg': 'Vibrato depth. Keep it under about 2 or it stops sounding like a player.',
      'mg.freq': 'Vibrato speed. Five to six cycles a second is what a hand does.',
      'eg2.release': 'Kept short so fast notes stay separate.',
    },
    tweaks: [
      {
        id: 'lpmod.eg2',
        try: 'Raise to 6',
        hear: 'A hard plucked front on every note — the line turns percussive.',
      },
      {
        id: 'vco2.pitch',
        try: 'Set to 0.6',
        hear: 'The octave beats against the root and the lead thickens into two instruments.',
      },
      {
        id: 'mg.freq',
        try: 'Raise to 9',
        hear: 'A fast, nervous flutter rather than vibrato.',
      },
      {
        id: 'eg2.sustain',
        try: 'Drop to 3',
        hear: 'Each note falls away after its attack — a plucked line instead of a sung one.',
      },
    ],
  },
  {
    id: 'clarke-erasure-lead',
    name: 'Tight Pop Lead',
    ref: 'Bright, dry and staccato, a pulse lead that stops dead between notes, as Vince Clarke wrote for Erasure',
    artist: 'Vince Clarke',
    tags: ['lead', 'synth-pop', '80s'],
    level: 1,
    blurb: 'A clean, staccato pulse lead that stops dead between notes.',
    how: 'Two pulse waves, one narrow and one square, at the same octave: bright, hollow and completely dry. What makes it a pop lead is the timing rather than the tone. The envelope is short at both ends and the sustain is low, so every note has a defined front and back, and nothing runs into the note after it. No vibrato, no glide, nothing wandering.',
    bpm: 124,
    riff: [
      [0, 72, 0.3],
      [0.5, 72, 0.3],
      [1, 76, 0.3],
      [1.5, 79, 0.3],
      [2, 76, 0.3],
      [2.5, 72, 0.3],
      [3, 74, 0.6],
      [4, 71, 0.3],
      [4.5, 71, 0.3],
      [5, 74, 0.3],
      [5.5, 79, 0.3],
      [6, 76, 0.6],
      [7, 72, 0.6],
    ],
    steps: [
      {
        title: 'A narrow pulse and a square',
        module: 'osc',
        why: 'A narrow pulse with a square underneath, same octave, no detune. Bright and hollow, and completely still.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 6.5,
          'vco1.scale': '8',
          'vco2.wave': 'sq',
          'vco2.scale': '8',
          'vco2.pitch': 0,
          'mix.vco1': 8,
          'mix.vco2': 5,
        },
        notes: {
          'vco1.pw':
            'VCO means voltage-controlled oscillator. PW is pulse width; 6.5 gives a narrow, thin and reedy pulse. Wider is fuller and rounder, narrower is thinner and more nasal.',
          'vco2.wave': 'the square gives the thin pulse a body to sit on.',
          'vco2.pitch':
            'same octave and exactly in tune, so the two lock together and nothing beats.',
          'mix.vco2': 'the mixer. Turn the square down for a thinner, more piercing lead.',
        },
        listen: 'a steady tone with no wobble. Sweep PW and hear it move between hollow and nasal.',
      },
      {
        title: 'Bright and clean',
        module: 'filter',
        why: 'The filters are set high and clean. This patch is not about the filter; it is about what the envelope does next.',
        set: {
          'lpf.cutoff': 6.8,
          'lpf.peak': 2.4,
          'lpf.type': '1',
          'hpf.cutoff': 1.6,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass filter cuts the highs above about 2 kHz, taking only the harshest fizz off.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance, a boost at the cutoff. A little keeps the top lively.',
          'lpf.type': 'the smoother of the two circuits, for a clean tone.',
          'hpf.cutoff': 'the high-pass filter trims sub-bass only.',
        },
        listen:
          'very little change from the last step, which is the point. The tone should be bright but not harsh.',
      },
      {
        title: 'Stop dead between notes',
        module: 'amp',
        why: 'Envelope 2 gives every note a hard front and a clean stop. The silence between the notes is as much a part of this sound as the notes.',
        set: {
          'eg2.attack': 0,
          'eg2.decay': 5,
          'eg2.sustain': 4.5,
          'eg2.release': 1.4,
          'eg2.hold': 0,
          'out.volume': 8.5,
        },
        notes: {
          'eg2.attack':
            'envelope 2 (EG2, envelope generator) opens the VCA, the voltage-controlled amplifier. Instant, so each note starts on the beat.',
          'eg2.sustain':
            'the level drops to under half in a third of a second. Low keeps it punchy; high makes it an organ.',
          'eg2.release':
            'the full stop. Anything above about 3 and the notes smear into each other.',
          'eg2.hold': 'no pause at full before the decay.',
          'out.volume': 'overall output level.',
        },
        listen:
          'staccato notes with clear gaps. Hold a note and hear it drop back after the first hit.',
      },
      {
        title: 'A blip of filter on each note',
        module: 'env',
        why: 'The same envelope now opens the filter briefly on each note, putting a click of brightness on the front. Glide and vibrato stay off so nothing wanders. EG2/EXT 3 (low-pass). MG/T.EXT 0 (pitch).',
        set: {
          'lpmod.eg2': 3,
          'porta.time': 0,
          'fmod.mg': 0,
        },
        notes: {
          'lpmod.eg2':
            'how far envelope 2 lifts the low-pass cutoff at the start of each note. It is what makes a short note read as a note rather than a click.',
          'porta.time':
            'portamento (glide) off. A slide would spoil the timing this patch depends on.',
          'fmod.mg': 'no modulation generator (Korg’s LFO) on pitch, so no vibrato.',
        },
        listen:
          'a brighter tick on the front of each short note. Turn EG2/EXT to 0 and short notes go flat and dull.',
      },
    ],
    context: {
      'eg2.release': 'The full stop. Anything above about 3 and the notes smear into each other.',
      'eg2.sustain':
        'How much is left while the key is down. Low keeps it punchy; high makes it an organ.',
      'lpmod.eg2': 'The blip of brightness on the front of each note.',
      'vco1.pw':
        'The width of the narrow pulse. Wider is fuller and rounder, narrower is thinner and more nasal.',
      'porta.time': 'Deliberately at 0. A slide would spoil the timing this patch depends on.',
      'mix.vco2': 'The square underneath. Turn it down for a thinner, more piercing lead.',
    },
    tweaks: [
      {
        id: 'vco1.pw',
        try: 'Drop to 0',
        hear: 'Both oscillators are square: hollow and woody rather than reedy.',
      },
      {
        id: 'eg2.release',
        try: 'Raise to 4',
        hear: 'The notes blur together and the line loses its snap.',
      },
      {
        id: 'vco2.scale',
        try: 'Set to 4',
        hear: 'The square jumps an octave above the pulse — brighter and more brittle.',
      },
      {
        id: 'eg2.sustain',
        try: 'Raise to 9',
        hear: 'Held, organ-like notes: the same tone, a completely different feel.',
      },
    ],
  },
  {
    id: 'italo-lead',
    name: 'Octave-Jumping Disco Lead',
    ref: 'Two slowly beating saws for melodies that leap an octave at a time in early-1980s Italo disco',
    artist: 'Italo disco',
    tags: ['lead', 'disco', '80s'],
    level: 1,
    blurb: 'A bright, slightly chorused lead for melodies that leap an octave at a time.',
    how: 'Two sawtooths detuned by about a third of a semitone beat slowly against each other, which is the poor man’s chorus every record of this kind used. The filter is left well open so the high notes stay bright, and a short glide takes the hard edge off each leap without turning the line into a slide.',
    bpm: 120,
    riff: [
      [0, 69, 0.4],
      [0.5, 81, 0.4],
      [1, 76, 0.4],
      [1.5, 81, 0.4],
      [2, 74, 0.4],
      [2.5, 86, 0.4],
      [3, 81, 0.9],
      [4, 67, 0.4],
      [4.5, 79, 0.4],
      [5, 74, 0.4],
      [5.5, 79, 0.4],
      [6, 72, 0.9],
      [7, 76, 0.9],
    ],
    steps: [
      {
        title: 'Two sawtooths, barely apart',
        module: 'osc',
        why: 'Two sawtooths at the same octave, a fraction apart. They drift in and out of step a few times a second, which thickens the tone without any chorus unit. WAVE FORM reverse saw on both VCOs.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0.15,
          'mix.vco1': 8,
          'mix.vco2': 7.5,
        },
        notes: {
          'vco2.wave':
            'VCO means voltage-controlled oscillator. The reverse sawtooth is bright and buzzy.',
          'vco2.scale':
            'the same octave on this synth, even though the two switches have different ranges.',
          'vco2.pitch':
            'Oscillator 2 a fraction of a semitone sharp. Around 0.15 beats a few times a second; much more and it sounds out of tune.',
          'mix.vco2': 'nearly equal, so the beating is strong.',
        },
        listen:
          'hold a note and hear a steady swirl. Set VCO2 LEVEL to 0 and the tone goes flat and single.',
      },
      {
        title: 'Keep it bright at the top',
        module: 'filter',
        why: 'The low-pass is left well open. It does not follow the keyboard, so a low cutoff would make notes an octave up sound dull; kept high, the leaps stay even.',
        set: {
          'lpf.cutoff': 7.2,
          'lpf.peak': 3,
          'lpf.type': '1',
          'hpf.cutoff': 1.8,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass filter cuts highs above this point. High enough to suit the top of the line.',
          'lpf.peak': 'Korg’s word for resonance, a boost at the cutoff. A little adds sparkle.',
          'lpf.type': 'the smoother of the two circuits.',
          'hpf.cutoff': 'the high-pass filter clears sub-bass only.',
        },
        listen:
          'play an octave jump and compare the two notes; both should be about as bright. Pull the low-pass CUTOFF down to 4 and the top note goes muffled.',
      },
      {
        title: 'Sung, not struck',
        module: 'amp',
        why: 'Envelope 2 lets the notes sing: a short fade in, a high sustain so they hold their length, and a release short enough to keep the leaps separate. EG2/EXT 1.8 (low-pass).',
        set: {
          'eg2.attack': 1.6,
          'eg2.decay': 5.6,
          'eg2.sustain': 8.5,
          'eg2.release': 2.8,
          'lpmod.eg2': 1.8,
          'out.volume': 8,
        },
        notes: {
          'eg2.attack':
            'envelope 2 (EG2, envelope generator) opens the VCA, the voltage-controlled amplifier. A very short fade in that softens the start.',
          'eg2.sustain': 'a slight settle, then each note stays near full for its length.',
          'eg2.release': 'short enough that octave leaps stay distinct.',
          'lpmod.eg2':
            'envelope 2 lifts the cutoff a little at the start of each note, for slight brightness on the front.',
          'out.volume': 'overall output level.',
        },
        listen: 'long notes staying full rather than fading, and a clean gap before each leap.',
      },
      {
        title: 'A short glide and a little vibrato',
        module: 'glide',
        why: 'A short glide rounds the front of each leap, and a light vibrato adds life to held notes. MG/T.EXT 1 (pitch).',
        set: {
          'porta.time': 1.4,
          'mg.wave': 5,
          'mg.freq': 7,
          'fmod.mg': 1,
        },
        notes: {
          'porta.time':
            'portamento, about a tenth of a second. The pitch slides into each note instead of jumping. Above about 3 it becomes a slide and the leaps lose their snap.',
          'mg.wave':
            'MG, the modulation generator, is Korg’s name for the LFO (low-frequency oscillator). Just over four cycles a second.',
          'fmod.mg': 'a shallow pitch wobble on both oscillators, only noticeable on held notes.',
        },
        listen:
          'play octave jumps and hear a quick scoop into the top note. Hold a note to hear the vibrato.',
      },
    ],
    context: {
      'vco2.pitch':
        'The thickness. Around 0.15 beats a few times a second; much more and it sounds out of tune.',
      'porta.time':
        'The round edge on each octave leap. Above about 3 it becomes a slide and the leaps lose their snap.',
      'lpf.cutoff':
        'How bright the high notes are. The filter has no keyboard tracking, so this setting has to suit the top of the line.',
      'eg2.sustain': 'Keeps each note at full for its length, which is what makes the melody sing.',
      'fmod.mg': 'A light vibrato on the held notes.',
    },
    tweaks: [
      {
        id: 'vco2.pitch',
        try: 'Raise to 0.4',
        hear: 'A fast, wobbling beat — closer to two instruments than one thick one.',
      },
      {
        id: 'porta.time',
        try: 'Raise to 4',
        hear: 'Every leap becomes a long swoop up and down the octave.',
      },
      {
        id: 'lpf.peak',
        try: 'Raise to 7',
        hear: 'A hard resonant edge on the tone, moving it from disco towards acid.',
      },
      {
        id: 'vco2.scale',
        try: 'Set to 4',
        hear: 'Oscillator 2 jumps an octave above and the lead gets a bright shadow on top.',
      },
    ],
  },
  {
    id: 'ms20-brass',
    name: 'Synth Brass Section',
    ref: 'Brass stabs that swell into their brightest moment just after they start, as 1970s synths made them',
    artist: 'Classic technique',
    tags: ['brass', '70s', 'funk'],
    level: 2,
    blurb: 'Brass stabs that open up a fraction of a second after they start.',
    how: 'Brass is a sound that gets brighter as it gets louder. Envelope 2 drives the amplifier and the low-pass cutoff together, so an attack of about a twentieth of a second makes each chord swell into its brightest moment rather than starting there — that swell is the section leaning into the note. The decay then pulls the brightness back while the chord is still held. Two detuned sawtooths give it the body, and the high-pass keeps it from sounding like a bass.',
    bpm: 108,
    riff: [
      [0, 53, 0.9],
      [0, 57, 0.9],
      [0, 60, 0.9],
      [1.5, 55, 0.6],
      [1.5, 58, 0.6],
      [1.5, 62, 0.6],
      [2.5, 53, 1.4],
      [2.5, 57, 1.4],
      [2.5, 60, 1.4],
      [5, 51, 1.9],
      [5, 55, 1.9],
      [5, 58, 1.9],
    ],
    steps: [
      {
        title: 'Two sawtooths, lightly detuned',
        module: 'osc',
        why: 'Two sawtooths, lightly detuned. Saws carry every harmonic, which the filter needs to work on, and the detune suggests more than one player. WAVE FORM reverse saw on both VCOs.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0.22,
          'mix.vco1': 7.5,
          'mix.vco2': 7,
        },
        notes: {
          'vco2.wave':
            'VCO means voltage-controlled oscillator. The reverse sawtooth is bright and buzzy.',
          'vco2.scale': 'the same octave on this synth.',
          'vco2.pitch':
            'Oscillator 2 about half a semitone sharp. One instrument at 0, several by 0.3.',
          'mix.vco2': 'close to equal, so the detune is clearly heard.',
        },
        listen:
          'a buzzy, beating tone. Move PITCH back to 0 and the section shrinks to one player.',
      },
      {
        title: 'Start dark',
        module: 'filter',
        why: 'The low-pass closes right down so the resting tone is dull. The whole effect is the filter climbing away from here in the next step.',
        set: {
          'lpf.cutoff': 3.4,
          'lpf.peak': 4,
          'lpf.type': '1',
          'hpf.cutoff': 2.4,
          'hpf.peak': 1.5,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass filter cuts everything above about 200 Hz. The buzz goes and only a muffled body is left. Keep it dark or there is nowhere to climb from.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance, a boost at the cutoff. It gives the climb something to sing on. Too much and it turns into a wah.',
          'lpf.type': 'the smoother of the two circuits.',
          'hpf.peak':
            'the high-pass filter clears the lowest bass so the brass does not sound like a bass line.',
        },
        listen: 'a dark, muted tone. That is intended; the next step gives it somewhere to go.',
      },
      {
        title: 'Open the tone as it swells',
        module: 'env',
        why: 'Envelope 2 now moves the low-pass cutoff a long way as well as the volume. Each chord swells into its brightest moment, then pulls back while held. That shape is the brass. EG2/EXT 5.6 (low-pass).',
        set: {
          'lpmod.eg2': 5.6,
          'eg2.attack': 3.2,
          'eg2.decay': 5.8,
          'eg2.sustain': 6,
          'eg2.release': 3,
        },
        notes: {
          'lpmod.eg2':
            'how far envelope 2 (EG2, the main envelope generator) lifts the cutoff above 202 Hz. With ATTACK, this is the brass sound.',
          'eg2.attack':
            'the lean into the note. At 0 it is a hard stab; too high and the section sounds like it is waking up.',
          'eg2.sustain':
            'the brightness falls back over about half a second and settles at a middle level while the note is held.',
          'eg2.release': 'a short fade after you let go.',
        },
        listen:
          'a “bwah” on each note: dark, bright, then mellower. Sweep ATTACK from 0 to 6 to hear the stab turn into a swell.',
      },
      {
        title: 'Keep the stabs tight',
        module: 'amp',
        why: 'Last touches that keep the stabs tight: no hold, no glide. With the 250 ms release from the step before, the stabs stop cleanly, like a section playing together.',
        set: {
          'eg2.hold': 0,
          'out.volume': 8,
          'porta.time': 0,
        },
        notes: {
          'eg2.hold':
            'envelope 2 goes straight from the attack into the decay, so the bright peak is short.',
          'porta.time': 'portamento off, so each stab starts on its own pitch with no slide.',
          'out.volume': 'overall output level.',
        },
        listen: 'short, clean stabs. Play a rhythm and hear each one start and stop together.',
      },
    ],
    context: {
      'eg2.attack':
        'The lean into the note. At 0 it is a hard stab; too high and the section sounds like it is waking up.',
      'lpmod.eg2':
        'How far the tone opens as the chord swells. This and the attack together are the brass sound.',
      'lpf.cutoff':
        'Where the note starts before the filter climbs. Keep it dark or there is nowhere to climb from.',
      'lpf.peak': 'The edge on the climb. Too much and it turns into a wah rather than brass.',
      'vco2.pitch': 'The size of the section: one instrument at 0, several by 0.3.',
      'eg2.sustain': 'How bright it settles while the chord is held.',
    },
    tweaks: [
      {
        id: 'eg2.attack',
        try: 'Cut to 0',
        hear: 'A hard stab with no lean — closer to an organ than to brass.',
      },
      {
        id: 'lpmod.eg2',
        try: 'Raise to 7.5',
        hear: 'The section blares. Good for one chord, tiring over a whole part.',
      },
      {
        id: 'eg2.decay',
        try: 'Cut to 3.5',
        hear: 'The brightness falls away quickly: short, punchy stabs.',
      },
      {
        id: 'lpf.type',
        try: 'Switch to FILTER 2',
        hear: 'A harder, more aggressive section with some dirt on the loud chords.',
      },
    ],
  },
  {
    id: 'hollow-organ-keys',
    name: 'Hollow Combo Organ',
    ref: 'Two square waves an octave apart, on while held and gone on release: a 1970s combo organ imitation',
    artist: 'Classic technique',
    tags: ['keys', '70s', 'rock'],
    level: 1,
    blurb:
      'Two square waves an octave apart with no envelope movement at all — on while you hold, off when you let go.',
    how: 'An organ has no attack and no decay: it is at full the instant a key goes down and gone the instant it comes up. Setting the attack to 0, the sustain to full and the release very short gives exactly that. Both oscillators are squares an octave apart, which is how an organ builds its tone from ranks, and a light vibrato stands in for the rotating speaker.',
    bpm: 96,
    riff: [
      [0, 48, 1.9],
      [0, 60, 1.9],
      [0, 64, 1.9],
      [0, 67, 1.9],
      [2, 53, 1.9],
      [2, 60, 1.9],
      [2, 65, 1.9],
      [2, 69, 1.9],
      [4, 50, 3.8],
      [4, 57, 3.8],
      [4, 62, 3.8],
      [4, 65, 3.8],
    ],
    steps: [
      {
        title: 'Two squares, an octave apart',
        module: 'osc',
        why: 'Two square waves an octave apart, the way an organ stacks ranks: the same note again, higher and quieter.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 0,
          'vco1.scale': '8',
          'vco2.wave': 'sq',
          'vco2.scale': '4',
          'vco2.pitch': 0.05,
          'mix.vco1': 7.5,
          'mix.vco2': 5.8,
        },
        notes: {
          'vco1.pw':
            'VCO means voltage-controlled oscillator, the part that makes the raw tone. With PW (pulse width) at 0 the pulse is a square, hollow and woody.',
          'vco2.scale':
            'SCALE is the octave switch in organ-pipe feet. Oscillator 2’s range is an octave above Oscillator 1’s, so 4′ against 8′ is the next rank up.',
          'vco2.pitch': 'a hair sharp, so the two ranks are not perfectly locked.',
          'mix.vco2': 'the upper rank sits lower. Turn it up for a brighter, more cutting organ.',
        },
        listen:
          'turn VCO2 LEVEL to 0 and the organ loses its top; bring it back and the tone gets a brighter edge.',
      },
      {
        title: 'No envelope at all',
        module: 'amp',
        why: 'An organ has no attack and no decay: full the instant a key goes down, gone the instant it comes up. Envelope 2 is set to do nothing but switch. HOLD TIME 0, EG2/EXT 0 (low-pass).',
        set: {
          'eg2.attack': 0,
          'eg2.decay': 10,
          'eg2.sustain': 10,
          'eg2.release': 1,
          'eg2.hold': 0,
          'lpmod.eg2': 0,
        },
        notes: {
          'eg2.attack':
            'envelope 2 (EG2, envelope generator) opens the VCA, the voltage-controlled amplifier. At 0 the note is there at once.',
          'eg2.decay':
            'with sustain at full the decay has nothing to fall to, so its time does not matter. Drop SUSTAIN and held notes fade under your fingers.',
          'eg2.release':
            'the note stops almost as soon as the key comes up. Above about 3 the organ starts to sound like a pad.',
          'lpmod.eg2':
            'no hold, and envelope 2 no longer moves the filter, so the tone is the same for the whole note.',
        },
        listen: 'notes that switch on and off like a light, with a flat level in between.',
      },
      {
        title: 'Thin it out',
        module: 'filter',
        why: 'The high-pass takes the weight from underneath, which is what makes a small organ sound small. The low-pass stays high so the top rank still speaks.',
        set: {
          'hpf.cutoff': 3,
          'hpf.peak': 2,
          'lpf.cutoff': 7.4,
          'lpf.peak': 2,
          'lpf.type': '1',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter removes lows below about 95 Hz. PEAK is Korg’s word for resonance; 2 adds a slight lift there. Low sounds like a church organ, high like a transistor combo.',
          'lpf.peak':
            'the low-pass filter cuts the highs above about 3 kHz, only taking off the harsh top. Kept high so the upper rank is not lost.',
          'lpf.type': 'the cleaner of the two circuits.',
        },
        listen:
          'low notes losing their weight. Sweep the high-pass CUTOFF from 0 to 5 to go from church to combo.',
      },
      {
        title: 'Stand in for the rotating speaker',
        module: 'mod',
        why: 'A shallow vibrato at around five and a half cycles a second stands in for the rotating speaker. On the hardware this was the only movement a combo organ had, and it stops held notes sounding dead. MG/T.EXT 1.1 (pitch).',
        set: {
          'mg.wave': 5,
          'mg.freq': 7.4,
          'fmod.mg': 1.1,
          'out.volume': 7.5,
        },
        notes: {
          'mg.wave':
            'MG, the modulation generator, is Korg’s name for the LFO (low-frequency oscillator). A triangle gives a smooth, even wobble.',
          'fmod.mg':
            'how far the MG moves the pitch of both oscillators. Shallow, so it reads as shimmer rather than wobble.',
          'out.volume': 'overall output level.',
        },
        listen:
          'hold a note and hear the gentle waver. Turn MG/T.EXT to 0 and the organ goes flat and static.',
      },
    ],
    context: {
      'eg2.sustain':
        'Full sustain is the organ. Drop it and the chords start to fade under your fingers.',
      'eg2.release':
        'How abruptly the chord stops. Above about 3 the organ starts to sound like a pad.',
      'mix.vco2': 'The upper rank. Turn it up for a brighter, more cutting organ.',
      'hpf.cutoff':
        'How thin the organ is. Low sounds like a church, high sounds like a transistor combo.',
      'fmod.mg': 'The vibrato standing in for a rotating speaker.',
      'lpf.cutoff': 'Kept high so the upper rank is not lost.',
    },
    tweaks: [
      {
        id: 'mg.freq',
        try: 'Raise to 8.5',
        hear: 'A faster shimmer, like a rotary speaker on its quick setting.',
      },
      {
        id: 'vco1.pw',
        try: 'Raise to 7',
        hear: 'The lower rank thins into a reed — closer to a harmonium than an organ.',
      },
      {
        id: 'hpf.cutoff',
        try: 'Drop to 0',
        hear: 'A full, churchy organ with all its weight underneath.',
      },
      {
        id: 'eg2.release',
        try: 'Raise to 5',
        hear: 'Chords hang on after you let go, which no organ does.',
      },
    ],
  },
  {
    id: 'flute-breath-lead',
    name: 'Breathy Flute',
    ref: 'A soft triangle with pink-noise breath behind it, the 1970s synth flute',
    artist: 'Classic technique',
    tags: ['lead', '70s', 'acoustic'],
    level: 2,
    blurb: 'A soft triangle lead with a hiss of breath mixed in behind it.',
    how: 'A flute is a nearly pure tone with air noise on top, and the K-2 can only make one of those at a time on the front panel — the noise generator replaces Oscillator 1 rather than joining it. The patch panel solves it: a cable from the PINK noise socket into EXT SIGNAL IN puts noise into the filter chain alongside the oscillators, so the breath is filtered with the note. Pink rather than white, because white is too hissy to sound like air.',
    bpm: 84,
    riff: [
      [0, 72, 0.9],
      [1, 74, 0.45],
      [1.5, 76, 1.4],
      [3, 74, 0.9],
      [4, 79, 1.9],
      [6, 76, 0.9],
      [7, 72, 0.9],
    ],
    steps: [
      {
        title: 'A triangle, nearly alone',
        module: 'osc',
        why: 'A single triangle, as close as an oscillator gets to the hollow, nearly pure tone of a flute. Oscillator 2 stays out of it.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '8',
          'mix.vco1': 8.5,
          'mix.vco2': 0,
          'vco2.wave': 'rsaw',
        },
        notes: {
          'vco1.scale':
            'VCO means voltage-controlled oscillator. A triangle has almost no upper harmonics, so it sounds soft and round.',
          'mix.vco1':
            'the tone’s level into the filters. Later it sets the balance between tone and air: turn it down and the patch becomes mostly breath.',
          'vco2.wave':
            'Oscillator 2 is muted, with its switch on a plain waveform rather than RING.',
        },
        listen:
          'a pure, slightly dull tone with no buzz. Flip VCO 1 to reverse saw for a moment to hear how much less the triangle has in it.',
      },
      {
        title: 'Blow across it',
        module: 'patch',
        why: 'On the front panel the noise generator replaces Oscillator 1 rather than joining it. This cable adds noise alongside the oscillator instead, so there is air behind the note. PINK → EXT SIGNAL IN: carries pink noise into the filter chain, where it joins the oscillator mix at the high-pass input. Pink has less hiss on top than white and sounds closer to wind, which is why it is used for breath.',
        set: {},
        cables: [['j.noisePink', 'j.extIn']],
        listen:
          'a hiss under every note, starting and stopping with it, because it passes through the same amplifier. Pull the cable out and the flute goes back to a plain tone.',
      },
      {
        title: 'Filter the breath with the note',
        module: 'filter',
        why: 'The noise arrives before the filters, so they shape the breath and the note together. Closing the low-pass part way turns a hiss into a breath.',
        set: {
          'lpf.cutoff': 5.4,
          'lpf.peak': 3.6,
          'lpf.type': '1',
          'hpf.cutoff': 3.4,
          'hpf.peak': 2.4,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass filter cuts highs above this point. Too high and the air is a hiss; too low and the flute goes muffled with it.',
          'lpf.peak':
            'Korg’s word for resonance, a boost at the cutoff. It gives the breath a pitch of its own, which helps it sound like air across a hole.',
          'lpf.type': 'the smoother circuit.',
          'hpf.peak':
            'the high-pass filter removes the lows, keeping the rumble of the noise out of the way of the note.',
        },
        listen:
          'the hiss turning into a soft rush of air. Sweep the low-pass CUTOFF up and hear it turn back into hiss.',
      },
      {
        title: 'Shape each note like a breath',
        module: 'amp',
        why: 'Envelope 2 shapes each note like a breath: a moment to get going, a steady tone, and a stop when the air stops. EG2/EXT 2.4 (low-pass).',
        set: {
          'eg2.attack': 3.4,
          'eg2.decay': 5.6,
          'eg2.sustain': 8.5,
          'eg2.release': 2.8,
          'lpmod.eg2': 2.4,
          'out.volume': 8,
        },
        notes: {
          'eg2.attack':
            'envelope 2 (EG2, envelope generator) opens the VCA, the voltage-controlled amplifier. A soft start, as a player takes a moment to get a note speaking. Most of what makes it sound blown.',
          'eg2.sustain': 'a gentle settle to a steady level.',
          'eg2.release': 'short, as a flute stops when the air does.',
          'lpmod.eg2':
            'envelope 2 also lifts the low-pass cutoff a little as each note starts, so the breath is brighter at the front.',
          'out.volume': 'overall output level.',
        },
        listen:
          'a soft “fff” into each note. Set ATTACK to 0 and it starts like a keyboard rather than a flute.',
      },
      {
        title: 'A shallow vibrato',
        module: 'mod',
        why: 'A shallow vibrato for the long notes, and a hint of glide between them. MG/T.EXT 1.2 (pitch).',
        set: {
          'mg.wave': 5,
          'mg.freq': 7,
          'fmod.mg': 1.2,
          'porta.time': 0.8,
        },
        notes: {
          'mg.wave':
            'MG, the modulation generator, is Korg’s name for the LFO (low-frequency oscillator). Just over four cycles a second, a natural vibrato speed.',
          'fmod.mg':
            'shallow depth, so the vibrato only shows on the long notes, where a flute player would put it.',
          'porta.time':
            'a very short portamento (glide), so the pitch slurs slightly into each note.',
        },
        listen: 'long notes wavering gently, and a small scoop between notes in a quick phrase.',
      },
    ],
    context: {
      'lpf.cutoff':
        'How much of the breath comes through. Too high and it is a hiss; too low and the flute goes muffled with it.',
      'hpf.cutoff': 'Keeps the low rumble of the noise out of the way of the note.',
      'mix.vco1':
        'The balance between tone and air. Turn it down and the patch becomes mostly breath.',
      'eg2.attack': 'How long each note takes to speak. This is most of what makes it sound blown.',
      'fmod.mg': 'The vibrato on the long notes.',
      'lpf.peak':
        'A little emphasis gives the breath a pitch of its own, which helps it sound like air across a hole.',
    },
    tweaks: [
      {
        id: 'mix.vco1',
        try: 'Drop to 5',
        hear: 'The breath takes over and the flute turns into wind in a pipe.',
      },
      {
        id: 'lpf.cutoff',
        try: 'Raise to 7',
        hear: 'The air becomes a hiss sitting on top of the note rather than part of it.',
      },
      {
        id: 'eg2.attack',
        try: 'Cut to 0',
        hear: 'Every note starts instantly — it stops sounding blown and starts sounding switched on.',
      },
      {
        id: 'vco1.scale',
        try: 'Set to 4',
        hear: 'A piccolo: the same patch an octave up, where the breath is a bigger part of the sound.',
      },
    ],
  },
  {
    id: 'scifi-drift-pad',
    name: 'Powering-Up Pad',
    ref: 'A held chord that waits, then climbs in pitch and brightness as if powering up, for a 1970s sci-fi film',
    artist: 'Classic technique',
    tags: ['pad', 'sci-fi', '70s'],
    level: 3,
    blurb:
      'A held chord that sits still, then slowly climbs in pitch and brightness together, as though something is coming up to speed.',
    how: 'Envelope 1 has a DELAY stage, and the TOTAL socket replaces the modulation generator in every MG/T.EXT knob at once. One cable from EG 1 OUT into TOTAL therefore puts the envelope in charge of the pitch, the high-pass and the low-pass together. Because envelope 1 waits before it climbs, the chord holds steady, then everything rises at once and stays up until you let go.',
    bpm: 50,
    riff: [
      [0, 48, 7.8],
      [0, 55, 7.8],
      [0, 63, 7.8],
    ],
    steps: [
      {
        title: 'A wide, quiet chord',
        module: 'osc',
        why: 'A sawtooth with a square a fifth above: plenty of harmonics for the filters to move through, and an open interval that does not commit to a key.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'sq',
          'vco2.scale': '8',
          'vco2.pitch': 2.92,
          'mix.vco1': 7.5,
          'mix.vco2': 5.5,
        },
        notes: {
          'vco1.wave':
            'VCO means voltage-controlled oscillator. The reverse sawtooth is bright and full of harmonics.',
          'vco2.wave': 'the square is hollow. 8′ on both is the same octave on this synth.',
          'vco2.pitch': 'Oscillator 2 up a fifth.',
          'mix.vco2': 'the fifth sits a little under the root.',
        },
        listen:
          'each key sounds an open two-note chord. Set PITCH to 0 and the fifth collapses into one note.',
      },
      {
        title: 'Start closed in',
        module: 'filter',
        why: 'Both filters squeeze the sound into a narrow, distant band. That is the starting point the climb will move away from.',
        set: {
          'hpf.cutoff': 2.4,
          'hpf.peak': 3.4,
          'lpf.cutoff': 3.6,
          'lpf.peak': 4.6,
          'lpf.type': '1',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter removes the lows below this point. PEAK is Korg’s word for resonance; here it puts a slight bump on the lower edge.',
          'lpf.peak':
            'the low-pass filter cuts the highs. At 232 Hz the chord is dark and far away, with a resonant edge that will sing as it moves.',
          'lpf.type': 'the smoother of the two circuits.',
        },
        listen: 'a muffled chord with most of the buzz gone. The next steps open it up.',
      },
      {
        title: 'Hold the chord open',
        module: 'amp',
        why: 'Envelope 2 holds the chord open so it is still sounding when the climb arrives, and lets it die away slowly afterwards.',
        set: {
          'eg2.attack': 5.5,
          'eg2.decay': 7,
          'eg2.sustain': 10,
          'eg2.release': 7.5,
          'out.volume': 8.5,
        },
        notes: {
          'eg2.attack':
            'envelope 2 (EG2, the main envelope generator) opens the VCA, the voltage-controlled amplifier. A third of a second to fade in.',
          'eg2.decay':
            'full sustain, so the chord stays at full for as long as you hold it and the decay has nowhere to fall.',
          'eg2.release': 'a long fade after you let go, so it dies away rather than stopping.',
          'out.volume': 'overall output level.',
        },
        listen: 'a soft start, a steady hold and a long tail.',
      },
      {
        title: 'Set envelope 1 to wait, then climb',
        module: 'env',
        why: 'Envelope 1 is set to wait, then climb. Its only fixed route is to pitch through a knob still at 0, so nothing audible changes until the next step.',
        set: {
          'eg1.delay': 6,
          'eg1.attack': 6.5,
          'eg1.release': 7,
        },
        notes: {
          'eg1.delay':
            'envelope 1 (EG1, the simpler envelope generator) waits this long after a key goes down before it rises. The wait is what makes the climb land.',
          'eg1.attack':
            'how long the climb takes. Short is a machine snapping on; long is something winding up.',
          'eg1.release':
            'envelope 1 stays at the top while the key is held, then sinks back this slowly when you let go.',
        },
        listen: 'nothing new yet. EG1/EXT, the knob that sends envelope 1 to pitch, is still at 0.',
      },
      {
        title: 'Put envelope 1 in charge of everything',
        module: 'patch',
        why: 'One cable puts envelope 1 in charge of the pitch and both filters at once, so the held chord rises in pitch and brightness together. EG 1 OUT → TOTAL: carries envelope 1 into TOTAL, which replaces the modulation generator (Korg’s LFO) in every MG/T.EXT knob. Those knobs now set how far envelope 1 moves each thing. MG/T.EXT 2.2 (pitch). MG/T.EXT 3.6 (high-pass). MG/T.EXT 5.4 (low-pass).',
        set: {
          'fmod.mg': 2.2,
          'hpmod.mg': 3.6,
          'lpmod.mg': 5.4,
        },
        notes: {
          'fmod.mg':
            'the pitch rise. Keep it small: about half a semitone is enough to unsettle a held chord.',
          'hpmod.mg':
            'the high-pass rises too, so the sound thins as it brightens, a lift rather than just an opening.',
          'lpmod.mg': 'the largest of the three moves, and the one you hear most.',
        },
        cables: [['j.eg1Out', 'j.total']],
        listen:
          'hold a key. Half a second of stillness, then pitch and brightness climb together over most of a second and stay up until you let go.',
      },
    ],
    context: {
      'eg1.delay':
        'How long the chord sits still before anything happens. The wait is what makes the climb land.',
      'eg1.attack':
        'How long the climb takes. Short is a machine snapping on; long is something winding up.',
      'lpmod.mg':
        'How far the low-pass opens on the climb. The largest of the three movements, and the one you hear most.',
      'hpmod.mg':
        'The high-pass rising too, so the sound thins as it brightens — a lift rather than just an opening.',
      'fmod.mg':
        'The pitch rise. Keep it small: about half a semitone is enough to unsettle a held chord.',
      'lpf.cutoff': 'Where the chord starts before the climb.',
      'eg1.release': 'How slowly everything sinks back when you let go.',
    },
    tweaks: [
      {
        id: 'fmod.mg',
        try: 'Raise to 4.5',
        hear: 'The whole chord slides up a musical interval — more a transition than a texture.',
      },
      {
        id: 'eg1.delay',
        try: 'Cut to 0',
        hear: 'The climb starts with the note and the pad becomes an ordinary slow sweep.',
      },
      {
        id: 'eg1.attack',
        try: 'Cut to 2',
        hear: 'A sudden step up part way through the chord, as though something switched on.',
      },
      {
        id: 'hpmod.mg',
        try: 'Set to 0',
        hear: 'Only the low-pass and the pitch move, so it opens up rather than lifting away.',
      },
    ],
  },
  {
    id: 'slow-swell-drone',
    name: 'Slow Swelling Fifth',
    ref: 'One long, slowly beating fifth fading up out of nothing, for long-form ambient drones',
    artist: 'Classic technique',
    tags: ['drone', 'ambient', 'minimal'],
    level: 2,
    blurb:
      'One long fifth that fades up out of nothing and keeps moving very slowly while it is held.',
    how: 'A drone has to hold attention without any notes to do it, so all the interest is put into slow movement. Two sawtooths a fifth apart are detuned just enough to beat once every second or two. The envelope takes a second and a half to arrive and far longer to leave, and one very slow modulation generator moves the two filters so the band the drone lives in is never quite the same twice.',
    bpm: 44,
    riff: [
      [0, 36, 7.8],
      [0, 43, 7.8],
    ],
    steps: [
      {
        title: 'A fifth, slightly apart',
        module: 'osc',
        why: 'Two sawtooths a fifth apart, an octave down. The fifth is stable enough to sit under anything, and a small offset from a true fifth makes them beat slowly. WAVE FORM reverse saw on both VCOs.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '16',
          'vco2.wave': 'rsaw',
          'vco2.scale': '16',
          'vco2.pitch': 2.95,
          'mix.vco1': 8,
          'mix.vco2': 6.5,
        },
        notes: {
          'vco2.wave':
            'VCO means voltage-controlled oscillator. The reverse sawtooth is bright, with plenty of harmonics for the filters to work on.',
          'vco2.scale':
            'SCALE is the octave switch in organ-pipe feet. 16′ is an octave below 8′, which puts the drone low; on both switches it is the same octave.',
          'vco2.pitch':
            'Oscillator 2 a hair above a true fifth, so the two beat once every second or two.',
          'mix.vco2': 'the fifth sits a little under the root.',
        },
        listen:
          'hold a low note and hear a slow pulse in the tone. That beating is the first of the drone’s movements.',
      },
      {
        title: 'Find a band to sit in',
        module: 'filter',
        why: 'The two filters mark out a band for the drone to live in. The high-pass keeps the very bottom from turning to mud and the low-pass takes the buzz off the top.',
        set: {
          'hpf.cutoff': 2.2,
          'hpf.peak': 4,
          'lpf.cutoff': 4.6,
          'lpf.peak': 5,
          'lpf.type': '1',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter removes the lows below about 55 Hz. PEAK is Korg’s word for resonance; it gives the bottom edge a hump you will hear move later.',
          'lpf.peak':
            'the low-pass filter cuts highs above this point. With this much resonance the top edge rings slightly; raise it and the movement becomes a slow vocal sweep.',
          'lpf.type': 'the smoother circuit.',
        },
        listen: 'the saws turning dark and round, with a slightly nasal ring at the top.',
      },
      {
        title: 'Fade up out of nothing',
        module: 'amp',
        why: 'Envelope 2 fades the drone up out of nothing and lets it take far longer to leave.',
        set: {
          'eg2.attack': 7.6,
          'eg2.decay': 7.5,
          'eg2.sustain': 10,
          'eg2.release': 9,
          'out.volume': 9,
        },
        notes: {
          'eg2.attack':
            'envelope 2 (EG2, envelope generator) opens the VCA, the voltage-controlled amplifier. A second and a half to appear; any faster and it announces itself.',
          'eg2.decay':
            'full sustain, so the drone holds at full level for as long as the key is down.',
          'eg2.release': 'nearly ten seconds to fade after you let go, so it never quite ends.',
          'out.volume': 'overall output level.',
        },
        listen: 'press a key and hear the drone rise slowly; let go and time the fade.',
      },
      {
        title: 'Move the band, very slowly',
        module: 'mod',
        why: 'One very slow modulation generator moves both filters, so the band the drone sits in is never quite the same twice. MG/T.EXT 3.6 (low-pass). MG/T.EXT 2 (high-pass).',
        set: {
          'mg.wave': 5,
          'mg.freq': 1.4,
          'lpmod.mg': 3.6,
          'hpmod.mg': 2,
        },
        notes: {
          'mg.wave':
            'MG, the modulation generator, is Korg’s name for the LFO (low-frequency oscillator). One cycle takes about five seconds. Keep it well under one cycle a second.',
          'lpmod.mg':
            'how far the MG opens and closes the top edge. This is most of the life in the drone.',
          'hpmod.mg': 'the bottom edge moves with it, by less.',
        },
        listen:
          'hold a note for twenty seconds and hear the drone brighten and darken, far too slowly to sound like an effect.',
      },
    ],
    context: {
      'eg2.attack': 'How long the drone takes to appear. Any faster and it announces itself.',
      'eg2.release':
        'The fade out. Long enough that it is still going when you have stopped thinking about it.',
      'mg.freq': 'The speed of the slow movement. Keep it well under one cycle a second.',
      'lpmod.mg': 'How far the band opens and closes. This is most of the life in a drone.',
      'vco2.pitch':
        'The beating between the two oscillators. A hair either side of a true fifth is what makes it breathe.',
      'lpf.peak': 'The edge of the band. Raise it and the movement becomes a slow vocal sweep.',
    },
    tweaks: [
      {
        id: 'vco2.pitch',
        try: 'Set to 3.2',
        hear: 'Faster beating: the drone starts to sound like it is being played by two hands.',
      },
      {
        id: 'lpf.peak',
        try: 'Raise to 8',
        hear: 'The moving band sings over the top — closer to a howl than a hum.',
      },
      {
        id: 'mg.freq',
        try: 'Raise to 3',
        hear: 'The movement becomes noticeable and the drone starts to sound like an effect.',
      },
      {
        id: 'vco1.scale',
        try: 'Set to 32',
        hear: 'A much deeper drone, where most of the sound is felt rather than heard.',
      },
    ],
  },
  {
    id: 'detuned-choir-pad',
    name: 'Synthetic Choir',
    ref: 'A vowel that opens as the chord grows, like voices joining one by one: the 1970s and 1980s synth choir',
    artist: 'Classic technique',
    tags: ['pad', 'choral', '80s'],
    level: 3,
    blurb:
      'A pad with a vowel in it that opens as the chord grows, like voices coming in one after another.',
    how: 'The vowel comes from the band between the two filters, but the two edges of that band do not have to move together. A cable from EG 1 OUT into the high-pass CUTOFF FREQ socket puts envelope 1 in charge of the lower edge, while envelope 2 still drives the low-pass. Give envelope 1 a slower attack and the band widens from underneath after the chord has started, so the vowel changes as it swells.',
    bpm: 56,
    riff: [
      [0, 55, 3.8],
      [0, 62, 3.8],
      [0, 67, 3.8],
      [4, 57, 3.8],
      [4, 60, 3.8],
      [4, 64, 3.8],
    ],
    steps: [
      {
        title: 'Two sawtooths, lightly apart',
        module: 'osc',
        why: 'Two sawtooths lightly apart. Saws carry every harmonic, so the filters have something to pick a vowel out of, and the detune stands in for several singers. WAVE FORM reverse saw on both VCOs.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0.26,
          'mix.vco1': 7.5,
          'mix.vco2': 7,
        },
        notes: {
          'vco2.wave':
            'VCO means voltage-controlled oscillator. The reverse sawtooth is bright and buzzy.',
          'vco2.scale': 'the same octave on this synth.',
          'vco2.pitch':
            'Oscillator 2 just over half a semitone sharp. At 0 it is one voice; past 0.5 the singers are out of tune with each other.',
          'mix.vco2': 'nearly equal, so the beating is strong.',
        },
        listen: 'a thick, beating buzz. It needs the filters before it sounds like voices.',
      },
      {
        title: 'Find the vowel',
        module: 'filter',
        why: 'The two filters leave a narrow band between them, and with resonance on both edges that band is heard as a vowel, somewhere between “oh” and “aw”.',
        set: {
          'hpf.cutoff': 4.2,
          'hpf.peak': 6,
          'lpf.cutoff': 5.6,
          'lpf.peak': 5.4,
          'lpf.type': '1',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter sets the lower edge. PEAK is Korg’s word for resonance, a boost at the cutoff. Around 4 is a rounded “oh”; higher goes towards “ee”.',
          'lpf.peak':
            'the low-pass filter sets the upper edge. Bring the two edges closer for a narrower, more nasal voice.',
          'lpf.type': 'the smoother of the two circuits.',
        },
        listen:
          'the buzz turning into a vowel. Move the high-pass CUTOFF slowly up and down to hear the vowel change.',
      },
      {
        title: 'Swell the chord',
        module: 'amp',
        why: 'Envelope 2 swells the chord in, holds it at full and lets it fade slowly. It also moves the upper edge of the vowel a little. EG2/EXT 2.6 (low-pass).',
        set: {
          'eg2.attack': 6.8,
          'eg2.hold': 5,
          'eg2.decay': 7,
          'eg2.sustain': 8.5,
          'eg2.release': 7.5,
          'lpmod.eg2': 2.6,
          'out.volume': 9,
        },
        notes: {
          'eg2.attack':
            'envelope 2 (EG2, envelope generator) opens the VCA, the voltage-controlled amplifier. Nearly a second to arrive.',
          'eg2.hold':
            'keeps envelope 2 at full before the decay, so the chord does not begin to sink the moment it arrives.',
          'eg2.sustain': 'a slow, small drop to a high level.',
          'eg2.release': 'a long fade after you let go.',
          'lpmod.eg2':
            'envelope 2 lifts the low-pass cutoff as the note swells, so the upper edge opens with the volume.',
          'out.volume': 'overall output level.',
        },
        listen: 'the voice fading in and getting slightly brighter as it arrives.',
      },
      {
        title: 'Give the lower edge its own envelope',
        module: 'patch',
        why: 'This cable gives the lower edge of the vowel its own envelope, so the two edges of the band can move on different timings. EG 1 OUT → CUTOFF FREQ (high-pass): carries envelope 1 (EG1) into the high-pass cutoff socket, replacing envelope 2 as the source for the high-pass EG2/EXT knob. EG2/EXT 4.2 (high-pass).',
        set: {
          'hpmod.eg2': 4.2,
        },
        notes: {
          'hpmod.eg2':
            'now sets how far envelope 1 lifts the lower edge. This is what makes the vowel change.',
        },
        cables: [['j.eg1Out', 'j.cutoffHp']],
        listen:
          'envelope 1 is still on its fast default (no delay, 3 ms attack), so the lower edge jumps up at once and the voice is thinner from the start. The next step slows it down.',
      },
      {
        title: 'Open it from underneath, late',
        module: 'env',
        why: 'Envelope 1 now waits briefly, then climbs more slowly than the chord arrives. The lower edge lifts after the chord is already sounding, so the vowel changes while it holds.',
        set: {
          'eg1.delay': 3.5,
          'eg1.attack': 7,
          'eg1.release': 7.5,
        },
        notes: {
          'eg1.delay':
            'envelope 1 waits about a tenth of a second before rising, so the chord holds its first vowel briefly.',
          'eg1.attack':
            'how slowly the lower edge rises. Slower than envelope 2’s 840 ms attack is the point.',
          'eg1.release': 'the edge sinks back slowly after you let go, alongside the fading chord.',
        },
        listen:
          'hold a note and hear the vowel move from a round “oh” towards a thinner, brighter sound over a second or so.',
      },
    ],
    context: {
      'hpf.cutoff':
        'The lower edge of the vowel before envelope 1 moves it. Around 4 is a rounded "oh"; higher goes towards "ee".',
      'hpmod.eg2': 'How far envelope 1 lifts that lower edge. This is what makes the vowel change.',
      'eg1.attack': 'How slowly the vowel opens. Slower than envelope 2 is the point.',
      'eg1.delay': 'How long the chord holds its first vowel before it starts to move.',
      'lpf.cutoff':
        'The upper edge. Bring the two edges closer together for a narrower, more nasal voice.',
      'eg2.attack': 'How slowly the chord itself arrives.',
      'vco2.pitch':
        'How many singers. At 0 it is one voice; past 0.5 they are out of tune with each other.',
    },
    tweaks: [
      {
        id: 'hpmod.eg2',
        try: 'Raise to 7',
        hear: 'The voice opens right up into an "ee" and thins as it goes.',
      },
      {
        id: 'eg1.delay',
        try: 'Cut to 0',
        hear: 'Both edges move from the start and the vowel change disappears into the swell.',
      },
      {
        id: 'lpf.cutoff',
        try: 'Drop to 4.8',
        hear: 'A narrow band and a much more nasal, closed-mouth voice.',
      },
      {
        id: 'hpf.peak',
        try: 'Drop to 3',
        hear: 'The vowel softens into an ordinary pad — you can hear how much the resonance was doing.',
      },
    ],
  },
  {
    id: 'resonant-whistle-lead',
    name: 'Playable Filter Whistle',
    ref: 'The filter plays the tune by itself, a pure whistle with almost no oscillator behind it',
    artist: 'Classic technique',
    tags: ['lead', 'fx', 'experimental'],
    level: 2,
    blurb:
      'The filter itself plays the tune: a pure whistling tone with barely any oscillator behind it.',
    how: 'With PEAK near maximum the low-pass whistles at its own cutoff, but the K-2 has no key-tracking knob for it, so that whistle normally stays on one note whatever you play. One cable from KBD CV OUT into the low-pass CUTOFF FREQ socket fixes it: the keyboard voltage now moves the cutoff, and the EG2/EXT knob sets how much. At about 3.5 the whistle follows the keys an octave for an octave and becomes a playable instrument.',
    bpm: 100,
    riff: [
      [0, 67, 0.9],
      [1, 72, 0.9],
      [2, 71, 0.45],
      [2.5, 69, 1.4],
      [4, 74, 0.9],
      [5, 72, 0.9],
      [6, 67, 1.9],
    ],
    steps: [
      {
        title: 'Just enough oscillator to start it',
        module: 'osc',
        why: 'Just enough oscillator to set the filter ringing. A resonant filter needs something to strike it, or the first note is slow to start. It is not meant to be heard on its own.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'mix.vco1': 3,
          'mix.vco2': 0,
          'vco2.wave': 'rsaw',
        },
        notes: {
          'vco1.scale':
            'VCO means voltage-controlled oscillator. A saw has harmonics all the way up, so there is always something near the cutoff for the filter to ring on.',
          'mix.vco1':
            'low. At 0 the first note can be slow to start; higher and you hear buzz under the whistle.',
          'vco2.wave': 'Oscillator 2 is silent.',
        },
        listen: 'a quiet, buzzy saw. It changes completely in the next step.',
      },
      {
        title: 'Make the filter whistle',
        module: 'filter',
        why: 'With PEAK near the top the low-pass rings at its own cutoff. That ringing is now the sound source, and it is a nearly pure tone.',
        set: {
          'lpf.cutoff': 3.8,
          'lpf.peak': 9.4,
          'lpf.type': '1',
          'hpf.cutoff': 2.4,
        },
        notes: {
          'lpf.peak':
            'PEAK is Korg’s word for resonance, a boost at the cutoff. Near maximum the filter whistles on its own. Below about 9 the whistle stops and an ordinary filtered saw is left.',
          'lpf.cutoff':
            'the pitch the whistle plays, middle C, which puts it in tune with the oscillator. One octave is about one unit on this knob.',
          'lpf.type': 'the smoother of the two circuits.',
          'hpf.cutoff': 'the high-pass filter trims the low end.',
        },
        listen:
          'a pure tone on every key, but on the same pitch whichever key you play. The next step fixes that.',
      },
      {
        title: 'Let the keyboard play it',
        module: 'patch',
        why: 'This cable lets the keyboard play the filter. Without it the whistle sits on one pitch, because this filter has no keyboard tracking of its own. KBD CV OUT → CUTOFF FREQ (low-pass): carries the keyboard control voltage (KBD CV, the pitch of the note you play) to the low-pass cutoff socket, in place of envelope 2. The low-pass EG2/EXT knob sets how far it moves the cutoff.',
        set: {},
        cables: [['j.kbdCv', 'j.cutoffLp']],
        listen: 'nothing changes yet, because that knob is still at 0. The next step turns it up.',
      },
      {
        title: 'Tune the tracking',
        module: 'mod',
        why: 'The EG2/EXT knob scales whatever arrives at its socket, which is now the keyboard voltage rather than envelope 2. EG2/EXT 3.5 (low-pass).',
        set: {
          'lpmod.eg2': 3.5,
        },
        notes: {
          'lpmod.eg2':
            'about an octave of cutoff for an octave of keyboard, so the whistle plays in tune with the oscillator. Lower and it plays flatter intervals than the keys; higher and it plays wider ones.',
        },
        listen:
          'play a scale and hear the whistle follow it. Play octaves and nudge the knob until they sound true.',
      },
      {
        title: 'Shape the notes',
        module: 'amp',
        why: 'A soft start, a moderate release and a little glide, because a whistle does not start abruptly and slurs between notes.',
        set: {
          'eg2.attack': 2.6,
          'eg2.decay': 6,
          'eg2.sustain': 9,
          'eg2.release': 3.4,
          'porta.time': 1.6,
          'out.volume': 9.5,
        },
        notes: {
          'eg2.attack':
            'envelope 2 (EG2, envelope generator) opens the VCA, the voltage-controlled amplifier. A short fade in, so each note is blown gently.',
          'eg2.sustain': 'held notes stay almost at full.',
          'eg2.release': 'a short tail after you let go.',
          'porta.time': 'portamento, so the pitch slurs between notes like a slide whistle.',
          'out.volume': 'overall output level.',
        },
        listen: 'play a leap and hear the whistle swoop to the new note.',
      },
    ],
    context: {
      'lpf.peak':
        'Below about 9 the whistle stops and an ordinary filtered saw is left. This is the sound source.',
      'lpmod.eg2':
        'The tracking amount. Around 3.5 is one octave for one octave; lower and the whistle plays flatter intervals than the keys, higher and it plays wider ones.',
      'lpf.cutoff':
        'The pitch the whistle plays on middle C — at 3.8 it is middle C itself, which is what puts it in tune with the oscillator. One octave is about one unit on this knob.',
      'mix.vco1':
        'How much oscillator is heard under the whistle. At 0 the first note can be slow to start.',
      'porta.time': 'The slide between notes, which suits a whistle.',
      'eg2.attack': 'How gently each note is blown.',
    },
    tweaks: [
      {
        id: 'lpmod.eg2',
        try: 'Set to 2.5',
        hear: 'The whistle moves less than the keyboard does, so the tune comes out in squashed intervals.',
      },
      {
        id: 'mix.vco1',
        try: 'Raise to 7',
        hear: 'The sawtooth comes back and the whistle becomes a resonant lead rather than a tone of its own.',
      },
      {
        id: 'lpf.cutoff',
        try: 'Raise to 5.8',
        hear: 'The whistle sits two octaves higher — a piercing kettle rather than a flute.',
      },
      {
        id: 'porta.time',
        try: 'Set to 4',
        hear: 'A slide whistle — the tone swoops between every note.',
      },
    ],
  },
  {
    id: 'techno-hard-kick',
    name: 'Hard Techno Kick',
    ref: 'A short, hard kick with a click up front and a flat, driven body, for hard techno',
    artist: 'Techno',
    tags: ['perc', 'techno', '00s'],
    level: 1,
    blurb: 'A short, hard kick with a click on the front and a flat, driven body.',
    how: 'The oscillator is the drum here, not the filter. A triangle an octave down gives the weight, a fast sweep of the low-pass puts the click on the front, and FILTER 2 — the dirtier of the two circuits — saturates the body rather than filtering it politely. The HOLD stage keeps the hit at full level for a moment before it collapses, which is what makes a techno kick sound solid rather than plucked.',
    bpm: 140,
    riff: [
      [0, 48, 0.25],
      [1, 48, 0.25],
      [2, 48, 0.25],
      [3, 48, 0.25],
    ],
    steps: [
      {
        title: 'A triangle where a kick lives',
        module: 'osc',
        why: 'A single triangle an octave down. It has a strong fundamental and little else, which is what a kick needs.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '16',
          'vco2.wave': 'rsaw',
          'mix.vco1': 9,
          'mix.vco2': 0,
        },
        notes: {
          'vco1.scale':
            'VCO means voltage-controlled oscillator. SCALE is the octave switch in organ-pipe feet; 16′ is an octave below 8′, so the C below middle C lands around 65 Hz, where a kick drum sits. Lower and it disappears on small speakers.',
          'mix.vco1': 'loud, to drive the filter hard in the next step.',
          'vco2.wave': 'Oscillator 2 stays out of it.',
        },
        listen:
          'a low, soft hum while the key is held. It is not a drum yet; the envelope comes later.',
      },
      {
        title: 'Drive it through FILTER 2',
        module: 'filter',
        why: 'FILTER 2 saturates the body rather than filtering it politely. With the cutoff low and the level high, the triangle leaves the filter squared off at the edges, which is the hardness.',
        set: {
          'lpf.cutoff': 3.4,
          'lpf.peak': 5.8,
          'lpf.type': '2',
          'hpf.cutoff': 1,
          'hpf.peak': 0,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass filter cuts highs above about 200 Hz. It sets the pitch centre of the kick and how hard it drives; raise it and the drum gets buzzier and less solid.',
          'lpf.peak': 'PEAK is Korg’s word for resonance, a boost at the cutoff.',
          'lpf.type':
            'the dirtier circuit, and where the distortion comes from. On FILTER 1 the same patch is a clean, polite kick.',
          'hpf.peak':
            'the high-pass filter tightens the very bottom so kicks do not smear together at speed.',
        },
        listen:
          'the hum getting thicker and slightly distorted. Flip to FILTER 1 to hear it clean up.',
      },
      {
        title: 'Put a click on the front',
        module: 'env',
        why: 'A sweep of the low-pass at the start of each hit gives the beater click. Without it the kick is felt but not heard on a small speaker. EG2/EXT 4.6 (low-pass).',
        set: {
          'lpmod.eg2': 4.6,
        },
        notes: {
          'lpmod.eg2':
            'how far envelope 2 (EG2, the main envelope generator) lifts the low-pass cutoff on each note. Envelope 2 still has its default high sustain, so for now the filter opens and mostly stays open; the next step shortens it into a click.',
        },
        listen: 'a brighter front on each note. Turn the knob to 0 and the kick sounds muffled.',
      },
      {
        title: 'Hold, then collapse',
        module: 'amp',
        why: 'Envelope 2 turns the hum into a hit: full at once, held flat for a moment, then collapsing to silence.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 1.4,
          'eg2.decay': 4.6,
          'eg2.sustain': 0,
          'eg2.release': 1.6,
          'out.volume': 9.5,
        },
        notes: {
          'eg2.attack': 'envelope 2 opens the VCA, the voltage-controlled amplifier, instantly.',
          'eg2.hold':
            'keeps the hit at full for a moment before the decay starts, so the body is flat rather than falling away at once. This is what separates a techno kick from a plucked bass note.',
          'eg2.sustain':
            'the length of the hit. With no sustain every hit is the same length however long you hold the key.',
          'eg2.release': 'short, for when you let go early.',
          'out.volume': 'overall output level.',
        },
        listen:
          'a solid thump with a click on top. Sweep DECAY to hear it go from a tight knock to a boom.',
      },
    ],
    context: {
      'lpf.cutoff':
        'The pitch centre of the kick and how hard it drives. Raise it and the drum gets buzzier and less solid.',
      'lpf.type':
        'FILTER 2 is where the distortion comes from. On FILTER 1 the same patch is a clean, polite kick.',
      'lpmod.eg2': 'The click on the front. Turn it off and the kick sounds muffled.',
      'eg2.hold':
        'How long the body stays at full level before it falls. This is what separates a techno kick from a plucked bass note.',
      'eg2.decay':
        'The length of the hit. Long enough to boom, short enough to leave room for the next one.',
      'hpf.cutoff': 'Tightens the very bottom so the kicks do not smear into each other at speed.',
    },
    tweaks: [
      {
        id: 'eg2.hold',
        try: 'Raise to 3',
        hear: 'A longer, flatter hit that starts to sound like a distorted bass note.',
      },
      {
        id: 'lpf.type',
        try: 'Switch to FILTER 1',
        hear: 'The distortion backs off and the same kick turns clean and round — house rather than techno.',
      },
      {
        id: 'lpf.peak',
        try: 'Push to 8.5',
        hear: 'The filter starts to ring at the cutoff, adding a tone on top of the thump.',
      },
      {
        id: 'vco1.scale',
        try: 'Switch to 8′',
        hear: 'An octave up: the kick becomes a floor tom.',
      },
    ],
  },
  {
    id: 'skinny-puppy-hit',
    name: 'Industrial Metal Hit',
    ref: 'A hard, tuneless clang like struck metal, the percussion of Skinny Puppy and late-1980s industrial',
    artist: 'Skinny Puppy',
    tags: ['perc', 'industrial', '80s'],
    level: 2,
    blurb: 'A hard, tuneless clang, like something heavy being struck.',
    how: 'The RING position on Oscillator 2’s waveform switch multiplies the two oscillators together instead of adding them. What comes out is the sum and difference of their frequencies, which do not line up as harmonics, so the ear hears metal rather than a note. The high-pass takes the body away so it reads as a strike, and FILTER 2 adds the dirt.',
    bpm: 108,
    riff: [
      [0, 48, 0.25],
      [1.5, 48, 0.25],
      [2, 55, 0.25],
      [3, 48, 0.25],
      [3.5, 43, 0.4],
    ],
    steps: [
      {
        title: 'A narrow pulse into the ring modulator',
        module: 'osc',
        why: 'Oscillator 2’s RING position multiplies the two oscillators together instead of adding them. What comes out is the sum and difference of their frequencies, which do not line up as harmonics, so the ear hears metal.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 8,
          'vco1.scale': '8',
          'vco2.wave': 'ring',
          'vco2.scale': '4',
          'mix.vco1': 3,
          'mix.vco2': 9,
        },
        notes: {
          'vco1.pw':
            'VCO means voltage-controlled oscillator. A narrow pulse has far more harmonics than a triangle, and every one gets multiplied, so the clang is dense rather than hollow.',
          'vco2.scale':
            'RING replaces Oscillator 2’s output with the two multiplied. 4′ puts Oscillator 2 an octave above Oscillator 1.',
          'mix.vco2':
            'mostly ring tone, with a little plain pulse. Oscillator 1 feeds the ring too, so its level knob is not the whole story.',
        },
        listen:
          'at an octave the result still sounds fairly like a note. The next step detunes it.',
      },
      {
        title: 'Tune it to nothing in particular',
        module: 'osc',
        why: 'Octaves and fifths sound like notes. An interval that is neither puts the sum and difference tones between the harmonics, which is what makes it sound like struck metal.',
        set: {
          'vco2.pitch': 3.4,
        },
        notes: {
          'vco2.pitch':
            'Oscillator 2 just over eight semitones sharp. Every position is a different piece of metal, and none of them is a note.',
        },
        listen:
          'the tone turning clangy and bell-like. Sweep PITCH slowly while holding a key and hear the metal change.',
      },
      {
        title: 'Take the body out and dirty it',
        module: 'filter',
        why: 'The high-pass removes the weight that would make this a bass note, and FILTER 2 saturates the clang so it sounds hit rather than played.',
        set: {
          'hpf.cutoff': 4.4,
          'hpf.peak': 4,
          'lpf.cutoff': 8,
          'lpf.peak': 3.6,
          'lpf.type': '2',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter removes the lows below about 250 Hz; PEAK is Korg’s word for resonance. This sets how heavy the object is: low sounds like a girder, high like a sheet of tin.',
          'lpf.peak':
            'the low-pass filter opens above where it started, keeping the bright top of the clang.',
          'lpf.type':
            'the dirtier circuit. FILTER 1 gives the same hit clean, which sounds far more polite.',
        },
        listen:
          'the clang losing its bottom and gaining grit. Sweep the high-pass CUTOFF to change the size of the object.',
      },
      {
        title: 'Strike it',
        module: 'env',
        why: 'Envelope 2 turns the tone into a strike: all the energy at the front, then gone. EG2/EXT 3 (low-pass).',
        set: {
          'lpmod.eg2': 3,
          'eg2.attack': 0,
          'eg2.hold': 1,
          'eg2.decay': 4.2,
          'eg2.sustain': 0,
          'eg2.release': 2,
          'out.volume': 8.5,
        },
        notes: {
          'eg2.hold':
            'envelope 2 (EG2, envelope generator) opens the VCA, the voltage-controlled amplifier, instantly and holds it at full for about 20 ms.',
          'eg2.sustain': 'how long it rings. Short is a hammer on an anvil; long is a bin lid.',
          'eg2.release': 'a short tail if you let go early.',
          'lpmod.eg2':
            'a short filter sweep that makes the first few milliseconds brighter than the rest.',
          'out.volume': 'overall output level.',
        },
        listen:
          'a hard clank that dies away fast. Sweep DECAY from 2 to 7 to hear it go from anvil to bin lid.',
      },
    ],
    context: {
      'vco2.pitch':
        'Which piece of metal you are hitting. Every position is a different one, and none of them is a note.',
      'mix.vco1':
        'How much plain oscillator survives alongside the clang. At 0 the hit has no pitch at all.',
      'hpf.cutoff': 'How heavy the object is. Low sounds like a girder, high like a sheet of tin.',
      'eg2.decay': 'How long it rings. Short is a hammer on an anvil; long is a bin lid.',
      'lpf.type':
        'FILTER 2 is doing the damage. FILTER 1 gives the same hit clean, which sounds far more polite.',
    },
    tweaks: [
      {
        id: 'vco2.pitch',
        try: 'Move slowly from 1 to 5',
        hear: 'The hit changes metal at every position — pipe, plate, bell, scaffolding.',
      },
      {
        id: 'eg2.decay',
        try: 'Raise to 6.5',
        hear: 'A long ringing clang instead of a dead hit.',
      },
      {
        id: 'hpf.cutoff',
        try: 'Drop to 1',
        hear: 'The weight comes back and the clang turns into an explosion.',
      },
      {
        id: 'vco1.pw',
        try: 'Turn to 0',
        hear: 'A squarer wave into the ring modulator: fewer, clearer clang tones and a more bell-like hit.',
      },
    ],
  },
  {
    id: 'closed-hat',
    name: 'Closed Hi-Hat',
    ref: 'A tight tick of bright noise, short enough to play in sixteenths: a synth-made closed hi-hat',
    artist: 'Classic technique',
    tags: ['perc', 'electro', '80s'],
    level: 1,
    blurb: 'A short tick of bright noise, tight enough to play in sixteenths.',
    how: 'The fourth position on Oscillator 1’s waveform switch swaps the oscillator for the noise generator. A hi-hat is noise with everything below a couple of kilohertz taken away, cut off before it can become a hiss. The whole sound is over in about forty milliseconds, and the high-pass does the rest.',
    bpm: 124,
    riff: [
      [0, 60, 0.15],
      [0.5, 60, 0.15],
      [1, 60, 0.15],
      [1.5, 60, 0.15],
      [2, 60, 0.15],
      [2.5, 60, 0.15],
      [3, 60, 0.15],
      [3.5, 60, 0.15],
    ],
    steps: [
      {
        title: 'Noise instead of an oscillator',
        module: 'osc',
        why: 'The fourth position on Oscillator 1’s waveform switch is not a wave: it swaps the oscillator for the noise generator. A hi-hat is built from noise, so that is the only source needed.',
        set: {
          'vco1.wave': 'noise',
          'mix.vco1': 9,
          'mix.vco2': 0,
        },
        notes: {
          'vco1.wave':
            'VCO means voltage-controlled oscillator. On this position the oscillator is disconnected and noise takes its place. Most synths give noise its own mixer channel; here it costs you an oscillator.',
          'mix.vco1': 'with the switch on noise, this knob is now the noise level.',
          'mix.vco2': 'Oscillator 2 is muted, so there is no pitch in it.',
        },
        listen:
          'a steady hiss while the key is held, a little softened by the low-pass, which is still at its starting point of 2.3 kHz.',
      },
      {
        title: 'Take everything below the top away',
        module: 'filter',
        why: 'A hi-hat lives above about two kilohertz. The high-pass does nearly all the work; the low-pass only takes the very top edge off so it is not painful.',
        set: {
          'hpf.cutoff': 7.6,
          'hpf.peak': 2.4,
          'lpf.cutoff': 9.4,
          'lpf.peak': 1.5,
          'lpf.type': '2',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter removes everything below this point. The main control on the patch: below about 6 it turns into a snare.',
          'hpf.peak':
            'PEAK is Korg’s word for resonance, a boost at the cutoff. A little gives the hat a pitch of its own, which helps it sit in a busy pattern.',
          'lpf.peak':
            'the low-pass filter opens nearly all the way. Bring it down to make the hat duller and further away.',
          'lpf.type': 'the more aggressive of the two circuits. It switches both filters.',
        },
        listen: 'the hiss thinning to a bright, tinny sizzle.',
      },
      {
        title: 'Make it a tick',
        module: 'env',
        why: 'Envelope 2 cuts the sizzle down to a tick, short enough to play in sixteenths.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 2.6,
          'eg2.sustain': 0,
          'eg2.release': 1.2,
          'out.volume': 8.5,
        },
        notes: {
          'eg2.attack':
            'envelope 2 (EG2, envelope generator) opens the VCA, the voltage-controlled amplifier, instantly.',
          'eg2.hold': 'no pause at full before the decay.',
          'eg2.sustain':
            'the whole sound is over in about forty milliseconds, however long you hold the key. Past about 4 it is no longer a closed hat.',
          'eg2.release': 'short, so letting go early leaves no tail.',
          'out.volume': 'overall output level.',
        },
        listen:
          'a crisp “tss” on each key. Play fast repeated notes and sweep DECAY between 2 and 5 to hear closed turn towards half-open.',
      },
    ],
    context: {
      'hpf.cutoff':
        'How thin the hat is. This is the main control: below about 6 it turns into a snare.',
      'eg2.decay': 'The length of the tick. Past about 4 it is no longer a closed hat.',
      'lpf.cutoff': 'The top edge. Bring it down to make the hat sound duller and further away.',
      'hpf.peak':
        'A little resonance gives the hat a pitch of its own, which helps it sit in a busy pattern.',
      'mix.vco1': 'The noise level, because the waveform switch is on noise.',
    },
    tweaks: [
      {
        id: 'eg2.decay',
        try: 'Raise to 4.2',
        hear: 'A pedal hat: half open, still tight enough to play fast.',
      },
      {
        id: 'hpf.cutoff',
        try: 'Drop to 6',
        hear: 'Fatter and wetter, closer to a shaker than a hat.',
      },
      {
        id: 'hpf.peak',
        try: 'Raise to 7',
        hear: 'The noise takes on a pitch and the hat turns metallic and cheap, like an early drum machine.',
      },
    ],
  },
  {
    id: 'open-hat-cymbal',
    name: 'Open Hat and Cymbal',
    ref: 'A long wash of bright noise with a metallic ring that sweeps down as it dies, like an open hat or cymbal',
    artist: 'Classic technique',
    tags: ['perc', 'electro', '80s'],
    level: 1,
    blurb: 'A long wash of bright noise with a metallic ring in it.',
    how: 'The same noise as a closed hat, held open for a second instead of forty milliseconds. What makes it a cymbal rather than a hiss is resonance on the high-pass: it picks out a band and rings it, and sweeping that band down as the sound decays gives the shimmer of a cymbal dying away.',
    bpm: 112,
    riff: [
      [0, 60, 0.6],
      [2, 60, 0.6],
      [3, 60, 1.2],
    ],
    steps: [
      {
        title: 'Noise, wide open',
        module: 'osc',
        why: 'The same starting point as any synth cymbal: noise and nothing else.',
        set: {
          'vco1.wave': 'noise',
          'mix.vco1': 9,
          'mix.vco2': 0,
        },
        notes: {
          'vco1.wave':
            'VCO means voltage-controlled oscillator. The fourth position swaps the oscillator for the noise generator.',
          'mix.vco1': 'with the switch on noise, this knob is the noise level.',
          'mix.vco2': 'Oscillator 2 is muted, so there is no pitch.',
        },
        listen: 'a steady hiss while the key is held.',
      },
      {
        title: 'Ring a band of it',
        module: 'filter',
        why: 'Resonance on the high-pass picks out one band of the noise and rings it. That is the difference between a cymbal and a hiss.',
        set: {
          'hpf.cutoff': 6.6,
          'hpf.peak': 7.2,
          'lpf.cutoff': 9.4,
          'lpf.peak': 2.8,
          'lpf.type': '1',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter removes everything below about 1 kHz. This is where the ring sits; lower is a bigger, heavier cymbal.',
          'hpf.peak':
            'PEAK is Korg’s word for resonance, a boost at the cutoff. High enough to ring, which is the metal in the tone. At 0 you have a wash of noise and nothing more.',
          'lpf.peak':
            'the low-pass filter is almost fully open. Bring it down for an older, duller cymbal.',
          'lpf.type': 'the smoother of the two circuits.',
        },
        listen:
          'a pitched, whistling ring inside the hiss. Turn the high-pass PEAK down to 0 and it goes back to plain noise.',
      },
      {
        title: 'Let it ring out',
        module: 'env',
        why: 'Envelope 2 lets the wash ring out on its own. With no sustain it fades away whether you hold the key or not.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 6.4,
          'eg2.sustain': 0,
          'eg2.release': 3.4,
          'out.volume': 8.5,
        },
        notes: {
          'eg2.hold':
            'envelope 2 (EG2, envelope generator) opens the VCA, the voltage-controlled amplifier, instantly, with no pause at full.',
          'eg2.sustain':
            'about a second to die away. Around 6 is an open hat; higher becomes a crash.',
          'eg2.release':
            'if you let go early the sound fades over a third of a second instead of cutting off.',
          'out.volume': 'overall output level.',
        },
        listen:
          'a hit that dies away over about a second. Hold the key down and it still fades on its own.',
      },
      {
        title: 'Let the shimmer fall',
        module: 'mod',
        why: 'Envelope 2 now sweeps the high-pass as well, so the ringing band starts higher and drops as the sound dies. That fall is what the ear reads as a cymbal rather than a burst of noise. EG2/EXT 3.6 (high-pass).',
        set: {
          'hpmod.eg2': 3.6,
        },
        notes: {
          'hpmod.eg2':
            'how far envelope 2 lifts the high-pass cutoff on each hit. The ring starts high and bright and slides down with the decay.',
        },
        listen:
          'a shimmer that falls in pitch as it fades. Turn the knob to 0 and the ring stays on one pitch.',
      },
    ],
    context: {
      'eg2.decay': 'How long the cymbal rings. Around 6 is an open hat; higher becomes a crash.',
      'hpf.peak': 'The metallic ring. With it at 0 you have a wash of noise and nothing more.',
      'hpf.cutoff': 'Where the ring sits. Lower is a bigger, heavier cymbal.',
      'hpmod.eg2': 'The shimmer: how far the ringing band falls as the sound decays.',
      'lpf.cutoff': 'The top of the wash. Bring it down for an older, duller cymbal.',
    },
    tweaks: [
      {
        id: 'eg2.decay',
        try: 'Raise to 8',
        hear: 'A crash cymbal with a tail several seconds long.',
      },
      {
        id: 'hpf.peak',
        try: 'Drop to 2',
        hear: 'The metal goes and a plain wash of noise is left — useful as a riser, useless as a cymbal.',
      },
      {
        id: 'hpmod.eg2',
        try: 'Raise to 6',
        hear: 'The band falls a long way, giving a sweeping, almost gong-like decay.',
      },
    ],
  },
  {
    id: 'electro-clap',
    name: 'Chopped Handclap',
    ref: 'Several noise bursts a few milliseconds apart and a short tail: the early drum-machine handclap',
    artist: 'Classic technique',
    tags: ['perc', 'electro', '80s'],
    level: 2,
    blurb: 'Several bursts of noise in quick succession, followed by a short tail.',
    how: 'A handclap is not one sound but several hands landing a few milliseconds apart. Three cables build that here: white noise goes into the spare VCA on the patch panel, the modulation generator’s pulse output opens and shuts that VCA about twenty times a second, and the result goes back into the filter chain. The main envelope shapes the whole thing, so the chopping only lasts as long as the hit.',
    bpm: 120,
    riff: [
      [1, 60, 0.25],
      [3, 60, 0.25],
      [5, 60, 0.25],
      [7, 60, 0.25],
    ],
    steps: [
      {
        title: 'Nothing from the oscillators',
        module: 'mixer',
        why: 'The whole sound will come in through the patch panel, so both oscillators come out of the mixer. A clap has no pitch in it.',
        set: {
          'mix.vco1': 0,
          'mix.vco2': 0,
          'vco1.wave': 'tri',
          'vco2.wave': 'rsaw',
        },
        notes: {
          'mix.vco2':
            'the mixer sends nothing from the VCOs (voltage-controlled oscillators) to the filters.',
          'vco2.wave':
            'plain waveforms, so neither switch is on noise or RING. They are silent anyway.',
        },
        listen: 'silence. The next three steps build the clap out of cables.',
      },
      {
        title: 'Noise into the spare VCA',
        module: 'util',
        why: 'The patch panel has a spare VCA (voltage-controlled amplifier) of its own, doing nothing. White noise goes into it. WHITE → VCA IN: carries white noise, every frequency at once, bright and hissy, into the spare VCA. Whatever reaches its CONTROL INPUT decides how much gets through.',
        cables: [['j.noiseWhite', 'j.vcaIn']],
        listen: 'still silence. Nothing is opening the spare VCA yet, and its output goes nowhere.',
      },
      {
        title: 'Chop it with the modulation generator',
        module: 'mod',
        why: 'The modulation generator’s pulse output now switches the spare VCA fully on and fully off, chopping the noise into bursts. MG OUT (pulse) → CONTROL INPUT: MG is the modulation generator, Korg’s name for the LFO (low-frequency oscillator). Its pulse output has only two values, so the VCA is either open or shut.',
        set: {
          'mg.freq': 10,
          'mg.wave': 5,
        },
        notes: {
          'mg.freq':
            'the top of the range. The bursts arrive roughly forty milliseconds apart, the spacing of hands in a clap. Slower and you hear separate hits.',
          'mg.wave':
            'at the centre of the knob the pulse output is a square, so the VCA is open and shut for equal times.',
        },
        cables: [['j.mgPulse', 'j.vcaCtrl']],
        listen: 'nothing yet. The chopped noise reaches the filters in the next step.',
      },
      {
        title: 'Send the bursts to the filters',
        module: 'util',
        why: 'EXT SIGNAL IN joins the oscillator mix at the input of the filter chain, so the chopped noise is now heard, shaped by the same two filters as anything else. VCA OUT → EXT SIGNAL IN: carries the chopped noise from the spare VCA into the filters, then through the main amplifier and envelope 2.',
        cables: [['j.vcaOut', 'j.extIn']],
        listen:
          'a fast, rattling burst of noise for as long as the key is held. Envelope 2 is still at its default high sustain, so it keeps going; the last step turns it into a single clap.',
      },
      {
        title: 'Shape the hit',
        module: 'filter',
        why: 'A clap sits in the upper middle. The high-pass takes the weight out, and resonance on the low-pass gives it a body so it is not just hiss.',
        set: {
          'hpf.cutoff': 5,
          'hpf.peak': 3.4,
          'lpf.cutoff': 7.6,
          'lpf.peak': 4.8,
          'lpf.type': '2',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter removes the lows; PEAK is Korg’s word for resonance. Low sounds like a slap on a table; high sounds like fingertips.',
          'lpf.peak':
            'the low-pass filter trims the harsh top, and its resonance gives the clap a body so it reads as hands rather than static.',
          'lpf.type': 'the more aggressive of the two circuits.',
        },
        listen: 'the rattle moving from hiss towards a papery, mid-range crackle.',
      },
      {
        title: 'Bursts, then tail',
        module: 'env',
        why: 'Envelope 2 cuts the rattle down to one clap: two or three bursts, then a short tail.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4.4,
          'eg2.sustain': 0,
          'eg2.release': 3.2,
          'out.volume': 9,
        },
        notes: {
          'eg2.hold':
            'envelope 2 (EG2, envelope generator) opens the VCA, the voltage-controlled amplifier, instantly.',
          'eg2.sustain':
            'how many bursts get through before the amplifier closes. This sets the size of the clap.',
          'eg2.release':
            'the tail after the last burst. It is what makes the clap sound like it happened in a room.',
          'out.volume': 'overall output level.',
        },
        listen:
          'a clap with a slight flutter at the front. Sweep DECAY and hear more or fewer bursts get through.',
      },
    ],
    context: {
      'mg.freq':
        'The spacing of the hands. Slower and you hear separate hits; faster than this the synth cannot go.',
      'eg2.decay':
        'How many bursts get through before the amplifier closes. This is what sets the size of the clap.',
      'eg2.release':
        'The tail after the last burst. A long release is what makes a clap sound like it happened in a room.',
      'hpf.cutoff':
        'How thin the clap is. Low sounds like a slap on a table; high sounds like fingertips.',
      'lpf.peak': 'Gives the clap a body so it reads as hands rather than static.',
    },
    tweaks: [
      {
        id: 'mg.freq',
        try: 'Drop to 8',
        hear: 'The hands separate into two or three distinct hits — more of a stadium clap.',
      },
      {
        id: 'eg2.release',
        try: 'Raise to 6',
        hear: 'A long reverberant tail, as though the clap were in a hall.',
      },
      {
        id: 'eg2.decay',
        try: 'Cut to 2',
        hear: 'One burst only: a short noise tick rather than a clap.',
      },
      {
        id: 'lpf.cutoff',
        try: 'Raise to 9',
        hear: 'Brighter and sharper, closer to a rim hit than a clap.',
      },
    ],
  },
  {
    id: 'tom-drop',
    name: 'Falling Tom',
    ref: 'A round drum whose pitch falls as it decays, tuned up and down the keys like a rack of electronic toms',
    artist: 'Classic technique',
    tags: ['perc', 'electro', '80s'],
    level: 1,
    blurb: 'A round drum whose pitch falls away as it decays.',
    how: 'Every electronic tom is the same trick: a soft wave, a short envelope and a pitch that falls. Envelope 1 is the one wired to oscillator pitch, so the EG1/EXT knob sets how far the drum drops and RELEASE TIME sets how long it takes. Play up and down the keyboard and each tom is tuned differently, which is how a whole rack of them comes from one patch.',
    bpm: 104,
    riff: [
      [0, 45, 0.12],
      [1, 40, 0.12],
      [1.5, 45, 0.12],
      [2, 36, 0.12],
      [3, 43, 0.12],
      [3.5, 40, 0.12],
    ],
    steps: [
      {
        title: 'A soft, round wave',
        module: 'osc',
        why: 'A triangle an octave down. It has almost no harmonics, which is what a drum skin sounds like; a sawtooth here would buzz.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '16',
          'vco2.wave': 'rsaw',
          'mix.vco1': 9,
          'mix.vco2': 0,
        },
        notes: {
          'vco2.wave': 'VCO means voltage-controlled oscillator. The triangle is soft and round.',
          'vco1.scale':
            'SCALE is the octave switch in organ-pipe feet; 16′ is an octave below 8′. 32′ gives floor toms, 8′ gives high rack toms.',
          'mix.vco2': 'Oscillator 1 only. Oscillator 2 is muted, on a plain waveform.',
        },
        listen:
          'a low, soft hum. Each key will become a differently tuned tom, which is how a whole rack comes from one patch.',
      },
      {
        title: 'Keep it warm',
        module: 'filter',
        why: 'The low-pass takes the edge off the attack, and a little resonance near the cutoff gives the skin its body.',
        set: {
          'lpf.cutoff': 4.6,
          'lpf.peak': 4.2,
          'lpf.type': '1',
          'hpf.cutoff': 0.8,
          'hpf.peak': 0,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass filter cuts highs above this point. Raise it and the tom gets harder and more synthetic.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance, a boost at the cutoff. It adds a slight ring around 450 Hz.',
          'lpf.type': 'the smoother circuit, for a warm tone.',
          'hpf.peak': 'the high-pass filter is almost fully open, so the low end is kept.',
        },
        listen: 'the hum getting rounder and warmer.',
      },
      {
        title: 'Set envelope 1 to fall',
        module: 'env',
        why: 'Envelope 1 is the one wired to oscillator pitch. Here it jumps to the top the moment a key goes down and slides back once the key is released.',
        set: {
          'eg1.delay': 0,
          'eg1.attack': 0,
          'eg1.release': 3.4,
        },
        notes: {
          'eg1.delay':
            'envelope 1 (EG1, the simpler envelope generator) starts at once, with no wait.',
          'eg1.attack': 'the pitch is at the top the instant the key goes down.',
          'eg1.release':
            'how long the pitch takes to fall back once you let go. Quick is a tight tom; slow is a syndrum. The phrase plays very short notes, so the fall is most of what you hear.',
        },
        listen:
          'nothing yet. The EG1/EXT depth knob is still at 0, so the envelope is not moving the pitch.',
      },
      {
        title: 'Choose how far it drops',
        module: 'mod',
        why: 'The EG1/EXT knob under the VCO mixer is the depth: how far envelope 1 bends the pitch of both oscillators.',
        set: {
          'fmod.eg1': 4.2,
        },
        notes: {
          'fmod.eg1':
            'around 4 gives the few semitones a real tom falls; much more and it turns into a zap. This knob is the difference between a drum and a sound effect.',
        },
        listen:
          'play short notes and hear each one start high and drop as you let go. Hold a key and the pitch stays up until you release it.',
      },
      {
        title: 'Short and round',
        module: 'amp',
        why: 'Envelope 2 makes it a drum: an instant hit, a decay of a few hundred milliseconds and no sustain.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0.8,
          'eg2.decay': 5,
          'eg2.sustain': 0,
          'eg2.release': 3.4,
          'out.volume': 9,
        },
        notes: {
          'eg2.hold':
            'envelope 2 (EG2) opens the VCA, the voltage-controlled amplifier, instantly and holds it at full for a moment.',
          'eg2.sustain': 'the length of the hit. Longer turns the tom into a timpani.',
          'eg2.release':
            'carries the tail past the end of the very short notes in the phrase, which is where the pitch fall happens.',
          'out.volume': 'overall output level.',
        },
        listen:
          'a round “doom” that bends down as it fades. Play a quick run down the keyboard for a tom fill.',
      },
    ],
    context: {
      'fmod.eg1':
        'How far the tom falls. This is the difference between a drum and a sound effect.',
      'eg1.release': 'How long the fall takes. Quick is a tight tom; slow is a syndrum.',
      'lpf.cutoff': 'How muffled the skin is. Raise it and the tom gets harder and more synthetic.',
      'eg2.decay': 'The length of the hit. Longer turns the tom into a timpani.',
      'vco1.scale': 'The range of the drum. 32′ gives floor toms, 8′ gives high rack toms.',
    },
    tweaks: [
      {
        id: 'fmod.eg1',
        try: 'Raise to 7',
        hear: 'A long dive: the disco syndrum of the late seventies.',
      },
      {
        id: 'eg1.release',
        try: 'Cut to 1.5',
        hear: 'The fall happens almost instantly, leaving a hard click at the front of the drum.',
      },
      {
        id: 'lpf.peak',
        try: 'Push to 8',
        hear: 'The filter rings along with the drum, adding a second tone that makes it sound electronic rather than acoustic.',
      },
    ],
  },
  {
    id: 'rimshot-click',
    name: 'Rimshot Click',
    ref: 'A dry, wooden click ten milliseconds long, an electronic rimshot',
    artist: 'Classic technique',
    tags: ['perc', 'electro', '80s'],
    level: 2,
    blurb: 'A dry wooden click, ten milliseconds long.',
    how: 'The narrow pulse on Oscillator 2 is the thinnest wave the K-2 has: almost no fundamental, all upper harmonics. Put it through a resonant band and cut it off after about ten milliseconds and there is no time to hear a pitch — only the ring of the filter, which the ear reads as wood. This is the shortest useful envelope on the instrument.',
    bpm: 116,
    riff: [
      [1, 60, 0.1],
      [3, 60, 0.1],
      [4.5, 60, 0.1],
      [5, 60, 0.1],
      [7, 60, 0.1],
    ],
    steps: [
      {
        title: 'The narrow pulse',
        module: 'osc',
        why: 'Oscillator 2’s third position is a narrow pulse, thinner than anything Oscillator 1 offers. It is nearly all upper harmonics, which is what a click needs. WAVE FORM narrow pulse, SCALE 4′.',
        set: {
          'vco1.wave': 'tri',
          'vco2.wave': 'npulse',
          'vco2.scale': '4',
          'vco2.pitch': 1.2,
          'mix.vco1': 0,
          'mix.vco2': 9,
        },
        notes: {
          'vco2.scale':
            'VCO means voltage-controlled oscillator. 4′ puts Oscillator 2 an octave above Oscillator 1’s 8′.',
          'vco2.pitch':
            'retunes the source under the filter. It matters less than the filter does, because the sound is over before the pitch registers.',
          'mix.vco2': 'Oscillator 2 only. Oscillator 1 is muted, on triangle.',
        },
        listen: 'a thin, buzzy, nasal tone while the key is held.',
      },
      {
        title: 'Ring a narrow band',
        module: 'filter',
        why: 'The two filters squeeze in on each other and resonate at both edges. With a sound this short, that ring is most of what you hear, and it gives the click its woody pitch.',
        set: {
          'hpf.cutoff': 5.4,
          'hpf.peak': 5.6,
          'lpf.cutoff': 7,
          'lpf.peak': 7.4,
          'lpf.type': '2',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter removes the lows below 500 Hz; PEAK is Korg’s word for resonance. Raise the cutoff and the last of the body goes.',
          'lpf.cutoff':
            'the low-pass filter sets the top edge and the pitch of the click. Higher is a rimshot, lower is a woodblock.',
          'lpf.peak': 'the wood. With it down there is nothing but a faint tick.',
          'lpf.type': 'the more aggressive circuit, harder at high resonance.',
        },
        listen: 'the buzz turning into a narrow, ringing band.',
      },
      {
        title: 'Ten milliseconds',
        module: 'env',
        why: 'Envelope 2 cuts each note to about ten milliseconds: too short to hear a pitch, only the ring of the filter, which the ear reads as wood.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 1.3,
          'eg2.sustain': 0,
          'eg2.release': 1.4,
          'out.volume': 9.5,
        },
        notes: {
          'eg2.hold':
            'envelope 2 (EG2, envelope generator) opens the VCA, the voltage-controlled amplifier, instantly.',
          'eg2.sustain':
            'about as short as it usefully goes. Anything above about 2 and it stops being a click and becomes a blip.',
          'eg2.release': 'just long enough for the filter to stop ringing.',
          'out.volume': 'overall output level.',
        },
        listen:
          'a dry “tok”. Sweep the low-pass CUTOFF between 5 and 8 to move from woodblock to rimshot.',
      },
    ],
    context: {
      'lpf.peak':
        'The wood. This is the sound: with the resonance down there is nothing but a faint tick.',
      'lpf.cutoff': 'The pitch of the click. Higher is a rimshot, lower is a woodblock.',
      'hpf.cutoff': 'How dry it is. Raising it takes the last of the body away.',
      'eg2.decay': 'Anything above about 2 and it stops being a click and becomes a blip.',
      'vco2.pitch':
        'Retunes the source under the filter. It matters less than the cutoff, because the sound is over before the pitch registers.',
    },
    tweaks: [
      {
        id: 'lpf.cutoff',
        try: 'Drop to 5',
        hear: 'A lower, hollower knock — a woodblock or a claves hit.',
      },
      {
        id: 'eg2.decay',
        try: 'Raise to 3',
        hear: 'The click becomes a short pitched blip, closer to a bleep than a drum.',
      },
      {
        id: 'lpf.peak',
        try: 'Push to 9.5',
        hear: 'The filter rings on after the hit, turning the click into a plucked, almost marimba-like tone.',
      },
    ],
  },
  {
    id: 'gunshot-fx',
    name: 'Gunshot',
    ref: 'A hard crack with a low thump behind it, the gunshot of films and games',
    artist: 'Classic technique',
    tags: ['fx', 'games', '80s'],
    level: 2,
    blurb: 'A hard crack with a low thump behind it.',
    how: 'A gunshot is a crack and a thump arriving together. The noise generator supplies both, and the trick is the filter: envelope 2 throws the cutoff wide open for the first few milliseconds and drops it several octaves as it falls, so the sound starts as a bright crack and ends as a low thud. FILTER 2 saturates the front of it, which is what stops it sounding like a polite burst of static.',
    bpm: 90,
    riff: [
      [0, 60, 0.2],
      [2, 60, 0.2],
      [3.5, 60, 0.2],
      [6, 60, 0.2],
    ],
    steps: [
      {
        title: 'Noise, loud',
        module: 'osc',
        why: 'The noise generator has every frequency in it at once, which is why it can be both the crack and the thump.',
        set: {
          'vco1.wave': 'noise',
          'mix.vco1': 9.5,
          'mix.vco2': 0,
        },
        notes: {
          'vco1.wave':
            'VCO means voltage-controlled oscillator. The fourth position swaps the oscillator for the noise generator.',
          'mix.vco1': 'with the switch on noise, this is the noise level, near full.',
          'mix.vco2': 'Oscillator 2 muted, so there is no pitch.',
        },
        listen: 'a steady hiss while the key is held.',
      },
      {
        title: 'Start low and dirty',
        module: 'filter',
        why: 'The cutoff rests low, so that is where the sound ends up. FILTER 2 and a fair amount of PEAK give the report its body.',
        set: {
          'lpf.cutoff': 2.6,
          'lpf.peak': 6.4,
          'lpf.type': '2',
          'hpf.cutoff': 0.6,
          'hpf.peak': 0,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass filter cuts everything above about 120 Hz, leaving a low rumble. Low is a rifle; raise it and it becomes a pistol.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance, a boost at the cutoff. It gives the report its body. Too much and it whistles instead of banging.',
          'lpf.type':
            'the dirtier circuit. It saturates the front of the shot, which stops it sounding like a polite burst of static.',
          'hpf.peak': 'the high-pass filter is effectively open, so no low end is lost.',
        },
        listen: 'the hiss becoming a dark, rumbling roar.',
      },
      {
        title: 'Throw the filter open and drop it',
        module: 'env',
        why: 'A large amount of envelope 2 on the cutoff throws the filter wide open for the first few milliseconds and drops it several octaves as it falls, closing within about a tenth of a second. The crack and the thump are the same sound at two ends of that sweep. EG2/EXT 8 (low-pass).',
        set: {
          'lpmod.eg2': 8,
          'eg2.attack': 0,
          'eg2.hold': 0.6,
          'eg2.decay': 5.4,
          'eg2.sustain': 0,
        },
        notes: {
          'lpmod.eg2':
            'how far envelope 2 (EG2, the main envelope generator) lifts the cutoff. Turn it down and you are left with a dull thud.',
          'eg2.hold': 'instant, and held at full for a moment so the crack has some length.',
          'eg2.sustain':
            'how fast the sweep falls, and so how fast the shot is over. Envelope 2 also runs the VCA (voltage-controlled amplifier), so the volume falls with it.',
        },
        listen: 'a bright crack sliding down into a low thud.',
      },
      {
        title: 'Cut it dead',
        module: 'amp',
        why: 'A short release so nothing hangs around after the shot. Anything longer and it turns into an explosion.',
        set: {
          'eg2.release': 2.6,
          'out.volume': 9.5,
        },
        notes: {
          'eg2.release':
            'the fade after you let go. Any length here becomes the echo after the shot.',
          'out.volume': 'overall output level.',
        },
        listen:
          'tap the key briefly and the tail stops quickly. Raise RELEASE to 6 and the shot becomes a distant blast.',
      },
    ],
    context: {
      'lpmod.eg2':
        'The distance between the crack and the thump. Turn it down and you are left with a dull thud.',
      'lpf.cutoff': 'Where the shot ends up. Low is a rifle; raise it and it becomes a pistol.',
      'eg2.decay': 'How fast the sweep falls, and so how fast the shot is over.',
      'lpf.peak': 'The body of the report. Too much and it whistles instead of banging.',
      'eg2.release': 'Any length here becomes the echo after the shot.',
    },
    tweaks: [
      {
        id: 'eg2.release',
        try: 'Raise to 6',
        hear: 'A long rolling tail: a shot in a canyon rather than a room.',
      },
      {
        id: 'lpmod.eg2',
        try: 'Drop to 3',
        hear: 'The crack disappears and only the thump is left — a distant shot.',
      },
      {
        id: 'eg2.decay',
        try: 'Raise to 7',
        hear: 'The sweep slows right down into an explosion or a rocket launch.',
      },
    ],
  },
  {
    id: 'siren-alarm',
    name: 'Two-Tone Klaxon',
    ref: 'A hard two-note alarm that switches back and forth by itself, like a klaxon',
    artist: 'Classic technique',
    tags: ['fx', 'sci-fi', '70s'],
    level: 1,
    blurb: 'A hard two-note alarm that switches back and forth on its own.',
    how: 'The modulation generator has two outputs. The one wired to the front panel sweeps smoothly, which gives a wailing siren; the pulse output on the patch panel only has two values, which gives a klaxon that jumps between two notes. One cable takes that pulse to the FREQ socket, where it stands in for envelope 1 at the EG1/EXT knob — so that knob now sets the interval between the two notes.',
    bpm: 60,
    riff: [
      [0, 60, 3.8],
      [4, 55, 3.8],
    ],
    steps: [
      {
        title: 'A hard, carrying tone',
        module: 'osc',
        why: 'A narrow pulse and a square, slightly apart. The pulse cuts through anything, which is what an alarm is for, and the offset makes it sound like a real horn rather than a test tone.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 7,
          'vco1.scale': '8',
          'vco2.wave': 'sq',
          'vco2.scale': '8',
          'vco2.pitch': 0.15,
          'mix.vco1': 8,
          'mix.vco2': 6,
        },
        notes: {
          'vco1.pw':
            'VCO means voltage-controlled oscillator. PW is pulse width; 7 is towards the thin, nasal end.',
          'vco2.wave': 'the square adds body. 8′ on both is the same octave on this synth.',
          'vco2.pitch':
            'Oscillator 2 slightly sharp. A real klaxon is never quite in tune with itself.',
          'mix.vco2': 'the pulse leads.',
        },
        listen: 'a hard, buzzy tone with a fast beat running through it.',
      },
      {
        title: 'Leave it bright',
        module: 'filter',
        why: 'Alarms are meant to be heard. The low-pass stays high and the high-pass takes out the bottom, so it sounds like a horn rather than a bass note.',
        set: {
          'lpf.cutoff': 8,
          'lpf.peak': 3.2,
          'lpf.type': '2',
          'hpf.cutoff': 3.4,
          'hpf.peak': 2.6,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass filter opens above where it started, keeping the bright top. PEAK is Korg’s word for resonance; a little adds an edge without making it louder.',
          'lpf.type': 'the more aggressive of the two circuits.',
          'hpf.peak':
            'the high-pass filter removes the lows. Raise it and the horn sounds thinner and more urgent.',
        },
        listen: 'the tone getting brighter and more pinched.',
      },
      {
        title: 'Hold the note open',
        module: 'amp',
        why: 'Envelope 2 holds the note fully open, so the alarm runs for as long as the key is held and the switching can do all the work.',
        set: {
          'eg2.attack': 0,
          'eg2.decay': 6,
          'eg2.sustain': 10,
          'eg2.release': 1.6,
          'out.volume': 7.5,
        },
        notes: {
          'eg2.attack':
            'envelope 2 (EG2, envelope generator) opens the VCA, the voltage-controlled amplifier, instantly.',
          'eg2.decay': 'full sustain, so the level never drops while you hold.',
          'eg2.release': 'stops quickly when you let go.',
          'out.volume': 'overall output level.',
        },
        listen: 'a flat, constant tone for as long as you hold the key.',
      },
      {
        title: 'Patch the pulse output to FREQ',
        module: 'mod',
        why: 'The modulation generator’s pulse output now drives the pitch. Because the pulse has only two values, the pitch has only two values: a klaxon rather than a siren. MG OUT (pulse) → FREQ: MG is Korg’s name for the LFO (low-frequency oscillator). FREQ takes envelope 1’s place at the EG1/EXT knob, so the pulse now moves the pitch of both oscillators.',
        set: {
          'fmod.eg1': 3.2,
          'mg.freq': 5.6,
        },
        notes: {
          'fmod.eg1':
            'the interval between the two notes. Small values give a European two-tone horn; large ones give a fire alarm.',
          'mg.freq':
            'how fast it switches. Around two cycles a second is a road vehicle; faster is an alarm clock.',
        },
        cables: [['j.mgPulse', 'j.freq']],
        listen:
          'hold a key and hear it flip between two notes, up and down about twice a second. Pull the cable and it goes back to one steady tone.',
      },
    ],
    context: {
      'fmod.eg1':
        'The interval between the two notes, now that the pulse output is arriving at this knob. Small values give a European two-tone horn; large ones give a fire alarm.',
      'mg.freq':
        'How fast it switches. Around two cycles a second is a road vehicle; faster is an alarm clock.',
      'hpf.cutoff': 'How thin and urgent the horn sounds.',
      'vco2.pitch':
        'The beating between the two oscillators. A real klaxon is never quite in tune with itself.',
      'lpf.peak': 'Adds an edge to the tone without making it louder.',
    },
    tweaks: [
      {
        id: 'fmod.eg1',
        try: 'Raise to 6',
        hear: 'A wide leap between the two notes: an American emergency siren rather than a European one.',
      },
      {
        id: 'mg.freq',
        try: 'Push to 8',
        hear: 'Fast switching that stops sounding like two notes and starts sounding like one rough tone.',
      },
      {
        id: 'fmod.mg',
        try: 'Raise to 2 with the cable still in',
        hear: 'The smooth output joins in as well, so the klaxon wails between its jumps.',
      },
    ],
  },
  {
    id: 'random-gate-bleeps',
    name: 'Computer Room Chatter',
    ref: 'Separate bleeps at random pitches, one per tick: the chatter of a 1970s computer room',
    artist: 'Classic technique',
    tags: ['seq', 'sci-fi', '70s'],
    level: 3,
    blurb: 'Hold one key and the synth chatters away on its own, a new note on every tick.',
    how: 'Three cables and it plays itself. The modulation generator’s pulse output clocks the sample and hold, so a new random voltage arrives on every tick, and that voltage goes to the pitch of both oscillators. The same pulse also goes to INITIAL GAIN, which opens the amplifier in time with the clock — so instead of one long sliding tone you get separate bleeps, each at its own pitch.',
    bpm: 60,
    riff: [[0, 60, 7.8]],
    steps: [
      {
        title: 'One clean oscillator',
        module: 'osc',
        why: 'One clean oscillator. The interest is in the pattern, not the tone, so nothing else is needed.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 5,
          'vco1.scale': '8',
          'mix.vco1': 8,
          'mix.vco2': 0,
          'porta.time': 0,
        },
        notes: {
          'vco1.pw':
            'VCO means voltage-controlled oscillator. PW (pulse width) at 5 gives a clear, hollow pulse that reads well at speed.',
          'mix.vco1': 'the middle octave, at a healthy level into the filters.',
          'mix.vco2': 'Oscillator 2 is muted.',
          'porta.time':
            'portamento (glide) off. At 0 the notes jump; any glide and the bleeps smear into a burble.',
        },
        listen: 'a plain, steady tone while the key is held.',
      },
      {
        title: 'Bright, with a ping',
        module: 'filter',
        why: 'The filter stays fairly open so each bleep is legible, with enough resonance that the front of each one pings.',
        set: {
          'lpf.cutoff': 7,
          'lpf.peak': 5.4,
          'lpf.type': '2',
          'hpf.cutoff': 3.2,
          'hpf.peak': 2,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass filter stays where it started. Lower it and the machine sounds further away.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance, a boost at the cutoff. It sets how much each bleep pings as it arrives.',
          'lpf.type': 'the more aggressive of the two circuits.',
          'hpf.peak': 'the high-pass filter takes out the low end so the chatter sounds small.',
        },
        listen: 'a nasal ring on top of the tone. It shows more once the notes start changing.',
      },
      {
        title: 'Clock the sample and hold',
        module: 'util',
        why: 'The modulation generator’s pulse output now clocks the sample and hold (S&H), the circuit that takes a reading of a voltage on each tick and holds it until the next. MG OUT (pulse) → CLOCK: MG is Korg’s name for the LFO (low-frequency oscillator). Its pulse output never goes below zero, which makes it a clean clock.',
        set: {
          'mg.freq': 8.2,
          'mg.wave': 5,
        },
        notes: {
          'mg.freq':
            'about eight ticks a second, the speed of the chatter. Later it sets the gating too, so the two can never drift apart.',
          'mg.wave': 'at the centre of the knob the pulse output is an even square.',
        },
        cables: [['j.mgPulse', 'j.shClock']],
        listen: 'nothing new yet. The S&H is ticking, but its output is not connected to anything.',
      },
      {
        title: 'Send the steps to pitch',
        module: 'mod',
        why: 'With nothing patched to its input the sample and hold reads noise, so every tick lands on a random voltage. Sent to pitch, that is a different note every tick. S&H OUT → VCO 1+2 CV IN: carries the stepped random voltage to the pitch input of both oscillators (CV means control voltage). Here it adds to whatever note you play.',
        cables: [['j.shOut', 'j.vco12Cv']],
        listen:
          'hold a key and the pitch jumps about eight times a second. The amplifier stays open between steps, so for now it is one continuous, stepping tone.',
      },
      {
        title: 'Chop the amplifier with the same clock',
        module: 'amp',
        why: 'The same clock now opens the amplifier, so each step becomes its own bleep instead of part of one continuous tone. MG OUT (pulse) → INITIAL GAIN: INITIAL GAIN adds to envelope 2 at the VCA (voltage-controlled amplifier). The pulse opens it on each tick and shuts it in between.',
        set: {
          'eg2.attack': 0,
          'eg2.decay': 3,
          'eg2.sustain': 0,
          'eg2.release': 1.5,
          'out.volume': 7.5,
        },
        notes: {
          'eg2.sustain':
            'envelope 2 (EG2) now closes straight after the key press, so the pulse is the only thing opening the amplifier. SUSTAIN has to be 0; any sustain and the bleeps join into one sliding tone.',
          'eg2.release': 'a short tail after you let go.',
          'out.volume': 'overall output level.',
        },
        cables: [['j.mgPulse', 'j.initialGain']],
        listen:
          'separate bleeps, each at its own pitch, with gaps between. Hold one key and let it chatter.',
      },
    ],
    context: {
      'mg.freq':
        'The speed of the chatter. It sets the clock and the gating at once, so the two can never drift apart.',
      'lpf.peak': 'How much each bleep pings as it arrives.',
      'lpf.cutoff': 'How bright the chatter is. Lower it and the machine sounds further away.',
      'porta.time': 'At 0 the notes jump. Any glide and the bleeps smear into a burble.',
      'eg2.sustain':
        'It has to be at 0. Any sustain and the amplifier stays open between ticks, which joins the bleeps into one sliding tone.',
    },
    tweaks: [
      {
        id: 'mg.freq',
        try: 'Slow to 5',
        hear: 'A deliberate, thinking-machine pace instead of a chatter.',
      },
      {
        id: 'porta.time',
        try: 'Raise to 2',
        hear: 'Each bleep slides into the next: a burbling, drunken version of the same pattern.',
      },
      {
        id: 'vco1.scale',
        try: 'Switch to 4′',
        hear: 'The whole thing jumps an octave and turns into a bird or a modem.',
      },
      {
        id: 'lpf.peak',
        try: 'Push to 9',
        hear: 'The filter rings on each bleep, and the pitch of the ring changes with the step.',
      },
    ],
  },
  {
    id: 'water-drips',
    name: 'Dripping Water',
    ref: 'Isolated plinks, each at a slightly different pitch, like water dripping into a sink',
    artist: 'Classic technique',
    tags: ['fx', 'ambient', '70s'],
    level: 2,
    blurb: 'Isolated plinks, each at a slightly different pitch.',
    how: 'A drip is a single pinged tone that dies almost at once, and no two drips are quite the same pitch. Wind PEAK up until the low-pass rings on its own and it becomes the sound source; a slowly clocked sample and hold, patched to the low-pass CUTOFF FREQ socket, then moves where it rings between one drip and the next. Every key press catches whatever voltage the sample and hold happens to be holding.',
    bpm: 72,
    riff: [
      [0, 60, 0.15],
      [1.5, 60, 0.15],
      [2.25, 60, 0.15],
      [4, 60, 0.15],
      [6.5, 60, 0.15],
    ],
    steps: [
      {
        title: 'Just enough to strike it',
        module: 'mixer',
        why: 'A resonant filter needs something to start it ringing. A whisper of triangle is enough; any more and you hear the oscillator instead of the drip.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '4',
          'mix.vco1': 3,
          'mix.vco2': 0,
          'vco2.wave': 'rsaw',
        },
        notes: {
          'vco1.scale':
            'VCO means voltage-controlled oscillator. SCALE is the octave switch in organ-pipe feet; 4′ is the top of Oscillator 1’s range, an octave above 8′.',
          'mix.vco1':
            'how hard the filter is struck. Turn it up and you hear the oscillator as well as the ring.',
          'vco2.wave': 'Oscillator 2 is muted.',
        },
        listen: 'a quiet, high, soft tone. It is only the striker; the drip comes from the filter.',
      },
      {
        title: 'Make the filter ring',
        module: 'filter',
        why: 'With PEAK near the top the low-pass rings at its cutoff. That pure ringing tone, cut short, is a drip.',
        set: {
          'lpf.cutoff': 6.4,
          'lpf.peak': 9.6,
          'lpf.type': '1',
          'hpf.cutoff': 3.6,
          'hpf.peak': 1.5,
        },
        notes: {
          'lpf.peak':
            'PEAK is Korg’s word for resonance, a boost at the cutoff. Near maximum the filter rings on its own and becomes the sound source. Below about 9 the ringing stops and the drips disappear.',
          'lpf.cutoff': 'the pitch the drips sit around.',
          'lpf.type': 'the smoother of the two circuits.',
          'hpf.peak': 'the high-pass filter clears the low end so the drips stay small.',
        },
        listen: 'a high, whistling tone over the triangle while the key is held.',
      },
      {
        title: 'Plink',
        module: 'env',
        why: 'Envelope 2 cuts the whistle short. The whole drip is over before you can hear it as a note.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4.2,
          'eg2.sustain': 0,
          'eg2.release': 2.4,
          'out.volume': 9.5,
        },
        notes: {
          'eg2.hold':
            'envelope 2 (EG2, envelope generator) opens the VCA, the voltage-controlled amplifier, instantly.',
          'eg2.sustain':
            'the length of each drip. Longer and it becomes a plucked note rather than water.',
          'eg2.release': 'a short tail if you let go early.',
          'out.volume': 'overall output level.',
        },
        listen:
          'a “plink” on each key. The ring sits at the same pitch whichever key you play; the next two steps vary it.',
      },
      {
        title: 'Clock the sample and hold slowly',
        module: 'util',
        why: 'A slow clock for the sample and hold (S&H), the circuit that takes a reading of a voltage on each tick and holds it until the next. The held voltage changes about twice a second, so consecutive drips usually differ but sometimes repeat, which is what real dripping does. MG OUT (pulse) → CLOCK: MG, the modulation generator, is Korg’s name for the LFO (low-frequency oscillator). Its pulse output is the clock.',
        set: {
          'mg.freq': 5.4,
          'mg.wave': 5,
        },
        notes: {
          'mg.freq':
            'how often the held voltage changes. Not how often a drip falls; that is up to you and the keyboard.',
          'mg.wave': 'at the centre of the knob the pulse output is an even square.',
        },
        cables: [['j.mgPulse', 'j.shClock']],
        listen:
          'nothing new yet. The S&H is ticking, but its output goes nowhere until the next step.',
      },
      {
        title: 'Move the ring between drips',
        module: 'mod',
        why: 'The sample and hold now moves the cutoff, and so the pitch of the ring, between one drip and the next. S&H OUT → CUTOFF FREQ (low-pass): carries the stepped voltage to the low-pass cutoff socket, where it takes envelope 2’s place at the EG2/EXT knob. With nothing at its input the S&H reads noise, so each step is random. EG2/EXT 3.2 (low-pass).',
        set: {
          'lpmod.eg2': 3.2,
        },
        notes: {
          'lpmod.eg2':
            'how far the S&H moves the ringing pitch. A little sounds like a tap; a lot sounds like a cave.',
        },
        cables: [['j.shOut', 'j.cutoffLp']],
        listen:
          'tap the key every so often and each plink lands on whatever pitch the S&H is holding. Play quickly and you catch the same pitch twice.',
      },
    ],
    context: {
      'lpf.peak':
        'Below about 9 the filter stops ringing and the drips disappear. This is the sound source.',
      'lpmod.eg2':
        'How much the pitch varies from drip to drip. A little sounds like a tap; a lot sounds like a cave.',
      'lpf.cutoff': 'The pitch the drips sit around.',
      'eg2.decay':
        'The length of each drip. Longer and it becomes a plucked note rather than water.',
      'mix.vco1':
        'How hard the filter is struck. Turn it up and you hear the oscillator as well as the ring.',
      'mg.freq':
        'How often the pitch changes, which is not the same as how often a drip falls — that is up to you and the keyboard.',
    },
    tweaks: [
      {
        id: 'lpmod.eg2',
        try: 'Raise to 6',
        hear: 'The drips scatter across several octaves: less like a tap, more like a cave system.',
      },
      {
        id: 'eg2.decay',
        try: 'Raise to 6',
        hear: 'Each drip rings on like a tuned bar — closer to a glass harmonica than water.',
      },
      {
        id: 'mix.vco1',
        try: 'Raise to 6',
        hear: 'The strike comes through as a click on the front of every drip.',
      },
      {
        id: 'hpf.cutoff',
        try: 'Drop to 0',
        hear: 'The weight comes back underneath and the drips turn into heavy blobs.',
      },
    ],
  },
  {
    id: 'engine-rumble',
    name: 'Engine Rumble',
    ref: 'A low mechanical chug with a loose rattle over the top, like an engine idling',
    artist: 'Classic technique',
    tags: ['fx', 'sci-fi', '70s'],
    level: 2,
    blurb: 'A low mechanical chug with loose rattle over the top.',
    how: 'Two things make an engine: a regular thump, and a rattle that is not regular at all. The thump comes from the modulation generator shaking the pitch at about twelve cycles a second — too fast to hear as separate notes, slow enough to hear as a chug. The rattle comes from noise patched in through the side, which never lines up with the chug. FILTER 2 keeps the whole thing dirty.',
    bpm: 60,
    riff: [
      [0, 29, 3.8],
      [4, 31, 3.8],
    ],
    steps: [
      {
        title: 'A low triangle',
        module: 'osc',
        why: 'A low triangle for the chug, with a quieter sawtooth above it, tuned flat. Low and soft, so the chug is felt rather than heard as a note.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '32',
          'vco2.wave': 'rsaw',
          'vco2.scale': '16',
          'vco2.pitch': -0.4,
          'mix.vco1': 8,
          'mix.vco2': 4,
        },
        notes: {
          'vco1.wave':
            'VCO means voltage-controlled oscillator. SCALE is the octave switch in organ-pipe feet; 32′ is the lowest, two octaves below 8′. A sawtooth in its place would sound like a synth rather than a machine.',
          'vco2.scale':
            'Oscillator 2’s range sits an octave above Oscillator 1’s, so 16′ here is one octave above the triangle.',
          'vco2.pitch':
            'Oscillator 2 a semitone flat. It beats against the first and stops the rumble sounding electronic.',
          'mix.vco2': 'the triangle leads; the saw adds grit.',
        },
        listen: 'a deep, slightly sour hum.',
      },
      {
        title: 'Shake the pitch at chug speed',
        module: 'mod',
        why: 'The modulation generator shakes the pitch at about twelve cycles a second. At that speed the ear stops hearing separate wobbles and starts hearing a rhythm: the chug. MG/T.EXT 2.4 (pitch).',
        set: {
          'mg.freq': 8.8,
          'mg.wave': 0,
          'fmod.mg': 2.4,
        },
        notes: {
          'mg.freq':
            'MG, the modulation generator, is Korg’s name for the LFO (low-frequency oscillator). This is the engine speed. Below about 7 you hear separate wobbles; above 9 it turns into a tone.',
          'mg.wave':
            'a ramp with a sudden jump in it, which gives an uneven, knocking chug. At 5 the triangle makes it smooth and electric.',
          'fmod.mg':
            'how hard it chugs. Keep it small: this is a machine turning over, not a siren. Past about 4 it sounds like it is breaking.',
        },
        listen: 'hold a key and hear the hum turn into a fast, regular putter.',
      },
      {
        title: 'Add the rattle',
        module: 'util',
        why: 'Pink noise comes in through the side and joins the oscillators at the input of the filter chain. It has nothing to do with the chug, which is exactly why it sounds like loose metal. PINK → EXT SIGNAL IN: carries pink noise, softer on top than white, into the filters alongside the oscillators.',
        cables: [['j.noisePink', 'j.extIn']],
        listen:
          'a rushing hiss over the chug. The low-pass is still fairly open, so for now there is too much of it; the next step buries it.',
      },
      {
        title: 'Keep it dark and dirty',
        module: 'filter',
        why: 'The low-pass sits low so most of the noise is buried and only the rumble comes through. FILTER 2 saturates as the chug peaks, which adds the knock.',
        set: {
          'lpf.cutoff': 3.4,
          'lpf.peak': 5,
          'lpf.type': '2',
          'hpf.cutoff': 0,
          'hpf.peak': 0,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass filter cuts everything above about 200 Hz. It decides how much of the rattle survives; raising it brings the machine closer.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance, a boost at the cutoff, which gives the rumble a hollow edge.',
          'lpf.type': 'the dirtier circuit, which saturates on the peaks of the chug.',
          'hpf.peak': 'the high-pass filter fully open, keeping all the low end.',
        },
        listen: 'the hiss dropping to a low rattle under a dark, knocking chug.',
      },
      {
        title: 'Run it continuously',
        module: 'amp',
        why: 'Envelope 2 lets the engine run: full sustain, so it idles for as long as the key is down rather than starting again with each press.',
        set: {
          'eg2.attack': 3,
          'eg2.decay': 6,
          'eg2.sustain': 10,
          'eg2.release': 4.4,
          'out.volume': 8.5,
        },
        notes: {
          'eg2.attack':
            'envelope 2 (EG2, envelope generator) opens the VCA, the voltage-controlled amplifier. A short fade in so the engine does not click on.',
          'eg2.decay': 'full sustain, so the level never drops while you hold.',
          'eg2.release': 'the engine winds down over about half a second when you let go.',
          'out.volume': 'overall output level.',
        },
        listen:
          'hold a key for a steady idle. Turn the MG FREQUENCY knob while holding to rev it up and down.',
      },
    ],
    context: {
      'mg.freq':
        'The engine speed. Below about 7 you hear separate wobbles; above 9 it turns into a tone.',
      'fmod.mg': 'How hard it chugs. Past about 4 the machine starts to sound like it is breaking.',
      'mg.wave':
        'At 0 the modulation is a reverse sawtooth, which gives an uneven, knocking chug. At 5 the triangle makes it smooth and electric.',
      'lpf.cutoff': 'How much of the rattle survives. Raising it brings the machine closer.',
      'vco2.pitch':
        'The second oscillator, tuned flat, beats against the first and stops the rumble sounding electronic.',
    },
    tweaks: [
      {
        id: 'mg.freq',
        try: 'Slow to 6',
        hear: 'A big slow diesel instead of a running motor.',
      },
      {
        id: 'fmod.mg',
        try: 'Raise to 5',
        hear: 'The engine starts to misfire and tear itself apart.',
      },
      {
        id: 'lpf.cutoff',
        try: 'Raise to 6',
        hear: 'The rattle comes forward and the machine sounds like it is in the room.',
      },
      {
        id: 'mg.wave',
        try: 'Turn to 5',
        hear: 'A smooth turbine rather than a knocking piston engine.',
      },
    ],
  },
  {
    id: 'tape-stop',
    name: 'Tape Stop',
    ref: 'A note that slows to a halt as it fades, as if the power to a tape machine were cut',
    artist: 'Classic technique',
    tags: ['fx', 'electronic', '90s'],
    level: 2,
    blurb: 'A note that slows to a halt as it fades, like power being cut to a tape machine.',
    how: 'The instrument listens to itself. Its own output goes into the external signal processor, whose envelope follower produces a voltage that rises and falls with how loud the synth currently is. That voltage is patched to the FREQ socket, where it stands in for envelope 1 at the EG1/EXT knob — so as the note fades, the pitch falls with it. Nothing on the front panel alone can bend the pitch downwards over a held note.',
    bpm: 70,
    riff: [
      [0, 52, 2],
      [2.5, 48, 3],
    ],
    steps: [
      {
        title: 'Something worth slowing down',
        module: 'osc',
        why: 'Two sawtooths slightly apart, so the beating between them slows along with the pitch and the effect is easier to hear. WAVE FORM reverse saw on both VCOs.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0.25,
          'mix.vco1': 7.5,
          'mix.vco2': 6.5,
        },
        notes: {
          'vco2.wave':
            'VCO means voltage-controlled oscillator. A bright, buzzy tone with plenty in it to hear.',
          'vco2.scale': 'the same octave on this synth.',
          'vco2.pitch': 'Oscillator 2 just over half a semitone sharp, for a clear, fast beat.',
          'mix.vco2': 'close to equal.',
        },
        listen: 'a thick, beating saw tone.',
      },
      {
        title: 'Warm, not bright',
        module: 'filter',
        why: 'A medium cutoff, because the top end disappearing as the pitch falls is part of what makes it sound mechanical.',
        set: {
          'lpf.cutoff': 5.8,
          'lpf.peak': 3.6,
          'lpf.type': '1',
          'hpf.cutoff': 1,
          'hpf.peak': 0,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass filter cuts the highs above about 1 kHz. It does not move with the pitch, so as the note slows its harmonics slide below the cutoff and it gets duller.',
          'lpf.peak': 'PEAK is Korg’s word for resonance, a boost at the cutoff.',
          'lpf.type': 'the smoother circuit.',
          'hpf.peak': 'the high-pass filter barely touches the low end.',
        },
        listen: 'a warmer, rounder saw.',
      },
      {
        title: 'Set the note fading',
        module: 'amp',
        why: 'A decay to no sustain drives the whole effect: the loudness falling is what the envelope follower will read, and so what pulls the pitch down.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 1.6,
          'eg2.decay': 6.6,
          'eg2.sustain': 0,
          'eg2.release': 3,
          'out.volume': 8.5,
        },
        notes: {
          'eg2.attack':
            'envelope 2 (EG2, envelope generator) opens the VCA, the voltage-controlled amplifier, instantly.',
          'eg2.hold':
            'a moment at full speed before the slow-down starts, so you hear what is being stopped.',
          'eg2.sustain':
            'the note fades to silence over about a second. This is how long the machine takes to stop: short is a power cut, long is a hand on the platter.',
          'eg2.release': 'a short tail if you let go early.',
          'out.volume': 'overall output level.',
        },
        listen: 'each note fading away over a second even when held. The pitch does not move yet.',
      },
      {
        title: 'Feed the output to the signal processor',
        module: 'util',
        why: 'The synth’s own output goes into the external signal processor, a section that turns an outside sound into voltages the synth can use. Its envelope follower makes a voltage that rises and falls with how loud the synth is. SIGNAL OUT → SIGNAL IN: carries the main output round into the processor’s input.',
        set: {
          'esp.level': 6,
        },
        notes: {
          'esp.level':
            'the preamp gain, or how hard the output drives the follower. Too low and the pitch will barely move; too high and it stays up until the note has almost gone.',
        },
        cables: [['j.signalOut', 'j.espIn']],
        listen:
          'no change yet. The follower’s voltage is not patched anywhere until the next step.',
      },
      {
        title: 'Let the loudness set the pitch',
        module: 'mod',
        why: 'The loudness now sets the pitch. As the note fades, the voltage from the follower falls, and the pitch falls with it. ENV OUT → FREQ: carries the envelope follower’s voltage to FREQ, which takes envelope 1’s place at the EG1/EXT knob.',
        set: {
          'fmod.eg1': 5.2,
        },
        notes: {
          'fmod.eg1':
            'the depth of the slow-down, or how far the pitch falls between full level and silence. The main control of the effect.',
        },
        cables: [['j.espEnvOut', 'j.freq']],
        listen:
          'hold a note and hear it sag in pitch and dull in tone as it fades, like power being cut to a tape machine. Change DECAY for a faster or slower stop.',
      },
    ],
    context: {
      'fmod.eg1':
        'How far the pitch falls as the note dies. This is the main control of the effect.',
      'eg2.decay':
        'How long the machine takes to stop. Short is a power cut; long is a hand on the platter.',
      'esp.level':
        'How hard the output drives the follower. Too low and the pitch barely moves; too high and it stays up until the note has almost gone.',
      'eg2.hold':
        'A moment at full speed before the slow-down starts, so you hear what is being stopped.',
      'lpf.cutoff':
        'The tone. It does not move with the pitch, which is why the sound also gets duller as it slows.',
    },
    tweaks: [
      {
        id: 'eg2.decay',
        try: 'Raise to 8',
        hear: 'A very slow wind-down, several seconds long.',
      },
      {
        id: 'fmod.eg1',
        try: 'Raise to 8',
        hear: 'The pitch drops more than an octave: less tape machine, more sinking ship.',
      },
      {
        id: 'esp.level',
        try: 'Drop to 3',
        hear: 'The follower barely reacts and the note simply fades at pitch, which shows how much of the effect is the cable.',
      },
      {
        id: 'porta.time',
        try: 'Raise to 3',
        hear: 'New notes slide in as well as out, so the machine never quite settles.',
      },
    ],
  },
  {
    id: 'radio-tuning',
    name: 'Tuning the Radio',
    ref: 'Static with squeals and half-heard stations drifting through it, as a radio dial turns',
    artist: 'Classic technique',
    tags: ['fx', 'ambient', '70s'],
    level: 2,
    blurb: 'Static with squeals and half-heard stations drifting through it.',
    how: 'Two sounds at once: a station, which is the oscillators, and static, which is noise patched in through the side. What sells it is the sample and hold, clocked fast and sent to the high-pass CUTOFF FREQ socket, so the band the noise passes through jumps about several times a second — the chattering, whistling sound of a dial being turned between stations.',
    bpm: 50,
    riff: [
      [0, 57, 3.8],
      [4, 62, 3.8],
    ],
    steps: [
      {
        title: 'A weak station',
        module: 'osc',
        why: 'The station: kept quiet and slightly out of tune with itself, so it sounds received rather than played.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 6,
          'vco1.scale': '8',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0.3,
          'mix.vco1': 4,
          'mix.vco2': 3,
        },
        notes: {
          'vco1.pw':
            'VCO means voltage-controlled oscillator. PW (pulse width) at 6 leans slightly towards thin and nasal.',
          'vco2.wave': 'a buzzy saw at the same octave.',
          'vco2.pitch': 'Oscillator 2 over half a semitone sharp, so the two clash slightly.',
          'mix.vco2':
            'low. They set how strong the station is against the static; turn them up and the radio comes into tune.',
        },
        listen: 'a quiet, sour, buzzing tone.',
      },
      {
        title: 'Static through the side door',
        module: 'util',
        why: 'White noise comes in through the side as static. It joins the oscillators at the filter chain, so both are shaped by the same two filters, which buries the station in the static rather than sitting it on top. WHITE → EXT SIGNAL IN: carries white noise, every frequency at once, into the filters with the oscillators.',
        cables: [['j.noiseWhite', 'j.extIn']],
        listen: 'loud hiss over the quiet station.',
      },
      {
        title: 'A narrow, whistling band',
        module: 'filter',
        why: 'Resonance on both filters leaves a narrow band with a whistle at each edge. A radio between stations is mostly band-limited noise with a carrier whistle in it.',
        set: {
          'hpf.cutoff': 5,
          'hpf.peak': 7.4,
          'lpf.cutoff': 7.2,
          'lpf.peak': 6.4,
          'lpf.type': '2',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter sets the lower edge; PEAK is Korg’s word for resonance. This whistle is the carrier tone you hear as a radio passes a station.',
          'lpf.peak':
            'the low-pass filter sets the upper edge. Lower it for an old valve set, raise it for a cheap transistor radio.',
          'lpf.type': 'the more aggressive circuit, harder at high resonance.',
        },
        listen: 'the hiss narrowing into a thin, whistling band.',
      },
      {
        title: 'Jump the band about',
        module: 'mod',
        why: 'The sample and hold (S&H), clocked fast, now throws the lower edge of the band around. That is the sound of a dial being swept between stations. MG OUT (pulse) → CLOCK: MG, the modulation generator, is Korg’s name for the LFO (low-frequency oscillator). Its pulse tells the S&H when to take a new reading; with nothing at its input it reads noise. S&H OUT → CUTOFF FREQ (high-pass): the random steps go to the high-pass cutoff socket, taking envelope 2’s place at that section’s EG2/EXT knob. EG2/EXT 4.6 (high-pass).',
        set: {
          'mg.freq': 8.6,
          'mg.wave': 5,
          'hpmod.eg2': 4.6,
        },
        notes: {
          'mg.wave':
            'ten jumps a second. Slow it right down and you hear each position as a separate squeal.',
          'hpmod.eg2': 'how wildly the dial swings.',
        },
        cables: [
          ['j.mgPulse', 'j.shClock'],
          ['j.shOut', 'j.cutoffHp'],
        ],
        listen: 'the whistle chattering to a new pitch ten times a second.',
      },
      {
        title: 'Hold it',
        module: 'amp',
        why: 'Envelope 2 holds the radio on while a key is down, so the chattering does the work.',
        set: {
          'eg2.attack': 1.5,
          'eg2.decay': 6,
          'eg2.sustain': 10,
          'eg2.release': 3,
          'out.volume': 8.5,
        },
        notes: {
          'eg2.attack':
            'envelope 2 (EG2, envelope generator) opens the VCA, the voltage-controlled amplifier, with a very short fade in.',
          'eg2.decay': 'full sustain, so the level never drops while you hold.',
          'eg2.release': 'a short fade when you let go.',
          'out.volume': 'overall output level.',
        },
        listen:
          'a steady wash of chattering static. Raise VCO1 LEVEL while holding and the station comes up through it.',
      },
    ],
    context: {
      'hpmod.eg2':
        'How wildly the dial swings, now that the sample and hold is arriving at this knob.',
      'mg.freq':
        'How fast the dial is being turned. Slow it right down and you hear each position as a separate squeal.',
      'hpf.peak': 'The whistle. This is the carrier tone you hear as a radio passes a station.',
      'mix.vco1':
        'How strong the station is against the static. Turn it up and the radio comes into tune.',
      'lpf.cutoff':
        'The top of the band. Lower it for an old valve set, raise it for a cheap transistor radio.',
    },
    tweaks: [
      {
        id: 'mg.freq',
        try: 'Slow to 4',
        hear: 'The dial turns slowly and each position holds long enough to sound like a station.',
      },
      {
        id: 'mix.vco1',
        try: 'Raise to 8',
        hear: 'The station comes through clearly and the static becomes background — tuned in at last.',
      },
      {
        id: 'hpmod.eg2',
        try: 'Drop to 1.5',
        hear: 'The band barely moves: interference on one station rather than a sweep across the dial.',
      },
      {
        id: 'hpf.peak',
        try: 'Drop to 3',
        hear: 'The whistles go and it becomes plain static.',
      },
    ],
  },
  {
    id: 'short-pop-pluck',
    name: 'Short Pop Pluck',
    ref: 'A short, woody pluck that stops dead, for early-1980s synth-pop lines that stay out of the way',
    artist: 'Early synth-pop',
    tags: ['pluck', 'pop', '80s'],
    level: 1,
    blurb: 'A short, woody pluck that stops dead, for lines that need to stay out of the way.',
    how: 'Everything here is in the envelope. Envelope 2 opens the amplifier and the low-pass together, with no sustain and a decay of about a tenth of a second, so the note is over before you have let the key go. The high-pass takes the body out so the pluck reads as wood rather than as a bass note, and FILTER 1 keeps it rounded. A touch of PEAK gives each pluck a pitch of its own on the front.',
    bpm: 116,
    riff: [
      [0, 64, 0.25],
      [0.5, 71, 0.25],
      [1, 69, 0.25],
      [1.5, 64, 0.25],
      [2, 67, 0.25],
      [2.5, 72, 0.25],
      [3, 71, 0.25],
      [3.5, 67, 0.25],
    ],
    steps: [
      {
        title: 'A saw and a square an octave up',
        module: 'osc',
        why: 'A sawtooth with a square an octave above. The saw gives the filter something to work on, and the square puts the click in the top, which the ear hears as the pluck.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'sq',
          'vco2.scale': '4',
          'vco2.pitch': 0.05,
          'mix.vco1': 7,
          'mix.vco2': 5,
        },
        notes: {
          'vco1.wave':
            'VCO means voltage-controlled oscillator. Bright and buzzy, with every harmonic.',
          'vco2.scale':
            'SCALE is the octave switch in organ-pipe feet. Oscillator 2’s range sits an octave above Oscillator 1’s, so 4′ is one octave up.',
          'vco2.pitch': 'a hair sharp, just enough to stop the two locking.',
          'mix.vco2': 'the octave sits a little lower.',
        },
        listen: 'a bright, organ-like tone for now. The pluck comes from the envelope.',
      },
      {
        title: 'Take the weight out',
        module: 'filter',
        why: 'The high-pass takes the low end out so the pluck is light. The low-pass sits part way down with some PEAK, which gives the front of each note a short ringing edge.',
        set: {
          'hpf.cutoff': 3,
          'hpf.peak': 2.5,
          'lpf.cutoff': 4.6,
          'lpf.peak': 4.8,
          'lpf.type': '1',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter removes the lows below about 95 Hz. At 0 the sound gains a body and turns into a bass. PEAK is Korg’s word for resonance.',
          'lpf.peak':
            'the low-pass filter cuts the highs, leaving a woody, muted tone. The resonance is the short ring on the front; too much and every pluck becomes a blip.',
          'lpf.type': 'the smoother circuit, which keeps it rounded.',
        },
        listen: 'the tone going dark and hollow.',
      },
      {
        title: 'Open and shut',
        module: 'env',
        why: 'Envelope 2 now sweeps the low-pass open and shut on each note, arriving and going in about a tenth of a second. That fast shut is the whole sound. EG2/EXT 4.6 (low-pass).',
        set: {
          'lpmod.eg2': 4.6,
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4,
          'eg2.sustain': 0,
        },
        notes: {
          'lpmod.eg2':
            'how far envelope 2 (EG2, the main envelope generator) lifts the cutoff. It sets how bright the front of each pluck is.',
          'eg2.hold': 'the envelope reaches full at once, so the brightness lands on the beat.',
          'eg2.sustain':
            'the length of the pluck, and the most important control here. Past about 5 it becomes a short note. Envelope 2 also runs the VCA (voltage-controlled amplifier), so the note dies on its own.',
        },
        listen: 'a woody “tok” on each key. Sweep DECAY from 3 to 6 to hear pluck turn into note.',
      },
      {
        title: 'Stop it dead',
        module: 'amp',
        why: 'No sustain means the note ends on its own decay however long the key is held. A very short release stops one pluck running into the next, and glide stays off.',
        set: {
          'eg2.release': 1.4,
          'porta.time': 0,
          'out.volume': 8.5,
        },
        notes: {
          'eg2.release': 'if you let go before the decay finishes, the note stops almost at once.',
          'porta.time': 'portamento off, so each pluck starts on its own pitch.',
          'out.volume': 'overall output level.',
        },
        listen: 'play a quick line and hear each note sit apart, leaving space around it.',
      },
    ],
    context: {
      'eg2.decay':
        'The length of the pluck, and the single most important control here. Past about 5 it stops being a pluck and becomes a short note.',
      'eg2.sustain':
        'At 0 the note dies whatever the key does. Raise it and the pluck grows a tail.',
      'lpmod.eg2': 'How bright the front of each pluck is. This is the attack you hear.',
      'hpf.cutoff': 'How light the pluck is. At 0 it gains a body and turns into a bass.',
      'lpf.peak':
        'The short ring on the front of each note. Too much and every pluck becomes a blip.',
    },
    tweaks: [
      {
        id: 'eg2.decay',
        try: 'Raise to 5.5',
        hear: 'The plucks lengthen and start to overlap into a line.',
      },
      {
        id: 'eg2.sustain',
        try: 'Raise to 5',
        hear: 'Each note holds on after the pluck — the same attack on a sustained sound.',
      },
      {
        id: 'lpf.peak',
        try: 'Push to 8',
        hear: 'A hard blip on the front of every note, closer to a marimba.',
      },
      {
        id: 'vco2.scale',
        try: 'Set to 2',
        hear: 'The click moves an octave higher: a brighter, more brittle pluck.',
      },
    ],
  },
  {
    id: 'bowed-string-line',
    name: 'Bowed String Line',
    ref: 'A single string line where the bow arrives before the tone, a 1970s synth’s solo violin',
    artist: 'Classic technique',
    tags: ['strings', 'orchestral', '70s'],
    level: 2,
    blurb: 'A single bowed string line, with the bow arriving before the tone does.',
    how: 'A string player does two things a synth has to be told to do: the note arrives gradually as the bow takes hold, and it is never quite steady. The first is envelope 2 with a slow attack on both the amplifier and the low-pass, so the note gets louder and brighter together. The second is a small amount of modulation on the pitch, slow enough to read as a player rather than as an effect. Two sawtooths a hair apart give the body.',
    bpm: 68,
    riff: [
      [0, 60, 1.4],
      [1.5, 62, 0.9],
      [2.5, 64, 1.9],
      [4.5, 67, 0.9],
      [5.5, 65, 2.4],
    ],
    steps: [
      {
        title: 'Two sawtooths, barely apart',
        module: 'osc',
        why: 'Two sawtooths, barely apart. Sawtooths hold every harmonic, as a bowed string does, and a small offset gives a slow beat that fills the tone out without sounding like two instruments. WAVE FORM reverse saw on both VCOs.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0.1,
          'mix.vco1': 7,
          'mix.vco2': 6.5,
        },
        notes: {
          'vco2.wave':
            'VCO means voltage-controlled oscillator. Bright and buzzy, like a bow on a string.',
          'vco2.scale': 'the same octave on this synth.',
          'vco2.pitch':
            'Oscillator 2 a fraction of a semitone sharp. A quarter of a semitone is plenty.',
          'mix.vco2': 'nearly equal.',
        },
        listen: 'a buzzy tone with a slow swirl in it.',
      },
      {
        title: 'Thin it from below',
        module: 'filter',
        why: 'A little high-pass takes out weight a solo string does not have, and the low-pass with some PEAK leaves a resonant peak in the middle, where a string body would put one.',
        set: {
          'hpf.cutoff': 2.4,
          'hpf.peak': 3.4,
          'lpf.cutoff': 5.4,
          'lpf.peak': 4.4,
          'lpf.type': '1',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter removes the lows below about 63 Hz. PEAK is Korg’s word for resonance, a boost at the cutoff.',
          'lpf.peak':
            'the low-pass filter cuts the highs, and the resonance puts a peak near 800 Hz for a woody, nasal body.',
          'lpf.type': 'the smoother circuit.',
        },
        listen: 'the buzz softening into a reedy, woody tone.',
      },
      {
        title: 'The bow takes hold',
        module: 'env',
        why: 'The bow takes hold: the note arrives and brightens together over about a third of a second, rather than switching on. EG2/EXT 3.2 (low-pass).',
        set: {
          'lpmod.eg2': 3.2,
          'eg2.attack': 5.5,
          'eg2.hold': 0,
          'eg2.decay': 6,
          'eg2.sustain': 8,
          'eg2.release': 4.6,
        },
        notes: {
          'eg2.attack':
            'envelope 2 (EG2, envelope generator) opens the VCA, the voltage-controlled amplifier. This is the bow, and what separates a string from an organ; at 0 the patch loses the whole idea.',
          'lpmod.eg2':
            'the same envelope opens the low-pass, so the tone brightens as the note arrives. Keep it in step with the attack.',
          'eg2.sustain': 'a slight settle after the peak, then a steady level while bowing.',
          'eg2.release': 'the note dies away over about two thirds of a second after you let go.',
        },
        listen: 'each note swelling in and getting brighter as it arrives.',
      },
      {
        title: 'Never quite steady',
        module: 'mod',
        why: 'A slow triangle on the pitch, kept small, so the note is never quite steady, as with a real player. MG/T.EXT 1.2 (pitch).',
        set: {
          'mg.wave': 5,
          'mg.freq': 5.2,
          'fmod.mg': 1.2,
        },
        notes: {
          'mg.wave':
            'MG, the modulation generator, is Korg’s name for the LFO (low-frequency oscillator). At 1.65 Hz this is slower than a player’s vibrato, which is around 5 to 6 Hz; turn FREQUENCY up to about 7.4 for that.',
          'fmod.mg':
            'the depth, which decides whether it sounds human or seasick. Under about 2 it sounds played; over it, mechanical.',
        },
        listen: 'a gentle waver in pitch on long notes.',
      },
      {
        title: 'Join the notes up',
        module: 'glide',
        why: 'A short portamento is the finger sliding along the string between notes.',
        set: {
          'porta.time': 1.8,
          'out.volume': 8.5,
        },
        notes: {
          'porta.time':
            'the glide time. Small amounts only: too much and it stops being a string and becomes a theremin.',
          'out.volume': 'overall output level.',
        },
        listen: 'play a slow melody and hear each note slur into the next.',
      },
    ],
    context: {
      'eg2.attack':
        'The bow. This is what separates a string from an organ; at 0 the patch loses the whole idea.',
      'lpmod.eg2':
        'How much the tone brightens as the note arrives. Keep it in step with the attack.',
      'fmod.mg': 'Vibrato depth. Under about 2 it sounds played; over it, mechanical.',
      'mg.freq': 'The vibrato rate. 5 to 6 Hz is what a player does.',
      'vco2.pitch':
        'The slow beat that gives the tone its body. A quarter of a semitone is plenty.',
      'porta.time': 'The slide between notes. Small amounts only.',
    },
    tweaks: [
      {
        id: 'eg2.attack',
        try: 'Raise to 7.5',
        hear: 'A much slower bow — the line turns into a section swelling rather than one player.',
      },
      {
        id: 'fmod.mg',
        try: 'Raise to 2.5',
        hear: 'A wide, operatic vibrato.',
      },
      {
        id: 'hpf.cutoff',
        try: 'Drop to 0',
        hear: 'The body comes back and it moves from violin towards cello.',
      },
      {
        id: 'lpf.peak',
        try: 'Raise to 7',
        hear: 'A stronger resonance in the middle: more nasal, closer to a viola.',
      },
    ],
  },
  {
    id: 'boc-drifting-pad',
    name: 'Dark Pad that Drifts Sharp',
    ref: 'A dull, warm pad with a rush of noise that creeps sharp as it holds, like Boards of Canada’s "Olson"',
    artist: 'Boards of Canada',
    tags: ['pad', 'ambient', 'gentle', 'soft', '90s'],
    level: 2,
    blurb:
      'A dull, warm pad with a soft rush of noise behind it, whose pitch creeps very slightly sharp while a note is held.',
    how: 'A triangle and a quiet sawtooth go through a low-pass filter with almost no PEAK, which keeps the tone round. The drift is envelope 1 on the pitch of both oscillators, through the EG1/EXT knob. DELAY TIME makes it wait about a second, the attack then takes several seconds, and the depth is about a sixth of a semitone, so a held note ends up a touch sharp of where it started, like a tape machine that does not quite hold its speed. A cable from the PINK noise socket into EXT SIGNAL IN adds the noise, and because it joins before the filters it is darkened along with the note.',
    bpm: 56,
    riff: [
      [0, 57, 3.8],
      [4, 60, 3.8],
      [8, 55, 3.8],
      [12, 52, 3.8],
    ],
    steps: [
      {
        title: 'A triangle with a quiet sawtooth beside it',
        module: 'osc',
        why: 'The triangle is the softest wave on the panel and carries the note. A little sawtooth at the same octave adds grain, and a tiny PITCH offset makes the pair beat about once a second.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '8',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0.03,
          'mix.vco1': 9,
          'mix.vco2': 3.5,
        },
        notes: {
          'vco1.wave': 'VCO means voltage-controlled oscillator. Soft and round, nearly pure.',
          'vco2.wave': 'the saw adds buzz. 8′ on both is the same octave on this synth.',
          'vco2.pitch': 'a few cents sharp. More and it starts to sound out of tune.',
          'mix.vco2': 'mostly triangle; VCO2 LEVEL sets how much sawtooth grain sits on top.',
        },
        listen: 'a soft tone with a slow pulse in it.',
      },
      {
        title: 'Keep the filter low and flat',
        module: 'filter',
        why: 'The low-pass sits at about 800 Hz with PEAK nearly off, so nothing rings and the sawtooth loses its buzz. A touch of high-pass takes out the lowest rumble and nothing else.',
        set: {
          'lpf.cutoff': 5.4,
          'lpf.peak': 1,
          'lpf.type': '1',
          'hpf.cutoff': 1.5,
          'hpf.peak': 0,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass filter cuts the highs. It sets how dark the pad is, and later how loud the noise is, since the noise goes through the same filter.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance. Nearly off, so the tone stays round and flat.',
          'lpf.type': 'the smoother circuit.',
          'hpf.peak': 'the high-pass filter clears only the sub-bass.',
        },
        listen: 'a dull, warm tone with no edge.',
      },
      {
        title: 'Fade in, fade out',
        module: 'env',
        why: 'An attack of about a second and a release of about four turn it into a pad. A small amount of envelope 2 on the low-pass makes each note brighten slightly as it arrives. EG2/EXT 2 (low-pass).',
        set: {
          'eg2.attack': 7,
          'eg2.hold': 0,
          'eg2.decay': 7,
          'eg2.sustain': 8,
          'eg2.release': 7.5,
          'lpmod.eg2': 2,
          'out.volume': 7,
        },
        notes: {
          'eg2.attack':
            'envelope 2 (EG2, envelope generator) opens the VCA, the voltage-controlled amplifier. About a second to fade in.',
          'eg2.sustain': 'a slow settle to a steady level.',
          'eg2.release':
            'the fade after you let go, long enough for one note to overlap the start of the next.',
          'lpmod.eg2': 'a little brightness that rises with the fade in.',
          'out.volume': 'overall output level.',
        },
        listen: 'notes that swell in and hang on long after you let go.',
      },
      {
        title: 'Set envelope 1 to arrive late and slowly',
        module: 'env',
        why: 'Envelope 1 is set to arrive late and slowly. Nothing changes yet, because its depth knob is still at 0.',
        set: {
          'eg1.delay': 7.4,
          'eg1.attack': 8.5,
          'eg1.release': 7,
        },
        notes: {
          'eg1.delay':
            'envelope 1 (EG1, the simpler envelope generator) stays at zero for about a second after the key goes down. Notes shorter than this will not drift at all.',
          'eg1.attack':
            'the rise then takes over four seconds. The slower it is, the harder it is to notice as a movement.',
          'eg1.release': 'how slowly it falls back after you let go.',
        },
        listen: 'nothing new. EG1/EXT is still at 0.',
      },
      {
        title: 'A very small amount of it on the pitch',
        module: 'mod',
        why: 'EG1/EXT under the VCO mixer sends envelope 1 to the pitch of both oscillators, so a held note creeps slightly sharp, like a tape machine that does not quite hold its speed.',
        set: {
          'fmod.eg1': 0.8,
        },
        notes: {
          'fmod.eg1':
            'the whole rise is about a sixth of a semitone: too small to hear as a slide, but enough that a long note does not sit dead still. Past about 2 it becomes an obvious upward slide.',
        },
        listen:
          'the drift is meant to be hard to hear. Turn EG1/EXT up to 3, hold a note for six seconds and hear it rise, then set it back to 0.8.',
      },
      {
        title: 'Noise, through the filters',
        module: 'util',
        why: 'PINK is the duller of the two noise sockets. Into EXT SIGNAL IN it joins the oscillators before the high-pass filter, so both filters and the amplifier treat it as part of the note. PINK → EXT SIGNAL IN: carries pink noise into the filter chain. The low-pass darkens it, and it fades in and out with everything else.',
        cables: [['j.noisePink', 'j.extIn']],
        listen:
          'a soft rush behind each note, like tape hiss. Lower the low-pass CUTOFF and the noise gets quieter along with the tone.',
      },
    ],
    context: {
      'fmod.eg1':
        'The size of the drift. At 0.8 a held note ends about a sixth of a semitone sharp. Past about 2 it becomes an obvious upward slide.',
      'eg1.delay':
        'How long a note stays at its true pitch before the drift begins. Notes shorter than this do not drift at all.',
      'eg1.attack':
        'How long the drift takes once it starts. The slower it is, the harder it is to notice as a movement.',
      'lpf.cutoff':
        'How dark the pad is, and how loud the noise is, since the noise goes through the same filter.',
      'vco2.pitch':
        'The slow beat between the two oscillators. A few cents is enough; more and it starts to sound out of tune.',
      'mix.vco2': 'How much sawtooth grain there is on top of the triangle.',
      'eg2.release':
        'The fade after you let go. It is long enough for one note to overlap the start of the next.',
    },
    tweaks: [
      {
        id: 'fmod.eg1',
        try: 'Turn to 0, hold a note, then set it back to 0.8',
        hear: 'At 0 a long note sits completely still. At 0.8 it leans sharp after a second or two.',
      },
      {
        id: 'lpf.cutoff',
        try: 'Raise to 6.4',
        hear: 'The pad brightens and the noise comes forward as a hiss, because both go through the same filter.',
      },
      {
        id: 'eg1.delay',
        try: 'Drop to 0',
        hear: 'The drift starts with the note, so even short notes move.',
      },
      {
        id: 'mix.vco2',
        try: 'Turn to 0',
        hear: 'Only the triangle is left: a plainer, flute-like pad.',
      },
    ],
  },
  {
    id: 'biosphere-filter-tones',
    name: 'Two Filter Tones',
    ref: 'Two soft, nearly pure filter tones a fifth apart, one wavering, close to Biosphere’s "Poa Alpina"',
    artist: 'Biosphere',
    tags: ['drone', 'ambient', 'calm', 'soft', '90s'],
    level: 3,
    blurb:
      'Two soft, nearly pure tones a fifth apart with no oscillator behind them: a wavering low one that stays put and a steady upper one that follows the keys.',
    how: 'Both filters are used as sound sources. The low-pass has PEAK high enough to whistle on its own, which gives a steady, sine-like tone at its cutoff. The high-pass has PEAK just short of that point, so it only rings when something excites it; a little noise from Oscillator 1’s fourth waveform position keeps it ringing, and because noise is uneven the tone wavers in level. One cable from KBD CV OUT to the low-pass CUTOFF FREQ socket makes the upper tone follow the keys while the lower one holds.',
    bpm: 60,
    riff: [
      [0, 60, 8.2],
      [8, 65, 8.2],
      [16, 62, 8.2],
      [24, 57, 7.6],
    ],
    steps: [
      {
        title: 'Noise instead of an oscillator',
        module: 'osc',
        why: 'Neither tone in this sound comes from an oscillator. Oscillator 1 is turned into a noise source, and noise is what will set the high-pass filter ringing in the next step. WAVE FORM (osc 1) noise.',
        set: {
          'vco1.wave': 'noise',
          'mix.vco1': 4,
          'mix.vco2': 0,
        },
        notes: {
          'vco1.wave':
            'the fourth position is not a wave. It disconnects Oscillator 1 and puts the noise generator in its place, so from now on VCO1 LEVEL is the noise level.',
          'mix.vco2':
            'a modest amount of noise and nothing from Oscillator 2. VCO stands for voltage-controlled oscillator. Kept low, the noise is a trigger for the filter rather than hiss you are meant to hear; more noise would drive the high-pass harder and make the low tone louder and rougher.',
        },
        listen: 'play any key and you get plain hiss. The key makes no difference to it yet.',
      },
      {
        title: 'Ring the high-pass for the low tone',
        module: 'filter',
        why: 'The high-pass filter (HPF: it removes everything below its cutoff) is set so it almost rings by itself. Fed with noise, it picks out one narrow band and you hear that band as a soft, wavering low note.',
        set: {
          'hpf.cutoff': 3.2,
          'hpf.peak': 9.2,
          'lpf.type': '1',
        },
        notes: {
          'hpf.cutoff':
            'this is the pitch of the low tone. Turn it up and the tone rises; it does not follow the keyboard.',
          'hpf.peak':
            'PEAK is Korg’s word for resonance, a boost right at the cutoff. At 9.2 the filter only rings while the noise excites it, which is why the tone swells and fades. Below about 8.5 it sinks back into filtered hiss; above about 9.2 it whistles on its own, louder and harder.',
          'lpf.type': 'the gentler of the two circuits. The switch governs both filters.',
        },
        listen:
          'a hollow, breathy hum around 110 Hz inside the hiss. Nudge PEAK down and hear it dissolve into noise.',
      },
      {
        title: 'Let the low-pass whistle for the upper tone',
        module: 'filter',
        why: 'The low-pass filter (LPF: it removes everything above its cutoff) is pushed past the point where it whistles on its own. That whistle is the upper tone, a nearly pure sine a fifth above the low one.',
        set: {
          'lpf.cutoff': 3.1,
          'lpf.peak': 9.6,
        },
        notes: {
          'lpf.cutoff':
            'the pitch of the upper tone when you play middle C. Tune it against the low tone by ear, going by the readout: the two CUTOFF knobs are not scaled alike, so the numbers round the knobs do not line up.',
          'lpf.peak':
            'has to stay above about 9 or the upper tone stops, because nothing else is producing it. At this height the low-pass also lets very little else through, which is why the hiss disappears.',
        },
        listen:
          'the hiss goes and two clean tones are left. Sweep the low-pass CUTOFF slowly and hear the interval go sour and sweet again as it passes the fifth.',
      },
      {
        title: 'Open slowly and stay open',
        module: 'env',
        why: 'Envelope generator 2 (EG2) opens the amplifier on every note, so its shape decides how the drone comes in and goes away. Here it fades in slowly and hangs on.',
        set: {
          'eg2.attack': 7,
          'eg2.hold': 0,
          'eg2.decay': 7,
          'eg2.sustain': 10,
          'eg2.release': 8.5,
          'out.volume': 9,
        },
        notes: {
          'eg2.attack':
            'nearly a second to reach full, so there is no click or bump at the start. Shorter makes the tones start abruptly.',
          'eg2.sustain':
            'with sustain at full, the decay has nothing to fall to. The level stays at the top for as long as a key is down.',
          'eg2.release': 'a long fade after you let go.',
          'out.volume': 'the tones are quiet by nature, so the output comes up.',
        },
        listen:
          'play the next key before letting go of the last. The envelope does not start again, so the drone carries on unbroken.',
      },
      {
        title: 'Make the upper tone follow the keys',
        module: 'mod',
        why: 'A cable makes the upper tone follow the keyboard, while the low tone stays put. This is what turns two fixed tones into something you can play. Cable KBD CV OUT → CUTOFF FREQ (low-pass): KBD CV is the keyboard’s control voltage, the voltage that tells the synth which note is down. Patched into the low-pass CUTOFF FREQ socket, it takes envelope 2’s place at the low-pass EG2/EXT knob. EG2/EXT (LPF mod) 3.5.',
        set: {
          'lpmod.eg2': 3.54,
          'porta.time': 4,
        },
        notes: {
          'lpmod.eg2':
            'now sets how closely the whistle tracks the keys. About 3.5 gives an octave for an octave; less compresses the intervals, and at 0 it ignores the keyboard.',
          'porta.time':
            'portamento, so the upper tone slides between notes rather than jumping. The low tone is not affected.',
        },
        cables: [['j.kbdCv', 'j.cutoffLp']],
        listen:
          'play a slow line. The upper tone glides over a fixed drone at 110 Hz, like a melody over a pedal note.',
      },
      {
        title: 'A very slow drift on the low tone',
        module: 'lfo',
        why: 'The modulation generator (MG, Korg’s name for the LFO, a low-frequency oscillator used to move other controls) drifts the low tone very slightly, so the two tones do not sit perfectly still against each other. MG/T.EXT (HPF mod) 0.4.',
        set: {
          'mg.wave': 5,
          'mg.freq': 0.6,
          'hpmod.mg': 0.4,
        },
        notes: {
          'mg.wave': 'a smooth, even up-and-down movement with no jumps.',
          'mg.freq':
            'one cycle about every seven seconds. Faster turns the drift into an obvious wobble.',
          'hpmod.mg':
            'moves the high-pass cutoff by roughly a tenth of a semitone either way. Keep it very small; much more and the fifth goes sour.',
        },
        listen:
          'hold a note for ten seconds or so. The low tone goes very slightly in and out of tune with the upper one, giving a slow beating between them.',
      },
    ],
    context: {
      'hpf.peak':
        'At 9.2 the high-pass rings only while the noise excites it, which is what makes the low tone waver. Below about 8.5 the pitch fades into filtered hiss. Above about 9.2 it whistles by itself, much louder and harder, and drowns the upper tone.',
      'hpf.cutoff': 'The pitch of the low tone. It does not follow the keyboard.',
      'lpf.peak':
        'Has to stay above about 9 or the upper tone stops. It is the only thing producing it.',
      'lpf.cutoff':
        'The pitch of the upper tone when you play middle C. Tune it against the low tone by ear.',
      'lpmod.eg2':
        'With the KBD CV cable in place this knob sets how closely the upper tone follows the keys. About 3.5 gives an octave for an octave; at 0 it ignores the keyboard.',
      'mix.vco1':
        'The noise level, which here means how hard the high-pass is driven. More noise gives a louder and rougher low tone.',
      'porta.time': 'How slowly the upper tone slides between notes. The low tone is not affected.',
      'hpmod.mg': 'The slow drift of the low tone. Keep it very small or the fifth goes sour.',
    },
    tweaks: [
      {
        id: 'lpf.cutoff',
        try: 'Hold middle C and raise slowly from 3.1 to about 3.5',
        hear: 'The upper tone climbs from a fifth to an octave above the low one. Most positions in between sound out of tune with it.',
      },
      {
        id: 'hpf.peak',
        try: 'Lower to 8',
        hear: 'The low tone loses its pitch and drops back to a faint band of noise under the upper tone.',
      },
      {
        id: 'mix.vco1',
        try: 'Raise to 6',
        hear: 'The low tone gets louder and less even as the filter is driven harder.',
      },
      {
        id: 'porta.time',
        try: 'Turn to 0',
        hear: 'The upper tone jumps between notes instead of sliding.',
      },
    ],
  },
  {
    id: 'eno-soft-bell-keys',
    name: 'Soft Bell Keys',
    ref: 'Softly struck notes with a faint bell inside, for slow, widely spaced playing in 1970s ambient',
    artist: '1970s ambient',
    tags: ['keys', 'ambient', 'gentle', 'soft', '70s'],
    level: 2,
    blurb:
      'Softly struck notes with a faint bell tone inside them, for slow, widely spaced playing.',
    how: 'The ring modulator is usually the harsh part of this synth. Here it is kept quiet and tuned so that it lands on harmonics. Oscillator 2 sits an octave and a fifth above Oscillator 1, which is three times its frequency, and the sums and differences of the two then fall on whole multiples of the note instead of between them. A triangle carries the note and the ring output adds a small bell tone on top. The low-pass closes as each note dies away, so the bell is heard at the start and the tail is nearly pure.',
    bpm: 60,
    riff: [
      [0, 64, 1.5],
      [2.5, 71, 1.5],
      [5, 69, 2],
      [8.5, 60, 1.5],
      [10.5, 67, 3],
    ],
    steps: [
      {
        title: 'A triangle for the note',
        module: 'osc',
        why: 'A triangle wave carries the note. It is close to a pure tone, soft and round, and it will also be one of the two signals the ring modulator multiplies in the next step. WAVE FORM (osc 1) Triangle. SCALE (osc 1) 8′.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '8',
          'mix.vco1': 6.5,
        },
        notes: {
          'vco1.wave':
            'few harmonics, so it sounds gentle and a little hollow. The reverse sawtooth it replaces is bright and buzzy.',
          'vco1.scale':
            'SCALE is Korg’s octave switch, marked in organ-pipe feet. 8′ is normal pitch; 16′ would be an octave lower.',
          'mix.vco1':
            'how much of Oscillator 1 (VCO, voltage-controlled oscillator) goes into the filters. It has to stay up, because the ring modulator needs Oscillator 1 as an input.',
        },
        listen: 'a soft, flute-like tone with no edge.',
      },
      {
        title: 'Turn Oscillator 2 into the ring modulator, quietly',
        module: 'osc',
        why: 'Oscillator 2 is switched to its RING position, which replaces it with the two oscillators multiplied together. Ring modulation produces the sum and difference of their frequencies, the clangy, metallic part of a bell. WAVE FORM (osc 2) RING.',
        set: {
          'vco2.wave': 'ring',
          'mix.vco2': 6.5,
        },
        notes: {
          'vco2.wave':
            'from now on Oscillator 2’s mixer channel carries the ring output rather than Oscillator 2 itself. Because Oscillator 1 is one input, turning VCO1 LEVEL down changes the ring tone too.',
          'mix.vco2':
            'how much bell is in the note. Even at 6.5 it sits well behind the triangle, because most of what the ring modulator produces is above the low-pass cutoff once the filter is set.',
        },
        listen: 'a clangy, out-of-tune edge on every note. The next step tunes it.',
      },
      {
        title: 'Tune it an octave and a fifth up',
        module: 'osc',
        why: 'Oscillator 2 is tuned an octave and a fifth above Oscillator 1, three times its frequency. At that ratio the ring modulator’s sums and differences land on harmonics of the note, so the bell tone sounds in tune. SCALE (osc 2) 4′.',
        set: {
          'vco2.scale': '4',
          'vco2.pitch': 2.92,
        },
        notes: {
          'vco2.scale':
            'an octave above Oscillator 1. Oscillator 2’s range sits an octave higher than Oscillator 1’s, so 8′ on both would be the same octave.',
          'vco2.pitch':
            'adds the fifth. Small moves either side make the bell tone turn over faster; large moves make it clang. PITCH is never exact, so the bell also turns over slowly.',
        },
        listen:
          'the clang from the last step becomes a clear bell tone. Move PITCH a little off and back to hear it go from in tune to metallic.',
      },
      {
        title: 'A low-pass that closes with the note',
        module: 'filter',
        why: 'The low-pass filter (LPF: it removes everything above its cutoff) closes as each note dies away. The bell tone sits above the resting cutoff, so it is heard at the start and fades before the note does. EG2/EXT (LPF mod) 5.6.',
        set: {
          'lpf.cutoff': 4.6,
          'lpf.peak': 1,
          'lpf.type': '1',
          'lpmod.eg2': 5.6,
          'hpf.cutoff': 1.5,
          'hpf.peak': 0,
        },
        notes: {
          'lpf.cutoff':
            'where the tail of the note ends up. Lower is darker, more like a muffled electric piano.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance. A touch gives the tail some definition without ringing.',
          'lpmod.eg2':
            'envelope 2 (EG2, the main envelope generator) lifts the cutoff by about two and a half octaves at the start of each note. More makes the attack brighter.',
          'hpf.peak': 'the high-pass sits below the note and only clears out sub-bass.',
        },
        listen: 'the bell comes through on the strike, then only the round triangle is left.',
      },
      {
        title: 'Struck softly, left to ring',
        module: 'env',
        why: 'Envelope 2 opens the amplifier on every note. This is the shape of something struck: a soft edge, then a long ring with no held level.',
        set: {
          'eg2.attack': 1.2,
          'eg2.hold': 0,
          'eg2.decay': 8,
          'eg2.sustain': 0,
          'eg2.release': 7,
          'out.volume': 9.5,
        },
        notes: {
          'eg2.attack': 'takes the click off the front. At 0 each note has a harder edge.',
          'eg2.sustain':
            'with no sustain, every note dies away by itself over a few seconds, however long the key is held. DECAY sets how long a held note rings.',
          'eg2.release': 'long enough that letting go early does not cut the note off.',
          'out.volume': 'soft tones need the level up.',
        },
        listen:
          'play slowly, with space between notes. Each one rings out, and the bell tone fades well before the note ends.',
      },
    ],
    context: {
      'vco2.pitch':
        'The interval that decides whether the ring modulator sounds in tune. 2.92 is a fifth. Small moves either side make the bell tone turn over faster; large moves make it clang.',
      'mix.vco2':
        'How much bell there is in the note. With RING selected this knob is the ring modulator’s level.',
      'mix.vco1':
        'The plain triangle. It has to stay up, because the ring modulator needs Oscillator 1 as one of its inputs.',
      'lpmod.eg2':
        'How much brighter the start of a note is than its tail. This is what lets the bell tone fade before the note does.',
      'lpf.cutoff':
        'Where the tail of the note ends up. Lower is darker and more like a muffled electric piano.',
      'eg2.decay': 'How long a held note rings.',
      'eg2.attack': 'Takes the click off the start. At 0 each note has a harder edge.',
    },
    tweaks: [
      {
        id: 'mix.vco2',
        try: 'Turn to 0, then back up to 6.5',
        hear: 'At 0 it is a plain soft triangle. Bringing it up adds the bell tone at the start of each note.',
      },
      {
        id: 'vco2.pitch',
        try: 'Move to 1.7',
        hear: 'The ring modulator’s tones fall between the harmonics and the note turns into a small, out-of-tune bell.',
      },
      {
        id: 'vco2.scale',
        try: 'Switch to 8′',
        hear: 'The bell tone drops an octave and thickens the note instead of sitting above it.',
      },
      {
        id: 'eg2.decay',
        try: 'Lower to 6',
        hear: 'Shorter notes, closer to a music box.',
      },
    ],
  },
  {
    id: 'air-nylon-pluck',
    name: 'Soft Nylon Pluck',
    ref: 'A rounded pluck that starts thin and fills out as it fades, a soft nylon-string sound for downtempo',
    artist: 'Downtempo',
    tags: ['pluck', 'gentle', 'soft', 'acoustic', '00s'],
    level: 2,
    blurb:
      'A rounded pluck with no thump on the front: each note starts thin and fills out as it fades.',
    how: 'Envelope 2 has a depth knob on each filter, and this sound uses both. On the low-pass it does the usual thing: it opens the filter at the start of the note and closes it as the note dies. On the high-pass the same envelope pushes the cutoff up at the start, which takes the low end out of the first moment of the note, and then lets it fall back so the body returns. Each note begins as a narrow band in the middle and ends low and dark.',
    bpm: 72,
    riff: [
      [0, 57, 0.9],
      [1, 64, 0.9],
      [2, 69, 0.9],
      [3, 72, 1.8],
      [5, 71, 0.9],
      [6, 64, 0.9],
      [7, 67, 1.8],
    ],
    steps: [
      {
        title: 'One sawtooth',
        module: 'osc',
        why: 'One sawtooth is the raw material for the pluck. It has the full set of harmonics a plucked string has, which the filters will shape. WAVE FORM (osc 1) Reverse saw. SCALE (osc 1) 8′.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'mix.vco1': 8,
          'mix.vco2': 0,
        },
        notes: {
          'vco1.wave':
            'bright and buzzy, with every harmonic present. It is also the init setting.',
          'vco1.scale': 'normal pitch. SCALE is Korg’s octave switch, marked in organ-pipe feet.',
          'mix.vco2':
            'one VCO (voltage-controlled oscillator) only. Two would beat against each other and blur a short note.',
        },
        listen:
          'a plain, buzzy tone that does not change over time. The next steps give it a shape.',
      },
      {
        title: 'Pluck the low-pass',
        module: 'filter',
        why: 'The low-pass filter (LPF: it removes everything above its cutoff) is closed down and set to open at the start of each note. That quick bright-to-dark movement is what the ear hears as a pluck. EG2/EXT (LPF mod) 4.4.',
        set: {
          'lpf.cutoff': 4.4,
          'lpf.peak': 2,
          'lpf.type': '1',
          'lpmod.eg2': 4.4,
        },
        notes: {
          'lpf.cutoff':
            'how dark the tail is. Higher gives a brighter, harder note; lower a more muffled one.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance. A little gives the pluck definition without making it ring.',
          'lpmod.eg2':
            'envelope 2 (EG2) lifts the cutoff by about an octave and a half at the start of each note. More makes the attack brighter.',
        },
        listen:
          'notes now start brighter than they sustain. The decay is still slow, so the pluck is not sharp yet.',
      },
      {
        title: 'Shape the note',
        module: 'env',
        why: 'Envelope 2 now gets a pluck shape. It drives the amplifier and the low-pass together, so both the level and the brightness fall away.',
        set: {
          'eg2.attack': 0.6,
          'eg2.hold': 0,
          'eg2.decay': 6.6,
          'eg2.sustain': 0,
          'eg2.release': 6,
        },
        notes: {
          'eg2.attack': 'nearly instant, so the note starts on the beat.',
          'eg2.sustain':
            'every note dies away by itself in about a second, however long the key is held. DECAY is the length of the pluck and also how fast the filter closes.',
          'eg2.release': 'a little longer than the decay, so short key presses still ring on.',
        },
        listen:
          'a proper plucked note, bright at the start and darker as it fades. Hold a key and it still dies away.',
      },
      {
        title: 'Lift the high-pass at the start',
        module: 'mod',
        why: 'The high-pass filter (HPF: it removes everything below its cutoff) is pushed up at the start of each note by the same envelope. That takes the thump off the front, so notes start thin and fill out as they fade. EG2/EXT (HPF mod) 7.',
        set: {
          'hpf.cutoff': 2.4,
          'hpf.peak': 1,
          'hpmod.eg2': 7,
        },
        notes: {
          'hpf.cutoff':
            'where it comes to rest once the note has decayed. Keep it low or the tail loses its body too.',
          'hpf.peak': 'barely any resonance, so the rising cutoff does not whistle.',
          'hpmod.eg2':
            'lifts the high-pass by more than three octaves at the start of each note, then lets it fall back. At 0 the pluck has a thump on the front.',
        },
        listen:
          'turn EG2/EXT (HPF) down to 0 and back to 7. The difference is the low thump at the start of the note, gone at 7.',
      },
      {
        title: 'Set the level',
        module: 'out',
        why: 'With the low end held back at the start, each note carries less energy than a plain pluck, so the output comes up to make up the difference.',
        set: {
          'out.volume': 10,
          'porta.time': 0,
        },
        notes: {
          'out.volume': 'full output.',
          'porta.time':
            'portamento off, so each note starts on its own pitch instead of sliding from the last. Right for a plucked string.',
        },
        listen:
          'play a slow, spaced-out figure. Each note should sound rounded, with no thump, and sit at a similar level to the other sounds you use.',
      },
    ],
    context: {
      'hpmod.eg2':
        'How much low end is held back from the start of each note. At 0 the pluck has a thump on the front; at 7 it starts thin and fills out.',
      'hpf.cutoff':
        'Where the high-pass comes to rest once the note has decayed. Keep it low or the tail loses its body as well.',
      'lpmod.eg2': 'How bright the start of the pluck is.',
      'lpf.cutoff':
        'How dark the tail is. This and the low-pass EG2/EXT knob set the whole tone of the pluck.',
      'eg2.decay':
        'The length of the pluck. It also sets how fast both filters move, because the same envelope drives them.',
      'eg2.release': 'How long a note rings after a short key press.',
    },
    tweaks: [
      {
        id: 'hpmod.eg2',
        try: 'Turn to 0, then back to 7',
        hear: 'At 0 every note starts with a low thump. At 7 the thump is gone and the low end arrives a moment later.',
      },
      {
        id: 'lpmod.eg2',
        try: 'Lower to 3',
        hear: 'A duller pluck, closer to a finger on a bass string.',
      },
      {
        id: 'eg2.decay',
        try: 'Lower to 5.4',
        hear: 'A short, dry pluck, more like a muted string.',
      },
      {
        id: 'vco1.wave',
        try: 'Switch to triangle',
        hear: 'Almost no harmonics for the filters to work on: a soft, round blip.',
      },
    ],
  },
  {
    id: 'jarre-shoreline',
    name: 'Waves on a Shore',
    ref: 'One wave per key, building, breaking and drawing back: the synth surf of Jean-Michel Jarre’s "Oxygène, Pt. 6"',
    artist: 'Jean-Michel Jarre',
    tags: ['fx', 'ambient', 'calm', 'nature', '70s'],
    level: 2,
    blurb:
      'Each key press is one wave: a low rush that builds, brightens as it breaks and draws back over several seconds.',
    how: 'Noise through both filters, with envelope 2 doing three jobs at once. It fades the noise in and out at the amplifier. It opens the low-pass, so the hiss gets brighter as the wave builds. And it raises the high-pass, so the low rumble thins out at the top of the wave and comes back as the water draws away. There is no PEAK on either filter, so nothing whistles. A very slow modulation generator moves the low-pass a little, so no two waves come out the same.',
    bpm: 60,
    riff: [
      [0, 60, 2.2],
      [5, 60, 1.6],
      [9, 60, 2.8],
    ],
    steps: [
      {
        title: 'Noise instead of an oscillator',
        module: 'osc',
        why: 'Noise replaces the oscillator. Waves have no pitch, so noise is the right raw material; the filters and envelope will shape it into surf. WAVE FORM (osc 1) noise.',
        set: {
          'vco1.wave': 'noise',
          'mix.vco1': 10,
          'mix.vco2': 0,
        },
        notes: {
          'vco1.wave':
            'the fourth position swaps Oscillator 1 for the noise generator, so VCO1 LEVEL becomes the noise level.',
          'mix.vco2':
            'full noise, nothing from Oscillator 2 (VCO means voltage-controlled oscillator).',
        },
        listen:
          'bright hiss. Which key you press makes no difference, because noise has no pitch and neither filter follows the keyboard.',
      },
      {
        title: 'Start dark, with no PEAK',
        module: 'filter',
        why: 'Both filters are set to leave a low rush with no resonance. The low-pass (LPF) cuts the highs and the high-pass (HPF) cuts the lowest rumble.',
        set: {
          'lpf.cutoff': 4.8,
          'lpf.peak': 0.5,
          'lpf.type': '1',
          'hpf.cutoff': 3,
          'hpf.peak': 0,
        },
        notes: {
          'lpf.cutoff': 'how dark the water is between waves. The envelope will open it from here.',
          'hpf.peak':
            'PEAK is Korg’s word for resonance. Keep both near 0; resonance puts a pitch into the noise and it starts to sound like wind, and water does not whistle.',
          'hpf.cutoff': 'trims the deepest rumble so the rush does not turn to mud.',
          'lpf.type': 'the gentler filter circuit.',
        },
        listen: 'the bright hiss becomes a soft, low rush.',
      },
      {
        title: 'A slow rise and a slower fall',
        module: 'env',
        why: 'Envelope 2 (EG2, the main envelope generator) opens the amplifier, so its shape is the shape of each wave: a slow build, a settle and a long draw-back.',
        set: {
          'eg2.attack': 7.4,
          'eg2.hold': 0,
          'eg2.decay': 7,
          'eg2.sustain': 4,
          'eg2.release': 7.6,
          'out.volume': 10,
        },
        notes: {
          'eg2.attack':
            'how long a wave takes to build. Shorter sounds like a breaker; longer, a slow swell.',
          'eg2.sustain':
            'after the peak the level settles to under half if you keep holding the key.',
          'eg2.release':
            'how long the water draws back after you let go. This is most of what you hear.',
          'out.volume': 'full output.',
        },
        listen:
          'hold a key for a couple of seconds, then let go. The release is the water drawing back.',
      },
      {
        title: 'Brighter as it builds',
        module: 'mod',
        why: 'The low-pass is opened by the envelope, so the wave gets brighter as it builds and duller as it fades, as surf does when it breaks. EG2/EXT (LPF mod) 6.',
        set: {
          'lpmod.eg2': 6,
        },
        notes: {
          'lpmod.eg2':
            'opens the filter by nearly three octaves at the top of the envelope. At 0 the wave only gets louder, not brighter; higher makes the break hiss more.',
        },
        listen:
          'a hiss at the peak of each wave that goes dull again as it fades. Turn the knob to 0 and back to compare.',
      },
      {
        title: 'Thinner at the top',
        module: 'mod',
        why: 'The same envelope raises the high-pass at the same moment. The low rumble drops out at the top of the wave and returns as it falls, which is the heavy-then-light movement of water breaking. EG2/EXT (HPF mod) 5.',
        set: {
          'hpmod.eg2': 5,
        },
        notes: {
          'hpmod.eg2':
            'raises the high-pass by nearly two octaves at the envelope peak. At 0 the wave stays heavy all the way through; more thins the top of the wave further.',
        },
        listen:
          'the low end thins out just as the wave hisses brightest, then comes back underneath as the water draws away.',
      },
      {
        title: 'No two waves the same',
        module: 'lfo',
        why: 'The modulation generator (MG, Korg’s name for the LFO, a low-frequency oscillator that moves other controls) nudges the low-pass very slowly, so each wave catches the filter at a different point. MG/T.EXT (LPF mod) 2.4.',
        set: {
          'mg.wave': 5,
          'mg.freq': 0.6,
          'lpmod.mg': 2.4,
        },
        notes: {
          'mg.wave': 'a smooth, even rise and fall.',
          'mg.freq': 'one cycle about every seven seconds, slower than the waves themselves.',
          'lpmod.mg':
            'moves the low-pass by about a third of an octave either way. More makes the difference between waves obvious.',
        },
        listen:
          'play a wave every few seconds. Some come out brighter than others, so the sea never repeats exactly.',
      },
    ],
    context: {
      'eg2.attack':
        'How long a wave takes to build. Shorter and it sounds like a breaker; longer and it is a slow swell.',
      'eg2.release':
        'How long the water takes to draw back after you let go. This is most of what you hear.',
      'eg2.sustain': 'The level a wave settles to if you keep holding the key.',
      'lpmod.eg2': 'How much the wave brightens at its top.',
      'hpmod.eg2':
        'How much low rumble is removed at the top of the wave. At 0 the wave stays heavy all the way through.',
      'lpf.cutoff': 'How dark the water is between waves.',
      'lpf.peak':
        'Keep it near 0. Resonance puts a pitch into the noise and it starts to sound like wind.',
      'lpmod.mg': 'The difference between one wave and the next.',
    },
    tweaks: [
      {
        id: 'hpmod.eg2',
        try: 'Turn to 0',
        hear: 'The waves keep their low rumble at the top and sound bigger and nearer.',
      },
      {
        id: 'eg2.attack',
        try: 'Lower to 5.5',
        hear: 'Each wave arrives quickly, like a breaker hitting the beach.',
      },
      {
        id: 'lpf.peak',
        try: 'Raise to 6',
        hear: 'A pitch appears in the hiss and the sea turns into wind.',
      },
      {
        id: 'lpf.cutoff',
        try: 'Lower to 3.8',
        hear: 'A heavier, more distant sea.',
      },
    ],
  },
  {
    id: 'burial-rain-bed',
    name: 'Rain on a Window',
    ref: 'A quiet, uneven patter of noise that fades in and out like rain on a window',
    artist: 'Sound effects',
    tags: ['fx', 'ambient', 'gentle', 'nature', '00s'],
    level: 3,
    blurb:
      'A quiet, uneven patter of noise that fades in while you hold a key and fades out when you let go.',
    how: 'Rain is a great many small bursts of noise, none as loud as the last. The sample and hold supplies the unevenness. Clocked about 17 times a second, it takes a new random reading on every tick, and that reading goes to INITIAL GAIN, where it opens the amplifier by a different amount each time. The readings go below zero as often as above it, and a low one shuts the amplifier, so a good share of the ticks are gaps. On the way the readings pass through the patch-panel VCA, with envelope 1 on its CONTROL INPUT, so the patter fades in and out with the key instead of running all the time.',
    bpm: 60,
    riff: [
      [0, 60, 9],
      [11, 60, 4.5],
    ],
    steps: [
      {
        title: 'Noise instead of an oscillator',
        module: 'osc',
        why: 'Noise is the raw material for rain. Oscillator 1 is swapped for the noise generator; the patch panel will later break that noise into uneven bursts. WAVE FORM (osc 1) noise.',
        set: {
          'vco1.wave': 'noise',
          'mix.vco1': 8,
          'mix.vco2': 0,
        },
        notes: {
          'vco1.wave':
            'the fourth position is not a wave. It disconnects Oscillator 1 (a VCO, voltage-controlled oscillator) and puts the noise generator in its place, so VCO1 LEVEL becomes the noise level.',
          'mix.vco2': 'plenty of noise and nothing from Oscillator 2.',
        },
        listen: 'a plain, bright hiss. The key you press makes no difference to it.',
      },
      {
        title: 'Keep only the middle and top',
        module: 'filter',
        why: 'Rain on glass has no low end, so the filters keep only the middle and top of the noise.',
        set: {
          'hpf.cutoff': 5.4,
          'hpf.peak': 3,
          'lpf.cutoff': 7.6,
          'lpf.peak': 1,
          'lpf.type': '1',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter (HPF) removes everything below its cutoff. At 500 Hz the rumble goes; lower it and the rain sounds heavier and nearer.',
          'hpf.peak':
            'PEAK is Korg’s word for resonance. A little puts a slight pitch on each burst, which later reads as the tick of a drop landing.',
          'lpf.peak':
            'the low-pass filter (LPF) removes everything above its cutoff. Here it takes the harshest hiss off the top; higher is brighter rain.',
          'lpf.type': 'the gentler of the two filter circuits.',
        },
        listen: 'the hiss thins out into a lighter, mid-range spray.',
      },
      {
        title: 'A faint hiss to start from',
        module: 'env',
        why: 'Envelope 2 (EG2, the main envelope, which opens the amplifier on every note) is set to fade in slowly to a low level. On its own that is a faint, steady hiss for the random voltage to push around.',
        set: {
          'eg2.attack': 7,
          'eg2.hold': 0,
          'eg2.decay': 5,
          'eg2.sustain': 2,
          'eg2.release': 7,
          'out.volume': 9,
        },
        notes: {
          'eg2.attack': 'about a second to fade in.',
          'eg2.sustain':
            'the level settles low. Once the random voltage arrives in the last step it pushes the amplifier above and below this level, so SUSTAIN ends up deciding how many ticks are silent. Higher gives denser, more even rain; at 0 about half are gaps.',
          'eg2.release': 'a slow fade after you let go.',
          'out.volume': 'output up, as the sound is quiet.',
        },
        listen: 'hold a key and a soft hiss fades in and stays.',
      },
      {
        title: 'Clock the sample and hold quickly',
        module: 'util',
        why: 'The sample and hold (S&H) takes a reading of its input each time it is clocked and holds it until the next one. With nothing in its S&H IN socket it reads noise, so every tick is a new random voltage. Cable MG OUT (pulse) → CLOCK: the modulation generator (MG, Korg’s name for the LFO, a low-frequency oscillator) sends its pulse output to CLOCK, telling the sample and hold when to take a reading.',
        set: {
          'mg.freq': 9.5,
          'mg.wave': 5,
        },
        notes: {
          'mg.freq':
            'about 17 readings a second, which becomes the number of drops a second. Slower and the drops turn into separate, longer bursts.',
          'mg.wave': 'at the middle position the pulse output is a square, an even on-off clock.',
        },
        cables: [['j.mgPulse', 'j.shClock']],
        listen: 'nothing changes yet. The random voltage is not going anywhere audible.',
      },
      {
        title: 'Send the readings through the patch-panel VCA',
        module: 'util',
        why: 'The random readings are routed through the spare VCA on the patch panel. VCA stands for voltage-controlled amplifier: something that sets how much of a signal gets through. Cable S&H OUT → VCA IN: the stepped random voltage goes into the VCA’s input. It is there so that something else, envelope 1 in the next step, can decide how much of it gets out.',
        cables: [['j.shOut', 'j.vcaIn']],
        listen: 'still no change. The VCA’s output is not patched anywhere yet.',
      },
      {
        title: 'Envelope 1 opens the VCA while a key is held',
        module: 'env',
        why: 'Envelope 1 (EG1) opens the patch-panel VCA while a key is held, so the patter fades in and out with the key instead of running all the time. Cable EG 1 OUT → CONTROL INPUT: envelope 1’s voltage sets the VCA’s gain, so the random voltage gets through in proportion.',
        set: {
          'eg1.delay': 0,
          'eg1.attack': 7,
          'eg1.release': 7.5,
        },
        notes: {
          'eg1.delay': 'envelope 1 starts rising the moment a key goes down.',
          'eg1.attack': 'how quickly the patter builds up. Shorter makes the rain start at once.',
          'eg1.release': 'how long the patter takes to die away after you let go.',
        },
        cables: [['j.eg1Out', 'j.vcaCtrl']],
        listen: 'nothing new until the last cable goes in.',
      },
      {
        title: 'Out to INITIAL GAIN',
        module: 'amp',
        why: 'The last cable sends the random voltage to the amplifier, where it chops the hiss into drops. Cable VCA OUT → INITIAL GAIN: INITIAL GAIN adds a voltage to envelope 2 at the main amplifier. Each reading above zero opens it further until the next tick, which is one burst of noise. Each reading below zero takes away from envelope 2, and when the total falls below zero the amplifier shuts, which leaves a gap.',
        cables: [['j.vcaOut', 'j.initialGain']],
        listen:
          'hold a key. An uneven patter builds over about a second and dies away over a few seconds when you let go. Turn FREQUENCY down to hear the drops separate; raise SUSTAIN LEVEL and the gaps fill in.',
      },
    ],
    context: {
      'mg.freq':
        'How many drops a second, because the modulation generator clocks the sample and hold. Slower and the drops become separate, longer bursts.',
      'eg2.sustain':
        'The level the random voltage pushes up and down from. Higher and fewer ticks fall silent, so the rain is denser and more even; at 0 about half of them are gaps.',
      'hpf.cutoff': 'How much low end is removed. Lower it and the rain sounds heavier and nearer.',
      'hpf.peak': 'Puts a slight pitch on each burst, which reads as the tick of a drop landing.',
      'lpf.cutoff': 'How bright the rain is.',
      'eg1.attack': 'How quickly the patter builds up after the key goes down.',
      'eg1.release': 'How long the patter takes to die away after you let go.',
    },
    tweaks: [
      {
        id: 'mg.freq',
        try: 'Slow to 7.5',
        hear: 'Fewer, longer bursts: heavy drops from a gutter rather than fine rain.',
      },
      {
        id: 'eg2.sustain',
        try: 'Raise to 5',
        hear: 'Most of the gaps fill in and the patter becomes a steady, uneven hiss: heavier rain.',
      },
      {
        id: 'hpf.cutoff',
        try: 'Lower to 3.5',
        hear: 'The low end comes back and the rain sounds heavier, as if on a roof.',
      },
      {
        id: 'hpf.peak',
        try: 'Raise to 7',
        hear: 'Each burst takes on a pitch and the rain starts to sound like it is landing in water.',
      },
    ],
  },
  {
    id: 'cluster-overtone-steps',
    name: 'Overtone Steps',
    ref: 'One low note whose overtones climb out in slow, even steps, as on Cluster & Eno’s "Ho Renomo"',
    artist: 'Cluster & Eno',
    tags: ['seq', 'ambient', 'calm', 'soft', '70s'],
    level: 3,
    blurb:
      'One held low note whose overtones are picked out one after another, climbing in slow, even steps.',
    how: 'A sawtooth contains a whole series of overtones above the note you play, and a resonant low-pass brings out whichever one sits at its cutoff. Move the cutoff in steps and you hear those overtones one at a time, as a slow arpeggio. The steps come from the sample and hold reading envelope 1 instead of noise. Envelope 1 rises smoothly over several seconds, the modulation generator’s pulse output tells the sample and hold when to take a reading, and the staircase that results goes to the low-pass CUTOFF FREQ socket.',
    bpm: 60,
    riff: [
      [0, 36, 7.5],
      [10, 43, 5.5],
    ],
    steps: [
      {
        title: 'One low sawtooth',
        module: 'osc',
        why: 'One low sawtooth is the source. A sawtooth contains the whole series of overtones above the note, and the lower the note, the closer together they sit and the more of them the filter can step through. WAVE FORM (osc 1) Reverse saw. SCALE (osc 1) 8′.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'mix.vco1': 6,
          'mix.vco2': 0,
        },
        notes: {
          'vco1.wave':
            'every harmonic present, which is what gives the filter something to pick out.',
          'vco1.scale':
            'SCALE is Korg’s octave switch, marked in organ-pipe feet. Play low on the keyboard for the most steps.',
          'mix.vco2':
            'one VCO (voltage-controlled oscillator) only. A second one would put its own overtones in between and muddy the steps.',
        },
        listen: 'a bright, buzzy low note.',
      },
      {
        title: 'A resonant low-pass, starting low',
        module: 'filter',
        why: 'A resonant low-pass filter (LPF: it removes everything above its cutoff) is set to pick out one overtone at a time.',
        set: {
          'lpf.cutoff': 3,
          'lpf.peak': 7.8,
          'lpf.type': '1',
          'hpf.cutoff': 2.8,
          'hpf.peak': 0,
        },
        notes: {
          'lpf.cutoff': 'where the staircase starts, near the second overtone of a low C.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance. At 7.8 it lifts one overtone clear of the rest without whistling by itself. Below about 5 the steps are only changes in brightness; above about 9 the filter sings its own pitch and stops following the overtones.',
          'lpf.type': 'the smoother of the two circuits at high PEAK.',
          'hpf.peak':
            'the high-pass (HPF) trims the fundamental so the overtones are easier to hear. At 0 the low note is as loud as the overtone.',
        },
        listen: 'a dark note with one ringing, whistly partial.',
      },
      {
        title: 'Hold the note',
        module: 'env',
        why: 'Envelope 2 (EG2, the main envelope that opens the amplifier) holds the note for as long as the filter moves.',
        set: {
          'eg2.attack': 5,
          'eg2.hold': 0,
          'eg2.decay': 6,
          'eg2.sustain': 10,
          'eg2.release': 7.5,
          'out.volume': 7,
        },
        notes: {
          'eg2.attack': 'a short fade in rather than a hard start.',
          'eg2.sustain':
            'full sustain, so the decay has nothing to fall to and the note stays at full level while the key is down.',
          'eg2.release': 'the note keeps sounding as the steps come back down after you let go.',
          'out.volume': 'resonance this high makes the filter loud, so the volume stays moderate.',
        },
        listen: 'a steady, sustained note that fades out slowly on release.',
      },
      {
        title: 'A slow ramp from envelope 1',
        module: 'env',
        why: 'Envelope 1 (EG1) is set up as a slow ramp. It will be sampled into steps, but nothing is listening to it yet.',
        set: {
          'eg1.delay': 0,
          'eg1.attack': 8.8,
          'eg1.release': 8,
          'fmod.eg1': 0,
        },
        notes: {
          'eg1.delay': 'the ramp starts as soon as the key goes down.',
          'eg1.attack':
            'about six seconds to climb. This is how long the staircase takes; with the step speed it sets how many steps there are and how big each one is.',
          'eg1.release': 'about four seconds to come back down after you let go.',
          'fmod.eg1':
            'keeps envelope 1 off the oscillator pitch, so the note itself does not bend.',
        },
        listen: 'no change yet.',
      },
      {
        title: 'Sample the ramp',
        module: 'util',
        why: 'The sample and hold (S&H) reads the ramp at regular ticks and holds each reading, turning a smooth rise into a staircase. Cable EG 1 OUT → S&H IN: replaces the noise the sample and hold normally reads, so the readings climb in order instead of jumping at random. Cable MG OUT (pulse) → CLOCK: the modulation generator (MG, Korg’s name for the LFO, a low-frequency oscillator) tells the sample and hold when to read.',
        set: {
          'mg.freq': 6,
          'mg.wave': 5,
        },
        notes: {
          'mg.freq': 'about two and a half steps a second. Faster gives more, smaller steps.',
          'mg.wave': 'the pulse output is an even square at this position.',
        },
        cables: [
          ['j.eg1Out', 'j.shIn'],
          ['j.mgPulse', 'j.shClock'],
        ],
        listen: 'still no change. The staircase is not patched anywhere yet.',
      },
      {
        title: 'Staircase to the low-pass',
        module: 'mod',
        why: 'The staircase goes to the low-pass cutoff, so the filter climbs through the overtones one at a time, like a slow arpeggio played by one note. Cable S&H OUT → CUTOFF FREQ (low-pass): takes envelope 2’s place at the low-pass EG2/EXT knob. EG2/EXT (LPF mod) 6.',
        set: {
          'lpmod.eg2': 6,
        },
        notes: {
          'lpmod.eg2':
            'now sets how high the staircase reaches, about three octaves at 6. Less keeps the climb in the lower overtones.',
        },
        cables: [['j.shOut', 'j.cutoffLp']],
        listen:
          'hold a low note. Distinct overtones ring out in turn, climbing over about six seconds, then step back down after you let go. Change FREQUENCY to hear the steps get shorter or longer.',
      },
    ],
    context: {
      'mg.freq':
        'The speed of the steps, because the modulation generator clocks the sample and hold.',
      'eg1.attack':
        'How long the climb takes. Together with the step speed it decides how many steps there are and how big each one is.',
      'eg1.release': 'How long the steps take to come back down after you let go.',
      'lpmod.eg2':
        'How high the staircase reaches, because the CUTOFF FREQ cable replaced envelope 2 at this knob.',
      'lpf.peak':
        'How clearly each overtone stands out. Below about 5 the steps are only changes in brightness; above about 9 the filter whistles by itself and stops following the overtones.',
      'lpf.cutoff': 'Where the staircase starts.',
      'hpf.cutoff':
        'How much of the fundamental is left under the overtones. Raise it and the low note recedes; at 0 it is as loud as the overtone being picked out.',
      'out.volume':
        'Resonance this high makes the filter loud, so the volume comes down to keep it soft.',
    },
    tweaks: [
      {
        id: 'mg.freq',
        try: 'Slow to 4.5',
        hear: 'About one step a second, each overtone held long enough to hear as a note.',
      },
      {
        id: 'lpf.peak',
        try: 'Lower to 4',
        hear: 'The separate overtones merge into a filter that opens in small jumps.',
      },
      {
        id: 'eg1.attack',
        try: 'Lower to 7',
        hear: 'The climb takes just over a second: a quick run up the overtones and then a held top.',
      },
      {
        id: 'vco1.wave',
        try: 'Switch to pulse and set PW to 0',
        hear: 'A square-ish wave has only every other overtone, so the steps are wider apart and some land on nothing.',
      },
    ],
  },
  {
    id: 'goldfrapp-late-vibrato-cello',
    name: 'Muted Cello with Late Vibrato',
    ref: 'A dark, low string line whose vibrato arrives a second into each long note, like a muted cello',
    artist: 'Orchestral strings',
    tags: ['strings', 'gentle', 'soft', 'orchestral', '00s'],
    level: 3,
    blurb:
      'A dark, low string line where long notes start plain and the vibrato arrives about a second in.',
    how: 'String players rarely start a note with vibrato: they add it once the note has settled. The front panel cannot do that, because the MG/T.EXT knob applies the modulation generator all the time. Three cables fix it. The modulation generator goes through the patch-panel VCA, envelope 1 opens that VCA after its DELAY TIME, and the VCA’s output goes to TOTAL, where it takes the modulation generator’s place at the MG/T.EXT knobs. Short notes get no vibrato at all and long ones have it fade in.',
    bpm: 60,
    riff: [
      [0, 50, 3.4],
      [3.5, 53, 0.9],
      [4.5, 55, 0.9],
      [5.5, 57, 3.9],
      [9.5, 53, 2.4],
    ],
    steps: [
      {
        title: 'Two low sawtooths, barely apart',
        module: 'osc',
        why: 'Two sawtooths in the same low octave, a few cents apart, give the width of a bowed string. The slight detune makes them beat slowly against each other.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '16',
          'vco2.wave': 'rsaw',
          'vco2.scale': '16',
          'vco2.pitch': 0.06,
          'mix.vco1': 7,
          'mix.vco2': 6,
        },
        notes: {
          'vco2.wave':
            'bright and full of harmonics, like a bowed string before the body colours it.',
          'vco2.scale':
            'SCALE is Korg’s octave switch, in organ-pipe feet. Oscillator 2’s range sits an octave higher, so its 16′ is its lowest setting; here both land in the cello register.',
          'vco2.pitch':
            'a few cents sharp on Oscillator 2. Wider turns the slow beat into a fast chorus.',
          'mix.vco2':
            'both oscillators (VCOs, voltage-controlled oscillators) in, the second a little lower.',
        },
        listen: 'a slow, even swirl on a held note.',
      },
      {
        title: 'Dark, as if muted',
        module: 'filter',
        why: 'The filters make the string dark and muted.',
        set: {
          'lpf.cutoff': 4.6,
          'lpf.peak': 3.5,
          'lpf.type': '1',
          'hpf.cutoff': 2,
          'hpf.peak': 2,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass filter (LPF) cuts everything above its cutoff. About 450 Hz is much lower than for an open string. Raise it for a brighter, open cello.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance. A little adds a bump where the body of the instrument would resonate.',
          'lpf.type': 'the gentler filter circuit.',
          'hpf.peak': 'the high-pass filter (HPF) trims the lowest end, so low notes do not boom.',
        },
        listen: 'the buzz goes and a woody, muffled tone is left.',
      },
      {
        title: 'A slow bow',
        module: 'env',
        why: 'Envelope 2 (EG2, the main envelope) opens the amplifier and, through its depth knob, the low-pass too, so each note swells like a bow taking hold of the string. EG2/EXT (LPF mod) 3.',
        set: {
          'eg2.attack': 5.8,
          'eg2.hold': 0,
          'eg2.decay': 6.5,
          'eg2.sustain': 8,
          'eg2.release': 5.5,
          'lpmod.eg2': 3,
          'porta.time': 1.5,
          'out.volume': 8,
        },
        notes: {
          'eg2.attack': 'the bow taking hold. Shorter gives a firmer start.',
          'eg2.sustain': 'a little ease-off after the swell, then a steady held level.',
          'eg2.release': 'notes die away rather than stopping.',
          'lpmod.eg2':
            'the same envelope opens the low-pass a little, so notes get brighter as they get louder.',
          'porta.time': 'a short portamento slide, like a finger shifting position.',
        },
        listen: 'each note grows into its full tone rather than starting at it.',
      },
      {
        title: 'Modulation generator into the patch-panel VCA',
        module: 'util',
        why: 'The modulation generator (MG, Korg’s name for the LFO, a low-frequency oscillator) will make the vibrato. It is sent into the patch-panel VCA rather than straight to pitch, so that something else can decide when it arrives. Cable MG OUT (triangle) → VCA IN: the spare VCA (voltage-controlled amplifier) on the patch panel sets how much of the wobble gets through.',
        set: {
          'mg.wave': 5,
          'mg.freq': 7.4,
        },
        notes: {
          'mg.wave': 'a smooth up-and-down, right for vibrato.',
          'mg.freq': 'vibrato rate. 5 to 6 Hz is what a player does.',
        },
        cables: [['j.mgTri', 'j.vcaIn']],
        listen: 'no change yet. The VCA’s output is not patched anywhere.',
      },
      {
        title: 'Envelope 1 opens the VCA, late',
        module: 'env',
        why: 'Envelope 1 (EG1) opens the VCA late, so the vibrato only gets through once a note has been held. Cable EG 1 OUT → CONTROL INPUT: envelope 1’s voltage sets how far the VCA is open.',
        set: {
          'eg1.delay': 6.6,
          'eg1.attack': 6.6,
          'eg1.release': 3,
        },
        notes: {
          'eg1.delay':
            'how long each note stays plain before the vibrato starts to arrive. Notes shorter than this get none.',
          'eg1.attack':
            'the vibrato then fades up over most of a second. Shorter makes it switch on abruptly.',
          'eg1.release': 'it goes away quickly after you let go.',
        },
        cables: [['j.eg1Out', 'j.vcaCtrl']],
        listen: 'still no change until the last cable.',
      },
      {
        title: 'VCA out to TOTAL',
        module: 'mod',
        why: 'The VCA output goes to TOTAL, and the vibrato now reaches the pitch. Cable VCA OUT → TOTAL: a cable in TOTAL replaces the modulation generator at every MG/T.EXT knob. Only the pitch one is turned up, so the delayed vibrato reaches the oscillators and nothing else. MG/T.EXT (pitch) 1.4.',
        set: {
          'fmod.mg': 1.4,
        },
        notes: {
          'fmod.mg': 'vibrato depth. Under about 2 it sounds played; more becomes a wobble.',
        },
        cables: [['j.vcaOut', 'j.total']],
        listen:
          'play short notes and long ones. Short notes stay plain; on long ones the pitch starts to waver about a second in, as a cellist adds vibrato once the note has settled.',
      },
    ],
    context: {
      'eg1.delay':
        'How long each note stays plain before the vibrato starts to arrive. Notes shorter than this get none.',
      'eg1.attack': 'How gradually the vibrato fades up once the delay is over.',
      'fmod.mg':
        'Vibrato depth, fed from the TOTAL socket rather than straight from the modulation generator. Under about 2 it sounds played.',
      'mg.freq': 'Vibrato rate. 5 to 6 Hz is what a player does.',
      'lpf.cutoff': 'How muted the string is. Raise it for an open, brighter cello.',
      'eg2.attack': 'The bow taking hold. Shorter for a firmer start to each note.',
      'vco2.pitch': 'The slow beat between the two oscillators that gives the tone its width.',
    },
    tweaks: [
      {
        id: 'eg1.delay',
        try: 'Drop to 0',
        hear: 'The vibrato starts with the note. Compare it with the delayed version on the long notes.',
      },
      {
        id: 'fmod.mg',
        try: 'Raise to 2.4',
        hear: 'A wide vibrato, still arriving late.',
      },
      {
        id: 'lpf.cutoff',
        try: 'Raise to 5.6',
        hear: 'The mute comes off and the tone opens up.',
      },
      {
        id: 'hpmod.mg',
        try: 'Raise to 2',
        hear: 'The same delayed wobble now moves the high-pass too, because TOTAL feeds every MG/T.EXT knob.',
      },
    ],
  },
  {
    id: 'sax-solo-line',
    name: 'Saxophone Solo Line',
    ref: 'A reedy, gritty solo voice whose vibrato waits until the note is held, like a tenor saxophone',
    artist: 'Classic technique',
    tags: ['wind', 'lead', 'solo'],
    level: 3,
    blurb:
      'A reedy solo voice with grit in the body, where the vibrato only arrives once a note has been held.',
    how: 'A sawtooth and a narrow pulse a few cents apart give the two-tone rasp of a reed. Both mixer levels are high and FILTER 2 is selected, so the filter input is driven into distortion — that is the grit. The high-pass takes the weight out from below and the low-pass leaves a resonant peak around the middle of the range, which is where a saxophone body resonates. Three cables handle the vibrato: the modulation generator goes through the patch-panel VCA, envelope 1 opens that VCA half a second after each note starts, and the VCA output goes to TOTAL, where it takes the modulation generator’s place at the MG/T.EXT knobs. Short notes stay plain; long ones start to waver.',
    bpm: 92,
    riff: [
      [0, 58, 1.15],
      [1, 61, 0.75],
      [1.6, 63, 1.55],
      [3, 65, 0.95],
      [3.8, 63, 0.75],
      [4.4, 60, 1.9],
      [6.1, 58, 2.3],
    ],
    steps: [
      {
        title: 'Sawtooth against a narrow pulse',
        module: 'osc',
        why: 'A sawtooth and a narrow pulse a few cents apart give the two-tone rasp of a reed. WAVE FORM (osc 1) Reverse saw. WAVE FORM (osc 2) npulse.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'npulse',
          'vco2.scale': '8',
          'vco2.pitch': 0.08,
          'mix.vco1': 7.5,
          'mix.vco2': 5,
        },
        notes: {
          'vco1.wave': 'the full set of harmonics, the body of the tone.',
          'vco2.wave': 'a narrow pulse, thin and reedy, adds the edge on top.',
          'vco2.scale':
            'SCALE is Korg’s octave switch, in organ-pipe feet. Oscillator 2’s range sits an octave higher, but 8′ means the same octave on both.',
          'vco2.pitch':
            'a few cents apart, so they beat slowly and do not sound like one oscillator. Past about 0.3 it turns into two instruments.',
          'mix.vco2':
            'both VCOs (voltage-controlled oscillators) well up, which matters for the grit in the next step.',
        },
        listen: 'a buzzy, slightly nasal tone with a slow shimmer.',
      },
      {
        title: 'Drive the filters and squeeze a band out',
        module: 'filter',
        why: 'The filters squeeze the tone into a band and FILTER 2 roughs it up. EG2/EXT (LPF mod) 1.8.',
        set: {
          'lpf.type': '2',
          'hpf.cutoff': 4.1,
          'hpf.peak': 3,
          'lpf.cutoff': 6.3,
          'lpf.peak': 5,
          'lpmod.eg2': 1.8,
        },
        notes: {
          'lpf.type':
            'the more aggressive circuit, governing both filters. It distorts sooner, and with both mixer levels this high the filter input is driven into grit.',
          'hpf.cutoff':
            'the high-pass filter (HPF) takes the weight out from below, so the line sits like a solo instrument rather than a pad.',
          'lpf.cutoff':
            'the low-pass (LPF) sets the top of the band. Towards 5 gives a soft subtone; past 7 a hard, honking top.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance. Around 5 it gives a reedy band roughly where a sax body resonates; past 7 it whistles.',
          'lpmod.eg2': 'envelope 2 brightens the start of each note a little.',
        },
        listen: 'a honky, gritty mid-range tone.',
      },
      {
        title: 'Let each note speak, then hold',
        module: 'env',
        why: 'Envelope 2 (EG2, the main envelope that opens the amplifier) shapes each note like a breath through a reed.',
        set: {
          'eg2.attack': 2.4,
          'eg2.hold': 0,
          'eg2.decay': 5,
          'eg2.sustain': 9.5,
          'eg2.release': 2.2,
          'porta.time': 1.1,
          'out.volume': 7,
        },
        notes: {
          'eg2.attack':
            'a reed takes about thirty milliseconds to speak. At 0 it starts like a switch.',
          'eg2.sustain': 'near-full sustain keeps the line going while the key is down.',
          'eg2.release':
            'the note stops soon after the key comes up, like a player stopping the breath.',
          'porta.time': 'a short portamento slide, so slurred phrases join up instead of stepping.',
        },
        listen: 'play legato. Notes speak softly at the front and glide into each other.',
      },
      {
        title: 'Modulation generator into the patch-panel VCA',
        module: 'util',
        why: 'The modulation generator (MG, Korg’s name for the LFO, a low-frequency oscillator) will provide vibrato. It goes into the patch-panel VCA first, so that something else can decide how much of it gets through, and when. Cable MG OUT (triangle) → VCA IN: into the spare VCA (voltage-controlled amplifier) on the patch panel, not straight to pitch.',
        set: {
          'mg.wave': 5,
          'mg.freq': 7.3,
        },
        notes: {
          'mg.wave': 'a smooth up-and-down, right for vibrato.',
          'mg.freq': 'about 5 Hz is a player’s vibrato rate.',
        },
        cables: [['j.mgTri', 'j.vcaIn']],
        listen: 'no change yet.',
      },
      {
        title: 'Envelope 1 opens the VCA, late',
        module: 'env',
        why: 'Envelope 1 (EG1) opens the VCA half a second into each note. Cable EG 1 OUT → CONTROL INPUT: envelope 1’s voltage sets how much of the vibrato gets through the VCA.',
        set: {
          'eg1.delay': 6.2,
          'eg1.attack': 6,
          'eg1.release': 3,
        },
        notes: {
          'eg1.delay':
            'how long a note stays plain before the vibrato starts to come in. Notes shorter than this get none.',
          'eg1.attack': 'it then fades up over the next half second.',
          'eg1.release': 'gone quickly once you let go.',
        },
        cables: [['j.eg1Out', 'j.vcaCtrl']],
        listen: 'still nothing until the VCA output is patched.',
      },
      {
        title: 'VCA out to TOTAL',
        module: 'mod',
        why: 'The VCA output goes to TOTAL, and the late vibrato reaches the pitch. Cable VCA OUT → TOTAL: a cable in TOTAL puts the VCA output in the modulation generator’s place at every MG/T.EXT knob. Only the pitch one is up, so nothing else moves. MG/T.EXT (pitch) 1.6.',
        set: {
          'fmod.mg': 1.6,
        },
        notes: {
          'fmod.mg':
            'vibrato depth. Under about 2 sounds played. The mod wheel turns this knob further, so pushing it part-way through a note deepens the vibrato.',
        },
        cables: [['j.vcaOut', 'j.total']],
        listen:
          'short notes stay plain; long ones start to waver after about half a second, the way a player leans into a held note.',
      },
    ],
    context: {
      'lpf.type':
        'FILTER 2 is where the grit comes from: it distorts sooner, and both mixer levels are high enough to make it do so.',
      'lpf.cutoff':
        'The top of the band and the main tone control. Down towards 5 gives a soft, low-register subtone; up past 7 gives a hard, honking top.',
      'lpf.peak':
        'The emphasis that stands in for the body resonance. Around 5 is reedy; past 7 it starts to whistle instead.',
      'hpf.cutoff':
        'Takes the weight out from below so the line sits like a solo instrument rather than a synth pad.',
      'eg2.attack':
        'How long each note takes to speak. Around thirty milliseconds reads as a reed; at 0 it reads as a switch.',
      'vco2.pitch':
        'The beat between the two oscillators. Very small offsets thicken the tone; past about 0.3 it turns into two instruments.',
      'eg1.delay':
        'How long a note stays plain before the vibrato starts to come in. Notes shorter than this get none at all.',
      'fmod.mg':
        'Vibrato depth, fed from TOTAL rather than straight from the modulation generator. Under about 2 it sounds played. The mod wheel turns this knob further, so the vibrato comes in when you push the wheel part-way through a note.',
      'porta.time':
        'A short slide between notes, so a slurred phrase joins up instead of stepping.',
    },
    tweaks: [
      {
        id: 'eg1.delay',
        try: 'Drop to 0',
        hear: 'The vibrato starts with every note, including the short ones. Put it back and compare the long notes.',
      },
      {
        id: 'lpf.cutoff',
        try: 'Move between 5 and 7.5 as the line plays',
        hear: 'From a soft low-register tone to a hard, bright top — this is the knob to ride by hand.',
      },
      {
        id: 'mix.vco2',
        try: 'Drop to 0',
        hear: 'The narrow pulse goes and the reedy edge with it. What is left is an ordinary sawtooth lead.',
      },
      {
        id: 'lpf.type',
        try: 'Switch to FILTER 1',
        hear: 'The grit backs off and the tone turns polite — closer to a soft alto than a driven tenor.',
      },
    ],
  },
  {
    id: 'trumpet-open-line',
    name: 'Open Trumpet Line',
    ref: 'A bright line where each note opens up as the lip takes hold, like an open trumpet',
    artist: 'Classic technique',
    tags: ['wind', 'lead', 'solo'],
    level: 1,
    blurb:
      'A bright sawtooth line where every note opens up over its first fraction of a second, the way a lip takes hold.',
    how: 'A trumpet does not start bright. The lip takes a moment to settle and the tone opens as it does, so the whole patch is one sawtooth with envelope 2 opening the low-pass at the same time as it raises the loudness. The attack is set at about sixty milliseconds, which is long enough to hear the tone bloom rather than snap. The high-pass takes out the low weight a sawtooth has and a trumpet does not. No cables.',
    bpm: 104,
    riff: [
      [0, 67, 0.85],
      [0.75, 72, 1.3],
      [2, 74, 0.85],
      [2.75, 72, 0.75],
      [3.4, 69, 1.1],
      [4.4, 67, 0.85],
      [5.2, 72, 2.4],
    ],
    steps: [
      {
        title: 'One sawtooth, with a second behind it',
        module: 'osc',
        why: 'A sawtooth is the raw material for brass: it has every harmonic, which the filter needs to work with. A second sawtooth a few cents away fills the tone out without changing the note.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0.05,
          'mix.vco1': 8,
          'mix.vco2': 4,
        },
        notes: {
          'vco2.wave': 'bright and buzzy.',
          'vco2.scale':
            'SCALE is Korg’s octave switch, in organ-pipe feet. 8′ is the same octave on both oscillators.',
          'vco2.pitch':
            'Oscillator 2 a few cents sharp, so the two beat slowly and the tone gets thicker.',
          'mix.vco2':
            'the first VCO (voltage-controlled oscillator) leads and the second sits behind it as body. Bring VCO2 up and the detune becomes more obvious.',
        },
        listen: 'a full, slightly moving buzz.',
      },
      {
        title: 'Take the weight out and close the top',
        module: 'filter',
        why: 'The filters take out the weight a sawtooth has and a trumpet has not, and close the top so the note has somewhere to open to.',
        set: {
          'lpf.type': '1',
          'hpf.cutoff': 3.2,
          'hpf.peak': 2,
          'lpf.cutoff': 5.6,
          'lpf.peak': 4.2,
        },
        notes: {
          'lpf.type': 'the gentler of the two circuits; the switch covers both filters.',
          'hpf.cutoff':
            'the high-pass filter (HPF) removes everything below its cutoff. At about 110 Hz it takes out the bottom a brass instrument does not have.',
          'lpf.cutoff':
            'the low-pass filter (LPF) removes everything above. Fairly closed, so the envelope can open it. This is also where the note rests, and the main control of how loud the line reads.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance. A little emphasis gives the note an edge as it opens.',
        },
        listen: 'a darker, leaner tone with less low end.',
      },
      {
        title: 'Bloom it open on every note',
        module: 'env',
        why: 'Envelope 2 (EG2, the main envelope) raises the loudness and the low-pass cutoff together over about sixty milliseconds. That bloom is the whole sound: the note arrives dull and brightens as the lip takes hold. EG2/EXT (LPF mod) 4.2.',
        set: {
          'lpmod.eg2': 4.2,
          'eg2.attack': 3.2,
          'eg2.hold': 0,
          'eg2.decay': 3.2,
          'eg2.sustain': 8.5,
          'eg2.release': 2,
        },
        notes: {
          'lpmod.eg2':
            'the size of the bloom. At 0 every note starts at full brightness and the brass goes; past about 6 it turns into a filter sweep.',
          'eg2.attack':
            'long enough to hear the tone bloom rather than snap. At 0 the note is simply switched on.',
          'eg2.sustain': 'a quick settle to near full, so held notes keep their strength.',
          'eg2.release': 'short, so the line stops when the playing does.',
        },
        listen:
          'each note opens up just after you press the key. Set the EG2/EXT knob to 0 to hear the difference.',
      },
      {
        title: 'Join the notes up',
        module: 'glide',
        why: 'The last touches join the notes and add a little life to the pitch. MG/T.EXT (pitch) 0.9.',
        set: {
          'porta.time': 1,
          'out.volume': 7.5,
          'mg.wave': 5,
          'mg.freq': 7.4,
          'fmod.mg': 0.9,
        },
        notes: {
          'porta.time':
            'portamento, a slide of about fifty milliseconds between notes. Enough to join a slurred phrase without a swoop.',
          'mg.freq':
            'the modulation generator (MG, Korg’s name for the LFO, a low-frequency oscillator) moving smoothly at about five cycles a second, a player’s vibrato rate.',
          'fmod.mg':
            'a small waver on the pitch. Keep it under about 1.5 or it stops sounding like a player. The mod wheel turns this knob further, so you can push vibrato in part-way through a note.',
        },
        listen: 'play a legato phrase; the notes glide briefly and long ones carry a faint waver.',
      },
    ],
    context: {
      'lpmod.eg2':
        'The size of the bloom. At 0 every note starts at full brightness and the brass character goes; past about 6 it turns into a filter sweep instead.',
      'eg2.attack':
        'How long the bloom takes. Sixty milliseconds is a lip taking hold; at 0 the note is simply switched on.',
      'lpf.cutoff':
        'Where the note rests once it has opened. This is the main control of how loud the line reads.',
      'lpf.peak': 'A little emphasis at the top of the bloom gives the note an edge as it opens.',
      'hpf.cutoff': 'Takes out the low end a sawtooth has and a trumpet has not.',
      'eg2.sustain':
        'Near full, so a held note keeps going at strength rather than fading under the player.',
      'fmod.mg':
        'A small waver on the pitch. Keep it under about 1.5 or it stops sounding like a player. The mod wheel turns this knob further, so the vibrato comes in when you push the wheel part-way through a note.',
    },
    tweaks: [
      {
        id: 'lpmod.eg2',
        try: 'Move between 2 and 6 while the line plays',
        hear: 'From a flat, even tone to a strong swell on the front of every note.',
      },
      {
        id: 'eg2.attack',
        try: 'Cut to 0',
        hear: 'The bloom goes and the line sounds switched on rather than played.',
      },
      {
        id: 'lpf.cutoff',
        try: 'Raise to 7',
        hear: 'A harder, more piercing trumpet, closer to a lead line than a solo.',
      },
      {
        id: 'hpf.cutoff',
        try: 'Raise to 5',
        hear: 'The body drains away and what is left is a thin, distant, muted trumpet.',
      },
    ],
  },
  {
    id: 'clarinet-hollow-line',
    name: 'Hollow Clarinet',
    ref: 'One square wave and little else: the dark, woody low register of a clarinet',
    artist: 'Classic technique',
    tags: ['wind', 'lead', 'solo'],
    level: 1,
    blurb: 'A dark, woody solo voice built from one square wave and almost nothing else.',
    how: 'A clarinet is a pipe stopped at one end, so it makes mostly odd harmonics — and that is exactly what a square wave is. One oscillator at close to fifty per cent pulse width, a low-pass sitting at about 840 Hz, and no filter envelope worth speaking of. Almost everything else is switched off. The work is all in leaving things alone: no second oscillator, no resonance to speak of, and a filter that does not move.',
    bpm: 88,
    riff: [
      [0, 62, 1.3],
      [1.2, 65, 0.7],
      [1.8, 67, 1.35],
      [3, 70, 0.85],
      [3.75, 67, 0.75],
      [4.4, 63, 1.2],
      [5.5, 60, 2.2],
    ],
    steps: [
      {
        title: 'One square wave, on its own',
        module: 'osc',
        why: 'A clarinet is a pipe stopped at one end, so it makes mostly odd harmonics, which is exactly what a square wave is. One oscillator does the whole job. WAVE FORM (osc 1) Pulse, PW 0.8. SCALE (osc 1) 8′.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 0.8,
          'vco1.scale': '8',
          'mix.vco1': 8.5,
          'mix.vco2': 0,
          'vco2.wave': 'sq',
        },
        notes: {
          'vco1.pw':
            'PW is pulse width. At 0 the wave is an exact square, the most hollow; nudged to 0.8 it is just off symmetrical, which stops it sounding like a test tone. Past about 3 the even harmonics come in and it turns nasal, more oboe than clarinet.',
          'vco1.scale': 'SCALE is Korg’s octave switch, in organ-pipe feet.',
          'mix.vco2':
            'one VCO (voltage-controlled oscillator) only. Oscillator 2’s wave is set to Square, but its level is at 0 so it is not heard.',
        },
        listen: 'a hollow, woody buzz.',
      },
      {
        title: 'Dark, and barely resonant',
        module: 'filter',
        why: 'The low-pass filter (LPF: it removes everything above its cutoff) keeps the upper odd harmonics down, which is what makes the low register woody rather than buzzy.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 5.5,
          'lpf.peak': 2.2,
          'hpf.cutoff': 2.2,
          'hpf.peak': 0,
        },
        notes: {
          'lpf.type': 'the gentler circuit.',
          'lpf.cutoff':
            'how woody or buzzy. Around 5.5 is the low register; raise it towards 7 for the brighter upper register.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance. Only a trace: a clarinet has no strong resonance to imitate, and more makes it read as a synth straight away.',
          'hpf.peak': 'the high-pass filter (HPF) only clears out sub-bass.',
        },
        listen: 'the buzz rounds off into a dark, reedy tone.',
      },
      {
        title: 'Leave the filter alone',
        module: 'env',
        why: 'Almost every synth patch sweeps the filter on each note; a clarinet does not change colour as it speaks. So envelope 2 (EG2, the main envelope) is used for loudness only. EG2/EXT (LPF mod) 0.6.',
        set: {
          'lpmod.eg2': 0.6,
          'eg2.attack': 2.8,
          'eg2.hold': 0,
          'eg2.decay': 5,
          'eg2.sustain': 9.5,
          'eg2.release': 2,
        },
        notes: {
          'lpmod.eg2':
            'kept almost at 0 on purpose. More and each note brightens as it starts, which no clarinet does.',
          'eg2.attack':
            'about forty milliseconds, how long a reed takes to start. At 0 notes click on.',
          'eg2.sustain': 'near-full sustain, so held notes keep their strength.',
          'eg2.release': 'stops soon after the key comes up, like a breath ending.',
        },
        listen:
          'notes start softly with no change in tone. Turn EG2/EXT up to 5 to hear how synth-like a filter sweep makes it.',
      },
      {
        title: 'Join the notes and steady the pitch',
        module: 'glide',
        why: 'A short slide and a very small waver finish the line. MG/T.EXT (pitch) 0.8.',
        set: {
          'porta.time': 1,
          'mg.wave': 5,
          'mg.freq': 7.2,
          'fmod.mg': 0.8,
          'out.volume': 8,
        },
        notes: {
          'porta.time': 'portamento, so slurred notes join up.',
          'mg.freq':
            'the modulation generator (MG, Korg’s name for the LFO, a low-frequency oscillator) moving smoothly at about five cycles a second.',
          'fmod.mg':
            'vibrato depth, kept very small. Clarinet players use far less vibrato than most wind players; raise it and it starts to sound like a flute. The mod wheel turns this knob further, so you can add vibrato part-way through a note.',
        },
        listen: 'a steady pitch with only a trace of movement on long notes.',
      },
    ],
    context: {
      'vco1.pw':
        'The whole tone lives here. At 0 the wave is an exact square and the sound is at its most hollow; past about 3 the even harmonics come in and it turns nasal, which is an oboe rather than a clarinet.',
      'lpf.cutoff':
        'How woody or how buzzy. Around 5.5 is the low register; raise it towards 7 for the brighter upper one.',
      'lpmod.eg2':
        'Kept almost at 0 on purpose. Any real amount here makes each note change colour as it starts, which no clarinet does.',
      'lpf.peak':
        'A trace only. Wind it up and the pipe turns into a resonant filter, which reads as a synth straight away.',
      'eg2.attack': 'About forty milliseconds, which is how long a reed takes to start.',
      'eg2.sustain': 'Near full, so a held note keeps its strength.',
      'fmod.mg':
        'A small waver. Raise it and the clarinet starts to sound like a flute instead. The mod wheel turns this knob further, so the vibrato comes in when you push the wheel part-way through a note.',
    },
    tweaks: [
      {
        id: 'vco1.pw',
        try: 'Raise slowly to 6',
        hear: 'The hollow, odd-harmonic tone thins out and turns nasal as the even harmonics arrive.',
      },
      {
        id: 'lpf.cutoff',
        try: 'Raise to 7',
        hear: 'The bright upper register of the instrument, about an octave up in character.',
      },
      {
        id: 'lpmod.eg2',
        try: 'Raise to 4',
        hear: 'Each note now opens as it starts. It sounds like a synth again — which is why it is at 0.6.',
      },
      {
        id: 'vco1.scale',
        try: 'Set to 16',
        hear: 'Down an octave into bass clarinet territory, where the hollow tone is at its strongest.',
      },
    ],
  },
  {
    id: 'oboe-nasal-line',
    name: 'Nasal Oboe',
    ref: 'Both filters closed in on a narrow pulse for a thin, nasal double-reed line, like an oboe',
    artist: 'Classic technique',
    tags: ['wind', 'lead', 'solo'],
    level: 2,
    blurb: 'A thin, nasal double-reed line, carved out by closing both filters in on each other.',
    how: 'This is the patch that needs the high-pass and the low-pass together. A narrow pulse gives the raw buzz, then the high-pass at about 500 Hz with PEAK up strips the fundamental away and boosts what is left, while the low-pass closes in from 2.5 kHz. What survives is a narrow, emphasised band with almost no bottom — which is what makes a double reed sound nasal. Two oscillators a few cents apart stand in for the two blades of the reed beating against each other. No cables.',
    bpm: 80,
    riff: [
      [0, 69, 1.2],
      [1.1, 71, 0.7],
      [1.7, 74, 1.4],
      [3, 72, 0.85],
      [3.75, 71, 0.8],
      [4.5, 67, 1.3],
      [5.7, 69, 2.2],
    ],
    steps: [
      {
        title: 'Two narrow pulses, a few cents apart',
        module: 'osc',
        why: 'Two narrow pulses give the thin, buzzy raw material. The second one, just off pitch, stands in for the two blades of a double reed, which never vibrate exactly together. WAVE FORM (osc 1) Pulse, PW 8.6. WAVE FORM (osc 2) npulse.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 8.6,
          'vco1.scale': '8',
          'vco2.wave': 'npulse',
          'vco2.scale': '8',
          'vco2.pitch': 0.05,
          'mix.vco1': 8,
          'mix.vco2': 3.5,
        },
        notes: {
          'vco1.pw':
            'PW is pulse width. Near 10 the pulse is thin and buzzy; wind it back towards 0 and the tone hollows out into a clarinet.',
          'vco2.wave': 'Oscillator 2’s narrow pulse.',
          'vco2.scale':
            'SCALE is Korg’s octave switch, in organ-pipe feet; 8′ is the same octave on both.',
          'vco2.pitch': 'a few cents apart, so the two beat slowly.',
          'mix.vco2': 'the second VCO (voltage-controlled oscillator) sits well behind the first.',
        },
        listen: 'a thin, buzzy tone with a slow shimmer.',
      },
      {
        title: 'Strip the bottom away with PEAK up',
        module: 'filter',
        why: 'The high-pass filter (HPF: it removes everything below its cutoff) is set above the fundamental of most notes, so the note is heard through its harmonics rather than its root. This is the step that makes it nasal.',
        set: {
          'hpf.cutoff': 5.4,
          'hpf.peak': 6.2,
        },
        notes: {
          'hpf.cutoff':
            'the bottom of the band and the main control of how nasal it is. Drop it to 3 and the fundamental comes back: the oboe turns into an ordinary reedy lead.',
          'hpf.peak':
            'PEAK is Korg’s word for resonance, a boost right at the cutoff. Well up, it gives the honk, and it is the knob that separates a double reed from a clarinet.',
        },
        listen: 'the low end disappears and a pinched, honky tone is left.',
      },
      {
        title: 'Close in from above',
        module: 'filter',
        why: 'The low-pass filter (LPF) closes in from above. With both filters used together there is a narrow band left, with an emphasis at each end: a formant peak no single filter can make.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 7.1,
          'lpf.peak': 4.2,
        },
        notes: {
          'lpf.type': 'the gentler circuit; the switch covers both filters.',
          'lpf.cutoff':
            'the top of the band, taking the top off the buzz. Bring it down towards 6 and the two cutoffs squeeze together, thinner still.',
          'lpf.peak': 'a moderate emphasis at the top edge of the band.',
        },
        listen:
          'the fizz on top goes, and the tone sounds nasal rather than buzzy. Sweep the low-pass CUTOFF down slowly to hear the band narrow.',
      },
      {
        title: 'A soft front to each note',
        module: 'env',
        why: 'Envelope 2 (EG2, the main envelope that opens the amplifier) gives each note a soft front. The filter envelope stays small, because the nasal colour should not change as the note speaks. EG2/EXT (LPF mod) 1.4.',
        set: {
          'lpmod.eg2': 1.4,
          'eg2.attack': 2.4,
          'eg2.hold': 0,
          'eg2.decay': 4.5,
          'eg2.sustain': 9.5,
          'eg2.release': 2,
        },
        notes: {
          'lpmod.eg2': 'only a slight brightening at the start.',
          'eg2.attack': 'about thirty milliseconds, how long a double reed takes to speak.',
          'eg2.sustain': 'near-full sustain holds the line at strength.',
          'eg2.release': 'stops soon after the key comes up.',
        },
        listen: 'notes start softly but not slowly, with the tone the same from start to end.',
      },
      {
        title: 'Join the notes and add a small waver',
        module: 'glide',
        why: 'A short slide slurs the phrase, and a quick, shallow vibrato finishes it. MG/T.EXT (pitch) 1.',
        set: {
          'porta.time': 0.9,
          'mg.wave': 5,
          'mg.freq': 7.4,
          'fmod.mg': 1,
          'out.volume': 9,
        },
        notes: {
          'porta.time': 'portamento, so slurred notes join.',
          'mg.freq':
            'the modulation generator (MG, Korg’s name for the LFO, a low-frequency oscillator) at about five cycles a second. Oboe vibrato is quick.',
          'fmod.mg':
            'depth barely off zero. The mod wheel turns this knob further, so you can bring vibrato in part-way through a note.',
          'out.volume':
            'set high because the high-pass has thrown away most of the energy in the sound.',
        },
        listen: 'a small, quick waver on long notes.',
      },
    ],
    context: {
      'hpf.cutoff':
        'The bottom of the band, and the main control of how nasal this is. Drop it to 3 and the fundamental comes back and the oboe turns into an ordinary reedy lead.',
      'hpf.peak':
        'The emphasis that makes the honk. This is the single knob that separates a double reed from a clarinet.',
      'lpf.cutoff':
        'The top of the band. Bring it down towards 6 and the two cutoffs squeeze together, which is thinner still.',
      'vco1.pw':
        'How narrow the pulse is. Near 10 it is thin and buzzy; wind it back towards 0 and the tone hollows out into a clarinet.',
      'vco2.pitch':
        'The slow beat between the two oscillators, standing in for the two blades of the reed.',
      'eg2.attack': 'About thirty milliseconds, which is how long a double reed takes to speak.',
      'fmod.mg':
        'A quick, shallow waver, barely off zero. The mod wheel turns this knob further, so the vibrato comes in when you push the wheel part-way through a note.',
      'out.volume':
        'Set high because the high-pass has thrown away most of the energy in the sound.',
    },
    tweaks: [
      {
        id: 'hpf.cutoff',
        try: 'Sweep between 2 and 6 while a long note rings',
        hear: 'The body drains out and the tone goes from reedy to thin and pinched. This is the whole range between a bassoon and an oboe.',
      },
      {
        id: 'fmod.mg',
        try: 'Leave it where it is and push the mod wheel a quarter of the way up on the long final note',
        hear: 'Vibrato arrives part-way through the note instead of being there from the start.',
      },
      {
        id: 'hpf.peak',
        try: 'Drop to 0',
        hear: 'The honk goes. Without the emphasis it is just a thin sound, not a nasal one.',
      },
      {
        id: 'vco1.scale',
        try: 'Set to 16, with the high-pass down at 3',
        hear: 'A bassoon: the same reed an octave down, dark, with the fundamental left in.',
      },
      {
        id: 'lpf.cutoff',
        try: 'Drop to 6.2',
        hear: 'The two cutoffs close on each other and the band narrows to something almost vocal.',
      },
    ],
  },
  {
    id: 'recorder-chiff-line',
    name: 'Recorder with a Chiff',
    ref: 'A hollow, wooden tone with a puff of air on each note, like a treble recorder',
    artist: 'Classic technique',
    tags: ['wind', 'lead', 'solo'],
    level: 3,
    blurb: 'A hollow wooden line with a short puff of air at the front of every note.',
    how: 'A recorder is nearly a pure tone with a burst of breath as the airstream catches. The triangle covers the tone and a cable from the WHITE noise socket into EXT SIGNAL IN puts air into the filter chain alongside it, where both are shaped together. The burst is the interesting part: envelope 2 is set with almost no sustain and pointed at the high-pass cutoff, so the high-pass jumps up for about forty milliseconds and drops back — thin and airy at the front, hollow and woody after. With envelope 2’s sustain that low it cannot hold the amplifier open, so a second cable takes EG 1 OUT to INITIAL GAIN to do that job instead.',
    bpm: 100,
    riff: [
      [0, 74, 0.8],
      [0.7, 76, 0.6],
      [1.2, 79, 1.1],
      [2.2, 77, 0.65],
      [2.8, 76, 0.7],
      [3.4, 72, 1],
      [4.3, 74, 2.2],
    ],
    steps: [
      {
        title: 'A triangle, high up',
        module: 'osc',
        why: 'A triangle has almost no harmonics, as close as an oscillator gets to the hollow tone of a wooden pipe. WAVE FORM (osc 1) Triangle. SCALE (osc 1) 8′. VCO2 LEVEL 0, WAVE FORM (osc 2) Reverse saw.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '8',
          'mix.vco1': 7,
          'mix.vco2': 0,
          'vco2.wave': 'rsaw',
        },
        notes: {
          'vco1.wave': 'soft and hollow, where the default reverse saw is bright and buzzy.',
          'vco1.scale':
            'SCALE is Korg’s octave switch, in organ-pipe feet. Play high on the keyboard for a treble recorder.',
          'mix.vco1':
            'the balance between tone and air once the noise cable is in; turn it down and the patch becomes mostly breath.',
          'vco2.wave': 'the second VCO (voltage-controlled oscillator) stays out of it.',
        },
        listen: 'a plain, flute-like tone.',
      },
      {
        title: 'Put air into the filter chain',
        module: 'patch',
        why: 'A cable adds air. The noise position on the waveform switch would replace the oscillator; the cable adds noise alongside it instead. Cable WHITE → EXT SIGNAL IN: white noise, every frequency at once, goes into the filter chain at the high-pass input. The air is filtered together with the note rather than sitting on top of it. It comes in at a fixed level, so VCO1 LEVEL is how you balance the two.',
        cables: [['j.noiseWhite', 'j.extIn']],
        listen: 'a loud hiss joins the note. The filters in the next step tame it into breath.',
      },
      {
        title: 'Hollow it out between the two filters',
        module: 'filter',
        why: 'Both filters close in to leave a narrow band, which makes the tone read as a pipe rather than an oscillator. EG2/EXT (LPF mod) 0.8.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 6,
          'lpf.peak': 3.5,
          'hpf.cutoff': 3,
          'hpf.peak': 2.5,
          'lpmod.eg2': 0.8,
        },
        notes: {
          'lpf.type': 'the gentler circuit; the switch covers both filters.',
          'lpf.cutoff':
            'the low-pass filter (LPF) removes everything above its cutoff and keeps the hiss down to a breath. Too high and it is a hiss; too low and the wooden tone goes with it. PEAK is Korg’s word for resonance.',
          'hpf.peak':
            'the high-pass filter (HPF) sets the bottom of the band. This is where it rests between chiffs, which sets how much body the note has.',
          'lpmod.eg2': 'only a trace of filter movement.',
        },
        listen: 'the hiss becomes a soft, breathy layer under a woody tone.',
      },
      {
        title: 'Point envelope 2 at the high-pass instead',
        module: 'env',
        why: 'Envelope 2 (EG2, the main envelope) is turned into a short burst and pointed at the high-pass cutoff. That burst is the chiff, the puff of air as the airstream catches. EG2/EXT (HPF mod) 6.',
        set: {
          'hpmod.eg2': 6,
          'eg2.attack': 2,
          'eg2.hold': 0,
          'eg2.decay': 2.6,
          'eg2.sustain': 1,
          'eg2.release': 1.6,
        },
        notes: {
          'hpmod.eg2':
            'the size of the chiff. The high-pass jumps to about 550 Hz and falls back to about 100 Hz. At 0 the puff of air goes.',
          'eg2.attack': 'a fast rise.',
          'eg2.decay':
            'about forty milliseconds, a tongued note. Past about 4 it turns into a slow filter sweep.',
          'eg2.sustain':
            'almost none, so envelope 2 is a transient and nothing else. It also opens the amplifier, so notes now die almost at once; the next step fixes that.',
        },
        listen: 'a thin, breathy blip on each key.',
      },
      {
        title: 'Hold the amplifier open with envelope 1',
        module: 'amp',
        why: 'With envelope 2 sustaining at 1 the note would die as soon as it started. Envelope 1 (EG1) takes over the job of holding the amplifier open. Cable EG 1 OUT → INITIAL GAIN: INITIAL GAIN adds a voltage to the amplifier on top of envelope 2. Envelope 1 holds at full for as long as a key is down, so envelope 2 is free to be a pure transient.',
        set: {
          'eg1.delay': 0,
          'eg1.attack': 2.2,
          'eg1.release': 2,
          'out.volume': 5.5,
        },
        notes: {
          'eg1.attack': 'the body arrives just behind the chiff. This is now the attack you hear.',
          'eg1.release': 'short, because a recorder stops when the air does.',
          'out.volume': 'low, because both envelopes add to the amplifier at the start of a note.',
        },
        cables: [['j.eg1Out', 'j.initialGain']],
        listen: 'each note starts thin and breathy, then the hollow body comes in and holds.',
      },
      {
        title: 'Join the notes',
        module: 'glide',
        why: 'A short slide and a trace of vibrato finish the line. MG/T.EXT (pitch) 0.9.',
        set: {
          'porta.time': 0.7,
          'mg.wave': 5,
          'mg.freq': 7.5,
          'fmod.mg': 0.9,
        },
        notes: {
          'porta.time': 'portamento, so slurred notes join up.',
          'mg.freq':
            'the modulation generator (MG, Korg’s name for the LFO, a low-frequency oscillator) moving smoothly at about five and a half cycles a second.',
          'fmod.mg':
            'a trace of vibrato, almost nothing on its own. The mod wheel turns this knob further, so you can push it in on long notes.',
        },
        listen:
          'play a phrase with some long notes; the chiff on every note, and a slight waver on the held ones.',
      },
    ],
    context: {
      'hpmod.eg2':
        'The size of the chiff — how far the high-pass jumps at the front of each note. At 0 the breath and the note start together and the puff of air goes.',
      'eg2.decay':
        'How long the chiff lasts. Around forty milliseconds is a tongued note; raise it past 4 and it turns into a slow filter sweep.',
      'eg2.sustain':
        'Kept near 0 so envelope 2 is a transient and nothing else. This is only possible because envelope 1 is holding the amplifier open through INITIAL GAIN.',
      'eg1.attack':
        'How quickly the body of the note arrives behind the chiff. This is now the attack you hear.',
      'eg1.release': 'How the note stops. Short, because a recorder stops when the air does.',
      'mix.vco1':
        'The balance between tone and air, because the noise comes in through a cable at a fixed level. Turn it down and the patch becomes mostly breath.',
      'lpf.cutoff':
        'How much of the air comes through. Too high and it is a hiss; too low and the wooden tone goes with it.',
      'hpf.cutoff':
        'Where the high-pass rests between chiffs, which sets how much body the note has.',
      'out.volume':
        'Set low because envelope 1 and envelope 2 both add to the amplifier at the start of a note.',
      'fmod.mg':
        'A trace of vibrato, almost nothing on its own. The mod wheel turns this knob further, so the vibrato comes in when you push the wheel part-way through a note.',
    },
    tweaks: [
      {
        id: 'hpmod.eg2',
        try: 'Drop to 0, then back to 6',
        hear: 'Without it the notes simply start; with it there is a puff of air on the front of each one.',
      },
      {
        id: 'eg2.decay',
        try: 'Raise to 5',
        hear: 'The chiff stretches into a slow opening sweep and the recorder turns into a synth pad.',
      },
      {
        id: 'mix.vco1',
        try: 'Drop to 4',
        hear: 'The air takes over and the line turns into wind across the top of a bottle.',
      },
      {
        id: 'vco1.scale',
        try: 'Set to 4',
        hear: 'A descant recorder, an octave up, where the breath is a bigger part of the sound.',
      },
    ],
  },
  {
    id: 'hp-double-knock',
    name: 'Deep Double Knock',
    ref: 'A dull knock at the bottom of the range with a second, softer knock just behind it',
    artist: 'Classic technique',
    tags: ['perc', 'modular', '70s'],
    level: 3,
    blurb:
      'A short low knock at the bottom of the range, answered a fifth of a second later by a quieter one.',
    how: 'There is no oscillator in this sound. PEAK on the high-pass filter is wound up until the filter almost rings on its own, and a burst of noise is all it takes to set it going at its cutoff — around fifty hertz. Envelope 1 is cabled to INITIAL GAIN, and because envelope 1 has a DELAY stage it opens the amplifier a second time about two hundred milliseconds after the first knock, so one key gives two.',
    bpm: 120,
    riff: [
      [0, 36, 0.45],
      [0.75, 36, 0.45],
      [2, 36, 0.45],
      [3, 36, 0.45],
      [4, 36, 0.45],
      [4.75, 36, 0.45],
      [6, 36, 0.45],
      [7, 36, 0.45],
    ],
    steps: [
      {
        title: 'Noise instead of an oscillator',
        module: 'osc',
        why: 'There is no oscillator in this sound. Oscillator 1 is swapped for noise, which is the hammer that will strike the high-pass filter and set it ringing. WAVE FORM (osc 1) noise.',
        set: {
          'vco1.wave': 'noise',
          'mix.vco1': 9.5,
          'mix.vco2': 0,
        },
        notes: {
          'vco1.wave':
            'the fourth position disconnects Oscillator 1 (a VCO, voltage-controlled oscillator) and puts the noise generator in its place.',
          'mix.vco1':
            'how hard the filter is struck. Turn it down and the ring is weaker, because there is less to set it going.',
          'mix.vco2': 'nothing from Oscillator 2.',
        },
        listen: 'plain hiss for now. Almost all of it will be thrown away by the filters.',
      },
      {
        title: 'Make the high-pass ring at fifty hertz',
        module: 'filter',
        why: 'The high-pass filter (HPF: it removes everything below its cutoff) is pushed to the edge of oscillating, so the noise sets it ringing at its cutoff. That ring is the knock.',
        set: {
          'hpf.cutoff': 2,
          'hpf.peak': 9.2,
        },
        notes: {
          'hpf.cutoff':
            'the pitch of the knock, about fifty hertz, down in sub-bass territory. Every step up moves it higher; past about 4 it stops feeling like a sub.',
          'hpf.peak':
            'PEAK is Korg’s word for resonance. Here it is the whole sound. Below about 8 the ring goes and there is nothing left but a faint puff of noise.',
        },
        listen: 'a low hum under the hiss, more felt than heard on small speakers.',
      },
      {
        title: 'Close the low-pass over the top',
        module: 'filter',
        why: 'The noise is still broadband. The low-pass filter (LPF: it removes everything above its cutoff) closes over the top and throws nearly all of it away.',
        set: {
          'lpf.cutoff': 2.3,
          'lpf.peak': 5,
          'lpf.type': '1',
        },
        notes: {
          'lpf.cutoff':
            'the lid on the noise. Raise it and the hiss comes back over the top of the knock.',
          'lpf.peak':
            'a little emphasis just above the ring, which thickens the knock. Past about 8 the low-pass starts ringing too and adds a second tone.',
          'lpf.type': 'the gentler circuit; the switch covers both filters.',
        },
        listen: 'the hiss disappears and only the deep ring is left.',
      },
      {
        title: 'One short hit',
        module: 'amp',
        why: 'Envelope 2 (EG2, the main envelope that opens the amplifier) is cut down to one short hit.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0.8,
          'eg2.decay': 3.6,
          'eg2.sustain': 0,
          'eg2.release': 1.6,
          'out.volume': 10,
        },
        notes: {
          'eg2.attack': 'instant, so the knock has a hard front.',
          'eg2.hold':
            'HOLD keeps envelope 2 at full for a moment before the decay starts, giving the hit a little more body.',
          'eg2.sustain':
            'the length of the first knock. With no sustain it dies away by itself, and the ring dies with the amplifier rather than after it.',
          'out.volume': 'the ring is quiet, so the output goes to full.',
        },
        listen: 'a single dull thud on each key.',
      },
      {
        title: 'Cable envelope 1 to the amplifier and delay it',
        module: 'env',
        why: 'Envelope 1 (EG1) is cabled to the amplifier and delayed, so it opens the amplifier a second time a fifth of a second after the first knock. One key gives two knocks. Cable EG 1 OUT → INITIAL GAIN: INITIAL GAIN adds to whatever envelope 2 is doing, so envelope 1 can open the amplifier on its own.',
        set: {
          'eg1.delay': 5,
          'eg1.attack': 0,
          'eg1.release': 2,
        },
        notes: {
          'eg1.delay':
            'the gap between the two knocks. At 0 they land together and the trick disappears.',
          'eg1.attack': 'the second knock starts sharply too.',
          'eg1.release':
            'the length of the second knock once you let go. Keep it shorter than the first.',
        },
        cables: [['j.eg1Out', 'j.initialGain']],
        listen:
          'tap a key briefly. A thud, then a softer one just behind it. Change DELAY TIME to move the second knock.',
      },
    ],
    context: {
      'hpf.peak':
        'The whole sound. Below about 8 the ring goes and there is nothing left but a faint puff of noise.',
      'hpf.cutoff':
        'The pitch of the knock. Every step up the knob moves it higher; past about 4 it stops feeling like a sub.',
      'lpf.cutoff':
        'The lid on the noise. Raise it and the hiss comes back over the top of the knock.',
      'mix.vco1':
        'How hard the filter is struck. Turn it down and the ring is weaker, because there is less to set it going.',
      'lpf.peak':
        'A little emphasis just above the ring, which thickens the knock. Past about 8 the low-pass starts ringing too and adds a second tone.',
      'eg1.delay':
        'The gap between the two knocks. At 0 they land together and the trick disappears.',
      'eg1.release': 'The length of the second knock, which should stay shorter than the first.',
      'eg2.decay': 'The length of the first knock.',
    },
    tweaks: [
      {
        id: 'eg1.delay',
        try: 'Move between 2 and 8',
        hear: 'The second knock walks away from the first, from a flam to a separate beat.',
      },
      {
        id: 'hpf.cutoff',
        try: 'Raise to 4',
        hear: 'The knock climbs out of the sub range and turns hollow and woody.',
      },
      {
        id: 'hpf.peak',
        try: 'Push to 9.8',
        hear: 'The filter tips into oscillating properly and the knock grows a long humming tail.',
      },
      {
        id: 'mix.vco1',
        try: 'Drop to 4',
        hear: 'The hammer is softer, so the knock is quieter and rounder with less grit on the front of it.',
      },
    ],
  },
  {
    id: 'sh-stepped-scrape',
    name: 'Stepped Scrape',
    ref: 'A rasping low-mid scrape, as though something were dragged across a ridged surface',
    artist: 'Classic technique',
    tags: ['perc', 'modular', '70s'],
    level: 3,
    blurb: 'A short rasp made of six or seven separate steps rather than one smooth sound.',
    how: 'The sample and hold is clocked from the modulation generator at its fastest, about twenty-two times a second, and its stepped output is cabled to the high-pass CUTOFF FREQ socket. Each step jumps the high-pass to a new random height, so a band of noise is dragged up and down in lumps instead of sliding. The whole thing lasts about three hundred milliseconds, which is long enough for six or seven steps.',
    bpm: 120,
    riff: [
      [0, 48, 0.5],
      [1, 48, 0.5],
      [2, 48, 0.5],
      [3, 48, 0.5],
      [4, 48, 0.5],
      [5, 48, 0.5],
      [6, 48, 0.5],
      [7, 48, 0.5],
    ],
    steps: [
      {
        title: 'Noise, and nothing else',
        module: 'osc',
        why: 'The steps are the interest in this sound, so the source is plain broadband noise with no pitch in it. WAVE FORM (osc 1) noise.',
        set: {
          'vco1.wave': 'noise',
          'mix.vco1': 9,
          'mix.vco2': 0,
        },
        notes: {
          'vco1.wave':
            'the fourth position disconnects Oscillator 1 (a VCO, voltage-controlled oscillator) and puts the noise generator in its place, so VCO1 LEVEL becomes the noise level.',
          'mix.vco2': 'plenty of noise and nothing from Oscillator 2.',
        },
        listen: 'a steady hiss that is the same on every key.',
      },
      {
        title: 'A resonant band in the low middle',
        module: 'filter',
        why: 'Both filters are made resonant to leave a narrow band of noise in the low middle, with a hard edge at each end. Those edges are what will make each step heard as a change of colour rather than of volume.',
        set: {
          'hpf.cutoff': 2.8,
          'hpf.peak': 7,
          'lpf.cutoff': 4.4,
          'lpf.peak': 6.5,
          'lpf.type': '2',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter (HPF) removes everything below its cutoff. This is where the scrape sits before the steps move it.',
          'hpf.peak':
            'PEAK is Korg’s word for resonance. It emphasises the bottom edge of the band.',
          'lpf.cutoff':
            'the low-pass filter (LPF) removes everything above. This is the lid; lower it and the scrape turns dull and distant.',
          'lpf.peak':
            'the body of the band. Without it the steps read as hiss rather than a surface.',
          'lpf.type': 'the more aggressive circuit, for a harder edge.',
        },
        listen: 'the hiss becomes a dark, hollow roar.',
      },
      {
        title: 'Clock the sample and hold as fast as it goes',
        module: 'util',
        why: 'The sample and hold (S&H) takes a reading each time it is clocked and holds it until the next one. With nothing in S&H IN it reads noise, so every reading is random. Cable MG OUT (pulse) → CLOCK: the modulation generator (MG, Korg’s name for the LFO, a low-frequency oscillator) sends a clean on-off pulse to CLOCK.',
        set: {
          'mg.freq': 10,
          'mg.wave': 5,
        },
        notes: {
          'mg.freq':
            'its fastest, about twenty-two ticks a second, so steps arrive roughly forty-five milliseconds apart. Slow it and you hear three or four lumps per hit instead of a rasp.',
          'mg.wave': 'the pulse output is an even square at this position.',
        },
        cables: [['j.mgPulse', 'j.shClock']],
        listen: 'nothing changes yet. The steps are not going anywhere audible.',
      },
      {
        title: 'Send the steps to the high-pass',
        module: 'mod',
        why: 'The steps go to the high-pass cutoff, so the band of noise is dragged up and down in lumps instead of sliding. Cable S&H OUT → CUTOFF FREQ (high-pass): this socket takes envelope 2’s place at the high-pass EG2/EXT knob. EG2/EXT (HPF mod) 6.',
        set: {
          'hpmod.eg2': 6,
        },
        notes: {
          'hpmod.eg2':
            'now sets how far each step moves the high-pass. At 0 the steps stop and plain noise is left; more makes the jumps wider and harsher.',
        },
        cables: [['j.shOut', 'j.cutoffHp']],
        listen:
          'hold a key. The roar judders from one random colour to the next about twenty times a second.',
      },
      {
        title: 'Keep it short',
        module: 'amp',
        why: 'Envelope 2 (EG2, the main envelope that opens the amplifier) cuts the sound down to a short hit, long enough for six or seven steps.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0.6,
          'eg2.decay': 5,
          'eg2.sustain': 0,
          'eg2.release': 2,
          'out.volume': 10,
        },
        notes: {
          'eg2.attack': 'instant.',
          'eg2.hold': 'a moment at full before the decay.',
          'eg2.sustain':
            'about three hundred milliseconds and then silence, however long the key is held. DECAY is the length of the scrape, and so how many steps get through.',
        },
        listen:
          'tap keys in a rhythm. Each hit is a short rasp you can almost count, and no two sound quite the same.',
      },
    ],
    context: {
      'mg.freq':
        'How many steps fit inside each hit, because the modulation generator is clocking the sample and hold. Slow it and you hear three or four lumps; this fast it is a rasp.',
      'hpmod.eg2':
        'How far each step moves the high-pass, because the cable replaced envelope 2 at this knob. At 0 the steps stop and a plain noise burst is left.',
      'hpf.cutoff': 'Where the scrape sits before the steps move it.',
      'hpf.peak':
        'Emphasis at the bottom edge of the band, which is what turns each step into a change of colour you can hear.',
      'lpf.cutoff': 'The lid. Bring it down and the scrape turns dull and distant.',
      'lpf.peak':
        'The body of the band. Without it the steps read as hiss rather than as a surface.',
      'eg2.decay': 'The length of the scrape, and so how many steps get through.',
    },
    tweaks: [
      {
        id: 'mg.freq',
        try: 'Drop to 8',
        hear: 'The steps separate into three distinct lumps — a ratchet rather than a scrape.',
      },
      {
        id: 'hpmod.eg2',
        try: 'Raise to 9',
        hear: 'Each step jumps much further and the scrape turns into a random chattering burst.',
      },
      {
        id: 'eg2.decay',
        try: 'Raise to 6',
        hear: 'The scrape runs on for most of a second, which is more of a texture than a hit.',
      },
      {
        id: 'lpf.peak',
        try: 'Push to 9',
        hear: 'The band sings and each step lands on a recognisable pitch.',
      },
    ],
  },
  {
    id: 'envf-choked-thud',
    name: 'Choked Thud',
    ref: 'A blunt mid-range hit that strangles itself as it sounds',
    artist: 'Classic technique',
    tags: ['perc', 'industrial', '90s'],
    level: 3,
    blurb:
      'A hit that starts full and thins out from underneath as it plays, as though it were being smothered.',
    how: 'The main output is cabled round to the external signal processor, and the envelope follower turns the loudness of the synth into a voltage. That voltage goes to the high-pass CUTOFF FREQ socket, so the louder the hit is the more bass the high-pass takes away. The sound therefore chokes itself: full at the front, hollow in the middle, and only allowed back down as it fades.',
    bpm: 120,
    riff: [
      [0, 40, 0.4],
      [1, 45, 0.4],
      [2, 40, 0.4],
      [2.75, 47, 0.4],
      [4, 40, 0.4],
      [5, 45, 0.4],
      [6, 40, 0.4],
      [6.75, 52, 0.4],
    ],
    steps: [
      {
        title: 'A thin pulse to hit with',
        module: 'osc',
        why: 'A thin pulse is the source. It has plenty of harmonics for the envelope follower to react to, and little enough fundamental that the choking will be obvious. WAVE FORM (osc 1) Pulse. SCALE (osc 1) 8′.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 7,
          'vco1.scale': '8',
          'mix.vco1': 8,
          'mix.vco2': 0,
        },
        notes: {
          'vco1.wave': 'a pulse wave, thin and nasal next to the default reverse saw.',
          'vco1.pw':
            'pulse width, set towards narrow. Nearer 5 gives a squarer, fatter hit that resists the choking.',
          'vco1.scale': 'SCALE is Korg’s octave switch, in organ-pipe feet.',
          'mix.vco2': 'one VCO (voltage-controlled oscillator) only.',
        },
        listen: 'a bright, reedy tone.',
      },
      {
        title: 'Leave the high-pass room to climb',
        module: 'filter',
        why: 'The filters set up a tone with a body to lose, and leave the high-pass room to climb.',
        set: {
          'hpf.cutoff': 2.6,
          'hpf.peak': 6,
          'lpf.cutoff': 5.2,
          'lpf.peak': 7,
          'lpf.type': '2',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter (HPF) removes everything below its cutoff. It rests near the bottom, which is the full version of the tone, so the follower has somewhere to push it.',
          'hpf.peak': 'PEAK is Korg’s word for resonance. It emphasises the edge that will move.',
          'lpf.cutoff':
            'the low-pass filter (LPF) sets the top of the hit. Raise it for more edge.',
          'lpf.peak': 'the body the choke will take away. With it down there is less to lose.',
          'lpf.type': 'the more aggressive circuit, which bites harder at this PEAK.',
        },
        listen: 'a honky, resonant mid-range tone.',
      },
      {
        title: 'A blunt envelope',
        module: 'amp',
        why: 'Envelope 2 (EG2, the main envelope that opens the amplifier) gives a blunt hit with enough length for the choke to happen inside it.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0.4,
          'eg2.decay': 4.6,
          'eg2.sustain': 0,
          'eg2.release': 1.8,
          'out.volume': 7,
        },
        notes: {
          'eg2.attack': 'instant, so the hit starts full.',
          'eg2.hold': 'a brief moment at full.',
          'eg2.sustain':
            'the length of the hit, and so how much of the choke you hear before it is over.',
        },
        listen: 'a short, blunt thud on each key.',
      },
      {
        title: 'Let the synth listen to itself',
        module: 'util',
        why: 'The synth is made to listen to itself. The external signal processor (ESP) turns an incoming sound into control voltages; here the incoming sound is the synth’s own output. Cable SIGNAL OUT → SIGNAL IN: the main output goes round into the processor.',
        set: {
          'esp.level': 7,
        },
        notes: {
          'esp.level':
            'preamp gain. The envelope follower then makes a voltage that rises and falls with how loud the synth is. More level drives it harder, so the choking starts sooner.',
        },
        cables: [['j.signalOut', 'j.espIn']],
        listen: 'no change yet. The follower’s voltage is not patched anywhere.',
      },
      {
        title: 'Point the follower at the high-pass',
        module: 'mod',
        why: 'The follower is pointed at the high-pass, so the sound chokes itself: the louder it is, the more bass the high-pass takes away. Cable ENV OUT → CUTOFF FREQ (high-pass): this socket stands in for envelope 2 at the high-pass EG2/EXT knob. EG2/EXT (HPF mod) 6.',
        set: {
          'hpmod.eg2': 6,
        },
        notes: {
          'hpmod.eg2':
            'now the choke amount. At 0 the hit is an ordinary blunt thud; high up it swallows itself.',
        },
        cables: [['j.espEnvOut', 'j.cutoffHp']],
        listen:
          'each hit starts full, goes hollow in the middle, and is allowed back down only as it fades. Turn EG2/EXT to 0 and back to hear the difference.',
      },
    ],
    context: {
      'hpmod.eg2':
        'The choke amount, because the CUTOFF FREQ cable replaced envelope 2 at this knob. At 0 the hit is an ordinary blunt thud; high up it swallows itself.',
      'esp.level':
        'How hard the output is driven into the follower, which sets how quickly the choking starts.',
      'hpf.cutoff':
        'Where the high-pass rests when the sound is quiet — the full version of the tone.',
      'lpf.cutoff':
        'The top of the hit. Raise it and there is more edge for the choke to work against.',
      'lpf.peak':
        'The body the choke takes away. With it down there is less to lose and the effect is harder to hear.',
      'eg2.decay':
        'The length of the hit, and so how much of the choke you hear before it is over.',
      'vco1.pw':
        'How thin the source is. Nearer 5 gives a squarer, fatter hit that resists the choking.',
    },
    tweaks: [
      {
        id: 'hpmod.eg2',
        try: 'Move between 0 and 9',
        hear: 'From a plain thud to a hit that clamps shut on itself before it has finished.',
      },
      {
        id: 'esp.level',
        try: 'Drop to 3',
        hear: 'The follower barely reacts and the choking all but disappears.',
      },
      {
        id: 'eg2.decay',
        try: 'Raise to 6',
        hear: 'A longer hit, so the choke has time to release again and the tone swells back at the end.',
      },
      {
        id: 'vco1.scale',
        try: 'Set to 16',
        hear: 'An octave down: a heavier hit with far more for the high-pass to strip away.',
      },
    ],
  },
  {
    id: 'two-stage-tick',
    name: 'Two-Stage Tick',
    ref: 'A dry tick with a bright second edge arriving a moment behind it',
    artist: 'Classic technique',
    tags: ['perc', 'modular', '70s'],
    level: 3,
    blurb:
      'One key gives two hits: a dry tick, then a brighter edge about a tenth of a second later.',
    how: 'Both filters are resonating and each is swept by a different envelope. Envelope 2 shoves the high-pass peak up the instant the key goes down, which is the tick. Envelope 1 is cabled to the low-pass CUTOFF FREQ socket, and because envelope 1 has a DELAY stage its sweep arrives about a hundred milliseconds late — a second, brighter edge from the same key.',
    bpm: 120,
    riff: [
      [0, 60, 0.35],
      [1, 60, 0.35],
      [2, 60, 0.35],
      [3, 60, 0.35],
      [4, 60, 0.35],
      [5, 60, 0.35],
      [6, 60, 0.35],
      [7, 60, 0.35],
    ],
    steps: [
      {
        title: 'A narrow pulse as the source',
        module: 'osc',
        why: 'Oscillator 2’s narrow pulse is the only source. It is nearly all harmonics and very little fundamental, which gives both filter peaks something to grab. WAVE FORM (osc 2) npulse, VCO2 LEVEL 10. SCALE (osc 2) 4′, PITCH 1.2 · +2.9 st. WAVE FORM (osc 1) Triangle, VCO1 LEVEL 0.',
        set: {
          'vco1.wave': 'tri',
          'vco2.wave': 'npulse',
          'vco2.scale': '4',
          'vco2.pitch': 1.2,
          'mix.vco1': 0,
          'mix.vco2': 10,
        },
        notes: {
          'mix.vco2': 'Oscillator 2 at full.',
          'vco2.pitch':
            'SCALE is Korg’s octave switch, in organ-pipe feet; 4′ is an octave up. PITCH retunes the source under the filters; it changes the grain of the tick more than its pitch.',
          'mix.vco1':
            'Oscillator 1 is switched out of the mix. VCO stands for voltage-controlled oscillator.',
        },
        listen: 'a high, thin buzz.',
      },
      {
        title: 'Two peaks, close together',
        module: 'filter',
        why: 'Both filters get high resonance, leaving two resonant edges only a couple of hundred hertz apart, around a kilohertz. Everything after this is a matter of moving one against the other.',
        set: {
          'hpf.cutoff': 6.4,
          'hpf.peak': 8,
          'lpf.cutoff': 6,
          'lpf.peak': 8.5,
          'lpf.type': '2',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter (HPF) removes everything below its cutoff. PEAK is Korg’s word for resonance; here it rings at the bottom edge of the band.',
          'lpf.peak':
            'the low-pass filter (LPF) removes everything above. Its peak is the top edge, the one envelope 1 will move later.',
          'lpf.type': 'the more aggressive circuit, for a harder ring.',
        },
        listen:
          'a narrow, whistling tone. With both PEAK knobs down there would be only a faint pulse.',
      },
      {
        title: 'Envelope 2 throws the high-pass up',
        module: 'mod',
        why: 'Envelope 2 (EG2, the main envelope) is sent to the high-pass cutoff, so the high-pass peak is thrown up the moment the key goes down. That is the first tick. EG2/EXT (HPF mod) 5.',
        set: {
          'hpmod.eg2': 5,
        },
        notes: {
          'hpmod.eg2':
            'the high-pass jumps nearly two octaves and falls back. More makes the first edge brighter and sharper.',
        },
        listen:
          'a bright flick at the start of each note. For now the envelope still has its default sustain, so the note holds after it.',
      },
      {
        title: 'Shape the hit',
        module: 'amp',
        why: 'Envelope 2 is cut down to a hit, but its release is kept long enough to hold the amplifier open for the second edge.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4.6,
          'eg2.sustain': 0,
          'eg2.release': 3.2,
          'out.volume': 10,
        },
        notes: {
          'eg2.attack': 'instant.',
          'eg2.sustain': 'a short decay and no held level, so it is a hit rather than a note.',
          'eg2.release':
            'kept long on purpose; the amplifier has to still be open when the second sweep arrives.',
        },
        listen: 'a dry tick that dies away quickly.',
      },
      {
        title: 'Cable envelope 1 to the low-pass and delay it',
        module: 'env',
        why: 'Envelope 1 (EG1) is cabled to the low-pass and delayed, so its sweep arrives about a tenth of a second late: a second, brighter edge from the same key. Cable EG 1 OUT → CUTOFF FREQ (low-pass): this socket takes envelope 2’s place at the low-pass EG2/EXT knob. EG2/EXT (LPF mod) 5.5.',
        set: {
          'eg1.delay': 4,
          'eg1.attack': 1,
          'eg1.release': 2,
          'lpmod.eg2': 5.5,
        },
        notes: {
          'lpmod.eg2':
            'now sets how far the low-pass is thrown up, the brightness of the late hit.',
          'eg1.delay':
            'the gap between the two edges. At 0 they land together and it collapses into one tick.',
          'eg1.release': 'the second edge rises quickly.',
        },
        cables: [['j.eg1Out', 'j.cutoffLp']],
        listen: 'tap a key. Tick, then a brighter edge just behind it.',
      },
    ],
    context: {
      'eg1.delay':
        'The gap between the two edges. At 0 they land together and the sound collapses into one ordinary tick.',
      'lpmod.eg2':
        'How far the second edge travels, because the cable replaced envelope 2 at this knob. This is the brightness of the late hit.',
      'hpmod.eg2': 'How far the first edge travels. The two knobs are the two halves of the sound.',
      'hpf.cutoff':
        'The bottom edge of the band, and where the first tick starts from before envelope 2 throws it up.',
      'lpf.cutoff':
        'The top edge, and where the second edge starts from before envelope 1 throws it up.',
      'hpf.peak':
        'The resonance at the bottom edge of the band. With both PEAK knobs down there is nothing but a faint pulse.',
      'lpf.peak': 'The resonance at the top edge — the one envelope 1 moves.',
      'eg2.release':
        'Kept long on purpose: the amplifier has to still be open when the second sweep arrives.',
      'vco2.pitch':
        'Retunes the source under the filters. It changes the grain of the tick more than its pitch.',
    },
    tweaks: [
      {
        id: 'eg1.delay',
        try: 'Move between 1 and 5.5',
        hear: 'The second edge slides from a flam to a separate hit a third of a second later.',
      },
      {
        id: 'lpmod.eg2',
        try: 'Raise to 8',
        hear: 'The late edge turns into a bright chirp that leaps well above the first tick.',
      },
      {
        id: 'hpf.cutoff',
        try: 'Drop to 4',
        hear: 'The band widens and the first tick gains weight, which makes the two hits sound less alike.',
      },
      {
        id: 'eg1.attack',
        try: 'Raise to 4',
        hear: 'The second edge slides in rather than snapping, turning the pair into a hit followed by a swell.',
      },
    ],
  },
  {
    id: 'falling-ping',
    name: 'Falling Ping',
    ref: 'A short bright ping whose pitch drops as it dies',
    artist: 'Classic technique',
    tags: ['perc', 'electro', '80s'],
    level: 2,
    blurb: 'A thin, glassy ping a few kilohertz up that slides downward as it fades.',
    how: 'The pitch here belongs to the high-pass filter, not to an oscillator. PEAK is high enough that the filter rings at its cutoff, and envelope 2 throws that cutoff up an octave and a half at the start of every hit and lets it fall back. Noise is the only source: it is there to set the filter ringing and nothing more.',
    bpm: 120,
    riff: [
      [0, 60, 0.2],
      [0.5, 60, 0.2],
      [1, 60, 0.2],
      [1.5, 60, 0.2],
      [2, 60, 0.2],
      [2.5, 60, 0.2],
      [3, 60, 0.2],
      [3.5, 60, 0.2],
    ],
    steps: [
      {
        title: 'Noise as the striker',
        module: 'osc',
        why: 'Noise is the only source. It is the striker: broadband noise has energy at every frequency, so whatever the high-pass is ringing at, there is something there to ring it. WAVE FORM (osc 1) noise.',
        set: {
          'vco1.wave': 'noise',
          'mix.vco1': 8,
          'mix.vco2': 0,
        },
        notes: {
          'vco1.wave':
            'the fourth position disconnects Oscillator 1 (a VCO, voltage-controlled oscillator) and puts the noise generator in its place.',
          'mix.vco2': 'noise only.',
        },
        listen: 'plain hiss. The pitch will come from the filter, not an oscillator.',
      },
      {
        title: 'Ring the high-pass a few kilohertz up',
        module: 'filter',
        why: 'The high-pass is made to ring a few kilohertz up, and the low-pass closes the band from above, so the ping has an edge rather than a hiss.',
        set: {
          'hpf.cutoff': 7.6,
          'hpf.peak': 8.8,
          'lpf.cutoff': 8.6,
          'lpf.peak': 8,
          'lpf.type': '2',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter (HPF) removes everything below its cutoff. This is where the ping rests at the end of its fall, the register of the whole sound.',
          'hpf.peak':
            'PEAK is Korg’s word for resonance. Near the top it emphasises a narrow band at the cutoff, which is the ping’s pitch. With it down only a short hiss is left.',
          'lpf.peak':
            'the low-pass filter (LPF) is the lid over the ping. Bring it down towards the high-pass and it narrows to a single tone.',
          'lpf.type': 'the more aggressive circuit.',
        },
        listen: 'a thin, glassy whistle inside the hiss.',
      },
      {
        title: 'Let the ring fall',
        module: 'mod',
        why: 'Envelope 2 (EG2, the main envelope) is sent to the high-pass cutoff, so the ringing band starts high and slides back down. The fall is what the ear hears as a ping rather than a tick. EG2/EXT (HPF mod) 4.5.',
        set: {
          'hpmod.eg2': 4.5,
        },
        notes: {
          'hpmod.eg2':
            'the high-pass is pushed up about an octave and a half at the start of each hit. At 0 the pitch sits still and it stops sounding struck; more gives a longer drop.',
        },
        listen:
          'a short downward chirp at the start of each note. With the envelope’s default sustain it only falls part way for now.',
      },
      {
        title: 'A short hit',
        module: 'amp',
        why: 'Envelope 2 is cut down to a short hit. Because the pitch follows the envelope, its decay is also how long the fall takes.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0.5,
          'eg2.decay': 3.4,
          'eg2.sustain': 0,
          'eg2.release': 1.6,
          'out.volume': 8,
        },
        notes: {
          'eg2.attack': 'instant.',
          'eg2.hold':
            'a moment at the top of the fall before it starts, which gives the ping a hard front.',
          'eg2.sustain':
            'under a fifth of a second and no held level, so each ping is over before the next arrives. Longer makes a slower, zappier fall.',
        },
        listen: 'tap quickly; each tap is a glassy ping that drops as it dies.',
      },
    ],
    context: {
      'hpf.peak':
        'The pitch of the ping. With PEAK down there is no ringing band and nothing but a short hiss is left.',
      'hpf.cutoff':
        'Where the ping rests at the end of its fall. This sets the register of the whole sound.',
      'hpmod.eg2':
        'How far the ping falls. At 0 the pitch sits still and it stops sounding struck.',
      'lpf.cutoff':
        'The lid over the ping. Bring it down towards the high-pass and the sound narrows to a single tone.',
      'eg2.decay': 'How long the fall takes, because the pitch follows the envelope.',
      'eg2.hold':
        'A moment at the top of the fall before it starts, which gives the ping a hard front.',
    },
    tweaks: [
      {
        id: 'hpmod.eg2',
        try: 'Raise to 7',
        hear: 'A much longer drop: the ping turns into a short downward whistle.',
      },
      {
        id: 'hpf.cutoff',
        try: 'Drop to 6',
        hear: 'The whole sound moves down an octave and a half and reads as hollow rather than glassy.',
      },
      {
        id: 'eg2.decay',
        try: 'Raise to 5',
        hear: 'The fall slows right down and each hit becomes a slow slide instead of a ping.',
      },
      {
        id: 'lpf.peak',
        try: 'Push to 9.5',
        hear: 'A second ringing edge joins in above the first and the ping gains a metallic beat.',
      },
    ],
  },
  {
    id: 'dust-crackle',
    name: 'Dust Crackle',
    ref: 'A dry burst of very high crackle, like grit on a hard surface',
    artist: 'Classic technique',
    tags: ['perc', 'ambient', '00s'],
    level: 3,
    blurb:
      'A short burst of crackle right at the top of hearing, with no body underneath it at all.',
    how: 'The output goes round to the external signal processor, and the preamp there is a saturator: driven hard it squares off whatever it is given and throws out new harmonics well above the original. That saturated copy is cabled back into EXT SIGNAL IN, so the filter chain hears its own output again. With the high-pass at the top of its range, only the harmonics the preamp invented survive, and the result flares on each hit and dies with it.',
    bpm: 120,
    riff: [
      [0, 60, 0.3],
      [0.5, 60, 0.3],
      [1, 60, 0.3],
      [1.5, 60, 0.3],
      [2, 60, 0.3],
      [2.5, 60, 0.3],
      [3, 60, 0.3],
      [3.5, 60, 0.3],
    ],
    steps: [
      {
        title: 'Noise to get it started',
        module: 'osc',
        why: 'Noise gets the feedback loop started. It has energy at the top of the range, which is where the high-pass will be listening. WAVE FORM (osc 1) noise.',
        set: {
          'vco1.wave': 'noise',
          'mix.vco1': 9,
          'mix.vco2': 0,
        },
        notes: {
          'vco1.wave':
            'the fourth position disconnects Oscillator 1 (a VCO, voltage-controlled oscillator) and puts the noise generator in its place.',
          'mix.vco1':
            'the noise that seeds the loop. Turn it down and there is less for the preamp to work on.',
          'mix.vco2': 'nothing from Oscillator 2.',
        },
        listen: 'full, bright hiss.',
      },
      {
        title: 'Keep only the very top',
        module: 'filter',
        why: 'Only the very top is kept. With no body left, the sound sits above a mix rather than in it.',
        set: {
          'hpf.cutoff': 10,
          'hpf.peak': 6,
          'lpf.cutoff': 10,
          'lpf.peak': 2,
          'lpf.type': '2',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter (HPF) at its maximum removes everything below about twelve kilohertz. Below about 8 the body comes back and it stops being air.',
          'hpf.peak':
            'PEAK is Korg’s word for resonance. A little at the bottom edge gives the crackle a faint pitch to hang on.',
          'lpf.peak':
            'the low-pass filter (LPF) is left wide open so nothing is taken off the top.',
          'lpf.type': 'the more aggressive circuit.',
        },
        listen: 'a faint, very high fizz. On small speakers you may barely hear it yet.',
      },
      {
        title: 'A short burst',
        module: 'amp',
        why: 'Envelope 2 (EG2, the main envelope that opens the amplifier) makes each hit a short burst. The feedback loop added next dies with the amplifier, so the crackle cannot run on between hits.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0.4,
          'eg2.decay': 3.8,
          'eg2.sustain': 0,
          'eg2.release': 2,
          'out.volume': 7,
        },
        notes: {
          'eg2.attack': 'instant.',
          'eg2.hold': 'a brief moment at full.',
          'eg2.sustain':
            'about a tenth of a second, then silence. DECAY is the length of the burst.',
        },
        listen: 'a tiny tick of air on each key.',
      },
      {
        title: 'Drive the output into the preamp',
        module: 'util',
        why: 'The output is driven into the external signal processor (ESP), whose preamp is a saturator: pushed hard, it squares off what it is given and throws out new harmonics well above the original. Cable SIGNAL OUT → SIGNAL IN: the synth’s own output goes round into the processor.',
        set: {
          'esp.level': 8,
        },
        notes: {
          'esp.level':
            'how hard the preamp is driven, which is how much grit the loop will make. Low gives a plain noise tick; high gives a dry crackle.',
        },
        cables: [['j.signalOut', 'j.espIn']],
        listen: 'no change yet. The saturated copy is not coming back into the synth.',
      },
      {
        title: 'Send the saturated copy back into the filters',
        module: 'util',
        why: 'The saturated copy is sent back into the filters, closing the loop. Only the harmonics the preamp invented survive the high-pass, so the burst turns to crackle. Cable ESP OUT (before the filter) → EXT SIGNAL IN: the processor’s first output carries the preamp signal. EXT SIGNAL IN joins the oscillator mix at the input of the filter chain, so each pass round the loop adds another layer of grit.',
        cables: [['j.espOutPre', 'j.extIn']],
        listen:
          'each hit now flares into a dry, gritty crackle and dies with the envelope. Turn SIGNAL LEVEL down and up to hear the grit come and go.',
      },
    ],
    context: {
      'esp.level':
        'How hard the preamp is driven, which is how much grit the loop makes. Low is a plain noise tick; high is a dry crackle.',
      'hpf.cutoff':
        'How high the burst sits. Below about 8 the body comes back and it stops being air.',
      'lpf.cutoff': 'Left wide open so nothing is taken off the top.',
      'mix.vco1':
        'The noise that seeds the loop. Turn it down and there is less for the preamp to work on.',
      'eg2.decay': 'The length of the burst, and so how many times the signal goes round the loop.',
      'hpf.peak':
        'A little emphasis at the bottom edge, which gives the crackle a faint pitch to hang on.',
    },
    tweaks: [
      {
        id: 'esp.level',
        try: 'Move between 2 and 10',
        hear: 'From a clean noise tick to a hard, dry crackle that keeps reshaping itself.',
      },
      {
        id: 'hpf.cutoff',
        try: 'Drop to 7',
        hear: 'Body comes back underneath and the burst turns into a short rush of air.',
      },
      {
        id: 'eg2.decay',
        try: 'Raise to 6',
        hear: 'The loop runs for most of a second and the crackle builds instead of dying away.',
      },
      {
        id: 'eg2.hold',
        try: 'Raise to 2',
        hear: 'A flat plateau at the front of the burst, which makes it read as harder and more deliberate.',
      },
    ],
  },
  {
    id: 'k2-swell-tail-pluck',
    name: 'Pluck with a Swelling Tail',
    ref: 'Two envelopes on one amplifier',
    artist: 'Classic technique',
    tags: ['pluck', 'ambient', 'gentle', 'soft', 'modular'],
    level: 3,
    blurb:
      'A bright pluck that dies away, then comes back as a slow, darker swell if you keep holding the key.',
    how: 'Envelope 2 plays the pluck: it opens the amplifier and the low-pass for half a second and lets both close again. Envelope 1 is patched from EG 1 OUT into INITIAL GAIN, so it opens the amplifier as well, but its DELAY TIME holds it back until the pluck has faded. It then rises slowly while the low-pass stays closed, so the note returns darker than it started. A delay stage before the attack is what makes this possible, and few synths have one.',
    bpm: 60,
    riff: [
      [0, 57, 3.4],
      [4, 64, 0.9],
      [5, 62, 3.4],
      [9, 60, 2.9],
    ],
    steps: [
      {
        title: 'A sawtooth and a soft square an octave up',
        module: 'osc',
        why: 'A sawtooth gives the pluck its edge, and a quiet square an octave up gives the swell its body once the filter has closed. WAVE FORM (osc 1) Reverse saw, SCALE 8′. WAVE FORM (osc 2) Square, SCALE 4′, PITCH 0.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'mix.vco1': 6.5,
          'vco2.wave': 'sq',
          'vco2.scale': '4',
          'vco2.pitch': 0,
          'mix.vco2': 3.5,
        },
        notes: {
          'vco1.wave':
            'bright and buzzy at normal pitch. SCALE is Korg’s octave switch, in organ-pipe feet.',
          'mix.vco1':
            'VCO stands for voltage-controlled oscillator; this is how much of Oscillator 1 reaches the filters.',
          'vco2.pitch': 'a hollow tone exactly an octave above.',
          'mix.vco2':
            'kept low. It adds a hollow upper octave, which is what the swell mostly consists of later.',
        },
        listen: 'a bright buzz with a faint organ-like octave on top.',
      },
      {
        title: 'A low-pass that opens on the pluck only',
        module: 'filter',
        why: 'The low-pass filter (LPF: it removes everything above its cutoff) is set to open only on the pluck. The swell will arrive after envelope 2 has finished, so it only ever hears the resting cutoff. EG2/EXT (LPF mod) 6.5.',
        set: {
          'lpf.cutoff': 5,
          'lpf.peak': 2,
          'lpf.type': '1',
          'lpmod.eg2': 6.5,
          'hpf.cutoff': 2.4,
          'hpf.peak': 0,
        },
        notes: {
          'lpf.cutoff': 'how dark the swell is.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance. A little gives the pluck some definition.',
          'lpmod.eg2':
            'envelope 2 (EG2) lifts the cutoff more than three octaves at the start of each note. This is how much brighter the pluck is than the swell.',
          'hpf.peak': 'the high-pass filter (HPF) only trims the lowest rumble.',
        },
        listen: 'notes now start brighter than they hold.',
      },
      {
        title: 'Envelope 2: the pluck',
        module: 'env',
        why: 'Envelope 2 (EG2, the main envelope that opens the amplifier and, here, the low-pass) plays the pluck.',
        set: {
          'eg2.attack': 0.5,
          'eg2.hold': 0,
          'eg2.decay': 5.6,
          'eg2.sustain': 0,
          'eg2.release': 5,
          'out.volume': 8,
        },
        notes: {
          'eg2.attack': 'near-instant, so the pluck lands on the key.',
          'eg2.sustain':
            'about half a second and then silence. DECAY is the length of the pluck; keep it shorter than envelope 1’s delay later, or the two overlap and the gap is lost.',
          'eg2.release': 'a little ring after short notes.',
        },
        listen: 'hold a key. A bright pluck that has gone quiet well before you let go.',
      },
      {
        title: 'Envelope 1 into INITIAL GAIN',
        module: 'amp',
        why: 'Envelope 1 (EG1) is patched into the amplifier too, so two envelopes now open it. Cable EG 1 OUT → INITIAL GAIN: INITIAL GAIN adds a voltage to envelope 2 at the amplifier, so envelope 1 can open it on its own.',
        set: {
          'fmod.eg1': 0,
        },
        notes: {
          'fmod.eg1':
            'keeps envelope 1 off the oscillator pitch. Turn it up and the swell would come with a rise in pitch.',
        },
        cables: [['j.eg1Out', 'j.initialGain']],
        listen:
          'envelope 1 has no delay yet, so it holds the note open at full straight away and the pluck no longer dies. The next step moves it behind the pluck.',
      },
      {
        title: 'Hold envelope 1 back',
        module: 'env',
        why: 'Envelope 1 is held back until the pluck has faded, then rises slowly. The note comes back darker than it started, because the low-pass has closed by then.',
        set: {
          'eg1.delay': 6.2,
          'eg1.attack': 7,
          'eg1.release': 6.5,
        },
        notes: {
          'eg1.delay':
            'keeps envelope 1 at zero for half a second, while the pluck fades. This is the gap between pluck and swell; at 0 the swell starts under the pluck. A delay stage before the attack is rare on a synth.',
          'eg1.attack': 'how slowly the swell comes back in.',
          'eg1.release': 'how long the swell takes to fade after you let go.',
        },
        listen:
          'hold a key for two seconds. Pluck, a moment of near silence, then a dark swell. Short notes end before the swell arrives.',
      },
    ],
    context: {
      'eg1.delay':
        'The gap between the pluck and the swell. At 0 the swell starts under the pluck and the gap disappears.',
      'eg1.attack': 'How slowly the swell comes back in.',
      'eg1.release': 'How long the swell takes to fade after you let go.',
      'eg2.decay':
        'The length of the pluck. Keep it shorter than the delay, or the two overlap and the gap is lost.',
      'lpf.cutoff':
        'How dark the swell is. The pluck is brighter because envelope 2 opens the filter; the swell only ever hears this setting.',
      'lpmod.eg2': 'How much brighter the pluck is than the swell.',
      'fmod.eg1': 'Kept at 0. Turn it up and the swell comes with a rise in pitch.',
    },
    tweaks: [
      {
        id: 'eg1.delay',
        try: 'Turn to 0, then back to 6.2',
        hear: 'At 0 the pluck is followed straight away by the swell. At 6.2 there is a clear gap between them.',
      },
      {
        id: 'lpf.cutoff',
        try: 'Raise to 6.2',
        hear: 'The swell comes back nearly as bright as the pluck, more like an organ than a pad.',
      },
      {
        id: 'fmod.eg1',
        try: 'Raise to 1',
        hear: 'The swell arrives slightly sharp, like a note being bent up after it has faded.',
      },
    ],
  },
  {
    id: 'k2-mandolin-tremolo',
    name: 'Tremolo Mandolin',
    ref: 'A held note picked over and over on two strings a hair apart, a mandolin’s tremolo',
    artist: 'Classic technique',
    tags: ['strings', 'gentle', 'acoustic', 'modular'],
    level: 3,
    blurb:
      'A held note that is picked over and over, about six times a second, on a pair of strings tuned a hair apart.',
    how: 'Envelope 1 is not tied to the keyboard. A cable from the modulation generator’s pulse output into EG1 TRIG IN fires it about six times a second for as long as a key is held, and EG 1 OUT goes into the low-pass CUTOFF FREQ socket, so every firing opens the filter and lets it close again: each one is a new pick on the string. Envelope 2 still opens and closes the amplifier with the key, so nothing sounds between notes.',
    bpm: 66,
    riff: [
      [0, 67, 1.9],
      [2, 71, 1.9],
      [4, 74, 3.4],
      [8, 72, 1.4],
      [9.5, 71, 2.4],
    ],
    steps: [
      {
        title: 'Two sawtooths, slightly apart',
        module: 'osc',
        why: 'A mandolin has two strings to each note, never quite in tune with each other. Two sawtooths at the same octave with a small offset give the same slow beating.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'mix.vco1': 7,
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0.05,
          'mix.vco2': 5.5,
        },
        notes: {
          'vco2.scale':
            'bright, string-like raw material at the same pitch. SCALE is Korg’s octave switch, in organ-pipe feet.',
          'vco2.pitch': 'Oscillator 2 a few cents sharp. More makes the beating faster.',
          'mix.vco2': 'both VCOs (voltage-controlled oscillators) in, the second a little lower.',
        },
        listen: 'a slow swirl on a held note.',
      },
      {
        title: 'A small, dark body',
        module: 'filter',
        why: 'The filters give the string a small, dark body.',
        set: {
          'hpf.cutoff': 3.5,
          'hpf.peak': 1,
          'lpf.cutoff': 4.4,
          'lpf.peak': 2,
          'lpf.type': '1',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter (HPF) removes everything below its cutoff; here the weight a mandolin does not have. PEAK is Korg’s word for resonance.',
          'lpf.peak':
            'the low-pass filter (LPF) removes everything above. Resting at about 400 Hz, it keeps the string muffled between picks. Higher sounds brighter between picks.',
          'lpf.type': 'the gentler circuit; the switch covers both filters.',
        },
        listen: 'a small, boxy, muffled tone.',
      },
      {
        title: 'Envelope 2 holds the note',
        module: 'env',
        why: 'Envelope 2 (EG2, the main envelope) opens the amplifier for as long as the key is held. The picking will come from somewhere else.',
        set: {
          'eg2.attack': 0.5,
          'eg2.hold': 0,
          'eg2.decay': 7,
          'eg2.sustain': 7,
          'eg2.release': 4,
          'out.volume': 8.5,
        },
        notes: {
          'eg2.attack': 'quick.',
          'eg2.sustain': 'a slow dip to a fairly high held level.',
          'eg2.release': 'how long the note hangs on after you let go.',
        },
        listen: 'a steady held note with nothing moving yet.',
      },
      {
        title: 'Fire envelope 1 from the modulation generator',
        module: 'lfo',
        why: 'Envelope 1 (EG1) is set to fire from the modulation generator (MG, Korg’s name for the LFO, a low-frequency oscillator) instead of the keyboard, about six times a second. Cable MG OUT (pulse) → EG1 TRIG IN: envelope 1 now fires on every cycle of the modulation generator while a key is held.',
        set: {
          'mg.freq': 7.7,
          'mg.wave': 5,
          'eg1.delay': 0,
          'eg1.attack': 0,
          'eg1.release': 2.5,
        },
        notes: {
          'mg.freq':
            'the picking speed. Around 7.7 is a fast tremolo; below 7 it slows to separate strokes.',
          'mg.wave': 'the pulse output is an even square here.',
          'eg1.release':
            'envelope 1 has no sustain knob; it rises while the pulse is high and releases when it drops. A short release makes each firing a quick flick; longer blurs the picks into a shimmer.',
        },
        cables: [['j.mgPulse', 'j.eg1Trig']],
        listen: 'no change yet; envelope 1 is not patched anywhere audible.',
      },
      {
        title: 'Send envelope 1 to the low-pass',
        module: 'mod',
        why: 'Envelope 1 is sent to the low-pass, so every firing opens the filter and lets it close: each one is a new pick on the string. Cable EG 1 OUT → CUTOFF FREQ (low-pass): this socket takes envelope 2’s place at the low-pass EG2/EXT knob. EG2/EXT (LPF mod) 6.',
        set: {
          'lpmod.eg2': 6,
        },
        notes: {
          'lpmod.eg2':
            'now sets how hard each pick is. At 6 each firing opens the filter by nearly three octaves.',
        },
        cables: [['j.eg1Out', 'j.cutoffLp']],
        listen:
          'hold a note and it is picked over and over. Change FREQUENCY to hear the tremolo speed up or break into strokes; nothing sounds between notes, because envelope 2 still controls the amplifier.',
      },
    ],
    context: {
      'mg.freq':
        'How fast the picking is. Around 7.7 is a fast tremolo; below 7 it slows to separate strokes.',
      'eg1.release':
        'How long each pick rings before the filter closes again. Longer and the picks blur into a shimmer.',
      'lpmod.eg2':
        'How hard each pick is. With the cable in, this knob sets how far envelope 1 opens the low-pass, not envelope 2.',
      'lpf.cutoff': 'How muffled the string is between picks.',
      'vco2.pitch': 'The slow beating between the two strings of a pair.',
      'eg2.release': 'How long the note hangs on after you let go.',
    },
    tweaks: [
      {
        id: 'mg.freq',
        try: 'Slow to 6',
        hear: 'The tremolo turns into separate, deliberate strokes, two or three a second.',
      },
      {
        id: 'eg1.release',
        try: 'Raise to 4.5',
        hear: 'Each pick rings into the next and the tremolo turns into a soft shimmer.',
      },
      {
        id: 'lpmod.eg2',
        try: 'Lower to 4',
        hear: 'Lighter picking, further from the strings.',
      },
    ],
  },
  {
    id: 'k2-koto-settling-pluck',
    name: 'Koto that Settles in Pitch',
    ref: 'A plucked string that starts a little sharp and sinks to pitch as it fades, as a koto does',
    artist: 'Classic technique',
    tags: ['pluck', 'gentle', 'acoustic', 'modular'],
    level: 3,
    blurb: 'A plucked string that starts a little sharp and sinks to its true pitch as it fades.',
    how: 'A plucked string is pulled sharp by the force of the pluck and settles as it dies away. That needs an envelope that decays, sent to pitch, and the K-2 cannot give you one from the front panel: envelope 1 only rises and falls with the key, and envelope 2 has no socket the right way up. The external signal processor can. The synth’s own SIGNAL OUT goes into its SIGNAL IN, and the envelope follower’s ENV OUT, which rises and falls with how loud the note is, goes into FREQ, where the EG1/EXT knob sets how far it bends the pitch.',
    bpm: 72,
    riff: [
      [0, 62, 0.9],
      [1, 63, 0.9],
      [2, 67, 1.9],
      [4, 69, 0.9],
      [5, 70, 0.9],
      [6, 69, 1.9],
    ],
    steps: [
      {
        title: 'A bright string',
        module: 'osc',
        why: 'A sawtooth carries the string, with a quiet square an octave up for the hard, bright edge a koto has. WAVE FORM (osc 1) Reverse saw, SCALE 8′. WAVE FORM (osc 2) Square, SCALE 4′, PITCH 0.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'mix.vco1': 7,
          'vco2.wave': 'sq',
          'vco2.scale': '4',
          'vco2.pitch': 0,
          'mix.vco2': 2.5,
        },
        notes: {
          'vco1.wave':
            'bright and full of harmonics. SCALE is Korg’s octave switch, in organ-pipe feet.',
          'mix.vco1': 'VCO stands for voltage-controlled oscillator; this is the main string.',
          'vco2.pitch': 'a hollow tone exactly an octave above.',
          'mix.vco2': 'kept quiet, as edge rather than a second note.',
        },
        listen: 'a bright, buzzy tone with a thin shine on top.',
      },
      {
        title: 'A pluck through both filters',
        module: 'filter',
        why: 'Both filters shape the pluck. EG2/EXT (LPF mod) 5.5.',
        set: {
          'hpf.cutoff': 3.8,
          'hpf.peak': 0,
          'lpf.cutoff': 5.4,
          'lpf.peak': 2.5,
          'lpf.type': '1',
          'lpmod.eg2': 5.5,
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter (HPF) removes everything below its cutoff. At about 170 Hz it keeps the string light.',
          'lpf.cutoff':
            'the low-pass filter (LPF) removes everything above. It rests at about 800 Hz between plucks.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance. A little gives the twang at the front of each note.',
          'lpf.type': 'the gentler circuit.',
          'lpmod.eg2':
            'envelope 2 (EG2) opens the low-pass more than two octaves on each pluck. This is how bright the pluck is.',
        },
        listen: 'notes start bright and twangy and settle darker.',
      },
      {
        title: 'Plucked and left to ring',
        module: 'env',
        why: 'Envelope 2 (EG2, the main envelope that opens the amplifier) is set as a pluck, left to ring.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 7.3,
          'eg2.sustain': 0,
          'eg2.release': 6.8,
          'out.volume': 9,
        },
        notes: {
          'eg2.attack': 'instant.',
          'eg2.sustain':
            'about two seconds and then gone, however long the key is held. DECAY is how long each note rings, and later how slowly the pitch settles.',
          'eg2.release': 'letting go early does not cut the note off.',
          'out.volume':
            'this also matters for pitch later, because the envelope follower hears the output after VOLUME.',
        },
        listen: 'a plucked note ringing for a couple of seconds, but with steady pitch.',
      },
      {
        title: 'Let the synth listen to itself',
        module: 'util',
        why: 'A plucked string starts a little sharp and settles. The K-2’s front panel has no decaying envelope to send to pitch, so the external signal processor (ESP) makes one from the synth’s own output. Cable SIGNAL OUT → SIGNAL IN: the main output goes into the processor. Its envelope follower makes a voltage that is high while the note is loud and falls as it fades.',
        set: {
          'esp.level': 3,
        },
        notes: {
          'esp.level':
            'how strongly the follower reacts. Turned up, it holds at full for longer, so the pitch stays sharp until the note is nearly gone.',
        },
        cables: [['j.signalOut', 'j.espIn']],
        listen: 'no change yet. The follower’s voltage is not patched anywhere.',
      },
      {
        title: 'Send it to pitch',
        module: 'mod',
        why: 'The follower is sent to pitch, so each note starts sharp and sinks to its true pitch as it fades. Cable ENV OUT → FREQ: FREQ takes envelope 1’s place at the frequency modulation EG1/EXT knob.',
        set: {
          'fmod.eg1': 1.8,
        },
        notes: {
          'fmod.eg1':
            'how sharp each pluck starts, about a third of a semitone here. Above about 2 it stops sounding like a string and starts sounding like a bend.',
        },
        cables: [['j.espEnvOut', 'j.freq']],
        listen:
          'play single notes and let them ring. Each one starts slightly sharp and settles as it dies. VOLUME now moves the pitch too: louder gives a sharper start.',
      },
    ],
    context: {
      'fmod.eg1':
        'How sharp each pluck starts. Above about 2 it stops sounding like a string and starts sounding like a bend.',
      'esp.level':
        'How strongly the envelope follower reacts. Turned up, it holds at full for longer, so the pitch stays sharp until the note is nearly gone.',
      'out.volume':
        'This moves the pitch too: the envelope follower hears the output after VOLUME, so a louder setting gives a sharper start.',
      'eg2.decay': 'How long each note rings, and so how slowly the pitch settles.',
      'lpmod.eg2': 'How bright the pluck is.',
      'lpf.peak': 'The twang at the front of each note.',
    },
    tweaks: [
      {
        id: 'fmod.eg1',
        try: 'Turn to 0, then back to 1.8',
        hear: 'At 0 every note is steady from start to finish. At 1.8 each one sinks slightly into tune.',
      },
      {
        id: 'fmod.eg1',
        try: 'Raise to 2.5',
        hear: 'A wide drop on every note, as though the string were pressed behind the bridge and let go.',
      },
      {
        id: 'eg2.decay',
        try: 'Lower to 6.3',
        hear: 'Shorter notes, and the pitch drops faster to match.',
      },
    ],
  },
  {
    id: 'k2-ring-fifth-pad',
    name: 'Ring Mod Fifths Pad',
    ref: 'Tuned ring modulation',
    artist: 'Classic technique',
    tags: ['pad', 'ambient', 'gentle', 'soft'],
    level: 2,
    blurb: 'A soft, full organ-like pad that sounds an octave below the key you play.',
    how: 'The ring modulator outputs the sum and the difference of its two inputs. With Oscillator 2 tuned a fifth above Oscillator 1, the frequencies are in the ratio 3 to 2, so the difference is half the note’s frequency and every other product lands on a harmonic of that half. The result is in tune, and pitched an octave below the key. The K-2 puts a ring modulator on Oscillator 2’s waveform switch, so this needs no cables.',
    bpm: 50,
    riff: [
      [0, 60, 3.8],
      [4, 65, 3.8],
      [8, 62, 3.8],
      [12, 67, 3.8],
    ],
    steps: [
      {
        title: 'A triangle into the ring modulator',
        module: 'osc',
        why: 'A triangle on Oscillator 1 is one of the ring modulator’s two inputs, and is also mixed in quietly on its own. WAVE FORM (osc 1) Triangle. SCALE (osc 1) 8′.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '8',
          'mix.vco1': 4,
        },
        notes: {
          'vco1.wave':
            'only odd harmonics, and not many of them, which keeps the ring output clean. A sawtooth here would fill it with clangy products.',
          'vco1.scale': 'SCALE is Korg’s octave switch, in organ-pipe feet.',
          'mix.vco1':
            'a little of the plain triangle. VCO stands for voltage-controlled oscillator. It sits an octave above the pad’s lowest tone once the ring modulator is in.',
        },
        listen: 'a soft, flute-like tone.',
      },
      {
        title: 'Oscillator 2 to RING, a fifth up',
        module: 'osc',
        why: 'Oscillator 2 is switched to RING, which replaces its output with the two oscillators multiplied together. A ring modulator outputs the sum and difference of its inputs. WAVE FORM (osc 2) RING. SCALE (osc 2) 8′, PITCH 2.9 · +7 st.',
        set: {
          'vco2.wave': 'ring',
          'vco2.scale': '8',
          'vco2.pitch': 2.93,
          'mix.vco2': 6.5,
        },
        notes: {
          'vco2.wave': 'the ring output now comes through Oscillator 2’s mixer channel.',
          'vco2.pitch':
            'Oscillator 2 a fifth above Oscillator 1, a ratio of 3 to 2. The difference is then half the note’s frequency and every other product lands on a harmonic of that half, so the pad is in tune and an octave below the key. Move PITCH and it turns into a clang.',
          'mix.vco2': 'the ring modulator’s level, most of the sound.',
        },
        listen: 'the note drops an octave and becomes fuller and more organ-like.',
      },
      {
        title: 'Soften the top',
        module: 'filter',
        why: 'The filters soften the top and leave the new low octave alone. EG2/EXT (LPF mod) 2.',
        set: {
          'lpf.cutoff': 6,
          'lpf.peak': 1,
          'lpf.type': '1',
          'lpmod.eg2': 2,
          'hpf.cutoff': 2,
          'hpf.peak': 0,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass filter (LPF) removes everything above its cutoff, keeping the upper ring products from turning glassy. Higher lets them through.',
          'lpf.peak': 'PEAK is Korg’s word for resonance; only a touch.',
          'lpmod.eg2': 'envelope 2 (EG2) brightens the start of each note slightly.',
          'hpf.peak':
            'the high-pass filter (HPF) is left almost open, so the low octave comes through.',
        },
        listen: 'a softer, rounder pad.',
      },
      {
        title: 'Slow in, slow out',
        module: 'env',
        why: 'Envelope 2 (EG2, the main envelope that opens the amplifier) is set slow at both ends, which is what makes it a pad.',
        set: {
          'eg2.attack': 7.5,
          'eg2.hold': 0,
          'eg2.decay': 7,
          'eg2.sustain': 9,
          'eg2.release': 7.5,
          'out.volume': 8.5,
        },
        notes: {
          'eg2.attack': 'each note fades in over more than a second.',
          'eg2.sustain': 'near-full sustain, so held notes stay up.',
          'eg2.release': 'several seconds of fade after you let go.',
        },
        listen: 'notes swell in and hang on, so a slow line overlaps itself.',
      },
      {
        title: 'A slow movement in the filter',
        module: 'lfo',
        why: 'The modulation generator (MG, Korg’s name for the LFO, a low-frequency oscillator) moves the low-pass slowly, so a held note does not sit perfectly still. MG/T.EXT (LPF mod) 2.5.',
        set: {
          'mg.freq': 2,
          'mg.wave': 5,
          'lpmod.mg': 2.5,
        },
        notes: {
          'mg.freq': 'about one cycle every three seconds.',
          'mg.wave': 'a smooth, even sweep.',
          'lpmod.mg': 'how far the cutoff moves. More gives an obvious wah.',
        },
        listen: 'a held note gently brightening and darkening every few seconds.',
      },
    ],
    context: {
      'vco2.pitch':
        'The fifth that makes this work. Move it and the ring products leave the harmonic series and the pad turns into a clang.',
      'mix.vco2': 'The level of the ring modulator, which is most of the sound.',
      'mix.vco1':
        'A little of the plain triangle, which sits an octave above the pad’s lowest tone.',
      'lpf.cutoff':
        'How soft the pad is. Higher lets the upper ring products through and it becomes glassier.',
      'eg2.attack': 'How slowly each note fades in.',
      'lpmod.mg': 'The slow movement in the tone.',
    },
    tweaks: [
      {
        id: 'vco2.pitch',
        try: 'Move to 2.5, then back to 2.93',
        hear: 'At 2.5 the products fall between the harmonics and the pad goes out of tune with itself. At 2.93 it snaps back into a clean chord an octave down.',
      },
      {
        id: 'mix.vco1',
        try: 'Turn to 0',
        hear: 'Only the ring modulator is left: a hollow, reedy tone with no trace of the key you played.',
      },
      {
        id: 'lpf.cutoff',
        try: 'Raise to 7.5',
        hear: 'The upper products come through and the pad takes on a glassy edge.',
      },
    ],
  },
  {
    id: 'k2-vowel-singer',
    name: 'Wordless Singer',
    ref: 'A soft, wordless sung line whose vowel shifts a little on every note',
    artist: 'Classic technique',
    tags: ['lead', 'gentle', 'vocal', 'modular'],
    level: 3,
    blurb: 'A soft sung line where every note comes out on a slightly different vowel.',
    how: 'The two resonant filters closed in on each other leave a band with a peak at each edge, which the ear hears as a vowel. A singer never repeats a vowel exactly, so the lower edge is moved on every note. TRIG OUT fires the sample and hold each time a key goes down, the sample and hold takes one reading from the noise generator, and its output goes to the high-pass CUTOFF FREQ socket. Each note gets its own vowel and keeps it until the next.',
    bpm: 72,
    riff: [
      [0, 57, 1.4],
      [1.5, 60, 0.9],
      [2.5, 62, 1.4],
      [4, 64, 2.4],
      [6.5, 62, 0.9],
      [7.5, 60, 2.4],
    ],
    steps: [
      {
        title: 'Two sawtooths for a voice',
        module: 'osc',
        why: 'A sawtooth has the full set of harmonics a voice has, which gives the filters something to shape into vowels.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'mix.vco1': 7,
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0.05,
          'mix.vco2': 3.5,
        },
        notes: {
          'vco2.scale': 'SCALE is Korg’s octave switch, in organ-pipe feet.',
          'vco2.pitch': 'the second oscillator a hair sharp.',
          'mix.vco2':
            'the second VCO (voltage-controlled oscillator) is quieter and just apart, which softens the tone.',
        },
        listen: 'a bright buzz with a slight shimmer.',
      },
      {
        title: 'Close the two filters in on each other',
        module: 'filter',
        why: 'The two resonant filters are closed in on each other. What is left is a band with a peak at each edge, like the resonances of a mouth and throat, which the ear hears as a vowel.',
        set: {
          'hpf.cutoff': 5,
          'hpf.peak': 5,
          'lpf.cutoff': 6.2,
          'lpf.peak': 4.5,
          'lpf.type': '1',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter (HPF) removes everything below its cutoff; this is the lower edge of the band.',
          'hpf.peak':
            'PEAK is Korg’s word for resonance. How strongly the vowel comes through at the lower edge.',
          'lpf.cutoff':
            'the low-pass filter (LPF) is the upper edge. Lower for a darker “oo”, higher for a brighter “eh”.',
          'lpf.peak': 'past about 7 it whistles.',
          'lpf.type': 'the gentler circuit.',
        },
        listen: 'the buzz turns into a vocal “ah”-like tone.',
      },
      {
        title: 'A sung note',
        module: 'env',
        why: 'Envelope 2 (EG2, the main envelope that opens the amplifier) makes each note fade in softly rather than being struck.',
        set: {
          'eg2.attack': 4,
          'eg2.hold': 0,
          'eg2.decay': 6,
          'eg2.sustain': 8.5,
          'eg2.release': 4.5,
          'porta.time': 2,
          'out.volume': 9,
        },
        notes: {
          'eg2.attack': 'about a tenth of a second to fade in.',
          'eg2.sustain': 'a high held level.',
          'eg2.release': 'a short tail after you let go.',
          'porta.time': 'portamento, so the pitch slides between notes like a singer.',
        },
        listen: 'soft note starts and gentle slides between notes.',
      },
      {
        title: 'A light vibrato',
        module: 'lfo',
        why: 'A light vibrato from the modulation generator (MG, Korg’s name for the LFO, a low-frequency oscillator). MG/T.EXT (pitch) 1.2.',
        set: {
          'mg.freq': 7.3,
          'mg.wave': 5,
          'fmod.mg': 1.2,
        },
        notes: {
          'mg.freq': 'about five cycles a second, a natural singing rate.',
          'mg.wave': 'smooth.',
          'fmod.mg': 'only just on the pitch. Keep it low or it wobbles.',
        },
        listen: 'a faint waver on held notes.',
      },
      {
        title: 'A new reading on every note',
        module: 'util',
        why: 'The sample and hold (S&H) takes one reading of the noise generator each time a key goes down, and holds it until the next key. Cable TRIG OUT → CLOCK: TRIG OUT carries the trigger that fires the envelopes, so the sample and hold is clocked once per note instead of running freely.',
        cables: [['j.trigOut', 'j.shClock']],
        listen: 'no change yet. The readings are not patched anywhere.',
      },
      {
        title: 'Move the lower edge of the band',
        module: 'mod',
        why: 'The random reading moves the lower edge of the band, so every note comes out on a slightly different vowel, as a singer never repeats one exactly. Cable S&H OUT → CUTOFF FREQ (high-pass): this socket takes envelope 2’s place at the high-pass EG2/EXT knob. EG2/EXT (HPF mod) 4.3.',
        set: {
          'hpmod.eg2': 4.3,
        },
        notes: {
          'hpmod.eg2':
            'now scales the sample and hold. Each note moves the high-pass up or down by up to about an octave. At 0 every note has the same vowel; more makes the vowels further apart.',
        },
        cables: [['j.shOut', 'j.cutoffHp']],
        listen:
          'play the same note several times. Each one has its own colour and keeps it until the next key.',
      },
    ],
    context: {
      'hpmod.eg2':
        'How different one vowel is from the next. With the cable in, this knob scales the sample and hold, not envelope 2. At 0 every note has the same vowel.',
      'hpf.cutoff': 'The average position of the lower edge of the band.',
      'lpf.cutoff': 'The upper edge. Lower for a darker "oo", higher for a brighter "eh".',
      'hpf.peak': 'How strongly the vowel comes through at the lower edge.',
      'lpf.peak':
        'How strongly the vowel comes through at the upper edge. Past about 7 it starts to whistle.',
      'porta.time': 'The slide between notes.',
      'fmod.mg': 'Vibrato depth. Keep it low or it wobbles.',
    },
    tweaks: [
      {
        id: 'hpmod.eg2',
        try: 'Turn to 0, then up to 5',
        hear: 'At 0 every note sounds the same. At 5 the vowels differ more, as though each note were a different word.',
      },
      {
        id: 'lpf.cutoff',
        try: 'Lower to 5.4',
        hear: 'The voice darkens towards "oo".',
      },
      {
        id: 'porta.time',
        try: 'Turn to 0',
        hear: 'The notes step cleanly instead of sliding, more like an instrument than a voice.',
      },
    ],
  },
  {
    id: 'k2-pedal-steel-bend',
    name: 'Pedal Steel with a Late Bend',
    ref: 'Notes swell in softly, then lift a whole tone once settled, as a pedal steel does when its pedal goes down',
    artist: 'Pedal steel',
    tags: ['lead', 'ambient', 'gentle', 'country', '80s'],
    level: 2,
    blurb:
      'A soft, swelling note that bends up a whole tone once it has settled, the way a pedal steel player presses a pedal.',
    how: 'Envelope 1 is wired to the pitch of both oscillators through the EG1/EXT knob, and it has a DELAY TIME before its attack. Set the knob so that envelope 1 at full is exactly two semitones, and every held note waits, then rises a whole tone and stays there until you let go. Short notes are over before the bend starts. A delay stage before an envelope’s attack is rare on a monosynth, and it is what lets the bend wait for the note to settle.',
    bpm: 60,
    riff: [
      [0, 64, 2.4],
      [3, 69, 0.8],
      [4, 67, 2.9],
      [7.5, 62, 2.4],
    ],
    steps: [
      {
        title: 'A sawtooth with a quiet square an octave up',
        module: 'osc',
        why: 'A sawtooth gives the steel its bright edge, and a quiet square an octave up adds a little shine on top. WAVE FORM (osc 1) Reverse saw, SCALE 8′. WAVE FORM (osc 2) Square, SCALE 4′, PITCH 0.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'mix.vco1': 7,
          'vco2.wave': 'sq',
          'vco2.scale': '4',
          'vco2.pitch': 0,
          'mix.vco2': 3,
        },
        notes: {
          'vco1.wave':
            'bright and buzzy at normal pitch. SCALE is Korg’s octave switch, in organ-pipe feet.',
          'mix.vco1': 'VCO stands for voltage-controlled oscillator; this is the main tone.',
          'vco2.pitch': 'a hollow tone exactly an octave above.',
          'mix.vco2': 'kept quiet, as shine rather than a second note.',
        },
        listen: 'a bright buzz with a thin octave on top.',
      },
      {
        title: 'A rounded tone',
        module: 'filter',
        why: 'The filters round the tone off. EG2/EXT (LPF mod) 2.',
        set: {
          'lpf.cutoff': 6.2,
          'lpf.peak': 2,
          'lpf.type': '1',
          'lpmod.eg2': 2,
          'hpf.cutoff': 3,
          'hpf.peak': 0,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass filter (LPF) removes everything above its cutoff. At about 1.4 kHz the fizz goes but the tone stays clear.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance. A little gives some definition; FILTER 1 is the gentler circuit.',
          'lpmod.eg2': 'envelope 2 (EG2) brightens each note slightly as it starts.',
          'hpf.peak':
            'the high-pass filter (HPF) removes everything below its cutoff; here only the lowest rumble.',
        },
        listen: 'a warmer, rounder tone.',
      },
      {
        title: 'Swell in like a volume pedal',
        module: 'env',
        why: 'A pedal steel is usually played with a volume pedal, so the note arrives without a pluck. Envelope 2 (EG2, the main envelope that opens the amplifier) does the same.',
        set: {
          'eg2.attack': 5.5,
          'eg2.hold': 0,
          'eg2.decay': 7.5,
          'eg2.sustain': 7,
          'eg2.release': 6,
          'out.volume': 8.5,
        },
        notes: {
          'eg2.attack':
            'about a third of a second to swell in. Shorter and each note starts with an edge.',
          'eg2.sustain': 'a slow ease-off to a steady level.',
          'eg2.release': 'notes fade rather than stop.',
        },
        listen: 'each note swelling in with no attack of its own.',
      },
      {
        title: 'Envelope 1: wait, then rise',
        module: 'env',
        why: 'Envelope 1 (EG1) is already wired to the pitch of both oscillators through the EG1/EXT knob. Here it is set to wait, then rise. The knob is still at 0, so nothing bends yet.',
        set: {
          'eg1.delay': 6.6,
          'eg1.attack': 6.3,
          'eg1.release': 3,
        },
        notes: {
          'eg1.delay':
            'how long each note stays put before the bend. Notes shorter than this are never bent. A delay stage like this is rare on a monosynth.',
          'eg1.attack': 'how slowly the bend happens, about two-thirds of a second.',
          'eg1.release': 'how quickly the pitch falls back after you let go.',
        },
        listen: 'no change until the next step turns the depth up.',
      },
      {
        title: 'Exactly a whole tone',
        module: 'mod',
        why: 'The depth knob is set so envelope 1 at full is exactly a whole tone. Every held note waits, then rises two semitones and stays there until you let go.',
        set: {
          'fmod.eg1': 2.89,
        },
        notes: {
          'fmod.eg1':
            'how far envelope 1 moves the pitch. 2.89 is a whole tone and about 2.04 a semitone; anywhere between sounds out of tune.',
        },
        listen:
          'hold a note. It swells in, sits for about two-thirds of a second, then bends up to the next note of the scale. Play short notes and they never bend.',
      },
    ],
    context: {
      'fmod.eg1':
        'The size of the bend. 2.89 is a whole tone; about 2.04 is a semitone. Anywhere between sounds out of tune.',
      'eg1.delay':
        'How long each note stays put before the bend. Notes shorter than this are never bent.',
      'eg1.attack': 'How slowly the bend happens.',
      'eg1.release': 'How quickly the pitch falls back after you let go.',
      'eg2.attack': 'The volume-pedal swell at the start of each note.',
    },
    tweaks: [
      {
        id: 'fmod.eg1',
        try: 'Set to 2.04',
        hear: 'The bend is now a semitone, which suits a minor scale.',
      },
      {
        id: 'eg1.delay',
        try: 'Lower to 4',
        hear: 'The bend starts almost at once, so every note, however short, slides up.',
      },
      {
        id: 'eg1.attack',
        try: 'Raise to 7.5',
        hear: 'A slow, lazy bend that takes a couple of seconds to arrive.',
      },
    ],
  },
  {
    id: 'k2-random-colour-pad',
    name: 'Pad with Changing Colour',
    ref: 'Sample and hold on the filters',
    artist: 'Classic technique',
    tags: ['pad', 'ambient', 'evolving', 'modular'],
    level: 3,
    blurb:
      'A slow pad whose tone changes every couple of seconds, each change landing somewhere new.',
    how: 'The sample and hold, clocked by the modulation generator about once every two seconds, sends a new random voltage to TOTAL. A cable in TOTAL takes the modulation generator’s place at every MG/T.EXT knob at once, so one cable moves both filters, each by its own amount. The band between them shifts up or down to a new place and holds there until the next reading.',
    bpm: 50,
    riff: [
      [0, 57, 7.6],
      [8, 53, 7.6],
    ],
    steps: [
      {
        title: 'Two sawtooths, gently beating',
        module: 'osc',
        why: 'Two sawtooths at the same octave, a few cents apart, give a slow beat and plenty of harmonics for the filters to pick from.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'mix.vco1': 6.5,
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0.1,
          'mix.vco2': 6,
        },
        notes: {
          'vco2.scale': 'SCALE is Korg’s octave switch, in organ-pipe feet.',
          'vco2.pitch': 'Oscillator 2 a few cents sharp. More gives a faster, more obvious beat.',
          'mix.vco2':
            'both VCOs (voltage-controlled oscillators) nearly level, for the thickest beating.',
        },
        listen: 'a bright, slowly swirling buzz.',
      },
      {
        title: 'A band between the two filters',
        module: 'filter',
        why: 'The two filters leave a band between them, with a slight vowel to it.',
        set: {
          'hpf.cutoff': 3.8,
          'hpf.peak': 3.5,
          'lpf.cutoff': 5.8,
          'lpf.peak': 3.5,
          'lpf.type': '1',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter (HPF) removes everything below its cutoff; the lower edge of the band.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance. It sets how strongly each new position sings later; more makes each change more obvious.',
          'hpf.peak': 'the low-pass filter (LPF) removes everything above; the upper edge.',
          'lpf.type': 'the gentler circuit.',
        },
        listen: 'the buzz narrows to a slightly vocal mid-range tone.',
      },
      {
        title: 'A slow pad envelope',
        module: 'env',
        why: 'Envelope 2 (EG2, the main envelope that opens the amplifier) is set slow at both ends for a pad.',
        set: {
          'eg2.attack': 7.5,
          'eg2.hold': 0,
          'eg2.decay': 7,
          'eg2.sustain': 9,
          'eg2.release': 7.5,
          'out.volume': 8.5,
        },
        notes: {
          'eg2.attack': 'over a second to fade in.',
          'eg2.sustain': 'near-full sustain, so held notes stay up.',
          'eg2.release': 'several seconds of fade after you let go.',
        },
        listen: 'notes swell in and hang on.',
      },
      {
        title: 'Clock the sample and hold slowly',
        module: 'util',
        why: 'The sample and hold (S&H) takes a reading each time it is clocked and holds it until the next. With nothing in S&H IN it reads the noise generator, so each reading is random. Cable MG OUT (pulse) → CLOCK: the modulation generator (MG, Korg’s name for the LFO, a low-frequency oscillator) clocks the sample and hold.',
        set: {
          'mg.freq': 3,
          'mg.wave': 5,
        },
        notes: {
          'mg.freq': 'a new reading every two seconds. This is how often the colour will change.',
          'mg.wave': 'the pulse output is an even square at this position.',
        },
        cables: [['j.mgPulse', 'j.shClock']],
        listen: 'no change yet. The readings are not patched anywhere.',
      },
      {
        title: 'Into TOTAL',
        module: 'mod',
        why: 'The random voltage goes to TOTAL, which moves both filters at once, each by its own amount. Cable S&H OUT → TOTAL: a cable in TOTAL takes the modulation generator’s place at every MG/T.EXT knob. MG/T.EXT (pitch) 0. MG/T.EXT (HPF mod) 4.5, (LPF mod) 4.',
        set: {
          'fmod.mg': 0,
          'hpmod.mg': 4.5,
          'lpmod.mg': 4,
        },
        notes: {
          'fmod.mg':
            'kept at 0, so the pitch is left alone. Turn it up and the pad becomes a random melody.',
          'lpmod.mg':
            'how far the lower and upper edges of the band jump at each change. With both up, the whole band moves together.',
        },
        cables: [['j.shOut', 'j.total']],
        listen:
          'hold a chord note. Every couple of seconds the tone jumps to a new colour and holds there.',
      },
    ],
    context: {
      'hpmod.mg': 'How far the lower edge of the band jumps at each change.',
      'lpmod.mg': 'How far the upper edge jumps. With both up, the whole band moves together.',
      'fmod.mg':
        'Kept at 0. Turn it up and the pitch jumps at random too, which turns the pad into a random melody.',
      'mg.freq': 'How often the colour changes.',
      'eg2.attack': 'How slowly the pad fades in.',
      'hpf.peak': 'How strongly each new position sings. More PEAK makes each change more obvious.',
    },
    tweaks: [
      {
        id: 'mg.freq',
        try: 'Raise to 6.5',
        hear: 'The colour changes about three times a second: a busy, bubbling pad.',
      },
      {
        id: 'hpmod.mg',
        try: 'Turn to 0',
        hear: 'Only the low-pass moves, so the changes are in brightness rather than in vowel.',
      },
      {
        id: 'lpf.peak',
        try: 'Raise to 6',
        hear: 'Each new position rings, picking out a different overtone every time.',
      },
    ],
  },
  {
    id: 'k2-pan-pipes',
    name: 'Pan Pipes',
    ref: 'A hollow, breathy pipe with the air audible around every note, as Andean pan pipes sound',
    artist: 'Classic technique',
    tags: ['wind', 'gentle', 'acoustic', 'solo'],
    level: 2,
    blurb: 'A hollow, breathy pipe with the air audible around every note.',
    how: 'A pan pipe is a tube closed at the bottom, so it sounds mostly odd harmonics, and that is what a square wave is. The breath comes from Oscillator 1’s fourth waveform position, which swaps the oscillator for the noise generator. That costs the K-2 an oscillator, but the tone only needs one: Oscillator 2 plays the note and Oscillator 1 becomes the air, and both go through the same filters. No cables.',
    bpm: 76,
    riff: [
      [0, 74, 1.4],
      [1.5, 76, 0.4],
      [2, 79, 1.4],
      [3.5, 81, 0.4],
      [4, 79, 0.9],
      [5, 76, 0.9],
      [6, 74, 1.9],
    ],
    steps: [
      {
        title: 'Oscillator 2 plays the note',
        module: 'osc',
        why: 'Oscillator 2 plays the note. A pan pipe is a tube closed at the bottom, so it sounds mostly odd harmonics, which is what a square wave is. WAVE FORM (osc 2) Square. SCALE (osc 2) 8′, PITCH 0.',
        set: {
          'vco2.wave': 'sq',
          'vco2.scale': '8',
          'vco2.pitch': 0,
          'mix.vco2': 7,
        },
        notes: {
          'vco2.wave': 'hollow and woody.',
          'vco2.pitch':
            'SCALE is Korg’s octave switch, in organ-pipe feet. 8′ is the same octave Oscillator 1 would be.',
          'mix.vco2': 'the pipe tone itself. VCO stands for voltage-controlled oscillator.',
        },
        listen:
          'Oscillator 1 is still at its default reverse saw and level, so for now you hear a bright saw with the square underneath. The next step changes that.',
      },
      {
        title: 'Oscillator 1 becomes the breath',
        module: 'osc',
        why: 'Oscillator 1 becomes the breath. Its fourth waveform position swaps it for the noise generator; that costs an oscillator, but the tone only needs one. WAVE FORM (osc 1) noise.',
        set: {
          'vco1.wave': 'noise',
          'mix.vco1': 6,
        },
        notes: {
          'vco1.wave':
            'the noise generator takes Oscillator 1’s place, and both go through the same filters.',
          'mix.vco1':
            'now the amount of breath. Keep it well below the tone; above about 8 the air starts to cover the note.',
        },
        listen: 'the saw is gone and a hollow square sits inside a lot of hiss.',
      },
      {
        title: 'Shape the air',
        module: 'filter',
        why: 'The filters shape the air so it sits around the note rather than on top of it. EG2/EXT (LPF mod) 2.5.',
        set: {
          'hpf.cutoff': 4.6,
          'hpf.peak': 1,
          'lpf.cutoff': 6.6,
          'lpf.peak': 2,
          'lpf.type': '1',
          'lpmod.eg2': 2.5,
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter (HPF) removes everything below its cutoff, taking the low rumble out of the noise without touching the notes. Raise it for thinner, higher breath. PEAK is Korg’s word for resonance.',
          'lpf.peak':
            'the low-pass filter (LPF) removes everything above, keeping the hiss soft. Lower for a softer, more distant pipe.',
          'lpf.type': 'the gentler circuit.',
          'lpmod.eg2':
            'envelope 2 (EG2) brightens the start of each note a little, like a puff of air.',
        },
        listen: 'the hiss becomes a soft breath around the tone.',
      },
      {
        title: 'Blown, not struck',
        module: 'env',
        why: 'Envelope 2 (EG2, the main envelope that opens the amplifier) makes each note blown, not struck.',
        set: {
          'eg2.attack': 3.5,
          'eg2.hold': 0,
          'eg2.decay': 5.5,
          'eg2.sustain': 7.5,
          'eg2.release': 4,
          'out.volume': 9,
        },
        notes: {
          'eg2.attack':
            'about 70 ms, so each note starts on the breath. This is how long the air leads the note in.',
          'eg2.sustain': 'a slight dip after the start, then a steady level.',
          'eg2.release': 'stops like a player running out of air.',
        },
        listen: 'a soft, breathy start on each note.',
      },
      {
        title: 'A player’s vibrato',
        module: 'lfo',
        why: 'A player’s vibrato from the modulation generator (MG, Korg’s name for the LFO, a low-frequency oscillator). MG/T.EXT (pitch) 1.3.',
        set: {
          'mg.freq': 7.3,
          'mg.wave': 5,
          'fmod.mg': 1.3,
        },
        notes: {
          'mg.freq': 'about five cycles a second.',
          'mg.wave': 'smooth.',
          'fmod.mg': 'vibrato depth. More becomes a wobble.',
        },
        listen: 'the tone wavers on held notes but the air does not, because noise has no pitch.',
      },
    ],
    context: {
      'mix.vco1': 'The amount of breath. Above about 8 the air starts to cover the note.',
      'mix.vco2': 'The pipe tone itself.',
      'hpf.cutoff':
        'Takes the low rumble out of the noise. Raise it and the breath gets thinner and higher.',
      'lpf.cutoff': 'How bright the air is. Lower for a softer, more distant pipe.',
      'eg2.attack': 'How long the breath leads each note in.',
      'fmod.mg': 'Vibrato depth.',
    },
    tweaks: [
      {
        id: 'mix.vco1',
        try: 'Raise to 8',
        hear: 'A very breathy pipe, blown hard.',
      },
      {
        id: 'vco2.wave',
        try: 'Switch to narrow pulse',
        hear: 'A thinner, reedier tone, closer to a shawm than a pipe.',
      },
      {
        id: 'eg2.attack',
        try: 'Lower to 1',
        hear: 'Each note starts at once, with less of the breath in front of it.',
      },
    ],
  },
  {
    id: 'snarling-drive-riff',
    name: 'Snarling Driven Riff',
    ref: 'Driven until it tears, with a nasal bite on every note: the snarling riff of Daft Punk’s "Derezzed"',
    artist: 'Daft Punk',
    tags: ['lead', 'electro', 'french house', '10s', 'patch'],
    level: 3,
    blurb:
      'A hard, snarling riff sound that is driven until it tears, with a nasal bite on every note.',
    how: 'Two sawtooths an octave apart are pushed hard into FILTER 2, the circuit that distorts sooner. The high-pass takes out the low rumble and its PEAK adds a nasal honk, while the low-pass has a high PEAK and a quick flick from envelope 2 on every note. The snarl comes from the patch panel: the output goes round to the external signal processor, whose preamp saturates it, and the saturated copy is sent back into the filters through EXT SIGNAL IN. The riff is then heard through two stages of distortion, one inside the filter and one in the loop.',
    bpm: 120,
    riff: [
      [0, 45, 0.2],
      [0.25, 45, 0.2],
      [0.5, 57, 0.2],
      [0.75, 45, 0.2],
      [1, 55, 0.2],
      [1.25, 45, 0.2],
      [1.5, 52, 0.2],
      [1.75, 53, 0.2],
      [2, 45, 0.2],
      [2.25, 45, 0.2],
      [2.5, 57, 0.2],
      [2.75, 45, 0.2],
      [3, 60, 0.2],
      [3.25, 57, 0.2],
      [3.5, 55, 0.2],
      [3.75, 52, 0.2],
    ],
    steps: [
      {
        title: 'Two saws an octave apart, run hot',
        module: 'osc',
        why: 'Two sawtooths an octave apart, both run hot into the filters. The overload thickens and roughens the sound before anything else happens. WAVE FORM (osc 1) Reverse saw, SCALE 8′. WAVE FORM (osc 2) Reverse saw, SCALE 16′.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'rsaw',
          'vco2.scale': '16',
          'vco2.pitch': 0.05,
          'mix.vco1': 9,
          'mix.vco2': 9,
          'porta.time': 0,
        },
        notes: {
          'vco1.wave':
            'bright and buzzy at normal pitch. SCALE is Korg’s octave switch, in organ-pipe feet.',
          'vco2.scale': 'an octave below, the saw that gives the riff its weight.',
          'vco2.pitch': 'a hair sharp, for a little movement.',
          'mix.vco2':
            'both VCOs (voltage-controlled oscillators) near full, which pushes more into the filters than they take cleanly. This is level and drive at once; backing them off cleans the riff up.',
          'porta.time': 'no portamento, so notes step cleanly.',
        },
        listen: 'a fat, slightly gritty buzz.',
      },
      {
        title: 'Nasal high-pass, screaming low-pass',
        module: 'filter',
        why: 'The high-pass adds a nasal honk and the low-pass is set to scream.',
        set: {
          'hpf.cutoff': 3.5,
          'hpf.peak': 4,
          'lpf.cutoff': 5,
          'lpf.peak': 7,
          'lpf.type': '2',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter (HPF) removes everything below its cutoff, clearing the rumble. PEAK is Korg’s word for resonance; here it gives a honk just above the cutoff. Raise the cutoff towards 5 for a thin, nasal riff.',
          'lpf.cutoff':
            'the low-pass filter (LPF) removes everything above; the resting brightness between flicks.',
          'lpf.peak': 'the scream. Above about 8.5 it whistles over the notes.',
          'lpf.type': 'the harder circuit, which distorts sooner.',
        },
        listen:
          'play a note and switch between FILTER 1 and FILTER 2 to hear how much harder the second circuit bites.',
      },
      {
        title: 'A flick on every note',
        module: 'env',
        why: 'Envelope 2 (EG2, the main envelope) flicks the low-pass open on every note and falls back quickly. Each note starts with a sharp “yow” and holds a gritty tone behind it. EG2/EXT (LPF mod) 5.',
        set: {
          'lpmod.eg2': 5,
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4.1,
          'eg2.sustain': 5,
          'eg2.release': 1.8,
        },
        notes: {
          'lpmod.eg2': 'the size of the “yow”.',
          'eg2.attack': 'instant.',
          'eg2.sustain': 'back to half within about 150 ms. DECAY is how long the “yow” lasts.',
          'eg2.release': 'short, to keep sixteenth notes apart.',
        },
        listen: 'play a fast riff; each note barks and then snarls.',
      },
      {
        title: 'Send the output into the preamp',
        module: 'util',
        why: 'The output is sent into the external signal processor (ESP), whose preamp saturates whatever it is given. Cable SIGNAL OUT → SIGNAL IN: the synth’s own output goes round into the processor.',
        set: {
          'esp.level': 5,
        },
        notes: {
          'esp.level':
            'how hard the preamp is driven, and so how torn the held tone gets once the loop is closed.',
        },
        cables: [['j.signalOut', 'j.espIn']],
        listen:
          'on its own this cable changes nothing you hear; the preamp output is not connected yet.',
      },
      {
        title: 'Feed the saturated copy back in',
        module: 'patch',
        why: 'The saturated copy goes back into the filters, so the riff is heard through two stages of distortion: one inside the filter and one in the loop. Cable ESP OUT (before the filter) → EXT SIGNAL IN: the processor’s first output is the preamp output. EXT SIGNAL IN joins the oscillators at the filter input, so each note is filtered, saturated and filtered again.',
        cables: [['j.espOutPre', 'j.extIn']],
        listen:
          'the held part of each note gains a torn, buzzing edge the filter settings alone did not give. Pull the cable to compare, or turn SIGNAL LEVEL up for more tear.',
      },
    ],
    context: {
      'mix.vco1':
        'In this sound: level and drive at once. Backing both mixer levels off cleans the riff up.',
      'mix.vco2': 'In this sound: the octave-down saw that gives the riff its weight.',
      'hpf.cutoff':
        'In this sound: clears the rumble. Raise it towards 5 and the riff gets thin and nasal; at 0 it is heavier and muddier.',
      'hpf.peak': 'In this sound: the nasal honk just above the high-pass cutoff.',
      'lpf.cutoff': 'In this sound: the resting brightness between flicks.',
      'lpf.peak':
        'In this sound: the scream on each flick. Above about 8.5 it whistles over the notes.',
      'lpf.type':
        'In this sound: FILTER 2, the harder circuit. FILTER 1 gives the same shape with less bite.',
      'lpmod.eg2': 'In this sound: the size of the "yow" at the start of each note.',
      'eg2.decay': 'In this sound: how long the "yow" lasts.',
      'esp.level':
        'In this sound: how hard the preamp in the loop is driven, and so how torn the held tone gets.',
    },
    tweaks: [
      {
        id: 'esp.level',
        try: 'Move between 2 and 8 while the riff plays',
        hear: 'From a riff with a little extra grit to one that buzzes and tears on every note.',
      },
      {
        id: 'lpf.cutoff',
        try: 'Sweep between 3.5 and 7',
        hear: 'The riff opens from a muffled growl to a full, bright snarl.',
      },
      {
        id: 'hpf.cutoff',
        try: 'Raise to 5',
        hear: 'The weight goes and the riff turns into a thin, nasal lead.',
      },
    ],
  },
  {
    id: 'clipped-count-bass',
    name: 'Clipped Machine Bass',
    ref: 'Short, identical bass notes ticking along like a machine, as in Kraftwerk’s "Numbers"',
    artist: 'Kraftwerk',
    tags: ['bass', 'electro', 'german', '80s'],
    level: 2,
    blurb: 'Short, identical bass notes that tick along like a machine, whatever the player does.',
    how: 'A sawtooth and a square in the same octave go through the low-pass with a little resonance. Envelope 2 has no sustain and a decay of about 70 ms, and it drives both the loudness and the low-pass cutoff. Every note is therefore the same short "dup" with the same brightness, however long the key is held. A little HOLD gives each note a flat, hard front before it drops, which keeps the line insistent rather than plucky.',
    bpm: 112,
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
        title: 'Saw and square in the same low octave',
        module: 'osc',
        why: 'A sawtooth and a square make the bass: the saw for the edge, the square for weight. WAVE FORM (osc 1) Reverse saw, SCALE 16′. WAVE FORM (osc 2) Square, SCALE 16′, PITCH 0.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '16',
          'vco2.wave': 'sq',
          'vco2.scale': '16',
          'vco2.pitch': 0,
          'mix.vco1': 8,
          'mix.vco2': 7,
          'porta.time': 0,
        },
        notes: {
          'vco1.wave':
            'bright and buzzy, pitched low. SCALE is Korg’s octave switch, in organ-pipe feet; 16′ is the octave below normal.',
          'vco2.pitch': 'a hollow square carrying the weight.',
          'mix.vco2':
            'both VCOs (voltage-controlled oscillators) well up. Pull VCO2 down to hear how much body the square adds.',
          'porta.time': 'no portamento, so every note lands on its pitch.',
        },
        listen: 'a full, buzzy low tone.',
      },
      {
        title: 'A dark, slightly resonant low-pass',
        module: 'filter',
        why: 'The low-pass filter (LPF: it removes everything above its cutoff) darkens the bass, with a little resonance.',
        set: {
          'lpf.cutoff': 4,
          'lpf.peak': 4.5,
          'lpf.type': '1',
          'hpf.cutoff': 0,
          'hpf.peak': 0,
        },
        notes: {
          'lpf.cutoff': 'how dark the note sits. Raise it and the bass turns buzzy.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance. A slight ring on each click; above about 7 the notes start to squelch.',
          'lpf.type': 'the rounder of the two circuits.',
          'hpf.peak':
            'the high-pass filter (HPF) stays fully open, so the bass keeps all its weight.',
        },
        listen: 'a round, dark bass with a faint edge.',
      },
      {
        title: 'The same short note every time',
        module: 'env',
        why: 'Envelope 2 (EG2, the main envelope) drives both loudness and the low-pass. With no sustain, every note is the same short “dup” with the same brightness, however long the key is held. EG2/EXT (LPF mod) 4.5.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 1,
          'eg2.decay': 3.3,
          'eg2.sustain': 0,
          'eg2.release': 1.5,
          'lpmod.eg2': 4.5,
          'out.volume': 9,
        },
        notes: {
          'eg2.attack': 'instant.',
          'eg2.hold':
            'stays at full for about 20 ms first, which gives a flat, hard front. That keeps the line insistent rather than plucky.',
          'eg2.sustain': 'about 70 ms and gone. DECAY is the knob that makes the line clipped.',
          'lpmod.eg2':
            'the filter follows the same shape, so each note is a bright click that closes at once.',
          'out.volume': 'short notes measure quieter than held ones.',
        },
        listen: 'hold one key, then tap it. Both sound the same.',
      },
    ],
    context: {
      'mix.vco2': 'In this sound: the square in the same octave that carries the weight.',
      'lpf.cutoff': 'In this sound: how dark the note sits. Raise it and the bass turns buzzy.',
      'lpf.peak':
        'In this sound: a slight ring on each click. Above about 7 the notes start to squelch.',
      'eg2.decay':
        'In this sound: the length of every note. This is the knob that makes the line clipped.',
      'eg2.sustain': 'In this sound: at 0, so held keys still give a short note.',
      'eg2.hold': 'In this sound: the flat, hard front of each note before it drops.',
      'lpmod.eg2': 'In this sound: how bright the click at the start of each note is.',
      'out.volume': 'In this sound: raised because short notes measure quieter than held ones.',
    },
    tweaks: [
      {
        id: 'eg2.decay',
        try: 'Move between 2.5 and 4.5',
        hear: 'From a dry tick to a rounder "doom" that just touches the next note.',
      },
      {
        id: 'eg2.hold',
        try: 'Raise to 3',
        hear: 'Every note stays full for longer before it drops, so the line pumps instead of ticking.',
      },
      {
        id: 'lpf.type',
        try: 'Switch to FILTER 2',
        hear: 'The clicks harden and pick up grit.',
      },
    ],
  },
  {
    id: 'k2-delayed-vibrato-glide-lead',
    name: 'Gliding Lead with Late Vibrato',
    ref: 'Rubbery and squelchy, sliding between notes and wobbling only when held: Bernie Worrell on "Dr. Funkenstein"',
    artist: 'Bernie Worrell',
    tags: ['lead', 'funk', '70s', 'patch'],
    level: 3,
    blurb:
      'A rubbery, squelchy lead that slides between notes and only starts to wobble once a note has been held.',
    how: 'A sawtooth and a square at the same pitch go through the low-pass with plenty of PEAK, and envelope 2 flicks the cutoff open on every note for the squelch. Portamento makes every note slide up or down from the last one. The vibrato is the patch-panel part: the modulation generator goes through the spare VCA, and envelope 1, with its DELAY TIME, opens that VCA a moment after each key goes down. The delayed vibrato reaches the pitch through TOTAL, so quick notes stay straight and long ones start to wobble, the way a player brings vibrato in by hand.',
    bpm: 100,
    riff: [
      [0, 60, 0.4],
      [0.5, 63, 0.4],
      [1, 65, 0.9],
      [2, 67, 0.4],
      [2.5, 70, 0.4],
      [3, 72, 2.6],
      [6, 70, 0.4],
      [6.5, 67, 0.4],
      [7, 63, 0.9],
    ],
    steps: [
      {
        title: 'Saw and square at the same pitch',
        module: 'osc',
        why: 'A sawtooth and a square at the same pitch: the saw gives the bite and the square fills out the middle. WAVE FORM (osc 1) Reverse saw, SCALE 8′. WAVE FORM (osc 2) Square, SCALE 8′.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'sq',
          'vco2.scale': '8',
          'vco2.pitch': 0.08,
          'mix.vco1': 7.5,
          'mix.vco2': 6,
        },
        notes: {
          'vco1.wave': 'SCALE is Korg’s octave switch, in organ-pipe feet.',
          'vco2.scale': 'the same octave on this oscillator.',
          'vco2.pitch': 'a hair sharp, so the two beat slowly.',
          'mix.vco2':
            'both VCOs (voltage-controlled oscillators) well up. Pull VCO2 down for a thinner, buzzier lead.',
        },
        listen: 'a full, buzzy tone with slight movement.',
      },
      {
        title: 'A resonant low-pass for the squelch',
        module: 'filter',
        why: 'A resonant low-pass filter (LPF: it removes everything above its cutoff) sets up the squelch.',
        set: {
          'lpf.cutoff': 4.8,
          'lpf.peak': 6.5,
          'lpf.type': '1',
          'hpf.cutoff': 0,
          'hpf.peak': 0,
        },
        notes: {
          'lpf.cutoff':
            'where the tone rests between flicks. Lower is darker and more rubbery; higher is buzzier.',
          'lpf.peak':
            'PEAK is Korg’s word for resonance. This is the squelch; past about 8 it whistles over the notes.',
          'lpf.type': 'the rounder circuit.',
          'hpf.peak': 'the high-pass filter (HPF) is fully open, so the lead keeps its body.',
        },
        listen: 'a dark tone with a resonant, rubbery ring.',
      },
      {
        title: 'Flick the filter on every note',
        module: 'env',
        why: 'Envelope 2 (EG2, the main envelope) opens the low-pass at the start of each note and lets it fall back. That rise and fall is the squelch. EG2/EXT (LPF mod) 5.5.',
        set: {
          'lpmod.eg2': 5.5,
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 5,
          'eg2.sustain': 5,
          'eg2.release': 3,
          'out.volume': 8.5,
        },
        notes: {
          'lpmod.eg2': 'how far each flick opens the filter.',
          'eg2.attack': 'instant.',
          'eg2.sustain':
            'falls back over about a third of a second to a middling level. DECAY is how long the “wow” takes.',
        },
        listen: 'a “wow” on the front of each note.',
      },
      {
        title: 'Slide between notes',
        module: 'glide',
        why: 'Portamento makes every note slide from the last.',
        set: {
          'porta.time': 2.2,
        },
        notes: {
          'porta.time':
            'a slide of about a quarter of a second. At 0 the lead steps; above 4 it lags badly behind the riff.',
        },
        listen: 'play the riff and hear the rubbery swoops up and down between notes.',
      },
      {
        title: 'Vibrato on the pitch',
        module: 'lfo',
        why: 'The modulation generator (MG, Korg’s name for the LFO, a low-frequency oscillator) is put on the pitch as a wide vibrato. MG/T.EXT (pitch) 2.2. MG/T.EXT (HPF mod) 0, (LPF mod) 0.',
        set: {
          'mg.wave': 5,
          'mg.freq': 7.4,
          'fmod.mg': 2.2,
          'hpmod.mg': 0,
          'lpmod.mg': 0,
        },
        notes: {
          'mg.freq': 'a smooth wobble at about 5.5 Hz.',
          'fmod.mg': 'a wide vibrato.',
          'lpmod.mg':
            'kept at 0. In the next step a cable in TOTAL will feed all three of these knobs, and only the pitch should move. Turning the low-pass one up would add a wah.',
        },
        listen: 'for now it wobbles all the time, including on the short notes.',
      },
      {
        title: 'Bring the vibrato in late',
        module: 'patch',
        why: 'Three cables make the vibrato arrive late, the way a player brings it in by hand. Cable MG OUT (triangle) → VCA IN: the wobble goes into the spare VCA (voltage-controlled amplifier) on the patch panel. Cable EG 1 OUT → CONTROL INPUT: envelope 1 (EG1) decides how much gets through. Cable VCA OUT → TOTAL: replaces the modulation generator at every MG/T.EXT knob.',
        set: {
          'eg1.delay': 5.5,
          'eg1.attack': 5,
          'eg1.release': 2,
          'fmod.eg1': 0,
        },
        notes: {
          'eg1.delay': 'how long a note stays straight first.',
          'eg1.release': 'how quickly the vibrato grows, and goes.',
          'fmod.eg1': 'envelope 1 stays off the pitch directly.',
        },
        cables: [
          ['j.mgTri', 'j.vcaIn'],
          ['j.eg1Out', 'j.vcaCtrl'],
          ['j.vcaOut', 'j.total'],
        ],
        listen: 'short notes are now straight; long ones wobble once settled.',
      },
    ],
    context: {
      'lpf.cutoff':
        'In this sound: where the tone rests between flicks. Lower is darker and more rubbery; higher is buzzier.',
      'lpf.peak': 'In this sound: the squelch. Past about 8 it whistles over the notes.',
      'lpmod.eg2': 'In this sound: how far each note’s flick opens the filter.',
      'eg2.decay': 'In this sound: how long the flick takes to fall back.',
      'porta.time':
        'In this sound: the slide between notes. At 0 the lead steps; above 4 it lags badly behind the riff.',
      'fmod.mg': 'In this sound: the vibrato depth, now fed by the delayed signal from TOTAL.',
      'mg.freq': 'In this sound: the vibrato speed, about 5.5 Hz.',
      'hpmod.mg':
        'In this sound: kept at 0, because TOTAL would send the vibrato to the high-pass cutoff too.',
      'lpmod.mg':
        'In this sound: kept at 0 for the same reason. Turn it up to add a wah to the vibrato.',
      'eg1.delay': 'In this sound: how long a note stays straight before the vibrato starts.',
      'eg1.attack': 'In this sound: how quickly the vibrato grows to full depth once it starts.',
    },
    tweaks: [
      {
        id: 'eg1.delay',
        try: 'Move between 3 and 7',
        hear: 'At 3 almost every note wobbles; at 7 only the longest held note does.',
      },
      {
        id: 'porta.time',
        try: 'Raise to 3.5',
        hear: 'Slower, lazier slides that swoop into each note.',
      },
      {
        id: 'lpmod.mg',
        try: 'Raise to 3',
        hear: 'The late vibrato also opens and closes the filter, so long notes start to wah.',
      },
    ],
  },
  {
    id: 'k2-sawing-ring-line',
    name: 'Sawing Ring Line',
    ref: 'A harsh, buzzing line that saws back and forth with a clanging ring-mod edge, for 1970s art rock',
    artist: '1970s art rock',
    tags: ['lead', 'art rock', 'rough', '70s'],
    level: 2,
    blurb:
      'A harsh, buzzing line that saws back and forth on every held note, with a clanging edge from ring modulation.',
    how: 'Oscillator 2 is switched to RING, so it adds the two oscillators multiplied together, tuned a tritone apart for a clanging, out-of-key edge under the sawtooth. FILTER 2 roughens it further. The sawing is the modulation generator on its sawtooth shape at about 7 Hz, sweeping the low-pass cutoff: each cycle opens the filter and snaps it shut, so the note sounds as though something is being dragged back and forth across it. This describes the rough texture of the track, not its instruments.',
    bpm: 84,
    riff: [
      [0, 50, 1.8],
      [2, 53, 1.8],
      [4, 55, 0.9],
      [5, 58, 0.9],
      [6, 57, 1.8],
    ],
    steps: [
      {
        title: 'A sawtooth plus ring modulation',
        module: 'osc',
        why: 'A sawtooth plus ring modulation, tuned a tritone apart, gives a clanging, out-of-key edge under the note. WAVE FORM (osc 1) Reverse saw, SCALE 8′, VCO1 LEVEL 7. WAVE FORM (osc 2) RING. SCALE (osc 2) 8′, PITCH 2.5 · +6 st.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'mix.vco1': 7,
          'vco2.wave': 'ring',
          'vco2.scale': '8',
          'vco2.pitch': 2.5,
          'mix.vco2': 5.5,
          'porta.time': 0.8,
        },
        notes: {
          'mix.vco1':
            'the note itself, bright and buzzy. SCALE is Korg’s octave switch, in organ-pipe feet; VCO means voltage-controlled oscillator.',
          'vco2.wave':
            'replaces Oscillator 2 with the two oscillators multiplied together, which adds tones that are not in the key.',
          'vco2.pitch': 'a tritone. 2.92 is a fifth, which is smoother; odd settings clang more.',
          'mix.vco2': 'now the amount of ring modulation. Above about 7 the clang drowns the note.',
          'porta.time': 'a short portamento slide.',
        },
        listen: 'a harsh, metallic buzz.',
      },
      {
        title: 'Thin it and rough it up',
        module: 'filter',
        why: 'The filters thin the line out and rough it up.',
        set: {
          'hpf.cutoff': 3.5,
          'hpf.peak': 3,
          'lpf.cutoff': 5.5,
          'lpf.peak': 5.5,
          'lpf.type': '2',
        },
        notes: {
          'hpf.cutoff':
            'the high-pass filter (HPF) removes everything below its cutoff, so the line sits in the middle like a treated guitar. PEAK is Korg’s word for resonance; here it adds a nasal honk.',
          'lpf.cutoff': 'the low-pass filter (LPF) removes everything above.',
          'lpf.peak': 'how much each saw stroke rings as it passes, once the sawing is added.',
          'lpf.type': 'the rougher circuit, which distorts sooner than FILTER 1.',
        },
        listen: 'a thinner, grittier, more nasal tone.',
      },
      {
        title: 'Held notes, quick start',
        module: 'env',
        why: 'Envelope 2 (EG2, the main envelope that opens the amplifier) holds notes so the sawing has time to be heard. EG2/EXT (LPF mod) 2.',
        set: {
          'eg2.attack': 3,
          'eg2.hold': 0,
          'eg2.decay': 6,
          'eg2.sustain': 8,
          'eg2.release': 4.5,
          'lpmod.eg2': 2,
          'out.volume': 8,
        },
        notes: {
          'eg2.attack': 'takes the click off.',
          'eg2.sustain': 'a high held level.',
          'eg2.release': 'a short tail.',
          'lpmod.eg2': 'a slight brightening on each note.',
        },
        listen: 'steady held notes, still static in tone.',
      },
      {
        title: 'Saw at the filter',
        module: 'lfo',
        why: 'The modulation generator (MG, Korg’s name for the LFO, a low-frequency oscillator) sweeps the low-pass on its sawtooth shape. Each cycle opens the filter and snaps it shut, like something dragged back and forth across the note. MG/T.EXT (LPF mod) 5. MG/T.EXT (HPF mod) 0, (pitch) 0.',
        set: {
          'mg.wave': 10,
          'mg.freq': 7.9,
          'lpmod.mg': 5,
          'hpmod.mg': 0,
          'fmod.mg': 0,
        },
        notes: {
          'mg.wave':
            'fully clockwise. Each stroke rises and snaps back; triangle gives a smoother wobble.',
          'mg.freq':
            'about seven strokes a second. Below 6 it becomes a slow pulsing; above 9 a buzz.',
          'lpmod.mg': 'how deep each stroke is.',
          'fmod.mg': 'only the low-pass moves.',
        },
        listen:
          'held notes now saw back and forth. Sweep FREQUENCY to hear it go from pulse to buzz.',
      },
    ],
    context: {
      'vco2.pitch':
        'In this sound: the interval behind the ring modulation. 2.5 is a tritone; 2.92 is a fifth, which is smoother; odd settings clang more.',
      'mix.vco2':
        'In this sound: how much ring modulation. Above about 7 the clang drowns the note.',
      'lpf.type': 'In this sound: FILTER 2, the rougher circuit.',
      'lpf.peak': 'In this sound: how much each saw stroke rings as it passes.',
      'hpf.cutoff':
        'In this sound: takes the weight out so the line sits in the middle like a treated guitar.',
      'mg.freq':
        'In this sound: how fast it saws. Below 6 it becomes a slow pulsing; above 9 a buzz.',
      'mg.wave':
        'In this sound: sawtooth, so each stroke rises and snaps back. Triangle gives a smoother wobble.',
      'lpmod.mg': 'In this sound: how deep each stroke is.',
    },
    tweaks: [
      {
        id: 'mg.freq',
        try: 'Move between 6 and 9.5 while a note holds',
        hear: 'From a slow stuttering pulse to a fast, angry rasp.',
      },
      {
        id: 'vco2.pitch',
        try: 'Set to 2.92',
        hear: 'The ring tones line up as a fifth, so the clang turns into a hard, organ-like buzz.',
      },
      {
        id: 'mg.wave',
        try: 'Turn to 0',
        hear: 'Reverse sawtooth: each stroke snaps open and falls away, so the sawing runs the other way.',
      },
    ],
  },
  {
    id: 'k2-sliding-steel-swell',
    name: 'Sliding Steel Swell',
    ref: 'Warm notes that swell in slowly and slide into each new pitch, like a pedal steel with a volume pedal',
    artist: 'Pedal steel',
    tags: ['lead', 'ambient', 'gentle', '00s'],
    level: 1,
    blurb:
      'A warm, slow-swelling note that slides into each new pitch and fades out over several seconds, like a pedal steel played with a volume pedal.',
    how: 'Two sawtooths at the same octave, a few cents apart, beat slowly for warmth, and the low-pass takes off the top so nothing is sharp. Envelope 2 has an attack of about a second, so each note swells in rather than being plucked, and a long release lets it fade. PORTAMENTO makes the pitch slide from note to note like a steel bar moving along the strings, and a slight vibrato keeps held notes alive.',
    bpm: 58,
    riff: [
      [0, 62, 3.5],
      [4, 66, 1.8],
      [6, 69, 3.5],
      [10, 67, 1.6],
      [12, 64, 3.4],
    ],
    steps: [
      {
        title: 'Two sawtooths, slightly apart',
        module: 'osc',
        why: 'Two sawtooths at the same octave, a few cents apart, beat slowly for warmth.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'mix.vco1': 6.5,
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0.08,
          'mix.vco2': 5.5,
        },
        notes: {
          'vco2.scale': 'SCALE is Korg’s octave switch, in organ-pipe feet.',
          'vco2.pitch':
            'Oscillator 2 a hair sharp. Larger offsets sound like a chorus, then out of tune.',
          'mix.vco2': 'both VCOs (voltage-controlled oscillators) in, the second a little lower.',
        },
        listen: 'a bright tone with a slow, warm swirl.',
      },
      {
        title: 'Round off the top',
        module: 'filter',
        why: 'The filters round off the top so nothing is sharp. EG2/EXT (LPF mod) 2.5.',
        set: {
          'lpf.cutoff': 5.6,
          'lpf.peak': 1.5,
          'lpf.type': '1',
          'lpmod.eg2': 2.5,
          'hpf.cutoff': 2,
          'hpf.peak': 0,
        },
        notes: {
          'lpf.cutoff':
            'the low-pass filter (LPF) removes everything above its cutoff. This is how warm the tone is; raise it for a brighter, more metallic steel.',
          'lpf.peak': 'PEAK is Korg’s word for resonance; only a little.',
          'lpmod.eg2': 'envelope 2 (EG2) brightens the tone slightly as each note swells.',
          'hpf.peak': 'the high-pass filter (HPF) trims only the lowest rumble.',
        },
        listen: 'a warmer, softer tone.',
      },
      {
        title: 'Swell in, fade out slowly',
        module: 'env',
        why: 'Envelope 2 (EG2, the main envelope that opens the amplifier) swells each note in like a volume pedal and lets it fade slowly.',
        set: {
          'eg2.attack': 7,
          'eg2.hold': 0,
          'eg2.decay': 7.5,
          'eg2.sustain': 8,
          'eg2.release': 7.5,
          'out.volume': 9,
        },
        notes: {
          'eg2.attack':
            'about a second to reach full, the way a player eases a volume pedal down. Lower it and notes start with a plucked edge.',
          'eg2.sustain': 'a gentle ease-off to a high held level.',
          'eg2.release': 'each note fades over a few seconds after you let go.',
        },
        listen: 'notes swelling in with no attack and overlapping as they fade.',
      },
      {
        title: 'Slide like a steel bar',
        module: 'glide',
        why: 'Portamento makes each note slide from the last, like a steel bar moving along the strings.',
        set: {
          'porta.time': 3.5,
        },
        notes: {
          'porta.time':
            'a slide of about half a second. At 0 the notes step; above 5 the slide is slower than the melody.',
        },
        listen: 'because the swell is slow too, you hear the slide as the new note fades up.',
      },
      {
        title: 'A slight vibrato',
        module: 'lfo',
        why: 'A slight vibrato from the modulation generator (MG, Korg’s name for the LFO, a low-frequency oscillator) keeps held notes alive. MG/T.EXT (pitch) 1.2. MG/T.EXT (HPF mod) 0, (LPF mod) 0.',
        set: {
          'mg.wave': 5,
          'mg.freq': 7,
          'fmod.mg': 1.2,
          'hpmod.mg': 0,
          'lpmod.mg': 0,
        },
        notes: {
          'mg.freq': 'a smooth waver at about 4.5 Hz.',
          'fmod.mg': 'just enough to shimmer without sounding out of tune. Keep it below 2.',
          'lpmod.mg': 'the filters stay still.',
        },
        listen: 'long notes shimmer gently once they have swelled in.',
      },
    ],
    context: {
      'eg2.attack':
        'In this sound: the volume-pedal swell. Lower it and the note starts with a plucked edge instead.',
      'eg2.release': 'In this sound: the long fade after each note.',
      'porta.time':
        'In this sound: the bar slide between notes. At 0 the notes step; above 5 the slide is slower than the melody.',
      'vco2.pitch':
        'In this sound: the slow beat between the two sawtooths. Larger offsets sound like a chorus, then out of tune.',
      'lpf.cutoff':
        'In this sound: how warm the tone is. Raise it for a brighter, more metallic steel.',
      'lpmod.eg2': 'In this sound: a small brightening as each note swells.',
      'fmod.mg': 'In this sound: vibrato depth. Keep it below 2.',
    },
    tweaks: [
      {
        id: 'eg2.attack',
        try: 'Move between 5 and 8',
        hear: 'From a quick swell to a note that takes two seconds to arrive.',
      },
      {
        id: 'porta.time',
        try: 'Lower to 1.5',
        hear: 'A short slide into each note, more like a small bar movement.',
      },
      {
        id: 'lpf.cutoff',
        try: 'Raise to 6.8',
        hear: 'A brighter, more metallic tone, closer to a steel guitar through a clean amp.',
      },
    ],
  },
  {
    id: 'k2-warm-leatherette-drone-bass',
    name: 'Cold Semitone Stab Bass',
    ref: 'A stark, buzzing stab bass rocking across a semitone, the cold pulse of The Normal’s "Warm Leatherette"',
    artist: 'The Normal',
    tags: ['bass', 'minimal wave', 'post-punk', '70s'],
    level: 1,
    blurb:
      'A stark, buzzing bass that stabs back and forth across a semitone, then lifts to a third note at the end of the bar, with a hard edge from the high-pass peak.',
    how: 'One reverse sawtooth, a low-pass left fairly open and a little high-pass peak, which gives the low notes a hard, nasal edge rather than a round thump. Envelope 2 cuts each note off short, so the line is a run of stabs rather than a hum. This describes the style of playing, not the exact sound on the record.',
    bpm: 132,
    riff: [
      [0, 40, 0.4],
      [0.5, 40, 0.4],
      [1, 41, 0.4],
      [1.5, 40, 0.4],
      [2, 40, 0.4],
      [2.5, 40, 0.4],
      [3, 41, 0.4],
      [3.5, 43, 0.4],
    ],
    steps: [
      {
        title: 'One raw sawtooth',
        module: 'osc',
        why: 'A single oscillator: the bareness is the point.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '16',
          'mix.vco1': 8,
          'mix.vco2': 0,
        },
        notes: {
          'vco1.wave': 'bright and buzzy.',
          'vco1.scale': 'an octave below the keys.',
          'mix.vco2': 'Oscillator 2 stays out.',
        },
        listen: 'a plain, loud buzz.',
      },
      {
        title: 'A hard edge',
        module: 'filter',
        why: 'The low-pass takes off a little of the top, and the high-pass peak puts a nasal edge on the bottom.',
        set: {
          'lpf.cutoff': 6.2,
          'lpf.peak': 2,
          'hpf.cutoff': 2.8,
          'hpf.peak': 4.5,
        },
        notes: {
          'lpf.cutoff': 'fairly open.',
          'hpf.peak':
            'PEAK is Korg’s word for resonance: here a hard ring just above the lowest notes.',
        },
        listen: 'the bass gets thinner and harder, with a honk in it.',
      },
      {
        title: 'Short stabs',
        module: 'env',
        why: 'Envelope 2 (EG2) shapes the loudness: up at once, a short fall, nothing held.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4.5,
          'eg2.sustain': 2,
          'eg2.release': 2,
          'out.volume': 8,
        },
        notes: {
          'eg2.sustain': 'a little left while the key is down.',
        },
        listen: 'each note is a short, buzzing stab with a gap after it.',
      },
    ],
    context: {
      'hpf.peak': 'In this sound: the hard, nasal edge. At 0 the bass is round and plain.',
      'eg2.decay': 'In this sound: the length of each stab.',
    },
    tweaks: [
      {
        id: 'hpf.peak',
        try: 'Raise to 7',
        hear: 'The edge turns into a whistle that rings over every note.',
      },
      {
        id: 'eg2.sustain',
        try: 'Raise to 7',
        hear: 'The stabs join up into a droning, held bass.',
      },
    ],
  },
  {
    id: 'k2-los-ninos-ebm-bass',
    name: 'Marching Sequencer Bass',
    ref: 'Liaisons Dangereuses’ "Los Niños del Parque" runs on a bass like this: rubbery sixteenths that snap',
    artist: 'Liaisons Dangereuses',
    tags: ['bass', 'ebm', 'electronic body music', '80s'],
    level: 2,
    blurb:
      'A driving sixteenth-note bass with a rubbery snap on every note, the engine room of early EBM.',
    how: 'A pulse wave into a resonant FILTER 2 low-pass that envelope 2 snaps open and shut on every note, so even a held run of sixteenths has a pluck on each one. A sawtooth an octave up on Oscillator 2 adds bite. This describes the style of playing, not the exact sound on the record.',
    bpm: 124,
    riff: [
      [0, 48, 0.2],
      [0.25, 48, 0.2],
      [0.5, 60, 0.2],
      [0.75, 48, 0.2],
      [1, 48, 0.2],
      [1.25, 51, 0.2],
      [1.5, 48, 0.2],
      [1.75, 60, 0.2],
      [2, 48, 0.2],
      [2.25, 48, 0.2],
      [2.5, 58, 0.2],
      [2.75, 48, 0.2],
      [3, 46, 0.2],
      [3.25, 46, 0.2],
      [3.5, 58, 0.2],
      [3.75, 46, 0.2],
    ],
    steps: [
      {
        title: 'Pulse and sawtooth',
        module: 'osc',
        why: 'Oscillator 1 gives a hollow pulse for the body; Oscillator 2 a sawtooth an octave up for the bite.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 3.5,
          'vco1.scale': '16',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0,
          'mix.vco1': 8,
          'mix.vco2': 4,
        },
        notes: {
          'vco1.pw': 'a little off square, so it buzzes.',
          'vco2.scale':
            'an octave above Oscillator 1, as Oscillator 2’s range sits an octave higher.',
        },
        listen: 'a full, buzzy bass tone.',
      },
      {
        title: 'A resonant, aggressive filter',
        module: 'filter',
        why: 'FILTER 2 is the harder of the two circuits; with PEAK up it bites as it opens. EG2/EXT (LPF mod) 5.',
        set: {
          'lpf.type': '2',
          'lpf.cutoff': 3.6,
          'lpf.peak': 6,
          'lpmod.eg2': 5,
          'hpf.cutoff': 0,
          'hpf.peak': 0,
        },
        notes: {
          'lpmod.eg2': 'how far each note snaps the filter open.',
        },
        listen: 'a dark, ringing tone.',
      },
      {
        title: 'A snap on every note',
        module: 'env',
        why: 'Envelope 2 opens the filter and the amplifier at once. A short decay is the snap.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 3.6,
          'eg2.sustain': 3,
          'eg2.release': 1.5,
          'out.volume': 8,
        },
        notes: {
          'eg2.decay': 'short: the filter is shut again before the next sixteenth.',
        },
        listen: 'a rubbery “tock” on every sixteenth, and the octave jumps cutting through.',
      },
    ],
    context: {
      'lpmod.eg2': 'In this sound: the size of the snap.',
      'lpf.peak': 'In this sound: the rubber in the snap. Past 8 it whistles.',
    },
    tweaks: [
      {
        id: 'eg2.decay',
        try: 'Raise to 5',
        hear: 'The snap turns into a wah that runs into the next note.',
      },
      {
        id: 'lpf.type',
        try: 'Switch to FILTER 1',
        hear: 'A rounder, politer bass with less bite.',
      },
    ],
  },
  {
    id: 'k2-ricky-hand-buzz-bass',
    name: 'Buzzsaw Ring Bass',
    ref: 'A droning bass with a metallic rasp, the ring-mod buzzsaw under Fad Gadget’s "Ricky’s Hand"',
    artist: 'Fad Gadget',
    tags: ['bass', 'post-punk', 'industrial', '80s'],
    level: 2,
    blurb:
      'A harsh, droning bass with a metallic rasp: the ring position on Oscillator 2 grinding against a sawtooth.',
    how: 'Oscillator 2’s RING position replaces it with both oscillators multiplied together. Tuned a fifth off Oscillator 1 the product is a clangy, inharmonic rasp, and mixed in under a plain sawtooth it turns an ordinary bass into a buzzsaw. This describes the style of playing, not the exact sound on the record.',
    bpm: 140,
    riff: [
      [0, 38, 0.7],
      [1, 38, 0.4],
      [1.5, 38, 0.4],
      [2, 41, 0.9],
      [3, 36, 0.9],
      [4, 38, 0.7],
      [5, 38, 0.4],
      [5.5, 43, 0.4],
      [6, 41, 0.9],
      [7, 40, 0.9],
    ],
    steps: [
      {
        title: 'A sawtooth with the ring position under it',
        module: 'osc',
        why: 'RING on Oscillator 2 is not a wave: it is Oscillator 1 times Oscillator 2.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '16',
          'vco2.wave': 'ring',
          'vco2.scale': '8',
          'vco2.pitch': 2.9,
          'mix.vco1': 7.5,
          'mix.vco2': 5,
        },
        notes: {
          'vco2.pitch': 'a fifth up, so the product clangs.',
          'mix.vco2': 'with RING selected, the level of the ring modulation.',
        },
        listen: 'a metallic rasp riding on the bass.',
      },
      {
        title: 'Keep it rough',
        module: 'filter',
        why: 'The low-pass only shaves the very top; a little high-pass keeps the mud out. EG2/EXT (LPF mod) 1.5.',
        set: {
          'lpf.type': '2',
          'lpf.cutoff': 6.8,
          'lpf.peak': 3,
          'lpmod.eg2': 1.5,
          'hpf.cutoff': 2,
          'hpf.peak': 2,
        },
        listen: 'harsh, but not shrill.',
      },
      {
        title: 'Droning notes',
        module: 'env',
        why: 'A held, full level, so each note drones until the next.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 5,
          'eg2.sustain': 8,
          'eg2.release': 2,
          'out.volume': 7,
        },
        listen: 'a grinding, unbroken bass line.',
      },
    ],
    context: {
      'vco2.pitch': 'In this sound: the colour of the rasp. Each setting gives a different clang.',
      'mix.vco2': 'In this sound: how much rasp.',
    },
    tweaks: [
      {
        id: 'vco2.pitch',
        try: 'Move between 1 and 4',
        hear: 'The clang changes from a growl to a bell and back.',
      },
      {
        id: 'mix.vco2',
        try: 'Turn to 0',
        hear: 'A plain sawtooth bass: hear how much the ring adds.',
      },
    ],
  },
  {
    id: 'k2-silent-shout-pulse-bass',
    name: 'Haunted Pulse Bass',
    ref: 'A dark, pumping bass whose filter wobbles slightly out of step, eerie as The Knife’s "Silent Shout"',
    artist: 'The Knife',
    tags: ['bass', 'electronic', 'dark', '00s'],
    level: 2,
    blurb: 'A dark, pumping bass where the filter wobbles in time, trance-like and eerie.',
    how: 'Two sawtooths an octave apart through the low-pass. The modulation generator (MG, Korg’s LFO) is set to a sawtooth at about the riff’s eighth notes and moves the cutoff, so the bass pumps. It runs freely rather than from the keys, so the two do not quite line up, which gives the slightly seasick feel. This describes the style of playing, not the exact sound on the record.',
    bpm: 112,
    riff: [
      [0, 41, 0.45],
      [0.5, 41, 0.45],
      [1, 41, 0.45],
      [1.5, 41, 0.45],
      [2, 44, 0.45],
      [2.5, 44, 0.45],
      [3, 39, 0.45],
      [3.5, 39, 0.45],
    ],
    steps: [
      {
        title: 'Two sawtooths an octave apart',
        module: 'osc',
        why: 'Octaves rather than unison: a hollow, organ-like weight.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '16',
          'vco2.wave': 'rsaw',
          'vco2.scale': '4',
          'vco2.pitch': 0.1,
          'mix.vco1': 7,
          'mix.vco2': 4.5,
        },
        notes: {
          'vco2.scale': 'an octave above Oscillator 1.',
          'vco2.pitch': 'a hair sharp.',
        },
        listen: 'a full, slightly beating tone.',
      },
      {
        title: 'A dark filter',
        module: 'filter',
        why: 'The low-pass sits low with some peak, so the movement to come is heard. EG2/EXT (LPF mod) 1.5.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 3.8,
          'lpf.peak': 5,
          'lpmod.eg2': 1.5,
          'hpf.cutoff': 0,
          'hpf.peak': 0,
        },
        listen: 'a muffled bass with a ring in it.',
      },
      {
        title: 'The modulation generator on the cutoff',
        module: 'lfo',
        why: 'A sawtooth from the MG drags the cutoff down over each eighth note. MG/T.EXT (LPF mod) 4.5. MG/T.EXT (HPF mod) 0. MG/T.EXT (pitch) 0.',
        set: {
          'mg.wave': 10,
          'mg.freq': 6.7,
          'lpmod.mg': 4.5,
          'hpmod.mg': 0,
          'fmod.mg': 0,
        },
        notes: {
          'mg.wave': 'a sawtooth: the cutoff jumps once a cycle and ramps back.',
          'mg.freq': 'about eighth notes at this tempo.',
          'fmod.mg': 'the pitch stays still.',
        },
        listen: 'each note opens bright and darkens, pumping in time.',
      },
      {
        title: 'Full, held notes',
        module: 'env',
        why: 'The MG does the shaping, so envelope 2 just holds the note.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4,
          'eg2.sustain': 9,
          'eg2.release': 1.5,
          'out.volume': 8,
        },
        listen: 'an even, pumping pulse.',
      },
    ],
    context: {
      'mg.freq': 'In this sound: the pump. Near 6.7 it moves with the eighth notes.',
      'lpmod.mg': 'In this sound: how deep the pump is.',
    },
    tweaks: [
      {
        id: 'mg.freq',
        try: 'Lower to 3',
        hear: 'A slow, seasick drift instead of a pump.',
      },
      {
        id: 'mg.wave',
        try: 'Turn to 5 for a triangle',
        hear: 'The filter rises and falls evenly: a wah, not a pump.',
      },
    ],
  },
  {
    id: 'k2-pursuit-dark-techno-bass',
    name: 'Grinding Dark-Techno Bass',
    ref: 'Fed back into itself for grit, a menacing off-beat bass for Gesaffelstein’s "Pursuit"',
    artist: 'Gesaffelstein',
    tags: ['bass', 'techno', 'dark', '10s'],
    level: 3,
    blurb: 'A menacing, distorted off-beat bass, its own output fed back in for grit.',
    how: 'SIGNAL OUT patched back into EXT SIGNAL IN feeds the synth’s output into its own filters. A little of it thickens and distorts the tone; with FILTER 2’s harder circuit it snarls. The notes sit off the beat, leaving room for a kick. This describes the style of playing, not the exact sound on the record.',
    bpm: 125,
    riff: [
      [0, 45, 0.3],
      [0.5, 45, 0.3],
      [1, 45, 0.3],
      [1.5, 57, 0.3],
      [2, 45, 0.3],
      [2.5, 45, 0.3],
      [3, 48, 0.3],
      [3.5, 45, 0.3],
    ],
    steps: [
      {
        title: 'Two sawtooths, slightly apart',
        module: 'osc',
        why: 'A detuned pair is thick enough to distort well.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '16',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': -0.12,
          'mix.vco1': 7,
          'mix.vco2': 6,
        },
        listen: 'a thick, slowly churning saw.',
      },
      {
        title: 'A hard, closed filter',
        module: 'filter',
        why: 'FILTER 2 with PEAK up, closed down so each note is a short snarl. EG2/EXT (LPF mod) 4.5.',
        set: {
          'lpf.type': '2',
          'lpf.cutoff': 3.4,
          'lpf.peak': 5.5,
          'lpmod.eg2': 4.5,
          'hpf.cutoff': 1.5,
          'hpf.peak': 3,
        },
        listen: 'a dark, ringing growl.',
      },
      {
        title: 'Short notes',
        module: 'env',
        why: 'Envelope 2 opens the filter and closes it before the next note.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 3.8,
          'eg2.sustain': 2,
          'eg2.release': 1.5,
          'out.volume': 6.5,
        },
        notes: {
          'out.volume': 'lower than usual: the feedback in the next step adds level.',
        },
        listen: 'tight, growling stabs.',
      },
      {
        title: 'Feed the output back in',
        module: 'patch',
        why: 'One cable sends the finished sound back into the start of the filters. Cable SIGNAL OUT → EXT SIGNAL IN: the output joins the oscillators at the high-pass input.',
        cables: [['j.signalOut', 'j.extIn']],
        listen: 'the stabs thicken and grind. Pull the cable and they go clean again.',
      },
    ],
    context: {
      'out.volume': 'In this sound: also how hard the feedback drives. Higher is dirtier.',
      'lpf.peak': 'In this sound: the snarl.',
    },
    tweaks: [
      {
        id: 'out.volume',
        try: 'Raise to 8',
        hear: 'More feedback: the bass starts to howl between notes.',
      },
      {
        id: 'hpf.cutoff',
        try: 'Raise to 3',
        hear: 'A thinner, more nasal snarl that leaves more room for a kick.',
      },
    ],
  },
  {
    id: 'k2-la-rock-overdrive-bass',
    name: 'Overdriven Rave Bass',
    ref: 'A huge, saturated bass riff turned up until it breaks, as on Vitalic’s "La Rock 01"',
    artist: 'Vitalic',
    tags: ['bass', 'electro', 'rave', '00s'],
    level: 3,
    blurb: 'A huge, saturated bass riff that sounds like a synth turned up until it breaks.',
    how: 'The feedback cable from SIGNAL OUT into EXT SIGNAL IN overdrives the filters. FILTER 2 and a high-pass peak give it a nasal, fuzzy edge, and a slow envelope 2 decay gives every note a long, bright snarl. This describes the style of playing, not the exact sound on the record.',
    bpm: 130,
    riff: [
      [0, 40, 0.7],
      [1, 40, 0.2],
      [1.5, 43, 0.4],
      [2, 45, 0.7],
      [3, 43, 0.4],
      [3.5, 40, 0.4],
      [4, 40, 0.7],
      [5, 40, 0.2],
      [5.5, 43, 0.4],
      [6, 47, 0.7],
      [7, 45, 0.9],
    ],
    steps: [
      {
        title: 'Saw and square',
        module: 'osc',
        why: 'A sawtooth and a square at the same pitch: plenty to drive.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '16',
          'vco2.wave': 'sq',
          'vco2.scale': '8',
          'vco2.pitch': 0.06,
          'mix.vco1': 7,
          'mix.vco2': 6,
        },
        listen: 'a bright, chunky tone.',
      },
      {
        title: 'A nasal filter',
        module: 'filter',
        why: 'The high-pass peak gives the fuzz its honk; the low-pass opens on each note. EG2/EXT (LPF mod) 4.',
        set: {
          'lpf.type': '2',
          'lpf.cutoff': 4.6,
          'lpf.peak': 4,
          'lpmod.eg2': 4,
          'hpf.cutoff': 2.6,
          'hpf.peak': 5,
        },
        listen: 'a honking, mid-heavy bass.',
      },
      {
        title: 'A long snarl',
        module: 'env',
        why: 'Envelope 2 decays slowly, so the brightness lasts the length of the note.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 1.5,
          'eg2.decay': 5.5,
          'eg2.sustain': 5,
          'eg2.release': 2,
          'out.volume': 7,
        },
        notes: {
          'eg2.hold': 'a moment at full before the fall.',
        },
        listen: 'every note snarls for its whole length.',
      },
      {
        title: 'Overdrive by feedback',
        module: 'patch',
        why: 'The output goes back into the filters and drives them. Cable SIGNAL OUT → EXT SIGNAL IN.',
        cables: [['j.signalOut', 'j.extIn']],
        listen: 'a saturated, fuzzy riff. VOLUME now sets the drive as well as the level.',
      },
    ],
    context: {
      'hpf.peak': 'In this sound: the honk in the fuzz.',
      'eg2.hold': 'In this sound: keeps each note at full brightness a moment before it falls.',
    },
    tweaks: [
      {
        id: 'hpf.peak',
        try: 'Lower to 1',
        hear: 'A rounder, heavier fuzz.',
      },
      {
        id: 'out.volume',
        try: 'Lower to 5',
        hear: 'Less drive: a cleaner, punchier bass.',
      },
    ],
  },
  {
    id: 'k2-wormhole-reese-bass',
    name: 'Neurofunk Reese Bass',
    ref: 'Two detuned saws churning against each other, the Reese bass Ed Rush & Optical rode on "Wormhole"',
    artist: 'Ed Rush & Optical',
    tags: ['bass', 'drum and bass', 'neurofunk', '90s'],
    level: 2,
    blurb:
      'A long, churning bass of two detuned sawtooths, its filter breathing slowly under a drum-and-bass beat.',
    how: 'Two sawtooths a fraction of a semitone apart phase against each other, which is the Reese sound. The low-pass takes off the fizz, and a slow triangle from the modulation generator moves it so the bass breathes. This describes the style of playing, not the exact sound on the record.',
    bpm: 172,
    riff: [
      [0, 46, 3.8],
      [4, 46, 1.4],
      [5.5, 49, 0.4],
      [6, 48, 1.9],
    ],
    steps: [
      {
        title: 'Two sawtooths, detuned',
        module: 'osc',
        why: 'The slower the beat between them, the slower the churn.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '16',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0.2,
          'mix.vco1': 7,
          'mix.vco2': 7,
        },
        listen: 'a churning, phasing bass.',
      },
      {
        title: 'Round off the fizz',
        module: 'filter',
        why: 'The low-pass sits low with a little peak; the high-pass stays open for the sub. EG2/EXT (LPF mod) 0.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 4.2,
          'lpf.peak': 2.5,
          'lpmod.eg2': 0,
          'hpf.cutoff': 0,
          'hpf.peak': 0,
        },
        listen: 'a darker, heavier churn.',
      },
      {
        title: 'Let it breathe',
        module: 'lfo',
        why: 'A slow triangle opens and closes the low-pass. MG/T.EXT (LPF mod) 2.5. MG/T.EXT (HPF mod) 0. MG/T.EXT (pitch) 0.',
        set: {
          'mg.wave': 5,
          'mg.freq': 2.6,
          'lpmod.mg': 2.5,
          'hpmod.mg': 0,
          'fmod.mg': 0,
        },
        listen: 'the bass slowly brightening and darkening.',
      },
      {
        title: 'Held notes',
        module: 'env',
        why: 'Full level while held, with a short release.',
        set: {
          'eg2.attack': 0.5,
          'eg2.hold': 0,
          'eg2.decay': 4,
          'eg2.sustain': 10,
          'eg2.release': 2,
          'out.volume': 8,
        },
        listen: 'long, rolling notes.',
      },
    ],
    context: {
      'vco2.pitch': 'In this sound: the speed of the churn.',
      'mg.freq': 'In this sound: how fast the bass breathes.',
    },
    tweaks: [
      {
        id: 'vco2.pitch',
        try: 'Raise to 0.5',
        hear: 'A faster, nastier churn.',
      },
      {
        id: 'lpf.peak',
        try: 'Raise to 6',
        hear: 'A growling, vocal edge on the sweep.',
      },
    ],
  },
  {
    id: 'k2-trap-sliding-808',
    name: 'Sliding 808 Bass',
    ref: 'A deep, booming sub that drops at its start and slides between notes, a tuned 808 for trap',
    artist: 'Trap',
    tags: ['bass', 'trap', 'hip hop', '10s'],
    level: 2,
    blurb:
      'A deep, booming sub bass that slides between notes and drops in pitch at its start, like a tuned 808 kick.',
    how: 'A triangle an octave down is nearly a sine. Envelope 1 (EG1) starts each note a little sharp: with its attack at 0 and a short release, short notes fall back to pitch as the key lets go, and the punch is in that drop. PORTAMENTO slides from note to note, which the riff uses on its jumps.',
    bpm: 70,
    riff: [
      [0, 36, 0.9],
      [1, 36, 0.4],
      [1.5, 43, 0.4],
      [2, 41, 1.4],
      [3.5, 39, 0.4],
    ],
    steps: [
      {
        title: 'A near-sine',
        module: 'osc',
        why: 'A triangle low down is soft and round, nearly a sine.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '16',
          'mix.vco1': 9,
          'mix.vco2': 0,
        },
        listen: 'a deep, round boom.',
      },
      {
        title: 'Warm it a little',
        module: 'filter',
        why: 'The low-pass takes off the last of the triangle’s edge. EG2/EXT (LPF mod) 0.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 4.5,
          'lpf.peak': 0,
          'lpmod.eg2': 0,
          'hpf.cutoff': 0,
          'hpf.peak': 0,
        },
        listen: 'pure sub, with no buzz.',
      },
      {
        title: 'A slide between notes',
        module: 'glide',
        why: 'Portamento slides every note from the one before.',
        set: {
          'porta.time': 2.5,
        },
        notes: {
          'porta.time': 'short enough that the notes still land on the beat.',
        },
        listen: 'the jumps in the riff become swoops.',
      },
      {
        title: 'A long boom',
        module: 'env',
        why: 'Envelope 2 holds each note full and lets it ring after the key.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 6,
          'eg2.sustain': 9,
          'eg2.release': 4.5,
          'out.volume': 9,
        },
        listen: 'notes that boom and hang.',
      },
    ],
    context: {
      'porta.time': 'In this sound: the slide. Above 4 it drags behind the beat.',
      'eg2.release': 'In this sound: how long the boom hangs.',
    },
    tweaks: [
      {
        id: 'porta.time',
        try: 'Lower to 0',
        hear: 'Clean steps between notes, no slides.',
      },
      {
        id: 'lpf.cutoff',
        try: 'Raise to 7',
        hear: 'More of the triangle’s edge: the bass cuts through on small speakers.',
      },
    ],
  },
  {
    id: 'k2-hi-nrg-octave-bass',
    name: 'Hi-NRG Octave Bass',
    ref: 'Bobby Orlando’s Hi-NRG on "She Has a Way": a bright, plucky bass leaping an octave every eighth note',
    artist: 'Bobby Orlando',
    tags: ['bass', 'hi-nrg', 'disco', '80s'],
    level: 1,
    blurb:
      'A bouncing bass that jumps up and down an octave on every eighth note, bright and plucky.',
    how: 'A sawtooth plucked by envelope 2 through a slightly resonant low-pass. The octave jumps are the whole riff: the low note on the beat, the high note off it. This describes the style of playing, not the exact sound on the record.',
    bpm: 128,
    riff: [
      [0, 36, 0.4],
      [0.5, 48, 0.4],
      [1, 36, 0.4],
      [1.5, 48, 0.4],
      [2, 41, 0.4],
      [2.5, 53, 0.4],
      [3, 43, 0.4],
      [3.5, 55, 0.4],
    ],
    steps: [
      {
        title: 'A sawtooth',
        module: 'osc',
        why: 'One bright oscillator is enough.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '16',
          'mix.vco1': 8,
          'mix.vco2': 0,
        },
        listen: 'a bright buzz.',
      },
      {
        title: 'A plucked filter',
        module: 'filter',
        why: 'Envelope 2 opens the low-pass at the start of each note. EG2/EXT (LPF mod) 4.5.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 4,
          'lpf.peak': 3,
          'lpmod.eg2': 4.5,
          'hpf.cutoff': 0.5,
          'hpf.peak': 0,
        },
        listen: 'a dark tone that will pluck.',
      },
      {
        title: 'A short pluck',
        module: 'env',
        why: 'A short decay and low sustain give each eighth its own pluck.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4,
          'eg2.sustain': 3,
          'eg2.release': 2,
          'out.volume': 8,
        },
        listen: 'a bouncing, plucked octave bass.',
      },
    ],
    context: {
      'lpmod.eg2': 'In this sound: how bright each pluck is.',
    },
    tweaks: [
      {
        id: 'lpf.peak',
        try: 'Raise to 6',
        hear: 'A squelchier, more electronic pluck.',
      },
      {
        id: 'eg2.decay',
        try: 'Lower to 3',
        hear: 'Shorter, tighter plucks.',
      },
    ],
  },
  {
    id: 'k2-i-luv-u-square-bass',
    name: 'Grime Square Bass',
    ref: 'A raw, hollow square bass hitting in stark, syncopated bursts, as in Dizzee Rascal’s "I Luv U"',
    artist: 'Dizzee Rascal',
    tags: ['bass', 'grime', 'uk', '00s'],
    level: 2,
    blurb: 'A raw, hollow square-wave bass with a nasty edge, hitting in stark, syncopated bursts.',
    how: 'A square from Oscillator 2 and a pulse from Oscillator 1 at the same pitch, with the high-pass peak giving it a cheap, nasty bite. Short notes and gaps are the riff: grime basses are as much rhythm as tone. This describes the style of playing, not the exact sound on the record.',
    bpm: 140,
    riff: [
      [0, 38, 0.6],
      [0.75, 38, 0.2],
      [1.5, 41, 0.4],
      [2, 38, 0.6],
      [3, 36, 0.3],
      [3.5, 37, 0.4],
    ],
    steps: [
      {
        title: 'Square and pulse',
        module: 'osc',
        why: 'Hollow, video-game tones.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 0,
          'vco1.scale': '16',
          'vco2.wave': 'sq',
          'vco2.scale': '8',
          'vco2.pitch': 0,
          'mix.vco1': 6,
          'mix.vco2': 6,
        },
        notes: {
          'vco1.pw': 'a hollow square.',
        },
        listen: 'a hollow, reedy bass.',
      },
      {
        title: 'A nasty edge',
        module: 'filter',
        why: 'The high-pass peak rings above the fundamental; the low-pass stays open. EG2/EXT (LPF mod) 1.',
        set: {
          'lpf.type': '2',
          'lpf.cutoff': 6.5,
          'lpf.peak': 2,
          'lpmod.eg2': 1,
          'hpf.cutoff': 3,
          'hpf.peak': 6,
        },
        listen: 'the square turns harsh and nasal.',
      },
      {
        title: 'Bursts',
        module: 'env',
        why: 'Full while held, cut off fast.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4,
          'eg2.sustain': 9,
          'eg2.release': 1,
          'out.volume': 8,
        },
        listen: 'hard-edged bursts with silence between.',
      },
    ],
    context: {
      'hpf.peak': 'In this sound: the nastiness. Past 8 it whistles.',
    },
    tweaks: [
      {
        id: 'hpf.cutoff',
        try: 'Lower to 1',
        hear: 'More weight, less bite: closer to a sub bass.',
      },
      {
        id: 'vco1.pw',
        try: 'Turn to 7',
        hear: 'A thinner, buzzier pulse under the square.',
      },
    ],
  },
  {
    id: 'k2-chicago-deep-house-bass',
    name: 'Deep Chicago Bass',
    ref: 'A warm, round house bass with a soft pluck and a gentle bounce, like Legowelt’s "Disco Rout"',
    artist: 'Legowelt',
    tags: ['bass', 'deep house', 'chicago', '00s'],
    level: 1,
    blurb: 'A warm, round house bass with a soft pluck and a gentle bounce.',
    how: 'A triangle and a sawtooth an octave apart, the saw kept low. The low-pass is mostly closed, and envelope 2 just lets a little brightness in on each note. This describes the style of playing, not the exact sound on the record.',
    bpm: 122,
    riff: [
      [0, 48, 0.7],
      [1, 48, 0.2],
      [1.5, 51, 0.4],
      [2, 53, 0.7],
      [3, 55, 0.4],
      [3.5, 53, 0.4],
      [4, 48, 0.7],
      [5, 48, 0.2],
      [5.5, 51, 0.4],
      [6, 46, 0.9],
      [7, 48, 0.9],
    ],
    steps: [
      {
        title: 'Triangle and a little saw',
        module: 'osc',
        why: 'The triangle is the body; the saw an octave up gives the note a face.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '16',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0,
          'mix.vco1': 9,
          'mix.vco2': 3,
        },
        listen: 'a round bass with a soft buzz on top.',
      },
      {
        title: 'Mostly closed',
        module: 'filter',
        why: 'Only a little of the saw gets through, and only at the start of each note. EG2/EXT (LPF mod) 3.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 3.6,
          'lpf.peak': 2,
          'lpmod.eg2': 3,
          'hpf.cutoff': 0,
          'hpf.peak': 0,
        },
        listen: 'a warm, soft pluck.',
      },
      {
        title: 'A gentle bounce',
        module: 'env',
        why: 'A medium decay with some sustain keeps the notes round.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4.6,
          'eg2.sustain': 6,
          'eg2.release': 2.5,
          'out.volume': 8.5,
        },
        listen: 'a bouncing, warm groove.',
      },
    ],
    context: {
      'mix.vco2': 'In this sound: how much face the bass has. At 0 it is a pure sub.',
    },
    tweaks: [
      {
        id: 'lpf.peak',
        try: 'Raise to 5',
        hear: 'A rubbery, acid-tinged bounce.',
      },
    ],
  },
  {
    id: 'k2-metal-fingers-scream-lead',
    name: 'Screaming High-Pass Lead',
    ref: 'Both filters peaking at once so the lead shrieks and whistles, as in Add N to (X)’s "Metal Fingers in My Body"',
    artist: 'Add N to (X)',
    tags: ['lead', 'electronic', 'noise', '90s'],
    level: 2,
    blurb:
      'A wild, screaming lead with both filters peaking at once, so it shrieks and whistles over a pounding riff.',
    how: 'Both PEAK knobs high, with the high-pass and low-pass cutoffs close together, leaves a narrow band that rings hard. FILTER 2 distorts it. The modulation generator sweeps both cutoffs so the scream moves. This describes the style of playing, not the exact sound on the record.',
    bpm: 120,
    riff: [
      [0, 57, 0.4],
      [0.5, 57, 0.4],
      [1, 60, 0.9],
      [2, 57, 0.4],
      [2.5, 55, 0.4],
      [3, 57, 0.9],
      [4, 57, 0.4],
      [4.5, 57, 0.4],
      [5, 62, 0.9],
      [6, 60, 0.4],
      [6.5, 57, 0.4],
      [7, 55, 0.9],
    ],
    steps: [
      {
        title: 'A buzzing pair',
        module: 'osc',
        why: 'A pulse and a sawtooth at the same pitch.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 6,
          'vco1.scale': '8',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0.1,
          'mix.vco1': 7,
          'mix.vco2': 6,
        },
        listen: 'a thin, harsh buzz.',
      },
      {
        title: 'Both filters peaking',
        module: 'filter',
        why: 'The two cutoffs close together leave a narrow band; both peaks make it scream. EG2/EXT (LPF mod) 2.',
        set: {
          'lpf.type': '2',
          'hpf.cutoff': 5.5,
          'hpf.peak': 7,
          'lpf.cutoff': 6.4,
          'lpf.peak': 7.5,
          'lpmod.eg2': 2,
        },
        listen: 'a shrill, ringing scream.',
      },
      {
        title: 'Move the scream',
        module: 'lfo',
        why: 'A slow triangle sweeps both cutoffs together. MG/T.EXT (HPF mod) 2.5. MG/T.EXT (LPF mod) 2.5. MG/T.EXT (pitch) 0.',
        set: {
          'mg.wave': 5,
          'mg.freq': 4.5,
          'hpmod.mg': 2.5,
          'lpmod.mg': 2.5,
          'fmod.mg': 0,
        },
        listen: 'the scream wailing up and down.',
      },
      {
        title: 'Held notes',
        module: 'env',
        why: 'Full while held.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4,
          'eg2.sustain': 9,
          'eg2.release': 2,
          'out.volume': 6.5,
        },
        notes: {
          'out.volume': 'the peaks are loud: keep it down.',
        },
        listen: 'a pounding, wailing riff.',
      },
    ],
    context: {
      'hpf.peak': 'In this sound: half of the scream.',
      'lpf.peak': 'In this sound: the other half. Past 8 the filter sings on its own.',
    },
    tweaks: [
      {
        id: 'hpf.cutoff',
        try: 'Lower to 3',
        hear: 'A wider band: a fatter, less shrill lead.',
      },
      {
        id: 'mg.freq',
        try: 'Raise to 7',
        hear: 'A fast, frantic wobble.',
      },
    ],
  },
  {
    id: 'k2-come-on-lets-go-wobble-lead',
    name: 'Wobbly Library-Music Lead',
    ref: 'A seasick square lead with a too-slow, too-deep vibrato, as on Broadcast’s "Come On Let’s Go"',
    artist: 'Broadcast',
    tags: ['lead', 'indie', 'retro', '00s'],
    level: 1,
    blurb:
      'A soft, slightly seasick square lead with a slow vibrato, like an old library-music record.',
    how: 'A square through a warm low-pass, with a slow, wide vibrato from the modulation generator. The wobble is a little too slow and too deep to be polite, which is the charm. This describes the style of playing, not the exact sound on the record.',
    bpm: 108,
    riff: [
      [0, 67, 0.9],
      [1, 69, 0.4],
      [1.5, 71, 0.4],
      [2, 72, 1.4],
      [3.5, 71, 0.4],
      [4, 69, 0.9],
      [5, 67, 0.4],
      [5.5, 64, 0.4],
      [6, 67, 1.9],
    ],
    steps: [
      {
        title: 'A square',
        module: 'osc',
        why: 'Oscillator 2’s square on its own: soft and hollow.',
        set: {
          'vco2.wave': 'sq',
          'vco2.scale': '8',
          'vco2.pitch': 0,
          'mix.vco1': 0,
          'mix.vco2': 8,
        },
        listen: 'a hollow, clarinet-like tone.',
      },
      {
        title: 'Warm it',
        module: 'filter',
        why: 'The low-pass rounds the square off. EG2/EXT (LPF mod) 1.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 5.4,
          'lpf.peak': 1.5,
          'lpmod.eg2': 1,
          'hpf.cutoff': 1,
          'hpf.peak': 0,
        },
        listen: 'a soft, warm square.',
      },
      {
        title: 'A seasick vibrato',
        module: 'lfo',
        why: 'Slower and deeper than a singer’s vibrato. MG/T.EXT (pitch) 1.8. MG/T.EXT (HPF mod) 0. MG/T.EXT (LPF mod) 0.',
        set: {
          'mg.wave': 5,
          'mg.freq': 4.2,
          'fmod.mg': 1.8,
          'hpmod.mg': 0,
          'lpmod.mg': 0,
        },
        listen: 'the pitch swaying slowly on every note.',
      },
      {
        title: 'Soft edges',
        module: 'env',
        why: 'A slight swell in, a gentle release.',
        set: {
          'eg2.attack': 2.5,
          'eg2.hold': 0,
          'eg2.decay': 5,
          'eg2.sustain': 9,
          'eg2.release': 4,
          'out.volume': 8,
        },
        listen: 'notes that ease in and out.',
      },
    ],
    context: {
      'fmod.mg': 'In this sound: how seasick the vibrato is. Above 3 it sounds out of tune.',
    },
    tweaks: [
      {
        id: 'mg.freq',
        try: 'Raise to 6',
        hear: 'A faster, more nervous vibrato.',
      },
    ],
  },
  {
    id: 'k2-electroclash-stiff-lead',
    name: 'Stiff Electroclash Lead',
    ref: 'Cold, deadpan, clipped notes, stiff and cheap on purpose, like Miss Kittin & The Hacker’s "Frank Sinatra"',
    artist: 'Miss Kittin & The Hacker',
    tags: ['lead', 'electroclash', 'electro', '90s'],
    level: 1,
    blurb: 'A cold, deadpan lead of short, clipped notes, deliberately stiff and cheap-sounding.',
    how: 'A narrow pulse through a mostly open filter, with a quick decay so the notes are clipped. No vibrato and no glide: the stiffness is the style. This describes the style of playing, not the exact sound on the record.',
    bpm: 126,
    riff: [
      [0, 64, 0.3],
      [0.5, 64, 0.3],
      [1, 67, 0.3],
      [1.5, 64, 0.3],
      [2, 62, 0.3],
      [2.5, 60, 0.3],
      [3, 62, 0.7],
      [4, 64, 0.3],
      [4.5, 64, 0.3],
      [5, 67, 0.3],
      [5.5, 69, 0.3],
      [6, 67, 0.3],
      [6.5, 64, 0.3],
      [7, 62, 0.7],
    ],
    steps: [
      {
        title: 'A narrow pulse',
        module: 'osc',
        why: 'Oscillator 2’s narrow pulse: thin and reedy.',
        set: {
          'vco2.wave': 'npulse',
          'vco2.scale': '8',
          'vco2.pitch': 0,
          'mix.vco1': 0,
          'mix.vco2': 8,
        },
        listen: 'a thin, nasal tone.',
      },
      {
        title: 'Mostly open',
        module: 'filter',
        why: 'Only a little rounding. EG2/EXT (LPF mod) 1.5.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 6.6,
          'lpf.peak': 1,
          'lpmod.eg2': 1.5,
          'hpf.cutoff': 1.5,
          'hpf.peak': 0,
        },
        listen: 'a bright, plain lead.',
      },
      {
        title: 'Clipped notes',
        module: 'env',
        why: 'A short decay to a low level: each note is a blip.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4.2,
          'eg2.sustain': 3,
          'eg2.release': 1.5,
          'out.volume': 8,
        },
        listen: 'a stiff, deadpan line.',
      },
    ],
    context: {
      'eg2.decay': 'In this sound: how clipped the notes are.',
    },
    tweaks: [
      {
        id: 'vco2.wave',
        try: 'Switch to Square',
        hear: 'A rounder, hollower lead.',
      },
    ],
  },
  {
    id: 'k2-turbo-killer-glide-lead',
    name: 'Synthwave Glide Lead',
    ref: 'A huge, gliding saw lead with a slight snarl for a heroic climb, Carpenter Brut’s "Turbo Killer"',
    artist: 'Carpenter Brut',
    tags: ['lead', 'synthwave', 'darksynth', '10s'],
    level: 2,
    blurb: 'A huge, gliding sawtooth lead with a slight snarl, built for a rising, heroic melody.',
    how: 'Two sawtooths an octave apart, detuned a touch, through a low-pass with some peak. Portamento glides each note into the next, and a delayed vibrato comes in on the long notes through the patch panel: the modulation generator goes through the spare VCA, opened late by envelope 1, and into TOTAL. This describes the style of playing, not the exact sound on the record.',
    bpm: 118,
    riff: [
      [0, 64, 0.9],
      [1, 67, 0.9],
      [2, 71, 1.9],
      [4, 72, 0.9],
      [5, 71, 0.9],
      [6, 67, 1.9],
    ],
    steps: [
      {
        title: 'Two sawtooths, an octave apart',
        module: 'osc',
        why: 'The upper one a little sharp, for width.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'rsaw',
          'vco2.scale': '4',
          'vco2.pitch': 0.12,
          'mix.vco1': 7,
          'mix.vco2': 5,
        },
        listen: 'a big, wide saw.',
      },
      {
        title: 'A slight snarl',
        module: 'filter',
        why: 'Some peak, and the filter opens a little on each note. EG2/EXT (LPF mod) 2.',
        set: {
          'lpf.type': '2',
          'lpf.cutoff': 6,
          'lpf.peak': 3.5,
          'lpmod.eg2': 2,
          'hpf.cutoff': 1.5,
          'hpf.peak': 0,
        },
        listen: 'a bright lead with an edge.',
      },
      {
        title: 'Glide',
        module: 'glide',
        why: 'Every note slides from the last.',
        set: {
          'porta.time': 2.5,
        },
        listen: 'the leaps in the melody swoop.',
      },
      {
        title: 'A vibrato that arrives late',
        module: 'patch',
        why: 'Three cables route the modulation generator through the spare VCA and into TOTAL, where it moves the pitch. Envelope 1 opens that VCA after a delay. Cable MG OUT (reverse saw / triangle / saw) → VCA IN. Cable EG 1 OUT → CONTROL INPUT. Cable VCA OUT → TOTAL: TOTAL now feeds every MG/T.EXT knob. MG/T.EXT (pitch) 1.5. MG/T.EXT (HPF mod) 0. MG/T.EXT (LPF mod) 0. EG1/EXT (pitch) 0.',
        set: {
          'mg.wave': 5,
          'mg.freq': 7,
          'fmod.mg': 1.5,
          'hpmod.mg': 0,
          'lpmod.mg': 0,
          'eg1.delay': 6,
          'eg1.attack': 5,
          'eg1.release': 2,
          'fmod.eg1': 0,
        },
        notes: {
          'mg.freq': 'a singer’s vibrato.',
          'hpmod.mg': 'kept at 0, so only the pitch moves.',
          'fmod.eg1': 'envelope 1 stays off the pitch directly.',
        },
        cables: [
          ['j.mgTri', 'j.vcaIn'],
          ['j.eg1Out', 'j.vcaCtrl'],
          ['j.vcaOut', 'j.total'],
        ],
        listen: 'short notes stay straight; the long ones start to wobble.',
      },
      {
        title: 'Held, with a short tail',
        module: 'env',
        why: 'Envelope 2 holds the note full.',
        set: {
          'eg2.attack': 0.5,
          'eg2.hold': 0,
          'eg2.decay': 5,
          'eg2.sustain': 9,
          'eg2.release': 3.5,
          'out.volume': 7.5,
        },
        listen: 'a soaring, heroic line.',
      },
    ],
    context: {
      'eg1.delay': 'In this sound: how long a note stays straight before the vibrato.',
      'porta.time': 'In this sound: the swoop between notes.',
    },
    tweaks: [
      {
        id: 'eg1.delay',
        try: 'Lower to 0',
        hear: 'The vibrato comes in at once, on every note.',
      },
      {
        id: 'lpf.peak',
        try: 'Raise to 6',
        hear: 'A harder, more aggressive snarl.',
      },
    ],
  },
  {
    id: 'k2-number-one-song-lead',
    name: 'Falsetto Disco Lead',
    ref: 'A bright, singing lead climbing over a pulsing disco line, as on Sparks’ "The Number One Song in Heaven"',
    artist: 'Sparks',
    tags: ['lead', 'disco', 'synth-pop', '70s'],
    level: 2,
    blurb:
      'A bright, singing lead that climbs high over a pulsing disco line, with a quick vibrato and a little glide.',
    how: 'A pulse wave with its width set narrow, a band from both filters that keeps it bright but not fizzy, and a quick vibrato. A touch of portamento makes the high melody sound sung. This describes the style of playing, not the exact sound on the record.',
    bpm: 124,
    riff: [
      [0, 72, 0.9],
      [1, 74, 0.4],
      [1.5, 76, 1.4],
      [3, 74, 0.9],
      [4, 72, 0.4],
      [4.5, 71, 0.4],
      [5, 69, 1.4],
      [6.5, 71, 0.4],
      [7, 72, 0.9],
    ],
    steps: [
      {
        title: 'A narrow pulse',
        module: 'osc',
        why: 'Oscillator 1 as a pulse, a little narrow.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 7,
          'vco1.scale': '8',
          'mix.vco1': 8,
          'mix.vco2': 0,
        },
        listen: 'a thin, reedy tone.',
      },
      {
        title: 'A singing band',
        module: 'filter',
        why: 'The high-pass takes away the low body and the low-pass the fizz, leaving a vocal band. EG2/EXT (LPF mod) 0.',
        set: {
          'lpf.type': '1',
          'hpf.cutoff': 4,
          'hpf.peak': 3,
          'lpf.cutoff': 7,
          'lpf.peak': 2,
          'lpmod.eg2': 0,
        },
        listen: 'a bright, nasal, singing lead.',
      },
      {
        title: 'Vibrato and glide',
        module: 'lfo',
        why: 'A shallow vibrato and a small glide make it sound sung. MG/T.EXT (pitch) 1. MG/T.EXT (HPF mod) 0. MG/T.EXT (LPF mod) 0.',
        set: {
          'mg.wave': 5,
          'mg.freq': 7,
          'fmod.mg': 1,
          'hpmod.mg': 0,
          'lpmod.mg': 0,
          'porta.time': 1.5,
        },
        listen: 'a falsetto-like warble and small slides.',
      },
      {
        title: 'Held',
        module: 'env',
        why: 'Full while held.',
        set: {
          'eg2.attack': 0.5,
          'eg2.hold': 0,
          'eg2.decay': 4,
          'eg2.sustain': 9,
          'eg2.release': 3,
          'out.volume': 7.5,
        },
        listen: 'a soaring, high melody.',
      },
    ],
    context: {
      'hpf.cutoff': 'In this sound: how thin and vocal the lead is.',
    },
    tweaks: [
      {
        id: 'hpf.cutoff',
        try: 'Lower to 1',
        hear: 'A fuller, rounder lead with its body back.',
      },
    ],
  },
  {
    id: 'k2-1950s-saucer-theremin',
    name: 'Flying-Saucer Theremin',
    ref: 'An eerie, gliding tone whose deep vibrato arrives late: the theremin of 1950s science-fiction films',
    artist: '1950s science-fiction films',
    tags: ['lead', 'sci-fi', 'retro', 'soundtrack'],
    level: 3,
    blurb:
      'An eerie, gliding triangle with a deep vibrato that only comes in once the note is held, like a theremin.',
    how: 'A theremin is a pure, sliding tone with a player’s hand adding vibrato. A triangle through a soft low-pass is close to that tone; a long portamento gives the slides. The vibrato is routed through the spare VCA, which envelope 1 opens after a delay, and into TOTAL, so each note starts still and starts to waver.',
    bpm: 66,
    riff: [
      [0, 67, 1.9],
      [2, 74, 1.9],
      [4, 72, 0.9],
      [5, 70, 0.9],
      [6, 67, 1.9],
    ],
    steps: [
      {
        title: 'A soft triangle',
        module: 'osc',
        why: 'Almost a sine.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '8',
          'mix.vco1': 9,
          'mix.vco2': 0,
        },
        listen: 'a pure, soft tone.',
      },
      {
        title: 'Round it off',
        module: 'filter',
        why: 'The low-pass removes the last of the edge. EG2/EXT (LPF mod) 0.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 5.6,
          'lpf.peak': 0,
          'lpmod.eg2': 0,
          'hpf.cutoff': 1.5,
          'hpf.peak': 0,
        },
        listen: 'an eerie, hollow whistle.',
      },
      {
        title: 'Long slides',
        module: 'glide',
        why: 'The hand moving through the air.',
        set: {
          'porta.time': 4.5,
        },
        listen: 'each note slides slowly from the last.',
      },
      {
        title: 'A late, deep vibrato',
        module: 'patch',
        why: 'The modulation generator goes into the spare VCA; envelope 1 opens that VCA after a delay; its output feeds TOTAL. Cable MG OUT (reverse saw / triangle / saw) → VCA IN. Cable EG 1 OUT → CONTROL INPUT. Cable VCA OUT → TOTAL. MG/T.EXT (pitch) 2.5. MG/T.EXT (HPF mod) 0. MG/T.EXT (LPF mod) 0. EG1/EXT (pitch) 0.',
        set: {
          'mg.wave': 5,
          'mg.freq': 6.5,
          'fmod.mg': 2.5,
          'hpmod.mg': 0,
          'lpmod.mg': 0,
          'eg1.delay': 6.5,
          'eg1.attack': 6.5,
          'eg1.release': 4,
          'fmod.eg1': 0,
        },
        notes: {
          'fmod.mg': 'deep.',
        },
        cables: [
          ['j.mgTri', 'j.vcaIn'],
          ['j.eg1Out', 'j.vcaCtrl'],
          ['j.vcaOut', 'j.total'],
        ],
        listen: 'each long note starts still and begins to waver.',
      },
      {
        title: 'Fade in and out',
        module: 'env',
        why: 'A soft swell and a slow fade, like a hand approaching and leaving.',
        set: {
          'eg2.attack': 4,
          'eg2.hold': 0,
          'eg2.decay': 5,
          'eg2.sustain': 10,
          'eg2.release': 5,
          'out.volume': 8,
        },
        listen: 'a ghostly, sliding melody.',
      },
    ],
    context: {
      'porta.time': 'In this sound: the theremin’s slide.',
      'fmod.mg': 'In this sound: how deep the vibrato gets once it arrives.',
    },
    tweaks: [
      {
        id: 'porta.time',
        try: 'Raise to 6',
        hear: 'Slower, more wailing slides.',
      },
      {
        id: 'eg1.delay',
        try: 'Lower to 2',
        hear: 'The vibrato arrives almost at once.',
      },
    ],
  },
  {
    id: 'k2-zombie-zombie-road-lead',
    name: 'Night-Drive Lead',
    ref: 'A dark, minor lead pulsing through a resonant filter, Zombie Zombie’s horror-score krautrock',
    artist: 'Zombie Zombie',
    tags: ['lead', 'krautrock', 'horror', '00s'],
    level: 2,
    blurb:
      'A dark, repeating lead with a pulsing filter, like a horror-film score played by a krautrock band.',
    how: 'A sawtooth through a resonant low-pass that the modulation generator’s square output opens and closes in time, so each held note pulses. The melody is a slow, minor figure over that pulse.',
    bpm: 120,
    riff: [
      [0, 57, 1.9],
      [2, 60, 1.9],
      [4, 59, 1.9],
      [6, 55, 1.9],
    ],
    steps: [
      {
        title: 'A sawtooth',
        module: 'osc',
        why: 'One sawtooth, a little bright.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'mix.vco1': 8,
          'mix.vco2': 0,
        },
        listen: 'a bright buzz.',
      },
      {
        title: 'A ringing filter',
        module: 'filter',
        why: 'Peak up, cutoff in the middle. EG2/EXT (LPF mod) 0.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 4.8,
          'lpf.peak': 5.5,
          'lpmod.eg2': 0,
          'hpf.cutoff': 1,
          'hpf.peak': 0,
        },
        listen: 'a dark, vocal tone.',
      },
      {
        title: 'Pulse the filter',
        module: 'patch',
        why: 'The MG’s pulse output is a square that never goes below zero. Patched to the low-pass CUTOFF FREQ jack, it replaces envelope 2 at the EG2/EXT knob and opens the filter in time. Cable MG OUT (pulse) → CUTOFF FREQ (low-pass). EG2/EXT (LPF mod) 4.',
        set: {
          'mg.wave': 5,
          'mg.freq': 6.85,
          'lpmod.eg2': 4,
        },
        notes: {
          'mg.wave': 'square at the pulse output.',
          'mg.freq': 'about eighth notes at this tempo.',
          'lpmod.eg2': 'now the depth of the pulse.',
        },
        cables: [['j.mgPulse', 'j.cutoffLp']],
        listen: 'every held note pulsing in eighths.',
      },
      {
        title: 'Held notes',
        module: 'env',
        why: 'Envelope 2 now only shapes the loudness.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4,
          'eg2.sustain': 9,
          'eg2.release': 2.5,
          'out.volume': 7.5,
        },
        listen: 'a dark, pulsing melody.',
      },
    ],
    context: {
      'mg.freq': 'In this sound: the speed of the pulse.',
    },
    tweaks: [
      {
        id: 'mg.wave',
        try: 'Turn to 8',
        hear: 'A narrower pulse: shorter, stabbier flashes of brightness.',
      },
    ],
  },
  {
    id: 'k2-northern-wasteland-ostinato',
    name: 'Berlin-School Ostinato',
    ref: 'Michael Hoenig’s Berlin-School sequencing: rippling sixteenths whose filter rises and falls like a tide',
    artist: 'Michael Hoenig',
    tags: ['seq', 'berlin school', 'ambient', '70s'],
    level: 2,
    blurb:
      'A rippling sixteenth-note sequence whose filter opens and closes over many bars, slow as a tide.',
    how: 'A pulse wave through a resonant low-pass, each note plucked by envelope 2. A very slow triangle from the modulation generator moves the cutoff over about seven seconds, so the sequence keeps changing colour while the notes stay the same.',
    bpm: 120,
    riff: [
      [0, 48, 0.2],
      [0.25, 55, 0.2],
      [0.5, 60, 0.2],
      [0.75, 63, 0.2],
      [1, 48, 0.2],
      [1.25, 55, 0.2],
      [1.5, 60, 0.2],
      [1.75, 62, 0.2],
      [2, 48, 0.2],
      [2.25, 55, 0.2],
      [2.5, 58, 0.2],
      [2.75, 63, 0.2],
      [3, 48, 0.2],
      [3.25, 55, 0.2],
      [3.5, 60, 0.2],
      [3.75, 67, 0.2],
    ],
    steps: [
      {
        title: 'A pulse',
        module: 'osc',
        why: 'A slightly narrow pulse has plenty for a resonant filter to pick out.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 4,
          'vco1.scale': '8',
          'mix.vco1': 8,
          'mix.vco2': 0,
        },
        listen: 'a hollow, reedy tone.',
      },
      {
        title: 'A resonant pluck',
        module: 'filter',
        why: 'Envelope 2 flicks the low-pass open on every sixteenth. EG2/EXT (LPF mod) 3.5.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 4.2,
          'lpf.peak': 6,
          'lpmod.eg2': 3.5,
          'hpf.cutoff': 1.5,
          'hpf.peak': 0,
        },
        listen: 'a ringing, liquid pluck on each note.',
      },
      {
        title: 'Short notes',
        module: 'env',
        why: 'A quick decay with nothing held.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4,
          'eg2.sustain': 0,
          'eg2.release': 2,
          'out.volume': 8.5,
        },
        listen: 'each note a short drop.',
      },
      {
        title: 'A tide on the filter',
        module: 'lfo',
        why: 'A very slow triangle from the modulation generator (MG) sweeps the low-pass. MG/T.EXT (LPF mod) 4.5. MG/T.EXT (HPF mod) 0. MG/T.EXT (pitch) 0.',
        set: {
          'mg.wave': 5,
          'mg.freq': 0.6,
          'lpmod.mg': 4.5,
          'hpmod.mg': 0,
          'fmod.mg': 0,
        },
        notes: {
          'mg.freq': 'one sweep every seven seconds or so.',
        },
        listen: 'the sequence slowly brightening, then sinking back.',
      },
    ],
    context: {
      'mg.freq': 'In this sound: the length of the tide.',
      'lpf.peak': 'In this sound: how liquid each pluck is.',
    },
    tweaks: [
      {
        id: 'mg.freq',
        try: 'Raise to 3',
        hear: 'A sweep every couple of seconds: livelier, less hypnotic.',
      },
      {
        id: 'eg2.decay',
        try: 'Raise to 5',
        hear: 'Longer notes that blur into one another.',
      },
    ],
  },
  {
    id: 'k2-rainbow-dome-glass-arp',
    name: 'Glassy Meditation Arpeggio',
    ref: 'A soft, glassy arpeggio circling a chord, the meditative drift of Steve Hillage’s Rainbow Dome Musick',
    artist: 'Steve Hillage',
    tags: ['seq', 'ambient', 'gentle', 'calm', '70s'],
    level: 1,
    blurb:
      'A soft, glassy arpeggio that circles round a chord, gentle enough to listen to for an hour.',
    how: 'A triangle with a quiet square an octave above it, plucked softly by envelope 2 with a long release. The high-pass takes away the low end so the notes float. A slow, slight vibrato keeps them shimmering.',
    bpm: 92,
    riff: [
      [0, 64, 0.45],
      [0.5, 69, 0.45],
      [1, 71, 0.45],
      [1.5, 76, 0.45],
      [2, 71, 0.45],
      [2.5, 69, 0.45],
      [3, 64, 0.45],
      [3.5, 69, 0.45],
      [4, 62, 0.45],
      [4.5, 69, 0.45],
      [5, 71, 0.45],
      [5.5, 74, 0.45],
      [6, 71, 0.45],
      [6.5, 69, 0.45],
      [7, 62, 0.45],
      [7.5, 69, 0.45],
    ],
    steps: [
      {
        title: 'A triangle and a quiet square',
        module: 'osc',
        why: 'The square, an octave up and low in the mix, adds a glassy top.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '8',
          'vco2.wave': 'sq',
          'vco2.scale': '4',
          'vco2.pitch': 0.05,
          'mix.vco1': 8,
          'mix.vco2': 2.5,
        },
        listen: 'a soft, bell-like tone.',
      },
      {
        title: 'Float it',
        module: 'filter',
        why: 'The high-pass trims the bottom; the low-pass rounds the top. EG2/EXT (LPF mod) 1.5.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 6.2,
          'lpf.peak': 1,
          'lpmod.eg2': 1.5,
          'hpf.cutoff': 3,
          'hpf.peak': 1,
        },
        listen: 'a light, airy tone.',
      },
      {
        title: 'Soft plucks',
        module: 'env',
        why: 'A short swell in and a long decay.',
        set: {
          'eg2.attack': 1.5,
          'eg2.hold': 0,
          'eg2.decay': 6,
          'eg2.sustain': 3,
          'eg2.release': 5,
          'out.volume': 8,
        },
        listen: 'gentle notes that ring into each other.',
      },
      {
        title: 'A slight shimmer',
        module: 'lfo',
        why: 'A small, slow vibrato. MG/T.EXT (pitch) 1.2. MG/T.EXT (HPF mod) 0. MG/T.EXT (LPF mod) 0.',
        set: {
          'mg.wave': 5,
          'mg.freq': 5,
          'fmod.mg': 1.2,
          'hpmod.mg': 0,
          'lpmod.mg': 0,
        },
        notes: {
          'mg.freq': 'about one and a half wobbles a second.',
        },
        listen: 'the notes shimmering softly.',
      },
    ],
    context: {
      'hpf.cutoff':
        'In this sound: how much the notes float. Lower it for a warmer, fuller arpeggio.',
    },
    tweaks: [
      {
        id: 'mix.vco2',
        try: 'Raise to 5',
        hear: 'More glass on top, like a celesta.',
      },
      {
        id: 'eg2.release',
        try: 'Lower to 2',
        hear: 'Drier, more separate notes.',
      },
    ],
  },
  {
    id: 'k2-harmonia-motorik-seq',
    name: 'Motorik Sequence',
    ref: 'A bright, steady eighth-note figure with an open fifth, driving on like Harmonia’s "Deluxe (Immer Wieder)"',
    artist: 'Harmonia',
    tags: ['seq', 'krautrock', 'motorik', '70s'],
    level: 1,
    blurb: 'A bright, steady eighth-note figure that drives forward like a car on an empty road.',
    how: 'A sawtooth and a square a fifth above it, short and bright, repeating a simple major figure. The fifth gives each note the open, organ-like sound of early German electronic rock. This describes the style of playing, not the exact sound on the record.',
    bpm: 132,
    riff: [
      [0, 50, 0.4],
      [0.5, 57, 0.4],
      [1, 62, 0.4],
      [1.5, 57, 0.4],
      [2, 50, 0.4],
      [2.5, 57, 0.4],
      [3, 64, 0.4],
      [3.5, 57, 0.4],
      [4, 48, 0.4],
      [4.5, 55, 0.4],
      [5, 60, 0.4],
      [5.5, 55, 0.4],
      [6, 48, 0.4],
      [6.5, 55, 0.4],
      [7, 62, 0.4],
      [7.5, 55, 0.4],
    ],
    steps: [
      {
        title: 'A sawtooth and a fifth',
        module: 'osc',
        why: 'Oscillator 2 a fifth above Oscillator 1.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'sq',
          'vco2.scale': '8',
          'vco2.pitch': 2.92,
          'mix.vco1': 7,
          'mix.vco2': 5,
        },
        notes: {
          'vco2.pitch': 'seven semitones up: a fifth.',
        },
        listen: 'an open, two-note tone on every key.',
      },
      {
        title: 'Bright, with a little bite',
        module: 'filter',
        why: 'Mostly open, with a short flick from envelope 2. EG2/EXT (LPF mod) 2.5.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 5.6,
          'lpf.peak': 2,
          'lpmod.eg2': 2.5,
          'hpf.cutoff': 1.5,
          'hpf.peak': 0,
        },
        listen: 'a bright tone with a small click on each note.',
      },
      {
        title: 'Steady eighths',
        module: 'env',
        why: 'Short, even notes.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4.5,
          'eg2.sustain': 4,
          'eg2.release': 2,
          'out.volume': 7.5,
        },
        listen: 'a steady, driving figure.',
      },
    ],
    context: {
      'vco2.pitch': 'In this sound: the fifth above every note. Try 2.08 for a fourth.',
    },
    tweaks: [
      {
        id: 'vco2.pitch',
        try: 'Turn to 0',
        hear: 'A plain unison: the figure loses its open, organ-like colour.',
      },
    ],
  },
  {
    id: 'k2-flaming-june-trance-gate',
    name: 'Trance-Gate Fifth',
    ref: 'BT’s "Flaming June" trance gate: a held fifth chopped into shimmering sixteenths',
    artist: 'BT',
    tags: ['seq', 'trance', 'gated', '90s'],
    level: 3,
    blurb:
      'A held fifth chopped into rapid sixteenths by the modulation generator, the shimmering gate of 90s trance.',
    how: 'The modulation generator’s pulse output, patched into TRIG IN, takes over from the keyboard as the trigger for both envelopes. Each pulse fires envelope 2, so a held note is chopped into a run of short notes at the MG’s rate. The two oscillators a fifth apart make each chop a power chord.',
    bpm: 136,
    riff: [
      [0, 57, 3.9],
      [4, 53, 3.9],
      [8, 55, 3.9],
      [12, 52, 3.9],
    ],
    steps: [
      {
        title: 'A fifth',
        module: 'osc',
        why: 'Two sawtooths, the second a fifth up.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 2.95,
          'mix.vco1': 7,
          'mix.vco2': 6,
        },
        notes: {
          'vco2.pitch': 'a fifth, a hair wide so it shimmers.',
        },
        listen: 'a bright, open chord.',
      },
      {
        title: 'A bright filter',
        module: 'filter',
        why: 'Opened a little on each chop. EG2/EXT (LPF mod) 3.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 5.4,
          'lpf.peak': 3,
          'lpmod.eg2': 3,
          'hpf.cutoff': 2,
          'hpf.peak': 0,
        },
        listen: 'a bright chord with a pluck.',
      },
      {
        title: 'Short chops',
        module: 'env',
        why: 'Envelope 2 falls fast to nothing, so each trigger is a short stab.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 3.6,
          'eg2.sustain': 0,
          'eg2.release': 2,
          'out.volume': 8,
        },
        listen: 'one short stab at the start of each held note.',
      },
      {
        title: 'Let the MG fire the envelopes',
        module: 'patch',
        why: 'One cable makes the modulation generator’s pulse the trigger. Cable MG OUT (pulse) → TRIG IN: both envelopes now follow the MG, not the keys. MG/T.EXT (pitch) 0. MG/T.EXT (HPF mod) 0. MG/T.EXT (LPF mod) 0.',
        set: {
          'mg.wave': 5,
          'mg.freq': 8.4,
          'fmod.mg': 0,
          'hpmod.mg': 0,
          'lpmod.mg': 0,
        },
        notes: {
          'mg.wave': 'an even square at the pulse output.',
          'mg.freq': 'about sixteenth notes at this tempo.',
        },
        cables: [['j.mgPulse', 'j.trigIn']],
        listen: 'each held chord chopped into a rapid, shimmering gate.',
      },
    ],
    context: {
      'mg.freq':
        'In this sound: the speed of the gate. It runs freely, so it drifts against the beat.',
      'eg2.decay': 'In this sound: the length of each chop.',
    },
    tweaks: [
      {
        id: 'eg2.decay',
        try: 'Raise to 4.5',
        hear: 'Longer chops that almost join up.',
      },
      {
        id: 'mg.freq',
        try: 'Lower to 7.1',
        hear: 'Eighth-note chops instead of sixteenths.',
      },
    ],
  },
  {
    id: 'k2-cybernaut-sampled-staircase',
    name: 'Sampled-Triangle Staircase',
    ref: 'Tonto’s Expanding Head Band’s "Cybernaut" in miniature: a melody that climbs and falls in little steps',
    artist: 'Tonto’s Expanding Head Band',
    tags: ['seq', 'electronic', 'modular', '70s'],
    level: 3,
    blurb:
      'A melody that climbs and descends by itself in little steps, made by sampling a slow triangle.',
    how: 'The sample and hold takes a reading of whatever is at its IN jack on every tick of its own clock and holds it. Fed the modulation generator’s slow triangle instead of noise, it turns the smooth rise and fall into a staircase. Patched into FREQ, the staircase moves the pitch of both oscillators, at the depth set by the EG1/EXT knob, so a single held note plays a rising and falling run.',
    bpm: 100,
    riff: [
      [0, 55, 7.9],
      [8, 53, 7.9],
    ],
    steps: [
      {
        title: 'A soft square',
        module: 'osc',
        why: 'Oscillator 2’s square on its own.',
        set: {
          'vco2.wave': 'sq',
          'vco2.scale': '8',
          'vco2.pitch': 0,
          'mix.vco1': 0,
          'mix.vco2': 8,
        },
        listen: 'a hollow, clear note.',
      },
      {
        title: 'Pluck each step',
        module: 'filter',
        why: 'A resonant low-pass, steady. EG2/EXT (LPF mod) 0.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 5.6,
          'lpf.peak': 4,
          'lpmod.eg2': 0,
          'hpf.cutoff': 1.5,
          'hpf.peak': 0,
        },
        listen: 'a clear, slightly ringing tone.',
      },
      {
        title: 'Sample the triangle',
        module: 'patch',
        why: 'The MG’s triangle into S&H IN, and the held output into FREQ. Cable MG OUT (reverse saw / triangle / saw) → S&H IN: replaces the noise the sample and hold normally reads. Cable S&H OUT → FREQ: replaces envelope 1 at the EG1/EXT knob. MG/T.EXT (pitch) 0. MG/T.EXT (HPF mod) 0. MG/T.EXT (LPF mod) 0. EG1/EXT (pitch) 5.4.',
        set: {
          'mg.wave': 5,
          'mg.freq': 2.2,
          'fmod.mg': 0,
          'hpmod.mg': 0,
          'lpmod.mg': 0,
          'fmod.eg1': 5.4,
        },
        notes: {
          'mg.freq': 'one rise and fall every three seconds or so.',
          'fmod.mg': 'the triangle reaches the pitch only through the staircase.',
          'fmod.eg1': 'the height of the staircase: about a fifth either way.',
        },
        cables: [
          ['j.mgTri', 'j.shIn'],
          ['j.shOut', 'j.freq'],
        ],
        listen: 'a held note now climbs and falls in steps.',
      },
      {
        title: 'Held',
        module: 'env',
        why: 'The note holds; the steps do the work.',
        set: {
          'eg2.attack': 0.5,
          'eg2.hold': 0,
          'eg2.decay': 5,
          'eg2.sustain': 9,
          'eg2.release': 3,
          'out.volume': 7.5,
        },
        listen: 'a burbling, automatic melody.',
      },
    ],
    context: {
      'fmod.eg1': 'In this sound: how far the staircase climbs.',
      'mg.freq': 'In this sound: how fast it climbs and falls, and so how many steps there are.',
    },
    tweaks: [
      {
        id: 'mg.freq',
        try: 'Raise to 4',
        hear: 'Fewer, bigger steps: a quicker zig-zag.',
      },
      {
        id: 'fmod.eg1',
        try: 'Raise to 7',
        hear: 'A staircase over an octave either way.',
      },
    ],
  },
  {
    id: 'k2-martyr-minimal-wave-arp',
    name: 'Cold Minimal-Wave Arpeggio',
    ref: 'A cold, clipped minor arpeggio, the bedroom minimal synth of Oppenheimer Analysis’s "Martyr"',
    artist: 'Oppenheimer Analysis',
    tags: ['seq', 'minimal wave', 'synth-pop', '80s'],
    level: 1,
    blurb: 'A cold, clipped arpeggio in a minor key, the bedroom sound of early-80s minimal synth.',
    how: 'A thin pulse, plucked short, with a high-pass taking off the warmth. Nothing moves but the notes: the coldness comes from how plain it is. This describes the style of playing, not the exact sound on the record.',
    bpm: 118,
    riff: [
      [0, 57, 0.3],
      [0.5, 60, 0.3],
      [1, 64, 0.3],
      [1.5, 69, 0.3],
      [2, 57, 0.3],
      [2.5, 60, 0.3],
      [3, 64, 0.3],
      [3.5, 67, 0.3],
      [4, 53, 0.3],
      [4.5, 57, 0.3],
      [5, 60, 0.3],
      [5.5, 65, 0.3],
      [6, 55, 0.3],
      [6.5, 59, 0.3],
      [7, 62, 0.3],
      [7.5, 67, 0.3],
    ],
    steps: [
      {
        title: 'A thin pulse',
        module: 'osc',
        why: 'Narrow and nasal.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 7.5,
          'vco1.scale': '8',
          'mix.vco1': 8,
          'mix.vco2': 0,
        },
        listen: 'a thin, reedy tone.',
      },
      {
        title: 'Take away the warmth',
        module: 'filter',
        why: 'The high-pass removes the body. EG2/EXT (LPF mod) 1.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 6.5,
          'lpf.peak': 1,
          'lpmod.eg2': 1,
          'hpf.cutoff': 3.5,
          'hpf.peak': 2,
        },
        listen: 'a cold, small sound.',
      },
      {
        title: 'Clipped notes',
        module: 'env',
        why: 'A short decay and little sustain.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4,
          'eg2.sustain': 2,
          'eg2.release': 1.5,
          'out.volume': 8,
        },
        listen: 'a clipped, chilly arpeggio.',
      },
    ],
    context: {
      'hpf.cutoff': 'In this sound: the chill. Lower it for a warmer, rounder arpeggio.',
    },
    tweaks: [
      {
        id: 'vco1.pw',
        try: 'Turn to 2',
        hear: 'A rounder, squarer arpeggio.',
      },
    ],
  },
  {
    id: 'k2-eyen-ring-bell-seq',
    name: 'Ring-Mod Bell Sequence',
    ref: 'Delicate, chiming bells that sit just off the scale, playful and strange like Plaid’s "Eyen"',
    artist: 'Plaid',
    tags: ['seq', 'idm', 'bell', 'gentle', '90s'],
    level: 2,
    blurb:
      'A delicate, chiming sequence of bell tones that do not quite sit on the scale, playful and a little strange.',
    how: 'Oscillator 2’s RING position multiplies the two oscillators. Tuned a little over an octave apart, the product rings with clangy overtones like a small bell or a toy glockenspiel. A quick pluck from envelope 2 and a long tail make each note chime. This describes the style of playing, not the exact sound on the record.',
    bpm: 104,
    riff: [
      [0, 72, 0.4],
      [0.5, 79, 0.4],
      [1, 76, 0.9],
      [2, 74, 0.4],
      [2.5, 79, 0.4],
      [3, 72, 0.9],
      [4, 71, 0.4],
      [4.5, 76, 0.4],
      [5, 79, 0.9],
      [6, 76, 0.4],
      [6.5, 74, 0.4],
      [7, 71, 0.9],
    ],
    steps: [
      {
        title: 'A ringing product',
        module: 'osc',
        why: 'Only the ring modulation is heard: Oscillator 1’s own level is down.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '8',
          'vco2.wave': 'ring',
          'vco2.scale': '4',
          'vco2.pitch': 1.2,
          'mix.vco1': 1.5,
          'mix.vco2': 7,
        },
        notes: {
          'vco2.pitch': 'a little over an octave up: the bell’s overtone.',
          'mix.vco1': 'a little of the plain note under the bell, so it sounds in tune.',
        },
        listen: 'a clangy, chiming tone.',
      },
      {
        title: 'Soften the clang',
        module: 'filter',
        why: 'The low-pass rounds the top so the bells are sweet rather than harsh. EG2/EXT (LPF mod) 1.5.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 6.4,
          'lpf.peak': 0.5,
          'lpmod.eg2': 1.5,
          'hpf.cutoff': 2,
          'hpf.peak': 0,
        },
        listen: 'a soft, glassy chime.',
      },
      {
        title: 'A bell’s pluck',
        module: 'env',
        why: 'Struck at once, then a long fall.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 6.2,
          'eg2.sustain': 0,
          'eg2.release': 5,
          'out.volume': 8,
        },
        listen: 'a chiming, playful sequence.',
      },
    ],
    context: {
      'vco2.pitch': 'In this sound: the bell’s colour. Every setting is a different bell.',
    },
    tweaks: [
      {
        id: 'vco2.pitch',
        try: 'Try 2.9',
        hear: 'A fifth: a sweeter, more tuned bell.',
      },
      {
        id: 'mix.vco1',
        try: 'Raise to 6',
        hear: 'More of the plain note: closer to a vibraphone.',
      },
    ],
  },
  {
    id: 'k2-sun-swelling-sequence',
    name: 'Swelling Repetition',
    ref: 'One short figure repeating while its filter swells open and resets, the hypnotic build of Caribou’s "Sun"',
    artist: 'Caribou',
    tags: ['seq', 'electronic', 'psychedelic', '10s'],
    level: 2,
    blurb:
      'A hypnotic, repeating figure whose filter slowly swells open, the kind of loop a dancefloor can lose itself in.',
    how: 'A sawtooth plucked through a resonant low-pass, repeating one short figure. The modulation generator, set to a slow sawtooth, opens the cutoff gradually and drops it back once a cycle, so the loop builds and resets. This describes the style of playing, not the exact sound on the record.',
    bpm: 118,
    riff: [
      [0, 62, 0.4],
      [0.5, 62, 0.2],
      [0.75, 65, 0.2],
      [1, 69, 0.4],
      [1.5, 67, 0.4],
      [2, 62, 0.4],
      [2.5, 62, 0.2],
      [2.75, 65, 0.2],
      [3, 67, 0.4],
      [3.5, 64, 0.4],
    ],
    steps: [
      {
        title: 'A sawtooth',
        module: 'osc',
        why: 'One bright sawtooth.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'mix.vco1': 8,
          'mix.vco2': 0,
        },
        listen: 'a bright buzz.',
      },
      {
        title: 'A resonant pluck',
        module: 'filter',
        why: 'The low-pass sits low and rings. EG2/EXT (LPF mod) 3.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 3.8,
          'lpf.peak': 5.5,
          'lpmod.eg2': 3,
          'hpf.cutoff': 1.5,
          'hpf.peak': 0,
        },
        listen: 'a dark, plucked, ringing figure.',
      },
      {
        title: 'Short notes',
        module: 'env',
        why: 'A short decay, a little sustain.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4.2,
          'eg2.sustain': 2,
          'eg2.release': 2,
          'out.volume': 8.5,
        },
        listen: 'tight, dark plucks.',
      },
      {
        title: 'A slow swell',
        module: 'lfo',
        why: 'A sawtooth from the MG opens the cutoff over several bars and drops it. MG/T.EXT (LPF mod) 4. MG/T.EXT (HPF mod) 0. MG/T.EXT (pitch) 0.',
        set: {
          'mg.wave': 10,
          'mg.freq': 0.5,
          'lpmod.mg': 4,
          'hpmod.mg': 0,
          'fmod.mg': 0,
        },
        notes: {
          'mg.wave': 'a sawtooth.',
          'mg.freq': 'one cycle every eight seconds or so.',
        },
        listen: 'the loop slowly brightening, then snapping dark again.',
      },
    ],
    context: {
      'lpmod.mg': 'In this sound: how far the swell opens.',
    },
    tweaks: [
      {
        id: 'mg.wave',
        try: 'Turn to 5 for a triangle',
        hear: 'The swell rises and falls evenly instead of dropping.',
      },
    ],
  },
  {
    id: 'k2-lsd-goa-rolling-seq',
    name: 'Rolling Goa Sequence',
    ref: 'A relentless, squelching sixteenth line with both filters sweeping, as Hallucinogen’s "LSD" rolls',
    artist: 'Hallucinogen',
    tags: ['seq', 'goa trance', 'psychedelic', '90s'],
    level: 2,
    blurb:
      'A relentless, squelching sixteenth-note line with both filters sweeping, the acid engine of Goa trance.',
    how: 'A sawtooth through FILTER 2 with both PEAK knobs up. The modulation generator moves the high-pass and the low-pass at once, so the squelch twists rather than just opening and closing. Envelope 2 snaps each sixteenth. This describes the style of playing, not the exact sound on the record.',
    bpm: 145,
    riff: [
      [0, 40, 0.2],
      [0.25, 52, 0.2],
      [0.5, 40, 0.2],
      [0.75, 47, 0.2],
      [1, 40, 0.2],
      [1.25, 52, 0.2],
      [1.5, 50, 0.2],
      [1.75, 40, 0.2],
      [2, 43, 0.2],
      [2.25, 52, 0.2],
      [2.5, 40, 0.2],
      [2.75, 47, 0.2],
      [3, 40, 0.2],
      [3.25, 55, 0.2],
      [3.5, 52, 0.2],
      [3.75, 40, 0.2],
    ],
    steps: [
      {
        title: 'A sawtooth',
        module: 'osc',
        why: 'One sawtooth.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'mix.vco1': 8,
          'mix.vco2': 0,
        },
        listen: 'a bright buzz.',
      },
      {
        title: 'Two peaks',
        module: 'filter',
        why: 'FILTER 2, with both filters resonant. EG2/EXT (LPF mod) 4.',
        set: {
          'lpf.type': '2',
          'lpf.cutoff': 4.2,
          'lpf.peak': 6.5,
          'lpmod.eg2': 4,
          'hpf.cutoff': 2.5,
          'hpf.peak': 4,
        },
        listen: 'a rubbery, nasal squelch.',
      },
      {
        title: 'Snap each sixteenth',
        module: 'env',
        why: 'A short decay.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 3.6,
          'eg2.sustain': 1,
          'eg2.release': 1.5,
          'out.volume': 8,
        },
        listen: 'a squelching, rolling line.',
      },
      {
        title: 'Twist the squelch',
        module: 'lfo',
        why: 'A slow triangle moves both cutoffs together. MG/T.EXT (LPF mod) 3. MG/T.EXT (HPF mod) 2. MG/T.EXT (pitch) 0.',
        set: {
          'mg.wave': 5,
          'mg.freq': 2.6,
          'lpmod.mg': 3,
          'hpmod.mg': 2,
          'fmod.mg': 0,
        },
        notes: {
          'mg.freq': 'a sweep about every two and a half seconds.',
        },
        listen: 'the squelch twisting and rising.',
      },
    ],
    context: {
      'hpf.peak': 'In this sound: the nasal twist in the squelch.',
    },
    tweaks: [
      {
        id: 'lpf.peak',
        try: 'Raise to 8',
        hear: 'The squelch starts to scream.',
      },
    ],
  },
  {
    id: 'k2-song-to-the-siren-swell',
    name: 'Far-Off Swell',
    ref: 'A slow swell blooming out of silence and fading away, like a voice heard across water',
    artist: '1980s dream pop',
    tags: ['pad', 'ambient', 'gentle', 'soft', '80s'],
    level: 2,
    blurb:
      'A slow, haunting swell that blooms out of silence and fades away, like a voice heard across water.',
    how: 'Two sawtooths an octave apart, slightly detuned, through a low-pass kept warm. Envelope 2 takes nearly two seconds to swell in and fades over several more, so the notes rise out of nothing. The high-pass and low-pass together leave a soft band, and a slow MG on the low-pass makes it breathe.',
    bpm: 60,
    riff: [
      [0, 62, 3.6],
      [4, 65, 3.6],
      [8, 60, 3.6],
      [12, 57, 3.6],
    ],
    steps: [
      {
        title: 'Two sawtooths an octave apart',
        module: 'osc',
        why: 'Detuned slightly for a slow beat.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'rsaw',
          'vco2.scale': '4',
          'vco2.pitch': 0.08,
          'mix.vco1': 7,
          'mix.vco2': 4,
        },
        listen: 'a warm, slowly beating tone.',
      },
      {
        title: 'A soft band',
        module: 'filter',
        why: 'The two filters leave a warm, vocal band. EG2/EXT (LPF mod) 1.5.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 5,
          'lpf.peak': 1.5,
          'lpmod.eg2': 1.5,
          'hpf.cutoff': 2.5,
          'hpf.peak': 1.5,
        },
        listen: 'a soft, rounded tone.',
      },
      {
        title: 'Swell and fade',
        module: 'env',
        why: 'A slow attack and a long release.',
        set: {
          'eg2.attack': 7.8,
          'eg2.hold': 0,
          'eg2.decay': 7,
          'eg2.sustain': 9,
          'eg2.release': 7,
          'out.volume': 8.5,
        },
        listen: 'notes rising out of silence and melting away.',
      },
      {
        title: 'Let it breathe',
        module: 'lfo',
        why: 'A very slow triangle on the low-pass. MG/T.EXT (LPF mod) 2.5. MG/T.EXT (HPF mod) 0. MG/T.EXT (pitch) 0.',
        set: {
          'mg.wave': 5,
          'mg.freq': 1.5,
          'lpmod.mg': 2.5,
          'hpmod.mg': 0,
          'fmod.mg': 0,
        },
        listen: 'the swell slowly breathing.',
      },
    ],
    context: {
      'eg2.attack':
        'In this sound: how slowly each note rises. Lower it and the notes start sooner.',
      'eg2.release': 'In this sound: the long fade.',
    },
    tweaks: [
      {
        id: 'eg2.attack',
        try: 'Lower to 6',
        hear: 'A quicker bloom, more like a bowed string.',
      },
      {
        id: 'hpf.cutoff',
        try: 'Lower to 0',
        hear: 'A fuller, darker swell.',
      },
    ],
  },
  {
    id: 'k2-niblock-beating-drone',
    name: 'Beating Unison Drone',
    ref: 'Two nearly identical tones held so long that their slow beating becomes the music',
    artist: 'Drone music',
    tags: ['drone', 'minimal', 'ambient', 'calm', '00s'],
    level: 1,
    blurb: 'Two nearly identical tones, held so long that their slow beating becomes the music.',
    how: 'Two oscillators a fraction of a semitone apart make the sound swell and fade as they drift in and out of phase. Held for a long time, the beating and the overtones it moves are what you listen to. The filters stay still so nothing distracts from it.',
    bpm: 60,
    riff: [[0, 50, 15.9]],
    steps: [
      {
        title: 'Two tones, almost the same',
        module: 'osc',
        why: 'The smaller the offset, the slower the beat.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0.03,
          'mix.vco1': 7,
          'mix.vco2': 7,
        },
        notes: {
          'vco2.pitch': 'a tiny offset: a slow beat.',
        },
        listen: 'a tone that swells and fades by itself.',
      },
      {
        title: 'A still, warm filter',
        module: 'filter',
        why: 'No envelope, no movement. EG2/EXT (LPF mod) 0.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 5,
          'lpf.peak': 2,
          'lpmod.eg2': 0,
          'hpf.cutoff': 1,
          'hpf.peak': 0,
        },
        listen: 'a warm, steady tone with the beating inside it.',
      },
      {
        title: 'Fade in, hold, fade out',
        module: 'env',
        why: 'A slow start and end.',
        set: {
          'eg2.attack': 8,
          'eg2.hold': 0,
          'eg2.decay': 5,
          'eg2.sustain': 10,
          'eg2.release': 7,
          'out.volume': 8,
        },
        listen: 'a long drone, beating slowly, the overtones shifting as it does.',
      },
    ],
    context: {
      'vco2.pitch': 'In this sound: the speed of the beating.',
    },
    tweaks: [
      {
        id: 'vco2.pitch',
        try: 'Raise to 0.15',
        hear: 'A faster, more restless beat.',
      },
      {
        id: 'lpf.peak',
        try: 'Raise to 5',
        hear: 'The beating overtones ring out more clearly.',
      },
    ],
  },
  {
    id: 'k2-still-way-kankyo-swell',
    name: 'Still-Water Tones',
    ref: 'Soft, rounded tones appearing and fading like ripples, with space around each, as kankyō ongaku leaves it',
    artist: 'Kankyō ongaku',
    tags: ['keys', 'ambient', 'gentle', 'calm', '80s'],
    level: 1,
    blurb: 'Soft, rounded tones that appear and fade like ripples, with space between each one.',
    how: 'A triangle through a gently filtered path: almost a sine. A soft attack and a long, even fade, and a melody with long gaps. Japanese environmental music of the early 80s, kankyō ongaku, was made to sit in a room rather than fill it.',
    bpm: 66,
    riff: [
      [0, 69, 1.9],
      [3, 76, 1.4],
      [5, 74, 1.9],
      [8, 72, 1.9],
      [11, 69, 4.9],
    ],
    steps: [
      {
        title: 'A soft triangle',
        module: 'osc',
        why: 'With a whisper of square an octave up.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '8',
          'vco2.wave': 'sq',
          'vco2.scale': '4',
          'vco2.pitch': 0,
          'mix.vco1': 8,
          'mix.vco2': 1,
        },
        listen: 'a soft, round tone.',
      },
      {
        title: 'Round it',
        module: 'filter',
        why: 'The low-pass smooths the last of the edge. EG2/EXT (LPF mod) 1.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 5.4,
          'lpf.peak': 0,
          'lpmod.eg2': 1,
          'hpf.cutoff': 1.5,
          'hpf.peak': 0,
        },
        listen: 'a gentle, flute-like tone.',
      },
      {
        title: 'Appear and fade',
        module: 'env',
        why: 'A soft start and a long decay into nothing.',
        set: {
          'eg2.attack': 4.5,
          'eg2.hold': 0,
          'eg2.decay': 7.5,
          'eg2.sustain': 3,
          'eg2.release': 6.5,
          'out.volume': 8.5,
        },
        listen: 'tones rippling out and fading, with space between them.',
      },
    ],
    context: {
      'eg2.release': 'In this sound: how long each tone lingers.',
    },
    tweaks: [
      {
        id: 'eg2.attack',
        try: 'Lower to 1',
        hear: 'A struck tone, more like a vibraphone.',
      },
    ],
  },
  {
    id: 'k2-psychologically-ultimate-seashore',
    name: 'Synthesised Seashore',
    ref: 'Noise swept slowly up and down so waves roll in and draw back: a seashore made on a synth',
    artist: 'Nature recordings',
    tags: ['fx', 'ambient', 'nature', 'calm', '60s'],
    level: 2,
    blurb: 'Waves rolling in and drawing back, made from noise and a slowly moving filter.',
    how: 'Oscillator 1’s fourth position swaps it for the noise generator. The two filters leave a band of the noise, and a slow triangle from the modulation generator sweeps both cutoffs up and down together, which the ear hears as surf building and falling back. One long held note keeps it going.',
    bpm: 60,
    riff: [[0, 60, 15.9]],
    steps: [
      {
        title: 'Noise',
        module: 'osc',
        why: 'VCO1 LEVEL becomes the noise level.',
        set: {
          'vco1.wave': 'noise',
          'mix.vco1': 8,
          'mix.vco2': 0,
        },
        listen: 'a bright hiss.',
      },
      {
        title: 'A soft band of noise',
        module: 'filter',
        why: 'The high-pass removes the rumble, the low-pass the hiss. EG2/EXT (LPF mod) 0.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 5.5,
          'lpf.peak': 1,
          'lpmod.eg2': 0,
          'hpf.cutoff': 3,
          'hpf.peak': 0,
        },
        listen: 'a soft rush.',
      },
      {
        title: 'Waves',
        module: 'lfo',
        why: 'A slow triangle sweeps both filters together. MG/T.EXT (LPF mod) 5.5. MG/T.EXT (HPF mod) 3. MG/T.EXT (pitch) 0.',
        set: {
          'mg.wave': 5,
          'mg.freq': 0.9,
          'lpmod.mg': 5.5,
          'hpmod.mg': 3,
          'fmod.mg': 0,
        },
        notes: {
          'mg.freq': 'a wave every six seconds or so.',
        },
        listen: 'the rush building to a crash and drawing back.',
      },
      {
        title: 'Fade in and out',
        module: 'env',
        why: 'A slow start and end.',
        set: {
          'eg2.attack': 7,
          'eg2.hold': 0,
          'eg2.decay': 5,
          'eg2.sustain': 10,
          'eg2.release': 7,
          'out.volume': 8.5,
        },
        listen: 'surf rolling in and out.',
      },
    ],
    context: {
      'mg.freq': 'In this sound: how often a wave comes in.',
    },
    tweaks: [
      {
        id: 'mg.wave',
        try: 'Turn to 1, near reverse saw',
        hear: 'Each wave rises slowly and drops at once, like one breaking.',
      },
      {
        id: 'lpf.cutoff',
        try: 'Lower to 4',
        hear: 'Distant surf, heard from up the beach.',
      },
    ],
  },
  {
    id: 'k2-day-of-radiance-follower-bloom',
    name: 'Self-Brightening Bloom',
    ref: 'A tone that brightens as it swells, opening like a flower, for meditative 1980s ambient',
    artist: '1980s ambient',
    tags: ['pad', 'ambient', 'gentle', 'calm', '80s'],
    level: 3,
    blurb:
      'A tone that grows brighter as it grows louder, opening like a flower each time a note swells.',
    how: 'The external signal processor’s envelope follower turns the loudness of whatever reaches SIGNAL IN into a voltage. Fed the synth’s own output and patched into the low-pass CUTOFF FREQ jack, it opens the filter as each note swells in and lets it close as the note fades. The slow attack makes every note bloom.',
    bpm: 63,
    riff: [
      [0, 64, 3.6],
      [4, 69, 3.6],
      [8, 71, 1.6],
      [10, 68, 1.6],
      [12, 64, 3.6],
    ],
    steps: [
      {
        title: 'A soft saw and triangle',
        module: 'osc',
        why: 'A triangle, with a sawtooth an octave up for the follower to open.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '8',
          'vco2.wave': 'rsaw',
          'vco2.scale': '4',
          'vco2.pitch': 0.06,
          'mix.vco1': 7,
          'mix.vco2': 4,
        },
        listen: 'a soft tone with a little shine.',
      },
      {
        title: 'A closed filter',
        module: 'filter',
        why: 'The low-pass starts dark.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 3.8,
          'lpf.peak': 2.5,
          'hpf.cutoff': 1,
          'hpf.peak': 0,
        },
        listen: 'a dark, muffled tone.',
      },
      {
        title: 'Slow swells',
        module: 'env',
        why: 'Each note swells in over a second or more.',
        set: {
          'eg2.attack': 7.2,
          'eg2.hold': 0,
          'eg2.decay': 7,
          'eg2.sustain': 9,
          'eg2.release': 6.5,
          'out.volume': 8,
        },
        listen: 'slow swells, still dark.',
      },
      {
        title: 'Let the loudness open the filter',
        module: 'patch',
        why: 'The output goes round to the signal processor; its envelope follower goes to the low-pass. Cable SIGNAL OUT → SIGNAL IN: the synth listens to itself. Cable ENV OUT → CUTOFF FREQ (low-pass): replaces envelope 2 at the EG2/EXT (LPF mod) knob. EG2/EXT (LPF mod) 4.',
        set: {
          'esp.level': 6,
          'lpmod.eg2': 4,
        },
        notes: {
          'esp.level': 'how strongly the follower reacts.',
          'lpmod.eg2': 'now how far the follower opens the filter.',
        },
        cables: [
          ['j.signalOut', 'j.espIn'],
          ['j.espEnvOut', 'j.cutoffLp'],
        ],
        listen: 'each swell brightening as it grows, and darkening as it fades.',
      },
    ],
    context: {
      'esp.level': 'In this sound: how much the loudness opens the filter.',
      'lpmod.eg2': 'In this sound: the depth of the bloom.',
    },
    tweaks: [
      {
        id: 'esp.level',
        try: 'Raise to 9',
        hear: 'A brighter, more dramatic bloom.',
      },
      {
        id: 'lpf.peak',
        try: 'Raise to 5',
        hear: 'The bloom sings as it opens.',
      },
    ],
  },
  {
    id: 'k2-summer-breath-flute',
    name: 'Sunny Breathy Flute',
    ref: 'A light, breathy flute with a little air on every note, playing a simple, sunny tune',
    artist: 'Film music',
    tags: ['wind', 'gentle', 'soft', 'soundtrack', '90s'],
    level: 2,
    blurb:
      'A light, breathy flute that plays a simple, sunny melody, with a little air on every note.',
    how: 'Oscillator 1 on its noise position gives the breath; Oscillator 2’s square, filtered soft, gives the tone. The high-pass keeps the noise light, so it sits on top of the note like air across a mouthpiece. A slight vibrato makes it sound played.',
    bpm: 108,
    riff: [
      [0, 72, 0.9],
      [1, 74, 0.4],
      [1.5, 76, 0.9],
      [2.5, 79, 0.4],
      [3, 76, 0.9],
      [4, 74, 0.9],
      [5, 72, 0.4],
      [5.5, 69, 0.4],
      [6, 72, 1.9],
    ],
    steps: [
      {
        title: 'Tone and breath',
        module: 'osc',
        why: 'A soft square for the note and a little noise for the air.',
        set: {
          'vco1.wave': 'noise',
          'vco2.wave': 'sq',
          'vco2.scale': '8',
          'vco2.pitch': 0,
          'mix.vco1': 1.5,
          'mix.vco2': 8,
        },
        notes: {
          'mix.vco1': 'with the noise position chosen, the noise level.',
        },
        listen: 'a hollow tone with a hiss.',
      },
      {
        title: 'Soften it',
        module: 'filter',
        why: 'The low-pass rounds the square; the high-pass keeps the breath airy. EG2/EXT (LPF mod) 1.5.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 5.8,
          'lpf.peak': 0.5,
          'lpmod.eg2': 1.5,
          'hpf.cutoff': 2.5,
          'hpf.peak': 0,
        },
        listen: 'a soft, airy flute.',
      },
      {
        title: 'A blown start',
        module: 'env',
        why: 'A quick swell in, as breath takes a moment to sound the note.',
        set: {
          'eg2.attack': 2.5,
          'eg2.hold': 0,
          'eg2.decay': 5,
          'eg2.sustain': 9,
          'eg2.release': 3,
          'out.volume': 8,
        },
        listen: 'notes that start with a breath.',
      },
      {
        title: 'A slight vibrato',
        module: 'lfo',
        why: 'Gentle and quick. MG/T.EXT (pitch) 1. MG/T.EXT (HPF mod) 0. MG/T.EXT (LPF mod) 0.',
        set: {
          'mg.wave': 5,
          'mg.freq': 7.2,
          'fmod.mg': 1,
          'hpmod.mg': 0,
          'lpmod.mg': 0,
        },
        listen: 'a lightly fluttering, sunny melody.',
      },
    ],
    context: {
      'mix.vco1': 'In this sound: the breath. Above 3 it sounds like a pan pipe.',
    },
    tweaks: [
      {
        id: 'mix.vco1',
        try: 'Raise to 3.5',
        hear: 'A breathier, pan-pipe tone.',
      },
    ],
  },
  {
    id: 'k2-feel-it-all-around-haze',
    name: 'Chillwave Haze',
    ref: 'Warm, hazy saws wavering like a cassette left in the sun: Washed Out’s "Feel It All Around"',
    artist: 'Washed Out',
    tags: ['pad', 'chillwave', 'warm', 'soft', '00s'],
    level: 2,
    blurb:
      'A warm, hazy synth with a slow pitch wobble, like a cassette that has been left in the sun.',
    how: 'Two detuned sawtooths through a low, warm filter, with a slow swell. A slow triangle from the modulation generator bends the pitch slightly, the way a stretched tape wavers. This describes the style of playing, not the exact sound on the record.',
    bpm: 80,
    riff: [
      [0, 57, 3.6],
      [4, 60, 3.6],
      [8, 55, 3.6],
      [12, 53, 3.6],
    ],
    steps: [
      {
        title: 'Two detuned sawtooths',
        module: 'osc',
        why: 'Warm and wide.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0.15,
          'mix.vco1': 7,
          'mix.vco2': 7,
        },
        listen: 'a thick, chorused saw.',
      },
      {
        title: 'Warm and low',
        module: 'filter',
        why: 'The low-pass takes off most of the brightness. EG2/EXT (LPF mod) 1.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 4.4,
          'lpf.peak': 1.5,
          'lpmod.eg2': 1,
          'hpf.cutoff': 1.5,
          'hpf.peak': 0,
        },
        listen: 'a muffled, cosy tone.',
      },
      {
        title: 'A soft swell',
        module: 'env',
        why: 'Notes fade in and linger.',
        set: {
          'eg2.attack': 6,
          'eg2.hold': 0,
          'eg2.decay': 6,
          'eg2.sustain': 9,
          'eg2.release': 6,
          'out.volume': 8.5,
        },
        listen: 'soft, overlapping swells.',
      },
      {
        title: 'Tape wobble',
        module: 'lfo',
        why: 'A slow, shallow pitch bend. MG/T.EXT (pitch) 1.6. MG/T.EXT (HPF mod) 0. MG/T.EXT (LPF mod) 0.',
        set: {
          'mg.wave': 5,
          'mg.freq': 3.2,
          'fmod.mg': 1.6,
          'hpmod.mg': 0,
          'lpmod.mg': 0,
        },
        notes: {
          'mg.freq': 'about one wobble every two seconds.',
        },
        listen: 'the pitch wavering like warm tape.',
      },
    ],
    context: {
      'fmod.mg': 'In this sound: how worn the tape sounds.',
    },
    tweaks: [
      {
        id: 'fmod.mg',
        try: 'Raise to 2.6',
        hear: 'A seasick, badly stretched tape.',
      },
    ],
  },
  {
    id: 'k2-aruarian-soft-keys',
    name: 'Lo-Fi Soft Keys',
    ref: 'A soft, round tone between a Rhodes and a vibraphone, playing a lazy jazz line for lo-fi hip hop',
    artist: 'Lo-fi hip hop',
    tags: ['keys', 'lo-fi', 'hip hop', 'gentle', '00s'],
    level: 1,
    blurb: 'A soft, round electric-piano-like tone playing a lazy, jazzy line.',
    how: 'A triangle with a quiet square an octave up, plucked softly by the filter, with a medium decay. The result is somewhere between a Rhodes and a vibraphone, warm and unhurried.',
    bpm: 88,
    riff: [
      [0, 62, 0.9],
      [1, 65, 0.4],
      [1.5, 69, 0.9],
      [2.5, 67, 0.4],
      [3, 65, 0.9],
      [4, 64, 0.9],
      [5, 60, 0.4],
      [5.5, 62, 1.4],
      [7, 57, 0.9],
    ],
    steps: [
      {
        title: 'Triangle and a little square',
        module: 'osc',
        why: 'The square an octave up gives a soft bell on top.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '8',
          'vco2.wave': 'sq',
          'vco2.scale': '4',
          'vco2.pitch': 0,
          'mix.vco1': 8,
          'mix.vco2': 2.5,
        },
        listen: 'a soft, round tone.',
      },
      {
        title: 'A soft pluck',
        module: 'filter',
        why: 'Envelope 2 opens the filter a little on each note. EG2/EXT (LPF mod) 3.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 4.6,
          'lpf.peak': 1,
          'lpmod.eg2': 3,
          'hpf.cutoff': 1,
          'hpf.peak': 0,
        },
        listen: 'a soft, struck tone.',
      },
      {
        title: 'A medium decay',
        module: 'env',
        why: 'Like a key struck and left.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 6,
          'eg2.sustain': 3,
          'eg2.release': 4,
          'out.volume': 8.5,
        },
        listen: 'a lazy, jazzy line of soft keys.',
      },
    ],
    context: {
      'mix.vco2': 'In this sound: the bell on top. At 0 the tone is plainer and duller.',
    },
    tweaks: [
      {
        id: 'lpmod.eg2',
        try: 'Raise to 5',
        hear: 'A brighter, more Rhodes-like bark on each note.',
      },
    ],
  },
  {
    id: 'k2-ever-new-glass-arp',
    name: 'Gentle Glass Arpeggio',
    ref: 'Shimmering, hopeful bell-like notes in a gentle arpeggio, as on Beverly Glenn-Copeland’s "Ever New"',
    artist: 'Beverly Glenn-Copeland',
    tags: ['seq', 'ambient', 'gentle', 'soft', '80s'],
    level: 2,
    blurb: 'A shimmering, hopeful arpeggio of bell-like tones, gentle and bright.',
    how: 'The ring position on Oscillator 2, tuned an octave and a fifth up and kept low under a triangle, adds a faint bell shimmer to each note. Notes are plucked softly with a long tail. This describes the style of playing, not the exact sound on the record.',
    bpm: 100,
    riff: [
      [0, 60, 0.45],
      [0.5, 64, 0.45],
      [1, 67, 0.45],
      [1.5, 72, 0.45],
      [2, 67, 0.45],
      [2.5, 64, 0.45],
      [3, 65, 0.45],
      [3.5, 69, 0.45],
      [4, 72, 0.45],
      [4.5, 77, 0.45],
      [5, 72, 0.45],
      [5.5, 69, 0.45],
      [6, 67, 0.45],
      [6.5, 71, 0.45],
      [7, 74, 0.45],
      [7.5, 79, 0.45],
    ],
    steps: [
      {
        title: 'A triangle with a bell inside',
        module: 'osc',
        why: 'Ring modulation kept low gives a shimmer without the clang.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '8',
          'vco2.wave': 'ring',
          'vco2.scale': '4',
          'vco2.pitch': 2.92,
          'mix.vco1': 7,
          'mix.vco2': 3,
        },
        notes: {
          'vco2.pitch': 'a fifth up within the octave above: a tuned shimmer.',
        },
        listen: 'a soft tone with a bell in it.',
      },
      {
        title: 'Keep it sweet',
        module: 'filter',
        why: 'The low-pass rounds off the shimmer. EG2/EXT (LPF mod) 1.5.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 6.2,
          'lpf.peak': 0.5,
          'lpmod.eg2': 1.5,
          'hpf.cutoff': 2,
          'hpf.peak': 0,
        },
        listen: 'a sweet, glassy tone.',
      },
      {
        title: 'Plucked, with a long tail',
        module: 'env',
        why: 'Soft at the start and lingering.',
        set: {
          'eg2.attack': 0.5,
          'eg2.hold': 0,
          'eg2.decay': 6.5,
          'eg2.sustain': 2,
          'eg2.release': 5,
          'out.volume': 8,
        },
        listen: 'a hopeful, shimmering arpeggio.',
      },
    ],
    context: {
      'mix.vco2': 'In this sound: the shimmer. Higher turns it into a clangy bell.',
    },
    tweaks: [
      {
        id: 'mix.vco2',
        try: 'Raise to 6',
        hear: 'More bell, like a music box.',
      },
    ],
  },
  {
    id: 'k2-silence-is-the-answer-drone',
    name: 'Meditation Fifth Drone',
    ref: 'A calm, open root and fifth breathing slowly through a soft filter, like a held tanpura',
    artist: 'Meditation music',
    tags: ['drone', 'new age', 'calm', 'soft', '80s'],
    level: 1,
    blurb: 'A calm, open drone of a root and a fifth, breathing slowly through a soft filter.',
    how: 'Two oscillators a fifth apart make an open drone, the sound of a tanpura or a harmonium held down. A slow sweep from the modulation generator on the low-pass keeps it breathing.',
    bpm: 60,
    riff: [[0, 50, 15.9]],
    steps: [
      {
        title: 'A root and a fifth',
        module: 'osc',
        why: 'Oscillator 2 a fifth above Oscillator 1.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'sq',
          'vco2.scale': '8',
          'vco2.pitch': 2.92,
          'mix.vco1': 7,
          'mix.vco2': 5,
        },
        listen: 'an open, two-note drone.',
      },
      {
        title: 'A soft filter',
        module: 'filter',
        why: 'Warm and a little resonant. EG2/EXT (LPF mod) 0.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 4.4,
          'lpf.peak': 3,
          'lpmod.eg2': 0,
          'hpf.cutoff': 1,
          'hpf.peak': 0,
        },
        listen: 'a warm, dark drone.',
      },
      {
        title: 'Breathing',
        module: 'lfo',
        why: 'A slow triangle opens and closes the filter. MG/T.EXT (LPF mod) 2.5. MG/T.EXT (HPF mod) 0. MG/T.EXT (pitch) 0.',
        set: {
          'mg.wave': 5,
          'mg.freq': 1.3,
          'lpmod.mg': 2.5,
          'hpmod.mg': 0,
          'fmod.mg': 0,
        },
        notes: {
          'mg.freq': 'one breath every five seconds or so.',
        },
        listen: 'the drone slowly breathing.',
      },
      {
        title: 'Fade in and out',
        module: 'env',
        why: 'Slow at both ends.',
        set: {
          'eg2.attack': 8,
          'eg2.hold': 0,
          'eg2.decay': 5,
          'eg2.sustain': 10,
          'eg2.release': 7.5,
          'out.volume': 8,
        },
        listen: 'a calm, breathing drone.',
      },
    ],
    context: {
      'lpf.peak': 'In this sound: brings out overtones as the filter breathes.',
    },
    tweaks: [
      {
        id: 'lpf.peak',
        try: 'Raise to 6',
        hear: 'Overtones singing out on each breath, like a throat singer.',
      },
    ],
  },
  {
    id: 'k2-solaris-ocean-twinkle',
    name: 'Ocean-Planet Twinkle',
    ref: 'A held glassy tone scattered with slow, random resonant twinkles, eerie as Eduard Artemyev’s Solaris score',
    artist: 'Eduard Artemyev',
    tags: ['fx', 'soundtrack', 'sci-fi', 'calm', '70s'],
    level: 3,
    blurb: 'A held, glassy tone scattered with slow, random resonant twinkles, eerie and calm.',
    how: 'The sample and hold, clocked slowly by the modulation generator’s pulse, picks a random voltage every half second or so from its normal source, noise. Patched to the high-pass CUTOFF FREQ jack with the high-pass peak up, each new value makes the resonance ring at a different pitch, like stars appearing over a dark sea.',
    bpm: 60,
    riff: [
      [0, 57, 7.9],
      [8, 52, 7.9],
    ],
    steps: [
      {
        title: 'A soft held tone',
        module: 'osc',
        why: 'A triangle and a quiet sawtooth.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '8',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0.05,
          'mix.vco1': 7,
          'mix.vco2': 4,
        },
        listen: 'a soft, slightly beating tone.',
      },
      {
        title: 'A ringing high-pass',
        module: 'filter',
        why: 'The high-pass peak high, so the cutoff rings. EG2/EXT (LPF mod) 0.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 6.8,
          'lpf.peak': 0,
          'lpmod.eg2': 0,
          'hpf.cutoff': 4.5,
          'hpf.peak': 7,
        },
        listen: 'a thin tone with a glassy whistle.',
      },
      {
        title: 'Random steps on the high-pass',
        module: 'patch',
        why: 'The MG clocks the sample and hold; its output moves the high-pass cutoff. Cable MG OUT (pulse) → CLOCK: a new random value on each pulse. Cable S&H OUT → CUTOFF FREQ (high-pass): replaces envelope 2 at the EG2/EXT (HPF mod) knob. EG2/EXT (HPF mod) 3.5. MG/T.EXT (HPF mod) 0. MG/T.EXT (LPF mod) 0. MG/T.EXT (pitch) 0.',
        set: {
          'mg.wave': 5,
          'mg.freq': 4.3,
          'hpmod.eg2': 3.5,
          'hpmod.mg': 0,
          'lpmod.mg': 0,
          'fmod.mg': 0,
        },
        notes: {
          'mg.freq': 'a new step about every second.',
          'hpmod.eg2': 'now the size of the random steps.',
        },
        cables: [
          ['j.mgPulse', 'j.shClock'],
          ['j.shOut', 'j.cutoffHp'],
        ],
        listen: 'the whistle jumping to a new pitch every second.',
      },
      {
        title: 'Fade in and out',
        module: 'env',
        why: 'Slow at both ends.',
        set: {
          'eg2.attack': 7,
          'eg2.hold': 0,
          'eg2.decay': 5,
          'eg2.sustain': 10,
          'eg2.release': 7,
          'out.volume': 7,
        },
        listen: 'a calm, eerie field of twinkles.',
      },
    ],
    context: {
      'hpf.peak': 'In this sound: how clearly each twinkle rings.',
      'mg.freq': 'In this sound: how often a new twinkle comes.',
    },
    tweaks: [
      {
        id: 'mg.freq',
        try: 'Raise to 6',
        hear: 'A busy, chattering shimmer.',
      },
      {
        id: 'hpmod.eg2',
        try: 'Lower to 1.5',
        hear: 'Smaller steps: a gently wavering whistle.',
      },
    ],
  },
  {
    id: 'k2-heavy-water-haze-pad',
    name: 'Foggy Lullaby Pad',
    ref: 'A dim, muffled pad drifting in under a lullaby, all softness and no edges',
    artist: 'Dream pop',
    tags: ['pad', 'ambient', 'dream pop', 'soft', '00s'],
    level: 1,
    blurb: 'A dim, foggy pad that drifts in under a lullaby, all softness and no edges.',
    how: 'A square and a triangle through a low-pass turned well down, with a slow swell and a long fade. Most of the sound is removed: what is left is warm, muffled and far away.',
    bpm: 70,
    riff: [
      [0, 55, 3.6],
      [4, 59, 3.6],
      [8, 57, 3.6],
      [12, 52, 3.6],
    ],
    steps: [
      {
        title: 'Square and triangle',
        module: 'osc',
        why: 'Hollow and soft.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '8',
          'vco2.wave': 'sq',
          'vco2.scale': '8',
          'vco2.pitch': 0.1,
          'mix.vco1': 7,
          'mix.vco2': 5,
        },
        listen: 'a soft, hollow tone.',
      },
      {
        title: 'Muffle it',
        module: 'filter',
        why: 'The low-pass well down. EG2/EXT (LPF mod) 1.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 3.6,
          'lpf.peak': 1,
          'lpmod.eg2': 1,
          'hpf.cutoff': 1.5,
          'hpf.peak': 0,
        },
        listen: 'a dim, foggy tone.',
      },
      {
        title: 'Drift in and out',
        module: 'env',
        why: 'A slow swell and a long fade.',
        set: {
          'eg2.attack': 6.5,
          'eg2.hold': 0,
          'eg2.decay': 6,
          'eg2.sustain': 9,
          'eg2.release': 6.5,
          'out.volume': 9,
        },
        listen: 'a soft, foggy pad drifting under the melody.',
      },
    ],
    context: {
      'lpf.cutoff': 'In this sound: how far away it sounds.',
    },
    tweaks: [
      {
        id: 'lpf.cutoff',
        try: 'Raise to 5',
        hear: 'Closer and clearer, as if the fog lifted.',
      },
    ],
  },
  {
    id: 'k2-miami-bass-cowbell',
    name: 'Miami Bass Cowbell',
    ref: 'Two clanking square waves a little over a fifth apart: the drum-machine cowbell of a Miami bass party',
    artist: 'Miami bass',
    tags: ['perc', 'miami bass', 'electro', '80s'],
    level: 2,
    blurb:
      'A clanking, two-tone cowbell playing a syncopated pattern, the ring of a Miami bass party record.',
    how: 'A drum machine’s cowbell is two square waves a little over a fifth apart, through a band-pass, cut short. Here the two oscillators give the two squares, the high-pass and low-pass together make the band, and envelope 2 decays quickly with nothing held.',
    bpm: 130,
    riff: [
      [0, 73, 0.2],
      [0.75, 73, 0.2],
      [1.5, 73, 0.2],
      [2, 73, 0.2],
      [2.75, 73, 0.2],
      [3.5, 73, 0.2],
    ],
    steps: [
      {
        title: 'Two squares, not quite a fifth apart',
        module: 'osc',
        why: 'The odd interval is what makes it clank rather than chord.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 0,
          'vco1.scale': '8',
          'vco2.wave': 'sq',
          'vco2.scale': '8',
          'vco2.pitch': 2.83,
          'mix.vco1': 7,
          'mix.vco2': 7,
        },
        notes: {
          'vco1.pw': 'a square.',
          'vco2.pitch': 'just under seven semitones up.',
        },
        listen: 'a hollow, clashing pair of tones.',
      },
      {
        title: 'A band',
        module: 'filter',
        why: 'The high-pass and low-pass together keep only the middle. EG2/EXT (LPF mod) 0.',
        set: {
          'lpf.type': '1',
          'hpf.cutoff': 5,
          'hpf.peak': 2,
          'lpf.cutoff': 7,
          'lpf.peak': 2,
          'lpmod.eg2': 0,
        },
        listen: 'a thin, metallic clank.',
      },
      {
        title: 'Cut it short',
        module: 'env',
        why: 'A quick decay with nothing held.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4.2,
          'eg2.sustain': 0,
          'eg2.release': 2,
          'out.volume': 8,
        },
        listen: 'a short, ringing cowbell.',
      },
    ],
    context: {
      'vco2.pitch': 'In this sound: the clank. On an exact fifth it sounds like a chord.',
    },
    tweaks: [
      {
        id: 'eg2.decay',
        try: 'Raise to 5',
        hear: 'A longer ring, more like an agogo bell.',
      },
    ],
  },
  {
    id: 'k2-neubauten-scrap-metal-hit',
    name: 'Scrap-Metal Hit',
    ref: 'Harsh, clanging hits at unmusical pitches, like struck sheet metal in 1980s industrial music',
    artist: 'Industrial',
    tags: ['perc', 'industrial', 'metallic', '80s'],
    level: 2,
    blurb: 'Harsh, clanging hits like struck sheet metal, each at a different, unmusical pitch.',
    how: 'The ring position multiplies the two oscillators at an awkward ratio, giving clangorous partials that belong to no scale. FILTER 2 and a high-pass peak make them harsh, and a short envelope makes each a hit.',
    bpm: 110,
    riff: [
      [0, 48, 0.2],
      [1, 55, 0.2],
      [1.5, 46, 0.2],
      [2.5, 52, 0.2],
      [3, 49, 0.2],
      [3.75, 58, 0.2],
    ],
    steps: [
      {
        title: 'Clanging partials',
        module: 'osc',
        why: 'Ring modulation at a ratio that is not an interval.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'ring',
          'vco2.scale': '4',
          'vco2.pitch': 1.7,
          'mix.vco1': 2,
          'mix.vco2': 8,
        },
        listen: 'a jangling, metallic tone.',
      },
      {
        title: 'Make it harsh',
        module: 'filter',
        why: 'FILTER 2 and a peaked high-pass. EG2/EXT (LPF mod) 1.5.',
        set: {
          'lpf.type': '2',
          'hpf.cutoff': 3.5,
          'hpf.peak': 5,
          'lpf.cutoff': 7.5,
          'lpf.peak': 3,
          'lpmod.eg2': 1.5,
        },
        listen: 'a harsh, ringing clang.',
      },
      {
        title: 'A hit',
        module: 'env',
        why: 'Instant attack, a short fall.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4.8,
          'eg2.sustain': 0,
          'eg2.release': 3,
          'out.volume': 7.5,
        },
        listen: 'struck metal, each hit a different clang.',
      },
    ],
    context: {
      'vco2.pitch': 'In this sound: what the metal is. Move it a little and the clang changes.',
    },
    tweaks: [
      {
        id: 'eg2.decay',
        try: 'Raise to 6',
        hear: 'A long, ringing sheet of metal.',
      },
    ],
  },
  {
    id: 'k2-scarlatti-sonata-harpsichord',
    name: 'Baroque Harpsichord',
    ref: 'Bright, quill-plucked notes that die away with nothing held, for a busy Baroque harpsichord figure',
    artist: 'Baroque',
    tags: ['pluck', 'baroque', 'classical', 'harpsichord'],
    level: 1,
    blurb: 'A bright, plucked harpsichord tone playing a busy baroque figure.',
    how: 'A harpsichord plucks its strings with a quill, so every note starts bright and dies away without a held level. A sawtooth with a narrow pulse an octave up, a high-pass to thin the body, and envelope 2 falling to nothing give the same plucked brilliance.',
    bpm: 112,
    riff: [
      [0, 74, 0.22],
      [0.25, 73, 0.22],
      [0.5, 74, 0.22],
      [0.75, 76, 0.22],
      [1, 78, 0.22],
      [1.25, 76, 0.22],
      [1.5, 74, 0.22],
      [1.75, 73, 0.22],
      [2, 71, 0.22],
      [2.25, 73, 0.22],
      [2.5, 74, 0.22],
      [2.75, 71, 0.22],
      [3, 69, 0.22],
      [3.25, 71, 0.22],
      [3.5, 73, 0.22],
      [3.75, 69, 0.22],
      [4, 67, 0.22],
      [4.25, 69, 0.22],
      [4.5, 71, 0.22],
      [4.75, 67, 0.22],
      [5, 66, 0.22],
      [5.25, 67, 0.22],
      [5.5, 69, 0.22],
      [5.75, 66, 0.22],
      [6, 64, 0.22],
      [6.25, 66, 0.22],
      [6.5, 67, 0.22],
      [6.75, 69, 0.22],
      [7, 71, 0.22],
      [7.25, 73, 0.22],
      [7.5, 74, 0.22],
      [7.75, 69, 0.22],
    ],
    steps: [
      {
        title: 'Saw and a narrow pulse',
        module: 'osc',
        why: 'The pulse an octave up adds the quill’s brightness.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'npulse',
          'vco2.scale': '4',
          'vco2.pitch': 0,
          'mix.vco1': 7,
          'mix.vco2': 4,
        },
        listen: 'a bright, nasal tone.',
      },
      {
        title: 'Thin and bright',
        module: 'filter',
        why: 'A harpsichord has little low body. EG2/EXT (LPF mod) 1.5.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 7.5,
          'lpf.peak': 0,
          'lpmod.eg2': 1.5,
          'hpf.cutoff': 3.2,
          'hpf.peak': 1,
        },
        listen: 'a thin, jangling tone.',
      },
      {
        title: 'Plucked',
        module: 'env',
        why: 'Up at once, then a fall to nothing.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 5,
          'eg2.sustain': 0,
          'eg2.release': 2.5,
          'out.volume': 8,
        },
        listen: 'a bright, plucked run.',
      },
    ],
    context: {
      'hpf.cutoff': 'In this sound: how thin the harpsichord is.',
    },
    tweaks: [
      {
        id: 'vco2.wave',
        try: 'Switch to Reverse saw',
        hear: 'A fuller, buzzier tone, like a lute stop.',
      },
    ],
  },
  {
    id: 'k2-invader-march-bass',
    name: 'Invader March Bass',
    ref: 'A plodding four-note square-wave descent, the march of an alien fleet in a late-1970s arcade game',
    artist: 'Arcade games',
    tags: ['bass', 'games', 'retro', '70s'],
    level: 1,
    blurb: 'A plodding, descending four-note bass in square waves, the march of an alien fleet.',
    how: 'A square, a little filtered, cut short so each note is a thud. Early arcade machines had a few tone generators and no more; the menace is in the slow descending steps.',
    bpm: 100,
    riff: [
      [0, 43, 0.3],
      [1, 42, 0.3],
      [2, 41, 0.3],
      [3, 40, 0.3],
    ],
    steps: [
      {
        title: 'A square',
        module: 'osc',
        why: 'Oscillator 2’s square, alone.',
        set: {
          'vco2.wave': 'sq',
          'vco2.scale': '8',
          'vco2.pitch': 0,
          'mix.vco1': 0,
          'mix.vco2': 8,
        },
        listen: 'a hollow, buzzy tone.',
      },
      {
        title: 'A little softer',
        module: 'filter',
        why: 'Take off the harshest top. EG2/EXT (LPF mod) 0.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 5.5,
          'lpf.peak': 0,
          'lpmod.eg2': 0,
          'hpf.cutoff': 1,
          'hpf.peak': 0,
        },
        listen: 'a soft, hollow bass.',
      },
      {
        title: 'Thuds',
        module: 'env',
        why: 'Short and dry.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4,
          'eg2.sustain': 0,
          'eg2.release': 1,
          'out.volume': 9,
        },
        listen: 'a slow, menacing march.',
      },
    ],
    context: {
      'eg2.decay': 'In this sound: the length of each step.',
    },
    tweaks: [
      {
        id: 'eg2.decay',
        try: 'Raise to 5',
        hear: 'Longer, droning steps.',
      },
    ],
  },
  {
    id: 'k2-do-you-feel-talkbox-lead',
    name: 'Talk-Box Lead',
    ref: 'A buzzing lead that opens like a vowel on every note: Peter Frampton’s talk box on "Do You Feel Like We Do"',
    artist: 'Peter Frampton',
    tags: ['lead', 'rock', 'talk box', '70s'],
    level: 3,
    blurb:
      'A buzzing lead that says “wow” on every note, like a guitar played through a tube into a singer’s mouth.',
    how: 'A talk box shapes a guitar with the player’s mouth, so each note opens like a vowel. Here envelope 1, patched into the low-pass CUTOFF FREQ jack, opens the filter over a fifth of a second while envelope 2 keeps the note itself instant. The high-pass peak adds the nasal formant of a mouth.',
    bpm: 100,
    riff: [
      [0, 64, 0.9],
      [1, 67, 0.4],
      [1.5, 69, 1.4],
      [3, 67, 0.9],
      [4, 64, 0.4],
      [4.5, 62, 0.4],
      [5, 64, 1.9],
      [7, 59, 0.9],
    ],
    steps: [
      {
        title: 'A buzzy sawtooth',
        module: 'osc',
        why: 'Two sawtooths an octave apart, like a fuzzy guitar.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'rsaw',
          'vco2.scale': '4',
          'vco2.pitch': 0.08,
          'mix.vco1': 7,
          'mix.vco2': 4,
        },
        listen: 'a bright buzz.',
      },
      {
        title: 'A mouth-shaped filter',
        module: 'filter',
        why: 'A resonant low-pass, closed, with a nasal high-pass peak. EG2/EXT (LPF mod) 5.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 3.6,
          'lpf.peak': 5.5,
          'hpf.cutoff': 3,
          'hpf.peak': 4,
          'lpmod.eg2': 5,
        },
        notes: {
          'lpmod.eg2': 'how far each “wow” opens.',
        },
        listen: 'a closed, nasal “oo”.',
      },
      {
        title: 'Envelope 1 opens the mouth',
        module: 'patch',
        why: 'EG1 OUT into the low-pass CUTOFF FREQ jack takes envelope 2’s place at the EG2/EXT knob. Cable EG 1 OUT → CUTOFF FREQ (low-pass). EG1/EXT (pitch) 0.',
        set: {
          'eg1.delay': 0,
          'eg1.attack': 5,
          'eg1.release': 3,
          'fmod.eg1': 0,
        },
        notes: {
          'eg1.attack': 'the vowel opening.',
          'fmod.eg1': 'envelope 1 stays off the pitch.',
        },
        cables: [['j.eg1Out', 'j.cutoffLp']],
        listen: '“oo” turning to “ah” on every note.',
      },
      {
        title: 'Instant notes',
        module: 'env',
        why: 'Envelope 2 now only shapes the loudness, so the note starts at once.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 5,
          'eg2.sustain': 9,
          'eg2.release': 2.5,
          'out.volume': 7.5,
        },
        listen: 'a talking, crying lead.',
      },
    ],
    context: {
      'eg1.attack': 'In this sound: how slowly the mouth opens.',
      'hpf.peak': 'In this sound: the nasal mouth.',
    },
    tweaks: [
      {
        id: 'eg1.attack',
        try: 'Raise to 7',
        hear: 'A slow, drawn-out “wah”.',
      },
      {
        id: 'lpf.peak',
        try: 'Raise to 8',
        hear: 'A screaming, vocal talk box.',
      },
    ],
  },
  {
    id: 'k2-trinidad-steelpan',
    name: 'Ring-Mod Steelpan',
    ref: 'A bright, ringing steel drum playing a sunny calypso line, as Trinidad’s pan bands do',
    artist: 'Trinidad steelpan',
    tags: ['pluck', 'caribbean', 'world', 'gentle'],
    level: 2,
    blurb: 'A bright, ringing steel drum playing a sunny calypso line.',
    how: 'A steelpan note rings at its pitch and at overtones tuned an octave and a twelfth above. The ring position, with Oscillator 2 an octave up, multiplies a triangle by a sawtooth at twice its pitch: the product rings at the note and three times it. Struck by envelope 2, it rings like a pan.',
    bpm: 112,
    riff: [
      [0, 67, 0.4],
      [0.5, 72, 0.4],
      [1, 76, 0.9],
      [2, 74, 0.4],
      [2.5, 72, 0.4],
      [3, 71, 0.4],
      [3.5, 72, 0.9],
      [4.5, 69, 0.4],
      [5, 67, 0.9],
      [6, 72, 0.4],
      [6.5, 74, 0.4],
      [7, 72, 0.9],
    ],
    steps: [
      {
        title: 'A tuned ring',
        module: 'osc',
        why: 'The triangle and the ring product, an octave up.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '8',
          'vco2.wave': 'ring',
          'vco2.scale': '4',
          'vco2.pitch': 0,
          'mix.vco1': 6,
          'mix.vco2': 5,
        },
        listen: 'a bright, chiming tone.',
      },
      {
        title: 'Round it',
        module: 'filter',
        why: 'Keep the shine, lose the buzz. EG2/EXT (LPF mod) 2.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 6.4,
          'lpf.peak': 0.5,
          'lpmod.eg2': 2,
          'hpf.cutoff': 2.5,
          'hpf.peak': 0,
        },
        listen: 'a clear, metallic ring.',
      },
      {
        title: 'Struck',
        module: 'env',
        why: 'A strike and a ringing fall.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 5.6,
          'eg2.sustain': 1,
          'eg2.release': 4,
          'out.volume': 8,
        },
        listen: 'a sunny steel drum.',
      },
    ],
    context: {
      'mix.vco2': 'In this sound: the pan’s metallic ring.',
    },
    tweaks: [
      {
        id: 'vco2.pitch',
        try: 'Try 2.9',
        hear: 'A stranger, more gamelan-like ring.',
      },
    ],
  },
  {
    id: 'k2-raga-yaman-sitar',
    name: 'Bending Sitar',
    ref: 'A buzzing plucked line whose notes bend up after they are struck, like a sitar in a Hindustani raga',
    artist: 'Hindustani classical music',
    tags: ['pluck', 'indian classical', 'world', '60s'],
    level: 3,
    blurb: 'A buzzing, plucked sitar line whose notes bend up after they are struck.',
    how: 'A sitar’s bridge makes its strings buzz, and the player pulls the string sideways to bend into the next note (meend). Here a sawtooth through a sharply peaked high-pass gives the buzz. Envelope 1, delayed, raises the pitch a little after each note starts, which is the bend. The line climbs through raga Yaman, with its raised fourth.',
    bpm: 76,
    riff: [
      [0, 60, 0.9],
      [1, 64, 0.4],
      [1.5, 66, 0.4],
      [2, 67, 1.4],
      [3.5, 69, 0.4],
      [4, 71, 0.9],
      [5, 69, 0.4],
      [5.5, 67, 0.4],
      [6, 66, 0.9],
      [7, 64, 0.9],
    ],
    steps: [
      {
        title: 'A sawtooth',
        module: 'osc',
        why: 'One bright oscillator.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'mix.vco1': 8,
          'mix.vco2': 0,
        },
        listen: 'a bright buzz.',
      },
      {
        title: 'The bridge’s buzz',
        module: 'filter',
        why: 'A peaked high-pass gives the jangle. EG2/EXT (LPF mod) 1.5.',
        set: {
          'lpf.type': '2',
          'lpf.cutoff': 7.5,
          'lpf.peak': 1,
          'lpmod.eg2': 1.5,
          'hpf.cutoff': 4,
          'hpf.peak': 6.5,
        },
        listen: 'a thin, jangling, buzzing tone.',
      },
      {
        title: 'A plucked string',
        module: 'env',
        why: 'Struck, and ringing down.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 6,
          'eg2.sustain': 2,
          'eg2.release': 4,
          'out.volume': 7.5,
        },
        listen: 'a plucked, ringing note.',
      },
      {
        title: 'Bend after the pluck',
        module: 'mod',
        why: 'Envelope 1 waits, then pushes the pitch up a little. EG1/EXT (pitch) 2.5.',
        set: {
          'eg1.delay': 6,
          'eg1.attack': 6,
          'eg1.release': 2,
          'fmod.eg1': 2.5,
        },
        notes: {
          'eg1.delay': 'the note is heard straight first.',
          'fmod.eg1': 'about a semitone and a half.',
        },
        listen: 'long notes bending upwards as they ring.',
      },
    ],
    context: {
      'fmod.eg1': 'In this sound: how far the bend goes.',
      'hpf.peak': 'In this sound: the buzz of the bridge.',
    },
    tweaks: [
      {
        id: 'fmod.eg1',
        try: 'Raise to 3',
        hear: 'A wider bend, about a whole tone.',
      },
      {
        id: 'eg1.delay',
        try: 'Lower to 3',
        hear: 'The bend starts sooner, on shorter notes too.',
      },
    ],
  },
  {
    id: 'k2-jah-shaka-dub-siren',
    name: 'Sound-System Dub Siren',
    ref: 'A warbling siren sweeping up while held and falling after, the dub siren of Jah Shaka’s sound system',
    artist: 'Jah Shaka',
    tags: ['fx', 'dub', 'reggae', 'sound system'],
    level: 2,
    blurb:
      'A rising, warbling siren that sweeps up while the button is held and falls when it lets go.',
    how: 'A dub siren is an oscillator with a fast wobble and a sweep. The modulation generator’s triangle shakes the pitch quickly, and envelope 1, with a long attack and release, slides the pitch up while the key is held and down after.',
    bpm: 76,
    riff: [
      [0, 57, 1.9],
      [4, 57, 0.9],
      [6, 57, 1.9],
    ],
    steps: [
      {
        title: 'A buzzy pulse',
        module: 'osc',
        why: 'A cutting tone that carries over a sound system.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 4,
          'vco1.scale': '8',
          'mix.vco1': 8,
          'mix.vco2': 0,
        },
        listen: 'a buzzy, nasal tone.',
      },
      {
        title: 'Bright, with a little peak',
        module: 'filter',
        why: 'Mostly open. EG2/EXT (LPF mod) 0.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 6.5,
          'lpf.peak': 3,
          'lpmod.eg2': 0,
          'hpf.cutoff': 2,
          'hpf.peak': 0,
        },
        listen: 'a bright, cutting tone.',
      },
      {
        title: 'The warble',
        module: 'lfo',
        why: 'A fast, deep triangle on the pitch. MG/T.EXT (pitch) 5. MG/T.EXT (HPF mod) 0. MG/T.EXT (LPF mod) 0.',
        set: {
          'mg.wave': 5,
          'mg.freq': 7.5,
          'fmod.mg': 5,
          'hpmod.mg': 0,
          'lpmod.mg': 0,
        },
        notes: {
          'mg.freq': 'about six warbles a second.',
          'fmod.mg': 'about three semitones each way.',
        },
        listen: 'a frantic warble.',
      },
      {
        title: 'The sweep',
        module: 'mod',
        why: 'Envelope 1 slides the pitch up while held and down after. EG1/EXT (pitch) 7.',
        set: {
          'eg1.delay': 0,
          'eg1.attack': 7.5,
          'eg1.release': 7,
          'fmod.eg1': 7,
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 5,
          'eg2.sustain': 10,
          'eg2.release': 7,
          'out.volume': 7,
        },
        notes: {
          'eg1.attack': 'about two seconds up.',
          'eg1.release': 'and slower down.',
          'fmod.eg1': 'about an octave up at the top.',
        },
        listen: 'the siren climbing while held and sinking when let go.',
      },
    ],
    context: {
      'eg1.attack': 'In this sound: how slowly the siren climbs.',
      'mg.freq': 'In this sound: the speed of the warble.',
    },
    tweaks: [
      {
        id: 'mg.wave',
        try: 'Turn to 0 for a reverse saw',
        hear: 'A laser-like, zapping warble.',
      },
      {
        id: 'fmod.eg1',
        try: 'Raise to 8',
        hear: 'A siren that climbs well over an octave.',
      },
    ],
  },
  {
    id: 'k2-javanese-bonang',
    name: 'Gamelan Bonang',
    ref: 'Bright little gongs with off-key overtones interlocking in a pelog-like scale, as in Javanese gamelan',
    artist: 'Javanese gamelan',
    tags: ['keys', 'gamelan', 'world', 'gentle'],
    level: 2,
    blurb: 'Bright, bell-like gongs in a five-note pelog scale, interlocking in a busy pattern.',
    how: 'The bonang is a row of small kettle gongs. Their overtones are not tuned to the note, which the ring position gives: Oscillator 2 a little off an octave and a half above makes partials that ring against the note. The line uses a five-note pelog-like scale, close to C, D♭, E♭, G and A♭.',
    bpm: 96,
    riff: [
      [0, 72, 0.45],
      [0.5, 75, 0.45],
      [1, 73, 0.45],
      [1.5, 72, 0.45],
      [2, 67, 0.45],
      [2.5, 68, 0.45],
      [3, 67, 0.45],
      [3.5, 63, 0.45],
      [4, 72, 0.45],
      [4.5, 75, 0.45],
      [5, 79, 0.45],
      [5.5, 75, 0.45],
      [6, 73, 0.45],
      [6.5, 72, 0.45],
      [7, 68, 0.45],
      [7.5, 67, 0.45],
    ],
    steps: [
      {
        title: 'A gong-like ring',
        module: 'osc',
        why: 'A triangle and an inharmonic ring.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '8',
          'vco2.wave': 'ring',
          'vco2.scale': '4',
          'vco2.pitch': 3.2,
          'mix.vco1': 6,
          'mix.vco2': 5,
        },
        listen: 'a ringing, gong-like tone.',
      },
      {
        title: 'A soft top',
        module: 'filter',
        why: 'Round off the clang. EG2/EXT (LPF mod) 1.5.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 6.2,
          'lpf.peak': 0.5,
          'lpmod.eg2': 1.5,
          'hpf.cutoff': 2,
          'hpf.peak': 0,
        },
        listen: 'a warm, bright gong.',
      },
      {
        title: 'Struck gongs',
        module: 'env',
        why: 'A strike and a long ring.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 6.4,
          'eg2.sustain': 1,
          'eg2.release': 5,
          'out.volume': 8,
        },
        listen: 'an interlocking, shimmering gong pattern.',
      },
    ],
    context: {
      'vco2.pitch': 'In this sound: the gong’s metal. Move it for a different gong.',
    },
    tweaks: [
      {
        id: 'eg2.decay',
        try: 'Raise to 7.5',
        hear: 'Long, washing gongs, like a large gamelan.',
      },
    ],
  },
  {
    id: 'k2-forest-nativity-sanza',
    name: 'Electric Sanza',
    ref: 'A soft, woody thumb piano with a metallic twang, circling a gentle pattern like a Central African sanza',
    artist: 'Central African sanza',
    tags: ['pluck', 'african', 'world', 'gentle', '80s'],
    level: 1,
    blurb: 'A soft, woody thumb piano playing a gentle, circling pattern.',
    how: 'A sanza, or thumb piano, is a row of tuned metal tongues plucked with the thumbs. A triangle with a touch of ring modulation gives the soft, slightly metallic tone, and a short pluck with a little ring after gives the tongue’s twang.',
    bpm: 104,
    riff: [
      [0, 67, 0.4],
      [0.5, 72, 0.4],
      [1, 64, 0.4],
      [1.5, 69, 0.4],
      [2, 67, 0.4],
      [2.5, 72, 0.4],
      [3, 62, 0.4],
      [3.5, 67, 0.4],
      [4, 65, 0.4],
      [4.5, 72, 0.4],
      [5, 64, 0.4],
      [5.5, 69, 0.4],
      [6, 62, 0.4],
      [6.5, 67, 0.4],
      [7, 60, 0.4],
      [7.5, 64, 0.4],
    ],
    steps: [
      {
        title: 'Soft and slightly metallic',
        module: 'osc',
        why: 'The ring kept low.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '8',
          'vco2.wave': 'ring',
          'vco2.scale': '4',
          'vco2.pitch': 3.8,
          'mix.vco1': 8,
          'mix.vco2': 2.5,
        },
        listen: 'a soft tone with a metallic glint.',
      },
      {
        title: 'Woody',
        module: 'filter',
        why: 'The low-pass rounds it; a little high-pass takes the boom. EG2/EXT (LPF mod) 2.5.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 5.6,
          'lpf.peak': 1,
          'lpmod.eg2': 2.5,
          'hpf.cutoff': 2.5,
          'hpf.peak': 0,
        },
        listen: 'a soft, woody pluck.',
      },
      {
        title: 'A short twang',
        module: 'env',
        why: 'Struck, and gone quickly.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 5,
          'eg2.sustain': 0,
          'eg2.release': 3,
          'out.volume': 8.5,
        },
        listen: 'a gentle, circling thumb piano.',
      },
    ],
    context: {
      'mix.vco2': 'In this sound: the metal in the tongues.',
    },
    tweaks: [
      {
        id: 'eg2.decay',
        try: 'Raise to 6',
        hear: 'A longer ring, more like a kalimba.',
      },
    ],
  },
  {
    id: 'k2-chiptune-octave-flicker',
    name: 'Chiptune Octave Flicker',
    ref: 'A thin pulse flicking to its octave and back so fast it fuses into one buzzing 8-bit tone',
    artist: 'Chiptune',
    tags: ['lead', 'chiptune', 'games', 'retro'],
    level: 3,
    blurb:
      'A thin pulse that flickers between each note and its octave so fast it sounds like one bright, buzzing tone.',
    how: 'Old game consoles had too few voices for chords, so their music flicked one voice between notes faster than the ear can follow. Patched into TOTAL, the modulation generator’s pulse output jumps the pitch up an octave and back at about fifteen times a second, with the MG/T.EXT (pitch) knob at full. A narrow pulse wave gives the console’s thin tone.',
    bpm: 140,
    riff: [
      [0, 72, 0.4],
      [0.5, 72, 0.4],
      [1, 76, 0.4],
      [1.5, 79, 0.9],
      [2.5, 76, 0.4],
      [3, 72, 0.9],
      [4, 74, 0.4],
      [4.5, 74, 0.4],
      [5, 77, 0.4],
      [5.5, 81, 0.9],
      [6.5, 79, 0.4],
      [7, 77, 0.9],
    ],
    steps: [
      {
        title: 'A thin pulse',
        module: 'osc',
        why: 'A quarter-width pulse, like a console’s.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 6,
          'vco1.scale': '8',
          'mix.vco1': 8,
          'mix.vco2': 0,
        },
        listen: 'a thin, reedy tone.',
      },
      {
        title: 'Open filters',
        module: 'filter',
        why: 'Nothing taken away. EG2/EXT (LPF mod) 0.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 9,
          'lpf.peak': 0,
          'lpmod.eg2': 0,
          'hpf.cutoff': 1,
          'hpf.peak': 0,
        },
        listen: 'a bright, raw pulse.',
      },
      {
        title: 'Flick an octave',
        module: 'patch',
        why: 'The MG’s pulse output goes into TOTAL, which feeds every MG/T.EXT knob. Cable MG OUT (pulse) → TOTAL. MG/T.EXT (pitch) 10. MG/T.EXT (HPF mod) 0. MG/T.EXT (LPF mod) 0.',
        set: {
          'mg.wave': 5,
          'mg.freq': 9.3,
          'fmod.mg': 10,
          'hpmod.mg': 0,
          'lpmod.mg': 0,
        },
        notes: {
          'mg.wave': 'an even square at the pulse output.',
          'mg.freq': 'about fifteen flicks a second.',
          'fmod.mg': 'at full, the pulse raises the pitch exactly an octave.',
          'hpmod.mg': 'kept at 0: only the pitch should flick.',
        },
        cables: [['j.mgPulse', 'j.total']],
        listen: 'every note shimmering between itself and its octave.',
      },
      {
        title: 'Even notes',
        module: 'env',
        why: 'Full while held, cut cleanly.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4,
          'eg2.sustain': 9,
          'eg2.release': 1,
          'out.volume': 7.5,
        },
        listen: 'a bright, 8-bit melody.',
      },
    ],
    context: {
      'mg.freq': 'In this sound: the speed of the flicker. Slower and it turns into a trill.',
      'fmod.mg': 'In this sound: the interval. At 10 it is an octave; near 7.6 a fifth.',
    },
    tweaks: [
      {
        id: 'fmod.mg',
        try: 'Lower to 7.6',
        hear: 'A flicker to the fifth instead: a power-chord shimmer.',
      },
      {
        id: 'mg.freq',
        try: 'Lower to 7',
        hear: 'A slow trill you can hear as two notes.',
      },
    ],
  },
  {
    id: 'k2-branca-feedback-guitar',
    name: 'Feedback Guitar Army',
    ref: 'A roaring, tremolo-picked power fifth feeding back into a howl, like a wall of no-wave guitars',
    artist: 'No wave',
    tags: ['lead', 'no wave', 'noise rock', '80s'],
    level: 3,
    blurb:
      'A roaring, tremolo-picked fifth that feeds back into a howl, like a wall of electric guitars.',
    how: 'Two sawtooths a fifth apart are a power chord. The output fed back into EXT SIGNAL IN overdrives the filters, and the peaked low-pass picks out a ringing overtone that sings above the roar. Fast repeated notes are the tremolo picking.',
    bpm: 132,
    riff: [
      [0, 45, 0.22],
      [0.25, 45, 0.22],
      [0.5, 45, 0.22],
      [0.75, 45, 0.22],
      [1, 45, 0.22],
      [1.25, 45, 0.22],
      [1.5, 45, 0.22],
      [1.75, 45, 0.22],
      [2, 48, 0.22],
      [2.25, 48, 0.22],
      [2.5, 48, 0.22],
      [2.75, 48, 0.22],
      [3, 43, 0.22],
      [3.25, 43, 0.22],
      [3.5, 43, 0.22],
      [3.75, 43, 0.22],
    ],
    steps: [
      {
        title: 'A power chord',
        module: 'osc',
        why: 'Two sawtooths a fifth apart.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 2.92,
          'mix.vco1': 7,
          'mix.vco2': 7,
        },
        listen: 'a raw, open fifth.',
      },
      {
        title: 'A singing filter',
        module: 'filter',
        why: 'FILTER 2, peaked, so an overtone rings out. EG2/EXT (LPF mod) 1.',
        set: {
          'lpf.type': '2',
          'lpf.cutoff': 6,
          'lpf.peak': 6.5,
          'lpmod.eg2': 1,
          'hpf.cutoff': 2,
          'hpf.peak': 2,
        },
        listen: 'a ringing, metallic roar.',
      },
      {
        title: 'Picked notes',
        module: 'env',
        why: 'Each sixteenth a pick stroke.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4.6,
          'eg2.sustain': 6,
          'eg2.release': 3,
          'out.volume': 6.5,
        },
        listen: 'a churning tremolo.',
      },
      {
        title: 'Feedback',
        module: 'patch',
        why: 'The output back into the filters. Cable SIGNAL OUT → EXT SIGNAL IN.',
        cables: [['j.signalOut', 'j.extIn']],
        listen: 'the roar thickening and howling. Turn VOLUME up for more.',
      },
    ],
    context: {
      'lpf.peak': 'In this sound: the overtone that sings over the roar.',
      'out.volume': 'In this sound: also how hard it feeds back.',
    },
    tweaks: [
      {
        id: 'out.volume',
        try: 'Raise to 8',
        hear: 'A howling, uncontrolled wall.',
      },
    ],
  },
  {
    id: 'k2-the-bottle-soul-jazz-lead',
    name: 'Soul-Jazz Synth Flute',
    ref: 'A soft, flute-like line with a gentle vibrato playing the blues, for early-1970s soul jazz',
    artist: 'Soul jazz',
    tags: ['lead', 'soul jazz', 'funk', '70s'],
    level: 1,
    blurb: 'A soft, flute-like synth playing a bluesy line with a gentle vibrato.',
    how: 'A triangle with a little square, through a soft low-pass, with a vibrato from the modulation generator. Early-70s soul jazz often put a synth or a flute on the hook; this is between the two.',
    bpm: 104,
    riff: [
      [0, 67, 0.4],
      [0.5, 70, 0.4],
      [1, 72, 0.9],
      [2, 70, 0.4],
      [2.5, 67, 0.4],
      [3, 65, 0.9],
      [4, 67, 0.4],
      [4.5, 70, 0.4],
      [5, 72, 0.4],
      [5.5, 75, 0.9],
      [6.5, 72, 0.4],
      [7, 70, 0.9],
    ],
    steps: [
      {
        title: 'Triangle and square',
        module: 'osc',
        why: 'Soft with a little body.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '8',
          'vco2.wave': 'sq',
          'vco2.scale': '8',
          'vco2.pitch': 0,
          'mix.vco1': 8,
          'mix.vco2': 3,
        },
        listen: 'a soft, flute-like tone.',
      },
      {
        title: 'Soften',
        module: 'filter',
        why: 'A gentle low-pass. EG2/EXT (LPF mod) 1.5.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 5.6,
          'lpf.peak': 1,
          'lpmod.eg2': 1.5,
          'hpf.cutoff': 1.5,
          'hpf.peak': 0,
        },
        listen: 'a warm, breathy lead.',
      },
      {
        title: 'Vibrato',
        module: 'lfo',
        why: 'A steady, gentle vibrato. MG/T.EXT (pitch) 1.6. MG/T.EXT (HPF mod) 0. MG/T.EXT (LPF mod) 0.',
        set: {
          'mg.wave': 5,
          'mg.freq': 6.8,
          'fmod.mg': 1.6,
          'hpmod.mg': 0,
          'lpmod.mg': 0,
        },
        listen: 'a lightly singing line.',
      },
      {
        title: 'Soft notes',
        module: 'env',
        why: 'A gentle start and end.',
        set: {
          'eg2.attack': 2,
          'eg2.hold': 0,
          'eg2.decay': 5,
          'eg2.sustain': 9,
          'eg2.release': 3,
          'out.volume': 8,
        },
        listen: 'a bluesy, singing hook.',
      },
    ],
    context: {
      'fmod.mg': 'In this sound: the vibrato depth.',
    },
    tweaks: [
      {
        id: 'mix.vco2',
        try: 'Raise to 6',
        hear: 'A reedier tone, closer to a clarinet.',
      },
    ],
  },
  {
    id: 'k2-at-les-detroit-dyad-stab',
    name: 'Detroit Minor-Seventh Stab',
    ref: 'A soft, resonant minor-seventh stab hanging over a deep groove, as in Carl Craig’s "At Les"',
    artist: 'Carl Craig',
    tags: ['keys', 'detroit techno', 'stab', '90s'],
    level: 2,
    blurb: 'A soft, resonant two-note stab on a minor seventh, hanging over a deep groove.',
    how: 'Two oscillators a minor seventh apart give the open, unresolved colour of Detroit chords. A resonant filter plucked by envelope 2 with a medium decay makes each stab bloom and fade. This describes the style of playing, not the exact sound on the record.',
    bpm: 124,
    riff: [
      [0, 57, 0.6],
      [1.5, 57, 0.4],
      [2.5, 55, 0.6],
      [4, 57, 0.6],
      [5.5, 60, 0.4],
      [6.5, 55, 1.4],
    ],
    steps: [
      {
        title: 'A minor seventh',
        module: 'osc',
        why: 'Oscillator 2 ten semitones above Oscillator 1.',
        set: {
          'vco1.wave': 'rsaw',
          'vco1.scale': '8',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 4.17,
          'mix.vco1': 7,
          'mix.vco2': 6,
        },
        notes: {
          'vco2.pitch': 'ten semitones: a minor seventh.',
        },
        listen: 'an open, unresolved two-note chord.',
      },
      {
        title: 'A resonant bloom',
        module: 'filter',
        why: 'Envelope 2 opens the resonant low-pass on each stab. EG2/EXT (LPF mod) 4.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 4.2,
          'lpf.peak': 5,
          'lpmod.eg2': 4,
          'hpf.cutoff': 2,
          'hpf.peak': 0,
        },
        listen: 'a dark chord with a ringing pluck.',
      },
      {
        title: 'Bloom and fade',
        module: 'env',
        why: 'A medium decay so the stab rings a moment.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 5.6,
          'eg2.sustain': 2,
          'eg2.release': 4,
          'out.volume': 8,
        },
        listen: 'deep, hanging stabs.',
      },
    ],
    context: {
      'vco2.pitch': 'In this sound: the chord. 2.92 is a fifth; 1.25 a minor third.',
    },
    tweaks: [
      {
        id: 'vco2.pitch',
        try: 'Try 1.25',
        hear: 'A minor third: a darker, sadder stab.',
      },
    ],
  },
  {
    id: 'k2-flesh-new-beat-bass',
    name: 'Slow New-Beat Bass',
    ref: 'EBM slowed to a crawl: the heavy, menacing snarl of A Split-Second’s "Flesh" and Belgian new beat',
    artist: 'A Split-Second',
    tags: ['bass', 'new beat', 'ebm', '80s'],
    level: 2,
    blurb:
      'A heavy, slow, menacing bass, EBM pitched down to a crawl the way Belgian clubs played it.',
    how: 'Belgian new beat began with EBM records played slower than they were cut. A sawtooth and a square an octave down, through a resonant FILTER 2, plucked so each note snarls, at a slow, heavy tempo. This describes the style of playing, not the exact sound on the record.',
    bpm: 108,
    riff: [
      [0, 48, 0.4],
      [0.5, 48, 0.4],
      [1, 51, 0.4],
      [1.5, 48, 0.4],
      [2, 48, 0.4],
      [2.5, 53, 0.4],
      [3, 51, 0.4],
      [3.5, 46, 0.4],
    ],
    steps: [
      {
        title: 'Saw over a square',
        module: 'osc',
        why: 'Weight and bite.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 0,
          'vco1.scale': '16',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0,
          'mix.vco1': 7,
          'mix.vco2': 6,
        },
        listen: 'a heavy, buzzing tone.',
      },
      {
        title: 'A snarling filter',
        module: 'filter',
        why: 'FILTER 2 with peak, plucked by envelope 2. EG2/EXT (LPF mod) 4.5.',
        set: {
          'lpf.type': '2',
          'lpf.cutoff': 3.6,
          'lpf.peak': 5.5,
          'lpmod.eg2': 4.5,
          'hpf.cutoff': 1.5,
          'hpf.peak': 2,
        },
        listen: 'a snarling, dark bass.',
      },
      {
        title: 'Heavy notes',
        module: 'env',
        why: 'A medium decay and some sustain.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4.4,
          'eg2.sustain': 4,
          'eg2.release': 2,
          'out.volume': 8,
        },
        listen: 'a slow, menacing crawl.',
      },
    ],
    context: {
      'lpf.peak': 'In this sound: the snarl.',
    },
    tweaks: [
      {
        id: 'eg2.decay',
        try: 'Lower to 3.6',
        hear: 'Tighter, more mechanical notes.',
      },
    ],
  },
  {
    id: 'k2-satie-gymnopedie-keys',
    name: 'Gymnopédie Keys',
    ref: 'Erik Satie — Gymnopédie No. 1 (1888)',
    artist: 'Erik Satie',
    tags: ['keys', 'classical', 'gentle', 'soft', 'calm'],
    level: 1,
    blurb:
      'The calm, drifting opening melody of Satie’s first Gymnopédie, on a soft, bell-like tone.',
    how: 'The riff is the melody’s first phrase from Satie’s score, which is in the public domain, played as one line in three-four time without its accompaniment, and moved to start on the beat rather than after the score’s opening rest. A triangle with a quiet square an octave below gives a soft, round tone, struck gently and left to ring.',
    bpm: 72,
    riff: [
      [0, 78, 0.9],
      [1, 81, 0.9],
      [2, 79, 0.9],
      [3, 78, 0.9],
      [4, 73, 0.9],
      [5, 71, 0.9],
      [6, 73, 0.9],
      [7, 74, 0.9],
      [8, 69, 3.9],
    ],
    steps: [
      {
        title: 'A soft, round tone',
        module: 'osc',
        why: 'A triangle, with a square an octave below for warmth.',
        set: {
          'vco1.wave': 'tri',
          'vco1.scale': '8',
          'vco2.wave': 'sq',
          'vco2.scale': '16',
          'vco2.pitch': 0,
          'mix.vco1': 8,
          'mix.vco2': 2,
        },
        notes: {
          'vco2.scale': 'an octave below Oscillator 1.',
        },
        listen: 'a soft tone with a little warmth underneath.',
      },
      {
        title: 'Gentle',
        module: 'filter',
        why: 'A soft low-pass, opened slightly as each note is struck. EG2/EXT (LPF mod) 2.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 5,
          'lpf.peak': 0,
          'lpmod.eg2': 2,
          'hpf.cutoff': 1,
          'hpf.peak': 0,
        },
        listen: 'a mellow, rounded tone.',
      },
      {
        title: 'Struck gently, left to ring',
        module: 'env',
        why: 'A soft start and a long fade.',
        set: {
          'eg2.attack': 1.5,
          'eg2.hold': 0,
          'eg2.decay': 7,
          'eg2.sustain': 4,
          'eg2.release': 6,
          'out.volume': 8.5,
        },
        listen: 'a calm, drifting melody.',
      },
    ],
    context: {
      'eg2.release': 'In this sound: how long each note lingers after the next begins.',
    },
    tweaks: [
      {
        id: 'mix.vco2',
        try: 'Raise to 5',
        hear: 'A fuller, organ-like tone.',
      },
    ],
  },
  {
    id: 'k2-mittoo-bubble-organ',
    name: 'Reggae Bubble Organ',
    ref: 'A hollow organ bouncing low and high in eighths: the bubble under a 1960s reggae groove',
    artist: 'Reggae organ',
    tags: ['keys', 'reggae', 'organ', '60s'],
    level: 1,
    blurb:
      'A bouncing, hollow organ “bubble”, the shuffling eighth-note pattern under a reggae groove.',
    how: 'The bubble is an organ part that bounces between low and high notes in eighths. Two squares an octave apart sound like drawbar organ, with no filter movement and a quick cut-off between notes, so it bounces rather than drones.',
    bpm: 76,
    riff: [
      [0, 55, 0.35],
      [0.5, 67, 0.35],
      [1, 59, 0.35],
      [1.5, 67, 0.35],
      [2, 55, 0.35],
      [2.5, 67, 0.35],
      [3, 59, 0.35],
      [3.5, 67, 0.35],
      [4, 53, 0.35],
      [4.5, 65, 0.35],
      [5, 57, 0.35],
      [5.5, 65, 0.35],
      [6, 53, 0.35],
      [6.5, 65, 0.35],
      [7, 57, 0.35],
      [7.5, 65, 0.35],
    ],
    steps: [
      {
        title: 'Two squares an octave apart',
        module: 'osc',
        why: 'Like two organ drawbars.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 0,
          'vco1.scale': '8',
          'vco2.wave': 'sq',
          'vco2.scale': '4',
          'vco2.pitch': 0,
          'mix.vco1': 7,
          'mix.vco2': 5,
        },
        listen: 'a hollow organ tone.',
      },
      {
        title: 'A still filter',
        module: 'filter',
        why: 'Rounded, and not moving. EG2/EXT (LPF mod) 0.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 5.8,
          'lpf.peak': 0,
          'lpmod.eg2': 0,
          'hpf.cutoff': 2,
          'hpf.peak': 0,
        },
        listen: 'a mellow organ.',
      },
      {
        title: 'Organ notes',
        module: 'env',
        why: 'Full at once, cut at once.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4,
          'eg2.sustain': 10,
          'eg2.release': 1,
          'out.volume': 8,
        },
        listen: 'a bouncing, shuffling bubble.',
      },
    ],
    context: {
      'mix.vco2': 'In this sound: the upper drawbar.',
    },
    tweaks: [
      {
        id: 'vco2.scale',
        try: 'Switch to 2′',
        hear: 'A higher, whistling drawbar on top.',
      },
    ],
  },
  {
    id: 'k2-egypt-egypt-zap-bass',
    name: 'Electro Zap Bass',
    ref: 'Every note zaps down into place: Egyptian Lover’s "Egypt, Egypt" and early West Coast electro',
    artist: 'Egyptian Lover',
    tags: ['bass', 'electro', 'west coast', '80s'],
    level: 2,
    blurb:
      'A punchy bass whose every note zaps down into place, the sound of early West Coast electro.',
    how: 'Envelope 1 lifts the pitch at the start of each note, and with the riff’s short notes it falls straight back down over its release. The quick fall is the zap. A square and a sawtooth give it body, and a pluck from envelope 2 keeps it tight. This describes the style of playing, not the exact sound on the record.',
    bpm: 126,
    riff: [
      [0, 38, 0.2],
      [0.75, 38, 0.2],
      [1.5, 41, 0.2],
      [2, 38, 0.2],
      [2.75, 36, 0.2],
      [3.25, 38, 0.2],
      [3.5, 43, 0.2],
    ],
    steps: [
      {
        title: 'Square and saw',
        module: 'osc',
        why: 'Body and edge.',
        set: {
          'vco1.wave': 'pulse',
          'vco1.pw': 0,
          'vco1.scale': '16',
          'vco2.wave': 'rsaw',
          'vco2.scale': '8',
          'vco2.pitch': 0,
          'mix.vco1': 7,
          'mix.vco2': 5,
        },
        listen: 'a buzzy bass tone.',
      },
      {
        title: 'A plucked filter',
        module: 'filter',
        why: 'Plucked by envelope 2. EG2/EXT (LPF mod) 4.',
        set: {
          'lpf.type': '1',
          'lpf.cutoff': 3.8,
          'lpf.peak': 3.5,
          'lpmod.eg2': 4,
          'hpf.cutoff': 1,
          'hpf.peak': 0,
        },
        listen: 'a punchy, dark pluck.',
      },
      {
        title: 'The zap',
        module: 'mod',
        why: 'Envelope 1 jumps the pitch up and lets it fall when the key is let go. EG1/EXT (pitch) 5.',
        set: {
          'eg1.delay': 0,
          'eg1.attack': 0,
          'eg1.release': 2.5,
          'fmod.eg1': 5,
        },
        notes: {
          'eg1.release': 'the speed of the fall.',
          'fmod.eg1': 'how far up the zap starts.',
        },
        listen: 'every note zapping down into place.',
      },
      {
        title: 'A tight note',
        module: 'env',
        why: 'A short pluck that rings past the short key press.',
        set: {
          'eg2.attack': 0,
          'eg2.hold': 0,
          'eg2.decay': 4.6,
          'eg2.sustain': 0,
          'eg2.release': 4,
          'out.volume': 8.5,
        },
        listen: 'a tight, zapping electro bass.',
      },
    ],
    context: {
      'fmod.eg1': 'In this sound: the size of the zap.',
      'eg1.release': 'In this sound: how fast it falls.',
    },
    tweaks: [
      {
        id: 'eg1.release',
        try: 'Raise to 4',
        hear: 'A slow, laser-like fall.',
      },
      {
        id: 'fmod.eg1',
        try: 'Lower to 3',
        hear: 'A small blip rather than a zap.',
      },
    ],
  },
];
