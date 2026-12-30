/**
 * The Neutron's library sounds, as specs for `lesson-writer.ts`: converted from its JSON (t-353), and written
 * here from now on. After an edit, write the library again and run its check:
 *
 *   npx tsx scripts/app/sounds/write.ts neutron
 *   npm run check:synths -- neutron --compare
 *
 * See `.context/app/sound-specs.md`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';

export const SOUNDS: SoundSpec[] = [
  {
    id: 'acid-squelch',
    name: 'Acid Squelch',
    ref: 'A sawtooth bass that squelches and slides as the resonant filter snaps shut, the TB-303 sound of Phuture’s "Acid Tracks"',
    artist: 'Acid house',
    tags: ['bass', 'acid', 'techno'],
    level: 1,
    blurb: 'Squelchy, sliding bass line where the filter does all the talking.',
    how: 'One sawtooth goes into a low-pass filter with a lot of resonance. Envelope 2 snaps the filter open and shut on every note, and the resonance turns that snap into the "squelch". Overdrive after the filter roughens it up, and a little portamento makes the notes slide into each other.',
    bpm: 126,
    riff: [
      [0, 36, 0.2],
      [0.5, 36, 0.2],
      [0.75, 48, 0.3],
      [1.25, 36, 0.2],
      [1.5, 39, 0.45],
      [2, 36, 0.2],
      [2.5, 46, 0.3],
      [2.75, 36, 0.2],
      [3.25, 43, 0.3],
      [3.5, 41, 0.45],
    ],
    steps: [
      {
        title: 'One sawtooth, an octave down',
        module: 'osc',
        why: 'Start with one bright, buzzy oscillator pitched low. Acid bass is a single plain wave, with all the character added later by the filter. OSC MIX −5 (OSC 1 only).',
        set: {
          'osc.mix': -5,
          'osc1.shape': 2,
          'osc1.range': '16',
          'osc1.tune': 0,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator, the part that makes the raw tone. The Neutron crossfades its two oscillators instead of giving each a level knob; fully left means only Oscillator 1 is heard.',
          'osc1.shape':
            'the middle of the morph is a sawtooth, which carries every harmonic and gives the filter plenty to chew on. Left of 2 gets hollower (pulse), right gets softer (triangle, sine).',
          'osc1.range':
            'footage comes from organ pipes; 16’ is an octave below 8’, which puts the line in bass territory.',
          'osc1.tune':
            'centred, so the oscillator plays in tune with the keys. This knob covers about an octave each way, so it is easy to knock.',
        },
        listen:
          'a raw, bright buzz. The filter is still wide open at 5 kHz, so nothing squelches yet.',
      },
      {
        title: 'Low-pass, nearly shut, lots of resonance',
        module: 'filter',
        why: 'Now the filter shuts most of that buzz away. The VCF (voltage-controlled filter) removes part of the sound; here it rests almost closed, waiting for an envelope to open it.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 3.8,
          'vcf.reso': 7.8,
          'vcf.keyTrk': false,
        },
        notes: {
          'vcf.mode':
            'keeps what is below the cutoff and removes the brightness above it. It is a 12 dB per octave filter, gentler than a Moog’s, so a little buzz still leaks through.',
          'vcf.freq':
            'the cutoff, and where the filter rests between notes. This low, the note is a dull thud. Turn right to let the buzz back in; this is the knob to ride by hand once the pattern plays.',
          'vcf.reso':
            'resonance, a boost in a narrow band right at the cutoff. This is the squelch. Lower it for a plain plucky bass; near maximum the filter starts to whistle.',
          'vcf.keyTrk':
            'key tracking would make the cutoff follow the notes. Off, every note gets the same filter.',
        },
        listen:
          'not much yet. The resonance only shows once the cutoff moves; sweep FREQ slowly and you will hear it sing.',
      },
      {
        title: 'Let Envelope 2 snap the filter open',
        module: 'env',
        why: 'This is where the squelch appears. An envelope is a shape that runs once per note; Envelope 2 is wired inside to the filter, so it kicks the cutoff up at the start of every note and lets it fall back.',
        set: {
          'vcf.envDepth': 6,
          'env2.a': 0,
          'env2.d': 4.6,
          'env2.s': 0,
          'env2.r': 3,
        },
        notes: {
          'vcf.envDepth':
            'ENV is short for envelope. This sets how far Envelope 2 lifts the cutoff above 161 Hz, which is the size of the “wow” on each note. It only pushes upwards.',
          'env2.a':
            'attack. The filter jumps open the instant a key goes down, so the bite lands on the beat.',
          'env2.d': 'decay, how fast it closes again. Short is a tight blip; long is a lazy sweep.',
          'env2.s':
            'sustain. At zero the filter always closes fully, so every note gets the same “wow” however long it is held.',
          'env2.r': 'release after you let go. Short, so there is no filter tail.',
        },
        listen:
          'a vocal “wow” on each note as the resonant peak sweeps down. Turn ENV DEPTH and D while repeating one note to hear the size and length change.',
      },
      {
        title: 'Tight loudness',
        module: 'amp',
        why: 'Envelope 1 shapes the volume of each note. It is wired inside to the VCA (voltage-controlled amplifier), the stage that opens and closes the sound, so other synths would call this the amp envelope.',
        set: {
          'env1.a': 0,
          'env1.d': 6,
          'env1.s': 7,
          'env1.r': 3,
        },
        notes: {
          'env1.a':
            'instant attack, so the note speaks straight away and lines up with the filter snap.',
          'env1.s':
            'after the peak the level eases down over about a third of a second to 70% and holds there. Held notes lose a little weight rather than droning on at full level.',
          'env1.r':
            'a very short release. Notes stop almost as soon as the key comes up, so the gaps in the pattern stay clean.',
        },
        listen:
          'crisp gaps between notes. Raise R to 6 or so and the notes smear together and the pattern loses its bounce; set it back to 3.',
      },
      {
        title: 'Overdrive and slide',
        module: 'fx',
        why: 'The last step adds the rasp and the slide that acid lines are known for.',
        set: {
          'od.drive': 5.5,
          'od.tone': 5.5,
          'od.level': 7,
          'porta.time': 1.2,
        },
        notes: {
          'od.drive':
            'the overdrive sits after the filter, so it distorts the resonant peak itself and exaggerates it. That is a large part of the acid rasp. Turn it back to 1 to hear the cleaner line underneath.',
          'od.tone':
            'just right of centre. Left rolls off the top for a rounder sound; right thins the bass and adds bite.',
          'od.level':
            'the overdrive’s output. Everything passes through here, so it works as a volume control; at zero the synth is silent.',
          'porta.time':
            'portamento, a pitch slide from each note to the next. Here it applies to every note.',
        },
        listen:
          'each note bending into the next, with a gritty edge on the squelch. Flip DRIVE between 1 and 5.5 for a quick A/B.',
      },
    ],
    context: {
      'vcf.freq':
        'In this sound the cutoff is where the filter rests between notes. This is the knob to ride by hand while the pattern plays.',
      'vcf.reso':
        'This is the squelch. Lower it and the line turns into a plain plucky bass; near maximum the filter starts to whistle.',
      'vcf.envDepth': 'The size of the "wow" on each note.',
      'env2.d': 'The length of the "wow". Short is a tight blip; long is a lazy sweep.',
      'od.drive':
        'Distortion after the filter exaggerates the resonant peak, which is a large part of the acid rasp.',
      'porta.time': 'The slide between notes. Here it applies to every note.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Sweep slowly between 2.5 and 6 while the pattern plays',
        hear: 'The classic acid build: from muffled blips to a bright, screaming line.',
      },
      {
        id: 'env2.d',
        try: 'Move between 3 and 6.5',
        hear: 'Short decays sound percussive; long ones let each note open out.',
      },
      {
        id: 'osc1.shape',
        try: 'Turn SHAPE left to 1 (pulse)',
        hear: 'A hollower, more rubbery tone — the other classic acid waveform. Stop halfway for a blend of the two.',
      },
      {
        id: 'od.drive',
        try: 'Push to 8',
        hear: 'Much dirtier, with the resonant peak squashed into a snarl.',
      },
    ],
  },
  {
    id: 'random-steps',
    name: 'Random Filter Steps',
    ref: 'One held note whose filter leaps to a new random setting several times a second: a 1970s film computer thinking aloud',
    artist: 'Classic technique',
    tags: ['fx', 'seq', '70s'],
    level: 1,
    blurb: 'Hold one note and the filter jumps to a new random setting several times a second.',
    how: 'The sample-and-hold takes a reading of white noise at a steady rate and holds it until the next reading, giving a stepped random voltage. On the Neutron that voltage goes nowhere until you patch it. One cable from S&H to FREQ MOD sends it to the filter cutoff, and high resonance makes each step sound like a different pitch.',
    bpm: 60,
    riff: [
      [0, 48, 3.8],
      [4, 43, 3.8],
    ],
    steps: [
      {
        title: 'A pulse wave to filter',
        module: 'osc',
        why: 'A plain, hollow tone to start, so the filter steps later on are easy to pick out. OSC MIX −5 (OSC 1 only).',
        set: {
          'osc.mix': -5,
          'osc1.shape': 1,
          'osc1.width': 5,
          'osc1.range': '16',
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator, the part that makes the raw tone. Fully left on the crossfade means only Oscillator 1 is heard.',
          'osc1.shape':
            'one step left of the sawtooth on the morph. A pulse sounds hollower and reedier than a saw, and its gaps between harmonics make filter changes stand out.',
          'osc1.width':
            'pulse width. At the centre the pulse is a square, the hollowest setting; either side it gets thinner and more nasal.',
          'osc1.range':
            'an octave below 8’, low enough that there are plenty of harmonics above the note for the filter to pick out.',
        },
        listen:
          'a hollow, woody buzz. Turn WIDTH either side of 5 to hear it thin out, then return it to 5.',
      },
      {
        title: 'Resonant low-pass, part closed',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) takes away brightness. Its cutoff here is the centre point the random steps will jump around.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 5,
          'vcf.reso': 7,
          'vcf.envDepth': 0,
        },
        notes: {
          'vcf.mode': 'keeps what is below the cutoff and removes what is above.',
          'vcf.freq':
            'the centre of the random steps. Higher and the steps sit in a brighter, squeakier range; lower and they sound deeper.',
          'vcf.reso':
            'resonance, a boost in a narrow band at the cutoff. This high, it picks out one harmonic at each position, so every jump will sound like a new pitch.',
          'vcf.envDepth':
            'ENV is short for envelope. At zero, Envelope 2 does not move the cutoff, so only the random voltage will.',
        },
        listen:
          'a darker tone with a slight ring around 387 Hz. Sweep FREQ by hand to preview the kind of movement the random steps will make.',
      },
      {
        title: 'Patch S&H to FREQ MOD',
        module: 'patch',
        why: 'One cable brings the random voltage to the filter. S&H stands for sample and hold: it reads white noise at a steady rate and holds each reading until the next, giving a random staircase of voltages. On the Neutron it goes nowhere until you patch it. S&H → FREQ MOD: FREQ MOD is the filter’s cutoff modulation input. It is normally fed by the LFO (low-frequency oscillator); this cable replaces the LFO, so the stepped random voltage is now what moves the cutoff.',
        set: {},
        cables: [['j.sh', 'j.freqMod']],
        listen:
          'nothing new yet. MOD DEPTH, which sets how much of the FREQ MOD input reaches the cutoff, is still at 0. The next step turns it up.',
      },
      {
        title: 'Set how far and how fast',
        module: 'mod',
        why: 'Now the filter starts jumping. These three knobs set how far, how often and how smoothly.',
        set: {
          'vcf.modDepth': 5.5,
          'sh.rate': 6.2,
          'sh.glide': 0,
        },
        notes: {
          'vcf.modDepth':
            'scales whatever arrives at FREQ MOD, which is now the S&H. This is the size of the random jumps. Low keeps them close to 387 Hz; high throws the cutoff from dark to squeaky.',
          'sh.rate':
            'how often a new random value is picked, just under five times a second. The S&H has its own clock, separate from the LFO.',
          'sh.glide':
            'the steps jump cleanly. Turn it up and the cutoff slides between values, more like a drunken LFO than a computer.',
        },
        listen:
          'hold one note. The tone lands on a new random resonant pitch several times a second, the classic 70s computer burble. Turn GLIDE up briefly to hear the steps melt into slides.',
      },
      {
        title: 'Hold the note, add echo',
        module: 'fx',
        why: 'The note is held for the whole effect, and a short echo fills the spaces between steps.',
        set: {
          'env1.a': 0,
          'env1.s': 10,
          'env1.r': 5,
          'delay.mix': 3,
          'delay.time': 6,
          'delay.repeats': 4.5,
          'od.drive': 1,
        },
        notes: {
          'env1.r':
            'Envelope 1 shapes loudness. Instant attack, full sustain so a held note stays at full level while the filter steps, and a short release so the note does not stop with a click.',
          'delay.mix': 'the balance of echo against the dry sound. At 0 there is no delay at all.',
          'delay.time':
            'short echoes. Each one lands before the next random step arrives, about 210 ms later.',
          'delay.repeats':
            'how much echo is fed back, giving two or three audible repeats before it fades. The delay is analogue, so each repeat is a little darker.',
        },
        listen:
          'each random step followed by fainter copies, which makes the pattern sound busier. Pull MIX to 0 for a dry comparison.',
      },
    ],
    context: {
      'sh.rate': 'How many random steps per second.',
      'sh.glide':
        'At zero the filter jumps. Turn it up and it slides between values, more like a drunken LFO than a computer.',
      'vcf.modDepth':
        'The size of the random jumps. It scales the FREQ MOD input, which is now the S&H.',
      'vcf.reso': 'High resonance makes each step ring at its own pitch.',
      'vcf.freq': 'The centre the random steps move around.',
    },
    tweaks: [
      {
        id: 'sh.glide',
        try: 'Raise to 5',
        hear: 'The hard steps turn into smooth random wandering.',
      },
      {
        id: 'sh.rate',
        try: 'Turn fully up',
        hear: 'The steps blur into a bubbling texture.',
      },
      {
        id: 'vcf.mode',
        try: 'Press MODE for band-pass',
        hear: 'Thinner and more vocal, like a talking robot.',
      },
      {
        id: 'vcf.reso',
        try: 'Push to 10 and turn OSC 1 down with noise at 0',
        hear: 'The filter sings random sine-wave notes on its own.',
      },
    ],
  },
  {
    id: 'snarl-bass',
    name: 'Audio-Rate Snarl Bass',
    ref: 'Rasping, overdriven bass from a filter shaken at audio rate, for the industrial techno of Surgeon and Blawan',
    artist: 'Industrial techno',
    tags: ['bass', 'industrial', 'techno'],
    level: 2,
    blurb: 'Aggressive, rasping bass made by wobbling the filter faster than the ear can follow.',
    how: 'The Neutron’s LFO goes far into the audio range. It is already wired to the filter through MOD DEPTH, so no cable is needed. Once the LFO passes about 30 Hz you stop hearing a wobble and start hearing extra, rough overtones — the filter is being modulated as fast as a note. Overdrive then glues it together.',
    bpm: 132,
    riff: [
      [0, 33, 0.7],
      [1, 33, 0.2],
      [1.5, 33, 0.2],
      [2, 36, 0.7],
      [3, 31, 0.45],
      [3.5, 32, 0.45],
    ],
    steps: [
      {
        title: 'Saw and pulse together',
        module: 'osc',
        why: 'Two oscillators blend into a thick, low base for the snarl to work on.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 2,
          'osc1.range': '16',
          'osc2.shape': 1,
          'osc2.range': '32',
          'osc2.width': 4,
          'osc2.tune': 0,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator, the part that makes the raw tone. The centre of the crossfade gives both an equal share.',
          'osc1.shape': 'a sawtooth, bright and full of harmonics, an octave below 8’.',
          'osc2.range': 'a pulse a further octave down, adding sub weight under the saw.',
          'osc2.width': 'just off square, a touch thinner and more nasal than a pure square.',
          'osc2.tune':
            'exactly in tune, so the two lock together an octave apart instead of beating.',
        },
        listen:
          'a heavy, buzzy low note. Turn OSC MIX fully left and fully right to hear each layer on its own, then return it to 0.',
      },
      {
        title: 'Filter part closed',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) takes the top off, leaving room for modulation to push the cutoff around.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 4.6,
          'vcf.reso': 4,
          'vcf.envDepth': 4,
          'env2.a': 0,
          'env2.d': 5.5,
          'env2.s': 3,
          'env2.r': 4,
        },
        notes: {
          'vcf.freq':
            'the cutoff sits medium-low, so most of the saw’s buzz is gone. Higher lets more rasp through later.',
          'vcf.reso':
            'resonance, a moderate peak at the cutoff. It gives the modulation something to grab without whistling.',
          'vcf.envDepth':
            'ENV is short for envelope, a shape that runs once per note. This sets how far Envelope 2 lifts the cutoff at the start of each note.',
          'env2.r':
            'opens instantly, falls over about a quarter of a second to a low hold, and closes quickly after release.',
        },
        listen:
          'a short bright bite at the front of each note, settling into a rounder, darker hold.',
      },
      {
        title: 'Bring in the LFO, slowly at first',
        module: 'mod',
        why: 'Before the snarl, hear the plain version of the same connection: a slow filter wobble. The LFO (low-frequency oscillator) is a repeating wave you do not hear directly; it moves other settings.',
        set: {
          'vcf.modDepth': 4.5,
          'lfo.shape': 0,
          'lfo.rate': 4,
        },
        notes: {
          'vcf.modDepth':
            'with nothing patched into FREQ MOD, the LFO is wired to the cutoff already, and this knob sets how far it moves it. No cable needed.',
          'lfo.shape': 'the smoothest shape, a steady swing up and down.',
          'lfo.rate': 'two wobbles a second.',
        },
        listen:
          'hold a note and the tone swings bright and dark twice a second. That is the connection the next step speeds up.',
      },
      {
        title: 'Speed the LFO into audio rate',
        module: 'lfo',
        why: 'Turning the LFO up into the audio range changes the wobble into a rasp. The Neutron’s LFO keeps going well past where most stop, so it can shake the filter as fast as a note.',
        set: {
          'lfo.rate': 7.4,
          'lfo.keySync': true,
        },
        notes: {
          'lfo.rate':
            'at this speed you no longer hear a wobble, you hear extra rough overtones. The rate sets the pitch of the roughness, and because the LFO does not follow the keyboard, each note snarls a little differently.',
          'lfo.keySync':
            'restarts the LFO each time a note is played, so every attack begins at the same point and the front of each note stays consistent.',
        },
        listen:
          'sweep RATE slowly from 4 to 7.4 on a held note. Somewhere around 30 Hz the wobble blurs into a growl. Then try LFO SHAPE towards square for the harshest rasp.',
      },
      {
        title: 'Overdrive',
        module: 'fx',
        why: 'Overdrive glues the snarl together, and Envelope 1 gives it a tight bass shape.',
        set: {
          'od.drive': 6,
          'od.tone': 4.5,
          'od.level': 7,
          'env1.a': 0,
          'env1.s': 9,
          'env1.r': 3.5,
        },
        notes: {
          'od.drive':
            'distortion after the filter. It thickens the rasp and squashes the level so the snarl stays even.',
          'od.tone':
            'just left of centre, rolling a little off the top so the distortion is heavy rather than fizzy. Right of centre thins the bass and adds bite.',
          'od.level':
            'the overdrive’s output, which everything passes through, so it doubles as a volume control.',
          'env1.r':
            'Envelope 1 sets loudness through the VCA (voltage-controlled amplifier). Instant start, near-full hold, and a very short release so notes stop tight.',
        },
        listen:
          'compare DRIVE at 1 and at 6. The driven version is denser and louder, with the snarl pushed to the front.',
      },
    ],
    context: {
      'lfo.rate':
        'Here the LFO runs at about 100 Hz. Its speed sets the pitch of the roughness. It does not follow the keyboard, so each note snarls differently.',
      'vcf.modDepth': 'How hard the LFO shakes the filter. This is the "amount of snarl".',
      'lfo.shape': 'Sine is the smoothest rasp. Square is the harshest.',
      'lfo.keySync': 'Restarts the LFO on each note so the attack is consistent.',
      'od.drive': 'Thickens and compresses the result.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Sweep from 4 up to 9',
        hear: 'A wobble, then a growl, then a metallic ring as the LFO climbs through the audio range.',
      },
      {
        id: 'lfo.shape',
        try: 'Turn to 3 (square)',
        hear: 'A harder, buzzier edge.',
      },
      {
        id: 'vcf.modDepth',
        try: 'Back off to 2',
        hear: 'The snarl becomes a subtle roughness on an otherwise normal bass.',
      },
    ],
  },
  {
    id: 'para-keys',
    name: 'Wobbly Two-Note Keys',
    ref: 'Soft two-note keys with a seasick tape wobble, close to the warped melody of Boards of Canada’s "Roygbiv"',
    artist: 'Boards of Canada',
    tags: ['keys', 'idm', 'lo-fi'],
    level: 2,
    blurb: 'Soft, slightly seasick keys that can play two notes at once.',
    how: 'PARAPHONIC gives each oscillator its own note when you hold two keys. The SHAPE knobs sit either side of triangle for a mellow tone. The worn-tape wobble comes from the LFO, turned right down by Attenuator 2 and patched to both oscillators’ pitch. Delay smears it all together.',
    bpm: 84,
    riff: [
      [0, 57, 1.8],
      [0, 64, 1.8],
      [2, 55, 1.8],
      [2, 62, 1.8],
      [4, 53, 1.8],
      [4, 60, 1.8],
      [6, 55, 1.8],
      [6, 64, 1.8],
    ],
    steps: [
      {
        title: 'Two mellow oscillators',
        module: 'osc',
        why: 'Two soft oscillators make a mellow base, closer to a worn electric piano than a buzzy synth.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 2.6,
          'osc2.shape': 3.2,
          'osc1.range': '8',
          'osc2.range': '8',
          'osc2.tune': 0.04,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator, the part that makes the raw tone. The centre of the crossfade gives both an equal share.',
          'osc1.shape':
            'between saw and triangle, 60% of the way to triangle. Softer than a saw, fuller than a triangle; the morphing SHAPE knob is what makes in-between tones like this possible.',
          'osc2.shape': 'mostly triangle with a little sine, a rounder, flute-like tone.',
          'osc2.range': 'the same octave, in the normal keys range.',
          'osc2.tune':
            'a tenth of a semitone sharp. When both play the same note they beat slowly, which gives gentle movement.',
        },
        listen:
          'a slow waver on a held note from the detune. Turn SHAPE 1 towards 2 to hear it brighten, then back.',
      },
      {
        title: 'Switch on PARAPHONIC',
        module: 'mode',
        why: 'This switch lets the synth play two notes at once, one on each oscillator.',
        set: {
          'osc.para': true,
        },
        notes: {
          'osc.para':
            'hold two keys and each oscillator takes one; hold one key and both play it. Paraphonic sits between mono and poly: the two notes still share one filter and one amplifier, so a second note added while the first is held does not get its own attack.',
        },
        listen:
          'hold a key, then add a second. The new note just appears inside the sound already playing. Press both together for a clean two-note chord.',
      },
      {
        title: 'Gentle filter with key tracking',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) softens the keys and gives each chord a gentle pluck.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 6.2,
          'vcf.reso': 2,
          'vcf.keyTrk': true,
          'vcf.envDepth': 3,
          'env2.a': 0,
          'env2.d': 6.5,
          'env2.s': 3,
          'env2.r': 6.5,
        },
        notes: {
          'vcf.freq':
            'a medium cutoff that takes the edge off the top. Lower is muffled; higher is brighter and more present.',
          'vcf.reso': 'resonance, just a little, enough to round the pluck without a whistle.',
          'vcf.keyTrk':
            'key tracking makes the cutoff follow the notes, so high notes stay as bright as low ones.',
          'vcf.envDepth':
            'ENV is short for envelope. Envelope 2 lifts the cutoff this much at the start of each chord.',
          'env2.r':
            'opens instantly, closes over about half a second to a low hold, and eases down after release.',
        },
        listen:
          'a soft brightening at the start of each chord that settles over half a second. Both notes share it, so they pluck together.',
      },
      {
        title: 'Soft, ringing loudness',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). Here it gives the keys a soft start and a ringing tail, like an electric piano with the pedal half down.',
        set: {
          'env1.a': 3.5,
          'env1.d': 7,
          'env1.s': 6,
          'env1.r': 7,
        },
        notes: {
          'env1.a': 'a slightly soft attack that takes the click off without sounding slow.',
          'env1.s':
            'the level falls gently over most of a second to 60% and holds, so chords bloom and then settle.',
          'env1.r': 'half a second of fade after you let go, so one chord rings into the next.',
        },
        listen:
          'the tail after releasing a chord. Shorten R to hear the keys go dry and choppy, then set it back.',
      },
      {
        title: 'Tape wobble: ATT 2 to OSC 1+2',
        module: 'patch',
        why: 'This adds the worn-tape wobble in pitch. The LFO (low-frequency oscillator), a slow wave you do not hear directly, is sent to pitch. ATT 2 → OSC 1+2: Attenuator 2 already carries the LFO inside. Patching its output to OSC 1+2, the pitch input for both oscillators, sends that LFO to pitch.',
        set: {
          'att.2': 1,
          'lfo.rate': 3.3,
          'lfo.shape': 0,
        },
        notes: {
          'att.2':
            'the attenuator sets how much gets through. At 1 it is about half a semitone each way. Keep it low: a full-strength LFO would swing the pitch by octaves. It also feeds pulse width, which only matters on pulse shapes.',
          'lfo.rate': 'just under one wobble a second. Below 1 Hz sounds like warped tape.',
          'lfo.shape': 'a smooth swing with no jumps.',
        },
        cables: [['j.att2', 'j.osc12In']],
        listen:
          'a slow, seasick drift in pitch on held chords. Turn ATT 2 to 0 and back up to 1 for an A/B.',
      },
      {
        title: 'Delay',
        module: 'fx',
        why: 'An analogue echo sits under the keys and fills the space between chords.',
        set: {
          'delay.time': 6.5,
          'delay.repeats': 4,
          'delay.mix': 2.5,
          'od.drive': 1,
        },
        notes: {
          'delay.time':
            'about a fifth of a second between echoes, so they trail close behind each chord. It is a bucket-brigade delay, so each echo is a little darker than the last.',
          'delay.repeats':
            'how much echo is fed back. You hear a few repeats before they die away.',
          'delay.mix': 'echoes well behind the dry keys. At 0 there is no delay at all.',
        },
        listen:
          'short chords leaving a soft trail. The pitch wobble carries into the echoes, which adds to the old-tape feel.',
      },
    ],
    context: {
      'osc.para':
        'Gives each oscillator its own note. There is still one filter and one amplifier, so both notes share the same pluck.',
      'att.2':
        'Pitch wobble depth. At 1 it is about half a semitone each way. It also feeds pulse width, but that only matters on pulse shapes.',
      'lfo.rate': 'The speed of the wobble. Under 1 Hz sounds like a warped tape.',
      'osc1.shape':
        'Between saw and triangle. Turn towards saw for brighter keys, towards sine for something closer to a music box.',
      'osc.mix': 'In paraphonic mode this balances the two notes against each other.',
    },
    tweaks: [
      {
        id: 'att.2',
        try: 'Raise to 2',
        hear: 'The pitch drifts far enough to sound properly out of tune — old, damaged tape.',
      },
      {
        id: 'osc2.shape',
        try: 'Turn to 1 (pulse) with WIDTH at 3',
        hear: 'The second note becomes reedy, and the LFO now also sweeps its pulse width.',
      },
      {
        id: 'osc2.tune',
        try: 'Set to about 2.9 (a fifth up) and switch PARAPHONIC off',
        hear: 'One key now plays a two-note chord.',
      },
      {
        id: 'delay.mix',
        try: 'Raise to 5 with REPEATS at 6',
        hear: 'The keys wash into a hazy bed.',
      },
    ],
  },
  {
    id: 'dub-stab',
    name: 'Dub Chord Stab',
    ref: 'A hollow chord stab that dissolves into drifting echoes, the building block of Basic Channel’s dub techno',
    artist: 'Dub techno',
    tags: ['pluck', 'dub techno', '90s'],
    level: 2,
    blurb: 'Short, hollow chord stab that trails off into wavering echoes.',
    how: 'Oscillator 2 is tuned a fifth above Oscillator 1, so one key gives a two-note chord. The band-pass filter strips out both the bass and the top, which is the hollow, distant tone of dub techno. The analogue delay does the rest: long-ish repeats timed to the beat, with the LFO gently moving the delay time so the echoes drift in pitch.',
    bpm: 120,
    riff: [
      [0.5, 60, 0.3],
      [4.5, 60, 0.3],
      [6, 58, 0.3],
    ],
    steps: [
      {
        title: 'A fifth apart',
        module: 'osc',
        why: 'Tuning the two oscillators a fifth apart means one key plays a two-note chord, the base of a dub techno stab.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 2,
          'osc2.shape': 2,
          'osc1.range': '8',
          'osc2.range': '8',
          'osc2.tune': 2.92,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator, the part that makes the raw tone. The centre of the crossfade gives an equal blend.',
          'osc2.shape': 'sawtooths, bright and full of harmonics for the filter to hollow out.',
          'osc2.range': 'the same octave.',
          'osc2.tune':
            'seven semitones up is a fifth. The knob covers about an octave each way, so watch the readout and stop at +7.',
        },
        listen:
          'an open, organ-like chord from a single key. Nudge Oscillator 2’s TUNE slightly off +7 and hear it start to beat and sour.',
      },
      {
        title: 'Band-pass filter',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is switched to band-pass, which strips out the bass and the top together. That is the hollow, heard-through-a-wall tone of dub techno.',
        set: {
          'vcf.mode': 'bp',
          'vcf.freq': 6,
          'vcf.reso': 4.5,
          'vcf.envDepth': 3.5,
          'env2.a': 0,
          'env2.d': 5,
          'env2.s': 0,
          'env2.r': 5,
        },
        notes: {
          'vcf.mode':
            'press MODE until the middle lamp lights. Only a band around the cutoff gets through.',
          'vcf.freq':
            'the centre of that band, in the mids. This is the main performance control in this style: lower is muffled, higher is thinner and more nasal.',
          'vcf.reso':
            'resonance narrows and sharpens the band, making the stab more hollow and focused.',
          'vcf.envDepth': 'ENV is short for envelope. Envelope 2 lifts the band on each stab.',
          'env2.r':
            'a quick lift that falls away fast, giving each stab a small flick at the front.',
        },
        listen:
          'the chord losing its low end and its fizz. Switch MODE back to low-pass for a moment to hear the difference.',
      },
      {
        title: 'Short stab',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). With no sustain, every note is a short burst however long the key is held.',
        set: {
          'env1.a': 0,
          'env1.d': 5.2,
          'env1.s': 0,
          'env1.r': 5,
        },
        notes: {
          'env1.a': 'instant start for a sharp, rhythmic hit.',
          'env1.d': 'the stab dies away in under a fifth of a second.',
          'env1.s': 'nothing is held, so long and short presses sound the same.',
          'env1.r': 'a short tail if you let go early.',
        },
        listen:
          'hold a key and the chord still stops quickly. A short, dry stab leaves room for the echoes that come next.',
      },
      {
        title: 'Delay timed to the beat',
        module: 'fx',
        why: 'The delay is where the dub sound lives. Its echoes are timed so they fall between the beats.',
        set: {
          'delay.time': 8.35,
          'delay.repeats': 6.8,
          'delay.mix': 4.5,
          'od.drive': 1,
        },
        notes: {
          'delay.time':
            'about a dotted eighth note at 120 bpm, so echoes land off the beat. It is an analogue bucket-brigade delay, so each repeat comes back darker. At a different tempo, set it by ear.',
          'delay.repeats':
            'plenty of feedback for a long echo tail. Near maximum it builds instead of fading.',
          'delay.mix': 'nearly as much echo as dry sound.',
        },
        listen:
          'play a stab on each beat and hear the repeats fill the gaps and slowly darken. Raise REPEATS briefly towards 9 to hear the tail start to build on itself.',
      },
      {
        title: 'Make the echoes drift',
        module: 'patch',
        why: 'A slow, shallow movement of the delay time makes the echoes drift in pitch, like a tape echo with a worn motor. The LFO (low-frequency oscillator) provides that movement. ATT 2 → DELAY TIME: Attenuator 2 carries the LFO inside. This cable sends it to the delay time input, where it adds to the TIME knob.',
        set: {
          'att.2': 1.5,
          'lfo.rate': 2.5,
          'lfo.shape': 0,
        },
        notes: {
          'att.2':
            'how far the LFO moves the delay time. Small amounts give drift; large amounts give seasick warble.',
          'lfo.rate': 'one slow cycle roughly every three seconds.',
          'lfo.shape': 'a smooth swing with no jumps.',
        },
        cables: [['j.att2', 'j.delayTime']],
        listen:
          'the echo tail bending slightly flat and sharp as it fades. Turn ATT 2 up to 5 to hear it exaggerated, then bring it back.',
      },
    ],
    context: {
      'osc2.tune': 'Tuned a fifth up (+7 semitones) so one key plays a chord.',
      'vcf.mode':
        'Band-pass removes lows and highs together. That is the "heard through a wall" tone.',
      'vcf.freq':
        'Moves the band up and down. This is the main performance control for this style.',
      'delay.repeats': 'How long the echo tail lasts. Near maximum it builds instead of fading.',
      'delay.time':
        'Set to a dotted eighth at 120 bpm. Moving it while echoes are sounding bends their pitch.',
      'att.2':
        'How far the LFO moves the delay time. Small amounts give drift; large amounts give seasick warble.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Sweep slowly between 4.5 and 7.5 as the stabs repeat',
        hear: 'The chord moves from murky to thin and bright, and the echoes keep the older tone as they fade.',
      },
      {
        id: 'delay.repeats',
        try: 'Push to 9 for a bar, then pull back',
        hear: 'The echoes pile up into a wash, then settle again.',
      },
      {
        id: 'od.drive',
        try: 'Raise to 5',
        hear: 'The stab gets a gritty, saturated edge and drives the delay harder.',
      },
      {
        id: 'osc2.tune',
        try: 'Set to about 1.25 (a minor third up)',
        hear: 'A darker, minor-sounding stab.',
      },
    ],
  },
  {
    id: 'sync-lead',
    name: 'Sync Sweep Lead',
    ref: 'A tearing sync lead that sweeps through its harmonics on every note, as in the synth hook of The Cars’ "Let’s Go"',
    artist: 'New wave',
    tags: ['lead', 'new wave', '80s'],
    level: 2,
    blurb: 'Tearing, vocal lead where every note sweeps through its harmonics.',
    how: 'With OSC SYNC on, Oscillator 1 forces Oscillator 2 to restart its wave each cycle. Oscillator 2 can no longer change pitch, so raising its tuning changes its tone instead, adding sharp harmonics. Patching Envelope 2 to Oscillator 2’s pitch does that raising automatically on each note, which is the classic sync sweep.',
    bpm: 112,
    riff: [
      [0, 64, 0.9],
      [1, 67, 0.4],
      [1.5, 69, 1.4],
      [3, 71, 0.4],
      [3.5, 69, 0.4],
      [4, 67, 1.4],
      [5.5, 64, 0.4],
      [6, 62, 1.8],
    ],
    steps: [
      {
        title: 'Listen to Oscillator 2 only',
        module: 'osc',
        why: 'The sound in this patch comes from Oscillator 2, so the mix is set to hear it alone. OSC MIX 5 (OSC 2 only).',
        set: {
          'osc.mix': 5,
          'osc2.shape': 2,
          'osc2.range': '8',
          'osc1.range': '8',
          'osc1.tune': 0,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator, the part that makes the raw tone. Fully right on the crossfade means only Oscillator 2 is heard. Oscillator 1 still runs silently and will control it once sync is on.',
          'osc2.shape':
            'a sawtooth, bright with every harmonic, which is the best raw material for sync.',
          'osc1.range':
            'the same octave, so Oscillator 1 sets the pitch the synced oscillator will lock to.',
          'osc1.tune': 'centred, so the pitch follows the keys.',
        },
        listen: 'a plain, bright saw. Nothing tears yet.',
      },
      {
        title: 'Switch on OSC SYNC and raise TUNE',
        module: 'osc',
        why: 'Hard sync makes Oscillator 1 restart Oscillator 2’s wave on every cycle. Oscillator 2 can no longer change pitch, so its TUNE knob changes the tone instead.',
        set: {
          'osc.sync': true,
          'osc2.tune': 2,
        },
        notes: {
          'osc.sync': 'Oscillator 2 now always plays Oscillator 1’s pitch.',
          'osc2.tune':
            'raising it adds sharp, nasal harmonics without changing the note. Higher gives more and harder harmonics; at 0 the sync is barely heard.',
        },
        listen:
          'turn Oscillator 2’s TUNE slowly up and down on a held note. The pitch stays put while the tone tears and shifts, almost like a voice.',
      },
      {
        title: 'Patch ENV 2 to OSC 2',
        module: 'patch',
        why: 'Patching Envelope 2 to Oscillator 2’s pitch does that tuning sweep automatically on every note. This is the classic sync lead. ENV 2 → OSC 2: ENV 2 is Envelope 2 as a voltage; an envelope is a shape that runs once per note. OSC 2 is Oscillator 2’s own pitch input, which changes tone rather than pitch while sync is on. The envelope pushes the tuning up at the start of each note and lets it fall back. D 6.8 (690 ms): about two-thirds of a second to fall. This is the length of the sweep. S 20%: where the sweep comes to rest while a key is held.',
        set: {
          'env2.a': 0,
          'env2.d': 6.8,
          'env2.s': 2,
          'env2.r': 5,
        },
        notes: {
          'env2.a': 'the sweep starts at its sharpest instantly.',
          'env2.r': 'a quick return after release.',
        },
        cables: [['j.env2', 'j.osc2In']],
        listen:
          'each note starts bright and tearing and slides to mellow. Shorten D for a quick zap, lengthen it for a slow “yeow”.',
      },
      {
        title: 'Open filter',
        module: 'filter',
        why: 'The sweep is the sound, so the VCF (voltage-controlled filter) is left mostly open and does not move.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 8,
          'vcf.reso': 1.5,
          'vcf.envDepth': 0,
          'vcf.keyTrk': true,
        },
        notes: {
          'vcf.freq':
            'trims only the harshest fizz from the top. Lower would dull the sync harmonics you just built.',
          'vcf.reso': 'resonance, just a touch, with no whistle.',
          'vcf.envDepth':
            'ENV is short for envelope. Envelope 2 is busy on the pitch cable; at zero it does not move the cutoff as well.',
          'vcf.keyTrk':
            'key tracking makes the cutoff follow the notes, so high notes stay as bright as low ones.',
        },
        listen:
          'very little change, only slightly less fizz on top. Pull FREQ down to 5 to hear how much of the sweep the filter could hide, then return it to 8.',
      },
      {
        title: 'Lead playing feel',
        module: 'amp',
        why: 'The last touches give it a lead-playing feel: a solid note, a slight slide, a little grit and a short echo.',
        set: {
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 9,
          'env1.r': 5,
          'porta.time': 1,
          'od.drive': 3,
          'delay.mix': 2,
          'delay.time': 7,
          'delay.repeats': 3.5,
        },
        notes: {
          'env1.r':
            'Envelope 1 sets loudness through the VCA (voltage-controlled amplifier). Instant start, near-full hold, short tail.',
          'porta.time': 'portamento, a quick pitch slide from each note to the next.',
          'od.drive':
            'light overdrive after the filter, adding grit that helps a lead cut through a mix.',
          'delay.repeats': 'a quiet echo about a quarter of a second behind, with a few repeats.',
        },
        listen:
          'legato phrases gliding between notes with a short echo behind. Blend OSC MIX back towards the centre to add a solid fundamental under the sweep.',
      },
    ],
    context: {
      'osc.sync':
        'Locks Oscillator 2 to Oscillator 1’s pitch. Without it, this patch is just an oscillator whose pitch swoops wildly.',
      'osc2.tune': 'With sync on this is a tone control. Higher means more, sharper harmonics.',
      'env2.d': 'The length of the sweep on each note.',
      'env2.s': 'Where the sweep comes to rest while a key is held.',
      'osc.mix':
        'Fully right so only the synced oscillator is heard. Blend Oscillator 1 back in for a solid fundamental underneath.',
    },
    tweaks: [
      {
        id: 'env2.d',
        try: 'Move between 4 and 8',
        hear: 'Short gives a spitting "pew" at the front of each note; long gives a slow, vocal sweep.',
      },
      {
        id: 'osc2.tune',
        try: 'Sweep by hand from 0 to 5',
        hear: 'The same tone change the envelope makes, under your control.',
      },
      {
        id: 'osc.mix',
        try: 'Bring back to 1.5',
        hear: 'Oscillator 1 adds body under the sweep.',
      },
      {
        id: 'osc.sync',
        try: 'Switch off',
        hear: 'The lock is gone: Oscillator 2’s pitch now dives on every note. That is what sync was hiding.',
      },
    ],
  },
  {
    id: 'zap-kick',
    name: 'Zap Kick Drum',
    ref: 'Kraftwerk’s "Numbers" in one hit: a sine kick whose pitch dives in a few milliseconds',
    artist: 'Electro',
    tags: ['perc', 'electro', 'drums'],
    level: 3,
    blurb: 'Synthesised kick: a sine wave whose pitch dives in a few milliseconds.',
    how: 'An analogue kick is a sine wave that starts high and drops very quickly to a low note, with a short loudness envelope. The Neutron has no knob for "envelope to pitch", so you build it from the patch bay: Envelope 2 goes into Attenuator 2, and Attenuator 2 goes to the pitch of both oscillators. The ATT 2 knob then sets how far the pitch dives.',
    bpm: 118,
    riff: [
      [0, 43, 0.3],
      [1, 43, 0.3],
      [2, 43, 0.3],
      [2.75, 43, 0.2],
      [3, 43, 0.3],
    ],
    steps: [
      {
        title: 'A sine wave',
        module: 'osc',
        why: 'The body of an analogue kick is a pure, low tone, so start with a sine wave and nothing else. OSC MIX −5 (OSC 1 only).',
        set: {
          'osc.mix': -5,
          'osc1.shape': 4,
          'osc1.range': '16',
          'osc1.tune': 0,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator, the part that makes the raw tone. Fully left on the crossfade means only Oscillator 1 is heard.',
          'osc1.shape':
            'fully right on the morph. A sine has no harmonics at all, just the fundamental, which is the round thump of a kick. A little towards triangle adds some knock.',
          'osc1.range': 'an octave below 8’, down where a kick’s weight sits.',
          'osc1.tune':
            'the final pitch of the kick. Later you can tune it to the key of the track.',
        },
        listen:
          'a smooth, hooting tone that holds as long as the key is down. It needs a short envelope before it sounds like a drum.',
      },
      {
        title: 'Short loudness envelope',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). A drum has no held part, so the note dies away on its own.',
        set: {
          'env1.a': 0,
          'env1.d': 5.6,
          'env1.s': 0,
          'env1.r': 5.4,
        },
        notes: {
          'env1.a': 'full level instantly, for a hard hit.',
          'env1.d':
            'the length of the kick’s body, about a quarter of a second. Shorter is a tight, clicky kick; longer is boomier.',
          'env1.s': 'nothing is held, so the sound fades out even with the key down.',
          'env1.r':
            'the release is set close to the decay, so short and long key presses sound the same.',
        },
        listen:
          'a short, round “boop” on each key. It still has no punch: the pitch does not move yet.',
      },
      {
        title: 'A very fast Envelope 2',
        module: 'env',
        why: 'Envelope 2 is set up very fast, ready to drive the pitch in the next step. An envelope is a shape that runs once per note.',
        set: {
          'env2.a': 0,
          'env2.d': 3.6,
          'env2.s': 0,
          'env2.r': 3.6,
        },
        notes: {
          'env2.a':
            'the envelope starts at full straight away, so the pitch will begin high on the first instant.',
          'env2.d':
            'about 50 ms of fall. Long enough to hear as a thump, too short to hear as a falling note. This is the most sensitive control in the patch.',
          'env2.r':
            'the envelope always falls to nothing and resets quickly, so repeated hits sound the same.',
        },
        listen:
          'no change yet. Envelope 2 is only wired to the filter, through ENV DEPTH, which is still at 0.',
      },
      {
        title: 'Patch ENV 2 → ATT2 IN, ATT 2 → OSC 1+2',
        module: 'patch',
        why: 'Two cables build the envelope-to-pitch route the Neutron has no knob for. ENV 2 → ATT2 IN: Attenuator 2 normally carries the LFO (low-frequency oscillator). This cable replaces the LFO with Envelope 2. ATT 2 → OSC 1+2: sends the attenuated envelope to the pitch of both oscillators. OSC 1+2 is the shared pitch input.',
        set: {
          'att.2': 7.5,
        },
        notes: {
          'att.2':
            'the attenuator is now your pitch-dive depth. Low is a soft thud; high is a laser zap. Full strength moves pitch a long way, which is why it goes through the attenuator.',
        },
        cables: [
          ['j.env2', 'j.att2In'],
          ['j.att2', 'j.osc12In'],
        ],
        listen:
          'each hit now starts with a fast downward swoop into the low sine, the classic synth kick. Sweep ATT 2 from 3 to 9 while playing and hear it go from thud to zap.',
      },
      {
        title: 'Click and weight',
        module: 'filter',
        why: 'The filter adds a click to the front and the overdrive adds weight.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 6.5,
          'vcf.reso': 0,
          'vcf.envDepth': 3,
          'od.drive': 4.5,
          'od.tone': 4,
          'od.level': 8,
        },
        notes: {
          'vcf.freq': 'the VCF (voltage-controlled filter) rests fairly open, trimming the top.',
          'vcf.reso': 'no resonance, so the filter does not ring or add a pitch of its own.',
          'vcf.envDepth':
            'ENV is short for envelope. Envelope 2 also lifts the cutoff for its brief 48 ms, adding a click at the attack.',
          'od.drive':
            'overdrive squares off the sine, making the kick harder and louder without making it longer, because it sits before the amplifier.',
          'od.level':
            'TONE slightly left rounds the grit; LEVEL is the overdrive’s output and so the synth’s volume.',
        },
        listen:
          'a firmer, punchier kick with a tick at the front. Compare DRIVE at 1 and 4.5 to hear how much weight it adds.',
      },
    ],
    context: {
      'att.2':
        'How far the pitch dives at the start of each hit. Low is a soft thud; high is a laser zap.',
      'env2.d': 'How long the pitch dive takes. This is the most sensitive control in the patch.',
      'env1.d': 'The length of the kick’s body.',
      'osc1.shape': 'Sine for a clean kick. Towards triangle adds a little knock.',
      'od.drive': 'Squares off the sine for a harder, louder kick.',
      'osc1.tune': 'The final pitch of the kick. Tune it to the track.',
    },
    tweaks: [
      {
        id: 'env2.d',
        try: 'Lengthen to 5.5',
        hear: 'The dive becomes audible as a falling "pew" — an electro tom or laser.',
      },
      {
        id: 'att.2',
        try: 'Sweep from 4 to 10',
        hear: 'From a soft, round thud to a sharp zap.',
      },
      {
        id: 'mix.noise',
        try: 'Raise to 5, set MODE to band-pass and ENV DEPTH to 6',
        hear: 'Noise plus a tuned thump: the start of a snare.',
      },
      {
        id: 'od.drive',
        try: 'Push to 8',
        hear: 'A distorted, hard techno kick.',
      },
    ],
  },
  {
    id: 'sighing-pad',
    name: 'Sighing PWM Pad',
    ref: 'A slow pulse-wave shimmer that dims while held and opens as it fades, an ambient pad of the kind Brian Eno spread out',
    artist: 'Ambient',
    tags: ['pad', 'ambient', 'drone'],
    level: 3,
    blurb:
      'Slow, shimmering pad that starts bright, darkens as you hold it and opens again as it fades.',
    how: 'Two pulse waves have their width swept by the LFO through Attenuator 2, which gives a slow, chorus-like shimmer with no cable needed. The unusual part is the filter: ENV DEPTH only pushes upwards, so to make the filter close during a note you patch the inverter (which carries Envelope 2 upside down) into FREQ MOD. The delay adds space.',
    bpm: 50,
    riff: [
      [0, 50, 3.4],
      [0.5, 57, 2.9],
      [4, 48, 3.4],
      [4.5, 55, 2.9],
    ],
    steps: [
      {
        title: 'Two pulse waves, slightly detuned',
        module: 'osc',
        why: 'Two pulse waves an octave apart make the raw material for a shimmering pad.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 1,
          'osc2.shape': 1,
          'osc1.range': '8',
          'osc2.range': '16',
          'osc2.tune': 0.03,
          'osc1.width': 5,
          'osc2.width': 4,
          'osc.para': true,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator, the part that makes the raw tone. The centre of the crossfade gives both an equal share.',
          'osc2.shape':
            'hollow, reedy waves whose width can be moved, which is where the shimmer will come from.',
          'osc2.range': 'an octave apart, so Oscillator 2 adds a lower layer.',
          'osc2.tune': 'a hair of detune, adding a slow beat.',
          'osc2.width':
            'a square on 1, a slightly thinner pulse on 2, so the layers differ in colour.',
          'osc.para':
            'hold two keys and each oscillator plays one, so you can play two-note chords.',
        },
        listen: 'a hollow, organ-like tone. Hold two keys to hear each oscillator take a note.',
      },
      {
        title: 'Pulse-width modulation with ATT 2',
        module: 'mod',
        why: 'PWM (pulse-width modulation) makes the pulse waves slowly thin and fatten, which sounds like a gentle chorus. The Neutron has no knob marked PWM: ATT 2 is it.',
        set: {
          'att.2': 5.5,
          'lfo.rate': 3,
          'lfo.shape': 1,
        },
        notes: {
          'att.2':
            'Attenuator 2 carries the LFO (low-frequency oscillator) to both oscillators’ pulse width with no cable needed. This knob sets how far the width swings. Too high and the pulses thin out to nothing at the extremes.',
          'lfo.rate': 'the speed of the shimmer, a little more than one sweep every two seconds.',
          'lfo.shape': 'an even, steady swing, which gives the smoothest shimmer.',
        },
        listen:
          'a slow swirling on held notes. Turn ATT 2 to 0 and back up to hear the static pulse come alive.',
      },
      {
        title: 'Slow loudness',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). Here it makes notes fade in and overlap.',
        set: {
          'env1.a': 7,
          'env1.d': 6,
          'env1.s': 9,
          'env1.r': 8,
        },
        notes: {
          'env1.a': 'a slow attack, so notes swell in rather than start with a hit.',
          'env1.s':
            'after the peak the level barely dips, holding at 90% for as long as the key is down.',
          'env1.r': 'more than a second of fade after you let go, so one chord overlaps the next.',
        },
        listen:
          'notes blooming in and trailing on after release. Play slow chord changes and hear them blend into one another.',
      },
      {
        title: 'Bright resting filter',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) starts well open. The next step makes it close during each note, so this sets the brightest point.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 7.6,
          'vcf.reso': 2.5,
          'vcf.envDepth': 0,
          'vcf.keyTrk': true,
        },
        notes: {
          'vcf.freq':
            'fairly bright. This is the tone heard at the very start and end of each note.',
          'vcf.reso': 'resonance, a light peak that gives the filter movement a little voice.',
          'vcf.envDepth':
            'ENV is short for envelope. ENV DEPTH only pushes the cutoff upwards, so it stays off here; the downward move is patched next.',
          'vcf.keyTrk':
            'key tracking makes the cutoff follow the notes, so the two paraphonic notes stay evenly bright.',
        },
        listen:
          'a clear, bright pad. Lower FREQ briefly to preview the darker sound it will sink to.',
      },
      {
        title: 'Patch INVERT to FREQ MOD',
        module: 'patch',
        why: 'This cable is what makes the pad sigh. ENV DEPTH can only push the cutoff up, so the inverter provides a downward push. INVERT → FREQ MOD: the inverter carries Envelope 2 upside down. FREQ MOD is the cutoff modulation input; this cable also removes the LFO that normally feeds it, so the LFO now only moves pulse width.',
        set: {
          'vcf.modDepth': 5,
          'env2.a': 8.6,
          'env2.d': 5,
          'env2.s': 10,
          'env2.r': 7.5,
        },
        notes: {
          'vcf.modDepth':
            'scales the inverted envelope, so it sets how far the filter closes while a note is held.',
          'env2.a': 'how slowly the pad darkens after a key is pressed.',
          'env2.s': 'the envelope reaches full and stays there, so the pad stays dark while held.',
          'env2.r': 'how slowly it brightens again after release.',
        },
        cables: [['j.invert', 'j.freqMod']],
        listen:
          'each chord starts bright, dulls over a second or so, then opens up again as it fades.',
      },
      {
        title: 'Space',
        module: 'fx',
        why: 'A long analogue delay adds space and stands in for reverb.',
        set: {
          'delay.time': 7.5,
          'delay.repeats': 5.5,
          'delay.mix': 3.5,
          'od.drive': 1,
        },
        notes: {
          'delay.time':
            'echoes a little over a quarter of a second apart. It is a bucket-brigade delay, so each repeat comes back darker and blurs into the pad.',
          'delay.repeats': 'moderate feedback, a tail of several echoes.',
          'delay.mix': 'echoes clearly present but behind the dry pad.',
        },
        listen:
          'the space around the pad, especially as notes fade. Pull MIX to 0 and the pad sounds close and dry.',
      },
    ],
    context: {
      'att.2':
        'Pulse-width modulation depth. Too high and the pulses thin out to nothing at the extremes.',
      'lfo.rate':
        'The speed of the shimmer. The cable into FREQ MOD has removed the LFO from the filter, so here it only moves pulse width.',
      'vcf.modDepth':
        'Scales the inverted envelope, so it sets how far the filter closes while you hold a note.',
      'env2.a': 'How slowly the pad darkens after a key is pressed.',
      'env2.r': 'How slowly it brightens again after release.',
      'vcf.freq':
        'The brightest point of the pad, heard at the very start and the very end of each note.',
    },
    tweaks: [
      {
        id: 'vcf.modDepth',
        try: 'Raise to 8',
        hear: 'Held notes sink almost to silence, then bloom when you let go.',
      },
      {
        id: 'vcf.mode',
        try: 'Press MODE for high-pass',
        hear: 'Now the inverted envelope lets the bass in as you hold: the pad gains weight instead of losing brightness.',
      },
      {
        id: 'lfo.shape',
        try: 'Turn to 0 (sine) and RATE to 2',
        hear: 'A slower, gentler shimmer.',
      },
      {
        id: 'vca.bias',
        try: 'Raise to 4',
        hear: 'The pad never fully stops: a drone you can play over.',
      },
    ],
  },
  {
    id: 'reese-bass',
    name: 'Detuned Reese Bass',
    ref: 'Two sawtooths churning slightly out of tune, the dark Reese bass of Kevin Saunderson’s "Just Want Another Chance"',
    artist: 'Kevin Saunderson',
    tags: ['bass', 'drum & bass', '90s'],
    level: 1,
    blurb: 'Dark, slowly churning bass made from two sawtooths tuned slightly apart.',
    how: 'Two sawtooths at almost the same pitch drift in and out of step with each other. When they line up the bass is full; when they oppose each other parts of the tone cancel, and the result is a slow churning that never quite repeats. A low-pass filter keeps only the bottom of that movement, and a very slow LFO, already wired to the filter through MOD DEPTH, opens and closes it a little.',
    bpm: 172,
    riff: [
      [0, 41, 3.6],
      [4, 41, 1.6],
      [6, 44, 0.9],
      [7, 39, 0.9],
    ],
    steps: [
      {
        title: 'Two sawtooths, slightly apart',
        module: 'osc',
        why: 'Two sawtooths tuned slightly apart drift in and out of step, which is the whole Reese effect. When they line up the bass is full; when they oppose, parts of the tone cancel.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 2,
          'osc2.shape': 2,
          'osc1.range': '16',
          'osc2.range': '16',
          'osc1.tune': 0,
          'osc2.tune': 0.12,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator. At the centre of the crossfade both saws are equal, which gives the deepest cancelling. Off-centre the churn gets shallower.',
          'osc2.shape': 'every harmonic present, so there is a lot to phase against itself.',
          'osc2.range': 'an octave below 8’, in bass range.',
          'osc2.tune':
            'the small gap is the effect. A wider gap churns faster; at zero the movement stops.',
        },
        listen:
          'hold a note and hear a slow churning that never quite repeats. Turn Oscillator 2’s TUNE back to 0 to hear it go still.',
      },
      {
        title: 'Low-pass, mostly closed',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) keeps only the bottom of that movement and turns the churn into a growl.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 4.7,
          'vcf.reso': 2.5,
          'vcf.keyTrk': false,
          'vcf.envDepth': 0,
        },
        notes: {
          'vcf.freq':
            'the buzz goes and you hear mostly low end. Lower is a sub rumble; higher lets the phasing top through.',
          'vcf.reso': 'resonance, a little edge at the cutoff.',
          'vcf.keyTrk': 'key tracking off, so the cutoff stays put whatever note you play.',
          'vcf.envDepth':
            'ENV is short for envelope. Envelope 2 is not moving the filter, so the tone stays steady and the churning is the only motion.',
        },
        listen:
          'a dark growl that still moves underneath. Turn FREQ up to 7 for a moment to hear the full, buzzy phasing.',
      },
      {
        title: 'A very slow LFO on the filter',
        module: 'mod',
        why: 'A very slow LFO (low-frequency oscillator) opens and closes the filter a little, on top of the churn. The LFO is a repeating wave you do not hear directly; it moves other settings.',
        set: {
          'vcf.modDepth': 2.4,
          'lfo.rate': 2.6,
          'lfo.shape': 1,
          'lfo.keySync': false,
        },
        notes: {
          'vcf.modDepth':
            'with nothing patched into FREQ MOD, the LFO already reaches the cutoff. This sets how far it moves it; kept low so it is a gentle drift.',
          'lfo.rate': 'one cycle every two and a half seconds.',
          'lfo.shape': 'an even rise and fall.',
          'lfo.keySync':
            'the LFO runs free, so it never lines up with the notes the same way twice.',
        },
        listen: 'the bass slowly brightening and darkening over a couple of seconds.',
      },
      {
        title: 'Held loudness',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). For a held bass, notes should stay at full weight.',
        set: {
          'env1.a': 1.5,
          'env1.d': 5,
          'env1.s': 10,
          'env1.r': 4,
        },
        notes: {
          'env1.a': 'a slightly softened attack that takes off the click without losing punch.',
          'env1.s': 'full sustain, so long notes stay at full level and keep filling the low end.',
          'env1.r': 'a short release, so notes stop cleanly.',
        },
        listen: 'long notes holding steady, with only the churn and slow filter moving.',
      },
      {
        title: 'Some overdrive',
        module: 'fx',
        why: 'Overdrive after the filter thickens the growl and evens out the dips where the two sawtooths cancel.',
        set: {
          'od.drive': 4,
          'od.tone': 4,
          'od.level': 7,
        },
        notes: {
          'od.drive':
            'moderate distortion. It squashes the loud and quiet moments of the churn closer together, so the bass stays present in a mix.',
          'od.tone':
            'below centre keeps the top rounded. Right of centre would thin the bass and add bite.',
          'od.level': 'the overdrive’s output and the synth’s volume, just under the default 8.',
        },
        listen:
          'compare DRIVE at 1 and 4. The driven version is thicker and steadier in level, with the churn more even.',
      },
    ],
    context: {
      'osc2.tune':
        'In this sound the small gap between the oscillators is the whole effect. A wider gap churns faster; at zero the movement stops.',
      'osc.mix':
        'At the centre the two sawtooths are equal, which gives the deepest cancelling. Off-centre the churning gets shallower.',
      'vcf.freq':
        'How much of the churning you hear. Lower is a sub rumble; higher lets the buzzing, phasing top through.',
      'vcf.modDepth': 'How far the slow LFO moves the cutoff.',
      'lfo.rate':
        'The speed of the slow filter movement. It runs free, so it never lines up with the notes the same way twice.',
      'od.drive':
        'Thickens the tone and makes the loud and quiet moments of the churning more even.',
    },
    tweaks: [
      {
        id: 'osc2.tune',
        try: 'Move between 0.05 and 0.3',
        hear: 'The churning goes from a slow swell to a fast, seasick beating.',
      },
      {
        id: 'vcf.freq',
        try: 'Open slowly from 4 to 7 on a held note',
        hear: 'The buzzing, phasing upper part of the two sawtooths comes through: the brighter, later style of Reese.',
      },
      {
        id: 'vcf.mode',
        try: 'Press MODE for band-pass',
        hear: 'The sub goes and a nasal, hollow growl is left, useful as a layer over a separate sub bass.',
      },
      {
        id: 'od.drive',
        try: 'Push to 7',
        hear: 'A harder, more distorted growl with less difference between loud and quiet moments.',
      },
    ],
  },
  {
    id: 'wobble-bass',
    name: 'LFO Wobble Bass',
    ref: 'Heavy bass whose filter opens and shuts in time with the beat, as Skream and Benga wobbled it in 2000s dubstep',
    artist: 'Dubstep',
    tags: ['bass', 'dubstep', '2000s'],
    level: 1,
    blurb: 'Heavy bass whose filter opens and closes in time with the beat.',
    how: 'The wobble is the LFO moving the filter cutoff, and on the Neutron that connection is already made: MOD DEPTH sets the amount. A resonant low-pass filter gives each opening a vocal "wow". The LFO’s RATE sets the rhythm of the wobble and its SHAPE sets the character, so those two knobs are what you play.',
    bpm: 140,
    riff: [
      [0, 41, 1.9],
      [2, 41, 0.9],
      [3, 44, 0.9],
      [4, 39, 1.9],
      [6, 41, 1.4],
    ],
    steps: [
      {
        title: 'Saw with a square underneath',
        module: 'osc',
        why: 'A sawtooth with a square underneath gives a thick, full bass for the filter to wobble.',
        set: {
          'osc.mix': -1.5,
          'osc1.shape': 2,
          'osc1.range': '16',
          'osc2.shape': 1,
          'osc2.width': 5,
          'osc2.range': '16',
          'osc2.tune': 0.04,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator. A little left of centre on the crossfade favours Oscillator 1.',
          'osc1.shape': 'a sawtooth, bright and buzzy, an octave below 8’.',
          'osc2.range':
            'a square pulse at the same octave. Its hollow tone adds body under the saw.',
          'osc2.tune': 'a slight detune so the two beat gently.',
        },
        listen:
          'a heavy, buzzy bass note with a slow beat in it. The filter is still open, so it is bright for now.',
      },
      {
        title: 'Resonant low-pass, set low',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is set to the middle of the wobble, not the bottom: the LFO will push the cutoff above and below this point.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 4.5,
          'vcf.reso': 5.5,
          'vcf.keyTrk': false,
          'vcf.envDepth': 0,
        },
        notes: {
          'vcf.freq':
            'lower keeps the wobble mostly closed with brief openings; higher keeps it mostly open.',
          'vcf.reso':
            'resonance adds the “wow” as the cutoff passes through the harmonics. Too high and the bass thins out.',
          'vcf.keyTrk': 'key tracking off, so every note wobbles the same way.',
          'vcf.envDepth':
            'ENV is short for envelope. Envelope 2 stays off the filter; the LFO does all the moving.',
        },
        listen: 'a dark, slightly nasal bass. Sweep FREQ by hand to preview the wobble.',
      },
      {
        title: 'Turn up MOD DEPTH',
        module: 'mod',
        why: 'No cable needed. The LFO (low-frequency oscillator), a repeating wave you do not hear directly, already feeds the filter’s FREQ MOD input.',
        set: {
          'vcf.modDepth': 6,
        },
        notes: {
          'vcf.modDepth':
            'how far the LFO moves the cutoff, the depth of the wobble. At 6 it swings about three octaves either side of FREQ.',
        },
        listen:
          'a steady wobble, bright and dark about six times a second at the default LFO speed. Turn MOD DEPTH down to 2 and back up to 6 to hear the depth change.',
      },
      {
        title: 'Set the LFO to the beat',
        module: 'lfo',
        why: 'The LFO’s RATE sets the rhythm of the wobble and its SHAPE sets the character, so these are the knobs you play.',
        set: {
          'lfo.rate': 4.74,
          'lfo.shape': 0,
          'lfo.keySync': true,
        },
        notes: {
          'lfo.rate':
            'about one wobble per eighth note at 140 bpm. Around 4.13 is quarter notes, 5.09 eighth-note triplets, 5.34 sixteenths. Changing it mid-phrase is the main move in this style.',
          'lfo.shape':
            'a round “wow-wow”. Saws give a one-way ramp that snaps back; square switches between closed and open.',
          'lfo.keySync':
            'restarts the LFO on each note, so every note starts at the same point of the wobble and stays locked to your playing.',
        },
        listen:
          'play a note on the beat and the wobble lines up. Try RATE at 4.13 then 5.34 to hear the rhythm halve and double.',
      },
      {
        title: 'Loudness and drive',
        module: 'fx',
        why: 'Envelope 1 holds the note at full weight, and overdrive makes the open part of each wobble bark.',
        set: {
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 10,
          'env1.r': 3.5,
          'od.drive': 5,
          'od.tone': 4.5,
          'od.level': 6.5,
        },
        notes: {
          'env1.r':
            'Envelope 1 sets loudness through the VCA (voltage-controlled amplifier). Instant start, full sustain for held notes, short release for clean stops.',
          'od.drive':
            'overdrive after the filter. It hits hardest when the filter is open, so the bright half of each wobble barks.',
          'od.tone': 'slightly left of centre, rounding off the fizz.',
          'od.level': 'the overdrive’s output and the synth’s volume, lowered a little.',
        },
        listen: 'the open part of each wobble growling. Set DRIVE to 1 and back to 5 for an A/B.',
      },
    ],
    context: {
      'lfo.rate':
        'The rhythm of the wobble. At 140 bpm: 4.13 is quarter notes, 4.74 is eighth notes, 5.09 is eighth-note triplets, 5.34 is sixteenths. Changing it during a phrase is the main performance move in this style.',
      'lfo.shape':
        'Sine gives a round "wow-wow". Saw and reverse saw give a one-way ramp that snaps back. Square switches between closed and open with nothing in between.',
      'lfo.keySync':
        'Restarts the wobble on every note, so the rhythm stays locked to your playing.',
      'vcf.modDepth': 'How far the LFO moves the cutoff. This is the depth of the wobble.',
      'vcf.freq':
        'The centre of the wobble. Lower keeps it mostly closed with brief openings; higher keeps it mostly open.',
      'vcf.reso': 'The vocal quality of each opening. Too high and the bass thins out.',
      'od.drive': 'Adds bark to the open half of each wobble.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Switch between 4.13, 4.74 and 5.09 while the riff plays',
        hear: 'Quarter-note, eighth-note and triplet wobbles. Changing between them is how wobble bass lines are phrased.',
      },
      {
        id: 'lfo.shape',
        try: 'Turn to 4 (reverse saw)',
        hear: 'Each wobble now starts open and closes, a "yoi-yoi" instead of a "wow-wow".',
      },
      {
        id: 'lfo.shape',
        try: 'Turn to 3 (square)',
        hear: 'A hard on-off chop with no sweep in between.',
      },
      {
        id: 'vcf.modDepth',
        try: 'Reduce to 3',
        hear: 'A shallower wobble that stays dark: more of a throb.',
      },
    ],
  },
  {
    id: 'funk-drive-lead',
    name: 'Overdriven Filter Lead',
    ref: 'Daft Punk’s "Da Funk" in outline: a resonant lead that bites on each note and rasps through overdrive',
    artist: 'Daft Punk',
    tags: ['lead', 'french house', '90s'],
    level: 1,
    blurb: 'Rasping, distorted lead where each note bites and then closes down.',
    how: 'One sawtooth goes through a resonant low-pass filter that Envelope 2 opens sharply on every note. The OVERDRIVE section comes after the filter, so it distorts the resonant sweep itself and turns a fairly polite sound into a rasp. A little portamento slurs the notes together.',
    bpm: 112,
    riff: [
      [0, 62, 0.4],
      [0.5, 62, 0.2],
      [0.75, 65, 0.6],
      [1.5, 60, 0.4],
      [2, 57, 0.9],
      [3, 60, 0.2],
      [3.25, 62, 0.2],
      [3.5, 55, 0.4],
    ],
    steps: [
      {
        title: 'One sawtooth',
        module: 'osc',
        why: 'Start with one plain sawtooth. At this point it is bright and simple; the filter and overdrive will give it its character. OSC MIX −5 (OSC 1 only).',
        set: {
          'osc.mix': -5,
          'osc1.shape': 2,
          'osc1.range': '8',
          'osc1.tune': 0,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator, the part that makes the raw tone. Fully left on the crossfade means only Oscillator 1 is heard.',
          'osc1.shape': 'a sawtooth, carrying every harmonic.',
          'osc1.range': 'the normal playing octave for a lead.',
          'osc1.tune': 'centred, so the oscillator plays in tune with the keys.',
        },
        listen: 'a bright, plain buzz. Keep this sound in mind to compare with the finished lead.',
      },
      {
        title: 'Close the filter and add resonance',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is closed right down with resonance ready to sing once it moves.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 4.4,
          'vcf.reso': 6,
          'vcf.keyTrk': true,
        },
        notes: {
          'vcf.freq':
            'the cutoff, and where the filter rests after the envelope. This low, the note is dull. This is the knob to move by hand during a phrase.',
          'vcf.reso':
            'resonance puts a whistle-like peak at the cutoff. It will show once the envelope moves it.',
          'vcf.keyTrk':
            'key tracking makes the cutoff follow the notes, so high and low notes stay equally bright.',
        },
        listen:
          'a muffled, dull note. Sweep FREQ upwards to hear the resonant peak rise through the harmonics.',
      },
      {
        title: 'Envelope 2 opens it on each note',
        module: 'env',
        why: 'Envelope 2 opens the filter sharply on every note. An envelope is a shape that runs once per note.',
        set: {
          'vcf.envDepth': 5,
          'env2.a': 0,
          'env2.d': 5.8,
          'env2.s': 2.5,
          'env2.r': 4,
        },
        notes: {
          'vcf.envDepth':
            'ENV is short for envelope. This sets how far Envelope 2 pushes the cutoff up at the start of each note.',
          'env2.a': 'the filter snaps open instantly.',
          'env2.d':
            'about a third of a second to close down. Shorter is more percussive; longer is a slower sweep.',
          'env2.s': 'where the filter settles while a key is held, low so held notes go darker.',
          'env2.r': 'a quick close after release.',
        },
        listen: 'the “wow” at the front of every note as the resonant peak sweeps down.',
      },
      {
        title: 'Heavy overdrive',
        module: 'fx',
        why: 'Heavy overdrive is most of this sound’s character. It sits after the filter, so it distorts the resonant sweep itself.',
        set: {
          'od.drive': 8,
          'od.tone': 6,
          'od.level': 5.5,
        },
        notes: {
          'od.drive':
            'turning it up turns a polite filter sweep into a rasp and exaggerates the resonant peak. Turn it down to 1 to hear the plain filtered saw underneath.',
          'od.tone':
            'right of centre thins the bass a little and adds bite. Left of centre is rounder and heavier.',
          'od.level':
            'distortion makes the sound much louder, so LEVEL comes down to compensate. It is the overdrive’s output, which everything passes through.',
        },
        listen:
          'each note biting harder and fizzing as the filter sweeps. Swap DRIVE between 1 and 8 for the most obvious A/B in the patch.',
      },
      {
        title: 'Loudness and slide',
        module: 'amp',
        why: 'Envelope 1 gives the lead a firm shape, and a little portamento slurs the notes together.',
        set: {
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 9,
          'env1.r': 3.5,
          'porta.time': 1.3,
        },
        notes: {
          'env1.r':
            'Envelope 1 sets loudness through the VCA (voltage-controlled amplifier). Instant start, near-full hold and a short release, so phrases stay tight.',
          'porta.time':
            'portamento, a pitch slide from each note to the next. A small amount like this bends each note into the next without sounding lazy.',
        },
        listen:
          'play a legato phrase and hear the notes slide while each one still bites. Turn PORTA TIME to 0 to hear the notes jump.',
      },
    ],
    context: {
      'od.drive':
        'In this sound the overdrive is most of the character. Turn it down to 1 and you hear the plain filtered saw underneath.',
      'od.tone':
        'Right of centre thins the bass and adds bite. Left of centre is rounder and heavier.',
      'od.level': 'Turned down to make up for how loud the distortion is.',
      'vcf.reso': 'Puts a peak on the filter sweep. The overdrive exaggerates that peak.',
      'vcf.envDepth': 'How far the filter opens at the start of each note.',
      'env2.d': 'How long each note takes to close down again.',
      'vcf.freq':
        'Where the filter rests once the envelope has finished. This is the knob to move by hand during a phrase.',
      'porta.time': 'The slide between notes.',
    },
    tweaks: [
      {
        id: 'od.drive',
        try: 'Pull back to 2, then return to 8',
        hear: 'The same filter sweep, first clean and then distorted. The difference is what the overdrive adds.',
      },
      {
        id: 'vcf.freq',
        try: 'Sweep slowly from 3.5 to 6.5 over a few bars',
        hear: 'The line opens from a muffled growl to a bright, tearing lead.',
      },
      {
        id: 'env2.d',
        try: 'Shorten to 4',
        hear: 'Each note becomes a short bark with a dull body.',
      },
      {
        id: 'od.tone',
        try: 'Move between 3 and 8',
        hear: 'From thick and woolly to thin and cutting.',
      },
    ],
  },
  {
    id: 'dark-arp',
    name: 'Dark 80s Arpeggio Pluck',
    ref: 'Soft, rounded arpeggio plucks with echoes in the gaps, the pulse behind Dixon and Stein’s "Stranger Things" theme',
    artist: 'Kyle Dixon & Michael Stein',
    tags: ['seq', 'synthwave', '80s'],
    level: 1,
    blurb: 'Soft, rounded pluck for steady arpeggios, with echoes filling the gaps.',
    how: 'A sawtooth and a narrow pulse are blended and sent through a low-pass filter that opens only a little on each note, so the pluck is soft and rounded. Both envelopes have no sustain, which makes every note the same short shape however it is played. A very slow LFO on the filter makes the pattern brighten and darken over several bars, and a delay timed to the tempo adds notes between the played ones.',
    bpm: 84,
    riff: [
      [0, 45, 0.2],
      [0.25, 52, 0.2],
      [0.5, 57, 0.2],
      [0.75, 60, 0.2],
      [1, 57, 0.2],
      [1.25, 52, 0.2],
      [1.5, 45, 0.2],
      [1.75, 53, 0.2],
      [2, 57, 0.2],
      [2.25, 60, 0.2],
      [2.5, 57, 0.2],
      [2.75, 53, 0.2],
      [3, 43, 0.2],
      [3.25, 52, 0.2],
      [3.5, 55, 0.2],
      [3.75, 59, 0.2],
    ],
    steps: [
      {
        title: 'Saw plus a narrow pulse',
        module: 'osc',
        why: 'A sawtooth and a narrow pulse blend into a tone with a little reed in it, a good base for a soft arpeggio.',
        set: {
          'osc.mix': -1.5,
          'osc1.shape': 2,
          'osc1.range': '8',
          'osc2.shape': 1,
          'osc2.width': 3.5,
          'osc2.range': '8',
          'osc2.tune': 0.05,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator. Slightly left of centre on the crossfade, so the saw leads.',
          'osc1.shape': 'a sawtooth in the normal playing octave.',
          'osc2.width':
            'a pulse narrower than square, which sounds a little reedy. At 5 it would be a hollow square.',
          'osc2.tune': 'same octave, with a tiny detune so the blend does not sound static.',
        },
        listen: 'a bright, slightly reedy buzz with gentle movement. The filter is still open.',
      },
      {
        title: 'A short note shape',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). With no sustain, every note is the same short pluck.',
        set: {
          'env1.a': 0,
          'env1.d': 6.2,
          'env1.s': 0,
          'env1.r': 5.5,
        },
        notes: {
          'env1.a': 'instant start, so each note of the arpeggio is clearly defined.',
          'env1.d':
            'the note dies away in under half a second. With sustain at zero, this and the filter decay set the whole shape.',
          'env1.s': 'nothing held, even with the key down.',
          'env1.r': 'similar to the decay so short and long presses sound alike.',
        },
        listen:
          'short plucked notes that fade on their own. Hold a key to check it still dies away.',
      },
      {
        title: 'A soft filter pluck',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) rests low and opens only a little on each note. The aim is a rounded “dum”, not a bright “pang”.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 4.6,
          'vcf.reso': 3,
          'vcf.keyTrk': true,
          'vcf.envDepth': 3.8,
          'env2.a': 0,
          'env2.d': 5.4,
          'env2.s': 0,
          'env2.r': 5,
        },
        notes: {
          'vcf.freq':
            'where the filter rests. Opening it slowly over many bars is the classic way to build this kind of arpeggio.',
          'vcf.reso': 'resonance, a little, for a slightly rounded peak.',
          'vcf.keyTrk': 'key tracking keeps higher notes of the pattern from going dull.',
          'vcf.envDepth':
            'ENV is short for envelope. How bright the front of each pluck is; keep it moderate.',
          'env2.r':
            'opens instantly and closes in about a fifth of a second. Shorter is more percussive.',
        },
        listen: 'a soft, rounded pluck. Raise ENV DEPTH to 7 to hear it turn bright and hard.',
      },
      {
        title: 'Slow movement from the LFO',
        module: 'mod',
        why: 'A very slow LFO (low-frequency oscillator) moves the filter over time, so the pattern brightens and darkens by itself. The LFO is a repeating wave you do not hear directly.',
        set: {
          'vcf.modDepth': 1.6,
          'lfo.rate': 1.8,
          'lfo.shape': 0,
        },
        notes: {
          'vcf.modDepth':
            'the LFO already feeds FREQ MOD, and this sets how far it moves the cutoff. Kept low for a gradual change.',
          'lfo.rate':
            'one cycle about every six seconds, heard as a slow change across the pattern rather than a wobble.',
          'lfo.shape': 'a smooth rise and fall.',
        },
        listen:
          'let a steady arpeggio run for a few bars. It opens and closes gently without you touching anything.',
      },
      {
        title: 'Delay timed to the tempo',
        module: 'fx',
        why: 'An analogue delay timed to the tempo adds notes between the played ones.',
        set: {
          'delay.time': 9.45,
          'delay.repeats': 4.5,
          'delay.mix': 3,
          'od.drive': 1,
        },
        notes: {
          'delay.time':
            'a dotted eighth note at 84 bpm, so each echo lands between the played notes. At another tempo, adjust it by ear until the echoes fall between the notes.',
          'delay.repeats':
            'a few echoes before they fade. Each repeat of the bucket-brigade delay is a little darker.',
          'delay.mix': 'how loud the echoes are against the played notes.',
        },
        listen:
          'the pattern sounding busier than what you play. Pull MIX to 0 to hear the bare arpeggio.',
      },
    ],
    context: {
      'vcf.freq':
        'In this sound this is where the filter rests. Opening it slowly over many bars is the classic way to build this kind of arpeggio.',
      'vcf.envDepth': 'How bright the front of each pluck is.',
      'env2.d': 'How quickly each pluck closes down. Shorter is more percussive.',
      'env1.d':
        'The length of each note. With sustain at zero, this and the filter decay set the whole shape.',
      'vcf.modDepth': 'How far the slow LFO moves the filter over time.',
      'lfo.rate':
        'Set very slow here, one cycle in about six seconds, so it is heard as a gradual change across the pattern and not as a wobble.',
      'delay.time':
        'A dotted eighth note at 84 bpm. If you change the tempo, retune this by ear until the echoes fall between the notes.',
      'delay.mix': 'How loud the echoes are against the played notes.',
      'osc2.width': 'Sets how reedy the pulse layer is. At 5 it is a hollow square.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Open slowly from 4 to 6.5 while the arpeggio runs',
        hear: 'The pattern builds from muffled to bright and urgent.',
      },
      {
        id: 'env2.d',
        try: 'Shorten to 4.2',
        hear: 'A tighter, more clicky pluck.',
      },
      {
        id: 'delay.mix',
        try: 'Turn down to 0, then back to 3',
        hear: 'How much of the pattern’s movement is coming from the echoes.',
      },
      {
        id: 'osc.mix',
        try: 'Turn fully right for the pulse alone',
        hear: 'A thinner, more nasal arpeggio.',
      },
    ],
  },
  {
    id: 'random-bleeps',
    name: 'Random Bleep Melody',
    ref: 'One key, a new random pitch on every note: the self-playing bleeps of Raymond Scott and early Aphex Twin',
    artist: 'Raymond Scott',
    tags: ['seq', 'idm', 'generative'],
    level: 2,
    blurb: 'Play one key in any rhythm and the synth picks a new random pitch for every note.',
    how: 'The sample-and-hold takes readings of white noise, so its output is a random voltage that stays still between readings. Sent straight to pitch it would jump by several octaves, so it goes through Attenuator 1 first, and the ATT 1 knob sets the range of the melody. A last cable from MIDI GATE to S&H CLOCK makes it take exactly one reading per key press, so your rhythm decides when the pitch changes. The pitches are not tuned to a scale.',
    bpm: 120,
    riff: [
      [0, 60, 0.2],
      [0.5, 60, 0.2],
      [1, 60, 0.2],
      [1.5, 60, 0.2],
      [2, 60, 0.2],
      [2.75, 60, 0.2],
      [3.5, 60, 0.2],
    ],
    steps: [
      {
        title: 'A soft, pure tone',
        module: 'osc',
        why: 'A soft, plain tone keeps the attention on the pitches, which will soon be picked at random. OSC MIX −5 (OSC 1 only).',
        set: {
          'osc.mix': -5,
          'osc1.shape': 3.5,
          'osc1.range': '8',
          'osc1.tune': 0,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator, the part that makes the raw tone. Fully left on the crossfade means only Oscillator 1 is heard.',
          'osc1.shape':
            'halfway between triangle and sine, a soft, round bleep with few harmonics. Turn towards pulse for a more chip-like tone.',
          'osc1.range': 'the middle octave, where bleeps sit clearly above a bass line.',
          'osc1.tune': 'centred, so the oscillator follows the keys in tune.',
        },
        listen: 'a pure, gentle tone, like a sine test signal with a little edge.',
      },
      {
        title: 'Short bleeps',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). Here it turns each note into a short bleep.',
        set: {
          'env1.a': 0,
          'env1.d': 5.2,
          'env1.s': 0,
          'env1.r': 5,
        },
        notes: {
          'env1.a': 'instant start, so each bleep is clearly defined.',
          'env1.d': 'the length of each bleep, about a fifth of a second.',
          'env1.s': 'nothing held, so the bleep dies away even with the key down.',
          'env1.r': 'a short tail if you let go early.',
        },
        listen:
          'short, round blips. Tap a rhythm on one key; for now every note is the same pitch.',
      },
      {
        title: 'Patch S&H → ATT1 IN and ATT 1 → OSC 1+2',
        module: 'patch',
        why: 'Two cables send a random voltage to pitch, scaled down so it stays musical. S&H stands for sample and hold: it reads white noise at a steady rate and holds each value, giving random steps. S&H → ATT1 IN: replaces Attenuator 1’s usual input (Attenuator 2) with the random steps. Straight to pitch they would jump by several octaves. ATT 1 → OSC 1+2: adds Attenuator 1’s output to both oscillators’ pitch, on top of the key you play.',
        set: {
          'att.1': 5,
          'sh.rate': 6,
          'sh.glide': 0,
        },
        notes: {
          'att.1':
            'the range of the melody, about an octave either side. At 2 it stays within a couple of semitones; at 10 it spans several octaves.',
          'sh.glide':
            'for now the S&H picks a new value about four times a second on its own clock, and jumps without sliding.',
        },
        cables: [
          ['j.sh', 'j.att1In'],
          ['j.att1', 'j.osc12In'],
        ],
        listen:
          'pitches changing on their own, out of step with your playing. Hold a key and a note may even change mid-bleep.',
      },
      {
        title: 'Patch MIDI GATE → S&H CLOCK',
        module: 'patch',
        why: 'One more cable hands the timing to your playing. MIDI GATE → S&H CLOCK: MIDI GATE is high while a key is held. Into S&H CLOCK it replaces the sample and hold’s own clock, so a new reading is taken each time a key goes down, and the RATE knob no longer does anything.',
        set: {},
        cables: [['j.midiGate', 'j.shClock']],
        listen:
          'every note now gets one steady random pitch, changing only when you play. Tap a rhythm and you get a new melody each time. The pitches are not tuned to a scale, so expect some sour ones.',
      },
      {
        title: 'A little filter and echo',
        module: 'fx',
        why: 'A slight filter pluck rounds each bleep, and a delay repeats the random notes so they overlap into phrases.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 7,
          'vcf.reso': 2.5,
          'vcf.envDepth': 2,
          'env2.a': 0,
          'env2.d': 4.8,
          'env2.s': 0,
          'env2.r': 4.8,
          'delay.time': 8.35,
          'delay.repeats': 5,
          'delay.mix': 3.5,
          'od.drive': 1,
        },
        notes: {
          'vcf.freq': 'the VCF (voltage-controlled filter) trims the top a little.',
          'vcf.reso': 'resonance, a small peak at the cutoff.',
          'vcf.envDepth':
            'ENV is short for envelope. Envelope 2 lifts the cutoff a little at each note.',
          'env2.r': 'a quick blip of brightness that falls back as each bleep dies.',
          'delay.mix':
            'a dotted-eighth echo with several repeats, clearly audible behind the dry notes.',
        },
        listen:
          'the echoes replaying earlier random notes under new ones, which makes the line sound more like a melody. Pull MIX to 0 to compare.',
      },
    ],
    context: {
      'att.1':
        'In this sound this is the range of the random melody. At 5 the notes land within about an octave of the key you play; at 2 they stay within a couple of semitones; at 10 they range over several octaves.',
      'sh.rate':
        'Does nothing once MIDI GATE is patched into S&H CLOCK. Unplug that cable and this knob sets how often the pitch changes.',
      'sh.glide':
        'At zero each note starts on its new pitch. Turn it up and each note slides to its pitch from the previous one.',
      'env1.d': 'The length of each bleep.',
      'osc1.shape':
        'Between triangle and sine for a soft bleep. Turn towards pulse for a more chip-like tone.',
      'delay.mix':
        'The echoes repeat earlier random notes, which makes the line sound more like a melody.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Reduce to 2.5',
        hear: 'The melody narrows to a few semitones around the played key, more like a nervous trill.',
      },
      {
        id: 'sh.glide',
        try: 'Raise to 4',
        hear: 'Each bleep swoops to its pitch from the last one.',
      },
      {
        id: 'osc1.shape',
        try: 'Turn to 1 (pulse)',
        hear: 'Hollow, early-computer-game bleeps.',
      },
      {
        id: 'delay.repeats',
        try: 'Raise to 7.5',
        hear: 'Old notes hang around for longer and pile into a cloud of random pitches.',
      },
    ],
  },
  {
    id: 'metal-clank',
    name: 'Metal Clank Percussion',
    ref: 'A short FM clang like a struck pipe, for the sampled metal-bashing percussion of early-1980s Depeche Mode',
    artist: 'Depeche Mode',
    tags: ['perc', 'industrial', '80s'],
    level: 3,
    blurb:
      'Short, clanging hit like a struck pipe, made by one oscillator shaking the pitch of the other.',
    how: 'This is frequency modulation. Oscillator 2 is not heard; its output is patched, through Attenuator 1, into Oscillator 1’s pitch. Because that wobble happens hundreds of times a second, you hear it as a cluster of new overtones, not as vibrato. Tuning Oscillator 2 to an awkward interval makes those overtones clash like struck metal. Envelope 2 controls Attenuator 1’s level, so the clang is strongest at the hit and clears as it rings.',
    bpm: 110,
    riff: [
      [0, 74, 0.2],
      [0.75, 74, 0.2],
      [1.5, 81, 0.2],
      [2, 74, 0.2],
      [2.5, 69, 0.2],
      [3.25, 86, 0.15],
      [3.5, 74, 0.2],
    ],
    steps: [
      {
        title: 'Hear only Oscillator 1, as a sine',
        module: 'osc',
        why: 'This sound uses FM (frequency modulation): one oscillator shakes the pitch of the other. Start by hearing only the one that will be shaken, as a sine. OSC MIX −5 (OSC 1 only).',
        set: {
          'osc.mix': -5,
          'osc1.shape': 4,
          'osc1.range': '8',
          'osc1.tune': 0,
          'osc2.shape': 4,
          'osc2.range': '16',
          'osc2.tune': 3.4,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator. Fully left on the crossfade means only Oscillator 1 is heard. Oscillator 2’s own output jack still works whatever the mix.',
          'osc2.tune':
            'a sine has no overtones of its own, so everything you hear later comes from the modulation.',
          'osc1.range':
            'Oscillator 2 will be the modulator. A sine gives the cleanest clang; saw or pulse add a gritty buzz.',
          'osc1.tune':
            'puts it a few semitones below Oscillator 1, at an interval that is deliberately not clean. That clash is what makes it sound like metal.',
        },
        listen: 'a plain sine tone. Oscillator 2 is running, but you will not hear it directly.',
      },
      {
        title: 'A short hit',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). A struck object has no held part, so the note dies away on its own.',
        set: {
          'env1.a': 0,
          'env1.d': 5.6,
          'env1.s': 0,
          'env1.r': 5.4,
        },
        notes: {
          'env1.a': 'full level instantly, like a strike.',
          'env1.d': 'the length of the whole hit, about a quarter of a second.',
          'env1.s': 'nothing held, so the hit fades even with the key down.',
          'env1.r': 'close to the decay, so short and long presses sound alike.',
        },
        listen: 'a plain sine “boop”. The clang comes next.',
      },
      {
        title: 'Patch OSC 2 → ATT1 IN and ATT 1 → OSC 1',
        module: 'patch',
        why: 'Two cables route Oscillator 2 into Oscillator 1’s pitch. Because that wobble happens hundreds of times a second, you hear it as a cluster of new overtones, not as vibrato. OSC 2 → ATT1 IN: replaces Attenuator 1’s usual input with Oscillator 2’s audio. ATT 1 → OSC 1: adds it to Oscillator 1’s pitch only.',
        set: {
          'att.1': 9,
        },
        notes: {
          'att.1':
            'the modulation depth, how hard Oscillator 2 shakes Oscillator 1. More gives more and harsher overtones; less is closer to a bell.',
        },
        cables: [
          ['j.osc2', 'j.att1In'],
          ['j.att1', 'j.osc1In'],
        ],
        listen:
          'the “boop” turning into a harsh, clanging hit. Turn ATT 1 slowly from 0 to 9 on repeated hits, then try Oscillator 2’s TUNE: clean intervals (the knob at 0 or 5) ring like a bell, in-between settings clash.',
      },
      {
        title: 'Patch ENV 2 → ATT1 CV',
        module: 'patch',
        why: 'Real metal is harshest at the strike and clears as it rings. This cable makes the modulation depth follow an envelope. ENV 2 → ATT1 CV: Attenuator 1 is voltage controlled, so it can act as a spare amplifier. This cable replaces its usual control source with Envelope 2, so the modulation is strongest at the hit and fades with the envelope. A 0 / D 5.8 (300 ms), env 2: jumps to full on the strike and falls over about a third of a second. This is how long the harsh part of the clang lasts. S 0% · R 180 ms: the envelope always falls to nothing, so the tail ends as a purer tone.',
        set: {
          'env2.a': 0,
          'env2.d': 5.8,
          'env2.s': 0,
          'env2.r': 5.8,
        },
        cables: [['j.env2', 'j.att1Cv']],
        listen:
          'each hit starting as a clang and ending as a cleaner sine. Lengthen D and the clang lasts through the whole note.',
      },
      {
        title: 'Thin it out',
        module: 'filter',
        why: 'The filter thins the hit so it sounds like a light pipe, not a heavy one, and a very short echo adds a small room.',
        set: {
          'vcf.mode': 'hp',
          'vcf.freq': 5.8,
          'vcf.reso': 2,
          'vcf.envDepth': 0,
          'od.drive': 3,
          'delay.time': 3,
          'delay.repeats': 3,
          'delay.mix': 2,
        },
        notes: {
          'vcf.freq':
            'the VCF (voltage-controlled filter) now removes everything below the cutoff, taking out the low thump. Higher leaves a thinner tick.',
          'vcf.envDepth':
            'a little resonance, and ENV (envelope) depth off, so Envelope 2 only works on the clang.',
          'od.drive': 'light overdrive for a bit of density.',
          'delay.mix': 'a quick slap, like a hard-walled room.',
        },
        listen:
          'the hit losing its body and gaining a small room around it. Flip MODE to low-pass briefly to hear how much the high-pass took away.',
      },
    ],
    context: {
      'osc2.tune':
        'In this sound this is the character of the metal. Settings that make a clean interval with Oscillator 1 (0 is an octave below it, 5 is the same pitch) give a tuned, bell-like tone; in-between settings give clashing, clangy overtones.',
      'att.1': 'The modulation depth: how hard Oscillator 2 shakes Oscillator 1’s pitch.',
      'env2.d': 'How long the harsh part of the clang lasts before the tone clears.',
      'osc2.range':
        'At 16’ the modulator sits just below Oscillator 1. A slower modulator packs the new overtones closer together, which sounds denser and more metallic.',
      'env1.d': 'The length of the whole hit.',
      'osc.mix':
        'Fully left so Oscillator 2 is only a modulator. Its OSC 2 output jack still works whatever the mix is set to.',
      'vcf.freq':
        'In high-pass mode, turning this up removes more of the body and leaves a thinner tick.',
      'osc2.shape':
        'A sine modulator gives the cleanest clang. Saw or pulse add a gritty buzz to it.',
    },
    tweaks: [
      {
        id: 'osc2.tune',
        try: 'Sweep slowly from 0 to 5 while the pattern plays',
        hear: 'The hit moves through bell, gong, pipe and anvil tones as the ratio between the oscillators changes.',
      },
      {
        id: 'att.1',
        try: 'Move between 4 and 10',
        hear: 'From a plain ping with a slightly bright front to a dense, harsh clang.',
      },
      {
        id: 'env2.d',
        try: 'Shorten to 4',
        hear: 'The clang shrinks to a brief tick at the front of an otherwise pure tone.',
      },
      {
        id: 'osc2.range',
        try: 'Press RANGE on Oscillator 2 until 8’ is lit',
        hear: 'A faster modulator spreads the new overtones further apart, so the clang becomes thinner and more bell-like.',
      },
    ],
  },
  {
    id: 'electro-snare',
    name: 'Electro Snare',
    ref: 'A short tuned tone under a burst of filtered noise, the drum-machine crack of "Planet Rock" by Afrika Bambaataa',
    artist: 'Electro',
    tags: ['perc', 'electro', '80s'],
    level: 2,
    blurb: 'Drum-machine snare: a burst of filtered noise over a short tuned tone.',
    how: 'Early drum machines built a snare from two parts: one or two short tones for the drum’s body and a burst of noise for the rattle of the wires. Here two triangle-wave oscillators give the body, the NOISE knob gives the wires, and a high-pass filter takes the low end off both so it sits above a kick drum. One short envelope shapes the whole hit.',
    bpm: 127,
    riff: [
      [1, 55, 0.2],
      [3, 55, 0.2],
      [3.75, 55, 0.1],
    ],
    steps: [
      {
        title: 'A tuned body from two triangles',
        module: 'osc',
        why: 'Early drum machines built a snare from short tones for the drum’s body and noise for the wires. Two triangles make the body here.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 3,
          'osc1.range': '8',
          'osc1.tune': 0,
          'osc2.shape': 3,
          'osc2.range': '8',
          'osc2.tune': 3.3,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator. The centre of the crossfade gives both an equal share.',
          'osc2.shape':
            'a soft tone with only a few harmonics, closer to a drum skin than a buzzy saw.',
          'osc2.tune':
            'the pitch of the body. The played key also sets it, so pick a key that suits the track.',
          'osc1.tune':
            'about 8 semitones above Oscillator 1. An interval that is not quite musical sounds more like a drum than a note.',
        },
        listen:
          'a two-tone chord that holds while the key is down. It needs an envelope to sound like a hit.',
      },
      {
        title: 'A short hit',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). With no sustain, every note becomes a short hit.',
        set: {
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 0,
          'env1.r': 5,
        },
        notes: {
          'env1.a': 'instant attack, for a sharp hit.',
          'env1.d':
            'the length of the snare. Short is tight and electronic; longer is closer to a loose acoustic drum.',
          'env1.s': 'nothing held.',
          'env1.r':
            'kept close to the decay so the snare sounds the same however long the key is held.',
        },
        listen: 'a small, tom-like “tok” on each key.',
      },
      {
        title: 'Add noise',
        module: 'mixer',
        why: 'The noise generator supplies the rattle of the snare wires.',
        set: {
          'mix.noise': 6,
        },
        notes: {
          'mix.noise':
            'white noise added into the filter along with the oscillators. This is the balance between the wires (noise) and the body (the tones). It runs through the same envelope, so it stops with the body.',
        },
        listen:
          'a hiss on top of the “tok”, about as loud as the tone. Turn NOISE between 3 and 9 to hear the snare go from tonal to trashy.',
      },
      {
        title: 'High-pass filter',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is switched to high-pass, which takes the low end off both parts so the snare sits above a kick drum.',
        set: {
          'vcf.mode': 'hp',
          'vcf.freq': 4.2,
          'vcf.reso': 2.5,
          'vcf.envDepth': 0,
          'vcf.keyTrk': false,
        },
        notes: {
          'vcf.mode':
            'press MODE until the top lamp lights. It removes the bass below the cutoff. Band-pass instead gives a boxier, older-sounding snare.',
          'vcf.freq': 'around 4 to 5 keeps some thump; above 6 it is mostly noise.',
          'vcf.reso': 'resonance, a slight ring at the cutoff.',
          'vcf.keyTrk':
            'ENV is short for envelope. Neither the envelope nor the keys move the cutoff, so every hit is filtered the same.',
        },
        listen:
          'the boom leaving the body and the noise getting brighter. Sweep FREQ from 3 to 7 to hear the body thin out.',
      },
      {
        title: 'Crunch',
        module: 'fx',
        why: 'Overdrive squashes the hit so it sounds denser and louder without lasting any longer.',
        set: {
          'od.drive': 4.5,
          'od.tone': 5.5,
          'od.level': 7,
        },
        notes: {
          'od.drive':
            'moderate distortion after the filter. It flattens the peak of the hit and brings the tail up, so the snare hits harder in a mix.',
          'od.tone':
            'just right of centre, keeping the noise bright. Further right adds more bite.',
          'od.level':
            'the overdrive’s output and so the synth’s volume, a little under the default 8.',
        },
        listen: 'a fatter, more compressed crack. Set DRIVE to 1 and back to 4.5 to compare.',
      },
    ],
    context: {
      'mix.noise':
        'In this sound this is the balance between the wires (noise) and the body (the oscillators).',
      'env1.d':
        'The length of the snare. Short is tight and electronic; longer is closer to a loose acoustic drum.',
      'env1.r':
        'Kept the same as the decay so the snare sounds the same however long the key is held.',
      'osc1.tune':
        'The pitch of the body. The played key also sets it, so tune the snare from the keyboard first.',
      'osc2.tune':
        'The second body tone. Its distance from Oscillator 1 changes how "drum-like" or "note-like" the body is.',
      'vcf.freq':
        'In high-pass mode, higher removes more body. Around 4 to 5 keeps some thump; above 6 it is mostly noise.',
      'vcf.mode':
        'High-pass keeps all the top of the noise. Band-pass narrows it to a boxier, older-sounding snare.',
      'od.drive': 'Squashes the hit so it sounds denser.',
    },
    tweaks: [
      {
        id: 'mix.noise',
        try: 'Turn down to 0, then up to 10',
        hear: 'From a bare tom-like body to a mostly-noise snare. Find the balance you like between the two.',
      },
      {
        id: 'env1.d',
        try: 'Shorten to 4 (set R to match)',
        hear: 'A tight click-snare suited to fast electro patterns.',
      },
      {
        id: 'vcf.mode',
        try: 'Press MODE for band-pass and set FREQ to 6.5',
        hear: 'A narrower, boxier snare with less sizzle.',
      },
      {
        id: 'vcf.freq',
        try: 'Raise to 7.5 in high-pass mode',
        hear: 'The body disappears and you are left with a bright noise burst, close to a clap or an open hat.',
      },
    ],
  },
  {
    id: 'hoover-lead',
    name: 'Hoover Rave Lead',
    ref: 'Thick, swirling pulse-width lead that swoops down into each note: the hoover Joey Beltram unleashed on "Mentasm"',
    artist: 'Joey Beltram',
    tags: ['lead', 'rave', '90s'],
    level: 3,
    blurb: 'Thick, swirling rave lead that swoops down into each note.',
    how: 'The swirl is pulse-width modulation. Attenuator 2 already carries the LFO to both oscillators’ pulse-width inputs, so turning ATT 2 up makes the tone mod and pulse shapes thicken and thin several times a second, much like a chorus. The swoop is Envelope 2 patched to pitch through Attenuator 1: each note starts a few semitones sharp and falls into tune. Patching into ATT1 IN does not disturb Attenuator 2, so the pulse-width modulation carries on.',
    bpm: 135,
    riff: [
      [0, 53, 1.4],
      [1.5, 56, 0.4],
      [2, 53, 0.9],
      [3, 51, 0.4],
      [3.5, 48, 0.4],
      [4, 53, 1.4],
      [5.5, 60, 0.4],
      [6, 58, 1.8],
    ],
    steps: [
      {
        title: 'Tone mod on top, pulse an octave below',
        module: 'osc',
        why: 'Both oscillators use shapes that respond to pulse width, because the swirl in this sound comes from moving the width.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 0.4,
          'osc1.width': 5,
          'osc1.range': '8',
          'osc2.shape': 1,
          'osc2.width': 4,
          'osc2.range': '16',
          'osc2.tune': 0.06,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator. The centre of the crossfade gives both an equal share.',
          'osc2.shape':
            'between the Neutron’s own tone mod wave and a pulse. Both respond to WIDTH; a saw or triangle would ignore the modulation.',
          'osc2.width':
            'set differently, so the two oscillators are never thin at the same moment.',
          'osc2.range': 'Oscillator 2 is a pulse an octave below, adding weight.',
          'osc2.tune': 'a hair sharp for slow beating.',
        },
        listen: 'a buzzy, reedy chord of octaves. Static for now.',
      },
      {
        title: 'Fast pulse-width modulation with ATT 2',
        module: 'mod',
        why: 'PWM (pulse-width modulation) turns the static tone into a thick swirl. The Neutron has no knob marked PWM: Attenuator 2 carries the LFO (low-frequency oscillator) to both oscillators’ pulse width with no cable.',
        set: {
          'att.2': 7,
          'lfo.rate': 5.2,
          'lfo.shape': 1,
          'lfo.keySync': false,
        },
        notes: {
          'att.2':
            'the PWM depth, how far the LFO thins and thickens both oscillators. This is the amount of swirl.',
          'lfo.rate':
            'about eight times a second. Around 6 to 10 Hz gives the restless hoover character; slower is a gentle chorus.',
          'lfo.shape': 'an even sweep of the width.',
          'lfo.keySync': 'the LFO runs free across notes.',
        },
        listen:
          'a thick, restless churning. Turn ATT 2 to 0 and back up to 7 to hear the swirl appear.',
      },
      {
        title: 'Patch ENV 2 → ATT1 IN and ATT 1 → OSC 1+2',
        module: 'patch',
        why: 'Two cables add the swoop: each note starts sharp and falls into tune. Envelope 2, a shape that runs once per note, drives the pitch. ENV 2 → ATT1 IN: replaces Attenuator 1’s usual input with Envelope 2. Attenuator 2 is untouched, so the PWM carries on. ATT 1 → OSC 1+2: sends the scaled envelope to both oscillators’ pitch.',
        set: {
          'att.1': 3,
          'env2.a': 0,
          'env2.d': 5.3,
          'env2.s': 0,
          'env2.r': 4,
        },
        notes: {
          'att.1': 'how far each note swoops. At 3 it starts about 5 semitones sharp.',
          'env2.d':
            'jumps up instantly and falls into tune over a fifth of a second. This is the length of the swoop.',
          'env2.r': 'the pitch always ends exactly in tune.',
        },
        cables: [
          ['j.env2', 'j.att1In'],
          ['j.att1', 'j.osc12In'],
        ],
        listen: 'each note diving down into place. Raise ATT 1 for a bigger dive.',
      },
      {
        title: 'Open filter',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is left fairly open so the swirl and swoop come through.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 7.4,
          'vcf.reso': 2,
          'vcf.keyTrk': true,
          'vcf.envDepth': 0,
        },
        notes: {
          'vcf.freq': 'trims only the harshest top.',
          'vcf.reso': 'resonance, just a little.',
          'vcf.keyTrk':
            'key tracking makes the cutoff follow the notes, so high notes stay bright.',
          'vcf.envDepth':
            'ENV is short for envelope. Left at zero so Envelope 2 only moves the pitch, not the filter.',
        },
        listen:
          'a slightly smoother top. Lower FREQ to 5 briefly to hear how much the filter could hide.',
      },
      {
        title: 'Slide, drive and a short echo',
        module: 'fx',
        why: 'The last step adds slide, grit and a short echo for width.',
        set: {
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 10,
          'env1.r': 4.5,
          'porta.time': 2,
          'od.drive': 4,
          'od.tone': 5,
          'od.level': 6.5,
          'delay.time': 4,
          'delay.repeats': 2.5,
          'delay.mix': 2,
        },
        notes: {
          'env1.r':
            'Envelope 1 sets loudness through the VCA (voltage-controlled amplifier). Instant start, full hold, short release.',
          'porta.time':
            'portamento, a slow pitch slide from note to note, on top of the swoop from Envelope 2.',
          'od.level': 'overdrive thickens the swirl; LEVEL is lowered a little.',
          'delay.mix': 'a short, quiet echo that widens the sound.',
        },
        listen:
          'legato notes gliding into each other with a swoop at each attack. Turn PORTA TIME to 0 to hear the slide go.',
      },
    ],
    context: {
      'att.2':
        'In this sound this is the pulse-width modulation depth: how far the LFO thins and thickens both oscillators. It is the amount of swirl.',
      'lfo.rate':
        'The speed of the swirl. Around 6 to 10 Hz gives the restless hoover character; slower sounds like a gentle chorus.',
      'att.1': 'How far each note swoops down into tune. At 3 it starts about 5 semitones sharp.',
      'env2.d': 'How long the swoop takes.',
      'osc1.shape':
        'Between tone mod and pulse. Both respond to pulse width; a saw or triangle here would ignore the modulation.',
      'osc2.width': 'Set off-centre so the two oscillators are never thin at the same moment.',
      'porta.time': 'The slide between notes, on top of the swoop from Envelope 2.',
      'vcf.envDepth': 'Left at zero so Envelope 2 only moves the pitch.',
    },
    tweaks: [
      {
        id: 'att.2',
        try: 'Turn down to 0, then back up to 7',
        hear: 'Without pulse-width modulation the sound is flat and static. The swirl is all from this one knob.',
      },
      {
        id: 'att.1',
        try: 'Raise to 5',
        hear: 'Each note dives from almost an octave above: a much more exaggerated swoop.',
      },
      {
        id: 'env2.d',
        try: 'Lengthen to 7',
        hear: 'A slow, siren-like fall into each note.',
      },
      {
        id: 'lfo.rate',
        try: 'Slow to 3.5',
        hear: 'The swirl relaxes into a slow, wide chorus.',
      },
    ],
  },
  {
    id: 'brass-swell',
    name: 'Slow Brass Swell',
    ref: 'Broad synth brass that swells open slowly under a gentle vibrato, close to Vangelis’s CS-80 on the "Blade Runner" titles',
    artist: 'Vangelis',
    tags: ['brass', 'soundtrack', '80s'],
    level: 2,
    blurb: 'Broad synth brass that opens slowly on each note, with gentle vibrato and long echoes.',
    how: 'Synth brass is mostly a filter shape. Two sawtooths supply the raw buzz, and Envelope 2 opens the low-pass filter slowly, so each note starts dull and swells brighter the way a brass player’s note does. The vibrato is the LFO, turned right down by Attenuator 2 and patched to pitch. A long delay stands in for the reverb on the records.',
    bpm: 60,
    riff: [
      [0, 57, 2.5],
      [3, 64, 0.9],
      [4, 62, 3.5],
    ],
    steps: [
      {
        title: 'Two sawtooths, slightly detuned',
        module: 'osc',
        why: 'Two sawtooths supply the raw buzz for synth brass.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 2,
          'osc2.shape': 2,
          'osc1.range': '8',
          'osc2.range': '8',
          'osc2.tune': 0.05,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator, the part that makes the raw tone. The centre of the crossfade gives both an equal share.',
          'osc2.shape': 'every harmonic present, the brassy buzz.',
          'osc2.range': 'the same octave.',
          'osc2.tune':
            'a touch sharp, so the two beat slowly and the sound gets wider, like a small section.',
        },
        listen:
          'a bright, buzzy tone with a slow shimmer. The filter is still open, so it sounds more like a raw synth than brass.',
      },
      {
        title: 'A filter that opens slowly',
        module: 'filter',
        why: 'Synth brass is mostly a filter shape. The VCF (voltage-controlled filter) starts low and Envelope 2 opens it slowly, the way a brass player’s note swells.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 3.8,
          'vcf.reso': 1.5,
          'vcf.keyTrk': true,
          'vcf.envDepth': 5.5,
          'env2.a': 7.2,
          'env2.d': 7.5,
          'env2.s': 5.5,
          'env2.r': 6.5,
        },
        notes: {
          'vcf.freq': 'the dull starting point of each note.',
          'vcf.keyTrk': 'little resonance, and key tracking so high notes stay bright.',
          'vcf.envDepth':
            'ENV is short for envelope. Envelope 2 opens the filter by more than four octaves. This is how bright the peak of the swell gets.',
          'env2.r': 'the speed of the swell, the most important control for the brass character.',
          'env2.s': 'after the peak it settles slowly to a medium brightness while held.',
        },
        listen:
          'each note starting dull and blooming brighter. Set Envelope 2’s A to 0 and it becomes a snap.',
      },
      {
        title: 'Loudness slightly softened',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). It fades in quicker than the filter, so the note starts straight away but dull.',
        set: {
          'env1.a': 6.3,
          'env1.d': 6,
          'env1.s': 9,
          'env1.r': 6.8,
        },
        notes: {
          'env1.a': 'a short, soft fade-in.',
          'env1.s': 'the level barely dips, holding at 90%.',
          'env1.r': 'notes tail off over nearly half a second.',
        },
        listen:
          'the note arriving before the brightness does. Release a chord and hear it fade gently.',
      },
      {
        title: 'Vibrato: patch ATT 2 → OSC 1+2',
        module: 'patch',
        why: 'Vibrato is the LFO (low-frequency oscillator), a slow wave you do not hear directly, moving pitch. ATT 2 → OSC 1+2: Attenuator 2 already carries the LFO. This cable adds its output to both oscillators’ pitch. It also feeds pulse width, which does nothing on sawtooths.',
        set: {
          'att.2': 0.9,
          'lfo.rate': 4.85,
          'lfo.shape': 0,
        },
        notes: {
          'att.2':
            'the vibrato depth, a little under half a semitone each way. Keep it below 1: at full level the LFO would bend the pitch by two octaves.',
          'lfo.rate': 'vibrato speed, about five times a second.',
          'lfo.shape': 'a smooth, even waver.',
        },
        cables: [['j.att2', 'j.osc12In']],
        listen: 'a gentle waver on held notes. Turn ATT 2 to 0 and back to 0.9 to compare.',
      },
      {
        title: 'Long delay',
        module: 'fx',
        why: 'A long analogue delay leaves a trail behind each note, standing in for the reverb on the records.',
        set: {
          'delay.time': 9.2,
          'delay.repeats': 5.5,
          'delay.mix': 3.5,
          'od.drive': 2,
        },
        notes: {
          'delay.time':
            'nearly half a second between echoes, so they are heard as distinct repeats.',
          'delay.repeats':
            'the length of the trail, several fading echoes. Each repeat of the bucket-brigade delay is a little darker.',
          'delay.mix': 'echoes clearly present behind the dry brass.',
          'od.drive': 'a touch more overdrive than the default, adding slight warmth.',
        },
        listen:
          'slow phrases leaving a long trail. Pull MIX to 0 and the brass sounds close and dry.',
      },
    ],
    context: {
      'env2.a':
        'In this sound this is the speed of the swell. It is the most important control for the brass character.',
      'vcf.envDepth': 'How bright the peak of the swell gets.',
      'env2.s': 'How bright a held note stays after the swell has peaked.',
      'vcf.freq': 'The dull starting point of each note.',
      'att.2':
        'Vibrato depth. At 0.9 it is a little under half a semitone each way. It also feeds pulse width, which does nothing on sawtooths.',
      'lfo.rate': 'Vibrato speed, about 5 Hz here.',
      'env1.a':
        'The loudness fade-in. Kept shorter than the filter attack so the note starts straight away but dull.',
      'delay.repeats': 'The length of the trail behind each note.',
    },
    tweaks: [
      {
        id: 'env2.a',
        try: 'Shorten to 4',
        hear: 'The swell becomes a quick "bwap": a punchy brass stab.',
      },
      {
        id: 'env2.a',
        try: 'Lengthen to 8.5',
        hear: 'A very slow opening over a second or more, closer to a pad.',
      },
      {
        id: 'att.2',
        try: 'Raise to 1.6',
        hear: 'A wide, exaggerated vibrato.',
      },
      {
        id: 'vcf.reso',
        try: 'Raise to 4.5',
        hear: 'The swell gains a nasal, slightly whistling edge as the filter opens.',
      },
    ],
  },
  {
    id: 'tremolo-keys',
    name: 'Tremolo Electric Keys',
    ref: 'Mellow electric-piano keys whose loudness pulses yet still dies away, a tremolo for slow 1990s trip hop',
    artist: 'Trip hop',
    tags: ['keys', 'trip hop', '90s'],
    level: 3,
    blurb: 'Mellow electric-piano-like keys whose loudness pulses, and still dies away to silence.',
    how: 'Tremolo is the LFO moving loudness. The obvious patch, LFO into VCA CV, removes Envelope 1 from the amplifier, so the note never ends. Here a summer adds the two together: Envelope 1 into one input, the LFO into the other, and the sum into VCA CV. To stop the LFO leaking through after the note has died, it passes through Attenuator 1, which Envelope 2 opens and closes. The tremolo therefore fades out with the note.',
    bpm: 72,
    riff: [
      [0, 50, 1.9],
      [0, 57, 1.9],
      [2, 53, 1.9],
      [2, 57, 1.9],
      [4, 48, 1.9],
      [4, 55, 1.9],
      [6, 52, 0.9],
      [6, 55, 0.9],
      [7, 52, 0.9],
      [7, 59, 0.9],
    ],
    steps: [
      {
        title: 'Two soft oscillators, two notes',
        module: 'osc',
        why: 'Two soft oscillators make a mellow, electric-piano-like tone that can play two notes.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 3.4,
          'osc2.shape': 3,
          'osc1.range': '8',
          'osc2.range': '8',
          'osc2.tune': 0.03,
          'osc.para': true,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator. The centre of the crossfade gives both an equal share.',
          'osc1.shape': 'between triangle and sine, soft and round.',
          'osc2.shape': 'a triangle, a little brighter.',
          'osc2.tune': 'the same octave, with a hair of detune for slow movement.',
          'osc.para':
            'hold two keys and each oscillator takes one note. Both still share one filter and one amplifier.',
        },
        listen: 'a gentle, flute-like tone. Hold two keys for a two-note chord.',
      },
      {
        title: 'Two matching piano-like envelopes',
        module: 'env',
        why: 'Both envelopes are set the same, piano-like shape. Envelope 1 is loudness; Envelope 2 gives a small filter pluck now and will control the tremolo later. Both envelopes, D 8 (1.9 s), S 35%: A 0 and R 180 ms on each.',
        set: {
          'env1.a': 0,
          'env1.d': 8,
          'env1.s': 3.5,
          'env1.r': 5.8,
          'env2.a': 0,
          'env2.d': 8,
          'env2.s': 3.5,
          'env2.r': 5.8,
          'vcf.mode': 'lp',
          'vcf.freq': 5.8,
          'vcf.reso': 1,
          'vcf.keyTrk': true,
          'vcf.envDepth': 2.5,
        },
        notes: {
          'env2.r':
            'Instant attack, a long fall to a quiet hold, a medium release. Matching them matters later: if Envelope 2 outlasts Envelope 1, the tremolo leaks through after the note.',
          'vcf.freq': 'the VCF (voltage-controlled filter) keeps the tone mellow.',
          'vcf.keyTrk': 'barely any resonance; key tracking keeps high notes bright.',
          'vcf.envDepth': 'ENV is short for envelope. A gentle lift on each key.',
        },
        listen: 'a soft pluck that fades over a couple of seconds, like an electric piano.',
      },
      {
        title: 'Patch ENV 1 → SUM 1(A) and SUM 1 → VCA CV',
        module: 'patch',
        why: 'Tremolo means loudness pulsing. The VCA (voltage-controlled amplifier) is normally driven by Envelope 1 alone; these cables put a summer in that path so a second signal can be added. ENV 1 → SUM 1(A): Envelope 1 goes into the first input of summer 1, which adds its two inputs together. SUM 1 → VCA CV: VCA CV (control voltage) sets loudness. This cable replaces the built-in Envelope 1 connection with the summer’s output.',
        set: {},
        cables: [
          ['j.env1', 'j.sum1A'],
          ['j.sum1', 'j.vcaCv'],
        ],
        listen:
          'no change at all. With only Envelope 1 in the summer, the sound is the same. The point is that the summer now has a free second input.',
      },
      {
        title: 'Patch ATT 1 → SUM 1(B)',
        module: 'patch',
        why: 'Now the LFO (low-frequency oscillator), a slow repeating wave, is added to loudness. ATT 1 → SUM 1(B): Attenuator 1 is normally fed from Attenuator 2, which carries the LFO, so the LFO arrives with one cable. This adds it to Envelope 1 in the summer.',
        set: {
          'att.2': 7,
          'att.1': 6.5,
          'lfo.rate': 4.9,
          'lfo.shape': 0,
        },
        notes: {
          'att.1':
            'the two tremolo depth controls, one after the other. ATT 2 also feeds pulse width, which does nothing on these shapes.',
          'lfo.rate': 'tremolo speed, about five and a half pulses a second.',
          'lfo.shape': 'a smooth pulse. Square gives a hard on-off chop.',
        },
        cables: [['j.att1', 'j.sum1B']],
        listen:
          'the loudness pulsing. Then listen to the end of a note: the LFO keeps opening the amplifier after Envelope 1 has finished, so the note never quite stops.',
      },
      {
        title: 'Patch ENV 2 → ATT1 CV',
        module: 'patch',
        why: 'This cable fixes the leak, so the tremolo fades out with the note. ENV 2 → ATT1 CV: Attenuator 1 is voltage controlled. This replaces its usual control source with Envelope 2, so the LFO only gets through while Envelope 2 is up, and in proportion. Because Envelope 2 matches Envelope 1, the tremolo shrinks as the note decays and stops when it stops.',
        set: {},
        cables: [['j.env2', 'j.att1Cv']],
        listen:
          'the pulsing strongest at the start of a note and fading with it, then true silence after release. Envelope 2’s sustain now also sets how deep the tremolo is on a held note.',
      },
      {
        title: 'A little echo',
        module: 'fx',
        why: 'A quiet analogue delay adds some depth behind the keys.',
        set: {
          'delay.time': 7,
          'delay.repeats': 3.5,
          'delay.mix': 2,
          'od.drive': 1,
        },
        notes: {
          'delay.time': 'echoes about a quarter of a second behind.',
          'delay.repeats': 'a few repeats before they fade, each a little darker.',
          'delay.mix': 'kept low, so it is depth rather than an obvious echo.',
        },
        listen: 'a little space around the keys. Pull MIX to 0 and they sound closer and drier.',
      },
    ],
    context: {
      'att.2':
        'In this sound this is the LFO level going into Attenuator 1, so it is one of two tremolo depth controls. It also feeds pulse width, which does nothing on triangle and sine shapes.',
      'att.1':
        'The other tremolo depth control: the level of the LFO sent into the summer. Envelope 2 scales it further through ATT1 CV.',
      'lfo.rate': 'Tremolo speed, about 5.5 Hz here.',
      'lfo.shape':
        'Sine is a smooth pulse. Square is a hard on-off chop, as on some old amplifiers.',
      'env2.r':
        'Keep this no longer than Envelope 1’s release. If Envelope 2 outlasts Envelope 1, the LFO leaks through after the note has ended.',
      'env2.s':
        'Sets how deep the tremolo is on a held note, as well as how bright the held note is.',
      'env1.d': 'How long a held note takes to fall to its quiet sustain level.',
      'osc.para': 'Lets two held keys sound as two notes, one per oscillator.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Move between 4 and 9',
        hear: 'From a slight shimmer in the level to a deep throb.',
      },
      {
        id: 'lfo.rate',
        try: 'Slow to 4',
        hear: 'A lazy 2 Hz pulse, closer to a 60s guitar amplifier’s tremolo.',
      },
      {
        id: 'lfo.shape',
        try: 'Turn to 3 (square)',
        hear: 'The smooth pulse becomes a stutter.',
      },
      {
        id: 'env2.r',
        try: 'Raise to 8 and play short notes',
        hear: 'The fault this patch avoids: Envelope 2 outlasts the note, and the LFO lets short bursts of sound through after each key is released.',
      },
    ],
  },
  {
    id: 'filter-theremin',
    name: 'Filter Whistle Theremin',
    ref: 'A pure, gliding whistle from a ringing filter, like the Electro-Theremin swooping through The Beach Boys’ "Good Vibrations"',
    artist: 'The Beach Boys',
    tags: ['lead', 'sci-fi', '60s'],
    level: 2,
    blurb:
      'Pure, gliding whistle played from the keys. The oscillators are not used at all: the filter makes the sound.',
    how: 'With RESO at maximum the filter rings continuously at its cutoff frequency, giving a sine-like whistle. KEY TRK makes the cutoff follow the keyboard, so the whistle plays in tune, and FREQ becomes the tuning knob. OSC MIX is a crossfade and cannot silence both oscillators, so a cable into VCF IN replaces them. The LFO is already wired to the cutoff, so MOD DEPTH is the vibrato, and PORTA TIME gives the slide between notes.',
    bpm: 80,
    riff: [
      [0, 72, 1.9],
      [2, 76, 0.9],
      [3, 79, 2.4],
      [5.5, 77, 0.4],
      [6, 74, 1.9],
    ],
    steps: [
      {
        title: 'Make the filter ring',
        module: 'filter',
        why: 'In this sound the filter makes the tone, not the oscillators. With resonance at maximum, the VCF (voltage-controlled filter) rings on its own at its cutoff, giving a sine-like whistle.',
        set: {
          'vcf.mode': 'lp',
          'vcf.reso': 10,
          'vcf.envDepth': 0,
        },
        notes: {
          'vcf.mode':
            'the usual filter type; the whistle comes from the resonant peak whatever the mode.',
          'vcf.reso':
            'resonance fully up. Near maximum the filter self-oscillates. Below about 9.3 the whistle dies away, so keep it right at the top.',
          'vcf.envDepth':
            'ENV is short for envelope. Envelope 2 does not move the cutoff, so the whistle holds one pitch.',
        },
        listen:
          'a high whistle at the cutoff, about 5 kHz, mixed in with the buzz of the oscillator. Turn FREQ and hear the whistle follow it.',
      },
      {
        title: 'Patch ENV 2 → VCF IN',
        module: 'patch',
        why: 'A cable into the filter’s audio input silences the oscillators, leaving only the whistle. ENV 2 → VCF IN: VCF IN is the filter’s audio input, normally the oscillator mix plus noise. OSC MIX is a crossfade and cannot silence both oscillators, so this cable replaces them. Envelope 2, as a very short blip, gives the filter a small kick at each note that keeps the ringing strong.',
        set: {
          'env2.a': 0,
          'env2.d': 1.5,
          'env2.s': 0,
          'env2.r': 1.5,
        },
        notes: {
          'env2.d': 'a blip of a few milliseconds. Keep it very short or it is heard as a thump.',
          'env2.r': 'the blip always ends at once.',
        },
        cables: [['j.env2', 'j.vcfIn']],
        listen: 'the buzz gone and only the pure whistle left, with a tiny tick at each key.',
      },
      {
        title: 'Play it in tune',
        module: 'filter',
        why: 'Two settings make the whistle playable in tune, so FREQ becomes the tuning knob.',
        set: {
          'vcf.keyTrk': true,
          'vcf.freq': 4.46,
        },
        notes: {
          'vcf.keyTrk':
            'key tracking makes the cutoff, and so the whistle, follow the keyboard. Off, every key plays the same pitch.',
          'vcf.freq':
            'about 4.46 puts the whistle at concert pitch. Every change here transposes the whole instrument.',
        },
        listen:
          'a simple tune on the keys coming out as a pure whistle. If it sounds out of tune with other instruments, nudge FREQ very slightly.',
      },
      {
        title: 'Soft starts and slides',
        module: 'amp',
        why: 'A theremin player’s hand never starts or stops a note sharply, and moves between pitches in a slide. Envelope 1 and portamento copy that.',
        set: {
          'env1.a': 5.6,
          'env1.d': 5,
          'env1.s': 10,
          'env1.r': 5.8,
          'porta.time': 2.4,
        },
        notes: {
          'env1.a':
            'Envelope 1 sets loudness through the VCA (voltage-controlled amplifier). A slightly slow attack hides the start of each note and the tick of the blip.',
          'env1.s': 'full sustain, so held notes stay at full level.',
          'env1.r': 'a soft fade after release.',
          'porta.time': 'portamento, the pitch sliding between keys over about half a second.',
        },
        listen:
          'notes swooping from one to the next. Play two keys far apart to hear the long slide.',
      },
      {
        title: 'Vibrato from MOD DEPTH',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator), a slow wave you do not hear directly, is already wired to the cutoff. Because the cutoff is the pitch here, a tiny amount is vibrato.',
        set: {
          'vcf.modDepth': 0.12,
          'lfo.rate': 4.9,
          'lfo.shape': 0,
          'od.drive': 0,
          'od.level': 6.5,
          'delay.time': 7.5,
          'delay.repeats': 4,
          'delay.mix': 2.5,
        },
        notes: {
          'vcf.modDepth': 'vibrato depth. Keep it tiny: 0.12 is under a semitone each way.',
          'lfo.shape': 'a smooth waver about five and a half times a second.',
          'od.level':
            'no overdrive, to keep the whistle pure. Raising DRIVE squares it towards a hollow, clarinet-like tone.',
          'delay.mix': 'a quiet echo for space.',
        },
        listen:
          'a singing, wavering whistle with a soft trail. Set MOD DEPTH to 0 to hear the vibrato go.',
      },
    ],
    context: {
      'vcf.reso':
        'In this sound maximum resonance is what makes the filter sing. Below about 9.3 the whistle dies away and the patch goes almost silent.',
      'vcf.freq':
        'The tuning knob. 4.46 is concert pitch; every change here transposes the whole instrument.',
      'vcf.keyTrk':
        'Makes the whistle follow the keyboard. Switch it off and every key plays the same pitch.',
      'vcf.modDepth':
        'Vibrato depth, because the LFO is moving the cutoff and the cutoff is the pitch. Keep it tiny: 0.12 is under a semitone each way.',
      'lfo.rate': 'Vibrato speed.',
      'porta.time': 'The slide between notes.',
      'env2.d':
        'The length of the blip that kicks the filter. Keep it very short or it is heard as a thump.',
      'od.drive':
        'At zero to keep the whistle as pure as possible. Raising it squares the tone off towards a hollow, clarinet-like sound.',
    },
    tweaks: [
      {
        id: 'vcf.modDepth',
        try: 'Raise to 0.5',
        hear: 'A wide, wobbling, B-movie vibrato.',
      },
      {
        id: 'porta.time',
        try: 'Raise to 4.5',
        hear: 'Long, swooping slides between notes.',
      },
      {
        id: 'vcf.freq',
        try: 'Turn slowly by hand on a held note',
        hear: 'The pitch moves smoothly with the knob: you are playing the filter directly.',
      },
      {
        id: 'od.drive',
        try: 'Raise to 5',
        hear: 'The pure whistle becomes hollow and reedy.',
      },
    ],
  },
  {
    id: 'trance-gate',
    name: 'Gated Trance Pulse',
    ref: 'A held note chopped into even sixteenths, the gated pulse of 1990s trance and Giorgio Moroder’s sequences',
    artist: 'Trance',
    tags: ['seq', 'trance', '90s'],
    level: 3,
    blurb: 'Hold one key and the synth chops it into a run of even sixteenth notes.',
    how: 'The envelopes normally start when a key goes down. Here the square-wave LFO starts them instead, so a held note is re-struck on every LFO cycle. Sent straight to the gate inputs the LFO would pulse for ever, keys or no keys, so on its way to Envelope 1 it passes through Attenuator 1, and MIDI GATE controls that attenuator. The pulses only get through while a key is held.',
    bpm: 138,
    riff: [
      [0, 45, 1.9],
      [2, 48, 1.9],
      [4, 43, 1.9],
      [6, 50, 1.9],
    ],
    steps: [
      {
        title: 'Two detuned sawtooths',
        module: 'osc',
        why: 'Two bright, detuned sawtooths make a wide tone for the pulses.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 2,
          'osc2.shape': 2,
          'osc1.range': '8',
          'osc2.range': '8',
          'osc2.tune': 0.08,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator. The centre of the crossfade gives both an equal share.',
          'osc2.shape': 'every harmonic present, bright and cutting.',
          'osc2.range': 'the same octave.',
          'osc2.tune': 'a little sharp, so the two beat and the sound gets wider.',
        },
        listen: 'a bright, slightly chorused buzz that holds as long as the key is down.',
      },
      {
        title: 'A short, plucky shape',
        module: 'env',
        why: 'Both envelopes are made short and plucky. An envelope is a shape that runs once each time it is triggered.',
        set: {
          'env1.a': 0,
          'env1.d': 4.4,
          'env1.s': 5,
          'env1.r': 3.6,
          'env2.a': 0,
          'env2.d': 4.6,
          'env2.s': 0,
          'env2.r': 4,
          'vcf.mode': 'lp',
          'vcf.freq': 5,
          'vcf.reso': 3.5,
          'vcf.keyTrk': true,
          'vcf.envDepth': 4,
        },
        notes: {
          'env1.r':
            'Envelope 1 sets loudness through the VCA (voltage-controlled amplifier). A quick drop to half level, then a very short release. With the release, the decay sets how long each pulse lasts.',
          'env2.r': 'a quick filter pluck that always closes fully.',
          'vcf.freq':
            'the VCF (voltage-controlled filter) rests fairly dark. Opening it slowly over many bars is the standard trance build.',
          'vcf.keyTrk': 'a little resonance; the cutoff follows the keys.',
          'vcf.envDepth': 'ENV is short for envelope. How bright the front of each pluck is.',
        },
        listen: 'one pluck per key press, for now.',
      },
      {
        title: 'A square LFO at sixteenth notes',
        module: 'lfo',
        why: 'The LFO (low-frequency oscillator) will do the re-striking. It needs a square shape to act as a gate.',
        set: {
          'lfo.shape': 3,
          'lfo.rate': 5.33,
          'lfo.keySync': true,
        },
        notes: {
          'lfo.shape':
            'the wave is either high or low. A gate input fires when a signal passes half level, and a square gives a clean on and off.',
          'lfo.rate':
            'the speed of the pulses, sixteenth notes at 138 bpm. Around 4.73 gives eighth notes.',
          'lfo.keySync':
            'restarts the LFO on each key press, so the first pulse lands with the key.',
        },
        listen:
          'nothing new yet. The LFO still only reaches the filter through MOD DEPTH, which is at 0.',
      },
      {
        title: 'Patch LFO → ATT1 IN, MIDI GATE → ATT1 CV, ATT 1 → E.GATE 1',
        module: 'patch',
        why: 'Three cables let the LFO re-strike Envelope 1, but only while a key is held. ATT 1 → E.GATE 1: E.GATE 1 is Envelope 1’s trigger input. This replaces the keyboard gate, so Envelope 1 starts whenever Attenuator 1’s output goes high. LFO → ATT1 IN: Attenuator 1 now carries the LFO, replacing its usual input. MIDI GATE → ATT1 CV: MIDI GATE is high while a key is held. It controls Attenuator 1’s level, so the pulses only pass while you hold a key.',
        set: {
          'att.1': 8,
        },
        notes: {
          'att.1':
            'must stay above about 5, since the gate input needs more than half level. Below that the pulses stop.',
        },
        cables: [
          ['j.lfo', 'j.att1In'],
          ['j.midiGate', 'j.att1Cv'],
          ['j.att1', 'j.gate1'],
        ],
        listen:
          'a held key now chopped into even sixteenth notes. Turn ATT 1 below 5 and the chopping stops.',
      },
      {
        title: 'Patch MULT 1 → E.GATE 2',
        module: 'patch',
        why: 'One more cable makes the filter pluck restart on every pulse too, so each chop gets its own bright front. MULT 1 → E.GATE 2: the MULT outputs carry a copy of the LFO. E.GATE 2 is Envelope 2’s trigger input, and this cable replaces its usual gate. Envelope 2 now fires on every pulse. It keeps running with no key held, but you cannot hear that, because Envelope 1 keeps the amplifier shut.',
        set: {},
        cables: [['j.mult1', 'j.gate2']],
        listen:
          'each pulse now starting with a small “wow” of brightness, instead of only the first. Raise ENV DEPTH to exaggerate it.',
      },
      {
        title: 'Delay between the pulses',
        module: 'fx',
        why: 'An analogue delay puts quieter echoes in the gaps between pulses.',
        set: {
          'delay.time': 7.92,
          'delay.repeats': 5,
          'delay.mix': 3,
          'od.drive': 1,
        },
        notes: {
          'delay.time':
            'about a dotted eighth at 138 bpm, so the echoes fall off the pulse grid and fill the spaces.',
          'delay.repeats': 'several repeats, each a little darker.',
          'delay.mix': 'echoes behind the dry pulses.',
        },
        listen: 'a busier, rolling rhythm from one held key. Pull MIX to 0 to hear the bare gate.',
      },
    ],
    context: {
      'lfo.rate':
        'In this sound this is the speed of the pulses. At 138 bpm: 4.73 is eighth notes, 5.33 is sixteenths.',
      'lfo.shape':
        'Must be at or near square. The gate inputs fire when the signal goes above half level, and a square wave gives a clean on and off.',
      'lfo.keySync':
        'Starts the pulse train on the key press so the rhythm lines up with your playing.',
      'att.1':
        'The level of the LFO reaching E.GATE 1. Below about 5 it never gets above half level and the pulses stop.',
      'env1.d':
        'With the release, sets how long each pulse lasts. Short for a tight chop; longer and the pulses start to join up.',
      'env2.d': 'The length of the filter pluck on each pulse.',
      'vcf.freq':
        'The resting brightness of the pulses. Opening it slowly over many bars is the standard trance build.',
      'vcf.envDepth': 'How bright the front of each pulse is.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Open slowly from 4 to 7.5 while a note is held',
        hear: 'The pulses build from a dull throb to a bright, buzzing chop.',
      },
      {
        id: 'lfo.rate',
        try: 'Set to 4.73',
        hear: 'Half speed: eighth-note pulses, closer to a Moroder-style bass sequence.',
      },
      {
        id: 'att.1',
        try: 'Turn down below 5, then back up to 8',
        hear: 'The pulses stop completely, then return. The gate input only responds once the signal passes half level.',
      },
      {
        id: 'env1.s',
        try: 'Reduce to 0 and set D to 3.8',
        hear: 'Each pulse becomes a very short tick, leaving more room for the echoes.',
      },
    ],
  },
  {
    id: 'dub-siren',
    name: 'Dub Siren',
    ref: 'A rising and falling alarm tone trailing off into murky echoes: the siren box of Jamaican sound-system dub',
    artist: 'Dub',
    tags: ['fx', 'dub', '70s'],
    level: 2,
    blurb: 'Rising and falling alarm tone that trails off into long, murky echoes.',
    how: 'A dub siren is a simple oscillator whose pitch is swept up and down by an LFO, played through a tape echo. On the Neutron the LFO reaches pitch through Attenuator 2 and one cable, and the ATT 2 knob sets how wide the sweep is. The delay, with REPEATS set high, does the rest: each burst of siren keeps echoing long after the key is released.',
    bpm: 75,
    riff: [
      [0, 79, 1.4],
      [3, 79, 0.4],
      [3.5, 79, 0.4],
    ],
    steps: [
      {
        title: 'A square wave, up high',
        module: 'osc',
        why: 'A simple square wave is the tone of the original siren boxes. OSC MIX −5 (OSC 1 only).',
        set: {
          'osc.mix': -5,
          'osc1.shape': 1,
          'osc1.width': 5,
          'osc1.range': '8',
          'osc1.tune': 0,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator. Fully left on the crossfade means only Oscillator 1 is heard.',
          'osc1.width': 'a pulse with the width centred is a square, hollow and a little harsh.',
          'osc1.tune':
            'the normal octave, in tune with the keys. Play high on the keyboard for a siren.',
        },
        listen: 'a steady, hollow buzz. The siren movement comes next.',
      },
      {
        title: 'Patch ATT 2 → OSC 1+2',
        module: 'patch',
        why: 'One cable sends the LFO (low-frequency oscillator), a repeating wave you do not hear directly, to pitch. ATT 2 → OSC 1+2: Attenuator 2 already carries the LFO. This cable adds its output to both oscillators’ pitch.',
        set: {
          'att.2': 4.5,
        },
        notes: {
          'att.2':
            'the width of the pitch sweep, about 6 semitones each way. Attenuator 2 also still feeds pulse width, so the square thins and fattens a little as the pitch moves.',
        },
        cables: [['j.att2', 'j.osc12In']],
        listen:
          'the pitch swinging up and down quickly at the default LFO speed of about 6 Hz. Turn ATT 2 up and down to hear the sweep widen and narrow.',
      },
      {
        title: 'Choose the sweep',
        module: 'lfo',
        why: 'The LFO’s speed and shape are what you play on a siren.',
        set: {
          'lfo.rate': 4.6,
          'lfo.shape': 1,
          'lfo.keySync': true,
        },
        notes: {
          'lfo.rate':
            'about four sweeps a second. Sweeping it by hand while a note sounds is the classic way to play it.',
          'lfo.shape':
            'an even rise and fall. Saw rises and drops back; square jumps between two notes like a two-tone alarm.',
          'lfo.keySync': 'starts every burst from the same point of the sweep.',
        },
        listen:
          'an even “wee-woo”. Try turning RATE slowly while holding a key, then sweep SHAPE through saw and square.',
      },
      {
        title: 'Take the edge off',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) takes the edge off so the siren sits behind a mix instead of on top of it.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 7,
          'vcf.reso': 3,
          'vcf.envDepth': 0,
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 10,
          'env1.r': 4,
        },
        notes: {
          'vcf.freq': 'rounds the square wave. Lower it for a more distant sound.',
          'vcf.reso': 'resonance, a little peak at the cutoff.',
          'vcf.envDepth': 'ENV is short for envelope. Envelope 2 does not move the filter.',
          'env1.r':
            'Envelope 1 sets loudness through the VCA (voltage-controlled amplifier). Full level while the key is held, a quick stop after.',
        },
        listen: 'the siren sounding rounder and less piercing.',
      },
      {
        title: 'Long, heavy echo',
        module: 'fx',
        why: 'The delay does most of the work in dub: each burst keeps echoing long after the key is released.',
        set: {
          'delay.time': 8.5,
          'delay.repeats': 7.5,
          'delay.mix': 4.5,
          'od.drive': 3,
        },
        notes: {
          'delay.time':
            'long gaps between echoes. Moving it while echoes sound bends their pitch, like tape.',
          'delay.repeats':
            'high feedback, so the echoes carry on. Near maximum they build instead of fading.',
          'delay.mix': 'nearly as much echo as dry sound.',
          'od.drive': 'a little more grit, which also pushes the delay harder.',
        },
        listen:
          'play a short burst and let it trail off. Each echo comes back duller than the last, as from tape. Turn TIME while the tail sounds to bend it.',
      },
    ],
    context: {
      'att.2':
        'In this sound this is the width of the pitch sweep. It also moves the pulse width slightly, which adds to the wobble in the tone.',
      'lfo.rate':
        'The speed of the siren. Sweeping it by hand while a note sounds is the classic way to play it.',
      'lfo.shape':
        'Triangle is an even rise and fall. Saw rises and drops back. Square jumps between two notes like a two-tone alarm.',
      'lfo.keySync': 'Starts every burst from the same point of the sweep.',
      'delay.repeats':
        'How long the echoes carry on. Near maximum they build up instead of fading.',
      'delay.time':
        'The gap between echoes. Moving it while echoes are sounding bends their pitch.',
      'vcf.freq': 'How bright the siren is. Lower it for a more distant sound.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Sweep from 3.5 up to 6 while holding a note',
        hear: 'The siren speeds up from a slow wail to a fast warble.',
      },
      {
        id: 'lfo.shape',
        try: 'Turn to 3 (square)',
        hear: 'A two-note alarm instead of a sweep.',
      },
      {
        id: 'lfo.shape',
        try: 'Turn to 2 (saw)',
        hear: 'Repeated rising swoops, like a laser gun.',
      },
      {
        id: 'delay.time',
        try: 'Play a burst, release, then turn TIME slowly while the echoes ring',
        hear: 'The echoes bend up or down in pitch as the delay time changes.',
      },
    ],
  },
  {
    id: 'dark-drone',
    name: 'Distorted Dark Drone',
    ref: 'A low, gritty drone that sounds with no key held and never quite settles, near Tim Hecker’s distorted ambient',
    artist: 'Tim Hecker',
    tags: ['drone', 'ambient', '2000s'],
    level: 2,
    blurb: 'Low, gritty drone that carries on sounding with no key held and never quite settles.',
    how: 'VCA BIAS holds the amplifier open, so the oscillators sound all the time and the keyboard only chooses the pitch. Two low oscillators an octave and a fifth apart go through a dark, resonant filter that a very slow LFO opens and closes, and heavy overdrive turns the result to grit. To stop it sounding static, the sample-and-hold, smoothed by its GLIDE knob, is patched through Attenuator 1 to Oscillator 2’s pitch, so the tuning between the two oscillators drifts at random.',
    bpm: 60,
    riff: [
      [0, 38, 3.8],
      [4, 36, 3.8],
    ],
    steps: [
      {
        title: 'Two low oscillators an octave and a fifth apart',
        module: 'osc',
        why: 'Two low oscillators a fifth apart make a heavy base for the drone.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 2,
          'osc1.range': '32',
          'osc2.shape': 2.5,
          'osc2.range': '16',
          'osc2.tune': 2.92,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator. The centre of the crossfade gives both an equal share.',
          'osc1.shape': 'a sawtooth at the lowest octave, buzzy and deep.',
          'osc2.range': 'halfway between saw and triangle, a softer layer an octave up.',
          'osc2.tune':
            'a fifth up, which with the octave puts it a fifth plus an octave above Oscillator 1. At 0 it would be a plain octave.',
        },
        listen: 'a deep, open, organ-like chord from one key.',
      },
      {
        title: 'Hold the amplifier open',
        module: 'amp',
        why: 'VCA BIAS holds the amplifier open, so the sound never stops. VCA stands for voltage-controlled amplifier, the stage that sets loudness.',
        set: {
          'vca.bias': 5,
          'env1.a': 8,
          'env1.d': 6,
          'env1.s': 6,
          'env1.r': 8.5,
        },
        notes: {
          'vca.bias':
            'the amplifier stays half open with no key held, so the oscillators sound all the time and the keyboard only picks the pitch. At zero the patch becomes a pad that only sounds while keys are held.',
          'env1.a': 'Envelope 1 still adds to the bias, so each key press is a slow swell on top.',
          'env1.s': 'the swell settles back a little while held.',
          'env1.r': 'the swell fades slowly after release.',
        },
        listen: 'the drone carrying on after you let go. Each key press swells up out of it.',
      },
      {
        title: 'Dark filter, slowly moving',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) makes the drone dark, and a very slow LFO opens and closes it.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 4.6,
          'vcf.reso': 4,
          'vcf.envDepth': 0,
          'vcf.modDepth': 3,
          'lfo.rate': 1.5,
          'lfo.shape': 0,
          'mix.noise': 2.5,
        },
        notes: {
          'vcf.freq': 'the overall darkness of the drone.',
          'vcf.envDepth':
            'some resonance for body; ENV (envelope) depth off, so only the LFO moves the cutoff.',
          'vcf.modDepth':
            'the LFO (low-frequency oscillator) already feeds FREQ MOD; this sets how far it moves the cutoff.',
          'lfo.shape': 'about nine seconds per cycle, a slow tide.',
          'mix.noise':
            'a layer of hiss under the oscillators, for air. The overdrive later turns it grainy.',
        },
        listen: 'the drone slowly opening and closing over many seconds, with a faint hiss.',
      },
      {
        title: 'Patch S&H → ATT1 IN and ATT 1 → OSC 2',
        module: 'patch',
        why: 'Two cables make the tuning between the oscillators drift at random, so the drone never settles. S&H stands for sample and hold: it takes readings of white noise and holds each one. S&H → ATT1 IN: replaces Attenuator 1’s usual input with the random voltage. ATT 1 → OSC 2: adds it to Oscillator 2’s pitch only.',
        set: {
          'att.1': 1,
          'sh.rate': 2,
          'sh.glide': 10,
        },
        notes: {
          'att.1':
            'how far Oscillator 2 drifts, under a semitone, enough to make the fifth go slowly in and out of tune.',
          'sh.rate': 'a new target about every one and a half seconds.',
          'sh.glide': 'the voltage slides to each target instead of jumping, so the pitch wanders.',
        },
        cables: [
          ['j.sh', 'j.att1In'],
          ['j.att1', 'j.osc2In'],
        ],
        listen:
          'a slow beating that speeds up and slows down as the fifth drifts. Set GLIDE to 0 to hear it jump instead.',
      },
      {
        title: 'Grit and long echoes',
        module: 'fx',
        why: 'Heavy overdrive turns the drone to grit, and long echoes smear it together.',
        set: {
          'od.drive': 6.5,
          'od.tone': 4,
          'od.level': 5,
          'delay.time': 9.5,
          'delay.repeats': 7,
          'delay.mix': 4,
          'out.volume': 6.5,
        },
        notes: {
          'od.drive':
            'blends the two oscillators into one gritty mass and brings out new tones between them. It also roughens the noise.',
          'od.tone': 'left of centre, keeping the grit dark.',
          'od.level': 'pulled back to make up for the extra loudness of the drive.',
          'delay.mix': 'long echoes with plenty of repeats, well mixed in.',
          'out.volume': 'main output, lowered slightly as the drone never stops.',
        },
        listen: 'a thick, grainy wall of sound. Compare DRIVE at 1 and 6.5.',
      },
    ],
    context: {
      'vca.bias':
        'In this sound this is what makes it a drone: the amplifier never closes. Turn it to zero and the patch becomes a slow pad that only sounds while keys are held.',
      'att.1': 'How far the random voltage pushes Oscillator 2 out of tune.',
      'sh.rate': 'How often the random drift picks a new target.',
      'sh.glide':
        'How slowly the drift moves to each new target. At zero the pitch would jump instead of wander.',
      'osc2.tune':
        'The interval between the two oscillators. 2.92 is a fifth; 0 is an octave; small offsets from either give slow beating.',
      'vcf.freq': 'The overall darkness of the drone.',
      'vcf.modDepth': 'How far the slow LFO opens and closes the filter.',
      'od.drive':
        'Overdrive blends the two oscillators into one gritty mass and brings out new tones between them.',
      'mix.noise':
        'A layer of hiss under the oscillators, which the overdrive turns into a rough, grainy surface.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Raise to 2.5',
        hear: 'Oscillator 2 wanders by several semitones and the drone becomes uneasy and sour.',
      },
      {
        id: 'vca.bias',
        try: 'Turn down to 0',
        hear: 'The drone stops between key presses, and each note becomes a slow swell.',
      },
      {
        id: 'od.drive',
        try: 'Move between 2 and 9',
        hear: 'From a clean, organ-like hum to a wall of distortion.',
      },
      {
        id: 'vcf.mode',
        try: 'Press MODE for band-pass',
        hear: 'The bass drops away and a hollow, distant roar is left.',
      },
    ],
  },
  {
    id: 'noise-closed-hat',
    name: 'Closed Noise Hi-Hat',
    ref: 'A tick of high hiss cut to a few milliseconds, the synth-made hi-hat of The Normal’s "Warm Leatherette"',
    artist: 'Early synth-pop',
    tags: ['perc', 'synth-pop', 'drums'],
    level: 1,
    blurb: 'Very short tick of high-pitched hiss: a closed hi-hat made from the noise generator.',
    how: 'A closed hi-hat is a very short burst of hiss with all the low end removed. Early synth-pop records, made before drum machines were affordable, often built their hats this way from a synth’s noise generator. OSC MIX is a crossfade and cannot turn both oscillators off, so one cable from the NOISE output into VCF IN replaces the whole oscillator mix with white noise. A high-pass filter near 10 kHz keeps only the top of the hiss, and Envelope 1 cuts it to about 35 ms.',
    bpm: 120,
    riff: [
      [0, 60, 0.1],
      [0.25, 60, 0.1],
      [0.5, 55, 0.1],
      [0.75, 60, 0.1],
      [1, 60, 0.1],
      [1.25, 60, 0.1],
      [1.5, 55, 0.1],
      [1.75, 60, 0.1],
      [2, 60, 0.1],
      [2.25, 60, 0.1],
      [2.5, 55, 0.1],
      [2.75, 60, 0.1],
      [3, 60, 0.1],
      [3.25, 55, 0.1],
      [3.5, 55, 0.1],
      [3.75, 60, 0.1],
    ],
    steps: [
      {
        title: 'Patch NOISE → VCF IN',
        module: 'patch',
        why: 'A closed hi-hat is a very short burst of hiss with the low end removed. One cable swaps the oscillators for white noise. NOISE → VCF IN: VCF IN is the audio input of the filter (VCF, voltage-controlled filter), normally the oscillator mix plus the NOISE knob. OSC MIX is a crossfade and cannot silence both oscillators, so this cable replaces the whole mix with white noise. The NOISE jack is always full strength, and the NOISE knob no longer does anything.',
        set: {},
        cables: [['j.noise', 'j.vcfIn']],
        listen: 'a steady roar of white noise for as long as a key is held.',
      },
      {
        title: 'High-pass, right at the top',
        module: 'filter',
        why: 'The filter is switched to high-pass and set right at the top, so only the thin sizzle is left.',
        set: {
          'vcf.mode': 'hp',
          'vcf.freq': 9.4,
          'vcf.reso': 2.5,
          'vcf.keyTrk': true,
          'vcf.envDepth': 0,
        },
        notes: {
          'vcf.mode':
            'press MODE until the top lamp lights. It removes everything below the cutoff.',
          'vcf.freq':
            'only hiss above about 9.7 kHz gets through. Lower lets in more body, towards a shaker.',
          'vcf.reso': 'resonance, a small peak that gives the hiss a slightly metallic centre.',
          'vcf.keyTrk':
            'key tracking; the cutoff follows the keys. Below middle C gives a heavier hat, above it a thinner one. G below middle C drops the cutoff to about 7 kHz.',
          'vcf.envDepth': 'ENV is short for envelope; the envelope does not move the filter.',
        },
        listen: 'the roar replaced by a thin “tss”.',
      },
      {
        title: 'Cut it to a tick',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). A very short shape turns the hiss into a tick.',
        set: {
          'env1.a': 0,
          'env1.d': 3.2,
          'env1.s': 0,
          'env1.r': 3.2,
        },
        notes: {
          'env1.a': 'instant start.',
          'env1.d': 'the length of the hat. Around 3 is tightly closed; 5 to 6 is an open hat.',
          'env1.s': 'nothing held.',
          'env1.r': 'as short as the decay, so holding the key makes no difference.',
        },
        listen: 'a crisp “tk” on each key. Try D at 5.5 to hear it open up, then set it back.',
      },
      {
        title: 'Bite',
        module: 'fx',
        why: 'A little overdrive makes the tick denser and gives it edge.',
        set: {
          'od.drive': 3,
          'od.tone': 7,
          'od.level': 8,
        },
        notes: {
          'od.drive': 'light distortion, which thickens the short burst.',
          'od.tone':
            'well right of centre, removing more low end after the filter and adding bite.',
          'od.level': 'the overdrive’s output and so the synth’s volume, at its default.',
        },
        listen: 'a sharper, denser tick that cuts through more. Compare TONE at 5 and at 7.',
      },
    ],
    context: {
      'vcf.freq':
        'In this sound this is how thin the hat is. At 9.4 only hiss above about 9.7 kHz gets through; lower settings let in more body and it starts to sound like a shaker.',
      'vcf.keyTrk':
        'Lets you play heavier and lighter hats from different keys. The riff uses G below middle C for the accents, where the cutoff drops to about 7 kHz.',
      'vcf.reso': 'A small peak at the cutoff, which gives the hiss a slightly metallic centre.',
      'env1.d': 'The length of the hat. Around 3 is tightly closed; 5 to 6 is an open hat.',
      'env1.r': 'Kept the same as the decay so short and long key presses sound alike.',
      'mix.noise':
        'Does nothing here. The cable into VCF IN has taken the mixer, and this knob with it, out of the signal path.',
      'od.tone': 'Right of centre removes more low end after the filter.',
    },
    tweaks: [
      {
        id: 'env1.d',
        try: 'Lengthen to 5.5 and set R to 5.5',
        hear: 'The tick opens out into a "tsss": an open hi-hat from the same patch.',
      },
      {
        id: 'vcf.freq',
        try: 'Lower to 8',
        hear: 'More of the body of the noise comes through and the hat turns into a shaker.',
      },
      {
        id: 'vcf.reso',
        try: 'Raise to 7.5',
        hear: 'The hiss gains a ringing pitch at the cutoff, closer to a struck piece of metal.',
      },
      {
        id: 'vcf.mode',
        try: 'Press MODE for band-pass',
        hear: 'The very top is removed as well as the bottom, leaving a duller, narrower tick.',
      },
    ],
  },
  {
    id: 'metal-open-hat',
    name: 'Metallic Open Hi-Hat',
    ref: 'Sizzling open hat from clashing square waves, built the way the Roland TR-808 makes its cymbals',
    artist: 'Roland TR-808',
    tags: ['perc', 'electro', 'drums'],
    level: 2,
    blurb: 'Sizzling, metallic open hat built from clashing square waves instead of noise.',
    how: 'The 808 makes its hats and cymbal from six square-wave oscillators tuned so that they clash, then filters away everything but the top. The Neutron has two oscillators, not six, so the LFO fills in the rest: running at about 700 Hz as a square wave, it flips the pitch of both oscillators between two values hundreds of times a second. The ear hears that as a dense cluster of unrelated tones. A high-pass filter keeps only the sizzle, and a decay of about half a second makes it an open hat.',
    bpm: 120,
    riff: [
      [0.5, 84, 0.4],
      [1.5, 84, 0.4],
      [2.5, 84, 0.4],
      [3.5, 84, 0.2],
      [3.75, 84, 0.2],
    ],
    steps: [
      {
        title: 'Two square waves that clash',
        module: 'osc',
        why: 'The 808 builds its hats from square waves tuned to clash. Start with two.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 1,
          'osc1.width': 5,
          'osc1.range': '8',
          'osc1.tune': 0,
          'osc2.shape': 1,
          'osc2.width': 5,
          'osc2.range': '8',
          'osc2.tune': 3.05,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator. The centre of the crossfade gives both an equal share.',
          'osc2.width': 'pulse waves with the width centred, which are square waves.',
          'osc2.tune': 'the same octave, in tune with the keys.',
          'osc1.tune':
            'just off a clean fifth, so the two never blend into one note. Clean intervals sound more like a note; in-between settings sound more like metal.',
        },
        listen: 'play high on the keyboard. You hear a harsh two-note buzz.',
      },
      {
        title: 'An open-hat length',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). A half-second decay makes it an open hat.',
        set: {
          'env1.a': 0,
          'env1.d': 6.3,
          'env1.s': 0,
          'env1.r': 5,
        },
        notes: {
          'env1.a': 'instant start.',
          'env1.d':
            'the length of the hat, just under half a second. Short for closed; long for a cymbal.',
          'env1.s': 'nothing held.',
          'env1.r':
            'shorter than the decay, so letting go early chokes the hat, like closing the pedal.',
        },
        listen: 'a two-note buzz that rings and fades. Release early and it cuts short.',
      },
      {
        title: 'Patch ATT 2 → OSC 1+2 and speed the LFO up',
        module: 'patch',
        why: 'The Neutron has two oscillators, not six, so the LFO (low-frequency oscillator) fills in the rest by flipping both pitches hundreds of times a second. ATT 2 → OSC 1+2: Attenuator 2 carries the LFO. This cable adds it to both oscillators’ pitch.',
        set: {
          'att.2': 6,
          'lfo.shape': 3,
          'lfo.rate': 9.1,
          'lfo.keySync': false,
        },
        notes: {
          'att.2':
            'depth. The pitch jumps about 10 semitones either side. More is noisier and less pitched. It also flips the pulse width, adding to the clutter.',
          'lfo.shape': 'the pitch jumps between two values, which sounds like extra oscillators.',
          'lfo.rate':
            'an audio-rate modulator. Its speed sets how closely packed the tones are; it does not follow the keyboard.',
          'lfo.keySync': 'the LFO runs free.',
        },
        cables: [['j.att2', 'j.osc12In']],
        listen: 'the buzz breaking up into a clangorous cluster.',
      },
      {
        title: 'Keep only the sizzle',
        module: 'filter',
        why: 'A high-pass filter keeps only the sizzle at the top of the cluster.',
        set: {
          'vcf.mode': 'hp',
          'vcf.freq': 9.2,
          'vcf.reso': 2.5,
          'vcf.envDepth': 0,
          'vcf.keyTrk': false,
          'mix.noise': 3,
        },
        notes: {
          'vcf.freq':
            'the VCF (voltage-controlled filter) removes everything below the cutoff, including the pitched part. Lower it and the hat becomes a clanging cymbal or gong.',
          'vcf.reso': 'resonance, a small peak at the cutoff.',
          'vcf.keyTrk':
            'ENV is short for envelope. Neither the envelope nor the keys move the cutoff.',
          'mix.noise':
            'a little hiss under the square waves, softening the most obviously pitched moments.',
        },
        listen:
          'the clang reduced to a metallic sizzle. Sweep FREQ down to 6 to hear the cymbal body return.',
      },
      {
        title: 'Edge',
        module: 'fx',
        why: 'Overdrive with a bright TONE makes the hat denser and brighter.',
        set: {
          'od.drive': 3,
          'od.tone': 6.5,
          'od.level': 8,
        },
        notes: {
          'od.drive': 'light distortion to thicken the sizzle.',
          'od.tone': 'right of centre, thinning any remaining low end and adding bite.',
          'od.level': 'the overdrive’s output and the synth’s volume, at its default.',
        },
        listen: 'a fuller, crisper hat. Compare DRIVE at 1 and 3.',
      },
    ],
    context: {
      'lfo.rate':
        'In this sound the LFO is an audio-rate modulator, at about 700 Hz. Its speed sets how closely packed the clashing tones are. It does not follow the keyboard.',
      'lfo.shape':
        'Square makes the pitch jump between two values, which sounds like extra oscillators. Sine or triangle sweep it smoothly and sound more like a bell.',
      'att.2':
        'The modulation depth: how far the LFO throws the pitch of both oscillators. More is noisier and less pitched.',
      'osc2.tune':
        'The clash between the two oscillators. Clean intervals such as 0 or 2.92 sound more like a note; in-between settings sound more like metal.',
      'env1.d': 'The length of the hat. Short for closed, long for a cymbal.',
      'env1.r': 'How quickly the hat is choked when the key is released.',
      'vcf.freq':
        'How much of the pitched body is removed. Lower it and the hat becomes a clanging cymbal or gong.',
      'mix.noise':
        'A little hiss under the square waves, to soften the most obviously pitched moments.',
    },
    tweaks: [
      {
        id: 'env1.d',
        try: 'Shorten to 3.5 and set R to 3.5',
        hear: 'A closed hat with the same metallic colour.',
      },
      {
        id: 'env1.d',
        try: 'Lengthen to 8 with R at 7',
        hear: 'A long crash-cymbal wash.',
      },
      {
        id: 'lfo.rate',
        try: 'Sweep between 8 and 10',
        hear: 'The cluster of tones spreads out and tightens, from a trashy clang to a fine sizzle.',
      },
      {
        id: 'vcf.freq',
        try: 'Lower to 7',
        hear: 'The pitched body returns: a small, clanging cymbal or a struck bin lid.',
      },
    ],
  },
  {
    id: 'falling-tom',
    name: 'Falling Electronic Tom',
    ref: 'A round "doom" that falls in pitch as it rings, with a tick of noise for the stick: the Simmons SDS-V tom',
    artist: 'Simmons SDS-V',
    tags: ['perc', '80s', 'drums'],
    level: 2,
    blurb: 'Round "doom" whose pitch falls as it rings, with a short burst of noise for the stick.',
    how: 'The 80s electronic tom is a plain tone whose pitch bends downwards during the hit, plus a little noise at the front. The Neutron has no "envelope to pitch" knob, so Envelope 2 goes to pitch through Attenuator 1, and the ATT 1 knob sets how far the pitch falls. The same envelope also opens the filter, so the noise is only heard in the first instant. Different keys give high, middle and floor toms.',
    bpm: 112,
    riff: [
      [0, 62, 0.2],
      [0.5, 62, 0.2],
      [1, 57, 0.2],
      [1.5, 57, 0.2],
      [2, 52, 0.2],
      [2.75, 52, 0.2],
      [3, 48, 0.4],
    ],
    steps: [
      {
        title: 'A triangle wave',
        module: 'osc',
        why: 'An electronic tom is a plain tone whose pitch falls as it rings. Start with a triangle, nearly as pure as a sine but with a little more knock. OSC MIX −5 (OSC 1 only).',
        set: {
          'osc.mix': -5,
          'osc1.shape': 3,
          'osc1.range': '16',
          'osc1.tune': 0,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator. Fully left on the crossfade means only Oscillator 1 is heard.',
          'osc1.shape':
            'soft, with a few quiet harmonics. Towards sine is rounder; towards saw is buzzier and less drum-like.',
          'osc1.range':
            'an octave below 8’, where toms sit. Different keys will give high, middle and floor toms.',
          'osc1.tune': 'in tune with the keys.',
        },
        listen: 'a soft, steady hoot that holds while the key is down.',
      },
      {
        title: 'A drum-length note',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). A drum has no held part, so the note dies away on its own.',
        set: {
          'env1.a': 0,
          'env1.d': 6,
          'env1.s': 0,
          'env1.r': 5.8,
        },
        notes: {
          'env1.a': 'full level instantly, like a stick hit.',
          'env1.d': 'the length of the tom, about a third of a second.',
          'env1.s': 'nothing held, so it fades even with the key down.',
          'env1.r': 'a short tail if you let go early.',
        },
        listen: 'a short, level “boop”. It needs the pitch fall to sound like a tom.',
      },
      {
        title: 'Patch ENV 2 → ATT1 IN and ATT 1 → OSC 1+2',
        module: 'patch',
        why: 'The Neutron has no knob for envelope to pitch, so two cables build one. Envelope 2, a shape that runs once per note, bends the pitch. ENV 2 → ATT1 IN: replaces Attenuator 1’s usual input (Attenuator 2) with Envelope 2. ATT 1 → OSC 1+2: adds Attenuator 1’s output to both oscillators’ pitch.',
        set: {
          'att.1': 3.4,
          'env2.a': 0,
          'env2.d': 6.2,
          'env2.s': 0,
          'env2.r': 6,
        },
        notes: {
          'att.1':
            'how far the pitch falls, about 6 semitones. Around 2 is a natural drum; 5 and above is the exaggerated “pew” of disco toms.',
          'env2.d': 'the fall starts at once and takes about 400 ms.',
          'env2.r': 'the pitch always lands on the played note.',
        },
        cables: [
          ['j.env2', 'j.att1In'],
          ['j.att1', 'j.osc12In'],
        ],
        listen: 'each hit starting sharp and falling as it rings, the classic 80s “doom”.',
      },
      {
        title: 'Stick noise through a closing filter',
        module: 'filter',
        why: 'A burst of noise at the front adds the sound of the stick, and the filter hides it again almost at once.',
        set: {
          'mix.noise': 3.5,
          'vcf.mode': 'lp',
          'vcf.freq': 5.2,
          'vcf.reso': 2,
          'vcf.keyTrk': false,
          'vcf.envDepth': 5,
        },
        notes: {
          'mix.noise': 'white noise added into the filter, the stick sound.',
          'vcf.freq':
            'the VCF (voltage-controlled filter) rests low enough that the noise is hidden and the triangle is soft.',
          'vcf.keyTrk':
            'a little resonance; key tracking off, so the cutoff stays put across keys.',
          'vcf.envDepth':
            'ENV is short for envelope. Envelope 2 also opens the filter by about four octaves at the hit, so it now does two jobs: bending the pitch and letting the noise through for an instant.',
        },
        listen: 'a brief “tch” at the front that is gone by the time the tone rings.',
      },
      {
        title: 'Weight',
        module: 'fx',
        why: 'Overdrive rounds the triangle off and makes the tom louder without making it longer.',
        set: {
          'od.drive': 3.5,
          'od.tone': 4.5,
          'od.level': 8,
        },
        notes: {
          'od.drive':
            'moderate distortion. It squares the triangle slightly, giving more body and punch.',
          'od.tone': 'slightly left of centre, keeping the grit rounded.',
          'od.level': 'the overdrive’s output and so the synth’s volume, at its default.',
        },
        listen:
          'a fuller, punchier tom. Play three keys an octave apart to hear a high, middle and floor tom.',
      },
    ],
    context: {
      'att.1':
        'In this sound this is how far the pitch falls during each hit. Around 2 is a natural drum; 5 and above is the exaggerated "pew" of disco toms.',
      'env2.d':
        'How long the fall takes. Envelope 2 is doing two jobs here: it bends the pitch and it closes the filter.',
      'env1.d': 'The length of the tom.',
      'mix.noise': 'The stick sound at the front of the hit.',
      'vcf.envDepth':
        'How far the filter opens at the start. It sets how bright and how long the stick noise is.',
      'vcf.freq':
        'Where the filter rests once the hit has rung out. Low enough that the noise is hidden and the triangle’s tone is soft.',
      'osc1.shape':
        'Triangle for a soft tom. Towards sine is rounder; towards saw is buzzier and less drum-like.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Raise to 6',
        hear: 'The pitch falls by more than an octave: the swooping disco tom.',
      },
      {
        id: 'env2.d',
        try: 'Shorten to 4.5',
        hear: 'The fall happens in a flash and the tom becomes a tight, punchy knock.',
      },
      {
        id: 'mix.noise',
        try: 'Raise to 7',
        hear: 'Much more stick and rattle, halfway to a snare.',
      },
      {
        id: 'env1.d',
        try: 'Lengthen to 7.2 and set R to 7',
        hear: 'A long, booming floor tom.',
      },
    ],
  },
  {
    id: 'burst-clap',
    name: 'Noise Burst Hand Clap',
    ref: 'Three fast bursts of filtered noise and a short tail, which is how a Roland TR-808 claps',
    artist: 'Roland TR-808',
    tags: ['perc', 'electro', 'drums'],
    level: 3,
    blurb: 'Drum-machine clap: three very fast bursts of filtered noise and a short tail.',
    how: 'One burst of noise sounds like a snare, not a clap. A clap is several people hitting slightly apart, and drum machines copy that with a few bursts about 10 ms apart followed by a tail. Here white noise goes through a band-pass filter, and the square-wave LFO, at about 85 Hz, re-starts Envelope 1 on every cycle while the key is down. Each re-start is a burst; the release after the last one is the tail. How long you hold the key sets how many bursts there are, and the riff holds it for three.',
    bpm: 100,
    riff: [
      [1, 60, 0.055],
      [3, 60, 0.055],
      [4.5, 60, 0.055],
      [5, 60, 0.055],
    ],
    steps: [
      {
        title: 'Patch NOISE → VCF IN',
        module: 'patch',
        why: 'A clap starts with noise. One cable swaps the oscillators for white noise. NOISE → VCF IN: VCF IN is the audio input of the filter (VCF, voltage-controlled filter), normally the oscillator mix. This cable replaces it, so the oscillators go silent and the filter receives white noise at full strength. No knob sets the level on this path, and the NOISE knob no longer does anything.',
        set: {},
        cables: [['j.noise', 'j.vcfIn']],
        listen: 'a steady roar of hiss for as long as a key is held.',
      },
      {
        title: 'Band-pass around 1 kHz',
        module: 'filter',
        why: 'Band-pass turns the hiss into the mid-range “chh” of a clap.',
        set: {
          'vcf.mode': 'bp',
          'vcf.freq': 6.4,
          'vcf.reso': 3.5,
          'vcf.envDepth': 0,
          'vcf.keyTrk': false,
        },
        notes: {
          'vcf.mode':
            'press MODE until the middle lamp lights. It keeps a band around the cutoff and removes the rest.',
          'vcf.freq':
            'the pitch of the clap. Around 1 kHz is the usual place; higher is thinner and snappier.',
          'vcf.reso': 'resonance narrows the band and gives it a slight ring.',
          'vcf.keyTrk':
            'ENV is short for envelope. Neither the envelope nor the keys move the cutoff.',
        },
        listen: 'the roar narrowed to a papery, mid-range hiss.',
      },
      {
        title: 'A spike with a tail',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). Here it makes a sharp spike followed by a quieter tail.',
        set: {
          'env1.a': 0,
          'env1.d': 2,
          'env1.s': 2.5,
          'env1.r': 6.2,
        },
        notes: {
          'env1.a': 'instant start.',
          'env1.d':
            'very fast. It has to be shorter than the gap between bursts, or the bursts merge.',
          'env1.s': 'the level of the tail compared with the spikes.',
          'env1.r': 'the length of the tail after the last burst.',
        },
        listen:
          'a sharp crack that drops to a quieter hiss while held, then fades out on release. One burst sounds more like a snare than a clap.',
      },
      {
        title: 'A square LFO at about 85 Hz',
        module: 'lfo',
        why: 'A clap is several people hitting slightly apart. The LFO (low-frequency oscillator) will supply those repeated bursts, and needs a square shape to act as a gate.',
        set: {
          'lfo.shape': 3,
          'lfo.rate': 7.26,
          'lfo.keySync': true,
        },
        notes: {
          'lfo.shape': 'either high or low, so a gate input sees a clean on and off.',
          'lfo.rate':
            'one cycle lasts about 12 ms, the gap between bursts. Slower spreads them into a flam; faster blurs them into one hit.',
          'lfo.keySync':
            'restarts the LFO on each key press, so the first burst lands with the key.',
        },
        listen: 'no change yet. The LFO is not connected to the envelope.',
      },
      {
        title: 'Patch LFO → ATT1 IN, MIDI GATE → ATT1 CV, ATT 1 → E.GATE 1',
        module: 'patch',
        why: 'Three cables let the LFO re-start Envelope 1, but only while a key is held. Each re-start is a burst. ATT 1 → E.GATE 1: E.GATE 1 is Envelope 1’s trigger input. This replaces the keyboard gate, so Envelope 1 re-starts each time Attenuator 1’s output goes high. LFO → ATT1 IN: Attenuator 1 now carries the LFO, replacing its usual input. MIDI GATE → ATT1 CV: MIDI GATE is high while a key is held, and here it opens Attenuator 1, so pulses pass only while you hold.',
        set: {
          'att.1': 8,
        },
        notes: {
          'att.1':
            'must stay above about 5, since a gate input needs more than half level to fire.',
        },
        cables: [
          ['j.lfo', 'j.att1In'],
          ['j.midiGate', 'j.att1Cv'],
          ['j.att1', 'j.gate1'],
        ],
        listen:
          'a quick flurry of bursts, then the tail. How long you hold sets how many bursts; hold for about three.',
      },
      {
        title: 'A small room',
        module: 'fx',
        why: 'A tiny room and some overdrive finish the clap.',
        set: {
          'od.drive': 5.5,
          'od.tone': 5.5,
          'od.level': 9,
          'delay.time': 0,
          'delay.repeats': 3,
          'delay.mix': 2,
        },
        notes: {
          'od.level': 'overdrive thickens the bursts; LEVEL is raised above the default 8.',
          'delay.time':
            'the shortest delay time, so the echoes are close enough to sound like a room, not separate repeats.',
          'delay.mix': 'a few quiet repeats, like the slap of a small room.',
        },
        listen: 'a denser clap with a hint of space around it. Pull MIX to 0 to hear it dry.',
      },
    ],
    context: {
      'lfo.rate':
        'In this sound this is the gap between the bursts. At 7.26 (85 Hz) they are about 12 ms apart. Slower spreads them into a flam; faster blurs them into one hit.',
      'lfo.shape': 'Must be at or near square so the gate input sees a clean on and off.',
      'lfo.keySync': 'Starts the first burst exactly on the key press.',
      'att.1':
        'The level of the LFO pulses reaching E.GATE 1. Below about 5 they never pass half level and only silence is left.',
      'env1.d':
        'How quickly each burst drops away. It has to be shorter than the gap between bursts or they merge.',
      'env1.s': 'The level of the tail compared with the spikes.',
      'env1.r': 'The length of the tail after the last burst.',
      'vcf.freq':
        'The pitch of the clap. Around 1 kHz is the usual place; higher is thinner and snappier.',
      'delay.time':
        'At its minimum, so the echoes are close enough together to sound like a room and not like separate repeats.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Slow to 6.6',
        hear: 'The bursts move apart to about 25 ms and you can count them: more of a drum roll than a clap. The riff’s short key press now only fits two.',
      },
      {
        id: 'env1.r',
        try: 'Move between 5 and 7',
        hear: 'From a dry, tight clap to one with a long, washy tail.',
      },
      {
        id: 'vcf.freq',
        try: 'Raise to 7.2',
        hear: 'A thinner, brighter clap that cuts through more.',
      },
      {
        id: 'vcf.reso',
        try: 'Raise to 6.5',
        hear: 'The band narrows and the clap takes on a hollow, pitched "tock".',
      },
    ],
  },
  {
    id: 'two-tone-cowbell',
    name: 'Two-Tone Cowbell',
    ref: 'Two square waves a rough fifth apart make a short, hollow "tonk": the Roland TR-808 cowbell',
    artist: 'Roland TR-808',
    tags: ['perc', 'electro', 'drums'],
    level: 1,
    blurb: 'Short, hollow "tonk" made from two square waves a rough fifth apart.',
    how: 'The 808 cowbell is two square-wave oscillators at about 540 Hz and 800 Hz, put through a band-pass filter and given a short envelope. That interval is a little narrower than a true fifth, which is why it sounds like a bell and not like a chord. The Neutron has exactly the parts needed: two pulse oscillators, a band-pass mode and a fast envelope. No cables are required.',
    bpm: 116,
    riff: [
      [0, 73, 0.15],
      [0.75, 73, 0.15],
      [1.5, 73, 0.15],
      [2.5, 73, 0.15],
      [3, 73, 0.15],
      [3.5, 73, 0.15],
    ],
    steps: [
      {
        title: 'Two square waves, 6.8 semitones apart',
        module: 'osc',
        why: 'The 808 cowbell is two square waves a slightly flat fifth apart. That interval is why it sounds like a bell, not a chord.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 1,
          'osc1.width': 5,
          'osc1.range': '8',
          'osc1.tune': 0,
          'osc2.shape': 1,
          'osc2.width': 5,
          'osc2.range': '8',
          'osc2.tune': 2.83,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator. The centre of the crossfade gives both an equal share.',
          'osc2.width': 'pulse waves with the width centred, which are square waves.',
          'osc2.tune':
            'the same octave. The played key moves both tones together, so tune the cowbell from the keyboard first.',
          'osc1.tune':
            'a slightly flat fifth. On the C sharp an octave above middle C that gives about 550 Hz and 820 Hz. A true fifth sounds like a chord; further away is more like an agogo.',
        },
        listen: 'a harsh two-note buzz.',
      },
      {
        title: 'A short hit',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). A fast decay turns the two tones into a hit.',
        set: {
          'env1.a': 0,
          'env1.d': 4.8,
          'env1.s': 0,
          'env1.r': 4.8,
        },
        notes: {
          'env1.a': 'instant start.',
          'env1.d': 'the length of the hit, about an eighth of a second.',
          'env1.s': 'nothing held.',
          'env1.r': 'short, so long key presses do not ring on.',
        },
        listen: 'the buzz becoming a short “tonk”.',
      },
      {
        title: 'Band-pass at the upper tone',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is switched to band-pass and set near the upper tone. That leaves the hollow, boxy middle.',
        set: {
          'vcf.mode': 'bp',
          'vcf.freq': 6.1,
          'vcf.reso': 4.5,
          'vcf.keyTrk': false,
        },
        notes: {
          'vcf.mode':
            'press MODE until the middle lamp lights. It takes away the low thump and the fizzy top together.',
          'vcf.freq':
            'near the upper tone, the classic setting. Lower favours the lower tone and sounds duller.',
          'vcf.reso': 'resonance narrows the band and adds a little ring.',
          'vcf.keyTrk': 'key tracking off, so the band stays put across keys.',
        },
        listen: 'the tonk turning hollow and woody, like a real cowbell.',
      },
      {
        title: 'A harder strike',
        module: 'env',
        why: 'A very fast push on the filter gives each hit a brighter strike at the front.',
        set: {
          'vcf.envDepth': 2,
          'env2.a': 0,
          'env2.d': 3,
          'env2.s': 0,
          'env2.r': 3,
        },
        notes: {
          'vcf.envDepth':
            'ENV is short for envelope. Envelope 2 pushes the band upwards briefly. This sets how bright the strike is.',
          'env2.d': 'the push lasts only a few milliseconds.',
          'env2.r': 'it always falls straight back.',
        },
        listen:
          'a small “tk” at the start of each hit. Raise ENV DEPTH to 5 to exaggerate it, then set it back.',
      },
      {
        title: 'Crunch',
        module: 'fx',
        why: 'Overdrive after the filter squares the hit off and makes it louder.',
        set: {
          'od.drive': 4,
          'od.tone': 6,
          'od.level': 8,
        },
        notes: {
          'od.drive': 'moderate distortion. It squashes the hit so it sounds harder.',
          'od.tone': 'right of centre, thinning the low end and adding bite.',
          'od.level': 'the overdrive’s output and the synth’s volume, at its default.',
        },
        listen: 'a harder, more cutting cowbell. Compare DRIVE at 1 and 4.',
      },
    ],
    context: {
      'osc2.tune':
        'In this sound this is the interval that makes it a cowbell. 2.83 is 6.8 semitones. At 2.92 (a true fifth) it sounds like a chord; further away it sounds more like an agogo or a clang.',
      'osc1.tune':
        'Moves the lower tone. The played key moves both tones together, so tune the cowbell from the keyboard first.',
      'vcf.freq':
        'Where the band sits. Near the upper tone is the classic setting; lower favours the lower tone and sounds duller.',
      'vcf.reso': 'Narrows the band and adds ring.',
      'env1.d': 'The length of the hit.',
      'vcf.envDepth': 'The brightness of the strike at the very front.',
      'od.drive': 'Squashes the hit so it sounds harder.',
    },
    tweaks: [
      {
        id: 'osc2.tune',
        try: 'Sweep between 2 and 4',
        hear: 'The bell moves through sour, chord-like and clangy intervals. 2.83 is where it sounds most like the drum machine.',
      },
      {
        id: 'env1.d',
        try: 'Shorten to 3.6 and set R to 3.6',
        hear: 'A dry click, close to a clave or a rimshot.',
      },
      {
        id: 'vcf.reso',
        try: 'Raise to 7.5',
        hear: 'A more pitched, ringing bell.',
      },
      {
        id: 'vcf.mode',
        try: 'Press MODE for low-pass',
        hear: 'The low thump comes back and the hit sounds like a small tuned drum.',
      },
    ],
  },
  {
    id: 'boom-kick-bass',
    name: 'Long Boom Kick Bass',
    ref: 'A long, tuned sub boom that is kick and bass in one, the 808 kick under Miami bass and trap',
    artist: 'Roland TR-808',
    tags: ['perc', 'bass', 'trap'],
    level: 3,
    blurb:
      'Long, tuned sub boom that is a kick drum and a bass line in one. The oscillators are not used.',
    how: 'The 808 kick is not an oscillator: it is a filter-like circuit set just short of ringing on its own, struck by a short pulse so that it rings and dies away. The Neutron can do the same. With RESO just below the point where the filter whistles without stopping, a very short Envelope 2 patched into VCF IN strikes it once per key press. KEY TRK makes the ring follow the keyboard, so the boom plays in tune, and RESO sets how long it lasts.',
    bpm: 70,
    riff: [
      [0, 33, 0.9],
      [1.5, 33, 0.4],
      [2, 36, 0.9],
      [3, 31, 0.4],
      [3.5, 31, 0.4],
    ],
    steps: [
      {
        title: 'Set the filter just short of ringing',
        module: 'filter',
        why: 'The 808 kick is a filter-like circuit struck so that it rings and dies away. The VCF (voltage-controlled filter) can do the same when set just short of ringing on its own.',
        set: {
          'vcf.mode': 'lp',
          'vcf.reso': 9.2,
          'vcf.envDepth': 0,
        },
        notes: {
          'vcf.mode': 'the resonant peak does the work.',
          'vcf.reso':
            'resonance just below the point, about 9.3, where the filter whistles continuously. Here it only rings for a moment when something hits it. This knob is the length of the boom and is very sensitive.',
          'vcf.envDepth': 'ENV is short for envelope. Envelope 2 does not move the cutoff.',
        },
        listen: 'the oscillator with a sharp, whistling edge on top.',
      },
      {
        title: 'Patch ENV 2 → VCF IN',
        module: 'patch',
        why: 'A cable into the filter’s audio input silences the oscillators and strikes the filter with a single thump. ENV 2 → VCF IN: VCF IN is the filter’s audio input, normally the oscillators and noise; this cable replaces them. Envelope 2, as a short blip, strikes the filter once per key press.',
        set: {
          'env2.a': 0,
          'env2.d': 1.6,
          'env2.s': 0,
          'env2.r': 1.6,
        },
        notes: {
          'env2.d':
            'a blip of about 10 ms. There is no depth knob on this path: D sets how hard the filter is struck. Too long and it muffles the start.',
          'env2.r': 'the blip always ends at once.',
        },
        cables: [['j.env2', 'j.vcfIn']],
        listen: 'a short, high “pip” on each key.',
      },
      {
        title: 'Tune it and let it follow the keys',
        module: 'filter',
        why: 'Key tracking and a low cutoff make the pip into a tuned sub boom.',
        set: {
          'vcf.keyTrk': true,
          'vcf.freq': 4.46,
        },
        notes: {
          'vcf.keyTrk':
            'key tracking makes the ring follow the keyboard, so the boom can play a bass line. Off, every key gives the same drum.',
          'vcf.freq':
            'about 4.46 is concert pitch. FREQ is the tuning knob; any change transposes the boom.',
        },
        listen:
          'play low. The pip has become a deep boom that rings and dies away. Low notes ring for longer than high ones.',
      },
      {
        title: 'Keep the amplifier open long enough',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). The filter’s ring is the sound, so Envelope 1 only has to stay out of the way.',
        set: {
          'env1.a': 0,
          'env1.d': 8.2,
          'env1.s': 0,
          'env1.r': 6.5,
        },
        notes: {
          'env1.a': 'instant, so the strike is not softened.',
          'env1.s':
            'a two-second decay while the key is held, long enough for the boom to ring out.',
          'env1.r':
            'short key presses cut the boom off cleanly. This is how trap bass lines are phrased: the length of each key press is the length of each note.',
        },
        listen: 'short taps giving short booms and held keys letting them ring.',
      },
      {
        title: 'A knock at the front',
        module: 'env',
        why: 'A little envelope on the cutoff adds a knock that helps the kick cut through.',
        set: {
          'vcf.envDepth': 1.5,
        },
        notes: {
          'vcf.envDepth':
            'ENV is short for envelope. The same Envelope 2 blip now also pushes the cutoff, and so the pitch, up for the first few milliseconds. This is the size of the knock.',
        },
        listen:
          'a short click-like knock at the start of each boom. Raise ENV DEPTH to 4 to hear it grow into a zap, then set it back.',
      },
      {
        title: 'Overdrive for small speakers',
        module: 'fx',
        why: 'A pure sine this low is hard to hear on small speakers. Overdrive adds overtones above it.',
        set: {
          'od.drive': 5,
          'od.tone': 3.5,
          'od.level': 7,
        },
        notes: {
          'od.drive':
            'moderate distortion. It adds harmonics so the boom can be heard on phones and laptops, and evens out its level as it dies away.',
          'od.tone': 'left of centre, keeping the added overtones rounded rather than fizzy.',
          'od.level': 'the overdrive’s output and the synth’s volume, a little under the default.',
        },
        listen:
          'the boom sounding louder and more present, especially on small speakers. Compare DRIVE at 1 and 5.',
      },
    ],
    context: {
      'vcf.reso':
        'In this sound this is the length of the boom, and the knob is very sensitive here. At 9 it is a tight kick of under half a second; at 9.2 it rings for about a second; from about 9.3 the filter never stops and only Envelope 1 ends the note. Low notes ring for longer than high ones.',
      'vcf.freq': 'The tuning knob. 4.46 is concert pitch; any change transposes the boom.',
      'vcf.keyTrk':
        'Makes the boom follow the keys so it can play a bass line. Switch it off and every key gives the same drum.',
      'env2.d':
        'The length of the pulse that strikes the filter. Longer hits harder and adds a thump; too long and it muffles the start.',
      'vcf.envDepth': 'The size of the pitch knock at the front of each hit.',
      'env1.r':
        'How quickly the boom is cut off when you let go of a key. This is how trap bass lines are phrased: the length of each key press is the length of each note.',
      'od.drive':
        'Adds overtones so the boom can be heard on small speakers, and evens out its level as it dies away.',
    },
    tweaks: [
      {
        id: 'vcf.reso',
        try: 'Move in small steps between 8.8 and 9.25',
        hear: 'From a short, tight kick to a long boom that rings into the next note.',
      },
      {
        id: 'vcf.envDepth',
        try: 'Raise to 4',
        hear: 'A much bigger pitch drop at the front: closer to a techno kick or a zap.',
      },
      {
        id: 'od.drive',
        try: 'Push to 8',
        hear: 'The distorted, buzzing sub of modern trap.',
      },
      {
        id: 'porta.time',
        try: 'Raise to 3',
        hear: 'Each boom slides to its pitch from the previous note, because the keyboard signal that steers the filter is glided too.',
      },
    ],
  },
  {
    id: 'hollow-seq-bass',
    name: 'Hollow Sequencer Bass',
    ref: 'Firm, hollow eighth-note bass with the same pluck on every note, close to the sequenced line driving Eurythmics’ "Sweet Dreams"',
    artist: 'Eurythmics',
    tags: ['bass', 'synth-pop', '80s'],
    level: 1,
    blurb:
      'Firm, hollow bass for steady eighth-note lines, with the same quick pluck on every note.',
    how: 'The record is from 1983, long before the Neutron: its bass line came from early-80s analogue synths driven by a sequencer, so every note had the same length and the same filter pluck. To get close, Oscillator 1’s SHAPE sits halfway between pulse and saw, which is hollow and buzzy at once, and Oscillator 2 adds a square wave an octave below. Envelope 2 gives each note a quick pluck, and a slow LFO moves the pulse width slightly so repeated notes do not sound identical.',
    bpm: 125,
    riff: [
      [0, 48, 0.4],
      [0.5, 48, 0.4],
      [1, 60, 0.4],
      [1.5, 48, 0.4],
      [2, 55, 0.4],
      [2.5, 48, 0.4],
      [3, 58, 0.4],
      [3.5, 60, 0.4],
      [4, 44, 0.4],
      [4.5, 44, 0.4],
      [5, 56, 0.4],
      [5.5, 44, 0.4],
      [6, 51, 0.4],
      [6.5, 44, 0.4],
      [7, 55, 0.4],
      [7.5, 56, 0.4],
    ],
    steps: [
      {
        title: 'Half pulse, half saw, with a square below',
        module: 'osc',
        why: 'Oscillator 1 is set halfway between pulse and saw, hollow and buzzy at once, with a square an octave below.',
        set: {
          'osc.mix': -1.5,
          'osc1.shape': 1.5,
          'osc1.width': 5,
          'osc1.range': '16',
          'osc1.tune': 0,
          'osc2.shape': 1,
          'osc2.width': 5,
          'osc2.range': '32',
          'osc2.tune': 0,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator. A little left of centre on the crossfade keeps Oscillator 1 in front and the sub behind.',
          'osc1.shape':
            'the readout shows a 50% blend, with the hollow middle of a square and the buzz of a saw. Towards 1 is a purer square; towards 2 a plain saw.',
          'osc2.width': 'centred, so the pulse parts are square.',
          'osc2.range': 'Oscillator 2 is a sub-octave under Oscillator 1.',
          'osc2.tune': 'a plain square, exactly in tune.',
        },
        listen: 'a firm, hollow, buzzy bass.',
      },
      {
        title: 'Low-pass, part closed',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) makes the note round and dull, ready for the pluck.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 5,
          'vcf.reso': 3,
          'vcf.keyTrk': false,
        },
        notes: {
          'vcf.freq':
            'where the filter rests after each pluck. This is the knob to open slowly over a long build.',
          'vcf.reso': 'resonance, a little, giving the pluck some definition.',
          'vcf.keyTrk':
            'key tracking off, so low and high notes in the bass line stay equally dark.',
        },
        listen: 'a warm, rounded bass with the buzz tucked away.',
      },
      {
        title: 'The same pluck on every note',
        module: 'env',
        why: 'Envelope 2 gives every note the same quick pluck, the sequenced feel of the original.',
        set: {
          'vcf.envDepth': 4.2,
          'env2.a': 0,
          'env2.d': 5,
          'env2.s': 1.5,
          'env2.r': 3.5,
        },
        notes: {
          'vcf.envDepth':
            'ENV is short for envelope. Envelope 2 opens the filter by about three and a half octaves. This is how bright the front of each note is.',
          'env2.d': 'opens instantly, closes in about 150 ms. Short is tight and percussive.',
          'env2.r': 'settles low while held; closes quickly after.',
        },
        listen:
          'the “bow” at the front of each note. Play steady eighth notes and hear each one match.',
      },
      {
        title: 'Even, clipped notes',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). Even, clipped notes are a large part of the sequenced feel.',
        set: {
          'env1.a': 0,
          'env1.d': 5.5,
          'env1.s': 6,
          'env1.r': 3.2,
        },
        notes: {
          'env1.a': 'instant start.',
          'env1.s': 'a quarter-second dip to 60% while held.',
          'env1.r':
            'a very short release, so each note stops as soon as the key does and the notes stay separate.',
        },
        listen: 'clean gaps between notes. Raise R to 6 and the line blurs.',
      },
      {
        title: 'Slow pulse-width movement and some drive',
        module: 'mod',
        why: 'PWM (pulse-width modulation) moves the pulse width slowly, so repeated notes are never quite identical. Overdrive adds weight.',
        set: {
          'att.2': 3,
          'lfo.rate': 3.5,
          'lfo.shape': 1,
          'od.drive': 3.5,
          'od.tone': 4.5,
          'od.level': 7,
        },
        notes: {
          'att.2':
            'the Neutron has no knob marked PWM. Attenuator 2 carries the LFO (low-frequency oscillator) to both pulse-width inputs with no cable. It only acts on the pulse part of each tone.',
          'lfo.shape': 'the LFO as a triangle, about one slow, even sweep a second.',
          'od.level': 'moderate overdrive, slightly rounded, a touch below the default level.',
        },
        listen:
          'a subtle shift in colour from note to note, and more weight. Turn ATT 2 to 0 to hear the notes go static.',
      },
    ],
    context: {
      'osc1.shape':
        'In this sound the halfway position gives the hollow-but-buzzy tone. Towards 1 is a purer square; towards 2 is a plain saw bass.',
      'osc2.range': 'At 32’ Oscillator 2 is a sub-octave under Oscillator 1.',
      'osc.mix': 'The balance between the main tone and the sub-octave.',
      'vcf.freq':
        'Where the filter rests after each pluck. This is the knob to open slowly over a long build.',
      'vcf.envDepth': 'How bright the front of each note is.',
      'env2.d': 'How quickly each pluck closes. Short is tight and percussive.',
      'env1.r': 'Kept very short so the notes are separate.',
      'att.2':
        'Pulse-width modulation depth. It only acts on the pulse part of each oscillator’s tone.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Open slowly from 4.5 to 7 while the riff plays',
        hear: 'The line goes from a dull thump to a bright, buzzing sequence.',
      },
      {
        id: 'osc1.shape',
        try: 'Move between 1 and 2',
        hear: 'From a hollow square bass to a full saw bass, with every blend in between.',
      },
      {
        id: 'env2.d',
        try: 'Shorten to 3.8',
        hear: 'Each note becomes a click followed by a dull body: tighter and more mechanical.',
      },
      {
        id: 'osc.mix',
        try: 'Turn to 1.5',
        hear: 'The sub-octave takes over and the line gets heavier and less defined.',
      },
    ],
  },
  {
    id: 'resonant-sweep-growl',
    name: 'Resonant Sweep Growl',
    ref: 'One low note growling down from a bright snarl to a dark hum, the way Rush’s OB-X opens "Tom Sawyer"',
    artist: 'Rush',
    tags: ['bass', 'prog', '80s'],
    level: 1,
    blurb: 'One long low note that starts as a bright snarl and growls its way down to a dark hum.',
    how: 'The original was an Oberheim OB-X polysynth; here is how to get close on the Neutron. The growl is a resonant low-pass filter closing slowly. Resonance boosts a narrow band at the cutoff, and as Envelope 2 lets the cutoff fall over a couple of seconds, that band passes down through the harmonics of the note one after another. A saw and a pulse, slightly detuned, give it plenty of harmonics to pass through.',
    bpm: 76,
    riff: [
      [0, 40, 3.6],
      [4, 43, 1.8],
      [6, 38, 1.8],
    ],
    steps: [
      {
        title: 'A saw and a pulse, slightly apart',
        module: 'osc',
        why: 'A saw and a pulse, slightly apart, give the sweep plenty of harmonics to pass through.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 2,
          'osc1.range': '16',
          'osc1.tune': 0,
          'osc2.shape': 1,
          'osc2.width': 4,
          'osc2.range': '16',
          'osc2.tune': 0.06,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator. The centre of the crossfade gives both an equal share.',
          'osc1.shape': 'a sawtooth in the bass octave.',
          'osc2.width':
            'a slightly narrow pulse. Its harmonics differ from the saw’s, giving the resonant peak more to pick out.',
          'osc2.tune':
            'the same octave, a touch sharp, so the two beat slowly and the sweep never sounds quite the same twice.',
        },
        listen: 'a thick, buzzy low note with a slow beat.',
      },
      {
        title: 'Filter nearly shut, RESO high',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is nearly shut with high resonance, ready to sweep.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 3.6,
          'vcf.reso': 7,
          'vcf.keyTrk': false,
        },
        notes: {
          'vcf.freq':
            'where the sweep ends up. This low, only a dark hum is left. Any lower and the note almost disappears.',
          'vcf.reso':
            'resonance, a strong peak at the cutoff. This is the growl. Lower gives a plain darkening; near maximum the peak whistles.',
          'vcf.keyTrk': 'key tracking off, so the cutoff does not follow the keys.',
        },
        listen: 'a dark hum. The resonance shows once the cutoff moves.',
      },
      {
        title: 'A long, slow fall from Envelope 2',
        module: 'env',
        why: 'Envelope 2 opens the filter wide and lets it fall slowly, so the resonant peak steps down through the harmonics one after another.',
        set: {
          'vcf.envDepth': 7,
          'env2.a': 0,
          'env2.d': 8.3,
          'env2.s': 0,
          'env2.r': 6,
        },
        notes: {
          'vcf.envDepth':
            'ENV is short for envelope. The filter opens by more than five octaves at the start of the note. This is how bright the note starts.',
          'env2.a': 'the sweep starts wide open instantly.',
          'env2.d': 'how long the sweep takes, about two and a half seconds.',
          'env2.r': 'the filter always closes fully to the hum.',
        },
        listen:
          'hold a low note. It starts as a bright snarl and growls its way down to a dark hum.',
      },
      {
        title: 'Full, held loudness',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). Full sustain keeps the note loud for the whole sweep.',
        set: {
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 10,
          'env1.r': 5.8,
        },
        notes: {
          'env1.a': 'instant start.',
          'env1.s': 'full level while held, so the fading brightness is the only change.',
          'env1.r': 'about a fifth of a second to fade after release.',
        },
        listen: 'the note staying loud while the filter does all the moving.',
      },
      {
        title: 'Drive',
        module: 'fx',
        why: 'Overdrive after the filter exaggerates the resonant peak and turns the sweep into a snarl.',
        set: {
          'od.drive': 4.5,
          'od.tone': 5,
          'od.level': 6.5,
        },
        notes: {
          'od.drive': 'moderate distortion. The resonant peak barks as it moves.',
          'od.tone': 'centred.',
          'od.level': 'brought down to make up for the extra loudness of the drive.',
        },
        listen: 'a rougher, more aggressive sweep. Compare DRIVE at 1 and 4.5.',
      },
    ],
    context: {
      'vcf.reso':
        'In this sound this is the growl. Lower it and the sweep is a plain darkening; near maximum the peak whistles over the note.',
      'env2.d': 'How long the sweep takes. About 2.4 seconds here.',
      'vcf.envDepth': 'How bright the note starts.',
      'vcf.freq': 'Where the sweep ends up. Any lower and the note almost disappears at the end.',
      'osc2.tune':
        'A small detune, so the harmonics shift slowly and the sweep never sounds quite the same twice.',
      'osc2.width':
        'A slightly narrow pulse has a different set of harmonics from the saw, which gives the peak more to pick out.',
      'od.drive': 'Distortion after the filter makes the resonant peak bark.',
    },
    tweaks: [
      {
        id: 'env2.d',
        try: 'Move between 6.5 and 9',
        hear: 'From a quick "yow" of under a second to a sweep that takes most of four seconds.',
      },
      {
        id: 'vcf.reso',
        try: 'Lower to 3, then raise to 8.5',
        hear: 'First a plain darkening with no growl, then a sweep with a whistling, vocal peak.',
      },
      {
        id: 'env2.a',
        try: 'Raise to 8',
        hear: 'The filter now opens slowly before it closes: a rising and falling "wow".',
      },
      {
        id: 'od.drive',
        try: 'Push to 7.5',
        hear: 'A rougher, louder snarl with the peak squashed into the distortion.',
      },
    ],
  },
  {
    id: 'staccato-pulse-lead',
    name: 'Bright Staccato Pulse Lead',
    ref: 'A bright, nasal pulse lead with a short front that keeps fast riffs clean, made for a hook like a-ha’s "Take On Me"',
    artist: 'a-ha',
    tags: ['lead', 'synth-pop', '80s'],
    level: 1,
    blurb: 'Bright, bouncy lead with a short note shape, for fast riffs.',
    how: 'The record’s lead was made on mid-80s polyphonic synths, so this is a way to get close with one voice. The tone is a narrow pulse wave with a sawtooth beside it: thin, bright and a little nasal. Both envelopes fall quickly to a low level, so every note has a bright front and then gets out of the way, which is what lets a fast riff sound clean. A delay set to the eighth note fills the spaces.',
    bpm: 160,
    riff: [
      [0, 69, 0.2],
      [0.5, 69, 0.2],
      [1, 73, 0.2],
      [1.5, 76, 0.4],
      [2.5, 74, 0.2],
      [3, 73, 0.2],
      [3.5, 71, 0.4],
      [4.5, 69, 0.2],
      [5, 71, 0.2],
      [5.5, 73, 0.2],
      [6, 76, 0.4],
      [7, 78, 0.9],
    ],
    steps: [
      {
        title: 'A narrow pulse with a saw beside it',
        module: 'osc',
        why: 'A narrow pulse with a sawtooth beside it gives a thin, bright, slightly nasal lead.',
        set: {
          'osc.mix': -1,
          'osc1.shape': 1,
          'osc1.width': 3,
          'osc1.range': '8',
          'osc1.tune': 0,
          'osc2.shape': 2,
          'osc2.range': '8',
          'osc2.tune': 0.05,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator. Slightly left of centre on the crossfade favours the pulse; the saw adds body.',
          'osc1.width':
            'a pulse narrower than a square, thinner and more nasal. At 5 it is a hollow square; towards 1 very thin and reedy.',
          'osc1.range': 'normal playing octave, in tune.',
          'osc2.tune': 'a sawtooth a touch sharp, for slight movement.',
        },
        listen:
          'a bright, reedy buzz. Sweep Oscillator 1’s WIDTH between 1 and 5 to hear the character change.',
      },
      {
        title: 'A short note shape',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). Here each note has a bright front and then gets out of the way.',
        set: {
          'env1.a': 0,
          'env1.d': 5.2,
          'env1.s': 4,
          'env1.r': 4.5,
        },
        notes: {
          'env1.a': 'instant start.',
          'env1.d': 'how quickly each note drops back. This is what keeps a fast riff clean.',
          'env1.s': 'the level held notes settle to. Short notes are all attack.',
          'env1.r': 'a short release.',
        },
        listen: 'short notes punchy and held notes falling back after the first instant.',
      },
      {
        title: 'Bright filter with a small pluck',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) stays fairly bright, with a small pluck at each note.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 7,
          'vcf.reso': 2,
          'vcf.keyTrk': true,
          'vcf.envDepth': 3,
          'env2.a': 0,
          'env2.d': 4.5,
          'env2.s': 2,
          'env2.r': 4,
        },
        notes: {
          'vcf.freq': 'the resting brightness.',
          'vcf.reso': 'resonance, a touch.',
          'vcf.keyTrk': 'key tracking keeps the top of the riff as bright as the bottom.',
          'vcf.envDepth':
            'ENV is short for envelope. Envelope 2 opens the filter by about two and a half octaves.',
          'env2.s': 'the brightness lasts about 100 ms and settles low; R 41 ms closes it quickly.',
        },
        listen: 'a crisp, bright front on each note of a fast riff.',
      },
      {
        title: 'Delay on the eighth note',
        module: 'fx',
        why: 'An analogue delay set to the eighth note fills the spaces.',
        set: {
          'delay.time': 6.2,
          'delay.repeats': 3,
          'delay.mix': 2,
        },
        notes: {
          'delay.time': 'one eighth note at 160 bpm. Retune it by ear at a different tempo.',
          'delay.repeats': 'a few repeats.',
          'delay.mix': 'a quiet echo landing on the next eighth.',
        },
        listen: 'the riff sounding busier than you play it. Pull MIX to 0 to compare.',
      },
      {
        title: 'A little drive',
        module: 'fx',
        why: 'A little overdrive adds edge without making the lead heavy.',
        set: {
          'od.drive': 2.5,
          'od.tone': 6,
          'od.level': 7.5,
        },
        notes: {
          'od.drive': 'light distortion.',
          'od.tone': 'right of centre, thinning the low end and adding bite.',
          'od.level': 'the overdrive’s output and the synth’s volume, just under the default.',
        },
        listen: 'a brighter, slightly edgier lead that cuts through. Compare DRIVE at 1 and 2.5.',
      },
    ],
    context: {
      'osc1.width':
        'In this sound this is the character of the lead. At 3 it is thin and nasal; at 5 it is a hollow square; towards 1 it becomes very thin and reedy.',
      'osc.mix': 'The balance of pulse against saw. The saw adds body.',
      'env1.d': 'How quickly each note drops back. This is what keeps a fast riff clean.',
      'env1.s': 'The level that held notes settle to.',
      'vcf.envDepth': 'The brightness of the front of each note.',
      'vcf.keyTrk': 'Keeps high notes as bright as low ones.',
      'delay.time': 'One eighth note at 160 bpm. Retune it by ear if you change the tempo.',
    },
    tweaks: [
      {
        id: 'osc1.width',
        try: 'Sweep between 1.5 and 5',
        hear: 'From a thin, reedy buzz to a round, hollow square.',
      },
      {
        id: 'env1.s',
        try: 'Reduce to 0',
        hear: 'Every note becomes a pluck, closer to a harpsichord or a sequencer line.',
      },
      {
        id: 'att.2',
        try: 'Raise to 4 with LFO RATE at 4.5',
        hear: 'The pulse width starts to move and the lead thickens, as a chorus would make it.',
      },
      {
        id: 'delay.mix',
        try: 'Raise to 4',
        hear: 'The echoes become a second part answering the riff.',
      },
    ],
  },
  {
    id: 'growing-wobble-lead',
    name: 'Growing Wobble Lead',
    ref: 'Two sawtooths a fraction apart whose vibrato creeps in as each note holds: the woozy lead Tame Impala favour',
    artist: 'Tame Impala',
    tags: ['lead', 'psychedelic', '2010s'],
    level: 3,
    blurb:
      'Detuned, sliding lead whose notes start steady and begin to waver the longer you hold them.',
    how: 'Two sawtooths about a quarter of a semitone apart give the woozy, slightly sour tone. The waver is vibrato: the LFO reaches pitch through both attenuators and one cable. To keep short notes in tune, Attenuator 1 is also put under the control of Envelope 2, which has a slow attack. Vibrato therefore fades in over about half a second, and because Envelope 2 also drives ENV DEPTH, the note brightens as it starts to wobble.',
    bpm: 92,
    riff: [
      [0, 64, 1.9],
      [2, 67, 0.9],
      [3, 66, 0.9],
      [4, 62, 2.8],
      [7, 59, 0.9],
    ],
    steps: [
      {
        title: 'Two sawtooths, clearly detuned',
        module: 'osc',
        why: 'Two clearly detuned sawtooths give a woozy, slightly sour tone.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 2,
          'osc2.shape': 2,
          'osc1.range': '8',
          'osc2.range': '8',
          'osc1.tune': 0,
          'osc2.tune': 0.1,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator. The centre of the crossfade gives both an equal share.',
          'osc2.range': 'bright sawtooths in the lead octave.',
          'osc2.tune':
            'about a quarter of a semitone apart, more than you would use for a pad. With the knob at 0.03 it is a polite chorus; at 0.2 it is plainly out of tune.',
        },
        listen: 'fast beating between the two, which gives the sour, woozy edge.',
      },
      {
        title: 'Held notes that slide',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier), and portamento makes the notes slide.',
        set: {
          'env1.a': 1,
          'env1.d': 6,
          'env1.s': 8.5,
          'env1.r': 5.8,
          'porta.time': 1.6,
        },
        notes: {
          'env1.a': 'near-instant, just enough to take off a click.',
          'env1.s': 'held notes stay close to full level.',
          'env1.r': 'about a fifth of a second of fade.',
          'porta.time': 'portamento, so every note bends in from the last one.',
        },
        listen: 'legato phrases sliding from note to note.',
      },
      {
        title: 'A filter that opens as you hold',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) opens slowly as you hold a note: short notes stay mellow, long notes brighten.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 6.6,
          'vcf.reso': 2.5,
          'vcf.keyTrk': true,
          'vcf.envDepth': 2,
          'env2.a': 7.5,
          'env2.d': 5,
          'env2.s': 10,
          'env2.r': 5,
        },
        notes: {
          'vcf.freq': 'the resting, mellow tone.',
          'vcf.keyTrk': 'a little resonance; key tracking keeps high notes bright.',
          'vcf.envDepth':
            'ENV is short for envelope. How much a held note brightens as Envelope 2 rises, about an octave and a half.',
          'env2.a': 'nearly half a second to rise, so the brightness arrives late.',
          'env2.r': 'full sustain, so the filter stays open while held.',
        },
        listen: 'hold a note and it opens up after a moment. Play short notes and they stay dark.',
      },
      {
        title: 'Vibrato: patch ATT 1 → OSC 1+2',
        module: 'patch',
        why: 'Vibrato is the LFO (low-frequency oscillator), a slow wave you do not hear directly, moving pitch through both attenuators. ATT 1 → OSC 1+2: Attenuator 1’s input is normally Attenuator 2’s output, which carries the LFO, so the LFO passes through both. This cable adds it to both oscillators’ pitch.',
        set: {
          'att.2': 2.5,
          'att.1': 3.2,
          'lfo.rate': 4.8,
          'lfo.shape': 0,
          'lfo.keySync': false,
        },
        notes: {
          'att.1': 'both knobs set the depth, about half a semitone each way.',
          'lfo.shape': 'a smooth waver about five times a second.',
          'lfo.keySync': 'the LFO runs free.',
        },
        cables: [['j.att1', 'j.osc12In']],
        listen: 'a steady waver on every note, even short ones, all the time.',
      },
      {
        title: 'Patch ENV 2 → ATT1 CV',
        module: 'patch',
        why: 'This cable makes the vibrato grow over each note instead of being there all the time. ENV 2 → ATT1 CV: Attenuator 1 is voltage controlled. This replaces its usual control source (the ASSIGN output) with Envelope 2, so the vibrato is only as deep as Envelope 2 is high. The ATT 1 knob still sets the depth it grows to.',
        set: {},
        cables: [['j.env2', 'j.att1Cv']],
        listen:
          'each note starting steady, then the wobble and the brightness arriving together over the first half second. Short notes stay in tune. Envelope 2’s attack now sets how long both take.',
      },
      {
        title: 'Echo and a little dirt',
        module: 'fx',
        why: 'A medium delay smears the slides together, and some overdrive roughens the tone.',
        set: {
          'delay.time': 7,
          'delay.repeats': 4.5,
          'delay.mix': 3,
          'od.drive': 3,
          'od.tone': 4.5,
          'od.level': 7,
        },
        notes: {
          'delay.time': 'echoes about a quarter of a second behind.',
          'delay.repeats': 'how long the echoes of each slide hang around.',
          'delay.mix': 'echoes clearly present behind the lead.',
          'od.level': 'light, slightly rounded grit, with the level just under the default.',
        },
        listen: 'sliding phrases trailing into each other. Pull MIX to 0 to hear the dry lead.',
      },
    ],
    context: {
      'osc2.tune':
        'In this sound the wide detune is the sour, woozy part of the tone. At 0.03 it is a polite chorus; at 0.2 it is plainly out of tune.',
      'att.1':
        'The depth the vibrato grows to on a held note. Envelope 2 scales it from zero through ATT1 CV.',
      'att.2':
        'The level of the LFO going into Attenuator 1, so it is a second depth control for the same vibrato.',
      'env2.a': 'How long the wobble and the brightness take to arrive. About 440 ms here.',
      'vcf.envDepth': 'How much a held note brightens as Envelope 2 rises.',
      'lfo.rate': 'Vibrato speed, about 5 Hz.',
      'porta.time': 'The slide between notes.',
      'delay.repeats': 'How long the echoes of each slide hang around.',
    },
    tweaks: [
      {
        id: 'env2.a',
        try: 'Shorten to 3',
        hear: 'The wobble is there almost from the start of every note, and fast passages sound seasick.',
      },
      {
        id: 'att.1',
        try: 'Raise to 5.5',
        hear: 'Held notes swing by more than a semitone each way: badly warped tape.',
      },
      {
        id: 'lfo.rate',
        try: 'Slow to 3.6',
        hear: 'A slow, drunken drift of about 1 Hz instead of a vibrato.',
      },
      {
        id: 'osc2.tune',
        try: 'Move between 0.03 and 0.2',
        hear: 'From a gentle chorus to two oscillators that plainly disagree.',
      },
    ],
  },
  {
    id: 'chorus-strings',
    name: 'Chorused String Machine',
    ref: 'Thin, shimmering string-machine chords, the ARP Omni sound of Joy Division’s "Love Will Tear Us Apart"',
    artist: 'Joy Division',
    tags: ['strings', 'post-punk', '70s'],
    level: 2,
    blurb: 'Thin, shimmering synthetic strings that can play two notes at once.',
    how: 'The original was a 1970s string machine, an ARP Omni. String machines get their shimmer from a built-in chorus: a very short delay whose time is kept moving, so the delayed copy is always slightly out of tune with the dry sound. The Neutron’s delay can do that. TIME goes almost to its minimum, about 30 ms, MIX goes to half, and the LFO, turned right down by Attenuator 2, is patched into DELAY TIME. Two bright sawtooths with a soft attack supply the string tone, and PARAPHONIC gives two-note chords.',
    bpm: 70,
    riff: [
      [0, 57, 3.8],
      [0, 64, 3.8],
      [4, 55, 3.8],
      [4, 62, 3.8],
    ],
    steps: [
      {
        title: 'Two sawtooths, two notes',
        module: 'osc',
        why: 'Two bright sawtooths supply the string tone, and PARAPHONIC allows two-note chords.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 2,
          'osc2.shape': 2,
          'osc1.range': '8',
          'osc2.range': '8',
          'osc2.tune': 0.05,
          'osc.para': true,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator. The centre of the crossfade gives both an equal share.',
          'osc2.range': 'bright, buzzy tones in the same octave.',
          'osc2.tune': 'a touch sharp, for slow beating.',
          'osc.para':
            'hold two keys and each oscillator takes one. Both notes share one filter and one amplifier.',
        },
        listen: 'a bright, buzzy tone. Hold two keys to hear a two-note chord.',
      },
      {
        title: 'A bowed attack',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). A slow attack copies the start of a bowed note.',
        set: {
          'env1.a': 7,
          'env1.d': 6,
          'env1.s': 9,
          'env1.r': 6.8,
        },
        notes: {
          'env1.a': 'the bowed fade-in. Shorter is more like an organ; longer is more like a pad.',
          'env1.s': 'held chords stay near full level.',
          'env1.r': 'just under half a second of fade, so chords overlap a little.',
        },
        listen: 'chords swelling in and trailing into each other.',
      },
      {
        title: 'Bright and thin',
        module: 'filter',
        why: 'String machines have very little low end. The filter keeps things bright, and the overdrive’s TONE thins the bass.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 7.3,
          'vcf.reso': 1,
          'vcf.keyTrk': true,
          'vcf.envDepth': 0,
          'od.drive': 1.5,
          'od.tone': 7,
          'od.level': 8,
        },
        notes: {
          'vcf.freq': 'the VCF (voltage-controlled filter) is fairly open.',
          'vcf.keyTrk': 'barely any resonance; key tracking keeps high notes bright.',
          'vcf.envDepth': 'ENV is short for envelope. The envelope does not move the filter.',
          'od.level': 'little distortion; TONE well right of centre removes low end.',
        },
        listen: 'a thinner, brighter tone, closer to a string machine than a synth.',
      },
      {
        title: 'A 30 ms delay at half mix',
        module: 'fx',
        why: 'A very short delay at half mix is the first half of a chorus.',
        set: {
          'delay.time': 0.6,
          'delay.repeats': 1.5,
          'delay.mix': 5,
        },
        notes: {
          'delay.time':
            'so short you do not hear an echo. The delayed copy blends with the dry sound and makes it slightly hollow.',
          'delay.repeats': 'kept low, so the short delay does not ring like a metal pipe.',
          'delay.mix': 'dry and delayed sounds equal, which gives the strongest chorus.',
        },
        listen:
          'a slightly hollow, thicker tone. It is static until the next step moves the delay time.',
      },
      {
        title: 'Chorus: patch ATT 2 → DELAY TIME',
        module: 'patch',
        why: 'Moving the delay time bends the pitch of the delayed copy, and mixed with the dry sound that is a chorus. The LFO (low-frequency oscillator) moves it. ATT 2 → DELAY TIME: Attenuator 2 carries the LFO. This cable adds it to the TIME knob. It also feeds pulse width, which does nothing on sawtooths.',
        set: {
          'att.2': 2,
          'lfo.rate': 3.2,
          'lfo.shape': 1,
        },
        notes: {
          'att.2':
            'the chorus depth. The delay time moves about 2 ms either side, bending the copy by about a tenth of a semitone.',
          'lfo.shape':
            'the LFO as a triangle, a slow, even movement. Under 1 Hz is a slow ensemble effect; 5 Hz and above is more of a vibrato.',
        },
        cables: [['j.att2', 'j.delayTime']],
        listen: 'a slow shimmer on held chords. Turn ATT 2 to 0 and back to hear it.',
      },
    ],
    context: {
      'att.2':
        'In this sound this is the chorus depth: how far the LFO moves the delay time. It also feeds pulse width, which does nothing on sawtooths.',
      'lfo.rate':
        'The speed of the shimmer. Under 1 Hz is a slow ensemble effect; 5 Hz and above is more of a vibrato.',
      'delay.time': 'Kept very short so the delay is heard as thickening and not as an echo.',
      'delay.mix': 'At 5 the dry and delayed sounds are equal, which gives the strongest chorus.',
      'delay.repeats': 'Low, so the short delay does not ring like a metal pipe.',
      'env1.a': 'The bowed fade-in. Shorter is more like an organ; longer is more like a pad.',
      'od.tone': 'Right of centre removes low end, as a string machine has.',
      'osc.para': 'Lets two held keys sound as two notes. They share one filter and one amplifier.',
    },
    tweaks: [
      {
        id: 'att.2',
        try: 'Turn down to 0, then back to 2',
        hear: 'Without the moving delay time the sound is static and slightly hollow. The shimmer is all from this one cable.',
      },
      {
        id: 'att.2',
        try: 'Raise to 4.5',
        hear: 'The delayed copy goes plainly out of tune: a seasick, detuned ensemble.',
      },
      {
        id: 'delay.repeats',
        try: 'Raise to 7',
        hear: 'The short delay starts to ring, like playing inside a metal pipe, and the LFO makes that ring waver.',
      },
      {
        id: 'vcf.freq',
        try: 'Lower to 6',
        hear: 'Darker, more distant strings.',
      },
    ],
  },
  {
    id: 'slowing-zaps',
    name: 'Slowing Laser Zaps',
    ref: 'Falling, resonant "pews" that slow from a blur to single shots, like the zaps in Jean-Michel Jarre’s "Oxygène"',
    artist: 'Jean-Michel Jarre',
    tags: ['fx', 'sci-fi', '70s'],
    level: 2,
    blurb:
      'Hold a key for a volley of falling "pew" sounds that starts as a blur and slows to single shots.',
    how: 'Effects like these were made on the patchable synths of the 1970s; here is one way to get close on the Neutron. Each zap is a resonant filter swept quickly downwards. The LFO, set to a reverse sawtooth, is already wired to the cutoff through MOD DEPTH, so every LFO cycle is one zap. The volley slows down because Envelope 2 is patched into LFO RATE: at the start of the note it pushes the LFO 16 times faster, and as it decays the zaps spread out.',
    bpm: 60,
    riff: [
      [0, 48, 2.4],
      [3, 48, 0.5],
    ],
    steps: [
      {
        title: 'A low pulse as raw material',
        module: 'osc',
        why: 'A plain low pulse gives the filter plenty of harmonics to pick out. OSC MIX −5 (OSC 1 only).',
        set: {
          'osc.mix': -5,
          'osc1.shape': 1,
          'osc1.width': 5,
          'osc1.range': '32',
          'osc1.tune': 0,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator. Fully left on the crossfade means only Oscillator 1 is heard.',
          'osc1.width': 'a pulse with the width centred, a square wave.',
          'osc1.range': 'the lowest octave, a deep buzz with closely packed harmonics.',
          'osc1.tune': 'in tune with the keys.',
        },
        listen: 'a plain, low, hollow buzz.',
      },
      {
        title: 'Filter almost whistling',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is set almost at the point where it sings on its own.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 6,
          'vcf.reso': 9,
          'vcf.envDepth': 0,
          'vcf.keyTrk': false,
        },
        notes: {
          'vcf.freq': 'the centre of each sweep to come.',
          'vcf.reso':
            'resonance close to about 9.3, where the filter whistles by itself. This is how pure the zap is: lower gives more of the buzzing oscillator and less whistle.',
          'vcf.keyTrk':
            'ENV is short for envelope. Neither the envelope nor the keys move the cutoff.',
        },
        listen: 'the buzz with a strong, ringing peak at about 800 Hz.',
      },
      {
        title: 'A falling ramp from the LFO',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator), a repeating wave you do not hear directly, is already wired to the cutoff. With a falling ramp, every cycle is one zap.',
        set: {
          'vcf.modDepth': 6,
          'lfo.shape': 4,
          'lfo.rate': 4.2,
          'lfo.keySync': true,
        },
        notes: {
          'vcf.modDepth': 'how far each zap sweeps, about three octaves either side of FREQ.',
          'lfo.shape':
            'jumps up and ramps down, giving falling zaps. A saw gives rising ones; triangle a siren.',
          'lfo.rate': 'about two and a half zaps a second.',
          'lfo.keySync': 'each note starts at the top of a sweep.',
        },
        listen: 'a steady “pew, pew, pew” while the key is held.',
      },
      {
        title: 'Patch ENV 2 → LFO RATE',
        module: 'patch',
        why: 'One cable makes the volley start fast and slow down. ENV 2 → LFO RATE: Envelope 2, a shape that runs once per note, is added to the RATE knob. At full height it raises the LFO by four octaves, from 2.5 Hz to about 40 Hz. S 0%: the zaps always settle to the RATE knob’s speed. Raise it and a held note stays fast.',
        set: {
          'env2.a': 0,
          'env2.d': 7.6,
          'env2.s': 0,
          'env2.r': 5,
        },
        notes: {
          'env2.d':
            'starts at full and falls over about a second and a half. There is no depth knob on this path, so D sets how long the slowing takes.',
          'env2.r': 'quick reset after release.',
        },
        cables: [['j.env2', 'j.lfoRate']],
        listen: 'each note starting as a blur of zaps that slows to single shots.',
      },
      {
        title: 'Hold it open and add echo',
        module: 'fx',
        why: 'Full sustain keeps the volley going, and a delay scatters the zaps.',
        set: {
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 10,
          'env1.r': 5,
          'od.drive': 2,
          'od.level': 6,
          'delay.time': 6.5,
          'delay.repeats': 5.5,
          'delay.mix': 3.5,
        },
        notes: {
          'env1.r':
            'Envelope 1 sets loudness through the VCA (voltage-controlled amplifier). Full level for as long as the key is held.',
          'od.level': 'a touch of grit, with the level lowered.',
          'delay.mix':
            'echoes with plenty of repeats, well mixed in. REPEATS sets how long they carry on.',
        },
        listen: 'a spray of zaps with echoes between them, thinning out as the volley slows.',
      },
    ],
    context: {
      'lfo.rate':
        'In this sound this is the speed the zaps slow down to. Envelope 2 adds up to four octaves on top of it at the start of each note.',
      'lfo.shape':
        'Reverse saw gives falling zaps. Saw (2) gives rising ones; triangle gives a siren.',
      'vcf.modDepth': 'How far each zap sweeps. At 6 it is three octaves either side of FREQ.',
      'vcf.reso':
        'How pure the zap is. Lower it and you hear more of the buzzing oscillator and less of the whistle.',
      'vcf.freq': 'The centre of each sweep.',
      'env2.d': 'How long the volley takes to slow down.',
      'env2.s':
        'At zero the zaps always settle to the RATE knob’s speed. Raise it and a held note stays fast.',
      'delay.repeats': 'How long the echoes of the zaps carry on.',
    },
    tweaks: [
      {
        id: 'lfo.shape',
        try: 'Turn to 2 (saw)',
        hear: 'The zaps rise instead of fall: "whup, whup, whup".',
      },
      {
        id: 'env2.d',
        try: 'Shorten to 5.5',
        hear: 'A brief rattle at the start of the note, then steady shots.',
      },
      {
        id: 'env2.a',
        try: 'Raise to 8 and set S to 10',
        hear: 'The reverse effect: slow single shots that speed up into a blur while the key is held.',
      },
      {
        id: 'vcf.reso',
        try: 'Push to 10',
        hear: 'The filter sings on its own and each zap is a pure falling whistle over the buzz.',
      },
    ],
  },
  {
    id: 'organ-filter-chop',
    name: 'Chopped Organ Filter',
    ref: 'Held organ chords chopped by a square-wave filter, the VCS3 pulse under The Who’s "Won’t Get Fooled Again"',
    artist: 'The Who',
    tags: ['keys', 'rock', '70s'],
    level: 1,
    blurb: 'Held organ-like chords that a square-wave LFO chops into a steady rhythm.',
    how: 'The original was a home organ played through the filter of an EMS VCS3 synthesiser, with the synth’s LFO opening and shutting the filter in a steady rhythm under the held chords. On the Neutron a square pulse and a triangle make a plain organ-like tone, PARAPHONIC allows two-note chords, and the LFO is already wired to the filter through MOD DEPTH. A square LFO shape makes the filter jump between open and nearly shut with nothing in between.',
    bpm: 136,
    riff: [
      [0, 57, 1.9],
      [0, 64, 1.9],
      [2, 57, 1.9],
      [2, 65, 1.9],
      [4, 55, 1.9],
      [4, 62, 1.9],
      [6, 55, 1.9],
      [6, 64, 1.9],
    ],
    steps: [
      {
        title: 'A plain organ tone, two notes',
        module: 'osc',
        why: 'A square pulse and a soft triangle-sine make a plain organ-like tone, with two notes available.',
        set: {
          'osc.mix': -0.5,
          'osc1.shape': 1,
          'osc1.width': 5,
          'osc1.range': '8',
          'osc2.shape': 3.5,
          'osc2.range': '8',
          'osc2.tune': 0,
          'osc.para': true,
        },
        notes: {
          'osc.mix':
            'OSC is short for oscillator. Just left of centre on the crossfade, favouring the square slightly.',
          'osc1.width': 'a square wave, hollow like a drawbar organ.',
          'osc2.shape': 'between triangle and sine, a softer second voice.',
          'osc2.tune': 'the same octave, in tune.',
          'osc.para':
            'hold two keys and each oscillator takes one note. Both share one filter and one amplifier.',
        },
        listen: 'a hollow, organ-like tone. Hold two keys for a chord.',
      },
      {
        title: 'On and off like an organ key',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). Like an organ key, the note is simply on while the key is down.',
        set: {
          'env1.a': 1,
          'env1.d': 5,
          'env1.s': 10,
          'env1.r': 3.5,
        },
        notes: {
          'env1.a': 'near-instant, just enough to avoid a click.',
          'env1.s': 'full sustain, so there is no dip.',
          'env1.r': 'stops almost at once on release.',
        },
        listen: 'chords starting and stopping cleanly with no shape of their own.',
      },
      {
        title: 'Resonant low-pass at the halfway point',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is set to the middle of the chop, not the bottom: the LFO will push the cutoff above and below it.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 5.4,
          'vcf.reso': 4.5,
          'vcf.keyTrk': false,
          'vcf.envDepth': 0,
        },
        notes: {
          'vcf.freq':
            'the halfway point between open and shut. Raise it and the shut half lets more through.',
          'vcf.reso': 'resonance adds a nasal peak to the open half of each chop.',
          'vcf.envDepth':
            'ENV is short for envelope. Neither the keys nor the envelope move the cutoff; the LFO will.',
        },
        listen: 'a darker, slightly nasal organ.',
      },
      {
        title: 'A square LFO on the filter',
        module: 'mod',
        why: 'No cable needed: the LFO (low-frequency oscillator), a repeating wave you do not hear directly, already reaches the cutoff through MOD DEPTH. A square shape chops the filter open and shut.',
        set: {
          'vcf.modDepth': 5,
          'lfo.shape': 3,
          'lfo.rate': 4.71,
          'lfo.keySync': true,
        },
        notes: {
          'vcf.modDepth':
            'the cutoff jumps about two and a half octaves each way, to about 2.9 kHz when the LFO is high and 90 Hz when low.',
          'lfo.shape':
            'a hard chop with nothing in between. Towards saw ramps open; sine gives a smooth wobble.',
          'lfo.rate': 'one open-and-shut cycle per eighth note at 136 bpm.',
          'lfo.keySync':
            'each chord starts on the open half. Off, the chop runs free under your playing, as on the record.',
        },
        listen: 'held chords chopped into a steady rhythm.',
      },
      {
        title: 'Echo and a little drive',
        module: 'fx',
        why: 'An echo fills the gaps and a little drive adds the grit of an overloaded organ amplifier.',
        set: {
          'delay.time': 7.97,
          'delay.repeats': 3,
          'delay.mix': 2,
          'od.drive': 3.5,
          'od.tone': 5.5,
          'od.level': 7,
        },
        notes: {
          'delay.time':
            'a dotted eighth at 136 bpm, so quiet copies of the chops land in the gaps.',
          'delay.mix': 'a few quiet repeats.',
          'od.level': 'moderate, slightly bright grit, with the level just under the default.',
        },
        listen: 'a busier, grittier rhythm. Pull MIX to 0 to hear the bare chop.',
      },
    ],
    context: {
      'lfo.rate':
        'In this sound this is the rhythm of the chop. At 136 bpm: 4.11 is quarter notes, 4.71 is eighth notes, 5.31 is sixteenths.',
      'lfo.shape':
        'Square gives a hard chop. Turn towards saw (2) for a chop that ramps open, or to sine (0) for a smooth wobble.',
      'lfo.keySync':
        'Starts the rhythm again on each chord. Switch it off and the chop runs free under your playing, as it did on the record.',
      'vcf.modDepth': 'How far apart the open and shut settings are.',
      'vcf.freq':
        'The halfway point between open and shut. Raise it and the shut half lets more through.',
      'vcf.reso': 'Adds a nasal peak to the open half of each chop.',
      'osc.para': 'Lets two held keys sound as two notes, one per oscillator.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Switch between 4.71 and 5.31',
        hear: 'Eighth-note and sixteenth-note chopping.',
      },
      {
        id: 'lfo.shape',
        try: 'Turn to 2.5, between saw and square',
        hear: 'Each chop gains a short upward sweep as it opens, which sounds more like a picked note.',
      },
      {
        id: 'vcf.freq',
        try: 'Sweep between 4.5 and 7 while chords are held',
        hear: 'The shut half goes from near silence to a muted organ, so the chop becomes less severe.',
      },
      {
        id: 'vcf.mode',
        try: 'Press MODE for band-pass',
        hear: 'A thinner chop that alternates between a bright band and a low murmur.',
      },
    ],
  },
  {
    id: 'fast-filter-seq',
    name: 'Fast Looping Filter Sequence',
    ref: 'Eight quick notes looping while the filter slowly opens and closes, as the Synthi raced through Pink Floyd’s "On the Run"',
    artist: 'Pink Floyd',
    tags: ['seq', 'prog', '70s'],
    level: 1,
    blurb:
      'Eight quick notes round and round, with the filter slowly opening and closing over the loop.',
    how: 'The original was an EMS Synthi AKS playing an eight-note loop from its built-in sequencer at high speed while the filter was turned by hand. The Neutron has no sequencer, so the riff (or your own sequencer) plays the notes and the synth supplies the tone: a sawtooth through a resonant low-pass filter with a very short pluck on each note. A slow LFO, already wired to the filter through MOD DEPTH, stands in for the hand on the filter knob.',
    bpm: 165,
    riff: [
      [0, 45, 0.2],
      [0.25, 52, 0.2],
      [0.5, 50, 0.2],
      [0.75, 45, 0.2],
      [1, 55, 0.2],
      [1.25, 52, 0.2],
      [1.5, 57, 0.2],
      [1.75, 50, 0.2],
      [2, 45, 0.2],
      [2.25, 52, 0.2],
      [2.5, 50, 0.2],
      [2.75, 45, 0.2],
      [3, 55, 0.2],
      [3.25, 52, 0.2],
      [3.5, 57, 0.2],
      [3.75, 50, 0.2],
    ],
    steps: [
      {
        title: 'One sawtooth',
        module: 'osc',
        why: 'Everything starts from one bright oscillator. The notes in this loop go by at about eleven a second, so a single, simple source keeps each one clear instead of a thick blur.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 2,
          'osc1.range': '8',
          'osc1.tune': 0,
        },
        notes: {
          'osc.mix':
            'a crossfader between the two oscillators. Fully left is Oscillator 1 only; turn right and Oscillator 2 fades in as 1 fades out.',
          'osc1.shape':
            'SHAPE morphs through five waves. The sawtooth carries every harmonic, the buzziest raw material, and plenty for the filter to work on later.',
          'osc1.tune':
            'the octave in organ-pipe feet (8’ is the highest of the three) and exactly in tune.',
        },
        listen:
          'a plain, buzzy tone. Play the riff now and the notes blur into each other, which the next step fixes.',
      },
      {
        title: 'Very short notes',
        module: 'amp',
        why: 'Envelope 1 shapes the loudness of each note (it is wired to the VCA, the voltage-controlled amplifier). Here it turns every note into a short blip, so the fast loop stays separate and rhythmic.',
        set: {
          'env1.a': 0,
          'env1.d': 4.6,
          'env1.s': 0,
          'env1.r': 4,
        },
        notes: {
          'env1.a': 'full volume at once, so each note lands right on time.',
          'env1.s':
            'with no sustain the note fades to silence over about a tenth of a second even while the key is held. Longer decay and the notes start to overlap.',
          'env1.r':
            'a short fade after the key comes up, so nothing hangs over into the next note.',
        },
        listen:
          'the riff turning from a smear into a string of separate ticks. Turn D up towards 6 and hear the notes run into each other.',
      },
      {
        title: 'Resonant filter with a tiny pluck',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) takes brightness away. In low-pass it keeps what is below the cutoff and trims what is above. Envelope 2, the filter envelope, gives each note a quick flick of brightness.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 5.4,
          'vcf.reso': 5.5,
          'vcf.keyTrk': false,
          'vcf.envDepth': 3,
          'env2.a': 0,
          'env2.d': 3.8,
          'env2.s': 0,
          'env2.r': 3.8,
        },
        notes: {
          'vcf.freq':
            'the resting point is quite dark, so most of the buzz is gone between flicks.',
          'vcf.reso':
            'resonance, a boost right at the cutoff. Above half it gives the notes a rubbery, vocal ring; higher gets more whistly.',
          'vcf.keyTrk': 'the cutoff stays put whatever note you play.',
          'vcf.envDepth': 'how far Envelope 2 pushes the cutoff up, about two and a half octaves.',
          'env2.r': 'an instant, very short flick that falls straight back.',
        },
        listen:
          'a “tik” at the front of each note, then a rounder, rubbery body. Sweep Envelope 2’s D to lengthen or shorten the tik.',
      },
      {
        title: 'A slow LFO turns the filter for you',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator) is a slow wave that moves other settings instead of being heard. It stands in for the hand turning the filter knob on the original.',
        set: {
          'vcf.modDepth': 4,
          'lfo.rate': 1.9,
          'lfo.shape': 1,
          'lfo.keySync': false,
        },
        notes: {
          'vcf.modDepth':
            'how far the LFO moves the cutoff. With nothing patched the LFO is already wired here, so no cable is needed. At 4 it swings about two octaves either way around 520 Hz.',
          'lfo.rate':
            'one open-and-close every five and a half seconds or so. Faster and it becomes a wobble; slower and the loop changes almost too gradually to notice.',
          'lfo.shape': 'an even rise and fall, so the sweep has no sudden jumps.',
          'lfo.keySync':
            'the LFO runs free and does not restart on each note, so the sweep drifts across the loop rather than lining up with it.',
        },
        listen:
          'the loop going from muffled to bright and back on its own. Turn MOD DEPTH to 0 and ride FREQ by hand to play the sweep yourself.',
      },
      {
        title: 'Hiss and drive',
        module: 'fx',
        why: 'The last touches add air and bite. The noise gives a breathy layer, and the overdrive stops the resonance sounding thin and polite.',
        set: {
          'mix.noise': 2,
          'od.drive': 3.5,
          'od.tone': 5.5,
          'od.level': 7,
        },
        notes: {
          'mix.noise':
            'white noise mixed in before the filter. Because it passes through the filter too, it gets louder as the sweep opens, a little like a hi-hat fading in and out.',
          'od.drive':
            'the overdrive sits after the filter. A moderate amount adds grit and bite to the resonant peak; more gets fuzzier.',
          'od.tone': 'just right of centre, a little brighter. Left would round it off.',
          'od.level':
            'the overdrive’s output, which every sound passes through. Down a touch to allow for the extra drive.',
        },
        listen:
          'a soft hiss on every note that swells as the sweep opens. Turn NOISE back to 0 to compare.',
      },
    ],
    context: {
      'vcf.freq':
        'In this sound this is the centre of the slow sweep. Turn MOD DEPTH to zero and ride this knob by hand to play it as the record was made.',
      'vcf.modDepth': 'How far the slow LFO moves the filter.',
      'lfo.rate':
        'The length of one open-and-close cycle, about five and a half seconds here. It runs free, so the sweep does not line up with the loop.',
      'vcf.reso':
        'The rubbery, vocal quality of each note. Higher is more whistly as the sweep passes through.',
      'env2.d': 'The length of the "tik" at the front of each note.',
      'env1.d': 'The length of each note. Much longer and the notes run into each other.',
      'mix.noise':
        'A breathy layer that follows the filter, a little like a hi-hat that fades in and out.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Set MOD DEPTH to 0 and sweep FREQ between 4 and 7.5 by hand',
        hear: 'The same rise and fall, under your control and in time with the music if you want it to be.',
      },
      {
        id: 'vcf.reso',
        try: 'Raise to 8',
        hear: 'A whistling peak travels up and down through the loop.',
      },
      {
        id: 'vcf.mode',
        try: 'Press MODE for high-pass',
        hear: 'The sweep now thins the loop out and fills it in again, instead of dulling and brightening it.',
      },
      {
        id: 'mix.noise',
        try: 'Raise to 5',
        hear: 'The breathy tick becomes a steady noise pulse riding on top of the notes.',
      },
    ],
  },
  {
    id: 'random-rate-solo',
    name: 'Random-Speed Wobble Solo',
    ref: 'An unruly solo whose pitch and filter shake at random speeds, like Eno’s VCS3 break on Roxy Music’s "Editions of You"',
    artist: 'Roxy Music',
    tags: ['lead', 'art rock', 'glam', 'experimental', 'british', '70s'],
    level: 3,
    blurb:
      'Unruly solo voice whose pitch and filter shake at a speed that keeps changing at random.',
    how: 'Eno’s solos with Roxy Music were played on an EMS VCS3, a small patchable synth, with the modulation pushed until the pitch was barely under control. Here the LFO shakes the pitch through Attenuator 2 and the filter through MOD DEPTH. The unstable part comes from one more cable: the sample-and-hold’s random steps go into LFO RATE, so several times a second the LFO jumps to a new speed, anywhere from a slow lurch to a buzz. Overdrive and a short echo roughen it up.',
    bpm: 140,
    riff: [
      [0, 69, 1.4],
      [1.5, 76, 0.4],
      [2, 74, 1.9],
      [4, 81, 0.9],
      [5, 79, 0.4],
      [5.5, 72, 2.3],
    ],
    steps: [
      {
        title: 'A raw pulse-and-saw tone',
        module: 'osc',
        why: 'The raw voice for a solo that has to cut through a band. One oscillator only, with its wave set between two shapes to get a tone no switch would give.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 1.5,
          'osc1.width': 4,
          'osc1.range': '8',
          'osc1.tune': 0,
        },
        notes: {
          'osc.mix':
            'the crossfader between the two oscillators, fully left for Oscillator 1 alone.',
          'osc1.shape':
            'SHAPE morphs smoothly between five waves. Halfway between pulse and sawtooth gives the saw’s brightness with some of the pulse’s hollowness.',
          'osc1.width':
            'pulse width. A little off square, slightly thinner and more nasal. It colours the in-between shapes too.',
          'osc1.tune': 'the highest of the three octave settings, in tune.',
        },
        listen:
          'a bright, slightly hollow buzz. Turn SHAPE towards 2 and it goes plain sawtooth; towards 1 it goes hollow and reedy.',
      },
      {
        title: 'Resonant filter, held notes',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is set so that any movement of the cutoff will be easy to hear later, and Envelope 1, the loudness envelope, is set for held solo notes.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 6.5,
          'vcf.reso': 5,
          'vcf.envDepth': 0,
          'vcf.keyTrk': true,
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 10,
          'env1.r': 4.5,
        },
        notes: {
          'vcf.freq': 'a middling cutoff that takes the fizz off but keeps it forward.',
          'vcf.reso':
            'resonance at half, a clear peak at the cutoff. Any sweep of the cutoff will sound vocal.',
          'vcf.envDepth':
            'Envelope 2 does not move the filter. All the movement will come from the LFO.',
          'vcf.keyTrk': 'the cutoff follows the keys, so high notes stay as bright as low ones.',
          'env1.r': 'instant start, full level while held, a quick fade at the end.',
        },
        listen: 'a steady, slightly nasal tone that holds as long as the key does.',
      },
      {
        title: 'Patch ATT 2 → OSC 1+2, and turn up MOD DEPTH',
        module: 'patch',
        why: 'The LFO (low-frequency oscillator), a wave that moves other settings, now shakes both pitch and filter. One cable does the pitch; the filter needs only a knob. Cable ATT 2 → OSC 1+2: Attenuator 2 already carries the LFO. This adds its output to both oscillators’ pitch. 2 (Attenuator 2) at 3: the depth of that pitch wobble, about three semitones either side. It also moves the pulse width slightly, which adds to the unsteadiness.',
        set: {
          'att.2': 3,
          'lfo.rate': 5.5,
          'lfo.shape': 1,
          'lfo.keySync': false,
          'vcf.modDepth': 3,
        },
        notes: {
          'lfo.shape': 'a fast, even wobble, well past a gentle vibrato.',
          'lfo.keySync': 'the wobble runs free across notes.',
          'vcf.modDepth':
            'the same LFO moves the cutoff an octave and a half each way, no cable needed.',
        },
        cables: [['j.att2', 'j.osc12In']],
        listen:
          'a wide, seasick vibrato with the tone wah-ing in step. Turn the ATT 2 knob down to hear the filter wobble alone.',
      },
      {
        title: 'Patch S&H → LFO RATE',
        module: 'patch',
        why: 'S&H (sample and hold) takes a reading of noise at regular intervals and holds it, giving random steps. Here those steps change the LFO’s speed, which is where the solo gets unruly. Cable S&H → LFO RATE: adds the random steps to the RATE knob’s setting. A full step moves the LFO four octaves, so from 11 Hz it can land anywhere from about 0.7 Hz to 180 Hz. No knob sets the depth of this path.',
        set: {
          'sh.rate': 6,
          'sh.glide': 0,
        },
        notes: {
          'sh.rate':
            'about four new speeds a second. Slower and each speed lasts longer; faster and it turns to chaos.',
          'sh.glide':
            'the speed jumps. Turn it up and the LFO speeds up and slows down smoothly instead.',
        },
        cables: [['j.sh', 'j.lfoRate']],
        listen:
          'the vibrato lurching, racing and now and then turning into a buzz as the LFO is thrown into the audio range.',
      },
      {
        title: 'Overdrive and a short echo',
        module: 'fx',
        why: 'Grit and a short echo make it sound like a solo on a record rather than a test tone.',
        set: {
          'od.drive': 5,
          'od.tone': 5.5,
          'od.level': 6.5,
          'delay.time': 5.5,
          'delay.repeats': 3,
          'delay.mix': 2.5,
        },
        notes: {
          'od.drive':
            'overdrive after the filter. It adds grit and keeps the level more even as the filter is shaken. Less is cleaner; more is fuzzier.',
          'od.level': 'slightly bright, with the output level brought down to allow for the drive.',
          'delay.time':
            'an analogue delay. Short enough to thicken the line rather than repeat whole phrases.',
          'delay.repeats': 'only one or two echoes before they die away.',
          'delay.mix': 'echoes quiet against the dry sound.',
        },
        listen:
          'a rougher, fuller line with a quick shadow after each note. Turn MIX to 0 to hear it dry.',
      },
    ],
    context: {
      'att.2':
        'In this sound this is how far the LFO bends the pitch. It also moves the pulse width slightly, which adds to the unsteadiness.',
      'lfo.rate':
        'The centre speed of the wobble. The random steps push it up to four octaves faster or slower than this.',
      'sh.rate': 'How often the LFO is thrown to a new speed.',
      'sh.glide':
        'At zero the speed jumps. Turn it up and the LFO speeds up and slows down smoothly instead.',
      'vcf.modDepth':
        'How far the same LFO moves the cutoff. When the LFO is thrown into the audio range this turns into a rasp.',
      'od.drive': 'Grit, and a more even level while the filter is being shaken.',
    },
    tweaks: [
      {
        id: 'att.2',
        try: 'Move between 1.5 and 5',
        hear: 'From a nervous vibrato to pitch swings of most of an octave.',
      },
      {
        id: 'sh.glide',
        try: 'Raise to 6',
        hear: 'The wobble now accelerates and brakes smoothly instead of jumping between speeds.',
      },
      {
        id: 'lfo.shape',
        try: 'Turn to 3 (square)',
        hear: 'The pitch trills between two notes at random speeds, more like a faulty computer.',
      },
      {
        id: 'sh.rate',
        try: 'Lower to 3',
        hear: 'Each speed lasts a second or so, so you can play phrases that fit round the changes.',
      },
    ],
  },
  {
    id: 'filter-fm-clang',
    name: 'Filter FM Clang',
    ref: 'Hollow, bell-like clang with overtones foreign to the note, akin to Eno’s VCS3 treatments on early Roxy Music',
    artist: 'Brian Eno',
    tags: ['fx', 'art rock', 'experimental', 'british', '70s'],
    level: 2,
    blurb:
      'Hollow, bell-like clang with overtones that do not belong to the note, made by shaking the filter with a second oscillator.',
    how: 'The EMS VCS3 Eno used has a ring modulator, which multiplies two signals and gives clanging tones that are not in either one. The Neutron has no ring modulator, but it can get close. Oscillator 2 is taken out of the mix and patched into FREQ MOD, so it moves the filter cutoff hundreds of times a second. With high resonance the filter turns that movement into new overtones around Oscillator 1’s note. Both oscillators follow the keyboard, so the clang keeps the same character on every key.',
    bpm: 72,
    riff: [
      [0, 57, 1.4],
      [1.5, 64, 0.4],
      [2, 62, 1.8],
      [4, 53, 1.4],
      [5.5, 60, 0.4],
      [6, 55, 1.8],
    ],
    steps: [
      {
        title: 'Hear only Oscillator 1',
        module: 'osc',
        why: 'The sound starts as one soft tone, with Oscillator 2 kept out of the mix so it can be used purely as a modulator later.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 3,
          'osc1.range': '8',
          'osc1.tune': 0,
        },
        notes: {
          'osc.mix':
            'the crossfader between the two oscillators, fully left, so only Oscillator 1 is heard.',
          'osc1.shape':
            'SHAPE morphs between five waves. The triangle has few harmonics, a soft, round tone, so anything the filter adds will stand out clearly.',
          'osc1.tune': 'the highest octave setting, in tune.',
        },
        listen: 'a soft, flute-like tone with little edge to it.',
      },
      {
        title: 'A ringing filter',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is set to ring. The ringing peak is what will turn Oscillator 2’s movement into new overtones.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 6,
          'vcf.reso': 8,
          'vcf.keyTrk': true,
          'vcf.envDepth': 0,
        },
        notes: {
          'vcf.freq':
            'where the ringing peak sits, and so where the added overtones will be strongest.',
          'vcf.reso':
            'resonance, a boost at the cutoff. At 8 the filter nearly rings on its own. Below about 5 the clang later would fade to a slight roughness.',
          'vcf.keyTrk':
            'the peak follows the notes, so the effect keeps the same character on every key.',
          'vcf.envDepth': 'no envelope sweep on the filter.',
        },
        listen: 'a nasal edge on the triangle. That is all for now.',
      },
      {
        title: 'Set up Oscillator 2 as the modulator',
        module: 'osc',
        why: 'Oscillator 2 is set up as the modulator. It is silent in the mix, so this step changes nothing you hear yet.',
        set: {
          'osc2.shape': 4,
          'osc2.range': '8',
          'osc2.tune': 3.2,
        },
        notes: {
          'osc2.shape':
            'the purest wave, which gives the cleanest clang. Towards saw or pulse the modulator brings harmonics of its own and the result is harsher and noisier.',
          'osc2.range': 'the same octave as Oscillator 1.',
          'osc2.tune':
            'an interval that is not a simple ratio. That gives the most bell-like, out-of-tune overtones. Later, this knob changes which overtones appear, not the pitch you hear.',
        },
      },
      {
        title: 'Patch OSC 2 → FREQ MOD',
        module: 'patch',
        why: 'Oscillator 2 now shakes the filter cutoff hundreds of times a second. The ringing filter turns that into overtones that are not in either oscillator, close to the clang of a ring modulator. Cable OSC 2 → FREQ MOD: FREQ MOD normally carries the LFO. This cable replaces it with Oscillator 2.',
        set: {
          'vcf.modDepth': 4,
        },
        notes: {
          'vcf.modDepth':
            'scales what reaches FREQ MOD, so here it is the amount of clang. At 4 the cutoff swings two octaves either side at the speed of a musical note. At 0 you are back to the plain triangle.',
        },
        cables: [['j.osc2', 'j.freqMod']],
        listen:
          'no sweep, but a hollow, metallic clang, because the filter is being retuned faster than the ear can follow. Turn osc 2 TUNE slowly to hear the overtones reshuffle while the pitch stays put.',
      },
      {
        title: 'Struck, then fading',
        module: 'amp',
        why: 'Envelope 1, which sets loudness, turns the clang into something struck. A long echo carries each hit on.',
        set: {
          'env1.a': 0,
          'env1.d': 7.2,
          'env1.s': 3,
          'env1.r': 6.8,
          'od.drive': 2,
          'od.level': 7,
          'delay.time': 8.5,
          'delay.repeats': 5,
          'delay.mix': 3,
        },
        notes: {
          'env1.r':
            'an instant hit, a fall of about a second to a low held level, and a long fade after release, like a struck bar.',
          'od.level':
            'overdrive after the filter, kept light so the clang stays clear. LEVEL is the stage’s output.',
          'delay.time': 'a long gap between echoes.',
          'delay.mix': 'several echoes, fairly quiet against the dry hit.',
        },
        listen:
          'each note ringing out and dying away, with echoes trailing it. Tap single notes and let them decay.',
      },
    ],
    context: {
      'vcf.modDepth':
        'In this sound this is the amount of clang. It scales the FREQ MOD input, which is now Oscillator 2. At zero you are back to a plain triangle.',
      'osc2.tune':
        'The interval between the modulator and the note. It changes which overtones appear, not the pitch you hear.',
      'osc2.shape':
        'A sine gives the cleanest clang. Towards saw or pulse the modulator has harmonics of its own and the result is harsher and noisier.',
      'vcf.reso':
        'The filter has to ring for the effect to be strong. Below about 5 the clang fades to a slight roughness.',
      'vcf.freq': 'Where the ringing peak sits, and so where the added overtones are strongest.',
      'osc.mix': 'Fully left keeps Oscillator 2 out of the sound, so it acts only as a modulator.',
    },
    tweaks: [
      {
        id: 'osc2.tune',
        try: 'Sweep slowly from 0 to 5 on a held note',
        hear: 'The overtones slide against the note. At 0 (the same pitch) it is smooth and buzzy; in between it is bell-like and sour.',
      },
      {
        id: 'vcf.modDepth',
        try: 'Move between 1 and 8',
        hear: 'From a slight metallic edge to a harsh, broken-radio tone.',
      },
      {
        id: 'osc2.range',
        try: 'Press RANGE on Oscillator 2 until it shows 32’',
        hear: 'The modulator drops two octaves and the clang turns into a fast, gritty flutter.',
      },
      {
        id: 'vcf.mode',
        try: 'Press MODE for band-pass',
        hear: 'The body of the triangle goes and mostly the added overtones are left.',
      },
    ],
  },
  {
    id: 'gate-slew-swoops',
    name: 'Rising and Falling Swoops',
    ref: 'Press and the tone climbs two octaves, let go and it falls back: Hawkwind’s space-rock swoops on "Silver Machine"',
    artist: 'Hawkwind',
    tags: ['fx', 'space rock', 'psychedelic', 'british', '70s'],
    level: 2,
    blurb:
      'Press a key and the tone climbs two octaves; let go and it falls back, with echoes trailing behind.',
    how: 'Space-rock swoops are an oscillator swept up and down by hand through an echo unit. This patch makes the key do the sweeping. MIDI GATE is a voltage that is high while a key is down and zero otherwise. The slew limiter slows that sudden on-and-off into a gradual rise and fall, Attenuator 1 sets its size, and the result is added to the pitch of both oscillators. A long release lets you hear the fall after you let go, and the delay repeats everything.',
    bpm: 60,
    riff: [
      [0, 45, 1.2],
      [2, 50, 0.5],
    ],
    steps: [
      {
        title: 'A smooth, plain tone',
        module: 'osc',
        why: 'A pure tone makes the pitch movement the whole event. The noise adds the hiss of worn equipment.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 3.6,
          'osc1.range': '8',
          'osc1.tune': 0,
          'mix.noise': 1.5,
        },
        notes: {
          'osc.mix': 'the crossfader, fully left for Oscillator 1 only.',
          'osc1.shape':
            'SHAPE blends between neighbouring waves. Near sine is a clean whistle. Turn it towards saw for a rougher, siren-like swoop.',
          'osc1.tune': 'the highest octave setting, in tune.',
          'mix.noise': 'a little white noise mixed in under the tone.',
        },
        listen: 'a plain whistle with a faint hiss behind it.',
      },
      {
        title: 'Let the note ring on after the key',
        module: 'amp',
        why: 'Envelope 1 shapes loudness. The pitch will fall after you let go of the key, so the note has to go on sounding long after release. The VCF (voltage-controlled filter) is set just to take the edge off.',
        set: {
          'env1.a': 3,
          'env1.d': 5,
          'env1.s': 10,
          'env1.r': 8.6,
          'vcf.mode': 'lp',
          'vcf.freq': 7.2,
          'vcf.reso': 2.5,
          'vcf.envDepth': 0,
        },
        notes: {
          'env1.a': 'a slightly soft start, no click.',
          'env1.s': 'full level while the key is held.',
          'env1.r': 'a release of nearly two seconds. Shorten it and the fall is cut off.',
          'vcf.reso': 'a gentle trim of the top with a slight peak.',
          'vcf.envDepth': 'no filter envelope.',
        },
        listen: 'notes that fade slowly after you let go.',
      },
      {
        title: 'Patch MIDI GATE → SLEW IN',
        module: 'patch',
        why: 'The slew limiter smooths sudden jumps into slides. Feeding it the key gate turns the on-and-off of each key press into a gradual rise and fall. Cable MIDI GATE → SLEW IN: MIDI GATE is high while a key is down and zero otherwise. Nothing is connected to the slew limiter until you patch it.',
        set: {
          'slew.time': 7.5,
        },
        notes: {
          'slew.time':
            'how long each rise and each fall takes, about half a second. Lower and the swoop is quicker; higher and it is lazier.',
        },
        cables: [['j.midiGate', 'j.slewIn']],
        listen: 'nothing new yet. The SLEW output goes nowhere until the next step.',
      },
      {
        title: 'Patch SLEW → ATT1 IN and ATT 1 → OSC 1+2',
        module: 'patch',
        why: 'The slowed gate is scaled and sent to pitch. Now every key press makes the tone climb, and every release makes it fall. Cable SLEW → ATT1 IN: replaces Attenuator 1’s usual input (Attenuator 2) with the slewed gate. Cable ATT 1 → OSC 1+2: adds Attenuator 1’s output to the pitch of both oscillators. 1 (Attenuator 1) at 8: the height of the swoop, about two octaves. At 10 it is more than three.',
        set: {
          'att.1': 8,
        },
        cables: [
          ['j.slew', 'j.att1In'],
          ['j.att1', 'j.osc12In'],
        ],
        listen:
          'hold a key and the pitch rises over half a second; let go and it falls back as the release fades. Play short and long notes to hear how far each rise gets.',
      },
      {
        title: 'Echo',
        module: 'fx',
        why: 'The analogue delay repeats every swoop. The pitch is always moving, so each echo lands at a different pitch from the one before and they stack into a trail.',
        set: {
          'delay.time': 8,
          'delay.repeats': 7,
          'delay.mix': 4.5,
          'od.drive': 2.5,
          'od.level': 7,
        },
        notes: {
          'delay.time':
            'the gap between echoes. Moving it while echoes sound bends their pitch as well.',
          'delay.repeats': 'a lot of feedback, so the trail lasts a long time.',
          'delay.mix': 'echoes almost as loud as the dry tone.',
          'od.level':
            'light overdrive for some warmth; LEVEL is the stage’s output, which also sets how hard the delay is driven.',
        },
        listen: 'a spiral of echoes after each swoop. Turn TIME while it rings to bend them.',
      },
    ],
    context: {
      'slew.time': 'In this sound this is how long each rise and each fall takes.',
      'att.1':
        'The height of the swoop. At 8 it is about two octaves; at 10 it is more than three.',
      'env1.r': 'How long the note lasts after you let go. Shorten it and the fall is cut off.',
      'osc1.shape':
        'Near sine for a clean whistle. Turn towards saw for a rougher, siren-like swoop.',
      'delay.repeats': 'How long the trail of echoes lasts.',
      'delay.time':
        'The gap between echoes. Moving it while echoes sound bends their pitch as well.',
      'mix.noise': 'A little hiss under the tone.',
    },
    tweaks: [
      {
        id: 'slew.time',
        try: 'Raise to 9',
        hear: 'Each swoop takes well over a second, and short key presses only get part of the way up.',
      },
      {
        id: 'att.1',
        try: 'Lower to 4',
        hear: 'The swoop shrinks to about two-thirds of an octave: more of a slow bend than a take-off.',
      },
      {
        id: 'delay.repeats',
        try: 'Push to 9',
        hear: 'The echoes stop dying away and build into a wall of sliding tones. Pull it back before it gets too loud.',
      },
      {
        id: 'vca.bias',
        try: 'Raise to 4',
        hear: 'The tone never stops, so you hear the whole fall every time and the keys only trigger the swoops.',
      },
    ],
  },
  {
    id: 'feedback-grind-drone',
    name: 'Feedback Grind Drone',
    ref: 'A harsh drone that feeds its own distortion back into the filter, in the abrasive noise tradition of Throbbing Gristle and Cabaret Voltaire',
    artist: 'Throbbing Gristle',
    tags: ['drone', 'industrial', 'experimental', 'british', '70s'],
    level: 3,
    blurb:
      'Harsh, grinding drone in which the synth’s own distorted output is fed back into its filter.',
    how: 'Early industrial groups got much of their sound from wiring equipment back into itself. The patch bay allows the same thing. A summer adds two signals: the oscillator mix, and the overdrive’s output brought back through Attenuator 1. The sum goes into VCF IN, so the sound goes round the filter and overdrive again and again. With enough feedback the loop howls at the filter’s cutoff, and the oscillator fights it. The LFO, running at audio rate, shakes the cutoff so the howl turns to a grind. VCA BIAS keeps it sounding with no key held.',
    bpm: 60,
    riff: [
      [0, 33, 3.8],
      [4, 31, 3.8],
    ],
    steps: [
      {
        title: 'A very low pulse, always on',
        module: 'osc',
        why: 'A low, rattling pulse is the base of the drone. The VCA (voltage-controlled amplifier) is held partly open so it keeps sounding between keys.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 1,
          'osc1.width': 3,
          'osc1.range': '16',
          'osc1.tune': 0,
          'vca.bias': 4.5,
          'env1.a': 7,
          'env1.d': 6,
          'env1.s': 6,
          'env1.r': 8,
        },
        notes: {
          'osc.mix': 'the crossfader, fully left for Oscillator 1 only.',
          'osc1.width': 'a narrow pulse, thinner and more nasal than a square.',
          'osc1.tune':
            'an octave down. On the low notes it runs at under 30 Hz, heard as a buzzing rattle more than a note.',
          'vca.bias':
            'holds the amplifier part open whatever the envelope is doing, so the drone never stops.',
          'env1.r':
            'the loudness envelope, with D at 360 ms. On top of the bias, each key press becomes a slow swell.',
        },
        listen: 'a rattle that sounds with no key held, swelling when you play.',
      },
      {
        title: 'Band-pass with resonance, and heavy overdrive',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) and the overdrive are set up before the feedback loop is closed. The filter will choose the pitch of the howl, and the overdrive will stop it growing without limit.',
        set: {
          'vcf.mode': 'bp',
          'vcf.freq': 5.4,
          'vcf.reso': 6,
          'vcf.envDepth': 0,
          'vcf.keyTrk': false,
          'od.drive': 6.5,
          'od.tone': 4.5,
          'od.level': 5,
        },
        notes: {
          'vcf.freq':
            'only a band around 520 Hz gets through. FREQ is the main knob to play by hand later.',
          'vcf.reso': 'a strong peak. More makes the loop howl more easily and more purely.',
          'vcf.keyTrk': 'the filter stays put.',
          'od.drive':
            'heavy overdrive. It will be inside the loop, so more drive means more gain round it and a more crushed result.',
          'od.level':
            'a touch dark, with the output pulled back. LEVEL also scales what is fed back.',
        },
        listen: 'a thin, nasal, gritty buzz.',
      },
      {
        title: 'Patch OSC MIX → SUM 1(A) and SUM 1 → VCF IN',
        module: 'patch',
        why: 'This step only makes room for a second input to the filter, by putting a summer (which adds two signals) in front of it. Cable SUM 1 → VCF IN: replaces the filter’s usual input with the summer’s output. Cable OSC MIX → SUM 1(A): puts the oscillators into the summer’s first input, so the sound comes through as before.',
        set: {},
        cables: [
          ['j.oscMix', 'j.sum1A'],
          ['j.sum1', 'j.vcfIn'],
        ],
        listen:
          'almost no change. The one difference: NOISE no longer reaches the filter, because noise joins after the OSC MIX jack.',
      },
      {
        title: 'Patch OVERDRIVE → ATT1 IN and ATT 1 → SUM 1(B)',
        module: 'patch',
        why: 'The loop is closed. The synth’s own overdriven output goes back into the filter, round and round, until it howls. Cable OVERDRIVE → ATT1 IN: replaces Attenuator 1’s usual input with the overdrive output. Cable ATT 1 → SUM 1(B): adds it to the oscillators on their way into the filter. 1 (Attenuator 1) at 6.5: the feedback amount. Below about 3 it only thickens the tone. From about 3.5 the loop howls by itself near the cutoff, about 500 Hz. At 6.5 the howl is as loud as the pulse wave, which keeps knocking it off balance.',
        set: {
          'att.1': 6.5,
        },
        cables: [
          ['j.od', 'j.att1In'],
          ['j.att1', 'j.sum1B'],
        ],
        listen:
          'a howl that fights the rattle. Turn ATT 1 slowly up from 0 to hear the point where it takes off, then play FREQ.',
      },
      {
        title: 'Shake the cutoff at audio rate',
        module: 'lfo',
        why: 'The LFO (low-frequency oscillator) normally makes slow movements, but on the Neutron it runs into the audio range. Here it shakes the cutoff fast enough to turn the howl into a grind.',
        set: {
          'lfo.rate': 6.8,
          'lfo.shape': 3,
          'vcf.modDepth': 2.5,
        },
        notes: {
          'lfo.rate': 'too fast to hear as a trill. Slow it down and the grind becomes a rhythm.',
          'lfo.shape': 'the cutoff, and the howl with it, jumps between two settings.',
          'vcf.modDepth':
            'the LFO is still wired to the filter through this knob. At 2.5 the two settings are about two and a half octaves apart.',
        },
        listen:
          'a rough grind with a low buzz in it that does not follow the keys. Turn RATE down past 5 to hear the jumps separate.',
      },
      {
        title: 'Echo and level',
        module: 'fx',
        why: 'The analogue delay gives the grind a metallic ring, and the main level comes down because the patch is loud.',
        set: {
          'delay.time': 3,
          'delay.repeats': 6.5,
          'delay.mix': 3,
          'out.volume': 6,
        },
        notes: {
          'delay.time': 'a very short delay, too close to hear as separate echoes.',
          'delay.repeats': 'high feedback, so the short echoes pile up and ring like a metal tank.',
          'delay.mix': 'enough to colour it without swamping the dry sound.',
          'out.volume': 'the main output, down a little.',
        },
        listen: 'a clanging, boxy resonance behind the drone. Turn MIX to 0 to hear it dry.',
      },
    ],
    context: {
      'att.1':
        'In this sound this is the feedback amount. Below about 3 it only thickens the tone; above that the loop howls by itself, louder the further you go.',
      'vcf.freq': 'The pitch of the howl. This is the main knob to play by hand.',
      'vcf.reso': 'How easily the loop howls, and how pure the howl is.',
      'od.drive':
        'The overdrive is inside the loop. More drive means more gain round the loop and a more crushed result.',
      'od.level': 'Also inside the loop: it scales what is fed back as well as what you hear.',
      'lfo.rate':
        'The speed of the audio-rate shake on the filter. Slow it down and the grind becomes a rhythm.',
      'vcf.modDepth': 'How hard the LFO shakes the cutoff.',
      'vca.bias': 'Keeps the amplifier open so the drone sounds with no key held.',
      'mix.noise':
        'Has no effect while a cable is in VCF IN, because noise is mixed in after the OSC MIX jack.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Turn down to 0, then bring it up slowly to 8',
        hear: 'A plain filtered pulse, then a thickening, then the howl taking over.',
      },
      {
        id: 'vcf.freq',
        try: 'Sweep between 4 and 7',
        hear: 'The howl follows the knob up and down like a badly behaved microphone.',
      },
      {
        id: 'lfo.rate',
        try: 'Lower to 4.5',
        hear: 'The shake slows to about 3.5 Hz and the howl trills between its two pitches in a steady rhythm.',
      },
      {
        id: 'vcf.mode',
        try: 'Press MODE for low-pass',
        hear: 'More bass gets round the loop and the drone becomes heavier and more blunt.',
      },
    ],
  },
  {
    id: 'sustained-fuzz-lead',
    name: 'Sustained Fuzz Lead',
    ref: 'A thick, singing lead that swells into each note and holds it: a synth take on sustained 1970s fuzz guitar',
    artist: '1970s fuzz guitar',
    tags: ['lead', 'prog', 'art rock', 'british', '70s'],
    level: 1,
    blurb:
      'Thick, singing lead that swells into each note and holds it for as long as the key is down.',
    how: 'The model is an electric guitar through a fuzz box, played so that notes sustain and bloom instead of dying away. A synth can borrow the shape. Envelope 1 has a slow attack, so there is no pick noise, and full sustain. The overdrive is turned up high, which flattens the wave and gives the fuzz. The filter is set fairly dark and Envelope 2 opens it slowly, so each note gets brighter as it holds. Portamento joins the notes up.',
    bpm: 84,
    riff: [
      [0, 64, 1.9],
      [2, 67, 0.9],
      [3, 66, 0.9],
      [4, 71, 2.4],
      [6.5, 69, 0.4],
      [7, 62, 0.9],
    ],
    steps: [
      {
        title: 'Saw with a triangle underneath',
        module: 'osc',
        why: 'Two oscillators give the lead its body. The main one is a slightly softened sawtooth; the second is a triangle underneath.',
        set: {
          'osc.mix': -2,
          'osc1.shape': 2.3,
          'osc1.range': '8',
          'osc2.shape': 3,
          'osc2.range': '8',
          'osc2.tune': 0.04,
        },
        notes: {
          'osc.mix':
            'the crossfader between the two oscillators, a little left of centre, so Oscillator 1 leads.',
          'osc1.shape':
            'SHAPE blends between waves. A saw with some triangle mixed in is a touch less fizzy.',
          'osc2.shape': 'soft and round, adding weight rather than brightness.',
          'osc2.range': 'the same octave.',
          'osc2.tune': 'a touch sharp, so the two beat slowly against each other.',
        },
        listen: 'a full buzz with a slow, gentle movement in it on held notes.',
      },
      {
        title: 'Swell in, hold, fade',
        module: 'amp',
        why: 'Envelope 1 shapes loudness. A slow attack removes the pluck, which is most of what makes a note sound bowed or sustained rather than picked.',
        set: {
          'env1.a': 6.5,
          'env1.d': 5,
          'env1.s': 10,
          'env1.r': 6.2,
        },
        notes: {
          'env1.a':
            'each note swells in over about a sixth of a second. Shorter gets pluckier; longer gets pad-like.',
          'env1.s': 'full level for as long as the key is held.',
          'env1.r': 'notes fade after you let go instead of stopping dead.',
        },
        listen: 'no hard front on the notes. Turn A to 0 to hear the pluck come back.',
      },
      {
        title: 'A dark filter that opens slowly',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is set fairly dark, and Envelope 2, the filter envelope, opens it slowly, so each held note gets brighter the way a sustained guitar note blooms.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 6.3,
          'vcf.reso': 2,
          'vcf.keyTrk': true,
          'vcf.envDepth': 2.5,
          'env2.a': 7.6,
          'env2.d': 5,
          'env2.s': 10,
          'env2.r': 6,
        },
        notes: {
          'vcf.freq': 'the tone at the very start of each note, quite dark.',
          'vcf.reso': 'a slight peak, no squelch.',
          'vcf.keyTrk': 'high notes stay as bright as low ones.',
          'vcf.envDepth': 'how much brighter a held note gets, about two octaves.',
          'env2.s':
            'a slow rise of about half a second, then it holds fully open (D 150 ms, R 220 ms).',
        },
        listen:
          'hold a note and hear it brighten. Change Envelope 2’s A to make the bloom quicker or slower.',
      },
      {
        title: 'Heavy overdrive',
        module: 'fx',
        why: 'The overdrive is where the fuzz comes from. It sits after the filter and before the amplifier, so the grit stays the same as a note fades.',
        set: {
          'od.drive': 8,
          'od.tone': 3.5,
          'od.level': 5.5,
        },
        notes: {
          'od.drive':
            'squashes the wave almost flat, adding the buzz of a fuzz box. It also keeps the level the same from start to end of a note.',
          'od.tone':
            'left of centre for a rounded, woolly fuzz. Right is thinner and more piercing.',
          'od.level': 'the output of the stage, brought down to make up for the extra loudness.',
        },
        listen: 'a thick, singing sustain. Sweep TONE to hear it go from woolly to cutting.',
      },
      {
        title: 'Slide between notes, add echo',
        module: 'glide',
        why: 'Portamento joins the notes up, and a long, quiet echo adds depth behind the line.',
        set: {
          'porta.time': 1.5,
          'delay.time': 8.8,
          'delay.repeats': 4.5,
          'delay.mix': 2.5,
        },
        notes: {
          'porta.time':
            'each note slides into the next over about a fifth of a second. At 0 the pitch jumps.',
          'delay.time': 'a long gap, so echoes land clearly after each phrase.',
          'delay.mix': 'a few echoes, kept quiet under the dry line.',
        },
        listen: 'notes that bend from one to the next, and a soft trail after you stop.',
      },
    ],
    context: {
      'env1.a':
        'In this sound the slow attack removes the pluck, which is most of what makes it sound bowed or sustained.',
      'od.drive': 'The fuzz. It also keeps the level the same from the start of a note to its end.',
      'od.tone':
        'Left of centre for a rounded, woolly fuzz. Right of centre is thinner and more piercing.',
      'env2.a': 'How slowly each note brightens.',
      'vcf.envDepth': 'How much brighter a held note gets.',
      'vcf.freq': 'The tone at the very start of each note.',
      'porta.time': 'The slide between notes.',
    },
    tweaks: [
      {
        id: 'od.drive',
        try: 'Move between 3 and 10',
        hear: 'From a warm, slightly gritty lead to a flat-topped, buzzing fuzz.',
      },
      {
        id: 'env2.a',
        try: 'Raise to 9',
        hear: 'The bloom takes more than a second, so only long notes reach full brightness.',
      },
      {
        id: 'osc2.tune',
        try: 'Set to about 2.92 (a fifth up)',
        hear: 'The overdrive mixes the two pitches and produces a rough, low growl beneath them, as a fuzz box does with two strings.',
      },
      {
        id: 'porta.time',
        try: 'Raise to 3',
        hear: 'Long slides between notes, closer to a slide guitar.',
      },
    ],
  },
  {
    id: 'vowel-per-note-lead',
    name: 'New-Vowel-Each-Note Lead',
    ref: 'A nasal lead that seems to mouth a new vowel on every note, the talk-box sound Zapp built their funk on',
    artist: 'Zapp',
    tags: ['lead', 'p-funk', 'funk', 'talk box', '80s'],
    level: 2,
    blurb: 'Nasal, mouth-like lead that seems to say a different vowel on each note.',
    how: 'A talk box sends a synth’s sound up a tube into the player’s mouth, and the mouth shapes it into vowels. A vowel is mostly a matter of where the strongest band of the sound sits. Here a narrow pulse wave goes through a resonant band-pass filter, which gives one strong band. The sample-and-hold is patched to the cutoff and clocked by MIDI GATE, so every new note moves the band to a new random place and holds it there: a new vowel per note. Envelope 2 adds a short upward slide at the start, like a mouth opening.',
    bpm: 100,
    riff: [
      [0, 62, 0.4],
      [0.5, 65, 0.4],
      [1, 67, 0.9],
      [2, 69, 0.4],
      [2.5, 67, 0.4],
      [3, 65, 0.4],
      [3.5, 60, 0.4],
    ],
    steps: [
      {
        title: 'A narrow, buzzy pulse',
        module: 'osc',
        why: 'A thin, buzzy source is the raw material for a voice. A narrow pulse has strong upper harmonics, which is what a mouth-shaped filter needs to work on.',
        set: {
          'osc.mix': -3.5,
          'osc1.shape': 1,
          'osc1.width': 2.5,
          'osc1.range': '8',
          'osc2.shape': 2,
          'osc2.range': '16',
          'osc2.tune': 0,
        },
        notes: {
          'osc.mix': 'the crossfader between the two oscillators, mostly Oscillator 1.',
          'osc1.width':
            'SHAPE picks the wave; WIDTH thins the pulse. Narrow has the buzz of a voice; at 5 (a square) it is hollower and less vocal.',
          'osc2.tune': 'a little sawtooth an octave below Oscillator 1’s 8’, for weight.',
        },
        listen:
          'a reedy, nasal buzz. Sweep WIDTH from 2.5 to 5 to hear it lose its voice-like edge.',
      },
      {
        title: 'Resonant band-pass',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is switched to band-pass, which keeps only a band around the cutoff. A vowel is mostly a matter of where that strongest band sits.',
        set: {
          'vcf.mode': 'bp',
          'vcf.freq': 5.8,
          'vcf.reso': 7,
          'vcf.keyTrk': false,
        },
        notes: {
          'vcf.mode': 'press MODE until the middle lamp lights.',
          'vcf.freq':
            'the centre of the band, and later the middle vowel that the random ones spread around.',
          'vcf.reso':
            'resonance narrows and boosts the band. Higher is more nasal and more like speech; lower is closer to a plain filtered lead.',
          'vcf.keyTrk': 'the band stays put whatever note you play.',
        },
        listen: 'sweep FREQ by hand and hear it move through “oo”, “oh”, “ah” and “ee”.',
      },
      {
        title: 'Patch S&H → FREQ MOD',
        module: 'patch',
        why: 'S&H (sample and hold) takes a reading of noise and holds it, giving a random voltage that steps to a new value each tick. Sent to the filter, each step is a new vowel. Cable S&H → FREQ MOD: replaces the LFO that normally feeds FREQ MOD with the random steps.',
        set: {
          'vcf.modDepth': 2.4,
          'sh.rate': 6,
          'sh.glide': 4,
        },
        notes: {
          'vcf.modDepth':
            'how different the vowels are from each other. At 2.4 the band moves up to 1.2 octaves either side of FREQ, roughly 300 Hz to 1.6 kHz.',
          'sh.rate': 'about four new vowels a second for now, on the S&H’s own clock.',
          'sh.glide': 'a very short slide from one vowel to the next instead of an instant jump.',
        },
        cables: [['j.sh', 'j.freqMod']],
        listen:
          'the vowel changing by itself, not in time with your playing. The next step fixes that.',
      },
      {
        title: 'Patch MIDI GATE → S&H CLOCK',
        module: 'patch',
        why: 'The sample-and-hold now takes its reading when you play, so every note gets its own vowel and keeps it. Cable MIDI GATE → S&H CLOCK: MIDI GATE is high while a key is down. It replaces the S&H’s own clock, so the RATE knob stops doing anything, and no knob sets a depth here.',
        set: {},
        cables: [['j.midiGate', 'j.shClock']],
        listen:
          'one new vowel as each key goes down, held for the whole note. Notes that overlap do not send a new gate, so play them slightly apart to change the vowel.',
      },
      {
        title: 'A mouth-opening slide, some drive',
        module: 'env',
        why: 'Envelope 2, the filter envelope, gives each note a short upward slide at the front, like a mouth opening. Envelope 1 sets the loudness, and drive and glide finish the line.',
        set: {
          'vcf.envDepth': 2,
          'env2.a': 5,
          'env2.d': 5.4,
          'env2.s': 2,
          'env2.r': 4.5,
          'env1.a': 1,
          'env1.d': 5,
          'env1.s': 9,
          'env1.r': 4.5,
          'od.drive': 4.5,
          'od.tone': 5,
          'od.level': 7.5,
          'porta.time': 0.8,
        },
        notes: {
          'vcf.envDepth':
            'lets Envelope 2 push the band up by about an octave and a half at the start of each note, the “y” or “w” before the vowel.',
          'env2.r': 'a quick rise, then a fall back to near the vowel.',
          'env1.r': 'a clean start and nearly full level while held.',
          'od.level': 'overdrive thickens the narrow band so it sounds less thin.',
          'porta.time': 'a short pitch slide between notes.',
        },
        listen:
          'a “wah” shape at the start of each note. Set ENV DEPTH to 0 to hear the vowels arrive flat.',
      },
    ],
    context: {
      'vcf.modDepth':
        'In this sound this is how different the vowels are from each other. It scales the FREQ MOD input, which is now the sample-and-hold.',
      'vcf.freq': 'The middle vowel that the random ones spread around.',
      'vcf.reso':
        'How narrow the band is. Higher is more nasal and more like speech; lower is closer to a plain filtered lead.',
      'sh.glide':
        'A short slide from the last vowel to the new one. At zero the change is instant.',
      'sh.rate': 'Does nothing once MIDI GATE is patched into S&H CLOCK.',
      'osc1.width':
        'A narrow pulse has the buzz of a voice. At 5 (a square) the tone is hollower and less vocal.',
      'vcf.envDepth': 'The size of the upward slide at the front of each note.',
    },
    tweaks: [
      {
        id: 'vcf.modDepth',
        try: 'Turn down to 0, then up to 4',
        hear: 'At 0 every note says the same vowel. At 4 the vowels range from a closed "oo" to a thin "ee".',
      },
      {
        id: 'sh.glide',
        try: 'Raise to 7',
        hear: 'Each note slides slowly from the previous vowel to its own, like "ow" or "ay".',
      },
      {
        id: 'vcf.reso',
        try: 'Raise to 8.5',
        hear: 'The band narrows until it almost whistles, and the words become more exaggerated.',
      },
      {
        id: 'osc1.width',
        try: 'Move between 1 and 5',
        hear: 'From a thin, reedy buzz to a hollow square. The vowels are clearest with a narrow pulse.',
      },
    ],
  },
  {
    id: 'heavy-glide-saw-lead',
    name: 'Heavy Gliding Saw Lead',
    ref: 'Tubeway Army’s "Are ‘Friends’ Electric?" lead in miniature: two sawtooths an octave apart, gliding heavily',
    artist: 'Gary Numan',
    tags: ['lead', 'new wave', 'synth-pop', 'british', '70s'],
    level: 1,
    blurb: 'Big, buzzing lead of two sawtooths an octave apart, sliding slowly from note to note.',
    how: 'Numan’s early records lean on a Minimoog playing slow, heavy lines with the oscillators stacked and the glide turned up. The same recipe works here. Two sawtooths an octave apart, the lower one a touch out of tune, give a thick buzz. The filter is left fairly open with only a small envelope, because the weight comes from the oscillators and not from filter movement. PORTA TIME makes every note slide into the next.',
    bpm: 92,
    riff: [
      [0, 50, 1.4],
      [1.5, 53, 0.4],
      [2, 55, 1.9],
      [4, 48, 1.4],
      [5.5, 50, 0.4],
      [6, 45, 1.9],
    ],
    steps: [
      {
        title: 'Two sawtooths an octave apart',
        module: 'osc',
        why: 'The weight of this lead comes from two sawtooths stacked an octave apart and slightly out of tune with each other.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 2,
          'osc1.range': '8',
          'osc2.shape': 2,
          'osc2.range': '16',
          'osc2.tune': 0.06,
        },
        notes: {
          'osc.mix':
            'the crossfader between the two oscillators, set to the centre for an equal blend. Towards Oscillator 2 it gets heavier and darker.',
          'osc2.shape':
            'SHAPE morphs through five waves; the sawtooth is the brightest and buzziest.',
          'osc2.range': 'Oscillator 2 sits an octave below Oscillator 1.',
          'osc2.tune':
            'a small detune, so the two beat slowly. More detune beats faster and sounds more out of tune.',
        },
        listen: 'a slow beating in held notes, which is what makes the tone sound large.',
      },
      {
        title: 'Filter mostly open',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is left fairly open, because the weight comes from the oscillators, not from filter movement. Envelope 2, the filter envelope, adds only a little bite.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 6.7,
          'vcf.reso': 1.5,
          'vcf.keyTrk': false,
          'vcf.envDepth': 1.8,
          'env2.a': 0,
          'env2.d': 6.5,
          'env2.s': 5,
          'env2.r': 5,
        },
        notes: {
          'vcf.freq': 'overall brightness, high enough for the buzz of the saws to come through.',
          'vcf.reso': 'a small peak, no squelch.',
          'vcf.keyTrk': 'the cutoff does not follow the keys.',
          'vcf.envDepth':
            'Envelope 2 opens the filter a further octave and a half at the start of each note.',
          'env2.r': 'an instant opening that settles halfway.',
        },
        listen: 'a slight edge on the front of each note, then a steady buzz.',
      },
      {
        title: 'Organ-like loudness',
        module: 'amp',
        why: 'Envelope 1 shapes loudness, and here it is set like an organ: the note is simply on while the key is down.',
        set: {
          'env1.a': 1,
          'env1.d': 5,
          'env1.s': 10,
          'env1.r': 4.8,
        },
        notes: {
          'env1.a': 'nearly instant, without a click.',
          'env1.s': 'full level for the whole held note.',
          'env1.r': 'a short fade after release.',
        },
        listen: 'notes that start and stop cleanly and hold at a steady level.',
      },
      {
        title: 'Slow glide',
        module: 'glide',
        why: 'Portamento, set with PORTA TIME, makes the pitch slide from each note to the next. In a slow line the slide becomes part of the tune.',
        set: {
          'porta.time': 2,
        },
        notes: {
          'porta.time':
            'each move takes about four tenths of a second. At 0 it is a plain, solid synth lead; higher and wide jumps take noticeably longer to arrive.',
        },
        listen:
          'the pitch swooping between notes, most obvious on large jumps. Play a slow line and try PORTA TIME at 0 to compare.',
      },
      {
        title: 'A little drive',
        module: 'fx',
        why: 'The overdrive, which sits after the filter, thickens the two saws and adds some edge.',
        set: {
          'od.drive': 4,
          'od.tone': 4.5,
          'od.level': 7,
        },
        notes: {
          'od.drive':
            'moderate drive. Higher settings turn the beating between the oscillators into a growl.',
          'od.tone': 'a little left of centre, so it does not get thin or fizzy.',
          'od.level': 'the output of the stage, a touch down to allow for the drive.',
        },
        listen: 'a fuller, slightly gritty buzz. Push DRIVE to 7 to hear the growl.',
      },
    ],
    context: {
      'porta.time':
        'In this sound the slide is a large part of the character. At zero it is a plain, solid synth lead.',
      'osc2.tune':
        'The small detune makes the two oscillators beat slowly. More detune beats faster and sounds more out of tune.',
      'osc.mix':
        'The balance between the upper and lower octave. Towards Oscillator 2 it gets heavier and darker.',
      'vcf.freq':
        'Overall brightness. It is kept fairly high so the buzz of the sawtooths comes through.',
      'vcf.envDepth': 'The slight bite at the start of each note.',
      'od.drive':
        'Thickens the tone. Higher settings turn the beating between the oscillators into a growl.',
    },
    tweaks: [
      {
        id: 'porta.time',
        try: 'Move between 0 and 3.5',
        hear: 'From no slide at all to long, lazy swoops of about a second.',
      },
      {
        id: 'osc2.tune',
        try: 'Raise to 0.2',
        hear: 'The beating speeds up and the lead sounds wider and less stable.',
      },
      {
        id: 'vcf.freq',
        try: 'Lower to 5',
        hear: 'A dark, heavy tone closer to a bass, with the buzz removed.',
      },
      {
        id: 'osc.mix',
        try: 'Turn fully right',
        hear: 'Only the lower octave is left, and the thickness from the beating disappears.',
      },
    ],
  },
  {
    id: 'scoop-rubber-bass',
    name: 'Scooping Rubber Bass',
    ref: 'Rubbery funk bass that scoops up into every note, like the P-Funk synth bass of Funkadelic’s "(Not Just) Knee Deep"',
    artist: 'Funkadelic',
    tags: ['bass', 'p-funk', 'funk', '70s'],
    level: 2,
    blurb: 'Rubbery funk bass in which every note starts flat and bends quickly up to pitch.',
    how: 'P-Funk synth bass lines bend and slide like a rubber band. The Neutron has no knob that sends an envelope to pitch, so the bend is patched. The inverter normally carries Envelope 2 upside down: it drops to its lowest point as the note starts and rises back to zero as Envelope 2 decays. Sent through Attenuator 1 to the pitch of both oscillators, that makes each note begin several semitones flat and scoop up. The same Envelope 2 also snaps the resonant filter open, so the scoop and the "wow" happen together.',
    bpm: 104,
    riff: [
      [0, 40, 0.4],
      [0.75, 40, 0.2],
      [1, 43, 0.4],
      [1.5, 45, 0.9],
      [2.75, 47, 0.2],
      [3, 45, 0.2],
      [3.5, 38, 0.45],
    ],
    steps: [
      {
        title: 'Pulse and saw, low',
        module: 'osc',
        why: 'Two low oscillators at the same pitch give a thick, buzzy bass tone for the filter and pitch bends to work on.',
        set: {
          'osc.mix': -2,
          'osc1.shape': 1.4,
          'osc1.width': 4,
          'osc1.range': '16',
          'osc2.shape': 2,
          'osc2.range': '16',
          'osc2.tune': 0.04,
        },
        notes: {
          'osc.mix':
            'the crossfader between the two oscillators, a little left, so Oscillator 1 leads.',
          'osc1.width':
            'SHAPE blends neighbouring waves; this is mostly pulse with some saw. WIDTH slightly off square.',
          'osc2.shape': 'adds brightness underneath.',
          'osc2.range': 'an octave below the default, in bass range.',
          'osc2.tune': 'very slightly sharp, for thickness.',
        },
        listen: 'a full, buzzy bass with a slight slow movement on held notes.',
      },
      {
        title: 'Resonant filter with a quick envelope',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) sits low with resonance, and Envelope 2, the filter envelope, snaps it open on every note. That is the “wow”.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 5,
          'vcf.reso': 5.5,
          'vcf.keyTrk': false,
          'vcf.envDepth': 4,
          'env2.a': 0,
          'env2.d': 5.3,
          'env2.s': 0,
          'env2.r': 4.5,
        },
        notes: {
          'vcf.freq': 'where the filter rests once the envelope has died away.',
          'vcf.reso':
            'resonance just above half, which gives the movement its rubbery, vocal quality.',
          'vcf.keyTrk': 'the cutoff does not follow the keys.',
          'vcf.envDepth':
            'how far Envelope 2 opens the cutoff, about three octaves. It does not change the pitch scoop added later.',
          'env2.r': 'an instant opening that falls quickly back.',
        },
        listen: 'a quick “wow” at the start of each note.',
      },
      {
        title: 'Patch INVERT → ATT1 IN and ATT 1 → OSC 1+2',
        module: 'patch',
        why: 'The Neutron has no knob that sends an envelope to pitch, so the scoop is patched. The inverter carries Envelope 2 upside down: it drops as the note starts and rises back to zero as Envelope 2 decays. Cable INVERT → ATT1 IN: replaces Attenuator 1’s usual input (Attenuator 2) with the upside-down envelope. Cable ATT 1 → OSC 1+2: adds it to the pitch of both oscillators. 1 (Attenuator 1) at 3: how far below pitch each note starts, about five semitones. At 5 it is about an octave.',
        set: {
          'att.1': 3,
        },
        cables: [
          ['j.invert', 'j.att1In'],
          ['j.att1', 'j.osc12In'],
        ],
        listen:
          'every note starting flat and bending up to pitch, in step with the filter’s “wow”, because Envelope 2 drives both. Change Envelope 2’s D to lengthen both together.',
      },
      {
        title: 'Punchy loudness and a little slide',
        module: 'amp',
        why: 'Envelope 1 shapes loudness, set tight for a funk line. A touch of portamento lets notes lean into each other.',
        set: {
          'env1.a': 0,
          'env1.d': 6,
          'env1.s': 7,
          'env1.r': 3.8,
          'porta.time': 1,
        },
        notes: {
          'env1.a': 'full level at once, for punch.',
          'env1.s': 'a small dip after the hit, then a solid held level.',
          'env1.r': 'notes stop cleanly, leaving gaps in the groove.',
          'porta.time': 'a short slide between notes, separate from the scoop.',
        },
        listen: 'tight, punchy notes with the scoop on top and a slight slur between them.',
      },
      {
        title: 'Drive',
        module: 'fx',
        why: 'The overdrive, after the filter, rounds off the resonant peak and adds weight to the low end.',
        set: {
          'od.drive': 4,
          'od.tone': 4.5,
          'od.level': 7.5,
        },
        notes: {
          'od.drive': 'moderate grit. More gets fuzzier and more compressed.',
          'od.tone': 'slightly dark, keeping the bottom full.',
          'od.level': 'the output of the stage.',
        },
        listen:
          'a thicker, rounder bass. Set DRIVE to 0 to hear the thinner, whistlier peak without it.',
      },
    ],
    context: {
      'att.1':
        'In this sound this is how far below pitch each note starts. At 3 it is about five semitones; at 5 it is about an octave.',
      'env2.d':
        'The length of both the scoop and the filter’s "wow", because Envelope 2 drives both.',
      'vcf.envDepth': 'The size of the filter’s "wow". It does not change the pitch scoop.',
      'vcf.reso': 'The rubbery, vocal quality of the filter movement.',
      'vcf.freq': 'Where the filter rests once the envelope has died away.',
      'porta.time': 'A slide between notes, separate from the scoop.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Move between 0 and 5',
        hear: 'From no bend, through a funky scoop, to a comic octave swoop on every note.',
      },
      {
        id: 'env2.d',
        try: 'Lengthen to 6.5',
        hear: 'The scoop and the filter sweep both slow down, so each note yawns up to pitch.',
      },
      {
        id: 'env2.s',
        try: 'Raise to 4',
        hear: 'Held notes now stay flat and bright, and only reach true pitch after you let go. It shows that the inverter follows Envelope 2 exactly.',
      },
      {
        id: 'vcf.reso',
        try: 'Raise to 7.5',
        hear: 'A much more pronounced, squelching "wow".',
      },
    ],
  },
  {
    id: 'env-res-bubble-bass',
    name: 'Bubbling Resonance Bass',
    ref: 'Each note opens with a resonant "bwip" and settles round: Bernie Worrell’s Minimoog bass on Parliament’s "Flash Light"',
    artist: 'Parliament',
    tags: ['bass', 'p-funk', 'funk', '70s'],
    level: 2,
    blurb:
      'Fat funk bass in which each note starts with a resonant "bwip" and settles into a round tone.',
    how: 'Bernie Worrell played the "Flash Light" bass on a Minimoog. This version uses a Neutron trick to get the bubbling front of each note. Normally resonance is fixed by the RESO knob. Here Envelope 2 is patched into the RES jack, so resonance rises sharply at the start of each note and falls away with the envelope. The same envelope opens the cutoff through ENV DEPTH, so the note starts bright and whistling and ends round and plain.',
    bpm: 108,
    riff: [
      [0, 36, 0.3],
      [0.5, 36, 0.2],
      [0.75, 39, 0.2],
      [1, 41, 0.45],
      [1.75, 43, 0.2],
      [2, 46, 0.7],
      [3, 34, 0.3],
      [3.5, 31, 0.3],
    ],
    steps: [
      {
        title: 'A saw with a square an octave below',
        module: 'osc',
        why: 'A sawtooth with a square an octave below gives a fat funk bass: buzz on top and a solid, hollow bottom.',
        set: {
          'osc.mix': -1.5,
          'osc1.shape': 2,
          'osc1.range': '16',
          'osc2.shape': 1,
          'osc2.width': 5,
          'osc2.range': '32',
          'osc2.tune': 0,
        },
        notes: {
          'osc.mix': 'the crossfader between the two oscillators, a little left, so the saw leads.',
          'osc2.shape': 'bright and buzzy, an octave below the default.',
          'osc2.range': 'the lowest octave, a hollow square that fills in the sub.',
          'osc2.tune': 'in tune with Oscillator 1.',
        },
        listen:
          'a big, buzzy bass. Turn OSC MIX left and right to hear the balance between the saw and the square.',
      },
      {
        title: 'Low filter, modest resonance',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is set to the tone each note settles to: low and round with only a slight edge.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 4.7,
          'vcf.reso': 3,
          'vcf.keyTrk': false,
        },
        notes: {
          'vcf.freq': 'the resting tone. Lower is rounder and more of a sub bass.',
          'vcf.reso':
            'resonance, a boost at the cutoff. Keep it at 3.5 or below, because a later cable adds to it and too much tips into a whistle.',
          'vcf.keyTrk': 'the cutoff does not follow the keys.',
        },
        listen: 'a dark, round bass with little movement.',
      },
      {
        title: 'Envelope 2 opens the filter',
        module: 'env',
        why: 'Envelope 2, the filter envelope, gives each note a short, bright front by pushing the cutoff up and letting it fall back.',
        set: {
          'vcf.envDepth': 4.5,
          'env2.a': 0,
          'env2.d': 5.4,
          'env2.s': 1.5,
          'env2.r': 4.5,
        },
        notes: {
          'vcf.envDepth': 'how far the cutoff jumps, more than three octaves.',
          'env2.a': 'opens instantly on the beat.',
          'env2.d': 'the length of the bright front. Longer makes a slower “wow”.',
          'env2.s': 'how much extra brightness a held note keeps.',
          'env2.r': 'a quick close after release.',
        },
        listen: 'a bright “wow” at the start of each note, then the tone rounding off.',
      },
      {
        title: 'Patch ENV 2 → RES',
        module: 'patch',
        why: 'Resonance is usually fixed by the RESO knob. This cable lets Envelope 2 raise it on each note too, so the front of every note whistles and bubbles before settling. Cable ENV 2 → RES: adds Envelope 2 to the RESO setting; it does not replace anything. No knob sets its depth. At the envelope’s peak it is like turning RESO from 3 up to about 8.5, just short of whistling, then it falls back as the envelope decays.',
        set: {},
        cables: [['j.env2', 'j.res']],
        listen:
          'the front of each note changing from a bright “wow” to a sharper, bubbling “bwip”. ENV DEPTH changes the cutoff jump but not this resonance movement.',
      },
      {
        title: 'Tight loudness, drive and slide',
        module: 'amp',
        why: 'Envelope 1 shapes loudness and keeps the notes tight. Drive and a short glide finish the funk feel.',
        set: {
          'env1.a': 0,
          'env1.d': 6,
          'env1.s': 8,
          'env1.r': 3.8,
          'od.drive': 3.5,
          'od.tone': 4.5,
          'od.level': 7.5,
          'porta.time': 0.8,
        },
        notes: {
          'env1.r': 'instant attack, a solid held level and a quick stop, so notes stay separate.',
          'od.level':
            'overdrive after the filter fattens the low end; TONE slightly dark keeps it round.',
          'porta.time': 'short slides between notes.',
        },
        listen: 'punchy notes with clean gaps and a slight slur between them.',
      },
    ],
    context: {
      'vcf.reso':
        'In this sound this is the resonance each note settles to. Envelope 2 adds to it, so keep it at 3.5 or below or the peak will tip into a whistle.',
      'env2.d': 'The length of the "bwip": Envelope 2 drives both the cutoff and the resonance.',
      'env2.s': 'How much extra brightness and resonance a held note keeps.',
      'vcf.envDepth':
        'How far the cutoff jumps at the start of each note. The resonance movement is not affected by this knob.',
      'vcf.freq': 'The resting tone. Lower is rounder and more of a sub bass.',
      'osc.mix': 'The balance between the sawtooth and the square an octave below.',
    },
    tweaks: [
      {
        id: 'vcf.reso',
        try: 'Raise to 4.5',
        hear: 'The front of each note now crosses into self-oscillation and you hear a brief falling whistle.',
      },
      {
        id: 'env2.d',
        try: 'Move between 4 and 6.5',
        hear: 'From a tiny click of resonance to a long, vowel-like sweep.',
      },
      {
        id: 'vcf.envDepth',
        try: 'Turn down to 0',
        hear: 'The cutoff stays put and only the resonance moves: a subtle sharpening at the front of each note.',
      },
      {
        id: 'vcf.mode',
        try: 'Press MODE for band-pass',
        hear: 'The low end goes and the bubbling front becomes the whole sound, closer to a clavinet.',
      },
    ],
  },
  {
    id: 'fretless-slide-bass',
    name: 'Sliding Fretless-Style Bass',
    ref: 'A soft, round bass that slides between notes and blooms just after each one starts, as a fretless bass does',
    artist: '1980s fretless bass',
    tags: ['bass', 'new wave', 'art pop', 'british', '80s'],
    level: 2,
    blurb: 'Soft, round bass that slides between notes and swells slightly after each one starts.',
    how: 'The model is a fretless bass guitar, not a synth: with no frets the player slides freely between notes, and each note has a soft "mwah" as it blooms. Here a tone between triangle and sine supplies the roundness, PORTA TIME gives the slides, and Envelope 2 with a slow attack opens the filter a little after each note starts. The patch cable sets how much the filter follows the keyboard. The KEY TRK button is all or nothing, but ASSIGN carries the keyboard pitch as a voltage, and through FREQ MOD the MOD DEPTH knob can dial in any amount.',
    bpm: 96,
    riff: [
      [0, 38, 0.9],
      [1, 45, 0.4],
      [1.5, 50, 1.2],
      [3, 48, 0.4],
      [3.5, 43, 0.4],
      [4, 41, 1.4],
      [5.5, 36, 0.4],
      [6, 38, 1.8],
    ],
    steps: [
      {
        title: 'A round tone with a little edge',
        module: 'osc',
        why: 'A round tone is the base of a fretless-style bass, with a little sawtooth blended in so the filter has something to shape.',
        set: {
          'osc.mix': -3,
          'osc1.shape': 3.3,
          'osc1.range': '16',
          'osc2.shape': 2,
          'osc2.range': '16',
          'osc2.tune': 0,
        },
        notes: {
          'osc.mix': 'the crossfader, mostly Oscillator 1. More to the right adds edge.',
          'osc1.shape':
            'SHAPE blends between waves. Between triangle and sine is soft and round; towards saw it is more like a fretted bass played with a pick.',
          'osc2.tune': 'a quiet, bright layer at the same pitch.',
          'osc2.range': 'bass octave.',
        },
        listen: 'a soft, round, slightly woody bass tone.',
      },
      {
        title: 'Long slides',
        module: 'glide',
        why: 'Portamento makes every note slide from the one before. On a fretless bass that slide is the signature.',
        set: {
          'porta.time': 2.2,
        },
        notes: {
          'porta.time':
            'about half a second per slide. Wide jumps become long, audible glides. Try shorter values for faster lines.',
        },
        listen: 'the pitch sliding between every pair of notes, most obvious on big intervals.',
      },
      {
        title: 'The "mwah"',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) rests fairly low, and Envelope 2, the filter envelope, opens it a moment after each note starts. That delayed bloom is the “mwah”.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 5.9,
          'vcf.reso': 3.5,
          'vcf.keyTrk': false,
          'vcf.envDepth': 2.2,
          'env2.a': 5.5,
          'env2.d': 6.2,
          'env2.s': 3,
          'env2.r': 5,
        },
        notes: {
          'vcf.freq': 'the cutoff at middle C.',
          'vcf.reso': 'a slightly vocal edge on the swell.',
          'vcf.keyTrk': 'tracking is set by cable in the next step instead.',
          'vcf.envDepth': 'the size of the bloom.',
          'env2.a': 'the brightness arrives just after the note starts.',
          'env2.r': 'it eases back to a lower level while held.',
        },
        listen:
          'each note opening up just after it begins. Change Envelope 2’s A to move the “mwah”.',
      },
      {
        title: 'Patch ASSIGN → FREQ MOD',
        module: 'patch',
        why: 'KEY TRK is all or nothing. This cable gives a partial amount instead, so high notes do not sound dull without getting as bright as full tracking would make them. Cable ASSIGN → FREQ MOD: ASSIGN carries the keyboard pitch as a voltage. It replaces the LFO that normally feeds FREQ MOD. FREQ set higher: the voltage is zero at middle C and negative below it, so in the bass register it pulls the cutoff down. That is why FREQ sits a little higher than you might expect. It follows the slides too.',
        set: {
          'vcf.modDepth': 1,
        },
        notes: {
          'vcf.modDepth':
            'how closely the cutoff follows the keys. 2 would be exactly octave for octave; 1 is half as much; 0 is none.',
        },
        cables: [['j.assign', 'j.freqMod']],
        listen:
          'high notes keeping some brightness. Set MOD DEPTH to 0 and play up the neck to hear them go dull.',
      },
      {
        title: 'Soft start, gentle drive',
        module: 'amp',
        why: 'Envelope 1 shapes loudness, with just enough attack to take the click off. The drive stays gentle to keep it round.',
        set: {
          'env1.a': 2.5,
          'env1.d': 6.5,
          'env1.s': 7,
          'env1.r': 5,
          'od.drive': 2.5,
          'od.tone': 3.5,
          'od.level': 8,
        },
        notes: {
          'env1.a': 'a few milliseconds to soften the start.',
          'env1.s': 'a slow dip to a solid held level.',
          'env1.r': 'a short fade after release.',
          'od.level': 'low overdrive with TONE left of centre adds warmth without edge.',
        },
        listen: 'soft, round notes with no click at the start.',
      },
    ],
    context: {
      'porta.time':
        'In this sound the slide is what suggests a fretless neck. Try shorter values for faster lines.',
      'vcf.modDepth':
        'How closely the cutoff follows the keyboard, because FREQ MOD now carries the keyboard pitch. 0 is none, 1 is half, 2 is full.',
      'env2.a': 'The delay before each note blooms. This is the "mwah".',
      'vcf.envDepth': 'The size of the bloom.',
      'vcf.freq':
        'The cutoff at middle C. Bass notes sit below this because the keyboard voltage is negative down there.',
      'osc1.shape':
        'Between triangle and sine for roundness. Towards saw is more like a fretted bass played with a pick.',
      'osc.mix': 'How much of Oscillator 2’s sawtooth is blended in for edge.',
    },
    tweaks: [
      {
        id: 'vcf.modDepth',
        try: 'Compare 0, 1 and 2 while the riff plays',
        hear: 'At 0 the low and high notes pass through the same fixed filter, so the high ones are duller. At 2 every note is equally bright.',
      },
      {
        id: 'porta.time',
        try: 'Move between 1 and 3.5',
        hear: 'From quick fingered slides to slow glides that barely arrive before the next note.',
      },
      {
        id: 'env2.a',
        try: 'Raise to 7',
        hear: 'The bloom arrives later and more slowly: an exaggerated "mwaaah".',
      },
      {
        id: 'osc.mix',
        try: 'Turn to 0',
        hear: 'More sawtooth: a brighter, more nasal bass with a stronger filter swell.',
      },
    ],
  },
  {
    id: 'opening-ramp-seq',
    name: 'Slowly Opening Sequence',
    ref: 'An echoing bass sequence whose filter creeps open over fifteen seconds: the Berlin School of Tangerine Dream’s "Phaedra"',
    artist: 'Tangerine Dream',
    tags: ['seq', 'krautrock', 'berlin school', 'prog', '70s'],
    level: 2,
    blurb:
      'Steady, echoing bass sequence whose filter opens over a quarter of a minute, then shuts and starts again.',
    how: 'Tangerine Dream’s mid-70s records are built on a Moog modular sequencer looping a short bass pattern while the filter is opened very gradually. The Neutron has no sequencer, so the riff (or your own sequencer) plays the notes. The slow opening is an LFO set to a rising sawtooth at its slowest speeds. The cable matters: the normal LFO connection swings both above and below the FREQ setting, but LFO UNI only goes upwards from zero, so FREQ becomes the closed position and the ramp only ever opens the filter from there. An echo timed to the pattern doubles the notes.',
    bpm: 120,
    riff: [
      [0, 40, 0.2],
      [0.25, 40, 0.2],
      [0.5, 52, 0.2],
      [0.75, 43, 0.2],
      [1, 47, 0.2],
      [1.25, 40, 0.2],
      [1.5, 50, 0.2],
      [1.75, 47, 0.2],
      [2, 40, 0.2],
      [2.25, 40, 0.2],
      [2.5, 52, 0.2],
      [2.75, 43, 0.2],
      [3, 47, 0.2],
      [3.25, 40, 0.2],
      [3.5, 55, 0.2],
      [3.75, 47, 0.2],
    ],
    steps: [
      {
        title: 'Saw and square together',
        module: 'osc',
        why: 'Two oscillators at the same pitch give the thick, slightly hollow tone of a big modular bass.',
        set: {
          'osc.mix': -1.5,
          'osc1.shape': 2,
          'osc1.range': '16',
          'osc2.shape': 1,
          'osc2.width': 5,
          'osc2.range': '16',
          'osc2.tune': 0.05,
        },
        notes: {
          'osc.mix': 'the crossfader between the two oscillators, a little left, so the saw leads.',
          'osc1.shape': 'bright and buzzy.',
          'osc2.width': 'a square, hollow and woody.',
          'osc2.range': 'an octave down, in bass range.',
          'osc2.tune': 'a touch sharp, so the two beat slowly against each other.',
        },
        listen: 'a full bass tone with a slow swirl on held notes.',
      },
      {
        title: 'Short notes',
        module: 'amp',
        why: 'Envelope 1 shapes loudness. With no sustain each sixteenth note becomes a separate thump, which a fast sequence needs.',
        set: {
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 0,
          'env1.r': 4.2,
        },
        notes: {
          'env1.a': 'the note hits at once.',
          'env1.s': 'it fades to silence over about 150 ms even with the key held.',
          'env1.r': 'a quick tail after release.',
        },
        listen:
          'the pattern turning into clear, separate notes. Turn D up and the notes run together.',
      },
      {
        title: 'Filter nearly shut, with a small pluck',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) starts nearly shut. Envelope 2, the filter envelope, gives each note a small pluck so the pattern stays audible even at its darkest.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 4.5,
          'vcf.reso': 4.5,
          'vcf.keyTrk': false,
          'vcf.envDepth': 2.5,
          'env2.a': 0,
          'env2.d': 4.4,
          'env2.s': 0,
          'env2.r': 4.2,
        },
        notes: {
          'vcf.freq': 'the closed position, where each cycle of the sweep will start.',
          'vcf.reso': 'a vocal peak that will travel upwards as the filter opens.',
          'vcf.keyTrk': 'cutoff fixed.',
          'vcf.envDepth': 'Envelope 2 flicks the filter open a couple of octaves.',
          'env2.r': 'an instant, short flick.',
        },
        listen: 'muffled notes with a small pluck at the front of each.',
      },
      {
        title: 'Patch LFO UNI → FREQ MOD',
        module: 'patch',
        why: 'The LFO (low-frequency oscillator), a slow wave that moves other settings, becomes a very slow ramp that opens the filter over about 16 seconds. Cable LFO UNI → FREQ MOD: the normal LFO feed swings above and below FREQ. LFO UNI only goes upwards from zero, so FREQ becomes the closed position and the ramp only opens from there.',
        set: {
          'vcf.modDepth': 7,
          'lfo.shape': 2,
          'lfo.rate': 1,
          'lfo.keySync': false,
        },
        notes: {
          'vcf.modDepth':
            'the top of the ramp is three and a half octaves above FREQ, about 3 kHz.',
          'lfo.shape':
            'opens slowly and snaps shut. Reverse saw (4) snaps open and closes slowly; triangle (1) is even.',
          'lfo.rate': 'one cycle every 16 seconds. At 0 about 50 seconds; at 2 about 5.',
          'lfo.keySync': 'the ramp runs free.',
        },
        cables: [['j.lfoUni', 'j.freqMod']],
        listen: 'the pattern brightening steadily, the peak rising with it, then snapping shut.',
      },
      {
        title: 'Echo in time',
        module: 'fx',
        why: 'The analogue delay doubles the pattern, and a little drive adds weight.',
        set: {
          'delay.time': 8.35,
          'delay.repeats': 5,
          'delay.mix': 3.5,
          'od.drive': 3.5,
          'od.tone': 4.5,
          'od.level': 7.5,
        },
        notes: {
          'delay.time':
            'about a dotted eighth at 120 bpm, so each echo lands between the played notes. At another tempo, retune it by ear until the echoes fall between the notes.',
          'delay.mix': 'several echoes at a clear but lower level.',
          'od.level': 'moderate overdrive, slightly dark, for body.',
        },
        listen: 'the pattern sounding twice as busy. Turn MIX to 0 to hear the plain line.',
      },
    ],
    context: {
      'lfo.rate':
        'In this sound this is how long one opening takes: about 16 seconds at 1, about 50 seconds at 0, about 5 seconds at 2.',
      'lfo.shape':
        'Saw (2) opens slowly and snaps shut. Reverse saw (4) snaps open and closes slowly. Triangle (1) opens and closes evenly.',
      'vcf.modDepth': 'How far the ramp opens the filter above FREQ.',
      'vcf.freq':
        'The closed position, where each cycle starts. With LFO UNI the filter never goes below this.',
      'vcf.envDepth':
        'The small pluck on each note, which keeps the pattern audible when the filter is closed.',
      'vcf.reso': 'Adds a vocal peak that travels upwards as the filter opens.',
      'delay.time':
        'Set to a dotted eighth at 120 bpm. If you change the tempo, retune this by ear until the echoes fall between the notes.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Raise to 2.5',
        hear: 'The whole opening takes about three seconds, so you can hear the shape of the ramp quickly.',
      },
      {
        id: 'lfo.shape',
        try: 'Turn to 1 (triangle)',
        hear: 'The filter closes as slowly as it opened, with no snap.',
      },
      {
        id: 'vcf.reso',
        try: 'Raise to 7',
        hear: 'A whistling peak climbs through the pattern as the filter opens.',
      },
      {
        id: 'delay.mix',
        try: 'Turn down to 0, then back to 3.5',
        hear: 'Without the echo the pattern is half as busy. The extra notes are all echoes.',
      },
    ],
  },
  {
    id: 'pinged-filter-bubbles',
    name: 'Bubbling Pinged Filter',
    ref: 'A stream of short, watery "bloops" at random pitches, like the bubbling synth under Talking Heads’ "Once in a Lifetime"',
    artist: 'Talking Heads',
    tags: ['seq', 'new wave', 'art rock', 'fx', '80s'],
    level: 3,
    blurb: 'Hold a key for a stream of short, watery "bloops", each at a different random pitch.',
    how: 'This patch has no oscillator in it. A filter with resonance set just below the point of whistling rings briefly when it is hit with a sudden voltage step, like a tapped wine glass. The LFO, set to a reverse sawtooth, is patched into VCF IN, and its sudden upward jump once per cycle is the tap. A copy of the LFO from MULT 1 clocks the sample-and-hold at the same moment, and the sample-and-hold moves the cutoff, so every bloop rings at a new pitch. The keys only open the amplifier and, through KEY TRK, shift the whole stream up or down.',
    bpm: 60,
    riff: [
      [0, 60, 1.9],
      [2, 55, 1.9],
    ],
    steps: [
      {
        title: 'A filter on the edge of whistling',
        module: 'filter',
        why: 'This patch has no oscillator in the final sound. The VCF (voltage-controlled filter) itself will make the bloops, by ringing each time it is tapped, so it is set right on the edge of whistling.',
        set: {
          'vcf.mode': 'bp',
          'vcf.freq': 6.2,
          'vcf.reso': 9,
          'vcf.keyTrk': true,
          'vcf.envDepth': 0,
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 10,
          'env1.r': 5,
        },
        notes: {
          'vcf.freq': 'the middle pitch of the bloops.',
          'vcf.reso':
            'how long each bloop will ring. At 8 they are dull taps; from about 9.3 the filter sings without stopping.',
          'vcf.keyTrk':
            'lets the keyboard shift the whole stream. An octave up the keys is an octave up in the bloops.',
          'vcf.envDepth': 'no envelope sweep.',
          'env1.r': 'the loudness envelope holds the amplifier fully open while a key is down.',
        },
        listen: 'for now, the sawtooth still, with a strong whistle on top.',
      },
      {
        title: 'Patch LFO → VCF IN',
        module: 'patch',
        why: 'The LFO (low-frequency oscillator), normally a slow modulation wave, is fed straight into the filter as its sound source. Its sudden jump once per cycle is the tap that makes the filter ring. Cable LFO → VCF IN: replaces the oscillators and noise at the filter’s input, so you no longer hear them. No knob sets its level.',
        set: {
          'lfo.shape': 4,
          'lfo.rate': 5.2,
          'lfo.keySync': false,
        },
        notes: {
          'lfo.shape':
            'jumps up, then ramps slowly down. The ramp is too slow to hear; each jump is one bloop. Square (3) would give two taps per cycle, one up and one down.',
          'lfo.rate': 'the number of bloops per second.',
          'lfo.keySync': 'the stream runs free.',
        },
        cables: [['j.lfo', 'j.vcfIn']],
        listen: 'eight identical, watery bloops a second while a key is held.',
      },
      {
        title: 'Patch S&H → FREQ MOD',
        module: 'patch',
        why: 'S&H (sample and hold) takes readings of noise and holds each one, giving random steps. Sent to the cutoff, the steps scatter the bloops across different pitches. Cable S&H → FREQ MOD: replaces the LFO that normally feeds FREQ MOD with the random steps.',
        set: {
          'vcf.modDepth': 3,
          'sh.rate': 6,
          'sh.glide': 0,
        },
        notes: {
          'vcf.modDepth':
            'how widely the pitches are scattered, up to an octave and a half either side of FREQ.',
          'sh.rate': 'for now the S&H runs on its own clock.',
          'sh.glide':
            'each new pitch jumps. Turn it up and each bloop bends from the last pitch to its own, which sounds more like water.',
        },
        cables: [['j.sh', 'j.freqMod']],
        listen:
          'bloops at different pitches, but some change pitch part-way through, because the two clocks do not line up.',
      },
      {
        title: 'Patch MULT 1 → S&H CLOCK',
        module: 'patch',
        why: 'The S&H is now clocked by the LFO itself, so it takes a new reading at exactly the moment the filter is tapped. Cable MULT 1 → S&H CLOCK: MULT copies whatever is at its input, which is the LFO when nothing is patched there. This replaces the S&H’s own clock, so its RATE knob stops doing anything.',
        set: {},
        cables: [['j.mult1', 'j.shClock']],
        listen:
          'every bloop now having exactly one pitch, with no mid-bloop jumps. Try LFO RATE to speed the stream up or slow it down.',
      },
      {
        title: 'Level and echo',
        module: 'fx',
        why: 'The ringing is quiet, so the overdrive stage brings it up. A short echo fills the gaps.',
        set: {
          'od.drive': 4,
          'od.tone': 5,
          'od.level': 8,
          'delay.time': 6.2,
          'delay.repeats': 4.5,
          'delay.mix': 3,
        },
        notes: {
          'od.level':
            'overdrive after the filter raises the level of the bloops and firms them up. LEVEL is the stage’s output, which everything passes through.',
          'delay.time': 'an analogue delay, short enough that echoes fall between the real bloops.',
          'delay.mix': 'a few echoes, quieter than the dry sound.',
        },
        listen:
          'extra, softer bloops scattered between the real ones. Turn MIX to 0 to hear the plain stream.',
      },
    ],
    context: {
      'lfo.rate': 'In this sound this is the number of bloops per second, about 8 here.',
      'lfo.shape':
        'Reverse saw gives one sharp jump per cycle. Square (3) gives two taps per cycle, one up and one down.',
      'vcf.reso':
        'How long each bloop rings. At 8 they are dull taps; from about 9.3 the filter sings without stopping.',
      'vcf.freq': 'The middle pitch of the bloops.',
      'vcf.modDepth':
        'How widely the pitches are scattered. It scales the FREQ MOD input, which is now the sample-and-hold.',
      'sh.glide':
        'At zero each bloop has a steady pitch. Turn it up and each one bends from the last pitch to its own, which sounds more like water.',
      'sh.rate': 'Does nothing once MULT 1 is patched into S&H CLOCK.',
      'vcf.keyTrk':
        'Lets the keyboard shift the whole stream: an octave up the keys is an octave up in the bloops.',
    },
    tweaks: [
      {
        id: 'sh.glide',
        try: 'Raise to 4',
        hear: 'Each bloop bends into its pitch: a dripping, bubbling sound.',
      },
      {
        id: 'lfo.rate',
        try: 'Move between 4 and 6.5',
        hear: 'From slow single drips to a fast, chattering burble.',
      },
      {
        id: 'vcf.reso',
        try: 'Move between 8 and 9.2',
        hear: 'The bloops go from short, dry taps to long, singing pings that overlap.',
      },
      {
        id: 'vcf.mode',
        try: 'Press MODE for low-pass',
        hear: 'Each tap gains a low thump beneath the ring, like a tuned drum.',
      },
    ],
  },
  {
    id: 'notch-phase-pad',
    name: 'Phased Notch Pad',
    ref: 'A bright two-note pad with a hollow notch drifting through it, from the phased space rock of Gong and Steve Hillage',
    artist: 'Gong',
    tags: ['pad', 'space rock', 'prog', 'psychedelic', '70s'],
    level: 3,
    blurb:
      'Bright two-note pad with a hollow gap that drifts slowly up and down through it, like a phaser pedal.',
    how: '1970s space rock ran string machines and synths through phaser pedals, which cut moving gaps out of the sound. The Neutron’s MODE button offers low-pass, band-pass and high-pass, but the patch bay can make a fourth type. The VCF 2 jack always carries a different filter type from the main output: with MODE on low-pass, it carries high-pass. Add the two in a summer and you have everything below the cutoff plus everything above it, with a gap at the cutoff itself. That is a notch filter. Send the sum into OD IN and move the cutoff with a slow LFO, and the gap drifts through the pad.',
    bpm: 60,
    riff: [
      [0, 52, 3.8],
      [0, 59, 3.8],
      [4, 50, 3.8],
      [4, 57, 3.8],
    ],
    steps: [
      {
        title: 'Two bright sawtooths, two notes',
        module: 'osc',
        why: 'A notch is easiest to hear on a sound with lots of harmonics, so two bright sawtooths start the pad. PARAPHONIC lets it play two-note chords.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 2,
          'osc1.range': '8',
          'osc2.shape': 2,
          'osc2.range': '8',
          'osc2.tune': 0.05,
          'osc.para': true,
        },
        notes: {
          'osc.mix':
            'the crossfader between the two oscillators, at the centre for an equal blend.',
          'osc2.range': 'bright, buzzy, same octave.',
          'osc2.tune': 'slightly sharp, so held notes beat gently.',
          'osc.para':
            'hold two keys and each oscillator takes one. They still share one filter and one amplifier.',
        },
        listen: 'a bright, buzzy two-note chord.',
      },
      {
        title: 'Slow loudness',
        module: 'amp',
        why: 'Envelope 1 shapes loudness. A slow attack and long release let chords fade in and overlap, as a pad should.',
        set: {
          'env1.a': 7.2,
          'env1.d': 6,
          'env1.s': 9,
          'env1.r': 7.5,
        },
        notes: {
          'env1.a': 'each chord swells in over a third of a second.',
          'env1.s': 'nearly full level while held.',
          'env1.r': 'chords fade out slowly, running into the next one.',
        },
        listen: 'soft swells instead of hard starts. Shorten R to hear the chords separate.',
      },
      {
        title: 'Low-pass in the middle of the range',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is set to low-pass in the middle of the range. MODE has to be low-pass here, because that makes the second filter output, VCF 2, carry high-pass for the next step.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 6,
          'vcf.reso': 2.5,
          'vcf.keyTrk': false,
          'vcf.envDepth': 0,
        },
        notes: {
          'vcf.mode': 'on high-pass, VCF 2 would be band-pass and the sum would be something else.',
          'vcf.freq': 'later the centre of the gap’s travel.',
          'vcf.reso':
            'will set the width of the gap. Low gives a wide, obvious gap; high a narrow one that is harder to hear.',
          'vcf.envDepth': 'the cutoff stays fixed.',
        },
        listen: 'for now, just a dull pad.',
      },
      {
        title: 'Patch VCF 1 → SUM 1(A), VCF 2 → SUM 1(B), SUM 1 → OD IN',
        module: 'patch',
        why: 'Adding low-pass and high-pass together gives everything below the cutoff plus everything above it, with a gap at the cutoff itself. That is a notch filter, a type the MODE button does not offer. Cable SUM 1 → OD IN: replaces the overdrive’s usual input (the filter’s main output) with summer 1. Cables VCF 1 → SUM 1(A), VCF 2 → SUM 1(B): put the low-pass and high-pass outputs into the summer. No knob sets the balance: they are added equally.',
        set: {},
        cables: [
          ['j.vcf1', 'j.sum1A'],
          ['j.vcf2', 'j.sum1B'],
          ['j.sum1', 'j.odIn'],
        ],
        listen:
          'the pad suddenly bright again, because the highs are back, but with a hollow gap around 800 Hz.',
      },
      {
        title: 'Move the gap with the LFO',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator), a slow wave that moves other settings, carries the gap up and down through the chord, like a phaser pedal.',
        set: {
          'vcf.modDepth': 3.5,
          'lfo.rate': 2.2,
          'lfo.shape': 1,
          'lfo.keySync': false,
        },
        notes: {
          'vcf.modDepth':
            'the LFO is still wired to the cutoff through this knob. At 3.5 the gap travels an octave and three-quarters each way.',
          'lfo.rate': 'one cycle about every four seconds.',
          'lfo.shape': 'an even sweep up and down.',
          'lfo.keySync': 'the sweep runs free across chords.',
        },
        listen:
          'a slow “swoosh” through the held chord. Turn MOD DEPTH to 0 and the gap stops at 800 Hz.',
      },
      {
        title: 'Space',
        module: 'fx',
        why: 'Drive stays low so the gap stays clean, and a long echo adds space.',
        set: {
          'od.drive': 1.5,
          'od.tone': 5.5,
          'od.level': 6.5,
          'delay.time': 8.5,
          'delay.repeats': 5,
          'delay.mix': 3,
        },
        notes: {
          'od.level':
            'nearly clean. Distortion after a notch fills the gap back in. LEVEL sets the volume from the stage.',
          'delay.time': 'a long analogue delay.',
          'delay.mix': 'several echoes, below the dry pad.',
        },
        listen:
          'the sweeping chord trailing into a wash of echoes. Turn DRIVE up to 6 to hear the notch fade.',
      },
    ],
    context: {
      'vcf.mode':
        'In this sound MODE must be on low-pass, so that VCF 2 carries high-pass and the two add up to a notch. On high-pass, VCF 2 is band-pass and the sum is something else.',
      'vcf.reso':
        'The width of the gap. Low RESO gives a wide, obvious gap; high RESO gives a narrow one that is harder to hear.',
      'vcf.freq': 'The centre of the gap’s travel.',
      'vcf.modDepth': 'How far the LFO carries the gap up and down.',
      'lfo.rate': 'The speed of the sweep, about four seconds per cycle here.',
      'od.drive': 'Kept low. Distortion after a notch fills the gap back in.',
      'osc.para': 'Lets two held keys sound as two notes, one per oscillator.',
    },
    tweaks: [
      {
        id: 'vcf.reso',
        try: 'Move between 1 and 8',
        hear: 'The gap goes from wide and hollow to a thin slot that is barely audible.',
      },
      {
        id: 'lfo.rate',
        try: 'Raise to 4',
        hear: 'A faster, more obvious phaser sweep, twice a second.',
      },
      {
        id: 'vcf.mode',
        try: 'Press MODE for band-pass',
        hear: 'VCF 2 changes to low-pass, so the sum is now a low-pass with a boosted band: a darker pad with a moving peak instead of a moving gap.',
      },
      {
        id: 'od.drive',
        try: 'Raise to 6',
        hear: 'The distortion restores the missing harmonics and the phasing mostly disappears.',
      },
    ],
  },
  {
    id: 'neg-lfo-flange-keys',
    name: 'Flanged Pulse Keys',
    ref: 'A plain, cold keyboard tone with a slow metallic flange sweeping through it, from the chilly side of early-1980s post-punk',
    artist: 'Post-punk',
    tags: ['keys', 'post-punk', 'new wave', 'british', '80s'],
    level: 2,
    blurb: 'Plain, cold keyboard tone with a metallic sweep moving slowly through it.',
    how: 'Flanging usually comes from an effects unit; this patch gets a similar sweep from the Neutron’s own delay. A flanger is a very short delay, under about 15 ms, mixed equally with the dry sound while its time moves slowly. The TIME knob stops at 25 ms, which is too long. The DELAY TIME jack can push it lower, but only with a voltage that goes downwards. So LFO UNI, which runs from zero upwards, goes through the inverter to become zero downwards, and that sweeps the delay from 25 ms down to about 9 ms and back. High REPEATS make the sweep ring.',
    bpm: 100,
    riff: [
      [0, 52, 0.9],
      [1, 59, 0.9],
      [2, 57, 0.9],
      [3, 55, 1.4],
      [4.5, 50, 0.4],
      [5, 54, 0.9],
      [6, 57, 1.8],
    ],
    steps: [
      {
        title: 'A thin pulse with a saw',
        module: 'osc',
        why: 'Flanging needs plenty of harmonics to work on, so the tone starts thin and bright: a narrow pulse with a sawtooth at the same pitch.',
        set: {
          'osc.mix': -2,
          'osc1.shape': 1,
          'osc1.width': 3.5,
          'osc1.range': '8',
          'osc2.shape': 2,
          'osc2.range': '8',
          'osc2.tune': 0.04,
        },
        notes: {
          'osc.mix': 'the crossfader between the two oscillators, a little left.',
          'osc1.width':
            'a slightly nasal pulse. Narrower is thinner and brighter, which shows the flanging more.',
          'osc2.tune': 'a sawtooth a touch sharp.',
          'osc2.range': 'same octave.',
        },
        listen: 'a plain, cold, buzzy tone.',
      },
      {
        title: 'Simple keyboard shape',
        module: 'amp',
        why: 'Envelope 1 (loudness) and the VCF (voltage-controlled filter, with Envelope 2 as its envelope) are set for simple keyboard playing.',
        set: {
          'env1.a': 0.5,
          'env1.d': 7,
          'env1.s': 5,
          'env1.r': 6,
          'vcf.mode': 'lp',
          'vcf.freq': 7.2,
          'vcf.reso': 1.5,
          'vcf.keyTrk': true,
          'vcf.envDepth': 1.5,
          'env2.a': 0,
          'env2.d': 6,
          'env2.s': 2,
          'env2.r': 5,
        },
        notes: {
          'env1.r': 'an instant start, a slow fall to half level, a moderate fade on release.',
          'vcf.freq': 'fairly open. Flanging is clearest on a bright sound.',
          'vcf.keyTrk': 'a slight peak, and high notes stay bright.',
          'vcf.envDepth': 'a slight pluck at the start of each note.',
        },
        listen: 'a plain keyboard sound, a little brighter at the front of each note.',
      },
      {
        title: 'The shortest delay, at half mix',
        module: 'fx',
        why: 'A flanger is a very short delay mixed equally with the dry sound. Here the analogue delay is set as short as its knob allows.',
        set: {
          'delay.time': 0,
          'delay.repeats': 6.5,
          'delay.mix': 5,
          'od.drive': 1,
        },
        notes: {
          'delay.time':
            'the longest the delay will get later; a cable will only shorten it. Keep it near 0: above about 2 the effect turns into a wobbly doubling.',
          'delay.repeats':
            'feeds the delay back into itself. Low is gentle and hollow; high is metallic and jet-like.',
          'delay.mix': 'dry and delayed equal, which gives the deepest effect.',
        },
        listen: 'a fixed, slightly metallic colour, like playing in a short pipe.',
      },
      {
        title: 'Patch LFO UNI → INVERT IN',
        module: 'patch',
        why: '25 ms is too long for flanging, and the DELAY TIME jack can only push it lower with a voltage that goes downwards. So the LFO (low-frequency oscillator) is turned upside down first. Cable LFO UNI → INVERT IN: LFO UNI runs from zero upwards. This replaces the inverter’s usual input, Envelope 2, so INVERT now runs from zero down to full negative and back.',
        set: {
          'lfo.rate': 2.5,
          'lfo.shape': 1,
          'lfo.keySync': false,
        },
        notes: {
          'lfo.rate': 'about three seconds per cycle, the speed of the sweep.',
          'lfo.shape': 'an even sweep up and down.',
          'lfo.keySync': 'runs free.',
        },
        cables: [['j.lfoUni', 'j.invertIn']],
        listen: 'no change yet, because INVERT is not connected to anything.',
      },
      {
        title: 'Patch INVERT → DELAY TIME',
        module: 'patch',
        why: 'The inverted LFO now shortens the delay and lets it lengthen again. The moving, hollow sweep this makes is flanging. Cable INVERT → DELAY TIME: adds the inverted LFO to the TIME knob’s setting. No knob sets its depth. At full negative it shortens the delay by one and a half octaves, from 25 ms to about 9 ms.',
        set: {},
        cables: [['j.invert', 'j.delayTime']],
        listen:
          'the metallic colour climbing and falling once every three seconds. Hold a chord and turn REPEATS between 3 and 8 to hear it go from a gentle swirl to a jet-like whoosh.',
      },
    ],
    context: {
      'delay.time':
        'In this sound this is the longest the delay gets. The inverted LFO only shortens it from here. Keep it near zero: above about 2 the effect turns into a wobbly doubling.',
      'delay.repeats':
        'How strongly the sweep rings. Low is a gentle, hollow movement; high is a metallic, jet-like whoosh.',
      'delay.mix': 'At 5 dry and delayed are equal, which gives the deepest flanging.',
      'lfo.rate': 'The speed of the sweep, about three seconds per cycle here.',
      'lfo.shape': 'Triangle gives an even sweep up and down.',
      'osc1.width': 'A narrower pulse is thinner and brighter, which shows the flanging more.',
      'vcf.freq': 'Overall brightness. Flanging is clearest on a bright sound.',
    },
    tweaks: [
      {
        id: 'delay.repeats',
        try: 'Move between 2 and 8.5',
        hear: 'From a soft, chorus-like movement to a sharp, ringing sweep.',
      },
      {
        id: 'lfo.rate',
        try: 'Lower to 1.5',
        hear: 'One sweep takes about nine seconds, so it sounds less like an effect and more like the tone slowly changing.',
      },
      {
        id: 'delay.time',
        try: 'Raise to 3',
        hear: 'The delay is now long enough to hear as a separate, slightly out-of-tune copy: doubling instead of flanging.',
      },
      {
        id: 'delay.mix',
        try: 'Turn to 10',
        hear: 'Only the delayed sound is left. Most of the hollow sweep goes, and what remains is a gentle pitch wobble with a faint ring from REPEATS.',
      },
    ],
  },
  {
    id: 'soft-sustain-keys',
    name: 'Soft Sustained Electric Keys',
    ref: 'Warm, rounded chords with a soft front and a long sustain over a quiet echo, like the Prophet-5 that opens Radiohead’s “Everything in Its Right Place”',
    artist: 'Radiohead',
    tags: ['keys', 'art rock', 'electronic', '00s'],
    level: 1,
    blurb:
      'Warm, rounded keys with a soft front and a long sustain, playing two-note chords over a quiet echo.',
    how: 'The tone is kept plain on purpose. Oscillator 1 sits between triangle and sine, which is close to the rounded tone of an electric piano, and Oscillator 2 is a slightly brighter blend, a touch sharp. PARAPHONIC gives each of two held keys its own oscillator. A low-pass filter at about 600 Hz keeps it warm, and Envelope 2 opens it by two octaves for the first third of a second, so each chord starts a little brighter and then settles. A small amount of overdrive thickens the tone, and the delay repeats each chord quietly behind the next one.',
    bpm: 76,
    riff: [
      [0, 62, 1.4],
      [0, 69, 1.4],
      [1.5, 60, 0.9],
      [1.5, 67, 0.9],
      [2.5, 57, 1.4],
      [2.5, 65, 1.4],
      [4, 58, 1.9],
      [4, 65, 1.9],
      [6, 55, 1.8],
      [6, 62, 1.8],
    ],
    steps: [
      {
        title: 'Two rounded oscillators',
        module: 'osc',
        why: 'The tone is kept plain on purpose: two rounded oscillators close to the tone of an electric piano, with just a little edge.',
        set: {
          'osc.mix': -1.5,
          'osc1.shape': 3.4,
          'osc1.range': '8',
          'osc1.tune': 0,
          'osc2.shape': 2.7,
          'osc2.range': '8',
          'osc2.tune': 0.03,
        },
        notes: {
          'osc.mix': 'the crossfader between the two oscillators, a little left.',
          'osc1.shape':
            'SHAPE blends between waves. Almost no buzz. Towards 2 (saw) is brighter and reedier; towards 4 is pure and organ-like.',
          'osc2.shape': 'mostly triangle with some saw left in, for a little edge.',
          'osc2.tune': 'osc 2 a hair sharp, so the two drift slowly.',
        },
        listen: 'a soft, round tone with a gentle slow movement.',
      },
      {
        title: 'Switch on PARAPHONIC',
        module: 'mode',
        why: 'PARAPHONIC sits between mono and poly: two notes at once, one per oscillator, sharing one filter and one amplifier.',
        set: {
          'osc.para': true,
        },
        notes: {
          'osc.para':
            'hold two keys and each oscillator takes one. Hold one key and both play it. Both notes get the same envelope, so a second key played while the first is held does not get its own attack.',
        },
        listen:
          'two-note chords. Oscillator 2’s slightly brighter shape is now the tone of the second note.',
      },
      {
        title: 'A warm filter that opens a little on each chord',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) keeps it warm, and Envelope 2, the filter envelope, opens it briefly on each chord, like a key struck a bit harder.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 5.6,
          'vcf.reso': 1.5,
          'vcf.keyTrk': true,
          'vcf.envDepth': 2.5,
          'env2.a': 0,
          'env2.d': 5.8,
          'env2.s': 2,
          'env2.r': 5.5,
        },
        notes: {
          'vcf.freq': 'the main warmth control, where the filter rests once the front has passed.',
          'vcf.reso': 'a slight peak only.',
          'vcf.keyTrk': 'higher chords do not sound duller than low ones.',
          'vcf.envDepth':
            'Envelope 2 opens the filter by two octaves; more makes the front brighter.',
          'env2.r': 'the brighter front lasts about a third of a second.',
        },
        listen: 'a slightly brighter start on each chord that settles to a warm tone.',
      },
      {
        title: 'Soft front, long sustain',
        module: 'amp',
        why: 'Envelope 1 shapes loudness: a soft front, then a long, slow fall to a held level.',
        set: {
          'env1.a': 2.5,
          'env1.d': 7.5,
          'env1.s': 5,
          'env1.r': 6.5,
        },
        notes: {
          'env1.a': 'just enough to remove the click.',
          'env1.d': 'the note falls slowly after the start.',
          'env1.s':
            'a held chord settles at half level. Lower is more like a piano; higher more like an organ.',
          'env1.r': 'chords overlap slightly when you move between them.',
        },
        listen: 'chords that bloom and then sink gently while held.',
      },
      {
        title: 'A little drive and a quiet echo',
        module: 'fx',
        why: 'A little overdrive thickens the tone, and a quiet analogue delay repeats each chord faintly under the next.',
        set: {
          'od.drive': 2.5,
          'od.tone': 4.5,
          'od.level': 7.5,
          'delay.time': 7.6,
          'delay.repeats': 4.5,
          'delay.mix': 3,
        },
        notes: {
          'od.level': 'thickens without audible distortion; TONE slightly dark keeps it warm.',
          'delay.time': 'the gap between echoes.',
          'delay.repeats': 'a few echoes.',
          'delay.mix': 'the level of the echo, low under the dry keys.',
        },
        listen:
          'a soft shadow of each chord behind the next one. Turn MIX to 0 to hear the keys dry.',
      },
    ],
    context: {
      'osc1.shape':
        'In this sound 3.4 is a blend of triangle and sine. Turn towards 2 (saw) for a brighter, reedier key; towards 4 for a pure, organ-like tone.',
      'osc2.shape':
        'A little sawtooth in Oscillator 2 gives the chord some edge. In paraphonic mode this is the tone of the second note.',
      'osc.para':
        'Gives each of two held keys its own oscillator. One filter and one amplifier are shared, so both notes get the same envelope.',
      'vcf.freq':
        'Where the filter rests once the front of the chord has passed. This is the main warmth control.',
      'vcf.envDepth': 'How much brighter the front of each chord is than the rest of it.',
      'env2.d': 'How long the brighter front lasts.',
      'env1.s':
        'The level a held chord settles at. Lower makes it more like a piano; higher more like an organ.',
      'delay.mix': 'The level of the echo under the dry keys.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Move between 4.5 and 7',
        hear: 'From muffled and distant to clear and slightly reedy.',
      },
      {
        id: 'vcf.envDepth',
        try: 'Raise to 5',
        hear: 'A harder strike at the front of each chord, closer to a plucked sound.',
      },
      {
        id: 'osc2.tune',
        try: 'Raise to 0.1',
        hear: 'When one key plays both oscillators, the slow drift becomes an obvious, faster beating.',
      },
      {
        id: 'delay.repeats',
        try: 'Raise to 7',
        hear: 'The echoes last long enough to blur the chords into each other.',
      },
    ],
  },
  {
    id: 'cutoff-feedback-screech',
    name: 'Filter Feedback Screech',
    ref: 'A squealing band-pass ring, distorted and fed back to its own cutoff, as on Daft Punk’s "Rollin’ & Scratchin’"',
    artist: 'Daft Punk',
    tags: ['fx', 'french house', 'techno', '90s'],
    level: 2,
    blurb:
      'High, rasping screech from a ringing band-pass filter, made harsher by feeding the distorted sound back to the filter’s own cutoff.',
    how: 'That track is built around a resonant filter pushed until it squeals, then distorted. Here a low sawtooth goes into the band-pass filter with RESO at 9.2, just below the point where the filter whistles on its own (about 9.3). Every cycle of the sawtooth knocks the filter into ringing, so you hear a high ring at the cutoff, broken up at the speed of the low note, and the bass itself is gone. Heavy overdrive turns that into a hard buzz. One cable then sends the overdrive’s output back into FREQ MOD, so the ring bends its own cutoff on every cycle. That distorts the shape of the ring: it gains overtones, gets harsher and drops a little in pitch. Envelope 2 raises the cutoff during each note, so the screech climbs.',
    bpm: 130,
    riff: [
      [0, 36, 1.6],
      [2, 36, 0.4],
      [2.5, 36, 0.4],
      [3, 39, 0.9],
      [4, 36, 1.6],
      [6, 34, 0.4],
      [6.5, 36, 0.4],
      [7, 43, 0.9],
    ],
    steps: [
      {
        title: 'One low sawtooth',
        module: 'osc',
        why: 'A low sawtooth is the raw material, but you will not hear it as a bass in this patch. Its job is to hit the filter with a sharp edge 30 to 50 times a second.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 2,
          'osc1.range': '16',
          'osc1.tune': 0,
        },
        notes: {
          'osc.mix': 'the crossfader, fully left for Oscillator 1 only.',
          'osc1.shape': 'SHAPE morphs through five waves; the saw has a sharp edge once per cycle.',
          'osc1.tune':
            'an octave down. The range sets how fast the saw hits the filter, which becomes the speed of the rasp.',
        },
        listen: 'a plain, low, buzzy saw.',
      },
      {
        title: 'Band-pass, resonance just below whistling',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is set to band-pass with resonance just below the point where it whistles on its own. Every cycle of the saw knocks it into ringing.',
        set: {
          'vcf.mode': 'bp',
          'vcf.freq': 6.2,
          'vcf.reso': 9.2,
          'vcf.keyTrk': false,
          'vcf.envDepth': 0,
        },
        notes: {
          'vcf.mode': 'press MODE until the BP lamp lights.',
          'vcf.freq': 'the pitch of the screech. It does not follow the keyboard.',
          'vcf.reso':
            'the filter starts to whistle by itself at about 9.3. Below about 8 the ring dies quickly and you hear more rasp than pitch.',
          'vcf.envDepth': 'the cutoff stays fixed.',
        },
        listen:
          'the bass gone, leaving a ring with a rasp at the speed of the low note. Play another key: the rasp changes speed, the ring stays put.',
      },
      {
        title: 'Heavy overdrive',
        module: 'fx',
        why: 'Heavy overdrive turns the ring into a hard buzz.',
        set: {
          'od.drive': 8,
          'od.tone': 6.5,
          'od.level': 5.5,
        },
        notes: {
          'od.drive':
            'flattens the ring and brings up the rasp between the peaks. It will also be inside the feedback loop next, where more drive makes the screech harsher.',
          'od.tone': 'right of centre adds bite.',
          'od.level':
            'down because heavy drive is loud. The next cable is taken after LEVEL, so this knob will change the feedback amount too.',
        },
        listen: 'a hard, rasping buzz. Sweep TONE to hear it go from dull to piercing.',
      },
      {
        title: 'Patch OVERDRIVE → FREQ MOD',
        module: 'patch',
        why: 'One cable feeds the sound back to its own cutoff, so the ring bends the filter on every cycle. That distorts the ring: it gains overtones, gets harsher and drops a little in pitch. Cable OVERDRIVE → FREQ MOD: replaces the LFO that normally feeds FREQ MOD with the overdrive’s output.',
        set: {
          'vcf.modDepth': 6,
        },
        notes: {
          'vcf.modDepth':
            'scales whatever arrives at FREQ MOD, so it is now the feedback amount. At 0 the patch is a plain distorted ring.',
        },
        cables: [['j.od', 'j.freqMod']],
        listen:
          'turn MOD DEPTH up from 0 and hear the ring get brighter and harsher while its pitch sags a little.',
      },
      {
        title: 'Make the screech climb',
        module: 'env',
        why: 'Envelope 2, the filter envelope, raises the cutoff during each note, so the screech climbs. Envelope 1 sets the loudness.',
        set: {
          'vcf.envDepth': 2,
          'env2.a': 7.5,
          'env2.d': 6,
          'env2.s': 10,
          'env2.r': 4,
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 10,
          'env1.r': 3.5,
        },
        notes: {
          'vcf.envDepth': 'how far the screech climbs, about one and a half octaves.',
          'env2.a': 'how long the climb takes, just under half a second.',
          'env2.r': 'it holds at the top while the key is down.',
          'env1.r': 'full level while held, a quick stop.',
        },
        listen:
          'held notes climbing from about 900 Hz towards 2.8 kHz. Short notes only get the start of the climb.',
      },
    ],
    context: {
      'vcf.modDepth':
        'In this sound this is the feedback amount: how far the overdrive’s output moves the cutoff. At 0 the patch is a plain distorted ring. Higher settings add overtones and pull the pitch of the ring down.',
      'vcf.reso':
        'How long the filter rings after each cycle of the sawtooth. Below about 8 the ring dies away quickly and you hear more rasp than pitch. Above 9.3 the filter whistles continuously and the rasp goes.',
      'vcf.freq':
        'The pitch of the screech before the envelope lifts it. It does not follow the keyboard.',
      'osc1.range': 'Sets how fast the sawtooth hits the filter, which is the speed of the rasp.',
      'od.drive':
        'The overdrive is inside the feedback loop. More drive makes the signal that bends the cutoff squarer, which makes the screech harsher.',
      'od.level':
        'The cable is taken after LEVEL, so this knob changes the feedback amount as well as the volume.',
      'vcf.envDepth': 'How far the screech climbs during a held note.',
      'env2.a': 'How long the climb takes.',
    },
    tweaks: [
      {
        id: 'vcf.modDepth',
        try: 'Sweep slowly from 0 to 10 on a held note',
        hear: 'The ring gains overtones and gets steadily harsher and brighter, while its pitch falls by a few semitones.',
      },
      {
        id: 'vcf.freq',
        try: 'Move between 5 and 7.5 while the riff plays',
        hear: 'The screech moves from a mid-range honk to a thin, piercing squeal.',
      },
      {
        id: 'vcf.reso',
        try: 'Raise to 9.6',
        hear: 'The filter now whistles by itself, so most of the rasp gives way to a continuous, siren-like squeal.',
      },
      {
        id: 'env2.a',
        try: 'Shorten to 3',
        hear: 'Every note starts at the top of the shriek instead of climbing to it.',
      },
    ],
  },
  {
    id: 'bandpass-buzz-sub-bass',
    name: 'Band-Pass Buzz Bass with Clean Sub',
    ref: 'Nasal, overdriven band-pass buzz with a clean sub underneath, the MS-20 kind of bass Air used on "Sexy Boy"',
    artist: 'Air',
    tags: ['bass', 'french', 'downtempo', '90s'],
    level: 3,
    blurb: 'Nasal, buzzing, overdriven bass with a clean low note added underneath it.',
    how: 'Air used a Korg MS-20 on "Moon Safari", a semi-modular synth like the Neutron. The MS-20 has a high-pass filter followed by a low-pass filter, and both distort easily, so its basses are often a buzzing band of mid frequencies. The Neutron’s band-pass mode followed by the overdrive gives a similar tone, but band-pass removes the low end. The patch bay puts it back: Oscillator 2 is taken from its own jack, past the filter and the overdrive, and added to the buzz in a summer just before the amplifier.',
    bpm: 104,
    riff: [
      [0, 40, 0.4],
      [0.75, 40, 0.2],
      [1.5, 52, 0.4],
      [2.5, 43, 0.9],
      [4, 40, 0.4],
      [4.75, 40, 0.2],
      [5.5, 47, 0.4],
      [6.5, 45, 0.9],
    ],
    steps: [
      {
        title: 'One sawtooth at 16’',
        module: 'osc',
        why: 'One sawtooth goes into the filter. OSC MIX must stay fully left for this whole patch, because Oscillator 2 will be brought in another way.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 2,
          'osc1.range': '16',
          'osc1.tune': 0,
        },
        notes: {
          'osc.mix':
            'the crossfader between the two oscillators, fully left, so only Oscillator 1 reaches the filter. Turn it up and Oscillator 2 would also go through the filter and overdrive.',
          'osc1.shape': 'SHAPE morphs through five waves; the saw is the brightest.',
          'osc1.tune': 'an octave down, in bass range.',
        },
        listen: 'a full, buzzy saw bass.',
      },
      {
        title: 'Band-pass with resonance',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) goes to band-pass, which keeps only a band of mid frequencies. That is what makes the tone nasal, standing in for the MS-20’s high-pass and low-pass filters in a row.',
        set: {
          'vcf.mode': 'bp',
          'vcf.freq': 5.6,
          'vcf.reso': 4.5,
          'vcf.keyTrk': false,
          'vcf.envDepth': 2.5,
          'env2.a': 0,
          'env2.d': 5.5,
          'env2.s': 3,
          'env2.r': 4,
        },
        notes: {
          'vcf.mode': 'press MODE until the BP lamp lights.',
          'vcf.freq': 'the centre of the band. Lower is a throatier growl; higher a thin rasp.',
          'vcf.reso': 'narrows and boosts the band, more vocal.',
          'vcf.keyTrk': 'the band stays put.',
          'vcf.envDepth':
            'with an instant attack, Envelope 2 moves the band up two octaves at the start of each note.',
        },
        listen: 'a nasal, quieter tone. The weight of the bass has gone.',
      },
      {
        title: 'Overdrive for the buzz',
        module: 'fx',
        why: 'The overdrive, which comes after the filter, turns the nasal band into a hard buzz and brings the level back up.',
        set: {
          'od.drive': 7,
          'od.tone': 5.5,
          'od.level': 8.5,
        },
        notes: {
          'od.drive':
            'the amount of buzz. It acts on the filtered saw only; the sub added later skips it.',
          'od.tone': 'a little bright, for bite.',
          'od.level': 'the stage’s output, up to restore the level lost in the filter.',
        },
        listen: 'a hard, buzzing mid-range bass. Lower DRIVE to hear it go back to thin and nasal.',
      },
      {
        title: 'Firm note shape with a short slide',
        module: 'amp',
        why: 'Envelope 1 shapes loudness for a firm bass line, and a short slide joins the notes.',
        set: {
          'env1.a': 0,
          'env1.d': 6,
          'env1.s': 8,
          'env1.r': 3.8,
          'porta.time': 1,
        },
        notes: {
          'env1.r':
            'instant attack, high sustain and a short release, so notes hit and stop cleanly.',
          'porta.time':
            'each note slides into the next over about a tenth of a second. It moves both oscillators, so the sub will slide with the buzz.',
        },
        listen: 'tight notes with a quick slur between them.',
      },
      {
        title: 'Set Oscillator 2 up as the sub',
        module: 'osc',
        why: 'Oscillator 2 is set up as the clean sub. Nothing changes yet, because OSC MIX is fully left and nothing else carries it to the output.',
        set: {
          'osc2.shape': 3,
          'osc2.range': '16',
          'osc2.tune': 0,
        },
        notes: {
          'osc2.shape':
            'round with a little definition. Sine is purer; sawtooth would give a second, unfiltered bass.',
          'osc2.tune': 'the same octave and pitch as Oscillator 1.',
        },
      },
      {
        title: 'Patch the sub round the filter',
        module: 'patch',
        why: 'Four cables take Oscillator 2 round the filter and the overdrive and add it back in just before the VCA (voltage-controlled amplifier), so the low end returns under the buzz. Cable SUM 1 → VCA IN: replaces the amplifier’s usual input, the overdrive, with summer 1. Cable OVERDRIVE → SUM 1(A): puts the buzz back in. Cable OSC 2 → ATT1 IN: replaces Attenuator 1’s usual input (Attenuator 2) with Oscillator 2. Cable ATT 1 → SUM 1(B): adds it to the buzz. 1 (Attenuator 1) at 3.5: the level of the sub. At 0 you hear the thin band-pass buzz alone.',
        set: {
          'att.1': 3.5,
        },
        cables: [
          ['j.sum1', 'j.vcaIn'],
          ['j.od', 'j.sum1A'],
          ['j.osc2', 'j.att1In'],
          ['j.att1', 'j.sum1B'],
        ],
        listen:
          'a clean, solid low note under the buzz. Sweep ATT 1 from 0 to hear the weight come back.',
      },
    ],
    context: {
      'vcf.mode':
        'Band-pass is what makes the tone nasal. It stands in for the MS-20’s high-pass and low-pass filters in a row.',
      'vcf.freq':
        'The centre of the band that gets through. Lower is a throatier growl; higher is a thin rasp.',
      'vcf.reso': 'Narrows and boosts the band, which makes the buzz more vocal.',
      'od.drive':
        'The amount of buzz. It acts on the filtered sawtooth only, because the sub joins after it.',
      'att.1':
        'In this sound this is the level of the clean sub. At 0 you hear the thin band-pass buzz on its own.',
      'osc2.shape':
        'The tone of the sub. Triangle is round with a little definition; sine is purer; sawtooth gives a second, unfiltered bass.',
      'osc.mix':
        'Must stay fully left. Turn it up and Oscillator 2 also goes through the filter and the overdrive.',
      'porta.time':
        'The slide between notes. It moves both oscillators, so the sub slides with the buzz.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Move between 0 and 6',
        hear: 'From a thin, nasal buzz to a bass with far more low end than buzz.',
      },
      {
        id: 'vcf.freq',
        try: 'Sweep between 5 and 7.5 while the riff plays',
        hear: 'The buzz changes vowel, from "oh" to "ee", while the sub underneath stays exactly the same.',
      },
      {
        id: 'osc2.range',
        try: 'Press RANGE on Oscillator 2 for 32’',
        hear: 'The sub drops an octave below the buzz. On small speakers it may almost disappear.',
      },
      {
        id: 'od.drive',
        try: 'Push to 9',
        hear: 'A much fuzzier, more broken-up buzz. The sub does not distort, because it never passes through the overdrive.',
      },
    ],
  },
  {
    id: 'staircase-bleep-arp',
    name: 'Staircase Bleep Arpeggio',
    ref: 'Repeated notes that climb a staircase of equal steps and start again, the bleeping patterns of Kraftwerk’s "Computer World"',
    artist: 'Kraftwerk',
    tags: ['seq', 'electro', 'synth-pop', 'german', '80s'],
    level: 3,
    blurb:
      'Play one key over and over and the bleeps climb a staircase of equal steps, then start again from the bottom.',
    how: 'This builds on the random bleep patch, where the sample-and-hold takes one reading of white noise per note and sends it to pitch. Here the noise is swapped for the LFO, set to a rising ramp that takes one second. Each new note catches the ramp a little higher than the note before, so repeated notes climb in equal steps and drop back when the ramp restarts. Attenuator 1 sets the size of the steps. The pattern is mechanical and repeats, but the LFO is not locked to the tempo, so it shifts very slowly against the beat.',
    bpm: 120,
    riff: [
      [0, 60, 0.12],
      [0.25, 60, 0.12],
      [0.5, 60, 0.12],
      [0.75, 60, 0.12],
      [1, 60, 0.12],
      [1.5, 60, 0.12],
      [1.75, 60, 0.12],
      [2, 60, 0.12],
      [2.25, 60, 0.12],
      [2.75, 60, 0.12],
      [3, 60, 0.12],
      [3.25, 60, 0.12],
      [3.75, 60, 0.12],
      [4, 57, 0.12],
      [4.25, 57, 0.12],
      [4.5, 57, 0.12],
      [4.75, 57, 0.12],
      [5, 57, 0.12],
      [5.5, 57, 0.12],
      [5.75, 57, 0.12],
      [6, 57, 0.12],
      [6.25, 57, 0.12],
      [6.75, 57, 0.12],
      [7, 57, 0.12],
      [7.25, 57, 0.12],
      [7.75, 57, 0.12],
    ],
    steps: [
      {
        title: 'A square wave',
        module: 'osc',
        why: 'A square wave gives the hollow, plain tone of early computer sound, a good fit for a mechanical bleep pattern.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 1,
          'osc1.width': 5,
          'osc1.range': '8',
          'osc1.tune': 0,
        },
        notes: {
          'osc.mix':
            'the crossfader between the two oscillators, fully left for Oscillator 1 only.',
          'osc1.width':
            'SHAPE picks the wave; WIDTH at the centre makes the pulse a square. Narrower gets thinner and more nasal.',
          'osc1.tune': 'the highest octave setting, in tune.',
        },
        listen: 'a hollow, woody beep.',
      },
      {
        title: 'Short bleeps',
        module: 'amp',
        why: 'Envelope 1 (loudness) makes every note a short bleep, and the VCF (voltage-controlled filter), with Envelope 2 as its envelope, sharpens the front of each one.',
        set: {
          'env1.a': 0,
          'env1.d': 4.4,
          'env1.s': 0,
          'env1.r': 4,
          'vcf.mode': 'lp',
          'vcf.freq': 7,
          'vcf.reso': 2.5,
          'vcf.keyTrk': true,
          'vcf.envDepth': 2,
          'env2.a': 0,
          'env2.d': 4,
          'env2.s': 0,
          'env2.r': 4,
        },
        notes: {
          'env1.r':
            'no sustain, so each note dies in about 90 ms however long the key is held. D is the length of each bleep.',
          'vcf.reso': 'fairly open, with a slight peak.',
          'vcf.keyTrk': 'high notes stay as bright as low ones.',
          'vcf.envDepth': 'a quick push of brightness at the start.',
        },
        listen: 'short, crisp bleeps with clean gaps between them.',
      },
      {
        title: 'Patch S&H to pitch, one reading per note',
        module: 'patch',
        why: 'S&H (sample and hold) takes a reading of its input and holds it. Here it takes one reading per key press and sends it to pitch. Three cables set that up. Cable S&H → ATT1 IN: replaces Attenuator 1’s usual input (Attenuator 2) with the sample-and-hold. Cable ATT 1 → OSC 1+2: adds it to the pitch of both oscillators. Cable MIDI GATE → S&H CLOCK: replaces the S&H’s own clock, so its RATE knob no longer matters and one reading is taken each time a key goes down. 1 (Attenuator 1) at 5.1: the size of each pitch step. About 4 gives whole tones, 5.1 minor thirds, higher gives wide leaps.',
        set: {
          'att.1': 5.1,
        },
        cables: [
          ['j.sh', 'j.att1In'],
          ['j.att1', 'j.osc12In'],
          ['j.midiGate', 'j.shClock'],
        ],
        listen: 'the S&H is still reading noise, so the same key plays a random pitch each time.',
      },
      {
        title: 'Patch LFO → S&H IN',
        module: 'patch',
        why: 'The noise the S&H reads is swapped for the LFO (low-frequency oscillator) as a one-second rising ramp. Each new note catches the ramp a little higher, so the random pitches become a staircase. Cable LFO → S&H IN: replaces the white noise. No knob sets its level; ATT 1 still sets the step size.',
        set: {
          'lfo.shape': 2,
          'lfo.rate': 3.4,
          'lfo.keySync': false,
        },
        notes: {
          'lfo.shape':
            'climbs then drops. Reverse saw falls, triangle goes up and back, square jumps between two pitches.',
          'lfo.rate':
            'at eight notes a second, eight steps per staircase. At ATT 1 5.1 that is three semitones a step, two octaves in all, centred on your key.',
          'lfo.keySync':
            'must stay off, or every note restarts the ramp and every reading is the same.',
        },
        cables: [['j.lfo', 'j.shIn']],
        listen:
          'repeated notes climbing in equal steps and dropping back. The LFO is not locked to the tempo, so the pattern shifts slowly; a rest skips a step.',
      },
      {
        title: 'Echo in time',
        module: 'fx',
        why: 'The analogue delay is timed to the pattern, so the echoes fill the gaps between bleeps.',
        set: {
          'delay.time': 8.35,
          'delay.repeats': 4,
          'delay.mix': 2.5,
          'od.drive': 1,
        },
        notes: {
          'delay.time':
            'about three sixteenth notes at 120 bpm, so each echo lands between played notes.',
          'delay.repeats': 'a few repeats that die away.',
          'delay.mix': 'echoes clearly quieter than the dry bleeps.',
        },
        listen: 'a busier, interlocking pattern. Turn MIX to 0 to hear only the played staircase.',
      },
    ],
    context: {
      'att.1':
        'In this sound this is the size of each pitch step. About 4 gives whole tones, 5.1 gives minor thirds, and higher settings give wide leaps.',
      'lfo.rate':
        'The length of the ramp, and so the number of notes per staircase. At 1 Hz with eight notes a second there are eight steps. It is not locked to the tempo, so the pattern shifts slowly.',
      'lfo.shape':
        'The outline the notes trace. Sawtooth climbs, reverse sawtooth falls, triangle goes up and back down, and square jumps between two pitches.',
      'lfo.keySync':
        'Must stay off. With it on, every note restarts the ramp and every reading is the same.',
      'env1.d': 'The length of each bleep.',
      'sh.rate': 'Does nothing here: the cable into S&H CLOCK has replaced the internal clock.',
      'delay.time': 'Three sixteenth notes at 120 bpm.',
    },
    tweaks: [
      {
        id: 'lfo.shape',
        try: 'Turn to 1 (triangle)',
        hear: 'The bleeps climb for half a second and come back down for half a second.',
      },
      {
        id: 'lfo.rate',
        try: 'Raise to 4 (2 Hz)',
        hear: 'Four steps of six semitones instead of eight steps of three: a faster, more angular pattern.',
      },
      {
        id: 'att.1',
        try: 'Lower to 4',
        hear: 'The steps shrink to whole tones and the staircase covers just over an octave instead of two.',
      },
      {
        id: 'env1.d',
        try: 'Lengthen to 5.5 with Envelope 1’s R at 5',
        hear: 'The bleeps become short notes that overlap the next step, more like a fast melody than a row of blips.',
      },
    ],
  },
  {
    id: 'punchy-octave-top-bass',
    name: 'Punchy Bass with an Octave on Top',
    ref: 'Round, firm bass with a quiet octave square on top so it carries on small speakers: Depeche Mode’s "Enjoy the Silence" bass',
    artist: 'Depeche Mode',
    tags: ['bass', 'synth-pop', 'british', '90s'],
    level: 1,
    blurb:
      'Round, firm bass with a quick pluck, and a quieter square wave an octave up that keeps it clear on small speakers.',
    how: 'A sawtooth at 16’ is the body of the sound. Oscillator 2 adds a square wave one octave higher at a lower level, which is what lets the line be heard when the low notes themselves are not. The low-pass filter rests at about 290 Hz and Envelope 2 opens it by three octaves for about 130 ms, giving each note a rounded pluck. A little overdrive evens the notes out.',
    bpm: 116,
    riff: [
      [0, 38, 0.4],
      [0.5, 38, 0.2],
      [0.75, 50, 0.2],
      [1.5, 38, 0.4],
      [2, 36, 0.4],
      [2.5, 36, 0.2],
      [2.75, 48, 0.2],
      [3.5, 43, 0.4],
      [4, 38, 0.4],
      [4.5, 38, 0.2],
      [4.75, 50, 0.2],
      [5.5, 41, 0.4],
      [6, 43, 0.4],
      [6.5, 43, 0.2],
      [6.75, 55, 0.2],
      [7.5, 45, 0.4],
    ],
    steps: [
      {
        title: 'A saw with a square an octave above',
        module: 'osc',
        why: 'A low sawtooth is the body, and a quieter square an octave above lets the line be heard on small speakers when the low notes themselves are not.',
        set: {
          'osc.mix': -2,
          'osc1.shape': 2,
          'osc1.range': '16',
          'osc1.tune': 0,
          'osc2.shape': 1,
          'osc2.width': 5,
          'osc2.range': '8',
          'osc2.tune': 0,
        },
        notes: {
          'osc.mix':
            'the crossfader between the two oscillators. Further right is clearer but lighter.',
          'osc2.shape': 'the buzzy body, an octave down.',
          'osc2.range':
            'a hollow square one octave above. Set both to 16’ for a thicker bass with no upper octave.',
          'osc2.tune': 'in tune.',
        },
        listen:
          'the upper octave adding definition, not weight. Turn OSC MIX fully left to hear the line lose its outline.',
      },
      {
        title: 'Low-pass, mostly closed',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) rests mostly closed, so between plucks the note is dull and round.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 4.6,
          'vcf.reso': 3,
          'vcf.keyTrk': false,
        },
        notes: {
          'vcf.freq': 'where the filter rests after the pluck. Lower is rounder and deeper.',
          'vcf.reso': 'a mild peak that will give the pluck a slight “ow”.',
          'vcf.keyTrk': 'the cutoff does not follow the keys.',
        },
        listen: 'a dark, soft bass with little top.',
      },
      {
        title: 'A rounded pluck',
        module: 'env',
        why: 'Envelope 2, the filter envelope, opens the filter on each note and closes it again at once. That is the rounded pluck.',
        set: {
          'vcf.envDepth': 4,
          'env2.a': 0,
          'env2.d': 4.8,
          'env2.s': 1.5,
          'env2.r': 4,
        },
        notes: {
          'vcf.envDepth': 'how bright the front of each note is, just over three octaves up.',
          'env2.a': 'instant.',
          'env2.d': 'the length of the pluck. Shorter is a click; longer a “wow”.',
          'env2.r': 'settles low, closes quickly.',
        },
        listen: 'each note starting bright and rounding off straight away.',
      },
      {
        title: 'Firm loudness',
        module: 'amp',
        why: 'Envelope 1 shapes loudness: firm and even, so held notes stay solid and short ones stop cleanly.',
        set: {
          'env1.a': 0,
          'env1.d': 6,
          'env1.s': 7,
          'env1.r': 3.5,
        },
        notes: {
          'env1.a': 'full level at once, for punch.',
          'env1.s': 'a small dip after the hit, then a steady level.',
          'env1.r': 'a very short release, leaving clean gaps between notes.',
        },
        listen: 'a tight, even line. Hold one note long to hear it keep its weight.',
      },
      {
        title: 'A little overdrive',
        module: 'fx',
        why: 'The overdrive, which comes after the filter, adds weight and evens the line out.',
        set: {
          'od.drive': 3,
          'od.tone': 4.2,
          'od.level': 7,
        },
        notes: {
          'od.drive': 'a little grit. It also makes low and high notes more equal in level.',
          'od.tone': 'left of centre, keeping the top rounded.',
          'od.level': 'the stage’s output.',
        },
        listen: 'a fuller, more even bass. Set DRIVE to 0 to compare.',
      },
    ],
    context: {
      'osc.mix':
        'In this sound this is the balance between the low sawtooth and the square an octave above it. Further right is clearer but lighter.',
      'osc2.range':
        'At 8’ Oscillator 2 sits an octave above Oscillator 1. Set both to 16’ for a thicker bass with no upper octave.',
      'vcf.freq': 'Where the filter rests after the pluck. Lower is rounder and deeper.',
      'vcf.envDepth': 'How bright the front of each note is.',
      'env2.d': 'The length of the pluck.',
      'od.drive': 'Weight, and more even levels across the line.',
    },
    tweaks: [
      {
        id: 'osc.mix',
        try: 'Move between −5 and 1',
        hear: 'From the saw alone, deep and plain, to a bass led by the hollow upper octave.',
      },
      {
        id: 'env2.d',
        try: 'Lengthen to 6',
        hear: 'The pluck turns into a slower "wow" on each note.',
      },
      {
        id: 'vcf.freq',
        try: 'Open to 6',
        hear: 'A brighter, more forward bass that takes up more room in a mix.',
      },
      {
        id: 'osc2.width',
        try: 'Turn to 2.5',
        hear: 'The upper octave becomes thin and nasal and cuts through more.',
      },
    ],
  },
  {
    id: 'bubbling-arp-pluck',
    name: 'Bubbling Arpeggio Pluck',
    ref: 'Duran Duran’s "Rio" arpeggio in one voice: short, bright, wet plucks with echo in the gaps',
    artist: 'Duran Duran',
    tags: ['pluck', 'new wave', 'synth-pop', 'british', '80s'],
    level: 1,
    blurb:
      'Short, bright, slightly wet-sounding pluck for fast arpeggios, with an echo that fills the gaps.',
    how: 'On "Rio" the pattern came from the arpeggiator of a Roland Jupiter-4; here the riff is written out and the Neutron supplies the tone. A narrow pulse wave goes into a low-pass filter that is nearly closed, with a fair amount of resonance. Envelope 2 opens the filter by more than three octaves and shuts it again in about 60 ms, and with the resonance that fast sweep gives each note its "bloop". A slow LFO, already wired to the filter through MOD DEPTH, makes the run of notes brighter and darker over a few seconds, and a delay timed to the riff adds notes in between the played ones.',
    bpm: 132,
    riff: [
      [0, 57, 0.2],
      [0.25, 64, 0.2],
      [0.5, 72, 0.2],
      [0.75, 60, 0.2],
      [1, 71, 0.2],
      [1.25, 64, 0.2],
      [1.5, 76, 0.2],
      [1.75, 67, 0.2],
      [2, 57, 0.2],
      [2.25, 65, 0.2],
      [2.5, 72, 0.2],
      [2.75, 60, 0.2],
      [3, 69, 0.2],
      [3.25, 65, 0.2],
      [3.5, 77, 0.2],
      [3.75, 69, 0.2],
    ],
    steps: [
      {
        title: 'A narrow pulse',
        module: 'osc',
        why: 'A narrow pulse gives a thin, quick tone that suits fast arpeggios.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 1,
          'osc1.width': 3.5,
          'osc1.range': '8',
          'osc1.tune': 0,
        },
        notes: {
          'osc.mix': 'the crossfader between the two oscillators, fully left for Oscillator 1.',
          'osc1.width':
            'thinner and more nasal than a square. At 5 (a square) it is rounder and more hollow.',
          'osc1.tune': 'the highest octave setting, in tune.',
        },
        listen: 'a thin, reedy buzz.',
      },
      {
        title: 'Short notes',
        module: 'amp',
        why: 'Envelope 1 shapes loudness. With no sustain every note is a pluck however long the key is held.',
        set: {
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 0,
          'env1.r': 4.8,
        },
        notes: {
          'env1.a': 'instant start.',
          'env1.s': 'the length of each note, fading to silence.',
          'env1.r': 'nearly as long as the decay, so very short notes are not cut off.',
        },
        listen: 'separate plucks. Hold a key and the note still dies away.',
      },
      {
        title: 'Nearly closed filter, fast envelope',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) sits nearly closed with resonance, and Envelope 2, the filter envelope, sweeps it open and shut very fast. That sweep through the resonance is the “bloop”.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 4.8,
          'vcf.reso': 5.5,
          'vcf.keyTrk': true,
          'vcf.envDepth': 4.5,
          'env2.a': 0,
          'env2.d': 3.8,
          'env2.s': 0,
          'env2.r': 3.8,
        },
        notes: {
          'vcf.freq': 'nearly closed at rest.',
          'vcf.reso': 'lower and the notes become dry ticks; higher and they chirp.',
          'vcf.keyTrk': 'high notes are not duller than low ones.',
          'vcf.envDepth': 'opens the filter over three and a half octaves.',
          'env2.r':
            'closes in about 60 ms. D is the most sensitive control: a few tenths change the character.',
        },
        listen: 'the resonant peak passing down through the harmonics at the front of each note.',
      },
      {
        title: 'A slow LFO on the filter',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator), a slow wave that moves other settings, makes the whole run of notes brighter and darker over a few seconds, so it does not sound the same on every pass.',
        set: {
          'vcf.modDepth': 1.5,
          'lfo.rate': 2.4,
          'lfo.shape': 0,
          'lfo.keySync': false,
        },
        notes: {
          'vcf.modDepth':
            'the LFO is already connected to the cutoff; this sets how much. At 1.5 it is three-quarters of an octave either way.',
          'lfo.rate': 'one cycle about every three seconds.',
          'lfo.shape': 'a smooth rise and fall.',
          'lfo.keySync': 'runs free across notes.',
        },
        listen:
          'the arpeggio slowly brightening and darkening. Set MOD DEPTH to 0 to hear it static.',
      },
      {
        title: 'Delay on three sixteenths',
        module: 'fx',
        why: 'The analogue delay is timed so that echoes fall on sixteenths the riff has already moved on from, making the pattern sound denser than it is played.',
        set: {
          'delay.time': 8.06,
          'delay.repeats': 3.5,
          'delay.mix': 2.5,
          'od.drive': 1,
        },
        notes: {
          'delay.time': 'about three sixteenth notes at 132 bpm.',
          'delay.repeats': 'a few repeats.',
          'delay.mix': 'echoes below the dry plucks.',
        },
        listen: 'extra notes filling the gaps. Turn MIX to 0 to hear only the played line.',
      },
    ],
    context: {
      'osc1.width':
        'In this sound a narrow pulse keeps the pluck thin. At 5 (a square) it is rounder and more hollow.',
      'vcf.reso':
        'This turns a plain pluck into a "bloop". Lower it and the notes become dry ticks; raise it and they start to chirp.',
      'vcf.envDepth': 'How far the filter opens at the start of each note.',
      'env2.d':
        'How fast the filter closes again. This is the most sensitive control here: a few tenths either way changes the character.',
      'vcf.modDepth': 'How much the slow LFO moves the brightness of the whole pattern.',
      'delay.time': 'Three sixteenth notes at 132 bpm.',
      'env1.d': 'The length of each note.',
    },
    tweaks: [
      {
        id: 'env2.d',
        try: 'Move between 3 and 5',
        hear: 'From a dry click to a slower, more liquid "bwow" on each note.',
      },
      {
        id: 'vcf.reso',
        try: 'Raise to 7.5',
        hear: 'Each note chirps, and the arpeggio starts to sound like dripping water.',
      },
      {
        id: 'vcf.freq',
        try: 'Sweep between 4 and 6.5 as the riff plays',
        hear: 'The pattern goes from soft and distant to bright and close.',
      },
      {
        id: 'delay.mix',
        try: 'Turn down to 0',
        hear: 'The gaps open up and you hear how simple the played part is.',
      },
    ],
  },
  {
    id: 'breathy-horn-lead',
    name: 'Breathy Soft Horn Lead',
    ref: 'A soft, rounded lead like a muted horn, with a faint roughness of breath, for melancholy 1980s synth-pop',
    artist: '1980s synth-pop',
    tags: ['lead', 'synth-pop', 'british', '80s'],
    level: 2,
    blurb: 'Soft, rounded lead like a muted horn, with a faint roughness of breath in the tone.',
    how: 'A horn-like synth tone is a sawtooth through a low-pass filter that opens a moment after the note starts, the way a blown note takes a moment to speak. Envelope 2 has an attack of about 50 ms for that. The breath comes from the patch bay: white noise is patched into FREQ MOD, so the cutoff is jittered very quickly by a small random amount. You do not hear hiss added on top. Instead the note itself gets a slightly rough, airy surface, and only while it sounds.',
    bpm: 84,
    riff: [
      [0, 74, 0.9],
      [1, 67, 0.4],
      [1.5, 69, 1.4],
      [3, 66, 0.9],
      [4, 64, 1.4],
      [5.5, 67, 0.4],
      [6, 62, 1.8],
    ],
    steps: [
      {
        title: 'One sawtooth',
        module: 'osc',
        why: 'A sawtooth is the starting point for brass and reed tones because it carries every harmonic.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 2,
          'osc1.range': '8',
          'osc1.tune': 0,
        },
        notes: {
          'osc.mix':
            'the crossfader between the two oscillators, fully left for Oscillator 1 only.',
          'osc1.shape': 'SHAPE morphs through five waves; the saw is the brightest.',
          'osc1.tune': 'the highest octave setting, in tune.',
        },
        listen: 'a bright, buzzy tone. The filter will soften it next.',
      },
      {
        title: 'A filter that opens just after the note starts',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) starts dark, and Envelope 2, the filter envelope, opens it a moment after the note starts, the way a blown note takes a moment to speak.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 4.6,
          'vcf.reso': 1.5,
          'vcf.keyTrk': true,
          'vcf.envDepth': 3.2,
          'env2.a': 5.2,
          'env2.d': 6.5,
          'env2.s': 6,
          'env2.r': 5,
        },
        notes: {
          'vcf.freq': 'the darkest point, heard at the very start and end of each note.',
          'vcf.reso': 'a small peak, no squelch.',
          'vcf.keyTrk': 'high notes do not go dull.',
          'vcf.envDepth': 'opens it by two and a half octaves.',
          'env2.a':
            'how long the note takes to speak. Shorter is more like a trumpet; longer a soft horn.',
          'env2.r': 'settles to a held brightness.',
        },
        listen: 'a “bw” at the start of each note.',
      },
      {
        title: 'Soft loudness and a little glide',
        module: 'amp',
        why: 'Envelope 1 shapes loudness, set soft, and a glide joins the notes like a player moving between them without tonguing.',
        set: {
          'env1.a': 3.5,
          'env1.d': 6,
          'env1.s': 8.5,
          'env1.r': 5,
          'porta.time': 1.5,
        },
        notes: {
          'env1.a': 'takes the edge off the start.',
          'env1.s': 'nearly full level while held.',
          'env1.r': 'a short fade.',
          'porta.time': 'each note slides into the next over about a fifth of a second.',
        },
        listen: 'a soft start and slurred moves between notes.',
      },
      {
        title: 'Patch NOISE → FREQ MOD',
        module: 'patch',
        why: 'White noise is patched to the cutoff, so the filter is jittered very quickly by a small random amount. You do not hear hiss added on top: the note itself gets a rough, airy surface, and only while it sounds. Cable NOISE → FREQ MOD: replaces the LFO that normally feeds FREQ MOD with white noise. The NOISE knob is not used: it adds noise to the sound itself, while the cable only uses it to move the filter.',
        set: {
          'vcf.modDepth': 2.2,
        },
        notes: {
          'vcf.modDepth':
            'the amount of breath. At 2.2 the cutoff moves up to 1.1 octaves either way, thousands of times a second. Above about 5 the note turns hoarse.',
        },
        cables: [['j.noise', 'j.freqMod']],
        listen: 'a fine roughness on long notes. Turn MOD DEPTH to 0 and back to compare.',
      },
      {
        title: 'A quiet echo',
        module: 'fx',
        why: 'A quiet analogue delay gives the lead some room.',
        set: {
          'delay.time': 8,
          'delay.repeats': 3.5,
          'delay.mix': 2,
          'od.drive': 1,
        },
        notes: {
          'delay.time': 'a clear gap before each echo.',
          'delay.repeats': 'a few repeats.',
          'delay.mix': 'low in the mix, so it sits behind the dry line.',
        },
        listen: 'a faint echo after each phrase, most obvious when you stop.',
      },
    ],
    context: {
      'vcf.modDepth':
        'In this sound this is the amount of breath: how far the noise jitters the cutoff. Above about 5 the note turns hoarse.',
      'env2.a':
        'How long the note takes to "speak". Shorter is more like a trumpet; longer is more like a soft horn or a bowed note.',
      'vcf.envDepth': 'How much the filter opens as the note speaks.',
      'env2.s': 'The brightness the note holds at while the key is down.',
      'vcf.freq': 'The darkest point of the tone, heard at the very start and end of each note.',
      'porta.time': 'The slide between notes.',
      'mix.noise':
        'Not used here. This knob adds noise to the sound itself; the cable uses the noise only to move the filter.',
    },
    tweaks: [
      {
        id: 'vcf.modDepth',
        try: 'Move between 0 and 6',
        hear: 'From a clean, smooth horn to a hoarse, rasping one.',
      },
      {
        id: 'env2.a',
        try: 'Move between 3 and 6.5',
        hear: 'A quick, brassy "ba" at one end and a slow swell into each note at the other.',
      },
      {
        id: 'mix.noise',
        try: 'Raise to 5.5',
        hear: 'Actual hiss joins the note, like air escaping round a mouthpiece. Compare it with the roughness the cable gives, which is part of the note instead of a layer on top.',
      },
      {
        id: 'osc1.shape',
        try: 'Turn to 1.5, halfway to pulse',
        hear: 'A hollower, more clarinet-like tone.',
      },
    ],
  },
  {
    id: 'deep-rounded-glide-bass',
    name: 'Deep Rounded Bass',
    ref: 'Deep, smooth bass with a soft "doo" and a slight slide, close to the low line of Pet Shop Boys’ "West End Girls"',
    artist: 'Pet Shop Boys',
    tags: ['bass', 'synth-pop', 'british', '80s'],
    level: 1,
    blurb: 'Deep, smooth bass with a soft front and a slight slide between notes.',
    how: 'The depth comes from keeping the top off. Oscillator 1 is set halfway between sawtooth and triangle, which already has less buzz than a saw, and Oscillator 2 adds a sine at the same pitch for a solid fundamental. The low-pass filter rests at about 215 Hz and Envelope 2 opens it gently, so each note has a soft "doo" and no click. A short portamento joins the notes up.',
    bpm: 114,
    riff: [
      [0, 43, 0.9],
      [1.5, 46, 0.4],
      [2, 48, 0.9],
      [3.5, 50, 0.4],
      [4, 51, 1.4],
      [5.5, 50, 0.4],
      [6, 46, 0.9],
      [7, 41, 0.9],
    ],
    steps: [
      {
        title: 'A soft saw with a sine beside it',
        module: 'osc',
        why: 'The depth comes from keeping the top off. Both oscillators are already soft before the filter does anything.',
        set: {
          'osc.mix': -1,
          'osc1.shape': 2.5,
          'osc1.range': '16',
          'osc1.tune': 0,
          'osc2.shape': 4,
          'osc2.range': '16',
          'osc2.tune': 0,
        },
        notes: {
          'osc.mix':
            'the crossfader between the two oscillators, a little left. Further right is deeper and plainer.',
          'osc1.shape':
            'SHAPE blends between waves; halfway is a saw with the edge taken off. Towards 2 buzzier, towards 3 softer.',
          'osc2.shape': 'no harmonics at all, a solid fundamental.',
          'osc2.tune': 'bass octave, in tune.',
        },
        listen: 'a bass that is already rounded.',
      },
      {
        title: 'Low-pass, well closed',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is set well closed, so only the bottom few harmonics of each note get through.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 4.2,
          'vcf.reso': 1,
          'vcf.keyTrk': false,
        },
        notes: {
          'vcf.freq': 'the main depth control. Lower and the bass is felt more than heard.',
          'vcf.reso': 'almost no peak, keeping it smooth.',
          'vcf.keyTrk': 'the cutoff does not follow the keys.',
        },
        listen: 'a deep, dark tone with nothing sharp on top.',
      },
      {
        title: 'A gentle opening on each note',
        module: 'env',
        why: 'Envelope 2, the filter envelope, opens the filter gently on each note. This is a soft “doo”, not a pluck.',
        set: {
          'vcf.envDepth': 2.5,
          'env2.a': 0,
          'env2.d': 5.5,
          'env2.s': 2,
          'env2.r': 4.5,
        },
        notes: {
          'vcf.envDepth': 'how much each note opens at the front, two octaves.',
          'env2.d': 'opens at once and settles over about a quarter of a second.',
          'env2.r': 'a little extra brightness held, closing quickly after release.',
        },
        listen:
          'a slight “doo” at the start of each note. Raise ENV DEPTH and it turns into a pluck.',
      },
      {
        title: 'Soft front, held level',
        module: 'amp',
        why: 'Envelope 1 shapes loudness: a soft front and a solid held level.',
        set: {
          'env1.a': 2,
          'env1.d': 6.5,
          'env1.s': 8,
          'env1.r': 4.5,
          'od.drive': 1,
        },
        notes: {
          'env1.a':
            'just long enough to remove the click a low sine would otherwise make. Longer makes the bass late and soft.',
          'env1.s': 'long notes stay solid.',
          'env1.r': 'a short tail.',
        },
        listen: 'no click at the start, and held notes keeping their weight.',
      },
      {
        title: 'A short slide',
        module: 'glide',
        why: 'A short portamento joins the notes up.',
        set: {
          'porta.time': 0.8,
        },
        notes: {
          'porta.time':
            'a slide of about 60 ms. Too short to hear as a swoop, long enough to make the line smooth. Higher and it becomes an obvious glide.',
        },
        listen: 'a smoother line, most noticeable on wide jumps. Set PORTA TIME to 0 to compare.',
      },
    ],
    context: {
      'osc1.shape':
        'In this sound the halfway position gives a saw with the edge taken off. Towards 2 it gets buzzier; towards 3 it gets softer still.',
      'osc.mix':
        'The balance between the soft saw and the pure sine. Further right is deeper and plainer.',
      'vcf.freq': 'The main depth control. Lower and the bass is felt more than heard.',
      'vcf.envDepth': 'How much each note opens at the front.',
      'env1.a': 'Just long enough to avoid a click. Longer makes the bass late and soft.',
      'porta.time': 'The slide between notes.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Move between 3.5 and 5.5',
        hear: 'From a sub bass you mostly feel to a rounder bass with a clear pitch.',
      },
      {
        id: 'osc.mix',
        try: 'Turn fully right',
        hear: 'Only the sine is left: very deep and very plain, and hard to hear on small speakers.',
      },
      {
        id: 'porta.time',
        try: 'Raise to 2.5',
        hear: 'Each note swoops into the next, a rubbery effect.',
      },
      {
        id: 'od.drive',
        try: 'Raise to 4.5',
        hear: 'The overdrive adds harmonics back on top, so the line is easier to follow on small speakers.',
      },
    ],
  },
  {
    id: 'click-front-seq-bass',
    name: 'Tight Sequenced Bass with a Click',
    ref: 'A short, dry bass with a hard click at the front, made for exact sequenced lines like Vince Clarke’s with Yazoo',
    artist: 'Vince Clarke',
    tags: ['bass', 'seq', 'synth-pop', 'british', '80s'],
    level: 1,
    blurb:
      'Short, dry, exact bass note with a hard click at the front, made for fast sequenced lines.',
    how: 'Everything here is about the first 30 ms. One square wave goes into a low-pass filter that rests almost shut. Envelope 2 throws it open by more than five octaves and closes it again in about 35 ms, which is too fast to hear as a sweep: you hear a click. After the click the note is a dull, short thump, because Envelope 1 also has a fast decay and a low sustain. Because both envelopes restart identically on every note, a sequenced line sounds perfectly even.',
    bpm: 126,
    riff: [
      [0, 41, 0.2],
      [0.25, 41, 0.2],
      [0.5, 53, 0.2],
      [0.75, 41, 0.2],
      [1.25, 44, 0.2],
      [1.5, 41, 0.2],
      [1.75, 53, 0.2],
      [2, 48, 0.2],
      [2.5, 41, 0.2],
      [2.75, 51, 0.2],
      [3, 41, 0.2],
      [3.25, 53, 0.2],
      [3.5, 46, 0.2],
      [3.75, 48, 0.2],
    ],
    steps: [
      {
        title: 'One square wave',
        module: 'osc',
        why: 'One square wave gives a hollow, firm base for a tight sequenced bass.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 1,
          'osc1.width': 5,
          'osc1.range': '16',
          'osc1.tune': 0,
        },
        notes: {
          'osc.mix':
            'the crossfader between the two oscillators, fully left for Oscillator 1 only.',
          'osc1.width': 'a square. Narrower is thinner and buzzier.',
          'osc1.tune': 'an octave down, in tune.',
        },
        listen: 'a hollow, woody bass tone.',
      },
      {
        title: 'Filter almost shut, some resonance',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) rests almost shut, so after the click the note is a dull thump.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 4,
          'vcf.reso': 4,
          'vcf.keyTrk': false,
        },
        notes: {
          'vcf.freq': 'the tone of the note after the click.',
          'vcf.reso': 'will give the click a pitch of its own. Higher turns “tk” into “tyew”.',
          'vcf.keyTrk': 'the cutoff does not follow the keys.',
        },
        listen: 'a muffled, round thump.',
      },
      {
        title: 'A 35 ms filter envelope',
        module: 'env',
        why: 'Envelope 2, the filter envelope, throws the filter wide open and shuts it in about 35 ms. That is too fast to hear as a sweep: you hear a click.',
        set: {
          'vcf.envDepth': 6.5,
          'env2.a': 0,
          'env2.d': 3.2,
          'env2.s': 0,
          'env2.r': 3.2,
        },
        notes: {
          'vcf.envDepth':
            'the size of the click, just over five octaves, enough to open the filter completely for an instant.',
          'env2.a': 'instant.',
          'env2.d': 'the length of the click. By 4.5 it becomes a pluck you can hear closing.',
          'env2.r': 'nothing held.',
        },
        listen:
          'the hard “tk” at the front of each note. Sweep Envelope 2’s D to hear it turn into a pluck.',
      },
      {
        title: 'Short, dry loudness',
        module: 'amp',
        why: 'Envelope 1 shapes loudness: short and dry, so a sequenced line sounds perfectly even.',
        set: {
          'env1.a': 0,
          'env1.d': 5.2,
          'env1.s': 3,
          'env1.r': 3,
        },
        notes: {
          'env1.a': 'instant.',
          'env1.s': 'a quick fall to a low level.',
          'env1.r':
            'very short, so each note stops dead when the key does. Separate notes are what make a line sound sequenced.',
        },
        listen: 'tight, even notes with clean gaps.',
      },
      {
        title: 'A touch of drive',
        module: 'fx',
        why: 'A touch of overdrive, after the filter, brings up the body of the note after the click, so the two are closer in level.',
        set: {
          'od.drive': 3.5,
          'od.tone': 5,
          'od.level': 7,
        },
        notes: {
          'od.drive': 'moderate grit and weight.',
          'od.tone': 'neutral.',
          'od.level': 'the stage’s output.',
        },
        listen:
          'a slightly fatter thump behind the click. Set DRIVE to 0 to hear the body drop back.',
      },
    ],
    context: {
      'env2.d':
        'In this sound this is the length of the click. At 3.2 it is about 35 ms. By 4.5 it has become a pluck you can hear closing.',
      'vcf.envDepth': 'The size of the click. At 6.5 the filter opens all the way for an instant.',
      'vcf.freq': 'The tone of the note after the click.',
      'vcf.reso': 'Gives the click a pitch. Higher settings turn "tk" into "tyew".',
      'env1.r':
        'Kept very short so notes are separate, which is what makes a line sound sequenced.',
      'osc1.width': 'A square. Narrower is thinner and buzzier.',
    },
    tweaks: [
      {
        id: 'env2.d',
        try: 'Move between 2.5 and 5',
        hear: 'From a tiny tick, through a hard click, to a rounded pluck.',
      },
      {
        id: 'vcf.freq',
        try: 'Open slowly from 4 to 6.5 while the riff plays',
        hear: 'The body of each note brightens until the click is no longer separate from it.',
      },
      {
        id: 'osc1.shape',
        try: 'Turn to 2 (saw)',
        hear: 'A buzzier, fuller bass with the same click.',
      },
      {
        id: 'env1.s',
        try: 'Drop to 0',
        hear: 'Every note becomes a very short blip, whatever its written length.',
      },
    ],
  },
  {
    id: 'drifting-slow-tones',
    name: 'Slow Tones with Drifting Brightness',
    ref: 'Soft notes fading through long echoes while their brightness wanders, a small version of Eno’s "Discreet Music" tape method',
    artist: 'Brian Eno',
    tags: ['pad', 'ambient', '70s'],
    level: 3,
    blurb:
      'Soft, slow notes that fade in and out over long echoes, while the brightness wanders without ever repeating.',
    how: '"Discreet Music" was made by feeding a synthesiser into a long tape delay, and "Music for Airports" from tape loops of different lengths that never line up the same way twice. This patch borrows both ideas on a small scale. Two near-sine oscillators with slow envelopes play into the delay at its longest time with high REPEATS. The brightness is moved by two unrelated sources added in a summer: a sine LFO that takes eight seconds, and the sample-and-hold, which picks a new random value about every two seconds and slides to it. Their sum does not repeat.',
    bpm: 40,
    riff: [
      [0, 64, 1.6],
      [1, 71, 1.4],
      [3, 62, 1.6],
      [4.5, 69, 1.2],
      [6, 66, 1.5],
    ],
    steps: [
      {
        title: 'Two soft oscillators, two notes',
        module: 'osc',
        why: 'Two soft oscillators start the sound with very little brightness, so the slow filter movement later has room to be heard. PARAPHONIC lets notes overlap.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 3.3,
          'osc1.range': '8',
          'osc1.tune': 0,
          'osc2.shape': 3.6,
          'osc2.range': '8',
          'osc2.tune': 0.02,
          'osc.para': true,
        },
        notes: {
          'osc.mix':
            'the crossfader between the two oscillators, at the centre for an equal blend.',
          'osc2.shape':
            'SHAPE blends between waves. Both sit between triangle and sine, soft and round, with Oscillator 2 a little purer.',
          'osc2.tune': 'same octave, in tune.',
          'osc.para':
            'a second key can sound while the first is still held, each on its own oscillator.',
        },
        listen: 'a soft, flute-like tone with almost no edge.',
      },
      {
        title: 'Slow in, slower out',
        module: 'amp',
        why: 'Envelope 1 shapes loudness: slow in and slower out. The VCA (voltage-controlled amplifier) is also held very slightly open.',
        set: {
          'env1.a': 7.6,
          'env1.d': 7,
          'env1.s': 8,
          'env1.r': 8.6,
          'vca.bias': 0.5,
        },
        notes: {
          'env1.a': 'each note fades in over about half a second.',
          'env1.s': 'a gentle settle to a high held level.',
          'env1.r': 'nearly two seconds to fade after release.',
          'vca.bias':
            'holds the amplifier open a little, so a trace of sound keeps feeding the delay between notes.',
        },
        listen: 'notes that swell in and fade out slowly, overlapping one another.',
      },
      {
        title: 'A half-closed filter',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is set half-closed and still. The next step sets it wandering.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 5.4,
          'vcf.reso': 1.5,
          'vcf.keyTrk': true,
          'vcf.envDepth': 0,
        },
        notes: {
          'vcf.freq': 'a dull, soft tone.',
          'vcf.reso': 'a slight peak only.',
          'vcf.keyTrk': 'the cutoff follows the keys, so high notes are not duller.',
          'vcf.envDepth': 'no envelope movement.',
        },
        listen: 'a dull, fixed tone.',
      },
      {
        title: 'Patch LFO → SUM 1(A), S&H → SUM 1(B), SUM 1 → FREQ MOD',
        module: 'patch',
        why: 'Two unrelated sources move the brightness, added together in a summer: the LFO (low-frequency oscillator), a regular slow wave, and S&H (sample and hold), which picks random values. Their sum never repeats. Cables LFO, S&H → SUM 1 → FREQ MOD: the LFO goes into SUM 1(A) and the S&H into SUM 1(B), and the sum replaces the LFO that normally feeds FREQ MOD. No knob sets the balance.',
        set: {
          'vcf.modDepth': 2.5,
          'lfo.rate': 1.6,
          'lfo.shape': 0,
          'lfo.keySync': false,
          'sh.rate': 1.5,
          'sh.glide': 10,
        },
        notes: {
          'vcf.modDepth':
            'scales the sum. Each source can move the cutoff up to an octave and a quarter.',
          'lfo.keySync': 'one smooth cycle every eight seconds.',
          'sh.rate': 'a new random target about every two seconds.',
          'sh.glide': 'slides to each target. Lower it and the brightness jumps in steps.',
        },
        cables: [
          ['j.lfo', 'j.sum1A'],
          ['j.sh', 'j.sum1B'],
          ['j.sum1', 'j.freqMod'],
        ],
        listen: 'a held note opening and closing slowly with no fixed pattern.',
      },
      {
        title: 'The longest delay, high repeats',
        module: 'fx',
        why: 'The analogue delay at its longest, with high repeats, lets new notes sound over the fading remains of the old ones.',
        set: {
          'delay.time': 10,
          'delay.repeats': 7.5,
          'delay.mix': 4.5,
          'od.drive': 1,
        },
        notes: {
          'delay.time': 'the longest the Neutron’s delay goes.',
          'delay.repeats':
            'each note keeps coming back for several seconds, each repeat a little duller. Above about 9 the echoes stop dying away.',
          'delay.mix': 'echoes nearly as loud as the dry notes.',
        },
        listen: 'a slow wash of overlapping echoes. Play sparse notes and leave space.',
      },
    ],
    context: {
      'vcf.modDepth':
        'In this sound this scales the sum of the LFO and the S&H, so it sets how far the brightness wanders. At 2.5 each of them can move the cutoff by up to an octave and a quarter.',
      'lfo.rate': 'The slow, regular part of the movement: one cycle every eight seconds here.',
      'sh.rate': 'How often the random part picks a new target.',
      'sh.glide':
        'At maximum the random part slides over about a second. Lower it and the brightness starts to jump in steps.',
      'vca.bias':
        'Holds the amplifier slightly open so the delay is always being fed a trace of sound.',
      'delay.repeats': 'How long each note lingers. Above about 9 the echoes stop dying away.',
      'env1.a': 'How slowly each note fades in.',
      'env1.r': 'How slowly it fades out after the key is released.',
    },
    tweaks: [
      {
        id: 'delay.repeats',
        try: 'Raise to 8.8',
        hear: 'Notes hang on for much longer and start to pile up into a slowly changing chord.',
      },
      {
        id: 'vcf.modDepth',
        try: 'Raise to 5',
        hear: 'The tone swings from almost inaudible to quite bright.',
      },
      {
        id: 'sh.glide',
        try: 'Lower to 3',
        hear: 'The random part now jumps, and you hear sudden changes of brightness in the echoes.',
      },
      {
        id: 'vca.bias',
        try: 'Raise to 3',
        hear: 'The last note never stops: a drone that the delay smears into a bed.',
      },
    ],
  },
  {
    id: 'smeared-brass-stab',
    name: 'Two-Note Brass Stab',
    ref: 'Bright two-note synth-brass stabs with a smear of detune on the front, the Minneapolis sound of Prince’s "1999"',
    artist: 'Prince',
    tags: ['brass', 'funk', 'minneapolis', '80s'],
    level: 2,
    blurb:
      'Bright, punchy synth-brass stab for two-note chords, with a brief smear of detune at the front of each hit.',
    how: 'In early-80s Minneapolis funk, polyphonic synths (Prince’s were Oberheims) played the parts a horn section would have. The brass tone is two sawtooths and a low-pass filter that Envelope 2 opens over about 30 ms and then closes, which gives the "bap". PARAPHONIC gives two-note chords. A real section never hits a note exactly together, so the patch bay adds a smear: Envelope 2 also goes through Attenuator 1 to Oscillator 2’s pitch, pushing it slightly sharp at the peak of each hit and letting it fall back into tune.',
    bpm: 118,
    riff: [
      [0, 65, 0.2],
      [0, 70, 0.2],
      [0.75, 65, 0.2],
      [0.75, 70, 0.2],
      [1.5, 63, 0.4],
      [1.5, 68, 0.4],
      [3, 60, 0.2],
      [3, 65, 0.2],
      [3.5, 63, 0.9],
      [3.5, 68, 0.9],
      [4.75, 65, 0.2],
      [4.75, 70, 0.2],
      [5.5, 68, 0.2],
      [5.5, 72, 0.2],
      [6.25, 65, 0.2],
      [6.25, 70, 0.2],
      [7, 63, 0.9],
      [7, 67, 0.9],
    ],
    steps: [
      {
        title: 'Two sawtooths, two notes',
        module: 'osc',
        why: 'Two sawtooths give the bright, buzzy raw material of synth brass, and PARAPHONIC lets it play two-note chords.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 2,
          'osc1.range': '8',
          'osc1.tune': 0,
          'osc2.shape': 2,
          'osc2.range': '8',
          'osc2.tune': 0.05,
          'osc.para': true,
        },
        notes: {
          'osc.mix': 'the crossfader between the two oscillators, at the centre.',
          'osc2.range': 'bright, same octave.',
          'osc2.tune': 'a small fixed detune that stays after the smear added later has gone.',
          'osc.para':
            'two held keys get one oscillator each, sharing one filter and one amplifier.',
        },
        listen: 'a bright, buzzy two-note chord.',
      },
      {
        title: 'The brass filter shape',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) and Envelope 2, the filter envelope, make the brass shape. The short attack on the filter is what separates brass from a pluck.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 5,
          'vcf.reso': 1.5,
          'vcf.keyTrk': true,
          'vcf.envDepth': 4.5,
          'env2.a': 4.8,
          'env2.d': 6,
          'env2.s': 0,
          'env2.r': 4.5,
        },
        notes: {
          'vcf.freq': 'dark at rest.',
          'vcf.keyTrk': 'a slight peak; high chords stay bright.',
          'vcf.envDepth':
            'how bright the peak of each stab is, more than three and a half octaves up.',
          'env2.a':
            'the brightness arrives just after the note starts. At 0 it becomes a pluck; above about 6 a swell.',
          'env2.r': 'closes over about a third of a second.',
        },
        listen: '“bap”, not “tik”.',
      },
      {
        title: 'Punchy loudness',
        module: 'amp',
        why: 'Envelope 1 shapes loudness: tight stabs, with held chords settling to a moderate level.',
        set: {
          'env1.a': 2,
          'env1.d': 6.2,
          'env1.s': 6,
          'env1.r': 4.2,
        },
        notes: {
          'env1.a': 'a very short attack, enough to avoid a click.',
          'env1.s': 'after the hit, the level drops back.',
          'env1.r': 'a short release, so stabs stop cleanly.',
        },
        listen: 'punchy, short stabs. Hold a chord to hear it settle down.',
      },
      {
        title: 'Patch ENV 2 → ATT1 IN, ATT 1 → OSC 2',
        module: 'patch',
        why: 'A real horn section never hits exactly together. This patch pushes Oscillator 2 slightly sharp at the peak of each hit and lets it fall back into tune. Cable ENV 2 → ATT1 IN: replaces Attenuator 1’s usual input (Attenuator 2) with Envelope 2. Cable ATT 1 → OSC 2: adds it to Oscillator 2’s pitch only. 1 (Attenuator 1) at 1.2: the size of the smear, about a semitone at the peak. At 0 there is none. Envelope 2’s D also sets how long the return to tune takes.',
        set: {
          'att.1': 1.2,
        },
        cables: [
          ['j.env2', 'j.att1In'],
          ['j.att1', 'j.osc2In'],
        ],
        listen:
          'on one key, the two oscillators beat quickly for a moment and settle. On two keys, one note of the chord arrives slightly sharp, like a player overshooting.',
      },
      {
        title: 'Some drive',
        module: 'fx',
        why: 'The overdrive, after the filter, adds bite to the front of each stab.',
        set: {
          'od.drive': 3.5,
          'od.tone': 5.5,
          'od.level': 7,
        },
        notes: {
          'od.drive':
            'two notes through one overdrive produce extra tones between them, so the chord rubs a little. That is part of the rough edge.',
          'od.tone': 'slightly bright.',
          'od.level': 'the stage’s output.',
        },
        listen: 'a grittier, more aggressive stab. Set DRIVE to 0 for a cleaner, politer sound.',
      },
    ],
    context: {
      'env2.a':
        'In this sound this short attack is the brass character. At 0 the stab becomes a pluck; above about 6 it becomes a swell.',
      'env2.d':
        'How long the brightness lasts. It also sets how long Oscillator 2 takes to come back into tune.',
      'vcf.envDepth': 'How bright the peak of each stab is.',
      'att.1':
        'The size of the pitch smear on Oscillator 2. At 1.2 it is about a semitone at the peak. At 0 there is none.',
      'osc2.tune': 'A small fixed detune that stays after the smear has gone.',
      'osc.para':
        'Gives each of two held keys its own oscillator. With PARAPHONIC on, the smear only affects the note Oscillator 2 is playing.',
      'od.drive':
        'Two notes through one overdrive produce extra tones between them, which is part of the rough edge.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Move between 0 and 2.5',
        hear: 'From a clean, exact stab to a loose, sour blare at the front of each hit.',
      },
      {
        id: 'env2.a',
        try: 'Move between 0 and 6.5',
        hear: 'A hard pluck, then brass, then a slow "wah" into each chord.',
      },
      {
        id: 'env2.s',
        try: 'Raise to 5',
        hear: 'Held chords stay bright, but Oscillator 2 now also stays about half a semitone sharp, because the same envelope drives its pitch.',
      },
      {
        id: 'vcf.freq',
        try: 'Lower to 4',
        hear: 'A darker, more distant section.',
      },
    ],
  },
  {
    id: 'env-width-pulse-lead',
    name: 'Pulse Lead with Envelope-Swept Width',
    ref: 'A bouncy pulse lead that goes from hollow to thin inside each note, for bright synth-pop such as Howard Jones’s "New Song"',
    artist: 'Howard Jones',
    tags: ['lead', 'synth-pop', 'british', '80s'],
    level: 2,
    blurb: 'Bright, bouncy pulse lead whose tone goes from hollow to thin inside every note.',
    how: 'A pulse wave’s tone depends on its width: near 50% it is hollow and full, and as it narrows it gets thin and nasal. Normally the LFO moves the width, through Attenuator 2. Here one cable replaces that with Envelope 2 on Oscillator 1, so the width is swept once per note. WIDTH is set narrow, the envelope widens it at the start, and as the envelope falls the pulse narrows again. The filter stays nearly still, so the change you hear is the oscillator’s own. Oscillator 2 adds a quiet square an octave below for body.',
    bpm: 120,
    riff: [
      [0, 74, 0.4],
      [0.5, 72, 0.2],
      [0.75, 69, 0.4],
      [1.5, 67, 0.4],
      [2, 69, 0.9],
      [3, 65, 0.2],
      [3.5, 67, 0.4],
      [4, 69, 0.4],
      [4.5, 72, 0.2],
      [4.75, 74, 0.4],
      [5.5, 77, 0.4],
      [6, 76, 1.4],
    ],
    steps: [
      {
        title: 'A narrow pulse over a quiet square',
        module: 'osc',
        why: 'A pulse wave’s tone depends on its width: near 50% it is hollow and full, narrower is thin and nasal. Oscillator 1 starts narrow; Oscillator 2 adds a square underneath for body.',
        set: {
          'osc.mix': -2.5,
          'osc1.shape': 1,
          'osc1.width': 1.2,
          'osc1.range': '8',
          'osc1.tune': 0,
          'osc2.shape': 1,
          'osc2.width': 5,
          'osc2.range': '16',
          'osc2.tune': 0,
        },
        notes: {
          'osc.mix': 'the crossfader, keeping Oscillator 2 at about a quarter.',
          'osc2.width': 'thin and nasal. Later this is the width each note ends up at.',
          'osc2.range': 'a square an octave below. Its width will not move.',
          'osc2.tune': 'in tune.',
        },
        listen: 'a thin, reedy tone with some weight under it.',
      },
      {
        title: 'A springy note shape',
        module: 'amp',
        why: 'Envelope 1 shapes loudness: a springy shape where short notes bounce and held notes drop back a little.',
        set: {
          'env1.a': 0,
          'env1.d': 6,
          'env1.s': 6.5,
          'env1.r': 4.8,
        },
        notes: {
          'env1.a': 'instant start.',
          'env1.s': 'falls to about two-thirds level.',
          'env1.r': 'a short release.',
        },
        listen: 'bouncy short notes and a slight dip on held ones.',
      },
      {
        title: 'Patch ENV 2 → PW 1',
        module: 'patch',
        why: 'Normally the LFO moves the pulse width, through Attenuator 2. Here Envelope 2 takes its place on Oscillator 1, so the width is swept once per note. Cable ENV 2 → PW 1: replaces Attenuator 2 at Oscillator 1’s pulse-width input. No knob sets its depth: a full envelope widens the pulse by 45% of the cycle. ATT 2 still feeds Oscillator 2. Envelope 2 A 0, D 420 ms: each note starts at about 61% duty, close to a square, and narrows over about 400 ms. D sets how long hollow takes to turn thin.',
        set: {
          'env2.a': 0,
          'env2.d': 6.2,
          'env2.s': 2,
          'env2.r': 4.5,
        },
        notes: {
          'env2.r': 'held notes rest at about 25%, 9% wider than WIDTH.',
        },
        cables: [['j.env2', 'j.pw1']],
        listen:
          'the tone going from hollow to thin inside each note, although the filter is not moving.',
      },
      {
        title: 'Open filter',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) stays fairly open and nearly still, so the change you hear is the oscillator’s own.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 7.4,
          'vcf.reso': 1.5,
          'vcf.keyTrk': true,
          'vcf.envDepth': 1,
        },
        notes: {
          'vcf.freq': 'bright.',
          'vcf.reso': 'a slight peak only.',
          'vcf.keyTrk': 'high notes stay bright.',
          'vcf.envDepth':
            'less than an octave of extra brightness at the front. Kept low on purpose, so the pulse width does the work.',
        },
        listen: 'a brighter version of the same moving tone.',
      },
      {
        title: 'Eighth-note echo and a little drive',
        module: 'fx',
        why: 'An echo in time makes the riff bounce, and a little drive adds edge.',
        set: {
          'delay.time': 7.1,
          'delay.repeats': 3,
          'delay.mix': 2,
          'od.drive': 2.5,
          'od.tone': 5.5,
          'od.level': 7.5,
        },
        notes: {
          'delay.time': 'about one eighth note at 120 bpm.',
          'delay.mix': 'one or two quiet echoes.',
          'od.level': 'light overdrive after the filter, slightly bright.',
        },
        listen:
          'each note answered by a softer copy an eighth later. Turn MIX to 0 to hear the riff dry.',
      },
    ],
    context: {
      'osc1.width':
        'In this sound this is the width the pulse ends up at once the envelope has fallen. The envelope only ever widens it from here.',
      'env2.d': 'How long the tone takes to go from hollow to thin.',
      'env2.s':
        'Where the width rests while a key is held. At 2 it is 9% wider than the WIDTH knob’s setting.',
      'att.2':
        'No longer reaches Oscillator 1’s pulse width, because the cable has replaced it there. It still feeds Oscillator 2’s.',
      'vcf.envDepth': 'Kept low on purpose, so the pulse width does the work.',
      'osc.mix': 'How much of the lower square is mixed in. Its width does not move.',
    },
    tweaks: [
      {
        id: 'env2.d',
        try: 'Move between 4 and 7.5',
        hear: 'A quick "pyow" at the front of each note at one end, a slow change across the whole note at the other.',
      },
      {
        id: 'osc1.width',
        try: 'Raise to 5',
        hear: 'The sweep now runs the other way round: each note starts thin, because the envelope pushes the pulse past square to 95%, and fills out as it falls back towards 50%.',
      },
      {
        id: 'env2.s',
        try: 'Raise to 8',
        hear: 'Held notes stay wide and hollow instead of thinning out.',
      },
      {
        id: 'att.2',
        try: 'Raise to 6 with the LFO RATE at 4',
        hear: 'Only the lower square shimmers, because the LFO now reaches Oscillator 2’s width alone.',
      },
    ],
  },
  {
    id: 'two-speed-pwm-strings',
    name: 'Two-Speed PWM String Line',
    ref: 'Thin, cold string line thickened by two pulse widths moving at different speeds, like the Polymoog over Gary Numan’s "Cars"',
    artist: 'Gary Numan',
    tags: ['strings', 'synth-pop', 'new wave', '70s'],
    level: 2,
    blurb:
      'Thin, bright, slightly cold string line, thickened by two pulse waves whose widths move at different speeds.',
    how: 'On the record the high string line was a Polymoog, a fully polyphonic keyboard. One voice can suggest that ensemble sound with pulse-width modulation: a pulse whose width keeps moving sounds like two detuned oscillators. This patch does it twice, at two speeds. Attenuator 2 already carries the LFO to both PW inputs. A cable from the sample-and-hold into PW 2 replaces the LFO on Oscillator 2 only, so Oscillator 1 moves in a regular cycle and Oscillator 2 wanders at random. The two never move together, which is what stops it sounding like one oscillator with an effect on it.',
    bpm: 126,
    riff: [
      [0, 74, 1.9],
      [2, 69, 0.9],
      [3, 72, 0.9],
      [4, 77, 2.9],
      [7, 76, 0.9],
    ],
    steps: [
      {
        title: 'Two square waves',
        module: 'osc',
        why: 'Two static square waves are the starting point. On their own they sound hollow and plain; the next two steps set their widths moving.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 1,
          'osc1.width': 5,
          'osc1.range': '8',
          'osc1.tune': 0,
          'osc2.shape': 1,
          'osc2.width': 5,
          'osc2.range': '8',
          'osc2.tune': 0.04,
        },
        notes: {
          'osc.mix': 'the crossfader between the two oscillators, at the centre.',
          'osc2.width':
            'squares. WIDTH on osc 2 is also the centre its later random movement wanders around.',
          'osc2.range': 'same octave.',
          'osc2.tune': 'a small fixed detune.',
        },
        listen: 'a hollow, reedy, slightly beating tone.',
      },
      {
        title: 'Turn up ATT 2 for pulse-width modulation',
        module: 'mod',
        why: 'PWM (pulse-width modulation) means moving the pulse width with the LFO (low-frequency oscillator). The Neutron has no knob marked PWM: Attenuator 2 is that knob, already wired to both oscillators’ widths. 2 (Attenuator 2) at 5: the PWM depth. Each pulse swings between about 36% and 64% duty.',
        set: {
          'att.2': 5,
          'lfo.rate': 3.9,
          'lfo.shape': 1,
          'lfo.keySync': false,
        },
        notes: {
          'lfo.rate': 'the speed of the movement.',
          'lfo.shape': 'an even back-and-forth.',
          'lfo.keySync': 'runs free.',
        },
        listen:
          'the hollow tone turning into a moving, chorus-like one. Turn ATT 2 to 0 and back to compare.',
      },
      {
        title: 'Patch S&H → PW 2',
        module: 'patch',
        why: 'S&H (sample and hold) takes random readings of noise. Patched to Oscillator 2’s width, it makes that oscillator wander at random while Oscillator 1 keeps its regular cycle. The two never move together. Cable S&H → PW 2: replaces Attenuator 2 at Oscillator 2’s pulse-width input. No knob sets its depth. ATT 2 is now depth for Oscillator 1 only.',
        set: {
          'sh.rate': 4.5,
          'sh.glide': 8,
        },
        notes: {
          'sh.rate': 'a new random target about twice a second.',
          'sh.glide':
            'smooths the steps into slides, which also keeps the width away from its extremes most of the time. At 0 the width jumps with a small click-like change.',
        },
        cables: [['j.sh', 'j.pw2']],
        listen: 'the movement becoming less regular and thicker.',
      },
      {
        title: 'A bowed note shape and a bright, thin filter',
        module: 'amp',
        why: 'Envelope 1 (loudness) gives a bowed shape, and the VCF (voltage-controlled filter) and overdrive tone keep it bright and thin, as a string machine has very little bass.',
        set: {
          'env1.a': 6.2,
          'env1.d': 6,
          'env1.s': 9,
          'env1.r': 6.5,
          'vcf.mode': 'lp',
          'vcf.freq': 7.6,
          'vcf.reso': 1,
          'vcf.keyTrk': true,
          'vcf.envDepth': 0,
          'od.drive': 1.5,
          'od.tone': 6.8,
          'od.level': 8,
        },
        notes: {
          'env1.r': 'a soft swell in (D 360 ms), a third of a second to fade.',
          'vcf.reso': 'well open.',
          'vcf.envDepth': 'steady brightness across the keyboard.',
          'od.level': 'nearly clean.',
          'od.tone': 'right of centre thins the low end.',
        },
        listen: 'a bright, cold string line that swells in.',
      },
      {
        title: 'A little echo',
        module: 'fx',
        why: 'A little analogue delay puts some space behind the line.',
        set: {
          'delay.time': 8,
          'delay.repeats': 3,
          'delay.mix': 2,
        },
        notes: {
          'delay.time': 'a clear gap before the echo.',
          'delay.repeats': 'one or two echoes.',
          'delay.mix': 'low in the mix.',
        },
        listen: 'a faint trail after each phrase, most obvious when you stop playing.',
      },
    ],
    context: {
      'att.2':
        'In this sound this is the pulse-width modulation depth for Oscillator 1 only. The cable has taken Oscillator 2’s width away from it.',
      'lfo.rate': 'The speed of Oscillator 1’s regular movement.',
      'sh.rate': 'How often Oscillator 2’s width is given a new random target.',
      'sh.glide':
        'Smooths Oscillator 2’s width changes. At 0 the width jumps, and you hear a small click-like change of tone twice a second.',
      'osc2.width': 'The centre that the random movement wanders around.',
      'osc2.tune': 'A small fixed detune on top of the movement.',
      'od.tone': 'Right of centre to thin the low end.',
    },
    tweaks: [
      {
        id: 'sh.glide',
        try: 'Lower to 0',
        hear: 'Oscillator 2’s tone now changes in sudden steps instead of wandering.',
      },
      {
        id: 'att.2',
        try: 'Move between 0 and 8',
        hear: 'Oscillator 1 goes from a fixed square to a deep, seasick sweep. Around 5 is closest to an ensemble.',
      },
      {
        id: 'sh.rate',
        try: 'Raise to 7',
        hear: 'The random movement speeds up into a nervous shimmer.',
      },
      {
        id: 'osc.para',
        try: 'Switch PARAPHONIC on and hold two keys',
        hear: 'Two-note chords, one note with regular movement and one with random movement.',
      },
    ],
  },
  {
    id: 'mellow-glide-delay-lead',
    name: 'Mellow Gliding Lead with Delay',
    ref: 'Warm, soft-edged lead that glides between notes into long, quiet echoes, for downtempo of the Zero 7 sort',
    artist: 'Zero 7',
    tags: ['lead', 'downtempo', 'chillout', '00s'],
    level: 1,
    blurb: 'Warm, soft-edged lead that slides between notes and trails a long, quiet echo.',
    how: 'Nothing in this sound is sharp. Oscillator 1 sits between triangle and sine, and Oscillator 2 adds a quiet triangle an octave below for warmth. The low-pass filter takes off what little edge remains, a soft attack removes the click, and portamento of about a third of a second makes the notes slide into each other. The LFO, already wired to the filter through MOD DEPTH, gives a slow, shallow pulse in the brightness. A long delay with a fair number of repeats fills the spaces a slow melody leaves.',
    bpm: 80,
    riff: [
      [0, 70, 1.4],
      [1.5, 67, 0.4],
      [2, 65, 1.9],
      [4, 63, 0.9],
      [5, 67, 0.9],
      [6, 68, 0.4],
      [6.5, 67, 1.4],
    ],
    steps: [
      {
        title: 'A near-sine with a triangle below',
        module: 'osc',
        why: 'Nothing in this sound is sharp. A soft triangle leads, with a quiet triangle an octave below for warmth.',
        set: {
          'osc.mix': -3,
          'osc1.shape': 3.3,
          'osc1.range': '8',
          'osc1.tune': 0,
          'osc2.shape': 3,
          'osc2.range': '16',
          'osc2.tune': 0,
        },
        notes: {
          'osc.mix':
            'the crossfader, keeping Oscillator 2 to about a fifth: warmth under the note, not a second voice.',
          'osc2.shape':
            'mostly triangle. Towards 2 (saw) reedier and more present; at 4 a pure sine.',
          'osc2.range': 'an octave lower.',
          'osc2.tune': 'in tune.',
        },
        listen: 'a soft, round, flute-like tone.',
      },
      {
        title: 'Soft front, gentle fade',
        module: 'amp',
        why: 'Envelope 1 shapes loudness: a soft start and a gentle fade.',
        set: {
          'env1.a': 4.5,
          'env1.d': 6.5,
          'env1.s': 7.5,
          'env1.r': 6.5,
        },
        notes: {
          'env1.a': 'rounds the start of each note. Longer is softer still.',
          'env1.s': 'a small settle to a high level.',
          'env1.r': 'each note fades instead of stopping.',
        },
        listen: 'no click at the front, and a soft tail on every note.',
      },
      {
        title: 'Glide',
        module: 'glide',
        why: 'Portamento, set with PORTA TIME, makes the pitch slide from each note to the next.',
        set: {
          'porta.time': 1.8,
        },
        notes: {
          'porta.time':
            'a slide of about a third of a second. It applies to every note, not only overlapping ones. Shorter is tighter; longer gets lazier.',
        },
        listen: 'the wide steps in the riff turning into slow swoops.',
      },
      {
        title: 'A warm filter with a slow pulse',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) takes off what little edge remains, and the LFO (low-frequency oscillator) gives the brightness a slow, shallow pulse that stands in for vibrato.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 6,
          'vcf.reso': 1,
          'vcf.keyTrk': true,
          'vcf.envDepth': 0,
          'vcf.modDepth': 1,
          'lfo.rate': 4.6,
          'lfo.shape': 0,
          'lfo.keySync': false,
        },
        notes: {
          'vcf.reso': 'warm, no peak.',
          'vcf.envDepth': 'follows the keys, no envelope movement.',
          'vcf.modDepth':
            'the LFO is already wired here; at 1 it moves the cutoff half an octave either way.',
          'lfo.shape': 'a smooth, steady pulse. KEY SYNC Off lets it run free.',
        },
        listen:
          'a soft tremble in the brightness on held notes. Set MOD DEPTH to 0 to hear it still.',
      },
      {
        title: 'A long, quiet echo',
        module: 'fx',
        why: 'A long, quiet analogue delay fills the spaces a slow melody leaves.',
        set: {
          'delay.time': 8.6,
          'delay.repeats': 5,
          'delay.mix': 3.5,
          'od.drive': 1,
        },
        notes: {
          'delay.time': 'a long gap between echoes.',
          'delay.repeats':
            'how long the trail lasts. The delay dulls each repeat a little, so they sit behind the note.',
          'delay.mix': 'echoes below the dry lead.',
        },
        listen: 'a trail of softer copies after each phrase.',
      },
    ],
    context: {
      'osc1.shape':
        'In this sound 3.3 is a soft triangle. Towards 2 (saw) the lead gets reedier and more present; at 4 it is a pure sine.',
      'osc.mix': 'How much of the lower octave is mixed in.',
      'porta.time': 'The slide between notes. It applies to every note, not only overlapping ones.',
      'vcf.modDepth': 'The depth of the slow pulse in brightness.',
      'lfo.rate': 'The speed of that pulse, about 4 Hz here.',
      'delay.repeats': 'How long the echo trail lasts.',
      'env1.a': 'How soft the start of each note is.',
    },
    tweaks: [
      {
        id: 'porta.time',
        try: 'Move between 0 and 3.5',
        hear: 'From clean steps to long, lazy slides that barely arrive before the next note.',
      },
      {
        id: 'osc1.shape',
        try: 'Turn to 2.4',
        hear: 'Some sawtooth comes in and the lead gets a reedy edge.',
      },
      {
        id: 'delay.mix',
        try: 'Raise to 5.5 with REPEATS at 6.5',
        hear: 'The echoes become as loud as the notes and the melody blurs into a wash.',
      },
      {
        id: 'vcf.modDepth',
        try: 'Raise to 3',
        hear: 'The pulse in the brightness becomes an obvious "wow-wow" on held notes.',
      },
    ],
  },
  {
    id: 'delay-time-scratch',
    name: 'Delay-Time Scratch',
    ref: 'Each key jerks the sound backwards and whips it forwards: a delay-line imitation of a record being scratched',
    artist: 'Hip-hop turntablism',
    tags: ['fx', 'electro', 'hip hop', '80s'],
    level: 2,
    blurb:
      'Each key press jerks the sound backwards and then whips it forwards, like a record being pulled back and let go.',
    how: 'Scratching is a DJ moving a vinyl record by hand, which slows, reverses and speeds up whatever is on it. An analogue delay can do something similar. While the delay time is getting longer, the sound inside it plays back slower, and if it lengthens fast enough it plays backwards. While the time is getting shorter, the sound plays back faster and higher. So this patch listens to the delay only, with MIX at 10, and patches Envelope 2 into DELAY TIME. Every note-on stretches the delay quickly and lets it shrink back. The thing being scratched is a nasal, noisy tone from the band-pass filter.',
    bpm: 100,
    riff: [
      [0, 55, 0.4],
      [0.5, 55, 0.2],
      [1, 55, 0.4],
      [1.75, 58, 0.2],
      [2, 55, 0.9],
      [3, 53, 0.2],
      [3.25, 53, 0.2],
      [3.5, 55, 0.4],
    ],
    steps: [
      {
        title: 'Sawtooth and noise',
        module: 'osc',
        why: 'A scratch is easiest to hear on a sound with some hiss and grain in it, so the source is a sawtooth with noise.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 2,
          'osc1.range': '8',
          'osc1.tune': 0,
          'mix.noise': 3.5,
        },
        notes: {
          'osc.mix': 'the crossfader between the two oscillators, fully left for Oscillator 1.',
          'osc1.tune': 'bright and buzzy, in tune.',
          'mix.noise':
            'white noise mixed in. The grain makes the speed changes easier to hear later.',
        },
        listen: 'a buzzy tone with a clear hiss on it.',
      },
      {
        title: 'Band-pass for a vocal tone',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) in band-pass mode turns the saw and noise into something like a shouted “ah”, a common thing to scratch.',
        set: {
          'vcf.mode': 'bp',
          'vcf.freq': 6.4,
          'vcf.reso': 5.5,
          'vcf.keyTrk': false,
          'vcf.envDepth': 0,
        },
        notes: {
          'vcf.mode': 'only a band around the cutoff gets through.',
          'vcf.freq': 'the vowel of the sound being scratched.',
          'vcf.reso': 'narrows and boosts the band, more vocal.',
          'vcf.envDepth': 'the band stays put.',
        },
        listen: 'a nasal, noisy “ah”.',
      },
      {
        title: 'Plain on-off loudness',
        module: 'amp',
        why: 'Envelope 1 shapes loudness as plain on and off, and the overdrive brings the level back up.',
        set: {
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 10,
          'env1.r': 5.5,
          'od.drive': 4.5,
          'od.tone': 5.5,
          'od.level': 8,
        },
        notes: {
          'env1.s': 'full level for as long as the key is held.',
          'env1.r': 'a short fade.',
          'od.level':
            'overdrive after the filter restores the level lost to band-pass and roughens it.',
        },
        listen: 'a louder, grittier “ah” that holds steady.',
      },
      {
        title: 'Listen to the delay only',
        module: 'fx',
        why: 'The analogue delay is set so you hear only its output. The pitch changes will happen inside the delay, and any dry sound would cover them up.',
        set: {
          'delay.time': 7.6,
          'delay.repeats': 0,
          'delay.mix': 10,
        },
        notes: {
          'delay.mix': 'no dry sound at all. It must stay at 10 for this patch.',
          'delay.repeats': 'each note is heard once.',
          'delay.time': 'the resting delay. Longer makes the later scratch more extreme.',
        },
        listen: 'every note arriving late, about a third of a second after the key.',
      },
      {
        title: 'Patch ENV 2 → DELAY TIME',
        module: 'patch',
        why: 'While the delay time lengthens, the sound inside plays back slower, and if fast enough, backwards. While it shortens, it plays faster and higher. Envelope 2 now does that on every key press. Cable ENV 2 → DELAY TIME: adds Envelope 2 to the TIME setting. No knob sets its depth: a full envelope stretches it from 290 ms towards 830 ms.',
        set: {
          'env2.a': 5.2,
          'env2.d': 5.5,
          'env2.s': 0,
          'env2.r': 5.5,
        },
        notes: {
          'env2.a': 'how quickly the delay stretches. Shorter gives a sharper backwards jerk.',
          'env2.d':
            'how quickly it shrinks back, setting the forward rush. Here about twice normal speed, an octave up.',
          'env2.r': 'nothing held.',
        },
        cables: [['j.env2', 'j.delayTime']],
        listen:
          'a backwards gulp on each key press, then a fast, high rush. The delay holds roughly the last third of a second, so what gets jerked about is mostly the end of the note before; the new note then arrives running fast and settles to its proper pitch.',
      },
    ],
    context: {
      'delay.mix':
        'In this sound this must be at 10. The pitch changes only happen inside the delay, and any dry sound covers them up.',
      'delay.time':
        'The resting delay, and the size of the scratch: the longer it is, the faster the delay time changes when the envelope hits, and the more extreme the speed changes.',
      'env2.a': 'How quickly the delay stretches. Shorter gives a sharper backwards jerk.',
      'env2.d':
        'How quickly the delay shrinks back, which sets how high and how long the forward rush is.',
      'delay.repeats':
        'At 0 each scratch is heard once. Turn it up and the scratches are scratched again on the next key press.',
      'vcf.freq': 'The vowel of the sound being scratched.',
      'mix.noise': 'Adds grain, which makes the speed changes easier to hear.',
    },
    tweaks: [
      {
        id: 'delay.time',
        try: 'Move between 5 and 9',
        hear: 'Small, quick pitch wobbles at one end; big, slurring scratches that arrive late at the other.',
      },
      {
        id: 'env2.d',
        try: 'Shorten to 4.5',
        hear: 'The forward rush is shorter and higher, more of a "wik".',
      },
      {
        id: 'delay.repeats',
        try: 'Raise to 5',
        hear: 'Old scratches come round again and are scratched a second time, which quickly gets chaotic.',
      },
      {
        id: 'vcf.freq',
        try: 'Move between 5.5 and 7.5 while the riff plays',
        hear: 'The scratched sound changes from "oh" to "ee".',
      },
    ],
  },
  {
    id: 'jazz-funk-dry-bass',
    name: 'Dry Jazz-Funk Bass',
    ref: 'Short, slightly nasal bass with a quick filter snap, played dry like the ARP Odyssey line of Herbie Hancock’s "Chameleon"',
    artist: 'Herbie Hancock',
    tags: ['bass', 'funk', '70s'],
    level: 1,
    blurb: 'Short, slightly nasal bass with a quick filter snap, played like a bass guitar.',
    how: 'That bass line was played by hand on an ARP Odyssey, a small two-oscillator synth with the same 12 dB per octave kind of filter as the Neutron. The tone is a pulse wave with a sawtooth underneath. Envelope 2 opens the filter for about a tenth of a second at the start of each note, which gives the "bow" at the front, and the notes are kept short and dry. There is no delay and only a little drive.',
    bpm: 94,
    riff: [
      [0, 41, 0.35],
      [0.75, 41, 0.2],
      [1, 44, 0.2],
      [1.5, 46, 0.45],
      [2.25, 48, 0.2],
      [2.5, 46, 0.2],
      [3, 39, 0.2],
      [3.5, 40, 0.2],
    ],
    steps: [
      {
        title: 'Pulse on top of a sawtooth',
        module: 'osc',
        why: 'A pulse wave on top of a sawtooth gives a bass that is both nasal and weighty, played dry like a bass guitar.',
        set: {
          'osc.mix': -2,
          'osc1.shape': 1,
          'osc1.width': 5,
          'osc1.range': '16',
          'osc1.tune': 0,
          'osc2.shape': 2,
          'osc2.range': '16',
          'osc2.tune': 0.04,
        },
        notes: {
          'osc.mix':
            'the crossfader between the two oscillators, left of centre, so the pulse leads.',
          'osc1.width': 'a square, where the nasal, hollow part of the tone comes from.',
          'osc2.shape': 'a sawtooth underneath for weight, a touch sharp.',
          'osc2.tune': 'bass octave.',
        },
        listen: 'a hollow, buzzy bass with a slight slow movement in it.',
      },
      {
        title: 'Low-pass with some resonance',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is set low with some resonance. On its own this is dull; the next step opens it.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 4.2,
          'vcf.reso': 3.5,
          'vcf.keyTrk': false,
        },
        notes: {
          'vcf.mode':
            'the Neutron’s filter is 12 dB per octave, gentler and buzzier than a Moog-style one, the same kind as on the ARP Odyssey.',
          'vcf.freq': 'where the filter rests between snaps. Lower is rounder; higher is buzzier.',
          'vcf.reso': 'adds a slight quack once the filter moves.',
          'vcf.keyTrk': 'the cutoff does not follow the keys.',
        },
        listen: 'a dull, round bass.',
      },
      {
        title: 'A quick snap from Envelope 2',
        module: 'env',
        why: 'Envelope 2, the filter envelope, snaps the filter open at the start of each note and lets it fall back. That puts the “bow” on the front.',
        set: {
          'vcf.envDepth': 5,
          'env2.a': 0,
          'env2.d': 4.6,
          'env2.s': 1.5,
          'env2.r': 3.5,
        },
        notes: {
          'vcf.envDepth': 'how far each snap opens the filter.',
          'env2.a': 'instant, on the beat.',
          'env2.d':
            'how long the snap lasts, so how much “bow” each note has. Longer gets more “wow”.',
          'env2.r': 'settles low; closes fast.',
        },
        listen: 'a short, quacky “bow” on every note. Sweep Envelope 2’s D to change it.',
      },
      {
        title: 'Short, dry notes',
        module: 'amp',
        why: 'Envelope 1 shapes loudness: short and dry, so a note stops the moment you lift the key, as on a bass played by hand.',
        set: {
          'env1.a': 0,
          'env1.d': 5.5,
          'env1.s': 6,
          'env1.r': 3,
        },
        notes: {
          'env1.a': 'instant.',
          'env1.s': 'a quick dip to a solid level.',
          'env1.r': 'very short, so notes stop when you lift your finger.',
        },
        listen:
          'tight notes with clean gaps. Play the riff staccato and legato to hear the difference.',
      },
      {
        title: 'A little drive, no echo',
        module: 'fx',
        why: 'A little overdrive and no echo keep it dry and in the pocket.',
        set: {
          'od.drive': 2.5,
          'od.tone': 5,
          'od.level': 8,
          'delay.mix': 0,
        },
        notes: {
          'od.drive': 'thickens the low notes slightly.',
          'od.level': 'neutral tone, near full output.',
          'delay.mix': 'no echo at all.',
        },
        listen: 'a slightly fuller bass that still sounds dry. Set DRIVE to 0 to compare.',
      },
    ],
    context: {
      'osc1.shape': 'Pulse. This is where the nasal part of the tone comes from.',
      'osc.mix': 'Left of centre: mostly the pulse, with the sawtooth underneath.',
      'vcf.freq': 'Where the filter rests between snaps. Lower is rounder; higher is buzzier.',
      'vcf.envDepth': 'How far each note’s snap opens the filter.',
      'env2.d': 'How long the snap lasts. This sets how much "bow" each note has.',
      'vcf.reso': 'Adds the slight quack to the snap.',
      'env1.r': 'Very short, so notes stop when you lift your finger.',
    },
    tweaks: [
      {
        id: 'env2.d',
        try: 'Compare 3.8 with 6',
        hear: 'At 3.8 the snap is only a click. At 6 each note says a slow "wow".',
      },
      {
        id: 'osc1.width',
        try: 'Turn WIDTH to 2',
        hear: 'The pulse thins out and the bass gets more nasal and cutting.',
      },
      {
        id: 'vcf.reso',
        try: 'Raise to 6',
        hear: 'The quack at the front of each note becomes obvious.',
      },
    ],
  },
  {
    id: 'upside-down-keys-lead',
    name: 'Upside-Down Keyboard Lead',
    ref: 'Joe Zawinul’s inverted-keyboard trick: a brassy lead whose pitch falls as you play up the keys',
    artist: 'Joe Zawinul',
    tags: ['lead', 'jazz fusion', '70s'],
    level: 3,
    blurb:
      'Brassy lead on a keyboard that runs backwards: play up the keys and the pitch goes down.',
    how: 'Zawinul set one of his two ARP 2600s so the keyboard was inverted, with middle C staying put and everything else mirrored around it. Familiar fingerings then produced lines he would never have played otherwise. Two cables do it here. ASSIGN carries the keyboard pitch; the inverter turns it upside down; and the OSC 1+2 input adds two octaves of pitch change for every octave of signal. One octave up the keys therefore gives plus one octave from the key itself and minus two from the cable, which comes to one octave down.',
    bpm: 100,
    riff: [
      [0, 60, 0.45],
      [0.5, 62, 0.45],
      [1, 64, 0.45],
      [1.5, 67, 0.45],
      [2, 72, 1.4],
      [3.5, 69, 0.45],
      [4, 67, 0.45],
      [4.5, 64, 0.45],
      [5, 62, 0.45],
      [5.5, 55, 0.45],
      [6, 60, 1.8],
    ],
    steps: [
      {
        title: 'Two sawtooths, slightly apart',
        module: 'osc',
        why: 'Two sawtooths, slightly apart, give the brassy raw tone.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 2,
          'osc2.shape': 2,
          'osc1.range': '8',
          'osc2.range': '8',
          'osc1.tune': 0,
          'osc2.tune': 0.08,
        },
        notes: {
          'osc.mix':
            'the crossfader between the two oscillators, at the centre for an equal blend.',
          'osc2.shape': 'SHAPE morphs through five waves; the saw is the brightest.',
          'osc2.range': 'same octave.',
          'osc2.tune':
            'Oscillator 2 about a fifth of a semitone sharp, for a thicker, brassier tone.',
        },
        listen: 'a bright, buzzy tone with a gentle beating.',
      },
      {
        title: 'A brass-style filter',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) and Envelope 2, the filter envelope, make it sound blown instead of plucked.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 5,
          'vcf.reso': 2.5,
          'vcf.keyTrk': false,
          'vcf.envDepth': 4.5,
          'env2.a': 5,
          'env2.d': 6,
          'env2.s': 5,
          'env2.r': 4,
        },
        notes: {
          'vcf.freq': 'dark at rest.',
          'vcf.reso': 'a mild peak.',
          'vcf.keyTrk':
            'switched on, the filter would follow the keys you press, not the pitch you hear, once the keyboard is inverted.',
          'vcf.envDepth': 'how far the filter opens on each note.',
          'env2.a': 'the short delay before full brightness that gives the blown, brassy start.',
          'env2.r': 'settles halfway while held.',
        },
        listen: 'a brassy “bwah” at the front of each note.',
      },
      {
        title: 'Sustained notes with a short slide',
        module: 'amp',
        why: 'Envelope 1 shapes loudness, set for held notes, and portamento joins them.',
        set: {
          'env1.a': 3,
          'env1.d': 5,
          'env1.s': 9,
          'env1.r': 4,
          'porta.time': 1.2,
          'od.drive': 1,
        },
        notes: {
          'env1.a': 'a clean start.',
          'env1.s': 'notes hold at nearly full level.',
          'env1.r': 'a short tail.',
          'porta.time':
            'each note slides into the next. After the next step the slides run in the mirrored direction too.',
        },
        listen: 'smooth, sustained lead notes that glide together.',
      },
      {
        title: 'Patch ASSIGN → INVERT IN, INVERT → OSC 1+2',
        module: 'patch',
        why: 'Two cables turn the keyboard upside down. ASSIGN carries the keyboard pitch; the inverter flips it; OSC 1+2 adds two octaves of pitch for every octave of signal. One octave up the keys gives +1 from the key and −2 from the cable: one octave down. Cable ASSIGN → INVERT IN: replaces the inverter’s usual input, Envelope 2, with the keyboard pitch. Cable INVERT → OSC 1+2: adds the flipped pitch to both oscillators.',
        cables: [
          ['j.assign', 'j.invertIn'],
          ['j.invert', 'j.osc12In'],
        ],
        listen:
          'play the riff before and after. The keys have not changed, but the melody runs the other way up. Middle C is the one note that stays where it was.',
      },
    ],
    context: {
      'osc2.tune': 'Slight detune for a thicker, brassier tone.',
      'vcf.envDepth': 'How far the filter opens on each note.',
      'env2.a': 'The short delay before full brightness. It gives the blown, brassy start.',
      'porta.time': 'Joins the notes. The slide runs in the mirrored direction too.',
      'vcf.keyTrk':
        'Off. Switched on, the filter would follow the keys you press, not the pitch you hear.',
    },
    tweaks: [
      {
        id: 'vcf.keyTrk',
        try: 'Switch KEY TRK on',
        hear: 'The filter follows your hands, not the pitch: notes get brighter as they get lower, which no acoustic instrument does.',
      },
      {
        id: 'osc.mix',
        try: 'Unplug INVERT → OSC 1+2 and plug it into OSC 2 instead',
        hear: 'Only Oscillator 2 is mirrored. The two oscillators move in opposite directions and meet at middle C.',
      },
      {
        id: 'porta.time',
        try: 'Raise to 3',
        hear: 'Long slides that are hard to predict, because your hand moves one way and the pitch the other.',
      },
    ],
  },
  {
    id: 'droid-chirps',
    name: 'Droid Chirps and Whistles',
    ref: 'Chattering whistles that swoop to a new random pitch on every hit, the synth half of Ben Burtt’s R2-D2',
    artist: 'Ben Burtt',
    tags: ['fx', 'film', '70s'],
    level: 3,
    blurb: 'Chattering whistles that swoop to a new random pitch on every hit.',
    how: 'The droid’s voice was patched on an ARP 2600 and mixed with a human voice. The synth part is a pure whistle whose pitch never stays still. Here the sample-and-hold makes a new random voltage about nine times a second, GLIDE turns the jumps between them into quick slides, and Attenuator 1 sets how wide the jumps are before they reach the pitch of the oscillators. Envelope 2 goes through Attenuator 2 to Oscillator 1, so each hit also starts high and drops: a chirp. Play short, uneven notes on any one key.',
    bpm: 132,
    riff: [
      [0, 72, 0.3],
      [0.5, 72, 0.15],
      [0.75, 72, 0.15],
      [1, 72, 0.7],
      [2, 72, 0.2],
      [2.5, 72, 0.4],
      [3.25, 72, 0.15],
      [3.5, 72, 0.3],
      [4.5, 72, 1.2],
      [6, 72, 0.15],
      [6.25, 72, 0.15],
      [6.5, 72, 0.5],
    ],
    steps: [
      {
        title: 'A pure whistle',
        module: 'osc',
        why: 'A pure whistle is the raw material. A sine has no harmonics, so the filter is left open and the overdrive clean.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 4,
          'osc1.range': '8',
          'osc1.tune': 2.5,
          'vcf.mode': 'lp',
          'vcf.freq': 8.5,
          'vcf.reso': 0,
          'vcf.envDepth': 0,
          'od.drive': 0,
        },
        notes: {
          'osc.mix': 'the crossfader, fully left for Oscillator 1 only.',
          'osc1.shape': 'SHAPE fully right. Towards triangle it gets slightly reedy.',
          'osc1.tune':
            'TUNE shifts the pitch by up to about an octave; here up about six semitones, the centre of the whistle’s range.',
          'vcf.reso':
            'the VCF (voltage-controlled filter) is wide open, with ENV DEPTH at 0, as a sine has nothing to filter.',
          'od.drive': 'overdrive off for a clean tone.',
        },
        listen: 'a clean, high whistle.',
      },
      {
        title: 'Short notes',
        module: 'amp',
        why: 'Envelope 1 shapes loudness. Full sustain means the length of each whistle is the length of your key press.',
        set: {
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 10,
          'env1.r': 5,
        },
        notes: {
          'env1.a': 'instant start.',
          'env1.s': 'full level while held.',
          'env1.r': 'a quick fade after release.',
        },
        listen: 'whistles that start and stop with your fingers. Play short, uneven notes.',
      },
      {
        title: 'Patch S&H → ATT1 IN, ATT 1 → OSC 1+2',
        module: 'patch',
        why: 'S&H (sample and hold) takes readings of noise and holds them, giving random voltages. Sent to pitch, it makes the whistle hop about on its own. Cable S&H → ATT1 IN: replaces Attenuator 1’s usual input (Attenuator 2) with the random steps. Cable ATT 1 → OSC 1+2: adds them to both oscillators’ pitch. 1 (Attenuator 1) at 6: how wide the random pitch range is.',
        set: {
          'sh.rate': 7.5,
          'att.1': 6,
        },
        notes: {
          'sh.rate': 'a new target nearly nine times a second. Faster is more agitated.',
        },
        cables: [
          ['j.sh', 'j.att1In'],
          ['j.att1', 'j.osc12In'],
        ],
        listen: 'hold a key and the whistle jumps between random pitches.',
      },
      {
        title: 'Turn the hops into slides',
        module: 'util',
        why: 'GLIDE smooths the S&H’s steps, so the pitch swoops between targets instead of jumping. This is the difference between a computer bleep and a whistle.',
        set: {
          'sh.glide': 7,
        },
        notes: {
          'sh.glide':
            'about a tenth of a second to reach each new value. At 0 it steps; higher and it swoops more lazily.',
        },
        listen: 'the hops turning into quick, chattering slides.',
      },
      {
        title: 'Patch ENV 2 → ATT2 IN, ATT 2 → OSC 1',
        module: 'patch',
        why: 'Envelope 2 goes to Oscillator 1’s pitch through Attenuator 2, so each hit starts high and falls: a chirp at the front. Cable ENV 2 → ATT2 IN: replaces Attenuator 2’s usual input, the LFO, with Envelope 2. Cable ATT 2 → OSC 1: adds it to Oscillator 1’s pitch. 2 (Attenuator 2) at 6: how high each chirp starts before it falls. Envelope 2 A 0, D 150 ms, S 0, R 95 ms: an instant peak that falls over about 150 ms. D sets how long each chirp takes to fall.',
        set: {
          'env2.a': 0,
          'env2.d': 5,
          'env2.s': 0,
          'env2.r': 5,
          'att.2': 6,
        },
        cables: [
          ['j.env2', 'j.att2In'],
          ['j.att2', 'j.osc1In'],
        ],
        listen: 'a quick downward “tweet” on every key press, on top of the random slides.',
      },
      {
        title: 'A short echo',
        module: 'fx',
        why: 'A short analogue delay makes the chatter sound as if it is in a room.',
        set: {
          'delay.time': 4,
          'delay.repeats': 2,
          'delay.mix': 2.5,
        },
        notes: {
          'delay.time': 'a very short gap.',
          'delay.repeats': 'a single quick repeat.',
          'delay.mix': 'quiet against the dry whistle.',
        },
        listen: 'a small slap-back after each chirp. Turn MIX to 0 to hear it dry.',
      },
    ],
    context: {
      'osc1.shape': 'Sine, for a clean whistle. Towards triangle it gets slightly reedy.',
      'sh.rate': 'How often the pitch picks a new target. Faster is more agitated.',
      'sh.glide':
        'How long the pitch takes to reach each new target. At 0 it steps; higher up it swoops.',
      'att.1': 'How wide the random pitch range is.',
      'att.2': 'How high each chirp starts before it falls.',
      'env2.d': 'How long each chirp takes to fall.',
      'osc1.tune': 'The centre of the whistle’s range.',
    },
    tweaks: [
      {
        id: 'sh.glide',
        try: 'Compare 0 with 8',
        hear: 'At 0 the pitch steps like a computer. At 8 it never quite arrives and turns into a slow, sad warble.',
      },
      {
        id: 'sh.rate',
        try: 'Sweep from 5 to 9 while you hold a key',
        hear: 'The chatter goes from thoughtful to frantic.',
      },
      {
        id: 'att.2',
        try: 'Raise to 8 and shorten Envelope 2’s D to 4',
        hear: 'Each hit becomes a sharp downward "pew".',
      },
      {
        id: 'vcf.reso',
        try: 'Set MODE to band-pass, FREQ to 7, RESO to 6 and SHAPE to 2',
        hear: 'A sawtooth through a resonant band-pass: the whistle turns into a nasal, more voice-like squawk.',
      },
    ],
  },
  {
    id: 'rubber-drive-bass',
    name: 'Distorted Rubber Bass',
    ref: 'Mr. Oizo’s "Flat Beat" boiled down: a fat, overdriven bass that bends into each note and honks',
    artist: 'Mr. Oizo',
    tags: ['bass', 'french house', '90s'],
    level: 2,
    blurb: 'Fat, overdriven bass that bends into each note and honks as the filter closes.',
    how: 'That bass came from a Korg MS-20, a small semi-modular with a resonant filter that distorts when pushed. Three things make the sound: a low pulse wave, a resonant filter that closes over about a quarter of a second on each note, and heavy overdrive after it. Portamento of nearly half a second makes the pitch bend from each note into the next, which is the rubbery part.',
    bpm: 118,
    riff: [
      [0, 36, 0.7],
      [1, 36, 0.2],
      [1.5, 43, 0.45],
      [2, 41, 0.7],
      [3, 34, 0.2],
      [3.5, 35, 0.45],
    ],
    steps: [
      {
        title: 'A low pulse with a sawtooth an octave below',
        module: 'osc',
        why: 'A low pulse leads, with a sawtooth an octave below for the floor.',
        set: {
          'osc.mix': -1.5,
          'osc1.shape': 1,
          'osc1.width': 5,
          'osc1.range': '16',
          'osc1.tune': 0,
          'osc2.shape': 2,
          'osc2.range': '32',
          'osc2.tune': 0,
        },
        notes: {
          'osc.mix':
            'the crossfader between the two oscillators, left of centre, so the pulse leads.',
          'osc2.range': 'a hollow square in bass range.',
          'osc1.range': 'the lowest octave setting, an octave below Oscillator 1, for weight.',
          'osc2.tune': 'in tune.',
        },
        listen: 'a deep, hollow bass with a buzzy floor.',
      },
      {
        title: 'Resonant filter that closes on each note',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) sits low with strong resonance, and Envelope 2, the filter envelope, opens it wide and lets it honk shut on each note.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 3.6,
          'vcf.reso': 6.5,
          'vcf.keyTrk': false,
          'vcf.envDepth': 5.5,
          'env2.a': 0,
          'env2.d': 5.5,
          'env2.s': 2,
          'env2.r': 4,
        },
        notes: {
          'vcf.freq': 'dark at rest.',
          'vcf.reso': 'the honk, which the overdrive will squash into dirt.',
          'vcf.keyTrk': 'cutoff fixed.',
          'vcf.envDepth': 'how far the filter opens at the start of each note.',
          'env2.r': 'D is how long it takes to close, the length of each “wow”.',
        },
        listen: 'a resonant “wow” on every note.',
      },
      {
        title: 'Heavy overdrive',
        module: 'fx',
        why: 'Heavy overdrive after the filter is where most of the character comes from.',
        set: {
          'od.drive': 8.5,
          'od.tone': 3.5,
          'od.level': 5.5,
        },
        notes: {
          'od.drive':
            'flattens the peaks the resonance makes, which is where the dirt comes from. Lower it and the sound turns polite.',
          'od.tone': 'below centre, keeping the distortion fat, not fizzy.',
          'od.level': 'brought down to make up for the extra loudness.',
        },
        listen: 'a fat, dirty honk. Sweep DRIVE from 2 to 8.5 to hear it go from clean to crushed.',
      },
      {
        title: 'Bend into every note',
        module: 'glide',
        why: 'Portamento makes the pitch bend from each note into the next. That is the rubbery part.',
        set: {
          'porta.time': 2.2,
        },
        notes: {
          'porta.time':
            'nearly half a second, so the pitch is still moving when each note starts. Shorter tightens the line; at 0 notes jump.',
        },
        listen: 'every note bending into place, most obvious on wide jumps.',
      },
      {
        title: 'Held notes that stop short',
        module: 'amp',
        why: 'Envelope 1 shapes loudness: held notes stay fat and stop short.',
        set: {
          'env1.a': 0,
          'env1.d': 6,
          'env1.s': 8,
          'env1.r': 3.5,
        },
        notes: {
          'env1.a': 'instant start.',
          'env1.s': 'a small dip to a high held level.',
          'env1.r': 'a quick release, so notes stop almost as soon as you let go.',
        },
        listen: 'solid held notes and clean stops between them.',
      },
    ],
    context: {
      'vcf.reso': 'The honk. The overdrive then squashes it, which makes the dirt.',
      'vcf.envDepth': 'How far the filter opens at the start of each note.',
      'env2.d': 'How long the filter takes to close: the length of each "wow".',
      'od.drive': 'Most of the character is here. Lower it and the sound turns polite.',
      'od.tone': 'Below centre, to keep the distortion fat and not fizzy.',
      'porta.time': 'The bend between notes.',
      'osc2.range': 'An octave below Oscillator 1, for weight.',
    },
    tweaks: [
      {
        id: 'od.drive',
        try: 'Compare 3 with 10',
        hear: 'At 3 it is a clean squelchy bass. At 10 the resonance is crushed into a square, buzzing honk.',
      },
      {
        id: 'porta.time',
        try: 'Set to 0, then to 4',
        hear: 'At 0 the rubber goes and the notes are rigid. At 4 the line slurs like a slowed-down record.',
      },
      {
        id: 'vcf.freq',
        try: 'Move between 3 and 5 while the riff plays',
        hear: 'The honk moves from a low "oo" to an open "ah".',
      },
    ],
  },
  {
    id: 'sync-buzz-glam-bass',
    name: 'Buzzing Glam Riff Bass',
    ref: 'Hard, buzzing riff bass with a fixed nasal sync edge, close to the glam stomp of Goldfrapp’s "Strict Machine"',
    artist: 'Goldfrapp',
    tags: ['bass', 'electro glam', '00s'],
    level: 2,
    blurb: 'Hard, buzzing riff bass with a fixed nasal edge, a little like a fuzz guitar.',
    how: 'Will Gregory’s glam sounds came from a Korg MS-20 pushed until it buzzed. The Neutron gets to a similar place with oscillator sync. With OSC SYNC on, Oscillator 2 is forced to restart in step with Oscillator 1, so it always plays Oscillator 1’s note, and its own TUNE knob changes the tone instead: turning it up adds a hard, nasal buzz at a fixed spot. Here it is set and left alone, not swept. Overdrive adds the fuzz, and a swung riff does the rest.',
    bpm: 126,
    riff: [
      [0, 40, 0.6],
      [0.67, 40, 0.3],
      [1, 40, 0.6],
      [1.67, 43, 0.3],
      [2, 45, 0.6],
      [2.67, 45, 0.3],
      [3, 43, 0.6],
      [3.67, 38, 0.3],
    ],
    steps: [
      {
        title: 'Two sawtooths at 16’',
        module: 'osc',
        why: 'Two sawtooths start the riff bass. Oscillator 2 will carry the character, so the mix leans towards it.',
        set: {
          'osc.mix': 3,
          'osc1.shape': 2,
          'osc2.shape': 2,
          'osc1.range': '16',
          'osc2.range': '16',
          'osc1.tune': 0,
        },
        notes: {
          'osc.mix':
            'the crossfader between the two oscillators, right of centre: mostly Oscillator 2, with Oscillator 1 for weight.',
          'osc2.shape': 'the brightest, buzziest wave.',
          'osc1.tune': 'bass octave.',
        },
        listen: 'a thick, buzzy saw bass.',
      },
      {
        title: 'Sync on, Oscillator 2 tuned up',
        module: 'osc',
        why: 'Hard sync makes Oscillator 2 restart in step with Oscillator 1, so it always plays Oscillator 1’s note. Its own TUNE knob then changes the tone instead of the pitch.',
        set: {
          'osc.sync': true,
          'osc2.tune': 3.2,
        },
        notes: {
          'osc.sync': 'Oscillator 2 is locked to Oscillator 1’s pitch.',
          'osc2.tune':
            'where the buzz sits. Higher is thinner and more nasal; here it is set and left alone, not swept.',
        },
        listen:
          'no pitch change, but a hard, nasal buzz that stays the same on every note. Turn osc 2 TUNE slowly to hear the tearing sync sweep.',
      },
      {
        title: 'Filter mostly open',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is left open enough to let the buzz through, with a small push from Envelope 2, the filter envelope.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 6.2,
          'vcf.reso': 2,
          'vcf.keyTrk': false,
          'vcf.envDepth': 2.5,
          'env2.a': 0,
          'env2.d': 5,
          'env2.s': 4,
          'env2.r': 4,
        },
        notes: {
          'vcf.freq': 'open enough for the sync buzz.',
          'vcf.reso': 'a slight peak.',
          'vcf.keyTrk': 'the cutoff does not follow the keys.',
          'vcf.envDepth': 'a little extra bite at the start of each note.',
        },
        listen: 'a slightly brighter front on each note.',
      },
      {
        title: 'Fuzz',
        module: 'fx',
        why: 'The overdrive, after the filter, adds the fuzz, a little like a fuzz guitar.',
        set: {
          'od.drive': 6.5,
          'od.tone': 5.5,
          'od.level': 6,
        },
        notes: {
          'od.drive': 'heavy grit.',
          'od.tone': 'just above centre, a touch bright.',
          'od.level': 'brought down to allow for the drive.',
        },
        listen: 'a hard, fuzzy buzz. Set DRIVE to 1 to hear the clean sync tone underneath.',
      },
      {
        title: 'Firm notes with a slight slur',
        module: 'amp',
        why: 'Envelope 1 shapes loudness for a firm riff, and a short slide blurs the joins.',
        set: {
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 9,
          'env1.r': 3.5,
          'porta.time': 0.8,
        },
        notes: {
          'env1.s': 'full-level held notes.',
          'env1.r': 'a short release, so notes stop cleanly.',
          'porta.time': 'about 60 ms of slide between notes.',
        },
        listen: 'tight notes with a slight slur. Play a swung riff to hear it groove.',
      },
    ],
    context: {
      'osc.sync':
        'On. Oscillator 2 is locked to Oscillator 1’s pitch, so its TUNE knob changes tone, not pitch.',
      'osc2.tune': 'Where the buzz sits. Higher is thinner and more nasal.',
      'osc.mix': 'Right of centre: mostly the synced oscillator, with Oscillator 1 for weight.',
      'od.drive': 'The fuzz.',
      'vcf.freq': 'Open enough to let the buzz through.',
    },
    tweaks: [
      {
        id: 'osc2.tune',
        try: 'Turn slowly from 0 to 5 while the riff plays',
        hear: 'The buzz climbs through the tone like a wah pedal, while the notes stay where they are.',
      },
      {
        id: 'osc.sync',
        try: 'Switch OSC SYNC off',
        hear: 'Oscillator 2 goes back to playing its own pitch, a little over a fifth above: a sour power chord instead of a buzz.',
      },
      {
        id: 'osc.mix',
        try: 'Turn fully left',
        hear: 'Only the plain sawtooth is left, which shows how much of the character is the synced oscillator.',
      },
    ],
  },
  {
    id: 'opposite-drift-pad',
    name: 'Pad with Opposite Drifting Detune',
    ref: 'A soft pad whose two oscillators drift apart and back, so the beating speeds and slows, near Aphex Twin’s "Rhubarb"',
    artist: 'Aphex Twin',
    tags: ['pad', 'ambient', 'gentle', 'soft', 'calm', '90s'],
    level: 2,
    blurb:
      'Soft, slow pad whose two oscillators drift apart and back together, so the beating between them speeds up and slows down by itself.',
    how: 'A fixed detune beats at one steady speed, and the ear soon notices the pattern. Here the detune itself moves. The LFO, turned almost to nothing by Attenuator 2, goes into MULT to make two copies. One copy pushes Oscillator 1’s pitch. The other goes through the inverter first, so it pushes Oscillator 2 the opposite way by the same amount. As the LFO rises the oscillators move apart; as it falls they meet, cross and move apart the other way. The pitch you hear stays centred because the two always move by equal amounts. Both oscillators sit between triangle and sine, and a half-closed filter and slow envelopes keep everything soft.',
    bpm: 48,
    riff: [
      [0, 57, 3.6],
      [4, 60, 3.6],
      [8, 55, 3.6],
      [12, 52, 3.6],
    ],
    steps: [
      {
        title: 'Two soft oscillators in unison',
        module: 'osc',
        why: 'Both oscillators (the circuits that make the raw tone) start on the same soft wave at the same pitch. The movement comes later from the patch bay, so for now this is a plain, round tone with no buzz. SHAPE 3.3 and 3.5 (triangle towards sine).',
        set: {
          'osc.mix': -1.5,
          'osc1.shape': 3.3,
          'osc1.range': '8',
          'osc1.tune': 0,
          'osc2.shape': 3.5,
          'osc2.range': '8',
          'osc2.tune': 0,
        },
        notes: {
          'osc2.shape':
            'the Neutron’s SHAPE knob morphs between waves. Between triangle and sine there are very few harmonics, so the pad stays soft. Turn towards saw for a brighter, more string-like pad.',
          'osc2.tune': 'same octave, no detune from the knobs. The detune arrives in step 4.',
          'osc.mix':
            'a crossfader, not two level knobs. At dead centre the two waves could cancel completely when they oppose each other and the note would drop out; with Oscillator 1 louder it only dips.',
        },
        listen:
          'a steady, flute-like tone. Turn OSC MIX to the centre later, once the drift is patched, and the dips get deeper.',
      },
      {
        title: 'Slow in, slow out',
        module: 'amp',
        why: 'Envelope 1 is wired to the VCA (voltage-controlled amplifier), so it shapes the loudness of each note. Slow settings at both ends turn separate notes into a pad that overlaps itself.',
        set: {
          'env1.a': 7.8,
          'env1.d': 7,
          'env1.s': 8,
          'env1.r': 9,
        },
        notes: {
          'env1.a':
            'attack, the fade-in. Slow enough that nothing starts with a hit; shorter makes it an organ, longer makes it a swell.',
          'env1.s':
            'after the fade-in the level falls a little to the sustain and holds while the key is down.',
          'env1.r':
            'release, the fade after you let go. Long, so each chord is still ringing as the next one fades in.',
        },
        listen:
          'play two chords one after the other. The first hangs on under the second instead of stopping.',
      },
      {
        title: 'A half-closed filter that opens a little',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) sets how bright the pad is. Here it is half closed for softness, and a slow second envelope opens it a little as each note grows.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 5.8,
          'vcf.reso': 1,
          'vcf.keyTrk': true,
          'vcf.envDepth': 2,
          'env2.a': 8.5,
          'env2.d': 8,
          'env2.s': 6,
          'env2.r': 8.5,
        },
        notes: {
          'vcf.freq':
            'keeps the lows, cuts the top. Most of the softness comes from here; turn right for a brighter pad.',
          'vcf.reso':
            'resonance, a boost at the cutoff. Just a trace, so the filter has a slight edge without ringing.',
          'vcf.keyTrk':
            'key tracking, so the cutoff follows the keyboard and high notes are no duller than low ones.',
          'vcf.envDepth':
            'Envelope 2 lifts the cutoff slightly. Its slow attack means each note brightens over its first second instead of plucking.',
        },
        listen: 'hold a note and hear it open up gently after it has faded in.',
      },
      {
        title: 'Patch ATT 2 → MULT, MULT 1 → OSC 1, MULT 2 → INVERT IN, INVERT → OSC 2',
        module: 'patch',
        why: 'The patch bay makes the detune move. One slow LFO (low-frequency oscillator, a wave too slow to hear that moves other settings) pushes the two oscillators’ pitches in opposite directions, so they drift apart and back while the note stays centred. ATT 2 → MULT, MULT 1 → OSC 1: Attenuator 2 already carries the LFO, so its output is the LFO at the level of its knob. MULT copies it; one copy goes to Oscillator 1’s pitch. MULT 2 → INVERT IN, INVERT → OSC 2: the other copy is turned upside down, so Oscillator 2 moves the opposite way by the same amount. 2 at 0.4: must stay very low. A full-strength LFO would move the pitch by two octaves; here each oscillator moves by well under a semitone.',
        set: {
          'att.2': 0.35,
          'lfo.rate': 1,
          'lfo.shape': 0,
          'lfo.keySync': false,
        },
        notes: {
          'lfo.keySync':
            'about 16 seconds per cycle. A sine lingers at its widest and passes quickly through unison.',
        },
        cables: [
          ['j.att2', 'j.multIn'],
          ['j.mult1', 'j.osc1In'],
          ['j.mult2', 'j.invertIn'],
          ['j.invert', 'j.osc2In'],
        ],
        listen:
          'hold one note. The beating starts slow, speeds up, slows to nothing and starts again.',
      },
      {
        title: 'Delay for space',
        module: 'fx',
        why: 'The last stage adds space behind the pad and makes sure the overdrive adds no grit.',
        set: {
          'od.drive': 0,
          'delay.time': 8.5,
          'delay.repeats': 5,
          'delay.mix': 3,
        },
        notes: {
          'od.drive':
            'the overdrive is always in the signal path. At zero it is close to clean, which suits a soft pad.',
          'delay.time': 'long gaps, so you hear echoes rather than a thickening.',
          'delay.repeats':
            'a handful of echoes, each quieter and darker than the one before, because this is an analogue bucket-brigade delay.',
          'delay.mix':
            'the echoes sit well behind the notes. More MIX pushes the pad further back in the mix.',
        },
        listen: 'short chords leaving a soft trail that fills the gaps between them.',
      },
    ],
    context: {
      'att.2':
        'In this sound this is the width of the detune. At 0.35 the oscillators are at most a sixth of a semitone apart. It also feeds pulse width, but that only matters on pulse shapes, and there are none here.',
      'lfo.rate':
        'How long the detune takes to open, close and open the other way: 16 seconds here.',
      'lfo.shape':
        'A sine slows down at each end, so the detune lingers at its widest and passes quickly through unison.',
      'osc1.shape':
        'Between triangle and sine. Turn towards saw for a brighter, more string-like pad.',
      'osc.mix':
        'Sets how deep the dips in the beating are. At the centre the two oscillators can cancel each other completely; off centre they cannot.',
      'vcf.freq': 'The overall brightness. Most of the softness comes from here.',
      'vcf.envDepth': 'How much each note brightens as Envelope 2 slowly rises.',
      'env1.a': 'How slowly each note fades in.',
      'env1.r': 'How slowly it fades out after the key is released.',
      'delay.mix': 'How loud the echoes are behind the notes.',
    },
    tweaks: [
      {
        id: 'att.2',
        try: 'Raise to 0.8',
        hear: 'At its widest the beating becomes fast and slightly sour, then calms again as the oscillators come back together.',
      },
      {
        id: 'lfo.rate',
        try: 'Raise to 2.5',
        hear: 'The detune opens and closes every three seconds, which sounds more like a slow chorus effect.',
      },
      {
        id: 'osc2.tune',
        try: 'Set to 0.03',
        hear: 'The oscillators now meet at a different point in the LFO’s cycle, and the beating is clearly faster on one side of that point than on the other.',
      },
      {
        id: 'osc.para',
        try: 'Switch PARAPHONIC on and hold two keys',
        hear: 'Two-note chords, where the interval between the notes goes slowly in and out of tune.',
      },
    ],
  },
  {
    id: 'worn-tape-echo-pad',
    name: 'Pad with Worn-Tape Echoes',
    ref: 'Boards of Canada’s "Olson" as a patch: a warm pad whose echoes waver like tired tape while the notes stay true',
    artist: 'Boards of Canada',
    tags: ['pad', 'ambient', 'gentle', 'soft', 'lo-fi', '90s'],
    level: 2,
    blurb:
      'Warm two-note pad that stays in tune while its echoes waver in pitch, like a tape machine that cannot hold its speed.',
    how: 'Changing a delay’s time while sound is inside it bends the pitch of the echoes, the way a tape does when it slows down and speeds up. This patch does that on purpose and keeps it random. The sample-and-hold picks a new random voltage about every two seconds, and its GLIDE knob turns the steps into slow slides. That voltage goes through Attenuator 1, turned down low, into DELAY TIME. The notes you play are untouched; only the echoes drift a little sharp and then a little flat. With MIX at half, the steady note and its drifting echo together sound like a slow, uneven chorus. A trace of noise under the oscillators stands in for tape hiss.',
    bpm: 54,
    riff: [
      [0, 57, 3.5],
      [0, 64, 3.5],
      [4, 53, 3.5],
      [4, 60, 3.5],
      [8, 55, 3.5],
      [8, 62, 3.5],
      [12, 52, 3.5],
      [12, 59, 3.5],
    ],
    steps: [
      {
        title: 'Two mellow oscillators, two notes',
        module: 'osc',
        why: 'Two soft oscillators (the circuits that make the raw tone) give a warm, slightly hollow base, and paraphonic mode lets you hold two notes at once. SHAPE osc 1 2.7 (saw towards triangle).',
        set: {
          'osc.mix': 0,
          'osc1.shape': 2.7,
          'osc1.range': '8',
          'osc1.tune': 0,
          'osc2.shape': 3,
          'osc2.range': '8',
          'osc2.tune': 0.02,
          'osc.para': true,
        },
        notes: {
          'osc.mix': 'a crossfader, so the centre is an equal blend of both.',
          'osc1.shape': 'a saw with most of its buzz taken off. Turn left for more bite.',
          'osc2.range':
            'a plain triangle underneath for body, tuned a hair sharp (too little to show on the chip).',
          'osc.para':
            'two held keys each get their own oscillator. They still share one filter and one amplifier, so both notes fade together.',
        },
        listen:
          'hold two keys a few notes apart and both sound, one on each oscillator. Turn OSC MIX fully left and only one of the two notes remains.',
      },
      {
        title: 'Soft loudness',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). Soft settings take the edge off the start and let chords overlap.',
        set: {
          'env1.a': 7.2,
          'env1.d': 7,
          'env1.s': 8,
          'env1.r': 8.6,
        },
        notes: {
          'env1.a': 'a third of a second to fade in, so there is no click at the front.',
          'env1.s': 'the level eases down slightly after the fade-in and holds.',
          'env1.r':
            'nearly two seconds of fade after you let go. Shorter makes the chords stop; longer blurs them together.',
        },
        listen: 'change chords and hear the old one fading under the new one.',
      },
      {
        title: 'Warm filter and a little hiss',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) warms the tone, and a little noise goes in with the oscillators to stand in for tape hiss.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 6.2,
          'vcf.reso': 1.5,
          'vcf.keyTrk': true,
          'vcf.envDepth': 0,
          'mix.noise': 1.5,
        },
        notes: {
          'vcf.freq':
            'cuts the top off for a warm, dull-edged pad. Turn right for a brighter, more present sound.',
          'vcf.reso': 'resonance, a small lift at the cutoff that gives the filter a faint edge.',
          'vcf.envDepth':
            'the cutoff follows the keyboard, and no envelope moves it, so the tone stays steady.',
          'mix.noise':
            'white noise added before the filter. The filter darkens it into a quiet hiss that follows the notes through the envelope.',
        },
        listen: 'a faint hiss that appears and fades with each chord.',
      },
      {
        title: 'A long delay, mixed high',
        module: 'fx',
        why: 'A long, loud delay sets up the echoes that the patch will bend later. For now they are clean copies of the chord.',
        set: {
          'od.drive': 0,
          'delay.time': 8.5,
          'delay.repeats': 6,
          'delay.mix': 5,
        },
        notes: {
          'od.drive': 'no grit from the overdrive stage.',
          'delay.time': 'long enough to hear distinct echoes.',
          'delay.repeats':
            'plenty of repeats. Each one is darker than the last, as on an analogue bucket-brigade delay.',
          'delay.mix':
            'the echo is as loud as the note, which is where the chorus-like thickening will be strongest.',
        },
        listen:
          'hold a chord and let go. The echoes are in tune, one after another. Remember this; the next step makes them waver.',
      },
      {
        title: 'Patch S&H → ATT1 IN and ATT 1 → DELAY TIME',
        module: 'patch',
        why: 'The patch bay adds slow, random tape wobble to the echoes. The S&H (sample and hold) makes a random voltage, which gently moves the delay time; changing the time while sound is inside the delay bends the echoes’ pitch. S&H → ATT1 IN: the random voltage replaces Attenuator 1’s usual input. ATT 1 → DELAY TIME: adds it to the TIME knob. Knob 1 at 1 keeps it small, a fraction of a semitone; more makes the echoes go audibly out of tune.',
        set: {
          'att.1': 1,
          'sh.rate': 1.5,
          'sh.glide': 10,
        },
        notes: {
          'sh.rate': 'a new random target about every two seconds.',
          'sh.glide': 'slides to each target instead of jumping. At zero each jump would chirp.',
        },
        cables: [
          ['j.sh', 'j.att1In'],
          ['j.att1', 'j.delayTime'],
        ],
        listen:
          'hold a chord. The echoes drift a little flat, then sharp, and later repeats wander further than early ones.',
      },
    ],
    context: {
      'att.1':
        'In this sound this is how far the random voltage moves the delay time, and so how far out of tune the echoes go. At 1 it is a small fraction of a semitone.',
      'sh.rate': 'How often the drift picks a new target: about every two seconds here.',
      'sh.glide':
        'How slowly the delay time moves to each new target. At zero the time would jump, and each jump is heard as a short chirp in the echoes.',
      'delay.mix':
        'At half, the dry note and the echo are equally loud, which is where the chorus-like thickening is strongest.',
      'delay.repeats':
        'Each repeat passes through the drifting delay again, so later echoes are further out of tune than early ones.',
      'delay.time': 'The gap before the echo. The random voltage is added to this setting.',
      'mix.noise':
        'A quiet hiss under the oscillators. It goes through the filter, the envelope and the delay with them.',
      'osc.para':
        'Gives each oscillator its own note. There is still one filter and one amplifier, so both notes fade together.',
      'vcf.freq': 'The overall warmth of the pad.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Raise to 2.5',
        hear: 'The echoes swing well out of tune: a badly damaged tape.',
      },
      {
        id: 'sh.glide',
        try: 'Lower to 5',
        hear: 'The delay time now jumps to each new value, and every jump makes a short chirp in the echoes.',
      },
      {
        id: 'delay.mix',
        try: 'Turn fully right',
        hear: 'Only the echoes are left. Everything arrives late and nothing is quite in tune.',
      },
      {
        id: 'mix.noise',
        try: 'Raise to 3',
        hear: 'A clear layer of hiss that swells with each chord.',
      },
    ],
  },
  {
    id: 'overtone-sweep-drone',
    name: 'Drone with a Slow Overtone Sweep',
    ref: 'A low drone with a quiet whistle stepping slowly through its overtones, the ARP-made stillness of Éliane Radigue’s "Kyema"',
    artist: 'Éliane Radigue',
    tags: ['drone', 'ambient', 'gentle', 'calm', 'minimal'],
    level: 2,
    blurb:
      'Steady low drone that needs no key held, with a quiet whistle above it that climbs and descends through the overtones one at a time.',
    how: 'A sawtooth contains every harmonic: tones at whole-number multiples of the note’s pitch, stacked above it. Normally they blend into one sound. A low-pass filter with high resonance boosts a narrow band at its cutoff, so whichever harmonic sits there stands out from the rest. Move the cutoff very slowly and the harmonics are picked out one after another, like a slow scale above the drone. The LFO, already wired to the filter through MOD DEPTH, does the moving: a triangle wave that takes about half a minute per cycle. VCA BIAS holds the amplifier open, so the keys only choose the pitch.',
    bpm: 60,
    riff: [
      [0, 50, 7.5],
      [8, 48, 7.5],
    ],
    steps: [
      {
        title: 'A low sawtooth with a soft partner',
        module: 'osc',
        why: 'The two oscillators (the circuits that make the raw tone) set up a low drone with plenty of harmonics for the filter to pick out later.',
        set: {
          'osc.mix': -2,
          'osc1.shape': 2,
          'osc1.range': '16',
          'osc1.tune': 0,
          'osc2.shape': 3,
          'osc2.range': '16',
          'osc2.tune': 0.02,
        },
        notes: {
          'osc1.shape':
            'a sawtooth contains every harmonic, so it is the raw material for the sweep. 16’ is an octave below normal.',
          'osc2.range':
            'a softer wave a hair sharp (too little to show on the chip), adding weight at the bottom and a very slow beat.',
          'osc.mix':
            'a crossfader leaning towards the saw. Turn right and the drone gets rounder, with fewer harmonics to find.',
        },
        listen:
          'a bright, buzzy low note. The filter is still wide open, so every harmonic blends into one sound.',
      },
      {
        title: 'Hold the amplifier open',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) sets loudness. Here it is held part open so the drone sounds with no key held, and the keys add swells and choose pitch.',
        set: {
          'vca.bias': 5,
          'env1.a': 8.5,
          'env1.d': 7,
          'env1.s': 4,
          'env1.r': 9,
          'porta.time': 3,
        },
        notes: {
          'vca.bias':
            'holds the amplifier open whatever the envelope does. At zero the drone would only sound while a key is down.',
          'env1.r':
            'adds to the bias, so each key press is a slow swell on top of the drone that settles back.',
          'porta.time':
            'portamento, a slide in pitch from one note to the next. Turn it down for a jump.',
        },
        listen:
          'let go of all keys and the drone carries on. Press a new key and the pitch slides there.',
      },
      {
        title: 'A narrow resonant peak',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) becomes a narrow peak that picks one harmonic out of the saw and makes it whistle above the drone.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 6,
          'vcf.reso': 8.6,
          'vcf.keyTrk': true,
          'vcf.envDepth': 0,
        },
        notes: {
          'vcf.reso':
            'resonance boosts a narrow band at the cutoff. At 8.6 it is just short of whistling by itself. Lower it and the harmonics blend back; above about 9.3 the filter sings on its own and stops following them.',
          'vcf.freq':
            'with KEY TRK on this is the cutoff at middle C. On the low D of the riff the peak lands near 450 Hz, that note’s sixth harmonic.',
          'vcf.keyTrk': 'key tracking keeps the peak on the same harmonic as you change note.',
          'vcf.envDepth': 'no envelope moves the cutoff.',
        },
        listen: 'the drone with one steady overtone ringing above it.',
      },
      {
        title: 'Let the LFO move the peak, very slowly',
        module: 'lfo',
        why: 'The LFO (low-frequency oscillator, a slow wave that moves other settings) is already wired to the cutoff, so turning up MOD DEPTH walks the peak through the harmonics one at a time.',
        set: {
          'vcf.modDepth': 2,
          'lfo.rate': 0.4,
          'lfo.shape': 1,
          'lfo.keySync': false,
        },
        notes: {
          'vcf.modDepth':
            'how far the LFO moves the cutoff. An octave each way, from about the third harmonic up to the twelfth. Wider and the top of the sweep fades, as a saw’s high harmonics are quieter.',
          'lfo.rate': 'one trip up and down every half minute or so.',
          'lfo.shape':
            'moves at an even speed, so each overtone gets the same time. A sine would linger at the ends.',
          'lfo.keySync': 'the LFO runs free; key presses do not restart it.',
        },
        listen:
          'the whistle stepping from one overtone to the next, like a slow scale, rather than a smooth glide.',
      },
      {
        title: 'Level, air and space',
        module: 'fx',
        why: 'The last stage keeps the loud resonant peak under control and adds air and space.',
        set: {
          'od.drive': 0,
          'od.level': 4.5,
          'mix.noise': 1,
          'delay.time': 9,
          'delay.repeats': 6,
          'delay.mix': 3.5,
        },
        notes: {
          'od.level':
            'the overdrive is always in the path. No drive keeps it clean, and LEVEL comes down because the resonant peak is loud.',
          'mix.noise':
            'a trace of white noise gives the peak something to ring on between harmonics, heard as a faint breath.',
          'delay.mix': 'a long analogue delay that blurs each step of the sweep into the next.',
        },
        listen:
          'the steps between overtones smearing together, and a soft breath under the whistle.',
      },
    ],
    context: {
      'vcf.reso':
        'In this sound this is how clearly one overtone stands out. Lower it and the overtones blend back into a plain filtered drone; above about 9.3 the filter whistles by itself and no longer follows the harmonics.',
      'vcf.freq': 'The centre of the sweep. The LFO moves the peak either side of this point.',
      'vcf.modDepth':
        'How far the peak travels: an octave each way at 2. The higher harmonics of a sawtooth are quieter, so a wider sweep fades at the top.',
      'lfo.rate': 'How long one trip up and down the overtones takes: about half a minute here.',
      'lfo.shape':
        'Triangle moves at an even speed. A sine would linger at the top and bottom of the sweep.',
      'vca.bias':
        'Keeps the amplifier open so the drone sounds with no key held. At zero the patch only sounds while a key is down.',
      'osc1.shape':
        'The sawtooth supplies the harmonics. The filter can only bring out what the oscillator contains.',
      'porta.time': 'The slow slide in pitch when you move to another key.',
      'od.level': 'Pulled back to keep the resonant peak from getting loud.',
      'mix.noise': 'A faint breath that the resonant peak turns into a soft whistle.',
    },
    tweaks: [
      {
        id: 'vcf.reso',
        try: 'Lower to 4',
        hear: 'The separate overtones merge, and the sweep becomes an ordinary slow opening and closing of the filter.',
      },
      {
        id: 'osc1.shape',
        try: 'Turn to 1 (pulse) with WIDTH at 5',
        hear: 'A square wave has only the odd-numbered harmonics, so the whistle now climbs in wider steps.',
      },
      {
        id: 'vcf.mode',
        try: 'Switch to band-pass',
        hear: 'The body of the drone drops away and the overtone is left almost on its own.',
      },
      {
        id: 'lfo.rate',
        try: 'Raise to 2',
        hear: 'The sweep takes five seconds, and the overtones run up and down like a slow arpeggio.',
      },
    ],
  },
  {
    id: 'tuned-resonance-pluck',
    name: 'Soft Pluck with a Tuned Overtone',
    ref: 'A quiet, thumb-piano-like pluck with the same hollow ring on every key, from Hiroshi Yoshimura’s gentle synth world',
    artist: 'Hiroshi Yoshimura',
    tags: ['pluck', 'ambient', 'gentle', 'soft', 'calm', '80s'],
    level: 1,
    blurb:
      'Quiet, rounded pluck, a little like a thumb piano, with a hollow ring that stays the same on every note.',
    how: 'One triangle wave supplies a soft tone with few overtones. The character comes from the filter’s resonance, used here as a fixed part of the tone and not as a sweep. FREQ is set so the resonant peak sits on the triangle’s third harmonic, an octave and a fifth above the note, and KEY TRK moves the cutoff with the keyboard so the peak stays on that harmonic for every key. Envelope 2 starts the peak a little higher and lets it drop into place, which gives a soft knock at the front. Envelope 1 has no sustain, so each note dies away like a plucked one.',
    bpm: 66,
    riff: [
      [0, 64, 0.6],
      [1, 67, 0.6],
      [2.5, 72, 0.6],
      [4, 69, 0.6],
      [5, 64, 0.6],
      [6.5, 62, 1],
    ],
    steps: [
      {
        title: 'One triangle wave',
        module: 'osc',
        why: 'A single triangle wave makes a soft, rounded tone with few overtones. The filter will add the character later.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 3,
          'osc1.range': '8',
          'osc1.tune': 0,
        },
        notes: {
          'osc.mix':
            'the mixer is a crossfader, and fully left means only Oscillator 1 (the circuit making the tone) is heard.',
          'osc1.shape':
            'soft, with only odd-numbered harmonics, each much quieter than in a saw. It still has a third harmonic for the filter to find.',
          'osc1.tune': 'normal pitch, in tune.',
        },
        listen: 'a plain, flute-like note that holds while the key is down.',
      },
      {
        title: 'Plucked loudness',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). With no sustain, every note dies away by itself like a plucked string.',
        set: {
          'env1.a': 1.5,
          'env1.d': 8,
          'env1.s': 0,
          'env1.r': 8,
        },
        notes: {
          'env1.a': 'still instant to the ear, but enough to take the click off the start.',
          'env1.d':
            'how long each pluck takes to fade. Shorter makes it a tight marimba-like hit; longer rings on.',
          'env1.s': 'nothing held, so the note fades even with the key down.',
          'env1.r': 'short key presses still ring on after you let go.',
        },
        listen: 'each note fading away over about two seconds.',
      },
      {
        title: 'Put the resonant peak on the third harmonic',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is set up as a tuned ring: its resonant peak sits on the triangle’s third harmonic, an octave and a fifth above each note.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 5.95,
          'vcf.reso': 8.2,
          'vcf.keyTrk': true,
        },
        notes: {
          'vcf.reso':
            'resonance boosts a narrow band at the cutoff. At 8.2 it is strong and narrow. Lower it and the pluck goes plain; near maximum the filter sings by itself.',
          'vcf.freq':
            'with KEY TRK on this is the cutoff at middle C, three times that note’s pitch. Treat it as a tuning control; small moves matter.',
          'vcf.keyTrk':
            'key tracking moves the cutoff with the keyboard, so the peak stays on the third harmonic for every key.',
        },
        listen:
          'a hollow ring above each note. Switch KEY TRK off and the ring stays at one pitch while the notes move under it.',
      },
      {
        title: 'A soft knock at the front',
        module: 'env',
        why: 'Envelope 2 gives the peak a quick dip into place, which adds a soft knock at the front of each pluck.',
        set: {
          'vcf.envDepth': 1.5,
          'env2.a': 0,
          'env2.d': 5.5,
          'env2.s': 0,
          'env2.r': 5.5,
        },
        notes: {
          'vcf.envDepth':
            'how far Envelope 2 lifts the cutoff. Small, so the peak starts about an octave high. More makes a sharper knock.',
          'env2.s':
            'straight up, then down onto the third harmonic in about a quarter of a second, and nothing held.',
          'env2.r': 'a short release to match.',
        },
        listen:
          'a small “tok” at the start of each note before the ring settles. Sweep ENV DEPTH to hear it grow or vanish.',
      },
      {
        title: 'Clean, with a quiet echo',
        module: 'fx',
        why: 'The last stage keeps the tone clean and adds a quiet echo in the gaps.',
        set: {
          'od.drive': 0,
          'delay.time': 8,
          'delay.repeats': 4.5,
          'delay.mix': 3,
        },
        notes: {
          'od.drive': 'the overdrive is always in the path; at zero nothing roughens the tone.',
          'delay.time': 'a medium-long gap, heard as separate echoes.',
          'delay.repeats': 'a few repeats, each darker than the last.',
          'delay.mix': 'echoes well below the dry pluck.',
        },
        listen: 'each pluck repeating quietly in the gaps of a sparse line.',
      },
    ],
    context: {
      'vcf.freq':
        'In this sound this chooses which harmonic rings. 5.95 is the third harmonic. It is a tuning control here, so small movements matter.',
      'vcf.reso':
        'How strongly the chosen harmonic rings. Lower it and the pluck turns plain and soft; near maximum the filter sings by itself.',
      'vcf.keyTrk':
        'Keeps the peak on the same harmonic for every key. Without it the ring would stay at one fixed pitch while the notes moved underneath.',
      'vcf.envDepth': 'The size of the knock at the start of each note.',
      'env2.d': 'How quickly the peak drops into place.',
      'env1.d': 'How long each pluck takes to die away.',
      'osc1.shape':
        'A triangle has a third harmonic for the filter to boost, but only a quiet one, which is why the ring stays gentle.',
      'delay.mix': 'How loud the echoes are.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Raise to 6.65',
        hear: 'The ring moves up to the fifth harmonic, two octaves and a third above the note: thinner and more bell-like.',
      },
      {
        id: 'vcf.keyTrk',
        try: 'Switch KEY TRK off',
        hear: 'The ring stays at one pitch whatever you play, so some notes ring and others do not.',
      },
      {
        id: 'osc1.shape',
        try: 'Turn to 4 (sine)',
        hear: 'A sine has no overtones, so the ring almost disappears. Resonance can only boost what the oscillator supplies.',
      },
      {
        id: 'vcf.reso',
        try: 'Lower to 5',
        hear: 'A plain, soft pluck with only a hint of the ring.',
      },
    ],
  },
  {
    id: 'slow-noise-surf',
    name: 'Slow Surf from Filtered Noise',
    ref: 'Soft noise that swells and breaks at uneven intervals, like the synthesised ocean of Suzanne Ciani’s "Seven Waves"',
    artist: 'Suzanne Ciani',
    tags: ['fx', 'ambient', 'gentle', 'calm', 'noise', 'texture'],
    level: 2,
    blurb:
      'Waves of soft noise that rise and fall by themselves with no key held, each one brighter as it peaks, arriving at uneven intervals.',
    how: 'There is no oscillator in this sound. White noise is patched straight into the filter, which takes off the hiss and leaves a low rush. LFO UNI is patched into VCA CV in place of Envelope 1, so the LFO sets the loudness: each slow cycle is one wave, and no key is needed. The same LFO is already wired to the cutoff through MOD DEPTH, so a wave gets brighter as it gets louder. To stop the waves arriving at regular intervals, the sample-and-hold’s random voltage goes through Attenuator 1 into LFO RATE, so some waves come sooner and some later.',
    bpm: 60,
    riff: [
      [0, 60, 4],
      [10, 60, 4],
    ],
    steps: [
      {
        title: 'Patch NOISE → VCF IN',
        module: 'patch',
        why: 'No oscillator is used in this sound. A cable sends white noise straight into the VCF (voltage-controlled filter), which will turn the hiss into surf. NOISE → VCF IN: a cable into VCF IN replaces the oscillators at the filter’s input. The jack carries noise at full level; the NOISE knob is not involved.',
        set: {},
        cables: [['j.noise', 'j.vcfIn']],
        listen:
          'hold a key and you hear bright white noise. It only sounds while a key is held, because Envelope 1 still controls the amplifier.',
      },
      {
        title: 'Filter the hiss down to a rush',
        module: 'filter',
        why: 'The filter takes the fizz off the noise and leaves a low rush, like distant sea.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 5.3,
          'vcf.reso': 2.5,
          'vcf.keyTrk': false,
          'od.drive': 0,
        },
        notes: {
          'vcf.freq':
            'keeps only the low part of the noise. Turn left for a darker, further-off rush; right brings back the hiss.',
          'vcf.reso':
            'resonance, a lift at the cutoff that gives the rush a faint pitch. Higher values turn surf into wind.',
          'vcf.keyTrk':
            'key tracking would move the cutoff with the keys, but there is no note to follow.',
          'od.drive': 'keeps the overdrive stage clean.',
        },
        listen: 'hold a key and the hiss becomes a soft roar.',
      },
      {
        title: 'Patch LFO UNI → VCA CV',
        module: 'patch',
        why: 'The LFO (low-frequency oscillator, a slow wave that moves other settings) takes over the VCA (voltage-controlled amplifier), so each slow cycle becomes one wave and no key is needed. LFO UNI → VCA CV: replaces Envelope 1 at the amplifier. LFO UNI only goes upwards from zero, so the amplifier goes from closed to fully open and back. The plain LFO jack would spend half of each cycle below zero, which is silence.',
        set: {
          'lfo.rate': 1.2,
          'lfo.shape': 0,
          'lfo.keySync': false,
          'vca.bias': 1.5,
        },
        notes: {
          'lfo.keySync': 'one wave every 12 seconds or so. A sine swells and falls away evenly.',
          'vca.bias':
            'holds the amplifier slightly open, so a quiet wash remains between waves. At zero there is silence between them.',
        },
        cables: [['j.lfoUni', 'j.vcaCv']],
        listen: 'without touching a key, the rush swells up and dies back.',
      },
      {
        title: 'Brighter as it gets louder',
        module: 'mod',
        why: 'The filter now moves with the waves, so each one gets brighter as it peaks. The keyboard gets a job of its own too.',
        set: {
          'vcf.modDepth': 1.6,
          'vcf.envDepth': 1.5,
          'env2.a': 8.8,
          'env2.d': 8,
          'env2.s': 10,
          'env2.r': 9,
        },
        notes: {
          'vcf.modDepth':
            'the LFO is already wired to the cutoff; this sets how far. Most of an octave each way, in step with the loudness.',
          'vcf.envDepth': 'how far Envelope 2 lifts the cutoff.',
          'env2.r': 'very slow, and fully held while the key is down.',
        },
        listen:
          'each wave getting brighter as it gets louder. Hold any key and the surf slowly brightens; let go and it darkens again.',
      },
      {
        title: 'Patch S&H → ATT1 IN and ATT 1 → LFO RATE',
        module: 'patch',
        why: 'The waves are still regular. The S&H (sample and hold) supplies a slowly wandering random voltage that speeds the LFO up and slows it down, so waves arrive unevenly. S&H → ATT1 IN, ATT 1 → LFO RATE: the random voltage goes through Attenuator 1 and is added to the LFO RATE knob. 1 at 5: how uneven the timing gets. The LFO can run anywhere from about a quarter to four times its set speed, though rarely at the extremes.',
        set: {
          'att.1': 5,
          'sh.rate': 0,
          'sh.glide': 10,
        },
        notes: {
          'sh.rate': 'a new random value about every four seconds.',
          'sh.glide':
            'slides to each new value, so the speed changes gradually. At zero it would change in sudden steps.',
        },
        cables: [
          ['j.sh', 'j.att1In'],
          ['j.att1', 'j.lfoRate'],
        ],
        listen: 'waves now 5 to 25 seconds apart, some close together, some after a long lull.',
      },
      {
        title: 'Spread each wave out',
        module: 'fx',
        why: 'A delay at the end blurs the noise, so each wave trails off instead of stopping.',
        set: {
          'delay.time': 7,
          'delay.repeats': 5,
          'delay.mix': 3,
        },
        notes: {
          'delay.time':
            'a medium gap. On noise this does not give clear echoes; it smears the sound.',
          'delay.repeats': 'a fair number of repeats, each darker than the last.',
          'delay.mix': 'enough to lengthen the tail without washing out the wave.',
        },
        listen: 'the back of each wave fading more slowly. Turn MIX to zero to compare.',
      },
    ],
    context: {
      'lfo.rate':
        'In this sound one LFO cycle is one wave. 1.2 is about 12 seconds, before the random voltage speeds it up or slows it down.',
      'lfo.shape': 'A sine gives waves that swell and fall away evenly.',
      'vcf.freq': 'How dark the rush is between waves.',
      'vcf.modDepth': 'How much brighter each wave gets at its peak.',
      'vcf.envDepth': 'How far holding a key opens the filter.',
      'vcf.reso': 'Gives the noise a faint pitch. Higher values turn the surf into wind.',
      'vca.bias':
        'The level of the wash that remains between waves. At zero there is silence between them.',
      'att.1': 'How uneven the timing of the waves is.',
      'sh.glide':
        'Keeps the change of speed gradual. At zero the LFO would change speed in sudden steps.',
      'delay.mix': 'How much of the blurred trail is heard behind each wave.',
    },
    tweaks: [
      {
        id: 'vcf.reso',
        try: 'Raise to 7',
        hear: 'The rush gains a clear whistling pitch that rises and falls with each wave: wind instead of water.',
      },
      {
        id: 'att.1',
        try: 'Turn down to 0.5',
        hear: 'The waves arrive at almost regular intervals, and the pattern soon sounds mechanical.',
      },
      {
        id: 'lfo.rate',
        try: 'Raise to 2.5',
        hear: 'A wave every three seconds or so: closer to slow breathing.',
      },
      {
        id: 'vcf.freq',
        try: 'Raise to 7',
        hear: 'Brighter, closer surf with more hiss at the top of each wave.',
      },
    ],
  },
  {
    id: 'self-fading-arp',
    name: 'Arpeggio That Fades Itself In and Out',
    ref: 'A soft arpeggio that swells up from silence and sinks back every twenty seconds, like the long synth pulse of Göttsching’s "E2-E4"',
    artist: 'Manuel Göttsching',
    tags: ['seq', 'ambient', 'gentle', 'soft', 'calm', '80s'],
    level: 3,
    blurb:
      'Slow, soft arpeggio that swells up from silence and sinks back again every twenty seconds, getting brighter as it gets louder.',
    how: 'Attenuator 1 is voltage controlled: a voltage at ATT1 CV turns its level up and down, which makes it a small spare amplifier. Here it works on a control signal, not on audio. Envelope 1 is patched into ATT1 IN, LFO UNI into ATT1 CV, and ATT 1 into VCA CV in place of the usual direct connection. Every note still has its own plucked shape, but the LFO sets how much of it reaches the amplifier, so the whole pattern fades in and out over twenty seconds. The LFO also reaches the cutoff through MOD DEPTH, so the notes brighten as they get louder. The delay fills in behind.',
    bpm: 60,
    riff: [
      [0, 57, 0.9],
      [1, 64, 0.9],
      [2, 69, 0.9],
      [3, 72, 0.9],
      [4, 76, 0.9],
      [5, 72, 0.9],
      [6, 69, 0.9],
      [7, 64, 0.9],
    ],
    steps: [
      {
        title: 'Two rounded oscillators',
        module: 'osc',
        why: 'The oscillators (the circuits that make the raw tone) are set to soft, rounded waves for a bell-like base with a slow shimmer from a tiny detune. SHAPE osc 1 3.4 (triangle towards sine).',
        set: {
          'osc.mix': 0,
          'osc1.shape': 3.4,
          'osc1.range': '8',
          'osc1.tune': 0,
          'osc2.shape': 3,
          'osc2.range': '8',
          'osc2.tune': 0.03,
        },
        notes: {
          'osc.mix': 'the mixer is a crossfader; the centre is an equal blend.',
          'osc1.shape': 'very few harmonics, so the notes stay round.',
          'osc2.tune': 'a triangle a hair sharp, so the two beat slowly against each other.',
          'osc2.range': 'normal pitch.',
        },
        listen:
          'hold a note and hear a gentle, slow pulsing in the tone. Set TUNE osc 2 back to 0 and it goes still.',
      },
      {
        title: 'A soft pluck on each note',
        module: 'env',
        why: 'Both envelopes shape each note into a soft pluck. Envelope 1 feeds the VCA (voltage-controlled amplifier) for loudness; Envelope 2 feeds the VCF (voltage-controlled filter) for brightness.',
        set: {
          'env1.a': 4,
          'env1.d': 7.5,
          'env1.s': 0,
          'env1.r': 7.5,
          'vcf.mode': 'lp',
          'vcf.freq': 5.8,
          'vcf.reso': 1.5,
          'vcf.keyTrk': true,
          'vcf.envDepth': 2.5,
          'env2.a': 0,
          'env2.d': 6.5,
          'env2.s': 0,
          'env2.r': 6.5,
        },
        notes: {
          'env1.r':
            'a quick but soft start, then a fade of just over a second with nothing held. Each arpeggio note is a pluck.',
          'vcf.reso': 'a half-closed filter keeps it mellow. Resonance adds only a faint edge.',
          'vcf.keyTrk':
            'key tracking keeps the high notes of the pattern as bright as the low ones.',
          'vcf.envDepth':
            'opens the filter by about two octaves and closes it in half a second. More depth makes a brighter blip.',
        },
        listen: 'a small flash of brightness at the start of each note, then a mellow fade.',
      },
      {
        title: 'Patch ENV 1 → ATT1 IN and ATT 1 → VCA CV',
        module: 'patch',
        why: 'The patch bay reroutes Envelope 1 through Attenuator 1 on its way to the amplifier. Attenuator 1 is voltage controlled, so it can act as a spare amplifier for control signals; the next step uses that. ENV 1 → ATT1 IN: Envelope 1’s voltage goes into Attenuator 1. ATT 1 → VCA CV: replaces the direct connection from Envelope 1 to the amplifier. 1 at 7.6: sets the loudest the arpeggio will get. Here the envelope passes at about full strength.',
        set: {
          'att.1': 7.6,
        },
        cables: [
          ['j.env1', 'j.att1In'],
          ['j.att1', 'j.vcaCv'],
        ],
        listen:
          'nothing new yet. The arpeggio should sound exactly as it did; if it is quieter, turn ATT 1 up.',
      },
      {
        title: 'Patch LFO UNI → ATT1 CV',
        module: 'patch',
        why: 'The LFO (low-frequency oscillator, a slow wave that moves other settings) now turns Attenuator 1 up and down, so the whole arpeggio fades in and out by itself. LFO UNI → ATT1 CV: the voltage here sets how much Attenuator 1 lets through, from nothing to full. LFO UNI only goes upwards from zero, so each cycle runs from silence to full and back.',
        set: {
          'lfo.rate': 0.8,
          'lfo.shape': 0,
          'lfo.keySync': false,
          'vcf.modDepth': 1.5,
        },
        notes: {
          'lfo.keySync':
            'one cycle every 20 seconds, an even swell, free-running. The arpeggio is silent for a few seconds at the bottom.',
          'vcf.modDepth':
            'the same LFO is already wired to the cutoff, so notes get brighter as they get louder.',
        },
        cables: [['j.lfoUni', 'j.att1Cv']],
        listen:
          'start the riff and leave it. It rises from nothing, peaks bright and sinks away again.',
      },
      {
        title: 'Delay for space',
        module: 'fx',
        why: 'A long delay at the end lets the echoes outlast the notes as the pattern fades out.',
        set: {
          'od.drive': 0,
          'delay.time': 8.6,
          'delay.repeats': 5.5,
          'delay.mix': 3,
        },
        notes: {
          'od.drive': 'the overdrive is always in the path; at zero it adds no grit.',
          'delay.time': 'long enough for clear echoes between the notes.',
          'delay.repeats':
            'how long the echoes last, each one darker than the last on this analogue delay.',
          'delay.mix': 'echoes well behind the notes.',
        },
        listen:
          'in the quiet part of the cycle, the echoes are the last thing left before silence.',
      },
    ],
    context: {
      'att.1':
        'In this sound this is the loudest the arpeggio gets, at the top of the LFO’s cycle. At 7.6 Envelope 1 passes through at about full strength.',
      'lfo.rate': 'How long one fade in and out takes: 20 seconds here.',
      'lfo.shape':
        'A sine gives an even swell. The arpeggio is silent for a few seconds at the bottom of each cycle.',
      'vcf.modDepth':
        'How much brighter the notes are at the loud part of the cycle than at the quiet part.',
      'vcf.envDepth': 'The small pluck of brightness at the start of each note.',
      'env1.d': 'The length of each note. It is this envelope that the LFO turns up and down.',
      'delay.mix':
        'How loud the echoes are. They carry on for a moment after the notes have faded out.',
      'delay.repeats': 'How long the echoes last.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Raise to 2',
        hear: 'The arpeggio swells and fades every five seconds, in and out of step with the pattern.',
      },
      {
        id: 'lfo.shape',
        try: 'Turn to 2 (sawtooth)',
        hear: 'A long build from silence, then a sudden drop back to nothing.',
      },
      {
        id: 'vcf.modDepth',
        try: 'Raise to 4',
        hear: 'The quiet notes are very dull and the loud ones clearly brighter, so the pattern seems to come closer and move away.',
      },
      {
        id: 'att.1',
        try: 'Lower to 4',
        hear: 'The whole cycle is quieter, and the silent part lasts longer.',
      },
    ],
  },
  {
    id: 'octave-bloom-strings',
    name: 'Strings Whose Upper Octave Fades In',
    ref: 'Low, soft strings whose upper octave fades in as each note holds, carrying the hush of Badalamenti’s "Laura Palmer’s Theme"',
    artist: 'Angelo Badalamenti',
    tags: ['strings', 'ambient', 'gentle', 'soft', 'soundtrack', '90s'],
    level: 3,
    blurb:
      'Low, soft string line where each held note starts dark and plain, then gains an upper octave and a little brightness over two seconds.',
    how: 'OSC MIX sets one fixed balance between the oscillators. To change that balance during a note, the patch bay has to do the mixing. Oscillator 1, the low voice, goes straight into summer 1. Oscillator 2, an octave higher, goes through Attenuator 1 first, and Envelope 2 is patched into ATT1 CV, so Attenuator 1 works as a small amplifier that Envelope 2 opens slowly. The summer adds the two and its output goes into VCF IN in place of the normal mix. Short notes are nearly all Oscillator 1. Hold a note and the upper octave arrives gradually, and because Envelope 2 also drives ENV DEPTH, the filter opens a little at the same time.',
    bpm: 56,
    riff: [
      [0, 62, 3.7],
      [4, 58, 3.7],
      [8, 65, 3.7],
      [12, 60, 1.8],
      [14, 57, 1.8],
    ],
    steps: [
      {
        title: 'Two softened sawtooths an octave apart',
        module: 'osc',
        why: 'Two sawtooths an octave apart give the string body. Later the patch bay makes the upper one fade in over each note, so for now just set the tones. SHAPE osc 1 2.4, osc 2 2.6 (saw towards triangle). RANGE osc 2 8’, TUNE a hair sharp.',
        set: {
          'osc1.shape': 2.4,
          'osc1.range': '16',
          'osc1.tune': 0,
          'osc2.shape': 2.6,
          'osc2.range': '8',
          'osc2.tune': 0.02,
        },
        notes: {
          'osc2.shape':
            'the saw’s string-like buzz with some edge taken off. Turn left for brighter strings.',
          'osc2.tune': 'the low voice, an octave below normal.',
          'osc1.tune': 'the octave above, detuned too little to show on the chip.',
        },
        listen:
          'OSC MIX is still fully left from the start patch, so you only hear the low voice. The upper octave comes in once it is patched.',
      },
      {
        title: 'Bowed loudness, warm filter',
        module: 'amp',
        why: 'Envelope 1 gives a bowed start through the VCA (voltage-controlled amplifier), and the VCF (voltage-controlled filter) sets a warm base tone.',
        set: {
          'env1.a': 7,
          'env1.d': 7,
          'env1.s': 8,
          'env1.r': 8.3,
          'vcf.mode': 'lp',
          'vcf.freq': 6,
          'vcf.reso': 1,
          'vcf.keyTrk': true,
          'od.drive': 0,
          'od.level': 6.5,
        },
        notes: {
          'env1.r': 'a soft quarter-second start and a long fade after release.',
          'vcf.reso': 'dark and warm before Envelope 2 opens it later.',
          'vcf.keyTrk':
            'key tracking moves the cutoff with the notes, so the top of the line keeps its brightness.',
          'od.level':
            'no grit from the overdrive stage, and its output comes down because the patched mix in the next steps is louder than the normal one.',
        },
        listen: 'a slow, soft start to each note, and a warm, rounded tone.',
      },
      {
        title: 'Patch OSC 1 → SUM 1(A), OSC 2 → ATT1 IN, ATT 1 → SUM 1(B), SUM 1 → VCF IN',
        module: 'patch',
        why: 'The patch bay replaces the oscillator mixer with a mix you can control from an envelope. Summer 1 adds two signals together, and Attenuator 1 sets the level of one of them. OSC 1 → SUM 1(A): the low voice goes in at full level. OSC 2 → ATT1 IN, ATT 1 → SUM 1(B): the upper octave goes in through Attenuator 1, so its knob is now Oscillator 2’s level. SUM 1 → VCF IN: replaces the normal mix at the filter’s input. OSC MIX no longer does anything. 1 at 4: the upper octave is clearly there but quieter than the low voice. More makes a brighter, more organ-like blend.',
        set: {
          'att.1': 4,
        },
        cables: [
          ['j.osc1', 'j.sum1A'],
          ['j.osc2', 'j.att1In'],
          ['j.att1', 'j.sum1B'],
          ['j.sum1', 'j.vcfIn'],
        ],
        listen: 'both octaves now sound together on every note.',
      },
      {
        title: 'Patch ENV 2 → ATT1 CV',
        module: 'patch',
        why: 'Envelope 2 now opens Attenuator 1 slowly, so each note starts dark with only the low voice and the upper octave blooms in as you hold it. Attenuator 1 is voltage controlled, which makes it a small amplifier here. ENV 2 → ATT1 CV: sets how much Attenuator 1 passes, up to the level of its knob. Envelope 2 A 1.9 s: nearly two seconds for the upper octave to arrive.',
        set: {
          'env2.a': 9,
          'env2.d': 8,
          'env2.s': 8,
          'env2.r': 8.5,
          'vcf.envDepth': 1.2,
        },
        notes: {
          'env2.r': 'it settles just below full and fades out slowly.',
          'vcf.envDepth':
            'the same envelope opens the filter by about an octave as the upper octave comes in.',
        },
        cables: [['j.env2', 'j.att1Cv']],
        listen:
          'play a short note, then a long one. The short one is nearly all low voice; the long one grows brighter and gains the octave.',
      },
      {
        title: 'A quiet echo',
        module: 'fx',
        why: 'The delay adds a little depth behind the line without getting in its way.',
        set: {
          'delay.time': 7.5,
          'delay.repeats': 4,
          'delay.mix': 2.5,
        },
        notes: {
          'delay.time':
            'a medium gap, heard as a soft doubling rather than a clear echo on slow lines.',
          'delay.repeats': 'a few repeats, each darker than the one before.',
          'delay.mix': 'low, so the strings stay in front.',
        },
        listen: 'a faint trail after each note. Turn MIX to zero to hear how much drier it sounds.',
      },
    ],
    context: {
      'att.1':
        'In this sound this is the most the upper octave can reach, once Envelope 2 has fully risen.',
      'env2.a': 'How long the upper octave takes to arrive: nearly two seconds here.',
      'env2.s': 'Where the upper octave settles on a long note, as a share of the ATT 1 setting.',
      'vcf.envDepth': 'How much the filter opens as the upper octave comes in.',
      'osc.mix':
        'Bypassed. The cable into VCF IN replaces the mixer, so the balance is set by ATT 1 and Envelope 2.',
      'osc2.range': 'Puts Oscillator 2 an octave above Oscillator 1.',
      'env1.a': 'The soft, bowed start of each note.',
      'vcf.freq': 'The brightness of the strings before Envelope 2 opens the filter.',
      'od.level': 'Pulled back because the patched mix is louder than the normal one.',
    },
    tweaks: [
      {
        id: 'env2.a',
        try: 'Lower to 5',
        hear: 'The upper octave is there almost from the start, and the sound is an ordinary two-octave string patch.',
      },
      {
        id: 'att.1',
        try: 'Raise to 7',
        hear: 'On long notes the upper octave ends up nearly as loud as the low voice, so the line seems to rise an octave as you hold it.',
      },
      {
        id: 'osc2.tune',
        try: 'Set to about 2.9 (a fifth up)',
        hear: 'A fifth fades in above each held note instead of an octave, which sounds more like an organ stop.',
      },
      {
        id: 'vcf.envDepth',
        try: 'Turn down to 0',
        hear: 'The octave still fades in, but the tone stays as dark as it started.',
      },
    ],
  },
  {
    id: 'lagging-brightness-keys',
    name: 'Soft Keys Whose Brightness Catches Up',
    ref: 'Soft, fading keys whose brightness arrives late: a leap up starts muted and clears, a leap down starts bright and mellows',
    artist: 'Ambient piano',
    tags: ['keys', 'ambient', 'gentle', 'soft', 'calm', '80s'],
    level: 2,
    blurb:
      'Soft, slowly fading keys where a leap upwards starts muted and clears over a second, and a leap downwards starts bright and mellows.',
    how: 'KEY TRK makes the cutoff follow the keyboard at once. This patch makes it follow late. ASSIGN carries the keyboard pitch as a voltage; the slew limiter slows it down, and the result goes into FREQ MOD, with MOD DEPTH at 2 so that one octave on the keys moves the cutoff one octave. KEY TRK itself stays off. The cutoff ends up in the right place for every note, but takes a second or so to get there. After a jump up, the filter is still set for the low note, so the new note begins dull and opens. After a jump down it is still set for the high note, so the new note begins bright and closes, like a firmer touch.',
    bpm: 60,
    riff: [
      [0, 48, 1.8],
      [2, 67, 1.8],
      [4, 64, 1.8],
      [6, 52, 1.8],
      [8, 72, 1.8],
      [10, 60, 1.8],
    ],
    steps: [
      {
        title: 'Two mellow oscillators',
        module: 'osc',
        why: 'Both oscillators (the circuits that make the raw tone) are set to mellow waves for a soft keys tone that still has a little brightness for the filter to work on. SHAPE osc 1 2.7 (saw towards triangle). SHAPE osc 2 3.4 (triangle towards sine). RANGE 8’ on both, TUNE osc 2 a hair sharp.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 2.7,
          'osc1.range': '8',
          'osc1.tune': 0,
          'osc2.shape': 3.4,
          'osc2.range': '8',
          'osc2.tune': 0.02,
        },
        notes: {
          'osc.mix': 'the mixer is a crossfader; the centre is an equal blend.',
          'osc1.shape': 'mostly triangle, with a little saw buzz kept in.',
          'osc2.shape': 'round and soft, for body.',
          'osc2.tune':
            'too little to show on the chip, but it keeps the unison from sounding static.',
        },
        listen: 'a soft, electric-piano-like tone that holds while the key is down.',
      },
      {
        title: 'A soft strike that fades slowly',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier) into a soft strike that fades slowly, like a struck key.',
        set: {
          'env1.a': 2.5,
          'env1.d': 8.3,
          'env1.s': 2.5,
          'env1.r': 8.2,
        },
        notes: {
          'env1.a': 'a few milliseconds, enough to take the click off without softening the start.',
          'env1.d': 'the note falls over a couple of seconds.',
          'env1.s': 'it settles low while the key stays down.',
          'env1.r': 'rings on after release.',
        },
        listen: 'each note starting clearly and dying away even while held.',
      },
      {
        title: 'A half-closed filter, no key tracking',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is half closed and deliberately does not follow the keyboard, ready for the patch bay to do the tracking late.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 5.7,
          'vcf.reso': 1.5,
          'vcf.keyTrk': false,
          'vcf.envDepth': 1,
          'env2.a': 0,
          'env2.d': 6,
          'env2.s': 0,
          'env2.r': 6,
        },
        notes: {
          'vcf.reso': 'soft and warm, with a faint edge.',
          'vcf.keyTrk': 'key tracking is off because the next step builds its own, slower version.',
          'vcf.envDepth':
            'a short lift of brightness, heard as a slight knock at the front of each note.',
        },
        listen:
          'high notes sound duller than low ones, because the cutoff stays put. The patch fixes that.',
      },
      {
        title: 'Patch ASSIGN → SLEW IN and SLEW → FREQ MOD',
        module: 'patch',
        why: 'The patch bay makes the cutoff follow the keys, but late. ASSIGN carries the keyboard pitch as a voltage, and the slew limiter slows its jumps into slides. ASSIGN → SLEW IN: the keyboard pitch goes into the slew limiter. SLEW → FREQ MOD: replaces the LFO that normally feeds the cutoff.',
        set: {
          'slew.time': 9,
          'vcf.modDepth': 2,
        },
        notes: {
          'slew.time':
            'about a second to settle on each new note. At zero this is plain key tracking.',
          'vcf.modDepth':
            'one octave on the keys moves the cutoff one octave. At 1 high notes stay a bit duller.',
        },
        cables: [
          ['j.assign', 'j.slewIn'],
          ['j.slew', 'j.freqMod'],
        ],
        listen:
          'play a low note, then one two octaves higher. The high note starts muffled and clears; jump back down and the low note starts bright and mellows.',
      },
      {
        title: 'Clean, with a long quiet echo',
        module: 'fx',
        why: 'The last stage keeps it clean and adds a long, quiet echo.',
        set: {
          'od.drive': 0,
          'delay.time': 9,
          'delay.repeats': 5,
          'delay.mix': 3,
        },
        notes: {
          'od.drive': 'no overdrive grit.',
          'delay.time': 'a long gap, so each note repeats behind the next.',
          'delay.repeats': 'several repeats, each darker than the one before.',
          'delay.mix': 'echoes well behind the dry notes.',
        },
        listen: 'slow single notes leaving a soft trail under the next one.',
      },
    ],
    context: {
      'slew.time':
        'In this sound this is how long the brightness takes to catch up with a new note. At zero the patch behaves like ordinary key tracking.',
      'vcf.modDepth':
        'How closely the cutoff follows the keys once it has caught up. At 2 it follows them exactly; at 1 it follows half way, so high notes stay a little duller.',
      'vcf.freq':
        'The cutoff for middle C. Every other note ends up the same distance above its own pitch.',
      'vcf.keyTrk':
        'Off, because the patch bay is doing the tracking. Switch it on as well and the cutoff moves twice as far as the notes.',
      'vcf.envDepth': 'A slight knock of brightness at the front of each note.',
      'env1.d': 'How long each note takes to fade to its low sustain level.',
      'delay.mix': 'How loud the echoes are.',
    },
    tweaks: [
      {
        id: 'slew.time',
        try: 'Raise to 10',
        hear: 'The brightness takes about three seconds to catch up, so after a big leap upwards most of the note is muffled.',
      },
      {
        id: 'slew.time',
        try: 'Lower to 3',
        hear: 'The lag is too short to hear, and every note has the same tone, as with KEY TRK.',
      },
      {
        id: 'vcf.reso',
        try: 'Raise to 6',
        hear: 'The moving cutoff becomes easy to follow: a soft "wow" upwards after a rising leap and downwards after a falling one.',
      },
      {
        id: 'vcf.modDepth',
        try: 'Raise to 4',
        hear: 'The cutoff now moves twice as far as the notes, so high notes finish much brighter than low ones.',
      },
    ],
  },
  {
    id: 'late-second-strings',
    name: 'Strings Where One Oscillator Arrives Late',
    ref: 'A soft string line where one voice lands at once and the other slides slowly in to join it, for slow drone ambient',
    artist: 'Drone ambient',
    tags: ['strings', 'ambient', 'gentle', 'soft', 'calm', '2000s'],
    level: 3,
    blurb:
      'Soft string line in which one oscillator lands on each new note straight away and the other slides slowly up or down to join it.',
    how: 'PORTA TIME slides both oscillators together. To slide only one, the patch bay has to build the slide itself. ASSIGN carries the keyboard pitch as a voltage, and MULT makes two copies of it. One copy goes through the slew limiter, which makes it lag behind; the other goes through the inverter, which turns it upside down. Summer 1 adds the two, and the result is the difference between the lagging pitch and the real one: large just after a new note, shrinking to nothing as the slew limiter catches up. Through Attenuator 1 that difference is added to Oscillator 2’s pitch. Oscillator 2 therefore starts every note where the last one was and slides into place, while Oscillator 1 is already there.',
    bpm: 56,
    riff: [
      [0, 62, 1.9],
      [2, 69, 1.9],
      [4, 65, 1.9],
      [6, 74, 1.9],
      [8, 72, 1.9],
      [10, 67, 1.9],
    ],
    steps: [
      {
        title: 'Two softened sawtooths',
        module: 'osc',
        why: 'The oscillators start as a plain string tone: two sawtooths with their edge softened, in unison. The late slide on one oscillator is patched in later. SHAPE osc 1 2.4, osc 2 2.6 (saw towards triangle). RANGE 8’ on both, TUNE osc 2 a hair sharp.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 2.4,
          'osc1.range': '8',
          'osc1.tune': 0,
          'osc2.shape': 2.6,
          'osc2.range': '8',
          'osc2.tune': 0.02,
        },
        notes: {
          'osc.mix':
            'the mixer is a crossfader. Here it is the balance between the oscillator that will jump and the one that will slide.',
          'osc2.shape': 'string buzz with some edge taken off.',
          'osc2.tune':
            'too small to show on the chip, but enough that the unison is not completely still.',
        },
        listen: 'a smooth, even string tone.',
      },
      {
        title: 'Bowed loudness',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier) into a bowed start and a long tail.',
        set: {
          'env1.a': 6.8,
          'env1.d': 7,
          'env1.s': 8,
          'env1.r': 8.3,
        },
        notes: {
          'env1.a':
            'about a fifth of a second. Slow enough to sound bowed, quick enough that the start of the slide is still heard. Much longer and the slide is over before the note is loud.',
          'env1.s': 'eases down a little and holds.',
          'env1.r': 'a second and a half of fade after release.',
        },
        listen: 'a soft swell into each note, and a tail that overlaps the next.',
      },
      {
        title: 'A warm filter',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) warms the strings and opens a little as notes are held.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 6.3,
          'vcf.reso': 1,
          'vcf.keyTrk': true,
          'vcf.envDepth': 1.5,
          'env2.a': 7.5,
          'env2.d': 8,
          'env2.s': 5,
          'env2.r': 8,
        },
        notes: {
          'vcf.reso': 'warm, with a trace of edge.',
          'vcf.keyTrk': 'key tracking keeps high notes as bright as low ones.',
          'vcf.envDepth': 'how far Envelope 2 lifts the cutoff.',
          'env2.r': 'a slow rise and slow fall, so held notes gently open and settle.',
        },
        listen: 'a long note getting slightly brighter after its start.',
      },
      {
        title: 'Patch ASSIGN → MULT, MULT 1 → SLEW IN, MULT 2 → INVERT IN',
        module: 'patch',
        why: 'The patch bay starts building a slide for one oscillator only. ASSIGN is the keyboard pitch as a voltage; MULT copies it so it can be treated two ways. ASSIGN → MULT: two copies of the keyboard pitch. MULT 1 → SLEW IN: the slew limiter turns each jump in pitch into a slide. MULT 2 → INVERT IN: the inverter gives the same pitch upside down, with no lag.',
        set: {
          'slew.time': 9,
        },
        notes: {
          'slew.time':
            'a little over a second for the slide to finish. This will be how long Oscillator 2 takes to arrive.',
        },
        cables: [
          ['j.assign', 'j.multIn'],
          ['j.mult1', 'j.slewIn'],
          ['j.mult2', 'j.invertIn'],
        ],
        listen: 'nothing yet. These cables only prepare the two signals.',
      },
      {
        title: 'Patch SLEW → SUM 1(A), INVERT → SUM 1(B), SUM 1 → ATT1 IN, ATT 1 → OSC 2',
        module: 'patch',
        why: 'The two signals are added, which leaves only the lag: zero on a held note, and a voltage the size of the jump just after a new one. That goes to Oscillator 2’s pitch, so it arrives late while Oscillator 1 is already there. SLEW → SUM 1(A), INVERT → SUM 1(B): summer 1 adds the lagging pitch to the inverted pitch. SUM 1 → ATT1 IN, ATT 1 → OSC 2: Attenuator 1 scales the difference and adds it to Oscillator 2’s pitch. 1 at 5.1: about half the voltage, because the OSC 2 input moves pitch twice as far as the keyboard does. At 5.1 the slide starts on the previous note; lower starts part way, higher overshoots.',
        set: {
          'att.1': 5.1,
        },
        cables: [
          ['j.slew', 'j.sum1A'],
          ['j.invert', 'j.sum1B'],
          ['j.sum1', 'j.att1In'],
          ['j.att1', 'j.osc2In'],
        ],
        listen:
          'play two notes a fifth apart. One oscillator lands at once; the other slides from the old note to the new one.',
      },
      {
        title: 'Clean, with a short quiet echo',
        module: 'fx',
        why: 'The last stage keeps the tone clean and adds a little depth.',
        set: {
          'od.drive': 0,
          'delay.time': 7.5,
          'delay.repeats': 4,
          'delay.mix': 2.5,
        },
        notes: {
          'od.drive': 'no overdrive grit.',
          'delay.time': 'a medium gap.',
          'delay.repeats': 'a few repeats, each darker than the last.',
          'delay.mix': 'quiet, behind the line.',
        },
        listen: 'a soft trail that keeps the slides audible after you let go.',
      },
    ],
    context: {
      'slew.time':
        'In this sound this is how long Oscillator 2 takes to arrive on each new note: a little over a second at 9.',
      'att.1':
        'Sets where Oscillator 2’s slide starts from. At 5.1 it starts on the previous note. Lower, and it starts part of the way there; higher, and it starts beyond the previous note and has further to travel.',
      'osc.mix': 'The balance between the oscillator that jumps and the one that slides.',
      'osc2.tune':
        'A very small detune, so the two oscillators still beat slowly once the slide has finished.',
      'env1.a':
        'A soft start. Make it much longer and the slide is over before the note is loud enough to hear it.',
      'vcf.freq': 'The brightness of the strings.',
      'porta.time':
        'Left at zero. It would slide both oscillators, which is the ordinary effect this patch avoids.',
    },
    tweaks: [
      {
        id: 'slew.time',
        try: 'Lower to 6.5',
        hear: 'Oscillator 2 arrives in about a fifth of a second: a quick scoop into each note instead of a long slide.',
      },
      {
        id: 'att.1',
        try: 'Raise to 7.5',
        hear: 'The slide starts beyond the previous note, so after a leap upwards Oscillator 2 begins lower than where it left off.',
      },
      {
        id: 'osc.mix',
        try: 'Turn fully right',
        hear: 'Only the sliding oscillator is heard, which sounds like ordinary portamento. Turn fully left and there is no slide at all.',
      },
      {
        id: 'osc2.range',
        try: 'Set Oscillator 2 to 16’',
        hear: 'The sliding voice is now an octave below, like a cello following a violin.',
      },
    ],
  },
  {
    id: 'tenor-sax-lead',
    name: 'Tenor Saxophone Line',
    ref: 'A reedy tenor-sax line with a slight rasp in the tone, played as one long legato phrase',
    artist: 'Reed lead voicing',
    tags: ['wind', 'lead', 'solo'],
    level: 2,
    blurb:
      'Solo lead with the reedy body and slight rasp of a tenor saxophone, played as one long legato line.',
    how: 'A sawtooth carries the body and a pulse tuned a few cents above it beats slowly against it, which is what stops the tone sitting still. The low-pass filter rests near 1 kHz with enough resonance to leave a peak in the middle of the range, where a saxophone is strongest, and KEY TRK keeps the top of the line as bright as the bottom. The rasp comes from the patch bay: Oscillator 1 is patched back into FREQ MOD, so the cutoff is shaken at the pitch of the note itself and the tone gains a hard edge that moves with the melody. A little noise and some overdrive finish the body. Envelope 1 holds at nearly full level and takes about 23 ms to speak, so the line sounds blown rather than struck.',
    bpm: 92,
    riff: [
      [0, 60, 1.6],
      [1.5, 63, 1.1],
      [2.5, 65, 2.1],
      [4.5, 62, 1.1],
      [5.5, 58, 1.6],
      [7, 60, 2.2],
    ],
    steps: [
      {
        title: 'A sawtooth with a pulse beside it',
        module: 'osc',
        why: 'A sawtooth and a narrow pulse, slightly apart in tuning, make the reedy body of the sound. The slow beating between them keeps the tone from sitting still, as a player’s breath does.',
        set: {
          'osc.mix': -1.2,
          'osc1.shape': 2,
          'osc1.range': '8',
          'osc1.tune': 0,
          'osc2.shape': 1,
          'osc2.width': 3.4,
          'osc2.range': '8',
          'osc2.tune': 0.06,
        },
        notes: {
          'osc2.range': 'the saw carries every harmonic and gives the body.',
          'osc2.width':
            'a pulse about a third of the way narrow. Narrower is more nasal and cuts through more.',
          'osc2.tune': 'about 14 cents up. At 0 the tone goes still and sounds more like an organ.',
          'osc.mix':
            'the mixer is a crossfader. Just left of centre keeps the saw in front; further right is thinner.',
        },
        listen: 'hold a note and hear the slow beating between the two.',
      },
      {
        title: 'Low-pass with a peak in the middle',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) leaves a resonant peak in the middle of the range, where a saxophone pushes hardest. That peak is most of what separates a reed from a plain filtered saw.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 6.4,
          'vcf.reso': 4.2,
          'vcf.keyTrk': true,
          'vcf.envDepth': 1.8,
          'env2.a': 5,
          'env2.d': 6,
          'env2.s': 6.5,
          'env2.r': 5,
        },
        notes: {
          'vcf.freq': 'where the peak sits.',
          'vcf.reso': 'resonance, the size of the peak. More sounds more nasal and vocal.',
          'vcf.keyTrk':
            'key tracking moves the peak up with the notes so the top of the line does not go dull.',
          'vcf.envDepth':
            'the filter opens by about an octave and a half over the first 40 ms, then settles. That is the reed starting to speak.',
        },
        listen: 'a slightly soft onset that brightens into the note.',
      },
      {
        title: 'Blown, not struck',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier) so each note sounds blown, not struck, and portamento joins the notes.',
        set: {
          'env1.a': 4.4,
          'env1.d': 6,
          'env1.s': 9.5,
          'env1.r': 5,
          'porta.time': 1,
        },
        notes: {
          'env1.a':
            'takes the front edge off. Shorter than about 10 ms and it starts to sound struck.',
          'env1.s': 'a long note holds at nearly full level instead of sagging.',
          'env1.r': 'the line stops when you stop.',
          'porta.time':
            'portamento, a short pitch slide between notes. Keep it short: a player moving between notes, not a swoop.',
        },
        listen: 'slurred notes joining up instead of stepping.',
      },
      {
        title: 'A little air in the tone',
        module: 'mixer',
        why: 'A thin layer of noise goes into the filter with the oscillators, for the air inside a blown note.',
        set: {
          'mix.noise': 1.4,
        },
        notes: {
          'mix.noise':
            'white noise mixed in before the filter. It is not meant to be heard on its own.',
        },
        listen: 'turn NOISE to 0 and back. Without it the tone is drier and more electronic.',
      },
      {
        title: 'Overdrive for the reed edge',
        module: 'fx',
        why: 'The overdrive, always in the path after the filter, adds the reed’s edge. A short, quiet delay puts the line in a room.',
        set: {
          'od.drive': 3.2,
          'od.tone': 5.5,
          'od.level': 7.5,
          'delay.time': 6.8,
          'delay.repeats': 3,
          'delay.mix': 1.5,
        },
        notes: {
          'od.drive':
            'rounds off the top of the wave and adds harmonics above the filter peak. It also evens out the beating a little.',
          'od.tone':
            'just above centre keeps some bite. Left is rounder; right is thinner and brighter.',
          'od.level': 'the stage’s output level.',
          'delay.mix': 'a short echo, kept low, for a sense of space.',
        },
        listen: 'a grittier edge on loud held notes, and a small room behind the line.',
      },
      {
        title: 'Patch OSC 1 → FREQ MOD',
        module: 'patch',
        why: 'The patch bay adds the rasp. Oscillator 1 shakes the filter cutoff at the pitch of the note, which gives a hard, reedy edge that moves with the melody. OSC 1 → FREQ MOD: replaces the LFO that normally feeds the cutoff with Oscillator 1, running at audio rate.',
        set: {
          'vcf.modDepth': 0.9,
        },
        notes: {
          'vcf.modDepth':
            'the cutoff moves about half an octave, hundreds of times a second. Above about 2 the tone turns into a growl. The mod wheel no longer reaches it with a cable here, so set it by hand.',
        },
        cables: [['j.osc1', 'j.freqMod']],
        listen:
          'no wobble, but a hard, buzzy edge. Pull MOD DEPTH to 0 and back to hear what the cable adds.',
      },
    ],
    context: {
      'osc.mix':
        'The balance between the saw body and the pulse. Further right is thinner and more nasal.',
      'osc2.tune':
        'The small gap that makes the two oscillators beat. At 0 the tone goes still and sounds more like an organ.',
      'osc2.width':
        'How narrow the second oscillator’s pulse is. Narrower is more nasal and cuts through more.',
      'vcf.freq':
        'Where the resonant peak sits, and so which part of the range the line pushes hardest.',
      'vcf.reso':
        'The size of that peak. This is most of what separates a reed tone from a plain filtered saw.',
      'vcf.keyTrk': 'On, so the peak moves up with the notes and the top of the line stays even.',
      'vcf.envDepth': 'How much the filter opens as each note speaks.',
      'vcf.modDepth':
        'The amount of rasp from the cable. Above about 2 the tone turns into a growl. The mod wheel does not reach it: the wheel only turns this knob for the LFO it normally scales, and the cable into FREQ MOD has taken that place, so this one is ridden by hand.',
      'env1.a':
        'How long the note takes to speak. Shorter than about 10 ms and it starts to sound struck.',
      'env1.s': 'Held at 9.5 so a long note does not sag.',
      'env1.r': 'Short, so the line stops when you stop.',
      'porta.time':
        'The slide between notes. Keep it short: this is a player moving between notes, not a swoop.',
      'mix.noise': 'The air inside the tone.',
      'od.drive':
        'Adds harmonics above the filter peak and evens out the beating between the oscillators.',
    },
    tweaks: [
      {
        id: 'vcf.modDepth',
        try: 'Raise from 0.9 to 2.5 while a long note sounds',
        hear: 'The rasp grows into a growl. This is the knob to ride part-way through a held note rather than set and leave.',
      },
      {
        id: 'vcf.freq',
        try: 'Move between 5.8 and 7',
        hear: 'The peak moves from a dark, subtone register to a bright, hard one.',
      },
      {
        id: 'osc2.tune',
        try: 'Move between 0 and 0.15',
        hear: 'From a still, organ-like tone to an obvious wavering.',
      },
      {
        id: 'env1.a',
        try: 'Move between 3.5 and 5.4',
        hear: 'From a tongued note to a very soft one that arrives late.',
      },
    ],
  },
  {
    id: 'open-trumpet-lead',
    name: 'Open Trumpet Line',
    ref: 'A bright solo line with the front-heavy bloom of an open trumpet, getting brighter as it climbs',
    artist: 'Lip-reed brass voicing',
    tags: ['wind', 'lead', 'solo'],
    level: 1,
    blurb: 'Bright solo line with the front-heavy bloom of an open trumpet.',
    how: 'One sawtooth does all the work. The character is in the filter: it rests dark, and Envelope 2 opens it by nearly three octaves over the first tenth of a second, which is the lip taking a moment to settle. Some resonance puts an edge on the peak of that bloom. KEY TRK pushes the cutoff up with the notes, so the line gets brighter as it rises, the way a trumpet does. Envelope 1 holds at nearly full level with a short release, and a tenth of a second of portamento joins slurred notes without letting them swoop.',
    bpm: 104,
    riff: [
      [0, 67, 1.6],
      [1.5, 71, 1.1],
      [2.5, 74, 2.1],
      [4.5, 72, 1.1],
      [5.5, 69, 1.6],
      [7, 67, 2.2],
    ],
    steps: [
      {
        title: 'One sawtooth',
        module: 'osc',
        why: 'Only Oscillator 1 is used, and it does all the work. The trumpet character comes from the filter later; this step just picks a raw tone with plenty in it.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 2,
          'osc1.range': '8',
          'osc1.tune': 0,
        },
        notes: {
          'osc.mix':
            'the mixer is a crossfader, and fully left means only Oscillator 1 (the circuit that makes the tone) is heard.',
          'osc1.shape':
            'a sawtooth carries every harmonic, which gives the filter something bright to open onto.',
          'osc1.tune': 'normal pitch, in tune.',
        },
        listen: 'a bright, buzzy note. It is too raw for a trumpet until the filter shapes it.',
      },
      {
        title: 'A filter that blooms open',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) rests dark, and Envelope 2 opens it quickly on each note. That bloom is the brassy “bwah” of a lip settling into the note.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 5.5,
          'vcf.reso': 3.4,
          'vcf.envDepth': 3.4,
          'env2.a': 5.8,
          'env2.d': 6.2,
          'env2.s': 6,
          'env2.r': 5,
        },
        notes: {
          'vcf.freq': 'the tone before and after the bloom, dull and covered on its own.',
          'vcf.reso':
            'resonance puts an edge on the peak of the bloom. Too much and the note whistles.',
          'vcf.envDepth':
            'Envelope 2 lifts the cutoff nearly three octaves. This is the size of the bloom.',
          'env2.r':
            'the rise takes about 85 ms, which reads as a trumpet; much shorter becomes a synth stab. It then settles at a bright level while held.',
        },
        listen: 'the “bwah” at the front of each note.',
      },
      {
        title: 'Brighter as the line rises',
        module: 'filter',
        why: 'Key tracking makes the filter follow the keyboard, so the line gets brighter as it rises, the way a trumpet does when played higher.',
        set: {
          'vcf.keyTrk': true,
        },
        notes: {
          'vcf.keyTrk':
            'the cutoff moves up with the played note, so the top of the phrase comes out harder than the bottom.',
        },
        listen:
          'switch KEY TRK on and off while the riff plays. With it off, the high notes sound covered.',
      },
      {
        title: 'Held loudness, short release',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier): a tongued start, solid held notes and a quick stop. Portamento joins slurred notes.',
        set: {
          'env1.a': 3.9,
          'env1.d': 6,
          'env1.s': 9.5,
          'env1.r': 4.8,
          'porta.time': 0.9,
        },
        notes: {
          'env1.a': 'quick enough to sound tongued, slow enough not to click.',
          'env1.s': 'long notes hold at nearly full level instead of fading under you.',
          'env1.r': 'the line stops dead when you lift.',
          'porta.time':
            'portamento, a short pitch slide between notes. Enough to slur overlapping notes without a swoop.',
        },
        listen: 'play legato and hear the notes join; play detached and each one starts clean.',
      },
      {
        title: 'A little drive and a short room',
        module: 'fx',
        why: 'The overdrive, always in the path after the filter, adds the hard edge a trumpet has at the top of each bloom. A quiet delay stops it sounding dry.',
        set: {
          'od.drive': 3,
          'od.tone': 6,
          'od.level': 7.5,
          'delay.time': 7,
          'delay.repeats': 3,
          'delay.mix': 1.5,
        },
        notes: {
          'od.drive':
            'adds hard upper harmonics when the filter is open. More turns it into a distorted lead.',
          'od.tone': 'above centre keeps those harmonics bright. Left would round them off.',
          'od.level': 'the stage’s output level.',
          'delay.mix': 'a short, quiet echo, like a small room.',
        },
        listen:
          'extra bite at the peak of each bloom. MOD DEPTH is still at 0; push the mod wheel to bring the LFO onto the filter for movement on long notes.',
      },
    ],
    context: {
      'vcf.freq': 'The tone at the start and end of each note, before and after the bloom.',
      'vcf.envDepth': 'How far the filter opens: the size of the bloom.',
      'env2.a':
        'How long the bloom takes. Around 85 ms it reads as a trumpet; much shorter and it becomes a synth stab.',
      'env2.s': 'The brightness the note settles at while the key is down.',
      'vcf.reso': 'Puts an edge on the peak of the bloom. Too much and the note starts to whistle.',
      'vcf.keyTrk':
        'On, so the line brightens as it rises. Switch it off and the top of the phrase sounds covered.',
      'env1.a': 'The tongue on each note.',
      'env1.s': 'Held high so a long note does not fade under you.',
      'env1.r': 'Short, so the line stops when you stop.',
      'porta.time': 'A tenth of a second of slide, enough to slur overlapping notes together.',
      'od.drive': 'The hard edge at the top of the bloom.',
      'vcf.modDepth':
        'Left at 0, with the LFO already wired to the cutoff through it. The mod wheel turns this knob further, so the movement arrives when you push the wheel and not before.',
    },
    tweaks: [
      {
        id: 'vcf.modDepth',
        try: 'Set LFO RATE to 4.8, then push the mod wheel a third of the way up while a long note sounds',
        hear: 'A vibrato in the brightness fades in as the wheel rises, the way a player leans on a held note.',
      },
      {
        id: 'env2.a',
        try: 'Move between 4.5 and 6.5',
        hear: 'From a hard stab at one end to a slow swell into each note at the other.',
      },
      {
        id: 'vcf.envDepth',
        try: 'Lower to 2',
        hear: 'A muted trumpet: the bloom is still there but the note never opens far.',
      },
      {
        id: 'vcf.freq',
        try: 'Raise to 6.5',
        hear: 'The dark part of each note goes, leaving a bright, thin line with much less bloom.',
      },
    ],
  },
  {
    id: 'clarinet-solo',
    name: 'Clarinet Solo',
    ref: 'Hollow, woody clarinet line in the low register, its vibrato fading in as each note holds',
    artist: 'Odd-harmonic square tone',
    tags: ['wind', 'lead', 'solo'],
    level: 3,
    blurb: 'Hollow, woody solo line with a vibrato that fades in by itself as each note is held.',
    how: 'A clarinet is a tube closed at one end, so it makes mostly odd harmonics. A square wave does the same thing, which is why Oscillator 1 is a pulse with WIDTH at the centre. The filter is set high with almost no envelope on it, because the tone of a clarinet barely changes as a note speaks. The interesting part is the vibrato. Three cables send the LFO through Attenuator 1 to both oscillators’ pitch, and Envelope 2 controls how far Attenuator 1 is open. With Envelope 2 given an attack of about three quarters of a second, the vibrato is absent when the note starts and arrives part-way through, which is how a player uses it.',
    bpm: 88,
    riff: [
      [0, 58, 1.6],
      [1.5, 61, 1.1],
      [2.5, 63, 2.6],
      [5, 60, 1.1],
      [6, 56, 1.6],
      [7.5, 58, 2.2],
    ],
    steps: [
      {
        title: 'A square wave',
        module: 'osc',
        why: 'The hollow, woody part of a clarinet tone comes from a square wave. A clarinet is a tube closed at one end, so it makes mostly odd harmonics, and a square does the same.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 1,
          'osc1.width': 5,
          'osc1.range': '8',
          'osc1.tune': 0,
        },
        notes: {
          'osc.mix': 'the mixer is a crossfader, and fully left means only Oscillator 1 is heard.',
          'osc1.shape': 'the pulse wave, whose tone is set by WIDTH.',
          'osc1.width':
            'the centre gives a true square, odd harmonics only. Move it either way and the clarinet turns nasal.',
          'osc1.tune': 'normal pitch.',
        },
        listen: 'a hollow, buzzy tone. Nudge WIDTH off centre and hear it get thinner and reedier.',
      },
      {
        title: 'Low-pass, high, with no envelope on it',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) takes the fizz off the square but stays fairly open. It does not move as the note speaks, because a clarinet’s tone barely changes; Envelope 2 has another job here.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 6.2,
          'vcf.reso': 1,
          'vcf.keyTrk': true,
          'vcf.envDepth': 0,
        },
        notes: {
          'vcf.freq': 'how much fizz is left. Lower gives the darker bottom register.',
          'vcf.reso':
            'resonance kept low on purpose. A clarinet has no strong peak; adding one makes it a synth lead again.',
          'vcf.keyTrk': 'key tracking keeps the tone even from the bottom of the line to the top.',
          'vcf.envDepth': 'Envelope 2 has no effect on the filter.',
        },
        listen: 'a softer, woodier square with the harsh top gone.',
      },
      {
        title: 'Blown loudness',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier) so notes sound blown and stop cleanly. Portamento slurs the line.',
        set: {
          'env1.a': 4.6,
          'env1.d': 6,
          'env1.s': 10,
          'env1.r': 5,
          'porta.time': 0.9,
        },
        notes: {
          'env1.a': 'how long each note takes to speak. Shorter starts to sound struck.',
          'env1.s': 'a held note stays at one level.',
          'env1.r': 'the line stops when you stop.',
          'porta.time': 'portamento, a short pitch slide between overlapping notes.',
        },
        listen: 'legato notes joined by a small slur.',
      },
      {
        title: 'A slow LFO ready for vibrato',
        module: 'lfo',
        why: 'The LFO (low-frequency oscillator, a slow wave that moves other settings) is set up for vibrato. Nothing is audible yet: it has no route to the pitch until the cables go in.',
        set: {
          'lfo.rate': 4.75,
          'lfo.shape': 0,
          'lfo.keySync': true,
        },
        notes: {
          'lfo.rate': 'about the speed a player uses for vibrato.',
          'lfo.shape': 'a smooth, even wave, so the pitch rises and falls evenly.',
          'lfo.keySync':
            'restarts the LFO on each note, so the vibrato always grows in from the same point in its cycle.',
        },
      },
      {
        title: 'Patch LFO → ATT1 IN, ENV 2 → ATT1 CV, ATT 1 → OSC 1+2',
        module: 'patch',
        why: 'The patch bay turns Attenuator 1 into a gate for the vibrato. Attenuator 1 is voltage controlled, so a voltage at ATT1 CV sets how much of its input gets through. LFO → ATT1 IN: the vibrato wave goes into Attenuator 1. ATT 1 → OSC 1+2: its output goes to both oscillators’ pitch. ENV 2 → ATT1 CV: Envelope 2 sets how far Attenuator 1 is open, so the vibrato is only as deep as Envelope 2 is high. 1 at 0.7: the widest the vibrato can go, about four tenths of a semitone either way. More sounds wobbly and unmusical.',
        set: {
          'att.1': 0.7,
        },
        cables: [
          ['j.lfo', 'j.att1In'],
          ['j.env2', 'j.att1Cv'],
          ['j.att1', 'j.osc12In'],
        ],
        listen:
          'a gentle vibrato on held notes. For now it arrives almost at once and settles at half depth, because Envelope 2 is still at its default settings.',
      },
      {
        title: 'Clean, with a little room',
        module: 'fx',
        why: 'The last stage keeps the tone clean, sets the level and adds a little room.',
        set: {
          'od.drive': 0,
          'od.level': 6,
          'delay.time': 7.2,
          'delay.repeats': 3,
          'delay.mix': 1.5,
        },
        notes: {
          'od.drive':
            'the overdrive is always in the path. Any grit here turns the woody tone into a synth lead.',
          'od.level': 'a square wave is strong, so the output comes down to sit with other sounds.',
          'delay.mix': 'a short delay low in the mix gives the line some space.',
        },
        listen: 'a cleaner, slightly quieter clarinet with a faint room behind it.',
      },
      {
        title: 'Make Envelope 2 arrive late',
        module: 'env',
        why: 'Envelope 2 now only opens the vibrato gate, so giving it a slow attack makes the vibrato arrive part-way through each note, the way a player adds it.',
        set: {
          'env2.a': 8,
          'env2.d': 6,
          'env2.s': 10,
          'env2.r': 4,
        },
        notes: {
          'env2.a': 'about three quarters of a second before the vibrato is fully in.',
          'env2.s': 'full sustain, so the vibrato stays once it has arrived.',
          'env2.r': 'drops away quickly when you let go.',
        },
        listen:
          'each held note starts straight and the vibrato grows in. Short notes never get any.',
      },
    ],
    context: {
      'osc1.width':
        'At the centre this is a true square, which is the odd-harmonic tone the patch is built on. Move it either way and the clarinet turns nasal.',
      'vcf.freq': 'How much fizz is left on the square. Lower is a darker chalumeau register.',
      'vcf.reso':
        'Kept low on purpose. A clarinet has no strong peak; adding one makes it sound like a synth lead again.',
      'vcf.keyTrk': 'On, so the tone stays even from the bottom of the line to the top.',
      'vcf.envDepth':
        'Zero, because Envelope 2 is being used for the vibrato instead of the filter.',
      'env1.a': 'How long each note takes to speak.',
      'env1.s': 'Full, so a held note stays at one level.',
      'env1.r': 'Short, so the line stops when you stop.',
      'porta.time': 'The slur between overlapping notes.',
      'att.1':
        'The widest the vibrato can go. At 0.7 that is about four tenths of a semitone either way.',
      'env2.a':
        'How long a note must be held before the vibrato is fully in. At 8 that is about three quarters of a second.',
      'env2.s': 'Full, so the vibrato stays once it has arrived.',
      'lfo.rate': 'The speed of the vibrato, about 4.7 Hz.',
      'lfo.keySync':
        'Restarts the LFO on each note, so the vibrato always grows in from the same point in its cycle.',
      'od.level':
        'The output level. A square wave is strong, so this sits below the usual setting.',
    },
    tweaks: [
      {
        id: 'env2.a',
        try: 'Move between 6 and 9',
        hear: 'The vibrato arrives almost at once at one end, and only on the longest notes at the other.',
      },
      {
        id: 'att.1',
        try: 'Raise to 1.5',
        hear: 'A much wider vibrato, closer to a folk fiddle than a clarinet.',
      },
      {
        id: 'osc1.width',
        try: 'Move to 2.5',
        hear: 'The square becomes a narrow pulse and the tone turns thin and nasal — nearer an oboe than a clarinet.',
      },
      {
        id: 'lfo.rate',
        try: 'Move between 4.4 and 5.1',
        hear: 'A slow, lazy waver at one end and a tight flutter at the other.',
      },
    ],
  },
  {
    id: 'bassoon-solo',
    name: 'Bassoon Solo',
    ref: 'Dark, buzzing double-reed line low in the range, each note with a soft front, as a bassoon speaks',
    artist: 'Low double-reed voicing',
    tags: ['wind', 'lead', 'solo'],
    level: 1,
    blurb: 'Dark, buzzing solo line low down, with a soft front on every note.',
    how: 'The Neutron is at its best low down, and so is a bassoon. Oscillator 1 sits between pulse and sawtooth with its WIDTH narrowed, which gives the double-reed buzz, and a sine beside it, also at 16’, puts weight underneath. The low-pass filter is well closed at about 450 Hz so only the bottom of that buzz gets through, and KEY TRK keeps the upper notes of the line from disappearing. Both envelopes have a soft front: the filter takes about 55 ms to open and the loudness about 40 ms, which is how long the two reeds take to start moving.',
    bpm: 80,
    riff: [
      [0, 46, 1.6],
      [1.5, 50, 1.1],
      [2.5, 53, 2.1],
      [4.5, 49, 1.1],
      [5.5, 45, 1.6],
      [7, 46, 2.2],
    ],
    steps: [
      {
        title: 'A narrow pulse with a sine under it',
        module: 'osc',
        why: 'A narrowed pulse blended into a saw gives the double-reed buzz of a bassoon, and a sine an octave below normal puts weight underneath. SHAPE osc 1 1.6 (pulse towards saw).',
        set: {
          'osc.mix': -2.6,
          'osc1.shape': 1.6,
          'osc1.width': 3,
          'osc1.range': '16',
          'osc1.tune': 0,
          'osc2.shape': 4,
          'osc2.range': '16',
          'osc2.tune': 0,
        },
        notes: {
          'osc1.shape':
            'mostly sawtooth with some pulse. Towards 2 the buzz smooths out; towards 1 it gets more hollow.',
          'osc1.width': 'narrows the pulse part so it buzzes harder.',
          'osc2.shape': 'a clean fundamental with no harmonics of its own.',
          'osc2.tune': 'an octave below normal, where the Neutron and a bassoon both sit well.',
          'osc.mix':
            'the mixer is a crossfader. Left of centre keeps the buzz in front; further right is rounder.',
        },
        listen: 'a low, bright buzz with a solid bottom.',
      },
      {
        title: 'Low-pass, well closed',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is well closed so only the bottom of the buzz gets through. This is the main darkness control.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 5.2,
          'vcf.reso': 2.6,
          'vcf.keyTrk': true,
        },
        notes: {
          'vcf.freq':
            'only the first few harmonics pass, so the tone is dark but still clearly buzzing. Above about 6 it turns into a synth bass.',
          'vcf.reso': 'resonance, a small lift at the cutoff that gives the buzz a focus.',
          'vcf.keyTrk': 'key tracking stops the upper notes of the line from going dull.',
        },
        listen: 'a dark, covered reed tone. Play high and low and hear the tone stay even.',
      },
      {
        title: 'A soft front on the tone',
        module: 'env',
        why: 'Envelope 2 gives the tone a soft front, how long the two reeds take to start moving.',
        set: {
          'vcf.envDepth': 1.6,
          'env2.a': 5.4,
          'env2.d': 6.2,
          'env2.s': 6,
          'env2.r': 5,
        },
        notes: {
          'vcf.envDepth': 'opens the filter by about one and a quarter octaves.',
          'env2.a': 'how long that opening takes; the length of the soft front.',
          'env2.r': 'settles back part way while the note is held.',
        },
        listen: 'a soft “woh” at the start of each note rather than an edge.',
      },
      {
        title: 'Soft front on the loudness too',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier) with a soft front of its own. Low notes with a hard start click; this one does not.',
        set: {
          'env1.a': 5,
          'env1.d': 6,
          'env1.s': 9.5,
          'env1.r': 5.2,
          'porta.time': 1.1,
        },
        notes: {
          'env1.a': 'the soft front on the loudness. Take it to 0 and every low note clicks.',
          'env1.s': 'long notes stay solid.',
          'env1.r': 'the line stops when you stop.',
          'porta.time': 'portamento, a pitch slide of about an eighth of a second between notes.',
        },
        listen: 'notes that speak softly and slur into each other.',
      },
      {
        title: 'A little warmth',
        module: 'fx',
        why: 'The overdrive after the filter thickens the low end, and a short delay gives the line some space.',
        set: {
          'od.drive': 1.8,
          'od.tone': 4,
          'od.level': 7.5,
          'delay.time': 6.5,
          'delay.repeats': 3,
          'delay.mix': 1.5,
        },
        notes: {
          'od.drive': 'warmth rather than distortion. Above about 4 it turns into fuzz.',
          'od.tone': 'below centre, so the added harmonics stay round and do not fizz.',
          'od.level': 'the stage’s output level.',
          'delay.mix': 'a short, quiet echo.',
        },
        listen:
          'a slightly thicker, fuller bottom. Sweep DRIVE up past 4 to hear the point where it stops being a bassoon.',
      },
    ],
    context: {
      'osc1.shape':
        'At 1.6 this is a sawtooth with some pulse in it. Towards 2 the buzz smooths out; towards 1 it gets more hollow.',
      'osc1.width':
        'How narrow the pulse part is. Narrower buzzes harder, which is the double-reed part of the sound.',
      'osc.mix':
        'The balance between the buzz and the sine underneath it. Further right is rounder and less reedy.',
      'vcf.freq':
        'The main darkness control. Above about 6 the line stops sounding like a bassoon and starts sounding like a synth bass.',
      'vcf.reso': 'A small lift at the cutoff, enough to give the buzz a focus.',
      'vcf.keyTrk': 'On, so the upper notes of the line keep the same tone as the lower ones.',
      'vcf.envDepth': 'How far the filter opens as the note speaks.',
      'env2.a': 'The length of the soft front on the tone.',
      'env1.a': 'The soft front on the loudness. Take it to 0 and every low note clicks.',
      'env1.s': 'Held high so long notes stay solid.',
      'env1.r': 'Short, so the line stops when you stop.',
      'porta.time': 'The slide between notes.',
      'od.drive': 'Thickens the bottom. Above about 4 it turns into distortion rather than warmth.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Move between 4.6 and 6',
        hear: 'From a muffled low reed to something much closer to a synth bass.',
      },
      {
        id: 'osc1.width',
        try: 'Move between 1.5 and 5',
        hear: 'From a hard, nasal buzz to a rounder, hollower tone.',
      },
      {
        id: 'env1.a',
        try: 'Lower to 3',
        hear: 'A hard front on each note. Useful for a staccato passage, wrong for a legato one.',
      },
      {
        id: 'osc1.range',
        try: 'Press RANGE on Oscillator 1 until 32’ is lit',
        hear: 'The line drops an octave into contrabassoon territory, with the sine still an octave above it.',
      },
    ],
  },
  {
    id: 'wood-flute-solo',
    name: 'Wooden Flute Solo',
    ref: 'A near-pure wooden flute line with a short puff of air at the start of every note',
    artist: 'Air-reed voicing with chiff',
    tags: ['wind', 'lead', 'solo'],
    level: 2,
    blurb: 'Soft, almost pure solo line with a short burst of air at the start of every note.',
    how: 'A flute is nearly a sine wave with air around it, so Oscillator 1 is a triangle and NOISE is turned up a little in the mixer. The chiff — the breathy "ffh" as a note starts — is made by the filter rather than by a second sound source: Envelope 2 throws the cutoff open by more than two octaves and shuts it again in about 80 ms, which lets a short burst of the noise and the upper harmonics through and then takes them away. The rest of the note is the triangle on its own. KEY TRK keeps the tone even up the range, and a short portamento slurs the line together.',
    bpm: 96,
    riff: [
      [0, 72, 1.6],
      [1.5, 76, 1.1],
      [2.5, 79, 2.1],
      [4.5, 76, 1.1],
      [5.5, 72, 1.6],
      [7, 74, 2.2],
    ],
    steps: [
      {
        title: 'A triangle',
        module: 'osc',
        why: 'A flute is close to a sine with air around it. A triangle is about as near to that as a plain waveform gets.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 3,
          'osc1.range': '8',
          'osc1.tune': 0,
        },
        notes: {
          'osc.mix': 'the mixer is a crossfader, and fully left means only Oscillator 1 is heard.',
          'osc1.shape':
            'a few quiet upper harmonics and nothing else. At 4 (sine) it is softer and more covered; towards 2 it gets reedy.',
          'osc1.tune': 'normal pitch.',
        },
        listen: 'a soft, pure tone that holds while the key is down.',
      },
      {
        title: 'Air in the mixer',
        module: 'mixer',
        why: 'White noise goes into the mixer as the air around the note. The filter will decide how much of it you hear.',
        set: {
          'mix.noise': 2.2,
        },
        notes: {
          'mix.noise':
            'on its own this is hiss; behind a triangle it is the air moving past the edge of the instrument. It is also the size of the chiff later.',
        },
        listen:
          'the note now has a clear hiss on it. The filter is still mostly open, so the hiss is loud for now.',
      },
      {
        title: 'Low-pass, fairly open',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) keeps most of the noise out and lets the triangle through almost untouched.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 6.6,
          'vcf.reso': 3,
          'vcf.keyTrk': true,
        },
        notes: {
          'vcf.freq':
            'where the filter settles. Higher lets air through the whole note; lower makes the body purer.',
          'vcf.reso': 'resonance, a small lift at the cutoff.',
          'vcf.keyTrk':
            'key tracking keeps the top of the line from going dull and losing its air.',
        },
        listen: 'the hiss drops back to a faint breath behind the tone.',
      },
      {
        title: 'The chiff',
        module: 'env',
        why: 'Envelope 2 makes the chiff, the breathy “ffh” at the start of each note. It throws the filter open and shuts it again at once, letting a short burst of noise and harmonics through.',
        set: {
          'vcf.envDepth': 3,
          'env2.a': 0,
          'env2.d': 4.2,
          'env2.s': 0,
          'env2.r': 4,
        },
        notes: {
          'vcf.envDepth': 'the filter jumps more than two octaves.',
          'env2.d':
            'straight up, then back down in about 80 ms. At that length it is a breath; much longer becomes a sweep.',
          'env2.r': 'zero sustain, so the air never stays in the note.',
        },
        listen: 'a short puff at the start of every note, then the plain triangle.',
      },
      {
        title: 'Soft loudness and a slur',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier) with a soft start and quick stop. Portamento slurs the line.',
        set: {
          'env1.a': 4,
          'env1.d': 6,
          'env1.s': 9.5,
          'env1.r': 4.9,
          'porta.time': 0.9,
        },
        notes: {
          'env1.a': 'how softly each note starts.',
          'env1.s': 'a long note stays level.',
          'env1.r': 'the line stops when you stop.',
          'porta.time':
            'portamento, a short pitch slide, so overlapping notes run together instead of stepping.',
        },
        listen: 'legato phrases sliding gently between notes.',
      },
      {
        title: 'Clean, with a quiet echo',
        module: 'fx',
        why: 'The last stage keeps the tone clean and puts the flute in a room.',
        set: {
          'od.drive': 0,
          'delay.time': 7.4,
          'delay.repeats': 3.5,
          'delay.mix': 2,
        },
        notes: {
          'od.drive': 'distortion on a near-pure tone shows up as buzz rather than warmth.',
          'delay.repeats': 'a medium echo with a few repeats.',
          'delay.mix': 'kept low, behind the line.',
        },
        listen:
          'a soft echo in the gaps. On long notes, push the mod wheel: MOD DEPTH is at 0, and the wheel brings the LFO onto the filter for a breathy waver.',
      },
    ],
    context: {
      'osc1.shape':
        'At 3 this is a triangle. Turn it to 4 for a pure sine, which is a softer, more covered flute; towards 2 it gets reedy and stops sounding like a flute at all.',
      'mix.noise':
        'How much air there is to be let through at the start of each note. This is the size of the chiff.',
      'vcf.freq':
        'Where the filter settles after the chiff. Higher lets some air through for the whole note; lower makes the body of the note purer.',
      'vcf.envDepth': 'How far the chiff opens the filter.',
      'env2.d':
        'How long the chiff lasts. At about 80 ms it is a breath; much longer and it becomes a sweep.',
      'env2.s':
        'Zero, so the filter always returns to its resting point and the air does not stay in the note.',
      'vcf.keyTrk': 'On, so notes at the top of the line keep their air instead of going dull.',
      'env1.a': 'How softly each note starts.',
      'env1.s': 'Held high so a long note stays level.',
      'env1.r': 'Short, so the line stops when you stop.',
      'porta.time': 'The slur between overlapping notes.',
      'od.drive': 'At 0. Distortion on a near-pure tone shows up as buzz rather than warmth.',
      'vcf.modDepth':
        'Left at 0, with the LFO already wired to the cutoff through it. Pushing the mod wheel turns this knob up, which is how the breathy waver comes in part-way through a long note.',
    },
    tweaks: [
      {
        id: 'vcf.modDepth',
        try: 'Set LFO RATE to 4.9, then push the mod wheel gently while a long note sounds',
        hear: 'A waver in the air of the note fades in as the wheel rises, the way a player adds vibrato to a held note.',
      },
      {
        id: 'mix.noise',
        try: 'Move between 0 and 5',
        hear: 'From a plain electronic tone with a click at the front to a very breathy, almost whistled note.',
      },
      {
        id: 'env2.d',
        try: 'Move between 3 and 5.5',
        hear: 'From a tight "t" at the front of each note to a soft, slow "hoo".',
      },
      {
        id: 'osc1.shape',
        try: 'Turn to 4',
        hear: 'A pure sine. The chiff is still there but the note behind it is completely plain — closer to a recorder than a flute.',
      },
    ],
  },
  {
    id: 'sync-sub-knock',
    name: 'Sub Sync Knock',
    ref: 'A struck sub tone with a short woody edge on the front',
    artist: 'Hard sync into a sine sub',
    tags: ['perc', 'texture', 'sub'],
    level: 3,
    blurb:
      'Low struck knock: a near-sine sub with a short hard-sync edge that falls away in a fraction of a second.',
    how: 'Oscillator 1 is almost a sine, playing low enough to be felt rather than heard. OSC SYNC makes Oscillator 2 restart on every cycle of Oscillator 1, so it adds a formant on top of the sub instead of a second pitch. Envelope 2 goes through Attenuator 1 to Oscillator 2’s pitch input, which drags that formant down from about two and a half octaves above the sub to about nine semitones above it, in 80 ms. That fall is the knock; the sub underneath is the body.',
    bpm: 120,
    riff: [
      [0, 33, 0.3],
      [0.75, 33, 0.3],
      [1.5, 31, 0.3],
      [2, 36, 0.3],
      [2.75, 33, 0.3],
      [3.5, 29, 0.4],
    ],
    steps: [
      {
        title: 'A sub that is nearly a sine',
        module: 'osc',
        why: 'Oscillator 1 is a near-sine sub, low enough to be felt. Oscillator 2 is a saw tuned well above it, and will become the knock once sync is on. SHAPE osc 1 3.8 (triangle towards sine).',
        set: {
          'osc.mix': -3.4,
          'osc1.shape': 3.8,
          'osc1.range': '8',
          'osc1.tune': 0,
          'osc2.shape': 2,
          'osc2.range': '8',
          'osc2.tune': 4,
        },
        notes: {
          'osc1.shape': 'mostly sine, a trace of edge, no buzz.',
          'osc2.range': 'the riff’s low keys play at written pitch, about 44 to 65 Hz.',
          'osc2.tune':
            'a saw gives the hardest edge later. The wide TUNE knob sets it well above the sub.',
          'osc.mix': 'the mixer is a crossfader, leaning towards the sub.',
        },
        listen:
          'a deep hum with a quiet second note on top, about nine and a half semitones higher. That sour interval goes away in the next step.',
      },
      {
        title: 'Switch OSC SYNC on',
        module: 'osc',
        why: 'OSC SYNC is hard sync: Oscillator 1 forces Oscillator 2 to restart its wave on every cycle. Oscillator 2 stops playing its own note and colours Oscillator 1’s instead.',
        set: {
          'osc.sync': true,
        },
        notes: {
          'osc.sync':
            'Oscillator 2 now plays the sub’s pitch. Its TUNE knob sets where the edge sits, not the note you hear. At +9.6 semitones the tone is hard and reedy. Switch it off and the knock turns into a sour chord.',
        },
        listen: 'the second note disappears and the sub gains a buzzy, nasal edge locked to it.',
      },
      {
        title: 'A short hit',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier) into a short hit.',
        set: {
          'env1.a': 0,
          'env1.d': 6.2,
          'env1.s': 0,
          'env1.r': 5.8,
        },
        notes: {
          'env1.a': 'instant start.',
          'env1.s':
            'falls away over about 400 ms with nothing held. Long enough for the sub to be felt, short enough that the knocks stay apart.',
          'env1.r': 'a short tail after release.',
        },
        listen: 'each note now dies away by itself even if you hold it.',
      },
      {
        title: 'Patch ENV 2 → ATT1 IN and ATT 1 → OSC 2',
        module: 'patch',
        why: 'The patch bay sweeps the sync edge with Envelope 2. With sync on, moving Oscillator 2’s pitch changes the tone, not the note, so a fast fall gives a knock. ENV 2 → ATT1 IN: Envelope 2 replaces Attenuator 1’s usual input. ATT 1 → OSC 2: adds it to Oscillator 2’s pitch only. 1 at 7: the sweep is about 21 semitones, from about two and a half octaves above the sub down to the resting edge. This is the size of the knock.',
        set: {
          'att.1': 7,
          'env2.a': 0,
          'env2.d': 4.2,
          'env2.s': 0,
          'env2.r': 4,
        },
        notes: {
          'env2.s': 'the sweep falls in a flash. Longer turns it into a sweep.',
        },
        cables: [
          ['j.env2', 'j.att1In'],
          ['j.att1', 'j.osc2In'],
        ],
        listen: 'a hard woody rap at the front of each hit.',
      },
      {
        title: 'Low-pass to keep the weight',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) takes the top off the sync edge and keeps the weight.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 4.6,
          'vcf.reso': 3.2,
          'vcf.keyTrk': false,
          'vcf.envDepth': 1.5,
        },
        notes: {
          'vcf.freq':
            'removes the fizz and leaves the thump. Higher lets more of the hard front through.',
          'vcf.reso': 'resonance, a small lift at the cutoff that gives the body a definite pitch.',
          'vcf.keyTrk': 'key tracking off, so the cutoff stays put across the low riff.',
          'vcf.envDepth':
            'the same fast envelope opens the filter for the first few milliseconds, so the knock is not muffled.',
        },
        listen: 'a rounder, heavier hit that still has a clear front.',
      },
      {
        title: 'Weight',
        module: 'fx',
        why: 'The overdrive, always in the path after the filter, adds overtones above the sub so it can be heard on small speakers.',
        set: {
          'od.drive': 4.2,
          'od.tone': 3,
          'od.level': 8,
        },
        notes: {
          'od.drive':
            'adds harmonics without making the hit longer. Without it the hit is felt more than heard.',
          'od.tone': 'left of centre keeps those overtones rounded.',
          'od.level': 'the stage’s output level.',
        },
        listen:
          'the knock staying audible on laptop speakers. Turn DRIVE to 0 and the low notes almost vanish there.',
      },
    ],
    context: {
      'osc.sync':
        'In this sound this is the whole point. Switch it off and Oscillator 2 becomes a second, badly tuned note and the knock turns into a sour chord.',
      'osc2.tune':
        'Where the sync edge rests once the envelope has fallen. Higher is harder and more nasal; at 0 the edge almost disappears.',
      'att.1': 'How far the sync formant sweeps on each hit. This is the size of the knock.',
      'env2.d':
        'How long the knock takes to fall. Around 80 ms it is a short rap; longer turns it into a sweep.',
      'osc.mix': 'The balance between the sub and the sync edge. Too far right and the sub goes.',
      'osc1.shape':
        'Nearly sine, so almost all the harmonics you hear come from the sync and the overdrive.',
      'osc2.shape':
        'A sawtooth gives the hardest sync edge. Towards sine the edge softens and the knock loses its bite.',
      'vcf.reso': 'A small lift at the cutoff, which gives the body of the hit a definite pitch.',
      'vcf.freq': 'How much of the sync edge is kept. Higher lets more of the hard front through.',
      'vcf.envDepth': 'A small lift at the front so the knock is not muffled by the filter.',
      'env1.d': 'The length of the whole hit.',
      'od.drive': 'Adds overtones above the sub. Without it the hit is felt more than heard.',
      'od.tone': 'Left of centre so the added overtones stay rounded.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Move between 3 and 10',
        hear: 'From a soft sub with a faint tick to a hard, hollow rap on the front of every hit.',
      },
      {
        id: 'osc2.tune',
        try: 'Sweep slowly from 0 to 5 while the pattern plays',
        hear: 'The resting edge climbs through woody, reedy and metallic colours. The sub stays where it is throughout.',
      },
      {
        id: 'env2.d',
        try: 'Lengthen to 5.5',
        hear: 'The knock stretches into a short downward sweep, closer to a struck spring.',
      },
      {
        id: 'vcf.freq',
        try: 'Raise to 6',
        hear: 'Much more of the sync edge gets through and the sub sits behind a hard buzz.',
      },
    ],
  },
  {
    id: 'tube-knock',
    name: 'Hollow Tube Knock',
    ref: 'A knuckle rapped on a length of hollow plastic pipe',
    artist: 'Tone-mod waveform with a collapsing width',
    tags: ['perc', 'texture', 'wood'],
    level: 2,
    blurb: 'Dry, hollow knock with a short woody bloom, pitched low in the mid range.',
    how: 'Both oscillators sit near the tone-mod end of the SHAPE morph, which is two sawtooths a set distance apart rather than one waveform. WIDTH sets that distance, from the two sitting on top of one another to half a cycle apart, and at 2.6 they are about a quarter of a cycle apart: hollow, with a strong octave in it. Envelope 2 is patched into ATT2 IN, so Attenuator 2 carries the envelope to both WIDTH inputs instead of the LFO: each hit throws the two sawtooths from a quarter of a cycle apart to past half a cycle and lets them fall back, which is the woody bloom. A band-pass filter keeps only the hollow middle.',
    bpm: 120,
    riff: [
      [0, 45, 0.3],
      [0.75, 45, 0.3],
      [1.5, 50, 0.3],
      [2, 45, 0.3],
      [2.5, 43, 0.3],
      [3.25, 48, 0.3],
      [3.5, 45, 0.3],
    ],
    steps: [
      {
        title: 'Two tone-mod waves, close together',
        module: 'osc',
        why: 'Both oscillators sit near the tone-mod end of the SHAPE morph, the Neutron’s own wave. Tone mod is two sawtooths a set distance apart, and WIDTH sets that distance, which gives a hollow tone with a strong octave in it. SHAPE 0.4 on both (tone mod towards pulse).',
        set: {
          'osc.mix': -1,
          'osc1.shape': 0.35,
          'osc1.width': 2.6,
          'osc1.range': '8',
          'osc1.tune': 0,
          'osc2.shape': 0.35,
          'osc2.width': 2.6,
          'osc2.range': '8',
          'osc2.tune': 1.75,
        },
        notes: {
          'osc2.shape':
            'must stay near 0. Past about 1.5 WIDTH stops acting strongly and the sweep later does nothing.',
          'osc2.width':
            'the two sawtooths about a quarter of a cycle apart. Near 0 the tone is full and low; at 5 it thins out an octave higher.',
          'osc2.tune':
            'deliberately not a clean interval, so it sounds like one struck object rather than a played chord.',
          'osc.mix': 'the mixer is a crossfader; Oscillator 1 leads and Oscillator 2 thickens it.',
        },
        listen: 'a hollow, slightly clangy held tone.',
      },
      {
        title: 'A short hit',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier) into a short hit.',
        set: {
          'env1.a': 0,
          'env1.d': 5.2,
          'env1.s': 0,
          'env1.r': 5,
        },
        notes: {
          'env1.a': 'instant start.',
          'env1.s':
            'the whole knock is over in under a fifth of a second, even with the key held. Longer makes it ring.',
          'env1.r': 'a short tail after release.',
        },
        listen: 'a thin, dry click with a little tone behind it. The filter has not shaped it yet.',
      },
      {
        title: 'Band-pass at about 290 Hz',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) goes to band-pass, which keeps only a band around the cutoff. Taking away the thump below and the fizz above is what makes it sound like a closed tube rather than a drum.',
        set: {
          'vcf.mode': 'bp',
          'vcf.freq': 4.6,
          'vcf.reso': 5.5,
          'vcf.keyTrk': false,
          'vcf.envDepth': 0,
        },
        notes: {
          'vcf.mode': 'press MODE until the middle lamp lights.',
          'vcf.freq':
            'the pitch of the tube. Lower is a bigger, duller pipe; higher is a small, tight one.',
          'vcf.reso': 'resonance narrows the band and adds a short ring after each hit.',
          'vcf.envDepth': 'the band stays put whatever you play, and no envelope moves it.',
        },
        listen: 'the click turns into a hollow “tok” with a slight ring.',
      },
      {
        title: 'Patch ENV 2 → ATT2 IN',
        module: 'patch',
        why: 'Attenuator 2 normally carries the LFO to both oscillators’ WIDTH inputs. One cable swaps the LFO for Envelope 2, so each hit sweeps the width and gives the knock a woody bloom. ENV 2 → ATT2 IN: Envelope 2 replaces the LFO. No cable is needed at the WIDTH jacks; Attenuator 2 already reaches them. 2 at 8.5: the depth of the sweep. Each hit pushes the sawtooths past half a cycle apart, so the tone jumps an octave and falls back.',
        set: {
          'att.2': 8.5,
          'env2.a': 0,
          'env2.d': 3.8,
          'env2.s': 0,
          'env2.r': 3.6,
        },
        notes: {
          'env2.r':
            'how fast the bloom collapses. Short is a hard rap; longer is a softer knock with a swell.',
        },
        cables: [['j.env2', 'j.att2In']],
        listen:
          'a quick “dunk” inside each hit. Turn knob 2 to 0 and back to hear it vanish and return.',
      },
      {
        title: 'Dry and hard',
        module: 'fx',
        why: 'The overdrive, always in the path after the filter, hardens the front of the knock.',
        set: {
          'od.drive': 4.5,
          'od.tone': 4.2,
          'od.level': 8,
        },
        notes: {
          'od.drive': 'pushes the loud start into clipping so the attack is harder.',
          'od.tone': 'just below centre, so the extra harmonics do not add fizz on top.',
          'od.level': 'the stage’s output level.',
        },
        listen: 'a firmer, drier front on each hit. Turn DRIVE down and the knock softens.',
      },
    ],
    context: {
      'osc1.shape':
        'In this sound this must stay near 0. Tone mod is the only shape here that WIDTH acts on strongly, so move it past about 1.5 and the width sweep in the last step stops doing anything.',
      'osc1.width':
        'Where the tone rests between hits. Near 0 the two sawtooths sit on top of one another and the knock is full and low; at 5 they are half a cycle apart and it thins out an octave higher.',
      'att.2': 'The size of the width sweep on each hit: the depth of the woody bloom.',
      'env2.d':
        'How fast the bloom collapses. Short is a hard rap; longer is a soft knock with a swell in it.',
      'osc2.tune':
        'The second tone. Away from a clean interval it sounds like one struck object; at 0 or 2.92 it sounds like a played note.',
      'osc.mix': 'A little left of centre so Oscillator 1 leads and Oscillator 2 thickens it.',
      'vcf.freq':
        'The pitch of the tube. Lower is a bigger, duller pipe; higher is a small, tight one.',
      'vcf.reso': 'How narrow the band is, and so how much the knock rings after the hit.',
      'env1.d': 'The length of the whole knock.',
      'od.drive': 'Hardens the front of the hit.',
    },
    tweaks: [
      {
        id: 'att.2',
        try: 'Turn down to 0, then back up to 8.5',
        hear: 'Without the width sweep the knock is a flat, static tap. All of the wood is in this one knob.',
      },
      {
        id: 'osc1.width',
        try: 'Move between 1 and 5',
        hear: 'From a full, boxy knock to a thin tap an octave higher.',
      },
      {
        id: 'vcf.freq',
        try: 'Move between 3.5 and 6',
        hear: 'The tube changes size: from a deep drainpipe to a short length of tubing.',
      },
      {
        id: 'osc1.shape',
        try: 'Turn to 3 (triangle)',
        hear: 'The bloom disappears. WIDTH and Attenuator 2 have nothing to act on, which shows how much of this sound is the tone-mod shape.',
      },
    ],
  },
  {
    id: 'bending-echo-tick',
    name: 'Bending Echo Tick',
    ref: 'A short tock whose repeats climb in pitch as they fade',
    artist: 'Envelope into the delay time input',
    tags: ['perc', 'texture', 'echo'],
    level: 3,
    blurb:
      'One dry tock that breaks into a run of repeats, each one shorter and higher than the last.',
    how: 'The source is a single 40 ms tock: a narrow pulse through a band-pass filter. Everything after that is the delay. Envelope 2 is patched into DELAY TIME, so each hit stretches the delay to nearly three times its knob setting and then lets it shrink back over a second and a bit. A delay line that is shortening plays its contents back faster, so every repeat comes sooner and sounds higher than the one before it, like a bouncing object settling.',
    bpm: 100,
    riff: [
      [0, 64, 0.15],
      [1.5, 64, 0.15],
      [2.5, 59, 0.15],
      [4, 64, 0.15],
      [5.5, 67, 0.15],
      [6, 59, 0.15],
    ],
    steps: [
      {
        title: 'A narrow pulse',
        module: 'osc',
        why: 'The source is a thin pulse wave, which gives the band-pass filter plenty of upper harmonics to carve a tock out of.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 1,
          'osc1.width': 3.4,
          'osc1.range': '8',
          'osc1.tune': 0,
        },
        notes: {
          'osc.mix': 'the mixer is a crossfader, and fully left means only Oscillator 1 is heard.',
          'osc1.shape':
            'strong upper harmonics. Triangle and sine would give the filter almost nothing to work with.',
          'osc1.width':
            'left of centre, so the pulse is thin and nasal. Thinner gives the filter more to work with.',
          'osc1.tune': 'normal pitch.',
        },
        listen: 'a buzzy, nasal held tone.',
      },
      {
        title: 'Cut it to a tock',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier) and cuts the note down to a tock, so everything heard afterwards will be delay.',
        set: {
          'env1.a': 0,
          'env1.d': 3.4,
          'env1.s': 0,
          'env1.r': 3.4,
        },
        notes: {
          'env1.a': 'instant start.',
          'env1.s': 'about 40 ms and gone. Keep it short or the repeats overlap the note itself.',
          'env1.r': 'a very short tail.',
        },
        listen: 'a quick click on each key press.',
      },
      {
        title: 'Band-pass at about 750 Hz',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) in band-pass keeps only a band around the cutoff, leaving a dry mid-range knock with a pitch to it.',
        set: {
          'vcf.mode': 'bp',
          'vcf.freq': 5.9,
          'vcf.reso': 5,
          'vcf.keyTrk': false,
          'vcf.envDepth': 0,
        },
        notes: {
          'vcf.freq': 'the pitch of the tock and of the whole run of repeats to come.',
          'vcf.reso':
            'resonance gives the tock a definite pitch, which makes the bending in the repeats easy to hear. Lower makes it harder to hear.',
          'vcf.envDepth': 'the band stays put, and no envelope moves it.',
        },
        listen: 'the click becomes a woody “tock”.',
      },
      {
        title: 'A short delay with many repeats',
        module: 'fx',
        why: 'The delay turns the single tock into a fast stutter. The delay is fed from the amplifier, so the levels before it go up.',
        set: {
          'delay.time': 2,
          'delay.repeats': 7.9,
          'delay.mix': 7.5,
          'od.drive': 4.5,
          'od.tone': 5.5,
          'od.level': 9.5,
          'out.volume': 9,
        },
        notes: {
          'delay.time': 'near the minimum, so repeats come fast.',
          'delay.repeats': 'many repeats. Above about 8 they build instead of dying away.',
          'delay.mix': 'the repeats are loud against the single dry tock.',
          'out.volume':
            'a 40 ms tock has very little energy, and a quiet tock gives quiet repeats, so the overdrive pushes it and both output levels go up.',
        },
        listen: 'an even “trrrr” stutter that dies away. It does not bend yet.',
      },
      {
        title: 'Patch ENV 2 → DELAY TIME',
        module: 'patch',
        why: 'The patch bay makes the repeats bend. Envelope 2 stretches the delay time on each hit, then lets it shrink; a delay that is shortening plays its contents back faster, so each repeat comes sooner and sounds higher. ENV 2 → DELAY TIME: adds Envelope 2 to the TIME knob. At the start of each hit the delay is nearly three times its knob setting.',
        set: {
          'env2.a': 0,
          'env2.d': 7.6,
          'env2.s': 0,
          'env2.r': 7.4,
        },
        notes: {
          'env2.r':
            'the delay jumps long and shrinks back over about 1.3 seconds. Short gives a quick chirp; long gives a slow, tumbling fall.',
        },
        cables: [['j.env2', 'j.delayTime']],
        listen:
          'repeats that start spaced out and speed up, climbing in pitch like a ball bouncing to rest.',
      },
    ],
    context: {
      'env2.d':
        'In this sound this is how long the run of repeats takes to climb and settle. Short gives a quick chirp; long gives a slow, tumbling fall.',
      'delay.time':
        'Where the delay ends up once Envelope 2 has fallen: the gap between the last repeats. Near the minimum they run into one another.',
      'delay.repeats': 'How many repeats you hear. Above about 8 they build instead of dying away.',
      'delay.mix': 'How loud the repeats are against the single dry tock.',
      'env1.d':
        'The length of the source tock, about 40 ms. Keep it short or the repeats overlap the note itself.',
      'vcf.freq': 'The pitch of the tock, and so of the whole run.',
      'osc1.shape':
        'A pulse, for its strong upper harmonics. Triangle and sine give the filter almost nothing to make a tock from.',
      'vcf.reso': 'How pitched the tock is. Lower makes the bending harder to hear.',
      'osc1.width': 'How thin the pulse is. Thinner gives the filter more to work with.',
      'od.level':
        'High, because the delay is fed from the amplifier and a quiet tock gives quiet repeats.',
      'out.volume': 'Up from its usual setting, for the same reason.',
    },
    tweaks: [
      {
        id: 'delay.mix',
        try: 'Turn down to 0',
        hear: 'A single dry tock. Everything else in this sound is the delay.',
      },
      {
        id: 'env2.d',
        try: 'Shorten to 6',
        hear: 'The repeats climb and settle in about a quarter of the time: a short chirp rather than a tumble.',
      },
      {
        id: 'delay.repeats',
        try: 'Raise to 8.6',
        hear: 'The repeats stop dying away and pile up into a rising drone.',
      },
      {
        id: 'delay.time',
        try: 'Raise to 5',
        hear: 'A slower, wider bounce with the repeats clearly separate.',
      },
    ],
  },
  {
    id: 'grit-scrape',
    name: 'Grit Scrape',
    ref: 'A dry, grainy rasp with a pitch buried in it',
    artist: 'Sample-and-hold clocked by an oscillator',
    tags: ['perc', 'texture', 'noise'],
    level: 3,
    blurb: 'Short grainy scrape whose coarseness is set by the key you play, not by a filter.',
    how: 'The sample-and-hold takes readings of white noise and holds each one until the next, at up to 28 readings a second on its own RATE knob. Here Oscillator 2 is patched into S&H CLOCK instead, so it takes a reading on every cycle of the oscillator — a thousand a second and more, and it follows the keyboard. The result is noise chopped into steps at a musical rate, which sounds like coarse grit with a pitch in it. A second cable sends the sample-and-hold straight into the filter as the sound source, so the oscillators are never heard.',
    bpm: 120,
    riff: [
      [0, 84, 0.2],
      [0.5, 84, 0.2],
      [1, 91, 0.2],
      [1.5, 84, 0.2],
      [2, 79, 0.2],
      [2.5, 86, 0.2],
      [3, 84, 0.2],
      [3.5, 91, 0.2],
    ],
    steps: [
      {
        title: 'Oscillator 2 as a clock, not a sound',
        module: 'osc',
        why: 'Oscillator 2 is set up as a clock rather than a sound. It will tell the sample-and-hold when to take readings, so its tuning will set how coarse the grit is.',
        set: {
          'osc.mix': -5,
          'osc2.shape': 4,
          'osc2.range': '8',
          'osc2.tune': 5,
          'sh.glide': 0,
        },
        notes: {
          'osc2.shape':
            'crosses the clock threshold cleanly once per cycle. Saw and pulse can double up at some widths.',
          'osc2.tune':
            'the clock runs an octave above the played note. Higher gives a finer, hissier scrape; lower a rougher one.',
          'osc.mix': 'only Oscillator 1 reaches the mixer, so Oscillator 2 is not heard.',
          'sh.glide':
            'the S&H (sample and hold) output stays in hard steps. Turned up, the grain softens into a warble.',
        },
        listen: 'nothing new. You still hear Oscillator 1’s default saw.',
      },
      {
        title: 'Patch OSC 2 → S&H CLOCK and S&H → VCF IN',
        module: 'patch',
        why: 'Two cables turn chopped noise into the sound. The S&H takes a reading of white noise and holds it; clocked by Oscillator 2, it does that on every cycle, so the noise is chopped into steps at a musical rate. OSC 2 → S&H CLOCK: replaces the S&H RATE knob. Across the riff that is roughly 800 to 3,000 readings a second, and it follows the keys. S&H → VCF IN: replaces the filter’s normal input with the stepped signal. The oscillators and the NOISE knob drop out of the path.',
        set: {},
        cables: [
          ['j.osc2', 'j.shClock'],
          ['j.sh', 'j.vcfIn'],
        ],
        listen: 'a hard, grainy buzz whose pitch changes with the key you play.',
      },
      {
        title: 'A narrow band at about 1.4 kHz',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) in band-pass keeps one narrow band of the stepped noise, where the grain reads as a scrape rather than hiss.',
        set: {
          'vcf.mode': 'bp',
          'vcf.freq': 6.8,
          'vcf.reso': 8.5,
          'vcf.keyTrk': false,
        },
        notes: {
          'vcf.freq': 'where the scrape sits. Lower is a rumbling rasp; higher is a dry hiss.',
          'vcf.reso':
            'resonance makes the band narrow, so a clear pitch runs through the grit. Below about 5 it spreads out into plain static.',
          'vcf.keyTrk': 'key tracking off, so the band stays put.',
        },
        listen: 'the static narrows into a pitched, scratchy tone.',
      },
      {
        title: 'A short scrape with a hard front',
        module: 'amp',
        why: 'Both envelopes turn the tone into short scrapes with a hard front. Envelope 1 sets loudness through the VCA (voltage-controlled amplifier); Envelope 2 flicks the filter.',
        set: {
          'env1.a': 0,
          'env1.d': 4.8,
          'env1.s': 0,
          'env1.r': 4.6,
          'vcf.envDepth': 2,
          'env2.a': 0,
          'env2.d': 3.4,
          'env2.s': 0,
          'env2.r': 3.4,
        },
        notes: {
          'env1.r':
            'instant start and gone in about an eighth of a second. This is the length of the scrape.',
          'vcf.envDepth': 'how far Envelope 2 pushes the band up.',
          'env2.s': 'a faster flick, so each scrape starts brighter and settles.',
        },
        listen: 'short, bright rasps. Turn ENV DEPTH to 0 and the front goes dull.',
      },
      {
        title: 'Harder',
        module: 'fx',
        why: 'The overdrive, always in the path after the filter, squares the steps off and makes the grain coarser. The output comes up because a band-passed stepped signal is quiet.',
        set: {
          'od.drive': 5.5,
          'od.tone': 6,
          'od.level': 9,
          'out.volume': 7.5,
        },
        notes: {
          'od.drive': 'coarser grain. At 0 it sounds smoother, more like filtered noise.',
          'od.tone': 'right of centre keeps the scrape at the top instead of letting it thicken.',
          'out.volume': 'make up the level lost in the narrow band.',
        },
        listen: 'a rougher, louder scrape. Sweep DRIVE while playing to hear the grain coarsen.',
      },
    ],
    context: {
      'osc2.tune':
        'In this sound this sets how coarse the grain is against the key you play. Higher means more readings per second and a finer, hissier scrape; lower means fewer and a rougher, buzzier one.',
      'osc2.shape':
        'A sine gives one clean clock pulse per cycle. Saw and pulse also work, but the clock can double up at some widths.',
      'sh.glide': 'At 0, so the steps stay square. Turn it up and the grain softens into a warble.',
      'sh.rate': 'Does nothing here. The cable into S&H CLOCK has taken over from this knob.',
      'mix.noise':
        'Does nothing here either. The cable into VCF IN has taken the mixer out of the path, and the sample-and-hold takes its noise from its own internal connection.',
      'vcf.freq': 'Where the scrape sits. Lower is a rumbling rasp; higher is a dry hiss.',
      'vcf.reso':
        'How narrow the band is. High, so a pitch sits inside the grit; below about 5 it spreads out into plain static.',
      'vcf.envDepth': 'The bright front on each hit.',
      'env1.d': 'The length of the scrape.',
      'od.drive': 'Coarsens the grain. At 0 the steps sound smoother and more like filtered noise.',
      'out.volume':
        'Up from its usual setting: a band-passed stepped signal carries far less level than an oscillator does.',
    },
    tweaks: [
      {
        id: 'osc2.tune',
        try: 'Sweep from -5 to 5 while the pattern plays',
        hear: 'The grain goes from a slow, rattling crunch to a fine, glassy hiss. The played pitch does not change.',
      },
      {
        id: 'sh.glide',
        try: 'Raise to 4',
        hear: 'The steps slide into one another and the scrape turns into a wet, gurgling texture.',
      },
      {
        id: 'vcf.freq',
        try: 'Move between 5.5 and 8.5',
        hear: 'From a low rasp you could use as a body to a thin scrape that sits on top of a track.',
      },
      {
        id: 'vcf.reso',
        try: 'Lower to 5',
        hear: 'The pitch goes and the scrape spreads out into a dry burst of static.',
      },
    ],
  },
  {
    id: 'inverted-rise',
    name: 'Inverted Rise',
    ref: 'A short struck blip whose pitch springs upwards',
    artist: 'Inverted envelope into the cutoff',
    tags: ['perc', 'texture', 'bright'],
    level: 3,
    blurb:
      'Bright blip that starts a couple of octaves low and springs up to its resting pitch as it fades.',
    how: 'ENV DEPTH on the front panel can only push the cutoff upwards. The INVERT output carries Envelope 2 turned upside down, so patching it into FREQ MOD does the opposite: each note drags the cutoff two octaves down and lets it spring back. With a narrow, highly resonant band-pass, the filter rings at whatever the cutoff is at that moment, so the ring climbs. A saw and a little noise underneath give it something to ring on.',
    bpm: 120,
    riff: [
      [0, 60, 0.25],
      [0.5, 60, 0.25],
      [1, 55, 0.25],
      [1.75, 62, 0.25],
      [2.25, 60, 0.25],
      [3, 57, 0.25],
      [3.5, 60, 0.25],
    ],
    steps: [
      {
        title: 'Something for the filter to ring on',
        module: 'osc',
        why: 'A low sawtooth plus noise gives a dense bed with something at every frequency. Neither is really heard later: the band-pass will pick out one narrow slice to ring.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 2,
          'osc1.range': '32',
          'osc1.tune': 0,
          'mix.noise': 5,
        },
        notes: {
          'osc.mix': 'the mixer is a crossfader, and fully left means only Oscillator 1 is heard.',
          'osc1.shape':
            'every harmonic. A triangle or sine would have nothing up high for the filter to ring on.',
          'osc1.tune':
            'two octaves below normal, so the harmonics are packed close together and the ring stays even.',
          'mix.noise': 'fills the gaps between the harmonics.',
        },
        listen: 'a low, buzzy growl with hiss over it.',
      },
      {
        title: 'A narrow band, high up',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) in band-pass keeps only a narrow band high up. With high resonance it rings at the cutoff whenever it is struck, which gives the blip a clear pitch.',
        set: {
          'vcf.mode': 'bp',
          'vcf.freq': 8.1,
          'vcf.reso': 7.5,
          'vcf.keyTrk': false,
          'vcf.envDepth': 0,
        },
        notes: {
          'vcf.freq': 'where the ring sits, and where the climb will end.',
          'vcf.reso':
            'resonance narrows the band. Below about 5 it stops ringing and becomes a filtered click.',
          'vcf.envDepth': 'the band stays put, and no envelope moves it.',
        },
        listen: 'a thin, whistly hiss with a pitch in it.',
      },
      {
        title: 'A short hit',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier) into a short hit.',
        set: {
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 0,
          'env1.r': 4.8,
        },
        notes: {
          'env1.a': 'instant start.',
          'env1.s':
            'gone in about a sixth of a second. It has to outlast the climb in the next step, or the top of the sweep is cut off.',
          'env1.r': 'a short tail.',
        },
        listen: 'a high, pitched blip on each key press. It does not move yet.',
      },
      {
        title: 'Patch INVERT → FREQ MOD',
        module: 'patch',
        why: 'ENV DEPTH on the panel can only push the cutoff upwards. The INVERT jack carries Envelope 2 upside down, so patching it into FREQ MOD drags the cutoff down on each note and lets it spring back. INVERT → FREQ MOD: replaces the LFO at the cutoff input. With nothing in INVERT IN, INVERT carries Envelope 2 inverted.',
        set: {
          'vcf.modDepth': 4,
          'env2.a': 0,
          'env2.d': 4.6,
          'env2.s': 0,
          'env2.r': 4.4,
        },
        notes: {
          'vcf.modDepth':
            'the cutoff starts about two octaves low, so the ring climbs from around 950 Hz to 3.7 kHz. At 0 the blip is a flat ping.',
          'env2.r': 'the climb takes about a tenth of a second. Short is a chirp; long is a swoop.',
        },
        cables: [['j.invert', 'j.freqMod']],
        listen: 'each blip springing upwards. Pull MOD DEPTH to 0 and back to compare.',
      },
      {
        title: 'Edge',
        module: 'fx',
        why: 'The overdrive, always in the path after the filter, keeps the blip thin and hard. The output comes up because a narrow band this high carries little level.',
        set: {
          'od.drive': 4.5,
          'od.tone': 6,
          'od.level': 8.5,
          'out.volume': 7.5,
        },
        notes: {
          'od.drive': 'adds edge to the ring.',
          'od.tone': 'right of centre, so the resonance does not sound round.',
          'out.volume': 'make up the lost level.',
        },
        listen: 'a sharper, more cutting chirp.',
      },
    ],
    context: {
      'vcf.modDepth':
        'In this sound this is how far down the blip starts, and so how far it climbs. At 0 nothing reaches the cutoff at all and the blip becomes a flat ping.',
      'env2.d': 'How long the climb takes. Short is a chirp; long is a slow swoop.',
      'vcf.freq': 'Where the climb ends: the resting pitch of the blip.',
      'vcf.reso':
        'How pitched the blip is. Below about 5 it stops ringing and becomes a filtered click.',
      'mix.noise':
        'Fills the gaps between the sawtooth’s harmonics so the filter has something to ring on wherever the cutoff happens to be.',
      'osc1.range':
        'At 32’ the sawtooth is low and its harmonics are packed close together, which keeps the ring even across the whole climb.',
      'osc1.shape':
        'A sawtooth, because it has every harmonic. A triangle or a sine has nothing up at 3.8 kHz for the filter to ring on.',
      'env1.d':
        'The length of the blip. It has to outlast the climb or the top of the sweep is cut off.',
      'od.tone': 'Right of centre, to keep the blip thin.',
      'out.volume':
        'Up from its usual setting: a narrow band this high up carries very little level.',
    },
    tweaks: [
      {
        id: 'vcf.modDepth',
        try: 'Move between 1 and 8',
        hear: 'From a flat ping to a blip that springs up through four octaves.',
      },
      {
        id: 'env2.d',
        try: 'Lengthen to 6',
        hear: 'A slow rising swoop instead of a struck blip: useful as a riser under a transition.',
      },
      {
        id: 'vcf.freq',
        try: 'Move between 6.5 and 9.5',
        hear: 'The blip settles at a different pitch each time. High settings sit above almost anything else in a track.',
      },
      {
        id: 'vcf.reso',
        try: 'Lower to 4',
        hear: 'The pitch goes and a soft filtered click is left, which shows how much of this sound is the resonance.',
      },
    ],
  },
  {
    id: 'air-ping',
    name: 'Air Ping',
    ref: 'A very high, glassy tick at the top of hearing',
    artist: 'Wide-range oscillator with random filter colour',
    tags: ['perc', 'texture', 'air'],
    level: 2,
    blurb:
      'Tiny glassy tick right at the top of the range, a slightly different colour on every hit.',
    how: 'The fourth RANGE setting puts TUNE into a ten-octave mode, so the oscillator can be pushed far above where the keyboard would normally reach. At +51 semitones the riff’s notes land between about 10 and 15 kHz, which is air rather than pitch. A high-pass filter takes away everything below it, and the sample-and-hold — clocked from MIDI GATE so it takes one reading per note — moves that cutoff by up to an octave, so no two ticks have quite the same colour.',
    bpm: 120,
    riff: [
      [0, 72, 0.1],
      [0.25, 74, 0.1],
      [0.5, 72, 0.1],
      [0.75, 78, 0.1],
      [1, 72, 0.1],
      [1.25, 75, 0.1],
      [1.5, 72, 0.1],
      [1.75, 74, 0.1],
      [2, 77, 0.1],
      [2.25, 72, 0.1],
      [2.5, 74, 0.1],
      [2.75, 72, 0.1],
      [3, 78, 0.1],
      [3.25, 72, 0.1],
      [3.5, 75, 0.1],
      [3.75, 74, 0.1],
    ],
    steps: [
      {
        title: 'Push one oscillator into the air band',
        module: 'osc',
        why: 'Oscillator 1 is pushed up into the air band, far above where the keyboard normally reaches, so it sounds like a glassy tick rather than a note. SHAPE 3.4 (triangle towards sine).',
        set: {
          'osc.mix': -5,
          'osc1.range': 'wide',
          'osc1.tune': 4.3,
          'osc1.shape': 3.4,
          'mix.noise': 2,
        },
        notes: {
          'osc1.range':
            'press RANGE until all three lamps light. TUNE now covers ten octaves instead of one.',
          'osc1.tune':
            'in this mode about +51 semitones, so the riff lands between roughly 10 and 15 kHz. Careful above about 4.7: the top notes pass 20 kHz and disappear.',
          'osc1.shape':
            'keeps the tick clean. Saw and pulse have harmonics that fold back this high and sound gritty.',
          'osc.mix': 'only Oscillator 1 is heard.',
          'mix.noise': 'a little hiss for the random filter moves later to act on.',
        },
        listen:
          'a very high, thin whistle and some hiss. The default low-pass filter still takes much of the top off.',
      },
      {
        title: 'High-pass to take away everything else',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) switches to high-pass, which removes everything below the cutoff. It is the floor of the sound.',
        set: {
          'vcf.mode': 'hp',
          'vcf.freq': 8.9,
          'vcf.reso': 3,
          'vcf.keyTrk': false,
          'vcf.envDepth': 0,
        },
        notes: {
          'vcf.mode': 'press MODE until the top lamp lights.',
          'vcf.freq':
            'everything below goes, including the low part of the hiss and the overdrive’s lower products.',
          'vcf.reso': 'resonance, a small lift at the cutoff.',
          'vcf.envDepth': 'the floor stays put.',
        },
        listen: 'only air and a bright, glassy whistle left.',
      },
      {
        title: 'Cut it to a tick',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier) into a tick.',
        set: {
          'env1.a': 0,
          'env1.d': 2.9,
          'env1.s': 0,
          'env1.r': 2.9,
        },
        notes: {
          'env1.a': 'instant start.',
          'env1.s':
            'about a fortieth of a second. Past about 4 it stops being percussive and becomes a high whistle.',
          'env1.r': 'almost no tail.',
        },
        listen: 'a tiny tick on each key.',
      },
      {
        title: 'Patch MIDI GATE → S&H CLOCK and S&H → FREQ MOD',
        module: 'patch',
        why: 'The S&H (sample and hold) takes a random reading of noise. Clocked from the keyboard, it gives one new value per note, and that moves the high-pass floor so each tick has a slightly different colour. MIDI GATE → S&H CLOCK: replaces the S&H RATE knob, which now does nothing. MIDI GATE goes high on each key press. S&H → FREQ MOD: sends the reading to the cutoff instead of the LFO.',
        set: {
          'vcf.modDepth': 2,
          'sh.glide': 0,
        },
        notes: {
          'vcf.modDepth': 'about an octave either way. More makes the ticks differ more.',
          'sh.glide': 'no smoothing, so each tick gets its value at once.',
        },
        cables: [
          ['j.midiGate', 'j.shClock'],
          ['j.sh', 'j.freqMod'],
        ],
        listen: 'a fast run where no two ticks sound quite the same.',
      },
      {
        title: 'Bite',
        module: 'fx',
        why: 'The overdrive, always in the path after the filter, thins the tick and makes it cut.',
        set: {
          'od.drive': 3,
          'od.tone': 7.5,
          'od.level': 9,
        },
        notes: {
          'od.drive': 'a little grit for bite.',
          'od.tone': 'well right, thinning the sound further.',
          'od.level':
            'high, because there is very little energy in a sound this short and this high.',
        },
        listen: 'the ticks now clear and sharp against a mix.',
      },
    ],
    context: {
      'osc1.range':
        'In this sound the wide setting is what makes it possible. In the normal 8’ range the riff would play around middle C and this would be an ordinary click.',
      'osc1.tune':
        'How high the tick sits. Careful above about 4.7: the top notes of the riff pass 20 kHz and simply disappear.',
      'osc1.shape':
        'Mostly triangle. Saw and pulse have harmonics far above the tick that fold back and sound gritty rather than glassy.',
      'vcf.freq':
        'The resting point of the high-pass, around 7 kHz. It is the floor of the sound: everything below it is gone.',
      'vcf.modDepth':
        'How much the random reading moves that floor, and so how much the ticks differ from one another.',
      'sh.rate': 'Does nothing here. The cable into S&H CLOCK has taken over from this knob.',
      'mix.noise':
        'A small amount of hiss so the random cutoff moves have something broadband to act on.',
      'env1.d':
        'The length of the tick. Past about 4 it stops being percussive and becomes a high whistle.',
      'od.level': 'High, to make up for how little energy there is in a tick this short.',
    },
    tweaks: [
      {
        id: 'osc1.tune',
        try: 'Move between 3.4 and 4.6',
        hear: 'The tick drops to a bright chime and climbs back up until it is barely there.',
      },
      {
        id: 'vcf.modDepth',
        try: 'Turn down to 0',
        hear: 'Every tick becomes identical. The variation is all from the sample-and-hold.',
      },
      {
        id: 'env1.d',
        try: 'Lengthen to 4.5 and set R to 4.5',
        hear: 'The ticks open into short glassy pings with an audible pitch.',
      },
      {
        id: 'osc1.range',
        try: 'Press RANGE until 8’ is lit',
        hear: 'The oscillator drops more than four octaves and the sound becomes a plain click, which shows what the wide range is doing here.',
      },
    ],
  },
  {
    id: 'fm-glass-bell',
    name: 'Glass Bell',
    ref: 'Frequency modulation from the patch bay, with the modulator in the ±10 octave range',
    artist: 'Classic technique',
    tags: ['keys', 'ambient', 'bell'],
    level: 3,
    blurb:
      'A clear, ringing bell with a shimmer of out-of-tune overtones that fades before the note does.',
    how: 'A bell’s overtones are not whole-number multiples of its note, so a plain waveform cannot make one. Here Oscillator 2 runs at about 3.5 times Oscillator 1’s frequency, which needs the ±10 OCT setting of RANGE: the normal ranges only reach an octave above. Its output goes through Attenuator 1 into Oscillator 1’s pitch, so it shakes that pitch hundreds of times a second and adds overtones that clash gently with the note. Attenuator 1 is voltage controlled, and Envelope 2 at ATT1 CV makes it close as the bell rings, so the shimmer fades first and a purer tone is left. OSC MIX lets a little of Oscillator 2 through as well, as the bell’s own high partial.',
    bpm: 66,
    riff: [
      [0, 72, 1.9],
      [2, 67, 1.9],
      [4, 69, 1.9],
      [6, 64, 1.9],
    ],
    steps: [
      {
        title: 'Two sines, the second 3.5 times higher',
        module: 'osc',
        why: 'Two sines are set up for FM (frequency modulation, one oscillator wobbling another’s pitch very fast). A bell’s overtones are not whole-number multiples of its note, so Oscillator 2 is tuned to about 3.5 times Oscillator 1’s pitch.',
        set: {
          'osc.mix': -3,
          'osc1.shape': 4,
          'osc1.range': '8',
          'osc2.shape': 4,
          'osc2.range': 'wide',
          'osc2.tune': 1.807,
        },
        notes: {
          'osc2.shape': 'pure tones, so all the overtones will come from the modulation.',
          'osc2.range':
            'press until all three lamps light. The normal ranges only reach an octave up.',
          'osc2.tune':
            'in this mode about +22 semitones, 3.5 times the pitch. The ratio sets the kind of metal; three times is sweeter, like a chime.',
          'osc.mix': 'the 20% of Oscillator 2 is the steady high partial that makes it a bell.',
        },
        listen: 'a plain note with a faint, out-of-tune whistle above it.',
      },
      {
        title: 'Patch OSC 2 → ATT1 IN, ATT 1 → OSC 1, ENV 2 → ATT1 CV',
        module: 'patch',
        why: 'The patch bay adds the FM. Oscillator 2 shakes Oscillator 1’s pitch hundreds of times a second, which adds a cluster of clashing overtones, and Envelope 2 will control how much. OSC 2 → ATT1 IN, ATT 1 → OSC 1: Oscillator 2, scaled by Attenuator 1, goes to Oscillator 1’s pitch. ENV 2 → ATT1 CV: Envelope 2 sets Attenuator 1’s level, so the modulation follows the envelope. 1 at 3.5: how hard the pitch is shaken, and so how much shimmer. Above about 5 the strike goes noticeably sharp and slides back into tune.',
        set: {
          'att.1': 3.5,
        },
        cables: [
          ['j.osc2', 'j.att1In'],
          ['j.att1', 'j.osc1In'],
          ['j.env2', 'j.att1Cv'],
        ],
        listen: 'a metallic, clangy tone at the start of each note.',
      },
      {
        title: 'Envelope 2 lets the shimmer fade',
        module: 'env',
        why: 'Envelope 2 now lets the shimmer fade, so each strike starts bright and metallic and turns purer as it rings.',
        set: {
          'env2.a': 0,
          'env2.d': 8,
          'env2.s': 0,
          'env2.r': 8,
        },
        notes: {
          'env2.a': 'the full shimmer on the strike.',
          'env2.s': 'the clashing overtones die away over about two seconds.',
          'env2.r': 'they fade out after release too.',
        },
        listen: 'hold a note. The clang softens while the note carries on underneath.',
      },
      {
        title: 'A long ring and a little echo',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier) so each note rings out like a struck bar. The VCF (voltage-controlled filter) stays open, and a quiet echo fills the gaps.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 7.8,
          'vcf.reso': 0,
          'vcf.keyTrk': true,
          'env1.a': 0,
          'env1.d': 9,
          'env1.s': 0,
          'env1.r': 8.5,
          'delay.time': 8,
          'delay.repeats': 4,
          'delay.mix': 2,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'no sustain, so the bell fades by itself over about four seconds.',
          'vcf.reso': 'open, taking off only the very top.',
          'vcf.keyTrk': 'key tracking keeps high notes as bright as low ones.',
          'delay.mix': 'a quiet echo about a third of a second behind.',
        },
        listen: 'a long, clear ring that dies away on its own.',
      },
    ],
    context: {
      'osc2.range':
        'In this sound: the ±10 OCT setting, which is what lets Oscillator 2 sit 3.5 times above Oscillator 1. In 8’ TUNE stops at one octave up.',
      'osc2.tune':
        'In this sound: the ratio between the two oscillators, and so the kind of metal. 1.58 (an octave and a fifth up, 3 times) is sweeter and more like a tuned chime; the settings in between clash more.',
      'att.1':
        'In this sound: how hard Oscillator 2 shakes Oscillator 1, so how much shimmer each strike has. Above about 5 the strike also goes noticeably sharp and slides back into tune, because this kind of modulation raises the average pitch.',
      'env2.d': 'In this sound: how long the shimmer lasts before the tone turns pure.',
      'env1.d':
        'In this sound: how long each bell rings. With no sustain it is also what you hear after you let go.',
      'osc.mix':
        'In this sound: mostly Oscillator 1. The 20% of Oscillator 2 is the steady high partial that makes it a bell rather than a chime.',
    },
    tweaks: [
      {
        id: 'osc2.tune',
        try: 'Move slowly between 1.25 and 2.1',
        hear: 'The bell passes through glassy, gong-like and clanging tones as the ratio changes.',
      },
      {
        id: 'env2.d',
        try: 'Raise to 9.5',
        hear: 'The shimmer lasts as long as the note: a harder, more metallic bell.',
      },
      {
        id: 'osc.mix',
        try: 'Turn to −5',
        hear: 'The steady high partial goes and only the fading shimmer is left: softer, more like a glass struck with a spoon.',
      },
    ],
  },
  {
    id: 'amp-bark-reed-piano',
    name: 'Reed Piano with Amp Bark',
    ref: 'A Wurlitzer-like reed piano that growls through a small amp on the strike and cleans up as the note fades',
    artist: 'Classic technique',
    tags: ['keys', 'soul', '70s'],
    level: 3,
    blurb:
      'A warm electric piano that growls when a key is struck and turns clean as the note dies away.',
    how: 'An electric piano played through a small amplifier breaks up on the loud start of each note and cleans up as the note fades. On the Neutron the overdrive normally sits before the amplifier, so it always sees the same level and the grit never changes. Three cables swap the two round: the filter feeds the amplifier, the amplifier feeds the overdrive, and the overdrive feeds the delay. Now Envelope 1 sets how hard the overdrive is pushed, so the growl follows the loudness of the note. Few synths let you change the order of their modules at all.',
    bpm: 88,
    riff: [
      [0, 57, 0.9],
      [1, 60, 0.4],
      [1.5, 64, 0.9],
      [2.5, 62, 0.4],
      [3, 60, 0.9],
      [4, 57, 1.9],
      [6, 55, 1.9],
    ],
    steps: [
      {
        title: 'A soft, reedy wave',
        module: 'osc',
        why: 'One soft, reedy wave is the body of the electric piano. It needs just enough edge for the overdrive to bite on later. SHAPE 2.7 (saw towards triangle).',
        set: {
          'osc.mix': -5,
          'osc1.shape': 2.7,
          'osc1.range': '8',
        },
        notes: {
          'osc.mix': 'the mixer is a crossfader, and fully left means only Oscillator 1 is heard.',
          'osc1.shape':
            'mostly triangle with some saw in it. Rounder than a saw, with some edge left.',
          'osc1.range': 'normal pitch.',
        },
        listen: 'a mellow, organ-like held tone.',
      },
      {
        title: 'A filter that softens after the strike',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is bright on the strike and softens straight after, like a hammer hitting a reed.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 6.2,
          'vcf.reso': 1,
          'vcf.keyTrk': true,
          'vcf.envDepth': 3,
          'env2.a': 0,
          'env2.d': 6.3,
          'env2.s': 0,
          'env2.r': 6,
        },
        notes: {
          'vcf.reso': 'a warm resting tone.',
          'vcf.keyTrk': 'key tracking keeps high notes as bright as low ones.',
          'vcf.envDepth': 'how bright the strike is.',
          'env2.s': 'open at once and closed again within half a second.',
        },
        listen: 'a bright “plink” at the front of each note that mellows.',
      },
      {
        title: 'A piano-like fall',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier) into a piano-like fall: loud at the strike, then a quiet hum.',
        set: {
          'env1.a': 0,
          'env1.d': 7.2,
          'env1.s': 2,
          'env1.r': 5.5,
        },
        notes: {
          'env1.a': 'instant start.',
          'env1.d': 'how quickly the note falls from the strike.',
          'env1.s': 'the quiet level held notes settle at.',
          'env1.r': 'notes stop as the key comes up.',
        },
        listen: 'each note hitting hard and dropping away while held.',
      },
      {
        title: 'Patch VCF 1 → VCA IN, VCA → OD IN, OVERDRIVE → DELAY IN',
        module: 'patch',
        why: 'Three cables swap the amplifier and the overdrive round. Normally the overdrive sits before the amplifier, so the grit never changes. Now the amplifier comes first, so the loud strike pushes the overdrive into growl and the quiet tail stays clean. VCF 1 → VCA IN, VCA → OD IN, OVERDRIVE → DELAY IN: filter to amplifier, amplifier to overdrive, overdrive to delay.',
        set: {
          'od.drive': 4.5,
          'od.tone': 4.5,
          'od.level': 7,
        },
        notes: {
          'od.drive':
            'how loud a note must be before it breaks up. Higher and even the tail growls.',
          'od.tone':
            'the colour of the growl. Left is woolly and dark; right thinner and more cutting.',
          'od.level': 'now the final volume, with only the delay after it.',
        },
        cables: [
          ['j.vcf1', 'j.vcaIn'],
          ['j.vca', 'j.odIn'],
          ['j.od', 'j.delayIn'],
        ],
        listen: 'a bark on each strike that cleans up as the note fades.',
      },
    ],
    context: {
      'od.drive':
        'In this sound: how loud a note has to be before it breaks up. Higher and even the tail growls; lower and only the hardest part of the strike does.',
      'od.tone':
        'In this sound: the colour of the growl. Left is a woolly, darker bark; right is a thinner, more cutting one.',
      'od.level':
        'In this sound: the final volume. With the overdrive last in line, nothing comes after it but the delay.',
      'env1.d':
        'In this sound: how quickly the note falls from the growling strike to the clean hum.',
      'env1.s':
        'In this sound: the quiet level held notes settle at, well below the point where the overdrive bites.',
      'vcf.envDepth':
        'In this sound: how bright the strike is. The overdrive adds its own brightness on top.',
      'env2.d': 'In this sound: how quickly the strike softens.',
    },
    tweaks: [
      {
        id: 'od.drive',
        try: 'Raise to 6.5',
        hear: 'Every note growls all the way through: an amplifier turned right up.',
      },
      {
        id: 'env1.s',
        try: 'Raise to 6',
        hear: 'Held notes stay loud enough to keep breaking up, closer to an organ than a piano.',
      },
      {
        id: 'osc1.shape',
        try: 'Turn to 3.6',
        hear: 'Almost a sine: a softer, rounder piano, and the overdrive has less to grip.',
      },
    ],
  },
  {
    id: 'drone-melody-lead',
    name: 'Melody over Its Own Drone',
    ref: 'A singing tune with vibrato over a still, reedy drone, the way a hurdy-gurdy or bagpipe plays',
    artist: 'Classic technique',
    tags: ['lead', 'folk', 'ambient'],
    level: 2,
    blurb: 'A singing line with vibrato over a low, reedy drone that holds still beneath it.',
    how: 'PARAPHONIC gives each oscillator its own key: hold a low note first and Oscillator 2 keeps it, while Oscillator 1 follows every key you play on top. So one synth plays a drone and a tune at once. They still share one filter and one envelope, so the tune is played legato, with a short glide between notes. The vibrato goes only on the tune: the LFO, turned right down by Attenuator 2, is patched into OSC 1, not OSC 1+2, so the drone underneath stays perfectly steady.',
    bpm: 72,
    riff: [
      [0, 50, 16],
      [0, 62, 2],
      [2, 64, 1],
      [3, 65, 1],
      [4, 69, 3],
      [7, 67, 1],
      [8, 65, 2],
      [10, 64, 2],
      [12, 62, 3.75],
    ],
    steps: [
      {
        title: 'A soft voice and a reedy drone',
        module: 'osc',
        why: 'PARAPHONIC gives each oscillator its own key, so one synth plays a drone and a tune at once: hold a low note first and Oscillator 2 keeps it while Oscillator 1 follows the tune. SHAPE osc 1 3.4 (triangle towards sine). SHAPE osc 2 2.3 (saw towards triangle).',
        set: {
          'osc.mix': -1.5,
          'osc1.shape': 3.4,
          'osc1.range': '8',
          'osc2.shape': 2.3,
          'osc2.range': '16',
          'osc.para': true,
        },
        notes: {
          'osc1.shape': 'the tune, a clear singing tone.',
          'osc2.shape': 'the drone, mostly saw for a reedy buzz.',
          'osc2.range': 'the drone sounds an octave below the key that holds it.',
          'osc.mix': 'the mixer is a crossfader, balancing tune against drone.',
          'osc.para':
            'two notes at once, one per oscillator, sharing one filter and one envelope. Switch it off and both oscillators jump to every note.',
        },
        listen: 'hold a low key, then play a tune above it. The low note stays put.',
      },
      {
        title: 'Shared filter, sustained notes, a little glide',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) and Envelope 1 are shared by both voices, so they are set to hold the drone steadily and let the tune play legato.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 6.8,
          'vcf.reso': 1.5,
          'vcf.keyTrk': false,
          'vcf.envDepth': 0,
          'env1.a': 5.5,
          'env1.d': 5,
          'env1.s': 10,
          'env1.r': 6.5,
          'porta.time': 1.2,
        },
        notes: {
          'vcf.reso': 'takes the fizz off the drone. Lower is a darker drone.',
          'vcf.envDepth': 'the drone’s tone does not change as the tune moves.',
          'env1.r': 'a soft start and full sustain, so the drone holds while the key is down.',
          'porta.time':
            'portamento, a short slide into each tune note. The drone does not move, so it does not glide.',
        },
        listen: 'tune notes gliding briefly over a steady drone.',
      },
      {
        title: 'Vibrato on the tune only: ATT 2 → OSC 1',
        module: 'patch',
        why: 'Attenuator 2 already carries the LFO (low-frequency oscillator, a slow wave that moves other settings). Patching it to Oscillator 1 alone gives the tune vibrato and leaves the drone steady. ATT 2 → OSC 1: reaches only Oscillator 1, not OSC 1+2. 2 at 0.9: the vibrato depth, just under half a semitone.',
        set: {
          'att.2': 0.9,
          'lfo.rate': 4.8,
          'lfo.shape': 0,
        },
        notes: {
          'lfo.shape': 'about 5 Hz, close to a singer’s vibrato.',
        },
        cables: [['j.att2', 'j.osc1In']],
        listen: 'the tune wavering while the drone underneath stays perfectly still.',
      },
      {
        title: 'A little space',
        module: 'fx',
        why: 'A quiet echo stands in for the room.',
        set: {
          'delay.time': 8,
          'delay.repeats': 4,
          'delay.mix': 2,
          'od.drive': 1,
        },
        notes: {
          'delay.time': 'about a third of a second between echoes.',
          'delay.repeats': 'a few repeats, each darker than the last.',
          'delay.mix': 'quiet, behind the line.',
        },
        listen: 'a faint trail after tune notes, filling the space above the drone.',
      },
    ],
    context: {
      'osc.para':
        'In this sound: what lets one synth hold a drone and play a tune. Switch it off and both oscillators jump to every note.',
      'osc2.range':
        'In this sound: 16’ puts the drone an octave below the key held for it, well under the tune.',
      'osc.mix':
        'In this sound: the balance between the tune (Oscillator 1) and the drone (Oscillator 2).',
      'att.2':
        'In this sound: the depth of the vibrato. It reaches only Oscillator 1, because that is where the cable goes.',
      'lfo.rate': 'In this sound: the speed of the vibrato, about 5 Hz, close to a singer’s.',
      'porta.time':
        'In this sound: the short slide between tune notes. The drone does not move, so it does not glide.',
      'vcf.freq':
        'In this sound: one filter for both voices. Lower is a darker, more distant drone; higher lets the drone’s buzz through.',
    },
    tweaks: [
      {
        id: 'osc2.shape',
        try: 'Turn to 0.5',
        hear: 'The drone becomes a nasal, bagpipe-like buzz.',
      },
      {
        id: 'att.2',
        try: 'Raise to 1.6',
        hear: 'A wide, operatic vibrato on the tune, while the drone stays still.',
      },
      {
        id: 'porta.time',
        try: 'Raise to 3',
        hear: 'The tune slides slowly between notes, like a bowed string.',
      },
    ],
  },
  {
    id: 'tone-mod-ensemble',
    name: 'Tone-Mod Ensemble Strings',
    ref: 'Soft, shimmering strings that sound like several players, as the string-ensemble keyboards of the 1970s did',
    artist: 'Classic technique',
    tags: ['strings', 'ambient', '70s'],
    level: 2,
    blurb: 'Soft, shimmering strings that sound like several players, from just two oscillators.',
    how: 'The tone mod position of SHAPE, fully left, is the Neutron’s own waveform: two sawtooths added together, with WIDTH setting how far apart they start. Attenuator 2 carries the LFO to WIDTH, and while WIDTH moves, one sawtooth keeps sliding past the other. A sawtooth that keeps sliding ahead is running slightly faster, so each oscillator sounds like two detuned sawtooths, the usual recipe for a string ensemble. A triangle LFO moves WIDTH at a steady speed, so the detune stays steady and only flips direction at each turn. PARAPHONIC gives two-note chords.',
    bpm: 60,
    riff: [
      [0, 57, 3.8],
      [0, 64, 3.8],
      [4, 55, 3.8],
      [4, 62, 3.8],
      [8, 53, 3.8],
      [8, 60, 3.8],
      [12, 52, 3.8],
      [12, 59, 3.8],
    ],
    steps: [
      {
        title: 'Tone mod on both oscillators',
        module: 'osc',
        why: 'Both oscillators go to tone mod, the Neutron’s own wave at the far left of SHAPE: two sawtooths added together, with WIDTH setting how far apart they start. Moving WIDTH later will make each oscillator sound like two detuned saws.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 0,
          'osc2.shape': 0,
          'osc1.width': 1.7,
          'osc2.width': 2.4,
          'osc1.range': '8',
          'osc2.range': '8',
          'osc.para': true,
        },
        notes: {
          'osc2.shape':
            'WIDTH only works strongly here. Turn to 2 (plain saw) and the shimmer later stops.',
          'osc2.width':
            'the sawtooths a fifth and a quarter of a cycle apart, a little different on each, so the two oscillators colour the sound differently. Near 5 the note loses its bottom octave.',
          'osc2.range': 'same octave, equal blend on the crossfader.',
          'osc.para':
            'two held keys each get their own oscillator, sharing one filter, for two-note chords.',
        },
        listen: 'a bright, buzzy, still tone. The movement comes next.',
      },
      {
        title: 'Move WIDTH with ATT 2',
        module: 'mod',
        why: 'Attenuator 2 carries the LFO (low-frequency oscillator, a slow wave that moves other settings) to both WIDTH inputs with no cable. While WIDTH moves, one sawtooth keeps sliding past the other, which sounds like detuning. 2 at 4.5: how far the LFO moves WIDTH, about 12 points either way, and so how strong the shimmer is.',
        set: {
          'att.2': 4.5,
          'lfo.rate': 3.8,
          'lfo.shape': 1,
        },
        notes: {
          'lfo.rate':
            'faster moves WIDTH faster, which is the same as a wider detune. Slower gives a gentle beating.',
          'lfo.shape':
            'moves WIDTH at a steady speed, so the detune stays steady and only flips direction at each turn. A sine would make it come and go.',
        },
        listen:
          'the tone starting to shimmer like a section of players. Turn knob 2 to 0 and it goes still.',
      },
      {
        title: 'Soft bowing',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) softens the top, and Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier) so chords are bowed in and out.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 7.2,
          'vcf.reso': 1,
          'vcf.keyTrk': true,
          'vcf.envDepth': 0,
          'env1.a': 7,
          'env1.d': 5,
          'env1.s': 10,
          'env1.r': 8,
        },
        notes: {
          'vcf.reso': 'takes the fizz off without dulling the strings.',
          'vcf.envDepth': 'the cutoff follows the keys, and no envelope moves it.',
          'env1.a': 'the bow. Longer makes chords swell in.',
          'env1.r': 'full level while held, and about a second to fade after release.',
        },
        listen: 'chords that fade in softly and overlap as they change.',
      },
      {
        title: 'A little space',
        module: 'fx',
        why: 'A quiet echo adds depth behind the chords.',
        set: {
          'delay.time': 8.5,
          'delay.repeats': 4,
          'delay.mix': 2,
          'od.drive': 1,
        },
        notes: {
          'delay.time': 'about 0.4 seconds between echoes.',
          'delay.repeats': 'a few repeats, each darker than the last.',
          'delay.mix': 'kept low so the strings stay in front.',
        },
        listen: 'a soft trail after each chord. Turn MIX to zero to compare.',
      },
    ],
    context: {
      'osc1.shape':
        'In this sound: fully left, the tone mod wave. Turn it to 2 (a plain sawtooth) and the shimmer stops, because WIDTH no longer does anything.',
      'osc1.width':
        'In this sound: where the two sawtooths sit relative to each other when the LFO is at rest. Near 5 they are half a cycle apart and the note loses its bottom octave.',
      'att.2':
        'In this sound: how far the LFO moves WIDTH, and so how strong the detuned shimmer is.',
      'lfo.rate':
        'In this sound: faster moves WIDTH faster, which is the same as a wider detune. Slower gives a gentle, slow beating.',
      'lfo.shape':
        'In this sound: a triangle, which moves WIDTH at a steady speed. A sine slows down at each turn, so the detune comes and goes.',
      'osc.para':
        'In this sound: two-note chords, one note on each oscillator, through one shared filter.',
      'env1.a': 'In this sound: the bow. Longer makes the chords swell in.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Raise to 5',
        hear: 'A fast, wide shimmer, closer to a string machine with its ensemble effect turned up.',
      },
      {
        id: 'att.2',
        try: 'Take it to 0',
        hear: 'The shimmer stops: each oscillator is one still tone, which shows what the moving WIDTH was doing.',
      },
      {
        id: 'osc1.width',
        try: 'Turn slowly from 1 to 5 on a held chord',
        hear: 'The tone thins towards a hollow, octave-up sound as the two sawtooths move half a cycle apart.',
      },
    ],
  },
  {
    id: 'soft-sync-voice',
    name: 'Singing Sync Voice',
    ref: 'A soft vocal lead from hard sync on a sine',
    artist: 'Classic technique',
    tags: ['lead', 'ambient', 'vocal'],
    level: 3,
    blurb: 'A rounded, voice-like lead whose vowel opens a little at the start of each note.',
    how: 'Hard sync makes Oscillator 2 restart each time Oscillator 1 does, so Oscillator 2 always sounds at Oscillator 1’s pitch and its own tuning sets which harmonics stand out. That fixed peak is what a voice’s vowel is. Sync is usually heard as a harsh, tearing sweep because it is used on a sawtooth. The Neutron’s SHAPE also works on the synced oscillator, so here Oscillator 2 is set between triangle and sine, which gives a soft, round peak instead. Envelope 2, through Attenuator 1, lifts Oscillator 2’s tuning several semitones as each note starts, so the vowel opens and settles.',
    bpm: 80,
    riff: [
      [0, 64, 1.9],
      [2, 67, 0.9],
      [3, 69, 0.9],
      [4, 71, 2.9],
      [7, 69, 0.9],
      [8, 67, 1.9],
      [10, 64, 1.9],
    ],
    steps: [
      {
        title: 'A soft synced oscillator',
        module: 'osc',
        why: 'OSC SYNC (hard sync) makes Oscillator 2 restart each time Oscillator 1 does, so it always plays Oscillator 1’s pitch and its own tuning sets which harmonics stand out: a fixed peak, like a vowel. With soft waves instead of saws, the sync sounds sung, not torn. SHAPE osc 2 3.6 (triangle towards sine).',
        set: {
          'osc.mix': 2,
          'osc1.shape': 4,
          'osc1.range': '8',
          'osc2.shape': 3.6,
          'osc2.range': 'wide',
          'osc2.tune': 1,
          'osc.sync': true,
        },
        notes: {
          'osc.mix': 'mostly the synced oscillator.',
          'osc1.shape': 'a plain sine for body and pitch.',
          'osc2.shape':
            'mostly sine, which keeps the sync soft. Towards 2 (saw) it becomes the familiar tearing sync lead.',
          'osc2.tune':
            'press RANGE until all three lamps light. TUNE 1 here is about an octave up, putting the peak on the second and third harmonics. Higher moves the vowel from “oo” towards “ee”.',
        },
        listen: 'a round, vocal “oo” tone at the pitch you play.',
      },
      {
        title: 'Patch ENV 2 → ATT1 IN, ATT 1 → OSC 2',
        module: 'patch',
        why: 'The patch bay makes the vowel open at the start of each note. Envelope 2 lifts Oscillator 2’s tuning; with sync on that moves the peak, not the pitch. ENV 2 → ATT1 IN, ATT 1 → OSC 2: Envelope 2, scaled by Attenuator 1, goes to Oscillator 2’s pitch. 1 at 4: about 8 semitones of lift. This is how far the vowel opens. Envelope 2 A 270 ms, D 820 ms, S 60%, R 220 ms: a quarter of a second to open, then it settles part way.',
        set: {
          'att.1': 4,
          'env2.a': 7,
          'env2.d': 7,
          'env2.s': 6,
          'env2.r': 6,
        },
        cables: [
          ['j.env2', 'j.att1In'],
          ['j.att1', 'j.osc2In'],
        ],
        listen: 'each note sliding from “oo” to a brighter vowel and relaxing back.',
      },
      {
        title: 'Vibrato: ATT 2 → OSC 1+2',
        module: 'patch',
        why: 'Attenuator 2 carries the LFO (low-frequency oscillator, a slow wave that moves other settings). Patched to both oscillators’ pitch at a low level it gives vibrato, and because Oscillator 2 is synced, the vowel moves with it, as a singer’s does. ATT 2 → OSC 1+2: the LFO to both pitches. 2 at 0.8: about a third of a semitone either way.',
        set: {
          'att.2': 0.8,
          'lfo.rate': 4.9,
          'lfo.shape': 0,
        },
        notes: {
          'lfo.shape': 'a natural vibrato speed and smooth wave.',
        },
        cables: [['j.att2', 'j.osc12In']],
        listen: 'held notes wavering in pitch and colour together.',
      },
      {
        title: 'A sung phrase',
        module: 'amp',
        why: 'The last step shapes the phrasing. The VCF (voltage-controlled filter) takes the edge off the sync, and Envelope 1 on the VCA (voltage-controlled amplifier) makes notes start and stop like a voice.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 7.4,
          'vcf.reso': 0,
          'vcf.keyTrk': true,
          'env1.a': 5.5,
          'env1.d': 5,
          'env1.s': 9,
          'env1.r': 6,
          'porta.time': 1,
          'delay.time': 7.5,
          'delay.repeats': 3.5,
          'delay.mix': 2,
          'od.drive': 1,
        },
        notes: {
          'vcf.keyTrk': 'just trims the top, evenly across the range.',
          'env1.r': 'a soft start and a short, natural tail.',
          'porta.time': 'portamento, a short slide between notes.',
          'delay.mix': 'a quiet echo behind the line.',
        },
        listen: 'phrases that slur and breathe like a wordless singer.',
      },
    ],
    context: {
      'osc.sync':
        'In this sound: what keeps Oscillator 2 at the played pitch. Switch it off and the envelope bends Oscillator 2’s pitch instead of its tone.',
      'osc2.shape':
        'In this sound: mostly sine, which is what makes this sync soft. Towards 2 (sawtooth) it becomes the familiar hard, tearing sync lead.',
      'osc2.tune':
        'In this sound: the vowel. Higher settings put the peak on higher harmonics, from a round "oo" towards a thin "ee".',
      'osc2.range':
        'In this sound: the ±10 OCT setting, so TUNE can take the peak more than an octave above the note.',
      'att.1': 'In this sound: how far the vowel opens at the start of each note.',
      'env2.a': 'In this sound: how slowly the vowel opens.',
      'osc.mix':
        'In this sound: mostly the synced oscillator. More Oscillator 1 adds a plain sine under the voice.',
    },
    tweaks: [
      {
        id: 'osc2.tune',
        try: 'Move between 0.5 and 2',
        hear: 'The vowel moves from a dark, closed sound to a bright, nasal one.',
      },
      {
        id: 'osc2.shape',
        try: 'Turn to 2 (sawtooth)',
        hear: 'The same patch turns into a hard sync lead, which shows how much the sine shape is softening it.',
      },
      {
        id: 'att.1',
        try: 'Raise to 6',
        hear: 'Each note starts with a clear "wow" as the vowel opens wide.',
      },
    ],
  },
  {
    id: 'tone-mod-oboe',
    name: 'Oboe Line',
    ref: 'Thin, nasal reed line with a soft start and a gentle vibrato, close to an oboe',
    artist: 'Classic technique',
    tags: ['wind', 'orchestral', 'acoustic'],
    level: 2,
    blurb: 'A nasal, singing reed line with a soft start and a gentle vibrato.',
    how: 'An oboe’s lowest harmonic is weaker than the ones above it, which gives its thin, nasal tone. The tone mod position of SHAPE can do that on its own. It adds two sawtooths a set distance apart, and when that distance is close to half a cycle the fundamental of one nearly cancels the other’s, while the second and third harmonics come through strongly. WIDTH at 3.9 does it here. A fixed filter with some resonance at about 1.5 kHz, not following the keyboard, acts like the body of the instrument, and a breath of noise and a gentle vibrato finish it.',
    bpm: 84,
    riff: [
      [0, 69, 0.9],
      [1, 71, 0.4],
      [1.5, 72, 1.4],
      [3, 74, 0.9],
      [4, 76, 1.9],
      [6, 74, 0.9],
      [7, 72, 0.9],
      [8, 71, 2.9],
    ],
    steps: [
      {
        title: 'Tone mod with WIDTH at 3.9',
        module: 'osc',
        why: 'Tone mod, the Neutron’s own wave at the far left of SHAPE, adds two sawtooths a set distance apart. With that distance near half a cycle, the fundamental nearly cancels and the upper harmonics lead, which is the thin, nasal tone of an oboe.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 0,
          'osc1.width': 3.9,
          'osc1.range': '8',
        },
        notes: {
          'osc.mix': 'the crossfader fully left, Oscillator 1 alone.',
          'osc1.shape':
            'on the pulse shape the same WIDTH would give a hollow square-like tone instead.',
          'osc1.width':
            'the fundamental is faint and the note sits in its upper harmonics. Lower is fuller, like a clarinet or sax; nearer 5 it thins to an octave-up whistle.',
          'osc1.range': 'normal pitch.',
        },
        listen: 'sweep WIDTH from 0 to 5 and hear the bottom drop out, then return it to 3.9.',
      },
      {
        title: 'A fixed body and a breath',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a fixed body with a peak that does not follow the keys, as on an acoustic instrument. Envelope 2 opens it a little as each note speaks, and a trace of noise adds breath.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 6.9,
          'vcf.reso': 3,
          'vcf.keyTrk': false,
          'vcf.envDepth': 1.5,
          'env2.a': 4.5,
          'env2.d': 6,
          'env2.s': 5,
          'env2.r': 5,
          'mix.noise': 1,
        },
        notes: {
          'vcf.freq': 'the body. Lower gives a darker cor anglais; higher a brighter reed.',
          'vcf.reso': 'resonance, how strongly that body stands out.',
          'vcf.keyTrk': 'key tracking off, so the body stays fixed as the line moves.',
          'vcf.envDepth': 'a small lift as the note starts.',
          'mix.noise': 'the breath. Keep it low or it turns to hiss.',
        },
        listen: 'a nasal reed with a slight breathy edge.',
      },
      {
        title: 'Tongued notes, slurred together',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier) like a tongued reed, and portamento slurs the line.',
        set: {
          'env1.a': 4.8,
          'env1.d': 5,
          'env1.s': 9,
          'env1.r': 4.5,
          'porta.time': 0.8,
          'od.drive': 1,
        },
        notes: {
          'env1.a': 'softens the front of each note.',
          'env1.s': 'held notes stay nearly full.',
          'env1.r': 'phrases stop cleanly.',
          'porta.time': 'portamento, a short slide from one note into the next.',
        },
        listen: 'legato notes joined by a small slur.',
      },
      {
        title: 'Vibrato: ATT 2 → OSC 1+2',
        module: 'patch',
        why: 'Attenuator 2 carries the LFO (low-frequency oscillator, a slow wave that moves other settings). Patched to both oscillators’ pitch it gives a gentle vibrato. ATT 2 → OSC 1+2: the LFO to both pitches. 2 at 0.8: about a third of a semitone. It also nudges WIDTH very slightly, which only adds movement.',
        set: {
          'att.2': 0.8,
          'lfo.rate': 4.85,
          'lfo.shape': 0,
        },
        notes: {
          'lfo.shape': 'about 5 Hz, a smooth, player-like speed.',
        },
        cables: [['j.att2', 'j.osc12In']],
        listen: 'held notes wavering gently. Turn knob 2 to 0 and the line goes straight.',
      },
    ],
    context: {
      'osc1.width':
        'In this sound: how much of the fundamental is cancelled. Lower is fuller and closer to a clarinet or saxophone; nearer 5 it thins to an octave-up whistle.',
      'osc1.shape':
        'In this sound: fully left, the tone mod wave. On the pulse shape the same WIDTH gives a hollow, square-like tone instead.',
      'vcf.freq':
        'In this sound: the body of the instrument, at about 1.5 kHz. Lower gives a darker cor anglais; higher a brighter, more cutting reed.',
      'vcf.reso': 'In this sound: how strongly that body stands out.',
      'vcf.keyTrk':
        'In this sound: off, so the body stays fixed as the line moves, as on an acoustic instrument.',
      'mix.noise': 'In this sound: the breath. Keep it low or it turns to hiss.',
      'att.2':
        'In this sound: vibrato depth. It also nudges WIDTH very slightly, which only adds to the movement.',
    },
    tweaks: [
      {
        id: 'osc1.width',
        try: 'Lower to 2',
        hear: 'The fundamental comes back: a rounder, fuller reed, more like a soprano saxophone.',
      },
      {
        id: 'vcf.freq',
        try: 'Lower to 6',
        hear: 'A darker, more veiled tone, closer to a cor anglais.',
      },
      {
        id: 'att.2',
        try: 'Take it to 0',
        hear: 'A plain, straight tone, the way an oboe sounds in a slow orchestral line.',
      },
    ],
  },
  {
    id: 'gliding-chord-pad',
    name: 'Gliding Chord Pad',
    ref: 'Paraphonic chords with portamento, where each voice slides to its own new note',
    artist: 'Classic technique',
    tags: ['pad', 'ambient', 'drone'],
    level: 2,
    blurb:
      'A slow, warm pad whose two voices slide from one chord to the next, often one up while the other goes down.',
    how: 'On a monophonic synth portamento slides one note. With PARAPHONIC on, each oscillator has its own note, and each slides separately to its next one. Change a two-note chord and one voice can rise while the other falls, crossing the gap in about a second and a half. A monophonic synth can only slide one line. The chords here are played legato, so the envelope never restarts and the pad is one unbroken sound. A slow LFO on the filter keeps the brightness moving, and a long delay fills in behind.',
    bpm: 40,
    riff: [
      [0, 57, 4],
      [0, 64, 4],
      [3.9, 55, 4.1],
      [3.9, 65, 4.1],
      [7.9, 53, 4.1],
      [7.9, 67, 4.1],
      [11.9, 52, 4.1],
      [11.9, 64, 4.1],
    ],
    steps: [
      {
        title: 'Two mellow oscillators, one per note',
        module: 'osc',
        why: 'Two warm oscillators, one per note. With PARAPHONIC on, each oscillator takes one of two held keys, which is what later lets each voice glide on its own path. SHAPE osc 1 2.6, osc 2 2.8 (saw towards triangle).',
        set: {
          'osc.mix': 0,
          'osc1.shape': 2.6,
          'osc2.shape': 2.8,
          'osc1.range': '8',
          'osc2.range': '8',
          'osc.para': true,
        },
        notes: {
          'osc2.shape': 'warm, with some edge left.',
          'osc2.range': 'same octave, equal blend on the crossfader.',
          'osc.para': 'two notes at once, sharing one filter and one envelope.',
        },
        listen: 'hold a two-note chord and hear both notes, one on each oscillator.',
      },
      {
        title: 'A long portamento',
        module: 'glide',
        why: 'Portamento makes pitch slide between notes. In paraphonic mode each oscillator slides separately, so changing a chord can send one voice up and the other down.',
        set: {
          'porta.time': 4,
        },
        notes: {
          'porta.time':
            'about a second and a half to reach each new note. This is the whole idea of the sound. Switch PARAPHONIC off and both voices slide together to the top note.',
        },
        listen:
          'play one chord, then another legato. The voices melt from one into the next, sometimes crossing.',
      },
      {
        title: 'A dark filter that breathes',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) keeps the pad dark, and the LFO (low-frequency oscillator, a slow wave already wired to the cutoff) opens and closes it gently.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 6,
          'vcf.reso': 3,
          'vcf.keyTrk': true,
          'vcf.envDepth': 0,
          'vcf.modDepth': 1.5,
          'lfo.rate': 1.5,
          'lfo.shape': 0,
        },
        notes: {
          'vcf.freq': 'the warmth of the pad. Raise it and the slides are easier to follow.',
          'vcf.envDepth': 'a little edge, cutoff following the keys, and no envelope movement.',
          'vcf.modDepth':
            'how far the LFO moves the cutoff. Keep it low: this is slow movement, not a wobble.',
          'lfo.shape': 'one smooth cycle about every nine seconds.',
        },
        listen: 'the pad slowly brightening and darkening while you hold a chord.',
      },
      {
        title: 'Slow swell and a long echo',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier) into a slow swell, and a long delay keeps old chords sounding under new ones.',
        set: {
          'env1.a': 8,
          'env1.d': 5,
          'env1.s': 10,
          'env1.r': 8.5,
          'delay.time': 9,
          'delay.repeats': 6,
          'delay.mix': 3,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'fades in over most of a second and fades out slowly.',
          'delay.time': 'a long gap between echoes.',
          'delay.repeats': 'high, so each chord’s echoes last into the next.',
          'delay.mix': 'behind the pad.',
        },
        listen: 'chord changes blurring together under a wash of echoes.',
      },
    ],
    context: {
      'porta.time':
        'In this sound: how long each voice takes to reach its new note. It is the whole idea of the sound.',
      'osc.para':
        'In this sound: gives each oscillator its own note, so each glides on its own path. Switch it off and both voices slide together to the top note.',
      'vcf.modDepth':
        'In this sound: how far the slow LFO moves the cutoff. Keep it low: this is breathing, not a wobble.',
      'lfo.rate': 'In this sound: one slow cycle about every nine seconds.',
      'delay.repeats': 'In this sound: high, so the echoes of each chord last into the next.',
      'vcf.freq':
        'In this sound: the warmth of the pad. Raise it and the slides become easier to follow.',
    },
    tweaks: [
      {
        id: 'porta.time',
        try: 'Raise to 6',
        hear: 'The voices take about four seconds to arrive, so you hear the slide more than the chords.',
      },
      {
        id: 'osc.para',
        try: 'Switch off',
        hear: 'Both oscillators play the top note and slide together: a single gliding line.',
      },
      {
        id: 'vcf.reso',
        try: 'Raise to 6',
        hear: 'A vocal, ringing edge follows the filter as it breathes.',
      },
    ],
  },
  {
    id: 'nylon-pluck',
    name: 'Nylon-String Pluck',
    ref: 'A soft, round plucked string that mellows as it rings, like a nylon-string guitar played gently',
    artist: 'Classic technique',
    tags: ['pluck', 'acoustic', 'ambient'],
    level: 1,
    blurb: 'A soft, round plucked string that mellows as it rings, with quiet echoes behind it.',
    how: 'A string plucked at one fifth of its length has no fifth harmonic, because that harmonic has a still point exactly where the finger pulls the string. A pulse wave with a width of one fifth leaves out the same harmonics, so WIDTH works like the point along the string where you pluck. The filter then does what the string does as it rings: Envelope 2 opens it at the pluck and lets it close slowly, so the tone starts bright and softens. The echoes come back a little darker each time.',
    bpm: 96,
    riff: [
      [0, 52, 0.45],
      [0.5, 59, 0.45],
      [1, 64, 0.45],
      [1.5, 67, 0.45],
      [2, 71, 0.9],
      [3, 67, 0.45],
      [3.5, 64, 0.45],
      [4, 57, 0.45],
      [4.5, 64, 0.45],
      [5, 69, 0.45],
      [5.5, 72, 1.4],
    ],
    steps: [
      {
        title: 'A pulse plucked a fifth of the way along',
        module: 'osc',
        why: 'A string plucked a fifth of the way along has no fifth harmonic. A pulse wave with a width of one fifth leaves out the same harmonics, so WIDTH works like the point on the string where you pluck.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 1,
          'osc1.width': 1.7,
          'osc1.range': '8',
        },
        notes: {
          'osc.mix': 'the crossfader fully left, Oscillator 1 alone.',
          'osc1.shape': 'the wave WIDTH acts on.',
          'osc1.width':
            'the pluck point. Towards 0 is near the bridge, thin and bright; at 5 it is mid-string, hollow and soft.',
          'osc1.range': 'normal pitch.',
        },
        listen: 'a bright, nasal held tone. The filter and envelope make it a string next.',
      },
      {
        title: 'Bright at the pluck, softer as it rings',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) does what a string does as it rings: bright at the pluck, softer as it goes. Envelope 2 opens it and lets it close.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 5.2,
          'vcf.reso': 1,
          'vcf.keyTrk': true,
          'vcf.envDepth': 3,
          'env2.a': 0,
          'env2.d': 6.5,
          'env2.s': 0,
          'env2.r': 6.5,
        },
        notes: {
          'vcf.reso': 'a low, soft resting tone.',
          'vcf.keyTrk': 'key tracking keeps high notes as bright as low ones.',
          'vcf.envDepth':
            'opens the filter by more than two octaves. This is how hard the string is plucked; more is a steel-string attack.',
          'env2.r': 'bright at once, mellowing over about half a second.',
        },
        listen: 'a clear pluck at the front of each note, then a rounder tone.',
      },
      {
        title: 'A fading string',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier) so each note fades by itself like a plucked string.',
        set: {
          'env1.a': 0,
          'env1.d': 8,
          'env1.s': 0,
          'env1.r': 7.5,
        },
        notes: {
          'env1.a': 'instant start.',
          'env1.s':
            'about two seconds of ring, even with the key held. This is how long each string rings.',
          'env1.r': 'a little shorter, as if a finger touched the string when you let go.',
        },
        listen: 'each note dying away naturally.',
      },
      {
        title: 'Echoes on the offbeat',
        module: 'fx',
        why: 'The delay is timed to fall between the notes, and each repeat comes back a little darker, as analogue echoes do.',
        set: {
          'delay.time': 9.05,
          'delay.repeats': 4,
          'delay.mix': 2.5,
          'od.drive': 1,
        },
        notes: {
          'delay.time': 'a dotted eighth at 96 bpm, so the echoes land off the beat.',
          'delay.repeats': 'a few repeats.',
          'delay.mix': 'quiet enough to sit in the gaps the phrase leaves for them.',
        },
        listen: 'echoes answering each pluck in the spaces.',
      },
    ],
    context: {
      'osc1.width':
        'In this sound: where the string is plucked. Towards 0 is near the bridge, thin and bright; at 5 it is the middle of the string, hollow and soft.',
      'vcf.envDepth':
        'In this sound: how hard the string is plucked. More is a brighter, steel-string attack.',
      'env2.d': 'In this sound: how quickly the brightness fades from the pluck.',
      'env1.d': 'In this sound: how long each string rings.',
      'delay.mix':
        'In this sound: the level of the echoes. The phrase is written to leave gaps for them.',
    },
    tweaks: [
      {
        id: 'osc1.width',
        try: 'Move between 0.5 and 5',
        hear: 'The pluck moves from near the bridge (thin and wiry) to the middle of the string (hollow and soft).',
      },
      {
        id: 'vcf.envDepth',
        try: 'Raise to 5',
        hear: 'A harder, brighter pluck, closer to a steel-string guitar.',
      },
      {
        id: 'env1.d',
        try: 'Lower to 6.5',
        hear: 'Short, muted notes, like a string damped with the palm.',
      },
    ],
  },
  {
    id: 'lfo-swept-grit-riff',
    name: 'Slow-Swept Distorted Riff',
    ref: 'Heavily distorted low riff whose filter opens and shuts by itself over several bars, the grind of Daft Punk’s "Rock’n Roll"',
    artist: 'Daft Punk',
    tags: ['bass', 'french house', '90s'],
    level: 2,
    blurb:
      'A gritty, heavily distorted low riff whose filter slowly opens and closes by itself over several bars.',
    how: 'A sawtooth and a pulse, a few cents apart, give a thick, rough tone in the bass register. The low-pass filter rests low, and one cable sends the upward-only LFO into FREQ MOD, so a slow triangle lifts the cutoff and lets it fall back about every nine seconds without you touching anything. Heavy overdrive comes after the filter: while the filter is shut the riff is a dark growl, and as it opens the distortion turns it into a harsh buzz.',
    bpm: 125,
    riff: [
      [0, 40, 0.4],
      [0.5, 40, 0.2],
      [0.75, 43, 0.2],
      [1, 45, 0.4],
      [1.5, 40, 0.2],
      [2, 47, 0.2],
      [2.25, 45, 0.2],
      [2.5, 43, 0.4],
      [3, 40, 0.2],
      [3.5, 38, 0.4],
    ],
    steps: [
      {
        title: 'A sawtooth and a pulse together',
        module: 'osc',
        why: 'A sawtooth and a pulse, slightly apart, give a thick, rough bass tone. The slow beating between them makes it fatter than either oscillator alone.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 2,
          'osc1.range': '16',
          'osc1.tune': 0,
          'osc2.shape': 1,
          'osc2.width': 3,
          'osc2.range': '16',
          'osc2.tune': 0.05,
        },
        notes: {
          'osc2.width': 'a buzzy saw and a narrower, nasal pulse.',
          'osc2.range': 'an octave below normal, in the bass register.',
          'osc2.tune': 'about 12 cents sharp, which gives the slow beating.',
          'osc.mix': 'an equal blend on the crossfader.',
        },
        listen: 'hold a low note and hear the slow wobble between the two.',
      },
      {
        title: 'A low filter with a short bite',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) rests low so the riff is dark, with a small bite from Envelope 2 to keep the rhythm clear.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 4.2,
          'vcf.reso': 5,
          'vcf.keyTrk': false,
          'vcf.envDepth': 2.5,
          'env2.a': 0,
          'env2.d': 5,
          'env2.s': 2,
          'env2.r': 3,
        },
        notes: {
          'vcf.freq': 'the darkest point. Raise it and the riff never gets fully muffled.',
          'vcf.reso':
            'resonance puts a peak on the cutoff, which the sweep and overdrive will exaggerate.',
          'vcf.keyTrk': 'the cutoff stays put across the riff.',
          'vcf.envDepth': 'a quick lift at the front of each note.',
        },
        listen: 'a dark, muffled riff with a small click of brightness on each note.',
      },
      {
        title: 'Patch LFO UNI → FREQ MOD',
        module: 'patch',
        why: 'The LFO (low-frequency oscillator, a slow wave that moves other settings) normally swings the cutoff both ways. The upward-only version makes FREQ the floor, so the LFO only ever opens the filter. LFO UNI → FREQ MOD: replaces the normal LFO feed with the one that only rises from zero.',
        set: {
          'vcf.modDepth': 5,
        },
        notes: {
          'vcf.modDepth':
            'up to about two and a half octaves of opening. At 0 the riff stays dark; at 10 it goes from growl to scream every cycle.',
        },
        cables: [['j.lfoUni', 'j.freqMod']],
        listen:
          'the tone brightening and darkening by itself. It is still at the default LFO speed, so it moves quickly for now.',
      },
      {
        title: 'A slow triangle LFO',
        module: 'lfo',
        why: 'Slowing the LFO turns the fast wobble into a sweep over several bars.',
        set: {
          'lfo.shape': 1,
          'lfo.rate': 1.5,
          'lfo.keySync': false,
        },
        notes: {
          'lfo.shape': 'opens and closes at the same speed. A saw would open slowly and snap shut.',
          'lfo.rate': 'about nine seconds per cycle. Around 3 it becomes a wah on every bar.',
          'lfo.keySync': 'the sweep runs free across notes instead of restarting.',
        },
        listen:
          'hold a note. The filter opens over four or five seconds and closes over the same time.',
      },
      {
        title: 'Heavy overdrive and tight notes',
        module: 'fx',
        why: 'Heavy overdrive after the filter makes the sweep change the grit: dark notes growl, bright ones rasp. Envelope 1 on the VCA (voltage-controlled amplifier) keeps the stabs tight.',
        set: {
          'od.drive': 8.5,
          'od.tone': 6.5,
          'od.level': 5,
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 8,
          'env1.r': 2.5,
          'porta.time': 0,
        },
        notes: {
          'od.drive':
            'most of the grit. Turn it down to 2 to hear the plain swept sound underneath.',
          'od.tone': 'right of centre for a harder edge.',
          'od.level': 'down, because heavy drive is loud.',
          'env1.r': 'an instant start and a very short release, so notes stop cleanly.',
          'porta.time': 'no slides; notes step.',
        },
        listen: 'the riff going from a muffled growl to a harsh buzz and back as the sweep moves.',
      },
    ],
    context: {
      'vcf.modDepth':
        'In this sound it sets how far the LFO sweep opens the filter. At 0 the riff stays dark all the time; at 10 it goes from a growl to a scream every cycle.',
      'lfo.rate':
        'The speed of the sweep, about nine seconds per cycle. Around 3 it becomes a steady wah on every bar.',
      'lfo.shape':
        'Triangle opens and closes at the same speed. Sawtooth would open slowly and snap shut.',
      'vcf.freq': 'The darkest point of the sweep. Raise it and the riff never gets fully muffled.',
      'vcf.reso': 'Puts a peak on the sweep. The overdrive makes that peak sound harsher.',
      'od.drive': 'Most of the grit. Turn it down to 2 to hear the plain swept sound underneath.',
      'od.level': 'Turned down to make up for how loud heavy drive is.',
      'osc2.tune':
        'About 12 cents sharp of Oscillator 1. The slow beating is what makes the tone thick.',
      'vcf.envDepth': 'The small bite at the front of each note.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Raise to 3.5',
        hear: 'The sweep speeds up to about one cycle a second and the riff gets a regular wah.',
      },
      {
        id: 'vcf.modDepth',
        try: 'Move between 2 and 9',
        hear: 'From a gentle brightening to a full sweep from growl to scream.',
      },
      {
        id: 'od.drive',
        try: 'Pull back to 2, then return to 8.5',
        hear: 'First a clean, filtered riff, then the same riff torn up. The sweep is much easier to hear with the drive on.',
      },
    ],
  },
  {
    id: 'gliding-echo-lead',
    name: 'Bright Gliding Echo Lead',
    ref: 'Bright, clean lead sliding from note to note with slight vibrato and soft echoes, close to the melody of Kraftwerk’s "Spacelab"',
    artist: 'Kraftwerk',
    tags: ['lead', 'electro', '70s'],
    level: 2,
    blurb:
      'A bright, clean lead that slides from note to note, with a slight vibrato and soft echoes behind it.',
    how: 'Two sawtooths, one a few cents sharp, make a bright, full tone, and the filter stays mostly open and follows the keys. PORTA TIME makes every note slide up or down to the next, so wide jumps become smooth sweeps. A cable sends the LFO, turned down by Attenuator 2, to the pitch of both oscillators for a slight vibrato, and a quiet delay timed to eighth notes adds a sense of space.',
    bpm: 120,
    riff: [
      [0, 69, 1.4],
      [1.5, 76, 0.9],
      [2.5, 74, 0.45],
      [3, 72, 0.9],
      [4, 67, 1.9],
      [6, 72, 0.9],
      [7, 79, 0.9],
    ],
    steps: [
      {
        title: 'Two bright sawtooths',
        module: 'osc',
        why: 'Two sawtooths, one a little sharp, give a bright, full lead that sounds like one thick voice rather than two notes.',
        set: {
          'osc.mix': 0,
          'osc1.shape': 2,
          'osc1.range': '8',
          'osc1.tune': 0,
          'osc2.shape': 2,
          'osc2.range': '8',
          'osc2.tune': 0.04,
        },
        notes: {
          'osc2.range': 'every harmonic, so it is bright and cuts through.',
          'osc2.tune': 'about 10 cents sharp. The slow beating thickens the tone.',
          'osc.mix': 'an equal blend on the crossfader.',
        },
        listen: 'a bright, buzzy lead with a slow shimmer.',
      },
      {
        title: 'An open filter that follows the keys',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) stays mostly open and follows the keys, with a small lift from Envelope 2 at the start of each note.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 7.2,
          'vcf.reso': 2.5,
          'vcf.keyTrk': true,
          'vcf.envDepth': 1.5,
          'env2.a': 0,
          'env2.d': 6,
          'env2.s': 5,
          'env2.r': 5,
        },
        notes: {
          'vcf.freq': 'how bright the lead is. Below about 6 it turns soft and flute-like.',
          'vcf.reso': 'resonance, a little edge at the cutoff.',
          'vcf.keyTrk': 'key tracking keeps the high notes as bright as the low ones.',
          'vcf.envDepth': 'a slightly brighter start that settles in about a third of a second.',
        },
        listen: 'each note starting a touch brighter than it holds.',
      },
      {
        title: 'Slide between every note',
        module: 'glide',
        why: 'Portamento is the main character of this lead: every note slides to the next.',
        set: {
          'porta.time': 1.5,
        },
        notes: {
          'porta.time':
            'about a quarter of a second to reach each new note. At 0 notes step; above about 3 every note is a long, slow swoop.',
        },
        listen: 'the jumps in the riff sweeping up or down instead of stepping.',
      },
      {
        title: 'Patch ATT 2 → OSC 1+2 for vibrato',
        module: 'patch',
        why: 'Attenuator 2 already carries the LFO (low-frequency oscillator, a slow wave that moves other settings). This cable sends it to both oscillators’ pitch for a slight vibrato. ATT 2 → OSC 1+2: the LFO to both pitches. The pulse-width feed does nothing here, as sawtooths have no pulse width. 2 at 0.8: about a third of a semitone. Even 2 gives a wide, wobbly pitch.',
        set: {
          'att.2': 0.8,
          'lfo.rate': 4.9,
          'lfo.shape': 0,
          'lfo.keySync': false,
        },
        notes: {
          'lfo.keySync': 'a smooth vibrato of about 5.5 Hz, free-running.',
        },
        cables: [['j.att2', 'j.osc12In']],
        listen: 'held notes wavering gently.',
      },
      {
        title: 'Loudness and a quiet echo',
        module: 'fx',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier), and a timed echo adds space behind the lead.',
        set: {
          'env1.a': 1,
          'env1.d': 5,
          'env1.s': 10,
          'env1.r': 5.5,
          'delay.time': 7.1,
          'delay.repeats': 3.5,
          'delay.mix': 2.5,
          'od.drive': 0.5,
        },
        notes: {
          'env1.r': 'full level straight away, and a brief fade into the next slide.',
          'delay.time': 'an eighth note at 120 bpm.',
          'delay.mix': 'a few quiet echoes that add space without extra notes.',
          'od.drive': 'nearly clean.',
        },
        listen: 'echoes sitting in time behind the lead without blurring it.',
      },
    ],
    context: {
      'porta.time':
        'In this sound the glide is the main character. At 0 the notes step; above about 3 every note is a long, slow swoop.',
      'att.2':
        'The vibrato depth, through the cable to OSC 1+2. Even 2 gives a wide, wobbly pitch; keep it small.',
      'lfo.rate': 'The vibrato speed, about 5.5 Hz.',
      'vcf.freq': 'How bright the lead is. Below about 6 it turns soft and flute-like.',
      'vcf.keyTrk': 'Keeps the high notes of the riff as bright as the low ones.',
      'osc2.tune':
        'About 10 cents sharp. The slow beating between the two sawtooths thickens the tone.',
      'delay.mix': 'How loud the echoes are. Kept low so they add space rather than extra notes.',
      'delay.time': '250 ms, an eighth note at 120 bpm.',
      'env1.r': 'About 140 ms, so each note fades briefly into the next slide.',
    },
    tweaks: [
      {
        id: 'porta.time',
        try: 'Move between 0 and 3',
        hear: 'From plain stepped notes to long sweeps where the pitch is still moving when the next note starts.',
      },
      {
        id: 'delay.mix',
        try: 'Raise to 5 with REPEATS at 6',
        hear: 'The echoes become a trail of notes behind the lead and the sound feels much further away.',
      },
      {
        id: 'osc2.range',
        try: 'Set Oscillator 2 to 16’',
        hear: 'An octave below joins the lead and it becomes fuller and more organ-like.',
      },
    ],
  },
  {
    id: 'env-sync-yelp-glide-lead',
    name: 'Gliding Sync Yelp Lead',
    ref: 'A high, rubbery lead that slides and yelps "yow" on each note, as Bernie Worrell’s Moog does on Parliament’s "Bop Gun"',
    artist: 'Bernie Worrell',
    tags: ['lead', 'p-funk', 'funk', '70s'],
    level: 3,
    blurb:
      'A high, rubbery funk lead that slides between notes and gives a squelchy "yow" at the start of each one.',
    how: 'P-Funk synth leads slide, squeal and bend like a voice clowning around. Here Oscillator 2 is hard-synced to Oscillator 1, so its pitch knob changes the tone instead of the pitch. Envelope 2 is patched through Attenuator 1 into Oscillator 2’s pitch, so at the start of each note the synced tone jumps up and then falls back as the envelope decays: a "yow" that sounds like a vowel changing. The same envelope opens a resonant filter, and PORTA TIME slides every note into the next.',
    bpm: 104,
    riff: [
      [0, 72, 0.4],
      [0.5, 79, 0.9],
      [1.75, 77, 0.2],
      [2, 75, 0.4],
      [2.5, 72, 0.9],
      [3.5, 84, 0.4],
      [4, 79, 1.4],
      [6, 75, 0.4],
      [6.5, 77, 0.4],
      [7, 72, 0.8],
    ],
    steps: [
      {
        title: 'Two sawtooths with OSC SYNC on',
        module: 'osc',
        why: 'OSC SYNC (hard sync) makes Oscillator 2 restart on every cycle of Oscillator 1, so it plays Oscillator 1’s pitch and its TUNE knob changes the tone instead of the note.',
        set: {
          'osc.mix': 2,
          'osc1.shape': 2,
          'osc1.range': '8',
          'osc1.tune': 0,
          'osc2.shape': 2,
          'osc2.range': '8',
          'osc2.tune': 1.2,
          'osc.sync': true,
        },
        notes: {
          'osc2.range': 'sawtooths give the strongest sync edge.',
          'osc2.tune':
            'with sync on, a brighter, slightly hollow tone rather than a different note. Higher is more nasal.',
          'osc.sync': 'switch it off and Oscillator 2 plays a separate, clashing note.',
          'osc.mix':
            'the crossfader leans towards the synced oscillator, so it does most of the talking.',
        },
        listen: 'a bright, nasal lead at the pitch you play.',
      },
      {
        title: 'A resonant filter that opens on each note',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) gets a resonant squelch from Envelope 2 on every note.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 6.8,
          'vcf.reso': 4.5,
          'vcf.keyTrk': true,
          'vcf.envDepth': 2.5,
          'env2.a': 0,
          'env2.d': 6,
          'env2.s': 2.5,
          'env2.r': 5,
        },
        notes: {
          'vcf.freq': 'the resting tone.',
          'vcf.reso': 'resonance gives the filter movement its squelch.',
          'vcf.keyTrk': 'key tracking keeps high notes as bright as low ones.',
          'vcf.envDepth': 'opens by about two octaves and falls back over a third of a second.',
        },
        listen: 'a “wow” of brightness at the start of each note.',
      },
      {
        title: 'Patch ENV 2 → ATT1 IN and ATT 1 → OSC 2',
        module: 'patch',
        why: 'The patch bay adds the yelp. Envelope 2 goes to Oscillator 2’s pitch, and because sync is on, that sweeps the tone rather than the note. ENV 2 → ATT1 IN: Envelope 2 replaces Attenuator 1’s usual input. ATT 1 → OSC 2: adds it to Oscillator 2’s pitch. 1 at 5: about an octave of lift at the start of each note, falling back as Envelope 2 decays. This is the size of the “yow”.',
        set: {
          'att.1': 5,
        },
        cables: [
          ['j.env2', 'j.att1In'],
          ['j.att1', 'j.osc2In'],
        ],
        listen:
          'a vowel-like “yow” on every note. Envelope 2 drives both this and the filter, so both move together.',
      },
      {
        title: 'Slides between notes',
        module: 'glide',
        why: 'Portamento slides every note into the next, which makes the line playful and voice-like.',
        set: {
          'porta.time': 1.6,
        },
        notes: {
          'porta.time':
            'about a quarter of a second per slide. The riff has wide jumps, so this is easy to hear.',
        },
        listen: 'rubbery slides up and down between notes, each ending in a “yow”.',
      },
      {
        title: 'Loudness, grit and a short echo',
        module: 'fx',
        why: 'Envelope 1 sets loudness through the VCA (voltage-controlled amplifier). The overdrive fattens the synced tone, and a short echo adds a little room. Envelope 1 A 0.5 (near 0 ms), D 360 ms, S 80%, R 63 ms.',
        set: {
          'env1.a': 0.5,
          'env1.d': 6,
          'env1.s': 8,
          'env1.r': 4.5,
          'od.drive': 3,
          'od.tone': 5.5,
          'od.level': 7.5,
          'delay.time': 6,
          'delay.repeats': 3,
          'delay.mix': 1.5,
        },
        notes: {
          'env1.r': 'an instant start, held notes stay loud, and a quick stop.',
          'od.level': 'some grit, slightly bright.',
          'delay.mix': 'a short, quiet echo.',
        },
        listen: 'a fuller, slightly gritty lead with a small room behind it.',
      },
    ],
    context: {
      'att.1':
        'In this sound this is the size of the "yow": how far Envelope 2 pushes the synced Oscillator 2 up at the start of each note. At 5 it is about an octave.',
      'osc.sync':
        'Makes Oscillator 2 follow Oscillator 1’s pitch, so the envelope on Oscillator 2 changes the tone rather than the note. Turn it off and each note starts with a pitch jump on Oscillator 2 instead.',
      'osc2.tune': 'The resting tone of the synced oscillator. Higher is more nasal and cutting.',
      'env2.d':
        'The length of the "yow" and of the filter’s squelch, because Envelope 2 drives both.',
      'vcf.reso': 'The squelch in the filter movement.',
      'vcf.envDepth': 'How far the filter opens with each note. It does not change the sync sweep.',
      'porta.time': 'The slide between notes. The riff has wide jumps, so this is easy to hear.',
      'osc.mix': 'The balance between the plain sawtooth and the synced one.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Move between 2 and 8',
        hear: 'From a slight vowel change at the start of each note to a loud, tearing yelp.',
      },
      {
        id: 'env2.d',
        try: 'Lengthen to 7',
        hear: 'The "yow" slows to a drawn-out "yaaow", and held notes keep changing after they start.',
      },
      {
        id: 'porta.time',
        try: 'Raise to 3',
        hear: 'Long, lazy slides, so the line starts to sound like a slide whistle.',
      },
    ],
  },
  {
    id: 'lfo-pulsed-echo-drone',
    name: 'Dark Self-Pulsing Echo Drone',
    ref: 'Eno’s "In Dark Trees" in small: a low, dark tone that pulses by itself with echoes falling between the beats',
    artist: 'Brian Eno',
    tags: ['drone', 'ambient', 'art rock', '70s'],
    level: 3,
    blurb:
      'A low, dark tone that pulses by itself in a steady rhythm, with echoes falling between the pulses.',
    how: '"In Dark Trees" is a slow, dark piece built on a steady mechanical pulse and deep, echoing tones. Here the keyboard no longer starts the loudness envelope: the square LFO is patched into E.GATE 1, so Envelope 1 fires four times a second on its own and the drone pulses whatever you play. The keys still set the pitch and still trigger Envelope 2, which slowly opens the filter while a note is held. A delay timed to a dotted eighth puts echoes in the gaps, and the sample-and-hold shifts the brightness at random every second or so.',
    bpm: 120,
    riff: [
      [0, 50, 7.5],
      [8, 48, 7.5],
      [16, 53, 3.5],
      [20, 50, 3.5],
    ],
    steps: [
      {
        title: 'A low sawtooth and a pulse below it',
        module: 'osc',
        why: 'A low sawtooth with a pulse an octave below gives a dark, heavy drone. A slight detune makes the two beat slowly.',
        set: {
          'osc.mix': -1,
          'osc1.shape': 2,
          'osc1.range': '16',
          'osc1.tune': 0,
          'osc2.shape': 1,
          'osc2.width': 3,
          'osc2.range': '32',
          'osc2.tune': 0.03,
        },
        notes: {
          'osc2.shape': 'the upper voice, an octave below normal.',
          'osc2.range': 'a narrow pulse an octave lower still.',
          'osc2.tune': 'very slightly sharp, for the slow beat.',
          'osc.mix': 'the crossfader keeps the saw on top.',
        },
        listen: 'a deep, buzzing low note with a slow pulse in its tone.',
      },
      {
        title: 'A dark filter that opens slowly on each held note',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) rests dark, and Envelope 2 opens it slowly while a key is held.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 5.5,
          'vcf.reso': 4,
          'vcf.keyTrk': false,
          'vcf.envDepth': 3,
          'env2.a': 8.5,
          'env2.d': 8,
          'env2.s': 6,
          'env2.r': 8,
        },
        notes: {
          'vcf.reso': 'dull, with a slight peak.',
          'vcf.keyTrk': 'the cutoff stays put.',
          'vcf.envDepth': 'how much brighter the tone gets while a key is held.',
          'env2.r': 'opens over about a second and a half and closes after you let go.',
        },
        listen: 'hold a note and hear it slowly open up.',
      },
      {
        title: 'Short, plucked loudness',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier) into a short thump. For now it still fires only when you press a key.',
        set: {
          'env1.a': 0,
          'env1.d': 6,
          'env1.s': 0,
          'env1.r': 4,
        },
        notes: {
          'env1.a': 'instant start.',
          'env1.s':
            'gone in about a third of a second. Longer decays blur the pulses into a throbbing tone later.',
          'env1.r': 'a short tail.',
        },
        listen: 'one thump per key press.',
      },
      {
        title: 'Patch LFO → E.GATE 1',
        module: 'patch',
        why: 'The patch bay lets the LFO (low-frequency oscillator) fire Envelope 1 instead of the keyboard, so the drone pulses by itself. LFO → E.GATE 1: replaces the keyboard gate for Envelope 1.',
        set: {
          'lfo.shape': 3,
          'lfo.rate': 4.6,
          'lfo.keySync': true,
        },
        notes: {
          'lfo.shape': 'high for half of each cycle, giving one clean trigger per cycle.',
          'lfo.rate': 'about four pulses a second, eighth notes at 120 bpm.',
          'lfo.keySync': 'restarts the LFO on each new note, so the pulse lines up with it.',
        },
        cables: [['j.lfo', 'j.gate1']],
        listen:
          'a steady pulse that carries on after you let go, while the filter closes because Envelope 2 still follows the keys.',
      },
      {
        title: 'Patch S&H → FREQ MOD',
        module: 'patch',
        why: 'The S&H (sample and hold) takes a new random value about once a second and nudges the filter with it, so groups of pulses vary in brightness. S&H → FREQ MOD: replaces the LFO at the cutoff input.',
        set: {
          'vcf.modDepth': 1.5,
          'sh.rate': 3,
          'sh.glide': 4,
        },
        notes: {
          'vcf.modDepth': 'keeps the random shifts small.',
          'sh.rate': 'a new value about every second.',
          'sh.glide': 'softens the steps slightly.',
        },
        cables: [['j.sh', 'j.freqMod']],
        listen: 'some runs of pulses a bit brighter or darker than others.',
      },
      {
        title: 'Dotted-eighth echoes',
        module: 'fx',
        why: 'A delay timed to a dotted eighth puts echoes between the pulses, and a little overdrive thickens the low end.',
        set: {
          'delay.time': 8.35,
          'delay.repeats': 5.5,
          'delay.mix': 4,
          'od.drive': 3,
          'od.tone': 4.5,
          'od.level': 8.5,
        },
        notes: {
          'delay.time':
            'a dotted eighth at 120 bpm, so each echo falls halfway between two pulses.',
          'delay.repeats':
            'several echoes, each duller than the last. Above about 8 they build into a wash.',
          'delay.mix': 'the echoes are clearly heard.',
          'od.level': 'warm grit, slightly dark.',
        },
        listen: 'a pulse with a skipping echo rhythm woven between the hits.',
      },
    ],
    context: {
      'lfo.rate':
        'In this sound this is the speed of the pulse, because the LFO fires Envelope 1. At 4.6 it is eighth notes at 120 bpm.',
      'lfo.shape':
        'Square gives one clean trigger per cycle. Other shapes still cross the gate threshold, but less of each cycle is high.',
      'lfo.keySync': 'Lines the pulse up with the start of each note.',
      'env1.d': 'The length of each pulse. Longer decays blur the pulses into a throbbing tone.',
      'env2.a': 'How slowly the filter opens after you press a key.',
      'vcf.envDepth': 'How much brighter the pulses get while a key is held.',
      'vcf.modDepth': 'How far the sample-and-hold shifts the brightness at random.',
      'delay.time': '375 ms, so each echo falls halfway between two pulses.',
      'delay.repeats':
        'How many echoes follow each pulse. Above about 8 they build into a steady wash.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Lower to 3.8',
        hear: 'The pulse slows to under two a second and the echoes become a separate rhythm between them.',
      },
      {
        id: 'env1.d',
        try: 'Lengthen to 7',
        hear: 'Each pulse rings on into the next and the rhythm turns into a slow throb.',
      },
      {
        id: 'delay.repeats',
        try: 'Raise to 8',
        hear: 'The echoes stack up into a dark, churning bed under the pulse.',
      },
    ],
  },
  {
    id: 'volume-swell-steel-lead',
    name: 'Swelling Steel-Guitar-Style Lead',
    ref: 'A warm, slow lead that swells into each note and slides on into long echoes, the way a pedal steel is played',
    artist: 'Ambient Americana',
    tags: ['lead', 'ambient', 'americana', '10s'],
    level: 2,
    blurb:
      'A warm, slow lead in which every note fades in, slides to the next and trails off into long echoes.',
    how: 'A pedal steel guitar is often played with a volume pedal, so notes swell in without an attack, and bent up or down into pitch. This patch borrows those two habits. A slow attack on Envelope 1 does the job of the volume pedal, PORTA TIME makes each note slide from the last, and a slight vibrato keeps the held notes alive. A long delay with plenty of repeats washes the notes into one another.',
    bpm: 66,
    riff: [
      [0, 62, 1.6],
      [2, 66, 0.8],
      [3, 67, 2.6],
      [6, 71, 1.2],
      [7.5, 69, 2.2],
      [10, 64, 1.6],
      [12, 62, 3.5],
    ],
    steps: [
      {
        title: 'A warm blend of sawtooth and triangle',
        module: 'osc',
        why: 'A warm blend of saw and triangle gives a tone with some edge but no buzz, like a steel guitar through a clean amplifier. SHAPE osc 1 2.6 (saw towards triangle).',
        set: {
          'osc.mix': 0,
          'osc1.shape': 2.6,
          'osc1.range': '8',
          'osc1.tune': 0,
          'osc2.shape': 3,
          'osc2.range': '8',
          'osc2.tune': 0.03,
        },
        notes: {
          'osc1.shape': 'some edge. Towards saw is brighter, more like an overdriven steel.',
          'osc2.tune': 'a triangle a few cents sharp, for slow beating.',
          'osc2.range': 'same octave, equal blend on the crossfader.',
        },
        listen: 'a warm, slightly shimmering tone.',
      },
      {
        title: 'A soft filter that follows the keys',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) softens the top and follows the keys. Brightness stays fixed within each note; only loudness will move.',
        set: {
          'vcf.mode': 'lp',
          'vcf.freq': 6.8,
          'vcf.reso': 2,
          'vcf.keyTrk': true,
          'vcf.envDepth': 0,
        },
        notes: {
          'vcf.freq': 'how warm or bright the tone is.',
          'vcf.reso': 'resonance, a small edge at the cutoff.',
          'vcf.keyTrk': 'key tracking keeps higher notes from going dull.',
          'vcf.envDepth': 'no envelope moves the cutoff.',
        },
        listen: 'a softer, rounder tone than before.',
      },
      {
        title: 'The volume-pedal swell',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier). A slow attack does the job of a steel player’s volume pedal: notes rise out of nothing with no pick sound.',
        set: {
          'env1.a': 7.6,
          'env1.d': 7,
          'env1.s': 10,
          'env1.r': 8,
        },
        notes: {
          'env1.a': 'about half a second to swell in. At 5 it starts more like a plucked string.',
          'env1.s': 'full level held.',
          'env1.r': 'about a second of fade after you let go.',
        },
        listen: 'each note rising gently into place.',
      },
      {
        title: 'Bends between notes',
        module: 'glide',
        why: 'Portamento bends each note in from the last. Because the swell is slow, the slide happens while the note is still quiet, like a steel bar sliding into place.',
        set: {
          'porta.time': 2,
        },
        notes: {
          'porta.time':
            'about 0.4 seconds per slide. At 0 notes step; above 3 the slides sound seasick.',
        },
        listen: 'notes arriving in pitch as they get louder.',
      },
      {
        title: 'Patch ATT 2 → OSC 1+2 for a slight vibrato',
        module: 'patch',
        why: 'Attenuator 2 already carries the LFO (low-frequency oscillator, a slow wave that moves other settings). This cable adds it to both oscillators’ pitch for a slow hand vibrato. ATT 2 → OSC 1+2: the LFO to both pitches. The pulse-width feed does nothing, as neither oscillator is on a pulse shape. 2 at 0.7: about a quarter of a semitone. Above about 1.5 it sounds out of tune.',
        set: {
          'att.2': 0.7,
          'lfo.rate': 4.6,
          'lfo.shape': 0,
          'lfo.keySync': false,
        },
        notes: {
          'lfo.keySync': 'about 4 Hz, smooth and free-running.',
        },
        cables: [['j.att2', 'j.osc12In']],
        listen: 'held notes wavering slowly.',
      },
      {
        title: 'Long, washed echoes',
        module: 'fx',
        why: 'A long delay with plenty of repeats washes the notes into one another, and a little overdrive warms the tone.',
        set: {
          'delay.time': 9,
          'delay.repeats': 6.5,
          'delay.mix': 4.5,
          'od.drive': 1.5,
          'od.tone': 4,
          'od.level': 8,
        },
        notes: {
          'delay.time': 'a long gap between echoes.',
          'delay.repeats':
            'each note keeps coming back for several seconds. Above about 9 they stop dying away.',
          'delay.mix': 'echoes nearly level with the dry note.',
          'od.level': 'gentle warmth, slightly dark.',
        },
        listen: 'old notes sinking behind new ones, each repeat a little duller.',
      },
    ],
    context: {
      'env1.a':
        'In this sound this is the volume pedal. At 7.6 each note takes about half a second to swell in; at 5 it starts more like a plucked string.',
      'porta.time':
        'The bend into each note. At 0 the notes step; above 3 the slides are slow enough to sound seasick.',
      'att.2': 'The vibrato depth. Keep it small: above about 1.5 it sounds out of tune.',
      'lfo.rate': 'The vibrato speed, about 4 Hz.',
      'delay.repeats': 'How long the echoes last. Above about 9 they stop dying away.',
      'delay.mix': 'How loud the echoes are against the dry note.',
      'vcf.freq': 'How warm or bright the tone is.',
      'osc1.shape':
        'Between sawtooth and triangle. Towards sawtooth is brighter and more like an overdriven steel.',
    },
    tweaks: [
      {
        id: 'env1.a',
        try: 'Move between 5 and 8.5',
        hear: 'From a plucked note with a soft front to a slow swell that barely arrives before the next note.',
      },
      {
        id: 'porta.time',
        try: 'Raise to 3',
        hear: 'Each note bends in from further away, closer to a slow steel-guitar slide.',
      },
      {
        id: 'delay.repeats',
        try: 'Raise to 8.5',
        hear: 'The echoes pile up into a sustained chord under the melody.',
      },
    ],
  },
  {
    id: 'fm-ballad-epiano',
    name: 'Bell-Tine Electric Piano',
    ref: 'A glassy electric piano with a bell-like strike that mellows into a round tone, the DX7 sound of 1980s ballads',
    artist: '1980s FM electric piano',
    tags: ['keys', 'ballad', '80s'],
    level: 3,
    blurb:
      'A glassy electric piano with a bright, bell-like strike that mellows into a soft, round tone.',
    how: 'This is FM (frequency modulation) on an analogue synth. Oscillator 2 is never heard: its output goes through Attenuator 1 into Oscillator 1’s pitch input and bends it at audio rate, which adds bright, bell-like overtones. A second cable puts Envelope 2 on ATT1 CV, so the amount of FM, and with it the brightness, falls away after each strike, like a struck tine.',
    bpm: 76,
    riff: [
      [0, 64, 1],
      [1, 67, 1],
      [2, 71, 1.5],
      [3.5, 69, 0.5],
      [4, 67, 2],
    ],
    steps: [
      {
        title: 'Two sines',
        module: 'osc',
        why: 'Both oscillators are sines. Oscillator 1 is heard; Oscillator 2 will only modulate it, so OSC MIX stays fully left.',
        set: {
          'osc1.shape': 4,
          'osc2.shape': 4,
          'osc.mix': -5,
          'vcf.freq': 9,
        },
        notes: {
          'osc2.shape': 'pure sines.',
          'osc.mix': 'only Oscillator 1 is heard.',
          'vcf.freq': 'the filter wide open; the FM does the brightness.',
        },
        listen: 'a plain, pure tone.',
      },
      {
        title: 'Patch OSC 2 → ATT1 IN, ATT 1 → OSC 1',
        module: 'patch',
        why: 'Oscillator 2 at the same pitch modulates Oscillator 1’s pitch at audio rate through Attenuator 1. The result is a tone full of harmonics: the bright tine. OSC 2 out → ATT1 IN: Oscillator 2 into Attenuator 1. ATT 1 out → OSC 1: the attenuated audio bends Oscillator 1.',
        set: {
          'att.1': 5.5,
        },
        notes: {
          'att.1': 'the FM depth. More is brighter and harsher.',
        },
        cables: [
          ['j.osc2', 'j.att1In'],
          ['j.att1', 'j.osc1In'],
        ],
        listen: 'a bright, bell-like buzz on every note.',
      },
      {
        title: 'Patch ENV 2 → ATT1 CV',
        module: 'patch',
        why: 'ATT1 CV sets Attenuator 1’s level. With Envelope 2 there, the FM is strongest at the strike and fades, so each note is bright, then mellow. ENV 2 → ATT1 CV: the envelope controls the FM depth. Env 2 A 0 (1 ms), Env 2 D 6 (360 ms), Env 2 S 1.5, Env 2 R 6 (220 ms): a fast fall over about a third of a second to a little brightness.',
        set: {
          'env2.a': 0,
          'env2.d': 6,
          'env2.s': 1.5,
          'env2.r': 6,
        },
        cables: [['j.env2', 'j.att1Cv']],
        listen: 'a bright "ding" that softens into a round tone.',
      },
      {
        title: 'A piano’s decay',
        module: 'amp',
        why: 'Envelope 1 shapes loudness through the VCA (voltage-controlled amplifier).',
        set: {
          'env1.a': 0,
          'env1.d': 8.5,
          'env1.s': 3,
          'env1.r': 7,
          'delay.time': 7,
          'delay.repeats': 3,
          'delay.mix': 2,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'a long fade and a soft release.',
          'delay.mix': 'a faint echo for space.',
        },
        listen: 'notes that ring and fade like a real electric piano.',
      },
    ],
    context: {
      'att.1': 'How much Oscillator 2 bends Oscillator 1: the FM depth.',
      'env2.d': 'How quickly the strike mellows.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Raise to 7',
        hear: 'A harder, more metallic strike.',
      },
      {
        id: 'env2.d',
        try: 'Lengthen to 7.5',
        hear: 'The bell lingers longer before mellowing.',
      },
    ],
  },
  {
    id: 'twin-guitar-harmony',
    name: 'Twin Lead Harmony',
    ref: 'Two driven lead voices playing one line a third apart, a synth take on 1970s twin-guitar harmony',
    artist: '1970s hard rock',
    tags: ['lead', 'rock', '70s'],
    level: 2,
    blurb:
      'Two driven lead voices playing the same line a third apart, like a twin-guitar harmony.',
    how: 'With PARAPHONIC on, holding two keys gives each oscillator its own note, so the Neutron plays the twin-guitar harmonies of 70s rock. Both are sawtooths through the overdrive, with a mid-range filter and a slight echo.',
    bpm: 120,
    riff: [
      [0, 64, 0.5],
      [0, 67, 0.5],
      [0.5, 66, 0.5],
      [0.5, 69, 0.5],
      [1, 67, 1],
      [1, 71, 1],
      [2, 69, 0.5],
      [2, 72, 0.5],
      [2.5, 67, 0.5],
      [2.5, 71, 0.5],
      [3, 64, 1],
      [3, 67, 1],
    ],
    steps: [
      {
        title: 'Two guitars',
        module: 'osc',
        why: 'Both oscillators are sawtooths, and PARAPHONIC lets them take a note each.',
        set: {
          'osc1.shape': 2,
          'osc2.shape': 2,
          'osc.mix': 0,
          'osc.para': true,
        },
        notes: {
          'osc2.shape': 'bright.',
          'osc.mix': 'both equally loud.',
          'osc.para': 'two keys, two notes.',
        },
        listen: 'a harmony when two keys are held.',
      },
      {
        title: 'Amp tone',
        module: 'filter',
        why: 'A mid VCF (voltage-controlled filter) and the overdrive give a guitar-amp tone. DRIVE 6, overdrive TONE 6, overdrive LEVEL 7.',
        set: {
          'vcf.freq': 6.5,
          'vcf.reso': 2,
          'od.drive': 6,
          'od.tone': 6,
          'od.level': 7,
        },
        notes: {
          'vcf.freq': 'mid.',
          'vcf.reso': 'a slight honk.',
          'od.level': 'crunchy.',
        },
        listen: 'a driven guitar tone.',
      },
      {
        title: 'Sustain and echo',
        module: 'amp',
        why: 'Long sustain and a slapback echo.',
        set: {
          'env1.a': 0.5,
          'env1.d': 7,
          'env1.s': 8,
          'env1.r': 5,
          'delay.time': 6,
          'delay.repeats': 2,
          'delay.mix': 2.5,
        },
        notes: {
          'env1.r': 'sustaining.',
          'delay.mix': 'a short echo.',
        },
        listen: 'a soaring harmony line.',
      },
    ],
    context: {
      'osc.para': 'On: each held key gets its own oscillator.',
    },
    tweaks: [
      {
        id: 'od.drive',
        try: 'Raise to 9',
        hear: 'A heavier, metal tone.',
      },
      {
        id: 'osc.para',
        try: 'Switch off',
        hear: 'A single lead; only the last key held sounds.',
      },
    ],
  },
  {
    id: 'perotin-organum',
    name: 'Medieval Organum',
    ref: 'Two soft, chant-like voices: a long held drone and a melody moving above it, as in medieval organum',
    artist: 'Medieval organum',
    tags: ['pad', 'medieval', 'choral'],
    level: 2,
    blurb: 'Two soft, chant-like voices: a long held drone and a melody moving above it.',
    how: 'Organum is early polyphony: one voice holds long notes while another sings above. PARAPHONIC gives each oscillator its own key, so a held low note and a moving upper line are two voices. A dark band-pass filter and slow envelopes make it vocal.',
    bpm: 50,
    riff: [
      [0, 50, 8],
      [0, 62, 2],
      [2, 64, 1],
      [3, 65, 1],
      [4, 64, 2],
      [6, 62, 2],
    ],
    steps: [
      {
        title: 'Two voices',
        module: 'osc',
        why: 'Both oscillators are triangle–saw blends, soft but rich enough to sound vocal. Osc 1 SHAPE 2.5 (saw–triangle blend), Osc 2 SHAPE 2.5 (saw–triangle blend).',
        set: {
          'osc1.shape': 2.5,
          'osc2.shape': 2.5,
          'osc.mix': 0,
          'osc.para': true,
        },
        notes: {
          'osc2.shape': 'between saw and triangle.',
          'osc.mix': 'equal.',
          'osc.para': 'one voice per key.',
        },
        listen: 'two soft voices.',
      },
      {
        title: 'A vowel',
        module: 'filter',
        why: 'A band-pass filter keeps a band around the cutoff, like a vowel.',
        set: {
          'vcf.mode': 'bp',
          'vcf.freq': 6.2,
          'vcf.reso': 3,
        },
        notes: {
          'vcf.freq': 'an "oh" vowel.',
          'vcf.reso': 'a gentle formant.',
        },
        listen: 'a hushed, sung "oh".',
      },
      {
        title: 'Slow breaths',
        module: 'amp',
        why: 'Slow attack and release, and a cathedral echo.',
        set: {
          'env1.a': 7,
          'env1.d': 8,
          'env1.s': 10,
          'env1.r': 8,
          'out.volume': 9,
          'delay.time': 9,
          'delay.repeats': 5,
          'delay.mix': 3,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'fades in over about a second.',
          'out.volume': 'the narrow band-pass costs level, so the output goes up.',
          'delay.mix': 'long, soft echoes.',
        },
        listen: 'voices filling a stone space.',
      },
    ],
    context: {
      'osc.para': 'Gives the drone and the melody a voice each.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Raise to 7',
        hear: 'An "ah" vowel instead of "oh".',
      },
      {
        id: 'delay.repeats',
        try: 'Raise to 7',
        hear: 'A huge, ringing cathedral.',
      },
    ],
  },
  {
    id: 'geiger-counter-clicks',
    name: 'Geiger Counter',
    ref: 'Random dry clicks that bunch together and thin out, the crackle of a Geiger counter',
    artist: 'Sound effects',
    tags: ['fx', 'electronic', 'sound design', '70s'],
    level: 3,
    blurb:
      'Dry, random clicks that come in bursts and gaps, like a Geiger counter near something hot.',
    how: 'A Geiger counter clicks at random. The S&H (sample and hold) takes random readings of noise, and its output goes into E.GATE 1: whenever a reading is high enough it fires Envelope 1, so clicks fall at random. S&H RATE sets how often it rolls the dice.',
    bpm: 60,
    loop: false,
    riff: [[0, 72, 6]],
    steps: [
      {
        title: 'A click',
        module: 'osc',
        why: 'Noise through a high-pass filter is a dry tick.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 1,
          'mix.noise': 9,
          'vcf.mode': 'hp',
          'vcf.freq': 7.5,
        },
        notes: {
          'osc1.shape': 'a pulse wave, quietly underneath.',
          'mix.noise': 'mostly noise.',
          'vcf.freq': 'only the crackle.',
        },
        listen: 'a hiss.',
      },
      {
        title: 'Tiny envelope',
        module: 'amp',
        why: 'Envelope 1 makes a click a few milliseconds long.',
        set: {
          'env1.a': 0,
          'env1.d': 3,
          'env1.s': 0,
          'env1.r': 2,
          'out.volume': 10,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'a click.',
          'out.volume': 'clicks are tiny, so the output goes up to full.',
        },
        listen: 'a click when you press a key.',
      },
      {
        title: 'Patch S&H → E.GATE 1',
        module: 'patch',
        why: 'The S&H output replaces the keyboard as Envelope 1’s trigger. Random readings above the threshold fire it, the rest do not. S&H → E.GATE 1: random readings fire the clicks.',
        set: {
          'sh.rate': 8.5,
          'sh.glide': 0,
        },
        notes: {
          'sh.rate': 'about ten readings a second.',
          'sh.glide': 'sharp steps.',
        },
        cables: [['j.sh', 'j.gate1']],
        listen: 'clicks in random bursts and silences.',
      },
    ],
    context: {
      'sh.rate': 'How often the counter can click.',
    },
    tweaks: [
      {
        id: 'sh.rate',
        try: 'Raise to 10',
        hear: 'A fiercer, more radioactive rattle.',
      },
      {
        id: 'vcf.freq',
        try: 'Lower to 6',
        hear: 'Duller, closer clicks.',
      },
    ],
  },
  {
    id: 'itchycoo-flange-pad',
    name: 'Jet Flange Pad',
    ref: 'A bright, buzzy pad swept by a slow jet-plane flange, the tape trick that swooshes through Small Faces’ "Itchycoo Park"',
    artist: 'Small Faces',
    tags: ['pad', 'psychedelic', '60s'],
    level: 3,
    blurb:
      'A bright, buzzy chord-pad that swooshes like a jet as a slow flanger sweeps through it.',
    how: 'Flanging was made by slowing one of two tape machines with a thumb. The Neutron’s delay at a very short time, with repeats up and a slow LFO through Attenuator 2 into DELAY TIME, does the same: the comb of notches it makes sweeps up and down for the jet swoosh.',
    bpm: 70,
    riff: [
      [0, 57, 4],
      [4, 60, 4],
    ],
    steps: [
      {
        title: 'A bright, rich source',
        module: 'osc',
        why: 'Two detuned sawtooths and some noise give the flanger plenty to sweep through.',
        set: {
          'osc1.shape': 2,
          'osc2.shape': 2,
          'osc2.tune': 0.08,
          'osc.mix': 0,
          'mix.noise': 2,
          'vcf.freq': 8,
        },
        notes: {
          'osc2.tune': 'two saws, slightly apart.',
          'osc.mix': 'equal.',
          'mix.noise': 'a little hiss to sweep.',
          'vcf.freq': 'open.',
        },
        listen: 'a buzzy chord.',
      },
      {
        title: 'A short, feeding-back delay',
        module: 'fx',
        why: 'At its shortest the delay is a comb filter, not an echo.',
        set: {
          'delay.time': 0,
          'delay.repeats': 7,
          'delay.mix': 5,
          'od.drive': 1,
        },
        notes: {
          'delay.time': '25 ms, the shortest.',
          'delay.repeats': 'strong notches.',
          'delay.mix': 'half and half.',
        },
        listen: 'a metallic, hollow colour.',
      },
      {
        title: 'Patch ATT 2 → DELAY TIME',
        module: 'patch',
        why: 'The LFO through Attenuator 2 sweeps the delay time slowly. ATT 2 out → DELAY TIME: sweeps the delay time.',
        set: {
          'att.2': 6,
          'lfo.rate': 2.5,
          'lfo.shape': 1,
        },
        notes: {
          'att.2': 'a wide sweep.',
          'lfo.shape': 'a slow triangle.',
        },
        cables: [['j.att2', 'j.delayTime']],
        listen: 'the jet swoosh rising and falling.',
      },
      {
        title: 'Long notes',
        module: 'amp',
        why: 'Held notes.',
        set: {
          'env1.a': 4,
          'env1.d': 6,
          'env1.s': 10,
          'env1.r': 7,
        },
        notes: {
          'env1.r': 'a soft start and release.',
        },
        listen: 'a swooshing chord.',
      },
    ],
    context: {
      'delay.time': 'Shortest: the delay is a comb filter, not an echo.',
      'att.2': 'How far the flanger sweeps.',
    },
    tweaks: [
      {
        id: 'delay.repeats',
        try: 'Raise to 8.5',
        hear: 'A more intense, whistling flange.',
      },
      {
        id: 'lfo.rate',
        try: 'Lower to 1.8',
        hear: 'A slower, wider swoosh.',
      },
    ],
  },
  {
    id: 'pablo-melodica',
    name: 'Dub Melodica',
    ref: 'A reedy melodica tune with a breath of air in it, thrown into long dub echoes',
    artist: 'Dub',
    tags: ['wind', 'dub', 'reggae', '70s'],
    level: 1,
    blurb: 'A reedy, breathy melodica line swimming in echoes.',
    how: 'The melodica became one of the voices of dub. A square-ish pulse gives the reed, a little noise is the breath, and the delay throws long echoes behind each phrase.',
    bpm: 76,
    riff: [
      [0, 69, 1],
      [1, 72, 0.5],
      [1.5, 74, 0.5],
      [2, 76, 1.5],
      [3.5, 74, 0.5],
      [4, 72, 2],
    ],
    steps: [
      {
        title: 'A free reed',
        module: 'osc',
        why: 'A pulse near square is reedy and hollow.',
        set: {
          'osc1.shape': 1,
          'osc1.width': 4,
          'mix.noise': 1.5,
          'vcf.freq': 7,
          'vcf.reso': 1.5,
        },
        notes: {
          'osc1.width': 'reedy.',
          'mix.noise': 'a little breath.',
          'vcf.freq': 'bright but not harsh.',
          'vcf.reso': 'a slight honk.',
        },
        listen: 'a reedy tone.',
      },
      {
        title: 'Breathed',
        module: 'amp',
        why: 'A short attack and release.',
        set: {
          'env1.a': 3,
          'env1.d': 6,
          'env1.s': 10,
          'env1.r': 4.5,
        },
        notes: {
          'env1.r': 'breathed.',
        },
        listen: 'a melodica line.',
      },
      {
        title: 'Dub echo',
        module: 'fx',
        why: 'A long delay with plenty of repeats.',
        set: {
          'delay.time': 9,
          'delay.repeats': 6,
          'delay.mix': 4,
          'od.drive': 1,
        },
        notes: {
          'delay.mix': 'echoes about half a second apart.',
        },
        listen: 'the melody echoing away.',
      },
    ],
    context: {
      'delay.repeats': 'How long the echoes go on.',
    },
    tweaks: [
      {
        id: 'delay.repeats',
        try: 'Raise to 8',
        hear: 'Echoes that pile up into a dub wash.',
      },
      {
        id: 'mix.noise',
        try: 'Raise to 3.5',
        hear: 'A breathier, rougher melodica.',
      },
    ],
  },
  {
    id: 'piazzolla-bandoneon',
    name: 'Bandoneón',
    ref: 'A dark, reedy squeezebox tone with two reeds per note, pumping and breathing like a tango bandoneón',
    artist: 'Tango',
    tags: ['keys', 'tango', 'world'],
    level: 2,
    blurb: 'A dark, reedy, double-reed accordion sound that pumps and breathes.',
    how: 'The bandoneón has two reeds per note, an octave apart, and its bellows give every note a push. Two pulses an octave apart, slightly detuned, through a mid filter with a short swell.',
    bpm: 110,
    riff: [
      [0, 69, 0.75],
      [0.75, 69, 0.75],
      [1.5, 69, 0.5],
      [2, 72, 0.5],
      [2.5, 71, 0.5],
      [3, 69, 1],
    ],
    steps: [
      {
        title: 'Two reeds',
        module: 'osc',
        why: 'Pulses an octave apart.',
        set: {
          'osc1.shape': 1,
          'osc1.width': 3,
          'osc2.shape': 1,
          'osc2.width': 4,
          'osc2.range': '16',
          'osc2.tune': 0.06,
          'osc.mix': -1,
        },
        notes: {
          'osc2.range': 'reedy.',
          'osc2.tune': 'slight beat.',
          'osc.mix': 'the upper reed a little louder.',
        },
        listen: 'a reedy, doubled tone.',
      },
      {
        title: 'Dark box',
        module: 'filter',
        why: 'A mid VCF.',
        set: {
          'vcf.freq': 6.5,
          'vcf.reso': 1.5,
          'vcf.envDepth': 2,
          'env2.a': 2,
          'env2.d': 5,
          'env2.s': 4,
          'env2.r': 5,
        },
        notes: {
          'vcf.freq': 'warm.',
          'vcf.reso': 'a little honk.',
          'vcf.envDepth': 'the bellows push.',
        },
        listen: 'a dark reed.',
      },
      {
        title: 'Bellows',
        module: 'amp',
        why: 'A soft push on each note.',
        set: {
          'env1.a': 3,
          'env1.d': 6,
          'env1.s': 9,
          'env1.r': 4,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'pumped.',
        },
        listen: 'a dramatic, pumping tango.',
      },
    ],
    context: {
      'vcf.envDepth': 'How hard the bellows push.',
    },
    tweaks: [
      {
        id: 'vcf.envDepth',
        try: 'Raise to 4',
        hear: 'Harder pushes on the bellows.',
      },
      {
        id: 'osc2.tune',
        try: 'Raise to 0.2',
        hear: 'A wider, more musette-like beat.',
      },
    ],
  },
  {
    id: 'higher-ground-clav',
    name: 'Bandpass Clavinet',
    ref: 'A tight, nasal snap for funky sixteenth-note riffs, a synth take on the 1970s funk clavinet',
    artist: '1970s funk',
    tags: ['keys', 'funk', '70s'],
    level: 2,
    blurb: 'A tight, snappy, nasal clavinet for funky sixteenth-note riffs.',
    how: 'A clavinet is a string struck by a hammer against an anvil: very bright, very nasal, very short. A narrow pulse through the band-pass filter, with a fast envelope sweep and short notes, gets that quacky snap.',
    bpm: 100,
    riff: [
      [0, 53, 0.2],
      [0.25, 53, 0.2],
      [0.5, 56, 0.2],
      [0.75, 53, 0.2],
      [1, 58, 0.2],
      [1.5, 56, 0.2],
      [1.75, 53, 0.2],
      [2, 51, 0.2],
      [2.5, 53, 0.4],
    ],
    steps: [
      {
        title: 'A thin string',
        module: 'osc',
        why: 'A narrow pulse.',
        set: {
          'osc1.shape': 1,
          'osc1.width': 2,
        },
        notes: {
          'osc1.width': 'thin and nasal.',
        },
        listen: 'a buzzy tone.',
      },
      {
        title: 'Band-pass quack',
        module: 'filter',
        why: 'Band-pass keeps a narrow band; a quick sweep down gives the snap.',
        set: {
          'vcf.mode': 'bp',
          'vcf.freq': 6.5,
          'vcf.reso': 4,
          'vcf.keyTrk': true,
          'vcf.envDepth': 3,
          'env2.a': 0,
          'env2.d': 3.5,
          'env2.s': 0,
          'env2.r': 3,
        },
        notes: {
          'vcf.freq': 'mid.',
          'vcf.reso': 'nasal.',
          'vcf.keyTrk': 'follows the keys.',
          'vcf.envDepth': 'a fast snap.',
        },
        listen: 'a quacky "chik".',
      },
      {
        title: 'Short',
        module: 'amp',
        why: 'Very short notes.',
        set: {
          'env1.a': 0,
          'env1.d': 4.5,
          'env1.s': 2,
          'env1.r': 2.5,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'clipped.',
        },
        listen: 'a funky clav riff.',
      },
    ],
    context: {
      'vcf.envDepth': 'How hard the hammer snaps.',
    },
    tweaks: [
      {
        id: 'vcf.reso',
        try: 'Raise to 6',
        hear: 'A wah-pedal clav.',
      },
      {
        id: 'env1.s',
        try: 'Raise to 6',
        hear: 'Longer, more ringing notes.',
      },
    ],
  },
  {
    id: 'sakamoto-bell-lead',
    name: 'Winter Bell Melody',
    ref: 'A delicate, glassy FM bell with a soft attack for slow melodies, as in Sakamoto’s "Merry Christmas Mr. Lawrence"',
    artist: 'Ryuichi Sakamoto',
    tags: ['keys', 'film score', 'ambient', '80s'],
    level: 3,
    blurb: 'A delicate, glassy bell tone with a soft attack, for a slow, beautiful melody.',
    how: 'This bell is FM: Oscillator 2, tuned up an octave and a fifth, bends Oscillator 1’s pitch at audio rate through Attenuator 1, which gives a glassy, bell-like set of overtones. Envelope 2 on ATT1 CV lets the bell’s brightness fade, and a long echo adds space.',
    bpm: 70,
    riff: [
      [0, 69, 1],
      [1, 76, 1],
      [2, 74, 0.5],
      [2.5, 76, 0.5],
      [3, 74, 0.5],
      [3.5, 71, 0.5],
      [4, 69, 2],
    ],
    steps: [
      {
        title: 'Carrier and modulator',
        module: 'osc',
        why: 'Two sines. Oscillator 2 is tuned an octave and a fifth above and only modulates.',
        set: {
          'osc1.shape': 4,
          'osc2.shape': 4,
          'osc2.tune': 2.92,
          'osc2.range': '8',
          'osc1.range': '16',
          'osc.mix': -5,
          'vcf.freq': 9.5,
        },
        notes: {
          'osc2.shape': 'pure.',
          'osc2.tune': 'up a fifth (seven semitones).',
          'osc1.range':
            'Oscillator 1 an octave lower, so the modulator sits an octave and a fifth above it.',
          'osc.mix': 'only Oscillator 1 is heard.',
          'vcf.freq': 'open.',
        },
        listen: 'a plain sine.',
      },
      {
        title: 'Patch OSC 2 → ATT1 IN, ATT 1 → OSC 1, ENV 2 → ATT1 CV',
        module: 'patch',
        why: 'Oscillator 2 bends Oscillator 1 through Attenuator 1, and Envelope 2 sets how much, so the bell’s overtones ring and then fade. OSC 2 out → ATT1 IN: the modulator. ATT 1 out → OSC 1: bends the carrier. ENV 2 → ATT1 CV: fades the FM.',
        set: {
          'att.1': 7.5,
          'env2.a': 0,
          'env2.d': 7.5,
          'env2.s': 0,
          'env2.r': 7,
        },
        notes: {
          'att.1':
            'a glassy amount of FM. The modulator is three times the carrier’s pitch, so it takes a lot to make a bell.',
          'env2.r': 'the overtones fade over about a second.',
        },
        cables: [
          ['j.osc2', 'j.att1In'],
          ['j.att1', 'j.osc1In'],
          ['j.env2', 'j.att1Cv'],
        ],
        listen: 'a glassy "ting" that softens into a pure tone.',
      },
      {
        title: 'A ring and an echo',
        module: 'amp',
        why: 'A soft strike and a long ring.',
        set: {
          'env1.a': 1,
          'env1.d': 9,
          'env1.s': 0,
          'env1.r': 8,
          'delay.time': 8.5,
          'delay.repeats': 4,
          'delay.mix': 3,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'a long ring.',
          'delay.mix': 'gentle echoes.',
        },
        listen: 'a delicate, wintry melody.',
      },
    ],
    context: {
      'att.1': 'The FM depth: how glassy the bell is.',
      'osc2.tune': 'The modulator’s ratio, which decides the bell’s overtones.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Raise to 9',
        hear: 'A brighter, more metallic bell.',
      },
      {
        id: 'osc2.tune',
        try: 'Move to 2',
        hear: 'A different ratio: a stranger, more gamelan-like bell.',
      },
    ],
  },
  {
    id: 'jeff-mills-bells',
    name: 'Techno Bells',
    ref: 'A hard, clanging metal stab for hypnotic loops, close to the bell riff of Jeff Mills’s "The Bells"',
    artist: 'Jeff Mills',
    tags: ['perc', 'techno', '90s'],
    level: 3,
    blurb: 'A hard, metallic, clanging bell stab for hypnotic techno loops.',
    how: 'A harsher FM bell: Oscillator 2, tuned to an unrelated pitch, bends Oscillator 1 through Attenuator 1 for a clanging, inharmonic metal, and a short envelope keeps it percussive. The overdrive and an echo make it cut.',
    bpm: 132,
    riff: [
      [0, 76, 0.25],
      [0.75, 76, 0.25],
      [1.5, 79, 0.25],
      [2, 76, 0.25],
      [2.75, 74, 0.25],
      [3.5, 76, 0.25],
    ],
    steps: [
      {
        title: 'Clanging ratio',
        module: 'osc',
        why: 'Oscillator 2 tuned to a non-musical interval.',
        set: {
          'osc1.shape': 4,
          'osc2.shape': 3,
          'osc2.tune': 3.6,
          'osc.mix': -5,
          'vcf.freq': 9.5,
        },
        notes: {
          'osc2.shape': 'sine carrier, triangle modulator.',
          'osc2.tune': 'between a minor and a major sixth up: clangy.',
          'osc.mix': 'only Oscillator 1 heard.',
          'vcf.freq': 'open.',
        },
        listen: 'a sine.',
      },
      {
        title: 'Patch OSC 2 → ATT1 IN, ATT 1 → OSC 1',
        module: 'patch',
        why: 'Audio-rate FM through Attenuator 1. OSC 2 out → ATT1 IN: the modulator. ATT 1 out → OSC 1: bends the carrier.',
        set: {
          'att.1': 7,
        },
        notes: {
          'att.1': 'strong FM.',
        },
        cables: [
          ['j.osc2', 'j.att1In'],
          ['j.att1', 'j.osc1In'],
        ],
        listen: 'a metallic clang.',
      },
      {
        title: 'Percussive',
        module: 'amp',
        why: 'A short strike, overdrive and echo. DRIVE 4, overdrive TONE 7.',
        set: {
          'env1.a': 0,
          'env1.d': 6,
          'env1.s': 0,
          'env1.r': 5,
          'od.drive': 4,
          'od.tone': 7,
          'delay.time': 7.5,
          'delay.repeats': 4,
          'delay.mix': 2.5,
        },
        notes: {
          'env1.r': 'a clang of about a third of a second.',
          'od.tone': 'grit and bite.',
          'delay.mix': 'echoes.',
        },
        listen: 'hypnotic, clanging stabs.',
      },
    ],
    context: {
      'osc2.tune': 'The ratio: which metal you hear.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Raise to 8.5',
        hear: 'A noisier, trashier bell.',
      },
      {
        id: 'osc2.tune',
        try: 'Move to 1.3',
        hear: 'A different, darker metal.',
      },
    ],
  },
  {
    id: 'orbital-chime',
    name: 'Rave Chime Stab',
    ref: 'Orbital’s "Chime" in one voice: a bright, bell-like stab with a quick filter blip and a ringing echo',
    artist: 'Orbital',
    tags: ['keys', 'rave', 'techno', '90s'],
    level: 2,
    blurb: 'A bright, bell-like stab with a quick filter blip and a ringing echo.',
    how: 'Orbital’s "Chime" is a simple, bright, bell-like riff over a bouncy beat. A triangle and a sine a fifth up, a quick band-pass blip and a dotted echo.',
    bpm: 124,
    riff: [
      [0, 72, 0.25],
      [0.5, 76, 0.25],
      [1, 79, 0.25],
      [1.75, 76, 0.25],
      [2, 74, 0.25],
      [2.5, 76, 0.25],
      [3, 79, 0.5],
    ],
    steps: [
      {
        title: 'Bell partials',
        module: 'osc',
        why: 'A triangle and a sine a fifth above.',
        set: {
          'osc1.shape': 3,
          'osc2.shape': 4,
          'osc2.tune': 2.92,
          'osc.mix': -1.5,
        },
        notes: {
          'osc2.shape': 'soft.',
          'osc2.tune': 'a fifth up.',
          'osc.mix': 'mostly Oscillator 1.',
        },
        listen: 'a soft, bell-like interval.',
      },
      {
        title: 'Blip',
        module: 'filter',
        why: 'A quick blip.',
        set: {
          'vcf.freq': 7,
          'vcf.reso': 3,
          'vcf.envDepth': 3,
          'env2.a': 0,
          'env2.d': 4,
          'env2.s': 0,
          'env2.r': 3,
        },
        notes: {
          'vcf.freq': 'bright.',
          'vcf.reso': 'a little ring.',
          'vcf.envDepth': 'a quick blip.',
        },
        listen: 'a bright chime.',
      },
      {
        title: 'Ringing',
        module: 'amp',
        why: 'A ringing decay and a dotted echo.',
        set: {
          'env1.a': 0,
          'env1.d': 7,
          'env1.s': 0,
          'env1.r': 6,
          'delay.time': 8.8,
          'delay.repeats': 4,
          'delay.mix': 3,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'rings.',
          'delay.mix': 'a dotted echo.',
        },
        listen: 'a joyful, chiming riff.',
      },
    ],
    context: {
      'osc2.tune': 'Tuned a fifth up: the chime interval.',
    },
    tweaks: [
      {
        id: 'vcf.reso',
        try: 'Raise to 5',
        hear: 'A zingier, more acidic chime.',
      },
      {
        id: 'delay.mix',
        try: 'Raise to 5',
        hear: 'A wash of echoes.',
      },
    ],
  },
  {
    id: 'lfo-bleep-bass',
    name: 'Bleep Techno Sub',
    ref: 'A huge, pure sub with a hard blip at the front, Sheffield bleep as LFO made it on "LFO"',
    artist: 'LFO',
    tags: ['bass', 'bleep techno', '90s'],
    level: 2,
    blurb: 'A pure, enormous sub-bass tone with a hard, bleepy attack.',
    how: 'Sheffield bleep techno is pure sine bleeps over sub-bass so deep it tested speakers. A sine at 32’ with a quick pitch blip from Envelope 2 (patched to pitch through Attenuator 1) and a little overdrive.',
    bpm: 124,
    riff: [
      [0, 33, 0.4],
      [0.75, 33, 0.25],
      [1.5, 36, 0.4],
      [2, 33, 0.4],
      [3, 31, 0.6],
    ],
    steps: [
      {
        title: 'A deep sine',
        module: 'osc',
        why: 'A sine two octaves down.',
        set: {
          'osc1.shape': 4,
          'osc1.range': '32',
          'vcf.freq': 7,
        },
        notes: {
          'osc1.range': 'very deep.',
          'vcf.freq': 'open.',
        },
        listen: 'a sub hum.',
      },
      {
        title: 'Patch ENV 2 → ATT1 IN, ATT 1 → OSC 1+2',
        module: 'patch',
        why: 'Envelope 2 through Attenuator 1 adds a short upward blip of pitch at the start of each note. ENV 2 → ATT1 IN: the envelope into Attenuator 1. ATT 1 out → OSC 1+2: blips the pitch.',
        set: {
          'att.1': 2.5,
          'env2.a': 0,
          'env2.d': 2.5,
          'env2.s': 0,
          'env2.r': 2,
        },
        notes: {
          'att.1': 'a couple of semitones.',
          'env2.r': 'very short.',
        },
        cables: [
          ['j.env2', 'j.att1In'],
          ['j.att1', 'j.osc12In'],
        ],
        listen: 'a "blip" on the front of the sub.',
      },
      {
        title: 'Weight',
        module: 'amp',
        why: 'Short notes and a little drive. DRIVE 3, overdrive TONE 4.',
        set: {
          'env1.a': 0,
          'env1.d': 5.5,
          'env1.s': 7,
          'env1.r': 3,
          'od.drive': 3,
          'od.tone': 4,
        },
        notes: {
          'env1.r': 'punchy.',
          'od.tone': 'a touch of warmth.',
        },
        listen: 'a deep, rumbling bleep bass.',
      },
    ],
    context: {
      'att.1': 'How big the pitch blip is.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Raise to 4',
        hear: 'A bigger, zappier blip.',
      },
      {
        id: 'od.drive',
        try: 'Raise to 6',
        hear: 'A harder, rasping sub.',
      },
    ],
  },
  {
    id: 'says-swelling-arp',
    name: 'Swelling Arpeggio',
    ref: 'A soft arpeggio that brightens and swells over many bars, close to the long synth build of Nils Frahm’s "Says"',
    artist: 'Nils Frahm',
    tags: ['seq', 'modern classical', 'ambient', '2010s'],
    level: 2,
    blurb: 'A soft, repeating arpeggio that slowly brightens and swells with echoes.',
    how: 'In "Says" a simple synth arpeggio repeats for minutes while it slowly opens. A soft saw–triangle blend plays the pattern, and a very slow LFO on the filter (through MOD DEPTH) makes it swell over many bars, with echoes thickening it.',
    bpm: 100,
    riff: [
      [0, 57, 0.5],
      [0.5, 64, 0.5],
      [1, 69, 0.5],
      [1.5, 72, 0.5],
      [2, 69, 0.5],
      [2.5, 64, 0.5],
      [3, 57, 0.5],
      [3.5, 64, 0.5],
    ],
    steps: [
      {
        title: 'Soft tone',
        module: 'osc',
        why: 'A blend between saw and triangle. Osc 1 SHAPE 2.5 (saw–triangle blend).',
        set: {
          'osc1.shape': 2.5,
        },
        notes: {
          'osc1.shape': 'soft but rich.',
        },
        listen: 'a soft tone.',
      },
      {
        title: 'A swelling filter',
        module: 'filter',
        why: 'The LFO, normalled to FREQ MOD, opens and closes the filter very slowly.',
        set: {
          'vcf.freq': 5.5,
          'vcf.reso': 2,
          'vcf.modDepth': 4.5,
          'lfo.rate': 1,
          'lfo.shape': 0,
        },
        notes: {
          'vcf.freq': 'dark at the bottom of the swell.',
          'vcf.reso': 'a slight glow.',
          'vcf.modDepth': 'a wide swell.',
          'lfo.shape': 'one swell every half-minute or so.',
        },
        listen: 'the arpeggio slowly brightening.',
      },
      {
        title: 'Plucked with echoes',
        module: 'amp',
        why: 'Short notes with echoes.',
        set: {
          'env1.a': 0.5,
          'env1.d': 6.5,
          'env1.s': 3,
          'env1.r': 6,
          'delay.time': 8,
          'delay.repeats': 5,
          'delay.mix': 3.5,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'soft plucks.',
          'delay.mix': 'echoes thickening the pattern.',
        },
        listen: 'a hypnotic, glowing pattern.',
      },
    ],
    context: {
      'lfo.rate': 'How slowly the arpeggio swells.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Raise to 2',
        hear: 'A quicker swell every few bars.',
      },
      {
        id: 'vcf.reso',
        try: 'Raise to 4',
        hear: 'A more singing, crystalline peak.',
      },
    ],
  },
  {
    id: 'under-the-skin-strings',
    name: 'Sliding Dissonant Strings',
    ref: 'Two eerie voices sliding microtonally against each other, the queasy string writing of 2010s horror scores',
    artist: 'Horror film scores',
    tags: ['strings', 'film score', 'horror', '2010s'],
    level: 3,
    blurb: 'Two eerie string voices that slide and smear against each other, never settling.',
    how: 'Modern horror scores often use strings sliding in microtones. PARAPHONIC gives each oscillator a note, and a long portamento makes both voices slide. A slow LFO on Oscillator 2 alone (through Attenuator 2 into OSC 2) bends it out of tune against the other.',
    bpm: 50,
    riff: [
      [0, 57, 4],
      [0, 58, 4],
      [4, 56, 4],
      [4, 60, 4],
    ],
    steps: [
      {
        title: 'Two string voices',
        module: 'osc',
        why: 'Sawtooths, paraphonic.',
        set: {
          'osc1.shape': 2,
          'osc2.shape': 2,
          'osc.mix': 0,
          'osc.para': true,
        },
        notes: {
          'osc2.shape': 'string-like.',
          'osc.mix': 'equal.',
          'osc.para': 'two notes.',
        },
        listen: 'two clashing voices.',
      },
      {
        title: 'Slides',
        module: 'glide',
        why: 'A long portamento.',
        set: {
          'porta.time': 6,
          'vcf.freq': 6.5,
          'vcf.reso': 2,
        },
        notes: {
          'porta.time': 'several-second slides.',
          'vcf.reso': 'dark.',
        },
        listen: 'voices smearing.',
      },
      {
        title: 'Patch ATT 2 → OSC 2',
        module: 'patch',
        why: 'The LFO through Attenuator 2 bends only Oscillator 2. ATT 2 out → OSC 2: bends Oscillator 2.',
        set: {
          'att.2': 3,
          'lfo.rate': 2,
          'lfo.shape': 1,
        },
        notes: {
          'att.2': 'a quarter-tone or so.',
          'lfo.shape': 'slow.',
        },
        cables: [['j.att2', 'j.osc2In']],
        listen: 'one voice drifting out of tune against the other.',
      },
      {
        title: 'Bowed',
        module: 'amp',
        why: 'Slow bowing.',
        set: {
          'env1.a': 7,
          'env1.d': 8,
          'env1.s': 10,
          'env1.r': 8,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'swells in.',
        },
        listen: 'an unsettling, alien texture.',
      },
    ],
    context: {
      'att.2': 'How far Oscillator 2 drifts.',
    },
    tweaks: [
      {
        id: 'att.2',
        try: 'Raise to 5',
        hear: 'A wilder, more nauseous drift.',
      },
      {
        id: 'porta.time',
        try: 'Raise to 8',
        hear: 'Glacial, endless slides.',
      },
    ],
  },
  {
    id: 'sky-riser',
    name: 'White-Noise Riser',
    ref: 'A rush of noise that climbs in pitch and swirls harder over several seconds, the riser before an EDM drop',
    artist: 'EDM build-ups',
    tags: ['fx', 'edm', 'sound design'],
    level: 2,
    blurb: 'A whooshing noise that rises in pitch and intensity over several seconds.',
    how: 'EDM build-ups use a noise sweep that rises until the drop. Noise through a band-pass filter swept up by a slow Envelope 2, with the delay feeding back more and more for a swirling, rising wash.',
    bpm: 60,
    loop: false,
    riff: [[0, 60, 6]],
    steps: [
      {
        title: 'Noise',
        module: 'osc',
        why: 'Noise only.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 3,
          'mix.noise': 10,
        },
        notes: {
          'osc1.shape': 'a quiet triangle.',
          'mix.noise': 'full noise.',
        },
        listen: 'a hiss.',
      },
      {
        title: 'Rising band',
        module: 'filter',
        why: 'Band-pass swept up by a slow Envelope 2.',
        set: {
          'vcf.mode': 'bp',
          'vcf.freq': 4,
          'vcf.reso': 5,
          'vcf.envDepth': 8,
          'env2.a': 9.5,
          'env2.d': 9,
          'env2.s': 10,
          'env2.r': 6,
        },
        notes: {
          'vcf.freq': 'low at the start.',
          'vcf.reso': 'a whistling peak.',
          'vcf.envDepth': 'rises over about four seconds.',
        },
        listen: 'the whoosh rising.',
      },
      {
        title: 'Swirl',
        module: 'fx',
        why: 'Short delay with feedback.',
        set: {
          'delay.time': 3,
          'delay.repeats': 7,
          'delay.mix': 4,
          'env1.a': 8,
          'env1.d': 8,
          'env1.s': 10,
          'env1.r': 5,
          'od.drive': 1,
        },
        notes: {
          'delay.mix': 'a swirling comb.',
          'env1.r': 'grows louder too.',
        },
        listen: 'a swirling, building riser.',
      },
    ],
    context: {
      'env2.a': 'How long the build takes.',
    },
    tweaks: [
      {
        id: 'env2.a',
        try: 'Shorten to 8',
        hear: 'A quicker, two-bar riser.',
      },
      {
        id: 'vcf.reso',
        try: 'Raise to 8',
        hear: 'A screaming, whistling riser.',
      },
    ],
  },
  {
    id: 'police-wail',
    name: 'Police Wail Siren',
    ref: 'A siren tone that sweeps up and down an octave by itself, with a hard, horn-like edge',
    artist: 'Cop show sound effects',
    tags: ['fx', 'foley', 'retro'],
    level: 2,
    blurb: 'A rising and falling wail that sweeps up and down by itself.',
    how: 'An American siren wails up and down. The LFO through Attenuator 2 into both oscillators’ pitch sweeps them slowly up and down an octave, and the overdrive gives a hard, horn-like edge.',
    bpm: 60,
    loop: false,
    riff: [[0, 72, 6]],
    steps: [
      {
        title: 'A hard horn',
        module: 'osc',
        why: 'A square-ish pulse, overdriven. DRIVE 4, overdrive TONE 6.',
        set: {
          'osc1.shape': 1,
          'osc1.width': 5,
          'vcf.freq': 7.5,
          'vcf.reso': 2,
          'od.drive': 4,
          'od.tone': 6,
        },
        notes: {
          'osc1.width': 'a square.',
          'vcf.reso': 'bright.',
          'od.tone': 'a hard edge.',
        },
        listen: 'a harsh tone.',
      },
      {
        title: 'Patch ATT 2 → OSC 1+2',
        module: 'patch',
        why: 'The LFO through Attenuator 2 sweeps the pitch. ATT 2 out → OSC 1+2: sweeps the pitch.',
        set: {
          'att.2': 7.5,
          'lfo.rate': 3.5,
          'lfo.shape': 1,
        },
        notes: {
          'att.2': 'about an octave.',
          'lfo.shape': 'one wail every second or so.',
        },
        cables: [['j.att2', 'j.osc12In']],
        listen: '"weee-oooo".',
      },
    ],
    context: {
      'lfo.rate': 'The speed of the wail.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Raise to 4.8',
        hear: 'A fast "yelp" siren.',
      },
      {
        id: 'att.2',
        try: 'Lower to 6',
        hear: 'A narrower, gentler wail.',
      },
    ],
  },
  {
    id: 'campfire-crackle',
    name: 'Campfire Crackle',
    ref: 'A low rush of filtered noise with random pops and crackles breaking through it, like a fire burning',
    artist: 'Nature recordings',
    tags: ['fx', 'nature', 'foley'],
    level: 3,
    blurb: 'Soft rushing flames with random pops and crackles over the top.',
    how: 'Noise through a low filter is the rush of flame. The crackles come from the S&H: its random readings are patched into VCA CV, so the loudness jumps around at random, and VCA BIAS keeps a low, steady roar underneath.',
    bpm: 60,
    loop: false,
    riff: [[0, 60, 6]],
    steps: [
      {
        title: 'Flame',
        module: 'osc',
        why: 'Noise through a darkish filter.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 4,
          'osc1.range': '32',
          'mix.noise': 10,
          'vcf.mode': 'bp',
          'vcf.freq': 7.5,
          'vcf.reso': 1,
          'od.drive': 1,
        },
        notes: {
          'osc1.range': 'a quiet low sine.',
          'mix.noise': 'full noise.',
          'vcf.reso': 'a band of crackle.',
        },
        listen: 'a hiss.',
      },
      {
        title: 'Patch S&H → VCA CV',
        module: 'patch',
        why: 'Random S&H readings control the loudness, so it pops and drops at random. S&H → VCA CV: random loudness.',
        set: {
          'sh.rate': 9.5,
          'sh.glide': 0,
          'vca.bias': 2.5,
          'out.volume': 9.5,
        },
        notes: {
          'sh.rate': 'many readings a second.',
          'sh.glide': 'sharp jumps.',
          'vca.bias': 'a low roar that never stops.',
          'out.volume': 'more level for a quiet texture.',
        },
        cables: [['j.sh', 'j.vcaCv']],
        listen: 'random pops over a soft roar.',
      },
    ],
    context: {
      'sh.rate': 'How often the fire pops.',
      'vca.bias': 'The steady roar under the pops.',
    },
    tweaks: [
      {
        id: 'vca.bias',
        try: 'Raise to 3',
        hear: 'A bigger, roaring bonfire.',
      },
      {
        id: 'sh.rate',
        try: 'Lower to 8',
        hear: 'A slower, sparser crackle.',
      },
    ],
  },
  {
    id: 'raindrop-pings',
    name: 'Raindrops on Water',
    ref: 'Soft, resonant pings falling at random pitches, the synthesised water drops of Hiroshi Yoshimura’s "Water Copy"',
    artist: 'Hiroshi Yoshimura',
    tags: ['fx', 'ambient', 'kankyo ongaku', '80s'],
    level: 3,
    blurb: 'Soft, random water-drop pings at random pitches, falling into echoes.',
    how: 'Japanese "environmental music" is often gentle and watery. The LFO square fires Envelope 2 repeatedly, and Envelope 2 pings a very resonant filter, which rings like a water drop. The S&H, clocked by the same square, moves the cutoff to a random pitch for each drop.',
    bpm: 60,
    loop: false,
    riff: [[0, 60, 6]],
    steps: [
      {
        title: 'Silence to ring',
        module: 'osc',
        why: 'A little noise excites the filter.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 4,
          'mix.noise': 3,
          'vcf.mode': 'bp',
          'vcf.freq': 6.5,
          'vcf.reso': 9,
          'vcf.envDepth': 4,
          'env2.a': 0,
          'env2.d': 2.5,
          'env2.s': 0,
          'env2.r': 2,
        },
        notes: {
          'osc1.shape': 'a quiet sine.',
          'mix.noise': 'a little noise.',
          'vcf.reso': 'a ringing band-pass.',
          'vcf.envDepth': 'a quick ping.',
        },
        listen: 'a ringing tone.',
      },
      {
        title: 'Patch LFO → E.GATE 2',
        module: 'patch',
        why: 'The square LFO fires Envelope 2 for each drop. LFO → E.GATE 2: fires the pings.',
        set: {
          'lfo.rate': 3.8,
          'lfo.shape': 3,
        },
        notes: {
          'lfo.shape': 'about two drops a second.',
        },
        cables: [['j.lfo', 'j.gate2']],
        listen: 'pings at a steady rate.',
      },
      {
        title: 'Patch S&H → FREQ MOD',
        module: 'patch',
        why: 'The S&H (sample and hold) replaces the LFO at the cutoff input and gives each drop a new random pitch. Its RATE is set close to the drop rate. S&H → FREQ MOD: random pitch per drop.',
        set: {
          'vcf.modDepth': 4,
          'sh.rate': 6.5,
        },
        notes: {
          'vcf.modDepth': 'a wide range of pitches.',
          'sh.rate': 'a fresh random value for each drop.',
        },
        cables: [['j.sh', 'j.freqMod']],
        listen: 'drops at random pitches.',
      },
      {
        title: 'Water and echoes',
        module: 'amp',
        why: 'Steady loudness and long echoes.',
        set: {
          'env1.a': 2,
          'env1.d': 8,
          'env1.s': 10,
          'env1.r': 7,
          'delay.time': 9,
          'delay.repeats': 5,
          'delay.mix': 4,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'a soft fade in and out.',
          'delay.mix': 'drops echoing away.',
        },
        listen: 'a gentle, watery texture.',
      },
    ],
    context: {
      'vcf.reso': 'How purely each drop rings.',
      'vcf.modDepth': 'The spread of drop pitches.',
    },
    tweaks: [
      {
        id: 'vcf.reso',
        try: 'Raise to 9.8',
        hear: 'Purer, glassier drops.',
      },
      {
        id: 'lfo.rate',
        try: 'Lower to 3',
        hear: 'Sparse, slow drops.',
      },
    ],
  },
  {
    id: 'robot-walk',
    name: 'Clanking Robot Walk',
    ref: 'Mechanical clanks and whirrs, step after step: a toy robot out of Raymond Scott’s electronic workshop',
    artist: 'Raymond Scott',
    tags: ['fx', 'sci-fi', 'novelty', '60s'],
    level: 3,
    blurb: 'Mechanical clanks and whirrs, step after step, like a toy robot walking.',
    how: 'Raymond Scott built electronic jingles from rhythmic machines. The LFO square re-triggers Envelope 1 for each footstep, Oscillator 2 at a clangy interval bends Oscillator 1 through Attenuator 1 for the metal, and the S&H (clocked by the LFO) changes the clank’s pitch with each step.',
    bpm: 60,
    loop: false,
    riff: [[0, 48, 6]],
    steps: [
      {
        title: 'Metal',
        module: 'osc',
        why: 'Oscillator 2 at a clangy interval FM’s Oscillator 1. OSC 2 out → ATT1 IN: modulator. ATT 1 out → OSC 1: clangs the carrier.',
        set: {
          'osc1.shape': 1,
          'osc2.shape': 2,
          'osc2.tune': 2.3,
          'osc.mix': -5,
          'att.1': 6.5,
          'vcf.freq': 7.5,
          'vcf.reso': 3,
          'od.drive': 1,
        },
        notes: {
          'osc2.tune': 'pulse carrier, saw modulator.',
          'osc.mix': 'only Oscillator 1 heard.',
          'att.1': 'strong FM.',
          'vcf.reso': 'bright.',
        },
        cables: [
          ['j.osc2', 'j.att1In'],
          ['j.att1', 'j.osc1In'],
        ],
        listen: 'a clanging tone.',
      },
      {
        title: 'Patch LFO → E.GATE 1',
        module: 'patch',
        why: 'The square LFO fires Envelope 1 for each step. LFO → E.GATE 1: one step per cycle.',
        set: {
          'lfo.rate': 4.2,
          'lfo.shape': 3,
          'env1.a': 0,
          'env1.d': 4.5,
          'env1.s': 0,
          'env1.r': 3,
        },
        notes: {
          'lfo.shape': 'about three steps a second.',
          'env1.r': 'a short clank.',
        },
        cables: [['j.lfo', 'j.gate1']],
        listen: 'clank, clank, clank.',
      },
      {
        title: 'Patch S&H → OSC 2, LFO → S&H CLOCK',
        module: 'patch',
        why: 'The S&H, clocked by the same LFO, gives each step’s modulator a new random pitch. S&H → OSC 2: random modulator pitch. MULT 1 → S&H CLOCK: a copy of the LFO clocks the S&H.',
        cables: [
          ['j.sh', 'j.osc2In'],
          ['j.mult1', 'j.shClock'],
        ],
        listen: 'each step clanking differently.',
      },
    ],
    context: {
      'lfo.rate': 'The robot’s walking speed.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Raise to 5',
        hear: 'A frantic little robot.',
      },
      {
        id: 'att.1',
        try: 'Raise to 8.5',
        hear: 'A noisier, scrap-metal robot.',
      },
    ],
  },
  {
    id: 'tambourine-jingle',
    name: 'Tambourine',
    ref: 'A bright, jingling shake with a quick shimmer, the tambourine that rides a 1960s soul backbeat',
    artist: 'Motown',
    tags: ['perc', 'soul', '60s'],
    level: 2,
    blurb: 'A bright, jingling shake with a quick shimmer.',
    how: 'A tambourine is a burst of jingles. Noise through a resonant high-pass filter gives the metal, a short envelope gives the hit, and a fast square LFO, normalled to the filter’s FREQ MOD input, flutters the cutoff for the rattle of the jingles.',
    bpm: 110,
    riff: [
      [0, 72, 0.4],
      [1, 72, 0.4],
      [2, 72, 0.4],
      [3, 72, 0.4],
    ],
    steps: [
      {
        title: 'Jingles',
        module: 'osc',
        why: 'Bright noise through a resonant high-pass.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 4,
          'mix.noise': 10,
          'vcf.mode': 'hp',
          'vcf.freq': 8.3,
          'vcf.reso': 5,
          'od.drive': 1,
        },
        notes: {
          'osc1.shape': 'a quiet sine.',
          'mix.noise': 'noise.',
          'vcf.reso': 'a metallic shimmer.',
        },
        listen: 'a bright hiss.',
      },
      {
        title: 'A hit and a rattle',
        module: 'mod',
        why: 'With nothing patched, the LFO reaches the cutoff through MOD DEPTH. A fast square flips the filter between two bands: the jingles rattling.',
        set: {
          'vcf.modDepth': 2.5,
          'lfo.rate': 5.6,
          'lfo.shape': 3,
          'lfo.keySync': true,
          'env1.a': 0,
          'env1.d': 5.5,
          'env1.s': 0,
          'env1.r': 4,
        },
        notes: {
          'vcf.modDepth': 'a small flip.',
          'lfo.keySync': 'a fast square, restarted on each hit.',
          'env1.r': 'a hit of about a quarter of a second.',
        },
        listen: 'a jingling shake on each beat.',
      },
    ],
    context: {
      'lfo.rate': 'How fast the jingles rattle.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Raise to 6.3',
        hear: 'A faster, tighter shake.',
      },
      {
        id: 'vcf.freq',
        try: 'Lower to 7.5',
        hear: 'A shaker or maracas.',
      },
    ],
  },
  {
    id: 'conga-slap',
    name: 'Conga Slap and Tone',
    ref: 'A warm, round hand drum that drops slightly in pitch on each hit, with a slap of noise on top',
    artist: 'Afro-Cuban percussion',
    tags: ['perc', 'latin', 'afro-cuban'],
    level: 2,
    blurb: 'A warm, round hand drum with a little pitch drop on each hit.',
    how: 'A conga is a tall hand drum with a warm tone and a slight pitch drop as the head relaxes. A sine with a burst of noise for the hand slap, and Envelope 2 patched to pitch through Attenuator 1 for the drop.',
    bpm: 104,
    riff: [
      [0, 60, 0.25],
      [0.5, 60, 0.25],
      [0.75, 65, 0.25],
      [1.5, 65, 0.25],
      [2, 60, 0.25],
      [2.5, 60, 0.25],
      [2.75, 65, 0.25],
      [3.5, 67, 0.25],
    ],
    steps: [
      {
        title: 'Head and hand',
        module: 'osc',
        why: 'A sine for the head and a little noise for the slap.',
        set: {
          'osc1.shape': 4,
          'mix.noise': 2.5,
          'vcf.freq': 7,
          'vcf.reso': 2,
        },
        notes: {
          'osc1.shape': 'warm.',
          'mix.noise': 'the slap.',
          'vcf.reso': 'warm.',
        },
        listen: 'a tone.',
      },
      {
        title: 'Patch ENV 2 → ATT1 IN, ATT 1 → OSC 1+2',
        module: 'patch',
        why: 'Envelope 2 through Attenuator 1 bends the pitch down after each hit. ENV 2 → ATT1 IN: envelope. ATT 1 out → OSC 1+2: bends the pitch.',
        set: {
          'att.1': 3,
          'env2.a': 0,
          'env2.d': 3.5,
          'env2.s': 0,
          'env2.r': 3,
        },
        notes: {
          'att.1': 'a few semitones.',
          'env2.r': 'short.',
        },
        cables: [
          ['j.env2', 'j.att1In'],
          ['j.att1', 'j.osc12In'],
        ],
        listen: 'a "boing" on each hit.',
      },
      {
        title: 'Hit',
        module: 'amp',
        why: 'A short hit.',
        set: {
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 0,
          'env1.r': 4,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'a short hit.',
        },
        listen: 'a groove of conga hits.',
      },
    ],
    context: {
      'att.1': 'How far each hit bends.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Raise to 4.5',
        hear: 'A talking-drum bend.',
      },
      {
        id: 'mix.noise',
        try: 'Raise to 5',
        hear: 'A harder, slapped hit.',
      },
    ],
  },
  {
    id: 'slide-whistle',
    name: 'Slide Whistle',
    ref: 'A pure, breathy whistle that swoops between every note, as cartoon slide whistles do',
    artist: 'Cartoon sound effects',
    tags: ['fx', 'cartoon', 'novelty'],
    level: 1,
    blurb: 'A pure, airy whistle that swoops up and down between every note.',
    how: 'A slide whistle is a tube with a plunger: pure tone, breathy, and every note slides. A sine with breath and a long portamento.',
    bpm: 90,
    riff: [
      [0, 60, 1],
      [1, 84, 1],
      [2, 67, 1],
      [3, 91, 1],
    ],
    steps: [
      {
        title: 'A whistle',
        module: 'osc',
        why: 'A sine and breath.',
        set: {
          'osc1.shape': 4,
          'mix.noise': 1.5,
          'vcf.freq': 8.5,
          'od.drive': 1,
        },
        notes: {
          'osc1.shape': 'pure.',
          'mix.noise': 'breath.',
          'vcf.freq': 'open.',
        },
        listen: 'a whistle.',
      },
      {
        title: 'The plunger',
        module: 'glide',
        why: 'A long portamento.',
        set: {
          'porta.time': 5,
          'env1.a': 2,
          'env1.d': 5,
          'env1.s': 10,
          'env1.r': 4,
        },
        notes: {
          'porta.time': 'long swoops.',
          'env1.r': 'breathed.',
        },
        listen: '"whooop" up and down.',
      },
    ],
    context: {
      'porta.time': 'How long each swoop takes.',
    },
    tweaks: [
      {
        id: 'porta.time',
        try: 'Raise to 7',
        hear: 'Slower, sillier swoops.',
      },
      {
        id: 'mix.noise',
        try: 'Raise to 3',
        hear: 'A breathier, cheaper whistle.',
      },
    ],
  },
  {
    id: 'calliope-circus',
    name: 'Steam Calliope',
    ref: 'A shrill, wheezing whistle organ, never quite in tune, for fairground oom-pah tunes',
    artist: 'Fairground organs',
    tags: ['keys', 'circus', 'novelty'],
    level: 2,
    blurb: 'A shrill, wheezing, slightly out-of-tune whistle organ for oom-pah tunes.',
    how: 'A calliope is a row of steam whistles, loud, breathy and never quite in tune. Two narrow pulses a little out of tune, with breath, a fast wobble and PARAPHONIC for two-note harmony.',
    bpm: 140,
    riff: [
      [0, 72, 0.5],
      [0, 64, 0.5],
      [0.5, 76, 0.5],
      [0.5, 67, 0.5],
      [1, 79, 1],
      [1, 72, 1],
      [2, 77, 0.5],
      [2, 69, 0.5],
      [2.5, 76, 0.5],
      [2.5, 67, 0.5],
      [3, 74, 1],
      [3, 65, 1],
    ],
    steps: [
      {
        title: 'Whistles',
        module: 'osc',
        why: 'Two narrow pulses, a little out of tune, paraphonic.',
        set: {
          'osc1.shape': 1,
          'osc1.width': 3,
          'osc2.shape': 1,
          'osc2.width': 3,
          'osc2.tune': 0.15,
          'osc.mix': 0,
          'osc.para': true,
          'mix.noise': 2,
        },
        notes: {
          'osc2.width': 'shrill.',
          'osc2.tune': 'a little sharp.',
          'osc.mix': 'equal.',
          'osc.para': 'two-note harmony.',
          'mix.noise': 'steam.',
        },
        listen: 'shrill whistles.',
      },
      {
        title: 'Bright',
        module: 'filter',
        why: 'An open VCF.',
        set: {
          'vcf.freq': 8.5,
          'vcf.reso': 1,
        },
        notes: {
          'vcf.freq': 'shrill.',
          'vcf.reso': 'a little edge.',
        },
        listen: 'a piercing tone.',
      },
      {
        title: 'Patch ATT 2 → OSC 1+2',
        module: 'patch',
        why: 'Attenuator 2 carries the LFO (low-frequency oscillator) by default. Patched into both oscillators’ pitch, it is vibrato, and the ATT 2 knob is its depth. (It also feeds pulse width, which only changes the pulse and tone-mod shapes.) ATT 2 out → OSC 1+2: the LFO, scaled by ATT 2, to pitch.',
        set: {
          'att.2': 1.5,
          'lfo.rate': 5.4,
          'lfo.shape': 0,
        },
        notes: {
          'att.2': 'vibrato depth.',
          'lfo.shape': 'a smooth sine wobble.',
        },
        cables: [['j.att2', 'j.osc12In']],
        listen: 'a fast, wheezy wobble.',
      },
      {
        title: 'Steam',
        module: 'amp',
        why: 'Quick on and off.',
        set: {
          'env1.a': 1,
          'env1.d': 5,
          'env1.s': 10,
          'env1.r': 3,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'puffs.',
        },
        listen: 'a jolly fairground tune.',
      },
    ],
    context: {
      'osc2.tune': 'How out of tune the whistles are.',
    },
    tweaks: [
      {
        id: 'osc2.tune',
        try: 'Raise to 0.3',
        hear: 'A badly maintained calliope.',
      },
      {
        id: 'att.2',
        try: 'Raise to 2.5',
        hear: 'A wilder wobble.',
      },
    ],
  },
  {
    id: 'born-slippy-bass',
    name: 'Rolling Rave Bass',
    ref: 'A rolling bass pulse whose fast echoes fill every gap, the kind that carries Underworld’s long rave tracks',
    artist: 'Underworld',
    tags: ['bass', 'techno', 'rave', '90s'],
    level: 1,
    blurb: 'A rolling, driving bass pulse that pushes a long rave track forward.',
    how: 'A sawtooth and a pulse an octave down, through a filter with a short pluck, overdriven a little, with a fast echo that fills the gaps between notes so the bass rolls.',
    bpm: 136,
    riff: [
      [0, 40, 0.4],
      [0.5, 40, 0.4],
      [1, 40, 0.4],
      [1.5, 43, 0.4],
      [2, 40, 0.4],
      [2.5, 40, 0.4],
      [3, 38, 0.4],
      [3.5, 40, 0.4],
    ],
    steps: [
      {
        title: 'Saw and pulse',
        module: 'osc',
        why: 'A sawtooth and a pulse an octave lower.',
        set: {
          'osc1.shape': 2,
          'osc1.range': '16',
          'osc2.shape': 1,
          'osc2.range': '32',
          'osc.mix': -1,
        },
        notes: {
          'osc2.range': 'thick.',
          'osc.mix': 'saw on top.',
        },
        listen: 'a thick bass.',
      },
      {
        title: 'Pluck',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) with a short pluck from Envelope 2.',
        set: {
          'vcf.freq': 5,
          'vcf.reso': 3,
          'vcf.envDepth': 4,
          'env2.a': 0,
          'env2.d': 4.5,
          'env2.s': 1,
          'env2.r': 3,
        },
        notes: {
          'vcf.freq': 'dark.',
          'vcf.reso': 'a little bite.',
          'vcf.envDepth': 'a pluck on each note.',
        },
        listen: 'a driving pulse.',
      },
      {
        title: 'Roll',
        module: 'fx',
        why: 'Short notes, drive and a fast echo.',
        set: {
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 6,
          'env1.r': 3,
          'od.drive': 3,
          'delay.time': 6.4,
          'delay.repeats': 3,
          'delay.mix': 2.5,
        },
        notes: {
          'env1.r': 'short.',
          'od.drive': 'warm grit.',
          'delay.mix': 'an echo between notes.',
        },
        listen: 'a rolling, hypnotic bass.',
      },
    ],
    context: {
      'delay.time': 'Fills the gaps between bass notes.',
    },
    tweaks: [
      {
        id: 'vcf.envDepth',
        try: 'Raise to 6',
        hear: 'A brighter, more urgent bass.',
      },
      {
        id: 'delay.mix',
        try: 'Raise to 4',
        hear: 'More roll between notes.',
      },
    ],
  },
  {
    id: 'drexciya-bubble-bass',
    name: 'Aquatic Electro Bass',
    ref: 'A wet, restless electro bass with a new squelch on every note: Drexciya’s aquatic Detroit sound',
    artist: 'Drexciya',
    tags: ['bass', 'electro', 'detroit', '90s'],
    level: 3,
    blurb: 'A wet, bubbling electro bass where every note squelches slightly differently.',
    how: 'Drexciya’s electro is aquatic and restless. MIDI GATE clocks the S&H (sample and hold), so it takes one new random reading per note, and that reading, patched into FREQ MOD, moves the cutoff. Each note gets its own squelch.',
    bpm: 126,
    riff: [
      [0, 36, 0.3],
      [0.5, 36, 0.3],
      [0.75, 48, 0.2],
      [1.5, 39, 0.3],
      [2, 36, 0.3],
      [2.5, 43, 0.3],
      [3, 41, 0.3],
      [3.5, 39, 0.3],
    ],
    steps: [
      {
        title: 'A pulse bass',
        module: 'osc',
        why: 'A pulse an octave down.',
        set: {
          'osc1.shape': 1,
          'osc1.width': 4,
          'osc1.range': '16',
        },
        notes: {
          'osc1.range': 'hollow.',
        },
        listen: 'a hollow bass.',
      },
      {
        title: 'Squelch',
        module: 'filter',
        why: 'A resonant filter with a quick pluck.',
        set: {
          'vcf.freq': 4.5,
          'vcf.reso': 6.5,
          'vcf.envDepth': 4,
          'env2.a': 0,
          'env2.d': 4,
          'env2.s': 0,
          'env2.r': 3,
        },
        notes: {
          'vcf.freq': 'dark.',
          'vcf.reso': 'wet and squelchy.',
          'vcf.envDepth': 'a "bloop".',
        },
        listen: 'a bubbling bass.',
      },
      {
        title: 'Patch S&H → FREQ MOD, MIDI GATE → S&H CLOCK',
        module: 'patch',
        why: 'The keyboard gate clocks the S&H once per note, and the random reading moves the cutoff. S&H → FREQ MOD: random cutoff. MIDI GATE → S&H CLOCK: one reading per note.',
        set: {
          'vcf.modDepth': 3,
        },
        notes: {
          'vcf.modDepth': 'how far each note’s cutoff can wander.',
        },
        cables: [
          ['j.sh', 'j.freqMod'],
          ['j.midiGate', 'j.shClock'],
        ],
        listen: 'every note squelching differently.',
      },
      {
        title: 'Short',
        module: 'amp',
        why: 'Short notes.',
        set: {
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 4,
          'env1.r': 3,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'tight.',
        },
        listen: 'a restless, aquatic bass line.',
      },
    ],
    context: {
      'vcf.modDepth': 'How differently each note squelches.',
    },
    tweaks: [
      {
        id: 'vcf.modDepth',
        try: 'Raise to 5',
        hear: 'Wilder variation between notes.',
      },
      {
        id: 'vcf.reso',
        try: 'Raise to 8',
        hear: 'A wetter, more bubbling bass.',
      },
    ],
  },
  {
    id: 'open-eye-pulse',
    name: 'Pulsing Distorted Bass',
    ref: 'Thick, distorted bass that throbs steadily under a held note, like the pulse driving Jon Hopkins’s "Open Eye Signal"',
    artist: 'Jon Hopkins',
    tags: ['bass', 'electronica', 'techno', '2010s'],
    level: 3,
    blurb: 'A thick, distorted bass that throbs in a steady pulse while you hold a note.',
    how: '"Open Eye Signal" is built on a gritty, pulsing bass that keeps throbbing. The LFO is patched into VCA CV in place of Envelope 1, so a held note pulses on its own, and the overdrive is pushed hard.',
    bpm: 118,
    riff: [
      [0, 33, 4],
      [4, 31, 4],
    ],
    steps: [
      {
        title: 'Thick tones',
        module: 'osc',
        why: 'Two detuned sawtooths, low.',
        set: {
          'osc1.shape': 2,
          'osc1.range': '16',
          'osc2.shape': 2,
          'osc2.range': '16',
          'osc2.tune': 0.1,
          'osc.mix': 0,
        },
        notes: {
          'osc2.tune': 'thick.',
          'osc.mix': 'equal.',
        },
        listen: 'a thick bass.',
      },
      {
        title: 'Grit',
        module: 'filter',
        why: 'Dark filter and heavy drive. DRIVE 7.5, overdrive TONE 4, overdrive LEVEL 7.',
        set: {
          'vcf.freq': 5.5,
          'vcf.reso': 3,
          'od.drive': 7.5,
          'od.tone': 4,
          'od.level': 7,
        },
        notes: {
          'vcf.freq': 'dark.',
          'vcf.reso': 'a growl.',
          'od.level': 'heavy distortion.',
        },
        listen: 'a gritty growl.',
      },
      {
        title: 'Patch LFO → VCA CV',
        module: 'patch',
        why: 'The LFO replaces Envelope 1 at the amplifier, so the loudness throbs. LFO → VCA CV: throbs the loudness.',
        set: {
          'lfo.rate': 4.6,
          'lfo.shape': 0,
          'lfo.keySync': true,
          'vca.bias': 1,
        },
        notes: {
          'lfo.shape': 'about four throbs a second.',
          'lfo.keySync': 'restarts with each note.',
          'vca.bias': 'a little level between throbs.',
        },
        cables: [['j.lfo', 'j.vcaCv']],
        listen: 'a steady, pulsing throb.',
      },
    ],
    context: {
      'lfo.rate': 'The throb rate.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Raise to 5.2',
        hear: 'A faster, more urgent pulse.',
      },
      {
        id: 'od.drive',
        try: 'Raise to 9.5',
        hear: 'A shredded, broken bass.',
      },
    ],
  },
  {
    id: 'glue-rave-pad',
    name: 'Nostalgic Rave Pad',
    ref: 'A wistful, slightly wobbly pad breathing through a soft filter, the hazy rave nostalgia of Bicep’s "Glue"',
    artist: 'Bicep',
    tags: ['pad', 'electronica', 'uk garage', '2010s'],
    level: 2,
    blurb: 'A wistful, slightly wobbly pad with a soft filter breathing and long echoes.',
    how: 'Bicep’s "Glue" uses a melancholic, hazy pad. Two detuned sawtooths through a soft filter that the LFO slowly opens and closes, with long echoes, give a hazy, nostalgic chord.',
    bpm: 65,
    riff: [
      [0, 57, 4],
      [0, 64, 4],
      [4, 55, 4],
      [4, 62, 4],
    ],
    steps: [
      {
        title: 'Two voices',
        module: 'osc',
        why: 'Detuned sawtooths, paraphonic for two-note chords.',
        set: {
          'osc1.shape': 2,
          'osc2.shape': 2,
          'osc2.tune': 0.08,
          'osc.mix': 0,
          'osc.para': true,
        },
        notes: {
          'osc2.tune': 'warm.',
          'osc.mix': 'equal.',
          'osc.para': 'two notes.',
        },
        listen: 'a warm interval.',
      },
      {
        title: 'Breathing filter',
        module: 'filter',
        why: 'The LFO slowly moves the cutoff through MOD DEPTH.',
        set: {
          'vcf.freq': 6,
          'vcf.reso': 2,
          'vcf.modDepth': 2.5,
          'lfo.rate': 2,
          'lfo.shape': 1,
        },
        notes: {
          'vcf.freq': 'soft.',
          'vcf.reso': 'a slight glow.',
          'lfo.shape': 'a slow breath.',
        },
        listen: 'a breathing pad.',
      },
      {
        title: 'Haze',
        module: 'amp',
        why: 'Slow attack and long echoes.',
        set: {
          'env1.a': 6,
          'env1.d': 8,
          'env1.s': 10,
          'env1.r': 7.5,
          'delay.time': 9,
          'delay.repeats': 6,
          'delay.mix': 3.5,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'a slow swell.',
          'delay.mix': 'long echoes.',
        },
        listen: 'a hazy, wistful pad.',
      },
    ],
    context: {
      'vcf.modDepth': 'How much the pad breathes.',
    },
    tweaks: [
      {
        id: 'vcf.modDepth',
        try: 'Raise to 4',
        hear: 'More obvious breathing.',
      },
      {
        id: 'osc2.tune',
        try: 'Raise to 0.2',
        hear: 'A wobblier, more detuned haze.',
      },
    ],
  },
  {
    id: 'silk-road-lead',
    name: 'Silk Road Lead',
    ref: 'A soaring, flute-like synth lead with a slow swell, gentle vibrato and long echoes, as Kitaro plays on "Silk Road"',
    artist: 'Kitaro',
    tags: ['lead', 'new age', 'ambient', '80s'],
    level: 2,
    blurb: 'A soaring, flute-like lead with a soft swell, slow vibrato and long echoes.',
    how: 'Kitaro’s melodies float over vast landscapes. A triangle with a quiet sawtooth, a gentle swell, a slow vibrato through Attenuator 2 and long, soft echoes.',
    bpm: 66,
    riff: [
      [0, 69, 2],
      [2, 72, 1],
      [3, 74, 1],
      [4, 76, 3],
      [7, 74, 1],
    ],
    steps: [
      {
        title: 'Soft tone',
        module: 'osc',
        why: 'A triangle and a quiet sawtooth.',
        set: {
          'osc1.shape': 3,
          'osc2.shape': 2,
          'osc.mix': -3,
          'vcf.freq': 7,
        },
        notes: {
          'osc2.shape': 'soft with a little edge.',
          'osc.mix': 'mostly triangle.',
          'vcf.freq': 'soft.',
        },
        listen: 'a flute-like tone.',
      },
      {
        title: 'Swell',
        module: 'amp',
        why: 'A soft attack.',
        set: {
          'env1.a': 5.5,
          'env1.d': 7,
          'env1.s': 10,
          'env1.r': 6.5,
          'porta.time': 2,
        },
        notes: {
          'env1.r': 'swells in.',
          'porta.time': 'small slides.',
        },
        listen: 'a floating line.',
      },
      {
        title: 'Patch ATT 2 → OSC 1+2',
        module: 'patch',
        why: 'Attenuator 2 carries the LFO (low-frequency oscillator) by default. Patched into both oscillators’ pitch, it is vibrato, and the ATT 2 knob is its depth. (It also feeds pulse width, which only changes the pulse and tone-mod shapes.) ATT 2 out → OSC 1+2: the LFO, scaled by ATT 2, to pitch.',
        set: {
          'att.2': 1.2,
          'lfo.rate': 4.3,
          'lfo.shape': 0,
        },
        notes: {
          'att.2': 'vibrato depth.',
          'lfo.shape': 'a smooth sine wobble.',
        },
        cables: [['j.att2', 'j.osc12In']],
        listen: 'a slow, singing vibrato.',
      },
      {
        title: 'Echoes',
        module: 'fx',
        why: 'Long echoes.',
        set: {
          'delay.time': 9.5,
          'delay.repeats': 5,
          'delay.mix': 3.5,
          'od.drive': 1,
        },
        notes: {
          'delay.mix': 'vast.',
        },
        listen: 'a melody across a landscape.',
      },
    ],
    context: {
      'att.2': 'Vibrato depth.',
    },
    tweaks: [
      {
        id: 'att.2',
        try: 'Raise to 2',
        hear: 'A wider, more emotional vibrato.',
      },
      {
        id: 'delay.repeats',
        try: 'Raise to 7',
        hear: 'An even vaster space.',
      },
    ],
  },
  {
    id: 'rydeen-lead',
    name: 'Bright Techno-Pop Lead',
    ref: 'Yellow Magic Orchestra’s "Rydeen" in a nutshell: a bright, cheerful square lead with a quick, light vibrato',
    artist: 'Yellow Magic Orchestra',
    tags: ['lead', 'techno-pop', 'city pop', '70s'],
    level: 1,
    blurb: 'A bright, cheerful square lead with a fast, light vibrato.',
    how: 'YMO’s leads are bright, square and joyful. A pulse wave at square width through an open filter, with a quick, light vibrato.',
    bpm: 140,
    riff: [
      [0, 72, 0.5],
      [0.5, 74, 0.5],
      [1, 76, 0.5],
      [1.5, 79, 0.5],
      [2, 81, 1],
      [3, 79, 0.5],
      [3.5, 76, 0.5],
    ],
    steps: [
      {
        title: 'Square',
        module: 'osc',
        why: 'A pulse at its centre width is a square.',
        set: {
          'osc1.shape': 1,
          'osc1.width': 5,
          'vcf.freq': 8,
        },
        notes: {
          'osc1.width': 'hollow and bright.',
          'vcf.freq': 'open.',
        },
        listen: 'a bright square.',
      },
      {
        title: 'Clean',
        module: 'amp',
        why: 'Clean notes.',
        set: {
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 10,
          'env1.r': 4,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'clean.',
        },
        listen: 'a cheerful line.',
      },
      {
        title: 'Patch ATT 2 → OSC 1+2',
        module: 'patch',
        why: 'Attenuator 2 carries the LFO (low-frequency oscillator) by default. Patched into both oscillators’ pitch, it is vibrato, and the ATT 2 knob is its depth. (It also feeds pulse width, which only changes the pulse and tone-mod shapes.) ATT 2 out → OSC 1+2: the LFO, scaled by ATT 2, to pitch.',
        set: {
          'att.2': 0.8,
          'lfo.rate': 5.2,
          'lfo.shape': 0,
        },
        notes: {
          'att.2': 'vibrato depth.',
          'lfo.shape': 'a smooth sine wobble.',
        },
        cables: [['j.att2', 'j.osc12In']],
        listen: 'a fast, light vibrato.',
      },
    ],
    context: {
      'osc1.width': 'Square at 5; thinner either side.',
    },
    tweaks: [
      {
        id: 'osc1.width',
        try: 'Lower to 2',
        hear: 'A thinner, nasal lead.',
      },
      {
        id: 'att.2',
        try: 'Raise to 1.5',
        hear: 'A wobblier, cartoonish vibrato.',
      },
    ],
  },
  {
    id: 'solaris-shimmer',
    name: 'Glassy Shimmer',
    ref: 'A glassy, steel-drum-like shimmer that blooms into long echoes, for floating film-score ambience',
    artist: 'Ambient film scores',
    tags: ['keys', 'film score', 'ambient', '2000s'],
    level: 3,
    blurb: 'A shimmering, glassy, steel-drum-like tone that blooms into long echoes.',
    how: 'Floating film scores often lean on glassy tones. A light amount of FM (Oscillator 2 through Attenuator 1 into Oscillator 1) gives a metallic shimmer, a soft attack takes away the strike, and long echoes multiply it.',
    bpm: 60,
    riff: [
      [0, 64, 1],
      [1, 71, 1],
      [2, 69, 2],
      [4, 64, 1],
      [5, 67, 1],
      [6, 66, 2],
    ],
    steps: [
      {
        title: 'Glass',
        module: 'osc',
        why: 'Two sines; Oscillator 2 slightly above an octave, only modulating. OSC 2 out → ATT1 IN: the modulator. ATT 1 out → OSC 1: bends the carrier.',
        set: {
          'osc1.shape': 4,
          'osc2.shape': 4,
          'osc2.tune': 0.4,
          'osc2.range': '8',
          'osc1.range': '16',
          'osc.mix': -5,
          'vcf.freq': 9,
          'att.1': 4.5,
        },
        notes: {
          'osc1.range': 'a slightly stretched octave.',
          'osc.mix': 'only Oscillator 1 heard.',
          'vcf.freq': 'open.',
          'att.1': 'light FM.',
        },
        cables: [
          ['j.osc2', 'j.att1In'],
          ['j.att1', 'j.osc1In'],
        ],
        listen: 'a shimmering tone.',
      },
      {
        title: 'Bloom',
        module: 'amp',
        why: 'A soft attack and long ring.',
        set: {
          'env1.a': 4,
          'env1.d': 9,
          'env1.s': 3,
          'env1.r': 8,
        },
        notes: {
          'env1.r': 'blooms in.',
        },
        listen: 'glassy notes appearing.',
      },
      {
        title: 'Space',
        module: 'fx',
        why: 'Long echoes.',
        set: {
          'delay.time': 9.2,
          'delay.repeats': 6.5,
          'delay.mix': 4,
          'od.drive': 1,
        },
        notes: {
          'delay.mix': 'a long tail.',
        },
        listen: 'a floating, alien atmosphere.',
      },
    ],
    context: {
      'att.1': 'The amount of shimmer.',
      'osc2.tune': 'Stretches the octave, which makes it metallic.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Raise to 6.5',
        hear: 'A clangier, more metallic shimmer.',
      },
      {
        id: 'osc2.tune',
        try: 'Set to 0',
        hear: 'A pure octave: softer, more organ-like.',
      },
    ],
  },
  {
    id: 'eple-pluck',
    name: 'Playful Pluck',
    ref: 'A bright, bouncy pluck with a playful dotted echo, made for a cheerful hook like Röyksopp’s "Eple"',
    artist: 'Röyksopp',
    tags: ['pluck', 'downtempo', 'electronica', '2000s'],
    level: 1,
    blurb: 'A cute, bright, bouncy pluck with a playful echo.',
    how: '"Eple" has a cheerful, bouncy melody. A triangle–sine blend with a quick, resonant pluck and a dotted echo.',
    bpm: 110,
    riff: [
      [0, 76, 0.25],
      [0.5, 79, 0.25],
      [1, 84, 0.25],
      [1.5, 81, 0.5],
      [2, 79, 0.25],
      [2.5, 76, 0.25],
      [3, 74, 0.5],
    ],
    steps: [
      {
        title: 'Soft',
        module: 'osc',
        why: 'A triangle–sine blend. Osc 1 SHAPE 3.5 (triangle–sine blend).',
        set: {
          'osc1.shape': 3.5,
        },
        notes: {
          'osc1.shape': 'soft.',
        },
        listen: 'a soft tone.',
      },
      {
        title: 'Pluck',
        module: 'filter',
        why: 'A resonant pluck.',
        set: {
          'vcf.freq': 6,
          'vcf.reso': 4,
          'vcf.envDepth': 3.5,
          'env2.a': 0,
          'env2.d': 4,
          'env2.s': 0,
          'env2.r': 3,
        },
        notes: {
          'vcf.freq': 'soft.',
          'vcf.reso': 'bouncy.',
          'vcf.envDepth': 'a quick pluck.',
        },
        listen: 'a bouncy pluck.',
      },
      {
        title: 'Short and echoed',
        module: 'amp',
        why: 'Short notes and a dotted echo.',
        set: {
          'env1.a': 0,
          'env1.d': 6,
          'env1.s': 0,
          'env1.r': 5,
          'delay.time': 8.5,
          'delay.repeats': 3.5,
          'delay.mix': 3,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'plucked.',
          'delay.mix': 'a dotted echo.',
        },
        listen: 'a playful melody.',
      },
    ],
    context: {
      'vcf.reso': 'How bouncy the pluck is.',
    },
    tweaks: [
      {
        id: 'vcf.reso',
        try: 'Raise to 6',
        hear: 'A boingier, more squelchy pluck.',
      },
      {
        id: 'delay.mix',
        try: 'Raise to 5',
        hear: 'Echoes that bounce around more.',
      },
    ],
  },
  {
    id: 'for-an-angel-pluck',
    name: 'Trance Pluck',
    ref: 'Short, bright, euphoric plucks whose dotted echo makes the rhythm: Paul van Dyk’s "For an Angel" trance lift',
    artist: 'Paul van Dyk',
    tags: ['pluck', 'trance', '90s'],
    level: 1,
    blurb: 'A bright, short, euphoric pluck with a rhythmic echo.',
    how: 'Trance plucks are bright and short, and the echo makes the rhythm. Two detuned sawtooths with a quick filter pluck and a dotted-eighth echo.',
    bpm: 138,
    riff: [
      [0, 69, 0.25],
      [0.5, 72, 0.25],
      [1, 76, 0.25],
      [1.5, 72, 0.25],
      [2, 71, 0.25],
      [2.5, 74, 0.25],
      [3, 79, 0.25],
      [3.5, 74, 0.25],
    ],
    steps: [
      {
        title: 'Detuned saws',
        module: 'osc',
        why: 'Two sawtooths slightly apart.',
        set: {
          'osc1.shape': 2,
          'osc2.shape': 2,
          'osc2.tune': 0.12,
          'osc.mix': 0,
        },
        notes: {
          'osc2.tune': 'wide.',
          'osc.mix': 'equal.',
        },
        listen: 'a wide, bright tone.',
      },
      {
        title: 'Pluck',
        module: 'filter',
        why: 'A fast filter pluck.',
        set: {
          'vcf.freq': 5.5,
          'vcf.reso': 2,
          'vcf.envDepth': 5,
          'env2.a': 0,
          'env2.d': 4,
          'env2.s': 0,
          'env2.r': 3,
        },
        notes: {
          'vcf.freq': 'dark at rest.',
          'vcf.reso': 'a slight edge.',
          'vcf.envDepth': 'a bright pluck.',
        },
        listen: 'a bright pluck.',
      },
      {
        title: 'Echo',
        module: 'fx',
        why: 'Short notes, dotted echo.',
        set: {
          'env1.a': 0,
          'env1.d': 5.5,
          'env1.s': 0,
          'env1.r': 4.5,
          'delay.time': 8.4,
          'delay.repeats': 4.5,
          'delay.mix': 3.5,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'short.',
          'delay.mix': 'a dotted echo.',
        },
        listen: 'a euphoric, rolling riff.',
      },
    ],
    context: {
      'delay.time': 'Sets the echo rhythm.',
    },
    tweaks: [
      {
        id: 'vcf.envDepth',
        try: 'Raise to 7',
        hear: 'A brighter, more cutting pluck.',
      },
      {
        id: 'delay.repeats',
        try: 'Raise to 6',
        hear: 'A longer, more rolling echo.',
      },
    ],
  },
  {
    id: 'assimilate-grind',
    name: 'Industrial Filter-FM Grind',
    ref: 'Harsh, metallic bass grind from a filter shaken at audio rate, the industrial snarl of Skinny Puppy’s "Assimilate"',
    artist: 'Skinny Puppy',
    tags: ['bass', 'industrial', 'ebm', '80s'],
    level: 3,
    blurb:
      'A harsh, metallic, grinding bass where the filter itself is being shaken at audio rate.',
    how: 'Patching an oscillator into FREQ MOD moves the cutoff at audio rate. Here Oscillator 2, slightly detuned from Oscillator 1, is only used for that, and MOD DEPTH sets how hard. The result is a metallic, grinding growl, pushed further by the overdrive.',
    bpm: 120,
    riff: [
      [0, 36, 0.4],
      [0.5, 36, 0.4],
      [1, 39, 0.4],
      [1.5, 36, 0.4],
      [2, 41, 0.4],
      [2.5, 39, 0.4],
      [3, 36, 0.8],
    ],
    steps: [
      {
        title: 'A bass and a modulator',
        module: 'osc',
        why: 'Oscillator 1 is heard; Oscillator 2, a little sharp, only modulates.',
        set: {
          'osc1.shape': 2,
          'osc1.range': '16',
          'osc2.shape': 1,
          'osc2.range': '16',
          'osc2.tune': 0.3,
          'osc.mix': -5,
        },
        notes: {
          'osc2.tune': 'saw and pulse.',
          'osc.mix': 'only Oscillator 1 heard.',
        },
        listen: 'a saw bass.',
      },
      {
        title: 'Patch OSC 2 → FREQ MOD',
        module: 'patch',
        why: 'Oscillator 2 replaces the LFO at the cutoff input, so the filter moves at audio rate. OSC 2 out → FREQ MOD: shakes the filter at audio rate.',
        set: {
          'vcf.freq': 5,
          'vcf.reso': 5,
          'vcf.modDepth': 5,
        },
        notes: {
          'vcf.freq': 'dark.',
          'vcf.reso': 'resonant: metallic.',
          'vcf.modDepth': 'strong filter FM.',
        },
        cables: [['j.osc2', 'j.freqMod']],
        listen: 'a metallic, grinding tone.',
      },
      {
        title: 'Harsh',
        module: 'fx',
        why: 'Heavy overdrive, short notes. DRIVE 7, overdrive TONE 6.',
        set: {
          'od.drive': 7,
          'od.tone': 6,
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 6,
          'env1.r': 3,
        },
        notes: {
          'od.tone': 'harsh.',
          'env1.r': 'tight.',
        },
        listen: 'an industrial grind.',
      },
    ],
    context: {
      'vcf.modDepth': 'How hard Oscillator 2 shakes the filter.',
    },
    tweaks: [
      {
        id: 'vcf.modDepth',
        try: 'Raise to 7.5',
        hear: 'A noisier, more metallic grind.',
      },
      {
        id: 'osc2.tune',
        try: 'Raise to 1',
        hear: 'A sourer, beating grind.',
      },
    ],
  },
  {
    id: 'gantz-graf-glitch',
    name: 'Glitch Crunch',
    ref: 'Stuttering, bit-crushed crunch that leaps between random pitches, close to the mangled machinery of Autechre’s "Gantz Graf"',
    artist: 'Autechre',
    tags: ['fx', 'idm', 'glitch', '2000s'],
    level: 3,
    blurb: 'A crunching, stuttering, bit-crushed texture that jumps between random pitches.',
    how: 'Autechre’s sounds are mangled and machine-like. Oscillator 2, in its wide range and tuned down to a buzz, clocks the S&H very fast. The S&H’s random readings go through Attenuator 1 to both oscillators’ pitch, so the pitch jumps around many times a second: a crunching, bit-crushed glitch.',
    bpm: 90,
    riff: [
      [0, 48, 1],
      [1.5, 53, 0.5],
      [2, 46, 1],
      [3.25, 55, 0.5],
    ],
    steps: [
      {
        title: 'A harsh source',
        module: 'osc',
        why: 'A pulse is heard; Oscillator 2 is a fast clock. Osc 2 RANGE wide, Osc 2 TUNE −2.5, Osc 2 SHAPE 1 (pulse).',
        set: {
          'osc1.shape': 1,
          'osc1.width': 3,
          'osc.mix': -5,
          'osc2.range': 'wide',
          'osc2.tune': -2.5,
          'osc2.shape': 1,
          'vcf.freq': 8,
          'vcf.reso': 3,
        },
        notes: {
          'osc1.width': 'harsh.',
          'osc.mix': 'only Oscillator 1 heard.',
          'osc2.shape': 'Oscillator 2 slowed to a fast buzz, used as a clock.',
          'vcf.reso': 'bright.',
        },
        listen: 'a harsh tone.',
      },
      {
        title: 'Patch OSC 2 → S&H CLOCK, S&H → ATT1 IN, ATT 1 → OSC 1+2',
        module: 'patch',
        why: 'Oscillator 2 clocks the S&H; the random readings, scaled by Attenuator 1, jump the pitch. OSC 2 out → S&H CLOCK: a very fast clock. S&H → ATT1 IN: random readings. ATT 1 out → OSC 1+2: jumps the pitch.',
        set: {
          'att.1': 4,
          'sh.glide': 0,
        },
        notes: {
          'att.1': 'jumps of several semitones.',
          'sh.glide': 'hard steps.',
        },
        cables: [
          ['j.osc2', 'j.shClock'],
          ['j.sh', 'j.att1In'],
          ['j.att1', 'j.osc12In'],
        ],
        listen: 'a stuttering, glitching texture.',
      },
      {
        title: 'Clipped',
        module: 'amp',
        why: 'Short, clipped bursts.',
        set: {
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 3,
          'env1.r': 2,
          'od.drive': 5,
        },
        notes: {
          'env1.r': 'clipped.',
          'od.drive': 'crunch.',
        },
        listen: 'mechanical, glitching bursts.',
      },
    ],
    context: {
      'osc2.tune': 'With RANGE wide, this is the clock speed.',
      'att.1': 'How far the pitch jumps.',
    },
    tweaks: [
      {
        id: 'osc2.tune',
        try: 'Lower to -3.5',
        hear: 'A slower clock: distinct random steps.',
      },
      {
        id: 'att.1',
        try: 'Raise to 6',
        hear: 'Wilder, wider jumps.',
      },
    ],
  },
  {
    id: 'scary-monsters-growl',
    name: 'Sync Growl Bass',
    ref: 'A snarling sync bass that yaps in rhythm, the talking growl of Skrillex’s "Scary Monsters and Nice Sprites"',
    artist: 'Skrillex',
    tags: ['bass', 'dubstep', 'brostep', '2010s'],
    level: 3,
    blurb: 'A snarling, talking, distorted bass that yaps rhythmically.',
    how: 'Brostep basses "talk" because their harmonics are swept rhythmically. OSC SYNC makes Oscillator 2’s tuning change its tone, not its pitch. The LFO through Attenuator 2 into OSC 2 sweeps that tone, and the same LFO moves the filter, all through heavy overdrive.',
    bpm: 140,
    riff: [
      [0, 31, 1],
      [1, 31, 0.5],
      [1.5, 34, 0.5],
      [2, 31, 1],
      [3, 36, 1],
    ],
    steps: [
      {
        title: 'Synced saws',
        module: 'osc',
        why: 'With OSC SYNC on, Oscillator 2 follows Oscillator 1’s pitch and its TUNE changes the tone.',
        set: {
          'osc1.shape': 2,
          'osc1.range': '16',
          'osc2.shape': 2,
          'osc2.range': '16',
          'osc.sync': true,
          'osc2.tune': 2,
          'osc.mix': 2,
        },
        notes: {
          'osc2.range': 'saws.',
          'osc.sync': 'hard sync.',
          'osc2.tune': 'a nasal sync tone.',
          'osc.mix': 'mostly the synced oscillator.',
        },
        listen: 'a nasal, tearing tone.',
      },
      {
        title: 'Patch ATT 2 → OSC 2',
        module: 'patch',
        why: 'The LFO through Attenuator 2 sweeps Oscillator 2’s sync tone. ATT 2 out → OSC 2: sweeps the sync tone.',
        set: {
          'att.2': 7,
          'lfo.rate': 4.4,
          'lfo.shape': 3,
          'lfo.keySync': true,
        },
        notes: {
          'att.2': 'a wide sweep.',
          'lfo.keySync': 'a square, a couple of times a second, starting with each note.',
        },
        cables: [['j.att2', 'j.osc2In']],
        listen: '"yah-yah-yah".',
      },
      {
        title: 'Talking filter',
        module: 'filter',
        why: 'The LFO also moves the cutoff through MOD DEPTH.',
        set: {
          'vcf.freq': 6,
          'vcf.reso': 4,
          'vcf.modDepth': 4,
        },
        notes: {
          'vcf.freq': 'mid.',
          'vcf.reso': 'vocal.',
          'vcf.modDepth': 'the filter talks with the sweep.',
        },
        listen: 'a talking bass.',
      },
      {
        title: 'Distortion',
        module: 'fx',
        why: 'Heavy overdrive. DRIVE 8.5, overdrive TONE 6.5, overdrive LEVEL 7.',
        set: {
          'od.drive': 8.5,
          'od.tone': 6.5,
          'od.level': 7,
          'env1.a': 0,
          'env1.d': 6,
          'env1.s': 9,
          'env1.r': 3,
        },
        notes: {
          'od.level': 'heavy.',
          'env1.r': 'held.',
        },
        listen: 'a snarling, yapping growl.',
      },
    ],
    context: {
      'lfo.rate': 'The talking rhythm.',
      'osc2.tune': 'With sync on, the tone of the growl.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Raise to 5',
        hear: 'A faster, more frantic yap.',
      },
      {
        id: 'lfo.shape',
        try: 'Set to 2',
        hear: 'A sawtooth sweep: a different rhythm of yap.',
      },
    ],
  },
  {
    id: 'horizons-liquid-pad',
    name: 'Liquid Atmosphere Pad',
    ref: 'A soft, jazzy two-note pad with a gentle shimmer to float over fast breakbeats, as LTJ Bukem’s liquid drum and bass does',
    artist: 'LTJ Bukem',
    tags: ['pad', 'drum and bass', 'liquid', '90s'],
    level: 2,
    blurb: 'A soft, warm, jazzy pad with a gentle shimmer, made for floating over fast breakbeats.',
    how: 'Liquid drum and bass floats lush, jazzy pads over fast drums. Two soft, detuned voices, paraphonic for two-note chords, with a slow attack, a little chorus from Attenuator 2 into DELAY TIME, and soft echoes.',
    bpm: 80,
    riff: [
      [0, 62, 4],
      [0, 69, 4],
      [4, 60, 4],
      [4, 67, 4],
    ],
    steps: [
      {
        title: 'Two soft voices',
        module: 'osc',
        why: 'Triangle–saw blends, paraphonic. Osc 1 SHAPE 2.6 (saw–triangle blend), Osc 2 SHAPE 2.6 (saw–triangle blend), Osc 2 TUNE +0.05.',
        set: {
          'osc1.shape': 2.6,
          'osc2.shape': 2.6,
          'osc2.tune': 0.05,
          'osc.mix': 0,
          'osc.para': true,
          'vcf.freq': 6.3,
          'vcf.reso': 1,
        },
        notes: {
          'osc2.tune': 'warm.',
          'osc.mix': 'equal.',
          'osc.para': 'two notes.',
          'vcf.reso': 'soft.',
        },
        listen: 'a soft chord.',
      },
      {
        title: 'Patch ATT 2 → DELAY TIME',
        module: 'patch',
        why: 'A slow LFO wobbles a short delay: chorus. ATT 2 out → DELAY TIME: wobbles the delay.',
        set: {
          'att.2': 2,
          'lfo.rate': 3,
          'lfo.shape': 0,
          'delay.time': 2,
          'delay.repeats': 2,
          'delay.mix': 4,
        },
        notes: {
          'lfo.shape': 'a slow, gentle wobble.',
          'delay.mix': 'a short delay for chorus.',
        },
        cables: [['j.att2', 'j.delayTime']],
        listen: 'a shimmering, widened pad.',
      },
      {
        title: 'Slow',
        module: 'amp',
        why: 'A slow attack and release.',
        set: {
          'env1.a': 6.5,
          'env1.d': 8,
          'env1.s': 10,
          'env1.r': 7.5,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'slow.',
        },
        listen: 'a lush, floating pad.',
      },
    ],
    context: {
      'att.2': 'Chorus depth.',
    },
    tweaks: [
      {
        id: 'att.2',
        try: 'Raise to 3.5',
        hear: 'A wobblier, seasick chorus.',
      },
      {
        id: 'vcf.freq',
        try: 'Raise to 7',
        hear: 'A brighter, airier pad.',
      },
    ],
  },
  {
    id: 'tour-de-france-breath',
    name: 'Cyclist’s Breath',
    ref: 'Rhythmic huffs of filtered noise that swell and cut off like a cyclist breathing in time',
    artist: 'Electro',
    tags: ['fx', 'electro', 'synth-pop', '80s'],
    level: 3,
    blurb: 'Rhythmic, breathy huffs of filtered noise, like a cyclist breathing in time.',
    how: 'Breathing is a rush of noise with a rhythm. Noise through a band-pass filter is the breath, and the LFO, patched into VCA CV, swells and cuts it in a steady rhythm.',
    bpm: 100,
    loop: false,
    riff: [[0, 60, 6]],
    steps: [
      {
        title: 'Breath',
        module: 'osc',
        why: 'Noise through a band-pass.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 4,
          'mix.noise': 10,
          'vcf.mode': 'bp',
          'vcf.freq': 7,
          'vcf.reso': 2,
          'od.drive': 1,
        },
        notes: {
          'osc1.shape': 'a quiet sine.',
          'mix.noise': 'noise.',
          'vcf.reso': 'a breathy band.',
        },
        listen: 'a hiss.',
      },
      {
        title: 'Patch LFO → VCA CV',
        module: 'patch',
        why: 'The LFO replaces Envelope 1 at the amplifier. LFO → VCA CV: huffs the loudness.',
        set: {
          'lfo.rate': 3.9,
          'lfo.shape': 2,
        },
        notes: {
          'lfo.shape': 'a sawtooth: each huff builds, then stops.',
        },
        cables: [['j.lfo', 'j.vcaCv']],
        listen: '"hhh... hhh... hhh".',
      },
      {
        title: 'Patch LFO UNI → FREQ MOD',
        module: 'patch',
        why: 'The one-sided LFO also brightens each huff as it builds. LFO UNI → FREQ MOD: brightens each huff.',
        set: {
          'vcf.modDepth': 3,
        },
        notes: {
          'vcf.modDepth': 'a little brighter at the peak.',
        },
        cables: [['j.lfoUni', 'j.freqMod']],
        listen: 'breaths with a rising "hee".',
      },
    ],
    context: {
      'lfo.rate': 'The breathing rate.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Raise to 4.4',
        hear: 'A cyclist sprinting.',
      },
      {
        id: 'vcf.freq',
        try: 'Lower to 6',
        hear: 'Deeper, heavier breathing.',
      },
    ],
  },
  {
    id: 'midnight-city-lead',
    name: 'Vocal Horn Lead',
    ref: 'A bright, nasal lead with an "ow" in every note, part synth and part voice, for 2010s dream pop',
    artist: '2010s synth-pop',
    tags: ['lead', 'synth-pop', 'dream pop', '2010s'],
    level: 2,
    blurb: 'A bright, nasal, almost vocal lead with an "ow" in every note.',
    how: 'This lead sounds half synth, half voice. Two sawtooths through the band-pass filter, swept by a quick Envelope 2, give a vocal "ow", with drive and an echo.',
    bpm: 105,
    riff: [
      [0, 76, 0.5],
      [0.5, 76, 0.25],
      [0.75, 79, 0.5],
      [1.25, 76, 0.25],
      [1.5, 74, 0.5],
      [2, 72, 1],
      [3, 74, 1],
    ],
    steps: [
      {
        title: 'Two saws',
        module: 'osc',
        why: 'Detuned sawtooths.',
        set: {
          'osc1.shape': 2,
          'osc2.shape': 2,
          'osc2.tune': 0.1,
          'osc.mix': 0,
        },
        notes: {
          'osc2.tune': 'bright.',
          'osc.mix': 'equal.',
        },
        listen: 'a bright tone.',
      },
      {
        title: '"Ow"',
        module: 'filter',
        why: 'Band-pass swept by Envelope 2.',
        set: {
          'vcf.mode': 'bp',
          'vcf.freq': 6.5,
          'vcf.reso': 4.5,
          'vcf.keyTrk': true,
          'vcf.envDepth': 3,
          'env2.a': 0,
          'env2.d': 5,
          'env2.s': 3,
          'env2.r': 4,
        },
        notes: {
          'vcf.freq': 'a vowel.',
          'vcf.reso': 'vocal.',
          'vcf.keyTrk': 'follows the notes.',
          'vcf.envDepth': 'an "ow".',
        },
        listen: 'a vocal lead.',
      },
      {
        title: 'Drive and echo',
        module: 'fx',
        why: 'Drive and echo. DRIVE 5, overdrive TONE 6.',
        set: {
          'od.drive': 5,
          'od.tone': 6,
          'env1.a': 0,
          'env1.d': 6,
          'env1.s': 8,
          'env1.r': 4,
          'delay.time': 8,
          'delay.repeats': 3,
          'delay.mix': 2.5,
        },
        notes: {
          'od.tone': 'gritty.',
          'env1.r': 'punchy.',
          'delay.mix': 'an echo.',
        },
        listen: 'a huge, vocal hook.',
      },
    ],
    context: {
      'vcf.envDepth': 'How big the "ow" is.',
    },
    tweaks: [
      {
        id: 'vcf.reso',
        try: 'Raise to 6.5',
        hear: 'A more pronounced vowel.',
      },
      {
        id: 'od.drive',
        try: 'Raise to 8',
        hear: 'A dirtier, more blown-out hook.',
      },
    ],
  },
  {
    id: 'courtship-chip-lead',
    name: 'Broken Chip Lead',
    ref: 'A harsh, broken 8-bit square lead that jumps between notes: game-console sounds pushed through Crystal Castles’ distortion',
    artist: 'Crystal Castles',
    tags: ['lead', 'electroclash', 'chiptune', '2000s'],
    level: 2,
    blurb: 'A harsh, distorted, 8-bit-style square lead that sounds like a broken game console.',
    how: 'Crystal Castles ran game-console sounds through distortion. A narrow pulse with fast, jumpy portamento and heavy overdrive.',
    bpm: 126,
    riff: [
      [0, 76, 0.25],
      [0.25, 79, 0.25],
      [0.5, 84, 0.25],
      [0.75, 79, 0.25],
      [1, 76, 0.5],
      [1.5, 74, 0.5],
      [2, 72, 0.25],
      [2.25, 76, 0.25],
      [2.5, 79, 0.5],
      [3, 76, 1],
    ],
    steps: [
      {
        title: 'Chip pulse',
        module: 'osc',
        why: 'A narrow pulse.',
        set: {
          'osc1.shape': 1,
          'osc1.width': 2.5,
          'vcf.freq': 9,
        },
        notes: {
          'osc1.width': '8-bit.',
          'vcf.freq': 'open.',
        },
        listen: 'a buzzy chip tone.',
      },
      {
        title: 'Broken',
        module: 'fx',
        why: 'Heavy drive. DRIVE 8, overdrive TONE 7.5, overdrive LEVEL 6.5.',
        set: {
          'od.drive': 8,
          'od.tone': 7.5,
          'od.level': 6.5,
          'porta.time': 0.8,
          'env1.a': 0,
          'env1.d': 4,
          'env1.s': 10,
          'env1.r': 2,
        },
        notes: {
          'od.level': 'harsh.',
          'porta.time': 'tiny jumps between notes.',
          'env1.r': 'switch-like.',
        },
        listen: 'a broken, distorted chip melody.',
      },
    ],
    context: {
      'od.drive': 'How broken the console sounds.',
    },
    tweaks: [
      {
        id: 'od.drive',
        try: 'Raise to 10',
        hear: 'Total destruction.',
      },
      {
        id: 'osc1.width',
        try: 'Raise to 5',
        hear: 'A square: rounder, more Game Boy.',
      },
    ],
  },
  {
    id: 'ghost-rider-pulse',
    name: 'Raw Pulse Riff',
    ref: 'A raw, fuzzy pulse riff that never lets up, the cheap-keyboard drive of Suicide’s "Ghost Rider"',
    artist: 'Suicide',
    tags: ['seq', 'proto-punk', 'electronic', '70s'],
    level: 2,
    blurb: 'A raw, fuzzy, pulsing riff that never lets up.',
    how: 'Martin Rev played cheap organs and drum machines through effects. A buzzing pulse through heavy overdrive, cut into a pulse by the LFO on the filter, with a slapback echo.',
    bpm: 140,
    riff: [
      [0, 45, 0.5],
      [0.5, 45, 0.5],
      [1, 48, 0.5],
      [1.5, 45, 0.5],
      [2, 50, 0.5],
      [2.5, 48, 0.5],
      [3, 45, 1],
    ],
    steps: [
      {
        title: 'Cheap organ',
        module: 'osc',
        why: 'A pulse.',
        set: {
          'osc1.shape': 1,
          'osc1.width': 4,
        },
        notes: {
          'osc1.width': 'buzzy.',
        },
        listen: 'a buzz.',
      },
      {
        title: 'Pulsing filter',
        module: 'filter',
        why: 'A square LFO on the cutoff.',
        set: {
          'vcf.freq': 6,
          'vcf.reso': 3,
          'vcf.modDepth': 4,
          'lfo.rate': 5.3,
          'lfo.shape': 3,
        },
        notes: {
          'vcf.reso': 'mid.',
          'lfo.shape': 'a fast pulse.',
        },
        listen: 'a pulsing tone.',
      },
      {
        title: 'Fuzz and slapback',
        module: 'fx',
        why: 'Fuzz and a short echo. DRIVE 7, overdrive TONE 5.',
        set: {
          'od.drive': 7,
          'od.tone': 5,
          'delay.time': 5,
          'delay.repeats': 2,
          'delay.mix': 3,
        },
        notes: {
          'od.tone': 'fuzzy.',
          'delay.mix': 'slapback.',
        },
        listen: 'a raw, relentless riff.',
      },
    ],
    context: {
      'lfo.rate': 'The pulse speed.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Raise to 6',
        hear: 'A frantic pulse.',
      },
      {
        id: 'od.drive',
        try: 'Raise to 9',
        hear: 'Blown speakers.',
      },
    ],
  },
  {
    id: 'silver-apples-oscillations',
    name: 'Oscillations',
    ref: 'Two warbling oscillators, one droning and one playing, like the homemade electronics of Silver Apples’ "Oscillations"',
    artist: 'Silver Apples',
    tags: ['drone', 'psychedelic', 'electronic', '60s'],
    level: 2,
    blurb: 'Two warbling oscillators, one droning and one melodic, pulsing over a beat.',
    how: 'Simeon played a stack of oscillators by hand with his elbows and knees. PARAPHONIC lets one oscillator drone while the other plays, and a slow LFO through Attenuator 2 makes both warble.',
    bpm: 120,
    riff: [
      [0, 45, 8],
      [0, 69, 1],
      [1, 72, 1],
      [2, 69, 0.5],
      [2.5, 67, 0.5],
      [3, 64, 1],
      [4, 69, 2],
      [6, 67, 2],
    ],
    steps: [
      {
        title: 'Two oscillators',
        module: 'osc',
        why: 'Triangle–saw blends, paraphonic. Osc 1 SHAPE 2.5 (saw–triangle blend), Osc 2 SHAPE 2 (saw).',
        set: {
          'osc1.shape': 2.5,
          'osc2.shape': 2,
          'osc.mix': 0,
          'osc.para': true,
          'vcf.freq': 7,
          'vcf.reso': 2,
        },
        notes: {
          'osc2.shape': 'buzzy.',
          'osc.mix': 'equal.',
          'osc.para': 'drone plus melody.',
          'vcf.reso': 'warm.',
        },
        listen: 'a drone and a melody.',
      },
      {
        title: 'Patch ATT 2 → OSC 1+2',
        module: 'patch',
        why: 'Attenuator 2 carries the LFO (low-frequency oscillator) by default. Patched into both oscillators’ pitch, it is vibrato, and the ATT 2 knob is its depth. (It also feeds pulse width, which only changes the pulse and tone-mod shapes.) ATT 2 out → OSC 1+2: the LFO, scaled by ATT 2, to pitch.',
        set: {
          'att.2': 1.6,
          'lfo.rate': 3.5,
          'lfo.shape': 0,
        },
        notes: {
          'att.2': 'vibrato depth.',
          'lfo.shape': 'a smooth sine wobble.',
        },
        cables: [['j.att2', 'j.osc12In']],
        listen: 'a slow, homemade warble.',
      },
      {
        title: 'Sustained',
        module: 'amp',
        why: 'Held notes and a slapback.',
        set: {
          'env1.a': 1,
          'env1.d': 6,
          'env1.s': 10,
          'env1.r': 5,
          'delay.time': 6,
          'delay.repeats': 3,
          'delay.mix': 2.5,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'sustained.',
          'delay.mix': 'slapback.',
        },
        listen: 'a hypnotic, homemade electronic sound.',
      },
    ],
    context: {
      'osc.para': 'One oscillator drones, the other plays.',
    },
    tweaks: [
      {
        id: 'att.2',
        try: 'Raise to 3',
        hear: 'Wilder, more unstable oscillators.',
      },
      {
        id: 'osc2.shape',
        try: 'Set to 1',
        hear: 'A buzzier melody oscillator.',
      },
    ],
  },
  {
    id: 'mussolini-bass',
    name: 'Body-Music Bass',
    ref: 'A hard, tight bass hammering out eighth notes, like the sequenced MS-20 line of DAF’s "Der Mussolini"',
    artist: 'DAF',
    tags: ['bass', 'ebm', 'neue deutsche welle', '80s'],
    level: 1,
    blurb: 'A hard, tight, sequenced bass that hammers out eighth notes.',
    how: 'DAF’s bass is a tight, punchy sequence. A sawtooth with a pulse below, a hard filter pluck and no tail.',
    bpm: 124,
    riff: [
      [0, 36, 0.3],
      [0.5, 36, 0.3],
      [1, 48, 0.3],
      [1.5, 36, 0.3],
      [2, 39, 0.3],
      [2.5, 36, 0.3],
      [3, 46, 0.3],
      [3.5, 36, 0.3],
    ],
    steps: [
      {
        title: 'Hard tones',
        module: 'osc',
        why: 'A saw and a pulse below.',
        set: {
          'osc1.shape': 2,
          'osc1.range': '16',
          'osc2.shape': 1,
          'osc2.range': '32',
          'osc.mix': -1.5,
        },
        notes: {
          'osc2.range': 'hard.',
          'osc.mix': 'saw on top.',
        },
        listen: 'a hard bass.',
      },
      {
        title: 'Pluck',
        module: 'filter',
        why: 'A hard pluck.',
        set: {
          'vcf.freq': 5,
          'vcf.reso': 3.5,
          'vcf.envDepth': 5,
          'env2.a': 0,
          'env2.d': 3.5,
          'env2.s': 0,
          'env2.r': 2,
        },
        notes: {
          'vcf.freq': 'dark.',
          'vcf.reso': 'punchy.',
          'vcf.envDepth': 'a hard pluck.',
        },
        listen: 'a punchy bass.',
      },
      {
        title: 'Tight',
        module: 'amp',
        why: 'Tight notes.',
        set: {
          'env1.a': 0,
          'env1.d': 4.5,
          'env1.s': 3,
          'env1.r': 2,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'tight.',
        },
        listen: 'a hammering sequence.',
      },
    ],
    context: {
      'vcf.envDepth': 'How hard each note hits.',
    },
    tweaks: [
      {
        id: 'vcf.reso',
        try: 'Raise to 5.5',
        hear: 'A more acidic bass.',
      },
      {
        id: 'env1.s',
        try: 'Raise to 7',
        hear: 'Fatter notes.',
      },
    ],
  },
  {
    id: 'headhunter-ebm-bass',
    name: 'Driving EBM Bass',
    ref: 'Gritty sequenced bass galloping in sixteenths with a short echo doubling it, the EBM drive of Front 242’s "Headhunter"',
    artist: 'Front 242',
    tags: ['bass', 'ebm', 'industrial', '80s'],
    level: 2,
    blurb: 'A gritty, galloping sequenced bass with a short echo doubling it.',
    how: 'EBM basses gallop in sixteenths. A sawtooth with a pluck and drive, and a sixteenth-note echo that fills in the gallop.',
    bpm: 118,
    riff: [
      [0, 33, 0.25],
      [0.75, 33, 0.25],
      [1, 33, 0.25],
      [1.75, 33, 0.25],
      [2, 36, 0.25],
      [2.75, 33, 0.25],
      [3, 31, 0.25],
      [3.75, 33, 0.25],
    ],
    steps: [
      {
        title: 'Saw',
        module: 'osc',
        why: 'A saw an octave down.',
        set: {
          'osc1.shape': 2,
          'osc1.range': '16',
        },
        notes: {
          'osc1.range': 'gritty.',
        },
        listen: 'a saw.',
      },
      {
        title: 'Pluck',
        module: 'filter',
        why: 'A pluck.',
        set: {
          'vcf.freq': 5.5,
          'vcf.reso': 3,
          'vcf.envDepth': 4,
          'env2.a': 0,
          'env2.d': 3.5,
          'env2.s': 0,
          'env2.r': 2,
        },
        notes: {
          'vcf.reso': 'mid.',
          'vcf.envDepth': 'pluck.',
        },
        listen: 'a pluck.',
      },
      {
        title: 'Gallop',
        module: 'fx',
        why: 'Drive and a sixteenth-note echo.',
        set: {
          'od.drive': 4.5,
          'env1.a': 0,
          'env1.d': 4,
          'env1.s': 0,
          'env1.r': 2,
          'delay.time': 6.4,
          'delay.repeats': 2.5,
          'delay.mix': 3.5,
        },
        notes: {
          'od.drive': 'gritty.',
          'env1.r': 'short.',
          'delay.mix': 'a sixteenth-note echo.',
        },
        listen: 'a galloping, driving bass.',
      },
    ],
    context: {
      'delay.time': 'The echo that fills in the gallop.',
    },
    tweaks: [
      {
        id: 'delay.repeats',
        try: 'Raise to 4.5',
        hear: 'A busier, more rolling gallop.',
      },
      {
        id: 'od.drive',
        try: 'Raise to 7',
        hear: 'A harder, more industrial grit.',
      },
    ],
  },
  {
    id: 'norwegian-wood-sitar',
    name: 'Sync Sitar',
    ref: 'A twangy, buzzing lead with a bright "jvang" on each pluck, a synth sketch of the sitar in 1960s raga rock',
    artist: 'Raga rock',
    tags: ['lead', 'psychedelic', 'raga rock', '60s'],
    level: 3,
    blurb: 'A twangy, buzzing, sitar-like lead with a bright "jvang" on each note.',
    how: 'Hard sync gives the sitar’s buzzing twang. With OSC SYNC on, Oscillator 2’s TUNE changes its tone. Envelope 2, patched through Attenuator 1 into OSC 2, sweeps that tone down after each pluck: the "jvang". A resonant filter and a little glide finish it.',
    bpm: 110,
    riff: [
      [0, 64, 0.5],
      [0.5, 66, 0.5],
      [1, 68, 0.5],
      [1.5, 69, 0.5],
      [2, 71, 1],
      [3, 69, 0.5],
      [3.5, 68, 0.5],
    ],
    steps: [
      {
        title: 'Synced',
        module: 'osc',
        why: 'Sync on; Oscillator 2 carries the tone.',
        set: {
          'osc1.shape': 2,
          'osc2.shape': 2,
          'osc.sync': true,
          'osc2.tune': 1,
          'osc.mix': 3,
          'od.drive': 1,
        },
        notes: {
          'osc2.shape': 'saws.',
          'osc.sync': 'hard sync.',
          'osc2.tune': 'a nasal starting tone.',
          'osc.mix': 'mostly Oscillator 2.',
        },
        listen: 'a nasal, buzzy tone.',
      },
      {
        title: 'Patch ENV 2 → ATT1 IN, ATT 1 → OSC 2',
        module: 'patch',
        why: 'Envelope 2 sweeps the sync tone after each pluck. ENV 2 → ATT1 IN: envelope. ATT 1 out → OSC 2: sweeps the sync tone.',
        set: {
          'att.1': 4,
          'env2.a': 0,
          'env2.d': 5,
          'env2.s': 0,
          'env2.r': 4,
        },
        notes: {
          'att.1': 'a wide sweep.',
          'env2.r': 'a quick fall.',
        },
        cables: [
          ['j.env2', 'j.att1In'],
          ['j.att1', 'j.osc2In'],
        ],
        listen: '"jvang" on each note.',
      },
      {
        title: 'Resonance and slides',
        module: 'filter',
        why: 'A resonant filter and a little glide.',
        set: {
          'vcf.freq': 7.5,
          'vcf.reso': 4,
          'porta.time': 1.5,
          'env1.a': 0,
          'env1.d': 7,
          'env1.s': 4,
          'env1.r': 5,
        },
        notes: {
          'vcf.reso': 'twangy.',
          'porta.time': 'small slides.',
          'env1.r': 'a ringing pluck.',
        },
        listen: 'a raga-rock lead.',
      },
    ],
    context: {
      'att.1': 'How far the twang sweeps.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Raise to 6',
        hear: 'A wilder, more electric twang.',
      },
      {
        id: 'env2.d',
        try: 'Lengthen to 6.5',
        hear: 'A slower, more singing sweep.',
      },
    ],
  },
  {
    id: 'khoomei-overtones',
    name: 'Overtone Singing',
    ref: 'A low, buzzing drone with a whistling overtone sweeping slowly above it, as Tuvan throat singers make it',
    artist: 'Tuvan throat singing',
    tags: ['drone', 'world', 'tuvan', 'throat singing'],
    level: 3,
    blurb: 'A low, buzzing drone with a whistling overtone that slowly sweeps above it.',
    how: 'Tuvan khoomei singers hold a low note and shape their mouths to pick out single overtones, which whistle above the drone. A narrow pulse has lots of overtones; a very resonant band-pass picks one out, and a slow LFO through MOD DEPTH sweeps it up and down the overtone series.',
    bpm: 50,
    loop: false,
    riff: [[0, 45, 8]],
    steps: [
      {
        title: 'A buzzing voice',
        module: 'osc',
        why: 'A narrow pulse is all overtones.',
        set: {
          'osc1.shape': 1,
          'osc1.width': 1.5,
          'osc1.range': '16',
        },
        notes: {
          'osc1.range': 'buzzy.',
        },
        listen: 'a low buzz.',
      },
      {
        title: 'One overtone',
        module: 'filter',
        why: 'A very resonant band-pass picks out one overtone.',
        set: {
          'vcf.mode': 'bp',
          'vcf.freq': 7,
          'vcf.reso': 8.5,
        },
        notes: {
          'vcf.freq': 'a high overtone.',
          'vcf.reso': 'whistling.',
        },
        listen: 'a whistle above the drone.',
      },
      {
        title: 'The mouth',
        module: 'mod',
        why: 'The LFO sweeps the band slowly.',
        set: {
          'vcf.modDepth': 2.5,
          'lfo.rate': 2.2,
          'lfo.shape': 1,
        },
        notes: {
          'lfo.shape': 'slow sweeps through the overtones.',
        },
        listen: 'a melody of overtones.',
      },
      {
        title: 'Held',
        module: 'amp',
        why: 'A long, held breath.',
        set: {
          'env1.a': 4,
          'env1.d': 8,
          'env1.s': 10,
          'env1.r': 6,
          'out.volume': 9,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'swells in.',
          'out.volume': 'the narrow band costs level.',
        },
        listen: 'a meditative drone.',
      },
    ],
    context: {
      'vcf.freq': 'Which overtone sings.',
      'vcf.reso': 'How pure the whistle is.',
    },
    tweaks: [
      {
        id: 'vcf.reso',
        try: 'Raise to 9.5',
        hear: 'A purer, more piercing whistle.',
      },
      {
        id: 'lfo.rate',
        try: 'Raise to 3',
        hear: 'A quicker overtone melody.',
      },
    ],
  },
  {
    id: 'guzheng-gliss',
    name: 'Guzheng',
    ref: 'A bright, twangy plucked zither with a ringing tail, made for the guzheng’s sweeping glissandi',
    artist: 'Chinese guzheng tradition',
    tags: ['pluck', 'chinese', 'world'],
    level: 2,
    blurb: 'A bright, twangy plucked zither with a ringing tail, lovely in fast glissandi.',
    how: 'The guzheng has 21 strings over moveable bridges; its sweeping glissandi are its signature. A saw–triangle with a resonant pluck, a long ring and a short echo.',
    bpm: 110,
    riff: [
      [0, 62, 0.125],
      [0.125, 64, 0.125],
      [0.25, 67, 0.125],
      [0.375, 69, 0.125],
      [0.5, 72, 0.125],
      [0.625, 74, 0.125],
      [0.75, 76, 0.125],
      [0.875, 79, 1.125],
      [2, 74, 0.5],
      [2.5, 72, 0.5],
      [3, 69, 1],
    ],
    steps: [
      {
        title: 'A string',
        module: 'osc',
        why: 'A saw–triangle blend. Osc 1 SHAPE 2.4 (saw–triangle blend).',
        set: {
          'osc1.shape': 2.4,
        },
        notes: {
          'osc1.shape': 'bright but soft.',
        },
        listen: 'a string tone.',
      },
      {
        title: 'Twang',
        module: 'filter',
        why: 'A resonant pluck.',
        set: {
          'vcf.freq': 6.5,
          'vcf.reso': 4,
          'vcf.keyTrk': true,
          'vcf.envDepth': 3.5,
          'env2.a': 0,
          'env2.d': 4.5,
          'env2.s': 0,
          'env2.r': 4,
        },
        notes: {
          'vcf.reso': 'twangy.',
          'vcf.keyTrk': 'follows the keys.',
          'vcf.envDepth': 'a pluck.',
        },
        listen: 'a twang.',
      },
      {
        title: 'Ring',
        module: 'amp',
        why: 'A long ring and a short echo.',
        set: {
          'env1.a': 0,
          'env1.d': 8,
          'env1.s': 0,
          'env1.r': 7,
          'delay.time': 7,
          'delay.repeats': 2.5,
          'delay.mix': 2,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'a long ring.',
          'delay.mix': 'a little space.',
        },
        listen: 'a shimmering glissando.',
      },
    ],
    context: {
      'vcf.reso': 'How twangy the string is.',
    },
    tweaks: [
      {
        id: 'vcf.reso',
        try: 'Raise to 6',
        hear: 'A twangier, koto-like string.',
      },
      {
        id: 'env1.d',
        try: 'Shorten to 6.5',
        hear: 'A drier, damped pluck.',
      },
    ],
  },
  {
    id: 'hurdy-gurdy-drone',
    name: 'Hurdy-Gurdy',
    ref: 'A buzzing wheel-fiddle sound: a nasal tune over a steady drone string, from medieval and folk music',
    artist: 'Medieval and folk hurdy-gurdy',
    tags: ['strings', 'medieval', 'folk'],
    level: 2,
    blurb: 'A buzzing, droning wheel-fiddle: a nasal melody over a steady drone string.',
    how: 'A hurdy-gurdy’s rosined wheel bows a drone string and the melody strings together, with a buzzing bridge. PARAPHONIC lets one oscillator hold the drone while the other plays the melody, and a narrow pulse with a little noise gives the buzz.',
    bpm: 110,
    riff: [
      [0, 50, 8],
      [0, 62, 1],
      [1, 64, 0.5],
      [1.5, 65, 0.5],
      [2, 67, 1],
      [3, 65, 0.5],
      [3.5, 64, 0.5],
      [4, 62, 2],
    ],
    steps: [
      {
        title: 'Drone and melody',
        module: 'osc',
        why: 'Narrow pulses, paraphonic.',
        set: {
          'osc1.shape': 1,
          'osc1.width': 2,
          'osc2.shape': 2,
          'osc.mix': 0,
          'osc.para': true,
          'mix.noise': 1.5,
        },
        notes: {
          'osc2.shape': 'buzzy.',
          'osc.mix': 'equal.',
          'osc.para': 'one key holds the drone, the other plays.',
          'mix.noise': 'the rosined wheel.',
        },
        listen: 'a buzzing drone and melody.',
      },
      {
        title: 'Nasal',
        module: 'filter',
        why: 'A nasal band-pass.',
        set: {
          'vcf.mode': 'bp',
          'vcf.freq': 7,
          'vcf.reso': 3,
        },
        notes: {
          'vcf.reso': 'nasal.',
        },
        listen: 'a nasal, buzzing tone.',
      },
      {
        title: 'Constant wheel',
        module: 'amp',
        why: 'The wheel keeps turning.',
        set: {
          'env1.a': 1.5,
          'env1.d': 6,
          'env1.s': 10,
          'env1.r': 4.5,
          'out.volume': 8.5,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'steady.',
          'out.volume': 'a little more level.',
        },
        listen: 'a medieval dance.',
      },
    ],
    context: {
      'osc.para': 'Gives the drone and the melody a voice each.',
    },
    tweaks: [
      {
        id: 'mix.noise',
        try: 'Raise to 3',
        hear: 'A scratchier, rosin-heavy wheel.',
      },
      {
        id: 'vcf.reso',
        try: 'Raise to 5',
        hear: 'A more nasal, buzzing bridge.',
      },
    ],
  },
  {
    id: 'lofi-radio-lead',
    name: 'Old Radio Lead',
    ref: 'A soft lead squeezed into a narrow, boxy band, the "old radio" filter of lo-fi hip hop',
    artist: 'Lo-fi hip hop',
    tags: ['lead', 'lo-fi', 'hip hop', '2010s'],
    level: 3,
    blurb: 'A soft lead squeezed through a narrow band, like it is coming out of an old radio.',
    how: 'The filter has two outputs, and VCF 2 is always a different type from the main one. Here MODE is high-pass, so VCF 2 is band-pass. Patching VCF 2 into OD IN sends the band-pass version on instead of the high-pass one: a thin, boxy "radio" lead.',
    bpm: 84,
    riff: [
      [0, 72, 1],
      [1, 74, 0.5],
      [1.5, 76, 0.5],
      [2, 79, 1],
      [3, 76, 0.5],
      [3.5, 74, 0.5],
      [4, 72, 2],
    ],
    steps: [
      {
        title: 'Soft lead',
        module: 'osc',
        why: 'A triangle–saw blend with a slight detune. Osc 1 SHAPE 2.5 (saw–triangle blend), Osc 2 SHAPE 2.5 (saw–triangle blend), Osc 2 TUNE +0.06.',
        set: {
          'osc1.shape': 2.5,
          'osc2.shape': 2.5,
          'osc2.tune': 0.06,
          'osc.mix': 0,
        },
        notes: {
          'osc2.tune': 'soft.',
          'osc.mix': 'equal.',
        },
        listen: 'a soft lead.',
      },
      {
        title: 'Patch VCF 2 → OD IN',
        module: 'patch',
        why: 'With MODE on high-pass, VCF 2 is band-pass. The cable sends that on, in place of VCF 1. VCF 2 → OD IN: the band-pass output instead of the high-pass one. DRIVE 3, overdrive TONE 6.',
        set: {
          'vcf.mode': 'hp',
          'vcf.freq': 7.3,
          'vcf.reso': 2.5,
          'od.drive': 3,
          'od.tone': 6,
        },
        notes: {
          'vcf.mode': 'VCF 1 high-pass, VCF 2 band-pass.',
          'vcf.freq': 'the centre of the radio band.',
          'vcf.reso': 'a boxy peak.',
          'od.tone': 'a little speaker crunch.',
        },
        cables: [['j.vcf2', 'j.odIn']],
        listen: 'a thin, boxy, radio sound.',
      },
      {
        title: 'Patch ATT 2 → OSC 1+2',
        module: 'patch',
        why: 'Attenuator 2 carries the LFO (low-frequency oscillator) by default. Patched into both oscillators’ pitch, it is vibrato, and the ATT 2 knob is its depth. (It also feeds pulse width, which only changes the pulse and tone-mod shapes.) ATT 2 out → OSC 1+2: the LFO, scaled by ATT 2, to pitch.',
        set: {
          'att.2': 0.7,
          'lfo.rate': 3.8,
          'lfo.shape': 0,
        },
        notes: {
          'att.2': 'vibrato depth.',
          'lfo.shape': 'a smooth sine wobble.',
        },
        cables: [['j.att2', 'j.osc12In']],
        listen: 'a slight, wobbly tape wow.',
      },
      {
        title: 'Soft',
        module: 'amp',
        why: 'A soft attack.',
        set: {
          'env1.a': 3,
          'env1.d': 6,
          'env1.s': 10,
          'env1.r': 5,
          'out.volume': 9,
        },
        notes: {
          'env1.r': 'soft.',
          'out.volume': 'the narrow band costs level.',
        },
        listen: 'a nostalgic, lo-fi melody.',
      },
    ],
    context: {
      'vcf.mode': 'High-pass here, so VCF 2 (patched) is band-pass.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Lower to 6.5',
        hear: 'A smaller, more muffled radio.',
      },
      {
        id: 'att.2',
        try: 'Raise to 1.5',
        hear: 'Worn tape with obvious wow.',
      },
    ],
  },
  {
    id: 'pussyfooting-loop',
    name: 'Endless Tape Loop',
    ref: 'Fripp & Eno’s tape loop in small: a soft tone piling up into an endless, slowly warping wash of echoes',
    artist: 'Fripp & Eno',
    tags: ['drone', 'ambient', 'tape music', '70s'],
    level: 3,
    blurb: 'A soft tone that piles up into an endless, slowly warping wash of its own echoes.',
    how: 'Fripp and Eno looped a guitar between two tape machines, so every note repeated and built up for minutes. The delay with REPEATS almost full does the same. Smoothed random voltage, from the S&H through the slew limiter into DELAY TIME, makes the loop warp slowly, like tape that is never quite steady.',
    bpm: 60,
    riff: [
      [0, 62, 1],
      [2, 69, 1],
      [4, 65, 1],
      [6, 72, 1],
    ],
    steps: [
      {
        title: 'A soft guitar-ish tone',
        module: 'osc',
        why: 'A triangle–saw blend with a soft swell. Osc 1 SHAPE 2.5 (saw–triangle blend).',
        set: {
          'osc1.shape': 2.5,
          'vcf.freq': 6.8,
          'vcf.reso': 1.5,
          'env1.a': 4,
          'env1.d': 7,
          'env1.s': 6,
          'env1.r': 6,
        },
        notes: {
          'osc1.shape': 'soft.',
          'vcf.reso': 'warm.',
          'env1.r': 'swells in, fades slowly.',
        },
        listen: 'soft swelling notes.',
      },
      {
        title: 'The loop',
        module: 'fx',
        why: 'A long delay with REPEATS nearly full keeps every note going round.',
        set: {
          'delay.time': 10,
          'delay.repeats': 9.3,
          'delay.mix': 5,
          'od.drive': 1,
        },
        notes: {
          'delay.time': '640 ms, the longest.',
          'delay.repeats': 'notes repeat for a long time.',
          'delay.mix': 'half and half.',
        },
        listen: 'notes piling up.',
      },
      {
        title: 'Patch S&H → SLEW IN, SLEW → DELAY TIME',
        module: 'patch',
        why: 'The S&H makes random steps, the slew limiter smooths them into drifts, and DELAY TIME follows. Changing the delay time bends the pitch of everything in the loop. S&H → SLEW IN: random steps. SLEW out → DELAY TIME: smooth drifts of delay time.',
        set: {
          'sh.rate': 2,
          'slew.time': 8,
        },
        notes: {
          'sh.rate': 'a new value every second or so.',
          'slew.time': 'very smooth drifts of about a second.',
        },
        cables: [
          ['j.sh', 'j.slewIn'],
          ['j.slew', 'j.delayTime'],
        ],
        listen: 'the whole loop slowly warping.',
      },
    ],
    context: {
      'delay.repeats': 'How long each note stays in the loop.',
      'slew.time': 'How smoothly the loop warps.',
    },
    tweaks: [
      {
        id: 'delay.repeats',
        try: 'Raise to 9.8',
        hear: 'The loop never fades: a growing wall.',
      },
      {
        id: 'slew.time',
        try: 'Lower to 6',
        hear: 'Quicker, more seasick warps.',
      },
    ],
  },
  {
    id: 'sunergy-random-drift',
    name: 'Drifting Random Filter',
    ref: 'A resonant chord whose brightness wanders like weather, from the modular ambient of Kaitlyn Aurelia Smith’s "Sunergy"',
    artist: 'Kaitlyn Aurelia Smith',
    tags: ['pad', 'ambient', 'modular', '2010s'],
    level: 3,
    blurb: 'A soft, resonant chord whose brightness wanders smoothly and unpredictably.',
    how: 'Random voltage that glides instead of jumping is a staple of modular ambient music. The S&H’s random steps go through the slew limiter, which turns each jump into a smooth curve, and then into FREQ MOD. The filter wanders like weather.',
    bpm: 55,
    riff: [
      [0, 57, 4],
      [0, 64, 4],
      [4, 59, 4],
      [4, 66, 4],
    ],
    steps: [
      {
        title: 'A soft chord',
        module: 'osc',
        why: 'Paraphonic triangles. Osc 1 SHAPE 3 (triangle), Osc 2 SHAPE 2.5 (saw–triangle blend).',
        set: {
          'osc1.shape': 3,
          'osc2.shape': 2.5,
          'osc.mix': 0,
          'osc.para': true,
          'vcf.freq': 6,
          'vcf.reso': 5,
        },
        notes: {
          'osc2.shape': 'soft.',
          'osc.mix': 'equal.',
          'osc.para': 'two notes.',
          'vcf.reso': 'a resonant, singing filter.',
        },
        listen: 'a soft, resonant chord.',
      },
      {
        title: 'Patch S&H → SLEW IN, SLEW → FREQ MOD',
        module: 'patch',
        why: 'Smoothed random voltage moves the cutoff. S&H → SLEW IN: random steps. SLEW out → FREQ MOD: smooth random cutoff.',
        set: {
          'sh.rate': 3.5,
          'slew.time': 7,
          'vcf.modDepth': 4,
        },
        notes: {
          'sh.rate': 'a new target every second or so.',
          'slew.time': 'smooth glides.',
          'vcf.modDepth': 'a wide wander.',
        },
        cables: [
          ['j.sh', 'j.slewIn'],
          ['j.slew', 'j.freqMod'],
        ],
        listen: 'brightness wandering in slow, smooth curves.',
      },
      {
        title: 'Slow',
        module: 'amp',
        why: 'Slow swell and echoes.',
        set: {
          'env1.a': 6,
          'env1.d': 8,
          'env1.s': 10,
          'env1.r': 7.5,
          'delay.time': 8.5,
          'delay.repeats': 5,
          'delay.mix': 3,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'slow.',
          'delay.mix': 'echoes.',
        },
        listen: 'a living, weather-like pad.',
      },
    ],
    context: {
      'slew.time': 'How smoothly the random voltage glides.',
    },
    tweaks: [
      {
        id: 'slew.time',
        try: 'Lower to 4',
        hear: 'Jerkier, more nervous movement.',
      },
      {
        id: 'vcf.reso',
        try: 'Raise to 7',
        hear: 'A whistling, singing wander.',
      },
    ],
  },
  {
    id: 'sunn-doom-drone',
    name: 'Doom Drone',
    ref: 'A crushing, saturated low power chord that rumbles and roars, slow as drone metal',
    artist: 'Drone metal',
    tags: ['drone', 'doom metal', 'experimental', '2000s'],
    level: 2,
    blurb: 'A crushing, saturated low power chord that rumbles and roars.',
    how: 'Drone metal is impossibly slow, impossibly loud, distorted guitar chords. PARAPHONIC gives each oscillator a note, so a root and fifth make a power chord, deep in the low octaves, with the overdrive at maximum.',
    bpm: 40,
    loop: false,
    riff: [
      [0, 28, 8],
      [0, 35, 8],
    ],
    steps: [
      {
        title: 'A low power chord',
        module: 'osc',
        why: 'Two sawtooths, paraphonic, two octaves down.',
        set: {
          'osc1.shape': 2,
          'osc1.range': '32',
          'osc2.shape': 1,
          'osc2.range': '32',
          'osc.mix': 0,
          'osc.para': true,
        },
        notes: {
          'osc2.range': 'very low.',
          'osc.mix': 'equal.',
          'osc.para': 'root and fifth.',
        },
        listen: 'a low chord.',
      },
      {
        title: 'Saturation',
        module: 'fx',
        why: 'Maximum overdrive. DRIVE 10, overdrive TONE 3.5, overdrive LEVEL 6.5.',
        set: {
          'od.drive': 10,
          'od.tone': 3.5,
          'od.level': 6.5,
          'vcf.freq': 6,
          'vcf.reso': 2,
        },
        notes: {
          'od.level': 'crushing.',
          'vcf.reso': 'dark.',
        },
        listen: 'a roaring wall.',
      },
      {
        title: 'Slow',
        module: 'amp',
        why: 'A slow swell and a long release.',
        set: {
          'env1.a': 6,
          'env1.d': 8,
          'env1.s': 10,
          'env1.r': 8,
        },
        notes: {
          'env1.r': 'slow.',
        },
        listen: 'a crushing, endless drone.',
      },
    ],
    context: {
      'od.drive': 'At 10: the amps are at their limit.',
    },
    tweaks: [
      {
        id: 'od.tone',
        try: 'Raise to 6',
        hear: 'A brighter, more abrasive roar.',
      },
      {
        id: 'vcf.freq',
        try: 'Lower to 5',
        hear: 'A darker, sub-heavy rumble.',
      },
    ],
  },
  {
    id: 'atmospheres-cluster',
    name: 'Microtonal Cluster',
    ref: 'A dense, shimmering cloud of close notes that slowly changes colour, like massed strings in a cluster',
    artist: 'Orchestral modernism',
    tags: ['pad', 'modern classical', 'film score', '60s'],
    level: 3,
    blurb: 'A shimmering, dense cloud of close notes that slowly changes colour.',
    how: 'A cluster is massed strings on close notes, a cloud rather than a chord. PARAPHONIC on two adjacent semitones, with Oscillator 2 detuned a quarter-tone further, makes a beating cluster; a slow LFO on the filter changes its colour.',
    bpm: 40,
    loop: false,
    riff: [
      [0, 60, 8],
      [0, 61, 8],
    ],
    steps: [
      {
        title: 'A cluster',
        module: 'osc',
        why: 'Two sawtooths on neighbouring notes, one detuned a little more.',
        set: {
          'osc1.shape': 2,
          'osc2.shape': 2,
          'osc2.tune': 0.2,
          'osc.mix': 0,
          'osc.para': true,
        },
        notes: {
          'osc2.shape': 'string-like.',
          'osc2.tune': 'a quarter-tone further out.',
          'osc.mix': 'equal.',
          'osc.para': 'two notes.',
        },
        listen: 'a beating cloud.',
      },
      {
        title: 'Changing colour',
        module: 'filter',
        why: 'A slow LFO on the filter.',
        set: {
          'vcf.freq': 6.5,
          'vcf.reso': 2,
          'vcf.modDepth': 3,
          'lfo.rate': 1.5,
          'lfo.shape': 1,
        },
        notes: {
          'vcf.reso': 'soft.',
          'lfo.shape': 'a slow colour change.',
        },
        listen: 'the cloud darkening and brightening.',
      },
      {
        title: 'Out of nowhere',
        module: 'amp',
        why: 'Very slow in and out.',
        set: {
          'env1.a': 8,
          'env1.d': 9,
          'env1.s': 10,
          'env1.r': 9,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'fades in over a couple of seconds.',
        },
        listen: 'an eerie, shimmering mass.',
      },
    ],
    context: {
      'osc2.tune': 'How dense the cluster beats.',
    },
    tweaks: [
      {
        id: 'osc2.tune',
        try: 'Raise to 0.5',
        hear: 'A denser, more agitated cloud.',
      },
      {
        id: 'lfo.rate',
        try: 'Lower to 1',
        hear: 'An even slower change.',
      },
    ],
  },
  {
    id: 'reactor-hum',
    name: 'Reactor Hum',
    ref: 'A cold, metallic hum with something sickly moving inside it, like machinery in an empty power plant',
    artist: 'Industrial film scores',
    tags: ['drone', 'film score', 'industrial', '2010s'],
    level: 3,
    blurb: 'A cold, metallic, humming drone with something sickly moving inside it.',
    how: 'Here Oscillator 2, never heard directly, is patched into DELAY TIME, so the delay’s time is shaken at audio rate. The echoes come back ring-modulated and metallic, and a little noise adds air-handling hiss.',
    bpm: 40,
    loop: false,
    riff: [[0, 38, 8]],
    steps: [
      {
        title: 'A hum',
        module: 'osc',
        why: 'A low triangle with a little noise.',
        set: {
          'osc1.shape': 3,
          'osc1.range': '16',
          'osc.mix': -5,
          'mix.noise': 1.5,
          'vcf.freq': 6.5,
          'vcf.reso': 3,
        },
        notes: {
          'osc1.range': 'a hum.',
          'osc.mix': 'only Oscillator 1 heard.',
          'mix.noise': 'hiss.',
          'vcf.reso': 'dark.',
        },
        listen: 'a low hum.',
      },
      {
        title: 'Patch OSC 2 → DELAY TIME',
        module: 'patch',
        why: 'Oscillator 2 shakes the delay time at audio rate, so the echoes come back clangorous. OSC 2 out → DELAY TIME: shakes the delay at audio rate.',
        set: {
          'osc2.shape': 4,
          'osc2.tune': 1.3,
          'delay.time': 4,
          'delay.repeats': 6.5,
          'delay.mix': 5,
        },
        notes: {
          'osc2.tune': 'a sine a little above the hum.',
          'delay.mix': 'a short, feeding-back delay.',
        },
        cables: [['j.osc2', 'j.delayTime']],
        listen: 'a cold, metallic ring inside the hum.',
      },
      {
        title: 'Held',
        module: 'amp',
        why: 'A slow fade in.',
        set: {
          'env1.a': 6,
          'env1.d': 8,
          'env1.s': 10,
          'env1.r': 8,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'slow.',
        },
        listen: 'an ominous, industrial drone.',
      },
    ],
    context: {
      'osc2.tune': 'The pitch of the metallic ring.',
    },
    tweaks: [
      {
        id: 'osc2.tune',
        try: 'Move to -2',
        hear: 'A darker, lower metallic ring.',
      },
      {
        id: 'delay.repeats',
        try: 'Raise to 8',
        hear: 'A more intense, ringing hum.',
      },
    ],
  },
  {
    id: 'escape-ny-bass',
    name: 'Night-City Ostinato Bass',
    ref: 'A dark, pulsing bass ostinato with a slapback echo, the tense synth figure of John Carpenter’s "Escape from New York"',
    artist: 'John Carpenter',
    tags: ['bass', 'film score', 'synthwave', '80s'],
    level: 1,
    blurb: 'A dark, pulsing bass ostinato that drives a tense night scene.',
    how: 'Carpenter’s scores often rest on a simple, repeating bass figure. A sawtooth an octave down with a soft pluck and a slapback echo.',
    bpm: 116,
    riff: [
      [0, 36, 0.4],
      [0.5, 36, 0.4],
      [1, 36, 0.4],
      [1.5, 39, 0.4],
      [2, 36, 0.4],
      [2.5, 36, 0.4],
      [3, 41, 0.4],
      [3.5, 39, 0.4],
    ],
    steps: [
      {
        title: 'Saw',
        module: 'osc',
        why: 'A sawtooth an octave down with a quiet sub.',
        set: {
          'osc1.shape': 2,
          'osc1.range': '16',
          'osc2.shape': 4,
          'osc2.range': '32',
          'osc.mix': -2,
        },
        notes: {
          'osc2.range': 'bass and sub.',
          'osc.mix': 'mostly saw.',
        },
        listen: 'a dark bass.',
      },
      {
        title: 'Soft pluck',
        module: 'filter',
        why: 'A soft pluck.',
        set: {
          'vcf.freq': 5,
          'vcf.reso': 2.5,
          'vcf.envDepth': 3.5,
          'env2.a': 0,
          'env2.d': 4.5,
          'env2.s': 1,
          'env2.r': 3,
        },
        notes: {
          'vcf.reso': 'dark.',
          'vcf.envDepth': 'soft.',
        },
        listen: 'a pulsing bass.',
      },
      {
        title: 'Slapback',
        module: 'fx',
        why: 'Short notes and a slapback.',
        set: {
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 5,
          'env1.r': 3,
          'delay.time': 6,
          'delay.repeats': 2,
          'delay.mix': 2,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'short.',
          'delay.mix': 'slapback.',
        },
        listen: 'a tense ostinato.',
      },
    ],
    context: {
      'vcf.envDepth': 'How bright each note pulses.',
    },
    tweaks: [
      {
        id: 'vcf.envDepth',
        try: 'Raise to 5.5',
        hear: 'A brighter, more urgent pulse.',
      },
      {
        id: 'vcf.reso',
        try: 'Raise to 4.5',
        hear: 'A more synthetic, ringing bass.',
      },
    ],
  },
  {
    id: 'it-follows-dread',
    name: 'Dread Stab',
    ref: 'Two saws a semitone apart, distorted into a blaring stab with a sickly echo, as in Disasterpeace’s "It Follows" score',
    artist: 'Disasterpeace',
    tags: ['fx', 'horror', 'film score', '2010s'],
    level: 2,
    blurb: 'A harsh, distorted, detuned blast that rings out with a sickly echo.',
    how: 'The "It Follows" score uses blaring, distorted synth stabs. Two sawtooths detuned a semitone apart, through heavy overdrive, with a long, dark echo.',
    bpm: 60,
    riff: [
      [0, 45, 1.5],
      [3, 44, 1.5],
    ],
    steps: [
      {
        title: 'Detuned blast',
        module: 'osc',
        why: 'Two sawtooths, one a semitone sharp.',
        set: {
          'osc1.shape': 2,
          'osc2.shape': 2,
          'osc2.tune': 0.42,
          'osc.mix': 0,
        },
        notes: {
          'osc2.tune': 'a semitone apart: sick.',
          'osc.mix': 'equal.',
        },
        listen: 'a dissonant buzz.',
      },
      {
        title: 'Blare',
        module: 'fx',
        why: 'Heavy overdrive. DRIVE 8.5, overdrive TONE 6, overdrive LEVEL 7.',
        set: {
          'od.drive': 8.5,
          'od.tone': 6,
          'od.level': 7,
          'vcf.freq': 7.5,
          'vcf.reso': 2,
        },
        notes: {
          'od.level': 'blaring.',
          'vcf.reso': 'bright.',
        },
        listen: 'a harsh blast.',
      },
      {
        title: 'Sickly echo',
        module: 'amp',
        why: 'A long, dark echo.',
        set: {
          'env1.a': 0.5,
          'env1.d': 7,
          'env1.s': 8,
          'env1.r': 6,
          'delay.time': 9.5,
          'delay.repeats': 6,
          'delay.mix': 4,
        },
        notes: {
          'env1.r': 'a stab with a tail.',
          'delay.mix': 'a long echo.',
        },
        listen: 'a terrifying stab.',
      },
    ],
    context: {
      'osc2.tune': 'How dissonant the stab is.',
    },
    tweaks: [
      {
        id: 'osc2.tune',
        try: 'Lower to 0.2',
        hear: 'A quarter-tone apart: queasier.',
      },
      {
        id: 'delay.repeats',
        try: 'Raise to 8',
        hear: 'The dread lingers and builds.',
      },
    ],
  },
  {
    id: 'derezzed-arp-bass',
    name: 'Distorted Arp Bass',
    ref: 'A fast, distorted arpeggio bass with a hard, resonant pluck, the club cut of Daft Punk’s "Derezzed"',
    artist: 'Daft Punk',
    tags: ['bass', 'electro', 'film score', '2010s'],
    level: 2,
    blurb: 'A fast, aggressive, distorted arpeggiated bass with a hard pluck.',
    how: 'The "TRON: Legacy" score’s club track is a frantic, distorted arpeggio. A sawtooth with a hard, resonant pluck, pushed through heavy overdrive.',
    bpm: 130,
    riff: [
      [0, 38, 0.2],
      [0.25, 50, 0.2],
      [0.5, 45, 0.2],
      [0.75, 50, 0.2],
      [1, 38, 0.2],
      [1.25, 50, 0.2],
      [1.5, 45, 0.2],
      [1.75, 53, 0.2],
      [2, 36, 0.2],
      [2.25, 48, 0.2],
      [2.5, 43, 0.2],
      [2.75, 48, 0.2],
      [3, 36, 0.2],
      [3.25, 48, 0.2],
      [3.5, 43, 0.2],
      [3.75, 52, 0.2],
    ],
    steps: [
      {
        title: 'Saw',
        module: 'osc',
        why: 'A sawtooth.',
        set: {
          'osc1.shape': 2,
          'osc1.range': '16',
        },
        notes: {
          'osc1.range': 'bright.',
        },
        listen: 'a saw.',
      },
      {
        title: 'Hard pluck',
        module: 'filter',
        why: 'A resonant, hard pluck.',
        set: {
          'vcf.freq': 5,
          'vcf.reso': 5,
          'vcf.envDepth': 5,
          'env2.a': 0,
          'env2.d': 3,
          'env2.s': 0,
          'env2.r': 2,
        },
        notes: {
          'vcf.reso': 'snappy.',
          'vcf.envDepth': 'hard.',
        },
        listen: 'a snappy arp.',
      },
      {
        title: 'Distortion',
        module: 'fx',
        why: 'Heavy overdrive. DRIVE 8, overdrive TONE 6.5, overdrive LEVEL 6.5.',
        set: {
          'od.drive': 8,
          'od.tone': 6.5,
          'od.level': 6.5,
          'env1.a': 0,
          'env1.d': 4,
          'env1.s': 0,
          'env1.r': 2,
        },
        notes: {
          'od.level': 'aggressive.',
          'env1.r': 'short.',
        },
        listen: 'a frantic, aggressive arpeggio.',
      },
    ],
    context: {
      'od.drive': 'How aggressive the arp is.',
    },
    tweaks: [
      {
        id: 'vcf.reso',
        try: 'Raise to 7',
        hear: 'A squelchier, more acid arp.',
      },
      {
        id: 'od.drive',
        try: 'Raise to 10',
        hear: 'Blown out.',
      },
    ],
  },
  {
    id: 'rocket-launch',
    name: 'Rocket Launch',
    ref: 'A deep, crackling roar of noise that builds and builds as the engines light',
    artist: 'Space-race documentaries',
    tags: ['fx', 'sound design', 'cinematic'],
    level: 2,
    blurb: 'A deep, crackling roar that builds and builds as the engines light.',
    how: 'A rocket launch is a huge, rising roar of noise with a deep rumble. Noise and a low sine through a filter that Envelope 2 opens slowly, overdriven, with a short delay thickening it.',
    bpm: 60,
    loop: false,
    riff: [[0, 28, 6]],
    steps: [
      {
        title: 'Roar and rumble',
        module: 'osc',
        why: 'Noise and a deep sine.',
        set: {
          'osc1.shape': 4,
          'osc1.range': '32',
          'mix.noise': 10,
        },
        notes: {
          'osc1.range': 'a deep rumble.',
          'mix.noise': 'a roar.',
        },
        listen: 'a hiss and a hum.',
      },
      {
        title: 'Ignition',
        module: 'filter',
        why: 'Envelope 2 opens the filter slowly.',
        set: {
          'vcf.freq': 3.5,
          'vcf.reso': 1,
          'vcf.envDepth': 6,
          'env2.a': 9,
          'env2.d': 9,
          'env2.s': 10,
          'env2.r': 7,
        },
        notes: {
          'vcf.reso': 'dark at first.',
          'vcf.envDepth': 'opens over several seconds.',
        },
        listen: 'the roar building.',
      },
      {
        title: 'Power',
        module: 'fx',
        why: 'Overdrive and a short delay. DRIVE 7, overdrive TONE 4.',
        set: {
          'od.drive': 7,
          'od.tone': 4,
          'delay.time': 1,
          'delay.repeats': 5,
          'delay.mix': 3,
          'env1.a': 6,
          'env1.d': 8,
          'env1.s': 10,
          'env1.r': 7,
        },
        notes: {
          'od.tone': 'crackling.',
          'delay.mix': 'thick.',
          'env1.r': 'builds in.',
        },
        listen: 'a massive, building roar.',
      },
    ],
    context: {
      'env2.a': 'How long the launch takes to build.',
    },
    tweaks: [
      {
        id: 'env2.a',
        try: 'Shorten to 8',
        hear: 'A faster lift-off.',
      },
      {
        id: 'od.drive',
        try: 'Raise to 10',
        hear: 'A crackling, overloaded launch.',
      },
    ],
  },
  {
    id: 'arcade-coin',
    name: 'Arcade Coin',
    ref: 'Two quick square-wave notes, the second ringing higher: the coin "bling" of 1980s arcade games',
    artist: '1980s arcade games',
    tags: ['fx', 'game music', 'retro', '80s'],
    level: 1,
    blurb: 'A bright, two-note "bling" for picking up a coin.',
    how: 'Arcade coins are two quick square-wave notes, the second higher and ringing. A square, no filtering, and a short ring.',
    bpm: 150,
    riff: [
      [0, 83, 0.15],
      [0.15, 88, 0.6],
      [2, 83, 0.15],
      [2.15, 88, 0.6],
    ],
    steps: [
      {
        title: 'Square',
        module: 'osc',
        why: 'A square.',
        set: {
          'osc1.shape': 1,
          'osc1.width': 5,
          'vcf.freq': 9.5,
        },
        notes: {
          'osc1.width': 'square.',
          'vcf.freq': 'open.',
        },
        listen: 'a beep.',
      },
      {
        title: 'Ring',
        module: 'amp',
        why: 'A short ring.',
        set: {
          'env1.a': 0,
          'env1.d': 7,
          'env1.s': 0,
          'env1.r': 6,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'rings.',
        },
        listen: '"b-ling!".',
      },
    ],
    context: {
      'osc1.width': 'The tone of the beep.',
    },
    tweaks: [
      {
        id: 'osc1.width',
        try: 'Lower to 2',
        hear: 'A thinner, more NES-like coin.',
      },
      {
        id: 'env1.d',
        try: 'Shorten to 5.5',
        hear: 'A clipped, tiny coin.',
      },
    ],
  },
  {
    id: 'power-up-sweep',
    name: 'Power-Up Sweep',
    ref: 'A rising sweep with a fast trill on top, the power-up chirp of 1980s arcade games',
    artist: '1980s arcade games',
    tags: ['fx', 'game music', 'retro', '80s'],
    level: 2,
    blurb: 'A rising, trilling sweep for collecting a power-up.',
    how: 'A power-up sound rises in pitch while trilling. Envelope 2, with a slow attack, goes through Attenuator 1 into pitch so each note rises; the square LFO, through Attenuator 2 into pitch too, adds a fast trill.',
    bpm: 120,
    riff: [
      [0, 60, 1.2],
      [2, 64, 1.2],
    ],
    steps: [
      {
        title: 'Square',
        module: 'osc',
        why: 'A square.',
        set: {
          'osc1.shape': 1,
          'osc1.width': 5,
          'vcf.freq': 9,
          'od.drive': 1,
        },
        notes: {
          'osc1.width': 'square.',
          'vcf.freq': 'open.',
        },
        listen: 'a beep.',
      },
      {
        title: 'Patch ENV 2 → ATT1 IN, ATT 1 → OSC 1+2',
        module: 'patch',
        why: 'Envelope 2 raises the pitch over the note. ENV 2 → ATT1 IN: envelope. ATT 1 out → OSC 1+2: rises the pitch.',
        set: {
          'att.1': 7,
          'env2.a': 6,
          'env2.d': 6,
          'env2.s': 10,
          'env2.r': 3,
        },
        notes: {
          'att.1': 'about two octaves.',
          'env2.r': 'rises over about half a second.',
        },
        cables: [
          ['j.env2', 'j.att1In'],
          ['j.att1', 'j.osc12In'],
        ],
        listen: 'a rising sweep.',
      },
      {
        title: 'Patch ATT 2 → OSC 1',
        module: 'patch',
        why: 'A fast square LFO through Attenuator 2 trills Oscillator 1. ATT 2 out → OSC 1: trills the pitch.',
        set: {
          'att.2': 3,
          'lfo.rate': 6.2,
          'lfo.shape': 3,
          'env1.a': 0,
          'env1.d': 6,
          'env1.s': 10,
          'env1.r': 3,
        },
        notes: {
          'lfo.shape': 'a fast trill.',
          'env1.r': 'held.',
        },
        cables: [['j.att2', 'j.osc1In']],
        listen: 'a trilling, rising sweep.',
      },
    ],
    context: {
      'att.1': 'How far the sweep rises.',
    },
    tweaks: [
      {
        id: 'env2.a',
        try: 'Lengthen to 7',
        hear: 'A longer, grander power-up.',
      },
      {
        id: 'att.2',
        try: 'Raise to 5',
        hear: 'A wider trill.',
      },
    ],
  },
  {
    id: 'transporter-shimmer',
    name: 'Transporter Shimmer',
    ref: 'A sparkling whine of rapidly jumping high tones, the beam-me-up shimmer of 1960s TV science fiction',
    artist: '1960s science-fiction TV',
    tags: ['fx', 'sci-fi', 'retro', '60s'],
    level: 3,
    blurb: 'A sparkling, shimmering whine of rapidly jumping high tones.',
    how: 'Sci-fi transporters sparkle. The S&H, running fast, jumps the pitch of a high sine through Attenuator 1, and a short echo smears the jumps into a shimmer. A slow fade in and out is the beam.',
    bpm: 60,
    loop: false,
    riff: [[0, 84, 4]],
    steps: [
      {
        title: 'A high sine',
        module: 'osc',
        why: 'A sine, high.',
        set: {
          'osc1.shape': 4,
          'osc1.range': '8',
          'vcf.freq': 9.5,
        },
        notes: {
          'osc1.range': 'pure.',
          'vcf.freq': 'open.',
        },
        listen: 'a high tone.',
      },
      {
        title: 'Patch S&H → ATT1 IN, ATT 1 → OSC 1+2',
        module: 'patch',
        why: 'Fast random steps jump the pitch. S&H → ATT1 IN: random steps. ATT 1 out → OSC 1+2: jumps the pitch.',
        set: {
          'sh.rate': 9.5,
          'sh.glide': 2,
          'att.1': 4.5,
        },
        notes: {
          'sh.glide': 'fast steps, slightly smoothed.',
          'att.1': 'jumps of several semitones.',
        },
        cables: [
          ['j.sh', 'j.att1In'],
          ['j.att1', 'j.osc12In'],
        ],
        listen: 'sparkling, jumping tones.',
      },
      {
        title: 'The beam',
        module: 'fx',
        why: 'A short echo and a slow fade.',
        set: {
          'delay.time': 3,
          'delay.repeats': 6,
          'delay.mix': 4.5,
          'env1.a': 7.5,
          'env1.d': 8,
          'env1.s': 10,
          'env1.r': 8,
          'od.drive': 1,
        },
        notes: {
          'delay.mix': 'a shimmer.',
          'env1.r': 'fades in over a second or two.',
        },
        listen: 'a sparkling beam materialising.',
      },
    ],
    context: {
      'sh.rate': 'How fast the sparkle jumps.',
    },
    tweaks: [
      {
        id: 'sh.rate',
        try: 'Lower to 8',
        hear: 'A slower, glittery sparkle.',
      },
      {
        id: 'att.1',
        try: 'Raise to 6',
        hear: 'Wider, wilder sparkles.',
      },
    ],
  },
  {
    id: 'gusting-wind',
    name: 'Gusting Wind',
    ref: 'Whistling wind noise that gusts and dies away unpredictably, as if through trees',
    artist: 'Nature recordings',
    tags: ['fx', 'nature', 'ambient'],
    level: 3,
    blurb: 'A soft, whistling wind that gusts and dies down unpredictably.',
    how: 'Wind is noise whose colour and loudness change unpredictably. Noise through a resonant band-pass, with smoothed random voltage (S&H through the slew limiter) moving the cutoff, makes the gusts.',
    bpm: 60,
    loop: false,
    riff: [[0, 60, 6]],
    steps: [
      {
        title: 'Air',
        module: 'osc',
        why: 'Noise through a band-pass.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 4,
          'mix.noise': 10,
          'vcf.mode': 'bp',
          'vcf.freq': 6.5,
          'vcf.reso': 6,
        },
        notes: {
          'osc1.shape': 'a quiet sine.',
          'mix.noise': 'noise.',
          'vcf.reso': 'a whistling band.',
        },
        listen: 'a whistling hiss.',
      },
      {
        title: 'Patch S&H → SLEW IN, SLEW → FREQ MOD',
        module: 'patch',
        why: 'Smoothed random voltage moves the band. S&H → SLEW IN: random steps. SLEW out → FREQ MOD: gusts.',
        set: {
          'sh.rate': 4,
          'slew.time': 7.5,
          'vcf.modDepth': 5,
        },
        notes: {
          'sh.rate': 'a new gust every half-second or so.',
          'slew.time': 'smooth gusts.',
          'vcf.modDepth': 'wide.',
        },
        cables: [
          ['j.sh', 'j.slewIn'],
          ['j.slew', 'j.freqMod'],
        ],
        listen: 'gusts rising and falling.',
      },
      {
        title: 'Steady',
        module: 'amp',
        why: 'A slow fade.',
        set: {
          'env1.a': 6,
          'env1.d': 8,
          'env1.s': 10,
          'env1.r': 7,
          'out.volume': 9,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'slow.',
          'out.volume': 'more level.',
        },
        listen: 'wind in the trees.',
      },
    ],
    context: {
      'vcf.reso': 'How much the wind whistles.',
    },
    tweaks: [
      {
        id: 'vcf.reso',
        try: 'Raise to 8',
        hear: 'A howling, whistling gale.',
      },
      {
        id: 'sh.rate',
        try: 'Lower to 3',
        hear: 'Long, slow gusts.',
      },
    ],
  },
  {
    id: 'ecg-monitor',
    name: 'Heart Monitor',
    ref: 'A clean, regular bedside "beep" about once a second, as heard in every hospital drama',
    artist: 'Hospital drama sound effects',
    tags: ['fx', 'foley', 'tv'],
    level: 2,
    blurb: 'A clean, regular "beep... beep..." from a bedside monitor.',
    how: 'The LFO, patched into E.GATE 1, fires a short beep about once a second. A pure, slightly hollow tone with a short echo.',
    bpm: 60,
    loop: false,
    riff: [[0, 83, 6]],
    steps: [
      {
        title: 'Beep',
        module: 'osc',
        why: 'A sine–triangle blend. Osc 1 SHAPE 3.6 (triangle–sine blend).',
        set: {
          'osc1.shape': 3.6,
          'vcf.freq': 9,
          'env1.a': 0,
          'env1.d': 6,
          'env1.s': 0,
          'env1.r': 4,
          'od.drive': 1,
        },
        notes: {
          'osc1.shape': 'pure.',
          'vcf.freq': 'open.',
          'env1.r': 'a short beep.',
        },
        listen: 'a beep.',
      },
      {
        title: 'Patch LFO → E.GATE 1',
        module: 'patch',
        why: 'The square LFO fires a beep each cycle. LFO → E.GATE 1: fires each beep.',
        set: {
          'lfo.rate': 3.2,
          'lfo.shape': 3,
        },
        notes: {
          'lfo.shape': 'about one beat a second.',
        },
        cables: [['j.lfo', 'j.gate1']],
        listen: '"beep... beep...".',
      },
    ],
    context: {
      'lfo.rate': 'The heart rate.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Raise to 3.8',
        hear: 'The heart rate rising.',
      },
      {
        id: 'osc1.shape',
        try: 'Set to 1',
        hear: 'A harsher, older monitor.',
      },
    ],
  },
  {
    id: 'summer-cicadas',
    name: 'Summer Cicadas',
    ref: 'A shrill, pulsing buzz that swells and fades like cicadas on a hot Japanese afternoon',
    artist: 'Japanese summer soundscape',
    tags: ['fx', 'nature', 'ambient'],
    level: 3,
    blurb: 'A shrill, pulsing, buzzing drone like cicadas on a hot afternoon.',
    how: 'Cicadas buzz by clicking very fast, and their song swells and fades. High noise through a resonant band-pass, with a fast LFO patched into VCA CV for the buzz, and a slower swell from Envelope 1 underneath via VCA BIAS.',
    bpm: 60,
    loop: false,
    riff: [[0, 60, 6]],
    steps: [
      {
        title: 'Shrill noise',
        module: 'osc',
        why: 'Noise through a high band-pass.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 4,
          'mix.noise': 10,
          'vcf.mode': 'bp',
          'vcf.freq': 8.6,
          'vcf.reso': 6,
          'od.drive': 1,
        },
        notes: {
          'osc1.shape': 'a quiet sine.',
          'mix.noise': 'noise.',
          'vcf.reso': 'a shrill band.',
        },
        listen: 'a shrill hiss.',
      },
      {
        title: 'Patch LFO → VCA CV',
        module: 'patch',
        why: 'A fast LFO chops the loudness into a buzz. LFO → VCA CV: buzzes the loudness.',
        set: {
          'lfo.rate': 6.6,
          'lfo.shape': 0,
          'vca.bias': 1,
          'out.volume': 9,
        },
        notes: {
          'lfo.shape': 'very fast.',
          'vca.bias': 'a little level between pulses.',
          'out.volume': 'more level.',
        },
        cables: [['j.lfo', 'j.vcaCv']],
        listen: 'a pulsing buzz.',
      },
      {
        title: 'Patch S&H → SLEW IN, SLEW → FREQ MOD',
        module: 'patch',
        why: 'Smoothed random voltage shifts the pitch of the buzz, as cicadas come and go. S&H → SLEW IN: random steps. SLEW out → FREQ MOD: shifts the buzz.',
        set: {
          'sh.rate': 3,
          'slew.time': 7,
          'vcf.modDepth': 1.5,
        },
        notes: {
          'vcf.modDepth': 'slow, small shifts.',
        },
        cables: [
          ['j.sh', 'j.slewIn'],
          ['j.slew', 'j.freqMod'],
        ],
        listen: 'a living, shifting chorus.',
      },
    ],
    context: {
      'lfo.rate': 'The cicada’s buzz rate.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Lower to 6',
        hear: 'A slower, rattling species.',
      },
      {
        id: 'vcf.freq',
        try: 'Lower to 8',
        hear: 'A lower, buzzier cicada.',
      },
    ],
  },
  {
    id: 'cello-prelude',
    name: 'Solo Cello',
    ref: 'A warm, woody bowed tone with a bite at the bow and a singing vibrato, close to a solo cello',
    artist: 'Baroque solo cello',
    tags: ['strings', 'baroque', 'classical'],
    level: 2,
    blurb: 'A warm, woody, bowed cello with a gentle bite and a singing vibrato.',
    how: 'A cello is warm and woody with a bright bite from the bow. A sawtooth through a resonant band-pass that follows the keys gives the wooden body, a short bow attack and a slow vibrato through Attenuator 2.',
    bpm: 70,
    riff: [
      [0, 43, 0.5],
      [0.5, 50, 0.5],
      [1, 59, 0.5],
      [1.5, 57, 0.5],
      [2, 59, 0.5],
      [2.5, 50, 0.5],
      [3, 59, 0.5],
      [3.5, 50, 0.5],
    ],
    steps: [
      {
        title: 'Bowed string',
        module: 'osc',
        why: 'A sawtooth an octave down.',
        set: {
          'osc1.shape': 2,
          'osc1.range': '16',
        },
        notes: {
          'osc1.range': 'rich.',
        },
        listen: 'a buzzy string.',
      },
      {
        title: 'Wooden body',
        module: 'filter',
        why: 'A resonant band-pass that follows the keys.',
        set: {
          'vcf.mode': 'bp',
          'vcf.freq': 6.2,
          'vcf.reso': 2.5,
          'vcf.keyTrk': true,
          'vcf.envDepth': 1.5,
          'env2.a': 0,
          'env2.d': 4,
          'env2.s': 3,
          'env2.r': 4,
        },
        notes: {
          'vcf.reso': 'woody.',
          'vcf.keyTrk': 'follows the notes.',
          'vcf.envDepth': 'the bow’s bite.',
        },
        listen: 'a warm, woody tone.',
      },
      {
        title: 'Bowing',
        module: 'amp',
        why: 'A short bow attack.',
        set: {
          'env1.a': 3.5,
          'env1.d': 6,
          'env1.s': 9,
          'env1.r': 5,
          'out.volume': 9,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'bowed.',
          'out.volume': 'the band-pass costs level.',
        },
        listen: 'singing, bowed notes.',
      },
      {
        title: 'Patch ATT 2 → OSC 1+2',
        module: 'patch',
        why: 'Attenuator 2 carries the LFO (low-frequency oscillator) by default. Patched into both oscillators’ pitch, it is vibrato, and the ATT 2 knob is its depth. (It also feeds pulse width, which only changes the pulse and tone-mod shapes.) ATT 2 out → OSC 1+2: the LFO, scaled by ATT 2, to pitch.',
        set: {
          'att.2': 0.9,
          'lfo.rate': 4.3,
          'lfo.shape': 0,
        },
        notes: {
          'att.2': 'vibrato depth.',
          'lfo.shape': 'a smooth sine wobble.',
        },
        cables: [['j.att2', 'j.osc12In']],
        listen: 'a warm vibrato.',
      },
    ],
    context: {
      'vcf.freq': 'The cello’s body resonance.',
    },
    tweaks: [
      {
        id: 'vcf.reso',
        try: 'Raise to 4.5',
        hear: 'A nasal, viola-da-gamba tone.',
      },
      {
        id: 'env1.a',
        try: 'Lengthen to 5',
        hear: 'Softer, legato bowing.',
      },
    ],
  },
  {
    id: 'bitches-brew-bass-clarinet',
    name: 'Bass Clarinet',
    ref: 'A dark, hollow low reed, breathy and a little eerie, like a bass clarinet in early-1970s jazz fusion',
    artist: 'Jazz fusion',
    tags: ['wind', 'jazz fusion', '70s'],
    level: 2,
    blurb: 'A dark, woody, hollow low reed, breathy and a little eerie.',
    how: 'A clarinet is a square-like tone (mostly odd harmonics); an octave down and through a dark filter with breath, it is a bass clarinet.',
    bpm: 80,
    riff: [
      [0, 45, 1],
      [1, 48, 0.5],
      [1.5, 50, 0.5],
      [2, 51, 1],
      [3, 50, 0.5],
      [3.5, 48, 0.5],
    ],
    steps: [
      {
        title: 'Hollow reed',
        module: 'osc',
        why: 'A pulse at square width, an octave down.',
        set: {
          'osc1.shape': 1,
          'osc1.width': 5,
          'osc1.range': '16',
          'mix.noise': 1.5,
        },
        notes: {
          'osc1.range': 'hollow.',
          'mix.noise': 'breath.',
        },
        listen: 'a hollow tone.',
      },
      {
        title: 'Dark',
        module: 'filter',
        why: 'A dark filter that follows the keys.',
        set: {
          'vcf.freq': 6,
          'vcf.reso': 1.5,
          'vcf.keyTrk': true,
        },
        notes: {
          'vcf.reso': 'woody.',
          'vcf.keyTrk': 'follows the notes.',
        },
        listen: 'a dark reed.',
      },
      {
        title: 'Breathed',
        module: 'amp',
        why: 'A breathed start.',
        set: {
          'env1.a': 3,
          'env1.d': 6,
          'env1.s': 10,
          'env1.r': 4.5,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'breathed.',
        },
        listen: 'an eerie, woody line.',
      },
      {
        title: 'Patch ATT 2 → OSC 1+2',
        module: 'patch',
        why: 'Attenuator 2 carries the LFO (low-frequency oscillator) by default. Patched into both oscillators’ pitch, it is vibrato, and the ATT 2 knob is its depth. (It also feeds pulse width, which only changes the pulse and tone-mod shapes.) ATT 2 out → OSC 1+2: the LFO, scaled by ATT 2, to pitch.',
        set: {
          'att.2': 0.5,
          'lfo.rate': 4.5,
          'lfo.shape': 0,
        },
        notes: {
          'att.2': 'vibrato depth.',
          'lfo.shape': 'a smooth sine wobble.',
        },
        cables: [['j.att2', 'j.osc12In']],
        listen: 'a hint of vibrato.',
      },
    ],
    context: {
      'osc1.width': 'At 5, a square: mostly odd harmonics, like a clarinet.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Raise to 7',
        hear: 'A brighter, B-flat clarinet.',
      },
      {
        id: 'mix.noise',
        try: 'Raise to 3',
        hear: 'A breathier, more spectral reed.',
      },
    ],
  },
  {
    id: 'favorite-things-soprano',
    name: 'Soprano Saxophone',
    ref: 'A bright, nasal, keening reed with a bite, like a modal-jazz soprano sax',
    artist: 'Modal jazz',
    tags: ['wind', 'jazz', '60s'],
    level: 2,
    blurb: 'A bright, nasal, keening soprano sax with a bite.',
    how: 'A soprano sax is bright, nasal and piercing. A sawtooth through a resonant band-pass that follows the keys, a quick envelope bite and a little breath.',
    bpm: 150,
    riff: [
      [0, 76, 0.5],
      [0.5, 83, 0.5],
      [1, 83, 0.5],
      [1.5, 79, 0.5],
      [2, 76, 0.5],
      [2.5, 76, 0.5],
      [3, 71, 1],
    ],
    steps: [
      {
        title: 'Reed',
        module: 'osc',
        why: 'A sawtooth with breath.',
        set: {
          'osc1.shape': 2,
          'mix.noise': 1.5,
        },
        notes: {
          'osc1.shape': 'bright.',
          'mix.noise': 'breath.',
        },
        listen: 'a bright tone.',
      },
      {
        title: 'Nasal',
        module: 'filter',
        why: 'A resonant band-pass that follows the keys.',
        set: {
          'vcf.mode': 'bp',
          'vcf.freq': 7.2,
          'vcf.reso': 3.5,
          'vcf.keyTrk': true,
          'vcf.envDepth': 2,
          'env2.a': 0,
          'env2.d': 4,
          'env2.s': 3,
          'env2.r': 4,
        },
        notes: {
          'vcf.reso': 'nasal.',
          'vcf.keyTrk': 'follows the notes.',
          'vcf.envDepth': 'a bite.',
        },
        listen: 'a keening tone.',
      },
      {
        title: 'Tongued',
        module: 'amp',
        why: 'A quick, tongued attack.',
        set: {
          'env1.a': 1.5,
          'env1.d': 6,
          'env1.s': 10,
          'env1.r': 4,
          'porta.time': 0.8,
          'out.volume': 9,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'tongued.',
          'porta.time': 'slight slurs.',
          'out.volume': 'the band-pass costs level.',
        },
        listen: 'a piercing, modal line.',
      },
    ],
    context: {
      'vcf.reso': 'How nasal the reed is.',
    },
    tweaks: [
      {
        id: 'vcf.reso',
        try: 'Raise to 5',
        hear: 'More nasal, closer to a shehnai.',
      },
      {
        id: 'vcf.envDepth',
        try: 'Raise to 4',
        hear: 'A harder bite.',
      },
    ],
  },
  {
    id: 'mustt-harmonium',
    name: 'Harmonium',
    ref: 'A reedy, pumping harmonium holding a drone under the melody, as it does when it leads qawwali',
    artist: 'Qawwali',
    tags: ['keys', 'qawwali', 'world'],
    level: 2,
    blurb: 'A reedy, pumping harmonium with a held drone note under a melody.',
    how: 'Qawwali is led by harmonium: hand-pumped reeds, buzzy and warm. PARAPHONIC lets one oscillator hold a drone while the other plays, both reedy pulses, with a soft swell from the bellows.',
    bpm: 120,
    riff: [
      [0, 48, 8],
      [0, 67, 0.5],
      [0.5, 68, 0.5],
      [1, 70, 1],
      [2, 68, 0.5],
      [2.5, 67, 0.5],
      [3, 65, 1],
      [4, 67, 2],
    ],
    steps: [
      {
        title: 'Reeds',
        module: 'osc',
        why: 'Pulses, paraphonic.',
        set: {
          'osc1.shape': 1,
          'osc1.width': 3.5,
          'osc2.shape': 1,
          'osc2.width': 3.5,
          'osc.mix': 0,
          'osc.para': true,
        },
        notes: {
          'osc2.width': 'reedy.',
          'osc.mix': 'equal.',
          'osc.para': 'drone and melody.',
        },
        listen: 'reedy tones.',
      },
      {
        title: 'Warm',
        module: 'filter',
        why: 'A warm filter.',
        set: {
          'vcf.freq': 7,
          'vcf.reso': 1.5,
        },
        notes: {
          'vcf.reso': 'warm.',
        },
        listen: 'a warm reed.',
      },
      {
        title: 'Bellows',
        module: 'amp',
        why: 'A soft swell.',
        set: {
          'env1.a': 2.5,
          'env1.d': 6,
          'env1.s': 10,
          'env1.r': 5,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'pumped.',
        },
        listen: 'a devotional, driving melody.',
      },
      {
        title: 'Patch ATT 2 → OSC 1+2',
        module: 'patch',
        why: 'Attenuator 2 carries the LFO (low-frequency oscillator) by default. Patched into both oscillators’ pitch, it is vibrato, and the ATT 2 knob is its depth. (It also feeds pulse width, which only changes the pulse and tone-mod shapes.) ATT 2 out → OSC 1+2: the LFO, scaled by ATT 2, to pitch.',
        set: {
          'att.2': 0.6,
          'lfo.rate': 5.2,
          'lfo.shape': 0,
        },
        notes: {
          'att.2': 'vibrato depth.',
          'lfo.shape': 'a smooth sine wobble.',
        },
        cables: [['j.att2', 'j.osc12In']],
        listen: 'a slight bellows tremble.',
      },
    ],
    context: {
      'osc.para': 'One key holds the drone, the other plays.',
    },
    tweaks: [
      {
        id: 'osc1.width',
        try: 'Lower to 2',
        hear: 'A thinner, more nasal reed.',
      },
      {
        id: 'vcf.freq',
        try: 'Raise to 8',
        hear: 'A brighter, louder harmonium.',
      },
    ],
  },
  {
    id: 'kalimba-story',
    name: 'Kalimba',
    ref: 'A soft, plucked metal tine with a gentle "plink", the thumb piano heard in 1970s soul and funk',
    artist: '1970s soul',
    tags: ['pluck', 'funk', 'soul', '70s'],
    level: 3,
    blurb: 'A soft, woody, plucked metal tine with a gentle "plink".',
    how: 'The kalimba is an African thumb piano: metal tines plucked by the thumbs. A little FM (Oscillator 2 through Attenuator 1 into Oscillator 1, faded by Envelope 2 on ATT1 CV) gives the tine’s bright start, and a short decay keeps it woody.',
    bpm: 110,
    riff: [
      [0, 72, 0.5],
      [0.5, 76, 0.5],
      [1, 79, 0.5],
      [1.5, 76, 0.5],
      [2, 74, 0.5],
      [2.5, 72, 0.5],
      [3, 69, 1],
    ],
    steps: [
      {
        title: 'Tine',
        module: 'osc',
        why: 'Two sines; Oscillator 2 modulates.',
        set: {
          'osc1.shape': 4,
          'osc2.shape': 4,
          'osc2.range': '8',
          'osc1.range': '8',
          'osc2.tune': 0,
          'osc.mix': -5,
          'vcf.freq': 9,
        },
        notes: {
          'osc1.range': 'pure.',
          'osc2.tune': 'the same pitch.',
          'osc.mix': 'only Oscillator 1 heard.',
          'vcf.freq': 'open.',
        },
        listen: 'a pure tone.',
      },
      {
        title: 'Patch OSC 2 → ATT1 IN, ATT 1 → OSC 1, ENV 2 → ATT1 CV',
        module: 'patch',
        why: 'A brief burst of FM at the pluck. OSC 2 out → ATT1 IN: the modulator. ATT 1 out → OSC 1: bends the carrier. ENV 2 → ATT1 CV: only at the pluck.',
        set: {
          'att.1': 5,
          'env2.a': 0,
          'env2.d': 3.5,
          'env2.s': 0,
          'env2.r': 3,
        },
        notes: {
          'att.1': 'a bright pluck.',
          'env2.r': 'very short.',
        },
        cables: [
          ['j.osc2', 'j.att1In'],
          ['j.att1', 'j.osc1In'],
          ['j.env2', 'j.att1Cv'],
        ],
        listen: 'a "plink".',
      },
      {
        title: 'Short',
        module: 'amp',
        why: 'A short, woody decay.',
        set: {
          'env1.a': 0,
          'env1.d': 6.5,
          'env1.s': 0,
          'env1.r': 5,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'short.',
        },
        listen: 'a gentle kalimba melody.',
      },
    ],
    context: {
      'att.1': 'How bright the pluck is.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Raise to 7',
        hear: 'A brighter, more metallic tine.',
      },
      {
        id: 'env1.d',
        try: 'Lengthen to 7.5',
        hear: 'A bigger, resonant kalimba.',
      },
    ],
  },
  {
    id: 'born-to-run-glock',
    name: 'Glockenspiel',
    ref: 'A bright, piercing steel-bar ring that doubles a melody, the glockenspiel of 1970s wall-of-sound rock',
    artist: 'Wall-of-sound rock',
    tags: ['keys', 'rock', 'orchestral', '70s'],
    level: 2,
    blurb: 'A bright, piercing, ringing steel-bar tone that doubles a rock melody.',
    how: 'Wall-of-sound rock often doubles the melody on glockenspiel. A sine with a quick burst of FM for the strike and a long ring.',
    bpm: 146,
    riff: [
      [0, 76, 0.5],
      [0.5, 79, 0.5],
      [1, 81, 1],
      [2, 79, 0.5],
      [2.5, 76, 0.5],
      [3, 74, 1],
    ],
    steps: [
      {
        title: 'Bars',
        module: 'osc',
        why: 'Sines, high; Oscillator 2 a fifth above modulates.',
        set: {
          'osc1.shape': 4,
          'osc2.shape': 4,
          'osc1.range': '8',
          'osc2.range': '8',
          'osc2.tune': 2.92,
          'osc.mix': -5,
          'vcf.freq': 9.5,
        },
        notes: {
          'osc2.tune': 'a sine and a modulator a fifth up.',
          'osc.mix': 'only Oscillator 1 heard.',
          'vcf.freq': 'open.',
        },
        listen: 'a high sine.',
      },
      {
        title: 'Patch OSC 2 → ATT1 IN, ATT 1 → OSC 1, ENV 2 → ATT1 CV',
        module: 'patch',
        why: 'FM at the strike. OSC 2 out → ATT1 IN: modulator. ATT 1 out → OSC 1: bends the carrier. ENV 2 → ATT1 CV: only at the strike.',
        set: {
          'att.1': 6,
          'env2.a': 0,
          'env2.d': 4,
          'env2.s': 0,
          'env2.r': 3,
        },
        notes: {
          'att.1': 'a bright strike.',
          'env2.r': 'short.',
        },
        cables: [
          ['j.osc2', 'j.att1In'],
          ['j.att1', 'j.osc1In'],
          ['j.env2', 'j.att1Cv'],
        ],
        listen: 'a hard "ting".',
      },
      {
        title: 'Ring',
        module: 'amp',
        why: 'A long ring.',
        set: {
          'env1.a': 0,
          'env1.d': 8,
          'env1.s': 0,
          'env1.r': 7,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'rings.',
        },
        listen: 'a sparkling, ringing melody.',
      },
    ],
    context: {
      'att.1': 'How hard the mallet strikes.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Raise to 8',
        hear: 'A harder, brassier mallet.',
      },
      {
        id: 'env1.d',
        try: 'Shorten to 6.5',
        hear: 'A shorter, xylophone-like ring.',
      },
    ],
  },
  {
    id: 'danse-macabre-xylophone',
    name: 'Xylophone',
    ref: 'A dry, hard, woody mallet tone with a very short decay, rattling like a xylophone',
    artist: 'Orchestral percussion',
    tags: ['perc', 'orchestral', 'classical'],
    level: 1,
    blurb: 'A dry, hard, woody mallet tone, like rattling bones.',
    how: 'A xylophone is hard wooden bars struck with mallets. A triangle–sine through a short, resonant pluck, with a very short decay.',
    bpm: 140,
    riff: [
      [0, 76, 0.25],
      [0.25, 77, 0.25],
      [0.5, 76, 0.25],
      [0.75, 72, 0.25],
      [1, 76, 0.5],
      [1.5, 74, 0.5],
      [2, 72, 0.25],
      [2.25, 71, 0.25],
      [2.5, 69, 0.5],
      [3, 68, 1],
    ],
    steps: [
      {
        title: 'Wood',
        module: 'osc',
        why: 'A triangle–sine blend, up an octave. Osc 1 SHAPE 3.5 (triangle–sine blend), Osc 1 RANGE 8’',
        set: {
          'osc1.shape': 3.5,
          'osc1.range': '8',
          'osc1.tune': 0,
        },
        notes: {
          'osc1.range': 'hard and woody.',
          'osc1.tune': 'in tune.',
        },
        listen: 'a soft tone.',
      },
      {
        title: 'Knock',
        module: 'filter',
        why: 'A short, resonant pluck.',
        set: {
          'vcf.freq': 7,
          'vcf.reso': 4,
          'vcf.keyTrk': true,
          'vcf.envDepth': 3,
          'env2.a': 0,
          'env2.d': 3,
          'env2.s': 0,
          'env2.r': 2,
        },
        notes: {
          'vcf.reso': 'woody.',
          'vcf.keyTrk': 'follows the keys.',
          'vcf.envDepth': 'a knock.',
        },
        listen: 'a knock.',
      },
      {
        title: 'Dry',
        module: 'amp',
        why: 'A very short decay.',
        set: {
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 0,
          'env1.r': 4,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'dry.',
        },
        listen: 'rattling bones.',
      },
    ],
    context: {
      'env1.d': 'How dry the bars are.',
    },
    tweaks: [
      {
        id: 'env1.d',
        try: 'Lengthen to 6.5',
        hear: 'A marimba-like ring.',
      },
      {
        id: 'vcf.reso',
        try: 'Raise to 6',
        hear: 'A harder, more glassy mallet.',
      },
    ],
  },
  {
    id: 'iron-man-power-chord',
    name: 'Power Chord',
    ref: 'A heavy, distorted root-and-fifth chord that slides between positions: the heavy-metal power chord',
    artist: '1970s heavy metal',
    tags: ['lead', 'heavy metal', '70s'],
    level: 2,
    blurb: 'A heavy, distorted root-and-fifth power chord that slides between positions.',
    how: 'Heavy-metal riffs are built on power chords: a root and a fifth through a distorted amp. PARAPHONIC gives each oscillator one of the two notes; heavy overdrive and a little portamento for the slides.',
    bpm: 76,
    riff: [
      [0, 47, 1],
      [0, 54, 1],
      [1, 50, 1],
      [1, 57, 1],
      [2, 50, 0.5],
      [2, 57, 0.5],
      [2.5, 52, 1.5],
      [2.5, 59, 1.5],
    ],
    steps: [
      {
        title: 'Root and fifth',
        module: 'osc',
        why: 'Sawtooths, paraphonic.',
        set: {
          'osc1.shape': 2,
          'osc1.range': '16',
          'osc2.shape': 2,
          'osc2.range': '16',
          'osc.mix': 0,
          'osc.para': true,
        },
        notes: {
          'osc2.range': 'guitar-low.',
          'osc.mix': 'equal.',
          'osc.para': 'two notes.',
        },
        listen: 'a chord.',
      },
      {
        title: 'Amp',
        module: 'fx',
        why: 'Heavy overdrive and a mid filter. DRIVE 9, overdrive TONE 5, overdrive LEVEL 6.5.',
        set: {
          'od.drive': 9,
          'od.tone': 5,
          'od.level': 6.5,
          'vcf.freq': 6.8,
          'vcf.reso': 2,
        },
        notes: {
          'od.level': 'heavy.',
          'vcf.reso': 'a mid-heavy amp.',
        },
        listen: 'a heavy chord.',
      },
      {
        title: 'Slides',
        module: 'glide',
        why: 'Portamento and a sustaining envelope.',
        set: {
          'porta.time': 2,
          'env1.a': 0.5,
          'env1.d': 7,
          'env1.s': 9,
          'env1.r': 5,
        },
        notes: {
          'porta.time': 'slides.',
          'env1.r': 'sustaining.',
        },
        listen: 'a crushing, sliding riff.',
      },
    ],
    context: {
      'osc.para': 'Gives the root and the fifth an oscillator each.',
    },
    tweaks: [
      {
        id: 'od.drive',
        try: 'Raise to 10',
        hear: 'A doom-metal wall.',
      },
      {
        id: 'porta.time',
        try: 'Raise to 3.5',
        hear: 'Slower, sludgier slides.',
      },
    ],
  },
  {
    id: 'misirlou-tremolo',
    name: 'Surf Tremolo Picking',
    ref: 'A twangy note picked so fast it blurs into a buzz, a synth take on surf-rock tremolo picking',
    artist: 'Surf rock',
    tags: ['lead', 'surf rock', '60s'],
    level: 3,
    blurb:
      'A twangy, reverb-soaked guitar note picked so fast it becomes a buzz, only while a key is held.',
    how: 'Surf guitarists pick one note as fast as they can. The square LFO retriggers Envelope 1, but first it goes through Attenuator 1 with MIDI GATE on ATT1 CV: the attenuator acts as a VCA (voltage-controlled amplifier), letting the LFO through only while a key is down. A short, feeding-back delay is the spring reverb.',
    bpm: 150,
    riff: [
      [0, 64, 1],
      [1, 65, 1],
      [2, 68, 1],
      [3, 69, 0.5],
      [3.5, 71, 0.5],
    ],
    steps: [
      {
        title: 'Twangy guitar',
        module: 'osc',
        why: 'A sawtooth through a resonant filter.',
        set: {
          'osc1.shape': 2,
          'vcf.freq': 7.2,
          'vcf.reso': 3,
          'env1.a': 0,
          'env1.d': 4,
          'env1.s': 0,
          'env1.r': 3,
        },
        notes: {
          'osc1.shape': 'bright.',
          'vcf.reso': 'twangy.',
          'env1.r': 'a pick.',
        },
        listen: 'one pick per note.',
      },
      {
        title: 'Patch LFO → ATT1 IN, MIDI GATE → ATT1 CV, ATT 1 → E.GATE 1',
        module: 'patch',
        why: 'Attenuator 1 passes the LFO only while a key is held, and its output fires Envelope 1. LFO → ATT1 IN: the LFO. MIDI GATE → ATT1 CV: opens the attenuator only while a key is down. ATT 1 out → E.GATE 1: fires the picks.',
        set: {
          'att.1': 8,
          'lfo.rate': 5.7,
          'lfo.shape': 3,
        },
        notes: {
          'att.1': 'enough level to cross the gate threshold.',
          'lfo.shape': 'about twelve picks a second.',
        },
        cables: [
          ['j.lfo', 'j.att1In'],
          ['j.midiGate', 'j.att1Cv'],
          ['j.att1', 'j.gate1'],
        ],
        listen: 'rapid-fire picking while a key is held.',
      },
      {
        title: 'Spring reverb',
        module: 'fx',
        why: 'A short delay with feedback.',
        set: {
          'delay.time': 2.5,
          'delay.repeats': 6,
          'delay.mix': 3.5,
          'od.drive': 3,
        },
        notes: {
          'delay.mix': 'a splashy spring.',
          'od.drive': 'a little amp grit.',
        },
        listen: 'a surf-guitar roar.',
      },
    ],
    context: {
      'att.1': 'With ATT1 CV patched, Attenuator 1 works as a gate for the LFO.',
      'lfo.rate': 'Picking speed.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Raise to 6.2',
        hear: 'Even faster picking.',
      },
      {
        id: 'delay.repeats',
        try: 'Raise to 7.5',
        hear: 'More drip in the spring reverb.',
      },
    ],
  },
  {
    id: 'silver-apples-moon',
    name: 'Random Buchla-Style Melody',
    ref: 'A self-playing stream of pinging notes at random pitches, the Buchla burble of Subotnick’s "Silver Apples of the Moon"',
    artist: 'Morton Subotnick',
    tags: ['seq', 'electronic', 'experimental', '60s'],
    level: 3,
    blurb:
      'A self-playing stream of pinging notes at random pitches, each one struck as it changes.',
    how: 'Subotnick’s Buchla pieces burble with self-generated melodies. The LFO’s square is copied by the multiple: one copy clocks the S&H, the other fires Envelope 1. The S&H’s random readings, through Attenuator 1, set the pitch, so every ping lands on a new, random note.',
    bpm: 60,
    loop: false,
    riff: [[0, 60, 6]],
    steps: [
      {
        title: 'A ping',
        module: 'osc',
        why: 'A triangle through a resonant filter that follows the keys.',
        set: {
          'osc1.shape': 3,
          'vcf.freq': 6.5,
          'vcf.reso': 5,
          'vcf.keyTrk': true,
          'env1.a': 0,
          'env1.d': 5.5,
          'env1.s': 0,
          'env1.r': 4.5,
          'od.drive': 1,
        },
        notes: {
          'osc1.shape': 'soft.',
          'vcf.reso': 'ringing.',
          'vcf.keyTrk': 'the ring follows the pitch.',
          'env1.r': 'a ping.',
        },
        listen: 'one ping.',
      },
      {
        title: 'Patch MULT 1 → S&H CLOCK, MULT 2 → E.GATE 1',
        module: 'patch',
        why: 'The multiple carries the LFO by default. One copy clocks the S&H, the other fires each ping, so each new random value gets its own ping. MULT 1 → S&H CLOCK: clocks the S&H. MULT 2 → E.GATE 1: fires each ping.',
        set: {
          'lfo.rate': 4.2,
          'lfo.shape': 3,
        },
        notes: {
          'lfo.shape': 'about three notes a second.',
        },
        cables: [
          ['j.mult1', 'j.shClock'],
          ['j.mult2', 'j.gate1'],
        ],
        listen: 'pings at a steady rate.',
      },
      {
        title: 'Patch S&H → ATT1 IN, ATT 1 → OSC 1+2',
        module: 'patch',
        why: 'The random readings set the pitch. S&H → ATT1 IN: random readings. ATT 1 out → OSC 1+2: set the pitch.',
        set: {
          'att.1': 4,
          'sh.glide': 0,
          'delay.time': 7.5,
          'delay.repeats': 4,
          'delay.mix': 2.5,
        },
        notes: {
          'att.1': 'a spread of about an octave.',
          'sh.glide': 'hard steps.',
          'delay.mix': 'echoes.',
        },
        cables: [
          ['j.sh', 'j.att1In'],
          ['j.att1', 'j.osc12In'],
        ],
        listen: 'a burbling, random melody.',
      },
    ],
    context: {
      'att.1': 'How wide the random melody ranges.',
      'lfo.rate': 'How fast the notes come.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Raise to 6',
        hear: 'Wilder leaps across several octaves.',
      },
      {
        id: 'sh.glide',
        try: 'Raise to 5',
        hear: 'Each note slides into the next.',
      },
    ],
  },
  {
    id: 'o-superman-ah',
    name: 'Looping "Ah"',
    ref: 'A breathy vowel pulsing on and off in a steady loop by itself, like a sung "ha" caught on repeat',
    artist: 'Minimalist art pop',
    tags: ['fx', 'art pop', 'minimalism', '80s'],
    level: 3,
    blurb: 'A soft, vowel-like "ah" that pulses on and off by itself in a steady loop.',
    how: 'A looped, pulsing "ha" is mostly a vowel and a rhythm. A band-pass filter gives a vowel, and the LFO, patched into VCA CV, pulses it in a steady rhythm. A short echo softens each pulse.',
    bpm: 60,
    loop: false,
    riff: [[0, 60, 6]],
    steps: [
      {
        title: 'A voice',
        module: 'osc',
        why: 'A sawtooth through a vowel-like band-pass.',
        set: {
          'osc1.shape': 2,
          'mix.noise': 1,
          'vcf.mode': 'bp',
          'vcf.freq': 6.7,
          'vcf.reso': 4,
        },
        notes: {
          'osc1.shape': 'rich.',
          'mix.noise': 'breath.',
          'vcf.reso': 'an "ah".',
        },
        listen: 'a vowel.',
      },
      {
        title: 'Patch LFO → VCA CV',
        module: 'patch',
        why: 'The LFO replaces Envelope 1 at the amplifier. LFO → VCA CV: pulses the voice.',
        set: {
          'lfo.rate': 4.1,
          'lfo.shape': 1,
          'out.volume': 9,
        },
        notes: {
          'lfo.shape': 'about two "ah"s a second.',
          'out.volume': 'the band-pass costs level.',
        },
        cables: [['j.lfo', 'j.vcaCv']],
        listen: '"ah... ah... ah...".',
      },
      {
        title: 'A soft echo',
        module: 'fx',
        why: 'A short echo.',
        set: {
          'delay.time': 7,
          'delay.repeats': 3,
          'delay.mix': 2.5,
          'od.drive': 1,
        },
        notes: {
          'delay.mix': 'soft.',
        },
        listen: 'a hypnotic, looping voice.',
      },
    ],
    context: {
      'vcf.freq': 'Which vowel.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Lower to 6',
        hear: 'An "oh" instead of "ah".',
      },
      {
        id: 'lfo.rate',
        try: 'Raise to 4.6',
        hear: 'A faster, more urgent loop.',
      },
    ],
  },
  {
    id: 'bird-of-parallax',
    name: 'Electronic Bird',
    ref: 'Daphne Oram’s "Bird of Parallax" as a patch: a warbling electronic bird whose warble keeps changing speed',
    artist: 'Daphne Oram',
    tags: ['fx', 'electronic', 'musique concrète', '60s'],
    level: 3,
    blurb: 'A warbling, chirping electronic bird whose warble keeps changing speed.',
    how: 'Daphne Oram drew sounds onto film. Here a fast LFO, through Attenuator 2 into pitch, warbles a pure tone, and the S&H, patched into LFO RATE, changes the warble’s speed at random, so the bird never repeats itself.',
    bpm: 60,
    loop: false,
    riff: [[0, 84, 6]],
    steps: [
      {
        title: 'A whistle',
        module: 'osc',
        why: 'A sine, high.',
        set: {
          'osc1.shape': 4,
          'vcf.freq': 9,
        },
        notes: {
          'osc1.shape': 'pure.',
          'vcf.freq': 'open.',
        },
        listen: 'a whistle.',
      },
      {
        title: 'Patch ATT 2 → OSC 1+2',
        module: 'patch',
        why: 'The LFO warbles the pitch. ATT 2 out → OSC 1+2: warbles the pitch.',
        set: {
          'att.2': 5,
          'lfo.rate': 5.6,
          'lfo.shape': 2,
        },
        notes: {
          'lfo.shape': 'a fast sawtooth warble.',
        },
        cables: [['j.att2', 'j.osc12In']],
        listen: 'a chirping warble.',
      },
      {
        title: 'Patch S&H → LFO RATE',
        module: 'patch',
        why: 'Random readings change the LFO’s speed. S&H → LFO RATE: random warble speed.',
        set: {
          'sh.rate': 5,
        },
        notes: {
          'sh.rate': 'a new speed a few times a second.',
        },
        cables: [['j.sh', 'j.lfoRate']],
        listen: 'a bird that never sings the same phrase twice.',
      },
      {
        title: 'Song',
        module: 'amp',
        why: 'A soft start and an echo.',
        set: {
          'env1.a': 2,
          'env1.d': 6,
          'env1.s': 10,
          'env1.r': 5,
          'delay.time': 8,
          'delay.repeats': 3,
          'delay.mix': 2.5,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'soft.',
          'delay.mix': 'an echo.',
        },
        listen: 'a strange electronic bird.',
      },
    ],
    context: {
      'sh.rate': 'How often the warble speed changes.',
    },
    tweaks: [
      {
        id: 'att.2',
        try: 'Raise to 7',
        hear: 'Wider, more swooping chirps.',
      },
      {
        id: 'sh.rate',
        try: 'Raise to 7',
        hear: 'A nervous, chattering bird.',
      },
    ],
  },
  {
    id: 'oh-yeah-bow-bass',
    name: 'Dropping "Bow" Bass',
    ref: 'A deep, rubbery bass whose pitch drops on every note, a cartoonish "bow-w" for 1980s electronic pop',
    artist: '1980s electronic pop',
    tags: ['bass', 'synth-pop', 'electronic', '80s'],
    level: 2,
    blurb: 'A deep, rubbery bass whose pitch drops on every note: "bow-w".',
    how: 'A low "bow-bow" is a pitch drop on each note. Envelope 2 through Attenuator 1 into pitch pushes each note up and lets it fall, and a resonant filter makes it rubbery.',
    bpm: 110,
    riff: [
      [0, 31, 0.5],
      [1, 31, 0.5],
      [2, 34, 0.5],
      [3, 31, 0.5],
    ],
    steps: [
      {
        title: 'A deep tone',
        module: 'osc',
        why: 'A triangle–saw, low. Osc 1 SHAPE 2.5 (saw–triangle blend), Osc 1 RANGE 32’',
        set: {
          'osc1.shape': 2.5,
          'osc1.range': '32',
          'vcf.freq': 5.5,
          'vcf.reso': 4,
        },
        notes: {
          'osc1.range': 'deep.',
          'vcf.reso': 'rubbery.',
        },
        listen: 'a low tone.',
      },
      {
        title: 'Patch ENV 2 → ATT1 IN, ATT 1 → OSC 1+2',
        module: 'patch',
        why: 'Envelope 2, through Attenuator 1, pushes the pitch up at the strike and lets it fall: the drum’s pitch drop. ENV 2 → ATT1 IN: the envelope. ATT 1 out → OSC 1+2: drops the pitch.',
        set: {
          'att.1': 4,
          'env2.a': 0,
          'env2.d': 6,
          'env2.s': 0,
          'env2.r': 5,
        },
        notes: {
          'att.1': 'how far the pitch drops.',
          'env2.r': 'how quickly it drops.',
        },
        cables: [
          ['j.env2', 'j.att1In'],
          ['j.att1', 'j.osc12In'],
        ],
        listen: '"bow-w" on each note.',
      },
      {
        title: 'Short',
        module: 'amp',
        why: 'Short notes.',
        set: {
          'env1.a': 0,
          'env1.d': 6,
          'env1.s': 0,
          'env1.r': 4,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'short.',
        },
        listen: 'a deep, dropping bass.',
      },
    ],
    context: {
      'att.1': 'How far each note drops.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Raise to 6',
        hear: 'A huge, cartoonish drop.',
      },
      {
        id: 'env2.d',
        try: 'Lengthen to 7',
        hear: 'A slower, lazier drop.',
      },
    ],
  },
  {
    id: 'hardstyle-kick',
    name: 'Distorted Hardstyle Kick',
    ref: 'A huge, saturated kick with a punchy click and a long, ringing tail, the engine of hardstyle',
    artist: 'Hardstyle',
    tags: ['perc', 'hardstyle', 'edm', '2000s'],
    level: 2,
    blurb: 'A huge, distorted kick with a punchy click and a long, ringing, saturated tail.',
    how: 'Hardstyle’s kick is a deep pitch-dropping thump distorted until it rings. A sine with a fast pitch drop from Envelope 2 through Attenuator 1, and the overdrive at maximum.',
    bpm: 150,
    riff: [
      [0, 36, 0.5],
      [1, 36, 0.5],
      [2, 36, 0.5],
      [3, 36, 0.5],
    ],
    steps: [
      {
        title: 'A sine',
        module: 'osc',
        why: 'A low sine.',
        set: {
          'osc1.shape': 4,
          'osc1.range': '32',
          'vcf.freq': 8,
        },
        notes: {
          'osc1.range': 'deep.',
          'vcf.freq': 'open.',
        },
        listen: 'a low hum.',
      },
      {
        title: 'Patch ENV 2 → ATT1 IN, ATT 1 → OSC 1+2',
        module: 'patch',
        why: 'Envelope 2, through Attenuator 1, pushes the pitch up at the strike and lets it fall: the drum’s pitch drop. ENV 2 → ATT1 IN: the envelope. ATT 1 out → OSC 1+2: drops the pitch.',
        set: {
          'att.1': 7,
          'env2.a': 0,
          'env2.d': 4.5,
          'env2.s': 0,
          'env2.r': 3.5,
        },
        notes: {
          'att.1': 'how far the pitch drops.',
          'env2.r': 'how quickly it drops.',
        },
        cables: [
          ['j.env2', 'j.att1In'],
          ['j.att1', 'j.osc12In'],
        ],
        listen: 'a punchy "boom".',
      },
      {
        title: 'Distortion',
        module: 'fx',
        why: 'Maximum overdrive and a ringing tail. DRIVE 10, overdrive TONE 4.5, overdrive LEVEL 6.',
        set: {
          'od.drive': 10,
          'od.tone': 4.5,
          'od.level': 6,
          'env1.a': 0,
          'env1.d': 6.5,
          'env1.s': 0,
          'env1.r': 5,
        },
        notes: {
          'od.level': 'saturated.',
          'env1.r': 'a long tail.',
        },
        listen: 'a huge, distorted kick.',
      },
    ],
    context: {
      'od.drive': 'At 10: the kick rings with distortion.',
    },
    tweaks: [
      {
        id: 'od.tone',
        try: 'Raise to 7',
        hear: 'A harsher, more raw kick.',
      },
      {
        id: 'att.1',
        try: 'Raise to 8.5',
        hear: 'A bigger, zappier punch.',
      },
    ],
  },
  {
    id: 'speed-garage-warp-bass',
    name: 'Speed Garage Warp Bass',
    ref: 'A bass that drops in pitch at the front and then wobbles, the speed garage warp of Armand Van Helden’s "You Don\'t Know Me"',
    artist: 'Armand Van Helden',
    tags: ['bass', 'speed garage', 'uk garage', '90s'],
    level: 2,
    blurb: 'A warping, wobbling bass that bends down and wobbles on every note.',
    how: 'Speed garage basses "warp": a pitch drop on the attack and a filter wobble. Envelope 2 through Attenuator 1 into pitch gives the drop; the LFO, normalled into the cutoff through MOD DEPTH, gives the wobble.',
    bpm: 132,
    riff: [
      [0, 36, 0.75],
      [1, 36, 0.5],
      [1.5, 39, 0.5],
      [2, 36, 0.75],
      [3, 41, 0.5],
      [3.5, 39, 0.5],
    ],
    steps: [
      {
        title: 'Saws',
        module: 'osc',
        why: 'Two saws, slightly apart.',
        set: {
          'osc1.shape': 2,
          'osc1.range': '16',
          'osc2.shape': 2,
          'osc2.range': '16',
          'osc2.tune': 0.1,
          'osc.mix': 0,
          'od.drive': 1,
        },
        notes: {
          'osc2.tune': 'thick.',
          'osc.mix': 'equal.',
        },
        listen: 'a thick bass.',
      },
      {
        title: 'Patch ENV 2 → ATT1 IN, ATT 1 → OSC 1+2',
        module: 'patch',
        why: 'Envelope 2, through Attenuator 1, pushes the pitch up at the strike and lets it fall: the drum’s pitch drop. ENV 2 → ATT1 IN: the envelope. ATT 1 out → OSC 1+2: drops the pitch.',
        set: {
          'att.1': 3,
          'env2.a': 0,
          'env2.d': 4,
          'env2.s': 0,
          'env2.r': 3,
        },
        notes: {
          'att.1': 'how far the pitch drops.',
          'env2.r': 'how quickly it drops.',
        },
        cables: [
          ['j.env2', 'j.att1In'],
          ['j.att1', 'j.osc12In'],
        ],
        listen: 'a warp on each note.',
      },
      {
        title: 'Wobble',
        module: 'filter',
        why: 'The LFO on the cutoff.',
        set: {
          'vcf.freq': 5.5,
          'vcf.reso': 4,
          'vcf.modDepth': 3.5,
          'lfo.rate': 5.1,
          'lfo.shape': 0,
          'lfo.keySync': true,
          'env1.a': 0,
          'env1.d': 6,
          'env1.s': 7,
          'env1.r': 3,
        },
        notes: {
          'vcf.reso': 'resonant.',
          'lfo.keySync': 'a fast wobble that starts with each note.',
          'env1.r': 'punchy.',
        },
        listen: 'a warping, wobbling bass.',
      },
    ],
    context: {
      'vcf.modDepth': 'How much the bass wobbles.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Raise to 5.6',
        hear: 'A faster, more frantic wobble.',
      },
      {
        id: 'att.1',
        try: 'Raise to 5',
        hear: 'A deeper warp.',
      },
    ],
  },
  {
    id: 'sowiesoso-tones',
    name: 'Gentle Repeating Tones',
    ref: 'Soft, round, slightly wobbly tones repeating in gentle echoes, like the pastoral electronics of Cluster’s "Sowiesoso"',
    artist: 'Cluster',
    tags: ['keys', 'krautrock', 'ambient', '70s'],
    level: 1,
    blurb: 'Soft, round, slightly wobbly tones that repeat gently with echoes.',
    how: 'Cluster’s "Sowiesoso" is gentle, pastoral and hypnotic. A sine–triangle with a slight vibrato, a soft decay and echoes.',
    bpm: 96,
    riff: [
      [0, 67, 0.5],
      [0.5, 71, 0.5],
      [1, 74, 0.5],
      [1.5, 71, 0.5],
      [2, 67, 0.5],
      [2.5, 71, 0.5],
      [3, 72, 1],
    ],
    steps: [
      {
        title: 'Soft tone',
        module: 'osc',
        why: 'A sine–triangle. Osc 1 SHAPE 3.5 (triangle–sine blend).',
        set: {
          'osc1.shape': 3.5,
          'vcf.freq': 8,
        },
        notes: {
          'osc1.shape': 'round.',
          'vcf.freq': 'open.',
        },
        listen: 'a soft tone.',
      },
      {
        title: 'Soft decay',
        module: 'amp',
        why: 'A soft ring and echoes.',
        set: {
          'env1.a': 1,
          'env1.d': 7,
          'env1.s': 2,
          'env1.r': 6,
          'delay.time': 8.5,
          'delay.repeats': 4,
          'delay.mix': 3,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'soft.',
          'delay.mix': 'echoes.',
        },
        listen: 'a gentle pattern.',
      },
      {
        title: 'Patch ATT 2 → OSC 1+2',
        module: 'patch',
        why: 'Attenuator 2 carries the LFO (low-frequency oscillator) by default. Patched into both oscillators’ pitch, it is vibrato, and the ATT 2 knob is its depth. (It also feeds pulse width, which only changes the pulse and tone-mod shapes.) ATT 2 out → OSC 1+2: the LFO, scaled by ATT 2, to pitch.',
        set: {
          'att.2': 0.6,
          'lfo.rate': 4,
          'lfo.shape': 0,
        },
        notes: {
          'att.2': 'vibrato depth.',
          'lfo.shape': 'a smooth sine wobble.',
        },
        cables: [['j.att2', 'j.osc12In']],
        listen: 'a slight, homely wobble.',
      },
    ],
    context: {
      'delay.mix': 'How much the echoes blend in.',
    },
    tweaks: [
      {
        id: 'delay.repeats',
        try: 'Raise to 6',
        hear: 'A dreamier, washing pattern.',
      },
      {
        id: 'att.2',
        try: 'Raise to 1.2',
        hear: 'A wobblier, tape-worn tone.',
      },
    ],
  },
  {
    id: 'seventeen-electroclash-bass',
    name: 'Electroclash Bass',
    ref: 'A cold, buzzy, punchy bass for a deadpan driving line, as Ladytron used on "Seventeen"',
    artist: 'Ladytron',
    tags: ['bass', 'electroclash', '2000s'],
    level: 1,
    blurb: 'A cold, buzzy, punchy synth bass for a deadpan, driving line.',
    how: 'Electroclash revived cheap early-80s analogue sounds. A narrow pulse with a short, dark filter pluck and a little drive.',
    bpm: 126,
    riff: [
      [0, 40, 0.4],
      [0.5, 40, 0.4],
      [1, 43, 0.4],
      [1.5, 40, 0.4],
      [2, 45, 0.4],
      [2.5, 43, 0.4],
      [3, 40, 0.8],
    ],
    steps: [
      {
        title: 'Buzzy pulse',
        module: 'osc',
        why: 'A narrow pulse an octave down.',
        set: {
          'osc1.shape': 1,
          'osc1.width': 2.5,
          'osc1.range': '16',
        },
        notes: {
          'osc1.range': 'buzzy.',
        },
        listen: 'a buzzy bass.',
      },
      {
        title: 'Pluck',
        module: 'filter',
        why: 'A dark pluck.',
        set: {
          'vcf.freq': 5.5,
          'vcf.reso': 2,
          'vcf.envDepth': 4,
          'env2.a': 0,
          'env2.d': 4,
          'env2.s': 1,
          'env2.r': 3,
        },
        notes: {
          'vcf.reso': 'dark.',
          'vcf.envDepth': 'a pluck.',
        },
        listen: 'a punchy bass.',
      },
      {
        title: 'Drive',
        module: 'fx',
        why: 'A little drive.',
        set: {
          'od.drive': 3.5,
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 6,
          'env1.r': 3,
        },
        notes: {
          'od.drive': 'grit.',
          'env1.r': 'punchy.',
        },
        listen: 'a cold, driving bass.',
      },
    ],
    context: {
      'osc1.width': 'How buzzy the bass is.',
    },
    tweaks: [
      {
        id: 'osc1.width',
        try: 'Raise to 5',
        hear: 'A rounder, square-wave bass.',
      },
      {
        id: 'od.drive',
        try: 'Raise to 6',
        hear: 'A dirtier, more punk bass.',
      },
    ],
  },
  {
    id: 'joga-volcanic-bass',
    name: 'Volcanic Crackle Bass',
    ref: 'A deep sub-bass with crackles bursting through it like shifting ground, from the volcanic beats of Björk’s "Jóga"',
    artist: 'Björk',
    tags: ['bass', 'art pop', 'electronic', '90s'],
    level: 3,
    blurb:
      'A deep, warm sub-bass with crackles and rumbles bursting through it, like volcanic ground.',
    how: '"Jóga" pairs lush strings with beats that sound like the earth cracking. A deep sine with a little noise is the ground. The S&H, patched into VCA CV, sets the loudness at random many times a second, so crackles burst out of it, and VCA BIAS keeps the bass underneath.',
    bpm: 70,
    riff: [
      [0, 36, 2],
      [2, 34, 2],
    ],
    steps: [
      {
        title: 'Deep ground',
        module: 'osc',
        why: 'A deep sine.',
        set: {
          'osc1.shape': 4,
          'osc1.range': '32',
          'vcf.freq': 6,
          'vcf.reso': 1,
        },
        notes: {
          'osc1.range': 'deep.',
          'vcf.reso': 'warm.',
        },
        listen: 'a deep hum.',
      },
      {
        title: 'Patch S&H → VCA CV',
        module: 'patch',
        why: 'The S&H, running fast, sets the loudness at random, so the bass crackles and lurches. S&H → VCA CV: random loudness. DRIVE 5, overdrive TONE 4.',
        set: {
          'sh.rate': 9,
          'vca.bias': 4,
          'mix.noise': 4,
          'od.drive': 5,
          'od.tone': 4,
        },
        notes: {
          'sh.rate': 'fast.',
          'vca.bias': 'the bass stays present underneath.',
          'mix.noise': 'grit in the crackles.',
          'od.tone': 'a crunchy edge.',
        },
        cables: [['j.sh', 'j.vcaCv']],
        listen: 'crackles bursting through the bass.',
      },
    ],
    context: {
      'vca.bias': 'How much steady bass sits under the crackles.',
    },
    tweaks: [
      {
        id: 'vca.bias',
        try: 'Lower to 2',
        hear: 'More crackle, less bass.',
      },
      {
        id: 'sh.rate',
        try: 'Lower to 7',
        hear: 'Slower, bigger lurches.',
      },
    ],
  },
  {
    id: 'svefn-bowed-swell',
    name: 'Bowed Guitar Swell',
    ref: 'A huge, slow swell like a bowed guitar, blooming into a cathedral of echoes, for 1990s post-rock',
    artist: 'Post-rock',
    tags: ['pad', 'post-rock', 'ambient', '90s'],
    level: 2,
    blurb: 'A huge, slow, bowed-guitar swell that blooms into a cathedral of echoes.',
    how: 'Bowing an electric guitar through huge reverbs gives slow, swelling notes with no attack. Two soft sawtooths swell in slowly, a slow LFO through Attenuator 2 wobbles the delay time for a chorused shimmer, and the echoes are long and many.',
    bpm: 50,
    riff: [
      [0, 62, 4],
      [4, 66, 4],
    ],
    steps: [
      {
        title: 'Bowed strings',
        module: 'osc',
        why: 'Two detuned sawtooths.',
        set: {
          'osc1.shape': 2,
          'osc2.shape': 2,
          'osc2.tune': 0.06,
          'osc.mix': 0,
          'vcf.freq': 6.8,
          'vcf.reso': 1.5,
          'env1.a': 8,
          'env1.d': 9,
          'env1.s': 10,
          'env1.r': 8.5,
          'od.drive': 1,
        },
        notes: {
          'osc2.tune': 'rich.',
          'osc.mix': 'equal.',
          'vcf.reso': 'warm.',
          'env1.r': 'swells in over a couple of seconds.',
        },
        listen: 'a slow swell.',
      },
      {
        title: 'Patch ATT 2 → DELAY TIME',
        module: 'patch',
        why: 'A slow LFO wobbles the echoes. ATT 2 out → DELAY TIME: wobbles the echoes.',
        set: {
          'att.2': 1.5,
          'lfo.rate': 2.8,
          'lfo.shape': 0,
          'delay.time': 9.5,
          'delay.repeats': 7.5,
          'delay.mix': 4.5,
        },
        notes: {
          'lfo.shape': 'a gentle shimmer.',
          'delay.mix': 'a vast space.',
        },
        cables: [['j.att2', 'j.delayTime']],
        listen: 'a shimmering cathedral of echoes.',
      },
    ],
    context: {
      'env1.a': 'The bow’s slow swell.',
    },
    tweaks: [
      {
        id: 'delay.repeats',
        try: 'Raise to 9',
        hear: 'An endless, building wall.',
      },
      {
        id: 'env1.a',
        try: 'Lengthen to 9',
        hear: 'An even slower bow.',
      },
    ],
  },
  {
    id: 'blade-runner-blues-lead',
    name: 'Rain-Soaked Lead',
    ref: 'Vangelis’s "Blade Runner Blues" in one voice: a mournful lead that bends between notes into a long, warbling echo',
    artist: 'Vangelis',
    tags: ['lead', 'film score', 'ambient', '80s'],
    level: 2,
    blurb: 'A soft, mournful lead that bends between notes and drips into a long, warbling echo.',
    how: 'Vangelis’s "Blade Runner Blues" is a slow, bluesy synth lead in a huge space. A soft sawtooth with portamento, a slow vibrato through Attenuator 2 and a long echo.',
    bpm: 56,
    riff: [
      [0, 64, 2],
      [2, 67, 1],
      [3, 69, 1],
      [4, 67, 2],
      [6, 64, 2],
    ],
    steps: [
      {
        title: 'Soft saw',
        module: 'osc',
        why: 'A sawtooth–triangle blend. Osc 1 SHAPE 2.4 (saw–triangle blend).',
        set: {
          'osc1.shape': 2.4,
          'vcf.freq': 6.8,
          'vcf.reso': 2,
        },
        notes: {
          'osc1.shape': 'soft.',
          'vcf.reso': 'warm.',
        },
        listen: 'a soft lead.',
      },
      {
        title: 'Bluesy bends',
        module: 'glide',
        why: 'Portamento and a soft attack.',
        set: {
          'porta.time': 3,
          'env1.a': 4,
          'env1.d': 7,
          'env1.s': 10,
          'env1.r': 7,
        },
        notes: {
          'porta.time': 'slow bends.',
          'env1.r': 'soft.',
        },
        listen: 'notes bending into each other.',
      },
      {
        title: 'Patch ATT 2 → OSC 1+2',
        module: 'patch',
        why: 'Attenuator 2 carries the LFO (low-frequency oscillator) by default. Patched into both oscillators’ pitch, it is vibrato, and the ATT 2 knob is its depth. (It also feeds pulse width, which only changes the pulse and tone-mod shapes.) ATT 2 out → OSC 1+2: the LFO, scaled by ATT 2, to pitch.',
        set: {
          'att.2': 1,
          'lfo.rate': 4.2,
          'lfo.shape': 0,
        },
        notes: {
          'att.2': 'vibrato depth.',
          'lfo.shape': 'a smooth sine wobble.',
        },
        cables: [['j.att2', 'j.osc12In']],
        listen: 'a slow, mournful vibrato.',
      },
      {
        title: 'A rainy city',
        module: 'fx',
        why: 'A long echo.',
        set: {
          'delay.time': 9.6,
          'delay.repeats': 6,
          'delay.mix': 4,
          'od.drive': 1,
        },
        notes: {
          'delay.mix': 'vast.',
        },
        listen: 'a lonely, rain-soaked melody.',
      },
    ],
    context: {
      'porta.time': 'The bluesy bends.',
    },
    tweaks: [
      {
        id: 'porta.time',
        try: 'Raise to 4.5',
        hear: 'Lazier, sadder bends.',
      },
      {
        id: 'att.2',
        try: 'Raise to 2',
        hear: 'A wider, more emotional vibrato.',
      },
    ],
  },
  {
    id: 'airports-tones',
    name: 'Unhurried Ambient Tones',
    ref: 'Soft, round tones that hang unhurried in a long, gentle echo, for calm ambient spaces',
    artist: '1970s ambient',
    tags: ['keys', 'ambient', '70s'],
    level: 1,
    blurb: 'Soft, round, unhurried tones that hang in a long, gentle echo.',
    how: 'Ambient music of this kind is calm, slow and spacious. A sine–triangle with a soft attack, a long decay and a long echo with many repeats.',
    bpm: 50,
    riff: [
      [0, 65, 2],
      [3, 72, 2],
      [5, 69, 2],
    ],
    steps: [
      {
        title: 'Round tone',
        module: 'osc',
        why: 'A sine–triangle. Osc 1 SHAPE 3.6 (triangle–sine blend).',
        set: {
          'osc1.shape': 3.6,
          'vcf.freq': 7.5,
        },
        notes: {
          'osc1.shape': 'round.',
          'vcf.freq': 'soft.',
        },
        listen: 'a soft tone.',
      },
      {
        title: 'Unhurried',
        module: 'amp',
        why: 'Soft attack, long decay.',
        set: {
          'env1.a': 3,
          'env1.d': 8.5,
          'env1.s': 0,
          'env1.r': 7.5,
        },
        notes: {
          'env1.r': 'a soft bloom and long fade.',
        },
        listen: 'slow, hanging notes.',
      },
      {
        title: 'Space',
        module: 'fx',
        why: 'A long echo.',
        set: {
          'delay.time': 10,
          'delay.repeats': 6.5,
          'delay.mix': 4,
          'od.drive': 1,
        },
        notes: {
          'delay.mix': 'a long, soft trail.',
        },
        listen: 'calm notes drifting through space.',
      },
    ],
    context: {
      'delay.repeats': 'How long each note lingers.',
    },
    tweaks: [
      {
        id: 'delay.repeats',
        try: 'Raise to 8',
        hear: 'A wider, more immersive wash.',
      },
      {
        id: 'env1.a',
        try: 'Lengthen to 5',
        hear: 'Even softer entries.',
      },
    ],
  },
  {
    id: 'seraphim-choir',
    name: 'Celestial Choir',
    ref: 'A soaring "ah" choir that swells and wavers in a vast space, for 1980s darkwave',
    artist: 'Darkwave',
    tags: ['pad', 'darkwave', 'choral', '80s'],
    level: 2,
    blurb: 'A soaring, ethereal "ah" choir that swells and wavers in a vast space.',
    how: 'Darkwave choral music is vast and otherworldly. Paraphonic sawtooths through a band-pass vowel, a slow attack, a slow LFO through Attenuator 2 for a choir’s waver, and long echoes.',
    bpm: 50,
    riff: [
      [0, 62, 4],
      [0, 69, 4],
      [4, 64, 4],
      [4, 71, 4],
    ],
    steps: [
      {
        title: 'Voices',
        module: 'osc',
        why: 'Paraphonic sawtooths.',
        set: {
          'osc1.shape': 2,
          'osc2.shape': 2,
          'osc.mix': 0,
          'osc.para': true,
        },
        notes: {
          'osc2.shape': 'rich.',
          'osc.mix': 'equal.',
          'osc.para': 'two notes.',
        },
        listen: 'two voices.',
      },
      {
        title: '"Ah"',
        module: 'filter',
        why: 'A band-pass vowel.',
        set: {
          'vcf.mode': 'bp',
          'vcf.freq': 6.8,
          'vcf.reso': 3,
          'env1.a': 7,
          'env1.d': 8,
          'env1.s': 10,
          'env1.r': 8,
          'out.volume': 9,
        },
        notes: {
          'vcf.reso': 'an "ah".',
          'env1.r': 'swells in.',
          'out.volume': 'the band-pass costs level.',
        },
        listen: 'a sung "ah".',
      },
      {
        title: 'Patch ATT 2 → OSC 1+2',
        module: 'patch',
        why: 'Attenuator 2 carries the LFO (low-frequency oscillator) by default. Patched into both oscillators’ pitch, it is vibrato, and the ATT 2 knob is its depth. (It also feeds pulse width, which only changes the pulse and tone-mod shapes.) ATT 2 out → OSC 1+2: the LFO, scaled by ATT 2, to pitch.',
        set: {
          'att.2': 1.2,
          'lfo.rate': 4.4,
          'lfo.shape': 0,
        },
        notes: {
          'att.2': 'vibrato depth.',
          'lfo.shape': 'a smooth sine wobble.',
        },
        cables: [['j.att2', 'j.osc12In']],
        listen: 'a choir’s waver.',
      },
      {
        title: 'A cathedral',
        module: 'fx',
        why: 'Long echoes.',
        set: {
          'delay.time': 9.5,
          'delay.repeats': 6.5,
          'delay.mix': 4,
          'od.drive': 1,
        },
        notes: {
          'delay.mix': 'vast.',
        },
        listen: 'a celestial choir.',
      },
    ],
    context: {
      'vcf.freq': 'The vowel the choir sings.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Lower to 6.2',
        hear: 'An "oh": darker and more solemn.',
      },
      {
        id: 'att.2',
        try: 'Raise to 2',
        hear: 'A more unstable, ghostly choir.',
      },
    ],
  },
  {
    id: 'tick-of-clock-pad',
    name: 'Dreamy Sync Pad',
    ref: 'A soft, glassy pad whose synced harmonic drifts slowly, the dreamy Italo haze of Chromatics’ "Tick of the Clock"',
    artist: 'Chromatics',
    tags: ['pad', 'italo', 'synthwave', '2000s'],
    level: 3,
    blurb: 'A soft, glassy pad whose tone slowly shimmers as a hard-synced harmonic drifts.',
    how: 'With OSC SYNC on, Oscillator 2’s TUNE changes its harmonics, not its pitch. A slow LFO through Attenuator 2 into OSC 2 drifts those harmonics, so the pad shimmers. A soft filter and long echoes keep it dreamy.',
    bpm: 80,
    riff: [
      [0, 57, 4],
      [4, 60, 4],
    ],
    steps: [
      {
        title: 'Synced voice',
        module: 'osc',
        why: 'Sync on.',
        set: {
          'osc1.shape': 3,
          'osc2.shape': 2,
          'osc.sync': true,
          'osc2.tune': 2,
          'osc.mix': 1,
          'vcf.freq': 6.8,
          'vcf.reso': 1.5,
        },
        notes: {
          'osc2.shape': 'soft carrier, bright synced voice.',
          'osc.sync': 'hard sync.',
          'osc2.tune': 'a glassy harmonic.',
          'osc.mix': 'mostly the synced voice.',
          'vcf.reso': 'soft.',
        },
        listen: 'a glassy tone.',
      },
      {
        title: 'Patch ATT 2 → OSC 2',
        module: 'patch',
        why: 'A slow LFO drifts the sync harmonic. ATT 2 out → OSC 2: drifts the sync harmonic.',
        set: {
          'att.2': 3.5,
          'lfo.rate': 2.2,
          'lfo.shape': 1,
        },
        notes: {
          'lfo.shape': 'a slow drift.',
        },
        cables: [['j.att2', 'j.osc2In']],
        listen: 'a slow shimmer.',
      },
      {
        title: 'Dreamy',
        module: 'amp',
        why: 'A slow swell and echoes.',
        set: {
          'env1.a': 6,
          'env1.d': 8,
          'env1.s': 10,
          'env1.r': 7,
          'delay.time': 9,
          'delay.repeats': 5,
          'delay.mix': 3.5,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'slow.',
          'delay.mix': 'echoes.',
        },
        listen: 'a dreamy, late-night pad.',
      },
    ],
    context: {
      'osc2.tune': 'With sync on, the pad’s colour.',
    },
    tweaks: [
      {
        id: 'att.2',
        try: 'Raise to 5.5',
        hear: 'A wider, more vocal shimmer.',
      },
      {
        id: 'osc2.tune',
        try: 'Raise to 3.5',
        hear: 'A brighter, more metallic sync tone.',
      },
    ],
  },
  {
    id: 'djembe',
    name: 'Djembe',
    ref: 'A deep, warm hand drum with a sharp slap and a quick drop in pitch, like a West African djembe',
    artist: 'West African djembe tradition',
    tags: ['perc', 'west african', 'world'],
    level: 2,
    blurb: 'A warm, deep hand drum with a bass tone, an open tone and a sharp slap.',
    how: 'The djembe gives a deep bass in the centre, a round tone at the edge and a sharp slap. A sine with a noise burst for the slap and a quick pitch drop from Envelope 2.',
    bpm: 112,
    riff: [
      [0, 50, 0.25],
      [0.5, 57, 0.25],
      [0.75, 57, 0.25],
      [1.5, 64, 0.25],
      [2, 50, 0.25],
      [2.75, 57, 0.25],
      [3, 64, 0.25],
      [3.5, 64, 0.25],
    ],
    steps: [
      {
        title: 'Skin and hand',
        module: 'osc',
        why: 'A sine and a noise slap.',
        set: {
          'osc1.shape': 4,
          'mix.noise': 3,
          'vcf.freq': 7.3,
          'vcf.reso': 2,
        },
        notes: {
          'osc1.shape': 'warm.',
          'mix.noise': 'the slap.',
          'vcf.reso': 'warm.',
        },
        listen: 'a tone.',
      },
      {
        title: 'Patch ENV 2 → ATT1 IN, ATT 1 → OSC 1+2',
        module: 'patch',
        why: 'Envelope 2, through Attenuator 1, pushes the pitch up at the strike and lets it fall: the drum’s pitch drop. ENV 2 → ATT1 IN: the envelope. ATT 1 out → OSC 1+2: drops the pitch.',
        set: {
          'att.1': 2.5,
          'env2.a': 0,
          'env2.d': 3.5,
          'env2.s': 0,
          'env2.r': 2.5,
        },
        notes: {
          'att.1': 'how far the pitch drops.',
          'env2.r': 'how quickly it drops.',
        },
        cables: [
          ['j.env2', 'j.att1In'],
          ['j.att1', 'j.osc12In'],
        ],
        listen: 'a "dum" with a little drop.',
      },
      {
        title: 'Hit',
        module: 'amp',
        why: 'A short hit.',
        set: {
          'env1.a': 0,
          'env1.d': 5,
          'env1.s': 0,
          'env1.r': 4,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'short.',
        },
        listen: 'a hand-drum groove.',
      },
    ],
    context: {
      'mix.noise': 'How much slap is in each hit.',
    },
    tweaks: [
      {
        id: 'mix.noise',
        try: 'Raise to 5',
        hear: 'Sharper, slappier hits.',
      },
      {
        id: 'env1.d',
        try: 'Lengthen to 6',
        hear: 'A deeper, ringing bass tone.',
      },
    ],
  },
  {
    id: 'taiko-drum',
    name: 'Taiko Drum',
    ref: 'An enormous booming drum, a deep thud with a rolling tail, like a Japanese o-daiko',
    artist: 'Japanese taiko',
    tags: ['perc', 'japanese', 'world'],
    level: 2,
    blurb: 'An enormous, booming drum with a deep thud and a rolling tail.',
    how: 'The o-daiko is a huge drum hit with heavy sticks. A very low sine with a strong pitch drop, a burst of noise for the stick, a little drive for weight and a long decay.',
    bpm: 80,
    riff: [
      [0, 36, 0.5],
      [1, 36, 0.5],
      [1.5, 36, 0.5],
      [2, 36, 0.5],
      [3, 33, 0.5],
    ],
    steps: [
      {
        title: 'A huge skin',
        module: 'osc',
        why: 'A low sine with a noise burst.',
        set: {
          'osc1.shape': 4,
          'osc1.range': '32',
          'mix.noise': 2,
          'vcf.freq': 6.5,
          'vcf.reso': 1,
        },
        notes: {
          'osc1.range': 'very deep.',
          'mix.noise': 'the stick.',
          'vcf.reso': 'dark.',
        },
        listen: 'a deep tone.',
      },
      {
        title: 'Patch ENV 2 → ATT1 IN, ATT 1 → OSC 1+2',
        module: 'patch',
        why: 'Envelope 2, through Attenuator 1, pushes the pitch up at the strike and lets it fall: the drum’s pitch drop. ENV 2 → ATT1 IN: the envelope. ATT 1 out → OSC 1+2: drops the pitch.',
        set: {
          'att.1': 4,
          'env2.a': 0,
          'env2.d': 5,
          'env2.s': 0,
          'env2.r': 4,
        },
        notes: {
          'att.1': 'how far the pitch drops.',
          'env2.r': 'how quickly it drops.',
        },
        cables: [
          ['j.env2', 'j.att1In'],
          ['j.att1', 'j.osc12In'],
        ],
        listen: 'a booming drop.',
      },
      {
        title: 'Boom',
        module: 'amp',
        why: 'A long decay with a little drive. DRIVE 4, overdrive TONE 3.5.',
        set: {
          'env1.a': 0,
          'env1.d': 7.5,
          'env1.s': 0,
          'env1.r': 6,
          'od.drive': 4,
          'od.tone': 3.5,
        },
        notes: {
          'env1.r': 'a long boom.',
          'od.tone': 'weight.',
        },
        listen: 'a thunderous drum.',
      },
    ],
    context: {
      'att.1': 'How far the pitch drops.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Raise to 6',
        hear: 'A bigger, more dramatic drop.',
      },
      {
        id: 'env1.d',
        try: 'Lengthen to 8.5',
        hear: 'A ringing, enormous drum.',
      },
    ],
  },
  {
    id: 'son-clave',
    name: 'Clave',
    ref: 'A sharp, bright, woody "tock" that keeps the clave pattern of Afro-Cuban son',
    artist: 'Afro-Cuban son',
    tags: ['perc', 'latin', 'afro-cuban'],
    level: 1,
    blurb: 'A sharp, bright, woody "tock" for the clave rhythm.',
    how: 'Claves are two hardwood sticks struck together: one very short, bright, pitched click. A ringing band-pass filter pinged by a tiny envelope.',
    bpm: 110,
    riff: [
      [0, 79, 0.2],
      [0.75, 79, 0.2],
      [1.5, 79, 0.2],
      [2.5, 79, 0.2],
      [3, 79, 0.2],
    ],
    steps: [
      {
        title: 'Wood',
        module: 'osc',
        why: 'A narrow pulse, rich in harmonics, with a little noise for the click, through a ringing band-pass.',
        set: {
          'osc1.shape': 1,
          'osc1.width': 2,
          'mix.noise': 2,
          'vcf.mode': 'bp',
          'vcf.freq': 7.3,
          'vcf.reso': 6,
          'vcf.keyTrk': true,
        },
        notes: {
          'osc1.width': 'bright, so the band-pass has plenty to ring on.',
          'mix.noise': 'the click of the sticks.',
          'vcf.reso': 'a woody ring.',
          'vcf.keyTrk': 'follows the keys.',
        },
        listen: 'a ringing tone.',
      },
      {
        title: 'Click',
        module: 'amp',
        why: 'A very short envelope.',
        set: {
          'env1.a': 0,
          'env1.d': 4,
          'env1.s': 0,
          'env1.r': 3,
          'out.volume': 9,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'a "tock".',
          'out.volume': 'more level.',
        },
        listen: 'the clave rhythm.',
      },
    ],
    context: {
      'vcf.reso': 'How much the wood rings.',
    },
    tweaks: [
      {
        id: 'vcf.reso',
        try: 'Raise to 8',
        hear: 'A glassier, block-like tone.',
      },
      {
        id: 'env1.d',
        try: 'Lengthen to 5',
        hear: 'A woodblock.',
      },
    ],
  },
  {
    id: 'samba-agogo',
    name: 'Agogô Bells',
    ref: 'Two clanking metal bells, high and low, for the agogô patterns of Brazilian samba',
    artist: 'Brazilian samba',
    tags: ['perc', 'brazilian', 'samba'],
    level: 3,
    blurb: 'A bright, clanking two-tone cowbell for samba patterns.',
    how: 'The agogô is two joined metal bells, high and low. FM (Oscillator 2 through Attenuator 1 into Oscillator 1) at a clangy ratio gives the metal, and a short decay keeps it percussive. Play the two bells on two keys.',
    bpm: 120,
    riff: [
      [0, 76, 0.2],
      [0.5, 72, 0.2],
      [0.75, 76, 0.2],
      [1.5, 72, 0.2],
      [2, 76, 0.2],
      [2.25, 76, 0.2],
      [2.75, 72, 0.2],
      [3.5, 72, 0.2],
    ],
    steps: [
      {
        title: 'Metal',
        module: 'osc',
        why: 'A clangy FM ratio. OSC 2 out → ATT1 IN: modulator. ATT 1 out → OSC 1: clangs the carrier.',
        set: {
          'osc1.shape': 4,
          'osc2.shape': 4,
          'osc2.tune': 3.3,
          'osc.mix': -5,
          'vcf.freq': 9,
          'att.1': 6.5,
        },
        notes: {
          'osc2.tune': 'an odd ratio.',
          'osc.mix': 'only Oscillator 1 heard.',
          'vcf.freq': 'open.',
          'att.1': 'strong FM.',
        },
        cables: [
          ['j.osc2', 'j.att1In'],
          ['j.att1', 'j.osc1In'],
        ],
        listen: 'a clanky bell.',
      },
      {
        title: 'Strike',
        module: 'amp',
        why: 'A short decay.',
        set: {
          'env1.a': 0,
          'env1.d': 5.5,
          'env1.s': 0,
          'env1.r': 4.5,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'a clank.',
        },
        listen: 'a samba bell pattern.',
      },
    ],
    context: {
      'osc2.tune': 'The bell’s metal.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Raise to 8',
        hear: 'A trashier, louder bell.',
      },
      {
        id: 'osc2.tune',
        try: 'Move to 1.5',
        hear: 'A different bell metal.',
      },
    ],
  },
  {
    id: 'orchestral-triangle',
    name: 'Triangle',
    ref: 'A bright, shimmering high "ting" that rings on and on, the orchestra’s triangle',
    artist: 'Orchestral percussion',
    tags: ['perc', 'orchestral', 'classical'],
    level: 3,
    blurb: 'A bright, shimmering, high "ting" that rings for a long time.',
    how: 'A triangle is a bent steel rod: high, inharmonic and long-ringing. Strong FM at an odd ratio gives the shimmer, high up, and a long decay lets it ring.',
    bpm: 80,
    riff: [
      [0, 96, 0.3],
      [2, 96, 0.3],
    ],
    steps: [
      {
        title: 'Steel rod',
        module: 'osc',
        why: 'High sines at an odd FM ratio. OSC 2 out → ATT1 IN: modulator. ATT 1 out → OSC 1: shimmers the carrier.',
        set: {
          'osc1.shape': 4,
          'osc2.shape': 4,
          'osc2.tune': 4.1,
          'osc2.range': '8',
          'osc.mix': -5,
          'vcf.freq': 10,
          'att.1': 7,
        },
        notes: {
          'osc2.range': 'odd and high.',
          'osc.mix': 'only Oscillator 1 heard.',
          'vcf.freq': 'fully open.',
          'att.1': 'shimmering.',
        },
        cables: [
          ['j.osc2', 'j.att1In'],
          ['j.att1', 'j.osc1In'],
        ],
        listen: 'a metallic shimmer.',
      },
      {
        title: 'Ring',
        module: 'amp',
        why: 'A long ring.',
        set: {
          'env1.a': 0,
          'env1.d': 8.5,
          'env1.s': 0,
          'env1.r': 8,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'rings.',
        },
        listen: 'a "ting" that rings on.',
      },
    ],
    context: {
      'att.1': 'How much shimmer.',
    },
    tweaks: [
      {
        id: 'att.1',
        try: 'Raise to 9',
        hear: 'A trashier, brighter triangle.',
      },
      {
        id: 'env1.d',
        try: 'Shorten to 6',
        hear: 'A damped triangle.',
      },
    ],
  },
  {
    id: 'crash-cymbal',
    name: 'Crash Cymbal',
    ref: 'A bright, splashy wash of metallic noise that dies over a couple of seconds, like a crash cymbal',
    artist: 'Rock drumming',
    tags: ['perc', 'rock'],
    level: 2,
    blurb: 'A bright, splashy crash that washes out over a couple of seconds.',
    how: 'A crash is a burst of bright, metallic noise. Noise through a resonant high-pass, with a little overdrive for sizzle and a long decay.',
    bpm: 90,
    riff: [
      [0, 72, 0.3],
      [4, 72, 0.3],
    ],
    steps: [
      {
        title: 'Sizzle',
        module: 'osc',
        why: 'Noise through a high-pass. DRIVE 4, overdrive TONE 7.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 4,
          'mix.noise': 10,
          'vcf.mode': 'hp',
          'vcf.freq': 8,
          'vcf.reso': 3,
          'od.drive': 4,
          'od.tone': 7,
        },
        notes: {
          'osc1.shape': 'a quiet sine.',
          'mix.noise': 'noise.',
          'vcf.reso': 'bright.',
          'od.tone': 'sizzle.',
        },
        listen: 'a hiss.',
      },
      {
        title: 'Crash',
        module: 'amp',
        why: 'A long decay.',
        set: {
          'env1.a': 0,
          'env1.d': 8.5,
          'env1.s': 0,
          'env1.r': 8,
        },
        notes: {
          'env1.r': 'a long wash.',
        },
        listen: 'a crash washing out.',
      },
    ],
    context: {
      'env1.d': 'How long the cymbal washes.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Lower to 7',
        hear: 'A darker, trashier china cymbal.',
      },
      {
        id: 'env1.d',
        try: 'Shorten to 6.5',
        hear: 'A short splash.',
      },
    ],
  },
  {
    id: 'brush-snare-sweep',
    name: 'Brush Snare',
    ref: 'A soft swish of brushes circling a snare, with a gentle tap on the beat',
    artist: 'Jazz brushwork',
    tags: ['perc', 'jazz'],
    level: 2,
    blurb: 'A soft, swishing brush sweep with a gentle tap on the beat.',
    how: 'Jazz drummers sweep brushes across a snare in circles and tap on the backbeat. Noise through a band-pass with a soft attack for the sweep, and a short decay for the tap.',
    bpm: 120,
    riff: [
      [0, 60, 0.9],
      [1, 60, 0.25],
      [2, 60, 0.9],
      [3, 60, 0.25],
    ],
    steps: [
      {
        title: 'Brush',
        module: 'osc',
        why: 'Noise through a band-pass.',
        set: {
          'osc.mix': -5,
          'osc1.shape': 4,
          'mix.noise': 10,
          'vcf.mode': 'bp',
          'vcf.freq': 7.8,
          'vcf.reso': 1,
        },
        notes: {
          'osc1.shape': 'a quiet sine.',
          'mix.noise': 'noise.',
          'vcf.reso': 'a soft swish.',
        },
        listen: 'a hiss.',
      },
      {
        title: 'Sweep and tap',
        module: 'amp',
        why: 'A soft attack that fades.',
        set: {
          'env1.a': 4,
          'env1.d': 6,
          'env1.s': 3,
          'env1.r': 5,
          'out.volume': 9,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'a soft swish.',
          'out.volume': 'more level.',
        },
        listen: 'swishing brushes.',
      },
    ],
    context: {
      'env1.a': 'How soft the sweep is.',
    },
    tweaks: [
      {
        id: 'env1.a',
        try: 'Shorten to 2',
        hear: 'Harder brush taps.',
      },
      {
        id: 'vcf.freq',
        try: 'Raise to 8.5',
        hear: 'A brighter, crisper brush.',
      },
    ],
  },
  {
    id: 'turangalila-ondes',
    name: 'Ondes Martenot',
    ref: 'A singing, swooping, unearthly tone with a metallic halo, the ondes Martenot of Messiaen’s "Turangalîla-Symphonie"',
    artist: 'Olivier Messiaen',
    tags: ['lead', 'classical', 'modern classical', '40s'],
    level: 3,
    blurb: 'A singing, swooping, unearthly tone with a metallic halo.',
    how: 'The ondes Martenot sings and swoops like a theremin but is played from a ribbon. Messiaen loved its "palme" speaker, whose tuned strings add a metallic halo. A sine with portamento and vibrato, and a very short, feeding-back delay ringing as a comb filter for the halo.',
    bpm: 50,
    riff: [
      [0, 72, 2],
      [2, 79, 2],
      [4, 76, 1],
      [5, 74, 1],
      [6, 72, 2],
    ],
    steps: [
      {
        title: 'A singing tone',
        module: 'osc',
        why: 'A sine–triangle. Osc 1 SHAPE 3.7 (triangle–sine blend).',
        set: {
          'osc1.shape': 3.7,
          'vcf.freq': 9,
          'porta.time': 4,
          'env1.a': 4,
          'env1.d': 7,
          'env1.s': 10,
          'env1.r': 6,
        },
        notes: {
          'osc1.shape': 'nearly pure.',
          'vcf.freq': 'open.',
          'porta.time': 'swooping.',
          'env1.r': 'swells in.',
        },
        listen: 'a singing, swooping tone.',
      },
      {
        title: 'Patch ATT 2 → OSC 1+2',
        module: 'patch',
        why: 'Attenuator 2 carries the LFO (low-frequency oscillator) by default. Patched into both oscillators’ pitch, it is vibrato, and the ATT 2 knob is its depth. (It also feeds pulse width, which only changes the pulse and tone-mod shapes.) ATT 2 out → OSC 1+2: the LFO, scaled by ATT 2, to pitch.',
        set: {
          'att.2': 1.2,
          'lfo.rate': 4.8,
          'lfo.shape': 0,
        },
        notes: {
          'att.2': 'vibrato depth.',
          'lfo.shape': 'a smooth sine wobble.',
        },
        cables: [['j.att2', 'j.osc12In']],
        listen: 'an expressive vibrato.',
      },
      {
        title: 'The palme',
        module: 'fx',
        why: 'A very short delay, feeding back, rings like tuned strings.',
        set: {
          'delay.time': 0.5,
          'delay.repeats': 7.5,
          'delay.mix': 3.5,
          'od.drive': 1,
        },
        notes: {
          'delay.mix': 'a metallic halo.',
        },
        listen: 'an unearthly, shimmering halo.',
      },
    ],
    context: {
      'delay.time': 'Very short: the delay rings as a comb filter, the palme’s strings.',
    },
    tweaks: [
      {
        id: 'delay.repeats',
        try: 'Raise to 8.5',
        hear: 'A stronger, more metallic halo.',
      },
      {
        id: 'porta.time',
        try: 'Raise to 6',
        hear: 'Even more swooping glissandi.',
      },
    ],
  },
  {
    id: 'strawberry-fields-flute',
    name: 'Tape-Replay Flute',
    ref: 'A breathy, slightly wobbly taped flute, like the Mellotron that opens The Beatles’ "Strawberry Fields Forever"',
    artist: 'The Beatles',
    tags: ['wind', 'psychedelic', '60s'],
    level: 2,
    blurb: 'A breathy, slightly wobbly flute, like a tape-replay keyboard.',
    how: 'The intro of "Strawberry Fields Forever" is played on a tape-replay keyboard: real flutes on tape, a little wobbly and breathy. A triangle with breath, a soft attack, and a slow LFO through Attenuator 2 into DELAY TIME for the tape wow.',
    bpm: 84,
    riff: [
      [0, 65, 1],
      [1, 69, 0.5],
      [1.5, 72, 0.5],
      [2, 70, 1],
      [3, 69, 1],
      [4, 65, 2],
    ],
    steps: [
      {
        title: 'Breathy flute',
        module: 'osc',
        why: 'A triangle with breath.',
        set: {
          'osc1.shape': 3,
          'mix.noise': 2.5,
          'vcf.freq': 7.5,
          'env1.a': 3.5,
          'env1.d': 6,
          'env1.s': 9,
          'env1.r': 5,
          'od.drive': 1,
        },
        notes: {
          'osc1.shape': 'hollow.',
          'mix.noise': 'breath.',
          'vcf.freq': 'soft.',
          'env1.r': 'a soft start.',
        },
        listen: 'a breathy flute.',
      },
      {
        title: 'Patch ATT 2 → DELAY TIME',
        module: 'patch',
        why: 'A slow LFO wobbles a short delay, which bends the pitch of everything through it. ATT 2 out → DELAY TIME: tape wow.',
        set: {
          'att.2': 1.5,
          'lfo.rate': 3.6,
          'lfo.shape': 0,
          'delay.time': 1.5,
          'delay.repeats': 0,
          'delay.mix': 6,
        },
        notes: {
          'lfo.shape': 'a gentle wow.',
          'delay.mix': 'mostly the wobbly delayed copy.',
        },
        cables: [['j.att2', 'j.delayTime']],
        listen: 'a gentle tape wobble.',
      },
    ],
    context: {
      'att.2': 'How worn the tape is.',
    },
    tweaks: [
      {
        id: 'att.2',
        try: 'Raise to 3',
        hear: 'A worn, warbling tape.',
      },
      {
        id: 'mix.noise',
        try: 'Raise to 4',
        hear: 'A breathier flute.',
      },
    ],
  },
  {
    id: 'voyager-plasma-waves',
    name: 'Plasma Waves',
    ref: 'Eerie, swooping whistles over hiss, like the radio signals in NASA’s Voyager plasma-wave recordings',
    artist: 'NASA space recordings',
    tags: ['fx', 'space', 'ambient'],
    level: 3,
    blurb: 'Eerie, swooping whistles and hiss, like radio signals from deep space.',
    how: 'Voyager’s plasma-wave instrument recorded eerie whistles and hiss. A pure tone swoops at random as smoothed random voltage (S&H through SLEW) moves its pitch via Attenuator 1, with noise and long echoes behind it.',
    bpm: 60,
    loop: false,
    riff: [[0, 72, 6]],
    steps: [
      {
        title: 'A whistle and hiss',
        module: 'osc',
        why: 'A sine and noise.',
        set: {
          'osc1.shape': 4,
          'mix.noise': 2.5,
          'vcf.freq': 8,
          'vcf.reso': 2,
        },
        notes: {
          'osc1.shape': 'pure.',
          'mix.noise': 'hiss.',
          'vcf.reso': 'soft.',
        },
        listen: 'a whistle in hiss.',
      },
      {
        title: 'Patch S&H → SLEW IN, SLEW → ATT1 IN, ATT 1 → OSC 1+2',
        module: 'patch',
        why: 'Smoothed random voltage swoops the pitch. S&H → SLEW IN: random steps. SLEW out → ATT1 IN: smoothed. ATT 1 out → OSC 1+2: swoops the pitch.',
        set: {
          'sh.rate': 3.5,
          'slew.time': 7,
          'att.1': 6,
        },
        notes: {
          'slew.time': 'slow, smooth swoops.',
          'att.1': 'wide swoops.',
        },
        cables: [
          ['j.sh', 'j.slewIn'],
          ['j.slew', 'j.att1In'],
          ['j.att1', 'j.osc12In'],
        ],
        listen: 'eerie swooping whistles.',
      },
      {
        title: 'Deep space',
        module: 'fx',
        why: 'A slow fade and long echoes.',
        set: {
          'env1.a': 6,
          'env1.d': 8,
          'env1.s': 10,
          'env1.r': 7,
          'delay.time': 9.5,
          'delay.repeats': 6.5,
          'delay.mix': 4,
          'od.drive': 1,
        },
        notes: {
          'env1.r': 'slow.',
          'delay.mix': 'a long tail.',
        },
        listen: 'signals from deep space.',
      },
    ],
    context: {
      'slew.time': 'How smoothly the whistles swoop.',
    },
    tweaks: [
      {
        id: 'slew.time',
        try: 'Lower to 5',
        hear: 'Faster, chirpier swoops.',
      },
      {
        id: 'mix.noise',
        try: 'Raise to 5',
        hear: 'More cosmic hiss.',
      },
    ],
  },
  {
    id: 'strings-of-life-stab',
    name: 'Detroit Strings Stab',
    ref: 'Bright, short string-chord stabs for urgent riffs, the Detroit rush of Rhythim Is Rhythim’s "Strings of Life"',
    artist: 'Derrick May',
    tags: ['strings', 'detroit techno', '80s'],
    level: 2,
    blurb: 'A bright, short, euphoric string-chord stab for urgent, syncopated riffs.',
    how: 'Derrick May’s "Strings of Life" turned string stabs into techno. Paraphonic sawtooths for a two-note chord, a quick attack, a short decay and an echo.',
    bpm: 124,
    riff: [
      [0, 69, 0.4],
      [0, 76, 0.4],
      [0.75, 69, 0.4],
      [0.75, 76, 0.4],
      [1.5, 72, 0.4],
      [1.5, 79, 0.4],
      [2.5, 71, 0.4],
      [2.5, 77, 0.4],
      [3, 69, 0.8],
      [3, 76, 0.8],
    ],
    steps: [
      {
        title: 'A string chord',
        module: 'osc',
        why: 'Paraphonic, slightly detuned sawtooths.',
        set: {
          'osc1.shape': 2,
          'osc2.shape': 2,
          'osc2.tune': 0.06,
          'osc.mix': 0,
          'osc.para': true,
        },
        notes: {
          'osc2.tune': 'string-like.',
          'osc.mix': 'equal.',
          'osc.para': 'two notes.',
        },
        listen: 'a bright chord.',
      },
      {
        title: 'Stab',
        module: 'filter',
        why: 'A bright filter with a pluck.',
        set: {
          'vcf.freq': 7,
          'vcf.reso': 1.5,
          'vcf.envDepth': 2,
          'env2.a': 0,
          'env2.d': 5,
          'env2.s': 3,
          'env2.r': 4,
          'env1.a': 1,
          'env1.d': 6,
          'env1.s': 4,
          'env1.r': 5,
        },
        notes: {
          'vcf.reso': 'bright.',
          'vcf.envDepth': 'a stab.',
          'env1.r': 'short.',
        },
        listen: 'a string stab.',
      },
      {
        title: 'Echo',
        module: 'fx',
        why: 'An echo.',
        set: {
          'delay.time': 7.5,
          'delay.repeats': 3,
          'delay.mix': 2.5,
          'od.drive': 1,
        },
        notes: {
          'delay.mix': 'an echo.',
        },
        listen: 'urgent, euphoric stabs.',
      },
    ],
    context: {
      'osc.para': 'Gives the two chord notes an oscillator each.',
    },
    tweaks: [
      {
        id: 'env1.s',
        try: 'Raise to 8',
        hear: 'Longer, more sustained strings.',
      },
      {
        id: 'vcf.freq',
        try: 'Raise to 8',
        hear: 'Brighter, harsher strings.',
      },
    ],
  },
];
