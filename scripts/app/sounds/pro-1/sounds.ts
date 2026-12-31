/**
 * The Pro-1's library sounds, as specs for `lesson-writer.ts`: converted from its JSON (t-354), and written
 * here from now on. After an edit, write the library again and run its check:
 *
 *   npx tsx scripts/app/sounds/write.ts pro-1
 *   npm run check:synths -- pro-1 --compare
 *
 * See `.context/app/sound-specs.md`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { ARPEGGIOS } from '@/scripts/app/sounds/pro-1/arpeggios';

export { EFFECTS } from '@/scripts/app/sounds/pro-1/effects';

export const SOUNDS: SoundSpec[] = [
  {
    id: 'pop-riff',
    name: 'Bright Pop Riff',
    ref: 'A punchy, bright riff with a hard snap on the front of every note, as in Yazoo’s "Don’t Go"',
    artist: 'Vince Clarke',
    tags: ['lead', 'synth-pop', '80s'],
    level: 1,
    blurb: 'Punchy, bright riff sound with a hard front edge on every note.',
    how: 'Sawtooth and pulse are switched on together on Oscillator A, which is something most synths cannot do, and Oscillator B adds a second, slightly detuned saw. The filter starts half closed and a fast envelope snaps it open at the start of each note. RETRIG makes sure every key press gets that snap, even in a fast run.',
    bpm: 122,
    riff: [
      [0, 57, 0.4],
      [0.5, 57, 0.2],
      [0.75, 60, 0.2],
      [1, 64, 0.4],
      [1.5, 62, 0.2],
      [1.75, 60, 0.2],
      [2, 57, 0.4],
      [2.5, 55, 0.2],
      [2.75, 57, 0.2],
      [3, 52, 0.4],
      [3.5, 55, 0.4],
    ],
    steps: [
      {
        title: 'Saw and pulse together',
        module: 'osc',
        why: 'Oscillator A gets two waveforms at once, which most synths cannot do, and Oscillator B is set up as a second saw to widen it. Together they give a bright, full riff tone with plenty of harmonics for the filter to work on.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '2',
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0.1,
        },
        notes: {
          'oscA.saw':
            'the saw is the buzz, the pulse adds a hollow body underneath. Each wave has its own switch, so both play and are added together.',
          'oscA.pw':
            'a square wave, the roundest and most hollow the pulse gets. Moving it towards 0 or 10 would make it thinner and more nasal.',
          'oscB.octave':
            'the middle of the four octave settings (0 lowest, 3 highest), a normal riff register.',
          'oscB.freq':
            'a plain saw tuned a hair sharp, so the two beat gently. B stays silent until the next step turns it up in the mixer.',
        },
        listen:
          'switch Osc A pulse off and on while holding a note; the tone goes thinner and buzzier without it.',
      },
      {
        title: 'Both oscillators in the mixer',
        module: 'mixer',
        why: 'The mixer sets how loud each source is going into the filter. Here Oscillator B comes in under A, and the slight detune from the last step becomes audible.',
        set: {
          'mix.oscA': 8,
          'mix.oscB': 7,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscA': 'Oscillator A leads and sets the character.',
          'mix.oscB':
            'just under A, so the detuned saw widens the sound without taking over. Lower it and the riff gets narrower and more focused; raise it and the beating gets stronger.',
          'mix.noise': 'no noise, the riff should be clean.',
        },
        listen:
          'hold a note and you hear a slow, gentle beating as the two oscillators drift in and out of phase. Turn OSC B to 0 and back to hear the width come and go.',
      },
      {
        title: 'Half-close the filter',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass: it keeps the lows and cuts the highs. This step sets the tone each note falls back to once the envelope snap (next step) has passed.',
        set: {
          'filter.cutoff': 4.2,
          'filter.res': 3,
          'filter.kbd': 6,
        },
        notes: {
          'filter.cutoff':
            'half closed, so most of the buzz is gone and the note is warm and round. Higher is brighter but gives the snap less distance to travel, so it punches less.',
          'filter.res':
            'a small boost at the cutoff point. It gives the opening snap a slightly nasal edge that helps it cut through a mix. Turn it up and the snap turns squelchy.',
          'filter.kbd':
            'the cutoff follows the keys a little more than half way. High notes of the riff open up to match the low ones rather than going dull.',
        },
        listen:
          'the riff is now duller than before. That is the resting tone; the next step adds the bite back on each note.',
      },
      {
        title: 'Snap it open with the envelope',
        module: 'env',
        why: 'The filter envelope is an ADSR (attack, decay, sustain, release): it pushes the cutoff up each time you play and lets it fall back. This is the snap at the front of every note.',
        set: {
          'filter.env': 6,
          'fenv.attack': 0,
          'fenv.decay': 4.6,
          'fenv.sustain': 2.5,
          'fenv.release': 3.5,
        },
        notes: {
          'filter.env':
            'how far the envelope lifts the cutoff above 364 Hz. More gives a brighter, harder hit; less and the front edge softens.',
          'fenv.attack': 'the filter opens instantly, so the brightness lands exactly on the beat.',
          'fenv.decay':
            'how fast it closes again, about a tenth of a second. Shorter is more percussive; longer turns the snap into a “wow”.',
          'fenv.release':
            'held notes settle back to a fairly dark tone, and the brightness dies quickly after you let go.',
        },
        listen:
          'a bright “dat” at the start of each note, then the tone rounding off. Sweep DECAY while the riff plays to hear the punch tighten and loosen.',
      },
      {
        title: 'Tight volume shape',
        module: 'amp',
        why: 'The loudness envelope, also an ADSR, shapes the volume of each note. For a riff you want an instant start and a clean stop.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 7,
          'aenv.release': 3.5,
        },
        notes: {
          'aenv.attack': 'full level at once, so the volume hit lines up with the filter snap.',
          'aenv.sustain':
            'after the first hit the level drops a little, which adds a touch more punch to the front of each note.',
          'aenv.release':
            'notes stop about a twentieth of a second after you let go, so fast notes do not smear into each other.',
        },
        listen:
          'the gaps between notes in a quick run should be clean. Raise RELEASE to 6 and the notes start to blur together.',
      },
      {
        title: 'Retrigger every note',
        module: 'mode',
        why: 'The MODE section decides how key presses fire the envelopes. In NORMAL, a note played while another is still held changes pitch but does not restart the envelopes, so legato notes lose their snap.',
        set: {
          'mode.retrig': true,
        },
        notes: {
          'mode.retrig':
            'every key press restarts both envelopes, so each note in a fast, overlapping run gets its own attack and filter snap.',
        },
        listen:
          'play a run where each key goes down before the last one comes up. With RETRIG on every note snaps; switch it off and only the first note of the run does, the rest just change pitch.',
      },
    ],
    context: {
      'oscA.pulse':
        'On together with the saw. Switch it off and the riff gets thinner and buzzier.',
      'oscB.freq': 'A tiny detune against Oscillator A. This is where the width comes from.',
      'filter.cutoff':
        'The resting tone between snaps. Raise it and the riff gets brighter but less punchy, because the envelope has less distance to travel.',
      'filter.env': 'The size of the snap at the front of each note.',
      'fenv.decay':
        'The length of the snap. Shorter is more percussive; longer turns it into a "wow".',
      'mode.retrig': 'Makes sure every note in a fast run gets its own attack.',
    },
    tweaks: [
      {
        id: 'fenv.decay',
        try: 'Move between 3.5 and 6',
        hear: 'From a tight click to a slower "wow" on each note.',
      },
      {
        id: 'oscA.pw',
        try: 'Turn down to 2',
        hear: 'The pulse narrows and the riff takes on a nasal, reedy edge.',
      },
      {
        id: 'oscB.octave',
        try: 'Drop Oscillator B to octave 1',
        hear: 'An octave underneath makes the riff sound bigger and more like a bass-and-lead in one.',
      },
      {
        id: 'filter.res',
        try: 'Raise to 6',
        hear: 'The snap becomes a squelch.',
      },
    ],
  },
  {
    id: 'pulse-bass',
    name: 'Bouncy Pulse Bass',
    ref: 'Short, rubbery pulse bass that bounces under the song, as in early Depeche Mode and Yazoo',
    artist: 'Early-80s synth-pop',
    tags: ['bass', 'synth-pop', '80s'],
    level: 1,
    blurb: 'Short, rubbery bass that bounces along under a pop song.',
    how: 'A narrow-ish pulse wave gives a woody, slightly nasal bass tone, and a saw an octave below adds weight. The filter envelope has no sustain, so every note opens and then closes completely: that is the bounce. The volume envelope is kept a little longer than the filter so the note has a soft tail.',
    bpm: 128,
    riff: [
      [0, 48, 0.22],
      [0.5, 48, 0.22],
      [1, 60, 0.22],
      [1.5, 48, 0.22],
      [2, 51, 0.22],
      [2.5, 51, 0.22],
      [3, 55, 0.22],
      [3.5, 58, 0.22],
    ],
    steps: [
      {
        title: 'Pulse on top, saw underneath',
        module: 'osc',
        why: 'Two oscillators split the job: a pulse wave gives the bass its character and a saw an octave lower gives it weight. Oscillator B is silent until the mixer step brings it in.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 3.6,
          'oscA.octave': '1',
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '0',
          'oscB.freq': 0,
        },
        notes: {
          'oscA.pulse': 'a pulse wave on its own sounds woody and hollow rather than buzzy.',
          'oscA.pw':
            'a bit narrower than a square (5). That thins the pulse slightly and adds a nasal edge; towards 2 it gets thin and buzzy, at 5 it is round and hollow.',
          'oscB.octave': 'one below the default, a bass register. Octaves run 0 (lowest) to 3.',
          'oscB.freq': 'a saw a further octave down, in tune, for the low weight under the pulse.',
        },
        listen: 'sweep PULSE WIDTH slowly on a held note to hear the tone go from hollow to nasal.',
      },
      {
        title: 'Mix',
        module: 'mixer',
        why: 'The mixer sets how loud each oscillator is going into the filter. The pulse leads and the low saw sits underneath as support.',
        set: {
          'mix.oscA': 8,
          'mix.oscB': 6,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscA': 'the pulse carries the character of the bass.',
          'mix.oscB':
            'the octave-down saw adds weight without muddying it. Turn it down for a lighter, more plucked bass; up for more low end.',
          'mix.noise': 'no noise.',
        },
        listen:
          'turn OSC B down to 0 and back on a low note. The note loses its bottom octave and sounds thin without it.',
      },
      {
        title: 'Filter nearly shut',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass, keeping lows and cutting highs. It starts nearly shut, so each note will open from a dark, thumping tone.',
        set: {
          'filter.cutoff': 2.8,
          'filter.res': 1.5,
          'filter.kbd': 5,
        },
        notes: {
          'filter.cutoff':
            'very dark. Most of the pulse’s edge is gone until the envelope opens it.',
          'filter.res':
            'only a small boost at the cutoff. More resonance would thin the low end, so it is kept low to leave the bass full.',
          'filter.kbd':
            'the cutoff follows the keys half way, so higher notes of the line are not much duller than low ones.',
        },
        listen:
          'held notes now sound muffled and round. That is the closed state the bounce will start from.',
      },
      {
        title: 'Open and shut on every note',
        module: 'env',
        why: 'The filter envelope is an ADSR (attack, decay, sustain, release) that lifts the cutoff on each note. With no sustain, the filter opens and then closes fully every time: that is the bounce.',
        set: {
          'filter.env': 5.5,
          'fenv.attack': 0,
          'fenv.decay': 4.2,
          'fenv.sustain': 0,
          'fenv.release': 3,
        },
        notes: {
          'filter.env':
            'how bright the top of each bounce gets. More is a brighter, harder pop; less is softer and darker.',
          'fenv.attack': 'the filter opens instantly on the beat.',
          'fenv.decay':
            'the length of the bounce. Shorter is clickier, longer gives a slower “wow”.',
          'fenv.sustain': 'the filter always closes back to 138 Hz, however long you hold the key.',
          'fenv.release': 'short, so nothing lingers after you let go.',
        },
        listen:
          'a rubbery “boing” at the start of each note. Sweep DECAY while the line plays to hear the bounce stretch and shrink.',
      },
      {
        title: 'Volume a little longer than the filter',
        module: 'amp',
        why: 'The loudness envelope, also an ADSR, shapes volume. It is set a little longer than the filter so the note carries on quietly after the filter has closed.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5.5,
          'aenv.sustain': 4,
          'aenv.release': 3,
        },
        notes: {
          'aenv.attack': 'the note starts at once, lined up with the filter pop.',
          'aenv.sustain':
            'the level falls to under half over about a quarter of a second, longer than the 85 ms filter decay. That gives a rounded tail instead of a dead stop.',
          'aenv.release': 'notes end almost as soon as you let go, keeping the line tight.',
        },
        listen:
          'hold a note and hear the dark tail after the bounce. Set SUSTAIN to 10 and the tail stays loud, which makes the bass heavier but less bouncy.',
      },
    ],
    context: {
      'oscA.pw':
        'Sets how woody or nasal the bass is. 5 is hollow and round; towards 2 it gets thin and buzzy.',
      'fenv.decay': 'The length of the bounce.',
      'fenv.sustain': 'At zero so the filter always closes fully.',
      'filter.env': 'How bright the top of each bounce gets.',
      'mix.oscB': 'The low saw. Turn it down for a lighter, more "plucked" bass.',
    },
    tweaks: [
      {
        id: 'oscA.pw',
        try: 'Sweep slowly from 5 down to 1.5',
        hear: 'Hollow, to woody, to thin and nasal. Every position is a usable bass.',
      },
      {
        id: 'fenv.decay',
        try: 'Try 3, then 6',
        hear: 'Very short is a tight tick; longer gives a lazier, dubby bounce.',
      },
      {
        id: 'mod.lfoAmt',
        try: 'Set to 5 and flip OSC A PW to DIR',
        hear: 'The LFO moves the pulse width, so the tone shifts slightly from note to note.',
      },
    ],
  },
  {
    id: 'sync-lead',
    name: 'Tearing Sync Lead',
    ref: 'A sync lead whose overtones rip downwards through each note, the aggressive edge of early-1990s rave',
    artist: 'Hard sync',
    tags: ['lead', 'rave', '90s'],
    level: 2,
    blurb: 'Aggressive lead whose tone rips downwards through each note.',
    how: 'With SYNC on, Oscillator A is forced to restart every time Oscillator B finishes a cycle. B now fixes the pitch you hear. Pushing A’s frequency up no longer changes the note; it crams more of A’s wave into each of B’s cycles, which adds harsh, vocal overtones. Sending the filter envelope to A’s frequency through the modulation matrix sweeps those overtones on every note.',
    bpm: 138,
    riff: [
      [0, 57, 0.7],
      [0.75, 57, 0.2],
      [1, 60, 0.45],
      [1.5, 64, 0.45],
      [2, 62, 0.95],
      [3, 55, 0.45],
      [3.5, 60, 0.45],
    ],
    steps: [
      {
        title: 'Listen to Oscillator A only',
        module: 'mixer',
        why: 'The mixer sets what reaches the filter. For a sync lead the sound you hear is Oscillator A alone; Oscillator B will do its work silently as the sync master.',
        set: {
          'mix.oscA': 8,
          'mix.oscB': 0,
          'oscA.saw': true,
          'oscA.pulse': false,
        },
        notes: {
          'mix.oscA': 'the synced oscillator is the sound.',
          'mix.oscB':
            'kept out of the mixer. Mixed in, it would add a plain steady tone that softens the tearing effect.',
          'oscA.saw': 'a saw has every harmonic, which gives sync the most to work with.',
        },
        listen: 'at this point it is a plain bright saw. The next step makes it tear.',
      },
      {
        title: 'Sync A to B',
        module: 'osc',
        why: 'Hard sync forces Oscillator A to restart every time Oscillator B finishes a cycle. On the Pro-1 A is the one that gets reset, the reverse of most synths, so B sets the pitch and A’s tuning changes the tone.',
        set: {
          'oscA.sync': true,
          'oscA.octave': '3',
          'oscA.freq': 1.5,
          'oscB.octave': '2',
          'oscB.saw': true,
          'oscB.freq': 0,
          'oscB.kbd': true,
          'oscB.lo': 'normal',
        },
        notes: {
          'oscA.sync': 'A is locked to B. The note you hear now comes from B.',
          'oscA.octave':
            'A is tuned well above B, so it crams more of its wave into each of B’s cycles. That gives harsh, vocal overtones.',
          'oscB.octave': 'B sets the note at the normal octave.',
          'oscB.kbd': 'B follows the keys at audio rate, so the lead plays in tune.',
        },
        listen:
          'turn osc A FREQUENCY by hand on a held note. The pitch stays put and only the tone shifts, with a nasal, ripping character.',
      },
      {
        title: 'Route the filter envelope to A’s pitch',
        module: 'mod',
        why: 'The modulation section routes three sources to five destinations. Each source has an AMOUNT and a ROUTE switch to the DIRECT bus (always on) or the WHEEL bus (only as you push the mod wheel).',
        set: {
          'mod.envAmt': 7.5,
          'mod.envRoute': 'direct',
          'mod.toAFreq': 'direct',
        },
        notes: {
          'mod.envAmt':
            'sends a large amount of the filter envelope into the modulation. More gives a wider, more dramatic rip.',
          'mod.envRoute': 'always on, no mod wheel needed.',
          'mod.toAFreq':
            'A’s pitch listens to the DIRECT bus. With sync on, the envelope now sweeps A’s tone, not the note.',
        },
        listen:
          'each note starts with A pushed high and falls back, tearing down through the overtones. Switch Sync off to hear it as a plain pitch drop instead.',
      },
      {
        title: 'Shape the sweep',
        module: 'env',
        why: 'The filter envelope is an ADSR (attack, decay, sustain, release). There is no separate modulation envelope on the Pro-1, so this one is shaping the sync sweep. The filter itself is opened up so it does not hide the effect.',
        set: {
          'fenv.attack': 0,
          'fenv.decay': 6.2,
          'fenv.sustain': 3,
          'fenv.release': 4,
          'filter.cutoff': 7.5,
          'filter.res': 1,
          'filter.env': 1.5,
          'filter.kbd': 5,
        },
        notes: {
          'fenv.decay':
            'the sweep starts instantly and falls over half a second. DECAY is the speed of the rip.',
          'fenv.release': 'held notes settle with some brightness left in the sync tone.',
          'filter.res': 'the low-pass filter is wide open, so all the sync overtones come through.',
          'filter.kbd':
            'only a slight filter movement on each note, and the cutoff follows the keys half way.',
        },
        listen: 'sweep DECAY while playing. Short is a quick “zap”; long is a slow scream.',
      },
      {
        title: 'Lead-style volume and glide',
        module: 'amp',
        why: 'The loudness envelope shapes volume, and glide makes the pitch slide between notes. Together they set how the lead phrases.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 8,
          'aenv.release': 4,
          'glide.rate': 2.5,
          'glide.mode': 'auto',
        },
        notes: {
          'aenv.sustain':
            'an instant start and a nearly full held level, so long notes keep singing.',
          'aenv.release': 'a short tail after you let go.',
          'glide.rate': 'how long a slide takes. Higher settings make slower, more obvious swoops.',
          'glide.mode':
            'only slides when you press a new key while still holding the last one (legato). Detached notes jump straight to pitch.',
        },
        listen:
          'play two notes overlapping and hear the slide; lift between them and there is none.',
      },
    ],
    context: {
      'oscA.sync':
        'The heart of the sound. Switch it off and you just hear an oscillator falling in pitch.',
      'oscA.freq':
        'With sync on this is a tone control. Turn it by hand to hear the overtones shift.',
      'mod.envAmt':
        'How far the envelope pushes Oscillator A. More means a wider, more dramatic rip.',
      'fenv.decay': 'The speed of the rip.',
      'mix.oscB': 'Kept at zero: Oscillator B is only the sync master here.',
      'mod.toAFreq':
        'Connects the DIRECT bus (carrying the filter envelope) to Oscillator A’s pitch.',
    },
    tweaks: [
      {
        id: 'oscA.freq',
        try: 'Sweep by hand from −5 to 5 while holding a note',
        hear: 'The same rip, played manually. This is how the effect was performed live.',
      },
      {
        id: 'mod.envRoute',
        try: 'Flip to WHEEL and set OSC A FREQ to WH',
        hear: 'The sweep only happens as you push the mod wheel, so you can bring it in on chosen notes.',
      },
      {
        id: 'fenv.decay',
        try: 'Shorten to 4',
        hear: 'A fast "pyew" at the start of each note instead of a long tear.',
      },
      {
        id: 'mix.oscB',
        try: 'Bring up to 5',
        hear: 'The plain saw underneath adds body and steadies the pitch.',
      },
    ],
  },
  {
    id: 'pwm-strings',
    name: 'PWM Solo Strings',
    ref: 'One shimmering pulse-width line that sounds like a section, the string lines of early-1980s synth-pop',
    artist: 'Pulse-width modulation',
    tags: ['strings', 'synth-pop', '80s'],
    level: 1,
    blurb: 'Smooth, shimmering line that sounds like more than two oscillators.',
    how: 'When the width of a pulse wave is moved slowly back and forth, its harmonics shift all the time, and the ear hears that as several detuned oscillators playing together. Here the LFO moves the pulse width of both oscillators through the modulation matrix. Slow attacks on both envelopes take away the hard front edge, which is what makes it read as strings.',
    bpm: 76,
    riff: [
      [0, 64, 1.9],
      [2, 67, 0.9],
      [3, 69, 0.9],
      [4, 71, 2.8],
      [7, 67, 0.9],
    ],
    steps: [
      {
        title: 'Two pulse waves',
        module: 'osc',
        why: 'Two pulse waves are the raw material for PWM (pulse-width modulation), which the next step adds. Starting both at square width leaves room for the width to swing either way. Pulse on for both, other waves off.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '2',
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 5,
          'oscB.octave': '2',
          'oscB.freq': 0.12,
          'mix.oscA': 7,
          'mix.oscB': 7,
        },
        notes: {
          'oscB.pulse': 'pulse waves only, hollow and reedy.',
          'oscB.pw':
            'square waves, the centre of the swing. Starting off-centre would let the pulse collapse to almost nothing at one end.',
          'oscB.octave': 'the same, normal register.',
          'oscB.freq': 'a slight detune against A, for gentle beating.',
          'mix.oscB': 'equal levels in the mixer, so both pulses count.',
        },
        listen:
          'a hollow, slightly beating organ-like tone. It is still static; the movement comes next.',
      },
      {
        title: 'Let the LFO move both pulse widths',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator) is a slow wave used to move other settings. Here it moves the pulse width of both oscillators through the modulation section, which the ear hears as several detuned oscillators.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 4.2,
          'mod.lfoAmt': 6,
          'mod.lfoRoute': 'direct',
          'mod.toAPw': 'direct',
          'mod.toBPw': 'direct',
        },
        notes: {
          'lfo.tri': 'a smooth up-and-down, right for PWM.',
          'lfo.rate':
            'a little under one cycle a second. Slower sounds like an ensemble; faster starts to sound like vibrato.',
          'mod.lfoAmt':
            'how far the width swings, always on. Too much and the pulse gets so thin at each end that the sound seems to drop out.',
          'mod.toBPw': 'both pulse widths listen to the DIRECT bus.',
        },
        listen:
          'the tone starts to shimmer and swirl straight away. Set AMOUNT LFO to 0 and back to hear it go flat.',
      },
      {
        title: 'Mellow filter, gentle movement',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass. Here it takes the fizz off the top, and a small, slow envelope makes each note brighten slightly after it starts, like a bow digging in.',
        set: {
          'filter.cutoff': 6,
          'filter.res': 1,
          'filter.env': 2,
          'filter.kbd': 6,
          'fenv.attack': 5,
          'fenv.decay': 6,
          'fenv.sustain': 7,
          'fenv.release': 5,
        },
        notes: {
          'filter.res': 'mellow and smooth, with no peak.',
          'filter.kbd':
            'higher notes open the filter a little more, so the top of the line stays clear.',
          'filter.env': 'only a small lift from the envelope.',
          'fenv.decay': 'the brightening swells in over a tenth of a second rather than snapping.',
          'fenv.release': 'held notes keep most of that brightness.',
        },
        listen:
          'less edge than before, and a slight swell of brightness just after each note starts.',
      },
      {
        title: 'Fade in, fade out',
        module: 'amp',
        why: 'The loudness envelope shapes volume. Slow attacks take away the hard front edge, which is what makes the line read as strings rather than an organ.',
        set: {
          'aenv.attack': 5.5,
          'aenv.decay': 6,
          'aenv.sustain': 9,
          'aenv.release': 5.2,
        },
        notes: {
          'aenv.attack': 'each note fades in, removing the click.',
          'aenv.sustain': 'held notes stay almost at full level.',
          'aenv.release': 'about a quarter of a second of tail, so notes overlap a little.',
        },
        listen:
          'play a slow line and hear each note swell in and hang briefly into the next. Set ATTACK to 0 and it turns into an organ.',
      },
    ],
    context: {
      'mod.lfoAmt':
        'How far the pulse width swings. Too much and the pulse gets so thin at each end of the swing that the sound seems to drop out.',
      'lfo.rate':
        'The speed of the shimmer. Under 1 Hz sounds like an ensemble; faster sounds like vibrato.',
      'oscA.pw':
        'The centre of the swing. Keep it near 5 so the pulse never collapses at either end.',
      'aenv.attack': 'The slow fade-in is what makes this strings rather than an organ.',
      'mod.toAPw': 'Connects the DIRECT bus (carrying the LFO) to Oscillator A’s pulse width.',
    },
    tweaks: [
      {
        id: 'mod.lfoAmt',
        try: 'Compare 0 with 6',
        hear: 'At 0 the sound is a static, organ-like square. At 6 it comes alive.',
      },
      {
        id: 'lfo.rate',
        try: 'Raise to 6.5',
        hear: 'The shimmer becomes a nervous warble.',
      },
      {
        id: 'oscB.octave',
        try: 'Set Oscillator B to octave 3',
        hear: 'An octave on top adds a violin-like sheen.',
      },
      {
        id: 'aenv.attack',
        try: 'Drop to 0',
        hear: 'With no fade-in it turns into a synth organ.',
      },
    ],
  },
  {
    id: 'wheel-growl',
    name: 'Mod-Wheel Growl Bass',
    ref: 'A solid resonant bass that snarls under the mod wheel, made for 1980s electro-funk',
    artist: 'Audio-rate filter modulation',
    tags: ['bass', 'electro', '80s'],
    level: 3,
    blurb: 'Solid resonant bass that snarls when you push the mod wheel.',
    how: 'Oscillator B is wired to the filter cutoff through the WHEEL bus. Because B is running at audio rate, it shakes the filter fifty or more times a second. You do not hear that as wobble but as a rough, growling set of extra overtones. With the mod wheel down the patch is a clean bass; push the wheel and the growl comes in as far as you like. The mod wheel starts down and no pattern moves it, so you will not hear the growl until you push it.',
    bpm: 108,
    riff: [
      [0, 48, 0.7],
      [1, 48, 0.2],
      [1.5, 51, 0.4],
      [2, 46, 0.9],
      [3, 43, 0.4],
      [3.5, 46, 0.4],
    ],
    steps: [
      {
        title: 'Two saws, low',
        module: 'osc',
        why: 'Two saws in the bass register give a solid starting tone. Oscillator B is also heard here, but its main job later is to shake the filter at audio rate. Sawtooth on for both, other waves off: two bright saws.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': 0,
          'oscB.kbd': true,
          'oscB.lo': 'normal',
          'mix.oscA': 8,
          'mix.oscB': 4,
        },
        notes: {
          'oscB.octave': 'both a bass octave down, in tune.',
          'oscB.kbd':
            'B follows the keys at audio rate, so the growl it adds later keeps the same character on every note.',
          'oscA.sync': 'the oscillators run freely.',
          'mix.oscB': 'A leads and B adds a little thickness.',
        },
        listen: 'a plain, bright saw bass. The filter step darkens it.',
      },
      {
        title: 'Resonant bass filter',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass. Low cutoff with a good amount of resonance gives a solid bass, and the resonant peak is what Oscillator B will shake.',
        set: {
          'filter.cutoff': 3.4,
          'filter.res': 5.5,
          'filter.env': 4.5,
          'filter.kbd': 5,
          'fenv.attack': 0,
          'fenv.decay': 5.2,
          'fenv.sustain': 3,
          'fenv.release': 3.5,
        },
        notes: {
          'filter.cutoff': 'dark, bass-weight tone.',
          'filter.res':
            'a clear peak at the cutoff. The growl comes from this peak being moved; at 0 the effect is much milder.',
          'filter.env':
            'the filter envelope, an ADSR (attack, decay, sustain, release), opens the cutoff on each note.',
          'fenv.sustain':
            'after an instant attack (ATTACK 0) it falls back over about 200 ms, for a resonant pluck.',
          'fenv.release': 'short tail; cutoff follows the keys half way.',
        },
        listen: 'a round bass with a squelchy “bow” at the start of each note.',
      },
      {
        title: 'Put Oscillator B on the wheel bus',
        module: 'mod',
        why: 'The modulation section sends sources to destinations over two buses: DIRECT (always on) and WHEEL (only as you push the mod wheel). Here Oscillator B goes to the filter cutoff on the WHEEL bus.',
        set: {
          'mod.oscBAmt': 7.5,
          'mod.oscBRoute': 'wheel',
          'mod.toFilter': 'wheel',
        },
        notes: {
          'mod.oscBAmt':
            'the most growl the wheel can bring in. B runs at audio rate, so it moves the cutoff fifty or more times a second. That is heard as rough extra overtones, not as a wobble.',
          'mod.oscBRoute': 'B only reaches its destinations as the wheel comes up.',
          'mod.toFilter':
            'the cutoff listens to the WHEEL bus. Down (DIR) would listen to the DIRECT bus, which is empty here.',
        },
        listen: 'nothing changes yet, because the mod wheel is down.',
      },
      {
        title: 'Volume',
        module: 'amp',
        why: 'The loudness envelope gives a plain bass shape. With it set, the patch is ready: play, and push the mod wheel beside the keyboard.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 8,
          'aenv.release': 3,
        },
        notes: {
          'aenv.sustain':
            'an instant start, then a nearly full held level so long notes keep their weight.',
          'aenv.release': 'notes stop cleanly.',
        },
        listen:
          'with the wheel down, a clean resonant bass. Push the wheel slowly and a snarl comes in as far as you take it. Try OCTAVE osc B at 0 or 2 for different kinds of roughness.',
      },
    ],
    context: {
      'mod.oscBAmt': 'The most growl the wheel can bring in.',
      'mod.oscBRoute':
        'WHEEL means Oscillator B only reaches the filter as you push the mod wheel.',
      'mod.toFilter':
        'Up (WH) listens to the WHEEL bus. Down (DIR) would listen to the DIRECT bus, which is empty in this patch.',
      'filter.res':
        'The growl is the resonant peak being shaken. With resonance at 0 the effect is much milder.',
      'oscB.kbd':
        'On, so the modulator moves with the note and the growl has the same character across the keyboard.',
      'oscB.octave':
        'The pitch of the modulator relative to the note. Each octave gives a different kind of roughness.',
    },
    tweaks: [
      {
        id: 'oscB.octave',
        try: 'Try 0, then 2',
        hear: 'Lower gives a slower, purring roughness; higher gives a brighter, metallic rasp.',
      },
      {
        id: 'oscB.freq',
        try: 'Move away from 0',
        hear: 'The modulator is no longer in tune with the note, so the growl turns clangy and bell-like.',
      },
      {
        id: 'mod.oscBRoute',
        try: 'Flip to DIRECT, and FILTER to DIR',
        hear: 'The growl is on all the time at full amount, with no wheel needed.',
      },
      {
        id: 'oscB.tri',
        try: 'Switch saw off and triangle on',
        hear: 'A smoother modulator gives a rounder, less fizzy growl.',
      },
    ],
  },
  {
    id: 'slowing-wobble',
    name: 'Slowing Wobble',
    ref: 'A filter wobble that starts fast and winds down on each note, straight out of 1980s sci-fi and arcade sound',
    artist: 'Patch-cable trick',
    tags: ['fx', 'bass', 'patch'],
    level: 2,
    blurb: 'A filter wobble that starts fast on each note and winds down.',
    how: 'The LFO sweeps the filter to make a wobble. One patch cable then sends the filter envelope into the LFO CV jack, so the envelope controls the LFO’s speed. At the start of a note the envelope is high and the wobble is fast; as the envelope decays the wobble slows down. An envelope controlling the speed of another modulator is a basic modular-synth idea.',
    bpm: 60,
    riff: [
      [0, 45, 3.6],
      [4, 41, 3.6],
    ],
    steps: [
      {
        title: 'A bright, low oscillator',
        module: 'osc',
        why: 'A bright, low oscillator gives the filter plenty to chew on, so the wobble later is easy to hear.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '1',
          'oscA.sync': false,
          'mix.oscA': 8,
          'mix.oscB': 0,
        },
        notes: {
          'oscA.saw': 'both waves added together, full of harmonics.',
          'oscA.pw': 'the pulse is a square, hollow under the saw.',
          'oscA.octave': 'one octave down from the default, in the low register.',
          'oscA.sync': 'A runs freely.',
          'mix.oscB': 'only Oscillator A is heard.',
        },
        listen: 'a thick, buzzy tone. It is static for now.',
      },
      {
        title: 'LFO sweeps the filter',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator) is a slow wave. Sent through the modulation section to the filter cutoff, it sweeps the brightness up and down to make a wobble.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 5,
          'mod.lfoAmt': 6.5,
          'mod.lfoRoute': 'direct',
          'mod.toFilter': 'direct',
          'filter.cutoff': 4.5,
          'filter.res': 5,
          'filter.env': 1,
          'filter.kbd': 5,
        },
        notes: {
          'lfo.rate':
            'a smooth sweep about one and a half times a second. This is the speed the wobble ends up at later.',
          'mod.toFilter':
            'how deep the wobble is, sent on the DIRECT bus (always on) to the cutoff.',
          'filter.cutoff': 'the centre the LFO swings around, fairly dark.',
          'filter.res':
            'a peak at the cutoff, so it sounds like “wow-wow” rather than a volume change.',
          'filter.kbd':
            'the filter envelope barely touches the cutoff; the cutoff follows the keys half way.',
        },
        listen: 'a steady, even wobble on a held note.',
      },
      {
        title: 'Patch FILTER ENV into LFO CV',
        module: 'patch',
        why: 'One patch cable sends the filter envelope into the LFO CV jack (control voltage for LFO speed). The envelope now controls how fast the LFO runs: an envelope controlling another modulator, a basic modular-synth idea. Cable FILTER ENV → LFO CV: the envelope voltage is added to the FREQUENCY knob. High envelope means a fast wobble.',
        set: {
          'fenv.attack': 0,
          'fenv.decay': 7.5,
          'fenv.sustain': 0,
          'fenv.release': 5,
        },
        notes: {
          'fenv.attack':
            'the envelope jumps to its peak at once, so every note starts with the LFO running about eight times faster.',
          'fenv.sustain':
            'the envelope falls slowly to nothing, so the wobble winds down over about a second and a half to the knob speed.',
          'fenv.release': 'a short fall after you let go.',
        },
        cables: [['j.filterEnv', 'j.lfoCv']],
        listen:
          'each note starts with a fast flutter that slows down. Change DECAY to make the slow-down quicker or longer.',
      },
      {
        title: 'Hold the volume',
        module: 'amp',
        why: 'The loudness envelope holds the volume up so you can hear the whole slow-down.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 6,
          'aenv.sustain': 9,
          'aenv.release': 5,
        },
        notes: {
          'aenv.attack': 'the note starts at once.',
          'aenv.sustain':
            'held notes stay almost at full level for as long as you hold them, well past the 1.6 s wind-down.',
          'aenv.release': 'a brief tail after you let go.',
        },
        listen:
          'hold a key for two seconds. The wobble starts fast and settles to a steady 1.5 Hz. Set SUSTAIN to 0 and the note fades before the slow-down finishes.',
      },
    ],
    context: {
      'lfo.rate': 'The speed the wobble ends up at once the envelope has died away.',
      'fenv.decay': 'How long the slow-down takes.',
      'mod.lfoAmt': 'How deep the wobble is.',
      'filter.env':
        'Kept low. The envelope’s main job here is to control the LFO through the cable, not to open the filter.',
      'filter.res': 'Makes the wobble sound more like "wow-wow" than a volume change.',
    },
    tweaks: [
      {
        id: 'fenv.decay',
        try: 'Shorten to 5',
        hear: 'A quick flutter at the start of the note that settles almost at once.',
      },
      {
        id: 'fenv.attack',
        try: 'Raise to 6 and sustain to 8',
        hear: 'The reverse effect: the wobble speeds up as you hold the note.',
      },
      {
        id: 'lfo.pulse',
        try: 'Switch triangle off and pulse on',
        hear: 'The filter jumps between two positions, like a stuttering gate.',
      },
    ],
  },
  {
    id: 'repeat-pulse',
    name: 'Repeat Pulse Line',
    ref: 'One held key, a stream of sixteenth-note blips: the pulse line of Italo disco and early electro',
    artist: 'REPEAT mode',
    tags: ['seq', 'electro', '80s'],
    level: 2,
    blurb: 'Hold one key and get a stream of sixteenth-note blips.',
    how: 'REPEAT makes the LFO re-fire both envelopes again and again for as long as a key is held. With short envelopes and no sustain, each firing is a separate blip, so one finger produces a driving pulse line. The LFO frequency is the tempo. Change the held note and the pulses follow.',
    bpm: 120,
    riff: [
      [0, 45, 1.9],
      [2, 45, 0.9],
      [3, 48, 0.9],
      [4, 43, 1.9],
      [6, 50, 1.9],
    ],
    steps: [
      {
        title: 'Narrow pulse plus saw',
        module: 'osc',
        why: 'A thin pulse gives the line its bite and a detuned saw at the same octave thickens it, so each blip later has both edge and body.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 2.5,
          'oscA.octave': '1',
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': 0.1,
          'mix.oscA': 7.5,
          'mix.oscB': 6,
        },
        notes: {
          'oscA.pulse': 'pulse only.',
          'oscA.pw':
            'well narrower than a square (5), so the pulse is thin and nasal. Towards 5 it gets rounder and hollower.',
          'oscB.octave': 'a low register, running freely.',
          'oscB.freq': 'a saw at the same octave, a hair sharp, so the pair beat gently.',
          'mix.oscB': 'the mixer levels. The pulse leads; the saw fills in underneath.',
        },
        listen: 'a buzzy, slightly nasal tone with a slow swirl from the detune.',
      },
      {
        title: 'Blip envelopes',
        module: 'env',
        why: 'Both envelopes are ADSRs (attack, decay, sustain, release). Here both get an instant attack, a short decay and no sustain, so each firing will be one short blip.',
        set: {
          'filter.cutoff': 3.2,
          'filter.res': 3.5,
          'filter.env': 5.5,
          'filter.kbd': 5,
          'fenv.attack': 0,
          'fenv.decay': 3.8,
          'fenv.sustain': 0,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 4.4,
          'aenv.sustain': 0,
          'aenv.release': 3,
        },
        notes: {
          'filter.res': 'a dark low-pass filter with a slight peak, so the opening has some bite.',
          'filter.kbd': 'each blip opens the filter well up; the cutoff follows the keys half way.',
          'fenv.decay':
            'after an instant attack, a bright flash lasting about 60 ms, then fully closed. RELEASE is a short 34 ms.',
          'aenv.sustain':
            'after an instant attack, each blip lasts about a tenth of a second, then silence even with the key held. RELEASE is 34 ms.',
        },
        listen:
          'one short “bip” per key press, closing down as it fades because the filter decay is shorter than the volume decay.',
      },
      {
        title: 'Switch REPEAT on',
        module: 'mode',
        why: 'REPEAT makes the LFO (low-frequency oscillator, also the Pro-1’s clock) re-fire both envelopes for as long as a key is held. With the short envelopes from the last step, one held key becomes a stream of blips.',
        set: {
          'mode.repeat': true,
          'mode.drone': false,
          'lfo.rate': 7.77,
        },
        notes: {
          'mode.repeat': 'the LFO acts as a gate generator.',
          'mode.drone': 'the gate follows your key, so the stream stops when you let go.',
          'lfo.rate':
            'the tempo. Eight pulses a second is sixteenth notes at 120 bpm. Turn it up for faster, down for slower.',
        },
        listen:
          'hold one key and hear a driving pulse line. Change the held note and the pulses follow. If you lengthen loudness DECAY past the gap between pulses, they run together.',
      },
    ],
    context: {
      'mode.repeat': 'The LFO re-fires the envelopes while a key is held.',
      'lfo.rate': 'This is the tempo of the pulses.',
      'aenv.decay':
        'Length of each blip. Keep it shorter than the gap between pulses or they run together.',
      'fenv.decay': 'How long the bright part of each blip lasts.',
      'aenv.sustain': 'At zero, so the sound is silent between pulses.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Move between 6.5 and 8.5',
        hear: 'The pulse rate changes from eighth notes up to a fast trill.',
      },
      {
        id: 'fenv.decay',
        try: 'Open slowly from 2 to 5',
        hear: 'The pulses go from muted ticks to bright stabs: the classic build.',
      },
      {
        id: 'mod.lfoAmt',
        try: 'Set to 5 and flip OSC A PW to DIR',
        hear: 'The same LFO that fires the notes also moves the pulse width, so the tone changes within each blip.',
      },
      {
        id: 'aenv.sustain',
        try: 'Raise to 5',
        hear: 'The note now sounds all the time, with the pulses riding on top of it.',
      },
    ],
  },
  {
    id: 'radiophonic-drone',
    name: 'Radiophonic Drone',
    ref: 'A self-playing siren that rises, falls and shifts in tone, close to a BBC Radiophonic Workshop atmosphere',
    artist: 'DRONE and a second LFO',
    tags: ['drone', 'fx', 'patch'],
    level: 3,
    blurb: 'A self-playing siren that rises, falls and shifts in tone without a key held.',
    how: 'DRONE holds the gate open, so the synth sounds on its own. Oscillator B is dropped into LO FREQ and taken off the keyboard, which turns it into a very slow second LFO. Both B and the main LFO feed the DIRECT bus, and that one bus goes to Oscillator A’s pitch and to the filter, so pitch and tone drift together in a pattern that takes a long time to repeat. A cable from KYBD CV to LFO CV makes higher notes wobble faster.',
    bpm: 40,
    riff: [
      [0, 45, 7.5],
      [8, 40, 7.5],
    ],
    steps: [
      {
        title: 'Hold the gate open',
        module: 'mode',
        why: 'DRONE holds the gate open, so the synth sounds with no key held. The envelopes rise to their sustain levels and stay there, which makes the SUSTAIN knobs the level and brightness of the drone.',
        set: {
          'mode.drone': true,
          'mode.repeat': false,
          'aenv.attack': 6,
          'aenv.sustain': 8,
          'fenv.sustain': 5,
        },
        notes: {
          'mode.repeat': 'a steady, held gate. Keys now only choose the pitch.',
          'aenv.attack':
            'the drone fades in over about a quarter of a second rather than clicking on.',
          'aenv.sustain': 'how loud the drone is held.',
          'fenv.sustain':
            'where the filter envelope sits while the gate is held (the filter envelope amount is still 0 here).',
        },
        listen: 'the default saw starts sounding on its own. Switch Drone off to stop it.',
      },
      {
        title: 'One low saw',
        module: 'osc',
        why: 'One low saw is the sound. Oscillator B is about to become a modulator, so it is kept out of the mixer.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.sync': false,
          'mix.oscA': 8,
          'mix.oscB': 0,
        },
        notes: {
          'oscA.saw':
            'bright and buzzy, full of harmonics for the resonant filter to pick out later.',
          'oscA.octave': 'one below the default, a low drone register (octaves run 0 to 3).',
          'oscA.sync': 'A runs freely.',
          'mix.oscB': 'only Oscillator A is heard.',
        },
        listen:
          'the drone drops an octave and stays steady. It will not move until the next steps add modulation.',
      },
      {
        title: 'Turn Oscillator B into a slow LFO',
        module: 'osc',
        why: 'LO FREQ drops Oscillator B far below hearing, turning it into a second LFO (low-frequency oscillator) with three shapes. The Pro-1 lets you do this, at the cost of losing B as a sound. Triangle only: a smooth rise and fall.',
        set: {
          'oscB.lo': 'lo',
          'oscB.kbd': false,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '0',
          'oscB.freq': -4,
        },
        notes: {
          'oscB.lo': 'B now moves slowly instead of making a tone.',
          'oscB.kbd': 'B ignores the keys, so the slow sweep does not change speed with the note.',
          'oscB.octave':
            'in LO FREQ these set speed. Low octave and FREQUENCY well to the left gives two to three seconds per cycle.',
        },
        listen: 'nothing yet. B is silent in the mixer and not routed anywhere.',
      },
      {
        title: 'Feed both modulators into the DIRECT bus',
        module: 'mod',
        why: 'The modulation section sends three sources over two buses: DIRECT (always on) and WHEEL (only as you push the mod wheel). Both slow sources go on the DIRECT bus, and pitch and filter both listen to it.',
        set: {
          'mod.oscBAmt': 5,
          'mod.oscBRoute': 'direct',
          'mod.lfoAmt': 4,
          'mod.lfoRoute': 'direct',
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 2,
          'mod.toAFreq': 'direct',
          'mod.toFilter': 'direct',
        },
        notes: {
          'mod.oscBAmt': 'the slow sweep, bending pitch and moving the filter by a good amount.',
          'lfo.rate':
            'the triangle LFO, also routed DIRECT, adds a smaller movement on top, about one cycle every four seconds.',
          'mod.toFilter': 'both destinations get the same mix of the two sources.',
        },
        listen:
          'the drone starts rising and falling like a siren, in a pattern that takes a long time to repeat because the two speeds do not line up.',
      },
      {
        title: 'Resonant filter',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass. With resonance up it picks out a moving band of the saw, and because the cutoff is on the DIRECT bus that band drifts on its own.',
        set: {
          'filter.cutoff': 5,
          'filter.res': 6,
          'filter.env': 0,
          'filter.kbd': 3,
        },
        notes: {
          'filter.cutoff': 'the centre the modulation moves around, mid-dark.',
          'filter.res':
            'a strong peak at the cutoff. The drifting peak sounds like a second, vocal voice over the drone. Lower it and the drift is heard only as brightness.',
          'filter.env':
            'the filter envelope does nothing here; the modulation bus moves the cutoff.',
          'filter.kbd': 'higher notes open the filter a little.',
        },
        listen: 'a whistling, vowel-like band sweeping through the tone along with the pitch.',
      },
      {
        title: 'Patch KYBD CV into LFO CV',
        module: 'patch',
        why: 'A patch cable sends the keyboard pitch voltage into the LFO’s speed input. CV means control voltage: a voltage that sets another control. Cable KYBD CV → LFO CV: the keyboard voltage is added to the LFO FREQUENCY knob. Higher notes send a higher voltage, so the LFO runs faster; lower notes slow it down. Only the main LFO is affected: Oscillator B’s slow sweep has its keyboard switch off and keeps its own speed.',
        cables: [['j.kybdCv', 'j.lfoCv']],
        listen:
          'play keys an octave or two apart. On high notes the smaller movement quickens; on low ones it lazes.',
      },
    ],
    context: {
      'mode.drone': 'Keeps the sound going with no key held. Switch it off to stop the drone.',
      'oscB.lo': 'Drops Oscillator B below hearing so it works as an LFO.',
      'oscB.freq': 'In LO FREQ this is Oscillator B’s speed. Further left is slower.',
      'oscB.kbd': 'Off, so the slow sweep does not change speed with the note.',
      'mod.oscBAmt': 'How far the slow sweep bends the pitch and moves the filter.',
      'mod.lfoAmt': 'The smaller movement layered on the slow sweep.',
      'mod.toFilter':
        'Listens to the same DIRECT bus as OSC A FREQ, so tone and pitch move together.',
    },
    tweaks: [
      {
        id: 'oscB.freq',
        try: 'Turn slowly up to 0',
        hear: 'The slow siren speeds up until it becomes a flutter.',
      },
      {
        id: 'oscB.saw',
        try: 'Switch triangle off and saw on',
        hear: 'The pitch now ramps up and drops: an alarm rather than a siren.',
      },
      {
        id: 'oscA.sync',
        try: 'Switch SYNC on and bring OSC B back to NORMAL with KYBD on',
        hear: 'A different lesson, but worth hearing: the bus now sweeps a synced oscillator and the drone turns vocal.',
      },
      {
        id: 'filter.res',
        try: 'Raise to 9',
        hear: 'The filter starts to whistle on its own and the drone gains a second, sliding pitch.',
      },
    ],
  },
  {
    id: 'square-pop-lead',
    name: 'Tight Square Lead',
    ref: 'Depeche Mode’s "Just Can’t Get Enough" hook in outline: a bright, hollow square with clean, short notes',
    artist: 'Depeche Mode',
    tags: ['lead', 'synth-pop', '80s'],
    level: 1,
    blurb: 'Bright, hollow lead with a short, clean note shape for fast hook lines.',
    how: 'Two pulse waves and no sawtooth. Oscillator A is a square wave, and Oscillator B is a narrower pulse one octave higher, which adds a bright edge on top of the hollow square. The filter is mostly open, and a small, quick envelope puts a slight click on the front of each note. Short decay and release times on the volume envelope keep fast notes apart.',
    bpm: 126,
    riff: [
      [0, 72, 0.2],
      [0.5, 76, 0.2],
      [0.75, 79, 0.2],
      [1, 76, 0.4],
      [1.5, 72, 0.2],
      [2, 81, 0.2],
      [2.5, 79, 0.2],
      [2.75, 76, 0.2],
      [3, 74, 0.4],
      [3.5, 67, 0.4],
    ],
    steps: [
      {
        title: 'Two pulse waves, an octave apart',
        module: 'osc',
        why: 'Two pulse waves and no saw: a square for the hollow body and a narrower pulse an octave up for edge. This is the core of a clean, bright pop lead.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '2',
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 2.5,
          'oscB.octave': '3',
          'oscB.freq': 0.05,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscA.pulse':
            'a square wave with the saw off, hollow like a clarinet. Move it away from 5 and the lead gets thinner and more nasal.',
          'oscA.sync': 'normal lead register, running freely.',
          'oscB.pw': 'a narrow pulse, so B adds edge rather than body.',
          'oscB.octave':
            'an octave higher, a hair sharp, so the pair drift slowly against each other.',
          'oscB.lo': 'B plays at audio rate and follows the keys.',
        },
        listen: 'a hollow square. B is still at 0 in the mixer; the next step brings it in.',
      },
      {
        title: 'Square in front, octave behind',
        module: 'mixer',
        why: 'The mixer sets how loud each oscillator is going into the filter. The square carries the note; the octave-up pulse sits behind it.',
        set: {
          'mix.oscA': 8,
          'mix.oscB': 5,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscA': 'the square leads.',
          'mix.oscB':
            'enough to brighten the top edge. Past about 7 it starts to sound like two notes an octave apart rather than one bright one.',
          'mix.noise': 'no noise.',
        },
        listen:
          'bring OSC B up slowly from 0 on a held note and stop when the top brightens but before you hear a second pitch.',
      },
      {
        title: 'Filter mostly open',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass: it keeps lows and cuts highs. A lead like this wants its brightness, so the cutoff stays high.',
        set: {
          'filter.cutoff': 6.6,
          'filter.res': 1.5,
          'filter.kbd': 7,
        },
        notes: {
          'filter.cutoff':
            'most of the pulse waves’ brightness gets through. Lower it for a rounder, flute-like lead.',
          'filter.res': 'only a slight peak, keeping the tone clean.',
          'filter.kbd':
            'more than half tracking, so the top notes of the hook stay as bright as the bottom ones.',
        },
        listen: 'very little change from before, just the harshest fizz taken off.',
      },
      {
        title: 'A small click on the front',
        module: 'env',
        why: 'The filter envelope is an ADSR (attack, decay, sustain, release) that lifts the cutoff on each note. A small, quick one puts a slight click on the front of every note.',
        set: {
          'filter.env': 3,
          'fenv.attack': 0,
          'fenv.decay': 4,
          'fenv.sustain': 2,
          'fenv.release': 3,
        },
        notes: {
          'filter.env': 'the size of the click. More and the front becomes an obvious pluck.',
          'fenv.decay': 'instant, then gone in about 70 ms.',
          'fenv.release': 'held notes sit just above the resting cutoff; the tail is short.',
        },
        listen:
          'the first instant of each note is slightly brighter, which makes the start sound harder. Set ENVELOPE AMOUNT to 0 and compare.',
      },
      {
        title: 'Short, even volume shape',
        module: 'amp',
        why: 'The loudness envelope shapes volume. Short times keep the notes of a fast hook apart.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 4.8,
          'aenv.sustain': 6,
          'aenv.release': 3,
        },
        notes: {
          'aenv.attack': 'notes start at once.',
          'aenv.sustain': 'a small drop after the start, adding a little punch.',
          'aenv.release': 'notes stop almost as soon as the key comes up.',
        },
        listen:
          'a small gap of silence between the notes of the riff. Raise RELEASE and they start to blur.',
      },
      {
        title: 'Retrigger every note',
        module: 'mode',
        why: 'The MODE section decides how key presses fire the envelopes. In NORMAL, a new key pressed while another is held does not restart them, so overlapping notes lose their click.',
        set: {
          'mode.retrig': true,
        },
        notes: {
          'mode.retrig':
            'every key press restarts both envelopes, so a fast line played with overlapping fingers still gets a click on every note.',
        },
        listen:
          'play the hook legato. With RETRIG on every note has its front edge; switch it off and the overlapped notes slide in soft.',
      },
    ],
    context: {
      'oscA.pw':
        'At 5 this is a square wave, the hollow centre of the sound. Move it away from 5 and the lead gets thinner and more nasal.',
      'oscB.pw': 'A narrow pulse, so Oscillator B adds edge rather than body.',
      'oscB.octave':
        'One octave above Oscillator A. Set it to 2 and the lead loses its bright top.',
      'mix.oscB':
        'How much of the upper octave you hear. Past about 7 it starts to sound like two notes.',
      'filter.cutoff':
        'High, so most of the pulse waves’ brightness gets through. Lower it for a rounder, flute-like lead.',
      'filter.env': 'The size of the click at the front of each note.',
      'aenv.release': 'Short, so notes stop almost as soon as the key is released.',
      'mode.retrig': 'Gives every note its own attack, even when keys overlap.',
    },
    tweaks: [
      {
        id: 'oscA.pw',
        try: 'Turn slowly from 5 down to 1.5',
        hear: 'The hollow square thins out into a reedy, nasal tone.',
      },
      {
        id: 'mix.oscB',
        try: 'Compare 0 with 5',
        hear: 'At 0 the lead is plain and hollow. At 5 the upper octave adds a bright edge.',
      },
      {
        id: 'mod.lfoRoute',
        try: 'Flip LFO ROUTE to WHEEL, set LFO AMOUNT to 2, LFO FREQUENCY to 7 and OSC A FREQ to WH, then push the mod wheel',
        hear: 'Vibrato on Oscillator A that you bring in with the wheel. With the wheel down the sound is unchanged.',
      },
      {
        id: 'fenv.decay',
        try: 'Raise to 5.5',
        hear: 'The click at the front stretches into a slower "wow".',
      },
    ],
  },
  {
    id: 'octave-seq-bass',
    name: 'Octave-Jump Sequencer Bass',
    ref: 'Steady sixteenth-note synth bass jumping up an octave on some steps, as in New Order’s "Temptation"',
    artist: 'New Order',
    tags: ['seq', 'synth-pop', '80s'],
    level: 1,
    blurb: 'Steady sixteenth-note bass that jumps up an octave on some steps.',
    how: 'Two saws at the same low octave, slightly detuned, through a half-closed filter with a short envelope. The important setting is KEYBOARD AMOUNT on the filter: it is turned up so that the notes an octave higher open the filter further and jump out of the pattern. On the hardware you would record a line like this into the sequencer; here the riff player under the keyboard plays it.',
    bpm: 132,
    riff: [
      [0, 38, 0.2],
      [0.25, 38, 0.2],
      [0.5, 50, 0.2],
      [0.75, 38, 0.2],
      [1, 38, 0.2],
      [1.25, 50, 0.2],
      [1.5, 38, 0.2],
      [1.75, 50, 0.2],
      [2, 41, 0.2],
      [2.25, 41, 0.2],
      [2.5, 53, 0.2],
      [2.75, 41, 0.2],
      [3, 36, 0.2],
      [3.25, 36, 0.2],
      [3.5, 48, 0.2],
      [3.75, 43, 0.2],
    ],
    steps: [
      {
        title: 'Two saws at the same octave',
        module: 'osc',
        why: 'Two saws at the same low octave, slightly detuned, make a bass wider than one oscillator can.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': 0.12,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscA.saw':
            'a bright saw in the bass register (octaves run 0 to 3), in tune, with the pulse off.',
          'oscA.sync': 'the oscillators run freely.',
          'oscB.octave':
            'the same octave, tuned slightly sharp so the two beat against each other. At 0 the bass is narrower and its tone changes note to note as the saws line up differently.',
          'oscB.lo': 'B plays at audio rate and follows the keys.',
        },
        listen:
          'B is still at 0 in the mixer, so this is one saw an octave down. The width comes next.',
      },
      {
        title: 'Both up in the mixer',
        module: 'mixer',
        why: 'The mixer sets how loud each oscillator is going into the filter. Nearly equal levels give the strongest beating between the two saws.',
        set: {
          'mix.oscA': 8,
          'mix.oscB': 7,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscB': 'both saws almost level. Lower OSC B for a narrower, more focused bass.',
          'mix.noise': 'no noise.',
        },
        listen:
          'hold a low note and hear the slow swirl as the two saws drift in and out of phase.',
      },
      {
        title: 'Half-closed filter that follows the keys',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass. The important setting here is keyboard tracking: it makes the octave-up steps of the line open the filter further and jump out.',
        set: {
          'filter.cutoff': 3.8,
          'filter.res': 2.5,
          'filter.kbd': 8,
        },
        notes: {
          'filter.cutoff':
            'low enough to take the fizz off. This is the resting tone of each step; open it during a long run to build the line up.',
          'filter.res': 'a small peak, giving the low steps a little bite.',
          'filter.kbd':
            'a note one octave higher opens the filter most of an octave further. At 0 the high steps would sound duller than the low ones.',
        },
        listen: 'play a note and the one an octave above. The high one is clearly brighter.',
      },
      {
        title: 'A short pluck on each step',
        module: 'env',
        why: 'The filter envelope is an ADSR (attack, decay, sustain, release) that lifts the cutoff at the start of each note. A short one turns a run of equal notes into a rhythm.',
        set: {
          'filter.env': 4.5,
          'fenv.attack': 0,
          'fenv.decay': 4.3,
          'fenv.sustain': 1.5,
          'fenv.release': 3,
        },
        notes: {
          'filter.env': 'how bright the front of each step gets.',
          'fenv.decay':
            'instant, then closed in about 90 ms. Longer decay gives a slower, rounder pluck.',
          'fenv.sustain': 'held notes fall back close to the resting cutoff.',
          'fenv.release': 'short, so nothing lingers.',
        },
        listen:
          'each step starts bright and closes quickly. Sweep DECAY while the riff plays to hear the groove tighten and loosen.',
      },
      {
        title: 'Short notes, no overlap',
        module: 'amp',
        why: 'The loudness envelope shapes volume. A very short release keeps each sixteenth note separate.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 6,
          'aenv.release': 2.8,
        },
        notes: {
          'aenv.attack': 'each step hits at once.',
          'aenv.sustain': 'a small drop after the start, adding punch.',
          'aenv.release': 'each note stops before the next one starts.',
        },
        listen:
          'clean gaps between the steps. Raise RELEASE to 5 and the sixteenth notes blur into a drone.',
      },
    ],
    context: {
      'oscB.freq':
        'A small detune against Oscillator A. At 0 the bass is narrower and its tone changes from note to note as the two saws line up differently.',
      'filter.cutoff':
        'The resting tone of each step. Open it during a long run to build the line up.',
      'filter.kbd':
        'High, so the octave-up steps are clearly brighter than the low ones. At 0 they would sound duller instead.',
      'filter.env': 'How bright the front of each step gets.',
      'fenv.decay': 'The length of the bright part of each step.',
      'aenv.release':
        'Keeps the steps separate. Longer settings blur the sixteenth notes together.',
    },
    tweaks: [
      {
        id: 'filter.kbd',
        try: 'Compare 0 with 8',
        hear: 'At 0 the octave-up notes sink into the pattern. At 8 they jump out.',
      },
      {
        id: 'filter.cutoff',
        try: 'Open slowly from 3 to 6 while the riff loops',
        hear: 'The line goes from muted to bright and buzzy, the usual way to build a sequence over time.',
      },
      {
        id: 'oscB.octave',
        try: 'Set Oscillator B to octave 2',
        hear: 'Every step now carries its own octave, so the line sounds lighter and busier.',
      },
      {
        id: 'fenv.decay',
        try: 'Try 3.5, then 5.5',
        hear: 'Shorter gives a dry tick on each step; longer lets the steps run into each other.',
      },
    ],
  },
  {
    id: 'ebm-sync-bass',
    name: 'Hard Gated Sync Bass',
    ref: 'A hard, rasping sequencer bass that stops dead, the EBM drive of Front 242’s "Headhunter"',
    artist: 'Front 242 / Nitzer Ebb',
    tags: ['bass', 'ebm', '80s', 'patch'],
    level: 3,
    blurb: 'Hard, short sequencer bass with a rasping start and an abrupt stop.',
    how: 'Oscillator A is hard-synced to a low Oscillator B, and the filter envelope pushes A’s frequency up at the start of each note, so every note begins with a quick rasp of overtones. The hard edges come from a cable: GATE is patched into CUTOFF CV, so the filter is thrown open for exactly as long as the key is down and shuts the moment it is released. The note has a square filter shape instead of a fading one.',
    bpm: 122,
    riff: [
      [0, 36, 0.18],
      [0.25, 36, 0.18],
      [0.5, 48, 0.18],
      [0.75, 36, 0.18],
      [1, 36, 0.18],
      [1.25, 39, 0.18],
      [1.5, 36, 0.18],
      [1.75, 46, 0.18],
      [2, 36, 0.18],
      [2.25, 36, 0.18],
      [2.5, 48, 0.18],
      [2.75, 36, 0.18],
      [3, 43, 0.18],
      [3.25, 36, 0.18],
      [3.5, 41, 0.18],
      [3.75, 39, 0.18],
    ],
    steps: [
      {
        title: 'Sync Oscillator A to a low Oscillator B',
        module: 'osc',
        why: 'Hard sync forces Oscillator A to restart every time Oscillator B completes a cycle. On the Pro-1 A is the one reset, so B sets the pitch and A’s tuning becomes a tone control.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.sync': true,
          'oscA.octave': '2',
          'oscA.freq': 2,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': 0,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscA.sync': 'A is locked to B.',
          'oscB.octave':
            'A sits an octave and a bit above B. Synced, that offset is heard as a hard, vocal tone, not a second pitch. Higher gives a thinner, more nasal bass.',
          'oscA.octave': 'B sets the pitch in the bass register.',
          'oscB.lo': 'B plays at audio rate and follows the keys.',
        },
        listen: 'turn osc A FREQUENCY on a held note; the tone shifts but the note does not.',
      },
      {
        title: 'Add Oscillator B for weight',
        module: 'mixer',
        why: 'The mixer sets what reaches the filter. A synced oscillator can be thin in the low end, so B’s plain saw is brought in underneath.',
        set: {
          'mix.oscA': 8,
          'mix.oscB': 5.5,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscA': 'the synced oscillator carries the rasp.',
          'mix.oscB':
            'the plain low saw puts the fundamental back. Lower it and the bass gets thinner and harder.',
          'mix.noise': 'no noise.',
        },
        listen: 'turn OSC B down and up to hear the weight come and go under the rasp.',
      },
      {
        title: 'A quick sync sweep on every note',
        module: 'mod',
        why: 'The modulation section routes the filter envelope to A’s pitch on the DIRECT bus (always on). With sync on, that sweeps A’s tone at the start of each note: the “zap”. There is no separate modulation envelope, so the filter envelope, an ADSR, does this job.',
        set: {
          'mod.envAmt': 5.5,
          'mod.envRoute': 'direct',
          'mod.toAFreq': 'direct',
          'fenv.attack': 0,
          'fenv.decay': 4,
          'fenv.sustain': 0,
          'fenv.release': 3,
        },
        notes: {
          'mod.toAFreq': 'pushes A up by about seven semitones at the start of each note.',
          'fenv.decay':
            'the push is instant and falls back in well under a tenth of a second. Longer DECAY gives a longer zap.',
          'fenv.release': 'after the zap, A sits back at its own tuning.',
        },
        listen:
          'a short rasping “zap” at the front of each note. Switch Sync off to hear it as a plain pitch blip instead.',
      },
      {
        title: 'Turn the cutoff right down',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass. Its cutoff goes right down on purpose: a cable in the next step supplies the opening.',
        set: {
          'filter.cutoff': 1.6,
          'filter.res': 5.5,
          'filter.env': 2.5,
          'filter.kbd': 5,
        },
        notes: {
          'filter.cutoff': 'for now the bass is only a dull thump.',
          'filter.res':
            'a hard, nasal peak once the filter opens. Lower it for a plainer, rounder bass.',
          'filter.env':
            'a small filter movement on each note, timed by the same short envelope as the zap.',
          'filter.kbd': 'the cutoff follows the keys half way.',
        },
        listen: 'the bass goes almost dark, with only a little brightness on the attack.',
      },
      {
        title: 'Patch GATE into CUTOFF CV',
        module: 'patch',
        why: 'A patch cable from GATE to CUTOFF CV (control voltage) throws the filter open for exactly as long as the key is down, and shuts it the moment you let go. Cable GATE → CUTOFF CV: the gate voltage lifts the cutoff by a fixed five octaves, from about 60 Hz to about 2 kHz at middle C. There is no depth control on the jack, so the CUTOFF knob sets where those five octaves start. The note now has a square filter shape, on or off, instead of a fading one.',
        cables: [['j.gate', 'j.cutoffCv']],
        listen: 'how abruptly each note ends. Nudge CUTOFF up and the open position gets brighter.',
      },
      {
        title: 'Short volume shape',
        module: 'amp',
        why: 'The loudness envelope matches the filter slamming shut, so the note stops dead.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 7,
          'aenv.release': 2.2,
        },
        notes: {
          'aenv.attack': 'notes start at once.',
          'aenv.sustain': 'a slight drop after the zap, then a steady level.',
          'aenv.release': 'very short. The volume and the filter close together.',
        },
        listen:
          'hard, gated notes with clean silence between them. Raise RELEASE and you hear a dark tail after the filter has shut.',
      },
    ],
    context: {
      'oscA.sync':
        'Oscillator A restarts with every cycle of Oscillator B. Switch it off and the rasp turns into a plain falling pitch.',
      'oscA.freq':
        'With SYNC on this is a tone control. Higher settings give a thinner, more nasal bass.',
      'mod.envAmt':
        'How far the envelope pushes Oscillator A at the start of the note: the size of the "zap".',
      'fenv.decay': 'How long the "zap" lasts. It also times the small filter envelope movement.',
      'filter.cutoff':
        'Very low, because the GATE cable adds five octaves whenever a key is down. This knob sets how bright the open position is.',
      'filter.res': 'A hard, nasal peak at the cutoff. Lower it for a plainer, rounder bass.',
      'mix.oscB': 'The plain low saw under the synced oscillator.',
      'aenv.release': 'Very short, to match the filter slamming shut.',
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Move between 0.8 and 3 while the riff loops',
        hear: 'The open position of the gated filter moves from dull to bright. The five-octave jump stays the same size.',
      },
      {
        id: 'mod.oscBAmt',
        try: 'Raise OSC B AMOUNT to 5 (its ROUTE is already DIRECT)',
        hear: 'Oscillator B joins the filter envelope on the DIRECT bus and shakes Oscillator A’s frequency at audio rate. The tone gets rougher and more distorted.',
      },
      {
        id: 'fenv.decay',
        try: 'Lengthen to 5.5',
        hear: 'The "zap" becomes a slower tearing sweep that lasts the whole note.',
      },
      {
        id: 'oscA.freq',
        try: 'Sweep from 0 to 5',
        hear: 'The vowel-like tone of the synced oscillator shifts while the pitch stays where it is.',
      },
    ],
  },
  {
    id: 'dark-eighths-bass',
    name: 'Dark Eighth-Note Bass',
    ref: 'Low, steady eighths whose tone opens and closes by itself, like John Carpenter’s "Escape from New York" title',
    artist: 'John Carpenter',
    tags: ['bass', 'soundtrack', '80s'],
    level: 2,
    blurb: 'Low, steady eighth notes whose tone slowly opens and closes by itself.',
    how: 'A pulse wave and a saw an octave below it play even eighth notes through a dark filter. The notes themselves hardly change, so the interest comes from a very slow triangle LFO routed to the cutoff: over about four seconds the whole line gets brighter and then duller again. A small filter envelope gives each note just enough of a front edge to be heard as a pulse.',
    bpm: 104,
    riff: [
      [0, 40, 0.4],
      [0.5, 40, 0.4],
      [1, 40, 0.4],
      [1.5, 40, 0.4],
      [2, 40, 0.4],
      [2.5, 40, 0.4],
      [3, 43, 0.4],
      [3.5, 43, 0.4],
      [4, 40, 0.4],
      [4.5, 40, 0.4],
      [5, 40, 0.4],
      [5.5, 40, 0.4],
      [6, 38, 0.4],
      [6.5, 38, 0.4],
      [7, 35, 0.4],
      [7.5, 35, 0.4],
    ],
    steps: [
      {
        title: 'Pulse on top, saw an octave below',
        module: 'osc',
        why: 'A pulse on top and a saw an octave below give a low bass with both pitch definition and weight.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 4,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '0',
          'oscB.freq': 0.08,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscA.pw':
            'with the saw off, slightly narrower than a square (5), giving a slightly nasal, reedy colour.',
          'oscB.octave': 'bass register, in tune, running freely.',
          'oscB.saw': 'an octave below A, for weight. FREQUENCY +0.1 st tunes it a touch sharp.',
          'oscB.lo': 'B plays at audio rate and follows the keys.',
        },
        listen:
          'B is still silent in the mixer. Sweep PULSE WIDTH on a held note to hear the reedy colour change.',
      },
      {
        title: 'Mix',
        module: 'mixer',
        why: 'The mixer sets how loud each oscillator is going into the filter. Close to equal, with the pulse slightly ahead.',
        set: {
          'mix.oscA': 7,
          'mix.oscB': 6,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscA': 'the pulse gives the note its pitch.',
          'mix.oscB': 'the low saw gives it weight. Turn it down for a lighter bass.',
          'mix.noise': 'no noise.',
        },
        listen: 'the bass fills out an octave below.',
      },
      {
        title: 'Dark filter, small envelope',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass. It is set dark, and its ADSR envelope (attack, decay, sustain, release) is kept small: it only puts a soft front on each note.',
        set: {
          'filter.cutoff': 3.2,
          'filter.res': 3,
          'filter.env': 2.5,
          'filter.kbd': 4,
          'fenv.attack': 0,
          'fenv.decay': 4.8,
          'fenv.sustain': 2,
          'fenv.release': 3.2,
        },
        notes: {
          'filter.cutoff': 'dark. This is also the centre the slow LFO will sweep around.',
          'filter.res': 'a little peak, so the slow sweep is easier to hear later.',
          'filter.env': 'a small lift on each note.',
          'fenv.sustain': 'a soft front edge on each eighth note, not a pluck.',
          'fenv.release': 'short tail; slight key tracking.',
        },
        listen: 'low, round notes with just enough edge to hear each one as a pulse.',
      },
      {
        title: 'Slow LFO',
        module: 'lfo',
        why: 'The LFO (low-frequency oscillator) is a slow wave used to move other settings. It is set very slow here, to drift the tone over several bars.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 1.8,
        },
        notes: {
          'lfo.tri': 'a smooth rise and fall.',
          'lfo.rate':
            'one cycle takes a little over four seconds. It is not tied to the tempo, so the sweep lands differently on every bar.',
        },
        listen: 'nothing changes yet, because the LFO is not routed anywhere.',
      },
      {
        title: 'Route the LFO to the filter',
        module: 'mod',
        why: 'The modulation section sends the LFO over the DIRECT bus (always on, no mod wheel needed) to the filter cutoff.',
        set: {
          'mod.lfoAmt': 5.5,
          'mod.lfoRoute': 'direct',
          'mod.toFilter': 'direct',
        },
        notes: {
          'mod.lfoAmt': 'the cutoff drifts about an octave and a half either side of the knob.',
          'mod.lfoRoute': 'always on.',
          'mod.toFilter': 'the cutoff listens to the DIRECT bus.',
        },
        listen:
          'let the riff loop a few times and hear the whole line brighten and darken on its own. Lower CUTOFF and the dark half of the cycle almost disappears.',
      },
      {
        title: 'Even volume shape',
        module: 'amp',
        why: 'The loudness envelope shapes volume. An even shape keeps the eighth notes clearly separate without clipping them.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5.5,
          'aenv.sustain': 6,
          'aenv.release': 3.2,
        },
        notes: {
          'aenv.attack': 'each note starts at once.',
          'aenv.sustain': 'a gentle drop to a steady level.',
          'aenv.release': 'short, so the notes stay apart.',
        },
        listen:
          'steady, evenly spaced eighth notes, with the slow brightening and darkening riding on top.',
      },
    ],
    context: {
      'oscA.pw':
        'Slightly narrower than square, which gives the bass a slightly nasal, reedy colour.',
      'oscB.octave': 'An octave below Oscillator A, for weight.',
      'filter.cutoff':
        'The centre of the slow sweep. Lower it and the dark half of the cycle almost disappears.',
      'filter.res': 'A little resonance makes the slow sweep easier to hear.',
      'lfo.rate':
        'The speed of the slow brightening and darkening. It is not tied to the tempo, so the sweep falls differently on every bar.',
      'mod.lfoAmt': 'How far the cutoff drifts either side of the knob.',
      'mod.toFilter': 'Connects the DIRECT bus (carrying the LFO) to the cutoff.',
      'filter.env':
        'Small, so each note has a soft front edge and the LFO does most of the tone movement.',
    },
    tweaks: [
      {
        id: 'mod.lfoAmt',
        try: 'Compare 0 with 5.5',
        hear: 'At 0 the line is static. At 5.5 it slowly opens and closes.',
      },
      {
        id: 'lfo.rate',
        try: 'Raise to 4',
        hear: 'The sweep speeds up to a little under one cycle a second and starts to sound like a deliberate wobble.',
      },
      {
        id: 'mod.lfoRoute',
        try: 'Flip LFO ROUTE to WHEEL and FILTER to WH, then move the mod wheel',
        hear: 'The wheel now sets how deep the slow sweep is, so you can bring it in during a long passage.',
      },
      {
        id: 'filter.res',
        try: 'Raise to 6',
        hear: 'The sweep becomes a clear moving peak, more like a slow "wah".',
      },
    ],
  },
  {
    id: 'pitch-drop-blip',
    name: 'Pitch-Drop Blip',
    ref: 'The short, high, falling blip that punctuates Soft Cell’s "Tainted Love"',
    artist: 'Soft Cell',
    tags: ['perc', 'synth-pop', '80s'],
    level: 2,
    blurb: 'A very short, high blip whose pitch falls as it sounds.',
    how: 'The filter envelope is sent to Oscillator A’s pitch through the modulation matrix. Each note starts almost an octave sharp and falls to the played pitch in about 40 milliseconds, which is too fast to hear as a slide; the ear hears a percussive "bip" instead. The filter is left open with its own envelope amount at 0, so the envelope is only bending pitch. The volume envelope is just as short.',
    bpm: 144,
    riff: [
      [0, 72, 0.12],
      [0.75, 72, 0.12],
      [1.5, 72, 0.12],
      [2.5, 79, 0.12],
      [3, 72, 0.12],
    ],
    steps: [
      {
        title: 'One high square wave',
        module: 'osc',
        why: 'One high square wave is the whole sound. A square has a clear, hollow pitch, which suits a short blip.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '3',
          'oscA.freq': 0,
          'oscA.sync': false,
          'mix.oscA': 8,
          'mix.oscB': 0,
          'mix.noise': 0,
        },
        notes: {
          'oscA.pw':
            'with the saw off, a square wave. Away from 5 it would get thinner and more nasal.',
          'oscA.freq':
            'the highest octave setting (they run 0 to 3), in tune. This sets the register of the blip.',
          'oscA.sync': 'A runs freely.',
          'mix.noise': 'only Oscillator A reaches the filter.',
        },
        listen: 'a plain, high, organ-like tone that holds as long as the key does.',
      },
      {
        title: 'Send the filter envelope to pitch',
        module: 'mod',
        why: 'The modulation section sends sources to destinations over two buses: DIRECT (always on) and WHEEL (only as you push the mod wheel). Here the filter envelope goes to A’s pitch. The Pro-1 has no separate pitch envelope, so the filter envelope does the job.',
        set: {
          'mod.envAmt': 7,
          'mod.envRoute': 'direct',
          'mod.toAFreq': 'direct',
        },
        notes: {
          'mod.envAmt':
            'at the top of the envelope, Oscillator A is pushed up about 12 semitones. The scale is uneven: 5 is about 6 semitones, 10 is two octaves.',
          'mod.envRoute': 'always on.',
          'mod.toAFreq': 'A’s pitch listens to the DIRECT bus.',
        },
        listen:
          'hold a key. With the default envelope you hear a slow downward swoop that settles part way down while the key is held.',
      },
      {
        title: 'Make the drop very fast',
        module: 'env',
        why: 'The filter envelope is an ADSR (attack, decay, sustain, release). Its settings now shape the pitch drop, and making it very fast turns a swoop into a percussive blip.',
        set: {
          'fenv.attack': 0,
          'fenv.decay': 3.4,
          'fenv.sustain': 0,
          'fenv.release': 3,
        },
        notes: {
          'fenv.attack': 'the pitch starts at the top immediately.',
          'fenv.decay':
            'the drop takes about 40 ms, too quick to hear as a slide. Longer gives an audible “pyoo”.',
          'fenv.sustain': 'the pitch always comes to rest on the played note.',
          'fenv.release': 'short, so letting go does not bend anything.',
        },
        listen:
          'each note now starts with a “bip” rather than a swoop. Sweep DECAY from 3 to 6 to hear it turn from click to “pyoo”.',
      },
      {
        title: 'Keep the filter out of it',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass. It is kept out of the way, because the filter envelope is busy bending pitch and should not change the tone as well.',
        set: {
          'filter.cutoff': 8,
          'filter.res': 0,
          'filter.env': 0,
          'filter.kbd': 5,
        },
        notes: {
          'filter.cutoff': 'wide open, so the square’s brightness comes through.',
          'filter.res': 'no peak.',
          'filter.env': 'the envelope does not reach the filter at all.',
          'filter.kbd':
            'the cutoff follows the keys half way, which makes little difference this high.',
        },
        listen: 'the blip stays the same bright tone throughout; only its pitch moves.',
      },
      {
        title: 'Blip-length volume',
        module: 'amp',
        why: 'The loudness envelope sets the length of the blip. With no sustain, however long you hold the key you only get a short blip.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 4,
          'aenv.sustain': 0,
          'aenv.release': 3.2,
        },
        notes: {
          'aenv.attack': 'instant start, lined up with the pitch drop.',
          'aenv.decay': 'the blip lasts about 70 ms. Longer makes a ringing “pew”.',
          'aenv.sustain': 'the sound always dies away.',
          'aenv.release': 'a short tail if you let go early.',
        },
        listen:
          'a short, high “bip” on every key. Play a quick pattern and it sounds like a percussion part.',
      },
    ],
    context: {
      'mod.envAmt':
        'How far above the played note each blip starts. The scale is not even: 5 is about 6 semitones, 7 about 12, 10 is two octaves.',
      'mod.toAFreq':
        'Connects the DIRECT bus (carrying the filter envelope) to Oscillator A’s pitch.',
      'fenv.decay':
        'The speed of the pitch drop. Short is a click-like "bip"; longer is an audible "pyoo".',
      'fenv.sustain': 'At 0, so the pitch always comes to rest on the played note.',
      'filter.env': 'At 0. The filter envelope is being used as a pitch envelope here.',
      'aenv.decay': 'The length of the blip.',
      'oscA.octave': 'The register of the blip.',
    },
    tweaks: [
      {
        id: 'fenv.decay',
        try: 'Move slowly from 2.5 to 6',
        hear: 'From a dry click, through a "bip", to a falling "pyoo" like an arcade laser.',
      },
      {
        id: 'mod.envAmt',
        try: 'Compare 4 with 9',
        hear: 'A small drop sounds like a plucked note; a large one sounds like a drum-machine tom or zap.',
      },
      {
        id: 'aenv.decay',
        try: 'Lengthen to 5.5',
        hear: 'The blip gets a short ringing tail at the played pitch.',
      },
      {
        id: 'filter.res',
        try: 'Raise to 7 and lower CUTOFF to 6',
        hear: 'The filter rings briefly as the falling pitch passes through it, which adds a "chirp".',
      },
    ],
  },
  {
    id: 'acid-slide-line',
    name: 'Resonant Slide Line',
    ref: 'A squelchy line where some notes slide and some don’t, the acid of Josh Wink’s "Higher State of Consciousness"',
    artist: 'Josh Wink',
    tags: ['bass', 'acid', '90s'],
    level: 2,
    blurb: 'Squelchy one-oscillator line where some notes slide into the next and others do not.',
    how: 'Lines like this are normally made on a Roland TB-303; this is the Pro-1’s version. One saw goes through a filter with high resonance and a short envelope, so every new note gets a squelch. Glide is set to AUTO, which only slides when a new key is pressed while the last one is still down. In the riff some notes overlap and some do not: the overlapping ones slide and share one envelope, and the separate ones jump and get a fresh squelch.',
    bpm: 126,
    riff: [
      [0, 36, 0.2],
      [0.25, 36, 0.2],
      [0.5, 48, 0.35],
      [0.75, 39, 0.2],
      [1, 36, 0.2],
      [1.25, 36, 0.35],
      [1.5, 43, 0.2],
      [1.75, 36, 0.2],
      [2, 36, 0.2],
      [2.25, 48, 0.2],
      [2.5, 46, 0.35],
      [2.75, 48, 0.2],
      [3, 36, 0.2],
      [3.25, 39, 0.35],
      [3.5, 41, 0.2],
      [3.75, 36, 0.2],
    ],
    steps: [
      {
        title: 'One saw',
        module: 'osc',
        why: 'One saw leaves room for the filter to be the main feature. Lines like this are usually made on a Roland TB-303; this is the Pro-1’s version.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscA.sync': false,
          'mix.oscA': 8,
          'mix.oscB': 0,
          'mix.noise': 0,
        },
        notes: {
          'oscA.saw': 'every harmonic, so the resonant filter has plenty to pick out.',
          'oscA.freq': 'a bass octave (octaves run 0 to 3), in tune.',
          'oscA.sync': 'A runs freely.',
          'mix.noise': 'only Oscillator A reaches the filter.',
        },
        listen: 'a plain, bright, low saw.',
      },
      {
        title: 'Low cutoff, high resonance',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass. Low cutoff and very high resonance mean any movement of the cutoff is heard as a sharp, vocal peak sweeping through the saw.',
        set: {
          'filter.cutoff': 3,
          'filter.res': 8.3,
          'filter.kbd': 4,
        },
        notes: {
          'filter.cutoff':
            'where each squelch will end up. Sweeping this slowly by hand over a long time is the main performance move in this style.',
          'filter.res':
            'just short of the point, around 9.2, where the filter starts to whistle by itself. Lower it and the squelch gets milder.',
          'filter.kbd': 'the cutoff follows the keys a little, so high notes do not go dull.',
        },
        listen:
          'turn CUTOFF slowly by hand on a held note and hear the peak sing through the harmonics.',
      },
      {
        title: 'Short envelope for the squelch',
        module: 'env',
        why: 'The filter envelope is an ADSR (attack, decay, sustain, release) that lifts the cutoff on each note and drops it again. With the resonance high, that sweep is heard as a squelch.',
        set: {
          'filter.env': 5,
          'fenv.attack': 0,
          'fenv.decay': 4.8,
          'fenv.sustain': 1,
          'fenv.release': 3,
        },
        notes: {
          'filter.env':
            'lifts the cutoff by about four octaves. This is the height of the squelch.',
          'fenv.decay':
            'up instantly, then down in roughly 150 ms. DECAY is the length of the squelch.',
          'fenv.release': 'held notes fall back almost to the resting cutoff.',
        },
        listen:
          'a “wow” on each separately played note. Sweep DECAY while the riff plays to stretch it.',
      },
      {
        title: 'Plain volume shape',
        module: 'amp',
        why: 'The loudness envelope gives a plain shape, and the trigger mode is left so slid notes will not restart the envelopes.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 8,
          'aenv.release': 2.6,
          'mode.retrig': false,
        },
        notes: {
          'aenv.sustain': 'instant start, nearly full held level.',
          'aenv.release': 'very short, so separate notes stay separate.',
          'mode.retrig':
            'a note played while another is still held changes pitch but does not restart either envelope. That is what lets slid notes skip the squelch.',
        },
        listen:
          'play two notes overlapping. The second changes pitch without a new “wow”. Switch RETRIG on and every note squelches.',
      },
      {
        title: 'AUTO glide',
        module: 'glide',
        why: 'Glide makes the pitch slide between notes. AUTO is the Pro-1’s name for legato (fingered) glide: it only slides when a new key is pressed while the last one is still down.',
        set: {
          'glide.rate': 2.6,
          'glide.mode': 'auto',
        },
        notes: {
          'glide.rate': 'how long a slide takes. Higher makes slower, more obvious swoops.',
          'glide.mode': 'only overlapping notes slide. In NORMAL every note would slide.',
        },
        listen:
          'in the riff, where two notes overlap the pitch slides and there is no new squelch; where they do not, the pitch jumps and the filter fires again. That mix of slides and fresh hits is the groove of the style.',
      },
    ],
    context: {
      'filter.res':
        'High, so the envelope sweep is heard as a squelch. Above about 9.2 the filter starts to whistle by itself.',
      'filter.cutoff':
        'Where each squelch ends up. Sweeping this slowly by hand over a long time is the main performance move in this style.',
      'filter.env': 'The height of the squelch.',
      'fenv.decay': 'The length of the squelch.',
      'glide.mode':
        'AUTO: only overlapping (legato) notes slide. In NORMAL every note would slide.',
      'glide.rate': 'How long a slide takes.',
      'mode.retrig':
        'At NORMAL, so slid notes share the envelope of the note before. Switch to RETRIG and slid notes squelch too.',
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Sweep slowly between 2 and 6 while the riff loops',
        hear: 'The line goes from a muffled bubble to a bright scream and back.',
      },
      {
        id: 'glide.mode',
        try: 'Flip to NORMAL',
        hear: 'Every note now slides, and the contrast between slid and jumped notes is lost.',
      },
      {
        id: 'fenv.decay',
        try: 'Move between 3.5 and 6',
        hear: 'Short is a tight "blip"; long lets the squelch cover the whole note.',
      },
      {
        id: 'oscA.pulse',
        try: 'Switch saw off and pulse on',
        hear: 'The square wave gives a hollower, more rubbery version of the same line.',
      },
    ],
  },
  {
    id: 'reese-bass',
    name: 'Detuned Reese Bass',
    ref: 'Two detuned saws churning slowly against each other: the Reese bass behind Renegade’s "Terrorist"',
    artist: '90s drum & bass',
    tags: ['bass', 'drum & bass', '90s'],
    level: 1,
    blurb: 'Dark, sustained bass that slowly churns as two detuned saws beat against each other.',
    how: 'Two saws at the same octave are detuned by about a third of a semitone. Their harmonics drift in and out of step, so some cancel and then return, and this is heard as a slow phasing movement. A low filter removes the bright buzz and leaves the movement in the low-mids. A very slow LFO on the cutoff adds a second, slower movement on top.',
    bpm: 170,
    riff: [
      [0, 41, 3.6],
      [4, 41, 1.4],
      [5.5, 44, 0.45],
      [6, 39, 1.9],
    ],
    steps: [
      {
        title: 'Two saws, deliberately out of tune',
        module: 'osc',
        why: 'Two saws at the same octave, deliberately out of tune, are the whole trick. Their harmonics drift in and out of step, so some cancel and return, which is heard as a slow churning. Sawtooth on for both, other waves off: two bright saws.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': 0.22,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscB.octave': 'a bass octave (octaves run 0 to 3).',
          'oscB.freq':
            'about 30 cents sharp. This one knob sets the speed of the churning: closer to 0 is slower, further away is faster and more out of tune.',
          'oscA.sync': 'both run freely at audio rate and follow the keys.',
        },
        listen: 'B is still at 0 in the mixer, so the churn comes in at the next step.',
      },
      {
        title: 'Equal levels',
        module: 'mixer',
        why: 'The mixer sets how loud each oscillator is going into the filter. The cancelling between the saws is deepest when both are equally loud.',
        set: {
          'mix.oscA': 8,
          'mix.oscB': 8,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscB': 'equal levels. Pull OSC B down and the movement gets shallower.',
          'mix.noise': 'no noise.',
        },
        listen:
          'hold a low note and hear the tone churn about once a second, hollowing out and filling back in.',
      },
      {
        title: 'Low, plain filter',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass. A low, plain setting removes the bright buzz and leaves the movement in the low-mids.',
        set: {
          'filter.cutoff': 3.8,
          'filter.res': 1.5,
          'filter.env': 0,
          'filter.kbd': 3,
        },
        notes: {
          'filter.cutoff':
            'keeps only the dark part of the sound. Open it and the bass becomes a buzzing, hoover-like tone.',
          'filter.res': 'hardly any peak.',
          'filter.env': 'no filter envelope, so the tone does not pluck.',
          'filter.kbd': 'higher notes open the filter a little.',
        },
        listen: 'a dark, rolling bass where the churning is now the main feature.',
      },
      {
        title: 'Sustained volume shape',
        module: 'amp',
        why: 'The loudness envelope is an ADSR (attack, decay, sustain, release). A sustained shape lets long notes hold steady and join up.',
        set: {
          'aenv.attack': 2.5,
          'aenv.decay': 5,
          'aenv.sustain': 10,
          'aenv.release': 4.5,
        },
        notes: {
          'aenv.attack': 'slightly softened, taking the click off the front.',
          'aenv.sustain': 'full level for as long as the key is held.',
          'aenv.release': 'a medium tail, so notes join rather than stop dead.',
        },
        listen: 'long notes staying at one level with the churning carrying on underneath.',
      },
      {
        title: 'A very slow drift on the cutoff',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator) is a slow wave. Sent through the modulation section on the DIRECT bus (always on) to the filter, it adds a second, slower movement on top of the beating.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 2.4,
          'mod.lfoAmt': 3,
          'mod.lfoRoute': 'direct',
          'mod.toFilter': 'direct',
        },
        notes: {
          'lfo.rate': 'a smooth cycle about every three seconds.',
          'mod.lfoAmt': 'a small amount, moving the cutoff less than half an octave.',
          'mod.toFilter': 'the cutoff listens to the DIRECT bus.',
        },
        listen:
          'a slow brightening and darkening on held notes, so the bass never sits still. Set AMOUNT LFO to 0 to compare.',
      },
      {
        title: 'A little glide',
        module: 'glide',
        why: 'Glide makes the pitch slide between notes. A short slide makes the pitch changes lean into each other.',
        set: {
          'glide.rate': 2,
          'glide.mode': 'normal',
        },
        notes: {
          'glide.rate': 'a quick slide, just over a tenth of a second.',
          'glide.mode': 'slides between every pair of notes, overlapping or not.',
        },
        listen:
          'a small swoop into each new note of the line. Turn RATE up for an obvious slide, or to 0 to hear the notes jump.',
      },
    ],
    context: {
      'oscB.freq':
        'The detune. This one knob sets the speed of the churning: closer to 0 is slower, further away is faster and more out of tune.',
      'mix.oscB': 'Equal to Oscillator A so the cancelling is as deep as possible.',
      'filter.cutoff':
        'Low, to keep only the dark part of the sound. Open it and the bass becomes a buzzing, hoover-like tone.',
      'mod.lfoAmt': 'A small, slow cutoff drift on top of the beating.',
      'lfo.rate': 'The speed of that drift.',
      'aenv.sustain': 'Full, so held notes stay at one level.',
      'glide.rate': 'The short slide between notes.',
    },
    tweaks: [
      {
        id: 'oscB.freq',
        try: 'Move slowly from 0.05 to 0.6',
        hear: 'The churn goes from a slow sweep to a fast, seasick wobble.',
      },
      {
        id: 'filter.cutoff',
        try: 'Open to 5.5',
        hear: 'The bright buzz of the saws comes back and the bass gets much more aggressive.',
      },
      {
        id: 'mix.oscB',
        try: 'Turn down to 0, then back to 8',
        hear: 'With one saw the movement stops completely. It only exists between the two oscillators.',
      },
      {
        id: 'oscB.octave',
        try: 'Drop Oscillator B to octave 0',
        hear: 'A sub-octave version: heavier, with the same beat.',
      },
    ],
  },
  {
    id: 'fm-metal-clank',
    name: 'FM Metal Clank',
    ref: 'A short clang full of out-of-tune overtones, like the struck metal that 1980s industrial pop sampled',
    artist: 'Industrial metal percussion',
    tags: ['perc', 'industrial', '80s'],
    level: 3,
    blurb: 'Short, clanging hit with the out-of-tune overtones of struck metal.',
    how: 'Oscillator B is taken off the keyboard, set to a fixed pitch that has nothing to do with the keys, and kept out of the mixer. Through the modulation matrix it shakes Oscillator A’s pitch hundreds of times a second. That is too fast to hear as vibrato; it adds a dense set of extra overtones that do not line up with the note, which is the character of struck metal. Short envelopes turn it into a hit. Because Oscillator B stays at one pitch, every key gives a different clank.',
    bpm: 110,
    riff: [
      [0, 48, 0.1],
      [1, 55, 0.1],
      [1.5, 48, 0.1],
      [2.5, 60, 0.1],
      [3, 43, 0.1],
      [3.5, 55, 0.1],
    ],
    steps: [
      {
        title: 'Listen to Oscillator A only',
        module: 'mixer',
        why: 'The mixer sets what reaches the filter. Oscillator B is going to be a modulator, not a sound source, so it stays out of the mixer.',
        set: {
          'mix.oscA': 8,
          'mix.oscB': 0,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscA': 'the only oscillator you hear.',
          'mix.oscB': 'B will only be heard through what it does to A.',
          'mix.noise': 'no noise.',
        },
        listen: 'a plain saw for now, the default Oscillator A.',
      },
      {
        title: 'Square wave carrier, fixed modulator',
        module: 'osc',
        why: 'Oscillator A is the carrier, the tone you hear. Oscillator B is set up as the modulator: fixed at one pitch so it has no simple relation to the notes you play.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '3',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': 4.1,
          'oscB.lo': 'normal',
          'oscB.kbd': false,
        },
        notes: {
          'oscA.octave': 'a high square wave in tune (octaves run 0 to 3), saw off.',
          'oscA.sync': 'A runs freely.',
          'oscB.tri': 'the smoothest modulator shape, giving the most bell-like result.',
          'oscB.freq':
            'the modulator’s pitch. Low settings pack the extra overtones close for a dense clang; higher ones spread them for a thinner, glassier hit.',
          'oscB.kbd': 'B stays at one audio-rate pitch whatever you play.',
        },
        listen: 'a high square. B is silent, so nothing else changes yet.',
      },
      {
        title: 'Route Oscillator B to Oscillator A’s pitch',
        module: 'mod',
        why: 'This is FM (frequency modulation): B shakes A’s pitch hundreds of times a second through the modulation section’s DIRECT bus (always on). That is too fast to hear as vibrato; it adds dense overtones that do not line up with the note, the character of struck metal.',
        set: {
          'mod.oscBAmt': 9,
          'mod.oscBRoute': 'direct',
          'mod.toAFreq': 'direct',
        },
        notes: {
          'mod.oscBAmt':
            'A is swung about 19 semitones either side of its pitch. Low amounts give a bell; high amounts give noisy clang.',
          'mod.oscBRoute': 'always on.',
          'mod.toAFreq': 'A’s pitch listens to the DIRECT bus.',
        },
        listen:
          'the clean square turns into a harsh clang. Play different keys: because B stays put, each key gives a different clank. Nudge osc B FREQUENCY as a tone control.',
      },
      {
        title: 'Bright start, quick fade in tone',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass with an ADSR envelope (attack, decay, sustain, release). A short envelope from a fairly high cutoff makes the hit start with all its overtones and dull quickly, as a struck object does.',
        set: {
          'filter.cutoff': 6.2,
          'filter.res': 2,
          'filter.env': 4,
          'filter.kbd': 5,
          'fenv.attack': 0,
          'fenv.decay': 4.4,
          'fenv.sustain': 0,
          'fenv.release': 4.2,
        },
        notes: {
          'filter.res': 'a mid-bright resting tone with a slight peak.',
          'filter.env': 'opens the filter well above that on each hit.',
          'fenv.sustain': 'bright for about a tenth of a second, then closed back down.',
          'fenv.release': 'a short fall after you let go; half key tracking.',
        },
        listen: 'a bright “clang” at the front of each note that quickly turns duller.',
      },
      {
        title: 'Hit-shaped volume',
        module: 'amp',
        why: 'The loudness envelope turns the clang into a hit. With no sustain, the sound always dies away however long you hold the key.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 4.8,
          'aenv.sustain': 0,
          'aenv.release': 4.6,
        },
        notes: {
          'aenv.attack': 'instant, like a strike.',
          'aenv.sustain': 'the length of the hit. Longer DECAY makes a ringing bell.',
          'aenv.release':
            'a little longer than the decay, so a short tap on the key still rings for a moment.',
        },
        listen:
          'short metallic hits. Play a pattern across several keys and each one clanks differently.',
      },
    ],
    context: {
      'mix.oscB': 'At 0. Oscillator B is only heard through what it does to Oscillator A.',
      'oscB.kbd':
        'Off, so the modulator stays at one pitch. The relation between the two oscillators changes with every key, and so does the clank.',
      'oscB.freq':
        'Tunes the modulator. Small moves change which overtones appear, so treat it as a tone control.',
      'oscB.octave':
        'The rough pitch of the modulator. Low settings pack the extra overtones close together for a dense clang; higher settings spread them out and the hit sounds thinner and glassier.',
      'oscB.tri':
        'The triangle is the smoothest modulator shape and gives the most bell-like result.',
      'mod.oscBAmt':
        'How far Oscillator A is swung. Low amounts give a bell; high amounts give noise-like clang.',
      'mod.toAFreq': 'Connects the DIRECT bus (carrying Oscillator B) to Oscillator A’s pitch.',
      'aenv.decay': 'The length of the hit.',
    },
    tweaks: [
      {
        id: 'mod.oscBAmt',
        try: 'Move slowly from 3 to 10',
        hear: 'From a slightly sour bell, through struck pipe, to a burst of pitched noise.',
      },
      {
        id: 'oscB.freq',
        try: 'Sweep from −5 to 5 while tapping one key',
        hear: 'The overtones rearrange themselves at every position. Some positions sound almost in tune, most do not.',
      },
      {
        id: 'oscB.kbd',
        try: 'Switch KYBD on',
        hear: 'The modulator now follows the keys, so every note has the same tone and the sound becomes a playable bell.',
      },
      {
        id: 'aenv.decay',
        try: 'Lengthen to 6.5 with RELEASE at 6',
        hear: 'The clank becomes a long ringing gong.',
      },
    ],
  },
  {
    id: 'electro-tom',
    name: 'Electronic Tom',
    ref: 'A falling "doooh" tom with a burst of noise up front, the Simmons SDS-V fill of 1980s pop',
    artist: 'Simmons-style drums',
    tags: ['perc', 'pop', '80s'],
    level: 2,
    blurb: 'Falling "doooh" tom with a short burst of noise at the front.',
    how: 'Oscillator B is used as the drum because it has a triangle wave, which is close to the plain tone of a drum shell; Oscillator A only has saw and pulse. The filter envelope is routed to Oscillator B’s pitch, so each hit starts about eight semitones high and falls. A little noise goes through the filter, and the same envelope closes the filter fast, so the noise is only heard as a "tch" at the start of the hit.',
    bpm: 116,
    riff: [
      [0, 64, 0.2],
      [0.25, 64, 0.2],
      [0.5, 60, 0.2],
      [0.75, 60, 0.2],
      [1, 55, 0.2],
      [1.5, 55, 0.2],
      [2, 50, 0.4],
      [3, 50, 0.2],
      [3.5, 55, 0.2],
    ],
    steps: [
      {
        title: 'Oscillator B’s triangle as the drum',
        module: 'osc',
        why: 'Oscillator B is used as the drum because it has a triangle wave, which is close to the plain tone of a drum shell. Oscillator A has only saw and pulse, so it is muted.',
        set: {
          'mix.oscA': 0,
          'mix.oscB': 9,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': 0,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'mix.oscB': 'the mixer levels. Only B reaches the filter.',
          'oscB.tri': 'saw and pulse off, leaving a soft, plain tone with very few overtones.',
          'oscB.octave': 'a low, tom-like register (octaves run 0 to 3), in tune.',
          'oscB.lo':
            'B plays at audio rate and follows the keys, so different keys give different tom pitches.',
        },
        listen: 'a soft, round tone like a flute played low.',
      },
      {
        title: 'Envelope to Oscillator B’s pitch',
        module: 'mod',
        why: 'The modulation section sends sources to destinations over two buses: DIRECT (always on) and WHEEL (mod wheel only). Here the filter envelope goes to B’s pitch, so each hit starts high and falls.',
        set: {
          'mod.envAmt': 6,
          'mod.envRoute': 'direct',
          'mod.toBFreq': 'direct',
        },
        notes: {
          'mod.envAmt':
            'the envelope pushes B up about eight semitones at the start of each hit. About 6 sounds like a tom; higher is a disco “pew”.',
          'mod.envRoute': 'always on.',
          'mod.toBFreq': 'B’s pitch listens to the DIRECT bus.',
        },
        listen:
          'each note starts high and swoops down, settling above the played pitch while you hold it.',
      },
      {
        title: 'Set the speed of the fall',
        module: 'env',
        why: 'The filter envelope is an ADSR (attack, decay, sustain, release). It now sets the speed of the pitch fall, and later how fast the filter shuts on the noise.',
        set: {
          'fenv.attack': 0,
          'fenv.decay': 5,
          'fenv.sustain': 0,
          'fenv.release': 4.6,
        },
        notes: {
          'fenv.attack': 'the pitch starts at the top immediately.',
          'fenv.decay': 'the fall takes about a sixth of a second.',
          'fenv.sustain': 'the pitch always ends on the played note.',
          'fenv.release':
            'nearly as long as the decay, so the pitch keeps falling after a short tap on the key.',
        },
        listen: '“doooh” rather than “dip”. Shorten DECAY and it turns into a clicky blip.',
      },
      {
        title: 'Add a little noise',
        module: 'mixer',
        why: 'White noise is added to the mixer. It stands in for the stick hitting the drum head.',
        set: {
          'mix.noise': 4,
        },
        notes: {
          'mix.noise': 'a moderate level of hiss. Too much and the tom turns into a snare.',
        },
        listen:
          'for now the hiss runs all through the note. The next step shuts it off after the start.',
      },
      {
        title: 'Let the filter hide the noise after the start',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass. A low cutoff with a large envelope amount means it opens wide at the start of each hit and closes a moment later, so the noise is only a “tch” at the front.',
        set: {
          'filter.cutoff': 4,
          'filter.res': 1,
          'filter.env': 6,
          'filter.kbd': 3,
        },
        notes: {
          'filter.cutoff':
            'low enough to hide the noise once the envelope has fallen, while letting the triangle through.',
          'filter.res': 'no real peak.',
          'filter.env':
            'the filter opens wide on each hit, letting the noise through for a moment.',
          'filter.kbd': 'higher toms open the filter a little more.',
        },
        listen: 'a short “tch” at the front, then just the falling tone.',
      },
      {
        title: 'Drum-shaped volume',
        module: 'amp',
        why: 'The loudness envelope gives the drum its shape: an instant hit that dies away, with no sustain.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5.4,
          'aenv.sustain': 0,
          'aenv.release': 5,
        },
        notes: {
          'aenv.attack': 'instant, like a stick strike.',
          'aenv.sustain':
            'the drum fades over about a quarter of a second, however long you hold the key. Longer DECAY gives a bigger, boomier tom.',
          'aenv.release': 'long enough for the drum to ring after a short tap.',
        },
        listen: 'play a fill down three or four keys and hear a run of falling toms.',
      },
    ],
    context: {
      'oscB.tri':
        'The triangle is the nearest shape on this synth to the plain tone of a drum shell.',
      'mix.oscA': 'At 0. Oscillator A has no triangle, so it is not used.',
      'mod.envAmt':
        'The size of the pitch drop. About 6 sounds like a tom; higher sounds like a disco "pew".',
      'mod.toBFreq':
        'Connects the DIRECT bus (carrying the filter envelope) to Oscillator B’s pitch.',
      'fenv.decay':
        'One envelope does two jobs here: the speed of the pitch fall and how fast the filter shuts on the noise.',
      'mix.noise': 'The "tch" of the stick. Too much and the tom turns into a snare.',
      'filter.env':
        'Opens the filter at the start of the hit so the noise gets through for a moment.',
      'aenv.decay': 'The length of the drum.',
    },
    tweaks: [
      {
        id: 'mod.envAmt',
        try: 'Compare 3 with 8.5',
        hear: 'A small drop is a tuned, natural-sounding tom. A large drop is the exaggerated "pew" of disco drum pads.',
      },
      {
        id: 'mix.noise',
        try: 'Raise to 8 and set CUTOFF to 6',
        hear: 'The noise takes over and the hit becomes a synthetic snare.',
      },
      {
        id: 'fenv.decay',
        try: 'Shorten to 3.8',
        hear: 'The fall is too quick to follow and the tom becomes a tight, knocking sound.',
      },
      {
        id: 'oscB.octave',
        try: 'Set to 0',
        hear: 'An octave lower: a floor tom, or a kick drum if you also shorten the amplifier DECAY.',
      },
    ],
  },
  {
    id: 'noise-riser',
    name: 'Filtered Noise Riser',
    ref: 'Noise climbing from a low rumble to a bright hiss over three seconds, as 1990s trance built up',
    artist: '90s trance',
    tags: ['fx', 'trance', '90s'],
    level: 1,
    blurb:
      'A rush of noise that climbs from a low rumble to a bright hiss over about three seconds.',
    how: 'No oscillators at all: only the noise generator goes into the filter. Noise has no pitch of its own, but a resonant filter gives it one, because the resonance boosts a narrow band at the cutoff. A filter envelope with a three-second attack then drags that band upwards by nearly seven octaves. Hold one key for the length of the build.',
    bpm: 138,
    riff: [[0, 60, 7.6]],
    steps: [
      {
        title: 'Noise only',
        module: 'mixer',
        why: 'No oscillators at all: only the noise generator goes into the filter. Noise has no pitch of its own, which makes it the raw material for a riser.',
        set: {
          'mix.oscA': 0,
          'mix.oscB': 0,
          'mix.noise': 9,
        },
        notes: {
          'mix.oscB': 'both oscillators out of the mixer.',
          'mix.noise': 'white noise near full level. It is the only sound source in this patch.',
        },
        listen: 'plain hiss, sounding much the same on every key.',
      },
      {
        title: 'Low, resonant filter',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass. A resonant filter gives noise a pitch of sorts, because the resonance boosts a narrow band at the cutoff.',
        set: {
          'filter.cutoff': 2.4,
          'filter.res': 7,
          'filter.kbd': 0,
        },
        notes: {
          'filter.cutoff': 'the rise starts down here, as a low rumble.',
          'filter.res':
            'a strong peak, giving the rumble a windy, half-pitched tone. At 0 the riser would be a plain “shhh” getting brighter.',
          'filter.kbd': 'the cutoff ignores the keys, so every key gives the same riser.',
        },
        listen:
          'the hiss turns into a low rumble with a whistling band in it. Turn CUTOFF by hand to hear the band move.',
      },
      {
        title: 'A three-second rise',
        module: 'env',
        why: 'The filter envelope is an ADSR (attack, decay, sustain, release). A very long attack drags the resonant band upwards while you hold the key.',
        set: {
          'filter.env': 8.5,
          'fenv.attack': 9,
          'fenv.decay': 5,
          'fenv.sustain': 10,
          'fenv.release': 3,
        },
        notes: {
          'filter.env':
            'how far the rise goes, nearly seven octaves from the rumble to the top of the hearing range.',
          'fenv.attack':
            'the length of the rise. Match it to the build: 10 is about six and a half seconds.',
          'fenv.sustain':
            'the filter stays open at the top once it arrives, instead of falling back. DECAY 5 (170 ms) therefore does nothing here.',
          'fenv.release': 'the filter shuts quickly when you let go.',
        },
        listen: 'hold one key for three seconds and hear the whistle climb to a bright hiss.',
      },
      {
        title: 'Fade in, stop sharply',
        module: 'amp',
        why: 'The loudness envelope fades the noise in and gives a sharp stop at the end of the build.',
        set: {
          'aenv.attack': 6.5,
          'aenv.decay': 5,
          'aenv.sustain': 10,
          'aenv.release': 2.5,
        },
        notes: {
          'aenv.attack': 'a slowish fade-in hides the start of the noise.',
          'aenv.sustain': 'full level for as long as the key is held.',
          'aenv.release':
            'a clean cut when you let go, which is where the track would come back in.',
        },
        listen: 'a smooth swell into the rise, then silence the instant you lift your finger.',
      },
    ],
    context: {
      'mix.noise': 'The only sound source in this patch.',
      'filter.cutoff': 'Where the rise starts from.',
      'filter.res':
        'Gives the noise a whistling, pitched band. At 0 the riser is a plain "shhh" getting brighter.',
      'filter.env': 'How far the rise goes: 8.5 is nearly seven octaves.',
      'fenv.attack':
        'The length of the rise. Match it to the length of the build: 9 is about three seconds, 10 about six and a half.',
      'fenv.sustain': 'At 10, so the filter stays open at the top instead of falling back.',
      'filter.kbd': 'At 0, so the riser is the same whichever key you hold.',
      'aenv.release': 'Short, for a sharp stop at the end of the build.',
    },
    tweaks: [
      {
        id: 'filter.res',
        try: 'Raise to 9',
        hear: 'The band narrows into a rising whistle riding on the noise.',
      },
      {
        id: 'fenv.attack',
        try: 'Try 8, then 10',
        hear: 'A one-second sweep for a short fill, or a six-second one for a long build.',
      },
      {
        id: 'mod.lfoAmt',
        try: 'Set to 6, switch LFO triangle off and pulse on, FREQUENCY to 7.8, and flip FILTER to DIR',
        hear: 'The square LFO jumps the cutoff up and down eight times a second, so the riser is chopped into a rhythm.',
      },
      {
        id: 'mix.oscA',
        try: 'Bring up to 5',
        hear: 'A pitched saw joins the noise and is opened by the same sweep.',
      },
    ],
  },
  {
    id: 'two-tone-siren',
    name: 'Two-Tone Siren',
    ref: 'A siren flipping between two pitches a few times a second, the alarm call of Altern-8’s hardcore raves',
    artist: 'Altern-8',
    tags: ['fx', 'rave', '90s'],
    level: 1,
    blurb: 'A siren that flips between two pitches a few times a second.',
    how: 'The LFO is set to its pulse shape, which has only two values: high and low. Routed to the pitch of both oscillators, it makes them jump between two notes instead of wobbling smoothly. The LFO amount sets how far apart the two notes are and the LFO frequency sets how fast they alternate. Hold one key and the synth does the rest.',
    bpm: 130,
    riff: [
      [0, 69, 3.8],
      [4, 72, 3.8],
    ],
    steps: [
      {
        title: 'A bright, high tone',
        module: 'osc',
        why: 'A bright, high tone with some body underneath gives the siren something that cuts through a mix.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '3',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 8,
          'mix.oscB': 6,
          'mix.noise': 0,
        },
        notes: {
          'oscA.pw': 'both waves added together, buzzy with a hollow square under it.',
          'oscA.octave': 'the highest octave setting (they run 0 to 3), in tune.',
          'oscB.octave': 'a saw one octave lower, for body.',
          'oscA.sync': 'both run freely at audio rate and follow the keys.',
          'mix.noise': 'the mixer levels. A leads, B supports.',
        },
        listen: 'a bright, steady, piercing tone.',
      },
      {
        title: 'Pulse-shaped LFO',
        module: 'lfo',
        why: 'The LFO (low-frequency oscillator) is a slow wave used to move other settings. Its pulse shape has only two values, high and low, which is what will make the pitch jump rather than sweep.',
        set: {
          'lfo.tri': false,
          'lfo.saw': false,
          'lfo.pulse': true,
          'lfo.rate': 6.2,
        },
        notes: {
          'lfo.tri':
            'the two-value shape. With the triangle on as well, the pitch would slide between the jumps.',
          'lfo.rate': 'about three flips a second. This is how fast the two tones alternate.',
        },
        listen: 'nothing changes yet, because the LFO is not routed anywhere.',
      },
      {
        title: 'Route it to both oscillators’ pitch',
        module: 'mod',
        why: 'The modulation section sends sources over the DIRECT bus (always on) or the WHEEL bus (mod wheel only). Here the LFO goes DIRECT to the pitch of both oscillators, so they jump together.',
        set: {
          'mod.lfoAmt': 3.2,
          'mod.lfoRoute': 'direct',
          'mod.toAFreq': 'direct',
          'mod.toBFreq': 'direct',
        },
        notes: {
          'mod.lfoAmt':
            'each oscillator is pushed about two and a half semitones up, then the same distance down, so the two tones are roughly a fourth apart. 5 would make them an octave apart.',
          'mod.lfoRoute': 'always on.',
          'mod.toBFreq': 'both pitches listen to the DIRECT bus, keeping the octave between them.',
        },
        listen:
          'hold one key and the synth flips between two notes, with the played key between them.',
      },
      {
        title: 'Open filter with a little edge',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass. A siren should cut through, so it stays open.',
        set: {
          'filter.cutoff': 7.2,
          'filter.res': 3,
          'filter.env': 0,
          'filter.kbd': 5,
        },
        notes: {
          'filter.cutoff':
            'open, letting the brightness through. Lower it and the siren gets muffled and distant.',
          'filter.res': 'a small peak, adding a nasal, horn-like colour.',
          'filter.env': 'no filter movement per note.',
          'filter.kbd': 'the cutoff follows the keys half way.',
        },
        listen: 'slightly more honk in the tone.',
      },
      {
        title: 'On while held',
        module: 'amp',
        why: 'The loudness envelope is an ADSR (attack, decay, sustain, release). Full sustain keeps the siren running for as long as the key is down.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 10,
          'aenv.release': 4,
        },
        notes: {
          'aenv.attack': 'on at once.',
          'aenv.sustain': 'no drop in level while held.',
          'aenv.release': 'a short fade when you let go.',
        },
        listen:
          'a steady, even two-tone siren. Try LFO FREQUENCY faster for a panicky alarm, or AMOUNT LFO higher for wider jumps.',
      },
    ],
    context: {
      'lfo.pulse': 'The two-value LFO shape. It is the reason the pitch jumps rather than sweeps.',
      'lfo.tri': 'Off. With the triangle on as well, the pitch would slide between the jumps.',
      'lfo.rate': 'How fast the two tones alternate.',
      'mod.lfoAmt': 'The distance between the two tones. 3.2 is about a fourth; 5 is an octave.',
      'mod.toAFreq': 'Connects the DIRECT bus (carrying the LFO) to Oscillator A’s pitch.',
      'mod.toBFreq': 'The same bus to Oscillator B, so both oscillators jump together.',
      'filter.cutoff': 'Open, so the siren is bright.',
    },
    tweaks: [
      {
        id: 'mod.lfoAmt',
        try: 'Move between 2 and 5',
        hear: 'The gap between the two tones grows from about a tone to an octave.',
      },
      {
        id: 'lfo.rate',
        try: 'Raise slowly from 5 to 9',
        hear: 'From a slow emergency-vehicle siren to a fast trill, and finally a rough buzz.',
      },
      {
        id: 'lfo.tri',
        try: 'Switch pulse off and triangle on',
        hear: 'The pitch now sweeps smoothly up and down: an air-raid siren instead of a two-tone one.',
      },
      {
        id: 'mod.toBFreq',
        try: 'Set OSC B FREQ to OFF',
        hear: 'Oscillator B holds the played note while Oscillator A jumps around it, so you hear a drone with a siren on top.',
      },
    ],
  },
  {
    id: 'clocked-filter-pulse',
    name: 'LFO-Clocked Filter Pulses',
    ref: 'Filter pulses ticking in sixteenths over a held note, like the organ pattern of The Who’s "Baba O’Riley"',
    artist: 'The Who',
    tags: ['seq', 'rock', '70s', 'patch'],
    level: 2,
    blurb:
      'Hold one note and the filter pulses in sixteenths on top of it, like a sequencer running under a drone.',
    how: 'A cable from LFO OUT to GATE/CLK lets the pulse-wave LFO fire the filter envelope again and again at its own rate. In this app that jack only reaches the filter envelope, so the volume envelope is not affected: it opens when you press the key and stays open. The result is a steady held note with a row of bright filter pulses on top. Compare it with REPEAT mode, which re-fires both envelopes and leaves silence between the pulses.',
    bpm: 118,
    riff: [
      [0, 45, 1.95],
      [2, 48, 1.95],
      [4, 43, 1.95],
      [6, 50, 1.95],
    ],
    steps: [
      {
        title: 'Saw below, pulse above',
        module: 'osc',
        why: 'A saw below and a narrow pulse above give the filter a lot of overtones to open up, so each filter pulse later will be bright and obvious.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 3,
          'oscB.octave': '2',
          'oscB.freq': 0.06,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 8,
          'mix.oscB': 6,
          'mix.noise': 0,
        },
        notes: {
          'oscA.freq': 'a low saw (octaves run 0 to 3).',
          'oscA.sync': 'A runs freely.',
          'oscB.pw': 'narrower than a square, thin and nasal.',
          'oscB.octave': 'an octave above A, a hair sharp.',
          'oscB.lo': 'B plays at audio rate and follows the keys.',
          'mix.noise': 'the mixer levels.',
        },
        listen: 'a full, buzzy tone with a reedy top.',
      },
      {
        title: 'A dull held note',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass. It is set low with some resonance, and a large envelope amount is dialled in for the pulses to come.',
        set: {
          'filter.cutoff': 3.4,
          'filter.res': 4,
          'filter.env': 6,
          'filter.kbd': 5,
        },
        notes: {
          'filter.cutoff': 'the tone of the held note underneath the pulses.',
          'filter.res': 'a clear peak, so each pulse will have a vocal edge.',
          'filter.env':
            'the brightness of each pulse. For now it opens the filter once at the start of each note.',
          'filter.kbd': 'the cutoff follows the keys half way.',
        },
        listen:
          'a bright opening at the start of each note. Once the next step sets the envelope’s sustain to 0, the held note settles to a dull hum.',
      },
      {
        title: 'Short filter envelope',
        module: 'env',
        why: 'The filter envelope is an ADSR (attack, decay, sustain, release). A short one gives a single bright pulse each time it fires. So far it fires once per key press.',
        set: {
          'fenv.attack': 0,
          'fenv.decay': 4,
          'fenv.sustain': 0,
          'fenv.release': 2.5,
        },
        notes: {
          'fenv.attack': 'the pulse starts instantly.',
          'fenv.decay':
            'each pulse lasts about 70 ms. A pulse can never be longer than half an LFO cycle once the cable is in.',
          'fenv.sustain': 'between pulses the filter falls back to the dull held tone.',
          'fenv.release': 'very short.',
        },
        listen: 'one short bright “blip” at the start, then a dark, steady hum.',
      },
      {
        title: 'Keep the volume open',
        module: 'amp',
        why: 'The loudness envelope keeps the volume open, so anything rhythmic you hear next comes from the filter alone.',
        set: {
          'aenv.attack': 3,
          'aenv.decay': 5,
          'aenv.sustain': 8,
          'aenv.release': 4,
        },
        notes: {
          'aenv.attack': 'slightly soft, taking the click off the front.',
          'aenv.sustain': 'the note holds steady while the key is down.',
          'aenv.release': 'a short fade after you let go.',
        },
        listen:
          'a steady held note. REPEAT stays off: it would chop the volume as well, which is a different sound.',
      },
      {
        title: 'Pulse LFO at the tempo',
        module: 'lfo',
        why: 'The LFO (low-frequency oscillator) is set to its pulse shape at the tempo. The pulse is high for half of each cycle and low for the other half: a clean on/off gate.',
        set: {
          'lfo.tri': false,
          'lfo.saw': false,
          'lfo.pulse': true,
          'lfo.rate': 7.74,
        },
        notes: {
          'lfo.tri': 'the gate shape.',
          'lfo.rate':
            'sixteenth notes at 118 bpm. 6.6 is about eighth notes. The LFO runs freely, so the pulses are not locked to the riff player; set the rate by ear.',
        },
        listen: 'nothing yet. The LFO is not connected to anything.',
      },
      {
        title: 'Patch LFO OUT into GATE/CLK',
        module: 'patch',
        why: 'A cable from LFO OUT to GATE/CLK lets the pulse LFO fire the filter envelope again and again. In this app that jack only reaches the filter envelope, so the volume stays open. Cable LFO OUT → GATE/CLK: every time the LFO goes high it fires the filter envelope; every time it goes low it releases it. There is no depth to set, because a gate is either on or off. The size of each pulse is ENVELOPE AMOUNT; the speed is LFO FREQUENCY.',
        cables: [['j.lfoOut', 'j.gateClk']],
        listen:
          'hold a key and the note stays on while the filter pulses on top of it, like a sequencer under a drone. Compare with REPEAT mode, which re-fires both envelopes and leaves silence between pulses.',
      },
    ],
    context: {
      'lfo.rate': 'The speed of the pulses. 6.6 is about eighth notes at 118 bpm, 7.74 sixteenths.',
      'lfo.pulse': 'The pulse shape gives a clean on/off gate. It is high for half of each cycle.',
      'filter.env': 'The brightness of each pulse.',
      'fenv.decay':
        'The length of each pulse. The envelope is released as soon as the LFO goes low, so a pulse can never last longer than half an LFO cycle.',
      'fenv.sustain': 'At 0, so the filter falls back to the dull held tone between pulses.',
      'filter.cutoff': 'The tone of the held note underneath the pulses.',
      'aenv.sustain': 'High, so the note holds steady and only the filter moves.',
      'mode.repeat': 'Off. REPEAT would chop the volume as well, which is a different sound.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Move between 6.6 and 8.5',
        hear: 'The pulses change from eighth notes to sixteenths and faster, while the held note is unaffected.',
      },
      {
        id: 'fenv.decay',
        try: 'Open from 2.5 to 5',
        hear: 'The pulses grow from faint ticks to wide "wow"s that fill their half of each LFO cycle.',
      },
      {
        id: 'mode.repeat',
        try: 'Switch REPEAT on',
        hear: 'Now the LFO chops the volume envelope too, so the held note disappears between pulses. Switch it off again to compare.',
      },
      {
        id: 'filter.res',
        try: 'Raise to 7.5',
        hear: 'Each pulse becomes a sharp, liquid "pip".',
      },
    ],
  },
  {
    id: 'liquid-reso-bass',
    name: 'Liquid Resonance Bass',
    ref: 'Each note starts with a wet, whistling "pew" and settles round, as in 1990s techno and electro bass',
    artist: 'Patch-cable trick',
    tags: ['bass', 'techno', '90s', 'patch'],
    level: 3,
    blurb:
      'Bass where each note starts with a wet, whistling "pew" and settles into a clean round tone.',
    how: 'On most synths resonance is a fixed setting. The Pro-1 has a RESO CV jack, so resonance can move during a note. Here the filter envelope is patched into it: at the start of each note the resonance is pushed right up to the point of whistling, and it falls back as the envelope decays. The same envelope is also sweeping the cutoff downwards, so the whistle slides down into the note and then disappears.',
    bpm: 118,
    riff: [
      [0, 36, 0.4],
      [0.75, 36, 0.2],
      [1, 48, 0.2],
      [1.5, 43, 0.4],
      [2, 36, 0.4],
      [2.75, 39, 0.2],
      [3, 41, 0.4],
      [3.5, 46, 0.2],
    ],
    steps: [
      {
        title: 'Saw and square, low',
        module: 'osc',
        why: 'A saw and a square, low and slightly detuned, make a full, ordinary bass tone to start from.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 5,
          'oscB.octave': '1',
          'oscB.freq': 0.08,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 8,
          'mix.oscB': 5,
          'mix.noise': 0,
        },
        notes: {
          'oscA.freq': 'a low saw (octaves run 0 to 3), bright and buzzy.',
          'oscA.sync': 'A runs freely.',
          'oscB.pw': 'a square wave, hollow and round.',
          'oscB.octave': 'the same octave, a hair sharp, for a slight beating.',
          'oscB.lo': 'B plays at audio rate and follows the keys.',
          'mix.noise': 'the saw leads, the square fills in.',
        },
        listen: 'a thick, buzzy low tone.',
      },
      {
        title: 'Low filter with almost no resonance',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass. It is set low with almost no resonance, because a cable later will add resonance on top of this knob.',
        set: {
          'filter.cutoff': 3,
          'filter.res': 1.5,
          'filter.env': 5,
          'filter.kbd': 5,
        },
        notes: {
          'filter.cutoff': 'where the sweep comes to rest.',
          'filter.res':
            'the resting resonance. Remember it: the cable adds to it, so raising this knob makes the filter whistle for longer at the start of each note.',
          'filter.env': 'the depth of the cutoff sweep on each note.',
          'filter.kbd': 'the cutoff follows the keys half way.',
        },
        listen: 'a dark bass with a plain, non-resonant brightening at the start of each note.',
      },
      {
        title: 'A pluck-length filter envelope',
        module: 'env',
        why: 'The filter envelope is an ADSR (attack, decay, sustain, release). A pluck-length shape gives a normal plucked bass for now.',
        set: {
          'fenv.attack': 2.5,
          'fenv.decay': 5.2,
          'fenv.sustain': 0,
          'fenv.release': 3.5,
        },
        notes: {
          'fenv.attack':
            'very slightly softened, so the resonance will swell in rather than click once the cable is in.',
          'fenv.decay':
            'the cutoff falls in about 200 ms. Later this also sets how long the resonance stays high.',
          'fenv.sustain':
            'both cutoff and, later, resonance return to their knob settings on a held note. Raise it and the note stays resonant.',
          'fenv.release': 'short.',
        },
        listen: 'a plain pluck with no whistle.',
      },
      {
        title: 'Patch FILTER ENV into RESO CV',
        module: 'patch',
        why: 'On most synths resonance is a fixed setting. The Pro-1 has a RESO CV jack (control voltage for resonance), so resonance can move during a note. Cable FILTER ENV → RESO CV: the filter envelope now pushes resonance up as well as cutoff. The jack has a fixed depth: a full envelope adds the whole range of the RESONANCE knob. At the top of the envelope the filter is on the edge of whistling. As the envelope falls, the resonance drains away while the cutoff sweeps down, so the whistle slides down into the note and disappears.',
        cables: [['j.filterEnv', 'j.resoCv']],
        listen:
          'a wet “pew” at the front of each note that was not there a moment ago. Pull the cable out to compare.',
      },
      {
        title: 'Bass volume shape',
        module: 'amp',
        why: 'The loudness envelope gives a bass shape: hit hard, hold, stop clean.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 7,
          'aenv.release': 3,
        },
        notes: {
          'aenv.attack': 'instant start, lined up with the “pew”.',
          'aenv.sustain': 'a slight drop after the start, then a steady level.',
          'aenv.release': 'notes stop cleanly.',
        },
        listen:
          'each note starting wet and settling into a clean, round tone. Sweep filter DECAY while the line plays to make the whistle longer or shorter.',
      },
    ],
    context: {
      'filter.res':
        'The resting resonance. The cable adds the envelope on top of this, so raising the knob makes the filter whistle for longer at the start of each note.',
      'fenv.decay':
        'One envelope now controls two things: how long the cutoff sweep lasts and how long the resonance stays high.',
      'fenv.attack':
        'Slightly softened, so the resonance swells in over about 15 ms instead of clicking.',
      'fenv.sustain':
        'At 0, so both cutoff and resonance return to their knob settings on a held note. Raise it and the note stays resonant.',
      'filter.env':
        'The depth of the cutoff sweep. The depth of the resonance sweep is fixed by the jack.',
      'filter.cutoff': 'Where the sweep comes to rest.',
    },
    tweaks: [
      {
        id: 'fenv.decay',
        try: 'Move between 4 and 6.5',
        hear: 'Short gives a quick "pip"; long gives a slow, whistling slide down into each note.',
      },
      {
        id: 'fenv.sustain',
        try: 'Raise to 6',
        hear: 'The resonance no longer drains away fully, so held notes keep a ringing, nasal peak.',
      },
      {
        id: 'filter.res',
        try: 'Raise to 5',
        hear: 'Knob plus cable now go past the whistling point for longer, and the start of each note squeals.',
      },
      {
        id: 'filter.env',
        try: 'Turn down to 0',
        hear: 'The cutoff no longer moves, so you hear the resonance change by itself: a ringing peak that fades at a fixed pitch.',
      },
    ],
  },
  {
    id: 'whistle-filter-lead',
    name: 'Whistling Filter Lead',
    ref: 'The filter alone whistling a pure tone, its vibrato quickening as the note swells, for 1970s sci-fi scores',
    artist: 'Self-oscillating filter',
    tags: ['lead', 'soundtrack', '70s', 'patch'],
    level: 3,
    blurb:
      'A pure whistle played by the filter alone, with vibrato that speeds up as each note swells.',
    how: 'All three mixer levels are at 0, so no oscillator is heard. With RESONANCE at 10 the filter feeds back on itself and produces a sine-like whistle at its cutoff frequency. KEYBOARD AMOUNT at 10 makes the cutoff follow the keys exactly, so the whistle plays in tune and CUTOFF becomes the tuning knob. The LFO adds vibrato by moving the cutoff, and a cable from AMP ENV to LFO CV makes that vibrato start slow, speed up as the note swells, and slow down again as it fades.',
    bpm: 84,
    riff: [
      [0, 69, 1.4],
      [1.5, 72, 0.45],
      [2, 76, 1.9],
      [4, 74, 0.9],
      [5, 72, 0.9],
      [6, 67, 1.9],
    ],
    steps: [
      {
        title: 'Turn everything in the mixer off',
        module: 'mixer',
        why: 'All three mixer levels go to 0, so no oscillator or noise feeds the filter. The filter will make the sound on its own.',
        set: {
          'mix.oscA': 0,
          'mix.oscB': 0,
          'mix.noise': 0,
        },
        notes: {
          'mix.noise': 'nothing reaches the filter.',
        },
        listen: 'silence on every key. That is expected.',
      },
      {
        title: 'Make the filter whistle',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass. With resonance at the top it feeds back on itself and produces a sine-like whistle at the cutoff frequency.',
        set: {
          'filter.res': 10,
          'filter.kbd': 10,
          'filter.cutoff': 4.73,
          'filter.env': 0,
        },
        notes: {
          'filter.res':
            'the filter oscillates by itself. Below about 9.2 the whistle dies away and the patch is silent.',
          'filter.kbd':
            'the cutoff follows the keys exactly, one octave per octave, so the whistle plays in tune. Any lower and the intervals shrink.',
          'filter.cutoff':
            'now the tuning knob. It puts the whistle an octave above the played key; one panel unit is almost exactly an octave, so adjust by ear.',
          'filter.env': 'any amount would bend the whistle’s pitch at the start of each note.',
        },
        listen: 'a pure, flute-like whistle that plays in tune.',
      },
      {
        title: 'Slow swell and fade',
        module: 'amp',
        why: 'The loudness envelope is an ADSR (attack, decay, sustain, release). A slow swell and fade makes the whistle breathe in and out like a voice.',
        set: {
          'aenv.attack': 6.3,
          'aenv.decay': 5,
          'aenv.sustain': 10,
          'aenv.release': 5.8,
          'out.volume': 9.5,
        },
        notes: {
          'aenv.attack':
            'the note fades in over a third of a second. Through a cable later, this also sets how long the vibrato takes to get up to speed.',
          'aenv.sustain': 'full level while held.',
          'aenv.release': 'about half a second of fade after you let go.',
          'out.volume':
            'the whistle is quieter than an oscillator, so the main output goes up. Turn it back to 7 before bringing any oscillator up in the mixer.',
        },
        listen: 'each note swelling in and fading out.',
      },
      {
        title: 'Vibrato from the LFO',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator) adds vibrato. The filter is the oscillator here, so vibrato means moving the cutoff through the modulation section’s DIRECT bus (always on).',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 3.2,
          'mod.lfoAmt': 1.3,
          'mod.lfoRoute': 'direct',
          'mod.toFilter': 'direct',
        },
        notes: {
          'lfo.tri': 'a smooth up-and-down.',
          'lfo.rate':
            'about one cycle every two seconds. This is the slowest the vibrato will get.',
          'mod.lfoAmt': 'a very small amount, about a semitone either way.',
          'mod.toFilter': 'the cutoff listens to the DIRECT bus.',
        },
        listen: 'for now it sounds more like slow drifting than vibrato.',
      },
      {
        title: 'Patch AMP ENV into LFO CV',
        module: 'patch',
        why: 'A cable from AMP ENV to LFO CV (control voltage for LFO speed) makes the vibrato follow the loudness of each note. Cable AMP ENV → LFO CV: the jack has a fixed depth of three octaves of LFO speed. At full volume the LFO runs eight times faster than the knob, about 4 Hz, a normal vibrato. As the note swells in, the vibrato speeds up with it; as it fades, it slows down.',
        cables: [['j.ampEnv', 'j.lfoCv']],
        listen:
          'hold a note. The pitch drifts at first, then settles into a steady vibrato once the note reaches full volume, then slows as you let go.',
      },
      {
        title: 'Glide between notes',
        module: 'glide',
        why: 'Glide makes the pitch slide between notes. It works on the keyboard voltage, and the filter is following that voltage, so the whistle slides just as an oscillator would.',
        set: {
          'glide.rate': 3,
          'glide.mode': 'normal',
        },
        notes: {
          'glide.rate':
            'about a quarter of a second per slide. Higher makes slower, more theremin-like swoops.',
          'glide.mode': 'slides between every pair of notes.',
        },
        listen: 'each new note swooping up or down from the last one.',
      },
    ],
    context: {
      'filter.res':
        'At 10 the filter oscillates by itself. Below about 9.2 the whistle dies away and the patch is silent.',
      'filter.kbd':
        'At 10 the cutoff follows the keys exactly, so the whistle plays in tune. Any lower and the intervals shrink.',
      'filter.cutoff':
        'The tuning knob for this sound. Small moves are large pitch changes: one panel unit is almost exactly an octave.',
      'out.volume':
        'Turned up because the whistle is quieter than an oscillator. Turn it back to 7 before you bring any oscillator up in the mixer.',
      'filter.env':
        'At 0. Any amount would bend the pitch of the whistle at the start of each note.',
      'mix.oscA': 'At 0: the filter is the only thing making sound.',
      'mod.lfoAmt': 'The depth of the vibrato, about a semitone either way.',
      'lfo.rate': 'The slowest the vibrato gets. The AMP ENV cable multiplies this by up to eight.',
      'aenv.attack':
        'Sets how long the note takes to swell, and through the cable, how long the vibrato takes to get up to speed.',
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Move very slightly either side of 4.73',
        hear: 'The whole instrument goes sharp or flat. This is how you tune it to other instruments.',
      },
      {
        id: 'mix.oscA',
        try: 'Bring up to 4 and turn VOLUME down to 7',
        hear: 'A saw an octave below appears underneath, and the whistle becomes a sharp resonant peak on top of it.',
      },
      {
        id: 'aenv.attack',
        try: 'Raise to 8',
        hear: 'The note takes over a second to swell, and you can clearly hear the vibrato winding up with it.',
      },
      {
        id: 'mod.lfoAmt',
        try: 'Raise to 3',
        hear: 'The vibrato widens to several semitones, more like a theremin played with a shaky hand.',
      },
    ],
  },
  {
    id: 'triangle-kick',
    name: 'Triangle Kick Drum',
    ref: 'A low thud with a very fast pitch drop at the front, the synth kick of Vince Clarke and early Depeche Mode',
    artist: 'Synth drums',
    tags: ['perc', 'synth-pop', '80s'],
    level: 2,
    blurb: 'Short, round kick drum: a low thud with a very fast downward pitch bend at the front.',
    how: 'Early synth-pop producers such as Vince Clarke often built each drum on a monosynth and recorded it to tape, instead of using a drum machine. This kick is Oscillator B’s triangle wave, taken off the keyboard so every key gives the same drum. The filter envelope is routed to Oscillator B’s pitch, so each hit starts at about 135 Hz and falls to about 55 Hz within a few hundredths of a second. That is too fast to hear as a slide; the ear hears a thud. Analogue drum machines of the time made their kicks the same way: a plain low tone with a quick pitch drop.',
    bpm: 120,
    riff: [
      [0, 36, 0.2],
      [1, 36, 0.2],
      [1.75, 36, 0.15],
      [2, 36, 0.2],
      [3, 36, 0.2],
      [3.5, 36, 0.15],
    ],
    steps: [
      {
        title: 'Oscillator B only',
        module: 'mixer',
        why: 'The mixer sets what reaches the filter. Oscillator A has no triangle wave, so it is muted and Oscillator B is brought up full.',
        set: {
          'mix.oscA': 0,
          'mix.oscB': 10,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscA': 'not used.',
          'mix.oscB': 'Oscillator B is the drum.',
          'mix.noise': 'no noise.',
        },
        listen: 'for the moment you hear Oscillator B’s default saw, following the keys.',
      },
      {
        title: 'Triangle at a fixed low pitch',
        module: 'osc',
        why: 'The triangle has very few overtones, the plainest shape on the synth and the closest to a drum skin. Taking B off the keyboard parks it at one low pitch, so every key gives the same drum.',
        set: {
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '0',
          'oscB.freq': -2,
          'oscB.lo': 'normal',
          'oscB.kbd': false,
        },
        notes: {
          'oscB.tri': 'saw and pulse off, leaving a soft, round tone with no buzz.',
          'oscB.octave': 'the lowest octave setting (they run 0 to 3).',
          'oscB.freq': 'tunes the drum down to about 55 Hz. This is the tuning knob for the kick.',
          'oscB.lo': 'audio rate, but ignoring the keys.',
        },
        listen: 'every key now gives the same low hum.',
      },
      {
        title: 'Bend the pitch with the filter envelope',
        module: 'mod',
        why: 'The modulation section sends sources over the DIRECT bus (always on) or the WHEEL bus (mod wheel only). Here the filter envelope goes to B’s pitch, so each hit starts high and falls.',
        set: {
          'mod.envAmt': 8,
          'mod.envRoute': 'direct',
          'mod.toBFreq': 'direct',
        },
        notes: {
          'mod.envAmt':
            'at the top of the envelope B is pushed up about 15 semitones, to roughly 135 Hz.',
          'mod.envRoute': 'always on.',
          'mod.toBFreq': 'B’s pitch listens to the DIRECT bus.',
        },
        listen:
          'with the default envelope, a slow downward swoop on each key press that settles part way down while held.',
      },
      {
        title: 'Make the fall very fast',
        module: 'env',
        why: 'The filter envelope is an ADSR (attack, decay, sustain, release). Making it very fast turns the swoop into a thud.',
        set: {
          'fenv.attack': 0,
          'fenv.decay': 4.2,
          'fenv.sustain': 0,
          'fenv.release': 4.2,
        },
        notes: {
          'fenv.attack': 'the pitch starts at the top at once.',
          'fenv.decay':
            'most of the fall happens in the first third of that, too fast to hear as a slide.',
          'fenv.sustain': 'the pitch always lands on the low note.',
          'fenv.release': 'close to DECAY, so a short tap and a held key sound alike.',
        },
        listen:
          'a thud instead of a swoop. Lengthen DECAY and it turns into a disco-style “boom-pew”.',
      },
      {
        title: 'Low, plain filter',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass. A low, plain setting rounds the triangle off, and the same envelope opens it briefly for a click.',
        set: {
          'filter.cutoff': 3.4,
          'filter.res': 0,
          'filter.env': 3.5,
          'filter.kbd': 0,
        },
        notes: {
          'filter.res': 'rounds the tone further, with no peak.',
          'filter.env':
            'opens the filter by nearly three octaves for an instant, letting a small click through at the front. At 0 the kick is all thud.',
          'filter.kbd': 'the tone is the same on every key.',
        },
        listen: 'a small click at the start of each hit.',
      },
      {
        title: 'Drum-shaped volume',
        module: 'amp',
        why: 'The loudness envelope gives the kick its length. With no sustain, the drum always dies away.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5.4,
          'aenv.sustain': 0,
          'aenv.release': 4.6,
        },
        notes: {
          'aenv.attack': 'instant, like a beater hitting a skin.',
          'aenv.sustain':
            'about a quarter of a second. Shorter is a tight, clicky kick; longer is a boomy one.',
          'aenv.release': 'a short tail if you let go early.',
        },
        listen: 'in the pattern, a click, a thud and a short low tail on every hit.',
      },
    ],
    context: {
      'oscB.tri':
        'The triangle is the plainest shape on the synth, and the closest to the tone of a drum skin.',
      'oscB.kbd': 'Off, so the drum has the same pitch on every key.',
      'oscB.freq': 'The tuning of the drum. −2 is about 55 Hz.',
      'mix.oscA': 'At 0. Oscillator A has no triangle, so it is not used.',
      'mod.envAmt': 'How far above its resting pitch each hit starts. 8 is about 15 semitones.',
      'mod.toBFreq':
        'Connects the DIRECT bus (carrying the filter envelope) to Oscillator B’s pitch.',
      'fenv.decay':
        'The speed of the pitch fall, and of the click, because the same envelope opens the filter.',
      'filter.env': 'The size of the click at the front. At 0 the kick is all thud.',
      'aenv.decay': 'The length of the drum.',
    },
    tweaks: [
      {
        id: 'mod.envAmt',
        try: 'Compare 4 with 10',
        hear: 'A small bend gives a soft, deep kick. At 10 the hit starts two octaves up and sounds more like a disco tom.',
      },
      {
        id: 'fenv.decay',
        try: 'Move between 3 and 5.5',
        hear: 'Short gives a hard click and a dead thud. Long turns the bend into an audible "peow".',
      },
      {
        id: 'oscB.freq',
        try: 'Move between −5 and 2',
        hear: 'The drum is tuned from a very low boom up to a small, tight kick.',
      },
      {
        id: 'aenv.decay',
        try: 'Lengthen to 6.5',
        hear: 'A long, booming tail of about two thirds of a second, as on a drum-machine kick with its decay turned up.',
      },
    ],
  },
  {
    id: 'two-envelope-snare',
    name: 'Two-Envelope Noise Snare',
    ref: 'A bright crack of noise over a short falling body: the synth snare of Kraftwerk and early Depeche Mode',
    artist: 'Synth drums',
    tags: ['perc', 'synth-pop', '80s', 'patch'],
    level: 3,
    blurb: 'Bright crack of noise over a short tuned body that drops in pitch.',
    how: 'A snare has two parts: the shell of the drum, which gives a short tone, and the wires under it, which give noise. Oscillator B’s triangle is the shell, fixed at about 185 Hz, and the filter envelope bends its pitch down at the start of the hit. That leaves the filter with no envelope of its own, so a cable brings in the amplifier envelope to do the job. AMP ENV into CUTOFF CV opens the filter wide at the start and closes it as the hit fades, so the noise starts bright and gets duller as it dies away.',
    bpm: 120,
    riff: [
      [0, 60, 0.2],
      [1.5, 48, 0.1],
      [1.75, 48, 0.1],
      [2, 60, 0.2],
      [3.25, 48, 0.1],
      [3.5, 60, 0.12],
      [3.75, 48, 0.1],
    ],
    steps: [
      {
        title: 'Noise and Oscillator B',
        module: 'mixer',
        why: 'A snare has two parts: the shell, which gives a short tone, and the wires under it, which give noise. The mixer sets both.',
        set: {
          'mix.oscA': 0,
          'mix.oscB': 6,
          'mix.noise': 9,
        },
        notes: {
          'mix.oscA': 'not used.',
          'mix.oscB': 'the shell of the drum, under the noise.',
          'mix.noise': 'the snare wires, most of the sound.',
        },
        listen: 'loud hiss with Oscillator B’s default saw underneath.',
      },
      {
        title: 'Triangle body at a fixed pitch',
        module: 'osc',
        why: 'Oscillator B’s triangle becomes the drum shell, fixed at one pitch so every key gives the same drum.',
        set: {
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': 4.3,
          'oscB.lo': 'normal',
          'oscB.kbd': false,
        },
        notes: {
          'oscB.tri': 'saw and pulse off, leaving a plain, round tone.',
          'oscB.octave':
            'together these give about 185 Hz. With the keyboard off they are the only pitch controls.',
          'oscB.lo': 'audio rate, ignoring the keys.',
        },
        listen: 'the tone under the hiss is now softer and the same on every key.',
      },
      {
        title: 'A quick pitch drop on the body',
        module: 'mod',
        why: 'The modulation section sends the filter envelope over the DIRECT bus (always on) to B’s pitch, for a quick drop at the start of the hit. The filter envelope is an ADSR (attack, decay, sustain, release).',
        set: {
          'mod.envAmt': 5,
          'mod.envRoute': 'direct',
          'mod.toBFreq': 'direct',
          'fenv.attack': 0,
          'fenv.decay': 3.6,
          'fenv.sustain': 0,
          'fenv.release': 3.6,
        },
        notes: {
          'mod.toBFreq': 'the shell starts six semitones sharp.',
          'fenv.decay': 'the pitch falls straight back in about 50 ms.',
          'fenv.release': 'the pitch always lands on 185 Hz.',
        },
        listen: 'a “tock” in place of a steady “boop” under the noise.',
      },
      {
        title: 'Filter low, its own envelope amount at 0',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass. Its envelope is busy bending pitch, and 50 ms is too short for the noise, so its own envelope amount stays at 0.',
        set: {
          'filter.cutoff': 5.4,
          'filter.res': 2,
          'filter.env': 0,
          'filter.kbd': 5,
        },
        notes: {
          'filter.cutoff':
            'parked low. Later this is where a cable sweep starts from and where the cutoff ends up as the hit dies.',
          'filter.res': 'a slight peak.',
          'filter.env': 'the filter envelope does not touch the cutoff.',
          'filter.kbd':
            'lower keys start from a lower cutoff; the riff uses a key an octave down for duller in-between hits.',
        },
        listen: 'the snare is now a dull thump with a little hiss.',
      },
      {
        title: 'Patch AMP ENV into CUTOFF CV',
        module: 'patch',
        why: 'A cable brings in the amplifier envelope to open the filter, since the filter envelope is busy on pitch. Cable AMP ENV → CUTOFF CV: CV means control voltage. The loudness envelope now opens the filter as well as the volume. The jack has a fixed depth of five octaves for a full envelope, so the CUTOFF knob sets where those five octaves start. From 830 Hz the top of the sweep is above the hearing range, and as the loudness falls, the cutoff falls with it.',
        cables: [['j.ampEnv', 'j.cutoffCv']],
        listen:
          'the noise is bright again. The loudness envelope still holds at full while a key is down, so the darkening comes with the next step.',
      },
      {
        title: 'Snare-length volume',
        module: 'amp',
        why: 'The loudness envelope gives the snare its length, and through the cable it also sets how fast the noise darkens.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 0,
          'aenv.release': 4.5,
        },
        notes: {
          'aenv.attack': 'instant crack.',
          'aenv.sustain':
            'the hit fades over about a sixth of a second, and the cutoff falls with it. Longer DECAY gives a longer, splashier snare.',
          'aenv.release': 'a short tail after a quick tap.',
        },
        listen:
          'a bright crack that darkens as it dies. Mute OSC B to hear how much the tuned body adds.',
      },
    ],
    context: {
      'mix.noise': 'The snare wires. This is most of the sound.',
      'mix.oscB': 'The shell of the drum under the noise.',
      'oscB.freq': 'Tunes the shell. With KYBD off, this and OCTAVE are the only pitch controls.',
      'oscB.kbd': 'Off, so every key gives the same drum pitch.',
      'mod.envAmt': 'The size of the pitch drop on the shell: 5 is six semitones.',
      'fenv.decay':
        'The speed of the pitch drop. It has no effect on the filter here, because ENVELOPE AMOUNT is at 0.',
      'filter.env': 'At 0. The cable from AMP ENV sweeps the filter in its place.',
      'filter.cutoff':
        'Where the cable’s five-octave sweep starts from, and where the cutoff ends up as the hit dies.',
      'filter.kbd':
        'At 5, lower keys start the sweep from a lower cutoff. The riff uses a key an octave down for the duller in-between hits.',
      'aenv.decay': 'The length of the snare and, through the cable, how fast the noise darkens.',
    },
    tweaks: [
      {
        id: 'mix.noise',
        try: 'Compare 5 with 10',
        hear: 'Less noise gives a tom-like knock. Full noise gives a loose, hissy snare.',
      },
      {
        id: 'filter.cutoff',
        try: 'Move between 4 and 6.5',
        hear: 'The whole sweep moves down or up: a dull, fat snare at the low end, a thin, bright one at the top.',
      },
      {
        id: 'aenv.decay',
        try: 'Shorten to 4.2',
        hear: 'A tight, clipped snare. The darkening speeds up too, because the same envelope drives the cable.',
      },
      {
        id: 'oscB.freq',
        try: 'Move between 0 and 5',
        hear: 'The shell is tuned from a deep 130 Hz up to a higher, ringing 200 Hz.',
      },
    ],
  },
  {
    id: 'noise-fm-hat',
    name: 'Filter-Whistle Hi-Hat',
    ref: 'A thin, metallic "tss", closed when tapped and open when held, as early-1980s electro made hats on a synth',
    artist: 'Synth drums',
    tags: ['perc', 'electro', '80s', 'patch'],
    level: 3,
    blurb: 'Thin, metallic "tss": a short tap is a closed hat, a held key is an open hat.',
    how: 'A hi-hat needs only the very top of the spectrum, and the Pro-1 has a low-pass filter, which removes the top and keeps the bottom. Two tricks get round that. First, RESONANCE at 10: on this kind of filter, high resonance turns down everything below the cutoff and makes the filter whistle at the cutoff, here about 10 kHz. Second, a cable from the MIXER jack to CUTOFF CV lets the noise shake that whistle at audio rate, which smears it from one thin tone into a band of hiss between roughly 5 and 15 kHz. The volume envelope has a short spike and a low sustain level, so a tap gives a closed hat and a held key gives an open one.',
    bpm: 120,
    riff: [
      [0, 60, 0.08],
      [0.25, 60, 0.08],
      [0.5, 60, 0.4],
      [1, 60, 0.08],
      [1.25, 60, 0.08],
      [1.5, 60, 0.4],
      [2, 60, 0.08],
      [2.25, 67, 0.08],
      [2.5, 60, 0.4],
      [3, 60, 0.08],
      [3.25, 60, 0.08],
      [3.5, 67, 0.2],
      [3.75, 60, 0.08],
    ],
    steps: [
      {
        title: 'Noise only',
        module: 'mixer',
        why: 'Only the noise generator goes into the filter. Noise has every frequency in it, which is where a hi-hat starts, but it needs shaping.',
        set: {
          'mix.oscA': 0,
          'mix.oscB': 0,
          'mix.noise': 5,
        },
        notes: {
          'mix.oscB': 'both oscillators out of the mixer.',
          'mix.noise':
            'white noise at half level. Later, through a cable, this knob also sets how far the noise shakes the cutoff: low gives a thin, whistling hat, high a broad, noisy one.',
        },
        listen: 'plain hiss, with far too much low end for a hi-hat.',
      },
      {
        title: 'Make the filter whistle at 10 kHz',
        module: 'filter',
        why: 'A hi-hat needs only the very top of the spectrum, and the Pro-1’s filter is a 24 dB per octave low-pass, which removes the top. The trick is full resonance: on this kind of filter it turns down everything below the cutoff and makes the filter whistle at the cutoff.',
        set: {
          'filter.cutoff': 9,
          'filter.res': 10,
          'filter.env': 0,
          'filter.kbd': 5,
        },
        notes: {
          'filter.cutoff': 'the centre of the hat’s tone.',
          'filter.res':
            'the filter oscillates by itself at 10 kHz, and the noise below drops well back. Lower it and the low end returns, turning the hat into a “tsh”.',
          'filter.env': 'the filter envelope is not used.',
          'filter.kbd':
            'higher keys give a slightly brighter hat, half an octave of cutoff per octave of keys.',
        },
        listen: 'a very high whistle with some hiss round it.',
      },
      {
        title: 'Patch MIXER into CUTOFF CV',
        module: 'patch',
        why: 'A cable from the MIXER jack (the raw mixer output, before the filter) to CUTOFF CV (control voltage for cutoff) lets the noise shake the whistle at audio rate. Cable MIXER → CUTOFF CV: the noise moves the cutoff thousands of times a second, smearing the whistle from one thin tone into a band of bright hiss, roughly 5 to 15 kHz. The jack has a fixed depth of five octaves for a full-scale signal and no knob of its own, so NOISE is the depth control. At 5 it swings the cutoff about an octave either way.',
        cables: [['j.mixer', 'j.cutoffCv']],
        listen:
          'the single whistle turning into a metallic “tss”. Move NOISE to hear the band get narrower or wider.',
      },
      {
        title: 'A spike, then a low sustain',
        module: 'amp',
        why: 'The loudness envelope is an ADSR (attack, decay, sustain, release). A short spike and a low sustain let one patch play both closed and open hats.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 3.2,
          'aenv.sustain': 2.5,
          'aenv.release': 3,
          'out.volume': 10,
        },
        notes: {
          'aenv.attack': 'instant.',
          'aenv.decay': 'the “t” of the hat, the length of a closed hat.',
          'aenv.sustain':
            'after the spike the level sits at a quarter while the key is down. That is the open hat.',
          'aenv.release': 'shuts it quickly when you let go, like choking the cymbal.',
          'out.volume':
            'the whistle is much quieter than an oscillator. Turn it back to 7 before moving to a sound that uses the oscillators.',
        },
        listen:
          'tap a key for a closed hat; hold one for an open hat that is choked when you release.',
      },
    ],
    context: {
      'mix.noise':
        'Two jobs: it is the sound going into the filter and, through the cable, how far the cutoff is shaken. Low settings give a thin, whistling hat; high settings a broad, noisy one.',
      'filter.res':
        'At 10 the filter whistles and everything below the cutoff is turned down. Lower it towards 0 and the low end of the noise comes back, so the hat turns into a "tsh".',
      'filter.cutoff': 'The centre of the hat’s tone: 9 is about 10 kHz.',
      'filter.kbd':
        'At 5, so a higher key gives a slightly brighter hat: half an octave of cutoff for each octave of keys.',
      'filter.env': 'At 0. The filter envelope is not used.',
      'aenv.decay': 'The length of the closed hat.',
      'aenv.sustain': 'The level of the open hat while a key is held.',
      'out.volume':
        'At 10 because the whistle is quiet. Turn it back to 7 before you move on to a sound that uses the oscillators.',
    },
    tweaks: [
      {
        id: 'mix.noise',
        try: 'Compare 2 with 8',
        hear: 'At 2 you hear the bare whistle with a little hiss. At 8 the whistle has gone and the hat is a broad "tsss".',
      },
      {
        id: 'filter.cutoff',
        try: 'Lower to 8',
        hear: 'The band drops to about 5 kHz and the hat sounds more like a shaker.',
      },
      {
        id: 'aenv.sustain',
        try: 'Set to 0',
        hear: 'Closed hats only: holding a key no longer gives an open hat.',
      },
      {
        id: 'aenv.release',
        try: 'Raise to 5',
        hear: 'Open hats ring on for about a fifth of a second after the key is released, in place of being choked.',
      },
    ],
  },
  {
    id: 'repeat-clap',
    name: 'REPEAT Handclap',
    ref: 'Three or four noise spikes landing not quite together, the Roland TR-808 handclap',
    artist: '808-style drums',
    tags: ['perc', 'electro', '80s'],
    level: 2,
    blurb:
      'Three or four quick spikes of noise and a short tail, like several people clapping not quite together.',
    how: 'A drum-machine clap is filtered noise fired several times in quick succession and then left to die away. REPEAT mode does the firing: while a key is held, the LFO re-triggers both envelopes at its own rate, and with the LFO at its maximum of 30 Hz that is one spike every 33 ms. The filter sits in the middle of its range with some resonance, so most of the noise falls between roughly 1 and 5 kHz and it is not a full hiss. When the key is released, the sound dies away over the longer RELEASE time, which does the job of the reverb tail on a drum-machine clap. How long you hold the key sets how many spikes you get.',
    bpm: 110,
    riff: [
      [0, 60, 0.2],
      [2, 60, 0.2],
      [3.5, 60, 0.12],
      [4, 60, 0.2],
      [6, 60, 0.2],
      [6.75, 60, 0.12],
      [7.25, 60, 0.12],
    ],
    steps: [
      {
        title: 'Noise only, full up',
        module: 'mixer',
        why: 'A drum-machine clap is filtered noise fired several times in quick succession, then left to die away. The source is noise only.',
        set: {
          'mix.oscA': 0,
          'mix.oscB': 0,
          'mix.noise': 10,
          'out.volume': 10,
        },
        notes: {
          'mix.oscB': 'both oscillators out of the mixer.',
          'mix.noise': 'noise at full level.',
          'out.volume':
            'a band of filtered noise is quieter than an oscillator, so the main output goes up. Turn it back to 7 before moving on to a sound that uses the oscillators.',
        },
        listen: 'plain, full hiss on every key.',
      },
      {
        title: 'A band of noise, not a hiss',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass. It sits mid-range with some resonance, so the noise becomes a band where the smack of a clap sits, rather than a full hiss.',
        set: {
          'filter.cutoff': 6.4,
          'filter.res': 4,
          'filter.env': 3,
          'filter.kbd': 0,
        },
        notes: {
          'filter.cutoff':
            'the tone of the clap. The filter envelope will push it higher at the front of each spike, so most of the noise ends up between roughly 1 and 5 kHz. Lower is a duller, bigger pair of hands; higher is thin and snappy.',
          'filter.res':
            'narrows the band a little. At 0 more low rumble gets through and the clap is more of a “pshh”.',
          'filter.env': 'a small lift at the front of each spike.',
          'filter.kbd': 'every key gives the same clap.',
        },
        listen: 'the hiss thins into a mid-range “shh”.',
      },
      {
        title: 'Very short spikes over a bed of noise',
        module: 'env',
        why: 'Both envelopes are ADSRs (attack, decay, sustain, release). Very short decays make each firing a spike, and the loudness falls to a bed of noise rather than silence.',
        set: {
          'fenv.attack': 0,
          'fenv.decay': 3,
          'fenv.sustain': 0,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 3,
          'aenv.sustain': 4,
          'aenv.release': 4.8,
        },
        notes: {
          'fenv.decay':
            'with an instant attack and a 34 ms release, a quick brightening at the front of each spike.',
          'aenv.decay': 'each spike lasts about 30 ms.',
          'aenv.sustain': 'the bed of noise under the spikes, and the level the tail starts from.',
          'aenv.release':
            'the tail after the key is released, standing in for the reverb on a drum-machine clap.',
        },
        listen: 'hold a key and get one spike, then steady noise.',
      },
      {
        title: 'Let the LFO fire the spikes',
        module: 'mode',
        why: 'REPEAT makes the LFO (low-frequency oscillator, also the Pro-1’s clock) re-fire both envelopes while a key is held. That turns one burst of noise into several.',
        set: {
          'mode.repeat': true,
          'mode.drone': false,
          'lfo.rate': 10,
        },
        notes: {
          'mode.repeat': 'the LFO re-triggers both envelopes.',
          'mode.drone': 'the gate follows the key, so the spikes stop when you let go.',
          'lfo.rate':
            'the LFO at maximum, one spike every 33 ms. At 9 it is 60 ms and the clap turns into a flam.',
        },
        listen:
          'hold a key for about a tenth of a second and get three or four spikes, then the tail. How long you hold sets how many spikes. The LFO runs freely, so no two claps are quite the same.',
      },
    ],
    context: {
      'mode.repeat':
        'The LFO re-fires both envelopes while a key is held. This is what turns one burst of noise into several.',
      'lfo.rate':
        'The gap between spikes. At 10 it is 33 ms. At 9 it is 60 ms, and the clap turns into a flam.',
      'aenv.decay': 'The length of each spike.',
      'aenv.sustain': 'The bed of noise under the spikes, and the level the tail starts from.',
      'aenv.release': 'The tail after the key is released: about 190 ms.',
      'filter.cutoff':
        'The tone of the clap. Lower is a duller, bigger pair of hands; higher is thin and snappy.',
      'filter.res':
        'Narrows the noise into a band. At 0 more low rumble gets through and the clap is more of a "pshh".',
      'out.volume':
        'At 10 because filtered noise is quiet. Turn it back to 7 before you move on to a sound that uses the oscillators.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Lower to 8.5',
        hear: 'The spikes are now 80 ms apart: a ragged burst of applause in place of one clap.',
      },
      {
        id: 'filter.cutoff',
        try: 'Move between 5.5 and 7.5',
        hear: 'From a dull, thudding clap to a thin, snappy one.',
      },
      {
        id: 'aenv.release',
        try: 'Raise to 6',
        hear: 'A noisy tail of about half a second, as if the clap had a lot of reverb on it.',
      },
      {
        id: 'aenv.sustain',
        try: 'Set to 0',
        hear: 'The bed of noise and the tail both go, and the clap becomes a dry, stuttering rattle.',
      },
    ],
  },
  {
    id: 'two-pulse-cowbell',
    name: 'Two-Pulse Cowbell',
    ref: 'Two square waves slightly out of tune, clanking out the hollow "tonk" of the Roland TR-808 cowbell',
    artist: '808-style drums',
    tags: ['perc', 'electro', '80s'],
    level: 1,
    blurb:
      'Hollow, clanky "tonk" made from two square waves that are deliberately not quite in tune.',
    how: 'The 808 cowbell is two square waves a little under a fifth apart, about 540 and 800 Hz, through a band-pass filter. The Pro-1 can do the same with its two oscillators: both on pulse at width 5, with Oscillator B tuned 6.8 semitones above Oscillator A. That is not a clean fifth, so the two tones beat against each other and the result sounds like struck metal, not like a chord. Resonance gives the low-pass filter a peak around 2.5 kHz, which is as close as it gets to a band-pass. The volume drops fast to a low sustain and then rings out on the release.',
    bpm: 112,
    riff: [
      [0, 60, 0.12],
      [0.75, 60, 0.12],
      [1.5, 60, 0.12],
      [2, 65, 0.12],
      [2.5, 60, 0.12],
      [3.25, 60, 0.12],
      [3.75, 65, 0.12],
    ],
    steps: [
      {
        title: 'Two square waves, not quite a fifth apart',
        module: 'osc',
        why: 'A drum-machine cowbell is two square waves a little under a fifth apart. The two oscillators do the same here, deliberately out of tune so they beat like struck metal rather than a chord.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '3',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 5,
          'oscB.octave': '3',
          'oscB.freq': 4.86,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscB.pw': 'two square waves. Narrow A and the bell gets thinner and more tinny.',
          'oscB.octave':
            'the highest octave setting, so middle C gives the pitch of the drum-machine original. Other keys give other sizes of bell.',
          'oscB.freq':
            'just short of a fifth (5 on the knob). On middle C that is 523 Hz and about 775 Hz.',
          'oscA.sync': 'both run freely and follow the keys.',
        },
        listen: 'B is silent in the mixer until the next step.',
      },
      {
        title: 'Equal levels',
        module: 'mixer',
        why: 'The mixer sets how loud each oscillator is going into the filter. Neither tone should lead.',
        set: {
          'mix.oscA': 7,
          'mix.oscB': 7,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscB': 'equal levels, so the two tones clash evenly.',
          'mix.noise': 'no noise.',
        },
        listen:
          'a sour two-note buzz. Nudge osc B FREQUENCY to 5 to hear it turn into a clean fifth, then back to 4.9 for the clank.',
      },
      {
        title: 'A resonant peak for the clank',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass. Resonance gives it a peak, which is as close as it gets to the band-pass filter a drum machine would use. Its ADSR envelope (attack, decay, sustain, release) adds a tick.',
        set: {
          'filter.cutoff': 7,
          'filter.res': 5,
          'filter.env': 3,
          'filter.kbd': 5,
          'fenv.attack': 0,
          'fenv.decay': 3.5,
          'fenv.sustain': 0,
          'fenv.release': 3.5,
        },
        notes: {
          'filter.cutoff':
            'the position of the peak, following the keys at half rate (KEYBOARD AMOUNT 5).',
          'filter.res': 'boosts the overtones round 2.5 kHz. At 0 the bell is duller and fuller.',
          'fenv.decay': 'with instant ATTACK and SUSTAIN 0, a quick brightening of about 45 ms.',
          'fenv.release': 'short.',
        },
        listen: 'a harder “tick” at the front and a more metallic, clanky tone.',
      },
      {
        title: 'Fast drop, then ring',
        module: 'amp',
        why: 'The loudness envelope gives a loud knock followed by a quieter ring, which is how a struck bell behaves.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 3.8,
          'aenv.sustain': 2.5,
          'aenv.release': 5,
        },
        notes: {
          'aenv.attack': 'instant knock.',
          'aenv.decay': 'the level falls fast, in about 60 ms.',
          'aenv.sustain': 'the ring after the knock sits at a quarter level.',
          'aenv.release':
            'when you let go it rings out over about 220 ms. This is the length of the ring.',
        },
        listen: 'tap the keys rather than holding them. Each tap gives a hollow, clanky “tonk”.',
      },
    ],
    context: {
      'oscB.freq':
        'The interval between the two tones. 4.86 is just short of a fifth, which is where the clank comes from.',
      'oscA.pw': 'At 5, a square wave. Narrow it and the bell gets thinner and more tinny.',
      'oscA.octave':
        'Both oscillators at 3, so middle C gives the pitch of the drum-machine original. Other keys give other sizes of bell.',
      'filter.cutoff': 'The position of the resonant peak. It follows the keys at half rate.',
      'filter.res':
        'Turns the low-pass filter into something closer to a band-pass. At 0 the bell is duller and fuller.',
      'aenv.sustain': 'The level of the ring after the first knock.',
      'aenv.release': 'The length of the ring.',
    },
    tweaks: [
      {
        id: 'oscB.freq',
        try: 'Compare 4.86 with 5',
        hear: 'At exactly 5 the two tones make a clean fifth and the sound turns into a chord stab. Just below it the beating comes back, and it is a cowbell again.',
      },
      {
        id: 'aenv.release',
        try: 'Shorten to 3.5',
        hear: 'A dry "tick-tock", closer to a woodblock.',
      },
      {
        id: 'filter.res',
        try: 'Raise to 7.5',
        hear: 'The peak gets sharper and the bell more nasal.',
      },
      {
        id: 'oscA.octave',
        try: 'Set both OCTAVE knobs to 2',
        hear: 'A larger, lower bell.',
      },
    ],
  },
  {
    id: 'filter-clave',
    name: 'Self-Oscillating Filter Clave',
    ref: 'A dry, high "tock" with a tiny chirp, the kind of electronic percussion tick Kraftwerk used',
    artist: 'Electronic percussion',
    tags: ['perc', 'electro', '70s'],
    level: 2,
    blurb: 'A dry, high "tock" with a tiny downward chirp, tuned from the keyboard.',
    how: 'There is no oscillator in this sound. With RESONANCE at 10 the filter oscillates by itself and gives a sine-like tone at its cutoff frequency all the time, whether or not a key is down. The amplifier envelope lets a slice of about 50 ms of that tone through on each key press, and a touch of filter envelope makes the pitch fall by about half an octave during the slice, which turns a "beep" into a "tock". KEYBOARD AMOUNT at 10 makes the cutoff follow the keys exactly, so the clave is tuned by which key you play.',
    bpm: 110,
    riff: [
      [0, 72, 0.1],
      [0.75, 72, 0.1],
      [1.5, 72, 0.1],
      [2.5, 67, 0.1],
      [3, 72, 0.1],
      [3.5, 67, 0.1],
      [3.75, 67, 0.1],
    ],
    steps: [
      {
        title: 'Turn everything in the mixer off',
        module: 'mixer',
        why: 'All three mixer levels go to 0. There is no oscillator in this sound; the filter will make it.',
        set: {
          'mix.oscA': 0,
          'mix.oscB': 0,
          'mix.noise': 0,
        },
        notes: {
          'mix.noise': 'nothing feeds the filter.',
        },
        listen: 'silence. That is expected.',
      },
      {
        title: 'The filter as the sound source',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass. With resonance at full it oscillates by itself and gives a sine-like tone at its cutoff, the only sound source in this patch.',
        set: {
          'filter.res': 10,
          'filter.kbd': 10,
          'filter.cutoff': 6,
          'filter.env': 0,
        },
        notes: {
          'filter.res': 'the filter whistles on its own.',
          'filter.kbd': 'the cutoff follows the keys exactly, so the clave can be played in tune.',
          'filter.cutoff':
            'the tuning knob. The whistle sits at about 1.26 kHz on middle C and an octave higher for each octave up the keys; one panel unit is almost exactly an octave. The riff plays the C above middle C, about 2.5 kHz.',
          'filter.env': 'no filter movement yet.',
        },
        listen: 'a steady, pure whistle while a key is held.',
      },
      {
        title: 'Let a 50 ms slice through',
        module: 'amp',
        why: 'The loudness envelope is an ADSR (attack, decay, sustain, release). It lets a short slice of the whistle through on each key press.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 3.6,
          'aenv.sustain': 0,
          'aenv.release': 3.6,
          'out.volume': 10,
        },
        notes: {
          'aenv.attack': 'instant.',
          'aenv.sustain':
            'each press lets through about 50 ms, then silence. This is the length of the hit.',
          'aenv.release': 'a short tail if you let go early.',
          'out.volume':
            'the whistle is much quieter than an oscillator. Turn it back to 7 before bringing any oscillator up.',
        },
        listen:
          'a short “bip” on each key. The very first hit can be faint, because the filter needs a few hundredths of a second to start oscillating.',
      },
      {
        title: 'A small downward chirp',
        module: 'env',
        why: 'The filter envelope, also an ADSR, adds a small chirp. Because the filter is the oscillator here, moving the cutoff moves the pitch: this is a pitch envelope.',
        set: {
          'filter.env': 0.6,
          'fenv.attack': 0,
          'fenv.decay': 2.5,
          'fenv.sustain': 0,
          'fenv.release': 2.5,
        },
        notes: {
          'filter.env':
            'only a little, lifting the pitch about half an octave at the start of each hit. More and it becomes a laser “pew”.',
          'fenv.decay': 'the pitch falls back in under 20 ms, the speed of the chirp.',
          'fenv.release': 'the pitch always settles on the key’s note.',
        },
        listen: 'compare with the step before. The plain “bip” has become a woody, dry “tock”.',
      },
    ],
    context: {
      'filter.res':
        'At 10 the filter oscillates by itself. It is the only sound source in this patch.',
      'filter.kbd':
        'At 10 the cutoff follows the keys exactly, so the clave can be played in tune.',
      'filter.cutoff': 'The tuning knob. One panel unit is almost exactly an octave.',
      'filter.env':
        'The size of the chirp at the front of each hit. Because the filter is the oscillator, this is a pitch envelope.',
      'fenv.decay': 'The speed of the chirp.',
      'aenv.decay': 'The length of the hit.',
      'mix.oscA': 'At 0. Nothing feeds the filter.',
      'out.volume':
        'At 10 because the whistle is quiet. Turn it back to 7 before you bring any oscillator up in the mixer.',
    },
    tweaks: [
      {
        id: 'filter.env',
        try: 'Raise to 3',
        hear: 'The chirp grows to more than two octaves and the hit becomes a "pew", the zap of 70s electronic drums.',
      },
      {
        id: 'aenv.decay',
        try: 'Lengthen to 5 with RELEASE at 5',
        hear: 'A pure ringing tone, like a struck glass on high keys or a tuned tom on low ones.',
      },
      {
        id: 'filter.cutoff',
        try: 'Lower to 4',
        hear: 'Two octaves down: a hollow knock, closer to a woodblock or a small tom.',
      },
      {
        id: 'filter.res',
        try: 'Lower to 8.5',
        hear: 'The filter stops oscillating and the patch goes silent, because nothing else is feeding the filter.',
      },
    ],
  },
  {
    id: 'soft-pulse-pluck',
    name: 'Soft Pulse Pluck',
    ref: 'A gentle, rounded pluck for slow broken chords, like the pattern that carries Yazoo’s "Only You"',
    artist: 'Vince Clarke',
    tags: ['pluck', 'synth-pop', '80s'],
    level: 1,
    blurb: 'Gentle, rounded pluck for slow broken-chord patterns.',
    how: 'Vince Clarke used a Pro-One heavily on the first Yazoo album. This pluck is a narrowish pulse wave from Oscillator A with a triangle an octave above it from Oscillator B, which adds a soft, glassy top without any buzz. The filter starts low, and a medium-length envelope opens it on each note and lets it fall most of the way back, so every note starts clear and turns mellow. A slow LFO moves the pulse width a little, so repeated notes are never quite the same.',
    bpm: 100,
    riff: [
      [0, 57, 0.45],
      [0.5, 64, 0.45],
      [1, 60, 0.45],
      [1.5, 69, 0.45],
      [2, 64, 0.45],
      [2.5, 60, 0.45],
      [3, 67, 0.45],
      [3.5, 64, 0.45],
      [4, 53, 0.45],
      [4.5, 60, 0.45],
      [5, 57, 0.45],
      [5.5, 65, 0.45],
      [6, 60, 0.45],
      [6.5, 57, 0.45],
      [7, 64, 0.45],
      [7.5, 60, 0.45],
    ],
    steps: [
      {
        title: 'Pulse below, triangle above',
        module: 'osc',
        why: 'A narrowish pulse gives the pluck its reedy colour, and a triangle an octave above adds a soft, glassy top without any buzz.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 3.4,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '3',
          'oscB.freq': 0.04,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscA.pw':
            'a little reedier than a square (5). Towards 2 it gets thin and nasal; at 5 it is hollow.',
          'oscA.sync': 'normal register, in tune, running freely.',
          'oscB.tri':
            'almost no overtones, so it adds a clear upper octave with no fizz. The saw or pulse in its place would be much brighter.',
          'oscB.octave': 'one octave higher, a hair sharp.',
          'oscB.lo': 'audio rate, following the keys.',
        },
        listen: 'B is still silent in the mixer; the next step brings it in.',
      },
      {
        title: 'Pulse in front',
        module: 'mixer',
        why: 'The mixer sets how loud each oscillator is going into the filter. The pulse carries the note and the triangle clears the top.',
        set: {
          'mix.oscA': 8,
          'mix.oscB': 6,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscA': 'the pulse leads.',
          'mix.oscB':
            'how much upper octave you hear. Bring it up until the top of the sound clears, and stop before the octave stands out by itself.',
          'mix.noise': 'no noise.',
        },
        listen: 'a slightly brighter, glassier top on each note.',
      },
      {
        title: 'Low filter that follows the keys',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass. It starts low, so every note will settle mellow after the envelope opens it.',
        set: {
          'filter.cutoff': 4.4,
          'filter.res': 2,
          'filter.kbd': 7,
        },
        notes: {
          'filter.cutoff': 'where each note settles. Lower is rounder and more muted.',
          'filter.res': 'a little peak, no squelch.',
          'filter.kbd':
            'higher notes open the filter more, so the top of a broken chord is not duller than the bottom.',
        },
        listen: 'a warm, muted tone.',
      },
      {
        title: 'Open on each note, then fall most of the way back',
        module: 'env',
        why: 'The filter envelope is an ADSR (attack, decay, sustain, release) that opens the filter on each note and lets it fall most of the way back.',
        set: {
          'filter.env': 4.2,
          'fenv.attack': 0,
          'fenv.decay': 5.2,
          'fenv.sustain': 1.5,
          'fenv.release': 4.6,
        },
        notes: {
          'filter.env':
            'lifts the cutoff about three and a half octaves. This is how bright the start of each note is.',
          'fenv.attack': 'opens at once.',
          'fenv.decay': 'falls over about 200 ms, the length of the brightness.',
          'fenv.sustain': 'settles just above the resting cutoff.',
          'fenv.release': 'the tone closes gently after you let go.',
        },
        listen: 'a clear start that turns mellow, with no squelch.',
      },
      {
        title: 'Plucked volume shape',
        module: 'amp',
        why: 'The loudness envelope, also an ADSR, gives the pluck its shape: instant, then fading, with a short ring after the key comes up.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 6,
          'aenv.sustain': 2.5,
          'aenv.release': 5,
        },
        notes: {
          'aenv.attack': 'instant.',
          'aenv.decay':
            'the level falls over about 400 ms. This is the length of the pluck while a key is held.',
          'aenv.sustain': 'it settles at a quarter level.',
          'aenv.release': 'each note rings a little into the next.',
        },
        listen: 'play a slow broken chord and hear the notes overlap slightly.',
      },
      {
        title: 'A slow drift on the pulse width',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator) is a slow wave. Sent over the modulation section’s DIRECT bus (always on) to A’s pulse width, it gives PWM (pulse-width modulation): a slow shift in the tone.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 3.5,
          'mod.lfoAmt': 3.5,
          'mod.lfoRoute': 'direct',
          'mod.toAPw': 'direct',
        },
        notes: {
          'lfo.rate': 'a smooth cycle about every one and a half seconds.',
          'mod.lfoAmt': 'the width moves between about 29 % and 40 %.',
          'mod.toAPw': 'A’s pulse width listens to the DIRECT bus.',
        },
        listen:
          'repeated notes are never quite the same colour. Set AMOUNT LFO to 0 to hear them go static.',
      },
    ],
    context: {
      'oscA.pw': 'The basic colour of the pluck. 5 is hollow; towards 2 it gets thin and nasal.',
      'oscB.tri': 'A soft upper octave. The saw or pulse in its place would be much brighter.',
      'mix.oscB': 'How much upper octave you hear.',
      'filter.cutoff': 'Where each note settles. Lower is rounder and more muted.',
      'filter.env': 'How bright the start of each note is.',
      'fenv.decay': 'How long the brightness lasts.',
      'aenv.decay': 'The length of the pluck while a key is held.',
      'aenv.release': 'Lets each note ring into the next one.',
      'mod.lfoAmt': 'How far the LFO moves the pulse width.',
    },
    tweaks: [
      {
        id: 'oscA.pw',
        try: 'Open to 5',
        hear: 'A square wave: hollower and rounder, more like a clarinet.',
      },
      {
        id: 'fenv.decay',
        try: 'Move between 4 and 6.5',
        hear: 'Short gives a tight, muted pluck; long gives a slower "bow" on each note.',
      },
      {
        id: 'mix.oscB',
        try: 'Compare 0 with 6',
        hear: 'Without the triangle the pluck is plainer and sits lower. With it, a clear upper octave appears.',
      },
      {
        id: 'aenv.sustain',
        try: 'Raise to 7',
        hear: 'Held notes no longer die away, and the pluck turns into a soft organ.',
      },
    ],
  },
  {
    id: 'synthwave-saw-lead',
    name: 'Gliding Twin-Saw Lead',
    ref: 'Wide, bright twin saws with steady vibrato and slides between joined notes, as 2010s synthwave leads go',
    artist: 'Synthwave',
    tags: ['lead', 'synthwave', '2010s'],
    level: 1,
    blurb: 'Wide, bright lead with steady vibrato that slides between joined-up notes.',
    how: 'Synthwave takes its lead sounds from early-80s polysynths such as the Prophet-5, whose voice the Pro-1 shares. Two sawtooth waves at the same octave are detuned by about a fifth of a semitone, so they beat and sound wide. The filter is half open with a medium envelope, so each note starts bright and settles. A steady 5 Hz vibrato on both oscillators, and AUTO glide, which only slides between overlapping notes, make the line phrase like a singer or a guitarist.',
    bpm: 100,
    riff: [
      [0, 69, 1.05],
      [1, 72, 0.45],
      [1.5, 76, 1.4],
      [3, 74, 0.55],
      [3.5, 72, 0.45],
      [4, 67, 1.9],
      [6, 64, 1.05],
      [7, 67, 0.9],
    ],
    steps: [
      {
        title: 'Two saws, slightly apart',
        module: 'osc',
        why: 'Two saws at the same octave, detuned by a fifth of a semitone, beat against each other and sound wide. This is the basis of a big, bright lead. Sawtooth on for both, other waves off: two bright, buzzy saws.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0.14,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscB.octave': 'a normal lead register (octaves run 0 to 3).',
          'oscB.freq':
            'about a fifth of a semitone sharp. This is where the width comes from; further out beats faster and starts to sound out of tune.',
          'oscA.sync': 'both run freely and follow the keys.',
        },
        listen: 'B is silent in the mixer until the next step, so this is one plain saw for now.',
      },
      {
        title: 'Both up in the mixer',
        module: 'mixer',
        why: 'The mixer sets how loud each oscillator is going into the filter. Nearly equal levels give the widest sound.',
        set: {
          'mix.oscA': 8,
          'mix.oscB': 7,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscB':
            'both saws almost level. Pull OSC B down and the lead gets narrower and more focused.',
          'mix.noise': 'no noise.',
        },
        listen: 'hold a note and hear the slow beating between the two saws.',
      },
      {
        title: 'Half-open filter with a medium envelope',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass with an ADSR envelope (attack, decay, sustain, release). Half open with a medium envelope, each note starts bright and settles without going dull.',
        set: {
          'filter.cutoff': 5.6,
          'filter.res': 2.5,
          'filter.env': 3.5,
          'filter.kbd': 6,
          'fenv.attack': 0,
          'fenv.decay': 5.6,
          'fenv.sustain': 4,
          'fenv.release': 4.8,
        },
        notes: {
          'filter.cutoff': 'the settled brightness of the lead.',
          'filter.res': 'a small peak for a little edge.',
          'filter.env':
            'lifts the cutoff nearly three octaves at the start of each separately played note.',
          'fenv.sustain': 'bright at once, falling over about 300 ms to a moderate level.',
          'fenv.release': 'gentle close after you let go; high notes stay bright.',
        },
        listen: 'a bright start that settles into a warm, still-clear tone.',
      },
      {
        title: 'Held volume with a soft edge',
        module: 'amp',
        why: 'The loudness envelope, also an ADSR, holds long notes and gives phrases a short tail.',
        set: {
          'aenv.attack': 1.5,
          'aenv.decay': 5,
          'aenv.sustain': 8.5,
          'aenv.release': 5,
        },
        notes: {
          'aenv.attack': 'a few milliseconds, just enough to take the click off.',
          'aenv.sustain': 'held notes stay almost at full level.',
          'aenv.release': 'each phrase ends with a short tail rather than a hard stop.',
        },
        listen: 'long notes that sing evenly, and a slight ring when you lift off.',
      },
      {
        title: 'Vibrato on both oscillators',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator) adds vibrato through the modulation section’s DIRECT bus (always on). It goes to both oscillators so the saws stay the same distance apart.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 7,
          'mod.lfoAmt': 0.9,
          'mod.lfoRoute': 'direct',
          'mod.toAFreq': 'direct',
          'mod.toBFreq': 'direct',
        },
        notes: {
          'lfo.rate': 'a smooth wobble about five times a second, a singer’s vibrato speed.',
          'mod.lfoAmt':
            'small, about a fifth of a semitone either way. The scale is uneven: 2 is about a semitone.',
          'mod.toBFreq':
            'both pitches move together. On one only, the vibrato would sound like detune.',
        },
        listen:
          'a steady shimmer on held notes. Set AMOUNT LFO to 0 and the lead sounds flat and static.',
      },
      {
        title: 'AUTO glide',
        module: 'glide',
        why: 'Glide makes the pitch slide between notes. AUTO is the Pro-1’s name for legato glide: it only slides when you press a key before releasing the last one.',
        set: {
          'glide.rate': 2.2,
          'glide.mode': 'auto',
          'mode.retrig': false,
        },
        notes: {
          'glide.rate': 'a quick slide. Higher is a slower, more obvious swoop.',
          'glide.mode': 'only overlapping notes slide.',
          'mode.retrig': 'overlapping notes do not restart the envelopes, so they share one.',
        },
        listen:
          'in the riff, joined-up notes slide and stay settled; separate ones jump and get a fresh bright start. That is what makes the line phrase like a singer or guitarist.',
      },
    ],
    context: {
      'oscB.freq': 'The detune between the saws. This is where the width comes from.',
      'filter.cutoff': 'The settled brightness of the lead.',
      'filter.env': 'How much brighter the start of each separately played note is.',
      'mod.lfoAmt':
        'The depth of the vibrato. The scale is not even: 0.9 is a fifth of a semitone, 2 is about a semitone.',
      'lfo.rate': 'The speed of the vibrato.',
      'mod.toBFreq':
        'Sends the same vibrato to Oscillator B, so the two saws stay the same distance apart.',
      'glide.mode': 'AUTO: only overlapping notes slide.',
      'glide.rate': 'How long a slide takes.',
    },
    tweaks: [
      {
        id: 'mod.lfoRoute',
        try: 'Flip LFO ROUTE to WHEEL, set OSC A FREQ and OSC B FREQ to WH, and raise LFO AMOUNT to 2',
        hear: 'No vibrato until you push the mod wheel, so you can add it to long notes only.',
      },
      {
        id: 'oscB.octave',
        try: 'Set Oscillator B to octave 3',
        hear: 'An octave on top: thinner and more piercing, and the beating is harder to hear.',
      },
      {
        id: 'filter.cutoff',
        try: 'Sweep between 4.5 and 7 while the riff plays',
        hear: 'From a rounded, distant lead to a bright, buzzing one.',
      },
      {
        id: 'oscB.freq',
        try: 'Raise to 0.4',
        hear: 'The beating speeds up and the lead starts to sound out of tune.',
      },
    ],
  },
  {
    id: 'prophet-brass-lead',
    name: 'Swelling Brass Lead',
    ref: 'Bold brass whose tone rises into each note instead of snapping open, an early-1980s Prophet-5 sound',
    artist: 'Prophet-style brass',
    tags: ['lead', 'brass', '80s'],
    level: 2,
    blurb: 'Bold brass-like lead whose tone rises into each note instead of snapping open.',
    how: 'A brass player’s note starts dull and brightens over a few hundredths of a second as the air pressure builds. The filter envelope copies that: its ATTACK is slowed to about 40 ms, so the cutoff rises into each note. The tone is a sawtooth plus a pulse wave whose width is moved slowly by the LFO, which thickens the pair in the way a section of players thickens one line. The Pro-1 has the same oscillators, filter and envelopes as one voice of a Prophet-5, the synth that made this kind of brass sound common on early-80s records.',
    bpm: 112,
    riff: [
      [0, 60, 0.7],
      [0.75, 60, 0.2],
      [1, 63, 0.45],
      [1.5, 65, 0.9],
      [2.5, 67, 0.45],
      [3, 70, 0.95],
      [4, 67, 0.7],
      [4.75, 67, 0.2],
      [5, 65, 0.45],
      [5.5, 63, 0.9],
      [6.5, 60, 1.4],
    ],
    steps: [
      {
        title: 'Saw plus pulse',
        module: 'osc',
        why: 'A saw plus a pulse at the same octave: the saw gives the buzz of brass and the pulse fills in underneath it.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 5,
          'oscB.octave': '2',
          'oscB.freq': 0.08,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscA.freq': 'a bright saw in the lead register (octaves run 0 to 3).',
          'oscA.sync': 'A runs freely.',
          'oscB.pw': 'a square wave, hollow and full.',
          'oscB.octave': 'the same octave, a hair sharp, for gentle beating.',
          'oscB.lo': 'audio rate, following the keys.',
        },
        listen: 'B is still silent in the mixer, so this is a single saw for now.',
      },
      {
        title: 'Mix',
        module: 'mixer',
        why: 'The mixer sets how loud each oscillator is going into the filter. The saw leads slightly.',
        set: {
          'mix.oscA': 8,
          'mix.oscB': 7,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscA': 'the saw’s buzz is the front of the sound.',
          'mix.oscB': 'the square fills in just underneath.',
          'mix.noise': 'no noise.',
        },
        listen: 'a thicker, fuller tone with a slow beating between the two.',
      },
      {
        title: 'Move Oscillator B’s pulse width',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator) moves Oscillator B’s pulse width through the modulation section’s DIRECT bus (always on). This PWM (pulse-width modulation) thickens the pair, the way a section of players thickens one line.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 5.2,
          'mod.lfoAmt': 5,
          'mod.lfoRoute': 'direct',
          'mod.toBPw': 'direct',
        },
        notes: {
          'lfo.rate': 'a smooth swing a little under twice a second.',
          'mod.lfoAmt': 'the width swings about 11 % either side of square.',
          'mod.toBPw': 'B’s pulse width listens to the DIRECT bus.',
        },
        listen:
          'a slow thickening, as if a second player had joined in. Set AMOUNT LFO to 0 to compare.',
      },
      {
        title: 'A filter that rises into the note',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass. A brass note starts dull and brightens as the air pressure builds; the filter envelope, an ADSR (attack, decay, sustain, release), copies that.',
        set: {
          'filter.cutoff': 3.8,
          'filter.res': 1,
          'filter.env': 5.5,
          'filter.kbd': 6,
          'fenv.attack': 3.8,
          'fenv.decay': 5.6,
          'fenv.sustain': 5.5,
          'fenv.release': 4,
        },
        notes: {
          'filter.res': 'a dull starting point for each note, no peak.',
          'filter.env': 'at the top of the rise the filter opens about four and a half octaves.',
          'fenv.attack':
            'the key setting. The cutoff climbs to its peak instead of jumping. About 40 ms sounds like a trumpet; longer is a slow horn swell.',
          'fenv.sustain': 'held notes stay fairly bright after the swell.',
          'fenv.release': 'short close; high notes stay bright.',
        },
        listen: '“bwah” at the front of each note, where a zero attack would give “dat”.',
      },
      {
        title: 'Firm volume shape',
        module: 'amp',
        why: 'The loudness envelope gives a firm shape that lets the filter rise be heard.',
        set: {
          'aenv.attack': 2.5,
          'aenv.decay': 5,
          'aenv.sustain': 9,
          'aenv.release': 4,
        },
        notes: {
          'aenv.attack':
            'the volume is up before the filter has finished rising, so you hear the swell in tone, not in level.',
          'aenv.sustain': 'held notes stay nearly at full level.',
          'aenv.release': 'a short tail.',
        },
        listen: 'a solid, even note with the brightness swelling in at the front.',
      },
      {
        title: 'Retrigger every note',
        module: 'mode',
        why: 'The MODE section decides how key presses fire the envelopes. The rising filter is the whole character of this sound, so every note needs it.',
        set: {
          'mode.retrig': true,
        },
        notes: {
          'mode.retrig':
            'every key press restarts both envelopes, including notes played with overlapping fingers.',
        },
        listen:
          'play a legato phrase. Every note gets its own “bwah”. Switch RETRIG off and the overlapped notes arrive already bright.',
      },
    ],
    context: {
      'fenv.attack':
        'The brass "bwah". Around 40 ms sounds like a trumpet; longer sounds like a slow horn swell.',
      'filter.env':
        'How far the filter opens at the top of the rise: 5.5 is about four and a half octaves.',
      'fenv.sustain': 'How bright a held note stays after the first swell.',
      'filter.cutoff': 'The dull starting point of each note.',
      'mod.lfoAmt': 'How far the LFO moves Oscillator B’s pulse width.',
      'mod.toBPw': 'Connects the DIRECT bus (carrying the LFO) to Oscillator B’s pulse width.',
      'lfo.rate': 'The speed of the thickening movement.',
      'mode.retrig': 'Gives every note its own filter rise.',
    },
    tweaks: [
      {
        id: 'fenv.attack',
        try: 'Compare 0 with 3.8, then try 6',
        hear: 'At 0 it is a hard synth stab. At 3.8 it is brass. At 6 the rise takes a quarter of a second and sounds like a slow horn swell.',
      },
      {
        id: 'filter.env',
        try: 'Move between 3.5 and 7',
        hear: 'From a muted, flugelhorn-like tone to a bright, blaring one.',
      },
      {
        id: 'mod.lfoAmt',
        try: 'Compare 0 with 5',
        hear: 'At 0 the tone is static. At 5 it slowly shifts and sounds thicker.',
      },
      {
        id: 'oscB.octave',
        try: 'Drop Oscillator B to octave 1',
        hear: 'An octave underneath, like a trombone doubling the trumpet line.',
      },
    ],
  },
  {
    id: 'feedback-drive-bass',
    name: 'Feedback-Driven Sequencer Bass',
    ref: 'Thick, overloaded sixteenth-note bass that seems to strain a small amp, from late-1980s industrial',
    artist: 'Industrial',
    tags: ['bass', 'industrial', '80s', 'patch'],
    level: 3,
    blurb:
      'Thick, overloaded sixteenth-note bass that sounds as if it is being pushed through a small amplifier.',
    how: 'Two kinds of overload make this bass heavy. First, both oscillators are turned up so far in the mixer that the filter input cannot take them cleanly, which flattens the tops of the waves. Then a cable takes AUDIO OUT back into the EXT input, so the sound goes round the filter and amplifier a second time. That feedback raises the level, fills out the low end and pushes the filter input further into overload. With a cable in EXT the noise generator is switched out, and the NOISE/EXT knob becomes the amount of feedback.',
    bpm: 112,
    riff: [
      [0, 40, 0.2],
      [0.25, 40, 0.2],
      [0.75, 40, 0.2],
      [1, 43, 0.2],
      [1.5, 40, 0.2],
      [2, 40, 0.2],
      [2.25, 40, 0.2],
      [2.75, 50, 0.2],
      [3, 40, 0.2],
      [3.5, 38, 0.4],
    ],
    steps: [
      {
        title: 'Low saw, narrow pulse an octave above',
        module: 'osc',
        why: 'A low saw gives the weight and a narrow pulse an octave above adds a hard, nasal upper edge.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 3,
          'oscB.octave': '2',
          'oscB.freq': 0.1,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscA.freq': 'a bright saw in the bass register (octaves run 0 to 3).',
          'oscA.sync': 'A runs freely.',
          'oscB.pw': 'narrower than a square, thin and nasal.',
          'oscB.octave': 'an octave above A, a hair sharp.',
          'oscB.lo': 'audio rate, following the keys.',
        },
        listen: 'B is still silent in the mixer; this is the low saw on its own.',
      },
      {
        title: 'Run the mixer hot',
        module: 'mixer',
        why: 'The mixer is run hot: together the two oscillators are more than the filter input can take cleanly, which flattens the tops of the waves and thickens the tone.',
        set: {
          'mix.oscA': 9,
          'mix.oscB': 8,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscA': 'high, to drive the filter input hard.',
          'mix.oscB': 'also high. The overload depends on the two levels added together.',
          'mix.noise': 'nothing yet. With a cable later this knob changes job.',
        },
        listen:
          'compare with both knobs at 5. That is cleaner and much smaller; this is thick and slightly crushed.',
      },
      {
        title: 'Resonant filter with a short envelope',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass with an ADSR envelope (attack, decay, sustain, release). A resonant peak and a short envelope make it a hard sequencer bass.',
        set: {
          'filter.cutoff': 5.2,
          'filter.res': 5,
          'filter.env': 5,
          'filter.kbd': 4,
          'fenv.attack': 0,
          'fenv.decay': 4.6,
          'fenv.sustain': 3.5,
          'fenv.release': 3,
        },
        notes: {
          'filter.cutoff': 'the settled tone of each note.',
          'filter.res':
            'a hard peak. The feedback coming next works against it, so it is set higher than you might expect.',
          'fenv.decay':
            'from an instant attack, each note opens four octaves and falls back in about 120 ms, a bright front edge.',
          'fenv.release':
            'held notes stay moderately bright and close quickly. KEYBOARD AMOUNT 4 adds slight key tracking.',
        },
        listen: 'a hard, fairly clean sequencer bass.',
      },
      {
        title: 'Patch AUDIO OUT into EXT',
        module: 'patch',
        why: 'A cable takes AUDIO OUT back into the EXT input, so the sound goes round the filter and amplifier a second time. That feedback raises the level, fills out the low end and pushes the filter input further into overload. Cable AUDIO OUT → EXT: with a cable in EXT the noise generator is switched out.',
        set: {
          'mix.noise': 7,
          'out.volume': 6,
        },
        notes: {
          'mix.noise':
            'now the feedback amount, not noise. The jack has no depth of its own. Higher gives more level, low end and overload.',
          'out.volume':
            'down from 7 to make up for the extra level. Put it back when you remove the cable.',
        },
        cables: [['j.audioOut', 'j.ext']],
        listen:
          'the level jump and the low end fill out, with the ringing of the resonance held back a little.',
      },
      {
        title: 'Short, hard volume shape',
        module: 'amp',
        why: 'The loudness envelope gives a short, hard shape so the sixteenth notes are clipped.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 7,
          'aenv.release': 2.6,
        },
        notes: {
          'aenv.attack': 'instant.',
          'aenv.sustain': 'a small drop after the bright front, then a steady level.',
          'aenv.release': 'very short, so notes stop dead.',
        },
        listen:
          'tight, overloaded sixteenths with clean gaps between them. Turn NOISE/EXT from 7 down to 0 while the line plays to hear the feedback leave.',
      },
    ],
    context: {
      'mix.noise':
        'With the cable in EXT this is the feedback amount, not the noise level. Higher settings give more level, more low end and more overload.',
      'mix.oscA': 'High, to drive the filter input hard.',
      'mix.oscB': 'Also high. The overload depends on the two levels added together.',
      'oscB.octave':
        'An octave above Oscillator A, so the bass has a hard upper edge as well as weight.',
      'filter.cutoff': 'The settled tone of each note.',
      'filter.res':
        'A hard peak at the cutoff. Feedback works against this peak, so it is set higher than you would expect.',
      'fenv.decay': 'The length of the bright front of each note.',
      'out.volume':
        'Turned down to 6 because feedback makes the patch louder. Put it back to 7 when you remove the cable.',
      'aenv.release': 'Very short, so the notes are clipped.',
    },
    tweaks: [
      {
        id: 'mix.noise',
        try: 'Move between 0 and 10 while the riff plays',
        hear: 'At 0 there is no feedback, and the bass is quieter and a little brighter. Towards 10 it gets louder, heavier in the low end and more squashed.',
      },
      {
        id: 'filter.res',
        try: 'Raise to 8, then turn NOISE/EXT to 0 and back',
        hear: 'With no feedback the filter rings sharply on every note. Bring the feedback back and the ringing is pulled down into the body of the sound.',
      },
      {
        id: 'oscB.octave',
        try: 'Set Oscillator B to octave 1',
        hear: 'Both oscillators at the same octave: heavier and rounder, with less of an edge.',
      },
      {
        id: 'filter.cutoff',
        try: 'Sweep between 3.5 and 6.5',
        hear: 'From a muffled throb to a bright, tearing bass.',
      },
    ],
  },
  {
    id: 'triangle-sub-bass',
    name: 'Triangle Sub Bass',
    ref: 'A deep, nearly pure bass with a soft knock on each note, for 1990s hip-hop and R&B',
    artist: '90s hip-hop',
    tags: ['bass', 'hip-hop', '90s'],
    level: 1,
    blurb:
      'Deep, smooth bass that is nearly a pure tone, with a soft knock at the start of each note.',
    how: 'Sub bass is close to a pure tone: a lot of low end and almost no buzz. The nearest shape the Pro-1 has is Oscillator B’s triangle, so that carries the sound. By itself it would vanish on small speakers, so a quiet square wave from Oscillator A at the same pitch adds a few overtones that mark the note. A low filter keeps those in check, and a very short filter envelope puts a soft knock on the front of each note. AUTO glide slides between overlapping notes.',
    bpm: 88,
    riff: [
      [0, 41, 1.4],
      [1.5, 41, 0.45],
      [2, 44, 1.05],
      [3, 39, 0.45],
      [3.5, 41, 0.45],
    ],
    steps: [
      {
        title: 'Triangle for the weight, square for the outline',
        module: 'osc',
        why: 'Sub bass is close to a pure tone: lots of low end, almost no buzz. Oscillator B’s triangle carries it, and a square from Oscillator A at the same pitch will mark the note on small speakers.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': 0,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscB.tri':
            'in tune, the closest shape the Pro-1 has to a pure tone, in the bass register (octaves run 0 to 3).',
          'oscB.lo': 'audio rate, following the keys.',
          'oscB.octave': 'a square at exactly the same pitch, so there is no beating.',
          'oscA.sync': 'A runs freely.',
        },
        listen: 'B is still silent in the mixer, so you hear the square on its own for now.',
      },
      {
        title: 'Mostly triangle',
        module: 'mixer',
        why: 'The mixer sets how loud each oscillator is going into the filter. The triangle is nearly all of the sound.',
        set: {
          'mix.oscA': 3.5,
          'mix.oscB': 10,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscB': 'the triangle full up, for weight.',
          'mix.oscA':
            'only a little square, so the note can be heard on small speakers. At 0 the bass is felt more than heard.',
          'mix.noise': 'no noise.',
        },
        listen: 'turn OSC A to 0 and back. It adds a slight edge that lets you follow the pitch.',
      },
      {
        title: 'Low filter',
        module: 'filter',
        why: 'The filter is a 24 dB per octave low-pass. Set low, it keeps the square’s overtones in check.',
        set: {
          'filter.cutoff': 3.2,
          'filter.res': 0.5,
          'filter.kbd': 4,
        },
        notes: {
          'filter.cutoff': 'only the first few overtones of the square get through.',
          'filter.res': 'almost no peak, keeping the low end smooth.',
          'filter.kbd': 'higher notes open the filter a little.',
        },
        listen: 'the edge from the square gets softer and rounder.',
      },
      {
        title: 'A soft knock at the front',
        module: 'env',
        why: 'The filter envelope is an ADSR (attack, decay, sustain, release). A very short one opens the filter for an instant and shuts it again: a soft knock.',
        set: {
          'filter.env': 3,
          'fenv.attack': 0,
          'fenv.decay': 3.8,
          'fenv.sustain': 0,
          'fenv.release': 3.5,
        },
        notes: {
          'filter.env': 'the size of the knock. More gives a clickier front.',
          'fenv.decay': 'open at once, shut again in about 60 ms. This is the length of the knock.',
          'fenv.sustain': 'held notes go back to the smooth low tone.',
          'fenv.release': 'short.',
        },
        listen: 'a muffled “b” on the front of each separately played note.',
      },
      {
        title: 'Long, even volume',
        module: 'amp',
        why: 'The loudness envelope, also an ADSR, keeps long notes even.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 6.5,
          'aenv.sustain': 8,
          'aenv.release': 4.2,
        },
        notes: {
          'aenv.attack': 'instant, lined up with the knock.',
          'aenv.sustain': 'a slow, slight drop to a high level, so held notes stay nearly level.',
          'aenv.release': 'about a tenth of a second, so notes do not click off.',
        },
        listen: 'long, steady notes that fill the low end.',
      },
      {
        title: 'AUTO glide',
        module: 'glide',
        why: 'Glide makes the pitch slide between notes. AUTO is the Pro-1’s name for legato glide: only overlapping notes slide.',
        set: {
          'glide.rate': 3,
          'glide.mode': 'auto',
          'mode.retrig': false,
        },
        notes: {
          'glide.rate': 'about a quarter of a second per slide.',
          'glide.mode': 'separate notes jump; overlapping ones slide.',
          'mode.retrig': 'a slid note does not restart the envelopes, so it has no new knock.',
        },
        listen:
          'in the riff one note is held over into the next, and the pitch leans down into it.',
      },
    ],
    context: {
      'oscB.tri':
        'The triangle is the closest the Pro-1 gets to a pure tone. It is nearly all of this sound.',
      'mix.oscA':
        'A little square wave so the note can be heard on small speakers. At 0 the bass is felt more than heard.',
      'filter.cutoff': 'Limits how much of the square’s edge gets through.',
      'filter.env': 'The size of the knock at the front of each note.',
      'fenv.decay': 'The length of the knock.',
      'glide.rate': 'How long a slide takes.',
      'glide.mode': 'AUTO: only overlapping notes slide.',
      'aenv.sustain': 'High, so long notes hold their level.',
    },
    tweaks: [
      {
        id: 'mix.oscA',
        try: 'Move between 0 and 7',
        hear: 'From a pure, deep hum to a hollow, more audible bass.',
      },
      {
        id: 'filter.env',
        try: 'Raise to 5.5',
        hear: 'The knock becomes a definite click, which helps the bass cut through a busy track.',
      },
      {
        id: 'glide.rate',
        try: 'Raise to 5',
        hear: 'Long, lazy slides of about three quarters of a second between overlapping notes.',
      },
      {
        id: 'oscB.octave',
        try: 'Set Oscillator B to octave 0',
        hear: 'The triangle drops an octave below the square. On most speakers you will feel it more than hear it.',
      },
    ],
  },
  {
    id: 'dark-swell-pad',
    name: 'Dark Swelling Pad',
    ref: 'The dark, slow-swelling Prophet-5 chord that hangs under Phil Collins’s "In the Air Tonight"',
    artist: 'Phil Collins',
    tags: ['pad', 'pop', '80s'],
    level: 2,
    blurb:
      'Slow, dark, sustained tone that fades in, brightens a little and hangs on after the key is released.',
    how: 'The slow, dark chords on that record were played on a Prophet-5. The Pro-1 has the same kind of voice but only one of them, so this is a single line of that pad: play it slowly, or record it several times to build chords. Two saws an octave apart go through a filter that is almost closed. Both envelopes have attacks of well over half a second, so each note fades in and brightens slightly after it starts, and a release of more than a second lets each note hang over into the next. A very slow LFO drifts the cutoff so that held notes do not sit still.',
    bpm: 96,
    riff: [
      [0, 50, 3.9],
      [4, 53, 3.9],
      [8, 48, 3.9],
      [12, 45, 3.9],
    ],
    steps: [
      {
        title: 'Two saws an octave apart',
        module: 'osc',
        why: 'Two sawtooth oscillators an octave apart are the raw material for a dark pad: plenty of harmonics for the filter to work on, and enough low end to give the line weight.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0.1,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscA.saw':
            'octaves run 0 to 3 here, and 1 is an octave below where the synth starts. This is the root and the weight of the pad. Pulse and SYNC stay off, FREQUENCY at 0.',
          'oscB.octave':
            'an octave above A, to give the dark tone some definition. Triangle and pulse off; low frequency at NORMAL and keyboard on, so it plays as an ordinary second oscillator.',
          'oscB.freq':
            'a tenth of a semitone sharp. Too little to sound out of tune, enough to make the two saws drift slowly against each other.',
        },
        listen:
          'only Oscillator A is in the mixer so far, so you hear one bright saw an octave down. Oscillator B joins in the next step.',
      },
      {
        title: 'Lower octave in front',
        module: 'mixer',
        why: 'The mixer sets how much of each oscillator reaches the filter. The low saw carries the weight and the upper one adds definition.',
        set: {
          'mix.oscA': 8,
          'mix.oscB': 6.5,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscA': 'the lower octave stays in front, so the pad has a solid bottom.',
          'mix.oscB':
            'the upper saw a little behind. Turn it up and the pad gets brighter and more obviously two notes; turn it down and it goes plainer.',
          'mix.noise': 'no white noise; this is a clean tone.',
        },
        listen:
          'hold a note. With B a tenth of a semitone sharp the two saws beat slowly, a gentle swirl in the tone. Turn OSC B to 0 and back to hear it come and go.',
      },
      {
        title: 'Nearly closed filter',
        module: 'filter',
        why: 'The filter is where the pad gets dark. The Pro-1’s is a 24 dB per octave low-pass: it keeps the lows and cuts the highs steeply, so a low cutoff takes away most of the buzz of the saws.',
        set: {
          'filter.cutoff': 4,
          'filter.res': 1.5,
          'filter.kbd': 5,
        },
        notes: {
          'filter.cutoff':
            'nearly closed. What is left is a dark hum. This is the first knob to reach for: higher is brighter and more present, lower is duller and further back.',
          'filter.res':
            'a small boost at the cutoff point. It gives the hum a slight edge without making it squelchy.',
          'filter.kbd':
            'half key tracking, as the synth starts. Higher notes open the filter a little so the top of the range does not go muffled.',
        },
        listen: 'sweep CUTOFF from 7 down to 4 while holding a note and hear the buzz drain out.',
      },
      {
        title: 'Slow brightening',
        module: 'env',
        why: 'The filter envelope is an ADSR (attack, decay, sustain, release) that pushes the cutoff up each time a note starts. Here it is slow and small, so the tone opens a little after the note has begun.',
        set: {
          'filter.env': 2.5,
          'fenv.attack': 7.5,
          'fenv.decay': 7,
          'fenv.sustain': 6,
          'fenv.release': 6.5,
        },
        notes: {
          'filter.env':
            'how far the envelope lifts the cutoff, about two octaves at the peak. More makes the swell brighter; less keeps it dark throughout.',
          'fenv.attack':
            'the cutoff takes nearly a second to reach its peak, so the brightening creeps in rather than hitting.',
          'fenv.sustain':
            'it then eases back over about a second and settles most of the way up while the key is held.',
          'fenv.release':
            'after you let go the tone closes slowly. You will hear this once the volume release is lengthened in the next step.',
        },
        listen:
          'hold a key and hear the tone open over the first second, then dip slightly. Set ATTACK to 0 to compare: the brightness then jumps in at the front.',
      },
      {
        title: 'Fade in, long fade out',
        module: 'amp',
        why: 'The loudness envelope shapes volume over time. A pad wants no front edge and a long tail, so notes blur into each other.',
        set: {
          'aenv.attack': 7,
          'aenv.decay': 5,
          'aenv.sustain': 10,
          'aenv.release': 6.8,
        },
        notes: {
          'aenv.attack':
            'each note fades in over about half a second. Shorter turns it into an organ; longer makes it hard to play in time.',
          'aenv.sustain':
            'with sustain at full, the decay has nothing to do; the note holds its full level while the key is down.',
          'aenv.release':
            'the note fades for over a second after you let go, covering the gap before the next one. The slow filter release from the last step is now heard as the tail darkening.',
        },
        listen:
          'play slow notes one after another. Each is still fading as the next fades in, so the line sounds joined up.',
      },
      {
        title: 'A slow drift on the cutoff',
        module: 'mod',
        why: 'An LFO (low-frequency oscillator, a wave too slow to hear as a pitch) nudges the cutoff up and down so held notes do not sit still. On the Pro-1 you route it in the modulation section: a source gets an AMOUNT and a bus, and a destination switch picks that bus.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 2.2,
          'mod.lfoAmt': 2.5,
          'mod.lfoRoute': 'direct',
          'mod.toFilter': 'direct',
        },
        notes: {
          'lfo.tri': 'a smooth up-and-down shape, with no jumps or ramps.',
          'lfo.rate':
            'one cycle about every three and a half seconds. Slow enough to feel like drift rather than wobble.',
          'mod.lfoAmt':
            'the cutoff moves about a third of an octave either way. More gives an obvious sweep; less is barely there.',
          'mod.toFilter':
            'DIRECT is the always-on bus (WHEEL only works as you push the mod wheel), and the FILTER switch at DIR listens to it.',
        },
        listen:
          'hold one note for ten seconds. The tone gets slightly brighter and darker in a slow cycle.',
      },
    ],
    context: {
      'oscB.octave': 'An octave above Oscillator A. It gives the dark tone some definition.',
      'filter.cutoff':
        'Low, which is what makes the pad dark. This is the first knob to reach for.',
      'filter.env': 'How far the tone opens after each note starts.',
      'fenv.attack': 'How long the brightening takes.',
      'aenv.attack': 'The fade-in. Shorter settings make it an organ, not a pad.',
      'aenv.release': 'The fade-out after the key is released. It covers the gap between notes.',
      'mod.lfoAmt': 'How far the cutoff drifts.',
      'lfo.rate': 'The speed of the drift.',
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Open slowly to 5.5 over several notes',
        hear: 'The pad comes forward and turns from a dark hum into a bright string-like tone.',
      },
      {
        id: 'aenv.attack',
        try: 'Compare 3 with 8',
        hear: 'At 3 notes start almost at once. At 8 they take over a second to arrive.',
      },
      {
        id: 'mod.lfoAmt',
        try: 'Raise to 5',
        hear: 'The drift grows to more than an octave each way and becomes a slow, obvious sweep.',
      },
      {
        id: 'mod.toBPw',
        try: 'Switch Oscillator B’s saw off and its pulse on, then flip OSC B PW to DIR',
        hear: 'The same slow LFO now also moves Oscillator B’s pulse width, which adds a gentle chorus-like motion to the upper octave.',
      },
    ],
  },
  {
    id: 'two-octave-power-down',
    name: 'Two-Octave Power-Down',
    ref: 'A tone starting two octaves high and sinking as it darkens and fades, the early-1980s arcade power-down',
    artist: 'Patch-cable trick',
    tags: ['fx', 'sci-fi', '80s', 'patch'],
    level: 2,
    blurb:
      'Hold a key: a two-note tone starts two octaves high and sinks to rest while it darkens and fades.',
    how: 'The OSC CV jack bends both oscillators by the same amount at once, without using the modulation matrix. Here Oscillator B is tuned a fifth above Oscillator A, and a cable sends the filter envelope into OSC CV. Each note starts two octaves sharp and sinks to the played pitch over a few seconds, fast at first and then slower, with the fifth staying a fifth all the way down. The same envelope closes the filter as it goes, and the volume fades on a similar curve, so the sound winds down like a machine losing power.',
    bpm: 120,
    riff: [
      [0, 48, 7.5],
      [8, 43, 7.5],
    ],
    steps: [
      {
        title: 'A fifth between the oscillators',
        module: 'osc',
        why: 'A two-note tone, root and fifth, gives the power-down its machine-like, slightly hollow character, and keeps the interval clear as it falls.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 5,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscA.pw':
            'both waveforms added together. The saw brings buzz and the square (a pulse at width 5) adds a hollow body. OCTAVE 2 and FREQUENCY 0 leave it at the usual pitch; SYNC off.',
          'oscB.saw':
            'seven semitones, a fifth above Oscillator A at the same octave. Triangle and pulse off.',
          'oscB.lo': 'it stays an audio oscillator and follows the keys.',
        },
        listen:
          'only Oscillator A is in the mixer so far, so you hear a single buzzy note. The fifth joins in the next step.',
      },
      {
        title: 'Mix',
        module: 'mixer',
        why: 'The mixer balance decides whether you hear one coloured note or two separate ones. Here Oscillator A leads and the fifth sits a little behind it.',
        set: {
          'mix.oscA': 8,
          'mix.oscB': 6,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscA': 'the root, in front.',
          'mix.oscB':
            'the fifth, slightly lower so it reads as part of the tone. Raise it to make the interval more obvious.',
          'mix.noise': 'no noise.',
        },
        listen:
          'a bare, organ-like fifth with no movement yet. Turn OSC B to 0 and back up to hear the interval appear.',
      },
      {
        title: 'Patch FILTER ENV into OSC CV',
        module: 'patch',
        why: 'One cable makes the whole fall. The filter envelope is an ADSR (attack, decay, sustain, release) voltage, and patching it into OSC CV (the oscillators’ pitch control voltage input) bends both oscillators together, outside the modulation matrix. Cable FILTER ENV → OSC CV: the jack has a fixed depth of 24 semitones for a full envelope, so each note starts two octaves up. Both oscillators move by the same amount, so the fifth stays a fifth all the way down.',
        set: {
          'fenv.attack': 0,
          'fenv.decay': 8.5,
          'fenv.sustain': 0,
          'fenv.release': 6,
        },
        notes: {
          'fenv.attack': 'the note starts at the top of the fall.',
          'fenv.decay':
            'the length of the fall, fast at first then slower. About an octave is gone in the first second; after three seconds it is within a couple of semitones.',
          'fenv.sustain':
            'the fall ends on the played note. At 5 it would stay parked an octave sharp.',
          'fenv.release': 'if you let go early, the envelope keeps falling from where it was.',
        },
        cables: [['j.filterEnv', 'j.oscCv']],
        listen: 'hold a key and hear the pitch dive, then slow as it settles.',
      },
      {
        title: 'Let the same envelope close the filter',
        module: 'filter',
        why: 'Now the same envelope also sweeps the filter, so the tone darkens as the pitch sinks, like a motor running down.',
        set: {
          'filter.cutoff': 4,
          'filter.res': 3,
          'filter.env': 4.5,
          'filter.kbd': 5,
        },
        notes: {
          'filter.cutoff':
            'where the tone comes to rest. The Pro-1’s 24 dB low-pass filter cuts the highs steeply above it, so the end of the fall is dull.',
          'filter.env':
            'about three and a half octaves of extra cutoff at the start, falling on the same 3.9 s curve as the pitch. More makes the top of the fall brighter.',
          'filter.res':
            'a moderate peak at the cutoff that moves down with the sweep, giving it a slightly vocal edge.',
          'filter.kbd':
            'half key tracking, so high notes come to rest a little brighter than low ones.',
        },
        listen: 'bright and buzzy at the top, closing to a dark hum as it settles.',
      },
      {
        title: 'Fade as it falls',
        module: 'amp',
        why: 'The loudness envelope fades the sound on a similar curve, so pitch, brightness and volume all wind down together.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 8.8,
          'aenv.sustain': 0,
          'aenv.release': 5,
        },
        notes: {
          'aenv.attack': 'full volume from the first instant, at the top of the fall.',
          'aenv.sustain':
            'the volume falls to silence over about five seconds even with the key held. By the time the pitch has arrived the sound has nearly gone. Shorten DECAY and it dies before it reaches the bottom.',
          'aenv.release': 'letting go early ends the note with a short fade rather than a click.',
        },
        listen:
          'hold a key to the end. The sound sinks, darkens and trails away like a machine losing power.',
      },
    ],
    context: {
      'fenv.decay':
        'The length of the fall. Through the cable it times the pitch, and through ENVELOPE AMOUNT it times the filter.',
      'fenv.sustain':
        'At 0, so the pitch ends on the played note. Any other value leaves the sound parked sharp: 5 would be an octave up.',
      'oscB.freq': 'The interval between the oscillators: 5 is a fifth.',
      'filter.env': 'How much brighter the sound is at the top of the fall.',
      'filter.cutoff': 'How dark the sound is when it comes to rest.',
      'aenv.decay': 'How long the sound takes to fade.',
    },
    tweaks: [
      {
        id: 'fenv.decay',
        try: 'Shorten to 6',
        hear: 'The fall takes well under a second: a quick "pyoom", like a shot or a falling object in an arcade game.',
      },
      {
        id: 'fenv.attack',
        try: 'Raise to 8 and set the filter SUSTAIN to 10',
        hear: 'The reverse: the pitch climbs two octaves in a little over a second and stays there. A power-up.',
      },
      {
        id: 'oscB.freq',
        try: 'Set to 0.15',
        hear: 'The fifth closes to a detuned unison, and the fall sounds like one thick voice.',
      },
      {
        id: 'mod.lfoAmt',
        try: 'Set to 4, LFO FREQUENCY to 8.5, and flip OSC A FREQ to DIR',
        hear: 'Oscillator A flutters about four semitones either way at 12 Hz while both fall, so the machine sounds unstable as it winds down.',
      },
    ],
  },
  {
    id: 'oscb-octave-seq',
    name: 'One-Key Octave Bass Line',
    ref: 'One held key, a sixteenth-note bass jumping an octave on every other note: 1980s Hi-NRG',
    artist: 'Hi-NRG',
    tags: ['seq', 'hi-nrg', '80s'],
    level: 3,
    blurb:
      'Hold one key and get a sixteenth-note bass line that jumps up an octave on every other note.',
    how: 'Two clocks run this patch. REPEAT lets the LFO fire both envelopes about eight times a second, which turns a held key into a row of short notes. Oscillator B is switched to LO FREQ and taken off the keyboard, so it is a second LFO; its pulse wave runs at half the speed of the first and is sent to Oscillator A’s pitch, where it pushes every other note up an octave. A Hi-NRG producer would have programmed this low-high pattern into a sequencer; here the synth makes it from one finger. The two clocks are not locked together, so they have to be tuned against each other by ear.',
    bpm: 123,
    riff: [
      [0, 45, 1.95],
      [2, 45, 1.95],
      [4, 48, 1.95],
      [6, 43, 1.95],
    ],
    steps: [
      {
        title: 'A bright bass oscillator, tuned six semitones sharp',
        module: 'osc',
        why: 'A bright bass tone for the pattern to play, tuned six semitones sharp on purpose. It sounds wrong for now: the pitch modulation in the last step swings six semitones either way, so its low position lands on the key and its high position an octave above.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': true,
          'oscA.pw': 4,
          'oscA.octave': '1',
          'oscA.freq': 4.29,
          'oscA.sync': false,
          'mix.oscA': 8,
          'mix.oscB': 0,
          'mix.noise': 0,
        },
        notes: {
          'oscA.pw':
            'both waves added, the saw for buzz and a slightly narrow pulse for a reedy edge.',
          'oscA.octave': 'an octave below the starting pitch, in bass range.',
          'oscA.freq': 'the deliberate offset. SYNC stays off.',
          'mix.noise': 'only Oscillator A is heard. Oscillator B is about to become a modulator.',
        },
        listen: 'a buzzy bass note a tritone above the key you press.',
      },
      {
        title: 'Blip envelopes',
        module: 'env',
        why: 'Short blip envelopes turn each note into a plucked sixteenth. Both ADSRs (attack, decay, sustain, release) have no sustain, so a note dies on its own.',
        set: {
          'filter.cutoff': 4.4,
          'filter.res': 3.5,
          'filter.env': 5.5,
          'filter.kbd': 5,
          'fenv.attack': 0,
          'fenv.decay': 4.1,
          'fenv.sustain': 0,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 4.6,
          'aenv.sustain': 0,
          'aenv.release': 3,
          'out.volume': 8.5,
        },
        notes: {
          'filter.res':
            'a fairly dark resting point with a nasal peak, so the pluck has a squelchy edge.',
          'filter.env':
            'the filter envelope opens the cutoff a long way at the start of each blip. KEYBOARD AMOUNT stays at 5.',
          'fenv.attack': 'an instant snap open, closed again within a tenth of a second.',
          'aenv.sustain':
            'the volume falls a little slower than the filter, so each blip closes down as it fades. Both RELEASE at 34 ms.',
          'out.volume': 'short blips with gaps are quieter than a held note.',
        },
        listen: 'one short "dip" per key, however long you hold it.',
      },
      {
        title: 'REPEAT at sixteenth-note speed',
        module: 'mode',
        why: 'REPEAT turns a held key into a stream of notes. The LFO (low-frequency oscillator), which on the Pro-1 doubles as the clock, re-fires both envelopes on every cycle.',
        set: {
          'mode.repeat': true,
          'mode.drone': false,
          'lfo.rate': 7.81,
        },
        notes: {
          'mode.drone':
            'while you hold a key, each LFO cycle restarts the blip. DRONE would hold the gate open with no key held, which is not wanted here.',
          'lfo.rate':
            'about eight blips a second, sixteenth notes at about 123 bpm. This is the tempo knob for the whole pattern.',
        },
        listen:
          'hold a key and get a row of identical blips, all at the same sharp pitch. Turn LFO FREQUENCY to speed it up or slow it down.',
      },
      {
        title: 'Oscillator B as a half-speed square LFO',
        module: 'osc',
        why: 'Oscillator B becomes a second clock. Switched to low frequency it runs far below hearing and works as a second LFO, here a square wave at half the speed of the first.',
        set: {
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 5,
          'oscB.lo': 'lo',
          'oscB.kbd': false,
          'oscB.octave': '1',
          'oscB.freq': 0,
        },
        notes: {
          'oscB.pw':
            'a square jumps between two values with nothing in between, so the pitch will jump between two notes rather than slide.',
          'oscB.kbd':
            'below hearing, and not following the keys, so the pattern runs at the same speed on every note.',
          'oscB.freq':
            'in LO FREQ each octave step halves or doubles the speed. At 1 you get low-high-low-high; at 0, two low then two high.',
        },
        listen: 'nothing changes yet. Oscillator B is out of the mixer and not routed anywhere.',
      },
      {
        title: 'Send it to Oscillator A’s pitch',
        module: 'mod',
        why: 'The modulation section sends Oscillator B’s square to Oscillator A’s pitch, and the one-key bass line appears.',
        set: {
          'mod.oscBAmt': 5,
          'mod.oscBRoute': 'direct',
          'mod.toAFreq': 'direct',
        },
        notes: {
          'mod.oscBAmt':
            'six semitones either way, an octave from bottom to top. With the +6 offset from step 1, the low half lands on the key and the high half an octave up.',
          'mod.oscBRoute':
            'onto the always-on bus. WHEEL would bring it in only as you push the mod wheel.',
          'mod.toAFreq': 'Oscillator A’s pitch listens to the DIRECT bus.',
        },
        listen:
          'low-high-low-high, one change per blip. If a jump lands mid-blip, nudge Oscillator B’s FREQUENCY a hair until the pattern holds still. The two clocks are not locked, so it drifts slowly, as it does on the hardware.',
      },
    ],
    context: {
      'mode.repeat': 'The LFO re-fires both envelopes while a key is held. It is the note clock.',
      'lfo.rate': 'The tempo of the blips.',
      'oscB.lo': 'Drops Oscillator B below hearing so that it works as a second LFO.',
      'oscB.kbd': 'Off, so the pattern runs at the same speed on every key.',
      'oscB.freq':
        'In LO FREQ this is the fine speed control for the octave jumps. Use it to line them up with the blips.',
      'oscB.octave':
        'In LO FREQ each step halves or doubles the speed. 1 gives low-high-low-high; 0 gives two low, two high.',
      'oscB.pulse':
        'A pulse wave has only two values, so the pitch jumps between two notes and does not slide.',
      'mod.oscBAmt': 'The size of the jump. 5 swings six semitones either way, an octave in all.',
      'oscA.freq':
        'Six semitones sharp, to cancel the downward half of the swing so the low note is in tune with the key.',
      'mix.oscB': 'At 0: Oscillator B is a modulator here and is not heard.',
    },
    tweaks: [
      {
        id: 'oscB.octave',
        try: 'Set to 0',
        hear: 'Oscillator B runs at a quarter of the blip rate, so the pattern becomes two low notes, then two high.',
      },
      {
        id: 'oscB.saw',
        try: 'Switch Oscillator B’s pulse off and its saw on, with OCTAVE at 0',
        hear: 'The pitch climbs over four blips and drops back: a rising run in place of an octave jump. The ramp never stops moving, so each blip also bends upwards slightly.',
      },
      {
        id: 'mod.oscBAmt',
        try: 'Lower to 3.8 and set Oscillator A FREQUENCY to 2.5',
        hear: 'The jump shrinks from an octave to a fifth.',
      },
      {
        id: 'lfo.rate',
        try: 'Move between 7 and 8.5',
        hear: 'The tempo changes but Oscillator B does not follow, so the octave pattern breaks up into irregular jumps until you retune it.',
      },
    ],
  },
  {
    id: 'swoop-answer-lead',
    name: 'Swooping Answer Lead',
    ref: 'A bright lead whooping two octaves up into each note, as in Talking Heads’ "Burning Down the House"',
    artist: 'Talking Heads',
    tags: ['lead', 'new wave', 'funk', '80s', 'patch'],
    level: 3,
    blurb:
      'Bright lead that whoops up two octaves into every detached note and sinks away as it fades.',
    how: 'The swoop comes from one cable, not from glide. AMP ENV is patched into OSC CV, so the volume envelope also bends the pitch of both oscillators, by a fixed two octaves at full level. The oscillators are set two octaves low to cancel that out. A held note therefore sits in tune, but it has to climb there during the attack and it sinks again during the release. Notes played legato share one envelope, so they join on without a swoop: you choose which notes swoop by how you finger them.',
    bpm: 104,
    riff: [
      [0, 74, 0.6],
      [1, 77, 0.6],
      [1.5, 74, 0.9],
      [3, 72, 0.6],
      [4, 69, 0.6],
      [5, 72, 0.3],
      [5.5, 74, 1.4],
    ],
    steps: [
      {
        title: 'Two oscillators, both two octaves low',
        module: 'osc',
        why: 'Two oscillators for a bright lead, both parked two octaves low on purpose. The cable in step 4 adds 24 semitones back to both, so both need the same offset.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '0',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 4,
          'oscB.octave': '0',
          'oscB.freq': 0.06,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscA.saw':
            'the bright, buzzy lead voice, two octaves below where a held note will end up. Pulse and SYNC off, FREQUENCY 0.',
          'oscB.pw':
            'a slightly narrow pulse, reedier than a square, to fill in under the saw. Saw and triangle off.',
          'oscB.octave':
            'the same low octave, a tenth of a semitone sharp so the pair beat gently. Low frequency at NORMAL and keyboard on.',
        },
        listen:
          'the riff two octaves too low, a growly saw. Oscillator B is not in the mixer until the next step.',
      },
      {
        title: 'Mix',
        module: 'mixer',
        why: 'The saw leads and the pulse fills in under it, giving the lead a thicker, slightly hollow body.',
        set: {
          'mix.oscA': 8,
          'mix.oscB': 6,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscA': 'the saw in front for bite.',
          'mix.oscB':
            'the pulse a little lower. More makes the lead hollower and reedier; less leaves a plain saw.',
          'mix.noise': 'no noise.',
        },
        listen: 'the tone thickening, with slow beating between the two. Still two octaves low.',
      },
      {
        title: 'Bright filter with a small snap',
        module: 'filter',
        why: 'A bright filter with a small snap on the front of each note. The Pro-1’s filter is a 24 dB low-pass that keeps the lows and cuts the highs, and the filter envelope, an ADSR (attack, decay, sustain, release), pushes it open as each note starts.',
        set: {
          'filter.cutoff': 6.2,
          'filter.res': 2.5,
          'filter.env': 2.5,
          'filter.kbd': 6,
          'fenv.attack': 0,
          'fenv.decay': 5.5,
          'fenv.sustain': 4,
          'fenv.release': 4.5,
        },
        notes: {
          'filter.res': 'fairly open with a small peak, so the lead cuts through.',
          'filter.kbd':
            'a little more than half tracking. The filter follows the keys, not the OSC CV jack, so later it stays put while the pitch swoops up through it.',
          'filter.env':
            'opens the filter about two octaves further at the start. ATTACK 0, DECAY 270 ms and SUSTAIN 4 make it snap open and settle back; RELEASE 140 ms.',
        },
        listen: 'a brighter "t" at the front of each note, then the tone steadying.',
      },
      {
        title: 'Patch AMP ENV into OSC CV',
        module: 'patch',
        why: 'One cable makes the swoop. OSC CV is the oscillators’ pitch control voltage input, and patching the loudness envelope into it means volume and pitch rise and fall together. Cable AMP ENV → OSC CV: a fixed depth, no amount knob. A full envelope adds 24 semitones to both oscillators, which puts the notes back where the keys say.',
        set: {
          'aenv.attack': 5.2,
          'aenv.decay': 5,
          'aenv.sustain': 10,
          'aenv.release': 5.6,
        },
        notes: {
          'aenv.sustain':
            'here it is a tuning control. Only at 10 does the cable add the full two octaves; lower and held notes go flat.',
          'aenv.attack':
            'each note fades in and climbs two octaves in that time, the first octave within 40 ms while it is still quiet. Longer makes a slower whoop.',
          'aenv.release':
            'after you let go the pitch sinks as the note fades, an octave down by half volume. DECAY at 170 ms does nothing with SUSTAIN at 10.',
        },
        cables: [['j.ampEnv', 'j.oscCv']],
        listen: 'each detached note whooping up into pitch and sinking away as it ends.',
      },
      {
        title: 'Leave RETRIG off',
        module: 'mode',
        why: 'How the envelopes restart decides which notes swoop. With RETRIG off, overlapping notes share one envelope.',
        set: {
          'mode.retrig': false,
          'glide.rate': 0,
        },
        notes: {
          'mode.retrig':
            'a key pressed while another is still down changes pitch but does not restart the envelopes, so it arrives in tune with no swoop. Switch it on and every key press swoops.',
          'glide.rate':
            'no portamento. The swoop comes from the cable, and glide on top would blur it.',
        },
        listen:
          'in the riff the second and third notes overlap. The third joins on cleanly while every detached note whoops.',
      },
    ],
    context: {
      'oscA.octave':
        'Two octaves lower than the pitch you hear on a held note. The cable supplies the missing 24 semitones.',
      'oscB.octave':
        'Also at 0. OSC CV moves both oscillators together, so both need the same offset.',
      'aenv.attack':
        'The length of the upward swoop. Through the cable this one knob times both the fade-in and the climb.',
      'aenv.sustain':
        'A tuning control in this patch. Only at 10 does the cable add the full 24 semitones; any lower and held notes go flat.',
      'aenv.release': 'The length of the fall after the key is released.',
      'filter.cutoff':
        'Fixed while the pitch swoops, so the low start of each swoop is relatively bright and buzzy.',
      'mode.retrig':
        'Off, so overlapping notes do not swoop. Switch it on and every key press swoops, however you finger it.',
    },
    tweaks: [
      {
        id: 'aenv.attack',
        try: 'Compare 3.5 with 7',
        hear: 'At 3.5 the climb takes about 35 ms and is more of a chirp. At 7 it takes over half a second, and the note fades in as it rises like a siren starting up.',
      },
      {
        id: 'aenv.sustain',
        try: 'Lower to 5',
        hear: 'Each note reaches its pitch and then sags an octave, because the envelope settles at half level and the cable then adds only 12 semitones.',
      },
      {
        id: 'aenv.release',
        try: 'Raise to 7',
        hear: 'The fall after each note stretches to over a second and runs into the start of the next note.',
      },
      {
        id: 'oscB.freq',
        try: 'Set to 5',
        hear: 'Oscillator B sits a fifth above Oscillator A, and the pair swoop in parallel.',
      },
    ],
  },
  {
    id: 'wobbly-sweet-lead',
    name: 'Sweet Wobbly Lead',
    ref: 'A soft, rounded lead with a gentle waver, the sweet synth melody of Talking Heads’ "This Must Be the Place"',
    artist: 'Talking Heads',
    tags: ['lead', 'new wave', '80s'],
    level: 1,
    blurb: 'Soft, rounded lead with a gentle, constant waver in its pitch.',
    how: 'Most of the tone is Oscillator B’s triangle, the softest shape on the panel, with a quieter square wave from Oscillator A to give it an outline. The filter takes off what little edge is left. The waver is the LFO moving the pitch of both oscillators by about a third of a semitone, four times a second: enough to sound slightly unsteady, like a toy instrument, without sounding out of tune. A short glide rounds off the joins between notes.',
    bpm: 114,
    riff: [
      [0, 72, 0.9],
      [1, 77, 0.45],
      [1.5, 76, 0.45],
      [2, 72, 0.9],
      [3, 69, 0.9],
      [4, 70, 0.45],
      [4.5, 74, 0.45],
      [5, 72, 1.8],
    ],
    steps: [
      {
        title: 'Triangle and square',
        module: 'osc',
        why: 'A soft pair of waves for a gentle lead: Oscillator B’s triangle, the softest shape on the panel, and a square from Oscillator A for an outline.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0.04,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscA.pw':
            'a square wave, hollow and slightly reedy. Saw and SYNC off; OCTAVE 2 and FREQUENCY 0 at the usual pitch.',
          'oscB.tri':
            'very few overtones, close to a plain whistle. It will carry most of the sound. Saw and pulse off.',
          'oscB.octave':
            'the same octave, a hair sharp so the pair move slightly. Low frequency at NORMAL and keyboard on.',
        },
        listen:
          'only the square is in the mixer so far, a hollow, clarinet-like tone. The triangle comes in next.',
      },
      {
        title: 'Mostly triangle',
        module: 'mixer',
        why: 'Mostly triangle, with the square underneath for shape.',
        set: {
          'mix.oscA': 5,
          'mix.oscB': 9,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscB': 'the triangle nearly full, the body of the lead.',
          'mix.oscA':
            'the square at about half. More makes the lead hollower and reedier; less makes it plainer.',
          'mix.noise': 'no noise.',
        },
        listen:
          'turn OSC A to 0 and back. By itself the triangle is close to a plain whistle; the square adds a hollow, reedy outline.',
      },
      {
        title: 'Round off the top',
        module: 'filter',
        why: 'The low-pass filter trims the edge of the square. The triangle has so few overtones that it is hardly touched.',
        set: {
          'filter.cutoff': 5.8,
          'filter.res': 1,
          'filter.env': 1.5,
          'filter.kbd': 7,
          'fenv.attack': 0,
          'fenv.decay': 5,
          'fenv.sustain': 5,
          'fenv.release': 4,
        },
        notes: {
          'filter.res': 'a rounded top with almost no peak, so nothing sounds squelchy.',
          'filter.kbd':
            'more tracking than the starting 5, so high notes open the filter further and do not go dull.',
          'filter.env':
            'the filter envelope, an ADSR (attack, decay, sustain, release), adds only a little brightness at the start of each note. ATTACK 0, DECAY 170 ms, SUSTAIN 5, RELEASE 87 ms.',
        },
        listen: 'the square’s buzz softening. Push CUTOFF up to 8 to hear what it is trimming.',
      },
      {
        title: 'Soft start, short tail',
        module: 'amp',
        why: 'The loudness envelope sets how notes start and stop. A soft lead wants no click on the front and a short tail.',
        set: {
          'aenv.attack': 2.8,
          'aenv.decay': 5,
          'aenv.sustain': 9,
          'aenv.release': 4.6,
        },
        notes: {
          'aenv.attack': 'takes the click off the front without sounding slow.',
          'aenv.sustain': 'a very slight dip after the start, then held notes stay nearly full.',
          'aenv.release':
            'each note tails off briefly instead of stopping dead, which joins the phrase together.',
        },
        listen: 'play short notes, then set ATTACK to 0 to compare. The front becomes a tick.',
      },
      {
        title: 'A small, steady waver',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator) adds the waver: a small, steady wobble in pitch that sounds slightly unsteady, like a toy instrument, without going out of tune.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 6.6,
          'mod.lfoAmt': 1.2,
          'mod.lfoRoute': 'direct',
          'mod.toAFreq': 'direct',
          'mod.toBFreq': 'direct',
        },
        notes: {
          'lfo.tri': 'a smooth up-and-down, the usual shape for vibrato.',
          'lfo.rate': 'four wobbles a second. Faster sounds nervous; slower sounds seasick.',
          'mod.lfoAmt':
            'the knob is squared, so this is only about a third of a semitone each way. Small moves matter: 2 is already a full semitone.',
          'mod.lfoRoute':
            'both oscillators take the always-on bus. If only one did, the pair would beat against each other instead.',
        },
        listen: 'hold a note and hear the pitch gently rocking.',
      },
      {
        title: 'A touch of glide',
        module: 'glide',
        why: 'Glide, or portamento, slides the pitch from one note to the next. A short setting rounds off the joins.',
        set: {
          'glide.rate': 1.8,
          'glide.mode': 'normal',
        },
        notes: {
          'glide.rate':
            'about a tenth of a second. You hear it as a softened join, not as a slide. At 0 the pitch jumps.',
          'glide.mode':
            'slides between every pair of notes. AUTO would slide only when notes overlap.',
        },
        listen:
          'the riff’s leaps sounding slightly smoothed. Turn RATE to 5 to hear the slide clearly, then bring it back.',
      },
    ],
    context: {
      'oscB.tri':
        'The triangle carries the sound. It has very few overtones, which is why the lead is soft.',
      'mix.oscA':
        'The square wave. More of it makes the lead more hollow and reedy; less makes it plainer.',
      'filter.cutoff': 'Trims the edge of the square wave. The triangle is hardly affected.',
      'mod.lfoAmt':
        'The depth of the waver. Small moves matter: 2 is already a full semitone each way.',
      'lfo.rate': 'The speed of the waver.',
      'mod.toBFreq':
        'Both oscillators have to take the waver. If only one did, the pair would beat against each other instead.',
      'glide.rate': 'Short, so it softens the joins without being heard as a slide.',
    },
    tweaks: [
      {
        id: 'mod.lfoAmt',
        try: 'Compare 0, 1.2 and 2.5',
        hear: 'At 0 the lead is steady and a little plain. At 1.2 it wavers. At 2.5 the swing is a semitone and a half each way and sounds seasick.',
      },
      {
        id: 'mod.toBFreq',
        try: 'Switch OSC B FREQ to OFF',
        hear: 'Only Oscillator A wavers now, so the two oscillators drift in and out of tune with each other four times a second: a rougher, chorus-like wobble.',
      },
      {
        id: 'lfo.rate',
        try: 'Lower to 4.5',
        hear: 'At about 1 Hz the waver turns into a slow sway, like a tape running unevenly.',
      },
      {
        id: 'mix.oscA',
        try: 'Raise to 9',
        hear: 'The square wave takes over and the lead becomes hollow, more like a clarinet.',
      },
    ],
  },
  {
    id: 'dry-clav-comp',
    name: 'Dry Clavinet-Style Comp',
    ref: 'Thin, wiry, dead-short notes for tight rhythm parts, the way a funk clavinet comps',
    artist: 'Funk clavinet',
    tags: ['keys', 'new wave', 'funk', '80s'],
    level: 2,
    blurb: 'Thin, wiry, very short note for tight funk rhythm parts.',
    how: 'A clavinet is bright, thin and dead short, and all three can be had from the panel. Thin comes from narrow pulse waves: Oscillator A at about 18 % width, with a quieter one from Oscillator B an octave higher. Bright and percussive comes from a filter envelope that opens more than four octaves and is nearly shut again within 50 ms. Short comes from a volume envelope with no sustain at all, so a note is over in about a tenth of a second however long the key is held. The rhythm then comes entirely from where you place the notes.',
    bpm: 112,
    riff: [
      [0, 57, 0.12],
      [0.5, 57, 0.12],
      [0.75, 64, 0.12],
      [1.25, 62, 0.12],
      [1.5, 57, 0.12],
      [2, 60, 0.12],
      [2.25, 57, 0.12],
      [2.75, 64, 0.12],
      [3, 62, 0.12],
      [3.5, 57, 0.12],
      [3.75, 55, 0.12],
    ],
    steps: [
      {
        title: 'Two narrow pulses',
        module: 'osc',
        why: 'Narrow pulse waves give a clavinet its thin, wiry tone, so both oscillators swap the saw for a pulse.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 1.6,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 2.8,
          'oscB.octave': '3',
          'oscB.freq': 0.04,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscA.pulse':
            'a narrow pulse, thin and wiry. Towards 5 it fills out and stops sounding like a clavinet. OCTAVE 2, FREQUENCY 0, SYNC off.',
          'oscB.pw': 'slightly wider, so a little fuller.',
          'oscB.octave':
            'an octave above A for the bright, stringy top, a hair sharp. Low frequency at NORMAL, keyboard on.',
        },
        listen:
          'hold a note and set Oscillator A’s PULSE WIDTH to 5 and back to hear how much body the narrow pulse gives away. Oscillator B is not in the mixer until the next step.',
      },
      {
        title: 'Upper octave behind',
        module: 'mixer',
        why: 'The upper octave goes in behind, as brightness rather than a second note.',
        set: {
          'mix.oscA': 8,
          'mix.oscB': 4,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscA': 'the main pulse.',
          'mix.oscB':
            'half level. It adds a string-like brightness on top; much higher and you start to hear two notes an octave apart.',
          'mix.noise': 'no noise.',
        },
        listen: 'the tone gaining a brighter, jangly top. Turn OSC B to 0 to hear it go plain.',
      },
      {
        title: 'A very fast filter pluck',
        module: 'filter',
        why: 'A very fast filter pluck gives the hard "tk" at the front of each note. The 24 dB low-pass filter sits low, and the filter envelope, an ADSR (attack, decay, sustain, release), flicks it open and shut.',
        set: {
          'filter.cutoff': 4.6,
          'filter.res': 3.5,
          'filter.env': 5.5,
          'filter.kbd': 7,
          'fenv.attack': 0,
          'fenv.decay': 3.7,
          'fenv.sustain': 0.5,
          'fenv.release': 2.5,
        },
        notes: {
          'filter.res': 'dark between plucks, with a peak that makes the snap slightly vocal.',
          'filter.kbd': 'higher notes rest brighter, so the top of a part stays crisp.',
          'filter.env': 'opens the filter 4.4 octaves at the start of the note.',
          'fenv.sustain':
            'with ATTACK 0 and RELEASE 21 ms, instant open, most of the way back within about 50 ms. A longer DECAY turns the "tk" into a "tow".',
        },
        listen: 'a hard click of brightness at the front of each note, then a duller body.',
      },
      {
        title: 'No sustain on the volume',
        module: 'amp',
        why: 'No sustain on the loudness envelope makes every note dead short whatever you do with the key. The rhythm now comes entirely from where you place the notes.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 4.4,
          'aenv.sustain': 0,
          'aenv.release': 2.4,
          'out.volume': 8.5,
        },
        notes: {
          'aenv.attack': 'full level at once, lined up with the filter snap.',
          'aenv.sustain':
            'the whole note is over in about a tenth of a second, even with the key held. DECAY, not the key, decides the length.',
          'aenv.release': 'no ring after the key comes up.',
          'out.volume':
            'raised because notes this short sound quieter. Turn it back to 7 if you lengthen them.',
        },
        listen: 'short, dry chops. Raise DECAY to 6 to hear the part get looser and lose its funk.',
      },
      {
        title: 'Retrigger every note',
        module: 'mode',
        why: 'Retrigger decides whether overlapping notes get a fresh start.',
        set: {
          'mode.retrig': true,
        },
        notes: {
          'mode.retrig':
            'every key press restarts both envelopes. Fast rhythm parts are played with overlapping fingers, and in NORMAL an overlapped note would lose its pluck and, with SUSTAIN at 0, might barely sound.',
        },
        listen:
          'play quick notes that overlap. Each one still clicks like a detached note. Switch it off to hear overlapped notes go soft.',
      },
    ],
    context: {
      'oscA.pw':
        'The thinness of the sound. At 1.6 the pulse is 18 % wide; towards 5 it fills out and stops sounding like a clavinet.',
      'oscB.octave': 'An octave above Oscillator A, for the bright, stringy top.',
      'filter.env': 'How far the filter opens on the "tk" at the front of the note.',
      'fenv.decay': 'The length of the bright part: about 50 ms here.',
      'aenv.decay':
        'The length of the whole note. With SUSTAIN at 0 this, not the key, decides when the note ends.',
      'aenv.sustain': 'At 0, so held keys do not ring on.',
      'out.volume':
        'Raised to make up for the very short notes. Turn it back to 7 if you lengthen them.',
    },
    tweaks: [
      {
        id: 'oscA.pw',
        try: 'Move between 0.8 and 5',
        hear: 'From a thin, almost buzzing wire to a hollow, woody knock.',
      },
      {
        id: 'aenv.decay',
        try: 'Try 3.5, then 5.5',
        hear: 'At 3.5 the note is a muted tick, like a damped string. At 5.5 it rings for a quarter of a second and the part loses its tightness.',
      },
      {
        id: 'filter.res',
        try: 'Raise to 6.5',
        hear: 'Each note gains a quacking, wah-like peak.',
      },
      {
        id: 'mix.noise',
        try: 'Bring up to 2.5',
        hear: 'A little noise adds the scrape of a key mechanism to the front of each note.',
      },
    ],
  },
  {
    id: 'squelch-funk-stabs',
    name: 'Key-Tracked Squelch Stabs',
    ref: 'Funk stabs that thump low down and squelch harder up high, as on Talking Heads’ "Girlfriend Is Better"',
    artist: 'Talking Heads',
    tags: ['keys', 'new wave', 'funk', '80s', 'patch'],
    level: 3,
    blurb: 'Funk stabs that are plain and thumpy low down and squelch harder the higher you play.',
    how: 'Squelch is resonance plus a fast filter sweep. Here the sweep is the same on every note, but the resonance is not: a cable from KYBD CV to RESO CV lets the keyboard set it. The keyboard voltage is zero at middle C, so there the RESONANCE knob is in charge. Above middle C the cable adds resonance and below it the cable takes resonance away. A riff that jumps between low and high stabs gets two different sounds from one patch.',
    bpm: 108,
    riff: [
      [0, 55, 0.2],
      [0.75, 55, 0.2],
      [1, 67, 0.3],
      [1.75, 62, 0.2],
      [2.5, 55, 0.2],
      [3, 65, 0.3],
      [3.5, 67, 0.2],
    ],
    steps: [
      {
        title: 'A full stab tone',
        module: 'osc',
        why: 'A stab needs plenty of overtones for the filter to work on, so both oscillators go in full of buzz.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': true,
          'oscA.pw': 4,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': 0.08,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 8,
          'mix.oscB': 6,
          'mix.noise': 0,
        },
        notes: {
          'oscA.pw': 'both waves added, bright with a reedy edge. OCTAVE 2, FREQUENCY 0, SYNC off.',
          'oscB.octave':
            'an octave below for weight. FREQUENCY 0.1 puts it a tenth of a semitone sharp so it beats slightly against A. Low frequency at NORMAL, keyboard on.',
          'mix.noise': 'A leads and the lower saw fills in behind.',
        },
        listen:
          'a thick, bright, slightly moving tone, far too buzzy for now. The filter tames it next.',
      },
      {
        title: 'Low filter, moderate resonance',
        module: 'filter',
        why: 'The 24 dB low-pass filter is set low, so each stab rests dark and gets its bite from the sweep in the next step.',
        set: {
          'filter.cutoff': 3.6,
          'filter.res': 3.5,
          'filter.kbd': 5,
        },
        notes: {
          'filter.cutoff': 'where the sweep will come to rest. Most of the buzz is gone.',
          'filter.res':
            'a moderate peak at the cutoff. Remember this figure: it is what you will hear at middle C, and the cable in step 4 adds to it above and takes from it below.',
          'filter.kbd':
            'ordinary cutoff tracking, separate from the cable, which will track resonance.',
        },
        listen: 'a dull, muffled thump with a faint ring.',
      },
      {
        title: 'A fast, deep sweep',
        module: 'env',
        why: 'The filter envelope, an ADSR (attack, decay, sustain, release), sweeps the cutoff up and back on every stab. Squelch is resonance plus a fast sweep.',
        set: {
          'filter.env': 6,
          'fenv.attack': 0,
          'fenv.decay': 4.9,
          'fenv.sustain': 1,
          'fenv.release': 3,
        },
        notes: {
          'filter.env':
            'nearly five octaves of lift at the start. More is a harder hit; less a softer one.',
          'fenv.attack': 'the sweep starts at the top, right on the beat.',
          'fenv.sustain':
            'most of the way back down in about 160 ms and held nearly closed. Shorter is a "bip", longer a "bwow". RELEASE 34 ms.',
        },
        listen: 'a firm "bow" on each note, the same at both ends of the keyboard.',
      },
      {
        title: 'Patch KYBD CV into RESO CV',
        module: 'patch',
        why: 'One cable lets the keyboard set the resonance. KYBD CV sends the keyboard pitch as a control voltage, and RESO CV adds a voltage to the RESONANCE knob. Cable KYBD CV → RESO CV: the voltage is zero at middle C, so there the knob is in charge. Above it the cable adds resonance, below it takes some away. One keyboard octave is worth the whole range of the knob. Across the riff: the G above middle C plays as if RESONANCE were at 9, just short of whistling, and the F just below that G as if it were at about 7.5. The G below middle C gets none at all. RESONANCE knob: now moves the point on the keyboard where the squelch starts.',
        cables: [['j.kybdCv', 'j.resoCv']],
        listen: 'the low stabs thump plainly and the high ones squelch.',
      },
      {
        title: 'Short, separate notes',
        module: 'amp',
        why: 'The loudness envelope keeps the stabs short and separate, and RETRIG makes sure every one gets its own sweep.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5.2,
          'aenv.sustain': 5,
          'aenv.release': 3,
          'mode.retrig': true,
        },
        notes: {
          'aenv.attack': 'instant, so the punch lands with the sweep.',
          'aenv.sustain':
            'a quick drop to half level, so held stabs have a punchy front and a quieter body.',
          'aenv.release': 'notes stop almost as soon as you let go, keeping the gaps clean.',
          'mode.retrig': 'every key press restarts both envelopes, even with overlapping fingers.',
        },
        listen: 'tight, choppy stabs with clear gaps between them.',
      },
    ],
    context: {
      'filter.res':
        'The resonance at middle C. The cable adds to this above middle C and subtracts below, so the knob moves the point on the keyboard where the squelch starts.',
      'filter.env': 'The depth of the sweep on every stab.',
      'fenv.decay': 'The length of the sweep. Shorter is a "bip", longer is a "bwow".',
      'filter.cutoff': 'Where the sweep comes to rest.',
      'filter.kbd':
        'Ordinary cutoff tracking. It is separate from the cable, which tracks resonance.',
      'mode.retrig': 'Gives every stab its own sweep, even with overlapping fingers.',
    },
    tweaks: [
      {
        id: 'filter.res',
        try: 'Lower to 1, then raise to 6',
        hear: 'At 1 the point where the squelch begins moves up the keyboard, and only the top notes of the riff ring. At 6 the high G goes past the whistling point and squeals, and the low G has a little resonance too.',
      },
      {
        id: 'filter.cutoff',
        try: 'Raise to 5',
        hear: 'Every stab comes to rest brighter, so the low ones lose their thump and the difference between low and high is mostly in the ring.',
      },
      {
        id: 'fenv.decay',
        try: 'Lengthen to 6',
        hear: 'The sweep slows to nearly half a second, and on the high notes you can follow the resonant peak sliding down.',
      },
      {
        id: 'oscB.octave',
        try: 'Set Oscillator B to octave 2',
        hear: 'Without the octave below, the stabs are lighter and the resonance stands out more.',
      },
    ],
  },
  {
    id: 'rubber-squelch-bass',
    name: 'Rubbery Squelch Bass',
    ref: 'A fat, elastic synth bass that says "bwow" and slurs between notes, from George Clinton’s "Atomic Dog"',
    artist: 'George Clinton',
    tags: ['bass', 'p-funk', 'funk', '80s'],
    level: 2,
    blurb: 'Fat, elastic bass that says "bwow" on each note and slurs between overlapping ones.',
    how: 'The rubbery quality comes from three settings working together. A lot of resonance turns the filter sweep into a vowel. A filter ATTACK of about 20 ms means the sweep rises before it falls, so the note says "bwow" and not "dow". AUTO glide slides the pitch only when two keys overlap, and because RETRIG is off those overlapped notes also skip the "bwow", so they sound stretched out of the note before. The pattern it opens with plays its notes apart, so nothing slides there: the stretch is yours to play. A saw with a square wave an octave below keeps the low end solid underneath the resonance.',
    bpm: 108,
    riff: [
      [0, 36, 0.45],
      [0.75, 36, 0.2],
      [1, 43, 0.6],
      [1.5, 46, 0.45],
      [2.5, 36, 0.2],
      [2.75, 39, 0.2],
      [3, 41, 0.55],
      [3.5, 39, 0.4],
    ],
    steps: [
      {
        title: 'Saw on top, square an octave below',
        module: 'osc',
        why: 'A saw with a square an octave below gives the bass bite on top and a solid low end underneath. Resonance thins out the bottom of a sound, and the low square puts it back.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 5,
          'oscB.octave': '0',
          'oscB.freq': 0,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 8,
          'mix.oscB': 6,
          'mix.noise': 0,
        },
        notes: {
          'oscA.saw':
            'the bright part, an octave below the starting pitch. Pulse and SYNC off, FREQUENCY 0.',
          'oscB.octave':
            'a square wave an octave below A, hollow and round, working as a sub. Low frequency at NORMAL and keyboard on, in tune.',
          'mix.noise': 'the saw leads, the square sits just under it.',
        },
        listen: 'a big, buzzy bass note. Turn OSC B to 0 and the bottom octave drops away.',
      },
      {
        title: 'Low cutoff, plenty of resonance',
        module: 'filter',
        why: 'A low cutoff with plenty of resonance sets up the vowel. The Pro-1’s filter is a 24 dB low-pass, so this low it passes little more than the fundamentals.',
        set: {
          'filter.cutoff': 2.8,
          'filter.res': 6,
          'filter.kbd': 5,
        },
        notes: {
          'filter.cutoff': 'a very dark resting point.',
          'filter.res':
            'a strong peak at the cutoff. Below about 4 the bass would be just a bright pluck; towards 9 it starts to whistle.',
          'filter.kbd': 'half tracking, as the synth starts.',
        },
        listen: 'with no envelope yet, a dull hum with a nasal ring.',
      },
      {
        title: 'A sweep that rises before it falls',
        module: 'env',
        why: 'The filter envelope, an ADSR (attack, decay, sustain, release), makes the sweep rise before it falls, so the note says "bwow" and not "dow".',
        set: {
          'filter.env': 5.5,
          'fenv.attack': 2.8,
          'fenv.decay': 5.4,
          'fenv.sustain': 1.5,
          'fenv.release': 3.2,
        },
        notes: {
          'filter.env': 'about 4.4 octaves of lift at the top of the sweep.',
          'fenv.attack':
            'short, but long enough to hear the filter open: the "b". At 0 the filter jumps open and the note has a hard front.',
          'fenv.sustain':
            'the "wow", closing over about a quarter of a second to a low level. RELEASE 41 ms.',
        },
        listen: 'set ATTACK to 0 and back to 2.8 to hear "dow" turn into "bwow".',
      },
      {
        title: 'Plain bass volume',
        module: 'amp',
        why: 'A plain loudness envelope. The filter does the shaping, so the volume just needs to hit and hold.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5.5,
          'aenv.sustain': 7,
          'aenv.release': 3,
        },
        notes: {
          'aenv.attack': 'full level at once.',
          'aenv.sustain':
            'a slight drop after the front, then held notes keep most of their weight in the low end.',
          'aenv.release': 'a quick stop when you let go, keeping the line tight.',
        },
        listen: 'even, solid notes under the squelch.',
      },
      {
        title: 'AUTO glide, RETRIG off',
        module: 'glide',
        why: 'Glide, or portamento, and the trigger mode give the rubbery slur between notes.',
        set: {
          'glide.rate': 2.5,
          'glide.mode': 'auto',
          'mode.retrig': false,
        },
        notes: {
          'glide.rate': 'a slide of about a fifth of a second.',
          'glide.mode':
            'slides only when you press a new key while still holding the last one, what other synths call legato or fingered glide.',
          'mode.retrig':
            'overlapping notes do not restart the sweep either, so they sound stretched out of the note before.',
        },
        listen:
          'hold one key and press another. The pitch bends to it with no new "bwow". Lift between them and each gets its own, as every note of the opening pattern does.',
      },
    ],
    context: {
      'filter.res': 'Turns the sweep into a vowel. Below about 4 the bass is just a bright pluck.',
      'fenv.attack': 'The "b" of "bwow". At 0 the filter jumps open and the note has a hard front.',
      'fenv.decay': 'How long the "wow" takes to close.',
      'filter.env': 'How far the filter opens at the top of the sweep.',
      'mix.oscB':
        'The square wave an octave below. It keeps the low end full while the resonance does its work.',
      'glide.mode': 'AUTO: only overlapping notes slide.',
      'mode.retrig':
        'Off, so overlapping notes do not restart the sweep. That is what makes them sound stretched.',
    },
    tweaks: [
      {
        id: 'fenv.attack',
        try: 'Compare 0 with 2.8, then try 4.5',
        hear: '"Dow", then "bwow", then at 4.5 a slower "mwow" that lags behind the beat.',
      },
      {
        id: 'filter.res',
        try: 'Move between 3 and 8',
        hear: 'From a plain plucked bass to a thin, whistling squelch. Above 7 the low end starts to empty out.',
      },
      {
        id: 'glide.rate',
        try: 'Raise to 4.5',
        hear: 'The slurs between overlapping notes take over half a second and sound lazy and slurred.',
      },
      {
        id: 'mode.retrig',
        try: 'Switch RETRIG on',
        hear: 'Every note now gets its own "bwow", including the slurred ones. Tighter, and less elastic.',
      },
    ],
  },
  {
    id: 'bubble-lofreq-bass',
    name: 'Bubbling Second-LFO Bass',
    ref: 'Resonant bass bubbling six times a second as it sounds, the P-Funk synth bass of Parliament’s "Flash Light" era',
    artist: 'Parliament',
    tags: ['bass', 'p-funk', 'funk', '70s'],
    level: 2,
    blurb:
      'Resonant bass whose tone bubbles up and down about six times a second while each note sounds.',
    how: 'Bernie Worrell played the synth bass on "Flash Light" on Minimoogs, working the filter as he went. This patch gets a similar constantly moving filter from the Pro-1’s own trick: Oscillator B is switched to LO FREQ, which drops it far below hearing and turns it into a second LFO. Its triangle is sent to the cutoff of a resonant filter, so the tone bubbles while the note holds. The real LFO is left free, so you can still use it for wheel vibrato or REPEAT.',
    bpm: 100,
    riff: [
      [0, 36, 0.7],
      [1, 36, 0.2],
      [1.5, 39, 0.4],
      [2, 41, 0.7],
      [3, 43, 0.2],
      [3.25, 41, 0.2],
      [3.5, 39, 0.4],
    ],
    steps: [
      {
        title: 'One bright oscillator',
        module: 'osc',
        why: 'One bright oscillator for the bass, because Oscillator B is about to become a modulator.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscA.sync': false,
          'mix.oscA': 8,
          'mix.oscB': 0,
          'mix.noise': 0,
        },
        notes: {
          'oscA.pw':
            'saw and square added together, bright with a hollow body. OCTAVE 1 puts it in bass range; FREQUENCY 0, SYNC off.',
          'mix.noise':
            'only Oscillator A is heard. In low frequency mode Oscillator B would only add clicks.',
        },
        listen: 'a plain, buzzy bass note with no movement.',
      },
      {
        title: 'Resonant bass filter',
        module: 'filter',
        why: 'A resonant low-pass filter for the bubble to move. The Pro-1’s is 24 dB per octave, keeping the lows and cutting the highs steeply.',
        set: {
          'filter.cutoff': 4.4,
          'filter.res': 5.5,
          'filter.env': 3,
          'filter.kbd': 5,
          'fenv.attack': 0,
          'fenv.decay': 5,
          'fenv.sustain': 3,
          'fenv.release': 3.5,
        },
        notes: {
          'filter.cutoff':
            'the centre of the bubble. Lower it and the bottom of each swing will close the filter almost completely.',
          'filter.res': 'a strong peak that will make the swing audible as a moving vowel.',
          'filter.env':
            'the filter envelope, an ADSR (attack, decay, sustain, release), gives each note a bright front with ATTACK 0, DECAY 170 ms and SUSTAIN 3.',
        },
        listen: 'an ordinary resonant bass that sits still once the front has passed.',
      },
      {
        title: 'Turn Oscillator B into a 6 Hz LFO',
        module: 'osc',
        why: 'Oscillator B becomes a second LFO (low-frequency oscillator). LO FREQ drops it far below hearing, and the real LFO stays free for wheel vibrato or REPEAT.',
        set: {
          'oscB.lo': 'lo',
          'oscB.kbd': false,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': -0.75,
        },
        notes: {
          'oscB.pulse':
            'below hearing, and not following the keys, so every note bubbles at the same speed.',
          'oscB.tri':
            'moves the filter smoothly up and down. A saw would ramp and a pulse would jump.',
          'oscB.freq':
            'at 0 it runs at about 8 Hz, and −0.7 brings it down to about 6 Hz. One panel unit is about seven semitones, so small moves change the speed a lot.',
        },
        listen: 'nothing yet. It is not routed anywhere.',
      },
      {
        title: 'Send it to the filter',
        module: 'mod',
        why: 'The modulation section sends Oscillator B to the cutoff, and the bass starts to bubble.',
        set: {
          'mod.oscBAmt': 5.5,
          'mod.oscBRoute': 'direct',
          'mod.toFilter': 'direct',
        },
        notes: {
          'mod.oscBAmt':
            'the cutoff swings about an octave and a half either side of where the envelope leaves it. Less is a gentle wobble; more opens and closes it fully.',
          'mod.oscBRoute': 'onto the always-on bus, not the mod wheel bus (WHEEL).',
          'mod.toFilter': 'the cutoff listens to the DIRECT bus.',
        },
        listen:
          'hold a long note and hear "wub-wub-wub" under the pitch. Turn RESONANCE to 0 and the bubble fades to a faint change in brightness.',
      },
      {
        title: 'Bass volume shape',
        module: 'amp',
        why: 'A simple bass loudness envelope, so the bubble carries on for as long as the note is held.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5.5,
          'aenv.sustain': 8,
          'aenv.release': 3.2,
          'out.volume': 8,
        },
        notes: {
          'aenv.attack': 'an instant start.',
          'aenv.sustain': 'a small dip after the front, then the note holds and keeps bubbling.',
          'aenv.release': 'a quick stop when you let go.',
          'out.volume':
            'a resonant filter this low lets little of the oscillator through, so the output is raised.',
        },
        listen:
          'long notes bubbling evenly from start to finish; short ones catching only one or two bubbles.',
      },
    ],
    context: {
      'oscB.lo': 'Drops Oscillator B below hearing so that it works as an LFO.',
      'oscB.freq':
        'In LO FREQ this is the bubble speed. One panel unit is about seven semitones, so it covers a lot of ground quickly.',
      'oscB.kbd': 'Off, so every note bubbles at the same speed.',
      'oscB.tri': 'A triangle moves the filter smoothly up and down.',
      'mod.oscBAmt': 'How far the cutoff swings: 5.5 is about an octave and a half each way.',
      'filter.res':
        'Makes the swing audible as a moving vowel. With no resonance the bubble is only a faint change in brightness.',
      'mix.oscB': 'At 0. In LO FREQ Oscillator B is far too low to hear and would only add clicks.',
      'filter.cutoff':
        'The centre of the bubble. Lower it and the bottom of each swing closes the filter almost completely.',
    },
    tweaks: [
      {
        id: 'oscB.freq',
        try: 'Move between −2 and 0.5',
        hear: 'The bubble runs from about 3.5 Hz, a slow wobble, to about 10 Hz, a fast flutter.',
      },
      {
        id: 'oscB.kbd',
        try: 'Switch KYBD on',
        hear: 'Oscillator B now follows the keys, so the bubble halves in speed for each octave down. On the low C of the riff, two octaves below middle C, it runs at a quarter speed: about 1.5 Hz.',
      },
      {
        id: 'oscB.pulse',
        try: 'Switch the triangle off and the pulse on',
        hear: 'The cutoff jumps between two positions and the bubble becomes a hard "wa-wa-wa" trill.',
      },
      {
        id: 'mod.oscBAmt',
        try: 'Compare 0 with 5.5, then try 7.5',
        hear: 'At 0 the bass sits still. At 7.5 the swing is nearly three octaves each way and the note almost disappears at the bottom of each bubble.',
      },
    ],
  },
  {
    id: 'growl-funk-lead',
    name: 'Growling Funk Lead',
    ref: 'Bernie Worrell’s Parliament-Funkadelic leads, boiled down: nasal, rough-edged and always growling',
    artist: 'Bernie Worrell',
    tags: ['lead', 'p-funk', 'funk', '70s'],
    level: 3,
    blurb: 'Nasal, rough-edged lead with a constant growl, and vibrato waiting on the mod wheel.',
    how: 'The growl is Oscillator B shaking the filter cutoff at audio rate. Oscillator B follows the keys an octave below the note, so it moves the cutoff up and down a couple of hundred times a second, in step with the pitch. You hear that as a rough, throaty edge that stays the same from note to note. It goes through the DIRECT bus, so it is always there. The LFO is set up for vibrato on the WHEEL bus, so it is silent until you push the mod wheel. One bus is fixed and the other is played by hand.',
    bpm: 96,
    riff: [
      [0, 67, 0.45],
      [0.5, 70, 0.3],
      [0.75, 72, 0.7],
      [1.5, 70, 0.3],
      [2, 67, 0.9],
      [3, 65, 0.3],
      [3.25, 67, 0.2],
      [3.5, 63, 0.45],
    ],
    steps: [
      {
        title: 'A nasal lead tone, with Oscillator B an octave below',
        module: 'osc',
        why: 'A nasal lead voice, with Oscillator B an octave below. A little of B goes into the mixer for body, but its main job comes in step 3, when it shakes the filter.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': true,
          'oscA.pw': 3.5,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': 0,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 8,
          'mix.oscB': 3,
          'mix.noise': 0,
        },
        notes: {
          'oscA.pw':
            'both waves added. The narrowish pulse gives the saw a nasal, reedy edge. OCTAVE 2, FREQUENCY 0, SYNC off.',
          'oscB.octave':
            'an octave below A, in tune, low frequency at NORMAL and keyboard on. Following the keys means the growl will keep the same character on every note.',
          'mix.noise': 'A carries the lead; B adds a little weight underneath.',
        },
        listen: 'a bright, buzzy, slightly honky lead with no movement yet.',
      },
      {
        title: 'Resonant filter, half closed',
        module: 'filter',
        why: 'A resonant low-pass filter, half closed. The resonant peak is what Oscillator B will shake to make the growl.',
        set: {
          'filter.cutoff': 4.8,
          'filter.res': 5,
          'filter.env': 3.5,
          'filter.kbd': 6,
          'fenv.attack': 0,
          'fenv.decay': 5.5,
          'fenv.sustain': 4,
          'fenv.release': 4,
        },
        notes: {
          'filter.res':
            'a darkish tone with a strong, vocal peak. At 0 resonance the growl in the next step is much milder.',
          'filter.kbd': 'a little more than half tracking, so high notes stay bright.',
          'filter.env':
            'the filter envelope, an ADSR (attack, decay, sustain, release), brightens the front of each note. ATTACK 0, DECAY 270 ms, SUSTAIN 4, RELEASE 87 ms.',
        },
        listen: 'a "yow" at the start of each note, settling to a nasal hold.',
      },
      {
        title: 'Oscillator B to the filter, DIRECT',
        module: 'mod',
        why: 'Oscillator B now moves the cutoff at audio rate, a couple of hundred times a second, in step with the pitch. That is far too fast to hear as wobble; you hear it as a rough, throaty edge.',
        set: {
          'mod.oscBAmt': 4.5,
          'mod.oscBRoute': 'direct',
          'mod.toFilter': 'direct',
        },
        notes: {
          'mod.oscBAmt':
            'the cutoff is pushed an octave either way. More is a harsher, buzzier growl; less is a slight grit.',
          'mod.oscBRoute':
            'onto the always-on bus, so the growl is part of the basic sound and needs no wheel.',
          'mod.toFilter': 'the filter listens to the DIRECT bus, which carries only Oscillator B.',
        },
        listen:
          'the tone turning rough and throaty, the same on every note. Set AMOUNT OSC B to 0 and back to compare.',
      },
      {
        title: 'Vibrato on the WHEEL bus',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator) is set up for vibrato, but on the WHEEL bus, so it is silent until you push the mod wheel. One bus is fixed and the other is played by hand.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 7,
          'mod.lfoAmt': 2,
          'mod.lfoRoute': 'wheel',
          'mod.toAFreq': 'wheel',
          'mod.toBFreq': 'wheel',
        },
        notes: {
          'lfo.tri': 'a smooth up-and-down, the usual vibrato shape.',
          'lfo.rate': 'about five wobbles a second, a fairly quick, singing vibrato.',
          'mod.lfoAmt': 'the most the wheel can bring in, about a semitone each way.',
          'mod.lfoRoute':
            'both oscillators listen to the WHEEL bus, so they wobble together and stay in tune with each other.',
        },
        listen: 'nothing with the wheel down. Push it up on a held note and vibrato fades in.',
      },
      {
        title: 'Lead volume and AUTO glide',
        module: 'amp',
        why: 'Lead volume and a slide between overlapping notes.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 8,
          'aenv.release': 4,
          'glide.rate': 2.2,
          'glide.mode': 'auto',
          'out.volume': 8.5,
        },
        notes: {
          'aenv.sustain': 'an immediate start with a slight dip, then held notes stay strong.',
          'aenv.release': 'a short tail so phrases do not sound chopped.',
          'glide.rate':
            'glide (portamento) slides the pitch, and AUTO does it only when a new key is pressed while the last is still held.',
          'out.volume': 'raised to make up for the level the resonance takes away.',
        },
        listen:
          'in the riff the second note runs into the third, and that join slides; the detached notes jump.',
      },
    ],
    context: {
      'mod.oscBAmt': 'The amount of growl. 4.5 moves the cutoff one octave each way.',
      'mod.oscBRoute':
        'DIRECT, so the growl is part of the basic sound and does not need the wheel.',
      'mod.toFilter':
        'Down at DIR, so the filter hears the DIRECT bus, which carries only Oscillator B.',
      'oscB.octave':
        'The pitch of the growl relative to the note. One octave below gives a throaty roughness.',
      'oscB.kbd': 'On, so the growl keeps the same character on every note.',
      'filter.res': 'The growl is the resonant peak being shaken. At 0 it is much milder.',
      'mod.lfoRoute': 'WHEEL, so the vibrato is only heard as you push the mod wheel.',
      'mod.lfoAmt': 'The most vibrato the wheel can bring in: about a semitone each way.',
      'glide.mode': 'AUTO: only overlapping notes slide.',
    },
    tweaks: [
      {
        id: 'mod.oscBAmt',
        try: 'Compare 0 with 4.5, then try 6.5',
        hear: 'At 0 the lead is clean and nasal. At 4.5 it growls. At 6.5 the swing is two octaves each way and the tone breaks up into a rasp.',
      },
      {
        id: 'oscB.octave',
        try: 'Set Oscillator B to octave 2, then 0',
        hear: 'At the same octave as the note the growl is tighter and brighter. Two octaves below, it slows to a purr you can almost count.',
      },
      {
        id: 'oscB.freq',
        try: 'Move to 1.5',
        hear: 'Oscillator B is no longer in tune with the note, so the growl turns clangy and different on every key.',
      },
      {
        id: 'mod.oscBRoute',
        try: 'Flip OSC B ROUTE to WHEEL and FILTER to WH, then push the mod wheel',
        hear: 'The growl now comes in with the wheel. The WHEEL bus is one mix, so Oscillator B also reaches both oscillators’ pitch along with the vibrato, and the result is rougher than the DIRECT version.',
      },
    ],
  },
  {
    id: 'ghost-metal-tones',
    name: 'Unstable Metallic Tones',
    ref: 'Slow, clanging tones with no clear pitch, a new colour on every key, close to Japan’s "Ghosts"',
    artist: 'Japan',
    tags: ['fx', 'new wave', 'art-pop', 'british', '80s'],
    level: 3,
    blurb:
      'Slow, clanging tones with no clear pitch, a different colour on every key and never quite still.',
    how: 'The Prophet-5 was one of the main synths on Japan’s "Tin Drum" album, and the Pro-1 has the same trick of using Oscillator B as a modulator. Here Oscillator B runs at audio rate, is taken off the keyboard so it stays at one fixed pitch, and is sent to both Oscillator A’s pitch and the filter. Modulating pitch that fast adds a cluster of new overtones that are not in tune with the note, which the ear hears as metal. Because Oscillator B does not move with the keys, the cluster is different on every key. A very slow LFO on the same bus stops anything from settling.',
    bpm: 60,
    riff: [
      [0, 62, 1.4],
      [2, 69, 0.9],
      [3.5, 58, 1.9],
      [6, 65, 1.5],
    ],
    steps: [
      {
        title: 'One square wave to listen to',
        module: 'osc',
        why: 'One square wave to listen to. Oscillator B comes out of the mixer: you will hear what it does to Oscillator A, not Oscillator B itself.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'mix.oscA': 7,
          'mix.oscB': 0,
          'mix.noise': 0,
        },
        notes: {
          'oscA.pw':
            'a plain square, hollow and simple. A clean starting point makes the metallic overtones easy to hear later. OCTAVE 2, FREQUENCY 0, SYNC off.',
          'mix.noise':
            'only Oscillator A is heard, slightly lower than usual to leave room for the added overtones.',
        },
        listen: 'a plain hollow tone with a clear pitch.',
      },
      {
        title: 'Oscillator B: fixed pitch, triangle',
        module: 'osc',
        why: 'Oscillator B is set up as a fixed-pitch modulator. It is still at audio rate, but no longer follows the keys.',
        set: {
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 2.3,
          'oscB.lo': 'normal',
          'oscB.kbd': false,
        },
        notes: {
          'oscB.kbd':
            'it sits near the E flat above middle C, about 315 Hz, whatever you play. That is why each key will sound different.',
          'oscB.tri':
            'the smoothest modulator gives the clearest, most bell-like result. A saw would be harsher.',
          'oscB.freq':
            'puts it between the notes of the scale, so it lines up with nothing. Every position gives a different set of clangs. Low frequency stays at NORMAL.',
        },
        listen: 'nothing changes yet. Oscillator B is out of the mixer and not routed.',
      },
      {
        title: 'Oscillator B to pitch and filter',
        module: 'mod',
        why: 'Oscillator B now throws Oscillator A’s pitch up and down 315 times a second. At that speed it is FM (frequency modulation): new overtones appear that are not in tune with the note, and the ear hears metal.',
        set: {
          'mod.oscBAmt': 5.5,
          'mod.oscBRoute': 'direct',
          'mod.toAFreq': 'direct',
          'mod.toFilter': 'direct',
        },
        notes: {
          'mod.oscBAmt': 'about seven semitones each way. More means more metal and less note.',
          'mod.oscBRoute': 'onto the always-on bus.',
          'mod.toFilter':
            'both take the DIRECT bus. The cutoff is shaken at 315 Hz too, which roughens the ring.',
        },
        listen: 'play a few different keys. Each has its own clang, and none has a clear pitch.',
      },
      {
        title: 'A very slow LFO on the same bus',
        module: 'mod',
        why: 'A very slow LFO (low-frequency oscillator) joins Oscillator B on the DIRECT bus, so nothing ever settles.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 1.6,
          'mod.lfoAmt': 2,
          'mod.lfoRoute': 'direct',
        },
        notes: {
          'lfo.tri': 'a smooth drift, no jumps.',
          'lfo.rate': 'one cycle about every five seconds.',
          'mod.lfoAmt':
            'it drifts Oscillator A about a semitone each way and nudges the cutoff, because both destinations already listen to that bus.',
        },
        listen:
          'hold a note. As Oscillator A drifts against the fixed Oscillator B, the overtones slide past each other and the clang slowly changes colour.',
      },
      {
        title: 'A ringing filter that opens slowly',
        module: 'filter',
        why: 'A resonant filter picks out one band of the clang and makes it ring, and a slow envelope lets each note bloom.',
        set: {
          'filter.cutoff': 5.2,
          'filter.res': 6,
          'filter.env': 2,
          'filter.kbd': 5,
          'fenv.attack': 5,
          'fenv.decay': 7,
          'fenv.sustain': 4,
          'fenv.release': 6,
        },
        notes: {
          'filter.res':
            'a strong peak that rings on part of the cluster. Sweep CUTOFF to choose which part.',
          'filter.env':
            'the filter envelope, an ADSR (attack, decay, sustain, release), lifts the cutoff a little on each note.',
          'fenv.attack':
            'the brightness arrives just after the note, a small bloom rather than a hit.',
          'fenv.sustain':
            'with RELEASE 6 (570 ms), a slow settle and a slow close. KEYBOARD AMOUNT stays at 5.',
        },
        listen: 'each note opening slightly after it starts, with a ringing band on top.',
      },
      {
        title: 'Soft start, long fade',
        module: 'amp',
        why: 'The loudness envelope gives each tone a soft start and a long fade, so tones overlap like struck metal dying away.',
        set: {
          'aenv.attack': 4.5,
          'aenv.decay': 7.5,
          'aenv.sustain': 5,
          'aenv.release': 6.6,
        },
        notes: {
          'aenv.attack': 'a soft front, no click.',
          'aenv.sustain': 'a slow fall to half level while the key is held.',
          'aenv.release':
            'about a second of tail after you let go, so each tone hangs on into the next.',
        },
        listen: 'slow notes blurring together, with the clang still shifting as each one fades.',
      },
    ],
    context: {
      'oscB.kbd':
        'Off. The modulator stays put while the note moves, so the relationship between them, and with it the tone, changes on every key.',
      'oscB.freq': 'Tunes the fixed modulator. Every position gives a different set of clangs.',
      'mod.oscBAmt':
        'How far Oscillator B throws Oscillator A’s pitch. More means more metal and less note.',
      'mod.lfoAmt': 'The slow drift that keeps the tone from settling.',
      'lfo.rate': 'The speed of the drift: one cycle every five seconds.',
      'mod.toFilter':
        'The filter takes the same bus, so the cutoff is shaken at 315 Hz too, which roughens the ring.',
      'filter.res': 'Makes one band of the clang ring out.',
      'mix.oscB':
        'At 0. Bring it up and you hear the fixed 315 Hz tone as a drone under every note.',
    },
    tweaks: [
      {
        id: 'oscB.kbd',
        try: 'Switch KYBD on',
        hear: 'The modulator now follows the keys, so every note has the same clang, moved up or down. It is more playable and less strange.',
      },
      {
        id: 'mod.oscBAmt',
        try: 'Move slowly from 0 to 8',
        hear: 'A plain square wave, then a growl, then bells, then at 8 a dense noise-like clang with no pitch left.',
      },
      {
        id: 'oscB.freq',
        try: 'Turn slowly while holding a note',
        hear: 'The overtones fan in and out. Now and then they line up into something nearly musical, then fall apart again.',
      },
      {
        id: 'oscB.saw',
        try: 'Switch the triangle off and the saw on',
        hear: 'A harsher modulator: the bell-like tone turns into a buzzing, ripping one.',
      },
    ],
  },
  {
    id: 'pulsing-seq-bass',
    name: 'Shifting Pulse Sequencer Bass',
    ref: 'A driving sixteenth-note sequence whose tone shifts on every step, under Japan’s "Quiet Life"',
    artist: 'Japan',
    tags: ['seq', 'bass', 'new wave', 'british', '70s'],
    level: 2,
    blurb: 'Driving sixteenth-note bass whose tone is slightly different on every step.',
    how: 'A line of equal sixteenth notes gets dull quickly if every step sounds the same. Here the LFO moves Oscillator A’s pulse width at about 2.5 Hz. That speed is not tied to the tempo, so each step catches the pulse at a different width: one step is hollow, the next thin and nasal. A square wave from Oscillator B an octave down holds the low end steady underneath. On the hardware you would record the notes into the sequencer; here the riff player under the keyboard plays them.',
    bpm: 126,
    riff: [
      [0, 38, 0.2],
      [0.25, 38, 0.2],
      [0.5, 45, 0.2],
      [0.75, 38, 0.2],
      [1, 48, 0.2],
      [1.25, 38, 0.2],
      [1.5, 45, 0.2],
      [1.75, 50, 0.2],
      [2, 41, 0.2],
      [2.25, 41, 0.2],
      [2.5, 48, 0.2],
      [2.75, 41, 0.2],
      [3, 52, 0.2],
      [3.25, 41, 0.2],
      [3.5, 48, 0.2],
      [3.75, 43, 0.2],
    ],
    steps: [
      {
        title: 'Pulse on top, square an octave below',
        module: 'osc',
        why: 'A pulse on top and a square an octave below. Both are square waves for now, so the line is hollow and even.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 5,
          'oscB.octave': '0',
          'oscB.freq': 0,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 8,
          'mix.oscB': 5,
          'mix.noise': 0,
        },
        notes: {
          'oscA.pulse':
            'a square in bass range. Its width will be moved in step 5. Saw and SYNC off, FREQUENCY 0.',
          'oscB.octave':
            'a square an octave below. It is not modulated, so the low end stays steady. Low frequency at NORMAL, keyboard on.',
          'mix.noise': 'A leads, the sub square sits underneath.',
        },
        listen: 'a round, hollow bass with a solid bottom.',
      },
      {
        title: 'A short, resonant pluck on each step',
        module: 'filter',
        why: 'A short, resonant pluck on each step. The Pro-1’s filter is a 24 dB low-pass, and the filter envelope, an ADSR (attack, decay, sustain, release), snaps it open at the start of every note.',
        set: {
          'filter.cutoff': 4,
          'filter.res': 4,
          'filter.env': 4.5,
          'filter.kbd': 6,
          'fenv.attack': 0,
          'fenv.decay': 4.2,
          'fenv.sustain': 1,
          'fenv.release': 2.8,
        },
        notes: {
          'filter.res': 'dark between notes, with a nasal peak.',
          'filter.env': 'opens about three and a half octaves at the front.',
          'fenv.sustain':
            'with ATTACK 0 and RELEASE 28 ms, mostly closed again within 85 ms, so each step gets a quick bright front.',
          'filter.kbd': 'extra tracking makes the higher steps a little brighter.',
        },
        listen: 'a short "dow" on each note of the riff.',
      },
      {
        title: 'Clipped volume shape',
        module: 'amp',
        why: 'A clipped loudness envelope keeps sixteenth notes separate.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 4.8,
          'aenv.sustain': 5,
          'aenv.release': 2.6,
        },
        notes: {
          'aenv.attack': 'hits straight away, on the beat.',
          'aenv.sustain': 'a quick drop to half level, so each step has a punchy front.',
          'aenv.release': 'each note stops before the next begins.',
        },
        listen: 'clear gaps between the sixteenths, which gives the line its drive.',
      },
      {
        title: 'LFO at a speed unrelated to the tempo',
        module: 'lfo',
        why: 'The LFO (low-frequency oscillator) is set to a speed that has nothing to do with the tempo. It will move the pulse width, so every step catches it at a different point.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 5.8,
        },
        notes: {
          'lfo.tri': 'a smooth sweep back and forth.',
          'lfo.rate':
            'the sixteenths run at about 8.4 a second, so the LFO is at a different point in its cycle on every step.',
        },
        listen: 'nothing changes yet, because the LFO is not routed anywhere.',
      },
      {
        title: 'Route it to Oscillator A’s pulse width',
        module: 'mod',
        why: 'Routing the LFO to Oscillator A’s pulse width gives PWM (pulse-width modulation): the pulse keeps changing between hollow and thin.',
        set: {
          'mod.lfoAmt': 6.5,
          'mod.lfoRoute': 'direct',
          'mod.toAPw': 'direct',
        },
        notes: {
          'mod.lfoAmt':
            'about 19 % each way, so the width swings between about 31 % and 69 %. More gives stronger changes; less, subtler ones.',
          'mod.lfoRoute': 'onto the always-on bus.',
          'mod.toAPw': 'Oscillator A’s pulse width listens to that bus.',
        },
        listen:
          'a run of the same note. One step is hollow, the next thin and nasal; no two sound quite the same, while the low square stays steady underneath.',
      },
    ],
    context: {
      'oscA.pw': 'The centre of the swing. At 5 the width moves evenly either side of square.',
      'mod.lfoAmt': 'How far the width swings: 6.5 is about 19 % each way.',
      'lfo.rate':
        'How quickly the tone changes from step to step. It is deliberately not in time with the notes.',
      'mod.toAPw': 'Connects the DIRECT bus (carrying the LFO) to Oscillator A’s pulse width.',
      'mix.oscB':
        'The steady square an octave down. It is not modulated, so the low end does not shift with the tone.',
      'fenv.decay': 'The length of the bright front of each step.',
      'aenv.release': 'Very short, to keep the sixteenth notes apart.',
    },
    tweaks: [
      {
        id: 'mod.lfoAmt',
        try: 'Compare 0 with 6.5',
        hear: 'At 0 every step has the same hollow tone. At 6.5 the tone shifts from step to step.',
      },
      {
        id: 'lfo.rate',
        try: 'Lower to 3',
        hear: 'At about half a cycle a second the change is a slow sweep across each bar, not a step-to-step difference.',
      },
      {
        id: 'oscA.pw',
        try: 'Move to 2.5',
        hear: 'The swing now runs from about 8 % to 45 %, so some steps come out thin and buzzy and none is fully hollow.',
      },
      {
        id: 'filter.cutoff',
        try: 'Open slowly from 3 to 6 while the riff loops',
        hear: 'The line builds from a muted throb to a bright, buzzing sequence.',
      },
    ],
  },
  {
    id: 'octave-stack-bass',
    name: 'Octave-Stacked Riff Bass',
    ref: 'A buzzy bass with its own octave on top, the riff that carries Eurythmics’ "Sweet Dreams (Are Made of This)"',
    artist: 'Eurythmics',
    tags: ['bass', 'synth-pop', 'british', '80s'],
    level: 1,
    blurb: 'Buzzy, sustained bass with its own octave on top, for riffs that carry a whole song.',
    how: 'Two saws tuned an octave apart play every note as a stacked pair, so one line does the work of a bass and a riff at once. The filter is left half open, which keeps the buzz of the saws, and the volume envelope holds each note at nearly full level for as long as the key is down. That sustained, even level is what separates this from a plucked bass: the rhythm comes from note lengths, not from the envelope.',
    bpm: 125,
    riff: [
      [0, 40, 0.4],
      [0.5, 40, 0.2],
      [0.75, 47, 0.2],
      [1, 40, 0.4],
      [1.5, 43, 0.4],
      [2, 45, 0.4],
      [2.5, 45, 0.2],
      [2.75, 43, 0.2],
      [3, 38, 0.4],
      [3.5, 35, 0.4],
    ],
    steps: [
      {
        title: 'Two saws an octave apart',
        module: 'osc',
        why: 'Two saws an octave apart play every note as a stacked pair, so one line does the work of a bass and a riff at once.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0.06,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscA.saw': 'the bass note, bright and buzzy. Pulse and SYNC off, FREQUENCY 0.',
          'oscB.octave':
            'the stacked octave above. Triangle and pulse off; low frequency at NORMAL, keyboard on.',
          'oscB.freq':
            'a very small detune. At exactly 0 the two saws can lock into one static tone.',
        },
        listen: 'only the lower saw is in the mixer so far. The octave comes in next.',
      },
      {
        title: 'Low octave in front',
        module: 'mixer',
        why: 'The mixer balance decides how much of the upper octave you hear.',
        set: {
          'mix.oscA': 8,
          'mix.oscB': 5.5,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscA': 'the low octave stays in front for weight.',
          'mix.oscB': 'the upper saw a little behind.',
          'mix.noise': 'no noise.',
        },
        listen:
          'bring OSC B up from 0 and notice the point where the bass turns into a riff. Stop there or go past it to taste.',
      },
      {
        title: 'Half-open filter',
        module: 'filter',
        why: 'A half-open low-pass filter keeps the buzz of the saws. The filter envelope, an ADSR (attack, decay, sustain, release), adds a slightly brighter front.',
        set: {
          'filter.cutoff': 5,
          'filter.res': 2,
          'filter.env': 3,
          'filter.kbd': 6,
          'fenv.attack': 0,
          'fenv.decay': 5,
          'fenv.sustain': 4,
          'fenv.release': 3.2,
        },
        notes: {
          'filter.res':
            'half open with a little peak. Lower it for a rounder, more ordinary bass; raise it for more buzz.',
          'filter.kbd': 'slightly more than half tracking, so higher notes stay bright.',
          'fenv.decay': 'a small bright front on each note.',
          'fenv.release': 'keeps held notes buzzy after the front has passed.',
        },
        listen: 'a small push at the start of each note, then a steady buzzy tone.',
      },
      {
        title: 'Held, even volume',
        module: 'amp',
        why: 'Held, even volume. The rhythm comes from note lengths, not from the envelope.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5.5,
          'aenv.sustain': 8,
          'aenv.release': 3,
        },
        notes: {
          'aenv.attack': 'full level at once.',
          'aenv.sustain':
            'a slight dip after the front, then notes hold nearly full level for as long as the key is down.',
          'aenv.release': 'short notes stop cleanly.',
        },
        listen:
          'long notes staying loud to the end. That sustained, even level is what separates this from a plucked bass.',
      },
    ],
    context: {
      'oscB.octave':
        'One octave above Oscillator A. This is the stacked octave that makes the line read as a riff.',
      'mix.oscB': 'How much of the upper octave you hear.',
      'oscB.freq': 'A very small detune. At exactly 0 the two saws can lock into one static tone.',
      'filter.cutoff':
        'Half open. Lower it for a rounder, more ordinary bass; raise it for more buzz.',
      'fenv.sustain': 'Keeps held notes bright after the front has passed.',
      'aenv.sustain': 'High, so notes hold their level for as long as the key is down.',
    },
    tweaks: [
      {
        id: 'mix.oscB',
        try: 'Compare 0 with 5.5, then try 8',
        hear: 'At 0 it is a plain saw bass. At 5.5 the octave makes it a riff. At 8 the upper octave starts to lead.',
      },
      {
        id: 'filter.cutoff',
        try: 'Sweep between 3.5 and 7',
        hear: 'From a dark, rounded bass to a fully open buzz.',
      },
      {
        id: 'oscA.pulse',
        try: 'Switch Oscillator A’s pulse on as well',
        hear: 'The low octave gets thicker and more hollow underneath the buzz.',
      },
      {
        id: 'aenv.sustain',
        try: 'Lower to 2',
        hear: 'Notes now fall away after the start, and the riff turns into a plucked line.',
      },
    ],
  },
  {
    id: 'lfo-sync-lead',
    name: 'LFO-Swept Sync Lead',
    ref: 'A quirky sync lead that goes "wee-oo-wee-oo" by itself, as on Thomas Dolby’s "She Blinded Me with Science"',
    artist: 'Thomas Dolby',
    tags: ['lead', 'synth-pop', 'new wave', 'british', '80s'],
    level: 2,
    blurb: 'Quirky, talkative lead whose tone goes "wee-oo-wee-oo" three times a second by itself.',
    how: 'With SYNC on, Oscillator A is restarted by Oscillator B on every cycle, so Oscillator B fixes the pitch and Oscillator A’s own frequency only changes the tone. Most sync patches sweep that frequency once per note with an envelope. This one hands the job to the LFO, so the vowel-like sweep repeats for as long as a note is held. The LFO runs freely and does not restart with each key, so every note catches the sweep at a different point and no two short notes sound alike.',
    bpm: 116,
    riff: [
      [0, 64, 0.2],
      [0.5, 64, 0.2],
      [1, 67, 0.7],
      [2, 62, 0.2],
      [2.5, 69, 0.2],
      [3, 66, 0.9],
    ],
    steps: [
      {
        title: 'Sync Oscillator A to Oscillator B',
        module: 'osc',
        why: 'Hard sync ties Oscillator A to Oscillator B. On the Pro-1 it is A that gets restarted every time B completes a cycle, the reverse of most synths, so B sets the pitch and A’s frequency only changes the tone.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.sync': true,
          'oscA.octave': '3',
          'oscA.freq': 0,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscA.sync': 'the heart of the sound.',
          'oscB.octave': 'sets the pitch you hear. Low frequency at NORMAL, keyboard on.',
          'oscA.saw':
            'an octave above B. This is the centre of the sweep: higher is thinner and more nasal. Pulse off, FREQUENCY 0.',
        },
        listen:
          'turn Oscillator A’s FREQUENCY by hand. The note stays put and the tone changes, from hollow to thin and nasal.',
      },
      {
        title: 'Mostly the synced oscillator',
        module: 'mixer',
        why: 'Mostly the synced oscillator, with a little plain saw underneath.',
        set: {
          'mix.oscA': 8,
          'mix.oscB': 3,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscA': 'carries the sound.',
          'mix.oscB':
            'a little of Oscillator B’s plain saw for body. It steadies the pitch while the sync tone moves.',
          'mix.noise': 'no noise.',
        },
        listen:
          'the synced tone in front with a smooth saw behind. Turn OSC B to 0 and the lead gets thinner.',
      },
      {
        title: 'LFO at about 3 Hz',
        module: 'lfo',
        why: 'The LFO (low-frequency oscillator) will turn Oscillator A’s frequency for you, three times a second.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 6.1,
        },
        notes: {
          'lfo.tri': 'a smooth up-and-down, so the sweep goes both ways evenly.',
          'lfo.rate': 'about three cycles a second, how fast the tone opens and closes.',
        },
        listen: 'nothing changes yet, because the LFO is not routed anywhere.',
      },
      {
        title: 'Let the LFO turn Oscillator A’s frequency for you',
        module: 'mod',
        why: 'The LFO goes to Oscillator A’s frequency, so the sync sweep repeats for as long as a note is held.',
        set: {
          'mod.lfoAmt': 6,
          'mod.lfoRoute': 'direct',
          'mod.toAFreq': 'direct',
        },
        notes: {
          'mod.lfoAmt':
            'about eight and a half semitones either side of A’s setting. A always stays above B, which is what sync needs.',
          'mod.lfoRoute': 'onto the always-on bus.',
          'mod.toAFreq': 'Oscillator A’s pitch listens to the DIRECT bus.',
        },
        listen:
          'hold a note and hear the tone open and close like a mouth, "wee-oo-wee-oo", with the pitch steady. The LFO runs freely, so short notes each catch it at a different point.',
      },
      {
        title: 'Open filter, plain volume',
        module: 'filter',
        why: 'The sync sweep is the tone control here, so the filter stays open and out of the way.',
        set: {
          'filter.cutoff': 7,
          'filter.res': 2,
          'filter.env': 1.5,
          'filter.kbd': 5,
          'fenv.attack': 0,
          'fenv.decay': 5,
          'fenv.sustain': 5,
          'fenv.release': 4,
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 8,
          'aenv.release': 3.8,
          'mode.retrig': true,
        },
        notes: {
          'filter.res': 'the low-pass filter wide open, so the sweep is not hidden.',
          'filter.env':
            'the filter envelope, an ADSR (attack, decay, sustain, release), adds only a touch of brightness at the front. KEYBOARD AMOUNT 5; filter ATTACK 0, DECAY 170 ms, SUSTAIN 5, RELEASE 87 ms.',
          'aenv.release': 'an immediate start, strong held level and a short tail.',
          'mode.retrig': 'fast repeated notes each restart the envelopes and start cleanly.',
        },
        listen: 'plain, clean notes with the sync sweep doing all the talking.',
      },
    ],
    context: {
      'oscA.sync':
        'The heart of the sound. Switch it off and the LFO just bends Oscillator A’s pitch up and down like a siren.',
      'oscA.octave':
        'An octave above Oscillator B. This is the centre of the sweep: higher is thinner and more nasal.',
      'oscA.freq': 'With SYNC on this is a tone control. It shifts the centre of the sweep.',
      'mod.lfoAmt': 'The width of the sweep: 6 is about eight and a half semitones each way.',
      'lfo.rate': 'How fast the tone opens and closes.',
      'mod.toAFreq': 'Connects the DIRECT bus (carrying the LFO) to Oscillator A’s frequency.',
      'mix.oscB': 'A little plain saw under the synced oscillator, for body.',
      'filter.cutoff': 'Open, so that the sync sweep is not hidden.',
    },
    tweaks: [
      {
        id: 'lfo.saw',
        try: 'Switch the triangle off and the saw on',
        hear: 'The tone now climbs and snaps back, three times a second: "zip, zip, zip" in place of "wee-oo".',
      },
      {
        id: 'lfo.rate',
        try: 'Move between 4 and 8.5',
        hear: 'At 4 one slow sweep lasts more than a second. At 8.5 it is a 12 Hz flutter, like a rolled "r".',
      },
      {
        id: 'mod.lfoAmt',
        try: 'Raise to 7.2',
        hear: 'A wider sweep of about an octave each way. At the bottom of each sweep Oscillator A drops to Oscillator B’s pitch and the tone goes briefly plain.',
      },
      {
        id: 'mod.lfoRoute',
        try: 'Flip LFO ROUTE to WHEEL and OSC A FREQ to WH, then move the mod wheel',
        hear: 'The wheel now sets the width of the sweep, from none to full.',
      },
    ],
  },
  {
    id: 'abrasive-fm-drone',
    name: 'Abrasive Sweeping Drone',
    ref: 'A harsh, grinding, self-opening drone from Cabaret Voltaire and early Human League’s "The Dignity of Labour"',
    artist: 'Cabaret Voltaire / early Human League',
    tags: ['drone', 'industrial', 'experimental', 'british', '70s', 'patch'],
    level: 3,
    blurb:
      'A harsh, grinding drone that plays by itself and slowly opens and closes, faster while a key is held.',
    how: 'DRONE holds the gate open, so the synth sounds with no key down. The grinding comes from Oscillator B: taken off the keyboard and parked at about 50 Hz, it throws Oscillator A’s pitch ten semitones either way fifty times a second. That uses up the DIRECT bus, and anything else put on that bus would reach Oscillator A’s pitch as well. So the slow filter sweep goes round the matrix by cable: LFO OUT into CUTOFF CV. A second cable, GATE into LFO CV, turns the keyboard into a speed control for the sweep.',
    bpm: 40,
    riff: [
      [0, 45, 2.9],
      [4, 41, 3.9],
    ],
    steps: [
      {
        title: 'Hold the gate open',
        module: 'mode',
        why: 'DRONE holds the gate open, the signal that normally says a key is down, so the synth keeps sounding with no key held. Keys now only choose the pitch.',
        set: {
          'mode.drone': true,
          'mode.repeat': false,
          'aenv.attack': 6,
          'aenv.sustain': 8,
          'fenv.sustain': 5,
        },
        notes: {
          'mode.repeat':
            'both envelopes rise to their sustain levels and stay there. Switch DRONE off to stop the sound.',
          'aenv.attack':
            'the drone fades in over about a quarter of a second and then holds just under full level. SUSTAIN is now the drone’s volume.',
          'fenv.sustain':
            'where the filter envelope parks. With no ENVELOPE AMOUNT it has no effect yet.',
        },
        listen:
          'a plain saw sounding on its own. Press a key to change its pitch; letting go does not stop it.',
      },
      {
        title: 'A thick low tone with some noise',
        module: 'osc',
        why: 'A thick low tone, with Oscillator B parked at a fixed low pitch as a hum and a little noise on top.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': true,
          'oscA.pw': 4,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '0',
          'oscB.freq': -3.3,
          'oscB.lo': 'normal',
          'oscB.kbd': false,
          'mix.oscA': 8,
          'mix.oscB': 4,
          'mix.noise': 2.5,
        },
        notes: {
          'oscB.octave':
            'PULSE WIDTH 4 (41 %), both waves added for a buzzy, reedy low note. FREQUENCY 0, SYNC off.',
          'oscB.saw':
            'it no longer follows the keys, so it stays put whichever note Oscillator A plays. Low frequency at NORMAL.',
          'oscB.freq': 'parks it at about 50 Hz. Small moves here change the grind a lot later.',
          'mix.noise':
            'A in front, the fixed hum under it, and a little white noise hiss for the filter to sweep later.',
        },
        listen: 'a steady low drone with a hum that does not move when you change key.',
      },
      {
        title: 'Oscillator B grinds Oscillator A’s pitch',
        module: 'mod',
        why: 'Oscillator B now grinds Oscillator A’s pitch. Using one oscillator to move another’s pitch is FM (frequency modulation); at 50 Hz it sits between a rattle and a new tone.',
        set: {
          'mod.oscBAmt': 6.5,
          'mod.oscBRoute': 'direct',
          'mod.toAFreq': 'direct',
        },
        notes: {
          'mod.oscBAmt':
            'Oscillator A is pushed about ten semitones each way, 50 times a second. More is harsher; less is a buzzing vibrato.',
          'mod.oscBRoute':
            'onto the always-on bus. That uses up the DIRECT bus: anything else put on it would reach Oscillator A’s pitch too.',
          'mod.toAFreq': 'Oscillator A’s pitch listens to the DIRECT bus.',
        },
        listen:
          'the steady low tone turning into a grinding one, slow enough to hear as a rattle and fast enough to add a mass of overtones.',
      },
      {
        title: 'Resonant filter, no envelope',
        module: 'filter',
        why: 'A resonant low-pass filter with no envelope. In DRONE mode the envelope never moves, so the movement will come from a cable.',
        set: {
          'filter.cutoff': 6,
          'filter.res': 5,
          'filter.env': 0,
          'filter.kbd': 3,
        },
        notes: {
          'filter.cutoff': 'fairly open for now. It will be the middle of the sweep.',
          'filter.res': 'a strong peak, so the sweep will have a moving point you can follow.',
          'filter.env':
            'the envelope sits still at its sustain, so any amount would only shift the cutoff by a fixed step.',
          'filter.kbd':
            'less tracking than the starting 5, so the key you choose changes the brightness only a little.',
        },
        listen: 'the grind losing some of its top and gaining a slight ring.',
      },
      {
        title: 'Patch LFO OUT into CUTOFF CV',
        module: 'patch',
        why: 'The slow sweep goes round the matrix by cable. The LFO (low-frequency oscillator) has an output jack, and CUTOFF CV adds a control voltage to the CUTOFF knob. Cable LFO OUT → CUTOFF CV: the matrix could send the LFO to the filter only through a bus, and the DIRECT bus would hand the same sweep to Oscillator A’s pitch. The cable gives the LFO its own path. Depth: fixed at five octaves each way. The drone sinks to a rumble at about 40 Hz and then opens completely. The CUTOFF knob sets the middle of the sweep; lower it and the drone spends more time closed.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 1.2,
        },
        notes: {
          'lfo.rate': 'one smooth cycle about every six seconds. Saw and pulse off.',
        },
        cables: [['j.lfoOut', 'j.cutoffCv']],
        listen: 'the grind and the noise closing and opening together over six seconds.',
      },
      {
        title: 'Patch GATE into LFO CV',
        module: 'patch',
        why: 'A second cable turns the keyboard into a speed control for the sweep. GATE sends a voltage while a key is down, and LFO CV adds a voltage to the LFO’s speed. Cable GATE → LFO CV: DRONE keeps the envelopes open, but the GATE jack still follows the keys. The jack has a fixed depth of three octaves of speed, so while a key is down the LFO runs eight times faster: about 1.3 Hz in place of one sweep every six seconds.',
        cables: [['j.gate', 'j.lfoCv']],
        listen:
          'hold a key and the sweep speeds up into a churning wobble; let go and it slows back to a crawl. Play and release to stir the drone up and let it settle.',
      },
    ],
    context: {
      'mode.drone': 'Keeps the sound going with no key held. Switch it off to stop the drone.',
      'oscB.kbd': 'Off, so the grinding stays at 50 Hz whichever note Oscillator A is playing.',
      'oscB.freq': 'The speed of the grind. Small moves change its character a lot.',
      'mod.oscBAmt':
        'How far Oscillator B throws Oscillator A’s pitch: 6.5 is about ten semitones each way.',
      'mix.noise':
        'A little hiss that the filter sweep opens and closes along with everything else.',
      'filter.cutoff':
        'The middle of the ten-octave sweep supplied by the LFO cable. Lower it and the drone spends more of each cycle closed down.',
      'filter.res': 'Gives the sweep a moving peak you can follow.',
      'lfo.rate':
        'The resting speed of the sweep. The GATE cable multiplies it by eight while a key is held.',
      'filter.env':
        'At 0. In DRONE mode the envelope sits still, so it would only shift the cutoff by a fixed amount.',
    },
    tweaks: [
      {
        id: 'oscB.freq',
        try: 'Move slowly between −5 and 0',
        hear: 'The grind runs from about 44 Hz, a loose rattle, up to 65 Hz, a tighter buzz. The overtones rearrange themselves as you go.',
      },
      {
        id: 'mod.oscBAmt',
        try: 'Compare 0 with 6.5, then try 9',
        hear: 'At 0 it is a steady low chord of hum and note. At 9 the swing is nearly twenty semitones each way and the pitch is lost in the grinding.',
      },
      {
        id: 'lfo.pulse',
        try: 'Switch the triangle off and the pulse on',
        hear: 'The filter slams between shut and open with no sweep in between. Hold a key to make it chop faster.',
      },
      {
        id: 'oscA.sync',
        try: 'Switch SYNC on',
        hear: 'Oscillator A is locked to the 50 Hz of Oscillator B, so the keys stop changing the pitch and the pitch modulation turns into a snarling change of tone.',
      },
    ],
  },
  {
    id: 'interlock-pluck',
    name: 'Key-Accented Interlocking Pluck',
    ref: 'A short pluck, muted low and bright high, for fast interlocking patterns that slip against the bar',
    artist: 'Minimalist interlocking patterns',
    tags: ['pluck', 'prog', 'experimental', 'british', '80s', 'patch'],
    level: 3,
    blurb:
      'Short pluck that is muted on low notes and bright on high ones, for fast repeating patterns.',
    how: 'Interlocking guitar patterns are often picked with notes that run from damped to ringing. This patch gives a synth pluck the same spread, and ties it to pitch. KEYBOARD AMOUNT is turned to 0 and a cable from KYBD CV to CUTOFF CV takes over, tracking five times more steeply than the knob can. Notes below middle C come out muted and notes above it bright. The riff is a five-note cell played in sixteenth notes, so it slips against the bar and the bright notes fall in a different place each time round.',
    bpm: 132,
    riff: [
      [0, 57, 0.2],
      [0.25, 64, 0.2],
      [0.5, 60, 0.2],
      [0.75, 67, 0.2],
      [1, 62, 0.2],
      [1.25, 57, 0.2],
      [1.5, 64, 0.2],
      [1.75, 60, 0.2],
      [2, 67, 0.2],
      [2.25, 62, 0.2],
      [2.5, 57, 0.2],
      [2.75, 64, 0.2],
      [3, 60, 0.2],
      [3.25, 67, 0.2],
      [3.5, 62, 0.2],
      [3.75, 57, 0.2],
    ],
    steps: [
      {
        title: 'A narrow pulse with a triangle above',
        module: 'osc',
        why: 'A narrow pulse with a quiet triangle above it gives a plucked-string sort of tone.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 3,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '3',
          'oscB.freq': 0,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 8,
          'mix.oscB': 4,
          'mix.noise': 0,
        },
        notes: {
          'oscA.pw':
            'fairly narrow, so the tone is thin and string-like. Saw off, OCTAVE 2, FREQUENCY 0, SYNC off.',
          'oscB.octave':
            'an octave higher and smooth, to give the top of each note a rounder ring. Saw and pulse off; low frequency at NORMAL, keyboard on, in tune.',
          'mix.noise':
            'the pulse leads and the triangle sits quietly above. You will hear it mostly on the bright notes.',
        },
        listen: 'a thin, hollow tone with a faint high shine.',
      },
      {
        title: 'Pluck filter with keyboard tracking off',
        module: 'filter',
        why: 'A pluck filter with its keyboard tracking turned off, so the cable in step 5 can take over. The Pro-1’s filter is a 24 dB low-pass, and the filter envelope, an ADSR (attack, decay, sustain, release), flicks it open on each note.',
        set: {
          'filter.cutoff': 4.2,
          'filter.res': 3,
          'filter.env': 4,
          'filter.kbd': 0,
          'fenv.attack': 0,
          'fenv.decay': 4.4,
          'fenv.sustain': 0.5,
          'fenv.release': 3,
        },
        notes: {
          'filter.res': 'dark at rest, with a small peak for a bit of bite.',
          'filter.env': 'opens just over three octaves at the front: the size of the pluck.',
          'fenv.sustain': 'with ATTACK 0 and RELEASE 34 ms, closed again within 100 ms.',
          'filter.kbd':
            'every note has the same cutoff, so the cable will be the only key tracking.',
        },
        listen: 'the high notes of the riff sounding duller than the low ones.',
      },
      {
        title: 'Notes that die away by themselves',
        module: 'amp',
        why: 'Notes that die away by themselves, like a picked string.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5.2,
          'aenv.sustain': 0,
          'aenv.release': 3.5,
          'out.volume': 8.5,
        },
        notes: {
          'aenv.attack': 'instant, so the pluck lands on the beat.',
          'aenv.sustain':
            'the whole note is over in about a fifth of a second, however long the key is held.',
          'aenv.release': 'a short tail after the key comes up.',
          'out.volume': 'raised because plucked notes sound quieter than held ones.',
        },
        listen: 'short, separate plucks with a clear gap between them.',
      },
      {
        title: 'Retrigger every note',
        module: 'mode',
        why: 'A fast pattern is played with overlapping fingers, and RETRIG makes sure each key still gets a pluck.',
        set: {
          'mode.retrig': true,
        },
        notes: {
          'mode.retrig':
            'every key press restarts both envelopes. In NORMAL an overlapped note would change pitch without a new pluck, and with SUSTAIN at 0 it might hardly sound.',
        },
        listen: 'every note of the riff clicking evenly, however the notes overlap.',
      },
      {
        title: 'Patch KYBD CV into CUTOFF CV',
        module: 'patch',
        why: 'The cable ties brightness to pitch. KYBD CV sends the keyboard pitch as a control voltage, and CUTOFF CV adds a voltage to the CUTOFF knob. Cable KYBD CV → CUTOFF CV: the voltage is zero at middle C, and the jack moves the cutoff five octaves for each octave played. KEYBOARD AMOUNT at 10 would give only one. Each semitone now moves the cutoff nearly half an octave. Across the riff: the A below middle C rests at about 150 Hz and sounds damped; the G above middle C rests at about 2.7 kHz and rings. CUTOFF knob: now sets the cutoff at middle C, so it moves the whole muted-to-bright spread up or down.',
        cables: [['j.kybdCv', 'j.cutoffCv']],
        listen:
          'the five-note cell slipping against the bar, with the bright notes landing in a different place each time round.',
      },
    ],
    context: {
      'filter.kbd': 'At 0, so the cable is the only key tracking and its effect is easy to hear.',
      'filter.cutoff':
        'The cutoff at middle C. The cable pivots around that note, so this knob moves the whole muted-to-bright spread up or down.',
      'filter.env': 'The size of the pluck on every note.',
      'fenv.decay': 'The length of the bright front of each note.',
      'aenv.decay': 'The length of the whole note.',
      'oscA.pw': 'A fairly narrow pulse, for a string-like tone.',
      'mix.oscB': 'The triangle an octave up. You hear it mostly on the bright notes.',
      'out.volume': 'Raised to make up for the short notes.',
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Move between 3 and 5.5',
        hear: 'At 3 only the top notes of the cell ring and the rest are thuds. At 5.5 everything is bright except the lowest note.',
      },
      {
        id: 'filter.kbd',
        try: 'Raise to 10',
        hear: 'Knob and cable add up to six octaves of cutoff per octave played. The spread from muted to bright gets a little steeper still.',
      },
      {
        id: 'filter.res',
        try: 'Raise to 6',
        hear: 'The bright notes gain a hard, wiry ping and the muted ones a rounded knock.',
      },
      {
        id: 'aenv.decay',
        try: 'Shorten to 4',
        hear: 'Every note becomes a dry tick and the pattern sounds more like tuned percussion.',
      },
    ],
  },
  {
    id: 'mellow-horn-lead',
    name: 'Mellow Horn Line',
    ref: 'Synth brass with the blare taken out: a soft, round horn line with light vibrato for slow melodies',
    artist: 'Early-1980s synth-pop',
    tags: ['brass', 'lead', 'synth-pop', 'british', '80s'],
    level: 2,
    blurb: 'Soft, rounded horn-like lead for slow melodies, with a light vibrato.',
    how: 'This is synth brass with the blare taken out. The tone is mostly Oscillator B’s triangle with a quieter saw from Oscillator A for a little buzz. The filter starts nearly closed and the envelope opens it over about 115 ms, which is slow enough to hear as the note swelling, the way a softly blown horn does. It never opens far, so the sound stays round. A shallow 5 Hz vibrato on both oscillators and AUTO glide on overlapping notes make a slow line sing. The pattern it opens with plays its notes apart, so nothing slides there: hold one key into the next to hear the slur.',
    bpm: 76,
    riff: [
      [0, 65, 1.4],
      [1.5, 68, 0.55],
      [2, 70, 1.9],
      [4, 72, 0.9],
      [5, 68, 0.9],
      [6, 67, 1.9],
    ],
    steps: [
      {
        title: 'Triangle with a little saw',
        module: 'osc',
        why: 'Synth brass with the blare taken out starts from a soft wave: mostly Oscillator B’s triangle, with a quieter saw from Oscillator A for a little buzz.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscB.tri': 'few overtones, which keeps the sound soft. Saw and pulse off.',
          'oscA.saw': 'the buzz that makes it read as brass. Pulse and SYNC off.',
          'oscB.freq':
            'same octave and tuning, so the two fuse into one tone. Oscillator B at low frequency NORMAL, keyboard on.',
        },
        listen: 'only the saw is in the mixer so far. The triangle comes in next.',
      },
      {
        title: 'Triangle in front',
        module: 'mixer',
        why: 'The triangle goes in front, with the saw behind it.',
        set: {
          'mix.oscA': 6,
          'mix.oscB': 8,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscB': 'most of the tone, round and soft.',
          'mix.oscA':
            'the saw supplies the buzz that the filter will let through as the note swells. At 0 the sound is closer to a flute.',
          'mix.noise': 'no noise.',
        },
        listen: 'turn OSC A down and up to hear the sound move between flute and horn.',
      },
      {
        title: 'A filter that swells open',
        module: 'filter',
        why: 'A filter that swells open gives the horn its breath. The filter envelope, an ADSR (attack, decay, sustain, release), opens the low-pass filter slowly enough to hear, like a softly blown note.',
        set: {
          'filter.cutoff': 3.4,
          'filter.res': 0.5,
          'filter.env': 4.5,
          'filter.kbd': 6,
          'fenv.attack': 5,
          'fenv.decay': 6,
          'fenv.sustain': 6,
          'fenv.release': 4.5,
        },
        notes: {
          'filter.res': 'nearly closed, with almost no peak, so it stays round.',
          'filter.env':
            'about three and a half octaves at the top of the swell. Keep it moderate or the sound starts to blare.',
          'fenv.attack': 'the swell. Shorter is harder and more trumpet-like.',
          'fenv.release': 'eases back to a fairly bright held tone.',
          'filter.kbd': 'slightly more than half tracking.',
        },
        listen: '"hwaa" at the start of each note, then the tone easing back.',
      },
      {
        title: 'Gentle volume shape',
        module: 'amp',
        why: 'A gentle loudness shape, so notes arrive softly and end without a thud.',
        set: {
          'aenv.attack': 3.5,
          'aenv.decay': 5,
          'aenv.sustain': 9,
          'aenv.release': 4.8,
        },
        notes: {
          'aenv.attack':
            'slightly softened, so notes do not click. The volume arrives before the brightness does.',
          'aenv.sustain': 'held notes stay nearly full.',
          'aenv.release': 'a short fade after you let go, which joins slow phrases.',
        },
        listen: 'a soft front followed by the filter swell, the way a horn player’s breath builds.',
      },
      {
        title: 'Shallow vibrato',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator) adds a shallow vibrato to both oscillators, which makes a slow line sing.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 7,
          'mod.lfoAmt': 1,
          'mod.lfoRoute': 'direct',
          'mod.toAFreq': 'direct',
          'mod.toBFreq': 'direct',
        },
        notes: {
          'lfo.tri': 'a smooth wobble. Saw and pulse off.',
          'lfo.rate': 'about five cycles a second, a natural vibrato speed.',
          'mod.lfoAmt':
            'about a quarter of a semitone each way. You feel it more than you hear it.',
          'mod.lfoRoute':
            'both oscillators take the always-on bus, so they move together and stay fused.',
        },
        listen:
          'a faint shimmer on held notes. Turn AMOUNT LFO to 3 to hear the vibrato clearly, then bring it back.',
      },
      {
        title: 'AUTO glide, RETRIG off',
        module: 'glide',
        why: 'Glide, or portamento, slurs overlapping notes, and RETRIG off stops them swelling again.',
        set: {
          'glide.rate': 2,
          'glide.mode': 'auto',
          'mode.retrig': false,
        },
        notes: {
          'glide.rate': 'a quick slide.',
          'glide.mode': 'slides only when a new key goes down while the last is still held.',
          'mode.retrig':
            'overlapping notes change pitch without restarting the envelopes, so they carry on from the last note’s level.',
        },
        listen:
          'hold one key and press another. The join is slurred, with no second swell. Let go first and each note gets its own, as in the opening pattern.',
      },
    ],
    context: {
      'oscB.tri': 'Most of the tone. The triangle is what keeps this soft.',
      'mix.oscA':
        'The saw. It adds the buzz that makes the sound read as brass; at 0 it is closer to a flute.',
      'fenv.attack':
        'The swell at the start of each note. Shorter is harder and more trumpet-like.',
      'filter.env':
        'How far the filter opens at the top of the swell. Keep it moderate or the sound starts to blare.',
      'fenv.sustain': 'How bright a held note stays.',
      'mod.lfoAmt': 'The depth of the vibrato: about a quarter of a semitone each way.',
      'glide.mode': 'AUTO: only overlapping notes slide.',
      'aenv.attack': 'Slightly softened, so notes do not click.',
    },
    tweaks: [
      {
        id: 'fenv.attack',
        try: 'Compare 2 with 5, then try 6.5',
        hear: 'At 2 the note starts with a firm "da". At 5 it swells. At 6.5 the swell takes nearly 400 ms, like a player easing into a long note.',
      },
      {
        id: 'mix.oscA',
        try: 'Move between 0 and 9',
        hear: 'From a flute-like hoot to a buzzier, more trumpet-like tone.',
      },
      {
        id: 'filter.env',
        try: 'Raise to 6.5',
        hear: 'The filter opens over five octaves and the mellow horn turns into bright synth brass.',
      },
      {
        id: 'mod.lfoAmt',
        try: 'Raise to 2',
        hear: 'The vibrato widens to a semitone each way and becomes an obvious, singer-like wobble.',
      },
    ],
  },
  {
    id: 'rounded-ep-keys',
    name: 'Soft Rounded Electric-Piano Keys',
    ref: 'One voice of the Prophet-5 chords in Radiohead’s "Everything In Its Right Place": soft, knocking, slowly fading',
    artist: 'Radiohead',
    tags: ['keys', 'alternative', 'electronic', '2000s'],
    level: 1,
    blurb:
      'Soft, rounded keyboard tone with a gentle knock at the front and a slow fade while the key is held.',
    how: 'An electric piano note is a soft thud followed by a nearly pure tone that fades. Oscillator B’s triangle gives the pure tone, and a quiet square wave from Oscillator A gives it a slightly hollow outline. The filter sits low and a small envelope opens it for about a third of a second, which is the thud. The volume envelope is set like a struck instrument: it falls slowly while the key is down instead of holding. The record used a Prophet-5 playing chords. The Pro-1 is one voice of that design, so it plays the same kind of tone one note at a time.',
    bpm: 92,
    riff: [
      [0, 57, 0.9],
      [1, 64, 0.45],
      [1.5, 62, 0.45],
      [2, 60, 1.4],
      [3.5, 55, 0.45],
      [4, 53, 0.9],
      [5, 60, 0.45],
      [5.5, 64, 0.45],
      [6, 62, 1.8],
    ],
    steps: [
      {
        title: 'Triangle with a square outline',
        module: 'osc',
        why: 'An electric piano note is a soft thud followed by a nearly pure tone. Oscillator B’s triangle gives the pure tone, and a square wave from Oscillator A a hollow outline.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscB.tri': 'the softest shape on the panel. Saw and pulse off.',
          'oscA.pw': 'a square wave, hollow. Saw and SYNC off.',
          'oscB.freq':
            'same octave, same tuning, so they fuse into one tone. Oscillator B at low frequency NORMAL, keyboard on.',
        },
        listen: 'only the square is in the mixer so far. The triangle comes in next.',
      },
      {
        title: 'Mostly triangle',
        module: 'mixer',
        why: 'Mostly triangle, with the square as outline.',
        set: {
          'mix.oscA': 4,
          'mix.oscB': 9,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscB': 'the body of the note.',
          'mix.oscA':
            'the square that outlines it. More makes it sound more like an organ and less like an electric piano.',
          'mix.noise': 'no noise.',
        },
        listen:
          'turn OSC A to 0 and back. Without it the tone is close to a plain hum; with it the note has a hollow edge you can pick out.',
      },
      {
        title: 'Low, plain filter',
        module: 'filter',
        why: 'A low, plain low-pass filter sets the resting tone once the knock has passed.',
        set: {
          'filter.cutoff': 4.4,
          'filter.res': 0.5,
          'filter.kbd': 7,
        },
        notes: {
          'filter.cutoff': 'dark and round. Higher is brighter and thinner.',
          'filter.res': 'almost no peak, so nothing rings or squelches.',
          'filter.kbd':
            'the cutoff rises with the notes more than the default, so the top of the keyboard does not go dull.',
        },
        listen: 'a soft, muted tone with no edge at all.',
      },
      {
        title: 'A soft knock on each note',
        module: 'env',
        why: 'The filter envelope, an ADSR (attack, decay, sustain, release), adds the knock: a short lift of brightness at the start of each note.',
        set: {
          'filter.env': 3,
          'fenv.attack': 0,
          'fenv.decay': 5.8,
          'fenv.sustain': 2,
          'fenv.release': 4.5,
        },
        notes: {
          'filter.env': 'opens the filter about two and a half octaves. The size of the knock.',
          'fenv.attack': 'the brightness is there at once, like a hammer.',
          'fenv.sustain':
            'closes over about a third of a second to a low level. Shorter makes a tighter tick.',
          'fenv.release': 'closes smoothly after you let go.',
        },
        listen:
          'each note starting a little brighter and rounding off, like a hammer hitting a metal bar.',
      },
      {
        title: 'Volume that fades under your finger',
        module: 'amp',
        why: 'The volume envelope is set like a struck instrument: it falls while the key is down instead of holding.',
        set: {
          'aenv.attack': 1,
          'aenv.decay': 7.2,
          'aenv.sustain': 4,
          'aenv.release': 5,
        },
        notes: {
          'aenv.attack': 'just enough to take the click off.',
          'aenv.sustain':
            'the level falls over about a second to under half, so a held note fades. At SUSTAIN 10 it would hold like an organ.',
          'aenv.release': 'notes ring on briefly after you let go.',
        },
        listen: 'hold a chord shape note by note: each one fades under your finger.',
      },
      {
        title: 'Retrigger every note',
        module: 'mode',
        why: 'With RETRIG on, every key press gets its own knock and fade, even if the last key is still down.',
        set: {
          'mode.retrig': true,
        },
        notes: {
          'mode.retrig':
            'restarts both envelopes on each key press. In NORMAL, an overlapped note would carry on from the faded level with no knock.',
        },
        listen: 'repeated and overlapping notes each starting with the same soft thud.',
      },
    ],
    context: {
      'oscB.tri': 'Most of the tone. The triangle is the softest shape on the panel.',
      'mix.oscA':
        'The square wave that outlines the note. More of it makes the sound more like an organ and less like an electric piano.',
      'filter.cutoff':
        'The resting tone once the knock has passed. Higher is brighter and thinner.',
      'filter.env': 'The size of the knock at the start of each note.',
      'fenv.decay': 'How long the knock takes to round off.',
      'aenv.decay': 'How quickly a held note fades.',
      'aenv.sustain': 'Where a held note settles. At 10 the note would hold like an organ.',
      'mode.retrig': 'Gives every key press a fresh start.',
    },
    tweaks: [
      {
        id: 'filter.env',
        try: 'Raise from 3 to 5',
        hear: 'The knock gets harder and brighter, like playing the keys with more force.',
      },
      {
        id: 'mix.oscA',
        try: 'Compare 0, 4 and 8',
        hear: 'From a plain hum, to a soft electric piano, to a hollow organ-like tone.',
      },
      {
        id: 'aenv.sustain',
        try: 'Raise to 10',
        hear: 'Held notes stop fading. The sound turns from a struck instrument into a blown or bowed one.',
      },
      {
        id: 'mod.lfoAmt',
        try: 'Set LFO AMOUNT to 5, LFO FREQUENCY to 4 and OSC A PW to DIR',
        hear: 'The width of the square wave drifts slowly, which adds a slight movement inside held notes.',
      },
    ],
  },
  {
    id: 'rasp-filter-riff',
    name: 'Dark Riff Lead with a Self-Made Rasp',
    ref: 'A low, filtered riff that turns gritty the louder it plays, Daft Punk’s "Da Funk" in a single voice',
    artist: 'Daft Punk',
    tags: ['lead', 'french house', '90s', 'patch'],
    level: 3,
    blurb: 'Low, filtered riff sound with a gritty edge that gets rougher the louder the note is.',
    how: 'The riff tone is two saws behind a filter that is mostly closed, with enough resonance to give each note a "wow". Closing the filter normally makes a sound smooth. Here a cable takes the synth’s own output and sends it to CUTOFF CV, so the filter is pushed open and shut by the wave it has just produced, once for every cycle of the note. That bends the shape of the wave and puts back a rough set of high overtones without opening the filter. AUTO glide slides the pitch between overlapping notes. The pattern it opens with plays its notes apart, so nothing slides there: it is there for your own playing.',
    bpm: 112,
    riff: [
      [0, 52, 0.45],
      [0.5, 52, 0.2],
      [1, 55, 0.85],
      [1.75, 57, 0.2],
      [2, 59, 0.95],
      [3, 57, 0.6],
      [3.5, 62, 0.45],
    ],
    steps: [
      {
        title: 'Two low saws, run hot',
        module: 'osc',
        why: 'Two low saws, run hot into the filter. Mixer levels this high are more than the filter input takes cleanly, which thickens the tone a little before anything else happens.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': 0.08,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 9,
          'mix.oscB': 7,
          'mix.noise': 0,
        },
        notes: {
          'oscB.octave':
            'both an octave below the starting pitch, bright and buzzy. Pulse, triangle and SYNC off.',
          'oscB.freq':
            'a hair sharp, so the saws beat slowly and the rasp added later keeps shifting. Low frequency at NORMAL, keyboard on.',
          'mix.noise':
            'a hot level to push the filter input. Lower levels give a cleaner, smaller tone.',
        },
        listen: 'a thick, buzzy low saw with slow beating.',
      },
      {
        title: 'Mostly closed, resonant filter',
        module: 'filter',
        why: 'A mostly closed, resonant low-pass filter. The filter envelope, an ADSR (attack, decay, sustain, release), gives each note its "wow".',
        set: {
          'filter.cutoff': 4.4,
          'filter.res': 5,
          'filter.env': 4,
          'filter.kbd': 5,
          'fenv.attack': 0,
          'fenv.decay': 5.4,
          'fenv.sustain': 2.5,
          'fenv.release': 3.5,
        },
        notes: {
          'filter.cutoff':
            'kept low. The rasp from the cable is strongest when the filter is mostly closed.',
          'filter.res': 'the peak that makes the "wow" vocal, and the peak the cable will shake.',
          'filter.env': 'opens just over three octaves at the front.',
          'fenv.sustain':
            'with ATTACK 0 and RELEASE 54 ms, the filter falls back in about a quarter of a second to a low held level.',
        },
        listen: 'a "wow" at the start of each note, then a dark, smooth held tone.',
      },
      {
        title: 'Full, short-tailed volume',
        module: 'amp',
        why: 'Full, short-tailed volume. The level matters in this patch, because the cable in the last step takes its signal from after the amplifier.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 10,
          'aenv.release': 3.2,
        },
        notes: {
          'aenv.attack': 'full level at once.',
          'aenv.sustain':
            'no drop; held notes keep full level, which is also the strength of the rasp later.',
          'aenv.release': 'a quick stop when you let go.',
        },
        listen: 'even, solid notes with no dip after the front.',
      },
      {
        title: 'AUTO glide',
        module: 'glide',
        why: 'Glide, or portamento, slurs the riff where notes overlap.',
        set: {
          'glide.rate': 2.2,
          'glide.mode': 'auto',
          'mode.retrig': false,
        },
        notes: {
          'glide.rate': 'a quick slide.',
          'glide.mode': 'slides only when a new key goes down before the last is released.',
          'mode.retrig':
            'those overlapped notes also skip the "wow", because the envelopes do not restart.',
        },
        listen:
          'hold one key and press another. The second slurs up or down with no new "wow". In the opening pattern every note is separate, so each gets its own.',
      },
      {
        title: 'Patch AUDIO OUT into CUTOFF CV',
        module: 'patch',
        why: 'The cable makes the filter rough itself up. AUDIO OUT is the finished sound, and CUTOFF CV adds a control voltage to the CUTOFF knob. Cable AUDIO OUT → CUTOFF CV: a fixed depth of five octaves each way for a full signal. The output is an audio wave, so the cutoff is thrown up and down on every cycle of the note, which bends the wave and puts back rough high overtones. Measured effect: above 1.2 kHz the held note gains 10 dB or more while the filter setting has not changed. With the filter wide open the cable changes very little. Level: the rasp follows the volume envelope, so it fades as the note fades. On the hardware you would listen through PHONES while this cable is in.',
        cables: [['j.audioOut', 'j.cutoffCv']],
        listen: 'the held part of each note, smooth before, now with a dry rasp on top.',
      },
    ],
    context: {
      'filter.cutoff':
        'Kept low. The rasp from the cable is strongest when the filter is mostly closed; with the filter wide open the cable changes very little.',
      'filter.res': 'Gives the "wow" at the start of each note and a peak for the cable to shake.',
      'fenv.sustain':
        'How far the filter stays open on a held note. Lower settings leave more room for the rasp to be heard.',
      'fenv.decay': 'The length of the "wow".',
      'aenv.sustain':
        'Full. The cable takes its signal after the amplifier, so this is also the strength of the rasp on held notes.',
      'mix.oscA': 'High, to push the filter input. Lower levels give a cleaner, smaller tone.',
      'glide.mode': 'AUTO: only overlapping notes slide.',
      'oscB.freq': 'A small detune, so the two saws beat slowly and the rasp keeps shifting.',
    },
    tweaks: [
      {
        id: 'aenv.sustain',
        try: 'Lower to 4, then bring it back to 10',
        hear: 'At 4 the held note is quieter and nearly clean. At 10 the output is stronger, it shakes the filter harder, and the rasp is at its roughest.',
      },
      {
        id: 'filter.cutoff',
        try: 'Open slowly from 3.5 to 7',
        hear: 'Low down the note is a dark tone with grit on top. From about 5.5 upwards the filter lets the saws’ own brightness through, and the cable adds very little.',
      },
      {
        id: 'filter.res',
        try: 'Raise to 7.5',
        hear: 'The "wow" turns into a squelch and the rasp gathers around the resonant peak.',
      },
      {
        id: 'mix.oscB',
        try: 'Turn Oscillator B to 0',
        hear: 'One saw alone: the rasp stops shifting and becomes a fixed, buzzing edge.',
      },
    ],
  },
  {
    id: 'uneven-warble-lead',
    name: 'Soft Lead with an Uneven Warble',
    ref: 'A rounded, gliding lead whose pitch sags and flicks back up, close to Air’s "Kelly Watch the Stars"',
    artist: 'Air',
    tags: ['lead', 'downtempo', 'french', '90s', 'patch'],
    level: 3,
    blurb: 'Rounded, gliding lead whose pitch sags and flicks back up a few times a second.',
    how: 'The tone is a high saw rounded off by a resonant filter, with a triangle an octave below for warmth and a long glide on every note. The warble starts as ordinary vibrato from the LFO. A cable from LFO OUT to LFO CV then makes the LFO control its own speed: it crawls through the low part of its cycle and rushes through the high part. The pitch spends most of its time just under the note and flicks up about three times a second, which sounds less like a player’s vibrato and more like an old tape machine that cannot hold its speed.',
    bpm: 88,
    riff: [
      [0, 64, 1.9],
      [2, 71, 0.9],
      [3, 69, 0.9],
      [4, 67, 2.4],
      [6.5, 66, 0.45],
      [7, 62, 0.9],
    ],
    steps: [
      {
        title: 'High saw, triangle below',
        module: 'osc',
        why: 'A high saw carries the tune and a triangle an octave below adds warmth underneath.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '3',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 7,
          'mix.oscB': 7,
          'mix.noise': 0,
        },
        notes: {
          'oscA.saw': 'the top octave, bright and thin. Pulse and SYNC off, FREQUENCY 0.',
          'oscB.octave':
            'a soft lower octave, few overtones. Saw and pulse off; low frequency at NORMAL, keyboard on, in tune.',
          'mix.noise': 'an even balance. Turn OSC B down for a thinner, more whistling lead.',
        },
        listen: 'a bright, slightly buzzy lead with a round body underneath.',
      },
      {
        title: 'Round the saw off',
        module: 'filter',
        why: 'A resonant low-pass filter rounds the saw into an "oo". The filter envelope, an ADSR (attack, decay, sustain, release), lets each note ease open.',
        set: {
          'filter.cutoff': 5.2,
          'filter.res': 4.5,
          'filter.env': 1.5,
          'filter.kbd': 8,
          'fenv.attack': 4,
          'fenv.decay': 6,
          'fenv.sustain': 6,
          'fenv.release': 5,
        },
        notes: {
          'filter.res':
            'a soft peak just above each note, which gives the saw a vocal, flute-like quality.',
          'filter.kbd': 'strong tracking, so the peak stays near each note across the keyboard.',
          'fenv.attack':
            'a small lift that arrives just after the note starts, so the front is soft.',
          'fenv.release': 'settles back slightly and closes smoothly.',
        },
        listen: 'the buzz turning to a rounder "oo" tone.',
      },
      {
        title: 'Soft edges and a long glide',
        module: 'amp',
        why: 'Soft edges and a long glide, so notes flow into each other.',
        set: {
          'aenv.attack': 3.5,
          'aenv.decay': 5,
          'aenv.sustain': 9,
          'aenv.release': 5.2,
          'glide.rate': 3.5,
          'glide.mode': 'normal',
        },
        notes: {
          'aenv.attack': 'the volume eases in without a click.',
          'aenv.sustain': 'held notes stay nearly full.',
          'aenv.release': 'a soft tail after each note.',
          'glide.rate':
            'glide, or portamento, slides into every note over about a third of a second, overlapped or not.',
        },
        listen: 'each note of the riff swooping in from the last.',
      },
      {
        title: 'Plain vibrato first',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator) starts as plain vibrato on both oscillators. The next step bends it out of shape.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 7.4,
          'mod.lfoAmt': 1.4,
          'mod.lfoRoute': 'direct',
          'mod.toAFreq': 'direct',
          'mod.toBFreq': 'direct',
        },
        notes: {
          'lfo.tri': 'a smooth, even wobble.',
          'lfo.rate': 'fairly quick. With the cable in, the warble will run at roughly half this.',
          'mod.lfoAmt': 'about half a semitone each way.',
          'mod.lfoRoute': 'both oscillators take the always-on bus and move together.',
        },
        listen: 'an even, rather nervous flutter.',
      },
      {
        title: 'Patch LFO OUT into LFO CV',
        module: 'patch',
        why: 'The cable makes the LFO control its own speed. LFO OUT is the LFO’s wave, and LFO CV adds a voltage to the LFO FREQUENCY knob. Cable LFO OUT → LFO CV: a fixed depth of three octaves of speed each way. The LFO runs eight times faster at the top of its cycle and eight times slower at the bottom, so it lingers low and hurries through the high part. The whole cycle slows to about 3.4 a second.',
        set: {
          'oscA.freq': 0.2,
          'oscB.freq': 0.2,
        },
        notes: {
          'oscB.freq':
            'the pitch now sits under the note about nine tenths of the time, averaging about a quarter of a semitone flat, so both oscillators go up by the same amount to put the tune back. Return them to 0 if you remove the cable.',
        },
        cables: [['j.lfoOut', 'j.lfoCv']],
        listen:
          'the pitch sagging and flicking up about three times a second, like an old tape machine that cannot hold its speed.',
      },
    ],
    context: {
      'lfo.rate':
        'The LFO speed before the cable bends it. With the cable in, the warble you hear runs at roughly half this rate.',
      'mod.lfoAmt': 'The depth of the warble: about half a semitone each way at 1.4.',
      'oscA.freq':
        'Raised slightly to make up for the warble spending most of its time below the note. Put it back to 0 if you remove the cable.',
      'oscB.freq':
        'Raised by the same amount as Oscillator A, so the two stay in tune with each other.',
      'filter.res': 'The soft peak that rounds the saw into an "oo".',
      'glide.rate':
        'How long each slide takes. In NORMAL mode every note slides, overlapped or not.',
      'mix.oscB': 'The triangle an octave down. Turn it down for a thinner, more whistling lead.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Move between 6.5 and 8.5',
        hear: 'From a slow sag every half second to a quick, hiccuping flutter. The lopsided shape stays the same.',
      },
      {
        id: 'mod.lfoAmt',
        try: 'Raise to 2.5',
        hear: 'The flick grows to a semitone and a half and the lead sounds properly seasick.',
      },
      {
        id: 'lfo.saw',
        try: 'Switch the triangle off and the saw on',
        hear: 'The pitch creeps upward, speeds up as it goes and drops back, over and over.',
      },
      {
        id: 'glide.rate',
        try: 'Compare 0 with 5',
        hear: 'At 0 the notes step cleanly. At 5 each slide takes three quarters of a second and short notes never reach their pitch.',
      },
    ],
  },
  {
    id: 'stretched-key-bleeps',
    name: 'Wide-Leaping Computer Bleeps',
    ref: 'Short, clean bleeps leaping three octaves across a few keys, as in Kraftwerk’s "Pocket Calculator"',
    artist: 'Kraftwerk',
    tags: ['seq', 'electronic', 'german', '80s', 'patch'],
    level: 2,
    blurb:
      'Short, clean bleeps that jump across three octaves from a handful of neighbouring keys.',
    how: 'The bleep is a square wave with a triangle an octave above it, through an open filter, with a volume envelope that dies away in about a tenth of a second. There is no filter movement and no vibrato, which is what keeps it clean. The wide leaps come from a cable: KYBD CV into OSC CV sends the keyboard to the oscillators a second time, so each semitone you play moves the pitch by three. Middle C stays where it is, and every other key lands on C, E flat, F sharp or A in some octave.',
    bpm: 120,
    riff: [
      [0, 60, 0.2],
      [0.5, 62, 0.2],
      [0.75, 59, 0.2],
      [1, 64, 0.2],
      [1.5, 57, 0.2],
      [2, 60, 0.2],
      [2.25, 63, 0.2],
      [2.75, 58, 0.2],
      [3, 65, 0.2],
      [3.5, 61, 0.2],
    ],
    steps: [
      {
        title: 'Square wave with a triangle on top',
        module: 'osc',
        why: 'A square wave with a triangle an octave above gives a clean, computer-like bleep.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '3',
          'oscB.freq': 0,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 7,
          'mix.oscB': 6,
          'mix.noise': 0,
        },
        notes: {
          'oscA.pw':
            'a square, with a hollow, clear pitch. Saw and SYNC off, OCTAVE 2, FREQUENCY 0.',
          'oscB.octave':
            'one octave higher, adding a soft ping on top. Low frequency at NORMAL, keyboard on.',
          'mix.noise':
            'the square leads and the triangle sits just under it. More OSC B makes the ping stronger.',
        },
        listen: 'a plain, hollow tone with a slight glassy shine on top.',
      },
      {
        title: 'Open filter, no envelope',
        module: 'filter',
        why: 'The low-pass filter is left open and still, which keeps every bleep clean.',
        set: {
          'filter.cutoff': 7.5,
          'filter.res': 0,
          'filter.env': 0,
          'filter.kbd': 5,
        },
        notes: {
          'filter.cutoff': 'high, so the square comes through almost unchanged.',
          'filter.res': 'no peak, no ring.',
          'filter.env':
            'no filter movement at all, so every bleep has the same plain tone. KEYBOARD AMOUNT stays at 5.',
        },
        listen:
          'very little change from the last step. That is the point: the tone should not move.',
      },
      {
        title: 'A tenth of a second of sound',
        module: 'amp',
        why: 'A tenth of a second of sound per key press. The loudness envelope has no sustain, so the note dies on its own.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 4.4,
          'aenv.sustain': 0,
          'aenv.release': 3.2,
          'out.volume': 9,
        },
        notes: {
          'aenv.attack': 'instant start.',
          'aenv.sustain':
            'one short bleep however long you hold the key. DECAY is the length of each bleep.',
          'aenv.release': 'a clean stop if you let go early.',
          'out.volume': 'raised because short sounds seem quieter than held ones.',
        },
        listen: 'short, dry bleeps. Raise DECAY to hear them turn into tones.',
      },
      {
        title: 'Retrigger every note',
        module: 'mode',
        why: 'RETRIG gives every key press its own bleep, even when the last key has not quite come up.',
        set: {
          'mode.retrig': true,
        },
        notes: {
          'mode.retrig':
            'restarts the envelopes on each key press. In NORMAL, an overlapped key would change pitch but, with SUSTAIN at 0, could be almost silent.',
        },
        listen: 'quick runs where every note bleeps equally.',
      },
      {
        title: 'Patch KYBD CV into OSC CV',
        module: 'patch',
        why: 'The cable stretches the keyboard. KYBD CV sends the keyboard pitch as a control voltage, and OSC CV adds it to both oscillators’ pitch a second time. Cable KYBD CV → OSC CV: the voltage is zero at middle C, and the jack adds 24 semitones for each octave played. That adds two semitones to every semitone the keyboard already gives, so each key is now a step of three. Resulting notes: middle C stays where it is, and every other key lands on C, E flat, F sharp or A in some octave. Osc A FREQUENCY would shift that set of four.',
        cables: [['j.kybdCv', 'j.oscCv']],
        listen:
          'play C, D, B, E around middle C and hear C, the F sharp above, the A below and the C an octave up. The riff uses nine neighbouring keys and covers two octaves.',
      },
    ],
    context: {
      'aenv.decay': 'The length of each bleep.',
      'aenv.sustain': 'At 0, so a held key still gives a single short bleep.',
      'oscB.octave': 'One octave above Oscillator A. It adds the ping on top of the square wave.',
      'mix.oscB': 'How much of the upper triangle you hear.',
      'filter.cutoff': 'High, so the square wave comes through unchanged.',
      'oscA.freq':
        'With the cable in, every key lands on one of four notes. This knob shifts Oscillator A’s set of four up or down.',
      'out.volume': 'Raised to make up for the short notes.',
    },
    tweaks: [
      {
        id: 'aenv.decay',
        try: 'Move between 3.5 and 5.5',
        hear: 'From a dry tick of 45 ms to a quarter-second "boop".',
      },
      {
        id: 'oscB.freq',
        try: 'Turn up to 5',
        hear: 'The triangle now sits a fifth above the octave, and each bleep becomes a small two-note chord.',
      },
      {
        id: 'glide.rate',
        try: 'Set to 2',
        hear: 'Glide works on the keyboard voltage, and the cable carries that voltage too, so each bleep swoops in from the last one over three times the distance.',
      },
      {
        id: 'mix.oscB',
        try: 'Turn to 0',
        hear: 'The square wave alone: a plainer, more hollow bleep.',
      },
    ],
  },
  {
    id: 'nasal-reed-lead',
    name: 'Nasal Reed-Style Lead',
    ref: 'A thin, nasal lead with a fixed honk in its tone, like a double-reed instrument',
    artist: 'Double-reed lead',
    tags: ['lead', 'synth-pop', 'british', '80s'],
    level: 2,
    blurb: 'Thin, nasal lead with a fixed honk in its tone, like a double-reed instrument.',
    how: 'Two things make a reed instrument sound nasal. The reed gives a buzz with many strong overtones, and the tube of the instrument boosts the same band of frequencies whatever note is played. A very narrow pulse wave supplies the buzz. For the fixed band, the filter is given a resonant peak at about 1.4 kHz and KEYBOARD AMOUNT is turned almost off, so the peak stays where it is while the notes move under it. A filter attack of about 35 ms gives each note a blown start.',
    bpm: 112,
    riff: [
      [0, 69, 0.7],
      [0.75, 76, 0.2],
      [1, 74, 0.95],
      [2, 67, 0.45],
      [2.5, 72, 0.45],
      [3, 71, 0.7],
      [3.75, 64, 0.2],
    ],
    steps: [
      {
        title: 'A very narrow pulse',
        module: 'osc',
        why: 'A very narrow pulse supplies the buzz of a reed. The narrower the pulse, the thinner and buzzier it gets.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 1.2,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
        },
        notes: {
          'oscA.pw':
            'thin and buzzy. At 5 it would be a hollow square, closer to a clarinet. Saw and SYNC off, OCTAVE 2, FREQUENCY 0.',
        },
        listen:
          'sweep PULSE WIDTH from 5 down to 1.2 and hear the hollow square thin out into a buzz.',
      },
      {
        title: 'Oscillator A alone',
        module: 'mixer',
        why: 'Oscillator A alone. A second oscillator would fatten the tone, and this sound should stay thin.',
        set: {
          'mix.oscA': 9,
          'mix.oscB': 0,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscA': 'a narrow pulse is quieter than a square, so its level goes up.',
          'mix.oscB': 'kept out on purpose.',
          'mix.noise': 'no noise.',
        },
        listen: 'a thin, reedy buzz with no beating or movement.',
      },
      {
        title: 'A resonant peak that stays put',
        module: 'filter',
        why: 'A resonant peak that stays put gives the fixed honk. A reed instrument’s tube boosts the same band of frequencies whatever note is played, and the low-pass filter copies that.',
        set: {
          'filter.cutoff': 6.2,
          'filter.res': 5,
          'filter.kbd': 2,
        },
        notes: {
          'filter.cutoff':
            'the position of the honk. Around 6 is nasal; lower sounds more like a muted horn.',
          'filter.res': 'how strongly that band is boosted.',
          'filter.kbd':
            'nearly off, so the boosted band stays in one place while the notes change under it.',
        },
        listen:
          'play a low note, then a high one. The same honking band sounds in both. At KEYBOARD AMOUNT 10 the peak would follow the notes and the nasal quality would go.',
      },
      {
        title: 'A blown start',
        module: 'env',
        why: 'The filter envelope, an ADSR (attack, decay, sustain, release), gives each note a blown start.',
        set: {
          'filter.env': 1.5,
          'fenv.attack': 3.5,
          'fenv.decay': 5,
          'fenv.sustain': 6,
          'fenv.release': 3.5,
        },
        notes: {
          'filter.env': 'a small lift, so the peak rises into place rather than sweeping.',
          'fenv.attack': 'the breath. At 0 the note begins with a hard edge.',
          'fenv.release': 'settles slightly and stays fairly open while held.',
        },
        listen: 'a soft "h" at the start of each note, like breath reaching a reed.',
      },
      {
        title: 'Even, slightly softened volume',
        module: 'amp',
        why: 'Even, slightly softened volume, so the lead is steady while held and stops cleanly.',
        set: {
          'aenv.attack': 2.5,
          'aenv.decay': 5,
          'aenv.sustain': 8,
          'aenv.release': 3.8,
        },
        notes: {
          'aenv.attack': 'takes the click off without blurring the front.',
          'aenv.sustain': 'a small dip after the start, then a steady level.',
          'aenv.release': 'a short, clean stop.',
        },
        listen: 'an even line with clear note ends.',
      },
    ],
    context: {
      'oscA.pw':
        'The reed. Narrower is thinner and buzzier; at 5 it is a hollow square wave, closer to a clarinet.',
      'filter.cutoff':
        'The position of the honk. Around 6 is nasal; lower settings sound more like a muted horn.',
      'filter.res': 'How strongly the band is boosted.',
      'filter.kbd': 'Nearly off, so the boosted band stays in one place while the notes change.',
      'fenv.attack': 'The blown start of each note. At 0 the note begins with a hard edge.',
      'mix.oscA': 'High, to make up for the low level of a narrow pulse.',
    },
    tweaks: [
      {
        id: 'filter.kbd',
        try: 'Compare 2 with 10',
        hear: 'At 10 the peak follows the keys and every note has the same synthetic tone. At 2 the instrument keeps its own honk.',
      },
      {
        id: 'oscA.pw',
        try: 'Move between 0.8 and 5',
        hear: 'From a thin buzz, through an oboe-like tone, to a hollow clarinet.',
      },
      {
        id: 'filter.cutoff',
        try: 'Move between 5 and 7',
        hear: 'The honk moves from a covered "aw" to a bright, pinched "ee".',
      },
      {
        id: 'mod.lfoAmt',
        try: 'Set LFO AMOUNT to 1, LFO FREQUENCY to 7 and OSC A FREQ to DIR',
        hear: 'A shallow 5 Hz vibrato of about a quarter of a semitone, as a player would add to long notes.',
      },
    ],
  },
  {
    id: 'wavering-detune-lead',
    name: 'Wavering Twin-Saw Lead',
    ref: 'Two bright oscillators drifting in and out of tune three times a second, like Duran Duran’s "Save a Prayer"',
    artist: 'Duran Duran',
    tags: ['lead', 'new romantic', 'british', '80s'],
    level: 2,
    blurb:
      'Bright two-oscillator lead that drifts in and out of tune with itself three times a second.',
    how: 'Both oscillators play a saw at the same octave, but only Oscillator B gets the LFO. Its pitch swings about 60 cents either way while Oscillator A holds still. When the two pitches cross, the pair sound like one clean note. As they pull apart the beating between them speeds up and the note sours and widens. You hear a waver in pitch and a change in thickness at the same time, which one LFO on both oscillators cannot give. A medium filter envelope gives each note a soft pluck.',
    bpm: 100,
    riff: [
      [0, 71, 0.95],
      [1, 69, 0.45],
      [1.5, 74, 1.4],
      [3, 72, 0.95],
      [4, 67, 1.9],
      [6, 69, 0.45],
      [6.5, 66, 1.4],
    ],
    steps: [
      {
        title: 'Two saws at the same pitch',
        module: 'osc',
        why: 'Two saws at the same pitch, a hair apart, are the start of a thick, bright lead.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0.06,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 8,
          'mix.oscB': 7,
          'mix.noise': 0,
        },
        notes: {
          'oscB.octave': 'both bright and buzzy at the usual pitch. Pulse, triangle and SYNC off.',
          'oscB.freq':
            'a tiny fixed detune. It decides where in the LFO swing the two will meet later. Low frequency at NORMAL, keyboard on.',
          'mix.noise': 'nearly level, so the beating between them is strong.',
        },
        listen: 'a fat saw with very slow beating.',
      },
      {
        title: 'Send the LFO to Oscillator B only',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator) goes to Oscillator B only. Oscillator A holds still, so the two drift in and out of tune with each other.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 6.2,
          'mod.lfoAmt': 1.6,
          'mod.lfoRoute': 'direct',
          'mod.toBFreq': 'direct',
          'mod.toAFreq': 'off',
        },
        notes: {
          'lfo.tri': 'a smooth swing.',
          'lfo.rate': 'about three wavers a second.',
          'mod.lfoAmt':
            'Oscillator B swings about 60 cents either way. Much more and the note sounds out of tune rather than wavering.',
          'mod.toBFreq': 'with LFO route DIRECT, only Oscillator B listens to the always-on bus.',
        },
        listen:
          'hold a note. Three times a second it tightens into one pitch and then spreads and sours, a change in pitch and thickness at once.',
      },
      {
        title: 'Half-open filter with a soft pluck',
        module: 'filter',
        why: 'A half-open low-pass filter with a soft pluck. The filter envelope, an ADSR (attack, decay, sustain, release), brightens the front of each note.',
        set: {
          'filter.cutoff': 5.6,
          'filter.res': 2,
          'filter.env': 3.5,
          'filter.kbd': 6,
          'fenv.attack': 0,
          'fenv.decay': 5.5,
          'fenv.sustain': 4,
          'fenv.release': 4.5,
        },
        notes: {
          'filter.res': 'half open with a small peak.',
          'filter.env': 'opens nearly three octaves at the start.',
          'fenv.sustain':
            'with ATTACK 0 and RELEASE 140 ms, at once, then settling back over about a quarter of a second.',
          'filter.kbd': 'slightly more than half tracking.',
        },
        listen: 'each note starting bright and settling, with the waver carrying on underneath.',
      },
      {
        title: 'Notes that ring on a little',
        module: 'amp',
        why: 'Notes that ring on a little after the key comes up.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 6,
          'aenv.sustain': 7,
          'aenv.release': 5,
        },
        notes: {
          'aenv.attack': 'an instant start.',
          'aenv.sustain': 'a gentle drop to a solid held level.',
          'aenv.release': 'the waver carries on briefly after each key is let go.',
        },
        listen: 'short notes with a soft, wavering tail.',
      },
    ],
    context: {
      'mod.toBFreq':
        'The only destination switched on. Oscillator A is left alone as the fixed pitch that Oscillator B moves against.',
      'mod.lfoAmt':
        'How far Oscillator B swings: 1.6 is about 60 cents each way. Much more and the note sounds out of tune instead of wavering.',
      'lfo.rate': 'The speed of the waver.',
      'oscB.freq':
        'The small fixed detune. It decides where in the LFO’s swing the two oscillators meet.',
      'mix.oscB': 'Nearly level with Oscillator A, so the beating between them is strong.',
      'fenv.decay': 'The length of the bright start of each note.',
    },
    tweaks: [
      {
        id: 'mod.toAFreq',
        try: 'Switch OSC A FREQ to DIR as well',
        hear: 'Both oscillators now move together. The pitch still wobbles, but the thickening and souring have gone: ordinary vibrato.',
      },
      {
        id: 'mod.lfoAmt',
        try: 'Move between 1 and 2.5',
        hear: 'From a faint shimmer to a swing of a semitone and a half that sounds like a warped record.',
      },
      {
        id: 'lfo.rate',
        try: 'Slow down to 4.5',
        hear: 'One slow swell of detune about every second, closer to a chorus effect than a waver.',
      },
      {
        id: 'mix.oscB',
        try: 'Turn down to 3',
        hear: 'The moving oscillator drops behind the fixed one and the waver becomes a light shimmer.',
      },
    ],
  },
  {
    id: 'one-osc-punch-bass',
    name: 'Dry One-Oscillator Punch Bass',
    ref: 'A plain one-oscillator bass with a hard start and a dead stop, from Soft Cell’s "Bedsitter"',
    artist: 'Marc Almond',
    tags: ['bass', 'synth-pop', 'british', '80s'],
    level: 1,
    blurb: 'Plain, punchy bass from a single oscillator, with a hard start and a dead stop.',
    how: 'There is only one oscillator in this sound, which keeps it dry: two oscillators always beat against each other a little, and one cannot. To give that one oscillator more body, its saw and pulse switches are both on, which the Pro-1 allows and most synths do not. A short filter envelope puts a punch on the front of each note and then holds the filter part open, so the note keeps its weight for as long as the key is down. A very short release stops it dead.',
    bpm: 126,
    riff: [
      [0, 45, 0.4],
      [0.5, 45, 0.4],
      [1, 52, 0.2],
      [1.5, 45, 0.4],
      [2, 43, 0.4],
      [2.5, 43, 0.4],
      [3, 50, 0.2],
      [3.5, 47, 0.4],
    ],
    steps: [
      {
        title: 'Saw and pulse from one oscillator',
        module: 'osc',
        why: 'One oscillator keeps the bass dry, because two oscillators always beat against each other a little. To give it more body, both waveform switches are on, which the Pro-1 allows and most synths do not.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': true,
          'oscA.pw': 4,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscA.sync': false,
        },
        notes: {
          'oscA.pw':
            'the saw is buzzy and light, and the pulse fills in a hollow body under it. Lower PULSE WIDTH is more nasal.',
          'oscA.octave': 'bass range. FREQUENCY 0, SYNC off.',
        },
        listen: 'switch the pulse off and on to hear the body come and go.',
      },
      {
        title: 'Oscillator B stays out',
        module: 'mixer',
        why: 'Oscillator B stays out of the mixer.',
        set: {
          'mix.oscA': 9,
          'mix.oscB': 0,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscA': 'the single oscillator, near full.',
          'mix.oscB': 'at 0 on purpose. One oscillator gives a steady tone with no beating.',
          'mix.noise': 'no noise.',
        },
        listen:
          'bring OSC B up for a moment and hear the slow swirl two oscillators make. This bass is meant to be without it.',
      },
      {
        title: 'Low filter with a short punch',
        module: 'filter',
        why: 'A low filter with a short punch. The filter envelope, an ADSR (attack, decay, sustain, release), opens the low-pass filter hard at the start and then holds it part open.',
        set: {
          'filter.cutoff': 4,
          'filter.res': 2,
          'filter.env': 4.5,
          'filter.kbd': 4,
          'fenv.attack': 0,
          'fenv.decay': 4.6,
          'fenv.sustain': 3,
          'fenv.release': 3,
        },
        notes: {
          'filter.res': 'dark and solid, with a small peak.',
          'filter.env': 'opens three and a half octaves at the front: the size of the punch.',
          'fenv.decay': 'the punch is over in about an eighth of a second.',
          'fenv.release':
            'keeps the filter part open, which is the weight of the bass after the punch.',
          'filter.kbd': 'a little less tracking than usual, so high notes stay round.',
        },
        listen: 'a bright "d" at the front of each note and a solid, darker tone behind it.',
      },
      {
        title: 'Hold, then stop dead',
        module: 'amp',
        why: 'Hold, then stop dead. The gaps between notes matter as much as the notes.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 7,
          'aenv.release': 2.8,
        },
        notes: {
          'aenv.attack': 'instant, so the punch lines up with the filter.',
          'aenv.sustain': 'a steady level while the key is down.',
          'aenv.release': 'notes stop the moment the key comes up.',
        },
        listen: 'tight, clearly separated notes. Lengthen RELEASE to hear the line get looser.',
      },
    ],
    context: {
      'oscA.pulse': 'On together with the saw. It is the body of the bass.',
      'oscA.pw': 'The tone of the pulse layer. At 5 it is hollow; lower settings are more nasal.',
      'mix.oscB': 'At 0 on purpose. One oscillator gives a dry, steady tone with no beating.',
      'filter.env': 'The size of the punch at the front of each note.',
      'fenv.decay': 'The length of the punch.',
      'fenv.sustain':
        'How open the filter stays on a held note. This is the weight of the bass after the punch.',
      'aenv.release': 'Very short, so notes stop the moment the key comes up.',
    },
    tweaks: [
      {
        id: 'oscA.pw',
        try: 'Sweep slowly between 1.5 and 5',
        hear: 'The layer under the saw goes from thin and nasal to round and hollow.',
      },
      {
        id: 'fenv.sustain',
        try: 'Compare 0 with 5',
        hear: 'At 0 every note closes to a dull thud after the punch. At 5 it stays buzzy for as long as you hold it.',
      },
      {
        id: 'mix.oscB',
        try: 'Raise to 6',
        hear: 'A second saw joins in and the tone starts to swirl slowly. Fatter, and less dry.',
      },
      {
        id: 'aenv.release',
        try: 'Raise to 4.5',
        hear: 'Notes now tail off over about 140 ms and the line loses its clipped feel.',
      },
    ],
  },
  {
    id: 'deep-round-bass',
    name: 'Deep Round Bass',
    ref: 'Deep, smooth notes that open gently and close slowly, the spacious bass of Pet Shop Boys’ "West End Girls"',
    artist: 'Pet Shop Boys',
    tags: ['bass', 'synth-pop', 'british', '80s'],
    level: 1,
    blurb: 'Deep, smooth bass whose notes open gently and close slowly, for slow, spacious lines.',
    how: 'Two saws an octave apart go through a filter set so low that almost none of their buzz gets through. The lower saw is the louder of the two, so the weight sits an octave under the note you play. A filter envelope with a half-second decay opens the tone a little at the start of each note and lets it close slowly, so long notes go "doom" instead of "dit". Both envelopes have releases long enough for the notes to run softly into one another.',
    bpm: 104,
    riff: [
      [0, 50, 0.9],
      [1, 45, 0.45],
      [1.75, 48, 0.2],
      [2, 50, 1.4],
      [3.5, 53, 0.45],
      [4, 46, 0.9],
      [5, 41, 0.45],
      [5.75, 45, 0.2],
      [6, 46, 1.4],
      [7.5, 48, 0.45],
    ],
    steps: [
      {
        title: 'Two saws, an octave apart',
        module: 'osc',
        why: 'Two saws an octave apart, tuned dead on, lock into one tone with a strong bottom octave.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': 0,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscA.saw':
            'the upper saw, so the note can be heard on small speakers. Pulse and SYNC off, FREQUENCY 0.',
          'oscB.octave':
            'one octave under Oscillator A. This is where the depth comes from. Low frequency at NORMAL, keyboard on.',
          'oscB.freq': 'no detune, so the pair do not swirl.',
        },
        listen: 'only Oscillator A is in the mixer so far. The lower octave comes in next.',
      },
      {
        title: 'Lower octave in front',
        module: 'mixer',
        why: 'The lower octave goes in front.',
        set: {
          'mix.oscA': 6,
          'mix.oscB': 8,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscB':
            'the depth, the louder of the two. Turn it down and the bass gets lighter and easier to hear on small speakers.',
          'mix.oscA': 'the upper saw, for definition.',
          'mix.noise': 'no noise.',
        },
        listen: 'the weight dropping an octave under the note you play.',
      },
      {
        title: 'Filter almost shut',
        module: 'filter',
        why: 'The low-pass filter is almost shut, so almost none of the saws’ buzz gets through.',
        set: {
          'filter.cutoff': 2.9,
          'filter.res': 0.5,
          'filter.kbd': 5,
        },
        notes: {
          'filter.cutoff':
            'at this setting you mostly hear the first two or three overtones of each saw, which is why the bass sounds round. Small moves change a lot: up for more buzz, down for a pure thud.',
          'filter.res': 'next to no peak.',
          'filter.kbd': 'half tracking, as the synth starts.',
        },
        listen: 'a deep, muffled tone with no edge.',
      },
      {
        title: 'A slow-closing envelope',
        module: 'env',
        why: 'The filter envelope, an ADSR (attack, decay, sustain, release), opens the tone at the start of each note and lets it close slowly, so long notes go "doom" rather than "dit".',
        set: {
          'filter.env': 3.8,
          'fenv.attack': 0,
          'fenv.decay': 6.2,
          'fenv.sustain': 2,
          'fenv.release': 5,
        },
        notes: {
          'filter.env': 'opens about three octaves.',
          'fenv.attack': 'the opening starts at once.',
          'fenv.sustain':
            'about half a second to darken to a low level. Half a second suits slow lines.',
          'fenv.release': 'closes gently after you let go.',
        },
        listen: 'hold a long note and hear it darken gradually.',
      },
      {
        title: 'Smooth volume',
        module: 'amp',
        why: 'Smooth volume, so notes run softly into one another.',
        set: {
          'aenv.attack': 1,
          'aenv.decay': 6.5,
          'aenv.sustain': 7,
          'aenv.release': 4.8,
        },
        notes: {
          'aenv.attack': 'takes the click off the front.',
          'aenv.sustain': 'a slow, slight drop to a solid held level.',
          'aenv.release':
            'each note fades under the start of the next. Shorten it for a tighter line.',
        },
        listen: 'a spacious line with no hard edges between notes.',
      },
    ],
    context: {
      'oscB.octave': 'One octave under Oscillator A. This is where the depth comes from.',
      'mix.oscB':
        'The louder of the two. Turn it down and the bass gets lighter and easier to hear on small speakers.',
      'filter.cutoff':
        'Very low. Small moves here change the character a lot: up for more buzz, down for a pure thud.',
      'filter.env': 'How far each note opens before it starts to close.',
      'fenv.decay': 'How long the note takes to darken. Half a second suits slow lines.',
      'aenv.release': 'Lets notes overlap softly. Shorten it for a tighter line.',
    },
    tweaks: [
      {
        id: 'fenv.decay',
        try: 'Compare 4.5 with 7',
        hear: 'At 4.5 each note has a quick "dum". At 7 it takes a full second to close and long notes seem to sink.',
      },
      {
        id: 'filter.cutoff',
        try: 'Move between 2.5 and 4',
        hear: 'From a soft thud that is mostly felt, to a bass with a clear buzzy edge.',
      },
      {
        id: 'oscB.freq',
        try: 'Set to 0.1',
        hear: 'The two saws drift against each other and the bass starts to swell and thin slowly.',
      },
      {
        id: 'glide.rate',
        try: 'Set RATE to 2.5 and the glide switch to AUTO',
        hear: 'Notes played with overlapping fingers slide into each other over about 190 ms.',
      },
    ],
  },
  {
    id: 'envelope-thump-bass',
    name: 'Tight Funk Bass with an Envelope Thump',
    ref: 'A snappy bass with a kick-like knock on every note, for the tight funk of Yazoo’s "Situation"',
    artist: 'Vince Clarke',
    tags: ['bass', 'synth-pop', 'british', '80s', 'patch'],
    level: 3,
    blurb:
      'Short, snappy bass with a knock at the front of every note, as if a kick drum were layered under it.',
    how: 'The bass is a saw and a square wave through a resonant filter with a very short envelope, and RETRIG makes sure every note in a fast line gets that snap. The knock is a patch trick. The filter envelope is a control signal, not a sound, but it jumps from nothing to full in two thousandths of a second at the start of each note. A cable sends it into EXT, the mixer’s audio input, and that sudden jump goes through the filter and amplifier as a thump. The same envelope is opening the filter at that moment, so the thump and the snap always land together.',
    bpm: 118,
    riff: [
      [0, 40, 0.3],
      [0.25, 40, 0.2],
      [0.75, 43, 0.2],
      [1, 40, 0.2],
      [1.5, 47, 0.3],
      [1.75, 45, 0.2],
      [2.25, 40, 0.2],
      [2.5, 40, 0.2],
      [3, 38, 0.3],
      [3.25, 43, 0.2],
      [3.75, 45, 0.2],
    ],
    steps: [
      {
        title: 'Saw plus square',
        module: 'osc',
        why: 'A saw and a square at the same pitch: the saw gives the bite and the square a hollow body.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 5,
          'oscB.octave': '1',
          'oscB.freq': 0,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 7,
          'mix.oscB': 6,
        },
        notes: {
          'oscA.saw': 'bright and buzzy in bass range. Pulse and SYNC off, FREQUENCY 0.',
          'oscB.octave':
            'a square wave at the same octave, tuned the same, so the two lock together. Low frequency at NORMAL, keyboard on.',
          'mix.oscB': 'the saw slightly in front.',
        },
        listen: 'a thick, buzzy bass with a hollow middle and no beating.',
      },
      {
        title: 'A very short snap',
        module: 'filter',
        why: 'A very short snap from the filter. The filter envelope, an ADSR (attack, decay, sustain, release), flicks the 24 dB low-pass filter open and shut on each note.',
        set: {
          'filter.cutoff': 3.6,
          'filter.res': 3.5,
          'filter.env': 5,
          'filter.kbd': 5,
          'fenv.attack': 0,
          'fenv.decay': 4,
          'fenv.sustain': 1.5,
          'fenv.release': 3,
        },
        notes: {
          'filter.res': 'dark at rest, with a peak that adds a "quack" to the snap.',
          'filter.env': 'opens the filter four octaves at the front.',
          'fenv.attack': 'instant. This matters again in step 5.',
          'fenv.release':
            'shut again in about 70 ms, down to a low level. Longer DECAY makes a looser "bow".',
          'filter.kbd': 'half tracking.',
        },
        listen: 'each note a quick "bip" with a dull tail.',
      },
      {
        title: 'Short notes',
        module: 'amp',
        why: 'Short notes keep the line tight at any speed.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 4.8,
          'aenv.sustain': 5,
          'aenv.release': 2.8,
        },
        notes: {
          'aenv.attack': 'instant, lined up with the snap.',
          'aenv.sustain':
            'the volume falls to half quickly, so each note has a punchy front and a quieter body.',
          'aenv.release': 'notes stop almost as soon as you let go, keeping clean gaps.',
        },
        listen: 'tight, bouncy notes with clear space between them.',
      },
      {
        title: 'Retrigger every note',
        module: 'mode',
        why: 'Some notes in the riff start before the one before has ended. RETRIG gives them their own snap.',
        set: {
          'mode.retrig': true,
        },
        notes: {
          'mode.retrig':
            'every key press restarts both envelopes. In NORMAL those overlapped notes would get no snap.',
        },
        listen: 'every note in a fast run snapping the same, however the fingers overlap.',
      },
      {
        title: 'Patch FILTER ENV into EXT',
        module: 'patch',
        why: 'The knock is a patch trick. The filter envelope is a control signal, but it jumps from nothing to full in two thousandths of a second, and fed into an audio input that jump is heard as a thump. Cable FILTER ENV → EXT: EXT is the mixer’s external audio input. With a cable in it the noise generator is switched out. Timing: the same envelope is opening the filter at that moment, so the thump and the snap always land together. Its DECAY sets the thump’s tail too.',
        set: {
          'mix.noise': 8,
        },
        notes: {
          'mix.noise': 'now the level of the thump, not of noise. At 0 the cable does nothing.',
        },
        cables: [['j.filterEnv', 'j.ext']],
        listen:
          'a knock under the snap at the front of each note, as if a kick drum were layered under it. Pull the cable out and the fronts go soft again.',
      },
    ],
    context: {
      'mix.noise':
        'With the cable in EXT this is the level of the thump, not of noise. At 0 the cable does nothing.',
      'fenv.attack':
        'At 0, which is what makes the thump. The thump is the envelope’s sudden rise; slow the attack and there is no sudden rise to hear.',
      'fenv.decay':
        'The length of the snap, and of the thump’s tail, because one envelope makes both.',
      'filter.env':
        'How far the filter opens for the snap. It also decides how much of the thump gets through the filter.',
      'filter.res': 'Adds a "quack" to the snap.',
      'mode.retrig': 'Every key press gets its own snap and thump, even when notes overlap.',
      'aenv.release': 'Very short, to keep the notes apart.',
    },
    tweaks: [
      {
        id: 'mix.noise',
        try: 'Compare 0, 5 and 10',
        hear: 'At 0 there is no thump. At 5 it is a light tap. At 10 it is a heavy knock, nearly as loud as the note itself.',
      },
      {
        id: 'fenv.attack',
        try: 'Raise from 0 to 4',
        hear: 'The envelope now takes 50 ms to rise. The thump disappears and the snap turns into a soft "bwip".',
      },
      {
        id: 'fenv.decay',
        try: 'Move between 3.5 and 5',
        hear: 'From a dry tick to a rounder "bow", with the knock getting longer and lower as you go.',
      },
      {
        id: 'mix.oscB',
        try: 'Turn Oscillator B to 0',
        hear: 'The saw alone: thinner and buzzier, and the thump stands out more.',
      },
    ],
  },
  {
    id: 'blooming-organ-drone',
    name: 'Slow-Blooming Organ Drone',
    ref: 'Brian Eno’s "The Big Ship" as one calm, self-playing organ tone with an overtone that grows and sinks',
    artist: 'Brian Eno',
    tags: ['drone', 'ambient', 'british', '70s', 'patch'],
    level: 3,
    blurb:
      'A calm, organ-like tone that plays by itself while a ringing overtone slowly grows out of it and sinks back.',
    how: 'DRONE holds the gate open, so the synth sounds with no key down and the keys only choose the pitch. The tone is a square wave with a triangle an octave above it, which is close to two stops of a small organ. One very slow LFO does two jobs. Through the modulation matrix it opens and closes the filter by most of an octave. Through a cable into RESO CV it also raises the resonance as the filter opens. The result is a bloom: every seven seconds the tone brightens, one overtone near the cutoff starts to ring, and then it all settles back.',
    bpm: 40,
    riff: [
      [0, 50, 7.5],
      [8, 45, 7.5],
    ],
    steps: [
      {
        title: 'Hold the gate open',
        module: 'mode',
        why: 'DRONE holds the gate open, the signal that normally says a key is down, so the synth sounds with no key held. From here on a key press only changes the pitch.',
        set: {
          'mode.drone': true,
          'mode.repeat': false,
          'aenv.attack': 6.5,
          'aenv.sustain': 8,
        },
        notes: {
          'mode.repeat':
            'both envelopes rise to their sustain levels and stay there. Switch DRONE off to stop the drone.',
          'aenv.attack': 'the drone fades in over about 400 ms rather than switching on.',
          'aenv.sustain': 'the level the drone holds at. It is now the drone’s volume.',
        },
        listen: 'a plain saw sounding by itself. Press keys to move its pitch.',
      },
      {
        title: 'Square wave and an octave triangle',
        module: 'osc',
        why: 'A square wave with a triangle an octave above, close to two stops of a small organ.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0.05,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 7,
          'mix.oscB': 7,
          'mix.noise': 0,
        },
        notes: {
          'oscB.octave':
            'a square, hollow and woody, an octave below the starting pitch. Saw and SYNC off.',
          'oscB.tri':
            'a soft, flute-like octave on top. Saw and pulse off; low frequency at NORMAL, keyboard on.',
          'oscB.freq': 'a hair sharp. It sets the speed of a slow beat between the two.',
          'mix.noise': 'an even blend.',
        },
        listen:
          'a slow, gentle beat between the two, which keeps the held tone from sounding frozen.',
      },
      {
        title: 'A low filter that follows the keys',
        module: 'filter',
        why: 'A low filter that follows the keys. The Pro-1’s filter is a 24 dB low-pass: it keeps the lows and cuts the highs.',
        set: {
          'filter.cutoff': 4.3,
          'filter.res': 0,
          'filter.env': 0,
          'filter.kbd': 10,
        },
        notes: {
          'filter.cutoff':
            'fairly dark. It is the middle of the drift to come, and decides which overtone rings at the top of each bloom.',
          'filter.res': 'the cable in step 5 will supply all the resonance.',
          'filter.env':
            'in DRONE mode the envelope sits still, so it could only shift the cutoff by a fixed amount.',
          'filter.kbd':
            'full tracking keeps the cutoff the same distance above whichever note you choose, so the bloom sounds the same on every key.',
        },
        listen: 'a soft, muted organ tone.',
      },
      {
        title: 'A very slow LFO on the filter',
        module: 'mod',
        why: 'A very slow LFO (low-frequency oscillator) opens and closes the filter, like an organ’s swell pedal.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 1,
          'mod.lfoAmt': 4,
          'mod.lfoRoute': 'direct',
          'mod.toFilter': 'direct',
        },
        notes: {
          'lfo.tri': 'a smooth rise and fall.',
          'lfo.rate': 'one cycle about every seven seconds: the time between blooms.',
          'mod.lfoAmt': 'the cutoff drifts 0.8 of an octave each way.',
          'mod.toFilter': 'the always-on bus, and the filter listens to it.',
        },
        listen: 'the tone slowly brightening and dulling over seven seconds.',
      },
      {
        title: 'Patch LFO OUT into RESO CV',
        module: 'patch',
        why: 'The same LFO also raises the resonance as the filter opens. LFO OUT sends the LFO’s wave, and RESO CV adds a voltage to the RESONANCE knob. Cable LFO OUT → RESO CV: a fixed depth of the full resonance range each way. With the knob at 0 the lower half of the swing has nothing to take away; the upper half takes resonance up to the edge of whistling and back. Timing: because it is the same LFO, that happens while the filter is at its most open. Any RESONANCE on the knob is added to the cable and pushes the peak into a whistle.',
        cables: [['j.lfoOut', 'j.resoCv']],
        listen:
          'every seven seconds one overtone, a little over two octaves above the note, steps forward and rings, then fades as the tone darkens. The body drops back slightly while it rings, because resonance takes level from everything below the cutoff.',
      },
    ],
    context: {
      'mode.drone': 'Keeps the sound going with no key held. Switch it off to stop the drone.',
      'lfo.rate': 'The time between blooms: about seven seconds at 1.',
      'mod.lfoAmt': 'How far the filter opens and closes with each bloom.',
      'filter.cutoff':
        'The middle of the filter’s drift, and so the overtone that rings at the top of each bloom. Move it a little and a different overtone is picked out.',
      'filter.res':
        'At 0, so the cable supplies all the resonance. Anything you add here is added to the cable and takes the peak of the bloom into a whistle.',
      'filter.kbd': 'At 10, so the bloom sits in the same place against every note.',
      'oscB.freq':
        'A very small detune. It sets the speed of the slow beat between the two oscillators.',
      'filter.env':
        'At 0. In DRONE mode the envelope sits still, so it could only shift the cutoff by a fixed amount.',
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Move in small steps between 3.8 and 5',
        hear: 'A different overtone rings at the top of each bloom: low settings pick a hollow one near the note, higher settings a thin, glassy one.',
      },
      {
        id: 'oscB.freq',
        try: 'Turn up to 5',
        hear: 'The triangle moves to a fifth above the octave and the drone takes on the sound of a fuller organ registration.',
      },
      {
        id: 'lfo.rate',
        try: 'Raise to 3',
        hear: 'A bloom every two seconds, about the pace of slow breathing.',
      },
      {
        id: 'lfo.saw',
        try: 'Switch the triangle off and the saw on',
        hear: 'The bloom builds slowly to its ringing peak and then cuts off at once.',
      },
    ],
  },
  {
    id: 'minneapolis-brass-stab',
    name: 'Punchy Synth Brass Stab',
    ref: 'Short synth brass that starts wide and slightly sharp, then pulls into tune, as on Prince’s "1999"',
    artist: 'Prince',
    tags: ['brass', 'funk', 'pop', '80s'],
    level: 2,
    blurb: 'Short, bright brass stab that starts wide and slightly sharp and pulls into tune.',
    how: 'Synth brass stabs took the place of a horn section on early-80s funk records. On those records they were chords from Oberheim polysynths; the Pro-1 gives you one note of the chord. Two saws supply the buzz, and the filter envelope has a 15 ms attack, so the brightness arrives just after the note starts, as it does when air hits a horn. The same envelope is also sent, very lightly, to Oscillator A’s pitch. At the front of each stab Oscillator A is pushed a third of a semitone sharp and away from Oscillator B, then falls back beside it. That brief spread is what makes it sound like several players hitting a note together.',
    bpm: 118,
    riff: [
      [0, 62, 0.3],
      [0.75, 62, 0.2],
      [1.5, 65, 0.4],
      [2.5, 60, 0.3],
      [3, 62, 0.2],
      [3.5, 67, 0.45],
    ],
    steps: [
      {
        title: 'Two saws',
        module: 'osc',
        why: 'Two saws supply the buzz of a brass section. The Pro-1 gives you one note of the chord the records played on polysynths.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0.08,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 8,
          'mix.oscB': 8,
          'mix.noise': 0,
        },
        notes: {
          'oscB.octave':
            'bright, buzzy and full of harmonics for the filter to work on. Pulse, triangle and SYNC off.',
          'oscB.freq':
            'about a tenth of a semitone sharp, close to where Oscillator A will settle in step 4. Low frequency at NORMAL, keyboard on.',
          'mix.noise': 'equal levels for a wide, even tone.',
        },
        listen: 'a big, buzzy saw with slow beating.',
      },
      {
        title: 'A filter that blares open',
        module: 'filter',
        why: 'A filter that blares open on each stab. The filter envelope, an ADSR (attack, decay, sustain, release), sweeps the 24 dB low-pass filter.',
        set: {
          'filter.cutoff': 3.6,
          'filter.res': 1,
          'filter.env': 6,
          'filter.kbd': 6,
          'fenv.attack': 2.5,
          'fenv.decay': 5,
          'fenv.sustain': 4.5,
          'fenv.release': 3.5,
        },
        notes: {
          'filter.res': 'dark at rest, with very little peak.',
          'filter.env': 'nearly five octaves at the top: how bright the peak of each stab gets.',
          'fenv.attack':
            'the brightness arrives just after the note starts, as it does when air hits a horn. At 0 it is a hard click; by 4 it is a slow swell.',
          'fenv.release': 'a quick fall to a medium tone.',
        },
        listen: '"bap": a very short rise, a bright peak, then a quick fall.',
      },
      {
        title: 'Short, firm volume',
        module: 'amp',
        why: 'Short, firm volume so stabs end cleanly.',
        set: {
          'aenv.attack': 1,
          'aenv.decay': 5,
          'aenv.sustain': 8,
          'aenv.release': 3.6,
        },
        notes: {
          'aenv.attack': 'just enough to take off the click.',
          'aenv.sustain': 'a small dip, then a firm held level.',
          'aenv.release': 'stabs stop cleanly but not with a click.',
        },
        listen: 'short stabs with tidy gaps between them.',
      },
      {
        title: 'A touch of the envelope on Oscillator A’s pitch',
        module: 'mod',
        why: 'A touch of the filter envelope goes to Oscillator A’s pitch. At the front of each stab A is pushed sharp and away from B, then falls back beside it, which sounds like several players hitting a note together.',
        set: {
          'mod.envAmt': 1.2,
          'mod.envRoute': 'direct',
          'mod.toAFreq': 'direct',
        },
        notes: {
          'mod.envAmt':
            'about a third of a semitone at the peak. The scale is not even: 2 is nearly a whole semitone.',
          'mod.envRoute': 'the filter envelope onto the always-on bus.',
          'mod.toAFreq': 'only Oscillator A listens.',
        },
        listen:
          'the front of each stab sounding wide and a little sour, then pulling into tune. On a held note A settles about 16 cents sharp, close beside B, and the two beat slowly.',
      },
      {
        title: 'Retrigger every note',
        module: 'mode',
        why: 'Stabs are often played in quick repeats, and RETRIG gives each one its full attack.',
        set: {
          'mode.retrig': true,
        },
        notes: {
          'mode.retrig':
            'every key press restarts both envelopes, so each stab gets its own swell and pitch spread even if the fingers overlap.',
        },
        listen:
          'fast repeated stabs all with the same "bap". Switch it off to hear overlapped stabs lose their front.',
      },
    ],
    context: {
      'fenv.attack':
        'The short rise that makes this brass and not a plain synth stab. At 0 it is a hard click; by 4 it is a slow swell.',
      'filter.env': 'How bright the peak of each stab gets.',
      'fenv.sustain':
        'The tone a held note settles to. It also sets how sharp Oscillator A stays, because the same envelope reaches its pitch.',
      'mod.envAmt':
        'How far Oscillator A is pushed sharp at the front of the stab. The scale is not even: 1.2 is a third of a semitone, 2 is nearly a whole one.',
      'oscB.freq':
        'Set so that Oscillator B sits close to where Oscillator A settles on a held note.',
      'aenv.release': 'Short, so stabs stay separate.',
    },
    tweaks: [
      {
        id: 'mod.envAmt',
        try: 'Compare 0 with 1.2, then try 2.5',
        hear: 'At 0 the stab is clean and narrow. At 1.2 the front is wide. At 2.5 each stab scoops down by a semitone and a half, like a section falling on to the note.',
      },
      {
        id: 'fenv.attack',
        try: 'Move between 0 and 4',
        hear: 'From a hard pluck, through a brass "bap", to a slow "bwaah".',
      },
      {
        id: 'filter.env',
        try: 'Lower to 4',
        hear: 'The peak is less bright and the stab sounds like muted horns.',
      },
      {
        id: 'oscB.octave',
        try: 'Drop Oscillator B to octave 1',
        hear: 'An octave underneath, like trombones doubling the trumpets.',
      },
    ],
  },
  {
    id: 'pw-snap-bass',
    name: 'Bouncy Bass with a Pulse-Width Snap',
    ref: 'A bouncy bass whose tone turns from nasal to hollow inside each note, from Howard Jones’s "New Song"',
    artist: 'Howard Jones',
    tags: ['bass', 'synth-pop', 'british', '80s'],
    level: 2,
    blurb: 'Bright, bouncy bass whose tone changes from nasal to hollow inside every note.',
    how: 'Most bass sounds get their movement from the filter alone. Here the filter envelope is also sent to Oscillator A’s pulse width through the modulation matrix. At the start of each note the pulse is pushed out to about 79 %, which is thin and nasal, and as the envelope falls it comes back to a square wave, which is hollow and round. The filter is closing over the same 170 ms, so each note goes from bright and pinched to soft and open. A quiet saw from Oscillator B adds some buzz. Howard Jones played a Sequential Pro-One, the synth the Pro-1 copies, in his early live set-up.',
    bpm: 124,
    riff: [
      [0, 45, 0.22],
      [0.5, 45, 0.22],
      [0.75, 48, 0.22],
      [1, 50, 0.22],
      [1.5, 45, 0.22],
      [2, 52, 0.22],
      [2.5, 50, 0.22],
      [3, 43, 0.22],
      [3.5, 48, 0.4],
    ],
    steps: [
      {
        title: 'Square wave, quiet saw beside it',
        module: 'osc',
        why: 'A square wave with a quiet saw beside it. Oscillator A’s pulse width will move inside every note in step 3.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': 0.06,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 8,
          'mix.oscB': 4,
          'mix.noise': 0,
        },
        notes: {
          'oscB.octave':
            'a square in bass range, hollow and round. At 5 every note will end as a square. Saw and SYNC off.',
          'oscB.saw':
            'the same octave, FREQUENCY 0.1 (a tenth of a semitone sharp). Low frequency at NORMAL, keyboard on.',
          'mix.noise':
            'the square leads and a little saw adds buzz. The saw is not affected by the pulse-width movement.',
        },
        listen: 'a hollow bass with a faint buzzy edge and slow beating.',
      },
      {
        title: 'A bounce from the filter',
        module: 'filter',
        why: 'A bounce from the filter. The filter envelope, an ADSR (attack, decay, sustain, release), opens the 24 dB low-pass filter at the front of each note.',
        set: {
          'filter.cutoff': 4.5,
          'filter.res': 1.5,
          'filter.env': 3.5,
          'filter.kbd': 6,
          'fenv.attack': 0,
          'fenv.decay': 5,
          'fenv.sustain': 0,
          'fenv.release': 3,
        },
        notes: {
          'filter.res': 'fairly dark, with a small peak.',
          'filter.env': 'opens nearly three octaves.',
          'fenv.sustain':
            'closes fully again in about 170 ms. With sustain at 0 the movement always runs to the end.',
          'filter.kbd':
            'slightly more than half tracking, so higher notes bounce a little brighter. RELEASE 34 ms.',
        },
        listen: 'an ordinary bouncy bass so far.',
      },
      {
        title: 'Send the same envelope to the pulse width',
        module: 'mod',
        why: 'The same envelope now moves Oscillator A’s pulse width as well. Moving pulse width is PWM (pulse-width modulation); here it happens once per note rather than as a wobble. DECAY now sets two movements: the filter closing and the pulse returning to square.',
        set: {
          'mod.envAmt': 8,
          'mod.envRoute': 'direct',
          'mod.toAPw': 'direct',
        },
        notes: {
          'mod.envAmt':
            'at the top the width is pushed from 50 % to about 79 %, thin and nasal. The scale is not even: 5 is only 11 %.',
          'mod.envRoute': 'the filter envelope onto the always-on bus.',
          'mod.toAPw': 'Oscillator A’s pulse width listens to it.',
        },
        listen: 'inside each note it starts pinched and ends hollow.',
      },
      {
        title: 'Volume a little longer than the bounce',
        module: 'amp',
        why: 'The volume lasts a little longer than the bounce, so the hollow end of each note is still heard after the filter has closed.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5.2,
          'aenv.sustain': 5,
          'aenv.release': 3,
        },
        notes: {
          'aenv.attack': 'instant start.',
          'aenv.sustain': 'falls to half level a bit after the filter has shut.',
          'aenv.release': 'short, so notes stay separate.',
        },
        listen: 'each note going from bright and pinched to soft and open.',
      },
    ],
    context: {
      'mod.envAmt':
        'How far the envelope pushes the pulse width. The scale is not even: 8 is 29 %, 5 is only 11 %.',
      'mod.toAPw':
        'Connects the DIRECT bus, which carries the filter envelope, to Oscillator A’s pulse width.',
      'oscA.pw': 'Where the width comes to rest. At 5 every note ends as a square wave.',
      'fenv.decay':
        'One knob for two movements: the filter closing and the pulse returning to square.',
      'fenv.sustain': 'At 0, so both movements always run to the end.',
      'mix.oscB': 'A little saw for buzz. It is not affected by the pulse-width movement.',
    },
    tweaks: [
      {
        id: 'mod.envAmt',
        try: 'Compare 0 with 8',
        hear: 'At 0 the notes bounce but the tone inside them is fixed. At 8 each note has a "nyow" in it.',
      },
      {
        id: 'oscA.pw',
        try: 'Turn down to 2',
        hear: 'Now the width rests at 22 % and the envelope pushes it to 51 %. The movement runs the other way: notes start hollow and end thin.',
      },
      {
        id: 'fenv.decay',
        try: 'Move between 4 and 6',
        hear: 'From a quick blip of tone change to a slow slide that you can follow through the whole note.',
      },
      {
        id: 'mix.oscB',
        try: 'Turn to 0',
        hear: 'The pulse alone, so the change of tone is completely exposed.',
      },
    ],
  },
  {
    id: 'flat-glide-riff-lead',
    name: 'Hard, Flat Riff Lead with Glide',
    ref: 'A hard, flat lead that switches like a machine and slides into every note: Gary Numan’s "We Are Glass"',
    artist: 'Gary Numan',
    tags: ['lead', 'new wave', 'british', '80s'],
    level: 1,
    blurb: 'Hard, bright lead that switches on and off like a machine and slides into every note.',
    how: 'This lead is hard because nothing in it moves. Oscillator A has its saw and pulse on together, Oscillator B adds a saw an octave below, and the filter is left well open with a little resonance to sharpen the top. ENVELOPE AMOUNT is at 0 and there is no vibrato, so a note sounds exactly the same from start to finish. The volume goes straight to full and stops almost at once. The one expressive thing is glide, in NORMAL mode, so every note slides in from the one before whether or not the keys overlap.',
    bpm: 124,
    riff: [
      [0, 57, 0.7],
      [0.75, 60, 0.2],
      [1, 62, 0.45],
      [1.5, 57, 0.45],
      [2, 64, 0.95],
      [3, 62, 0.45],
      [3.5, 55, 0.45],
    ],
    steps: [
      {
        title: 'Saw and pulse, with a saw below',
        module: 'osc',
        why: 'This lead is hard because nothing in it moves. The raw tone is thick and buzzy from the start.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': 0.05,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 8,
          'mix.oscB': 6,
          'mix.noise': 0,
        },
        notes: {
          'oscA.pw':
            'both waves added. The square thickens the middle of the saw. OCTAVE 2, FREQUENCY 0, SYNC off.',
          'oscB.octave':
            'an octave below for weight under the riff, a hair sharp (FREQUENCY 0.1). Low frequency at NORMAL, keyboard on.',
          'mix.noise': 'A in front, the lower saw behind.',
        },
        listen: 'a thick, buzzy tone straight away.',
      },
      {
        title: 'Open filter, no envelope',
        module: 'filter',
        why: 'An open low-pass filter with no envelope, so a note sounds the same from start to finish.',
        set: {
          'filter.cutoff': 6.7,
          'filter.res': 3,
          'filter.env': 0,
          'filter.kbd': 7,
        },
        notes: {
          'filter.cutoff':
            'well open. This is the brightness of the whole sound, because nothing else moves it.',
          'filter.res': 'a small peak near 2 kHz that gives the tone a hard edge.',
          'filter.env':
            'on purpose. Any envelope movement would soften the flat, mechanical quality.',
          'filter.kbd': 'keeps high notes as bright as low ones.',
        },
        listen: 'hold a note and notice how little it changes.',
      },
      {
        title: 'On and off',
        module: 'amp',
        why: 'On and off, like a machine.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 10,
          'aenv.release': 3.5,
        },
        notes: {
          'aenv.attack': 'straight to full level.',
          'aenv.sustain': 'no drop at all; held notes do not fade.',
          'aenv.release': 'stops almost at once.',
        },
        listen: 'each note at full level for exactly as long as the key is down.',
      },
      {
        title: 'Glide on every note',
        module: 'glide',
        why: 'Glide, or portamento, is the one expressive thing in this sound.',
        set: {
          'glide.rate': 2,
          'glide.mode': 'normal',
        },
        notes: {
          'glide.rate': 'a quick slide into each note.',
          'glide.mode':
            'every note slides from the one before, whether or not the keys overlap. AUTO would only slide overlapping notes.',
        },
        listen: 'the start of each note in the riff arriving from the pitch of the last one.',
      },
    ],
    context: {
      'oscA.pulse': 'On together with the saw. It thickens the middle of the tone.',
      'oscB.octave': 'An octave below Oscillator A, for weight under the riff.',
      'filter.cutoff':
        'Well open. This is the brightness of the whole sound, because nothing else moves it.',
      'filter.env':
        'At 0 on purpose. Any envelope movement would soften the flat, mechanical quality.',
      'filter.res': 'A small peak near 2 kHz that gives the tone a hard edge.',
      'aenv.sustain': 'Full, so held notes do not fade at all.',
      'glide.rate': 'The length of the slide into each note.',
      'glide.mode': 'NORMAL: every note slides. AUTO would only slide overlapping notes.',
    },
    tweaks: [
      {
        id: 'glide.rate',
        try: 'Move between 0 and 4',
        hear: 'At 0 the riff is stepped and rigid. At 4 each slide takes half a second and the notes smear into one another.',
      },
      {
        id: 'filter.res',
        try: 'Raise to 6',
        hear: 'The edge becomes a thin, whining peak on top of the notes.',
      },
      {
        id: 'oscA.pw',
        try: 'Turn down to 2.5',
        hear: 'The pulse layer goes nasal and the lead gets a more pinched, aggressive tone.',
      },
      {
        id: 'filter.env',
        try: 'Raise to 3 with the filter envelope as it is',
        hear: 'Each note now starts brighter and settles. It is a more ordinary lead, and less severe.',
      },
    ],
  },
  {
    id: 'mellow-swell-bass',
    name: 'Mellow Slow-Attack Bass',
    ref: 'A warm bass that swells open rather than hits, for the unhurried lines of Zero 7’s "In the Waiting Line"',
    artist: 'Zero 7',
    tags: ['bass', 'downtempo', 'british', '2000s'],
    level: 1,
    blurb: 'Warm, soft bass whose notes swell open instead of hitting, for slow, unhurried lines.',
    how: 'A square wave has a hollow, woody tone because it is missing every other overtone. A quiet triangle from Oscillator B, one octave up, fills in the first of the missing ones and warms the sound. The filter starts almost shut and its envelope takes about 80 ms to open it, so each note swells into place. There is no resonance and no sharp edge anywhere. AUTO glide slides overlapping notes into each other. The pattern it opens with plays its notes apart, so nothing slides there: hold one key into the next to hear it.',
    bpm: 84,
    riff: [
      [0, 45, 1.4],
      [1.5, 52, 0.6],
      [2, 50, 1.4],
      [3.5, 47, 0.45],
      [4, 48, 1.9],
      [6, 43, 1.4],
      [7.5, 47, 0.45],
    ],
    steps: [
      {
        title: 'Square wave, triangle an octave up',
        module: 'osc',
        why: 'A square wave has a hollow, woody tone because it is missing every other overtone. A triangle an octave up fills in the first missing one and warms it.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscB.octave':
            'a square in bass range. Away from 5 the bass gets buzzier. Saw and SYNC off.',
          'oscB.tri':
            'an octave up, tuned the same. Saw and pulse off; low frequency at NORMAL, keyboard on.',
        },
        listen: 'only the square is in the mixer so far, hollow and woody.',
      },
      {
        title: 'Square in front',
        module: 'mixer',
        why: 'The square goes in front, the triangle colours it.',
        set: {
          'mix.oscA': 8,
          'mix.oscB': 5,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscA': 'the body of the bass.',
          'mix.oscB':
            'the triangle should colour the note, not be heard as a second one. At 0 the bass is more hollow.',
          'mix.noise': 'no noise.',
        },
        listen: 'turn OSC B up and down to hear it warm the square.',
      },
      {
        title: 'A filter that swells open',
        module: 'filter',
        why: 'A filter that swells open. The filter envelope, an ADSR (attack, decay, sustain, release), opens the 24 dB low-pass filter slowly enough to hear.',
        set: {
          'filter.cutoff': 2.8,
          'filter.res': 0,
          'filter.env': 3,
          'filter.kbd': 6,
          'fenv.attack': 4.6,
          'fenv.decay': 6,
          'fenv.sustain': 5,
          'fenv.release': 5,
        },
        notes: {
          'filter.res': 'very low, no edge; the resting tone is mostly the bottom of the note.',
          'filter.env': 'opens about two and a half octaves.',
          'fenv.attack': 'the swell, the main character of the sound.',
          'fenv.release': 'eases back and stays half open while held.',
          'filter.kbd':
            'a little more than half tracking, so high notes are not duller than low ones.',
        },
        listen: '"bwum" at the start of each note where a normal bass would go "dum".',
      },
      {
        title: 'Soft volume edges',
        module: 'amp',
        why: 'Soft volume edges, so notes arrive without a click and leave without a gap.',
        set: {
          'aenv.attack': 3,
          'aenv.decay': 6,
          'aenv.sustain': 8,
          'aenv.release': 5.2,
        },
        notes: {
          'aenv.attack': 'a soft front.',
          'aenv.sustain': 'a gentle drop to a strong held level.',
          'aenv.release': 'each note fades under the next.',
        },
        listen: 'an unhurried, joined-up line.',
      },
      {
        title: 'AUTO glide',
        module: 'glide',
        why: 'Glide, or portamento, slides overlapping notes into each other.',
        set: {
          'glide.rate': 3,
          'glide.mode': 'auto',
          'mode.retrig': false,
        },
        notes: {
          'glide.rate': 'a slow, easy slide.',
          'glide.mode': 'only when a new key goes down while the last is held.',
          'mode.retrig': 'those overlapped notes skip the swell as well.',
        },
        listen:
          'hold one key and press another, and the pitch slides across with no new swell. Separate notes, as in the opening pattern, swell in on pitch.',
      },
    ],
    context: {
      'oscA.pw': 'At 5 this is a square wave: hollow and woody. Away from 5 the bass gets buzzier.',
      'mix.oscB': 'The triangle that warms the square. At 0 the bass is more hollow.',
      'filter.cutoff': 'Very low, so the resting tone is mostly the bottom of the note.',
      'fenv.attack':
        'The swell at the front of each note. This is the main character of the sound.',
      'filter.env': 'How far the swell opens the tone.',
      'fenv.sustain': 'How open a held note stays after the swell.',
      'glide.mode': 'AUTO: only overlapping notes slide.',
      'aenv.release': 'Long enough for each note to fade under the next.',
    },
    tweaks: [
      {
        id: 'fenv.attack',
        try: 'Compare 0 with 4.6, then try 6',
        hear: 'At 0 each note has a plain, plucked front. At 4.6 it swells. At 6 the swell takes a quarter of a second and the bass sounds bowed.',
      },
      {
        id: 'mix.oscB',
        try: 'Move between 0 and 8',
        hear: 'From hollow and woody to rounder and fuller, as the octave above fills in.',
      },
      {
        id: 'filter.env',
        try: 'Raise to 4.5',
        hear: 'The swell opens further and you start to hear the edge of the square wave at the top of it.',
      },
      {
        id: 'glide.rate',
        try: 'Raise to 4.5',
        hear: 'Overlapped notes take 600 ms to arrive, a long lazy slide.',
      },
    ],
  },
  {
    id: 'scratch-noise-sweep',
    name: 'Scratch-Style Noise Sweep',
    ref: 'A burst of noise and low tone sweeping up and back, shaped like a record pushed and pulled by hand',
    artist: 'Hip-hop scratching',
    tags: ['fx', 'electro', 'hip-hop', '80s'],
    level: 2,
    blurb:
      'A short burst of noise and low tone that sweeps up and straight back down, like a record being pushed and pulled.',
    how: 'Real scratching is a DJ moving a record by hand under the needle. This patch copies the shape of that sound and not the method. A record scratch is a smear of noise and pitch that speeds up and slows down again within a fraction of a second. Here noise and a low saw go through a resonant filter, and the filter envelope is given an attack and a decay of about the same length, 70 and 85 ms, so the filter sweeps up and then down. The same envelope bends Oscillator A’s pitch up and back by about nine semitones. Short keys give "wick"; slightly longer ones give "wicka".',
    bpm: 104,
    riff: [
      [0, 48, 0.22],
      [0.25, 48, 0.2],
      [1, 48, 0.22],
      [1.5, 55, 0.2],
      [1.75, 48, 0.22],
      [2.5, 48, 0.22],
      [2.75, 48, 0.2],
      [3.5, 43, 0.4],
    ],
    steps: [
      {
        title: 'Noise in front, a low saw behind',
        module: 'mixer',
        why: 'Noise in front and a low saw behind. The noise is the hiss of the scratch; the saw gives it a pitch that can be bent.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscA.sync': false,
          'mix.oscA': 6,
          'mix.oscB': 0,
          'mix.noise': 10,
        },
        notes: {
          'oscA.octave': 'a low saw. Pulse and SYNC off, FREQUENCY 0.',
          'mix.noise': 'white noise at full, the hiss.',
          'mix.oscB':
            'the saw behind the noise, Oscillator B off. Less noise and more saw sounds more like a bent note.',
        },
        listen: 'a hissy tone with a low buzz underneath.',
      },
      {
        title: 'A resonant filter, low',
        module: 'filter',
        why: 'A low, resonant filter gives the noise a rough pitch you can hear moving.',
        set: {
          'filter.cutoff': 4,
          'filter.res': 6,
          'filter.kbd': 3,
        },
        notes: {
          'filter.cutoff': 'dark at rest. The Pro-1’s filter is a 24 dB low-pass.',
          'filter.res':
            'turns the noise from a plain hiss into a band of sound with a rough pitch of its own.',
          'filter.kbd': 'low, so every key gives nearly the same scratch.',
        },
        listen: 'a dull, whooshing hum.',
      },
      {
        title: 'An envelope that goes up and comes back',
        module: 'env',
        why: 'The filter envelope, an ADSR (attack, decay, sustain, release), is set to go up and come straight back, the shape of a record pushed and pulled.',
        set: {
          'filter.env': 5.5,
          'fenv.attack': 4.4,
          'fenv.decay': 4.2,
          'fenv.sustain': 0,
          'fenv.release': 3,
        },
        notes: {
          'filter.env': 'a sweep of more than four octaves: the width of the scratch.',
          'fenv.attack': 'the upward half. A key released before this gives only the rise.',
          'fenv.sustain': 'the downward half, back to closed. RELEASE 34 ms.',
        },
        listen: 'hold a key: "wee-oo", once.',
      },
      {
        title: 'Bend the pitch with the same envelope',
        module: 'mod',
        why: 'The same envelope bends the saw’s pitch, as a record’s pitch rises when it is pushed faster.',
        set: {
          'mod.envAmt': 6,
          'mod.envRoute': 'direct',
          'mod.toAFreq': 'direct',
        },
        notes: {
          'mod.envAmt':
            'the saw goes up about nine semitones as the filter opens and falls back as it closes.',
          'mod.envRoute': 'the filter envelope onto the always-on bus.',
          'mod.toAFreq': 'Oscillator A’s pitch listens to it.',
        },
        listen: 'the low buzz now whooping up and down with the hiss.',
      },
      {
        title: 'Gate-length volume, retriggered',
        module: 'amp',
        why: 'The volume is simply on while the key is down, so the length of the key press decides how much of the sweep is heard.',
        set: {
          'aenv.attack': 1,
          'aenv.decay': 5,
          'aenv.sustain': 9,
          'aenv.release': 3.2,
          'mode.retrig': true,
          'out.volume': 9.5,
        },
        notes: {
          'aenv.sustain': 'on almost at once and held.',
          'aenv.release': 'a quick cut when you let go.',
          'mode.retrig': 'every key press restarts the sweep.',
          'out.volume': 'raised because short bursts sound quiet.',
        },
        listen: 'short keys give "wick"; slightly longer ones give "wicka".',
      },
    ],
    context: {
      'mix.noise':
        'The hiss of the scratch. With less noise and more oscillator it sounds more like a bent note.',
      'mix.oscA': 'The pitched part of the scratch.',
      'fenv.attack':
        'How long the upward half of the sweep takes. A key released before this time is up gives only the rising half.',
      'fenv.decay': 'How long the downward half takes.',
      'filter.env': 'The width of the sweep.',
      'filter.res': 'Gives the noise a rough pitch that you can hear moving.',
      'mod.envAmt': 'How far the saw’s pitch is bent: 6 is about nine semitones.',
      'out.volume': 'Raised to make up for the short bursts.',
    },
    tweaks: [
      {
        id: 'fenv.attack',
        try: 'Move between 3 and 5.5',
        hear: 'At 3 the rise is a 20 ms flick and the scratch is mostly the fall. At 5.5 the rise takes 170 ms, like a slow push of the record.',
      },
      {
        id: 'mix.noise',
        try: 'Compare 10 with 3',
        hear: 'At 10 it is a scratch. At 3 the saw takes over and it becomes a rubbery "woop".',
      },
      {
        id: 'filter.res',
        try: 'Raise to 8.5',
        hear: 'The band of noise narrows to a whistle that swoops up and down: more laser than record.',
      },
      {
        id: 'mod.envAmt',
        try: 'Raise to 10',
        hear: 'The pitch bend grows to two octaves and the scratch squeals at the top.',
      },
    ],
  },
  {
    id: 'smooth-layer-line',
    name: 'Smooth Layering Line',
    ref: 'An even, slow tone with a soft start, built for stacking, as Gary Numan layered lines on Telekon',
    artist: 'Gary Numan',
    tags: ['pad', 'new wave', '80s'],
    level: 2,
    blurb: 'Even, slow-moving tone with a soft start, for sustained lines stacked one on another.',
    how: 'On that album the Prophet-5 supplied smooth, sustained parts under and around the harder Moog sounds. The Pro-1 is one voice of a Prophet-5, so build the part a line at a time. A sawtooth and a pulse sit at the same octave, a touch out of tune. A very slow LFO moves the width of the pulse, which keeps the tone shifting gently without any vibrato. Both envelopes have soft attacks and the release is long enough for each note to overlap the next.',
    bpm: 84,
    riff: [
      [0, 57, 1.9],
      [2, 60, 1.9],
      [4, 64, 2.9],
      [7, 62, 0.9],
      [8, 55, 1.9],
      [10, 59, 1.9],
      [12, 62, 3.8],
    ],
    steps: [
      {
        title: 'Sawtooth and pulse at the same octave',
        module: 'osc',
        why: 'A sawtooth and a pulse at the same octave, a touch out of tune. The two waves fill in each other’s gaps and the detune makes them drift slowly.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 5,
          'oscB.octave': '2',
          'oscB.freq': 0.1,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscA.saw': 'bright and full. Pulse and SYNC off, FREQUENCY 0.',
          'oscB.octave': 'a square wave, hollow. Its width will move in step 3.',
          'oscB.freq':
            'a tenth of a semitone sharp, for slow drift. Low frequency at NORMAL, keyboard on.',
        },
        listen: 'only the saw is in the mixer so far. The pulse comes in next.',
      },
      {
        title: 'Equal levels',
        module: 'mixer',
        why: 'Equal levels, so neither wave leads.',
        set: {
          'mix.oscA': 7,
          'mix.oscB': 7,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscB': 'saw and pulse blended evenly.',
          'mix.noise': 'no noise.',
        },
        listen: 'a full, slowly swirling tone.',
      },
      {
        title: 'Slow pulse-width movement',
        module: 'mod',
        why: 'A very slow LFO (low-frequency oscillator) moves the pulse width of Oscillator B. Moving pulse width is PWM (pulse-width modulation), and it keeps the tone shifting without any vibrato.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 2.5,
          'mod.lfoAmt': 5,
          'mod.lfoRoute': 'direct',
          'mod.toBPw': 'direct',
        },
        notes: {
          'lfo.rate':
            'about one cycle every three seconds. Keep it slow or it turns into a wobble.',
          'mod.lfoAmt': 'how far the width moves.',
          'mod.toBPw': 'the always-on bus, and Oscillator B’s pulse width listens to it.',
        },
        listen: 'the pulse slowly thinning and fattening, like a gentle chorus.',
      },
      {
        title: 'Half-open filter, very little envelope',
        module: 'filter',
        why: 'A half-open low-pass filter with very little envelope.',
        set: {
          'filter.cutoff': 5.2,
          'filter.res': 0.5,
          'filter.env': 1.5,
          'filter.kbd': 6,
          'fenv.attack': 6,
          'fenv.decay': 6,
          'fenv.sustain': 7,
          'fenv.release': 5.5,
        },
        notes: {
          'filter.res': 'takes the fizz off both waves. Smooth, but not dark.',
          'filter.env':
            'the filter envelope, an ADSR (attack, decay, sustain, release), adds only a small lift.',
          'fenv.attack':
            'with DECAY 420 ms, SUSTAIN 7 and RELEASE 360 ms, notes brighten only slightly after they start.',
          'filter.kbd': 'slightly more than half tracking, so higher notes keep their brightness.',
        },
        listen: 'a smooth tone that opens a touch as each note settles in.',
      },
      {
        title: 'Soft start, long tail',
        module: 'amp',
        why: 'Soft start, long tail, for sustained lines stacked one on another.',
        set: {
          'aenv.attack': 5.5,
          'aenv.decay': 5,
          'aenv.sustain': 10,
          'aenv.release': 6,
        },
        notes: {
          'aenv.attack': 'removes the front edge.',
          'aenv.sustain': 'full level held.',
          'aenv.release': 'each note hangs over the next and covers the gap.',
        },
        listen: 'notes fading in and overlapping, with no hard edges.',
      },
      {
        title: 'Slide only when notes overlap',
        module: 'glide',
        why: 'Glide, or portamento, only where notes overlap.',
        set: {
          'glide.rate': 2.5,
          'glide.mode': 'auto',
        },
        notes: {
          'glide.rate': 'a gentle slide.',
          'glide.mode': 'separate notes start on pitch; overlapped notes slide into each other.',
        },
        listen: 'play legato for a slide, detached for clean starts.',
      },
    ],
    context: {
      'oscB.freq': 'Slight detune against Oscillator A. It gives the slow drift.',
      'mod.lfoAmt': 'How far the pulse width moves.',
      'lfo.rate': 'The speed of the movement. Keep it slow or it turns into a wobble.',
      'filter.cutoff': 'Half open: smooth, but not dark.',
      'aenv.attack': 'The soft start.',
      'aenv.release': 'The tail that covers the gap to the next note.',
      'glide.mode': 'AUTO: only overlapped notes slide.',
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Compare 4 with 6.5',
        hear: 'At 4 it is a dark background hum. At 6.5 it comes forward as a bright string line.',
      },
      {
        id: 'mod.toAPw',
        try: 'Switch Oscillator A’s sawtooth off and its pulse on, then flip OSC A PW to DIR',
        hear: 'Both oscillators now move together, for a deeper, more obvious chorus effect.',
      },
      {
        id: 'oscB.octave',
        try: 'Set Oscillator B to octave 3',
        hear: 'An octave layer: the second part of a stacked arrangement, played with the same hand.',
      },
    ],
  },
  {
    id: 'hazy-drift-pad',
    name: 'Hazy Pad with Drifting Tuning',
    ref: 'A soft, dark pad over faint hiss, its two oscillators sliding out of tune, close to Boards of Canada’s "Olson"',
    artist: 'Boards of Canada',
    tags: ['pad', 'ambient', 'gentle', 'soft', 'calm', '90s'],
    level: 2,
    blurb:
      'Soft, dark pad over a faint bed of hiss, with two oscillators that slide slowly in and out of tune with each other.',
    how: 'Two sawtooth waves at the same octave go through a filter that is mostly closed. Normally the detune between two oscillators is fixed, so they beat against each other at one steady speed. Here the LFO runs at its slowest, one cycle every twelve seconds, and moves Oscillator B’s pitch by a few cents. The beating slows almost to a stop, speeds up and slows again, like a tape machine that cannot quite hold its speed. A little noise in the mixer comes through the filter as a low hush under the notes.',
    bpm: 60,
    riff: [
      [0, 57, 3.8],
      [4, 60, 3.8],
      [8, 55, 3.8],
      [12, 52, 3.8],
    ],
    steps: [
      {
        title: 'Two saws at the same octave',
        module: 'osc',
        why: 'Two oscillators on the same waveform and octave, tuned very slightly apart. The small gap makes them beat against each other, which turns one plain note into something wider and slowly moving. Osc A and B sawtooth on, the rest off: a saw carries every harmonic, so it is the fullest raw tone on the panel. With both on the same shape the two match closely, and only the tuning separates them.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0.06,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 7,
          'mix.oscB': 7,
        },
        notes: {
          'oscB.octave':
            'the two sit in the same register, so they blend into one note rather than an octave pair.',
          'oscB.freq':
            'Oscillator B about eight cents sharp (a cent is a hundredth of a semitone). Too small to sound out of tune, big enough to beat. Turn it further and the beating speeds up into a sour wobble.',
          'mix.oscB':
            'equal mixer levels, which makes the beating as deep as it can be. SYNC off, LO FREQ on NORMAL and KYBD on keep B an ordinary oscillator that follows the keys.',
        },
        listen:
          'hold a note. The filter is still open, so it is bright and buzzy, with a slow, even pulse in the tone. Turn OSC B to 0 and the pulse stops.',
      },
      {
        title: 'Let the detune drift',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator, a wave too slow to hear as a pitch) is set up to move Oscillator B’s tuning, so the detune is no longer fixed.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 0,
          'mod.lfoAmt': 0.6,
          'mod.lfoRoute': 'direct',
          'mod.toBFreq': 'direct',
        },
        notes: {
          'lfo.rate':
            'a smooth up-and-down shape at the slowest speed, one cycle every twelve seconds. Far too slow to hear as vibrato.',
          'mod.lfoAmt':
            'moves Oscillator B about eight cents each way, about the same size as the fixed detune. The detune now swings between nothing and about seventeen cents. More amount and it starts to sound out of tune.',
          'mod.lfoRoute':
            'the LFO goes onto the always-on bus rather than waiting for the mod wheel.',
          'mod.toBFreq':
            'Oscillator B’s pitch listens to the DIRECT bus. Oscillator A stays put, so the two drift apart and together.',
        },
        listen:
          'a long held note. The beating slows almost to a stop, comes back faster, and dies away again, like a tape machine that cannot hold its speed.',
      },
      {
        title: 'A faint bed of noise',
        module: 'mixer',
        why: 'A faint bed of noise under the notes, the kind of hush you hear on an old recording.',
        set: {
          'mix.noise': 4.5,
        },
        notes: {
          'mix.noise':
            'white noise into the filter, well below the two oscillators. White noise has equal energy at all frequencies, so on its own it is a bright hiss.',
        },
        listen:
          'with the filter still open you may hear it as hiss for now; once the next step closes the filter it turns into a low hush. Turn NOISE/EXT to 0 and back to check it is there.',
      },
      {
        title: 'Mostly closed filter',
        module: 'filter',
        why: 'The filter takes the buzz off the saws and turns the sound into a dark pad. The Pro-1’s is a 24 dB low-pass: it keeps the lows and cuts the highs steeply.',
        set: {
          'filter.cutoff': 4.4,
          'filter.res': 1,
          'filter.kbd': 5,
          'filter.env': 2,
          'fenv.attack': 7,
          'fenv.decay': 7,
          'fenv.sustain': 6,
          'fenv.release': 7,
        },
        notes: {
          'filter.cutoff':
            'mostly closed. The saws lose their edge and the noise turns into a soft hush. Raise it and the pad gets brighter and the hiss comes back.',
          'filter.res': 'a slight boost at the cutoff, just enough to give a little shape.',
          'filter.kbd':
            'higher notes open the filter by half as much as they rise, so chords at the top do not go dull.',
          'filter.env':
            'the filter envelope (ADSR: attack, decay, sustain, release) lifts the cutoff a little on each note. ATTACK 570 ms, DECAY 1.0 s, SUSTAIN 6 and RELEASE 1.5 s: the slow attack means each note opens a little after it starts, then settles back.',
        },
        listen:
          'hold a chord of notes one after another. Each one starts dull and warms slightly over half a second.',
      },
      {
        title: 'Fade in, long fade out',
        module: 'amp',
        why: 'The loudness envelope shapes the volume of each note. Here it removes the front edge and lets notes overlap.',
        set: {
          'aenv.attack': 6.5,
          'aenv.decay': 5,
          'aenv.sustain': 10,
          'aenv.release': 7.2,
        },
        notes: {
          'aenv.attack':
            'each note fades in over about 0.4 s instead of arriving at once. Shorter and the notes start to click in; longer and fast changes blur.',
          'aenv.sustain':
            'the sustain is full, so the decay has nothing to do and held notes stay at full level.',
          'aenv.release':
            'after you let go the note takes nearly two seconds to fade. Each note is still sounding when the next arrives, which fills the gaps.',
        },
        listen:
          'play slow changes and let go early. The old note tails off under the new one. Turn RELEASE down to 3 to hear how bare the gaps sound without it.',
      },
    ],
    context: {
      'oscB.freq':
        'The fixed part of the detune, about eight cents. The LFO adds to it and takes away from it.',
      'mod.lfoAmt':
        'How far the tuning drifts. At 0.6 the drift is about as large as the fixed detune, so at one end of the swing the two oscillators are almost in tune.',
      'mod.toBFreq':
        'Connects the DIRECT bus (carrying the LFO) to Oscillator B’s pitch only. Oscillator A stays where it is, so the two move apart and together.',
      'lfo.rate':
        'At 0: one cycle every twelve seconds. The drift should be too slow to hear as vibrato.',
      'mix.noise': 'The bed of noise. The filter turns it into a low hush.',
      'filter.cutoff':
        'Low, which keeps the pad dark and keeps the noise soft. This is the first knob to reach for.',
      'aenv.attack': 'The fade-in.',
      'aenv.release': 'The long fade-out that covers the gap between notes.',
    },
    tweaks: [
      {
        id: 'mod.lfoAmt',
        try: 'Compare 0 with 0.6, then try 1.5',
        hear: 'At 0 the beating is steady. At 0.6 it comes and goes. At 1.5 the pad goes noticeably out of tune at each end of the swing.',
      },
      {
        id: 'mix.noise',
        try: 'Raise to 7.5',
        hear: 'The hush becomes a clear layer of wind under the notes.',
      },
      {
        id: 'filter.cutoff',
        try: 'Open slowly to 5.5',
        hear: 'The saws and the noise both brighten, and the beating becomes easier to hear.',
      },
      {
        id: 'lfo.rate',
        try: 'Raise to 3',
        hear: 'The drift takes two seconds instead of twelve, and you start to hear it as a slow vibrato that goes out of tune.',
      },
    ],
  },
  {
    id: 'pedal-glide-drone',
    name: 'Fixed Pedal Note under a Gliding Voice',
    ref: 'A low note that never moves under a voice gliding slowly above it, as in Vangelis’s "Blade Runner Blues"',
    artist: 'Vangelis',
    tags: ['drone', 'ambient', 'gentle', 'calm', 'soundtrack', '80s'],
    level: 2,
    blurb:
      'A low note that never moves, with a second voice above it that slides slowly from one pitch to the next.',
    how: 'That piece was played on a Yamaha CS-80, a far larger synth. This patch borrows its layout: a long held low note with a slow line above it. DRONE holds the gate open, so the sound never stops. Oscillator B is taken off the keyboard with its KYBD switch, so it stays on a low C whatever you play. Oscillator A still follows the keys, and a long glide makes it take over a second to travel to each new note. Each key you press changes the interval between the moving voice and the fixed one.',
    bpm: 40,
    riff: [
      [0, 55, 5.5],
      [6, 51, 5.5],
      [12, 53, 3.5],
      [16, 48, 7.5],
    ],
    steps: [
      {
        title: 'Hold the gate open',
        module: 'mode',
        why: 'DRONE holds the gate open, so the synth sounds all the time and a key only sets the pitch. The gate is the on signal that starts the envelopes when you press a key.',
        set: {
          'mode.drone': true,
          'mode.repeat': false,
          'aenv.attack': 7,
          'aenv.sustain': 8,
        },
        notes: {
          'mode.drone':
            'the envelopes run to their sustain level and stay there. Switch it off to stop the drone.',
          'mode.repeat':
            'the LFO does not re-fire the envelopes, so the drone is one continuous note.',
          'aenv.attack':
            'the volume rises over about 0.6 s when the drone starts, rather than switching on with a click.',
          'aenv.sustain':
            'with DRONE on, this is the level the drone holds at. It is the volume knob for the drone.',
        },
        listen:
          'the sound fades in and keeps going with nothing held. For now it is the default bright sawtooth from Oscillator A.',
      },
      {
        title: 'Fix Oscillator B on a low C',
        module: 'osc',
        why: 'Oscillator B becomes the pedal note, a low note that stays still whatever you play.',
        set: {
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '0',
          'oscB.freq': 0,
          'oscB.lo': 'normal',
          'oscB.kbd': false,
          'mix.oscB': 9,
          'mix.oscA': 0,
        },
        notes: {
          'oscB.tri':
            'the softest shape, mostly fundamental. A pedal note should be felt under the line, not buzz over it.',
          'oscB.freq':
            'the lowest octave, a low C two octaves below middle C, about 65 Hz. Each 0.7 on FREQUENCY is about a semitone if you want another pedal note.',
          'oscB.kbd':
            'the KYBD switch stops B following the keys, so it holds that C. This is what makes it a pedal note. LO FREQ stays on NORMAL so it is still an audio tone.',
          'mix.oscA': 'only the pedal note in the mixer for now.',
        },
        listen:
          'play several keys. Nothing changes, because the only sound in the mixer ignores the keyboard.',
      },
      {
        title: 'Oscillator A is the moving voice',
        module: 'osc',
        why: 'Oscillator A becomes the moving voice above the pedal. It follows the keys, so each note you play sets a new interval against the fixed low C.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'mix.oscA': 6,
          'mix.noise': 0,
        },
        notes: {
          'oscA.saw':
            'the brighter shape, so the moving line stands out against the soft triangle below.',
          'oscA.freq':
            'two octaves above the pedal, in tune with it. SYNC off, so A is free and not locked to B.',
          'mix.oscA':
            'a little lower than the pedal note at 9, so the bottom stays solid and the saw does not swamp it.',
        },
        listen:
          'play C, then G, then E flat. The low C stays put and the character of the chord changes with each interval.',
      },
      {
        title: 'A long glide',
        module: 'glide',
        why: 'Glide (portamento) makes the pitch slide from one note to the next instead of jumping.',
        set: {
          'glide.rate': 7,
          'glide.mode': 'normal',
        },
        notes: {
          'glide.rate':
            'a long slide. The pitch covers most of the distance in the first second and eases into the new note. Lower settings shorten the slide; at 0 it jumps.',
          'glide.mode':
            'every change of note slides, even if you lift your finger first. AUTO would slide only between overlapping notes.',
        },
        listen:
          'play two notes far apart. Oscillator A travels slowly between them while the pedal stays still, because Oscillator B is not listening to the keyboard.',
      },
      {
        title: 'Dark filter that barely follows the keys',
        module: 'filter',
        why: 'The filter darkens the whole drone and is set so that the pedal note does not change colour as the top voice moves.',
        set: {
          'filter.cutoff': 4.3,
          'filter.res': 1.5,
          'filter.env': 0,
          'filter.kbd': 3,
        },
        notes: {
          'filter.cutoff':
            'low, which takes the edge off the saw and leaves a dark, warm tone. Raise it and the upper voice gets buzzy.',
          'filter.res': 'a small boost at the cutoff, a slight focus to the tone.',
          'filter.env':
            'no filter sweep. The gate never closes here, so a sweep would happen only once anyway.',
          'filter.kbd':
            'the cutoff follows the keys only a little. Higher and the pedal note would brighten every time the upper voice went up.',
        },
        listen: 'play high and low notes. The low C keeps nearly the same colour throughout.',
      },
      {
        title: 'A slow drift on the cutoff',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator, a slow wave for moving other controls) makes the cutoff drift so the drone never sits completely still.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 1,
          'mod.lfoAmt': 2,
          'mod.lfoRoute': 'direct',
          'mod.toFilter': 'direct',
        },
        notes: {
          'lfo.rate':
            'a smooth shape at about one cycle every seven seconds. Too slow to hear as a wobble.',
          'mod.lfoAmt':
            'the cutoff moves about a fifth of an octave either way. More and the drift becomes an obvious swell.',
          'mod.toFilter':
            'the LFO goes onto the always-on bus and the filter listens to that bus, so the movement is there without the mod wheel.',
        },
        listen:
          'hold one note for fifteen seconds. The drone gets slightly brighter and darker in a slow cycle. Set AMOUNT LFO to 0 to hear it go static.',
      },
    ],
    context: {
      'mode.drone': 'Keeps both voices sounding with no key held. Switch it off to stop the drone.',
      'oscB.kbd':
        'Off, so Oscillator B ignores the keys and holds one pitch. This is what makes it a pedal note.',
      'oscB.freq':
        'Tunes the pedal note. At 0 with OCTAVE at 0 it is a low C; each step of 0.7 on the knob is about a semitone.',
      'mix.oscB': 'The level of the pedal note.',
      'mix.oscA': 'The level of the moving voice.',
      'glide.rate': 'How long Oscillator A takes to reach each new note.',
      'filter.kbd':
        'Low, so the brightness of the pedal note stays nearly the same whichever key is down.',
      'mod.lfoAmt': 'How far the cutoff drifts.',
    },
    tweaks: [
      {
        id: 'oscB.freq',
        try: 'Turn up to about 3.6',
        hear: 'The pedal note rises five semitones, from C to F, and every interval in the riff changes with it.',
      },
      {
        id: 'glide.rate',
        try: 'Compare 0 with 9',
        hear: 'At 0 the upper voice steps from note to note like an organ. At 9 it takes several seconds to arrive and spends most of its time between notes.',
      },
      {
        id: 'oscB.kbd',
        try: 'Switch KYBD back on',
        hear: 'Oscillator B follows the keys again and the pedal note is gone: the two voices now move together, two octaves apart.',
      },
      {
        id: 'oscA.freq',
        try: 'Set to 0.05',
        hear: 'When the upper voice lands on a C it beats slowly against the pedal note.',
      },
    ],
  },
  {
    id: 'tremolo-filter-keys',
    name: 'Soft Keys with Filter Tremolo',
    ref: 'A soft, rounded keyboard tone pulsing gently in level, like a Rhodes with its tremolo on in a trip-hop track',
    artist: 'Trip-hop electric piano',
    tags: ['keys', 'gentle', 'soft', 'calm', 'trip-hop', '90s'],
    level: 2,
    blurb:
      'Soft, rounded keyboard tone that pulses gently in loudness four or five times a second.',
    how: 'A Fender Rhodes electric piano is often played with its tremolo on. Tremolo is a steady rise and fall in loudness, and the Pro-1 cannot send its LFO to the amplifier. The filter can do the job. The tone here is mostly a triangle wave, which is little more than its lowest harmonic, and the cutoff sits just above that harmonic. When the LFO moves the cutoff down it cuts into the note and the level drops; when it moves up the note comes back. KEYBOARD AMOUNT at 10 keeps the cutoff the same distance above every note, so the tremolo is equally deep across the keyboard.',
    bpm: 72,
    riff: [
      [0, 57, 1.9],
      [2, 60, 0.9],
      [3, 64, 0.9],
      [4, 62, 2.8],
      [7, 60, 0.9],
      [8, 55, 1.9],
      [10, 59, 0.9],
      [11, 62, 0.9],
      [12, 60, 3.6],
    ],
    steps: [
      {
        title: 'Triangle body, quiet square an octave up',
        module: 'osc',
        why: 'Two oscillators build a soft keyboard tone: a triangle for the body and a square an octave up for a faint bell-like top.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '3',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscB.tri':
            'the triangle is little more than its lowest harmonic, so it is soft and round. This is the body of the note.',
          'oscA.pw': 'a pulse at half width is a square wave, hollow and slightly bright.',
          'oscB.octave':
            'one octave above the triangle, where it adds a top edge rather than a second note.',
          'oscB.freq': 'both in tune and following the keys.',
        },
        listen:
          'the mixer still has Oscillator A loud and B at 0 at this point, so you mainly hear the square an octave up. The next step fixes the balance.',
      },
      {
        title: 'Mostly triangle',
        module: 'mixer',
        why: 'The mixer puts the triangle in front and tucks the square underneath.',
        set: {
          'mix.oscA': 3,
          'mix.oscB': 9,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscB': 'the triangle carries almost all of the note.',
          'mix.oscA':
            'the square is quiet, just enough to give the note a bell-like top. Turn it up and the tone goes organ-like; to 0 and it goes dull.',
          'mix.noise': 'no noise.',
        },
        listen: 'a round, soft note. Switch OSC A between 0 and 3 to hear the small top it adds.',
      },
      {
        title: 'Cutoff just above the note, tracking the keys',
        module: 'filter',
        why: 'The filter is placed just above the note, which is what will let it act as a volume control later.',
        set: {
          'filter.cutoff': 4.2,
          'filter.res': 0.5,
          'filter.kbd': 10,
        },
        notes: {
          'filter.cutoff':
            'at middle C that is half an octave above the note. Low enough that moving it cuts into the note itself. Higher settings weaken the tremolo; lower ones make the whole sound faint.',
          'filter.kbd':
            'the cutoff follows the keys exactly, so it stays the same distance above every note and the effect is equally deep across the keyboard.',
          'filter.res': 'almost none, so there is no whistle or peak.',
        },
        listen:
          'the tone gets darker and a little quieter than before. Play high and low notes: they keep the same colour.',
      },
      {
        title: 'A soft knock at the front',
        module: 'env',
        why: 'The filter envelope (ADSR: attack, decay, sustain, release) gives each note a slightly brighter start that rounds off, like a hammer on a tine.',
        set: {
          'filter.env': 2,
          'fenv.attack': 0,
          'fenv.decay': 5.5,
          'fenv.sustain': 0,
          'fenv.release': 5,
        },
        notes: {
          'filter.env':
            'a small lift of the cutoff on each note. More and the knock turns into a synth pluck.',
          'fenv.attack': 'the lift arrives immediately.',
          'fenv.sustain':
            'the filter falls back over about a quarter of a second and settles at the resting cutoff.',
          'fenv.release': 'how quickly the filter closes after you let go.',
        },
        listen:
          'a soft knock at the front of each note, then a rounder tone. Set ENVELOPE AMOUNT to 0 and the knock goes.',
      },
      {
        title: 'Volume like a struck instrument',
        module: 'amp',
        why: 'The loudness envelope gives a struck-instrument shape: an immediate start and a slow fade while the key is held.',
        set: {
          'aenv.attack': 0.5,
          'aenv.decay': 8,
          'aenv.sustain': 3,
          'aenv.release': 5.5,
          'mode.retrig': true,
        },
        notes: {
          'aenv.attack': 'almost instant, so the note starts cleanly.',
          'aenv.sustain':
            'the volume falls slowly over two and a half seconds to a low held level, like a piano note dying away.',
          'aenv.release': 'a short tail after you let go.',
          'mode.retrig':
            'RETRIG restarts both envelopes on every key press, so each note gets its own knock even when you play legato.',
        },
        listen:
          'hold a chord shape note by note and let the sound fade. Play quick repeated notes to hear each one start fresh.',
      },
      {
        title: 'Tremolo from the LFO and the filter',
        module: 'mod',
        why: 'The Pro-1 cannot send its LFO (low-frequency oscillator, a slow modulation wave) to the amplifier, so the filter does the job. Moving a cutoff that sits close to the note turns the note up and down.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 6.8,
          'mod.lfoAmt': 3.5,
          'mod.lfoRoute': 'direct',
          'mod.toFilter': 'direct',
        },
        notes: {
          'lfo.rate':
            'a smooth wave at about four and a half pulses a second, a relaxed tremolo speed. Faster sounds nervous; slower sounds like a swell.',
          'mod.lfoAmt':
            'the cutoff moves about 0.6 of an octave each way. This is the depth of the tremolo.',
          'mod.toFilter':
            'the always-on bus carries the LFO, and the cutoff listens to it. There is no switch for the amplifier.',
        },
        listen:
          'hold a note. The loudness pulses and the tone gets slightly duller at the bottom of each pulse. Turn AMOUNT LFO to 0 and back to hear it switch off.',
      },
    ],
    context: {
      'filter.cutoff':
        'Sits just above the note, so that moving it changes the loudness and not only the tone. Higher settings weaken the tremolo; lower ones make the whole sound faint.',
      'filter.kbd':
        'At 10 the cutoff follows the keys exactly, so every note gets the same depth of tremolo.',
      'mod.lfoAmt': 'The depth of the tremolo.',
      'lfo.rate': 'The speed of the tremolo, about 4.5 Hz here.',
      'mod.toFilter':
        'Connects the DIRECT bus (carrying the LFO) to the cutoff. There is no switch for the amplifier, which is why the filter does this job.',
      'mix.oscA': 'The quiet square an octave up. It gives the note a bell-like top.',
      'aenv.decay': 'How slowly a held note fades.',
    },
    tweaks: [
      {
        id: 'mod.lfoAmt',
        try: 'Compare 0 with 3.5, then try 5',
        hear: 'At 0 the note is steady. At 3.5 it pulses gently. At 5 the note almost disappears at the bottom of each pulse.',
      },
      {
        id: 'mod.lfoRoute',
        try: 'Flip to WHEEL and set the FILTER switch to WH',
        hear: 'The tremolo is off until you push the mod wheel, and the wheel sets its depth. Bring it in on long notes only.',
      },
      {
        id: 'filter.cutoff',
        try: 'Raise to 6',
        hear: 'The cutoff is now well clear of the note, so the tremolo nearly vanishes and only the square on top flickers.',
      },
      {
        id: 'lfo.pulse',
        try: 'Switch triangle off and pulse on',
        hear: 'The loudness now switches between two levels instead of swelling, which is how some electric-piano tremolos sound at full depth.',
      },
    ],
  },
  {
    id: 'noise-tick-pluck',
    name: 'Soft Triangle Pluck with a Noise Tick',
    ref: 'A small, clear pluck with a soft tick, near a thumb piano, as in Depeche Mode’s "Any Second Now (Voices)"',
    artist: 'Depeche Mode',
    tags: ['pluck', 'gentle', 'soft', 'calm', 'synth-pop', '80s'],
    level: 1,
    blurb: 'Small, clear pluck with a soft tick at the front, close to a thumb piano.',
    how: 'Oscillator A is not used at all. The note is Oscillator B’s triangle, a smooth tone with almost no buzz, and the volume envelope makes it die away in about half a second. A triangle alone has no front edge, so a little noise is mixed in to give one. The filter envelope opens the filter wide for less than a tenth of a second, which lets the noise through as a tick, and then closes it to about an octave above the note. From then on the triangle passes almost untouched and nearly all of the noise is removed.',
    bpm: 84,
    riff: [
      [0, 57, 0.4],
      [1, 52, 0.4],
      [1.5, 55, 0.4],
      [2.5, 60, 0.4],
      [4, 53, 0.4],
      [5, 48, 0.4],
      [5.5, 52, 0.4],
      [6.5, 57, 0.9],
    ],
    steps: [
      {
        title: 'Oscillator B’s triangle alone',
        module: 'osc',
        why: 'The whole pitched part of the sound is one triangle wave. A triangle is smooth, with almost no buzz, so later the filter can shape the noise without changing the note.',
        set: {
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '3',
          'oscB.freq': 0,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 0,
          'mix.oscB': 8,
        },
        notes: {
          'oscB.tri': 'soft and pure. Saw and pulse off.',
          'oscB.octave': 'the highest octave, so the notes sit high like a thumb piano.',
          'oscB.freq': 'in tune and following the keys.',
          'mix.oscB': 'Oscillator A is not part of this sound, and B takes its place in the mixer.',
        },
        listen:
          'a clear, flute-like tone with no front edge. Held notes stay at full level for now.',
      },
      {
        title: 'A short, fading note',
        module: 'amp',
        why: 'The loudness envelope turns the held tone into a short pluck that dies away by itself.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 6.3,
          'aenv.sustain': 0,
          'aenv.release': 5.5,
          'mode.retrig': true,
        },
        notes: {
          'aenv.attack': 'instant start.',
          'aenv.sustain':
            'the volume falls to nothing over about half a second, even if you keep the key down. This is the length of the note. Longer decay rings on; shorter becomes a blip.',
          'aenv.release':
            'if you let go before the decay ends, the note finishes over about a third of a second.',
          'mode.retrig':
            'RETRIG gives every key press a fresh start, so fast repeated notes all pluck.',
        },
        listen:
          'short fading notes. Something is still missing at the front: the triangle alone starts softly.',
      },
      {
        title: 'Add noise',
        module: 'mixer',
        why: 'Noise is added as the material for the tick. For now it is too much.',
        set: {
          'mix.noise': 7,
        },
        notes: {
          'mix.noise':
            'white noise, a hiss with energy at all frequencies, mixed in well up. More noise will give a harder front later.',
        },
        listen:
          'with the filter still wide open you hear hiss through the whole note, fading with it. The next two steps turn that hiss into a short tick.',
      },
      {
        title: 'Close the filter to just above the note',
        module: 'filter',
        why: 'The filter closes to just above the note, so the triangle passes and most of the noise is removed.',
        set: {
          'filter.cutoff': 5.6,
          'filter.res': 0.5,
          'filter.kbd': 8,
        },
        notes: {
          'filter.cutoff':
            'the resting position. It decides how much noise is left under the note after the tick. Higher lets more hiss through.',
          'filter.kbd':
            'the cutoff follows the keys closely, so it stays about an octave above whichever note you play.',
          'filter.res': 'almost none, so no whistle.',
        },
        listen:
          'the hiss drops away to a faint shadow and the triangle comes through nearly untouched. Now the front of the note is soft again.',
      },
      {
        title: 'Open it for a moment at the start',
        module: 'env',
        why: 'The filter envelope (ADSR: attack, decay, sustain, release) opens the filter for a moment at the start of each note, letting the noise through as a tick.',
        set: {
          'filter.env': 5.5,
          'fenv.attack': 0,
          'fenv.decay': 4.2,
          'fenv.sustain': 0,
          'fenv.release': 4.2,
        },
        notes: {
          'filter.env':
            'the filter opens by more than four octaves at the peak. More gives a brighter, harder tick.',
          'fenv.attack': 'the filter opens at once.',
          'fenv.sustain':
            'it falls straight back to the resting cutoff. At 85 ms the tick is a tap; longer turns it into a puff of breath.',
          'fenv.release': 'the filter closes quickly after you let go.',
        },
        listen:
          'a soft tick on the front of each note, close to a thumb piano. Sweep DECAY between 3 and 6 while playing to hear the tap turn into a breath.',
      },
    ],
    context: {
      'mix.oscA': 'At 0: Oscillator A is not part of this sound.',
      'oscB.tri':
        'The whole pitched part of the sound. A triangle is smooth enough that the filter hardly changes it.',
      'mix.noise': 'The material for the tick. More noise gives a harder front.',
      'filter.cutoff':
        'The resting position, about an octave above the note. It decides how much noise is left under the note after the tick.',
      'filter.env': 'How far the filter opens for the tick.',
      'fenv.decay':
        'The length of the tick. At 85 ms it is a tap; longer and it becomes a puff of breath.',
      'aenv.decay': 'The length of the note.',
    },
    tweaks: [
      {
        id: 'mix.noise',
        try: 'Compare 0 with 7',
        hear: 'At 0 the note has no front at all, like a soft beep. At 7 it has a small tap, as if something struck it.',
      },
      {
        id: 'fenv.decay',
        try: 'Lengthen to 5.5',
        hear: 'The tick stretches into a breathy "chiff", closer to a blown pipe than a plucked one.',
      },
      {
        id: 'oscB.octave',
        try: 'Drop to octave 2',
        hear: 'An octave lower the pluck is rounder and closer to a marimba.',
      },
      {
        id: 'aenv.decay',
        try: 'Raise to 7.5',
        hear: 'Notes ring for about two seconds and start to overlap the next one in the riff.',
      },
    ],
  },
  {
    id: 'slow-surf-noise',
    name: 'Slow Surf from Noise',
    ref: 'Noise waves washing in and out unbidden, the synthesised sea of Jean-Michel Jarre’s "Oxygène (Part VI)"',
    artist: 'Jean-Michel Jarre',
    tags: ['fx', 'ambient', 'calm', 'gentle', 'noise', '70s', 'patch'],
    level: 2,
    blurb:
      'Waves of filtered noise that lie quiet for several seconds, wash in and draw back, with no key held.',
    how: 'There is no oscillator in this sound: only noise goes into the filter, and DRONE keeps it running. The LFO moves the cutoff, so each rise of the LFO is a wave that gets brighter and louder. An ordinary LFO would make every wave rise and fall evenly, which sounds mechanical. A cable from LFO OUT back into LFO CV lets the LFO control its own speed: it crawls while it is low and hurries while it is high. The sound stays low and quiet for most of each cycle, and the wave itself comes and goes in a second or two.',
    bpm: 40,
    riff: [
      [0, 48, 7.5],
      [8, 55, 7.5],
    ],
    steps: [
      {
        title: 'Hold the gate open',
        module: 'mode',
        why: 'DRONE holds the gate open, so the sound runs by itself with no key held. The gate is the on signal that starts the envelopes.',
        set: {
          'mode.drone': true,
          'mode.repeat': false,
          'aenv.attack': 6,
          'aenv.sustain': 7,
        },
        notes: {
          'mode.drone':
            'the envelopes rise to their sustain level and stay there. Switch it off to stop the sea.',
          'mode.repeat': 'the envelopes are not re-fired, so the sound is continuous.',
          'aenv.attack': 'a gentle fade in when the drone starts.',
          'aenv.sustain': 'with DRONE on, this is the level the sound holds at.',
        },
        listen:
          'the default sawtooth comes on and stays on without a key. The next step swaps it for noise.',
      },
      {
        title: 'Noise only',
        module: 'mixer',
        why: 'Only noise goes into the filter. There is no oscillator in this sound at all.',
        set: {
          'mix.oscA': 0,
          'mix.oscB': 0,
          'mix.noise': 10,
          'out.volume': 10,
        },
        notes: {
          'mix.oscB': 'both oscillators out of the mixer.',
          'mix.noise': 'white noise at full level. It is the only sound source.',
          'out.volume':
            'filtered noise is quieter than an oscillator, so the master output goes up. Turn it back to 7 before you bring an oscillator into the mixer again.',
        },
        listen: 'a steady hiss, like a radio between stations. The filter steps give it shape.',
      },
      {
        title: 'The middle of the movement',
        module: 'filter',
        why: 'The filter sets the centre that the waves will move around.',
        set: {
          'filter.cutoff': 6.2,
          'filter.res': 2,
          'filter.env': 0,
          'filter.kbd': 4,
        },
        notes: {
          'filter.cutoff':
            'the middle of the movement. For now the noise is brighter than it will be between waves. Lower settings make the quiet stretch darker and the waves duller, as if heard from further away.',
          'filter.res':
            'a little boost at the cutoff gives the noise a faint hollow pitch, which helps it sound like water. Too much and the waves start to whistle.',
          'filter.env': 'no sweep from the filter envelope; the gate never closes anyway.',
          'filter.kbd': 'the key you press shifts the whole sound a little brighter or darker.',
        },
        listen:
          'a softer, slightly hollow hiss. Press a high key and a low key to hear the colour shift.',
      },
      {
        title: 'Let the LFO move the cutoff',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator, a slow wave used to move other controls) moves the cutoff up and down, and the noise gets louder as it gets brighter.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 1.8,
          'mod.lfoAmt': 7,
          'mod.lfoRoute': 'direct',
          'mod.toFilter': 'direct',
        },
        notes: {
          'lfo.rate': 'an even up-and-down shape, once every four seconds.',
          'mod.lfoAmt':
            'the cutoff moves about two and a half octaves each way. This sets the size of each wave.',
          'mod.toFilter': 'the always-on bus carries the LFO and the filter listens to it.',
        },
        listen:
          'the hiss rising and falling in a steady cycle. It works, but the quiet part is as short as the loud part, so it sounds more like breathing than like the sea.',
      },
      {
        title: 'Patch LFO OUT into LFO CV',
        module: 'patch',
        why: 'A cable lets the LFO control its own speed, so each cycle crawls through the quiet part and hurries through the wave. LFO OUT to LFO CV: click LFO OUT, then LFO CV. LFO OUT sends the LFO wave as a voltage; LFO CV (control voltage) is the input that adds to the speed knob. While the wave is low it slows the LFO by up to three octaves; while it is high it speeds it up by the same. FREQUENCY · lfo rate: still sets the overall pace. There is no depth control on the jack.',
        cables: [['j.lfoOut', 'j.lfoCv']],
        listen:
          'one cycle now takes about eight seconds, and nearly all of it is spent in a long, low rumble. Then a wave arrives and leaves within a second or two. Pull the cable out and back to compare with the even breathing of the step before.',
      },
    ],
    context: {
      'mode.drone': 'Keeps the sea running with no key held. Switch it off to stop it.',
      'mix.noise': 'The only sound source.',
      'out.volume':
        'At 10 because filtered noise is quiet. Turn it back to 7 before you bring any oscillator up in the mixer.',
      'filter.cutoff':
        'The centre of the movement. Lower settings make the quiet stretch darker and the waves duller, as if heard from further away.',
      'filter.res': 'Gives the noise a faint pitch. Too much and the waves start to whistle.',
      'mod.lfoAmt':
        'The size of each wave: how much brighter and louder the noise gets at the top.',
      'lfo.rate':
        'The overall pace. With the cable in, the quiet part of each cycle is far longer than the wave.',
      'filter.kbd': 'Lets the key you press shift the whole sound a little brighter or darker.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Compare 1 with 3',
        hear: 'At 1 a wave comes about every thirteen seconds. At 3 they come every four seconds.',
      },
      {
        id: 'mod.lfoAmt',
        try: 'Lower to 4',
        hear: 'Smaller, more distant waves.',
      },
      {
        id: 'filter.res',
        try: 'Raise to 6',
        hear: 'The noise narrows into a pitched whoosh, closer to wind round a building than to water.',
      },
      {
        id: 'lfo.saw',
        try: 'Switch triangle off and sawtooth on',
        hear: 'Each wave builds slowly and then cuts off at once, because the ramp drops straight back to the bottom.',
      },
    ],
  },
  {
    id: 'wandering-sine-tones',
    name: 'Self-Playing Sine Tones',
    ref: 'Soft, pure tones arriving one at a time, high and low, never settling: Brian Eno’s "Neroli" in outline',
    artist: 'Brian Eno',
    tags: ['fx', 'ambient', 'gentle', 'calm', 'generative', '90s'],
    level: 3,
    blurb:
      'Soft, pure tones that sound one at a time every few seconds, in a pattern of high and low that does not settle.',
    how: 'All three mixer levels are at 0. With RESONANCE at 10 the filter oscillates by itself and gives a sine-like tone at its cutoff frequency, and KEYBOARD AMOUNT at 10 lets the keys tune it. REPEAT makes the slow LFO fire the volume envelope about once every three seconds while a key is held, so one held key gives a slow row of fading tones. Oscillator B is switched to LO FREQ and taken off the keyboard, and its pulse wave moves the cutoff between two positions a fifth apart. It runs at a speed that has nothing to do with the LFO, so which of the two pitches each tone gets, and whether it changes part-way through, keeps shifting.',
    bpm: 40,
    riff: [
      [0, 60, 7.5],
      [8, 65, 7.5],
      [16, 58, 7.5],
    ],
    steps: [
      {
        title: 'Let the filter be the voice',
        module: 'filter',
        why: 'The filter becomes the sound source. At full resonance it oscillates by itself and gives a pure, sine-like tone at the cutoff frequency.',
        set: {
          'mix.oscA': 0,
          'mix.oscB': 0,
          'mix.noise': 0,
          'filter.cutoff': 4.7,
          'filter.res': 10,
          'filter.env': 0,
          'filter.kbd': 10,
        },
        notes: {
          'mix.noise':
            'nothing goes into the filter. Every sound from here on comes from the filter itself.',
          'filter.res':
            'resonance boosts the cutoff point; at maximum the boost is enough to make the filter whistle on its own.',
          'filter.kbd': 'the cutoff follows the keys exactly, so the keys play the filter in tune.',
          'filter.cutoff':
            'now the tuning knob. Middle C gives about 510 Hz. Turn it and the whole pitch moves.',
          'filter.env': 'no sweep, so the pitch stays steady.',
        },
        listen: 'hold a key and you hear a pure tone. Play up the keyboard to check it follows.',
      },
      {
        title: 'Shape one soft tone',
        module: 'amp',
        why: 'The loudness envelope (ADSR: attack, decay, sustain, release) turns the steady whistle into one soft tone that fades.',
        set: {
          'aenv.attack': 3,
          'aenv.decay': 7.6,
          'aenv.sustain': 0,
          'aenv.release': 6,
          'out.volume': 10,
        },
        notes: {
          'aenv.attack': 'just enough to take the click off the start.',
          'aenv.sustain':
            'with no sustain, the tone fades away slowly for as long as the gate is open. Longer decay rings on; shorter makes a blip.',
          'aenv.release': 'finishes the fade after the gate closes.',
          'out.volume':
            'a self-oscillating filter is quieter than the oscillators. Turn it back to 7 before bringing any oscillator into the mixer.',
        },
        listen: 'each key press gives one tone that dies away over a couple of seconds.',
      },
      {
        title: 'REPEAT at a slow LFO rate',
        module: 'mode',
        why: 'REPEAT makes the LFO (low-frequency oscillator, here a slow clock) fire the envelopes again and again while a key is held.',
        set: {
          'mode.repeat': true,
          'mode.drone': false,
          'lfo.rate': 2.5,
        },
        notes: {
          'mode.repeat':
            'while a key is down, the LFO opens the gate for the first half of each cycle and closes it for the second.',
          'mode.drone': 'the gate is not held open, so REPEAT can open and close it.',
          'lfo.rate':
            'one cycle every 2.8 seconds. This is the gap between tones. Faster packs the tones together; slower leaves long silences.',
        },
        listen:
          'hold one key and wait. A tone, a fade, a silence, another tone, all at the same pitch for now.',
      },
      {
        title: 'Turn Oscillator B into a slow switch',
        module: 'osc',
        why: 'Oscillator B is turned into a slow switch that will move the pitch between two positions. It makes no sound, because its mixer level is 0.',
        set: {
          'oscB.lo': 'lo',
          'oscB.kbd': false,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 5,
          'oscB.octave': '0',
          'oscB.freq': -3.4,
        },
        notes: {
          'oscB.lo': 'drops B far below hearing so it works as a second LFO.',
          'oscB.kbd': 'B ignores the keys, so its speed does not change with the note.',
          'oscB.pw': 'a square jumps between two values and spends half its time on each.',
          'oscB.freq':
            'in LO FREQ these set the speed, here about one flip a second. Small changes give a different pattern.',
        },
        listen: 'nothing yet. The switch is running but not connected to anything.',
      },
      {
        title: 'Send it to the filter',
        module: 'mod',
        why: 'Oscillator B’s slow square is sent to the filter, so each tone lands on one of two pitches a fifth apart.',
        set: {
          'mod.oscBAmt': 2.4,
          'mod.oscBRoute': 'direct',
          'mod.toFilter': 'direct',
        },
        notes: {
          'mod.oscBAmt':
            'sets the distance between the two pitches. The cutoff, and so the pitch, jumps about three and a half semitones up or down from where the key put it: a fifth apart in all. More amount widens the leap.',
          'mod.oscBRoute': 'B goes onto the always-on bus.',
          'mod.toFilter': 'the cutoff listens to the DIRECT bus.',
        },
        listen:
          'hold one key for half a minute. Some tones are high, some are low, and some step from one pitch to the other as they fade. B runs at a speed unrelated to the LFO, so the pattern keeps shifting. Nudge Osc B FREQUENCY to change it.',
      },
    ],
    context: {
      'filter.res': 'At 10 the filter oscillates by itself. This is the only sound source.',
      'filter.cutoff': 'The tuning knob for the tones.',
      'filter.kbd':
        'At 10 the cutoff follows the keys exactly, so the key you hold sets the pitch the two tones sit around.',
      'mode.repeat': 'Lets the LFO fire the envelopes again and again while a key is held.',
      'lfo.rate': 'The gap between tones.',
      'oscB.freq':
        'In LO FREQ this is the speed of the high-low switch. Small changes give a different pattern.',
      'oscB.pw': 'The share of time spent on the high pitch. At 5 it is half and half.',
      'mod.oscBAmt': 'The distance between the two pitches. At 2.4 it is about a fifth.',
      'aenv.decay': 'How long each tone takes to fade.',
      'out.volume':
        'At 10 because the filter alone is quiet. Turn it back to 7 before you bring any oscillator up in the mixer.',
    },
    tweaks: [
      {
        id: 'oscB.freq',
        try: 'Move between −5 and −2',
        hear: 'The order of high and low tones changes. Near −2 Oscillator B flips more than once a second, so most tones step between the two pitches as they fade.',
      },
      {
        id: 'oscB.tri',
        try: 'Switch pulse off and triangle on',
        hear: 'The pitch no longer jumps. Each tone lands somewhere between the two pitches and slides a little as it fades.',
      },
      {
        id: 'mod.oscBAmt',
        try: 'Raise to 3.2',
        hear: 'The two pitches move apart to about an octave.',
      },
      {
        id: 'filter.env',
        try: 'Set to 1 with the filter ATTACK at 4 and SUSTAIN at 10',
        hear: 'Each tone bends upwards at the start, which turns it into a drop of water.',
      },
    ],
  },
  {
    id: 'quiet-bloom-arp',
    name: 'Quiet Arpeggio with Blooming Long Notes',
    ref: 'A muted broken-chord pattern whose long notes open up, close to New Order’s "Your Silent Face"',
    artist: 'New Order',
    tags: ['seq', 'ambient', 'gentle', 'soft', 'calm', '80s'],
    level: 2,
    blurb:
      'Soft, muted broken-chord pattern in which the long notes open up and the short ones stay dull.',
    how: 'A pulse wave with a quiet saw an octave below goes through a filter that is nearly closed. The filter envelope has a slow attack of about half a second. A short note in the pattern ends before the envelope has got far, so it stays dull. A long note gives the envelope time to reach its peak, so it opens into a clearer tone. Note length becomes the accent, with no change in loudness. The LFO at its slowest also moves the cutoff a little, so the pattern drifts between darker and clearer over twelve seconds.',
    bpm: 84,
    riff: [
      [0, 57, 0.95],
      [1, 60, 0.25],
      [1.5, 64, 0.25],
      [2, 69, 0.95],
      [3, 64, 0.25],
      [3.5, 60, 0.25],
      [4, 53, 0.95],
      [5, 57, 0.25],
      [5.5, 60, 0.25],
      [6, 65, 0.95],
      [7, 60, 0.25],
      [7.5, 57, 0.25],
    ],
    steps: [
      {
        title: 'Pulse wave over a quiet low saw',
        module: 'osc',
        why: 'A pulse wave with a quiet saw an octave below gives a soft, slightly hollow tone for a broken-chord pattern.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 4,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': 0.05,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 7,
          'mix.oscB': 4,
          'mix.noise': 0,
        },
        notes: {
          'oscA.pw':
            'a little narrower than a square, so slightly thinner and more nasal than a hollow square.',
          'oscB.octave': 'the main voice, in tune.',
          'oscB.saw':
            'an octave below A, adding warmth underneath. FREQUENCY +0.1 puts it slightly sharp, so the two move against each other a little.',
          'mix.noise': 'the pulse leads and the saw sits low in the mix.',
        },
        listen:
          'with the filter still open the tone is bright and buzzy for now. Mute OSC B to hear how much weight it adds.',
      },
      {
        title: 'Nearly closed filter',
        module: 'filter',
        why: 'The filter is nearly closed, so the resting tone is muted and dull.',
        set: {
          'filter.cutoff': 3.8,
          'filter.res': 2.5,
          'filter.kbd': 7,
        },
        notes: {
          'filter.cutoff':
            'low. Most of the edge is gone. This is the dull tone the short notes will keep.',
          'filter.res':
            'a little boost at the cutoff, so when the filter opens later it has some focus.',
          'filter.kbd':
            'the cutoff follows the keys most of the way, so the top notes of the pattern are not swallowed.',
        },
        listen:
          'a muffled, soft pattern. Play the riff and compare high and low notes: they sound similarly muted.',
      },
      {
        title: 'A filter envelope slower than the short notes',
        module: 'env',
        why: 'The filter envelope (ADSR: attack, decay, sustain, release) is slower than the short notes, so note length decides how bright a note gets.',
        set: {
          'filter.env': 5,
          'fenv.attack': 6.8,
          'fenv.decay': 6,
          'fenv.sustain': 4,
          'fenv.release': 5.5,
        },
        notes: {
          'filter.env': 'how far a long note opens.',
          'fenv.attack':
            'the filter takes about half a second to reach its peak. The short notes in the riff last about 180 ms and end long before; the long ones last about 680 ms and get there.',
          'fenv.sustain':
            'after the peak the filter eases back to a middle level while the note is held.',
          'fenv.release': 'how fast it closes after the key comes up.',
        },
        listen:
          'play the riff. The short notes barely open and the long ones bloom into a clearer tone. The accent comes from length, not from loudness.',
      },
      {
        title: 'Soft start, ringing tail',
        module: 'amp',
        why: 'The loudness envelope gives each note a soft start and a tail that rings under the next.',
        set: {
          'aenv.attack': 2.5,
          'aenv.decay': 6,
          'aenv.sustain': 8,
          'aenv.release': 6,
          'mode.retrig': true,
        },
        notes: {
          'aenv.attack': 'removes the click without making the notes late.',
          'aenv.sustain': 'a slight fall after the start to a steady held level.',
          'aenv.release': 'about 0.6 s of tail after each note, so notes ring into each other.',
          'mode.retrig':
            'RETRIG restarts both envelopes on every note, so each one blooms from the bottom even when notes overlap.',
        },
        listen:
          'the pattern gains a soft, joined feel. Switch Retrigger off and the overlapping notes stop blooming.',
      },
      {
        title: 'A very slow drift',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator, a slow modulation wave) makes the whole pattern drift between darker and clearer.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 0,
          'mod.lfoAmt': 2.5,
          'mod.lfoRoute': 'direct',
          'mod.toFilter': 'direct',
        },
        notes: {
          'lfo.rate': 'a smooth shape at its slowest, one cycle every twelve seconds.',
          'mod.lfoAmt':
            'moves the cutoff about a third of an octave each way. More and the drift becomes an obvious sweep.',
          'mod.toFilter': 'the LFO goes onto the always-on bus and the cutoff listens to it.',
        },
        listen:
          'loop the riff for half a minute. The whole pattern gets a little clearer and then a little darker again.',
      },
    ],
    context: {
      'fenv.attack':
        'Slower than the short notes and quicker than the long ones. This is what makes note length work as an accent.',
      'filter.env': 'How far a long note opens.',
      'filter.cutoff': 'The dull tone of the short notes.',
      'filter.kbd': 'Keeps the higher notes of the pattern from being duller than the low ones.',
      'aenv.release': 'The tail that lets each note ring under the next.',
      'mod.lfoAmt': 'How far the slow drift moves the cutoff, about a third of an octave each way.',
      'mode.retrig': 'Restarts both envelopes on every note, so each one blooms from the bottom.',
    },
    tweaks: [
      {
        id: 'fenv.attack',
        try: 'Compare 0 with 6.8, then try 8.5',
        hear: 'At 0 every note opens at once and the pattern is evenly bright. At 6.8 only the long notes open. At 8.5 even the long notes stay muted.',
      },
      {
        id: 'filter.env',
        try: 'Raise to 7',
        hear: 'The long notes open much further and stand out clearly from the rest.',
      },
      {
        id: 'mod.lfoAmt',
        try: 'Raise to 5',
        hear: 'The slow drift becomes a clear rise and fall in brightness over several bars.',
      },
      {
        id: 'oscA.pw',
        try: 'Turn down to 2',
        hear: 'A thinner, more nasal pattern, closer to a plucked string.',
      },
    ],
  },
  {
    id: 'two-speed-ensemble-strings',
    name: 'One-Oscillator Ensemble Strings',
    ref: 'One oscillator moved by two modulators into a slow string ensemble, as on Joy Division’s "Atmosphere"',
    artist: 'Joy Division',
    tags: ['strings', 'ambient', 'gentle', 'soft', 'post-punk', '80s'],
    level: 3,
    blurb:
      'Soft, slowly shifting string tone from a single oscillator, moved by two modulators at different speeds.',
    how: 'The strings on that record came from a string machine. Instruments of that kind get their ensemble sound from a chorus circuit driven by two LFOs at once, one slow and one fast. The Pro-1 can copy that idea with pulse width. Oscillator A has sawtooth and pulse switched on together. Oscillator B goes to LO FREQ as a slow second LFO, and both it and the main LFO are routed to the DIRECT bus. OSC A PW listens to that bus, so the pulse width gets a slow, wide movement with a faster, smaller one on top. The cost is that only one oscillator is left to make sound.',
    bpm: 66,
    riff: [
      [0, 69, 3.8],
      [4, 72, 1.9],
      [6, 71, 1.9],
      [8, 67, 3.8],
      [12, 64, 3.8],
    ],
    steps: [
      {
        title: 'Saw and pulse together on Oscillator A',
        module: 'osc',
        why: 'One oscillator is set up with two waveforms at once: a saw for a steady body and a pulse that will be moved later.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'mix.oscA': 8,
          'mix.oscB': 0,
          'mix.noise': 0,
        },
        notes: {
          'oscA.saw':
            'on the Pro-1 each shape has its own switch and they add together. The saw is not affected by pulse width, so it keeps the tone full when the pulse gets narrow.',
          'oscA.pw': 'the pulse starts as a square. This is the part that will move.',
          'oscA.sync': 'a plain, in-tune oscillator.',
          'mix.noise': 'only Oscillator A in the mixer.',
        },
        listen: 'a bright, static organ-like tone for now.',
      },
      {
        title: 'Slow movement from Oscillator B',
        module: 'osc',
        why: 'Oscillator B becomes a slow second LFO (low-frequency oscillator) and moves Oscillator A’s pulse width. Moving pulse width (PWM, pulse width modulation) gives a shifting, chorus-like tone.',
        set: {
          'oscB.lo': 'lo',
          'oscB.kbd': false,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '0',
          'oscB.freq': -2.9,
          'mod.oscBAmt': 5.5,
          'mod.oscBRoute': 'direct',
          'mod.toAPw': 'direct',
        },
        notes: {
          'oscB.pulse': 'B drops below hearing and ignores the keys. It makes no sound here.',
          'oscB.tri': 'the smoothest modulation shape.',
          'oscB.freq': 'in LO FREQ these set the speed, about 0.6 Hz.',
          'mod.oscBAmt': 'the depth of the slow movement, on the always-on bus.',
          'mod.toAPw':
            'A’s pulse width listens to that bus. It now swings slowly between about 36 % and 64 %.',
        },
        listen: 'hold a note. The tone slowly thickens and thins, like a string section moving.',
      },
      {
        title: 'Faster, smaller movement from the LFO',
        module: 'mod',
        why: 'The main LFO adds a faster, smaller movement on the same bus, as a string machine’s chorus uses a slow and a fast modulator together.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 7.1,
          'mod.lfoAmt': 2.5,
          'mod.lfoRoute': 'direct',
        },
        notes: {
          'lfo.rate': 'a smooth wave at about five cycles a second.',
          'mod.lfoAmt':
            'the depth of the fast movement. Keep it well below the slow one or it turns into a buzz.',
          'mod.lfoRoute':
            'it joins Oscillator B on the DIRECT bus, so OSC A PW gets both mixed together.',
        },
        listen:
          'alone this is a fine flutter; on top of the slow swing it breaks up the regular rise and fall. Set AMOUNT LFO to 0 and back to hear the ensemble collapse to a simple sweep.',
      },
      {
        title: 'Mellow filter',
        module: 'filter',
        why: 'The filter takes the fizz off the top and adds a slight brightening after each note starts.',
        set: {
          'filter.cutoff': 5.6,
          'filter.res': 0.5,
          'filter.kbd': 6,
          'filter.env': 1.5,
          'fenv.attack': 6.5,
          'fenv.decay': 6.5,
          'fenv.sustain': 7,
          'fenv.release': 6.5,
        },
        notes: {
          'filter.cutoff': 'mellow, a little under 1 kHz. Higher and the strings get harsh.',
          'filter.res': 'almost none, so no peak.',
          'filter.kbd':
            'higher notes open the filter more than halfway, so the top of a chord keeps its air.',
          'filter.env':
            'the filter envelope (ADSR: attack, decay, sustain, release) lifts the cutoff slightly on each note. ATTACK 380 ms makes it slow; DECAY 660 ms, SUSTAIN 7 and RELEASE 920 ms keep it smooth.',
        },
        listen: 'notes start slightly darker and brighten a little over the first half second.',
      },
      {
        title: 'Fade in, fade out',
        module: 'amp',
        why: 'The loudness envelope gives strings their fade in and fade out. This is what makes it strings and not an organ.',
        set: {
          'aenv.attack': 6,
          'aenv.decay': 6,
          'aenv.sustain': 9,
          'aenv.release': 6.5,
        },
        notes: {
          'aenv.attack': 'each note fades in over about a quarter of a second.',
          'aenv.sustain': 'a slight dip after the attack to a nearly full held level.',
          'aenv.release': 'nearly a second of fade after you let go, so chords join.',
        },
        listen: 'soft entries and tails. Set ATTACK to 0 to hear it turn back into an organ.',
      },
    ],
    context: {
      'oscA.saw':
        'On together with the pulse. It is not affected by pulse width, so it keeps the tone full when the pulse gets narrow.',
      'oscB.lo': 'Turns Oscillator B into a second LFO. It makes no sound here.',
      'oscB.freq': 'In LO FREQ this is the speed of the slow movement, about 0.6 Hz here.',
      'mod.oscBAmt': 'The depth of the slow movement.',
      'mod.lfoAmt':
        'The depth of the fast movement. Keep it well below the slow one or it turns into a buzz.',
      'lfo.rate': 'The speed of the fast movement, about 5.4 Hz here.',
      'mod.toAPw': 'Listens to the DIRECT bus, which carries both modulators mixed together.',
      'aenv.attack': 'The fade-in that makes this strings and not an organ.',
    },
    tweaks: [
      {
        id: 'mod.lfoAmt',
        try: 'Compare 0 with 2.5',
        hear: 'At 0 you hear one slow, regular sweep. At 2.5 the sweep is broken up and sounds more like several players.',
      },
      {
        id: 'mod.oscBAmt',
        try: 'Compare 0 with 5.5',
        hear: 'Without the slow movement the fast one is left alone: a thin, nervous flutter.',
      },
      {
        id: 'oscA.saw',
        try: 'Switch the saw off',
        hear: 'Only the moving pulse is left. The effect is stronger and the tone is thinner and more hollow.',
      },
      {
        id: 'oscB.freq',
        try: 'Move between −4 and −2',
        hear: 'The slow movement runs from one cycle every two and a half seconds to about one a second.',
      },
    ],
  },
  {
    id: 'tenor-sax-lead',
    name: 'Tenor Saxophone Line',
    ref: 'A reedy tenor-register solo voice with a resonant middle and a growl under the mod wheel',
    artist: 'Synthesized reed voice',
    tags: ['wind', 'lead', 'solo'],
    level: 3,
    blurb: 'Reedy tenor-register solo voice with a resonant middle and a growl on the mod wheel.',
    how: 'A saxophone is a reed and a cone, so the tone is a full harmonic spread with a strong peak in the middle of the range. Oscillator A supplies the sawtooth, Oscillator B a narrow pulse tuned a hair sharp against it, and a trace of noise sits in the body of the note. Resonance at 4.5 puts the peak in. The note shape is built to be blown rather than struck: a 22 ms attack, sustain at full, and a release of about 90 ms so the line stops when you stop. Oscillator B is also wired to the filter through the WHEEL bus, so pushing the mod wheel part-way through a held note adds the rasp a player gets by growling into the horn. The mod wheel starts down and no pattern moves it, so you will not hear the growl until you push it.',
    bpm: 92,
    riff: [
      [0, 58, 1.6],
      [1.5, 60, 1.1],
      [2.5, 63, 1.7],
      [4, 65, 0.7],
      [4.75, 63, 0.85],
      [5.5, 60, 2.6],
    ],
    steps: [
      {
        title: 'Saw plus a narrow pulse',
        module: 'osc',
        why: 'Two oscillators build a reedy tone: a full saw with a thin pulse under it, tuned a hair apart so the pair beat slowly. That slow beating stops it sounding like one static oscillator.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 3.5,
          'oscB.octave': '2',
          'oscB.freq': 0.15,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscA.saw': 'every harmonic, the full spread a sax has.',
          'oscB.pw':
            'narrower than a square, so thin and nasal on its own. Nearer 5 it goes hollow and clarinet-like; nearer 2 it gets thin and buzzy.',
          'oscB.octave': 'the same register, both free-running.',
          'oscB.freq':
            'B a fraction of a semitone sharp. This is where the slow movement inside a held note comes from.',
          'oscB.lo': 'B is an ordinary oscillator following the keys.',
        },
        listen:
          'with the mixer still at its start point you hear mainly Oscillator A. The next step brings B in.',
      },
      {
        title: 'A little noise in the body',
        module: 'mixer',
        why: 'The mixer sets the balance of the two oscillators and puts a little air inside the note.',
        set: {
          'mix.oscA': 7.5,
          'mix.oscB': 6,
          'mix.noise': 1.5,
        },
        notes: {
          'mix.oscB': 'the saw leads and the pulse sits just under it, adding the nasal edge.',
          'mix.noise':
            'a quiet hiss inside the note, like breath through the reed. Past about 3 it starts to sound like a fault rather than air.',
        },
        listen:
          'turn NOISE/EXT to 0 and back. At 0 the tone is clean and synthetic; at 1.5 it has some air in it. Mute OSC B to hear the slow beating disappear.',
      },
      {
        title: 'Resonant peak in the middle',
        module: 'filter',
        why: 'The filter puts a resonant peak in the middle of the tone, the band a sax body rings at. Without it the sound is a plain filtered saw.',
        set: {
          'filter.cutoff': 5.2,
          'filter.res': 4.5,
          'filter.env': 2.5,
          'filter.kbd': 8,
        },
        notes: {
          'filter.cutoff': 'removes the fizz and places the peak in the mid range.',
          'filter.res':
            'a clear boost at the cutoff. That peak is what makes the sound read as a reed; at 0 it is a plain saw.',
          'filter.env':
            'how far the filter envelope lifts the cutoff at the start of each note (shaped in the next step).',
          'filter.kbd': 'moves the peak with the note, so the top of the line does not go dull.',
        },
        listen:
          'a honky, vocal middle to the tone. Sweep CUTOFF slowly and hear the peak move through the sound.',
      },
      {
        title: 'A small push at the front',
        module: 'env',
        why: 'The filter envelope (ADSR: attack, decay, sustain, release) gives each note a small push at the front, the sound of the reed starting to speak rather than a percussive click.',
        set: {
          'fenv.attack': 2,
          'fenv.decay': 5,
          'fenv.sustain': 5,
          'fenv.release': 4,
        },
        notes: {
          'fenv.attack': 'the lift arrives quickly but not instantly.',
          'fenv.sustain':
            'the filter eases back to a middle level while the note is held. With ENVELOPE AMOUNT at 2.5, the peak is about two octaves above the resting cutoff.',
          'fenv.release': 'the filter closes quickly after you let go.',
        },
        listen:
          'a slightly brighter start to each note that settles. Set ENVELOPE AMOUNT to 0 to hear the notes go flat and lifeless.',
      },
      {
        title: 'Blown, not struck',
        module: 'amp',
        why: 'The loudness envelope makes the note blown, not struck: it arrives a moment late, holds, and stops when you stop.',
        set: {
          'aenv.attack': 3,
          'aenv.decay': 5,
          'aenv.sustain': 10,
          'aenv.release': 4,
        },
        notes: {
          'aenv.attack':
            'about 22 ms, so the reed takes a moment to speak. At 0 the notes would click.',
          'aenv.sustain': 'full sustain, so a held note does not fade under your finger.',
          'aenv.release': 'about 90 ms, short, so the line stops when you stop playing.',
        },
        listen: 'play the riff. Notes start softly but promptly and end cleanly.',
      },
      {
        title: 'Slur the overlapping notes',
        module: 'glide',
        why: 'Glide makes the pitch slide between notes. Here it is short and only on the joined notes, like a player slurring.',
        set: {
          'glide.rate': 1.5,
          'glide.mode': 'auto',
          'mode.retrig': false,
        },
        notes: {
          'glide.rate':
            'a slide of about 70 ms, short enough to read as a joined note rather than a swoop.',
          'glide.mode':
            'AUTO slides only when you press a new key while still holding the last one (legato), so you choose which notes slur.',
          'mode.retrig':
            'with RETRIG off, a slurred note changes pitch without restarting the envelopes.',
        },
        listen:
          'in the riff the overlapping notes glide into each other with no new attack; the detached ones start fresh.',
      },
      {
        title: 'Growl on the mod wheel',
        module: 'mod',
        why: 'Oscillator B, already in the mixer, is also used as a modulator for the filter, but only on the mod wheel. At audio rate it shakes the cutoff hundreds of times a second, which you hear as a rasp rather than a wobble.',
        set: {
          'mod.oscBAmt': 6,
          'mod.oscBRoute': 'wheel',
          'mod.toFilter': 'wheel',
        },
        notes: {
          'mod.oscBAmt': 'the most growl the wheel can reach.',
          'mod.oscBRoute':
            'B goes onto the WHEEL bus, which is scaled by the mod wheel. With the wheel down nothing changes.',
          'mod.toFilter': 'the cutoff listens to the WHEEL bus (switch up).',
        },
        listen:
          'hold a long note and push the wheel halfway through. The note roughens into a growl, like a player growling into the horn.',
      },
    ],
    context: {
      'oscB.pw':
        'The narrow pulse. Nearer 5 the tone gets hollow and clarinet-like; nearer 2 it gets thin and buzzy.',
      'oscB.freq':
        'A fifth of a semitone sharp. This is where the slow movement inside a held note comes from.',
      'mix.noise':
        'The hiss inside the note. Past about 3 it starts to sound like a fault rather than air.',
      'filter.res': 'The peak that makes this a reed. At 0 the sound is a plain filtered saw.',
      'filter.kbd': 'Keeps the tone even from the bottom of the line to the top.',
      'aenv.attack': 'About 22 ms. The reed takes a moment to speak; at 0 the notes would click.',
      'aenv.sustain': 'At 10, so a held note does not fade under your finger.',
      'aenv.release': 'Short, so the line stops when you stop playing.',
      'glide.mode': 'AUTO, so only the overlapping notes in the riff slide.',
      'mode.retrig': 'Off, so a slurred note changes pitch without starting again.',
      'mod.oscBAmt':
        'The most growl the wheel can reach. Oscillator B is doing two jobs here: it is in the mixer and it is a modulator.',
      'mod.toFilter':
        'Up (WH) listens to the WHEEL bus, so the growl is only there while you push the wheel.',
    },
    tweaks: [
      {
        id: 'mod.oscBAmt',
        try: 'Set to 8, hold a low note and push the wheel slowly',
        hear: 'A clean note that tears into a rasp and back again, under your left hand.',
      },
      {
        id: 'filter.res',
        try: 'Compare 2 with 7',
        hear: 'At 2 the tone is flat and saw-like. At 7 the peak is so strong the note starts to honk.',
      },
      {
        id: 'mix.oscB',
        try: 'Turn down to 0',
        hear: 'The nasal edge goes and the voice drops back to a plain saw.',
      },
      {
        id: 'aenv.attack',
        try: 'Move between 1 and 4.5',
        hear: 'From a hard tongued start to a note that eases in over about 75 ms.',
      },
    ],
  },
  {
    id: 'open-trumpet-lead',
    name: 'Open Trumpet Line',
    ref: 'A bright trumpet line whose tone blooms open over the first tenth of a second',
    artist: 'Filter-contour brass',
    tags: ['wind', 'lead', 'solo'],
    level: 2,
    blurb:
      'Bright sawtooth solo voice whose tone blooms open over the first tenth of a second of every note.',
    how: 'The thing that marks a trumpet out is not its waveform but its front edge: the tone arrives a moment after the note and keeps brightening for about a tenth of a second as the lip settles. Two sawtooths, barely detuned, give the harmonic spread. The filter starts low and the filter envelope has a slow attack rather than an instant one, so the brightness grows in instead of snapping. KEYBOARD AMOUNT at 8.5 makes the high notes of the line brighter than the low ones, which is what a trumpet does as it climbs. Vibrato is on the mod wheel, because a player adds it late in a long note, not at the start.',
    bpm: 108,
    riff: [
      [0, 65, 1.1],
      [1, 67, 1.15],
      [2, 72, 1.7],
      [3.5, 70, 0.6],
      [4, 67, 2.1],
      [6, 72, 2.3],
    ],
    steps: [
      {
        title: 'Two sawtooths, barely apart',
        module: 'osc',
        why: 'Two sawtooths barely apart give a trumpet its full, bright harmonic spread. Osc A and B sawtooth only: every harmonic, the bright raw material a brass sound needs.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0.1,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscB.octave': 'the same register, both free.',
          'oscB.freq':
            'B about a seventh of a semitone sharp. At 0 the saws lock together and the tone goes flat and static; any more and it sounds like two instruments.',
          'oscB.lo': 'B plays as a normal oscillator.',
        },
        listen: 'B is still at 0 in the mixer, so this sounds like one bright saw for now.',
      },
      {
        title: 'One voice in front, one behind',
        module: 'mixer',
        why: 'The mixer puts one voice in front and one behind.',
        set: {
          'mix.oscA': 8,
          'mix.oscB': 5,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscA': 'carries the note.',
          'mix.oscB': 'thickens it. Keep B the quieter of the two or the detuning becomes obvious.',
          'mix.noise': 'no noise.',
        },
        listen:
          'a slightly wider, moving tone. Turn OSC B up to 8 to hear the detune become too obvious.',
      },
      {
        title: 'Start the filter low',
        module: 'filter',
        why: 'The filter starts each note far darker than it ends up. The envelope will do the rest.',
        set: {
          'filter.cutoff': 4.2,
          'filter.res': 2.5,
          'filter.env': 5,
          'filter.kbd': 8.5,
        },
        notes: {
          'filter.cutoff':
            'the dark starting point. Raise it and the bloom has less distance to travel, so the front edge gets weaker.',
          'filter.res': 'a little boost at the cutoff, which sharpens the moment the tone opens.',
          'filter.env': 'about four octaves of travel for the filter envelope.',
          'filter.kbd':
            'lifts the cutoff as the line rises, so the high notes are brighter than the low ones, as a trumpet is when it climbs.',
        },
        listen:
          'the envelope is still at its default, so notes open quickly and fall back. The next step slows the opening.',
      },
      {
        title: 'Bloom it open, do not snap it',
        module: 'env',
        why: 'The filter envelope (ADSR: attack, decay, sustain, release) is the whole sound here. A trumpet’s tone arrives a moment after the note and keeps brightening as the lip settles.',
        set: {
          'fenv.attack': 4.8,
          'fenv.decay': 6,
          'fenv.sustain': 5.5,
          'fenv.release': 4,
        },
        notes: {
          'fenv.attack':
            'the four octaves of travel are spread over about 100 ms instead of arriving at once. This separates a trumpet from a synth stab.',
          'fenv.sustain':
            'after the bloom, the tone eases back to how bright the note stays while held.',
          'fenv.release': 'the filter closes quickly when you let go.',
        },
        listen:
          'the first moment of a long note. The pitch is there before the brightness is. Set ATTACK to 0 and the bloom turns into a snap.',
      },
      {
        title: 'Blown volume shape',
        module: 'amp',
        why: 'The loudness envelope gives a blown shape: a quick but soft start, full level while held, and a clean stop.',
        set: {
          'aenv.attack': 2.5,
          'aenv.decay': 5,
          'aenv.sustain': 10,
          'aenv.release': 3.8,
        },
        notes: {
          'aenv.attack': 'fast enough to play lines, soft enough not to click.',
          'aenv.sustain': 'full sustain, so held notes keep their level.',
          'aenv.release': 'about 70 ms, so a line stops when the player stops.',
        },
        listen: 'clean gaps between detached notes in the riff.',
      },
      {
        title: 'Slur the joins',
        module: 'glide',
        why: 'Glide slurs the joins between notes, as a player does without re-tonguing.',
        set: {
          'glide.rate': 1.2,
          'glide.mode': 'auto',
          'mode.retrig': false,
        },
        notes: {
          'glide.rate': 'a slide of about 45 ms, a join rather than a swoop.',
          'glide.mode': 'AUTO slides only when a new key goes down while the last is still held.',
          'mode.retrig':
            'slurred notes do not restart the envelopes, so only detached notes get a fresh bloom.',
        },
        listen:
          'the overlapping notes in the riff join up; the separate ones each bloom open again.',
      },
      {
        title: 'Vibrato on the mod wheel',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator, a slow wave used to move other controls) adds vibrato, but only on the mod wheel, because a player adds it late in a long note.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 7.2,
          'mod.lfoAmt': 1.5,
          'mod.lfoRoute': 'wheel',
          'mod.toAFreq': 'wheel',
          'mod.toBFreq': 'wheel',
        },
        notes: {
          'lfo.rate': 'a smooth wave at a natural vibrato speed.',
          'mod.lfoAmt': 'the widest vibrato the wheel can reach, about half a semitone each way.',
          'mod.lfoRoute':
            'the LFO goes onto the WHEEL bus, so it arrives only as you push the wheel.',
          'mod.toBFreq':
            'both oscillators’ pitch listen to the WHEEL bus, so they move together and stay in tune with each other.',
        },
        listen: 'hold a long note, then push the wheel in the second half of it.',
      },
    ],
    context: {
      'oscB.freq':
        'A very small detune. At 0 the two saws lock together and the tone goes flat and static.',
      'filter.cutoff':
        'Where each note starts. Raise it and the bloom has less distance to travel, so the front edge gets weaker.',
      'filter.env': 'How far the tone opens: four octaves as set.',
      'fenv.attack':
        'The length of the bloom, about 100 ms. This is what separates a trumpet from a synth stab.',
      'fenv.sustain': 'How bright the note stays once the bloom has settled.',
      'filter.kbd': 'High, so the line gets brighter as it climbs, the way a trumpet does.',
      'aenv.sustain': 'At 10, so held notes keep their level.',
      'glide.rate': 'About 45 ms on the overlapping notes: a join, not a swoop.',
      'mod.lfoAmt': 'The widest vibrato the wheel can reach, about half a semitone each way.',
      'mod.lfoRoute': 'WHEEL, so the vibrato only arrives as you push the wheel.',
      'mod.toAFreq':
        'Connects the WHEEL bus to Oscillator A’s pitch. OSC B FREQ is set the same way so both oscillators move together.',
    },
    tweaks: [
      {
        id: 'fenv.attack',
        try: 'Compare 0, 4.8 and 6',
        hear: 'At 0 it is a hard synth stab. At 4.8 it blooms like a trumpet. At 6 the note has gone soft and horn-like.',
      },
      {
        id: 'filter.kbd',
        try: 'Drop to 3',
        hear: 'The top of the line goes dull while the bottom stays bright: the tone is no longer even across the range.',
      },
      {
        id: 'mod.lfoAmt',
        try: 'Raise to 3 and push the wheel fully',
        hear: 'The vibrato widens to over two semitones each way and starts to sound like a siren rather than a player.',
      },
      {
        id: 'filter.res',
        try: 'Raise to 5',
        hear: 'The bloom sharpens into a "wow" and the voice turns more electronic.',
      },
    ],
  },
  {
    id: 'hollow-clarinet',
    name: 'Hollow Clarinet',
    ref: 'A soft, hollow, almost still tone, like a clarinet high in its register',
    artist: 'Square-wave reed tone',
    tags: ['wind', 'lead', 'solo'],
    level: 1,
    blurb: 'Soft, hollow single-oscillator voice with almost no movement in the tone.',
    how: 'A clarinet is one tube closed at the reed end, and a tube like that produces mainly odd harmonics. A square wave does exactly the same thing, so this is one oscillator, pulse on at width 5, and nothing else in the mixer. The filter sits at about 900 Hz to take the fizz off the top, and ENVELOPE AMOUNT is almost at 0: a clarinet does not change tone much during a note, so nothing should sweep. What is left to get right is the note shape, and that is all in the 34 ms attack and the short release.',
    bpm: 84,
    riff: [
      [0, 62, 1.6],
      [1.5, 65, 0.85],
      [2.25, 67, 1.9],
      [4, 70, 0.6],
      [4.5, 69, 0.6],
      [5, 65, 1.1],
      [6, 62, 2.2],
    ],
    steps: [
      {
        title: 'One square wave',
        module: 'osc',
        why: 'A clarinet produces mainly odd harmonics, and so does a square wave. One square is the whole tone. Osc B all waveforms off: B stays out of the sound. LO FREQ NORMAL and KYBD on leave it in its normal state.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscA.pw':
            'at 5 the pulse is a true square, odd harmonics only, which is the hollow clarinet sound. Move it and that character goes.',
          'oscA.sync': 'a plain, in-tune oscillator.',
        },
        listen:
          'a hollow, woody tone that is still bright and buzzy at the top, because the filter is open.',
      },
      {
        title: 'Nothing else in the mixer',
        module: 'mixer',
        why: 'Nothing else goes into the mixer. A clarinet is one tube; a detuned partner would make it sound like two players.',
        set: {
          'mix.oscA': 7,
          'mix.oscB': 0,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscA': 'the only source.',
          'mix.noise': 'no second oscillator and no noise.',
        },
        listen: 'the same hollow tone, a little quieter than before.',
      },
      {
        title: 'Take the fizz off',
        module: 'filter',
        why: 'The filter takes the fizz off the top of the square.',
        set: {
          'filter.cutoff': 5.5,
          'filter.res': 1,
          'filter.kbd': 9,
        },
        notes: {
          'filter.cutoff': 'rounds off the top. Higher is reedier and more like an oboe.',
          'filter.res': 'barely any, so there is no peak to colour the tone.',
          'filter.kbd':
            'the cutoff follows the notes almost exactly, so the top of the line is the same hollow colour as the bottom.',
        },
        listen: 'a softer, woody tone. Play high and low: the colour stays even.',
      },
      {
        title: 'Almost no filter movement',
        module: 'env',
        why: 'The filter envelope (ADSR: attack, decay, sustain, release) is set to almost nothing, because a clarinet holds one colour through a note.',
        set: {
          'filter.env': 0.8,
          'fenv.attack': 2,
          'fenv.decay': 5,
          'fenv.sustain': 4,
          'fenv.release': 4,
        },
        notes: {
          'filter.env': 'a very small lift, just enough to hear the reed catch.',
          'fenv.decay':
            'a quick, small movement that settles to SUSTAIN 4, then closes over RELEASE 87 ms after you let go.',
        },
        listen:
          'turn ENVELOPE AMOUNT up to 4 and back. Any real sweep turns the clarinet into a synth lead.',
      },
      {
        title: 'The reed takes a moment',
        module: 'amp',
        why: 'The loudness envelope holds the whole character of the start of the note: soft, but not slow.',
        set: {
          'aenv.attack': 3.5,
          'aenv.decay': 5,
          'aenv.sustain': 10,
          'aenv.release': 4,
        },
        notes: {
          'aenv.attack': 'soft enough to hear the reed start, short enough to play a line with.',
          'aenv.sustain': 'full sustain, so the note holds while the key is down.',
          'aenv.release': 'about 90 ms, so the note stops soon after you let go.',
        },
        listen:
          'notes that swell in quickly rather than click. Try ATTACK at 0 to hear the click come back.',
      },
      {
        title: 'Slur, do not re-tongue',
        module: 'glide',
        why: 'Glide slurs overlapping notes, like a clarinettist changing notes without re-tonguing.',
        set: {
          'glide.rate': 1.4,
          'glide.mode': 'auto',
          'mode.retrig': false,
        },
        notes: {
          'glide.rate': 'a slide of about 60 ms between overlapping notes.',
          'glide.mode': 'slides only when you press a new key while still holding the last.',
          'mode.retrig': 'slurred notes keep going rather than starting again.',
        },
        listen: 'in the riff the fourth and fifth notes overlap. They join without a new attack.',
      },
      {
        title: 'A waver on the mod wheel',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator, a slow modulation wave) is put on the mod wheel and sent to the filter, so a long note wavers in colour without going out of tune.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 6.5,
          'mod.lfoAmt': 3.5,
          'mod.lfoRoute': 'wheel',
          'mod.toFilter': 'wheel',
        },
        notes: {
          'lfo.rate': 'a smooth, fairly slow waver.',
          'mod.lfoAmt':
            'at full wheel, the cutoff moves about six-tenths of an octave. Under 4 it stays a colour change rather than a tremolo.',
          'mod.lfoRoute': 'nothing happens until you push the mod wheel.',
          'mod.toFilter': 'the cutoff listens to the WHEEL bus.',
        },
        listen: 'hold a long note and push the wheel. The tone moves gently, the pitch stays put.',
      },
    ],
    context: {
      'oscA.pw':
        'At 5 this is a square wave: odd harmonics only, which is the clarinet. Move it and the odd-harmonic tone goes.',
      'mix.oscB': 'At 0 on purpose. One tube, one oscillator.',
      'filter.cutoff': 'Rounds off the top of the square. Higher is reedier and more like an oboe.',
      'filter.env': 'Almost at 0, because a clarinet holds one colour through a note.',
      'filter.kbd': 'At 9 the cutoff tracks the keyboard, so the tone is even across the range.',
      'aenv.attack':
        'About 34 ms: soft enough to hear the reed start, short enough to play a line with.',
      'aenv.sustain': 'At 10, so the note holds while the key is down.',
      'glide.mode': 'AUTO, so only the overlapping notes slide.',
      'mode.retrig': 'Off, so slurred notes keep going rather than starting again.',
      'mod.lfoAmt':
        'How far the wheel can move the cutoff: about six-tenths of an octave at the top of the swing. Under 4 it stays a colour change rather than a tremolo.',
    },
    tweaks: [
      {
        id: 'oscA.pw',
        try: 'Move slowly from 5 to 2.5',
        hear: 'The hollow clarinet thins out into a nasal, oboe-like tone as the even harmonics come back in.',
      },
      {
        id: 'filter.env',
        try: 'Raise to 4',
        hear: 'Each note now sweeps open. It is a usable synth lead, but it is no longer a clarinet.',
      },
      {
        id: 'aenv.attack',
        try: 'Compare 0 with 3.5 and 5',
        hear: 'At 0 it clicks like an organ. At 3.5 it speaks. At 5 it is too slow to play a fast line.',
      },
      {
        id: 'oscA.octave',
        try: 'Drop to 1',
        hear: 'The low, woody register of the instrument. The square wave gets darker and thicker.',
      },
    ],
  },
  {
    id: 'bassoon-reed-solo',
    name: 'Bassoon Reed Line',
    ref: 'A dark, buzzy double reed for slow lines in the octave below middle C, where a bassoon sings',
    artist: 'Narrow-pulse double reed',
    tags: ['wind', 'lead', 'solo'],
    level: 2,
    blurb: 'Dark, buzzy double-reed voice for slow lines in the octave below middle C.',
    how: 'A double reed makes a narrow, buzzy pulse rather than a smooth wave, so Oscillator A is a pulse at width 3 with a sawtooth from Oscillator B underneath for weight. The filter is low, at about 480 Hz, which is where the bassoon’s body sits, and a moderate resonance picks out that band. Every note has a soft front: a 40 ms volume attack and a filter that opens over about 50 ms, which is how long a big reed takes to get going. The mod wheel moves the pulse width, so a held note can be made to buzz harder part-way through. The mod wheel starts down and no pattern moves it, so you will not hear the width move until you push it.',
    bpm: 80,
    riff: [
      [0, 50, 1.6],
      [1.5, 53, 0.85],
      [2.25, 55, 1.9],
      [4, 57, 0.7],
      [4.6, 55, 0.65],
      [5.1, 52, 1.1],
      [6, 48, 2.4],
    ],
    steps: [
      {
        title: 'Narrow pulse over a saw',
        module: 'osc',
        why: 'A double reed makes a narrow, buzzy pulse, so the main voice is a thin pulse wave with a saw underneath for weight. Osc B FREQUENCY +0.1: B a touch sharp, so the two move against each other slightly.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 3,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0.12,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscA.pw':
            'thin and buzzy, like a reed being squeezed. Towards 5 it goes hollow and the reed character is lost.',
          'oscB.saw': 'supplies the body the pulse lacks.',
          'oscB.octave': 'the same register.',
          'oscB.lo': 'B is an ordinary oscillator.',
        },
        listen: 'B is still at 0 in the mixer, so for now you hear just the thin buzz.',
      },
      {
        title: 'Reed in front, body behind',
        module: 'mixer',
        why: 'The mixer puts the reed in front and the body behind it.',
        set: {
          'mix.oscA': 8,
          'mix.oscB': 4,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscA': 'the reed you hear.',
          'mix.oscB': 'fills out the bottom. At 0 the sound is a thin buzz with nothing behind it.',
          'mix.noise': 'no noise.',
        },
        listen: 'turn OSC B off and on. Without it the sound is all buzz and no instrument.',
      },
      {
        title: 'Low and resonant',
        module: 'filter',
        why: 'The filter is set low and resonant, which is where the bassoon’s body sits.',
        set: {
          'filter.cutoff': 4.6,
          'filter.res': 3,
          'filter.env': 3,
          'filter.kbd': 8,
        },
        notes: {
          'filter.cutoff':
            'lets the fundamental and low harmonics through. Above about 6 it stops sounding like a bassoon and starts sounding like an oboe.',
          'filter.res': 'picks out the band the instrument’s body rings at.',
          'filter.env':
            'about two and a half octaves of opening from the filter envelope on each note.',
          'filter.kbd': 'keeps the top of the line from going dull.',
        },
        listen: 'a dark, buzzy, slightly nasal tone.',
      },
      {
        title: 'A soft front on every note',
        module: 'env',
        why: 'The filter envelope (ADSR: attack, decay, sustain, release) gives every note a soft front. A big reed does not speak instantly.',
        set: {
          'fenv.attack': 4,
          'fenv.decay': 5.5,
          'fenv.sustain': 4.5,
          'fenv.release': 4,
        },
        notes: {
          'fenv.attack':
            'the opening is spread over about 50 ms. At 0 the buzz arrives with the note and the sound turns electronic.',
          'fenv.sustain': 'after the opening, the tone settles a little darker for the held part.',
          'fenv.release': 'closes quickly after the key comes up.',
        },
        listen: 'the buzz arriving just after the note does.',
      },
      {
        title: 'Blown volume shape',
        module: 'amp',
        why: 'The loudness envelope gives a blown shape, with the softest front of the woodwind voices because this is the biggest reed.',
        set: {
          'aenv.attack': 3.8,
          'aenv.decay': 5,
          'aenv.sustain': 10,
          'aenv.release': 4,
        },
        notes: {
          'aenv.attack': 'about 40 ms. The note swells in rather than clicking.',
          'aenv.sustain': 'full sustain, so held notes stay put.',
          'aenv.release': 'about 90 ms, a clean stop.',
        },
        listen:
          'soft note starts that still keep time. Compare ATTACK at 0 to hear how much more mechanical it becomes.',
      },
      {
        title: 'Slur the overlaps',
        module: 'glide',
        why: 'Glide slurs the overlapping notes, a little longer than the brighter voices because the line is slower.',
        set: {
          'glide.rate': 1.6,
          'glide.mode': 'auto',
          'mode.retrig': false,
        },
        notes: {
          'glide.rate': 'about an 80 ms slide.',
          'glide.mode': 'slides only when a new key goes down while the last is still held.',
          'mode.retrig': 'slurred notes do not start again.',
        },
        listen: 'the overlapping notes in the riff join smoothly with no new front.',
      },
      {
        title: 'Buzz on the mod wheel',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator, a slow modulation wave) is put on the mod wheel and sent to Oscillator A’s PW (pulse width), so the reed can buzz harder and softer.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 6.2,
          'mod.lfoAmt': 5,
          'mod.lfoRoute': 'wheel',
          'mod.toAPw': 'wheel',
        },
        notes: {
          'lfo.rate': 'a smooth, slow swing.',
          'mod.lfoAmt':
            'at full wheel the width swings from about 20 to about 42 per cent. Past about 7 the pulse gets so narrow at one end that the note thins out.',
          'mod.lfoRoute': 'nothing happens until you push the mod wheel.',
          'mod.toAPw':
            'A’s pulse width listens to the WHEEL bus, so the gesture is a change of colour, not of pitch.',
        },
        listen:
          'hold a note and push the wheel. The buzz thickens and thins about three times a second.',
      },
    ],
    context: {
      'oscA.pw':
        'At 3 the pulse is narrow and buzzy. Towards 5 it goes hollow and the reed character is lost.',
      'mix.oscB':
        'The saw that gives the note a body. At 0 the sound is a thin buzz with nothing behind it.',
      'filter.cutoff':
        'Low, which is what makes this dark. Above about 6 it stops sounding like a bassoon and starts sounding like an oboe.',
      'filter.res': 'Picks out the band the instrument’s body rings at.',
      'fenv.attack':
        'The soft front. At 0 the buzz arrives with the note and the sound turns electronic.',
      'aenv.attack':
        'About 40 ms. Slower than the brighter voices, because a big reed takes longer to speak.',
      'aenv.sustain': 'At 10, so held notes stay put.',
      'glide.rate': 'About 80 ms on the overlapping notes.',
      'mod.lfoAmt':
        'How far the wheel swings the pulse width: from about 20 to about 42 per cent as set. Past about 7 the pulse gets so narrow at one end of the swing that the note thins out.',
      'mod.toAPw':
        'Connects the WHEEL bus to Oscillator A’s pulse width, so the gesture is a change of colour, not of pitch.',
    },
    tweaks: [
      {
        id: 'oscA.pw',
        try: 'Move between 5 and 1.5',
        hear: 'From hollow, to the buzzy double reed, to a thin nasal whine.',
      },
      {
        id: 'filter.cutoff',
        try: 'Raise to 6',
        hear: 'The register lifts and the voice turns into a reedy oboe rather than a bassoon.',
      },
      {
        id: 'mod.lfoAmt',
        try: 'Set to 7, hold a long note and push the wheel halfway',
        hear: 'The buzz swings much harder, and at the narrow end of each swing the note thins right out.',
      },
      {
        id: 'fenv.attack',
        try: 'Drop to 1',
        hear: 'The buzz now arrives with the note instead of just after it, and the soft front is gone.',
      },
    ],
  },
  {
    id: 'breathy-flute',
    name: 'Flute with a Chiff',
    ref: 'A near-pure flute line with a short hiss of air on the start of every note',
    artist: 'Triangle wave with a noise chiff',
    tags: ['wind', 'lead', 'solo'],
    level: 2,
    blurb: 'Near-pure triangle voice with a short hiss of air at the start of every note.',
    how: 'A flute is close to a pure tone, so this is Oscillator B’s triangle on its own — the softest shape on the panel — with no second oscillator to thicken it. The character comes from the chiff: noise is left running in the mixer while the filter sits low enough to hide it, and a short, sharp filter envelope lets it through for about 85 ms at the start of each note. After that the filter closes again and only the tone is left. Vibrato is on the mod wheel, because a flute player starts a note straight and brings the vibrato in afterwards.',
    bpm: 96,
    riff: [
      [0, 72, 1.15],
      [1, 74, 1.15],
      [2, 77, 1.7],
      [3.5, 79, 0.6],
      [4, 76, 1.15],
      [5, 72, 1.15],
      [6, 74, 2.2],
    ],
    steps: [
      {
        title: 'One triangle',
        module: 'osc',
        why: 'A flute is close to a pure tone, so the voice is one triangle wave, the softest shape on the panel.',
        set: {
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'oscA.saw': false,
          'oscA.pulse': false,
          'oscA.sync': false,
        },
        notes: {
          'oscB.tri':
            'very few harmonics, as close to a pure tone as this panel gets. It is the whole tone.',
          'oscB.octave': 'an ordinary oscillator following the keys.',
          'oscA.sync': 'Oscillator A is silent.',
        },
        listen:
          'nothing yet. Oscillator B is still at 0 in the mixer, and A has no waveform on. The next step brings B up.',
      },
      {
        title: 'Triangle plus standing noise',
        module: 'mixer',
        why: 'The triangle goes into the mixer with standing noise alongside it. The noise will become the chiff.',
        set: {
          'mix.oscA': 0,
          'mix.oscB': 9,
          'mix.noise': 6,
        },
        notes: {
          'mix.oscB': 'the flute tone.',
          'mix.oscA': 'a second oscillator would thicken the tone and lose the purity.',
          'mix.noise':
            'white noise, the air. It runs all the time, and the filter envelope will decide how much of it you hear. Past about 8 it is there through the whole note.',
        },
        listen: 'with the filter open, a soft tone with a lot of hiss through every note.',
      },
      {
        title: 'Filter low enough to hide the noise',
        module: 'filter',
        why: 'The filter is set low enough to hide the noise, while the triangle passes almost untouched because it has so little above the fundamental.',
        set: {
          'filter.cutoff': 5.6,
          'filter.res': 1.5,
          'filter.kbd': 9,
        },
        notes: {
          'filter.cutoff':
            'most of the noise is cut. Raise it and the hiss is there through the whole note.',
          'filter.res': 'a slight boost at the cutoff.',
          'filter.kbd': 'lifts the cutoff with the line, so the top notes keep their chiff.',
        },
        listen: 'the hiss drops to a faint haze and the tone comes through clean.',
      },
      {
        title: 'Let the noise through for 85 ms',
        module: 'env',
        why: 'The filter envelope (ADSR: attack, decay, sustain, release) opens the filter for about 85 ms at the start of each note. That burst of noise is the chiff.',
        set: {
          'filter.env': 4,
          'fenv.attack': 2,
          'fenv.decay': 4.2,
          'fenv.sustain': 0.5,
          'fenv.release': 3,
        },
        notes: {
          'filter.env': 'opens the filter about three octaves. This sets how loud the chiff is.',
          'fenv.attack': 'gets there quickly.',
          'fenv.decay': 'shuts it again in about 85 ms, so the chiff is short.',
          'fenv.sustain': 'near 0, so the filter stays shut after that and the held note is clean.',
          'fenv.release': 'closes fast when you let go.',
        },
        listen: 'a short hiss on the front of each note, then a clean tone.',
      },
      {
        title: 'Blown volume shape',
        module: 'amp',
        why: 'The loudness envelope gives a blown shape, the quickest front of these woodwind voices because a flute speaks more readily than a reed.',
        set: {
          'aenv.attack': 2,
          'aenv.decay': 5,
          'aenv.sustain': 10,
          'aenv.release': 3.8,
        },
        notes: {
          'aenv.attack': 'a quick, soft start.',
          'aenv.sustain': 'held notes do not fade.',
          'aenv.release': 'about 70 ms, a clean stop.',
        },
        listen: 'notes that start promptly with the chiff on top.',
      },
      {
        title: 'Slur the overlaps',
        module: 'glide',
        why: 'Glide slurs overlapping notes, and those slurred notes get no new chiff. That is the difference between a tongued note and a slurred one.',
        set: {
          'glide.rate': 1.2,
          'glide.mode': 'auto',
          'mode.retrig': false,
        },
        notes: {
          'glide.rate': 'a slide of about 45 ms.',
          'glide.mode': 'slides only when a new key goes down while the last is still held.',
          'mode.retrig': 'slurred notes do not restart the envelopes, so no chiff.',
        },
        listen: 'detached notes in the riff each get a hiss; overlapping ones join without one.',
      },
      {
        title: 'Vibrato on the mod wheel',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator, a slow modulation wave) adds vibrato on the mod wheel, because a flute player starts a note straight and brings vibrato in afterwards.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 7,
          'mod.lfoAmt': 1.5,
          'mod.lfoRoute': 'wheel',
          'mod.toBFreq': 'wheel',
        },
        notes: {
          'lfo.rate': 'a smooth wave at about five cycles a second.',
          'mod.lfoAmt': 'the depth at full wheel, a gentle vibrato.',
          'mod.lfoRoute': 'nothing happens until you push the wheel.',
          'mod.toBFreq':
            'Oscillator B is the only thing you can hear, so it is the one that needs to move. OSC A FREQ would do nothing here.',
        },
        listen: 'start a long note with the wheel down and push it halfway through.',
      },
    ],
    context: {
      'oscB.tri': 'The whole tone. The triangle is the nearest thing to a pure note on this panel.',
      'mix.oscA': 'At 0. A second oscillator would thicken the tone and lose the purity.',
      'mix.noise':
        'The air. It runs all the time, and the filter envelope decides how much of it you hear. Past about 8 it is there through the whole note.',
      'filter.cutoff':
        'Low enough to hide the noise between chiffs. Raise it and the hiss is there through the whole note.',
      'filter.env': 'How loud the chiff is.',
      'fenv.decay': 'How long the chiff lasts: about 85 ms as set.',
      'fenv.sustain': 'Near 0, so the filter shuts again and the held note is clean.',
      'aenv.attack':
        'About 10 ms. A flute speaks more readily than a reed, so this is the quickest front of the five.',
      'aenv.sustain': 'At 10, so held notes do not fade.',
      'mod.toBFreq':
        'Connects the WHEEL bus to Oscillator B’s pitch. Oscillator A is silent here, so OSC A FREQ would do nothing.',
    },
    tweaks: [
      {
        id: 'mix.noise',
        try: 'Compare 0, 6 and 9',
        hear: 'At 0 there is no chiff at all and the notes just appear. At 9 the hiss is loud enough to hear right through the note.',
      },
      {
        id: 'fenv.decay',
        try: 'Raise to 5.5',
        hear: 'The chiff stretches from a tick into a long hiss at the front of each note.',
      },
      {
        id: 'mod.lfoAmt',
        try: 'Set to 2.5, hold the long note and push the wheel in its second half',
        hear: 'A straight note that opens into a wide, singer-like vibrato, the way a player shapes one.',
      },
      {
        id: 'oscB.octave',
        try: 'Drop to 1',
        hear: 'The low register of the instrument: much softer, and the chiff becomes the loudest part of the note.',
      },
    ],
  },
  {
    id: 'pw-slam-knock',
    name: 'Deep Pulse-Width Knock',
    ref: 'A deep struck knock with a hard front and almost no tail, for abstract low percussion',
    artist: 'Envelope to pulse width',
    tags: ['perc', 'abstract', 'texture'],
    level: 3,
    blurb: 'A low struck knock with a hard front and almost nothing left behind it.',
    how: 'Oscillator A’s pulse is left as a sliver about eight per cent wide, which on its own is a thin, quiet buzz. The Pro-1 can send the filter envelope to that pulse width, and at full amount a 20 ms envelope throws the sliver open to a square and shuts it again. So the note starts with a full, loud low body and has collapsed back to the buzz 20 ms later, and that step is the knock. The filter never moves: it sits low and still, and all the movement is in the shape of the wave.',
    bpm: 120,
    riff: [
      [0, 48, 0.15],
      [0.75, 46, 0.15],
      [1.5, 51, 0.15],
      [2, 48, 0.15],
      [2.75, 43, 0.15],
      [3.5, 48, 0.15],
    ],
    steps: [
      {
        title: 'A pulse with almost no width',
        module: 'osc',
        why: 'Oscillator A’s pulse is squeezed to a sliver, which on its own is a thin, quiet buzz. Oscillator A is the whole sound; B is not used. Osc B all waveforms off, NORMAL, KYBD on: B makes no sound and is not used as a modulator.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 0.5,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscA.pulse': 'saw off, so the pulse width alone decides the tone.',
          'oscA.pw':
            'a pulse about eight per cent wide. At 5 it would be a full, loud square; this near the end it almost disappears. This is the width the note falls back to after the knock.',
          'oscA.sync': 'low. With the riff’s keys the sound lands between 49 and 78 Hz.',
        },
        listen:
          'a thin, nasal low buzz. Nudge PULSE WIDTH towards 5 to hear the body it is missing, then put it back.',
      },
      {
        title: 'Oscillator A alone in the mixer',
        module: 'mixer',
        why: 'Only Oscillator A feeds the filter.',
        set: {
          'mix.oscA': 9,
          'mix.oscB': 0,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscA': 'the one source, well up.',
          'mix.noise': 'nothing else.',
        },
        listen:
          'a thin low buzz and nothing more. Held notes keep sounding for now, because the volume shape comes later.',
      },
      {
        title: 'Park the filter and leave it there',
        module: 'filter',
        why: 'The filter is parked low and left there, so anything you hear at the front of the note has to come from somewhere else.',
        set: {
          'filter.cutoff': 4.2,
          'filter.res': 2,
          'filter.env': 0,
          'filter.kbd': 2,
        },
        notes: {
          'filter.cutoff':
            'a fixed lid that sets the weight of the knock. Higher lets more of the buzz through; lower makes it a duller thud.',
          'filter.res': 'a slight boost at the cutoff.',
          'filter.env':
            'on purpose, so the filter envelope does not sweep the cutoff. Only the pulse width will shape the front.',
          'filter.kbd': 'very little tracking, so all the knocks keep the same weight.',
        },
        listen: 'the buzz gets darker and softer, still with no front edge.',
      },
      {
        title: 'Send the filter envelope to the pulse width',
        module: 'mod',
        why: 'The filter envelope (ADSR: attack, decay, sustain, release) is sent to the PW (pulse width) of Oscillator A instead of the cutoff. Each note throws the sliver open to a square and shuts it again. This is the whole trick.',
        set: {
          'mod.envAmt': 10,
          'mod.envRoute': 'direct',
          'mod.toAPw': 'direct',
          'fenv.attack': 0,
          'fenv.decay': 2.6,
          'fenv.sustain': 0,
          'fenv.release': 2.6,
        },
        notes: {
          'mod.envAmt': 'full amount, the size of the knock. At 0 the knock is gone.',
          'mod.toAPw':
            'the envelope goes onto the always-on bus, and A’s pulse width listens to it.',
          'fenv.sustain':
            'open at once and shut about 20 ms later. Longer decay gives the knock a short tuned body.',
          'fenv.release': 'short, to match.',
        },
        listen:
          'for that instant the note roughly doubles in level and gains its whole low body. A knock appears on the front, then the buzz.',
      },
      {
        title: 'Knock-shaped volume',
        module: 'amp',
        why: 'The loudness envelope makes the sound a knock with almost nothing behind it.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 4.6,
          'aenv.sustain': 0,
          'aenv.release': 4.2,
        },
        notes: {
          'aenv.attack': 'instant start, so the knock lands on the beat.',
          'aenv.sustain':
            'the body falls away by itself in about a tenth of a second, so short taps and long presses all come out the same length.',
          'aenv.release': 'finishes the note if you let go early.',
        },
        listen:
          'a hard, low struck knock. Sweep DECAY between 3 and 6 to hear it go from a click to a thud with a tail.',
      },
    ],
    context: {
      'mod.envAmt':
        'The size of the knock. At 0 it is gone and a thin, quiet buzz is all that is left.',
      'mod.toAPw':
        'Connects the DIRECT bus, carrying the filter envelope, to Oscillator A’s pulse width. This is the whole trick.',
      'fenv.decay':
        'The length of the knock, about 20 ms. Longer settings give it a short tuned body.',
      'oscA.pw':
        'The width the note falls back to. At 0.5 it is a sliver, so almost nothing is left after the knock.',
      'filter.cutoff': 'The weight of the knock. It does not move during the note.',
      'filter.env':
        'At 0 on purpose, so the only thing shaping the front of the note is the pulse width.',
      'oscA.octave': 'At 1. With the riff’s keys the sound lands between 49 and 78 Hz.',
      'aenv.decay': 'The length of the knock.',
    },
    tweaks: [
      {
        id: 'mod.envAmt',
        try: 'Move from 0 to 10 while the riff plays',
        hear: 'From a thin, quiet buzz to a full low knock, at about twice the level. Nothing else about the patch changes.',
      },
      {
        id: 'fenv.decay',
        try: 'Raise to 4',
        hear: 'The width stays open for about 70 ms, so the knock grows a short tuned body instead of stopping dead.',
      },
      {
        id: 'oscA.pw',
        try: 'Raise to 3',
        hear: 'The width no longer shuts down to nothing, so a low tuned tone rings on underneath the knock.',
      },
      {
        id: 'filter.cutoff',
        try: 'Open to 6',
        hear: 'The lid comes off, and the knock turns into a bright hollow tap with much less weight.',
      },
    ],
  },
  {
    id: 'sync-stab-block',
    name: 'Struck Sync Block',
    ref: 'A hard, hollow strike diving through its overtones, used as mid-range percussion',
    artist: 'Swept hard sync',
    tags: ['perc', 'abstract', 'texture'],
    level: 3,
    blurb: 'A hard, hollow strike whose tone dives through a set of overtones and stops.',
    how: 'With SYNC on, Oscillator A is restarted by every cycle of Oscillator B, so B holds the pitch and A’s FREQUENCY picks which overtone of that pitch you hear. The filter envelope is sent to A’s frequency, so each hit starts about fifteen semitones up the overtone series and falls back in 40 ms. Nothing sweeps the filter, so the whole character of the strike is that dive through the overtones.',
    bpm: 90,
    riff: [
      [0, 43, 0.15],
      [0.75, 43, 0.15],
      [1.5, 50, 0.15],
      [2.25, 38, 0.15],
      [3, 45, 0.15],
      [3.5, 43, 0.15],
      [3.75, 50, 0.15],
    ],
    steps: [
      {
        title: 'Oscillator B holds the pitch',
        module: 'osc',
        why: 'Oscillator B is set up to hold the pitch. It will be the master of the sync, so it sets the note you hear, but it stays out of the mixer.',
        set: {
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 9,
          'mix.oscB': 0,
          'mix.noise': 0,
        },
        notes: {
          'oscB.octave': 'a plain saw at the normal register.',
          'oscB.lo': 'B follows the keys, so the keys set the pitch of the strike.',
          'mix.oscB':
            'B is only the sync master; bringing it back into the mixer softens the effect.',
          'mix.noise': 'Oscillator A is the sound.',
        },
        listen: 'Oscillator A’s default saw for now. Nothing about B is audible yet.',
      },
      {
        title: 'Sync Oscillator A on top of it',
        module: 'osc',
        why: 'Sync (hard sync) forces Oscillator A to restart every time Oscillator B completes a cycle. B then sets the pitch, and A’s tuning picks which overtone of that pitch comes through. On the Pro-1 it is A that gets reset.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '3',
          'oscA.freq': 1.5,
          'oscA.sync': true,
        },
        notes: {
          'oscA.octave': 'a bright saw an octave up.',
          'oscA.freq':
            'with sync on this is a tone control, sitting about fourteen semitones above the note. Small moves change the colour of the hit, not its pitch.',
          'oscA.sync': 'without it A would be a free saw an octave and a bit above the note.',
        },
        listen:
          'a hard, nasal, slightly vocal tone at B’s pitch. Turn Osc A FREQUENCY slowly and hear the tone change while the pitch stays.',
      },
      {
        title: 'Throw the sync up and let it fall',
        module: 'mod',
        why: 'The filter envelope (ADSR: attack, decay, sustain, release) is sent to the synced oscillator’s pitch. Because A is synced the note does not move: the overtone being picked out moves instead, and that dive is the strike.',
        set: {
          'mod.envAmt': 8,
          'mod.envRoute': 'direct',
          'mod.toAFreq': 'direct',
          'fenv.attack': 0,
          'fenv.decay': 3.4,
          'fenv.sustain': 0,
          'fenv.release': 3.4,
        },
        notes: {
          'mod.envAmt':
            'about fifteen semitones of sweep on Oscillator A. Larger amounts give a harder, tearing edge.',
          'mod.toAFreq': 'the envelope goes on the always-on bus, and A’s pitch listens to it.',
          'fenv.sustain':
            'each hit starts high and falls back in about 40 ms. This speed is what separates a strike from a swoop.',
          'fenv.release': 'to match.',
        },
        listen:
          'a fast downward sweep of tone on every note. Sweep DECAY up to 6 to hear it turn into the familiar sync swoop.',
      },
      {
        title: 'A fixed, slightly peaked filter',
        module: 'filter',
        why: 'The filter only takes the fizz off the top. Nothing sweeps it in this sound.',
        set: {
          'filter.cutoff': 5.5,
          'filter.res': 2.5,
          'filter.env': 0,
          'filter.kbd': 5,
        },
        notes: {
          'filter.cutoff': 'a fixed lid.',
          'filter.res': 'a slight peak at the cutoff.',
          'filter.env': 'the filter envelope stays off the filter; it is busy on Oscillator A.',
          'filter.kbd': 'higher notes open the lid halfway as they rise.',
        },
        listen: 'the strike loses its harsh top and sounds more hollow and block-like.',
      },
      {
        title: 'Strike-shaped volume',
        module: 'amp',
        why: 'The loudness envelope turns each note into a short strike.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 4.4,
          'aenv.sustain': 0,
          'aenv.release': 4.2,
          'out.volume': 9,
        },
        notes: {
          'aenv.attack': 'instant.',
          'aenv.sustain':
            'the sound falls away in about a tenth of a second even if the key is held.',
          'aenv.release': 'a touch longer than the decay, so a quick tap still gets its full fall.',
          'out.volume':
            'a synced saw carries less low end than a free one, so the output goes up to match the rest of the library. Turn it back to 7 before you move on.',
        },
        listen: 'a hard, hollow strike that dives through the overtones and stops.',
      },
    ],
    context: {
      'oscA.sync':
        'On. Without it Oscillator A is a free saw an octave and a bit above the note, and the envelope below turns into an ordinary pitch drop.',
      'oscA.freq':
        'The overtone the strike settles on. Small moves change the colour of the hit, not its pitch.',
      'mod.envAmt':
        'How far up the overtone series each hit starts. Large amounts give a harder, tearing edge.',
      'mod.toAFreq':
        'Connects the DIRECT bus, carrying the filter envelope, to the synced oscillator.',
      'fenv.decay':
        'The speed of the dive, about 40 ms. This is what separates a strike from a swoop.',
      'mix.oscB':
        'At 0. Oscillator B is only the sync master, and bringing it back softens the effect.',
      'filter.cutoff': 'A fixed lid. Nothing sweeps it in this sound.',
      'aenv.decay': 'The length of the strike.',
      'out.volume':
        'At 9 because a synced saw is quieter than a plain one. Turn it back to 7 before you move on.',
    },
    tweaks: [
      {
        id: 'oscA.sync',
        try: 'Switch SYNC off',
        hear: 'The strike collapses into a plain falling blip, because the envelope is now bending a free oscillator’s pitch instead of its sync tone.',
      },
      {
        id: 'oscA.freq',
        try: 'Move slowly from 0 to 5',
        hear: 'The pitch stays put and the hit walks up the overtone series, from hollow and woody to thin and reedy.',
      },
      {
        id: 'mod.envAmt',
        try: 'Compare 4 with 10',
        hear: 'A small sweep is a soft knock. A large one tears across the overtones and sounds like metal.',
      },
      {
        id: 'fenv.decay',
        try: 'Lengthen to 5',
        hear: 'The dive takes 170 ms and the strike turns into a short falling whoop.',
      },
    ],
  },
  {
    id: 'feedback-scrape',
    name: 'Feedback Scrape',
    ref: 'A short, torn scrape that never settles on a pitch, the rough percussion of electronic studio music',
    artist: 'Mixer feedback loop',
    tags: ['perc', 'abstract', 'texture', 'patch'],
    level: 3,
    blurb: 'A short torn scrape with a rough grain that never settles into a pitch.',
    how: 'Two sawtooths are tuned three and a half semitones apart and run hotter than the filter input takes cleanly, so they already grind against each other. A cable then takes the MIXER output straight back into the EXT input, which adds the mixer to its own input. That loop sits ahead of the filter and the amplifier, so nothing holds it back: it drives the filter input far past its limit and turns the clash between the two saws into a torn, grainy scrape.',
    bpm: 105,
    riff: [
      [0, 55, 0.2],
      [0.5, 55, 0.15],
      [1.25, 60, 0.15],
      [1.75, 53, 0.2],
      [2.5, 55, 0.2],
      [3, 58, 0.15],
      [3.5, 55, 0.2],
      [3.75, 62, 0.15],
    ],
    steps: [
      {
        title: 'Two saws, deliberately out of tune',
        module: 'osc',
        why: 'Two saws are tuned to an interval nobody plays, so they clash and beat instead of blending. Osc A and B sawtooth only: two bright, buzzy waves.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '3',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '3',
          'oscB.freq': 2.5,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
        },
        notes: {
          'oscB.octave': 'high, where the clash is harsh.',
          'oscB.freq':
            'three and a half semitones above A. Far enough to clash and near enough to beat.',
          'oscA.sync': 'both free and following the keys.',
        },
        listen:
          'B is still at 0 in the mixer, so for now you hear one saw. The clash arrives in the next step.',
      },
      {
        title: 'Overload the filter input',
        module: 'mixer',
        why: 'Both oscillators go into the mixer hotter than the filter input takes cleanly. This is where the grain starts.',
        set: {
          'mix.oscA': 9,
          'mix.oscB': 8,
          'mix.noise': 0,
        },
        notes: {
          'mix.oscB':
            'high levels. The two add together and the tops of the waves are flattened before anything else happens.',
          'mix.noise': 'no noise yet. This knob gets a different job in the last step.',
        },
        listen:
          'a sour, beating clash with some roughness in it. Turn both down to 4 and the roughness goes, leaving two clean clashing saws.',
      },
      {
        title: 'Keep the filter open enough to hear the grain',
        module: 'filter',
        why: 'The filter stays open enough to let the grain through, since it sits well above the notes.',
        set: {
          'filter.cutoff': 6.2,
          'filter.res': 6,
          'filter.env': 0,
          'filter.kbd': 4,
        },
        notes: {
          'filter.cutoff': 'below about 5 the scrape is cut away and a dull stab is left.',
          'filter.res':
            'a clear peak at the cutoff for the loop to work against. It does less than it looks, because most of the grain comes from the overload.',
          'filter.env': 'no sweep.',
          'filter.kbd': 'higher keys scrape a little higher up.',
        },
        listen: 'a nasal, peaky clash.',
      },
      {
        title: 'Short, hard volume shape',
        module: 'amp',
        why: 'The loudness envelope makes each scrape one short burst.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 3.6,
          'aenv.sustain': 0,
          'aenv.release': 3.6,
        },
        notes: {
          'aenv.attack': 'instant.',
          'aenv.sustain':
            'the sound is gone in about a twentieth of a second. This is the length of the scrape.',
          'aenv.release': 'to match.',
        },
        listen: 'short, sharp bursts rather than held notes.',
      },
      {
        title: 'Patch MIXER into EXT',
        module: 'patch',
        why: 'A cable feeds the mixer back into itself, ahead of the filter and amplifier, so nothing holds the loop back. MIXER to EXT: click MIXER, then EXT. MIXER sends the raw mix out; EXT is the external audio input. A cable in EXT switches the noise generator out.',
        set: {
          'mix.noise': 8,
          'out.volume': 6,
        },
        notes: {
          'mix.noise':
            'now sets how much of the mixer goes back into itself, not a noise level. At 0 the scrape is gone.',
          'out.volume':
            'down to make up for the extra level. Put it back to 7 when you take the cable out.',
        },
        cables: [['j.mixer', 'j.ext']],
        listen:
          'the level jumps, the overload deepens, and the clash breaks up into a torn, grainy scrape. Sweep NOISE/EXT from 0 to 8 to hear it build.',
      },
    ],
    context: {
      'mix.noise':
        'With the cable in EXT this is how much of the mixer goes back into itself, not a noise level. At 0 the scrape is gone and two quiet clashing saws are left.',
      'mix.oscA': 'High, to drive the filter input into overload before the loop even starts.',
      'mix.oscB': 'Also high. The grain comes from the two levels added together.',
      'oscB.freq':
        'The interval between the saws. Three and a half semitones is far enough to clash and near enough to beat.',
      'filter.res':
        'A peak at the cutoff for the loop to work against. It does less here than it looks, because most of the grain comes from the overload.',
      'filter.cutoff':
        'How much of the grain gets through. Below about 5 the scrape is cut away and a dull stab is left.',
      'filter.kbd': 'At 4, so higher keys scrape a little higher up.',
      'aenv.decay': 'The length of the scrape.',
      'out.volume':
        'Down to 6 because the loop adds a lot of level. Put it back to 7 when you take the cable out.',
    },
    tweaks: [
      {
        id: 'mix.noise',
        try: 'Move between 0 and 9 while the riff plays',
        hear: 'At 0 it is a quiet, dry clashing stab. Towards 9 the loop takes over and the hit turns louder, rougher and unsteady.',
      },
      {
        id: 'filter.cutoff',
        try: 'Sweep between 5 and 7.5',
        hear: 'At 5 the grain is cut away and a quiet dull stab is left. At 7.5 the scrape is bright and tearing.',
      },
      {
        id: 'oscB.freq',
        try: 'Set to 0, then back to 2.5',
        hear: 'In tune the two saws lock together and the hit drops to a plain low stab. Out of tune the scrape comes back.',
      },
      {
        id: 'aenv.decay',
        try: 'Lengthen to 5',
        hear: 'The scrape lasts about 170 ms, which gives it time to settle into a ringing buzz.',
      },
    ],
  },
  {
    id: 'pwm-rattle',
    name: 'Hollow Audio-Rate Rattle',
    ref: 'A dry, hollow rattle with a buzz that does not belong to the note, for abstract upper-mid percussion',
    artist: 'Audio-rate pulse-width modulation',
    tags: ['perc', 'abstract', 'texture'],
    level: 3,
    blurb: 'A dry, hollow rattle with a buzzing edge that does not belong to the note.',
    how: 'Oscillator B is taken off the keyboard, kept out of the mixer, and sent to Oscillator A’s pulse width through the modulation matrix. At about 310 Hz that is far too fast to hear as the usual pulse-width sweep: it chops the width hundreds of times a second and puts a dense set of extra tones around the note that do not line up with it. Short envelopes make it a hit, and because Oscillator B stays at one pitch every key gives a different rattle.',
    bpm: 135,
    riff: [
      [0, 72, 0.12],
      [0.5, 79, 0.12],
      [1.25, 72, 0.12],
      [1.75, 67, 0.12],
      [2.25, 74, 0.12],
      [3, 72, 0.12],
      [3.5, 79, 0.12],
      [3.75, 74, 0.12],
    ],
    steps: [
      {
        title: 'A square wave up high',
        module: 'osc',
        why: 'A square wave up high is the raw tone that will be chopped into a rattle.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '3',
          'oscA.freq': 0,
          'oscA.sync': false,
        },
        notes: {
          'oscA.pw': 'a square, hollow and plain.',
          'oscA.freq': 'high, around 1 kHz.',
          'oscA.sync': 'A runs free.',
        },
        listen: 'a plain hollow tone. The next steps set up what will chop it.',
      },
      {
        title: 'Oscillator B fixed, and silent',
        module: 'osc',
        why: 'Oscillator B is fixed at one pitch and kept silent. It is a modulator, not a sound.',
        set: {
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 2,
          'oscB.lo': 'normal',
          'oscB.kbd': false,
          'mix.oscA': 9,
          'mix.oscB': 0,
          'mix.noise': 0,
        },
        notes: {
          'oscB.tri': 'the smoothest shape, which keeps the rattle from turning into a buzz-saw.',
          'oscB.freq':
            'about 310 Hz. Treat FREQUENCY as a tone control: small moves rearrange which extra tones appear.',
          'oscB.kbd':
            'B stays at about 310 Hz whatever you play, so every key gives a different rattle.',
          'mix.noise': 'only A is heard.',
        },
        listen: 'no change yet. B is running but not heard or connected.',
      },
      {
        title: 'Send Oscillator B to the pulse width',
        module: 'mod',
        why: 'Oscillator B moves Oscillator A’s pulse width 310 times a second. PWM (pulse width modulation) is normally a slow sweep; at this speed it puts a dense set of extra tones around the note that do not line up with it.',
        set: {
          'mod.oscBAmt': 8,
          'mod.oscBRoute': 'direct',
          'mod.toAPw': 'direct',
        },
        notes: {
          'mod.oscBAmt':
            'the width is swung across more than half its range. At 0 the rattle is gone; at 10 it is almost noise.',
          'mod.oscBRoute': 'B goes on the always-on bus and A’s pulse width listens to it.',
        },
        listen:
          'the clean square turns into a dry buzzing rattle. Play up the keyboard: each key sounds like a different object.',
      },
      {
        title: 'A lid above the note, and a tick',
        module: 'filter',
        why: 'The filter puts a lid above the note and a tick on the front.',
        set: {
          'filter.cutoff': 8.2,
          'filter.res': 4,
          'filter.env': 2,
          'filter.kbd': 3,
          'fenv.attack': 0,
          'fenv.decay': 3,
          'fenv.sustain': 0,
          'fenv.release': 3,
        },
        notes: {
          'filter.cutoff':
            'takes the fizz off the top without dulling the rattle. Lower settings give a duller knock.',
          'filter.res': 'a moderate peak at the cutoff.',
          'filter.kbd': 'little tracking.',
          'fenv.decay':
            'the filter envelope (ADSR: attack, decay, sustain, release) opens the filter briefly, with a 2 ms attack, no sustain and a 34 ms release, for a harder tick on the front. Larger amounts turn every hit into a sweep and bury the rattle.',
        },
        listen: 'a slightly sharper front edge on each note.',
      },
      {
        title: 'Rattle-shaped volume',
        module: 'amp',
        why: 'The loudness envelope turns the rattle into a dry hit.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 4,
          'aenv.sustain': 0,
          'aenv.release': 4,
        },
        notes: {
          'aenv.attack': 'instant.',
          'aenv.sustain': 'about 70 ms and gone. This is the length of the rattle.',
          'aenv.release': 'about the same, so the hits stay separate at the riff’s tempo.',
        },
        listen: 'short, dry, hollow rattles with a buzzing edge that does not belong to the note.',
      },
    ],
    context: {
      'mod.oscBAmt':
        'How far the width is swung. At 0 the rattle is gone and a plain hollow tap is left; at 10 it is almost noise.',
      'mod.toAPw': 'Connects the DIRECT bus, carrying Oscillator B, to Oscillator A’s pulse width.',
      'oscB.kbd':
        'Off, so the modulator stays at one pitch and every key gives a different rattle.',
      'oscB.freq':
        'Tunes the modulator. Treat it as a tone control: small moves rearrange which extra tones appear.',
      'oscB.tri':
        'The triangle is the smoothest modulator shape and keeps the rattle from turning into a buzz-saw.',
      'mix.oscB': 'At 0. Oscillator B is only heard through what it does to the pulse width.',
      'filter.cutoff':
        'How much of the extra buzz gets through. Lower settings give a duller knock.',
      'filter.env':
        'Small, for a tick on the front. Larger amounts turn every hit into a sweep and bury the rattle.',
      'aenv.decay': 'The length of the rattle.',
    },
    tweaks: [
      {
        id: 'mod.oscBAmt',
        try: 'Move slowly from 0 to 10',
        hear: 'From a hollow tap, through a dry rattle, to a burst of buzzing noise.',
      },
      {
        id: 'oscB.freq',
        try: 'Sweep from −5 to 5 while tapping one key',
        hear: 'The extra tones rearrange at every position. Most are sour, and a few line up and sound almost like a bell.',
      },
      {
        id: 'oscB.kbd',
        try: 'Switch KYBD on',
        hear: 'The modulator follows the keys, so every note rattles the same way and the sound becomes playable.',
      },
      {
        id: 'oscA.pw',
        try: 'Set to 2',
        hear: 'The width now starts near one edge, so the modulation pushes it right off and the rattle gains a stuttering, gated edge.',
      },
    ],
  },
  {
    id: 'repeat-ratchet',
    name: 'Held-Key Ratchet',
    ref: 'A burst of hard, bright ticks that lasts as long as the key, as an abstract percussion figure',
    artist: 'REPEAT mode',
    tags: ['perc', 'abstract', 'texture'],
    level: 2,
    blurb: 'A burst of hard bright ticks, evenly spaced, that stops when you let go.',
    how: 'REPEAT re-fires both envelopes from the LFO for as long as a key is held, so one key press becomes a run of separate ticks at the LFO rate. Here the LFO is at about 15 Hz and both envelopes last around 25 ms, so each firing is a hard bright tick with silence after it. How long you hold the key decides how many ticks you get, and the riff holds different lengths so the bursts come out uneven.',
    bpm: 150,
    riff: [
      [0, 72, 0.75],
      [1.25, 79, 0.5],
      [2.25, 76, 1],
      [4, 72, 0.5],
      [5, 79, 0.75],
      [6.25, 76, 0.5],
    ],
    steps: [
      {
        title: 'One narrow pulse, up high',
        module: 'osc',
        why: 'One narrow pulse up high. A narrow pulse has plenty of high harmonics, which makes a tick read as hard rather than soft. Osc B all waveforms off: B is not used.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 1.5,
          'oscA.octave': '3',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 9,
          'mix.oscB': 0,
          'mix.noise': 0,
        },
        notes: {
          'oscA.pw': 'thin and nasal. At 5 the ticks would be rounder and more hollow.',
          'oscA.sync': 'high, so the riff’s keys put the ticks between about 1 and 1.6 kHz.',
          'mix.noise': 'only A in the mixer.',
        },
        listen: 'a thin, reedy held tone for now.',
      },
      {
        title: 'A bright peak',
        module: 'filter',
        why: 'The filter puts a bright peak where the ticks cut through.',
        set: {
          'filter.cutoff': 7.6,
          'filter.res': 6,
          'filter.env': 2.5,
          'filter.kbd': 4,
          'fenv.attack': 0,
          'fenv.decay': 2.6,
          'fenv.sustain': 0,
          'fenv.release': 2.6,
        },
        notes: {
          'filter.cutoff': 'where the ticks sit. Lower makes them woody; higher makes them glassy.',
          'filter.res':
            'narrows each tick to a band, so it reads as a small hard object rather than a click.',
          'filter.kbd': 'some tracking.',
          'fenv.decay':
            'the filter envelope (ADSR: attack, decay, sustain, release) opens the filter for 20 ms to harden the front, with a 2 ms attack, no sustain and a 23 ms release.',
        },
        listen: 'a peaky, bright tone with a small click at the start.',
      },
      {
        title: 'Very short ticks',
        module: 'amp',
        why: 'The loudness envelope makes each note a very short tick.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 2.8,
          'aenv.sustain': 0,
          'aenv.release': 2.8,
        },
        notes: {
          'aenv.attack': 'instant.',
          'aenv.sustain':
            'about 25 ms, then silence. Longer settings run the ticks together into a buzz later.',
          'aenv.release': 'to match.',
        },
        listen: 'a held key now gives one short tick and then silence.',
      },
      {
        title: 'Let the LFO fire the ticks',
        module: 'mode',
        why: 'REPEAT lets the LFO (low-frequency oscillator, which also runs the clock here) re-fire both envelopes while a key is held.',
        set: {
          'mode.repeat': true,
          'mode.drone': false,
          'lfo.rate': 8.8,
        },
        notes: {
          'mode.repeat':
            'one key press becomes a run of separate ticks at the LFO rate. Without it there is one tick per key press.',
          'mode.drone': 'the gate is not held open, so REPEAT can fire it.',
          'lfo.rate':
            'the envelopes fire about every 68 ms. Lower gives a slower rattle you can count.',
        },
        listen:
          'bursts of hard, bright ticks. The LFO free-runs, so the first tick does not land with the key and no two bursts match. Hold longer for more ticks.',
      },
    ],
    context: {
      'mode.repeat':
        'The LFO re-fires both envelopes while a key is held. Without it this is one tick per key press and there is no ratchet.',
      'lfo.rate':
        'The spacing of the ticks: 8.8 is about 15 Hz. Lower settings give a slower rattle you can count.',
      'aenv.decay': 'The length of each tick. Longer settings run the ticks together into a buzz.',
      'aenv.sustain':
        'At 0, so there is silence between the ticks rather than a held tone under them.',
      'oscA.pw': 'Narrow, for a hard thin tick. At 5 the ticks are rounder and more hollow.',
      'filter.cutoff':
        'Where the ticks sit. Lower settings make them woody, higher ones make them glassy.',
      'filter.res':
        'Narrows each tick to a band, so it reads as a small hard object rather than a click.',
      'oscA.octave': 'At 3, so the riff’s keys put the ticks between about 1 and 1.6 kHz.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Move between 7 and 10',
        hear: 'From a slow rattle you can count to a fast trill that almost turns into a pitch.',
      },
      {
        id: 'aenv.decay',
        try: 'Raise to 4',
        hear: 'The ticks lengthen past the gap between them and the ratchet turns into a rough buzzing tone.',
      },
      {
        id: 'filter.cutoff',
        try: 'Lower to 6',
        hear: 'Woody and dull: more like a small wooden thing being knocked than a hard bright tick.',
      },
      {
        id: 'mode.repeat',
        try: 'Switch it off',
        hear: 'One tick per key press, so the riff becomes a sparse set of taps.',
      },
    ],
  },
  {
    id: 'reso-ping-air',
    name: 'Resonance-Spike Air Ping',
    ref: 'A very high, thin ping over a puff of air, right at the top of hearing, for top-end percussion',
    artist: 'Envelope into RESO CV',
    tags: ['perc', 'abstract', 'texture', 'patch'],
    level: 3,
    blurb: 'A very high, thin ping over a short puff of air, right at the top of hearing.',
    how: 'Noise goes into a filter set near 14 kHz, with the resonance well short of the point where the filter whistles on its own. On the panel that is a plain puff of air and nothing else. A cable then takes FILTER ENV into RESO CV, so each hit pushes the resonance past that point and drops it back 50 ms later, and you hear a thin ping on top of the puff. KEYBOARD AMOUNT stays at 0, because any tracking would push the cutoff out of hearing on the upper keys.',
    bpm: 135,
    riff: [
      [0, 72, 0.12],
      [0.5, 72, 0.12],
      [0.75, 72, 0.12],
      [1.5, 72, 0.12],
      [2.25, 72, 0.12],
      [2.75, 72, 0.12],
      [3, 72, 0.12],
      [3.75, 72, 0.12],
    ],
    steps: [
      {
        title: 'Noise only',
        module: 'mixer',
        why: 'Only noise goes into the filter. There are no oscillators anywhere in this sound.',
        set: {
          'mix.oscA': 0,
          'mix.oscB': 0,
          'mix.noise': 6,
        },
        notes: {
          'mix.oscB': 'both oscillators out.',
          'mix.noise':
            'white noise, a hiss with energy at all frequencies. It is the puff of air the ping will sit on, and the only thing feeding the filter.',
        },
        listen: 'a steady hiss while a key is held.',
      },
      {
        title: 'The filter right at the top',
        module: 'filter',
        why: 'The filter is set right at the top of hearing, with the resonance short of the point where the filter whistles by itself.',
        set: {
          'filter.cutoff': 9.5,
          'filter.res': 6,
          'filter.env': 0,
          'filter.kbd': 0,
        },
        notes: {
          'filter.cutoff':
            'only the very top of the noise gets through. Below about 8 it stops sounding like air.',
          'filter.res':
            'a strong peak at the cutoff, but not enough to whistle. At 10 it would whistle all the time.',
          'filter.env': 'the filter envelope does not move the cutoff.',
          'filter.kbd':
            'on purpose. Any tracking would push the cutoff above hearing on the upper keys and the sound would go.',
        },
        listen: 'a thin, airy hiss with no pitch in it.',
      },
      {
        title: 'A short spike shape',
        module: 'env',
        why: 'The filter envelope (ADSR: attack, decay, sustain, release) is shaped into a short spike, though for now it is driving nothing.',
        set: {
          'fenv.attack': 0,
          'fenv.decay': 3.6,
          'fenv.sustain': 0,
          'fenv.release': 3.6,
        },
        notes: {
          'fenv.attack': 'instant rise.',
          'fenv.sustain': 'falls to nothing in about 50 ms. This will be the length of the ping.',
          'fenv.release': 'to match.',
        },
        listen:
          'no change. With ENVELOPE AMOUNT at 0 the envelope has no job until the cable goes in.',
      },
      {
        title: 'Patch FILTER ENV into RESO CV',
        module: 'patch',
        why: 'A cable sends the filter envelope to the resonance, so each hit pushes the filter briefly past the point where it whistles. FILTER ENV to RESO CV: click FILTER ENV, then RESO CV. FILTER ENV sends the envelope out as a voltage; RESO CV (control voltage) adds to the RESONANCE knob. A full envelope adds a full turn of resonance.',
        cables: [['j.filterEnv', 'j.resoCv']],
        listen:
          'a thin ping appearing at the top of the puff on every note, gone again 50 ms later. Pull the cable and it goes.',
      },
      {
        title: 'Hit-shaped volume',
        module: 'amp',
        why: 'The loudness envelope makes the whole thing a short hit.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 3.2,
          'aenv.sustain': 0,
          'aenv.release': 3,
          'out.volume': 10,
        },
        notes: {
          'aenv.attack': 'instant.',
          'aenv.sustain': 'about 35 ms and gone. This is the length of the whole hit.',
          'aenv.release': 'to match.',
          'out.volume':
            'a band of noise this high up has very little energy, so the output goes up. Turn it back to 7 before you move on.',
        },
        listen: 'a very high, thin ping over a short puff of air.',
      },
    ],
    context: {
      'filter.res':
        'The resting resonance. It is short of the point where the filter whistles, so the panel on its own gives no ping; the cable is what carries it past. At 10 it whistles all the time and the hits stop standing out.',
      'filter.cutoff':
        'The pitch of the ping, about 14 kHz. Below about 8 it stops sounding like air.',
      'filter.kbd':
        'At 0 on purpose. Any tracking pushes the cutoff out of hearing on the upper keys.',
      'filter.env':
        'At 0. The filter envelope does nothing to the cutoff here; it only feeds the cable.',
      'fenv.decay': 'The length of the ping, about 50 ms.',
      'mix.noise': 'The puff of air the ping sits on, and the only thing feeding the filter.',
      'aenv.decay': 'The length of the whole hit.',
      'out.volume':
        'At 10 because there is very little energy this far up. Turn it back to 7 before you move on.',
    },
    tweaks: [
      {
        id: 'fenv.decay',
        try: 'Raise to 5',
        hear: 'The spike lasts about 170 ms and the ping becomes a short high whistle.',
      },
      {
        id: 'filter.cutoff',
        try: 'Lower to 8.5',
        hear: 'The ping drops to about 7 kHz and the hit sounds more like a small metal object than air.',
      },
      {
        id: 'mix.noise',
        try: 'Compare 3 with 10',
        hear: 'At 3 the ping is almost bare. At 10 there is a broad puff of air around it.',
      },
      {
        id: 'filter.kbd',
        try: 'Raise to 5 and play an octave up',
        hear: 'The cutoff tracks the keys, the ping thins out and then disappears above hearing. This is why it is left at 0.',
      },
    ],
  },
  {
    id: 'polymod-glass-bells',
    name: 'Poly-Mod Glass Bells',
    ref: 'Clear bells with slightly clashing overtones and a hum beneath, as the Prophet-5’s Poly-Mod made them',
    artist: 'Ambient bells',
    tags: ['keys', 'ambient', 'bells', 'fm'],
    level: 3,
    blurb:
      'Clear, ringing bells with a slightly clashing set of overtones and a low hum under each note.',
    how: 'A bell does not have overtones in a neat row like a string: some fall between the notes of the scale. Here Oscillator B is kept out of the mixer and sent to Oscillator A’s pitch through the modulation matrix, tuned a tritone above it. It moves A’s pitch hundreds of times a second, which adds new tones above and below the note that are not in the harmonic series. That is frequency modulation, done with an analogue oscillator, and it is the Prophet-5’s Poly-Mod trick that most monosynths cannot do. B follows the keyboard, so every key gives the same bell.',
    bpm: 66,
    riff: [
      [0, 76, 1.5],
      [2, 79, 1.5],
      [4, 74, 0.9],
      [5, 72, 2.8],
      [8, 67, 1.5],
      [10, 69, 1.5],
      [12, 72, 3.5],
    ],
    steps: [
      {
        title: 'A square wave to be modulated',
        module: 'osc',
        why: 'A square wave is the tone that will be modulated into a bell. It is the only thing in the mixer.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '2',
          'oscA.sync': false,
          'mix.oscA': 8,
          'mix.oscB': 0,
          'mix.noise': 0,
        },
        notes: {
          'oscA.pw': 'a square, hollow and plain.',
          'oscA.sync': 'the normal register, free-running.',
          'mix.noise': 'just A.',
        },
        listen: 'a plain, hollow held tone.',
      },
      {
        title: 'Oscillator B a tritone up, out of the mixer',
        module: 'osc',
        why: 'Oscillator B is tuned a tritone above A and kept out of the mixer. You will not hear it, only what it does to Oscillator A.',
        set: {
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 4.29,
          'oscB.kbd': true,
          'oscB.lo': 'normal',
        },
        notes: {
          'oscB.tri': 'the smoothest shape, so the modulation is clean.',
          'oscB.freq':
            'six semitones up, a tritone. This interval decides which overtones appear; a tritone gives a bell, other settings give other metals.',
          'oscB.kbd':
            'B moves with the keys, so the interval is the same on every key and every note is the same bell.',
        },
        listen: 'no change yet. B is at 0 in the mixer.',
      },
      {
        title: 'Send B to A’s pitch',
        module: 'mod',
        why: 'Oscillator B moves Oscillator A’s pitch hundreds of times a second. That is FM (frequency modulation), done with analogue parts; Sequential called it Poly-Mod on the Prophet-5. It adds tones above and below the note that fall between the notes of the scale, as a bell’s overtones do.',
        set: {
          'mod.oscBAmt': 6,
          'mod.oscBRoute': 'direct',
          'mod.toAFreq': 'direct',
          'oscA.freq': -0.46,
        },
        notes: {
          'mod.oscBAmt':
            'how clangy the bell is. Lower is purer and more like glass; higher adds more clashing tones.',
          'mod.toAFreq': 'B on the always-on bus, and A’s pitch listens to it.',
          'oscA.freq':
            'the modulation pulls A about two-thirds of a semitone sharp, so this brings it back in tune. If you change AMOUNT OSC B, retune here.',
        },
        listen: 'the plain square turns into a clangy, bell-like tone.',
      },
      {
        title: 'A long, struck fade',
        module: 'amp',
        why: 'The filter and both envelopes turn the held tone into a struck bell that rings out.',
        set: {
          'filter.cutoff': 5.5,
          'filter.res': 0,
          'filter.kbd': 8,
          'filter.env': 3.5,
          'fenv.attack': 0,
          'fenv.decay': 7,
          'fenv.sustain': 0,
          'fenv.release': 7,
          'aenv.attack': 0,
          'aenv.decay': 8.8,
          'aenv.sustain': 0,
          'aenv.release': 8.5,
          'mode.retrig': true,
        },
        notes: {
          'filter.cutoff':
            'with RESONANCE 0 and KEYBOARD AMOUNT 8. Lower for a soft, distant bell; higher for a hard, bright one.',
          'filter.env':
            'with SUSTAIN 0, the filter envelope (ADSR: attack, decay, sustain, release) makes the first moment of each strike a little brighter, then settles.',
          'aenv.release':
            'with a 2 ms attack and no sustain, an instant strike and a five-second fade. Each bell rings out on its own, even after you let go.',
          'mode.retrig': 'every key press gives a fresh strike.',
        },
        listen: 'bright strikes that mellow and ring for several seconds.',
      },
    ],
    context: {
      'mod.oscBAmt':
        'In this sound: how clangy the bell is. Lower is purer and more like a glass; higher adds more clashing tones and pulls the pitch further sharp.',
      'oscB.freq':
        'In this sound: the interval between the two oscillators, which decides which overtones appear. A tritone gives a bell; other settings give other metals.',
      'oscB.kbd':
        'In this sound: on, so the interval stays the same on every key and every note is the same bell.',
      'mix.oscB': 'In this sound: at 0. Oscillator B is only a modulator here.',
      'oscA.freq':
        'In this sound: corrects the sharpening that the modulation causes. If you change AMOUNT OSC B, retune here.',
      'aenv.decay': 'In this sound: how long each bell rings.',
      'filter.cutoff':
        'In this sound: lower for a soft, distant bell; higher for a hard, bright one.',
    },
    tweaks: [
      {
        id: 'mod.oscBAmt',
        try: 'Move between 4 and 7',
        hear: 'From a nearly pure tone to a heavy, clashing bell. Retune with Oscillator A’s FREQUENCY as you go.',
      },
      {
        id: 'oscB.freq',
        try: 'Turn to 2.9 (four semitones up)',
        hear: 'A different set of overtones: a brighter, more gong-like bell.',
      },
      {
        id: 'oscB.kbd',
        try: 'Switch KYBD off',
        hear: 'B stays at one pitch, so every key gives a different metal. Good for effects, not for tunes.',
      },
    ],
  },
  {
    id: 'polymod-electric-piano',
    name: 'Poly-Mod Electric Piano',
    ref: 'A warm electric piano with a soft bark and a slow shimmer, close to a 1980s FM electric piano',
    artist: '1980s soul ballads',
    tags: ['keys', 'soul', '80s', 'fm'],
    level: 3,
    blurb:
      'A warm electric piano with a soft bark at the start of each note and a gentle, slow shimmer as it fades.',
    how: 'The bark of an electric piano comes from overtones that are strong for a moment and then die away. Oscillator B is tuned to the same note as Oscillator A and sent to A’s pitch through the modulation matrix, which is frequency modulation at a one-to-one ratio: it thickens A’s square wave with extra harmonics. The filter envelope lets those harmonics through at the start of each note and then closes, so the bark fades and a round tone is left. Oscillator B is also turned up a little in the mixer, so it is a modulator and a voice at the same time.',
    bpm: 84,
    riff: [
      [0, 60, 0.9],
      [1, 64, 0.9],
      [2, 67, 1.4],
      [3.5, 69, 0.4],
      [4, 67, 1.9],
      [6, 64, 0.9],
      [7, 62, 0.9],
    ],
    steps: [
      {
        title: 'A square wave and a triangle at the same pitch',
        module: 'osc',
        why: 'A square and a triangle at the same pitch are the raw material for the piano. Oscillator B will soon be a modulator as well as a quiet voice.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '2',
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0,
          'oscB.kbd': true,
          'oscB.lo': 'normal',
          'mix.oscA': 7,
          'mix.oscB': 2.5,
          'mix.noise': 0,
        },
        notes: {
          'oscA.pw': 'a square, hollow and fairly soft.',
          'oscB.octave': 'the normal register, free-running.',
          'oscB.tri': 'the same note as A, a round, pure tone.',
          'oscB.lo': 'B follows the keys, so it stays on A’s pitch everywhere.',
          'mix.noise': 'the square leads and the triangle sits softly under it.',
        },
        listen: 'a plain, hollow organ-like tone with a slightly rounder bottom.',
      },
      {
        title: 'B modulates A',
        module: 'mod',
        why: 'Oscillator B moves Oscillator A’s pitch at audio rate. That is FM (frequency modulation), which Sequential called Poly-Mod on the Prophet-5. At a one-to-one ratio it adds extra harmonics to A’s square.',
        set: {
          'mod.oscBAmt': 6,
          'mod.oscBRoute': 'direct',
          'mod.toAFreq': 'direct',
          'oscA.freq': -0.5,
        },
        notes: {
          'mod.oscBAmt':
            'how hard the bark is. At 0 you are left with a plain square and triangle.',
          'mod.toAFreq': 'B goes onto the always-on bus and A’s pitch listens to it.',
          'oscA.freq':
            'the modulation pulls A sharp, so this puts it back on the note. The small mismatch that is left makes the tone shimmer slowly as it fades.',
        },
        listen:
          'the square takes on a harder, reedier tone. Turn AMOUNT OSC B down and up to hear it.',
      },
      {
        title: 'Let the bark through, then close',
        module: 'filter',
        why: 'The filter lets the bark through at the start of each note and then closes, so a round tone is left.',
        set: {
          'filter.cutoff': 5,
          'filter.res': 0,
          'filter.kbd': 8,
          'filter.env': 4,
          'fenv.attack': 0,
          'fenv.decay': 6.4,
          'fenv.sustain': 0,
          'fenv.release': 6,
        },
        notes: {
          'filter.res': 'the resting tone is round, with the extra harmonics trimmed.',
          'filter.kbd': 'higher notes stay nearly as bright as low ones.',
          'filter.env':
            'how much of the bark gets through at the start. More is harder and more metallic.',
          'fenv.sustain':
            'with a 2 ms attack and 570 ms release, the filter envelope (ADSR: attack, decay, sustain, release) opens at once and closes over about 0.6 s. That is how long the bark lasts.',
        },
        listen: 'each note starts with the full reedy tone and settles to a round one.',
      },
      {
        title: 'A piano’s fade',
        module: 'amp',
        why: 'The loudness envelope gives the note a piano’s fade: struck, then dying away even while held.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 8.8,
          'aenv.sustain': 0,
          'aenv.release': 6,
          'mode.retrig': true,
        },
        notes: {
          'aenv.attack': 'instant.',
          'aenv.sustain':
            'a five-second fall to silence, so a held note dies away like a struck key.',
          'aenv.release': 'a short tail if you let go early.',
          'mode.retrig':
            'RETRIG restarts both envelopes on every key press, so every note gets its own bark.',
        },
        listen:
          'a bark on each note and a slow, gentle shimmer as it fades. Play chords one note at a time and let them ring.',
      },
    ],
    context: {
      'mod.oscBAmt':
        'In this sound: how hard the bark is. At 0 you are left with a plain square and triangle.',
      'mix.oscB':
        'In this sound: Oscillator B heard as a soft triangle under the square. It keeps modulating whatever this is set to.',
      'oscA.freq':
        'In this sound: corrects the sharpening the modulation causes. The small mismatch that is left makes the tone shimmer slowly as it fades.',
      'filter.env': 'In this sound: how much of the bark gets through at the start of each note.',
      'fenv.decay': 'In this sound: how long the bark lasts before the tone turns round.',
      'aenv.decay': 'In this sound: how long each note rings.',
    },
    tweaks: [
      {
        id: 'mod.oscBAmt',
        try: 'Compare 4 with 7',
        hear: 'From a soft, mellow piano to a hard, glassy one. Retune with Oscillator A’s FREQUENCY at 7.',
      },
      {
        id: 'oscB.octave',
        try: 'Set Oscillator B to OCTAVE 3',
        hear: 'The modulator an octave up gives a hollow, more bell-like piano.',
      },
      {
        id: 'filter.env',
        try: 'Raise to 6',
        hear: 'A brighter, more percussive attack, like a piano played harder.',
      },
    ],
  },
  {
    id: 'bowed-glass-pad',
    name: 'Bowed Glass Pad',
    ref: 'A slow, glassy swell with faint clashing overtones, like a glass harmonica or a bowed wine glass',
    artist: 'Bowed glass',
    tags: ['pad', 'ambient', 'fm'],
    level: 3,
    blurb:
      'A slow, glassy tone that swells in, with faint clashing overtones that bloom and settle.',
    how: 'A rubbed glass or a bowed metal bar gives a pure note with a few thin overtones that do not fit the harmonic series. Oscillator B, out of the mixer and tuned about two and three-quarter times higher than Oscillator A, modulates A’s pitch through the modulation matrix. That frequency modulation puts those out-of-series tones round the note. Slow attacks on both envelopes make it swell like a bowed sound, not a struck one, and the filter opens over about a second so the overtones arrive after the note.',
    bpm: 60,
    riff: [
      [0, 69, 3.8],
      [4, 72, 3.8],
      [8, 76, 3.8],
      [12, 74, 3.8],
    ],
    steps: [
      {
        title: 'A square wave on its own',
        module: 'osc',
        why: 'A square wave on its own is the tone that will be turned to glass.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '2',
          'oscA.sync': false,
          'mix.oscA': 6,
          'mix.oscB': 0,
          'mix.noise': 0,
        },
        notes: {
          'oscA.pw': 'a hollow square.',
          'oscA.sync': 'normal register, free.',
          'mix.noise': 'only A in the mixer. B will be a modulator only.',
        },
        listen: 'a plain, hollow held tone.',
      },
      {
        title: 'Oscillator B well above, between the harmonics',
        module: 'osc',
        why: 'Oscillator B goes well above A, at a pitch that falls between A’s harmonics.',
        set: {
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '3',
          'oscB.freq': 4,
          'oscB.kbd': true,
          'oscB.lo': 'normal',
        },
        notes: {
          'oscB.tri': 'the smoothest shape for a modulator.',
          'oscB.freq':
            'together these put B about 2.76 times A’s pitch. That ratio is not a whole number, which is what makes the overtones glassy rather than musical. Small moves change which glassy tones appear.',
          'oscB.lo': 'B follows the keys, so the ratio stays the same on every note.',
        },
        listen: 'no change yet. B is at 0 in the mixer and not connected.',
      },
      {
        title: 'B modulates A',
        module: 'mod',
        why: 'Oscillator B moves A’s pitch at audio rate. That is FM (frequency modulation) done with analogue parts, and it puts thin tones round the note that are not in the harmonic series, as a rubbed glass has.',
        set: {
          'mod.oscBAmt': 6,
          'mod.oscBRoute': 'direct',
          'mod.toAFreq': 'direct',
          'oscA.freq': -0.46,
        },
        notes: {
          'mod.oscBAmt': 'how many of the thin overtones are heard. Lower is a purer glass.',
          'mod.toAFreq': 'B on the always-on bus, and A’s pitch listens to it.',
          'oscA.freq':
            'about −0.46, which brings the note back in tune after the modulation pulls it sharp.',
        },
        listen: 'the square gains a cold, metallic, slightly clashing ring.',
      },
      {
        title: 'Swell in, bloom, settle',
        module: 'env',
        why: 'Slow envelopes make it swell like a bowed sound, not a struck one. ADSR is attack, decay, sustain, release.',
        set: {
          'filter.cutoff': 5.5,
          'filter.res': 0,
          'filter.kbd': 8,
          'filter.env': 2,
          'fenv.attack': 8,
          'fenv.decay': 8,
          'fenv.sustain': 5,
          'fenv.release': 8,
          'aenv.attack': 7.5,
          'aenv.decay': 8,
          'aenv.sustain': 10,
          'aenv.release': 8.5,
        },
        notes: {
          'aenv.sustain':
            'the volume fades in over nearly a second. At 0 it becomes a struck bell.',
          'aenv.release': 'each note hangs for about six seconds after you let go.',
          'filter.cutoff':
            'with RESONANCE 0 and KEYBOARD AMOUNT 8, a soft resting tone that stays even across the keys.',
          'aenv.attack':
            'with DECAY 2.5 s and SUSTAIN 5, the filter takes about 1.3 s to open, then falls back halfway. The overtones bloom after the note arrives.',
        },
        listen:
          'each note swells in, brightens, then settles. Let go and it rings for a long time.',
      },
    ],
    context: {
      'oscB.freq':
        'In this sound: with OCTAVE 3, sets the ratio between the two oscillators. Small moves change which glassy tones appear.',
      'mod.oscBAmt':
        'In this sound: how many of the thin overtones are heard. Lower is a purer glass.',
      'oscA.freq':
        'In this sound: brings the note back in tune after the modulation has pulled it sharp.',
      'fenv.attack': 'In this sound: how long the overtones take to bloom after the note starts.',
      'aenv.attack': 'In this sound: the swell. At 0 it becomes a struck bell.',
      'aenv.release': 'In this sound: how long each note hangs after you let go.',
    },
    tweaks: [
      {
        id: 'aenv.attack',
        try: 'Lower to 0',
        hear: 'The swell goes and the note is struck, like a bell or a vibraphone.',
      },
      {
        id: 'mod.oscBAmt',
        try: 'Lower to 4',
        hear: 'Only a faint shimmer is left above a nearly pure tone.',
      },
      {
        id: 'oscB.freq',
        try: 'Move slowly between 3 and 5 while holding a note',
        hear: 'The glassy tones slide and cross each other as the ratio changes.',
      },
    ],
  },
  {
    id: 'key-tracked-pwm-strings',
    name: 'Strings with Key-Tracked Shimmer',
    ref: 'Soft, moving strings whose shimmer quickens up the keyboard, as in a 1970s string-machine ensemble',
    artist: '1970s string machines',
    tags: ['strings', 'ambient', '70s'],
    level: 3,
    blurb:
      'Soft, slowly moving strings whose shimmer is slow on low notes and quicker on high ones.',
    how: 'Normally the LFO moves pulse width, and it moves at the same speed on every note. Here Oscillator B does the job instead. B is sent to Oscillator A’s pulse width through the modulation matrix, tuned eight cents away from A. Because B runs at nearly the same pitch as A, the width moves at the difference between the two: about once a second on A3 and twice a second an octave up, just as the beating in a real string section speeds up with pitch. B is also quiet in the mixer, adding a detuned voice. Slow attacks on both envelopes make it strings.',
    bpm: 72,
    riff: [
      [0, 57, 1.9],
      [2, 60, 1.9],
      [4, 64, 2.9],
      [7, 62, 0.9],
      [8, 60, 3.8],
    ],
    steps: [
      {
        title: 'Saw and pulse on Oscillator A',
        module: 'osc',
        why: 'Oscillator A gets both of its shapes at once. The saw gives the string buzz; the pulse is what will move.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'mix.oscA': 7,
          'mix.noise': 0,
        },
        notes: {
          'oscA.saw':
            'the Pro-1’s waveform switches add together. The saw is unaffected by pulse width, so it keeps the tone full.',
          'oscA.pw': 'the pulse starts as a square.',
          'oscA.sync': 'plain and in tune.',
          'mix.noise': 'A in the mixer, no noise.',
        },
        listen: 'a bright, static, organ-like tone.',
      },
      {
        title: 'Oscillator B eight cents sharp',
        module: 'osc',
        why: 'Oscillator B is tuned about eight cents sharp. It will drive the shimmer, and it also adds a quiet second voice.',
        set: {
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0.06,
          'oscB.kbd': true,
          'oscB.lo': 'normal',
          'mix.oscB': 2.5,
        },
        notes: {
          'oscB.tri': 'smooth, both as a voice and as a modulator.',
          'oscB.freq':
            'B about eight cents (0.06 on the knob) above A. The detune sets the speed of the shimmer; further from 0 is faster on every note.',
          'oscB.lo': 'B follows the keys at audio rate.',
          'mix.oscB': 'just enough to add a detuned voice. At 0 you hear the width movement alone.',
        },
        listen: 'a slow, gentle beating in the tone.',
      },
      {
        title: 'B moves A’s pulse width',
        module: 'mod',
        why: 'Oscillator B moves Oscillator A’s pulse width. PWM (pulse width modulation) normally uses the LFO at one fixed speed. Here the width moves at the difference between A and B, so it speeds up with pitch, as the beating in a real string section does.',
        set: {
          'mod.oscBAmt': 6.5,
          'mod.oscBRoute': 'direct',
          'mod.toAPw': 'direct',
        },
        notes: {
          'mod.oscBAmt':
            'how far the pulse width swings. Too much and the notes start to pulse in level.',
          'mod.oscBRoute': 'A’s pulse width listens to the always-on bus carrying B.',
        },
        listen:
          'hold a low note, then a high one. On A3 the shimmer is about once a second; an octave up it is about twice a second.',
      },
      {
        title: 'Bowed envelopes',
        module: 'env',
        why: 'Bowed envelopes, with ADSR (attack, decay, sustain, release) shapes on both filter and volume, turn the tone into strings.',
        set: {
          'filter.cutoff': 5.5,
          'filter.res': 1,
          'filter.kbd': 6,
          'filter.env': 1.5,
          'fenv.attack': 6.5,
          'fenv.decay': 7,
          'fenv.sustain': 7,
          'fenv.release': 7,
          'aenv.attack': 6.5,
          'aenv.decay': 7,
          'aenv.sustain': 10,
          'aenv.release': 7,
        },
        notes: {
          'aenv.release':
            'with SUSTAIN 10, a slow start that makes it strings rather than an organ, and a long tail so notes overlap as you move along a line.',
          'filter.cutoff':
            'with RESONANCE 1 and KEYBOARD AMOUNT 6, a mellow resting tone that stays fairly even across the keys.',
          'fenv.attack':
            'with DECAY 1.0 s and SUSTAIN 7, the filter opens a little as each note starts, like a bow biting.',
        },
        listen:
          'soft entries, a slight brightening, and chords that blur into each other as you change.',
      },
    ],
    context: {
      'oscB.freq':
        'In this sound: the detune, and so the speed of the shimmer. Further from 0 is faster on every note.',
      'mod.oscBAmt':
        'In this sound: how far the pulse width swings. Too much and the notes start to pulse in level.',
      'mod.toAPw': 'In this sound: listens to the DIRECT bus, which carries Oscillator B.',
      'mix.oscB':
        'In this sound: the detuned second voice. At 0 you hear the width movement alone.',
      'aenv.attack': 'In this sound: the slow start that makes it strings rather than an organ.',
      'aenv.release': 'In this sound: lets each note overlap the next as you move along a line.',
    },
    tweaks: [
      {
        id: 'oscB.freq',
        try: 'Try 0.2',
        hear: 'The shimmer becomes a fast, nervous flutter on high notes.',
      },
      {
        id: 'mix.oscB',
        try: 'Set to 0',
        hear: 'Only the moving pulse width is left: thinner, but you can hear the shimmer clearly.',
      },
      {
        id: 'mod.oscBRoute',
        try: 'Flip to WHEEL and OSC A PW to WH',
        hear: 'The strings are still until you push the mod wheel.',
      },
    ],
  },
  {
    id: 'waking-vibrato-lead',
    name: 'Singing Lead with Waking Vibrato',
    ref: 'A warm lead that starts each long note straight and lets the vibrato grow, as a singer does',
    artist: 'Ambient leads',
    tags: ['lead', 'ambient', 'patch'],
    level: 2,
    blurb:
      'A warm, singing lead whose vibrato starts slow on each note and speeds up as the note is held.',
    how: 'The LFO gives a gentle vibrato to both oscillators. A cable from FILTER ENV into LFO CV then makes the filter envelope set the LFO’s speed. The envelope rises over about three seconds, so a new note starts with the pitch drifting slowly and the vibrato speeds up to about five times a second as you hold it. When you let go the envelope falls and the vibrato slows again as the note dies away. The same envelope also opens the filter a little, so held notes brighten as the vibrato wakes up.',
    bpm: 76,
    riff: [
      [0, 64, 0.9],
      [1, 67, 0.9],
      [2, 69, 3.8],
      [6, 71, 0.9],
      [7, 72, 0.9],
      [8, 71, 1.9],
      [10, 67, 5.5],
    ],
    steps: [
      {
        title: 'A saw with a triangle above',
        module: 'osc',
        why: 'A saw with a triangle an octave above, exactly in tune so they blend without beating.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '3',
          'oscB.freq': 0,
          'oscB.kbd': true,
          'oscB.lo': 'normal',
          'mix.oscA': 7,
          'mix.oscB': 4,
          'mix.noise': 0,
        },
        notes: {
          'oscA.saw': 'the main voice, full and buzzy.',
          'oscB.octave': 'an octave up, soft, adding a sweeter top.',
          'oscA.sync': 'both free and following the keys.',
          'mix.noise': 'the saw leads.',
        },
        listen: 'a bright, warm tone with a clear upper octave. Mute OSC B to hear what it adds.',
      },
      {
        title: 'A soft vibrato on both oscillators',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator, a slow wave for moving other controls) gives a soft vibrato to both oscillators. For now it runs slowly.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 3.66,
          'mod.lfoAmt': 1,
          'mod.lfoRoute': 'direct',
          'mod.toAFreq': 'direct',
          'mod.toBFreq': 'direct',
        },
        notes: {
          'lfo.rate': 'a smooth wave at a slow speed. This is the speed the vibrato starts at.',
          'mod.lfoAmt':
            'about a quarter of a semitone either way. The depth stays the same at every speed.',
          'mod.lfoRoute': 'always on.',
          'mod.toBFreq': 'both pitches listen, so the two oscillators stay together.',
        },
        listen: 'a slow, lazy drift in pitch, less than once a second.',
      },
      {
        title: 'Patch FILTER ENV into LFO CV',
        module: 'patch',
        why: 'A cable lets the filter envelope set the LFO’s speed, so the vibrato wakes up as the note is held. FILTER ENV to LFO CV: click FILTER ENV, then LFO CV (control voltage for the LFO speed). The envelope adds up to three octaves of speed on top of the knob.',
        set: {
          'fenv.attack': 9,
          'fenv.decay': 7,
          'fenv.sustain': 10,
          'fenv.release': 6,
        },
        notes: {
          'fenv.sustain':
            'the envelope (ADSR: attack, decay, sustain, release) rises over about three seconds and stays at the top. That is how long the vibrato takes to reach full speed, about 5.6 Hz, eight times the start.',
          'fenv.release':
            'when you let go, the envelope falls and the vibrato slows as the note dies.',
        },
        cables: [['j.filterEnv', 'j.lfoCv']],
        listen:
          'hold a long note. The pitch drifts slowly at first, then the vibrato speeds up to a singer’s pace.',
      },
      {
        title: 'A rounded voice',
        module: 'filter',
        why: 'The filter, volume shape and glide finish the voice.',
        set: {
          'filter.cutoff': 4.8,
          'filter.res': 2,
          'filter.kbd': 7,
          'filter.env': 1.5,
          'aenv.attack': 4.5,
          'aenv.decay': 7,
          'aenv.sustain': 10,
          'aenv.release': 6,
          'glide.rate': 2.5,
          'glide.mode': 'auto',
        },
        notes: {
          'filter.res':
            'with KEYBOARD AMOUNT 7, a rounded, slightly vocal tone that does not go dull higher up.',
          'filter.env':
            'kept small, so held notes open only slightly. The envelope’s main job is the vibrato speed.',
          'aenv.release': 'with SUSTAIN 10, a soft start and a short tail.',
          'glide.mode':
            'slides only between overlapping notes. Legato notes also keep the envelope going, so the vibrato stays at speed through a slur.',
        },
        listen:
          'long notes that brighten a little as the vibrato wakes up. Play legato to hear the vibrato carry on through the slide.',
      },
    ],
    context: {
      'fenv.attack': 'In this sound: how long the vibrato takes to reach full speed.',
      'lfo.rate':
        'In this sound: the speed the vibrato starts at. The cable adds up to three octaves of speed on top.',
      'mod.lfoAmt': 'In this sound: the depth of the vibrato, the same at every speed.',
      'mod.toBFreq':
        'In this sound: gives Oscillator B the same vibrato, so the two oscillators stay together.',
      'filter.env':
        'In this sound: kept small. The envelope’s main job is to drive the LFO speed through the cable.',
      'glide.mode':
        'In this sound: AUTO slides only between overlapping notes. Legato notes also keep the envelope going, so the vibrato stays at speed through a slur.',
    },
    tweaks: [
      {
        id: 'fenv.attack',
        try: 'Lower to 7',
        hear: 'The vibrato reaches full speed in under a second.',
      },
      {
        id: 'mod.lfoAmt',
        try: 'Raise to 1.6',
        hear: 'A wider, more operatic vibrato.',
      },
      {
        id: 'lfo.rate',
        try: 'Lower to 2.5',
        hear: 'The note starts almost still and the vibrato ends up slower, about 2.8 Hz.',
      },
    ],
  },
  {
    id: 'slow-vowel-pad',
    name: 'Slow Vowel Pad',
    ref: 'A soft pad moving slowly between "ooh" and "aah", like the wordless synth choirs of 1980s film scores',
    artist: '1980s film scores',
    tags: ['pad', 'ambient', 'soundtrack'],
    level: 2,
    blurb: 'A soft, sustained pad whose tone moves slowly between "ooh" and "aah".',
    how: 'With SYNC on, Oscillator A restarts every time Oscillator B completes a cycle, so B sets the pitch and A’s frequency only changes the tone. On the Pro-1 it is A that follows B, the reverse of most synths, which means the LFO sent to OSC A FREQ changes the tone without moving the pitch. A very slow LFO, one cycle in about seven seconds, moves A through a range of about an octave. That moves a peak through the harmonics of the note, and the ear hears it as a vowel changing. Oscillator B is also in the mixer, so the note keeps a steady body under the moving part.',
    bpm: 60,
    riff: [
      [0, 57, 7.8],
      [8, 53, 3.8],
      [12, 55, 3.8],
    ],
    steps: [
      {
        title: 'Sync A to B',
        module: 'osc',
        why: 'Sync (hard sync) makes Oscillator A restart every time Oscillator B completes a cycle. B sets the pitch and A’s tuning only changes the tone. On the Pro-1 it is A that follows B, the reverse of most synths.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '3',
          'oscA.freq': 0,
          'oscA.sync': true,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0,
          'oscB.kbd': true,
          'oscB.lo': 'normal',
          'mix.oscA': 7,
          'mix.oscB': 4,
          'mix.noise': 0,
        },
        notes: {
          'oscA.sync':
            'A is the moving vowel part, FREQUENCY at 0. OCTAVE 3 puts the vowel round the second harmonic of the note.',
          'oscB.octave': 'B sets the pitch you hear. KYBD on, LO FREQ NORMAL.',
          'mix.noise': 'B in the mixer gives a steady body under the moving part.',
        },
        listen: 'a bright, slightly nasal tone at B’s pitch.',
      },
      {
        title: 'A very slow LFO on A’s frequency',
        module: 'mod',
        why: 'A very slow LFO (low-frequency oscillator) moves A’s frequency. With sync on that changes the tone, not the pitch, and the ear hears it as a vowel changing.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 1.06,
          'mod.lfoAmt': 5,
          'mod.lfoRoute': 'direct',
          'mod.toAFreq': 'direct',
        },
        notes: {
          'lfo.rate':
            'one cycle in about seven seconds. Above about 5 it starts to sound like a talking effect.',
          'mod.lfoAmt': 'swings A six semitones either way. This is how wide the vowel moves.',
          'mod.toAFreq': 'always on, A’s pitch listening.',
        },
        listen:
          'hold a note. The tone drifts from “ooh” to “aah” and back. Switch SYNC off to hear the pitch of A bend instead.',
      },
      {
        title: 'A soft filter',
        module: 'filter',
        why: 'The filter takes the edge off the sync so it sounds like a voice.',
        set: {
          'filter.cutoff': 5.8,
          'filter.res': 3,
          'filter.kbd': 7,
          'filter.env': 0,
        },
        notes: {
          'filter.cutoff': 'trims the harsh top of the synced saw.',
          'filter.res': 'a slight peak that makes the tone more vocal.',
          'filter.kbd': 'the cutoff follows the keys most of the way.',
          'filter.env': 'no sweep, so the only movement is the vowel.',
        },
        listen: 'a softer, choir-like tone with the vowel still moving underneath.',
      },
      {
        title: 'Fade in and out',
        module: 'amp',
        why: 'The loudness envelope fades each note in and out, like a choir.',
        set: {
          'aenv.attack': 7,
          'aenv.decay': 7,
          'aenv.sustain': 10,
          'aenv.release': 7.5,
        },
        notes: {
          'aenv.attack': 'about half a second to fade in.',
          'aenv.sustain': 'full sustain, so the decay does nothing.',
          'aenv.release': 'about two seconds to fade out after you let go.',
        },
        listen: 'soft entries and long tails, with the vowel still drifting.',
      },
    ],
    context: {
      'oscA.sync':
        'In this sound: without SYNC the LFO would bend the pitch of Oscillator A instead of changing the vowel.',
      'lfo.rate':
        'In this sound: how fast the vowel moves. Above about 5 it starts to sound like a talking effect.',
      'mod.lfoAmt': 'In this sound: how wide the vowel movement is.',
      'oscA.octave':
        'In this sound: where the vowel sits. OCTAVE 3 puts it round the second harmonic of the note.',
      'mix.oscB': 'In this sound: the steady body under the moving vowel.',
      'filter.res': 'In this sound: a slight peak that makes the tone more vocal.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Raise to 3',
        hear: 'The vowel moves about every two seconds: closer to a voice saying "wow".',
      },
      {
        id: 'oscA.freq',
        try: 'Turn to 3',
        hear: 'The whole vowel range moves up: a brighter, "eh" and "ee" sound.',
      },
      {
        id: 'mix.oscB',
        try: 'Set to 0',
        hear: 'Only the synced oscillator is left, thinner and more nasal.',
      },
    ],
  },
  {
    id: 'repeat-breathing-pad',
    name: 'Breathing Pad',
    ref: 'A held note that swells and fades by itself every few seconds, breathing like a slow ambient pad',
    artist: 'REPEAT mode',
    tags: ['pad', 'ambient', 'drone'],
    level: 2,
    blurb:
      'Hold one note and it swells and fades by itself, about once every three seconds, with the tone shifting as it breathes.',
    how: 'REPEAT makes the LFO fire both envelopes over and over while a key is held. Usually that is used with short envelopes to make a fast stream of notes. Here the LFO is slowed to about one cycle every three seconds and the envelopes are given slow attacks and long releases, so each firing is a slow swell and fade. The same LFO also moves Oscillator A’s pulse width through the modulation matrix, so the tone changes in step with each breath. The Pro-1 can do this because its LFO is also the clock for REPEAT.',
    bpm: 60,
    riff: [
      [0, 57, 7.8],
      [8, 52, 7.8],
    ],
    steps: [
      {
        title: 'Saw and pulse, with a detuned saw',
        module: 'osc',
        why: 'Oscillator A with saw and pulse together, and a detuned saw from B for a slow beating.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0.08,
          'oscB.kbd': true,
          'oscB.lo': 'normal',
          'mix.oscA': 8,
          'mix.oscB': 6,
          'mix.noise': 0,
        },
        notes: {
          'oscA.pw':
            'on the Pro-1 these add together, and the width starts at 50 %. The pulse is the part that will move.',
          'oscB.freq': 'plain and in tune.',
          'oscB.saw': 'a few cents sharp, so the swells are never quite the same.',
          'oscB.lo': 'B plays normally.',
          'mix.noise': 'the saw-and-pulse leads and the detuned saw sits just under it.',
        },
        listen: 'a full, bright, slowly beating tone.',
      },
      {
        title: 'Slow the LFO right down',
        module: 'lfo',
        why: 'The LFO (low-frequency oscillator) is slowed right down. It will be the clock for the breathing, and here it also moves A’s pulse width.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 2.49,
          'mod.lfoAmt': 4,
          'mod.lfoRoute': 'direct',
          'mod.toAPw': 'direct',
        },
        notes: {
          'lfo.rate':
            'about one cycle every three seconds. This sets the speed of the breathing and of the pulse-width movement. They cannot be set apart.',
          'mod.lfoAmt': 'how much the tone changes with each breath.',
          'mod.toAPw': 'A’s pulse width listens to the always-on bus.',
        },
        listen: 'the tone slowly thickening and thinning every three seconds.',
      },
      {
        title: 'Slow envelopes',
        module: 'env',
        why: 'Slow ADSR (attack, decay, sustain, release) envelopes on filter and volume make each firing a swell and fade.',
        set: {
          'filter.cutoff': 4.5,
          'filter.res': 1,
          'filter.kbd': 6,
          'filter.env': 2.5,
          'fenv.attack': 7.5,
          'fenv.decay': 8,
          'fenv.sustain': 6,
          'fenv.release': 7.5,
          'aenv.attack': 7.5,
          'aenv.decay': 8,
          'aenv.sustain': 8,
          'aenv.release': 7.5,
        },
        notes: {
          'filter.cutoff': 'with RESONANCE 1 and KEYBOARD AMOUNT 6, a dark resting tone.',
          'fenv.attack':
            'with DECAY 2.5 s, SUSTAIN 6 and RELEASE 2.4 s, the filter opens a little with each swell.',
          'aenv.attack':
            'how gently each breath swells. Keep it shorter than half an LFO cycle or the swell never reaches the top.',
          'aenv.release':
            'with SUSTAIN 8, these set how far each breath fades before the next. Longer and the note never quite goes away.',
        },
        listen: 'one held note swells in and stays.',
      },
      {
        title: 'Switch REPEAT on',
        module: 'mode',
        why: 'REPEAT makes the LFO fire both envelopes over and over while a key is held. The Pro-1 can do this because its LFO is also the clock for REPEAT.',
        set: {
          'mode.repeat': true,
          'mode.drone': false,
        },
        notes: {
          'mode.repeat':
            'the LFO opens the envelopes for half of each cycle and lets them go for the other half.',
          'mode.drone': 'the gate is not held open, so REPEAT can open and close it.',
        },
        listen:
          'hold one key. The note swells and fades by itself about once every three seconds, with the tone shifting in step.',
      },
    ],
    context: {
      'mode.repeat':
        'In this sound: turns the slow LFO into a gate that fires both envelopes about once every three seconds.',
      'lfo.rate':
        'In this sound: the speed of the breathing, and of the pulse-width movement too. They cannot be set apart.',
      'aenv.attack':
        'In this sound: how gently each breath swells. Keep it shorter than half an LFO cycle or the swell never reaches the top.',
      'aenv.release':
        'In this sound: how far each breath fades before the next one. Longer and the note never quite goes away.',
      'mod.lfoAmt': 'In this sound: how much the tone changes with each breath.',
      'oscB.freq': 'In this sound: a slight detune, so the swells are never quite the same.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Move between 1.5 and 3.5',
        hear: 'From a long, slow breath every five seconds to a quicker one every second and a half.',
      },
      {
        id: 'aenv.release',
        try: 'Raise to 9',
        hear: 'The note never fades out between swells, so it becomes a pad with a slow pulse in it.',
      },
      {
        id: 'mode.repeat',
        try: 'Switch it off',
        hear: 'An ordinary slow pad: it swells once and stays.',
      },
    ],
  },
  {
    id: 'sync-twang-pluck',
    name: 'Twanging Sync Pluck',
    ref: 'A soft plucked string with a quick twang at the front, near a koto or another plucked zither',
    artist: 'Plucked zithers',
    tags: ['pluck', 'ambient', 'world'],
    level: 2,
    blurb: 'A soft plucked string with a quick twang at the front of each note.',
    how: 'A plucked string is brightest for a split second and the overtones fall away quickly. Here Oscillator A is synced to Oscillator B, so B holds the pitch steady. The filter envelope is sent to A’s frequency through the modulation matrix, which on a synced oscillator changes the tone, not the pitch: each note starts with A pushed up by nearly an octave and it falls back in about a third of a second. You hear that as a twang, like a string pulled hard and let go, and the note stays in tune throughout.',
    bpm: 96,
    riff: [
      [0, 62, 0.45],
      [0.5, 64, 0.45],
      [1, 67, 0.9],
      [2, 69, 0.45],
      [2.5, 67, 0.45],
      [3, 64, 0.9],
      [4, 62, 0.45],
      [4.5, 60, 0.45],
      [5, 62, 2.4],
    ],
    steps: [
      {
        title: 'Sync A to B',
        module: 'osc',
        why: 'Sync (hard sync) makes Oscillator A restart every time Oscillator B completes a cycle, so B holds the pitch steady and A’s tuning only changes the tone. On the Pro-1 it is A that follows B.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': true,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0,
          'oscB.kbd': true,
          'oscB.lo': 'normal',
          'mix.oscA': 7,
          'mix.oscB': 3,
          'mix.noise': 0,
        },
        notes: {
          'oscA.sync': 'the part that will twang, FREQUENCY at 0.',
          'oscB.octave': 'sets the pitch. KYBD on, LO FREQ NORMAL.',
          'mix.noise': 'a soft triangle under the synced saw for body.',
        },
        listen:
          'a plain saw tone for now. With both at the same pitch the sync makes no audible difference until A is moved.',
      },
      {
        title: 'Filter envelope to A’s frequency',
        module: 'mod',
        why: 'The filter envelope (ADSR: attack, decay, sustain, release) is sent to Oscillator A’s pitch. Because A is synced, this changes the tone, not the pitch.',
        set: {
          'mod.envAmt': 7,
          'mod.envRoute': 'direct',
          'mod.toAFreq': 'direct',
          'fenv.attack': 0,
          'fenv.decay': 5.8,
          'fenv.sustain': 0,
          'fenv.release': 5.8,
        },
        notes: {
          'mod.envAmt':
            'pushes A up by nearly an octave at the start of each note. This is how hard the twang is; at 0 you get a plain saw pluck.',
          'mod.toAFreq': 'the envelope on the always-on bus, A’s pitch listening.',
          'fenv.sustain':
            'up at once, back down in about a third of a second. This is the length of the twang.',
          'fenv.release': 'how the envelope finishes after you let go.',
        },
        listen:
          'each note starts with a bright, vocal “twang” and settles, while staying in tune. Switch SYNC off and each note swoops down in pitch instead.',
      },
      {
        title: 'A plucked filter',
        module: 'filter',
        why: 'The filter gives the pluck its brightness at the start.',
        set: {
          'filter.cutoff': 6,
          'filter.res': 0,
          'filter.kbd': 7,
          'filter.env': 2,
        },
        notes: {
          'filter.res': 'takes the harsh top off the synced saw.',
          'filter.kbd': 'higher notes open the filter most of the way with them.',
          'filter.env':
            'the same envelope opens the filter a little more at the start of each note, adding to the bright front.',
        },
        listen: 'a softer tone overall, with the twang still clear at the front.',
      },
      {
        title: 'A plucked fade',
        module: 'amp',
        why: 'The loudness envelope turns each note into a plucked string that dies away.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 7.5,
          'aenv.sustain': 0,
          'aenv.release': 6.5,
          'mode.retrig': true,
        },
        notes: {
          'aenv.attack': 'instant, like a pluck.',
          'aenv.sustain':
            'about a second and a half to fade to silence even while held. This is how long each string rings.',
          'aenv.release': 'if you let go early the note still rings on a little.',
          'mode.retrig':
            'RETRIG restarts both envelopes on every key, so every note gets its own twang.',
        },
        listen: 'plucked notes with a quick twang, like a koto.',
      },
    ],
    context: {
      'mod.envAmt': 'In this sound: how hard the twang is. At 0 you get a plain saw pluck.',
      'fenv.decay': 'In this sound: the length of the twang.',
      'oscA.sync':
        'In this sound: keeps the pitch steady while the envelope moves Oscillator A. Switch it off and each note swoops down in pitch instead.',
      'mix.oscB': 'In this sound: a soft triangle under the synced saw for body.',
      'aenv.decay': 'In this sound: how long each string rings.',
    },
    tweaks: [
      {
        id: 'mod.envAmt',
        try: 'Raise to 8.5',
        hear: 'A harder, more metallic twang, like a steel string.',
      },
      {
        id: 'fenv.decay',
        try: 'Lengthen to 7',
        hear: 'The twang becomes a slower "yow" at the start of each note.',
      },
      {
        id: 'aenv.decay',
        try: 'Lower to 5.5',
        hear: 'Short, dry plucks, like a muted string.',
      },
    ],
  },
  {
    id: 'nasal-loop-riff',
    name: 'Tight Nasal Loop Riff',
    ref: 'Short, pinched notes looping tightly under the vocal, the robotic riff of Daft Punk’s "Technologic"',
    artist: 'Daft Punk',
    tags: ['lead', 'french house', '00s'],
    level: 2,
    blurb: 'Short, pinched riff notes that repeat in a tight loop under a vocal.',
    how: 'Oscillator A plays a narrow pulse, which is thin and nasal on its own. Oscillator B adds a saw, tuned a hair sharp, for a little body. The filter has a resonant peak that stays at about 1.1 kHz whatever note is played, which gives every note the same pinched "nyah" colour. A short filter envelope and RETRIG give each note a clipped front edge, so a fast repeating line stays tight instead of blurring.',
    bpm: 126,
    riff: [
      [0, 57, 0.2],
      [0.25, 57, 0.2],
      [0.5, 60, 0.2],
      [0.75, 57, 0.2],
      [1, 55, 0.2],
      [1.25, 57, 0.2],
      [1.75, 52, 0.2],
      [2, 57, 0.2],
      [2.25, 57, 0.2],
      [2.5, 60, 0.2],
      [2.75, 62, 0.2],
      [3, 60, 0.2],
      [3.25, 55, 0.2],
      [3.5, 52, 0.4],
    ],
    steps: [
      {
        title: 'A narrow pulse with a saw beside it',
        module: 'osc',
        why: 'A narrow pulse gives the thin, nasal edge; a saw beside it adds a little body.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 2,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0.08,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 9,
          'mix.oscB': 5,
          'mix.noise': 0,
        },
        notes: {
          'oscA.pw':
            'thin and nasal. Towards 5 the tone turns hollow and round; lower than 1.5 it gets very thin.',
          'oscB.octave': 'the main voice.',
          'oscB.saw': 'a hair sharp, so the two beat slowly.',
          'mix.noise': 'the pulse leads.',
        },
        listen:
          'play one note with OSC B at 0, then bring it in. The pulse alone is thin and reedy; the saw fills it out without losing the edge.',
      },
      {
        title: 'A fixed, resonant peak',
        module: 'filter',
        why: 'The filter puts a resonant peak at a fixed point, so every note has the same pinched “nyah” colour.',
        set: {
          'filter.cutoff': 5.8,
          'filter.res': 4.5,
          'filter.kbd': 3,
        },
        notes: {
          'filter.cutoff':
            'where the nasal peak sits. Lower sounds more muffled; higher sounds brighter and less pinched.',
          'filter.res': 'how strong the peak is.',
          'filter.kbd':
            'kept low so the peak does not follow the notes. At 10 the colour changes from note to note.',
        },
        listen: 'the riff takes on a honky, vocal colour that stays the same as the notes move.',
      },
      {
        title: 'A clipped front edge',
        module: 'env',
        why: 'The filter envelope (ADSR: attack, decay, sustain, release) gives each note a clipped front edge.',
        set: {
          'filter.env': 3,
          'fenv.attack': 0,
          'fenv.decay': 4,
          'fenv.sustain': 3,
          'fenv.release': 3,
        },
        notes: {
          'filter.env': 'how far the filter opens for the blip.',
          'fenv.attack': 'instant.',
          'fenv.sustain':
            'a short, bright blip of about 70 ms, then the tone settles a little above the resting cutoff. Longer decay softens the edge.',
          'fenv.release': 'closes fast.',
        },
        listen: 'a short “nyah” on the front of every note.',
      },
      {
        title: 'Short, tidy notes',
        module: 'amp',
        why: 'The loudness envelope makes short, tidy notes so the gaps in the loop stay clear.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 7,
          'aenv.release': 3,
        },
        notes: {
          'aenv.attack': 'instant.',
          'aenv.sustain': 'a slight drop after the start to a steady level.',
          'aenv.release': 'each note stops almost as soon as the key is let go.',
        },
        listen: 'a tight, clipped riff with clean gaps.',
      },
      {
        title: 'Retrigger every note',
        module: 'mode',
        why: 'RETRIG makes every note in the loop get its own front edge.',
        set: {
          'mode.retrig': true,
        },
        notes: {
          'mode.retrig':
            'restarts both envelopes on every key press. Without it, notes that touch would share one envelope and the second would lose its blip.',
        },
        listen:
          'play the riff with Retrigger off, then on. With it off, joined notes go soft at the front; with it on, every note is equally tight.',
      },
    ],
    context: {
      'oscA.pw':
        'In this sound: the nasal edge. Towards 5 the tone turns hollow and round; lower than 1.5 it gets very thin.',
      'mix.oscB':
        'In this sound: the saw that gives the thin pulse some body. At 0 the riff is reedier and smaller.',
      'oscB.freq':
        'In this sound: a tiny detune so the two oscillators beat slowly against each other.',
      'filter.cutoff':
        'In this sound: where the nasal peak sits. Lower sounds more muffled; higher sounds brighter and less pinched.',
      'filter.res': 'In this sound: how strong the nasal peak is.',
      'filter.kbd':
        'In this sound: kept low so the peak does not follow the notes. At 10 the colour changes from note to note.',
      'fenv.decay': 'In this sound: the length of the blip at the start of each note.',
      'mode.retrig': 'In this sound: gives every note in the loop its own front edge.',
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Move between 5 and 6.8 while the riff plays',
        hear: 'From a closed, "oo"-like riff to a bright, pinched "ee".',
      },
      {
        id: 'mode.repeat',
        try: 'Switch REPEAT on, set LFO FREQUENCY to 7.85 and hold one key',
        hear: 'The LFO re-fires the envelopes about eight times a second, so one held key stutters out a stream of short notes.',
      },
      {
        id: 'oscA.pw',
        try: 'Turn up to 5',
        hear: 'The pulse becomes a square wave and the riff loses its nasal edge.',
      },
    ],
  },
  {
    id: 'round-bounce-bass',
    name: 'Round Bouncing Bass',
    ref: 'A round, springy bass whose notes spring open and shut, from Kraftwerk’s "Tour de France"',
    artist: 'Kraftwerk',
    tags: ['bass', 'electronic', 'german', '80s'],
    level: 2,
    blurb:
      'Round, springy bass that opens and shuts on every note, with a slide where you join two.',
    how: 'A square wave and a triangle an octave below give a round, hollow bass with little buzz. The filter sits low and a short envelope with no sustain opens it a little on every note, then closes it again: that is the bounce. AUTO glide adds a quick slide only when a new note starts before the last one has been let go, so your fingers choose which jumps spring up and which land cleanly. The pattern it opens with plays its notes apart, so nothing slides there: the bounce you hear is the filter’s.',
    bpm: 120,
    riff: [
      [0, 50, 0.3],
      [0.5, 50, 0.3],
      [0.75, 62, 0.2],
      [1, 57, 0.3],
      [1.5, 55, 0.3],
      [2, 53, 0.3],
      [2.5, 53, 0.3],
      [2.75, 65, 0.2],
      [3, 60, 0.3],
      [3.5, 57, 0.3],
    ],
    steps: [
      {
        title: 'Square on top, triangle underneath',
        module: 'osc',
        why: 'A square on top and a triangle an octave below make a round, hollow bass with little buzz.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '0',
          'oscB.freq': 0,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 8,
          'mix.oscB': 8,
          'mix.noise': 0,
        },
        notes: {
          'oscB.octave':
            'a 50 % square wave, hollow and round. Move the width away from 5 and the bass turns nasal.',
          'oscB.tri': 'an octave below, a soft low octave that gives weight without adding buzz.',
          'oscB.freq': 'in tune, with KYBD on and NORMAL, and following the keys.',
          'mix.noise': 'equal levels.',
        },
        listen: 'a full, hollow bass that is still bright on top, because the filter is open.',
      },
      {
        title: 'A low filter',
        module: 'filter',
        why: 'The filter sits low so the bass stays round.',
        set: {
          'filter.cutoff': 3.2,
          'filter.res': 2.5,
          'filter.kbd': 6,
        },
        notes: {
          'filter.cutoff': 'leaves a soft, rounded thump. Above about 4.5 it turns buzzy.',
          'filter.res': 'a little boost at the cutoff, ready to give the bounce some spring.',
          'filter.kbd': 'the higher notes of the riff come through a bit brighter.',
        },
        listen: 'a dull, round thump with no front to it yet.',
      },
      {
        title: 'Open and close on every note',
        module: 'env',
        why: 'The filter envelope (ADSR: attack, decay, sustain, release) opens the filter a little on every note and always closes it again. That is the bounce.',
        set: {
          'filter.env': 4.5,
          'fenv.attack': 0,
          'fenv.decay': 4.5,
          'fenv.sustain': 0,
          'fenv.release': 3,
        },
        notes: {
          'filter.env': 'the size of the “bup” at the start of each note.',
          'fenv.attack': 'opens at once.',
          'fenv.sustain':
            'about a tenth of a second back down, and fully closed however long the key is held. Shorter is tighter; longer turns it into a “wow”.',
          'fenv.release': 'closes quickly after you let go.',
        },
        listen:
          'a springy “bup” on each note. Sweep DECAY while the riff plays to hear the bounce tighten and loosen.',
      },
      {
        title: 'A short, rounded tail',
        module: 'amp',
        why: 'The loudness envelope gives a short, rounded tail so notes are springy and do not drone.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5.5,
          'aenv.sustain': 4,
          'aenv.release': 3,
        },
        notes: {
          'aenv.attack': 'instant.',
          'aenv.sustain':
            'the level drops to less than half over about a quarter of a second while the key is held.',
          'aenv.release': 'notes stop quickly.',
        },
        listen: 'bouncy, separate notes. Raise SUSTAIN to 10 to hear the held notes drone.',
      },
      {
        title: 'AUTO glide and RETRIG',
        module: 'glide',
        why: 'AUTO glide adds a quick slide only between overlapping notes, so you choose which jumps spring up.',
        set: {
          'glide.rate': 1.8,
          'glide.mode': 'auto',
          'mode.retrig': true,
        },
        notes: {
          'glide.rate': 'a slide of about 100 ms, quick enough to sound like a spring.',
          'glide.mode':
            'slides only when a new note starts before the last is let go. The opening pattern lets go of every note first.',
          'mode.retrig': 'keeps the “bup” on every note, slid or not.',
        },
        listen:
          'hold a key and press the one an octave above: it springs up with a quick slide. Let go first and it lands cleanly, as in the opening pattern.',
      },
    ],
    context: {
      'oscA.pw':
        'In this sound: at 5 the pulse is a square wave, which is hollow and round. Move it away from 5 and the bass turns nasal.',
      'mix.oscB':
        'In this sound: the triangle an octave down. It gives the weight without adding buzz.',
      'filter.cutoff':
        'In this sound: kept low so the bass stays round. Above about 4.5 it turns buzzy.',
      'filter.env': 'In this sound: the size of the "bup" at the start of each note.',
      'fenv.decay':
        'In this sound: the length of the bounce. Shorter is tighter; longer turns it into a "wow".',
      'fenv.sustain': 'In this sound: at 0, so the filter closes again on long notes.',
      'glide.mode': 'In this sound: AUTO, so only overlapping notes slide.',
      'glide.rate': 'In this sound: the length of the slide where two notes are joined.',
    },
    tweaks: [
      {
        id: 'glide.mode',
        try: 'Switch to NORMAL',
        hear: 'Every note now slides into the next, and the bass turns from bouncy to rubbery.',
      },
      {
        id: 'fenv.decay',
        try: 'Move between 3.5 and 5.5',
        hear: 'From a dry click on each note to a longer "bwow".',
      },
      {
        id: 'filter.res',
        try: 'Raise to 5',
        hear: 'The bounce gets a whistling edge and the bass sounds more electronic.',
      },
    ],
  },
  {
    id: 'pitch-dip-squiggle-lead',
    name: 'Squiggly Lead with a Pitch Dip',
    ref: 'A whistling lead that dips into new notes and slides between others, as on Funkadelic’s "(Not Just) Knee Deep"',
    artist: 'Funkadelic',
    tags: ['lead', 'p-funk', 'funk', '70s'],
    level: 3,
    blurb:
      'Playful, whistling funk lead that drops into each new note and slides between overlapping ones.',
    how: 'Two things give the lead its squiggle. The filter envelope is also sent to the pitch of both oscillators through the DIRECT bus, so every detached note starts about two semitones sharp and falls into tune in a third of a second, while a resonant filter sweeps shut at the same time. AUTO glide then slides between notes that overlap, and because RETRIG is off those notes skip the dip, so the line alternates between dipping attacks and smooth slides. The filter envelope has no sustain, so the pitch always settles exactly in tune.',
    bpm: 108,
    riff: [
      [0, 72, 0.3],
      [0.5, 75, 0.35],
      [0.75, 77, 0.6],
      [1.5, 79, 0.25],
      [1.75, 77, 0.2],
      [2, 75, 0.6],
      [2.5, 72, 0.8],
      [3.5, 70, 0.2],
      [3.75, 72, 0.2],
    ],
    steps: [
      {
        title: 'Saw and a slightly detuned square',
        module: 'osc',
        why: 'A saw and a slightly detuned square make a lead that sounds wider than one oscillator.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 5,
          'oscB.octave': '2',
          'oscB.freq': 0.08,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 8,
          'mix.oscB': 5,
          'mix.noise': 0,
        },
        notes: {
          'oscA.saw': 'the bright main voice.',
          'oscB.pw': 'a square, hollow, under the saw.',
          'oscB.octave': 'a hair sharp, so the pair beat slowly.',
          'oscA.sync': 'both free and following the keys.',
          'mix.noise': 'the saw in front, the square tucked under it.',
        },
        listen: 'a bright, slightly moving tone.',
      },
      {
        title: 'A resonant filter that whistles as it closes',
        module: 'filter',
        why: 'A resonant filter that whistles as it closes gives each note a short “yow”.',
        set: {
          'filter.cutoff': 5.2,
          'filter.res': 6,
          'filter.env': 4.5,
          'filter.kbd': 7,
          'fenv.attack': 2.5,
          'fenv.decay': 5.6,
          'fenv.sustain': 0,
          'fenv.release': 4,
        },
        notes: {
          'filter.cutoff': 'the resting point the filter falls back to.',
          'filter.res':
            'a strong peak. It makes the closing filter whistle. Below about 4 the lead is just bright and plain.',
          'filter.kbd': 'the filter follows the line most of the way.',
          'fenv.attack':
            'the filter envelope (ADSR: attack, decay, sustain, release) opens the filter quickly with a soft front, not a click.',
          'fenv.release': 'it closes over about a third of a second and stays shut.',
        },
        listen: 'a vocal “yow” on each note.',
      },
      {
        title: 'Send the filter envelope to pitch',
        module: 'mod',
        why: 'The same filter envelope is sent to the pitch of both oscillators, so each detached note starts sharp and dips into tune.',
        set: {
          'mod.envAmt': 2.8,
          'mod.envRoute': 'direct',
          'mod.toAFreq': 'direct',
          'mod.toBFreq': 'direct',
        },
        notes: {
          'mod.envAmt':
            'about two semitones of dip. It is the part that makes the lead sound playful.',
          'mod.envRoute': 'on the always-on bus, which carries only the filter envelope here.',
          'mod.toBFreq': 'both oscillators dip together and stay in tune with each other.',
        },
        listen:
          'each note dropping into place over a third of a second. SUSTAIN at 0 in the last step matters: raise it and held notes stay sharp.',
      },
      {
        title: 'Lead volume',
        module: 'amp',
        why: 'The loudness envelope keeps fast notes separate.',
        set: {
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 8,
          'aenv.release': 4,
          'out.volume': 8,
        },
        notes: {
          'aenv.attack': 'instant.',
          'aenv.sustain': 'a small drop to a high held level.',
          'aenv.release': 'short, so fast notes do not smear.',
          'out.volume': 'makes up for the level the resonance takes away.',
        },
        listen: 'punchy, separate notes, each with its dip and “yow”.',
      },
      {
        title: 'AUTO glide, RETRIG off',
        module: 'glide',
        why: 'AUTO glide with RETRIG off gives the line its mix of dipping attacks and smooth slides.',
        set: {
          'glide.rate': 3,
          'glide.mode': 'auto',
          'mode.retrig': false,
        },
        notes: {
          'glide.rate': 'a slide of about a quarter of a second.',
          'glide.mode': 'only overlapping notes slide.',
          'mode.retrig':
            'overlapped notes do not restart the envelopes, so they slide without a dip.',
        },
        listen:
          'in the riff the second note runs into the third and the sixth into the seventh. Those slide smoothly with no dip, while the detached notes dip, as in Bernie Worrell’s squiggly Minimoog leads.',
      },
    ],
    context: {
      'mod.envAmt':
        'The depth of the pitch dip: 2.8 is about two semitones. It is also the part that makes the lead sound playful.',
      'mod.toAFreq':
        'At DIR, so Oscillator A’s pitch follows the DIRECT bus, which carries only the filter envelope.',
      'mod.toBFreq':
        'At DIR as well, so both oscillators dip together and stay in tune with each other.',
      'fenv.sustain':
        'At 0, so the pitch always comes back to the note. Raise it and held notes stay sharp.',
      'fenv.decay': 'How long the dip and the filter sweep take to settle.',
      'fenv.attack': 'About 15 ms, so the dip and the "yow" have a soft front and not a click.',
      'filter.res':
        'Makes the closing filter whistle. Below about 4 the lead is just bright and plain.',
      'glide.mode': 'AUTO: only overlapping notes slide.',
      'mode.retrig':
        'Off, so overlapped notes do not restart the envelope and slide without a dip.',
    },
    tweaks: [
      {
        id: 'mod.envAmt',
        try: 'Compare 0 with 2.8, then try 4.5',
        hear: 'At 0 it is a plain resonant lead. At 4.5 each note swoops down about five semitones and sounds like a cartoon.',
      },
      {
        id: 'fenv.decay',
        try: 'Move between 4.5 and 6.5',
        hear: 'From a quick flick into each note to a slow, sagging fall.',
      },
      {
        id: 'mode.retrig',
        try: 'Switch RETRIG on',
        hear: 'Every note dips, including the slid ones, and the line gets busier and less smooth.',
      },
    ],
  },
  {
    id: 'open-fifth-slow-swell',
    name: 'Slow Open-Fifth Swell',
    ref: 'A still tone fading in with a quiet fifth above, the calm of Brian Eno’s "Becalmed" from Another Green World',
    artist: 'Brian Eno',
    tags: ['pad', 'ambient', 'british', '70s'],
    level: 2,
    blurb:
      'Soft, still tone that fades in slowly on each note, with a quiet fifth above it and a slow shimmer in the pulse.',
    how: 'The Pro-1 plays one note at a time, so the second oscillator is tuned a fifth above the first to make every note an open interval. Both follow the keys, so the fifth moves with the melody. A slow volume attack of nearly a second and a release of about three seconds take away any sense of a key being struck. A very slow LFO moves the width of the pulse, which keeps the tone changing gently while it holds. A low filter with little resonance keeps it dark and calm.',
    bpm: 56,
    riff: [
      [0, 55, 3.4],
      [4, 53, 3.4],
      [8, 50, 2.4],
      [10.5, 52, 1.2],
      [12, 48, 3.5],
    ],
    steps: [
      {
        title: 'A square wave and a triangle a fifth above',
        module: 'osc',
        why: 'The Pro-1 plays one note at a time, so Oscillator B is tuned a fifth above A to make every note an open interval.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 5,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 7,
          'mix.oscB': 6,
          'mix.noise': 0,
        },
        notes: {
          'oscB.octave': 'a 50 % square, hollow and plain.',
          'oscB.tri': 'at OCTAVE 2, exactly seven semitones up, a fifth above.',
          'oscA.sync': 'both follow the keys, so the fifth moves with the melody.',
          'mix.noise':
            'the fifth a little quieter. Lower it until you only just hear it for a plainer tone.',
        },
        listen: 'two pitches from one key, the note and the fifth above it.',
      },
      {
        title: 'A dark, quiet filter',
        module: 'filter',
        why: 'A dark, quiet filter keeps the tone calm.',
        set: {
          'filter.cutoff': 4,
          'filter.res': 1,
          'filter.kbd': 7,
          'filter.env': 1.5,
          'fenv.attack': 7.5,
          'fenv.decay': 7,
          'fenv.sustain': 5,
          'fenv.release': 7.5,
        },
        notes: {
          'filter.cutoff': 'dark. Raise it and the tone gets closer to a reed organ.',
          'filter.res': 'very little peak.',
          'filter.kbd': 'higher notes are not much brighter than low ones.',
          'fenv.attack':
            'with DECAY 1.0 s, SUSTAIN 5 and RELEASE 2.4 s, a small, slow filter envelope (ADSR: attack, decay, sustain, release) that opens the tone a little as each note fades in.',
        },
        listen: 'a soft, muted interval.',
      },
      {
        title: 'Fade in and fade out',
        module: 'amp',
        why: 'The loudness envelope takes away any sense of a key being struck.',
        set: {
          'aenv.attack': 7.5,
          'aenv.decay': 5,
          'aenv.sustain': 10,
          'aenv.release': 7.8,
          'mode.retrig': false,
          'glide.rate': 0,
        },
        notes: {
          'aenv.attack': 'nearly a second, so no note starts with an edge.',
          'aenv.sustain': 'full sustain, so the decay does nothing.',
          'aenv.release': 'about three seconds, so each note fades under the next.',
          'glide.rate': 'no legato tricks and no slide; notes simply fade in and out.',
        },
        listen: 'notes that come in without an edge and hang on after you let go.',
      },
      {
        title: 'Slow pulse-width movement',
        module: 'mod',
        why: 'A very slow LFO (low-frequency oscillator) moves the pulse width, known as PWM (pulse width modulation), so the held tone keeps changing gently.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 2.5,
          'mod.lfoAmt': 6,
          'mod.lfoRoute': 'direct',
          'mod.toAPw': 'direct',
        },
        notes: {
          'lfo.rate': 'one cycle about every three seconds. The speed of the shimmer.',
          'mod.lfoAmt': 'how far the width moves. More gives a stronger shimmer.',
          'mod.toAPw': 'A’s pulse width always follows the slow LFO.',
        },
        listen:
          'the square slowly narrows and widens, so the tone changes colour without changing pitch or loudness.',
      },
    ],
    context: {
      'oscB.freq':
        'At 5: seven semitones, a fifth above Oscillator A. This is what makes one key sound like an open interval.',
      'mix.oscB':
        'The level of the fifth. Lower it until you only just hear it for a plainer tone.',
      'aenv.attack': 'Nearly a second, so no note starts with an edge.',
      'aenv.release': 'About three seconds: each note fades under the next one.',
      'mod.lfoAmt': 'How far the pulse width moves. More gives a stronger shimmer.',
      'mod.toAPw': 'At DIR, so the slow LFO always moves Oscillator A’s pulse width.',
      'lfo.rate': 'The speed of the shimmer, about one cycle every three seconds.',
      'filter.cutoff': 'Keeps the sound dark. Raise it and the tone gets closer to a reed organ.',
    },
    tweaks: [
      {
        id: 'oscB.freq',
        try: 'Turn down to about 3.6',
        hear: 'The interval becomes a fourth, five semitones, which sounds more open and less settled.',
      },
      {
        id: 'aenv.attack',
        try: 'Compare 5 with 8.5',
        hear: 'At 5 the notes arrive almost at once; at 8.5 each takes about two seconds to arrive and the melody blurs.',
      },
      {
        id: 'mod.lfoAmt',
        try: 'Raise to 8',
        hear: 'The pulse narrows to about a fifth of its cycle at each end of the swing and the tone thins out and fills in again.',
      },
    ],
  },
  {
    id: 'steel-swell-bend',
    name: 'Steel-Style Swell and Bend',
    ref: 'A warm tone that swells in with no attack and bends up into notes, like a pedal steel on a volume pedal',
    artist: 'Ambient pedal steel',
    tags: ['lead', 'ambient', 'slide', '80s'],
    level: 2,
    blurb:
      'Warm, soft tone that swells in without a pick attack and bends up into notes like a pedal steel.',
    how: 'Ambient pedal steel is often played with slow volume swells. This patch copies those two moves. A volume attack of about half a second hides the start of each note, the way a steel player brings the volume pedal up after picking. AUTO glide with RETRIG off does the bend: when you press a new key while holding the last one, the pitch slides up to it inside the same swell, with no new attack. A triangle under a quiet saw keeps the tone warm, and vibrato waits on the mod wheel.',
    bpm: 72,
    riff: [
      [0, 62, 0.6],
      [0.5, 64, 2.6],
      [3.5, 67, 0.6],
      [4, 69, 1.8],
      [6, 66, 0.6],
      [6.4, 67, 0.5],
      [6.8, 64, 1],
    ],
    steps: [
      {
        title: 'A triangle with a little saw',
        module: 'osc',
        why: 'A triangle with a little saw gives a warm tone with a string-like edge.',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': -0.06,
          'oscA.sync': false,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0,
          'oscB.lo': 'normal',
          'oscB.kbd': true,
          'mix.oscA': 5,
          'mix.oscB': 9,
          'mix.noise': 0,
        },
        notes: {
          'oscB.octave': 'carries most of the sound, soft and round.',
          'oscA.octave': 'a hair flat against the triangle, for a slow, gentle beat.',
          'oscA.sync': 'both free and following the keys.',
          'mix.noise':
            'the saw adds the edge of a string. Turn it down for a rounder, flute-like tone.',
        },
        listen: 'a warm tone with a slow beat and a slight edge.',
      },
      {
        title: 'Warm filter that opens with the swell',
        module: 'filter',
        why: 'A warm filter that opens with the swell.',
        set: {
          'filter.cutoff': 4.8,
          'filter.res': 2,
          'filter.kbd': 6,
          'filter.env': 1.5,
          'fenv.attack': 7,
          'fenv.decay': 7,
          'fenv.sustain': 6,
          'fenv.release': 7,
        },
        notes: {
          'filter.cutoff': 'warm and fairly dark.',
          'filter.res': 'a slight peak.',
          'filter.kbd': 'higher notes brighten a little with the line.',
          'fenv.attack':
            'with DECAY 1.0 s, SUSTAIN 6 and RELEASE 1.5 s, a slow filter envelope (ADSR: attack, decay, sustain, release) so the tone brightens slightly as the volume rises.',
        },
        listen: 'notes that open a little in the first half second.',
      },
      {
        title: 'The volume swell',
        module: 'amp',
        why: 'The volume swell hides the start of each note, the way a steel player brings the volume pedal up after picking.',
        set: {
          'aenv.attack': 7,
          'aenv.decay': 6,
          'aenv.sustain': 9,
          'aenv.release': 7,
        },
        notes: {
          'aenv.attack':
            'just over half a second. At 0 you hear a hard start; at 7 each note fades up.',
          'aenv.sustain': 'a small dip to a nearly full held level.',
          'aenv.release': 'notes ring for about a second and a half after you let go.',
        },
        listen: 'no pick sound. Each detached note fades up out of nothing.',
      },
      {
        title: 'Bends with AUTO glide',
        module: 'glide',
        why: 'AUTO glide with RETRIG off does the bend: a new key pressed while the last is held slides up inside the same swell.',
        set: {
          'glide.rate': 3.5,
          'glide.mode': 'auto',
          'mode.retrig': false,
        },
        notes: {
          'glide.rate': 'a slide of about 0.4 s, the speed of the bend.',
          'glide.mode': 'only overlapping notes bend. Detached notes start fresh.',
          'mode.retrig': 'a bent note stays inside the same swell instead of fading in again.',
        },
        listen:
          'in the pattern the E is held into the F sharp, so it bends up a whole tone. Later the A bends down to the G, and the G down to the E.',
      },
      {
        title: 'Vibrato on the mod wheel',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator, a slow wave for moving other controls) adds vibrato on the mod wheel only.',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 6.5,
          'mod.lfoAmt': 1.8,
          'mod.lfoRoute': 'wheel',
          'mod.toAFreq': 'wheel',
          'mod.toBFreq': 'wheel',
        },
        notes: {
          'lfo.rate': 'a smooth, fairly slow vibrato, about four a second.',
          'mod.lfoAmt':
            'the most vibrato the wheel can bring in, about three quarters of a semitone each way.',
          'mod.lfoRoute': 'nothing changes until you push the wheel.',
          'mod.toBFreq': 'both pitches listen to the WHEEL bus and move together.',
        },
        listen: 'add it on the long notes after a bend, as a steel player would with the bar.',
      },
    ],
    context: {
      'aenv.attack': 'The swell. At 0 you hear a hard start; at 7 each note fades up.',
      'aenv.release': 'How long a note rings after you let go.',
      'glide.rate': 'The speed of the bend.',
      'glide.mode': 'AUTO: only overlapping notes bend. Detached notes start fresh.',
      'mode.retrig': 'Off, so a bent note stays inside the same swell instead of fading in again.',
      'mix.oscA': 'The saw adds the edge of a string. Turn it down for a rounder, flute-like tone.',
      'oscA.freq': 'A hair flat against the triangle, for a slow, gentle beat.',
      'mod.lfoAmt': 'The most vibrato the wheel can bring in.',
      'mod.lfoRoute': 'WHEEL, so vibrato is only there when you push the mod wheel.',
    },
    tweaks: [
      {
        id: 'glide.rate',
        try: 'Move between 2 and 5',
        hear: 'From a quick flick up to the note to a slow, sighing bend.',
      },
      {
        id: 'aenv.attack',
        try: 'Compare 5 with 8',
        hear: 'At 5 the swell is short and you hear the start of the note; at 8 it takes over a second and sounds like a volume pedal pushed slowly.',
      },
      {
        id: 'mode.retrig',
        try: 'Switch RETRIG on',
        hear: 'Each bent note fades in again from nothing, so the bend is lost under the swell.',
      },
    ],
  },
  {
    id: 'p1-fade-to-grey-bass',
    name: 'Cold Synth-Pop Bass',
    ref: 'A cool, steady octave bass for the new romantic dance floor of Visage’s "Fade to Grey"',
    artist: 'Visage',
    tags: ['bass', 'new romantic', '80s'],
    level: 1,
    blurb: 'A cool, steady octave bass for the new romantic dance floor.',
    how: 'Two saws an octave apart through a half-closed filter with a quick envelope lift, played in steady octave jumps.',
    bpm: 116,
    riff: [
      [0, 33, 0.3],
      [0.5, 45, 0.3],
      [1, 33, 0.3],
      [1.5, 45, 0.3],
      [2, 29, 0.3],
      [2.5, 41, 0.3],
      [3, 29, 0.3],
      [3.5, 41, 0.3],
      [4, 36, 0.3],
      [4.5, 48, 0.3],
      [5, 36, 0.3],
      [5.5, 48, 0.3],
      [6, 31, 0.3],
      [6.5, 43, 0.3],
      [7, 31, 0.3],
      [7.5, 43, 0.3],
    ],
    steps: [
      {
        title: 'Two saws, an octave apart',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0.1,
          'mix.oscA': 7,
          'mix.oscB': 4,
        },
        notes: {
          'oscA.saw': 'Oscillator A, an octave down.',
          'oscB.freq': 'Oscillator B at the normal octave, a hair sharp.',
        },
        listen: 'a buzzy, full bass.',
      },
      {
        title: 'Snap',
        module: 'filter',
        why: '',
        set: {
          'filter.cutoff': 3.8,
          'filter.res': 2.5,
          'filter.kbd': 5,
          'filter.env': 3.5,
          'fenv.attack': 0,
          'fenv.decay': 4.5,
          'fenv.sustain': 2,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 8,
          'aenv.release': 3,
        },
        notes: {
          'filter.env': 'a dark filter that each note lifts.',
          'fenv.attack': 'a quick lift.',
          'aenv.release': 'notes held full, short tails.',
        },
        listen: 'a cold, steady pulse.',
      },
    ],
    context: {
      'filter.env': 'In this sound: how much each note snaps.',
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Raise to 5',
        hear: 'A brighter, more cutting bass.',
      },
      {
        id: 'oscB.freq',
        try: 'Raise to 0.4',
        hear: 'A wider, chorus-like bass.',
      },
    ],
  },
  {
    id: 'p1-word-up-bass',
    name: 'Funk Synth Bass',
    ref: 'A tight, punchy, slightly squelchy synth bass with a hard attack, as on Cameo’s "Word Up!"',
    artist: 'Cameo',
    tags: ['bass', 'funk', '80s'],
    level: 1,
    blurb: 'A tight, punchy, slightly squelchy funk bass with a hard attack.',
    how: 'A saw and pulse, a resonant filter flicked open by a short envelope, and short notes for the funk.',
    bpm: 110,
    riff: [
      [0, 28, 0.3],
      [0.75, 28, 0.15],
      [1, 31, 0.3],
      [1.5, 33, 0.15],
      [2, 40, 0.15],
      [2.5, 38, 0.3],
      [3, 35, 0.15],
      [3.25, 33, 0.15],
      [3.5, 28, 0.3],
      [4.25, 28, 0.15],
      [4.5, 31, 0.3],
      [5, 33, 0.3],
      [5.5, 35, 0.3],
      [6, 31, 0.3],
      [6.5, 33, 0.3],
    ],
    steps: [
      {
        title: 'Saw and pulse',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': true,
          'oscA.octave': '1',
          'oscA.pw': 3,
          'oscA.freq': 0,
          'mix.oscA': 8,
          'mix.oscB': 0,
        },
      },
      {
        title: 'Funk snap',
        module: 'filter',
        why: '',
        set: {
          'filter.cutoff': 3.2,
          'filter.res': 4.5,
          'filter.kbd': 5,
          'filter.env': 4.5,
          'fenv.attack': 0,
          'fenv.decay': 4.2,
          'fenv.sustain': 1.5,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 6,
          'aenv.release': 2.5,
        },
        listen: 'a quacking, punchy line.',
      },
    ],
    context: {
      'filter.res': 'In this sound: the squelch.',
    },
    tweaks: [
      {
        id: 'filter.res',
        try: 'Raise to 6.5',
        hear: 'A wetter, quackier bass.',
      },
      {
        id: 'fenv.decay',
        try: 'Raise to 5.5',
        hear: 'A longer, rubbery "wow".',
      },
    ],
  },
  {
    id: 'p1-flat-beat-bass',
    name: 'Wobbly Rubber Bass',
    ref: 'Mr. Oizo’s "Flat Beat" bass: fat, rubbery and never still, the tone opening and shutting',
    artist: 'Mr. Oizo',
    tags: ['bass', 'french house', '90s', 'wobble'],
    level: 2,
    blurb:
      'A fat, rubbery bass whose tone opens and shuts under each note, the hook of late-90s French house.',
    how: 'Two detuned saws through a low, resonant filter, and the LFO routed DIRECT to the filter, so the cutoff wobbles under every held note. The pitch stays still: all the bend is in the filter.',
    bpm: 102,
    riff: [
      [0, 31, 1.9],
      [2, 31, 0.95],
      [3, 34, 0.95],
      [4, 31, 1.9],
      [6, 29, 0.95],
      [7, 31, 0.95],
    ],
    steps: [
      {
        title: 'Fat saws',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': 0.15,
          'mix.oscA': 7,
          'mix.oscB': 6,
          'filter.cutoff': 3,
          'filter.res': 5,
          'filter.kbd': 3,
          'filter.env': 1.5,
          'fenv.attack': 0,
          'fenv.decay': 5,
          'fenv.sustain': 5,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 10,
          'aenv.release': 3,
        },
      },
      {
        title: 'Wobble',
        module: 'mod',
        why: '',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 5.2,
          'mod.lfoAmt': 6,
          'mod.lfoRoute': 'direct',
          'mod.toFilter': 'direct',
        },
        notes: {
          'lfo.rate': 'a little under two wobbles a second.',
          'mod.toFilter': 'the LFO sweeps the cutoff a couple of octaves.',
        },
        listen: 'a fat, rubbery "wow-wow".',
      },
    ],
    context: {
      'mod.lfoAmt': 'In this sound: how far the wobble swings.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Raise to 6',
        hear: 'A faster, sillier wobble.',
      },
      {
        id: 'mod.lfoAmt',
        try: 'Raise to 8',
        hear: 'A huge, swooping wobble.',
      },
    ],
  },
  {
    id: 'p1-egypt-bass',
    name: 'Electro 808 Bass',
    ref: 'A deep, booming electro bass with a punchy start, made for car speakers like Egyptian Lover’s "Egypt, Egypt"',
    artist: 'Egyptian Lover',
    tags: ['bass', 'electro', '80s', 'miami'],
    level: 1,
    blurb: 'A deep, booming, electro bass with a punchy start, made to move car speakers.',
    how: 'A triangle for the boom and a quiet square wave an octave above it for the edge, both through a low filter. The filter envelope is routed to the pitch of both oscillators, so each note starts about three semitones sharp and drops into place: that is the punch.',
    bpm: 128,
    riff: [
      [0, 28, 0.525],
      [0.75, 28, 0.175],
      [1.5, 28, 0.35],
      [2.5, 31, 0.35],
      [3, 33, 0.35],
      [3.5, 35, 0.35],
      [4, 28, 0.525],
      [4.75, 28, 0.175],
      [5.5, 38, 0.35],
      [6.5, 35, 0.35],
      [7, 33, 0.35],
      [7.5, 31, 0.35],
    ],
    steps: [
      {
        title: 'Boom',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '0',
          'oscB.freq': 0,
          'mix.oscA': 3,
          'mix.oscB': 9,
          'filter.cutoff': 3.5,
          'filter.res': 0,
          'filter.kbd': 2,
          'filter.env': 1,
          'fenv.attack': 0,
          'fenv.decay': 3.8,
          'fenv.sustain': 0,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 6,
          'aenv.sustain': 5,
          'aenv.release': 4,
        },
      },
      {
        title: 'Punch',
        module: 'mod',
        why: '',
        set: {
          'mod.envAmt': 3.5,
          'mod.envRoute': 'direct',
          'mod.toAFreq': 'direct',
          'mod.toBFreq': 'direct',
        },
        notes: {
          'mod.toBFreq': 'the filter envelope kicks both pitches up at the start.',
        },
        listen: 'a booming, punchy electro bass.',
      },
    ],
    context: {
      'mod.envAmt': 'In this sound: the size of the punch.',
    },
    tweaks: [
      {
        id: 'mod.envAmt',
        try: 'Raise to 5',
        hear: 'A clicky, laser-like punch.',
      },
      {
        id: 'aenv.decay',
        try: 'Raise to 7.5',
        hear: 'A long, 808-style boom.',
      },
    ],
  },
  {
    id: 'p1-thriller-bass',
    name: 'Sequencer-Tight Pop Bass',
    ref: 'A tight, bubbling synth bass, sequencer-precise but funky, the engine of Michael Jackson’s "Thriller"',
    artist: 'Michael Jackson',
    tags: ['bass', 'pop', 'funk', '80s'],
    level: 2,
    blurb:
      'A tight, bright, bubbling synth bass, precise as a sequencer but played with a funk feel.',
    how: 'A pulse with a saw an octave up, a short and resonant filter pluck, and staccato notes.',
    bpm: 118,
    riff: [
      [0, 37, 0.275],
      [0.5, 37, 0.275],
      [1, 49, 0.138],
      [1.25, 37, 0.138],
      [1.5, 35, 0.275],
      [2.25, 35, 0.138],
      [2.5, 47, 0.138],
      [2.75, 35, 0.138],
      [3, 33, 0.275],
      [3.75, 33, 0.138],
      [4, 35, 0.275],
      [4.5, 37, 0.275],
      [5, 37, 0.275],
      [5.5, 37, 0.275],
      [6, 49, 0.138],
      [6.25, 37, 0.138],
      [6.5, 35, 0.275],
      [7.25, 35, 0.138],
      [7.5, 40, 0.275],
      [8, 42, 0.275],
      [8.5, 44, 0.275],
    ],
    steps: [
      {
        title: 'Bright bass',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 4,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0,
          'mix.oscA': 7,
          'mix.oscB': 4,
          'filter.cutoff': 3.6,
          'filter.res': 4,
          'filter.kbd': 6,
          'filter.env': 4,
          'fenv.attack': 0,
          'fenv.decay': 4,
          'fenv.sustain': 1,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 4.6,
          'aenv.sustain': 4,
          'aenv.release': 2.5,
        },
        listen: 'a crisp, bouncing bass.',
      },
    ],
    context: {
      'filter.res': 'In this sound: the bubble.',
    },
    tweaks: [
      {
        id: 'filter.res',
        try: 'Raise to 6',
        hear: 'A rubbery, wetter bass.',
      },
      {
        id: 'filter.cutoff',
        try: 'Lower to 2.8',
        hear: 'A darker, more menacing groove.',
      },
    ],
  },
  {
    id: 'p1-super-freak-bass',
    name: 'Punk-Funk Synth Bass',
    ref: 'A fat, jumpy bass with a quick filter thump, for early-1980s punk-funk',
    artist: 'Punk-funk',
    tags: ['bass', 'funk', '80s'],
    level: 1,
    blurb: 'A fat, jumpy, rhythm-section bass with a quick filter thump.',
    how: 'Two saws, a low filter and a quick envelope thump, played tight.',
    bpm: 132,
    riff: [
      [0, 33, 0.3],
      [0.5, 33, 0.15],
      [0.75, 33, 0.15],
      [1.5, 33, 0.15],
      [1.75, 36, 0.15],
      [2.25, 33, 0.15],
      [2.5, 31, 0.3],
      [3, 33, 0.3],
      [4, 33, 0.3],
      [4.5, 33, 0.15],
      [4.75, 33, 0.15],
      [5.5, 40, 0.15],
      [5.75, 38, 0.15],
      [6.25, 36, 0.15],
      [6.5, 35, 0.3],
      [7, 31, 0.3],
      [7.5, 33, 0.3],
    ],
    steps: [
      {
        title: 'Fat',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': -0.1,
          'mix.oscA': 7,
          'mix.oscB': 6,
          'filter.cutoff': 3.4,
          'filter.res': 2.5,
          'filter.kbd': 5,
          'filter.env': 3.5,
          'fenv.attack': 0,
          'fenv.decay': 4.4,
          'fenv.sustain': 2,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 7,
          'aenv.release': 2.5,
        },
        listen: 'a fat, punchy funk bass.',
      },
    ],
    context: {
      'oscB.freq': 'In this sound: the slight detune that fattens it.',
    },
    tweaks: [
      {
        id: 'filter.env',
        try: 'Raise to 5',
        hear: 'A spitting, brighter thump.',
      },
      {
        id: 'oscB.freq',
        try: 'Lower to -0.3',
        hear: 'A wider, churning bass.',
      },
    ],
  },
  {
    id: 'p1-let-the-music-play',
    name: 'Freestyle Bass',
    ref: 'A bouncing, syncopated electro bass, the heartbeat of Shannon’s "Let the Music Play" and 1980s freestyle',
    artist: 'Shannon',
    tags: ['bass', 'freestyle', 'electro', '80s'],
    level: 2,
    blurb: 'A bouncing, syncopated electro bass, the heartbeat of 80s freestyle.',
    how: 'A saw and a narrow pulse with a plucky resonant filter. Retrigger on keeps every note punchy even when they overlap.',
    bpm: 116,
    riff: [
      [0, 31, 0.45],
      [0.75, 31, 0.15],
      [1.5, 31, 0.3],
      [2, 34, 0.45],
      [2.75, 36, 0.15],
      [3.5, 31, 0.3],
      [4, 27, 0.45],
      [4.75, 27, 0.15],
      [5.5, 27, 0.3],
      [6, 29, 0.45],
      [6.75, 31, 0.15],
      [7.5, 29, 0.3],
    ],
    steps: [
      {
        title: 'Bouncing',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': true,
          'oscA.pw': 2.5,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'mix.oscA': 8,
          'mix.oscB': 0,
          'filter.cutoff': 3.4,
          'filter.res': 4,
          'filter.kbd': 5,
          'filter.env': 4,
          'fenv.attack': 0,
          'fenv.decay': 4.6,
          'fenv.sustain': 1,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 5,
          'aenv.release': 2.5,
          'mode.retrig': true,
        },
        notes: {
          'mode.retrig': 'every note restarts both envelopes.',
        },
        listen: 'a syncopated, springy bass.',
      },
    ],
    context: {
      'mode.retrig': 'In this sound: keeps each note punchy.',
    },
    tweaks: [
      {
        id: 'oscA.pw',
        try: 'Raise to 5',
        hear: 'A rounder, square bass.',
      },
      {
        id: 'filter.res',
        try: 'Raise to 6',
        hear: 'A bubblier bass.',
      },
    ],
  },
  {
    id: 'p1-turbo-killer-bass',
    name: 'Darksynth Driving Bass',
    ref: 'A relentless, aggressive sixteenth-note bass for horror-tinged synthwave, as in Carpenter Brut’s "Turbo Killer"',
    artist: 'Carpenter Brut',
    tags: ['bass', 'darksynth', '2010s', 'driving'],
    level: 1,
    blurb: 'A relentless, aggressive sixteenth-note bass for horror-tinged synthwave.',
    how: 'Two saws, slightly detuned, through a resonant filter with a punchy envelope, in nonstop sixteenths.',
    bpm: 118,
    riff: [
      [0, 28, 0.125],
      [0.25, 28, 0.125],
      [0.5, 40, 0.125],
      [0.75, 28, 0.125],
      [1, 28, 0.125],
      [1.25, 28, 0.125],
      [1.5, 40, 0.125],
      [1.75, 28, 0.125],
      [2, 28, 0.125],
      [2.25, 28, 0.125],
      [2.5, 40, 0.125],
      [2.75, 28, 0.125],
      [3, 28, 0.125],
      [3.25, 28, 0.125],
      [3.5, 40, 0.125],
      [3.75, 28, 0.125],
      [4, 24, 0.125],
      [4.25, 24, 0.125],
      [4.5, 36, 0.125],
      [4.75, 24, 0.125],
      [5, 24, 0.125],
      [5.25, 24, 0.125],
      [5.5, 36, 0.125],
      [5.75, 24, 0.125],
      [6, 26, 0.125],
      [6.25, 26, 0.125],
      [6.5, 38, 0.125],
      [6.75, 26, 0.125],
      [7, 26, 0.125],
      [7.25, 26, 0.125],
      [7.5, 38, 0.125],
      [7.75, 26, 0.125],
    ],
    steps: [
      {
        title: 'Aggressive saws',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': 0.2,
          'mix.oscA': 7,
          'mix.oscB': 7,
          'filter.cutoff': 3.8,
          'filter.res': 3.5,
          'filter.kbd': 4,
          'filter.env': 3.5,
          'fenv.attack': 0,
          'fenv.decay': 3.8,
          'fenv.sustain': 2,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 7,
          'aenv.release': 2.5,
        },
        listen: 'a driving, menacing pulse.',
      },
    ],
    context: {
      'filter.env': 'In this sound: how hard each sixteenth bites.',
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Sweep from 3 to 6',
        hear: 'The darksynth build.',
      },
      {
        id: 'oscB.freq',
        try: 'Raise to 0.5',
        hear: 'A wider, nastier bass.',
      },
    ],
  },
  {
    id: 'p1-seventeen-bass',
    name: 'Cold Electroclash Bass',
    ref: 'A plain, cold, droning analogue bass, as unfussy as the one on Ladytron’s "Seventeen"',
    artist: 'Ladytron',
    tags: ['bass', 'electroclash', '2000s', 'cold'],
    level: 1,
    blurb: 'A plain, cold, droning analog bass, deliberately unfussy.',
    how: 'A single saw through a mid-dark filter with very little movement: the cold, minimalist bass of electroclash.',
    bpm: 120,
    riff: [
      [0, 29, 0.8],
      [1, 29, 0.4],
      [1.5, 29, 0.4],
      [2, 32, 0.8],
      [3, 34, 0.8],
      [4, 37, 0.8],
      [5, 37, 0.4],
      [5.5, 37, 0.4],
      [6, 36, 0.8],
      [7, 32, 0.8],
    ],
    steps: [
      {
        title: 'Plain',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'mix.oscA': 8,
          'mix.oscB': 0,
          'filter.cutoff': 3.8,
          'filter.res': 1.5,
          'filter.kbd': 4,
          'filter.env': 1.5,
          'fenv.attack': 0,
          'fenv.decay': 5,
          'fenv.sustain': 4,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 9,
          'aenv.release': 3,
        },
        listen: 'a deadpan, cold drone of a bass.',
      },
    ],
    context: {
      'filter.cutoff': 'In this sound: the coldness.',
    },
    tweaks: [
      {
        id: 'filter.res',
        try: 'Raise to 4',
        hear: 'A slight edge.',
      },
      {
        id: 'oscA.pulse',
        try: 'Switch on',
        hear: 'A hollower, buzzier bass.',
      },
    ],
  },
  {
    id: 'p1-outstanding-bass',
    name: 'Slow-Jam Synth Bass',
    ref: 'A round, smooth synth bass sliding between notes, the slow-jam groove of The Gap Band’s "Outstanding"',
    artist: 'The Gap Band',
    tags: ['bass', 'funk', 'soul', '80s', 'smooth'],
    level: 2,
    blurb:
      'A round, gliding, smooth synth bass that slides between notes, the slow-jam sound of 80s funk.',
    how: 'A triangle and a saw, a soft filter, and GLIDE in AUTO so only legato notes slide.',
    bpm: 96,
    riff: [
      [0, 27, 1.05],
      [1, 39, 0.55],
      [1.5, 37, 0.55],
      [2, 34, 1.05],
      [3, 32, 0.55],
      [3.5, 34, 0.55],
      [4, 30, 1.05],
      [5, 42, 0.55],
      [5.5, 41, 0.55],
      [6, 37, 1.05],
      [7, 34, 0.98],
    ],
    steps: [
      {
        title: 'Round',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': 0,
          'mix.oscA': 5,
          'mix.oscB': 8,
          'filter.cutoff': 3.4,
          'filter.res': 1.5,
          'filter.kbd': 4,
          'filter.env': 2,
          'fenv.attack': 0,
          'fenv.decay': 5.5,
          'fenv.sustain': 3,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 9,
          'aenv.release': 3.5,
        },
      },
      {
        title: 'Slides',
        module: 'glide',
        why: '',
        set: {
          'glide.rate': 3,
          'glide.mode': 'auto',
        },
        notes: {
          'glide.mode': 'AUTO glides only when notes overlap.',
        },
        listen: 'a warm bass that slides into the joined notes.',
      },
    ],
    context: {
      'glide.mode': 'In this sound: AUTO slides only on joined notes.',
    },
    tweaks: [
      {
        id: 'glide.mode',
        try: 'Switch to NORMAL',
        hear: 'Every note slides.',
      },
      {
        id: 'glide.rate',
        try: 'Raise to 4.5',
        hear: 'Lazier, deeper slides.',
      },
    ],
  },
  {
    id: 'p1-vienna-solo',
    name: 'Soaring Synth Solo',
    ref: 'The soaring, melancholy synth solo from Ultravox’s "Vienna", with a light vibrato all the way through',
    artist: 'Ultravox',
    tags: ['lead', 'new romantic', '80s', 'solo'],
    level: 2,
    blurb: 'A soaring, singing, slightly melancholy solo lead with a light, steady vibrato.',
    how: 'Two saws, a medium-bright filter, a little glide, and the LFO lightly on both pitches for vibrato. The LFO is on the DIRECT bus, so the vibrato is there from the start of every note.',
    bpm: 66,
    riff: [
      [0, 72, 1.05],
      [1, 74, 0.55],
      [1.5, 75, 0.55],
      [2, 79, 2.05],
      [4, 77, 1.05],
      [5, 75, 1.05],
      [6, 74, 2.05],
      [8, 72, 1.05],
      [9, 70, 1.05],
      [10, 72, 3.98],
    ],
    steps: [
      {
        title: 'Singing',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0.1,
          'mix.oscA': 7,
          'mix.oscB': 6,
          'filter.cutoff': 5.6,
          'filter.res': 2.5,
          'filter.kbd': 6,
          'filter.env': 2,
          'fenv.attack': 2,
          'fenv.decay': 6,
          'fenv.sustain': 5,
          'fenv.release': 4,
          'aenv.attack': 1.5,
          'aenv.decay': 6,
          'aenv.sustain': 9,
          'aenv.release': 5,
        },
      },
      {
        title: 'Vibrato and glide',
        module: 'mod',
        why: '',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 6.9,
          'mod.lfoAmt': 1.1,
          'mod.lfoRoute': 'direct',
          'mod.toAFreq': 'direct',
          'mod.toBFreq': 'direct',
          'glide.rate': 2,
          'glide.mode': 'normal',
        },
        notes: {
          'mod.toBFreq': 'a small vibrato on both oscillators.',
        },
        listen: 'a soaring, aching solo.',
      },
    ],
    context: {
      'mod.lfoAmt': 'In this sound: the depth of the vibrato.',
    },
    tweaks: [
      {
        id: 'mod.lfoAmt',
        try: 'Raise to 1.8',
        hear: 'A wider, more emotional vibrato.',
      },
      {
        id: 'glide.rate',
        try: 'Raise to 3.5',
        hear: 'More dramatic slides.',
      },
    ],
  },
  {
    id: 'p1-tom-sawyer-growl',
    name: 'Poly-Mod Growl Lead',
    ref: 'A low, snarling lead wobbled by its own second oscillator, the growl Geddy Lee opens Rush’s "Tom Sawyer" with',
    artist: 'Rush',
    tags: ['lead', 'prog rock', '80s', 'poly-mod'],
    level: 3,
    blurb:
      "A growling, snarling, low lead from Oscillator B modulating the filter and Oscillator A's pitch, the famous wobbling growl.",
    how: "Oscillator B, set low and just off the note, is routed both to the filter and to Oscillator A's pitch. The beating between them makes the growl; the filter envelope sweeps it on each note.",
    bpm: 88,
    riff: [
      [0, 40, 2.05],
      [2, 43, 1.05],
      [3, 45, 1.05],
      [4, 40, 2.05],
      [6, 38, 1.05],
      [7, 35, 0.98],
    ],
    steps: [
      {
        title: 'Low saw',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 5,
          'oscB.octave': '1',
          'oscB.freq': 0.3,
          'mix.oscA': 8,
          'mix.oscB': 4,
          'filter.cutoff': 3.4,
          'filter.res': 4,
          'filter.kbd': 4,
          'filter.env': 4,
          'fenv.attack': 3.5,
          'fenv.decay': 6,
          'fenv.sustain': 4,
          'fenv.release': 4,
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 10,
          'aenv.release': 3.5,
        },
      },
      {
        title: 'Poly-mod growl',
        module: 'mod',
        why: '',
        set: {
          'mod.oscBAmt': 4,
          'mod.oscBRoute': 'direct',
          'mod.toFilter': 'direct',
          'mod.toAFreq': 'direct',
        },
        notes: {
          'mod.toAFreq': "Oscillator B shakes the cutoff and Oscillator A's pitch.",
        },
        listen: 'a deep, snarling, wobbling growl.',
      },
    ],
    context: {
      'mod.oscBAmt': 'In this sound: how much Oscillator B roughs up the tone.',
      'oscB.freq': 'In this sound: how fast the growl beats.',
    },
    tweaks: [
      {
        id: 'oscB.freq',
        try: 'Raise to 0.8',
        hear: 'A faster, angrier growl.',
      },
      {
        id: 'mod.oscBAmt',
        try: 'Raise to 6',
        hear: 'A metallic, ripping snarl.',
      },
    ],
  },
  {
    id: 'p1-rockit-scratch',
    name: 'Scratch-Era Electro Lead',
    ref: 'A biting, robotic synced stab, the synth hook of Herbie Hancock’s "Rockit"',
    artist: 'Herbie Hancock',
    tags: ['lead', 'electro', '80s', 'hip-hop'],
    level: 2,
    blurb: 'A biting, robotic, synced lead stab, the electro-funk hook that met turntablism.',
    how: 'Oscillator A synced to B, with the filter envelope routed to A\'s pitch so each note starts with a sync "zip".',
    bpm: 100,
    riff: [
      [0, 64, 0.15],
      [0.25, 64, 0.15],
      [1, 67, 0.15],
      [1.25, 64, 0.15],
      [2, 62, 0.3],
      [2.5, 64, 0.3],
      [3.5, 64, 0.15],
      [3.75, 64, 0.15],
      [4.5, 71, 0.15],
      [4.75, 69, 0.15],
      [5, 67, 0.3],
      [5.5, 64, 0.3],
      [6, 62, 1.2],
    ],
    steps: [
      {
        title: 'Sync',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': true,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0,
          'mix.oscA': 8,
          'mix.oscB': 0,
          'filter.cutoff': 6,
          'filter.res': 2,
          'filter.kbd': 6,
          'filter.env': 1.5,
          'fenv.attack': 0,
          'fenv.decay': 4.6,
          'fenv.sustain': 0,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 6,
          'aenv.release': 2.5,
        },
        notes: {
          'oscA.sync': 'A synced to B.',
        },
      },
      {
        title: 'Zip',
        module: 'mod',
        why: '',
        set: {
          'mod.envAmt': 6,
          'mod.envRoute': 'direct',
          'mod.toAFreq': 'direct',
        },
        notes: {
          'mod.toAFreq': "the filter envelope sweeps A's pitch: the sync zip.",
        },
        listen: 'robotic "zip" stabs.',
      },
    ],
    context: {
      'mod.envAmt': 'In this sound: how far each zip sweeps.',
    },
    tweaks: [
      {
        id: 'mod.envAmt',
        try: 'Raise to 8',
        hear: 'A bigger, screaming zip.',
      },
      {
        id: 'fenv.decay',
        try: 'Raise to 5.5',
        hear: 'A slower, sweeping zip.',
      },
    ],
  },
  {
    id: 'p1-midnight-city-lead',
    name: 'Wailing Synth Hook',
    ref: 'A bright, wailing, slightly distorted lead that sounds half like a voice, for 2010s synth-pop',
    artist: '2010s synth-pop',
    tags: ['lead', 'synth-pop', '2010s', 'hook'],
    level: 2,
    blurb: 'A bright, wailing, slightly distorted lead that sounds half like a voice.',
    how: "A saw and pulse with resonance, and the filter envelope routed lightly to Oscillator A's pitch. Each note starts a little under a semitone sharp and falls into tune in about a tenth of a second, which is the cry in it.",
    bpm: 105,
    riff: [
      [0, 73, 0.637],
      [0.75, 71, 0.637],
      [1.5, 73, 0.425],
      [2, 76, 0.637],
      [2.75, 73, 0.637],
      [3.5, 71, 0.425],
      [4, 69, 0.637],
      [4.75, 71, 0.637],
      [5.5, 73, 0.425],
      [6, 71, 0.85],
      [7, 68, 0.85],
    ],
    steps: [
      {
        title: 'Wail',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': true,
          'oscA.pw': 3.5,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'mix.oscA': 9,
          'mix.oscB': 0,
          'filter.cutoff': 5.8,
          'filter.res': 4.5,
          'filter.kbd': 6,
          'filter.env': 1.5,
          'fenv.attack': 0,
          'fenv.decay': 4.8,
          'fenv.sustain': 0,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 9,
          'aenv.release': 4,
        },
      },
      {
        title: 'The cry',
        module: 'mod',
        why: '',
        set: {
          'mod.envAmt': 1.8,
          'mod.envRoute': 'direct',
          'mod.toAFreq': 'direct',
        },
        notes: {
          'mod.toAFreq': 'each note starts a little sharp and falls into tune, like a voice.',
        },
        listen: 'a wailing, vocal hook.',
      },
    ],
    context: {
      'mod.envAmt': 'In this sound: how far each note falls into tune.',
    },
    tweaks: [
      {
        id: 'mod.envAmt',
        try: 'Raise to 2.8',
        hear: 'A bigger, cartoonish yelp.',
      },
      {
        id: 'filter.res',
        try: 'Raise to 6',
        hear: 'A more vocal, ringing wail.',
      },
    ],
  },
  {
    id: 'p1-mother-we-share',
    name: 'Bright Indie Synth Lead',
    ref: 'A bright, chiming pluck-lead that cuts through like a bell, as on CHVRCHES’ "The Mother We Share"',
    artist: 'CHVRCHES',
    tags: ['lead', 'synth-pop', '2010s', 'indie'],
    level: 1,
    blurb: 'A bright, chiming, plucky lead that cuts through like a bell.',
    how: 'A narrow pulse with a saw an octave up, a plucky filter and a short sustain.',
    bpm: 116,
    riff: [
      [0, 76, 0.3],
      [0.5, 76, 0.3],
      [1, 74, 0.3],
      [1.5, 76, 0.3],
      [2.5, 71, 0.3],
      [3, 73, 0.3],
      [3.5, 76, 0.3],
      [4, 78, 0.3],
      [4.5, 76, 0.3],
      [5, 74, 0.3],
      [5.5, 71, 0.3],
      [6.5, 69, 0.3],
      [7, 71, 0.6],
    ],
    steps: [
      {
        title: 'Chiming',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 2.5,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '3',
          'oscB.freq': 0,
          'mix.oscA': 7,
          'mix.oscB': 4,
          'filter.cutoff': 5.4,
          'filter.res': 2,
          'filter.kbd': 7,
          'filter.env': 3,
          'fenv.attack': 0,
          'fenv.decay': 4.8,
          'fenv.sustain': 2,
          'fenv.release': 3.5,
          'aenv.attack': 0,
          'aenv.decay': 5.5,
          'aenv.sustain': 4,
          'aenv.release': 4,
        },
        listen: 'a bright, glassy, plucked hook.',
      },
    ],
    context: {
      'oscB.octave': 'In this sound: the octave above that chimes.',
    },
    tweaks: [
      {
        id: 'filter.env',
        try: 'Raise to 4.5',
        hear: 'A sharper, brighter pluck.',
      },
      {
        id: 'aenv.sustain',
        try: 'Raise to 8',
        hear: 'A sustained, singing lead.',
      },
    ],
  },
  {
    id: 'p1-eple-lead',
    name: 'Playful Pitch-Drop Lead',
    ref: 'A cheerful, bouncy lead with a little downward blip on each note, from Röyksopp’s "Eple"',
    artist: 'Röyksopp',
    tags: ['lead', 'downtempo', '2000s', 'playful'],
    level: 2,
    blurb: 'A bouncy, cheerful lead with a little downward blip at the start of each note.',
    how: "A square with the filter envelope routed to Oscillator A's pitch, but tiny, and the envelope short: every note blips into place.",
    bpm: 100,
    riff: [
      [0, 67, 0.35],
      [0.5, 71, 0.35],
      [1, 74, 0.7],
      [2, 72, 0.35],
      [2.5, 71, 0.35],
      [3, 69, 0.7],
      [4, 67, 0.35],
      [4.5, 64, 0.35],
      [5, 67, 0.35],
      [5.5, 69, 0.35],
      [6, 71, 1.4],
    ],
    steps: [
      {
        title: 'Square',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'mix.oscA': 8,
          'mix.oscB': 0,
          'filter.cutoff': 5.2,
          'filter.res': 1.5,
          'filter.kbd': 6,
          'filter.env': 2,
          'fenv.attack': 0,
          'fenv.decay': 3.6,
          'fenv.sustain': 0,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 6,
          'aenv.release': 3.5,
        },
      },
      {
        title: 'Blip',
        module: 'mod',
        why: '',
        set: {
          'mod.envAmt': 2.5,
          'mod.envRoute': 'direct',
          'mod.toAFreq': 'direct',
        },
        notes: {
          'mod.toAFreq': 'a quick pitch blip at the start of each note.',
        },
        listen: 'a cheerful, blipping melody.',
      },
    ],
    context: {
      'mod.envAmt': 'In this sound: the size of the blip.',
    },
    tweaks: [
      {
        id: 'mod.envAmt',
        try: 'Raise to 4',
        hear: 'A cartoon "boing".',
      },
      {
        id: 'fenv.decay',
        try: 'Raise to 4.8',
        hear: 'A slower, swooping blip.',
      },
    ],
  },
  {
    id: 'p1-inspector-norse',
    name: 'Cosmic Disco Lead',
    ref: 'Sunny cosmic disco in one voice: the bright, squelchy, gliding lead of Todd Terje’s "Inspector Norse"',
    artist: 'Todd Terje',
    tags: ['lead', 'cosmic disco', '2010s'],
    level: 1,
    blurb: 'A bright, happy, slightly squelchy lead with a short glide, for sunny cosmic disco.',
    how: 'A saw and a pulse, a resonant filter with a gentle envelope, and a touch of glide.',
    bpm: 116,
    riff: [
      [0, 72, 0.375],
      [0.5, 74, 0.375],
      [1, 76, 0.375],
      [1.5, 79, 0.75],
      [2.5, 76, 0.375],
      [3, 74, 0.375],
      [3.5, 72, 0.375],
      [4, 69, 0.375],
      [4.5, 72, 0.75],
      [5.5, 74, 0.375],
      [6, 76, 0.375],
      [6.5, 74, 0.375],
      [7, 72, 0.75],
    ],
    steps: [
      {
        title: 'Sunny',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': true,
          'oscA.pw': 4,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'mix.oscA': 8,
          'mix.oscB': 0,
          'filter.cutoff': 5,
          'filter.res': 3.5,
          'filter.kbd': 6,
          'filter.env': 2.5,
          'fenv.attack': 0,
          'fenv.decay': 5,
          'fenv.sustain': 3,
          'fenv.release': 3.5,
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 7,
          'aenv.release': 3.5,
          'glide.rate': 1.8,
          'glide.mode': 'normal',
        },
        listen: 'a happy, gliding melody.',
      },
    ],
    context: {
      'glide.rate': 'In this sound: the little slides.',
    },
    tweaks: [
      {
        id: 'filter.res',
        try: 'Raise to 5.5',
        hear: 'A squelchier, funkier lead.',
      },
      {
        id: 'glide.rate',
        try: 'Raise to 3',
        hear: 'More slippery.',
      },
    ],
  },
  {
    id: 'p1-crimewave-chip',
    name: 'Glitchy Chip Lead',
    ref: 'A raw, glitchy square lead like a hacked games console, the noise of Crystal Castles’ "Crimewave"',
    artist: 'Crystal Castles',
    tags: ['lead', 'chiptune', '2000s', 'glitch'],
    level: 2,
    blurb: 'A raw, glitchy square-wave lead, like a hacked games console.',
    how: "A thin pulse, the filter open, and the LFO pulse routed to Oscillator A's pulse width, so the tone flickers harshly.",
    bpm: 120,
    riff: [
      [0, 76, 0.138],
      [0.25, 79, 0.138],
      [0.5, 83, 0.138],
      [0.75, 88, 0.138],
      [1, 83, 0.138],
      [1.25, 79, 0.138],
      [1.5, 76, 0.138],
      [1.75, 71, 0.138],
      [2, 74, 0.138],
      [2.25, 78, 0.138],
      [2.5, 81, 0.138],
      [2.75, 86, 0.138],
      [3, 81, 0.138],
      [3.25, 78, 0.138],
      [3.5, 74, 0.138],
      [3.75, 69, 0.138],
      [4, 72, 0.138],
      [4.25, 76, 0.138],
      [4.5, 79, 0.138],
      [4.75, 84, 0.138],
      [5, 79, 0.138],
      [5.25, 76, 0.138],
      [5.5, 72, 0.138],
      [5.75, 67, 0.138],
      [6, 71, 0.138],
      [6.25, 74, 0.138],
      [6.5, 78, 0.138],
      [6.75, 83, 0.138],
      [7, 78, 0.138],
      [7.25, 74, 0.138],
      [7.5, 71, 0.138],
      [7.75, 66, 0.138],
    ],
    steps: [
      {
        title: 'Raw pulse',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 2,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'mix.oscA': 7,
          'mix.oscB': 0,
          'filter.cutoff': 8,
          'filter.res': 0,
          'filter.kbd': 5,
          'filter.env': 0,
          'aenv.attack': 0,
          'aenv.decay': 4.5,
          'aenv.sustain': 4,
          'aenv.release': 2,
        },
      },
      {
        title: 'Flicker',
        module: 'mod',
        why: '',
        set: {
          'lfo.pulse': true,
          'lfo.tri': false,
          'lfo.saw': false,
          'lfo.rate': 8.5,
          'mod.lfoAmt': 6,
          'mod.lfoRoute': 'direct',
          'mod.toAPw': 'direct',
        },
        notes: {
          'mod.toAPw': 'the pulse width jumps back and forth.',
        },
        listen: 'a harsh, glitchy, flickering arpeggio.',
      },
    ],
    context: {
      'mod.lfoAmt': 'In this sound: how hard the pulse width flickers.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Raise to 9.5',
        hear: 'A buzzing, broken flicker.',
      },
      {
        id: 'oscA.pw',
        try: 'Raise to 5',
        hear: 'A rounder, square chip.',
      },
    ],
  },
  {
    id: 'p1-video-killed-lead',
    name: 'Bright Radio Hook',
    ref: 'A sparkly lead with a slight vibrato, cheerfully late-1970s, as on The Buggles’ "Video Killed the Radio Star"',
    artist: 'The Buggles',
    tags: ['lead', 'new wave', '70s', 'pop'],
    level: 1,
    blurb: 'A bright, sparkly lead with a slight vibrato, cheerful and very late-70s.',
    how: 'A saw with a pulse an octave up, a fairly open filter, and a small vibrato.',
    bpm: 132,
    riff: [
      [0, 76, 0.35],
      [0.5, 78, 0.35],
      [1, 80, 0.35],
      [1.5, 83, 0.35],
      [2, 81, 0.7],
      [3, 80, 0.35],
      [3.5, 78, 0.35],
      [4, 76, 0.35],
      [4.5, 78, 0.35],
      [5, 80, 0.35],
      [5.5, 76, 0.35],
      [6, 78, 1.4],
    ],
    steps: [
      {
        title: 'Bright',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 3,
          'oscB.octave': '3',
          'oscB.freq': 0,
          'mix.oscA': 7,
          'mix.oscB': 4,
          'filter.cutoff': 6.2,
          'filter.res': 1.5,
          'filter.kbd': 6,
          'filter.env': 1.5,
          'fenv.attack': 0,
          'fenv.decay': 5,
          'fenv.sustain': 4,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 7,
          'aenv.release': 3.5,
        },
      },
      {
        title: 'Vibrato',
        module: 'mod',
        why: '',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 7.2,
          'mod.lfoAmt': 1,
          'mod.lfoRoute': 'direct',
          'mod.toAFreq': 'direct',
          'mod.toBFreq': 'direct',
        },
        listen: 'a perky, sparkling hook.',
      },
    ],
    context: {
      'mod.lfoAmt': 'In this sound: the vibrato.',
    },
    tweaks: [
      {
        id: 'mod.lfoAmt',
        try: 'Set to 0',
        hear: 'A straight, cleaner hook.',
      },
      {
        id: 'oscB.pw',
        try: 'Raise to 5',
        hear: 'A rounder sparkle.',
      },
    ],
  },
  {
    id: 'p1-kids-in-america',
    name: 'Pumping New Wave Lead',
    ref: 'A buzzy, pumping eighth-note synth line that drives Kim Wilde’s "Kids in America"',
    artist: 'Kim Wilde',
    tags: ['lead', 'new wave', '80s', 'pop'],
    level: 1,
    blurb: 'A pumping, buzzy, driving eighth-note lead, all energy.',
    how: 'Two saws with a quick filter blip on every eighth note.',
    bpm: 150,
    riff: [
      [0, 64, 0.275],
      [0.5, 64, 0.275],
      [1, 64, 0.275],
      [1.5, 64, 0.275],
      [2, 62, 0.275],
      [2.5, 62, 0.275],
      [3, 60, 0.275],
      [3.5, 60, 0.275],
      [4, 57, 0.275],
      [4.5, 57, 0.275],
      [5, 57, 0.275],
      [5.5, 57, 0.275],
      [6, 59, 0.275],
      [6.5, 59, 0.275],
      [7, 60, 0.275],
      [7.5, 62, 0.275],
    ],
    steps: [
      {
        title: 'Buzzy',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0.15,
          'mix.oscA': 7,
          'mix.oscB': 6,
          'filter.cutoff': 4.6,
          'filter.res': 2.5,
          'filter.kbd': 6,
          'filter.env': 3,
          'fenv.attack': 0,
          'fenv.decay': 4.2,
          'fenv.sustain': 2,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 6,
          'aenv.release': 2.5,
        },
        listen: 'a driving, pumping line.',
      },
    ],
    context: {
      'filter.env': 'In this sound: the blip on each eighth.',
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Raise to 6',
        hear: 'A brighter, rockier lead.',
      },
      {
        id: 'oscB.freq',
        try: 'Raise to 0.4',
        hear: 'A wider, fatter lead.',
      },
    ],
  },
  {
    id: 'p1-blinding-lead',
    name: 'Retro Synth Lead',
    ref: 'A bright, punchy 1980s-style hook with a little glide, as The Weeknd uses on "Blinding Lights"',
    artist: 'The Weeknd',
    tags: ['lead', 'synth-pop', '2010s', 'retro'],
    level: 1,
    blurb:
      'A bright, punchy, retro synth hook with a little glide, an 80s homage on a modern record.',
    how: 'Two saws a few cents apart, a medium-bright filter with some resonance, and a short glide into every note. Nothing wobbles it: there is no vibrato.',
    bpm: 171,
    riff: [
      [0, 77, 0.375],
      [0.5, 77, 0.375],
      [1, 75, 0.375],
      [1.5, 72, 0.375],
      [2, 75, 0.75],
      [3, 77, 0.375],
      [3.5, 79, 0.375],
      [4, 77, 0.75],
      [5, 75, 0.375],
      [5.5, 72, 0.375],
      [6, 70, 0.75],
      [7, 72, 0.75],
    ],
    steps: [
      {
        title: 'Bright saws',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0.12,
          'mix.oscA': 7,
          'mix.oscB': 6,
          'filter.cutoff': 5.6,
          'filter.res': 3,
          'filter.kbd': 6,
          'filter.env': 2,
          'fenv.attack': 0,
          'fenv.decay': 5,
          'fenv.sustain': 4,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 8,
          'aenv.release': 3.5,
          'glide.rate': 1.5,
          'glide.mode': 'normal',
        },
        listen: 'a bright, catchy, retro hook.',
      },
    ],
    context: {
      'oscB.freq': 'In this sound: the slight detune that thickens it.',
    },
    tweaks: [
      {
        id: 'filter.res',
        try: 'Raise to 5',
        hear: 'A sharper, more nasal hook.',
      },
      {
        id: 'glide.rate',
        try: 'Raise to 3',
        hear: 'A slinkier hook.',
      },
    ],
  },
  {
    id: 'p1-der-mussolini',
    name: 'Pounding EBM Sequence',
    ref: 'A harsh, pounding sixteenth-note sequence, the stomp of DAF’s "Der Mussolini"',
    artist: 'DAF',
    tags: ['seq', 'ebm', '80s', 'sequenced'],
    level: 1,
    blurb:
      'A pounding, harsh sixteenth-note sequence bass, the stomping sound of Neue Deutsche Welle.',
    how: 'A saw with a hard, resonant filter snap on every sixteenth.',
    bpm: 128,
    riff: [
      [0, 33, 0.125],
      [0.25, 33, 0.125],
      [0.5, 45, 0.125],
      [0.75, 33, 0.125],
      [1, 31, 0.125],
      [1.25, 33, 0.125],
      [1.5, 36, 0.125],
      [1.75, 33, 0.125],
      [2, 33, 0.125],
      [2.25, 33, 0.125],
      [2.5, 45, 0.125],
      [2.75, 33, 0.125],
      [3, 31, 0.125],
      [3.25, 33, 0.125],
      [3.5, 36, 0.125],
      [3.75, 33, 0.125],
      [4, 29, 0.125],
      [4.25, 29, 0.125],
      [4.5, 41, 0.125],
      [4.75, 29, 0.125],
      [5, 28, 0.125],
      [5.25, 29, 0.125],
      [5.5, 33, 0.125],
      [5.75, 29, 0.125],
      [6, 31, 0.125],
      [6.25, 31, 0.125],
      [6.5, 43, 0.125],
      [6.75, 31, 0.125],
      [7, 29, 0.125],
      [7.25, 31, 0.125],
      [7.5, 35, 0.125],
      [7.75, 31, 0.125],
    ],
    steps: [
      {
        title: 'Hard',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'mix.oscA': 8,
          'mix.oscB': 0,
          'filter.cutoff': 3.6,
          'filter.res': 4,
          'filter.kbd': 5,
          'filter.env': 4,
          'fenv.attack': 0,
          'fenv.decay': 3.8,
          'fenv.sustain': 1,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 4.5,
          'aenv.sustain': 3,
          'aenv.release': 2,
        },
        listen: 'a stomping, harsh sequence.',
      },
    ],
    context: {
      'filter.env': 'In this sound: the snap on every step.',
    },
    tweaks: [
      {
        id: 'filter.res',
        try: 'Raise to 6',
        hear: 'A harsher, ringing edge.',
      },
      {
        id: 'aenv.sustain',
        try: 'Raise to 7',
        hear: 'A fuller, droning pulse.',
      },
    ],
  },
  {
    id: 'p1-ninos-del-parque',
    name: 'Wavy Proto-Techno Sequence',
    ref: 'A twisting sequenced bass with a wandering filter, the dark pulse of Liaisons Dangereuses’ "Los Niños del Parque"',
    artist: 'Liaisons Dangereuses',
    tags: ['seq', 'ebm', '80s', 'proto-techno'],
    level: 2,
    blurb:
      'A twisting, sequenced bass whose filter slowly wanders, the dark dance pulse that inspired early techno.',
    how: "A saw and pulse sequence with the LFO slowly sweeping the filter, so the pattern's colour wanders.",
    bpm: 130,
    riff: [
      [0, 40, 0.138],
      [0.25, 40, 0.138],
      [0.5, 43, 0.138],
      [0.75, 40, 0.138],
      [1, 47, 0.138],
      [1.25, 40, 0.138],
      [1.5, 45, 0.138],
      [1.75, 40, 0.138],
      [2, 40, 0.138],
      [2.25, 40, 0.138],
      [2.5, 43, 0.138],
      [2.75, 40, 0.138],
      [3, 47, 0.138],
      [3.25, 40, 0.138],
      [3.5, 45, 0.138],
      [3.75, 40, 0.138],
      [4, 40, 0.138],
      [4.25, 40, 0.138],
      [4.5, 43, 0.138],
      [4.75, 40, 0.138],
      [5, 47, 0.138],
      [5.25, 40, 0.138],
      [5.5, 45, 0.138],
      [5.75, 40, 0.138],
      [6, 40, 0.138],
      [6.25, 40, 0.138],
      [6.5, 43, 0.138],
      [6.75, 40, 0.138],
      [7, 47, 0.138],
      [7.25, 40, 0.138],
      [7.5, 45, 0.138],
      [7.75, 40, 0.138],
    ],
    steps: [
      {
        title: 'Pulse',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': true,
          'oscA.pw': 3,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'mix.oscA': 8,
          'mix.oscB': 0,
          'filter.cutoff': 3.6,
          'filter.res': 5,
          'filter.kbd': 5,
          'filter.env': 3,
          'fenv.attack': 0,
          'fenv.decay': 4,
          'fenv.sustain': 1,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 4.6,
          'aenv.sustain': 3,
          'aenv.release': 2,
        },
      },
      {
        title: 'Wander',
        module: 'mod',
        why: '',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 2.5,
          'mod.lfoAmt': 5,
          'mod.lfoRoute': 'direct',
          'mod.toFilter': 'direct',
        },
        listen: 'a dark, slowly morphing sequence.',
      },
    ],
    context: {
      'mod.lfoAmt': 'In this sound: how far the colour wanders.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Raise to 4',
        hear: 'A faster, twitchier sweep.',
      },
      {
        id: 'filter.res',
        try: 'Raise to 7',
        hear: 'An acid-like sequence.',
      },
    ],
  },
  {
    id: 'p1-i-feel-space',
    name: 'Cosmic Space Sequence',
    ref: 'A bright, galloping, twinkling sequence for euphoric space disco, like Lindstrøm’s "I Feel Space"',
    artist: 'Lindstrøm',
    tags: ['seq', 'cosmic disco', '2000s'],
    level: 1,
    blurb: 'A bright, twinkling, galloping sequence for euphoric space disco.',
    how: 'A pulse with a little resonance and a quick pluck, and a gentle filter envelope.',
    bpm: 120,
    riff: [
      [0, 42, 0.125],
      [0.25, 54, 0.125],
      [0.5, 49, 0.125],
      [0.75, 54, 0.125],
      [1, 52, 0.125],
      [1.25, 54, 0.125],
      [1.5, 49, 0.125],
      [1.75, 45, 0.125],
      [2, 42, 0.125],
      [2.25, 54, 0.125],
      [2.5, 49, 0.125],
      [2.75, 54, 0.125],
      [3, 52, 0.125],
      [3.25, 54, 0.125],
      [3.5, 49, 0.125],
      [3.75, 45, 0.125],
      [4, 38, 0.125],
      [4.25, 50, 0.125],
      [4.5, 45, 0.125],
      [4.75, 50, 0.125],
      [5, 49, 0.125],
      [5.25, 50, 0.125],
      [5.5, 45, 0.125],
      [5.75, 42, 0.125],
      [6, 38, 0.125],
      [6.25, 50, 0.125],
      [6.5, 45, 0.125],
      [6.75, 50, 0.125],
      [7, 49, 0.125],
      [7.25, 50, 0.125],
      [7.5, 45, 0.125],
      [7.75, 42, 0.125],
    ],
    steps: [
      {
        title: 'Twinkle',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 3,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': 0,
          'mix.oscA': 7,
          'mix.oscB': 4,
          'filter.cutoff': 4.4,
          'filter.res': 3.5,
          'filter.kbd': 6,
          'filter.env': 3,
          'fenv.attack': 0,
          'fenv.decay': 4.2,
          'fenv.sustain': 1,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 4.6,
          'aenv.sustain': 2,
          'aenv.release': 3,
        },
        listen: 'a sparkling, galloping pattern.',
      },
    ],
    context: {
      'filter.env': 'In this sound: the twinkle.',
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Sweep from 3.5 to 6',
        hear: 'The cosmic disco build.',
      },
      {
        id: 'oscA.pw',
        try: 'Raise to 5',
        hear: 'A rounder, bouncier pattern.',
      },
    ],
  },
  {
    id: 'p1-i-ran-arp',
    name: 'New Wave Guitar-Synth Arpeggio',
    ref: 'A chiming arpeggio that beats like a flanger, the spacey sound of early-1980s new wave guitar',
    artist: 'New wave guitar',
    tags: ['seq', 'new wave', '80s', 'arp'],
    level: 1,
    blurb: 'A chiming, flanged-sounding arpeggio pattern, the spacey new wave guitar-synth sound.',
    how: 'The pattern is written as a riff, so it keeps its tempo whatever the LFO is doing. A saw and a pulse a few cents apart, through a resonant filter, chime and beat like a flanger.',
    bpm: 145,
    riff: [
      [0, 59, 0.15],
      [0.25, 66, 0.15],
      [0.5, 71, 0.15],
      [0.75, 66, 0.15],
      [1, 59, 0.15],
      [1.25, 66, 0.15],
      [1.5, 71, 0.15],
      [1.75, 66, 0.15],
      [2, 59, 0.15],
      [2.25, 66, 0.15],
      [2.5, 71, 0.15],
      [2.75, 66, 0.15],
      [3, 59, 0.15],
      [3.25, 66, 0.15],
      [3.5, 71, 0.15],
      [3.75, 66, 0.15],
      [4, 55, 0.15],
      [4.25, 62, 0.15],
      [4.5, 67, 0.15],
      [4.75, 62, 0.15],
      [5, 55, 0.15],
      [5.25, 62, 0.15],
      [5.5, 67, 0.15],
      [5.75, 62, 0.15],
      [6, 57, 0.15],
      [6.25, 64, 0.15],
      [6.5, 69, 0.15],
      [6.75, 64, 0.15],
      [7, 57, 0.15],
      [7.25, 64, 0.15],
      [7.5, 69, 0.15],
      [7.75, 64, 0.15],
    ],
    steps: [
      {
        title: 'Chime',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 3,
          'oscB.octave': '2',
          'oscB.freq': 0.25,
          'mix.oscA': 6,
          'mix.oscB': 6,
          'filter.cutoff': 5,
          'filter.res': 3.5,
          'filter.kbd': 6,
          'filter.env': 2.5,
          'fenv.attack': 0,
          'fenv.decay': 4.6,
          'fenv.sustain': 1,
          'fenv.release': 3.5,
          'aenv.attack': 0,
          'aenv.decay': 5.2,
          'aenv.sustain': 2,
          'aenv.release': 4,
        },
        listen: 'a chiming, swirling arpeggio.',
      },
    ],
    context: {
      'oscB.freq': 'In this sound: the beating that sounds like a flanger.',
    },
    tweaks: [
      {
        id: 'oscB.freq',
        try: 'Raise to 0.5',
        hear: 'A faster, more swirling flange.',
      },
      {
        id: 'filter.res',
        try: 'Raise to 5.5',
        hear: 'A glassier chime.',
      },
    ],
  },
  {
    id: 'p1-moskow-diskow',
    name: 'Train-Rhythm Sequence',
    ref: 'A deadpan, chugging sequence that rolls like a train, as in Telex’s "Moskow Diskow"',
    artist: 'Telex',
    tags: ['seq', 'synth-pop', '70s', 'belgian'],
    level: 2,
    blurb: 'A chugging, train-like sequenced bass, deadpan and hypnotic.',
    how: 'Short sixteenths from a pulse wave through a dry, chugging filter, with no sustain, so the notes knock like wheels on rails.',
    bpm: 124,
    riff: [
      [0, 38, 0.113],
      [0.25, 38, 0.113],
      [0.5, 50, 0.113],
      [0.75, 38, 0.113],
      [1, 38, 0.113],
      [1.25, 50, 0.113],
      [1.5, 38, 0.113],
      [1.75, 50, 0.113],
      [2, 38, 0.113],
      [2.25, 38, 0.113],
      [2.5, 50, 0.113],
      [2.75, 38, 0.113],
      [3, 38, 0.113],
      [3.25, 50, 0.113],
      [3.5, 38, 0.113],
      [3.75, 50, 0.113],
      [4, 31, 0.113],
      [4.25, 31, 0.113],
      [4.5, 43, 0.113],
      [4.75, 31, 0.113],
      [5, 31, 0.113],
      [5.25, 43, 0.113],
      [5.5, 31, 0.113],
      [5.75, 43, 0.113],
      [6, 33, 0.113],
      [6.25, 33, 0.113],
      [6.5, 45, 0.113],
      [6.75, 33, 0.113],
      [7, 33, 0.113],
      [7.25, 45, 0.113],
      [7.5, 33, 0.113],
      [7.75, 45, 0.113],
    ],
    steps: [
      {
        title: 'Chug',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 4,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'mix.oscA': 8,
          'mix.oscB': 0,
          'filter.cutoff': 3.2,
          'filter.res': 3.5,
          'filter.kbd': 5,
          'filter.env': 3,
          'fenv.attack': 0,
          'fenv.decay': 3.8,
          'fenv.sustain': 0,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 4.2,
          'aenv.sustain': 0,
          'aenv.release': 2.5,
        },
        listen: 'a chugging, rhythmic train.',
      },
    ],
    context: {
      'aenv.decay': 'In this sound: how short each chug is.',
    },
    tweaks: [
      {
        id: 'aenv.decay',
        try: 'Raise to 5',
        hear: 'A smoother, rolling train.',
      },
      {
        id: 'filter.cutoff',
        try: 'Raise to 4.5',
        hear: 'A brighter chug.',
      },
    ],
  },
  {
    id: 'p1-do-ya-wanna-funk',
    name: 'Hi-NRG Sequenced Bass',
    ref: 'A relentless, bright octave sequence for high-energy disco, like Sylvester’s "Do Ya Wanna Funk"',
    artist: 'Sylvester',
    tags: ['seq', 'hi-nrg', 'disco', '80s'],
    level: 1,
    blurb: 'A relentless, bright, octave sequence for high-energy disco.',
    how: 'Two saws and a quick filter snap in sixteenths, octave jumping.',
    bpm: 132,
    riff: [
      [0, 36, 0.125],
      [0.25, 48, 0.125],
      [0.5, 36, 0.125],
      [0.75, 48, 0.125],
      [1, 36, 0.125],
      [1.25, 48, 0.125],
      [1.5, 46, 0.125],
      [1.75, 48, 0.125],
      [2, 36, 0.125],
      [2.25, 48, 0.125],
      [2.5, 36, 0.125],
      [2.75, 48, 0.125],
      [3, 36, 0.125],
      [3.25, 48, 0.125],
      [3.5, 46, 0.125],
      [3.75, 48, 0.125],
      [4, 32, 0.125],
      [4.25, 44, 0.125],
      [4.5, 32, 0.125],
      [4.75, 44, 0.125],
      [5, 34, 0.125],
      [5.25, 46, 0.125],
      [5.5, 34, 0.125],
      [5.75, 46, 0.125],
      [6, 32, 0.125],
      [6.25, 44, 0.125],
      [6.5, 32, 0.125],
      [6.75, 44, 0.125],
      [7, 34, 0.125],
      [7.25, 46, 0.125],
      [7.5, 34, 0.125],
      [7.75, 46, 0.125],
    ],
    steps: [
      {
        title: 'Bright',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': 0.1,
          'mix.oscA': 7,
          'mix.oscB': 6,
          'filter.cutoff': 4,
          'filter.res': 3,
          'filter.kbd': 6,
          'filter.env': 3.5,
          'fenv.attack': 0,
          'fenv.decay': 4,
          'fenv.sustain': 1,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 4.5,
          'aenv.sustain': 3,
          'aenv.release': 2,
        },
        listen: 'a pounding, sparkling octave bass.',
      },
    ],
    context: {
      'filter.env': 'In this sound: the snap.',
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Raise to 5.5',
        hear: 'A brighter, more aggressive bass.',
      },
      {
        id: 'filter.res',
        try: 'Raise to 5',
        hear: 'A squelchier sequence.',
      },
    ],
  },
  {
    id: 'p1-chase-sequence',
    name: 'Chase Sequence',
    ref: 'Giorgio Moroder’s "Chase" from Midnight Express: a tense octave sequence racing forward',
    artist: 'Giorgio Moroder',
    tags: ['seq', 'disco', 'film', '70s'],
    level: 2,
    blurb:
      'A tense, pulsing octave sequence that races forward, as filter and envelope stay tight.',
    how: 'A saw with a quick, slightly resonant snap. The LFO slowly opens and closes the filter for the drama.',
    bpm: 135,
    riff: [
      [0, 33, 0.125],
      [0.25, 45, 0.125],
      [0.5, 33, 0.125],
      [0.75, 45, 0.125],
      [1, 33, 0.125],
      [1.25, 45, 0.125],
      [1.5, 33, 0.125],
      [1.75, 45, 0.125],
      [2, 33, 0.125],
      [2.25, 45, 0.125],
      [2.5, 33, 0.125],
      [2.75, 45, 0.125],
      [3, 33, 0.125],
      [3.25, 45, 0.125],
      [3.5, 33, 0.125],
      [3.75, 45, 0.125],
      [4, 33, 0.125],
      [4.25, 45, 0.125],
      [4.5, 33, 0.125],
      [4.75, 45, 0.125],
      [5, 36, 0.125],
      [5.25, 48, 0.125],
      [5.5, 36, 0.125],
      [5.75, 48, 0.125],
      [6, 31, 0.125],
      [6.25, 43, 0.125],
      [6.5, 31, 0.125],
      [6.75, 43, 0.125],
      [7, 28, 0.125],
      [7.25, 40, 0.125],
      [7.5, 28, 0.125],
      [7.75, 40, 0.125],
    ],
    steps: [
      {
        title: 'Tight',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'mix.oscA': 8,
          'mix.oscB': 0,
          'filter.cutoff': 3.6,
          'filter.res': 3.5,
          'filter.kbd': 6,
          'filter.env': 3,
          'fenv.attack': 0,
          'fenv.decay': 3.8,
          'fenv.sustain': 1,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 4.4,
          'aenv.sustain': 2,
          'aenv.release': 2,
        },
      },
      {
        title: 'Slow tension',
        module: 'mod',
        why: '',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 0.8,
          'mod.lfoAmt': 4.5,
          'mod.lfoRoute': 'direct',
          'mod.toFilter': 'direct',
        },
        listen: 'a racing pulse that slowly opens and closes.',
      },
    ],
    context: {
      'mod.lfoAmt': 'In this sound: the slow rise and fall of tension.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Raise to 2',
        hear: 'Faster swells.',
      },
      {
        id: 'filter.res',
        try: 'Raise to 6',
        hear: 'A sharper, more urgent chase.',
      },
    ],
  },
  {
    id: 'p1-brokendate-pad',
    name: 'Hazy Retro Pad',
    ref: 'A warm, woozy pad wobbling like an old VHS tape, the retro haze of Com Truise’s "Brokendate"',
    artist: 'Com Truise',
    tags: ['pad', 'synthwave', '2010s', 'hazy'],
    level: 2,
    blurb:
      'A warm, woozy, slightly detuned pad with a slow pulse-width wobble, like an old VHS tape.',
    how: 'Two pulses with their widths swept by the LFO, a soft filter and a slow attack.',
    bpm: 90,
    riff: [
      [0, 57, 4.05],
      [4, 55, 4.05],
      [8, 53, 4.05],
      [12, 52, 3.98],
    ],
    steps: [
      {
        title: 'Woozy pulses',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 4,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 6,
          'oscB.octave': '1',
          'oscB.freq': 0.2,
          'mix.oscA': 7,
          'mix.oscB': 6,
          'filter.cutoff': 4.6,
          'filter.res': 1.5,
          'filter.kbd': 4,
          'filter.env': 1.5,
          'fenv.attack': 6,
          'fenv.decay': 7,
          'fenv.sustain': 6,
          'fenv.release': 6,
          'aenv.attack': 5.5,
          'aenv.decay': 6,
          'aenv.sustain': 10,
          'aenv.release': 6.5,
        },
      },
      {
        title: 'Wobble',
        module: 'mod',
        why: '',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 4.5,
          'mod.lfoAmt': 5,
          'mod.lfoRoute': 'direct',
          'mod.toAPw': 'direct',
          'mod.toBPw': 'direct',
        },
        notes: {
          'mod.toBPw': 'both pulse widths sweep.',
        },
        listen: 'a warm, woozy, wobbly haze.',
      },
    ],
    context: {
      'mod.lfoAmt': 'In this sound: the VHS wobble.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Raise to 6',
        hear: 'A faster chorus shimmer.',
      },
      {
        id: 'oscB.freq',
        try: 'Raise to 0.5',
        hear: 'A more seasick haze.',
      },
    ],
  },
  {
    id: 'p1-14-31-pad',
    name: 'Ambient Pulse Pad',
    ref: 'A vast, slowly breathing pad pulsing gently, calm as Global Communication’s "14:31"',
    artist: 'Global Communication',
    tags: ['pad', 'ambient', '90s', 'beautiful'],
    level: 2,
    blurb: 'A vast, slowly breathing pad that pulses gently, calm and luminous.',
    how: 'Two saws at a fifth, a slow attack and release, and the LFO softly moving the cutoff so the pad breathes.',
    bpm: 70,
    riff: [
      [0, 50, 8.05],
      [8, 46, 7.98],
    ],
    steps: [
      {
        title: 'Fifth',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 5,
          'mix.oscA': 7,
          'mix.oscB': 5,
          'filter.cutoff': 4.2,
          'filter.res': 2,
          'filter.kbd': 3,
          'filter.env': 1.5,
          'fenv.attack': 7,
          'fenv.decay': 7,
          'fenv.sustain': 6,
          'fenv.release': 7,
          'aenv.attack': 6.5,
          'aenv.decay': 6,
          'aenv.sustain': 10,
          'aenv.release': 7.5,
        },
        notes: {
          'oscB.freq': 'a fifth up.',
        },
      },
      {
        title: 'Breathe',
        module: 'mod',
        why: '',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 2,
          'mod.lfoAmt': 4,
          'mod.lfoRoute': 'direct',
          'mod.toFilter': 'direct',
        },
        listen: 'a slow, glowing, breathing pad.',
      },
    ],
    context: {
      'oscB.freq': 'In this sound: the open fifth.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Lower to 1',
        hear: 'A slower breath.',
      },
      {
        id: 'oscB.freq',
        try: 'Set to 0',
        hear: 'A purer unison.',
      },
    ],
  },
  {
    id: 'p1-xtal-pad',
    name: 'Hazy Tape Pad',
    ref: 'A soft, hazy, slightly wobbly pad, close to Aphex Twin’s "Xtal" from Selected Ambient Works 85–92',
    artist: 'Aphex Twin',
    tags: ['pad', 'ambient techno', '90s', 'hazy'],
    level: 2,
    blurb: 'A soft, hazy, slightly wobbly pad, warm and nostalgic.',
    how: 'A triangle and a saw, a muffled filter, and the LFO lightly on both pitches for a tape-like wow.',
    bpm: 120,
    riff: [
      [0, 52, 4.05],
      [4, 48, 4.05],
      [8, 50, 4.05],
      [12, 47, 3.98],
    ],
    steps: [
      {
        title: 'Soft',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0.1,
          'mix.oscA': 5,
          'mix.oscB': 8,
          'filter.cutoff': 4,
          'filter.res': 1,
          'filter.kbd': 3,
          'filter.env': 1,
          'fenv.attack': 6,
          'fenv.decay': 7,
          'fenv.sustain': 7,
          'fenv.release': 6,
          'aenv.attack': 5,
          'aenv.decay': 6,
          'aenv.sustain': 10,
          'aenv.release': 6.5,
        },
      },
      {
        title: 'Wow',
        module: 'mod',
        why: '',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 3,
          'mod.lfoAmt': 0.9,
          'mod.lfoRoute': 'direct',
          'mod.toAFreq': 'direct',
          'mod.toBFreq': 'direct',
        },
        listen: 'a nostalgic, wobbling haze.',
      },
    ],
    context: {
      'mod.lfoAmt': 'In this sound: the tape wow.',
    },
    tweaks: [
      {
        id: 'mod.lfoAmt',
        try: 'Raise to 1.6',
        hear: 'A worn-out tape.',
      },
      {
        id: 'filter.cutoff',
        try: 'Raise to 5.5',
        hear: 'A clearer, brighter pad.',
      },
    ],
  },
  {
    id: 'p1-africa-kalimba',
    name: 'Poly-Mod Kalimba',
    ref: 'A woody, ringing FM pluck, the kalimba-like synth riff of Toto’s "Africa"',
    artist: 'Toto',
    tags: ['pluck', 'pop rock', '80s', 'poly-mod'],
    level: 3,
    blurb:
      'A woody, ringing, kalimba-like pluck made by Oscillator B frequency-modulating Oscillator A.',
    how: "Oscillator B, a fifth and an octave up, modulates Oscillator A's pitch at audio rate: Poly-Mod. That adds a wooden, metallic ring to a square wave with its top filtered off, and a short pluck finishes the thumb piano.",
    bpm: 92,
    riff: [
      [0, 73, 0.25],
      [0.5, 71, 0.25],
      [1, 68, 0.25],
      [1.5, 66, 0.25],
      [2, 68, 0.5],
      [3, 73, 0.25],
      [3.5, 71, 0.25],
      [4, 68, 0.25],
      [4.5, 64, 0.25],
      [5, 66, 2.98],
    ],
    steps: [
      {
        title: 'Plain tone',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '3',
          'oscB.freq': 5,
          'oscB.kbd': true,
          'mix.oscA': 8,
          'mix.oscB': 0,
        },
        notes: {
          'oscB.freq': 'a fifth and an octave above, following the keys.',
        },
      },
      {
        title: 'Poly-mod',
        module: 'mod',
        why: '',
        set: {
          'mod.oscBAmt': 3.5,
          'mod.oscBRoute': 'direct',
          'mod.toAFreq': 'direct',
          'oscA.freq': -0.15,
        },
        notes: {
          'mod.toAFreq': "B moves A's pitch at audio rate.",
          'oscA.freq': 'retunes A, which the modulation pulls a little sharp.',
        },
      },
      {
        title: 'Pluck',
        module: 'amp',
        why: '',
        set: {
          'filter.cutoff': 5.2,
          'filter.res': 1,
          'filter.kbd': 7,
          'filter.env': 2.5,
          'fenv.attack': 0,
          'fenv.decay': 4.4,
          'fenv.sustain': 0,
          'fenv.release': 3.5,
          'aenv.attack': 0,
          'aenv.decay': 5.4,
          'aenv.sustain': 0,
          'aenv.release': 5.4,
          'mode.retrig': true,
        },
        listen: 'woody, ringing thumb-piano notes.',
      },
    ],
    context: {
      'mod.oscBAmt': 'In this sound: how metallic the ring is.',
    },
    tweaks: [
      {
        id: 'mod.oscBAmt',
        try: 'Raise to 5',
        hear: 'A clangy, gamelan-like ring.',
      },
      {
        id: 'oscB.freq',
        try: 'Set to 0',
        hear: 'An octave ratio: a rounder, marimba-like tone.',
      },
    ],
  },
  {
    id: 'p1-1901-pluck',
    name: 'Indie Synth Pluck',
    ref: 'Bright, staccato plucks pumping through eighth-note chords, as on Phoenix’s "1901"',
    artist: 'Phoenix',
    tags: ['pluck', 'indie pop', '2000s'],
    level: 1,
    blurb: 'A bright, staccato, bouncy pluck pumping through eighth-note chords.',
    how: 'A narrow pulse and a saw with a quick, bright filter pluck and no sustain.',
    bpm: 144,
    riff: [
      [0, 65, 0.225],
      [0.5, 65, 0.225],
      [1, 72, 0.225],
      [1.5, 65, 0.225],
      [2, 70, 0.225],
      [2.5, 65, 0.225],
      [3, 69, 0.225],
      [3.5, 65, 0.225],
      [4, 62, 0.225],
      [4.5, 62, 0.225],
      [5, 69, 0.225],
      [5.5, 62, 0.225],
      [6, 67, 0.225],
      [6.5, 62, 0.225],
      [7, 65, 0.225],
      [7.5, 62, 0.225],
    ],
    steps: [
      {
        title: 'Bright',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 2.5,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0.1,
          'mix.oscA': 7,
          'mix.oscB': 5,
          'filter.cutoff': 4.8,
          'filter.res': 2,
          'filter.kbd': 7,
          'filter.env': 4,
          'fenv.attack': 0,
          'fenv.decay': 4.2,
          'fenv.sustain': 0,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 4.8,
          'aenv.sustain': 0,
          'aenv.release': 3.5,
          'mode.retrig': true,
        },
        listen: 'a bright, springy, staccato pulse.',
      },
    ],
    context: {
      'filter.env': 'In this sound: the bright pluck.',
    },
    tweaks: [
      {
        id: 'aenv.decay',
        try: 'Raise to 6',
        hear: 'A ringing, longer pluck.',
      },
      {
        id: 'filter.cutoff',
        try: 'Raise to 6',
        hear: 'A brighter, buzzier pluck.',
      },
    ],
  },
  {
    id: 'p1-cant-go-for-that',
    name: 'Smooth Organ-Like Riff',
    ref: 'A soft, rounded, organ-like synth riff, the laid-back cool of Hall & Oates’s "I Can’t Go for That (No Can Do)"',
    artist: 'Hall & Oates',
    tags: ['keys', 'blue-eyed soul', '80s'],
    level: 1,
    blurb: 'A soft, rounded, organ-like synth riff, cool and laid back.',
    how: 'A pulse and a triangle, a mellow filter and an organ-flat envelope.',
    bpm: 112,
    riff: [
      [0, 53, 0.35],
      [0.75, 53, 0.175],
      [1, 56, 0.35],
      [1.5, 58, 0.35],
      [2.5, 60, 0.175],
      [2.75, 58, 0.175],
      [3, 56, 0.35],
      [3.5, 53, 0.35],
      [4, 53, 0.35],
      [4.75, 53, 0.175],
      [5, 56, 0.35],
      [5.5, 58, 0.35],
      [6.5, 51, 0.35],
      [7, 53, 0.7],
    ],
    steps: [
      {
        title: 'Mellow',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 4,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': 0,
          'mix.oscA': 6,
          'mix.oscB': 6,
          'filter.cutoff': 4.4,
          'filter.res': 1,
          'filter.kbd': 5,
          'filter.env': 1.5,
          'fenv.attack': 0,
          'fenv.decay': 5,
          'fenv.sustain': 4,
          'fenv.release': 3,
          'aenv.attack': 0.5,
          'aenv.decay': 5,
          'aenv.sustain': 9,
          'aenv.release': 3,
        },
        listen: 'a cool, smooth riff.',
      },
    ],
    context: {
      'oscB.octave': 'In this sound: the triangle below for warmth.',
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Raise to 5.5',
        hear: 'A brighter, more present riff.',
      },
      {
        id: 'oscA.pw',
        try: 'Lower to 2',
        hear: 'A thinner, reedy riff.',
      },
    ],
  },
  {
    id: 'p1-doves-cry-keys',
    name: 'Stark Synth Keys',
    ref: 'A clean, glassy synth line over a song with no bass, as Prince left it on "When Doves Cry"',
    artist: 'Prince',
    tags: ['keys', 'minneapolis', '80s'],
    level: 2,
    blurb: 'A clean, slightly glassy keyboard line over a song with no bass at all.',
    how: "One pulse wave through a fairly open filter, and nothing else in the mixer. Oscillator B is never heard: LO FREQ slows it to about two cycles a second, and the modulation section sends it to Oscillator A's pulse width, so the tone keeps thinning and filling out.",
    bpm: 126,
    riff: [
      [0, 69, 0.85],
      [1, 67, 0.425],
      [1.5, 69, 0.425],
      [2, 71, 0.85],
      [3, 72, 0.85],
      [4, 71, 0.425],
      [4.5, 69, 0.425],
      [5, 67, 0.85],
      [6, 64, 1.7],
    ],
    steps: [
      {
        title: 'One pulse, and B slowed down',
        module: 'osc',
        why: 'Oscillator A plays a pulse a little narrower than a square. Oscillator B is slowed to a second LFO and left at 0 in the mixer.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 4,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '0',
          'oscB.freq': 0,
          'oscB.lo': 'lo',
          'oscB.kbd': false,
          'mix.oscA': 8,
          'mix.oscB': 0,
          'filter.cutoff': 5.6,
          'filter.res': 1.5,
          'filter.kbd': 6,
          'filter.env': 1.5,
          'fenv.attack': 0,
          'fenv.decay': 5,
          'fenv.sustain': 4,
          'fenv.release': 3.5,
          'aenv.attack': 0,
          'aenv.decay': 5.5,
          'aenv.sustain': 7,
          'aenv.release': 4,
        },
        notes: {
          'oscB.octave': 'Oscillator B as a slow LFO, off the keys.',
        },
      },
      {
        title: 'Moving width',
        module: 'mod',
        why: 'Oscillator B goes to the width of the pulse on the DIRECT bus, so it is always moving. The real LFO is still free.',
        set: {
          'mod.oscBAmt': 6,
          'mod.oscBRoute': 'direct',
          'mod.toAPw': 'direct',
        },
        notes: {
          'mod.oscBRoute': "the slow Oscillator B widens and narrows A's pulse.",
        },
        listen: 'a clean line with a gentle, shifting shimmer.',
      },
    ],
    context: {
      'oscB.lo': 'In this sound: LO FREQ turns Oscillator B into a second LFO.',
    },
    tweaks: [
      {
        id: 'oscB.freq',
        try: 'Raise to 3',
        hear: 'A faster shimmer.',
      },
      {
        id: 'mod.oscBAmt',
        try: 'Raise to 8',
        hear: 'A deeper sweep.',
      },
    ],
  },
  {
    id: 'p1-pinball-bumper',
    name: 'Pinball Bumper',
    ref: 'Bright, bouncing blips and bonks from the bumpers and targets of a 1980s solid-state pinball table',
    artist: 'Pinball machines',
    tags: ['fx', 'game', '80s', 'bleep'],
    level: 1,
    blurb: 'Bright, bouncing blips and bonks, like the bumpers and targets of a pinball table.',
    how: "A square with the filter envelope routed to Oscillator A's pitch, so each blip drops fast, and very short notes.",
    bpm: 140,
    riff: [
      [0, 72, 0.075],
      [0.25, 79, 0.075],
      [0.5, 84, 0.075],
      [1, 76, 0.075],
      [2, 72, 0.15],
      [2.5, 84, 0.15],
      [3.5, 79, 0.075],
      [3.75, 84, 0.075],
    ],
    steps: [
      {
        title: 'Blip',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'mix.oscA': 8,
          'mix.oscB': 0,
          'filter.cutoff': 7,
          'filter.res': 1,
          'filter.kbd': 5,
          'filter.env': 0,
          'fenv.attack': 0,
          'fenv.decay': 3.6,
          'fenv.sustain': 0,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 4.4,
          'aenv.sustain': 0,
          'aenv.release': 3.5,
          'mod.envAmt': 4.5,
          'mod.envRoute': 'direct',
          'mod.toAFreq': 'direct',
          'mode.retrig': true,
        },
        notes: {
          'mod.toAFreq': 'each blip falls in pitch.',
        },
        listen: 'bouncing, scoring bleeps.',
      },
    ],
    context: {
      'mod.envAmt': 'In this sound: how far each blip drops.',
    },
    tweaks: [
      {
        id: 'mod.envAmt',
        try: 'Raise to 6.5',
        hear: 'Laser-like zaps.',
      },
      {
        id: 'aenv.decay',
        try: 'Raise to 5.5',
        hear: 'Longer, bonging blips.',
      },
    ],
  },
  {
    id: 'p1-geiger-clicks',
    name: 'Geiger Counter Clicks',
    ref: 'A steady run of dry clicks of noise, each a different colour, like a Geiger counter near something warm',
    artist: 'Electronic sound effects',
    tags: ['fx', 'electronic', '70s', 'clicks'],
    level: 2,
    blurb:
      'A steady run of dry clicks, no two the same colour, from noise and the repeating envelope.',
    how: 'Noise through an open filter, with REPEAT firing a tiny envelope from the LFO for a steady stream of clicks. Oscillator B, at LO FREQ as a second LFO, jumps the cutoff between two places at a speed of its own, so the clicks come evenly but not alike. A real counter is uneven in time too: the first thing to try below does that with a cable.',
    bpm: 100,
    riff: [[0, 72, 7.98]],
    steps: [
      {
        title: 'Click',
        module: 'osc',
        why: '',
        set: {
          'mix.oscA': 0,
          'mix.oscB': 0,
          'mix.noise': 8,
          'filter.cutoff': 7,
          'filter.res': 2,
          'filter.kbd': 0,
          'filter.env': 0,
          'aenv.attack': 0,
          'aenv.decay': 3.2,
          'aenv.sustain': 0,
          'aenv.release': 3,
          'out.volume': 10,
          'mode.repeat': true,
          'mode.drone': false,
          'lfo.rate': 7.6,
        },
        notes: {
          'aenv.release': 'a short click.',
          'out.volume': 'the clicks are brief, so the output goes up.',
          'lfo.rate': 'about seven clicks a second.',
        },
      },
      {
        title: 'A different colour each time',
        module: 'mod',
        why: '',
        set: {
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 2,
          'oscB.lo': 'lo',
          'oscB.kbd': false,
          'oscB.octave': '0',
          'oscB.freq': 4,
          'mod.oscBAmt': 6,
          'mod.oscBRoute': 'direct',
          'mod.toFilter': 'direct',
        },
        notes: {
          'oscB.octave': 'Oscillator B as a second LFO, off the keys.',
          'mod.toFilter': 'it shakes the cutoff, so each click has a different colour.',
        },
        listen: 'an even stream of ticks, some bright and some dull.',
      },
    ],
    context: {
      'mode.repeat': 'In this sound: the LFO re-fires the click.',
    },
    tweaks: [
      {
        id: 'mix.oscB',
        try: 'Patch MIXER to LFO CV, then raise to 8',
        hear: 'Oscillator B now speeds the clock up and slows it down. The clicks bunch and scatter as a real counter’s do, with a low knock under them.',
      },
      {
        id: 'lfo.rate',
        try: 'Raise to 9',
        hear: 'A frantic, dangerous counter.',
      },
      {
        id: 'mod.oscBAmt',
        try: 'Raise to 8',
        hear: 'Each click a very different colour.',
      },
    ],
  },
  {
    id: 'p1-bubble-metropolis',
    name: 'Underwater Bubbles',
    ref: 'Gurgling, resonant pops of an underwater world, as Drexciya imagined it on "Bubble Metropolis"',
    artist: 'Drexciya',
    tags: ['fx', 'electro', '90s', 'underwater'],
    level: 2,
    blurb: 'Bubbling, gurgling resonant pops, the underwater world of Detroit electro.',
    how: "A resonant filter on a square, with REPEAT firing short envelopes: the filter snaps open and falls shut about five times a second, and each fall is a bubble. The LFO's saw is routed to the filter as well. It climbs through every cycle, so it holds the end of each bubble up a little.",
    bpm: 120,
    riff: [[0, 60, 7.98]],
    steps: [
      {
        title: 'Resonant square',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'mix.oscA': 7,
          'mix.oscB': 0,
          'filter.cutoff': 4,
          'filter.res': 8,
          'filter.kbd': 5,
          'filter.env': 4,
          'fenv.attack': 0,
          'fenv.decay': 3.8,
          'fenv.sustain': 0,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 4.4,
          'aenv.sustain': 0,
          'aenv.release': 3.5,
        },
      },
      {
        title: 'Bubbles',
        module: 'mod',
        why: '',
        set: {
          'mode.repeat': true,
          'mode.drone': false,
          'lfo.rate': 7,
          'lfo.saw': true,
          'lfo.tri': false,
          'lfo.pulse': false,
          'mod.lfoAmt': 4,
          'mod.lfoRoute': 'direct',
          'mod.toFilter': 'direct',
        },
        notes: {
          'lfo.rate': 'the LFO re-fires both envelopes.',
          'mod.toFilter': 'and its saw climbs through each cycle, against the falling envelope.',
        },
        listen: 'a gurgling run of round, wet pops.',
      },
    ],
    context: {
      'filter.res': 'In this sound: the wet "bloop".',
    },
    tweaks: [
      {
        id: 'filter.res',
        try: 'Raise to 9',
        hear: 'Whistling, ringing bubbles.',
      },
      {
        id: 'lfo.rate',
        try: 'Lower to 6',
        hear: 'Bigger, slower bubbles.',
      },
    ],
  },
  {
    id: 'p1-droid-chatter',
    name: 'Droid Chatter',
    ref: 'Burbling, whistling chatter from fast pitch swoops, the language of Ben Burtt’s droids in "Star Wars"',
    artist: 'Ben Burtt',
    tags: ['fx', 'film', '70s', 'robot'],
    level: 3,
    blurb: 'Burbling, whistling droid chatter from fast pitch swoops and a warbling LFO.',
    how: "A square high up, with the filter envelope routed to Oscillator A's pitch for swoops and a fast LFO on the same DIRECT bus for the warble. Short, quick notes make it talk.",
    bpm: 120,
    riff: [
      [0, 72, 0.225],
      [0.25, 79, 0.225],
      [0.5, 76, 0.45],
      [1.25, 86, 0.225],
      [1.5, 81, 0.225],
      [1.75, 84, 0.45],
      [2.75, 77, 0.225],
      [3, 84, 0.225],
      [3.25, 79, 0.45],
    ],
    steps: [
      {
        title: 'Whistle',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '3',
          'oscA.freq': 0,
          'mix.oscA': 7,
          'mix.oscB': 0,
          'filter.cutoff': 6.5,
          'filter.res': 0,
          'filter.kbd': 5,
          'filter.env': 0,
          'fenv.attack': 0,
          'fenv.decay': 4.2,
          'fenv.sustain': 0,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 6,
          'aenv.release': 3,
        },
      },
      {
        title: 'Swoop and warble',
        module: 'mod',
        why: '',
        set: {
          'mod.envAmt': 5,
          'mod.envRoute': 'direct',
          'mod.toAFreq': 'direct',
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 8.6,
          'mod.lfoAmt': 2.2,
          'mod.lfoRoute': 'direct',
          'glide.rate': 1,
          'glide.mode': 'normal',
        },
        notes: {
          'mod.lfoRoute': "the LFO joins the DIRECT bus, so it warbles A's pitch as well.",
          'glide.mode': 'a quick slide between words.',
        },
        listen: 'chirpy, chattering robot talk.',
      },
    ],
    context: {
      'mod.envAmt': 'In this sound: the swoop at each "word".',
    },
    tweaks: [
      {
        id: 'mod.envAmt',
        try: 'Raise to 7',
        hear: 'Excited, squealing chatter.',
      },
      {
        id: 'glide.rate',
        try: 'Raise to 2.5',
        hear: 'Sad, sliding droid moans.',
      },
    ],
  },
  {
    id: 'p1-space-invaders',
    name: 'Marching Alien Steps',
    ref: 'The four-note thump of the alien march creeping ever closer in "Space Invaders" (1978)',
    artist: 'Arcade games',
    tags: ['fx', 'game', '70s', 'bass'],
    level: 1,
    blurb: 'The descending four-note thump of the alien march, getting ever closer.',
    how: 'A low square with a quick, dull thump and no sustain.',
    bpm: 90,
    riff: [
      [0, 35, 0.3],
      [1, 33, 0.3],
      [2, 31, 0.3],
      [3, 30, 0.3],
    ],
    steps: [
      {
        title: 'Thump',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'mix.oscA': 9,
          'mix.oscB': 0,
          'filter.cutoff': 3.2,
          'filter.res': 1,
          'filter.kbd': 2,
          'filter.env': 1.5,
          'fenv.attack': 0,
          'fenv.decay': 4,
          'fenv.sustain': 0,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 4.8,
          'aenv.sustain': 0,
          'aenv.release': 4,
        },
        listen: 'a menacing, marching "dum-dum-dum-dum".',
      },
    ],
    context: {
      'aenv.decay': "In this sound: the thump's length.",
    },
    tweaks: [
      {
        id: 'aenv.decay',
        try: 'Raise to 6',
        hear: 'A boomier, closer invasion.',
      },
      {
        id: 'filter.cutoff',
        try: 'Raise to 4.5',
        hear: 'A harsher, buzzier step.',
      },
    ],
  },
  {
    id: 'p1-music-non-stop',
    name: 'Metallic Robot Percussion',
    ref: 'Clanking, metallic pitched hits, the robot percussion of Kraftwerk’s "Musique Non-Stop"',
    artist: 'Kraftwerk',
    tags: ['perc', 'electronic', '80s', 'metal', 'poly-mod'],
    level: 3,
    blurb: 'Clanking, metallic, pitched hits, the robotic percussion of 80s Kraftwerk.',
    how: 'Oscillator B, a tritone away, frequency-modulates A for a clang, and a very short envelope hits it like a metal bar.',
    bpm: 112,
    riff: [
      [0, 60, 0.15],
      [0.5, 60, 0.075],
      [0.75, 67, 0.075],
      [1.5, 60, 0.15],
      [2.25, 72, 0.075],
      [2.5, 60, 0.15],
      [3, 67, 0.15],
    ],
    steps: [
      {
        title: 'Clang',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 5,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 5,
          'oscB.octave': '2',
          'oscB.freq': 4.29,
          'oscB.kbd': true,
          'mix.oscA': 8,
          'mix.oscB': 0,
          'mod.oscBAmt': 6,
          'mod.oscBRoute': 'direct',
          'mod.toAFreq': 'direct',
        },
      },
      {
        title: 'Hit',
        module: 'amp',
        why: '',
        set: {
          'filter.cutoff': 6,
          'filter.res': 2,
          'filter.kbd': 5,
          'filter.env': 2,
          'fenv.attack': 0,
          'fenv.decay': 3.6,
          'fenv.sustain': 0,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 4,
          'aenv.sustain': 0,
          'aenv.release': 3.5,
          'mode.retrig': true,
        },
        listen: 'robotic, clanking percussion.',
      },
    ],
    context: {
      'oscB.freq': 'In this sound: the clashing interval of the clang.',
    },
    tweaks: [
      {
        id: 'oscB.freq',
        try: 'Move between 2 and 5',
        hear: 'Different metals.',
      },
      {
        id: 'aenv.decay',
        try: 'Raise to 5.5',
        hear: 'A ringing, bell-like clank.',
      },
    ],
  },
  {
    id: 'p1-moments-snap',
    name: 'Finger-Snap Percussion',
    ref: 'A soft, airy snap of noise through a narrow filter, close to the snaps in Art of Noise’s "Moments in Love"',
    artist: 'Art of Noise',
    tags: ['perc', 'sampler-era', '80s', 'snap'],
    level: 1,
    blurb: 'A soft, airy snap made from a burst of noise through a band of filter.',
    how: 'Noise only, with a fairly high cutoff and a very short envelope, and the filter envelope adding a tiny bright flick.',
    bpm: 92,
    riff: [
      [1, 72, 0.25],
      [3, 72, 0.188],
      [3.75, 72, 0.063],
    ],
    steps: [
      {
        title: 'Snap',
        module: 'osc',
        why: '',
        set: {
          'mix.oscA': 0,
          'mix.oscB': 0,
          'mix.noise': 9,
          'filter.cutoff': 6.4,
          'filter.res': 3,
          'filter.kbd': 0,
          'filter.env': 2,
          'fenv.attack': 0,
          'fenv.decay': 3,
          'fenv.sustain': 0,
          'fenv.release': 2.5,
          'aenv.attack': 0,
          'aenv.decay': 3.9,
          'aenv.sustain': 0,
          'aenv.release': 3.5,
          'mode.retrig': true,
          'out.volume': 10,
        },
        listen: 'a soft, papery snap.',
      },
    ],
    context: {
      'filter.cutoff': "In this sound: the snap's colour.",
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Raise to 7.5',
        hear: 'A brighter, clap-like snap.',
      },
      {
        id: 'aenv.decay',
        try: 'Raise to 4.5',
        hear: 'A longer, brushy snap.',
      },
    ],
  },
  {
    id: 'p1-miami-boom',
    name: 'Miami Bass Boom',
    ref: 'A huge, long, sub-shaking boom, the low end of 2 Live Crew’s "Throw the D" and Miami bass',
    artist: '2 Live Crew',
    tags: ['perc', 'miami bass', '80s', '808'],
    level: 1,
    blurb: 'A huge, long, sub-shaking boom, the low end Miami bass was built on.',
    how: "Oscillator B's triangle on its own, two octaves down. The filter envelope is routed to its pitch, so each hit starts about four semitones sharp and drops at once, which is the kick at the front. The long decay is the boom.",
    bpm: 128,
    riff: [
      [0, 24, 1.05],
      [1.5, 24, 0.35],
      [2.5, 24, 0.7],
      [3.5, 27, 0.35],
    ],
    steps: [
      {
        title: 'Sub',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': false,
          'oscA.pulse': false,
          'oscA.octave': '0',
          'oscA.freq': 0,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '0',
          'oscB.freq': 0,
          'mix.oscA': 0,
          'mix.oscB': 10,
          'filter.cutoff': 3.2,
          'filter.res': 0,
          'filter.kbd': 0,
          'filter.env': 0,
          'fenv.attack': 0,
          'fenv.decay': 3.8,
          'fenv.sustain': 0,
          'fenv.release': 3,
          'aenv.attack': 0,
          'aenv.decay': 7.2,
          'aenv.sustain': 0,
          'aenv.release': 6,
        },
      },
      {
        title: 'Kick',
        module: 'mod',
        why: '',
        set: {
          'mod.envAmt': 4,
          'mod.envRoute': 'direct',
          'mod.toBFreq': 'direct',
          'mode.retrig': true,
        },
        notes: {
          'mod.toBFreq': 'a quick pitch drop at the start.',
        },
        listen: 'a deep, rattling boom.',
      },
    ],
    context: {
      'aenv.decay': 'In this sound: the length of the boom.',
    },
    tweaks: [
      {
        id: 'aenv.decay',
        try: 'Raise to 8',
        hear: 'A car-shaking, endless boom.',
      },
      {
        id: 'mod.envAmt',
        try: 'Raise to 5.5',
        hear: 'A punchier, clickier kick.',
      },
    ],
  },
  {
    id: 'p1-get-down-brass',
    name: 'Party Brass Stab',
    ref: 'A bright, punchy brass stab with a quick blat, for early-1980s party funk',
    artist: 'Party funk horns',
    tags: ['brass', 'funk', '80s', 'stab'],
    level: 1,
    blurb: 'A bright, punchy synth-brass stab with a quick blat, made for party funk.',
    how: 'Two saws a few cents apart, a filter that blats open and settles, and short notes.',
    bpm: 110,
    riff: [
      [0.5, 67, 0.113],
      [0.75, 67, 0.113],
      [1.5, 70, 0.225],
      [2.25, 72, 0.113],
      [3.25, 70, 0.113],
      [3.5, 67, 0.225],
      [4.5, 65, 0.113],
      [4.75, 67, 0.338],
      [6.75, 65, 0.113],
      [7, 67, 0.225],
      [7.5, 70, 0.225],
    ],
    steps: [
      {
        title: 'Brass',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0.15,
          'mix.oscA': 7,
          'mix.oscB': 7,
          'filter.cutoff': 4.2,
          'filter.res': 1.5,
          'filter.kbd': 6,
          'filter.env': 4,
          'fenv.attack': 2,
          'fenv.decay': 4.8,
          'fenv.sustain': 3,
          'fenv.release': 3,
          'aenv.attack': 1,
          'aenv.decay': 5,
          'aenv.sustain': 7,
          'aenv.release': 2.5,
        },
        listen: 'punchy, celebratory stabs.',
      },
    ],
    context: {
      'fenv.attack': 'In this sound: the brassy blat.',
    },
    tweaks: [
      {
        id: 'fenv.attack',
        try: 'Raise to 4',
        hear: 'A swelling, softer horn.',
      },
      {
        id: 'filter.env',
        try: 'Raise to 5.5',
        hear: 'A brighter, rasping stab.',
      },
    ],
  },
  {
    id: 'p1-rosanna-brass',
    name: 'Swelling Synth Brass',
    ref: 'Warm synth brass that blooms open on every note, as in the synth horn line of Toto’s "Rosanna"',
    artist: 'Toto',
    tags: ['brass', 'pop rock', '80s', 'swell'],
    level: 2,
    blurb: 'A warm, swelling synth-brass line with a filter that blooms on every note.',
    how: 'Two saws with a slow filter attack: the swell of a brass section, but synthetic.',
    bpm: 80,
    riff: [
      [0, 64, 1.35],
      [1.5, 62, 0.45],
      [2, 64, 0.9],
      [3, 67, 0.9],
      [4, 69, 1.8],
      [6, 67, 0.9],
      [7, 64, 0.9],
      [8, 62, 2.7],
      [11, 59, 0.9],
    ],
    steps: [
      {
        title: 'Brass saws',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 0.12,
          'mix.oscA': 7,
          'mix.oscB': 7,
          'filter.cutoff': 3.8,
          'filter.res': 1.5,
          'filter.kbd': 6,
          'filter.env': 4,
          'fenv.attack': 4.5,
          'fenv.decay': 6,
          'fenv.sustain': 5,
          'fenv.release': 4,
          'aenv.attack': 3,
          'aenv.decay': 6,
          'aenv.sustain': 9,
          'aenv.release': 4,
          'glide.rate': 1,
          'glide.mode': 'normal',
        },
        listen: 'a warm, blooming horn line.',
      },
    ],
    context: {
      'fenv.attack': 'In this sound: how slowly each note blooms.',
    },
    tweaks: [
      {
        id: 'fenv.attack',
        try: 'Raise to 6',
        hear: 'Slow, orchestral swells.',
      },
      {
        id: 'oscB.freq',
        try: 'Raise to 0.3',
        hear: 'A wider section.',
      },
    ],
  },
  {
    id: 'p1-loves-theme-strings',
    name: 'Disco String Line',
    ref: 'A single soaring string line with vibrato, the sweeping violins of 1970s symphonic disco',
    artist: 'Disco strings',
    tags: ['strings', 'disco', '70s', 'lush'],
    level: 2,
    blurb:
      'A soaring, lush, single string line with vibrato, the sweeping violins of symphonic disco.',
    how: 'Two saws a little apart, thinned at the bottom by keyboard tracking, a soft attack, and the LFO for vibrato.',
    bpm: 100,
    riff: [
      [0, 72, 1.35],
      [1.5, 71, 0.45],
      [2, 69, 0.9],
      [3, 67, 0.9],
      [4, 76, 1.8],
      [6, 74, 0.9],
      [7, 72, 0.9],
      [8, 71, 1.35],
      [9.5, 69, 0.45],
      [10, 67, 0.9],
      [11, 65, 0.9],
      [12, 64, 3.6],
    ],
    steps: [
      {
        title: 'Violins',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '3',
          'oscA.freq': 0,
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '3',
          'oscB.freq': 0.2,
          'mix.oscA': 7,
          'mix.oscB': 7,
          'filter.cutoff': 5.6,
          'filter.res': 1,
          'filter.kbd': 7,
          'filter.env': 1,
          'fenv.attack': 3,
          'fenv.decay': 6,
          'fenv.sustain': 7,
          'fenv.release': 4.5,
          'aenv.attack': 3.5,
          'aenv.decay': 6,
          'aenv.sustain': 9,
          'aenv.release': 5.5,
        },
      },
      {
        title: 'Vibrato',
        module: 'mod',
        why: '',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 7,
          'mod.lfoAmt': 1,
          'mod.lfoRoute': 'direct',
          'mod.toAFreq': 'direct',
          'mod.toBFreq': 'direct',
        },
        listen: 'sweeping, romantic strings.',
      },
    ],
    context: {
      'oscB.freq': 'In this sound: the gap that makes two players.',
    },
    tweaks: [
      {
        id: 'oscB.freq',
        try: 'Raise to 0.4',
        hear: 'A fuller section.',
      },
      {
        id: 'aenv.attack',
        try: 'Raise to 5',
        hear: 'A slower, more legato bow.',
      },
    ],
  },
  {
    id: 'p1-cello-sustain',
    name: 'Sustained Cello Line',
    ref: 'A long, warmly bowed low string with a slow vibrato, minimal and moving',
    artist: 'Solo cello',
    tags: ['strings', 'minimalism', '80s', 'cello'],
    level: 2,
    blurb: 'A long, sustained, warmly bowed low string with a slow vibrato, minimal and moving.',
    how: 'A saw and narrow pulse, a slow bow attack, and a gentle vibrato from the LFO.',
    bpm: 56,
    riff: [
      [0, 43, 4.05],
      [4, 45, 4.05],
      [8, 41, 4.05],
      [12, 38, 3.98],
    ],
    steps: [
      {
        title: 'Bowed low',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 2.5,
          'oscB.octave': '1',
          'oscB.freq': 0.1,
          'mix.oscA': 7,
          'mix.oscB': 5,
          'filter.cutoff': 4.4,
          'filter.res': 1.5,
          'filter.kbd': 6,
          'filter.env': 1,
          'fenv.attack': 5,
          'fenv.decay': 6,
          'fenv.sustain': 7,
          'fenv.release': 5,
          'aenv.attack': 5.5,
          'aenv.decay': 6,
          'aenv.sustain': 10,
          'aenv.release': 6,
        },
      },
      {
        title: 'Vibrato',
        module: 'mod',
        why: '',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 6.6,
          'mod.lfoAmt': 0.9,
          'mod.lfoRoute': 'direct',
          'mod.toAFreq': 'direct',
          'mod.toBFreq': 'direct',
        },
        listen: 'long, singing low notes.',
      },
    ],
    context: {
      'aenv.attack': "In this sound: the bow's slow draw.",
    },
    tweaks: [
      {
        id: 'aenv.attack',
        try: 'Lower to 4',
        hear: 'A firmer bow.',
      },
      {
        id: 'mod.lfoAmt',
        try: 'Raise to 1.4',
        hear: 'A more expressive vibrato.',
      },
    ],
  },
  {
    id: 'p1-songbird-sax',
    name: 'Soprano Sax',
    ref: 'A bright, breathy, slightly nasal soprano sax with a soft attack and vibrato, as smooth jazz uses it',
    artist: 'Smooth jazz soprano sax',
    tags: ['wind', 'smooth jazz', '80s', 'saxophone'],
    level: 2,
    blurb: 'A bright, breathy, slightly nasal soprano saxophone with a soft attack and vibrato.',
    how: 'A narrow pulse with a little noise for breath, a resonant mid filter for the reed, a soft attack and vibrato.',
    bpm: 84,
    riff: [
      [0, 74, 0.95],
      [1, 76, 0.475],
      [1.5, 78, 0.475],
      [2, 81, 1.9],
      [4, 79, 0.475],
      [4.5, 78, 0.475],
      [5, 76, 0.95],
      [6, 74, 0.95],
      [7, 71, 0.475],
      [7.5, 73, 0.475],
      [8, 74, 2.85],
    ],
    steps: [
      {
        title: 'Reed',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 2.5,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'mix.oscA': 8,
          'mix.oscB': 0,
          'mix.noise': 1,
          'filter.cutoff': 5.6,
          'filter.res': 3.5,
          'filter.kbd': 7,
          'filter.env': 1.5,
          'fenv.attack': 3,
          'fenv.decay': 6,
          'fenv.sustain': 6,
          'fenv.release': 4,
          'aenv.attack': 3,
          'aenv.decay': 6,
          'aenv.sustain': 9,
          'aenv.release': 4,
        },
      },
      {
        title: 'Vibrato',
        module: 'mod',
        why: '',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 7.1,
          'mod.lfoAmt': 1.1,
          'mod.lfoRoute': 'direct',
          'mod.toAFreq': 'direct',
          'glide.rate': 1.2,
          'glide.mode': 'auto',
        },
        listen: 'a sweet, singing soprano sax.',
      },
    ],
    context: {
      'filter.res': "In this sound: the reed's nasal edge.",
    },
    tweaks: [
      {
        id: 'mix.noise',
        try: 'Raise to 2.5',
        hear: 'A breathier sax.',
      },
      {
        id: 'filter.res',
        try: 'Raise to 5',
        hear: 'A brighter, more nasal reed.',
      },
    ],
  },
  {
    id: 'p1-down-under-flute',
    name: 'Bright Folk Flute',
    ref: 'A bright, breathy flute with a puffy attack, for a jaunty pop riff',
    artist: 'Pop flute',
    tags: ['wind', 'pop', '80s', 'flute'],
    level: 1,
    blurb: 'A bright, breathy flute with a puffy attack, for a jaunty, playful riff.',
    how: 'A triangle with noise for the breath, a filter envelope puff at each note, and a small vibrato.',
    bpm: 104,
    riff: [
      [0, 71, 0.4],
      [0.5, 73, 0.4],
      [1, 74, 0.4],
      [1.5, 76, 0.4],
      [2, 78, 0.8],
      [3, 76, 0.4],
      [3.5, 74, 0.4],
      [4, 73, 0.4],
      [4.5, 71, 0.4],
      [5, 69, 0.4],
      [5.5, 71, 0.4],
      [6, 73, 1.6],
    ],
    steps: [
      {
        title: 'Breathy',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': false,
          'oscA.pulse': false,
          'oscA.octave': '3',
          'oscA.freq': 0,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '3',
          'oscB.freq': 0,
          'mix.oscA': 0,
          'mix.oscB': 8,
          'mix.noise': 1.5,
          'filter.cutoff': 5.8,
          'filter.res': 1,
          'filter.kbd': 7,
          'filter.env': 2,
          'fenv.attack': 0,
          'fenv.decay': 4,
          'fenv.sustain': 4,
          'fenv.release': 3,
          'aenv.attack': 2,
          'aenv.decay': 5,
          'aenv.sustain': 8,
          'aenv.release': 3.5,
        },
      },
      {
        title: 'Vibrato',
        module: 'mod',
        why: '',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 7.2,
          'mod.lfoAmt': 1,
          'mod.lfoRoute': 'direct',
          'mod.toBFreq': 'direct',
        },
        listen: 'a playful, puffing flute.',
      },
    ],
    context: {
      'mix.noise': 'In this sound: the breath.',
    },
    tweaks: [
      {
        id: 'mix.noise',
        try: 'Raise to 3',
        hear: 'A windier flute.',
      },
      {
        id: 'filter.env',
        try: 'Raise to 3.5',
        hear: 'A stronger chiff.',
      },
    ],
  },
  {
    id: 'p1-aguirre-drone',
    name: 'Choir-Like Drone',
    ref: 'A haunting, choir-like drone that swells and breathes for ever, close to Popol Vuh’s "Aguirre"',
    artist: 'Popol Vuh',
    tags: ['drone', 'krautrock', '70s', 'film'],
    level: 2,
    blurb: 'A haunting, choir-like, endlessly sustained drone that slowly swells and breathes.',
    how: 'DRONE holds the sound with no key. A saw and a triangle a fifth apart, a resonant filter around the vowel range, and the LFO slowly moving it.',
    bpm: 50,
    riff: [[0, 50, 15.98]],
    steps: [
      {
        title: 'Choir',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '2',
          'oscB.freq': 5,
          'mix.oscA': 6,
          'mix.oscB': 7,
          'filter.cutoff': 4.4,
          'filter.res': 5,
          'filter.kbd': 3,
          'filter.env': 0,
          'aenv.attack': 6,
          'aenv.decay': 6,
          'aenv.sustain': 10,
          'aenv.release': 7,
          'mode.drone': true,
        },
      },
      {
        title: 'Breathe',
        module: 'mod',
        why: '',
        set: {
          'lfo.tri': true,
          'lfo.saw': false,
          'lfo.pulse': false,
          'lfo.rate': 1,
          'mod.lfoAmt': 3.5,
          'mod.lfoRoute': 'direct',
          'mod.toFilter': 'direct',
        },
        listen: 'a mystical, breathing choir.',
      },
    ],
    context: {
      'filter.res': 'In this sound: the vowel of the choir.',
    },
    tweaks: [
      {
        id: 'filter.res',
        try: 'Raise to 7',
        hear: 'A more vocal, singing choir.',
      },
      {
        id: 'lfo.rate',
        try: 'Lower to 0',
        hear: 'A slower breath.',
      },
    ],
  },
  {
    id: 'p1-industrial-drone',
    name: 'Industrial Drone',
    ref: 'A queasy, buzzing ring-modulated drone, as grim as Throbbing Gristle’s "Hamburger Lady"',
    artist: 'Throbbing Gristle',
    tags: ['drone', 'industrial', '70s', 'dark', 'poly-mod'],
    level: 3,
    blurb: 'A queasy, buzzing, ring-modulated drone, unsettling and grim.',
    how: 'Oscillator B, slightly off, frequency-modulates Oscillator A and the filter at once, giving an unstable, clangy drone. DRONE keeps it going with no key.',
    bpm: 60,
    riff: [[0, 33, 15.98]],
    steps: [
      {
        title: 'Unstable',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': true,
          'oscA.pulse': false,
          'oscA.octave': '1',
          'oscA.freq': 0,
          'oscB.saw': false,
          'oscB.tri': false,
          'oscB.pulse': true,
          'oscB.pw': 3,
          'oscB.octave': '2',
          'oscB.freq': 1.2,
          'mix.oscA': 7,
          'mix.oscB': 4,
          'filter.cutoff': 4,
          'filter.res': 4,
          'filter.kbd': 3,
          'filter.env': 0,
          'aenv.attack': 4,
          'aenv.decay': 6,
          'aenv.sustain': 10,
          'aenv.release': 6,
          'mode.drone': true,
        },
      },
      {
        title: 'Ring',
        module: 'mod',
        why: '',
        set: {
          'mod.oscBAmt': 5,
          'mod.oscBRoute': 'direct',
          'mod.toAFreq': 'direct',
          'mod.toFilter': 'direct',
        },
        listen: 'a grim, queasy, buzzing drone.',
      },
    ],
    context: {
      'mod.oscBAmt': 'In this sound: how unstable the drone is.',
    },
    tweaks: [
      {
        id: 'oscB.freq',
        try: 'Move between 0.5 and 3',
        hear: 'Different queasy beats.',
      },
      {
        id: 'mod.oscBAmt',
        try: 'Raise to 7',
        hear: 'Harsh, noise-like grit.',
      },
    ],
  },
  {
    id: 'p1-your-love-seq',
    name: 'Chicago Sequence',
    ref: 'The hypnotic, glistening sixteenth-note loop of Frankie Knuckles and Jamie Principle’s "Your Love"',
    artist: 'Frankie Knuckles',
    tags: ['seq', 'chicago house', '80s', 'hypnotic'],
    level: 1,
    blurb:
      'A hypnotic, glistening sixteenth-note sequence that loops for ever, one of the great house riffs.',
    how: 'A pulse and a triangle with a soft, rounded pluck, and a gentle resonance.',
    bpm: 120,
    riff: [
      [0, 49, 0.15],
      [0.25, 61, 0.15],
      [0.5, 56, 0.15],
      [0.75, 54, 0.15],
      [1, 61, 0.15],
      [1.25, 56, 0.15],
      [1.5, 54, 0.15],
      [1.75, 52, 0.15],
      [2, 49, 0.15],
      [2.25, 61, 0.15],
      [2.5, 56, 0.15],
      [2.75, 54, 0.15],
      [3, 61, 0.15],
      [3.25, 56, 0.15],
      [3.5, 54, 0.15],
      [3.75, 52, 0.15],
      [4, 45, 0.15],
      [4.25, 57, 0.15],
      [4.5, 52, 0.15],
      [4.75, 51, 0.15],
      [5, 57, 0.15],
      [5.25, 52, 0.15],
      [5.5, 51, 0.15],
      [5.75, 49, 0.15],
      [6, 45, 0.15],
      [6.25, 57, 0.15],
      [6.5, 52, 0.15],
      [6.75, 51, 0.15],
      [7, 57, 0.15],
      [7.25, 52, 0.15],
      [7.5, 51, 0.15],
      [7.75, 49, 0.15],
    ],
    steps: [
      {
        title: 'Glistening',
        module: 'osc',
        why: '',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 4,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscB.saw': false,
          'oscB.tri': true,
          'oscB.pulse': false,
          'oscB.octave': '1',
          'oscB.freq': 0,
          'mix.oscA': 7,
          'mix.oscB': 5,
          'filter.cutoff': 4.6,
          'filter.res': 3,
          'filter.kbd': 6,
          'filter.env': 2.5,
          'fenv.attack': 0,
          'fenv.decay': 4.6,
          'fenv.sustain': 1,
          'fenv.release': 3.5,
          'aenv.attack': 0,
          'aenv.decay': 5,
          'aenv.sustain': 2,
          'aenv.release': 3.5,
        },
        listen: 'a hypnotic, rolling, shimmering sequence.',
      },
    ],
    context: {
      'filter.env': 'In this sound: the glisten on each step.',
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Raise to 6',
        hear: 'A brighter, more urgent sequence.',
      },
      {
        id: 'aenv.release',
        try: 'Raise to 5',
        hear: 'Notes that blur together.',
      },
    ],
  },
  {
    id: 'p1-rattling-lute',
    name: 'Rattling Lute',
    ref: 'A plucked string with a loose rattle on it, the kind some lutes and harps are built to have',
    artist: 'Desert blues',
    tags: ['pluck', 'buzz', 'string'],
    level: 3,
    blurb: 'A dry plucked string with a buzz that fades before the note does.',
    how: 'Many lutes and harps carry a scrap of metal or a flat bridge that makes the string rattle. Here Oscillator B is the rattle. It is kept out of the mixer and sent to the filter, which it opens and shuts once for each of its own cycles, so it roughens the note without adding one. B is tuned an octave above A and very slightly sharp, so the rattle slowly changes as the note rings.',
    bpm: 98,
    riff: [
      [0, 57, 0.45],
      [0.5, 60, 0.45],
      [1, 62, 0.7],
      [1.75, 60, 0.2],
      [2, 64, 0.95],
      [3, 62, 0.45],
      [3.5, 60, 0.45],
      [4, 57, 0.45],
      [4.5, 55, 0.45],
      [5, 57, 0.7],
      [5.75, 60, 0.2],
      [6, 57, 1.9],
    ],
    steps: [
      {
        title: 'A thin string',
        module: 'osc',
        why: 'Oscillator A alone, on a narrow pulse, which has the nasal tone of a string plucked near its end.',
        set: {
          'oscA.saw': false,
          'oscA.pulse': true,
          'oscA.pw': 2.5,
          'oscA.octave': '2',
          'oscA.freq': 0,
          'oscA.sync': false,
          'mix.oscA': 9,
          'mix.oscB': 0,
          'mix.noise': 0,
        },
        listen: 'a thin, reedy held tone.',
      },
      {
        title: 'Pluck it',
        module: 'filter',
        why: 'Both envelopes strike at once and have no sustain. The filter falls faster than the volume, as the brightness of a string goes first.',
        set: {
          'filter.cutoff': 3.4,
          'filter.res': 2.5,
          'filter.env': 4.5,
          'filter.kbd': 7,
          'fenv.attack': 0,
          'fenv.decay': 5.8,
          'fenv.sustain': 0,
          'fenv.release': 5.8,
          'aenv.attack': 0,
          'aenv.decay': 7,
          'aenv.sustain': 0,
          'aenv.release': 6.2,
        },
        listen: 'a clean plucked string that goes dull as it fades.',
      },
      {
        title: 'Tune the rattle',
        module: 'osc',
        why: 'Oscillator B is a sawtooth an octave above A, following the keys, and stays at 0 in the mixer.',
        set: {
          'oscB.saw': true,
          'oscB.tri': false,
          'oscB.pulse': false,
          'oscB.octave': '3',
          'oscB.freq': 0.04,
          'oscB.kbd': true,
          'oscB.lo': 'normal',
        },
        notes: {
          'oscB.freq': 'a few hundredths of a semitone sharp, so the rattle never sits still.',
        },
        listen: 'no change yet: nothing is listening to B.',
      },
      {
        title: 'Loosen the bridge',
        module: 'mod',
        why: 'B goes to the filter on the DIRECT bus, hundreds of times a second. That is too fast to hear as a wobble and arrives as a buzz.',
        set: { 'mod.oscBAmt': 6.5, 'mod.oscBRoute': 'direct', 'mod.toFilter': 'direct' },
        listen: 'a rattle on the front of every note, gone before the string stops.',
      },
    ],
    context: {
      'mod.oscBAmt': 'In this sound: how loose the rattle is.',
      'oscB.freq': 'In this sound: how fast the rattle drifts against the string.',
      'mix.oscB': 'In this sound: at 0. You hear what B does and not B.',
    },
    tweaks: [
      {
        id: 'mod.oscBAmt',
        try: 'Move between 0 and 9',
        hear: 'From a clean string to one that buzzes like a comb and paper.',
      },
      {
        id: 'oscB.freq',
        try: 'Raise to 2',
        hear: 'The rattle no longer agrees with the string, and it turns to metal.',
      },
      {
        id: 'aenv.decay',
        try: 'Lower to 5.5',
        hear: 'A damped string: all rattle and no ring.',
      },
    ],
  },
  ...ARPEGGIOS,
];
