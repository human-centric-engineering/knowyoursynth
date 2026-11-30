/**
 * The DeepMind 12D's library sounds, as specs for `lesson-writer.ts`: converted from its JSON (t-352), and written
 * here from now on. After an edit, write the library again and run its check:
 *
 *   npx tsx scripts/app/sounds/write.ts deepmind-12d
 *   npm run check:synths -- deepmind-12d --compare
 *
 * See `.context/app/sound-specs.md`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';

export const SOUNDS: SoundSpec[] = [
  {
    id: 'jump-brass',
    name: 'Bright Poly Brass',
    ref: 'Fat, bright sawtooth chords with a bite on every stab, the brass of Van Halen’s "Jump"',
    artist: 'Van Halen',
    tags: ['brass', 'rock', '80s'],
    level: 1,
    blurb: 'Big, bright chords with a quick bite at the front of every stab.',
    how: 'Every voice plays OSC 1’s sawtooth with OSC 2 detuned slightly against it, so each note of the chord is already thick. The filter starts part-closed and the VCF envelope flicks it open and back down on each chord, which gives the brassy "blat". Twelve voices mean every note of the chord gets its own filter and envelope.',
    bpm: 132,
    riff: [
      [0, 59, 0.4],
      [0, 62, 0.4],
      [0, 67, 0.4],
      [0.5, 59, 0.4],
      [0.5, 62, 0.4],
      [0.5, 67, 0.4],
      [1.5, 60, 0.45],
      [1.5, 64, 0.45],
      [1.5, 67, 0.45],
      [2, 60, 0.9],
      [2, 64, 0.9],
      [2, 67, 0.9],
      [3, 62, 0.9],
      [3, 65, 0.9],
      [3, 69, 0.9],
    ],
    steps: [
      {
        title: 'A sawtooth and a square, slightly apart',
        module: 'osc',
        why: 'OSC 1 and OSC 2 (the two oscillators, which make the raw tone) are set up so every note of a chord is already two slightly different waves. That doubling is what makes poly brass sound thick rather than thin.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'osc2.level': 8,
          'osc2.pitch': 0.12,
          'osc2.toneMod': 2,
        },
        notes: {
          'osc1.pulse':
            'OSC 1’s sawtooth carries every harmonic, the bright, buzzy raw material brass needs. OSC 1 has no level fader; it is always in.',
          'osc2.level':
            'brings OSC 2’s square in a little under OSC 1. At 0 it is silent; higher makes it an equal partner.',
          'osc2.pitch':
            'tunes OSC 2 a tenth of a semitone sharp. Too small to hear as out of tune, but the two waves drift in and out of phase.',
          'osc2.toneMod':
            'cuts a small gap into OSC 2’s square, making it a little thinner and buzzier so it blends with the saw.',
        },
        listen:
          'a slow beating on a held chord. Set PITCH back to 0 and the chord goes still and narrower.',
      },
      {
        title: 'Close the filter part way',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass filter in each voice: it keeps the lows and cuts the highs. Pulling it down from fully open takes the fizz off, so the envelope in the next step has room to add bite.',
        set: {
          'vcf.freq': 4.2,
          'vcf.res': 1.5,
          'vcf.kybd': 5,
        },
        notes: {
          'vcf.freq':
            'the cutoff. Between stabs the chords now sound darker and rounder; up brightens, down muffles.',
          'vcf.res':
            'resonance, a small boost at the cutoff. Just enough edge to sound brassy rather than woolly; much more and it starts to whistle.',
          'vcf.kybd':
            'keyboard tracking. Higher notes open the filter further, so the top of a chord does not go dull next to the bottom.',
        },
        listen:
          'play a chord and move FREQ between 3 and 6. Low is a muted horn, high is closer to the bright stab.',
      },
      {
        title: 'Let the VCF envelope open it on each stab',
        module: 'env',
        why: 'An envelope is a shape that runs each time you play. The DeepMind has three sharing one set of A, D, S and R faders (attack, decay, sustain, release); pressing VCF points them at the filter envelope. This is the brassy “blat” on each stab. Envelope select VCF, CURVES Off: the faders now move the filter envelope, and set stage times rather than stage shapes.',
        set: {
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 1.2,
          'vcfEnv.decay': 4.2,
          'vcfEnv.sustain': 4,
          'vcfEnv.release': 3.2,
          'vcf.env': 5.5,
        },
        notes: {
          'vcfEnv.attack':
            'a very quick rise, so the brightness arrives almost at once, with the slight swell of a horn.',
          'vcfEnv.sustain':
            'the cutoff falls back over about a fifth of a second and holds at 40 % while the chord is held. Longer decay gives a slower “waah”.',
          'vcfEnv.release': 'how quickly the filter closes after you let go.',
          'vcf.env':
            'how far the envelope lifts the cutoff above 619 Hz. Lower for a softer horn section, higher for more bite.',
        },
        listen:
          'a bright bite at the front of each stab, then the tone settling. Set ENV to 0 and the chords go flat and dull.',
      },
      {
        title: 'Shape the loudness',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) sets each voice’s loudness, and its envelope shapes that level over time. Stabs want an instant start, a full body while held and a clean stop. Envelope select VCA, CURVES Off: the faders now move the loudness envelope; the filter envelope keeps its settings.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0.6,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 9,
          'vcaEnv.release': 3,
        },
        notes: {
          'vcaEnv.attack': 'full level almost at once, so the punch lines up with the filter bite.',
          'vcaEnv.sustain':
            'the level dips only a little after the start, so held chords stay loud.',
          'vcaEnv.release': 'short, so each stab stops quickly rather than smearing into the next.',
        },
        listen:
          'play short stabs in a rhythm. Raise R to 6 and the gaps fill in; bring it back and the stabs are tight again.',
      },
    ],
    context: {
      'vcf.env':
        'In this sound: how far each stab opens the filter. Lower it for a softer horn section, raise it for more bite.',
      'vcfEnv.decay': 'In this sound: the length of the bite. Longer gives a slower "waah".',
      'osc2.pitch': 'In this sound: the slight detune that thickens each note.',
    },
    tweaks: [
      {
        id: 'vcf.env',
        try: 'Move between 3 and 8 while the chords play',
        hear: 'From mellow pads to snarling brass.',
      },
      {
        id: 'vcf.twoPole',
        try: 'Switch 2 POLE on',
        hear: 'Thinner and brighter, closer to a Roland than an Oberheim.',
      },
    ],
  },
  {
    id: 'sync-lead',
    name: 'Tearing Sync Lead',
    ref: 'A synced lead that tears down from a high whine on every note, as on The Cars’ "Let’s Go"',
    artist: 'The Cars',
    tags: ['lead', 'new wave', '80s'],
    level: 2,
    blurb: 'A hard, tearing lead whose tone sweeps down at the start of each note.',
    how: 'SYNC makes OSC 2 restart with every cycle of OSC 1, so OSC 2’s own pitch changes its tone rather than its note. The MOD envelope is sent to OSC 2’s pitch: each note starts with OSC 2 far above OSC 1 and sweeps down, which is the tearing sound. MONO mode with portamento makes it a lead line.',
    bpm: 120,
    riff: [
      [0, 64, 0.45],
      [0.5, 67, 0.45],
      [1, 69, 0.9],
      [2, 72, 0.45],
      [2.5, 71, 0.45],
      [3, 67, 0.9],
    ],
    steps: [
      {
        title: 'One note at a time',
        module: 'mode',
        why: 'A lead line wants one note at a time, with the pitch sliding from one to the next. On the DeepMind that is a POLYPHONY setting in a display menu, not a switch on the panel. Display page POLY EDIT: the amber EDIT button opens the POLY menu on the screen. It changes what you see, not the sound.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono',
          'glide.time': 1.2,
        },
        notes: {
          'voice.mode':
            'one note at a time; a new key takes over from the last, as on a mono synth.',
          'glide.time':
            'the glide time between notes. Short, so runs slur just a little; higher gives a slower swoop.',
        },
        listen: 'play a run of notes. The pitch slides quickly between them instead of jumping.',
      },
      {
        title: 'Sync OSC 2 and bring it in',
        module: 'osc',
        why: 'Hard sync is the source of the tearing tone. OSC 2 (the second oscillator) is forced to restart every time OSC 1 does, so it follows OSC 1’s pitch, and its own PITCH changes the tone rather than the note.',
        set: {
          'osc2.sync': true,
          'osc1.saw': false,
          'osc1.pulse': false,
          'osc2.level': 10,
          'osc2.pitch': 5,
        },
        notes: {
          'osc2.sync': 'locks OSC 2 to OSC 1’s cycle.',
          'osc1.pulse':
            'OSC 1 has no level fader, so switching both its waves off is how you take it out of the sound. It still drives the sync.',
          'osc2.level': 'OSC 2 at full level, now the only thing you hear.',
          'osc2.pitch':
            'pushes OSC 2 up a fourth. Because of sync the note stays put and the wave gets a harsher, more nasal edge. Higher is more tearing.',
        },
        listen:
          'hold a note and slowly move PITCH up from 0. The pitch stays the same while the tone sweeps and snarls.',
      },
      {
        title: 'Sweep it with the MOD envelope',
        module: 'mod',
        why: 'Now an envelope moves OSC 2’s pitch, so the sync sweep happens by itself on every note. OSC EDIT is where the DeepMind chooses what bends each oscillator’s pitch. Display page OSC EDIT: opens the oscillator menu on the screen.',
        set: {
          'ui.page': 'osc',
          'osc2.pmSrc': 'modEnv',
          'osc2.pitchMod': 5.5,
        },
        notes: {
          'osc2.pmSrc':
            'OSC 2’s pitch modulation (PMOD) now comes from the MOD envelope, the third of the three envelopes, instead of LFO 1.',
          'osc2.pitchMod':
            'how far the envelope pushes OSC 2 up at its peak, nearly an octave above where it rests. More gives a longer, more dramatic tear.',
        },
        listen:
          'each note now starts much harsher and slides part of the way back over about 0.4 s, then holds. The MOD envelope still has its starting sustain of 50 %; the next step lets it fall all the way.',
      },
      {
        title: 'Make the MOD envelope a falling sweep',
        module: 'env',
        why: 'Press MOD so the A, D, S and R faders (attack, decay, sustain, release) move the MOD envelope. Shaped as a quick fall to nothing, it makes the tearing swoop at the start of every note. Envelope select MOD, CURVES Off: the faders now move the MOD envelope and set times, not curve shapes.',
        set: {
          'env.select': 'mod',
          'env.curves': false,
          'modEnv.attack': 0,
          'modEnv.decay': 5.2,
          'modEnv.sustain': 0,
          'modEnv.release': 3,
        },
        notes: {
          'modEnv.attack':
            'the envelope jumps straight to its peak, so each note starts at the top of the sweep.',
          'modEnv.sustain':
            'OSC 2 slides down over nearly half a second and lands on its resting PITCH. Shorter decay is a quick zap; longer is a slow dive.',
          'modEnv.release': 'matters little here, as the envelope has already fallen to zero.',
        },
        listen:
          'a “neeow” on every note as the tone tears down and settles. Sweep D while playing to hear it tighten and stretch.',
      },
      {
        title: 'Open the filter',
        module: 'filter',
        why: 'Sync puts strong upper harmonics into the sound, and they are the tear, so the VCF (voltage-controlled filter, a low-pass that cuts the highs) stays mostly open. This step trims the very top and adds a little edge.',
        set: {
          'vcf.freq': 8.2,
          'vcf.res': 2,
        },
        notes: {
          'vcf.freq':
            'high enough to keep the bite, but the harshest fizz is gone. Pull it down and the lead gets thicker and darker.',
          'vcf.res':
            'resonance, a small boost at the cutoff. Sharpens the sweep slightly; much more and it starts to whistle.',
        },
        listen:
          'compare FREQ at 10 and at 8.2. The sweep keeps its tear but sits less harshly in a mix.',
      },
    ],
    context: {
      'osc2.pitchMod':
        'In this sound: the depth of the sweep. More gives a longer, more dramatic tear.',
      'osc2.pitch':
        'In this sound: where the sweep settles. Move it and the held tone changes colour.',
    },
    tweaks: [
      {
        id: 'modEnv.decay',
        try: 'Set between 3 and 7',
        hear: 'A snappy zap at 3, a slow vowel-like sweep at 7.',
      },
      {
        id: 'osc2.pitch',
        try: 'Slide it from 0 to 12 while holding a note',
        hear: 'The classic sync sweep, done by hand.',
      },
    ],
  },
  {
    id: 'arp-pulse',
    name: 'Pulsing Arpeggio',
    ref: 'A soft, plucked sixteenth-note pattern slowly changing colour, as in Tangerine Dream’s "Love on a Real Train"',
    artist: 'Tangerine Dream',
    tags: ['seq', 'ambient', '80s'],
    level: 1,
    blurb: 'A held chord turned into a steady, plucked sixteenth-note pattern.',
    how: 'The arpeggiator turns a held chord into a stream of single notes at the tempo of the RATE fader. Each note is short, and the VCF envelope gives it a pluck. LFO 2, set to a slow triangle, sweeps the filter over several bars so the pattern keeps changing colour.',
    bpm: 100,
    riff: [
      [0, 57, 3.9],
      [0, 60, 3.9],
      [0, 64, 3.9],
      [4, 55, 3.9],
      [4, 59, 3.9],
      [4, 62, 3.9],
    ],
    steps: [
      {
        title: 'Turn the arpeggiator on',
        module: 'mode',
        why: 'The arpeggiator plays held notes one after another, so a single held chord becomes a moving pattern. Here it runs sixteenth notes up and down over two octaves.',
        set: {
          'arp.on': true,
          'arp.rate': 3.1,
          'arp.gate': 4,
          'ui.page': 'arp',
          'arp.mode': 'updown',
          'arp.octaves': 2,
        },
        notes: {
          'arp.on': 'starts the arpeggiator. Hold a chord and it plays the notes in turn.',
          'arp.rate':
            'the tempo. The arpeggiator plays four notes to the beat, so this is a steady sixteenth-note stream. Up is faster.',
          'arp.gate':
            'each note lasts less than half its step, so the notes are separate plucks. Up makes the pattern legato, down makes it tick; at 0 it plays nothing.',
          'arp.octaves':
            'in the arpeggiator menu, the notes climb then fall, through the chord and the same notes an octave up.',
        },
        listen:
          'hold a three-note chord and hear it climb through two octaves and back. It is still the plain, bright starting sawtooth.',
      },
      {
        title: 'A square-wave pluck',
        module: 'osc',
        why: 'OSC 1 (oscillator 1) switches from sawtooth to square. A square has only odd harmonics, which sounds hollower and more woody, good for a pluck.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc1.pwm': 3,
        },
        notes: {
          'osc1.pulse':
            'swaps the buzzy saw for the hollow square. OSC 1 has no level fader, so its wave buttons are its only on/off.',
          'osc1.pwm':
            'PWM is pulse-width modulation. With PWM SRC on MANUAL this fader simply sets the width. Moving away from 50 % narrows the pulse, which sounds thinner and a little nasal; at 0 it is a plain square.',
        },
        listen:
          'the pattern loses its buzz and turns rounder. Sweep PWM from 0 to 6 while it runs to hear it go from hollow to reedy.',
      },
      {
        title: 'Pluck the filter',
        module: 'env',
        why: 'The VCF (voltage-controlled filter, a low-pass that keeps the lows) is closed down and its envelope flicks it open on every arpeggiated note. That flick is the pluck. Envelope select VCF, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) now set the filter envelope’s times.',
        set: {
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.4,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3,
          'vcf.freq': 3,
          'vcf.res': 4,
          'vcf.env': 5,
        },
        notes: {
          'vcfEnv.release':
            'the envelope jumps up at once and falls to nothing in about a tenth of a second, so each note is bright only at its start.',
          'vcf.freq': 'dark between plucks, so the envelope has somewhere to open from.',
          'vcf.res':
            'resonance, a boost at the cutoff. Gives the pluck a slightly wet, ringing edge.',
          'vcf.env':
            'how far the envelope opens the filter. Higher is a brighter, sharper flick; lower is a dull thud.',
        },
        listen:
          'each note ticks bright and falls away. Sweep D while it runs: short is a tight blip, longer turns into a “wow”.',
      },
      {
        title: 'Slow filter sweep from LFO 2',
        module: 'lfo',
        why: 'An LFO (low-frequency oscillator) is a slow wave that moves another control. Here LFO 2 sweeps the cutoff so the pattern changes colour over several bars instead of staying fixed.',
        set: {
          'lfo2.rate': 1.2,
          'vcf.lfo': 5,
        },
        notes: {
          'lfo2.rate':
            'one cycle about every ten seconds. LFO 2 is still on its starting triangle, so the sweep rises and falls smoothly.',
          'vcf.lfo':
            'the VCF’s LFO fader, which uses LFO 2 unless the VCF EDIT menu says otherwise. It sets how far the sweep moves the cutoff; more gives a wider swing between muffled and bright.',
        },
        listen:
          'hold the chord for twenty seconds. The plucks slowly open up and brighten, then close again. Raise RATE to hear the sweep turn into a wobble.',
      },
    ],
    context: {
      'arp.gate':
        'In this sound: the length of each note. Up makes the pattern legato, down makes it tick.',
      'vcf.lfo': 'In this sound: how far the slow sweep moves the filter.',
    },
    tweaks: [
      {
        id: 'arp.rate',
        try: 'Move between 2 and 6',
        hear: 'The same pattern from a slow pulse to a racing sequence.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 7',
        hear: 'Each pluck rings with a vocal squelch.',
      },
    ],
  },
  {
    id: 'unison-lead',
    name: 'Twelve-Voice Unison Lead',
    ref: 'Twelve detuned saws on one note: the wall-of-sound lead of late-1990s trance, Paul van Dyk’s "For an Angel"',
    artist: 'Paul van Dyk',
    tags: ['lead', 'trance', '90s'],
    level: 2,
    blurb: 'A huge, shimmering lead made of every voice stacked on one note.',
    how: 'UNISON-12 puts all twelve voices on each note, and UNISON DETUNE spreads their tuning. Twelve slightly different sawtooths beat against each other and sound like a wall. The HPF takes out the low end so the lead does not muddy the bass.',
    bpm: 136,
    riff: [
      [0, 69, 0.45],
      [0.5, 72, 0.45],
      [1, 76, 0.45],
      [1.5, 74, 0.45],
      [2, 72, 0.9],
      [3, 71, 0.45],
      [3.5, 67, 0.45],
    ],
    steps: [
      {
        title: 'Stack every voice',
        module: 'mode',
        why: 'Unison stacks several voices on one note, the usual way to turn a polysynth into one huge lead. On the DeepMind it is a POLYPHONY choice in the POLY EDIT menu, with a choice of how many voices to stack. Display page POLY EDIT: opens the POLY menu on the screen. It changes the view, not the sound.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'uni12',
        },
        notes: {
          'voice.mode': 'all twelve voices play every note, so only one note sounds at a time.',
        },
        listen:
          'the voice lamps across the top all light on each key. It sounds louder but not yet wider: with UNISON DETUNE at 0 the twelve saws are in tune and add up to one big saw.',
      },
      {
        title: 'Spread their tuning',
        module: 'osc',
        why: 'Detuning the stacked voices against each other is where the trance shimmer comes from. Adding OSC 2 (the second oscillator) an octave up makes each of the twelve voices two oscillators thick.',
        set: {
          'voice.detune': 4,
          'osc1.saw': true,
          'osc2.level': 6,
          'osc2.pitch': 12,
        },
        notes: {
          'voice.detune':
            'spreads the twelve voices up to a fifth of a semitone either side. Too much and it goes out of tune; too little and it collapses back to one voice.',
          'osc1.saw': 'OSC 1’s saw stays in as the bright core of the lead.',
          'osc2.level': 'OSC 2 comes in well under OSC 1, as colour rather than a second lead.',
          'osc2.pitch': 'OSC 2 an octave above, which adds sparkle and helps the lead cut through.',
        },
        listen:
          'hold one note and move UNISON DETUNE from 0 to 4. The sound widens into a moving wall with chorus-like beating.',
      },
      {
        title: 'A bright filter with a small bite',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter, a low-pass) trims the top of the stack, and its envelope adds a small bite at the start of each note so the lead speaks clearly. Envelope select VCF, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) now set the filter envelope’s times.',
        set: {
          'vcf.freq': 7,
          'vcf.env': 2.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.5,
          'vcfEnv.sustain': 3,
          'vcfEnv.release': 3,
        },
        notes: {
          'vcf.freq': 'fairly open, taking off only the harshest fizz of twenty-four oscillators.',
          'vcfEnv.release':
            'an instant rise and a quick fall to a low hold, so the extra brightness is only a flick at the front.',
          'vcf.env':
            'how far that envelope opens the filter. More gives a sharper attack; at 0 notes start flat.',
        },
        listen: 'a slight bite on each new note, then the tone settling. Compare ENV at 0 and 2.5.',
      },
      {
        title: 'Clean up the bass',
        module: 'filter',
        why: 'The HPF (high-pass filter) acts on the mix of all the voices and takes out bass below its cutoff. A stacked lead carries a lot of low energy it does not need.',
        set: {
          'hpf.freq': 3.5,
        },
        notes: {
          'hpf.freq':
            'cuts below about 100 Hz. The lead keeps its body in the mids but no longer fights the bass and kick. Higher thins it further; at 0 (20 Hz) nothing is cut.',
        },
        listen:
          'play low notes and switch FREQ between 0 and 3.5. The low rumble goes and the lead sounds lighter and more focused.',
      },
    ],
    context: {
      'voice.detune':
        'In this sound: how wide the stack is. Too much and it goes out of tune; too little and it collapses to one voice.',
      'hpf.freq': 'In this sound: takes the weight out so it sits above a bass line.',
    },
    tweaks: [
      {
        id: 'voice.detune',
        try: 'Sweep from 0 to 10 while a note holds',
        hear: 'From one plain tone to a detuned wall.',
      },
    ],
  },
  {
    id: 'pwm-pad',
    name: 'Slow PWM Strings',
    ref: 'Gentle pulse-width string chords that swell and drift, like the synth pads of Rush’s "Subdivisions"',
    artist: 'Rush',
    tags: ['pad', 'prog', '80s'],
    level: 1,
    blurb: 'Soft string chords that swell in and move gently while they hold.',
    how: 'OSC 1’s square has its width swept by LFO 1, which makes it shimmer like an ensemble of strings. Each voice’s LFO runs free, so every note of a chord moves at a slightly different point. A slow VCA attack and long release make the chords swell in and fade away.',
    bpm: 72,
    riff: [
      [0, 57, 3.8],
      [0, 60, 3.8],
      [0, 64, 3.8],
      [0, 69, 3.8],
      [4, 53, 3.8],
      [4, 57, 3.8],
      [4, 60, 3.8],
      [4, 67, 3.8],
    ],
    steps: [
      {
        title: 'A square with its width swept',
        module: 'osc',
        why: 'PWM (pulse-width modulation) means sweeping the width of a pulse wave. As the width moves, the tone shifts all the time, which sounds like several players slightly out of step, the basis of this string pad. Display page OSC EDIT, PWM SRC LFO 1.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'ui.page': 'osc',
          'osc1.pwmSrc': 'lfo1',
          'osc1.pwm': 6.5,
        },
        notes: {
          'osc1.pulse':
            'OSC 1 (oscillator 1) plays its square alone; the saw would cover the movement.',
          'osc1.pwmSrc':
            'in the oscillator menu, the width is now moved by LFO 1 (low-frequency oscillator 1) instead of being set by hand.',
          'osc1.pwm':
            'with a source chosen, this fader sets how far LFO 1 sweeps the width. More gives a deeper shimmer; less is steadier.',
        },
        listen:
          'a held note that swirls. LFO 1 is still on its starting speed of 0.78 Hz, so the movement is fairly quick for now.',
      },
      {
        title: 'A slow LFO 1',
        module: 'lfo',
        why: 'Slowing LFO 1 turns the swirl into a gentle drift, closer to a string section. Each voice has its own LFO running free, so every note of a chord moves at a slightly different point.',
        set: {
          'lfo1.rate': 3.2,
        },
        notes: {
          'lfo1.rate':
            'about one sweep every two seconds, on the starting triangle shape. Faster gets warbly; slower is almost still.',
        },
        listen: 'hold a chord. The notes shimmer against each other rather than moving together.',
      },
      {
        title: 'Soften the filter',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass: it keeps the lows and cuts the highs. A string pad sits better in a mix with its top softened.',
        set: {
          'vcf.freq': 6.2,
          'vcf.kybd': 6,
        },
        notes: {
          'vcf.freq':
            'takes the brittle edge off the pulse without making it muffled. Lower sounds more distant; higher is brighter and more synthetic.',
          'vcf.kybd':
            'keyboard tracking. High notes open the filter further, so the top line of a chord stays clear.',
        },
        listen:
          'play a chord spread over two octaves. The top notes keep their shine while the bottom sounds warm.',
      },
      {
        title: 'Swell in, fade out',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope shapes each voice’s loudness over time. A slow rise and a long tail make chords swell in and fade away like bowed strings. Envelope select VCA, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) set the loudness envelope’s times.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 5.2,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 6.3,
        },
        notes: {
          'vcaEnv.attack':
            'each chord takes nearly half a second to reach full level. Longer is a slower swell; shorter sounds more like an organ.',
          'vcaEnv.sustain':
            'full sustain, so the decay has nothing to do and held chords stay at full level.',
          'vcaEnv.release': 'a one-second fade after you let go, so chord changes overlap.',
        },
        listen:
          'play slow chord changes. Each chord swells in while the last one fades out under it.',
      },
    ],
    context: {
      'osc1.pwm': 'In this sound: how deep the shimmer is.',
      'vcaEnv.attack': 'In this sound: how slowly each chord swells in.',
    },
    tweaks: [
      {
        id: 'lfo1.rate',
        try: 'Move between 2 and 6',
        hear: 'From a slow sway to a nervous flutter.',
      },
      {
        id: 'vcaEnv.release',
        try: 'Raise to 8',
        hear: 'Chords hang over into each other.',
      },
    ],
  },
  {
    id: 'mono-bass',
    name: 'Stacked Mono Bass',
    ref: 'Depeche Mode’s "Just Can’t Get Enough" in the bass register: round, punchy, snapping open on each note',
    artist: 'Depeche Mode',
    tags: ['bass', 'synth-pop', '80s'],
    level: 1,
    blurb: 'A punchy, round bass with a quick filter snap.',
    how: 'MONO-2 plays one note at a time with two voices on it, slightly detuned, for weight. OSC 2 an octave below OSC 1 adds depth. A short VCF envelope snaps the filter open on each note, and BOOST fills out the bottom after the voices are mixed.',
    bpm: 124,
    riff: [
      [0, 40, 0.4],
      [0.5, 40, 0.4],
      [1, 43, 0.4],
      [1.5, 45, 0.4],
      [2, 40, 0.4],
      [2.5, 47, 0.4],
      [3, 45, 0.4],
      [3.5, 43, 0.4],
    ],
    steps: [
      {
        title: 'Two voices on one note',
        module: 'mode',
        why: 'MONO-2 plays one note at a time, as a bass line should, but puts two voices on it. Two slightly detuned copies give weight that a single voice cannot. Display page POLY EDIT: opens the POLY menu on the screen.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono2',
          'voice.detune': 1.5,
        },
        notes: {
          'voice.mode': 'one note at a time with two voices stacked on it.',
          'voice.detune':
            'tunes the two voices a few cents apart. Small, so the bass stays solid; more makes it thicker and then sour.',
        },
        listen:
          'a held note has a slow beating that one voice does not. Set UNISON DETUNE to 0 and it goes still.',
      },
      {
        title: 'Saw plus a sub-octave square',
        module: 'osc',
        why: 'OSC 2 (the second oscillator) goes an octave below OSC 1 to add the low fundamental under the saw. The saw gives the bite, the square underneath gives the weight.',
        set: {
          'osc1.saw': true,
          'osc2.level': 9,
          'osc2.pitch': -12,
        },
        notes: {
          'osc1.saw':
            'OSC 1’s saw stays in as the bright, buzzy top of the bass. OSC 1 has no level fader.',
          'osc2.level': 'OSC 2 nearly as loud as OSC 1, so the sub-octave is strong.',
          'osc2.pitch': 'a full octave down. At 0 it would just double the saw.',
        },
        listen:
          'bring LEVEL up from 0 to 9 on a low note. The bass fills out underneath and gets rounder, felt more than heard on small speakers.',
      },
      {
        title: 'Snap the filter',
        module: 'env',
        why: 'The VCF (voltage-controlled filter, a low-pass) sits low and its envelope snaps it open on each note, which gives the bass its punchy front. Envelope select VCF, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) set the filter envelope’s times.',
        set: {
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.2,
          'vcfEnv.sustain': 1.5,
          'vcfEnv.release': 2.5,
          'vcf.freq': 2.6,
          'vcf.res': 3,
          'vcf.env': 6,
        },
        notes: {
          'vcfEnv.release':
            'an instant rise and a quick fall to a low hold. Short decay is tight; longer turns the snap into a “wow”.',
          'vcf.freq': 'dark and round between hits.',
          'vcf.res': 'resonance, a boost at the cutoff. Adds a slightly rubbery edge to the snap.',
          'vcf.env': 'how far the envelope opens the filter. More gives more snap on each note.',
        },
        listen: 'a sharp “dow” on each note, then a dark body. Sweep ENV while the line plays.',
      },
      {
        title: 'Tight loudness and a bass boost',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) envelope sets each note’s loudness over time, and BOOST adds bass to the mixed sound at the very end. Envelope select VCA, CURVES Off: the faders now move the loudness envelope.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 9,
          'vcaEnv.release': 2,
          'hpf.boost': true,
        },
        notes: {
          'vcaEnv.sustain':
            'full level at once, dipping only slightly, so notes hit hard and keep their weight.',
          'vcaEnv.release':
            'very short, so notes stop cleanly and the gaps in the line stay tight.',
          'hpf.boost':
            '12 dB of bass shelf below about 110 Hz, added after the voices are mixed. The low end gets heavier.',
        },
        listen:
          'the gaps between notes, and the weight. Switch BOOST off and on during a phrase to hear how much bottom it adds.',
      },
    ],
    context: {
      'vcf.env': 'In this sound: how much snap each note has.',
      'hpf.boost': 'In this sound: the extra weight in the low end.',
    },
    tweaks: [
      {
        id: 'vcfEnv.decay',
        try: 'Set between 2 and 5',
        hear: 'Clicky at 2, a rubbery "bow" at 5.',
      },
    ],
  },
  {
    id: 'dub-chord',
    name: 'Dub Techno Chord',
    ref: 'Muffled chord stabs dissolving into ping-pong echo, the dub techno Basic Channel built in Berlin',
    artist: 'Basic Channel',
    tags: ['keys', 'dub techno', '90s'],
    level: 2,
    blurb: 'A short, muffled chord stab that echoes from side to side into a dark room.',
    how: 'The synth itself only plays a short, filtered chord. The sound comes from the effects: a ping-pong delay in slot 1 bounces each stab between the speakers, darker on every repeat, and a chamber reverb in slot 2 puts the echoes in a room. The slots run in a row (routing M-1), so the reverb also catches every echo.',
    bpm: 120,
    riff: [
      [0.5, 55, 0.2],
      [0.5, 58, 0.2],
      [0.5, 62, 0.2],
      [0.5, 65, 0.2],
      [2.5, 55, 0.2],
      [2.5, 58, 0.2],
      [2.5, 62, 0.2],
      [2.5, 65, 0.2],
      [3.25, 55, 0.2],
      [3.25, 58, 0.2],
      [3.25, 62, 0.2],
      [3.25, 65, 0.2],
    ],
    steps: [
      {
        title: 'A short, dark chord',
        module: 'filter',
        why: 'The synth part of this sound is only a short, muffled chord; the echoes come later from the effects. Two detuned oscillators, a low filter and a quick filter envelope give a soft thud with a flick of brightness. How far that envelope opens the cutoff. Kept low for a dub chord.',
        set: {
          'osc1.saw': true,
          'osc2.level': 7,
          'osc2.pitch': 0.1,
          'vcf.freq': 5,
          'vcf.res': 3,
          'vcf.env': 3.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.4,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3,
        },
        notes: {
          'osc2.pitch':
            'OSC 1’s saw plus OSC 2 (the second oscillator) at −14.4 dB, a tenth of a semitone sharp, so each note is slightly thick.',
          'vcf.res':
            'the VCF (voltage-controlled filter, a low-pass) cuts most of the top; the resonance adds a slight hollow edge.',
          'vcf.env':
            'A, D, S and R (attack, decay, sustain, release) now set the filter envelope: an instant flick that falls back in about 110 ms.',
        },
        listen:
          'a dark chord with a small click of brightness at the start. Raise ENV and the stab gets harder.',
      },
      {
        title: 'Make it a stab',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope shapes loudness. Here it keeps the chord short however long you hold the keys, so the effects can supply the tail. Envelope select VCA, CURVES Off: the A, D, S and R faders now move the loudness envelope.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 4.4,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 3.4,
        },
        notes: {
          'vcaEnv.attack': 'the stab starts at once.',
          'vcaEnv.sustain':
            'the level falls to nothing in about a quarter of a second, even with the key held.',
          'vcaEnv.release': 'a short fade if you let go before the decay has finished.',
        },
        listen:
          'a dry, clipped chord. Hold the keys and it still dies away. A longer D gives a fuller stab.',
      },
      {
        title: 'Thin out the bass',
        module: 'filter',
        why: 'The HPF (high-pass filter) works on the mix of all the voices and takes out bass below its cutoff. Echoes and reverb pile up, and without this the low end turns to mud.',
        set: {
          'hpf.freq': 3,
        },
        notes: {
          'hpf.freq':
            'cuts under about 80 Hz. The chord loses a little weight but stays clear once the repeats build. Higher thins it further.',
        },
        listen:
          'little change on the dry chord. The difference shows once the delay and reverb are in; come back then and try 0.',
      },
      {
        title: 'A ping-pong delay in slot 1',
        module: 'fx',
        why: 'The DeepMind has four effects slots behind the FX button. Slot 1 gets a stereo delay in ping-pong mode, so each stab bounces between the speakers. Display page FX, SLOT 1, page 1-7: opens the effects engine and shows slot 1’s first seven settings. These change the view, not the sound.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'delay',
          'fx1.delay.tim': 375,
          'fx1.delay.mod': 'P-P',
          'fx1.delay.mix': 40,
        },
        notes: {
          'fx1.type': 'loads the stereo delay.',
          'fx1.delay.tim':
            'a dotted eighth at 120 BPM, the classic dub echo spacing. Shorter is tighter; longer spaces the echoes wider.',
          'fx1.delay.mod':
            'ping-pong, so the echoes bounce from left to right. ST would keep each side to itself.',
          'fx1.delay.mix':
            'the echo against the dry chord. Higher pushes the stab back into its echoes.',
        },
        listen:
          'each stab repeating a few times, alternating sides. Play on the beat and hear the echoes land off it.',
      },
      {
        title: 'Darker, longer repeats',
        module: 'fx',
        why: 'More feedback gives more echoes, and cutting treble from each repeat makes them sink back as they fade, like an old tape echo. FX parameter page 8-12: shows the delay’s remaining settings, where the feedback controls are.',
        set: {
          'ui.fxPart': 'b',
          'fx1.delay.fbl': 55,
          'fx1.delay.fhc': 2200,
        },
        notes: {
          'fx1.delay.fbl':
            'how much of each echo is fed back to make the next. More gives a longer trail; past 70 % they build into a wash. In P-P, FEED R does nothing.',
          'fx1.delay.fhc':
            'takes treble out of each repeat, so every echo is duller than the last. Lower sinks them further back.',
        },
        listen:
          'a longer, darker trail behind each stab. Raise FeedHC to 10 kHz and the echoes stay bright and crowd the chord.',
      },
      {
        title: 'A chamber reverb after it',
        module: 'fx',
        why: 'A reverb in slot 2 puts the stab and its echoes in a room. With the routing on M-1 the slots run in a row, so the reverb catches the chord and every echo. FX edit page SLOT 2, page 1-7: shows slot 2’s first settings.',
        set: {
          'ui.fxSlot': '2',
          'ui.fxPart': 'a',
          'fx2.type': 'chamberrev',
          'fx2.chamberrev.dcy': 2.6,
          'fx2.chamberrev.mix': 30,
          'fx2.chamberrev.dmp': 4000,
        },
        notes: {
          'fx2.type': 'loads the chamber reverb.',
          'fx2.chamberrev.dcy': 'how long the room rings on. Longer blurs the stabs together.',
          'fx2.chamberrev.mix': 'how much room there is round the chords and echoes.',
          'fx2.chamberrev.dmp':
            'the treble dies away quickly inside the tail, like a room with soft furnishings, so the space stays dark.',
        },
        listen:
          'the echoes now fade into a dark space rather than stopping dry. Set Mix to 0 and back to compare.',
      },
    ],
    context: {
      'fx1.delay.fbl':
        'In this sound: how many echoes follow each stab. Past 70 % they build into a wash.',
      'fx1.delay.fhc':
        'In this sound: how quickly the echoes go dark. Lower sinks them further back.',
      'fx1.delay.mod':
        'In this sound: P-P bounces the echoes between left and right. ST keeps each side to itself.',
      'fx2.chamberrev.mix': 'In this sound: how much room there is round the chords and echoes.',
      'hpf.freq': 'In this sound: keeps the piled-up echoes out of the bass.',
    },
    tweaks: [
      {
        id: 'fx1.delay.fbl',
        try: 'Raise from 55 to 80 while it plays',
        hear: 'The echoes stop fading and start to layer into a drone.',
      },
      {
        id: 'vcf.freq',
        try: 'Move between 3 and 6',
        hear: 'From a muffled thud to a bright stab, with every echo following.',
      },
    ],
  },
  {
    id: 'rotary-organ',
    name: 'Rotary Organ',
    ref: 'Two squares an octave apart through a spinning speaker that winds up from slow to fast: 1960s soul organ',
    artist: '1960s soul organ',
    tags: ['keys', 'soul', '60s'],
    level: 1,
    blurb: 'A plain organ tone brought to life by a spinning speaker, switching from slow to fast.',
    how: 'Two squares an octave apart give a simple organ tone with an instant attack and full sustain. The ROTARYSPKR effect imitates a Leslie cabinet: a treble horn and a bass drum spinning at different speeds, heard by two microphones, which makes the pitch and level swirl. Switching SPEED from SLOW to FAST makes the rotors wind up, the sound of the Leslie.',
    bpm: 110,
    riff: [
      [0, 53, 0.4],
      [0, 57, 0.4],
      [0, 60, 0.4],
      [0.5, 53, 0.4],
      [0.5, 57, 0.4],
      [0.5, 60, 0.4],
      [1, 56, 1.4],
      [1, 60, 1.4],
      [1, 63, 1.4],
      [3, 55, 0.9],
      [3, 58, 0.9],
      [3, 62, 0.9],
    ],
    steps: [
      {
        title: 'Two squares, an octave apart',
        module: 'osc',
        why: 'Organ pipes are mostly a fundamental and its octaves. Two squares an octave apart get close, and the filter softens the top so it sounds more like an organ than a synth.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc2.level': 8,
          'osc2.pitch': 12,
          'vcf.freq': 6.8,
          'vcf.kybd': 6,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays a square, hollow and woody.',
          'osc2.pitch': 'OSC 2’s square an octave above, at −9.6 dB, a little under OSC 1.',
          'vcf.freq':
            'the VCF (voltage-controlled filter, a low-pass) takes the buzz off the top. Lower is mellower.',
          'vcf.kybd':
            'keyboard tracking. Higher notes open the filter further, so the right hand stays as bright as the left.',
        },
        listen:
          'a plain, steady organ tone. Pull OSC 2’s LEVEL down and it goes hollower and thinner.',
      },
      {
        title: 'Organ keys: on and off, nothing else',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope shapes loudness. An organ note is simply on or off: full level when the key goes down, gone when it comes up. Envelope select VCA, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) set the loudness envelope’s times.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 1.4,
        },
        notes: {
          'vcaEnv.attack': 'full level at once.',
          'vcaEnv.sustain': 'full sustain, so there is no dip and the decay has nothing to do.',
          'vcaEnv.release': 'the note stops almost the instant you let go.',
        },
        listen:
          'fast repeated chords stay separate and crisp. Raise R and they start to smear like a pad.',
      },
      {
        title: 'Load the rotary speaker',
        module: 'fx',
        why: 'The ROTARYSPKR effect imitates a Leslie cabinet: a treble horn and a bass drum spinning at different speeds, heard by two microphones. The spinning makes the pitch and level swirl. Display page FX, SLOT 1, page 1-7: opens the effects engine and shows slot 1. These change the view, not the sound.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'rotaryspkr',
        },
        notes: {
          'fx1.type': 'loads the rotary speaker. It starts on SLOW, so the rotors turn gently.',
        },
        listen:
          'hold a chord. The tone swirls and shimmers. Set slot 1’s type back to NONE to hear how static the organ was without it.',
      },
      {
        title: 'Switch to fast',
        module: 'fx',
        why: 'Switching a Leslie from slow to fast is the organist’s big move. The rotors do not jump to the new speed; they wind up, and that change is the sound. FX parameter page 8-12: shows the rest of the effect’s settings, where SPEED is.',
        set: {
          'ui.fxPart': 'b',
          'fx1.rotaryspkr.spd': 'FAST',
        },
        notes: {
          'fx1.rotaryspkr.spd':
            'the rotors spin up to a throbbing tremolo. ACCEL on page 1-7 decides how long they take to get there; low settings give the slow wind-up organists use.',
        },
        listen:
          'hold a chord and switch SPEED between SLOW and FAST. The swirl speeds up into a fast throb, then slows back down when you switch back.',
      },
    ],
    context: {
      'fx1.rotaryspkr.spd':
        'In this sound: SLOW is a gentle swirl, FAST a throbbing tremolo. Switch it while a chord holds to hear the rotors change speed.',
      'fx1.rotaryspkr.acc':
        'In this sound: how long the rotors take to change speed. Low settings give the slow wind-up organists use.',
      'fx1.rotaryspkr.dis': 'In this sound: further away is smoother, closer throbs more.',
    },
    tweaks: [
      {
        id: 'fx1.rotaryspkr.spd',
        try: 'Switch between SLOW and FAST while a chord holds',
        hear: 'The speaker winding up and slowing down.',
      },
      {
        id: 'fx1.rotaryspkr.bal',
        try: 'Move to −100 and then +100',
        hear: 'Only the slow bass rotor, then only the fast treble horn.',
      },
    ],
  },
  {
    id: 'shimmer-pad',
    name: 'Shimmer Pad',
    ref: 'A pad whose reverb tail keeps climbing in octaves, the pitch-shifted "shimmer" of Eno and Lanois',
    artist: 'Brian Eno',
    tags: ['pad', 'ambient', '80s'],
    level: 3,
    blurb: 'A slow pad whose reverb tail keeps rising an octave at a time into a halo.',
    how: 'Routing M-9 feeds the output of slots 3 and 4 back to their input through slots 1 and 2. A hall reverb sits in slot 3 and a pitch shifter set an octave up in slot 1, so the reverb tail is shifted up an octave and fed back into the hall, again and again. Slot 1’s LEVEL is the amount of feedback: how much of the tail climbs.',
    bpm: 60,
    riff: [
      [0, 57, 3.6],
      [0, 64, 3.6],
      [0, 69, 3.6],
      [4, 53, 3.6],
      [4, 60, 3.6],
      [4, 65, 3.6],
    ],
    steps: [
      {
        title: 'A soft, slow pad',
        module: 'env',
        why: 'The dry pad is kept plain and slow so the effects have space to work. A saw and a detuned square, a part-closed filter and slow loudness make the chords swell in and fade out.',
        set: {
          'osc1.saw': true,
          'osc2.level': 7,
          'osc2.pitch': 0.12,
          'vcf.freq': 5.2,
          'vcf.kybd': 5,
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 5.5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 6.5,
        },
        notes: {
          'osc2.pitch':
            'OSC 1’s saw plus OSC 2 (the second oscillator) at −14.4 dB, a tenth of a semitone sharp, so notes beat slowly.',
          'vcf.kybd':
            'the VCF (voltage-controlled filter, a low-pass) softens the top; keyboard tracking keeps high notes clear.',
          'vcaEnv.attack':
            'with Envelope select on VCA and CURVES off, the VCA (voltage-controlled amplifier) envelope rises slowly, so each chord swells in over half a second.',
          'vcaEnv.release': 'full level while held, then a fade of over a second.',
        },
        listen: 'soft chords that fade in and out. The halo comes in the next steps.',
      },
      {
        title: 'A long hall in slot 3',
        module: 'fx',
        why: 'A long hall reverb in slot 3 is the space the shimmer will grow in. It goes in slot 3 because the feedback routing chosen next loops slots 3 and 4 back through 1 and 2. Display page FX, SLOT 3, page 1-7: opens the effects engine at slot 3.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '3',
          'ui.fxPart': 'a',
          'fx3.type': 'hallrev',
          'fx3.hallrev.dcy': 4.9,
          'fx3.hallrev.siz': 160,
          'fx3.hallrev.mix': 45,
        },
        notes: {
          'fx3.type': 'loads the hall reverb.',
          'fx3.hallrev.dcy': 'the longest this hall goes, so the tail hangs in the air.',
          'fx3.hallrev.siz':
            'a big imaginary space; its echoes spread further apart and build up more slowly.',
          'fx3.hallrev.mix': 'nearly half reverb, so the pad sits well back in the room.',
        },
        listen:
          'long, smooth tails after each chord. No shimmer yet: the routing still runs the slots in a row and slots 1, 2 and 4 are empty.',
      },
      {
        title: 'Route it through a feedback loop',
        module: 'fx',
        why: 'The DeepMind’s four slots can be wired ten ways. M-9 feeds the output of slots 3 and 4 back to the start through slots 1 and 2, which makes a loop. FX edit page ROUTING: shows the routing and the slot levels.',
        set: {
          'ui.fxSlot': 'route',
          'fx.routing': 9,
        },
        notes: {
          'fx.routing':
            'slot 3 then slot 4 in a row, with their output fed back through slot 1 then slot 2. With any other routing, slot 1 would process the dry pad instead.',
        },
        listen:
          'this step only builds the loop. The change is heard once slot 1 has something in it.',
      },
      {
        title: 'An octave up in the loop',
        module: 'fx',
        why: 'A pitch shifter in slot 1, inside the loop, lifts the reverb tail an octave and sends it back into the hall. Every pass round the loop lifts it another octave, which is the shimmer. FX edit page SLOT 1, type DualPitch.',
        set: {
          'ui.fxSlot': '1',
          'fx1.type': 'dual-pitch',
          'fx1.dual-pitch.sm1': 12,
          'fx1.dual-pitch.cn1': -4,
          'fx1.dual-pitch.sm2': 12,
          'fx1.dual-pitch.cn2': 4,
          'fx1.dual-pitch.dl1': 60,
          'fx1.dual-pitch.dl2': 90,
        },
        notes: {
          'fx1.type': 'loads the dual pitch shifter, which makes two shifted copies.',
          'fx1.dual-pitch.sm2': 'both copies an octave up.',
          'fx1.dual-pitch.cn2':
            'each copy a few cents off, so they beat slightly and the halo sounds wide rather than thin.',
          'fx1.dual-pitch.dl2':
            'the copies come in a little late and at different times, so they do not land on top of each other.',
        },
        listen:
          'after a chord, the tail rises into a high ring above the pad. Play a chord, let go, and hear it climb.',
      },
      {
        title: 'Set how much climbs',
        module: 'fx',
        why: 'In M-9, slot 1’s LEVEL sets how much of the shifted tail goes back round the loop. That is the amount of feedback, and so how far the halo climbs before it fades. FX edit page ROUTING: back to the routing page, where the slot levels are.',
        set: {
          'ui.fxSlot': 'route',
          'fx1.level': 6,
        },
        notes: {
          'fx1.level':
            'enough for the halo to rise and then fade. Above 7 it keeps growing; at 0 there is no feedback.',
        },
        listen:
          'play a chord, let go, and hear the upper octaves build and then die away. Nudge the level to 7 and the ring swells instead of fading; bring it back before it runs away.',
      },
    ],
    context: {
      'fx1.level':
        'In this sound: the amount of feedback round the loop, and so how much of the tail climbs an octave. Above 7 it keeps growing.',
      'fx3.hallrev.dcy': 'In this sound: how long the halo hangs in the air.',
      'fx.routing':
        'In this sound: M-9 is what makes the loop. Any other routing and slot 1 shifts the dry pad instead.',
    },
    tweaks: [
      {
        id: 'fx1.level',
        try: 'Move between 4 and 7 while a chord fades',
        hear: 'From a faint glow to a halo that keeps building.',
      },
      {
        id: 'fx1.dual-pitch.sm1',
        try: 'Set voice 1 to +7',
        hear: 'The tail climbs in fifths instead of octaves.',
      },
    ],
  },
  {
    id: 'bouncy-pop-keys',
    name: 'Bouncy Pop Keys',
    ref: 'A springy, bright keyboard tone for quick riffs, like the hook of a-ha’s "Take On Me"',
    artist: 'a-ha',
    tags: ['keys', 'synth-pop', '80s'],
    level: 1,
    blurb:
      'A bright, springy keyboard tone for fast riffs, with a flick of brightness on every note.',
    how: 'OSC 1’s sawtooth and square play together, which is the Juno way of getting a fuller tone from one oscillator. The filter sits half open and a short VCF envelope flicks it brighter at the start of each note, so fast notes stay separate. A chorus in the effects widens it the way the chorus built into a Juno does.',
    bpm: 150,
    riff: [
      [0, 69, 0.4],
      [0.5, 73, 0.4],
      [1, 76, 0.4],
      [1.5, 73, 0.4],
      [2, 78, 0.4],
      [2.5, 76, 0.4],
      [3, 73, 0.4],
      [3.5, 71, 0.4],
    ],
    steps: [
      {
        title: 'Sawtooth and square together',
        module: 'osc',
        why: 'OSC 1 (oscillator 1) can play its sawtooth and square at once, which is the Juno way of getting a fuller tone from one oscillator. The mix is brighter than the square and hollower than the saw.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': true,
          'osc1.pwm': 2,
        },
        notes: {
          'osc1.pulse': 'both of OSC 1’s waves together.',
          'osc1.pwm':
            'PWM is pulse-width modulation. With PWM SRC on MANUAL, this fader just sets the square’s width. A little off 50 % makes it slightly less hollow and more nasal.',
        },
        listen:
          'switch the square off and on while you play. With it the tone has a hollow middle; without it, it is thinner and buzzier.',
      },
      {
        title: 'Half-open filter with a flick',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter, a low-pass) sits half open and its envelope flicks it brighter at the start of each note, so fast notes stay separate. Envelope select VCF, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) set the filter envelope’s times.',
        set: {
          'vcf.freq': 5,
          'vcf.res': 2,
          'vcf.kybd': 5,
          'vcf.env': 4.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.6,
          'vcfEnv.sustain': 3,
          'vcfEnv.release': 3,
        },
        notes: {
          'vcf.res': 'takes off the top and adds a small resonant edge.',
          'vcf.kybd': 'keyboard tracking, so the high notes of the riff stay clear.',
          'vcfEnv.release': 'an instant open and a quick fall to a low hold.',
          'vcf.env':
            'how far the envelope opens the cutoff. Lower is a softer keyboard, higher a sharper, more synthetic one.',
        },
        listen:
          'a bright tick at the start of each note, then a rounder tone. Play a fast riff and sweep D.',
      },
      {
        title: 'A springy loudness',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope gives each note a small accent and then drops a little, which makes a fast riff bounce. Envelope select VCA, CURVES Off: the faders now move the loudness envelope.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 4.5,
          'vcaEnv.sustain': 6,
          'vcaEnv.release': 3,
          'vca.level': 3,
        },
        notes: {
          'vcaEnv.attack': 'full level at once.',
          'vcaEnv.sustain':
            'each note falls to a bit over half level in about a quarter of a second. Lower sustain makes the riff more staccato.',
          'vcaEnv.release': 'short, so notes do not blur into each other.',
          'vca.level':
            'short notes sound quieter than held ones, so the overall voice level goes up a little.',
        },
        listen:
          'play a quick riff and hear a push at the front of each note. Set S to 10 and the bounce flattens out.',
      },
      {
        title: 'A chorus to widen it',
        module: 'fx',
        why: 'A stereo chorus in slot 1 of the effects widens the sound, the way the chorus built into a Juno does. Display page FX, SLOT 1, page 1-7: opens the effects engine at slot 1. These change the view, not the sound.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'chorus',
          'fx1.chorus.spd': 0.5,
          'fx1.chorus.mix': 45,
        },
        notes: {
          'fx1.type':
            'loads the stereo chorus, which copies the sound and moves the copy’s pitch slightly.',
          'fx1.chorus.spd': 'slow, a gentle shimmer rather than a warble.',
          'fx1.chorus.mix':
            'nearly half effect, so it spreads across the speakers. At 0 it sits in the middle and sounds plainer.',
        },
        listen: 'the keys open out to both sides. Set Mix to 0 and back to hear the width.',
      },
    ],
    context: {
      'vcf.env':
        'In this sound: how much each note flicks brighter. Lower gives a softer keyboard, higher a sharper, more synthetic one.',
      'vcaEnv.sustain':
        'In this sound: how much each note drops after its accent. Lower makes the riff more staccato.',
      'osc1.pulse':
        'In this sound: the square adds the hollow middle. Switch it off and the tone is thinner and buzzier.',
      'fx1.chorus.mix':
        'In this sound: how wide the keyboard is. At 0 it sits in the middle and sounds plainer.',
    },
    tweaks: [
      {
        id: 'vcfEnv.decay',
        try: 'Set between 2.5 and 5',
        hear: 'A tight tick at 2.5, a rounder "wow" on every note at 5.',
      },
      {
        id: 'fx1.chorus.spd',
        try: 'Raise from 0.5 to 2',
        hear: 'The gentle spread turns into a noticeable wobble.',
      },
    ],
  },
  {
    id: 'soft-chorus-keys',
    name: 'Soft Chorus Keys',
    ref: 'Glassy, chorused chords that soften as they hold, the festive keyboards of Wham!’s "Last Christmas"',
    artist: 'Wham!',
    tags: ['keys', 'pop', '80s'],
    level: 1,
    blurb: 'Soft, bell-like chords that fade gently while held, spread wide by a chorus.',
    how: 'A narrow square from OSC 1 and OSC 2 an octave above give a glassy tone with plenty of upper harmonics. The VCA envelope fades each chord to a lower level while it is held, which is what makes it sound like a struck keyboard rather than an organ. KYBD tracking keeps the top notes as bright as the bottom ones, and a chorus makes the chords shimmer.',
    bpm: 108,
    riff: [
      [0, 60, 1.8],
      [0, 64, 1.8],
      [0, 67, 1.8],
      [0, 72, 1.8],
      [2, 57, 1.8],
      [2, 60, 1.8],
      [2, 64, 1.8],
      [2, 69, 1.8],
    ],
    steps: [
      {
        title: 'A narrow square and an octave above',
        module: 'osc',
        why: 'A narrow square with an octave on top gives a glassy, bell-like tone with plenty of upper harmonics.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc1.pwm': 4,
          'osc2.level': 6,
          'osc2.pitch': 12,
          'osc2.toneMod': 3,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays only its square.',
          'osc1.pwm':
            'PWM (pulse-width modulation), set by hand here, narrows the square, making it thinner and more glassy.',
          'osc2.pitch':
            'OSC 2 an octave above at −19.2 dB. That octave is the bell-like top; pull it down and the chords go darker and plainer.',
          'osc2.toneMod': 'cuts a small gap into OSC 2’s square, thinning it so it blends in.',
        },
        listen: 'move OSC 2’s LEVEL between 0 and 6. The octave adds a sparkle over each chord.',
      },
      {
        title: 'A soft filter that follows the keys',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter, a low-pass) takes the edge off and follows the keyboard, and a small filter envelope softens the start of each chord. Envelope select VCF, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) set the filter envelope’s times.',
        set: {
          'vcf.freq': 5.5,
          'vcf.kybd': 7,
          'vcf.env': 3,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 4.5,
          'vcfEnv.sustain': 2,
          'vcfEnv.release': 4,
        },
        notes: {
          'vcf.freq': 'just past the middle, removing the hard top.',
          'vcf.kybd': 'strong keyboard tracking, so top notes stay as clear as the bottom ones.',
          'vcf.env': 'a little push from the filter envelope on each chord.',
          'vcfEnv.release':
            'opens at once and falls back over about a quarter of a second, a fairly slow decay, so each chord starts a little brighter.',
        },
        listen: 'a soft brightness at the front of each chord. Set ENV to 0 and it goes flat.',
      },
      {
        title: 'Fade while held',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope makes each chord start full and sink back while held. That is what makes it sound struck, like an electric piano, rather than like an organ. Envelope select VCA, CURVES Off: the faders now move the loudness envelope.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 5.8,
          'vcaEnv.sustain': 4,
          'vcaEnv.release': 5,
        },
        notes: {
          'vcaEnv.attack': 'full level at once.',
          'vcaEnv.decay':
            'each chord takes about two-thirds of a second to sink back. Longer sounds more like an organ.',
          'vcaEnv.sustain': 'the level a held chord settles to.',
          'vcaEnv.release': 'a gentle fade after you let go.',
        },
        listen: 'hold a chord and hear it drop to a quieter level, then release and hear the tail.',
      },
      {
        title: 'Chorus',
        module: 'fx',
        why: 'A stereo chorus in slot 1 makes the chords shimmer and spreads them wide. It is set a little faster and deeper than a subtle setting. Display page FX, SLOT 1, page 1-7: opens the effects engine at slot 1.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'chorus',
          'fx1.chorus.spd': 0.8,
          'fx1.chorus.wdl': 55,
          'fx1.chorus.wdr': 55,
          'fx1.chorus.mix': 50,
        },
        notes: {
          'fx1.type': 'loads the stereo chorus.',
          'fx1.chorus.spd': 'how fast the copy’s pitch moves. Faster turns into a warble.',
          'fx1.chorus.wdr':
            'how far each side’s delay moves, and so how much its pitch wobbles. More is deeper.',
          'fx1.chorus.mix': 'half effect. At 0 the chords are narrower and still.',
        },
        listen: 'a gentle, even shimmer on held chords, with the sound spread to both speakers.',
      },
    ],
    context: {
      'osc2.level':
        'In this sound: the glassy octave on top. Pull it down and the chords become darker and plainer.',
      'vcaEnv.decay':
        'In this sound: how long each chord takes to sink back. Longer sounds more like an organ.',
      'vcaEnv.sustain': 'In this sound: the level a held chord settles to.',
      'fx1.chorus.mix': 'In this sound: the shimmer. At 0 the chords are narrower and still.',
    },
    tweaks: [
      {
        id: 'osc1.pwm',
        try: 'Move between 0 and 8',
        hear: 'A round, hollow square at 0, a thin and reedy one at 8.',
      },
      {
        id: 'vcaEnv.sustain',
        try: 'Raise to 10',
        hear: 'The chords stop fading and hold like an organ.',
      },
    ],
  },
  {
    id: 'steel-pan',
    name: 'Steel Pan',
    ref: 'A struck metallic note with a ringing twelfth on top that dies away by itself, like the Juno-60 solo in Cyndi Lauper’s “Girls Just Wanna Have Fun”',
    artist: 'Cyndi Lauper',
    tags: ['perc', 'pop', '80s'],
    level: 2,
    blurb: 'A short, ringing metallic note like a struck steel drum.',
    how: 'A steel drum’s note has strong overtones an octave and a twelfth above it. OSC 2 is set 19 semitones above OSC 1 (the 4’ range plus a fifth) to supply the twelfth, and resonance in the filter adds a ring. The VCA envelope has no sustain, so every note dies away by itself, and a small, fast pitch drop from the MOD envelope gives the strike.',
    bpm: 128,
    riff: [
      [0, 72, 0.4],
      [0.5, 74, 0.4],
      [1, 76, 0.9],
      [2, 79, 0.4],
      [2.5, 76, 0.4],
      [3, 74, 0.9],
    ],
    steps: [
      {
        title: 'A square and its twelfth',
        module: 'osc',
        why: 'A steel drum’s note has strong overtones an octave and a twelfth above it. OSC 2 (the second oscillator) supplies the twelfth, an octave and a fifth, against OSC 1’s square. Display page OSC EDIT, OSC2 RANGE 4’',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'ui.page': 'osc',
          'osc2.range': '4',
          'osc2.pitch': 7,
          'osc2.level': 7,
        },
        notes: {
          'osc1.pulse': 'OSC 1 plays its hollow square.',
          'osc2.range':
            'in the oscillator menu, OSC 2 moves up an octave from 8’. Ranges are in organ-pipe feet; smaller is higher.',
          'osc2.pitch':
            'a fifth on top of that, so OSC 2 sounds an octave and a fifth above OSC 1. Try +12 for a plainer bell.',
          'osc2.level': 'most of the way up, so the overtone is clearly part of the tone.',
        },
        listen:
          'a hollow tone with a high fifth ringing on top. There is no strike yet; that comes next.',
      },
      {
        title: 'Make it ring',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter, a low-pass) adds a resonant ring that moves with the note, and a quick filter envelope makes it ping. A small push from that envelope.',
        set: {
          'vcf.freq': 5.5,
          'vcf.res': 5,
          'vcf.kybd': 8,
          'vcf.env': 3,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3,
        },
        notes: {
          'vcf.freq': 'the middle of the range.',
          'vcf.res':
            'resonance, a boost at the cutoff. This is the ring: more sounds more like metal, less like a plucked string.',
          'vcf.kybd': 'strong keyboard tracking, so the ring follows the note up the keyboard.',
          'vcf.env':
            'with Envelope select on VCF, the A, D, S and R faders (attack, decay, sustain, release) make the filter jump open and drop back in under a tenth of a second.',
        },
        listen:
          'a short ping at the start of each note with a ringing edge. Lower RES to 2 and it turns dull.',
      },
      {
        title: 'Strike and die away',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope makes every note a strike that dies away on its own, whether you hold the key or not. Envelope select VCA, CURVES Off: the faders now move the loudness envelope.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 4.2,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 3.6,
          'vca.level': 5,
        },
        notes: {
          'vcaEnv.sustain': 'an instant start and nothing held, so each note fades out by itself.',
          'vcaEnv.decay': 'how long each note rings. Longer lets it ring on.',
          'vcaEnv.release': 'a short tail if you let go early.',
          'vca.level': 'short strikes sound quiet, so the voice level goes to the top.',
        },
        listen:
          'tap a key, then hold one. Either way the note dies after about a fifth of a second.',
      },
      {
        title: 'A small pitch drop on the strike',
        module: 'mod',
        why: 'A struck drum starts slightly sharp and drops into tune. The MOD envelope, sent to the pitch, gives each note that tiny drop. Envelope select MOD, CURVES Off: the A, D, S and R faders now move the MOD envelope.',
        set: {
          'osc1.pmSrc': 'modEnv',
          'osc1.pitchMod': 1.2,
          'env.select': 'mod',
          'env.curves': false,
          'modEnv.attack': 0,
          'modEnv.decay': 1.5,
          'modEnv.sustain': 0,
          'modEnv.release': 1,
        },
        notes: {
          'osc1.pmSrc':
            'in OSC EDIT, OSC 1’s pitch modulation (PMOD) now comes from the MOD envelope, the third envelope, instead of LFO 1.',
          'osc1.pitchMod':
            'each note starts half a semitone sharp. By default this fader moves OSC 2 too. Too much and it sounds like a tom-tom.',
          'modEnv.release':
            'the drop is over in about a hundredth of a second, heard as part of the strike more than as a bend.',
        },
        listen: 'a harder, more knocking start. Set PITCH MOD to 0 and the strike goes softer.',
      },
      {
        title: 'A little room',
        module: 'fx',
        why: 'A plate reverb in slot 1 lets the strikes ring on a little, as they would in a room, without washing them out. Display page FX, SLOT 1, page 1-7: opens the effects engine at slot 1. These change the view, not the sound.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'platerev',
          'fx1.platerev.mix': 20,
        },
        notes: {
          'fx1.type': 'loads the plate reverb.',
          'fx1.platerev.mix':
            'low, so the notes stay clear and close. Higher pushes them further back.',
        },
        listen: 'a short shine after each strike. Set Mix to 0 and the notes stop dry.',
      },
    ],
    context: {
      'osc2.pitch':
        'In this sound: with OSC 2 on 4’, +7 puts it an octave and a fifth up, the overtone that makes it metallic. Try +12 for a plainer bell.',
      'vcf.res':
        'In this sound: the ring. More resonance sounds more like metal, less like a plucked string.',
      'osc1.pitchMod':
        'In this sound: the size of the pitch drop on each strike. Too much and it sounds like a tom-tom.',
      'vcaEnv.decay': 'In this sound: how long each note rings.',
    },
    tweaks: [
      {
        id: 'osc2.pitch',
        try: 'Try 0, +7 and +12',
        hear: 'A plain octave, a steel drum, then a simple bell.',
      },
      {
        id: 'vcaEnv.decay',
        try: 'Set between 3 and 6',
        hear: 'A dry tap at 3, a long ringing note at 6.',
      },
    ],
  },
  {
    id: 'deep-house-bass',
    name: 'Deep House Bass',
    ref: 'Warm, rounded bass with a soft push on each note, carrying a slow groove like Mr. Fingers’ "Can You Feel It"',
    artist: 'Mr. Fingers',
    tags: ['bass', 'deep house', '80s'],
    level: 1,
    blurb: 'A warm, round bass with just enough edge to carry a slow groove.',
    how: 'A square from OSC 1 at 16’ gives the body, and OSC 2 an octave below it adds weight you feel more than hear. The filter sits low, so most of the buzz is gone, and a small VCF envelope puts a soft push at the front of each note. It stays polyphonic, as a Juno bass does, so overlapping notes ring into each other.',
    bpm: 120,
    riff: [
      [0, 41, 0.45],
      [0.75, 41, 0.2],
      [1, 44, 0.45],
      [1.5, 46, 0.45],
      [2, 41, 0.45],
      [2.75, 48, 0.2],
      [3, 46, 0.45],
      [3.5, 44, 0.45],
    ],
    steps: [
      {
        title: 'A low square',
        module: 'osc',
        why: 'A square from OSC 1 (oscillator 1) gives a round, woody body without the saw’s buzz. Dropping both oscillators an octave puts it in bass range. Display page OSC EDIT, both RANGE 16’',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc1.pwm': 1,
          'ui.page': 'osc',
          'osc1.range': '16',
          'osc2.range': '16',
        },
        notes: {
          'osc1.pulse': 'the hollow square alone.',
          'osc1.pwm':
            'PWM (pulse-width modulation), set by hand, puts the width just off 50 %, adding a touch of edge. Higher gets nasal.',
          'osc2.range':
            'ranges are in organ-pipe feet; 16’ is an octave below the 8’ they start on. OSC 2 is still off, so only OSC 1’s drop is heard for now.',
        },
        listen:
          'a round, low tone. Switch the sawtooth back on for a moment to hear how much buzzier and harder it would be.',
      },
      {
        title: 'An octave underneath',
        module: 'mixer',
        why: 'OSC 2 (the second oscillator) goes an octave below OSC 1, adding weight you feel more than hear. It does the job a Juno’s SUB fader does.',
        set: {
          'osc2.level': 6,
          'osc2.pitch': -12,
        },
        notes: {
          'osc2.level': 'OSC 2 comes in well under OSC 1. It matters most on big speakers.',
          'osc2.pitch': 'an octave down from OSC 1, with both already on 16’.',
        },
        listen:
          'on headphones or large speakers, move LEVEL between 0 and 6. The note gets deeper at the bottom while the tone above it barely changes.',
      },
      {
        title: 'A dark filter with a soft push',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter, a low-pass) sits low, so most of the buzz is gone, and a small filter envelope puts a soft push at the front of each note. Envelope select VCF, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) set the filter envelope’s times.',
        set: {
          'vcf.freq': 3.4,
          'vcf.res': 2.5,
          'vcf.env': 3,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.8,
          'vcfEnv.sustain': 2,
          'vcfEnv.release': 3,
        },
        notes: {
          'vcf.freq': 'warm and dark. Raise it for a brighter, more acid-like tone.',
          'vcf.res': 'resonance, a boost at the cutoff. Adds a little rubbery edge.',
          'vcf.env':
            'how far the filter envelope opens the cutoff. Low, so it is a push rather than a snap.',
          'vcfEnv.release': 'opens at once and settles over about a sixth of a second.',
        },
        listen:
          'each note leans forward, then settles into a round tone. Raise ENV to 6 to hear it turn punchier.',
      },
      {
        title: 'Loudness',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope gives the bass an instant start, a solid body and clean gaps. It stays polyphonic, as a Juno bass does, so overlapping notes ring into each other. Envelope select VCA, CURVES Off: the faders now move the loudness envelope.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 8,
          'vcaEnv.release': 2.6,
        },
        notes: {
          'vcaEnv.attack': 'full level at once.',
          'vcaEnv.sustain': 'a small dip after the start, then a strong hold.',
          'vcaEnv.release': 'short, so the gaps in the groove stay clean.',
        },
        listen:
          'play a syncopated line with short notes. The gaps are tight; raise R and the line starts to blur.',
      },
    ],
    context: {
      'vcf.freq':
        'In this sound: how warm or buzzy the bass is. Raise it for a brighter, more acid-like tone.',
      'osc2.level': 'In this sound: the sub-octave weight. It matters most on big speakers.',
      'vcf.env': 'In this sound: the soft push at the front of each note.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Move between 2.5 and 5 while the groove plays',
        hear: 'From a soft thump to a round, buzzy bass.',
      },
      {
        id: 'osc1.pwm',
        try: 'Raise to 7',
        hear: 'A thinner, more nasal bass.',
      },
    ],
  },
  {
    id: 'rave-hoover',
    name: 'Rave Hoover',
    ref: 'The droning, swooping "hoover" that Second Phase’s "Mentasm" set loose on early-1990s rave',
    artist: 'Second Phase',
    tags: ['lead', 'rave', '90s'],
    level: 3,
    blurb: 'A huge, droning, swooping lead that sounds like a vacuum cleaner.',
    how: 'The hoover is a Juno-type voice pushed to extremes: sawtooth and square together, the square’s width swept by an LFO, an octave below mixed in, and heavy chorus. Here six voices are stacked on each note and detuned, and portamento makes the notes swoop into each other. The MOD envelope bends the pitch down at the start of every note, which gives the "whoop".',
    bpm: 132,
    riff: [
      [0, 57, 1.1],
      [1, 57, 0.6],
      [1.5, 60, 0.6],
      [2, 55, 1.6],
      [3.5, 53, 0.6],
    ],
    steps: [
      {
        title: 'Six voices on every note',
        module: 'mode',
        why: 'The hoover is a Juno-type voice pushed to extremes. Here it starts as six voices stacked on every note, heavily detuned, sliding from note to note. Display page POLY EDIT: opens the POLY menu on the screen. It changes the view, not the sound.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono6',
          'voice.detune': 6,
          'glide.time': 2.2,
        },
        notes: {
          'voice.mode': 'one note at a time, with six voices stacked on it.',
          'voice.detune':
            'spreads the six voices nearly a third of a semitone either side. That is well past “wide” and into thick and sour, which is what a hoover wants.',
          'glide.time':
            'the whole stack glides for about half a second between notes. Longer gives a slower swoop.',
        },
        listen:
          'play two notes an octave apart and hear the wide, beating stack slide between them.',
      },
      {
        title: 'Saw, swept square and an octave down',
        module: 'osc',
        why: 'The tone gets its churn from OSC 1’s square having its width swept, with the saw on top and an octave underneath for weight. Display page OSC EDIT, PWM SRC LFO 1.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': true,
          'ui.page': 'osc',
          'osc1.pwmSrc': 'lfo1',
          'osc1.pwm': 7,
          'lfo1.rate': 5,
          'osc2.level': 8,
          'osc2.pitch': -12,
          'osc2.toneMod': 4,
        },
        notes: {
          'osc1.pulse': 'both of OSC 1’s waves together, buzzy and hollow at once.',
          'osc1.pwmSrc':
            'in the oscillator menu, the square’s width is now moved by LFO 1 (low-frequency oscillator 1). PWM means pulse-width modulation.',
          'osc1.pwm':
            'with a source chosen, this sets how far LFO 1 sweeps the width. This is the slow churning inside the tone.',
          'lfo1.rate': 'about one and a half sweeps a second.',
          'osc2.pitch': 'OSC 2 an octave down at −9.6 dB fills out the bottom.',
          'osc2.toneMod': 'cuts a gap into OSC 2’s square, making it buzzier.',
        },
        listen: 'a thick, churning drone. Set PWM to 0 and the inner movement stops.',
      },
      {
        title: 'The whoop',
        module: 'mod',
        why: 'The “whoop” is a quick pitch dive at the start of each note. The MOD envelope, the third of the three envelopes, is sent to the pitch of both oscillators. Envelope select MOD, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) now move the MOD envelope.',
        set: {
          'osc1.pmSrc': 'modEnv',
          'osc1.pitchMod': 3.5,
          'env.select': 'mod',
          'env.curves': false,
          'modEnv.attack': 0,
          'modEnv.decay': 4,
          'modEnv.sustain': 0,
          'modEnv.release': 3,
        },
        notes: {
          'osc1.pmSrc':
            'still in OSC EDIT, OSC 1’s pitch modulation (PMOD) now comes from the MOD envelope instead of LFO 1. PMOD MODE stays OSC1+2, so OSC 2 bends too.',
          'osc1.pitchMod':
            'each note starts over four semitones high. Around 3–4 is the classic whoop; at 0 the lead just drones.',
          'modEnv.release':
            'the envelope jumps up and falls to zero in under a fifth of a second, so the pitch drops into place.',
        },
        listen: 'a “whoop” on every new note. Sweep D to make the bend longer or snappier.',
      },
      {
        title: 'Open filter, held loudness',
        module: 'filter',
        why: 'The hoover is bright, so the VCF (voltage-controlled filter, a low-pass) stays well open, and the VCA (voltage-controlled amplifier) envelope holds each note at full level. Envelope select VCA, CURVES Off: the A, D, S and R faders now set the loudness envelope’s times.',
        set: {
          'vcf.freq': 7.5,
          'vcf.res': 1,
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 4,
        },
        notes: {
          'vcf.freq':
            'takes only the harshest top off. Lower sounds more muffled and less aggressive.',
          'vcf.res': 'resonance, a small boost at the cutoff. Just a hint of edge.',
          'vcaEnv.sustain': 'full level at once, held for as long as the key is down.',
          'vcaEnv.release': 'a medium release, so notes tail off rather than stop dead.',
        },
        listen:
          'a steady, bright drone that stays loud on held notes and tails off briefly when you let go.',
      },
      {
        title: 'Heavy chorus',
        module: 'fx',
        why: 'Heavy chorus is half of the hoover sound. It copies the stack, moves the copy’s pitch and spreads it across the speakers. Display page FX, SLOT 1, page 1-7: opens the effects engine at slot 1. These change the view, not the sound.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'chorus',
          'fx1.chorus.spd': 1.2,
          'fx1.chorus.wdl': 70,
          'fx1.chorus.wdr': 70,
          'fx1.chorus.mix': 55,
        },
        notes: {
          'fx1.type': 'loads the stereo chorus.',
          'fx1.chorus.spd': 'faster than a gentle chorus, so it adds a warble.',
          'fx1.chorus.wdr':
            'how far each side’s delay moves, and so how much its pitch wobbles. Deep here.',
          'fx1.chorus.mix': 'a little more effect than dry sound.',
        },
        listen:
          'the drone becomes wider, more seasick and more vacuum-like. Set Mix to 0 and back to hear how much of the sound is the chorus.',
      },
    ],
    context: {
      'osc1.pitchMod':
        'In this sound: how far each note bends. Around 3–4 is the classic whoop; at 0 the lead just drones.',
      'modEnv.decay': 'In this sound: how long the bend takes to settle.',
      'voice.detune': 'In this sound: how thick and sour the stack is.',
      'glide.time': 'In this sound: how slowly the lead swoops from note to note.',
      'osc1.pwm':
        'In this sound: how far LFO 1 sweeps the square’s width, the slow churning inside the tone.',
    },
    tweaks: [
      {
        id: 'osc1.pitchMod',
        try: 'Move between 0 and 5',
        hear: 'From a flat drone to a deep swoop on every note.',
      },
      {
        id: 'voice.detune',
        try: 'Sweep from 2 to 10',
        hear: 'From one fat lead to a sour, chorus-like smear.',
      },
    ],
  },
  {
    id: 'chorus-strings',
    name: 'Chorus String Pad',
    ref: 'One sawtooth made into a soft, wide string section by slow chorus, the layered synth strings of Enya',
    artist: 'Enya',
    tags: ['strings', 'ambient', '80s'],
    level: 1,
    blurb: 'A single sawtooth made into a soft, wide string section by a slow chorus.',
    how: 'The classic Juno string patch is one sawtooth per voice, a slow attack and release, the high-pass filter taking out the bass, and the chorus switched on. The chorus is doing most of the work: it copies the sound, moves the copy’s pitch slowly, and spreads it across the speakers, so one oscillator sounds like many players. A delayed LFO 1 adds a little vibrato once each chord has settled.',
    bpm: 70,
    riff: [
      [0, 57, 3.8],
      [0, 64, 3.8],
      [0, 69, 3.8],
      [0, 72, 3.8],
      [4, 53, 3.8],
      [4, 60, 3.8],
      [4, 65, 3.8],
      [4, 69, 3.8],
    ],
    steps: [
      {
        title: 'One sawtooth',
        module: 'osc',
        why: 'The classic Juno string patch starts from one plain sawtooth per voice. It is a bare buzz on its own; the chorus later does most of the work.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'osc2.level': 0,
        },
        notes: {
          'osc1.pulse': 'only OSC 1’s (oscillator 1’s) saw, which carries every harmonic.',
          'osc2.level': 'OSC 2 stays silent. One oscillator is the point of this sound.',
        },
        listen:
          'a bright, buzzy, rather thin tone. Remember it; the last step turns this into a section.',
      },
      {
        title: 'Soften and thin it',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter, a low-pass) softens the top, and the HPF (high-pass filter) thins out the bottom, so the pad sits between the bass and the vocal.',
        set: {
          'vcf.freq': 6.5,
          'vcf.kybd': 5,
          'hpf.freq': 3,
        },
        notes: {
          'vcf.freq': 'takes the harsh top off the saw without dulling it.',
          'vcf.kybd': 'keyboard tracking, so high notes stay clear.',
          'hpf.freq':
            'the HPF works on the mix of all voices and cuts bass below about 80 Hz, keeping the pad light so it sits above the bass. Higher thins it further.',
        },
        listen:
          'low chords lose their weight and the top loses its fizz. Compare HPF FREQ at 0 and 3.',
      },
      {
        title: 'Swell in, fade out',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope shapes loudness. Strings swell in and fade out rather than starting and stopping. Envelope select VCA, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) set the loudness envelope’s times.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 6.5,
        },
        notes: {
          'vcaEnv.decay':
            'each chord takes over a third of a second to reach full level. Longer is a slower swell.',
          'vcaEnv.sustain': 'full sustain, so held chords stay at full level.',
          'vcaEnv.release': 'a long fade after you let go, so chord changes overlap.',
        },
        listen:
          'play slow chord changes. Each chord swells in and the last one fades out under it.',
      },
      {
        title: 'Late vibrato',
        module: 'lfo',
        why: 'Vibrato is a small, regular wobble in pitch. Here LFO 1 (low-frequency oscillator 1) supplies it, held back so it only comes in once each chord has settled.',
        set: {
          'osc1.pitchMod': 1,
          'lfo1.rate': 5.5,
          'lfo1.delay': 4,
        },
        notes: {
          'osc1.pitchMod':
            'how far LFO 1 bends the pitch. Small, so it is vibrato rather than a siren.',
          'lfo1.rate':
            'a slow, gentle speed, on the starting triangle shape. Faster sounds nervous; slower drifts.',
          'lfo1.delay':
            'LFO 1 stays silent for the first part and then fades in, so each chord starts steady.',
        },
        listen: 'hold a chord for two seconds. It starts still, then a gentle vibrato grows in.',
      },
      {
        title: 'The chorus',
        module: 'fx',
        why: 'The chorus copies the sound, moves the copy’s pitch slowly and spreads it across the speakers, so one oscillator sounds like many players. Display page FX, SLOT 1, page 1-7: opens the effects engine at slot 1. These change the view, not the sound.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'chorus',
          'fx1.chorus.spd': 0.8,
          'fx1.chorus.wdl': 60,
          'fx1.chorus.wdr': 60,
          'fx1.chorus.mix': 50,
        },
        notes: {
          'fx1.type': 'loads the stereo chorus.',
          'fx1.chorus.spd': 'slow, so it shimmers rather than warbles.',
          'fx1.chorus.wdr': 'fairly deep; how far each side’s pitch wobbles.',
          'fx1.chorus.mix': 'half effect. At 0 you hear the single sawtooth underneath.',
        },
        listen:
          'switch slot 1 between Chorus and NONE while a chord holds. The one sawtooth becomes a wide, soft section.',
      },
    ],
    context: {
      'fx1.chorus.mix':
        'In this sound: the whole ensemble effect. At 0 you hear the single sawtooth underneath.',
      'hpf.freq': 'In this sound: keeps the pad light so it sits above the bass.',
      'lfo1.delay': 'In this sound: how long each chord waits before the vibrato comes in.',
      'vcaEnv.attack': 'In this sound: how slowly the strings swell in.',
    },
    tweaks: [
      {
        id: 'fx1.chorus.spd',
        try: 'Move between 0.3 and 1.5',
        hear: 'A slow, lush spread at 0.3; a faster, more seasick shimmer at 1.5.',
      },
      {
        id: 'hpf.freq',
        try: 'Move between 0 and 5',
        hear: 'From a full, warm pad to a thin, airy one.',
      },
    ],
  },
  {
    id: 'random-bleeps',
    name: 'Random Filter Bleeps',
    ref: 'A held note chopped by sample-and-hold into random, resonant computer bleeps, a Jean-Michel Jarre trademark',
    artist: 'Jean-Michel Jarre',
    tags: ['fx', 'electronic', '70s'],
    level: 2,
    blurb: 'A held note that the filter chops into a stream of random, resonant bleeps.',
    how: 'LFO 2 set to S&H jumps to a new random value on each cycle, and the VCF’s LFO fader sends it to the cutoff. With high resonance, each jump rings at a new pitch, so one held note turns into a stream of computer-like bleeps. A ping-pong delay scatters them across the speakers.',
    bpm: 110,
    riff: [
      [0, 48, 3.8],
      [4, 51, 3.8],
    ],
    steps: [
      {
        title: 'A plain square',
        module: 'osc',
        why: 'The filter will do all the work in this sound, so the source just needs plenty of harmonics for it to pick out.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
        },
        notes: {
          'osc1.pulse':
            'OSC 1 (oscillator 1) plays its square alone. A square is rich in odd harmonics, so the filter has plenty to ring against.',
        },
        listen: 'a plain, hollow, bright tone on a held note. Nothing moves yet.',
      },
      {
        title: 'A resonant filter',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter, a low-pass) is set so it rings strongly wherever its cutoff lands. That ring is what each bleep will be.',
        set: {
          'vcf.freq': 5,
          'vcf.res': 7.5,
        },
        notes: {
          'vcf.freq': 'the middle of the range, where the jumps will be centred.',
          'vcf.res':
            'high resonance, a strong boost right at the cutoff, so the filter whistles at its own pitch. Lower it and the pattern turns into soft, random tone changes.',
        },
        listen:
          'a held note now has a sharp, whistling edge. Sweep FREQ slowly to hear the ring move.',
      },
      {
        title: 'Sample and hold on LFO 2',
        module: 'lfo',
        why: 'An LFO (low-frequency oscillator) is a slow wave that moves another control. S&H (sample and hold) is a shape that jumps to a new random value on each cycle, so the cutoff jumps too. Display page LFO 2 EDIT, SHAPE S&H.',
        set: {
          'ui.page': 'lfo2',
          'lfo2.shape': 'sh',
          'lfo2.rate': 6,
          'vcf.lfo': 7,
        },
        notes: {
          'lfo2.shape':
            'LFO 2 now gives random steps. S&GLIDE would slide between them, like bubbling liquid.',
          'lfo2.rate':
            'about three and a half jumps a second, which is how many bleeps per second.',
          'vcf.lfo':
            'the VCF’s LFO fader, which uses LFO 2 unless the VCF EDIT menu says otherwise. It sets how far each jump moves the cutoff, and so how far apart in pitch the bleeps land.',
        },
        listen: 'a held note turns into a stream of computer-like bleeps at random pitches.',
      },
      {
        title: 'Hold the note',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope sets loudness over time. Full sustain keeps the note sounding, so the bleeps run for as long as the key is down. Envelope select VCA, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) set the loudness envelope’s times.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 4,
        },
        notes: {
          'vcaEnv.sustain': 'full level at once and held.',
          'vcaEnv.release':
            'a short tail after you let go, so the last bleep does not cut off hard.',
        },
        listen: 'the bleeps continue unchanged while you hold, and stop soon after you let go.',
      },
      {
        title: 'Scatter them',
        module: 'fx',
        why: 'A ping-pong delay in slot 1 scatters each bleep across the speakers, bouncing it from one side to the other. Display page FX, SLOT 1, page 1-7: opens the effects engine at slot 1.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'delay',
          'fx1.delay.mod': 'P-P',
          'fx1.delay.tim': 409,
          'fx1.delay.mix': 30,
        },
        notes: {
          'fx1.type': 'loads the stereo delay.',
          'fx1.delay.mod':
            'ping-pong, so the echoes bounce left and right. ST keeps each side to itself.',
          'fx1.delay.tim':
            'the gap before the first echo, a little longer than the bleep spacing, so echoes fall between new bleeps.',
          'fx1.delay.mix': 'the echoes sit under the dry bleeps.',
        },
        listen:
          'the pattern now spreads across the stereo field, with quieter copies answering from the other side.',
      },
    ],
    context: {
      'lfo2.rate': 'In this sound: how many bleeps a second.',
      'vcf.lfo': 'In this sound: how far apart in pitch the bleeps land.',
      'vcf.res':
        'In this sound: how much each bleep rings. Lower it and the pattern turns into soft, random tone changes.',
      'lfo2.shape':
        'In this sound: S&H gives separate steps. S&GLIDE slides between them, which sounds like a bubbling liquid.',
    },
    tweaks: [
      {
        id: 'lfo2.shape',
        try: 'Switch between S&H and S&GLIDE',
        hear: 'Hard steps, then smooth bubbling.',
      },
      {
        id: 'lfo2.rate',
        try: 'Move between 4 and 8',
        hear: 'From a slow computer readout to a fast chatter.',
      },
    ],
  },
  {
    id: 'random-arp',
    name: 'Random Chord Arpeggio',
    ref: 'Duran Duran’s "Rio" arpeggio, near enough: one held chord scattered into a fast, random run',
    artist: 'Duran Duran',
    tags: ['seq', 'new wave', '80s'],
    level: 1,
    blurb: 'One held chord scattered into a fast, unpredictable run of notes.',
    how: 'The arpeggiator plays the notes of a held chord one at a time. In RANDOM order it picks a new note of the chord on every step, over two octaves, so a single chord becomes a scattered line that never repeats exactly. A sawtooth with an octave below it and a quick flick of the filter give each note a bright start, and a chorus widens it, as the Jupiter-4’s own chorus did.',
    bpm: 142,
    riff: [
      [0, 60, 3.9],
      [0, 64, 3.9],
      [0, 67, 3.9],
      [0, 71, 3.9],
      [4, 57, 3.9],
      [4, 60, 3.9],
      [4, 64, 3.9],
      [4, 67, 3.9],
    ],
    steps: [
      {
        title: 'A random arpeggio',
        module: 'mode',
        why: 'The arpeggiator plays held notes one at a time. In RANDOM order it picks a new note of the chord on every step, so a single chord becomes a scattered line that never repeats exactly. Display page ARP EDIT, MODE RANDOM.',
        set: {
          'arp.on': true,
          'arp.rate': 4.8,
          'arp.gate': 5,
          'ui.page': 'arp',
          'arp.mode': 'random',
          'arp.octaves': 2,
        },
        notes: {
          'arp.on': 'starts the arpeggiator.',
          'arp.rate': 'fast; the arpeggiator plays four notes to the beat.',
          'arp.gate': 'each note lasts half its step, so there is a clear gap after it.',
          'arp.mode':
            'the order is chosen at random. Switch to UP and the same chord becomes an ordinary climbing pattern.',
          'arp.octaves':
            'the random notes can come from the chord or the same notes an octave up. At 1 they stay close together.',
        },
        listen: 'hold a four-note chord and hear it scatter.',
      },
      {
        title: 'A sawtooth with an octave underneath',
        module: 'osc',
        why: 'OSC 1’s (oscillator 1’s) sawtooth with OSC 2 an octave below. That is the job the Jupiter-4’s sub-oscillator did: it adds body without changing the tone much.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'osc2.level': 6,
          'osc2.pitch': -12,
        },
        notes: {
          'osc1.pulse': 'the bright, buzzy saw alone on OSC 1.',
          'osc2.level': 'OSC 2 comes in well under OSC 1. Pull it down and the line thins out.',
          'osc2.pitch': 'a full octave below OSC 1.',
        },
        listen:
          'bring LEVEL up from 0 to 6 while the arpeggio runs. The line gets rounder and heavier underneath.',
      },
      {
        title: 'A flick on every note',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter, a low-pass) sits just under the middle, and its envelope gives each note a bright start that settles. Envelope select VCF, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) set the filter envelope’s times.',
        set: {
          'vcf.freq': 4.6,
          'vcf.res': 2.5,
          'vcf.kybd': 5,
          'vcf.env': 4.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.4,
          'vcfEnv.sustain': 2,
          'vcfEnv.release': 3,
        },
        notes: {
          'vcf.res': 'takes most of the top off; the resonance adds a small edge.',
          'vcf.kybd': 'keyboard tracking, so the higher notes of the jump stay bright.',
          'vcf.env': 'how far the filter envelope opens the cutoff on each note.',
          'vcfEnv.release': 'opens at once and falls to a low hold in about a tenth of a second.',
        },
        listen: 'every note ticks bright and settles. Raise ENV for sharper notes.',
      },
      {
        title: 'Short notes',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope gives each note a small accent and drops to half, and with GATE TIME at 50 % there is a gap after each note. Envelope select VCA, CURVES Off: the faders now move the loudness envelope.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 4.2,
          'vcaEnv.sustain': 5,
          'vcaEnv.release': 3,
          'vca.level': 3,
        },
        notes: {
          'vcaEnv.attack': 'full level at once.',
          'vcaEnv.sustain': 'each note falls towards half level; the accent is on the front.',
          'vcaEnv.release': 'short, so the gaps stay clear.',
          'vca.level': 'short notes sound quieter, so the voice level goes up a little.',
        },
        listen: 'a clipped, lively line. Raise S to 10 and the accents flatten.',
      },
      {
        title: 'A chorus',
        module: 'fx',
        why: 'A stereo chorus in slot 1 widens the notes across the speakers, as the Jupiter-4’s own chorus did. Display page FX, SLOT 1, page 1-7: opens the effects engine at slot 1. These change the view, not the sound.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'chorus',
          'fx1.chorus.spd': 0.6,
          'fx1.chorus.mix': 40,
        },
        notes: {
          'fx1.type': 'loads the stereo chorus.',
          'fx1.chorus.spd': 'slow, so it spreads rather than wobbles.',
          'fx1.chorus.mix': 'some width without blurring the notes.',
        },
        listen: 'the scattered line spreads to both speakers. Set Mix to 0 to hear it narrow.',
      },
    ],
    context: {
      'arp.mode':
        'In this sound: RANDOM is the whole idea. Switch to UP and the same chord becomes an ordinary climbing pattern.',
      'arp.octaves':
        'In this sound: how far the random notes can jump. At 1 they stay close together; at 3 or 4 they leap about.',
      'vcf.env': 'In this sound: how bright the start of each note is.',
      'osc2.level': 'In this sound: the octave underneath. Pull it down and the line thins out.',
    },
    tweaks: [
      {
        id: 'arp.mode',
        try: 'Switch between RANDOM, UP and UP-DOWN',
        hear: 'A scattered line, then two regular patterns from the same chord.',
      },
      {
        id: 'arp.gate',
        try: 'Move between 2 and 9',
        hear: 'Short ticks at 2, notes that run into each other at 9.',
      },
    ],
  },
  {
    id: 'bubbling-arp',
    name: 'Bubbling Resonant Arpeggio',
    ref: 'Squelchy, resonant sixteenths bubbling under the song, as in Duran Duran’s "Hungry Like the Wolf"',
    artist: 'Duran Duran',
    tags: ['seq', 'new wave', '80s'],
    level: 2,
    blurb: 'A fast, squelchy arpeggio that bubbles under a song.',
    how: 'The arpeggiator runs up the held chord in sixteenth notes. Each note is short, and the VCF envelope opens a resonant filter and snaps it shut again, which is the bubbling. Because the notes of the chord are at different pitches and KYBD tracks them, each one bubbles at a slightly different brightness. A short delay adds a few repeats that land three steps later, on later notes.',
    bpm: 128,
    riff: [
      [0, 64, 3.9],
      [0, 67, 3.9],
      [0, 71, 3.9],
      [4, 62, 3.9],
      [4, 66, 3.9],
      [4, 69, 3.9],
    ],
    steps: [
      {
        title: 'A fast, short arpeggio',
        module: 'mode',
        why: 'The arpeggiator runs up a held chord in fast sixteenths. Short gate times make each note a blip, the raw material of the bubbling. Display page ARP EDIT, MODE UP, OCTAVES 1.',
        set: {
          'arp.on': true,
          'arp.rate': 4.24,
          'arp.gate': 3,
          'ui.page': 'arp',
          'arp.mode': 'up',
          'arp.octaves': 1,
        },
        notes: {
          'arp.on': 'starts the arpeggiator.',
          'arp.rate': 'the tempo; four notes to the beat.',
          'arp.gate': 'each note lasts under a third of its step, so notes are short blips.',
          'arp.octaves':
            'the notes of the chord climb in order and start again, staying in one octave.',
        },
        listen:
          'hold a chord and hear a quick, even run of short notes. It is still a plain, bright saw at this stage.',
      },
      {
        title: 'A sawtooth',
        module: 'osc',
        why: 'A sawtooth has every harmonic, so the resonant filter in the next step has plenty to pick out.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays only its saw.',
        },
        listen:
          'no change if you came from the starting patch; this step makes sure the square is off so the saw is the only source.',
      },
      {
        title: 'A resonant filter that snaps shut',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter, a low-pass) sits low with strong resonance, and its envelope opens it and snaps it shut on every note. That squelch is the bubbling. Envelope select VCF, CURVES Off, A 0: the A, D, S and R faders (attack, decay, sustain, release) move the filter envelope; it opens instantly.',
        set: {
          'vcf.freq': 3.4,
          'vcf.res': 6,
          'vcf.kybd': 5,
          'vcf.env': 5.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.2,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 2.8,
        },
        notes: {
          'vcf.freq': 'dark between blips.',
          'vcf.res':
            'resonance, a boost at the cutoff. This is the squelch; lower it and the arpeggio turns into soft plucks.',
          'vcf.kybd':
            'keyboard tracking, so each note of the chord bubbles at a slightly different brightness.',
          'vcfEnv.release':
            'it closes again in under a tenth of a second. Longer loses the bubbling and becomes a wah on every note.',
          'vcf.env': 'how far the envelope opens the filter.',
        },
        listen: 'a wet “blip” on every note. Sweep RES from 2 to 7 while it runs.',
      },
      {
        title: 'Loudness',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope just holds each note at full level. GATE TIME and the filter are already doing the shaping. Envelope select VCA, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) set the loudness envelope’s times.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 2.4,
        },
        notes: {
          'vcaEnv.sustain': 'full level at once for the length of the gate.',
          'vcaEnv.release': 'short, so each blip stops cleanly and the gaps stay tight.',
        },
        listen: 'crisp, separate notes. Raise R and the blips start to run into each other.',
      },
      {
        title: 'A few repeats',
        module: 'fx',
        why: 'A short delay in slot 1 adds quiet echoes of the notes, which makes the pattern busier without making it louder. Display page FX, SLOT 1, page 1-7: opens the effects engine at slot 1. These change the view, not the sound.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'delay',
          'fx1.delay.tim': 351,
          'fx1.delay.mix': 22,
        },
        notes: {
          'fx1.type': 'loads the stereo delay.',
          'fx1.delay.tim':
            'the gap before each echo, exactly three sixteenth steps at 128 BPM, so each repeat lands on a later note.',
          'fx1.delay.mix':
            'low, so the echoes sit behind the dry notes. At 0 the arpeggio is dry and tight.',
        },
        listen: 'faint extra blips in the gaps. Set Mix to 0 and back to hear them.',
      },
    ],
    context: {
      'vcf.res': 'In this sound: the squelch. Lower it and the arpeggio turns into soft plucks.',
      'vcfEnv.decay':
        'In this sound: how long each note stays open. Longer loses the bubbling and becomes a wah on every note.',
      'arp.gate': 'In this sound: how short the blips are.',
      'fx1.delay.mix':
        'In this sound: the echoes of the notes. At 0 the arpeggio is dry and tight.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Sweep between 2 and 6 while it plays',
        hear: 'From a muffled bubbling to bright, glassy notes.',
      },
      {
        id: 'vcf.res',
        try: 'Move between 3 and 8',
        hear: 'From a soft pluck to a wet, ringing squelch.',
      },
    ],
  },
  {
    id: 'arena-riff',
    name: 'Arena Synth Riff',
    ref: 'Hard, bright, doubled-voice chord stabs big enough to stand up to a band: Journey’s "Separate Ways" riff',
    artist: 'Journey',
    tags: ['brass', 'rock', '80s'],
    level: 2,
    blurb: 'Hard, bright chord stabs big enough to play over a rock band.',
    how: 'Two voices play every note of the chord, detuned, the way the Jupiter-8 could double its voices. OSC 1’s sawtooth and OSC 2 a fraction sharp make each of those voices thick already. The filter opens hard on every stab and falls back to a lower level, which gives the attack its edge, and a plate reverb puts it on a stage.',
    bpm: 132,
    riff: [
      [0, 52, 0.4],
      [0, 59, 0.4],
      [0, 64, 0.4],
      [0.5, 52, 0.4],
      [0.5, 59, 0.4],
      [0.5, 64, 0.4],
      [1, 52, 0.4],
      [1, 59, 0.4],
      [1, 64, 0.4],
      [1.5, 55, 0.9],
      [1.5, 60, 0.9],
      [1.5, 64, 0.9],
      [2.5, 57, 0.4],
      [2.5, 62, 0.4],
      [2.5, 66, 0.4],
      [3, 57, 0.9],
      [3, 62, 0.9],
      [3, 66, 0.9],
    ],
    steps: [
      {
        title: 'Two voices on every note',
        module: 'mode',
        why: 'Two voices on every note of the chord, detuned, is the way the Jupiter-8 could double its voices. It makes the stabs big enough to sit over a rock band. Display page POLY EDIT: opens the POLY menu on the screen. It changes the view, not the sound.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'uni2',
          'voice.detune': 2,
        },
        notes: {
          'voice.mode':
            'each key plays two voices, so a three-note chord uses six. Back on POLY it is thinner but can play twelve notes at once.',
          'voice.detune':
            'the two voices a tenth of a semitone apart. More is wider and then sour.',
        },
        listen:
          'play a chord and watch pairs of voice lamps light. Move DETUNE between 0 and 2 to hear the chord widen.',
      },
      {
        title: 'Sawtooth and a detuned OSC 2',
        module: 'osc',
        why: 'Inside each voice, OSC 1’s (oscillator 1’s) saw with OSC 2 a fraction sharp makes the tone thick before any stacking.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'osc2.level': 8,
          'osc2.pitch': 0.1,
          'osc2.toneMod': 3,
        },
        notes: {
          'osc1.pulse': 'the bright, buzzy saw alone on OSC 1.',
          'osc2.level': 'OSC 2 comes in a little under OSC 1.',
          'osc2.pitch': 'the slight detune inside each voice, so the two waves beat slowly.',
          'osc2.toneMod':
            'cuts a gap into OSC 2’s square, making it buzz so it blends with the saw.',
        },
        listen: 'a fuller, moving chord. Set OSC 2’s LEVEL to 0 and it goes thinner and flatter.',
      },
      {
        title: 'A hard filter attack',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter, a low-pass) sits below the middle, and its envelope bursts it open on every stab and lets it settle. That gives the attack its edge. Envelope select VCF, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) set the filter envelope’s times.',
        set: {
          'vcf.freq': 4.4,
          'vcf.res': 1.5,
          'vcf.kybd': 5,
          'vcf.env': 6.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0.8,
          'vcfEnv.decay': 4.4,
          'vcfEnv.sustain': 4,
          'vcfEnv.release': 3,
        },
        notes: {
          'vcf.res': 'dark between stabs, with a small resonant edge.',
          'vcf.kybd': 'keyboard tracking, so the top of the chord stays clear.',
          'vcf.env':
            'how far the filter envelope opens the cutoff. Lower gives a softer, pad-like chord.',
          'vcfEnv.decay': 'a fast rise and a fall over about a quarter of a second.',
          'vcfEnv.release': 'how bright a held chord stays after the attack.',
        },
        listen: 'every stab bursts bright and settles. Sweep ENV to hear the edge come and go.',
      },
      {
        title: 'Stabs that stop cleanly',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope makes each stab hit at once, hold strongly and stop cleanly, so a gap in the riff is a real gap. Envelope select VCA, CURVES Off: the faders now move the loudness envelope.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 9,
          'vcaEnv.release': 2.8,
        },
        notes: {
          'vcaEnv.attack': 'full level at once.',
          'vcaEnv.sustain': 'only a small dip, so held chords stay strong.',
          'vcaEnv.release': 'short, so stabs stop quickly.',
        },
        listen:
          'play the riff with short stabs. The silences between them are clean; raise R and they fill in.',
      },
      {
        title: 'A stage',
        module: 'fx',
        why: 'A plate reverb in slot 1 puts the riff on a stage. A short decay and low mix add size without blurring the stabs. Display page FX, SLOT 1, page 1-7: opens the effects engine at slot 1. These change the view, not the sound.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'platerev',
          'fx1.platerev.dcy': 1.4,
          'fx1.platerev.mix': 22,
        },
        notes: {
          'fx1.type': 'loads the plate reverb.',
          'fx1.platerev.dcy': 'short, so the tail is gone before the next stab.',
          'fx1.platerev.mix': 'low, so the stabs stay up front. Higher pushes them back.',
        },
        listen: 'a short bloom after each stab. Set Mix to 0 and back to hear the space.',
      },
    ],
    context: {
      'voice.mode':
        'In this sound: UNISON-2 doubles every note. Back on POLY it is thinner but can play twelve notes at once.',
      'vcf.env': 'In this sound: the edge on each stab. Lower gives a softer, pad-like chord.',
      'vcfEnv.sustain': 'In this sound: how bright a held chord stays after the attack.',
      'osc2.pitch': 'In this sound: the slight detune inside each voice.',
    },
    tweaks: [
      {
        id: 'vcf.env',
        try: 'Move between 3 and 9 while the riff plays',
        hear: 'From a round, mellow chord to a snarling stab.',
      },
      {
        id: 'voice.detune',
        try: 'Move between 0 and 6',
        hear: 'From one clean voice per note to a wide, slightly sour double.',
      },
    ],
  },
  {
    id: 'staccato-saw-lead',
    name: 'Staccato Saw Lead',
    ref: 'A bright, clipped sawtooth lead for short punchy phrases, made for a tune like Faltermeyer’s "Axel F"',
    artist: 'Harold Faltermeyer',
    tags: ['lead', 'synth-pop', '80s'],
    level: 1,
    blurb: 'A bright, clipped sawtooth lead for short, punchy melodies.',
    how: 'A sawtooth with OSC 2 a fraction sharp gives a bright lead that is slightly thick. The filter is half open and a small VCF envelope puts a click of brightness on the front of each note. A short VCA release is what makes it staccato: the notes stop as soon as the keys come up, so the gaps in the melody are as clear as the notes.',
    bpm: 118,
    riff: [
      [0, 65, 0.4],
      [0.5, 67, 0.2],
      [0.75, 68, 0.4],
      [1.5, 72, 0.3],
      [2, 70, 0.4],
      [2.5, 68, 0.3],
      [3, 67, 0.3],
      [3.5, 63, 0.4],
    ],
    steps: [
      {
        title: 'One note at a time',
        module: 'mode',
        why: 'A lead line never needs chords. MONO also means each new note cuts off the one before, which suits a clipped melody. Display page POLY EDIT: opens the POLY menu on the screen. It changes the view, not the sound.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono',
        },
        notes: {
          'voice.mode': 'one note at a time.',
        },
        listen:
          'play two keys together and only one sounds. Hold one and tap another: the new note takes over.',
      },
      {
        title: 'A slightly thick sawtooth',
        module: 'osc',
        why: 'OSC 1’s (oscillator 1’s) sawtooth with OSC 2 brought in a fraction sharp. The two drift against each other slowly, which makes the lead sound bigger than one oscillator.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'osc2.level': 7,
          'osc2.pitch': 0.08,
        },
        notes: {
          'osc1.pulse': 'the bright saw alone on OSC 1.',
          'osc2.level': 'OSC 2 comes in under OSC 1.',
          'osc2.pitch': 'the slight detune that thickens the lead. At exactly 0 it sounds thinner.',
        },
        listen: 'a slow beating on held notes. Set PITCH to 0 and it goes still.',
      },
      {
        title: 'A click on each note',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter, a low-pass) sits just past the middle, and a small envelope puts a click of brightness on the front of each note. Envelope select VCF, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) set the filter envelope’s times.',
        set: {
          'vcf.freq': 6,
          'vcf.res': 2,
          'vcf.kybd': 5,
          'vcf.env': 3.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.6,
          'vcfEnv.sustain': 4,
          'vcfEnv.release': 3,
        },
        notes: {
          'vcf.freq': 'how bright the lead is. Lower is softer and more like a flute.',
          'vcf.res': 'resonance, a small boost at the cutoff for a little edge.',
          'vcf.kybd': 'keyboard tracking, so high notes stay clear.',
          'vcf.env': 'how far the filter envelope opens the cutoff.',
          'vcfEnv.release': 'an instant flick that settles in about an eighth of a second.',
        },
        listen:
          'each note starts a little brighter than it holds. Set ENV to 0 and the click goes.',
      },
      {
        title: 'Stop dead',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope is what makes the lead staccato: the notes stop as soon as the keys come up, so the gaps are as clear as the notes. Envelope select VCA, CURVES Off: the faders now move the loudness envelope.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 1.8,
          'vca.level': 3,
        },
        notes: {
          'vcaEnv.sustain': 'full level at once and held.',
          'vcaEnv.release':
            'very short; the note stops almost as you let go. Raise it and the notes blur into each other.',
          'vca.level': 'lifts the voice so the lead stands out.',
        },
        listen: 'play a short, bouncy melody. Each note is exactly as long as you hold it.',
      },
    ],
    context: {
      'vcaEnv.release':
        'In this sound: why the melody sounds clipped. Raise it and the notes blur into each other.',
      'osc2.pitch':
        'In this sound: the slight detune that thickens the lead. At exactly 0 it sounds thinner.',
      'vcf.freq': 'In this sound: how bright the lead is. Lower is softer and more like a flute.',
    },
    tweaks: [
      {
        id: 'vcaEnv.release',
        try: 'Move between 1.5 and 5',
        hear: 'Clipped and punchy, then smoother and more legato.',
      },
      {
        id: 'glide.time',
        try: 'Raise PORTAMENTO to 2',
        hear: 'The notes slide into each other: a very different kind of lead.',
      },
    ],
  },
  {
    id: 'juno-ballad-pad',
    name: 'Warm Ballad Pad',
    ref: 'A soft, warm, chorused pad that fades in quietly behind the voice, like the Juno-60 pad Cyndi Lauper’s “Time After Time” is built on',
    artist: 'Cyndi Lauper',
    tags: ['pad', 'pop', '80s'],
    level: 1,
    blurb: 'A soft, warm pad that fades in gently under a song.',
    how: 'OSC 1’s sawtooth and square together, with LFO 1 slowly moving the square’s width, give a full tone that is never quite still. The filter takes off the top so it stays behind a voice, and the VCA envelope fades each chord in rather than starting it. Most of the warmth is the chorus: the Juno-60’s own chorus ran at about half a cycle a second, and this one is set the same.',
    bpm: 80,
    riff: [
      [0, 57, 1.9],
      [0, 60, 1.9],
      [0, 64, 1.9],
      [2, 53, 1.9],
      [2, 57, 1.9],
      [2, 60, 1.9],
      [4, 55, 1.9],
      [4, 60, 1.9],
      [4, 64, 1.9],
      [6, 55, 1.9],
      [6, 59, 1.9],
      [6, 62, 1.9],
    ],
    steps: [
      {
        title: 'Sawtooth and a moving square',
        module: 'osc',
        why: 'OSC 1’s (oscillator 1’s) sawtooth and square together, with LFO 1 (low-frequency oscillator 1) slowly moving the square’s width, give a full tone that is never quite still. Display page OSC EDIT, PWM SRC LFO 1.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': true,
          'ui.page': 'osc',
          'osc1.pwmSrc': 'lfo1',
          'osc1.pwm': 3.5,
          'lfo1.rate': 2.8,
        },
        notes: {
          'osc1.pulse': 'both waves together, buzzy and hollow at once.',
          'osc1.pwmSrc':
            'in the oscillator menu, the width is now swept by LFO 1. PWM means pulse-width modulation.',
          'osc1.pwm':
            'with a source chosen, this sets how far LFO 1 moves the width: the slow movement inside the tone.',
          'lfo1.rate': 'about one cycle every three seconds, so the movement is gentle.',
        },
        listen: 'a held chord shifts slowly in colour. Set PWM to 0 and it goes still.',
      },
      {
        title: 'Take the edge off',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter, a low-pass) takes the top off so the pad stays behind a voice, and the HPF (high-pass filter) clears a little bass.',
        set: {
          'vcf.freq': 5.6,
          'vcf.kybd': 6,
          'hpf.freq': 1.5,
        },
        notes: {
          'vcf.freq': 'how far back the pad sits. Raise it and it comes forward, brighter.',
          'vcf.kybd': 'keyboard tracking, so the top notes do not go dull.',
          'hpf.freq':
            'the HPF works on the mix of all voices and trims below about 40 Hz, leaving room for the bass line.',
        },
        listen:
          'a softer, warmer chord. Move VCF FREQ between 4 and 7 to hear the pad step back and forward.',
      },
      {
        title: 'Fade in, fade out',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope fades each chord in rather than starting it, and lets it overlap the next. Envelope select VCA, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) set the loudness envelope’s times.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 3.6,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 9,
          'vcaEnv.release': 5.5,
        },
        notes: {
          'vcaEnv.attack': 'a gentle rise, so chords arrive softly without losing their timing.',
          'vcaEnv.sustain': 'a small dip after the start, then a strong hold.',
          'vcaEnv.release': 'about half a second of fade, so chord changes overlap.',
        },
        listen: 'chords that arrive softly and blend into each other.',
      },
      {
        title: 'A Juno-style chorus',
        module: 'fx',
        why: 'Most of the warmth is the chorus. The Juno-60’s own chorus ran at about half a cycle a second, and this one is set the same. Display page FX, SLOT 1, page 1-7: opens the effects engine at slot 1. These change the view, not the sound.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'chorus',
          'fx1.chorus.spd': 0.5,
          'fx1.chorus.wdl': 50,
          'fx1.chorus.wdr': 50,
          'fx1.chorus.mix': 50,
        },
        notes: {
          'fx1.type': 'loads the stereo chorus, which copies the sound and moves the copy’s pitch.',
          'fx1.chorus.spd': 'close to the Juno-60’s slower setting.',
          'fx1.chorus.wdr': 'a medium depth of pitch wobble on each side.',
          'fx1.chorus.mix': 'half effect. At 0 the pad is plain and sits in the middle.',
        },
        listen:
          'switch slot 1 between Chorus and NONE. The pad goes from flat and central to warm and wide.',
      },
    ],
    context: {
      'fx1.chorus.mix':
        'In this sound: most of the warmth and width. At 0 the pad is plain and sits in the middle.',
      'vcaEnv.attack': 'In this sound: how softly each chord arrives.',
      'osc1.pwm':
        'In this sound: how far LFO 1 moves the square’s width, the slow movement inside the tone.',
      'vcf.freq':
        'In this sound: how far back the pad sits. Raise it and it comes forward, brighter.',
    },
    tweaks: [
      {
        id: 'fx1.chorus.spd',
        try: 'Try 0.5, then 0.8',
        hear: 'The Juno’s two chorus speeds, near enough: a gentle spread, then a faster shimmer.',
      },
      {
        id: 'vcaEnv.attack',
        try: 'Move between 0 and 6',
        hear: 'From an organ-like start to chords that swell in slowly.',
      },
    ],
  },
  {
    id: 'poly-pluck',
    name: 'Poly Pluck Chords',
    ref: 'Tears for Fears’ "Everybody Wants to Rule the World" in outline: short chord plucks on a delay',
    artist: 'Tears for Fears',
    tags: ['pluck', 'synth-pop', '80s'],
    level: 1,
    blurb: 'Short, bright plucked chords that bounce along with a delay behind them.',
    how: 'A pluck is a sound that dies away on its own. Here the VCA envelope has no sustain, so each chord is a short strike whether the keys are held or not, and the VCF envelope closes the filter even faster, so the chord starts bright and turns dull as it fades. 2 POLE leaves more of the buzz in, and a delay set to the tempo fills the gaps.',
    bpm: 112,
    riff: [
      [0, 60, 0.4],
      [0, 64, 0.4],
      [0, 69, 0.4],
      [0.75, 60, 0.4],
      [0.75, 64, 0.4],
      [0.75, 69, 0.4],
      [1.5, 62, 0.4],
      [1.5, 65, 0.4],
      [1.5, 69, 0.4],
      [2.5, 59, 0.4],
      [2.5, 62, 0.4],
      [2.5, 67, 0.4],
      [3.25, 59, 0.4],
      [3.25, 62, 0.4],
      [3.25, 67, 0.4],
    ],
    steps: [
      {
        title: 'Saw and square',
        module: 'osc',
        why: 'A pluck needs a clean, bright start rather than thickness, so this uses only OSC 1 (oscillator 1), with both of its waves on.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': true,
          'osc1.pwm': 2,
        },
        notes: {
          'osc1.pulse': 'saw and square together, full and bright.',
          'osc1.pwm':
            'PWM (pulse-width modulation), set by hand, puts the square slightly off 50 %, a touch less hollow.',
        },
        listen: 'a bright, buzzy chord. OSC 2 stays off; there is no detune to blur the attack.',
      },
      {
        title: 'A filter that closes fast',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter, a low-pass) is closed low, and its envelope opens it and shuts it almost at once, so each chord starts bright and turns dull.',
        set: {
          'vcf.twoPole': true,
          'vcf.freq': 3.8,
          'vcf.res': 2,
          'vcf.kybd': 5,
          'vcf.env': 6,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.3,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3,
        },
        notes: {
          'vcf.twoPole':
            'switches from 4-pole (24 dB per octave, round) to 2-pole (12 dB, brighter), which keeps more buzz in. Off gives a rounder, darker pluck.',
          'vcf.res': 'dark between plucks, with a small edge.',
          'vcf.kybd': 'keyboard tracking, so high notes stay clear.',
          'vcf.env': 'how far the envelope opens the filter.',
          'vcfEnv.release':
            'with Envelope select on VCF, A, D, S and R (attack, decay, sustain, release) give an instant open that falls to nothing in about 96 ms. Longer turns the pluck into a “wow”.',
        },
        listen: 'a sharp, bright start to each chord that closes quickly.',
      },
      {
        title: 'A strike with no sustain',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope has no sustain, so each chord is a short strike that dies away whether the keys are held or not. Envelope select VCA, CURVES Off: the faders now move the loudness envelope.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 4,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 3.4,
          'vca.level': 3,
        },
        notes: {
          'vcaEnv.sustain': 'an instant start and nothing held.',
          'vcaEnv.decay': 'how long each chord rings.',
          'vcaEnv.release': 'a short tail if you let go early.',
          'vca.level': 'short notes sound quiet, so the voice level goes up.',
        },
        listen:
          'hold a chord and it still dies away in under a quarter of a second, the brightness going first.',
      },
      {
        title: 'A delay in time',
        module: 'fx',
        why: 'A delay set to the tempo fills the gaps between plucks. At 112 BPM an eighth note is about 268 ms, so the echoes land between the chords. Display page FX, SLOT 1, page 1-7: opens the effects engine at slot 1. These change the view, not the sound.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'delay',
          'fx1.delay.tim': 268,
          'fx1.delay.mix': 28,
        },
        notes: {
          'fx1.type': 'loads the stereo delay.',
          'fx1.delay.tim': 'an eighth note at 112 BPM.',
          'fx1.delay.mix': 'the echoes sit under the dry chords.',
        },
        listen:
          'play chords on the beat at 112 BPM and hear the echoes fill the off-beats. Set Mix to 0 and the gaps are empty.',
      },
    ],
    context: {
      'vcfEnv.decay':
        'In this sound: how long the brightness lasts. Longer turns the pluck into a "wow".',
      'vcaEnv.decay': 'In this sound: how long each chord rings.',
      'vcf.twoPole':
        'In this sound: keeps more buzz in. Switch it off for a rounder, darker pluck.',
      'fx1.delay.mix': 'In this sound: the echoes between the chords.',
    },
    tweaks: [
      {
        id: 'vcfEnv.decay',
        try: 'Move between 2.5 and 5',
        hear: 'A dry click, then a rounder pluck, then a wah on every chord.',
      },
      {
        id: 'vcaEnv.decay',
        try: 'Move between 3 and 6',
        hear: 'From a short tap to a ringing, harp-like chord.',
      },
    ],
  },
  {
    id: 'ocean-wind',
    name: 'Wind and Surf',
    ref: 'Pitchless noise shaped into gusts of wind and breaking waves, as Jarre did on "Oxygène"',
    artist: 'Jean-Michel Jarre',
    tags: ['fx', 'electronic', '70s'],
    level: 2,
    blurb: 'Noise shaped into gusts of wind and waves breaking, with no note in it at all.',
    how: 'Both of OSC 1’s waves are off and OSC 2 is down, so the only sound is white noise. A resonant filter gives the noise a pitch, like wind across an opening, and LFO 2 on S&GLIDE moves the cutoff slowly and at random, which sounds like gusts. Long attack and release times make it swell and fall away, and a hall reverb gives it distance.',
    bpm: 60,
    riff: [[0, 60, 5.5]],
    steps: [
      {
        title: 'Only noise',
        module: 'mixer',
        why: 'There is no note in this sound at all: the only source is white noise, a hiss of every frequency at once.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': false,
          'osc2.level': 0,
          'noise.level': 10,
        },
        notes: {
          'osc1.pulse':
            'OSC 1 (oscillator 1) has no level fader, so switching off both its waves is how you silence it.',
          'osc2.level': 'OSC 2 stays silent.',
          'noise.level': 'white noise at full level. Everything after this shapes it.',
        },
        listen: 'a flat, bright hiss on any key, the same whichever note you play.',
      },
      {
        title: 'A resonant filter',
        module: 'filter',
        why: 'A resonant VCF (voltage-controlled filter, a low-pass) gives the noise a pitch, like wind across an opening.',
        set: {
          'vcf.freq': 5.6,
          'vcf.res': 5,
          'vca.level': 5,
        },
        notes: {
          'vcf.freq': 'where the whistle sits.',
          'vcf.res':
            'resonance, a boost at the cutoff. This is the whistle; lower it and the wind becomes a plain hiss, more like surf.',
          'vca.level':
            'the filter throws a lot of the noise away, so the voice level after it goes to the top. VCA stands for voltage-controlled amplifier.',
        },
        listen: 'the hiss now has a hollow, whistling tone. Sweep FREQ to hear it move.',
      },
      {
        title: 'Random gusts',
        module: 'lfo',
        why: 'An LFO (low-frequency oscillator) is a slow wave that moves another control. S&GLIDE drifts from one random value to the next, so the whistle rises and falls unpredictably, like gusts. Display page LFO 2 EDIT, SHAPE S&GLIDE.',
        set: {
          'ui.page': 'lfo2',
          'lfo2.shape': 'sg',
          'lfo2.rate': 2.4,
          'vcf.lfo': 6.5,
        },
        notes: {
          'lfo2.shape': 'LFO 2 now slides between random values instead of repeating a shape.',
          'lfo2.rate': 'a new target about every four seconds. Slower sounds calmer.',
          'vcf.lfo':
            'the VCF’s LFO fader, which uses LFO 2 unless the VCF EDIT menu says otherwise. It sets how far the gusts move the whistle.',
        },
        listen:
          'hold a key and hear the wind rise, fall and change direction without a regular pattern.',
      },
      {
        title: 'Swell and fall',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope makes the wind swell up and fall away, like a wave coming in and going out. Envelope select VCA, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) set the loudness envelope’s times.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 5.5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 7,
        },
        notes: {
          'vcaEnv.attack': 'the sound takes over half a second to rise.',
          'vcaEnv.sustain': 'full level while held.',
          'vcaEnv.release': 'a long fade after you let go.',
        },
        listen: 'press and hold, and the wind swells in; let go and it dies away slowly.',
      },
      {
        title: 'Distance',
        module: 'fx',
        why: 'A hall reverb in slot 1 gives the wind distance, as if heard across open space. Display page FX, SLOT 1, page 1-7: opens the effects engine at slot 1. These change the view, not the sound.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'hallrev',
          'fx1.hallrev.dcy': 4,
          'fx1.hallrev.mix': 40,
        },
        notes: {
          'fx1.type': 'loads the hall reverb.',
          'fx1.hallrev.dcy': 'a long tail that blends the gusts together.',
          'fx1.hallrev.mix': 'a good share of reverb, so the wind sits further back.',
        },
        listen:
          'the wind now fills the space and trails off after you let go. Set Mix to 0 and it is close and dry.',
      },
    ],
    context: {
      'noise.level': 'In this sound: the only source. Everything else shapes it.',
      'vcf.res':
        'In this sound: the whistle. Lower it and the wind becomes a plain hiss, more like surf.',
      'lfo2.rate': 'In this sound: how often the gusts change. Slower sounds calmer.',
      'vcf.lfo': 'In this sound: how far the gusts move the whistle up and down.',
    },
    tweaks: [
      {
        id: 'vcf.res',
        try: 'Move between 2 and 8',
        hear: 'From surf to a howling wind.',
      },
      {
        id: 'lfo2.shape',
        try: 'Switch from S&GLIDE to S&H',
        hear: 'The whistle jumps instead of sliding: more like a machine than weather.',
      },
    ],
  },
  {
    id: 'acid-bass',
    name: 'Resonant Acid Bass',
    ref: 'A rubbery, sliding bass that squeals as the resonant filter moves: Chicago acid house, as Phuture made it',
    artist: 'Phuture',
    tags: ['bass', 'acid house', '80s'],
    level: 2,
    blurb:
      'A squelchy, rubbery bass line that slides between notes and whistles as the filter moves.',
    how: 'One sawtooth goes through the filter in 2 POLE mode with the resonance high, so the filter rings loudly at its cutoff. A fast VCF envelope gives each note a squelch. MONO with portamento makes overlapping notes slide into each other, which is half of the acid sound.',
    bpm: 126,
    riff: [
      [0, 36, 0.4],
      [0.5, 36, 0.2],
      [0.75, 48, 0.5],
      [1, 39, 0.4],
      [1.5, 36, 0.3],
      [2, 43, 0.6],
      [2.5, 41, 0.4],
      [3, 36, 0.2],
      [3.25, 48, 0.4],
      [3.5, 46, 0.4],
    ],
    steps: [
      {
        title: 'One note, sliding',
        module: 'mode',
        why: 'Half of the acid sound is notes sliding into each other. MONO plus portamento gives that slide wherever notes overlap. Display page POLY EDIT: opens the POLY menu on the screen. It changes the view, not the sound.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono',
          'glide.time': 1.4,
        },
        notes: {
          'voice.mode': 'one note at a time.',
          'glide.time': 'the glide time. Longer makes overlapping notes slide more slowly.',
        },
        listen:
          'hold one key and press another before letting go. The pitch slides to the new note.',
      },
      {
        title: 'A sawtooth, low',
        module: 'osc',
        why: 'One sawtooth, dropped an octave, is the whole source. Acid basses are simple at the oscillator; the filter does the talking. Display page OSC EDIT, OSC1 RANGE 16’',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'ui.page': 'osc',
          'osc1.range': '16',
        },
        notes: {
          'osc1.pulse':
            'OSC 1’s (oscillator 1’s) saw alone, full of harmonics for the filter to work on.',
          'osc1.range':
            'in the oscillator menu, OSC 1 drops an octave from 8’. Ranges are in organ-pipe feet; bigger is lower.',
        },
        listen: 'the line drops into bass range and sounds bright and buzzy.',
      },
      {
        title: 'A ringing 2-pole filter',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter, a low-pass) is switched to 2-pole with high resonance, so it rings loudly at its cutoff and lets more of the saw’s buzz through.',
        set: {
          'vcf.twoPole': true,
          'vcf.freq': 3.2,
          'vcf.res': 8,
          'vcf.kybd': 3,
        },
        notes: {
          'vcf.twoPole':
            '12 dB per octave instead of 24, brighter and thinner than the default 4-pole.',
          'vcf.freq':
            'low, so the ring sits just above the note. This is the fader to ride while it plays.',
          'vcf.res':
            'resonance, the whistle. Below 6 the bass loses its acid edge; near 10 it rings on its own.',
          'vcf.kybd': 'a little keyboard tracking, so higher notes open slightly.',
        },
        listen:
          'a whistling, rubbery tone. Sweep FREQ while you play to hear the acid sound appear.',
      },
      {
        title: 'The squelch',
        module: 'env',
        why: 'The VCF envelope gives each note a squelch: a quick jump up in cutoff that drops back with a wet “yow”. Envelope select VCF, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) set the filter envelope’s times.',
        set: {
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.6,
          'vcfEnv.sustain': 1,
          'vcfEnv.release': 3,
          'vcf.env': 5.5,
        },
        notes: {
          'vcfEnv.decay': 'opens at once and falls back in about an eighth of a second.',
          'vcfEnv.release': 'the filter settles almost back to its base cutoff.',
          'vcf.env': 'how far the envelope opens the filter, and so how hard each note squelches.',
        },
        listen:
          'each note starts bright and drops back with a wet “yow”. Sweep ENV while the line plays.',
      },
      {
        title: 'Loudness',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) envelope just holds each note and stops it cleanly, so the gaps in the line stay tight. Envelope select VCA, CURVES Off: the faders now move the loudness envelope.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 2.4,
        },
        notes: {
          'vcaEnv.sustain': 'full level at once and held.',
          'vcaEnv.release': 'a short release, so notes end cleanly.',
        },
        listen: 'a tight, bouncy line with clean gaps. Raise R and the notes run into each other.',
      },
    ],
    context: {
      'vcf.res':
        'In this sound: the whistle. Below 6 the bass loses its acid edge; near 10 it rings on its own.',
      'vcf.freq':
        'In this sound: the main thing to move while it plays. Acid lines are made by riding this fader.',
      'glide.time': 'In this sound: how slowly overlapping notes slide.',
      'vcf.env': 'In this sound: how hard each note squelches.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Sweep between 2 and 6 while the line plays',
        hear: 'From a dark, muffled bass to a screaming, bright one.',
      },
      {
        id: 'vcfEnv.decay',
        try: 'Move between 3 and 5',
        hear: 'A short blip at 3, a long "wow" on each note at 5.',
      },
    ],
  },
  {
    id: 'reese-bass',
    name: 'Detuned Reese Bass',
    ref: 'Detuned saws churning in and out of step, the dark, wide Reese bass that drum and bass borrowed',
    artist: 'Kevin Saunderson (Reese)',
    tags: ['bass', 'drum and bass', '90s'],
    level: 2,
    blurb: 'A dark, wide bass that slowly churns as its detuned voices drift in and out of step.',
    how: 'Four voices play every note, each a sawtooth with OSC 2 slightly detuned against it, and UNISON DETUNE spreads them further. The waves keep moving in and out of phase, which is the slow, churning beat of a Reese bass. The filter is kept low so the churn is felt in the low mids rather than heard as buzz.',
    bpm: 172,
    riff: [
      [0, 38, 1.9],
      [2, 38, 0.9],
      [3, 41, 0.9],
      [4, 36, 1.9],
      [6, 43, 1.4],
      [7.5, 41, 0.4],
    ],
    steps: [
      {
        title: 'Four voices on one note',
        module: 'mode',
        why: 'A Reese bass is several detuned saws drifting in and out of phase. It starts with four voices stacked on one note. Display page POLY EDIT: opens the POLY menu on the screen. It changes the view, not the sound.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono4',
          'voice.detune': 2.5,
        },
        notes: {
          'voice.mode': 'one note at a time, with four voices on it.',
          'voice.detune':
            'spreads the four voices about an eighth of a semitone either side. More is wider and less steady.',
        },
        listen: 'a held note now has a slow, uneven beating that a single voice does not.',
      },
      {
        title: 'A saw and a square, slightly apart',
        module: 'osc',
        why: 'Inside each voice, OSC 2 (the second oscillator) sits just off OSC 1. The two keep sliding in and out of phase, which is the churn. Display page OSC EDIT, both RANGE 16’',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'osc2.level': 9,
          'osc2.pitch': 0.15,
          'osc2.toneMod': 3,
          'ui.page': 'osc',
          'osc1.range': '16',
          'osc2.range': '16',
        },
        notes: {
          'osc1.pulse': 'OSC 1’s saw alone.',
          'osc2.level': 'OSC 2 nearly as loud as OSC 1, so the beating is strong.',
          'osc2.pitch': 'the speed of the churn. The further from 0, the faster the beating.',
          'osc2.toneMod':
            'cuts a gap into OSC 2’s square, making it buzzier and closer to the saw.',
          'osc2.range': 'both oscillators drop an octave into bass range.',
        },
        listen:
          'a slow, churning beat on a held low note. Move PITCH between 0.1 and 0.4 to hear it slow and speed up.',
      },
      {
        title: 'Keep it dark',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter, a low-pass) is kept low, so the churn is felt in the low mids rather than heard as a harsh buzz.',
        set: {
          'vcf.freq': 3.6,
          'vcf.res': 2,
        },
        notes: {
          'vcf.freq': 'dark. Raise it and the bass becomes a growl.',
          'vcf.res': 'resonance, a small boost at the cutoff, for a little focus.',
        },
        listen:
          'the buzz goes and a dark, moving low end is left. Sweep FREQ up to hear more of the churn come through.',
      },
      {
        title: 'Held notes',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope holds each note at full level so long notes have time to churn. Envelope select VCA, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) set the loudness envelope’s times.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0.5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 3.2,
        },
        notes: {
          'vcaEnv.sustain': 'full level almost at once, held while the key is down.',
          'vcaEnv.release':
            'a medium release, so notes end cleanly without smearing into the next.',
        },
        listen: 'hold a note for a bar or two and hear the phase drift build and fall.',
      },
    ],
    context: {
      'osc2.pitch':
        'In this sound: the speed of the churn. The further from 0, the faster the beating.',
      'voice.detune': 'In this sound: how wide and unsteady the bass is.',
      'vcf.freq':
        'In this sound: how much of the churn you hear. Raise it and the bass becomes a growl.',
    },
    tweaks: [
      {
        id: 'osc2.pitch',
        try: 'Move between 0.05 and 0.4',
        hear: 'A slow, lazy phasing at 0.05, a fast, sour wobble at 0.4.',
      },
      {
        id: 'vcf.freq',
        try: 'Sweep from 3 to 6 while a note holds',
        hear: 'The dark rumble opens into a snarling growl.',
      },
    ],
  },
  {
    id: 'funk-bow-bass',
    name: 'Funk Bow Bass',
    ref: 'A round, bouncing bass with a quick "bow" on each note, out of early-1980s synth funk like Zapp’s',
    artist: 'Zapp',
    tags: ['bass', 'funk', '80s'],
    level: 1,
    blurb: 'A bouncy, rubbery bass with a quick "bow" on the front of every note.',
    how: 'A square and a sawtooth together give a round bass with some bite. The VCF envelope opens the filter and closes it again within a tenth of a second, so each note starts with a short "bow" and settles to a dark, round tone. Short, separated notes let the groove breathe.',
    bpm: 104,
    riff: [
      [0, 40, 0.3],
      [0.5, 40, 0.2],
      [0.75, 52, 0.2],
      [1, 43, 0.3],
      [1.5, 45, 0.3],
      [2, 40, 0.3],
      [2.75, 47, 0.2],
      [3, 45, 0.3],
      [3.5, 43, 0.3],
    ],
    steps: [
      {
        title: 'Saw and square, one note at a time',
        module: 'osc',
        why: 'A square and a sawtooth together give a round bass with some bite. MONO makes each note cut off the last, as a bass player’s would. Display page POLY EDIT, POLYPHONY MONO.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': true,
          'osc1.pwm': 1.5,
          'ui.page': 'poly',
          'voice.mode': 'mono',
        },
        notes: {
          'osc1.pulse': 'both of OSC 1’s (oscillator 1’s) waves together.',
          'osc1.pwm': 'PWM (pulse-width modulation), set by hand, puts the square just off 50 %.',
          'voice.mode': 'one note at a time.',
        },
        listen: 'a bright, full tone; play two keys and only one sounds.',
      },
      {
        title: 'A low filter',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter, a low-pass) sits low with some resonance. Between the “bows” the bass is dark and round.',
        set: {
          'vcf.freq': 2.8,
          'vcf.res': 4,
        },
        notes: {
          'vcf.freq': 'very dark, so the body is mostly the fundamental.',
          'vcf.res': 'resonance, a boost at the cutoff. How rubbery the bow will sound.',
        },
        listen: 'a muffled, round bass. The front edge comes in the next step.',
      },
      {
        title: 'The bow',
        module: 'env',
        why: 'The VCF envelope opens the filter and closes it again within a tenth of a second, so each note starts with a short “bow”. Envelope select VCF, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) set the filter envelope’s times.',
        set: {
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.1,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 2.5,
          'vcf.env': 6,
        },
        notes: {
          'vcfEnv.sustain':
            'jumps open and snaps shut. Keep it short for funk; longer turns it into a slow “wow”.',
          'vcfEnv.release': 'a quick close after the key comes up.',
          'vcf.env': 'how bright the bow gets.',
        },
        listen: 'a quick “bow” on the front of every note. Sweep D while playing a groove.',
      },
      {
        title: 'Short notes',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) envelope keeps notes short and separate, which leaves space in the groove. Envelope select VCA, CURVES Off: the faders now move the loudness envelope.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 9,
          'vcaEnv.release': 2,
          'vca.level': 3,
        },
        notes: {
          'vcaEnv.sustain': 'full level at once, with only a small dip.',
          'vcaEnv.release': 'notes stop as soon as you let go.',
          'vca.level': 'short notes sound quieter, so the voice level goes up.',
        },
        listen:
          'play a syncopated line with short notes. The gaps are clean and the groove stays tight.',
      },
    ],
    context: {
      'vcfEnv.decay':
        'In this sound: the length of the bow. Keep it short for funk; longer turns it into a slow "wow".',
      'vcf.env': 'In this sound: how bright the bow gets.',
      'vcf.res': 'In this sound: how rubbery the bow sounds.',
    },
    tweaks: [
      {
        id: 'vcfEnv.decay',
        try: 'Move between 2.5 and 4.5',
        hear: 'A tight click, a round bow, then a slow wah on every note.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 7',
        hear: 'The bow gets a vocal squelch.',
      },
    ],
  },
  {
    id: 'octave-arp-bass',
    name: 'Octave Arp Bass',
    ref: 'A one-finger bass pulsing between a note and its octave, the drive of Giorgio Moroder’s disco',
    artist: 'Giorgio Moroder',
    tags: ['bass', 'disco', '80s'],
    level: 1,
    blurb: 'A driving bass that bounces between a note and its octave in steady sixteenths.',
    how: 'Hold one low note and the arpeggiator plays it and the octave above in turn, over two octaves, in sixteenth notes. A short GATE TIME makes every note a separate pulse, and a quick VCF envelope gives each one a click. The result is the pulsing disco bass line, played with one finger.',
    bpm: 120,
    riff: [
      [0, 36, 3.9],
      [4, 41, 1.9],
      [6, 43, 1.9],
    ],
    steps: [
      {
        title: 'Arpeggiate one key',
        module: 'mode',
        why: 'Hold one low note and the arpeggiator plays it and the octave above in turn, in steady sixteenths. It is the pulsing disco bass, played with one finger. Display page ARP EDIT, MODE UP.',
        set: {
          'arp.on': true,
          'arp.rate': 3.92,
          'arp.gate': 4,
          'ui.page': 'arp',
          'arp.mode': 'up',
          'arp.octaves': 2,
        },
        notes: {
          'arp.on': 'starts the arpeggiator.',
          'arp.rate': 'four notes to the beat, so sixteenth notes at 120.',
          'arp.gate': 'each note lasts under half its step, so each is a separate pulse.',
          'arp.mode': 'climbs through the held notes in order.',
          'arp.octaves':
            'gives the note and its octave. Set 1 and it repeats one note; 3 adds a higher jump.',
        },
        listen: 'hold one key and hear it bounce between two octaves.',
      },
      {
        title: 'Saw with an octave under it',
        module: 'osc',
        why: 'OSC 1’s (oscillator 1’s) saw with OSC 2 an octave below adds weight under the pulse.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'osc2.level': 7,
          'osc2.pitch': -12,
        },
        notes: {
          'osc1.pulse': 'the bright saw alone on OSC 1.',
          'osc2.level': 'the weight under the pulse.',
          'osc2.pitch': 'OSC 2 an octave below OSC 1.',
        },
        listen: 'bring LEVEL up from 0 to 7. The bouncing line gets heavier at the bottom.',
      },
      {
        title: 'A click on each pulse',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter, a low-pass) sits low, and a quick envelope gives each pulse a click of brightness. Envelope select VCF, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) set the filter envelope’s times.',
        set: {
          'vcf.freq': 3.4,
          'vcf.res': 3,
          'vcf.env': 5,
          'vcf.kybd': 4,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.3,
          'vcfEnv.sustain': 1.5,
          'vcfEnv.release': 2.5,
        },
        notes: {
          'vcf.res': 'dark, with a small resonant edge.',
          'vcf.env': 'how far the filter envelope opens the cutoff on each note.',
          'vcf.kybd': 'keyboard tracking, so the upper octave opens a little further.',
          'vcfEnv.release': 'opens instantly and drops to a low hold in under a tenth of a second.',
        },
        listen: 'a click on every pulse, then a dark body.',
      },
      {
        title: 'Loudness',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) envelope just holds and releases cleanly. GATE TIME already makes the notes short. Envelope select VCA, CURVES Off: the faders now move the loudness envelope.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 2,
        },
        notes: {
          'vcaEnv.sustain': 'full level at once for the length of the gate.',
          'vcaEnv.release': 'short, so each pulse stops cleanly.',
        },
        listen: 'tight, even pulses. Raise GATE TIME to hear the line turn more legato.',
      },
    ],
    context: {
      'arp.octaves':
        'In this sound: 2 gives the note and its octave. Set 1 and it repeats one note; 3 adds a higher jump.',
      'arp.gate': 'In this sound: how short each pulse is.',
      'osc2.level': 'In this sound: the weight under the pulse.',
    },
    tweaks: [
      {
        id: 'arp.gate',
        try: 'Move between 2 and 8',
        hear: 'Tight ticks at 2, a smooth, joined-up line at 8.',
      },
      {
        id: 'vcf.freq',
        try: 'Sweep between 2.5 and 5',
        hear: 'From a thumping pulse to a bright, buzzy one.',
      },
    ],
  },
  {
    id: 'prog-glide-lead',
    name: 'Fat Portamento Lead',
    ref: 'A fat, gliding solo voice that brightens as it holds, the kind Rick Wakeman played on 1970s prog records',
    artist: 'Rick Wakeman',
    tags: ['lead', 'prog', '70s'],
    level: 2,
    blurb: 'A thick, singing solo lead that slides from note to note.',
    how: 'Two voices stacked on one note, each a sawtooth with OSC 2 a fraction sharp, give a fat tone. The 4-pole filter is part-closed with a little resonance, and a slow VCF envelope lets each note grow brighter. Portamento slides between notes, and a delayed LFO 1 adds vibrato on long notes.',
    bpm: 100,
    riff: [
      [0, 64, 0.9],
      [1, 67, 0.4],
      [1.5, 69, 0.4],
      [2, 72, 1.4],
      [3.5, 71, 0.4],
      [4, 69, 0.9],
      [5, 67, 0.4],
      [5.5, 64, 2.2],
    ],
    steps: [
      {
        title: 'Two voices, one note',
        module: 'mode',
        why: 'Two voices on one note give a fat solo tone, and a long portamento slides it between notes. Display page POLY EDIT: opens the POLY menu on the screen. It changes the view, not the sound.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono2',
          'voice.detune': 1.5,
          'glide.time': 2.4,
        },
        notes: {
          'voice.mode': 'one note at a time, two voices stacked on it.',
          'voice.detune': 'tunes the two voices a few cents apart for a slow beat.',
          'glide.time': 'over half a second of glide between notes. Too long and fast runs smear.',
        },
        listen: 'play from a low note to a high one. The pitch sweeps up between them.',
      },
      {
        title: 'A saw and a square',
        module: 'osc',
        why: 'Inside each voice, OSC 1’s (oscillator 1’s) saw with OSC 2 a fraction sharp fattens the tone further.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'osc2.level': 8,
          'osc2.pitch': 0.1,
          'osc2.toneMod': 2,
        },
        notes: {
          'osc1.pulse': 'the bright saw alone on OSC 1.',
          'osc2.level': 'OSC 2 a little under OSC 1.',
          'osc2.pitch': 'the slight detune that fattens the tone.',
          'osc2.toneMod':
            'cuts a small gap into OSC 2’s square, making it buzzier so it blends with the saw.',
        },
        listen: 'a thicker, moving tone. Set OSC 2’s LEVEL to 0 to hear it thin out.',
      },
      {
        title: 'A filter that opens as you hold',
        module: 'filter',
        why: 'The 4-pole VCF (voltage-controlled filter, a low-pass) is part-closed, and a slow-rising filter envelope lets each note grow brighter as you hold it. Envelope select VCF, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) set the filter envelope’s times.',
        set: {
          'vcf.freq': 4.6,
          'vcf.res': 3,
          'vcf.kybd': 5,
          'vcf.env': 4,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 3.6,
          'vcfEnv.decay': 5,
          'vcfEnv.sustain': 6,
          'vcfEnv.release': 3.5,
        },
        notes: {
          'vcf.res': 'dark to begin with, with a vocal edge.',
          'vcf.kybd': 'keyboard tracking, so high notes stay clear.',
          'vcf.env': 'how far the envelope opens the filter.',
          'vcfEnv.attack': 'how slowly each note grows brighter.',
          'vcfEnv.release': 'it eases back a little and holds fairly bright.',
        },
        listen:
          'each note swells brighter just after it starts. Sweep A to hear the swell slow down.',
      },
      {
        title: 'Vibrato on long notes',
        module: 'lfo',
        why: 'Vibrato is a small, regular wobble in pitch. LFO 1 (low-frequency oscillator 1) supplies it, held back so it only comes in on long notes.',
        set: {
          'osc1.pitchMod': 1,
          'lfo1.rate': 5.4,
          'lfo1.delay': 4.5,
        },
        notes: {
          'osc1.pitchMod': 'how far LFO 1 bends the pitch. Small, so it sings rather than wobbles.',
          'lfo1.rate': 'a slow, gentle speed, on the starting triangle shape.',
          'lfo1.delay': 'how long a note must be held before the vibrato comes in.',
        },
        listen: 'short notes stay steady; hold one for two seconds and the vibrato grows in.',
      },
      {
        title: 'Loudness',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) envelope holds each note at full level and lets it ring on a little after you let go. Envelope select VCA, CURVES Off: the A, D, S and R faders now move the loudness envelope.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0.5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 3.6,
        },
        notes: {
          'vcaEnv.sustain': 'full level almost at once, held while the key is down.',
          'vcaEnv.release': 'a medium release, so notes ring on a little.',
        },
        listen: 'phrase endings trail off slightly instead of stopping dead.',
      },
    ],
    context: {
      'glide.time': 'In this sound: how slowly the lead slides. Too long and fast runs smear.',
      'vcfEnv.attack': 'In this sound: how slowly each note grows brighter.',
      'lfo1.delay': 'In this sound: how long a note must be held before the vibrato comes in.',
      'osc2.pitch': 'In this sound: the slight detune that fattens the tone.',
    },
    tweaks: [
      {
        id: 'glide.time',
        try: 'Move between 0 and 4',
        hear: 'Clean steps at 0, long swoops at 4.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 6',
        hear: 'A more nasal, singing lead.',
      },
    ],
  },
  {
    id: 'hollow-vibrato-lead',
    name: 'Hollow Square Lead',
    ref: 'A hollow, flute-like square lead whose vibrato waits for the long notes: early OMD synth-pop',
    artist: 'Orchestral Manoeuvres in the Dark',
    tags: ['lead', 'synth-pop', '80s'],
    level: 1,
    blurb: 'A soft, hollow, flute-like lead with vibrato that fades in on held notes.',
    how: 'A square wave at 50% width has only odd harmonics, which sounds hollow, like a clarinet or a simple flute. The filter takes the top off. LFO 1 bends the pitch a little, and its DELAY TIME holds it back so short notes are steady and long ones start to sing.',
    bpm: 96,
    riff: [
      [0, 67, 0.9],
      [1, 69, 0.4],
      [1.5, 71, 0.4],
      [2, 72, 1.9],
      [4, 71, 0.9],
      [5, 67, 0.9],
      [6, 69, 1.9],
    ],
    steps: [
      {
        title: 'A plain square',
        module: 'osc',
        why: 'A square wave at 50 % width has only odd harmonics, which sounds hollow, like a clarinet or a simple flute. MONO plays the melody one note at a time. Display page POLY EDIT, POLYPHONY MONO.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc1.pwm': 0,
          'ui.page': 'poly',
          'voice.mode': 'mono',
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays only its square.',
          'osc1.pwm':
            'PWM (pulse-width modulation), set by hand, at 0 for a true square, fully hollow. Raise it and the tone gets nasal, like an oboe.',
          'voice.mode': 'one note at a time.',
        },
        listen: 'a hollow, woody tone. Sweep PWM up and back to hear it go reedy.',
      },
      {
        title: 'Soften it',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter, a low-pass) takes the top off so the square sounds soft and flute-like.',
        set: {
          'vcf.freq': 5.2,
          'vcf.kybd': 7,
        },
        notes: {
          'vcf.freq': 'just under the middle, removing the harder upper harmonics.',
          'vcf.kybd': 'strong keyboard tracking, so high notes stay clear.',
        },
        listen: 'a softer, rounder lead. Raise FREQ and it gets brighter and more synthetic.',
      },
      {
        title: 'Delayed vibrato',
        module: 'lfo',
        why: 'Vibrato is a small wobble in pitch. LFO 1 (low-frequency oscillator 1) supplies it, held back so short notes are steady and long ones start to sing. Display page LFO 1 EDIT, SHAPE SINE.',
        set: {
          'osc1.pitchMod': 1.1,
          'ui.page': 'lfo1',
          'lfo1.shape': 'sine',
          'lfo1.rate': 5.5,
          'lfo1.delay': 5,
        },
        notes: {
          'osc1.pitchMod': 'the depth of the vibrato. Keep it small or it sounds seasick.',
          'lfo1.shape': 'a smooth wave, closest to a singer’s vibrato.',
          'lfo1.rate': 'a slow, gentle speed.',
          'lfo1.delay': 'LFO 1 stays silent for a while, then fades in.',
        },
        listen: 'hold a note. It starts steady, and after a second or so the vibrato grows in.',
      },
      {
        title: 'A gentle start',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) envelope gives a gentle start and end, like breath starting and stopping. Envelope select VCA, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) set the loudness envelope’s times.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 1.8,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 3.4,
        },
        notes: {
          'vcaEnv.attack': 'a short fade-in that softens the front of each note.',
          'vcaEnv.sustain': 'full level while held.',
          'vcaEnv.release': 'a medium release, so notes do not stop abruptly.',
        },
        listen: 'the notes start slightly soft. Set A to 0 and they begin with a harder click.',
      },
    ],
    context: {
      'osc1.pwm':
        'In this sound: at 0 the square is fully hollow. Raise it and the tone gets nasal, like an oboe.',
      'lfo1.delay': 'In this sound: how long before the vibrato comes in.',
      'osc1.pitchMod':
        'In this sound: the depth of the vibrato. Keep it small or it sounds seasick.',
    },
    tweaks: [
      {
        id: 'osc1.pwm',
        try: 'Move between 0 and 7',
        hear: 'From a hollow flute to a thin, reedy oboe.',
      },
      {
        id: 'lfo1.delay',
        try: 'Set to 0, then 6',
        hear: 'Vibrato on every note, then only on the long ones.',
      },
    ],
  },
  {
    id: 'talking-lead',
    name: 'Talking Resonant Lead',
    ref: 'A resonant lead that says "wah-ow" on each note, close to Roger Troutman’s talk box in 1980s electro-funk',
    artist: 'Roger Troutman',
    tags: ['lead', 'funk', '80s'],
    level: 2,
    blurb: 'A vowel-like lead that says "wah-ow" as each note opens and closes.',
    how: 'High resonance makes the filter behave like the mouth shaping a vowel. The VCF envelope has a slow attack, so each note starts closed ("oo") and opens to "ah", then falls back as it decays. The 4-pole filter keeps it round. Played in MONO with a little glide, it sounds like a voice.',
    bpm: 98,
    riff: [
      [0, 60, 0.9],
      [1, 63, 0.4],
      [1.5, 65, 1.4],
      [3, 67, 0.4],
      [3.5, 65, 0.4],
      [4, 63, 1.4],
      [5.5, 60, 1.9],
    ],
    steps: [
      {
        title: 'One voice, sliding',
        module: 'mode',
        why: 'The talking lead is played one note at a time with a little glide, which helps it sound like a voice. Display page POLY EDIT: opens the POLY menu on the screen. It changes the view, not the sound.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono',
          'glide.time': 1.2,
        },
        notes: {
          'voice.mode': 'one note at a time.',
          'glide.time': 'a short glide between notes.',
        },
        listen: 'runs of notes slide slightly into each other.',
      },
      {
        title: 'A buzzy source',
        module: 'osc',
        why: 'A vowel is made by shaping harmonics, so the source needs plenty of them.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': true,
          'osc1.pwm': 2,
        },
        notes: {
          'osc1.pulse': 'OSC 1’s (oscillator 1’s) saw and square together, a bright, buzzy mix.',
          'osc1.pwm':
            'PWM (pulse-width modulation), set by hand, puts the square slightly off 50 %.',
        },
        listen: 'a full, buzzy tone with a hollow middle.',
      },
      {
        title: 'A vocal filter',
        module: 'filter',
        why: 'High resonance makes the VCF (voltage-controlled filter, a low-pass) behave like a mouth shaping a vowel. The 4-pole filter keeps it round.',
        set: {
          'vcf.freq': 3,
          'vcf.res': 7.5,
          'vcf.kybd': 4,
        },
        notes: {
          'vcf.freq': 'low, so it starts as a closed “oo”.',
          'vcf.res':
            'resonance, a strong peak at the cutoff. This is how vowel-like it is; lower it and it becomes an ordinary filter sweep.',
          'vcf.kybd': 'keyboard tracking, so higher notes open a little.',
        },
        listen: 'a dark, nasal tone. Sweep FREQ slowly and hear it say “oo-ah”.',
      },
      {
        title: 'The "wah"',
        module: 'env',
        why: 'The VCF envelope has a slow attack, so each note starts closed (“oo”), opens to “ah”, then falls back as it decays. Envelope select VCF, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) set the filter envelope’s times.',
        set: {
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 4.6,
          'vcfEnv.decay': 5.2,
          'vcfEnv.sustain': 4,
          'vcfEnv.release': 3.6,
          'vcf.env': 5.5,
        },
        notes: {
          'vcfEnv.attack': 'how slowly each note “opens its mouth”.',
          'vcfEnv.sustain': 'it sinks back to a middle vowel while held.',
          'vcfEnv.release': 'closes again after you let go.',
          'vcf.env': 'how wide the mouth opens.',
        },
        listen: 'each note says “wah-ow”. Sweep A to hear the vowel speed up or drawl.',
      },
      {
        title: 'Loudness',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) envelope holds each note, and a level boost makes up for the narrow resonant filter. Envelope select VCA, CURVES Off: the faders now move the loudness envelope.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0.5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 3.2,
          'vca.level': 3,
        },
        notes: {
          'vcaEnv.sustain': 'full level almost at once, held.',
          'vcaEnv.release': 'a medium release.',
          'vca.level': 'a narrow resonant filter lets little through, so the voice level goes up.',
        },
        listen: 'the lead sits at a steady level while the filter does the talking.',
      },
    ],
    context: {
      'vcfEnv.attack': 'In this sound: how slowly each note "opens its mouth".',
      'vcf.res':
        'In this sound: how vowel-like it is. Lower it and it becomes an ordinary filter sweep.',
      'vcf.env': 'In this sound: how wide the mouth opens.',
    },
    tweaks: [
      {
        id: 'vcfEnv.attack',
        try: 'Move between 3 and 6',
        hear: 'A quick "wow" at 3, a slow "oo-ah" at 6.',
      },
      {
        id: 'vcf.res',
        try: 'Move between 5 and 9',
        hear: 'From a soft wah to a piercing, whistling vowel.',
      },
    ],
  },
  {
    id: 'sim-tom',
    name: 'Electronic Tom',
    ref: 'A punchy hit that falls in pitch as it dies, the Simmons electronic tom of 1980s pop',
    artist: 'Simmons electronic drums',
    tags: ['perc', 'synth-pop', '80s'],
    level: 2,
    blurb: 'A punchy electronic drum that drops in pitch as it dies away.',
    how: 'The MOD envelope bends both oscillators down at the start of each hit, so every note starts high and falls, which is what made 80s electronic toms sound so distinct. The VCA envelope has no sustain, so the hit dies away however long the key is held. A little noise adds the stick.',
    bpm: 110,
    riff: [
      [0, 50, 0.3],
      [0.5, 50, 0.3],
      [1, 47, 0.3],
      [1.5, 47, 0.3],
      [2, 43, 0.3],
      [2.75, 43, 0.3],
      [3, 40, 0.8],
    ],
    steps: [
      {
        title: 'A square and a touch of noise',
        module: 'osc',
        why: 'An electronic tom starts from a plain square with a little noise for the stick hitting the head.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'noise.level': 6,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays only its hollow square, the body of the drum.',
          'noise.level': 'white noise under the square. It adds the stick on the drum head.',
        },
        listen:
          'a steady tone with a faint hiss on it. The drop and the decay come in the next steps.',
      },
      {
        title: 'Drop the pitch',
        module: 'mod',
        why: 'The MOD envelope bends the pitch down at the start of each hit, so every note starts high and falls. That is the “pew” of 80s electronic toms. Envelope select MOD, CURVES Off: the A, D, S and R faders (attack, decay, sustain, release) move the MOD envelope.',
        set: {
          'ui.page': 'osc',
          'osc1.pmSrc': 'modEnv',
          'osc1.pitchMod': 4.5,
          'env.select': 'mod',
          'env.curves': false,
          'modEnv.attack': 0,
          'modEnv.decay': 3.8,
          'modEnv.sustain': 0,
          'modEnv.release': 3,
        },
        notes: {
          'osc1.pmSrc':
            'in the OSC EDIT menu, OSC 1’s pitch modulation (PMOD) now comes from the MOD envelope, the third envelope, instead of LFO 1.',
          'osc1.pitchMod': 'how far each hit drops. More gives a bigger “pew”.',
          'modEnv.release':
            'jumps up at once and falls to zero in about a sixth of a second: how quickly the pitch falls.',
        },
        listen: 'each key press starts high and swoops down into the note.',
      },
      {
        title: 'Round it off',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter, a low-pass) rounds off the tone, and a quick filter envelope adds the crack of the hit. Envelope select VCF, CURVES Off: the A, D, S and R faders now set the filter envelope’s times.',
        set: {
          'vcf.freq': 4.5,
          'vcf.res': 2,
          'vcf.env': 4,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.2,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3,
        },
        notes: {
          'vcf.res': 'takes most of the top off the square.',
          'vcf.env': 'how far the filter envelope opens the cutoff on each hit.',
          'vcfEnv.release': 'opens instantly and closes in under a tenth of a second.',
        },
        listen: 'a brighter crack at the start of each hit, then a rounder body.',
      },
      {
        title: 'A hit that dies away',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) envelope has no sustain, so the hit dies away however long the key is held. Envelope select VCA, CURVES Off: the faders now move the loudness envelope.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 4.4,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 4,
          'vca.level': 5,
        },
        notes: {
          'vcaEnv.sustain': 'an instant start and nothing held.',
          'vcaEnv.decay': 'how long the drum rings.',
          'vcaEnv.release': 'a short tail if you let go early.',
          'vca.level': 'short hits sound quiet, so the voice level goes to the top.',
        },
        listen: 'play a fill across a few keys. Each hit drops in pitch and dies away by itself.',
      },
    ],
    context: {
      'osc1.pitchMod':
        'In this sound: how far each hit drops. More gives the classic "pew" of 80s toms.',
      'modEnv.decay': 'In this sound: how quickly the pitch falls.',
      'vcaEnv.decay': 'In this sound: how long the drum rings.',
      'noise.level': 'In this sound: the stick on the drum head.',
    },
    tweaks: [
      {
        id: 'osc1.pitchMod',
        try: 'Move between 2 and 6',
        hear: 'A plain tom, then a big falling "pew".',
      },
      {
        id: 'modEnv.decay',
        try: 'Move between 3 and 5',
        hear: 'A tight thud, then a long falling note.',
      },
    ],
  },
  {
    id: 'noise-snare',
    name: 'Noise Snare',
    ref: 'Noise for the wires, a short tone for the body: the analogue snare of Kraftwerk’s electronic percussion',
    artist: 'Kraftwerk',
    tags: ['perc', 'electronic', '80s'],
    level: 2,
    blurb: 'A snappy snare made of white noise and a short tone.',
    how: 'An analogue snare is two things at once: a short tone for the drum body and a burst of noise for the wires. Here OSC 2 gives the tone and NOISE LEVEL the wires, with OSC 1 switched off. No sustain on the VCA makes it a hit, and the HPF takes out the low end so it cracks instead of thumping.',
    bpm: 100,
    riff: [
      [0.5, 60, 0.2],
      [1, 60, 0.2],
      [1.75, 60, 0.2],
      [2.5, 60, 0.2],
      [3, 60, 0.2],
      [3.5, 60, 0.2],
    ],
    steps: [
      {
        title: 'Noise and a short tone',
        module: 'mixer',
        why: 'An analogue snare is two sounds played at once: a short tone for the drum shell and a burst of noise for the wires underneath. This step swaps the usual oscillator tone for those two ingredients.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': false,
          'noise.level': 10,
          'osc2.level': 7,
        },
        notes: {
          'osc1.pulse':
            'OSC 1 (oscillator 1) has no level fader on the DeepMind, so switching both its waves off is the only way to take it out of the sound.',
          'noise.level':
            'white noise at full level. It is the rattle of the snare wires; lower it and the hit gets less crisp.',
          'osc2.level':
            'OSC 2’s square sits under the noise as the drum body. Pull it down for a thinner, more hi-hat-like hit; push it up for more pitch.',
        },
        listen:
          'a steady hiss with a faint note inside it. It does not sound like a drum yet, because the notes still hold.',
      },
      {
        title: 'Open filter, no bass',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass filter in each voice that trims the highs. The HPF (high-pass filter) does the opposite, trimming the lows, and it works on the mix of all the voices at once.',
        set: {
          'vcf.freq': 8,
          'hpf.freq': 4,
        },
        notes: {
          'vcf.freq':
            'high enough that the noise keeps its fizz. Lower it and the snare turns dull and papery.',
          'hpf.freq':
            'takes the low thump out of the mix. Higher makes the snare thinner and cracking; at 0 it gets boomier and closer to a tom.',
        },
        listen:
          'sweep the HPF FREQ from 0 up to 4 while holding a note. The weight drains away and the hiss becomes a harder, brighter crack.',
      },
      {
        title: 'A short hit',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) sets the loudness of each voice, and the VCA envelope shapes that loudness over time. The DeepMind’s one set of A, D, S and R faders serves three envelopes, so press VCA first to choose this one, with CURVES off so the faders set times, not shapes.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 4.1,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 3.6,
          'vca.level': 5,
        },
        notes: {
          'vcaEnv.attack': 'the hit starts at full level straight away.',
          'vcaEnv.sustain':
            'the level falls to silence in about a fifth of a second even if you keep holding. That makes it a hit instead of a held note; longer D gives a looser, ringing snare.',
          'vcaEnv.release': 'if you let go early, the tail still fades rather than chopping off.',
          'vca.level': 'very short sounds seem quiet, so the level goes to the top.',
        },
        listen:
          'tap keys in a rhythm. Each one is now a snappy crack. Sweep D to hear it change from a tight click to a long, washy hit.',
      },
      {
        title: 'A small room',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s digital effects engine, which has four slots. Slot 1 gets a gated reverb, a reverb whose tail is cut off sharply instead of fading.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'gatedrev',
          'fx1.gatedrev.mix': 30,
        },
        notes: {
          'fx1.type':
            'the classic 80s drum treatment. It makes the snare sound big for a moment and then stops, so it does not wash over the next beat.',
          'fx1.gatedrev.mix':
            'mostly dry snare with the gated room behind it. More makes it bigger and more dated in a good way; less keeps it tight.',
        },
        listen:
          'a short burst of room right after each hit that ends suddenly. Play a beat and raise Mix to hear the snare grow into an 80s ballad snare.',
      },
    ],
    context: {
      'noise.level': 'In this sound: the snare wires.',
      'osc2.level':
        'In this sound: the body of the drum. Pull it down for a thinner, more hi-hat-like hit.',
      'hpf.freq': 'In this sound: how much low thump is taken out.',
      'vcaEnv.decay': 'In this sound: how long the hit lasts.',
    },
    tweaks: [
      {
        id: 'hpf.freq',
        try: 'Raise to 8 and set VCA decay to 3',
        hear: 'The snare turns into a closed hi-hat.',
      },
      {
        id: 'vcaEnv.decay',
        try: 'Move between 3 and 5',
        hear: 'A tight crack, then a long, washy snare.',
      },
    ],
  },
  {
    id: 'metal-cowbell',
    name: 'Metallic Cowbell',
    ref: 'Two squares a little under a fifth apart, clanging like the drum-machine cowbell on Afrika Bambaataa’s electro',
    artist: 'Afrika Bambaataa',
    tags: ['perc', 'electro', '80s'],
    level: 2,
    blurb: 'A short, clanging metallic tick like a drum machine cowbell.',
    how: 'Two square waves at an uneven interval, a little under a fifth apart, do not blend into one note; together they clang like struck metal. A resonant filter and the HPF pick out the upper part of the sound, and a very short VCA envelope with no sustain makes each hit a tick.',
    bpm: 112,
    riff: [
      [0, 69, 0.2],
      [0.75, 69, 0.2],
      [1.5, 69, 0.2],
      [2, 69, 0.2],
      [2.5, 72, 0.2],
      [3.25, 69, 0.2],
    ],
    steps: [
      {
        title: 'Two squares that clash',
        module: 'osc',
        why: 'Two square waves at an uneven interval do not fuse into one note; together they clang like struck metal. That clash is the whole trick of a drum machine cowbell.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc2.level': 9,
          'osc2.pitch': 6.8,
        },
        notes: {
          'osc1.pulse':
            'OSC 1 (oscillator 1) now plays only its square, a hollow tone with odd harmonics that sound metallic when two are stacked.',
          'osc2.level': 'OSC 2’s square nearly as loud as OSC 1, so the clash is strong.',
          'osc2.pitch':
            'just under a fifth above OSC 1. Exactly +7 sounds like a power chord; slightly off makes the two grind into metal. Try 6.5 or 7.2 for a different bell.',
        },
        listen:
          'hold a note and nudge PITCH to exactly 7. The sound turns musical and consonant; move it back and it clangs again.',
      },
      {
        title: 'Pick out the ring',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) cuts highs in each voice and the HPF (high-pass filter) cuts lows from the mix of all voices. Together they keep only the upper, ringing part of the clash.',
        set: {
          'vcf.freq': 7,
          'vcf.res': 4,
          'hpf.freq': 5,
        },
        notes: {
          'vcf.freq': 'keeps the bright clang but softens the top fizz of the squares.',
          'vcf.res':
            'resonance, a boost at the cutoff. It picks out one band of the clash so it rings like metal. More sounds whistling; less sounds flatter.',
          'hpf.freq': 'no low end at all, which keeps it thin and clanky rather than like a note.',
        },
        listen: 'the bottom falling out of the sound, leaving a small, hard metallic tone.',
      },
      {
        title: 'A very short hit',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) sets loudness, and its envelope decides how each hit starts and dies. Press VCA to point the shared A, D, S and R faders at it, with CURVES off so they set times.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 3.4,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 3,
          'vca.level': 5,
        },
        notes: {
          'vcaEnv.attack': 'full level at once, for a sharp tick.',
          'vcaEnv.sustain':
            'the sound dies in about a tenth of a second whatever you do. Short is a cowbell; raise D and it becomes more of a bell or a gong.',
          'vcaEnv.release': 'a short tail for notes released early.',
          'vca.level': 'at the top, because a hit this short sounds quiet.',
        },
        listen:
          'a clipped "tonk" on each key. Play a steady eighth-note pattern, then slowly raise D and hear it turn into an open, ringing bell.',
      },
    ],
    context: {
      'osc2.pitch':
        'In this sound: the clash between the two squares. Exactly +7 sounds like a chord; slightly off makes metal.',
      'vcaEnv.decay': 'In this sound: short is a cowbell, longer is more like a bell.',
      'hpf.freq': 'In this sound: keeps it thin and clanky.',
    },
    tweaks: [
      {
        id: 'osc2.pitch',
        try: 'Try +7, +6.8 and +5.5',
        hear: 'A plain chord, a cowbell, then a harsher, gong-like clang.',
      },
      {
        id: 'vcaEnv.decay',
        try: 'Move between 3 and 5',
        hear: 'A dry clave-like tick, then a ringing bell.',
      },
    ],
  },
  {
    id: 'swelling-brass',
    name: 'Swelling Film Brass',
    ref: 'Chords that start dark and open as they hold, with a late vibrato: Vangelis’s swelling CS-80 brass',
    artist: 'Vangelis',
    tags: ['brass', 'soundtrack', '80s'],
    level: 2,
    blurb: 'Brass chords that open slowly and grow a vibrato as they hold.',
    how: 'A sawtooth and a square a fraction apart give a thick, brassy tone. The trick is the VCF envelope: its attack is slower than the VCA’s, so each chord starts dark and opens up while you hold it, the way a player leans into a note. LFO 1 adds vibrato, but its DELAY TIME holds it back until the chord has settled.',
    bpm: 72,
    riff: [
      [0, 55, 3.8],
      [0, 62, 3.8],
      [0, 67, 3.8],
      [0, 71, 3.8],
      [4, 53, 3.8],
      [4, 60, 3.8],
      [4, 65, 3.8],
      [4, 69, 3.8],
    ],
    steps: [
      {
        title: 'A sawtooth and a square, slightly apart',
        module: 'osc',
        why: 'A sawtooth and a square a hair apart give the thick, brassy base. The beating between them is what makes one note sound like a section.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'osc2.level': 8,
          'osc2.pitch': 0.12,
          'osc2.toneMod': 3,
        },
        notes: {
          'osc1.pulse':
            'OSC 1 (oscillator 1) as a sawtooth, the brightest wave, full of the harmonics brass needs.',
          'osc2.level': 'OSC 2 comes in firmly under OSC 1.',
          'osc2.pitch':
            'OSC 2 a tenth of a semitone sharp, enough to make the two beat slowly without sounding out of tune.',
          'osc2.toneMod':
            'OSC 2 is a square; TONE MOD cuts a gap into each half of it so it buzzes more like a saw. It is not pulse-width modulation, a DeepMind-specific control.',
        },
        listen:
          'hold a chord. A slow chorusing movement runs through it. Set PITCH to 0 and it goes flat and static.',
      },
      {
        title: 'A filter that opens slowly',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass filter that trims the highs; its envelope moves the cutoff over time. This is the swell: the VCF envelope opens more slowly than the loudness, so each chord starts dark and brightens. VCF envelope (press VCF, CURVES off) A 6 (800 ms), D 5.5 (550 ms), S 7 (70 %), R 5 (380 ms)',
        set: {
          'vcf.freq': 3.6,
          'vcf.res': 1.5,
          'vcf.kybd': 5,
          'vcf.env': 5.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 6,
          'vcfEnv.decay': 5.5,
          'vcfEnv.sustain': 7,
          'vcfEnv.release': 5,
        },
        notes: {
          'vcf.res':
            'the resting point is dark and warm, with only a little resonance so it stays smooth.',
          'vcf.kybd':
            'keyboard tracking, so higher chords open further and the top voices do not go dull.',
          'vcf.env':
            'how far the envelope lifts the cutoff, and so how bright the chord gets at its peak.',
          'vcfEnv.release': 'nearly a second to open, then settling bright while held.',
        },
        listen:
          'hold a chord and hear it start muffled and bloom over a second. Pull A down and the lean is gone.',
      },
      {
        title: 'A soft start to the loudness',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope sets how loud each note is over time. Press VCA so the shared faders move this envelope, with CURVES off.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 4,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 5.5,
        },
        notes: {
          'vcaEnv.attack':
            'a soft start, quicker than the filter’s 800 ms, so you hear the chord arrive first and then open.',
          'vcaEnv.sustain':
            'full sustain, so D has no effect here; held chords stay at full level.',
          'vcaEnv.release':
            'chords fade out over half a second after you let go instead of stopping.',
        },
        listen:
          'the order of events on each chord: volume swells in, then the brightness follows. Play legato chord changes and the releases overlap into the next chord.',
      },
      {
        title: 'Vibrato that comes in late',
        module: 'lfo',
        why: 'The LFO (low-frequency oscillator) is a slow wobble. LFO 1 bends pitch here for vibrato, held back so it only grows once the chord has settled, the way a player adds vibrato to a long note.',
        set: {
          'osc1.pitchMod': 1.1,
          'lfo1.rate': 5.4,
          'lfo1.delay': 5,
        },
        notes: {
          'osc1.pitchMod':
            'how far LFO 1 bends pitch. By default it moves both oscillators. A little gives vibrato; much more sounds seasick.',
          'lfo1.rate': 'a slow, gentle speed. Faster sounds nervous.',
          'lfo1.delay': 'the vibrato is silent for the first part of the note and then fades in.',
        },
        listen:
          'hold a chord for three seconds. It starts steady and a gentle vibrato creeps in. Short chords stay steady.',
      },
      {
        title: 'A large hall',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. A large hall reverb in slot 1 puts the brass in a big, film-score space.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'hallrev',
          'fx1.hallrev.dcy': 3.5,
          'fx1.hallrev.mix': 35,
        },
        notes: {
          'fx1.type': 'a concert hall reverb.',
          'fx1.hallrev.dcy': 'a long tail, so chords hang and blend into each other.',
          'fx1.hallrev.mix': 'enough to sound distant and grand while the swell stays clear.',
        },
        listen:
          'the tail left after you release, blurring into the next chord. Drop Mix to 0 to hear how dry and close the brass is without it.',
      },
    ],
    context: {
      'vcfEnv.attack':
        'In this sound: how slowly each chord opens. It is the swell; make it as short as the VCA’s and the brass loses its lean.',
      'lfo1.delay': 'In this sound: how long the chord holds still before the vibrato starts.',
      'vcf.env': 'In this sound: how bright the chord gets once it has opened.',
    },
    tweaks: [
      {
        id: 'vcfEnv.attack',
        try: 'Move between 2 and 8',
        hear: 'From a quick bite to a very slow bloom.',
      },
      {
        id: 'osc1.pitchMod',
        try: 'Raise to 2',
        hear: 'A wide, theatrical vibrato.',
      },
    ],
  },
  {
    id: 'noir-pad',
    name: 'Dark Cinematic Pad',
    ref: 'A dark, drifting pad fading in under a long hall, the rain-soaked mood of Vangelis’s "Blade Runner"',
    artist: 'Vangelis',
    tags: ['pad', 'soundtrack', '80s'],
    level: 1,
    blurb: 'A dark, wide pad that fades in slowly and hangs in a long hall.',
    how: 'A sawtooth and a detuned square give a thick tone, and the filter sits low so only a warm, dark part of it comes through. OSC DRIFT lets each voice wander a little out of tune on its own, which makes the chords feel old and uneasy. A slow attack and a long hall reverb do the rest.',
    bpm: 60,
    riff: [
      [0, 45, 3.8],
      [0, 52, 3.8],
      [0, 57, 3.8],
      [0, 60, 3.8],
      [4, 43, 3.8],
      [4, 50, 3.8],
      [4, 55, 3.8],
      [4, 58, 3.8],
    ],
    steps: [
      {
        title: 'A sawtooth and a detuned square',
        module: 'osc',
        why: 'A sawtooth and a slightly detuned square give a thick, moving base for the pad. The filter will hide most of their brightness later.',
        set: {
          'osc1.saw': true,
          'osc2.level': 8,
          'osc2.pitch': -0.15,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1) as a sawtooth, the richest wave.',
          'osc2.level':
            'OSC 2 comes in strongly. OSC 1 has no level fader, so the balance is set with OSC 2’s level.',
          'osc2.pitch':
            'OSC 2 a tenth of a semitone flat. The two beat slowly, which thickens the tone.',
        },
        listen: 'hold a chord. The sound swirls gently. Set PITCH to 0 and it goes still and thin.',
      },
      {
        title: 'Voices that drift',
        module: 'osc',
        why: 'OSC DRIFT makes each voice wander slightly out of tune on its own, like an old analogue polysynth that never stays quite in tune. It is set in POLY EDIT on the display.',
        set: {
          'ui.page': 'poly',
          'voice.drift': 5,
        },
        notes: {
          'voice.drift':
            'moderate drift. Every note of a chord moves by a different amount, so the chord never locks into perfect tuning. At OFF the chords are clean and still; higher starts to sound seasick.',
        },
        listen:
          'hold a chord for several seconds. The intervals slowly go sour and sweet again. That unease is the noir character.',
      },
      {
        title: 'Keep it dark',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass filter: it keeps the lows and removes the highs. Here it sits low so only the dark, warm part of the oscillators comes through.',
        set: {
          'vcf.freq': 4,
          'vcf.res': 2,
          'vcf.kybd': 4,
        },
        notes: {
          'vcf.freq':
            'most of the buzz is gone. Raise it and the pad turns into a brighter string pad.',
          'vcf.res': 'a small resonance boost at the cutoff for a slight hollow edge.',
          'vcf.kybd':
            'keyboard tracking, so higher notes open the filter a little and a top line still reads.',
        },
        listen:
          'the pad dropping back behind the speakers. It is felt more than heard. Sweep FREQ up to 6 and back to hear how much brightness is being held back.',
      },
      {
        title: 'Fade in, hang on',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope sets how the loudness of each chord moves. Press VCA to select it on the shared faders, with CURVES off.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 6,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 7,
          'vca.level': 2,
        },
        notes: {
          'vcaEnv.attack':
            'chords fade in over nearly a second, so they arrive without any attack.',
          'vcaEnv.sustain': 'chords hold at full level; D has no effect when sustain is full.',
          'vcaEnv.release':
            'chords take almost two seconds to fade after you let go, so they overlap.',
          'vca.level': 'a small lift to make up for the dark filter.',
        },
        listen: 'change chords and hear the old one fade under the new one rising.',
      },
      {
        title: 'A long hall',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. A hall reverb as long as it goes gives the pad a vast, empty space.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'hallrev',
          'fx1.hallrev.dcy': 4.9,
          'fx1.hallrev.siz': 150,
          'fx1.hallrev.mix': 45,
        },
        notes: {
          'fx1.type': 'a concert hall.',
          'fx1.hallrev.dcy': 'the longest tail, so chords hang for seconds.',
          'fx1.hallrev.siz': 'a big room, which spreads the early reflections out.',
          'fx1.hallrev.mix':
            'nearly half reverb, which pushes the pad far away. Lower it to bring the pad closer.',
        },
        listen:
          'a long, dark wash after each chord ends, the mood of Vangelis’s Blade Runner score. Play a chord and release it to hear the tail alone.',
      },
    ],
    context: {
      'voice.drift': 'In this sound: the unease. At OFF the chords are clean and still.',
      'vcf.freq':
        'In this sound: how dark the pad is. Raise it and it turns into a brighter string pad.',
      'fx1.hallrev.mix': 'In this sound: how far away the pad sounds.',
    },
    tweaks: [
      {
        id: 'voice.drift',
        try: 'Move between 0 and 10',
        hear: 'From steady chords to a wobbly, detuned haze.',
      },
      {
        id: 'vcf.freq',
        try: 'Move between 3 and 6',
        hear: 'From a low rumble to a warm, open pad.',
      },
    ],
  },
  {
    id: 'glass-bells',
    name: 'Glass Bells',
    ref: 'Clear, slightly clangy struck bells that ring away, the sort that decorate 1980s synth-pop',
    artist: '80s synth-pop',
    tags: ['keys', 'synth-pop', '80s'],
    level: 2,
    blurb: 'Clear, glassy bell notes that ring out and fade by themselves.',
    how: 'A bell’s overtones are not at simple octaves. OSC 2 set a major tenth above OSC 1 (the 4’ range plus four semitones) adds a bright, slightly clangy partial on top. The VCA envelope has no sustain, so each note is struck and dies away, and the filter falls with it so the tail is softer than the strike.',
    bpm: 96,
    riff: [
      [0, 72, 0.9],
      [1, 76, 0.9],
      [2, 79, 0.9],
      [3, 74, 0.9],
      [4, 72, 0.9],
      [5, 67, 0.9],
      [6, 69, 1.8],
    ],
    steps: [
      {
        title: 'A plain square',
        module: 'osc',
        why: 'A plain square wave is the body of the bell. Its hollow tone has only odd harmonics, which suits a clear, glassy sound.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc1.pwm': 0,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays only its square.',
          'osc1.pwm':
            'PWM is pulse-width modulation; with no source chosen, the fader just sets the width. At 50 % the wave is a true square, the roundest and most hollow. Higher values make it narrower and more nasal.',
        },
        listen: 'a soft, woody organ-like tone. It holds as long as you hold the key for now.',
      },
      {
        title: 'A partial above it',
        module: 'osc',
        why: 'A bell’s overtones are not at neat octaves. OSC 2 set a major tenth above adds that uneven, clangy partial.',
        set: {
          'ui.page': 'osc',
          'osc2.range': '4',
          'osc2.pitch': 4,
          'osc2.level': 7,
        },
        notes: {
          'osc2.range':
            'in the OSC EDIT menu. Ranges are in organ-pipe feet; 4’ is an octave above the 8’ normal pitch.',
          'osc2.pitch':
            'four semitones on top of that octave, making a major tenth. Try +3 or +7 for a different kind of metal, or 0 for a plain octave.',
          'osc2.level': 'how clangy the bell is. More makes it harsher, less makes it purer.',
        },
        listen:
          'a second, higher note ringing above the root. Pull OSC 2’s LEVEL down and back up to hear the bell turn into an organ and back.',
      },
      {
        title: 'A filter that follows the strike',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass filter. Its envelope opens it on each strike and lets it fall, so notes start bright and soften as they ring. VCF envelope (press VCF, CURVES off) A 0, D 5 (380 ms), S 0, R 5 (380 ms)',
        set: {
          'vcf.freq': 5.5,
          'vcf.kybd': 8,
          'vcf.env': 3.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 5,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 5,
        },
        notes: {
          'vcf.freq': 'the resting brightness, soft enough for the tail.',
          'vcf.kybd':
            'keyboard tracking. High notes open the filter nearly in step with pitch, so bells in the upper octaves stay clear.',
          'vcf.env': 'how far the envelope lifts the cutoff on the strike.',
          'vcfEnv.release': 'an instant rise, then falling back to FREQ in under half a second.',
        },
        listen: 'a brighter "ping" at the start of each note, fading to a mellower tone.',
      },
      {
        title: 'Strike and ring',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope shapes loudness. With no sustain, each note is struck and dies away on its own. Press VCA to select it, with CURVES off.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 6,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 6,
          'vca.level': 3,
        },
        notes: {
          'vcaEnv.attack': 'the note starts at full level, like a hammer strike.',
          'vcaEnv.release':
            'the note fades to nothing over about a second while you hold it. Longer D gives a bigger bell.',
          'vcaEnv.decay':
            'the same length as the decay, so notes keep ringing after you let go instead of being cut off.',
          'vca.level': 'a lift, since decaying notes sound quieter.',
        },
        listen:
          'play short and long notes. Both ring for about the same time. Lower R to hear released notes stop dead.',
      },
      {
        title: 'A plate reverb',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. A plate reverb is bright and dense, which makes the bells shimmer.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'platerev',
          'fx1.platerev.dcy': 3,
          'fx1.platerev.mix': 30,
        },
        notes: {
          'fx1.type':
            'a plate reverb, the smooth, bright reverb often put on 80s bells and vocals.',
          'fx1.platerev.dcy': 'the tail carries on after each bell fades.',
          'fx1.platerev.mix': 'the strike stays clear and the shimmer sits behind it.',
        },
        listen:
          'a bright halo after each note. Play a quick melody and hear the notes blend in the tail.',
      },
    ],
    context: {
      'osc2.pitch':
        'In this sound: the interval that makes it a bell. Try +3 or +7 for a different kind of metal, 0 for a plain octave.',
      'vcaEnv.decay': 'In this sound: how long each bell rings.',
      'osc2.level': 'In this sound: how clangy the bell is.',
    },
    tweaks: [
      {
        id: 'osc2.pitch',
        try: 'Try 0, +3, +4 and +7',
        hear: 'An organ-like octave, then three different bells.',
      },
      {
        id: 'vcaEnv.decay',
        try: 'Move between 4 and 7',
        hear: 'A short tap, then a long ringing tone.',
      },
    ],
  },
  {
    id: 'tremolo-epiano',
    name: 'Tremolo Electric Piano',
    ref: 'A soft, round electric-piano tone panning gently left and right, as heard on 1970s soul records',
    artist: '70s soul',
    tags: ['keys', 'soul', '70s'],
    level: 1,
    blurb: 'A soft, round keyboard tone that fades while held and pans gently from side to side.',
    how: 'A plain square through a fairly low filter gives a soft, round tone. The VCA envelope fades each chord slowly to a low level, the way an electric piano’s notes die away, and a velocity-free VCF envelope adds a small bark at the front. AUTO-PAN in the effects moves the sound from side to side, which is how the stereo tremolo on many electric pianos works.',
    bpm: 84,
    riff: [
      [0, 57, 1.4],
      [0, 60, 1.4],
      [0, 64, 1.4],
      [0, 67, 1.4],
      [2, 55, 1.4],
      [2, 59, 1.4],
      [2, 62, 1.4],
      [2, 65, 1.4],
      [3.5, 64, 0.4],
      [4, 53, 2.8],
      [4, 57, 2.8],
      [4, 60, 2.8],
      [4, 64, 2.8],
    ],
    steps: [
      {
        title: 'A round square',
        module: 'osc',
        why: 'A plain square wave through a low filter will give a soft, round tone. OSC 2 an octave up adds a faint shine on top.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc2.level': 5,
          'osc2.pitch': 12,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays only its square, hollow and mellow.',
          'osc2.level':
            'OSC 2 quietly in the background. Push it up and the tone gets glassier; down and it gets duller.',
          'osc2.pitch':
            'OSC 2 a full octave above OSC 1, so it blends as brightness rather than a second note.',
        },
        listen:
          'a plain organ-like tone with a little sparkle. Mute OSC 2 by lowering its LEVEL to hear what the octave adds.',
      },
      {
        title: 'Soft, with a small bark',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass filter. It sits low-ish here so the tone is soft, and its envelope adds a small bark to the front of each chord, as an electric piano has. VCF envelope (press VCF, CURVES off) A 0, D 3.8 (150 ms), S 1 (10 %), R 4 (180 ms)',
        set: {
          'vcf.freq': 4.6,
          'vcf.kybd': 6,
          'vcf.env': 3,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.8,
          'vcfEnv.sustain': 1,
          'vcfEnv.release': 4,
        },
        notes: {
          'vcf.freq': 'a warm, rounded resting point.',
          'vcf.kybd': 'keyboard tracking, so upper notes open the filter more and do not go dull.',
          'vcf.env': 'a gentle lift on each note, just enough for a bark.',
          'vcfEnv.release':
            'an instant rise and a quick fall back, so the brightness is only at the attack.',
        },
        listen:
          'a slightly brighter edge at the very start of each chord. Pull ENV to 0 to hear it go flat and organ-like.',
      },
      {
        title: 'Fade while held',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope shapes loudness. Here it fades held chords slowly to a low level, the way an electric piano note dies after it is struck. Press VCA to select it, with CURVES off.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 6,
          'vcaEnv.sustain': 3,
          'vcaEnv.release': 4.2,
          'vca.level': 2,
        },
        notes: {
          'vcaEnv.attack': 'the chord starts at once, like a hammer.',
          'vcaEnv.sustain':
            'the level sinks over nearly a second to under a third. Higher S sounds more like an organ; lower makes it a pluck.',
          'vcaEnv.release': 'a short fade after release, so chords do not cut off.',
          'vca.level': 'a small lift.',
        },
        listen:
          'hold a chord. It hits and sinks away. Play short stabs and they sound punchy and full.',
      },
      {
        title: 'Side-to-side tremolo',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. AUTO-PAN moves the sound from side to side, the way the stereo tremolo on many electric pianos works.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'auto-pan',
          'fx1.auto-pan.spd': 4,
          'fx1.auto-pan.dep': 70,
        },
        notes: {
          'fx1.type': 'an auto panner and tremolo.',
          'fx1.auto-pan.spd':
            'four swings a second, a lively soul-ballad pace. Slower sounds lazier and more dreamy.',
          'fx1.auto-pan.dep':
            'a strong swing between the speakers without disappearing from either side.',
        },
        listen:
          'on headphones, chords moving left and right in time. Change Speed while holding a chord to find a rate that suits the tempo.',
      },
    ],
    context: {
      'fx1.auto-pan.spd': 'In this sound: how fast the chords move between the speakers.',
      'vcaEnv.sustain':
        'In this sound: the level a held chord fades to. Higher sounds more like an organ.',
      'osc2.level': 'In this sound: the little shine on top of each note.',
    },
    tweaks: [
      {
        id: 'fx1.auto-pan.spd',
        try: 'Move between 2 and 5',
        hear: 'A slow sway, then a quick shimmer.',
      },
      {
        id: 'vcf.freq',
        try: 'Move between 3.5 and 6',
        hear: 'From a mellow, muffled piano to a brighter, glassier one.',
      },
    ],
  },
  {
    id: 'funk-clav',
    name: 'Funky Clav',
    ref: 'Thin, nasal and percussive: a synth clavinet for the tight rhythm parts of 1970s funk',
    artist: '70s funk',
    tags: ['keys', 'funk', '70s'],
    level: 2,
    blurb: 'A thin, bright, percussive keyboard for tight rhythm parts.',
    how: 'A clavinet is a plucked string with a bright, nasal tone. Here a narrow pulse gives the nasal part, 2 POLE keeps plenty of buzz, and a very short VCF envelope snaps the filter open on each note. The VCA drops quickly to a low level, so short notes are punchy and held notes do not drone.',
    bpm: 104,
    riff: [
      [0, 60, 0.2],
      [0.25, 60, 0.2],
      [0.75, 63, 0.2],
      [1, 65, 0.4],
      [1.75, 60, 0.2],
      [2, 67, 0.2],
      [2.5, 65, 0.2],
      [2.75, 63, 0.2],
      [3, 60, 0.4],
      [3.5, 58, 0.2],
    ],
    steps: [
      {
        title: 'A narrow pulse',
        module: 'osc',
        why: 'A clavinet is a plucked string with a bright, nasal tone. A narrow pulse wave gives that nasal part.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc1.pwm': 7.5,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays only its square (pulse) wave.',
          'osc1.pwm':
            'PWM is pulse-width modulation; with no source set, the fader sets the pulse width. Well up makes a thin, narrow pulse that sounds nasal and reedy. Lower makes it rounder and more like a synth.',
        },
        listen:
          'sweep PWM from 0 up to 7.5 while holding a note. The tone goes from hollow to thin and honky.',
      },
      {
        title: 'A bright, snappy filter',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass filter, and its envelope snaps it open on each note. That snap is the pick hitting the string. VCF envelope (press VCF, CURVES off) A 0, D 3 (73 ms), S 1 (10 %), R 2.5 (47 ms)',
        set: {
          'vcf.twoPole': true,
          'vcf.freq': 5,
          'vcf.res': 3,
          'vcf.kybd': 5,
          'vcf.env': 5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3,
          'vcfEnv.sustain': 1,
          'vcfEnv.release': 2.5,
        },
        notes: {
          'vcf.twoPole':
            'switches the filter from 4-pole (24 dB per octave) to 2-pole (12 dB). It cuts more gently and keeps the buzz. Switch it off and the clav goes dull.',
          'vcf.res': 'a middle resting point with some resonance for a slight quack.',
          'vcf.kybd': 'keyboard tracking, so higher notes stay bright.',
          'vcf.env': 'how far each note snaps the filter open.',
          'vcfEnv.release': 'open instantly, closed again in under a tenth of a second.',
        },
        listen: 'a sharp "tick" on each note. Sweep D to hear the snap stretch into a wah.',
      },
      {
        title: 'A quick drop',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope drops quickly to a low level, so short notes are punchy and held ones do not drone. Press VCA to select it, with CURVES off.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 3.8,
          'vcaEnv.sustain': 3,
          'vcaEnv.release': 2,
          'vca.level': 4,
        },
        notes: {
          'vcaEnv.attack': 'notes hit at once.',
          'vcaEnv.sustain': 'a fast drop to under a third of full level.',
          'vcaEnv.release': 'notes stop almost as soon as you let go, so rests are clean.',
          'vca.level': 'a lift, because short notes sound quiet.',
        },
        listen:
          'play a tight sixteenth-note rhythm. The gaps between notes carry the groove. Raise R and it gets smeary and loses its funk.',
      },
    ],
    context: {
      'osc1.pwm':
        'In this sound: how nasal the tone is. Lower makes it rounder and more like a synth.',
      'vcfEnv.decay': 'In this sound: the length of the snap on each note.',
      'vcf.twoPole': 'In this sound: keeps the buzz. Switch it off and the clav goes dull.',
    },
    tweaks: [
      {
        id: 'osc1.pwm',
        try: 'Move between 4 and 9',
        hear: 'From a hollow tone to a thin, reedy one.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 6',
        hear: 'A wah-like quack on every note.',
      },
    ],
  },
  {
    id: 'synth-harpsichord',
    name: 'Synth Harpsichord',
    ref: 'A bright plucked tone with an octave jangle on top, for the harpsichord runs of 1960s baroque pop',
    artist: 'Baroque pop',
    tags: ['pluck', 'baroque pop', '60s'],
    level: 1,
    blurb: 'A bright, plucked tone with a jangle on top, for running lines and broken chords.',
    how: 'A harpsichord plucks its strings and has a bright, thin tone with no sustain. OSC 1’s sawtooth gives the brightness and OSC 2 an octave up adds the jangle a harpsichord’s second set of strings has. Both envelopes fall away quickly, and the filter stays open so the brightness remains.',
    bpm: 110,
    riff: [
      [0, 60, 0.4],
      [0.5, 64, 0.4],
      [1, 67, 0.4],
      [1.5, 72, 0.4],
      [2, 71, 0.4],
      [2.5, 67, 0.4],
      [3, 62, 0.4],
      [3.5, 65, 0.4],
      [4, 64, 0.4],
      [4.5, 60, 0.4],
      [5, 57, 0.4],
      [5.5, 60, 0.4],
      [6, 59, 0.9],
      [7, 55, 0.9],
    ],
    steps: [
      {
        title: 'Sawtooth and an octave above',
        module: 'osc',
        why: 'A harpsichord has a bright, thin tone with a jangle on top from its second set of strings. A sawtooth gives the brightness and OSC 2 an octave up the jangle.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'osc2.level': 7,
          'osc2.pitch': 12,
          'osc2.toneMod': 5,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) as a sawtooth, full of harmonics.',
          'osc2.level':
            'OSC 2 in under OSC 1. Pull it down and it sounds more like a plucked synth than a harpsichord.',
          'osc2.pitch': 'OSC 2 an octave above.',
          'osc2.toneMod':
            'cuts a gap into OSC 2’s square, making it thinner and buzzier for extra bite on the upper octave. It is a DeepMind control, not pulse-width modulation.',
        },
        listen:
          'a bright, buzzy tone with an octave sparkle. Hold a note and pull TONE MOD down to hear the top go rounder.',
      },
      {
        title: 'Bright, with a pluck',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass filter. It stays fairly open so the brightness remains, with an envelope that adds extra edge at the very start of each note, like the pluck of a quill. VCF envelope (press VCF, CURVES off) A 0, D 3.4 (110 ms), S 0, R 3 (73 ms)',
        set: {
          'vcf.freq': 6.5,
          'vcf.kybd': 7,
          'vcf.env': 3,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.4,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3,
        },
        notes: {
          'vcf.freq': 'bright resting point.',
          'vcf.kybd': 'keyboard tracking, so high lines are as bright as low ones.',
          'vcf.env': 'a modest extra lift on the attack.',
          'vcfEnv.release': 'the brightness spikes and falls back in about a tenth of a second.',
        },
        listen: 'a small "click" on the front of each note. Pull ENV to 0 and notes start softer.',
      },
      {
        title: 'No sustain',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope makes each note a pluck: it starts at full level and dies away even if you hold the key. Press VCA to select it, with CURVES off.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 4.6,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 3.8,
          'vca.level': 3,
        },
        notes: {
          'vcaEnv.attack': 'instant start.',
          'vcaEnv.sustain':
            'notes ring for about a quarter of a second. Longer D rings on like a piano; shorter gives a dry pluck.',
          'vcaEnv.release': 'a short tail after release.',
          'vca.level': 'a lift for the short notes.',
        },
        listen: 'run a quick broken chord. Each note is plucked and dies, so the line stays clear.',
      },
      {
        title: 'A small room',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. A small room reverb puts the instrument in a real space without blurring fast lines.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'roomrev',
          'fx1.roomrev.mix': 20,
        },
        notes: {
          'fx1.type': 'a small room.',
          'fx1.roomrev.mix': 'just a touch, so the lines stay crisp.',
        },
        listen:
          'a short ambience around each note. Switch Mix to 0 and the harpsichord sounds dry and boxed in.',
      },
    ],
    context: {
      'osc2.level':
        'In this sound: the jangle. Pull it down and it sounds more like a plucked synth than a harpsichord.',
      'vcaEnv.decay': 'In this sound: how long each note rings.',
      'osc2.toneMod': 'In this sound: adds a thin, bright edge to the upper octave.',
    },
    tweaks: [
      {
        id: 'vcaEnv.decay',
        try: 'Move between 3.5 and 6',
        hear: 'A dry tick, then a ringing, lute-like note.',
      },
      {
        id: 'osc2.pitch',
        try: 'Try +12, then +7 with OSC2 RANGE on 4’',
        hear: 'An octave jangle, then a brighter, organ-stop colour.',
      },
    ],
  },
  {
    id: 'sweep-pad',
    name: 'Slow Filter Sweep Pad',
    ref: 'Warm chords whose filter rises and falls over several bars, the big Oberheim pad of 1980s rock',
    artist: '80s rock',
    tags: ['pad', 'rock', '80s'],
    level: 1,
    blurb: 'Warm chords whose brightness rises and falls over several bars.',
    how: 'LFO 2 is set to a very slow triangle and sent to the cutoff with the VCF’s LFO fader, so the filter opens and closes over several seconds while the chords hold. A sawtooth, a detuned square and a little resonance make the sweep easy to hear. LFO 2 runs free, so the sweep does not restart with every chord.',
    bpm: 80,
    riff: [
      [0, 52, 3.8],
      [0, 59, 3.8],
      [0, 64, 3.8],
      [0, 67, 3.8],
      [4, 48, 3.8],
      [4, 55, 3.8],
      [4, 60, 3.8],
      [4, 64, 3.8],
    ],
    steps: [
      {
        title: 'A sawtooth and a detuned square',
        module: 'osc',
        why: 'A sawtooth and a square slightly apart make a warm, thick base. Their many harmonics give the filter sweep later something to work on.',
        set: {
          'osc1.saw': true,
          'osc2.level': 8,
          'osc2.pitch': 0.1,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1) as a sawtooth, the brightest wave.',
          'osc2.level':
            'OSC 2 comes in strongly. OSC 1 has no level fader, so this sets the balance.',
          'osc2.pitch':
            'OSC 2 a tenth of a semitone sharp, so the two beat slowly and the chords sound wide.',
        },
        listen: 'a slow chorus-like movement in held chords. Set PITCH to 0 to hear it go still.',
      },
      {
        title: 'A filter to sweep',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass filter: it keeps the lows and cuts the highs. It sits below the middle here so there is room for the sweep to open it.',
        set: {
          'vcf.freq': 4.2,
          'vcf.res': 3.5,
          'vcf.kybd': 5,
        },
        notes: {
          'vcf.freq': 'a warm, fairly dark starting point.',
          'vcf.res':
            'resonance, a boost right at the cutoff. It gives the sweep a peak you can hear moving; at 0 the sweep is only a gentle change of brightness.',
          'vcf.kybd': 'keyboard tracking, so higher chords are a little brighter.',
        },
        listen:
          'a mellow pad with a slight hollow ring. Move FREQ by hand to preview the sweep the LFO will make.',
      },
      {
        title: 'A very slow LFO 2',
        module: 'lfo',
        why: 'An LFO (low-frequency oscillator) is a slow wave used to move another control. LFO 2 is the filter’s LFO by default on the DeepMind, so it can sweep the cutoff with no menu work.',
        set: {
          'ui.page': 'lfo2',
          'lfo2.shape': 'tri',
          'lfo2.rate': 1.4,
          'vcf.lfo': 6,
        },
        notes: {
          'lfo2.shape':
            'rises and falls evenly, so the filter opens and closes smoothly. Set in LFO 2 EDIT.',
          'lfo2.rate':
            'one full sweep about every eight seconds, spread across several bars. Slower stretches it further.',
          'vcf.lfo':
            'the VCF’s LFO fader, how far the sweep moves the cutoff. More gives a dramatic open-and-close; less a gentle breathing.',
        },
        listen:
          'hold a chord for ten seconds. The brightness rises and falls on its own. LFO 2 runs free, so changing chords does not restart it.',
      },
      {
        title: 'Soft in, soft out',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope shapes loudness over time. Press VCA to point the shared faders at it, with CURVES off so they set times.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 3.5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 5.5,
        },
        notes: {
          'vcaEnv.attack':
            'a gentle start that softens the front of each chord without making it slow.',
          'vcaEnv.sustain':
            'full sustain, so D has no effect and chords hold at full level while the sweep moves.',
          'vcaEnv.release': 'chords fade over half a second after release.',
        },
        listen: 'smooth chord changes, with the end of each chord overlapping the next.',
      },
      {
        title: 'A chorus',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. A stereo chorus widens the chords, as on the big Oberheim pads of 1980s rock.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'chorus',
          'fx1.chorus.spd': 0.4,
          'fx1.chorus.mix': 40,
        },
        notes: {
          'fx1.type':
            'copies the sound with slightly moving delays and spreads it across the stereo field.',
          'fx1.chorus.spd': 'a slow chorus movement, so it adds width without wobble.',
          'fx1.chorus.mix': 'a clear widening while the sweep stays in front.',
        },
        listen:
          'the pad spreading out to both speakers. Set Mix to 0 and it collapses to the centre.',
      },
    ],
    context: {
      'lfo2.rate': 'In this sound: how long one sweep takes. Slower spreads it over more bars.',
      'vcf.lfo': 'In this sound: how far the sweep moves the filter.',
      'vcf.res':
        'In this sound: makes the moving filter easy to hear. At 0 the sweep is a gentle change of brightness.',
    },
    tweaks: [
      {
        id: 'lfo2.rate',
        try: 'Move between 0.8 and 3',
        hear: 'From a slow tide to a steady wah.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 6',
        hear: 'The sweep turns into a whistling, vocal movement.',
      },
    ],
  },
  {
    id: 'aah-choir',
    name: 'Airy Choir Pad',
    ref: 'A soft "aah" with breath in it, between voices and strings: the 1980s synth choir pad',
    artist: '80s synth-pop',
    tags: ['pad', 'synth-pop', '80s'],
    level: 2,
    blurb: 'A soft "aah" pad with breath in it, somewhere between voices and strings.',
    how: 'A voice’s vowel is a peak of loudness at a fixed pitch. A 2-pole filter with its resonance at about half, set in the middle and with no keyboard tracking, gives one such peak, so every note has the same "aah" colour. A little noise adds breath, a slow attack makes it swell like singers, and a chorus turns one voice into a group.',
    bpm: 66,
    riff: [
      [0, 57, 3.8],
      [0, 64, 3.8],
      [0, 69, 3.8],
      [4, 55, 3.8],
      [4, 62, 3.8],
      [4, 67, 3.8],
    ],
    steps: [
      {
        title: 'A soft, full source',
        module: 'osc',
        why: 'A soft, full source for the vowel filter to shape. The sawtooth gives the harmonics a vowel needs; OSC 2 an octave down gives body.',
        set: {
          'osc1.saw': true,
          'osc2.level': 5,
          'osc2.pitch': -12,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1) as a sawtooth.',
          'osc2.level': 'OSC 2 low in the mix, adding weight without taking over.',
          'osc2.pitch': 'OSC 2 an octave below, like lower voices under the main one.',
        },
        listen: 'a buzzy, plain synth tone. Raise OSC 2’s LEVEL to hear the octave below fill in.',
      },
      {
        title: 'A fixed vowel',
        module: 'filter',
        why: 'A sung vowel is a peak of loudness at a fixed pitch. The VCF (voltage-controlled filter), a low-pass filter, is set up to make one such peak that stays in place across the keyboard.',
        set: {
          'vcf.twoPole': true,
          'vcf.freq': 5,
          'vcf.res': 5,
          'vcf.kybd': 0,
        },
        notes: {
          'vcf.twoPole':
            'switches the filter to 2-pole (12 dB per octave), a gentler slope that leaves more of the tone around the peak, so it sounds more vocal.',
          'vcf.freq':
            'where the peak sits, which sets the vowel. Lower sounds like "ooh", higher like "eeh".',
          'vcf.res': 'resonance, how strong the vowel is. At 0 it is a plain pad.',
          'vcf.kybd':
            'no keyboard tracking, so the peak stays put and every note has the same "aah" colour.',
        },
        listen:
          'sweep FREQ slowly while holding a chord. The vowel changes from "ooh" to "aah" to "eeh".',
      },
      {
        title: 'Breath',
        module: 'mixer',
        why: 'White noise adds breath under the notes. It goes through the same filter, so the peak shapes it into a soft hiss rather than a harsh one.',
        set: {
          'noise.level': 6.5,
        },
        notes: {
          'noise.level':
            'a little breath. Too much and it turns to wind; none and the choir sounds like an organ.',
        },
        listen:
          'an airy hiss around each chord. Pull NOISE LEVEL down to 0 and back to hear the breath come and go.',
      },
      {
        title: 'Swell like singers',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope makes the choir swell in like singers, and LFO 1 (low-frequency oscillator 1) adds a late vibrato. Press VCA to select the envelope, with CURVES off.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 6,
          'osc1.pitchMod': 0.9,
          'lfo1.rate': 5,
          'lfo1.delay': 4,
        },
        notes: {
          'vcaEnv.release':
            'a slow swell, full level while held, and a long fade after release. D does nothing at full sustain.',
          'osc1.pitchMod': 'a small pitch wobble from LFO 1 on both oscillators.',
          'lfo1.rate': 'a slow, gentle vibrato speed.',
          'lfo1.delay': 'notes start straight and the vibrato fades in.',
        },
        listen:
          'hold a chord. It swells in, and after a second a gentle vibrato appears. Short chords stay straight.',
      },
      {
        title: 'A group, not a soloist',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. A deep, slow chorus turns one voice into a group, and a hall puts the group in a space.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '2',
          'ui.fxPart': 'a',
          'fx1.type': 'chorus',
          'fx1.chorus.spd': 0.6,
          'fx1.chorus.wdl': 60,
          'fx1.chorus.wdr': 60,
          'fx1.chorus.mix': 50,
          'fx2.type': 'hallrev',
          'fx2.hallrev.mix': 30,
        },
        notes: {
          'fx1.chorus.spd': 'a slow movement that avoids a seasick wobble.',
          'fx1.chorus.wdr': 'how deep the chorus is on each side. More widens and blurs it.',
          'fx1.chorus.mix': 'an even blend, so the effect is strong.',
          'fx2.hallrev.mix': 'a hall after the chorus.',
        },
        listen:
          'the pad spreading out wide, like several voices. Set the chorus Mix to 0 and it sounds like one singer.',
      },
    ],
    context: {
      'vcf.freq':
        'In this sound: which vowel you hear. Lower sounds like "ooh", higher like "eeh".',
      'vcf.res': 'In this sound: how strong the vowel is. At 0 it is a plain pad.',
      'noise.level': 'In this sound: the breath. Too much and it turns to wind.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Move between 4 and 6.5 while a chord holds',
        hear: 'The vowel changes from "ooh" through "aah" to "eeh".',
      },
      {
        id: 'noise.level',
        try: 'Move between 0 and 8',
        hear: 'From a clean pad to a breathy one.',
      },
    ],
  },
  {
    id: 'string-machine',
    name: 'String Machine Ensemble',
    ref: 'Bright octave sawtooths thinned out and swirled by ensemble chorus, the 1970s Solina string machine',
    artist: '70s string machines',
    tags: ['strings', 'disco', '70s'],
    level: 2,
    blurb: 'Thin, bright, swirling strings like those of a 70s string ensemble keyboard.',
    how: 'A string machine is bright sawtooths at two octaves, thinned out and run through a heavy ensemble chorus. Here OSC 2 adds the octave above, the HPF takes out most of the body, and CHORUS-D with several buttons pressed gives the swirling ensemble. Compared with the Chorus String Pad, it is brighter, thinner and busier.',
    bpm: 100,
    riff: [
      [0, 60, 1.9],
      [0, 64, 1.9],
      [0, 67, 1.9],
      [2, 62, 1.9],
      [2, 65, 1.9],
      [2, 69, 1.9],
      [4, 64, 1.9],
      [4, 67, 1.9],
      [4, 71, 1.9],
      [6, 65, 1.9],
      [6, 69, 1.9],
      [6, 72, 1.9],
    ],
    steps: [
      {
        title: 'Two buzzy octaves',
        module: 'osc',
        why: 'A 70s string machine is bright sawtooths at two octaves. OSC 2 up an octave with plenty of TONE MOD acts as the second saw.',
        set: {
          'osc1.saw': true,
          'osc2.level': 8,
          'osc2.pitch': 12,
          'osc2.toneMod': 6,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1) as a sawtooth.',
          'osc2.level': 'OSC 2 in strongly. It is the upper octave that makes the sound bright.',
          'osc2.pitch': 'OSC 2 an octave above OSC 1.',
          'osc2.toneMod':
            'OSC 2 is a square; TONE MOD cuts a gap into each half so it buzzes more like a saw. It is a DeepMind control, not pulse-width modulation.',
        },
        listen:
          'a bright, buzzy two-octave tone. Pull TONE MOD down to hear the upper octave turn hollow.',
      },
      {
        title: 'Bright and thin',
        module: 'filter',
        why: 'The low-pass VCF (voltage-controlled filter) is left mostly open, and the HPF (high-pass filter), which works on the mix of all voices, takes out the body so the strings sit high.',
        set: {
          'vcf.freq': 7.5,
          'vcf.kybd': 5,
          'hpf.freq': 5,
        },
        notes: {
          'vcf.freq': 'only the harshest top is trimmed.',
          'vcf.kybd': 'keyboard tracking, so high notes keep their sparkle.',
          'hpf.freq':
            'the lows are cut. It is why the sound is thin and old-fashioned; lower it for a fuller, modern string pad.',
        },
        listen:
          'play low chords and sweep HPF FREQ from 0 to 5. The weight drains away and the strings float above where a bass line would go.',
      },
      {
        title: 'A bowed attack',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope gives a bowed start instead of a keyboard hit. Press VCA to select it on the shared faders, with CURVES off.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 4,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 5,
          'vca.level': 2,
        },
        notes: {
          'vcaEnv.attack': 'a moderate fade-in, like a bow starting to move.',
          'vcaEnv.sustain': 'full level while held; D has no effect.',
          'vcaEnv.release': 'a medium fade after release.',
          'vca.level': 'a small lift to make up for the thinned low end.',
        },
        listen:
          'chords arriving softly rather than with a click. Play fast chords to hear the attack smooth them.',
      },
      {
        title: 'The ensemble',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. CHORUS-D is a dimensional chorus with four buttons; pressing several gives the heavy ensemble swirl of a string machine. Slot 1 type Chorus-D, with Sw1 and Sw3 ON as well as 2.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'chorus-d',
          'fx1.chorus-d.sw1': 'ON',
          'fx1.chorus-d.sw3': 'ON',
          'fx1.chorus-d.mix': 70,
        },
        notes: {
          'fx1.chorus-d.sw3': 'a deeper, busier chorus than one button alone.',
          'fx1.chorus-d.mix':
            'mostly effect, as the ensemble circuit is most of a string machine’s character. At 0 you hear the plain saw and square.',
        },
        listen:
          'a thick, swirling shimmer in held chords, the sound of a Solina string machine. Switch the extra buttons off to hear it calm down.',
      },
    ],
    context: {
      'hpf.freq':
        'In this sound: why it sounds thin and old-fashioned. Lower it for a fuller, modern string pad.',
      'fx1.chorus-d.mix':
        'In this sound: the ensemble swirl. At 0 you hear the plain saw and square.',
      'osc2.level': 'In this sound: the upper octave that makes it bright.',
    },
    tweaks: [
      {
        id: 'fx1.chorus-d.sw3',
        try: 'Switch button 3 off and on',
        hear: 'A gentler shimmer, then the deep swirl.',
      },
      {
        id: 'hpf.freq',
        try: 'Move between 2 and 6',
        hear: 'From a full orchestra to a thin, distant section.',
      },
    ],
  },
  {
    id: 'breathy-flute',
    name: 'Breathy Flute',
    ref: 'A near-pure tone with a puff of breath at the start and a late vibrato, a 1970s prog-rock synth flute',
    artist: '70s progressive rock',
    tags: ['wind', 'prog', '70s'],
    level: 2,
    blurb: 'A soft, pure lead with a breath at the start and a gentle vibrato.',
    how: 'A flute is close to a pure tone with breath noise around it. A square filtered low with no resonance loses nearly all its harmonics and comes close to a sine. NOISE adds the breath, and a VCF envelope opens the filter a little at the start of each note, like the puff of air that starts a flute note. LFO 1 brings in a late vibrato.',
    bpm: 84,
    riff: [
      [0, 72, 0.9],
      [1, 74, 0.45],
      [1.5, 76, 0.45],
      [2, 79, 1.4],
      [3.5, 77, 0.45],
      [4, 76, 0.9],
      [5, 74, 0.9],
      [6, 72, 1.8],
    ],
    steps: [
      {
        title: 'One note at a time',
        module: 'mode',
        why: 'A flute plays one note at a time, and players slur from note to note. POLYPHONY and PORTAMENTO set that up.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono',
          'glide.time': 0.8,
        },
        notes: {
          'voice.mode':
            'set in POLY EDIT. Only one note sounds at a time, so a new key takes over from the last.',
          'glide.time':
            'a short pitch glide between notes, so legato lines slur slightly. Longer sounds like a slide whistle.',
        },
        listen:
          'play a quick line with overlapping notes. Each note glides a little into the next.',
      },
      {
        title: 'A near-pure tone',
        module: 'osc',
        why: 'A flute is close to a pure tone. A square wave filtered hard loses almost all its harmonics and comes close to a sine.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'vcf.freq': 3.6,
          'vcf.kybd': 10,
        },
        notes: {
          'osc1.pulse':
            'OSC 1 (oscillator 1) plays only its square, which has fewer harmonics than a saw.',
          'vcf.freq':
            'the VCF (voltage-controlled filter) is a low-pass filter; set low, it strips the square down to nearly its fundamental. Raise it and the flute turns reedy, like an oboe or clarinet.',
          'vcf.kybd':
            'full keyboard tracking. The cutoff follows the notes exactly, so every note keeps the same soft colour.',
        },
        listen: 'a soft, hooting tone. Sweep FREQ up and down to hear it move from flute to reed.',
      },
      {
        title: 'Breath',
        module: 'mixer',
        why: 'Breath noise and a small puff of brightness at the start of each note, like the air that starts a flute note. VCF envelope (press VCF, CURVES off) A 1 (4 ms), D 4 (180 ms), S 2 (20 %), R 3.5 (120 ms)',
        set: {
          'noise.level': 7,
          'vcf.env': 2.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 1,
          'vcfEnv.decay': 4,
          'vcfEnv.sustain': 2,
          'vcfEnv.release': 3.5,
        },
        notes: {
          'noise.level':
            'white noise, shaped by the filter into breath. More sounds like a pan pipe.',
          'vcf.env': 'how far the VCF envelope lifts the cutoff on each note, a small amount.',
          'vcfEnv.release': 'the filter opens for a moment and settles back.',
        },
        listen:
          'a short "chiff" of air at the front of each note, then a quieter breath under the tone.',
      },
      {
        title: 'A soft start',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope shapes the loudness of each note. Press VCA to select it, with CURVES off.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 2.5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 3.2,
          'vca.level': 4,
        },
        notes: {
          'vcaEnv.attack': 'a short attack, just enough so notes do not click.',
          'vcaEnv.sustain': 'full level while held; D has no effect.',
          'vcaEnv.release': 'a short fade after release, so phrases stay clean.',
          'vca.level': 'a lift, since the heavy filtering makes the tone quiet.',
        },
        listen:
          'notes starting softly, like a player’s tongue, and ending cleanly between phrases.',
      },
      {
        title: 'Late vibrato',
        module: 'lfo',
        why: 'LFO 1 (low-frequency oscillator 1) bends the pitch for vibrato, held back so long notes start straight as a flautist plays them.',
        set: {
          'osc1.pitchMod': 0.9,
          'lfo1.rate': 5.2,
          'lfo1.delay': 3.5,
        },
        notes: {
          'osc1.pitchMod': 'a gentle pitch swing on both oscillators. More sounds wobbly.',
          'lfo1.rate': 'the vibrato speed.',
          'lfo1.delay': 'the vibrato fades in after most of a second.',
        },
        listen: 'hold a note. It starts straight and the vibrato grows. Quick notes stay steady.',
      },
      {
        title: 'A small hall',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. A hall reverb with a low mix places the flute in a room without blurring it.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'hallrev',
          'fx1.hallrev.mix': 25,
        },
        notes: {
          'fx1.type': 'a concert hall.',
          'fx1.hallrev.mix': 'a quarter reverb, enough to give the flute air.',
        },
        listen: 'a soft tail after each phrase. Set Mix to 0 and the flute sounds close and dry.',
      },
    ],
    context: {
      'vcf.freq':
        'In this sound: how pure the tone is. Raise it and the flute turns into a reedy oboe or clarinet.',
      'noise.level': 'In this sound: the breath. More sounds like a pan pipe.',
      'lfo1.delay': 'In this sound: how long a held note stays straight before the vibrato starts.',
    },
    tweaks: [
      {
        id: 'noise.level',
        try: 'Move between 0 and 8',
        hear: 'From a clean synth tone to a breathy, pan-pipe sound.',
      },
      {
        id: 'vcf.freq',
        try: 'Move between 3 and 5.5',
        hear: 'From a soft flute to a nasal reed.',
      },
    ],
  },
  {
    id: 'laser-zap',
    name: 'Laser Zap',
    ref: 'A bright zap diving two octaves in an instant, straight out of 1970s and 1980s science-fiction films',
    artist: 'Sci-fi soundtracks',
    tags: ['fx', 'sci-fi', '80s'],
    level: 1,
    blurb: 'A short, bright zap whose pitch dives nearly two octaves in a fraction of a second.',
    how: 'The MOD envelope is sent to the pitch of both oscillators with PITCH MOD almost at the top, so every note starts about two octaves high and drops straight down. With no sustain in either envelope, the whole zap is over in a moment. Sync on OSC 2 adds a tearing edge as it falls, and a ping-pong delay throws the zaps across the room.',
    bpm: 120,
    riff: [
      [0, 72, 0.3],
      [0.75, 72, 0.3],
      [1.5, 76, 0.3],
      [2.5, 69, 0.3],
      [3, 74, 0.3],
    ],
    steps: [
      {
        title: 'A bright, synced tone',
        module: 'osc',
        why: 'A bright, synced tone to be thrown down in pitch. Sync makes the fall sound harsh and electric rather than like a slide whistle.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'osc2.sync': true,
          'osc2.level': 8,
          'osc2.pitch': 7,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) as a sawtooth.',
          'osc2.sync':
            'hard sync. OSC 2 restarts every time OSC 1 does, so moving the pitch tears the tone instead of just detuning.',
          'osc2.level': 'OSC 2 loud, so the synced edge is clear.',
          'osc2.pitch':
            'OSC 2 set a fifth up. With sync on this sets a bright, cutting overtone rather than a separate note.',
        },
        listen:
          'a hard, nasal buzz. Switch SYNC off to hear it turn into two plain notes a fifth apart.',
      },
      {
        title: 'A big pitch drop',
        module: 'mod',
        why: 'The MOD envelope (the DeepMind’s third envelope, used for modulation) is sent to the pitch of both oscillators. On each note it throws them far up.',
        set: {
          'ui.page': 'osc',
          'osc1.pmSrc': 'modEnv',
          'osc1.pmMode': 'both',
          'osc1.pitchMod': 8,
        },
        notes: {
          'osc1.pmSrc':
            'set in OSC EDIT. OSC 1’s PITCH MOD fader now bends pitch with the MOD envelope instead of LFO 1.',
          'osc1.pmMode':
            'both oscillators move together, so the synced sound stays intact as it falls.',
          'osc1.pitchMod':
            'nearly two octaves of bend. Lower gives a short "pew", higher a long dive.',
        },
        listen:
          'each note now starts very high and drops only partway, then hangs out of tune. The MOD envelope still has its init settings, which hold at half level; the next step fixes that.',
      },
      {
        title: 'Make it fall fast',
        module: 'env',
        why: 'The MOD envelope’s shape decides how the pitch falls. Press MOD to point the shared A, D, S and R faders at it, with CURVES off.',
        set: {
          'env.select': 'mod',
          'env.curves': false,
          'modEnv.attack': 0,
          'modEnv.decay': 3.8,
          'modEnv.sustain': 0,
          'modEnv.release': 3,
        },
        notes: {
          'modEnv.attack': 'the pitch jumps to the top instantly.',
          'modEnv.sustain':
            'the pitch falls back to the played note in about a sixth of a second. Longer turns the zap into a slow bomb drop.',
          'modEnv.release': 'a short release.',
        },
        listen:
          'a fast "pew" at the start of each note, with the synced edge tearing as it drops. Sweep D to hear it lengthen.',
      },
      {
        title: 'A short burst',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope makes the whole zap a short burst that ends by itself. Press VCA to select it, with CURVES off.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 4.3,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 3.5,
          'vca.level': 3,
        },
        notes: {
          'vcaEnv.attack': 'full level at once.',
          'vcaEnv.sustain': 'the sound dies just after the pitch has finished falling.',
          'vcaEnv.release': 'a short tail if you let go early.',
          'vca.level': 'a lift for the short sound.',
        },
        listen: 'tap a key. The zap falls and stops on its own, with no drone left at the bottom.',
      },
      {
        title: 'Throw it across the room',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. A ping-pong delay throws each zap from side to side.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'delay',
          'fx1.delay.mod': 'P-P',
          'fx1.delay.tim': 250,
          'fx1.delay.mix': 30,
        },
        notes: {
          'fx1.delay.mod': 'ping-pong, so the echoes alternate between left and right.',
          'fx1.delay.tim': 'a quarter of a second between echoes.',
          'fx1.delay.mix': 'the echoes sit behind the dry zap.',
        },
        listen:
          'on headphones, each zap bouncing across the room. Fire several quickly and they overlap into a sci-fi battle.',
      },
    ],
    context: {
      'osc1.pitchMod':
        'In this sound: how far the pitch falls. Lower gives a short "pew", higher a long dive.',
      'modEnv.decay':
        'In this sound: how fast the fall is. Longer turns the zap into a slow bomb drop.',
      'osc2.sync': 'In this sound: the tearing edge. Switch it off for a smoother, rounder zap.',
    },
    tweaks: [
      {
        id: 'modEnv.decay',
        try: 'Move between 3 and 5.5',
        hear: 'A tight zap at 3, a long falling whistle at 5.5.',
      },
      {
        id: 'osc1.pitchMod',
        try: 'Move between 4 and 10',
        hear: 'From a short blip to a dive of three octaves.',
      },
    ],
  },
  {
    id: 'siren',
    name: 'Rising and Falling Siren',
    ref: 'A held note sliding up and down an octave, the siren that wails through rave and hardcore',
    artist: 'Early-90s rave',
    tags: ['fx', 'rave', '90s'],
    level: 1,
    blurb: 'A held note that slides up and down over an octave, like an emergency siren.',
    how: 'LFO 1 is a slow triangle, and OSC 1’s PITCH MOD sends it to the pitch of both oscillators, far enough to swing about an octave either way. A held note therefore rises and falls smoothly and keeps doing so. Two squares a fifth apart give it the hard, hooting tone of a siren.',
    bpm: 90,
    riff: [[0, 69, 7.8]],
    steps: [
      {
        title: 'One note at a time',
        module: 'mode',
        why: 'A siren is a single voice that slides continuously. POLYPHONY set to MONO keeps it to one note.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono',
        },
        notes: {
          'voice.mode':
            'set in POLY EDIT. One note sounds at a time, so held chords do not turn into a mess of sirens.',
        },
        listen: 'play two keys at once. Only one sounds.',
      },
      {
        title: 'Two hard squares',
        module: 'osc',
        why: 'Two square waves a fifth apart give the hard, hooting tone of a siren or horn.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc2.level': 7,
          'osc2.pitch': 7,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays only its square, a hollow, hooting wave.',
          'osc2.level': 'OSC 2 under OSC 1.',
          'osc2.pitch': 'OSC 2 a fifth above, which makes it sound like a two-tone horn.',
        },
        listen: 'a strong, bright interval. Lower OSC 2’s LEVEL to hear the single square alone.',
      },
      {
        title: 'A slow, deep LFO on pitch',
        module: 'lfo',
        why: 'LFO 1 (low-frequency oscillator 1) is a slow wave. Sent to pitch through OSC 1’s PITCH MOD, it swings the note up and down.',
        set: {
          'ui.page': 'lfo1',
          'lfo1.shape': 'tri',
          'lfo1.rate': 3.6,
          'osc1.pitchMod': 6,
        },
        notes: {
          'lfo1.shape':
            'glides up and down evenly. SQUARE would jump between two notes, like a European two-tone siren.',
          'lfo1.rate': 'about one rise and fall every two seconds. Faster sounds more urgent.',
          'osc1.pitchMod':
            'about an octave either way. At 3 it is a gentle wobble; at 7 it sweeps well over an octave.',
        },
        listen:
          'a held note wailing up and down on its own. Try SQUARE on LFO 1 to hear the two-tone version.',
      },
      {
        title: 'Always on',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope holds the siren as long as the key is down, and the filter opens up so it is loud and bright. Press VCA to select the envelope, with CURVES off.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0.5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 4,
          'vcf.freq': 7.5,
        },
        notes: {
          'vcaEnv.sustain':
            'immediate and full level all the time the key is held. D has no effect at full sustain.',
          'vcaEnv.release': 'a short fade when you let go.',
          'vcf.freq':
            'the VCF (voltage-controlled filter) is a low-pass filter. It stays high here so the squares cut through.',
        },
        listen:
          'an unbroken, loud wail for as long as you hold. Lower FREQ to hear it get muffled and distant.',
      },
    ],
    context: {
      'lfo1.rate': 'In this sound: how fast the siren wails. Faster sounds more urgent.',
      'osc1.pitchMod':
        'In this sound: how far the pitch swings. At 3 it is a gentle wobble; at 7 it sweeps well over an octave.',
      'lfo1.shape':
        'In this sound: TRIANGLE glides up and down evenly. SQUARE jumps between two notes, like a European two-tone siren.',
    },
    tweaks: [
      {
        id: 'lfo1.shape',
        try: 'Switch between TRIANGLE and SQUARE',
        hear: 'A wailing siren, then a two-note "nee-naw".',
      },
      {
        id: 'lfo1.rate',
        try: 'Move between 3 and 5',
        hear: 'From a slow wail to a fast warble.',
      },
    ],
  },
  {
    id: 'thunder-rumble',
    name: 'Thunder Rumble',
    ref: 'Low, rolling noise that swells and fades like distant thunder, a radiophonic sound effect',
    artist: 'Radiophonic sound effects',
    tags: ['drone', 'ambient', '70s'],
    level: 2,
    blurb: 'A deep, rolling rumble of noise that swells and fades like distant thunder.',
    how: 'Only the noise is on, and the filter is almost shut, so what is left is the lowest part of the noise: a rumble. LFO 2 on S&GLIDE moves the cutoff slowly and at random, so the rumble rolls rather than hisses evenly. BOOST adds weight after the voices, and a long hall makes it sound far away.',
    bpm: 60,
    riff: [[0, 48, 6]],
    steps: [
      {
        title: 'Only noise',
        module: 'mixer',
        why: 'Only the noise is on. Thunder is noise with nearly everything but the deep end taken away.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': false,
          'osc2.level': 0,
          'noise.level': 10,
        },
        notes: {
          'osc1.pulse':
            'OSC 1 (oscillator 1) has no level fader, so its two waves are switched off to silence it.',
          'osc2.level': 'OSC 2 stays out.',
          'noise.level': 'white noise at full level.',
        },
        listen: 'a flat, bright hiss. It sounds like radio static until the filter shapes it.',
      },
      {
        title: 'Shut the filter almost all the way',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass filter. Shutting it nearly all the way leaves only the lowest part of the noise: a rumble.',
        set: {
          'vcf.freq': 3.2,
          'vcf.res': 2,
        },
        notes: {
          'vcf.freq': 'the hiss disappears. Raise it and the sound turns into wind or surf.',
          'vcf.res': 'a small resonance boost at the cutoff for a slightly hollow rumble.',
        },
        listen: 'sweep FREQ down from 10 to 3.2. The hiss becomes a low roar.',
      },
      {
        title: 'Make it roll',
        module: 'lfo',
        why: 'An LFO (low-frequency oscillator) moves the cutoff. LFO 2 is the filter’s LFO by default, and S&GLIDE makes it slide between random values, so the rumble rolls unevenly.',
        set: {
          'ui.page': 'lfo2',
          'lfo2.shape': 'sg',
          'lfo2.rate': 3,
          'vcf.lfo': 5,
        },
        notes: {
          'lfo2.shape':
            'sample and glide. It picks a new random value each cycle and slides to it. Set in LFO 2 EDIT.',
          'lfo2.rate': 'a new target every couple of seconds.',
          'vcf.lfo':
            'the VCF’s LFO fader, how much the rumble rolls. At 0 it is a steady low roar.',
        },
        listen: 'the rumble swelling and fading without a pattern, like thunder rolling.',
      },
      {
        title: 'Swell, weight and level',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) envelope swells the thunder in and lets it roll off slowly. Press VCA to select it, with CURVES off. BOOST adds weight after the voices are mixed.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 6,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 7.2,
          'hpf.boost': true,
          'vca.level': 5,
        },
        notes: {
          'vcaEnv.sustain': 'a slow swell to full level. D has no effect.',
          'vcaEnv.release': 'a long fade after release.',
          'hpf.boost':
            '12 dB of bass boost on the mixed sound, here a shelf below about 110 Hz. It is the weight you feel on big speakers.',
          'vca.level': 'the filter throws most of the noise away, so the level goes to the top.',
        },
        listen:
          'a deep rumble that swells in and dies slowly. Switch BOOST off on good speakers to hear the floor go.',
      },
      {
        title: 'Far away',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. A long hall pushes the thunder far away.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'hallrev',
          'fx1.hallrev.dcy': 4.5,
          'fx1.hallrev.mix': 40,
        },
        notes: {
          'fx1.type': 'a concert hall reverb.',
          'fx1.hallrev.dcy': 'a long tail, so the rumble keeps rolling after you let go.',
          'fx1.hallrev.mix': 'enough reverb to make it sound distant.',
        },
        listen:
          'the thunder carrying on after the key is released. Lower Mix to bring it close overhead.',
      },
    ],
    context: {
      'vcf.freq': 'In this sound: how deep the rumble is. Raise it and it turns into wind or surf.',
      'vcf.lfo': 'In this sound: how much the rumble rolls. At 0 it is a steady low roar.',
      'hpf.boost': 'In this sound: the weight you feel on big speakers.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Move between 1.5 and 4',
        hear: 'From a floor-shaking rumble to a distant roar with some hiss in it.',
      },
      {
        id: 'lfo2.rate',
        try: 'Move between 2 and 5',
        hear: 'Slow rolling thunder, then a restless, crackling rumble.',
      },
    ],
  },
  {
    id: 'dark-drone',
    name: 'Dark Evolving Drone',
    ref: 'A low, restless drone of slow movements that never line up, dark ambient of the kind Lustmord makes',
    artist: 'Lustmord',
    tags: ['drone', 'dark ambient', '90s'],
    level: 3,
    blurb: 'A low, heavy drone that keeps changing slowly and never settles.',
    how: 'Three slow movements run at once and never line up: LFO 1 sweeps OSC 1’s pulse width, LFO 2 moves OSC 2’s TONE MOD, and OSC DRIFT pulls each voice’s tuning about at random. OSC 2 sits an octave down and slightly off, so the two beat against each other. The filter keeps it dark, and a long hall blurs every change.',
    bpm: 60,
    riff: [
      [0, 36, 7.8],
      [0, 43, 7.8],
    ],
    steps: [
      {
        title: 'Saw and a swept square',
        module: 'osc',
        why: 'OSC 1 plays both its waves, and LFO 1 (low-frequency oscillator 1) slowly sweeps the square’s pulse width. That is the first of three slow movements.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': true,
          'ui.page': 'osc',
          'osc1.pwmSrc': 'lfo1',
          'osc1.pwm': 6,
          'lfo1.rate': 1.6,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays saw and square together, for a thick base.',
          'osc1.pwmSrc':
            'set in OSC EDIT. PWM (pulse-width modulation) now sweeps the square’s width with LFO 1.',
          'osc1.pwm':
            'with a source chosen, this sets how far the width is swept, not the width itself.',
          'lfo1.rate': 'one sweep about every eight seconds.',
        },
        listen: 'hold a low note. The tone slowly thins and thickens.',
      },
      {
        title: 'A moving octave underneath',
        module: 'osc',
        why: 'OSC 2 goes an octave down and a fraction flat, and LFO 2 moves its TONE MOD at a different speed, so the two movements never line up.',
        set: {
          'osc2.level': 8,
          'osc2.pitch': -11.85,
          'osc2.tmSrc': 'lfo2',
          'osc2.toneMod': 7,
          'lfo2.rate': 1.2,
        },
        notes: {
          'osc2.level': 'OSC 2 in strongly under OSC 1.',
          'osc2.pitch': 'just short of an octave down, so the two beat slowly against each other.',
          'osc2.tmSrc':
            'set in OSC EDIT. LFO 2 now moves OSC 2’s TONE MOD, which cuts a gap into its square to change the colour.',
          'osc2.toneMod': 'how far LFO 2 moves the tone.',
          'lfo2.rate': 'one cycle every ten seconds, slightly slower than LFO 1.',
        },
        listen: 'a deep, beating octave under the drone whose colour moves on its own slow cycle.',
      },
      {
        title: 'Let the tuning wander',
        module: 'osc',
        why: 'OSC DRIFT pulls each voice’s tuning about at random, the third slow movement. It is set in POLY EDIT.',
        set: {
          'ui.page': 'poly',
          'voice.drift': 8,
        },
        notes: {
          'voice.drift':
            'high drift, so each voice wanders out of tune on its own. At OFF the drone is steadier and more mechanical.',
        },
        listen: 'hold a chord. The intervals slowly go sour and back, so the drone never settles.',
      },
      {
        title: 'Dark and slow',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass filter that keeps the drone dark. The VCA (voltage-controlled amplifier) envelope makes it fade in and out slowly. Press VCA to select it, with CURVES off.',
        set: {
          'vcf.freq': 4,
          'vcf.res': 3.5,
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 7,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 7.5,
        },
        notes: {
          'vcf.freq': 'how dark the drone is. Most of the brightness is gone, leaving weight.',
          'vcf.res':
            'resonance at the cutoff, so the moving harmonics ring through the dark filter.',
          'vcaEnv.sustain': 'a very slow fade-in to full level. D has no effect.',
          'vcaEnv.release': 'a long fade after release.',
        },
        listen:
          'notes that rise out of nothing and sink away slowly. Sweep FREQ up to hear what the filter is hiding.',
      },
      {
        title: 'A long hall',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. A long, big hall blurs every change in the drone.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'hallrev',
          'fx1.hallrev.dcy': 4.9,
          'fx1.hallrev.siz': 150,
          'fx1.hallrev.mix': 40,
        },
        notes: {
          'fx1.type': 'a concert hall.',
          'fx1.hallrev.siz': 'the longest tail and a big room.',
          'fx1.hallrev.mix': 'the drone is pushed back into a large space, as dark ambient does.',
        },
        listen:
          'the slow movements smearing into one another. Set Mix to 0 to hear the changes more sharply.',
      },
    ],
    context: {
      'voice.drift':
        'In this sound: the slow, uneasy tuning. At OFF the drone is steadier and more mechanical.',
      'osc2.toneMod': 'In this sound: how far LFO 2 moves OSC 2’s tone.',
      'osc1.pwm': 'In this sound: how far LFO 1 sweeps the square’s width.',
      'vcf.freq': 'In this sound: how dark the drone is.',
    },
    tweaks: [
      {
        id: 'voice.drift',
        try: 'Move between 0 and 10',
        hear: 'From a steady drone to one that sours and wanders.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 7',
        hear: 'A ringing tone appears inside the drone and moves with the sweeps.',
      },
    ],
  },
  {
    id: 'berlin-sequence',
    name: 'Berlin School Sequence',
    ref: 'Tangerine Dream’s mid-1970s Berlin School: a resonant sawtooth sequence opening and closing over many bars',
    artist: 'Tangerine Dream',
    tags: ['seq', 'electronic', '70s'],
    level: 2,
    blurb: 'A driving, resonant sawtooth pattern whose filter opens and closes over many bars.',
    how: 'The arpeggiator runs up and down a held chord over two octaves in sixteenth notes. Each note is a short sawtooth through a resonant filter with a quick pluck from the VCF envelope. LFO 2, very slow, sweeps the cutoff so the same pattern goes from muffled to bright and back. A ping-pong delay adds echoes that land on later steps of the pattern.',
    bpm: 120,
    riff: [
      [0, 45, 7.8],
      [0, 52, 7.8],
      [0, 57, 7.8],
      [0, 60, 7.8],
    ],
    steps: [
      {
        title: 'An up-down arpeggio',
        module: 'mode',
        why: 'The arpeggiator plays held notes one after another, so one held chord becomes a running sequence. This is the engine of the whole sound.',
        set: {
          'arp.on': true,
          'arp.rate': 3.9,
          'arp.gate': 5,
          'ui.page': 'arp',
          'arp.mode': 'updown',
          'arp.octaves': 2,
        },
        notes: {
          'arp.on': 'the arpeggiator starts as soon as you hold a chord.',
          'arp.rate':
            'the master tempo. The arpeggiator plays four notes to the beat, so these are sixteenth notes.',
          'arp.gate':
            'each note lasts half its step. Shorter gives staccato blips; longer makes the notes join up.',
          'arp.octaves':
            'set in ARP EDIT. The notes climb through two octaves and come back, which gives the rolling shape. RANDOM would lose the pattern.',
        },
        listen:
          'hold a minor chord. A steady sixteenth-note pattern rolls up and down. It is plain and bright for now.',
      },
      {
        title: 'A sawtooth',
        module: 'osc',
        why: 'Only OSC 1’s sawtooth is on. A saw has every harmonic, which gives the resonant filter plenty to bite into.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
        },
        notes: {
          'osc1.pulse':
            'OSC 1 (oscillator 1) plays only its saw. OSC 2 stays at its init level of off.',
        },
        listen:
          'no change if you started from the init patch, which already has only the saw on. Switch the square on for a moment to hear the tone thicken, then off again.',
      },
      {
        title: 'A resonant pluck',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass filter with RES (resonance) turned well up, and its envelope blips it open on each note. This is the squelchy Berlin pluck. VCF envelope (press VCF, CURVES off) A 0, D 3.4 (110 ms), S 0, R 3 (73 ms)',
        set: {
          'vcf.freq': 3.6,
          'vcf.res': 6.5,
          'vcf.kybd': 4,
          'vcf.env': 3.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.4,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3,
        },
        notes: {
          'vcf.freq': 'a dark resting point, so each note starts muffled.',
          'vcf.res': 'a strong boost at the cutoff that makes every note ring and squelch.',
          'vcf.kybd':
            'keyboard tracking, so the upper octave of the pattern opens a little further.',
          'vcf.env': 'how far each note snaps the filter open.',
          'vcfEnv.release': 'open instantly and closed again in about a tenth of a second.',
        },
        listen: 'a "bow" on the front of each note. Sweep D to hear the pluck tighten and loosen.',
      },
      {
        title: 'A slow sweep',
        module: 'lfo',
        why: 'LFO 2 (low-frequency oscillator 2) is the filter’s LFO by default. A slow triangle sweeps the cutoff so the same pattern goes from muffled to bright and back over several bars. The VCA (voltage-controlled amplifier) envelope is tidied here too (press VCA, CURVES off).',
        set: {
          'ui.page': 'lfo2',
          'lfo2.shape': 'tri',
          'lfo2.rate': 2.4,
          'vcf.lfo': 5.5,
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 2.5,
          'vca.level': 2,
        },
        notes: {
          'lfo2.rate': 'one sweep about every four seconds, a couple of bars at this tempo.',
          'vcf.lfo': 'the VCF’s LFO fader, how far the sweep opens and closes the pattern.',
          'vcaEnv.release':
            'notes start at once and stop almost as soon as each gate ends, so the gaps stay clean.',
          'vca.level': 'a small lift.',
        },
        listen:
          'leave the chord held. The sequence slowly brightens and darkens without you touching anything.',
      },
      {
        title: 'Echoes',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. A ping-pong delay adds echoes to the pattern, bouncing between the speakers.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'delay',
          'fx1.delay.mod': 'P-P',
          'fx1.delay.tim': 375,
          'fx1.delay.mix': 28,
        },
        notes: {
          'fx1.delay.mod': 'ping-pong, so echoes alternate left and right.',
          'fx1.delay.tim':
            'a dotted eighth at 120 BPM, three sixteenths, so each echo lands three steps later, on a later note of the pattern, and makes it busier.',
          'fx1.delay.mix': 'echoes sit behind the dry sequence.',
        },
        listen:
          'the pattern gaining a second, echoed layer. Set Time to 250 to hear the echoes land two steps later instead.',
      },
    ],
    context: {
      'vcf.lfo': 'In this sound: how far the slow sweep opens and closes the pattern.',
      'lfo2.rate': 'In this sound: how many bars one sweep takes.',
      'vcf.res': 'In this sound: the squelchy ring on each note.',
      'arp.mode': 'In this sound: UP-DOWN gives the rolling shape. RANDOM loses the pattern.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Move between 2.5 and 6',
        hear: 'From a dark pulse to a bright, buzzing sequence.',
      },
      {
        id: 'arp.octaves',
        try: 'Try 1 and 3',
        hear: 'A tight, repetitive figure, then a wide, sweeping one.',
      },
    ],
  },
  {
    id: 'trance-gate',
    name: 'Trance Gate Pad',
    ref: 'A sustained pad chopped into hard eighth notes by a square tremolo, the late-1990s trance gate',
    artist: 'Late-90s trance',
    tags: ['pad', 'trance', '90s'],
    level: 2,
    blurb: 'A held pad chord chopped into a steady rhythm of eighth notes.',
    how: 'The synth plays an ordinary sustained pad. The rhythm comes from the AUTO-PAN effect set as a tremolo: with PHASE at 0 both sides move together, a square WAVE makes it switch rather than swell, and full DEPTH takes the level to silence between beats. SPEED at 4.4 Hz is eighth notes at 132 BPM. A hall after it softens the edges.',
    bpm: 132,
    riff: [
      [0, 57, 3.9],
      [0, 60, 3.9],
      [0, 64, 3.9],
      [4, 55, 3.9],
      [4, 59, 3.9],
      [4, 62, 3.9],
    ],
    steps: [
      {
        title: 'A bright, full pad',
        module: 'osc',
        why: 'A plain, bright pad is the raw material. The chopping comes later from the effects, so the synth itself just holds the chord.',
        set: {
          'osc1.saw': true,
          'osc2.level': 7,
          'osc2.pitch': 0.12,
          'vcf.freq': 7,
          'vcf.kybd': 5,
          'hpf.freq': 2,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1) as a sawtooth.',
          'osc2.pitch': 'OSC 2 a tenth of a semitone sharp, so the two beat and the pad gets wide.',
          'vcf.kybd':
            'the VCF (voltage-controlled filter) is a low-pass filter left fairly open for brightness, with keyboard tracking to keep high chords clear.',
          'hpf.freq':
            'the HPF (high-pass filter) on the mixed voices removes only the deepest rumble.',
        },
        listen: 'a bright, slightly chorused pad. Hold a chord; it does not move yet.',
      },
      {
        title: 'Held chords',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope just holds the chord steady. Press VCA to select it on the shared faders, with CURVES off.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 1.5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 4.5,
        },
        notes: {
          'vcaEnv.attack': 'a quick start that avoids a click.',
          'vcaEnv.sustain': 'full level while held; D has no effect.',
          'vcaEnv.release': 'a short fade after release.',
        },
        listen: 'an even, held pad with no movement. That steadiness is what the gate will chop.',
      },
      {
        title: 'Chop it',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. AUTO-PAN, set as a tremolo, chops the pad into eighth notes.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'auto-pan',
          'fx1.auto-pan.phs': 0,
          'fx1.auto-pan.wav': 50,
          'fx1.auto-pan.dep': 100,
          'fx1.auto-pan.spd': 4.4,
        },
        notes: {
          'fx1.auto-pan.phs':
            'both sides move together, so it chops the level instead of panning. At 180 the pad jumps from speaker to speaker.',
          'fx1.auto-pan.wav': 'a hard on-off square. Towards −50 the chops become a smooth pulse.',
          'fx1.auto-pan.dep': 'the level goes to silence between beats.',
          'fx1.auto-pan.spd': 'eighth notes at 132 BPM. Halve it for quarter notes.',
        },
        listen:
          'hold a chord and hear it stutter in a steady rhythm, the gated pad of late-1990s trance.',
      },
      {
        title: 'A hall after the gate',
        module: 'fx',
        why: 'A hall reverb in slot 2 follows the gate. The slots run in a row, so the reverb softens the edges of the chops.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'hallrev',
          'fx2.hallrev.dcy': 2.4,
          'fx2.hallrev.mix': 25,
        },
        notes: {
          'fx2.type': 'a concert hall.',
          'fx2.hallrev.dcy': 'a medium tail.',
          'fx2.hallrev.mix':
            'how much the reverb fills the gaps. More blurs the rhythm; less keeps it hard.',
        },
        listen:
          'faint reverb in the silences between chops. Raise Mix to hear the gate turn into a pulse.',
      },
    ],
    context: {
      'fx1.auto-pan.wav':
        'In this sound: how hard the chops are. Towards −50 they become a smooth pulse.',
      'fx1.auto-pan.spd': 'In this sound: the rhythm. Half it for quarter notes.',
      'fx1.auto-pan.phs':
        'In this sound: at 0 the level chops; at 180 the pad jumps from speaker to speaker instead.',
      'fx2.hallrev.mix': 'In this sound: how much the reverb fills the gaps.',
    },
    tweaks: [
      {
        id: 'fx1.auto-pan.wav',
        try: 'Move from +50 to −50',
        hear: 'Hard chops, then a soft pulsing swell.',
      },
      {
        id: 'fx1.auto-pan.phs',
        try: 'Set to 180',
        hear: 'The chops alternate left and right.',
      },
    ],
  },
  {
    id: 'supersaw-stab',
    name: 'Supersaw Chord Stabs',
    ref: 'Short chord stabs smeared wide by detuned sawtooths, built for trance and big-room drops',
    artist: 'Trance',
    tags: ['keys', 'trance', '00s'],
    level: 2,
    blurb: 'Short, wide chord stabs made of many detuned sawtooths.',
    how: 'UNISON-4 puts four voices on every note and UNISON DETUNE spreads them well apart, so each note of the chord is a smear of sawtooths. That leaves three notes for a chord. The VCA envelope has no sustain, so each chord is a short stab, and a reverb gives it a tail. The HPF keeps the stack out of the bass.',
    bpm: 128,
    riff: [
      [0.5, 57, 0.3],
      [0.5, 60, 0.3],
      [0.5, 64, 0.3],
      [1.5, 57, 0.3],
      [1.5, 60, 0.3],
      [1.5, 64, 0.3],
      [2.5, 55, 0.3],
      [2.5, 59, 0.3],
      [2.5, 62, 0.3],
      [3.25, 55, 0.3],
      [3.25, 59, 0.3],
      [3.25, 62, 0.3],
    ],
    steps: [
      {
        title: 'Four voices per note, wide apart',
        module: 'mode',
        why: 'UNISON stacks several voices on every note, detuned against each other, which is the basis of a supersaw. On the DeepMind it is a POLYPHONY setting in POLY EDIT.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'uni4',
          'voice.detune': 7,
        },
        notes: {
          'voice.mode':
            'four voices on each note. With twelve voices that leaves three notes for a chord.',
          'voice.detune':
            'the four voices are spread well apart. Low sounds like one plain saw; high sounds huge and a little sour.',
        },
        listen:
          'hold a note and watch four voice lamps light. The note is thick and shimmering. Play a four-note chord and one note drops out.',
      },
      {
        title: 'A sawtooth and an octave above',
        module: 'osc',
        why: 'OSC 1’s sawtooth gives the stack its brightness, and OSC 2’s square an octave up adds sparkle.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'osc2.level': 6,
          'osc2.pitch': 12,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) as a sawtooth.',
          'osc2.level': 'OSC 2 lower than OSC 1, adding brightness rather than a second note.',
          'osc2.pitch': 'OSC 2 an octave above.',
        },
        listen:
          'the stack getting brighter and bigger on top. Pull OSC 2’s LEVEL down to hear the difference.',
      },
      {
        title: 'Bright, with the bass cut',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass filter left bright, with its envelope adding a snap. The HPF (high-pass filter), on the mix of all voices, takes out the low end. VCF envelope (press VCF, CURVES off) A 0, D 3.8 (150 ms), S 3 (30 %), R 3 (73 ms)',
        set: {
          'vcf.freq': 7.2,
          'vcf.env': 2.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.8,
          'vcfEnv.sustain': 3,
          'vcfEnv.release': 3,
          'hpf.freq': 3,
        },
        notes: {
          'vcf.freq': 'a bright resting point.',
          'vcf.env': 'a small extra lift on each chord.',
          'vcfEnv.release': 'the snap falls back quickly.',
          'hpf.freq': 'keeps the stack out of the bass so a kick and bass line have room.',
        },
        listen: 'a crisp edge at the front of each chord, and less boom on low chords.',
      },
      {
        title: 'A stab',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope turns each chord into a stab. Press VCA to select it, with CURVES off.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 4.4,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 3.6,
          'vca.level': 2.5,
        },
        notes: {
          'vcaEnv.attack': 'the chord hits at once.',
          'vcaEnv.sustain':
            'it dies in about a quarter of a second, even if held. Longer D gives a looser, more pad-like stab.',
          'vcaEnv.release': 'a short tail after release.',
          'vca.level': 'a lift, because short stabs sound quiet.',
        },
        listen: 'play an offbeat rhythm. Each chord punches and gets out of the way.',
      },
      {
        title: 'A tail',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. A hall reverb gives the stabs a tail.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'hallrev',
          'fx1.hallrev.dcy': 2.2,
          'fx1.hallrev.mix': 30,
        },
        notes: {
          'fx1.type': 'a concert hall.',
          'fx1.hallrev.dcy': 'the stab rings on in the room after it stops.',
          'fx1.hallrev.mix': 'stabs stay punchy with space behind them.',
        },
        listen:
          'short chords followed by a wide wash, as big-room trance uses them. Set Mix to 0 to hear them go dry and small.',
      },
    ],
    context: {
      'voice.detune':
        'In this sound: the width of each note. Low sounds like one plain voice; high sounds huge and a little sour.',
      'vcaEnv.decay': 'In this sound: how long each stab lasts.',
      'hpf.freq': 'In this sound: keeps the stack out of the bass.',
    },
    tweaks: [
      {
        id: 'voice.detune',
        try: 'Move between 2 and 10',
        hear: 'From a thin stab to a wide, shimmering wall.',
      },
      {
        id: 'vcaEnv.decay',
        try: 'Move between 3.5 and 6',
        hear: 'A tight click, then a longer, pad-like hit.',
      },
    ],
  },
  {
    id: 'phaser-pad',
    name: 'Phaser Pad',
    ref: 'A bright string pad with a slow phaser swirl running through it, Jarre’s "Équinoxe" sound',
    artist: 'Jean-Michel Jarre',
    tags: ['pad', 'electronic', '70s'],
    level: 1,
    blurb: 'A bright string pad with a slow, swirling sweep running through it.',
    how: 'A phaser copies the sound, shifts the phase of the copy and mixes the two, which cuts a row of notches out of the tone. The PHASER effect moves those notches slowly up and down, so the pad seems to swirl. It works best on a bright sound with plenty of harmonics, so the filter is left open.',
    bpm: 70,
    riff: [
      [0, 57, 3.8],
      [0, 64, 3.8],
      [0, 69, 3.8],
      [4, 55, 3.8],
      [4, 62, 3.8],
      [4, 67, 3.8],
    ],
    steps: [
      {
        title: 'A bright, thick saw',
        module: 'osc',
        why: 'A bright, thick sawtooth pad. A phaser needs plenty of harmonics to cut into, so the filter is left almost open.',
        set: {
          'osc1.saw': true,
          'osc2.level': 7,
          'osc2.pitch': 0.12,
          'vcf.freq': 7.8,
          'vcf.kybd': 4,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1) as a sawtooth.',
          'osc2.pitch': 'OSC 2 slightly sharp, so the two beat and thicken the pad.',
          'vcf.freq':
            'the VCF (voltage-controlled filter) is a low-pass filter. Nearly open here, it keeps the pad bright for the phaser.',
          'vcf.kybd': 'keyboard tracking, so high notes stay bright.',
        },
        listen: 'a bright, buzzy string-like pad with slow beating.',
      },
      {
        title: 'Swell in and out',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope makes the pad swell in and fade out. Press VCA to select it, with CURVES off.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 4.5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 6,
        },
        notes: {
          'vcaEnv.attack': 'a soft fade-in.',
          'vcaEnv.sustain': 'full level while held; D has no effect.',
          'vcaEnv.release': 'a long fade after release.',
        },
        listen: 'chords arriving gently and overlapping when you change them.',
      },
      {
        title: 'The phaser',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. A phaser mixes the sound with a phase-shifted copy, cutting notches in the tone, and moves those notches slowly up and down.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'phaser',
          'fx1.phaser.spd': 0.15,
          'fx1.phaser.dep': 85,
          'fx1.phaser.res': 60,
          'fx1.phaser.stg': 8,
          'fx1.phaser.mix': 50,
        },
        notes: {
          'fx1.phaser.spd': 'one sweep about every seven seconds, so the swirl is slow.',
          'fx1.phaser.dep': 'the notches travel a long way.',
          'fx1.phaser.res': 'sharpens the notches. More gives a whistling, metallic sweep.',
          'fx1.phaser.stg': 'more stages cut more notches, for a deeper swirl.',
          'fx1.phaser.mix': 'an even blend, where the notches are deepest.',
        },
        listen:
          'a slow, swirling sweep through held chords, like Jarre’s phased pads on Équinoxe. Set Mix to 0 to hear the plain pad.',
      },
    ],
    context: {
      'fx1.phaser.spd': 'In this sound: how slowly the swirl moves.',
      'fx1.phaser.res':
        'In this sound: how sharp the swirl is. More gives a whistling, metallic sweep.',
      'vcf.freq': 'In this sound: keeps the pad bright so the phaser has something to cut into.',
    },
    tweaks: [
      {
        id: 'fx1.phaser.spd',
        try: 'Move between 0.1 and 1.5',
        hear: 'From a slow swirl to a fast, watery wobble.',
      },
      {
        id: 'fx1.phaser.stg',
        try: 'Try 4, then 12',
        hear: 'A gentle sweep, then a deeper, more dramatic one.',
      },
    ],
  },
  {
    id: 'flanger-jet',
    name: 'Flanger Jet Sweep',
    ref: 'A roaring chord with a jet-plane whoosh swept through it, the flanged studio effect of 1970s rock',
    artist: '70s rock',
    tags: ['fx', 'rock', '70s'],
    level: 2,
    blurb: 'A roaring chord with a jet-plane whoosh sweeping slowly through it.',
    how: 'A flanger mixes the sound with a copy delayed by a few milliseconds and moves the delay, which sweeps a comb of notches up and down. With a lot of FEEDBACK the notches turn into sharp peaks, and the sweep becomes the whoosh of a jet passing overhead. Noise mixed into the sawtooth gives the flanger a full spread of frequencies to work on.',
    bpm: 70,
    riff: [
      [0, 52, 7.8],
      [0, 59, 7.8],
      [0, 64, 7.8],
    ],
    steps: [
      {
        title: 'Sawtooth and noise',
        module: 'mixer',
        why: 'A sawtooth with noise gives the flanger a full spread of frequencies to sweep through. The noise is what makes it sound like air.',
        set: {
          'osc1.saw': true,
          'noise.level': 8,
          'vcf.freq': 8,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1) as a sawtooth.',
          'noise.level': 'white noise well up. It is the airy part of the whoosh.',
          'vcf.freq':
            'the VCF (voltage-controlled filter), a low-pass filter, stays open so the noise keeps its hiss.',
        },
        listen: 'a chord with a loud rush of noise around it.',
      },
      {
        title: 'Held',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope holds the chord so the sweep has time to be heard. Press VCA to select it, with CURVES off.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 3.5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 5.5,
        },
        notes: {
          'vcaEnv.attack': 'a slightly soft start.',
          'vcaEnv.sustain': 'full level while held; D has no effect.',
          'vcaEnv.release': 'a long fade after release.',
        },
        listen: 'an even, held roar.',
      },
      {
        title: 'A slow flanger with heavy feedback',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. A flanger mixes the sound with a copy delayed by a few milliseconds and moves the delay, sweeping a comb of notches up and down.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'b',
          'fx1.type': 'flanger',
          'fx1.flanger.spd': 0.1,
          'fx1.flanger.wdl': 90,
          'fx1.flanger.wdr': 90,
          'fx1.flanger.mix': 60,
          'fx1.flanger.fd': 80,
        },
        notes: {
          'fx1.flanger.spd': 'one sweep every ten seconds, so the jet passes slowly.',
          'fx1.flanger.wdr': 'a deep sweep on both sides.',
          'fx1.flanger.mix': 'mostly effect, so the whoosh is strong.',
          'fx1.flanger.fd':
            'feedback, on PAGE 8-12. It turns the notches into sharp peaks. Negative values give a hollower sound.',
        },
        listen:
          'hold a chord for ten seconds and hear a whistling jet-plane sweep pass through it, the flanged whoosh of 1970s rock records.',
      },
    ],
    context: {
      'fx1.flanger.fd':
        'In this sound: how sharp and whistling the whoosh is. Negative values give a hollower sound.',
      'fx1.flanger.spd': 'In this sound: how slowly the jet passes.',
      'noise.level': 'In this sound: the airy part of the whoosh.',
    },
    tweaks: [
      {
        id: 'fx1.flanger.fd',
        try: 'Move between 0 and 90',
        hear: 'A soft swoosh, then a sharp, ringing jet.',
      },
      {
        id: 'noise.level',
        try: 'Pull down to 0',
        hear: 'Only the chord is flanged: more musical, less like an aircraft.',
      },
    ],
  },
  {
    id: 'reed-oboe',
    name: 'Reedy Oboe',
    ref: 'Thin, nasal pulse-wave woodwind with a delayed vibrato, as 1970s synth players voiced an oboe',
    artist: '70s synth soloists',
    tags: ['wind', 'classical', '70s'],
    level: 2,
    blurb: 'A thin, nasal woodwind lead with a vibrato that comes in on longer notes.',
    how: 'A narrow pulse wave has the hollow, nasal harmonics of a double reed. 2 POLE leaves more of that buzz in, and some resonance picks out a band of it the way the body of an oboe does. The note swells in quickly rather than clicking on, and LFO 1 adds vibrato only after a delay, as a player would on a held note.',
    bpm: 84,
    riff: [
      [0, 69, 0.9],
      [1, 71, 0.45],
      [1.5, 72, 0.45],
      [2, 74, 1.9],
      [4, 72, 0.9],
      [5, 71, 0.9],
      [6, 69, 1.9],
    ],
    steps: [
      {
        title: 'One note at a time',
        module: 'mode',
        why: 'An oboe plays one note at a time, and notes join like a breath. POLYPHONY and PORTAMENTO set that up.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono',
          'glide.time': 1,
        },
        notes: {
          'voice.mode': 'set in POLY EDIT. Only one note sounds at a time.',
          'glide.time': 'a short pitch glide between notes, so legato phrases slur.',
        },
        listen: 'play a slurred line. Each note slides a little into the next.',
      },
      {
        title: 'A narrow pulse',
        module: 'osc',
        why: 'A narrow pulse wave has the hollow, nasal harmonics of a double reed.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc1.pwm': 7,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays only its square (pulse) wave.',
          'osc1.pwm':
            'PWM is pulse-width modulation; with no source set, the fader sets the width. Well up makes a narrow, nasal pulse. Lower sounds more like a clarinet; higher, thinner and more like a shawm.',
        },
        listen:
          'sweep PWM from 0 to 7 on a held note. The tone goes from hollow to thin and reedy.',
      },
      {
        title: 'A reedy filter',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass filter. Set in the middle with resonance, it picks out a band of buzz the way the body of an oboe does.',
        set: {
          'vcf.twoPole': true,
          'vcf.freq': 5,
          'vcf.res': 4,
          'vcf.kybd': 7,
        },
        notes: {
          'vcf.twoPole': 'a gentler 12 dB per octave slope that leaves more of the buzz in.',
          'vcf.freq': 'trims the harshest top.',
          'vcf.res': 'resonance at the cutoff. It is the band of buzz that makes it reedy.',
          'vcf.kybd': 'strong keyboard tracking, so every note has the same reedy colour.',
        },
        listen: 'a nasal, honky tone. Pull RES to 0 and it sounds flatter.',
      },
      {
        title: 'A breathed start',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope makes the note swell in quickly rather than clicking on. Press VCA to select it, with CURVES off.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 2.8,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 9,
          'vcaEnv.release': 2.8,
          'vca.level': 2,
        },
        notes: {
          'vcaEnv.release': 'a short breathed start.',
          'vcaEnv.sustain': 'a small dip after the attack, as a player eases off.',
          'vcaEnv.attack': 'notes stop cleanly between phrases.',
          'vca.level': 'a small lift.',
        },
        listen: 'notes that start softly and end cleanly.',
      },
      {
        title: 'Delayed vibrato',
        module: 'lfo',
        why: 'LFO 1 (low-frequency oscillator 1) adds vibrato through OSC 1’s PITCH MOD, held back by DELAY TIME, as a player would on a held note.',
        set: {
          'lfo1.rate': 6.5,
          'lfo1.delay': 4.5,
          'osc1.pitchMod': 0.9,
        },
        notes: {
          'lfo1.rate': 'about five wobbles a second, a woodwind vibrato speed.',
          'lfo1.delay': 'notes stay straight for over a second before the vibrato fades in.',
          'osc1.pitchMod': 'a small pitch swing on both oscillators.',
        },
        listen: 'short notes stay steady; long ones start to sing.',
      },
    ],
    context: {
      'osc1.pwm':
        'In this sound: how nasal it is. Lower sounds like a clarinet; higher, thinner and more like a shawm.',
      'lfo1.delay': 'In this sound: how long a note holds before the vibrato comes in.',
      'vcf.res': 'In this sound: the band of buzz that makes it reedy.',
    },
    tweaks: [
      {
        id: 'osc1.pwm',
        try: 'Move between 0 and 8',
        hear: 'From a hollow clarinet to a thin, piercing reed.',
      },
      {
        id: 'osc1.pitchMod',
        try: 'Raise to 2',
        hear: 'A wide, operatic vibrato on the long notes.',
      },
    ],
  },
  {
    id: 'airport-loops',
    name: 'Airport Tape Loops',
    ref: 'Soft, round tones arriving at odd times and overlapping in echo, like the loops of Eno’s "Music for Airports"',
    artist: 'Brian Eno',
    tags: ['pad', 'ambient', '70s'],
    level: 2,
    blurb: 'Soft, round tones that come in at odd times, overlap and hang in a long echo.',
    how: 'A soft square with a quiet octave above it and a closed 2-pole filter give a mellow tone with no edge. Each note swells in and fades slowly, and the notes start at uneven times, so they overlap in changing ways like loops of different lengths. A long delay repeats every note, and an ambient reverb after it smears the repeats into one wash.',
    bpm: 60,
    riff: [
      [0, 65, 3],
      [1.5, 68, 3],
      [3, 60, 3.5],
      [5, 63, 2.5],
      [6.25, 56, 1.5],
    ],
    steps: [
      {
        title: 'A soft, round tone',
        module: 'osc',
        why: 'A soft square with a quiet octave above it gives a mellow tone with no edge.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc1.pwm': 1.5,
          'osc2.level': 6,
          'osc2.pitch': 12,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays only its square, hollow and plain.',
          'osc1.pwm':
            'PWM is pulse-width modulation; with no source set, the fader sets the width. Near 50 % the square stays round.',
          'osc2.pitch': 'OSC 2 an octave above, quiet, adding a little air on top.',
        },
        listen: 'a soft, woody tone. Lower OSC 2’s LEVEL to hear the air go.',
      },
      {
        title: 'Take the edge off',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass filter set low to take the edge off.',
        set: {
          'vcf.freq': 4.5,
          'vcf.twoPole': true,
          'vcf.kybd': 4,
        },
        notes: {
          'vcf.freq': 'a dark, soft resting point.',
          'vcf.twoPole':
            'a gentler 12 dB slope keeps the tone round. Off, the same FREQ sounds more muffled.',
          'vcf.kybd': 'keyboard tracking keeps high notes as soft as low ones.',
        },
        listen: 'a round, mellow tone with no bite.',
      },
      {
        title: 'Swell in, fade out',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope makes each note appear rather than start, and fade slowly so notes overlap. Press VCA to select it, with CURVES off.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 5.5,
          'vcaEnv.decay': 6,
          'vcaEnv.sustain': 7,
          'vcaEnv.release': 7.5,
        },
        notes: {
          'vcaEnv.attack': 'a slow swell, so no note has a start you can point to.',
          'vcaEnv.sustain': 'the note settles a little after the swell.',
          'vcaEnv.release': 'each note fades over more than two seconds, overlapping the next.',
        },
        listen:
          'play single notes at uneven times, like the overlapping loops of Eno’s Music for Airports. They drift in and blend.',
      },
      {
        title: 'A long echo in slot 1',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. A long delay in slot 1 repeats every note.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'delay',
          'fx1.delay.tim': 750,
          'fx1.delay.mix': 35,
        },
        notes: {
          'fx1.delay.tim':
            'each note comes back three quarters of a beat later at 60 BPM, so echoes land between the notes.',
          'fx1.delay.mix': 'the echoes sit clearly behind the notes.',
        },
        listen: 'each note repeating once, like a loop coming round.',
      },
      {
        title: 'Repeats that fade into the dark',
        module: 'fx',
        why: 'Feedback sends the echo back into the delay for more repeats, and a high-cut on the feedback makes each repeat duller than the last. These are on PAGE 8-12.',
        set: {
          'ui.fxPart': 'b',
          'fx1.delay.fbl': 50,
          'fx1.delay.fbr': 50,
          'fx1.delay.fhc': 2500,
        },
        notes: {
          'fx1.delay.fbr': 'how many times each note comes back. Higher gives a long trail.',
          'fx1.delay.fhc':
            'a high cut in the feedback path. Lower makes repeats fade into the dark sooner.',
        },
        listen: 'echoes fading and softening as they go, like old tape.',
      },
      {
        title: 'A wash of reverb after it',
        module: 'fx',
        why: 'An ambient reverb in slot 2. The slots run in a row, so it catches the notes and every echo and smears them into one wash.',
        set: {
          'ui.fxSlot': '2',
          'ui.fxPart': 'a',
          'fx2.type': 'ambverb',
          'fx2.ambverb.dcy': 6,
          'fx2.ambverb.siz': 80,
          'fx2.ambverb.mix': 45,
        },
        notes: {
          'fx2.ambverb.dcy': 'how long the wash hangs after notes and echoes stop.',
          'fx2.ambverb.siz': 'a big space.',
          'fx2.ambverb.mix': 'nearly half reverb, so the notes sit inside it.',
        },
        listen: 'a soft haze that stays after everything stops. Play a few notes and wait.',
      },
    ],
    context: {
      'vcaEnv.attack': 'In this sound: why the notes seem to appear rather than start.',
      'vcaEnv.release': 'In this sound: how much the notes overlap.',
      'fx1.delay.fbl': 'In this sound: how many times each note comes back.',
      'fx2.ambverb.dcy': 'In this sound: how long the wash hangs after the notes and echoes stop.',
      'vcf.twoPole':
        'In this sound: a softer slope, so the tone stays round. Off, the same FREQ sounds more muffled.',
    },
    tweaks: [
      {
        id: 'vcaEnv.attack',
        try: 'Move between 2 and 7',
        hear: 'From soft piano-like notes to tones that swell in from nowhere.',
      },
      {
        id: 'fx1.delay.fbl',
        try: 'Move between 20 and 75',
        hear: 'From one echo per note to a cloud of repeats that fills every gap.',
      },
    ],
  },
  {
    id: 'frozen-wash',
    name: 'Frozen Ambient Wash',
    ref: 'A murky pad breathing slowly in a cold, dark room: Aphex Twin’s "Selected Ambient Works Volume II"',
    artist: 'Aphex Twin',
    tags: ['pad', 'ambient', '90s'],
    level: 2,
    blurb: 'A dark, blurred pad that seems to hang in a huge, cold room.',
    how: 'Two voices per note, detuned against each other, and a filter kept low give a thick, murky tone. A very slow sine from LFO 2 opens and closes the filter over many seconds, so the chord breathes. A slow chorus widens it, and an ambient reverb with a long decay and the treble damped away turns it into a dim, distant wash.',
    bpm: 50,
    riff: [
      [0, 50, 7.6],
      [0, 57, 7.6],
      [0, 64, 7.6],
      [0, 65, 7.6],
    ],
    steps: [
      {
        title: 'Two voices on every note',
        module: 'osc',
        why: 'Two voices on every note, detuned against each other, give a thick, murky base.',
        set: {
          'osc1.saw': true,
          'osc2.level': 7,
          'osc2.pitch': 0.08,
          'ui.page': 'poly',
          'voice.mode': 'uni2',
          'voice.detune': 3,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1) as a sawtooth.',
          'osc2.pitch': 'OSC 2 just sharp of OSC 1, beating slowly.',
          'voice.mode': 'set in POLY EDIT. Each note gets two voices.',
          'voice.detune':
            'how far apart the two voices on each note are. More gives a wider, more seasick pad.',
        },
        listen: 'a wide, slowly beating chord. Two voice lamps light for each note.',
      },
      {
        title: 'Dark and soft',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass filter. Kept low, it removes most of the saw’s buzz.',
        set: {
          'vcf.freq': 4.2,
          'vcf.res': 2,
        },
        notes: {
          'vcf.freq': 'a warm, dim resting point.',
          'vcf.res': 'a little resonance at the cutoff for a slight hollow edge.',
        },
        listen:
          'the pad sinking back and going soft. Sweep FREQ to hear how much is being held back.',
      },
      {
        title: 'Let the filter breathe',
        module: 'lfo',
        why: 'LFO 2 (low-frequency oscillator 2) is the filter’s LFO by default. A very slow sine opens and closes the filter, so the chord slowly brightens and darkens.',
        set: {
          'ui.page': 'lfo2',
          'lfo2.shape': 'sine',
          'lfo2.rate': 1,
          'vcf.lfo': 4.5,
        },
        notes: {
          'lfo2.shape': 'the smoothest shape, with no corners. Set in LFO 2 EDIT.',
          'lfo2.rate': 'one cycle about every eleven seconds.',
          'vcf.lfo':
            'the VCF’s LFO fader, how far the filter swings. At 0 it is a still, flat wash.',
        },
        listen: 'hold a chord for twenty seconds. It slowly brightens and darkens.',
      },
      {
        title: 'Slow in, slow out',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope makes the chord rise out of silence and sink back into it. Press VCA to select it, with CURVES off.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 7,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 8,
        },
        notes: {
          'vcaEnv.attack': 'a long fade-in.',
          'vcaEnv.sustain': 'full level while held; D has no effect.',
          'vcaEnv.release': 'a very long fade after release.',
        },
        listen: 'chords overlapping heavily when you change them.',
      },
      {
        title: 'A slow chorus in slot 1',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. A slow chorus in slot 1 spreads the pad across the speakers.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'chorus',
          'fx1.chorus.spd': 0.3,
          'fx1.chorus.mix': 40,
        },
        notes: {
          'fx1.chorus.spd': 'very slow, so it widens without wobbling.',
          'fx1.chorus.mix': 'a clear widening.',
        },
        listen: 'the pad filling both speakers. Set Mix to 0 and it narrows to the middle.',
      },
      {
        title: 'A huge, dark room',
        module: 'fx',
        why: 'An ambient reverb in slot 2 turns the pad into a dim, distant wash, close to the hush of Aphex Twin’s ambient work.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'ambverb',
          'fx2.ambverb.dcy': 7.3,
          'fx2.ambverb.siz': 100,
          'fx2.ambverb.dmp': 2500,
          'fx2.ambverb.mix': 55,
        },
        notes: {
          'fx2.ambverb.siz': 'the longest tail and a huge space.',
          'fx2.ambverb.dmp':
            'the treble is taken out of the tail, which makes it sound cold and far off. Raise it and the room turns bright and glassy.',
          'fx2.ambverb.mix':
            'how far away it is. Over 60 % the chord nearly disappears into the room.',
        },
        listen: 'release a chord and hear a dark haze hang for several seconds.',
      },
    ],
    context: {
      'voice.detune':
        'In this sound: how far apart the two voices on each note are. More gives a wider, more seasick pad.',
      'vcf.lfo': 'In this sound: how far the filter swings. At 0 it is a still, flat wash.',
      'fx2.ambverb.dmp':
        'In this sound: how dark the tail is. Raise it and the room turns bright and glassy.',
      'fx2.ambverb.mix':
        'In this sound: how far away it is. Over 60 % the chord itself nearly disappears into the room.',
    },
    tweaks: [
      {
        id: 'fx2.ambverb.dmp',
        try: 'Move between 1500 and 12000 Hz',
        hear: 'From a muffled, underwater tail to a bright, icy one.',
      },
      {
        id: 'lfo2.rate',
        try: 'Move between 0.5 and 3',
        hear: 'From a breath every twenty seconds to a slow, wavering pulse.',
      },
    ],
  },
  {
    id: 'tape-drift',
    name: 'Warped Tape Pad',
    ref: 'A warm pad sagging and wavering like a worn cassette, Boards of Canada’s nostalgic tape haze',
    artist: 'Boards of Canada',
    tags: ['pad', 'ambient', '90s'],
    level: 2,
    blurb: 'A warm, nostalgic pad whose pitch sags and wavers like an old cassette.',
    how: 'The waver comes from two places. LFO 1, a slow sine, bends the pitch of both oscillators a fraction of a semitone, like a tape that runs unevenly; OSC DRIFT adds a little random tuning to each voice on top. A soft filter keeps it warm, and the Tel-Ray delay, which imitates an old oil-can echo, adds murky, wobbling repeats.',
    bpm: 80,
    riff: [
      [0, 57, 3.8],
      [0, 60, 3.8],
      [0, 64, 3.8],
      [0, 67, 3.8],
      [4, 53, 3.8],
      [4, 57, 3.8],
      [4, 60, 3.8],
      [4, 64, 3.8],
    ],
    steps: [
      {
        title: 'A warm saw and square',
        module: 'osc',
        why: 'A sawtooth and a square through a soft, part-closed filter give a warm, rounded base, like a pad recorded on an old cassette.',
        set: {
          'osc1.saw': true,
          'osc2.level': 7,
          'osc2.pitch': 0.12,
          'vcf.freq': 5,
          'vcf.twoPole': true,
          'vcf.kybd': 3,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1) as a sawtooth.',
          'osc2.pitch': 'OSC 2 a fraction sharp, beating slowly against OSC 1.',
          'vcf.freq':
            'the VCF (voltage-controlled filter) is a low-pass filter; half-closed, it keeps the pad warm.',
          'vcf.twoPole':
            'a gentler 12 dB per octave slope, so the tone is soft and rounded rather than muffled.',
          'vcf.kybd': 'a little keyboard tracking so high notes are not dull.',
        },
        listen: 'a soft, warm pad with a slow chorusing movement.',
      },
      {
        title: 'A slow wow on the pitch',
        module: 'lfo',
        why: 'LFO 1 (low-frequency oscillator 1) bends the pitch of both oscillators a fraction, like a tape that runs unevenly. That wavering is called wow.',
        set: {
          'ui.page': 'lfo1',
          'lfo1.shape': 'sine',
          'lfo1.rate': 3,
          'osc1.pitchMod': 1.1,
        },
        notes: {
          'lfo1.shape': 'smooth, so the pitch sags and recovers gently. Set in LFO 1 EDIT.',
          'lfo1.rate': 'about one sag every three seconds. Faster turns the wow into a vibrato.',
          'osc1.pitchMod':
            'how far the tape sags. PMOD MODE is at its init of OSC1+2, so both oscillators bend together. Above 2 it sounds seasick rather than worn.',
        },
        listen:
          'hold a chord. The whole thing slowly goes flat and comes back, the worn-tape waver of Boards of Canada.',
      },
      {
        title: 'Wander a little',
        module: 'osc',
        why: 'OSC DRIFT adds a little random tuning to each voice on top of the wow. It is set in POLY EDIT.',
        set: {
          'ui.page': 'poly',
          'voice.drift': 5,
        },
        notes: {
          'voice.drift':
            'each voice wanders slightly and on its own, so the chord never sits still. At OFF only the even LFO wow is left.',
        },
        listen:
          'the notes of a held chord drifting against each other, not all together as they do with the LFO.',
      },
      {
        title: 'A gentle swell',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope makes chords swell in and blend into each other. Press VCA to select it, with CURVES off.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 4.5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 9,
          'vcaEnv.release': 6.5,
        },
        notes: {
          'vcaEnv.attack': 'a gentle fade-in.',
          'vcaEnv.sustain': 'a small settle after the swell.',
          'vcaEnv.release': 'chords fade over a second after release, so changes overlap.',
        },
        listen: 'smooth chord changes with no gaps.',
      },
      {
        title: 'An old echo in slot 1',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. T-RAYDELAY imitates an old oil-can echo, with murky, wobbling repeats.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 't-raydelay',
          'fx1.t-raydelay.mix': 30,
          'fx1.t-raydelay.dly': 60,
          'fx1.t-raydelay.sus': 45,
          'fx1.t-raydelay.wob': 70,
          'fx1.t-raydelay.ton': 30,
        },
        notes: {
          'fx1.t-raydelay.mix': 'the echoes sit behind the pad.',
          'fx1.t-raydelay.dly': 'the echo time.',
          'fx1.t-raydelay.sus': 'how long the repeats carry on.',
          'fx1.t-raydelay.wob': 'how unsteady the echoes are. More sounds more worn.',
          'fx1.t-raydelay.ton': 'low, so the repeats are dark.',
        },
        listen: 'dull, wavering repeats trailing each chord.',
      },
      {
        title: 'A small plate after it',
        module: 'fx',
        why: 'A plate reverb in slot 2. The slots run in a row, so it puts the pad and its echoes in the same space.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'platerev',
          'fx2.platerev.dcy': 2.5,
          'fx2.platerev.mix': 30,
        },
        notes: {
          'fx2.platerev.dcy': 'a medium tail.',
          'fx2.platerev.mix': 'enough to glue pad and echoes together without washing them out.',
        },
        listen:
          'the echoes blending into the pad instead of standing apart. Set Mix to 0 to hear them separate.',
      },
    ],
    context: {
      'osc1.pitchMod':
        'In this sound: how far the tape sags. Above 2 it sounds seasick rather than worn.',
      'lfo1.rate': 'In this sound: how fast the tape wavers. Faster turns the wow into a vibrato.',
      'voice.drift': 'In this sound: small random detuning on each voice, on top of the wow.',
      'fx1.t-raydelay.wob': 'In this sound: how unsteady the echoes are.',
    },
    tweaks: [
      {
        id: 'osc1.pitchMod',
        try: 'Move between 0 and 2',
        hear: 'From a clean, steady pad to a warped tape that can barely hold pitch.',
      },
      {
        id: 'lfo1.rate',
        try: 'Move between 2 and 5',
        hear: 'A slow sag, then a faster flutter.',
      },
    ],
  },
  {
    id: 'reverse-swell',
    name: 'Reverse Reverb Swells',
    ref: 'Short notes, each trailed by a backwards swell of reverb that rises and stops dead, a dream-pop effect',
    artist: 'Dream pop',
    tags: ['pad', 'ambient', '80s'],
    level: 2,
    blurb: 'Short notes, each followed by a backwards swell of reverb that rises and cuts off.',
    how: 'The synth only plays short, plucked notes. The swell comes from the REVERSE reverb in slot 1, which plays a reverb tail backwards: it starts quiet after each note and grows until it stops dead. A hall in slot 2 softens the cut-off so the swells run into each other.',
    bpm: 70,
    riff: [
      [0, 64, 0.5],
      [1, 67, 0.5],
      [2, 71, 0.5],
      [3, 69, 0.5],
      [4, 62, 0.5],
      [5, 66, 0.5],
      [6, 69, 0.5],
      [7, 74, 0.5],
    ],
    steps: [
      {
        title: 'A bright pluck',
        module: 'env',
        why: 'The synth itself plays only short, bright plucks; the effects will make the swell. Both envelopes are set here: press VCF for the filter envelope, then VCA for the loudness one, with CURVES off.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': true,
          'vcf.freq': 5.5,
          'vcf.env': 4,
          'env.select': 'vca',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 4,
          'vcfEnv.sustain': 2,
          'vcfEnv.release': 4,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 4.6,
          'vca.level': 4,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays both waves for a full, bright tone.',
          'vcf.freq':
            'the VCF (voltage-controlled filter), a low-pass filter, is opened by its envelope on each note.',
          'vcf.env': 'a quick flick of brightness.',
          'vcaEnv.release':
            'the VCA (voltage-controlled amplifier) makes each note a pluck that dies away. Keep it short, or it covers the swell.',
          'vca.level': 'a lift, as the effects take a lot of level away.',
        },
        listen: 'short, bright plucks with nothing after them.',
      },
      {
        title: 'A backwards reverb in slot 1',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. REVERSE plays a reverb tail backwards: it starts quiet after each note and grows until it stops dead.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'reverse',
          'fx1.reverse.dcy': 900,
          'fx1.reverse.ris': 40,
          'fx1.reverse.mix': 60,
        },
        notes: {
          'fx1.reverse.dcy':
            'how long each swell lasts. At 900 ms it fills most of the gap to the next note.',
          'fx1.reverse.ris':
            'the shape of the swell. Low rises evenly; high stays quiet and surges just before it stops.',
          'fx1.reverse.mix': 'the swell against the pluck. Over 70 % the plucks almost vanish.',
        },
        listen: 'after each pluck, a sucking swell that rises and cuts off, a dream-pop effect.',
      },
      {
        title: 'A hall to blend them',
        module: 'fx',
        why: 'A hall reverb in slot 2. The slots run in a row, so the hall catches each swell and smooths its hard stop.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'hallrev',
          'fx2.hallrev.dcy': 3,
          'fx2.hallrev.mix': 35,
        },
        notes: {
          'fx2.hallrev.dcy': 'a long tail after each swell.',
          'fx2.hallrev.mix': 'enough that the swells run into each other.',
        },
        listen:
          'the sudden end of each swell softened into a wash. Set Mix to 0 to hear the hard cut again.',
      },
    ],
    context: {
      'fx1.reverse.dcy':
        'In this sound: how long each swell lasts. At 900 ms it fills most of the gap to the next note.',
      'fx1.reverse.ris':
        'In this sound: the shape of the swell. Low rises evenly; high stays quiet and surges just before it stops.',
      'fx1.reverse.mix':
        'In this sound: the swell against the pluck. Over 70 % the plucks almost vanish and only the swells are left.',
      'vcaEnv.decay': 'In this sound: keep the notes short, or they cover up the swell.',
    },
    tweaks: [
      {
        id: 'fx1.reverse.dcy',
        try: 'Move between 300 and 1000 ms',
        hear: 'From a short suck after each note to long swells that overlap.',
      },
      {
        id: 'fx1.reverse.ris',
        try: 'Move between 5 and 50',
        hear: 'From an even fade-in to a sudden rush at the end.',
      },
    ],
  },
  {
    id: 'cosmic-drone',
    name: 'Cosmic Resonant Drone',
    ref: 'A deep drone with whistling overtones climbing slowly through it, close to Tangerine Dream’s "Zeit"',
    artist: 'Tangerine Dream',
    tags: ['drone', 'ambient', '70s'],
    level: 3,
    blurb: 'A deep drone with whistling overtones that rise and fall slowly across it.',
    how: 'A low saw and a fifth above it give a drone full of harmonics. RES high makes the filter ring at its cutoff, picking out one harmonic at a time. LFO 2 sweeps the cutoff up and down very slowly, so the ringing climbs the harmonic series and back, like wind across a bottle. A long reverb with plenty of movement blurs the steps between the harmonics.',
    bpm: 60,
    riff: [[0, 33, 15.8]],
    steps: [
      {
        title: 'A low saw and a fifth',
        module: 'osc',
        why: 'A low saw and a fifth above it make a drone full of harmonics for the resonant filter to pick out.',
        set: {
          'osc1.saw': true,
          'osc2.level': 8,
          'osc2.pitch': 7,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1) as a sawtooth.',
          'osc2.level': 'OSC 2 strongly in.',
          'osc2.pitch':
            'a fifth above. A fifth sits inside the saw’s own harmonics, so the two blend into one drone. Try +12 for a plainer, more open drone.',
        },
        listen: 'hold a low note. A full, bright, organ-like drone.',
      },
      {
        title: 'Make the filter ring',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass filter. With RES (resonance) high it rings at its cutoff and picks out whichever harmonic is nearest.',
        set: {
          'vcf.freq': 4.5,
          'vcf.res': 7,
        },
        notes: {
          'vcf.freq': 'a darker resting point, so the ring stands out.',
          'vcf.res':
            'how loud the whistle is. Below 5 a sweep is a plain tone change; above 8 the whistle takes over.',
        },
        listen:
          'a whistling tone on top of the drone. Move FREQ slowly by hand and hear it jump from harmonic to harmonic.',
      },
      {
        title: 'Sweep it slowly',
        module: 'lfo',
        why: 'LFO 2 (low-frequency oscillator 2) is the filter’s LFO by default. A very slow triangle sweeps the cutoff, so the whistle climbs the harmonic series and back, like wind across a bottle.',
        set: {
          'ui.page': 'lfo2',
          'lfo2.shape': 'tri',
          'lfo2.rate': 0.6,
          'vcf.lfo': 6,
        },
        notes: {
          'lfo2.shape': 'an even rise and fall. Set in LFO 2 EDIT.',
          'lfo2.rate': 'one climb and fall about every sixteen to twenty seconds.',
          'vcf.lfo': 'the VCF’s LFO fader, how many harmonics the sweep climbs through.',
        },
        listen:
          'hold a note and let it run. The whistle slowly rises into a high melody of harmonics and comes back down, as in Tangerine Dream’s Zeit.',
      },
      {
        title: 'A slow fade in and out',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) envelope fades the drone in and out very slowly. Press VCA to select it, with CURVES off. OSC DRIFT keeps it from sounding like a test tone.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 8,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 8,
          'ui.page': 'poly',
          'voice.drift': 3,
        },
        notes: {
          'vcaEnv.release': 'the drone rises out of silence over several seconds.',
          'vcaEnv.sustain': 'full level while held; D has no effect.',
          'vcaEnv.attack': 'an equally slow fade after release.',
          'voice.drift':
            'set in POLY EDIT. A little random pitch wander on each voice, so the drone sounds alive.',
        },
        listen: 'a drone that appears and dissolves slowly, with a faint, uneven tuning.',
      },
      {
        title: 'Space',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. A long ambient reverb with movement in its tail blurs the steps between the harmonics. Mod 70 (70 %): on PAGE 8-12.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'b',
          'fx1.type': 'ambverb',
          'fx1.ambverb.dcy': 7.3,
          'fx1.ambverb.siz': 100,
          'fx1.ambverb.mix': 45,
          'fx1.ambverb.mod': 70,
        },
        notes: {
          'fx1.ambverb.siz': 'the longest tail in a huge space.',
          'fx1.ambverb.mix': 'nearly half reverb, so the drone sits far back.',
          'fx1.ambverb.mod': 'It moves the tail in pitch so the harmonics smear together.',
        },
        listen:
          'the whistle leaving a shimmering trail. Set Mod to 0 to hear the tail turn still and clear.',
      },
    ],
    context: {
      'vcf.res':
        'In this sound: how loud the whistle is. Below 5 the sweep is a plain tone change; above 8 the whistle takes over.',
      'vcf.lfo': 'In this sound: how many harmonics the sweep climbs through.',
      'lfo2.rate': 'In this sound: how long one climb and fall takes.',
      'osc2.pitch': 'In this sound: the fifth. Try +12 for a plainer, more open drone.',
    },
    tweaks: [
      {
        id: 'vcf.res',
        try: 'Move between 4 and 9',
        hear: 'From a slow tone change to a loud, singing whistle.',
      },
      {
        id: 'lfo2.rate',
        try: 'Move between 0.3 and 2.5',
        hear: 'From a climb that takes about twenty seconds to a wobbling, bubbling one.',
      },
    ],
  },
  {
    id: 'glass-rain',
    name: 'Glass Rain Echoes',
    ref: 'Soft, high notes falling at random and echoing from side to side into an ambient haze',
    artist: 'Ambient',
    tags: ['pluck', 'ambient', '80s'],
    level: 2,
    blurb: 'Soft, high notes that fall at random and echo from side to side into a haze.',
    how: 'The arpeggiator on RANDOM plays the held chord one note at a time, in no order, at a slow rate. Each note is a soft pluck from a square wave. A ping-pong delay bounces every note between the speakers, and an ambient reverb after it turns the echoes into a haze behind the next note.',
    bpm: 60,
    riff: [
      [0, 64, 7.8],
      [0, 69, 7.8],
      [0, 71, 7.8],
      [0, 76, 7.8],
    ],
    steps: [
      {
        title: 'A slow, random arpeggio',
        module: 'mode',
        why: 'The arpeggiator plays held notes one after another. On RANDOM it plays them in no order, which is what makes it sound like rain rather than a pattern.',
        set: {
          'arp.on': true,
          'arp.rate': 2.4,
          'arp.gate': 3,
          'ui.page': 'arp',
          'arp.mode': 'random',
          'arp.octaves': 2,
        },
        notes: {
          'arp.on': 'the arpeggiator starts when you hold a chord.',
          'arp.rate':
            'the master tempo, with four notes to the beat. It sets how often a note falls.',
          'arp.gate': 'each note lasts under a third of its step, so each one is a drop.',
          'arp.octaves':
            'set in ARP EDIT. Notes are picked at random from the chord over two octaves.',
        },
        listen: 'hold a chord high on the keyboard and hear notes fall in no set order.',
      },
      {
        title: 'A soft pluck',
        module: 'env',
        why: 'Each note becomes a soft square pluck. Both envelopes are set: press VCF for the filter one, then VCA for loudness, with CURVES off.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc1.pwm': 1,
          'vcf.freq': 4.8,
          'vcf.env': 3.5,
          'env.select': 'vca',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.6,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3.6,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 5.5,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 5.5,
        },
        notes: {
          'osc1.pwm':
            'OSC 1 (oscillator 1) plays a near-square. PWM (pulse-width modulation) near 50 % keeps it round.',
          'vcf.freq':
            'the VCF (voltage-controlled filter), a low-pass filter, is part-closed and flicks open on each note.',
          'vcf.env': 'a quick brightness flick.',
          'vcaEnv.release':
            'the VCA (voltage-controlled amplifier) lets each note ring for about half a second and die away.',
        },
        listen: 'soft, bell-like drops that overlap slightly.',
      },
      {
        title: 'Echoes from side to side',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. A ping-pong delay bounces every note between the speakers.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'delay',
          'fx1.delay.tim': 600,
          'fx1.delay.mod': 'P-P',
          'fx1.delay.mix': 35,
        },
        notes: {
          'fx1.delay.mod': 'each echo lands on the other side.',
          'fx1.delay.tim': 'echoes well behind the notes.',
          'fx1.delay.mix': 'echoes clearly audible under the next notes.',
        },
        listen: 'on headphones, each drop answered from the other side.',
      },
      {
        title: 'Longer, darker repeats',
        module: 'fx',
        why: 'Feedback on PAGE 8-12 gives each note more echoes, and a high cut makes each echo softer than the last.',
        set: {
          'ui.fxPart': 'b',
          'fx1.delay.fbl': 55,
          'fx1.delay.fhc': 3000,
        },
        notes: {
          'fx1.delay.fbl': 'how many echoes each note leaves behind.',
          'fx1.delay.fhc': 'cuts treble in the feedback, so repeats grow darker.',
        },
        listen: 'longer trails that dull as they fade.',
      },
      {
        title: 'A haze behind it',
        module: 'fx',
        why: 'An ambient reverb in slot 2. The slots run in a row, so the echoes sink into a haze while the new notes stay clear at the front.',
        set: {
          'ui.fxSlot': '2',
          'ui.fxPart': 'a',
          'fx2.type': 'ambverb',
          'fx2.ambverb.dcy': 5,
          'fx2.ambverb.mix': 40,
        },
        notes: {
          'fx2.ambverb.dcy': 'a long tail.',
          'fx2.ambverb.mix': 'how thick the haze is.',
        },
        listen: 'a soft cloud building up behind the falling notes, the haze of 1980s ambient.',
      },
    ],
    context: {
      'arp.mode': 'In this sound: RANDOM is what makes it sound like rain rather than a pattern.',
      'arp.rate': 'In this sound: how often a note falls.',
      'fx1.delay.fbl': 'In this sound: how many echoes each note leaves behind.',
      'fx2.ambverb.mix': 'In this sound: how thick the haze is.',
    },
    tweaks: [
      {
        id: 'arp.rate',
        try: 'Move between 1.5 and 4',
        hear: 'From a few scattered drops to a steady shower.',
      },
      {
        id: 'fx1.delay.fbl',
        try: 'Raise to 75',
        hear: 'The echoes pile up into a shimmering cloud under the notes.',
      },
    ],
  },
  {
    id: 'storms-arp',
    name: 'Rolling Juno Arpeggio',
    ref: 'A rolling, echoing square-wave arpeggio that climbs two octaves, as in Enya’s "Storms in Africa"',
    artist: 'Enya',
    tags: ['seq', 'ambient', '80s'],
    level: 1,
    blurb: 'A held chord turned into a rolling, echoing arpeggio that climbs over two octaves.',
    how: 'The arpeggiator plays the held chord upwards over two octaves, one note at a time. Each note is a bright square pluck that rings on a little, so the notes overlap into a shimmer. A delay set to a dotted eighth repeats each note three steps later, over the pattern, and a hall puts the whole pattern in a big space.',
    bpm: 100,
    riff: [
      [0, 57, 7.8],
      [0, 60, 7.8],
      [0, 64, 7.8],
      [8, 53, 7.8],
      [8, 57, 7.8],
      [8, 60, 7.8],
    ],
    steps: [
      {
        title: 'Turn the arpeggiator on',
        module: 'mode',
        why: 'The arpeggiator plays the held chord upwards, one note at a time, turning it into a rolling pattern.',
        set: {
          'arp.on': true,
          'arp.rate': 3.1,
          'arp.gate': 5,
          'ui.page': 'arp',
          'arp.mode': 'up',
          'arp.octaves': 2,
        },
        notes: {
          'arp.on': 'starts the arpeggiator.',
          'arp.rate': 'the master tempo, with four notes to the beat.',
          'arp.gate': 'each note lasts half its step.',
          'arp.octaves':
            'set in ARP EDIT. The pattern climbs through two octaves, then starts again from the bottom.',
        },
        listen: 'hold a chord and hear it climb and restart.',
      },
      {
        title: 'A bright square pluck',
        module: 'env',
        why: 'Each note becomes a bright square pluck that rings on a little into the next. Press VCF for the filter envelope, then VCA for loudness, with CURVES off.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc1.pwm': 2,
          'vcf.freq': 5.5,
          'vcf.env': 3,
          'env.select': 'vca',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.8,
          'vcfEnv.sustain': 2,
          'vcfEnv.release': 3.8,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 3,
          'vcaEnv.release': 5,
        },
        notes: {
          'osc1.pwm':
            'OSC 1 (oscillator 1) as a slightly narrowed square. PWM (pulse-width modulation) sets the width.',
          'vcf.freq':
            'the VCF (voltage-controlled filter), a low-pass filter, flicks open on each note.',
          'vcf.env': 'a quick flick of brightness.',
          'vcaEnv.release':
            'the VCA (voltage-controlled amplifier) lets notes die away but not stop dead. At S 0 the pattern turns dry and ticking.',
        },
        listen: 'notes overlapping into a shimmer.',
      },
      {
        title: 'Echoes three steps later',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. A delay set to a dotted eighth repeats each note three steps later, over the pattern.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'delay',
          'fx1.delay.tim': 450,
          'fx1.delay.mix': 30,
        },
        notes: {
          'fx1.delay.tim':
            'a dotted eighth at 100 BPM, three sixteenths, so each echo lands three steps later, on a later note of the pattern. Change it and the echoes fight the pattern.',
          'fx1.delay.mix': 'echoes behind the pattern.',
        },
        listen: 'the pattern sounding busier, like Enya’s Storms in Africa.',
      },
      {
        title: 'A big hall',
        module: 'fx',
        why: 'A hall reverb in slot 2 puts the whole pattern in a big space.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'hallrev',
          'fx2.hallrev.dcy': 3.5,
          'fx2.hallrev.mix': 35,
        },
        notes: {
          'fx2.hallrev.dcy': 'a long tail.',
          'fx2.hallrev.mix': 'enough to sound big without blurring the notes.',
        },
        listen: 'a wide wash under the pattern that carries on after you let go.',
      },
    ],
    context: {
      'arp.octaves': 'In this sound: how far the pattern climbs before it starts again.',
      'vcaEnv.sustain':
        'In this sound: how much each note rings on under the next. At 0 the pattern turns dry and ticking.',
      'fx1.delay.tim':
        'In this sound: set so each echo lands three steps later, on a later note. Change it and the echoes fight the pattern.',
    },
    tweaks: [
      {
        id: 'arp.mode',
        try: 'Switch between UP, UP-DOWN and RANDOM',
        hear: 'A rolling climb, a wave up and back, then scattered notes from the same chord.',
      },
      {
        id: 'vcf.freq',
        try: 'Move between 4 and 7',
        hear: 'From a soft, muted pattern to a bright, glassy one.',
      },
    ],
  },
  {
    id: 'white-eagle',
    name: 'Random Arp with Delay',
    ref: 'Notes picked at random from a held chord and echoed between the speakers: Tangerine Dream’s "White Eagle"',
    artist: 'Tangerine Dream',
    tags: ['seq', 'ambient', '80s'],
    level: 2,
    blurb:
      'A steady stream of notes picked at random from a held chord, with echoes that bounce between the speakers.',
    how: 'The arpeggiator on RANDOM picks each note from the held chord in no set order, at an even sixteenth-note pulse, so the line keeps moving but never repeats. A ping-pong delay timed to the pulse adds a second, echoed line on the other side, and a slow LFO on the filter changes its colour over several bars.',
    bpm: 110,
    riff: [
      [0, 52, 7.8],
      [0, 59, 7.8],
      [0, 62, 7.8],
      [0, 66, 7.8],
      [0, 67, 7.8],
    ],
    steps: [
      {
        title: 'A random arpeggio',
        module: 'mode',
        why: 'The arpeggiator on RANDOM picks each note from the held chord in no set order, at an even pulse, so the line keeps moving but never repeats.',
        set: {
          'arp.on': true,
          'arp.rate': 3.5,
          'arp.gate': 5,
          'ui.page': 'arp',
          'arp.mode': 'random',
          'arp.octaves': 1,
        },
        notes: {
          'arp.on': 'starts the arpeggiator.',
          'arp.rate': 'the master tempo; four notes to the beat gives sixteenths.',
          'arp.gate': 'each note lasts half its step.',
          'arp.octaves':
            'set in ARP EDIT. Notes come only from the chord as played, in random order.',
        },
        listen: 'an even, restless stream of notes from the chord.',
      },
      {
        title: 'A soft saw pluck',
        module: 'filter',
        why: 'Each note becomes a soft saw pluck with a flick of brightness. Press VCF for the filter envelope, then VCA for loudness, with CURVES off.',
        set: {
          'osc1.saw': true,
          'vcf.freq': 4.8,
          'vcf.res': 4,
          'vcf.env': 3.5,
          'env.select': 'vca',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.4,
          'vcfEnv.sustain': 1,
          'vcfEnv.release': 3.4,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 4.6,
          'vcaEnv.sustain': 2,
          'vcaEnv.release': 4.4,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1) as a sawtooth.',
          'vcf.res':
            'the VCF (voltage-controlled filter), a low-pass filter, part-closed with some resonance for a slight ring.',
          'vcf.env': 'how far each note opens the filter.',
          'vcfEnv.release': 'a short flick on each note.',
          'vcaEnv.release':
            'the VCA (voltage-controlled amplifier) drops each note quickly to a low level.',
        },
        listen: 'soft, plucky notes with a small bright edge.',
      },
      {
        title: 'A slow change of colour',
        module: 'lfo',
        why: 'LFO 2 (low-frequency oscillator 2) feeds the VCF’s LFO fader by default. Left at its init triangle, it changes the filter colour slowly.',
        set: {
          'lfo2.rate': 1.3,
          'vcf.lfo': 4,
        },
        notes: {
          'lfo2.rate': 'one cycle about every nine seconds, a few bars.',
          'vcf.lfo': 'how far it moves the cutoff.',
        },
        listen: 'the line slowly brightening and darkening across the bars.',
      },
      {
        title: 'Echoes timed to the pulse',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. A ping-pong delay adds a second, echoed line on the other side.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'b',
          'fx1.type': 'delay',
          'fx1.delay.tim': 410,
          'fx1.delay.mod': 'P-P',
          'fx1.delay.mix': 35,
          'fx1.delay.fbl': 35,
        },
        notes: {
          'fx1.delay.mod': 'echoes alternate sides, opposite the notes.',
          'fx1.delay.tim':
            'a dotted eighth at 110 BPM, three sixteenths, so each echo lands three steps later, on a later step of the line.',
          'fx1.delay.mix': 'clear echoes with a few repeats.',
        },
        listen:
          'on headphones, a second line answering the first, as in Tangerine Dream’s White Eagle.',
      },
      {
        title: 'A little room',
        module: 'fx',
        why: 'A short plate reverb in slot 2 keeps the line hypnotic rather than washed out.',
        set: {
          'ui.fxSlot': '2',
          'ui.fxPart': 'a',
          'fx2.type': 'platerev',
          'fx2.platerev.dcy': 1.8,
          'fx2.platerev.mix': 25,
        },
        notes: {
          'fx2.platerev.dcy': 'a short, bright tail.',
          'fx2.platerev.mix': 'a little space.',
        },
        listen: 'the notes and echoes sitting in one small room.',
      },
    ],
    context: {
      'arp.mode': 'In this sound: RANDOM keeps the line from settling into a pattern.',
      'fx1.delay.mod': 'In this sound: P-P puts the echoed line on the other side from the notes.',
      'vcf.lfo': 'In this sound: the slow change of colour across the bars.',
    },
    tweaks: [
      {
        id: 'arp.mode',
        try: 'Switch from RANDOM to UP',
        hear: 'The same notes turn into a plain, repeating pattern: less hypnotic.',
      },
      {
        id: 'fx1.delay.tim',
        try: 'Move between 275 and 550 ms',
        hear: 'The echoed line lands in different places against the notes; at 410 it locks in.',
      },
    ],
  },
  {
    id: 'quadraverb-pad',
    name: 'Detuned Chorus-Reverb Pad',
    ref: 'A warm, octave-shadowed pad sunk in a hazy, wavering reverb, as on Global Communication’s "76:14"',
    artist: 'Global Communication',
    tags: ['pad', 'ambient', '90s'],
    level: 3,
    blurb: 'A warm, slowly moving pad with an octave-down shadow, sunk in a wide, wavering reverb.',
    how: 'A Juno-style pad of saw and a slowly swept square. In slot 1 a pitch shifter adds a copy an octave down for depth. In slot 2 a chorus and reverb in one effect: the chorus makes the tail waver and go slightly out of tune, which is what gives the reverb its hazy, detuned feel.',
    bpm: 60,
    riff: [
      [0, 52, 7.6],
      [0, 59, 7.6],
      [0, 64, 7.6],
      [0, 66, 7.6],
      [8, 48, 7.6],
      [8, 55, 7.6],
      [8, 62, 7.6],
      [8, 64, 7.6],
    ],
    steps: [
      {
        title: 'A Juno-style pad',
        module: 'osc',
        why: 'A Juno-style pad of saw and a slowly swept square. LFO 1 (low-frequency oscillator 1) moves the square’s width so the pad thickens and thins.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': true,
          'ui.page': 'osc',
          'osc1.pwmSrc': 'lfo1',
          'osc1.pwm': 5,
          'lfo1.rate': 2.4,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays both waves.',
          'osc1.pwmSrc':
            'set in OSC EDIT. PWM (pulse-width modulation) now sweeps the square’s width with LFO 1.',
          'osc1.pwm':
            'with a source set, this is how far the width moves, and so how much the pad moves.',
          'lfo1.rate': 'one sweep about every four seconds.',
        },
        listen: 'a gentle, chorus-like movement in held chords.',
      },
      {
        title: 'Soft and slow',
        module: 'env',
        why: 'A part-closed filter keeps the pad soft, and a slow VCA envelope fades it in and out. Press VCA to select the envelope, with CURVES off.',
        set: {
          'vcf.freq': 5,
          'vcf.kybd': 3,
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 6,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 7.5,
        },
        notes: {
          'vcf.freq':
            'the VCF (voltage-controlled filter), a low-pass filter, trims the brightness.',
          'vcf.kybd': 'a little keyboard tracking.',
          'vcaEnv.sustain': 'a slow fade-in to full level. D has no effect.',
          'vcaEnv.release':
            'the VCA (voltage-controlled amplifier) lets chords fade over more than two seconds.',
        },
        listen: 'soft chords that swell in and overlap.',
      },
      {
        title: 'An octave-down shadow',
        module: 'fx',
        why: 'The FX button opens the DeepMind’s four-slot digital effects engine. A pitch shifter in slot 1 adds a copy an octave down for depth.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'dual-pitch',
          'fx1.dual-pitch.sm1': -12,
          'fx1.dual-pitch.cn1': -6,
          'fx1.dual-pitch.sm2': -12,
          'fx1.dual-pitch.cn2': 6,
          'fx1.dual-pitch.mix': 30,
        },
        notes: {
          'fx1.type': 'two pitch-shifted voices.',
          'fx1.dual-pitch.sm2': 'both an octave down.',
          'fx1.dual-pitch.cn2': 'a few cents apart, so the shadow beats slightly.',
          'fx1.dual-pitch.mix': 'how much of the octave-down layer there is.',
        },
        listen: 'a deep, slightly grainy layer under the pad.',
      },
      {
        title: 'A detuned chorus reverb',
        module: 'fx',
        why: 'A chorus and reverb in one effect in slot 2. The chorus runs into the reverb, so the whole tail wavers. Decay 5 (5.0 s), Size 150: on PAGE 8-12.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'chorusverb',
          'fx2.chorusverb.spd': 0.6,
          'fx2.chorusverb.dep': 65,
          'fx2.chorusverb.bal': 20,
          'ui.fxPart': 'b',
          'fx2.chorusverb.dcy': 5,
          'fx2.chorusverb.siz': 150,
          'fx2.chorusverb.mix': 50,
        },
        notes: {
          'fx2.chorusverb.dep':
            'chorus depth sets how detuned the tail is. Past 80 % it starts to sound seasick.',
          'fx2.chorusverb.bal': 'the balance setting inside the effect, left as the preset has it.',
          'fx2.chorusverb.siz': 'A long tail in a big space.',
          'fx2.chorusverb.mix': 'an even blend.',
        },
        listen: 'a hazy, slightly out-of-tune tail, the hazy drift of Global Communication.',
      },
    ],
    context: {
      'fx2.chorusverb.dep':
        'In this sound: how detuned the reverb tail is. Past 80 % it starts to sound seasick.',
      'fx1.dual-pitch.mix': 'In this sound: how much of the octave-down layer there is.',
      'osc1.pwm': 'In this sound: how far LFO 1 sweeps the square, and so how much the pad moves.',
    },
    tweaks: [
      {
        id: 'fx2.chorusverb.dep',
        try: 'Move between 10 and 90',
        hear: 'From a clean reverb to a wobbling, detuned haze.',
      },
      {
        id: 'fx1.dual-pitch.mix',
        try: 'Move between 0 and 60',
        hear: 'From a plain pad to one with a deep, grainy shadow underneath.',
      },
    ],
  },
  {
    id: 'fripp-loop',
    name: 'Long-Delay Loop Lead',
    ref: 'Long notes fed back by a long delay until they pile up into a slowly shifting chord, as on Fripp & Eno’s two-tape-machine loop for “(No Pussyfooting)”',
    artist: 'Fripp & Eno',
    tags: ['lead', 'ambient', '70s'],
    level: 2,
    blurb:
      'Long, singing notes that repeat and pile up in a slow echo until they become a slowly changing chord.',
    how: 'Fripp & Eno made this with two tape machines: what was played came back several seconds later, a little quieter, again and again. Here a stereo delay at its longest time with high feedback does the same job. Each note keeps coming back, so a few slow notes build a chord that changes as old notes fade and new ones are added.',
    bpm: 60,
    riff: [
      [0, 62, 1.4],
      [2, 69, 1.4],
      [3.5, 67, 1],
      [5, 64, 2.5],
    ],
    steps: [
      {
        title: 'A singing saw',
        module: 'filter',
        why: 'A single sawtooth with its top end trimmed and a loudness shape that swells in, so each note starts soft and grows like a bowed string. This is the raw tone the echo loop will pile up later. VCA button, CURVES off: the A, D, S, R faders now set the times of the VCA (voltage-controlled amplifier) envelope, which shapes loudness.',
        set: {
          'osc1.saw': true,
          'vcf.freq': 5.2,
          'vcf.res': 3,
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 4,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 9,
          'vcaEnv.release': 5,
        },
        notes: {
          'osc1.saw':
            'OSC 1 (oscillator 1) plays a saw, the brightest wave, with every harmonic in it. It gives the filter plenty to work on.',
          'vcf.freq':
            'the VCF (voltage-controlled filter) is a low-pass filter; it keeps the lows and cuts the highs. About halfway down takes the fizz off. Lower is darker and more distant, higher is brassier.',
          'vcf.res':
            'resonance, a small boost at the cutoff. A little gives the tone a singing, slightly vocal edge.',
          'vcaEnv.release':
            'a gentle fade-in, a held level just under full, and a short tail after release.',
        },
        listen:
          'each note swelling in rather than clicking on. Pull A to 0 and the notes start hard, like an organ.',
      },
      {
        title: 'Delayed vibrato',
        module: 'lfo',
        why: 'Vibrato that waits: a held note starts steady and the wobble only comes in after about a second, as a singer or string player does. Short notes stay plain.',
        set: {
          'osc1.pitchMod': 0.8,
          'lfo1.rate': 4.5,
          'lfo1.delay': 4,
        },
        notes: {
          'osc1.pitchMod':
            'how far LFO 1 (low-frequency oscillator 1, a slow wave used to move things) bends the pitch. A fifth of a semitone is a gentle vibrato; above about 1.5 it turns into an out-of-tune warble.',
          'lfo1.rate': 'about one wobble a second, a slow, relaxed vibrato. Faster sounds nervous.',
          'lfo1.delay':
            'holds the LFO back at the start of each note, then fades it in. Longer delays keep more of the note plain.',
        },
        listen:
          'hold one long note. It starts dead steady, then the pitch begins to sway after a second. Tap quick notes and they never wobble at all.',
      },
      {
        title: 'The longest echo',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. Here slot 1 gets a stereo delay at its longest time, so every note comes back a second and a half later. FX, SLOT 1, page 1-7: this only picks what the screen shows. The FX mode is INSERT, so the whole sound goes through the slots.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'delay',
          'fx1.delay.tim': 1500,
          'fx1.delay.mix': 50,
        },
        notes: {
          'fx1.type': 'a stereo delay, which plays the sound back later.',
          'fx1.delay.tim':
            'the length of the loop. This long, a note has usually ended before its echo arrives, so echoes overlap with what you play next. Shorter gives a rhythmic slap.',
          'fx1.delay.mix': 'equal parts dry and echo, so the repeats are as loud as the playing.',
        },
        listen:
          'play one note and stop. It comes back once, 1.5 s later. With the default feedback it only repeats a few times.',
      },
      {
        title: 'Let it build',
        module: 'fx',
        why: 'Feedback is what turns an echo into a loop. Each repeat is fed back in to make the next, so notes keep returning and stack up into a chord that slowly changes. Page 8-12: the second screen of the delay’s settings.',
        set: {
          'ui.fxPart': 'b',
          'fx1.delay.fbl': 80,
          'fx1.delay.fbr': 80,
          'fx1.delay.fhc': 3500,
        },
        notes: {
          'fx1.delay.fbr':
            'how much of each echo goes back in, left and right. At 80 % each note lives for many repeats. Above 90 % it hardly fades at all and the loop can build up; lower lets old notes go sooner.',
          'fx1.delay.fhc':
            'a treble cut on the repeats, so every pass comes back a little darker, like tape. Raise it for clearer, glassier echoes.',
        },
        listen:
          'play three slow notes a few seconds apart and stop. They keep coming back together as a chord, getting duller and quieter each time. Add a fourth and the chord changes.',
      },
    ],
    context: {
      'fx1.delay.fbl':
        'In this sound: how long each note lives in the loop. Above 90 % it hardly fades at all.',
      'fx1.delay.tim': 'In this sound: the length of the loop.',
      'lfo1.delay': 'In this sound: why the vibrato only comes in on long notes.',
    },
    tweaks: [
      {
        id: 'fx1.delay.fbl',
        try: 'Move between 50 and 92',
        hear: 'From a few echoes per note to a loop that keeps every note you play.',
      },
      {
        id: 'fx1.delay.fhc',
        try: 'Move between 1500 and 10000 Hz',
        hear: 'Old notes sink into the dark, or stay as bright as new ones.',
      },
    ],
  },
  {
    id: 'tidal-swell',
    name: 'Tidal Swell Pad',
    ref: 'A pad over a bed of hiss, rising and falling like slow waves: The Future Sound of London’s "Lifeforms"',
    artist: 'The Future Sound of London',
    tags: ['pad', 'ambient', '90s'],
    level: 2,
    blurb: 'A pad with a bed of hiss under it that swells and falls back like slow waves.',
    how: 'A soft pad with some noise mixed in gives a tone with surf underneath it. The AUTO-PAN effect, with PHASE at 0 so both sides move together, is used as a very slow tremolo: the level rises and falls every eight seconds or so, like waves. A hall reverb fills the dips so the sound never quite goes quiet.',
    bpm: 60,
    riff: [
      [0, 50, 15.6],
      [0, 57, 15.6],
      [0, 62, 15.6],
      [0, 64, 15.6],
    ],
    steps: [
      {
        title: 'A pad with surf under it',
        module: 'mixer',
        why: 'A detuned saw and square with a bed of hiss mixed under it, and the filter pulled down so the hiss sounds like distant surf rather than static.',
        set: {
          'osc1.saw': true,
          'osc2.level': 7,
          'osc2.pitch': 0.1,
          'noise.level': 7,
          'vcf.freq': 4.8,
          'vcf.res': 1.5,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1) plays a saw, bright and full of harmonics.',
          'osc2.pitch':
            'OSC 2 comes in a tenth of a semitone sharp. OSC 1 has no level fader, so this balance is against a fixed OSC 1. The two beat slowly, which thickens the pad.',
          'noise.level':
            'white noise mixed in with the oscillators. Here it is the surf under the chord. Lower is a faint breath, higher turns the pad into wind.',
          'vcf.freq':
            'the VCF (voltage-controlled filter) cuts highs. This far down it softens the oscillators and turns the noise into a soft hiss.',
          'vcf.res':
            'a touch of resonance at the cutoff, just enough to give the hiss a slight colour.',
        },
        listen:
          'a slow beat in held notes, about once or twice a second around middle C. Pull NOISE LEVEL down and the surf disappears.',
      },
      {
        title: 'Slow in, slow out',
        module: 'env',
        why: 'The loudness shape: chords fade in over a second and die away slowly, so the pad never starts or stops abruptly. VCA button, CURVES off: the A, D, S, R faders now set the times of the VCA (voltage-controlled amplifier) envelope, which shapes the loudness of each note.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 6.5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 8,
        },
        notes: {
          'vcaEnv.attack':
            'attack, the time to reach full level. This slow, a chord rises gradually. Shorter makes it start like an organ.',
          'vcaEnv.sustain':
            'with sustain at full, decay has nothing to do; held chords stay at full level.',
          'vcaEnv.release':
            'release, the fade after you let go. Long, so chords melt into each other when you change.',
        },
        listen:
          'the swell at the start of each chord and the long tail when you lift your hands. Play one chord straight after another and hear the tails overlap.',
      },
      {
        title: 'Waves',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. Slot 1 gets AUTO-PAN, used here as a very slow tremolo, so the whole pad rises and falls like waves. FX, SLOT 1, page 1-7: this only picks what the screen shows. The FX mode is INSERT, so the whole sound goes through.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'auto-pan',
          'fx1.auto-pan.spd': 0.12,
          'fx1.auto-pan.phs': 0,
          'fx1.auto-pan.wav': -50,
          'fx1.auto-pan.dep': 70,
        },
        notes: {
          'fx1.type': 'normally moves the sound between left and right.',
          'fx1.auto-pan.phs':
            'both sides move together, so instead of panning the level simply goes up and down, which is a tremolo. At 180° it would drift side to side.',
          'fx1.auto-pan.spd':
            'one wave about every eight seconds. Faster turns it into a pulsing tremolo.',
          'fx1.auto-pan.wav': 'a smooth triangle. Towards +50 it becomes a hard on-off chop.',
          'fx1.auto-pan.dep': 'how far the level dips. At 100 % it would fall to silence.',
        },
        listen:
          'hold a chord for twenty seconds. The level slowly swells and ebbs, with the hiss riding along.',
      },
      {
        title: 'Fill the dips',
        module: 'fx',
        why: 'A hall reverb after the tremolo, so the room keeps sounding through the quiet part of each wave and the pad never quite drops away.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'hallrev',
          'fx2.hallrev.dcy': 4.5,
          'fx2.hallrev.mix': 40,
        },
        notes: {
          'fx2.type': 'a hall reverb. The slots run in a row, so the tremolo feeds the reverb.',
          'fx2.hallrev.dcy':
            'how long the reverb takes to die away. Long, so it carries across the dips. Shorter lets the waves fall further.',
          'fx2.hallrev.mix':
            'the balance of dry sound and reverb. Enough to fill the troughs without washing out the chord.',
        },
        listen:
          'the low point of each wave. Before this step the chord dipped clearly; now the reverb tail fills the gap. Set Mix to 0 and back to compare.',
      },
    ],
    context: {
      'fx1.auto-pan.spd':
        'In this sound: how long each wave takes. Faster turns it into a pulsing tremolo.',
      'fx1.auto-pan.phs':
        'In this sound: at 0 the level swells; at 180 the sound drifts from side to side instead.',
      'noise.level': 'In this sound: the surf under the chord.',
    },
    tweaks: [
      {
        id: 'fx1.auto-pan.phs',
        try: 'Switch between 0 and 180',
        hear: 'Waves of level, then the pad drifting slowly from speaker to speaker.',
      },
      {
        id: 'noise.level',
        try: 'Move between 0 and 9',
        hear: 'From a clean pad to one sitting in a bed of surf.',
      },
    ],
  },
  {
    id: 'singing-bowl',
    name: 'Singing Bowl',
    ref: 'A soft strike, then a long beating ring with an odd high overtone, like a Himalayan singing bowl',
    artist: 'Singing bowls',
    tags: ['perc', 'ambient', 'meditation'],
    level: 3,
    blurb: 'A struck metal bowl: a soft strike, then a long, beating ring with a high overtone.',
    how: 'A bowl does not ring in octaves: its overtones sit at odd ratios to the fundamental. OSC 2 is set a little over an octave and a fourth above OSC 1, about 2.7 times its frequency, which gives that metallic, unrelated overtone. The filter takes the edges off both, the VCA gives a quick strike and a very long decay, and a slow tremolo from the effects makes the ring beat as a real bowl does.',
    bpm: 50,
    riff: [
      [0, 57, 0.3],
      [4, 62, 0.3],
    ],
    steps: [
      {
        title: 'A fundamental and an odd overtone',
        module: 'osc',
        why: 'A round square wave with a second tone set at an odd ratio above it. Bells and bowls do not ring in neat octaves, and that unrelated overtone is what makes this sound like metal.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'ui.page': 'osc',
          'osc2.range': '4',
          'osc2.pitch': 5.2,
          'osc2.level': 8,
        },
        notes: {
          'osc1.pulse':
            'OSC 1 (oscillator 1) switches to its square, a hollow tone with fewer harmonics than a saw.',
          'osc2.range': 'footage comes from organ pipes; 4’ is an octave above the normal 8’.',
          'osc2.pitch':
            'OSC 2 a little over a fourth higher again, about 2.7 times the fundamental. Off a whole semitone it sounds like metal; on a whole number it sounds more like an organ.',
          'osc2.level': 'the overtone fairly strong against OSC 1.',
        },
        listen:
          'an unrelated, clangy high tone on every key. Nudge PITCH to +5 and it turns more organ-like.',
      },
      {
        title: 'Round off the tone',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) cuts the highs so the squares lose their buzz and become near-sine tones, the pure, soft sound of a bowl.',
        set: {
          'vcf.freq': 4.2,
          'vcf.kybd': 7,
          'vcf.res': 2,
        },
        notes: {
          'vcf.freq':
            'low enough to strip most harmonics. Higher brings back the buzz of the squares.',
          'vcf.kybd':
            'keyboard tracking. Higher notes open the filter further, so the top of the keyboard does not go dull and the high overtone survives.',
          'vcf.res': 'a touch of resonance at the cutoff, a small ring that suits metal.',
        },
        listen:
          'the tone going from buzzy to smooth and bell-like. Play high and low and the overtone stays present across the range; drop KYBD to 0 and high notes lose it.',
      },
      {
        title: 'Strike, then ring',
        module: 'env',
        why: 'The loudness shape of a struck bowl: a soft strike, no held level, and a ring that takes several seconds to die, whether you hold the key or not. VCA button, CURVES off: the A, D, S, R faders now set the VCA (voltage-controlled amplifier) envelope, which shapes loudness.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 1.5,
          'vcaEnv.decay': 8.4,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 8.4,
        },
        notes: {
          'vcaEnv.attack': 'attack. Just long enough to round off the click, like a padded beater.',
          'vcaEnv.sustain': 'sustain at zero, so the sound always fades, as a real bowl does.',
          'vcaEnv.release':
            'decay, how long the bowl rings after the strike. Longer is a bigger bowl.',
          'vcaEnv.decay': 'release matches decay, so letting go early does not cut the ring short.',
        },
        listen:
          'tap a key and let go at once. The note still rings out for several seconds. Play a few in a row and they overlap.',
      },
      {
        title: 'Make it beat',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. Slot 1 adds a gentle tremolo, so the ring pulses in level like the beating of a real bowl. FX, SLOT 1, page 1-7: this only picks what the screen shows. The FX mode is INSERT, so the whole sound goes through.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'auto-pan',
          'fx1.auto-pan.spd': 1.5,
          'fx1.auto-pan.phs': 0,
          'fx1.auto-pan.wav': -50,
          'fx1.auto-pan.dep': 35,
        },
        notes: {
          'fx1.type': 'normally pans left and right.',
          'fx1.auto-pan.phs': 'both sides move together, so it becomes a tremolo, level only.',
          'fx1.auto-pan.spd':
            'one and a half pulses a second, how fast the ring beats. Slower is a big, calm bowl; faster sounds nervous.',
          'fx1.auto-pan.wav': 'a smooth triangle rather than a hard chop.',
          'fx1.auto-pan.dep': 'a shallow pulse. Higher makes it throb.',
        },
        listen: 'strike a note and listen to the tail. It now wavers in level as it fades.',
      },
      {
        title: 'A quiet room',
        module: 'fx',
        why: 'A hall reverb in slot 2 puts the bowl in a quiet room, so the end of each ring blends into the space rather than stopping in dry air.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'hallrev',
          'fx2.hallrev.dcy': 3,
          'fx2.hallrev.mix': 30,
        },
        notes: {
          'fx2.type': 'a hall reverb. The slots run in a row, so the tremolo feeds it.',
          'fx2.hallrev.dcy':
            'a medium tail. Longer turns it into a temple; shorter keeps it intimate.',
          'fx2.hallrev.mix': 'mostly dry, so the strike stays clear and the room sits behind it.',
        },
        listen:
          'the very end of a note. The ring now trails into a soft room instead of just fading out.',
      },
    ],
    context: {
      'osc2.pitch':
        'In this sound: where the overtone sits. On a whole number of semitones it sounds more like an organ; between them, more like metal.',
      'vcaEnv.decay': 'In this sound: how long the bowl rings.',
      'fx1.auto-pan.spd': 'In this sound: how fast the ring beats.',
    },
    tweaks: [
      {
        id: 'osc2.pitch',
        try: 'Move between 3.5 and 7',
        hear: 'Different bowls: some sweeter, some harsher and more clangorous.',
      },
      {
        id: 'fx1.auto-pan.dep',
        try: 'Move between 0 and 70',
        hear: 'From a steady ring to a strong, wobbling beat.',
      },
    ],
  },
  {
    id: 'sub-swell',
    name: 'Deep Sub Drone',
    ref: 'Two nearly matched low squares beating slowly, the patient analogue drone Éliane Radigue made her own',
    artist: 'Éliane Radigue',
    tags: ['drone', 'ambient', '70s'],
    level: 2,
    blurb:
      'A very low, steady tone that slowly grows and fades, with gentle beating between two nearly matched oscillators.',
    how: 'Two squares, both at 16’, are tuned a tiny amount apart. They drift in and out of phase, so the drone slowly swells and thins without anything else moving. The filter is nearly shut, so what is left is close to pure low tones, and BOOST adds weight on big speakers. A little LFO on the filter adds the faintest change of colour.',
    bpm: 60,
    riff: [[0, 48, 15.8]],
    steps: [
      {
        title: 'Two low squares, nearly matched',
        module: 'osc',
        why: 'Two hollow square waves, both an octave down, tuned a hair apart. Nearly matched oscillators drift in and out of phase, so the drone swells and thins by itself. Both RANGES 16’ (in OSC EDIT): footage comes from organ pipes; 16’ is an octave below normal, so the drone sits in the sub range. PITCH 0 (a hair sharp)',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'ui.page': 'osc',
          'osc1.range': '16',
          'osc2.range': '16',
          'osc2.level': 9,
          'osc2.pitch': 0.04,
        },
        notes: {
          'osc1.pulse':
            'OSC 1 (oscillator 1) plays its square, a hollow tone with only odd harmonics.',
          'osc2.level': 'OSC 2 almost as loud as the fixed OSC 1, so the beating is deep.',
          'osc2.pitch':
            'OSC 2 sits a few cents above OSC 1. Smaller is a slower swell; move it towards 0.2 and the beating speeds up to a pulse.',
        },
        listen:
          'hold one low note. It grows and fades over several seconds with nothing else moving.',
      },
      {
        title: 'Almost pure tone',
        module: 'filter',
        why: 'The filter nearly shut, so most of the squares’ buzz goes and what is left is close to pure low tone, with extra weight at the very bottom.',
        set: {
          'vcf.freq': 3.2,
          'vcf.res': 3,
          'hpf.boost': true,
        },
        notes: {
          'vcf.freq':
            'the VCF (voltage-controlled filter) is a low-pass filter. This low it leaves little but the fundamental. Raise it and the buzz of the squares comes back.',
          'vcf.res':
            'a little resonance, a slight hum at the cutoff that keeps the tone from going completely dull.',
          'hpf.boost':
            'part of the HPF (high-pass filter) section, acting on the mix of all voices. It adds 12 dB below about 110 Hz: the weight you feel on big speakers rather than hear.',
        },
        listen:
          'the drone going smooth and dark. Toggle BOOST on headphones or big speakers and feel the low end grow.',
      },
      {
        title: 'The faintest movement',
        module: 'lfo',
        why: 'A very slow LFO on the filter, kept low, so the colour of the drone shifts only faintly over many seconds.',
        set: {
          'lfo2.rate': 0.5,
          'vcf.lfo': 3,
        },
        notes: {
          'lfo2.rate':
            'LFO 2 (low-frequency oscillator 2, a slow wave used to move things) takes about sixteen seconds per cycle. Faster makes the change obvious.',
          'vcf.lfo':
            'the VCF’s LFO fader, which uses LFO 2 by default. It sets how far the cutoff moves. Kept low, it is a slight brightening and darkening; high, it becomes a sweep.',
        },
        listen:
          'hold a note for half a minute. The tone gets a touch brighter, then darker again, under the slow beating from step 1.',
      },
      {
        title: 'Rise out of silence',
        module: 'amp',
        why: 'The loudness shape: the drone rises out of silence over seven seconds and fades just as slowly, and the output gets a lift to make up for the nearly closed filter. VCA button, CURVES off: the A, D, S, R faders now set the VCA (voltage-controlled amplifier) envelope, which shapes loudness.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 9,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 9,
          'vca.level': 3,
        },
        notes: {
          'vcaEnv.release':
            'the slowest attack used here. The drone comes in without any sense of a note starting.',
          'vcaEnv.sustain': 'sustain at full, so held notes stay at full level.',
          'vcaEnv.attack': 'equally slow fade after you let go.',
          'vca.level':
            'raises every voice after the filter. The closed filter took away much of the level; this gets it back.',
        },
        listen:
          'press a key and wait. It takes several seconds to arrive. Let go and it fades just as long.',
      },
      {
        title: 'A little space',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. Slot 1 gets a little ambient reverb, kept low so the drone stays close and dry. FX, SLOT 1, page 1-7: this only picks what the screen shows. The FX mode is INSERT, so the whole sound goes through.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'ambverb',
          'fx1.ambverb.dcy': 3,
          'fx1.ambverb.mix': 20,
        },
        notes: {
          'fx1.type': 'an ambient reverb, a soft, even space.',
          'fx1.ambverb.dcy': 'a medium tail.',
          'fx1.ambverb.mix':
            'mostly dry. More reverb would blur the slow beating, which is the point of this sound.',
        },
        listen:
          'the drone sounding like it is in a room rather than in your head. Push Mix up to 60 % and hear the beating smear out.',
      },
    ],
    context: {
      'osc2.pitch': 'In this sound: how fast the two oscillators beat. Smaller is slower.',
      'vcf.freq':
        'In this sound: how pure the drone is. Raise it and the buzz of the squares comes back.',
      'hpf.boost': 'In this sound: the weight you feel rather than hear.',
    },
    tweaks: [
      {
        id: 'osc2.pitch',
        try: 'Move between 0 and 0.2',
        hear: 'From a still tone to one that pulses slowly, then faster.',
      },
      {
        id: 'vcf.freq',
        try: 'Move between 2.5 and 5',
        hear: 'From a near-silent hum to a low, buzzing organ note.',
      },
    ],
  },
  {
    id: 'slow-bloom',
    name: 'Slow Bloom Pad',
    ref: 'A dark chord opening over about seven seconds, as if a light were slowly turned up in a drone piece',
    artist: 'Drone ambient',
    tags: ['pad', 'ambient', '00s'],
    level: 2,
    blurb:
      'A dark chord that opens very slowly over many seconds, as if a light were being turned up.',
    how: 'The filter starts nearly shut and the VCF envelope has a very long attack, so on each chord the filter opens over about seven seconds and then settles part way back. The chord goes from dim and muffled to warm and full. A second oscillator an octave up gives the opening filter more to reveal, and a long hall carries it.',
    bpm: 60,
    riff: [
      [0, 50, 15.6],
      [0, 57, 15.6],
      [0, 60, 15.6],
      [0, 65, 15.6],
    ],
    steps: [
      {
        title: 'A saw and an octave',
        module: 'osc',
        why: 'A saw with a quieter octave above it. The octave adds plenty of treble for the filter to open onto later, so the bloom has something to reveal.',
        set: {
          'osc1.saw': true,
          'osc2.level': 6.5,
          'osc2.pitch': 12,
        },
        notes: {
          'osc1.saw':
            'OSC 1 (oscillator 1) plays a saw, bright and full of harmonics. OSC 1 has no level fader; it is always in.',
          'osc2.level': 'OSC 2 brought in lower than OSC 1, as colour rather than a second lead.',
          'osc2.pitch':
            'OSC 2 an octave above OSC 1. It thickens the top of each chord. At 0 it would just double the note.',
        },
        listen:
          'a bright, buzzy pad for now, with the octave sparkle on top. Pull LEVEL · osc 2 down and the chord sounds plainer.',
      },
      {
        title: 'Start in the dark',
        module: 'filter',
        why: 'The filter pushed down to near darkness, with the envelope amount turned well up, so the brightness has to come from the envelope on each chord.',
        set: {
          'vcf.freq': 3,
          'vcf.env': 6,
        },
        notes: {
          'vcf.freq':
            'the VCF (voltage-controlled filter) cuts highs. This low, the chord is muffled. It is where the bloom starts.',
          'vcf.env':
            'how far the VCF envelope opens the filter on each note. Lower keeps the bloom dim; higher opens it brighter.',
        },
        listen:
          'the envelope still has its fast default shape, so each chord flashes bright for a moment, then settles half-closed. The next step slows that flash into a bloom.',
      },
      {
        title: 'A very slow opening',
        module: 'env',
        why: 'The VCF envelope is slowed right down, so the filter takes about six seconds to open on each chord. The sound goes from dim and muffled to warm and full. VCF button, CURVES off: the A, D, S, R faders now move the filter envelope. The VCA envelope keeps its own settings.',
        set: {
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 8.8,
          'vcfEnv.decay': 7,
          'vcfEnv.sustain': 7,
          'vcfEnv.release': 8,
        },
        notes: {
          'vcfEnv.attack':
            'attack, how long the chord takes to open. Longer is a slower dawn; shorter is a swell you can hear as a sweep.',
          'vcfEnv.sustain':
            'after the peak, the filter eases back to 70 % of the way, so held chords stay fairly open.',
          'vcfEnv.release': 'after you let go the filter closes slowly with the fade.',
        },
        listen:
          'hold a chord and count. The top end creeps in over several seconds, then eases back a little.',
      },
      {
        title: 'Slow in, slow out',
        module: 'amp',
        why: 'The loudness shape: chords fade in and fade out slowly, so the bloom is not undercut by a hard start. VCA button: the faders now set the VCA (voltage-controlled amplifier) envelope, which shapes loudness.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 6,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 8,
        },
        notes: {
          'vcaEnv.attack':
            'attack. The chord rises over most of a second, so the dark start is soft as well.',
          'vcaEnv.sustain': 'held chords stay at full level.',
          'vcaEnv.release':
            'a long fade after you let go, matched to the filter’s release so both close together.',
        },
        listen:
          'no click at the start. The level arrives first, then the brightness follows over the next seconds.',
      },
      {
        title: 'A long hall',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. A long, large hall in slot 1 carries the bloom so each chord fades into a big space. FX, SLOT 1, page 1-7: this only picks what the screen shows. The FX mode is INSERT, so the whole sound goes through.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'hallrev',
          'fx1.hallrev.dcy': 4.9,
          'fx1.hallrev.siz': 150,
          'fx1.hallrev.mix': 40,
        },
        notes: {
          'fx1.type': 'a hall reverb.',
          'fx1.hallrev.dcy':
            'the longest this reverb goes. The tail keeps going well after the release.',
          'fx1.hallrev.siz': 'a big space; echoes are further apart and build more slowly.',
          'fx1.hallrev.mix': 'enough room to hear, while the chord stays in front.',
        },
        listen: 'the chord’s tail. Let go and the bloom lingers in the hall for several seconds.',
      },
    ],
    context: {
      'vcfEnv.attack': 'In this sound: how long the chord takes to open.',
      'vcf.env': 'In this sound: how far the filter opens. Lower keeps the bloom dim.',
      'vcf.freq': 'In this sound: where the bloom starts.',
    },
    tweaks: [
      {
        id: 'vcfEnv.attack',
        try: 'Move between 6 and 9.5',
        hear: 'From a quick brightening to one so slow you notice it only after a while.',
      },
      {
        id: 'vcf.env',
        try: 'Move between 3 and 9',
        hear: 'From a gentle warming to a chord that opens right up.',
      },
    ],
  },
  {
    id: 'cathedral-drone',
    name: 'Cathedral Organ Drone',
    ref: 'Deep, hollow organ chords two octaves wide, hanging in a stone church as slow sacred drones do',
    artist: 'Church organ',
    tags: ['drone', 'ambient', '10s'],
    level: 2,
    blurb: 'Slow, sustained organ chords, two octaves wide, hanging in a stone church.',
    how: 'A pipe organ builds its tone from stops pitched in octaves, named by pipe length. Here OSC 1 is at 16’ and OSC 2 at 4’, two octaves above: a deep, hollow pair like two organ stops drawn together. Squares are close to the tone of stopped pipes. A short VCA attack gives the pipes a moment to speak, and the TC Deep Reverb on its Church setting gives the long, stone room.',
    bpm: 60,
    riff: [
      [0, 50, 7.8],
      [0, 57, 7.8],
      [0, 62, 7.8],
      [8, 48, 7.8],
      [8, 55, 7.8],
      [8, 64, 7.8],
    ],
    steps: [
      {
        title: 'Two stops, two octaves apart',
        module: 'osc',
        why: 'Two square waves set two octaves apart, like two organ stops drawn together. Squares are close to the hollow tone of stopped pipes. OSC1 16’, OSC2 4’ (in OSC EDIT): footage is named after organ pipe length. 16’ is an octave below normal, 4’ an octave above, so the two are two octaves apart. 8’ on OSC 2 gives a single octave, a plainer sound.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'ui.page': 'osc',
          'osc1.range': '16',
          'osc2.range': '4',
          'osc2.level': 7.5,
        },
        notes: {
          'osc1.pulse':
            'OSC 1 (oscillator 1) plays its square, a hollow, woody tone with only odd harmonics.',
          'osc2.level':
            'the upper stop a little quieter than the fixed OSC 1, so the low one stays the foundation.',
        },
        listen:
          'a deep, hollow tone with a clear high voice on top. Pull LEVEL · osc 2 down to hear the low stop alone.',
      },
      {
        title: 'A softer pipe tone',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) takes the edge off the squares, and the gentler 2-pole mode keeps some reediness so the pipes do not go dull.',
        set: {
          'vcf.freq': 6,
          'vcf.twoPole': true,
        },
        notes: {
          'vcf.freq': 'cuts the upper buzz. Lower makes it flute-like; higher makes it harsh.',
          'vcf.twoPole':
            'switches the filter from 4-pole (24 dB per octave, round and heavy) to 2-pole (12 dB per octave). The slope is shallower, so more upper harmonics leak through: round but still reedy.',
        },
        listen:
          'switch 2 POLE on and off. On, the chord keeps a reedy edge; off, it goes darker and more muffled at the same FREQ.',
      },
      {
        title: 'Pipes that speak slowly',
        module: 'env',
        why: 'The loudness shape: a short rise as the pipes speak, full level while held, and a tail that lets each chord fall away. The level is trimmed because two stops at full sustain are loud. VCA button, CURVES off: the A, D, S, R faders now set the VCA (voltage-controlled amplifier) envelope, which shapes loudness.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 3,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 5.5,
          'vca.level': -1.5,
        },
        notes: {
          'vcaEnv.attack':
            'attack. A short rise, like air filling the pipes. Longer sounds more distant and slow to speak.',
          'vcaEnv.sustain': 'held chords stay at full level, as an organ does.',
          'vcaEnv.release':
            'release, a short fade after you let go, so chords leave a tail for the reverb.',
          'vca.level': 'brings every voice down a little to leave headroom.',
        },
        listen: 'the soft onset of each chord, and the short fade when you let go.',
      },
      {
        title: 'A stone church',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. A TC reverb set to its Church preset puts the organ in a long stone room. FX, SLOT 1, page 1-7: this only picks what the screen shows. The FX mode is INSERT, so the whole sound goes through.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'tc-deepvrb',
          'fx1.tc-deepvrb.pst': 'Church',
          'fx1.tc-deepvrb.dcy': 6,
          'fx1.tc-deepvrb.mix': 45,
        },
        notes: {
          'fx1.type': 'a reverb with several complete spaces built in.',
          'fx1.tc-deepvrb.pst': 'the stone church space.',
          'fx1.tc-deepvrb.dcy':
            'a long tail, the size of the church. A Church decays longer than a Room at the same setting.',
          'fx1.tc-deepvrb.mix': 'a lot of room, so the chord hangs in the space.',
        },
        listen:
          'lift your hands off a chord. The sound hangs for several seconds, then fades. Change chords slowly and the old one blurs into the new.',
      },
    ],
    context: {
      'osc2.range':
        'In this sound: the second organ stop. 8’ gives a single octave instead, a plainer sound.',
      'fx1.tc-deepvrb.dcy': 'In this sound: the size of the church.',
      'vcaEnv.attack': 'In this sound: how slowly the pipes speak.',
    },
    tweaks: [
      {
        id: 'osc2.range',
        try: 'Switch between 8’ and 4’',
        hear: 'An octave apart, then two: plainer, then wider and more open.',
      },
      {
        id: 'fx1.tc-deepvrb.mix',
        try: 'Move between 20 and 70',
        hear: 'From close to the pipes to the back of the nave.',
      },
    ],
  },
  {
    id: 'lofi-musicbox',
    name: 'Lo-Fi Music Box',
    ref: 'A small, wavering music-box tune with gritty, worn echoes, from the corner of lo-fi ambient',
    artist: 'Lo-fi ambient',
    tags: ['pluck', 'ambient', '10s'],
    level: 2,
    blurb: 'A small, bell-like melody that wavers in pitch and echoes back gritty and worn.',
    how: 'A square and a quieter one an octave up give a small, bright tine. Each note is struck and dies away. A slow pitch wobble from LFO 1 sounds like an old recording, and the DECIMDELAY in slot 1 echoes the notes back with fewer bits and a lower sample rate, so the repeats sound gritty and far away.',
    bpm: 90,
    riff: [
      [0, 76, 0.4],
      [1, 72, 0.4],
      [2, 74, 0.4],
      [3, 67, 0.4],
      [4, 69, 0.4],
      [5, 71, 0.4],
      [6, 72, 1.5],
    ],
    steps: [
      {
        title: 'A small, bright tine',
        module: 'osc',
        why: 'A square wave with a quieter one an octave up gives a small, bright tine, like the comb of a music box.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'ui.page': 'osc',
          'osc2.range': '4',
          'osc2.level': 6,
        },
        notes: {
          'osc1.pulse':
            'OSC 1 (oscillator 1) plays its square, a hollow tone that is less buzzy than a saw.',
          'osc2.range': 'footage comes from organ pipes; 4’ is an octave above the 8’ OSC 1 is on.',
          'osc2.level':
            'OSC 2 sits lower than the fixed OSC 1, so it adds sparkle on top without taking over.',
        },
        listen:
          'a bright, slightly glassy tone. Pull LEVEL · osc 2 down to hear how much the octave adds.',
      },
      {
        title: 'Strike and die away',
        module: 'env',
        why: 'The filter softens the tone and the loudness shape makes each note a tap that rings away, rather than a held organ note. VCA button, CURVES off: the faders now set the VCA (voltage-controlled amplifier) envelope, which shapes loudness.',
        set: {
          'vcf.freq': 6,
          'vcf.kybd': 5,
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 5.2,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 5.2,
        },
        notes: {
          'vcf.freq':
            'the VCF (voltage-controlled filter) cuts the highs to take the edge off the squares.',
          'vcf.kybd':
            'keyboard tracking. Higher notes open the filter further, so the melody stays bright at the top.',
          'vcaEnv.attack': 'instant start, the strike of the tine.',
          'vcaEnv.release':
            'the note falls to silence in under half a second. Longer lets each tine ring on.',
          'vcaEnv.decay': 'same as decay, so short and long presses sound the same.',
        },
        listen: 'every note pinging and dying away, even if you hold the key.',
      },
      {
        title: 'An old recording',
        module: 'lfo',
        why: 'A slow pitch wobble, like a worn tape or a warped record. It affects both oscillators, so the whole note wavers.',
        set: {
          'ui.page': 'lfo1',
          'lfo1.shape': 'sine',
          'lfo1.rate': 3.2,
          'osc1.pitchMod': 0.9,
        },
        notes: {
          'lfo1.shape':
            'LFO 1 (low-frequency oscillator 1, a slow wave used to move things) is set to a sine, the smoothest shape, so the pitch drifts rather than jumps.',
          'lfo1.rate': 'about one wobble every two seconds, the slow sway of a tape.',
          'osc1.pitchMod':
            'how far the pitch moves. By default this fader moves OSC 2 as well. Above about 1.5 it sounds plainly out of tune.',
        },
        listen:
          'play a slow melody. Some notes land flat, some sharp. Set PITCH MOD to 0 and the melody is suddenly clean and new.',
      },
      {
        title: 'Gritty echoes',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. Slot 1 gets a decimator delay: the echoes come back with fewer bits and a lower sample rate, so they sound gritty and far away. FX, SLOT 1, page 1-7: this only picks what the screen shows. The FX mode is INSERT.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'decimdelay',
          'fx1.decimdelay.mix': 35,
          'fx1.decimdelay.tim': 500,
          'fx1.decimdelay.dsm': 45,
          'fx1.decimdelay.brc': 8,
        },
        notes: {
          'fx1.type': 'a delay with a lo-fi degrader in it.',
          'fx1.decimdelay.tim': 'half a second to the echo.',
          'fx1.decimdelay.mix': 'echoes under the dry notes.',
          'fx1.decimdelay.dsm':
            'lowers the sample rate, adding a metallic aliasing like an early sampler.',
          'fx1.decimdelay.brc': 'fewer bits give a crackly grit. 24 is clean.',
        },
        listen:
          'the dry note is clean, but its echo half a second later sounds crunchy and small, like an old recording.',
      },
      {
        title: 'A small room',
        module: 'fx',
        why: 'A plate reverb in slot 2 puts the music box in a small space, so the notes have somewhere to ring.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'platerev',
          'fx2.platerev.dcy': 1.8,
          'fx2.platerev.mix': 25,
        },
        notes: {
          'fx2.type':
            'a plate reverb, bright and dense. The slots run in a row, so the gritty echoes go through it too.',
          'fx2.platerev.dcy': 'a short tail, a small room rather than a hall.',
          'fx2.platerev.mix': 'mostly dry, so the melody stays clear.',
        },
        listen: 'the space around each ping. Set Mix to 0 and the tines sound dry and boxy.',
      },
    ],
    context: {
      'osc1.pitchMod':
        'In this sound: how worn the recording sounds. Above 1.5 it goes out of tune.',
      'fx1.decimdelay.brc': 'In this sound: how gritty the echoes are. 24 is clean.',
      'vcaEnv.decay': 'In this sound: how long each tine rings.',
    },
    tweaks: [
      {
        id: 'fx1.decimdelay.brc',
        try: 'Move between 4 and 16 bits',
        hear: 'From crackling, broken echoes to nearly clean ones.',
      },
      {
        id: 'osc1.pitchMod',
        try: 'Move between 0 and 1.5',
        hear: 'From a clean music box to a warped old tape of one.',
      },
    ],
  },
  {
    id: 'haunting-lead',
    name: 'Haunting Poly Lead',
    ref: 'Dixon and Stein’s "Stranger Things" theme is the touchstone: a dark, swelling line on a long echo',
    artist: 'Kyle Dixon and Michael Stein',
    tags: ['lead', 'ambient', '10s'],
    level: 2,
    blurb: 'A dark, swelling synth line that hangs in the air with a long echo behind it.',
    how: 'A saw and a square, slightly apart, through a half-closed filter give a thick, brassy tone with the brightness held back. A slow VCA attack means each note swells rather than starts, and the VCF envelope opens the filter a little as it swells. A delay and a long hall make the line hang over whatever comes next.',
    bpm: 80,
    riff: [
      [0, 60, 1.8],
      [2, 64, 1.8],
      [4, 67, 1.8],
      [6, 71, 1.8],
      [8, 72, 3.6],
      [12, 71, 3.6],
    ],
    steps: [
      {
        title: 'A saw and a square, slightly apart',
        module: 'osc',
        why: 'A sawtooth and a square nearly matched in tuning. Their slow beating thickens every note, which is what makes this line sound big and brassy even played one note at a time.',
        set: {
          'osc1.saw': true,
          'osc2.level': 8.5,
          'osc2.pitch': 0.12,
        },
        notes: {
          'osc1.saw':
            'OSC 1 (oscillator 1) plays a saw, bright and full of harmonics. OSC 1 has no level fader; it is always in.',
          'osc2.level': 'OSC 2 almost as loud as OSC 1, so the two blend evenly.',
          'osc2.pitch':
            'OSC 2 a tenth of a semitone sharp. Too little to sound out of tune, enough to make the pair beat slowly.',
        },
        listen:
          'a slow pulse in a held note. Set PITCH back to 0 and the note goes still and thinner.',
      },
      {
        title: 'Hold the brightness back',
        module: 'filter',
        why: 'The filter holds the brightness back so the line is dark, and a slow filter envelope opens it a little as each note grows. VCF button, CURVES off: the A, D, S, R faders now move the filter envelope.',
        set: {
          'vcf.freq': 5.2,
          'vcf.res': 2.5,
          'vcf.env': 2.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 5,
          'vcfEnv.decay': 6,
          'vcfEnv.sustain': 5,
          'vcfEnv.release': 6,
        },
        notes: {
          'vcf.freq':
            'the VCF (voltage-controlled filter) cuts highs. About half down; lower is darker.',
          'vcf.res': 'a touch of resonance for a slight edge.',
          'vcf.env':
            'how far the VCF envelope opens the filter. Kept small, so it brightens only slightly.',
          'vcfEnv.release': 'the filter opens over a third of a second, then settles back halfway.',
        },
        listen:
          'each note warming up a little just after it starts. Pull ENV to 0 and the tone stays flat.',
      },
      {
        title: 'Swell in',
        module: 'env',
        why: 'The loudness shape: every note swells in rather than starting hard, and hangs on after you let go. VCA button, CURVES off: the A, D, S, R faders now set the VCA (voltage-controlled amplifier) envelope, which shapes loudness.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 6.5,
        },
        notes: {
          'vcaEnv.decay':
            'attack. Each note swells in over about a third of a second. Lower it and the line turns into a brass stab.',
          'vcaEnv.sustain': 'held notes stay at full level.',
          'vcaEnv.release': 'a long fade after you let go, so notes overlap into the next.',
        },
        listen:
          'the swell at the start of each note, matched by the filter opening from step 2. Play a slow line and hear notes hang into each other.',
      },
      {
        title: 'Echo and space',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. Slot 1 gets a delay and slot 2 a hall, so the line hangs over whatever comes next. FX, SLOT 2, page 1-7: this only picks what the screen shows. The FX mode is INSERT, and the slots run in a row, 1 into 2.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '2',
          'ui.fxPart': 'a',
          'fx1.type': 'delay',
          'fx1.delay.tim': 560,
          'fx1.delay.mix': 25,
          'fx2.type': 'hallrev',
          'fx2.hallrev.dcy': 4,
          'fx2.hallrev.mix': 35,
        },
        notes: {
          'fx1.delay.tim': 'a dotted eighth at 80 BPM, so the echoes fall between the beats.',
          'fx1.delay.mix': 'the echoes sit behind the line.',
          'fx2.hallrev.dcy': 'a long hall tail after the echoes.',
          'fx2.hallrev.mix': 'enough to blur the echoes into the room.',
        },
        listen:
          'play a short phrase and stop. The last notes repeat off the beat and fade into the hall.',
      },
    ],
    context: {
      'vcaEnv.attack':
        'In this sound: why each note swells in. Lower it and the line turns into a brass stab.',
      'vcf.freq': 'In this sound: how dark the line is.',
      'osc2.pitch': 'In this sound: the slow beating that makes it sound thick.',
    },
    tweaks: [
      {
        id: 'vcaEnv.attack',
        try: 'Move between 2 and 6',
        hear: 'From a clear, sharp line to one that fades in from nothing.',
      },
      {
        id: 'vcf.freq',
        try: 'Move between 4 and 7',
        hear: 'From muffled and ominous to bright and brassy.',
      },
    ],
  },
  {
    id: 'aurora-pad',
    name: 'Aurora Shimmer Pad',
    ref: 'A bright, airy pad glowing high above the bass, the shoegaze-electronic shimmer of Ulrich Schnauss',
    artist: 'Ulrich Schnauss',
    tags: ['pad', 'ambient', '00s'],
    level: 2,
    blurb: 'A bright, wide pad that glows and shimmers high above the bass.',
    how: 'A saw and an octave above it, with the HPF taking the low end away, leave a bright, airy pad that sits high. The Dimensional Chorus, after the Roland Dimension D, spreads it wide without an obvious wobble, and a slow LFO on the filter makes the brightness swell and fade. A long hall turns it into a glow.',
    bpm: 70,
    riff: [
      [0, 64, 7.6],
      [0, 68, 7.6],
      [0, 71, 7.6],
      [0, 76, 7.6],
      [8, 61, 7.6],
      [8, 64, 7.6],
      [8, 68, 7.6],
      [8, 73, 7.6],
    ],
    steps: [
      {
        title: 'Bright and high',
        module: 'osc',
        why: 'A saw with a second oscillator an octave above, through a mostly open filter. Bright and airy from the start, with plenty of top end to shimmer.',
        set: {
          'osc1.saw': true,
          'osc2.level': 7,
          'osc2.pitch': 12,
          'vcf.freq': 6.8,
        },
        notes: {
          'osc1.saw':
            'OSC 1 (oscillator 1) plays a saw, the brightest wave. OSC 1 has no level fader; it is always in.',
          'osc2.pitch':
            'OSC 2 an octave up, a little quieter than OSC 1. It lifts the whole pad upwards. At 0 st it would just double the note.',
          'vcf.freq':
            'the VCF (voltage-controlled filter) is a low-pass filter. Mostly open here, it only takes off the harshest fizz. Lower is warmer, higher is glassier.',
        },
        listen:
          'a bright, organ-like chord with a clear octave on top. It starts and stops abruptly for now; the envelope comes in step 3.',
      },
      {
        title: 'Take away the low end',
        module: 'filter',
        why: 'The HPF (high-pass filter) removes the low end, so the pad floats above whatever plays under it instead of competing with the bass.',
        set: {
          'hpf.freq': 3.5,
        },
        notes: {
          'hpf.freq':
            'everything below about 100 Hz is cut. Unlike the VCF, this filter acts on the mix of all twelve voices after they are added together. Higher thins the pad further; at 0 it lets the full low end through.',
        },
        listen:
          'play a low chord and move FREQ · HPF between 0 and 3.5. The weight drops away and the pad seems to lift. With a bass line under it, the two stop clashing.',
      },
      {
        title: 'A slow glow',
        module: 'lfo',
        why: 'A slow LFO on the filter makes the brightness rise and fall over several seconds, and the loudness shape turns the organ-like chord into a pad. VCA button, CURVES off: the A, D, S, R faders now set the VCA (voltage-controlled amplifier) envelope, which shapes loudness.',
        set: {
          'lfo2.rate': 1.8,
          'vcf.lfo': 3.5,
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 5.5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 7,
        },
        notes: {
          'lfo2.rate':
            'LFO 2 (low-frequency oscillator 2, a slow wave used to move things) takes about seven seconds per cycle.',
          'vcf.lfo':
            'the VCF’s LFO fader, which uses LFO 2 by default. How far the cutoff moves. More is an obvious sweep; less, a faint glow.',
          'vcaEnv.release':
            'chords fade in over half a second, hold, and fade slowly after you let go. D stays at 380 ms and has nothing to do at full sustain.',
        },
        listen: 'hold a chord for ten seconds. The top end swells and fades on its own.',
      },
      {
        title: 'Wide chorus, long hall',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. A Dimension-style chorus widens the pad without an obvious wobble, and a long hall turns it into a glow. FX, SLOT 2, page 1-7: this only picks what the screen shows. The FX mode is INSERT, and slot 1 feeds slot 2.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '2',
          'ui.fxPart': 'a',
          'fx1.type': 'chorus-d',
          'fx1.chorus-d.sw2': 'ON',
          'fx1.chorus-d.sw3': 'ON',
          'fx2.type': 'hallrev',
          'fx2.hallrev.dcy': 4,
          'fx2.hallrev.mix': 45,
        },
        notes: {
          'fx1.type':
            'a chorus after the Roland Dimension D, with preset buttons instead of speed and depth.',
          'fx1.chorus-d.sw3':
            'button 2 adds a little spread, button 3 a stronger one. With only button 2 the pad is narrower and cleaner.',
          'fx2.hallrev.dcy': 'a long hall tail.',
          'fx2.hallrev.mix': 'a lot of room, so the pad glows.',
        },
        listen:
          'on headphones, the pad fills both sides without a pitch wobble. Switch Sw3 off to hear it narrow.',
      },
    ],
    context: {
      'hpf.freq': 'In this sound: keeps the pad high and out of the bass.',
      'vcf.lfo': 'In this sound: the slow swell of brightness.',
      'fx1.chorus-d.sw3':
        'In this sound: a stronger spread. With only button 2 the pad is narrower and cleaner.',
    },
    tweaks: [
      {
        id: 'hpf.freq',
        try: 'Move between 0 and 6',
        hear: 'From a full, warm pad to a thin shimmer with no body.',
      },
      {
        id: 'fx2.hallrev.mix',
        try: 'Move between 20 and 70',
        hear: 'From a clear pad to a haze of light.',
      },
    ],
  },
  {
    id: 'arctic-pad',
    name: 'Arctic Glass Pad',
    ref: 'A thin, cold pulse tone with a bright reverb, like light on ice: Biosphere’s "Substrata"',
    artist: 'Biosphere',
    tags: ['pad', 'ambient', '90s'],
    level: 2,
    blurb: 'A thin, cold, glassy tone with a bright reverb, like light on ice.',
    how: 'A narrow pulse wave is thin and hollow; with the HPF up and the 2-pole filter part open it has no warmth at all. LFO 1 sweeps the pulse width slowly so the tone keeps shifting. The reverb has its damping set high, so the tail stays bright and glassy instead of fading to dark.',
    bpm: 50,
    riff: [
      [0, 69, 7.6],
      [0, 76, 7.6],
      [8, 71, 7.6],
      [8, 74, 7.6],
    ],
    steps: [
      {
        title: 'A thin, moving pulse',
        module: 'osc',
        why: 'A narrow pulse whose width sweeps slowly. A thin pulse is hollow and nasal, and as the width moves the tone keeps shifting, which stops the pad sitting still.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'ui.page': 'osc',
          'osc1.pwmSrc': 'lfo1',
          'osc1.pwm': 6,
          'lfo1.rate': 2,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays its pulse wave.',
          'osc1.pwmSrc':
            'PWM is pulse-width modulation, moving the width of the pulse. Now LFO 1 (low-frequency oscillator 1, a slow wave) does the moving.',
          'osc1.pwm':
            'with a source chosen, this fader no longer sets the width; it sets how far LFO 1 sweeps it. Higher gives a bigger shift in tone.',
          'lfo1.rate': 'about five and a half seconds per sweep.',
        },
        listen:
          'hold a note. The tone moves between hollow and thin, nasal and back. Set PWM to 0 and it goes still.',
      },
      {
        title: 'No warmth',
        module: 'filter',
        why: 'All the warmth taken away: the HPF (high-pass filter) removes the body and the VCF (voltage-controlled filter) in its brighter 2-pole mode leaves a thin, glassy edge.',
        set: {
          'hpf.freq': 5,
          'vcf.freq': 5.8,
          'vcf.twoPole': true,
          'vcf.res': 3,
        },
        notes: {
          'hpf.freq':
            'cuts everything below about 200 Hz on the mixed sound. Higher is thinner still; at 0 the body comes back.',
          'vcf.freq': 'the low-pass filter part open, trimming the top.',
          'vcf.twoPole':
            '12 dB per octave instead of 24, so more upper harmonics get through. Brighter and thinner than the default 4-pole.',
          'vcf.res': 'a little resonance, a faint whistle at the cutoff that suits a cold tone.',
        },
        listen:
          'play low notes and they sound small and papery. Toggle 2 POLE to hear it go rounder and warmer.',
      },
      {
        title: 'Slow in, slow out',
        module: 'env',
        why: 'The loudness shape: chords fade in over more than a second and linger after you let go. VCA button, CURVES off: the A, D, S, R faders now set the VCA (voltage-controlled amplifier) envelope, which shapes loudness.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 6.5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 7.5,
        },
        notes: {
          'vcaEnv.attack': 'attack, a slow fade in. Shorter makes chords start like an organ.',
          'vcaEnv.sustain': 'held chords stay at full level.',
          'vcaEnv.release': 'release, a long fade after you let go.',
        },
        listen:
          'the soft start of each chord, and the tail when you lift your hands, with the pulse still shifting inside it.',
      },
      {
        title: 'A bright, cold room',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. A large ambient reverb with its damping set high keeps the tail bright, so it sounds icy rather than warm. FX, SLOT 1, page 1-7: this only picks what the screen shows. The FX mode is INSERT, so the whole sound goes through.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'ambverb',
          'fx1.ambverb.dcy': 6.5,
          'fx1.ambverb.siz': 90,
          'fx1.ambverb.dmp': 14000,
          'fx1.ambverb.mix': 55,
        },
        notes: {
          'fx1.type': 'an ambient reverb.',
          'fx1.ambverb.dcy': 'a long tail.',
          'fx1.ambverb.siz': 'a big space; echoes spread out and build slowly.',
          'fx1.ambverb.dmp':
            'how fast treble dies in the tail. This high, the tail keeps its treble. Lower it and the room turns warm and dark.',
          'fx1.ambverb.mix': 'more reverb than dry.',
        },
        listen:
          'the tail staying glassy as it fades. Pull Damping down to 3 kHz and hear it turn soft and woolly.',
      },
    ],
    context: {
      'fx1.ambverb.dmp':
        'In this sound: why the tail sounds icy. Lower it and the room turns warm and dark.',
      'hpf.freq': 'In this sound: takes all the warmth away.',
      'osc1.pwm': 'In this sound: how far the pulse width moves, and so how much the tone shifts.',
    },
    tweaks: [
      {
        id: 'fx1.ambverb.dmp',
        try: 'Move between 2000 and 18000 Hz',
        hear: 'From a warm, soft tail to a glassy, glittering one.',
      },
      {
        id: 'hpf.freq',
        try: 'Move between 0 and 7',
        hear: 'From a round tone to a thin, whistling one.',
      },
    ],
  },
  {
    id: 'sync-drone',
    name: 'Sweeping Sync Drone',
    ref: 'A held drone whose synced overtones tear and sing as they sweep, as on Klaus Schulze’s "Timewind"',
    artist: 'Klaus Schulze',
    tags: ['drone', 'ambient', '70s'],
    level: 3,
    blurb: 'A held drone whose tone slowly tears and sings as its overtones sweep up and down.',
    how: 'OSC 2 is synced to OSC 1: it restarts every time OSC 1 does, so the note stays the same but the tone changes as OSC 2’s own pitch moves. LFO 1 sweeps OSC 2’s pitch very slowly, so the overtones climb and fall with a vocal, tearing sound. The filter softens the top, and a long hall blurs it.',
    bpm: 60,
    riff: [[0, 45, 15.8]],
    steps: [
      {
        title: 'Sync OSC 2 to OSC 1',
        module: 'osc',
        why: 'Hard sync locks OSC 2 to OSC 1: OSC 2 restarts every time OSC 1 does, so the pitch stays put while OSC 2’s own tuning changes the tone instead.',
        set: {
          'osc1.saw': true,
          'osc2.level': 10,
          'osc2.sync': true,
          'osc2.pitch': 5,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1) plays a saw. It sets the pitch you hear.',
          'osc2.level': 'OSC 2 at full, as loud as the fixed OSC 1.',
          'osc2.sync':
            'OSC 2 is reset by OSC 1 on every cycle. Its pitch no longer detunes; it changes the overtones.',
          'osc2.pitch':
            'OSC 2 tuned a fourth up. With sync on, this sounds as a brighter, more tearing tone at OSC 1’s pitch, not as a second note.',
        },
        listen:
          'move PITCH slowly while holding a note. The note stays the same but the tone tears and sings. Switch SYNC off and a separate note a fourth up appears.',
      },
      {
        title: 'Sweep OSC 2 slowly',
        module: 'lfo',
        why: 'LFO 1 sweeps OSC 2’s tuning very slowly, so under sync the overtones climb and fall with a vocal, tearing sound over many seconds.',
        set: {
          'osc2.pitchMod': 5,
          'lfo1.rate': 1.4,
        },
        notes: {
          'osc2.pitchMod':
            'how far OSC 2’s pitch is moved by its source, LFO 1 (low-frequency oscillator 1, a slow wave) by default. Deep, so the sweep covers a wide range of overtones.',
          'lfo1.rate': 'about eight seconds for one sweep up and down. Faster sounds like a siren.',
        },
        listen:
          'hold one note for twenty seconds. The overtones rise and fall like a slow vowel. Switch SYNC off and the same movement becomes a wailing pitch instead.',
      },
      {
        title: 'Soften the top',
        module: 'filter',
        why: 'The filter softens the top of the sweep so it sings rather than rasps, and the loudness shape turns it into a drone that fades in and out slowly. VCA button, CURVES off: the faders now set the VCA (voltage-controlled amplifier) envelope, which shapes loudness.',
        set: {
          'vcf.freq': 6,
          'vcf.res': 3,
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 7,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 8,
        },
        notes: {
          'vcf.freq':
            'the VCF (voltage-controlled filter) cuts the highs. Sync makes a lot of harsh top end; this takes the worst off.',
          'vcf.res':
            'a little resonance, adding a slight singing peak when the sweep passes the cutoff.',
          'vcaEnv.release':
            'a slow fade in, full level while held, and a long fade after. D stays at 380 ms.',
        },
        listen:
          'the sweep now sounds vocal rather than buzzy. Raise FREQ to 10 and hear the rasp come back.',
      },
      {
        title: 'A long hall',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. A long, large hall blurs the sweep, so the moving overtones smear into a wash. FX, SLOT 1, page 1-7: this only picks what the screen shows. The FX mode is INSERT, so the whole sound goes through.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'hallrev',
          'fx1.hallrev.dcy': 4.9,
          'fx1.hallrev.siz': 140,
          'fx1.hallrev.mix': 40,
        },
        notes: {
          'fx1.type': 'a hall reverb.',
          'fx1.hallrev.dcy': 'the longest this hall goes.',
          'fx1.hallrev.siz': 'a big space.',
          'fx1.hallrev.mix': 'enough to blur the sweep while the dry drone stays in front.',
        },
        listen: 'the sweep’s past colours still ringing in the room while new ones come in.',
      },
    ],
    context: {
      'osc2.sync':
        'In this sound: what turns a pitch sweep into a tone sweep. Off, OSC 2 wails up and down in pitch.',
      'osc2.pitchMod': 'In this sound: how far the overtones sweep.',
      'lfo1.rate': 'In this sound: how long one sweep takes.',
    },
    tweaks: [
      {
        id: 'osc2.sync',
        try: 'Switch off, then back on',
        hear: 'A siren of pitch, then a held note whose tone sweeps.',
      },
      {
        id: 'osc2.pitchMod',
        try: 'Move between 2 and 7',
        hear: 'From a gentle shimmer to a wide, tearing sweep.',
      },
    ],
  },
  {
    id: 'sine-ghost',
    name: 'Singing Filter Ghost',
    ref: 'An eerie, swooping sine from the filter alone, the 1950s electronic sci-fi of Bebe and Louis Barron',
    artist: 'Bebe and Louis Barron',
    tags: ['lead', 'ambient', '50s'],
    level: 3,
    blurb: 'A pure, eerie tone that swoops between notes, made by the filter alone.',
    how: 'With the oscillators off and RES at the top, the filter rings on its own at its cutoff: an almost pure sine tone. KYBD at full makes that tone follow the keys. A trace of noise gets the ringing started. In MONO with PORTAMENTO the pitch swoops between notes like a theremin, and LFO 1 on the filter adds the vibrato.',
    bpm: 60,
    riff: [
      [0, 72, 1.9],
      [2, 79, 1.9],
      [4, 76, 1.9],
      [6, 84, 1.9],
    ],
    steps: [
      {
        title: 'Silence the oscillators',
        module: 'mixer',
        why: 'Everything but a trace of noise is switched off. The noise is not meant to be heard; it is there to set the filter ringing in the next step.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': false,
          'osc2.level': 0,
          'noise.level': 1.5,
        },
        notes: {
          'osc1.pulse':
            'OSC 1 (oscillator 1) has no level fader, so switching off both its waves is how it is silenced.',
          'osc2.level': 'OSC 2 stays off.',
          'noise.level':
            'a very small amount of white noise. More noise adds audible breath under the tone.',
        },
        listen: 'very little: a faint hiss at most. That is correct for now.',
      },
      {
        title: 'Let the filter sing',
        module: 'filter',
        why: 'Resonance at the top makes the filter ring on its own, an almost pure sine tone at the cutoff, and full keyboard tracking makes that tone play in tune with the keys.',
        set: {
          'vcf.res': 10,
          'vcf.kybd': 10,
          'vcf.freq': 4.5,
        },
        notes: {
          'vcf.res':
            'resonance is a boost at the cutoff. At the top the filter self-oscillates. Below the top the ringing dies away and only a faint hiss is left.',
          'vcf.kybd':
            'keyboard tracking. At full the cutoff follows the keys exactly, so the tone is playable in tune.',
          'vcf.freq':
            'the VCF (voltage-controlled filter) cutoff, which here sets where the tone lands for each key. Move it to tune the whole instrument.',
        },
        listen: 'a clean, whistling tone on each key. Pull RES down a notch and it vanishes.',
      },
      {
        title: 'Swoop like a theremin',
        module: 'glide',
        why: 'One note at a time, sliding into each other, like a theremin.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono',
          'glide.time': 3.5,
        },
        notes: {
          'voice.mode':
            'only one voice plays, so each new note takes over from the last. Glide needs this to go from one note to the next.',
          'glide.time':
            'glide time between notes. Over a second, so every change of note is a slow swoop. Shorter is a quick slide; 0 is a plain jump.',
        },
        listen:
          'play two notes an octave apart, one after the other. The pitch slides all the way between them. Play fast and it never quite arrives.',
      },
      {
        title: 'Vibrato and a room',
        module: 'lfo',
        why: 'A slow vibrato on the filter, which moves the pitch of the ringing tone, a soft start to each note, and a hall to put it in a film-score space. VCA button, CURVES off: A 180 ms, S 100 %, R 550 ms for the VCA (voltage-controlled amplifier) envelope. Notes fade in and linger.',
        set: {
          'ui.page': 'fx',
          'vcf.lfoSel': 'lfo1',
          'lfo1.rate': 4.6,
          'vcf.lfo': 1.5,
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 4,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 5.5,
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'hallrev',
          'fx1.hallrev.dcy': 3.5,
          'fx1.hallrev.mix': 35,
        },
        notes: {
          'vcf.lfoSel':
            'the VCF’s LFO fader normally uses LFO 2; here LFO 1 (low-frequency oscillator 1, a slow wave).',
          'vcf.lfo':
            'about one wobble a second, kept shallow. Moving the cutoff moves the ringing pitch, so this is vibrato. More is a wide warble.',
          'fx1.hallrev.mix':
            'the FX engine is the built-in effects processor; this is a hall with a 3.5 s tail, mixed at 35 %.',
        },
        listen: 'a wavering tone that swoops between notes and trails into the room.',
      },
    ],
    context: {
      'vcf.res':
        'In this sound: the whole sound. Below the top the ringing dies away and only a faint hiss is left.',
      'vcf.kybd': 'In this sound: makes the tone play in tune with the keys.',
      'glide.time': 'In this sound: the swoop between notes.',
    },
    tweaks: [
      {
        id: 'glide.time',
        try: 'Move between 0 and 5',
        hear: 'From clean steps to long, eerie swoops.',
      },
      {
        id: 'noise.level',
        try: 'Raise to 5',
        hear: 'A breathy hiss joins the pure tone, like wind through the ghost.',
      },
    ],
  },
  {
    id: 'wall-of-light',
    name: 'Wall of Light Pad',
    ref: 'A huge, bright, stacked pad that fills the room, like the synths of M83’s "Hurry Up, We’re Dreaming"',
    artist: 'M83',
    tags: ['pad', 'ambient', '10s'],
    level: 2,
    blurb: 'A huge, bright, stacked pad that fills the whole space.',
    how: 'Three voices per note in UNISON-3, spread apart by UNISON DETUNE, plus OSC 2 an octave up, make every note of the chord a thick stack of saws and squares. The filter is mostly open, a slow attack stops it hitting too hard, a chorus widens it further and a long hall makes it enormous.',
    bpm: 70,
    riff: [
      [0, 50, 7.6],
      [0, 57, 7.6],
      [0, 62, 7.6],
      [0, 66, 7.6],
      [8, 47, 7.6],
      [8, 54, 7.6],
      [8, 62, 7.6],
      [8, 66, 7.6],
    ],
    steps: [
      {
        title: 'Three voices a note',
        module: 'osc',
        why: 'Each key plays three voices at once, tuned slightly apart, plus a second oscillator an octave up. A chord becomes a thick stack of saws and squares.',
        set: {
          'osc1.saw': true,
          'osc2.level': 7.5,
          'osc2.pitch': 12,
          'ui.page': 'poly',
          'voice.mode': 'uni3',
          'voice.detune': 5,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1) plays a saw.',
          'osc2.pitch':
            'OSC 2 an octave above, a little quieter than the fixed OSC 1. It adds height.',
          'voice.mode':
            'three of the twelve voices on every note. A four-note chord uses all twelve; a fifth note steals one.',
          'voice.detune':
            'how far apart the stacked voices are tuned. More is wider and more chorused; less is tighter.',
        },
        listen:
          'one note now sounds like several synths. Set UNISON DETUNE to 0 and it collapses into one plain tone.',
      },
      {
        title: 'Bright but not harsh',
        module: 'filter',
        why: 'The filter takes the edge off without dulling the pad, and the loudness shape stops the chords hitting too hard. VCA button, CURVES off: the faders now set the VCA (voltage-controlled amplifier) envelope, which shapes loudness.',
        set: {
          'vcf.freq': 6.8,
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 7,
        },
        notes: {
          'vcf.freq':
            'the VCF (voltage-controlled filter) cuts highs. Fairly high, so it stays bright but not harsh.',
          'vcaEnv.decay': 'attack. Chords rise over a third of a second.',
          'vcaEnv.sustain': 'held chords stay at full level.',
          'vcaEnv.release': 'release, a long fade after you let go.',
        },
        listen: 'chords swelling up rather than slapping in, and hanging on when you change.',
      },
      {
        title: 'Wider and bigger',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. A slow chorus widens the stack further, and a long, big hall makes it enormous. FX, SLOT 2, page 1-7: this only picks what the screen shows. The FX mode is INSERT, and slot 1 feeds slot 2.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '2',
          'ui.fxPart': 'a',
          'fx1.type': 'chorus',
          'fx1.chorus.spd': 0.4,
          'fx1.chorus.mix': 35,
          'fx2.type': 'hallrev',
          'fx2.hallrev.dcy': 4.9,
          'fx2.hallrev.siz': 160,
          'fx2.hallrev.mix': 45,
        },
        notes: {
          'fx1.chorus.spd': 'a stereo chorus moving slowly, a gentle shimmer rather than a warble.',
          'fx1.chorus.mix': 'the chorus under the dry stack.',
          'fx2.hallrev.siz': 'the longest decay in a big space.',
          'fx2.hallrev.mix': 'how big the room sounds.',
        },
        listen:
          'on headphones, the pad filling both sides and hanging in the air. Set the hall Mix to 0 and it shrinks back into the speakers.',
      },
    ],
    context: {
      'voice.detune': 'In this sound: how wide each note’s stack is.',
      'voice.mode':
        'In this sound: UNISON-3 plays three voices on every note, so a four-note chord uses all twelve.',
      'fx2.hallrev.mix': 'In this sound: how big the room is.',
    },
    tweaks: [
      {
        id: 'voice.detune',
        try: 'Move between 1 and 9',
        hear: 'From one solid chord to a wide, shimmering wall.',
      },
      {
        id: 'vcf.freq',
        try: 'Move between 5 and 8.5',
        hear: 'From a warm wash to a blinding wall.',
      },
    ],
  },
  {
    id: 'rubycon-lead',
    name: 'Gliding Mono Lead',
    ref: 'Tangerine Dream’s "Rubycon" in miniature: a singing mono line gliding over a long echo',
    artist: 'Tangerine Dream',
    tags: ['lead', 'ambient', '70s'],
    level: 2,
    blurb: 'A slow, singing mono line that glides between notes over a long echo.',
    how: 'In MONO the synth plays one note at a time, and PORTAMENTO makes each note slide into the next. Saw and square together with some RES give a round, vocal tone. Vibrato comes in only after a note has been held, and a long delay and hall stretch every phrase into the distance.',
    bpm: 60,
    riff: [
      [0, 62, 2.2],
      [2, 65, 1.2],
      [3, 69, 2.8],
      [6, 67, 1.8],
    ],
    steps: [
      {
        title: 'One note at a time, gliding',
        module: 'glide',
        why: 'One note at a time with a glide between them, the classic mono lead line.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono',
          'glide.time': 3,
        },
        notes: {
          'voice.mode': 'only one voice plays, so each new note takes over from the last.',
          'glide.time':
            'how long each slide takes. Nearly a second, so the pitch sweeps slowly between notes. Shorter is a quick slur; 0 is a plain jump.',
        },
        listen:
          'play a slow line. Each note slides into the next rather than jumping. Big jumps take as long as small ones.',
      },
      {
        title: 'A round, vocal tone',
        module: 'filter',
        why: 'Saw and square together through a half-closed, slightly resonant filter give a round, vocal tone, and the loudness shape softens the start of each note. VCA button, CURVES off: the faders now set the VCA (voltage-controlled amplifier) envelope.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': true,
          'vcf.freq': 5,
          'vcf.res': 4,
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 3.5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 5,
        },
        notes: {
          'osc1.pulse':
            'OSC 1 (oscillator 1) plays both waves at once, which is fuller than either alone.',
          'vcf.freq':
            'the VCF (voltage-controlled filter) cuts highs. Halfway down, so the tone is round.',
          'vcf.res':
            'resonance, a boost at the cutoff. It gives the vocal edge. More gets whistly; less is plain.',
          'vcaEnv.release': 'a soft start, full level while held, a short tail. D stays at 380 ms.',
        },
        listen: 'a singing, slightly nasal tone. Pull RES to 0 and it goes flat and plain.',
      },
      {
        title: 'Vibrato on the long notes',
        module: 'lfo',
        why: 'Vibrato that waits: short notes stay plain and long ones start to sway after about a second.',
        set: {
          'osc1.pitchMod': 0.7,
          'lfo1.rate': 4.5,
          'lfo1.delay': 4,
        },
        notes: {
          'osc1.pitchMod':
            'how far LFO 1 (low-frequency oscillator 1, a slow wave) bends the pitch. A gentle vibrato; above 1.5 it goes out of tune.',
          'lfo1.rate': 'about one wobble a second.',
          'lfo1.delay':
            'holds the vibrato back, then fades it in. Longer keeps more of each note plain.',
        },
        listen:
          'hold a note and the vibrato arrives after a second. Glide into a new note and it starts steady again.',
      },
      {
        title: 'Into the distance',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. A long delay in slot 1 and a hall in slot 2 stretch every phrase into the distance. FX, SLOT 2, page 1-7: this only picks what the screen shows. The FX mode is INSERT, and slot 1 feeds slot 2.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '2',
          'ui.fxPart': 'a',
          'fx1.type': 'delay',
          'fx1.delay.tim': 750,
          'fx1.delay.mix': 30,
          'fx2.type': 'hallrev',
          'fx2.hallrev.dcy': 4.5,
          'fx2.hallrev.mix': 35,
        },
        notes: {
          'fx1.delay.tim':
            'three quarters of a second, long enough that echoes land after the next note.',
          'fx1.delay.mix': 'echoes behind the line.',
          'fx2.hallrev.dcy': 'a long tail.',
          'fx2.hallrev.mix': 'enough to blur the echoes into the room.',
        },
        listen:
          'play a phrase and stop. The last notes echo back, gliding, and fade into the hall.',
      },
    ],
    context: {
      'glide.time': 'In this sound: how long each slide takes.',
      'lfo1.delay': 'In this sound: why the vibrato waits.',
      'vcf.res': 'In this sound: the vocal edge on the tone.',
    },
    tweaks: [
      {
        id: 'glide.time',
        try: 'Move between 0 and 5',
        hear: 'From clean steps to long, lazy slides.',
      },
      {
        id: 'vcf.res',
        try: 'Move between 2 and 7',
        hear: 'From a flute-like tone to a nasal, singing one.',
      },
    ],
  },
  {
    id: 'rainbow-arp',
    name: 'Endless Organ Arpeggio',
    ref: 'A fast, bright organ pattern whose echoes pile up into a shimmering cloud, out of 1960s minimalism',
    artist: '1960s minimalism',
    tags: ['seq', 'ambient', '60s'],
    level: 2,
    blurb:
      'A fast, bright organ pattern that runs up and down, with echoes piling up into a shimmering cloud.',
    how: '1960s minimalists layered fast organ patterns with a tape delay, so each figure came back over itself. Here the arpeggiator runs quickly up and down a held chord over three octaves, in a simple organ tone of two squares an octave apart. A delay with high feedback keeps every note coming back, so the patterns blur into a shimmering whole.',
    bpm: 80,
    riff: [
      [0, 62, 7.8],
      [0, 64, 7.8],
      [0, 69, 7.8],
      [0, 71, 7.8],
    ],
    steps: [
      {
        title: 'A fast, wide arpeggio',
        module: 'mode',
        why: 'The arpeggiator plays held notes one after another. Here it runs fast, up and down across three octaves, so a simple chord turns into a running pattern.',
        set: {
          'arp.on': true,
          'arp.rate': 5.5,
          'arp.gate': 6,
          'ui.page': 'arp',
          'arp.mode': 'updown',
          'arp.octaves': 3,
        },
        notes: {
          'arp.on': 'turns the arpeggiator on. Hold a chord and it plays the notes one at a time.',
          'arp.rate':
            'the tempo, with four notes to each beat. Fast, so the figure is a blur of notes.',
          'arp.gate':
            'each note lasts a bit over half its step, so notes are separate but not clipped.',
          'arp.mode': 'the pattern climbs, then comes back down.',
          'arp.octaves':
            'it runs through three octaves before turning. Fewer keeps it tight; more spreads it wide.',
        },
        listen: 'hold a three-note chord. The pattern runs up and down over a wide range.',
      },
      {
        title: 'A plain organ tone',
        module: 'osc',
        why: 'Two square waves an octave apart, on at once and off at once, give the plain tone of an organ. VCA button, CURVES off: the faders now set the VCA (voltage-controlled amplifier) envelope.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc2.level': 7.5,
          'osc2.pitch': 12,
          'vcf.freq': 6.5,
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0.5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 2.5,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays a square, a hollow, organ-like tone.',
          'osc2.pitch':
            'OSC 2 an octave above, a little quieter than the fixed OSC 1, like adding a 4’ stop.',
          'vcf.freq':
            'the VCF (voltage-controlled filter) trims the top so fast notes are not harsh.',
          'vcaEnv.release':
            'instant on, full level, and a very short tail, as an organ has. D stays at 380 ms.',
        },
        listen: 'the arpeggio now sounds like a fast organ figure, each note crisp and even.',
      },
      {
        title: 'Echoes that pile up',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. A delay with high feedback keeps every note coming back, so the patterns build up over themselves into a shimmering cloud. FX, SLOT 1, page 8-12: this only picks what the screen shows. The FX mode is INSERT.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'b',
          'fx1.type': 'delay',
          'fx1.delay.tim': 520,
          'fx1.delay.mix': 40,
          'fx1.delay.fbl': 65,
          'fx1.delay.fbr': 65,
        },
        notes: {
          'fx1.delay.tim': 'about half a second, so echoes land among newer notes.',
          'fx1.delay.mix': 'the echoes nearly as loud as the playing.',
          'fx1.delay.fbr':
            'how much of each echo is fed back to make the next. High enough that the notes blur. More builds a thicker cloud; less lets them fade sooner.',
        },
        listen:
          'change chord and the old pattern keeps sounding under the new one for several seconds.',
      },
    ],
    context: {
      'fx1.delay.fbl':
        'In this sound: how much of the pattern keeps coming back. High enough and the notes blur into a cloud.',
      'arp.rate': 'In this sound: how fast the figure runs.',
      'arp.octaves': 'In this sound: how far the figure spans.',
    },
    tweaks: [
      {
        id: 'fx1.delay.fbl',
        try: 'Move between 20 and 80',
        hear: 'From a clear pattern to a shimmering blur of notes.',
      },
      {
        id: 'arp.rate',
        try: 'Move between 4 and 7',
        hear: 'From a steady run to a racing flicker.',
      },
    ],
  },
  {
    id: 'falling-echoes',
    name: 'Falling Echo Chords',
    ref: 'Short chords whose echoes step downwards into a far-off hall, the ambient dub of The Orb',
    artist: 'The Orb',
    tags: ['keys', 'ambient', '90s'],
    level: 3,
    blurb: 'A short chord whose echoes each fall a step lower as they fade into a hall.',
    how: 'The synth plays only a short chord. VINTGPITCH shifts it down and feeds the shifted copy back into itself, so each repeat is shifted again: the echoes step downwards as they fade. A hall after it puts the falling echoes a long way away.',
    bpm: 80,
    riff: [
      [0, 60, 0.3],
      [0, 63, 0.3],
      [0, 67, 0.3],
      [4, 58, 0.3],
      [4, 62, 0.3],
      [4, 65, 0.3],
    ],
    steps: [
      {
        title: 'A short chord',
        module: 'env',
        why: 'A short, detuned chord that dies away quickly. The synth is only a trigger here; the echoes in the next step will carry most of the sound. VCA button, CURVES off: the faders now set the VCA (voltage-controlled amplifier) envelope, which shapes loudness.',
        set: {
          'osc1.saw': true,
          'osc2.level': 7,
          'osc2.pitch': 0.1,
          'vcf.freq': 5.5,
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 5.2,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 5,
          'vca.level': 4,
        },
        notes: {
          'osc2.pitch':
            'OSC 1’s saw with OSC 2 a tenth of a semitone sharp. The two beat slightly, which thickens the chord.',
          'vcf.freq': 'the VCF (voltage-controlled filter) takes the fizz off.',
          'vcaEnv.release':
            'an instant start, then the chord dies in under half a second. Keep it short, or it covers the echoes.',
          'vca.level': 'lifts every voice, so the echoes have plenty to work with.',
        },
        listen: 'a short stab, gone in half a second.',
      },
      {
        title: 'Echoes that fall',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. A pitch shifter with feedback turns the chord into echoes that step down a tone each time they come back. FX, SLOT 1, page 1-7: this only picks what the screen shows. The FX mode is INSERT.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'vintage-pitch',
          'fx1.vintage-pitch.sm1': -2,
          'fx1.vintage-pitch.cn1': 0,
          'fx1.vintage-pitch.dl1': 400,
          'fx1.vintage-pitch.fb1': 75,
          'fx1.vintage-pitch.mix': 55,
        },
        notes: {
          'fx1.type': 'a pitch shifter with its own delay.',
          'fx1.vintage-pitch.cn1':
            'each repeat is shifted two semitones down, exactly. Positive values make the echoes climb.',
          'fx1.vintage-pitch.dl1': 'the gap before each shifted copy.',
          'fx1.vintage-pitch.fb1':
            'feeds the shifted copy back in, so it is shifted again. More gives more steps before they fade.',
          'fx1.vintage-pitch.mix': 'the echoes slightly louder than the dry chord.',
        },
        listen: 'one stab, then copies stepping down, a tone lower each time.',
      },
      {
        title: 'Far away',
        module: 'fx',
        why: 'A hall after the pitch shifter pushes the falling echoes a long way off.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'hallrev',
          'fx2.hallrev.dcy': 4,
          'fx2.hallrev.mix': 40,
        },
        notes: {
          'fx2.type': 'a hall reverb. The slots run in a row, so the echoes feed it.',
          'fx2.hallrev.dcy': 'a long tail.',
          'fx2.hallrev.mix': 'enough that the later echoes sound distant.',
        },
        listen: 'each lower step sounding further away, until the last ones blur into the hall.',
      },
    ],
    context: {
      'fx1.vintage-pitch.sm1':
        'In this sound: how far each echo falls. Positive values make them climb instead.',
      'fx1.vintage-pitch.fb1': 'In this sound: how many steps the echoes take before they fade.',
      'vcaEnv.decay': 'In this sound: keep the chord short, or it covers the echoes.',
    },
    tweaks: [
      {
        id: 'fx1.vintage-pitch.sm1',
        try: 'Try −1, −5 and +2',
        hear: 'Echoes that sink slowly, fall in fourths, then climb.',
      },
      {
        id: 'fx1.vintage-pitch.fb1',
        try: 'Move between 30 and 85',
        hear: 'From one falling echo to a long spiral down.',
      },
    ],
  },
  {
    id: 'rotary-drone',
    name: 'Slow Rotary Pad',
    ref: 'A soft, swelling chord turning slowly in a spinning speaker, for a 1970s progressive rock opening',
    artist: '1970s progressive rock',
    tags: ['pad', 'ambient', '70s'],
    level: 2,
    blurb:
      'A soft, swelling chord that turns slowly in space, as if coming from a spinning speaker.',
    how: 'A soft pad of saw and square with a very slow attack. The Rotary Speaker effect on SLOW spins a virtual treble horn and bass rotor, which makes the level and pitch move gently round the room. With the microphones set far away the movement is smooth rather than throbbing, and a hall adds the space.',
    bpm: 50,
    riff: [
      [0, 43, 7.6],
      [0, 55, 7.6],
      [0, 58, 7.6],
      [0, 62, 7.6],
      [8, 43, 7.6],
      [8, 55, 7.6],
      [8, 60, 7.6],
      [8, 63, 7.6],
    ],
    steps: [
      {
        title: 'A soft pad',
        module: 'osc',
        why: 'Both OSC 1 waves with a slightly detuned second oscillator, softened by the gentler filter mode, make a soft, warm pad.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': true,
          'osc2.level': 6.5,
          'osc2.pitch': 0.08,
          'vcf.freq': 5,
          'vcf.twoPole': true,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays both waves together, fuller than either alone.',
          'osc2.pitch':
            'OSC 2 lower than the fixed OSC 1 and a tenth of a semitone sharp. The pair beat slowly, which thickens the pad.',
          'vcf.freq':
            'the VCF (voltage-controlled filter) cuts highs. Halfway down gives a soft tone.',
          'vcf.twoPole':
            '12 dB per octave instead of 24, so a little more edge stays in while the top is still rounded.',
        },
        listen:
          'a warm chord with a slow beat in it. It starts and stops abruptly for now; the next step shapes it.',
      },
      {
        title: 'Swell very slowly',
        module: 'env',
        why: 'The loudness shape: chords rise over more than two seconds and fade just as slowly, so the pad seems to come out of nowhere. VCA button, CURVES off: the A, D, S, R faders now set the VCA (voltage-controlled amplifier) envelope, which shapes loudness.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 7.5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 7.5,
        },
        notes: {
          'vcaEnv.release':
            'attack. Very slow, so chords creep in. Shorter makes them start like an organ.',
          'vcaEnv.sustain': 'held chords stay at full level.',
          'vcaEnv.attack': 'release, the same long fade after you let go.',
        },
        listen:
          'press a chord and wait two seconds for it to arrive. Change chord and the old one fades under the new.',
      },
      {
        title: 'A slow spinning speaker',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. A rotary speaker effect, spinning slowly and heard from a distance, moves the pad gently round the room. FX, SLOT 1, page 1-7: this only picks what the screen shows. The FX mode is INSERT.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'rotaryspkr',
          'fx1.rotaryspkr.los': 0.4,
          'fx1.rotaryspkr.dis': 80,
        },
        notes: {
          'fx1.type':
            'a model of a spinning speaker cabinet, a treble horn and a bass rotor, which moves level and pitch as they turn.',
          'fx1.rotaryspkr.los':
            'how fast it spins on the slow setting. Slower than the default, so the pad turns lazily.',
          'fx1.rotaryspkr.dis':
            'how far the virtual microphones are. Far away, the movement is smooth; close up it throbs.',
        },
        listen:
          'a slow swirl in held chords, as if the sound were circling you. Pull Distance down to 20 % to hear it throb.',
      },
      {
        title: 'A big room',
        module: 'fx',
        why: 'A hall after the spinning speaker adds the space for the pad to turn in.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'hallrev',
          'fx2.hallrev.dcy': 4.5,
          'fx2.hallrev.mix': 40,
        },
        notes: {
          'fx2.type': 'a hall reverb. The slots run in a row, so the rotary speaker feeds it.',
          'fx2.hallrev.dcy': 'a long tail.',
          'fx2.hallrev.mix': 'enough to put the pad in a big room.',
        },
        listen: 'the tail after a chord ends still turning slowly as it fades into the hall.',
      },
    ],
    context: {
      'fx1.rotaryspkr.los': 'In this sound: how fast the pad turns.',
      'fx1.rotaryspkr.dis': 'In this sound: how smooth the turning is. Close up it throbs.',
      'vcaEnv.attack': 'In this sound: how slowly the chords rise.',
    },
    tweaks: [
      {
        id: 'fx1.rotaryspkr.los',
        try: 'Move between 0.1 and 1.5 Hz',
        hear: 'From a barely moving drift to a gentle swirl.',
      },
      {
        id: 'fx1.rotaryspkr.dis',
        try: 'Move between 10 and 90',
        hear: 'From a close, throbbing speaker to a soft movement in the room.',
      },
    ],
  },
  {
    id: 'dawn-chorus',
    name: 'Dawn Chorus Chirps',
    ref: 'Quick, high chirps falling in pitch and scattered through the trees, a synth dawn chorus',
    artist: 'Nature ambient',
    tags: ['fx', 'ambient', 'nature'],
    level: 3,
    blurb:
      'Quick, high chirps that fall in pitch, scattered at random and echoing through the trees.',
    how: 'Each note is a chirp: the MOD envelope bends the pitch up and lets it fall straight away, and the note is short. The arpeggiator on RANDOM over three octaves scatters the chirps around a high chord at a quick rate. A ping-pong delay and a reverb put them among distant trees.',
    bpm: 60,
    riff: [
      [0, 84, 7.8],
      [0, 88, 7.8],
      [0, 91, 7.8],
    ],
    steps: [
      {
        title: 'A falling chirp',
        module: 'osc',
        why: 'Each note becomes a chirp: the MOD envelope throws the pitch up at the start and lets it fall straight away. MOD button, CURVES off: the A, D, S, R faders now move the MOD envelope. The others keep their settings.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'ui.page': 'osc',
          'osc1.pmSrc': 'modEnv',
          'osc1.pitchMod': 3.5,
          'env.select': 'mod',
          'env.curves': false,
          'modEnv.attack': 0,
          'modEnv.decay': 3,
          'modEnv.sustain': 0,
          'modEnv.release': 3,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays its square, a simple, whistly tone.',
          'osc1.pmSrc':
            'PMOD is pitch modulation. OSC 1’s PITCH MOD fader now uses the MOD envelope instead of LFO 1.',
          'osc1.pitchMod': 'how far the envelope lifts the pitch. More is a bigger chirp.',
          'modEnv.release':
            'the pitch jumps up instantly and falls back in under a tenth of a second. Longer decay turns it into a slow swoop.',
        },
        listen: 'a quick downward flick at the start of every note.',
      },
      {
        title: 'Short and bright',
        module: 'env',
        why: 'A bright filter and a short, sustain-less loudness shape make each note a brief chirp rather than a held tone. VCA button, CURVES off: the faders now set the VCA (voltage-controlled amplifier) envelope, which shapes loudness.',
        set: {
          'vcf.freq': 7,
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 3.8,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 3.8,
        },
        notes: {
          'vcf.freq': 'the VCF (voltage-controlled filter) mostly open, so the chirps are bright.',
          'vcaEnv.attack': 'instant start.',
          'vcaEnv.release': 'the note is gone in about a seventh of a second, held or not.',
          'vcaEnv.decay': 'the same, so let-go and hold sound alike.',
        },
        listen:
          'short, bright peeps with the pitch flick at the front. Raise D and they turn into longer whistles.',
      },
      {
        title: 'Scattered at random',
        module: 'mode',
        why: 'The arpeggiator plays held notes one after another. On RANDOM over three octaves, the chirps scatter around a high chord instead of forming a pattern.',
        set: {
          'arp.on': true,
          'arp.rate': 4.5,
          'arp.gate': 2.5,
          'ui.page': 'arp',
          'arp.mode': 'random',
          'arp.octaves': 3,
        },
        notes: {
          'arp.on': 'the arpeggiator runs while a chord is held.',
          'arp.rate': 'four notes to each beat, a quick flutter.',
          'arp.gate':
            'each note lasts a quarter of its step, so the chirps stay short and separate.',
          'arp.mode':
            'picks the held notes in random order. It stops the chirps sounding like a pattern.',
          'arp.octaves': 'scatters them over three octaves.',
        },
        listen:
          'hold a high chord. The chirps jump around unpredictably. Set MODE to UP and it becomes a clear pattern.',
      },
      {
        title: 'Among the trees',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. A ping-pong delay bounces the chirps across the stereo field, and a reverb puts them among distant trees. FX, SLOT 2, page 1-7: this only picks what the screen shows. The FX mode is INSERT, and slot 1 feeds slot 2.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '2',
          'ui.fxPart': 'a',
          'fx1.type': 'delay',
          'fx1.delay.tim': 330,
          'fx1.delay.mod': 'P-P',
          'fx1.delay.mix': 30,
          'fx2.type': 'ambverb',
          'fx2.ambverb.dcy': 3.5,
          'fx2.ambverb.mix': 40,
        },
        notes: {
          'fx1.delay.tim': 'a third of a second.',
          'fx1.delay.mod': 'ping-pong, the echoes bounce from left to right.',
          'fx1.delay.mix': 'the echoes quieter than the birds.',
          'fx2.ambverb.dcy': 'an ambient reverb, an open space.',
          'fx2.ambverb.mix': 'puts the birds some way off.',
        },
        listen:
          'on headphones, each chirp answered from the other side, then fading into the space.',
      },
    ],
    context: {
      'osc1.pitchMod': 'In this sound: how far each chirp falls.',
      'modEnv.decay': 'In this sound: how fast the chirp falls. Longer turns it into a slow swoop.',
      'arp.mode': 'In this sound: RANDOM stops the chirps sounding like a pattern.',
    },
    tweaks: [
      {
        id: 'osc1.pitchMod',
        try: 'Move between 2 and 5',
        hear: 'From a small tweet to a big downward whistle.',
      },
      {
        id: 'modEnv.decay',
        try: 'Move between 2 and 4.5',
        hear: 'From a sharp tick to a sliding call.',
      },
    ],
  },
  {
    id: 'bowed-drone',
    name: 'Bowed Cello Drone',
    ref: 'A low bowed tone that swells slowly with bow noise and a late vibrato, a cinematic cello drone',
    artist: 'Cinematic strings',
    tags: ['strings', 'ambient', '10s'],
    level: 2,
    blurb:
      'A low, bowed string tone that swells slowly, with a trace of bow noise and a slow vibrato.',
    how: 'A low saw is close to the tone of a bowed string. A little noise gives the scrape of the bow. The VCF envelope opens the filter slowly as each note swells, as a bow pressing harder brightens the string, and the vibrato comes in only once the note is sounding. A hall gives the room.',
    bpm: 50,
    riff: [
      [0, 38, 3.8],
      [0, 45, 3.8],
      [4, 41, 3.8],
      [4, 48, 3.8],
    ],
    steps: [
      {
        title: 'A low saw and bow noise',
        module: 'osc',
        why: 'A low saw, a slightly detuned second oscillator and a little noise: close to the tone of a bowed string with the scrape of the bow in it.',
        set: {
          'osc1.saw': true,
          'osc2.level': 6.5,
          'osc2.pitch': 0.1,
          'noise.level': 4,
        },
        notes: {
          'osc1.saw':
            'OSC 1 (oscillator 1) plays a saw, which is close to how a bowed string vibrates.',
          'osc2.pitch':
            'OSC 2 lower than the fixed OSC 1 and a tenth of a semitone sharp. The slow beat thickens it, like more than one player.',
          'noise.level':
            'white noise mixed in, the scrape of the bow. More sounds breathy; less, cleaner.',
        },
        listen:
          'a buzzy low tone with a thin hiss on top. Pull NOISE LEVEL down to hear the bow noise go.',
      },
      {
        title: 'A bow that presses harder',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) starts low and its envelope opens it slowly as each note swells, as a bow pressing harder brightens the string. VCF button, CURVES off: the A, D, S, R faders now move the filter envelope.',
        set: {
          'vcf.freq': 4.2,
          'vcf.env': 3.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 6,
          'vcfEnv.decay': 6,
          'vcfEnv.sustain': 6,
          'vcfEnv.release': 6,
        },
        notes: {
          'vcf.freq': 'low, so the string starts dark.',
          'vcf.env': 'how far the VCF envelope opens the filter.',
          'vcfEnv.release': 'the filter takes most of a second to open. Longer is a slower bow.',
          'vcfEnv.sustain':
            'it then eases back to 60 % and closes over most of a second after you let go.',
        },
        listen:
          'each note brightening after it starts, then settling. Pull ENV to 0 and the tone stays dark and flat.',
      },
      {
        title: 'A slow swell',
        module: 'env',
        why: 'The loudness shape: a slow swell in, full level while held, and a long fade. VCA button, CURVES off: the faders now set the VCA (voltage-controlled amplifier) envelope, which shapes loudness.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 5.5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 6.5,
        },
        notes: {
          'vcaEnv.attack': 'attack. The note swells in over half a second, like a bow starting.',
          'vcaEnv.sustain': 'held notes stay at full level.',
          'vcaEnv.release': 'release. The note fades after you let go, as a string rings on.',
        },
        listen: 'the swell in level and the brightening from step 2 arriving together.',
      },
      {
        title: 'Late vibrato and a room',
        module: 'lfo',
        why: 'Vibrato that comes in late, as a player’s does, and the FX engine, the DeepMind’s built-in effects, adds a hall.',
        set: {
          'osc1.pitchMod': 0.5,
          'lfo1.rate': 4.4,
          'lfo1.delay': 5,
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'hallrev',
          'fx1.hallrev.dcy': 3.5,
          'fx1.hallrev.mix': 35,
        },
        notes: {
          'osc1.pitchMod':
            'how far LFO 1 (low-frequency oscillator 1, a slow wave) bends the pitch. Very gentle. By default it moves OSC 2 as well.',
          'lfo1.rate': 'about one sway a second.',
          'lfo1.delay': 'the vibrato waits over a second and a half, then fades in.',
          'fx1.type': 'a hall reverb. The FX mode is INSERT.',
          'fx1.hallrev.mix': 'a medium-long tail, mostly dry.',
        },
        listen:
          'hold a note. It starts steady and the vibrato creeps in after a second and a half.',
      },
    ],
    context: {
      'noise.level': 'In this sound: the scrape of the bow.',
      'vcfEnv.attack': 'In this sound: how slowly the tone brightens as the note swells.',
      'lfo1.delay': 'In this sound: why the vibrato comes in late, as a player’s does.',
    },
    tweaks: [
      {
        id: 'noise.level',
        try: 'Move between 0 and 6',
        hear: 'From a smooth tone to a rough, scraped bow.',
      },
      {
        id: 'vcf.env',
        try: 'Move between 1 and 6',
        hear: 'From a dark, even tone to one that blooms as each note grows.',
      },
    ],
  },
  {
    id: 'glass-harmonica',
    name: 'Glass Harmonica',
    ref: 'Pure, soft-starting tones that beat gently, like wet fingers on the rims of a glass harmonica',
    artist: 'Glass harmonica',
    tags: ['keys', 'ambient', 'classical'],
    level: 2,
    blurb: 'Pure, ringing tones that fade in softly and beat gently, like wet fingers on glass.',
    how: 'A glass harmonica sounds close to pure sine tones that start softly. Two squares at the same pitch, through a filter that follows the keys and is kept low, are nearly sine waves; tuned a hair apart they beat slowly, as rubbed glass does. A slow attack and a long release give the soft start and the ring after.',
    bpm: 60,
    riff: [
      [0, 76, 1.8],
      [2, 79, 1.8],
      [4, 72, 3.6],
      [4, 76, 3.6],
    ],
    steps: [
      {
        title: 'Two squares, a hair apart',
        module: 'osc',
        why: 'Two square waves at almost the same pitch. Tuned a hair apart they beat slowly, as rubbed glass does.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc2.level': 9,
          'osc2.pitch': 0.06,
        },
        notes: {
          'osc1.pulse':
            'OSC 1 (oscillator 1) plays its square, which the filter will round off in the next step.',
          'osc2.level': 'OSC 2 nearly as loud as the fixed OSC 1, so the beating is deep.',
          'osc2.pitch':
            'OSC 2 a tenth of a semitone sharp. Larger is a faster beat; at 0 the beating stops.',
        },
        listen:
          'a hollow tone that swells and fades a couple of times a second. Set PITCH to 0 and it goes still.',
      },
      {
        title: 'Near sine tones',
        module: 'filter',
        why: 'The filter is kept low and made to follow the keys, so on every note it leaves little more than the fundamental: near sine tones.',
        set: {
          'vcf.freq': 3.8,
          'vcf.kybd': 10,
        },
        notes: {
          'vcf.freq': 'the VCF (voltage-controlled filter) cuts most of the squares’ harmonics.',
          'vcf.kybd':
            'keyboard tracking at full. The cutoff moves with the note, so every note is equally pure, high or low.',
        },
        listen:
          'the tone going from hollow to soft and glassy. Drop KYBD to 0 and high notes go faint and dull.',
      },
      {
        title: 'Soft start, long ring',
        module: 'env',
        why: 'The loudness shape: a soft start, like a wet finger on a glass rim, and a long ring after you let go. VCA button, CURVES off: the A, D, S, R faders now set the VCA (voltage-controlled amplifier) envelope, which shapes loudness.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 4.5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 6.5,
        },
        notes: {
          'vcaEnv.attack':
            'attack. The tone fades in over a quarter of a second. Shorter sounds struck rather than rubbed.',
          'vcaEnv.sustain': 'held notes stay at full level.',
          'vcaEnv.release': 'release, a ring after you let go.',
        },
        listen: 'notes blooming in gently and ringing on after the key comes up.',
      },
      {
        title: 'A resonant room',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. A hall gives the glasses a resonant room to ring in. FX, SLOT 1, page 1-7: this only picks what the screen shows. The FX mode is INSERT.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'hallrev',
          'fx1.hallrev.dcy': 3.5,
          'fx1.hallrev.mix': 35,
        },
        notes: {
          'fx1.type': 'a hall reverb.',
          'fx1.hallrev.dcy': 'a medium-long tail.',
          'fx1.hallrev.mix': 'mostly dry, so the beating in each note stays clear.',
        },
        listen: 'the ring after each note carrying into the room, with the slow beat still in it.',
      },
    ],
    context: {
      'osc2.pitch': 'In this sound: the slow beating in each note.',
      'vcf.kybd': 'In this sound: keeps every note equally pure, high or low.',
      'vcaEnv.attack': 'In this sound: the soft start of a finger on glass.',
    },
    tweaks: [
      {
        id: 'osc2.pitch',
        try: 'Move between 0 and 0.2',
        hear: 'From a still tone to a quick, shimmering beat.',
      },
      {
        id: 'vcf.freq',
        try: 'Move between 3 and 6',
        hear: 'From pure glass to a brighter, reedy tone.',
      },
    ],
  },
  {
    id: 'space-pulse',
    name: 'Deep Space Heartbeat',
    ref: 'A soft, deep double thump in a huge hall, the heartbeat of space-documentary scores',
    artist: 'Space ambient',
    tags: ['perc', 'ambient', '10s'],
    level: 1,
    blurb: 'A soft, deep double thump, like a heartbeat heard from inside a huge hall.',
    how: 'A low square with the filter nearly shut, and a VCF envelope that flicks it open for an instant, gives a soft thump with no click. Two thumps close together make a heartbeat. BOOST adds weight, and a big ambient reverb makes it sound huge and far away.',
    bpm: 60,
    riff: [
      [0, 36, 0.2],
      [0.55, 36, 0.2],
      [4, 36, 0.2],
      [4.55, 36, 0.2],
    ],
    steps: [
      {
        title: 'A low square',
        module: 'osc',
        why: 'A single low square wave, an octave down: the raw material for a deep, soft thump.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'ui.page': 'osc',
          'osc1.range': '16',
        },
        notes: {
          'osc1.pulse':
            'OSC 1 (oscillator 1) plays its square, a hollow tone with plenty of low body.',
          'osc1.range':
            'footage comes from organ pipes; 16’ is an octave below normal, so the note sits in the sub range.',
        },
        listen: 'a low, buzzy held tone for now. The next step turns it into a thump.',
      },
      {
        title: 'A soft thump',
        module: 'filter',
        why: 'A nearly closed filter that flicks open for an instant, and a short loudness shape, make each note a soft, round thump with no click. BOOST adds weight.',
        set: {
          'vcf.freq': 2.5,
          'vcf.env': 4,
          'env.select': 'vca',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.4,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3.4,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 4.2,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 4.2,
          'hpf.boost': true,
        },
        notes: {
          'vcf.freq':
            'the VCF (voltage-controlled filter) almost shut, with the envelope opening it on each note. ENV is how hard the thump hits.',
          'vcf.env':
            'press VCF to set these. The filter opens instantly and closes in a tenth of a second.',
          'vcaEnv.release':
            'press VCA. The VCA (voltage-controlled amplifier) envelope makes the note die in a fifth of a second. CURVES stays off.',
          'hpf.boost': '12 dB of bass below about 110 Hz on the mixed sound.',
        },
        listen: 'tap two notes close together, then pause: a heartbeat.',
      },
      {
        title: 'A huge space',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. A big ambient reverb makes the heartbeat sound huge and far away. FX, SLOT 1, page 1-7: this only picks what the screen shows. The FX mode is INSERT.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'ambverb',
          'fx1.ambverb.dcy': 5,
          'fx1.ambverb.siz': 100,
          'fx1.ambverb.mix': 45,
        },
        notes: {
          'fx1.type': 'an ambient reverb.',
          'fx1.ambverb.dcy': 'a long tail.',
          'fx1.ambverb.siz': 'the largest space this reverb has.',
          'fx1.ambverb.mix':
            'how far away the heartbeat is. More pushes it back; less brings it close.',
        },
        listen:
          'each thump followed by a low bloom of room. Play a slow double beat and the room fills between beats.',
      },
    ],
    context: {
      'vcf.env': 'In this sound: how hard each thump hits.',
      'hpf.boost': 'In this sound: the weight of the beat.',
      'fx1.ambverb.mix': 'In this sound: how far away the heartbeat is.',
    },
    tweaks: [
      {
        id: 'vcf.env',
        try: 'Move between 2 and 7',
        hear: 'From a soft, distant pulse to a hard, clicking kick.',
      },
      {
        id: 'fx1.ambverb.mix',
        try: 'Move between 10 and 70',
        hear: 'From close and dry to a beat heard across a canyon.',
      },
    ],
  },
  {
    id: 'ghost-choir',
    name: 'Ghostly Vowel Pad',
    ref: 'A pad that drifts between slow, wordless vowels as a narrow band of tone moves through it',
    artist: 'Ambient choral',
    tags: ['pad', 'ambient', '10s'],
    level: 3,
    blurb:
      'A pad that seems to sing slow, wordless vowels as a narrow band of tone moves through it.',
    how: 'A voice makes vowels by boosting narrow bands of its tone. The MOODFILTER effect in band-pass mode with high resonance does the same to the pad: it lets through only a narrow band, and its own slow sine LFO moves that band up and down, so the pad drifts between "oo", "oh" and "ah". A hall turns it into a cloud of voices.',
    bpm: 60,
    riff: [
      [0, 57, 7.6],
      [0, 61, 7.6],
      [0, 64, 7.6],
      [0, 69, 7.6],
      [8, 54, 7.6],
      [8, 61, 7.6],
      [8, 64, 7.6],
      [8, 66, 7.6],
    ],
    steps: [
      {
        title: 'A full pad',
        module: 'osc',
        why: 'A full, fairly open pad with a slow fade in. The filter is left open because the effect in the next step will do the shaping. VCA button, CURVES off: the faders now set the VCA (voltage-controlled amplifier) envelope, which shapes loudness.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': true,
          'osc2.level': 7,
          'osc2.pitch': 0.1,
          'vcf.freq': 7,
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 6,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 7,
        },
        notes: {
          'osc1.pulse':
            'OSC 1 (oscillator 1) plays both waves together, full of harmonics for a vowel filter to pick from.',
          'osc2.pitch': 'OSC 2 a tenth of a semitone sharp, beating slowly against OSC 1.',
          'vcf.freq': 'the VCF (voltage-controlled filter) mostly open.',
          'vcaEnv.release': 'chords fade in, hold, and fade slowly. D stays at 380 ms.',
        },
        listen: 'a bright, buzzy pad that swells in. It has no vowel yet.',
      },
      {
        title: 'A moving vowel',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. A resonant band-pass filter with its own slow LFO picks a narrow band out of the pad and moves it, like a voice changing vowels. FX, SLOT 1, page 1-7: this only picks what the screen shows. The FX mode is INSERT.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'moodfilter',
          'fx1.moodfilter.typ': 'BP',
          'fx1.moodfilter.res': 70,
          'fx1.moodfilter.frq': 800,
          'fx1.moodfilter.spd': 0.15,
          'fx1.moodfilter.dep': 55,
          'fx1.moodfilter.wav': 'SIN',
          'fx1.moodfilter.mix': 100,
        },
        notes: {
          'fx1.moodfilter.typ': 'band-pass, which keeps only a band around the cutoff.',
          'fx1.moodfilter.res': 'a strong peak. Lower is a plain filter sweep.',
          'fx1.moodfilter.frq':
            'where the sweep starts. Low is "oo", higher towards "ah" and "ee".',
          'fx1.moodfilter.wav': 'a smooth sweep about every seven seconds.',
          'fx1.moodfilter.mix': 'only the filtered sound.',
        },
        listen: 'a held chord drifting between "oo", "oh" and "ah".',
      },
      {
        title: 'A cloud of voices',
        module: 'fx',
        why: 'A long hall turns the singing pad into a cloud of voices.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'hallrev',
          'fx2.hallrev.dcy': 4.5,
          'fx2.hallrev.mix': 45,
        },
        notes: {
          'fx2.type': 'a hall reverb. The slots run in a row, so the vowel filter feeds it.',
          'fx2.hallrev.dcy': 'a long tail, which holds the last vowels while new ones come in.',
          'fx2.hallrev.mix': 'a lot of room, blurring the voice into a crowd.',
        },
        listen: 'several vowels sounding at once as the tail overlaps the moving filter.',
      },
    ],
    context: {
      'fx1.moodfilter.res':
        'In this sound: how vocal it is. Lower and it becomes a plain filter sweep.',
      'fx1.moodfilter.frq':
        'In this sound: which vowels it moves between. Low is "oo", higher is "ah" and "ee".',
      'fx1.moodfilter.spd': 'In this sound: how slowly the vowel changes.',
    },
    tweaks: [
      {
        id: 'fx1.moodfilter.frq',
        try: 'Move between 400 and 2000 Hz',
        hear: 'From a dark "oo" to a bright "ee".',
      },
      {
        id: 'fx1.moodfilter.res',
        try: 'Move between 30 and 90',
        hear: 'From a soft filter to a narrow, singing band.',
      },
    ],
  },
  {
    id: 'foghorn',
    name: 'Distant Foghorn',
    ref: 'A deep, brassy blast that swells, holds and rolls away, a harbour foghorn heard across the water',
    artist: 'Harbour sounds',
    tags: ['fx', 'ambient', 'nature'],
    level: 2,
    blurb: 'A deep, brassy blast that swells, holds and rolls away across open water.',
    how: 'A foghorn is a loud, low reed tone. Saw and square at 16’ with OSC 2 almost matched give a thick, buzzing low note; the filter, opened slowly by the VCF envelope, gives the brassy swell as the horn gets going. BOOST adds weight, and a big hall with a long pre-delay puts the horn far out across the water.',
    bpm: 60,
    riff: [
      [0, 40, 3],
      [6, 40, 3],
    ],
    steps: [
      {
        title: 'A thick low note',
        module: 'osc',
        why: 'Both OSC 1 waves an octave down, with a second oscillator almost matched: a thick, buzzing low reed note. Both RANGES 16’ (in OSC EDIT): an octave below normal on both, in organ-pipe feet.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': true,
          'ui.page': 'osc',
          'osc1.range': '16',
          'osc2.range': '16',
          'osc2.level': 8,
          'osc2.pitch': -0.1,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays both waves, fuller than either alone.',
          'osc2.level': 'OSC 2 a little below the fixed OSC 1.',
          'osc2.pitch': 'a tenth of a semitone flat, so the two beat slowly and thicken the note.',
        },
        listen: 'a deep, buzzy tone with a slow pulse in it on held notes.',
      },
      {
        title: 'A brassy swell',
        module: 'filter',
        why: 'The filter opens slowly as the horn gets going, giving the brassy swell. BOOST adds weight and the level comes down to make room for it.',
        set: {
          'vcf.freq': 3.5,
          'vcf.env': 3.5,
          'hpf.boost': true,
          'env.select': 'vca',
          'env.curves': false,
          'vcfEnv.attack': 5,
          'vcfEnv.decay': 6,
          'vcfEnv.sustain': 6,
          'vcfEnv.release': 6,
          'vcaEnv.attack': 4.5,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 6.5,
          'vca.level': -2,
        },
        notes: {
          'vcf.freq':
            'the VCF (voltage-controlled filter) starts dark; ENV is how brassy the swell gets.',
          'vcf.env': 'the filter opens over a third of a second, then settles. R is 800 ms.',
          'vcaEnv.release':
            'the VCA (voltage-controlled amplifier) envelope, the level swelling in and fading after. D stays at 380 ms.',
          'hpf.boost': '12 dB below about 110 Hz on the mixed sound. The weight of the horn.',
          'vca.level': 'two low oscillators with BOOST are loud; this makes room.',
        },
        listen: 'a dull start that turns brassy as the note builds.',
      },
      {
        title: 'Across the water',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. A huge hall with a long gap before the reverb puts the horn far out across the water. FX, SLOT 1, page 1-7: this only picks what the screen shows. The FX mode is INSERT.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'hallrev',
          'fx1.hallrev.pd': 150,
          'fx1.hallrev.dcy': 4.9,
          'fx1.hallrev.siz': 180,
          'fx1.hallrev.mix': 50,
        },
        notes: {
          'fx1.type': 'a hall reverb.',
          'fx1.hallrev.pd':
            'the gap before the reverb starts. That late echo is what makes it sound far off. Shorter pulls it close.',
          'fx1.hallrev.siz': 'the longest decay in a very big space.',
          'fx1.hallrev.mix': 'equal parts horn and echo.',
        },
        listen: 'the horn, a short silence, then the echo rolling back.',
      },
    ],
    context: {
      'vcf.env': 'In this sound: how brassy the swell gets.',
      'fx1.hallrev.pd':
        'In this sound: the gap before the echo, which is what makes it sound far off.',
      'hpf.boost': 'In this sound: the weight of the horn.',
    },
    tweaks: [
      {
        id: 'fx1.hallrev.pd',
        try: 'Move between 0 and 200 ms',
        hear: 'From a horn in a room to one across a bay.',
      },
      {
        id: 'vcf.freq',
        try: 'Move between 2.5 and 5',
        hear: 'From a dull moan to a buzzing blast.',
      },
    ],
  },
  {
    id: 'swarm-drone',
    name: 'Twelve-Voice Swarm Drone',
    ref: 'One note on twelve slightly out-of-tune voices, churning and shimmering in a dense microtonal drone',
    artist: 'Drone minimalism',
    tags: ['drone', 'ambient', '70s'],
    level: 3,
    blurb:
      'One note played by all twelve voices, each a little out of tune, so the drone churns and shimmers.',
    how: 'In UNISON-12 all twelve voices play the one held note, spread apart by UNISON DETUNE. The tiny differences in tuning make the voices beat against each other at many speeds at once, so a single note churns with movement. OSC DRIFT adds slow random changes on top, and the filter keeps the churning warm.',
    bpm: 60,
    riff: [[0, 45, 15.8]],
    steps: [
      {
        title: 'Twelve voices on one note',
        module: 'osc',
        why: 'All twelve voices on the one note, each a little out of tune, so a single note churns with beating at many speeds at once.',
        set: {
          'osc1.saw': true,
          'ui.page': 'poly',
          'voice.mode': 'uni12',
          'voice.detune': 6,
          'voice.drift': 4,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1) plays a saw.',
          'voice.mode': 'every voice plays every note. One key now uses the whole synth.',
          'voice.detune':
            'how far apart the voices are tuned. More detune makes the churning busier and faster; less slows it.',
          'voice.drift':
            'slow, random wandering in each voice’s pitch, like an old analogue synth. It keeps the churning from repeating.',
        },
        listen:
          'all twelve voice lamps lighting for one note, and the tone seething. Set UNISON DETUNE to 0 and it becomes one fat saw.',
      },
      {
        title: 'Keep it warm',
        module: 'filter',
        why: 'The filter keeps the churning warm, and the loudness shape makes the drone rise and fall slowly. VCA button, CURVES off: the faders now set the VCA (voltage-controlled amplifier) envelope, which shapes loudness.',
        set: {
          'vcf.freq': 5,
          'vcf.res': 2,
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 8,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 8,
        },
        notes: {
          'vcf.freq':
            'the VCF (voltage-controlled filter) cuts the highs, where twelve saws get harsh.',
          'vcf.res': 'a little resonance, a faint edge at the cutoff.',
          'vcaEnv.release':
            'a slow rise, full level while held, and a slow fade. D stays at 380 ms.',
        },
        listen:
          'the drone rising over several seconds, with the beating softer and darker than before.',
      },
      {
        title: 'A long hall',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. A long hall smooths the churning into a wide field of sound. FX, SLOT 1, page 1-7: this only picks what the screen shows. The FX mode is INSERT.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'hallrev',
          'fx1.hallrev.dcy': 4.5,
          'fx1.hallrev.mix': 35,
        },
        notes: {
          'fx1.type': 'a hall reverb.',
          'fx1.hallrev.dcy': 'a long tail.',
          'fx1.hallrev.mix': 'mostly dry, so the beating stays clear in front.',
        },
        listen: 'the churning spreading out into the room when you let go.',
      },
    ],
    context: {
      'voice.detune':
        'In this sound: how fast the voices beat against each other. More detune is busier.',
      'voice.mode': 'In this sound: UNISON-12 puts every voice on the one note.',
      'voice.drift': 'In this sound: slow, random changes in the churning.',
    },
    tweaks: [
      {
        id: 'voice.detune',
        try: 'Move between 1 and 10',
        hear: 'From a slow, deep throb to a busy, swirling swarm.',
      },
      {
        id: 'vcf.freq',
        try: 'Move between 3.5 and 7',
        hear: 'From a dark rumble to a bright, buzzing cloud.',
      },
    ],
  },
  {
    id: 'underwater-cavern',
    name: 'Underwater Cavern',
    ref: 'A murky pad that bubbles and swirls as if heard from far under the sea',
    artist: 'Deep-sea ambient',
    tags: ['pad', 'ambient', '90s'],
    level: 2,
    blurb: 'A dark, murky pad that bubbles and swirls as if heard from deep under water.',
    how: 'A dark pad with the filter low and some resonance, and a bed of noise under it. LFO 2 on S&GLIDE moves the cutoff from one random point to the next, so the resonance bubbles and wanders. The FLANGEVERB effect sweeps a slow flanger into a reverb, which gives the swirling, watery movement.',
    bpm: 50,
    riff: [
      [0, 38, 15.6],
      [0, 45, 15.6],
      [0, 50, 15.6],
    ],
    steps: [
      {
        title: 'Dark with some bubble',
        module: 'filter',
        why: 'A dark, detuned saw pad with noise under it and the filter low with plenty of resonance. That resonance is what will bubble once the filter starts moving.',
        set: {
          'osc1.saw': true,
          'osc2.level': 7,
          'osc2.pitch': -0.1,
          'noise.level': 5,
          'vcf.freq': 3.8,
          'vcf.res': 5.5,
        },
        notes: {
          'osc2.pitch':
            'OSC 1 (oscillator 1) plays a saw; OSC 2 a tenth of a semitone flat beats slowly against it.',
          'noise.level': 'white noise mixed in, a murky bed under the pad.',
          'vcf.freq':
            'the VCF (voltage-controlled filter) cuts the highs. Low, so the pad is muffled, as if heard through water.',
          'vcf.res':
            'resonance, a peak at the cutoff. The ringing that makes it sound wet. More rings harder; less is plain and dull.',
        },
        listen: 'a dark pad with a hollow ring around 500 Hz and a hiss under it.',
      },
      {
        title: 'Wandering resonance',
        module: 'lfo',
        why: 'LFO 2 on S&GLIDE moves the cutoff from one random point to the next, so the resonance bubbles and wanders. The loudness shape turns it into a slow pad. VCA button, CURVES off: A 1.7 s, S 100 %, R 3.5 s on the VCA (voltage-controlled amplifier) envelope. A slow rise and a long fade.',
        set: {
          'ui.page': 'lfo2',
          'lfo2.shape': 'sg',
          'lfo2.rate': 2.5,
          'vcf.lfo': 5,
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 7,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 8,
        },
        notes: {
          'lfo2.shape':
            'LFO 2 (low-frequency oscillator 2, a slow wave) picks random values and slides between them (sample and glide), so the movement never repeats.',
          'lfo2.rate': 'a new target about every four seconds.',
          'vcf.lfo':
            'the VCF’s LFO fader, which uses LFO 2 by default. How much the resonance bubbles.',
        },
        listen:
          'the ringing peak wandering up and down with no pattern. Set SHAPE to TRIANGLE and it becomes a regular sweep.',
      },
      {
        title: 'Swirling water',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. A flanger feeding a reverb adds the swirling, watery movement. FX, SLOT 1, page 8-12: this only picks what the screen shows. The FX mode is INSERT.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'b',
          'fx1.type': 'flangeverb',
          'fx1.flangeverb.spd': 0.1,
          'fx1.flangeverb.dep': 70,
          'fx1.flangeverb.fbk': 55,
          'fx1.flangeverb.dcy': 4,
          'fx1.flangeverb.mix': 45,
        },
        notes: {
          'fx1.type': 'a flanger and a reverb in one slot.',
          'fx1.flangeverb.dep': 'the flanger sweeps very slowly over a wide range.',
          'fx1.flangeverb.fbk':
            'feedback round the flanger. How metallic the swirl is: more is a sharper jet sound.',
          'fx1.flangeverb.dcy': 'the reverb’s tail.',
          'fx1.flangeverb.mix': 'nearly half effect.',
        },
        listen:
          'a slow, hollow whoosh moving through the pad over about ten seconds, on top of the random bubbling.',
      },
    ],
    context: {
      'vcf.lfo': 'In this sound: how much the resonance bubbles.',
      'vcf.res': 'In this sound: the ringing that makes it sound wet.',
      'fx1.flangeverb.fbk': 'In this sound: how metallic the swirl is.',
    },
    tweaks: [
      {
        id: 'lfo2.rate',
        try: 'Move between 1.5 and 5',
        hear: 'From slow drifting to busy bubbling.',
      },
      {
        id: 'fx1.flangeverb.fbk',
        try: 'Move between 0 and 85',
        hear: 'From a soft swirl to a hollow, metallic whoosh.',
      },
    ],
  },
  {
    id: 'kosmische-bells',
    name: 'Kosmische Sync Bells',
    ref: 'Gentle synced bells drifting over a steady echo, the kosmische calm of Cluster’s "Sowiesoso"',
    artist: 'Cluster',
    tags: ['pluck', 'ambient', '70s'],
    level: 2,
    blurb: 'Gentle, bell-like notes with a bright, metallic ring, drifting over a steady echo.',
    how: 'OSC 2 is synced to OSC 1 and tuned well above it. Sync makes OSC 2 restart with every cycle of OSC 1, so it adds a strong, bell-like overtone at the note’s own pitch. Each note is struck and rings away, and a stereo delay repeats the simple melody behind itself.',
    bpm: 72,
    riff: [
      [0, 67, 0.9],
      [1, 69, 0.9],
      [2, 72, 1.9],
      [4, 74, 0.9],
      [5, 72, 0.9],
      [6, 69, 1.9],
    ],
    steps: [
      {
        title: 'A synced overtone',
        module: 'osc',
        why: 'Hard sync with OSC 2 tuned well above OSC 1 adds a strong, bell-like overtone that stays locked to every note.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc2.level': 9,
          'osc2.sync': true,
          'osc2.pitch': 7.3,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays its square. It sets the pitch.',
          'osc2.level': 'OSC 2 nearly as loud as the fixed OSC 1.',
          'osc2.sync':
            'OSC 2 restarts every time OSC 1 does. That keeps the overtone in tune with every note; off, OSC 2 plays its own clashing pitch.',
          'osc2.pitch':
            'which overtone rings. Under sync it is heard as a colour, not a second note. Different settings give different bells.',
        },
        listen:
          'a bright, metallic ring on every key, in tune. Switch SYNC off and a separate, clashing note appears.',
      },
      {
        title: 'Strike and ring',
        module: 'env',
        why: 'A struck, ringing shape: the filter opens a little on the strike and closes again, and the level has no sustain, so every note rings away like a bell.',
        set: {
          'vcf.freq': 5.8,
          'vcf.env': 2.5,
          'env.select': 'vca',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 4.4,
          'vcfEnv.sustain': 2,
          'vcfEnv.release': 4.4,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 5.8,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 5.8,
        },
        notes: {
          'vcf.freq':
            'the VCF (voltage-controlled filter) part open, with its envelope adding a brief brightness at the strike.',
          'vcf.env': 'press VCF. The brightness flashes and falls in a quarter of a second.',
          'vcaEnv.release':
            'press VCA. The VCA (voltage-controlled amplifier) envelope: instant start, then a fade over about 0.7 s. How long each bell rings. CURVES stays off.',
        },
        listen: 'a bright ping at the start of each note that mellows as it fades.',
      },
      {
        title: 'A steady echo',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. A delay on the beat repeats the melody behind itself, and a plate reverb adds shine. FX, SLOT 2, page 1-7: this only picks what the screen shows. The FX mode is INSERT, and slot 1 feeds slot 2.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '2',
          'ui.fxPart': 'a',
          'fx1.type': 'delay',
          'fx1.delay.tim': 830,
          'fx1.delay.mix': 30,
          'fx2.type': 'platerev',
          'fx2.platerev.dcy': 2.5,
          'fx2.platerev.mix': 30,
        },
        notes: {
          'fx1.delay.tim': 'one beat at 72 BPM, so echoes land in time.',
          'fx1.delay.mix': 'the echoes quieter than the bells.',
          'fx2.platerev.dcy': 'a plate reverb, bright and dense.',
          'fx2.platerev.mix': 'some shine without washing out the melody.',
        },
        listen: 'play a slow tune at 72 BPM. Each note comes back exactly one beat later.',
      },
    ],
    context: {
      'osc2.pitch': 'In this sound: which overtone rings. Different settings give different bells.',
      'osc2.sync':
        'In this sound: keeps the overtone in tune with every note. Off, OSC 2 plays its own clashing pitch.',
      'vcaEnv.decay': 'In this sound: how long each bell rings.',
    },
    tweaks: [
      {
        id: 'osc2.pitch',
        try: 'Move between 3 and 12',
        hear: 'A string of different bells, some sweet, some clanging.',
      },
      {
        id: 'vcf.freq',
        try: 'Move between 4.5 and 7.5',
        hear: 'From a soft chime to a bright, glassy bell.',
      },
    ],
  },
  {
    id: 'felt-chords',
    name: 'Soft Felt Chords',
    ref: 'Quiet, rounded chords like a felt-damped piano, lingering in a soft echo and room',
    artist: 'Ambient piano',
    tags: ['keys', 'ambient', '10s'],
    level: 1,
    blurb: 'Quiet, rounded chords that fade slowly and leave a soft echo and room behind them.',
    how: 'A square with a quiet octave above it through a closed 2-pole filter gives a soft tone like a felt-damped piano. Each chord starts gently and dies away slowly. The DELAYVERB effect adds a few soft echoes and a room in one, so the chords seem to linger after they are played.',
    bpm: 60,
    riff: [
      [0, 52, 3.5],
      [0, 59, 3.5],
      [0, 64, 3.5],
      [4, 50, 3.5],
      [4, 57, 3.5],
      [4, 65, 3.5],
    ],
    steps: [
      {
        title: 'A soft, round tone',
        module: 'osc',
        why: 'A square with a quiet octave above it, through a low, gentle filter that follows the keys: a soft tone like a piano with felt over the strings.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc2.level': 5,
          'osc2.pitch': 12,
          'vcf.freq': 4.6,
          'vcf.twoPole': true,
          'vcf.kybd': 5,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays its square.',
          'osc2.pitch': 'OSC 2 an octave up and quiet, a faint shine above the fixed OSC 1.',
          'vcf.freq':
            'the VCF (voltage-controlled filter) low. How soft the felt is: raise it and the chords turn bright and bell-like.',
          'vcf.twoPole':
            '12 dB per octave instead of 24, so it rounds the tone without making it muffled.',
          'vcf.kybd': 'keyboard tracking, so higher notes stay clear.',
        },
        listen: 'a soft, rounded tone. It holds like an organ for now.',
      },
      {
        title: 'A gentle start, a slow fade',
        module: 'env',
        why: 'The loudness shape: a gentle start, a slow fall to a quiet held level, and a slow fade after you let go, like a piano chord dying away. VCA button, CURVES off: the A, D, S, R faders now set the VCA (voltage-controlled amplifier) envelope, which shapes loudness.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 1.5,
          'vcaEnv.decay': 6.5,
          'vcaEnv.sustain': 3,
          'vcaEnv.release': 6.5,
        },
        notes: {
          'vcaEnv.attack': 'attack, just enough to round the front of the note.',
          'vcaEnv.release': 'decay, how slowly each chord fades from the peak.',
          'vcaEnv.sustain': 'held chords settle at a low level rather than silence.',
          'vcaEnv.decay': 'release, a slow fade after you let go.',
        },
        listen: 'hold a chord. It sounds, then sinks to a quiet hum over a second or so.',
      },
      {
        title: 'Soft echoes and a room',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. A delay and reverb in one slot add a few soft echoes and a room, so the chords linger. FX, SLOT 1, page 8-12: this only picks what the screen shows. The FX mode is INSERT.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'b',
          'fx1.type': 'delayverb',
          'fx1.delayverb.tim': 500,
          'fx1.delayverb.fbk': 30,
          'fx1.delayverb.xfd': 50,
          'fx1.delayverb.dcy': 3,
          'fx1.delayverb.mix': 40,
        },
        notes: {
          'fx1.type': 'a delay and a reverb in one slot.',
          'fx1.delayverb.fbk': 'echoes half a second apart, only a few of them.',
          'fx1.delayverb.xfd':
            'sends the echoes into the reverb too, so they sit in the same room.',
          'fx1.delayverb.dcy': 'a medium reverb tail.',
          'fx1.delayverb.mix': 'how much the chords linger.',
        },
        listen: 'play a chord and stop. A couple of soft echoes, blurring into the room.',
      },
    ],
    context: {
      'vcf.freq':
        'In this sound: how soft the felt is. Raise it and the chords turn bright and bell-like.',
      'vcaEnv.decay': 'In this sound: how slowly each chord fades.',
      'fx1.delayverb.mix': 'In this sound: how much the chords linger.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Move between 3.5 and 6.5',
        hear: 'From muffled felt to a clear, bright tone.',
      },
      {
        id: 'fx1.delayverb.fbk',
        try: 'Move between 0 and 60',
        hear: 'From a plain room to chords that echo on and on.',
      },
    ],
  },
  {
    id: 'silvertop-rhodes',
    name: 'Silver-Top Stage Rhodes',
    ref: 'A dry, punchy electric piano with a bright tine strike, for tight 1970s jazz-funk comping',
    artist: '1970s jazz-funk',
    tags: ['keys', 'jazz-funk', '70s'],
    level: 2,
    blurb: 'A punchy, dry Rhodes with a bright bell on every note and a warm, round tail.',
    how: 'A Rhodes note is a struck metal tine: a bright, bell-like click at the start, then a round, almost pure tone that dies away slowly. Here OSC 1’s square through a low filter that follows the keys gives the round tone. OSC 2, synced to OSC 1 and tuned high, adds a metallic overtone, and a very fast VCF envelope lets it through only for an instant: that is the tine’s strike. The early-70s silver-top stage pianos had a bright, cutting attack like this.',
    bpm: 96,
    riff: [
      [0, 58, 0.4],
      [0, 62, 0.4],
      [0, 65, 0.4],
      [0, 69, 0.4],
      [0.75, 58, 0.3],
      [0.75, 62, 0.3],
      [0.75, 65, 0.3],
      [0.75, 69, 0.3],
      [1.5, 60, 0.9],
      [1.5, 63, 0.9],
      [1.5, 67, 0.9],
      [1.5, 70, 0.9],
      [3, 60, 0.3],
      [3, 63, 0.3],
      [3, 67, 0.3],
      [3, 70, 0.3],
    ],
    steps: [
      {
        title: 'A round body',
        module: 'osc',
        why: 'The round body of an electric piano: a square through a low filter that follows the keys, leaving little more than the fundamental on every note.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'vcf.freq': 4.4,
          'vcf.kybd': 7,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays its square, hollow and woody.',
          'vcf.freq':
            'the VCF (voltage-controlled filter) is a low-pass filter; this low it takes away most of the buzz.',
          'vcf.kybd':
            'keyboard tracking. Higher notes open the filter further, so the whole range sounds equally round.',
        },
        listen:
          'a soft, round tone, like a sine with a bit of body. It holds like an organ for now.',
      },
      {
        title: 'A metal overtone',
        module: 'osc',
        why: 'A second oscillator, synced and tuned high, adds a metallic overtone locked to each note. This will become the tine strike.',
        set: {
          'osc2.level': 7,
          'osc2.sync': true,
          'ui.page': 'osc',
          'osc2.range': '4',
          'osc2.pitch': 7,
        },
        notes: {
          'osc2.level': 'OSC 2 a little below the fixed OSC 1.',
          'osc2.sync':
            'OSC 2 restarts every time OSC 1 does, so its overtone stays locked to the note you play.',
          'osc2.range': 'an octave above the normal 8’, in organ-pipe feet.',
          'osc2.pitch':
            'tuned a fifth higher still. Under sync this is a colour, the colour of the bell. Other settings give a different metal.',
        },
        listen:
          'very little yet. The low filter from step 1 hides most of the overtone. The next step lets it through.',
      },
      {
        title: 'The tine strike',
        module: 'filter',
        why: 'The filter envelope flashes the filter open for an instant, so the metal overtone is heard only as a bright click at the start of each note: the tine strike. VCF button, CURVES off: the A, D, S, R faders now move the filter envelope.',
        set: {
          'vcf.env': 5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.4,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3.4,
        },
        notes: {
          'vcf.env':
            'how far the VCF envelope opens the filter. How hard the tine strikes. Higher is a brighter, more bell-like click.',
          'vcfEnv.attack': 'instant, so the click lands right on the note.',
          'vcfEnv.release':
            'the filter closes in about a tenth of a second. Longer and the bell rings through the note.',
          'vcfEnv.decay': 'the same after release.',
        },
        listen:
          'a bell-like "tink" at the front of every note, then the round body. Pull ENV to 0 and the tine is gone.',
      },
      {
        title: 'A long, fading note',
        module: 'env',
        why: 'The loudness shape of a struck piano: a sharp start, a long fade to a low held level, and a quick stop when the key comes up, like the damper falling. VCA button, CURVES off: the faders now set the VCA (voltage-controlled amplifier) envelope, which shapes loudness.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 7,
          'vcaEnv.sustain': 2,
          'vcaEnv.release': 3.8,
          'vca.level': 0.5,
        },
        notes: {
          'vcaEnv.attack': 'an instant start, so the strike is punchy.',
          'vcaEnv.decay': 'the note fades slowly from the strike.',
          'vcaEnv.sustain': 'the level a held chord fades to.',
          'vcaEnv.release': 'a short stop when you let go.',
          'vca.level': 'a small lift from the −3 dB default.',
        },
        listen:
          'comp short chords, then hold one. Held notes fade away; released ones stop cleanly.',
      },
    ],
    context: {
      'vcf.env':
        'In this sound: how hard the tine strikes. Higher is a brighter, more bell-like click.',
      'osc2.pitch': 'In this sound: the colour of the bell. Other settings give a different metal.',
      'vcfEnv.decay':
        'In this sound: how long the strike lasts. Longer and the bell rings through the note.',
      'vcaEnv.sustain': 'In this sound: the level a held chord fades to.',
    },
    tweaks: [
      {
        id: 'vcf.env',
        try: 'Move between 2 and 7',
        hear: 'From a soft, mellow Rhodes to a hard, bell-heavy one.',
      },
      {
        id: 'vcfEnv.decay',
        try: 'Move between 3 and 4.5',
        hear: 'From a quick tick to a long, ringing bell on every note.',
      },
    ],
  },
  {
    id: 'suitcase-rhodes',
    name: 'Suitcase Rhodes Vibrato',
    ref: 'A warm, mellow electric piano swinging slowly between two speakers, as the Suitcase Rhodes did',
    artist: '1970s jazz-funk',
    tags: ['keys', 'jazz-funk', '70s'],
    level: 2,
    blurb: 'A warm, mellow Rhodes that swings slowly from speaker to speaker.',
    how: 'The Suitcase Rhodes had its own amplifier and two speakers, and a "vibrato" that was really a stereo pan: the sound moves from one speaker to the other. The tone here is softer than a stage piano, with less tine strike and a rounder body. AUTO-PAN with PHASE at 180° moves the sound across the speakers, and a little chorus-free room keeps it warm.',
    bpm: 70,
    riff: [
      [0, 53, 1.8],
      [0, 57, 1.8],
      [0, 60, 1.8],
      [0, 64, 1.8],
      [2, 55, 1.8],
      [2, 58, 1.8],
      [2, 62, 1.8],
      [2, 65, 1.8],
      [4, 52, 3.6],
      [4, 55, 3.6],
      [4, 59, 3.6],
      [4, 62, 3.6],
    ],
    steps: [
      {
        title: 'A soft, round tine',
        module: 'osc',
        why: 'A softer electric piano than the stage version: a round square body with a synced overtone kept quiet, so there is less tine and more warmth.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'vcf.freq': 4.2,
          'vcf.kybd': 7,
          'osc2.level': 5.5,
          'osc2.sync': true,
          'ui.page': 'osc',
          'osc2.range': '4',
          'osc2.pitch': 7,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays its square.',
          'vcf.kybd':
            'the VCF (voltage-controlled filter) is low and follows the keys, so every note stays round.',
          'osc2.level': 'OSC 2 kept quiet for a mellow tine.',
          'osc2.sync': 'OSC 2 restarts with OSC 1, so its overtone stays locked to the note.',
          'osc2.pitch': 'tuned high, for a metallic colour.',
        },
        listen:
          'a warm, round tone. The overtone is mostly hidden until the filter envelope opens it.',
      },
      {
        title: 'A gentle strike',
        module: 'filter',
        why: 'The filter envelope opens the filter only a little and briefly, like a soft touch on the keys. VCF button, CURVES off: the A, D, S, R faders now move the filter envelope.',
        set: {
          'vcf.env': 3.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.6,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3.6,
        },
        notes: {
          'vcf.env':
            'how far the VCF envelope opens the filter. How hard the keys are played. Higher is brighter.',
          'vcfEnv.release': 'an instant flash that closes in about an eighth of a second.',
        },
        listen:
          'a faint bell at the start of each note. Compare ENV at 3.5 and 6 to hear a soft and a hard touch.',
      },
      {
        title: 'A long, fading note',
        module: 'env',
        why: 'The loudness shape of a struck piano: a sharp start, a long fade to a low held level, and a medium stop when you let go. VCA button, CURVES off: the faders now set the VCA (voltage-controlled amplifier) envelope, which shapes loudness.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 7.2,
          'vcaEnv.sustain': 2.5,
          'vcaEnv.release': 4.2,
          'vca.level': 1,
        },
        notes: {
          'vcaEnv.attack': 'instant start.',
          'vcaEnv.decay': 'each note fades slowly after the strike.',
          'vcaEnv.sustain': 'where held chords settle.',
          'vcaEnv.release': 'a short, soft stop after you let go.',
          'vca.level': 'a small lift from the −3 dB default.',
        },
        listen: 'hold a chord and hear it sink to a quiet level; let go and it stops softly.',
      },
      {
        title: 'Speaker to speaker',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. An auto-panner swings the piano from speaker to speaker, like the Suitcase Rhodes’ vibrato, and a small room keeps it warm. FX, SLOT 2, page 1-7: this only picks what the screen shows. The FX mode is INSERT, and slot 1 feeds slot 2.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '2',
          'ui.fxPart': 'a',
          'fx1.type': 'auto-pan',
          'fx1.auto-pan.spd': 3.2,
          'fx1.auto-pan.phs': 180,
          'fx1.auto-pan.wav': -50,
          'fx1.auto-pan.dep': 75,
          'fx2.type': 'roomrev',
          'fx2.roomrev.mix': 20,
        },
        notes: {
          'fx1.auto-pan.phs': 'the two sides move in opposite directions, so the sound pans.',
          'fx1.auto-pan.spd': 'the speed of the sway, about three times a second.',
          'fx1.auto-pan.wav': 'a smooth triangle, not a hard jump.',
          'fx1.auto-pan.dep': 'how far it swings between the speakers.',
          'fx2.roomrev.mix': 'a small room, mostly dry.',
        },
        listen: 'on headphones, chords swaying left and right.',
      },
    ],
    context: {
      'fx1.auto-pan.spd': 'In this sound: the speed of the Suitcase vibrato.',
      'fx1.auto-pan.dep': 'In this sound: how far the sound swings between the speakers.',
      'vcf.env': 'In this sound: how hard the keys are played.',
    },
    tweaks: [
      {
        id: 'fx1.auto-pan.spd',
        try: 'Move between 1.5 and 5',
        hear: 'A slow, dreamy sway, then a quick shimmer.',
      },
      {
        id: 'vcf.env',
        try: 'Move between 2 and 6',
        hear: 'From a soft touch to hard playing with a bright bell.',
      },
    ],
  },
  {
    id: 'wah-rhodes',
    name: 'Envelope-Wah Rhodes',
    ref: 'An electric piano that quacks open on every chord, the envelope-filter funk of the mid-1970s',
    artist: '1970s jazz-funk',
    tags: ['keys', 'jazz-funk', '70s'],
    level: 3,
    blurb:
      'A funky, quacking Rhodes whose tone opens up on every chord, like a Mu-Tron envelope filter.',
    how: 'An envelope filter follows how loud the sound is: each chord pushes the cutoff up, and as the note dies the cutoff falls again, which gives the "quack" of mid-70s funk keyboards. The MOODFILTER effect does this with ENV MOD: with its own LFO turned off, the band-pass cutoff rises with every stab. Short, rhythmic chords make the most of it.',
    bpm: 100,
    riff: [
      [0, 58, 0.25],
      [0, 62, 0.25],
      [0, 65, 0.25],
      [0.5, 58, 0.25],
      [0.5, 62, 0.25],
      [0.5, 65, 0.25],
      [1.25, 60, 0.4],
      [1.25, 63, 0.4],
      [1.25, 67, 0.4],
      [2.5, 58, 0.25],
      [2.5, 62, 0.25],
      [2.5, 65, 0.25],
      [3, 56, 0.5],
      [3, 60, 0.5],
      [3, 63, 0.5],
    ],
    steps: [
      {
        title: 'A Rhodes tone',
        module: 'osc',
        why: 'A Rhodes-style tone in one go: a round square body, a synced high overtone for the tine, and a short flash of the filter envelope for the strike.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'vcf.freq': 4.8,
          'vcf.kybd': 7,
          'osc2.level': 6.5,
          'osc2.sync': true,
          'ui.page': 'osc',
          'osc2.range': '4',
          'osc2.pitch': 7,
          'vcf.env': 4.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.5,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3.5,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays its square.',
          'vcf.kybd':
            'the VCF (voltage-controlled filter) low and following the keys, for a round body.',
          'osc2.sync': 'OSC 2 restarts with OSC 1, so its overtone stays locked to the note.',
          'osc2.pitch': 'tuned high for a metallic tine.',
          'vcf.env': 'how far the VCF envelope opens the filter on the strike.',
          'vcfEnv.release':
            'press VCF, CURVES off. The filter flashes open and shuts in about a tenth of a second. R is also 120 ms.',
        },
        listen: 'a bell-like click at the front of each note, then a round body.',
      },
      {
        title: 'Short, stabbing chords',
        module: 'env',
        why: 'The loudness shape for short, funky stabs: an instant start, a medium fade to a low level, and a quick stop. The level goes up because the band-pass effect coming next throws some away. VCA button, CURVES off: the faders now set the VCA (voltage-controlled amplifier) envelope, which shapes loudness.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 6,
          'vcaEnv.sustain': 3,
          'vcaEnv.release': 3.6,
          'vca.level': 2.5,
        },
        notes: {
          'vcaEnv.attack': 'instant start, so stabs are tight.',
          'vcaEnv.sustain': 'held chords fade to about a third.',
          'vcaEnv.release': 'a quick stop, so rests between stabs stay clean.',
          'vca.level': 'extra level for the band-pass to work with.',
        },
        listen: 'short, clean chord stabs with silence between them.',
      },
      {
        title: 'An envelope filter',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. A resonant band-pass filter in slot 1 will become the wah; for now its own LFO is switched off so it does not move. FX, SLOT 1, page 1-7: this only picks what the screen shows. The FX mode is INSERT.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'moodfilter',
          'fx1.moodfilter.typ': 'BP',
          'fx1.moodfilter.res': 50,
          'fx1.moodfilter.frq': 450,
          'fx1.moodfilter.dep': 0,
          'fx1.moodfilter.mix': 80,
        },
        notes: {
          'fx1.moodfilter.typ': 'band-pass, keeping only a band of the tone.',
          'fx1.moodfilter.res': 'a fairly strong peak, the vocal edge of the wah.',
          'fx1.moodfilter.frq':
            'where each sweep starts. Low, so the resting tone is dark and nasal.',
          'fx1.moodfilter.dep': 'the effect’s LFO does nothing.',
          'fx1.moodfilter.mix': 'keeps a little dry piano under the wah.',
        },
        listen: 'a honky, nasal piano that does not move yet.',
      },
      {
        title: 'Make it follow the playing',
        module: 'fx',
        why: 'Envelope following makes the filter open with how loud the piano is. Every stab pushes the cutoff up, and as the note dies it falls back: the quack of mid-70s funk keys. Page 8-12: the second screen of the filter’s settings.',
        set: {
          'ui.fxPart': 'b',
          'fx1.moodfilter.env': 80,
          'fx1.moodfilter.atk': 15,
          'fx1.moodfilter.rel': 180,
        },
        notes: {
          'fx1.moodfilter.env':
            'how far each chord sweeps the filter up. More is a wider quack; negative sweeps it down instead.',
          'fx1.moodfilter.atk':
            'how fast the filter follows the note getting louder. Fast, so the quack lands on the stab.',
          'fx1.moodfilter.rel':
            'how fast it falls back after each chord. Shorter is a tighter "wuk"; longer, a lazier "wow".',
        },
        listen:
          'play a rhythm of short stabs. Each one quacks open and closes. Pull EnvMod to 0 and the wah stops.',
      },
    ],
    context: {
      'fx1.moodfilter.env':
        'In this sound: how far each chord sweeps the filter. More is a wider quack.',
      'fx1.moodfilter.frq': 'In this sound: where each sweep starts.',
      'fx1.moodfilter.rel': 'In this sound: how fast the filter falls back after each chord.',
    },
    tweaks: [
      {
        id: 'fx1.moodfilter.env',
        try: 'Move between 30 and 100',
        hear: 'From a slight tone change to a big "wow" on every chord.',
      },
      {
        id: 'fx1.moodfilter.res',
        try: 'Move between 30 and 90',
        hear: 'From a soft filter to a squelchy, vocal quack.',
      },
    ],
  },
  {
    id: 'echoplex-rhodes',
    name: 'Echoplex Rhodes',
    ref: 'Dreamy electric-piano chords repeating in soft, wavering tape echoes, from early-1970s jazz',
    artist: '1970s jazz',
    tags: ['keys', 'jazz', '70s'],
    level: 2,
    blurb: 'A dreamy Rhodes whose chords repeat in soft, wavering tape echoes.',
    how: 'In the early 1970s jazz players ran the Rhodes through an Echoplex, a tape delay whose repeats wobble slightly and lose treble each time. The Tel-Ray delay here gives the same kind of dark, unsteady echo. A hall lets the chords float.',
    bpm: 66,
    riff: [
      [0, 51, 2.8],
      [0, 55, 2.8],
      [0, 58, 2.8],
      [0, 62, 2.8],
      [4, 53, 2.8],
      [4, 56, 2.8],
      [4, 60, 2.8],
      [4, 63, 2.8],
    ],
    steps: [
      {
        title: 'A mellow Rhodes',
        module: 'osc',
        why: 'A mellow electric piano: a round square body, a synced overtone kept fairly quiet, and a gentle filter strike at the front of each note.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'vcf.freq': 4.3,
          'vcf.kybd': 7,
          'osc2.level': 5.5,
          'osc2.sync': true,
          'ui.page': 'osc',
          'osc2.range': '4',
          'osc2.pitch': 7,
          'vcf.env': 3.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.6,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3.6,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays its square.',
          'vcf.kybd':
            'the VCF (voltage-controlled filter) low and following the keys, so every note is round.',
          'osc2.sync': 'OSC 2 restarts with OSC 1, so its overtone stays locked to the note.',
          'osc2.pitch': 'tuned high, for the metallic tine.',
          'vcf.env': 'how far the VCF envelope opens the filter, a soft touch.',
          'vcfEnv.release': 'press VCF, CURVES off. A short flash of brightness. R is also 130 ms.',
        },
        listen: 'a soft bell at the start of each note over a warm body.',
      },
      {
        title: 'Long, fading chords',
        module: 'env',
        why: 'The loudness shape of a piano chord left to ring: a sharp start, a long fade to a low held level, and a soft stop when you let go. VCA button, CURVES off: the faders now set the VCA (voltage-controlled amplifier) envelope, which shapes loudness.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 7.4,
          'vcaEnv.sustain': 2.5,
          'vcaEnv.release': 4.5,
          'vca.level': 0.5,
        },
        notes: {
          'vcaEnv.attack': 'instant start.',
          'vcaEnv.decay': 'chords fade slowly, leaving room for echoes.',
          'vcaEnv.sustain': 'where held chords settle.',
          'vcaEnv.release': 'a soft stop after you let go.',
          'vca.level': 'a small lift from the −3 dB default.',
        },
        listen: 'long chords that die away over a couple of seconds.',
      },
      {
        title: 'Tape echoes',
        module: 'fx',
        why: 'The FX engine is the DeepMind’s built-in effects processor, with four slots. A Tel-Ray oil-can delay gives dark, unsteady echoes, like the tape delay players ran their pianos through in the early 70s. FX, SLOT 1, page 1-7: this only picks what the screen shows. The FX mode is INSERT.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 't-raydelay',
          'fx1.t-raydelay.mix': 35,
          'fx1.t-raydelay.dly': 75,
          'fx1.t-raydelay.sus': 50,
          'fx1.t-raydelay.wob': 45,
          'fx1.t-raydelay.ton': 35,
        },
        notes: {
          'fx1.type': 'a model of an old oil-can delay.',
          'fx1.t-raydelay.dly':
            'the gap between the chord and its echo, towards the long end of its range.',
          'fx1.t-raydelay.sus':
            'how many echoes each chord leaves. Near 100 % they build up on themselves.',
          'fx1.t-raydelay.wob': 'how much the echoes waver in pitch.',
          'fx1.t-raydelay.ton': 'fairly dark echoes, losing treble.',
          'fx1.t-raydelay.mix': 'the echoes behind the piano.',
        },
        listen: 'each chord coming back darker and slightly seasick.',
      },
      {
        title: 'Float',
        module: 'fx',
        why: 'A hall after the echoes lets the chords float.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'hallrev',
          'fx2.hallrev.dcy': 3,
          'fx2.hallrev.mix': 30,
        },
        notes: {
          'fx2.type': 'a hall reverb. The slots run in a row, so the tape echoes feed it.',
          'fx2.hallrev.dcy': 'a medium tail.',
          'fx2.hallrev.mix': 'mostly dry, so the chords stay clear.',
        },
        listen: 'the wavering echoes blurring into the room instead of stopping dead.',
      },
    ],
    context: {
      'fx1.t-raydelay.sus':
        'In this sound: how many echoes each chord leaves. Near 100 % they build up on themselves.',
      'fx1.t-raydelay.wob': 'In this sound: how much the tape wavers.',
      'fx1.t-raydelay.dly': 'In this sound: the gap between the chord and its echo.',
    },
    tweaks: [
      {
        id: 'fx1.t-raydelay.sus',
        try: 'Move between 20 and 85',
        hear: 'From one echo to a stack of repeats that fills the space.',
      },
      {
        id: 'fx1.t-raydelay.wob',
        try: 'Move between 0 and 80',
        hear: 'From a clean echo to a warped, seasick tape.',
      },
    ],
  },
  {
    id: 'bark-rhodes',
    name: 'Barking Driven Rhodes',
    ref: 'A hard-played electric piano that growls and barks, then clears as the note dies: 1970s jazz rock',
    artist: '1970s jazz rock',
    tags: ['keys', 'jazz-rock', '70s'],
    level: 2,
    blurb:
      'A hard-played Rhodes that growls and barks when it is pushed, softening as the note dies.',
    how: 'Play a Rhodes hard and the tine hits the pickup so strongly that the tone breaks up into a growl: the "bark". Here the strike is brighter and longer, with some resonance, and the RACKAMP effect drives the sound into a valve-like breakup. Loud attacks distort most, and the quieter tail comes through cleaner, as on the real thing.',
    bpm: 108,
    riff: [
      [0, 52, 0.4],
      [0, 56, 0.4],
      [0, 59, 0.4],
      [0, 64, 0.4],
      [0.75, 52, 0.4],
      [0.75, 56, 0.4],
      [0.75, 59, 0.4],
      [0.75, 64, 0.4],
      [1.5, 54, 1.2],
      [1.5, 57, 1.2],
      [1.5, 61, 1.2],
      [1.5, 66, 1.2],
      [3, 52, 0.8],
      [3, 55, 0.8],
      [3, 59, 0.8],
      [3, 62, 0.8],
    ],
    steps: [
      {
        title: 'A bright, hard strike',
        module: 'filter',
        why: 'This builds the Rhodes tone and gives it a hard, bright strike: plenty of top on the front of each note so the amp later has something to bite into. ENV 6, VCF envelope A 1 ms, D 160 ms, S 0, R 160 ms.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'vcf.freq': 4.6,
          'vcf.kybd': 7,
          'vcf.res': 3,
          'osc2.level': 7.5,
          'osc2.sync': true,
          'ui.page': 'osc',
          'osc2.range': '4',
          'osc2.pitch': 7,
          'vcf.env': 6,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.9,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3.9,
        },
        notes: {
          'osc1.pulse':
            'OSC 1 (oscillator 1, the main tone source) plays a square, which is hollow and round, closer to a Rhodes than the buzzy saw.',
          'osc2.pitch':
            'OSC 2 is locked to OSC 1 and tuned an octave and a fifth up, which gives a bright bell tone rather than a second note. Loud here, so the bell is strong.',
          'vcf.kybd':
            'the VCF (voltage-controlled filter) cuts the highs; KYBD, keyboard tracking, opens it more for higher notes so the top of the keyboard is not dull.',
          'vcf.res': 'resonance, a boost at the cutoff. It adds the nasal edge on the bark.',
          'vcf.env':
            'ENV is how far the filter envelope opens the filter on each note. The envelope (attack, decay, sustain, release) jumps up at once and closes in 160 ms. ENV sets how hard the key sounds hit.',
        },
        listen:
          'a bright snap on each note that dulls quickly. Pull ENV down to 3 and it sounds like a softer touch.',
      },
      {
        title: 'A fading note',
        module: 'env',
        why: 'The VCA envelope shapes the volume of every note. Until now notes held at full level like an organ; this makes them fade like a struck piano. VCA envelope A 1 ms: VCA means voltage-controlled amplifier, the stage that sets loudness. The instant attack keeps the strike on the beat.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 6.8,
          'vcaEnv.sustain': 2.5,
          'vcaEnv.release': 3.8,
          'vca.level': 2,
        },
        notes: {
          'vcaEnv.sustain':
            'a long decay down to a quarter of full level. Held chords die away slowly and settle quiet, as a real Rhodes note does.',
          'vcaEnv.release':
            'how long the note takes to stop once you let go. Short enough to keep chords from blurring.',
          'vca.level':
            'a little extra output for every voice, so the strike drives the amp harder in the next step.',
        },
        listen:
          'hold a chord. It should drop away over a second or so, then hang on quietly. Raise S and it sounds more like an organ again.',
      },
      {
        title: 'Push it into an amp',
        module: 'fx',
        why: 'The FX (effects) engine now pushes the sound into a valve-style amp, the growl a Rhodes gets when played hard through a loud amp.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'rackamp',
          'fx1.rackamp.pre': 6.5,
          'fx1.rackamp.pnc': 7,
          'fx1.rackamp.crn': 3.5,
          'fx1.rackamp.buz': 3,
          'fx1.rackamp.lvl': 4,
        },
        notes: {
          'fx1.type': 'on the FX page, slot 1 loads the amp model.',
          'fx1.rackamp.pre':
            'gain into the amp and the main growl control. Up to about 4 it stays nearly clean; higher and it breaks up.',
          'fx1.rackamp.pnc': 'distorts the midrange, which pushes the bark forward in a mix.',
          'fx1.rackamp.crn': 'treble distortion kept low so the top does not fizz.',
          'fx1.rackamp.buz': 'bass distortion kept low so the low notes stay firm, not woolly.',
          'fx1.rackamp.lvl': 'output level, lowered to make up for the added gain.',
        },
        listen:
          'play a note and hold it. The start growls, and as the note fades it comes through cleaner, as on the real thing. Drop PREAMP to 4 to hear it go clean.',
      },
      {
        title: 'A small room',
        module: 'fx',
        why: 'Room reverb puts the piano in a small space without washing out the growl.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'roomrev',
          'fx2.roomrev.mix': 18,
        },
        notes: {
          'fx2.type': 'on the FX page, slot 2 loads a room reverb.',
          'fx2.roomrev.mix':
            'mostly dry sound with a little room behind it. Higher mixes push the piano further back and soften the bark.',
        },
        listen:
          'the short tail after staccato chords. Set MIX to 0 and the piano sounds boxed in and closer.',
      },
    ],
    context: {
      'fx1.rackamp.pre': 'In this sound: how much the Rhodes growls. Up to 4 it is nearly clean.',
      'vcf.env': 'In this sound: how hard the keys are hit, and so how much there is to bark.',
      'vcf.res': 'In this sound: the nasal edge on the bark.',
    },
    tweaks: [
      {
        id: 'fx1.rackamp.pre',
        try: 'Move between 3 and 9',
        hear: 'From a clean Rhodes to a snarling, overdriven one.',
      },
      {
        id: 'vcf.env',
        try: 'Move between 3 and 8',
        hear: 'From a gentle touch to hard, barking chords.',
      },
    ],
  },
  {
    id: 'phaser-rhodes',
    name: 'Phased Rhodes',
    ref: 'A liquid electric piano with a phaser sweeping slowly through every chord, a 1970s jazz-funk staple',
    artist: '1970s jazz-funk',
    tags: ['keys', 'jazz-funk', '70s'],
    level: 1,
    blurb: 'A liquid, swirling Rhodes, with a phaser slowly sweeping through every chord.',
    how: 'Phaser pedals were everywhere on 70s Rhodes. A phaser adds copies of the sound shifted in phase, cutting notches in the tone that sweep up and down, which gives the liquid "whoosh". A slow speed with a little resonance keeps it smooth under the chords.',
    bpm: 92,
    riff: [
      [0, 57, 1.4],
      [0, 60, 1.4],
      [0, 64, 1.4],
      [0, 67, 1.4],
      [1.5, 57, 0.4],
      [1.5, 60, 0.4],
      [1.5, 64, 0.4],
      [1.5, 67, 0.4],
      [2, 55, 1.9],
      [2, 59, 1.9],
      [2, 62, 1.9],
      [2, 65, 1.9],
    ],
    steps: [
      {
        title: 'A classic Rhodes',
        module: 'osc',
        why: 'This sets up a classic Rhodes in one go: a round tone, a small bell, a quick strike and a piano-like fade. ENV 4.5, VCF envelope D 120 ms, S 0. VCA envelope D 1.7 s, S 25 %, R 180 ms.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'vcf.freq': 4.5,
          'vcf.kybd': 7,
          'osc2.level': 6.5,
          'osc2.sync': true,
          'ui.page': 'osc',
          'osc2.range': '4',
          'osc2.pitch': 7,
          'vcf.env': 4.5,
          'env.select': 'vca',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.5,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3.5,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 7,
          'vcaEnv.sustain': 2.5,
          'vcaEnv.release': 4,
          'vca.level': 0.5,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays a hollow square, rounder than the saw.',
          'vca.level':
            'OSC 2 is locked to OSC 1 and tuned an octave and a fifth up. Instead of a second note it adds a bell tone, the tine.',
          'vcf.kybd':
            'the VCF (voltage-controlled filter) keeps it warm; keyboard tracking opens it for higher notes.',
          'vcf.env':
            'the filter envelope opens the filter on each note and closes in 120 ms, a short strike.',
          'vcaEnv.release':
            'the VCA (voltage-controlled amplifier) envelope sets loudness. A long fade to a quiet hold, like a struck tine. VCA LEVEL −2.1 dB.',
        },
        listen:
          'a quick bright tick on each note, then a warm fade. Raise OSC 2 LEVEL for more bell.',
      },
      {
        title: 'A slow phaser',
        module: 'fx',
        why: 'The phaser is the swirl. It mixes in a phase-shifted copy of the sound, which cuts notches in the tone; as the notches sweep up and down you get the liquid whoosh heard on 70s jazz-funk Rhodes.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'phaser',
          'fx1.phaser.spd': 0.35,
          'fx1.phaser.dep': 70,
          'fx1.phaser.res': 35,
          'fx1.phaser.stg': 4,
        },
        notes: {
          'fx1.type': 'on the FX (effects) page, slot 1 loads the stereo phaser.',
          'fx1.phaser.spd':
            'about one sweep every three seconds. Slow keeps it smooth under chords; fast gets seasick.',
          'fx1.phaser.dep': 'how far the notches travel. Deep gives the full sweep.',
          'fx1.phaser.res':
            'feedback that sharpens the notches. A little makes it vocal; a lot starts to whistle.',
          'fx1.phaser.stg':
            'four stages is the classic pedal sound. More gives more notches and a busier swirl.',
        },
        listen:
          'hold a chord for several seconds and hear the tone rise and fall. Push RESO towards 70 to hear it turn vocal.',
      },
      {
        title: 'A little room',
        module: 'fx',
        why: 'A small room reverb gives the swirl some space behind it.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'roomrev',
          'fx2.roomrev.mix': 20,
        },
        notes: {
          'fx2.type': 'on the FX page, slot 2 loads a room reverb.',
          'fx2.roomrev.mix':
            'a light touch. The phaser stays up front and the room just adds a short tail.',
        },
        listen:
          'the space after short chords. At higher MIX the swirl blurs and the piano sits further back.',
      },
    ],
    context: {
      'fx1.phaser.spd': 'In this sound: how fast the swirl moves.',
      'fx1.phaser.res': 'In this sound: how sharp and vocal the swirl is.',
      'fx1.phaser.stg': 'In this sound: four stages is the classic pedal sound; more is busier.',
    },
    tweaks: [
      {
        id: 'fx1.phaser.spd',
        try: 'Move between 0.2 and 2',
        hear: 'A slow, liquid sweep, then a bubbling warble.',
      },
      {
        id: 'fx1.phaser.res',
        try: 'Move between 0 and 80',
        hear: 'From a soft swirl to a whistling, jet-like sweep.',
      },
    ],
  },
  {
    id: 'chorus-rhodes',
    name: 'Chorused Smooth Rhodes',
    ref: 'Clean, glassy electric piano spread wide by chorus, the polished sound of late-1970s smooth jazz',
    artist: 'Smooth jazz',
    tags: ['keys', 'smooth jazz', '70s'],
    level: 1,
    blurb: 'A clean, glassy Rhodes spread wide by a chorus, sweet and polished.',
    how: 'A clean Rhodes with a bright but gentle tine, spread across the speakers by a stereo chorus. The chorus adds slightly detuned, moving copies, so every chord shimmers and sounds wider than the dry piano. A plate reverb gives the polished studio sound.',
    bpm: 76,
    riff: [
      [0, 62, 1.9],
      [0, 66, 1.9],
      [0, 69, 1.9],
      [0, 73, 1.9],
      [2, 64, 1.9],
      [2, 67, 1.9],
      [2, 71, 1.9],
      [2, 74, 1.9],
      [4, 69, 0.9],
      [5, 71, 0.9],
      [6, 73, 1.9],
    ],
    steps: [
      {
        title: 'A clean, glassy Rhodes',
        module: 'osc',
        why: 'This builds a clean, glassy Rhodes: a clear bell, a gentle strike and a long, sweet fade. ENV 4, VCF envelope D 130 ms, S 0. VCA envelope D 1.9 s, S 30 %, R 210 ms.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'vcf.freq': 4.7,
          'vcf.kybd': 7,
          'osc2.level': 6.5,
          'osc2.sync': true,
          'ui.page': 'osc',
          'osc2.range': '4',
          'osc2.pitch': 7,
          'vcf.env': 4,
          'env.select': 'vca',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.6,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3.6,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 7.2,
          'vcaEnv.sustain': 3,
          'vcaEnv.release': 4.2,
          'vca.level': 0.5,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays a hollow square, rounder than the saw.',
          'vca.level':
            'OSC 2 is locked to OSC 1 and tuned an octave and a fifth up, which makes a bell tone, not a second note. Medium level for a clear bell.',
          'vcf.kybd':
            'the VCF (voltage-controlled filter) keeps it warm; keyboard tracking opens it for higher notes.',
          'vcf.env':
            'a gentle strike that closes quickly. Lower ENV than a barking Rhodes keeps it smooth.',
          'vcaEnv.release':
            'the VCA (voltage-controlled amplifier) envelope sets loudness: a long fade to a soft hold. VCA LEVEL −2.1 dB.',
        },
        listen:
          'a glassy ping on each note. Lower OSC 2 LEVEL and the bell goes, leaving a duller piano.',
      },
      {
        title: 'A wide chorus',
        module: 'fx',
        why: 'A stereo chorus adds slightly detuned, moving copies of the sound, so every chord shimmers and spreads wider than the dry piano.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'chorus',
          'fx1.chorus.spd': 0.7,
          'fx1.chorus.mix': 45,
        },
        notes: {
          'fx1.type': 'on the FX (effects) page, slot 1 loads the stereo chorus.',
          'fx1.chorus.spd':
            'how fast the copies move. Gentle gives a smooth shimmer; faster turns into a warble.',
          'fx1.chorus.mix':
            'how much of the chorused sound is heard. It sets how wide and sweet the piano is; too much and the pitch starts to wobble.',
        },
        listen:
          'the chord spreading across the speakers. Set MIX to 0 and it snaps back to a narrow, dry piano in the centre.',
      },
      {
        title: 'A studio plate',
        module: 'fx',
        why: 'A plate reverb gives the polished studio finish of smooth jazz records.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'platerev',
          'fx2.platerev.dcy': 2.2,
          'fx2.platerev.mix': 25,
        },
        notes: {
          'fx2.type':
            'on the FX page, slot 2 loads a plate reverb, a bright, smooth reverb with no sense of a room.',
          'fx2.platerev.dcy':
            'how long the tail rings. Medium, so it fills gaps without clouding chord changes.',
          'fx2.platerev.mix': 'the piano stays in front with the plate behind.',
        },
        listen: 'the tail after a chord is released, smooth and bright rather than roomy.',
      },
    ],
    context: {
      'fx1.chorus.mix': 'In this sound: how wide and sweet the piano is.',
      'fx1.chorus.spd': 'In this sound: how fast the shimmer moves.',
      'osc2.level': 'In this sound: how much bell there is on each note.',
    },
    tweaks: [
      {
        id: 'fx1.chorus.mix',
        try: 'Move between 0 and 70',
        hear: 'From a dry, centred piano to a wide, shimmering one.',
      },
      {
        id: 'osc2.level',
        try: 'Move between 4 and 8',
        hear: 'From a soft, mellow piano to a glassy, bell-like one.',
      },
    ],
  },
  {
    id: 'dyno-rhodes',
    name: 'Bright Dyno Rhodes',
    ref: 'A very bright Rhodes with a strong bell and sparkling chorus, the Dyno-modified tone of 1980s ballads',
    artist: '80s ballads',
    tags: ['keys', 'pop', '80s'],
    level: 2,
    blurb:
      'A very bright, sparkling Rhodes with a strong bell and a lush chorus, as in 80s ballads.',
    how: 'In the 80s the Dyno-My-Piano company modified Rhodes pianos to be much brighter, with a strong bell and less body. Here the tine strike is louder and rings longer, the body is thinner, and a HPF takes away some of the low end. A Dimension-style chorus and a plate make it sparkle.',
    bpm: 72,
    riff: [
      [0, 60, 1.9],
      [0, 64, 1.9],
      [0, 67, 1.9],
      [0, 71, 1.9],
      [2, 57, 1.9],
      [2, 60, 1.9],
      [2, 64, 1.9],
      [2, 67, 1.9],
      [4, 65, 3.8],
      [4, 69, 3.8],
      [4, 72, 3.8],
      [4, 76, 3.8],
    ],
    steps: [
      {
        title: 'A strong, ringing bell',
        module: 'osc',
        why: 'This makes the strong, ringing bell that 80s modified Rhodes pianos were known for. ENV 5.5, VCF envelope D 240 ms, S 5 %, R 210 ms.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'vcf.freq': 4.6,
          'vcf.kybd': 7,
          'osc2.level': 9,
          'osc2.sync': true,
          'ui.page': 'osc',
          'osc2.range': '4',
          'osc2.pitch': 7,
          'vcf.env': 5.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 4.4,
          'vcfEnv.sustain': 0.5,
          'vcfEnv.release': 4.2,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays a hollow square as the body.',
          'osc2.pitch':
            'OSC 2 is locked to OSC 1 and tuned an octave and a fifth up, a bell tone rather than a second note. Nearly full level, so the bell leads.',
          'vcf.kybd':
            'the VCF (voltage-controlled filter) sets the brightness between strikes; keyboard tracking keeps high notes bright.',
          'vcf.env':
            'the filter envelope opens the filter hard on each note and closes more slowly than on a plain Rhodes. That longer decay is how long the bell rings, and it is what makes it sound 80s.',
        },
        listen:
          'a sparkling ring on each note that lasts into the note. Shorten D to 130 ms and it becomes an ordinary 70s Rhodes.',
      },
      {
        title: 'Less body',
        module: 'filter',
        why: 'The HPF (high-pass filter) thins out the body so the bell stands forward, and the VCA envelope gives each note its piano fade. VCA envelope A 1 ms, D 1.7 s, S 25 %, R 210 ms.',
        set: {
          'hpf.freq': 2.5,
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 7,
          'vcaEnv.sustain': 2.5,
          'vcaEnv.release': 4.2,
          'vca.level': 0,
        },
        notes: {
          'hpf.freq':
            'the HPF acts on the mix of all voices and removes bass below its cutoff. Raising it takes weight off, leaving room for the bell and for a bass part.',
          'vcaEnv.release':
            'the VCA (voltage-controlled amplifier) envelope sets loudness: an instant start, a long fade and a quiet hold.',
          'vca.level': 'the default level.',
        },
        listen:
          'low chords sounding lighter. Sweep HPF FREQ up and the piano goes thin and brittle; back to 0 and the body returns.',
      },
      {
        title: 'Chorus and plate',
        module: 'fx',
        why: 'The effects add the wide, sparkling sheen of 80s ballads.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '2',
          'ui.fxPart': 'a',
          'fx1.type': 'chorus-d',
          'fx1.chorus-d.sw2': 'ON',
          'fx2.type': 'platerev',
          'fx2.platerev.dcy': 2.5,
          'fx2.platerev.mix': 28,
        },
        notes: {
          'fx1.chorus-d.sw2':
            'on the FX (effects) page, slot 1 loads a Dimension-style chorus. Its buttons set the strength; button 2 gives a little more than button 1. It widens the sound with less wobble than an ordinary chorus.',
          'fx2.platerev.mix':
            'a plate reverb, bright and smooth, with a medium tail behind the piano.',
        },
        listen:
          'the bell spreading across the speakers and ringing into the plate. Switch SW2 off to hear how narrow the dry piano is.',
      },
    ],
    context: {
      'vcfEnv.decay': 'In this sound: how long the bell rings. This is what makes it sound 80s.',
      'hpf.freq': 'In this sound: thins out the body so the bell leads.',
      'osc2.level': 'In this sound: the strength of the bell.',
    },
    tweaks: [
      {
        id: 'vcfEnv.decay',
        try: 'Move between 3.5 and 5',
        hear: 'From a 70s tick to a long 80s sparkle.',
      },
      {
        id: 'hpf.freq',
        try: 'Move between 0 and 4',
        hear: 'From a full, warm piano to a thin, glassy one.',
      },
    ],
  },
  {
    id: 'neosoul-rhodes',
    name: 'Neo-Soul Rhodes',
    ref: 'A dark, soft, lazily wobbling electric piano for warm chords played behind the beat in neo-soul',
    artist: 'Neo-soul',
    tags: ['keys', 'neo-soul', '00s'],
    level: 1,
    blurb: 'A dark, soft, lazy Rhodes with a slow wobble, for warm, behind-the-beat chords.',
    how: 'A soft touch: very little tine, a dark body and a slow, gentle fade. A slow tremolo in both speakers at once adds a lazy pulse, and the Tel-Ray delay adds a faint, dark echo. The low filter and quiet bell are what make it warm rather than bright.',
    bpm: 80,
    riff: [
      [0.1, 50, 1.7],
      [0.1, 53, 1.7],
      [0.1, 57, 1.7],
      [0.1, 60, 1.7],
      [0.1, 64, 1.7],
      [2.1, 48, 1.7],
      [2.1, 52, 1.7],
      [2.1, 55, 1.7],
      [2.1, 59, 1.7],
      [2.1, 62, 1.7],
    ],
    steps: [
      {
        title: 'A dark, soft Rhodes',
        module: 'osc',
        why: 'This sets up a dark, soft-touch Rhodes: little tine, a warm body and a slow fade, for chords played behind the beat. ENV 3, VCF envelope D 130 ms, S 0. VCA envelope A 1 ms, D 1.9 s, S 30 %, R 240 ms.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'vcf.freq': 3.9,
          'vcf.kybd': 7,
          'osc2.level': 4.5,
          'osc2.sync': true,
          'ui.page': 'osc',
          'osc2.range': '4',
          'osc2.pitch': 7,
          'vcf.env': 3,
          'env.select': 'vca',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.6,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3.6,
          'vcaEnv.attack': 0.5,
          'vcaEnv.decay': 7.2,
          'vcaEnv.sustain': 3,
          'vcaEnv.release': 4.4,
          'vca.level': 1,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays a hollow square as the body.',
          'vca.level':
            'OSC 2 is locked to OSC 1 and tuned an octave and a fifth up, giving a bell tone. Kept quiet, so there is only a hint of tine.',
          'vcf.kybd':
            'the VCF (voltage-controlled filter) sits low, which is how dark and soft the piano is.',
          'vcf.env': 'only a small strike. More ENV sounds like harder playing.',
          'vcaEnv.release':
            'the VCA (voltage-controlled amplifier) envelope gives a slow fade and a soft hold. VCA LEVEL −1.2 dB.',
        },
        listen:
          'warm, rounded chords with no bright edge. Raise FREQ to 5 and it turns into a brighter 70s Rhodes.',
      },
      {
        title: 'A lazy pulse',
        module: 'fx',
        why: 'A slow tremolo gives the lazy pulse. The AUTO-PAN effect can move the sound between speakers or, with PHASE at 0, move the level of both sides together, which is a tremolo.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'auto-pan',
          'fx1.auto-pan.spd': 2.2,
          'fx1.auto-pan.phs': 0,
          'fx1.auto-pan.wav': -50,
          'fx1.auto-pan.dep': 30,
        },
        notes: {
          'fx1.type': 'on the FX (effects) page, slot 1 loads the auto-panner.',
          'fx1.auto-pan.spd':
            'about two pulses a second, slow enough to sit behind a relaxed groove.',
          'fx1.auto-pan.phs': 'both sides move together, so the level pulses instead of panning.',
          'fx1.auto-pan.wav': 'a smooth triangle shape, so the pulse swells rather than chops.',
          'fx1.auto-pan.dep':
            'how far the level dips, and so how strong the pulse is. Gentle here.',
        },
        listen:
          'hold a chord and hear the soft rise and fall. Set PHASE to 180° and the same movement swings left to right instead.',
      },
      {
        title: 'A faint echo',
        module: 'fx',
        why: 'The Tel-Ray delay adds a faint, dark echo, the kind from old oil-can delay units.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 't-raydelay',
          'fx2.t-raydelay.mix': 18,
          'fx2.t-raydelay.ton': 25,
        },
        notes: {
          'fx2.type': 'on the FX page, slot 2 loads the Tel-Ray delay.',
          'fx2.t-raydelay.mix': 'the echo sits well back, felt more than heard.',
          'fx2.t-raydelay.ton': 'dark, murky repeats that stay out of the way of the chords.',
        },
        listen:
          'a soft smear after short chords. Raise TONE and the echoes come forward and clearer.',
      },
    ],
    context: {
      'vcf.freq': 'In this sound: how dark and soft the piano is.',
      'fx1.auto-pan.dep': 'In this sound: how strong the lazy pulse is.',
      'vcf.env': 'In this sound: a soft touch. More sounds like harder playing.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Move between 3 and 5',
        hear: 'From a muffled, cosy piano to a clearer one.',
      },
      {
        id: 'fx1.auto-pan.dep',
        try: 'Move between 0 and 60',
        hear: 'From a still piano to a deep, woozy throb.',
      },
    ],
  },
  {
    id: 'rhodes-bass',
    name: 'Rhodes Piano Bass',
    ref: 'A round, thumping electric-piano bass for the left hand, a sound of late-1960s rock',
    artist: '1960s rock',
    tags: ['bass', 'rock', '60s'],
    level: 1,
    blurb: 'A round, thumping electric-piano bass, soft at the top and warm underneath.',
    how: 'The Fender Rhodes Piano Bass was the bottom 32 notes of a Rhodes in their own small case, played with the left hand as the bass line. Here the Rhodes tone moves down to 16’, with a softer tine and a shorter note, so the bass line is clear and thumping without ringing on under the next note.',
    bpm: 104,
    riff: [
      [0, 40, 0.7],
      [1, 40, 0.4],
      [1.5, 43, 0.4],
      [2, 45, 0.7],
      [3, 43, 0.4],
      [3.5, 40, 0.4],
    ],
    steps: [
      {
        title: 'Down to 16’',
        module: 'osc',
        why: 'The Rhodes tone moves down to bass range, with a small tine on each note.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'ui.page': 'osc',
          'osc1.range': '16',
          'osc2.range': '16',
          'osc2.level': 5.5,
          'osc2.sync': true,
          'osc2.pitch': 12,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays a round, hollow square.',
          'osc2.range':
            'set in OSC EDIT on the display. Range is in organ-pipe feet; 16’ is an octave below the default 8’, down into bass.',
          'osc2.pitch':
            'OSC 2 is locked to OSC 1 and tuned an octave up, so it adds a bright overtone, the tine, rather than a second note. Quiet, so it is only a small click of tine.',
        },
        listen:
          'a deep note with a faint metallic edge. The filter is still fully open here, so it sounds buzzier than the finished bass.',
      },
      {
        title: 'A round thump',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) rounds the bass off and the filter envelope gives each note a thump at the front. ENV 4, VCF envelope A 1 ms, D 110 ms, S 0, R 110 ms.',
        set: {
          'vcf.freq': 4.2,
          'vcf.kybd': 6,
          'vcf.env': 4,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.4,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3.4,
        },
        notes: {
          'vcf.freq':
            'the low-pass filter cuts the highs. Low, so the bass is warm; higher and it gets clanky.',
          'vcf.kybd':
            'keyboard tracking opens the filter more for higher notes, so the line keeps an even tone up the keyboard.',
          'vcf.env':
            'the filter envelope (attack, decay, sustain, release) opens the filter at once and closes in 110 ms. ENV sets how far it opens: the thump at the front of each note.',
        },
        listen:
          'a short bright thud on each note, then a round tone. Set ENV to 0 and notes lose their attack.',
      },
      {
        title: 'A shorter note',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope shortens each note so the bass line stays clear and does not ring on under the next note. VCA envelope A 1 ms: full level at once, for a firm start.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 6,
          'vcaEnv.sustain': 2,
          'vcaEnv.release': 3.4,
          'vca.level': 2,
        },
        notes: {
          'vcaEnv.sustain':
            'a medium fade down to a low hold. D sets how long each bass note rings.',
          'vcaEnv.release': 'notes stop soon after you let go, so gaps in the line stay clean.',
          'vca.level': 'a little extra level for the bass.',
        },
        listen: 'the gaps in a walking line. Lengthen D and notes start to blur into each other.',
      },
    ],
    context: {
      'vcaEnv.decay': 'In this sound: how long each bass note rings.',
      'vcf.env': 'In this sound: the thump at the front of each note.',
      'vcf.freq': 'In this sound: how warm the bass is.',
    },
    tweaks: [
      {
        id: 'vcaEnv.decay',
        try: 'Move between 5 and 7',
        hear: 'From a short thump to a long, ringing bass.',
      },
      {
        id: 'vcf.freq',
        try: 'Move between 3.5 and 5.5',
        hear: 'From a soft, woolly bass to a bright, clanky one.',
      },
    ],
  },
  {
    id: 'wurli-clean',
    name: 'Clean Wurlitzer',
    ref: 'A bright, reedy electric piano with a nasal bite and a shorter, buzzier note than a Rhodes',
    artist: '1970s rock',
    tags: ['keys', 'rock', '70s'],
    level: 2,
    blurb:
      'A bright, reedy electric piano with a nasal bite and a shorter, buzzier note than a Rhodes.',
    how: 'A Wurlitzer makes its sound from a struck steel reed, not a tine, and it sounds reedier and more nasal than a Rhodes, with a shorter note. Here a narrower pulse wave gives the reedy tone, resonance adds the nasal bite, and a quick VCF envelope gives the bark at the start. There is no synced bell: a Wurlitzer does not have one.',
    bpm: 120,
    riff: [
      [0, 58, 0.4],
      [0, 62, 0.4],
      [0, 65, 0.4],
      [0.5, 58, 0.4],
      [0.5, 62, 0.4],
      [0.5, 65, 0.4],
      [1, 58, 0.4],
      [1, 62, 0.4],
      [1, 65, 0.4],
      [1.5, 58, 0.4],
      [1.5, 62, 0.4],
      [1.5, 65, 0.4],
      [2, 60, 0.4],
      [2, 63, 0.4],
      [2, 67, 0.4],
      [2.5, 60, 0.4],
      [2.5, 63, 0.4],
      [2.5, 67, 0.4],
      [3, 60, 0.4],
      [3, 63, 0.4],
      [3, 67, 0.4],
      [3.5, 60, 0.4],
      [3.5, 63, 0.4],
      [3.5, 67, 0.4],
    ],
    steps: [
      {
        title: 'A reedy pulse',
        module: 'osc',
        why: 'A Wurlitzer’s sound comes from a struck steel reed, reedier and more nasal than a Rhodes. This step builds that reed tone from the oscillators.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc1.pwm': 3.5,
          'osc2.level': 5,
          'osc2.pitch': 12,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays a square.',
          'osc1.pwm':
            'PWM is pulse width. Moving away from 50 % narrows the pulse and makes it reedier. At 0 the tone is hollow and more like a Rhodes.',
          'osc2.pitch':
            'OSC 2 comes in quietly an octave up for the buzz of the reed. It is not synced: a Wurlitzer has no bell.',
        },
        listen:
          'a nasal, buzzy organ-like tone (the filter is still wide open). Sweep PWM from 0 to 3.5 to hear it go from hollow to reedy.',
      },
      {
        title: 'A nasal bite',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) gives the reed its nasal bite and a bark at the start of each note. ENV 3.5, VCF envelope A 1 ms, D 150 ms, S 10 %, R 150 ms.',
        set: {
          'vcf.freq': 4.8,
          'vcf.res': 4,
          'vcf.kybd': 6,
          'vcf.env': 3.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.8,
          'vcfEnv.sustain': 1,
          'vcfEnv.release': 3.8,
        },
        notes: {
          'vcf.freq': 'the low-pass filter takes off the harsh top.',
          'vcf.res':
            'resonance, a boost at the cutoff. This is the nasal bite of the reed; more gets honky.',
          'vcf.kybd':
            'keyboard tracking opens the filter more for higher notes so they stay bright.',
          'vcf.env':
            'the filter envelope (attack, decay, sustain, release) opens the filter at once and closes quickly to a low level. ENV sets how big the bark is.',
        },
        listen:
          'a short “wah” bark at the front of each note. Set RES to 0 and it goes smoother and less nasal.',
      },
      {
        title: 'A shorter note',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope makes the notes die sooner than a Rhodes, as a Wurlitzer’s do. VCA envelope A 1 ms: full level at once.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 6.3,
          'vcaEnv.sustain': 2,
          'vcaEnv.release': 3.6,
          'vca.level': 2,
        },
        notes: {
          'vcaEnv.sustain': 'a one-second fade to a low hold. D sets how soon each note dies.',
          'vcaEnv.release': 'a short release, so chords stop cleanly.',
          'vca.level': 'a little extra output.',
        },
        listen:
          'held chords fading in about a second. Compare with a Rhodes patch: this one gets out of the way faster.',
      },
      {
        title: 'A touch of amp',
        module: 'fx',
        why: 'A light touch of amp gives the slight grit of the Wurlitzer’s built-in amplifier.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'rackamp',
          'fx1.rackamp.pre': 3.5,
          'fx1.rackamp.drv': 2,
          'fx1.rackamp.lvl': 4.5,
        },
        notes: {
          'fx1.type': 'on the FX (effects) page, slot 1 loads the amp model.',
          'fx1.rackamp.pre':
            'gain into the amp, kept low so it stays almost clean with only a little edge on hard notes.',
          'fx1.rackamp.drv': 'power-amp distortion, kept low.',
          'fx1.rackamp.lvl': 'output level.',
        },
        listen:
          'a faint roughness on the start of each note. Push PREAMP to 7 to hear what a driven Wurlitzer sounds like.',
      },
    ],
    context: {
      'vcf.res': 'In this sound: the nasal bite of the reed.',
      'osc1.pwm': 'In this sound: how reedy it is. At 0 the tone is hollow and more like a Rhodes.',
      'vcaEnv.decay': 'In this sound: how soon each note dies.',
    },
    tweaks: [
      {
        id: 'vcf.res',
        try: 'Move between 1 and 7',
        hear: 'From a soft, round Wurlitzer to a honking, nasal one.',
      },
      {
        id: 'fx1.rackamp.pre',
        try: 'Raise to 7',
        hear: 'The reeds start to break up into a gritty growl.',
      },
    ],
  },
  {
    id: 'wurli-tremolo',
    name: 'Wurlitzer Tremolo',
    ref: 'A buzzy reed piano pulsing with the tremolo of its own speaker, out of 1950s R&B',
    artist: '1950s R&B',
    tags: ['keys', 'soul', '50s'],
    level: 2,
    blurb: 'A buzzy, reedy electric piano with the pulsing tremolo of its built-in speaker.',
    how: 'Wurlitzer electric pianos had a tremolo built in: the level of the whole piano pulses up and down, in one speaker. Here the reedy Wurlitzer tone goes through AUTO-PAN with PHASE at 0, so both sides pulse together, which is that mono tremolo. A little amp grit finishes it.',
    bpm: 100,
    riff: [
      [0, 52, 0.5],
      [0, 56, 0.5],
      [0, 59, 0.5],
      [0.67, 52, 0.3],
      [0.67, 56, 0.3],
      [0.67, 59, 0.3],
      [1, 52, 0.5],
      [1, 56, 0.5],
      [1, 59, 0.5],
      [1.67, 52, 0.3],
      [1.67, 56, 0.3],
      [1.67, 59, 0.3],
      [2, 57, 0.5],
      [2, 61, 0.5],
      [2, 64, 0.5],
      [2.67, 57, 0.3],
      [2.67, 61, 0.3],
      [2.67, 64, 0.3],
      [3, 57, 0.9],
      [3, 61, 0.9],
      [3, 64, 0.9],
    ],
    steps: [
      {
        title: 'A buzzy reed',
        module: 'osc',
        why: 'This sets up the whole buzzy Wurlitzer voice at once: a reedy pulse, a nasal filter and a short piano fade. ENV 3.5, VCF envelope D 150 ms, S 10 %. VCA envelope D 930 ms, S 20 %, R 130 ms.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc1.pwm': 4,
          'osc2.level': 5.5,
          'osc2.pitch': 12,
          'vcf.freq': 4.9,
          'vcf.res': 4.5,
          'vcf.kybd': 6,
          'vcf.env': 3.5,
          'env.select': 'vca',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.8,
          'vcfEnv.sustain': 1,
          'vcfEnv.release': 3.8,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 6.2,
          'vcaEnv.sustain': 2,
          'vcaEnv.release': 3.6,
          'vca.level': 2,
        },
        notes: {
          'osc1.pwm':
            'OSC 1 (oscillator 1) plays a square; PWM (pulse width) narrows it for a reedy tone.',
          'vca.level': 'quiet and an octave up, for the buzz of the reed.',
          'vcf.kybd':
            'the VCF (voltage-controlled filter) takes off the harsh top; resonance adds the nasal edge; keyboard tracking keeps high notes bright.',
          'vcf.env':
            'the filter envelope opens the filter on each note and closes fast, a quick bark.',
          'vcaEnv.release':
            'the VCA (voltage-controlled amplifier) envelope sets loudness: a short piano fade. VCA LEVEL +0.6 dB.',
        },
        listen: 'a nasal bark at the start of each note and a fairly quick fade.',
      },
      {
        title: 'The built-in tremolo',
        module: 'fx',
        why: 'Wurlitzers had a tremolo built in: the level of the whole piano pulses, in one speaker. AUTO-PAN with PHASE at 0 does that.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'auto-pan',
          'fx1.auto-pan.spd': 5,
          'fx1.auto-pan.phs': 0,
          'fx1.auto-pan.dep': 45,
        },
        notes: {
          'fx1.type': 'on the FX (effects) page, slot 1 loads the auto-panner.',
          'fx1.auto-pan.spd': 'a quick pulse, the speed of the tremolo.',
          'fx1.auto-pan.phs': 'both sides move together, so the level pulses rather than panning.',
          'fx1.auto-pan.dep': 'how far the level dips each cycle, so how strongly it pulses.',
        },
        listen:
          'the fast throb on held chords. Set PHASE to 180° and it swings between the speakers instead.',
      },
      {
        title: 'Grit',
        module: 'fx',
        why: 'A second amp in slot 2 adds the grit of the piano’s own small speaker.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'rackamp',
          'fx2.rackamp.pre': 5,
          'fx2.rackamp.drv': 3,
          'fx2.rackamp.lvl': 4,
        },
        notes: {
          'fx2.type': 'on the FX page, slot 2 loads the amp model.',
          'fx2.rackamp.pre':
            'gain into the amp, at a medium setting, so it roughens up on louder notes without a full growl.',
          'fx2.rackamp.drv': 'a little power-amp distortion.',
          'fx2.rackamp.lvl': 'output level, lowered to balance the added gain.',
        },
        listen:
          'a slight crunch on the strike. Drop PREAMP to 2 and the tremolo sounds cleaner and politer.',
      },
    ],
    context: {
      'fx1.auto-pan.spd': 'In this sound: the speed of the tremolo.',
      'fx1.auto-pan.dep': 'In this sound: how strongly the level pulses.',
      'fx2.rackamp.pre': 'In this sound: the grit of the piano’s own small amplifier.',
    },
    tweaks: [
      {
        id: 'fx1.auto-pan.spd',
        try: 'Move between 3 and 5',
        hear: 'From a slow throb to a fast flutter.',
      },
      {
        id: 'fx1.auto-pan.dep',
        try: 'Move between 0 and 80',
        hear: 'From a steady piano to a deep, choppy pulse.',
      },
    ],
  },
  {
    id: 'wurli-drive',
    name: 'Overdriven Wurlitzer',
    ref: 'Reed piano pushed through a hot amp until it snarls, doubled by a slap-back echo, for 1970s rock',
    artist: '1970s rock',
    tags: ['keys', 'rock', '70s'],
    level: 3,
    blurb: 'A gritty, snarling Wurlitzer, pushed through a hot amp, with a slap-back echo.',
    how: 'The reedy Wurlitzer tone gets much of its character from its small amplifier breaking up. Here RACKAMP is pushed hard, so the attack snarls and the tail buzzes. A short slap-back delay, the kind heard on rock records of the time, doubles every note.',
    bpm: 120,
    riff: [
      [0, 59, 0.3],
      [0, 62, 0.3],
      [0, 66, 0.3],
      [0.75, 59, 0.3],
      [0.75, 62, 0.3],
      [0.75, 66, 0.3],
      [1.5, 57, 0.3],
      [1.5, 61, 0.3],
      [1.5, 64, 0.3],
      [2.25, 57, 0.6],
      [2.25, 61, 0.6],
      [2.25, 64, 0.6],
      [3, 54, 0.3],
      [3, 57, 0.3],
      [3, 61, 0.3],
    ],
    steps: [
      {
        title: 'A reedy Wurlitzer',
        module: 'osc',
        why: 'This sets up the reedy Wurlitzer tone that the amp will push hard in the next step. ENV 4, VCF envelope D 150 ms, S 10 %. VCA envelope D 930 ms, S 25 %, R 130 ms.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc1.pwm': 3.5,
          'osc2.level': 5,
          'osc2.pitch': 12,
          'vcf.freq': 5,
          'vcf.res': 4,
          'vcf.kybd': 6,
          'vcf.env': 4,
          'env.select': 'vca',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.8,
          'vcfEnv.sustain': 1,
          'vcfEnv.release': 3.8,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 6.2,
          'vcaEnv.sustain': 2.5,
          'vcaEnv.release': 3.6,
          'vca.level': 1,
        },
        notes: {
          'osc1.pwm':
            'OSC 1 (oscillator 1) plays a square; PWM (pulse width) narrows it for a reedy tone.',
          'vca.level': 'quiet and an octave up, for the buzz of the reed.',
          'vcf.kybd':
            'the VCF (voltage-controlled filter) takes off the harsh top; resonance gives a nasal edge; keyboard tracking keeps high notes bright.',
          'vcf.env':
            'the filter envelope opens the filter on each note and closes fast, a bark for the amp to snarl on.',
          'vcaEnv.release':
            'the VCA (voltage-controlled amplifier) envelope gives a short piano fade. VCA LEVEL −1.2 dB.',
        },
        listen: 'a clean, nasal electric piano. It is still polite until the amp goes on.',
      },
      {
        title: 'A hot amp',
        module: 'fx',
        why: 'Pushing the amp hard makes the attack snarl and the tail buzz, the sound of a Wurlitzer’s small amplifier turned up.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'rackamp',
          'fx1.rackamp.pre': 8,
          'fx1.rackamp.pnc': 7,
          'fx1.rackamp.drv': 6,
          'fx1.rackamp.crn': 5,
          'fx1.rackamp.lvl': 3.5,
        },
        notes: {
          'fx1.type': 'on the FX (effects) page, slot 1 loads the amp model.',
          'fx1.rackamp.pre':
            'gain into the amp, and how hard it is pushed. High, so every note breaks up.',
          'fx1.rackamp.pnc': 'midrange distortion that pushes the sound forward.',
          'fx1.rackamp.drv': 'power-amp distortion, adding a thick, saturated layer.',
          'fx1.rackamp.crn':
            'treble distortion, how fizzy the top of the distortion is. Higher gets edgy.',
          'fx1.rackamp.lvl': 'output lowered to balance the gain.',
        },
        listen:
          'the bark turning into a snarl, and a buzzy tail. Drop PREAMP to 4 to hear the clean piano come back.',
      },
      {
        title: 'Slap-back',
        module: 'fx',
        why: 'A slap-back delay, the single quick echo of rock records of the time, doubles every note.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'delay',
          'fx2.delay.tim': 110,
          'fx2.delay.mix': 25,
          'ui.fxPart': 'b',
          'fx2.delay.fbl': 5,
          'fx2.delay.fbr': 5,
        },
        notes: {
          'fx2.type': 'on the FX page, slot 2 loads the stereo delay.',
          'fx2.delay.tim':
            'the gap before the echo. Short, so it thickens rather than repeats. Longer and it becomes a clear echo.',
          'fx2.delay.mix': 'the echo sits below the dry sound.',
          'fx2.delay.fbr': 'almost no feedback, so there is one echo and no trail.',
        },
        listen:
          'a quick double on short stabs. Raise FEEDL and FEEDR to hear it turn into a string of repeats.',
      },
    ],
    context: {
      'fx1.rackamp.pre': 'In this sound: how hard the amp is pushed.',
      'fx1.rackamp.crn': 'In this sound: how fizzy the top of the distortion is.',
      'fx2.delay.tim': 'In this sound: the slap-back. Longer and it becomes a clear echo.',
    },
    tweaks: [
      {
        id: 'fx1.rackamp.pre',
        try: 'Move between 4 and 10',
        hear: 'From a gritty edge to a full, fuzzy snarl.',
      },
      {
        id: 'fx2.delay.tim',
        try: 'Move between 60 and 250 ms',
        hear: 'From a thickening double to a clear rockabilly slap.',
      },
    ],
  },
  {
    id: 'pianet',
    name: 'Hohner Pianet',
    ref: 'A short, woody, plucky electric piano, drier than a Wurlitzer, from 1960s British beat pop',
    artist: '1960s beat pop',
    tags: ['keys', 'pop', '60s'],
    level: 2,
    blurb: 'A short, woody, plucky electric piano, reedier and drier than a Wurlitzer.',
    how: 'The Hohner Pianet made its sound by pulling a reed with a sticky pad, not striking it, so its notes are short and plucky with a woody tone and little sustain. Here the reedy pulse is thinner and brighter than the Wurlitzer’s, the note dies quickly, and there is almost no bark, just a clean pluck.',
    bpm: 126,
    riff: [
      [0, 57, 0.4],
      [0, 60, 0.4],
      [0, 64, 0.4],
      [1, 57, 0.4],
      [1, 60, 0.4],
      [1, 64, 0.4],
      [1.5, 57, 0.4],
      [1.5, 60, 0.4],
      [1.5, 64, 0.4],
      [2, 55, 0.4],
      [2, 59, 0.4],
      [2, 62, 0.4],
      [3, 55, 0.4],
      [3, 59, 0.4],
      [3, 62, 0.4],
      [3.5, 57, 0.4],
      [3.5, 60, 0.4],
      [3.5, 64, 0.4],
    ],
    steps: [
      {
        title: 'A thin, woody reed',
        module: 'osc',
        why: 'A Pianet pulled its reeds with a sticky pad rather than striking them, so its tone is thin, woody and plucky. This step builds that reed. ENV 2.5, VCF envelope A 1 ms, D 130 ms, S 0, R 130 ms.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc1.pwm': 5,
          'vcf.freq': 5.4,
          'vcf.res': 2.5,
          'vcf.kybd': 6,
          'vcf.env': 2.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.6,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3.6,
        },
        notes: {
          'osc1.pwm':
            'OSC 1 (oscillator 1) plays a square; PWM (pulse width) makes it narrow, thinner and woodier than a Wurlitzer.',
          'vcf.freq':
            'the VCF (voltage-controlled filter) is part open, which sets how bright the pluck is.',
          'vcf.kybd':
            'a little resonance for a hint of nasal edge; keyboard tracking keeps higher notes bright.',
          'vcf.env': 'only a small filter strike, so there is almost no bark, just a clean pluck.',
        },
        listen: 'a thin, woody tone. Lower PWM to 0 and it becomes hollow and rounder.',
      },
      {
        title: 'A short pluck',
        module: 'env',
        why: 'The VCA (voltage-controlled amplifier) envelope turns every note into a short pluck with little sustain. VCA envelope A 1 ms: full level at once.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 5.4,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 3.4,
          'vca.level': 2.5,
        },
        notes: {
          'vcaEnv.sustain':
            'the note fades to silence in about half a second, even while held. D is the length of the pluck; longer sounds more like a Wurlitzer.',
          'vcaEnv.release': 'a short release, so notes stop soon after you let go.',
          'vca.level': 'extra output to make up for the short notes.',
        },
        listen:
          'hold a chord and it dies on its own. Play a quick pop riff and the notes should sound clipped and dry.',
      },
      {
        title: 'A small room',
        module: 'fx',
        why: 'Reverb gives the dry pluck a little space, like a small room.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'roomrev',
          'fx1.roomrev.mix': 18,
        },
        notes: {
          'fx1.type': 'on the FX (effects) page, slot 1 loads a room reverb.',
          'fx1.roomrev.mix':
            'mostly dry, so the notes stay short and plucky with just a small tail.',
        },
        listen:
          'the short space after each pluck. More MIX makes it sound further away and less punchy.',
      },
    ],
    context: {
      'vcaEnv.decay':
        'In this sound: the length of the pluck. Longer sounds more like a Wurlitzer.',
      'osc1.pwm': 'In this sound: how thin and woody the reed is.',
      'vcf.freq': 'In this sound: how bright the pluck is.',
    },
    tweaks: [
      {
        id: 'vcaEnv.decay',
        try: 'Move between 4.5 and 6.5',
        hear: 'From a dry, clicky pluck to a longer, ringing note.',
      },
      {
        id: 'osc1.pwm',
        try: 'Move between 2 and 7',
        hear: 'From a round, hollow tone to a thin, buzzy one.',
      },
    ],
  },
  {
    id: 'concert-harp',
    name: 'Concert Harp Arpeggio',
    ref: 'Chords swept upwards over three octaves with every string left ringing: a concert harp glissando',
    artist: 'Orchestral harp',
    tags: ['pluck', 'classical', 'orchestral'],
    level: 2,
    blurb:
      'Each held chord becomes a harp sweeping up three octaves, with every string left ringing under the next.',
    how: 'The arpeggiator plays the held chord upwards over three octaves, one short note per sixteenth. Each note is a pluck: the VCA envelope has no sustain, and its decay and release are long and curved to fall fast at first and then fade slowly, as a plucked string does. Because the DeepMind has twelve voices, a note that has been let go keeps ringing on its own voice while the next ones start, so the sweep builds into a chord, the way harp strings ring on. A hall reverb puts the harp in a concert room.',
    bpm: 71,
    riff: [
      [0, 53, 2.9],
      [0, 57, 2.9],
      [0, 60, 2.9],
      [0, 64, 2.9],
      [3, 50, 2.9],
      [3, 55, 2.9],
      [3, 59, 2.9],
      [3, 62, 2.9],
    ],
    steps: [
      {
        title: 'A warm, plucked string',
        module: 'osc',
        why: 'The raw string: a bright saw tamed by a low filter, with a quick bright edge on each note like a finger leaving the string. ENV 4, VCF envelope A 1 ms, D 210 ms, S 0, R 210 ms.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'vcf.freq': 3.8,
          'vcf.res': 1,
          'vcf.kybd': 10,
          'vcf.env': 4,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 4.2,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 4.2,
        },
        notes: {
          'osc1.pulse':
            'OSC 1 (oscillator 1) plays only its saw, which has every harmonic and so plenty to filter.',
          'vcf.res':
            'the VCF (voltage-controlled filter) is a 4-pole low-pass here, set low so the tone is warm. A touch of resonance.',
          'vcf.kybd':
            'keyboard tracking at full, so the filter follows the notes exactly and the top strings are as clear as the bottom ones.',
          'vcf.env':
            'the filter envelope (attack, decay, sustain, release) opens the filter at each note and closes in about 200 ms.',
        },
        listen:
          'a bright start that turns mellow. The loudness is not shaped yet, so held notes still sustain like an organ.',
      },
      {
        title: 'A note that rings on',
        module: 'env',
        why: 'The VCA envelope turns each note into a plucked string that dies away by itself. VCA envelope A 1 ms: the VCA (voltage-controlled amplifier) sets loudness; an instant attack gives a clean pluck.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 7.3,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 7.3,
          'vca.level': 2.5,
        },
        notes: {
          'vcaEnv.release':
            'no sustain, so every note fades to silence over about two seconds, even with the key held.',
          'vcaEnv.decay':
            'the same long fade after the key is let go. R is how long each string rings once its note ends, and it is what later lets the arpeggio pile up into a chord.',
          'vca.level': 'extra level for the plucks.',
        },
        listen:
          'tap a note and let go. It keeps ringing for a couple of seconds. Set R short and notes stop as soon as you release.',
      },
      {
        title: 'Curve the fade like a string',
        module: 'env',
        why: 'CURVES changes the shape of the fade, so it falls like a plucked string rather than evenly. CURVES on, VCA selected: the A, D, S and R faders now set the shape of each stage of the VCA envelope, not its time. The times you set stay as they were.',
        set: {
          'env.select': 'vca',
          'env.curves': true,
          'vcaEnv.decayCurve': 1.5,
          'vcaEnv.releaseCurve': 1.5,
        },
        notes: {
          'vcaEnv.releaseCurve':
            'below 5 a stage moves fast at first and then slows down. Each note drops quickly after the pluck and then hangs on with a long, quiet tail. At 5 the fade is a straight line and the notes sound bowed.',
        },
        listen:
          'a clear pluck with a soft tail. Move the D curve to 5 and back to hear the note change from bowed to plucked.',
      },
      {
        title: 'Sweep the chord upwards',
        module: 'mode',
        why: 'The arpeggiator plays the held chord upwards, one note at a time, so each chord becomes a harp sweep.',
        set: {
          'arp.on': true,
          'arp.rate': 2,
          'arp.gate': 3,
          'ui.page': 'arp',
          'arp.mode': 'up',
          'arp.octaves': 3,
        },
        notes: {
          'arp.on': 'the arpeggiator plays held notes one after another.',
          'arp.rate':
            'the master tempo, four notes to the beat. Matched to the chord tempo, so each sweep lasts one chord.',
          'arp.gate':
            'each step is short, a single pluck. The ringing comes from the VCA release, not from the gate.',
          'arp.octaves':
            'set in ARP EDIT on the display. Four held notes over three octaves is twelve steps, one full sweep per chord.',
        },
        listen:
          'hold a four-note chord. The notes climb and keep ringing, building a chord on the twelve voices. Watch the voice lamps fill up as each string rings on.',
      },
      {
        title: 'A concert hall',
        module: 'fx',
        why: 'A hall reverb puts the harp in a concert room.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'hallrev',
          'fx1.hallrev.pd': 20,
          'fx1.hallrev.dcy': 2.8,
          'fx1.hallrev.siz': 100,
          'fx1.hallrev.mix': 28,
        },
        notes: {
          'fx1.type': 'on the FX (effects) page, slot 1 loads a hall reverb.',
          'fx1.hallrev.pd':
            'a short gap before the reverb starts, which keeps each pluck clear of the wash.',
          'fx1.hallrev.siz':
            'a medium-long tail in a large space, so the chord blooms after each sweep.',
          'fx1.hallrev.mix': 'how much hall there is round the harp. The plucks stay in front.',
        },
        listen:
          'the chord hanging in the air after a sweep ends. Raise MIX and the harp moves to the back of the hall.',
      },
    ],
    context: {
      'arp.octaves':
        'In this sound: three octaves, so the sweep runs from the held chord to near the top of the harp.',
      'arp.gate':
        'In this sound: a short gate, so each step is a pluck. The ringing comes from the VCA release, not from the gate.',
      'arp.rate':
        'In this sound: matched to the chord tempo, so each sweep lasts exactly one chord.',
      'vcaEnv.release':
        'In this sound: how long each string rings after its step ends. This is what lets the voices pile up into a chord.',
      'vcaEnv.decayCurve':
        'In this sound: a fast-start fall, which gives the pluck. At 5 the fade is a straight line and the notes sound bowed.',
      'vcaEnv.releaseCurve':
        'In this sound: the same shape for the ringing tail after the note is let go.',
      'vcf.kybd':
        'In this sound: at 10 the filter follows the notes exactly, so the top strings are as clear as the bottom ones.',
      'fx1.hallrev.mix': 'In this sound: how much concert hall there is round the harp.',
    },
    tweaks: [
      {
        id: 'vcaEnv.release',
        try: 'Move between 5 and 8.5',
        hear: 'From separate, dry plucks to a sweep that blurs into a shimmering chord.',
      },
      {
        id: 'arp.mode',
        try: 'Set to UP-DOWN',
        hear: 'The harp sweeps up and back down, like a glissando played both ways.',
      },
      {
        id: 'vcf.env',
        try: 'Move between 2 and 6',
        hear: 'From a soft, fingered harp to a bright, almost metallic pluck.',
      },
    ],
  },
  {
    id: 'musette-accordion',
    name: 'Musette Accordion',
    ref: 'Three reeds to a note, beating against each other: the bright accordion of the Parisian bal-musette',
    artist: 'Bal-musette',
    tags: ['keys', 'folk', 'french'],
    level: 2,
    blurb:
      'A bright, reedy accordion whose notes shimmer, because each is played by three reeds tuned slightly apart.',
    how: 'A musette accordion sounds three reeds for every key: one in tune, one a little flat and one a little sharp, and the beating between them is its sound. UNISON-3 does the same thing: three voices on every key, spread by UNISON DETUNE. The reed tone is OSC 1’s sawtooth with OSC 2’s square, its TONE MOD cutting it thinner, through a bright 2-pole filter. Twelve voices in threes still leaves four notes, enough for a waltz of bass, chord and tune.',
    bpm: 168,
    riff: [
      [0, 45, 0.9],
      [0, 76, 1.4],
      [1, 57, 0.5],
      [1, 60, 0.5],
      [1, 64, 0.5],
      [1.5, 77, 0.4],
      [2, 57, 0.5],
      [2, 60, 0.5],
      [2, 64, 0.5],
      [2, 76, 0.9],
      [3, 40, 0.9],
      [3, 74, 1.4],
      [4, 56, 0.5],
      [4, 59, 0.5],
      [4, 62, 0.5],
      [4.5, 72, 0.4],
      [5, 56, 0.5],
      [5, 59, 0.5],
      [5, 62, 0.5],
      [5, 71, 0.9],
    ],
    steps: [
      {
        title: 'A reed tone',
        module: 'osc',
        why: 'The reed tone comes from both oscillators together: a saw and a thinned-out square at the same pitch, for the bright, nasal edge of a metal reed.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'osc2.level': 8,
          'osc2.pitch': 0,
          'osc2.toneMod': 4,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays its bright saw.',
          'osc2.pitch': 'OSC 2 is brought in loud at the same pitch.',
          'osc2.toneMod':
            'OSC 2’s own control. It cuts a gap into each half of its square wave, so the tone gets thinner and buzzier as it rises. It is not pulse-width modulation. Here it sets how thin and nasal the reed is.',
        },
        listen:
          'a bright, buzzy tone (the filter is still wide open). Sweep TONE MOD from 0 to 4 and hear OSC 2 go from hollow to reedy.',
      },
      {
        title: 'A bright 2-pole filter',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is set bright and gentle, leaving in the buzz a reed needs.',
        set: {
          'vcf.twoPole': true,
          'vcf.freq': 6.3,
          'vcf.res': 1.5,
          'vcf.kybd': 5,
        },
        notes: {
          'vcf.twoPole':
            'switches the filter from 4-pole (24 dB per octave, round) to 2-pole (12 dB per octave), a gentler slope that leaves more buzz. Switch it off and the accordion turns into a soft organ.',
          'vcf.freq': 'fairly high, so the tone stays bright but loses its harshest top.',
          'vcf.res': 'a little resonance for a slight edge.',
          'vcf.kybd': 'keyboard tracking, so high notes stay as bright as low ones.',
        },
        listen:
          'a reedy tone that has lost its fizz. Toggle 2 POLE to hear the reeds go soft and back.',
      },
      {
        title: 'Bellows, not hammers',
        module: 'env',
        why: 'An accordion note starts when air pushes the reed, not when a hammer hits it, so the VCA envelope is shaped like bellows. VCA envelope A 36 ms: the VCA (voltage-controlled amplifier) sets loudness. A short attack is the push of the bellows before each note speaks.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 2.2,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 2.8,
          'vca.level': -1,
        },
        notes: {
          'vcaEnv.sustain':
            'with sustain at full, the decay has no effect and notes hold at full level for as long as the key is down.',
          'vcaEnv.release': 'a quick stop when you let go.',
          'vca.level': 'lower to leave room for the stacked voices in the next step.',
        },
        listen:
          'notes that ease in slightly, then stay steady like an organ. Set A to 0 and the start clicks.',
      },
      {
        title: 'Three reeds on every key',
        module: 'mode',
        why: 'A musette accordion sounds three reeds per key, tuned slightly apart, and the beating between them is its sound. UNISON-3 does the same thing with voices.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'uni3',
          'voice.detune': 3.5,
        },
        notes: {
          'voice.mode':
            'set in POLY EDIT on the display. Each key plays three voices, the three reeds. Twelve voices in threes leaves four notes, enough for a waltz of bass, chord and tune.',
          'voice.detune':
            'one voice stays in tune and the other two sit about 17 cents flat and sharp. Lower is a “dry” tuning; higher the wide, wavering French musette.',
        },
        listen:
          'hold one note and hear it beat several times a second. Set DETUNE to 0 and it goes back to a flat, still tone.',
      },
      {
        title: 'A small café room',
        module: 'fx',
        why: 'A small room keeps the accordion close up, like a dance hall rather than a concert hall.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'roomrev',
          'fx1.roomrev.dcy': 0.8,
          'fx1.roomrev.mix': 20,
        },
        notes: {
          'fx1.type': 'on the FX (effects) page, slot 1 loads a room reverb.',
          'fx1.roomrev.dcy': 'a short tail, so the waltz rhythm stays crisp.',
          'fx1.roomrev.mix': 'low, because an accordion sounds best close up.',
        },
        listen:
          'a little space behind staccato chords. Raise MIX and the beating reeds start to smear.',
      },
    ],
    context: {
      'voice.mode':
        'In this sound: UNISON-3 gives every key three voices, the three reeds of a musette. It leaves four notes of polyphony.',
      'voice.detune':
        'In this sound: how far the outer two reeds are tuned from the middle one. Lower is a "dry" tuning, higher the wide, wavering French musette.',
      'osc2.toneMod': 'In this sound: how thin and nasal the reed is.',
      'vcf.twoPole':
        'In this sound: 2-pole keeps the buzz of the reeds. Switch it off and the accordion turns into a soft organ.',
      'vcaEnv.attack': 'In this sound: the short push of the bellows before each note speaks.',
      'fx1.roomrev.mix':
        'In this sound: how much room there is. Keep it low: an accordion sounds best close up.',
    },
    tweaks: [
      {
        id: 'voice.detune',
        try: 'Move between 0 and 6 while a note holds',
        hear: 'From one steady reed (a "dry" tuning) to a wide, fast shimmer.',
      },
      {
        id: 'voice.mode',
        try: 'Set to UNISON-2',
        hear: 'Two reeds instead of three: a slower, simpler beat, like a tango bandoneon.',
      },
      {
        id: 'osc2.toneMod',
        try: 'Move between 0 and 8',
        hear: 'From a round, clarinet-like reed to a thin, buzzy one.',
      },
    ],
  },
  {
    id: 'string-section',
    name: 'Orchestral String Section',
    ref: 'A string section that bows in, its late vibrato moving differently on every note, as film scores use it',
    artist: 'Film-score strings',
    tags: ['strings', 'soundtrack', 'orchestral'],
    level: 3,
    blurb:
      'A warm string section that bows in, with a vibrato that arrives late and moves differently on every note.',
    how: 'UNISON-3 puts three slightly detuned voices on every note, so each note of the chord is already a small group of players. Vibrato comes from LFO 1 with a DELAY TIME, so it grows in only after the bow has settled; each voice has its own LFO 1 running freely, so no two players shake together, and OSC DRIFT keeps their tuning moving slightly. The VCA attack is curved to start slowly, like a bow taking hold of the string. A dimension chorus and then a hall, in a row, give the section size and a room.',
    bpm: 60,
    riff: [
      [0, 50, 3.8],
      [0, 57, 3.8],
      [0, 62, 3.8],
      [0, 69, 3.8],
      [4, 46, 3.8],
      [4, 53, 3.8],
      [4, 62, 3.8],
      [4, 69, 3.8],
    ],
    steps: [
      {
        title: 'Three players on every note',
        module: 'mode',
        why: 'Before any tone shaping, this turns every note into a small group of players.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'uni3',
          'voice.detune': 1.5,
          'voice.drift': 3,
        },
        notes: {
          'voice.mode':
            'set in POLY EDIT on the display. Three voices play each note, which leaves four notes for chords. UNISON-2 allows six-note chords but each note beats more obviously.',
          'voice.detune':
            'the tuning spread inside each group. Small, so it sounds like several players, not out of tune.',
          'voice.drift':
            'a slow random pitch wander on every voice, separately, as real players never hold a pitch perfectly still.',
        },
        listen:
          'hold a note on the default saw and hear a slow, gentle beating. Push DETUNE up to hear it turn sour.',
      },
      {
        title: 'A bowed tone',
        module: 'osc',
        why: 'This builds the bowed tone and fits it into a mix.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'osc2.level': 7,
          'osc2.pitch': 0.08,
          'osc2.toneMod': 3,
          'vcf.freq': 5.6,
          'vcf.res': 1,
          'vcf.kybd': 5,
          'hpf.freq': 1.5,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1)’s saw is the bowed string.',
          'osc2.toneMod':
            'OSC 2 a tenth of a semitone sharp, so it beats slowly against OSC 1 and thickens the sound. TONE MOD thins its square a little.',
          'vcf.kybd':
            'the VCF (voltage-controlled filter) is half open; keyboard tracking keeps high notes clear without the low ones turning harsh.',
          'hpf.freq':
            'the HPF (high-pass filter) acts on the mix of all voices and takes off the very lowest bass, so the bottom does not get heavy.',
        },
        listen: 'a warm, even string tone. Raise FREQ and it gets brighter and more synthetic.',
      },
      {
        title: 'Let the bow brighten the note',
        module: 'env',
        why: 'The filter envelope lets each note brighten as the bow gets going. VCF envelope A 930 ms: the filter envelope (attack, decay, sustain, release) rises slowly, so each note starts slightly dark.',
        set: {
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 6.2,
          'vcfEnv.decay': 7,
          'vcfEnv.sustain': 6,
          'vcfEnv.release': 6.5,
          'vcf.env': 2,
        },
        notes: {
          'vcfEnv.sustain':
            'after the peak it eases back to a steady brightness while the note is held.',
          'vcfEnv.release': 'the tone darkens slowly after release.',
          'vcf.env':
            'only a little, because bowed strings open gently. More ENV gives an obvious synth sweep.',
        },
        listen:
          'a held chord growing a little brighter over the first second. The notes still start at full volume; the next step fixes that.',
      },
      {
        title: 'Bow in, bow out',
        module: 'env',
        why: 'The VCA envelope makes the chords swell in and fade away, as a section bows in and out. VCA envelope A 1000 ms: the VCA (voltage-controlled amplifier) sets loudness; an attack of about a second is how long each chord takes to bow in.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 6.3,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 6.8,
          'vca.level': -2,
        },
        notes: {
          'vcaEnv.sustain':
            'full sustain, so the decay has no effect and notes hold as long as the keys are down.',
          'vcaEnv.release': 'a long release, so chords fade away rather than stopping.',
          'vca.level': 'lower, as the stacked voices add up to a lot of level.',
        },
        listen:
          'chords rising in over a second and fading on release. Short notes barely speak, as with real strings.',
      },
      {
        title: 'Start the swell slowly',
        module: 'env',
        why: 'CURVES changes the shape of the swell so it starts slowly, like a bow taking hold of the string. CURVES on, VCA selected: the A, D, S and R faders now set the shape of each stage, not its time. The attack time stays at about a second.',
        set: {
          'env.select': 'vca',
          'env.curves': true,
          'vcaEnv.attackCurve': 7,
        },
        notes: {
          'vcaEnv.attackCurve':
            'above 5 the attack starts slowly and speeds up. Below 5 each chord jumps in and then eases up, the usual analogue shape.',
        },
        listen:
          'the first part of each swell is quieter than before and the note blooms near the end. Move A to 3 and back to compare.',
      },
      {
        title: 'Late vibrato',
        module: 'lfo',
        why: 'LFO 1 adds vibrato that arrives late, after the bow has settled. An LFO (low-frequency oscillator) is a slow wave used to move another control.',
        set: {
          'osc1.pitchMod': 0.6,
          'lfo1.rate': 6.2,
          'lfo1.delay': 4.3,
          'ui.page': 'lfo1',
          'lfo1.shape': 'sine',
          'lfo1.keySync': 'off',
        },
        notes: {
          'osc1.pitchMod':
            'how far LFO 1 bends the pitch. Small, because strings vibrate by a fraction of a semitone.',
          'lfo1.shape': 'about four smooth wobbles a second.',
          'lfo1.delay': 'holds the vibrato back and then fades it in, so notes start steady.',
          'lfo1.keySync': 'each voice’s LFO runs freely, so no two players shake together.',
        },
        listen:
          'hold a chord and wait about a second for the vibrato to arrive. Set DELAY TIME to 0 and it wobbles from the start.',
      },
      {
        title: 'A dimension chorus',
        module: 'fx',
        why: 'Chorus gives the section more width without an obvious wobble.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'chorus-d',
          'fx1.chorus-d.mix': 40,
        },
        notes: {
          'fx1.type':
            'on the FX (effects) page, slot 1 loads a Dimension-style chorus. Button 2 is on, a gentle stereo spread.',
          'fx1.chorus-d.mix':
            'how much of the chorused sound is heard. Enough to widen the section, not enough to sound like an effect.',
        },
        listen:
          'the strings spreading out across the speakers. Set MIX to 0 and the section narrows back into the centre.',
      },
      {
        title: 'Then a hall',
        module: 'fx',
        why: 'A big hall gives the section a room to play in.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'hallrev',
          'fx2.hallrev.pd': 30,
          'fx2.hallrev.dcy': 3.6,
          'fx2.hallrev.siz': 140,
          'fx2.hallrev.mix': 34,
        },
        notes: {
          'fx2.type':
            'on the FX page, slot 2 loads a hall reverb. The routing is M-1, so the hall gets the chorused strings.',
          'fx2.hallrev.pd': 'a gap before the reverb starts, which keeps the bow-in clear.',
          'fx2.hallrev.siz':
            'a large space with a long tail, how long the hall rings after the section stops.',
          'fx2.hallrev.mix': 'plenty of hall, as film strings are usually recorded in a big room.',
        },
        listen:
          'the tail after you let go of a chord. Shorten DECAY to hear it move to a smaller room.',
      },
    ],
    context: {
      'voice.mode':
        'In this sound: UNISON-3 makes every note a small group of players and leaves four notes for chords. UNISON-2 allows six-note chords but each note beats more obviously.',
      'voice.detune':
        'In this sound: the tuning spread inside each group. Too much and the section sounds out of tune.',
      'voice.drift':
        'In this sound: slow, separate pitch wander on every voice, as real players never hold a pitch perfectly still.',
      'lfo1.delay': 'In this sound: how long a note is held before the vibrato comes in.',
      'osc1.pitchMod':
        'In this sound: the depth of the vibrato. Keep it small; strings vibrate by a fraction of a semitone.',
      'vcaEnv.attackCurve':
        'In this sound: above 5 the swell starts slowly, like a bow. Below 5 each chord jumps in and then eases up.',
      'vcaEnv.attack': 'In this sound: how long each chord takes to bow in.',
      'fx2.hallrev.dcy': 'In this sound: how long the hall rings after the section stops.',
    },
    tweaks: [
      {
        id: 'lfo1.delay',
        try: 'Move between 0 and 6',
        hear: 'From vibrato on every note at once to one that only arrives on long notes.',
      },
      {
        id: 'vcaEnv.attackCurve',
        try: 'Set to 2, then to 9',
        hear: 'A quick, soft start at 2; a slow bow that surges in late at 9.',
      },
      {
        id: 'voice.drift',
        try: 'Move between 0 and 6',
        hear: 'From a perfectly tuned synth section to a looser, more human one.',
      },
    ],
  },
  {
    id: 'motor-vibes',
    name: 'Motor Vibraphone',
    ref: 'Ringing metal bars with a bright mallet strike and the pulse of a vibraphone’s spinning discs',
    artist: 'Jazz vibraphone',
    tags: ['keys', 'jazz', '50s'],
    level: 2,
    blurb:
      'Soft, ringing metal bars with a bright mallet strike and the pulsing tremolo of the vibraphone’s spinning discs.',
    how: 'A vibraphone bar rings mostly at its fundamental, with a bright overtone two octaves up that dies away quickly after the mallet hits. OSC 1’s square through a low filter that follows the keys gives the round fundamental; OSC 2, two octaves up, is the overtone, and a fast VCF envelope lets it through only at the strike. The VCA envelope has no sustain and a long, curved decay. On a real vibraphone a motor spins discs in the resonator tubes, which makes the level pulse: here that is AUTO-PAN with PHASE at 0°, a tremolo, followed by a plate reverb.',
    bpm: 96,
    riff: [
      [0, 60, 1.9],
      [0, 64, 1.9],
      [0, 69, 1.9],
      [0, 71, 1.9],
      [2, 76, 0.9],
      [3, 74, 0.4],
      [3.5, 72, 0.4],
      [4, 62, 1.9],
      [4, 65, 1.9],
      [4, 69, 1.9],
      [4, 72, 1.9],
      [6, 77, 0.9],
      [7, 76, 0.9],
    ],
    steps: [
      {
        title: 'A round fundamental',
        module: 'osc',
        why: 'A vibraphone bar rings mostly at its fundamental, so this starts with a nearly pure tone.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'vcf.freq': 3.3,
          'vcf.res': 0,
          'vcf.kybd': 10,
        },
        notes: {
          'osc1.pulse':
            'OSC 1 (oscillator 1) plays a square, which has only odd harmonics and is easy to filter smooth.',
          'vcf.res':
            'the VCF (voltage-controlled filter) is 4-pole and low, so the square’s upper harmonics are filtered away.',
          'vcf.kybd':
            'keyboard tracking at full, so the filter follows each note and every bar keeps the same round colour.',
        },
        listen:
          'a soft, round tone close to a sine, like a flute or an organ stop. It sustains while held for now.',
      },
      {
        title: 'The overtone two octaves up',
        module: 'osc',
        why: 'This adds the vibraphone bar’s bright overtone two octaves up.',
        set: {
          'osc2.level': 9,
          'ui.page': 'osc',
          'osc2.range': '4',
          'osc2.pitch': 12,
        },
        notes: {
          'osc2.level': 'OSC 2 comes in loud.',
          'osc2.pitch':
            'set in OSC EDIT on the display. 4’ is an octave above the default 8’, and PITCH adds another octave, so OSC 2 sits two octaves above OSC 1, where a vibraphone’s brightest overtone sits. Other settings give a different metal.',
        },
        listen:
          'very little change yet. The filter is set low, so most of the overtone is filtered away. The next step lets it through on each strike.',
      },
      {
        title: 'The mallet strike',
        module: 'filter',
        why: 'The filter envelope is the mallet: it opens the filter for a moment at each strike. VCF envelope A 1 ms, D 330 ms, S 0, R 330 ms.',
        set: {
          'vcf.env': 4,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 4.8,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 4.8,
        },
        notes: {
          'vcf.env': 'how far the VCF envelope opens the filter on each note.',
          'vcfEnv.release':
            'the envelope (attack, decay, sustain, release) jumps up at once and closes in about a third of a second. D is how long the bright strike lasts before only the round tone is left.',
        },
        listen:
          'a bright metallic ping at the start of each note, then the pure tone underneath. Set ENV to 0 and the mallet disappears.',
      },
      {
        title: 'A long, ringing bar',
        module: 'env',
        why: 'The VCA envelope makes each bar ring and fade, as a struck bar does. VCA envelope A 1 ms, S 0 %.',
        set: {
          'env.select': 'vca',
          'env.curves': true,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 8,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 5.8,
          'vcaEnv.decayCurve': 3.5,
          'vcaEnv.releaseCurve': 3,
        },
        notes: {
          'vcaEnv.sustain':
            'the VCA (voltage-controlled amplifier) sets loudness. An instant attack and no sustain, so the note always fades.',
          'vcaEnv.decayCurve': 'how long each bar rings while the key is held.',
          'vcaEnv.release':
            'a medium release after the key is let go, as when the damper pedal is let up.',
          'vcaEnv.releaseCurve':
            'with CURVES the faders set the shape of each stage. Below 5 a stage falls fast at first and then slows, so the strike is loud and the ring long and soft.',
        },
        listen: 'a clear hit that settles into a long, quiet ring.',
      },
      {
        title: 'Switch the motor on',
        module: 'fx',
        why: 'On a real vibraphone a motor spins discs in the resonator tubes, which makes the level pulse. AUTO-PAN with PHASE at 0 does that.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'auto-pan',
          'fx1.auto-pan.spd': 4,
          'fx1.auto-pan.phs': 0,
          'fx1.auto-pan.wav': -50,
          'fx1.auto-pan.dep': 45,
        },
        notes: {
          'fx1.type': 'on the FX (effects) page, slot 1 loads the auto-panner.',
          'fx1.auto-pan.spd':
            'the motor speed, at a medium setting. Slower is a gentle pulse, faster a nervous flutter.',
          'fx1.auto-pan.phs':
            'both sides move together, so it is a tremolo. At 180° the bars swing from speaker to speaker instead.',
          'fx1.auto-pan.wav': 'a smooth triangle shape, so the pulse is soft.',
          'fx1.auto-pan.dep': 'how deep the pulse is.',
        },
        listen: 'the throb on a held chord, carrying on through the long ring.',
      },
      {
        title: 'A plate reverb after it',
        module: 'fx',
        why: 'A plate reverb after the tremolo spreads the bars across the speakers.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'platerev',
          'fx2.platerev.dcy': 2.2,
          'fx2.platerev.mix': 25,
        },
        notes: {
          'fx2.type':
            'on the FX page, slot 2 loads a plate reverb. The routing is M-1, so the reverb follows the tremolo.',
          'fx2.platerev.mix': 'a medium tail behind the dry bars.',
        },
        listen: 'the pulsing ring spreading into a smooth tail after you let go.',
      },
    ],
    context: {
      'osc2.pitch':
        'In this sound: with OSC2 RANGE at 4’, +12 puts the overtone two octaves up. Other settings give a different metal.',
      'vcfEnv.decay':
        'In this sound: how long the bright strike lasts before only the round tone is left.',
      'vcaEnv.decay': 'In this sound: how long each bar rings while the key is held.',
      'vcaEnv.decayCurve':
        'In this sound: a fast-start fall, so the strike is loud and the ring is long and soft.',
      'fx1.auto-pan.spd':
        'In this sound: the motor speed. Slower is a gentle pulse, faster a nervous flutter.',
      'fx1.auto-pan.phs':
        'In this sound: at 0° it is a tremolo. At 180° the bars swing from speaker to speaker instead.',
      'fx1.auto-pan.dep': 'In this sound: how deep the pulse is.',
    },
    tweaks: [
      {
        id: 'fx1.auto-pan.spd',
        try: 'Move between 1.5 and 5',
        hear: 'From a slow, dreamy pulse to the quick shimmer of a fast motor.',
      },
      {
        id: 'fx1.auto-pan.dep',
        try: 'Set to 0',
        hear: 'The motor switched off: plain ringing bars, closer to a glockenspiel.',
      },
      {
        id: 'vcf.env',
        try: 'Move between 2 and 6',
        hear: 'From soft yarn mallets to hard, bright ones.',
      },
    ],
  },
  {
    id: 'backwards-piano',
    name: 'Backwards Tape Piano',
    ref: 'Piano-like chords that rise out of nothing, brighten and stop dead, as if the tape ran backwards',
    artist: '1960s psychedelia',
    tags: ['keys', 'psychedelic', '60s'],
    level: 3,
    blurb:
      'Piano-like chords that rise out of nothing, grow brighter and stop dead, as if the tape were running backwards.',
    how: 'A piano note is loud and bright at the strike and fades slowly; played backwards it swells up, gets brighter and then stops at the moment of the strike. The DeepMind’s envelope curves can draw that. The VCA and VCF envelopes both get a long attack curved to start slowly and speed up at the end, then a very short decay to nothing, so each chord grows, brightens and cuts off. A little OSC DRIFT and a slow chorus add the wobble of tape, and a small plate catches the cut.',
    bpm: 60,
    riff: [
      [0, 57, 1.9],
      [0, 60, 1.9],
      [0, 64, 1.9],
      [2, 55, 1.9],
      [2, 59, 1.9],
      [2, 62, 1.9],
      [4, 53, 1.9],
      [4, 57, 1.9],
      [4, 60, 1.9],
      [4, 65, 1.9],
      [6, 52, 1.9],
      [6, 56, 1.9],
      [6, 59, 1.9],
      [6, 64, 1.9],
    ],
    steps: [
      {
        title: 'A piano-like tone',
        module: 'osc',
        why: 'This sets up a piano-like tone to play backwards.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'osc2.level': 6,
          'osc2.pitch': 12,
          'osc2.toneMod': 2,
          'vcf.freq': 3.6,
          'vcf.kybd': 6,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1) plays its bright saw.',
          'osc2.pitch': 'OSC 2 an octave up and quieter, adding brightness above the root.',
          'osc2.toneMod': 'cuts a small gap into OSC 2’s square, thinning it a little.',
          'vcf.kybd':
            'the VCF (voltage-controlled filter) is part closed, taking the buzz off; keyboard tracking keeps high notes brighter.',
        },
        listen:
          'a warm, slightly muffled tone. It still starts and stops like an organ; the next steps turn it round.',
      },
      {
        title: 'Swell in, then stop',
        module: 'env',
        why: 'A piano note is loudest at the strike and fades; backwards, it swells up and stops dead. The VCA envelope draws that. VCA envelope A 1.2 s: the VCA (voltage-controlled amplifier) sets loudness. The long attack is the backwards swell; match it to the length of the chords.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 6.5,
          'vcaEnv.decay': 3,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 3,
          'vca.level': 1.8,
        },
        notes: {
          'vcaEnv.release':
            'once at the top the note drops to nothing almost at once, even with the keys held.',
          'vcaEnv.decay': 'a short release, so letting go early cuts the swell off too.',
          'vca.level': 'a little extra level.',
        },
        listen:
          'chords rising over a second and then stopping. The rise is still even, so it sounds more like a pad than tape for now.',
      },
      {
        title: 'Make the swell start slowly',
        module: 'env',
        why: 'CURVES shapes the swell so it creeps in and surges at the end, the shape of a piano fade turned round. CURVES on, VCA selected: the faders now set the shape of each VCA envelope stage, not its time.',
        set: {
          'env.select': 'vca',
          'env.curves': true,
          'vcaEnv.attackCurve': 8,
        },
        notes: {
          'vcaEnv.attackCurve':
            'above 5 the attack starts slowly and speeds up. At 8 the swell is quiet for most of its time and surges at the end. At 5 it rises evenly and sounds like a plain pad.',
        },
        listen:
          'the chord hanging back and then rushing up just before it cuts. Compare with A at 5.',
      },
      {
        title: 'Brighten on the way up',
        module: 'filter',
        why: 'The VCF envelope gets the same shape, so the chord gets brighter as it grows, because a piano is brightest at the strike. VCF envelope A 1.2 s, D 73 ms, S 0, R 73 ms.',
        set: {
          'env.select': 'vcf',
          'env.curves': true,
          'vcfEnv.attack': 6.5,
          'vcfEnv.decay': 3,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3,
          'vcf.env': 5.5,
          'vcfEnv.attackCurve': 8,
        },
        notes: {
          'vcfEnv.release':
            'the same times as the VCA envelope, so the brightness peaks exactly at the cut.',
          'vcfEnv.attackCurve':
            'with VCF selected, the brightness follows the same late surge as the loudness.',
          'vcf.env':
            'how far the filter opens by the end of the swell, and so how much brighter the chord gets as it reaches the cut.',
        },
        listen:
          'a dull start that opens into a bright top just before the stop. Set ENV to 0 and it swells without brightening.',
      },
      {
        title: 'Tape wobble',
        module: 'osc',
        why: 'A little drift adds the unsteady pitch of old tape.',
        set: {
          'ui.page': 'poly',
          'voice.drift': 2.5,
        },
        notes: {
          'voice.drift':
            'set in POLY EDIT on the display. Each voice wanders slightly in pitch on its own, like an old analogue synth or a tape machine not quite at speed.',
        },
        listen:
          'held chords going slightly out of tune with themselves. Too much and it sounds like a warped record.',
      },
      {
        title: 'A slow chorus',
        module: 'fx',
        why: 'The chorus adds the slow wow of a tape machine.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'chorus',
          'fx1.chorus.spd': 0.4,
          'fx1.chorus.mix': 30,
        },
        notes: {
          'fx1.type': 'on the FX (effects) page, slot 1 loads the stereo chorus.',
          'fx1.chorus.spd': 'slow, so the pitch sways gently rather than warbling.',
          'fx1.chorus.mix': 'enough to hear the movement without it becoming an obvious effect.',
        },
        listen: 'a slow sway in pitch and width on each swell. Set MIX to 0 to hear it go steady.',
      },
      {
        title: 'A small plate',
        module: 'fx',
        why: 'A short plate reverb catches the moment each chord stops.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'platerev',
          'fx2.platerev.dcy': 1.6,
          'fx2.platerev.mix': 20,
        },
        notes: {
          'fx2.type': 'on the FX page, slot 2 loads a plate reverb.',
          'fx2.platerev.dcy': 'a short tail.',
          'fx2.platerev.mix':
            'how much of the cut rings on. Keep it low or the stop turns into a fade.',
        },
        listen: 'a brief shimmer right after each cut. Raise MIX and the sudden stop softens.',
      },
    ],
    context: {
      'vcaEnv.attack':
        'In this sound: how long each backwards swell lasts. Match it to the length of the chords.',
      'vcaEnv.attackCurve':
        'In this sound: at 8 the swell is quiet for most of its time and surges at the end. At 5 it rises evenly and sounds like a plain pad.',
      'vcaEnv.decay': 'In this sound: very short, so the chord stops dead at the top of the swell.',
      'vcfEnv.attackCurve':
        'In this sound: the brightness follows the same late surge as the loudness.',
      'vcf.env': 'In this sound: how much brighter the chord gets as it reaches the cut.',
      'voice.drift': 'In this sound: the unsteady pitch of old tape.',
      'fx2.platerev.mix':
        'In this sound: how much of the cut rings on. Keep it low or the stop turns into a fade.',
    },
    tweaks: [
      {
        id: 'vcaEnv.attackCurve',
        try: 'Move between 5 and 10',
        hear: 'From an even swell to one that stays almost silent and then leaps up.',
      },
      {
        id: 'vcaEnv.decay',
        try: 'Raise to 6',
        hear: 'The chord no longer stops dead: it swells in and dies away, like a bowed piano.',
      },
      {
        id: 'fx2.platerev.mix',
        try: 'Raise to 50',
        hear: 'Every stop leaves a wash behind it, and the backwards effect gets softer.',
      },
    ],
  },
  {
    id: 'kalimba',
    name: 'Kalimba',
    ref: 'Short, woody tines that flick into tune and ripple over a soft echo, like an African thumb piano',
    artist: 'African thumb piano',
    tags: ['pluck', 'world', 'acoustic'],
    level: 2,
    blurb:
      'Short, woody, bell-like notes with a tiny pitch flick at the start, rippling over a soft echo.',
    how: 'A kalimba is a set of metal tines plucked by the thumbs over a wooden box. OSC 1’s square through a low filter gives the woody body; OSC 2, set two octaves up and a little flat, adds the tine’s out-of-tune metallic overtone, which a fast VCF envelope lets through only at the pluck. The MOD envelope sends a short blip to the pitch of both oscillators, so every note starts a fraction sharp and drops into tune, as a flicked tine does. A quiet ping-pong delay and a small room let the notes ripple.',
    bpm: 100,
    riff: [
      [0, 48, 0.9],
      [0, 72, 0.5],
      [0.5, 67, 0.5],
      [1, 76, 0.5],
      [1.5, 64, 0.5],
      [2, 55, 0.9],
      [2, 74, 0.5],
      [2.5, 67, 0.5],
      [3, 79, 0.5],
      [3.5, 69, 0.5],
    ],
    steps: [
      {
        title: 'A woody body',
        module: 'osc',
        why: 'A kalimba is metal tines over a wooden box. This first step builds the woody body.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'vcf.freq': 3.6,
          'vcf.res': 1,
          'vcf.kybd': 10,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays a hollow square.',
          'vcf.res':
            'the VCF (voltage-controlled filter) is 4-pole and set low, leaving a soft, hollow tone. A touch of resonance.',
          'vcf.kybd':
            'keyboard tracking at full, so every note keeps the same colour up the keyboard.',
        },
        listen: 'a soft, dull tone like a muted flute. It sustains while held for now.',
      },
      {
        title: 'A metal overtone, slightly off',
        module: 'osc',
        why: 'This adds the tine’s metallic overtone, slightly out of tune with the body.',
        set: {
          'osc2.level': 9,
          'ui.page': 'osc',
          'osc2.range': '4',
          'osc2.pitch': 11.6,
          'osc2.toneMod': 3,
        },
        notes: {
          'osc2.level': 'OSC 2 comes in loud.',
          'osc2.pitch':
            'set in OSC EDIT on the display. 4’ is an octave up and PITCH adds just under another octave, so OSC 2 is nearly two octaves up. The small miss gives the tine its slightly clashing metal.',
          'osc2.toneMod': 'cuts a gap into OSC 2’s square, making it thinner and brighter.',
        },
        listen:
          'a faint shimmer on top of the body. Most of it is filtered out until the next step opens the filter at the pluck.',
      },
      {
        title: 'The pluck',
        module: 'filter',
        why: 'The filter envelope is the pluck: it opens the filter only for the first moment of each note. VCF envelope A 1 ms, D 150 ms, S 0, R 150 ms.',
        set: {
          'vcf.env': 4,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.8,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3.8,
        },
        notes: {
          'vcf.env': 'how far the VCF envelope opens the filter on each note.',
          'vcfEnv.release':
            'the envelope (attack, decay, sustain, release) jumps up at once and closes in 150 ms. D is how long the metal overtone lasts.',
        },
        listen:
          'a bright, metallic tick at the start of each note, then the woody body. Lengthen D and the tine rings more like a bell.',
      },
      {
        title: 'A short ring',
        module: 'env',
        why: 'The VCA envelope makes each note a short ring that fades by itself. VCA envelope A 1 ms, S 0 %. CURVES on, D and R curves 1 (fast start)',
        set: {
          'env.select': 'vca',
          'env.curves': true,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 6.4,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 6,
          'vcaEnv.decayCurve': 1,
          'vcaEnv.releaseCurve': 1,
        },
        notes: {
          'vcaEnv.sustain':
            'the VCA (voltage-controlled amplifier) sets loudness. Instant start, no sustain.',
          'vcaEnv.release':
            'the note fades over about a second while held, and for most of a second after release.',
          'vcaEnv.releaseCurve':
            'with CURVES the faders set the shape of each stage. Well below 5, the note falls fast at first and then rings on quietly, so each pluck is short but leaves a soft tail.',
        },
        listen: 'a quick pluck with a faint ring behind it.',
      },
      {
        title: 'A flick of pitch',
        module: 'mod',
        why: 'The MOD envelope bends the pitch at the start of each note, as a flicked tine starts slightly sharp. MOD envelope A 1 ms, D 73 ms, S 0, R 73 ms.',
        set: {
          'ui.page': 'osc',
          'osc1.pmSrc': 'modEnv',
          'osc1.pmMode': 'both',
          'osc1.pitchMod': 1.1,
          'env.select': 'mod',
          'env.curves': false,
          'modEnv.attack': 0,
          'modEnv.decay': 3,
          'modEnv.sustain': 0,
          'modEnv.release': 3,
        },
        notes: {
          'osc1.pmMode':
            'in OSC EDIT, OSC 1’s PITCH MOD fader now takes the MOD envelope instead of LFO 1, and moves both oscillators, so the body and overtone bend together.',
          'modEnv.release': 'a very short blip. D is how fast the flick drops back into tune.',
          'osc1.pitchMod':
            'the size of the flick. A little is a tine; a lot turns each note into a “boing”.',
        },
        listen: 'a tiny pitch drop on each pluck. Push PITCH MOD to 4 to hear it exaggerated.',
      },
      {
        title: 'A rippling echo',
        module: 'fx',
        why: 'A quiet ping-pong delay lets the notes ripple from side to side.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'delay',
          'fx1.delay.tim': 450,
          'fx1.delay.mod': 'P-P',
          'fx1.delay.mix': 22,
        },
        notes: {
          'fx1.type': 'on the FX (effects) page, slot 1 loads the stereo delay.',
          'fx1.delay.tim':
            'a dotted eighth at 100 BPM, so the echoes fall between the played notes.',
          'fx1.delay.mod': 'ping-pong, the echoes bounce from left to right.',
          'fx1.delay.mix':
            'how loud the rippling echoes are. Quiet, so they sit behind the plucks.',
        },
        listen: 'play a simple pattern and hear the echoes fill the gaps across the speakers.',
      },
      {
        title: 'A small room',
        module: 'fx',
        why: 'Room reverb stands in for the wooden box the tines sit on.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'roomrev',
          'fx2.roomrev.mix': 18,
        },
        notes: {
          'fx2.type': 'on the FX page, slot 2 loads a room reverb.',
          'fx2.roomrev.mix': 'low, so the plucks stay close and clear.',
        },
        listen:
          'a short space behind each note. Set MIX to 0 and the kalimba sounds drier and more synthetic.',
      },
    ],
    context: {
      'osc1.pmSrc':
        'In this sound: MOD ENV, so the pitch flick happens once at the start of each note.',
      'osc1.pitchMod':
        'In this sound: the size of the flick. A little is a tine; a lot turns each note into a "boing".',
      'modEnv.decay': 'In this sound: how fast the flick drops back into tune.',
      'osc2.pitch':
        'In this sound: just under two octaves up, which gives the tine its slightly clashing metal.',
      'vcfEnv.decay': 'In this sound: how long the metal overtone lasts.',
      'vcaEnv.decayCurve':
        'In this sound: a fast-start fall, so each pluck is short but leaves a soft tail.',
      'fx1.delay.mix': 'In this sound: how loud the rippling echoes are.',
    },
    tweaks: [
      {
        id: 'osc1.pitchMod',
        try: 'Move between 0 and 3',
        hear: 'From a still, bell-like note to a springy "doink".',
      },
      {
        id: 'osc2.pitch',
        try: 'Set to 12',
        hear: 'The overtone falls exactly two octaves up: cleaner, more like a music box.',
      },
      {
        id: 'vcaEnv.decay',
        try: 'Move between 5 and 7.5',
        hear: 'From a dry, woody click to a long, ringing tine.',
      },
    ],
  },
  {
    id: 'nylon-guitar',
    name: 'Nylon-String Guitar',
    ref: 'Warm fingerpicked notes whose strings ring on under each other, a synth nylon-string guitar',
    artist: 'Classical guitar',
    tags: ['pluck', 'classical', 'acoustic'],
    level: 2,
    blurb: 'A warm, fingerpicked guitar whose strings ring on under each other and fade slowly.',
    how: 'A plucked nylon string starts with a soft, bright edge and settles quickly into a round, warm tone that dies away over a few seconds. OSC 1’s sawtooth through a low 4-pole filter gives the warmth, and a short VCF envelope adds the edge of the fingertip. The VCA envelope has no sustain; its decay and release are curved to fall fast and then hang on, so a string that has been let go keeps ringing, as on a guitar. Twelve voices let a whole broken chord ring together, and a small room gives the body of the guitar a space.',
    bpm: 84,
    riff: [
      [0, 45, 1.9],
      [0.5, 57, 0.5],
      [1, 60, 0.5],
      [1.5, 64, 0.5],
      [2, 69, 0.5],
      [2.5, 64, 0.5],
      [3, 60, 0.5],
      [3.5, 57, 0.5],
      [4, 41, 1.9],
      [4.5, 57, 0.5],
      [5, 60, 0.5],
      [5.5, 65, 0.5],
      [6, 69, 0.5],
      [6.5, 65, 0.5],
      [7, 64, 0.5],
      [7.5, 60, 0.5],
    ],
    steps: [
      {
        title: 'A warm string',
        module: 'osc',
        why: 'The warm body of a nylon string: a saw with most of its brightness filtered off.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'vcf.freq': 3.9,
          'vcf.res': 0.5,
          'vcf.kybd': 7,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays its saw, rich in harmonics, as raw material.',
          'vcf.freq':
            'the VCF (voltage-controlled filter) is a 4-pole low-pass set low. This is the warmth of the string; raise it for a brighter, steel-string tone.',
          'vcf.res': 'almost no resonance, so the tone stays round rather than nasal.',
          'vcf.kybd':
            'keyboard tracking opens the filter more for higher notes, keeping the top strings as clear as the bass strings without making the bass harsh.',
        },
        listen:
          'a soft, round tone. It still sustains like an organ; the next steps make it a pluck.',
      },
      {
        title: 'The fingertip',
        module: 'filter',
        why: 'The filter envelope adds the soft, bright edge of the fingertip at the start of each note. VCF envelope A 1 ms, D 240 ms, S 0, R 240 ms.',
        set: {
          'vcf.env': 3.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 4.4,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 4.4,
        },
        notes: {
          'vcf.env':
            'how far the VCF envelope opens the filter on each note. This is how much fingertip there is. Higher is closer to a steel string or a pick.',
          'vcfEnv.release':
            'the envelope (attack, decay, sustain, release) jumps up at once, then closes over about a quarter of a second, so the string turns round and soft.',
        },
        listen:
          'a slight brightness on the front of each note, gone quickly. Set ENV to 0 and the notes sound muffled and flat.',
      },
      {
        title: 'A string that rings on',
        module: 'env',
        why: 'The VCA envelope makes each note die away by itself, and keep ringing after the next note starts. VCA envelope A 1 ms, S 0 %.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 7,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 6.8,
          'vca.level': 4,
        },
        notes: {
          'vcaEnv.sustain':
            'the VCA (voltage-controlled amplifier) sets loudness. An instant start and no sustain, so held notes fade.',
          'vcaEnv.decay': 'the fade while the key is down.',
          'vcaEnv.release':
            'how long a string rings after its note ends. This is what lets a broken chord ring together across the twelve voices.',
          'vca.level': 'extra level to make up for the quick fades.',
        },
        listen:
          'pick out a chord one note at a time, letting each key go. The notes overlap and build up, as on a guitar.',
      },
      {
        title: 'Curve the fade',
        module: 'env',
        why: 'CURVES shapes the fade so it drops quickly after the pluck and then hangs on quietly, as a real string dies away. CURVES on, VCA selected: the A, D, S and R faders now set the shape of each VCA envelope stage, not its time.',
        set: {
          'env.select': 'vca',
          'env.curves': true,
          'vcaEnv.decayCurve': 1,
          'vcaEnv.releaseCurve': 1.5,
        },
        notes: {
          'vcaEnv.releaseCurve':
            'well below 5, the level falls fast at first and then slows down, both while the key is held and after it is let go. At 5 the fade is a straight line and sounds like a synth.',
        },
        listen:
          'a clear pluck with a long, quiet tail. Move the D curve to 5 and the notes swell out evenly, more like a keyboard pad.',
      },
      {
        title: 'A small room',
        module: 'fx',
        why: 'Room reverb gives the guitar a space, like one played in a quiet room.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'roomrev',
          'fx1.roomrev.dcy': 1.2,
          'fx1.roomrev.mix': 20,
        },
        notes: {
          'fx1.type': 'on the FX (effects) page, slot 1 loads a room reverb.',
          'fx1.roomrev.dcy': 'a short tail.',
          'fx1.roomrev.mix': 'low, so the plucks stay close and clear.',
        },
        listen: 'a little air round the notes. More MIX pushes the guitar away from you.',
      },
    ],
    context: {
      'vcaEnv.decayCurve':
        'In this sound: a fast-start fall, so each note has a clear pluck and a long, quiet tail.',
      'vcaEnv.releaseCurve':
        'In this sound: the same shape for the part of the note after it is let go.',
      'vcaEnv.release':
        'In this sound: how long a string rings after its note ends. This is what lets the broken chord ring together.',
      'vcf.env':
        'In this sound: how much fingertip there is. Higher is closer to a steel string or a pick.',
      'vcf.freq':
        'In this sound: the warmth of the string. Raise it for a brighter, steel-string tone.',
      'vcf.kybd': 'In this sound: keeps the top strings as clear as the bass strings.',
    },
    tweaks: [
      {
        id: 'vcaEnv.decayCurve',
        try: 'Move between 0 and 6',
        hear: 'From a natural, fast-falling pluck to an even fade that sounds electronic.',
      },
      {
        id: 'vcf.env',
        try: 'Move between 1 and 6',
        hear: 'From a soft thumb to a bright, picked string.',
      },
      {
        id: 'vcf.twoPole',
        try: 'Switch 2 POLE on',
        hear: 'More of the string’s buzz comes through: closer to a steel-string guitar.',
      },
    ],
  },
  {
    id: 'cimbalom',
    name: 'Hammered Cimbalom',
    ref: 'Bright hammered strings in shimmering courses that overlap in a fast run, as on a Hungarian cimbalom',
    artist: 'Hungarian folk',
    tags: ['pluck', 'folk', 'hungarian'],
    level: 2,
    blurb:
      'Bright, hammered metal strings with a slight shimmer, ringing on and overlapping in a fast run.',
    how: 'A cimbalom has several strings for every note, struck together by a small hammer, so each note starts with a bright, metallic tap and rings on with a shimmer where the strings are not quite in tune with each other. UNISON-3 gives three voices to every key, tuned slightly apart by UNISON DETUNE: the strings of one course. A bright 2-pole filter keeps the metal in, a fast VCF envelope makes the hammer, and a long, curved decay and release let notes ring over each other, as a cimbalom played without its damper does.',
    bpm: 132,
    riff: [
      [0, 57, 0.4],
      [0.5, 60, 0.4],
      [1, 64, 0.4],
      [1.5, 68, 0.4],
      [2, 69, 0.4],
      [2.5, 68, 0.4],
      [3, 64, 0.4],
      [3.5, 60, 0.4],
      [4, 62, 0.4],
      [4.5, 65, 0.4],
      [5, 69, 0.4],
      [5.5, 72, 0.4],
      [6, 71, 0.9],
      [7, 68, 0.9],
    ],
    steps: [
      {
        title: 'Three strings on every note',
        module: 'mode',
        why: 'A cimbalom strikes several strings for each note, not quite in tune with each other. UNISON-3 does the same with voices.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'uni3',
          'voice.detune': 1.2,
        },
        notes: {
          'voice.mode':
            'set in POLY EDIT on the display. Each key plays three voices, the strings of one course. It leaves four notes of polyphony, and older ringing notes are taken over by new ones.',
          'voice.detune':
            'how far apart the strings of a course are tuned. A little is a well-kept instrument; more is a bar-room one.',
        },
        listen:
          'a slight shimmer on held notes of the default saw. Set DETUNE to 0 and the shimmer stops.',
      },
      {
        title: 'A bright, metallic string',
        module: 'osc',
        why: 'This builds a bright, metallic string tone.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'osc2.level': 7.5,
          'osc2.pitch': 12,
          'osc2.toneMod': 3,
          'vcf.twoPole': true,
          'vcf.freq': 4.8,
          'vcf.res': 1,
          'vcf.kybd': 7,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1) plays its saw.',
          'osc2.toneMod':
            'OSC 2 an octave up adds the bright ring of the metal strings; TONE MOD thins its square a little.',
          'vcf.twoPole':
            'the VCF (voltage-controlled filter) switches from 4-pole (24 dB per octave) to 2-pole (12 dB per octave). The gentler slope leaves the metallic upper harmonics in.',
          'vcf.kybd':
            'fairly low cutoff with a touch of resonance; keyboard tracking keeps higher notes bright.',
        },
        listen: 'a bright, slightly jangly tone. Switch 2 POLE off to hear the metal go dull.',
      },
      {
        title: 'The hammer',
        module: 'filter',
        why: 'The filter envelope is the hammer: every note starts with a bright tap and then settles. VCF envelope A 1 ms, D 180 ms, S 0, R 180 ms.',
        set: {
          'vcf.env': 5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 4,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 4,
        },
        notes: {
          'vcf.env':
            'how far the VCF envelope opens the filter on each note, and so how hard the hammer strikes.',
          'vcfEnv.release':
            'the envelope (attack, decay, sustain, release) opens the filter at once and closes in under a fifth of a second.',
        },
        listen:
          'a sharp, metallic tap on each note. Play a fast run and the taps should cut through. Lower ENV for a softer hammer.',
      },
      {
        title: 'No damper',
        module: 'env',
        why: 'A cimbalom is often played without its damper, so notes ring over each other. The VCA envelope does the same. VCA envelope A 1 ms, S 0 %. CURVES on, D and R curves 1.2 (fast start)',
        set: {
          'env.select': 'vca',
          'env.curves': true,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 7.8,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 7.8,
          'vcaEnv.decayCurve': 1.2,
          'vcaEnv.releaseCurve': 1.2,
        },
        notes: {
          'vcaEnv.sustain':
            'the VCA (voltage-controlled amplifier) sets loudness. Instant start, no sustain, so every note fades.',
          'vcaEnv.release':
            'a long fade whether the key is held or not. R is the missing damper; lower it to stop notes as soon as they are let go.',
          'vcaEnv.releaseCurve':
            'with CURVES the faders set the shape of each stage. Well below 5, the level falls fast after the tap and then hangs on softly.',
        },
        listen: 'a fast run blurring into a chord as the notes ring on.',
      },
      {
        title: 'A chamber',
        module: 'fx',
        why: 'Chamber reverb gives the cimbalom a room.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'chamberrev',
          'fx1.chamberrev.dcy': 1.8,
          'fx1.chamberrev.mix': 24,
        },
        notes: {
          'fx1.type':
            'on the FX (effects) page, slot 1 loads a chamber reverb, a mid-sized, fairly smooth space.',
          'fx1.chamberrev.dcy': 'a medium tail.',
          'fx1.chamberrev.mix': 'the strings stay in front with the room behind.',
        },
        listen:
          'the ringing notes spreading into the room. Raise MIX and fast runs start to wash together.',
      },
    ],
    context: {
      'voice.mode':
        'In this sound: UNISON-3 gives each key three voices, the strings of one course. It leaves four notes of polyphony, and older ringing notes are taken over by new ones.',
      'voice.detune':
        'In this sound: how far apart the strings of a course are tuned. A little is a well-kept instrument; more is a bar-room one.',
      'osc2.pitch': 'In this sound: an octave up, which adds the bright ring of the metal strings.',
      'vcf.env': 'In this sound: how hard the hammer strikes.',
      'vcaEnv.release':
        'In this sound: the missing damper. Lower it to stop notes as soon as they are let go.',
      'vcaEnv.decayCurve':
        'In this sound: a fast-start fall, so the tap is loud and the ring long and soft.',
    },
    tweaks: [
      {
        id: 'voice.detune',
        try: 'Move between 0 and 4',
        hear: 'From one clean string to a wide, jangling shimmer.',
      },
      {
        id: 'vcaEnv.release',
        try: 'Lower to 4',
        hear: 'The damper comes down: each note stops when it ends and the run turns crisp.',
      },
      {
        id: 'vcf.env',
        try: 'Move between 3 and 7',
        hear: 'From soft felt-covered hammers to hard, bare wooden ones.',
      },
    ],
  },
  {
    id: 'marimba',
    name: 'Wooden Marimba',
    ref: 'Soft knock, short round ring: the wooden bars of a concert marimba, rebuilt from two squares',
    artist: 'Concert marimba',
    tags: ['perc', 'classical', 'acoustic'],
    level: 2,
    blurb: 'Warm, woody mallet notes with a soft knock at the start and a short, round ring.',
    how: 'A marimba bar is tuned so that its strongest overtone sits two octaves above the note, and that overtone dies away much faster than the note itself. OSC 1’s square through a low filter that follows the keys gives the round note; OSC 2, two octaves up, is the overtone, heard only while a fast VCF envelope holds the filter open. A little noise through the same short opening is the knock of the mallet. The VCA envelope is short and curved to fall fast, and a small wooden room finishes it.',
    bpm: 108,
    riff: [
      [0, 48, 0.5],
      [0.5, 55, 0.5],
      [1, 60, 0.5],
      [1.5, 64, 0.5],
      [2, 67, 0.5],
      [2.5, 64, 0.5],
      [3, 60, 0.5],
      [3.5, 55, 0.5],
      [4, 45, 0.5],
      [4.5, 52, 0.5],
      [5, 57, 0.5],
      [5.5, 60, 0.5],
      [6, 64, 0.5],
      [6.5, 60, 0.5],
      [7, 57, 0.5],
      [7.5, 52, 0.5],
    ],
    steps: [
      {
        title: 'A round note',
        module: 'osc',
        why: 'A marimba note is mostly its fundamental, so this starts with a nearly pure, round tone.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'vcf.freq': 3.4,
          'vcf.res': 0,
          'vcf.kybd': 10,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays a square.',
          'vcf.res':
            'the VCF (voltage-controlled filter) is 4-pole and set low, so on every note it leaves little more than the fundamental.',
          'vcf.kybd':
            'keyboard tracking at full, so the filter follows the note and every bar has the same soft colour.',
        },
        listen: 'a soft, flute-like tone that holds while the key is down. The ring comes later.',
      },
      {
        title: 'The bar’s overtone',
        module: 'osc',
        why: 'A marimba bar is tuned so its strongest overtone sits two octaves above the note. OSC 2 supplies it.',
        set: {
          'osc2.level': 9,
          'ui.page': 'osc',
          'osc2.range': '4',
          'osc2.pitch': 12,
        },
        notes: {
          'osc2.level': 'OSC 2 comes in loud.',
          'osc2.pitch':
            'set in OSC EDIT on the display. 4’ is an octave up and PITCH adds another, so OSC 2 sits two octaves above OSC 1, where a marimba bar rings.',
        },
        listen:
          'little change yet. The low filter hides most of OSC 2 until the next step opens it on each strike.',
      },
      {
        title: 'The mallet',
        module: 'filter',
        why: 'The filter envelope and a little noise make the mallet. VCF envelope A 1 ms, D 150 ms, S 0, R 150 ms.',
        set: {
          'vcf.env': 4.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.8,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3.8,
          'noise.level': 5,
        },
        notes: {
          'vcf.env': 'how far the VCF envelope opens the filter on each strike.',
          'vcfEnv.release':
            'the envelope (attack, decay, sustain, release) opens the filter at once and closes quickly. D is how long the bright overtone and the knock last.',
          'noise.level':
            'white noise mixed in before the filter. It only gets through while the filter is open, so it is a short knock at the start of each note.',
        },
        listen:
          'a woody click and a bright overtone at the strike. Set NOISE to 0 to hear the knock go.',
      },
      {
        title: 'A short, woody ring',
        module: 'env',
        why: 'The VCA envelope gives each note a short, woody ring. VCA envelope A 1 ms, S 0 %. CURVES on, D and R curves 2 (fast start)',
        set: {
          'env.select': 'vca',
          'env.curves': true,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 6.4,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 5.8,
          'vca.level': 1.5,
          'vcaEnv.decayCurve': 2,
          'vcaEnv.releaseCurve': 2,
        },
        notes: {
          'vcaEnv.sustain':
            'the VCA (voltage-controlled amplifier) sets loudness. Instant start, no sustain.',
          'vcaEnv.release': 'D is how long each bar rings while held; R how long after you let go.',
          'vcaEnv.releaseCurve':
            'with CURVES the faders set the shape of each stage. Low settings make the note fall away quickly after the strike, as wood does. Raise the D curve to 5 and the notes ring evenly, more like a vibraphone.',
        },
        listen: 'a quick, round note that dies soon after the knock.',
      },
      {
        title: 'A wooden room',
        module: 'fx',
        why: 'A small, damped room gives the marimba a wooden space, like a panelled room.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'roomrev',
          'fx1.roomrev.siz': 10,
          'fx1.roomrev.dcy': 0.9,
          'fx1.roomrev.dmp': 4000,
          'fx1.roomrev.mix': 24,
        },
        notes: {
          'fx1.type': 'on the FX (effects) page, slot 1 loads a room reverb.',
          'fx1.roomrev.dcy': 'a small space with a short tail.',
          'fx1.roomrev.dmp':
            'how fast the treble dies away in the tail. This low setting takes the treble off the room, which gives it its wooden sound.',
        },
        listen:
          'a warm, short room behind the notes. Raise DAMPING to 20 kHz and the room turns brighter and harder.',
      },
    ],
    context: {
      'osc2.pitch':
        'In this sound: with OSC2 RANGE at 4’, +12 puts the overtone two octaves up, where a marimba bar rings.',
      'noise.level':
        'In this sound: the knock of the mallet. It is only heard while the VCF envelope holds the filter open.',
      'vcfEnv.decay': 'In this sound: how long the bright overtone and the knock last.',
      'vcaEnv.decay': 'In this sound: how long each bar rings.',
      'vcaEnv.decayCurve':
        'In this sound: a fast-start fall. Raise it to 5 and the notes ring evenly, more like a vibraphone.',
      'fx1.roomrev.dmp':
        'In this sound: low damping takes the treble off the room, which gives it its wooden sound.',
    },
    tweaks: [
      {
        id: 'noise.level',
        try: 'Move between 0 and 7',
        hear: 'From soft yarn mallets to hard, clicking rubber ones.',
      },
      {
        id: 'vcaEnv.decay',
        try: 'Move between 5 and 7.5',
        hear: 'From a dry xylophone knock to a long, round marimba ring.',
      },
      {
        id: 'osc2.pitch',
        try: 'Set to 7',
        hear: 'The overtone moves to an octave and a fifth: a harder, xylophone-like bar.',
      },
    ],
  },
  {
    id: 'cello-solo',
    name: 'Solo Cello Line',
    ref: 'A singing bowed line that slides between notes and warms with vibrato, the way a solo cello plays',
    artist: 'Solo cello',
    tags: ['strings', 'classical', 'orchestral'],
    level: 3,
    blurb:
      'A singing, bowed cello melody that slides between notes and warms up with vibrato as each note is held.',
    how: 'A cellist bows each note in, slides the finger to the next one and adds vibrato once the note has settled. MONO with a little PORTAMENTO gives the slide. The VCA attack is curved to start slowly, like the bow biting, and a touch of noise is the bow hair. LFO 1 with a DELAY TIME brings in the vibrato late on each new note. Then the effects: an equaliser in slot 1 lifts the low mids and dips the upper mids, like the wooden body of the cello, and a hall in slot 2 gives it a concert room.',
    bpm: 60,
    riff: [
      [0, 55, 1.9],
      [2, 59, 0.95],
      [3, 57, 0.95],
      [4, 55, 1.45],
      [5.5, 52, 0.45],
      [6, 50, 1.9],
    ],
    steps: [
      {
        title: 'One voice that slides',
        module: 'mode',
        why: 'A cello plays one note at a time and the player’s finger slides between them.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono',
          'glide.time': 1,
        },
        notes: {
          'voice.mode':
            'set in POLY EDIT on the display. Only one note plays at a time, like a single melody line.',
          'glide.time':
            'each note glides into the next over a tenth of a second, as a cellist’s finger does. Too much and it sounds like a singer rather than a cello.',
        },
        listen:
          'play a slow legato melody on the default saw and hear each note slide into the next. Set PORTAMENTO to 0 and the notes jump.',
      },
      {
        title: 'A bowed string and the bow hair',
        module: 'osc',
        why: 'This builds the bowed string and adds the sound of the bow hair.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'noise.level': 3,
          'vcf.freq': 4.8,
          'vcf.res': 1,
          'vcf.kybd': 5,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1)’s saw is the bowed string.',
          'noise.level':
            'a little white noise, the scrape of the bow hair. More sounds scratchier, like a bow pressed hard near the bridge.',
          'vcf.res':
            'the VCF (voltage-controlled filter) is part closed, taking off the harsh top.',
          'vcf.kybd': 'keyboard tracking, so higher notes stay a little brighter.',
        },
        listen:
          'a darker string tone with a faint hiss. Set NOISE to 0 and it sounds cleaner and more like a synth.',
      },
      {
        title: 'Lean into the note',
        module: 'filter',
        why: 'The filter envelope makes each note grow brighter as the bow gets going. VCF envelope A 690 ms: the envelope (attack, decay, sustain, release) rises slowly, so the note starts darker.',
        set: {
          'vcf.env': 2.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 5.8,
          'vcfEnv.decay': 6.5,
          'vcfEnv.sustain': 6,
          'vcfEnv.release': 5.5,
        },
        notes: {
          'vcf.env':
            'how far the VCF envelope opens the filter. Small, so it is a gentle lean into the note.',
          'vcfEnv.sustain': 'it eases back to a steady brightness while the note is held.',
          'vcfEnv.release': 'the tone darkens as the note ends.',
        },
        listen: 'a held note opening up over the first half second.',
      },
      {
        title: 'Bow the note in',
        module: 'env',
        why: 'The VCA envelope bows the note in and lets it go softly. VCA envelope A 440 ms: the VCA (voltage-controlled amplifier) sets loudness. A medium swell into each note.',
        set: {
          'env.select': 'vca',
          'env.curves': true,
          'vcaEnv.attack': 5.2,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 5.8,
          'vca.level': 1.5,
          'vcaEnv.attackCurve': 7,
        },
        notes: {
          'vcaEnv.sustain': 'full sustain, so the note holds for as long as the key is down.',
          'vcaEnv.release': 'a medium fade when you let go.',
          'vcaEnv.attackCurve':
            'with CURVES the faders set the shape of each stage. Above 5, each note starts softly and swells in, like a bow biting the string.',
        },
        listen: 'notes easing in rather than starting with a click.',
      },
      {
        title: 'Vibrato after the note settles',
        module: 'lfo',
        why: 'LFO 1 adds vibrato once each note has settled. An LFO (low-frequency oscillator) is a slow wave used to move another control.',
        set: {
          'osc1.pitchMod': 0.8,
          'lfo1.rate': 6.6,
          'lfo1.delay': 4,
          'ui.page': 'lfo1',
          'lfo1.shape': 'sine',
          'lfo1.keySync': 'on',
        },
        notes: {
          'osc1.pitchMod': 'how far LFO 1 bends the pitch, the width of the vibrato.',
          'lfo1.shape': 'about five smooth wobbles a second. SHAPE is set in LFO 1 EDIT.',
          'lfo1.delay': 'how long each note is held before the vibrato fades in.',
          'lfo1.keySync':
            'restarts LFO 1 on every new note, so the vibrato always grows in the same way.',
        },
        listen:
          'hold a note and wait about a second for the vibrato to arrive. Short notes stay steady.',
      },
      {
        title: 'The body of the cello',
        module: 'fx',
        why: 'An equaliser gives the sound the warm, woody colour of the cello’s body.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'midaseq',
          'fx1.midaseq.lmg': 5,
          'fx1.midaseq.lmf': 250,
          'fx1.midaseq.hmg': -4,
          'fx1.midaseq.hmf': 2200,
        },
        notes: {
          'fx1.type':
            'on the FX (effects) page, slot 1 loads an EQ (equaliser), which boosts or cuts chosen frequency bands.',
          'fx1.midaseq.lmg':
            'a boost in the low mids, the warmth of the body. At 0 the cello sounds thinner and more like a synth.',
          'fx1.midaseq.hmg': 'a cut in the upper mids takes off the harsh, buzzy edge of the saw.',
        },
        listen: 'a fuller, less nasal tone. Set both gains to 0 to compare.',
      },
      {
        title: 'A concert hall',
        module: 'fx',
        why: 'Hall reverb puts the cello in a concert room.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'hallrev',
          'fx2.hallrev.pd': 30,
          'fx2.hallrev.dcy': 3.2,
          'fx2.hallrev.mix': 30,
        },
        notes: {
          'fx2.type':
            'on the FX page, slot 2 loads a hall reverb. The routing is M-1, so the hall gets the equalised cello.',
          'fx2.hallrev.pd': 'a short gap before the reverb, keeping the start of each note clear.',
          'fx2.hallrev.dcy': 'a long tail.',
          'fx2.hallrev.mix': 'the cello stays in front.',
        },
        listen: 'the slides and vibrato ringing on into the hall after a phrase ends.',
      },
    ],
    context: {
      'glide.time':
        'In this sound: the slide between notes. Too much and it sounds like a singer rather than a cello.',
      'lfo1.delay': 'In this sound: how long each note is held before the vibrato comes in.',
      'lfo1.keySync':
        'In this sound: ON restarts the vibrato on every new note, so it always grows in the same way.',
      'osc1.pitchMod': 'In this sound: the width of the vibrato.',
      'vcaEnv.attackCurve':
        'In this sound: above 5 each note starts softly and swells in, like a bow.',
      'noise.level':
        'In this sound: the bow hair. More sounds scratchier, like a bow pressed hard near the bridge.',
      'fx1.midaseq.lmg':
        'In this sound: the warmth of the body. At 0 the cello sounds thinner and more like a synth.',
    },
    tweaks: [
      {
        id: 'lfo1.delay',
        try: 'Move between 0 and 6',
        hear: 'From vibrato from the first moment to vibrato only on long notes.',
      },
      {
        id: 'glide.time',
        try: 'Move between 0 and 2.5',
        hear: 'From clean note changes to a slow, expressive slide.',
      },
      {
        id: 'noise.level',
        try: 'Move between 0 and 5',
        hear: 'From a smooth, pure line to a gritty, close-miked bow.',
      },
    ],
  },
  {
    id: 'pedal-steel',
    name: 'Pedal Steel Swells',
    ref: 'Chords that swell in and bend into the next, each note sliding to its new pitch like a country pedal steel',
    artist: 'Country pedal steel',
    tags: ['strings', 'country', 'americana'],
    level: 3,
    blurb:
      'Chords that swell in and bend into the next chord, each note sliding to its new pitch like a pedal steel.',
    how: 'A pedal steel player swells each chord in with a volume pedal and changes chord by bending strings, so the notes slide rather than jump. UNISON-4 stacks four detuned voices on each note and leaves exactly three notes of polyphony: a three-note chord uses every voice, and the next chord is handed to the same voices in the same order. With PORTAMENTO up, each voice slides from its old note to its new one, so a chord bends into the next. A curved VCA attack is the volume pedal; a delay and a hall give the long country-ballad tail.',
    bpm: 66,
    riff: [
      [0, 55, 1.9],
      [0, 59, 1.9],
      [0, 62, 1.9],
      [2, 55, 1.9],
      [2, 60, 1.9],
      [2, 64, 1.9],
      [4, 55, 1.9],
      [4, 59, 1.9],
      [4, 62, 1.9],
      [6, 54, 1.9],
      [6, 57, 1.9],
      [6, 62, 1.9],
    ],
    steps: [
      {
        title: 'Four voices on each of three notes',
        module: 'mode',
        why: 'Before the tone, this sets up the voices so each note of a chord can slide to its partner in the next chord.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'uni4',
          'voice.detune': 1.2,
        },
        notes: {
          'voice.mode':
            'set in POLY EDIT on the display. Four voices on each note, which leaves exactly three notes. A three-note chord uses all twelve voices, and each new chord goes to the same voices in the same order.',
          'voice.detune': 'a little spread inside each note, for a thick, chorused steel.',
        },
        listen:
          'a thicker, gently beating tone on the default saw. Watch the voice lamps light in fours.',
      },
      {
        title: 'A bright steel string',
        module: 'osc',
        why: 'This builds the glassy twang of a steel guitar.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'osc2.level': 7,
          'osc2.pitch': 12,
          'vcf.twoPole': true,
          'vcf.freq': 5.4,
          'vcf.res': 1.5,
          'vcf.kybd': 6,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1) plays its bright saw.',
          'osc2.pitch': 'OSC 2 an octave up adds a bright, ringing top.',
          'vcf.twoPole':
            'the VCF (voltage-controlled filter) switches to 2-pole, 12 dB per octave, a gentler slope that leaves more bright harmonics in.',
          'vcf.kybd':
            'fairly open, a touch of resonance, and keyboard tracking to keep high notes bright.',
        },
        listen: 'a bright, twangy tone. Switch 2 POLE off and it goes rounder and duller.',
      },
      {
        title: 'The volume pedal',
        module: 'env',
        why: 'The VCA envelope is the volume pedal that swells each chord in. VCA envelope A 590 ms: the VCA (voltage-controlled amplifier) sets loudness. How long each swell takes.',
        set: {
          'env.select': 'vca',
          'env.curves': true,
          'vcaEnv.attack': 5.6,
          'vcaEnv.decay': 7,
          'vcaEnv.sustain': 8,
          'vcaEnv.release': 6.2,
          'vca.level': 0.5,
          'vcaEnv.attackCurve': 7.5,
        },
        notes: {
          'vcaEnv.sustain': 'after the swell, a slow settle to a slightly lower hold.',
          'vcaEnv.release': 'a long fade after release.',
          'vcaEnv.attackCurve':
            'with CURVES the faders set each stage’s shape. Above 5 the chord creeps in and then rises, as a player eases the pedal down.',
        },
        listen: 'chords with no attack at all, swelling up out of silence.',
      },
      {
        title: 'Bend into each chord',
        module: 'glide',
        why: 'PORTAMENTO makes the pitch glide, so a chord bends into the next like a pedal steel.',
        set: {
          'glide.time': 1.8,
        },
        notes: {
          'glide.time':
            'the glide time, and so the speed of the bends between chords. Every voice slides from the note it last played: going from G–B–D to G–C–E, B slides up to C, D up to E, and back down again, while G holds still.',
        },
        listen:
          'change between those two chords and hear the moving notes bend. Too much and it sounds seasick; at 0 the chords just jump.',
      },
      {
        title: 'A soft echo',
        module: 'fx',
        why: 'The delay adds a few soft echoes, part of the long tail of a country ballad.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'delay',
          'fx1.delay.tim': 450,
          'fx1.delay.mix': 20,
        },
        notes: {
          'fx1.type': 'on the FX (effects) page, slot 1 loads the stereo delay.',
          'fx1.delay.tim': 'the gap before the first echo, slow enough to sit behind the swells.',
          'fx1.delay.mix': 'quiet, so the repeats stay behind the chord.',
        },
        listen: 'a few soft repeats after each swell. Set MIX to 0 to hear how dry it was.',
      },
      {
        title: 'A long hall',
        module: 'fx',
        why: 'Hall reverb gives the swells space.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'hallrev',
          'fx2.hallrev.dcy': 3.2,
          'fx2.hallrev.mix': 30,
        },
        notes: {
          'fx2.type':
            'on the FX page, slot 2 loads a hall reverb. The routing is M-1, so the echoes go into the hall as well.',
          'fx2.hallrev.dcy': 'a long tail.',
          'fx2.hallrev.mix': 'how much space there is round the swells.',
        },
        listen: 'chords and echoes blurring into a soft wash behind the next chord.',
      },
    ],
    context: {
      'voice.mode':
        'In this sound: UNISON-4 leaves exactly three notes, so each new chord goes to the same voices in the same order and every note slides to its partner.',
      'glide.time': 'In this sound: the speed of the bends between chords.',
      'vcaEnv.attackCurve':
        'In this sound: the volume pedal. Above 5 the chord creeps in and then rises.',
      'vcaEnv.attack': 'In this sound: how long each swell takes.',
      'voice.detune':
        'In this sound: a little spread inside each note, for a lush, chorused steel.',
      'fx2.hallrev.mix': 'In this sound: how much space there is round the swells.',
    },
    tweaks: [
      {
        id: 'glide.time',
        try: 'Move between 0 and 3',
        hear: 'From chords that change cleanly to slow, crying bends.',
      },
      {
        id: 'vcaEnv.attack',
        try: 'Move between 3 and 7',
        hear: 'From a picked chord to a slow swell with no attack at all.',
      },
      {
        id: 'voice.mode',
        try: 'Set to POLY',
        hear: 'The chords no longer bend neatly: with twelve free voices, each note slides from wherever that voice was last.',
      },
    ],
  },
  {
    id: 'harmonium',
    name: 'Harmonium',
    ref: 'A reedy pump organ whose low reed brightens as the air arrives, the harmonium of Indian devotional song',
    artist: 'Indian devotional music',
    tags: ['keys', 'indian', 'devotional'],
    level: 2,
    blurb:
      'A reedy pump organ with a low reed under every note, whose tone brightens as the air arrives.',
    how: 'A harmonium has banks of metal reeds blown by hand bellows, often one bank an octave below another. OSC 1’s narrow pulse is the upper reed and OSC 2, set to 16’, the lower one, tuned a hair apart so they beat slowly. The DeepMind trick is the TMOD SRC menu: set to VCA ENV, OSC 2’s tone follows the loudness envelope, so as each note’s air builds up the lower reed turns thinner and brighter, as a real reed does when it is blown harder. A small room keeps it close.',
    bpm: 80,
    riff: [
      [0, 48, 7.9],
      [0, 55, 7.9],
      [0, 72, 0.9],
      [1, 74, 0.9],
      [2, 75, 1.9],
      [4, 74, 0.9],
      [5, 72, 0.9],
      [6, 70, 0.9],
      [7, 72, 0.9],
    ],
    steps: [
      {
        title: 'Two banks of reeds',
        module: 'osc',
        why: 'A harmonium has banks of metal reeds, often one an octave below another. The two oscillators are the two banks.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc1.pwm': 3.5,
          'osc2.level': 10,
          'ui.page': 'osc',
          'osc2.range': '16',
          'osc2.pitch': 0.06,
        },
        notes: {
          'osc1.pwm':
            'OSC 1 (oscillator 1) plays a square; PWM (pulse width) narrows it into a reedier pulse. This is the upper reed.',
          'osc2.range':
            'OSC 2 at full level and set in OSC EDIT to 16’, an octave below OSC 1’s 8’. This is the lower reed bank.',
          'osc2.pitch': 'a hair sharp, so the two banks beat slowly against each other.',
        },
        listen:
          'a thick, reedy organ tone with a slow waver. Lower OSC 2 LEVEL to hear the low reed go.',
      },
      {
        title: 'Tone that follows the air',
        module: 'mod',
        why: 'The DeepMind can send an envelope to OSC 2’s TONE MOD, so the lower reed’s tone follows the air of each note.',
        set: {
          'osc2.tmSrc': 'vcaEnv',
          'osc2.toneMod': 6,
        },
        notes: {
          'osc2.tmSrc':
            'set in OSC EDIT. TONE MOD cuts a gap into OSC 2’s square to thin it; now the VCA envelope (the loudness envelope) moves that gap instead of the fader setting it directly.',
          'osc2.toneMod':
            'how far the envelope moves it, and so how much brighter the reed gets once the air is fully in.',
        },
        listen:
          'the low reed turning thinner and buzzier. The VCA envelope still jumps to full at once, so the movement is only heard once the bellows step gives it a slower attack.',
      },
      {
        title: 'A reedy filter',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is set for a buzzy, open reed.',
        set: {
          'vcf.twoPole': true,
          'vcf.freq': 5.8,
          'vcf.res': 1,
          'vcf.kybd': 5,
        },
        notes: {
          'vcf.twoPole':
            'switches the filter from 4-pole (24 dB per octave) to 2-pole (12 dB per octave), a gentler slope that leaves the reed buzz in.',
          'vcf.freq': 'fairly high, so it stays bright but not harsh.',
          'vcf.res': 'a touch of resonance.',
          'vcf.kybd': 'keyboard tracking, so high notes stay bright.',
        },
        listen: 'the fizz coming off the top of the tone while the reedy buzz stays.',
      },
      {
        title: 'The bellows',
        module: 'env',
        why: 'The VCA envelope is the bellows: the note speaks gently, then fills out as the air arrives. VCA envelope A 210 ms: the VCA (voltage-controlled amplifier) sets loudness. How long the air takes to reach the reed.',
        set: {
          'env.select': 'vca',
          'env.curves': true,
          'vcaEnv.attack': 4.2,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 3.6,
          'vca.level': -3,
          'vcaEnv.attackCurve': 6.5,
        },
        notes: {
          'vcaEnv.release': 'full sustain while held, and a quick stop when you let go.',
          'vcaEnv.attackCurve':
            'above 5 the attack starts slowly, so the note speaks gently before it fills out.',
          'vca.level': 'lowered, as two loud oscillators add up.',
        },
        listen:
          'each note easing in and the lower reed brightening with it, since TONE MOD now follows this slower swell.',
      },
      {
        title: 'A small room',
        module: 'fx',
        why: 'Room reverb keeps the harmonium close.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'roomrev',
          'fx1.roomrev.dcy': 1,
          'fx1.roomrev.mix': 18,
        },
        notes: {
          'fx1.type': 'on the FX (effects) page, slot 1 loads a room reverb.',
          'fx1.roomrev.dcy': 'a short tail.',
          'fx1.roomrev.mix': 'low, so the reeds stay close and clear.',
        },
        listen:
          'a little space behind the chords. Set MIX to 0 and the harmonium sounds dry and boxed in.',
      },
    ],
    context: {
      'osc2.tmSrc':
        'In this sound: VCA ENV, so the lower reed’s tone follows each note’s loudness.',
      'osc2.toneMod': 'In this sound: how much brighter the reed gets once the air is fully in.',
      'osc2.range': 'In this sound: 16’, the lower reed bank, an octave below the upper one.',
      'osc2.pitch':
        'In this sound: a hair sharp, so the two reed banks beat slowly against each other.',
      'vcaEnv.attack': 'In this sound: how long the air takes to reach the reed.',
      'vcaEnv.attackCurve':
        'In this sound: a slow start, so the note speaks gently before it fills out.',
    },
    tweaks: [
      {
        id: 'osc2.toneMod',
        try: 'Move between 0 and 10',
        hear: 'From a plain, steady reed to one that snarls as each note fills out.',
      },
      {
        id: 'vcaEnv.attack',
        try: 'Move between 2 and 6',
        hear: 'From a quick, pressed note to a slow, breathy swell.',
      },
      {
        id: 'osc2.pitch',
        try: 'Move to 0.2',
        hear: 'The two banks beat faster, like an old, out-of-tune instrument.',
      },
    ],
  },
  {
    id: 'mandolin-tremolo',
    name: 'Tremolo Mandolin',
    ref: 'Melody notes sustained as a fast stream of paired-string plucks: Neapolitan mandolin tremolo',
    artist: 'Neapolitan mandolin',
    tags: ['pluck', 'folk', 'italian'],
    level: 3,
    blurb:
      'Long melody notes played as a fast, shimmering stream of plucks, each on a pair of strings.',
    how: 'A mandolin cannot hold a note, so players sustain a melody by picking it rapidly back and forth: the tremolo. Here the arpeggiator does the picking. With a single key held it repeats that one note at the RATE, and a two-note chord makes it alternate between them, as a player crossing two strings does. Each pick is a short, bright pluck that rings on its own voice. UNISON-2 puts two slightly detuned voices on each pick, the paired strings of a mandolin course, and a chamber reverb gives it a room.',
    bpm: 60,
    riff: [
      [0, 76, 1.45],
      [1.5, 74, 0.45],
      [2, 72, 0.95],
      [3, 71, 0.95],
      [4, 69, 0.95],
      [5, 71, 0.45],
      [5.5, 72, 0.45],
      [6, 64, 1.9],
      [6, 71, 1.9],
    ],
    steps: [
      {
        title: 'A pair of strings on every note',
        module: 'mode',
        why: 'A mandolin has pairs of strings for each note. UNISON-2 gives each note two voices tuned slightly apart.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'uni2',
          'voice.detune': 1.5,
        },
        notes: {
          'voice.mode':
            'set in POLY EDIT on the display. Each key plays two voices, the paired strings of a mandolin course. That leaves six notes of polyphony.',
          'voice.detune':
            'how far apart the pair of strings is tuned. A little gives a gentle shimmer; more sounds out of tune.',
        },
        listen:
          'a slight beating on held notes of the default saw. Set DETUNE to 0 and the pair locks into one plain tone.',
      },
      {
        title: 'A bright, plucked string',
        module: 'osc',
        why: 'This builds a bright, plucked string with a quick pick at the front. ENV 3.5, VCF envelope A 1 ms, D 150 ms, S 0.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': true,
          'osc1.pwm': 2,
          'vcf.twoPole': true,
          'vcf.freq': 5.2,
          'vcf.res': 1,
          'vcf.kybd': 6,
          'vcf.env': 3.5,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.8,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3.8,
        },
        notes: {
          'osc1.pwm':
            'OSC 1 (oscillator 1) plays both its waves together, a thick, bright mix. PWM (pulse width) narrows the square slightly.',
          'vcf.twoPole':
            'the VCF (voltage-controlled filter) switches from 4-pole to 2-pole, a gentler slope that keeps more bright harmonics in.',
          'vcf.kybd':
            'fairly open, a touch of resonance, and keyboard tracking to keep high notes bright.',
          'vcf.env': 'the filter envelope opens the filter at once and closes fast, the pick.',
        },
        listen:
          'a bright tick on the front of each note. The notes still sustain; the next step makes them plucks.',
      },
      {
        title: 'A short pluck that rings a little',
        module: 'env',
        why: 'The VCA envelope turns each note into a quick pluck with a soft tail. VCA envelope A 1 ms, S 0 %. CURVES on, D and R curves 1.5 (fast start)',
        set: {
          'env.select': 'vca',
          'env.curves': true,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 5.6,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 5.2,
          'vca.level': 1,
          'vcaEnv.decayCurve': 1.5,
          'vcaEnv.releaseCurve': 1.5,
        },
        notes: {
          'vcaEnv.sustain':
            'the VCA (voltage-controlled amplifier) sets loudness. Instant start, no sustain.',
          'vcaEnv.decay': 'the length of each pick while the key is down.',
          'vcaEnv.release': 'a short ring after the note ends.',
          'vcaEnv.releaseCurve':
            'with CURVES the faders set the shape of each stage. Well below 5 the level drops quickly and then hangs on, so each pick is a tick with a soft tail.',
        },
        listen: 'short, bright plucks. The tremolo comes in the next step.',
      },
      {
        title: 'The tremolo',
        module: 'mode',
        why: 'Mandolin players sustain a melody by picking fast back and forth. The arpeggiator does the picking here.',
        set: {
          'arp.on': true,
          'arp.rate': 5.1,
          'arp.gate': 5,
          'ui.page': 'arp',
          'arp.mode': 'up',
          'arp.octaves': 1,
        },
        notes: {
          'arp.on': 'the arpeggiator repeats the held notes.',
          'arp.rate':
            'four notes to the beat, so about ten picks a second. The speed of the picking; slower sounds like a banjo roll.',
          'arp.gate': 'how long each pick is held before it rings off.',
          'arp.octaves':
            'set in ARP EDIT. With one octave a single key repeats rather than climbing, and two held keys alternate, as a player crossing two strings does.',
        },
        listen: 'hold one note and hear it turn into a fast, even stream of plucks.',
      },
      {
        title: 'A chamber',
        module: 'fx',
        why: 'Chamber reverb gives the mandolin a room.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'chamberrev',
          'fx1.chamberrev.dcy': 1.6,
          'fx1.chamberrev.mix': 25,
        },
        notes: {
          'fx1.type':
            'on the FX (effects) page, slot 1 loads a chamber reverb, a mid-sized, fairly smooth space.',
          'fx1.chamberrev.dcy': 'a medium tail.',
          'fx1.chamberrev.mix':
            'enough to join the fast picks into a smoother line without washing them out.',
        },
        listen:
          'the stream of plucks blending into one sustained note. Set MIX to 0 and each pick stands out more.',
      },
    ],
    context: {
      'arp.rate':
        'In this sound: the speed of the picking. Players pick fast and evenly; slower sounds like a banjo roll.',
      'arp.octaves': 'In this sound: 1, so a single key repeats rather than climbing.',
      'arp.gate': 'In this sound: how long each pick is held before it rings off.',
      'voice.mode': 'In this sound: UNISON-2 gives each pick the two strings of a mandolin course.',
      'voice.detune': 'In this sound: how far apart the pair of strings is tuned.',
      'vcaEnv.decay': 'In this sound: the length of each pick.',
    },
    tweaks: [
      {
        id: 'arp.rate',
        try: 'Move between 3.5 and 6.5',
        hear: 'From a slow, deliberate picking to a blur of shimmering tone.',
      },
      {
        id: 'arp.mode',
        try: 'Set to RANDOM',
        hear: 'The two notes of the last chord are picked in no fixed order, like a player crossing strings loosely.',
      },
      {
        id: 'voice.detune',
        try: 'Move between 0 and 4',
        hear: 'From one clean string to a jangling, out-of-tune pair.',
      },
    ],
  },
  {
    id: 'pizzicato-strings',
    name: 'Pizzicato Strings',
    ref: 'Light, plucked section notes that bounce along and ring briefly in a hall: orchestral pizzicato',
    artist: 'Orchestral strings',
    tags: ['strings', 'classical', 'orchestral'],
    level: 2,
    blurb: 'Light, plucked string-section notes that bounce along and ring briefly in a hall.',
    how: 'Pizzicato is a string section plucking rather than bowing: a soft, round pop with a short ring. OSC 1’s sawtooth through a low filter gives the body and a fast VCF envelope the pop. The VCA envelope is short and curved to fall fast. The section comes from the DeepMind itself: OSC DRIFT pulls every voice slightly out of tune on its own, as no two players are ever exactly together, and a dimension chorus spreads them across the stereo field before a hall.',
    bpm: 104,
    riff: [
      [0, 43, 0.3],
      [0.5, 59, 0.3],
      [1, 62, 0.3],
      [1.5, 67, 0.3],
      [2, 50, 0.3],
      [2.5, 66, 0.3],
      [3, 62, 0.3],
      [3.5, 57, 0.3],
      [4, 48, 0.3],
      [4.5, 64, 0.3],
      [5, 60, 0.3],
      [5.5, 67, 0.3],
      [6, 50, 0.3],
      [6, 54, 0.3],
      [6, 62, 0.3],
      [6, 69, 0.3],
    ],
    steps: [
      {
        title: 'A round body',
        module: 'osc',
        why: 'The body of the plucked section: a warm saw with a slightly detuned second oscillator.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'osc2.level': 8,
          'osc2.pitch': 0.05,
          'osc2.toneMod': 2,
          'vcf.freq': 4,
          'vcf.res': 1,
          'vcf.kybd': 6,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1) plays its saw.',
          'osc2.toneMod':
            'OSC 2 a tenth of a semitone sharp, beating slowly against OSC 1 for a fuller tone. TONE MOD thins its square a little.',
          'vcf.res':
            'the VCF (voltage-controlled filter) is a 4-pole low-pass set low, leaving a round body.',
          'vcf.kybd':
            'keyboard tracking opens the filter more for higher notes so they stay clear.',
        },
        listen: 'a warm, soft tone with a slow beat in it. It still holds like a pad for now.',
      },
      {
        title: 'The pop',
        module: 'filter',
        why: 'The filter envelope gives each note its pop. VCF envelope A 1 ms, D 150 ms, S 0, R 150 ms.',
        set: {
          'vcf.env': 4,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.8,
          'vcfEnv.sustain': 0,
          'vcfEnv.release': 3.8,
        },
        notes: {
          'vcf.env':
            'how far the VCF envelope opens the filter on each note, and so how bright the pop is. Higher sounds like players plucking hard near the bridge.',
          'vcfEnv.release':
            'the envelope (attack, decay, sustain, release) opens the filter at once and closes quickly, so the string pops bright and turns round at once.',
        },
        listen: 'a short bright edge on each note. Set ENV to 0 and the notes lose their pluck.',
      },
      {
        title: 'A short ring',
        module: 'env',
        why: 'The VCA envelope makes each note a short pluck with a faint ring. VCA envelope A 1 ms, S 0 %. CURVES on, D and R curves 0.8 (fast start)',
        set: {
          'env.select': 'vca',
          'env.curves': true,
          'vcaEnv.attack': 0,
          'vcaEnv.decay': 5.4,
          'vcaEnv.sustain': 0,
          'vcaEnv.release': 5.4,
          'vca.level': 5,
          'vcaEnv.decayCurve': 0.8,
          'vcaEnv.releaseCurve': 0.8,
        },
        notes: {
          'vcaEnv.sustain':
            'the VCA (voltage-controlled amplifier) sets loudness. Instant start, no sustain.',
          'vcaEnv.release': 'the length of each pluck, the same whether the key is held or let go.',
          'vcaEnv.releaseCurve':
            'with CURVES the faders set the shape of each stage. Near the bottom, each pluck drops away almost at once and leaves a faint ring.',
          'vca.level': 'full output, as the short notes carry little energy.',
        },
        listen: 'light, bouncy notes. Move the D curve to 5 and they sound longer and more bowed.',
      },
      {
        title: 'A section, not one player',
        module: 'osc',
        why: 'OSC DRIFT turns one player into a section.',
        set: {
          'ui.page': 'poly',
          'voice.drift': 4,
        },
        notes: {
          'voice.drift':
            'set in POLY EDIT on the display. Each voice wanders slightly in pitch on its own, so chords and repeated notes never sound machine-perfect. This is the looseness of the section; at 0 every note is perfectly in tune, which sounds like a synth.',
        },
        listen:
          'repeated notes each landing at a slightly different pitch, and chords with a faint wobble between the notes.',
      },
      {
        title: 'Spread the players',
        module: 'fx',
        why: 'A dimension chorus spreads the players across the speakers.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'chorus-d',
          'fx1.chorus-d.mix': 35,
        },
        notes: {
          'fx1.type':
            'on the FX (effects) page, slot 1 loads a Dimension-style chorus, with button 2 on. It widens without an obvious wobble.',
          'fx1.chorus-d.mix': 'how wide the section is spread.',
        },
        listen:
          'the plucks spreading out left and right. Set MIX to 0 and the section collapses into the centre.',
      },
      {
        title: 'A concert hall',
        module: 'fx',
        why: 'Hall reverb gives the short plucks a brief glow behind them.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'hallrev',
          'fx2.hallrev.dcy': 2.4,
          'fx2.hallrev.mix': 30,
        },
        notes: {
          'fx2.type': 'on the FX page, slot 2 loads a hall reverb.',
          'fx2.hallrev.dcy': 'a medium-long tail.',
          'fx2.hallrev.mix': 'the glow of the hall after each pluck.',
        },
        listen: 'a soft tail following each pluck. Without it pizzicato sounds dry and synthetic.',
      },
    ],
    context: {
      'voice.drift':
        'In this sound: the looseness of the section. At 0 every note is perfectly in tune, which sounds like a synth.',
      'vcaEnv.decayCurve':
        'In this sound: at the bottom, so each pluck drops away almost at once and leaves a faint ring.',
      'vcaEnv.decay': 'In this sound: the length of each pluck.',
      'vcf.env':
        'In this sound: how bright the pop is. Higher sounds like players plucking hard near the bridge.',
      'fx1.chorus-d.mix': 'In this sound: how wide the section is spread.',
      'fx2.hallrev.mix': 'In this sound: the glow of the hall after each pluck.',
    },
    tweaks: [
      {
        id: 'vcaEnv.decay',
        try: 'Move between 4.5 and 6.5',
        hear: 'From a dry tick to a ringing, harp-like pluck.',
      },
      {
        id: 'voice.drift',
        try: 'Move between 0 and 7',
        hear: 'From a tight, machine-perfect section to a loose, amateur one.',
      },
      {
        id: 'vcf.env',
        try: 'Move between 2 and 6',
        hear: 'From a soft, muted pluck to a bright snap.',
      },
    ],
  },
  {
    id: 'bloom-chord-pad',
    name: 'Soft Blooming Chord Pad',
    ref: 'Warm, dark chords that fade in and bloom a little as they hold, for late-night French house',
    artist: 'French house',
    tags: ['pad', 'house', '00s'],
    level: 2,
    blurb:
      'Warm, dark chords that fade in slowly, open a little as they hold, and sit wide in a soft room.',
    how: 'OSC 1’s sawtooth and square play together, with LFO 1 slowly moving the square’s width, so the tone is full and never quite still. The filter is set low and the VCF envelope opens it slowly, so each chord blooms a little brighter after it arrives rather than starting bright. OSC DRIFT lets every voice wander slightly in tune on its own, which keeps the chords from sounding too clean. A slow chorus spreads them wide and a short hall adds a soft room.',
    bpm: 100,
    riff: [
      [0, 50, 3.8],
      [0, 57, 3.8],
      [0, 61, 3.8],
      [0, 64, 3.8],
      [4, 47, 3.8],
      [4, 54, 3.8],
      [4, 57, 3.8],
      [4, 61, 3.8],
      [8, 43, 3.8],
      [8, 50, 3.8],
      [8, 54, 3.8],
      [8, 59, 3.8],
      [12, 45, 3.8],
      [12, 52, 3.8],
      [12, 57, 3.8],
      [12, 59, 3.8],
    ],
    steps: [
      {
        title: 'Sawtooth and a moving square',
        module: 'osc',
        why: 'The pad starts with a full tone that never sits quite still.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': true,
          'ui.page': 'osc',
          'osc1.pwmSrc': 'lfo1',
          'osc1.pwm': 3,
          'lfo1.rate': 2.5,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays both its waves together, a thick, full mix.',
          'osc1.pwmSrc':
            'set in OSC EDIT. PWM (pulse-width modulation) changes the width of the square; with a source chosen, LFO 1 moves it instead of the fader setting it.',
          'osc1.pwm':
            'now sets how far LFO 1 moves the square’s width, the slow movement inside the tone.',
          'lfo1.rate':
            'an LFO (low-frequency oscillator) is a slow wave used to move another control. About one cycle every four seconds.',
        },
        listen:
          'hold a chord and hear a slow, gentle shift in the tone. The filter is still wide open, so it is bright for now.',
      },
      {
        title: 'A dark filter that opens slowly',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is set dark, then opened slowly on each chord so it blooms. ENV 3, VCF envelope A 1.2 s, D 1.2 s, S 40 %, R 800 ms.',
        set: {
          'vcf.freq': 4.2,
          'vcf.kybd': 5,
          'vcf.env': 3,
          'hpf.freq': 1,
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 6.5,
          'vcfEnv.decay': 6.5,
          'vcfEnv.sustain': 4,
          'vcfEnv.release': 6,
        },
        notes: {
          'vcf.freq':
            'how far back the pad sits. Raise it and the chords come forward, brighter and harder.',
          'vcf.kybd': 'keyboard tracking keeps the top notes of each chord clear.',
          'hpf.freq': 'the high-pass filter on the mix trims the lowest rumble.',
          'vcf.env':
            'the filter envelope rises slowly and settles back part way. ENV sets how much brighter the chord gets as it blooms.',
        },
        listen: 'each chord starting dark and warming up over about a second.',
      },
      {
        title: 'Fade in, fade out',
        module: 'env',
        why: 'The VCA envelope fades the chords in and out. VCA envelope A 690 ms: the VCA (voltage-controlled amplifier) sets loudness. How slowly each chord fades in. Lower it and the chords start at once, like an organ.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 5.8,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 6.2,
        },
        notes: {
          'vcaEnv.sustain': 'full sustain, so chords hold at full level.',
          'vcaEnv.release': 'long enough for each chord to overlap the next.',
        },
        listen: 'soft chord changes with no gap between them.',
      },
      {
        title: 'Voices that wander',
        module: 'osc',
        why: 'A little drift keeps the chords from sounding too clean.',
        set: {
          'ui.page': 'poly',
          'voice.drift': 2.5,
        },
        notes: {
          'voice.drift':
            'set in POLY EDIT on the display. Each voice drifts slightly in pitch on its own, so a held chord moves the way an old keyboard does. At 0 every chord is perfectly in tune and sounds cleaner and colder.',
        },
        listen: 'a faint, slow unsteadiness between the notes of a held chord.',
      },
      {
        title: 'A slow, dark chorus',
        module: 'fx',
        why: 'The chorus, slow and dark, spreads the pad wide.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'chorus',
          'fx1.chorus.spd': 0.4,
          'fx1.chorus.wdl': 55,
          'fx1.chorus.wdr': 55,
          'fx1.chorus.hc': 6000,
          'fx1.chorus.mix': 50,
        },
        notes: {
          'fx1.type': 'on the FX (effects) page, slot 1 loads the stereo chorus.',
          'fx1.chorus.spd': 'slow, a gentle movement rather than a warble.',
          'fx1.chorus.wdr': 'how far each side’s delay moves, and so how deep the chorus is.',
          'fx1.chorus.hc': 'takes treble out of the chorused sound, so there is no fizz on top.',
          'fx1.chorus.mix': 'most of the width. At 0 the pad sits in the middle and sounds plain.',
        },
        listen: 'the chords spreading wide and soft. Set MIX to 0 to compare.',
      },
      {
        title: 'A soft room',
        module: 'fx',
        why: 'A short hall puts a soft room round the chords.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'hallrev',
          'fx2.hallrev.dcy': 2.2,
          'fx2.hallrev.mix': 22,
        },
        notes: {
          'fx2.type': 'on the FX page, slot 2 loads a hall reverb.',
          'fx2.hallrev.dcy': 'a medium tail.',
          'fx2.hallrev.mix': 'low, so it adds space without washing the chords out.',
        },
        listen: 'a little air behind each chord change.',
      },
    ],
    context: {
      'vcaEnv.attack':
        'In this sound: how slowly each chord fades in. Lower it and the chords start at once, like an organ.',
      'vcfEnv.attack': 'In this sound: how long each chord takes to warm up after it arrives.',
      'vcf.env':
        'In this sound: how much brighter the chord gets as it blooms. At 0 it stays as dark as it starts.',
      'vcf.freq':
        'In this sound: how far back the pad sits. Raise it and the chords come forward, brighter and harder.',
      'osc1.pwm':
        'In this sound: how far LFO 1 moves the square’s width, the slow movement inside the tone.',
      'voice.drift':
        'In this sound: the slight looseness of the tuning. At 0 every chord is perfectly in tune and sounds cleaner and colder.',
      'fx1.chorus.mix':
        'In this sound: most of the width. At 0 the pad sits in the middle and sounds plain.',
      'fx2.hallrev.mix': 'In this sound: the soft room round the chords.',
    },
    tweaks: [
      {
        id: 'vcfEnv.attack',
        try: 'Move between 4 and 8',
        hear: 'From a quick brightening to chords that open over several seconds.',
      },
      {
        id: 'voice.drift',
        try: 'Move between 0 and 6',
        hear: 'From a clean, steady pad to a wobbly, worn one.',
      },
      {
        id: 'fx1.chorus.spd',
        try: 'Raise from 0.4 to 1.5',
        hear: 'The gentle spread turns into a clear warble.',
      },
    ],
  },
  {
    id: 'shimmer-ensemble',
    name: 'Shimmering Ensemble Chords',
    ref: 'Gentle string-machine chords that swell and shimmer, the glow of Kraftwerk’s "Neon Lights"',
    artist: 'Kraftwerk',
    tags: ['strings', 'synth-pop', '70s'],
    level: 2,
    blurb:
      'Gentle, bright string-machine chords that swell in, shimmer while they hold and fade slowly.',
    how: 'A saw and a buzzy square an octave apart, thinned out by the HPF, give the bright, light tone of a string machine. The VCA envelope swells each chord in and lets it fade slowly. A delayed LFO 1 adds a faint vibrato once each chord has settled, and CHORUS-D with its two gentlest buttons makes the shimmer. A hall behind it keeps the chords soft at the edges. Compared with the String Machine Ensemble, it is softer, slower and less busy.',
    bpm: 92,
    riff: [
      [0, 60, 3.8],
      [0, 64, 3.8],
      [0, 67, 3.8],
      [4, 57, 3.8],
      [4, 60, 3.8],
      [4, 64, 3.8],
      [8, 53, 3.8],
      [8, 57, 3.8],
      [8, 60, 3.8],
      [8, 65, 3.8],
      [12, 55, 3.8],
      [12, 59, 3.8],
      [12, 62, 3.8],
      [12, 67, 3.8],
    ],
    steps: [
      {
        title: 'Two octaves of buzz',
        module: 'osc',
        why: 'A string machine’s bright, light tone comes from buzzy waves an octave apart.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'osc2.level': 7,
          'osc2.pitch': 12,
          'osc2.toneMod': 5,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1) plays its saw.',
          'osc2.pitch':
            'OSC 2 an octave up, the upper octave that makes it bright. Lower it and the chords get darker and plainer.',
          'osc2.toneMod':
            'cuts a gap into OSC 2’s square so it buzzes like a sawtooth. At 0 the upper octave is a hollow square.',
        },
        listen:
          'a bright, buzzy organ-like chord. Sweep TONE MOD from 0 to 5 to hear the top octave change from hollow to buzzy.',
      },
      {
        title: 'Light and thin',
        module: 'filter',
        why: 'The filters make the chords light and thin, so they float above everything else.',
        set: {
          'vcf.freq': 6,
          'vcf.kybd': 5,
          'hpf.freq': 3.5,
        },
        notes: {
          'vcf.freq': 'the VCF (voltage-controlled filter) takes a little off the top.',
          'vcf.kybd': 'keyboard tracking keeps higher notes bright.',
          'hpf.freq':
            'the HPF (high-pass filter) acts on the mix of all voices and removes bass below 100 Hz. It is why the sound is light and old-fashioned; lower it for a fuller, modern pad.',
        },
        listen: 'the chords losing their body. Pull HPF FREQ back to 0 to hear the weight return.',
      },
      {
        title: 'Swell in, fade slowly',
        module: 'env',
        why: 'The VCA envelope swells each chord in and lets it fade slowly. VCA envelope A 440 ms: the VCA (voltage-controlled amplifier) sets loudness. How slowly each chord swells in.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 5.2,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 6.6,
          'vca.level': 1,
        },
        notes: {
          'vcaEnv.sustain': 'full sustain while held.',
          'vcaEnv.release': 'a slow fade after release.',
        },
        listen: 'chords easing in and fading away rather than starting and stopping.',
      },
      {
        title: 'A late, faint vibrato',
        module: 'lfo',
        why: 'LFO 1 adds a faint vibrato after each chord has started. An LFO (low-frequency oscillator) is a slow wave used to move another control.',
        set: {
          'osc1.pitchMod': 0.8,
          'lfo1.rate': 5.2,
          'lfo1.delay': 3,
        },
        notes: {
          'osc1.pitchMod': 'how far LFO 1 bends the pitch. Only a touch, so it is a faint vibrato.',
          'lfo1.rate': 'about two wobbles a second.',
          'lfo1.delay': 'how long each chord waits before the vibrato fades in.',
        },
        listen:
          'a held chord starting still and then gently wavering. Set DELAY TIME to 0 and it wobbles from the start.',
      },
      {
        title: 'The shimmer',
        module: 'fx',
        why: 'A Dimension-style chorus gives the shimmer. SW1 on, with SW2 already on.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'chorus-d',
          'fx1.chorus-d.sw1': 'ON',
          'fx1.chorus-d.mix': 55,
        },
        notes: {
          'fx1.type': 'on the FX (effects) page, slot 1 loads the dimension chorus.',
          'fx1.chorus-d.sw1':
            'the two gentlest buttons together give a steady shimmer without a seasick swirl.',
          'fx1.chorus-d.mix': 'the shimmer. At 0 you hear two plain, still oscillators.',
        },
        listen:
          'the chords spreading wide and glinting. Switch SW1 off to hear the effect thin out.',
      },
      {
        title: 'Soft edges',
        module: 'fx',
        why: 'A hall keeps the chords soft at the edges.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'hallrev',
          'fx2.hallrev.dcy': 3,
          'fx2.hallrev.mix': 25,
        },
        notes: {
          'fx2.type': 'on the FX page, slot 2 loads a hall reverb.',
          'fx2.hallrev.dcy': 'a long tail.',
          'fx2.hallrev.mix': 'low, the soft tail that joins one chord to the next.',
        },
        listen: 'each chord fading into the next with no gap.',
      },
    ],
    context: {
      'osc2.level':
        'In this sound: the upper octave that makes it bright. Lower it and the chords get darker and plainer.',
      'osc2.toneMod':
        'In this sound: makes OSC 2 buzz like a sawtooth. At 0 the upper octave is a hollow square.',
      'hpf.freq':
        'In this sound: why it sounds light and old-fashioned. Lower it for a fuller, modern pad.',
      'vcaEnv.attack': 'In this sound: how slowly each chord swells in.',
      'lfo1.delay': 'In this sound: how long each chord waits before the vibrato comes in.',
      'fx1.chorus-d.mix': 'In this sound: the shimmer. At 0 you hear two plain, still oscillators.',
      'fx2.hallrev.mix': 'In this sound: the soft tail that joins one chord to the next.',
    },
    tweaks: [
      {
        id: 'fx1.chorus-d.sw3',
        try: 'Switch button 3 on as well',
        hear: 'The gentle shimmer turns into a deeper, busier swirl.',
      },
      {
        id: 'hpf.freq',
        try: 'Move between 1 and 5',
        hear: 'From a full, warm string pad to a thin, distant one.',
      },
      {
        id: 'vcaEnv.attack',
        try: 'Move between 3 and 7',
        hear: 'From a quick bow to chords that take seconds to arrive.',
      },
    ],
  },
  {
    id: 'squelch-glide-lead',
    name: 'Squelchy Gliding Funk Lead',
    ref: 'A rubbery, squelching mono lead that glides and wobbles: Bernie Worrell on Parliament’s "Chocolate City"',
    artist: 'Bernie Worrell',
    tags: ['lead', 'funk', '70s'],
    level: 2,
    blurb:
      'A rubbery, gliding mono lead that squelches on every note and wobbles once it has settled.',
    how: 'One note at a time with portamento, so the line slides from note to note. OSC 1’s sawtooth and square with OSC 2 an octave below give a thick, buzzy tone. A resonant filter, opened by a quick VCF envelope that settles part way down, squelches at the start of each note. LFO 1 adds a vibrato that only arrives after the note has held for a moment, so short notes stay clean and long ones sing.',
    bpm: 100,
    riff: [
      [0, 48, 0.4],
      [0.5, 55, 0.9],
      [1.5, 58, 0.4],
      [2, 60, 0.7],
      [2.75, 58, 0.2],
      [3, 55, 0.9],
      [4, 53, 0.4],
      [4.5, 55, 1.4],
      [6, 58, 0.4],
      [6.5, 60, 0.4],
      [7, 63, 0.9],
    ],
    steps: [
      {
        title: 'One note, sliding',
        module: 'mode',
        why: 'A funk lead plays one note at a time and slides between them.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono',
          'glide.time': 1.6,
        },
        notes: {
          'voice.mode': 'set in POLY EDIT on the display. Only one note plays at a time.',
          'glide.time':
            'the glide time, about a quarter of a second. Every note slides up or down from the last. Longer makes the line lazier and more playful.',
        },
        listen:
          'play a short riff on the default saw and hear each note slide in. Set PORTAMENTO to 0 and the notes jump.',
      },
      {
        title: 'A thick, buzzy tone',
        module: 'osc',
        why: 'This builds a thick, buzzy tone with weight underneath.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': true,
          'osc1.pwm': 2,
          'osc2.level': 7,
          'osc2.pitch': -12,
        },
        notes: {
          'osc1.pulse': 'OSC 1 (oscillator 1) plays both waves together, a thick, bright mix.',
          'osc1.pwm':
            'PWM (pulse width) narrows the square a little, adding a slightly nasal edge.',
          'osc2.pitch':
            'OSC 2 an octave below, the octave that thickens the line and gives it weight without making it a bass.',
        },
        listen: 'a fat, buzzy lead. Pull OSC 2 LEVEL down to hear the weight go.',
      },
      {
        title: 'A resonant filter',
        module: 'filter',
        why: 'Pulling the filter down and raising its resonance gives the envelope a strong peak to sweep.',
        set: {
          'vcf.freq': 3.2,
          'vcf.res': 6.5,
          'vcf.kybd': 4,
        },
        notes: {
          'vcf.freq':
            'the VCF (voltage-controlled filter) pulled well down, so the tone is dark between notes.',
          'vcf.res':
            'resonance, a boost at the cutoff. High, which makes the tone rubbery and vocal. This is how rubbery the squelch will be.',
          'vcf.kybd': 'keyboard tracking, so higher notes open the filter a bit more.',
        },
        listen:
          'a dark, hollow tone with a ringing peak. Sweep FREQ by hand to hear the squelch the envelope will make.',
      },
      {
        title: 'The squelch',
        module: 'env',
        why: 'The filter envelope sweeps the resonant peak on every note: the squelch. VCF envelope A 3 ms: the envelope (attack, decay, sustain, release) rises almost at once.',
        set: {
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 0.8,
          'vcfEnv.decay': 4.4,
          'vcfEnv.sustain': 2.5,
          'vcfEnv.release': 3.4,
          'vcf.env': 5.5,
        },
        notes: {
          'vcf.env': 'how far each note opens the filter. Lower it for a smoother, rounder line.',
          'vcfEnv.decay': 'the length of the squelch as the filter falls back.',
          'vcfEnv.sustain': 'it settles part way down, so held notes stay darker.',
          'vcfEnv.release': 'a quick close after release.',
        },
        listen:
          'a rubbery “wow” at the start of each note. Sweep D while the riff plays to hear it tighten and loosen.',
      },
      {
        title: 'Loudness',
        module: 'amp',
        why: 'The VCA envelope keeps notes at full level and raises the volume, as the resonant filter lets little through. VCA envelope A 1 ms, D 380 ms, S 100 %.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 0.3,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 3,
          'vca.level': 2.5,
        },
        notes: {
          'vcaEnv.sustain':
            'the VCA (voltage-controlled amplifier) sets loudness. Full level at once and held while the key is down.',
          'vcaEnv.release': 'a short release, so notes stop cleanly.',
          'vca.level': 'raised to make up for what the low filter takes away.',
        },
        listen: 'an even level from note to note, with the squelch doing the shaping.',
      },
      {
        title: 'A late vibrato',
        module: 'lfo',
        why: 'LFO 1 adds a vibrato that only arrives on held notes. An LFO (low-frequency oscillator) is a slow wave used to move another control.',
        set: {
          'osc1.pitchMod': 0.9,
          'lfo1.rate': 5.4,
          'lfo1.delay': 3.5,
        },
        notes: {
          'osc1.pitchMod': 'how far LFO 1 bends the pitch.',
          'lfo1.rate': 'a medium wobble speed.',
          'lfo1.delay':
            'how long a note holds before the vibrato comes in, so short notes stay clean and long ones sing.',
        },
        listen:
          'play short notes, then hold one. Only the held note starts to wobble after most of a second.',
      },
    ],
    context: {
      'glide.time':
        'In this sound: the slide between notes. Longer makes the line lazier and more playful.',
      'vcf.res': 'In this sound: how rubbery and vocal the squelch is.',
      'vcf.env': 'In this sound: how far each note opens. Lower it for a smoother, rounder line.',
      'vcfEnv.decay': 'In this sound: the length of the squelch.',
      'osc2.pitch': 'In this sound: the octave below that thickens the line.',
      'lfo1.delay': 'In this sound: how long a note holds before the vibrato comes in.',
    },
    tweaks: [
      {
        id: 'glide.time',
        try: 'Move between 0.5 and 3',
        hear: 'From quick scoops to long, sliding swoops between every note.',
      },
      {
        id: 'vcfEnv.decay',
        try: 'Move between 3 and 6',
        hear: 'A short blip at 3, a slow "wah" on every note at 6.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 8.5',
        hear: 'The squelch starts to whistle.',
      },
    ],
  },
  {
    id: 'ascent-swell-pad',
    name: 'Slow Rising Swell Pad',
    ref: 'Eno’s "An Ending (Ascent)" is the model: chords that take seconds to rise and brighten into a dark reverb',
    artist: 'Brian Eno',
    tags: ['pad', 'ambient', '80s'],
    level: 2,
    blurb:
      'Soft chords that take seconds to rise, brighten as they swell and fade into a long, dark reverb.',
    how: 'There is no attack at all: the VCA envelope takes a couple of seconds to bring each chord in, and the VCF envelope opens the filter just as slowly, so the chord gets brighter as it gets louder. OSC DRIFT lets each voice wander slightly out of tune with the others, which keeps the chord from sounding fixed. A gentle chorus and a long, dark vintage reverb blur the change from one chord to the next.',
    bpm: 60,
    riff: [
      [0, 50, 7.6],
      [0, 57, 7.6],
      [0, 64, 7.6],
      [0, 66, 7.6],
      [8, 47, 7.6],
      [8, 54, 7.6],
      [8, 62, 7.6],
      [8, 66, 7.6],
      [16, 43, 7.6],
      [16, 50, 7.6],
      [16, 59, 7.6],
      [16, 66, 7.6],
      [24, 45, 7.6],
      [24, 52, 7.6],
      [24, 61, 7.6],
      [24, 64, 7.6],
    ],
    steps: [
      {
        title: 'A soft, round tone',
        module: 'osc',
        why: 'The starting point is a warm tone with a little shine on top.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'osc2.level': 6.5,
          'osc2.pitch': 12,
          'vcf.freq': 4.2,
          'vcf.res': 1,
          'vcf.kybd': 5,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1) plays its saw.',
          'osc2.pitch': 'OSC 2 an octave up and quieter, a little shine above the root.',
          'vcf.res':
            'the VCF (voltage-controlled filter) is well down, taking most of the buzz off.',
          'vcf.kybd': 'keyboard tracking keeps higher notes from getting dull.',
        },
        listen:
          'a warm tone with a faint bright edge. It still starts and stops at once; the swell comes later.',
      },
      {
        title: 'Voices slightly out of step',
        module: 'osc',
        why: 'OSC DRIFT keeps the chord from sounding fixed.',
        set: {
          'ui.page': 'poly',
          'voice.drift': 3,
        },
        notes: {
          'voice.drift':
            'set in POLY EDIT on the display. Each voice wanders slightly in pitch on its own, so the chord keeps moving very slightly. Too much and the chord goes sour.',
        },
        listen: 'a slow, faint movement between the notes of a held chord.',
      },
      {
        title: 'Swell in, fade out',
        module: 'env',
        why: 'There is no attack at all: the VCA envelope takes seconds to bring each chord in. VCA envelope A 1.7 s: the VCA (voltage-controlled amplifier) sets loudness. How slowly each chord rises; below about 6 it starts to sound played rather than faded in.',
        set: {
          'env.select': 'vca',
          'env.curves': false,
          'vcaEnv.attack': 7,
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 10,
          'vcaEnv.release': 7.8,
          'vca.level': 1,
        },
        notes: {
          'vcaEnv.sustain': 'full sustain once it arrives.',
          'vcaEnv.release': 'how long each chord hangs on under the next.',
        },
        listen: 'each chord rising out of the last one instead of starting.',
      },
      {
        title: 'Brighten as it swells',
        module: 'env',
        why: 'The VCF envelope opens the filter as slowly as the swell, so the chord gets clearer as it gets louder. VCF envelope A 1.9 s: the filter envelope rises slightly more slowly than the loudness.',
        set: {
          'env.select': 'vcf',
          'env.curves': false,
          'vcfEnv.attack': 7.2,
          'vcfEnv.decay': 7,
          'vcfEnv.sustain': 6,
          'vcfEnv.release': 7.5,
          'vcf.env': 2,
        },
        notes: {
          'vcfEnv.sustain': 'it eases back to a steady brightness while held.',
          'vcfEnv.release': 'the tone darkens slowly as the chord fades.',
          'vcf.env': 'small, which sets how much brighter the chord gets as it swells.',
        },
        listen:
          'a dull start that clears as the chord arrives. Set ENV to 0 and it stays dark throughout.',
      },
      {
        title: 'A gentle chorus',
        module: 'fx',
        why: 'Chorus widens the chord gently.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'chorus-d',
          'fx1.chorus-d.mix': 45,
        },
        notes: {
          'fx1.type':
            'on the FX (effects) page, slot 1 loads a Dimension-style chorus, with button 2 on. It widens without a swirl you can hear.',
        },
        listen: 'the chord getting wider across the speakers. Set MIX to 0 and it narrows.',
      },
      {
        title: 'A long, dark reverb',
        module: 'fx',
        why: 'A long, dark vintage reverb blurs the change from one chord to the next.',
        set: {
          'ui.fxSlot': '2',
          'fx2.type': 'vintagerev',
          'fx2.vintagerev.dcy': 9,
          'fx2.vintagerev.siz': 80,
          'fx2.vintagerev.mix': 42,
        },
        notes: {
          'fx2.type': 'on the FX page, slot 2 loads the vintage room reverb.',
          'fx2.vintagerev.dcy': 'how long the cloud behind the chords lasts.',
          'fx2.vintagerev.siz': 'a big space. Size also sets how long DECAY can go.',
          'fx2.vintagerev.mix': 'how far back the chords sit.',
        },
        listen: 'each chord fading into a soft cloud behind the next one.',
      },
    ],
    context: {
      'vcaEnv.attack':
        'In this sound: how slowly each chord rises. Below 6 it starts to sound played rather than faded in.',
      'vcaEnv.release': 'In this sound: how long each chord hangs on under the next.',
      'vcf.env': 'In this sound: how much brighter the chord gets as it swells.',
      'voice.drift':
        'In this sound: the slight wander between voices. Too much and the chord goes sour.',
      'fx2.vintagerev.dcy': 'In this sound: how long the cloud behind the chords lasts.',
      'fx2.vintagerev.mix': 'In this sound: how far back the chords sit.',
    },
    tweaks: [
      {
        id: 'vcaEnv.attack',
        try: 'Move between 5 and 8',
        hear: 'From a soft swell to chords that take several seconds to arrive.',
      },
      {
        id: 'vcf.freq',
        try: 'Move between 3 and 6',
        hear: 'From a muffled glow to a clear, bright chord.',
      },
      {
        id: 'fx2.vintagerev.dcy',
        try: 'Raise to 15',
        hear: 'Every chord is still sounding when the next but one arrives.',
      },
    ],
  },
  {
    id: 'steel-swell-line',
    name: 'Swelled Steel Melody',
    ref: 'Notes that fade in on a volume swell and bend into each other, like a pedal steel in ambient Americana',
    artist: 'Ambient pedal steel',
    tags: ['lead', 'ambient', '00s'],
    level: 3,
    blurb:
      'A slow single-note melody where each note fades in, bends into the next and trails off into echoes.',
    how: 'This is a pedal-steel style line: notes are swelled in rather than picked and slide into each other. MONO-2 puts two slightly detuned voices on one note, and PORTAMENTO makes every change of note a bend. A curved VCA attack stands in for the volume pedal. A late vibrato, a dark echo and a hall wash the line out behind itself.',
    bpm: 60,
    riff: [
      [0, 62, 1.9],
      [2, 66, 0.9],
      [3, 64, 2.9],
      [6, 69, 1.9],
      [8, 67, 1.4],
      [9.5, 66, 0.4],
      [10, 64, 3.8],
      [14, 62, 1.9],
    ],
    steps: [
      {
        title: 'One note, two voices, sliding',
        module: 'mode',
        why: 'A pedal-steel style line plays one note at a time and bends into each new note.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono2',
          'voice.detune': 0.8,
          'glide.time': 1.9,
        },
        notes: {
          'voice.mode':
            'set in POLY EDIT on the display. One note at a time, with two voices stacked on it.',
          'voice.detune': 'the two voices a few cents apart, a slight thickening.',
          'glide.time':
            'each new note bends from the last, as a steel player slides the bar. The speed of the bends: short gives a quick slide, long makes the line moan.',
        },
        listen: 'play a slow melody on the default saw and hear each note slide in.',
      },
      {
        title: 'A glassy string',
        module: 'osc',
        why: 'This builds a glassy string tone.',
        set: {
          'osc1.saw': true,
          'osc1.pulse': false,
          'osc2.level': 5,
          'osc2.pitch': 12,
          'vcf.twoPole': true,
          'vcf.freq': 5,
          'vcf.res': 1.5,
          'vcf.kybd': 6,
        },
        notes: {
          'osc1.saw': 'OSC 1 (oscillator 1) plays its saw.',
          'osc2.pitch': 'OSC 2 an octave up and quiet, a little glass on top.',
          'vcf.twoPole':
            'the VCF (voltage-controlled filter) switches to 2-pole, 12 dB per octave, a gentler slope that keeps some brightness.',
          'vcf.kybd': 'part open, a touch of resonance, keyboard tracking.',
        },
        listen: 'bright enough to sound like a string, soft enough not to buzz.',
      },
      {
        title: 'The volume pedal',
        module: 'env',
        why: 'The VCA envelope stands in for the volume pedal. VCA envelope A 690 ms: the VCA (voltage-controlled amplifier) sets loudness. How long each swell takes.',
        set: {
          'env.select': 'vca',
          'env.curves': true,
          'vcaEnv.attack': 5.8,
          'vcaEnv.decay': 6,
          'vcaEnv.sustain': 9,
          'vcaEnv.release': 6.4,
          'vca.level': 1,
          'vcaEnv.attackCurve': 7.5,
        },
        notes: {
          'vcaEnv.release': 'a small settle, a high hold and a long fade.',
          'vcaEnv.attackCurve':
            'with CURVES the faders set each stage’s shape. Above 5 the note creeps in and then rises, like a pedal pushed down slowly.',
        },
        listen:
          'each note fading in with no attack. Move the A curve to 3 and the notes jump in, more like a picked guitar.',
      },
      {
        title: 'A late vibrato',
        module: 'lfo',
        why: 'LFO 1 adds a vibrato that starts late, like a hand rocking the bar. An LFO (low-frequency oscillator) is a slow wave used to move another control.',
        set: {
          'osc1.pitchMod': 0.7,
          'lfo1.rate': 4.6,
          'lfo1.delay': 4.5,
        },
        notes: {
          'osc1.pitchMod': 'a touch of pitch movement.',
          'lfo1.rate': 'a slow waver, a little over one cycle a second.',
          'lfo1.delay': 'how long a note holds before it begins to waver.',
        },
        listen: 'a held note starting still and slowly beginning to waver.',
      },
      {
        title: 'A dark echo',
        module: 'fx',
        why: 'Echoes trail behind each note and grow darker.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'b',
          'fx1.type': 'delay',
          'fx1.delay.tim': 520,
          'fx1.delay.mix': 28,
          'fx1.delay.fbl': 45,
          'fx1.delay.fhc': 3000,
        },
        notes: {
          'fx1.type': 'on the FX (effects) page, slot 1 loads the stereo delay.',
          'fx1.delay.mix': 'about half a second between repeats, sitting behind the line.',
          'fx1.delay.fbl': 'on page 8-12. How many echoes trail behind each note.',
          'fx1.delay.fhc':
            'takes treble out of each repeat, so the echoes grow duller as they fade, like tape.',
        },
        listen: 'a string of darker and darker echoes after each phrase.',
      },
      {
        title: 'Wash it out',
        module: 'fx',
        why: 'A hall washes the line out behind itself.',
        set: {
          'ui.fxSlot': '2',
          'ui.fxPart': 'a',
          'fx2.type': 'hallrev',
          'fx2.hallrev.dcy': 4,
          'fx2.hallrev.mix': 38,
        },
        notes: {
          'fx2.type':
            'on the FX page, slot 2 loads a hall reverb. The routing is M-1, so the echoes go into the hall.',
          'fx2.hallrev.dcy': 'a long tail.',
          'fx2.hallrev.mix': 'how washed out the line is.',
        },
        listen: 'the line trailing off into a soft wash after you stop playing.',
      },
    ],
    context: {
      'glide.time':
        'In this sound: the speed of the bends. Short gives a quick slide at the start of each note, long makes the line moan.',
      'vcaEnv.attackCurve':
        'In this sound: the volume pedal. Above 5 the note creeps in and then rises.',
      'vcaEnv.attack': 'In this sound: how long each swell takes.',
      'lfo1.delay': 'In this sound: how long a note holds before it begins to waver.',
      'fx1.delay.fbl': 'In this sound: how many echoes trail behind each note.',
      'fx2.hallrev.mix': 'In this sound: how washed out the line is.',
    },
    tweaks: [
      {
        id: 'glide.time',
        try: 'Move between 1 and 3',
        hear: 'From a quick slide into each note to slow, crying bends.',
      },
      {
        id: 'vcaEnv.attack',
        try: 'Move between 4 and 7',
        hear: 'From a soft pick to a swell with no start at all.',
      },
      {
        id: 'fx1.delay.fbl',
        try: 'Raise to 70',
        hear: 'The echoes build into a wash under the melody.',
      },
    ],
  },
  {
    id: 'fireflies-glow-lead',
    name: 'Firefly Glow Lead',
    ref: 'A bright, sweet, twinkling lead with a soft echo, the wide-eyed sound of Owl City’s "Fireflies"',
    artist: 'Owl City',
    tags: ['lead', 'electropop', '00s'],
    level: 2,
    blurb: 'A bright, sweet, twinkling lead with a soft echo, for a wide-eyed melody.',
    how: 'A sawtooth with OSC 2 an octave up and a little quieter gives a bright, sweet tone. A short stereo delay repeats each note softly, and a plate reverb adds sparkle.',
    bpm: 90,
    riff: [
      [0, 74, 0.45],
      [0.5, 76, 0.45],
      [1, 79, 0.9],
      [2, 81, 0.45],
      [2.5, 79, 0.45],
      [3, 76, 0.9],
      [4, 74, 0.45],
      [4.5, 72, 0.45],
      [5, 74, 1.9],
    ],
    steps: [
      {
        title: 'Sweet and bright',
        module: 'osc',
        why: 'OSC 2 adds a sawtooth an octave up.',
        set: {
          'osc2.level': 7.5,
          'osc2.pitch': 12,
          'vcf.freq': 7,
          'vcf.kybd': 6,
        },
        notes: {
          'osc2.level': 'a little under OSC 1.',
          'osc2.pitch': 'an octave up.',
          'vcf.freq': 'bright.',
          'vcf.kybd': 'the filter follows the melody.',
        },
        listen: 'a bright, sweet tone.',
      },
      {
        title: 'A soft echo',
        module: 'fx',
        why: 'Slot 1 echoes each note softly.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'delay',
          'fx1.delay.tim': 500,
          'fx1.delay.mix': 25,
        },
        notes: {
          'fx1.type': 'the stereo delay.',
          'fx1.delay.tim': 'about a dotted eighth at this tempo.',
          'fx1.delay.mix': 'a soft echo behind the melody.',
        },
        listen: 'each note repeating softly.',
      },
      {
        title: 'Sparkle',
        module: 'fx',
        why: 'Slot 2 adds a plate reverb.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '2',
          'ui.fxPart': 'a',
          'fx2.type': 'platerev',
          'fx2.platerev.dcy': 2.5,
          'fx2.platerev.mix': 25,
        },
        notes: {
          'fx2.type': 'a plate reverb, bright.',
          'fx2.platerev.dcy': 'a medium tail.',
          'fx2.platerev.mix': 'a little sparkle.',
        },
        listen: 'a twinkling lead.',
      },
    ],
    context: {
      'fx1.delay.mix': 'In this sound: how loud the echo is.',
    },
    tweaks: [
      {
        id: 'fx1.delay.mix',
        try: 'Move between 10 and 50',
        hear: 'From a hint of echo to a cascade.',
      },
      {
        id: 'osc2.pitch',
        try: 'Set to 7',
        hear: 'A fifth up: a sweeter, chiming tone.',
      },
    ],
  },
  {
    id: 'such-great-heights-bleep',
    name: 'Bleeping Indie Lead',
    ref: 'Chirpy home-computer bleeps bouncing side to side, as on The Postal Service’s "Such Great Heights"',
    artist: 'The Postal Service',
    tags: ['lead', 'indietronica', '00s'],
    level: 2,
    blurb: 'A short, chirpy, bleeping lead that dances over a glitchy beat.',
    how: 'A square wave plucked short by the filter envelope bleeps. A ping-pong delay bounces the bleeps from side to side, and a little Decimator crunch makes them sound like a home computer.',
    bpm: 118,
    riff: [
      [0, 76, 0.2],
      [0.25, 79, 0.2],
      [0.5, 76, 0.2],
      [1, 74, 0.2],
      [1.5, 72, 0.2],
      [2, 76, 0.2],
      [2.5, 79, 0.2],
      [3, 81, 0.2],
      [3.5, 79, 0.2],
    ],
    steps: [
      {
        title: 'A square',
        module: 'osc',
        why: 'OSC 1 plays a square.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
        },
        notes: {
          'osc1.pulse': 'the square in place of the sawtooth.',
        },
        listen: 'a hollow tone.',
      },
      {
        title: 'Bleep',
        module: 'filter',
        why: 'A short filter envelope makes each note a bleep. VCF envelope A 0 (1 ms), D 3.5 (120 ms), S 0 %. VCA envelope D 4 (180 ms), S 0 %.',
        set: {
          'env.select': 'vcf',
          'vcf.freq': 4.5,
          'vcf.env': 6,
          'vcf.kybd': 7,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 3.5,
          'vcfEnv.sustain': 0,
          'vcaEnv.decay': 4,
          'vcaEnv.sustain': 0,
        },
        notes: {
          'vcf.freq': 'lowish.',
          'vcf.env': 'a quick opening.',
          'vcf.kybd': 'high notes stay bright.',
          'vcfEnv.sustain': 'snaps open and shut.',
          'vcaEnv.sustain': 'short notes.',
        },
        listen: 'chirpy bleeps.',
      },
      {
        title: 'Bounce and crunch',
        module: 'fx',
        why: 'A ping-pong delay, crunched a little.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'decimdelay',
          'fx1.decimdelay.tim': 254,
          'fx1.decimdelay.mix': 35,
          'fx1.decimdelay.brc': 10,
        },
        notes: {
          'fx1.type': 'the Decimator delay.',
          'fx1.decimdelay.tim': 'an eighth note.',
          'fx1.decimdelay.mix': 'clearly heard.',
          'fx1.decimdelay.brc': 'a little crunch.',
        },
        listen: 'bleeps bouncing and crunching.',
      },
    ],
    context: {
      'fx1.decimdelay.brc': 'In this sound: how crunchy the echoes are. Fewer bits is crunchier.',
    },
    tweaks: [
      {
        id: 'fx1.decimdelay.brc',
        try: 'Move between 4 and 20',
        hear: 'From a gritty, broken echo to a clean one.',
      },
      {
        id: 'vcfEnv.decay',
        try: 'Raise to 5',
        hear: 'Rounder, longer bleeps.',
      },
    ],
  },
  {
    id: 'sun-and-moon-lead',
    name: 'Euphoric Trance Lead',
    ref: 'Six detuned voices soaring in a big hall: an Above & Beyond lead of the "Sun & Moon" sort',
    artist: 'Above & Beyond',
    tags: ['lead', 'trance', '10s'],
    level: 2,
    blurb: 'A huge, wide, soaring trance lead drenched in hall reverb.',
    how: 'UNISON-6 stacks six detuned voices on one note for a huge, wide lead. A hall reverb and a long delay put it in a stadium, and a short portamento joins the notes.',
    bpm: 132,
    riff: [
      [0, 76, 0.9],
      [1, 79, 0.45],
      [1.5, 81, 0.45],
      [2, 83, 1.4],
      [3.5, 81, 0.45],
      [4, 79, 0.9],
      [5, 76, 0.9],
      [6, 74, 1.9],
    ],
    steps: [
      {
        title: 'Six voices on one note',
        module: 'mode',
        why: 'Six detuned voices stacked on one note.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'uni6',
          'voice.detune': 3,
          'glide.time': 0.8,
          'osc2.level': 8,
        },
        notes: {
          'voice.mode': 'six voices per note.',
          'voice.detune': 'a wide spread.',
          'glide.time': 'a short slide.',
          'osc2.level': 'OSC 2’s sawtooth too.',
        },
        listen: 'a huge, wide lead.',
      },
      {
        title: 'A stadium',
        module: 'fx',
        why: 'A delay into a hall.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '2',
          'ui.fxPart': 'a',
          'fx1.type': 'delay',
          'fx1.delay.tim': 341,
          'fx1.delay.mix': 22,
          'fx2.type': 'hallrev',
          'fx2.hallrev.dcy': 3.8,
          'fx2.hallrev.mix': 35,
        },
        notes: {
          'fx1.type': 'the stereo delay.',
          'fx1.delay.tim': 'a dotted eighth.',
          'fx1.delay.mix': 'behind the lead.',
          'fx2.type': 'a hall reverb.',
          'fx2.hallrev.dcy': 'long.',
          'fx2.hallrev.mix': 'big.',
        },
        listen: 'a soaring lead in a vast space.',
      },
    ],
    context: {
      'voice.detune': 'In this sound: how wide the stack is.',
    },
    tweaks: [
      {
        id: 'voice.detune',
        try: 'Move between 1 and 6',
        hear: 'From a thick lead to a huge, chorused wall.',
      },
      {
        id: 'voice.mode',
        try: 'Set to UNISON-12',
        hear: 'Twelve voices: even bigger.',
      },
    ],
  },
  {
    id: 'clarity-pluck-lead',
    name: 'Bright EDM Pluck Lead',
    ref: 'A bright, punchy plucked lead ringing into a wide reverb, made for EDM like Zedd’s "Clarity"',
    artist: 'Zedd',
    tags: ['lead', 'electro house', '10s'],
    level: 2,
    blurb: 'A bright, punchy, plucked lead that rings into a wide reverb.',
    how: 'Two sawtooths an octave apart, plucked by the filter envelope with a curved, snappy decay, ring into a plate reverb. UNISON-2 thickens each note.',
    bpm: 128,
    riff: [
      [0, 72, 0.4],
      [0.5, 76, 0.4],
      [1, 79, 0.4],
      [1.5, 84, 0.4],
      [2, 83, 0.4],
      [2.5, 79, 0.4],
      [3, 76, 0.4],
      [3.5, 74, 0.4],
    ],
    steps: [
      {
        title: 'Thick and bright',
        module: 'osc',
        why: 'Two voices per note, and OSC 2 an octave up.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'uni2',
          'voice.detune': 1.5,
          'osc2.level': 7,
          'osc2.pitch': 12,
        },
        notes: {
          'voice.mode': 'two voices per note.',
          'voice.detune': 'a little spread.',
          'osc2.level': 'OSC 2 joins.',
          'osc2.pitch': 'an octave up.',
        },
        listen: 'a thick, bright tone.',
      },
      {
        title: 'A snappy pluck',
        module: 'filter',
        why: 'The filter envelope plucks, with a curve for snap. VCF envelope A 0 (1 ms), D 4.5 (260 ms), S 2 (20 %) CURVES on: shows the curve faders. VCF envelope D 1 (fast start): falls fast at first, for snap.',
        set: {
          'env.select': 'vcf',
          'vcf.freq': 4,
          'vcf.env': 6.5,
          'vcf.kybd': 6,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 4.5,
          'vcfEnv.sustain': 2,
          'env.curves': true,
          'vcfEnv.decayCurve': 1,
        },
        notes: {
          'vcf.freq': 'lowish.',
          'vcf.env': 'a big opening.',
          'vcf.kybd': 'high notes stay bright.',
          'vcfEnv.sustain': 'quick.',
        },
        listen: 'a punchy pluck on every note.',
      },
      {
        title: 'Ring',
        module: 'fx',
        why: 'A plate reverb.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'platerev',
          'fx1.platerev.dcy': 2.2,
          'fx1.platerev.mix': 30,
        },
        notes: {
          'fx1.type': 'a plate reverb.',
          'fx1.platerev.dcy': 'a medium tail.',
          'fx1.platerev.mix': 'a bright ring.',
        },
        listen: 'plucks ringing into a wide space.',
      },
    ],
    context: {
      'vcfEnv.decayCurve': 'In this sound: the snap: lower falls faster at first.',
    },
    tweaks: [
      {
        id: 'vcfEnv.decayCurve',
        try: 'Move between 0 and 5',
        hear: 'From a snappy pluck to a softer, rounder one.',
      },
      {
        id: 'vcf.env',
        try: 'Move between 4 and 8',
        hear: 'From a soft pluck to a bright, biting one.',
      },
    ],
  },
  {
    id: 'watercolour-lead',
    name: 'Rolling Drum-and-Bass Lead',
    ref: 'A gritty, driven sync lead ripping over fast breakbeats, from the era of Pendulum’s "Watercolour"',
    artist: 'Pendulum',
    tags: ['lead', 'drum and bass', '10s'],
    level: 3,
    blurb: 'A bright, gritty, heavily driven lead that rips over fast breakbeats.',
    how: 'UNISON-4 with OSC 2 synced makes a thick, tearing lead, and the MultiBandDist distortion in slot 1 drives it hard. The high-pass filter thins the bottom so it sits above the bass.',
    bpm: 174,
    riff: [
      [0, 69, 0.45],
      [0.5, 72, 0.45],
      [1, 76, 0.9],
      [2, 74, 0.45],
      [2.5, 72, 0.45],
      [3, 69, 0.9],
    ],
    steps: [
      {
        title: 'Thick and tearing',
        module: 'osc',
        why: 'Four voices per note, with OSC 2 synced and a fifth up.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'uni4',
          'voice.detune': 2.5,
          'osc2.sync': true,
          'osc2.pitch': 7,
          'osc2.level': 8,
        },
        notes: {
          'voice.mode': 'four voices per note.',
          'voice.detune': 'a spread.',
          'osc2.sync': 'OSC 2 restarts with OSC 1.',
          'osc2.pitch': 'a fifth up, for a tearing edge.',
          'osc2.level': 'OSC 2 joins.',
        },
        listen: 'a thick, nasal, tearing lead.',
      },
      {
        title: 'Thin the bottom',
        module: 'filter',
        why: 'The high-pass filter takes away the lows.',
        set: {
          'hpf.freq': 4,
        },
        notes: {
          'hpf.freq': 'the lows below this go.',
        },
        listen: 'a lead sitting above the bass.',
      },
      {
        title: 'Drive',
        module: 'fx',
        why: 'Slot 1 drives the lead hard.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'mulbnddist',
        },
        notes: {
          'fx1.type': 'the multiband distortion.',
        },
        listen: 'a bright, gritty, ripping lead.',
      },
    ],
    context: {
      'hpf.freq': 'In this sound: how much of the bottom is cut away.',
    },
    tweaks: [
      {
        id: 'osc2.pitch',
        try: 'Move between 0 and 12',
        hear: 'Each place a different sync colour.',
      },
      {
        id: 'hpf.freq',
        try: 'Move between 2 and 6',
        hear: 'From a full lead to a thin, piercing one.',
      },
    ],
  },
  {
    id: 'cosmic-girl-lead',
    name: 'Acid-Jazz Synth Lead',
    ref: 'A warm, round, swooping lead with a filter bloom, for a disco-funk solo like Jamiroquai’s "Cosmic Girl"',
    artist: 'Jamiroquai',
    tags: ['lead', 'acid jazz', '90s'],
    level: 2,
    blurb: 'A warm, round, swooping lead with a filter bloom, for a disco-funk solo.',
    how: 'MONO with a sawtooth and a square an octave down gives a round lead, portamento swoops between notes, and the filter blooms a little on each one. A chorus widens it.',
    bpm: 120,
    riff: [
      [0, 69, 0.45],
      [0.5, 72, 0.45],
      [1, 74, 0.45],
      [1.5, 76, 0.9],
      [2.5, 74, 0.45],
      [3, 72, 0.45],
      [3.5, 69, 0.45],
      [4, 67, 0.9],
      [5, 69, 1.9],
    ],
    steps: [
      {
        title: 'Round',
        module: 'osc',
        why: 'One note at a time, a square an octave down under the sawtooth.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono',
          'glide.time': 2,
          'osc2.level': 7.5,
          'osc2.pitch': -12,
        },
        notes: {
          'voice.mode': 'one note, one voice.',
          'glide.time': 'a swoop between notes.',
          'osc2.level': 'OSC 2 joins.',
          'osc2.pitch': 'an octave down.',
        },
        listen: 'a round, swooping lead.',
      },
      {
        title: 'Bloom',
        module: 'filter',
        why: 'The filter blooms on each note. VCF envelope A 2 (30 ms), D 5 (380 ms), S 5 (50 %)',
        set: {
          'env.select': 'vcf',
          'vcf.freq': 5,
          'vcf.res': 3,
          'vcf.env': 4,
          'vcf.kybd': 7,
          'vcfEnv.attack': 2,
          'vcfEnv.decay': 5,
          'vcfEnv.sustain': 5,
        },
        notes: {
          'vcf.freq': 'middling.',
          'vcf.res': 'a little peak.',
          'vcf.env': 'a bloom.',
          'vcf.kybd': 'the filter follows the melody.',
          'vcfEnv.sustain': 'a quick bloom that settles.',
        },
        listen: 'each note opening up.',
      },
      {
        title: 'Wide',
        module: 'fx',
        why: 'A stereo chorus.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'chorus',
          'fx1.chorus.mix': 35,
        },
        notes: {
          'fx1.type': 'the stereo chorus.',
          'fx1.chorus.mix': 'a gentle widening.',
        },
        listen: 'a wide, warm lead.',
      },
    ],
    context: {
      'glide.time': 'In this sound: how much the lead swoops.',
    },
    tweaks: [
      {
        id: 'glide.time',
        try: 'Move between 1 and 3.5',
        hear: 'From a quick scoop to long, lazy swoops.',
      },
      {
        id: 'vcf.res',
        try: 'Move between 1 and 6',
        hear: 'From smooth to a vocal, wah-like lead.',
      },
    ],
  },
  {
    id: 'pursuit-dark-bass',
    name: 'Dark Techno Bass',
    ref: 'Hard, dark, overdriven bass stalking in a menacing pulse, with Gesaffelstein’s "Pursuit" in mind',
    artist: 'Gesaffelstein',
    tags: ['bass', 'techno', '10s'],
    level: 2,
    blurb: 'A hard, dark, distorted bass that stalks in a menacing pulse.',
    how: 'A sawtooth and a square an octave down, through a dark filter with a short pluck, pulse in a menacing rhythm, and the RackAmp in slot 1 overdrives them into a dark snarl.',
    bpm: 124,
    riff: [
      [0, 36, 0.2],
      [0.5, 36, 0.2],
      [0.75, 36, 0.2],
      [1.5, 39, 0.2],
      [2, 36, 0.2],
      [2.5, 36, 0.2],
      [2.75, 34, 0.2],
      [3.5, 36, 0.2],
    ],
    steps: [
      {
        title: 'Weight',
        module: 'osc',
        why: 'A square an octave down, one note at a time.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono',
          'osc1.pulse': true,
          'osc2.level': 7,
          'osc2.pitch': -12,
        },
        notes: {
          'voice.mode': 'one note, one voice.',
          'osc1.pulse': 'the square joins the sawtooth.',
          'osc2.level': 'OSC 2 joins.',
          'osc2.pitch': 'an octave down.',
        },
        listen: 'a heavy, buzzing note.',
      },
      {
        title: 'Stalk',
        module: 'filter',
        why: 'A dark filter and a short pluck. VCF envelope A 0 (1 ms), D 4 (180 ms), S 1 (10 %) VCA envelope D 4.5 (260 ms), S 4 (40 %)',
        set: {
          'env.select': 'vcf',
          'vcf.freq': 3,
          'vcf.res': 3,
          'vcf.env': 4,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 4,
          'vcfEnv.sustain': 1,
          'vcaEnv.decay': 4.5,
          'vcaEnv.sustain': 4,
        },
        notes: {
          'vcf.freq': 'dark.',
          'vcf.res': 'a little ring.',
          'vcf.env': 'a pluck.',
          'vcfEnv.sustain': 'short.',
          'vcaEnv.sustain': 'short notes.',
        },
        listen: 'a dark, stalking pulse.',
      },
      {
        title: 'Snarl',
        module: 'fx',
        why: 'Slot 1 overdrives the bass.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'rackamp',
        },
        notes: {
          'fx1.type': 'the rack amp.',
        },
        listen: 'a menacing, distorted snarl.',
      },
    ],
    context: {
      'vcf.freq': 'In this sound: how dark the bass is.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Move between 2 and 4.5',
        hear: 'From a sub growl to a buzzing snarl.',
      },
      {
        id: 'fx1.type',
        try: 'Set to NONE',
        hear: 'The clean bass, without the amp.',
      },
    ],
  },
  {
    id: 'cockney-thug-wobble',
    name: 'Wobbling Dubstep Bass',
    ref: 'A deep, rubbery bass that wobbles in time, the 2000s dubstep of Rusko’s "Cockney Thug"',
    artist: 'Rusko',
    tags: ['bass', 'dubstep', '00s'],
    level: 3,
    blurb: 'A deep, rubbery bass whose filter wobbles in time.',
    how: 'LFO 1 on SQUARE moves the filter between dark and open, so held notes wobble. LFO 1 is chosen with LFO SELECT on the VCF EDIT page, and resonance makes each wobble talk.',
    bpm: 140,
    riff: [
      [0, 31, 1.9],
      [2, 31, 0.9],
      [3, 34, 0.9],
      [4, 29, 1.9],
      [6, 36, 1.9],
    ],
    steps: [
      {
        title: 'A fat bass',
        module: 'osc',
        why: 'One note, two sawtooths an octave apart.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono2',
          'osc2.level': 7,
          'osc2.pitch': -12,
        },
        notes: {
          'voice.mode': 'one note, two voices.',
          'osc2.level': 'OSC 2 joins.',
          'osc2.pitch': 'an octave down.',
        },
        listen: 'a fat, deep note.',
      },
      {
        title: 'The wobble',
        module: 'lfo',
        why: 'LFO 1 on SQUARE moves the filter.',
        set: {
          'ui.page': 'vcf',
          'vcf.lfoSel': 'lfo1',
          'lfo1.shape': 'sq',
          'lfo1.rate': 4.5,
          'vcf.lfo': 6,
          'vcf.freq': 3,
          'vcf.res': 5,
        },
        notes: {
          'vcf.lfoSel': 'the filter listens to LFO 1.',
          'lfo1.shape': 'jumps between two places.',
          'lfo1.rate': 'a few wobbles a second.',
          'vcf.lfo': 'a big sweep.',
          'vcf.freq': 'dark.',
          'vcf.res': 'a talking peak.',
        },
        listen: 'a deep, wobbling bass.',
      },
      {
        title: 'Weight and grit',
        module: 'fx',
        why: 'A little drive.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'mulbnddist',
          'fx1.level': 7,
        },
        notes: {
          'fx1.type': 'the multiband distortion.',
          'fx1.level': 'a little lower, to keep the wobble in hand.',
        },
        listen: 'a gritty, rubbery wobble.',
      },
    ],
    context: {
      'lfo1.rate': 'In this sound: how fast the bass wobbles.',
    },
    tweaks: [
      {
        id: 'lfo1.rate',
        try: 'Move between 3.5 and 5.5',
        hear: 'From a slow “wub” to a fast stutter.',
      },
      {
        id: 'lfo1.shape',
        try: 'Set to TRIANGLE',
        hear: 'A smooth sweep in place of the jumps.',
      },
    ],
  },
  {
    id: 'poney-distorted-bass',
    name: 'Distorted Electro Riff Bass',
    ref: 'A brash, fuzzy riff that pounds like a rock guitar, the electroclash attack of Vitalic’s "Poney Part 1"',
    artist: 'Vitalic',
    tags: ['bass', 'electroclash', '00s'],
    level: 2,
    blurb: 'A brash, fuzzy, overdriven synth riff that pounds like a rock guitar.',
    how: 'UNISON-2 sawtooths with a short filter bark, driven through the MultiBandDist, give a brash, fuzzy riff that pounds like a distorted guitar.',
    bpm: 128,
    riff: [
      [0, 40, 0.4],
      [0.5, 40, 0.4],
      [1, 43, 0.4],
      [1.5, 40, 0.4],
      [2, 45, 0.4],
      [2.5, 43, 0.4],
      [3, 40, 0.4],
      [3.5, 38, 0.4],
    ],
    steps: [
      {
        title: 'Thick',
        module: 'mode',
        why: 'Two voices per note.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'uni2',
          'voice.detune': 2,
        },
        notes: {
          'voice.mode': 'two voices per note.',
          'voice.detune': 'a spread.',
        },
        listen: 'a thick sawtooth.',
      },
      {
        title: 'Bark',
        module: 'filter',
        why: 'A short bark. VCF envelope A 0 (1 ms), D 4.5 (260 ms), S 4 (40 %)',
        set: {
          'env.select': 'vcf',
          'vcf.freq': 4.5,
          'vcf.env': 4,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 4.5,
          'vcfEnv.sustain': 4,
        },
        notes: {
          'vcf.freq': 'middling.',
          'vcf.env': 'a bark.',
          'vcfEnv.sustain': 'quick, settling fairly open.',
        },
        listen: 'a barking riff.',
      },
      {
        title: 'Fuzz',
        module: 'fx',
        why: 'The multiband distortion.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'mulbnddist',
        },
        notes: {
          'fx1.type': 'the multiband distortion.',
        },
        listen: 'a brash, fuzzy riff.',
      },
    ],
    context: {
      'vcf.env': 'In this sound: how hard the riff barks.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Move between 3.5 and 6',
        hear: 'From a muffled fuzz to a ripping one.',
      },
      {
        id: 'voice.detune',
        try: 'Raise to 4',
        hear: 'A wider, more chorused riff.',
      },
    ],
  },
  {
    id: 'pull-up-bumper-bass',
    name: 'Springy Dub Bass',
    ref: 'A deep, springy synth bass with a dark dub echo, for early-1980s post-disco grooves',
    artist: 'Post-disco',
    tags: ['bass', 'post-disco', '80s'],
    level: 2,
    blurb: 'A deep, springy, dub-flavoured synth bass with an echo.',
    how: 'A square and a sawtooth an octave down, through a dark filter with resonance and a springy envelope, give a deep, rubbery bass, and a dark delay adds a dub echo.',
    bpm: 112,
    riff: [
      [0, 38, 0.4],
      [0.75, 38, 0.2],
      [1, 41, 0.4],
      [2, 43, 0.4],
      [2.5, 41, 0.2],
      [3, 38, 0.4],
      [3.5, 36, 0.4],
    ],
    steps: [
      {
        title: 'Deep',
        module: 'osc',
        why: 'A square with a sawtooth an octave down.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono',
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc2.level': 7,
          'osc2.pitch': -12,
        },
        notes: {
          'voice.mode': 'one note, one voice.',
          'osc1.pulse': 'OSC 1 on its square.',
          'osc2.level': 'OSC 2 joins.',
          'osc2.pitch': 'an octave down.',
        },
        listen: 'a deep, hollow bass.',
      },
      {
        title: 'Spring',
        module: 'filter',
        why: 'Resonance and a springy envelope. VCF envelope A 0 (1 ms), D 4.8 (330 ms), S 1 (10 %)',
        set: {
          'env.select': 'vcf',
          'vcf.freq': 3.2,
          'vcf.res': 5,
          'vcf.env': 4.5,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 4.8,
          'vcfEnv.sustain': 1,
        },
        notes: {
          'vcf.freq': 'dark.',
          'vcf.res': 'a ring.',
          'vcf.env': 'a spring.',
          'vcfEnv.sustain': 'quick.',
        },
        listen: 'a rubbery bass.',
      },
      {
        title: 'Dub echo',
        module: 'fx',
        why: 'A dark delay.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'b',
          'fx1.type': 'delay',
          'fx1.delay.tim': 402,
          'fx1.delay.mix': 18,
          'fx1.delay.fhc': 1500,
        },
        notes: {
          'fx1.type': 'the stereo delay.',
          'fx1.delay.tim': 'a dotted eighth.',
          'fx1.delay.mix': 'a quiet echo.',
          'fx1.delay.fhc': 'on page 8-12, the echoes darken.',
        },
        listen: 'a deep, springy bass with a dub echo.',
      },
    ],
    context: {
      'vcf.res': 'In this sound: how rubbery the bass is.',
    },
    tweaks: [
      {
        id: 'fx1.delay.mix',
        try: 'Move between 0 and 40',
        hear: 'From dry to a deep dub echo.',
      },
      {
        id: 'vcf.res',
        try: 'Move between 3 and 7',
        hear: 'From a firm thump to a wet squelch.',
      },
    ],
  },
  {
    id: 'feel-so-real-bass',
    name: 'Boogie Slap-Synth Bass',
    ref: 'A bright synth bass that snaps and pops like a slapped string, for a busy 1980s boogie line',
    artist: 'Boogie',
    tags: ['bass', 'boogie', '80s'],
    level: 2,
    blurb: 'A bright, snapping synth bass that pops like a slapped string.',
    how: 'A sawtooth with OSC 2’s square an octave up, plucked by a fast, curved filter envelope with resonance, snaps like a slapped bass for a busy boogie line.',
    bpm: 112,
    riff: [
      [0, 36, 0.4],
      [0.5, 48, 0.2],
      [0.75, 46, 0.2],
      [1, 43, 0.4],
      [1.75, 36, 0.2],
      [2, 39, 0.4],
      [2.5, 41, 0.4],
      [3, 43, 0.4],
      [3.5, 48, 0.4],
    ],
    steps: [
      {
        title: 'Bright',
        module: 'osc',
        why: 'OSC 2 an octave up for a bright top.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono',
          'osc2.level': 6,
          'osc2.pitch': 12,
          'osc2.toneMod': 5,
        },
        notes: {
          'voice.mode': 'one note, one voice.',
          'osc2.level': 'quieter.',
          'osc2.pitch': 'an octave up.',
          'osc2.toneMod': 'OSC 2 closer to a square.',
        },
        listen: 'a bright bass.',
      },
      {
        title: 'Snap',
        module: 'filter',
        why: 'A fast, curved filter envelope with resonance. VCF envelope A 0 (1 ms), D 4.5 (260 ms), S 1 (10 %) CURVES on: shows the curve faders. VCF envelope D 0.5 (fast start): fast at first, for a snap.',
        set: {
          'env.select': 'vcf',
          'vcf.freq': 3.5,
          'vcf.res': 4,
          'vcf.env': 5.5,
          'vcf.kybd': 5,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 4.5,
          'vcfEnv.sustain': 1,
          'env.curves': true,
          'vcfEnv.decayCurve': 0.5,
        },
        notes: {
          'vcf.freq': 'lowish.',
          'vcf.res': 'a ring.',
          'vcf.env': 'a strong snap.',
          'vcf.kybd': 'the filter follows the line.',
          'vcfEnv.sustain': 'quick.',
        },
        listen: 'a snapping, slap-like bass.',
      },
      {
        title: 'Room',
        module: 'fx',
        why: 'A small room.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'roomrev',
        },
        notes: {
          'fx1.type': 'a room reverb, dry by default.',
        },
        listen: 'a busy, popping bass line.',
      },
    ],
    context: {
      'vcfEnv.decayCurve': 'In this sound: the snap: lower is a sharper slap.',
    },
    tweaks: [
      {
        id: 'vcfEnv.decayCurve',
        try: 'Move between 0 and 5',
        hear: 'From a slap to a soft pluck.',
      },
      {
        id: 'osc2.level',
        try: 'Move between 0 and 8',
        hear: 'From a round bass to a bright, clanky one.',
      },
    ],
  },
  {
    id: 'rock-it-bass',
    name: 'Snarling Drum-and-Bass Bass',
    ref: 'A snarling bass that tears open and shut on every note, the drum and bass of Sub Focus’s "Rock It"',
    artist: 'Sub Focus',
    tags: ['bass', 'drum and bass', '00s'],
    level: 3,
    blurb: 'A snarling, sweeping bass that tears open and shut on every note.',
    how: 'The MOD envelope sweeps OSC 2’s tone on every note, set with TMOD SRC on the OSC EDIT page, while a resonant filter barks; a phaser in slot 1 makes the snarl swirl.',
    bpm: 174,
    riff: [
      [0, 33, 0.9],
      [1, 33, 0.4],
      [1.5, 36, 0.4],
      [2, 31, 0.9],
      [3, 33, 0.4],
      [3.5, 38, 0.4],
    ],
    steps: [
      {
        title: 'A sweeping tone',
        module: 'osc',
        why: 'The MOD envelope moves OSC 2’s tone. MOD envelope A 0 (1 ms), D 4.5 (260 ms), S 2 (20 %)',
        set: {
          'ui.page': 'osc',
          'voice.mode': 'mono2',
          'osc2.level': 9,
          'osc2.tmSrc': 'modEnv',
          'osc2.toneMod': 9,
          'env.select': 'mod',
          'modEnv.attack': 0,
          'modEnv.decay': 4.5,
          'modEnv.sustain': 2,
        },
        notes: {
          'voice.mode': 'one note, two voices.',
          'osc2.level': 'OSC 2 loud.',
          'osc2.tmSrc': 'OSC 2’s tone follows the MOD envelope.',
          'osc2.toneMod': 'a big sweep.',
          'modEnv.sustain': 'a quick sweep.',
        },
        listen: 'a tone that tears on each note.',
      },
      {
        title: 'Bark',
        module: 'filter',
        why: 'A resonant bark.',
        set: {
          'vcf.freq': 3.5,
          'vcf.res': 4,
          'vcf.env': 4,
        },
        notes: {
          'vcf.freq': 'low.',
          'vcf.res': 'a peak.',
          'vcf.env': 'a bark.',
        },
        listen: 'a barking, snarling bass.',
      },
      {
        title: 'Swirl',
        module: 'fx',
        why: 'A phaser makes the snarl swirl.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'phaser',
          'fx1.phaser.mix': 40,
        },
        notes: {
          'fx1.type': 'the stereo phaser.',
          'fx1.phaser.mix': 'a strong swirl.',
        },
        listen: 'a snarling, swirling bass.',
      },
    ],
    context: {
      'osc2.toneMod': 'In this sound: how far each note’s tone sweeps.',
    },
    tweaks: [
      {
        id: 'modEnv.decay',
        try: 'Move between 3.5 and 6',
        hear: 'From a quick snarl to a slow, talking sweep.',
      },
      {
        id: 'fx1.phaser.mix',
        try: 'Move between 0 and 70',
        hear: 'From a plain snarl to a swirling roar.',
      },
    ],
  },
  {
    id: 'riverdance-pipes',
    name: 'Uilleann Pipe Air',
    ref: 'A reedy, keening melody that bends into its notes and soars, a synth take on the uilleann pipes',
    artist: 'Irish traditional',
    tags: ['wind', 'celtic', '90s'],
    level: 3,
    blurb: 'A reedy, keening pipe melody that bends into its notes and soars in a hall.',
    how: 'Uilleann pipes are reedy and keening, with grace notes and bends. A narrow pulse with the 2-pole filter and resonance gives the reed, portamento and a delayed vibrato from LFO 1 give the bends, and a hall reverb lifts it.',
    bpm: 72,
    riff: [
      [0, 69, 0.2],
      [0.25, 74, 1.6],
      [2, 72, 0.45],
      [2.5, 71, 0.45],
      [3, 69, 0.9],
      [4, 67, 0.2],
      [4.25, 69, 2.6],
    ],
    steps: [
      {
        title: 'A reed',
        module: 'osc',
        why: 'A narrow pulse, one note at a time.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono',
          'osc1.saw': false,
          'osc1.pulse': true,
          'osc1.pwm': 6,
          'vcf.twoPole': true,
          'vcf.freq': 5.5,
          'vcf.res': 4,
          'vcf.kybd': 8,
        },
        notes: {
          'voice.mode': 'one note, one voice.',
          'osc1.pulse': 'OSC 1 on its square.',
          'osc1.pwm': 'narrowed.',
          'vcf.twoPole': 'the gentler filter.',
          'vcf.freq': 'middling.',
          'vcf.res': 'a reedy peak.',
          'vcf.kybd': 'the peak follows the melody.',
        },
        listen: 'a reedy, keening tone.',
      },
      {
        title: 'Bends',
        module: 'lfo',
        why: 'Portamento and a delayed vibrato.',
        set: {
          'glide.time': 0.8,
          'osc1.pitchMod': 0.6,
          'lfo1.rate': 4.7,
          'lfo1.delay': 3.5,
        },
        notes: {
          'glide.time': 'a short bend into each note.',
          'osc1.pitchMod': 'a little vibrato from LFO 1.',
          'lfo1.rate': 'a vibrato speed.',
          'lfo1.delay': 'the vibrato starts late.',
        },
        listen: 'notes bending in, then wavering.',
      },
      {
        title: 'A hall',
        module: 'fx',
        why: 'A hall reverb.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'hallrev',
          'fx1.hallrev.dcy': 3.5,
          'fx1.hallrev.mix': 32,
        },
        notes: {
          'fx1.type': 'a hall reverb.',
          'fx1.hallrev.dcy': 'long.',
          'fx1.hallrev.mix': 'a big space.',
        },
        listen: 'a soaring, keening pipe air.',
      },
    ],
    context: {
      'lfo1.delay': 'In this sound: how long a note holds before it wavers.',
    },
    tweaks: [
      {
        id: 'vcf.res',
        try: 'Move between 2 and 6',
        hear: 'From a soft whistle to a keening reed.',
      },
      {
        id: 'glide.time',
        try: 'Move between 0 and 2',
        hear: 'From clean notes to sliding ones.',
      },
    ],
  },
  {
    id: 'rhapsody-clarinet',
    name: 'Glissando Clarinet',
    ref: 'A woody clarinet tone that trills, then smears upwards in a long glissando, from 1920s symphonic jazz',
    artist: '1920s symphonic jazz',
    tags: ['wind', 'jazz-classical', '1920s'],
    level: 3,
    blurb: 'A woody clarinet that trills and then smears upwards in a long glissando.',
    how: 'A clarinet is close to a square wave. A square through the 4-pole filter with a soft attack gives the wood, and a long portamento makes the famous upward smear from a low trill to a high note.',
    bpm: 72,
    riff: [
      [0, 58, 0.2],
      [0.25, 60, 0.2],
      [0.5, 58, 0.2],
      [0.75, 60, 0.2],
      [1, 58, 0.2],
      [1.25, 60, 0.2],
      [1.5, 58, 0.4],
      [2, 82, 1.9],
      [4, 80, 0.9],
      [5, 77, 1.9],
    ],
    steps: [
      {
        title: 'Wood',
        module: 'osc',
        why: 'A square, one note at a time. VCA envelope A 2.5 (47 ms): a soft start.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono',
          'osc1.saw': false,
          'osc1.pulse': true,
          'vcf.freq': 6,
          'vcf.kybd': 7,
          'env.select': 'vca',
          'vcaEnv.attack': 2.5,
        },
        notes: {
          'voice.mode': 'one note, one voice.',
          'osc1.pulse': 'OSC 1 on its square.',
          'vcf.freq': 'warm.',
          'vcf.kybd': 'the filter follows the melody.',
        },
        listen: 'a woody, clarinet-like tone.',
      },
      {
        title: 'The smear',
        module: 'glide',
        why: 'A long portamento smears up to the high note.',
        set: {
          'glide.time': 3,
        },
        notes: {
          'glide.time': 'long enough to hear the climb.',
        },
        listen: 'a trill smearing up into a high note.',
      },
      {
        title: 'A concert hall',
        module: 'fx',
        why: 'A hall reverb.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'hallrev',
          'fx1.hallrev.mix': 25,
        },
        notes: {
          'fx1.type': 'a hall reverb.',
          'fx1.hallrev.mix': 'a little space.',
        },
        listen: 'a clarinet in a concert hall.',
      },
    ],
    context: {
      'glide.time': 'In this sound: how slowly the clarinet smears up.',
    },
    tweaks: [
      {
        id: 'glide.time',
        try: 'Move between 1.5 and 4.5',
        hear: 'From a quick slide to a long, lazy smear.',
      },
      {
        id: 'osc1.pwm',
        try: 'Raise to 4',
        hear: 'A thinner, more nasal reed.',
      },
    ],
  },
  {
    id: 'uptown-funk-horns',
    name: 'Retro-Funk Horn Stabs',
    ref: 'Tight, bright synth horn stabs with a little room round them, cut for 2010s retro funk',
    artist: 'Retro funk',
    tags: ['brass', 'funk', '10s'],
    level: 1,
    blurb: 'Tight, punchy, bright horn stabs with a little room around them.',
    how: 'Two sawtooths, OSC 2 a few cents off thanks to OSC DRIFT, with a fast, curved filter bark give punchy synth horns. A small room reverb puts them in a studio.',
    bpm: 115,
    riff: [
      [0, 62, 0.2],
      [0, 65, 0.2],
      [0, 69, 0.2],
      [0.5, 62, 0.2],
      [0.5, 65, 0.2],
      [0.5, 69, 0.2],
      [1.25, 63, 0.2],
      [1.25, 67, 0.2],
      [1.25, 70, 0.2],
      [1.75, 62, 0.4],
      [1.75, 65, 0.4],
      [1.75, 69, 0.4],
      [3, 60, 0.2],
      [3, 64, 0.2],
      [3, 67, 0.2],
      [3.5, 62, 0.4],
      [3.5, 65, 0.4],
      [3.5, 69, 0.4],
    ],
    steps: [
      {
        title: 'A section',
        module: 'osc',
        why: 'OSC 2 joins, and drift puts every voice slightly off.',
        set: {
          'vca.level': -2.5,
          'osc2.level': 10,
          'ui.page': 'poly',
          'voice.drift': 4,
        },
        notes: {
          'vca.level': 'as loud as OSC 1.',
          'voice.drift': 'each voice wanders a little, like separate players.',
          'osc2.level': 'lowered, as chords on two oscillators add up.',
        },
        listen: 'a wide, buzzing chord.',
      },
      {
        title: 'A bark',
        module: 'filter',
        why: 'A fast filter bark. VCF envelope A 1 (4 ms), D 4.5 (260 ms), S 4 (40 %) VCA envelope R 2.5 (47 ms): short.',
        set: {
          'env.select': 'vcf',
          'vcf.freq': 4,
          'vcf.env': 6,
          'vcf.kybd': 5,
          'vcfEnv.attack': 1,
          'vcfEnv.decay': 4.5,
          'vcfEnv.sustain': 4,
          'vcaEnv.release': 2.5,
        },
        notes: {
          'vcf.freq': 'dark at rest.',
          'vcf.env': 'a big opening.',
          'vcf.kybd': 'higher chords brighter.',
          'vcfEnv.sustain': 'snaps open and falls back.',
        },
        listen: 'tight, punchy stabs.',
      },
      {
        title: 'A studio',
        module: 'fx',
        why: 'A small room.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'roomrev',
        },
        notes: {
          'fx1.type': 'a room reverb.',
        },
        listen: 'horns in a studio room.',
      },
    ],
    context: {
      'vcf.env': 'In this sound: how hard the horns bark.',
    },
    tweaks: [
      {
        id: 'vcf.env',
        try: 'Move between 4 and 8',
        hear: 'From mellow horns to a blaring section.',
      },
      {
        id: 'voice.drift',
        try: 'Move between 0 and 8',
        hear: 'From one tight player to a loose section.',
      },
    ],
  },
  {
    id: 'conga-brass',
    name: 'Latin Party Brass',
    ref: 'Bold, syncopated synth brass for a carnival dance, the bright horns of mid-1980s Latin pop',
    artist: 'Latin pop',
    tags: ['brass', 'latin pop', '80s'],
    level: 1,
    blurb: 'Bright, bold, syncopated synth brass for a carnival dance.',
    how: 'Two sawtooths an octave apart through an open-ish filter with a bright bark, playing a syncopated, carnival riff. A plate reverb gives them shine.',
    bpm: 124,
    riff: [
      [0, 64, 0.3],
      [0, 67, 0.3],
      [0, 72, 0.3],
      [0.75, 64, 0.3],
      [0.75, 67, 0.3],
      [0.75, 72, 0.3],
      [1.5, 65, 0.3],
      [1.5, 69, 0.3],
      [1.5, 72, 0.3],
      [2.25, 64, 0.3],
      [2.25, 67, 0.3],
      [2.25, 72, 0.3],
      [3, 62, 0.9],
      [3, 67, 0.9],
      [3, 71, 0.9],
    ],
    steps: [
      {
        title: 'Bright',
        module: 'osc',
        why: 'OSC 2 an octave up.',
        set: {
          'osc2.level': 7,
          'osc2.pitch': 12,
        },
        notes: {
          'osc2.level': 'OSC 2 joins.',
          'osc2.pitch': 'an octave up.',
        },
        listen: 'a bright chord.',
      },
      {
        title: 'Bold',
        module: 'filter',
        why: 'A bright bark. VCF envelope A 1 (4 ms), D 4.8 (330 ms), S 5 (50 %) VCA envelope R 2.8 (61 ms): short.',
        set: {
          'env.select': 'vcf',
          'vcf.freq': 5,
          'vcf.env': 5,
          'vcf.kybd': 5,
          'vcfEnv.attack': 1,
          'vcfEnv.decay': 4.8,
          'vcfEnv.sustain': 5,
          'vcaEnv.release': 2.8,
        },
        notes: {
          'vcf.freq': 'middling.',
          'vcf.env': 'a bark.',
          'vcf.kybd': 'higher chords brighter.',
          'vcfEnv.sustain': 'quick, settling fairly high.',
        },
        listen: 'bold, syncopated brass.',
      },
      {
        title: 'Shine',
        module: 'fx',
        why: 'A plate reverb.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'platerev',
          'fx1.platerev.mix': 22,
        },
        notes: {
          'fx1.type': 'a plate reverb.',
          'fx1.platerev.mix': 'a little shine.',
        },
        listen: 'shining carnival brass.',
      },
    ],
    context: {
      'vcf.env': 'In this sound: how bold the brass is.',
    },
    tweaks: [
      {
        id: 'vcf.env',
        try: 'Move between 3 and 7',
        hear: 'From soft horns to blazing trumpets.',
      },
      {
        id: 'osc2.pitch',
        try: 'Set to 0',
        hear: 'OSC 2 in unison: a thicker, darker section.',
      },
    ],
  },
  {
    id: 'garden-party-brass',
    name: 'Jazz-Funk Synth Brass',
    ref: 'A punchy synth-brass riff that scoops up into each note with a jazz-funk swagger',
    artist: 'Jazz-funk',
    tags: ['brass', 'jazz-funk', '80s'],
    level: 2,
    blurb: 'A punchy, bright, bending synth-brass riff with a jazz-funk swagger.',
    how: 'Two sawtooths with a quick bark, and the MOD envelope bending OSC 1 and 2 up into each note through PITCH MOD, give a punchy, swaggering brass that scoops in like a horn player.',
    bpm: 116,
    riff: [
      [0, 60, 0.4],
      [0, 64, 0.4],
      [0, 67, 0.4],
      [0.5, 62, 0.4],
      [0.5, 65, 0.4],
      [0.5, 69, 0.4],
      [1, 64, 0.9],
      [1, 67, 0.9],
      [1, 71, 0.9],
      [2.5, 62, 0.4],
      [2.5, 65, 0.4],
      [2.5, 69, 0.4],
      [3, 60, 0.9],
      [3, 64, 0.9],
      [3, 67, 0.9],
    ],
    steps: [
      {
        title: 'A scoop into each note',
        module: 'osc',
        why: 'The MOD envelope bends both oscillators for an instant at the start. MOD envelope A 0 (1 ms), D 3.5 (120 ms), S 0 %.',
        set: {
          'vca.level': -2,
          'osc2.level': 9,
          'ui.page': 'osc',
          'osc1.pmSrc': 'modEnv',
          'osc1.pitchMod': 0.6,
          'env.select': 'mod',
          'modEnv.attack': 0,
          'modEnv.decay': 3.5,
          'modEnv.sustain': 0,
        },
        notes: {
          'vca.level': 'OSC 2 joins.',
          'osc1.pmSrc': 'pitch mod from the MOD envelope.',
          'osc1.pitchMod': 'a small bend.',
          'modEnv.sustain': 'a quick dip.',
          'osc2.level': 'lowered, as chords on two oscillators add up.',
        },
        listen: 'each chord scooping up into pitch.',
      },
      {
        title: 'Punch',
        module: 'filter',
        why: 'A quick bark. VCF envelope A 1 (4 ms), D 4.8 (330 ms), S 4 (40 %) VCA envelope R 3 (73 ms): short.',
        set: {
          'env.select': 'vcf',
          'vcf.freq': 4.5,
          'vcf.env': 5.5,
          'vcf.kybd': 5,
          'vcfEnv.attack': 1,
          'vcfEnv.decay': 4.8,
          'vcfEnv.sustain': 4,
          'vcaEnv.release': 3,
        },
        notes: {
          'vcf.freq': 'middling.',
          'vcf.env': 'a bark.',
          'vcf.kybd': 'higher chords brighter.',
          'vcfEnv.sustain': 'quick.',
        },
        listen: 'a punchy, swaggering riff.',
      },
      {
        title: 'A little space',
        module: 'fx',
        why: 'A plate reverb.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'platerev',
          'fx1.platerev.mix': 18,
        },
        notes: {
          'fx1.type': 'a plate reverb.',
          'fx1.platerev.mix': 'a little space.',
        },
        listen: 'brass in a bright room.',
      },
    ],
    context: {
      'osc1.pitchMod': 'In this sound: how far each chord scoops.',
    },
    tweaks: [
      {
        id: 'osc1.pitchMod',
        try: 'Move between 0 and 1.5',
        hear: 'From a clean attack to a lazy, sliding scoop.',
      },
      {
        id: 'modEnv.decay',
        try: 'Move between 2.5 and 5',
        hear: 'From a quick flick to a slow bend.',
      },
    ],
  },
  {
    id: 'gonna-fly-now-fanfare',
    name: 'Training-Montage Fanfare',
    ref: 'A triumphant brass call rising in octaves to a held chord, the fanfare of a film training montage',
    artist: 'Film-score brass',
    tags: ['brass', 'soundtrack', '70s'],
    level: 2,
    blurb: 'A triumphant, rising brass fanfare that makes you want to run up steps.',
    how: 'Two detuned sawtooths with a brassy filter swell and a long hall reverb make a triumphant fanfare, the call rising in octaves to a held chord.',
    bpm: 96,
    riff: [
      [0, 57, 0.4],
      [0, 69, 0.4],
      [0.5, 57, 0.4],
      [0.5, 69, 0.4],
      [1, 64, 1.9],
      [1, 76, 1.9],
      [3, 62, 0.4],
      [3, 74, 0.4],
      [3.5, 64, 0.4],
      [3.5, 76, 0.4],
      [4, 60, 2.9],
      [4, 64, 2.9],
      [4, 67, 2.9],
      [4, 72, 2.9],
    ],
    steps: [
      {
        title: 'A section',
        module: 'osc',
        why: 'OSC 2 joins, a few cents off.',
        set: {
          'vca.level': -3,
          'osc2.level': 10,
          'ui.page': 'poly',
          'voice.drift': 3,
        },
        notes: {
          'vca.level': 'as loud as OSC 1.',
          'voice.drift': 'each voice wanders a little.',
          'osc2.level': 'lowered, as chords on two oscillators add up.',
        },
        listen: 'a wide, bold tone.',
      },
      {
        title: 'Triumph',
        module: 'filter',
        why: 'A brassy swell into each note. VCF envelope A 3 (73 ms), D 5.5 (550 ms), S 7 (70 %) VCA envelope R 5 (380 ms): a tail.',
        set: {
          'env.select': 'vcf',
          'vcf.freq': 4,
          'vcf.env': 6,
          'vcf.kybd': 5,
          'vcfEnv.attack': 3,
          'vcfEnv.decay': 5.5,
          'vcfEnv.sustain': 7,
          'vcaEnv.release': 5,
        },
        notes: {
          'vcf.freq': 'dark at rest.',
          'vcf.env': 'a big opening.',
          'vcf.kybd': 'higher notes brighter.',
          'vcfEnv.sustain': 'a short swell that holds high.',
        },
        listen: 'a triumphant, swelling call.',
      },
      {
        title: 'A big hall',
        module: 'fx',
        why: 'A hall reverb.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'hallrev',
          'fx1.hallrev.dcy': 3.2,
          'fx1.hallrev.mix': 30,
        },
        notes: {
          'fx1.type': 'a hall reverb.',
          'fx1.hallrev.dcy': 'long.',
          'fx1.hallrev.mix': 'a big space.',
        },
        listen: 'a fanfare filling a hall.',
      },
    ],
    context: {
      'vcfEnv.attack': 'In this sound: how much the brass swells into each note.',
    },
    tweaks: [
      {
        id: 'vcfEnv.attack',
        try: 'Move between 1 and 5',
        hear: 'From a hard bark to a grand swell.',
      },
      {
        id: 'fx1.hallrev.mix',
        try: 'Move between 10 and 50',
        hear: 'From a studio to a stadium.',
      },
    ],
  },
  {
    id: 'batman-brass',
    name: 'Gothic Superhero Brass',
    ref: 'Dark, heavy brass marching in low minor chords, for a gothic superhero score',
    artist: 'Film-score brass',
    tags: ['brass', 'soundtrack', '80s'],
    level: 2,
    blurb: 'Dark, heavy, ominous brass that marches in low minor chords.',
    how: 'Two sawtooths an octave apart, low, with OSC 2 an octave down, through a dark filter with a slow swell and a big, dark hall, give ominous gothic brass.',
    bpm: 84,
    riff: [
      [0, 48, 1.4],
      [0, 55, 1.4],
      [0, 60, 1.4],
      [0, 63, 1.4],
      [1.5, 48, 0.4],
      [1.5, 55, 0.4],
      [1.5, 60, 0.4],
      [1.5, 63, 0.4],
      [2, 50, 1.9],
      [2, 56, 1.9],
      [2, 62, 1.9],
      [2, 65, 1.9],
      [4, 51, 1.9],
      [4, 55, 1.9],
      [4, 60, 1.9],
      [4, 63, 1.9],
      [6, 47, 1.9],
      [6, 55, 1.9],
      [6, 59, 1.9],
      [6, 62, 1.9],
    ],
    steps: [
      {
        title: 'Low and heavy',
        module: 'osc',
        why: 'OSC 2 an octave down.',
        set: {
          'osc2.level': 8,
          'osc2.pitch': -12,
        },
        notes: {
          'osc2.level': 'OSC 2 joins.',
          'osc2.pitch': 'an octave down.',
        },
        listen: 'a heavy, dark chord.',
      },
      {
        title: 'Ominous',
        module: 'filter',
        why: 'A dark filter with a slow swell. VCF envelope A 4.5 (260 ms), D 5.5 (550 ms), S 6 (60 %) VCA envelope A 2.5 (47 ms), R 5 (380 ms)',
        set: {
          'env.select': 'vcf',
          'vcf.freq': 3.5,
          'vcf.env': 5,
          'vcfEnv.attack': 4.5,
          'vcfEnv.decay': 5.5,
          'vcfEnv.sustain': 6,
          'vcaEnv.attack': 2.5,
          'vcaEnv.release': 5,
        },
        notes: {
          'vcf.freq': 'dark.',
          'vcf.env': 'a slow opening.',
          'vcfEnv.sustain': 'a slow swell.',
          'vcaEnv.release': 'a soft start and a tail.',
        },
        listen: 'dark, ominous brass.',
      },
      {
        title: 'A dark hall',
        module: 'fx',
        why: 'A dark hall reverb.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'hallrev',
          'fx1.hallrev.dcy': 4,
          'fx1.hallrev.mix': 32,
        },
        notes: {
          'fx1.type': 'a hall reverb.',
          'fx1.hallrev.dcy': 'long.',
          'fx1.hallrev.mix': 'big.',
        },
        listen: 'gothic brass echoing in a cathedral.',
      },
    ],
    context: {
      'vcf.freq': 'In this sound: how dark the brass is.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Move between 2.5 and 5',
        hear: 'From a distant rumble to blaring horns.',
      },
      {
        id: 'vcfEnv.attack',
        try: 'Lower to 2',
        hear: 'A harder, more aggressive attack.',
      },
    ],
  },
  {
    id: 'singularity-arp',
    name: 'Melodic Techno Arpeggio',
    ref: 'A dark, hypnotic arpeggio building over a minor chord, the melodic techno of Stephan Bodzin’s "Singularity"',
    artist: 'Stephan Bodzin',
    tags: ['seq', 'melodic techno', '10s'],
    level: 2,
    blurb: 'A dark, driving, hypnotic arpeggio that builds over a held minor chord.',
    how: 'The arpeggiator runs up and down a minor chord over two octaves. A resonant pluck and a delay give each step a ringing echo, and LFO 2 slowly opens the filter so the arpeggio builds.',
    bpm: 124,
    riff: [
      [0, 57, 15.8],
      [0, 60, 15.8],
      [0, 64, 15.8],
      [0, 69, 15.8],
    ],
    steps: [
      {
        title: 'The arpeggiator',
        module: 'mode',
        why: 'The arpeggiator, up and down two octaves.',
        set: {
          'ui.page': 'arp',
          'arp.on': true,
          'arp.mode': 'updown',
          'arp.octaves': 2,
          'arp.rate': 4,
        },
        notes: {
          'arp.on': 'starts it.',
          'arp.mode': 'up and back.',
          'arp.octaves': 'two octaves.',
          'arp.rate': 'the riff’s tempo.',
        },
        listen: 'a running arpeggio.',
      },
      {
        title: 'A resonant pluck',
        module: 'filter',
        why: 'A pluck with resonance, slowly opened by LFO 2. VCF envelope A 0 (1 ms), D 4 (180 ms), S 1 (10 %)',
        set: {
          'env.select': 'vcf',
          'vcf.freq': 3.5,
          'vcf.res': 5,
          'vcf.env': 5,
          'vcf.lfo': 3,
          'lfo2.rate': 1.5,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 4,
          'vcfEnv.sustain': 1,
        },
        notes: {
          'vcf.freq': 'low.',
          'vcf.res': 'a ring.',
          'vcf.env': 'a pluck.',
          'vcf.lfo': 'LFO 2 slowly opens and closes the filter.',
          'lfo2.rate': 'very slow.',
          'vcfEnv.sustain': 'quick.',
        },
        listen: 'the arpeggio building and receding.',
      },
      {
        title: 'Echo',
        module: 'fx',
        why: 'A delay.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'delay',
          'fx1.delay.tim': 363,
          'fx1.delay.mix': 28,
        },
        notes: {
          'fx1.type': 'the stereo delay.',
          'fx1.delay.tim': 'a dotted eighth.',
          'fx1.delay.mix': 'a clear echo.',
        },
        listen: 'a hypnotic, echoing arpeggio.',
      },
    ],
    context: {
      'vcf.lfo': 'In this sound: how much the arpeggio builds and recedes.',
    },
    tweaks: [
      {
        id: 'arp.octaves',
        try: 'Set to 3',
        hear: 'The arpeggio spans three octaves.',
      },
      {
        id: 'vcf.res',
        try: 'Move between 3 and 7',
        hear: 'From soft plucks to squealing ones.',
      },
    ],
  },
  {
    id: 'grey-arp',
    name: 'Bittersweet Techno Arp',
    ref: 'Kölsch’s "Grey" sets the mood: a soft, bittersweet arpeggio rolling over a warm chord',
    artist: 'Kölsch',
    tags: ['seq', 'melodic techno', '10s'],
    level: 2,
    blurb: 'A soft, bittersweet, rolling arpeggio over a warm chord.',
    how: 'The arpeggiator plays the chord in the order the keys went down, so the riff presses it from the middle out. A soft square, a gentle pluck and a reverb make it bittersweet.',
    bpm: 122,
    riff: [
      [0, 64, 15.8],
      [0.1, 69, 15.7],
      [0.2, 60, 15.6],
      [0.3, 72, 15.5],
    ],
    steps: [
      {
        title: 'In the order played',
        module: 'mode',
        why: 'The arpeggiator in AS PLAYED order.',
        set: {
          'ui.page': 'arp',
          'arp.on': true,
          'arp.mode': 'played',
          'arp.octaves': 2,
          'arp.rate': 3.9,
        },
        notes: {
          'arp.on': 'starts it.',
          'arp.mode': 'the order the keys went down.',
          'arp.octaves': 'two octaves.',
          'arp.rate': 'the riff’s tempo.',
        },
        listen: 'a rolling pattern starting from the middle.',
      },
      {
        title: 'Soft',
        module: 'filter',
        why: 'A soft square and a gentle pluck. VCF envelope A 0 (1 ms), D 4.5 (260 ms), S 3 (30 %)',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'env.select': 'vcf',
          'vcf.freq': 5,
          'vcf.env': 3,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 4.5,
          'vcfEnv.sustain': 3,
        },
        notes: {
          'osc1.pulse': 'the square.',
          'vcf.freq': 'soft.',
          'vcf.env': 'a gentle pluck.',
          'vcfEnv.sustain': 'quick.',
        },
        listen: 'soft, rolling notes.',
      },
      {
        title: 'Bittersweet',
        module: 'fx',
        why: 'A hall reverb.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'hallrev',
          'fx1.hallrev.mix': 28,
        },
        notes: {
          'fx1.type': 'a hall reverb.',
          'fx1.hallrev.mix': 'a soft wash.',
        },
        listen: 'a bittersweet, rolling arpeggio.',
      },
    ],
    context: {
      'arp.mode': 'In this sound: AS PLAYED: the order the keys went down.',
    },
    tweaks: [
      {
        id: 'arp.mode',
        try: 'Set to UP',
        hear: 'The same chord, now climbing from the bottom.',
      },
      {
        id: 'arp.gate',
        try: 'Lower to 4',
        hear: 'Shorter, more staccato notes.',
      },
    ],
  },
  {
    id: 'drone-logic-arp',
    name: 'Acidic Techno Arp',
    ref: 'A gritty acid arp churning at random, squeezed hard by a compressor, as on Daniel Avery’s "Drone Logic"',
    artist: 'Daniel Avery',
    tags: ['seq', 'techno', '10s'],
    level: 3,
    blurb: 'A gritty, squelching, random arpeggio that churns in a dark warehouse.',
    how: 'The arpeggiator in RANDOM order churns through a held chord. A resonant, plucked sawtooth with the filter envelope inverted, so it closes on each note, squelches oddly, and the FairComp in slot 1 squeezes it hard.',
    bpm: 126,
    riff: [
      [0, 45, 15.8],
      [0, 48, 15.8],
      [0, 52, 15.8],
      [0, 57, 15.8],
    ],
    steps: [
      {
        title: 'Random churn',
        module: 'mode',
        why: 'The arpeggiator in RANDOM order.',
        set: {
          'ui.page': 'arp',
          'arp.on': true,
          'arp.mode': 'random',
          'arp.octaves': 2,
          'arp.rate': 4,
        },
        notes: {
          'arp.on': 'starts it.',
          'arp.mode': 'the next note by chance.',
          'arp.octaves': 'two octaves.',
          'arp.rate': 'the riff’s tempo.',
        },
        listen: 'a churning stream.',
      },
      {
        title: 'An odd squelch',
        module: 'filter',
        why: 'The filter envelope inverted, with resonance. VCF envelope A 0 (1 ms), D 4 (180 ms), S 0 %.',
        set: {
          'env.select': 'vcf',
          'vcf.freq': 5.5,
          'vcf.res': 6,
          'vcf.env': 5,
          'vcf.invert': true,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 4,
          'vcfEnv.sustain': 0,
        },
        notes: {
          'vcf.freq': 'middling.',
          'vcf.res': 'a strong peak.',
          'vcf.env': 'a deep move.',
          'vcf.invert': 'the envelope pushes the filter down.',
          'vcfEnv.sustain': 'quick.',
        },
        listen: 'an odd, inside-out squelch.',
      },
      {
        title: 'Squeeze',
        module: 'fx',
        why: 'A compressor squeezes the churn.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'faircomp',
        },
        notes: {
          'fx1.type': 'the FairComp compressor.',
        },
        listen: 'a gritty, pumping arpeggio.',
      },
    ],
    context: {
      'vcf.invert': 'In this sound: turns the envelope upside down: each note closes the filter.',
    },
    tweaks: [
      {
        id: 'vcf.invert',
        try: 'Switch off',
        hear: 'A normal pluck: each note opens the filter.',
      },
      {
        id: 'vcf.res',
        try: 'Move between 3 and 8',
        hear: 'From a dull churn to a squealing one.',
      },
    ],
  },
  {
    id: 'brightest-lights-arp',
    name: 'Progressive House Pluck Arp',
    ref: 'A soft, warm arpeggio rippling over a deep groove, the progressive house glow of Lane 8’s "Brightest Lights"',
    artist: 'Lane 8',
    tags: ['seq', 'progressive house', '10s'],
    level: 2,
    blurb: 'A soft, warm, rippling arpeggio that glows over a deep groove.',
    how: 'The arpeggiator climbs a warm chord over three octaves. A soft pluck from a sawtooth and a square, with the Dimensional Chorus and a ping-pong delay, makes it ripple and glow.',
    bpm: 122,
    riff: [
      [0, 54, 7.8],
      [0, 57, 7.8],
      [0, 61, 7.8],
      [0, 64, 7.8],
      [8, 50, 7.8],
      [8, 54, 7.8],
      [8, 57, 7.8],
      [8, 61, 7.8],
    ],
    steps: [
      {
        title: 'Climb',
        module: 'mode',
        why: 'The arpeggiator, up three octaves.',
        set: {
          'ui.page': 'arp',
          'arp.on': true,
          'arp.mode': 'up',
          'arp.octaves': 3,
          'arp.rate': 3.9,
        },
        notes: {
          'arp.on': 'starts it.',
          'arp.mode': 'upwards.',
          'arp.octaves': 'three octaves.',
          'arp.rate': 'the riff’s tempo.',
        },
        listen: 'a climbing ripple.',
      },
      {
        title: 'Soft pluck',
        module: 'filter',
        why: 'A sawtooth and a square, softly plucked. VCF envelope A 0 (1 ms), D 4.5 (260 ms), S 2 (20 %)',
        set: {
          'osc1.pulse': true,
          'env.select': 'vcf',
          'vcf.freq': 4.8,
          'vcf.env': 3.5,
          'vcfEnv.attack': 0,
          'vcfEnv.decay': 4.5,
          'vcfEnv.sustain': 2,
        },
        notes: {
          'osc1.pulse': 'the square joins the sawtooth.',
          'vcf.freq': 'soft.',
          'vcf.env': 'a gentle pluck.',
          'vcfEnv.sustain': 'quick.',
        },
        listen: 'soft, warm notes.',
      },
      {
        title: 'Glow',
        module: 'fx',
        why: 'The Dimensional Chorus into a ping-pong delay.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '2',
          'ui.fxPart': 'a',
          'fx1.type': 'chorus-d',
          'fx2.type': 'delay',
          'fx2.delay.tim': 369,
          'fx2.delay.mix': 25,
        },
        notes: {
          'fx1.type': 'the Dimensional Chorus.',
          'fx2.type': 'the stereo delay.',
          'fx2.delay.tim': 'a dotted eighth.',
          'fx2.delay.mix': 'a soft echo.',
        },
        listen: 'a warm, rippling, glowing arpeggio.',
      },
    ],
    context: {
      'arp.octaves': 'In this sound: how far the ripple climbs.',
    },
    tweaks: [
      {
        id: 'arp.octaves',
        try: 'Set to 1',
        hear: 'A tight ripple in one octave.',
      },
      {
        id: 'fx2.delay.mix',
        try: 'Move between 0 and 45',
        hear: 'From dry to a cascade of echoes.',
      },
    ],
  },
  {
    id: 'basic-instinct-strings',
    name: 'Seductive Thriller Strings',
    ref: 'Dark, slowly swelling strings full of tension, for a 1990s erotic-thriller score',
    artist: 'Thriller film scores',
    tags: ['strings', 'soundtrack', '90s'],
    level: 2,
    blurb: 'Dark, sensual, slowly swelling strings full of tension.',
    how: 'Two sawtooths, OSC DRIFT making every voice wander like separate players, through a soft filter with slow envelopes and a hall reverb, swell with dark tension.',
    bpm: 60,
    riff: [
      [0, 50, 3.8],
      [0, 57, 3.8],
      [0, 62, 3.8],
      [0, 65, 3.8],
      [4, 49, 3.8],
      [4, 56, 3.8],
      [4, 61, 3.8],
      [4, 64, 3.8],
      [8, 48, 3.8],
      [8, 55, 3.8],
      [8, 60, 3.8],
      [8, 63, 3.8],
      [12, 49, 3.8],
      [12, 56, 3.8],
      [12, 61, 3.8],
      [12, 65, 3.8],
    ],
    steps: [
      {
        title: 'Separate players',
        module: 'osc',
        why: 'OSC 2 joins, and drift makes each voice its own player.',
        set: {
          'osc2.level': 8,
          'ui.page': 'poly',
          'voice.drift': 5,
        },
        notes: {
          'osc2.level': 'OSC 2 joins.',
          'voice.drift': 'each voice wanders a little.',
        },
        listen: 'a full, slightly moving section.',
      },
      {
        title: 'Tension',
        module: 'env',
        why: 'A soft filter and slow envelopes. VCA envelope A 6.5 (1.2 s), R 6.5 (1.2 s)',
        set: {
          'vcf.freq': 5.5,
          'env.select': 'vca',
          'vcaEnv.attack': 6.5,
          'vcaEnv.release': 6.5,
        },
        notes: {
          'vcf.freq': 'soft.',
          'vcaEnv.release': 'a slow swell and a long tail.',
        },
        listen: 'dark, swelling strings.',
      },
      {
        title: 'A dark hall',
        module: 'fx',
        why: 'A hall reverb.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'hallrev',
          'fx1.hallrev.mix': 30,
        },
        notes: {
          'fx1.type': 'a hall reverb.',
          'fx1.hallrev.mix': 'a big space.',
        },
        listen: 'tense strings in a dark hall.',
      },
    ],
    context: {
      'voice.drift': 'In this sound: how much each player wanders.',
    },
    tweaks: [
      {
        id: 'voice.drift',
        try: 'Move between 0 and 9',
        hear: 'From a tight, synthetic section to a loose, human one.',
      },
      {
        id: 'vcaEnv.attack',
        try: 'Move between 5 and 8',
        hear: 'From a slow bow to a swell you hardly hear begin.',
      },
    ],
  },
  {
    id: 'firestone-pluck',
    name: 'Tropical House Pluck',
    ref: 'A mellow, marimba-like synth pluck bouncing through a sunny tune, as in Kygo’s "Firestone"',
    artist: 'Kygo',
    tags: ['pluck', 'tropical house', '10s'],
    level: 2,
    blurb: 'A soft, mellow, marimba-like pluck that bounces in a sunny melody.',
    how: 'A triangle-like tone, made by OSC 1’s square with its edges softened by a low filter, plucked short with a curved decay, gives a mellow marimba-like pluck, and a plate reverb adds sun.',
    bpm: 100,
    riff: [
      [0, 72, 0.4],
      [0.5, 76, 0.4],
      [1, 79, 0.4],
      [1.5, 76, 0.4],
      [2, 74, 0.4],
      [2.5, 72, 0.4],
      [3, 69, 0.4],
      [3.5, 72, 0.4],
    ],
    steps: [
      {
        title: 'A soft tone',
        module: 'osc',
        why: 'OSC 1’s square, softened.',
        set: {
          'osc1.saw': false,
          'osc1.pulse': true,
          'vcf.freq': 4.5,
          'vcf.kybd': 8,
        },
        notes: {
          'osc1.pulse': 'the square.',
          'vcf.freq': 'low, rounding it off.',
          'vcf.kybd': 'high notes stay clear.',
        },
        listen: 'a soft, round tone.',
      },
      {
        title: 'A mellow pluck',
        module: 'env',
        why: 'A short, curved decay. VCA envelope D 5 (380 ms), S 0 %. CURVES on: shows the curve faders. VCA envelope D 1.5 (fast start): falls fast at first, like a mallet.',
        set: {
          'env.select': 'vca',
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 0,
          'env.curves': true,
          'vcaEnv.decayCurve': 1.5,
        },
        notes: {
          'vcaEnv.sustain': 'a quick fade.',
        },
        listen: 'a mellow, marimba-like pluck.',
      },
      {
        title: 'Sun',
        module: 'fx',
        why: 'A plate reverb.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'platerev',
          'fx1.platerev.mix': 28,
        },
        notes: {
          'fx1.type': 'a plate reverb.',
          'fx1.platerev.mix': 'a sunny shine.',
        },
        listen: 'a sunny, bouncing melody.',
      },
    ],
    context: {
      'vcaEnv.decayCurve': 'In this sound: how mallet-like the pluck is.',
    },
    tweaks: [
      {
        id: 'vcaEnv.decay',
        try: 'Move between 4 and 6',
        hear: 'From a dry woodblock to a ringing marimba.',
      },
      {
        id: 'vcf.freq',
        try: 'Move between 3.5 and 6',
        hear: 'From a soft mallet to a bright one.',
      },
    ],
  },
  {
    id: 'gated-snare',
    name: 'Gated-Reverb Snare',
    ref: 'A noise burst flung into a big reverb and slammed shut by a gate: the 1980s gated snare',
    artist: 'Gated reverb drums',
    tags: ['perc', 'pop rock', '80s'],
    level: 2,
    blurb: 'A huge, explosive snare whose reverb cuts off dead.',
    how: 'The 80s snare is a burst of noise into a big reverb that a noise gate chops short. Loud noise over OSC 1’s sawtooth, a short envelope, and the GatedRev in slot 1 give the explosion and the cut.',
    bpm: 96,
    riff: [
      [1, 60, 0.2],
      [3, 60, 0.2],
    ],
    steps: [
      {
        title: 'A burst of noise',
        module: 'osc',
        why: 'Noise over the sawtooth, which gives the snare its body. VCA envelope D 5 (380 ms), S 0 %.',
        set: {
          'noise.level': 10,
          'vca.level': 5,
          'env.select': 'vca',
          'vcaEnv.decay': 5,
          'vcaEnv.sustain': 0,
        },
        notes: {
          'noise.level': 'full.',
          'vca.level': 'raised, as the reverb takes some of the level.',
          'vcaEnv.sustain': 'a short burst.',
        },
        listen: 'a short crack of noise and tone.',
      },
      {
        title: 'Explode and cut',
        module: 'fx',
        why: 'A gated reverb.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'gatedrev',
          'fx1.gatedrev.dcy': 380,
          'fx1.gatedrev.mix': 45,
        },
        notes: {
          'fx1.type': 'the gated reverb.',
          'fx1.gatedrev.dcy': 'how long before the gate shuts.',
          'fx1.gatedrev.mix': 'a big burst.',
        },
        listen: 'a huge snare that stops dead.',
      },
    ],
    context: {
      'fx1.gatedrev.dcy': 'In this sound: how long the explosion lasts before the gate cuts it.',
    },
    tweaks: [
      {
        id: 'fx1.gatedrev.dcy',
        try: 'Move between 200 and 700',
        hear: 'From a tight crack to a long, booming blast.',
      },
      {
        id: 'vcf.freq',
        try: 'Lower to 6',
        hear: 'A darker, tom-like snare.',
      },
    ],
  },
  {
    id: 'bitcrush-glitch',
    name: 'Bit-Crushed Echo Blips',
    ref: 'Tiny blips crumbling into crunchy, stuttering, downsampled echoes, as 2000s glitch liked them',
    artist: 'Glitch',
    tags: ['fx', 'glitch', '00s'],
    level: 3,
    blurb: 'Tiny blips shattered into crunchy, stuttering, downsampled echoes.',
    how: 'Short random blips from the arpeggiator go into the Decimator delay, which downsamples and bit-reduces each echo so it crumbles, and feeds them back so they stutter on.',
    bpm: 120,
    riff: [
      [0, 72, 7.8],
      [0, 79, 7.8],
      [0, 84, 7.8],
      [0, 91, 7.8],
    ],
    steps: [
      {
        title: 'Random blips',
        module: 'mode',
        why: 'The arpeggiator in RANDOM order, very short.',
        set: {
          'ui.page': 'arp',
          'arp.on': true,
          'arp.mode': 'random',
          'arp.gate': 1.5,
          'arp.rate': 3.9,
        },
        notes: {
          'arp.on': 'starts it.',
          'arp.mode': 'the next note by chance.',
          'arp.gate': 'very short notes.',
          'arp.rate': 'the riff’s tempo.',
        },
        listen: 'tiny, random blips.',
      },
      {
        title: 'Crumble',
        module: 'fx',
        why: 'The Decimator delay crushes each echo.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '1',
          'ui.fxPart': 'a',
          'fx1.type': 'decimdelay',
          'fx1.decimdelay.tim': 125,
          'fx1.decimdelay.mix': 55,
          'fx1.decimdelay.dsm': 70,
          'fx1.decimdelay.brc': 5,
        },
        notes: {
          'fx1.type': 'the Decimator delay.',
          'fx1.decimdelay.tim': 'a sixteenth.',
          'fx1.decimdelay.mix': 'loud.',
          'fx1.decimdelay.dsm': 'heavily downsampled.',
          'fx1.decimdelay.brc': 'crunchy.',
        },
        listen: 'blips shattering into crunchy echoes.',
      },
      {
        title: 'Stutter on',
        module: 'fx',
        why: 'Feedback makes the echoes stutter on.',
        set: {
          'ui.fxPart': 'b',
          'fx1.decimdelay.fbl': 60,
          'fx1.decimdelay.fbr': 60,
        },
        notes: {
          'fx1.decimdelay.fbr': 'on page 8-12, a lot of feedback.',
        },
        listen: 'echoes stuttering and decaying.',
      },
    ],
    context: {
      'fx1.decimdelay.brc': 'In this sound: how crunchy the echoes are.',
    },
    tweaks: [
      {
        id: 'fx1.decimdelay.dsm',
        try: 'Move between 20 and 95',
        hear: 'From a gritty echo to a broken, aliasing one.',
      },
      {
        id: 'fx1.decimdelay.fbl',
        try: 'Move between 20 and 85',
        hear: 'From a few echoes to an endless stutter.',
      },
    ],
  },
  {
    id: 'canyon-flute',
    name: 'Canyon Cedar Flute',
    ref: 'Breath, a slow swell and a late vibrato: the Native American cedar flute, echoing across a canyon',
    artist: 'Native American flute',
    tags: ['wind', 'native american flute', '80s'],
    level: 2,
    blurb: 'A breathy, haunting wooden flute that echoes across a canyon.',
    how: 'The Native American flute is breathy and haunting. A triangle-like tone with noise for breath, a slow attack and a late vibrato from LFO 1, and a long delay into an ambient reverb echo it across a canyon.',
    bpm: 60,
    riff: [
      [0, 69, 1.9],
      [2, 72, 0.9],
      [3, 74, 0.9],
      [4, 76, 2.9],
      [7, 74, 0.45],
      [7.5, 72, 0.45],
      [8, 69, 3.9],
    ],
    steps: [
      {
        title: 'Wood and breath',
        module: 'osc',
        why: 'A soft tone and breath, one note at a time. VCA envelope A 4 (180 ms): a slow, breathy start.',
        set: {
          'ui.page': 'poly',
          'voice.mode': 'mono',
          'osc1.saw': false,
          'osc1.pulse': true,
          'noise.level': 6,
          'vcf.freq': 4.5,
          'vcf.kybd': 8,
          'env.select': 'vca',
          'vcaEnv.attack': 4,
        },
        notes: {
          'voice.mode': 'one note, one voice.',
          'osc1.pulse': 'the square, softened below.',
          'noise.level': 'breath.',
          'vcf.freq': 'soft.',
          'vcf.kybd': 'the filter follows the melody.',
        },
        listen: 'a breathy, hollow flute.',
      },
      {
        title: 'A late vibrato',
        module: 'lfo',
        why: 'LFO 1 adds a vibrato that starts late.',
        set: {
          'osc1.pitchMod': 0.6,
          'lfo1.rate': 4.5,
          'lfo1.delay': 4,
        },
        notes: {
          'osc1.pitchMod': 'a little vibrato.',
          'lfo1.rate': 'a vibrato speed.',
          'lfo1.delay': 'the vibrato starts late.',
        },
        listen: 'long notes beginning to waver.',
      },
      {
        title: 'The canyon',
        module: 'fx',
        why: 'A delay into an ambient reverb.',
        set: {
          'ui.page': 'fx',
          'ui.fxSlot': '2',
          'ui.fxPart': 'a',
          'fx1.type': 'delay',
          'fx1.delay.tim': 750,
          'fx1.delay.mix': 25,
          'fx2.type': 'ambverb',
          'fx2.ambverb.dcy': 5,
          'fx2.ambverb.mix': 35,
        },
        notes: {
          'fx1.type': 'the stereo delay.',
          'fx1.delay.tim': 'a long echo.',
          'fx1.delay.mix': 'a distant echo.',
          'fx2.type': 'an ambient reverb.',
          'fx2.ambverb.dcy': 'long.',
          'fx2.ambverb.mix': 'a wide space.',
        },
        listen: 'a flute echoing across a canyon.',
      },
    ],
    context: {
      'noise.level': 'In this sound: how breathy the flute is.',
    },
    tweaks: [
      {
        id: 'noise.level',
        try: 'Move between 3 and 8',
        hear: 'From a clear flute to mostly breath.',
      },
      {
        id: 'fx1.delay.mix',
        try: 'Move between 0 and 45',
        hear: 'From a dry flute to a canyon of echoes.',
      },
    ],
  },
];
