/**
 * The 2600's library sounds, as specs for `lesson-writer.ts`: converted from its JSON (t-353), and written
 * here from now on. After an edit, write the library again and run its check:
 *
 *   npx tsx scripts/app/sounds/write.ts b2600
 *   npm run check:synths -- b2600 --compare
 *
 * See `.context/app/sound-specs.md`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';

export const SOUNDS: SoundSpec[] = [
  {
    id: 'monster-sync-lead',
    name: 'Monster Sync Lead',
    ref: 'A snarling sync lead that tears open on every note, the voice carrying Edgar Winter’s "Frankenstein"',
    artist: 'Edgar Winter',
    tags: ['lead', 'rock', '70s'],
    level: 2,
    blurb:
      'A snarling rock lead: two synced oscillators with a tearing sweep on the front of every note.',
    how: 'VCO 2 is synced to VCO 1, so it plays VCO 1’s pitch whatever its own slider says, and raising its frequency adds sharp harmonics instead of raising the note. The ADSR is already wired to VCO 2’s pitch, so one slider makes every note sweep from harsh to mellow. The filter is left fairly open with a little envelope, and portamento plus vibrato make it sing like a guitar.',
    bpm: 120,
    riff: [
      [0, 57, 0.4],
      [0.5, 60, 0.4],
      [1, 62, 0.9],
      [2, 64, 0.4],
      [2.5, 62, 0.4],
      [3, 60, 0.4],
      [3.5, 57, 1.9],
      [6, 55, 0.4],
      [6.5, 57, 1.4],
    ],
    steps: [
      {
        title: 'Two pulse waves into the filter',
        module: 'osc',
        why: 'Two VCOs (voltage-controlled oscillators, the parts that make the raw tone) go into the VCF (voltage-controlled filter) at different pitches. For now they clash; the next step locks them together. VCO 2 FREQUENCY 5.7 (about 700 Hz): about an octave and a half above VCO 1. Once synced, this slider becomes a tone control rather than a pitch.',
        set: {
          'vco1.freq': 4.57,
          'vco1.pw': 50,
          'vco2.freq': 5.72,
          'vco2.pw': 35,
          'vcf.vco1': 7,
          'vcf.vco2': 8,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.freq':
            'middle C plays middle C. The 2600 has no octave switch, so this one slider is the whole pitch range, marked in decades.',
          'vco2.pw': 'VCO 1 is a hollow square; VCO 2 is narrower and more nasal.',
          'vcf.vco2':
            'the filter’s own input sliders. Each brings that oscillator’s pulse wave into the filter.',
        },
        listen:
          'two separate notes a strange interval apart. Pull VCO 2’s VCF AUDIO slider down to hear VCO 1 alone.',
      },
      {
        title: 'Switch on SYNC for VCO 2',
        module: 'osc',
        why: 'Hard sync turns the clash into one note with a sharp, tearing edge. This is the core of the sync lead.',
        set: {
          'vco2.sync': true,
        },
        notes: {
          'vco2.sync':
            'VCO 2 restarts its wave every time VCO 1 starts a cycle, so it plays VCO 1’s pitch. Its own frequency now sets how many sharp harmonics sit on top: higher is brighter and more nasal, lower is closer to a plain pulse.',
        },
        listen:
          'the second note vanishes and the tone gets a bright, vocal bite. Move VCO 2’s FREQUENCY slider while holding a key: the note stays put and the tone sweeps.',
      },
      {
        title: 'Let the ADSR sweep VCO 2',
        module: 'env',
        why: 'The ADSR (the four-stage envelope: attack, decay, sustain, release) now sweeps VCO 2’s frequency on every note. Because VCO 2 is synced, that is a tone sweep, not a pitch dive. ADSR (FM) 5 under VCO 2. SUSTAIN 30%: where the tone rests while a note is held. RELEASE 270 ms: how long notes fade after you let go. The ADSR also drives the VCA (voltage-controlled amplifier), so these times shape loudness too.',
        set: {
          'vco2.fmAdsr': 5,
          'adsr.a': 0,
          'adsr.d': 6,
          'adsr.s': 3,
          'adsr.r': 5,
        },
        notes: {
          'vco2.fmAdsr':
            'the size of the sweep. ARP calls pitch inputs FM, frequency modulation. This one slider is most of the sound; switch SYNC off and it becomes a wild pitch dive.',
          'adsr.d':
            'the tone starts at its most torn and settles over about half a second. Shorter is a spit; longer is a slow “yeow”.',
        },
        listen:
          'a harsh snarl at the start of each note that mellows. Sweep ADSR (FM) from 0 to 8 to hear the sweep grow.',
      },
      {
        title: 'Open filter, a little envelope',
        module: 'filter',
        why: 'The filter stays mostly open so the sync sweep comes through, with just enough movement to add bite. CUTOFF 7.6 (3.2 kHz): above the default, so the bright sync harmonics pass. Lower it and the snarl turns dull.',
        set: {
          'vcf.freq': 7.63,
          'vcf.res': 2.5,
          'vcf.adsr': 2,
          'vcf.kbd': 7,
        },
        notes: {
          'vcf.res': 'a small boost at the cutoff, giving a slightly nasal edge.',
          'vcf.adsr':
            'the same envelope pushes the cutoff up a little at the start of each note, adding to the attack.',
          'vcf.kbd':
            'key tracking. The cutoff follows the notes at 70%, so high notes stay bright.',
        },
        listen:
          'a sharper front edge on each note. Pull ADSR (VCF CONTROL) to 0 to hear it lose some bite.',
      },
      {
        title: 'Glide, vibrato and a little spring',
        module: 'glide',
        why: 'Glide, vibrato and a little reverb make the lead sing like a guitar solo.',
        set: {
          'porta.on': true,
          'porta.amount': 2.5,
          'vco1.fmLfo': 2.2,
          'lfo.speed': 5.6,
          'rev.left': 2,
          'rev.right': 2,
        },
        notes: {
          'porta.amount':
            'the pitch slides between notes like a string bend. Longer slides sound lazier; shorter ones tighter.',
          'lfo.speed':
            'the LFO (low-frequency oscillator, a slow wave for modulation) is pre-wired to VCO 1’s pitch. VCO 2 follows because it is synced. Keep it low; above 4 it becomes a siren.',
          'rev.right': 'a little of the spring reverb, which puts the lead in a room.',
        },
        listen:
          'slides between notes played legato, and a gentle wobble on long notes. Play a fast run to hear the glide smear it.',
      },
    ],
    context: {
      'vco2.sync':
        'Locks VCO 2 to VCO 1. Switch it off and the sweep becomes a wild pitch dive on every note.',
      'vco2.freq':
        'With sync on this is a tone control: higher settings add more, sharper harmonics.',
      'vco2.fmAdsr': 'The size of the sweep. This single slider is most of the sound.',
      'adsr.d':
        'How long each sweep takes to settle. Short is a spit; long is a slow, vocal "yeow".',
      'adsr.s': 'Where the tone settles while a note is held.',
      'porta.amount': 'The speed of the slide between notes, heard as a guitar-like bend.',
      'vco1.fmLfo': 'Vibrato depth. Keep it low; above 4 it turns into a siren.',
    },
    tweaks: [
      {
        id: 'vco2.fmAdsr',
        try: 'Move between 3 and 8',
        hear: 'From a subtle bite to a screaming, tearing attack on every note.',
      },
      {
        id: 'adsr.d',
        try: 'Lengthen to 8',
        hear: 'Each note sweeps slowly, like a wah pedal being rocked.',
      },
      {
        id: 'vco2.freq',
        try: 'Slide it by hand while holding a note',
        hear: 'The classic sync sweep, under your control.',
      },
      {
        id: 'vcf.mode',
        try: 'Switch to 4072',
        hear: 'Slightly thicker and dirtier, the later ARP filter.',
      },
    ],
  },
  {
    id: 'droid-chatter',
    name: 'Droid Chatter',
    ref: 'Ben Burtt’s R2-D2 in miniature: random bleeps and whistles that chatter away by themselves',
    artist: 'Ben Burtt',
    tags: ['fx', 'film', 'sci-fi'],
    level: 2,
    blurb: 'Excited robot bleeps and whistles that chatter away on their own.',
    how: 'The sample-and-hold picks a new random voltage several times a second, and it is already wired to VCO 1’s pitch, so the oscillator jumps between random notes. The envelope routing switch is set to S/H CLOCK, so the same clock fires the ADSR on every jump: each random note gets its own little chirp, bent by the ADSR on VCO 1’s pitch. The keyboard just moves the centre pitch.',
    bpm: 90,
    riff: [
      [0, 72, 1.8],
      [2, 76, 1.8],
      [4, 69, 1.8],
      [6, 74, 1.8],
    ],
    steps: [
      {
        title: 'A high, narrow pulse',
        module: 'osc',
        why: 'A high, narrow pulse gives the whistling, beepy voice the robot speaks with. For now it is one steady tone. CUTOFF 8.2 (5 kHz), RESONANCE 3.',
        set: {
          'vco1.freq': 6.14,
          'vco1.pw': 25,
          'vcf.vco1': 8,
          'vcf.freq': 8.16,
          'vcf.res': 3,
          'vcf.kbd': 5,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.freq':
            'the VCO (voltage-controlled oscillator) sits high, which sounds small and excited.',
          'vco1.pw': 'a narrow pulse, thinner and more whistly than a square.',
          'vcf.vco1': 'VCO 1’s level into the VCF (voltage-controlled filter).',
          'vcf.res': 'the filter is open, with a little boost at the cutoff for a sharper edge.',
          'vcf.kbd': 'key tracking at half. The cutoff follows the keyboard partly.',
        },
        listen:
          'a thin, bright beep on each key. Change PULSE WIDTH towards 50 to hear it go hollower.',
      },
      {
        title: 'Random notes from the sample-and-hold',
        module: 'mod',
        why: 'The sample-and-hold makes random pitch jumps: the chatter. S/H OUT (FM) 7 under VCO 1.',
        set: {
          'vco1.fmSh': 7,
          'sh.rate': 7.3,
          'sh.level': 8,
        },
        notes: {
          'vco1.fmSh':
            'how far the random steps move VCO 1’s pitch. FM means frequency modulation. Low settings mutter; high ones squeal across octaves.',
          'sh.rate':
            'the S&H (sample-and-hold) reads the noise about eight times a second and holds each reading, so the pitch jumps that often.',
          'sh.level': 'the size of the reading before it is held, so the size of the jumps.',
        },
        listen:
          'hold a key and the pitch leaps between random notes in one long warble. Lower RATE to hear it slow to a mutter.',
      },
      {
        title: 'Fire the envelopes from the S&H clock',
        module: 'mode',
        why: 'Now the same clock fires the envelopes, so each random note becomes its own syllable. This is what makes it talk. SUSTAIN 0: nothing held, so each blip ends before the next. RELEASE 93 ms: a short tail. The ADSR is pre-wired to the VCA (voltage-controlled amplifier), so this is the loudness of each blip.',
        set: {
          'env.src': 'sh',
          'adsr.a': 0,
          'adsr.d': 4.2,
          'adsr.s': 0,
          'adsr.r': 3.6,
        },
        notes: {
          'env.src': 'the sample-and-hold clock fires both envelopes on every tick, key or no key.',
          'adsr.d':
            'the ADSR (attack, decay, sustain, release envelope) peaks at once and falls in a short syllable.',
        },
        listen:
          'the warble breaks into separate beeps, and it keeps going without a key held. Set routing back to GATE IN to hear one long warble per key.',
      },
      {
        title: 'Bend each blip',
        module: 'env',
        why: 'A small pitch bend on each blip turns flat beeps into chirps. ADSR (FM) 3.5 under VCO 1.',
        set: {
          'vco1.fmAdsr': 3.5,
        },
        notes: {
          'vco1.fmAdsr':
            'the envelope pushes the pitch up at the start of each syllable and lets it fall with the decay. More gives a “bwee”, less a flat beep.',
        },
        listen: 'each syllable starts high and drops. Pull the slider to 0 and back to compare.',
      },
      {
        title: 'A little space',
        module: 'fx',
        why: 'A touch of spring reverb puts the droid in a small room instead of right in your ear.',
        set: {
          'rev.left': 1.5,
          'rev.right': 1.5,
        },
        notes: {
          'rev.right': 'low levels of the spring reverb. In this app both sliders add together.',
        },
        listen:
          'a short, metallic tail after each blip. Push both sliders up to hear the spring rattle.',
      },
    ],
    context: {
      'vco1.fmSh':
        'How wide the random notes leap. Low settings mutter; high settings squeal across octaves.',
      'sh.rate':
        'How fast it chatters. It also sets how often the envelopes fire, because of the routing switch.',
      'env.src':
        'S/H CLOCK is what makes it talk in separate syllables. Set it back to GATE IN for one long warble per key.',
      'vco1.fmAdsr': 'The chirp on each syllable. More gives a "bwee", less a flat beep.',
      'adsr.d': 'The length of each syllable.',
      'vco1.freq': 'The centre of the voice. Higher sounds smaller and more excited.',
    },
    tweaks: [
      {
        id: 'sh.rate',
        try: 'Sweep between 5 and 9',
        hear: 'From thoughtful muttering to frantic squealing.',
      },
      {
        id: 'vco1.fmAdsr',
        try: 'Raise to 6',
        hear: 'Each syllable becomes a whooping swoop.',
      },
      {
        id: 'env.src',
        try: 'Switch to GATE IN',
        hear: 'The chatter becomes one continuous warbling line, and stops when you let go.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 7',
        hear: 'A sharper, more electronic whistle.',
      },
    ],
  },
  {
    id: 'surf-and-wind',
    name: 'Surf and Wind',
    ref: 'Filtered noise rolling in and out like surf, the synthesised sea that washes through Jarre’s Oxygène',
    artist: 'Jean-Michel Jarre',
    tags: ['fx', 'ambient', '70s'],
    level: 1,
    blurb: 'Waves of filtered noise that roll in and out with a spring-reverb wash.',
    how: 'Pink noise goes into the filter with plenty of resonance, which turns the hiss into a whistling rush. VCO 2 is switched to LF so it becomes a very slow wave, and it is already wired to the filter cutoff: the rush rises and falls every eight seconds or so, like surf. Slow attack and release on the ADSR let each note swell in and fade out, and the spring reverb spreads it out.',
    bpm: 60,
    riff: [
      [0, 48, 7.5],
      [8, 55, 7.5],
    ],
    steps: [
      {
        title: 'Noise into the filter, oscillators out',
        module: 'mixer',
        why: 'Noise replaces the oscillator as the sound source. Pink noise is the sea: a soft rush rather than a hiss.',
        set: {
          'vcf.vco1': 0,
          'vcf.noise': 8,
          'noise.color': 5,
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.vco1':
            'takes the VCO (voltage-controlled oscillator) out of the VCF (voltage-controlled filter), so no pitch is left.',
          'vcf.noise': 'brings noise into the filter’s own input mixer.',
          'noise.color':
            'the middle of the colour slider. Up towards white is hissier wind; down towards LOW FREQ is a distant rumble.',
        },
        listen:
          'a steady rush on each key, with no note. Slide COLOR to hear it go from hiss to rumble.',
      },
      {
        title: 'A resonant, part-closed filter',
        module: 'filter',
        why: 'With the cutoff low and resonance up, the rush gets a whistling, windy centre. CUTOFF 5.7 (about 600 Hz): the filter removes most of the hiss. This is the pitch of the rush you hear between waves.',
        set: {
          'vcf.freq': 5.67,
          'vcf.res': 6.5,
          'vcf.kbd': 3,
        },
        notes: {
          'vcf.res':
            'a strong boost at the cutoff turns plain noise into a hollow whistle. Higher howls; lower is plain surf.',
          'vcf.kbd': 'a little key tracking, so higher keys give a slightly higher whistle.',
        },
        listen: 'a whistle inside the noise. Move CUTOFF slowly to hear the whistle move with it.',
      },
      {
        title: 'VCO 2 in LF moves the cutoff',
        module: 'mod',
        why: 'VCO 2 becomes a slow wave that pushes the filter up and down: the waves.',
        set: {
          'vco2.range': 'lf',
          'vco2.freq': 2.37,
          'vcf.vco2cv': 7,
        },
        notes: {
          'vco2.range':
            'the oscillator drops to sub-audio speed and stops following the keys. Any of the three can become an LFO (low-frequency oscillator) this way.',
          'vco2.freq':
            'about one cycle every eight seconds. Faster makes choppy water; slower a calm swell.',
          'vcf.vco2cv':
            'VCO 2’s sine is pre-wired to the cutoff. This slider sets how far it moves it, the size of the breakers.',
        },
        listen: 'hold a key and the rush rises and falls every few seconds.',
      },
      {
        title: 'Slow swell and fade',
        module: 'env',
        why: 'A slow envelope makes each note swell in and fade out like a wave on the shore. RELEASE 3.8 s: the sound dies away slowly after you let go. Shorter cuts the wave off.',
        set: {
          'adsr.a': 7.5,
          'adsr.d': 5,
          'adsr.s': 10,
          'adsr.r': 8.5,
        },
        notes: {
          'adsr.a':
            'the ADSR (attack, decay, sustain, release envelope) rises slowly. It is pre-wired to the VCA (voltage-controlled amplifier), so the noise fades in.',
          'adsr.s': 'with sustain at full, the decay has nothing to do.',
        },
        listen: 'tap a key briefly: it rises and takes nearly four seconds to fade.',
      },
      {
        title: 'Spring reverb',
        module: 'fx',
        why: 'The spring reverb spreads the surf into a wide, splashy space.',
        set: {
          'rev.left': 5,
          'rev.right': 5,
        },
        notes: {
          'rev.right':
            'half of each reverb channel. In this app the two add together, so this is a lot of reverb.',
        },
        listen:
          'the rush blurring into a longer wash. Pull both to 0 to hear the dry, closer sound.',
      },
    ],
    context: {
      'noise.color':
        'Pink in the middle is the sea. Slide up to white for a hissier wind, down towards LOW FREQ for a distant rumble.',
      'vcf.res': 'Turns hiss into a whistle. Higher settings give a hollow, howling wind.',
      'vco2.freq': 'In LF this is the speed of the waves.',
      'vcf.vco2cv': 'How far the waves move the filter. Higher gives bigger breakers.',
      'vcf.freq': 'The centre of the rush, heard in the quiet between waves.',
      'adsr.r': 'How long each wave dies away after you let go.',
    },
    tweaks: [
      {
        id: 'vco2.freq',
        try: 'Raise to about 3',
        hear: 'The waves speed up into a wind gusting through trees.',
      },
      {
        id: 'vcf.res',
        try: 'Push to 9',
        hear: 'A whistling, ghostly wind with a pitch you can play from the keyboard.',
      },
      {
        id: 'noise.color',
        try: 'Slide to 10 (white)',
        hear: 'Brighter, hissier spray.',
      },
      {
        id: 'rev.left',
        try: 'Take both reverb sliders to 0',
        hear: 'Drier and closer, with the rush right in front of you.',
      },
    ],
  },
  {
    id: 'jazz-funk-line',
    name: 'Jazz-Funk Reed Line',
    ref: 'Two beating pulse waves make a reedy, sliding line of the kind Joe Zawinul played on "Birdland"',
    artist: 'Joe Zawinul',
    tags: ['lead', 'jazz', '70s'],
    level: 1,
    blurb: 'A bright, reedy lead with sliding notes and a gentle filter bloom.',
    how: 'Two pulse waves at the same pitch, one slightly detuned, beat slowly against each other for a lively, reed-like tone. The ADSR opens the filter a little on each note, portamento lets the line slide between notes, and a light vibrato from the pre-wired LFO keeps held notes moving.',
    bpm: 104,
    riff: [
      [0, 67, 0.4],
      [0.5, 71, 0.4],
      [1, 74, 0.9],
      [2, 72, 0.4],
      [2.5, 71, 0.4],
      [3, 69, 0.9],
      [4, 67, 0.4],
      [4.5, 64, 0.4],
      [5, 67, 1.9],
    ],
    steps: [
      {
        title: 'Two pulses, slightly apart',
        module: 'osc',
        why: 'Two pulse waves at almost the same pitch drift in and out of phase, giving a lively, reedy tone.',
        set: {
          'vco1.pw': 30,
          'vco2.pw': 60,
          'vco2.fine': 0.15,
          'vcf.vco1': 7,
          'vcf.vco2': 6,
          'vcf.vco3': 0,
        },
        notes: {
          'vco2.pw':
            'VCO (voltage-controlled oscillator) 1 is narrow and reedy, like a soprano sax. VCO 2 is near a square and hollower. Towards 50% is more clarinet.',
          'vco2.fine': 'a hair sharp. More detune sounds wider and more out of tune.',
          'vcf.vco2': 'both pulses into the VCF (voltage-controlled filter).',
        },
        listen:
          'hold a note and hear a slow beating. Pull VCO 2’s slider down and the tone goes still.',
      },
      {
        title: 'A filter that blooms on each note',
        module: 'filter',
        why: 'The filter sits in the middle and opens a little on each note, a gentle bloom. CUTOFF 6.8 (1.5 kHz): below the default, so the tone is warmer.',
        set: {
          'vcf.freq': 6.75,
          'vcf.res': 3,
          'vcf.adsr': 3,
          'vcf.kbd': 7,
        },
        notes: {
          'vcf.res': 'a boost at the cutoff that adds a vocal edge.',
          'vcf.adsr':
            'the ADSR (attack, decay, sustain, release envelope) lifts the cutoff at the start of each note. Raise it for a brassier, more funky attack.',
          'vcf.kbd': 'key tracking, so higher notes stay bright.',
        },
        listen: 'a slight “wah” on each note. Pull ADSR to 0 to hear it go flat.',
      },
      {
        title: 'Soft, singing envelope',
        module: 'env',
        why: 'A softer envelope takes the click off and holds the notes, so the line sings. RELEASE 180 ms: notes tail off briefly. The ADSR also drives the VCA (voltage-controlled amplifier), so these times set loudness as well as the filter bloom.',
        set: {
          'adsr.a': 2.5,
          'adsr.d': 5.5,
          'adsr.s': 7,
          'adsr.r': 4.5,
        },
        notes: {
          'adsr.a': 'slightly slow, so notes start without a click.',
          'adsr.s': 'the bloom settles gently to a steady level.',
        },
        listen: 'smoother note starts. Set ATTACK to 0 to hear the click come back.',
      },
      {
        title: 'Slide and vibrato',
        module: 'glide',
        why: 'Slides between notes and a light vibrato give the line its character.',
        set: {
          'porta.on': true,
          'porta.amount': 2.2,
          'vco1.fmLfo': 2,
          'lfo.speed': 5.2,
          'rev.left': 2,
          'rev.right': 2,
        },
        notes: {
          'porta.amount':
            'pitch slides between notes. Short enough to stay in time, long enough to hear.',
          'lfo.speed':
            'the LFO (low-frequency oscillator) is pre-wired to VCO 1’s pitch only. FM is ARP’s name for pitch input. VCO 2 has none, so it also shimmers against VCO 1.',
          'rev.right': 'a little spring reverb for room.',
        },
        listen:
          'slides between notes and a gentle wobble. Switch PORTAMENTO off to hear the notes jump.',
      },
    ],
    context: {
      'vco2.fine':
        'The slow beating between the two oscillators. More detune sounds wider and more out of tune.',
      'vco1.pw':
        'A narrow pulse sounds reedy, like a soprano sax. At 50% it is hollower and more clarinet-like.',
      'vcf.adsr': 'The bloom on each note. Raise it for a brassier, more funky attack.',
      'porta.amount':
        'How long each slide takes. Short enough to stay in time, long enough to hear.',
      'vco1.fmLfo': 'Only VCO 1 has vibrato, so it also shimmers against VCO 2.',
    },
    tweaks: [
      {
        id: 'porta.amount',
        try: 'Raise to 4',
        hear: 'Lazy, swooping slides between every note.',
      },
      {
        id: 'vcf.adsr',
        try: 'Raise to 6',
        hear: 'A wah-like quack on each note.',
      },
      {
        id: 'vco2.fine',
        try: 'Set to 0.5',
        hear: 'Wider and more honky, like two slightly out-of-tune horns.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 6',
        hear: 'A more synthetic, squelchy line.',
      },
    ],
  },
  {
    id: 'three-vco-bass',
    name: 'Three-Oscillator Funk Bass',
    ref: 'Three oscillators stacked into a thick, plucky bass for 1970s funk and disco',
    artist: 'Classic technique',
    tags: ['bass', 'funk', '70s'],
    level: 1,
    blurb:
      'A thick, punchy bass from all three oscillators, with a quick filter pluck on every note.',
    how: 'VCO 1 and VCO 2 play the same low note, slightly detuned, and VCO 3 adds a sawtooth an octave below. All three already reach the filter through their own sliders, so it is just a matter of raising them. The ADSR is pre-wired to the filter cutoff: a short decay and low sustain give each note a pluck, and the exponential VCA input keeps the tails natural.',
    bpm: 112,
    riff: [
      [0, 48, 0.4],
      [0.75, 48, 0.2],
      [1, 55, 0.2],
      [1.5, 58, 0.4],
      [2, 48, 0.4],
      [2.75, 51, 0.2],
      [3, 53, 0.2],
      [3.5, 55, 0.4],
    ],
    steps: [
      {
        title: 'Two pulses, two octaves down',
        module: 'osc',
        why: 'Two VCOs (voltage-controlled oscillators) go down two octaves and beat against each other for a wide, thick bass.',
        set: {
          'vco1.freq': 2.94,
          'vco2.freq': 2.94,
          'vco2.fine': 0.12,
          'vco1.pw': 50,
          'vco2.pw': 40,
          'vcf.vco1': 8,
          'vcf.vco2': 7,
        },
        notes: {
          'vco2.freq': 'middle C now plays C2, low bass.',
          'vco2.fine': 'a tiny detune. They beat slowly, so two sound like more than one.',
          'vco2.pw': 'one square, one a bit narrower, for a mix of hollow and nasal.',
          'vcf.vco2': 'both into the VCF (voltage-controlled filter).',
        },
        listen: 'a low pulse bass with slow movement. Mute VCO 2’s slider to hear it go static.',
      },
      {
        title: 'VCO 3 an octave lower still',
        module: 'osc',
        why: 'VCO 3 adds a sub octave for weight.',
        set: {
          'vco3.freq': 2.13,
          'vcf.vco3': 6,
        },
        notes: {
          'vco3.freq': 'an octave below the others.',
          'vcf.vco3':
            'VCO 3 reaches the filter as a sawtooth, unlike the other two. Raise it for a heavier bass.',
        },
        listen:
          'more weight you feel as much as hear. On small speakers you mostly lose it; try headphones.',
      },
      {
        title: 'Dark filter with a pluck',
        module: 'filter',
        why: 'The filter closes to a thud and opens briefly on each note: the pluck. CUTOFF 4.6 (249 Hz): dark. This is how the bass rests between plucks.',
        set: {
          'vcf.freq': 4.64,
          'vcf.res': 3,
          'vcf.adsr': 5,
          'vcf.kbd': 5,
        },
        notes: {
          'vcf.res': 'adds a rubbery, vocal edge to the pluck.',
          'vcf.adsr':
            'how far the ADSR (attack, decay, sustain, release envelope) opens the cutoff on each note. More is a bigger pluck.',
          'vcf.kbd': 'half key tracking. Higher notes open a little more.',
        },
        listen: 'a bright snap at the start of each note. Pull ADSR to 0 to hear a dull thud.',
      },
      {
        title: 'Short, punchy envelope',
        module: 'env',
        why: 'A short envelope keeps the bass tight and punchy. RELEASE 86 ms: notes stop cleanly. The ADSR also drives the VCA (voltage-controlled amplifier) through its exponential input, so tails die off naturally.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4.2,
          'adsr.s': 3,
          'adsr.r': 3.5,
        },
        notes: {
          'adsr.a': 'instant, so the pluck lands on the beat.',
          'adsr.s':
            'the pluck and the note’s bloom fade quickly to a low level. Longer DECAY gives a slower “wow”.',
        },
        listen:
          'the gaps between notes in a riff. Sweep DECAY while playing to hear the groove tighten and loosen.',
      },
    ],
    context: {
      'vco2.fine': 'The slow beating that makes two oscillators sound like more than one.',
      'vcf.vco3':
        'The sub-octave weight. Raise it for a heavier bass; on small speakers you mostly lose it.',
      'vcf.freq': 'How dark the bass rests between plucks.',
      'vcf.adsr': 'The size of the pluck on each note.',
      'adsr.d': 'The length of the pluck, and of the note’s bloom.',
      'vcf.res': 'Adds a rubbery, vocal edge to the pluck.',
    },
    tweaks: [
      {
        id: 'vcf.adsr',
        try: 'Raise to 7',
        hear: 'A brighter, quackier attack on every note.',
      },
      {
        id: 'adsr.d',
        try: 'Shorten to 3',
        hear: 'Tighter and more percussive, like a slapped string.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 6',
        hear: 'The pluck turns into a squelch.',
      },
      {
        id: 'vcf.mode',
        try: 'Switch to 4072',
        hear: 'A little more grit in the low end.',
      },
    ],
  },
  {
    id: 'ring-bells',
    name: 'Ring-Mod Bells',
    ref: 'Clangy, out-of-tune bell tones from a ring modulator, a 1970s electronic chime',
    artist: 'Classic technique',
    tags: ['keys', 'bell', 'ambient'],
    level: 1,
    blurb: 'Clangy, bell-like tones from the ring modulator, ringing out into the spring reverb.',
    how: 'The ring modulator multiplies VCO 1’s sawtooth by VCO 2’s sine. The result contains neither pitch, only their sum and difference, and when the two are not tuned to a simple ratio those new frequencies do not line up as a normal note does. That is what makes it sound like a bell. The ring modulator is pre-wired into the filter, so it only needs its slider raised; a long decay and reverb do the rest.',
    bpm: 72,
    riff: [
      [0, 72, 0.5],
      [1, 76, 0.5],
      [2, 79, 0.5],
      [3, 74, 1.5],
      [5, 72, 0.5],
      [6, 67, 1.5],
    ],
    steps: [
      {
        title: 'Ring modulator into the filter',
        module: 'mixer',
        why: 'The ring modulator replaces the plain oscillator in the filter. It multiplies VCO 1 by VCO 2, making clangy, bell-like tones.',
        set: {
          'vcf.vco1': 0,
          'vcf.ring': 8,
          'ring.a': 10,
          'ring.b': 10,
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.vco1': 'removes the plain pulse from the VCF (voltage-controlled filter).',
          'vcf.ring': 'brings the ring modulator in. This is the bell.',
          'ring.a':
            'full level on both inputs, VCO 1’s sawtooth and VCO 2’s sine. The output has neither pitch, only their sum and difference.',
        },
        listen:
          'a metallic, hollow tone. Both VCOs (voltage-controlled oscillators) start at the same pitch, so it is not yet very bell-like.',
      },
      {
        title: 'Tune VCO 2 to an odd ratio',
        module: 'osc',
        why: 'Tuning VCO 2 to an odd ratio of VCO 1 turns the tone into a bell.',
        set: {
          'vco1.freq': 4.57,
          'vco2.freq': 5.58,
        },
        notes: {
          'vco1.freq': 'middle C.',
          'vco2.freq':
            'about 2.4 times higher. The sum and difference tones do not line up as a normal note does, which is what sounds like a bell.',
        },
        listen:
          'move VCO 2 slowly. At simple ratios you get a hollow organ; between them, bells and gongs. Small moves change it completely.',
      },
      {
        title: 'Struck, not held',
        module: 'env',
        why: 'An envelope with no sustain makes each note strike and die away, like a bell.',
        set: {
          'adsr.a': 0,
          'adsr.d': 7.2,
          'adsr.s': 0,
          'adsr.r': 7.2,
        },
        notes: {
          'adsr.a': 'instant, the strike.',
          'adsr.r':
            'the ADSR (attack, decay, sustain, release envelope) falls to nothing over about a second and a half, even if you hold the key.',
          'adsr.d':
            'the same fall if you let go early, so short and long presses ring alike. The ADSR drives the VCA (voltage-controlled amplifier), so this is the loudness.',
        },
        listen: 'each note ringing out. Shorten DECAY to hear a tinny “tink”.',
      },
      {
        title: 'Open filter and spring reverb',
        module: 'fx',
        why: 'The filter opens fully so the new overtones pass, and reverb adds space. CUTOFF 8.7 (8 kHz), RESONANCE 1.',
        set: {
          'vcf.freq': 8.71,
          'vcf.res': 1,
          'vcf.kbd': 10,
          'rev.left': 4,
          'rev.right': 4,
        },
        notes: {
          'vcf.res': 'almost wide open, with a little edge.',
          'vcf.kbd': 'full key tracking, so the brightness follows the keys exactly.',
          'rev.right': 'plenty of spring reverb. With both up further it becomes a church.',
        },
        listen: 'a brighter, more shimmering bell with a tail. Lower CUTOFF to hear it go dull.',
      },
    ],
    context: {
      'vcf.ring': 'The level of the ring modulator into the filter. This is the bell.',
      'vco2.freq':
        'The tuning of the bell. Small moves change its character completely; try to find a ratio you like.',
      'adsr.d': 'How long each bell rings.',
      'ring.mode':
        'AUDIO is right for bells. DC lets very slow signals through, which matters only when VCO 1 is in LF.',
      'rev.left': 'Space around the bells. With both sliders up it becomes a church.',
    },
    tweaks: [
      {
        id: 'vco2.freq',
        try: 'Slide slowly between 5 and 6.2 while notes ring',
        hear: 'The bell changes from gong to glockenspiel to tubular bell.',
      },
      {
        id: 'adsr.d',
        try: 'Shorten to 5',
        hear: 'Short metallic plinks, like a toy piano.',
      },
      {
        id: 'vcf.freq',
        try: 'Lower to 6',
        hear: 'Softer, more distant bells.',
      },
      {
        id: 'vco2.range',
        try: 'Switch VCO 2 to LF',
        hear: 'The ring modulator becomes a tremolo: VCO 1’s tone pulsing in and out.',
      },
    ],
  },
  {
    id: 'sh-burble',
    name: 'Sample-and-Hold Burble',
    ref: 'A filter leaping between random settings: the burbling, thinking computer of 1970s sci-fi',
    artist: 'Classic technique',
    tags: ['fx', 'seq', '70s'],
    level: 2,
    blurb: 'Hold a note and the filter jumps to a new random setting several times a second.',
    how: 'The sample-and-hold takes a reading of noise on each clock tick and holds it, giving a stepped random voltage. On the 2600 it is pre-wired to the oscillators, not the filter, so one cable carries it to a filter CONTROL input. High resonance makes each random step ring at its own pitch: the burbling computer of every 70s film.',
    bpm: 60,
    riff: [
      [0, 48, 3.8],
      [4, 43, 3.8],
    ],
    steps: [
      {
        title: 'Two oscillators into the filter',
        module: 'osc',
        why: 'Two VCOs (voltage-controlled oscillators) feed the VCF (voltage-controlled filter) a harmonic-rich tone, so the filter has plenty to pick from later.',
        set: {
          'vco1.pw': 50,
          'vcf.vco1': 7,
          'vco3.freq': 3.75,
          'vcf.vco3': 6,
        },
        notes: {
          'vco1.pw': 'a hollow square wave on middle C.',
          'vco3.freq': 'an octave below VCO 1, which adds body.',
          'vcf.vco3':
            'VCO 3 reaches the filter as a sawtooth, bright and buzzy, with every harmonic.',
        },
        listen: 'a fuller, buzzier note than VCO 1 alone. Pull VCO 3’s slider down to compare.',
      },
      {
        title: 'Resonant filter, part closed',
        module: 'filter',
        why: 'A part-closed, very resonant filter. Each random step will later land on a different harmonic and ring. CUTOFF 5.9 (about 700 Hz): the centre the random steps will move around.',
        set: {
          'vcf.freq': 5.85,
          'vcf.res': 7.5,
          'vcf.kbd': 5,
        },
        notes: {
          'vcf.res':
            'a strong boost at the cutoff. It picks out one harmonic and makes it whistle. Lower it for a gentler, random wah.',
          'vcf.kbd': 'half key tracking, so higher notes open the filter a little.',
        },
        listen:
          'a nasal, whistling note. Move CUTOFF by hand and hear the harmonics ring one by one: that is what the S&H will do next.',
      },
      {
        title: 'Patch S/H OUT into the filter',
        module: 'patch',
        why: 'One cable carries the sample-and-hold to the filter, which on the 2600 is not pre-wired. Cable S/H OUT → VCF CONTROL (VCO 2): the S&H (sample-and-hold) output is a random voltage that jumps on each clock tick. It goes into the cutoff input normally fed by VCO 2’s sine, replacing it.',
        set: {
          'vcf.vco2cv': 6,
        },
        notes: {
          'vcf.vco2cv':
            'the slider above that jack now sets how far the random steps move the cutoff.',
        },
        cables: [['j.shOut', 'j.vcfVco2Cv']],
        listen:
          'hold a note and the filter jumps to a new random setting a few times a second, each step ringing at its own pitch.',
      },
      {
        title: 'Set the speed and size',
        module: 'util',
        why: 'Speed and size of the random steps set how busy the burble is.',
        set: {
          'sh.rate': 6.5,
          'sh.level': 8,
        },
        notes: {
          'sh.rate':
            'about five and a half new values per second. Faster chatters; slower sounds like a thinking computer.',
          'sh.level':
            'how big the noise reading is before it is held, so how big the steps can be. It works together with the VCF CONTROL slider.',
        },
        listen: 'sweep RATE while holding a note to hear the burble speed up and slow down.',
      },
      {
        title: 'Hold the note, add spring',
        module: 'env',
        why: 'A held envelope keeps the note sounding while the filter steps, and reverb fills the gaps. RELEASE 570 ms: the burble carries on briefly after you let go.',
        set: {
          'adsr.a': 0,
          'adsr.s': 10,
          'adsr.r': 6,
          'rev.left': 3,
          'rev.right': 3,
        },
        notes: {
          'adsr.s':
            'the ADSR (attack, decay, sustain, release envelope) opens the VCA (voltage-controlled amplifier) fully and holds it, so the note stays at full level.',
          'rev.right': 'spring reverb smears each step into the next.',
        },
        listen:
          'a steady level under the stepping. Pull the reverb down to hear the steps dry and separate.',
      },
    ],
    context: {
      'sh.rate': 'How many random steps per second.',
      'vcf.vco2cv': 'With the cable in, this slider sets how far the random steps move the cutoff.',
      'vcf.res':
        'High resonance makes each step ring at its own pitch. Lower it for a gentler, random wah.',
      'vcf.freq': 'The centre the random steps move around.',
      'sh.level': 'How big the steps can be. It works together with the VCF CONTROL slider.',
    },
    tweaks: [
      {
        id: 'sh.rate',
        try: 'Raise to 9',
        hear: 'The steps blur into a bubbling, boiling texture.',
      },
      {
        id: 'vcf.res',
        try: 'Push to 9.5',
        hear: 'The filter sings a random tune of its own.',
      },
      {
        id: 'env.src',
        try: 'Switch to S/H CLOCK and set ADSR SUS LEVEL to 0',
        hear: 'Each random step becomes its own plucked note.',
      },
      {
        id: 'noise.color',
        try: 'Lower to 1 (low frequency)',
        hear: 'The random values wander more smoothly from step to step.',
      },
    ],
  },
  {
    id: 'laser-zap',
    name: 'Laser Zap',
    ref: 'Shriek to thud in a split second, the ray-gun pew of 1970s space opera',
    artist: 'Classic technique',
    tags: ['fx', 'sci-fi', 'perc'],
    level: 1,
    blurb: 'A sharp "pew" that dives from a shriek to a thud in a fraction of a second.',
    how: 'The ADSR is pre-wired to VCO 1’s pitch. With its slider high, the pitch leaps up by more than two octaves at the start of each note and falls as the envelope decays: the laser dive. The routing switch is on TRIG IN, so every key press fires the same short burst however long you hold it.',
    bpm: 120,
    riff: [
      [0, 60, 0.3],
      [0.75, 60, 0.3],
      [1.5, 55, 0.3],
      [2, 67, 0.3],
      [3, 60, 0.2],
      [3.25, 62, 0.2],
    ],
    steps: [
      {
        title: 'A bright oscillator, filter open',
        module: 'osc',
        why: 'A bright, slightly narrow pulse through an open filter gives the dive plenty of harmonics to show. CUTOFF 8.9 (9 kHz), RESONANCE 2.',
        set: {
          'vco1.freq': 5.38,
          'vco1.pw': 35,
          'vcf.vco1': 8,
          'vcf.freq': 8.85,
          'vcf.res': 2,
          'vcf.kbd': 5,
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.vco1': 'an octave above middle C. This is where the dive ends.',
          'vco1.pw':
            'a narrow-ish pulse, brighter than a square, into the VCF (voltage-controlled filter).',
          'vcf.res': 'nearly wide open with a little edge.',
          'vcf.kbd': 'half key tracking.',
        },
        listen:
          'a plain, bright beep. The VCO (voltage-controlled oscillator) does all the work from here.',
      },
      {
        title: 'A fast envelope on pitch',
        module: 'env',
        why: 'The ADSR throws VCO 1’s pitch up and lets it fall: the dive. ADSR (FM) 8 under VCO 1.',
        set: {
          'vco1.fmAdsr': 8,
          'adsr.a': 0,
          'adsr.d': 4.5,
          'adsr.s': 0,
          'adsr.r': 4.5,
        },
        notes: {
          'vco1.fmAdsr':
            'the ADSR (attack, decay, sustain, release envelope) is pre-wired to the pitch. At 8 it lifts it more than two octaves. Low is a blip, high is a laser.',
          'adsr.a': 'the pitch jumps up instantly.',
          'adsr.r':
            'it falls straight back within a fifth of a second. The ADSR also drives the VCA (voltage-controlled amplifier), so the sound fades as it falls.',
          'adsr.d': 'the same speed if you let go early.',
        },
        listen: 'a shriek that drops to your note and dies. Sweep ADSR (FM) to hear the dive grow.',
      },
      {
        title: 'Fire it with a trigger',
        module: 'mode',
        why: 'A trigger instead of a gate makes every zap the same, however long you hold the key.',
        set: {
          'env.src': 'trig',
        },
        notes: {
          'env.src':
            'each key press fires one burst that rises and goes straight into its release. So REL TIME now sets the dive: short is a “pew”, long a falling bomb.',
        },
        listen:
          'short taps and long holds sounding identical. Switch back to GATE IN and hold a key to hear the difference.',
      },
      {
        title: 'A little spring',
        module: 'fx',
        why: 'A little spring reverb adds the ricochet.',
        set: {
          'rev.left': 3,
          'rev.right': 3,
        },
        notes: {
          'rev.right': 'the spring’s metallic tail sits behind each zap.',
        },
        listen: 'a “twang” after each shot. Push both sliders higher for a cavern.',
      },
    ],
    context: {
      'vco1.fmAdsr': 'The height of the dive. Low is a blip, high is a laser.',
      'adsr.r':
        'How fast it dives. With TRIG IN the envelope rises and goes straight into its release, so this is the dive time. Short is a "pew", long is a falling bomb.',
      'env.src': 'TRIG IN makes the zap the same length whatever you do with the key.',
      'vco1.freq': 'Where the dive ends.',
    },
    tweaks: [
      {
        id: 'adsr.r',
        try: 'Lengthen to 6.5',
        hear: 'A slow falling whistle, like something dropping from the sky.',
      },
      {
        id: 'vco1.fmAdsr',
        try: 'Lower to 4',
        hear: 'A gentle "bloop" instead of a laser.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 8 and lower VCF FREQ to 6',
        hear: 'A thicker, squelchier zap.',
      },
      {
        id: 'kbd.repeat',
        try: 'Set REPEAT to KYBD and hold a key',
        hear: 'A rapid-fire volley at the LFO SPEED.',
      },
    ],
  },
  {
    id: 'filter-kick',
    name: 'Filter Ping Kick',
    ref: 'No oscillator at all: a ringing filter drops in pitch and booms like an early electro kick',
    artist: 'Classic technique',
    tags: ['perc', 'drums', 'electro'],
    level: 2,
    blurb: 'A booming kick drum made from the filter alone, with no oscillator at all.',
    how: 'At full resonance the 2600’s filter rings on its own as a sine wave, so it can be the sound source. Its cutoff sits low, around 55 Hz, and the ADSR is pre-wired to kick it up by a few octaves at the start of each hit and let it fall: that falling sine is a kick drum. The AR envelope opens the VCA through its linear input for an even boom, and the routing switch is on TRIG IN so every hit is identical.',
    bpm: 118,
    riff: [
      [0, 36, 0.25],
      [1, 36, 0.25],
      [2, 36, 0.25],
      [2.75, 36, 0.2],
      [3, 36, 0.25],
    ],
    steps: [
      {
        title: 'Oscillators out, resonance full',
        module: 'filter',
        why: 'The filter becomes the sound source. At full resonance the 2600’s VCF (voltage-controlled filter) rings on its own as a sine wave. CUTOFF 2.9 (55 Hz): the pitch the kick falls to. Tune it to the key of the track.',
        set: {
          'vcf.vco1': 0,
          'vcf.res': 10,
          'vcf.freq': 2.87,
          'vcf.kbd': 0,
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.vco1': 'no VCO (voltage-controlled oscillator) at all.',
          'vcf.res':
            'at the top of the slider the filter self-oscillates cleanly. Back it off and the kick disappears.',
          'vcf.kbd': 'key tracking off, so every key gives the same drum.',
        },
        listen: 'hold the MANUAL button and you hear a low sine singing on its own.',
      },
      {
        title: 'Let the ADSR kick the cutoff',
        module: 'env',
        why: 'The ADSR kicks the cutoff, and so the ringing pitch, up at the start of each hit and lets it fall. The falling sine is the kick.',
        set: {
          'vcf.adsr': 4,
          'adsr.a': 0,
          'adsr.d': 4.3,
          'adsr.s': 0,
          'adsr.r': 4.3,
        },
        notes: {
          'vcf.adsr':
            'the ADSR (attack, decay, sustain, release envelope) lifts the cutoff by a few octaves. Low is a soft thud; high is a laser-like zap.',
          'adsr.a': 'the pitch jumps instantly.',
          'adsr.r': 'it drops back to 55 Hz fast.',
          'adsr.d': 'the same fall on key up.',
        },
        listen:
          'a “boom” with a quick downward pitch sweep. Sweep DECAY to hear it go from tight to a long tom-like drop.',
      },
      {
        title: 'The AR shapes the boom',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) now takes its shape from the simpler AR envelope, so the boom length is set separately from the pitch fall.',
        set: {
          'vca.adsr': 0,
          'vca.ar': 10,
          'ar.a': 0,
          'ar.r': 5.5,
        },
        notes: {
          'vca.adsr': 'the ADSR no longer opens the VCA.',
          'vca.ar':
            'the AR (attack, release) envelope opens it fully through the linear input, which gives an even boom.',
          'ar.a': 'instant hit.',
          'ar.r': 'the length of the boom. Shorter is a tight electro kick; longer rings on.',
        },
        listen: 'the boom carrying on after the pitch fall has finished.',
      },
      {
        title: 'Trigger it',
        module: 'mode',
        why: 'A trigger makes each hit fire the same way, like a drum machine.',
        set: {
          'env.src': 'trig',
        },
        notes: {
          'env.src':
            'each key press fires both envelopes once, rising and going straight into release, however long you hold the key. The ADSR’s REL TIME is now the pitch-fall slider.',
        },
        listen: 'short and long presses giving identical kicks.',
      },
      {
        title: 'A click of noise',
        module: 'mixer',
        why: 'A little noise adds a click on the front of each hit, like a beater on a drum head, and the output comes up to full.',
        set: {
          'vcf.noise': 2,
          'mix.vca': 10,
        },
        notes: {
          'vcf.noise': 'a small amount of noise into the filter. More is a harder click.',
          'mix.vca': 'the VCA’s level in the final mix, raised from 8 to full.',
        },
        listen: 'a sharper attack. Pull the noise to 0 to hear the kick go soft and round.',
      },
    ],
    context: {
      'vcf.res':
        'At full resonance the filter is the oscillator. Back it off and the kick disappears.',
      'vcf.freq': 'The pitch the kick falls to. Tune it to the key of the track.',
      'vcf.adsr': 'How high the pitch starts. Low is a soft thud, high a laser-like zap.',
      'adsr.r':
        'How long the pitch fall lasts. With TRIG IN the envelope goes straight to its release, so this is the slider to move.',
      'ar.r': 'The length of the boom.',
      'vcf.noise': 'The click on the front of the hit.',
    },
    tweaks: [
      {
        id: 'ar.r',
        try: 'Lengthen to 7',
        hear: 'A long, booming 808-style tail.',
      },
      {
        id: 'vcf.freq',
        try: 'Raise to 4',
        hear: 'A tom instead of a kick. Play different keys with VCF KYBD CV at 10 for tuned toms.',
      },
      {
        id: 'vcf.adsr',
        try: 'Raise to 7',
        hear: 'A sharper, zappier attack.',
      },
      {
        id: 'vcf.mode',
        try: 'Switch to 4072',
        hear: 'A slightly rounder, heavier thud.',
      },
    ],
  },
  {
    id: 'duo-lead',
    name: 'Duophonic Thirds Lead',
    ref: 'Two keys, two notes: a monosynth lead in thirds, as the duophonic synths of the 1970s allowed',
    artist: 'Classic technique',
    tags: ['lead', 'duo', '70s'],
    level: 3,
    blurb: 'Play two keys and hear two notes: a lead line in thirds from a monosynth.',
    how: 'With VOICE MODE on DUO the keyboard sends two pitches: the lower key through the normal KYBD CV and the higher one at the UPPER VOICE jack. On the 2600 nothing happens with the second voice until you patch it, so one cable takes UPPER VOICE into VCO 2’s KYBD CV input. VCO 1 now plays your lower note and VCO 2 your upper one, through the same filter and VCA.',
    bpm: 96,
    riff: [
      [0, 60, 0.9],
      [0, 64, 0.9],
      [1, 62, 0.9],
      [1, 65, 0.9],
      [2, 64, 0.9],
      [2, 67, 0.9],
      [3, 65, 1.8],
      [3, 69, 1.8],
      [5, 64, 0.9],
      [5, 67, 0.9],
      [6, 62, 1.8],
      [6, 65, 1.8],
    ],
    steps: [
      {
        title: 'Two oscillators, same pitch',
        module: 'osc',
        why: 'Two VCOs (voltage-controlled oscillators) with matching pulse waves, both into the VCF (voltage-controlled filter). For now they play the same note.',
        set: {
          'vco1.pw': 40,
          'vco2.pw': 40,
          'vcf.vco1': 7,
          'vcf.vco2': 7,
          'vcf.vco3': 0,
        },
        notes: {
          'vco2.pw': 'a little narrower than square on both, slightly reedy.',
          'vcf.vco2':
            'equal levels. Lower VCO 2 later to make the harmony quieter than the melody.',
        },
        listen: 'one slightly thicker note. With both on middle C they reinforce each other.',
      },
      {
        title: 'VOICE MODE to DUO',
        module: 'mode',
        why: 'VOICE MODE to DUO splits two held keys into two pitches.',
        set: {
          'kbd.voice': 'duo',
        },
        notes: {
          'kbd.voice':
            'the lower key goes to the normal KYBD CV (keyboard control voltage); the higher appears at the UPPER VOICE jack. The 2600 does not route the upper voice anywhere by itself.',
        },
        listen: 'no change yet. Hold two keys and both oscillators still play the lower one.',
      },
      {
        title: 'Patch UPPER VOICE into VCO 2',
        module: 'patch',
        why: 'One cable gives VCO 2 the upper voice, so the synth plays two notes. Cable UPPER VOICE → VCO 2 KYBD CV: disconnects VCO 2 from the main keyboard CV and feeds it the higher key instead. VCO 1 plays your lower note.',
        set: {},
        cables: [['j.upper', 'j.vco2Kbd']],
        listen:
          'hold two keys a third apart and hear both. Play a line in thirds; both voices share one filter and one envelope.',
      },
      {
        title: 'Warm filter and envelope',
        module: 'filter',
        why: 'A mellow filter with a small bloom, and a lead envelope. CUTOFF 7 (1.8 kHz), RESONANCE 2.',
        set: {
          'vcf.freq': 6.96,
          'vcf.res': 2,
          'vcf.adsr': 3,
          'vcf.kbd': 7,
          'adsr.a': 1.5,
          'adsr.d': 5.5,
          'adsr.s': 7,
          'adsr.r': 5,
        },
        notes: {
          'vcf.res': 'a little darker than the default, with a slight edge.',
          'vcf.adsr':
            'the ADSR (attack, decay, sustain, release envelope) opens the cutoff a little on each note.',
          'vcf.kbd': 'key tracking. It follows the lower key.',
          'adsr.r':
            'attack, decay, sustain and release give a soft start, a short bloom, a held body and a gentle tail. Both voices share this envelope, so a new key restarts it for both.',
        },
        listen: 'a small “wah” on each new note.',
      },
      {
        title: 'A little glide and space',
        module: 'glide',
        why: 'Glide joins the notes, and reverb blends the two voices together.',
        set: {
          'porta.on': true,
          'porta.amount': 1.6,
          'rev.left': 2.5,
          'rev.right': 2.5,
        },
        notes: {
          'porta.amount': 'a quick slide. Each voice slides from its own last note.',
          'rev.right': 'a little spring reverb.',
        },
        listen:
          'both notes sliding when you move a pair of keys. Switch PORTAMENTO off to hear them jump.',
      },
    ],
    context: {
      'kbd.voice': 'DUO is what splits two held keys into two pitches.',
      'vcf.vco2':
        'The level of the upper voice. Lower it to make the harmony quieter than the melody.',
      'vco2.fine': 'Leave at 0 so the two voices stay in tune with each other.',
      'porta.amount': 'Both voices slide, each from its own last note.',
      'adsr.a': 'Both voices share one envelope, so a new key restarts it for both.',
    },
    tweaks: [
      {
        id: 'vco2.pw',
        try: 'Narrow to 20',
        hear: 'The upper voice gets thinner and reedier, like an oboe over a clarinet.',
      },
      {
        id: 'kbd.trig',
        try: 'Set TRIG MODE to MULT',
        hear: 'Every new key restarts the shared envelope, so moving one finger re-attacks both notes.',
      },
      {
        id: 'vcf.vco3',
        try: 'Raise to 5',
        hear: 'VCO 3 joins the lower voice as a sawtooth, giving it more weight than the upper.',
      },
      {
        id: 'kbd.voice',
        try: 'Switch back to MONO',
        hear: 'Only one key sounds at a time again, and VCO 2 still follows UPPER VOICE, which now matches the key.',
      },
    ],
  },
  {
    id: 'switch-trill',
    name: 'Electronic Switch Trill',
    ref: 'A rapid two-note warble flipped by the sample-and-hold clock, an ornament from 1970s modular music',
    artist: 'Classic technique',
    tags: ['lead', 'seq', 'experimental'],
    level: 3,
    blurb:
      'Every note trills rapidly between itself and a note above, clocked by the sample-and-hold.',
    how: 'The electronic switch passes input A for half of each sample-and-hold clock cycle and input B for the other half. Inverter 1 turns its −10 V input into a small positive voltage set by its slider, and that goes to A; B is left empty, so it is zero. The switch output replaces the sample-and-hold at VCO 1’s S/H OUT input, so VCO 1 hops between your note and a note above it, at the S&H RATE.',
    bpm: 72,
    riff: [
      [0, 60, 1.8],
      [2, 65, 1.8],
      [4, 67, 1.8],
      [6, 64, 1.8],
    ],
    steps: [
      {
        title: 'One oscillator, sustained',
        module: 'osc',
        why: 'A single oscillator with a held envelope, the note the trill will start from. CUTOFF 7.3 (2.5 kHz), RESONANCE 2. RELEASE 270 ms: a short tail.',
        set: {
          'vco1.pw': 45,
          'vcf.vco1': 8,
          'vcf.freq': 7.34,
          'vcf.res': 2,
          'adsr.a': 0.5,
          'adsr.s': 9,
          'adsr.r': 5,
          'vcf.vco3': 0,
          'vcf.kbd': 5,
        },
        notes: {
          'vcf.vco1':
            'a near-square pulse from the VCO (voltage-controlled oscillator) into the VCF (voltage-controlled filter).',
          'vcf.res': 'medium brightness with a slight edge. This sets how bright the trill is.',
          'adsr.s':
            'the ADSR (attack, decay, sustain, release envelope) holds the note nearly at full.',
        },
        listen: 'a steady, plain note.',
      },
      {
        title: 'An offset voltage from Inverter 1',
        module: 'util',
        why: 'The voltage processor makes a steady offset voltage, the size of the jump to come.',
        set: {
          'vp.minus10': 5,
        },
        notes: {
          'vp.minus10':
            'with nothing patched, input 2 of Inverter 1 is a fixed −10 V. Inverter 1 turns it upside down, so this slider sets a steady positive voltage at its output.',
        },
        listen: 'nothing yet. The voltage goes nowhere until it is patched.',
      },
      {
        title: 'Offset into switch A, switch C into VCO 1',
        module: 'patch',
        why: 'Two cables make the electronic switch alternate between the offset and zero, and send that to VCO 1’s pitch. Cable INVERTER 1 OUT → ELEC SWITCH A: the offset goes to terminal A. B is empty, so it is zero. Cable ELEC SWITCH C → VCO 1 FM (S/H OUT): C flips between A and B at the sample-and-hold clock rate. It replaces the sample-and-hold at VCO 1’s pitch input.',
        set: {},
        cables: [
          ['j.inv1', 'j.eswA'],
          ['j.eswC', 'j.vco1Sh'],
        ],
        listen: 'VCO 1’s S/H OUT slider is still at 0, so the pitch does not move yet.',
      },
      {
        title: 'Set the interval and the speed',
        module: 'mod',
        why: 'The S/H OUT slider sets the trill interval and the S&H clock its speed. S/H OUT (FM) 5 under VCO 1.',
        set: {
          'vco1.fmSh': 5,
          'sh.rate': 5.5,
        },
        notes: {
          'vco1.fmSh':
            'now scales the switch. At 5 the jump is about a minor third. Small moves change the interval a lot.',
          'sh.rate': 'the S&H (sample-and-hold) clock also flips the switch, twice per cycle.',
        },
        listen:
          'hold a note and it hops between itself and a note above. Nudge S/H OUT to find a major third or a fourth.',
      },
      {
        title: 'A little spring',
        module: 'fx',
        why: 'A little spring reverb blurs the trill slightly.',
        set: {
          'rev.left': 2.5,
          'rev.right': 2.5,
        },
        notes: {
          'rev.right': 'some spring tail behind each hop.',
        },
        listen: 'the two notes overlapping a little.',
      },
    ],
    context: {
      'vp.minus10':
        'The size of the offset voltage, and so of the trill interval together with the S/H OUT slider.',
      'vco1.fmSh':
        'Scales whatever arrives at this input, now the switch. Small moves change the interval a lot.',
      'sh.rate': 'The speed of the trill. The switch flips twice per clock cycle.',
      'vcf.freq': 'The brightness of the trill.',
    },
    tweaks: [
      {
        id: 'sh.rate',
        try: 'Lower to 3',
        hear: 'A slow two-note alternation, like a siren or a doorbell.',
      },
      {
        id: 'vp.minus10',
        try: 'Raise to 7.5',
        hear: 'A wider interval, around a fourth.',
      },
      {
        id: 'vco1.fmSh',
        try: 'Raise to 7',
        hear: 'The interval grows to about half an octave: a yodel rather than a trill.',
      },
      {
        id: 'vcf.vco2',
        try: 'Raise to 6',
        hear: 'VCO 2 holds the note steady underneath while VCO 1 trills above it.',
      },
    ],
  },
  {
    id: 'delayed-vibrato-lead',
    name: 'Singing Delayed-Vibrato Lead',
    ref: 'Held notes start straight and then bloom into vibrato, the way 1970s synth soloists made them sing',
    artist: 'Classic technique',
    tags: ['lead', 'expressive', '70s'],
    level: 2,
    blurb:
      'A lead where each held note starts straight and then blooms into vibrato, like a singer or a violinist.',
    how: 'The LFO has a second output whose sine fades in after each new note: VIB DELAY sets how long it waits, VIB DEPTH how strong it gets. It is not pre-wired, so one cable takes LFO SINE DELAYED into VCO 1’s LFO input, replacing the plain sine that is normally there. Short notes stay clean; long ones start to sing.',
    bpm: 80,
    riff: [
      [0, 67, 0.45],
      [0.5, 69, 0.45],
      [1, 71, 2.9],
      [4, 74, 0.45],
      [4.5, 72, 0.45],
      [5, 71, 2.9],
    ],
    steps: [
      {
        title: 'A narrow pulse, softly filtered',
        module: 'osc',
        why: 'A narrow pulse through a medium filter has a slightly nasal, singing tone. CUTOFF 7.1 (2 kHz), RESONANCE 2.5.',
        set: {
          'vco1.pw': 30,
          'vcf.vco1': 8,
          'vcf.freq': 7.08,
          'vcf.res': 2.5,
          'vcf.kbd': 10,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.pw': 'thinner than a square, more reedy.',
          'vcf.vco1':
            'VCO (voltage-controlled oscillator) 1 into the VCF (voltage-controlled filter).',
          'vcf.res': 'a little darker than default, with a slight nasal edge.',
          'vcf.kbd':
            'full key tracking. The cutoff follows the notes exactly, so high notes are as bright as low ones.',
        },
        listen: 'a thin, reedy lead tone.',
      },
      {
        title: 'A bowed envelope',
        module: 'env',
        why: 'A bowed envelope: a short fade-in, a high sustain and a medium release, like a bow on a string. RELEASE 390 ms: a gentle tail. The ADSR opens the VCA (voltage-controlled amplifier), so these are the loudness times.',
        set: {
          'adsr.a': 5,
          'adsr.d': 6,
          'adsr.s': 8,
          'adsr.r': 5.5,
        },
        notes: {
          'adsr.a':
            'the ADSR (attack, decay, sustain, release envelope) takes the click off each note.',
          'adsr.s': 'the note settles only slightly.',
        },
        listen: 'softer note starts. Set ATTACK to 0 and compare.',
      },
      {
        title: 'Patch the delayed sine into VCO 1',
        module: 'patch',
        why: 'One cable brings in the LFO’s delayed sine, which fades in after each new note. Cable LFO SINE DELAYED → VCO 1 FM (LFO): replaces the plain LFO (low-frequency oscillator) sine at VCO 1’s pitch input. LFO (FM) 3 under VCO 1.',
        set: {
          'vco1.fmLfo': 3,
        },
        notes: {
          'vco1.fmLfo': 'still sets the overall depth, now of the delayed sine.',
        },
        cables: [['j.lfoDelayed', 'j.vco1Lfo']],
        listen: 'with VIB DELAY still at 0, the vibrato is there from the start of each note.',
      },
      {
        title: 'Set the delay and depth',
        module: 'lfo',
        why: 'Delay and depth decide how the vibrato arrives: short notes stay clean, long ones start to sing.',
        set: {
          'lfo.vibDelay': 4,
          'lfo.vibDepth': 8,
          'lfo.speed': 5.6,
        },
        notes: {
          'lfo.vibDelay': 'how long a note has to be held before the vibrato is in full.',
          'lfo.vibDepth': 'how strong it gets once it has faded in.',
          'lfo.speed': 'the vibrato rate. A gentle rate; faster sounds nervous.',
        },
        listen:
          'hold a long note: it starts straight and the vibrato grows in over about a second. Play quick notes and they stay clean.',
      },
      {
        title: 'Glide and reverb',
        module: 'fx',
        why: 'A touch of glide connects the notes, and the spring adds a hall.',
        set: {
          'porta.on': true,
          'porta.amount': 1.8,
          'rev.left': 3,
          'rev.right': 3,
        },
        notes: {
          'porta.amount': 'a quick slide between notes.',
          'rev.right': 'spring reverb around the lead.',
        },
        listen: 'small slides between legato notes and a tail behind each one.',
      },
    ],
    context: {
      'lfo.vibDelay': 'How long a note has to be held before the vibrato arrives.',
      'lfo.vibDepth': 'How strong the vibrato gets once it has faded in.',
      'vco1.fmLfo': 'The overall vibrato depth, now scaling the delayed sine.',
      'lfo.speed': 'The vibrato rate. Around 3 Hz sounds gentle; faster sounds nervous.',
      'adsr.a': 'The bow: a short fade that takes the click off each note.',
    },
    tweaks: [
      {
        id: 'lfo.vibDelay',
        try: 'Set to 0',
        hear: 'Vibrato on every note from the start: a more mechanical, organ-like sound.',
      },
      {
        id: 'lfo.speed',
        try: 'Lower to 4',
        hear: 'A slow, wide, operatic vibrato.',
      },
      {
        id: 'lfo.vibDepth',
        try: 'Raise to 10',
        hear: 'Long notes swing further, like an old singer.',
      },
      {
        id: 'vco1.pw',
        try: 'Move to 50',
        hear: 'A hollower, clarinet-like voice.',
      },
    ],
  },
  {
    id: 'repeat-blips',
    name: 'Keyboard Repeat Blips',
    ref: 'One held key becomes a pulsing stream of plucks, early electronic pop with no sequencer',
    artist: 'Classic technique',
    tags: ['seq', 'pluck', '70s'],
    level: 1,
    blurb: 'Hold a key and it turns into a stream of plucky blips at the LFO speed.',
    how: 'REPEAT on KYBD re-fires the envelopes at the LFO SPEED for as long as you hold a key. A short ADSR with no sustain turns each re-fire into a separate pluck, and the ADSR on the filter gives each one a bright edge. Hold notes one after another and you get a pulsing line without a sequencer.',
    bpm: 100,
    riff: [
      [0, 48, 1.9],
      [2, 51, 1.9],
      [4, 46, 1.9],
      [6, 53, 1.9],
    ],
    steps: [
      {
        title: 'Pulse and sawtooth',
        module: 'osc',
        why: 'A pulse and a sawtooth an octave apart give a full, buzzy tone for the blips.',
        set: {
          'vcf.vco1': 7,
          'vco3.freq': 3.75,
          'vcf.vco3': 6,
        },
        notes: {
          'vcf.vco1':
            'VCO (voltage-controlled oscillator) 1’s pulse into the VCF (voltage-controlled filter), on middle C.',
          'vco3.freq': 'an octave below VCO 1, for body.',
          'vcf.vco3': 'VCO 3 reaches the filter as a sawtooth, which adds buzz.',
        },
        listen: 'a thicker note than VCO 1 alone. Mute VCO 3 to hear the body drop away.',
      },
      {
        title: 'Plucky filter',
        module: 'filter',
        why: 'A low, resonant filter that the envelope throws open on each note, so every blip gets a bright edge. CUTOFF 5.5 (500 Hz): dark at rest.',
        set: {
          'vcf.freq': 5.46,
          'vcf.res': 5,
          'vcf.adsr': 5,
          'vcf.kbd': 5,
        },
        notes: {
          'vcf.res': 'a resonant edge on each blip.',
          'vcf.adsr':
            'how far the ADSR (attack, decay, sustain, release envelope) opens the cutoff. More makes each blip start brighter.',
          'vcf.kbd': 'half key tracking.',
        },
        listen: 'a “bwow” at the start of each note that settles darker.',
      },
      {
        title: 'A short envelope',
        module: 'env',
        why: 'A short envelope with no sustain turns every firing into a separate pluck. RELEASE 130 ms: a short tail on key up.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4.2,
          'adsr.s': 0,
          'adsr.r': 4,
        },
        notes: {
          'adsr.a': 'instant.',
          'adsr.d':
            'the filter and the loudness fall to nothing quickly. The ADSR is pre-wired to the VCA (voltage-controlled amplifier) as well as the filter. If DECAY is longer than the gap between blips, they run together.',
        },
        listen: 'one pluck per key, which dies even if you hold it.',
      },
      {
        title: 'REPEAT on KYBD',
        module: 'mode',
        why: 'Keyboard repeat re-fires the envelopes while a key is held, so one key becomes a pulsing line.',
        set: {
          'kbd.repeat': 'kybd',
          'lfo.speed': 6.5,
        },
        notes: {
          'kbd.repeat':
            'a held key re-fires the envelopes at the LFO speed. AUTO would repeat with no key held at all.',
          'lfo.speed':
            'the LFO (low-frequency oscillator) sets the repeat rate, about five blips a second. It also moves VCO 1’s vibrato, but that slider is at 0 here.',
        },
        listen:
          'hold a key and it pulses. Hold notes one after another for a line without a sequencer. Sweep LFO SPEED to change the tempo.',
      },
      {
        title: 'A little spring',
        module: 'fx',
        why: 'A little spring reverb softens the edges of the blips.',
        set: {
          'rev.left': 2,
          'rev.right': 2,
        },
        notes: {
          'rev.right': 'a short spring tail behind each blip.',
        },
        listen: 'the blips joining up a little. Pull both to 0 to hear them dry.',
      },
    ],
    context: {
      'kbd.repeat': 'KYBD repeats only while a key is held. AUTO repeats with no key held at all.',
      'lfo.speed':
        'The speed of the blips. It also moves VCO 1’s vibrato, but that slider is at 0 here.',
      'adsr.d': 'The length of each blip. Longer than the gap between blips and they run together.',
      'vcf.adsr': 'How bright each blip starts.',
      'vcf.res': 'A resonant edge on each blip.',
    },
    tweaks: [
      {
        id: 'lfo.speed',
        try: 'Raise to 8',
        hear: 'A fast stream, closer to a ratchet.',
      },
      {
        id: 'kbd.repeat',
        try: 'Set to AUTO',
        hear: 'The blips carry on with no key held; the keys only change the pitch.',
      },
      {
        id: 'adsr.d',
        try: 'Lengthen to 5.5',
        hear: 'The blips overlap into a pulsing drone.',
      },
      {
        id: 'vco1.fmLfo',
        try: 'Raise to 3',
        hear: 'The pitch now wobbles in time with the blips.',
      },
    ],
  },
  {
    id: 'lf-wobble-bass',
    name: 'LF Wobble Bass',
    ref: 'Heavy bass with its filter opening and closing in time, the wobble of dubstep and drum and bass',
    artist: 'Classic technique',
    tags: ['bass', 'wobble', 'electronic'],
    level: 1,
    blurb: 'A heavy bass whose filter wobbles in a steady rhythm, with no cables at all.',
    how: 'VCO 2 is switched to LF, which makes it a slow oscillator that no longer follows the keys. Its sine is pre-wired to a filter CONTROL input, so raising that slider makes the filter open and close three times a second. VCO 1 and VCO 3 supply the bass itself, and resonance makes the wobble talk.',
    bpm: 140,
    riff: [
      [0, 36, 1.9],
      [2, 36, 0.9],
      [3, 39, 0.9],
      [4, 34, 1.9],
      [6, 41, 1.9],
    ],
    steps: [
      {
        title: 'The bass oscillators',
        module: 'osc',
        why: 'Two VCOs (voltage-controlled oscillators) make the bass: a pulse two octaves down and a sawtooth below that.',
        set: {
          'vco1.freq': 2.94,
          'vcf.vco1': 8,
          'vco3.freq': 2.13,
          'vcf.vco3': 7,
        },
        notes: {
          'vcf.vco1': 'middle C now plays C2, as a pulse into the VCF (voltage-controlled filter).',
          'vcf.vco3': 'an octave lower again, reaching the filter as a sawtooth.',
        },
        listen: 'a heavy, buzzy low note. On small speakers the sub octave mostly disappears.',
      },
      {
        title: 'VCO 2 becomes the wobble',
        module: 'mod',
        why: 'VCO 2 becomes the wobble: a slow oscillator you use rather than hear. AUDIO / LF on VCO 2 to LF: drops VCO 2 to sub-audio speed and disconnects it from the keys. It is now an LFO (low-frequency oscillator), so each note wobbles at the same rate.',
        set: {
          'vco2.range': 'lf',
          'vco2.freq': 6.14,
          'vcf.vco2': 0,
        },
        notes: {
          'vco2.freq': 'three cycles a second, the wobble speed.',
          'vcf.vco2': 'kept out of the filter’s audio input.',
        },
        listen: 'no change yet. It is not connected to anything you hear until the next step.',
      },
      {
        title: 'Let it move the filter',
        module: 'filter',
        why: 'VCO 2’s pre-wired sine now swings the filter open and shut: the wobble. CUTOFF 4.9 (300 Hz): where the wobble rests at its lowest point.',
        set: {
          'vcf.freq': 4.86,
          'vcf.res': 5.5,
          'vcf.vco2cv': 6,
          'vcf.kbd': 3,
        },
        notes: {
          'vcf.res': 'the “wow” in the wobble. Higher is more vocal.',
          'vcf.vco2cv':
            'how far VCO 2’s sine moves the cutoff. Raise it until the filter swings wide.',
          'vcf.kbd': 'a little key tracking.',
        },
        listen:
          '“wow-wow-wow” three times a second on each note. Change VCO 2’s FREQUENCY to speed it up or slow it down.',
      },
      {
        title: 'Held notes',
        module: 'env',
        why: 'A high sustain keeps each note at full weight so the wobble carries through. RELEASE 86 ms: notes stop cleanly.',
        set: {
          'adsr.a': 0,
          'adsr.d': 5,
          'adsr.s': 9,
          'adsr.r': 3.5,
        },
        notes: {
          'adsr.a': 'the note starts at once.',
          'adsr.s':
            'barely any drop. The ADSR (attack, decay, sustain, release envelope) opens the VCA (voltage-controlled amplifier), so held notes stay loud.',
        },
        listen: 'long notes wobbling evenly from start to end.',
      },
    ],
    context: {
      'vco2.freq':
        'In LF this is the wobble speed. It does not follow the keys, so each note wobbles at the same rate.',
      'vcf.vco2cv': 'How wide the wobble swings.',
      'vcf.res': 'The "wow" in the wobble. Higher is more vocal.',
      'vcf.freq': 'Where the wobble rests at its lowest point.',
      'vco2.range': 'LF turns VCO 2 into an LFO.',
    },
    tweaks: [
      {
        id: 'vco2.freq',
        try: 'Move between 5.3 and 6.3',
        hear: 'The wobble speeds up from a lazy wub to a fast stutter.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 8',
        hear: 'A screaming, talking wobble.',
      },
      {
        id: 'vcf.mode',
        try: 'Switch to 4072',
        hear: 'A thicker, grittier wobble.',
      },
      {
        id: 'vco2.range',
        try: 'Switch VCO 2 back to AUDIO',
        hear: 'The wobble becomes an audio-rate growl that follows the keys.',
      },
    ],
  },
  {
    id: 'spring-drips',
    name: 'Spring Drips',
    ref: 'Random watery plinks that splash and wobble in the spring tank, a 1970s sci-fi soundtrack texture',
    artist: 'Classic technique',
    tags: ['fx', 'ambient', 'sci-fi'],
    level: 2,
    blurb:
      'Random, dripping plinks that splash into a wet spring reverb, all playing by themselves.',
    how: 'The sample-and-hold picks a random pitch for VCO 1, and the routing switch on S/H CLOCK fires the envelopes on each new pitch, so every drip is a separate note. A resonant filter with the ADSR on its cutoff gives each drip a watery "plink", and turning the spring reverb up high makes the drops splash and wobble. The S&H is slowed right down so the drips are spaced out.',
    bpm: 60,
    riff: [
      [0, 72, 3.8],
      [4, 67, 3.8],
    ],
    steps: [
      {
        title: 'A high pulse through a resonant filter',
        module: 'osc',
        why: 'A high pulse through a resonant filter, with the envelope on the cutoff. That gives each drip its watery “plink”. CUTOFF 6.5 (1.2 kHz), RESONANCE 8.',
        set: {
          'vco1.freq': 5.38,
          'vco1.pw': 50,
          'vcf.vco1': 7,
          'vcf.freq': 6.48,
          'vcf.res': 8,
          'vcf.adsr': 4.5,
          'vcf.kbd': 8,
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.vco1': 'VCO (voltage-controlled oscillator) 1 up an octave.',
          'vco1.pw': 'a hollow square into the VCF (voltage-controlled filter).',
          'vcf.res': 'fairly dark with a strong ringing peak. The resonance is the plink.',
          'vcf.adsr':
            'the ADSR (attack, decay, sustain, release envelope) opens the cutoff at the start of each note.',
          'vcf.kbd': 'strong key tracking.',
        },
        listen: 'a ringing, slightly watery note.',
      },
      {
        title: 'Random pitches, fired by the clock',
        module: 'mode',
        why: 'Random pitches from the sample-and-hold, and the same clock fires the envelopes, so drips fall on their own. S/H OUT (FM) 6 under VCO 1.',
        set: {
          'vco1.fmSh': 6,
          'sh.rate': 4.5,
          'sh.level': 8,
          'env.src': 'sh',
        },
        notes: {
          'vco1.fmSh':
            'the S&H (sample-and-hold) random steps move the pitch. This sets how far apart the drips can be.',
          'sh.rate': 'about two drips a second, slowed so they are spaced out.',
          'sh.level': 'the size of the random steps.',
          'env.src': 'the clock fires both envelopes on each new pitch, key or no key.',
        },
        listen: 'random notes falling with no key held.',
      },
      {
        title: 'Short drips',
        module: 'env',
        why: 'A fast decay and no sustain turn each note into a quick plink.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4.4,
          'adsr.s': 0,
          'adsr.r': 4.4,
        },
        notes: {
          'adsr.a': 'instant.',
          'adsr.r':
            'the filter snap and the loudness die quickly. The ADSR also opens the VCA (voltage-controlled amplifier).',
          'adsr.d': 'the same short tail.',
        },
        listen: 'separate drops with silence between them.',
      },
      {
        title: 'Drown it in spring',
        module: 'fx',
        why: 'The spring reverb is turned up high. Its wobbly, splashy tail is the point of this sound.',
        set: {
          'rev.left': 8,
          'rev.right': 8,
        },
        notes: {
          'rev.right': 'at this level the reverb is as loud as the drips.',
        },
        listen:
          'each drop splashing and rattling in the spring. Pull both down to 2 to hear how dry the drips are.',
      },
    ],
    context: {
      'rev.left': 'How much splash. At this level the reverb is as loud as the drips themselves.',
      'sh.rate': 'How often a drip falls.',
      'vco1.fmSh': 'How far apart in pitch the drips can be.',
      'vcf.res': 'The watery "plink" on each drip.',
      'env.src': 'S/H CLOCK is what lets the drips fall without a key held.',
    },
    tweaks: [
      {
        id: 'sh.rate',
        try: 'Raise to 7',
        hear: 'A downpour instead of a leaky tap.',
      },
      {
        id: 'vcf.res',
        try: 'Push to 9.5',
        hear: 'Each drip rings like a glass.',
      },
      {
        id: 'vco1.fmSh',
        try: 'Lower to 3',
        hear: 'The drips stay close in pitch, like a slow melody.',
      },
      {
        id: 'rev.left',
        try: 'Take both reverb sliders to 0',
        hear: 'Dry plinks: you hear how much the spring was adding.',
      },
    ],
  },
  {
    id: 'fm-clang',
    name: 'Audio-Rate FM Clang',
    ref: 'Hard, inharmonic metal hits from audio-rate FM, the clang of 1970s modular percussion',
    artist: 'Classic technique',
    tags: ['perc', 'metallic', 'experimental'],
    level: 2,
    blurb: 'Hard, clangy metal hits made by one oscillator shaking another’s pitch at audio speed.',
    how: 'VCO 1’s pulse is pre-wired to VCO 2’s pitch through the VCO 1 (FM) slider. At audio rate that is frequency modulation: VCO 2 does not wobble, it grows a thicket of new, inharmonic overtones, which the ear hears as metal. VCO 1 is tuned to an awkward ratio for extra clang, and a fast envelope with the filter on it shapes each strike.',
    bpm: 100,
    riff: [
      [0, 60, 0.3],
      [1, 63, 0.3],
      [1.5, 60, 0.3],
      [2.5, 67, 0.3],
      [3, 58, 0.5],
    ],
    steps: [
      {
        title: 'Hear VCO 2 on its own',
        module: 'osc',
        why: 'VCO 2 replaces VCO 1 in the filter. VCO 1 keeps running; it will shake VCO 2’s pitch instead of being heard.',
        set: {
          'vcf.vco1': 0,
          'vcf.vco2': 8,
          'vco2.pw': 50,
          'vcf.vco3': 0,
          'vcf.kbd': 5,
        },
        notes: {
          'vcf.vco1':
            'VCO (voltage-controlled oscillator) 1 out of the VCF (voltage-controlled filter).',
          'vco2.pw': 'VCO 2’s square wave in its place.',
        },
        listen: 'a plain square on middle C.',
      },
      {
        title: 'Tune VCO 1 to an odd ratio',
        module: 'osc',
        why: 'VCO 1 is tuned to an awkward ratio to VCO 2, which decides what kind of metal you get.',
        set: {
          'vco1.freq': 4.97,
        },
        notes: {
          'vco1.freq':
            'about 1.4 times VCO 2’s pitch. Ratios that are not simple fractions give the most metallic results.',
        },
        listen: 'no change yet. VCO 1 is not heard until the FM slider comes up.',
      },
      {
        title: 'Raise the FM slider',
        module: 'mod',
        why: 'Audio-rate FM: VCO 1 shakes VCO 2’s pitch so fast that it grows new, inharmonic overtones, which sound like metal. VCO 1 (FM) 6 under VCO 2.',
        set: {
          'vco2.fmVco1': 6,
        },
        notes: {
          'vco2.fmVco1':
            'FM is frequency modulation. VCO 1’s pulse is pre-wired to VCO 2’s pitch, and this slider sets how hard. Low is buzzy; past about 4 the tone turns clangy; high is harsh and noisy.',
        },
        listen:
          'sweep the slider from 0 to 6 while holding a note. Then move VCO 1’s FREQUENCY to hear bell, pipe and sheet-metal tones.',
      },
      {
        title: 'A struck envelope',
        module: 'env',
        why: 'A struck envelope on both the loudness and the filter turns the clang into hits. CUTOFF 6.8 (1.5 kHz), ADSR (VCF CONTROL) 5.',
        set: {
          'adsr.a': 0,
          'adsr.d': 5,
          'adsr.s': 0,
          'adsr.r': 5,
          'vcf.freq': 6.75,
          'vcf.adsr': 5,
          'vcf.res': 2,
          'rev.left': 3,
          'rev.right': 3,
        },
        notes: {
          'adsr.r':
            'the ADSR (attack, decay, sustain, release envelope) hits and dies. It is pre-wired to the VCA (voltage-controlled amplifier).',
          'adsr.d': 'the same fall on key up.',
          'vcf.adsr':
            'the filter rests dark and the ADSR opens it on each strike, so each hit starts bright.',
          'vcf.res': 'a slight edge.',
          'rev.right': 'spring reverb behind each hit.',
        },
        listen: 'metallic strikes that fade. Sweep DECAY to change the length of each hit.',
      },
    ],
    context: {
      'vco2.fmVco1':
        'The amount of metal. Low settings are buzzy; high settings are harsh and noisy.',
      'vco1.freq':
        'The ratio between the two oscillators decides what kind of metal: bell, pipe or sheet.',
      'vcf.adsr': 'How bright each strike starts.',
      'adsr.d': 'The length of each hit.',
    },
    tweaks: [
      {
        id: 'vco1.freq',
        try: 'Slide slowly between 4.8 and 5.2',
        hear: 'The clang changes character at every position; some settings sound like a pipe, others like a gong.',
      },
      {
        id: 'vco2.fmVco1',
        try: 'Push to 9',
        hear: 'A harsh, noisy crash.',
      },
      {
        id: 'adsr.d',
        try: 'Lengthen to 7',
        hear: 'A ringing gong instead of a short hit.',
      },
      {
        id: 'vco1.range',
        try: 'Switch VCO 1 to LF',
        hear: 'The FM slows into a trill between two pitches.',
      },
    ],
  },
  {
    id: 'stevie-arp-funk-bass',
    name: 'Slurred Funk Bass',
    ref: 'A reedy synth bass that slides on tied notes and quacks on the rest: Stevie Wonder’s Talking Book funk',
    artist: 'Stevie Wonder',
    tags: ['bass', 'funk', '70s'],
    level: 1,
    blurb:
      'A narrow, reedy bass that slides between the notes you hold over and quacks on the ones you do not.',
    how: 'A narrow pulse has a thin, vocal tone that a resonant filter can bite on, and VCO 3’s sawtooth underneath gives it a body the pulse does not have. The 4072 filter is driven a little harder than the 4012, which suits funk. PORTAMENTO with TRIG MODE on SINGLE is the detail that makes it sound played: notes you overlap slide into each other on one envelope, notes you leave a gap between start cleanly.',
    bpm: 104,
    riff: [
      [0, 40, 0.4],
      [0.5, 40, 0.2],
      [1, 47, 0.3],
      [1.5, 45, 0.45],
      [2, 40, 0.4],
      [2.5, 43, 0.2],
      [2.75, 45, 0.2],
      [3, 47, 0.7],
    ],
    steps: [
      {
        title: 'A narrow pulse',
        module: 'osc',
        why: 'A narrow pulse gives the thin, nasal bite this kind of funk bass needs.',
        set: {
          'vco1.freq': 4.57,
          'vco1.pw': 25,
          'vcf.vco1': 8,
          'vcf.vco2': 0,
        },
        notes: {
          'vco1.freq':
            'the normal setting. Play low on the keys to put the line where a bass guitar sits.',
          'vco1.pw':
            'thin and nasal rather than hollow. At 50% it turns hollow and polite; below 20% thin and buzzy.',
          'vcf.vco2':
            'only VCO (voltage-controlled oscillator) 1 into the VCF (voltage-controlled filter).',
        },
        listen: 'a reedy, buzzy tone. Move PULSE WIDTH to hear the bite change.',
      },
      {
        title: 'Sawtooth underneath for body',
        module: 'osc',
        why: 'A sawtooth underneath fills in the low end the narrow pulse leaves empty.',
        set: {
          'vco3.freq': 4.57,
          'vcf.vco3': 5,
        },
        notes: {
          'vco3.freq': 'the same pitch as VCO 1.',
          'vcf.vco3':
            'VCO 3 reaches the filter as a sawtooth, which carries every harmonic, including the low ones.',
        },
        listen: 'more body under the reed. Pull VCO 3 down to hear the tone thin out.',
      },
      {
        title: 'Resonant filter, opened by the envelope',
        module: 'filter',
        why: 'A low cutoff that the envelope throws open, with enough resonance to make it quack. CUTOFF 5 (350 Hz): the note rests dark.',
        set: {
          'vcf.mode': '4072',
          'vcf.freq': 5.04,
          'vcf.res': 6,
          'vcf.adsr': 5.5,
          'vcf.kbd': 6,
        },
        notes: {
          'vcf.mode':
            'the later of ARP’s two filter circuits. In this app it is driven a little harder, which adds grit that suits funk.',
          'vcf.res':
            'turns the filter throw into a quack. Below about 4 it is an ordinary filtered bass.',
          'vcf.adsr':
            'the ADSR (attack, decay, sustain, release envelope) opens the cutoff on each note, the size of the quack.',
          'vcf.kbd': 'key tracking, so higher notes stay open.',
        },
        listen: 'a vocal “wow” on each note.',
      },
      {
        title: 'Short and punchy',
        module: 'env',
        why: 'A short, punchy envelope: the quack is over before the note is, which keeps the line tight. SUSTAIN 25%: held notes settle dark and quieter, since the ADSR also opens the VCA (voltage-controlled amplifier). RELEASE 68 ms: notes stop almost at once.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4.6,
          'adsr.s': 2.5,
          'adsr.r': 3.2,
        },
        notes: {
          'adsr.a': 'instant, so the quack lands on the beat.',
          'adsr.d': 'how long the quack lasts.',
        },
        listen:
          'the gaps between notes. Sweep DECAY while playing to hear the groove tighten and loosen.',
      },
      {
        title: 'Slide only between held notes',
        module: 'glide',
        why: 'Glide only between overlapping notes: the detail that makes the line sound played.',
        set: {
          'porta.on': true,
          'porta.amount': 1.4,
          'kbd.trig': 'single',
          'rev.left': 1.5,
          'rev.right': 1.5,
        },
        notes: {
          'porta.amount':
            'a short slide. Small amounts read as expression; large ones as an effect.',
          'kbd.trig':
            'ARP’s name for legato. Overlapping notes slide on one envelope; notes with a gap start again with a fresh quack.',
          'rev.right': 'a hint of spring.',
        },
        listen:
          'play one pair of notes overlapped and one detached. The first slurs, the second quacks twice.',
      },
    ],
    context: {
      'vco1.pw':
        'The reediness. At 50% the bass turns hollow and polite; below 20% it gets thin and buzzy.',
      'vcf.res': 'The quack. Below about 4 it becomes an ordinary filtered bass.',
      'vcf.adsr': 'The size of the quack on each note.',
      'adsr.d': 'How long the quack lasts.',
      'porta.amount':
        'The slide time between overlapping notes. Small amounts read as expression, large ones as an effect.',
      'kbd.trig':
        'SINGLE is what lets you choose, at the keyboard, which notes slide and which do not.',
    },
    tweaks: [
      {
        id: 'vco1.pw',
        try: 'Move to 15',
        hear: 'Thinner and more nasal, closer to a clavinet.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 8',
        hear: 'The quack turns into a squelch that nearly whistles.',
      },
      {
        id: 'porta.amount',
        try: 'Raise to 3',
        hear: 'Long lazy slides between held notes, more dub than funk.',
      },
      {
        id: 'vcf.mode',
        try: 'Switch to 4012',
        hear: 'Cleaner and politer: the same line with the dirt taken off.',
      },
    ],
  },
  {
    id: 'clarke-hard-seq-bass',
    name: 'Hard Sequencer Bass',
    ref: 'Short, hard and dead even, the sequenced bass Vince Clarke ran under early Depeche Mode and Yazoo',
    artist: 'Vince Clarke',
    tags: ['bass', 'synth-pop', '80s'],
    level: 1,
    blurb: 'A short, hard, perfectly even bass note, the same length however you play it.',
    how: 'The trick here is not the tone, it is the routing switch. On TRIG IN, each key press fires one short burst that rises and falls on its own, so every note is exactly the same length whatever your fingers do. That is what a sequencer-driven bass sounds like, and no amount of careful playing gets you there with a held gate. The tone itself is deliberately plain: one square wave, a little resonance, no glide.',
    bpm: 132,
    riff: [
      [0, 40, 0.25],
      [0.5, 40, 0.25],
      [1, 40, 0.25],
      [1.5, 52, 0.25],
      [2, 40, 0.25],
      [2.5, 40, 0.25],
      [3, 38, 0.25],
      [3.5, 38, 0.25],
    ],
    steps: [
      {
        title: 'One square wave',
        module: 'osc',
        why: 'One plain square wave: with nothing else in the mix, nothing blurs the edges of each note.',
        set: {
          'vco1.freq': 4.57,
          'vco1.pw': 50,
          'vcf.vco1': 8,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.freq': 'middle C on the normal setting.',
          'vco1.pw': 'a hollow, even square.',
          'vcf.vco3':
            'only VCO (voltage-controlled oscillator) 1 into the VCF (voltage-controlled filter).',
        },
        listen: 'a clean, hollow note.',
      },
      {
        title: 'A clean filter',
        module: 'filter',
        why: 'A clean filter keeps the note solid rather than buzzy. The line is meant to sit under a vocal. CUTOFF 6.2 (900 Hz), RESONANCE 2.5.',
        set: {
          'vcf.mode': '4012',
          'vcf.freq': 6.15,
          'vcf.res': 2.5,
          'vcf.adsr': 4,
          'vcf.kbd': 5,
        },
        notes: {
          'vcf.mode': 'the cleaner of ARP’s two filter circuits.',
          'vcf.res': 'fairly dark with a little edge.',
          'vcf.adsr':
            'the ADSR (attack, decay, sustain, release envelope) gives the note a front edge without making it quack.',
          'vcf.kbd': 'half key tracking.',
        },
        listen: 'a slight brightening at the start of each note.',
      },
      {
        title: 'A very short envelope',
        module: 'env',
        why: 'A very short envelope makes each note a blip that is finished before the next. RELEASE 86 ms: a short tail.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4.5,
          'adsr.s': 0,
          'adsr.r': 3.5,
          'adsr.time': '0.5',
          'out.phones': 8.5,
        },
        notes: {
          'adsr.d':
            'the loudness and the filter fall to nothing. The ADSR is pre-wired to the VCA (voltage-controlled amplifier).',
          'adsr.time':
            'halves every stage at once, the quickest way to tighten a line without touching four sliders.',
          'out.phones':
            'the headphone level, a little up from the default 7. It changes only how loud you hear it.',
        },
        listen: 'short, tight notes. Switch TIME FACTOR to x1 to hear them lengthen.',
      },
      {
        title: 'Fire it from TRIG IN',
        module: 'mode',
        why: 'TRIG IN makes every note identical, as if a sequencer were playing. This is the whole sound.',
        set: {
          'env.src': 'trig',
          'kbd.trig': 'mult',
        },
        notes: {
          'env.src':
            'each key press fires one burst that rises and goes straight into its release, so REL TIME matters as much as DECAY.',
          'kbd.trig': 'every new key restarts the envelopes, even when notes overlap.',
        },
        listen:
          'hold a key or stab it, the note is the same. Set routing back to GATE IN and the note length follows your fingers again.',
      },
    ],
    context: {
      'env.src':
        'TRIG IN is what makes every note identical. On GATE IN the note length follows your fingers again.',
      'adsr.time':
        'x0.5 halves the envelope. It is the quickest way to tighten a line without touching four sliders.',
      'adsr.d':
        'The length of each note. With TRIG IN the envelope goes straight into its release, so REL TIME matters as much.',
      'vcf.freq':
        'How solid or buzzy the note is. This line is meant to sit under a vocal, so it stays fairly dark.',
      'vcf.adsr': 'A small filter throw gives the note a front edge without making it quack.',
    },
    tweaks: [
      {
        id: 'adsr.r',
        try: 'Raise to 5.5',
        hear: 'The notes run into each other and the line loses its bounce.',
      },
      {
        id: 'env.src',
        try: 'Switch to GATE IN',
        hear: 'Note length follows the keys again — useful for hearing what TRIG IN was doing.',
      },
      {
        id: 'vco1.pw',
        try: 'Move to 30',
        hear: 'Thinner and more nasal; the line sits higher in a mix.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 6',
        hear: 'A rubbery edge on the front of every note.',
      },
    ],
  },
  {
    id: 'dm-dirty-drive-bass',
    name: 'Metallic Drive Bass',
    ref: 'Heavy bass with a ring-mod rasp on top, close to the dirtier synth bass of Depeche Mode’s Violator',
    artist: 'Depeche Mode',
    tags: ['bass', 'industrial', '90s'],
    level: 2,
    blurb:
      'A heavy bass with a metallic rasp sitting on top of it, from a little ring modulator in the mix.',
    how: 'The ring modulator is already wired to the filter through its own slider, and it already hears VCO 1 and VCO 2. Tune VCO 2 well above the bass and to an interval that is not an octave or a fifth, and the ring output is a thin cloud of inharmonic tones. Mixed in under the bass at a low level it does not read as a second note — it reads as dirt on the first one. The 4072 filter and a touch of noise finish the job.',
    bpm: 116,
    riff: [
      [0, 36, 0.45],
      [0.75, 36, 0.2],
      [1.5, 36, 0.45],
      [2.25, 43, 0.2],
      [2.5, 41, 0.45],
      [3.25, 39, 0.65],
    ],
    steps: [
      {
        title: 'The bass itself',
        module: 'osc',
        why: 'A fairly narrow pulse is the bass itself, the only thing in this patch playing an actual note.',
        set: {
          'vco1.freq': 4.57,
          'vco1.pw': 42,
          'vcf.vco1': 9,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.freq':
            'left at its normal setting, so the keys decide the register. Play low for bass.',
          'vco1.pw': 'a little narrower than square, slightly nasal.',
          'vcf.vco3':
            'VCO (voltage-controlled oscillator) 1 in strongly, VCO 3 out. A high level pushes the VCF (voltage-controlled filter) input a little harder, which thickens the tone.',
        },
        listen: 'a plain, solid pulse bass.',
      },
      {
        title: 'VCO 2 high and out of tune with it',
        module: 'osc',
        why: 'VCO 2 goes high and to an odd interval. It is not heard directly: it feeds the ring modulator.',
        set: {
          'vco2.freq': 5.58,
          'vcf.vco2': 0,
          'ring.a': 10,
          'ring.b': 10,
        },
        notes: {
          'vco2.freq':
            'well above the bass and not an octave or a fifth. Every position gives a different cloud of overtones; simple intervals sound hollow rather than dirty.',
          'vcf.vco2': 'kept out of the filter.',
          'ring.a':
            'full level on the ring modulator’s inputs, VCO 1’s sawtooth and VCO 2’s sine. It multiplies them, giving their sum and difference.',
        },
        listen: 'no change yet. The ring modulator is not in the mix until the next step.',
      },
      {
        title: 'A little ring modulator in the mix',
        module: 'mixer',
        why: 'A little ring modulator and noise sit under the bass. At low level they read as dirt on the note, not as a second note.',
        set: {
          'vcf.ring': 3,
          'vcf.noise': 1.5,
        },
        notes: {
          'vcf.ring':
            'raise it only until just before you hear a second pitch. Past about 5 it becomes its own note.',
          'vcf.noise': 'a little grit that fills in between the harmonics.',
        },
        listen:
          'a metallic rasp on top of the bass. Pull RING MOD to 0 and back to hear the dirt come and go.',
      },
      {
        title: 'Drive the 4072',
        module: 'filter',
        why: 'The 4072 filter is driven for extra grit, and the cutoff stays low so the rasp is felt more than heard. CUTOFF 5.3 (420 Hz): dark. Raise it and the bass turns aggressive.',
        set: {
          'vcf.mode': '4072',
          'vcf.freq': 5.25,
          'vcf.res': 4.5,
          'vcf.adsr': 4.5,
          'vcf.kbd': 5,
        },
        notes: {
          'vcf.mode':
            'the later, grittier of ARP’s two filter circuits. In this app it is driven a little harder, and it is doing real work here.',
          'vcf.res': 'a moderate peak for some bite.',
          'vcf.adsr':
            'the ADSR (attack, decay, sustain, release envelope) opens the cutoff on each note.',
          'vcf.kbd': 'half key tracking.',
        },
        listen: 'a growl at the start of each note. Switch MODE to 4012 to hear it clean up.',
      },
      {
        title: 'A firm envelope',
        module: 'env',
        why: 'A firm envelope: each note lands hard and then holds, which suits a slow, heavy line. SUSTAIN 30%: then hold at a mid level. The ADSR is pre-wired to the VCA (voltage-controlled amplifier) as well as the filter. RELEASE 86 ms: notes stop cleanly.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4.8,
          'adsr.s': 3,
          'adsr.r': 3.5,
        },
        notes: {
          'adsr.a': 'instant.',
          'adsr.d': 'the filter throw and loudness fall quickly.',
        },
        listen: 'a hard front on each note, then a darker, steady body.',
      },
    ],
    context: {
      'vcf.ring':
        'The amount of metal. Past about 5 you start to hear the ring modulator as its own note instead of as dirt.',
      'vco2.freq':
        'Which metal. Every position gives a different cloud of overtones; simple intervals sound hollow rather than dirty.',
      'vcf.noise': 'A small amount of grit that fills in between the harmonics.',
      'vcf.mode': '4072 is the grittier circuit, and it is doing real work here.',
      'vcf.freq': 'How much of the rasp comes through. Raise it and the bass turns aggressive.',
    },
    tweaks: [
      {
        id: 'vcf.ring',
        try: 'Raise to 6',
        hear: 'The metal steps forward and the patch becomes a bell over a bass.',
      },
      {
        id: 'vco2.freq',
        try: 'Slide slowly between 5.8 and 6.6',
        hear: 'The character of the dirt changes at every position.',
      },
      {
        id: 'vcf.freq',
        try: 'Raise to 6',
        hear: 'Aggressive and buzzy, more industrial than pop.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 7',
        hear: 'The rasp narrows into a squelch that follows the envelope.',
      },
    ],
  },
  {
    id: 'nin-grind-bass',
    name: 'Overdriven Grind Bass',
    ref: 'Filtered bass clipped through the preamp until it grinds, as on Nine Inch Nails’ The Downward Spiral',
    artist: 'Nine Inch Nails',
    tags: ['bass', 'industrial', '90s'],
    level: 2,
    blurb:
      'A filtered bass pushed through the preamp until it clips, so it grinds rather than buzzes.',
    how: 'The preamp is built to bring a quiet outside signal up to synth level, which means that if you feed it something already at synth level it clips hard. Two cables put it in the signal path after the filter: filter out to preamp in, preamp out to the VCA. Because the distortion comes after the filter, the filter sweep decides what gets distorted, and every note grinds differently as the envelope moves.',
    bpm: 100,
    riff: [
      [0, 34, 0.45],
      [0.75, 34, 0.2],
      [1, 34, 0.45],
      [2, 41, 0.45],
      [2.75, 39, 0.2],
      [3, 34, 0.9],
    ],
    steps: [
      {
        title: 'Two detuned pulses, low',
        module: 'osc',
        why: 'Two detuned pulses beat against each other. Once the preamp clips, that beating becomes a slow churn.',
        set: {
          'vco1.freq': 4.57,
          'vco1.pw': 45,
          'vco2.freq': 4.57,
          'vco2.fine': 0.35,
          'vco2.pw': 38,
          'vcf.vco1': 7,
          'vcf.vco2': 6,
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.vco2': 'both VCOs (voltage-controlled oscillators) on the normal setting.',
          'vco2.fine':
            'a few cents sharp. At 0 the two lock together and the sound gets much smaller.',
          'vco2.pw': 'two slightly different pulses.',
          'vcf.vco1': 'the two pulses into the VCF (voltage-controlled filter).',
        },
        listen: 'a gentle chorus-like beating on a held note.',
      },
      {
        title: 'Dark, resonant filter',
        module: 'filter',
        why: 'A dark, resonant filter. What the filter keeps is what the preamp will tear up. CUTOFF 4.9 (300 Hz): dark gives a thick grind; bright gives a fizz.',
        set: {
          'vcf.mode': '4072',
          'vcf.freq': 4.86,
          'vcf.res': 5,
          'vcf.adsr': 4,
          'vcf.kbd': 4,
        },
        notes: {
          'vcf.mode': 'the grittier of the two filter circuits.',
          'vcf.res': 'a peak for some vocal bite.',
          'vcf.adsr':
            'the ADSR (attack, decay, sustain, release envelope) opens the cutoff on each note, so the distortion changes as it moves.',
          'vcf.kbd': 'some key tracking.',
        },
        listen: 'a thick, dark bass with a small filter bloom.',
      },
      {
        title: 'Patch the filter through the preamp',
        module: 'patch',
        why: 'Two cables put the preamp in the path after the filter, so the filter decides what gets distorted. Cable VCF OUTPUT → PREAMP INPUT: the filtered sound goes into the preamp, which is built to raise a quiet outside signal to synth level. Cable PREAMP OUTPUT → VCA AUDIO (VCF): the preamp output replaces the filter at the VCA (voltage-controlled amplifier) input.',
        set: {},
        cables: [
          ['j.vcfOut', 'j.preIn'],
          ['j.preOut', 'j.vcaVcf'],
        ],
        listen: 'RANGE is still on x10, which is clean, so the sound changes little yet.',
      },
      {
        title: 'Set the amount of clipping',
        module: 'util',
        why: 'More preamp gain than it can handle makes it clip: the grind.',
        set: {
          'pre.range': 'x100',
          'pre.gain': 3,
          'vca.vcf': 7,
          'mix.vca': 8,
          'out.phones': 7,
        },
        notes: {
          'pre.range':
            'past the preamp’s headroom. x10 is clean; x1000 squares off almost anything.',
          'pre.gain': 'how hard it is driven. Below about 1.5 on x100 the grind disappears.',
          'vca.vcf':
            'now the output level of the distortion. Turn GAIN up and this down for more grind at the same volume.',
          'out.phones': 'output and listening levels, at their defaults.',
        },
        listen: 'the bass turning from buzz to grind. Switch RANGE back to x10 to compare.',
      },
      {
        title: 'A hard envelope',
        module: 'env',
        why: 'A hard envelope. Distortion flattens dynamics, so the filter envelope has to make each note land. RELEASE 59 ms: notes stop sharply. The ADSR also opens the VCA.',
        set: {
          'adsr.a': 0,
          'adsr.d': 5,
          'adsr.s': 4,
          'adsr.r': 3,
        },
        notes: {
          'adsr.a': 'instant.',
          'adsr.s':
            'the filter throws open and settles to a mid level, so the grind changes character through each note.',
        },
        listen:
          'a bright snarl at the start of each note, then a darker grind. Sweep DECAY to hear it.',
      },
    ],
    context: {
      'pre.gain':
        'How hard the preamp is driven. Below about 1.5 with RANGE on x100 it stops clipping and the grind disappears.',
      'pre.range': 'x10 is clean, x100 clips, x1000 squares off almost anything you feed it.',
      'vca.vcf':
        'The output level of the distortion. Turn the gain up and this down for more grind at the same volume.',
      'vcf.freq': 'What gets distorted. Dark is a thick grind; bright is a fizz.',
      'vco2.fine':
        'The slow churn. At 0 the two oscillators lock together and the sound gets noticeably smaller.',
    },
    tweaks: [
      {
        id: 'pre.range',
        try: 'Switch to x1000',
        hear: 'Everything squares off: harsher, and the filter sweep becomes far more obvious.',
      },
      {
        id: 'pre.gain',
        try: 'Lower to 1',
        hear: 'The distortion backs off and you hear the filtered bass underneath it.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 8',
        hear: 'A whistling edge on top of the grind.',
      },
      {
        id: 'vcf.adsr',
        try: 'Raise to 7',
        hear: 'Each note opens with a bright tearing sweep.',
      },
    ],
  },
  {
    id: 'underworld-roll-bass',
    name: 'Rolling House Bass',
    ref: 'Driving sixteenths whose tone never quite repeats, for the late-1990s progressive house of Underworld',
    artist: 'Underworld',
    tags: ['bass', 'house', '90s'],
    level: 2,
    blurb:
      'A driving sixteenth-note bass that never quite repeats, because the noise generator is moving the pulse width.',
    how: 'A line this repetitive needs something in it that is not repeating, or the ear stops listening after four bars. Here it is the noise generator jittering VCO 2’s pulse width: the width wanders at random, so the tone shifts slightly on every note while the pitch and the rhythm stay locked. Keep the depth low — this is a texture, not an effect.',
    bpm: 128,
    riff: [
      [0, 40, 0.22],
      [0.5, 40, 0.22],
      [1, 40, 0.22],
      [1.5, 40, 0.22],
      [2, 45, 0.22],
      [2.5, 40, 0.22],
      [3, 43, 0.22],
      [3.5, 40, 0.22],
    ],
    steps: [
      {
        title: 'Two pulses, a fraction apart',
        module: 'osc',
        why: 'Two pulses a fraction apart. The detune gives the line width without a second pitch.',
        set: {
          'vco1.freq': 4.57,
          'vco1.pw': 45,
          'vco2.freq': 4.57,
          'vco2.fine': 0.2,
          'vco2.pw': 55,
          'vcf.vco1': 7,
          'vcf.vco2': 6,
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.vco2':
            'both VCOs (voltage-controlled oscillators) on the normal setting. VCO 1 carries the note.',
          'vco2.fine': 'just beside VCO 1. Too much and they read as two notes.',
          'vco2.pw': 'mirror-image widths, similar in tone.',
          'vcf.vco1': 'two pulses into the VCF (voltage-controlled filter).',
        },
        listen: 'a slow beating on a held note.',
      },
      {
        title: 'Jitter VCO 2’s pulse width',
        module: 'mod',
        why: 'Noise jitters VCO 2’s pulse width, so the tone shifts slightly on every note while pitch and rhythm stay locked.',
        set: {
          'vco2.pwm': 2.2,
          'noise.color': 6,
          'noise.level': 10,
          'vcf.noise': 0,
        },
        notes: {
          'vco2.pwm':
            'PWM is pulse-width modulation. On the 2600 it is pre-wired from noise. Keep it low: past about 4 it sounds broken.',
          'noise.color':
            'how fast the wander is. Towards LOW FREQ it drifts slowly; towards WHITE it fizzes.',
          'noise.level': 'full noise output, which scales the PWM too.',
          'vcf.noise': 'noise is kept out of the audio path.',
        },
        listen: 'repeat one note and each hit sounds slightly different.',
      },
      {
        title: 'A filter that moves on every note',
        module: 'filter',
        why: 'A filter that sweeps on every note, which makes a line roll rather than thud. CUTOFF 5.2 (400 Hz), RESONANCE 5.5.',
        set: {
          'vcf.mode': '4012',
          'vcf.freq': 5.2,
          'vcf.res': 5.5,
          'vcf.adsr': 5,
          'vcf.kbd': 5,
        },
        notes: {
          'vcf.mode': 'the cleaner filter circuit.',
          'vcf.res': 'dark with a clear peak.',
          'vcf.adsr':
            'the ADSR (attack, decay, sustain, release envelope) throws the cutoff open on each note, the size of the sweep.',
          'vcf.kbd': 'half key tracking.',
        },
        listen: 'a “bow” on each note.',
      },
      {
        title: 'Short notes, low sustain',
        module: 'env',
        why: 'Short notes and a low sustain leave a gap between the sixteenths. Without the gap the line turns into a drone. SUSTAIN 20%: held notes go quiet and dark. The ADSR also opens the VCA (voltage-controlled amplifier). RELEASE 50 ms: a clean stop.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4,
          'adsr.s': 2,
          'adsr.r': 2.8,
          'kbd.trig': 'mult',
        },
        notes: {
          'adsr.d': 'a fast fall, the gap between the sixteenths.',
          'kbd.trig': 'every new key restarts the envelopes, so each sixteenth gets its own sweep.',
        },
        listen: 'play fast sixteenths and sweep DECAY: short rolls, long smears.',
      },
      {
        title: 'A little room',
        module: 'fx',
        why: 'Just enough spring to stop it sounding dry, not enough to smear the gaps.',
        set: {
          'rev.left': 1.5,
          'rev.right': 1.5,
        },
        notes: {
          'rev.right': 'a little spring reverb.',
        },
        listen: 'a faint tail. More than this and the gaps between notes fill in.',
      },
    ],
    context: {
      'vco2.pwm':
        'The amount of wander. Past about 4 it stops being a texture and starts sounding broken.',
      'noise.color':
        'How fast the wander is. Towards LOW FREQ the tone drifts slowly; towards WHITE it fizzes.',
      'adsr.d': 'The gap between the sixteenths, and so how much the line rolls.',
      'vcf.adsr': 'The size of the sweep on each note.',
      'vco2.fine': 'The width of the line. Too much and the two oscillators read as two notes.',
    },
    tweaks: [
      {
        id: 'vco2.pwm',
        try: 'Raise to 5',
        hear: 'The tone lurches about from note to note — useful for a breakdown, tiring over four minutes.',
      },
      {
        id: 'noise.color',
        try: 'Lower to 1',
        hear: 'The wander slows into a drift you notice over a bar rather than a note.',
      },
      {
        id: 'adsr.d',
        try: 'Raise to 5.5',
        hear: 'The notes join up and the line becomes a moving drone.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 7.5',
        hear: 'Each sixteenth gets its own squelch.',
      },
    ],
  },
  {
    id: 'state808-acid-bass',
    name: 'Sliding Acid Bass',
    ref: 'One sawtooth through a nearly whistling filter, sliding on tied notes: early UK acid house, 808 State’s turf',
    artist: '808 State',
    tags: ['bass', 'acid', '80s'],
    level: 2,
    blurb: 'One sawtooth, a nearly-whistling filter, and slides between the notes you hold over.',
    how: 'Acid is a filter sound, not an oscillator sound: one sawtooth is all it needs. Everything comes from a low cutoff with a lot of resonance and a short, sharp envelope throwing it open on each note. The slides are the other half. With PORTAMENTO on and TRIG MODE on SINGLE, notes you overlap glide and keep one envelope, so the pattern gets its accents from which notes you tie together.',
    bpm: 126,
    riff: [
      [0, 40, 0.24],
      [0.5, 40, 0.24],
      [1, 52, 0.45],
      [1.5, 51, 0.24],
      [2, 40, 0.24],
      [2.5, 47, 0.45],
      [3, 45, 0.24],
      [3.5, 43, 0.24],
    ],
    steps: [
      {
        title: 'One sawtooth from VCO 3',
        module: 'osc',
        why: 'One sawtooth is all acid needs: the character comes from the filter.',
        set: {
          'vcf.vco1': 0,
          'vco3.freq': 4.57,
          'vcf.vco3': 8,
          'vcf.vco2': 0,
          'out.phones': 8,
        },
        notes: {
          'vcf.vco2': 'both pulse oscillators out of the VCF (voltage-controlled filter).',
          'vco3.freq': 'the normal setting; play low on the keys.',
          'vcf.vco3':
            'VCO (voltage-controlled oscillator) 3 reaches the filter as a sawtooth, which has every harmonic for the filter to pick from.',
          'out.phones': 'a touch above the default headphone level.',
        },
        listen: 'a bright, buzzy saw.',
      },
      {
        title: 'Close it down and wind up the resonance',
        module: 'filter',
        why: 'The filter is closed right down with a lot of resonance, so it is almost ringing on its own. CUTOFF 4.3 (180 Hz): dark. Raise it and the line loses its bite and gains buzz.',
        set: {
          'vcf.mode': '4072',
          'vcf.freq': 4.26,
          'vcf.res': 7.5,
          'vcf.kbd': 4,
        },
        notes: {
          'vcf.mode': 'saturates sooner, which gives the squelch its edge.',
          'vcf.res': 'the squeal. Below about 6 it stops being an acid line.',
          'vcf.kbd': 'some key tracking.',
        },
        listen: 'a muffled note with a whistle inside it.',
      },
      {
        title: 'Throw it open on every note',
        module: 'env',
        why: 'A big, short envelope throws the filter past its resonant peak and back on every note. That sweep is the acid sound. SUSTAIN 15%: held notes sink dark and quiet. The ADSR (attack, decay, sustain, release envelope) also opens the VCA (voltage-controlled amplifier). RELEASE 50 ms: a clean stop.',
        set: {
          'vcf.adsr': 6,
          'adsr.a': 0,
          'adsr.d': 4.2,
          'adsr.s': 1.5,
          'adsr.r': 2.8,
        },
        notes: {
          'vcf.adsr': 'the size of the sweep. The slider to ride by hand while the pattern runs.',
          'adsr.a': 'instant.',
          'adsr.d':
            'how long each sweep lasts. Short is percussive; long turns each note into a wah.',
        },
        listen: 'the squelch on each note. Ride ADSR (VCF CONTROL) while playing a pattern.',
      },
      {
        title: 'Slides between tied notes',
        module: 'glide',
        why: 'Slides between tied notes are the other half of acid.',
        set: {
          'porta.on': true,
          'porta.amount': 1.2,
          'kbd.trig': 'single',
        },
        notes: {
          'porta.amount':
            'a quick slide. Long slides and fast patterns do not mix: the note never arrives.',
          'kbd.trig':
            'ARP’s name for legato. Overlapping notes slide without re-firing the envelope, so tied notes sound softer than stabbed ones.',
        },
        listen:
          'overlap two notes to hear a slide with no new squelch; leave a gap and both squelch.',
      },
    ],
    context: {
      'vcf.res': 'The squeal. Below about 6 this stops being an acid line.',
      'vcf.adsr':
        'The size of the sweep. This is the slider to ride by hand while the pattern runs.',
      'vcf.freq':
        'Where the sweep starts from. Raise it and the line loses its bite and gains buzz.',
      'adsr.d': 'How long each sweep lasts. Short is percussive; long turns each note into a wah.',
      'porta.amount':
        'The slide time. Long slides and fast patterns do not mix — the note never arrives.',
    },
    tweaks: [
      {
        id: 'vcf.adsr',
        try: 'Sweep between 3 and 8 while the pattern runs',
        hear: 'The classic acid build, from a muted thud to a full scream.',
      },
      {
        id: 'vcf.res',
        try: 'Push to 9.5',
        hear: 'The filter sings a second melody of its own on top of the line.',
      },
      {
        id: 'porta.amount',
        try: 'Raise to 2.5',
        hear: 'Longer slides; the pattern starts to sound drunk.',
      },
      {
        id: 'vcf.mode',
        try: 'Switch to 4012',
        hear: 'Smoother and rounder: the same line with less snarl.',
      },
    ],
  },
  {
    id: 'dub-sine-sub',
    name: 'Dub Sine Sub',
    ref: 'A pure sine sub with no harmonics, swimming in spring reverb: weight for 1970s dub',
    artist: 'Dub reggae',
    tags: ['bass', 'dub', '70s'],
    level: 1,
    blurb: 'A pure, round sub-bass with no harmonics at all, swimming in spring reverb.',
    how: 'The filter’s pre-wired inputs only offer pulses and a sawtooth, but VCO 2 has a sine output on the patch panel, and one cable takes it to VCO 2’s own audio input on the filter — replacing the pulse with the sine. A sine has no harmonics, so there is nothing for the filter to remove and nothing to distort: just weight. The spring reverb does the rest of the work.',
    bpm: 72,
    riff: [
      [0, 33, 1.4],
      [2, 33, 0.5],
      [2.75, 40, 0.5],
      [4, 31, 1.4],
      [6, 36, 1.4],
    ],
    steps: [
      {
        title: 'Take the pulse out',
        module: 'mixer',
        why: 'The filter is cleared for a single sound source. VCO 2 comes up ready for the cable in the next step.',
        set: {
          'vcf.vco1': 0,
          'vcf.vco2': 9,
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.vco3':
            'VCO (voltage-controlled oscillator) 1 and 3 out of the VCF (voltage-controlled filter).',
          'vcf.vco2':
            'this is the only sound source in the patch. For now it still carries VCO 2’s pulse.',
        },
        listen: 'a pulse wave on each key. It turns into a sine next.',
      },
      {
        title: 'Patch VCO 2’s sine into its own filter input',
        module: 'patch',
        why: 'One cable swaps VCO 2’s pulse for its sine. A sine has no harmonics, so there is nothing to filter or distort: just weight. Cable VCO 2 SINE → VCF AUDIO (VCO 2): replaces the pulse normally wired to this input. The slider above the jack still sets the level.',
        set: {
          'vco2.freq': 4.57,
        },
        notes: {
          'vco2.freq':
            'the normal setting; play low. Much below the middle of the slider most speakers cannot reproduce it.',
        },
        cables: [['j.vco2sine', 'j.vcfVco2']],
        listen:
          'the buzz vanishes and a round, pure tone is left. On small speakers low notes almost disappear.',
      },
      {
        title: 'Filter open, no resonance',
        module: 'filter',
        why: 'The filter is left open and flat. There is nothing to filter; it is only in the way because everything passes through it. CUTOFF 7.1 (2 kHz): well above the sine, so it passes untouched.',
        set: {
          'vcf.freq': 7.08,
          'vcf.res': 0,
          'vcf.adsr': 0,
          'vcf.kbd': 5,
        },
        notes: {
          'vcf.res': 'no peak, so the sine stays clean.',
          'vcf.adsr': 'no filter movement.',
          'vcf.kbd': 'half key tracking; it does not matter much here.',
        },
        listen: 'little change. That is the point.',
      },
      {
        title: 'Soft in, long out',
        module: 'env',
        why: 'Soft in, long out. On a pure sine a click is the only edge there is, so the attack takes it off. RELEASE 390 ms: each note falls away gently.',
        set: {
          'adsr.a': 2,
          'adsr.d': 6,
          'adsr.s': 9,
          'adsr.r': 5.5,
        },
        notes: {
          'adsr.a': 'a short fade-in. At 0 a pure sine thumps.',
          'adsr.s':
            'barely any drop, so held notes keep their weight. The ADSR (attack, decay, sustain, release envelope) opens the VCA (voltage-controlled amplifier).',
        },
        listen: 'set ATTACK to 0 and hear the click come back on each note.',
      },
      {
        title: 'Drown it in spring',
        module: 'fx',
        why: 'The spring adds the wobble and splash a dub mix would get from a plate and a tape delay.',
        set: {
          'rev.left': 5,
          'rev.right': 5,
          'porta.on': true,
          'porta.amount': 1.8,
          'out.phones': 5.5,
        },
        notes: {
          'rev.right': 'a lot of spring. On a small speaker it may be most of what you hear.',
          'porta.amount': 'a short slide, which a sine makes very obvious.',
          'out.phones': 'headphone level turned down a little from 7.',
        },
        listen: 'the spring splash after each note and slides between notes.',
      },
    ],
    context: {
      'vcf.vco2': 'The level of the sine. This is the only sound source in the patch.',
      'adsr.a': 'Keeps the click off the front of the note. At 0 a pure sine thumps.',
      'rev.left':
        'The splash. Dub lives on this; on a small speaker it may be most of what you hear.',
      'vco2.freq':
        'The register. Take it much below the middle of the slider and you are into territory most speakers cannot reproduce.',
      'porta.amount': 'The slide between notes, which a sine makes very obvious.',
    },
    tweaks: [
      {
        id: 'vcf.vco1',
        try: 'Raise to 3',
        hear: 'The pulse comes back in over the sine: more definition, less weight.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 7 with VCF FREQ at 3',
        hear: 'The filter starts to ring along with the sine and adds a second tone.',
      },
      {
        id: 'adsr.r',
        try: 'Shorten to 2',
        hear: 'Tight, stopped notes — the same sound played staccato.',
      },
      {
        id: 'rev.left',
        try: 'Take both reverb sliders to 0',
        hear: 'How dry and small the sine is on its own.',
      },
    ],
  },
  {
    id: 'jarre-octave-seq',
    name: 'Octave-Hopping Sequence',
    ref: 'Blips hopping an octave up and down in time, like the sequencer lines running through Jarre’s Équinoxe',
    artist: 'Jean-Michel Jarre',
    tags: ['seq', 'electronic', '70s'],
    level: 2,
    blurb:
      'Hold one key and it plays a stream of blips that jump an octave up and an octave down, in time.',
    how: 'Two things run from the LFO at once. REPEAT on KYBD re-fires the envelopes at the LFO speed, so a held key becomes a stream of short notes. A cable takes the LFO SQUARE to VCO 1’s pitch, and a square has only two levels, so alternate blips land above and below the note you are holding. One slider sets the rate of both, which is why they stay locked together.',
    bpm: 100,
    riff: [
      [0, 48, 1.9],
      [2, 53, 1.9],
      [4, 51, 1.9],
      [6, 46, 1.9],
    ],
    steps: [
      {
        title: 'A bright pulse',
        module: 'osc',
        why: 'A narrow pulse cuts through at once, which matters because the blips will be short.',
        set: {
          'vco1.freq': 4.57,
          'vco1.pw': 35,
          'vcf.vco1': 8,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.freq': 'the normal setting.',
          'vco1.pw': 'brighter and thinner than a square.',
          'vcf.vco3':
            'only VCO (voltage-controlled oscillator) 1 into the VCF (voltage-controlled filter).',
        },
        listen: 'a clear, slightly nasal tone.',
      },
      {
        title: 'Plucky filter',
        module: 'filter',
        why: 'A plucky filter gives each blip a front edge. CUTOFF 6.2 (900 Hz), RESONANCE 5.',
        set: {
          'vcf.freq': 6.15,
          'vcf.res': 5,
          'vcf.adsr': 4.5,
          'vcf.kbd': 10,
        },
        notes: {
          'vcf.res': 'medium-dark with a clear peak.',
          'vcf.adsr':
            'the ADSR (attack, decay, sustain, release envelope) throws the cutoff open on each note.',
          'vcf.kbd': 'full key tracking, so the low octave is not muffled next to the high one.',
        },
        listen: 'a “pew” at the start of each note.',
      },
      {
        title: 'One blip per envelope',
        module: 'env',
        why: 'No sustain and a short decay: each re-fire will be a separate note, not a bump in a held one. SUSTAIN 0: nothing held. The ADSR also opens the VCA (voltage-controlled amplifier), so the note dies. RELEASE 86 ms: a short tail.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4,
          'adsr.s': 0,
          'adsr.r': 3.5,
        },
        notes: {
          'adsr.d': 'a quick blip. Longer than the gap and the blips run together.',
        },
        listen: 'one short blip per key press.',
      },
      {
        title: 'Patch the LFO square to VCO 1’s pitch',
        module: 'patch',
        why: 'A cable sends the LFO’s square wave to VCO 1’s pitch. A square has two levels, so the pitch has two places to be. Cable LFO SQUARE → VCO 1 FM (S/H OUT): the LFO (low-frequency oscillator) square replaces the sample-and-hold at this pitch input. S/H OUT (FM) 7 under VCO 1.',
        set: {
          'vco1.fmSh': 7,
        },
        notes: {
          'vco1.fmSh':
            'the size of the hop, about an octave each way. Small changes make a large difference.',
        },
        cables: [['j.lfoSq', 'j.vco1Sh']],
        listen: 'tap keys and the blips land in different octaves.',
      },
      {
        title: 'REPEAT on KYBD',
        module: 'mode',
        why: 'REPEAT turns a held key into a stream. The same LFO sets the blip rate and the hops, so they stay locked.',
        set: {
          'kbd.repeat': 'kybd',
          'lfo.speed': 6.2,
          'rev.left': 3,
          'rev.right': 3,
        },
        notes: {
          'kbd.repeat':
            'a held key re-fires the envelopes at the LFO speed. AUTO keeps going with no key at all.',
          'lfo.speed': 'the speed of both the blips and the hops.',
          'rev.right': 'spring reverb joins the blips up.',
        },
        listen:
          'hold one key and hear blips jumping up and down in time. Sweep LFO SPEED for the tempo.',
      },
    ],
    context: {
      'vco1.fmSh':
        'The size of the hop. At 7 it is about an octave each way; small changes make a large difference.',
      'lfo.speed': 'The speed of both the blips and the hops, because they share the LFO.',
      'kbd.repeat': 'KYBD repeats while a key is held; AUTO keeps going with no key at all.',
      'adsr.d': 'The length of each blip. Longer than the gap and they run together.',
      'vcf.kbd': 'Full key tracking stops the low octave sounding muffled next to the high one.',
    },
    tweaks: [
      {
        id: 'vco1.fmSh',
        try: 'Lower to 4',
        hear: 'A narrower hop — a fifth rather than two octaves, which sounds more like a melody.',
      },
      {
        id: 'lfo.speed',
        try: 'Raise to 8',
        hear: 'A fast chatter where the two octaves blur into one texture.',
      },
      {
        id: 'kbd.repeat',
        try: 'Set to AUTO',
        hear: 'The sequence runs with no key held; the keys only move it about.',
      },
      {
        id: 'rev.left',
        try: 'Raise both reverb sliders to 6',
        hear: 'The gaps fill in and the line turns into a wash.',
      },
    ],
  },
  {
    id: 'td-berlin-seq',
    name: 'Self-Running Gliding Sequence',
    ref: 'Tangerine Dream’s Phaedra-era machinery: a self-playing pulse that slides to a new random note every few beats',
    artist: 'Tangerine Dream',
    tags: ['seq', 'ambient', '70s'],
    level: 3,
    blurb:
      'A pulse that plays itself, with a pitch that slides to a new random note every few beats.',
    how: 'Two clocks, deliberately not in step. REPEAT on AUTO fires the envelopes from the LFO with no key held at all, giving a steady pulse. The sample-and-hold runs slower and picks a new random voltage every few pulses — but instead of going straight to the oscillator it goes through the lag processor first, which turns each jump into a slide. The result wanders rather than steps, and because the two rates do not divide into each other it takes a long time to come round.',
    bpm: 60,
    riff: [[0, 48, 7.8]],
    steps: [
      {
        title: 'A single pulse, mid register',
        module: 'osc',
        why: 'One oscillator keeps the pitch movement easy to follow. Everything interesting here happens to the pitch and the filter, not the waveform.',
        set: {
          'vco1.freq': 4.57,
          'vco1.pw': 40,
          'vcf.vco1': 8,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.freq': 'the normal setting, mid register.',
          'vco1.pw': 'a little narrower than square, slightly reedy.',
          'vcf.vco3':
            'only VCO (voltage-controlled oscillator) 1 into the VCF (voltage-controlled filter).',
        },
        listen: 'a plain, steady note.',
      },
      {
        title: 'Resonant filter with a pluck',
        module: 'filter',
        why: 'A resonant filter with a pluck gives each pulse its own small sweep. That is what makes a repeating note sound like a sequencer rather than a tremolo. CUTOFF 5.7 (600 Hz): dark at rest.',
        set: {
          'vcf.freq': 5.67,
          'vcf.res': 6,
          'vcf.adsr': 4.5,
          'vcf.kbd': 7,
        },
        notes: {
          'vcf.res': 'the ring on each pulse, most of the Berlin-school character.',
          'vcf.adsr':
            'the ADSR (attack, decay, sustain, release envelope) opens the cutoff on each note.',
          'vcf.kbd': 'key tracking, so the brightness follows the pitch as it wanders later.',
        },
        listen: 'a ringing “bow” at the start of each note.',
      },
      {
        title: 'Let it run with no key held',
        module: 'mode',
        why: 'The patch now plays itself: REPEAT on AUTO fires the envelopes from the LFO with no key held. RELEASE 110 ms: a short tail.',
        set: {
          'kbd.repeat': 'auto',
          'lfo.speed': 5.8,
          'adsr.a': 0,
          'adsr.d': 4.2,
          'adsr.s': 0,
          'adsr.r': 3.8,
        },
        notes: {
          'kbd.repeat': 're-fires both envelopes at the LFO speed whether or not a key is down.',
          'lfo.speed':
            'the LFO (low-frequency oscillator) sets the pulse rate, deliberately not a whole multiple of the S&H rate to come.',
          'adsr.d':
            'each firing is a separate short note. The ADSR also opens the VCA (voltage-controlled amplifier).',
        },
        listen: 'a steady stream of plucks on one pitch, with no key held.',
      },
      {
        title: 'Random voltages through the lag processor',
        module: 'patch',
        why: 'The sample-and-hold picks random voltages, and the lag processor turns each jump into a slide. Cable S/H OUT → LAG IN (7): the S&H (sample-and-hold) output goes into the lag processor, ARP’s name for a slew limiter. Cable LAG OUT → VCO 1 FM (S/H OUT): the slowed voltage replaces the plain S&H at VCO 1’s pitch input.',
        set: {
          'sh.rate': 3,
          'sh.level': 7,
          'vp.lag': 5.5,
        },
        notes: {
          'sh.level':
            'about one new random value a second, slower than the pulse, so each note settles.',
          'vp.lag': 'how long each slide takes. At 0 the pitch steps; high up it never arrives.',
        },
        cables: [
          ['j.shOut', 'j.vp7'],
          ['j.lagOut', 'j.vco1Sh'],
        ],
        listen: 'no pitch change yet. VCO 1’s S/H OUT slider is still at 0.',
      },
      {
        title: 'Set the range of the wander',
        module: 'mod',
        why: 'Raise the depth and the line starts to wander, sliding to a new random note every few pulses. S/H OUT (FM) 4.5 under VCO 1.',
        set: {
          'vco1.fmSh': 4.5,
          'rev.left': 4,
          'rev.right': 4,
        },
        notes: {
          'vco1.fmSh':
            'scales the slowed random voltage, how far the pitch wanders. Keep it modest or the line leaves its register.',
          'rev.right': 'plenty of spring behind the pulses.',
        },
        listen:
          'the pitch gliding to a new note about once a second while the pulses carry on. Because the two rates do not line up, the pattern takes a long time to repeat.',
      },
    ],
    context: {
      'sh.rate':
        'How often a new pitch is chosen. Slower than the pulse rate, or no note ever settles.',
      'vp.lag':
        'How long each slide takes. At 0 the pitch steps; high up it never quite arrives before the next change.',
      'lfo.speed':
        'The pulse rate. Deliberately not a whole multiple of the S&H rate, so the pattern takes a long time to repeat.',
      'vco1.fmSh': 'How far the pitch wanders.',
      'kbd.repeat': 'AUTO is what makes it play with no key held.',
      'vcf.res': 'The ring on each pulse. This is most of the Berlin-school character.',
    },
    tweaks: [
      {
        id: 'vp.lag',
        try: 'Lower to 1',
        hear: 'The slides become steps: a stricter, more mechanical sequence.',
      },
      {
        id: 'sh.rate',
        try: 'Raise to 5',
        hear: 'The pitch changes almost every pulse and the line starts to burble.',
      },
      {
        id: 'lfo.speed',
        try: 'Lower to 4',
        hear: 'A slow, spacious pulse — closer to a tape loop than a sequencer.',
      },
      {
        id: 'vco1.fmSh',
        try: 'Raise to 7',
        hear: 'Wide leaps across more than an octave.',
      },
    ],
  },
  {
    id: 'orbital-bright-pluck',
    name: 'Ringing Pluck Sequence',
    ref: 'A hard, bright pluck that rings on after the filter shuts, made for an Orbital sequence line',
    artist: 'Orbital',
    tags: ['pluck', 'techno', '90s'],
    level: 2,
    blurb: 'A hard plucked attack that rings on after the filter has already shut.',
    how: 'Two envelopes doing two jobs. The ADSR is on the filter with a very short decay, so the bright part of each note is over almost at once. The AR envelope — which has no sustain stage, only a rise and a fall — takes over the VCA through its linear input, with a much longer release. The filter shuts while the note is still sounding, which is what a plucked string does and what one envelope cannot give you.',
    bpm: 130,
    riff: [
      [0, 60, 0.24],
      [0.75, 67, 0.24],
      [1.5, 64, 0.24],
      [2, 72, 0.24],
      [2.5, 67, 0.24],
      [3, 64, 0.24],
      [3.5, 59, 0.24],
    ],
    steps: [
      {
        title: 'Two pulses, two widths',
        module: 'osc',
        why: 'Two pulses at different widths an octave apart: one for bite, one for ring.',
        set: {
          'vco1.freq': 4.57,
          'vco1.pw': 22,
          'vco2.freq': 5.38,
          'vco2.pw': 50,
          'vcf.vco1': 7,
          'vcf.vco2': 5,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.pw': 'a narrow, biting pulse from VCO (voltage-controlled oscillator) 1.',
          'vco2.pw':
            'a square an octave up for the ring. Different widths stop the two sounding like one thicker oscillator.',
          'vcf.vco1': 'the two pulses into the VCF (voltage-controlled filter).',
        },
        listen: 'a bright, hollow octave. Mute VCO 2 to hear the ring drop away.',
      },
      {
        title: 'A filter that snaps shut',
        module: 'filter',
        why: 'A low, resonant filter with a big envelope throw: the note starts bright and is dark again within a moment. CUTOFF 5.5 (500 Hz): dark at rest.',
        set: {
          'vcf.freq': 5.46,
          'vcf.res': 6.5,
          'vcf.adsr': 6,
          'vcf.kbd': 8,
        },
        notes: {
          'vcf.res': 'the ring in the filter itself.',
          'vcf.adsr':
            'how bright the pluck starts. The ADSR (attack, decay, sustain, release envelope) opens the cutoff on each note.',
          'vcf.kbd': 'strong key tracking.',
        },
        listen: 'a bright snap followed by a darker, resonant body.',
      },
      {
        title: 'Make the ADSR very short',
        module: 'env',
        why: 'A very short ADSR: the bright part of each note is over almost at once. RELEASE 68 ms: a quick close.',
        set: {
          'adsr.a': 0,
          'adsr.d': 3.6,
          'adsr.s': 0,
          'adsr.r': 3.2,
        },
        notes: {
          'adsr.a': 'instant.',
          'adsr.d': 'the filter snaps shut. Short is a hard pluck; long makes it a bowed note.',
        },
        listen:
          'for now the ADSR still drives the VCA (voltage-controlled amplifier) as well, so the notes are just short clicks. The next step gives the loudness its own, longer envelope.',
      },
      {
        title: 'Hand the VCA to the AR envelope',
        module: 'amp',
        why: 'The VCA is handed to the AR envelope, so the note rings on after the filter has shut, as a plucked string does.',
        set: {
          'vca.adsr': 0,
          'vca.ar': 10,
          'ar.a': 0,
          'ar.r': 5,
        },
        notes: {
          'vca.adsr': 'the ADSR no longer opens the VCA. It only shapes the filter now.',
          'vca.ar':
            'the AR (attack, release) envelope opens the VCA through its linear input, which fades evenly. The exponential input dies away faster.',
          'ar.a': 'instant.',
          'ar.r': 'the length of the ring after you let go. This is the note length now.',
        },
        listen:
          'the note keeps sounding, darker, after the bright pluck. Sweep AR RELEASE to change the ring.',
      },
      {
        title: 'Space around it',
        module: 'fx',
        why: 'Spring reverb fills the gaps between the plucks without blurring their attacks.',
        set: {
          'rev.left': 3.5,
          'rev.right': 3.5,
        },
        notes: {
          'rev.right': 'a moderate amount of spring.',
        },
        listen: 'a tail between plucks while each attack stays sharp.',
      },
    ],
    context: {
      'ar.r': 'The length of the ring. This is the note length now, not the ADSR.',
      'adsr.d': 'How quickly the filter shuts. Short is a hard pluck; long makes it a bowed note.',
      'vcf.adsr': 'How bright the pluck starts.',
      'vca.ar':
        'The AR is on the VCA’s linear input, which fades evenly. The ADSR’s exponential input dies away faster.',
      'vcf.res': 'The ring in the filter itself, on top of the ringing note.',
    },
    tweaks: [
      {
        id: 'ar.r',
        try: 'Raise to 7',
        hear: 'The plucks run into each other and the line becomes a wash.',
      },
      {
        id: 'vca.adsr',
        try: 'Raise to 10 alongside the AR',
        hear: 'Both envelopes on the VCA at once: they add together, so each note gets a louder, harder front.',
      },
      {
        id: 'adsr.d',
        try: 'Raise to 5.5',
        hear: 'The bright part lasts longer and the pluck turns into a bloom.',
      },
      {
        id: 'vcf.kbd',
        try: 'Lower to 3',
        hear: 'High notes go dull while low ones stay bright — worth hearing once to know what tracking does.',
      },
    ],
  },
  {
    id: 'chem-fuzz-bass',
    name: 'Fuzzed Sawtooth Bass',
    ref: 'Clipped sawtooth under a sweeping filter, a fuzz-and-wah bass from The Chemical Brothers’ big beat',
    artist: 'The Chemical Brothers',
    tags: ['bass', 'big-beat', '90s'],
    level: 2,
    blurb:
      'A sawtooth squared off by the preamp before it reaches the filter, so the sweep sounds like a wah pedal on a fuzz box.',
    how: 'This is the other way round from putting a distortion after the filter. Two cables send VCO 1’s sawtooth into the preamp and bring the clipped result back to VCO 1’s own filter input, replacing the pulse that was wired there. Clipping a sawtooth adds harmonics above everything it already had, so the filter then has far more to work with and its sweep is much more obvious than it would be on a clean oscillator.',
    bpm: 110,
    riff: [
      [0, 38, 0.45],
      [0.75, 38, 0.2],
      [1.5, 45, 0.45],
      [2.25, 43, 0.2],
      [2.5, 38, 0.45],
      [3.5, 41, 0.45],
    ],
    steps: [
      {
        title: 'Patch the sawtooth through the preamp',
        module: 'patch',
        why: 'Two cables put the preamp before the filter, so the filter will sweep a distorted wave. Cable VCO 1 SAW → PREAMP INPUT: VCO (voltage-controlled oscillator) 1’s sawtooth goes to the preamp, built to raise quiet outside signals to synth level. Cable PREAMP OUTPUT → VCF AUDIO (VCO 1): the preamp output replaces VCO 1’s pulse at its VCF (voltage-controlled filter) input.',
        set: {
          'vco1.freq': 4.57,
          'vcf.vco1': 7,
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.vco1': 'normal pitch; the slider now sets the level of the preamp signal.',
          'vcf.vco3': 'kept out.',
        },
        cables: [
          ['j.vco1saw', 'j.preIn'],
          ['j.preOut', 'j.vcfVco1'],
        ],
        listen: 'a buzzy sawtooth in place of the hollow pulse.',
      },
      {
        title: 'Square it off',
        module: 'util',
        why: 'More preamp gain than it can handle flattens the tops and bottoms of the wave.',
        set: {
          'pre.range': 'x100',
          'pre.gain': 8,
        },
        notes: {
          'pre.range': 'past the preamp’s headroom.',
          'pre.gain':
            'how square the wave becomes. It is no longer a sawtooth and not quite a square, with a lot of new harmonics. At the bottom of the range it is an ordinary sawtooth again.',
        },
        listen: 'a fuzzier, louder, more aggressive tone. Pull GAIN down to hear it clean up.',
      },
      {
        title: 'A wide filter sweep',
        module: 'filter',
        why: 'A wide filter sweep. With so many harmonics, a big envelope throw sounds like a wah pedal on a fuzz box. CUTOFF 4.8 (280 Hz): where the sweep starts. Lower means more of it is audible.',
        set: {
          'vcf.mode': '4072',
          'vcf.freq': 4.78,
          'vcf.res': 6,
          'vcf.adsr': 6.5,
          'vcf.kbd': 4,
        },
        notes: {
          'vcf.mode': 'the grittier filter circuit.',
          'vcf.res': 'a strong vocal peak.',
          'vcf.adsr':
            'the ADSR (attack, decay, sustain, release envelope) throws the cutoff open. The size of the wah, the main control of the sound.',
          'vcf.kbd': 'some key tracking.',
        },
        listen: 'a “wah” on each note.',
      },
      {
        title: 'Slow enough to hear',
        module: 'env',
        why: 'A longer decay than a funk bass would use, so the sweep has time to travel.',
        set: {
          'adsr.a': 0,
          'adsr.d': 5.6,
          'adsr.s': 2,
          'adsr.r': 3.5,
          'vca.vcf': 8,
          'out.phones': 7.5,
        },
        notes: {
          'adsr.a': 'instant.',
          'adsr.d': 'fast is a quack; slow is a sweep.',
          'adsr.r':
            'held notes settle dark and quieter, and stop cleanly. The ADSR also opens the VCA (voltage-controlled amplifier).',
          'vca.vcf':
            'the output level. Clipping makes everything louder, so it comes down from 10.',
          'out.phones': 'a touch above the default headphone level.',
        },
        listen: 'the wah travelling through each note. Sweep DECAY to hear it quack or sweep.',
      },
      {
        title: 'Some room',
        module: 'fx',
        why: 'A little spring puts the bass in a space rather than on top of the speaker.',
        set: {
          'rev.left': 2,
          'rev.right': 2,
        },
        notes: {
          'rev.right': 'a small amount of spring.',
        },
        listen: 'a short tail after each note.',
      },
    ],
    context: {
      'pre.gain':
        'How square the wave becomes. At the bottom of the range it is an ordinary sawtooth again.',
      'vcf.adsr': 'The size of the wah. This is the main control of the sound.',
      'adsr.d': 'How long the wah takes. Fast is a quack; slow is a sweep.',
      'vcf.freq': 'Where the sweep starts. Lower means more of it is audible.',
      'vca.vcf':
        'Output level. Clipping makes everything louder, so this usually needs bringing down.',
    },
    tweaks: [
      {
        id: 'pre.gain',
        try: 'Lower to 2',
        hear: 'The fuzz backs off and the sweep gets much less dramatic.',
      },
      {
        id: 'pre.range',
        try: 'Switch to x1000',
        hear: 'A hard square whatever the oscillator does: buzzier, flatter, more aggressive.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 8',
        hear: 'The wah starts to whistle at the top of its travel.',
      },
      {
        id: 'adsr.d',
        try: 'Lower to 4',
        hear: 'A short quack instead of a slow sweep.',
      },
    ],
  },
  {
    id: 'wakeman-prog-pedal',
    name: 'Prog Pedal Bass',
    ref: 'A heavy, dead-steady bass note held under the chords, like the Moog Taurus pedals of 1970s prog',
    artist: '1970s prog rock',
    tags: ['bass', 'prog', '70s'],
    level: 1,
    blurb: 'A big, round, sustained bass note that holds under a chord without getting in its way.',
    how: 'A pedal note has to be heavy and completely steady: any movement in it fights whatever is playing above. So there is no envelope on the filter at all, almost no resonance, and a high sustain. The weight comes from two oscillators an octave apart, and the 4012 filter takes the buzz off the top without thinning it. A gentle attack and a long release stop the notes sounding switched on and off.',
    bpm: 84,
    riff: [
      [0, 43, 3.8],
      [4, 48, 1.9],
      [6, 46, 1.9],
    ],
    steps: [
      {
        title: 'An octave apart, low',
        module: 'osc',
        why: 'Two oscillators an octave apart sound like one large instrument. VCO 1 at 262 Hz, 50% pulse, level 8.',
        set: {
          'vco1.freq': 4.57,
          'vco1.pw': 50,
          'vcf.vco1': 8,
          'vco3.freq': 3.75,
          'vcf.vco3': 7,
          'vcf.vco2': 0,
        },
        notes: {
          'vcf.vco1':
            'a hollow square from VCO (voltage-controlled oscillator) 1 carries the note into the VCF (voltage-controlled filter).',
          'vcf.vco3':
            'VCO 3’s sawtooth an octave below gives the floor. On small speakers you will not hear it, only notice it missing.',
          'vcf.vco2': 'kept out.',
        },
        listen: 'a deep, full note. Mute VCO 3 and it thins out.',
      },
      {
        title: 'Take the top off',
        module: 'filter',
        why: 'The filter takes the buzz off the top, with no resonance and no envelope, so nothing changes while the note is held. CUTOFF 5.9 (700 Hz): dull, so the bass stays out of the way of the chords.',
        set: {
          'vcf.mode': '4012',
          'vcf.freq': 5.85,
          'vcf.res': 0.5,
          'vcf.adsr': 0,
          'vcf.kbd': 5,
        },
        notes: {
          'vcf.mode': 'the cleaner circuit, which does not thin the tone.',
          'vcf.res': 'almost none.',
          'vcf.adsr':
            'at 0 the tone is completely still. Any amount starts to draw attention to the bass.',
          'vcf.kbd': 'half key tracking.',
        },
        listen: 'a round, steady tone.',
      },
      {
        title: 'Fade in, hold, fade out',
        module: 'env',
        why: 'Fade in, hold, fade out, so the notes do not sound switched on and off. RELEASE 390 ms: the note disappears under whatever follows.',
        set: {
          'adsr.a': 3,
          'adsr.d': 6,
          'adsr.s': 10,
          'adsr.r': 5.5,
        },
        notes: {
          'adsr.a':
            'the note arrives rather than starts. Too fast and it thumps; too slow and it is late.',
          'adsr.s':
            'full sustain makes it a pedal rather than a bass line. The ADSR (attack, decay, sustain, release envelope) opens the VCA (voltage-controlled amplifier).',
        },
        listen: 'smooth note starts and ends. Hold a note under a chord.',
      },
      {
        title: 'A hall around it',
        module: 'fx',
        why: 'Reverb pushes the note back behind the arrangement, where a pedal belongs.',
        set: {
          'rev.left': 3,
          'rev.right': 3,
          'porta.on': true,
          'porta.amount': 1.5,
          'out.phones': 5.5,
        },
        notes: {
          'rev.right': 'a moderate amount of spring.',
          'porta.amount': 'a short slide between notes.',
          'out.phones': 'headphone level down a little from 7.',
        },
        listen: 'a small slide when moving between notes, and a tail behind each.',
      },
    ],
    context: {
      'vcf.adsr':
        'At 0 the tone is completely still. Any amount here starts to draw attention to the bass.',
      'adsr.a': 'How gently the note arrives. Too fast and it thumps; too slow and it is late.',
      'adsr.s': 'Full sustain is what makes it a pedal rather than a bass line.',
      'vcf.vco3':
        'The floor of the sound. On small speakers you will not hear it, only notice it missing.',
      'vcf.freq':
        'How much buzz is left on top. Keep it dull so it stays out of the way of the chords.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Raise to 8',
        hear: 'The buzz comes back and the pedal starts competing with everything above it.',
      },
      {
        id: 'adsr.r',
        try: 'Raise to 8',
        hear: 'Notes overlap into each other — good under a slow chord change, muddy under a fast one.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 5',
        hear: 'A hump at the cutoff gives the note a character it probably should not have here.',
      },
      {
        id: 'vco1.pw',
        try: 'Move to 30',
        hear: 'Thinner and reedier; the pedal turns into a bass line.',
      },
    ],
  },
  {
    id: 'fla-industrial-bass',
    name: 'FM Growl Bass',
    ref: 'Industrial EBM bass with a metallic FM growl in the oscillator itself, as Front Line Assembly use it',
    artist: 'Front Line Assembly',
    tags: ['bass', 'industrial', '90s'],
    level: 2,
    blurb:
      'A bass with a hard metallic growl built into the oscillator itself, before the filter ever sees it.',
    how: 'VCO 1 is wired to VCO 2’s pitch through the VCO 1 (FM) slider, and at audio rate that is frequency modulation: VCO 2 grows a thicket of new overtones that are not whole-number harmonics, which the ear reads as metal. Here VCO 2 is the voice and VCO 1 is only there to shake it, an octave below, which keeps the result rough rather than bell-like. The filter then shapes that growl as it would any other tone.',
    bpm: 124,
    riff: [
      [0, 36, 0.28],
      [0.5, 36, 0.28],
      [1, 36, 0.28],
      [1.5, 43, 0.28],
      [2, 36, 0.28],
      [2.5, 36, 0.28],
      [3, 41, 0.28],
      [3.5, 39, 0.28],
    ],
    steps: [
      {
        title: 'VCO 2 becomes the voice',
        module: 'osc',
        why: 'VCO 2 becomes the voice. VCO 1 keeps running, since it will do the modulating, but it is not heard directly.',
        set: {
          'vcf.vco1': 0,
          'vco2.freq': 4.57,
          'vco2.pw': 45,
          'vcf.vco2': 8,
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.vco1':
            'VCO (voltage-controlled oscillator) 1 out of the VCF (voltage-controlled filter).',
          'vco2.pw': 'a near-square on the normal setting.',
          'vcf.vco3': 'only VCO 2 into the filter.',
        },
        listen: 'a plain square tone.',
      },
      {
        title: 'VCO 1 an octave below',
        module: 'osc',
        why: 'VCO 1 goes an octave below VCO 2. A simple octave keeps the new overtones roughly in tune with the note.',
        set: {
          'vco1.freq': 3.75,
        },
        notes: {
          'vco1.freq':
            'octaves and fifths stay musical; move it off the octave and the growl turns into a clang.',
        },
        listen: 'no change yet. VCO 1 is not heard until it is modulating.',
      },
      {
        title: 'Shake it',
        module: 'mod',
        why: 'Audio-rate FM gives the growl: VCO 1 shakes VCO 2’s pitch so fast that it grows new, rough overtones. VCO 1 (FM) 3.5 under VCO 2.',
        set: {
          'vco2.fmVco1': 3.5,
        },
        notes: {
          'vco2.fmVco1':
            'FM is frequency modulation. VCO 1’s pulse is pre-wired to VCO 2’s pitch; this slider sets how hard. Around 3.5 it sounds like a distorted bass; past 6 it stops sounding like a note.',
        },
        listen:
          'sweep the slider from 0 to 3.5 and hear the tone turn rough and metallic. Small moves change it a lot.',
      },
      {
        title: 'Dark filter, a little grit',
        module: 'filter',
        why: 'The filter keeps the harsh growl in check, and a little noise makes it sound mechanical. CUTOFF 5.5 (500 Hz), RESONANCE 4.5.',
        set: {
          'vcf.mode': '4072',
          'vcf.freq': 5.46,
          'vcf.res': 4.5,
          'vcf.adsr': 4,
          'vcf.kbd': 5,
          'vcf.noise': 1.5,
        },
        notes: {
          'vcf.mode': 'the grittier circuit.',
          'vcf.res': 'fairly dark with some bite. Raise the cutoff for a harsher line.',
          'vcf.adsr':
            'the ADSR (attack, decay, sustain, release envelope) opens the cutoff on each note.',
          'vcf.kbd': 'half key tracking.',
          'vcf.noise': 'a whisper of grit under the note.',
        },
        listen: 'a darker, growling bass with a filter bloom.',
      },
      {
        title: 'Machine-tight notes',
        module: 'env',
        why: 'Machine-tight notes: no sustain and a fast decay. RELEASE 59 ms: a clean stop.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4,
          'adsr.s': 0,
          'adsr.r': 3,
          'kbd.trig': 'mult',
        },
        notes: {
          'adsr.d':
            'each note is a short hit. The ADSR also opens the VCA (voltage-controlled amplifier).',
          'kbd.trig': 'every key restarts the envelope, even when notes overlap.',
        },
        listen: 'fast repeated notes each with their own attack.',
      },
    ],
    context: {
      'vco2.fmVco1': 'The amount of growl. This is the main control; small moves change it a lot.',
      'vco1.freq':
        'The ratio between the two oscillators. Octaves and fifths stay musical; anything else turns metallic.',
      'vcf.freq': 'How much of the growl gets out. Raise it for a harsher, more aggressive line.',
      'vcf.noise': 'A little grit under the note, which helps it sound mechanical.',
      'adsr.d': 'The length of each hit.',
    },
    tweaks: [
      {
        id: 'vco2.fmVco1',
        try: 'Raise to 7',
        hear: 'The pitch disappears into noise — useful as a hit, useless as a bass line.',
      },
      {
        id: 'vco1.freq',
        try: 'Move to 4.2',
        hear: 'The growl goes out of tune with the note and turns clangy.',
      },
      {
        id: 'vco1.range',
        try: 'Switch VCO 1 to LF',
        hear: 'The FM slows down into a wobble instead of a growl.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 7.5',
        hear: 'A squelch on top of the growl.',
      },
    ],
  },
  {
    id: 'electro-detune-bass',
    name: 'Unstable Electro Bass',
    ref: 'A solid electro bass drifting a few cents out of tune, like early-1980s hardware not yet warmed up',
    artist: 'Early electro',
    tags: ['bass', 'electro', '80s'],
    level: 1,
    blurb:
      'A solid electro bass that drifts very slightly out of tune, as if the machine were not quite warmed up.',
    how: 'The noise generator has a LOW FREQ setting at the bottom of its COLOR slider, where it stops being a hiss and becomes a slow, random wandering voltage. It is already wired to VCO 3’s pitch, so a small amount there makes the sawtooth drift a few cents either side of the note while the pulse above it stays put. The two never settle against each other, and the bass sounds like old hardware rather than a plug-in.',
    bpm: 112,
    riff: [
      [0, 38, 0.4],
      [0.75, 38, 0.2],
      [1, 50, 0.4],
      [1.75, 38, 0.2],
      [2, 38, 0.4],
      [2.75, 45, 0.2],
      [3, 43, 0.2],
      [3.5, 41, 0.45],
    ],
    steps: [
      {
        title: 'Pulse and sawtooth together',
        module: 'osc',
        why: 'A pulse and a sawtooth on the same pitch: body from one, buzz from the other. VCO 1 at 262 Hz, 45% pulse, level 7.',
        set: {
          'vco1.freq': 4.57,
          'vco1.pw': 45,
          'vcf.vco1': 7,
          'vco3.freq': 4.57,
          'vcf.vco3': 6,
          'vcf.vco2': 0,
          'out.phones': 8,
        },
        notes: {
          'vcf.vco1':
            'VCO (voltage-controlled oscillator) 1’s pulse gives the body in the VCF (voltage-controlled filter).',
          'vcf.vco3': 'VCO 3’s sawtooth adds buzz at the same pitch.',
          'vcf.vco2': 'kept out.',
          'out.phones': 'a touch above the default headphone level.',
        },
        listen: 'a single, solid, buzzy note.',
      },
      {
        title: 'Turn the noise down to LOW FREQ',
        module: 'mod',
        why: 'At LOW FREQ the noise generator stops hissing and becomes a slow random wandering voltage.',
        set: {
          'noise.color': 0,
          'noise.level': 10,
          'vcf.noise': 0,
        },
        notes: {
          'noise.color':
            'the bottom of the slider. How fast the drift will be; at the top it is a hiss and the drift turns into a buzz.',
          'noise.level': 'full noise output.',
          'vcf.noise': 'kept out of the audio. This is a control voltage, not a sound.',
        },
        listen: 'no change yet.',
      },
      {
        title: 'Let it drift VCO 3',
        module: 'osc',
        why: 'The noise drifts VCO 3 a few cents either side of the note while VCO 1 stays put. The two never settle. NOISE GEN (FM) 1.4 under VCO 3.',
        set: {
          'vco3.fmNoise': 1.4,
        },
        notes: {
          'vco3.fmNoise':
            'pre-wired from the noise to VCO 3’s pitch; FM is frequency modulation. A small amount is a drift; more is a wobble; above about 3 it sounds broken.',
        },
        listen: 'hold a note and hear a slow, uneven beating as VCO 3 wanders against VCO 1.',
      },
      {
        title: 'Filter and envelope',
        module: 'filter',
        why: 'A medium cutoff and a moderate envelope. The drift is subtle, so nothing else should be fighting for attention. CUTOFF 5.3 (450 Hz), RESONANCE 4.5.',
        set: {
          'vcf.mode': '4012',
          'vcf.freq': 5.33,
          'vcf.res': 4.5,
          'vcf.adsr': 4.5,
          'vcf.kbd': 5,
          'adsr.a': 0,
          'adsr.d': 4.4,
          'adsr.s': 2.5,
          'adsr.r': 3,
        },
        notes: {
          'vcf.mode': 'the cleaner circuit.',
          'vcf.res': 'fairly dark with a little edge.',
          'vcf.adsr':
            'the ADSR (attack, decay, sustain, release envelope) opens the filter on each note; half key tracking.',
          'adsr.r':
            'a punchy start that settles quieter. The ADSR also opens the VCA (voltage-controlled amplifier).',
        },
        listen: 'tight notes, each tuned slightly differently.',
      },
    ],
    context: {
      'vco3.fmNoise':
        'The amount of drift. Above about 3 it stops sounding like old hardware and starts sounding broken.',
      'noise.color':
        'How fast the drift is. At the top of the slider it is a hiss and the drift turns into a buzz.',
      'vcf.vco3': 'How much of the drifting oscillator you hear against the steady one.',
      'vcf.adsr': 'The usual filter throw on each note.',
      'vcf.res': 'A little edge; the patch does not need much.',
    },
    tweaks: [
      {
        id: 'vco3.fmNoise',
        try: 'Raise to 4',
        hear: 'A proper wobble: the bass sounds seasick rather than vintage.',
      },
      {
        id: 'noise.color',
        try: 'Raise to 8',
        hear: 'Fast noise on the pitch: the sawtooth turns rough and gritty.',
      },
      {
        id: 'vco3.freq',
        try: 'Lower to 3.76',
        hear: 'The drift moves to a sub-octave, which is less noticeable and more useful.',
      },
      {
        id: 'vcf.freq',
        try: 'Raise to 6',
        hear: 'Brighter and buzzier — the drift becomes much more obvious.',
      },
    ],
  },
  {
    id: 'switched-octave-bass',
    name: 'Switched Octave Bass',
    ref: 'A bass that jumps an octave up and back on its own, a two-step trick from 1970s modulars',
    artist: 'Classic technique',
    tags: ['seq', 'electronic', '70s'],
    level: 3,
    blurb: 'Hold one key and the bass jumps an octave up, an octave down, and back, on its own.',
    how: 'The electronic switch passes terminal A to C for half of each sample-and-hold clock cycle and terminal B for the other half. Feed A a steady positive voltage and B a steady negative one and terminal C becomes a square wave flipping between them — a two-step sequencer with no sequencer. The two inverters make those voltages: Inverter 1 turns its −10 V input into a positive one, Inverter 2 turns its +10 V input into a negative one. C goes to VCO 1’s pitch, and the slider there sets how far apart the two steps are.',
    bpm: 96,
    riff: [
      [0, 48, 3.8],
      [4, 53, 3.8],
    ],
    steps: [
      {
        title: 'One pulse, held',
        module: 'osc',
        why: 'A simple, held tone. The pitch is going to do all the moving. RELEASE 130 ms: a short tail.',
        set: {
          'vco1.freq': 4.57,
          'vco1.pw': 45,
          'vcf.vco1': 8,
          'vcf.vco3': 0,
          'adsr.a': 0.5,
          'adsr.d': 5,
          'adsr.s': 9,
          'adsr.r': 4,
        },
        notes: {
          'vco1.pw': 'a near-square from VCO (voltage-controlled oscillator) 1.',
          'vcf.vco3': 'only VCO 1 into the VCF (voltage-controlled filter).',
          'adsr.s':
            'the ADSR (attack, decay, sustain, release envelope) keeps the note on, nearly at full.',
        },
        listen: 'a steady, plain note.',
      },
      {
        title: 'Two steady voltages from the inverters',
        module: 'util',
        why: 'The two inverters make two steady voltages, one positive and one negative.',
        set: {
          'vp.minus10': 10,
          'vp.plus10': 10,
        },
        notes: {
          'vp.minus10':
            'Inverter 1 turns its fixed −10 V input upside down, so its output is positive. This sets the height of the upper step.',
          'vp.plus10':
            'Inverter 2 turns +10 V into a negative output, the depth of the lower step. Set the two unequally for a pattern that is not symmetrical.',
        },
        listen: 'nothing yet. Neither voltage is patched anywhere.',
      },
      {
        title: 'Into the switch, and out to the pitch',
        module: 'patch',
        why: 'Three cables turn the electronic switch into a two-step sequencer. Cable INVERTER 1 OUT → ELEC SWITCH A: the positive voltage to A. Cable INVERTER 2 OUT → ELEC SWITCH B: the negative voltage to B. Cable ELEC SWITCH C → VCO 1 FM (S/H OUT): C flips between A and B at the sample-and-hold clock rate, and replaces the sample-and-hold at VCO 1’s pitch input.',
        set: {},
        cables: [
          ['j.inv1', 'j.eswA'],
          ['j.inv2', 'j.eswB'],
          ['j.eswC', 'j.vco1Sh'],
        ],
        listen: 'no change yet. VCO 1’s S/H OUT slider is at 0.',
      },
      {
        title: 'Set the interval and the speed',
        module: 'mod',
        why: 'Raise the depth and the note jumps between two octaves on its own. S/H OUT (FM) 7 under VCO 1.',
        set: {
          'vco1.fmSh': 7,
          'sh.rate': 4.2,
        },
        notes: {
          'vco1.fmSh':
            'the size of the jump, roughly an octave above and below the held key. Small changes move it by several semitones.',
          'sh.rate':
            'the S&H (sample-and-hold) clock flips the switch twice per cycle, so the pattern runs at twice this rate.',
        },
        listen: 'hold one key and hear it hop up and down. Nudge S/H OUT and the interval changes.',
      },
      {
        title: 'Filter and space',
        module: 'filter',
        why: 'Full key tracking keeps both octaves equally bright, and resonance gives each jump an edge. CUTOFF 5.9 (700 Hz), RESONANCE 5.',
        set: {
          'vcf.freq': 5.85,
          'vcf.res': 5,
          'vcf.kbd': 10,
          'vcf.adsr': 3,
          'rev.left': 2.5,
          'rev.right': 2.5,
        },
        notes: {
          'vcf.res': 'dark with a clear peak.',
          'vcf.kbd': 'full tracking, so the lower octave is not muffled next to the upper one.',
          'vcf.adsr': 'a small filter bloom on each key press.',
          'rev.right': 'a little spring.',
        },
        listen: 'a sharper edge on each jump. Pull RESONANCE down to hear the steps go plain.',
      },
    ],
    context: {
      'vco1.fmSh':
        'The size of the jump, and the only place it is set. Small changes move it by several semitones.',
      'sh.rate':
        'How fast the switch flips. It flips twice per clock cycle, so the pattern runs at twice this rate.',
      'vp.minus10': 'The height of the upper step.',
      'vp.plus10':
        'The depth of the lower step. Set the two sliders unequally for a pattern that is not symmetrical.',
      'vcf.kbd': 'Full tracking stops the lower octave sounding muffled next to the upper one.',
    },
    tweaks: [
      {
        id: 'vp.plus10',
        try: 'Lower to 5',
        hear: 'The lower step comes up towards the played note, so the pattern is no longer symmetrical.',
      },
      {
        id: 'sh.rate',
        try: 'Raise to 7',
        hear: 'Fast enough that the two octaves start to blur into one warbling tone.',
      },
      {
        id: 'vco1.fmSh',
        try: 'Lower to 5',
        hear: 'A narrower jump, around a fifth each way.',
      },
      {
        id: 'kbd.repeat',
        try: 'Set REPEAT to KYBD with SUS LEVEL at 0',
        hear: 'Each step becomes its own plucked note instead of one held tone.',
      },
    ],
  },
  {
    id: 'gleeson-space-lead',
    name: 'Drifting Space Lead',
    ref: 'Patrick Gleeson’s ARP on Herbie Hancock’s Crossings and Sextant: a wide lead that slides and slowly brightens',
    artist: 'Patrick Gleeson',
    tags: ['lead', 'jazz', '70s'],
    level: 3,
    blurb: 'A wide, slow lead that slides between notes while the filter drifts up behind it.',
    how: 'Two cables take the keyboard voltage through the lag processor and into the filter’s KYBD CV input. Key tracking then arrives late: the note changes at once but the brightness takes a moment to catch up, so every interval sounds like a slide within a slide. The ring modulator sits under it at a low level, straight into the VCA, adding a metallic shimmer the filter never touches.',
    bpm: 63,
    riff: [
      [0, 60, 1.8],
      [2, 67, 1.8],
      [4, 65, 0.9],
      [5, 63, 0.9],
      [6, 58, 1.8],
    ],
    steps: [
      {
        title: 'A pulse with a sawtooth under it',
        module: 'osc',
        why: 'Two oscillators make the raw tone: VCO 1’s pulse carries the note and VCO 3’s sawtooth, an octave lower, gives it body. VCO means voltage-controlled oscillator, the part that makes the pitched sound. Nothing in this patch moves fast, so the tone has to be interesting on its own.',
        set: {
          'vco1.pw': 45,
          'vcf.vco1': 7,
          'vco3.freq': 3.75,
          'vcf.vco3': 5,
        },
        notes: {
          'vco1.pw':
            'just off a perfect square. Still hollow, with a slightly reedier edge; lower values get thinner and more nasal.',
          'vcf.vco1':
            'VCO 1’s level into the VCF (voltage-controlled filter), down from 8 to leave room for the sawtooth.',
          'vco3.freq':
            'an octave below VCO 1. The 2600 has no octave switch, so this one slider sets the pitch.',
          'vcf.vco3':
            'VCO 3 reaches the filter as a sawtooth, buzzier than the pulse. At 5 it sits under VCO 1.',
        },
        listen:
          'hold a note and move VCO 3 (VCF AUDIO) between 0 and 5. The note gains weight and a low buzz without changing pitch.',
      },
      {
        title: 'A soft filter with a slow bloom',
        module: 'filter',
        why: 'The filter decides how bright the tone is. On the 2600 it is a 24 dB low-pass: it keeps what is below the cutoff and cuts what is above. This step darkens it and gives the envelope a job.',
        set: {
          'vcf.mode': '4072',
          'vcf.freq': 6.15,
          'vcf.res': 4.5,
          'vcf.adsr': 4,
        },
        notes: {
          'vcf.mode':
            'the later of ARP’s two filter circuits. In this app it is driven a little harder, so it sounds thicker than the 4012.',
          'vcf.freq':
            'down from 2.6 kHz. The buzz softens and the tone goes rounder; higher opens it back up.',
          'vcf.res':
            'a boost at the cutoff point. At this middling setting the filter gets a vocal edge without whistling.',
          'vcf.adsr':
            'how far the ADSR (attack, decay, sustain, release) envelope lifts the cutoff on each note. More gives a brighter bloom; 0 leaves the filter still.',
        },
        listen:
          'each note now opens a little brighter, then settles as the envelope falls to its sustain level.',
      },
      {
        title: 'Slow in, slow out',
        module: 'env',
        why: 'The ADSR is pre-wired to both the filter and the VCA (voltage-controlled amplifier, which sets the volume), so these four sliders shape loudness and brightness together. Everything here is slow, so notes overlap and the glide added later has something to join.',
        set: {
          'adsr.a': 6,
          'adsr.d': 6.5,
          'adsr.s': 7.5,
          'adsr.r': 6,
        },
        notes: {
          'adsr.r':
            'notes fade in over a quarter of a second. Short attacks make the filter lag later on sound like a mistake; long ones make it sound intended.',
          'adsr.d': 'a slow fall from the peak, so the filter bloom lasts most of a second.',
          'adsr.s': 'held notes keep most of their level and brightness.',
          'adsr.a': 'notes hang for over half a second after you let go.',
        },
        listen:
          'play detached notes. Each one swells in rather than clicking on, and its tail is still sounding when the next begins.',
      },
      {
        title: 'Key tracking through the lag processor',
        module: 'patch',
        why: 'Two cables reroute the filter’s key tracking through the lag processor, ARP’s name for a slew limiter that slows down any voltage passing through it. The note changes at once, but the brightness takes a moment to catch up. Cable KYBD CV OUT → LAG IN (7): sends the keyboard pitch voltage (KYBD CV, keyboard control voltage) into the lag processor. Cable LAG OUT → VCF CONTROL (KYBD CV): the slowed voltage goes to the filter’s key-tracking input and replaces the direct connection.',
        set: {
          'vp.lag': 6,
          'vcf.kbd': 7,
        },
        notes: {
          'vp.lag':
            'how long the voltage takes to arrive. At 0 the filter tracks instantly, as it normally would; higher leaves the brightness trailing further behind.',
          'vcf.kbd':
            'how far the lagged voltage moves the cutoff. Turn it down and the drift disappears.',
        },
        cables: [
          ['j.kbdOut', 'j.vp7'],
          ['j.lagOut', 'j.vcfKbd'],
        ],
        listen:
          'jump an octave up. The pitch lands straight away and the tone brightens a moment later, like a slide within a slide.',
      },
      {
        title: 'Ring shimmer and a long glide',
        module: 'fx',
        why: 'The ring modulator multiplies VCO 1’s sawtooth by VCO 2’s sine and gives the sum and difference of the two pitches, which sounds metallic. Here it goes straight to the VCA, beside the filtered tone rather than through it. Portamento and spring reverb finish the lead.',
        set: {
          'vco2.freq': 5.58,
          'vca.ring': 3,
          'porta.on': true,
          'porta.amount': 3.5,
          'rev.left': 5,
          'rev.right': 5,
        },
        notes: {
          'vco2.freq':
            'VCO 2 is not in the filter mix, so it is heard only through the ring modulator. Its pitch sets the colour of the shimmer.',
          'vca.ring':
            'the ring modulator at a low level into the VCA. It skips the filter, so it stays bright while the rest is dark.',
          'porta.amount':
            'the pitch slides between notes. Set near the length of a note, the line never quite settles.',
          'rev.right': 'plenty of spring reverb. The app plays in mono, so the two add together.',
        },
        listen:
          'take RING MOD (VCA) to 0 and back. Without it the lead is smooth; with it a faint, clangy halo sits on top.',
      },
    ],
    context: {
      'vp.lag':
        'How long the filter takes to follow the keyboard. At 0 it tracks instantly, as it normally would; high settings leave the brightness trailing a whole note behind.',
      'vcf.kbd':
        'How far the lagged voltage moves the cutoff. Turn it down and the drift disappears.',
      'vca.ring':
        'The metallic shimmer. It skips the filter entirely, so it stays bright while the rest of the sound is dark.',
      'vco2.freq':
        'The pitch of the ring modulator’s second input, and so the colour of the shimmer.',
      'porta.amount':
        'How long the pitch takes to slide. Set it near the length of a note and the line never quite settles.',
      'adsr.a':
        'The fade-in on each note. Short attacks make the lag sound like a mistake; long ones make it sound intended.',
    },
    tweaks: [
      {
        id: 'vp.lag',
        try: 'Sweep from 0 to 9 while the line plays',
        hear: 'The filter goes from locked to the keyboard to arriving a beat late.',
      },
      {
        id: 'vca.ring',
        try: 'Raise to 6',
        hear: 'The metallic layer takes over and the sound turns from a lead into a bell.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 8',
        hear: 'The lagged tracking becomes a slow, vocal swoop into every note.',
      },
      {
        id: 'porta.on',
        try: 'Switch off',
        hear: 'The pitch jumps while the filter still slides — the two halves of the sound come apart.',
      },
    ],
  },
  {
    id: 'hancock-funk-solo',
    name: 'Funk Solo Lead',
    ref: 'A nasal, resonant solo voice that quacks on every note, close to Herbie Hancock’s Head Hunters synth',
    artist: 'Herbie Hancock',
    tags: ['lead', 'funk', '70s'],
    level: 2,
    blurb: 'A nasal, resonant solo voice with a quack on the front of every note.',
    how: 'The whole sound is in the pulse width and the filter. A narrow pulse on VCO 1 is thin and reedy to start with; a second, wider pulse slightly detuned fills it out. The filter sits low with enough resonance to talk, and the ADSR throws it open on each note, so a fast line reads as a series of quacks rather than a smooth tone.',
    bpm: 104,
    riff: [
      [0, 63, 0.45],
      [0.5, 65, 0.45],
      [1, 70, 0.9],
      [2, 68, 0.45],
      [2.5, 65, 0.45],
      [3, 63, 0.9],
      [4.5, 61, 0.45],
      [5, 63, 1.4],
    ],
    steps: [
      {
        title: 'A narrow pulse and a wide one',
        module: 'osc',
        why: 'Two pulse waves make the tone: a narrow one for reedy bite and a wider one to fill it out. VCO means voltage-controlled oscillator, the part that makes the pitched sound; both reach the filter as pulses.',
        set: {
          'vco1.pw': 28,
          'vcf.vco1': 7,
          'vco2.pw': 45,
          'vco2.fine': 0.15,
          'vcf.vco2': 6,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.pw':
            'thin and reedy. Near 50% it turns hollow and clarinet-like; below 20% thin and buzzy.',
          'vcf.vco1': 'its level into the VCF (voltage-controlled filter).',
          'vco2.pw': 'close to a square, fuller and rounder than VCO 1.',
          'vco2.fine':
            'a tenth of a semitone, so the two pulses beat slowly. Keep it small or the solo sounds out of tune.',
          'vcf.vco2': 'brings VCO 2 into the filter, up from 0, a little under VCO 1.',
        },
        listen:
          'hold a note and pull VCO 2 (VCF AUDIO) to 0. The tone goes thin and static; bring it back and it thickens and moves.',
      },
      {
        title: 'Low and resonant',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass: it keeps the lows and cuts the highs above the cutoff. Here it rests low and resonant, so the envelope in the next step has a long way to travel and something to talk with.',
        set: {
          'vcf.mode': '4072',
          'vcf.freq': 5.85,
          'vcf.res': 6,
          'vcf.kbd': 8,
        },
        notes: {
          'vcf.mode':
            'the later ARP circuit, driven a little harder in this app, so it adds grit as the level climbs.',
          'vcf.freq': 'well below the top of the pulses, so the resting tone is muffled.',
          'vcf.res':
            'a boost at the cutoff that makes the filter nasal and vocal. Past 8 it starts to whistle.',
          'vcf.kbd':
            'key tracking from the keyboard control voltage (KYBD CV). The cutoff follows your playing closely, so high notes are not duller than low ones.',
        },
        listen:
          'a boxy, nasal tone. Sweep INITIAL FILTER FREQUENCY on a held note to hear the resonant peak move through the harmonics.',
      },
      {
        title: 'A quack on every note',
        module: 'env',
        why: 'The ADSR (attack, decay, sustain, release) envelope now opens the filter on every note and lets it fall back. That fast open-and-close is the quack. The ADSR is also pre-wired to the VCA (voltage-controlled amplifier), so these times shape the volume too.',
        set: {
          'vcf.adsr': 5.5,
          'adsr.a': 0.5,
          'adsr.d': 5,
          'adsr.s': 6,
          'adsr.r': 3.5,
        },
        notes: {
          'vcf.adsr':
            'how far the envelope lifts the cutoff. More is a bigger quack; less, a softer one.',
          'adsr.a': 'instant, so the quack lands on the beat.',
          'adsr.d':
            'how fast the filter closes again. Longer and the notes bloom instead of barking.',
          'adsr.s': 'where the filter settles while you hold the note.',
          'adsr.r': 'a short tail, so fast lines stay separate.',
        },
        listen:
          'a “wow” at the front of every note. Play a fast run and move DECAY TIME to hear the quacks tighten and stretch.',
      },
      {
        title: 'A little slide and a little room',
        module: 'glide',
        why: 'Short portamento joins fast notes without smearing them, and a little spring reverb puts the solo in a room.',
        set: {
          'porta.on': true,
          'porta.amount': 1.2,
          'rev.left': 2,
          'rev.right': 2,
        },
        notes: {
          'porta.on': 'the pitch slides from one note to the next instead of jumping.',
          'porta.amount':
            'a very short glide. It joins notes without blurring them; too much and fast runs turn to mush.',
          'rev.right':
            'a small amount of spring reverb. The app plays in mono, so the two sliders add together.',
        },
        listen:
          'play a quick run with portamento off, then on. With it on, the notes join up and the line sounds slurred and vocal rather than stepped.',
      },
    ],
    context: {
      'vco1.pw':
        'The reediness. Near 50% the sound turns hollow and clarinet-like; below 20% it gets thin and buzzy.',
      'vcf.adsr': 'The size of the quack on each note.',
      'vcf.res': 'How vocal the quack is. Past 8 it starts to whistle.',
      'adsr.d': 'The length of the quack. Longer and the notes bloom instead of barking.',
      'vco2.fine':
        'The slow beat between the two pulses. Keep it small or the solo sounds out of tune.',
      'porta.amount': 'Short slides between notes. Too much and fast runs turn to mush.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Raise to 7',
        hear: 'The quack disappears and a bright, open lead is left.',
      },
      {
        id: 'vco1.pw',
        try: 'Move to 50',
        hear: 'Hollow and woody rather than nasal — a different instrument on the same patch.',
      },
      {
        id: 'vcf.res',
        try: 'Push to 8.5',
        hear: 'Every note squeals as the filter opens.',
      },
      {
        id: 'vcf.mode',
        try: 'Switch to 4012',
        hear: 'Cleaner and politer; the grit at the top of each quack goes.',
      },
    ],
  },
  {
    id: 'jarre-oxygene-whistle',
    name: 'Whistling Lead',
    ref: 'A high, pure whistle from a ringing filter, the singing synth lines of Jarre’s Oxygène',
    artist: 'Jean-Michel Jarre',
    tags: ['lead', 'electronic', '70s'],
    level: 1,
    blurb: 'A pure, high whistle with a gentle vibrato, swimming in spring reverb.',
    how: 'High resonance and a cutoff just above the note leave almost nothing of the oscillator except the filter’s own ringing at the cutoff frequency. Full key tracking keeps that ringing in tune as you play up the keyboard, so the whistle stays the same colour in every register. The LFO adds a gentle vibrato and the spring reverb does the rest.',
    bpm: 92,
    riff: [
      [0, 79, 0.9],
      [1, 76, 0.9],
      [2, 72, 1.8],
      [4, 74, 0.9],
      [5, 76, 0.9],
      [6, 72, 1.8],
    ],
    steps: [
      {
        title: 'One oscillator, up an octave',
        module: 'osc',
        why: 'VCO 1 (voltage-controlled oscillator 1) is the only sound source. It is there to give the filter something to ring on, so one oscillator is enough, set an octave up to put the whistle in the right register.',
        set: {
          'vco1.freq': 5.38,
          'vco1.pw': 50,
          'vcf.vco1': 6,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.freq':
            'an octave above middle C. The 2600 has no octave switch; this slider sets the pitch of middle C.',
          'vco1.pw': 'a square wave, hollow and even, with only odd harmonics.',
          'vcf.vco1':
            'down from 8, a little lower into the filter so the resonance in the next step can take over.',
        },
        listen: 'a plain, bright square an octave up. For now it sounds like a basic organ tone.',
      },
      {
        title: 'Resonance near the top',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a 24 dB low-pass. Pushed to high resonance it rings at its own cutoff, and that ringing is the whistle. The oscillator is reduced to a hint underneath.',
        set: {
          'vcf.freq': 6.66,
          'vcf.res': 8.5,
          'vcf.kbd': 10,
          'vcf.adsr': 2,
        },
        notes: {
          'vcf.freq':
            'just above the note. Move it and the tone changes from flute to bottle to kettle.',
          'vcf.res':
            'this is the whistle. Below about 7 you hear the oscillator instead of the filter.',
          'vcf.kbd':
            'full key tracking from the keyboard control voltage. The cutoff moves exactly with the notes, so the whistle stays in tune; lower it and high notes lose their whistle.',
          'vcf.adsr':
            'a small lift from the ADSR (attack, decay, sustain, release) envelope, a slight brightening at the start of each note.',
        },
        listen:
          'take RESONANCE down to 5 and back. Low, you hear the square wave; high, a pure whistle takes over.',
      },
      {
        title: 'A soft edge on each note',
        module: 'env',
        why: 'The ADSR is pre-wired to the VCA (voltage-controlled amplifier, which sets the volume), and here it also nudges the filter. Softening both ends keeps the whistle from clicking.',
        set: {
          'adsr.a': 2,
          'adsr.d': 5,
          'adsr.s': 8,
          'adsr.r': 5,
        },
        notes: {
          'adsr.a': 'a very short fade-in that takes the click off the start.',
          'adsr.r': 'a quick, small drop to a high held level, so long notes stay strong.',
          'adsr.d': 'a soft tail after you let go, much longer than the default 59 ms.',
        },
        listen:
          'the ends of the notes. They fade out rather than stopping dead, and the starts are smooth rather than clicky.',
      },
      {
        title: 'Vibrato and spring',
        module: 'lfo',
        why: 'The LFO (low-frequency oscillator, a slow wave used to move other controls) adds a small vibrato. With a short glide and plenty of spring reverb, it gives the wet, floating space this kind of line is usually heard in.',
        set: {
          'vco1.fmLfo': 2,
          'lfo.speed': 6.5,
          'rev.left': 5,
          'rev.right': 5,
          'porta.on': true,
          'porta.amount': 2,
        },
        notes: {
          'vco1.fmLfo':
            'vibrato depth. The LFO sine is pre-wired to VCO 1’s pitch; FM means frequency modulation. Above about 3 it turns into a warble.',
          'lfo.speed': 'a quick, singer-like vibrato rate.',
          'porta.amount': 'short slides between notes.',
          'rev.right':
            'the spring is half the sound. With both down the whistle is suddenly dry and small.',
        },
        listen:
          'hold a long note for a gentle pitch wobble, then play two notes apart and hear the slide and the spring tail between them.',
      },
    ],
    context: {
      'vcf.res':
        'This is the whistle. Below about 7 you hear the oscillator instead of the filter.',
      'vcf.freq':
        'How far above the note the whistle sits. Move it and the tone changes from flute to bottle to kettle.',
      'vcf.kbd':
        'Full tracking keeps the whistle in tune with the keys. Lower it and high notes lose their whistle.',
      'vco1.fmLfo': 'Vibrato depth. Above about 3 it turns into a warble.',
      'rev.left':
        'The spring is half the sound. Both sliders down and the whistle is suddenly very dry and small.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Move slowly between 6 and 8',
        hear: 'The whistle climbs through the harmonics of the note, each one a different vowel.',
      },
      {
        id: 'vcf.res',
        try: 'Push to 10',
        hear: 'The filter runs away with itself and plays its own note over the top.',
      },
      {
        id: 'vcf.kbd',
        try: 'Lower to 4',
        hear: 'The whistle stays put while the notes move, so the colour changes as you play.',
      },
      {
        id: 'lfo.speed',
        try: 'Raise to 8',
        hear: 'A nervous flutter instead of a singer’s vibrato.',
      },
    ],
  },
  {
    id: 'cars-newwave-lead',
    name: 'New Wave Keyboard Lead',
    ref: 'Bright, chirpy and on the beat, a new-wave keyboard lead for the early albums of The Cars',
    artist: 'The Cars',
    tags: ['lead', 'new wave', '80s'],
    level: 1,
    blurb: 'A bright, chirpy lead that sits on top of a band without any effort.',
    how: 'Two pulses of different widths, detuned by a fraction of a semitone, make a tone that is already busy before the filter touches it. The filter stays fairly open so nothing gets dull, and a short envelope on the cutoff puts a hard edge on the front of each note. No glide: this line wants to be played on the beat.',
    bpm: 128,
    riff: [
      [0, 72, 0.45],
      [0.5, 72, 0.45],
      [1, 74, 0.45],
      [1.5, 76, 0.9],
      [2.5, 74, 0.45],
      [3, 72, 0.9],
      [4, 69, 0.45],
      [4.5, 72, 1.4],
    ],
    steps: [
      {
        title: 'Two pulses, slightly apart',
        module: 'osc',
        why: 'Two pulse waves slightly apart make a tone that is already busy before the filter touches it. VCO means voltage-controlled oscillator, the part that makes the pitched sound.',
        set: {
          'vco1.pw': 50,
          'vcf.vco1': 7,
          'vco2.pw': 35,
          'vco2.fine': 0.2,
          'vcf.vco2': 6,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.pw': 'a square, hollow and even.',
          'vcf.vco1': 'its level into the VCF (voltage-controlled filter).',
          'vco2.pw':
            'narrower, so it adds a nasal edge. Match it to VCO 1 for a rounder, more organ-like tone.',
          'vco2.fine':
            'the two beat slowly against each other. At 0 the sound goes flat and static.',
          'vcf.vco2': 'brings VCO 2 into the filter, up from 0.',
        },
        listen:
          'hold a note. A slow wave of movement runs through it as the two pulses drift in and out of phase.',
      },
      {
        title: 'Keep the filter open',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass: it keeps what is below the cutoff and cuts what is above. For a lead meant to cut through, it stays mostly open.',
        set: {
          'vcf.freq': 7.19,
          'vcf.res': 3,
          'vcf.kbd': 7,
        },
        notes: {
          'vcf.freq':
            'a little below the 2.6 kHz default. This decides whether the lead sits on top of a track or inside it.',
          'vcf.res': 'a small boost at the cutoff, for edge without whistle.',
          'vcf.kbd':
            'key tracking from the keyboard control voltage. Higher notes open the filter further, so the top of the line stays bright.',
        },
        listen:
          'a bright, slightly nasal tone. Pull INITIAL FILTER FREQUENCY down to 6 and the lead dulls and sinks into the mix.',
      },
      {
        title: 'A hard edge on each note',
        module: 'env',
        why: 'The ADSR (attack, decay, sustain, release) envelope now puts a hard edge on the front of each note. It is also pre-wired to the VCA (voltage-controlled amplifier), so the same times shape the volume.',
        set: {
          'vcf.adsr': 3.5,
          'adsr.a': 0,
          'adsr.d': 4.5,
          'adsr.s': 7,
          'adsr.r': 3,
        },
        notes: {
          'vcf.adsr': 'how far the envelope lifts the cutoff on each note. This is the bite.',
          'adsr.a': 'instant, so the note speaks on the beat.',
          'adsr.d': 'the brightness falls back quickly after the hit.',
          'adsr.s':
            'a high sustain keeps held notes bright, which makes this a lead rather than a pluck.',
          'adsr.r': 'a short tail, so notes stop cleanly.',
        },
        listen:
          'a chirp at the start of each note, then a steady tone. Set ADSR (VCF CONTROL) to 0 to hear the note without the bite.',
      },
      {
        title: 'A small room',
        module: 'fx',
        why: 'A little spring reverb stops the lead sounding like it was recorded in a cupboard, without pushing it to the back of the mix.',
        set: {
          'rev.left': 2.5,
          'rev.right': 2.5,
        },
        notes: {
          'rev.right':
            'a low level of the 2600’s spring reverb. The app plays in mono, so the two sliders add together. Higher pushes the lead back and makes it splashier.',
        },
        listen:
          'play short, detached notes. A faint, slightly metallic spring tail follows each one.',
      },
    ],
    context: {
      'vcf.freq':
        'How bright the lead is. This is the control that decides whether it sits on top of a track or inside it.',
      'vco2.fine': 'The beating between the two oscillators. At 0 the sound goes flat and static.',
      'vco2.pw':
        'The narrower pulse adds the nasal edge. Match it to VCO 1 for a rounder, more organ-like tone.',
      'vcf.adsr': 'The bite at the start of each note.',
      'adsr.s':
        'A high sustain keeps held notes at full brightness, which is what makes this a lead rather than a pluck.',
    },
    tweaks: [
      {
        id: 'vco2.fine',
        try: 'Raise to 1',
        hear: 'The detune turns into a honky-tonk shimmer — thicker, but no longer quite in tune.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 6',
        hear: 'A sharper, more synthetic edge on the attack.',
      },
      {
        id: 'vco1.freq',
        try: 'Lower to 3.76 (an octave down)',
        hear: 'The same patch as a bass line. It works because there is no filter movement to give it away.',
      },
      {
        id: 'adsr.d',
        try: 'Shorten to 3',
        hear: 'The bite becomes a click and the notes turn percussive.',
      },
    ],
  },
  {
    id: 'dm-metal-lead',
    name: 'Metallic Riff Lead',
    ref: 'Half note, half sheet of steel: a ring-modulated riff tone from Depeche Mode’s Violator era',
    artist: 'Depeche Mode',
    tags: ['lead', 'industrial', '90s'],
    level: 2,
    blurb: 'A hard, metallic riff tone: half a note, half a sheet of steel.',
    how: 'The ring modulator multiplies VCO 1 by VCO 2 and sends the result to the filter beside VCO 1’s own pulse. Because the ring output carries the sum and difference of the two pitches rather than either of them, the tone has overtones that do not belong to the note — which is what the ear reads as metal. Keeping some plain VCO 1 in the mix stops it becoming a sound effect: there is still a note in there to play a riff with.',
    bpm: 118,
    riff: [
      [0, 52, 0.45],
      [0.5, 52, 0.45],
      [1, 55, 0.45],
      [1.5, 52, 0.9],
      [2.5, 57, 0.45],
      [3, 55, 0.9],
      [4, 52, 0.45],
      [4.5, 51, 1.4],
    ],
    steps: [
      {
        title: 'Tune the two oscillators apart',
        module: 'osc',
        why: 'VCO 2 (voltage-controlled oscillator 2) is moved to an awkward interval above VCO 1. It will feed the ring modulator in the next step, and that interval decides what kind of metal you get.',
        set: {
          'vco1.pw': 40,
          'vco2.freq': 4.96,
        },
        notes: {
          'vco1.pw': 'slightly narrower than a square, a little thinner and brighter.',
          'vco2.freq':
            'a tritone above VCO 1’s C, not an octave, fifth or fourth. Simple ratios sound hollow; the intervals in between sound like metal. Move it in small steps.',
        },
        listen:
          'nothing new yet. VCO 2 is not in the filter mix, so you still hear only VCO 1’s pulse. VCO 2 becomes audible through the ring modulator next.',
      },
      {
        title: 'Ring modulator into the filter',
        module: 'mixer',
        why: 'The ring modulator multiplies VCO 1’s sawtooth by VCO 2’s sine. Its output holds the sum and difference of the two pitches rather than either one: overtones that do not belong to the note, which the ear reads as metal.',
        set: {
          'vcf.vco1': 3,
          'vcf.ring': 7,
          'ring.a': 10,
          'ring.b': 10,
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.ring':
            'brings the ring modulator into the VCF (voltage-controlled filter). At 0 this is an ordinary pulse lead.',
          'vcf.vco1':
            'down from 8. Some plain note survives under the metal so the riff keeps a pitch. Lower for a sound effect, higher for a riff.',
          'ring.a': 'both ring modulator inputs at full.',
        },
        listen:
          'play up the keyboard. Both oscillators follow the keys, so the clang moves with the notes. Lower RING MOD (VCF AUDIO) to hear the plain pulse underneath.',
      },
      {
        title: 'Filter it hard',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass. Here it keeps the metal from turning into fizz and opens on each note, so the attack is the brightest part.',
        set: {
          'vcf.mode': '4072',
          'vcf.freq': 6.75,
          'vcf.res': 4,
          'vcf.adsr': 4,
          'vcf.kbd': 6,
        },
        notes: {
          'vcf.mode':
            'the later ARP circuit, driven a little harder in this app, so it is thicker and grittier.',
          'vcf.freq': 'cuts the highest, fizziest part of the ring output.',
          'vcf.res': 'focuses the clang. Past 7 it starts to ring on one overtone.',
          'vcf.adsr':
            'the ADSR (attack, decay, sustain, release) envelope opens the filter on each note.',
          'vcf.kbd':
            'key tracking from the keyboard control voltage, a little more than the default 5.',
        },
        listen: 'each note starts bright and clangy, then darkens as the envelope falls.',
      },
      {
        title: 'Short, hard notes',
        module: 'env',
        why: 'The ADSR is also pre-wired to the VCA (voltage-controlled amplifier), so these times set the volume as well as the filter. The riff hits and stops.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4.8,
          'adsr.s': 5,
          'adsr.r': 3.5,
          'rev.left': 3,
          'rev.right': 3,
        },
        notes: {
          'adsr.a': 'an instant hit.',
          'adsr.d': 'brightness and volume fall back quickly after the hit.',
          'adsr.s':
            'held notes drop back, so the riff has punch rather than being a wall of metal.',
          'adsr.r': 'a short tail; notes stop cleanly.',
          'rev.right': 'some spring reverb. The app plays in mono, so the two add together.',
        },
        listen:
          'play a short, repeated riff. Each hit clangs, then drops back. Raise SUS LEVEL and it turns into a sustained sheet of metal.',
      },
    ],
    context: {
      'vco2.freq':
        'The interval between the oscillators, and so what kind of metal it is. Every position is a different alloy; move it in small steps.',
      'vcf.ring': 'How much metal there is. At 0 this is an ordinary pulse lead.',
      'vcf.vco1':
        'How much plain note survives under the metal. Turn it down for a sound effect, up for a riff.',
      'vcf.adsr': 'The brightness of the attack.',
      'vcf.res': 'Focuses the clang. Past 7 it starts to ring on one overtone.',
    },
    tweaks: [
      {
        id: 'vco2.freq',
        try: 'Slide slowly between 4.4 and 5.1',
        hear: 'The metal changes from bell to pipe to sheet without the note changing.',
      },
      {
        id: 'vcf.vco1',
        try: 'Lower to 0',
        hear: 'Only the ring modulator is left: no fundamental, and the riff stops having a key.',
      },
      {
        id: 'ring.mode',
        try: 'Switch to DC',
        hear: 'Slow voltages get through the ring modulator as well, which makes the tone lurch at the start of each note.',
      },
      {
        id: 'vco1.pw',
        try: 'Narrow to 15',
        hear: 'More harmonics into the ring modulator, so a harsher, more electrical clang.',
      },
    ],
  },
  {
    id: 'nin-scream-lead',
    name: 'Screaming Resonant Lead',
    ref: 'A lead that screams as its resonant filter opens, with grit underneath, as on mid-1990s Nine Inch Nails',
    artist: 'Nine Inch Nails',
    tags: ['lead', 'industrial', '90s'],
    level: 2,
    blurb: 'A lead that squeals as it opens, with a layer of grit under it.',
    how: 'Resonance is set just below the point where the filter takes off on its own, so every sweep past a harmonic screams. A narrow pulse gives the filter plenty to scream on, and a small amount of noise in the mixer stops the tone sounding clean. The 4072 is pushed harder here, so high oscillator levels start to distort in the filter itself rather than staying polite.',
    bpm: 132,
    riff: [
      [0, 55, 0.45],
      [0.5, 55, 0.45],
      [1, 58, 0.45],
      [1.5, 62, 0.9],
      [2.5, 60, 0.45],
      [3, 58, 0.9],
      [4, 55, 0.45],
      [4.5, 53, 1.4],
    ],
    steps: [
      {
        title: 'A narrow pulse, loud',
        module: 'osc',
        why: 'VCO 1’s pulse is made narrow and sent in loud, so the filter has plenty of harmonics to scream on. VCO means voltage-controlled oscillator; VCF means voltage-controlled filter.',
        set: {
          'vco1.pw': 20,
          'vcf.vco1': 8,
          'vcf.mode': '4072',
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.pw': 'thin and full of high harmonics, everything the filter needs to bite on.',
          'vcf.vco1':
            'a high level into the filter. With the 4072 circuit, this is where the distortion comes from.',
          'vcf.mode':
            'the later ARP filter, driven harder in this app, so high levels distort in the filter itself. On 4012 the same settings are cleaner and thinner.',
        },
        listen: 'flip MODE between 4012 and 4072 on a held note. The 4072 is thicker and grittier.',
      },
      {
        title: 'Grit from the noise generator',
        module: 'mixer',
        why: 'A little noise in the filter’s own mixer roughens the tone and stops the lead sounding clean.',
        set: {
          'vcf.noise': 2.5,
          'noise.color': 8,
        },
        notes: {
          'vcf.noise':
            'the noise generator’s level into the filter. A little goes a long way; too much and the note disappears into hiss.',
          'noise.color':
            'between pink and white, a bright hiss with a little body. Lower is softer and more like a rush.',
        },
        listen:
          'on a long note, a layer of hiss under the pulse. Take the noise slider to 0 and the tone goes clean.',
      },
      {
        title: 'Resonance just short of the edge',
        module: 'filter',
        why: 'Resonance is set just below the point where the filter rings on its own, so every sweep past a harmonic screams. The cutoff rests low so there is a long way to sweep.',
        set: {
          'vcf.freq': 5.2,
          'vcf.res': 8.8,
          'vcf.kbd': 6,
        },
        notes: {
          'vcf.freq': 'low and dark. This is where the note rests once the scream has passed.',
          'vcf.res':
            'on the edge of self-oscillation. Below 7 it is an ordinary filter sweep; at 10 the filter takes over and plays its own note.',
          'vcf.kbd':
            'key tracking from the keyboard control voltage, a little above the default, so high notes do not choke.',
        },
        listen:
          'a dark, boxy tone with a ringing peak. Sweep INITIAL FILTER FREQUENCY slowly and hear it squeal as it passes each harmonic.',
      },
      {
        title: 'Throw it open on every note',
        module: 'env',
        why: 'The ADSR (attack, decay, sustain, release) envelope throws the cutoff open on each note: the scream happens at the front and settles into a growl. The ADSR also drives the VCA (voltage-controlled amplifier), so the same times shape the volume.',
        set: {
          'vcf.adsr': 6.5,
          'adsr.a': 0,
          'adsr.d': 5.5,
          'adsr.s': 4,
          'adsr.r': 3,
          'rev.left': 1.5,
          'rev.right': 1.5,
        },
        notes: {
          'vcf.adsr': 'how far the scream travels on each note. This is the one to ride by hand.',
          'adsr.a': 'the scream hits at once.',
          'adsr.d': 'how long the scream lasts before the note settles.',
          'adsr.s': 'where filter and volume settle on held notes.',
          'adsr.r': 'a short tail. REVERB LEFT / RIGHT 1.5: a touch of spring.',
        },
        listen:
          'a squeal at the start of each note, falling into a growl. Ride ADSR (VCF CONTROL) while playing to push the scream higher or pull it back.',
      },
    ],
    context: {
      'vcf.res':
        'The scream. Below 7 this is an ordinary filter sweep; at 10 the filter takes over and plays its own note.',
      'vcf.adsr': 'How far the scream travels on each note. This is the knob to ride by hand.',
      'vcf.freq': 'Where the note rests once the scream has passed.',
      'vcf.noise': 'The grit. A little goes a long way; it is most obvious on long notes.',
      'vcf.mode': '4072 distorts sooner. On 4012 the same settings are cleaner and thinner.',
      'adsr.d': 'How long the scream lasts before the note settles.',
    },
    tweaks: [
      {
        id: 'vcf.adsr',
        try: 'Sweep between 3 and 8 while the riff plays',
        hear: 'The classic build from a muted growl to a full scream.',
      },
      {
        id: 'vcf.res',
        try: 'Push to 10',
        hear: 'The filter breaks into self-oscillation and howls over the riff.',
      },
      {
        id: 'vcf.noise',
        try: 'Raise to 5',
        hear: 'The lead starts to tear apart — useful for one-off hits, hard work for a melody.',
      },
      {
        id: 'vcf.mode',
        try: 'Switch to 4012',
        hear: 'The same shape with the distortion taken out.',
      },
    ],
  },
  {
    id: 'clarke-pop-square-lead',
    name: 'Clean Square Lead',
    ref: 'A plain square wave doubled at the octave, clean and round: the lead sound of Vince Clarke’s Erasure',
    artist: 'Vince Clarke',
    tags: ['lead', 'synth-pop', '80s'],
    level: 1,
    blurb:
      'A plain square wave an octave apart from itself: clean, round and immediately recognisable.',
    how: 'This is a lesson in leaving things alone. Two square waves an octave apart, a filter set once and not modulated, no resonance and no glide. Everything that would add character has been left out, and what is left is a tone that sits in a mix without arguing with anything. Most pop synth leads are closer to this than to anything clever.',
    bpm: 124,
    riff: [
      [0, 72, 0.9],
      [1, 76, 0.45],
      [1.5, 74, 0.45],
      [2, 72, 0.9],
      [3, 67, 0.9],
      [4, 69, 0.45],
      [4.5, 72, 0.45],
      [5, 74, 1.9],
    ],
    steps: [
      {
        title: 'A square wave',
        module: 'osc',
        why: 'At 50% VCO 1’s pulse is a square: hollow, even and the most useful single waveform on the panel. VCO means voltage-controlled oscillator, the part that makes the pitched sound.',
        set: {
          'vco1.pw': 50,
          'vcf.vco1': 7,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.pw':
            'exactly square, with only odd harmonics. Move it a few per cent either way and the tone thins noticeably.',
          'vcf.vco1':
            'its level into the VCF (voltage-controlled filter), a touch below the default 8 to leave room for a second oscillator.',
        },
        listen:
          'a plain, hollow tone. Nudge PULSE WIDTH to 40 and back to hear how quickly it goes thinner.',
      },
      {
        title: 'Another one, an octave up',
        module: 'osc',
        why: 'A second square an octave up adds brightness without changing the note or blurring the tuning.',
        set: {
          'vco2.freq': 5.38,
          'vco2.pw': 50,
          'vco2.fine': 0,
          'vcf.vco2': 4,
        },
        notes: {
          'vco2.freq':
            'an octave above VCO 1. There is no octave switch, so the slider does the job.',
          'vco2.pw': 'a square, matching VCO 1.',
          'vco2.fine': 'exactly in tune. This sound wants to be clean, with no beating.',
          'vcf.vco2':
            'how much of the upper octave is heard, and the main tone control of the patch. More is brighter; less is rounder.',
        },
        listen:
          'sweep VCO 2 (VCF AUDIO) from 0 to 4 on a held note. The pitch stays put and the tone brightens.',
      },
      {
        title: 'Set the filter once and leave it',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass, here only to take the hardest edge off the top. Set it once and leave it.',
        set: {
          'vcf.freq': 7.39,
          'vcf.res': 1.5,
          'vcf.adsr': 2,
          'vcf.kbd': 8,
        },
        notes: {
          'vcf.freq': 'fairly open; this is how bright the lead is overall.',
          'vcf.res':
            'kept low on purpose. Resonance would give the sound a character it does not want.',
          'vcf.adsr':
            'only a small lift from the ADSR (attack, decay, sustain, release) envelope, a slight brightening at the start of each note.',
          'vcf.kbd':
            'key tracking from the keyboard control voltage, so top notes stay as bright as bottom ones.',
        },
        listen:
          'very little change, which is the point. Play high and low: the colour stays about the same.',
      },
      {
        title: 'A simple envelope',
        module: 'env',
        why: 'The ADSR is pre-wired to the VCA (voltage-controlled amplifier), so these settings mainly shape the volume: the note starts when you press the key and stops when you let go.',
        set: {
          'adsr.a': 0,
          'adsr.d': 5,
          'adsr.s': 8,
          'adsr.r': 3,
          'rev.left': 2,
          'rev.right': 2,
        },
        notes: {
          'adsr.a': 'an instant start.',
          'adsr.s':
            'a small drop to a high held level. High sustain makes it a lead; drop it and the same patch becomes a pluck.',
          'adsr.r': 'a short release, so notes stop cleanly.',
          'rev.right': 'a little spring reverb, summed to mono in this app.',
        },
        listen: 'short notes end crisply with a faint spring tail behind them.',
      },
    ],
    context: {
      'vcf.vco2':
        'How much of the upper octave is heard. This is the main tone control of the patch.',
      'vcf.freq': 'How bright the lead is overall.',
      'vco1.pw':
        'Exactly 50% is a square. Move it a few per cent either way and the tone thins noticeably.',
      'adsr.s': 'High sustain is what makes it a lead. Drop it and the same patch becomes a pluck.',
      'vcf.res':
        'Kept low on purpose. Resonance would give the sound a character it does not want.',
    },
    tweaks: [
      {
        id: 'vco2.fine',
        try: 'Raise to 0.4',
        hear: 'A slow beat between the octaves — warmer, but less clean.',
      },
      {
        id: 'vco1.pw',
        try: 'Move to 25',
        hear: 'The square becomes a narrow pulse: reedier and more nasal, a different kind of pop lead.',
      },
      {
        id: 'porta.on',
        try: 'Switch on with PORTAMENTO at 1.5',
        hear: 'The notes slide, which turns a pop lead into a solo voice.',
      },
      {
        id: 'vcf.vco2',
        try: 'Turn down to 0',
        hear: 'One square wave on its own. Thinner, and a useful reminder of how much the octave was doing.',
      },
    ],
  },
  {
    id: 'td-soaring-lead',
    name: 'Soaring Solo Line',
    ref: 'A slow lead that swells into each note and hangs there, for a Tangerine Dream solo over a running sequence',
    artist: 'Tangerine Dream',
    tags: ['lead', 'berlin school', '70s'],
    level: 2,
    blurb: 'A slow, swelling lead that rises into each note and hangs there.',
    how: 'The envelope takes more than half a second to reach full, and the same envelope opens the filter as it goes, so the note gets louder and brighter together — which is how a wind instrument behaves and why this kind of line sounds played rather than triggered. Portamento joins the notes and a lot of spring reverb keeps the tail of one note alive under the start of the next.',
    bpm: 76,
    riff: [
      [0, 64, 1.9],
      [2, 71, 1.9],
      [4, 69, 0.9],
      [5, 67, 0.9],
      [6, 64, 1.9],
    ],
    steps: [
      {
        title: 'A pulse and a detuned sawtooth',
        module: 'osc',
        why: 'VCO 1’s pulse and VCO 3’s sawtooth at the same pitch, pulled slightly apart, make a tone that keeps moving even when the note does not. VCO means voltage-controlled oscillator.',
        set: {
          'vco1.pw': 40,
          'vcf.vco1': 6,
          'vco3.freq': 4.57,
          'vco3.fine': 0.3,
          'vcf.vco3': 6,
        },
        notes: {
          'vco1.pw': 'a little narrower than square, slightly reedier.',
          'vcf.vco1':
            'its level into the VCF (voltage-controlled filter), down from 8 to make room.',
          'vco3.freq': 'the same pitch as VCO 1.',
          'vco3.fine': 'the slow drift between the two, most obvious on long notes.',
          'vcf.vco3': 'VCO 3 reaches the filter as a sawtooth, adding buzz and body.',
        },
        listen:
          'hold a note and hear a slow, chorus-like beating as the two drift in and out of phase.',
      },
      {
        title: 'A filter with room to move',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass. The cutoff starts low so the envelope can carry it a long way on each note.',
        set: {
          'vcf.mode': '4072',
          'vcf.freq': 6.38,
          'vcf.res': 3.5,
          'vcf.adsr': 5,
          'vcf.kbd': 7,
        },
        notes: {
          'vcf.mode':
            'the later ARP circuit, driven a little harder in this app, so the tone thickens as the level rises.',
          'vcf.freq': 'darker than the default; the envelope will open it.',
          'vcf.res': 'a modest peak that gives the opening a vocal edge.',
          'vcf.adsr':
            'how far the ADSR (attack, decay, sustain, release) envelope opens the filter. Without it the note gets louder but stays dull.',
          'vcf.kbd':
            'key tracking from the keyboard control voltage, so higher notes open further.',
        },
        listen:
          'with the default envelope times each note has a quick bright blip. The next step turns that into a slow bloom.',
      },
      {
        title: 'Let every note swell',
        module: 'env',
        why: 'The ADSR drives both the filter and the VCA (voltage-controlled amplifier), so the note gets louder and brighter together, the way a wind instrument does. That is why the line sounds blown rather than switched on.',
        set: {
          'adsr.a': 7,
          'adsr.d': 6.5,
          'adsr.s': 8,
          'adsr.r': 6.5,
        },
        notes: {
          'adsr.a': 'the swell. This decides whether the line sounds played or triggered.',
          'adsr.r': 'a slow settle after the peak.',
          'adsr.s': 'held notes stay full and fairly open.',
          'adsr.d': 'how long a note hangs after you let go.',
        },
        listen:
          'each note rises over more than half a second, getting brighter as it gets louder. Short notes never reach full level.',
      },
      {
        title: 'Vibrato, glide and a lot of spring',
        module: 'lfo',
        why: 'The LFO (low-frequency oscillator, a slow wave that moves other controls) adds a small vibrato. A long portamento and plenty of spring reverb join the notes, so the line never quite stops.',
        set: {
          'vco1.fmLfo': 1.8,
          'lfo.speed': 6,
          'porta.on': true,
          'porta.amount': 2.5,
          'rev.left': 6,
          'rev.right': 6,
        },
        notes: {
          'vco1.fmLfo':
            'vibrato depth. The LFO sine is pre-wired to VCO 1’s pitch; FM means frequency modulation. Only VCO 1 moves, so it also varies the drift against VCO 3.',
          'lfo.speed': 'a moderate vibrato rate.',
          'porta.amount': 'the slide between notes. Around a quarter of a note is enough to hear.',
          'rev.right':
            'the tail that holds the line together. With both down, the notes suddenly sound separate.',
        },
        listen:
          'play a slow melody. The notes glide into each other and the spring keeps the last one ringing under the next.',
      },
    ],
    context: {
      'adsr.a':
        'The swell. This is the control that decides whether the line is played or triggered.',
      'vcf.adsr':
        'How much the tone opens up as the note swells. Without it the note gets louder but stays dull.',
      'vco3.fine':
        'The slow drift between the two oscillators. It is most obvious on long notes, which is all this patch has.',
      'porta.amount':
        'How long the slide between notes takes. Around a quarter of a note is enough to hear.',
      'rev.left':
        'The tail that holds the line together. With both sliders down the notes suddenly sound separate.',
      'adsr.r': 'How long a note hangs after you let go.',
    },
    tweaks: [
      {
        id: 'adsr.a',
        try: 'Shorten to 2',
        hear: 'The line becomes urgent instead of patient. The same notes, a different piece of music.',
      },
      {
        id: 'adsr.time',
        try: 'Switch TIME FACTOR to x2',
        hear: 'Everything doubles in length: a very slow swell that never arrives during short notes.',
      },
      {
        id: 'vco3.fine',
        try: 'Raise to 1.2',
        hear: 'The two oscillators pull apart into a wide, slightly seasick chorus.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 7',
        hear: 'A vocal peak rides up with each swell.',
      },
    ],
  },
  {
    id: 'rave-organ-stab',
    name: 'Rave Organ Stab',
    ref: 'A short, hard organ stab in parallel fifths that stops dead, straight out of early-1990s rave',
    artist: 'Early rave',
    tags: ['keys', 'rave', '90s'],
    level: 2,
    blurb: 'A short, hard stab in parallel fifths that stops dead.',
    how: 'VCO 2 is tuned a fifth above VCO 1, so every key gives two notes at a fixed interval — the quickest way to a chord on a synth that only plays one note at a time. The envelope has no sustain at all: the stab is over whether you hold the key or not, and the filter closes with it. Played on the off-beat, that is most of a rave record.',
    bpm: 138,
    riff: [
      [0.5, 60, 0.3],
      [1, 60, 0.3],
      [1.5, 63, 0.3],
      [2.5, 60, 0.3],
      [3, 65, 0.3],
      [3.5, 63, 0.3],
      [4.5, 60, 0.3],
      [5, 58, 0.6],
    ],
    steps: [
      {
        title: 'Two oscillators a fifth apart',
        module: 'osc',
        why: 'Tuning VCO 2 a fifth above VCO 1 gives a two-note chord from every key, the quickest route to chords on a synth that plays one note at a time. VCO means voltage-controlled oscillator.',
        set: {
          'vco1.pw': 50,
          'vcf.vco1': 7,
          'vco2.freq': 5.04,
          'vco2.pw': 50,
          'vcf.vco2': 6,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.pw': 'a square wave, hollow and even.',
          'vcf.vco1': 'VCO 1’s level into the VCF (voltage-controlled filter).',
          'vco2.freq':
            'seven semitones above VCO 1’s middle C. Both follow the keyboard, so the fifth holds wherever you play. Try a fourth or an octave for something calmer.',
          'vco2.pw': 'a second square, matching VCO 1.',
          'vcf.vco2': 'brings VCO 2 in, just under VCO 1.',
        },
        listen:
          'one key now sounds like an open, organ-like chord. Pull VCO 2 (VCF AUDIO) to 0 to hear the single note again.',
      },
      {
        title: 'Bright, with an edge',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass: it keeps what is below the cutoff and cuts the rest. A stab has to cut through a busy track, so it stays fairly bright, with an edge.',
        set: {
          'vcf.mode': '4072',
          'vcf.freq': 6.96,
          'vcf.res': 5,
          'vcf.kbd': 6,
        },
        notes: {
          'vcf.mode':
            'the later ARP circuit, driven a little harder in this app, so it adds weight as the level climbs.',
          'vcf.freq': 'high enough to keep the stab bright, a little under the default.',
          'vcf.res': 'a boost at the cutoff. This is the edge that makes it audible over drums.',
          'vcf.kbd': 'key tracking from the keyboard control voltage, so higher stabs stay bright.',
        },
        listen:
          'a brighter, slightly honky chord. Take RESONANCE to 0 and it goes flatter and softer.',
      },
      {
        title: 'No sustain at all',
        module: 'env',
        why: 'The ADSR (attack, decay, sustain, release) envelope is pre-wired to the VCA (voltage-controlled amplifier) and here also opens the filter. With no sustain, the stab is over whether you hold the key or not, and the filter closes with it.',
        set: {
          'vcf.adsr': 4.5,
          'adsr.a': 0,
          'adsr.d': 4,
          'adsr.s': 0,
          'adsr.r': 3,
        },
        notes: {
          'vcf.adsr':
            'how far the envelope lifts the cutoff, so how bright the front of each stab is.',
          'adsr.a': 'instant.',
          'adsr.d': 'the length of each stab.',
          'adsr.s':
            'every stab is the same length however long the key is held, which keeps a pattern tight. Raise it and the pattern turns into a held organ.',
          'adsr.r': 'only matters if you let go before the decay ends.',
        },
        listen:
          'hold a key and get a short, bright hit, then silence. Play on the off-beats and it locks into a groove.',
      },
      {
        title: 'A short room',
        module: 'fx',
        why: 'Enough spring reverb to stop the stabs sounding dry, not enough to smear them together.',
        set: {
          'rev.left': 3,
          'rev.right': 3,
        },
        notes: {
          'rev.right':
            'a moderate level of the spring reverb, summed to mono in this app. Higher and the stabs start running into each other.',
        },
        listen:
          'a short, metallic tail in the gaps between stabs. It fills the space without blurring the rhythm.',
      },
    ],
    context: {
      'vco2.freq':
        'The interval. A fifth is the rave sound; try a fourth or an octave for something calmer.',
      'adsr.s':
        'At 0 the stab always stops itself. Raise it and the pattern turns into a held organ.',
      'adsr.d': 'The length of each stab.',
      'vcf.adsr': 'How bright the front of each stab is.',
      'vcf.res': 'The edge that makes it audible over drums.',
    },
    tweaks: [
      {
        id: 'adsr.s',
        try: 'Raise to 8',
        hear: 'The stabs join up into a held organ chord. The same patch, a completely different part.',
      },
      {
        id: 'vco2.freq',
        try: 'Lower to 4.57 (unison)',
        hear: 'One note instead of two. The fifth was doing all the work.',
      },
      {
        id: 'adsr.d',
        try: 'Lengthen to 5.5',
        hear: 'The stabs bleed into each other — house rather than rave.',
      },
      {
        id: 'vcf.vco3',
        try: 'Raise to 5 with VCO 3 an octave down',
        hear: 'A sawtooth underneath adds the weight the fifths lack on their own.',
      },
    ],
  },
  {
    id: 'arp-brass-section',
    name: 'Synth Brass Section',
    ref: 'Synth brass that swells in with a bright lip on every note, a 1970s funk horn section from oscillators',
    artist: 'Classic technique',
    tags: ['brass', 'funk', '70s'],
    level: 1,
    blurb: 'A brass swell with a bright lip on the front of every note.',
    how: 'Brass is a sound that gets brighter as it gets louder, and always slightly late. That is exactly what one envelope on the filter with a short attack gives you: a fraction of a second where the note is climbing, then a settle. Two pulses of slightly different widths, detuned a little, stand in for a section rather than a single player.',
    bpm: 100,
    riff: [
      [0, 60, 0.9],
      [1, 60, 0.45],
      [1.5, 63, 1.4],
      [3, 65, 0.9],
      [4, 63, 0.45],
      [4.5, 60, 1.9],
    ],
    steps: [
      {
        title: 'Two pulses, a section not a player',
        module: 'osc',
        why: 'Two pulses of different widths, detuned a little, stand in for a section rather than a single player. VCO means voltage-controlled oscillator.',
        set: {
          'vco1.pw': 45,
          'vcf.vco1': 7,
          'vco2.pw': 55,
          'vco2.fine': 0.25,
          'vcf.vco2': 6,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.pw': 'nearly square.',
          'vcf.vco1': 'VCO 1’s level into the VCF (voltage-controlled filter).',
          'vco2.pw': 'a different width from VCO 1, so the two do not line up into one waveform.',
          'vco2.fine':
            'the size of the section. Small amounts are two players; large amounts are out of tune.',
          'vcf.vco2': 'brings VCO 2 in, just under VCO 1.',
        },
        listen: 'a slow, chorus-like beat on held notes, like two players not quite in unison.',
      },
      {
        title: 'Start the filter low',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass. For brass it has to start below the note, or the envelope has nowhere to climb from.',
        set: {
          'vcf.freq': 6.01,
          'vcf.res': 2.5,
          'vcf.kbd': 6,
        },
        notes: {
          'vcf.freq': 'where each note starts before the swell. Lower is darker and more distant.',
          'vcf.res': 'a small peak that gives the climb a shape.',
          'vcf.kbd': 'key tracking from the keyboard control voltage, a little above the default.',
        },
        listen:
          'a muted tone, like brass played softly in the next room. The next step makes it bloom.',
      },
      {
        title: 'The lip on the front of the note',
        module: 'env',
        why: 'The ADSR (attack, decay, sustain, release) envelope now opens the filter on each note. It is pre-wired to the VCA (voltage-controlled amplifier) too, so brightness and volume rise together, slightly late, the way real brass does.',
        set: {
          'vcf.adsr': 5.5,
          'adsr.a': 3.5,
          'adsr.d': 5.5,
          'adsr.s': 6,
          'adsr.r': 4,
        },
        notes: {
          'vcf.adsr':
            'how much brighter the note gets as it swells. This is what separates brass from an organ.',
          'adsr.a': 'the lip. At 0 the notes bark; too long and they sound like strings.',
          'adsr.d': 'the settle after the bright peak.',
          'adsr.s': 'kept below full so the swell stays audible.',
          'adsr.r': 'a short fall after you let go.',
        },
        listen:
          'a “baah” on each note, bright at the front, then settling. Set ATTACK TIME to 0 and back to hear the lip turn into a bark.',
      },
      {
        title: 'A hall to play it in',
        module: 'fx',
        why: 'Brass with no space around it sounds synthetic. A moderate amount of spring reverb puts it in a hall.',
        set: {
          'rev.left': 3,
          'rev.right': 3,
        },
        notes: {
          'rev.right':
            'the 2600’s spring reverb, summed to mono in this app. More pushes the section further back.',
        },
        listen:
          'short chords now leave a tail behind them. With both sliders down the section sounds close and boxy.',
      },
    ],
    context: {
      'adsr.a': 'The lip. At 0 the notes bark; too long and they sound like strings instead.',
      'vcf.adsr':
        'How much brighter the note gets as it swells. This is what separates brass from an organ.',
      'vcf.freq': 'Where the note starts before the swell. Lower is darker and more distant.',
      'adsr.s':
        'The level the note settles to after the swell. Keep it below full so the swell is audible.',
      'vco2.fine':
        'The size of the section. Small amounts are two players; large amounts are out of tune.',
    },
    tweaks: [
      {
        id: 'adsr.a',
        try: 'Set to 0',
        hear: 'The lip disappears and the brass becomes an organ.',
      },
      {
        id: 'vcf.adsr',
        try: 'Raise to 8',
        hear: 'A hard, brassy blast on every note — closer to a fanfare than a section.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 6',
        hear: 'A honk in the middle of the swell, like a muted trumpet.',
      },
      {
        id: 'vcf.vco3',
        try: 'Raise to 5 with VCO 3 an octave down',
        hear: 'A sawtooth an octave down adds trombones under the trumpets.',
      },
    ],
  },
  {
    id: 'solo-strings-bow',
    name: 'Bowed Solo String',
    ref: 'A single bowed string imitated by a synth, its tone shifting slowly beneath the note',
    artist: 'Classic technique',
    tags: ['strings', 'orchestral', '70s'],
    level: 2,
    blurb: 'A single bowed string line, with the tone shifting slowly under the note.',
    how: 'VCO 3 is switched to LF so it becomes a slow oscillator, and one cable takes its sine wave to VCO 2’s pulse-width input. VCO 2’s pulse then swells and thins about once a second, which makes a single oscillator sound like several slightly different ones — the oldest way of getting a string sound out of a synth. A slow attack and a slow release supply the bow.',
    bpm: 68,
    riff: [
      [0, 64, 1.9],
      [2, 67, 0.9],
      [3, 69, 1.9],
      [5, 67, 0.9],
      [6, 64, 1.9],
    ],
    steps: [
      {
        title: 'Two pulses',
        module: 'osc',
        why: 'The tone starts from two pulse waves. VCO 2 will be modulated later, so it takes the higher level; VCO 1 sits behind it with a fixed width to keep the pitch solid. VCO means voltage-controlled oscillator.',
        set: {
          'vco1.pw': 45,
          'vco1.fine': -0.2,
          'vcf.vco1': 5,
          'vco2.pw': 50,
          'vcf.vco2': 7,
        },
        notes: {
          'vco1.pw': 'close to square and steady.',
          'vco1.fine': 'a small offset from VCO 2, so the pair beat slowly as well as shimmer.',
          'vcf.vco1': 'down from 8, behind VCO 2 in the VCF (voltage-controlled filter).',
          'vco2.pw': 'a square to start from, so the width can swing either way later.',
          'vcf.vco2': 'VCO 2 leads.',
        },
        listen: 'a hollow tone with a slow beat on held notes.',
      },
      {
        title: 'VCO 3 becomes the modulator',
        module: 'mod',
        why: 'VCO 3 is switched to LF (low frequency), which drops it below hearing and stops it following the keyboard. It becomes a slow modulation source, used rather than heard.',
        set: {
          'vco3.range': 'lf',
          'vco3.freq': 4.43,
          'vcf.vco3': 0,
        },
        notes: {
          'vco3.range':
            'turns VCO 3 from a note into a modulator. The 2600 can do this with any of its three oscillators.',
          'vco3.freq':
            'under one cycle a second. This is the speed of the shimmer; keep it under about one cycle a second.',
          'vcf.vco3': 'VCO 3 stays out of the filter, so it is never heard directly.',
        },
        listen: 'no change yet. VCO 3 is running, but nothing is listening to it.',
      },
      {
        title: 'Patch its sine into VCO 2’s pulse width',
        module: 'patch',
        why: 'A cable swaps the source of VCO 2’s PWM (pulse-width modulation) from the noise generator to VCO 3’s slow sine. VCO 2’s pulse now swells and thins in a slow cycle, which makes one oscillator sound like several slightly different ones: the oldest way of getting strings from a synth. Cable VCO 3 SINE → VCO 2 PWM: carries the slow sine into VCO 2’s pulse-width input, replacing the pre-wired noise that would add grit.',
        set: {
          'vco2.pwm': 6,
        },
        notes: {
          'vco2.pwm':
            'despite its name, this slider now sets how far the sine moves the width. At 0 the sound goes flat and thin.',
        },
        cables: [['j.vco3sine', 'j.vco2Pwm']],
        listen:
          'on a held note, a slow, even shimmer rising and falling a little under once a second.',
      },
      {
        title: 'Filter it softly',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass. Strings are not bright, so it keeps the tone warm.',
        set: {
          'vcf.freq': 6.58,
          'vcf.res': 2.5,
          'vcf.adsr': 3,
          'vcf.kbd': 7,
        },
        notes: {
          'vcf.freq': 'darker than the default. Strings live lower than most people expect.',
          'vcf.res': 'a small peak for body.',
          'vcf.adsr':
            'a small lift of the cutoff from the ADSR (attack, decay, sustain, release) envelope on each note.',
          'vcf.kbd': 'key tracking from the keyboard control voltage, so high notes stay clear.',
        },
        listen:
          'the buzz softens to a warm, slightly nasal tone, with the shimmer still moving underneath.',
      },
      {
        title: 'Bow the notes',
        module: 'env',
        why: 'The ADSR is pre-wired to the VCA (voltage-controlled amplifier), so these times are the bow: the note is drawn rather than struck, and one note runs into the next. The reverb adds the room.',
        set: {
          'adsr.a': 6.5,
          'adsr.d': 6,
          'adsr.s': 8,
          'adsr.r': 6,
          'rev.left': 5,
          'rev.right': 5,
        },
        notes: {
          'adsr.a': 'the bow. Too short and the string is plucked instead.',
          'adsr.r': 'a gentle settle to a high held level.',
          'adsr.d': 'notes fade out over half a second after you let go.',
          'rev.right': 'plenty of spring, summed to mono in this app.',
        },
        listen: 'each note swells in and fades away. Play a slow melody and the tails overlap.',
      },
    ],
    context: {
      'vco2.pwm':
        'How far the pulse width travels. This is the shimmer; at 0 the sound goes flat and thin.',
      'vco3.freq':
        'The speed of the shimmer, now that VCO 3 is in LF. Keep it under about one cycle a second.',
      'vco3.range': 'LF is what turns VCO 3 from a note into a modulation source.',
      'adsr.a': 'The bow. Too short and the string is plucked instead.',
      'vcf.freq': 'How bright the string is. Strings live lower than most people expect.',
      'vco1.fine': 'A small offset from VCO 2, so the pair beat slowly as well as shimmer.',
    },
    tweaks: [
      {
        id: 'vco3.freq',
        try: 'Raise to 5.2',
        hear: 'The shimmer speeds into a warble — no longer a string, but a useful effect.',
      },
      {
        id: 'vco2.pwm',
        try: 'Push to 9',
        hear: 'The width swings almost to the ends of its travel, so the tone thins to nothing at each extreme.',
      },
      {
        id: 'vcf.freq',
        try: 'Raise to 7.5',
        hear: 'Brighter and thinner: a violin rather than a viola.',
      },
      {
        id: 'adsr.a',
        try: 'Set to 1',
        hear: 'The bow becomes a pluck, and the same patch turns into a harp.',
      },
    ],
  },
  {
    id: 'funk-clav-keys',
    name: 'Clavinet-Style Comp',
    ref: 'A wiry, spiky comping tone, a synth stand-in for the clavinet of 1970s funk',
    artist: 'Classic technique',
    tags: ['keys', 'funk', '70s'],
    level: 2,
    blurb: 'A short, wiry comping sound with a hard spike on every note.',
    how: 'A clavinet is a plucked string played through a pickup: almost no body, a very fast decay and plenty of upper harmonics. A narrow pulse supplies the harmonics, high key tracking keeps the sound consistent up the keyboard, and the ADSR closes the filter in well under a fifth of a second so the note is finished before your finger is.',
    bpm: 108,
    riff: [
      [0, 48, 0.2],
      [0.5, 48, 0.2],
      [0.75, 55, 0.2],
      [1, 48, 0.2],
      [1.5, 51, 0.2],
      [2, 48, 0.2],
      [2.5, 55, 0.2],
      [2.75, 53, 0.2],
      [3, 51, 0.2],
      [3.5, 48, 0.45],
    ],
    steps: [
      {
        title: 'A narrow pulse with a sawtooth under it',
        module: 'osc',
        why: 'A clavinet is a plucked string through a pickup: almost no body and plenty of upper harmonics. A narrow pulse supplies the harmonics and a quiet sawtooth puts a little weight back. VCO means voltage-controlled oscillator. An octave below.',
        set: {
          'vco1.pw': 22,
          'vcf.vco1': 8,
          'vco3.freq': 3.75,
          'vcf.vco3': 3,
        },
        notes: {
          'vco1.pw':
            'all upper harmonics and no weight. This is the wiriness; wider is rounder and more like an electric piano.',
          'vcf.vco1': 'the default level into the VCF (voltage-controlled filter).',
          'vcf.vco3':
            'a little of VCO 3’s sawtooth for weight. Too much and the part loses its bite.',
        },
        listen: 'a thin, buzzy tone. Take VCO 3 (VCF AUDIO) to 0 and it gets thinner still.',
      },
      {
        title: 'Low cutoff, high resonance',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass. The note rests almost closed and the envelope will do all the opening; resonance turns that opening into a spike rather than a fade.',
        set: {
          'vcf.mode': '4072',
          'vcf.freq': 5.67,
          'vcf.res': 6.5,
          'vcf.kbd': 9,
        },
        notes: {
          'vcf.mode': 'the later ARP circuit, driven a little harder in this app, for grit.',
          'vcf.freq': 'nearly closed, so the resting tone is dull.',
          'vcf.res':
            'the spike on the attack. Below 4 the notes sound soft and the part stops swinging.',
          'vcf.kbd':
            'high key tracking from the keyboard control voltage keeps the spike in the same place relative to each note, so high comping stays crisp.',
        },
        listen: 'a muffled, nasal tone for now. The envelope brings it to life next.',
      },
      {
        title: 'A very fast decay',
        module: 'env',
        why: 'The ADSR (attack, decay, sustain, release) envelope throws the filter open and closes it again very quickly. It is pre-wired to the VCA (voltage-controlled amplifier) too, so the note is finished before your finger is.',
        set: {
          'vcf.adsr': 5.5,
          'adsr.a': 0,
          'adsr.d': 3.8,
          'adsr.s': 1.5,
          'adsr.r': 2.5,
        },
        notes: {
          'vcf.adsr': 'how far the filter is thrown open on each note.',
          'adsr.a': 'instant.',
          'adsr.d': 'the length of the note. This is what makes it a clavinet and not an organ.',
          'adsr.s': 'filter and volume drop almost to nothing even with the key held.',
          'adsr.r': 'a very short tail.',
        },
        listen:
          'a hard, wiry spike and a quick fade on every note. Play a syncopated rhythm, then raise DECAY TIME and it turns into a longer pluck.',
      },
      {
        title: 'Almost dry',
        module: 'fx',
        why: 'A comping part needs to stay in one place. Very little reverb keeps it forward and percussive.',
        set: {
          'rev.left': 1.5,
          'rev.right': 1.5,
        },
        notes: {
          'rev.right':
            'just a touch of spring, summed to mono in this app. More and the spikes blur and the part moves back in the mix.',
        },
        listen:
          'the part stays dry and close. A faint tail only shows on the last note of a phrase.',
      },
    ],
    context: {
      'adsr.d': 'The length of the note. This is what makes it a clavinet and not an organ.',
      'vcf.res':
        'The spike on the attack. Below 4 the notes sound soft and the part stops swinging.',
      'vcf.kbd':
        'High tracking keeps the spike in the same place relative to each note, so high comping stays crisp.',
      'vco1.pw': 'The wiriness. Wider is rounder and more electric-piano.',
      'vcf.vco3': 'A little weight underneath. Too much and the part loses its bite.',
    },
    tweaks: [
      {
        id: 'adsr.d',
        try: 'Lengthen to 5',
        hear: 'The notes ring on and the part turns into an electric piano.',
      },
      {
        id: 'vcf.res',
        try: 'Push to 8.5',
        hear: 'Each note squelches. Closer to a wah pedal than a clavinet.',
      },
      {
        id: 'vcf.adsr',
        try: 'Lower to 3',
        hear: 'A muted, dampened clav — the sound of a hand resting on the strings.',
      },
      {
        id: 'vco1.pw',
        try: 'Move to 50',
        hear: 'Hollow and woody: the same envelope, but a harpsichord rather than a clav.',
      },
    ],
  },
  {
    id: 'hollow-organ-keys',
    name: 'Hollow Combo Organ',
    ref: 'A flat, hollow tone that holds as long as the key does: a synth’s take on a combo organ',
    artist: 'Classic technique',
    tags: ['keys', 'organ', '70s'],
    level: 1,
    blurb: 'A flat, hollow organ tone that holds steady for as long as you hold the key.',
    how: 'An organ has no envelope worth speaking of: the note is at full volume immediately, stays there, and stops. Everything here is set to get out of the way — sustain at maximum, no envelope on the filter, no resonance. The tone comes entirely from stacking three oscillators at different octaves, which is what an organ’s drawbars do.',
    bpm: 96,
    riff: [
      [0, 60, 0.9],
      [1, 64, 0.9],
      [2, 67, 1.9],
      [4, 65, 0.9],
      [5, 62, 0.9],
      [6, 60, 1.9],
    ],
    steps: [
      {
        title: 'Three octaves at once',
        module: 'osc',
        why: 'Three oscillators at different octaves are stacked, the way an organ’s drawbars work. VCO means voltage-controlled oscillator; the mix between them is the registration. The upper octave, the brightness of the registration. An octave down.',
        set: {
          'vco1.pw': 50,
          'vcf.vco1': 7,
          'vco2.freq': 5.38,
          'vco2.pw': 50,
          'vcf.vco2': 5,
          'vco3.freq': 3.75,
          'vcf.vco3': 3,
        },
        notes: {
          'vco1.pw': 'a square on the note.',
          'vcf.vco1': 'VCO 1’s level into the VCF (voltage-controlled filter).',
          'vcf.vco2': 'an octave up.',
          'vco2.pw': 'a second square.',
          'vcf.vco3': 'VCO 3’s sawtooth, the weight. These two sliders are the drawbars.',
        },
        listen:
          'hold a note and move the VCO 2 and VCO 3 (VCF AUDIO) sliders. The pitch stays, the registration changes.',
      },
      {
        title: 'A filter that does nothing',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass, but here it is set to get out of the way. An organ tone that changes as you play stops sounding like an organ.',
        set: {
          'vcf.freq': 7.3,
          'vcf.res': 1,
          'vcf.adsr': 0,
          'vcf.kbd': 10,
        },
        notes: {
          'vcf.freq': 'high, just taking the harshest top off.',
          'vcf.res': 'almost none.',
          'vcf.adsr':
            'no ADSR (attack, decay, sustain, release) envelope on the filter, on purpose. Any filter movement and the illusion goes.',
          'vcf.kbd':
            'full key tracking from the keyboard control voltage, so every note has the same colour.',
        },
        listen: 'nothing moving. The tone is the same from the start of the note to the end.',
      },
      {
        title: 'Full sustain',
        module: 'env',
        why: 'The ADSR is pre-wired to the VCA (voltage-controlled amplifier). An organ is at full volume at once, stays there and stops, so the envelope is kept as plain as possible.',
        set: {
          'adsr.a': 0.5,
          'adsr.d': 5,
          'adsr.s': 10,
          'adsr.r': 2.5,
        },
        notes: {
          'adsr.a': 'a tiny attack to take the click off.',
          'adsr.d': 'has nothing to do, because sustain is at maximum.',
          'adsr.s': 'full. Maximum sustain is what makes it an organ rather than a synth patch.',
          'adsr.r': 'a short release, so notes stop almost at once.',
        },
        listen:
          'hold a key. The default sustain of 70% left a small dip after the start; now the level stays flat.',
      },
      {
        title: 'A slow vibrato and a room',
        module: 'lfo',
        why: 'Combo organs had a vibrato switch and were usually heard through an amplifier in a room. The LFO (low-frequency oscillator, a slow wave that moves other controls) supplies the vibrato and the spring reverb the room.',
        set: {
          'vco1.fmLfo': 1.2,
          'lfo.speed': 6,
          'rev.left': 3.5,
          'rev.right': 3.5,
        },
        notes: {
          'vco1.fmLfo':
            'a small vibrato. FM means frequency modulation, here the LFO sine moving VCO 1’s pitch. Only VCO 1 is pre-wired, so VCO 2 and VCO 3 stay steady. Small amounts only.',
          'lfo.speed': 'a moderate vibrato rate.',
          'rev.right': 'some spring, summed to mono in this app.',
        },
        listen:
          'a slight wobble, a little chorus-like because only VCO 1 moves, and a short room tail when you let go.',
      },
    ],
    context: {
      'vcf.vco2': 'The upper octave: the brightness of the registration.',
      'vcf.vco3': 'The lower octave: the weight. These two sliders are the drawbars.',
      'adsr.s': 'Maximum sustain is what makes it an organ rather than a synth patch.',
      'vcf.adsr': 'Left at 0 on purpose. Any filter movement and the illusion goes.',
      'vco1.fmLfo': 'The vibrato switch. Small amounts only.',
    },
    tweaks: [
      {
        id: 'vcf.vco2',
        try: 'Raise to 8',
        hear: 'A thinner, brighter registration — closer to a transistor organ than a tonewheel one.',
      },
      {
        id: 'vco1.fmLfo',
        try: 'Raise to 3',
        hear: 'A wide, seasick vibrato of the kind that came on a foot switch.',
      },
      {
        id: 'adsr.a',
        try: 'Raise to 5',
        hear: 'The notes fade in, which no organ does. Useful, but no longer an organ.',
      },
      {
        id: 'vcf.freq',
        try: 'Lower to 6',
        hear: 'A darker, woodier organ, as though heard through a closed door.',
      },
    ],
  },
  {
    id: 'reed-oboe-lead',
    name: 'Reed Lead',
    ref: 'A thin, nasal reed voice with a little breath on the front, an early synth’s oboe',
    artist: 'Classic technique',
    tags: ['lead', 'orchestral', '70s'],
    level: 1,
    blurb: 'A thin, nasal lead voice with a little breath at the start of each note.',
    how: 'A reed instrument is a narrow pulse with a resonant peak in the middle of it. Setting the pulse to 15% supplies the thinness, resonance around 4 or 5 supplies the peak, and a short attack stands in for the moment a real reed takes to start vibrating. The vibrato has to be small: reed players use very little.',
    bpm: 88,
    riff: [
      [0, 67, 0.9],
      [1, 69, 0.45],
      [1.5, 67, 0.45],
      [2, 64, 1.4],
      [3.5, 65, 0.45],
      [4, 67, 1.9],
      [6, 62, 1.9],
    ],
    steps: [
      {
        title: 'One narrow pulse',
        module: 'osc',
        why: 'The closest single waveform to a double reed is a narrow pulse, and one oscillator is right: a reed is one player. VCO means voltage-controlled oscillator.',
        set: {
          'vco1.pw': 15,
          'vcf.vco1': 8,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.pw':
            'thin and slightly buzzy. Between 10% and 20% is oboe territory; near 50% it turns into a clarinet.',
          'vcf.vco1': 'VCO 1’s level into the VCF (voltage-controlled filter), the default.',
        },
        listen: 'a thin, buzzy tone. Sweep PULSE WIDTH up to 50 to hear it turn hollow.',
      },
      {
        title: 'A peak in the middle',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass. The cutoff sits above the note with enough resonance to emphasise one band of the tone, and that emphasis is what the ear hears as the body of an instrument.',
        set: {
          'vcf.freq': 6.48,
          'vcf.res': 4.5,
          'vcf.kbd': 8,
        },
        notes: {
          'vcf.freq':
            'where the body sits. Moving it a little changes which instrument you are imitating.',
          'vcf.res': 'the body. Too much and it honks like a kazoo.',
          'vcf.kbd':
            'key tracking from the keyboard control voltage, so the peak moves with the notes.',
        },
        listen:
          'a nasal, reedy colour. Sweep INITIAL FILTER FREQUENCY slowly to hear the character shift as the peak moves.',
      },
      {
        title: 'A breath at the start',
        module: 'env',
        why: 'A short attack stands in for the moment a real reed takes to start vibrating. The ADSR (attack, decay, sustain, release) envelope is pre-wired to the VCA (voltage-controlled amplifier) and here also nudges the filter, so the note brightens as it speaks.',
        set: {
          'vcf.adsr': 2.5,
          'adsr.a': 2.5,
          'adsr.d': 5.5,
          'adsr.s': 8,
          'adsr.r': 4,
        },
        notes: {
          'vcf.adsr': 'a small lift of the cutoff on each note.',
          'adsr.a': 'how long the note takes to speak.',
          'adsr.s': 'a gentle settle to a high held level.',
          'adsr.r': 'a short, soft end, like a player stopping the breath.',
        },
        listen: 'a slightly soft start to each note. Compare ATTACK TIME at 0, which clicks in.',
      },
      {
        title: 'A player’s vibrato',
        module: 'lfo',
        why: 'The LFO (low-frequency oscillator, a slow wave that moves other controls) adds just enough vibrato to sound like a person, and some spring gives it a room.',
        set: {
          'vco1.fmLfo': 1.5,
          'lfo.speed': 6.3,
          'rev.left': 3,
          'rev.right': 3,
        },
        notes: {
          'vco1.fmLfo':
            'vibrato depth. FM means frequency modulation, here the LFO sine moving VCO 1’s pitch. Reed players use less than you think.',
          'lfo.speed': 'a natural vibrato rate.',
          'rev.right': 'moderate spring, summed to mono in this app.',
        },
        listen:
          'on a long note the pitch wavers just enough to sound played. Raise LFO (FM) to 4 and it becomes a synth again.',
      },
    ],
    context: {
      'vco1.pw':
        'The reed. Between 10% and 20% is oboe territory; near 50% it turns into a clarinet.',
      'vcf.res': 'The body of the instrument. Too much and it honks like a kazoo.',
      'vcf.freq':
        'Where that body sits. Moving it a little changes which instrument you are imitating.',
      'adsr.a': 'How long the note takes to speak.',
      'vco1.fmLfo': 'Vibrato depth. Reed players use less than you think.',
    },
    tweaks: [
      {
        id: 'vco1.pw',
        try: 'Move to 50',
        hear: 'A hollow clarinet instead of a nasal oboe.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 7',
        hear: 'A honking, comic version of the same instrument.',
      },
      {
        id: 'vcf.kbd',
        try: 'Lower to 3',
        hear: 'High notes lose their brightness, which is what a real reed does at the top of its range.',
      },
      {
        id: 'adsr.a',
        try: 'Set to 0',
        hear: 'The note speaks instantly. More synthetic, and easier to play fast.',
      },
    ],
  },
  {
    id: 'wah-envelope-lead',
    name: 'Auto-Wah Lead',
    ref: 'A lead that opens its own filter as it plays, like a wah pedal worked by the notes in 1970s funk',
    artist: 'Classic technique',
    tags: ['lead', 'funk', '70s'],
    level: 3,
    blurb: 'A lead whose filter opens with the sound itself, like a wah pedal worked by the notes.',
    how: 'Two cables build a path the front panel cannot: the VCA output goes into the preamp, the preamp is pre-wired to the envelope follower, and the follower’s output replaces the ADSR at the filter’s CONTROL input. The filter now opens in proportion to how loud the synth is at that instant, so each note wahs itself open and shut as it rises and decays. Change the envelope and the wah changes with it.',
    bpm: 100,
    riff: [
      [0, 52, 0.45],
      [0.5, 52, 0.25],
      [1, 59, 0.45],
      [1.5, 57, 0.45],
      [2, 52, 0.45],
      [2.75, 55, 0.25],
      [3, 57, 0.9],
      [4, 52, 0.9],
    ],
    steps: [
      {
        title: 'A pulse and a sawtooth',
        module: 'osc',
        why: 'VCO 1’s pulse with VCO 3’s sawtooth an octave below gives a full tone; the wah needs harmonics to work on. VCO means voltage-controlled oscillator.',
        set: {
          'vco1.pw': 35,
          'vcf.vco1': 7,
          'vco3.freq': 3.75,
          'vcf.vco3': 5,
        },
        notes: {
          'vco1.pw': 'a little narrower than a square, with more upper harmonics.',
          'vcf.vco1': 'VCO 1’s level into the VCF (voltage-controlled filter).',
          'vco3.freq': 'an octave below.',
          'vcf.vco3': 'VCO 3’s sawtooth adds body and buzz.',
        },
        listen: 'a full, bright tone. It gets much darker in the next step.',
      },
      {
        title: 'Close the filter right down',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass. With the cutoff this low the note is nearly a thud; everything you are about to hear comes from the envelope follower opening it.',
        set: {
          'vcf.mode': '4072',
          'vcf.freq': 5.04,
          'vcf.res': 6.5,
          'vcf.kbd': 5,
        },
        notes: {
          'vcf.mode': 'the later ARP circuit, driven a little harder in this app.',
          'vcf.freq': 'the closed position of the pedal.',
          'vcf.res':
            'how vocal the wah is. This is the difference between a filter sweep and a wah.',
          'vcf.kbd': 'key tracking from the keyboard control voltage, left at its default half.',
        },
        listen: 'a dull, resonant thud of a note. Nothing opens the filter yet.',
      },
      {
        title: 'Send the output into the preamp',
        module: 'patch',
        why: 'The first cable makes the synth listen to itself. The preamp, built to lift a microphone or guitar to synth level, is pre-wired to the envelope follower, which turns loudness into a control voltage. Cable VCA OUTPUT → PREAMP INPUT: carries the finished note into the preamp. VCA means voltage-controlled amplifier, the stage that sets the volume.',
        set: {
          'pre.range': 'x10',
          'pre.gain': 3,
        },
        notes: {
          'pre.range': 'the lowest gain range; the synth’s own output is already loud.',
          'pre.gain':
            'how hard the output hits the follower. Raise it and quiet notes wah as much as loud ones.',
        },
        cables: [['j.vcaOut', 'j.preIn']],
        listen: 'no change yet. The follower is tracking every note, but its output goes nowhere.',
      },
      {
        title: 'Follower to the filter',
        module: 'patch',
        why: 'The second cable sends the follower’s voltage to the filter, in place of the ADSR (attack, decay, sustain, release) envelope that normally feeds that input. The filter now opens in proportion to how loud the synth is at that instant. ENV FOLLOWER OUTPUT → VCF CONTROL (ADSR): the loudness voltage replaces the ADSR at the filter’s control input.',
        set: {
          'vcf.adsr': 5.5,
          'envf.sens': 6,
        },
        notes: {
          'vcf.adsr':
            'with the cable in, this is the depth of the wah and the main control of the patch.',
          'envf.sens':
            'how strongly the follower reacts to level. High makes the wah snap open on every note; low makes it lean.',
        },
        cables: [['j.envfOut', 'j.vcfAdsr']],
        listen:
          'each note wahs open as it starts and closes as it fades. Move ADSR (VCF CONTROL) to 0 and back to hear the wah come and go.',
      },
      {
        title: 'Shape the notes',
        module: 'env',
        why: 'The ADSR no longer reaches the filter directly, but it still sets the volume through the VCA, and the wah follows the volume. So the envelope still shapes the wah.',
        set: {
          'adsr.a': 0,
          'adsr.d': 5,
          'adsr.s': 7,
          'adsr.r': 3,
          'rev.left': 2,
          'rev.right': 2,
        },
        notes: {
          'adsr.a': 'the note, and with it the wah, opens at once.',
          'adsr.s': 'the drop after the peak closes the wah part of the way.',
          'adsr.r': 'a short end.',
          'rev.right': 'a little spring, summed to mono in this app.',
        },
        listen:
          'sweep DECAY TIME while playing. Longer decays give a slower, lazier “wow”; a lower SUS LEVEL closes it further on held notes.',
      },
    ],
    context: {
      'vcf.adsr':
        'With the cable in, this is the depth of the wah. It is the main control of the patch.',
      'envf.sens':
        'How strongly the follower reacts to level. High settings make the wah snap open on every note; low settings make it lean.',
      'pre.gain':
        'How hard the output hits the follower. Raise it and quiet notes wah as much as loud ones.',
      'vcf.freq': 'Where the wah starts from. This is the closed position of the pedal.',
      'vcf.res': 'How vocal the wah is. This is the difference between a filter sweep and a wah.',
      'adsr.d': 'The shape of the note, and so the shape of the wah.',
    },
    tweaks: [
      {
        id: 'envf.sens',
        try: 'Sweep from 2 to 9',
        hear: 'The wah goes from a gentle lean to a hard snap on the front of each note.',
      },
      {
        id: 'vcf.res',
        try: 'Lower to 2',
        hear: 'A plain filter swell. The vocal quality of a wah is nearly all resonance.',
      },
      {
        id: 'pre.range',
        try: 'Switch to x100',
        hear: 'The follower is driven much harder, so it sits wide open and the wah flattens out.',
      },
      {
        id: 'adsr.s',
        try: 'Lower to 2',
        hear: 'Each note closes itself down after its attack — the pedal returning on its own.',
      },
    ],
  },
  {
    id: 'hannett-atmosphere',
    name: 'Cold Room Atmosphere',
    ref: 'A hollow, distant tone hanging in reverb, the cold studio air Martin Hannett gave Joy Division’s Closer',
    artist: 'Martin Hannett',
    tags: ['fx', 'ambient', 'post-punk'],
    level: 2,
    blurb: 'A hollow, distant tone that drifts in brightness and hangs in a long spring reverb.',
    how: 'A narrow pulse through a resonant filter gives a thin, hollow tone with no weight to it. The sample-and-hold picks a new random voltage about once a second, but instead of going straight to the filter it goes through the lag processor first, which smooths the steps into a slow wander. The cutoff never settles, so the tone keeps changing colour without anything obviously moving, and the spring reverb puts it at the far end of the room.',
    bpm: 52,
    riff: [
      [0, 43, 2.8],
      [3, 41, 2.8],
      [6, 46, 1.8],
    ],
    steps: [
      {
        title: 'A thin pulse',
        module: 'osc',
        why: 'The starting point is VCO 1’s narrow pulse on its own, which sounds small and far away before anything else is done to it. VCO means voltage-controlled oscillator; only VCO 1 is heard.',
        set: {
          'vco1.freq': 4.57,
          'vco1.pw': 22,
          'vcf.vco1': 6,
          'vcf.vco2': 0,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.freq': 'middle C, the default pitch.',
          'vco1.pw':
            'a narrow pulse sounds thin and nasal. At 50% it fills out and stops sounding distant.',
          'vcf.vco1': 'down from 8 into the VCF (voltage-controlled filter).',
          'vcf.vco3': 'kept out, so only the one thin voice is heard.',
        },
        listen: 'a narrow, reedy tone with little weight.',
      },
      {
        title: 'A breath of dark noise',
        module: 'mixer',
        why: 'A little noise under the tone gives the room its air.',
        set: {
          'vcf.noise': 2,
          'noise.color': 4,
        },
        notes: {
          'vcf.noise': 'the noise generator’s level into the filter.',
          'noise.color':
            'between the low rumble and pink. It takes the hiss off, leaving a dark breath rather than a bright one.',
        },
        listen: 'a soft rush under each note. Move COLOR up to 10 and it turns into a bright hiss.',
      },
      {
        title: 'Resonant, half-closed filter',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass. This step sets the point the cutoff will wander from, with resonance to give the wander something to sing on.',
        set: {
          'vcf.freq': 5.85,
          'vcf.res': 6.5,
          'vcf.kbd': 6,
          'vcf.adsr': 0,
        },
        notes: {
          'vcf.freq': 'half-closed, so the tone is dark.',
          'vcf.res': 'how strongly the tone sings at the cutoff as it drifts past the harmonics.',
          'vcf.kbd': 'key tracking from the keyboard control voltage.',
          'vcf.adsr':
            'no ADSR (attack, decay, sustain, release) envelope on the filter. The movement comes from elsewhere.',
        },
        listen: 'a dark, hollow, ringing tone that does not change yet.',
      },
      {
        title: 'Random steps through the lag processor',
        module: 'patch',
        why: 'The S&H (sample and hold) reads the noise on each clock tick and holds it: a random stepped voltage. Two cables pass it through the lag processor, a slew limiter that smooths the steps into a slow wander, and on to the filter. Cable S/H OUT → LAG IN (7): the random steps go into the lag processor. Cable LAG OUT → VCF CONTROL (VCO 2): the smoothed voltage replaces VCO 2’s sine at that filter control input.',
        set: {
          'sh.rate': 3,
          'sh.level': 7,
          'vp.lag': 9,
          'vcf.vco2cv': 5,
        },
        notes: {
          'sh.level':
            'a new random value about once a second, in fairly large steps. Keep the rate low or the drift turns into a wobble.',
          'vp.lag':
            'heavy smoothing. Low and you hear the steps jump; high and the brightness only drifts.',
          'vcf.vco2cv': 'how far the drift moves the cutoff, the depth of the whole effect.',
        },
        cables: [
          ['j.shOut', 'j.vp7'],
          ['j.lagOut', 'j.vcfVco2Cv'],
        ],
        listen: 'hold a note. The colour keeps shifting, slowly and unpredictably.',
      },
      {
        title: 'Slow in, slow out, very wet',
        module: 'env',
        why: 'The ADSR is pre-wired to the VCA (voltage-controlled amplifier), so these times shape the volume. A soft attack and a long release take the edge off every note, and a lot of spring puts it at the far end of the room.',
        set: {
          'adsr.a': 6,
          'adsr.d': 7,
          'adsr.s': 6,
          'adsr.r': 8,
          'rev.left': 7,
          'rev.right': 7,
        },
        notes: {
          'adsr.a': 'notes fade in.',
          'adsr.s': 'a slow sink to a lower held level.',
          'adsr.r': 'notes hang for seconds after you let go.',
          'rev.right': 'the size of the room. At 7 the reverb is most of what you hear.',
        },
        listen:
          'the tone arrives softly and lingers in the spring. Pull both reverb sliders down to hear how close and dry it really is.',
      },
    ],
    context: {
      'vp.lag':
        'How much the random steps are smoothed. Low and you hear them jump; high and the brightness only drifts.',
      'sh.rate':
        'How often a new random value arrives. Keep it low or the drift turns into a wobble.',
      'vcf.vco2cv':
        'How far the drift moves the cutoff. This is the depth control for the whole effect.',
      'vcf.res': 'How strongly the tone sings at the cutoff as it drifts past the harmonics.',
      'vco1.pw': 'How thin the tone is. At 50% it fills out and stops sounding distant.',
      'rev.left':
        'The size of the room. With both sliders at 7 the reverb is most of what you hear.',
    },
    tweaks: [
      {
        id: 'vp.lag',
        try: 'Lower to 4',
        hear: 'The drift turns back into audible random steps.',
      },
      {
        id: 'vcf.vco2cv',
        try: 'Raise to 8',
        hear: 'The tone swings from closed to open, more restless than atmospheric.',
      },
      {
        id: 'vcf.res',
        try: 'Push to 9',
        hear: 'The filter starts to whistle a tune of its own over the top.',
      },
      {
        id: 'rev.left',
        try: 'Take both reverb sliders to 0',
        hear: 'Dry and close, and much smaller — the spring was doing most of the work.',
      },
    ],
  },
  {
    id: 'nin-metal-hit',
    name: 'Industrial Metal Hit',
    ref: 'A dry, gritty strike on sheet metal, the kind of clang Nine Inch Nails built their industrial kits from',
    artist: 'Nine Inch Nails',
    tags: ['perc', 'industrial', 'metallic'],
    level: 2,
    blurb: 'A hard, dry strike on a sheet of metal, with grit on the front of it.',
    how: 'The ring modulator multiplies two oscillators tuned about 1.4 apart, which gives a spread of frequencies that do not line up as a note: the ear reads that as metal. A little noise adds the impact. The AR envelope drives the VCA through its linear input, and with a very short release the hit is over before it can ring, so it sounds struck rather than rung. TRIG IN makes every strike the same length however long you hold the key.',
    bpm: 132,
    riff: [
      [0, 48, 0.2],
      [1, 48, 0.2],
      [1.5, 55, 0.2],
      [2, 48, 0.2],
      [3, 43, 0.2],
      [3.5, 48, 0.2],
    ],
    steps: [
      {
        title: 'Ring modulator instead of the oscillator',
        module: 'mixer',
        why: 'The ring modulator replaces the plain oscillator as the sound source. It multiplies VCO 1’s sawtooth by VCO 2’s sine and gives the sum and difference of their pitches rather than either one. VCO means voltage-controlled oscillator; VCF, voltage-controlled filter.',
        set: {
          'vcf.vco1': 0,
          'vcf.ring': 8,
          'ring.a': 10,
          'ring.b': 10,
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.vco1':
            'takes VCO 1’s pulse out of the filter. VCO 1 keeps running and still feeds the ring modulator.',
          'vcf.ring': 'brings the ring modulator into the filter at a high level.',
          'ring.a': 'both ring modulator inputs at full.',
        },
        listen:
          'a fairly plain, bright tone. Both oscillators are still on the same pitch, so there is no metal yet. The next step fixes that.',
      },
      {
        title: 'Tune the two oscillators apart',
        module: 'osc',
        why: 'Tuning the two oscillators about 1.4 times apart makes the ring modulator’s output inharmonic: frequencies that do not line up as a note, which the ear reads as metal.',
        set: {
          'vco1.freq': 5.18,
          'vco2.freq': 5.58,
        },
        notes: {
          'vco1.freq': 'up from middle C.',
          'vco2.freq':
            'about 1.4 times VCO 1. Simple ratios sound like an organ; awkward ones sound like sheet metal. Move it a little and it becomes a different object.',
        },
        listen:
          'the tone turns clangy, with no clear note. Nudge VCO 2 FREQUENCY and hear the metal change shape.',
      },
      {
        title: 'Noise for the impact',
        module: 'mixer',
        why: 'A burst of bright noise on the front of the hit reads as the hammer, not as hiss.',
        set: {
          'vcf.noise': 4,
          'noise.color': 9,
        },
        notes: {
          'vcf.noise': 'the impact. Too much and it turns into a snare.',
          'noise.color': 'close to white, a bright hiss.',
        },
        listen:
          'a layer of hiss mixed in with the clang. It only sounds like an impact once the notes are short, two steps on.',
      },
      {
        title: 'Bright, gritty filter',
        module: 'filter',
        why: 'The filter, a 24 dB low-pass, is set open enough to let the metal through, with the ADSR (attack, decay, sustain, release) envelope putting a snap on the front.',
        set: {
          'vcf.freq': 7.08,
          'vcf.res': 4,
          'vcf.adsr': 4,
          'vcf.kbd': 3,
          'vcf.mode': '4072',
        },
        notes: {
          'vcf.freq': 'bright, with the fizziest top taken off.',
          'vcf.res': 'a moderate peak that focuses the clang.',
          'vcf.adsr': 'the snap, how far the filter opens at the moment of the strike.',
          'vcf.kbd':
            'less key tracking than the default, so the colour changes less across the keyboard.',
          'vcf.mode': 'drives the filter harder, which adds the damage. The 4012 is cleaner.',
        },
        listen: 'a brighter, grittier front edge on each note.',
      },
      {
        title: 'The AR cuts it dead',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) has two control inputs. This step moves it from the ADSR to the AR, a simpler attack-release envelope, and gives the AR a very short release. That is the difference between a strike and a bell.',
        set: {
          'vca.adsr': 0,
          'vca.ar': 10,
          'ar.a': 0,
          'ar.r': 3.5,
          'adsr.a': 0,
          'adsr.d': 3,
          'adsr.s': 0,
          'adsr.r': 3,
        },
        notes: {
          'vca.adsr': 'the ADSR no longer opens the VCA.',
          'vca.ar': 'the AR opens it fully through the linear input.',
          'ar.r':
            'an instant start and a short fall. This is the length of the hit, and what keeps it dry rather than ringing.',
          'adsr.r': 'the ADSR now only drives the filter snap, so it is made short to match.',
        },
        listen:
          'tap a key for a short, dry strike. Held down, the AR still keeps the VCA open, so the metal keeps sounding; the next step fixes that.',
      },
      {
        title: 'Fire it from TRIG IN',
        module: 'mode',
        why: 'The routing switch chooses what fires both envelopes. On TRIG IN, each key press fires one burst that rises and falls at once, however long you hold the key.',
        set: {
          'env.src': 'trig',
          'rev.left': 2,
          'rev.right': 2,
        },
        notes: {
          'env.src': 'every key press gives one identical hit, so a fast pattern stays even.',
          'rev.right': 'a little spring, summed to mono in this app.',
        },
        listen:
          'hold a key down and the hit still stops after a fraction of a second. Play a fast pattern and every strike is the same length.',
      },
    ],
    context: {
      'vco2.freq':
        'The interval between the two oscillators decides what kind of metal you are hitting. Move it a little and it becomes a different object.',
      'ar.r': 'The length of the hit. This is what keeps it dry rather than ringing.',
      'vcf.noise': 'The impact on the front. Too much and it turns into a snare.',
      'vcf.adsr': 'The snap: how far the filter opens at the moment of the strike.',
      'vcf.mode': '4072 drives the filter harder, which adds the damage. 4012 is cleaner.',
      'env.src': 'TRIG IN makes the length of the hit independent of the key.',
    },
    tweaks: [
      {
        id: 'ar.r',
        try: 'Raise to 6',
        hear: 'The sheet is left to ring: a gong rather than a hit.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 8',
        hear: 'A pitched, ringing edge appears on every strike.',
      },
      {
        id: 'vco1.freq',
        try: 'Slide between 5 and 6.5',
        hear: 'Different sizes of metal, from an oil drum to a scaffold pole.',
      },
      {
        id: 'vcf.noise',
        try: 'Raise to 8',
        hear: 'The impact swamps the metal and it turns into a harsh snare.',
      },
    ],
  },
  {
    id: 'td-slow-drone-pad',
    name: 'Slowly Opening Drone',
    ref: 'Three oscillators in one thick drone that opens and closes over seconds, as Tangerine Dream’s drones evolve',
    artist: 'Tangerine Dream',
    tags: ['drone', 'berlin', '70s'],
    level: 2,
    blurb:
      'A thick three-oscillator drone that opens and closes over about four seconds and never quite stops.',
    how: 'All three oscillators play together, slightly apart in tuning, so they beat against each other and the tone is never still. The LFO is patched as a sawtooth into the filter CONTROL input, which gives a slow rise and a sharp drop rather than a smooth wobble. The mixer’s VCF channel is raised a little, so some of the filter output reaches the outputs without passing the VCA: the drone carries on quietly between notes.',
    bpm: 48,
    riff: [
      [0, 41, 3.8],
      [4, 39, 3.8],
    ],
    steps: [
      {
        title: 'Three oscillators, slightly apart',
        module: 'osc',
        why: 'All three oscillators play together, slightly apart in tuning, so they beat against each other and the tone is never still. VCO means voltage-controlled oscillator.',
        set: {
          'vco1.freq': 4.57,
          'vco1.pw': 45,
          'vcf.vco1': 6,
          'vco2.freq': 4.57,
          'vco2.fine': 0.3,
          'vco2.pw': 55,
          'vcf.vco2': 6,
          'vco3.freq': 3.75,
          'vcf.vco3': 5,
        },
        notes: {
          'vco1.pw': 'a nearly square pulse on middle C.',
          'vco2.pw': 'a second pulse on the same pitch, with a different width.',
          'vco2.fine': 'the beating between the two pulses, and most of the movement in the tone.',
          'vcf.vco3': 'an octave below, sent as a sawtooth for weight.',
          'vcf.vco1':
            'the levels into the VCF (voltage-controlled filter). The two pulses match and the sawtooth sits a little under them.',
        },
        listen: 'hold a note. A slow, rolling beat runs through a thick, buzzy tone.',
      },
      {
        title: 'A half-closed, resonant filter',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass. The drone rests here, dark, and the LFO (low-frequency oscillator, a slow wave used to move other controls) will take it up and let it fall back.',
        set: {
          'vcf.freq': 5.67,
          'vcf.res': 5,
          'vcf.kbd': 4,
          'vcf.adsr': 0,
        },
        notes: {
          'vcf.freq': 'half-closed, so the drone is dark at rest.',
          'vcf.res': 'how much the build will sing as it passes the harmonics.',
          'vcf.kbd': 'a little less key tracking than the default.',
          'vcf.adsr':
            'no ADSR (attack, decay, sustain, release) envelope on the filter. The movement will come from the LFO.',
        },
        listen: 'a muffled, humming tone with a slight ring at the cutoff.',
      },
      {
        title: 'Patch the LFO sawtooth to the cutoff',
        module: 'patch',
        why: 'One cable brings in the LFO’s sawtooth. A sawtooth rises slowly and drops back in an instant, so the filter builds and then falls, which sounds like something building rather than swinging. Cable LFO SAW → VCF CONTROL (VCO 2): the LFO sawtooth replaces VCO 2’s sine at that filter control input.',
        set: {
          'lfo.speed': 0,
          'vcf.vco2cv': 4,
        },
        notes: {
          'lfo.speed':
            'the slowest setting, one cycle about every four seconds. This is how long each build takes.',
          'vcf.vco2cv':
            'despite its name, this slider now sets how far the LFO moves the cutoff. Small is a breath; large is a wave.',
        },
        cables: [['j.lfoSaw', 'j.vcfVco2Cv']],
        listen:
          'hold a note for ten seconds. The tone brightens slowly, then drops back dark, again and again.',
      },
      {
        title: 'Nothing sharp anywhere',
        module: 'env',
        why: 'The ADSR is pre-wired to the VCA (voltage-controlled amplifier), so these times shape the volume. With nothing sharp anywhere, notes overlap instead of starting and stopping.',
        set: {
          'adsr.a': 7,
          'adsr.d': 8,
          'adsr.s': 9,
          'adsr.r': 9,
        },
        notes: {
          'adsr.a': 'notes fade in.',
          'adsr.s': 'a very slow, slight sink after the peak.',
          'adsr.r':
            'how long a note takes to disappear. Long enough that one note is still fading as the next arrives.',
        },
        listen:
          'play a note, let go, and play another. The first is still fading under the second.',
      },
      {
        title: 'Let some through the mixer',
        module: 'mixer',
        why: 'The mixer’s VCF channel takes the filter output straight to the outputs, bypassing the VCA. That is the bed underneath: it never stops, whatever the keys do.',
        set: {
          'mix.vcf': 2.5,
          'mix.vca': 8,
          'rev.left': 5,
          'rev.right': 5,
        },
        notes: {
          'mix.vcf':
            'the continuous bed. At 0 the drone stops when you let go; raise it and it hums on.',
          'mix.vca': 'the normal level of played notes, left at the default.',
          'rev.right': 'plenty of spring, summed to mono in this app.',
        },
        listen:
          'let go of every key. A quiet drone carries on, still rising and falling with the LFO. Play again and the notes swell up out of it.',
      },
    ],
    context: {
      'mix.vcf':
        'The continuous bed. At 0 the drone stops when you let go; raise it and it hums on.',
      'lfo.speed':
        'How long each build takes. At the bottom of the slider it is about four seconds.',
      'vcf.vco2cv': 'How far each build travels. Small is a breath; large is a wave.',
      'vco2.fine':
        'The beating between the two pulses, and most of the movement in the tone itself.',
      'adsr.r':
        'How long a note takes to disappear. Long enough and one note is still fading as the next arrives.',
      'vcf.res': 'How much the build sings as it passes the harmonics.',
    },
    tweaks: [
      {
        id: 'mix.vcf',
        try: 'Raise to 5',
        hear: 'The bed becomes as loud as the notes, and the patch turns into a continuous drone you play over.',
      },
      {
        id: 'lfo.speed',
        try: 'Raise to 3',
        hear: 'The builds arrive every second: a pulse rather than a swell.',
      },
      {
        id: 'vco3.freq',
        try: 'Lower to 2.9',
        hear: 'A deeper foundation under the drone.',
      },
      {
        id: 'vcf.vco2cv',
        try: 'Raise to 8',
        hear: 'Each build opens the filter right up, so the drone roars and falls back.',
      },
    ],
  },
  {
    id: 'jarre-sweep-pad',
    name: 'Rising Noise Sweep',
    ref: 'Each note swells out of a resonant band of noise climbing across it, a Jean-Michel Jarre sweep',
    artist: 'Jean-Michel Jarre',
    tags: ['pad', 'ambient', '70s'],
    level: 2,
    blurb: 'Each note swells out of nothing as a resonant band of noise climbs across it.',
    how: 'Noise and a pulse wave go into the filter together. The filter starts almost shut and the ADSR opens it a long way over about half a second, with high resonance, so what you hear is a whistling band climbing through the noise. The same slow envelope opens the VCA, so the note arrives at the same time as the sweep, and the spring reverb keeps it going after the key is let go.',
    bpm: 60,
    riff: [
      [0, 48, 3.8],
      [4, 53, 3.8],
    ],
    steps: [
      {
        title: 'Noise and a pulse together',
        module: 'mixer',
        why: 'Noise and a pulse wave go into the filter together. The noise is what the sweep is heard on; the pulse underneath gives it a pitch, so it belongs to the note you played. VCO means voltage-controlled oscillator.',
        set: {
          'vcf.noise': 6,
          'noise.color': 6,
          'vcf.vco1': 4,
          'vco1.pw': 50,
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.noise': 'how much of the sweep is noise rather than tone.',
          'noise.color':
            'between pink and white. Darker noise sounds like wind, brighter like steam.',
          'vcf.vco1':
            'down from 8, so the pulse sits under the noise in the VCF (voltage-controlled filter).',
          'vco1.pw': 'a square, hollow and even.',
        },
        listen: 'a hiss with a soft note inside it.',
      },
      {
        title: 'Nearly shut, very resonant',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass. It starts nearly shut, and high resonance turns the band it lets through into a whistle rather than a general brightening.',
        set: {
          'vcf.freq': 4.38,
          'vcf.res': 7,
          'vcf.kbd': 5,
        },
        notes: {
          'vcf.freq': 'nearly shut. The sweep starts here.',
          'vcf.res':
            'how narrow and whistly the band is. Lower it and the noise just gets brighter instead.',
          'vcf.kbd': 'key tracking from the keyboard control voltage, at its default half.',
        },
        listen: 'a dark rumble with a faint ring low down. Most of the hiss is gone.',
      },
      {
        title: 'Let the envelope carry it up',
        module: 'env',
        why: 'The ADSR (attack, decay, sustain, release) envelope carries the cutoff up. It is also pre-wired to the VCA (voltage-controlled amplifier), so the note fades in while the sweep climbs.',
        set: {
          'vcf.adsr': 6,
          'adsr.a': 7,
          'adsr.d': 8,
          'adsr.s': 5,
          'adsr.r': 8,
        },
        notes: {
          'vcf.adsr': 'how far the sweep climbs, the main control of the sound.',
          'adsr.a': 'how long the climb takes. Shorter turns the swell into a whoosh.',
          'adsr.r': 'a slow fall back from the top.',
          'adsr.s': 'where the sweep settles while the key is held.',
          'adsr.d': 'the sweep sinks slowly after you let go.',
        },
        listen:
          'hold a key. A whistling band rises out of nothing through the noise, then drifts slowly back down.',
      },
      {
        title: 'Wash it out',
        module: 'fx',
        why: 'Plenty of spring reverb keeps the sweep going past the end of the note.',
        set: {
          'rev.left': 6,
          'rev.right': 6,
        },
        notes: {
          'rev.right':
            'a lot of spring, summed to mono in this app. Its metallic splash adds to the whistle.',
        },
        listen:
          'let go of the key. The release and the spring tail carry the sound on for several seconds.',
      },
    ],
    context: {
      'vcf.adsr': 'How far the sweep climbs. This is the main control of the sound.',
      'adsr.a': 'How long the climb takes. Shorter turns the swell into a whoosh.',
      'vcf.res':
        'How narrow and whistly the band is. Lower it and the noise just gets brighter instead.',
      'vcf.noise': 'How much of the sweep is noise rather than tone.',
      'noise.color': 'Darker noise sounds like wind, brighter noise like steam.',
      'adsr.s': 'Where the sweep settles while the key is held.',
    },
    tweaks: [
      {
        id: 'adsr.a',
        try: 'Shorten to 4',
        hear: 'A fast whoosh on the front of each note instead of a slow swell.',
      },
      {
        id: 'vcf.res',
        try: 'Push to 9.5',
        hear: 'The band sings a note of its own as it climbs.',
      },
      {
        id: 'vcf.vco1',
        try: 'Lower to 0',
        hear: 'Noise only: a pure sweep with no pitch in it.',
      },
      {
        id: 'vcf.adsr',
        try: 'Lower to 3',
        hear: 'A short, gentle lift rather than a climb across the whole range.',
      },
    ],
  },
  {
    id: 'arp-cowbell',
    name: 'Electronic Cowbell',
    ref: 'Two clashing square waves cut short: the electronic cowbell of 1970s and 1980s drum machines',
    artist: 'Classic technique',
    tags: ['perc', 'electro', '80s'],
    level: 1,
    blurb: 'Two square waves a clashing interval apart, cut off short.',
    how: 'A cowbell is two pitches close enough to fight with each other. Two pulse waves tuned to an interval that is not a simple ratio give exactly that, and a fast envelope with no sustain stops them before they turn into a chord. TRIG IN makes every hit the same length however long you hold the key.',
    bpm: 120,
    riff: [
      [0, 60, 0.2],
      [0.75, 60, 0.2],
      [1.5, 60, 0.2],
      [2.5, 60, 0.2],
      [3, 60, 0.2],
    ],
    steps: [
      {
        title: 'Two pulses, a clashing interval apart',
        module: 'osc',
        why: 'A cowbell is two pitches close enough to fight with each other. Two square waves tuned to an interval that is not a simple ratio give exactly that. VCO means voltage-controlled oscillator.',
        set: {
          'vco1.freq': 5.42,
          'vco1.pw': 50,
          'vcf.vco1': 7,
          'vco2.freq': 5.88,
          'vco2.pw': 50,
          'vcf.vco2': 7,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.freq': 'the lower pitch, and the pitch of the whole thing.',
          'vco2.freq':
            'the upper pitch. Neither is a harmonic of the other, which is why it clangs instead of ringing. Simple ratios sound like an organ chord.',
          'vco2.pw': 'two squares, hollow and bright.',
          'vcf.vco2': 'both into the VCF (voltage-controlled filter) at equal level.',
        },
        listen:
          'a harsh, clashing two-note tone. The keyboard moves both oscillators together, so the interval stays the same everywhere.',
      },
      {
        title: 'Open filter, no sweep',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass. A cowbell is all upper middle, so the filter stays fairly open and lets the two pitches do the work.',
        set: {
          'vcf.freq': 7.34,
          'vcf.res': 3,
          'vcf.adsr': 0,
          'vcf.kbd': 4,
        },
        notes: {
          'vcf.freq': 'open. Lower it for a duller, wooden block.',
          'vcf.res': 'a small peak.',
          'vcf.adsr': 'no sweep from the ADSR (attack, decay, sustain, release) envelope.',
          'vcf.kbd': 'a little less key tracking than the default.',
        },
        listen:
          'the clash stays bright and steady. Try INITIAL FILTER FREQUENCY at 6 for a woodblock.',
      },
      {
        title: 'Cut it short',
        module: 'env',
        why: 'The ADSR is pre-wired to the VCA (voltage-controlled amplifier), so here it sets the length of the hit. Any longer and the two pitches settle into a chord.',
        set: {
          'adsr.a': 0,
          'adsr.d': 3.8,
          'adsr.s': 0,
          'adsr.r': 3.8,
        },
        notes: {
          'adsr.a': 'instant.',
          'adsr.r': 'the length of the hit. Longer turns it into a two-note stab.',
          'adsr.s': 'nothing is held, however long the key is down.',
          'adsr.d': 'matches the decay, so letting go early still gives the same tail.',
        },
        listen: 'a short, dry “tonk”. Raise DECAY TIME and hear it turn into a chord.',
      },
      {
        title: 'Fire it from TRIG IN',
        module: 'mode',
        why: 'The routing switch chooses what fires the envelopes. On TRIG IN, each key press fires one burst that rises and falls straight away, so every hit is identical, which is what a drum part needs.',
        set: {
          'env.src': 'trig',
          'rev.left': 1.5,
          'rev.right': 1.5,
        },
        notes: {
          'env.src': 'the envelope ignores how long you hold the key.',
          'rev.right': 'a touch of spring, summed to mono in this app.',
        },
        listen: 'play a pattern with some keys held and some tapped. Every hit comes out the same.',
      },
    ],
    context: {
      'vco2.freq':
        'The interval, and so the character. Simple ratios sound like an organ chord; awkward ones sound like metal.',
      'adsr.d': 'The length of the hit. Longer turns it into a two-note stab.',
      'vcf.freq': 'How bright the bell is. Lower it for a duller, wooden block.',
      'vco1.freq': 'The pitch of the whole thing. The keyboard moves both oscillators together.',
      'env.src': 'TRIG IN keeps every hit the same, whatever you do with the key.',
    },
    tweaks: [
      {
        id: 'vco2.freq',
        try: 'Move between 5.6 and 6.1',
        hear: 'Every position is a different bell; some settings sound like a car horn.',
      },
      {
        id: 'adsr.d',
        try: 'Raise to 5.5',
        hear: 'A ringing two-tone stab rather than a cowbell.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 7',
        hear: 'A sharper, more electronic ting.',
      },
      {
        id: 'vcf.noise',
        try: 'Raise to 3',
        hear: 'A rougher, dirtier bell with a rattle on the front.',
      },
    ],
  },
  {
    id: 'arp-electro-tom',
    name: 'Falling Electronic Tom',
    ref: 'A round, low electronic tom whose pitch falls away as it fades',
    artist: 'Classic technique',
    tags: ['perc', 'electro', '70s'],
    level: 1,
    blurb: 'A round, low tom whose pitch drops away as it fades.',
    how: 'The ADSR is pre-wired to VCO 1’s pitch, so with its slider part way up the note starts a few semitones high and falls as the envelope decays. A dark filter keeps it round, and a touch of noise gives the beater. The VCA is driven from the AR instead of the ADSR, which lets the length of the drum be set separately from the length of the pitch fall.',
    bpm: 108,
    riff: [
      [0, 45, 0.3],
      [1.5, 45, 0.3],
      [2, 40, 0.3],
      [3, 47, 0.3],
      [3.5, 45, 0.3],
    ],
    steps: [
      {
        title: 'One pulse, low and round',
        module: 'osc',
        why: 'One square wave tuned low gives a hollow, drum-like body once the filter has taken the top off. VCO means voltage-controlled oscillator.',
        set: {
          'vco1.freq': 4.36,
          'vco1.pw': 50,
          'vcf.vco1': 8,
          'vcf.vco2': 0,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.freq': 'the pitch the tom lands on. The keyboard tunes it as you play.',
          'vco1.pw': 'a square.',
          'vcf.vco1': 'the default level into the VCF (voltage-controlled filter).',
          'vcf.vco2': 'kept out.',
        },
        listen: 'a plain, hollow note. It becomes a drum over the next steps.',
      },
      {
        title: 'Drop the pitch on each hit',
        module: 'mod',
        why: 'The ADSR (attack, decay, sustain, release) envelope is pre-wired to VCO 1’s pitch through ADSR (FM); FM means frequency modulation, here simply moving the pitch. Each hit starts high and falls as the envelope decays.',
        set: {
          'vco1.fmAdsr': 3.5,
          'adsr.a': 0,
          'adsr.d': 4,
          'adsr.s': 0,
          'adsr.r': 4,
        },
        notes: {
          'vco1.fmAdsr': 'the size of the pitch drop. A little is a tom; a lot is a laser.',
          'adsr.a': 'the pitch jumps up at once.',
          'adsr.r': 'how fast the pitch falls back.',
          'adsr.s':
            'the pitch falls as soon as it has risen. That is what makes it a drum and not a note.',
          'adsr.d':
            'once TRIG IN is on, the envelope goes straight into its release, so this becomes the slider that sets the fall.',
        },
        listen:
          'a downward “dooo” on each note. The ADSR still drives the volume too, so the notes are short.',
      },
      {
        title: 'Dark filter, small beater',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass. It keeps the drum round rather than buzzy, and a little noise gives the stick hitting the skin.',
        set: {
          'vcf.freq': 6.15,
          'vcf.res': 3,
          'vcf.adsr': 2,
          'vcf.kbd': 5,
          'vcf.noise': 1.5,
        },
        notes: {
          'vcf.freq': 'how round or buzzy the drum is.',
          'vcf.res': 'a small peak.',
          'vcf.adsr': 'a slight snap of brightness at the start.',
          'vcf.kbd': 'key tracking left at its default.',
          'vcf.noise': 'the beater on the front of each hit.',
        },
        listen: 'a rounder, darker tom with a small click of noise.',
      },
      {
        title: 'The AR sets the length',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) has two control inputs. This step moves it from the ADSR to the AR, a simpler attack-release envelope, so the length of the drum is set apart from the pitch fall.',
        set: {
          'vca.adsr': 0,
          'vca.ar': 10,
          'ar.a': 0,
          'ar.r': 5,
        },
        notes: {
          'vca.adsr': 'the ADSR stops opening the VCA and now only drives pitch and filter.',
          'vca.ar': 'the AR opens it fully through the linear input.',
          'ar.r': 'an instant start and a 270 ms fade. This is the length of the drum.',
        },
        listen:
          'the tom now rings on after the pitch has dropped. Hold a key and it sustains; the next step stops that.',
      },
      {
        title: 'Fire it from TRIG IN',
        module: 'mode',
        why: 'The routing switch chooses what fires both envelopes. On TRIG IN, each key press fires one burst that rises and falls at once, so each hit is the same however long you hold the key.',
        set: {
          'env.src': 'trig',
          'rev.left': 2,
          'rev.right': 2,
        },
        notes: {
          'env.src': 'the ADSR goes straight into its release, and the AR fires and falls.',
          'rev.right': 'a little spring, summed to mono in this app.',
        },
        listen: 'play a fill down a few keys. Every tom drops in pitch and fades the same way.',
      },
    ],
    context: {
      'vco1.fmAdsr': 'The size of the pitch drop. A little is a tom; a lot is a laser.',
      'adsr.r':
        'How fast the pitch falls. With TRIG IN the envelope goes straight into its release, so this is the slider to move.',
      'ar.r': 'The length of the drum, set separately from the pitch fall.',
      'vco1.freq': 'The pitch the tom lands on. The keyboard tunes it as you play.',
      'vcf.freq': 'How round or how buzzy the drum is.',
      'vcf.noise': 'The beater on the front of each hit.',
    },
    tweaks: [
      {
        id: 'ar.r',
        try: 'Raise to 7',
        hear: 'A long floor tom with a tail you can hear falling.',
      },
      {
        id: 'vco1.fmAdsr',
        try: 'Raise to 6',
        hear: 'A syndrum-style dive rather than a drum.',
      },
      {
        id: 'vcf.freq',
        try: 'Raise to 7',
        hear: 'A hard, clicky electronic tom instead of a round one.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 7',
        hear: 'The body takes on a pitched ring, closer to a timbale.',
      },
    ],
  },
  {
    id: 'arp-noise-hat',
    name: 'Noise Hi-Hat',
    ref: 'Nothing but a tight tick of bright noise, which is all a synth needs to make a hi-hat',
    artist: 'Classic technique',
    tags: ['perc', 'electro', '80s'],
    level: 1,
    blurb: 'A tight tick of bright noise, with nothing else in it at all.',
    how: 'The oscillators are taken out of the filter altogether and only the noise generator is left. The filter sits high with some resonance, which gives the noise a metallic edge instead of a plain hiss. The AR envelope drives the VCA with a very short release, and that release time is the only difference between a closed hat and an open one.',
    bpm: 120,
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
        title: 'Noise only',
        module: 'mixer',
        why: 'The oscillators come out of the filter and only the noise generator is left. There is no pitch in a hi-hat.',
        set: {
          'vcf.vco1': 0,
          'vcf.vco2': 0,
          'vcf.vco3': 0,
          'vcf.noise': 9,
          'noise.color': 10,
        },
        notes: {
          'vcf.vco1':
            'all three VCOs (voltage-controlled oscillators) out of the VCF (voltage-controlled filter).',
          'vcf.noise': 'the noise generator into the filter. This is the level of the hat.',
          'noise.color':
            'white noise, the brightest setting. Turn it down and the hat gets duller and heavier.',
        },
        listen: 'each key gives a burst of plain hiss.',
      },
      {
        title: 'High and slightly resonant',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass. Set high with some resonance, it turns the noise into a tick with a metallic edge instead of a plain hiss.',
        set: {
          'vcf.freq': 8.55,
          'vcf.res': 5,
          'vcf.kbd': 0,
          'vcf.adsr': 0,
        },
        notes: {
          'vcf.freq': 'how bright the hat is. Lower it and it turns into a shaker.',
          'vcf.res': 'the metallic edge. At 0 it is plain noise.',
          'vcf.kbd': 'no key tracking, so every key gives the same hat.',
          'vcf.adsr': 'no sweep from the ADSR (attack, decay, sustain, release) envelope.',
        },
        listen: 'a thinner, brighter hiss with a slight ring at the top.',
      },
      {
        title: 'A very short AR',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) is moved from the ADSR to the AR, a simpler attack-release envelope, and the release is cut right back. That one slider is the difference between a closed and an open hat.',
        set: {
          'vca.adsr': 0,
          'vca.ar': 10,
          'ar.a': 0,
          'ar.r': 2.2,
          'adsr.s': 7,
          'adsr.r': 3,
        },
        notes: {
          'vca.adsr': 'the ADSR no longer opens the VCA.',
          'vca.ar': 'the AR opens it fully through the linear input.',
          'ar.a': 'instant.',
          'ar.r': 'closed or open. Around 2 is a tick; past 5 it is a wash.',
        },
        listen:
          'a quick tap gives a tick. Holding the key still holds the hat open, until the next step.',
      },
      {
        title: 'Fire it from TRIG IN',
        module: 'mode',
        why: 'On TRIG IN the routing switch makes each key press fire one burst that rises and falls at once. A hat has to be identical every time, whatever the key does.',
        set: {
          'env.src': 'trig',
          'out.phones': 9,
          'rev.left': 1,
          'rev.right': 1,
        },
        notes: {
          'env.src': 'every hit is the same length.',
          'out.phones': 'raises your listening level from 7; it does not change the sound.',
          'rev.right': 'a trace of spring, summed to mono in this app.',
        },
        listen:
          'play steady eighth notes and the ticks are even and tight. Raise REL TIME (AR) to 5 for an open hat.',
      },
    ],
    context: {
      'ar.r': 'Closed or open. Around 2 is a tick; past 5 it is a wash.',
      'vcf.freq': 'How bright the hat is. Lower it and it turns into a shaker.',
      'vcf.res': 'The metallic edge. At 0 it is plain noise.',
      'vcf.noise': 'The level of the hat.',
      'noise.color': 'White noise up here; turn it down and the hat gets duller and heavier.',
    },
    tweaks: [
      {
        id: 'ar.r',
        try: 'Raise to 6',
        hear: 'An open hat, ringing on into the next beat.',
      },
      {
        id: 'vcf.res',
        try: 'Push to 9',
        hear: 'The noise takes on a pitch: more of a metal ting than a hat.',
      },
      {
        id: 'vcf.freq',
        try: 'Lower to 6',
        hear: 'A duller, sandier tick, closer to a brushed snare.',
      },
      {
        id: 'vcf.vco1',
        try: 'Raise to 3 with VCO 1 up high',
        hear: 'A pitched tick underneath the noise, like a rim.',
      },
    ],
  },
  {
    id: 'arp-handclap',
    name: 'Repeat Handclap',
    ref: 'Stuttered noise with a short room on the end, the many-handed clap of early drum machines',
    artist: 'Classic technique',
    tags: ['perc', 'electro', '80s'],
    level: 2,
    blurb: 'A stuttered burst of noise with a short room on the end: several hands, not one.',
    how: 'A handclap is not one sound but several a few hundredths of a second apart, followed by a short room. REPEAT on KYBD re-fires the envelopes at the LFO speed for as long as a key is held, so with the LFO at the top of its range each key press gives a rapid burst of bursts. The filter keeps the noise in the upper middle where hands live, and the spring reverb supplies the room.',
    bpm: 118,
    riff: [
      [1, 60, 0.25],
      [3, 60, 0.25],
      [5, 60, 0.25],
      [7, 60, 0.25],
    ],
    steps: [
      {
        title: 'Noise only, in the upper middle',
        module: 'mixer',
        why: 'A handclap is mostly noise in a narrow band, so the oscillator comes out and the noise goes up.',
        set: {
          'vcf.vco1': 0,
          'vcf.noise': 9,
          'noise.color': 9,
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.vco1':
            'takes VCO 1 (voltage-controlled oscillator 1) out of the VCF (voltage-controlled filter).',
          'vcf.noise': 'the noise generator into the filter at a high level.',
          'noise.color': 'close to white, a bright hiss.',
        },
        listen: 'a plain burst of hiss on each key.',
      },
      {
        title: 'A resonant band',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass. Resonance at about 1.8 kHz narrows the hiss into the crack of a palm.',
        set: {
          'vcf.freq': 6.96,
          'vcf.res': 6.5,
          'vcf.kbd': 0,
          'vcf.adsr': 0,
        },
        notes: {
          'vcf.freq': 'where the hands sit. Higher is a sharper, smaller clap.',
          'vcf.res': 'how narrow the crack is.',
          'vcf.kbd': 'no key tracking, so every key gives the same clap.',
          'vcf.adsr': 'no sweep from the ADSR (attack, decay, sustain, release) envelope.',
        },
        listen: 'the hiss gains a hollow, papery ring in the middle.',
      },
      {
        title: 'A very short envelope',
        module: 'env',
        why: 'The ADSR is pre-wired to the VCA (voltage-controlled amplifier), so it sets the length of each burst. Each one has to be over before the next starts, or they run together into a hiss.',
        set: {
          'adsr.a': 0,
          'adsr.d': 2.4,
          'adsr.s': 0,
          'adsr.r': 2.4,
        },
        notes: {
          'adsr.a': 'instant.',
          'adsr.r': 'the length of each burst inside the clap.',
          'adsr.s': 'nothing is held.',
          'adsr.d': 'matches the decay.',
        },
        listen: 'each key press is now a single, short tick of noise.',
      },
      {
        title: 'Repeat at the top of the LFO range',
        module: 'mode',
        why: 'A handclap is several bursts a few hundredths of a second apart. REPEAT on KYBD re-fires the envelopes at the LFO speed for as long as a key is held; LFO means low-frequency oscillator, the slow wave whose speed also sets the repeat rate.',
        set: {
          'kbd.repeat': 'kybd',
          'lfo.speed': 10,
        },
        notes: {
          'kbd.repeat':
            're-fires the envelopes while the key is held. On OFF you get one lonely tick.',
          'lfo.speed':
            'the top of the range, bursts about four hundredths of a second apart, which is where a clap lives. Lower it and the clap turns into a ratchet.',
        },
        listen:
          'a short key press gives a rapid flutter of ticks. Hold the key and the flutter keeps going, so play it short.',
      },
      {
        title: 'A short room',
        module: 'fx',
        why: 'The spring reverb is the room the hands are clapping in, and it fills the gap after the bursts stop.',
        set: {
          'rev.left': 4,
          'rev.right': 4,
          'out.phones': 9,
        },
        notes: {
          'rev.right':
            'a medium amount of spring, summed to mono in this app. Without it the clap sounds like it is happening in a cupboard.',
          'out.phones': 'raises your listening level from 7; it does not change the sound.',
        },
        listen:
          'a short splash after each clap. Take both reverb sliders to 0 to hear how dry and small the bursts are.',
      },
    ],
    context: {
      'lfo.speed': 'How close together the bursts are. Lower it and the clap turns into a ratchet.',
      'kbd.repeat': 'KYBD is what makes the burst. Set it to OFF and you get one lonely tick.',
      'adsr.d': 'The length of each burst inside the clap.',
      'rev.left': 'The room. Without it the clap sounds like it is happening in a cupboard.',
      'vcf.freq': 'Where the hands sit. Higher is a sharper, smaller clap.',
      'vcf.res': 'How narrow the crack is.',
    },
    tweaks: [
      {
        id: 'lfo.speed',
        try: 'Lower to 7',
        hear: 'The bursts separate into a rattle or a ratchet.',
      },
      {
        id: 'rev.left',
        try: 'Take both reverb sliders to 7',
        hear: 'A huge gated-sounding clap in a hall.',
      },
      {
        id: 'adsr.d',
        try: 'Raise to 4',
        hear: 'The bursts overlap into a single noisy crash.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 9',
        hear: 'A thinner, more electronic clap with a pitch to it.',
      },
    ],
  },
  {
    id: 'arp-snare',
    name: 'Synth Snare',
    ref: 'A crack of noise over a short, falling body: a snare drum built from a synthesiser',
    artist: 'Classic technique',
    tags: ['perc', 'electro', '80s'],
    level: 1,
    blurb: 'A crack of noise over a short, falling body.',
    how: 'A snare is noise for the wires and a low tone for the drum itself. Both go into the filter at once: the noise gives the crack, and a pulse wave with a small pitch drop from the ADSR gives the body underneath. One short envelope shapes the pair, so they start and stop together.',
    bpm: 120,
    riff: [
      [1, 50, 0.25],
      [3, 50, 0.25],
      [5, 50, 0.25],
      [6.5, 50, 0.25],
      [7, 50, 0.25],
    ],
    steps: [
      {
        title: 'Noise and a low pulse together',
        module: 'mixer',
        why: 'A snare is noise for the wires and a tone for the drum itself. Both go into the filter together, and the balance between these sliders is most of the sound. VCO means voltage-controlled oscillator.',
        set: {
          'vcf.noise': 7,
          'noise.color': 9,
          'vcf.vco1': 4,
          'vco1.freq': 4.84,
          'vco1.pw': 50,
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.noise': 'the wires. Raise it for a wetter, hissier snare.',
          'noise.color': 'close to white, a bright hiss.',
          'vcf.vco1':
            'the body of the drum, down from 8 into the VCF (voltage-controlled filter). Raise it and the snare turns into a tom.',
          'vco1.freq': 'the pitch of the body.',
          'vco1.pw': 'a square, hollow and drum-like.',
        },
        listen: 'a note buried in hiss. It only becomes a snare once the envelope is short.',
      },
      {
        title: 'A small drop on the body',
        module: 'mod',
        why: 'The ADSR (attack, decay, sustain, release) envelope is pre-wired to VCO 1’s pitch through the ADSR (FM) slider; FM means frequency modulation, here simply moving the pitch. A little makes the body fall away, which stops it sounding like a held note.',
        set: {
          'vco1.fmAdsr': 2,
        },
        notes: {
          'vco1.fmAdsr': 'how far the body falls. Too much and it becomes a tom with a dive.',
        },
        listen:
          'each note jumps up a little and eases back as the envelope falls. The drop gets quicker once the decay is shortened, two steps on.',
      },
      {
        title: 'Filter it to a crack',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass. Around 2 kHz with a little resonance, it keeps the crack and takes the hiss off the top.',
        set: {
          'vcf.freq': 7.08,
          'vcf.res': 4,
          'vcf.kbd': 3,
          'vcf.adsr': 2,
        },
        notes: {
          'vcf.freq': 'where the crack sits. Higher is tighter and more modern.',
          'vcf.res': 'a small peak that gives the crack some ring.',
          'vcf.kbd':
            'less key tracking from the keyboard control voltage, so the snare changes less across the keyboard.',
          'vcf.adsr': 'a small flick of brightness at the start of each hit.',
        },
        listen: 'the top-end fizz softens and the hiss sounds more like snare wires.',
      },
      {
        title: 'Short, with no sustain',
        module: 'env',
        why: 'The ADSR is pre-wired to the VCA (voltage-controlled amplifier) as well as the pitch and the filter, so one short envelope shapes noise and body together: they start and stop as one.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4.2,
          'adsr.s': 0,
          'adsr.r': 4.2,
        },
        notes: {
          'adsr.a': 'instant.',
          'adsr.r': 'the length of the hit. Most of it is over in the first tenth of a second.',
          'adsr.s': 'nothing is held, so the drum always dies away.',
          'adsr.d': 'matches the decay.',
        },
        listen:
          'a short “tshk” with a small falling tone under it. Raise NOISE GEN (VCF AUDIO) or VCO 1 (VCF AUDIO) to hear the balance shift.',
      },
      {
        title: 'Fire it from TRIG IN',
        module: 'mode',
        why: 'The routing switch chooses what fires the envelopes. On TRIG IN, each key press fires one burst that rises and falls at once, so every hit is the same length.',
        set: {
          'env.src': 'trig',
          'out.phones': 9,
          'rev.left': 2.5,
          'rev.right': 2.5,
        },
        notes: {
          'env.src': 'identical hits, whatever the key does.',
          'out.phones': 'raises your listening level from 7; it does not change the sound.',
          'rev.right': 'a little spring for the room, summed to mono in this app.',
        },
        listen:
          'play a backbeat on two and four. Every snare is the same, with a short spring tail.',
      },
    ],
    context: {
      'vcf.noise': 'The wires. Raise it for a wetter, hissier snare.',
      'vcf.vco1': 'The body of the drum. Raise it and the snare turns into a tom.',
      'adsr.d': 'The length of the hit.',
      'vco1.fmAdsr': 'How far the body falls. Too much and it becomes a tom with a dive.',
      'vcf.freq': 'Where the crack sits. Higher is tighter and more modern.',
    },
    tweaks: [
      {
        id: 'vcf.vco1',
        try: 'Lower to 0',
        hear: 'Wires only: a rimshot or a brush rather than a snare.',
      },
      {
        id: 'adsr.d',
        try: 'Raise to 5.5',
        hear: 'A loose, ringing snare with the wires buzzing on.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 8',
        hear: 'A pitched, gated-sounding snare with an electronic edge.',
      },
      {
        id: 'vcf.freq',
        try: 'Lower to 6',
        hear: 'A deeper, duller snare, further back in the room.',
      },
    ],
  },
  {
    id: 'thunder-storm',
    name: 'Distant Thunder',
    ref: 'Noise that cracks, rumbles and dies into the spring, a 1970s radio-drama thunderstorm',
    artist: 'Classic technique',
    tags: ['fx', 'ambient', '70s'],
    level: 2,
    blurb: 'A low roll of noise that cracks, rumbles and dies away into the spring.',
    how: 'The noise generator is turned down to its lowest colour, where it is mostly slow movement rather than hiss, and driven into the 4072 filter. The ADSR opens the cutoff quickly and then closes it over several seconds, which is the difference between the crack and the roll that follows it. Both reverb sliders are near the top: the spring’s own rattle is a large part of what makes this sound like weather.',
    bpm: 40,
    riff: [
      [0, 36, 3.8],
      [4, 33, 3.8],
    ],
    steps: [
      {
        title: 'Low-frequency noise, on its own',
        module: 'mixer',
        why: 'With COLOR right down, the noise generator gives slow, heavy movement instead of hiss. That is the rumble; there is no oscillator in this sound.',
        set: {
          'vcf.vco1': 0,
          'vcf.noise': 10,
          'noise.color': 1,
          'noise.level': 10,
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.vco1':
            'takes VCO 1 (voltage-controlled oscillator 1) out of the VCF (voltage-controlled filter).',
          'vcf.noise': 'noise into the filter at full level.',
          'noise.color':
            'near the low end. At 1 it is all rumble; past 5 it turns into rain and wind.',
          'noise.level': 'the noise generator’s own output at full.',
        },
        listen: 'a dark, rolling rush while a key is held.',
      },
      {
        title: 'Dark filter, driven hard',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass. A low cutoff keeps the rumble in the chest, and the 4072 circuit thickens it.',
        set: {
          'vcf.freq': 4.26,
          'vcf.res': 4.5,
          'vcf.kbd': 2,
          'vcf.mode': '4072',
        },
        notes: {
          'vcf.freq': 'how close the storm is. Higher is overhead; lower is a long way off.',
          'vcf.res': 'a moderate peak that gives the rumble some body.',
          'vcf.kbd': 'very little key tracking, so the key you press barely matters.',
          'vcf.mode':
            'the thicker, dirtier circuit, driven harder in this app. It suits this better than the 4012.',
        },
        listen: 'a deep, muffled rumble with little high end left.',
      },
      {
        title: 'Crack, then roll',
        module: 'env',
        why: 'The ADSR (attack, decay, sustain, release) envelope throws the filter open for the crack and closes it over several seconds for the roll. It also drives the VCA (voltage-controlled amplifier), so the volume follows the same shape.',
        set: {
          'vcf.adsr': 5,
          'adsr.a': 1.5,
          'adsr.d': 9,
          'adsr.s': 3,
          'adsr.r': 9,
        },
        notes: {
          'vcf.adsr': 'the size of the crack at the start.',
          'adsr.a': 'fast, so the crack is sudden.',
          'adsr.r': 'how long the roll takes to die away.',
          'adsr.s': 'a low rumble is left while the key is held.',
          'adsr.d': 'the roll keeps fading after you let go.',
        },
        listen:
          'a bright burst of noise, then a long, darkening roll. Hold the key for a few seconds to hear all of it.',
      },
      {
        title: 'Drown it in spring',
        module: 'fx',
        why: 'The spring reverb’s rattle is what turns a filtered noise swell into thunder.',
        set: {
          'rev.left': 8,
          'rev.right': 8,
        },
        notes: {
          'rev.right':
            'both sliders high, summed to mono in this app. At this level the spring is doing half the work.',
        },
        listen:
          'the crack now sets off a metallic, rattling tail. Pull the sliders down and it is just filtered noise again.',
      },
    ],
    context: {
      'noise.color':
        'How heavy the weather is. At 1 it is all rumble; past 5 it turns into rain and wind.',
      'vcf.adsr': 'The size of the crack at the start.',
      'adsr.d': 'How long the roll takes to die away.',
      'vcf.freq': 'How close the storm is. Higher is overhead; lower is a long way off.',
      'rev.left': 'The sky. At this level the spring is doing half the work.',
      'vcf.mode': '4072 is the thicker, dirtier circuit and suits this better.',
    },
    tweaks: [
      {
        id: 'noise.color',
        try: 'Raise to 6',
        hear: 'Rain and wind arrive over the rumble.',
      },
      {
        id: 'adsr.a',
        try: 'Set to 0',
        hear: 'A sharp crack of lightning right on top of you.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 8',
        hear: 'The rumble takes on a pitch, which sounds more like an explosion than weather.',
      },
      {
        id: 'rev.left',
        try: 'Take both reverb sliders to 2',
        hear: 'A dry, close rumble — more machinery than sky.',
      },
    ],
  },
  {
    id: 'gong-ring-drone',
    name: 'Ring-Mod Gong',
    ref: 'A heavy metallic strike that keeps ringing and shifting while held, an electronic gong or tam-tam',
    artist: 'Classic technique',
    tags: ['drone', 'metallic', '70s'],
    level: 2,
    blurb:
      'A heavy metallic strike that keeps ringing and shifting for as long as the key is held.',
    how: 'Two low oscillators about 1.4 apart go into the ring modulator, which multiplies them and leaves only their sum and difference: a mass of frequencies that belong to no note. A short attack takes the click off the strike, a high sustain lets it carry on ringing, and VCO 2’s sine is also fed to the cutoff at audio rate, which adds the rasp a large sheet of metal has when it is still moving.',
    bpm: 44,
    riff: [
      [0, 36, 3.9],
      [4, 31, 3.9],
    ],
    steps: [
      {
        title: 'Ring modulator instead of the oscillators',
        module: 'mixer',
        why: 'The ring modulator replaces the oscillators as the sound source. It multiplies VCO 1’s sawtooth by VCO 2’s sine and leaves only their sum and difference. VCO means voltage-controlled oscillator; VCF, voltage-controlled filter.',
        set: {
          'vcf.vco1': 0,
          'vcf.ring': 8,
          'ring.a': 10,
          'ring.b': 10,
          'ring.mode': 'audio',
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.vco1': 'takes VCO 1’s pulse out of the filter. It still feeds the ring modulator.',
          'vcf.ring': 'brings the ring modulator into the filter.',
          'ring.a': 'both inputs at full.',
          'ring.mode':
            'the normal ring-mod setting. DC only matters when one input is moving slowly.',
        },
        listen:
          'a plain, bright tone for now, because both oscillators are still on the same pitch.',
      },
      {
        title: 'Two low oscillators, badly matched',
        module: 'osc',
        why: 'The two oscillators are tuned about 1.4 apart. The further the ratio is from a simple fraction, the less it sounds like a note and the more it sounds like metal. Around 117 Hz on those low notes. This is the size and shape of the gong; every position gives a different piece of metal.',
        set: {
          'vco1.freq': 4.84,
          'vco2.freq': 5.25,
        },
        notes: {
          'vco2.freq':
            'the reading on middle C. The low notes this sound is played on bring it down to around 82 Hz.',
        },
        listen:
          'play low on the keyboard. The tone turns into a dark, clangy mass with no clear pitch.',
      },
      {
        title: 'Open, with a rasp',
        module: 'filter',
        why: 'The filter, a 24 dB low-pass, is left fairly open so the metal comes through. VCO 2’s sine also reaches the cutoff, and at audio rate a small amount roughens the tone rather than wobbling it.',
        set: {
          'vcf.freq': 6.75,
          'vcf.res': 4,
          'vcf.kbd': 6,
          'vcf.adsr': 3,
          'vcf.vco2cv': 1.5,
        },
        notes: {
          'vcf.freq': 'how bright the metal is. Lower it for a deeper tam-tam.',
          'vcf.res': 'a moderate peak.',
          'vcf.kbd': 'key tracking from the keyboard control voltage.',
          'vcf.adsr': 'the ADSR (attack, decay, sustain, release) envelope brightens the strike.',
          'vcf.vco2cv': 'the rasp. A little roughens the tone; past 3 it turns into a growl.',
        },
        listen:
          'a gritty, buzzing edge on the metal. Take VCO 2 (VCF CONTROL) to 0 and back to hear it.',
      },
      {
        title: 'Struck, then held',
        module: 'env',
        why: 'The ADSR drives the VCA (voltage-controlled amplifier) as well as the filter. A short attack takes the click off, and a high sustain keeps the gong going while the key is down instead of dying away.',
        set: {
          'adsr.a': 1.5,
          'adsr.d': 8,
          'adsr.s': 6,
          'adsr.r': 9,
        },
        notes: {
          'adsr.a': 'just enough to soften the strike.',
          'adsr.d': 'a slow fall from the strike.',
          'adsr.s':
            'how much of the strike is left while the key is held. At 0 it dies away like a bell.',
          'adsr.r': 'how long the gong takes to disappear after you let go.',
        },
        listen:
          'hold a low key. The strike settles into a long, ringing hum; let go and it fades over several seconds.',
      },
      {
        title: 'A big room',
        module: 'fx',
        why: 'Plenty of spring reverb, so the metal keeps moving after the key is let go.',
        set: {
          'rev.left': 7,
          'rev.right': 7,
        },
        notes: {
          'rev.right':
            'a big spring, summed to mono in this app. The spring’s own ringing adds to the metal.',
        },
        listen:
          'a long, splashy tail under the release. Strike again before it ends and the two overlap.',
      },
    ],
    context: {
      'vco2.freq':
        'The size and shape of the gong. Every position gives a different piece of metal.',
      'vcf.vco2cv': 'The rasp. A little roughens the tone; past 3 it turns into a growl.',
      'adsr.s':
        'How much of the strike is left while the key is held. At 0 it dies away like a bell.',
      'adsr.r': 'How long the gong takes to disappear after you let go.',
      'vcf.freq': 'How bright the metal is. Lower it for a deeper tam-tam.',
      'ring.mode': 'AUDIO is right here. DC only matters when one input is moving slowly.',
    },
    tweaks: [
      {
        id: 'adsr.s',
        try: 'Set to 0',
        hear: 'A struck gong that fades on its own, whatever the key does.',
      },
      {
        id: 'vcf.vco2cv',
        try: 'Raise to 4',
        hear: 'A hard growl on top of the metal, like a gong being scraped.',
      },
      {
        id: 'vco1.freq',
        try: 'Lower to 2.6',
        hear: 'A much larger piece of metal, deeper and slower.',
      },
      {
        id: 'vcf.adsr',
        try: 'Raise to 6',
        hear: 'A brighter, more violent strike at the start.',
      },
    ],
  },
  {
    id: 'underwater-bubbles',
    name: 'Underwater Bubbles',
    ref: 'Small blips that rise and pop by themselves, underwater bubbles as 1970s film sound made them',
    artist: 'Classic technique',
    tags: ['fx', 'ambient', '70s'],
    level: 2,
    blurb: 'Small rising blips that arrive and pop on their own, with no key held at all.',
    how: 'REPEAT on AUTO fires the envelopes from the LFO with no key held, so the sound plays itself. Each firing gets a short rise in pitch from the ADSR — a bubble goes up, not down — and a small amount of the sample-and-hold, also pre-wired to VCO 1, moves each one to a slightly different pitch. A dark resonant filter and plenty of reverb put it all under water.',
    bpm: 60,
    riff: [
      [0, 60, 3.8],
      [4, 55, 3.8],
    ],
    steps: [
      {
        title: 'A soft, dark tone',
        module: 'osc',
        why: 'A square wave through a nearly closed, resonant filter has no edge to it, which is what a bubble needs. VCO means voltage-controlled oscillator; VCF, voltage-controlled filter.',
        set: {
          'vco1.freq': 4.84,
          'vco1.pw': 50,
          'vcf.vco1': 7,
          'vcf.freq': 5.46,
          'vcf.res': 7,
          'vcf.kbd': 6,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.freq': 'the centre pitch of the bubbles.',
          'vco1.pw': 'a square, hollow and round.',
          'vcf.vco1': 'VCO 1’s level into the filter.',
          'vcf.freq': 'nearly closed. This is how deep under the surface you are.',
          'vcf.res': 'the hollow ring on each blip. KYBD CV (VCF CONTROL) 6: key tracking.',
        },
        listen: 'a dark, hollow, ringing tone.',
      },
      {
        title: 'Each blip rises',
        module: 'mod',
        why: 'The ADSR (attack, decay, sustain, release) envelope is pre-wired to VCO 1’s pitch through ADSR (FM); FM means frequency modulation, here simply bending the pitch. With no sustain, each note gets a quick rise and fall, and the rise is what makes it a bubble rather than a drip.',
        set: {
          'vco1.fmAdsr': 2.5,
          'adsr.a': 0,
          'adsr.d': 3.6,
          'adsr.s': 0,
          'adsr.r': 3.6,
        },
        notes: {
          'vco1.fmAdsr':
            'how far each bubble rises. Small amounts sound like water; large ones sound like a game.',
          'adsr.a': 'the pitch moves at once.',
          'adsr.r': 'pitch and volume fall back within a tenth of a second.',
          'adsr.d': 'matches the decay.',
        },
        listen:
          'each key now gives a short “bloop”. The ADSR also drives the VCA (voltage-controlled amplifier), so each one is short.',
      },
      {
        title: 'Not all the same size',
        module: 'mod',
        why: 'The S&H (sample and hold) takes a reading of noise on each clock tick and holds it, a random stepped voltage. It is already wired to VCO 1’s pitch, so a small amount moves each bubble to its own pitch without turning it into a random melody.',
        set: {
          'vco1.fmSh': 1.5,
          'sh.rate': 6,
          'sh.level': 6,
        },
        notes: {
          'vco1.fmSh': 'how different the bubbles are from each other in pitch.',
          'sh.rate': 'a new random value about four times a second.',
          'sh.level': 'the size of the random steps, before the slider above scales them.',
        },
        listen: 'play repeated notes on one key. Each bloop lands at a slightly different pitch.',
      },
      {
        title: 'Let it play itself',
        module: 'mode',
        why: 'REPEAT on AUTO fires the envelopes from the LFO (low-frequency oscillator) with no key held, so the sound plays itself. The LFO speed is now the rate the bubbles arrive.',
        set: {
          'kbd.repeat': 'auto',
          'lfo.speed': 6,
        },
        notes: {
          'kbd.repeat':
            'on KYBD the bubbles would only come while you hold a key; on AUTO they keep coming.',
          'lfo.speed':
            'how often a bubble arrives. The LFO sine is also wired to VCO 1’s pitch, but that slider is at 0.',
        },
        listen:
          'take your hands off the keys. Bubbles keep arriving by themselves, each at a slightly different pitch.',
      },
      {
        title: 'Put it under water',
        module: 'fx',
        why: 'A wet spring is most of what sells it as being under the surface, together with the dark filter from the first step.',
        set: {
          'rev.left': 6,
          'rev.right': 6,
        },
        notes: {
          'rev.right': 'plenty of spring, summed to mono in this app.',
        },
        listen:
          'each bloop now has a wobbly, splashy tail. Pull both sliders down and the bubbles sound dry and electronic.',
      },
    ],
    context: {
      'kbd.repeat':
        'AUTO is what makes the bubbles arrive without a key. On KYBD they only come while you hold one.',
      'lfo.speed': 'How often a bubble arrives.',
      'vco1.fmAdsr':
        'How far each bubble rises. Small amounts sound like water; large ones sound like a game.',
      'vco1.fmSh': 'How different the bubbles are from each other in pitch.',
      'vcf.freq': 'How deep under the surface you are.',
      'vcf.res': 'The hollow ring on each blip.',
    },
    tweaks: [
      {
        id: 'lfo.speed',
        try: 'Raise to 8',
        hear: 'A stream of bubbles rather than the occasional one.',
      },
      {
        id: 'vco1.fmSh',
        try: 'Raise to 4',
        hear: 'The bubbles spread out into a random melody.',
      },
      {
        id: 'vcf.freq',
        try: 'Raise to 6',
        hear: 'Nearer the surface: brighter, and more like a game than a film.',
      },
      {
        id: 'vco1.fmAdsr',
        try: 'Set to 0',
        hear: 'Flat blips with no rise — a clock or a machine instead of water.',
      },
    ],
  },
  {
    id: 'alarm-siren',
    name: 'Two-Tone Klaxon',
    ref: 'A hard two-note alarm flipping on and on, the alert klaxon of a 1970s sci-fi starship',
    artist: 'Classic technique',
    tags: ['fx', 'sci-fi', '70s'],
    level: 1,
    blurb: 'A hard two-note alarm that flips between its pitches, on and on.',
    how: 'VCO 1’s LFO input is normally fed by the LFO’s sine, which gives a smooth vibrato. One cable replaces it with the LFO’s square wave, and a square only has two values: the pitch stops sliding and starts flipping. The LFO speed is the alarm rate, and the LFO (FM) slider is the interval between the two notes.',
    bpm: 60,
    riff: [
      [0, 69, 3.8],
      [4, 67, 3.8],
    ],
    steps: [
      {
        title: 'A bright, narrow pulse',
        module: 'osc',
        why: 'A 35% pulse is thin and piercing, which is what an alarm needs to cut through. VCO means voltage-controlled oscillator.',
        set: {
          'vco1.freq': 5.38,
          'vco1.pw': 35,
          'vcf.vco1': 8,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.freq': 'an octave above middle C.',
          'vco1.pw': 'narrower than a square, more piercing. At 50% it is rounder and less urgent.',
          'vcf.vco1': 'the default level into the VCF (voltage-controlled filter).',
        },
        listen: 'a bright, slightly nasal tone an octave up.',
      },
      {
        title: 'Filter out of the way',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass, but nothing should soften this sound, so it is opened up with a little resonance for bite.',
        set: {
          'vcf.freq': 7.9,
          'vcf.res': 3,
          'vcf.kbd': 6,
          'vcf.adsr': 0,
        },
        notes: {
          'vcf.freq': 'above the default. This is how harsh the alarm is.',
          'vcf.res': 'a small peak for bite.',
          'vcf.kbd': 'key tracking from the keyboard control voltage.',
          'vcf.adsr': 'no sweep from the ADSR (attack, decay, sustain, release) envelope.',
        },
        listen: 'a harder, buzzier tone than before.',
      },
      {
        title: 'Patch the LFO square to VCO 1',
        module: 'patch',
        why: 'VCO 1’s LFO input is normally fed by the LFO’s sine, which gives a smooth vibrato; LFO means low-frequency oscillator, a slow wave used to move other controls. One cable swaps in the LFO’s square wave, which has only two values, so the pitch flips instead of sliding. Cable LFO SQUARE → VCO 1 FM (LFO): the square replaces the sine at VCO 1’s LFO input. FM means frequency modulation, here moving the pitch.',
        set: {
          'vco1.fmLfo': 4,
          'lfo.speed': 4,
        },
        notes: {
          'vco1.fmLfo':
            'the interval between the two notes. Around 4 is the classic pair; small amounts sound like a European siren, large ones like an arcade machine.',
          'lfo.speed':
            'how fast it flips. Above about 7 it stops being two notes and becomes a buzz.',
        },
        cables: [['j.lfoSq', 'j.vco1Lfo']],
        listen: 'hold a key. The pitch jumps between two notes, over and over.',
      },
      {
        title: 'Hold it on',
        module: 'env',
        why: 'The ADSR is pre-wired to the VCA (voltage-controlled amplifier). Full sustain and a quick attack mean the alarm simply runs for as long as the key is down.',
        set: {
          'adsr.a': 1,
          'adsr.d': 5,
          'adsr.s': 10,
          'adsr.r': 3,
          'rev.left': 2,
          'rev.right': 2,
        },
        notes: {
          'adsr.a': 'a fast start, just soft enough to avoid a click.',
          'adsr.d': 'has nothing to do with sustain at full.',
          'adsr.s': 'full sustain keeps it running while the key is held.',
          'adsr.r': 'it stops soon after you let go.',
          'rev.right': 'a little spring, summed to mono in this app.',
        },
        listen:
          'no drop in level after the start. The default 70% sustain left a small dip; now the alarm stays at full while you hold.',
      },
    ],
    context: {
      'vco1.fmLfo':
        'The interval between the two notes. Around 4 is the classic pair; small amounts sound like a European siren, large ones like an arcade machine.',
      'lfo.speed':
        'How fast the alarm flips. Above about 7 it stops being two notes and becomes a buzz.',
      'vco1.pw': 'How piercing the tone is. At 50% it is rounder and less urgent.',
      'vcf.freq': 'How harsh the alarm is.',
      'adsr.s': 'Full sustain keeps it running while the key is held.',
    },
    tweaks: [
      {
        id: 'lfo.speed',
        try: 'Lower to 2',
        hear: 'A slow, heavy two-tone alarm, like a ship.',
      },
      {
        id: 'vco1.fmLfo',
        try: 'Raise to 7',
        hear: 'A wide leap between the two notes: an arcade alarm rather than a klaxon.',
      },
      {
        id: 'vco1.fmSh',
        try: 'Raise to 3',
        hear: 'Random pitches join the flip, turning the alarm into a malfunction.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 8 and lower the cutoff to 6',
        hear: 'A thinner, nastier alarm with a resonant whistle on it.',
      },
    ],
  },
  {
    id: 'tape-rewind',
    name: 'Tape Rewind Squeal',
    ref: 'A fluttering squeal sliding down with hiss behind it, like tape spooling back at speed',
    artist: 'Classic technique',
    tags: ['fx', 'tape', '70s'],
    level: 2,
    blurb: 'A high fluttering squeal that slides down the keyboard, with hiss behind it.',
    how: 'Three things make a tape machine sound like a tape machine: a high tone, a fast flutter on it, and tape hiss. The LFO is pushed near the top of its range and used as vibrato, which at that speed is not vibrato any more but a warble. A little noise is the hiss. Portamento is set long, so a fast run of notes is heard as one continuous slide rather than separate pitches.',
    bpm: 100,
    riff: [
      [0, 84, 0.4],
      [0.5, 79, 0.4],
      [1, 74, 0.4],
      [1.5, 67, 0.4],
      [2, 60, 0.4],
      [2.5, 55, 0.9],
      [4, 84, 0.4],
      [4.5, 72, 0.4],
      [5, 60, 1.4],
    ],
    steps: [
      {
        title: 'A high, thin tone with hiss',
        module: 'osc',
        why: 'A narrow pulse high up, with a little bright noise behind it for the tape itself. VCO means voltage-controlled oscillator.',
        set: {
          'vco1.freq': 6.14,
          'vco1.pw': 30,
          'vcf.vco1': 7,
          'vcf.noise': 3,
          'noise.color': 10,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.freq': 'high up.',
          'vco1.pw': 'thin and squealy.',
          'vcf.vco1': 'VCO 1’s level into the VCF (voltage-controlled filter).',
          'vcf.noise': 'the tape hiss. Raise it for an older, dirtier machine.',
          'noise.color': 'white, the brightest hiss.',
        },
        listen: 'a high, thin tone with hiss behind it.',
      },
      {
        title: 'Bright filter that follows the notes',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass, kept bright. High key tracking keeps the squeal equally bright as the pitch falls, so it sounds like one machine rather than a filter closing.',
        set: {
          'vcf.freq': 8.16,
          'vcf.res': 4,
          'vcf.kbd': 8,
          'vcf.adsr': 0,
        },
        notes: {
          'vcf.freq': 'very open, so the squeal stays bright.',
          'vcf.res': 'a moderate peak for edge.',
          'vcf.kbd':
            'key tracking from the keyboard control voltage. The brightness follows the pitch as it falls.',
          'vcf.adsr': 'no sweep from the ADSR (attack, decay, sustain, release) envelope.',
        },
        listen: 'play high and low. The squeal keeps about the same brightness everywhere.',
      },
      {
        title: 'Flutter, not vibrato',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator) is pushed near the top of its range and used on VCO 1’s pitch. At that speed it is far too fast to hear as vibrato; it becomes the flutter of tape across a head.',
        set: {
          'lfo.speed': 9,
          'vco1.fmLfo': 2.5,
        },
        notes: {
          'lfo.speed': 'the flutter rate. Below about 7 it turns back into vibrato.',
          'vco1.fmLfo':
            'how much flutter. FM means frequency modulation, here the LFO moving the pitch. A lot sounds like a damaged machine.',
        },
        listen:
          'hold a note and hear a fast, rough warble. Lower LFO SPEED slowly to hear it turn into ordinary vibrato.',
      },
      {
        title: 'Join the notes together',
        module: 'glide',
        why: 'A long portamento smears a fast descending run into one continuous fall: the sound of the reel slowing down.',
        set: {
          'porta.on': true,
          'porta.amount': 6,
        },
        notes: {
          'porta.on': 'the pitch slides from note to note.',
          'porta.amount':
            'a long slide. At 0 you hear separate notes; set high, it is one long fall.',
        },
        listen:
          'play a quick run from the top of the keyboard down. You hear one sweeping squeal, not separate notes.',
      },
      {
        title: 'Hold it open',
        module: 'env',
        why: 'The ADSR is pre-wired to the VCA (voltage-controlled amplifier). Full sustain and a quick attack keep the sound continuous, so the slide is never interrupted.',
        set: {
          'adsr.a': 0,
          'adsr.d': 5,
          'adsr.s': 10,
          'adsr.r': 4,
          'rev.left': 2,
          'rev.right': 2,
        },
        notes: {
          'adsr.a': 'instant.',
          'adsr.s': 'full sustain, so there is no dip.',
          'adsr.r': 'a short tail after you let go.',
          'rev.right': 'a little spring, summed to mono in this app.',
        },
        listen:
          'play the run legato, each note overlapping the next. With TRIG MODE on SINGLE the envelope does not restart, so the whole run is one unbroken squeal.',
      },
    ],
    context: {
      'porta.amount':
        'How smeared the run is. At 0 you hear separate notes; high up it is one long fall.',
      'lfo.speed': 'The flutter rate. Lower it below about 7 and it turns back into vibrato.',
      'vco1.fmLfo': 'How much flutter. A lot sounds like a damaged machine.',
      'vcf.noise': 'Tape hiss. Raise it for an older, dirtier machine.',
      'vcf.kbd': 'High key tracking keeps the brightness with the pitch as it falls.',
    },
    tweaks: [
      {
        id: 'lfo.speed',
        try: 'Lower to 6',
        hear: 'A slower, sicker wobble: a machine with a bent spindle.',
      },
      {
        id: 'porta.amount',
        try: 'Lower to 2',
        hear: 'The separate notes come back and it sounds played rather than mechanical.',
      },
      {
        id: 'vco1.fmLfo',
        try: 'Raise to 5',
        hear: 'A violent warble, closer to chewed tape.',
      },
      {
        id: 'vcf.noise',
        try: 'Raise to 7',
        hear: 'Hiss takes over, as though the tape has no signal on it.',
      },
    ],
  },
  {
    id: 'heartbeat-pulse',
    name: 'Heartbeat',
    ref: 'Two soft, low thumps close together with no click, the heartbeat of film and radio drama',
    artist: 'Classic technique',
    tags: ['perc', 'ambient', 'cinematic'],
    level: 2,
    blurb: 'Two soft low thumps, close together, with no click on the front.',
    how: 'A heartbeat is a very low tone with no attack at all. VCO 1 sits near 60 Hz, the filter is shut down to about 120 Hz so almost nothing but the fundamental survives, and the VCA is driven by the AR envelope with a slow enough attack to take the click off the front. TRIG IN makes each thump identical; the pairs come from playing two notes close together.',
    bpm: 60,
    riff: [
      [0, 36, 0.2],
      [0.35, 33, 0.2],
      [2, 36, 0.2],
      [2.35, 33, 0.2],
      [4, 36, 0.2],
      [4.35, 33, 0.2],
    ],
    steps: [
      {
        title: 'One very low pulse',
        module: 'osc',
        why: 'A heartbeat is a very low tone with no attack at all, and one square wave supplies it. VCO means voltage-controlled oscillator.',
        set: {
          'vco1.freq': 4.47,
          'vco1.pw': 50,
          'vcf.vco1': 9,
          'vcf.vco2': 0,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.freq':
            'the reading on middle C. The low notes this sound is played on bring it down to about 60 Hz, where a pulse is felt more than heard. Lower is a bigger body.',
          'vco1.pw': 'a square.',
          'vcf.vco1': 'a little above the default into the VCF (voltage-controlled filter).',
          'vcf.vco2': 'kept out.',
        },
        listen: 'play two octaves below middle C for a deep, buzzy note.',
      },
      {
        title: 'Shut the filter down',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass, shut right down. A cutoff near 120 Hz removes everything except the fundamental, which is what makes it a thump rather than a note.',
        set: {
          'vcf.freq': 3.78,
          'vcf.res': 2,
          'vcf.kbd': 3,
          'vcf.adsr': 0,
        },
        notes: {
          'vcf.freq': 'how much tone is left. Raise it and it turns into a kick drum.',
          'vcf.res': 'a slight peak.',
          'vcf.kbd': 'little key tracking.',
          'vcf.adsr': 'no sweep from the ADSR (attack, decay, sustain, release) envelope.',
        },
        listen:
          'on low notes, a soft, round hum with no buzz. On small speakers it can be hard to hear.',
      },
      {
        title: 'No click on the front',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) is switched from the ADSR to the AR, a simpler attack-release envelope, on its linear input. A slightly slowed attack stops each thump starting with a click.',
        set: {
          'vca.adsr': 0,
          'vca.ar': 10,
          'ar.a': 3,
          'ar.r': 4.5,
        },
        notes: {
          'vca.adsr': 'the ADSR no longer opens the VCA.',
          'vca.ar': 'the AR opens it fully through the linear input.',
          'ar.a':
            'the softness of the front. At 0 you get a click, which sounds like a drum instead of a heart.',
          'ar.r': 'the length of each thump.',
        },
        listen:
          'tap a low key twice quickly for a “lub-dub”. Held keys still sustain, until the next step.',
      },
      {
        title: 'Fire it from TRIG IN',
        module: 'mode',
        why: 'The routing switch chooses what fires the envelopes. On TRIG IN, each press gives one identical thump, so the pairs stay even.',
        set: {
          'env.src': 'trig',
          'adsr.a': 0,
          'adsr.s': 0,
          'adsr.r': 3,
        },
        notes: {
          'env.src': 'the AR rises and falls on each press, however long the key is held.',
          'adsr.s':
            'the ADSR no longer reaches the VCA or the filter here, so this only tidies it up; you will not hear a change.',
        },
        listen:
          'play pairs of notes close together, then a pause. Every thump is the same length and softness.',
      },
      {
        title: 'A little room',
        module: 'fx',
        why: 'A little spring suggests a space around the heartbeat, without being heard as reverb.',
        set: {
          'rev.left': 3,
          'rev.right': 3,
        },
        notes: {
          'rev.right':
            'moderate spring, summed to mono in this app. This is how far away the listener is; more pushes it further off.',
        },
        listen:
          'a faint tail after each thump. Pull both sliders down and the beat sounds closer and drier.',
      },
    ],
    context: {
      'ar.a':
        'The softness of the front. At 0 you get a click, which sounds like a drum instead of a heart.',
      'ar.r': 'The length of each thump.',
      'vcf.freq': 'How much tone is left. Raise it and it turns into a kick drum.',
      'vco1.freq': 'The pitch. Lower is a bigger body.',
      'rev.left': 'How far away the listener is.',
    },
    tweaks: [
      {
        id: 'ar.a',
        try: 'Set to 0',
        hear: 'A click appears and it becomes a kick drum.',
      },
      {
        id: 'ar.r',
        try: 'Raise to 6.5',
        hear: 'Long, slow thumps that run into each other.',
      },
      {
        id: 'vcf.freq',
        try: 'Raise to 5',
        hear: 'The tone comes through and it turns into a low pulsing note.',
      },
      {
        id: 'vcf.noise',
        try: 'Raise to 2',
        hear: 'A breath of noise on each beat, like a stethoscope.',
      },
    ],
  },
  {
    id: 'eno-triangle-pad',
    name: 'Soft Triangle Pad',
    ref: 'Two triangle waves fading evenly in and out, soft as the synth in Brian Eno’s "2/2" from Music for Airports',
    artist: 'Brian Eno',
    tags: ['pad', 'ambient', 'gentle', 'soft', '70s'],
    level: 2,
    blurb:
      'A soft, rounded pad from two triangle waves, fading in and out evenly with nothing sharp in it.',
    how: 'The filter’s pre-wired inputs carry two pulses and a sawtooth, which are all bright. VCO 2 and VCO 3 also have triangle outputs on the panel, and a triangle has only a few quiet harmonics, so two cables swap the bright waves for soft ones. The two are tuned a few cents apart and beat slowly. The VCA is opened by the AR envelope through its linear input instead of the ADSR: a linear fade rises and falls at an even rate, which suits a pad better than the quicker drop of the exponential input.',
    bpm: 50,
    riff: [
      [0, 60, 3.8],
      [4, 57, 3.8],
      [8, 65, 3.8],
      [12, 64, 3.8],
    ],
    steps: [
      {
        title: 'Take VCO 1 out, raise VCO 2 and VCO 3',
        module: 'mixer',
        why: 'The filter’s pre-wired audio inputs carry two pulses and a sawtooth, all bright. This step takes VCO 1 out and raises VCO 2 and VCO 3 ready for their triangles. VCO means voltage-controlled oscillator; VCF, voltage-controlled filter.',
        set: {
          'vcf.vco1': 0,
          'vcf.vco2': 5,
          'vcf.vco3': 3.5,
        },
        notes: {
          'vcf.vco1': 'VCO 1 has no triangle output, so it is left out.',
          'vcf.vco2': 'VCO 2’s level into the filter. It will be the louder of the two voices.',
          'vcf.vco3': 'kept below VCO 2, so the beating later never cancels the sound completely.',
        },
        listen:
          'for now you hear VCO 2’s pulse and VCO 3’s sawtooth, bright and buzzy. The cables come next.',
      },
      {
        title: 'Patch the two triangles in',
        module: 'patch',
        why: 'Each cable goes from an oscillator’s TRI output to its own audio input on the filter, replacing the wave normally wired there. A triangle has only a few quiet harmonics, so the buzz goes and a soft, flute-like tone is left. Cable VCO 2 TRI → VCF AUDIO (VCO 2): VCO 2’s triangle replaces its pulse. Cable VCO 3 TRI → VCF AUDIO (VCO 3): VCO 3’s triangle replaces its sawtooth.',
        set: {},
        cables: [
          ['j.vco2tri', 'j.vcfVco2'],
          ['j.vco3tri', 'j.vcfVco3'],
        ],
        listen:
          'the tone goes from buzzy to soft and round. Pull one cable out to hear the bright wave come back.',
      },
      {
        title: 'The same note, a few cents apart',
        module: 'osc',
        why: 'Both oscillators play the same note, and a little FINE TUNE on VCO 3 makes the pair beat slowly. The unequal levels from the first step mean the beat dips the volume without ever cancelling it.',
        set: {
          'vco2.freq': 4.57,
          'vco3.freq': 4.57,
          'vco3.fine': 0.1,
        },
        notes: {
          'vco3.freq': 'both on middle C.',
          'vco3.fine':
            'a few cents sharp. Close to the centre is a slow swell; further out is a faster wobble.',
        },
        listen: 'hold a note. The volume rises and dips about once every second or two.',
      },
      {
        title: 'A low, flat filter',
        module: 'filter',
        why: 'The filter is a 24 dB low-pass. There is not much to remove from a triangle: a cutoff near 1 kHz takes off the little edge it has, and resonance stays low so nothing whistles.',
        set: {
          'vcf.freq': 6.27,
          'vcf.res': 1,
          'vcf.kbd': 6,
          'vcf.adsr': 0,
        },
        notes: {
          'vcf.freq':
            'the little brightness the triangles have. Lower it and the pad becomes almost a sine.',
          'vcf.res': 'almost none.',
          'vcf.kbd': 'key tracking from the keyboard control voltage.',
          'vcf.adsr': 'no ADSR (attack, decay, sustain, release) envelope on the filter.',
        },
        listen: 'only a small softening, because the triangles were already soft.',
      },
      {
        title: 'Let the AR envelope open the VCA',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) is opened by the AR envelope through its linear input instead of the ADSR. A linear fade rises and falls at an even rate, which suits a pad better than the exponential input, whose fall drops away faster at the end.',
        set: {
          'vca.adsr': 0,
          'vca.ar': 10,
          'ar.a': 6.8,
          'ar.r': 7.5,
          'ar.time': '2',
          'adsr.s': 7,
          'adsr.r': 3,
        },
        notes: {
          'vca.adsr': 'the ADSR no longer opens the VCA.',
          'vca.ar': 'the AR, a simple attack-release envelope, opens it fully.',
          'ar.r': 'how long each note takes to arrive and to leave.',
          'ar.time':
            'doubles both times, to about a second in and several seconds out. It is the quickest way to slow a whole envelope down.',
        },
        listen:
          'each note fades in and out evenly. The release is long enough that the VCA never closes between the notes of this phrase.',
      },
      {
        title: 'Spring reverb',
        module: 'fx',
        why: 'The spring reverb carries each note over the start of the next.',
        set: {
          'rev.left': 5,
          'rev.right': 5,
        },
        notes: {
          'rev.right': 'plenty of spring, summed to mono in this app.',
        },
        listen:
          'play slow, spaced notes. The spring tail fills the gaps, and the slow beating carries on inside it.',
      },
    ],
    context: {
      'vcf.vco2':
        'The level of VCO 2’s triangle, now that the cable has replaced its pulse. It is the louder of the two voices.',
      'vcf.vco3':
        'The level of VCO 3’s triangle. Kept below VCO 2 so the beating never cancels the sound completely.',
      'vco3.fine':
        'How fast the two triangles beat. Close to the centre is a slow swell; further out is a faster wobble.',
      'vcf.freq':
        'The little brightness the triangles have. Lower it and the pad becomes almost a sine.',
      'vca.ar':
        'The AR is on the VCA’s linear input, which fades at an even rate. The ADSR’s exponential input drops away faster at the end of a note.',
      'ar.a': 'How long each note takes to arrive, about a second here with TIME FACTOR on x2.',
      'ar.r':
        'How long each note takes to leave. It is long enough that the VCA never closes between the notes of this phrase.',
      'ar.time':
        'x2 doubles the AR’s attack and release. It is the quickest way to slow a whole envelope down.',
    },
    tweaks: [
      {
        id: 'vco3.fine',
        try: 'Move between 0.05 and 0.6',
        hear: 'The beating goes from a slow swell to a quick flutter.',
      },
      {
        id: 'vcf.vco1',
        try: 'Raise to 3',
        hear: 'VCO 1’s pulse comes back under the triangles and the pad gets a reedy edge.',
      },
      {
        id: 'ar.time',
        try: 'Switch to x0.5',
        hear: 'The fades take a quarter of the time, so each note starts and stops much more plainly.',
      },
      {
        id: 'vcf.freq',
        try: 'Lower to 5',
        hear: 'The last of the edge goes and little but the fundamental is left.',
      },
    ],
  },
  {
    id: 'schulze-beating-drone',
    name: 'Slow Beating Drone',
    ref: 'Klaus Schulze’s "Wahnfried 1883" as a starting point: a low drone whose slow beating rises and fades',
    artist: 'Klaus Schulze',
    tags: ['drone', 'ambient', 'calm', 'soft', '70s'],
    level: 2,
    blurb:
      'A low, steady tone that carries on with no key held, with a slow beat that speeds up and dies away by itself.',
    how: 'VCO 1 and VCO 3 play the same low note. VCO 2 is switched to LF, about one cycle every fourteen seconds, and its sine is already wired to VCO 3’s pitch, so VCO 3 drifts a fraction of a semitone sharp and flat. One cable sends the same sine into Inverter 1, which turns it upside down, and a second takes the result to VCO 1’s pitch: as one oscillator goes sharp the other goes flat. The beating between them speeds up, slows to nothing and speeds up again. INITIAL GAIN holds the VCA part open, so the drone is there before you touch a key.',
    bpm: 48,
    riff: [
      [0, 45, 7.5],
      [8, 43, 7.5],
      [16, 48, 7.5],
      [24, 43, 7.5],
    ],
    steps: [
      {
        title: 'Two oscillators on one note',
        module: 'osc',
        why: 'Two VCOs (voltage-controlled oscillators, the parts that make the raw tone) go to the same note. Two tones at one pitch are the raw material for beating: when they drift apart slightly, you hear a slow pulse in the level. VCO 3 FREQUENCY 4.6: the same setting, so the two start in tune.',
        set: {
          'vco1.freq': 4.57,
          'vco1.pw': 50,
          'vcf.vco1': 4.5,
          'vco3.freq': 4.57,
          'vcf.vco3': 6,
        },
        notes: {
          'vco3.freq':
            'the 2600 has no octave switch, so this one slider sets the pitch of middle C. The low notes of the phrase put both oscillators around 110 Hz.',
          'vco1.pw':
            'a square wave, hollow and woody. It is the only part of VCO 1 the filter hears.',
          'vcf.vco3':
            'the filter has its own five-slider mixer. VCO 3 is the louder of the two, so it carries the body of the drone.',
        },
        listen:
          'hold a low note. For now VCO 3 still arrives as a bright sawtooth over the square, and the two sound fused together.',
      },
      {
        title: 'VCO 3’s sine in place of its sawtooth',
        module: 'patch',
        why: 'A cable swaps the waveform VCO 3 sends to the filter. On the 2600 every input is pre-wired, and a cable in a jack replaces whatever was wired there. VCO 3 SINE → VCF AUDIO (VCO 3): the sawtooth that was pre-wired to this input is cut off and the sine takes its place, at the same slider level of 6. A sine has no harmonics, so it adds weight and nothing else: a round, pure low end under VCO 1.',
        set: {},
        cables: [['j.vco3sine', 'j.vcfVco3']],
        listen:
          'the buzz drops away and the tone turns softer and rounder. Pull the cable out and back in to hear the sawtooth return and go again.',
      },
      {
        title: 'Close the filter over the pulse',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a 24 dB low-pass: it lets the lows through and cuts the highs. Here it closes right down over VCO 1’s square.',
        set: {
          'vcf.freq': 4.86,
          'vcf.res': 1.5,
          'vcf.kbd': 5,
          'vcf.adsr': 0,
        },
        notes: {
          'vcf.freq':
            'low enough that VCO 1’s pulse loses its harmonics and becomes a dull hum, close to the sine. Two similar waves beat more cleanly than a buzzy one against a pure one.',
          'vcf.res':
            'a small boost right at the cutoff. Just enough to give the hum a slight edge.',
          'vcf.kbd':
            'key tracking at half. Higher notes open the filter a little, so the top of the phrase does not go dead.',
          'vcf.adsr': 'no envelope sweep. The tone should stay steady; the movement comes later.',
        },
        listen:
          'the drone darkens to a soft, low hum. Raise the cutoff and the square’s harmonics come back through over the sine.',
      },
      {
        title: 'VCO 2 becomes a very slow wave',
        module: 'mod',
        why: 'VCO 2 stops being a note and becomes a very slow LFO (low-frequency oscillator, a wave used to move other controls rather than to be heard). Its sine is already wired to VCO 3’s pitch and to the filter cutoff. One cycle every fourteen seconds or so. Faster makes the beating cycle come round sooner.',
        set: {
          'vco2.range': 'lf',
          'vco2.freq': 1.73,
          'vco3.fmVco2': 0.6,
          'vcf.vco2cv': 2,
        },
        notes: {
          'vco2.range': 'LF (low frequency) drops it below hearing and disconnects the keyboard.',
          'vco3.fmVco2':
            'FM (frequency modulation) means one signal moving another’s pitch. Barely off the bottom, because at audio pitch a tiny detune gives a lot of beating.',
          'vcf.vco2cv': 'the same slow wave opens and closes the filter a little.',
        },
        listen:
          'hold a note for 20 seconds. The beating speeds up, slows to nothing and speeds up again, and the tone brightens and dulls with it.',
      },
      {
        title: 'Turn the wave upside down for VCO 1',
        module: 'patch',
        why: 'Two cables make VCO 1 drift the opposite way to VCO 3, so they move apart twice as far for the same small depth. VCO 2 SINE → VOLTAGE PROCESSOR 1: the voltage processor is ARP’s utility block. Inverter 1 adds its inputs and turns the result upside down, so when the sine rises its output falls. INVERTER 1 OUT → VCO 1 FM (LFO): this replaces the LFO that is pre-wired to VCO 1’s pitch with the inverted slow sine.',
        set: {
          'vco1.fmLfo': 1,
        },
        notes: {
          'vco1.fmLfo':
            'the slider above that jack now scales the inverted sine, not the LFO. At 1 VCO 1 moves only a fraction of a semitone.',
        },
        cables: [
          ['j.vco2sine', 'j.vp1'],
          ['j.inv1', 'j.vco1Lfo'],
        ],
        listen:
          'the beating gets faster at its peaks, because as VCO 3 goes sharp VCO 1 goes flat. Pull the second cable and the beats slow back down.',
      },
      {
        title: 'Hold the VCA open',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) sets the volume. Holding it partly open makes the drone sound with no key held, and a played note swells up out of it. RELEASE 8.5 (3.8 s): let go and the swell sinks back into the drone over several seconds.',
        set: {
          'vca.gain': 5,
          'adsr.a': 7,
          'adsr.d': 7,
          'adsr.s': 8,
          'adsr.r': 8.5,
        },
        notes: {
          'vca.gain':
            'a standing level the envelopes add to. At 0 the sound stops between notes; here the drone runs on its own.',
          'adsr.a':
            'ADSR stands for attack, decay, sustain, release, the four stages of the main envelope. A slow attack makes a key a swell, not a new start.',
          'adsr.d': 'the note eases down only a little from its peak and holds there.',
        },
        listen:
          'take your hands off the keys and the drone keeps going. Play a note and it rises gently, then falls back slowly when released.',
      },
      {
        title: 'Spring reverb',
        module: 'fx',
        why: 'The spring reverb sits after the mixer and puts the drone in a room.',
        set: {
          'rev.left': 5,
          'rev.right': 5,
        },
        notes: {
          'rev.right':
            'this app plays in mono, so the two sliders add together. Half on each is a moderate amount of spring.',
        },
        listen:
          'the beating blurs a little and the tone moves back, further from you. Pull both sliders down to hear how close and dry the drone was.',
      },
    ],
    context: {
      'vco2.freq':
        'In LF this is the speed of the whole cycle: how long the beating takes to build up and die away.',
      'vco3.fmVco2':
        'How far VCO 3 drifts. The slider is barely off the bottom; at audio pitches a tiny change in tuning is a lot of beating.',
      'vco1.fmLfo':
        'How far VCO 1 drifts the other way. It now scales the inverted sine, not the LFO.',
      'vcf.vco2cv': 'How far the same slow wave opens and closes the filter.',
      'vca.gain': 'The level of the drone with no key held. At 0 the sound stops between notes.',
      'vcf.freq':
        'How dull VCO 1’s pulse is. Raise it and the pulse’s harmonics come through over the sine.',
      'adsr.a': 'How slowly a played note swells on top of the drone.',
    },
    tweaks: [
      {
        id: 'vco3.fmVco2',
        try: 'Raise to 1.5',
        hear: 'At the widest point the beating turns into a fast throb.',
      },
      {
        id: 'vco2.freq',
        try: 'Raise to about 3.5',
        hear: 'The cycle takes three seconds or so, and you hear it as a regular swell.',
      },
      {
        id: 'vca.gain',
        try: 'Lower to 0',
        hear: 'The drone stops when you let go, and the patch becomes a slow bass pad.',
      },
      {
        id: 'vcf.freq',
        try: 'Raise to 6.5',
        hear: 'VCO 1’s pulse opens up and the drone gets a hollow, reedy top.',
      },
    ],
  },
  {
    id: 'zawinul-filter-sine-keys',
    name: 'Ringing Filter Keys',
    ref: 'A soft, round keyboard tone that is only the filter ringing, gentle as Zawinul’s "A Remark You Made"',
    artist: 'Joe Zawinul',
    tags: ['keys', 'gentle', 'soft', 'ballad', '70s'],
    level: 1,
    blurb: 'A soft, round keyboard tone with no oscillator in it: the note is the filter ringing.',
    how: 'With RESONANCE near the top the filter rings by itself, and what it produces is a sine wave at the cutoff frequency. The oscillator sliders are all down, so that sine is the only pitched sound. KYBD CV at 10 moves the cutoff exactly with the keys, so the ringing plays in tune. The ADSR shapes it like an electric piano: a slightly softened start, a long fade while the key is held, and a release that lets each note hang on.',
    bpm: 66,
    riff: [
      [0, 67, 1.8],
      [2, 71, 0.9],
      [3, 72, 2.8],
      [6, 69, 1.8],
      [8, 64, 3.5],
    ],
    steps: [
      {
        title: 'Turn the oscillators down',
        module: 'mixer',
        why: 'The oscillators are taken out of the filter’s input. In this patch the tone will come from the filter itself, so nothing else should reach it.',
        set: {
          'vcf.vco1': 0,
          'vcf.vco2': 0,
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.vco3':
            'the VCF (voltage-controlled filter) has its own five-slider mixer. VCO 1 was the only one up by default; the other two are already at 0. VCO stands for voltage-controlled oscillator, the part that normally makes the raw tone.',
        },
        listen:
          'nothing. Play a key and there is silence, because no signal reaches the filter. That is expected.',
      },
      {
        title: 'Make the filter ring',
        module: 'filter',
        why: 'Resonance is a boost right at the filter’s cutoff. Pushed near the top, the filter feeds back on itself and rings as a pure sine wave, with no input at all.',
        set: {
          'vcf.res': 9.5,
          'vcf.freq': 4.7,
          'vcf.fine': 0,
          'vcf.adsr': 0,
        },
        notes: {
          'vcf.res':
            'above about 9 the filter rings by itself. Below that the ringing dies and there is nothing to hear.',
          'vcf.freq':
            'with the filter as the sound source, this slider is now the pitch of middle C.',
          'vcf.fine': 'centred. Use it to tune the ringing against another instrument.',
          'vcf.adsr': 'no envelope moving the cutoff, which would bend the pitch of every note.',
        },
        listen:
          'play middle C and a soft, round sine sounds. Every other key gives the same pitch for now, because the filter is not following the keys yet.',
      },
      {
        title: 'Play it from the keys',
        module: 'filter',
        why: 'Key tracking makes the filter’s cutoff follow the keyboard. At full it moves one octave per octave played, so the ringing filter plays in tune like a fourth oscillator.',
        set: {
          'vcf.kbd': 10,
        },
        notes: {
          'vcf.kbd':
            'KYBD CV is the keyboard control voltage, the pitch signal from the keys. At the default of 5 the notes would squeeze together; at 10 the intervals are exact.',
        },
        listen:
          'play a scale. Each key now gives its own pitch. Pull KYBD CV down to 8 and the intervals shrink, so the tune goes flat as you climb.',
      },
      {
        title: 'An electric-piano envelope',
        module: 'env',
        why: 'The ADSR (attack, decay, sustain, release, the four-stage envelope) already drives the VCA (voltage-controlled amplifier, the volume stage) through its exponential input. Shaping it gives each note the fade of an electric piano. SUSTAIN 4: it settles at a quiet level rather than dying out, so long notes stay just audible. RELEASE 6.5 (840 ms): released notes hang on briefly and overlap.',
        set: {
          'adsr.a': 2,
          'adsr.d': 7.5,
          'adsr.s': 4,
          'adsr.r': 6.5,
        },
        notes: {
          'adsr.a': 'a few milliseconds take the click off the start without sounding slow.',
          'adsr.d': 'a held note fades slowly after it is struck.',
        },
        listen:
          'the exponential VCA input makes the fade quick at first and then a long tail, like a struck string. Hold a note and hear it sink to the low sustain.',
      },
      {
        title: 'A little breath',
        module: 'mixer',
        why: 'Noise into a ringing filter gets filtered at the note’s own pitch, so it comes out as a faint breath that follows the keys. COLOR 4 (between low and pink).',
        set: {
          'vcf.noise': 1.5,
          'noise.color': 4,
        },
        notes: {
          'vcf.noise':
            'a very small amount into the filter. More and the breath becomes a hiss that covers the tone.',
          'noise.color':
            'pink is a softer rush than white. Lower on the slider is duller and rumblier.',
        },
        listen:
          'a soft air around the front of each note. Pull the noise slider to 0 and the tone goes glassy and bare.',
      },
      {
        title: 'Reverb, and more level',
        module: 'fx',
        why: 'Reverb gives the notes space to ring into each other, and the headphone level makes up for how quiet a ringing filter is.',
        set: {
          'rev.left': 4.5,
          'rev.right': 4.5,
          'out.phones': 10,
        },
        notes: {
          'rev.right':
            'a moderate amount of spring. The app plays in mono, so the two add together.',
          'out.phones':
            'turned up because the filter on its own is much quieter than an oscillator.',
        },
        listen:
          'notes blur slightly as each one’s tail runs under the next. Pull the reverb down and the notes sound dry and separate.',
      },
    ],
    context: {
      'vcf.res':
        'Above about 9 the filter rings by itself. Below that the ringing dies away and, with no oscillator, there is nothing to hear.',
      'vcf.freq':
        'The pitch of middle C, because the filter is the sound source. Use it as you would an oscillator’s frequency slider.',
      'vcf.fine':
        'Fine tuning for the ringing filter. Use it to tune the keys against another instrument.',
      'vcf.kbd':
        'At 10 the filter tracks the keys exactly. Lower it and the intervals shrink, so the keyboard plays out of tune.',
      'adsr.d': 'How long a held note takes to fade to its low sustain.',
      'adsr.s': 'The quiet level a held note settles at.',
      'vcf.noise':
        'The breath in the tone. It is filtered at the note’s own pitch, so it follows the keys.',
      'out.phones': 'Turned up because a ringing filter is much quieter than an oscillator.',
    },
    tweaks: [
      {
        id: 'vcf.kbd',
        try: 'Lower to 5',
        hear: 'Each key now moves the pitch by a quarter-tone: the same phrase, squashed into half the range.',
      },
      {
        id: 'vcf.res',
        try: 'Lower to 8',
        hear: 'The ringing stops sustaining and only the breath of noise is left, with a pitch to it.',
      },
      {
        id: 'vcf.noise',
        try: 'Raise to 4',
        hear: 'More air in the tone, like a blown bottle.',
      },
      {
        id: 'adsr.a',
        try: 'Raise to 6',
        hear: 'The notes swell in instead of being struck: a soft flute.',
      },
    ],
  },
  {
    id: 'tomita-soft-pluck',
    name: 'Soft Pulse-Width Pluck',
    ref: 'A thin pluck settling into a hollow, woody tone, like the quiet Moog of Isao Tomita’s "Arabesque No. 1"',
    artist: 'Isao Tomita',
    tags: ['pluck', 'gentle', 'soft', '70s'],
    level: 2,
    blurb:
      'A quiet plucked note that starts thin and settles into a hollow, woody tone as it fades.',
    how: 'VCO 3’s pulse output is patched into the filter in place of its sawtooth. The ADSR is already wired to VCO 3’s pulse width, so one slider makes every note start as a narrow, thin pulse and widen to a hollow square as the envelope falls. The tone changes through the note, as a plucked string’s does. The same envelope gives a low filter a small lift at the start and, through the exponential VCA input, fades the note out with a natural tail.',
    bpm: 72,
    riff: [
      [0, 60, 0.9],
      [1, 64, 0.9],
      [2, 67, 0.9],
      [3, 72, 1.9],
      [5, 71, 0.9],
      [6, 67, 0.9],
      [7, 64, 0.9],
    ],
    steps: [
      {
        title: 'VCO 3’s pulse in place of its sawtooth',
        module: 'patch',
        why: 'VCO 3 becomes the only voice, sending its pulse wave to the filter. VCO stands for voltage-controlled oscillator, the part that makes the raw tone. VCO 3 PULSE WIDTH 50%: a square wave, hollow and woody. VCO 3 PULSE → VCF AUDIO (VCO 3): VCO 3 is pre-wired to the filter as a sawtooth. The cable replaces that with the pulse output.',
        set: {
          'vcf.vco1': 0,
          'vcf.vco3': 7,
          'vco3.freq': 4.57,
          'vco3.pw': 50,
        },
        notes: {
          'vcf.vco1': 'VCO 1 comes out of the filter’s built-in mixer and VCO 3 goes in.',
          'vcf.vco3': 'one slider sets the pitch of middle C; there is no octave switch.',
        },
        cables: [['j.vco3pulse', 'j.vcfVco3']],
        listen:
          'a hollow, reedy tone where the sawtooth would be bright and buzzy. Pull the cable to compare.',
      },
      {
        title: 'A pluck envelope',
        module: 'env',
        why: 'The ADSR (attack, decay, sustain, release) is the main envelope, already driving the VCA (voltage-controlled amplifier, the volume stage). These settings turn each note into a pluck. SUSTAIN 0: nothing held, so each note is struck and dies however long the key is down. RELEASE 6 (570 ms): lets a note finish its fade if you let go early.',
        set: {
          'adsr.a': 1,
          'adsr.d': 6.5,
          'adsr.s': 0,
          'adsr.r': 6,
        },
        notes: {
          'adsr.a': 'very fast, so the note speaks at once.',
          'adsr.d': 'about a second to fall away. Shorter is a tighter pluck; longer lets it ring.',
        },
        listen:
          'every note dies away even with the key held. The exponential VCA input gives it a natural tail.',
      },
      {
        title: 'Let the ADSR move the pulse width',
        module: 'mod',
        why: 'PWM (pulse-width modulation) means moving the width of a pulse wave while it plays. On VCO 3 it is pre-wired from the ADSR, so the tone changes through each note.',
        set: {
          'vco3.pwm': 7,
        },
        notes: {
          'vco3.pwm':
            'at the top of the envelope the pulse is pushed out to about 80%, which sounds thin and nasal. As the envelope falls, it comes back to the 50% square set earlier.',
        },
        listen:
          'each note starts thin and bright and settles into a hollow, woody tone as it fades, as a plucked string does. Pull ADSR (PWM) to 0 and the tone is the same all the way through.',
      },
      {
        title: 'A low filter with a small lift',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass: it keeps the lows and cuts the highs. It sits low here so the tail is dark, with a small lift on the front of each note.',
        set: {
          'vcf.freq': 5.33,
          'vcf.res': 1.5,
          'vcf.adsr': 2.5,
          'vcf.kbd': 8,
        },
        notes: {
          'vcf.freq': 'the resting cutoff, and how dark the tail of each note is.',
          'vcf.res': 'a small boost at the cutoff, for a touch of edge.',
          'vcf.adsr':
            'the envelope opens the filter briefly at the start. Keep it low; more and the pluck turns hard and twangy.',
          'vcf.kbd':
            'key tracking, from the keyboard control voltage. High notes open the filter more, so they stay as bright as low ones.',
        },
        listen:
          'a soft brightness at the start of each note that rounds off quickly into a dark, woody tail.',
      },
      {
        title: 'Spring reverb',
        module: 'fx',
        why: 'The spring reverb adds a little room around the plucks.',
        set: {
          'rev.left': 4,
          'rev.right': 4,
        },
        notes: {
          'rev.right':
            'the app plays in mono, so the two add together. A moderate amount is enough to soften the gaps.',
        },
        listen:
          'the silence between plucks fills with a short, soft tail. Pull both to 0 to hear how dry and clipped the notes were.',
      },
    ],
    context: {
      'vco3.pwm':
        'How thin the start of each note is. At 0 the tone is the same all the way through.',
      'vco3.pw': 'Where the pulse width comes to rest. 50% gives the hollowest tail.',
      'adsr.d':
        'The length of the pluck, and the time the tone takes to change from thin to hollow.',
      'vcf.freq': 'How dark the tail of each note is.',
      'vcf.adsr': 'The small lift in brightness at the start. Keep it low or the pluck turns hard.',
      'vcf.kbd': 'Keeps the brightness even across the keyboard.',
    },
    tweaks: [
      {
        id: 'vco3.pwm',
        try: 'Compare 0 and 9',
        hear: 'At 0 a plain, even tone. At 9 the start is thin and nasal before it fills out.',
      },
      {
        id: 'adsr.d',
        try: 'Shorten to 4.5',
        hear: 'A short, dry pluck, closer to a muted string.',
      },
      {
        id: 'vco3.pw',
        try: 'Move to 25',
        hear: 'The change runs the other way: the note starts hollow and ends thin and reedy.',
      },
      {
        id: 'vcf.adsr',
        try: 'Raise to 5',
        hear: 'A brighter, harder front on each note: no longer a gentle sound.',
      },
    ],
  },
  {
    id: 'jarre-random-raindrops',
    name: 'Random Raindrops',
    ref: 'Synthesised rain: soft drops at random pitches and moments, pattering with no key held',
    artist: '1970s electronic music',
    tags: ['fx', 'ambient', 'calm', 'rain', '70s'],
    level: 3,
    blurb:
      'Soft, short drops at random pitches and random moments, falling by themselves with no key held.',
    how: 'Rain is random in time as well as in pitch, so a steady clock will not do. The noise generator, set to LOW FREQ, goes through the lag processor, which smooths it into a voltage that wobbles up and down at random. The mult sends that voltage to two places: the sample-and-hold’s EXT CLK IN and the envelopes’ GATE IN. Each time it rises past a fixed level, a new reading is taken and a very short envelope fires. The reading goes to the cutoff of a filter that is ringing as a sine wave, with no oscillator at all, so each drop is a short sine blip at its own pitch.',
    bpm: 60,
    riff: [
      [0, 60, 7.6],
      [8, 60, 7.6],
    ],
    steps: [
      {
        title: 'A ringing filter, no oscillators',
        module: 'filter',
        why: 'The sound of each drop will be the filter ringing on its own, with no oscillator. The VCF (voltage-controlled filter) rings as a sine wave when its resonance is near the top.',
        set: {
          'vcf.vco1': 0,
          'vcf.res': 9.8,
          'vcf.freq': 3.68,
          'vcf.kbd': 0,
          'vcf.adsr': 0,
          'out.phones': 10,
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.vco1': 'VCO 1 (voltage-controlled oscillator) comes out of the filter’s mixer.',
          'vcf.res': 'nearly at MAX, so the filter feeds back and rings as a pure sine.',
          'vcf.freq': 'the ringing pitch, and later the lowest pitch a drop can have.',
          'vcf.kbd': 'no key tracking, so the keys do not change the pitch.',
          'vcf.adsr': 'no envelope sweep on the cutoff.',
          'out.phones': 'a ringing filter is quiet, so the level goes up.',
        },
        listen: 'any key gives the same low sine at 110 Hz while held.',
      },
      {
        title: 'Turn the noise into a wandering voltage',
        module: 'patch',
        why: 'The noise generator becomes a slowly wandering voltage. It is not for listening to: it will decide when drops fall. NOISE OUTPUT → LAG IN (7): the lag processor is a slew limiter; it slows down changes.',
        set: {
          'noise.color': 0,
          'noise.level': 10,
          'vcf.noise': 0,
          'vp.lag': 2.5,
        },
        notes: {
          'noise.color': 'the bottom of the slider gives a slow rumble instead of a hiss.',
          'noise.level': 'full level. Turn it down later and the rain gets lighter.',
          'vcf.noise': 'kept out of the filter, so it is not heard.',
          'vp.lag':
            'smooths the rumble so it rises past a trigger level a few times a second, not hundreds. Shorter means heavier rain; longer, sparser drops.',
        },
        cables: [['j.noiseOut', 'j.vp7']],
        listen: 'no change yet. The smoothed voltage is not connected to anything.',
      },
      {
        title: 'Send it to the clock and the gate',
        module: 'patch',
        why: 'The mult copies one signal to several places. The smoothed noise now fires both the sample-and-hold and the envelopes, at random moments. LAG OUT → MULT 1: the wandering voltage goes into the mult. MULT 3 → EXT CLK IN: replaces the sample-and-hold’s steady clock. A new reading is taken each time the voltage rises past the trigger level. MULT 4 → GATE IN (ADSR): replaces the keyboard gate. The ADSR (attack, decay, sustain, release envelope) now fires from the noise, key or no key.',
        set: {},
        cables: [
          ['j.lagOut', 'j.mult1'],
          ['j.mult3', 'j.shExtClk'],
          ['j.mult4', 'j.adsrGate'],
        ],
        listen:
          'take your hands off. The 110 Hz sine now sounds by itself at irregular moments, still with the default envelope, so each blip is quite long.',
      },
      {
        title: 'A new pitch for every drop',
        module: 'patch',
        why: 'The S&H (sample-and-hold) takes a reading of the noise each time its clock fires and holds it until the next. That reading now sets the pitch of each drop. S/H OUT → VCF CONTROL (VCO 2): this cutoff input is normally fed by VCO 2’s sine. The cable replaces it with the sample-and-hold output.',
        set: {
          'sh.level': 10,
          'vcf.vco2cv': 9,
        },
        notes: {
          'vcf.vco2cv':
            'the slider above that jack now sets how far each reading pushes the cutoff up, and so how widely the drops spread in pitch.',
          'sh.level':
            'the size of the readings. The readings sit well above zero, which is why the cutoff was set so low.',
        },
        cables: [['j.shOut', 'j.vcfVco2Cv']],
        listen: 'each blip now rings at its own random pitch, higher than the 110 Hz you had.',
      },
      {
        title: 'A very short envelope',
        module: 'env',
        why: 'A very short envelope turns each blip into a drop.',
        set: {
          'adsr.a': 1.5,
          'adsr.d': 3,
          'adsr.s': 0,
          'adsr.r': 3,
        },
        notes: {
          'adsr.a':
            'softens the front. The shortest gates end before the attack finishes, so some drops come out quieter than others.',
          'adsr.r': 'each drop is over in a few hundredths of a second.',
          'adsr.d': 'a short tail after the gate closes.',
        },
        listen:
          'soft ticks at random pitches and random moments, with varying loudness. Raise DECAY and the drops turn into longer pings.',
      },
      {
        title: 'Spring reverb',
        module: 'fx',
        why: 'The spring reverb joins the drops into one sound.',
        set: {
          'rev.left': 4,
          'rev.right': 4,
        },
        notes: {
          'rev.right': 'the app plays in mono, so the two add together.',
        },
        listen:
          'the separate ticks smear into a wash that sounds like rain. Pull both to 0 and it goes back to single, dry blips.',
      },
    ],
    context: {
      'vp.lag':
        'How heavily it rains. A shorter lag lets more of the noise’s jitter through, so the gate fires more often; a longer one thins the drops out.',
      'noise.level':
        'Also how heavily it rains. Turn it down and the smoothed noise reaches the trigger level less and less often.',
      'noise.color':
        'LOW FREQ is what gives the lag processor something slow to work on. Towards WHITE the smoothed voltage shrinks and the rain stops.',
      'vcf.res':
        'Keeps the filter ringing, so there is a tone for the envelope to let through. Below about 9 the drops fade to nothing.',
      'vcf.freq':
        'The lowest pitch a drop can have. The sample-and-hold pushes every drop up from here.',
      'vcf.vco2cv':
        'How far the readings push the cutoff up, and how widely the drops are spread in pitch.',
      'adsr.d': 'The length of each drop.',
      'adsr.a': 'Softens the front of each drop and makes the short ones quieter.',
      'out.phones': 'Turned up because a ringing filter is much quieter than an oscillator.',
    },
    tweaks: [
      {
        id: 'vp.lag',
        try: 'Raise to 4',
        hear: 'The rain thins out to a few separate drips a second, as from a gutter after a shower.',
      },
      {
        id: 'vp.lag',
        try: 'Lower to 1.5',
        hear: 'A dense, fast patter: a downpour.',
      },
      {
        id: 'adsr.d',
        try: 'Raise to 5',
        hear: 'Each drop rings for a quarter of a second, like drips into a pool.',
      },
      {
        id: 'vcf.vco2cv',
        try: 'Lower to 6',
        hear: 'The drops fall in pitch and sit closer together: duller, heavier rain.',
      },
    ],
  },
  {
    id: 'dm-staircase-seq',
    name: 'Slow Staircase Melody',
    ref: 'A slow staircase of soft sine notes, the calm sequence of Depeche Mode’s "Waiting for the Night"',
    artist: 'Depeche Mode',
    tags: ['seq', 'ambient', 'gentle', 'calm', '90s'],
    level: 2,
    blurb: 'Hold one key and soft sine notes climb and fall in even steps, about one a second.',
    how: 'The sample-and-hold normally reads the noise generator, which gives random notes. Here a cable feeds it VCO 3 instead, switched to LF and running as a slow triangle wave. Reading a slowly rising and falling voltage at regular intervals gives a staircase: a few even steps up, then a few down. The sample-and-hold is already wired to VCO 2’s pitch, VCO 2’s sine is patched into the filter, and the routing switch on S/H CLOCK fires a soft envelope on every step. The two speeds are not locked together, so the pattern shifts a little each time round.',
    bpm: 60,
    riff: [[0, 60, 15.6]],
    steps: [
      {
        title: 'A sine voice',
        module: 'patch',
        why: 'VCO 2 (voltage-controlled oscillator 2) becomes the voice, sending its sine wave, the softest wave the 2600 has, to the filter. VCO 2 SINE → VCF AUDIO (VCO 2): VCO 2 reaches the filter as a pulse by default. The cable replaces it with the sine.',
        set: {
          'vcf.vco1': 0,
          'vcf.vco2': 8,
          'vco2.freq': 4.57,
        },
        notes: {
          'vcf.vco1': 'VCO 1 comes out of the filter’s built-in mixer and VCO 2 goes in.',
          'vcf.vco2': 'the pitch of middle C.',
        },
        cables: [['j.vco2sine', 'j.vcfVco2']],
        listen:
          'a pure, flute-like tone with no buzz. Pull the cable to hear the hollow pulse instead.',
      },
      {
        title: 'VCO 3 as a slow triangle',
        module: 'mod',
        why: 'VCO 3 becomes a slow LFO (low-frequency oscillator, a wave used to move other controls). It will be used, not heard. AUDIO / LF on VCO 3: LF (low frequency) drops it below hearing and disconnects it from the keyboard.',
        set: {
          'vco3.range': 'lf',
          'vco3.freq': 2.15,
          'vcf.vco3': 0,
        },
        notes: {
          'vco3.freq':
            'one cycle every ten seconds. Slower gives more, smaller steps in the staircase.',
          'vcf.vco3': 'kept out of the filter.',
        },
        listen: 'no change. The slow wave is not connected to anything yet.',
      },
      {
        title: 'Feed it to the sample-and-hold',
        module: 'patch',
        why: 'The S&H (sample-and-hold) takes a reading of its input on each clock tick and holds it. Fed a slow triangle, it turns a smooth rise and fall into even steps. VCO 3 TRI → S&H INPUT: replaces the noise that is pre-wired to the sample-and-hold with VCO 3’s triangle.',
        set: {
          'sh.level': 10,
          'sh.rate': 2.6,
        },
        notes: {
          'sh.level': 'the full triangle is read, so the whole staircase is as tall as it can be.',
          'sh.rate': 'a little under one reading a second. It sets the speed of the notes.',
        },
        cables: [['j.vco3tri', 'j.shIn']],
        listen: 'nothing yet. The steps are not reaching any pitch input.',
      },
      {
        title: 'Send the steps to VCO 2’s pitch',
        module: 'mod',
        why: 'The sample-and-hold is pre-wired to VCO 2’s pitch through an FM (frequency modulation) slider. Raising it plays the staircase.',
        set: {
          'vco2.fmSh': 4.1,
        },
        notes: {
          'vco2.fmSh':
            'at about 4 each step is close to a whole tone. Small moves change the interval a lot; higher gives bigger leaps.',
        },
        listen:
          'hold a key and the sine climbs a few steps and comes back down. For now the envelope fires only once per key, so the steps change pitch inside one held note with no fresh attack.',
      },
      {
        title: 'One soft note per step',
        module: 'mode',
        why: 'The routing switch picks what fires the envelopes. On S/H CLOCK, every step fires a fresh note.',
        set: {
          'env.src': 'sh',
          'adsr.a': 4,
          'adsr.d': 6,
          'adsr.s': 0,
          'adsr.r': 6,
        },
        notes: {
          'env.src':
            'the ADSR (attack, decay, sustain, release) fires on each sample-and-hold tick, key or no key. On GATE IN only the keyboard fires it.',
          'adsr.a': 'softens the front of each note.',
          'adsr.r': 'each note fades out before the next. Longer decay and they run together.',
          'adsr.d': 'a soft tail.',
        },
        listen:
          'separate, rounded notes about once a second. The triangle and the clock are not locked, so the pattern shifts a little each time round.',
      },
      {
        title: 'Open filter, plenty of spring',
        module: 'fx',
        why: 'The VCF (voltage-controlled filter) has little to do with a sine, so it is simply moved out of the way, and the reverb joins the notes.',
        set: {
          'vcf.freq': 6.75,
          'vcf.res': 0,
          'vcf.kbd': 5,
          'vcf.adsr': 0,
          'rev.left': 5,
          'rev.right': 5,
        },
        notes: {
          'vcf.freq': 'well above the notes, so nothing is cut.',
          'vcf.adsr': 'no boost and no sweep, so the tone stays even.',
          'vcf.kbd': 'half key tracking, the default.',
          'rev.right': 'plenty of spring. The app plays in mono, so the two add together.',
        },
        listen:
          'each note’s tail runs under the next, so the staircase sounds like a slow, joined melody.',
      },
    ],
    context: {
      'vco3.freq':
        'In LF this is how long the staircase takes to go up and come down. Slower gives more, smaller steps.',
      'sh.rate':
        'How often a reading is taken, and so the speed of the notes. It also fires the envelopes, because of the routing switch.',
      'sh.level':
        'The size of the triangle the sample-and-hold sees, and so the height of the whole staircase.',
      'vco2.fmSh': 'The size of each step. Small moves change the interval a lot.',
      'env.src':
        'S/H CLOCK fires a new note on every step, with or without a key. On GATE IN only the keyboard fires the envelope, so after the first note dies away the steps go by unheard.',
      'adsr.a': 'The softness of the front of each note.',
      'adsr.d': 'The length of each note. Longer than the gap between steps and they run together.',
    },
    tweaks: [
      {
        id: 'vco3.freq',
        try: 'Raise to about 3.2',
        hear: 'A faster triangle: only two or three notes on the way up, with a wider leap between them.',
      },
      {
        id: 'vco2.fmSh',
        try: 'Lower to 2.9',
        hear: 'The steps shrink to about a semitone and the line creeps.',
      },
      {
        id: 'sh.rate',
        try: 'Raise to 5',
        hear: 'Several notes a second: the staircase turns into a rippling run.',
      },
      {
        id: 'rev.left',
        try: 'Take both reverb sliders to 0',
        hear: 'Short, dry, separate notes. The reverb was joining them into a line.',
      },
    ],
  },
  {
    id: 'td-drifting-strings',
    name: 'Drifting String Section',
    ref: 'Three dark sawtooths, one wandering off pitch: the strings of "Mysterious Semblance at the Strand of Nightmares"',
    artist: 'Tangerine Dream',
    tags: ['strings', 'ambient', 'gentle', 'soft', '70s'],
    level: 3,
    blurb:
      'A slow, dark string pad from three sawtooths, one of which wanders slightly in and out of tune.',
    how: 'Three sawtooth waves at nearly the same pitch make the basic string sound. VCO 3’s sawtooth is pre-wired; VCO 1 and VCO 2 reach the filter as pulses, so two cables swap in their SAW outputs. The movement comes from the noise generator. With COLOR at LOW FREQ it is a rumble, not a hiss, and the lag processor smooths that rumble into a voltage that drifts slowly and at random. Fed to VCO 3’s pitch, it moves VCO 3 a few cents sharp and flat with no pattern, so the beating between the three never repeats the way it would with an LFO.',
    bpm: 56,
    riff: [
      [0, 57, 3.8],
      [4, 60, 3.8],
      [8, 55, 3.8],
      [12, 53, 3.8],
    ],
    steps: [
      {
        title: 'Three sawtooths',
        module: 'patch',
        why: 'Three VCOs (voltage-controlled oscillators) play sawtooths at nearly the same pitch. The slight detune between them is what makes a string section sound wide and full. VCO 1 SAW and VCO 2 SAW cables: VCO 1 and VCO 2 reach the filter as pulses by default. The cables swap in their sawtooths, which carry every harmonic.',
        set: {
          'vcf.vco1': 5,
          'vcf.vco2': 5,
          'vcf.vco3': 5,
          'vco1.fine': -0.15,
          'vco2.freq': 4.57,
          'vco2.fine': 0.2,
          'vco3.freq': 4.57,
        },
        notes: {
          'vcf.vco1': 'the filter’s built-in mixer, one slider per oscillator, all equal.',
          'vcf.vco3': 'the same pitch as VCO 1.',
          'vco2.fine': 'a few cents either side of VCO 3, so there is always some beating.',
        },
        cables: [
          ['j.vco1saw', 'j.vcfVco1'],
          ['j.vco2saw', 'j.vcfVco2'],
        ],
        listen: 'a bright, slightly moving buzz. Mute one oscillator slider to hear it thin out.',
      },
      {
        title: 'A dark filter',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass: it keeps the lows and cuts the highs. Strings sit lower than you expect.',
        set: {
          'vcf.freq': 6.38,
          'vcf.res': 1.5,
          'vcf.adsr': 1.5,
          'vcf.kbd': 6,
        },
        notes: {
          'vcf.freq': 'takes the harsh top off the sawtooths. Raise it for brighter strings.',
          'vcf.res': 'a small boost at the cutoff, for a little edge.',
          'vcf.adsr':
            'the envelope lifts the cutoff slightly on each note. More would sound like brass.',
          'vcf.kbd':
            'key tracking from the keyboard control voltage, so high notes do not go dull.',
        },
        listen: 'the buzz softens into a darker, warmer section sound.',
      },
      {
        title: 'Noise as a slow voltage',
        module: 'patch',
        why: 'The noise generator becomes a slow, random voltage. It is not for listening to. NOISE OUTPUT → LAG IN (7): the lag processor is ARP’s slew limiter; it slows changes down.',
        set: {
          'noise.color': 0,
          'noise.level': 10,
          'vcf.noise': 0,
          'vp.lag': 10,
        },
        notes: {
          'noise.color':
            'a slow rumble instead of hiss, slow enough for the lag processor to work on.',
          'noise.level': 'full level.',
          'vcf.noise': 'kept out of the filter.',
          'vp.lag':
            'the rumble is smoothed into a slow, patternless drift. Lower it and the drift becomes a nervous shake.',
        },
        cables: [['j.noiseOut', 'j.vp7']],
        listen: 'no change yet. The drift is not connected.',
      },
      {
        title: 'The drift into VCO 3’s pitch',
        module: 'patch',
        why: 'The drift goes to VCO 3’s pitch, through an FM (frequency modulation) input that is pre-wired from the noise generator. LAG OUT → VCO 3 FM (NOISE GEN): replaces the raw noise at that input with the smoothed version.',
        set: {
          'vco3.fmNoise': 3.2,
        },
        notes: {
          'vco3.fmNoise': 'the depth. VCO 3 wanders about ten cents either way, now and then more.',
        },
        cables: [['j.lagOut', 'j.vco3Noise']],
        listen:
          'hold a note for ten seconds. The beating between the three speeds up and slows at random and never repeats, unlike an LFO’s even cycle. Pull the slider to 0 and the movement settles into a steady shimmer.',
      },
      {
        title: 'Bow the notes',
        module: 'env',
        why: 'The envelope and reverb turn a buzzy tone into a bowed section. RELEASE 7 (1.2 s): notes fade after you let go, joining one note to the next.',
        set: {
          'adsr.a': 7.2,
          'adsr.d': 6,
          'adsr.s': 8.5,
          'adsr.r': 7,
          'rev.left': 5,
          'rev.right': 5,
        },
        notes: {
          'adsr.a':
            'ADSR stands for attack, decay, sustain, release. A slow attack is the bow. Too short and the section sounds struck.',
          'adsr.d': 'a gentle dip after the swell, then most of the level held.',
          'rev.right': 'plenty of spring. The app plays in mono, so the two add together.',
        },
        listen: 'notes swell in and fade out, overlapping in the reverb.',
      },
    ],
    context: {
      'noise.color':
        'At LOW FREQ the noise is slow enough for the lag processor to turn into a drifting voltage. Towards WHITE there is less slow movement for the lag to find, and the drift shrinks.',
      'vp.lag': 'How much the rumble is smoothed. Lower it and the drift becomes a nervous shake.',
      'vco3.fmNoise':
        'How far VCO 3 wanders from the other two. This is the depth control for the whole effect.',
      'vco2.fine':
        'A fixed detune against VCO 3, so there is always some beating even when the drift passes through zero.',
      'vco1.fine': 'The same, the other way.',
      'vcf.freq': 'How bright the strings are.',
      'adsr.a': 'The bow. Too short and the section is struck instead.',
    },
    tweaks: [
      {
        id: 'vco3.fmNoise',
        try: 'Raise to 8',
        hear: 'VCO 3 wanders far enough to sound plainly out of tune, like a worn tape.',
      },
      {
        id: 'vp.lag',
        try: 'Lower to 6',
        hear: 'The slow drift becomes a quick, uneven shake on VCO 3.',
      },
      {
        id: 'vco3.fmNoise',
        try: 'Lower to 0',
        hear: 'The beating settles into a regular pattern that repeats every few seconds.',
      },
      {
        id: 'vcf.freq',
        try: 'Raise to 7',
        hear: 'Brighter and thinner: violins in place of violas.',
      },
    ],
  },
  {
    id: 'roach-swaying-pad',
    name: 'Swaying Fifth Pad',
    ref: 'A held fifth whose top note sways down a tone and back, as in Steve Roach’s "Structures from Silence"',
    artist: 'Steve Roach',
    tags: ['pad', 'ambient', 'calm', 'gentle', '80s'],
    level: 3,
    blurb:
      'A held two-note pad whose upper note slides down a tone and back every few seconds by itself.',
    how: 'VCO 1 plays the note you hold and VCO 3’s triangle sits a fifth above it. The electronic switch flips between its A and B inputs in time with the sample-and-hold clock, here at its slowest: one full cycle every four seconds. A has nothing patched to it, so it is zero; B gets a small fixed voltage from Inverter 2, set with the +10 V slider. The switch output goes through the lag processor, which turns each flip into a slide, and on to VCO 3’s pitch. The upper note sinks a whole tone, rests and rises again, so one held key gives two intervals in turn.',
    bpm: 50,
    riff: [
      [0, 50, 7.6],
      [8, 48, 7.6],
    ],
    steps: [
      {
        title: 'A root and a fifth',
        module: 'osc',
        why: 'Two VCOs (voltage-controlled oscillators, the parts that make the raw tone) play a root and a fifth. An open fifth is the classic ambient pad interval: full, but neither major nor minor. VCO 3 TRI → VCF AUDIO (VCO 3), level 6: the cable swaps the pre-wired sawtooth for the softer triangle, the louder of the two voices.',
        set: {
          'vco1.freq': 4.57,
          'vco1.pw': 50,
          'vcf.vco1': 4.5,
          'vco3.freq': 5.04,
          'vcf.vco3': 6,
        },
        notes: {
          'vco3.freq':
            'the key you hold. There is no octave switch; this one slider sets the pitch of middle C.',
          'vco1.pw': 'a square wave, hollow and woody, at a moderate level.',
          'vcf.vco3': 'seven semitones higher, a fifth above.',
        },
        cables: [['j.vco3tri', 'j.vcfVco3']],
        listen: 'one key gives two notes. Pull VCO 3’s slider down to hear the root alone.',
      },
      {
        title: 'A low filter',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass: it keeps the lows and cuts the highs. Here it takes the edge off the square so the two voices blend.',
        set: {
          'vcf.freq': 5.85,
          'vcf.res': 2,
          'vcf.kbd': 6,
          'vcf.adsr': 1,
        },
        notes: {
          'vcf.freq': 'low enough to round off the square’s upper harmonics.',
          'vcf.res': 'a small boost at the cutoff, for a little body.',
          'vcf.kbd':
            'key tracking from the keyboard control voltage. Higher notes open the filter a bit so they stay clear.',
          'vcf.adsr': 'only a trace of envelope on the cutoff, so the tone stays steady.',
        },
        listen: 'the square loses its buzz and sits under the triangle rather than on top of it.',
      },
      {
        title: 'A small fixed voltage from Inverter 2',
        module: 'util',
        why: 'The voltage processor is ARP’s utility block. Inverter 2 adds its inputs and turns the total upside down; one of those inputs is a fixed +10 V when nothing is patched.',
        set: {
          'vp.plus10': 2.22,
        },
        notes: {
          'vp.plus10':
            'sets how much of that fixed voltage goes in. Inverter 2’s output is now a steady negative voltage, a pitch offset waiting to be used. Small moves change the size of the drop later.',
        },
        listen: 'no change. The offset is not connected to anything yet.',
      },
      {
        title: 'Switch the voltage on and off',
        module: 'patch',
        why: 'The electronic switch passes its A input and its B input to C in turn, flipping on the sample-and-hold clock. INVERTER 2 OUT → ELEC SWITCH B: the offset goes to B. A has nothing patched, so it is zero.',
        set: {
          'sh.rate': 0,
        },
        notes: {
          'sh.rate':
            'the S&H (sample-and-hold) clock at its slowest, one full cycle every four seconds. Terminal C is zero for two seconds and the offset for the next two. Raise it and the upper note moves more often.',
        },
        cables: [['j.inv2', 'j.eswB']],
        listen: 'nothing yet. Terminal C does not reach any oscillator.',
      },
      {
        title: 'Slide, do not jump',
        module: 'patch',
        why: 'The switched voltage goes through the lag processor to VCO 3’s pitch, so the upper note slides down and back. ELEC SWITCH C → LAG IN (7): the lag processor is ARP’s slew limiter. It turns each sudden flip into a slide. LAG OUT → VCO 3 FM (VCO 2): replaces VCO 2’s sine, which is pre-wired to VCO 3’s pitch. FM (frequency modulation) means one signal moving another’s pitch.',
        set: {
          'vp.lag': 8,
          'vco3.fmVco2': 5,
        },
        notes: {
          'vp.lag': 'each slide takes about half a second. At 0 the note jumps.',
          'vco3.fmVco2':
            'the slider above that jack now scales the switched voltage. With the +10 V slider it makes the drop a whole tone.',
        },
        cables: [
          ['j.eswC', 'j.vp7'],
          ['j.lagOut', 'j.vco3Vco2'],
        ],
        listen:
          'hold one key. The upper note sinks a tone, rests, and rises again every four seconds, so you hear a fifth, then a fourth.',
      },
      {
        title: 'Slow in, slow out',
        module: 'env',
        why: 'The envelope and reverb soften the start and end of each note so the pad sits back in a mix. RELEASE 8 (2.6 s): a long fade after you let go.',
        set: {
          'adsr.a': 6.8,
          'adsr.d': 7,
          'adsr.s': 9,
          'adsr.r': 8,
          'rev.left': 5,
          'rev.right': 5,
        },
        notes: {
          'adsr.a':
            'ADSR stands for attack, decay, sustain, release, the main envelope that opens the VCA (the voltage-controlled amplifier, the volume stage). Half a second of fade-in.',
          'adsr.d': 'barely any dip; the pad holds almost at full.',
          'rev.right': 'plenty of spring. The app plays in mono, so the two add together.',
        },
        listen:
          'notes fade in and out slowly, and the slide on the top note is blurred by the reverb.',
      },
    ],
    context: {
      'vp.plus10':
        'The size of the fixed voltage, and with the slider under VCO 3 the size of the drop. At 2.2 it is a whole tone; small moves change the interval.',
      'vco3.fmVco2':
        'Scales whatever arrives at this input, now the switched voltage. It sets the drop together with the +10 V slider.',
      'sh.rate':
        'The sample-and-hold clock flips the switch, so this is how often the upper note moves.',
      'vp.lag': 'How long each slide takes. At 0 the note jumps.',
      'vco3.freq': 'The resting interval above VCO 1: a fifth here.',
      'vcf.freq': 'How much of VCO 1’s square-wave edge comes through.',
      'adsr.a': 'How slowly each note arrives.',
    },
    tweaks: [
      {
        id: 'vp.plus10',
        try: 'Raise to 3.3',
        hear: 'The upper note now falls a minor third, from the fifth to the major third.',
      },
      {
        id: 'vp.lag',
        try: 'Lower to 2',
        hear: 'The slide becomes a step: two notes taking turns, not one note swaying.',
      },
      {
        id: 'sh.rate',
        try: 'Raise to 3',
        hear: 'The sway comes round about once a second, closer to a slow trill.',
      },
      {
        id: 'vcf.vco1',
        try: 'Lower to 0',
        hear: 'Only the moving triangle is left, so you can hear exactly what the switch and the lag are doing.',
      },
    ],
  },
  {
    id: 'tenor-sax-solo',
    name: 'Tenor Sax Solo',
    ref: 'A blown tenor saxophone line from a sawtooth and pulse beating together, with growl on one slider',
    artist: 'Reed tone by subtractive synthesis',
    tags: ['wind', 'lead', 'solo'],
    level: 2,
    blurb:
      'A blown tenor line: sawtooth and pulse beating against each other, with a growl waiting on one slider.',
    how: 'A saxophone is a reed driving a wide tube, so it has every harmonic and a strong peak part-way up the tone. VCO 3’s sawtooth supplies the harmonics, VCO 1’s narrow pulse sits a few cents above it so the pair never lock together, resonance around 4 makes the peak and a little noise adds the air inside the body. VCO 2’s sine is pre-wired to the cutoff: raise that slider while a long note sounds and the tone starts to growl, the way a player growls by humming into the horn.',
    bpm: 92,
    riff: [
      [0, 58, 0.55],
      [0.5, 61, 1.1],
      [1.5, 63, 1.4],
      [3, 65, 0.55],
      [3.5, 63, 1.1],
      [4.5, 58, 2.6],
    ],
    steps: [
      {
        title: 'Sawtooth with a pulse beside it',
        module: 'osc',
        why: 'A sax is a reed driving a wide tube, so it has every harmonic. Two VCOs (voltage-controlled oscillators) supply them, slightly out of step.',
        set: {
          'vcf.vco3': 7,
          'vco1.pw': 30,
          'vco1.fine': 0.25,
          'vcf.vco1': 5,
        },
        notes: {
          'vcf.vco3':
            'VCO 3 reaches the filter as a sawtooth, which carries every harmonic. This is the body of the tone; lower it and the sound thins towards a clarinet.',
          'vco1.pw': 'a narrower pulse, more nasal than a square.',
          'vco1.fine':
            'a few cents sharp. Small amounts are one horn; large amounts are two players out of tune.',
          'vcf.vco1': 'the pulse sits behind the sawtooth.',
        },
        listen:
          'hold a note. The two drift in and out of step, so the tone moves instead of sitting still.',
      },
      {
        title: 'A resonant peak, and some air',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass. Resonance makes a peak part-way up the tone, which the ear reads as the horn’s body.',
        set: {
          'vcf.freq': 6.75,
          'vcf.res': 4,
          'vcf.adsr': 3,
          'vcf.kbd': 8,
          'vcf.noise': 2,
          'noise.color': 6,
        },
        notes: {
          'vcf.freq': 'above the note, taking off only the harshest top.',
          'vcf.res': 'the peak. Above 6 it honks.',
          'vcf.adsr': 'a small brightening as each note speaks. Too much sounds like brass.',
          'vcf.kbd': 'strong key tracking, so the top of the line stays as bright as the bottom.',
          'noise.color':
            'a trace of noise, between pink and white, for the air in the tube. At 4 or more it hisses on top of the note.',
        },
        listen: 'the tone gets a vocal, honky middle, with a faint breath around it.',
      },
      {
        title: 'Blown, not struck',
        module: 'env',
        why: 'The ADSR (attack, decay, sustain, release) is the main envelope, already opening the VCA (voltage-controlled amplifier, the volume stage). Here it is shaped to sound blown, not struck. RELEASE 3 (59 ms): short, so the line stops the moment you let go.',
        set: {
          'adsr.a': 3,
          'adsr.d': 5.5,
          'adsr.s': 9,
          'adsr.r': 3,
        },
        notes: {
          'adsr.a': 'a reed takes a moment to speak. At 0 the notes click.',
          'adsr.d': 'the level barely dips, because a blown note lasts while the air does.',
        },
        listen:
          'notes swell in slightly and stop cleanly. Play short and long notes to hear that they last exactly as long as the key.',
      },
      {
        title: 'Slurred notes',
        module: 'glide',
        why: 'Portamento and legato make the line sound like it is played on one breath.',
        set: {
          'porta.on': true,
          'porta.amount': 1.6,
          'kbd.trig': 'single',
        },
        notes: {
          'porta.on': 'pitch slides from one note to the next.',
          'porta.amount': 'long enough to hear, short enough to stay in time.',
          'kbd.trig':
            'ARP’s name for legato. Overlapping notes do not restart the envelope, so they slur instead of re-articulating.',
        },
        listen:
          'play two notes overlapping, then detached. Overlapped, the pitch bends across with no new attack; detached, each note speaks again.',
      },
      {
        title: 'The growl, left on the slider',
        module: 'mod',
        why: 'VCO 2 runs at the same pitch as the note, and its sine is pre-wired to the cutoff. A little of it makes the tone rough, and more of it is the growl.',
        set: {
          'vcf.vco2cv': 0.8,
          'vco1.fmLfo': 1,
          'lfo.speed': 5.8,
          'rev.left': 2.5,
          'rev.right': 2.5,
        },
        notes: {
          'vcf.vco2cv':
            'at audio rate the cutoff shakes at the note’s own pitch, heard as roughness, not wobble. Push it up by hand on a long note for a growl; the mod wheel does not reach it.',
          'vco1.fmLfo':
            'LFO stands for low-frequency oscillator, a slow wave; FM (frequency modulation) here means vibrato on VCO 1. Almost closed so the line starts straight. The mod wheel adds to this slider.',
          'lfo.speed': 'a natural vibrato rate.',
          'rev.right': 'a little spring, to put the horn in a room.',
        },
        listen: 'raise VCO 2 (VCF CONTROL) mid-note and the tone starts to snarl.',
      },
    ],
    context: {
      'vcf.vco3':
        'The sawtooth, and most of what you hear. Lower it and the sound thins towards a clarinet.',
      'vco1.fine':
        'How far the pulse sits from the sawtooth. Small amounts are one horn breathing; large amounts are two players out of tune.',
      'vcf.res': 'The peak that gives the horn its body. Above 6 it honks.',
      'vcf.noise':
        'Breath in the tube. Keep it low: at 4 or more it is a hiss sitting on top of the note, not part of it.',
      'vcf.adsr':
        'A small brightening as each note speaks. Too much and it turns into a brass attack.',
      'adsr.a': 'How long the reed takes to speak — about 20 ms here.',
      'adsr.r': 'Short, so the line stops the moment you let go.',
      'porta.amount': 'The slide between notes. Long enough to hear, short enough to stay in time.',
      'kbd.trig':
        'SINGLE is what makes overlapping notes slur on one envelope instead of re-articulating.',
      'vcf.vco2cv':
        'The growl. VCO 2 shakes the cutoff at its own pitch, which the ear hears as roughness rather than wobble. This one you ride by hand — the mod wheel does not reach it.',
      'vco1.fmLfo':
        'Vibrato depth on VCO 1, kept almost closed so the line starts straight. The mod wheel adds to this slider, so push the wheel up on a long note for vibrato. It is a separate job from the growl, and you can use both at once.',
    },
    tweaks: [
      {
        id: 'vcf.vco2cv',
        try: 'Raise to 2.5 while a long note is sounding',
        hear: 'The note dirties into a growl, and drops back when you lower it again.',
      },
      {
        id: 'vco1.pw',
        try: 'Move to 45',
        hear: 'Rounder and darker — closer to a baritone than a tenor.',
      },
      {
        id: 'vcf.freq',
        try: 'Raise to 8',
        hear: 'A harder, more edged tone, as if the player were pushing harder.',
      },
      {
        id: 'porta.amount',
        try: 'Raise to 3',
        hear: 'Lazy slides into every note, more like a swoop than a slur.',
      },
    ],
  },
  {
    id: 'open-trumpet-line',
    name: 'Open Trumpet Line',
    ref: 'A single open trumpet voice that blooms over the first tenth of a second of each note',
    artist: 'Lip tone by filter contour',
    tags: ['wind', 'lead', 'solo'],
    level: 2,
    blurb:
      'A single trumpet voice that blooms open over the first tenth of a second of every note.',
    how: 'A trumpet gets brighter as it gets louder, and the brightness arrives just after the note does. One sawtooth supplies all the harmonics, and the whole sound is in the filter: the cutoff starts below the note and the ADSR lifts it over about a tenth of a second, then settles. The sawtooth is VCO 3 with SYNC switched on, so VCO 1 sets the pitch even though it is not in the mix. That is what puts the vibrato on the mod wheel: the wheel raises VCO 1’s LFO (FM) slider, and VCO 3 follows.',
    bpm: 108,
    riff: [
      [0, 65, 0.55],
      [0.5, 67, 1.1],
      [1.5, 72, 1.4],
      [3, 70, 0.55],
      [3.5, 67, 1.1],
      [4.5, 65, 2.6],
    ],
    steps: [
      {
        title: 'One sawtooth, locked to VCO 1',
        module: 'osc',
        why: 'A trumpet is one player, so one sawtooth reaches the filter. VCO stands for voltage-controlled oscillator, the part that makes the raw tone.',
        set: {
          'vcf.vco3': 9,
          'vcf.vco1': 0,
          'vco3.sync': true,
        },
        notes: {
          'vcf.vco3': 'VCO 3’s sawtooth, which has every harmonic for the filter to work on.',
          'vcf.vco1': 'VCO 1 leaves the mix but still sets the pitch.',
          'vco3.sync':
            'hard sync. VCO 3 restarts its wave on every cycle of VCO 1, so it plays VCO 1’s pitch. Both frequency sliders are level, so the sawtooth itself is unchanged; raise VCO 3’s slider and sync would sharpen the harmonics instead of the note.',
        },
        listen:
          'a bright, buzzy sawtooth. It sounds the same as without sync; the point is that VCO 1 now controls it.',
      },
      {
        title: 'A cutoff that starts low',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass. The cutoff has to start below the note so the envelope has somewhere to climb.',
        set: {
          'vcf.freq': 5.85,
          'vcf.res': 3,
          'vcf.kbd': 8,
        },
        notes: {
          'vcf.freq': 'where each note starts before it opens. Lower is more distant and muted.',
          'vcf.res': 'a moderate peak at the cutoff, for a brassy edge.',
          'vcf.kbd':
            'key tracking from the keyboard control voltage, so high notes are brighter than low ones and the climb stays the same size across the line.',
        },
        listen: 'the sawtooth goes dark and muted, like a trumpet heard from another room.',
      },
      {
        title: 'The bloom',
        module: 'env',
        why: 'The ADSR (attack, decay, sustain, release) envelope now opens the filter on each note. This bloom is the whole character of the sound: a trumpet gets brighter just after the note starts. SUSTAIN 6: the tone settles below full brightness, leaving room for the bloom. RELEASE 3 (59 ms): a quick stop.',
        set: {
          'vcf.adsr': 5.5,
          'adsr.a': 2.5,
          'adsr.d': 4,
          'adsr.s': 6,
          'adsr.r': 3,
        },
        notes: {
          'vcf.adsr': 'how far the envelope lifts the cutoff. At 0 the trumpet becomes an organ.',
          'adsr.a': 'the moment the lips take to start the tube sounding.',
          'adsr.d':
            'the bloom takes about a tenth of a second to settle. Much longer reads as a bowed string.',
        },
        listen:
          'each note opens up bright, then settles a little. Sweep DECAY to hear it go from a lip to a swell.',
      },
      {
        title: 'Slurred, with a small slide',
        module: 'glide',
        why: 'Portamento and legato join the notes the way a player slurs.',
        set: {
          'porta.on': true,
          'porta.amount': 1.4,
          'kbd.trig': 'single',
        },
        notes: {
          'porta.on': 'pitch slides between notes instead of jumping.',
          'porta.amount': 'a short slide, so slurs bend rather than jump.',
          'kbd.trig':
            'ARP’s name for legato. Overlapping notes stay on one envelope, so a slurred pair gets one bloom, not two.',
        },
        listen:
          'overlap two notes and the second one bends in with no fresh bloom. Play them detached and each blooms again.',
      },
      {
        title: 'Vibrato on the mod wheel',
        module: 'mod',
        why: 'The LFO (low-frequency oscillator, a slow wave for movement) is pre-wired to VCO 1’s pitch. Through sync, VCO 3 follows it.',
        set: {
          'vco1.fmLfo': 1,
          'lfo.speed': 5.8,
          'rev.left': 3,
          'rev.right': 3,
        },
        notes: {
          'vco1.fmLfo':
            'FM (frequency modulation) here means vibrato. Almost closed, so notes start straight. The mod wheel adds to this slider: push it up part-way through a long note and the vibrato arrives.',
          'lfo.speed': 'a natural vibrato rate.',
          'rev.right': 'a little spring, to put the trumpet in a room.',
        },
        listen:
          'hold a long note and raise the mod wheel. The pitch wavers. Switch SYNC off and the wheel no longer reaches the sound.',
      },
    ],
    context: {
      'vcf.adsr':
        'The bloom, and the whole character of the sound. At 0 the trumpet becomes an organ.',
      'adsr.d':
        'How long the bloom takes. Around a tenth of a second reads as a lip; much longer reads as a bowed string.',
      'vcf.freq': 'Where each note starts before it opens. Lower is more distant and more muted.',
      'adsr.s':
        'Where the tone settles. Keep it below full or there is nothing left for the bloom to do.',
      'vcf.kbd': 'Key tracking, so high notes are brighter than low ones rather than dull.',
      'vco3.sync':
        'On, so VCO 3 plays VCO 1’s pitch. Switch it off and VCO 3 runs on its own: the same note, but the mod wheel no longer reaches the sound.',
      'vco3.freq':
        'Left level with VCO 1, so sync changes nothing about the sawtooth. Raise it and sync turns it into a tone control: sharper harmonics, same note.',
      'vco1.fmLfo':
        'Vibrato depth on VCO 1, which VCO 3 follows through sync. Almost closed here, because the mod wheel adds to this slider — push the wheel up on a long note instead of moving it by hand.',
      'porta.amount': 'A short slide between notes, so slurs bend rather than jump.',
    },
    tweaks: [
      {
        id: 'vco1.fmLfo',
        try: 'Push the mod wheel up while a long note sounds; or, to hear the same thing on every note, raise this to 2.5',
        hear: 'With the wheel, vibrato arrives part-way through the note, as a player brings it in. With the slider at 2.5, every note wavers from the start.',
      },
      {
        id: 'vcf.freq',
        try: 'Lower to 5.5',
        hear: 'Darker and further away — a cup mute over the bell.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 6',
        hear: 'A pinched, nasal honk in the middle of the bloom: a harder mute.',
      },
      {
        id: 'adsr.d',
        try: 'Shorten to 2',
        hear: 'The bloom becomes a spit on the front of each note, closer to a hard tongued attack.',
      },
    ],
  },
  {
    id: 'clarinet-solo',
    name: 'Clarinet Solo',
    ref: 'A hollow, woody clarinet in its low register, with vibrato only on the longer notes',
    artist: 'Square-wave reed tone',
    tags: ['wind', 'lead', 'solo'],
    level: 2,
    blurb: 'A hollow, woody solo line with vibrato that only arrives on the longer notes.',
    how: 'A clarinet is a tube closed at one end, so it sounds mostly the odd harmonics — which is what a square wave is. VCO 1’s pulse at 50% gives that straight away, and the filter does very little: a middling cutoff, hardly any resonance and almost no envelope, because a clarinet does not brighten as it gets louder. One cable takes LFO SINE DELAYED to VCO 1’s LFO input, so the vibrato fades in about a second and a half into a held note instead of sitting on every note.',
    bpm: 84,
    riff: [
      [0, 55, 0.6],
      [0.5, 58, 1.1],
      [1.5, 60, 1.4],
      [3, 62, 0.6],
      [3.5, 60, 1.1],
      [4.5, 55, 2.6],
    ],
    steps: [
      {
        title: 'A square wave, on its own',
        module: 'osc',
        why: 'A clarinet is a tube closed at one end, so it sounds mostly the odd harmonics, which is what a square wave is. One VCO (voltage-controlled oscillator) is all it needs.',
        set: {
          'vco1.pw': 50,
          'vcf.vco1': 7,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.pw':
            'a square, hollow and woody. Move it away from the middle and the wood turns into a reed.',
          'vcf.vco1':
            'VCO 1’s pulse into the filter at a strong level. One oscillator, because one player.',
        },
        listen:
          'a hollow, buzzy tone that is still bright at the top. The filter will take that off next.',
      },
      {
        title: 'A filter that keeps out of the way',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass. Here it only takes the fizz off, because a clarinet keeps the same colour however hard it is blown.',
        set: {
          'vcf.freq': 6.38,
          'vcf.res': 1.5,
          'vcf.adsr': 0.8,
          'vcf.kbd': 8,
        },
        notes: {
          'vcf.freq':
            'above the note, removing the harsh top. Clarinets sit lower than most people expect.',
          'vcf.res': 'kept small. A peak would add colour a clarinet does not have.',
          'vcf.adsr': 'almost no envelope. Raise it and the sound starts to turn brassy.',
          'vcf.kbd': 'key tracking from the keyboard control voltage, so high notes stay clear.',
        },
        listen: 'the fizz goes and the hollow, woody middle is left.',
      },
      {
        title: 'The reed speaking',
        module: 'env',
        why: 'The ADSR (attack, decay, sustain, release) is the main envelope, opening the VCA (voltage-controlled amplifier, the volume stage). RELEASE 2.8 (50 ms): short, so notes last exactly as long as they are played.',
        set: {
          'adsr.a': 3.5,
          'adsr.d': 6,
          'adsr.s': 9.5,
          'adsr.r': 2.8,
        },
        notes: {
          'adsr.a': 'the reed starting to vibrate. At 0 the notes click.',
          'adsr.d': 'nearly full level held, because the note lasts as long as the air does.',
        },
        listen: 'a soft start and a clean stop on each note.',
      },
      {
        title: 'Slurred notes',
        module: 'glide',
        why: 'Portamento and legato make overlapping notes slide into each other on one envelope, as a wind player slurs.',
        set: {
          'porta.on': true,
          'porta.amount': 1.4,
          'kbd.trig': 'single',
        },
        notes: {
          'porta.on': 'pitch slides between notes.',
          'porta.amount': 'a small slide.',
          'kbd.trig':
            'ARP’s name for legato. A slurred pair runs on one envelope instead of restarting.',
        },
        listen: 'overlap two notes and hear the pitch bend across with no new attack.',
      },
      {
        title: 'Vibrato that waits',
        module: 'patch',
        why: 'The LFO (low-frequency oscillator, the slow wave behind vibrato) has a second output whose sine fades in after each new note. A cable brings it to VCO 1’s pitch. LFO SINE DELAYED → VCO 1 FM (LFO): replaces the plain LFO sine at that input. The mod wheel feeds the plain sine, so it does nothing here.',
        set: {
          'vco1.fmLfo': 1.8,
          'lfo.vibDelay': 5,
          'lfo.vibDepth': 7,
          'lfo.speed': 5.6,
          'rev.left': 3,
          'rev.right': 3,
        },
        notes: {
          'vco1.fmLfo':
            'FM (frequency modulation) here means vibrato depth. Clarinet vibrato is narrow: keep it under 3.',
          'lfo.vibDelay': 'how long a note is held before the vibrato appears.',
          'lfo.vibDepth': 'the strength of the delayed sine.',
          'lfo.speed': 'the vibrato rate.',
          'rev.right': 'a little room.',
        },
        cables: [['j.lfoDelayed', 'j.vco1Lfo']],
        listen:
          'short notes stay straight; hold one and it starts to waver after a second and a half.',
      },
    ],
    context: {
      'vco1.pw':
        'The clarinet. At 50% it is hollow and odd-harmonic; move it away from the middle and the wood turns into a reed.',
      'vcf.freq':
        'How much fizz comes off the top of the square. Clarinets sit lower than most people expect.',
      'vcf.res':
        'Kept small on purpose. Resonance adds a peak, and a clarinet has a flat, even tone.',
      'vcf.adsr': 'Almost nothing. Raise it and the instrument starts to sound like brass instead.',
      'adsr.a': 'The reed speaking: about 30 ms. At 0 the notes click.',
      'adsr.s': 'Nearly full, because the note lasts as long as the air does.',
      'lfo.vibDelay':
        'How long a note has to be held before the vibrato appears. At 5 it is about a second and a half.',
      'vco1.fmLfo':
        'Overall vibrato depth, now scaling the delayed sine. Clarinet vibrato is narrow: keep it under 3. The cable into the jack below replaces the slider’s own LFO sine, and that is also what the mod wheel feeds, so the wheel does nothing on this patch: the vibrato arrives on its own once a note has been held past VIB DELAY.',
      'kbd.trig': 'SINGLE, so a slurred pair of notes runs on one envelope.',
    },
    tweaks: [
      {
        id: 'lfo.vibDelay',
        try: 'Set to 0',
        hear: 'Vibrato on every note from the start, which sounds mechanical rather than played.',
      },
      {
        id: 'vco1.pw',
        try: 'Move to 25',
        hear: 'Thinner and more nasal: an oboe rather than a clarinet.',
      },
      {
        id: 'vcf.kbd',
        try: 'Lower to 3',
        hear: 'The top of the line goes dull while the bottom stays the same — the tone stops being even across the range.',
      },
      {
        id: 'vcf.freq',
        try: 'Lower to 6',
        hear: 'The dark, woody bottom register, with the top of the phrase almost swallowed.',
      },
    ],
  },
  {
    id: 'bassoon-solo',
    name: 'Bassoon Solo',
    ref: 'Dark and low with a soft front on every note, the double reed of a bassoon',
    artist: 'Double-reed tone by subtractive synthesis',
    tags: ['wind', 'lead', 'solo'],
    level: 2,
    blurb: 'A dark double-reed voice low down, with a soft front on every note.',
    how: 'A bassoon is a long double-reed instrument, so the tone is dark but not smooth: there is a nasal peak sitting inside it. VCO 1’s pulse at 40% and VCO 3’s sawtooth play the same low note a few cents apart for the reediness, the cutoff is kept low with enough resonance to make the peak, and the attack is slow enough to hear the note start rather than arrive.',
    bpm: 76,
    riff: [
      [0, 45, 0.6],
      [0.5, 48, 1.1],
      [1.5, 50, 1.4],
      [3, 53, 0.6],
      [3.5, 50, 1.1],
      [4.5, 45, 2.6],
    ],
    steps: [
      {
        title: 'Pulse and sawtooth, low down',
        module: 'osc',
        why: 'A bassoon is a long double-reed tube: dark but reedy. Two VCOs (voltage-controlled oscillators) play the same note a few cents apart for that reediness.',
        set: {
          'vco1.pw': 40,
          'vcf.vco1': 7,
          'vcf.vco3': 5,
          'vco3.fine': -0.2,
        },
        notes: {
          'vco1.pw':
            'wider than an oboe’s, keeping some weight. Nearer 20% it becomes an oboe; nearer 50% the nasal edge goes and it turns woody.',
          'vcf.vco1': 'the pulse leads and VCO 3’s sawtooth fills in the harmonics underneath.',
          'vco3.fine': 'a few cents flat, so the tone moves slowly instead of sounding electronic.',
        },
        listen: 'hold a low note. A buzzy, reedy tone with a slow, gentle beating.',
      },
      {
        title: 'Dark, with a nasal peak',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass: it keeps the lows and cuts the highs. The cutoff decides bassoon rather than oboe.',
        set: {
          'vcf.freq': 6.27,
          'vcf.res': 3.5,
          'vcf.adsr': 2,
          'vcf.kbd': 7,
        },
        notes: {
          'vcf.freq': 'low, so most of the buzz goes.',
          'vcf.res':
            'lifts one part of what is left. That nasal peak is the double reed; without it the sound is just a muffled saw.',
          'vcf.adsr': 'a small lift at the start of each note.',
          'vcf.kbd':
            'key tracking, from the keyboard control voltage, so the top of the phrase keeps its edge.',
        },
        listen: 'the tone goes dark but keeps a honky, nasal core.',
      },
      {
        title: 'A soft front to each note',
        module: 'env',
        why: 'The ADSR (attack, decay, sustain, release) envelope opens the VCA (voltage-controlled amplifier, the volume stage). A big reed takes longer to start than a small one. RELEASE 3 (59 ms): short, so runs stay clean.',
        set: {
          'adsr.a': 4,
          'adsr.d': 6,
          'adsr.s': 9,
          'adsr.r': 3,
        },
        notes: {
          'adsr.a':
            'a soft front, enough to hear each note start rather than arrive. Shorter and the reed sounds small.',
          'adsr.d': 'high sustain, so held notes stay full.',
        },
        listen: 'a slight swell at the start of each note and a clean end.',
      },
      {
        title: 'Slurs and a little vibrato',
        module: 'glide',
        why: 'Portamento slurs overlapping notes, and a little vibrato sits ready on the mod wheel.',
        set: {
          'porta.on': true,
          'porta.amount': 1.8,
          'kbd.trig': 'single',
          'vco1.fmLfo': 1,
          'lfo.speed': 5,
          'rev.left': 3,
          'rev.right': 3,
        },
        notes: {
          'porta.amount': 'pitch slides about a tenth of a second between notes.',
          'kbd.trig': 'ARP’s name for legato. Overlapping notes run on one envelope.',
          'vco1.fmLfo':
            'LFO is the low-frequency oscillator, pre-wired to VCO 1’s pitch; FM (frequency modulation) here means vibrato. Almost closed so notes start straight; the mod wheel pushes it up.',
          'lfo.speed': 'a slow, relaxed vibrato.',
          'rev.right': 'a little room.',
        },
        listen:
          'push the mod wheel on a long note. Only VCO 1 wavers, so the beating between the two moves as well.',
      },
    ],
    context: {
      'vco1.pw':
        'The width of the reed. Nearer 20% it becomes an oboe; nearer 50% the nasal edge goes and it turns woody.',
      'vco3.fine':
        'A few cents between the two oscillators, so the tone moves slowly instead of standing still.',
      'vcf.freq':
        'How dark the instrument is. This is the control that decides bassoon rather than oboe.',
      'vcf.res': 'The nasal peak inside the dark tone. Without it the sound is just a muffled saw.',
      'vcf.kbd': 'Key tracking, so the top of the phrase does not lose its edge.',
      'adsr.a': 'The soft front: about 45 ms. Shorten it and the reed starts to sound small.',
      'adsr.r': 'Short, so runs stay clean rather than blurring together.',
      'vco1.fmLfo':
        'Vibrato depth on VCO 1 only, which makes the beating between the two oscillators move as well. The mod wheel adds to this slider, so leave it almost closed and push the wheel up while a long note sounds.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Raise to 7.5',
        hear: 'The instrument shrinks: the same patch played up here is a cor anglais.',
      },
      {
        id: 'adsr.a',
        try: 'Set to 0',
        hear: 'Each note starts instantly and the reed disappears — it becomes a plain low synth line.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 6',
        hear: 'The nasal peak takes over and the tone starts to honk.',
      },
      {
        id: 'vco1.fmLfo',
        try: 'Push the mod wheel up on a held note; or raise this to 2.5 to get it on every note',
        hear: 'A wide, late vibrato of the kind a soloist uses at the end of a phrase.',
      },
    ],
  },
  {
    id: 'flute-chiff-line',
    name: 'Flute Line',
    ref: 'An almost pure tone with a puff of breath at the start, a flute or wooden recorder',
    artist: 'Filtered square with a noise chiff',
    tags: ['wind', 'lead', 'solo'],
    level: 3,
    blurb: 'An almost pure tone with a short breath of noise at the start of every note.',
    how: 'A flute is nearly a sine wave with a puff of air on the front, so this patch splits the two jobs between the two envelopes. VCO 1’s pulse at 50% is a square, and the cutoff is parked just above the note so the filter takes off everything above the fundamental: what is left is nearly a pure tone. The AR envelope drives the VCA, so loudness has a soft front and a quick stop. That leaves the ADSR free to do nothing but the chiff: attack 0, a very short decay and no sustain, sent to the cutoff, so the filter flings open for about 30 ms at the start of each note and lets a burst of noise through before closing again.',
    bpm: 100,
    riff: [
      [0, 76, 0.55],
      [0.5, 79, 1.1],
      [1.5, 81, 1.4],
      [3, 79, 0.55],
      [3.5, 76, 1.1],
      [4.5, 74, 2.6],
    ],
    steps: [
      {
        title: 'A square, filtered down to the fundamental',
        module: 'osc',
        why: 'A flute is nearly a pure tone with a puff of air on the front. The tone starts from a square wave on one VCO (voltage-controlled oscillator), and the filter will strip it down.',
        set: {
          'vcf.vco1': 6.5,
          'vco1.pw': 50,
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.vco1':
            'VCO 1’s pulse is the note itself. Everything else in this patch is the breath.',
          'vco1.pw':
            'a square, odd harmonics only. Move it off the middle and harmonics come back that the filter cannot remove, so the flute turns reedy.',
        },
        listen: 'a hollow, reedy square for now, with a bright top.',
      },
      {
        title: 'The cutoff parked on the note',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a 24 dB low-pass. Parked just above the note, it takes off nearly everything but the fundamental.',
        set: {
          'vcf.freq': 5.25,
          'vcf.res': 2,
          'vcf.kbd': 10,
        },
        notes: {
          'vcf.freq':
            'a little above the note, leaving an almost pure tone. Raise it and a hollow, clarinet-like edge shows through.',
          'vcf.res': 'a small peak at the cutoff.',
          'vcf.kbd':
            'full key tracking from the keyboard control voltage, so the cutoff stays the same distance above every note. Lower it and the bottom of the line goes reedy.',
        },
        listen: 'the square softens to a round, flute-like tone across the whole keyboard.',
      },
      {
        title: 'Noise waiting behind the filter',
        module: 'mixer',
        why: 'Noise goes into the filter, ready to become the breath at the start of each note. COLOR 7 (between pink and white).',
        set: {
          'vcf.noise': 2.1,
          'noise.color': 7,
        },
        notes: {
          'vcf.noise': 'a low level. Above 4 it hisses all the way through the note.',
          'noise.color':
            'towards pink is softer and woodier; at 10 the chiff is sharper and brighter.',
        },
        listen:
          'with the cutoff this low, the noise is barely there. It only gets out when the filter opens, in step 5.',
      },
      {
        title: 'The AR envelope takes the VCA',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) sets the volume. It moves from the ADSR to the simpler AR envelope, which rises, holds while the key is down, then falls.',
        set: {
          'vca.adsr': 0,
          'vca.ar': 10,
          'ar.a': 3,
          'ar.r': 2.5,
        },
        notes: {
          'vca.adsr':
            'the ADSR (attack, decay, sustain, release) no longer controls loudness, leaving it free for the chiff.',
          'vca.ar':
            'AR stands for attack and release. It now opens the VCA fully through the linear input, for an even fade.',
          'ar.a': 'the soft front of the note.',
          'ar.r': 'the line stops when you stop.',
        },
        listen:
          'notes sound blown, with a soft start and full level held. Turn AR (LIN) down and the sound disappears.',
      },
      {
        title: 'The ADSR becomes the chiff',
        module: 'env',
        why: 'With the VCA handled by the AR, the ADSR does one job: the chiff, a brief opening of the filter at the start of each note. SUSTAIN 0: the filter falls straight back or the note stays bright. RELEASE 0 (6 ms): nothing lingers.',
        set: {
          'adsr.a': 0,
          'adsr.d': 2,
          'adsr.s': 0,
          'adsr.r': 0,
          'vcf.adsr': 5,
        },
        notes: {
          'adsr.a': 'instant.',
          'adsr.d':
            'the length of the chiff. Much past 3 it stops being a breath and becomes a blip.',
          'vcf.adsr':
            'how far the filter flings open, letting noise and the top of the square through.',
        },
        listen:
          'a short puff of air on every note. Pull ADSR (VCF CONTROL) to 0 to hear it vanish.',
      },
      {
        title: 'Slurs, a wheel and a room',
        module: 'glide',
        why: 'Portamento, legato and a room finish the line. Vibrato waits on the mod wheel.',
        set: {
          'porta.on': true,
          'porta.amount': 1.3,
          'kbd.trig': 'single',
          'lfo.speed': 5.4,
          'rev.left': 3.5,
          'rev.right': 3.5,
        },
        notes: {
          'porta.amount': 'a short slide between notes.',
          'kbd.trig':
            'ARP’s name for legato. Both envelopes hold on overlapping notes, so a slurred pair gets one chiff, not two.',
          'lfo.speed':
            'the rate of the LFO (low-frequency oscillator). VCO 1’s LFO (FM) slider stays at 0, so the line is straight until the mod wheel raises it.',
          'rev.right': 'some spring.',
        },
        listen:
          'slur two notes and the second has no chiff; push the mod wheel on a long note for vibrato.',
      },
    ],
    context: {
      'vcf.vco1':
        'The level of the square, which is the note itself. Everything else here is the breath.',
      'vco1.pw':
        'At 50% the square has only odd harmonics, and the filter takes most of those off. Move it away from the middle and harmonics come back that the filter cannot reach, so the flute turns reedy.',
      'vcf.freq':
        'Where the cutoff sits above the note. This is what makes the tone pure: raise it and the square starts to show through as a hollow, clarinet-like edge.',
      'vcf.kbd':
        'Full key tracking, so the cutoff stays the same distance above every note. Lower it and the top of the line goes pure while the bottom goes reedy.',
      'vcf.noise':
        'How much air there is to let through at the start. Above 4 it hisses all the way through the note.',
      'noise.color':
        'Towards pink the breath is softer and woodier; at 10 it is a sharper, brighter chiff.',
      'vcf.adsr':
        'The size of the chiff: how far the filter flings open at the start of each note.',
      'adsr.d': 'The length of the chiff. Much past 3 it stops being a breath and becomes a blip.',
      'adsr.s':
        'Held at 0 on purpose — the filter must fall straight back or the note stays bright.',
      'ar.a': 'The soft front of the note itself, about 20 ms.',
      'ar.r': 'Short, so the line stops when you stop.',
      'vca.ar':
        'The AR now opens the VCA. Turn it down and the sound disappears, because the ADSR is no longer doing that job.',
      'vca.adsr': 'Set to 0 so the ADSR is free to be the chiff envelope and nothing else.',
      'vco1.fmLfo':
        'Vibrato depth on VCO 1, left at 0 so the line starts straight. The mod wheel adds to this slider, so push the wheel up on a long note to bring vibrato in and drop it for the next phrase.',
    },
    tweaks: [
      {
        id: 'vcf.adsr',
        try: 'Lower to 2',
        hear: 'The chiff almost disappears and the line turns into a plain, soft tone.',
      },
      {
        id: 'adsr.d',
        try: 'Raise to 4',
        hear: 'The breath stretches into a small swell on the front of each note — more of a recorder than a flute.',
      },
      {
        id: 'vcf.noise',
        try: 'Raise to 5',
        hear: 'A breathy, wind-blown tone with air behind the whole note, not just the start.',
      },
      {
        id: 'ar.a',
        try: 'Raise to 6',
        hear: 'Each note fades in slowly, and the chiff arrives before the note does — the two stop belonging to each other.',
      },
    ],
  },
  {
    id: 'lag-sub-knock',
    name: 'Pressure Knock',
    ref: 'A very low knock with no click, felt as much as heard: abstract sub-bass percussion',
    artist: 'Classic technique',
    tags: ['perc', 'sub', 'abstract'],
    level: 3,
    blurb: 'A very low knock with no click on the front, shaped entirely by the lag processor.',
    how: 'The keyboard gate is patched into the lag processor, which rounds its square edges into a slow rise and a falling tail. That rounded voltage is the only thing opening the VCA, so LAG TIME sets the whole shape of every hit and neither envelope is used at all. VCO 1 sits low and the filter is shut down to around 110 Hz, so little more than the fundamental gets out.',
    bpm: 84,
    riff: [
      [0, 36, 0.25],
      [1, 31, 0.25],
      [2, 36, 0.25],
      [2.5, 36, 0.2],
      [3, 31, 0.25],
    ],
    steps: [
      {
        title: 'One low pulse, filter nearly shut',
        module: 'osc',
        why: 'One VCO (voltage-controlled oscillator) plays a low square, and the VCF (voltage-controlled filter, a low-pass) is closed down so almost nothing but the fundamental gets out. No bright harmonics means no click on the front. VCO 1 FREQUENCY 4.4 (219 Hz on middle C): the phrase’s low notes bring it down to 41–55 Hz, sub-bass territory. Low keys give the deepest hits.',
        set: {
          'vco1.freq': 4.36,
          'vco1.pw': 50,
          'vcf.vco1': 9,
          'vcf.freq': 4.19,
          'vcf.res': 3.5,
          'vcf.kbd': 3,
          'vcf.adsr': 0,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.pw': 'a square at a strong level.',
          'vcf.freq':
            'with some key tracking this lands near 110 Hz on the low notes. Raise it and the knock grows a hard edge.',
          'vcf.res': 'a lift at the cutoff that thickens the body without brightening it.',
          'vcf.adsr': 'light key tracking and no envelope sweep.',
        },
        listen: 'a round, low hum on held notes, felt as much as heard.',
      },
      {
        title: 'Take both envelopes off the VCA',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier, the volume stage) has two control inputs. Both envelopes are about to be replaced, so the sliders are set for what comes next.',
        set: {
          'vca.adsr': 0,
          'vca.ar': 10,
          'adsr.s': 7,
          'adsr.r': 3,
        },
        notes: {
          'vca.adsr':
            'ADSR stands for attack, decay, sustain, release, the main envelope. It no longer touches the loudness.',
          'vca.ar':
            'AR is the simpler attack-release envelope, on the linear input. For now it opens the VCA on its own; after the next cables this slider becomes the depth of whatever is patched there.',
        },
        listen:
          'notes now start and stop abruptly with a small click, because the AR is quick and square.',
      },
      {
        title: 'Gate into the lag processor',
        module: 'patch',
        why: 'The lag processor is ARP’s slew limiter: it cannot jump, so any sudden change comes out as a slope. GATE OUT → LAG IN (7): the keyboard gate replaces the envelope follower that is normally wired to input 7. The square on-off gate comes out rounded, with a slow rise and a falling tail.',
        set: {
          'vp.lag': 5,
        },
        notes: {
          'vp.lag':
            'the whole shape of the hit. Below about 3 a click comes back; above 7 the knocks smear into each other.',
        },
        cables: [['j.gateOut', 'j.vp7']],
        listen: 'no change yet. The rounded gate is not reaching the VCA.',
      },
      {
        title: 'Lag output to the VCA',
        module: 'patch',
        why: 'The rounded gate now opens the VCA, and nothing else does. Neither envelope is shaping this sound. LAG OUT → VCA CNTRL (LIN): replaces the AR envelope at the linear input. AR (LIN) at 10 now sets the depth of the lagged gate; at 0 there is no sound at all.',
        set: {},
        cables: [['j.lagOut', 'j.vcaLin']],
        listen:
          'the click is gone. Each note swells in quickly and fades out softly, a knock you feel in the chest. Sweep LAG TIME while playing: short gets punchy, long turns each hit into a thud with a tail.',
      },
      {
        title: 'A little spring',
        module: 'fx',
        why: 'A touch of spring reverb puts the knock in a room.',
        set: {
          'rev.left': 1.5,
          'rev.right': 1.5,
        },
        notes: {
          'rev.right':
            'the app plays in mono, so the two add together. Kept low, because any more and the tail starts to compete with the next hit and muddies the low end.',
        },
        listen:
          'a short, dark space behind each knock. Raise both sliders to hear the low end go muddy.',
      },
    ],
    context: {
      'vp.lag':
        'The whole shape of the hit: how fast it arrives and how long it takes to go. Below about 3 a click comes back; above 7 the knocks smear into each other.',
      'vca.ar':
        'No longer the AR envelope — it is the depth of the lagged gate. At 0 there is no sound at all.',
      'vca.adsr': 'Held at 0 so the ADSR has nothing to do with the loudness.',
      'vcf.freq':
        'How much body is left above the fundamental. Raise it and the knock grows a hard edge.',
      'vco1.freq':
        'The pitch of the knock. The keyboard moves it, so low keys give the deepest hits.',
      'vcf.res': 'A little lift at the cutoff, which thickens the body without brightening it.',
    },
    tweaks: [
      {
        id: 'vp.lag',
        try: 'Raise to 7',
        hear: 'Each knock swells instead of arriving, and the hits run into one another.',
      },
      {
        id: 'vp.lag',
        try: 'Lower to 1',
        hear: 'The lag stops doing anything useful and you get a bare, clicking gate.',
      },
      {
        id: 'vcf.freq',
        try: 'Raise to 6',
        hear: 'A hard knuckle on the front of the knock, closer to a rap on wood.',
      },
      {
        id: 'vcf.res',
        try: 'Push to 8',
        hear: 'The body starts to ring at the cutoff and the knock takes on a pitch of its own.',
      },
    ],
  },
  {
    id: 'esw-two-colour-hit',
    name: 'Two-Colour Hit',
    ref: 'One hit that alternates by itself between a wooden knock and a metallic clank',
    artist: 'Classic technique',
    tags: ['perc', 'abstract', 'experimental'],
    level: 3,
    blurb:
      'A hit that alternates between a soft wooden knock and a metallic clank without you touching anything.',
    how: 'The electronic switch passes terminal A to C for one half of each sample-and-hold clock cycle and terminal B for the other. VCO 2’s triangle goes to A and the ring modulator goes to B, and C feeds the filter in place of VCO 1, so the hits take the two colours in turn. The S&H RATE slider sets how long each colour lasts; set slower than the pattern, it changes every second or third hit rather than every one.',
    bpm: 112,
    riff: [
      [0, 48, 0.25],
      [0.75, 48, 0.25],
      [1.5, 55, 0.25],
      [2, 48, 0.25],
      [3, 43, 0.25],
      [3.5, 48, 0.25],
    ],
    steps: [
      {
        title: 'Two colours to choose from',
        module: 'osc',
        why: 'Two colours are prepared: a soft wooden one and a metallic one. VCO stands for voltage-controlled oscillator; the ring modulator multiplies two signals together.',
        set: {
          'vco1.freq': 5.52,
          'vco2.freq': 5.18,
          'ring.a': 10,
          'ring.b': 10,
        },
        notes: {
          'vco1.freq':
            'only the metallic colour uses it. Move it and the clank changes while the wooden hits stay put.',
          'vco2.freq':
            'used by both colours, so it moves the whole sound. Its triangle is the soft one.',
          'ring.a':
            'full level for VCO 1’s sawtooth and VCO 2’s sine. The ratio is awkward, so the result gives sums and differences that do not settle on a note.',
        },
        listen:
          'VCO 1’s pulse, which still feeds the filter by default, now more than an octave higher. The two colours are not heard yet.',
      },
      {
        title: 'Feed both into the switch',
        module: 'patch',
        why: 'The electronic switch passes A to C for one half of each sample-and-hold clock cycle and B for the other. VCO 2 TRI → ELEC SWITCH A: the triangle, soft and wooden, a few quiet harmonics. RING MOD OUTPUT → ELEC SWITCH B: the clangy, metallic colour.',
        set: {},
        cables: [
          ['j.vco2tri', 'j.eswA'],
          ['j.ringOut', 'j.eswB'],
        ],
        listen: 'no change. Terminal C is not connected to anything yet.',
      },
      {
        title: 'Switch output into the filter',
        module: 'patch',
        why: 'The switch output goes into the VCF (voltage-controlled filter) in place of VCO 1. ELEC SWITCH C → VCF AUDIO (VCO 1): disconnects VCO 1’s pulse from this input.',
        set: {
          'vcf.vco1': 8,
          'vcf.freq': 5.71,
          'vcf.res': 4,
          'vcf.kbd': 4,
          'vcf.adsr': 2,
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.vco1':
            'now the level of whichever colour the switch is passing. At 0 there is no sound.',
          'vcf.freq': 'how much top is left on the clank. Lower it and the two colours grow alike.',
          'vcf.res': 'a clear peak at the cutoff.',
          'vcf.kbd': 'some key tracking.',
          'vcf.adsr': 'a small lift on the front of each note, which makes it sound struck.',
        },
        cables: [['j.eswC', 'j.vcfVco1']],
        listen:
          'hold a note. The tone flips between wooden and metallic a few times a second at the default clock.',
      },
      {
        title: 'Slow the clock down',
        module: 'util',
        why: 'The S&H (sample-and-hold) clock sets how fast the switch flips.',
        set: {
          'sh.rate': 2,
        },
        notes: {
          'sh.rate':
            'each colour lasts about three quarters of a second, slower than the pattern, so a run of hits is wooden, then a run is metallic. Raise it past 5 and the switch flips inside a single hit, tearing it in half.',
        },
        listen:
          'the colour now holds for longer before changing. Play steady notes and count how many land on each colour.',
      },
      {
        title: 'Short hits, fired from TRIG IN',
        module: 'amp',
        why: 'The notes become short, even hits. The VCA (voltage-controlled amplifier, the volume stage) moves to the AR envelope.',
        set: {
          'vca.adsr': 0,
          'vca.ar': 10,
          'ar.a': 0,
          'ar.r': 4,
          'adsr.a': 0,
          'adsr.d': 3.5,
          'adsr.s': 0,
          'adsr.r': 3.5,
          'env.src': 'trig',
          'mix.vca': 9,
          'rev.left': 2,
          'rev.right': 2,
        },
        notes: {
          'vca.ar': 'AR (attack and release) now sets the loudness through the linear input.',
          'ar.r': 'an instant start, and the release is the length of the hit.',
          'adsr.r':
            'ADSR stands for attack, decay, sustain, release. It only drives the small filter lift now, as a quick blip.',
          'env.src':
            'each key fires the envelopes once, rising and falling at once, so every hit is the same length whatever the key does.',
          'mix.vca': 'level up, a touch of room.',
        },
        listen: 'short, punchy hits that change colour on their own.',
      },
    ],
    context: {
      'sh.rate':
        'How long each colour lasts. Raise it past 5 and the switch flips inside a single hit, which tears it in half.',
      'vcf.vco1':
        'The level of the switch output, whichever colour it is passing. At 0 there is no sound at all.',
      'vco1.freq':
        'Only the metallic colour uses VCO 1. Move it and the clank changes while the wooden hits stay put.',
      'vco2.freq': 'Used by both colours, so this moves the whole sound.',
      'vcf.freq':
        'How much top is left on the clank. Lower it and the two colours grow more alike.',
      'vcf.adsr':
        'A small filter lift on the front of each hit, which is what makes it sound struck.',
      'ar.r': 'The length of the hit.',
      'env.src': 'TRIG IN keeps every hit the same length, whatever the key does.',
    },
    tweaks: [
      {
        id: 'sh.rate',
        try: 'Raise to 7',
        hear: 'The switch flips several times inside each hit: a buzzing hybrid rather than two colours.',
      },
      {
        id: 'sh.rate',
        try: 'Lower to 0.5',
        hear: 'Long runs of one colour, then long runs of the other.',
      },
      {
        id: 'vco1.freq',
        try: 'Slide between 5.5 and 6.5',
        hear: 'The metal changes size while the wooden hits stay exactly where they were.',
      },
      {
        id: 'ar.r',
        try: 'Raise to 6.5',
        hear: 'Both colours are left to ring, and the difference between them becomes much clearer.',
      },
    ],
  },
  {
    id: 'sh-stepped-ping',
    name: 'Stepped Ping',
    ref: 'Short ringing pings that land on a new random pitch every time, for modular percussion',
    artist: 'Classic technique',
    tags: ['perc', 'abstract', 'random'],
    level: 3,
    blurb: 'A short ringing ping that lands on a new, unrepeatable pitch at every hit.',
    how: 'The filter is at full resonance, so it rings on its own and a little noise is enough to set it going. The keyboard gate is patched to the sample-and-hold’s external clock input, so a new random voltage is picked at the exact moment of each hit, and that voltage goes to the filter’s CONTROL input in place of the keyboard. The pitch of the ring is therefore chosen by the sample-and-hold and cannot be played.',
    bpm: 100,
    riff: [
      [0, 60, 0.25],
      [0.5, 60, 0.25],
      [1, 60, 0.25],
      [1.75, 60, 0.25],
      [2.5, 60, 0.25],
      [3, 60, 0.25],
      [3.5, 60, 0.25],
    ],
    steps: [
      {
        title: 'The filter is the sound source',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) becomes the sound source. At full resonance it rings on its own as a sine wave, and a little noise is enough to strike it.',
        set: {
          'vcf.vco1': 0,
          'vcf.res': 10,
          'vcf.freq': 5.46,
          'vcf.noise': 2.5,
          'noise.color': 8,
          'vcf.adsr': 1.5,
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.vco1': 'VCO 1 (voltage-controlled oscillator 1) comes out of the filter’s mixer.',
          'vcf.res':
            'at MAX the filter is the oscillator. Below about 9 the pings turn into dull taps.',
          'vcf.freq': 'the centre the random pitches will spread around.',
          'noise.color':
            'the striker, towards white. Too much and you hear hiss between pitches instead of a clean ping.',
          'vcf.adsr': 'a small lift in pitch on each hit.',
        },
        listen: 'a clear, singing tone with a faint breath in it.',
      },
      {
        title: 'Clock the sample-and-hold from the keyboard',
        module: 'patch',
        why: 'The S&H (sample-and-hold) takes a reading of its input, the noise generator by default, each time its clock fires, and holds it. GATE OUT → EXT CLK IN: the keyboard gate replaces the internal clock. The RATE slider stops working, and a new reading is taken each time a key goes down: one new value per hit.',
        set: {
          'sh.level': 8,
        },
        notes: {
          'sh.level': 'the size of the readings, before the next slider scales them.',
        },
        cables: [['j.gateOut', 'j.shExtClk']],
        listen: 'no change yet. The readings are not reaching the filter.',
      },
      {
        title: 'That reading sets the pitch',
        module: 'patch',
        why: 'The random reading now sets the filter’s cutoff, and so the pitch of the ring. S/H OUT → VCF CONTROL (KYBD CV): replaces the keyboard tracking at this input. KYBD CV means keyboard control voltage, the pitch signal from the keys; the keys no longer set the pitch.',
        set: {
          'vcf.kbd': 8,
        },
        notes: {
          'vcf.kbd':
            'no longer key tracking. It is the depth of the random voltage, so it sets how far apart the pitches land. At 0 every hit is the same note.',
        },
        cables: [['j.shOut', 'j.vcfKbd']],
        listen: 'every key press rings at a new pitch you cannot choose.',
      },
      {
        title: 'Short, even hits',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier, the volume stage) moves to the AR envelope, so the length of each ping is set on its own.',
        set: {
          'vca.adsr': 0,
          'vca.ar': 10,
          'ar.a': 0,
          'ar.r': 4.5,
          'adsr.a': 0,
          'adsr.d': 3,
          'adsr.s': 0,
          'adsr.r': 3,
        },
        notes: {
          'vca.ar': 'AR (attack and release) takes over the loudness through the linear input.',
          'ar.r': 'an instant start and a short ring-out. Longer turns each ping into a bell.',
          'adsr.r':
            'ADSR stands for attack, decay, sustain, release. It now only drives the small pitch lift, as a quick blip.',
        },
        listen: 'held keys still ring while held, then fall away.',
      },
      {
        title: 'Fire it from TRIG IN',
        module: 'mode',
        why: 'TRIG IN fires each hit identically, and the level and room are set.',
        set: {
          'env.src': 'trig',
          'mix.vca': 9,
          'out.phones': 8,
          'rev.left': 3,
          'rev.right': 3,
        },
        notes: {
          'env.src':
            'each key press fires the envelopes once, rising and falling at once, however long it is held.',
          'out.phones': 'level up.',
          'rev.right': 'a little spring.',
        },
        listen: 'even, short pings. Only the pitch changes, and that is out of your hands.',
      },
    ],
    context: {
      'vcf.res':
        'At MAX the filter is the oscillator. Back it off below about 9 and the pings stop ringing and turn into dull taps.',
      'vcf.kbd':
        'No longer key tracking — it is the depth of the random voltage, so it sets how far apart the pitches can land. At 0 every hit is the same note.',
      'sh.level':
        'The size of the steps before the slider above scales them. Another way to narrow or widen the spread.',
      'vcf.freq': 'The centre the random pitches spread around.',
      'vcf.noise':
        'The striker. Too much and you hear hiss between the pitches instead of a clean ping.',
      'ar.r': 'The length of each ping.',
      'env.src': 'TRIG IN keeps the hits even. The pitch still changes on every one.',
    },
    tweaks: [
      {
        id: 'vcf.kbd',
        try: 'Lower to 3',
        hear: 'The pitches close up into a narrow band: one object being struck in slightly different places.',
      },
      {
        id: 'vcf.kbd',
        try: 'Raise to 10',
        hear: 'A wide, unpredictable spread from low thuds to high tings.',
      },
      {
        id: 'ar.r',
        try: 'Raise to 7',
        hear: 'Long ringing tails that overlap, so several random pitches sound at once.',
      },
      {
        id: 'vcf.freq',
        try: 'Lower to 5',
        hear: 'The whole spread moves down into a set of low, wooden pings.',
      },
    ],
  },
  {
    id: 'pw-grain-scrape',
    name: 'Grain Scrape',
    ref: 'A dry scrape broken into some thirty grains a second, a granular modular texture',
    artist: 'Classic technique',
    tags: ['perc', 'abstract', 'texture'],
    level: 3,
    blurb: 'A short dry scrape made of about thirty separate grains a second.',
    how: 'VCO 3 is the only oscillator here, and a cable takes its PULSE output to the filter in place of the sawtooth the mixer normally gets. VCO 3 has its own pulse-width input, and the sample-and-hold is patched into it at the top of its rate: the width jumps to a new random value thirty times a second, and each jump is a step in the waveform that the ear hears as a grain. Take that cable out and the ADSR comes back at that input, which sweeps the width once per hit instead of jumping it.',
    bpm: 104,
    riff: [
      [0, 60, 0.3],
      [1, 55, 0.3],
      [2, 62, 0.3],
      [2.75, 60, 0.3],
      [3.5, 57, 0.3],
    ],
    steps: [
      {
        title: 'VCO 3 only, as a pulse',
        module: 'patch',
        why: 'VCO 3 (voltage-controlled oscillator 3) becomes the only source, sending its pulse wave. A pulse is the only wave with a width to modulate. VCO 3 PULSE WIDTH 50%: a square. VCO 3 PULSE → VCF AUDIO (VCO 3): replaces the pre-wired sawtooth at the filter with the pulse.',
        set: {
          'vcf.vco1': 0,
          'vcf.vco3': 8,
          'vco3.freq': 5.72,
          'vco3.pw': 50,
        },
        notes: {
          'vcf.vco1': 'VCO 1 out, VCO 3 in.',
          'vcf.vco3': 'the pitch under the scrape. The keyboard moves it.',
        },
        cables: [['j.vco3pulse', 'j.vcfVco3']],
        listen: 'a plain, hollow square tone, fairly high.',
      },
      {
        title: 'Random widths, thirty a second',
        module: 'patch',
        why: 'PWM (pulse-width modulation) means moving the width of a pulse. VCO 3’s PWM input is pre-wired from the ADSR; a cable replaces it with the S&H (sample-and-hold), which jumps to a new random level on each clock tick. S/H OUT → VCO 3 PWM: the random steps now set the width.',
        set: {
          'vco3.pwm': 9,
          'sh.rate': 10,
          'sh.level': 8,
        },
        notes: {
          'vco3.pwm':
            'the slider above that jack now sets how far the width jumps, and so how rough the scrape is.',
          'sh.rate':
            'about thirty new widths a second. Each jump is a step in the waveform that you hear as a grain. Lower it and they separate into countable ticks.',
          'sh.level': 'how far apart the random widths are.',
        },
        cables: [['j.shOut', 'j.vco3Pwm']],
        listen: 'the tone breaks into a fast, gritty crackle.',
      },
      {
        title: 'Keep the grains in the upper middle',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass. Here it places the scrape in the upper middle.',
        set: {
          'vcf.freq': 7.3,
          'vcf.res': 5,
          'vcf.kbd': 5,
          'vcf.adsr': 3,
        },
        notes: {
          'vcf.freq':
            'the grains read as a dry scrape, not a buzz. Lower it and they turn into a rattle inside a box.',
          'vcf.res': 'narrows the scrape and gives it an edge.',
          'vcf.kbd': 'half key tracking.',
          'vcf.adsr': 'a brighter front on each note.',
        },
        listen: 'the crackle focuses into a narrower, more scratchy band.',
      },
      {
        title: 'A quarter of a second each',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) moves to the AR envelope and each sound becomes a short hit.',
        set: {
          'vca.adsr': 0,
          'vca.ar': 10,
          'ar.a': 0,
          'ar.r': 5,
          'adsr.a': 0,
          'adsr.d': 4,
          'adsr.s': 0,
          'adsr.r': 4,
        },
        notes: {
          'vca.ar': 'AR (attack and release) now sets the loudness.',
          'ar.r': 'about a quarter of a second, long enough to hear seven or eight grains.',
          'adsr.r':
            'ADSR stands for attack, decay, sustain, release. It only shapes the filter lift now.',
        },
        listen: 'held keys still sound while held, then the scrape fades quickly on release.',
      },
      {
        title: 'Fire it from TRIG IN',
        module: 'mode',
        why: 'TRIG IN makes every scrape the same length, and a little spring goes behind it.',
        set: {
          'env.src': 'trig',
          'mix.vca': 8,
          'rev.left': 2.5,
          'rev.right': 2.5,
        },
        notes: {
          'env.src':
            'each key fires the envelopes once, rising and falling at once, whatever the key does.',
          'mix.vca': 'the default output level.',
          'rev.right': 'a little spring, adding up in this mono app.',
        },
        listen:
          'short, dry scrapes of equal length. Try S&H RATE lower to hear the grains become separate ticks.',
      },
    ],
    context: {
      'vco3.pwm':
        'The depth of the width jumps, and so how rough the scrape is. At 0 it is a plain pulse tone.',
      'sh.rate': 'How many grains a second. Lower it and they separate into countable ticks.',
      'sh.level': 'How far apart the random widths are. Small values keep the grains fine.',
      'vco3.freq': 'The pitch underneath the scrape. The keyboard moves it.',
      'vcf.freq': 'Where the scrape sits. Lower it and the grains turn into a rattle inside a box.',
      'vcf.res': 'Narrows the scrape and gives it an edge.',
      'ar.r': 'The length of the scrape, and so how many grains you hear.',
    },
    tweaks: [
      {
        id: 'sh.rate',
        try: 'Lower to 6',
        hear: 'The grains separate into a slow ratchet you can count.',
      },
      {
        id: 'vco3.pwm',
        try: 'Lower to 3',
        hear: 'A fine, sandy texture instead of a coarse scrape.',
      },
      {
        id: 'ar.r',
        try: 'Raise to 7',
        hear: 'A long drag rather than a flick.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 8',
        hear: 'A pitched whistle sits on top of the grains.',
      },
    ],
  },
  {
    id: 'spring-strike',
    name: 'Struck Spring',
    ref: 'Only the springs: a short burst fired into the reverb tank with the dry sound taken away',
    artist: 'Classic technique',
    tags: ['perc', 'spring', 'abstract'],
    level: 2,
    blurb:
      'A short burst fired into the spring tank, with the dry sound removed so you hear only the springs.',
    how: 'A tight burst of bright noise goes into the mixer, which is what feeds the reverb. A cable from REVERB OUT back to the POST-MIXER input then replaces the dry signal at the outputs, so nothing but the tank is heard: the rattle, the falling chirp and the long metallic tail are all the springs, not the synth. The burst is only a striker: its brightness and its length decide how hard the tank is hit and which part of it moves.',
    bpm: 96,
    riff: [
      [0, 60, 0.2],
      [1.5, 60, 0.2],
      [2, 60, 0.2],
      [3, 60, 0.2],
    ],
    steps: [
      {
        title: 'A tight burst of noise',
        module: 'mixer',
        why: 'The striker for the spring tank is a burst of noise. It only needs to be short and bright, not musical.',
        set: {
          'vcf.vco1': 0,
          'vcf.noise': 9,
          'noise.color': 10,
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.vco1': 'VCO 1 (voltage-controlled oscillator) comes out of the filter’s mixer.',
          'vcf.noise': 'loud noise into the filter. It sets how hard the tank is struck.',
          'noise.color': 'the brightest hiss.',
        },
        listen: 'bright hiss on each held note, like an untuned radio.',
      },
      {
        title: 'Narrow it to a crack',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass. Resonance narrows the noise into a crack.',
        set: {
          'vcf.freq': 7.56,
          'vcf.res': 6,
          'vcf.kbd': 0,
          'vcf.adsr': 0,
        },
        notes: {
          'vcf.freq':
            'where the springs are hit. Low settings shove the tank for a heavy rattle; high ones give a thin ring.',
          'vcf.res':
            'narrows the striker. A narrow strike sets fewer springs going and sounds cleaner.',
          'vcf.adsr': 'no key tracking and no envelope, so every strike is the same.',
        },
        listen: 'the hiss becomes a whistling, focused band.',
      },
      {
        title: 'Very short, fired from TRIG IN',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) moves to the AR envelope with a very short release. The striker must be over before the tank finishes answering.',
        set: {
          'vca.adsr': 0,
          'vca.ar': 10,
          'ar.a': 0,
          'ar.r': 2,
          'env.src': 'trig',
          'mix.vca': 10,
          'adsr.s': 7,
          'adsr.r': 3,
        },
        notes: {
          'vca.ar': 'AR (attack and release) now sets the loudness.',
          'ar.r':
            'a tick-length burst. Above about 4 you start to hear the burst alongside the tank.',
          'env.src': 'each key fires one burst, rising and falling at once.',
          'mix.vca': 'full level, because the reverb is fed from the mixer.',
        },
        listen: 'a short, dry crack on each key.',
      },
      {
        title: 'Both reverb sliders to the top',
        module: 'fx',
        why: 'The reverb always hears the mixer, so the crack is already hitting the springs. These sliders set how much of the tank reaches the outputs.',
        set: {
          'rev.left': 10,
          'rev.right': 10,
        },
        notes: {
          'rev.right': 'both at the top. The app plays in mono, so they add together.',
        },
        listen: 'a boingy rattle, a falling chirp and a long metallic tail after each crack.',
      },
      {
        title: 'Replace the dry sound with the tank',
        module: 'patch',
        why: 'A cable takes the dry crack away so only the springs are heard. REVERB OUT → POST-MIXER (to PAN): REVERB OUT is the wet signal alone. Patched here, it replaces the dry mixer sound at the outputs.',
        set: {
          'out.phones': 7.5,
        },
        notes: {
          'out.phones': 'a small level lift to make up.',
        },
        cables: [['j.revOut', 'j.postMix']],
        listen:
          'the crack disappears and only the tank is left: rattle, chirp and tail. Pull the cable to hear the striker come back.',
      },
    ],
    context: {
      'rev.left':
        'How much tank is added at the outputs, on top of what the cable is already bringing back. Both sliders add together in this app.',
      'vcf.freq':
        'How hard the springs are hit and where. Low settings shove the tank and give a heavy rattle; high settings give a thin ring.',
      'vcf.res':
        'Narrows the striker. A narrow strike sets fewer springs going and sounds cleaner.',
      'ar.r':
        'The length of the striker. Above about 4 you start to hear the burst itself alongside the tank.',
      'vcf.noise': 'How hard the tank is struck.',
      'mix.vca': 'The level going into the tank, since the reverb is fed from the mixer.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Lower to 5',
        hear: 'A heavy shove: the springs clatter against each other before they settle.',
      },
      {
        id: 'ar.r',
        try: 'Raise to 5',
        hear: 'The striker comes back into the picture and it stops being a pure spring sound.',
      },
      {
        id: 'rev.left',
        try: 'Take both reverb sliders to 0',
        hear: 'About half the level and no change in character: the cable is still bringing the tank back on its own.',
      },
      {
        id: 'vcf.res',
        try: 'Lower to 0',
        hear: 'A broader strike that sets the whole tank going at once.',
      },
    ],
  },
  {
    id: 'preamp-air-tick',
    name: 'Frost Tick',
    ref: 'A bright, glassy tick right at the top of the range, with nothing underneath it',
    artist: 'Classic technique',
    tags: ['perc', 'abstract', 'bright'],
    level: 3,
    blurb: 'A glassy tick that sits right at the top of the range, with nothing underneath it.',
    how: 'The ring modulator multiplies two oscillators tuned above 4 kHz, which gives a handful of frequencies with no common fundamental. That goes into the preamp on its x100 range, where it is driven well past the point of clipping: squaring it off is what carries the sound up into the top octave. The clipped signal goes back into the filter through the VCO 2 audio input, white noise is added beside it for the air, and the filter is left wide open so nothing is taken off the top.',
    bpm: 126,
    riff: [
      [0, 60, 0.15],
      [0.5, 64, 0.15],
      [0.75, 58, 0.15],
      [1.5, 62, 0.15],
      [2, 60, 0.15],
      [2.5, 64, 0.15],
      [2.75, 57, 0.15],
      [3.25, 60, 0.15],
      [3.5, 62, 0.15],
    ],
    steps: [
      {
        title: 'Two high oscillators into the ring modulator',
        module: 'osc',
        why: 'Two very high VCOs (voltage-controlled oscillators) go into the ring modulator, which multiplies them and gives their sums and differences.',
        set: {
          'vco1.freq': 7.77,
          'vco2.freq': 8.26,
          'ring.a': 10,
          'ring.b': 10,
          'vcf.vco1': 0,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.freq': 'one half of the ring modulator.',
          'vco2.freq': 'the other half. Small moves change the tick completely.',
          'ring.a': 'full level on both inputs.',
          'vcf.vco1': 'VCO 1 comes out of the filter, so nothing reaches it.',
        },
        listen: 'silence. The ring modulator’s output is not yet going anywhere you can hear.',
      },
      {
        title: 'Drive it into the preamp',
        module: 'patch',
        why: 'The preamp is built to bring a microphone up to synth level. Given a synth signal on a high range, it clips hard. RING MOD OUTPUT → PREAMP INPUT: the ring modulator feeds the preamp.',
        set: {
          'pre.range': 'x100',
          'pre.gain': 3.5,
        },
        notes: {
          'pre.range':
            'this is what squares the signal off. On x10 it barely clips and the patch goes soft.',
          'pre.gain':
            'how hard it is driven. Below about 1 the tick loses its edge. The squared corners carry the sound up into the top octave.',
        },
        cables: [['j.ringOut', 'j.preIn']],
        listen: 'still silence. The preamp output is only wired to the envelope follower.',
      },
      {
        title: 'Preamp output and noise into the filter',
        module: 'patch',
        why: 'The clipped signal and some noise go into the VCF (voltage-controlled filter), which is left wide open. PREAMP OUTPUT → VCF AUDIO (VCO 2): replaces VCO 2’s pulse at this input.',
        set: {
          'vcf.vco2': 5,
          'vcf.noise': 8,
          'noise.color': 10,
          'vcf.freq': 9.52,
          'vcf.res': 1,
          'vcf.kbd': 3,
          'vcf.adsr': 0,
        },
        notes: {
          'vcf.vco2': 'now the level of the clipped glass.',
          'noise.color':
            'white noise for the air. The balance between these two sliders is most of the sound.',
          'vcf.freq': 'at the top on purpose. Bring it down and the air goes first.',
          'vcf.adsr': 'little colour, light tracking, no sweep.',
        },
        cables: [['j.preOut', 'j.vcfVco2']],
        listen: 'a bright, glassy fizz with hiss on held notes.',
      },
      {
        title: 'Cut it to a tick',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) moves to the AR envelope and cuts the sound to a tick.',
        set: {
          'vca.adsr': 0,
          'vca.ar': 10,
          'ar.a': 0,
          'ar.r': 2.6,
          'env.src': 'trig',
          'adsr.s': 7,
          'adsr.r': 3,
        },
        notes: {
          'vca.ar': 'AR (attack and release) now sets the loudness.',
          'ar.r': 'very short. Past about 4 it becomes a held, glassy chord.',
          'env.src': 'each key fires once, the same length every time.',
        },
        listen: 'crisp, airy ticks right at the top of the range, with nothing underneath.',
      },
      {
        title: 'Level and a little spring',
        module: 'fx',
        why: 'Level and a little room finish the tick.',
        set: {
          'mix.vca': 9,
          'out.phones': 7,
          'rev.left': 2,
          'rev.right': 2,
        },
        notes: {
          'mix.vca': 'slightly above the default.',
          'out.phones': 'the default listening level.',
          'rev.right': 'bright sounds carry on their own, so a small amount is enough.',
        },
        listen:
          'the ticks stop sounding stuck to the speaker and sit a little back. Pull the reverb to 0 to compare.',
      },
    ],
    context: {
      'pre.gain':
        'How hard the ring modulator is driven into clipping, and so how much of the sound reaches the top octave. Below about 1 the tick loses its edge and turns into a plain ting.',
      'pre.range':
        'x100 is what squares the signal off. On x10 it barely clips at all and the patch goes soft.',
      'vco1.freq':
        'One half of the ring modulator. Moving either oscillator changes which frequencies survive, so every position is a different piece of glass.',
      'vco2.freq': 'The other half. Small moves here change the tick completely.',
      'vcf.vco2': 'The level of the clipped ring modulator, which is the pitched part of the tick.',
      'vcf.noise':
        'The level of the noise beside it, which is the air. The balance between these two sliders is most of the sound.',
      'vcf.freq': 'At the top of its range on purpose. Bring it down and the air goes first.',
      'ar.r': 'The length of the tick. Past about 4 it becomes a held, glassy chord.',
      'env.src': 'TRIG IN keeps every tick the same length, whatever the key does.',
    },
    tweaks: [
      {
        id: 'pre.gain',
        try: 'Lower to 1',
        hear: 'The clipping stops and the pitched part drops into the upper middle: a small ting with the air still on top of it.',
      },
      {
        id: 'vco2.freq',
        try: 'Slide between 8 and 8.6',
        hear: 'Each position is a different object, from a coin to a sheet of ice.',
      },
      {
        id: 'vcf.noise',
        try: 'Lower to 3',
        hear: 'The air goes and a hard, dry electronic tick is left.',
      },
      {
        id: 'ar.r',
        try: 'Raise to 5',
        hear: 'The ticks ring on and turn into a cold, glassy chord.',
      },
    ],
  },
  {
    id: 'ring-tine-piano',
    name: 'Ring-Mod Tine Piano',
    ref: 'A mellow 1970s electric piano with a barking front, built from the ring modulator',
    artist: 'Classic technique',
    tags: ['keys', 'electric piano', 'soft', 'gentle', '70s'],
    level: 3,
    blurb:
      'A mellow electric piano with a bright bark on the front of each note that fades, leaving a round, pure tone.',
    how: 'An electric piano is a plain, round tone plus a bright metallic edge at the strike that dies away first. Here the two halves take different paths, which the 2600’s patchable VCA inputs make possible. The edge is the ring modulator: VCO 1’s sawtooth times VCO 2’s sine tuned exactly seven times higher, which gives a cluster of overtones that all sit on the note’s harmonic series, so it barks without going out of tune. It goes through the filter, and the ADSR closes the filter behind it within about a second. The body is VCO 3’s sine, patched straight into the VCA’s RING MOD input so it skips the filter and stays round for the whole note.',
    bpm: 84,
    riff: [
      [0, 64, 0.9],
      [1, 67, 0.4],
      [1.5, 72, 1.4],
      [3, 71, 0.9],
      [4, 69, 0.4],
      [4.5, 67, 0.4],
      [5, 64, 2.6],
    ],
    steps: [
      {
        title: 'The bark: ring modulator into the filter',
        module: 'mixer',
        why: 'The ring modulator multiplies two signals, giving their sums and differences. Tuned to a whole-number ratio, those land on the note’s own harmonics, so you get a metallic bark that stays in tune. That bark is the front of an electric piano note.',
        set: {
          'vco1.freq': 4.57,
          'vco2.freq': 6.85,
          'ring.a': 10,
          'ring.b': 10,
          'vcf.vco1': 0,
          'vcf.ring': 7,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.freq': 'the note. VCO stands for voltage-controlled oscillator.',
          'vco2.freq':
            'seven times VCO 1, so the output lands on the sixth and eighth harmonics. Move it off that ratio and the bark turns into a bell or a clank.',
          'ring.a': 'VCO 1’s sawtooth times VCO 2’s sine, both at full.',
          'vcf.ring': 'the filter hears the ring modulator instead of VCO 1.',
        },
        listen: 'held on its own, a hard, reedy buzz. The filter will tame it next.',
      },
      {
        title: 'A filter that closes behind the strike',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) is a low-pass. It sits low, and the envelope opens it on each note, so the bark is heard mainly at the strike.',
        set: {
          'vcf.freq': 4.64,
          'vcf.res': 1,
          'vcf.kbd': 8,
          'vcf.adsr': 6,
        },
        notes: {
          'vcf.freq':
            'where the filter falls back to. Low means the bark goes soon after the strike.',
          'vcf.res': 'almost no peak.',
          'vcf.kbd':
            'key tracking from the keyboard control voltage, so high notes stay as bright as low ones.',
          'vcf.adsr':
            'ADSR stands for attack, decay, sustain, release. A lot of envelope on the cutoff: each note opens wide, then falls back. Lower it for a duller bark, raise it for a glassier one.',
        },
        listen: 'a bright bark on the front of each note that closes down into a muffled tone.',
      },
      {
        title: 'The body: VCO 3’s sine straight into the VCA',
        module: 'patch',
        why: 'The body of the note skips the filter entirely. The 2600’s VCA (voltage-controlled amplifier) has its own audio inputs, so a cable can go straight to it. VCO 3 SINE → VCA AUDIO (RING MOD): replaces the ring modulator at the VCA’s second input with VCO 3’s pure sine.',
        set: {
          'vco3.freq': 4.57,
          'vca.ring': 6,
          'vca.vcf': 10,
        },
        notes: {
          'vco3.freq': 'the same note as VCO 1.',
          'vca.ring': 'now the level of the round body.',
          'vca.vcf':
            'the filtered bark stays at full. The balance between these two sliders is soft piano against hard piano.',
        },
        cables: [['j.vco3sine', 'j.vcaRing']],
        listen:
          'a round, steady tone under the bark that stays the same colour for the whole note.',
      },
      {
        title: 'Struck and fading',
        module: 'env',
        why: 'The ADSR envelope, which opens the VCA and the filter, is set to a struck shape. SUSTAIN 0: nothing held, so each note fades like a struck tine whether you hold the key or not. RELEASE 7.8 (2.3 s): close to the decay, so a short note still rings on after you let go.',
        set: {
          'adsr.a': 0,
          'adsr.d': 8.8,
          'adsr.s': 0,
          'adsr.r': 7.8,
        },
        notes: {
          'adsr.a': 'the note starts instantly.',
          'adsr.d': 'a long fade. It also sets how quickly the filter closes after the strike.',
        },
        listen:
          'the bark fades first and the round sine carries on under it, just as an electric piano’s edge dies before its body.',
      },
      {
        title: 'A little spring',
        module: 'fx',
        why: 'A little spring reverb puts the piano in a room.',
        set: {
          'rev.left': 2.5,
          'rev.right': 2.5,
        },
        notes: {
          'rev.right':
            'the app plays in mono, so the two add together. More starts to blur the bark.',
        },
        listen:
          'the tails pick up a soft space. Raise both sliders and hear the bark lose its definition.',
      },
    ],
    context: {
      'vco2.freq':
        'Seven times VCO 1, so the bark stays on the note’s own harmonics. Move it off that ratio and the attack turns into a bell or a clank.',
      'vcf.ring': 'How loud the bark is at the start of each note.',
      'vcf.adsr':
        'How far the strike opens the filter. Lower it and the bark gets duller; raise it and it gets glassier.',
      'vcf.freq':
        'Where the filter falls back to. Low means the bark disappears soon after the strike.',
      'vca.ring':
        'Now the level of VCO 3’s sine, the round body of the note, which never passes through the filter.',
      'vca.vcf':
        'The level of the filtered bark into the VCA. The balance between this and RING MOD (VCA) is soft piano against hard piano.',
      'adsr.d':
        'How long each note rings. It also sets how quickly the filter closes after the strike.',
      'adsr.r': 'How long a note carries on after you let go.',
    },
    tweaks: [
      {
        id: 'vcf.adsr',
        try: 'Raise to 8',
        hear: 'A harder, brighter strike, as if the keys were played with more force.',
      },
      {
        id: 'vco2.freq',
        try: 'Lower to 6.67, six times VCO 1',
        hear: 'The bark moves down onto the fifth and seventh harmonics and turns more nasal.',
      },
      {
        id: 'vca.ring',
        try: 'Lower to 3',
        hear: 'Less body under the bark: thinner and more like a toy piano.',
      },
      {
        id: 'adsr.d',
        try: 'Lower to 6.5',
        hear: 'Shorter notes that stop soon after the strike, closer to a muted piano.',
      },
    ],
  },
  {
    id: 'ring-tremolo-vibes',
    name: 'Tremolo Vibraphone',
    ref: 'Soft mallet notes ringing and pulsing in volume, like a vibraphone with its motor running',
    artist: 'Classic technique',
    tags: ['keys', 'bell', 'soft', 'jazz'],
    level: 3,
    blurb:
      'Soft mallet notes that ring out and pulse gently in volume, like a vibraphone with its motor running.',
    how: 'The pulsing is made by the ring modulator, which multiplies its two inputs. VCO 2 is switched to LF and runs at about 5 Hz, so its sine is a slow wave rather than a note. The ring modulator multiplies VCO 1’s sawtooth by it, and the result is mixed into the filter beside the plain sawtooth, patched in on VCO 1’s input: the two add up to the same sawtooth swelling and dipping in level. VCO 3’s sine two octaves up gives the ring of the metal bar at the strike, and the filter closes over it as the note fades.',
    bpm: 80,
    riff: [
      [0, 67, 0.9],
      [1, 71, 0.9],
      [2, 74, 1.9],
      [4, 72, 0.9],
      [5, 69, 0.9],
      [6, 67, 1.9],
    ],
    steps: [
      {
        title: 'The plain sawtooth into the filter',
        module: 'patch',
        why: 'VCO 1 (voltage-controlled oscillator 1) goes to the filter as a sawtooth. The tremolo later adds a copy of this same wave, so the plain wave and the pulsing wave have to match. VCO 1 SAW → VCF AUDIO (VCO 1): replaces the pulse that is pre-wired to this input with the sawtooth.',
        set: {
          'vco1.freq': 4.57,
          'vcf.vco1': 7,
        },
        notes: {
          'vco1.freq': 'the note.',
          'vcf.vco1':
            'the steady part of the sound. Keep it above the ring mod slider or the level cuts out on each pulse.',
        },
        cables: [['j.vco1saw', 'j.vcfVco1']],
        listen: 'a bright, buzzy sawtooth.',
      },
      {
        title: 'VCO 2 as a 5 Hz tremolo',
        module: 'osc',
        why: 'VCO 2 is slowed into an LFO (low-frequency oscillator, a slow wave for movement). The ring modulator multiplies VCO 1’s sawtooth by it, and that pulsing copy is mixed in beside the plain wave.',
        set: {
          'vco2.range': 'lf',
          'vco2.freq': 6.74,
          'ring.a': 10,
          'ring.b': 10,
          'ring.mode': 'audio',
          'vcf.ring': 4.5,
        },
        notes: {
          'vco2.range': 'LF (low frequency) drops it below hearing and off the keys.',
          'vco2.freq': 'the tremolo speed, a vibraphone motor at a medium setting.',
          'ring.a': 'full level on both inputs.',
          'ring.mode':
            'blocks slow changes on VCO 1’s side only; VCO 2’s slow sine still gets through.',
          'vcf.ring': 'the tremolo depth. At 0 the notes are steady.',
        },
        listen: 'the level rises and falls five times a second.',
      },
      {
        title: 'A dark filter and the bar’s overtone',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) goes dark, and VCO 3 adds the high ring of a metal bar. VCO 3 SINE → VCF AUDIO (VCO 3), level 5: a pure sine in place of the pre-wired sawtooth.',
        set: {
          'vco3.freq': 6.19,
          'vcf.vco3': 5,
          'vcf.freq': 4.97,
          'vcf.res': 0.5,
          'vcf.kbd': 10,
          'vcf.adsr': 2.8,
        },
        notes: {
          'vcf.vco3': 'two octaves above VCO 1, the main overtone of a vibraphone bar.',
          'vcf.freq': 'low, so the sawtooth becomes round and nearly pure.',
          'vcf.res': 'almost none.',
          'vcf.kbd': 'full key tracking from the keyboard control voltage.',
          'vcf.adsr':
            'ADSR stands for attack, decay, sustain, release. The envelope opens the filter at the strike to let the overtone through. More gives a harder mallet.',
        },
        cables: [['j.vco3sine', 'j.vcfVco3']],
        listen: 'a soft, round tone with a bell-like ping on the front.',
      },
      {
        title: 'Struck, then a long ring',
        module: 'env',
        why: 'The ADSR envelope, opening the VCA (voltage-controlled amplifier, the volume stage) and the filter, is set to a struck shape. SUSTAIN 0: the note always fades, however long the key is held. RELEASE 8.2 (3.1 s): released notes keep ringing, as a bar does with the damper pedal down.',
        set: {
          'adsr.a': 0,
          'adsr.d': 9.2,
          'adsr.s': 0,
          'adsr.r': 8.2,
        },
        notes: {
          'adsr.a': 'the mallet hits at once.',
          'adsr.d': 'the bar rings for several seconds.',
        },
        listen:
          'the strike, then a long fading ring with the tremolo pulsing all the way through it.',
      },
      {
        title: 'Spring reverb',
        module: 'fx',
        why: 'The spring reverb carries the pulsing tail on after each note.',
        set: {
          'rev.left': 3.5,
          'rev.right': 3.5,
        },
        notes: {
          'rev.right': 'a moderate amount. The app plays in mono, so they add together.',
        },
        listen:
          'notes overlap in a soft wash, still pulsing. Pull both to 0 to hear the tremolo dry.',
      },
    ],
    context: {
      'vco2.freq':
        'In LF this is the speed of the tremolo. About 5 Hz is a vibraphone motor at a medium setting.',
      'vcf.ring':
        'The depth of the tremolo: how much of the pulsing copy is mixed with the plain sawtooth. At 0 the notes are steady.',
      'vcf.vco1':
        'The plain sawtooth, which is the steady part of the tremolo. Keep it above RING MOD or the level starts to cut out completely on each pulse.',
      'ring.mode':
        'AUDIO blocks slow changes on VCO 1’s side only. VCO 2’s slow sine on the other side still gets through, which is what makes the tremolo.',
      'vco3.freq': 'Two octaves above VCO 1, the main overtone of a vibraphone bar.',
      'vcf.vco3': 'How loud the bar’s overtone is at the strike.',
      'vcf.adsr': 'How much the strike opens the filter. More gives a harder mallet.',
      'adsr.d': 'How long each note rings.',
    },
    tweaks: [
      {
        id: 'vco2.freq',
        try: 'Lower to 6.1, about 3 Hz',
        hear: 'A slow, lazy pulse, like the motor on its lowest speed.',
      },
      {
        id: 'vcf.ring',
        try: 'Take it to 0',
        hear: 'The tremolo stops and each note rings steadily, like the motor switched off.',
      },
      {
        id: 'vcf.ring',
        try: 'Raise to 7',
        hear: 'A deep, choppy tremolo that nearly cuts out on every pulse.',
      },
      {
        id: 'vcf.adsr',
        try: 'Raise to 5',
        hear: 'Harder mallets: a brighter, more metallic strike.',
      },
    ],
  },
  {
    id: 'duo-flute-clarinet',
    name: 'Flute over Clarinet',
    ref: 'Two keys, two woodwinds: a hollow clarinet below and a breathy flute above',
    artist: 'Classic technique',
    tags: ['wind', 'duo', 'gentle', 'soft'],
    level: 3,
    blurb:
      'Hold two keys and hear two instruments: a hollow clarinet on the lower note and a breathy flute on the upper one.',
    how: 'With VOICE MODE on DUO the 2600 sends the lower of two held keys to its normal KYBD CV and the higher to the UPPER VOICE jack. Because each oscillator has its own outputs, the two voices need not sound alike. VCO 1 plays the lower note as a square wave, whose odd harmonics sound like a clarinet. VCO 2 follows UPPER VOICE through a cable and reaches the filter as a triangle, which is soft like a flute. A second cable gives only VCO 2 the delayed vibrato, so the flute blooms into vibrato on long notes and the clarinet stays straight, as the real instruments do.',
    bpm: 72,
    riff: [
      [0, 60, 1.9],
      [0, 67, 0.9],
      [1, 69, 0.9],
      [2, 57, 1.9],
      [2, 72, 1.9],
      [4, 55, 1.9],
      [4, 71, 0.9],
      [5, 74, 0.9],
      [6, 60, 1.9],
      [6, 72, 1.9],
    ],
    steps: [
      {
        title: 'VOICE MODE to DUO',
        module: 'mode',
        why: 'VOICE MODE lets the 2600 play two notes at once. It does not route the second note anywhere by itself; that is the next step’s cable.',
        set: {
          'kbd.voice': 'duo',
        },
        notes: {
          'kbd.voice':
            'with two keys held, the lower one goes to the usual KYBD CV (keyboard control voltage, the pitch signal) and the higher one to the UPPER VOICE jack. With one key held, both carry the same note.',
        },
        listen: 'no change yet. Hold two keys and you still hear only the lower one.',
      },
      {
        title: 'Upper voice to VCO 2, as a triangle',
        module: 'patch',
        why: 'Two VCOs (voltage-controlled oscillators) become two instruments. VCO 1 plays the lower key as a clarinet-like square; VCO 2 plays the upper key as a soft, flute-like triangle. UPPER VOICE → VCO 2 KYBD CV: VCO 2 now follows the higher key. VCO 2 TRI → VCF AUDIO (VCO 2): replaces VCO 2’s pulse at the filter with its triangle.',
        set: {
          'vco1.freq': 4.57,
          'vco1.pw': 50,
          'vco2.freq': 4.57,
          'vcf.vco1': 5.5,
          'vcf.vco2': 7.5,
          'vcf.vco3': 0,
        },
        notes: {
          'vco2.freq': 'both set to middle C, so the keys play them in tune.',
          'vco1.pw':
            'a square, hollow and odd-harmonic. Narrow it and the lower voice turns towards an oboe.',
          'vcf.vco2': 'the square is set lower because it is much louder than a triangle.',
        },
        cables: [
          ['j.upper', 'j.vco2Kbd'],
          ['j.vco2tri', 'j.vcfVco2'],
        ],
        listen: 'hold two keys and hear a hollow lower note and a soft upper one.',
      },
      {
        title: 'Delayed vibrato on the flute only',
        module: 'lfo',
        why: 'The LFO (low-frequency oscillator, a slow wave for vibrato) has a delayed output that fades in after each note. A cable gives it to the flute only. LFO SINE DELAYED → VCO 2 FM (S/H OUT): replaces the sample-and-hold at this pitch input. FM (frequency modulation) means something moving the pitch.',
        set: {
          'vco2.fmSh': 1.1,
          'lfo.speed': 6.6,
          'lfo.vibDelay': 3.5,
          'lfo.vibDepth': 7,
        },
        notes: {
          'vco2.fmSh': 'now the depth of the flute’s vibrato, kept low.',
          'lfo.speed': 'a quick flute vibrato.',
          'lfo.vibDelay': 'short notes stay straight.',
          'lfo.vibDepth': 'strength of the delayed sine.',
        },
        cables: [['j.lfoDelayed', 'j.vco2Sh']],
        listen:
          'hold two keys for a couple of seconds. The upper note starts to waver; the lower stays still.',
      },
      {
        title: 'A soft, open filter and a breath',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) only takes the edge off, and some noise adds breath.',
        set: {
          'vcf.freq': 7.3,
          'vcf.res': 0.5,
          'vcf.kbd': 8,
          'vcf.adsr': 1.5,
          'vcf.noise': 1.2,
          'noise.color': 7,
        },
        notes: {
          'vcf.freq': 'fairly open, just softening the square’s top.',
          'vcf.res': 'almost none.',
          'vcf.kbd': 'key tracking, so high notes stay clear.',
          'vcf.adsr':
            'a slight brightening at the start of each note. ADSR stands for attack, decay, sustain, release.',
          'noise.color':
            'a little pale noise under both voices. Above 2 it sounds like wind rather than air in a tube.',
        },
        listen: 'a faint breath around both notes and a slightly softer clarinet.',
      },
      {
        title: 'A blown envelope',
        module: 'env',
        why: 'The ADSR envelope opens the VCA (voltage-controlled amplifier, the volume stage), shaped like a blown note. RELEASE 4.2 (150 ms): a short stop.',
        set: {
          'adsr.a': 4,
          'adsr.d': 5,
          'adsr.s': 8.5,
          'adsr.r': 4.2,
          'rev.left': 2.5,
          'rev.right': 2.5,
        },
        notes: {
          'adsr.a': 'enough to soften the start without making it swell.',
          'adsr.d': 'a small dip, then most of the level held while the key is down.',
          'rev.right': 'a little spring.',
        },
        listen: 'both voices speak softly, hold steady and stop cleanly.',
      },
    ],
    context: {
      'kbd.voice':
        'DUO splits two held keys between two pitches. With one key held, both voices play it.',
      'vco1.pw':
        'At 50 it is a square: the hollow, odd-harmonic sound of a clarinet. Narrow it and the lower voice turns towards an oboe.',
      'vcf.vco1':
        'The level of the clarinet. It is set below the flute because a square is much louder than a triangle.',
      'vcf.vco2': 'The level of the flute, now VCO 2’s triangle.',
      'vco2.fmSh':
        'Now the depth of the flute’s vibrato, because the delayed LFO is patched into this input.',
      'lfo.vibDelay':
        'How long a note is held before the vibrato arrives. Short notes stay straight.',
      'vcf.noise':
        'The breath under both voices. Above 2 it starts to sound like wind rather than air in a tube.',
      'adsr.a': 'Enough to soften the start of each note without making it swell.',
    },
    tweaks: [
      {
        id: 'vco1.pw',
        try: 'Narrow to 25',
        hear: 'The lower voice becomes a thin, nasal oboe under the flute.',
      },
      {
        id: 'vco2.fmSh',
        try: 'Raise to 2',
        hear: 'A wider, more operatic vibrato on the flute.',
      },
      {
        id: 'lfo.vibDelay',
        try: 'Lower to 0',
        hear: 'The vibrato starts with each note and the flute sounds less like a player.',
      },
      {
        id: 'kbd.voice',
        try: 'Switch back to MONO',
        hear: 'Both voices follow one key, and the two instruments play in unison as a single, thicker tone.',
      },
    ],
  },
  {
    id: 'lag-scoop-lead',
    name: 'Scooping Voice Lead',
    ref: 'A soft lead that scoops up into each note the way a singer slides onto the pitch',
    artist: 'Classic technique',
    tags: ['lead', 'expressive', 'soft', 'singing'],
    level: 3,
    blurb:
      'A soft singing lead where half the sound slides into each new note while the other half is already there.',
    how: 'Portamento slides every oscillator at once. The 2600 can slide just one: the keyboard CV is patched through the lag processor into VCO 2’s KYBD CV input, so VCO 2 follows the keys a tenth of a second late while VCO 1 jumps straight to them. Each new note starts with the two a little apart and closes up, like a singer scooping into the pitch. VCO 1 alone gets the delayed vibrato, so held notes start still and then move against the steady VCO 2.',
    bpm: 72,
    riff: [
      [0, 67, 1.4],
      [1.5, 72, 0.9],
      [2.5, 71, 0.4],
      [3, 69, 0.9],
      [4, 67, 1.9],
      [6, 64, 0.9],
      [7, 65, 0.9],
      [8, 67, 3.6],
    ],
    steps: [
      {
        title: 'Two pulses on the same note',
        module: 'osc',
        why: 'Two VCOs (voltage-controlled oscillators) play the same note as pulses of slightly different widths, so they blend rather than cancel.',
        set: {
          'vco1.freq': 4.57,
          'vco1.pw': 35,
          'vco2.freq': 4.57,
          'vco2.pw': 45,
          'vco2.fine': 0.05,
          'vcf.vco1': 6,
          'vcf.vco2': 6,
          'vcf.vco3': 0,
        },
        notes: {
          'vco2.freq': 'both on middle C.',
          'vco2.pw': 'a thinner, reedier pulse against a hollower one.',
          'vco2.fine': 'a hair sharp, for a little width once the two are together.',
          'vcf.vco2': 'equal levels. Lower VCO 2 later and the scoop becomes a faint shadow.',
        },
        listen: 'one fairly bright, reedy voice with a slow shimmer.',
      },
      {
        title: 'VCO 2 hears the keyboard through the lag',
        module: 'patch',
        why: 'The lag processor, ARP’s slew limiter, delays the keyboard on VCO 2 only, so it slides into each note while VCO 1 jumps. KYBD CV OUT → LAG IN (7): the keyboard pitch, as a control voltage, goes into the lag. LAG OUT → VCO 2 KYBD CV: replaces the direct keyboard feed to VCO 2 with the slowed version.',
        set: {
          'vp.lag': 6.1,
        },
        notes: {
          'vp.lag':
            'a tenth of a second, enough to hear the slide but short enough that it arrives before you notice a second pitch. Past 7 it becomes a clear swoop.',
        },
        cables: [
          ['j.kbdOut', 'j.vp7'],
          ['j.lagOut', 'j.vco2Kbd'],
        ],
        listen:
          'play a leap. The note arrives with a quick lift underneath, like a singer scooping up.',
      },
      {
        title: 'Delayed vibrato on VCO 1',
        module: 'lfo',
        why: 'The LFO (low-frequency oscillator) has a delayed sine output that fades in after each new note. A cable gives it to VCO 1 only. LFO SINE DELAYED → VCO 1 FM (LFO): replaces the plain LFO at VCO 1’s pitch input. FM (frequency modulation) means something moving the pitch.',
        set: {
          'vco1.fmLfo': 1.8,
          'lfo.speed': 6.4,
          'lfo.vibDelay': 2,
          'lfo.vibDepth': 7,
        },
        notes: {
          'vco1.fmLfo': 'the vibrato depth. Only VCO 1 moves, so VCO 2 stays still underneath.',
          'lfo.speed': 'a singer’s vibrato speed.',
          'lfo.vibDelay': 'how long a note is held before it arrives.',
          'lfo.vibDepth': 'strength of the delayed sine.',
        },
        cables: [['j.lfoDelayed', 'j.vco1Lfo']],
        listen: 'held notes start still, then waver after about half a second.',
      },
      {
        title: 'A warm filter and a sung envelope',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) and the ADSR envelope make the tone warm and sung.',
        set: {
          'vcf.freq': 6.75,
          'vcf.res': 2,
          'vcf.kbd': 7,
          'vcf.adsr': 2,
          'adsr.a': 4.5,
          'adsr.d': 5.5,
          'adsr.s': 8,
          'adsr.r': 5.5,
        },
        notes: {
          'vcf.freq': 'a mellow cutoff.',
          'vcf.res': 'a slight peak for a vocal colour.',
          'vcf.kbd': 'key tracking, so the top of the line stays clear.',
          'vcf.adsr':
            'a small bloom at the start of each note. ADSR stands for attack, decay, sustain, release.',
          'adsr.a': 'a soft start, so the slide is heard as part of the note.',
          'adsr.r': 'little dip, held notes stay full.',
          'adsr.d': 'a gentle tail.',
        },
        listen: 'a softer, rounder lead that swells slightly into each note.',
      },
      {
        title: 'Spring reverb',
        module: 'fx',
        why: 'Reverb behind the line.',
        set: {
          'rev.left': 3.5,
          'rev.right': 3.5,
        },
        notes: {
          'rev.right': 'a moderate amount of spring. The app plays in mono, so they add together.',
        },
        listen:
          'each note hangs on a little after the next one starts, which helps the scoops sound joined.',
      },
    ],
    context: {
      'vp.lag':
        'How long VCO 2 takes to catch up. Around 5 it is a quick lift into each note; past 7 the slide becomes a clear swoop.',
      'vco2.fine':
        'A small detune, so the two sound like one voice with some width once VCO 2 has arrived.',
      'vco1.fmLfo':
        'The depth of the delayed vibrato. Only VCO 1 has it, so VCO 2 stays still underneath.',
      'lfo.vibDelay': 'How long a note is held before the vibrato arrives.',
      'vcf.vco2':
        'The level of the sliding voice. Lower it and the scoop becomes a faint shadow under VCO 1.',
      'adsr.a':
        'A soft start, so the slide is heard as part of the note rather than as a separate sound.',
    },
    tweaks: [
      {
        id: 'vp.lag',
        try: 'Raise to 7.5',
        hear: 'VCO 2 swoops up or down into every note, more like a slide guitar than a singer.',
      },
      {
        id: 'vco2.freq',
        try: 'Set it an octave up, at 5.38',
        hear: 'The sliding voice becomes a high harmony that glides into place above the note.',
      },
      {
        id: 'vcf.vco2',
        try: 'Take it to 0',
        hear: 'Only VCO 1 is left: the scoop disappears and the lead becomes plain.',
      },
      {
        id: 'lfo.vibDelay',
        try: 'Raise to 4',
        hear: 'Only the longest notes get any vibrato.',
      },
    ],
  },
  {
    id: 'esw-mandolin-tremolo',
    name: 'Mandolin Tremolo',
    ref: 'Each held note picked over and over, fast and even, like a folk mandolin’s tremolo',
    artist: 'Classic technique',
    tags: ['pluck', 'strings', 'gentle', 'folk'],
    level: 3,
    blurb:
      'Hold a key and the note is picked over and over, fast and even, like a mandolin player’s tremolo; let go and it stops.',
    how: 'The picking comes from the sample-and-hold’s own clock, which runs at about 11 Hz whether it is sampling anything or not. The electronic switch passes its A input while that clock is high and its B input while it is low. With the keyboard GATE OUT in A and nothing in B, the switch’s output is a gate that turns on and off eleven times a second, but only while a key is held. That output goes to the envelopes’ GATE IN, so every clock tick plucks the note again. Two slightly detuned oscillators stand in for the mandolin’s pairs of strings.',
    bpm: 60,
    riff: [
      [0, 67, 1.9],
      [2, 69, 0.9],
      [3, 71, 0.9],
      [4, 72, 2.8],
      [7, 71, 0.9],
      [8, 69, 1.9],
      [10, 67, 1.9],
    ],
    steps: [
      {
        title: 'Two strings a hair apart',
        module: 'osc',
        why: 'Two VCOs (voltage-controlled oscillators) on the same note stand in for a mandolin’s pair of strings, which are never quite in tune.',
        set: {
          'vco1.freq': 4.57,
          'vco1.pw': 25,
          'vco2.freq': 4.57,
          'vco2.pw': 30,
          'vco2.fine': 0.12,
          'vcf.vco1': 6,
          'vcf.vco2': 6,
          'vcf.vco3': 0,
        },
        notes: {
          'vco2.freq': 'both on middle C.',
          'vco2.pw': 'narrow pulses give a wiry, metal-string edge.',
          'vco2.fine': 'a hair sharp. More gives a wider, more rustic shimmer.',
          'vcf.vco2': 'equal levels.',
        },
        listen: 'a thin, nasal tone with a slow beat between the two.',
      },
      {
        title: 'A plucked filter',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) and ADSR envelope give each note a pluck. ADSR stands for attack, decay, sustain, release. SUSTAIN 3: the level each pick settles at. RELEASE 3.6 (93 ms): a short tail.',
        set: {
          'vcf.freq': 5.85,
          'vcf.res': 2,
          'vcf.kbd': 8,
          'vcf.adsr': 4,
          'adsr.a': 0,
          'adsr.d': 4.4,
          'adsr.s': 3,
          'adsr.r': 3.6,
        },
        notes: {
          'vcf.freq': 'a fairly dark resting point.',
          'vcf.res': 'a small peak.',
          'vcf.kbd': 'key tracking, so high notes stay bright.',
          'vcf.adsr':
            'how bright each pick is. Lower it and the tremolo softens towards a bowed sound.',
          'adsr.d': 'the filter snaps open and falls back quickly, the twang of a pick.',
        },
        listen: 'one twang at the start of each note, then a darker hold.',
      },
      {
        title: 'Gate the S&H clock with the keyboard',
        module: 'patch',
        why: 'The electronic switch passes its A input to C while the sample-and-hold clock is high, and B while it is low. With the gate in A and nothing in B, a held key becomes a stream of short gates. GATE OUT → ELEC SWITCH A: the keyboard gate goes in. ELEC SWITCH C → GATE IN (ADSR): the chopped gate replaces the keyboard gate at the envelopes.',
        set: {
          'sh.rate': 7.9,
        },
        notes: {
          'sh.rate':
            'the S&H (sample-and-hold) clock runs whether or not it is sampling anything. This is the picking speed: about 90 ms between picks, so DECAY sets how choppy it is.',
        },
        cables: [
          ['j.gateOut', 'j.eswA'],
          ['j.eswC', 'j.adsrGate'],
        ],
        listen:
          'hold a key and the note is picked over and over, fast and even. Let go and it stops.',
      },
      {
        title: 'Spring reverb',
        module: 'fx',
        why: 'The spring reverb joins the separate picks into one note.',
        set: {
          'rev.left': 3.5,
          'rev.right': 3.5,
        },
        notes: {
          'rev.right': 'a moderate amount. The app plays in mono, so they add together.',
        },
        listen:
          'the picks blend into a shimmering sustain. Pull the reverb down to hear each pick on its own.',
      },
    ],
    context: {
      'sh.rate':
        'The picking speed. About 11 picks a second here; the S&H itself is not used for anything else.',
      'vco2.fine':
        'The detune between the two strings of the pair. More makes a wider, more rustic shimmer.',
      'vcf.adsr':
        'How bright each pick is. Lower it and the tremolo softens towards a bowed sound.',
      'adsr.d':
        'How quickly each pick falls away. The clock only leaves about 90 ms between picks, so this sets how choppy the tremolo is.',
      'adsr.s': 'The level each pick settles at while the switch holds the gate on.',
      'vco1.pw': 'A narrow pulse gives the wiry, metal-string edge.',
    },
    tweaks: [
      {
        id: 'sh.rate',
        try: 'Lower to 6.8',
        hear: 'Slower, more deliberate picking, about seven a second.',
      },
      {
        id: 'vcf.adsr',
        try: 'Lower to 2',
        hear: 'A softer, rounder tremolo, closer to a balalaika played gently.',
      },
      {
        id: 'vco2.fine',
        try: 'Raise to 0.3',
        hear: 'The two strings drift further apart and the note shimmers more.',
      },
      {
        id: 'vco1.pw',
        try: 'Widen to 50',
        hear: 'A hollower tone, less like steel strings.',
      },
    ],
  },
  {
    id: 'spring-harp',
    name: 'Spring Harp',
    ref: 'Soft harp-like arpeggios that ring on and blur together in the spring reverb',
    artist: 'Classic technique',
    tags: ['pluck', 'ambient', 'gentle', 'soft'],
    level: 2,
    blurb: 'Soft plucked arpeggios that ring on and blur into the spring reverb.',
    how: 'A harp string is a nearly pure tone with a short, bright edge at the pluck. VCO 2’s triangle and VCO 3’s sine an octave above it give the pure part, and the ADSR opens the filter briefly on each pluck for the edge. The notes decay by themselves and ring on after the key is released, and the 2600’s spring reverb, which takes the whole mixer output, carries each one over the next so an arpeggio turns into a chord.',
    bpm: 96,
    riff: [
      [0, 57, 0.4],
      [0.5, 60, 0.4],
      [1, 64, 0.4],
      [1.5, 69, 0.4],
      [2, 72, 0.4],
      [2.5, 69, 0.4],
      [3, 64, 0.4],
      [3.5, 60, 0.4],
      [4, 53, 0.4],
      [4.5, 57, 0.4],
      [5, 60, 0.4],
      [5.5, 65, 0.4],
      [6, 69, 0.4],
      [6.5, 65, 0.4],
      [7, 60, 0.4],
      [7.5, 57, 0.4],
    ],
    steps: [
      {
        title: 'Two soft waves, an octave apart',
        module: 'patch',
        why: 'Two soft waves an octave apart make the nearly pure tone of a harp string. VCO stands for voltage-controlled oscillator. VCO 2 TRI → VCF AUDIO (VCO 2), level 7.5: the triangle replaces VCO 2’s pre-wired pulse. It is the main tone of the string. VCO 3 SINE → VCF AUDIO (VCO 3), level 4.5: the sine replaces VCO 3’s sawtooth, quieter.',
        set: {
          'vcf.vco1': 0,
          'vco2.freq': 4.57,
          'vcf.vco2': 7.5,
          'vco3.freq': 5.38,
          'vcf.vco3': 4.5,
        },
        notes: {
          'vcf.vco1': 'VCO 1 leaves the filter’s mixer.',
          'vcf.vco2': 'the note.',
          'vcf.vco3': 'an octave above VCO 2. It makes the note sound plucked rather than blown.',
        },
        cables: [
          ['j.vco2tri', 'j.vcfVco2'],
          ['j.vco3sine', 'j.vcfVco3'],
        ],
        listen: 'a soft, clear, flute-like tone.',
      },
      {
        title: 'A brief brightening at the pluck',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) sits low with some envelope, so each pluck starts a little brighter.',
        set: {
          'vcf.freq': 5.85,
          'vcf.res': 1,
          'vcf.kbd': 10,
          'vcf.adsr': 3.5,
        },
        notes: {
          'vcf.freq': 'a round resting tone.',
          'vcf.res': 'almost none.',
          'vcf.kbd':
            'full key tracking from the keyboard control voltage, so the brightness is even across the harp.',
          'vcf.adsr':
            'ADSR stands for attack, decay, sustain, release. The brightness at the pluck. More sounds like a plectrum; less like a fingertip.',
        },
        listen: 'a small brightness on the front of each note that settles.',
      },
      {
        title: 'Plucked, not held',
        module: 'env',
        why: 'The ADSR envelope, opening the VCA (voltage-controlled amplifier, the volume stage), is shaped as a pluck. SUSTAIN 0: always fades, however long you hold.',
        set: {
          'adsr.a': 0,
          'adsr.d': 8.4,
          'adsr.s': 0,
          'adsr.r': 8.4,
        },
        notes: {
          'adsr.a': 'instant.',
          'adsr.r': 'each string rings for several seconds.',
          'adsr.d':
            'the same as the decay, so each note rings out the same way whether you let go early or not.',
        },
        listen: 'play an arpeggio. Each note rings on under the next.',
      },
      {
        title: 'Plenty of spring',
        module: 'fx',
        why: 'The 2600’s spring reverb takes the whole mixer output, so turning it up washes the arpeggio into a chord.',
        set: {
          'rev.left': 6,
          'rev.right': 6,
        },
        notes: {
          'rev.right':
            'both well up. The app plays in mono, so they add together. With soft notes like these the spring does not twang; it spreads each note out.',
        },
        listen:
          'an arpeggio blurs into a sustained chord. Pull both sliders down to hear separate plucks again.',
      },
    ],
    context: {
      'vcf.vco2': 'The level of VCO 2’s triangle, the main tone of the string.',
      'vcf.vco3':
        'The octave above, from VCO 3’s sine. It makes the note sound plucked rather than blown.',
      'vcf.adsr':
        'The brightness at the pluck. More sounds like a plectrum; less like a fingertip.',
      'adsr.d': 'How long each string rings.',
      'rev.left':
        'With REVERB RIGHT, how much spring reverb is mixed in. It is what makes the arpeggio into a wash.',
    },
    tweaks: [
      {
        id: 'vcf.adsr',
        try: 'Raise to 6',
        hear: 'A harder pluck with a clear twang on every note.',
      },
      {
        id: 'adsr.d',
        try: 'Lower to 6',
        hear: 'Short, dry notes like a pizzicato violin.',
      },
      {
        id: 'rev.left',
        try: 'Take both reverb sliders to 9',
        hear: 'The notes dissolve and only a shimmering chord is left.',
      },
      {
        id: 'vcf.vco3',
        try: 'Take it to 0',
        hear: 'A plainer, flute-like note with less of the pluck in it.',
      },
    ],
  },
  {
    id: 'formant-choir',
    name: 'Distant Choir',
    ref: 'A soft, distant choir singing aah in a large reverb, as 1970s synthesisers imagined voices',
    artist: 'Classic technique',
    tags: ['pad', 'choir', 'ambient', 'soft'],
    level: 2,
    blurb: 'A soft “aah” from a group of voices, held in a large reverb.',
    how: 'A sung vowel has its brightness at fixed frequencies, whichever note is sung. So the filter is set up as a vowel: resonance gives a peak near 800 Hz, and the KYBD CV slider is kept low so the peak stays where it is as you play up and down. Three oscillators on the same note, each a little out of tune with the others, are the group of voices. Only VCO 1 gets the delayed vibrato, which makes the group sound like singers who do not quite agree, and a breath of noise sits underneath.',
    bpm: 48,
    riff: [
      [0, 60, 3.8],
      [4, 64, 3.8],
      [8, 59, 3.8],
      [12, 57, 3.8],
    ],
    steps: [
      {
        title: 'Three voices, slightly apart',
        module: 'osc',
        why: 'Three VCOs (voltage-controlled oscillators) on one note, each slightly out of tune, stand in for a group of singers who never quite agree.',
        set: {
          'vco1.freq': 4.57,
          'vco1.pw': 50,
          'vco2.freq': 4.57,
          'vco2.pw': 35,
          'vco2.fine': 0.12,
          'vco3.freq': 4.57,
          'vco3.fine': -0.1,
          'vcf.vco1': 5,
          'vcf.vco2': 5,
          'vcf.vco3': 4.5,
        },
        notes: {
          'vco3.freq': 'all on middle C.',
          'vco2.pw': 'a hollow square and a thinner, reedier pulse.',
          'vco3.fine': 'a hair up and a hair down. More sounds like a bigger, looser choir.',
          'vcf.vco3': 'VCO 3 arrives as its sawtooth, a little quieter.',
        },
        listen:
          'a bright, buzzy tone with a slow, uneven beating as the three drift against each other.',
      },
      {
        title: 'A filter that stays on the vowel',
        module: 'filter',
        why: 'A sung vowel has its brightness at fixed frequencies, whatever note is sung. The VCF (voltage-controlled filter) is set up as that vowel.',
        set: {
          'vcf.freq': 6.01,
          'vcf.res': 5,
          'vcf.kbd': 2,
          'vcf.adsr': 0,
        },
        notes: {
          'vcf.freq':
            'the vowel. Around here it is an “aah”; lower is closer to “ooh”, higher to “eh”.',
          'vcf.res': 'a clear peak at the cutoff. Past 7 it turns into a whistle.',
          'vcf.kbd':
            'low key tracking on purpose, so the peak stays put as the notes move. That is what makes it sound like a voice rather than a synth.',
          'vcf.adsr': 'no envelope sweep; a vowel does not open and close.',
        },
        listen:
          'an open “aah” colour. Play up and down and the vowel stays the same while the pitch moves.',
      },
      {
        title: 'Delayed vibrato on one voice',
        module: 'lfo',
        why: 'The LFO (low-frequency oscillator, the slow wave behind vibrato) has a delayed output that fades in after each note. One voice gets it. LFO SINE DELAYED → VCO 1 FM (LFO): replaces the plain LFO at VCO 1’s pitch input. FM (frequency modulation) means something moving the pitch.',
        set: {
          'vco1.fmLfo': 1.6,
          'lfo.speed': 6,
          'lfo.vibDelay': 4,
          'lfo.vibDepth': 7,
        },
        notes: {
          'vco1.fmLfo': 'the vibrato depth on VCO 1 only.',
          'lfo.speed': 'a natural singing speed.',
          'lfo.vibDelay': 'about a second before it arrives.',
          'lfo.vibDepth': 'strength of the delayed sine.',
        },
        cables: [['j.lfoDelayed', 'j.vco1Lfo']],
        listen:
          'held notes start still, then one voice starts to waver against the other two, like singers who do not quite agree.',
      },
      {
        title: 'Breath and a slow swell',
        module: 'env',
        why: 'Breath and a slow swell turn the tone into voices coming in together. ADSR stands for attack, decay, sustain, release, the envelope that opens the VCA (voltage-controlled amplifier, the volume stage). RELEASE 7.3 (1.5 s): about a second and a half to fade after you let go.',
        set: {
          'vcf.noise': 1.5,
          'noise.color': 6,
          'adsr.a': 7.2,
          'adsr.d': 5,
          'adsr.s': 9,
          'adsr.r': 7.3,
        },
        notes: {
          'noise.color': 'a little noise between pink and white, the breath in the voices.',
          'adsr.a': 'the choir fades in over just under a second.',
          'adsr.d': 'almost no dip.',
        },
        listen: 'notes swell in softly and hang on, with a faint air around them.',
      },
      {
        title: 'A large space',
        module: 'fx',
        why: 'Plenty of spring reverb puts the choir at the back of a hall.',
        set: {
          'rev.left': 6,
          'rev.right': 6,
        },
        notes: {
          'rev.right': 'well up. The app plays in mono, so they add together.',
        },
        listen:
          'the voices move further off and blur into one another. Pull both sliders down and the choir comes right up close.',
      },
    ],
    context: {
      'vcf.freq':
        'The vowel. Around here it is an “aah”; lower is closer to “ooh”, higher to “eh”.',
      'vcf.res': 'How clearly the vowel is heard. Past 7 it turns into a whistle.',
      'vcf.kbd': 'Kept low on purpose, so the vowel stays still as the notes move.',
      'vco2.fine':
        'With VCO 3’s FINE TUNE, how far the voices disagree. More sounds like a bigger, looser choir.',
      'vco1.fmLfo': 'The depth of the delayed vibrato on VCO 1.',
      'vcf.noise': 'The breath in the voices.',
      'adsr.a': 'How slowly the choir comes in.',
    },
    tweaks: [
      {
        id: 'vcf.freq',
        try: 'Move between 5.2 and 6.5',
        hear: 'The vowel changes from “ooh” to “aah” to “eh”.',
      },
      {
        id: 'vcf.kbd',
        try: 'Raise to 10',
        hear: 'The vowel follows the notes and it sounds like a synthesiser again.',
      },
      {
        id: 'vco3.fine',
        try: 'Lower to −0.4',
        hear: 'One voice drifts noticeably flat, like a tired section.',
      },
      {
        id: 'vcf.noise',
        try: 'Raise to 3',
        hear: 'A breathier, whispered choir.',
      },
    ],
  },
  {
    id: 'noise-pwm-pad',
    name: 'Slowly Settling Pulse Pad',
    ref: 'A pulse-wave pad that thins as it swells and takes many seconds to settle, a flutter running through it',
    artist: 'Classic technique',
    tags: ['pad', 'ambient', 'slow', 'soft'],
    level: 3,
    blurb:
      'A pulse-wave pad that grows thinner as it swells in, then over many seconds settles back to a hollow, round tone, with a light flutter running through it.',
    how: 'The pad’s movement comes from two modulation paths that are already wired on the 2600, so it needs only one cable. VCO 3’s pulse width is pre-wired to the ADSR: with TIME FACTOR on x2, VCO 3 narrows as each note swells in over about four seconds, then takes more than ten seconds to settle back to a hollow square. VCO 2’s pulse width is pre-wired to the noise generator, and with COLOR at LOW FREQ that noise is a random rumble below about 40 Hz rather than hiss: as a pulse-width control it gives VCO 2 a light, uneven flutter, something like a chorus, with no LFO. The ADSR is kept off the VCA; the AR opens it instead, so the level stays full while the tone changes.',
    bpm: 40,
    riff: [
      [0, 55, 7.6],
      [8, 60, 7.6],
    ],
    steps: [
      {
        title: 'Two pulses and a sub',
        module: 'patch',
        why: 'Three VCOs (voltage-controlled oscillators) make the pad: two pulses on the note and a sub an octave below. VCO 3 PULSE → VCF AUDIO (VCO 3): the pulse replaces VCO 3’s pre-wired sawtooth, because only a pulse has a width to move.',
        set: {
          'vco1.freq': 3.75,
          'vco1.pw': 50,
          'vcf.vco1': 3.5,
          'vco2.freq': 4.57,
          'vco2.pw': 50,
          'vco2.fine': 0.25,
          'vcf.vco2': 5.5,
          'vco3.freq': 4.57,
          'vco3.pw': 50,
          'vcf.vco3': 3.5,
        },
        notes: {
          'vcf.vco1':
            'a square (PULSE WIDTH 50%) an octave down at a quiet 3.5, keeping the pad full.',
          'vco3.freq': 'a square on the note, the loudest at 5.5.',
          'vcf.vco2': 'a few cents sharp, so VCO 2 and VCO 3 beat gently without cancelling.',
          'vco3.pw': 'the third voice, at 3.5.',
        },
        cables: [['j.vco3pulse', 'j.vcfVco3']],
        listen: 'a hollow, woody tone with weight under it and a slow beat.',
      },
      {
        title: 'Random width on VCO 2',
        module: 'mod',
        why: 'PWM (pulse-width modulation) means moving the width of a pulse wave. VCO 2’s is pre-wired from the noise generator.',
        set: {
          'noise.color': 0,
          'noise.level': 10,
          'vco2.pwm': 1.5,
        },
        notes: {
          'noise.color': 'the noise becomes a random rumble below about 40 Hz rather than a hiss.',
          'noise.level': 'full noise level.',
          'vco2.pwm':
            'how far the rumble moves VCO 2’s width. Kept low; above about 3 the flutter turns into grit.',
        },
        listen:
          'a light, uneven flutter in the tone, something like a chorus, with no LFO. The noise is not in the filter, so there is no hiss. Raise the slider briefly to hear it clearly.',
      },
      {
        title: 'A long ADSR on VCO 3’s width',
        module: 'env',
        why: 'VCO 3’s pulse width is pre-wired to the ADSR (attack, decay, sustain, release envelope). A long envelope makes the tone change over many seconds. ATTACK 8.2 (1.7 s, so about 3.5 s doubled): the pulse narrows and turns reedy as the note swells. DECAY 9.5 (8.2 s, over 16 s doubled): the long settle back towards a hollow square. SUSTAIN 1: nearly all the way back. RELEASE 7.5 (1.8 s): a slow fade.',
        set: {
          'vco3.pwm': 7,
          'adsr.time': '2',
          'adsr.a': 8.2,
          'adsr.d': 9.5,
          'adsr.s': 1,
          'adsr.r': 7.5,
        },
        notes: {
          'vco3.pwm': 'how far the envelope narrows VCO 3’s pulse at the top of the swell.',
          'adsr.time': 'doubles every ADSR time at once.',
        },
        listen:
          'hold a note for twenty seconds. It thins as it swells, then slowly rounds off. For now the level fades as well, because the ADSR still drives the volume.',
      },
      {
        title: 'The AR on the VCA instead',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier, the volume stage) moves to the AR envelope, so the level stays steady while the ADSR changes only the tone.',
        set: {
          'vca.adsr': 0,
          'vca.ar': 10,
          'ar.a': 7.8,
          'ar.r': 8,
          'ar.time': '1',
          'mix.vca': 6.5,
        },
        notes: {
          'vca.adsr':
            'the ADSR no longer affects volume. With it here the pad would fade as it settled.',
          'vca.ar':
            'AR (attack and release) now opens the VCA through the linear input, holding at full while the key is down.',
          'ar.r': 'a slow fade in and out.',
          'ar.time': 'normal AR times.',
          'mix.vca': 'a little below default, as the pad is dense.',
        },
        listen: 'the note now stays at full level while its tone keeps moving.',
      },
      {
        title: 'A soft filter and spring',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) softens the pad, and reverb spreads it.',
        set: {
          'vcf.freq': 6.58,
          'vcf.res': 1.5,
          'vcf.kbd': 5,
          'vcf.adsr': 1.2,
          'rev.left': 5,
          'rev.right': 5,
        },
        notes: {
          'vcf.freq': 'a mellow cutoff.',
          'vcf.res': 'a slight peak.',
          'vcf.kbd': 'half key tracking.',
          'vcf.adsr': 'a touch of envelope, so the pad brightens slightly as it swells.',
          'rev.right': 'plenty of spring. The app plays in mono, so they add together.',
        },
        listen: 'a softer, wider pad that brightens a little at the top of each swell.',
      },
    ],
    context: {
      'noise.color':
        'At LOW FREQ the noise is a low rumble rather than a hiss. Here it only moves VCO 2’s pulse width.',
      'vco2.pwm':
        'How far the noise moves VCO 2’s pulse width. Kept low: above about 3 the flutter turns into grit.',
      'vco3.pwm': 'How far the ADSR narrows VCO 3’s pulse at the top of the swell.',
      'adsr.time':
        'x2 doubles all four ADSR times, which is what lets the change last more than ten seconds.',
      'adsr.d': 'How long VCO 3 takes to settle back to a square after the swell.',
      'vca.ar':
        'The AR is on the VCA’s linear input, so the level is steady while the ADSR changes the tone.',
      'vca.adsr': 'At 0 on purpose: with the ADSR here the pad would fade as it settled.',
      'vcf.vco1': 'The sub an octave below. It keeps the pad full while VCO 3 is at its thinnest.',
    },
    tweaks: [
      {
        id: 'vco2.pwm',
        try: 'Raise to 5',
        hear: 'The flutter becomes a rough, grainy buzz around each note.',
      },
      {
        id: 'adsr.time',
        try: 'Switch to x0.5',
        hear: 'The narrowing and settling happen within a couple of seconds, so each note has a reedy bloom at the start.',
      },
      {
        id: 'vco3.pwm',
        try: 'Take it to 0',
        hear: 'The tone holds still and only VCO 2’s flutter moves.',
      },
      {
        id: 'noise.color',
        try: 'Slide to 10 (white)',
        hear: 'The width now jitters so fast that VCO 2 turns rough and hissy.',
      },
    ],
  },
  {
    id: 'daftpunk-rising-siren',
    name: 'Rising Siren Build',
    ref: 'A note that climbs an octave out of a rush of noise, the siren build of Daft Punk’s "Contact"',
    artist: 'Daft Punk',
    tags: ['fx', 'build', 'house', '2010s'],
    level: 2,
    blurb:
      'A held note that swells up out of a rush of noise and climbs a full octave, like a siren winding up, for as long as the key is down.',
    how: 'One slow ADSR does all the work, because the 2600 already has it wired to the pitch of VCO 1 and VCO 2, to the filter cutoff and to the VCA. With TIME FACTOR on x2 the attack takes about six seconds, and in that time the two oscillators rise an octave together, the resonant filter climbs from a dull rumble to a hiss, and the level grows from nothing. Noise in the filter gives the build its rush, a slight detune between the two oscillators gives it a rough edge, and a fast vibrato on VCO 1 makes the climb waver like a siren.',
    bpm: 60,
    riff: [
      [0, 45, 7.5],
      [8, 48, 7.5],
    ],
    steps: [
      {
        title: 'Two pulses, slightly apart',
        module: 'osc',
        why: 'Two VCOs (voltage-controlled oscillators) on one low note, slightly apart, give the build a rough edge.',
        set: {
          'vco1.freq': 3.75,
          'vco1.pw': 50,
          'vco2.freq': 3.75,
          'vco2.pw': 30,
          'vco2.fine': 0.2,
          'vcf.vco1': 6,
          'vcf.vco2': 5,
          'vcf.vco3': 0,
        },
        notes: {
          'vco2.freq': 'an octave below middle C.',
          'vco2.pw': 'a hollow square and a thinner, nasal pulse.',
          'vco2.fine': 'a few cents sharp, so the two beat all the way up.',
          'vcf.vco2': 'VCO 1 slightly louder.',
        },
        listen: 'a low, buzzy tone with a fast, rough beat.',
      },
      {
        title: 'Noise underneath',
        module: 'mixer',
        why: 'Noise goes into the filter’s mixer for the rush of the build. COLOR 8 (towards white).',
        set: {
          'vcf.noise': 6,
          'noise.color': 8,
        },
        notes: {
          'vcf.noise': 'a lot of noise. Lower it and only the rising tone is left.',
          'noise.color': 'a bright hiss.',
        },
        listen: 'held notes are now half hiss, half tone.',
      },
      {
        title: 'A dark, resonant filter that the ADSR opens',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) starts dark and resonant, and the ADSR (attack, decay, sustain, release envelope) will open it.',
        set: {
          'vcf.freq': 4.26,
          'vcf.res': 6.5,
          'vcf.mode': '4072',
          'vcf.kbd': 5,
          'vcf.adsr': 6.5,
        },
        notes: {
          'vcf.freq': 'a dull rumble to start from.',
          'vcf.res': 'a strong peak, so the sweep is heard as a whistle moving through the noise.',
          'vcf.mode':
            'the later ARP filter circuit. In this app it is driven a little harder, for some grit.',
          'vcf.kbd': 'half key tracking.',
          'vcf.adsr': 'how far the filter climbs, from rumble to bright hiss.',
        },
        listen:
          'each note now opens with a quick resonant sweep, because the envelope is still short.',
      },
      {
        title: 'The same ADSR bends the pitch up',
        module: 'osc',
        why: 'The same ADSR is pre-wired to the pitch of VCO 1 and VCO 2 through their FM (frequency modulation) sliders.',
        set: {
          'vco1.fmAdsr': 5,
          'vco2.fmAdsr': 5,
        },
        notes: {
          'vco1.fmAdsr': 'at 5 the full envelope lifts VCO 1 one octave. At 7 it is about two.',
          'vco2.fmAdsr': 'kept level with VCO 1, or the two drift apart as they climb.',
        },
        listen:
          'with the envelope still quick, each note jumps up and drops back a little to the sustain level. The next step stretches that jump into a slow climb.',
      },
      {
        title: 'A six-second attack',
        module: 'env',
        why: 'TIME FACTOR stretches the envelope into a long build. ATTACK 8.8 (2.9 s, about 6 s doubled): the length of the build. Every part of the sound follows this one slider. RELEASE 7 (1.2 s, 2.4 s doubled): a long fall when you let go.',
        set: {
          'adsr.time': '2',
          'adsr.a': 8.8,
          'adsr.d': 5,
          'adsr.s': 10,
          'adsr.r': 7,
        },
        notes: {
          'adsr.time': 'doubles every ADSR time.',
          'adsr.d': 'full sustain holds the build at its peak as long as the key is down.',
        },
        listen:
          'hold a key. The note climbs an octave over about six seconds while the filter sweeps from rumble to hiss and the level grows.',
      },
      {
        title: 'A siren waver and some spring',
        module: 'lfo',
        why: 'The LFO (low-frequency oscillator) is pre-wired to VCO 1’s pitch. A fast setting makes the climb waver like a siren.',
        set: {
          'vco1.fmLfo': 2.5,
          'lfo.speed': 7,
          'rev.left': 4,
          'rev.right': 4,
        },
        notes: {
          'vco1.fmLfo': 'a noticeable vibrato on VCO 1.',
          'lfo.speed': 'about six times a second.',
          'rev.right':
            'spreads the top of the build out. The app plays in mono, so they add together.',
        },
        listen:
          'the rising note wobbles as it climbs, and the peak rings on in the spring. Pull LFO (FM) to 0 for a smooth climb.',
      },
    ],
    context: {
      'adsr.a': 'How long the build takes. Every part of the sound follows this one slider.',
      'adsr.time': 'x2 doubles the attack, which is what lets the build last about six seconds.',
      'vco1.fmAdsr':
        'With VCO 2’s ADSR (FM), how far the pitch climbs. At 5 it is one octave; at 7 it is about two.',
      'vco2.fmAdsr':
        'Keep it level with VCO 1’s, or the two oscillators drift apart as they climb.',
      'vcf.adsr': 'How far the filter climbs: from a dull rumble to a bright hiss.',
      'vcf.res': 'Makes the filter sweep audible as a whistle moving through the noise.',
      'vcf.noise': 'The rush in the build. Lower it and only the rising tone is left.',
      'vco2.fine': 'The roughness. The two oscillators beat against each other all the way up.',
      'vco1.fmLfo': 'The siren waver on VCO 1.',
      'adsr.s': 'Full sustain holds the build at its peak for as long as the key is down.',
    },
    tweaks: [
      {
        id: 'adsr.a',
        try: 'Lower to 7',
        hear: 'A quick one-second whoosh instead of a long build.',
      },
      {
        id: 'vco1.fmAdsr',
        try: 'Raise both ADSR (FM) sliders to 7',
        hear: 'The note climbs about two octaves and ends in a scream.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 9',
        hear: 'A sharp whistle rides up on top of the build.',
      },
      {
        id: 'vcf.vco1',
        try: 'Take VCO 1 and VCO 2 to 0',
        hear: 'Only the noise is left: a pure rising rush with no pitch.',
      },
    ],
  },
  {
    id: 'kraftwerk-geiger-drone',
    name: 'Geiger Ticks over a Drone',
    ref: 'Geiger-counter clicks ticking over a dark drone, straight from Kraftwerk’s "Radioactivity"',
    artist: 'Kraftwerk',
    tags: ['fx', 'drone', 'electronic', '70s'],
    level: 3,
    blurb:
      'A low, dark drone with sharp clicks of noise ticking over it at uneven moments, like a Geiger counter.',
    how: 'The drone is VCO 1 and VCO 2, low and slightly detuned, left sounding all the time by the VCA’s INITIAL GAIN. The ticks come from the noise generator: set to LOW FREQ and smoothed by the lag processor, it becomes a voltage that wanders up and down at random. Patched into GATE IN, it fires the ADSR each time it crosses the gate level, and a very short ADSR throws the filter wide open and lifts the VCA for about a hundredth of a second. The noise in the filter turns each of those moments into a click, and because the voltage is random, so is the ticking.',
    bpm: 60,
    riff: [
      [0, 45, 7.6],
      [8, 43, 7.6],
    ],
    steps: [
      {
        title: 'A low drone from two pulses',
        module: 'osc',
        why: 'Two VCOs (voltage-controlled oscillators) make a low drone, slightly detuned.',
        set: {
          'vco1.freq': 3.75,
          'vco1.pw': 50,
          'vco2.freq': 3.75,
          'vco2.pw': 40,
          'vco2.fine': 0.1,
          'vcf.vco1': 6,
          'vcf.vco2': 5,
          'vcf.vco3': 0,
        },
        notes: {
          'vco2.freq': 'an octave below middle C.',
          'vco2.pw': 'a hollow square and a slightly narrower pulse.',
          'vco2.fine': 'a hair sharp, for a slow beat in the drone.',
          'vcf.vco2': 'VCO 1 slightly louder.',
        },
        listen: 'a low, buzzy note with a slow pulse in its level.',
      },
      {
        title: 'Noise in, filter nearly shut',
        module: 'filter',
        why: 'Noise goes into the VCF (voltage-controlled filter), and the filter closes down.',
        set: {
          'vcf.noise': 8,
          'vcf.freq': 4.12,
          'vcf.res': 2,
          'vcf.kbd': 3,
          'vcf.adsr': 10,
        },
        notes: {
          'vcf.noise': 'how loud each click will be.',
          'vcf.freq': 'low, so the drone is a dull hum and the noise a faint rumble.',
          'vcf.res': 'a slight peak.',
          'vcf.kbd': 'light key tracking.',
          'vcf.adsr':
            'ADSR stands for attack, decay, sustain, release. Full envelope on the cutoff; for now each key throws the filter wide open, and later a very short envelope turns that into a click. Lower it and the clicks become dull thuds.',
        },
        listen: 'a bright rush on each key press, falling back to a dark hum.',
      },
      {
        title: 'Keep the drone playing',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) is held partly open so the drone plays all the time.',
        set: {
          'vca.gain': 4,
          'vca.adsr': 10,
        },
        notes: {
          'vca.gain':
            'a standing level with no envelope, so the drone sounds whether or not a key is held. At 0 you hear only the ticking later.',
          'vca.adsr':
            'the ADSR still opens the VCA further on top, so each tick lifts above the drone.',
        },
        listen: 'take your hands off; the dark hum keeps going. The keys only choose its pitch.',
      },
      {
        title: 'A random voltage from the noise',
        module: 'patch',
        why: 'The noise generator also becomes a random voltage. The lag processor, ARP’s slew limiter, smooths it. NOISE OUTPUT → LAG IN (7): the noise goes into the lag processor.',
        set: {
          'noise.color': 0,
          'noise.level': 10,
          'vp.lag': 4,
        },
        notes: {
          'noise.color':
            'a slow rumble rather than hiss. That makes the ticking slow enough to count.',
          'noise.level': 'full level.',
          'vp.lag':
            'smooths the rumble into a voltage that rises and falls at random, a few times a second. Longer means fewer ticks.',
        },
        cables: [['j.noiseOut', 'j.vp7']],
        listen: 'the noise inside the drone turns from hiss to a low rumble.',
      },
      {
        title: 'Let it fire the envelope',
        module: 'patch',
        why: 'The random voltage now fires the envelopes instead of the keyboard. LAG OUT → GATE IN (ADSR): replaces the keyboard gate. The ADSR fires each time the voltage rises past the gate level.',
        set: {},
        cables: [['j.lagOut', 'j.adsrGate']],
        listen:
          'bursts of noise and brightness at uneven moments, with no key pressed. The envelope is still the default one, so each burst is long.',
      },
      {
        title: 'A click, not a note',
        module: 'env',
        why: 'A very short envelope turns each burst into a click. SUSTAIN 0: nothing held.',
        set: {
          'adsr.a': 0,
          'adsr.d': 1,
          'adsr.s': 0,
          'adsr.r': 1,
        },
        notes: {
          'adsr.a': 'instant.',
          'adsr.r': 'the length of each click. Longer and each one turns into a burst of hiss.',
          'adsr.d': 'no tail.',
        },
        listen:
          'sharp ticks over the drone at irregular moments, like a Geiger counter. Change LAG TIME to make it tick more or less often.',
      },
      {
        title: 'A little spring',
        module: 'fx',
        why: 'A touch of spring puts the clicks in a room.',
        set: {
          'rev.left': 2,
          'rev.right': 2,
        },
        notes: {
          'rev.right': 'a small amount. The app plays in mono, so they add together.',
        },
        listen:
          'each tick gets a short, metallic tail. Push the sliders up and the ticks start to blur together.',
      },
    ],
    context: {
      'vp.lag':
        'How often it ticks. A longer lag slows the random voltage down, so it crosses the gate level less often.',
      'noise.color':
        'LOW FREQ is what makes the ticking slow enough to count. Towards WHITE the voltage shrinks and the ticking stops.',
      'vcf.noise': 'How loud each click is.',
      'vcf.adsr': 'How far each click opens the filter. Lower it and the clicks become dull thuds.',
      'adsr.d': 'The length of each click. Longer and each one turns into a burst of hiss.',
      'vca.gain': 'The level of the drone between the clicks. At 0 you hear only the ticking.',
      'vca.adsr': 'Lets each click lift the level above the drone.',
      'vcf.freq': 'How dark the drone is between the clicks.',
      'vco2.fine': 'The slow beat in the drone.',
    },
    tweaks: [
      {
        id: 'vp.lag',
        try: 'Lower to 2.5',
        hear: 'A busy, crackling count, as if the source has come much closer.',
      },
      {
        id: 'vca.gain',
        try: 'Lower to 0',
        hear: 'The drone disappears and only the clicks are left.',
      },
      {
        id: 'adsr.d',
        try: 'Raise to 3',
        hear: 'Each tick becomes a short burst of hiss.',
      },
    ],
  },
  {
    id: 'sync-whoop-glide-lead',
    name: 'Sync Whoop Glide Lead',
    ref: 'Bernie Worrell’s rubbery whoop on Parliament’s "Theme from the Black Hole": squelch, slide, wobble',
    artist: 'Bernie Worrell',
    tags: ['lead', 'funk', 'p-funk', '70s'],
    level: 3,
    blurb:
      'A rubbery, squelching lead that whoops into each note, slides between them and wobbles once it settles.',
    how: 'VCO 2 is synced to VCO 1, so it always plays VCO 1’s pitch, and the ADSR is wired to its frequency. On each note the envelope pushes VCO 2 up and lets it fall back, which sweeps the tone rather than the pitch: that is the whoop. The resonant filter opens on the same envelope for the squelch. Portamento slides every note into the next, and a delayed vibrato on VCO 1 (which VCO 2 follows through the sync) makes long notes wobble after a moment.',
    bpm: 100,
    riff: [
      [0, 60, 0.45],
      [0.5, 67, 0.45],
      [1, 72, 1.4],
      [2.5, 70, 0.45],
      [3, 67, 0.9],
      [4, 63, 0.45],
      [4.5, 65, 0.45],
      [5, 60, 2.8],
    ],
    steps: [
      {
        title: 'A pulse with a synced partner',
        module: 'osc',
        why: 'VCO 1 (voltage-controlled oscillator 1) sets the note, and VCO 2 is hard-synced to it. Sync makes VCO 2 restart its wave on every cycle of VCO 1, so it plays VCO 1’s pitch and its own slider changes the tone.',
        set: {
          'vco1.pw': 45,
          'vcf.vco1': 6,
          'vco2.sync': true,
          'vco2.freq': 5.04,
          'vcf.vco2': 6,
          'vcf.vco3': 0,
        },
        notes: {
          'vco1.pw': 'a near-square pulse for the body.',
          'vco2.sync': 'locks VCO 2 to VCO 1’s pitch.',
          'vco2.freq':
            'now a tone control. Higher is more nasal and tearing; lower is closer to a plain pulse.',
          'vcf.vco2': 'the synced pulse at an equal level.',
        },
        listen:
          'a bright, vocal edge on the note. Sweep VCO 2 FREQUENCY while holding a note to hear the classic tearing sync sound.',
      },
      {
        title: 'The ADSR sweeps the sync',
        module: 'mod',
        why: 'The ADSR (attack, decay, sustain, release envelope) is pre-wired to VCO 2’s pitch. With sync on, that sweeps the tone instead of the pitch: the whoop. SUSTAIN 3.5: how much edge is left on a held note. RELEASE 4 (130 ms): a short tail.',
        set: {
          'vco2.fmAdsr': 3.5,
          'adsr.a': 0.8,
          'adsr.d': 5.8,
          'adsr.s': 3.5,
          'adsr.r': 4,
        },
        notes: {
          'vco2.fmAdsr': 'FM means frequency modulation. The size of the whoop.',
          'adsr.a': 'instant.',
          'adsr.d': 'how long the whoop takes to settle.',
        },
        listen: 'each note starts with a tearing yelp that falls to a rounder hum.',
      },
      {
        title: 'A resonant filter on the same envelope',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) opens on the same envelope, for the squelch.',
        set: {
          'vcf.mode': '4072',
          'vcf.freq': 5.46,
          'vcf.res': 6.5,
          'vcf.kbd': 7,
          'vcf.adsr': 6,
        },
        notes: {
          'vcf.mode': 'the later ARP filter circuit, driven a little harder in this app.',
          'vcf.freq': 'a low resting point.',
          'vcf.res': 'plenty of peak, so the filter squelches as it opens. Past 8 it whistles.',
          'vcf.kbd': 'key tracking.',
          'vcf.adsr': 'how far the filter opens on each note.',
        },
        listen:
          'a rubbery “wow” on each note, the sync whoop and the filter squelch moving together.',
      },
      {
        title: 'Slide between notes',
        module: 'glide',
        why: 'Portamento slides every note into the next.',
        set: {
          'porta.on': true,
          'porta.amount': 3.2,
        },
        notes: {
          'porta.on': 'pitch glides between notes.',
          'porta.amount': 'about a third of a second, so every jump in the riff becomes a swoop.',
        },
        listen: 'the line turns rubbery. Play a big leap and hear it slide.',
      },
      {
        title: 'A vibrato that arrives late',
        module: 'lfo',
        why: 'The LFO (low-frequency oscillator) has a delayed output that fades in after each note. On VCO 1 it moves both oscillators, because VCO 2 follows through the sync. LFO SINE DELAYED → VCO 1 FM (LFO): replaces the plain LFO at VCO 1’s pitch input.',
        set: {
          'vco1.fmLfo': 2.5,
          'lfo.speed': 5.5,
          'lfo.vibDelay': 3,
          'lfo.vibDepth': 7,
          'rev.left': 2,
          'rev.right': 2,
        },
        notes: {
          'vco1.fmLfo': 'the width of the late vibrato.',
          'lfo.speed': 'a slow wobble.',
          'lfo.vibDelay': 'short notes stay straight.',
          'lfo.vibDepth': 'strength of the delayed sine.',
          'rev.right': 'a little room.',
        },
        cables: [['j.lfoDelayed', 'j.vco1Lfo']],
        listen: 'the long note at the end of a phrase starts to wobble within a second.',
      },
    ],
    context: {
      'vco2.sync':
        'Keeps VCO 2 at VCO 1’s pitch however far the envelope pushes it. Switch it off and the whoop becomes a pitch bend that clashes with VCO 1.',
      'vco2.freq':
        'The resting edge of the synced tone. Higher is more nasal and tearing; lower is closer to a plain pulse.',
      'vco2.fmAdsr': 'How far the envelope throws VCO 2 on each note: the size of the whoop.',
      'adsr.d': 'How long the whoop and the squelch take to settle.',
      'adsr.s': 'How much of the sweep is left on a held note.',
      'vcf.adsr': 'How far the filter opens on each note.',
      'vcf.res': 'How much the filter squelches as it opens. Past 8 it whistles.',
      'porta.amount': 'The length of the slide between notes.',
      'lfo.vibDelay': 'How long a note is held before the wobble comes in.',
      'vco1.fmLfo':
        'The width of the late vibrato. It moves VCO 1, and VCO 2 goes with it through the sync.',
    },
    tweaks: [
      {
        id: 'vco2.fmAdsr',
        try: 'Raise to 6',
        hear: 'Each note starts with a wide, tearing yelp.',
      },
      {
        id: 'porta.amount',
        try: 'Raise to 5',
        hear: 'Lazy, sliding notes that only just arrive before the next one starts.',
      },
      {
        id: 'adsr.d',
        try: 'Lower to 4',
        hear: 'A short, tight quack instead of a whoop.',
      },
    ],
  },
  {
    id: 'murky-marsh-drone',
    name: 'Murky Marsh Drone',
    ref: 'A murky rumble under a low drone, a faint buzz drifting in and out, from Brian Eno’s "Lantern Marsh"',
    artist: 'Brian Eno',
    tags: ['drone', 'ambient', 'dark', 'slow', '80s'],
    level: 3,
    blurb:
      'A low, dark drone over a murky rumble of filtered noise, with a faint buzz that swells and fades on its own.',
    how: 'VCO 3’s sine gives a deep, plain tone and the noise generator, darkened and pushed through a resonant filter set low, gives a damp rumble around it. VCO 2 is switched to LF and runs one slow cycle every ten seconds or so; its sine is already wired to the filter cutoff and to VCO 3’s pitch, so the rumble opens and closes and the tone drifts slightly. The same slow sine reaches the ring modulator, where it multiplies VCO 1’s sawtooth: a thin buzz that rises and dies away twice per cycle, heard far off in the reverb. INITIAL GAIN keeps the VCA part open, so the drone never stops.',
    bpm: 46,
    riff: [
      [0, 38, 7.5],
      [8, 36, 7.5],
      [16, 41, 7.5],
      [24, 39, 7.5],
    ],
    steps: [
      {
        title: 'A low sine and a quiet pulse',
        module: 'osc',
        why: 'The drone’s body is VCO 3’s sine, with a little of VCO 1’s narrow pulse for grain. VCO stands for voltage-controlled oscillator. VCO 3 SINE → VCF AUDIO (VCO 3): replaces the pre-wired sawtooth. A sine has no harmonics, so it adds weight and nothing else.',
        set: {
          'vcf.vco1': 2.5,
          'vco1.pw': 30,
          'vcf.vco3': 5.5,
        },
        notes: {
          'vcf.vco3': 'the body of the drone.',
          'vco1.pw': 'a thin, nasal pulse kept low in the mix.',
        },
        cables: [['j.vco3sine', 'j.vcfVco3']],
        listen: 'a plain, round tone with a faint reedy buzz on top.',
      },
      {
        title: 'Dark noise through a low, resonant filter',
        module: 'filter',
        why: 'Darkened noise through a low, resonant VCF (voltage-controlled filter) makes a damp rumble around the tone. COLOR 3 (between low and pink).',
        set: {
          'vcf.noise': 4,
          'noise.color': 3,
          'vcf.freq': 4.64,
          'vcf.res': 6.5,
          'vcf.kbd': 3,
          'vcf.adsr': 0,
        },
        notes: {
          'vcf.noise': 'the rumble. Above 6 it covers the drone.',
          'noise.color': 'hiss turns into rumble.',
          'vcf.freq': 'low, for the murk.',
          'vcf.res': 'a hollow, wet ring in the rumble. Past 8 it whistles.',
          'vcf.adsr': 'light key tracking, no envelope sweep.',
        },
        listen: 'the tone goes dark and a low, hollow rumble sits around it.',
      },
      {
        title: 'VCO 2 becomes a very slow wave',
        module: 'mod',
        why: 'VCO 2 becomes a slow LFO (low-frequency oscillator, a wave for movement). Its sine is pre-wired to the filter cutoff and to VCO 3’s pitch.',
        set: {
          'vco2.range': 'lf',
          'vco2.freq': 2.15,
          'vcf.vco2cv': 3,
          'vco3.fmVco2': 0.8,
        },
        notes: {
          'vco2.range': 'LF (low frequency) drops it below hearing and off the keys.',
          'vco2.freq': 'one cycle every ten seconds.',
          'vcf.vco2cv': 'how far the slow wave opens and closes the filter.',
          'vco3.fmVco2':
            'FM (frequency modulation) means pitch movement. Barely off the bottom, so the low tone drifts slightly.',
        },
        listen:
          'hold a note. The rumble opens and closes and the tone wanders gently, all on the same ten-second cycle.',
      },
      {
        title: 'A faint buzz that comes and goes',
        module: 'mixer',
        why: 'The ring modulator multiplies VCO 1’s sawtooth by VCO 2’s slow sine, so its output is a buzz that swells and fades by itself, twice per cycle.',
        set: {
          'vca.ring': 2,
        },
        notes: {
          'vca.ring':
            'the ring modulator has its own slider into the VCA (voltage-controlled amplifier), skipping the filter. At 0 only the drone and rumble are left.',
        },
        listen: 'a thin buzz that rises out of the murk and dies away every five seconds or so.',
      },
      {
        title: 'Hold the VCA open',
        module: 'amp',
        why: 'The VCA is held partly open so the drone never stops. RELEASE 8.5 (3.8 s): the swell sinks back slowly.',
        set: {
          'vca.gain': 5,
          'adsr.a': 7,
          'adsr.d': 7,
          'adsr.s': 8,
          'adsr.r': 8.5,
        },
        notes: {
          'vca.gain': 'a standing level. At 0 the sound stops between notes.',
          'adsr.a':
            'ADSR stands for attack, decay, sustain, release. A played key swells in on top of the drone.',
          'adsr.d': 'a small dip, then most of the swell held.',
        },
        listen:
          'take your hands off and the drone carries on. A key adds a slow swell rather than a new start.',
      },
      {
        title: 'A lot of spring reverb',
        module: 'fx',
        why: 'A lot of spring reverb pushes the drone into the distance.',
        set: {
          'rev.left': 7,
          'rev.right': 7,
        },
        notes: {
          'rev.right': 'both well up. The app plays in mono, so they add together.',
        },
        listen:
          'the buzz and the rumble sound further off than the low tone. Pull both sliders down to hear everything come forward.',
      },
    ],
    context: {
      'vcf.vco3':
        'The level of VCO 3’s sine, now that the cable has replaced its sawtooth: the body of the drone.',
      'vcf.noise': 'The rumble under the tone. Above 6 it covers the drone.',
      'noise.color':
        'How dark the noise is. At 10 it is a bright hiss; low settings give a damp rumble.',
      'vcf.res': 'The hollow ring in the rumble. Past 8 it starts to whistle at the cutoff.',
      'vcf.freq': 'How much of the noise and the pulse get through. Keep it low for the murk.',
      'vco2.freq':
        'In LF, the speed of the whole cycle: how long the rumble takes to open and close.',
      'vcf.vco2cv': 'How far the slow wave opens and closes the filter.',
      'vco3.fmVco2': 'How far the low tone drifts. Barely off the bottom is enough.',
      'vca.ring':
        'The level of the buzz that swells and fades. At 0 only the low drone and rumble are left.',
      'vca.gain': 'The level of the drone with no key held. At 0 the sound stops between notes.',
    },
    tweaks: [
      {
        id: 'vca.ring',
        try: 'Raise to 5',
        hear: 'The buzz comes forward and pulses clearly twice per cycle.',
      },
      {
        id: 'noise.color',
        try: 'Raise to 8',
        hear: 'The rumble becomes a hiss, like wind rather than water.',
      },
      {
        id: 'vco2.freq',
        try: 'Raise to about 3.5',
        hear: 'The cycle speeds up to a few seconds and the swells become a regular pulse.',
      },
    ],
  },
  {
    id: 'duo-steel-swell',
    name: 'Two-Note Steel Swell',
    ref: 'Two notes fade in from nothing and the top one bends slowly away: a pedal-steel swell for ambient music',
    artist: 'Ambient pedal steel',
    tags: ['pad', 'ambient', 'steel', 'slow', 'soft'],
    level: 3,
    blurb:
      'Two notes fading in from nothing, the top one bending slowly to its next pitch while the lower one holds, in a wash of reverb.',
    how: 'The sound borrows the two things a pedal steel does best: notes that fade in with no attack, and one string bending while another rings on. The AR envelope opens the VCA through its linear input with a slow attack, so every note swells up evenly. VOICE MODE on DUO splits two held keys: the lower one plays VCO 1 and VCO 2, and a cable from UPPER VOICE gives the higher one to VCO 3. Portamento slides each oscillator to its new note, so when only the top key changes, only the top voice bends. A delayed vibrato on VCO 1 and plenty of spring finish it.',
    bpm: 56,
    riff: [
      [0, 60, 3.8],
      [0, 67, 1.8],
      [2, 69, 1.8],
      [4, 57, 3.8],
      [4, 64, 3.8],
      [8, 60, 7.5],
      [8, 67, 3.8],
      [12, 65, 3.4],
    ],
    steps: [
      {
        title: 'A warm lower voice',
        module: 'osc',
        why: 'The lower voice is two pulses on the same note. VCO stands for voltage-controlled oscillator.',
        set: {
          'vco1.pw': 45,
          'vcf.vco1': 4,
          'vco2.pw': 40,
          'vco2.fine': 0.12,
          'vcf.vco2': 3,
        },
        notes: {
          'vco1.pw': 'near-square, round and woody.',
          'vco2.pw': 'slightly thinner and quieter.',
          'vcf.vco2':
            'a hair sharp, for a slow beat. Keep it small so it reads as warmth, not out of tune.',
        },
        listen: 'a round tone with a slow shimmer. Both follow the key you play.',
      },
      {
        title: 'The upper key plays VCO 3',
        module: 'patch',
        why: 'VOICE MODE on DUO gives the 2600 two notes. The higher key goes to VCO 3 through a cable. UPPER VOICE → VCO 3 KYBD CV: replaces the keyboard at VCO 3, so it plays the top note.',
        set: {
          'kbd.voice': 'duo',
          'vcf.vco3': 4,
        },
        notes: {
          'kbd.voice':
            'the lower of two held keys goes to the normal KYBD CV (keyboard control voltage, the pitch signal) and the higher to the UPPER VOICE jack.',
          'vcf.vco3':
            'VCO 3’s pre-wired sawtooth, the top voice. Lower it and the bends sit behind the held note.',
        },
        cables: [['j.upper', 'j.vco3Kbd']],
        listen: 'hold two keys and hear two notes, the upper one brighter.',
      },
      {
        title: 'A soft, even filter',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) takes the fizz off, evenly across the keyboard.',
        set: {
          'vcf.freq': 6.96,
          'vcf.res': 2,
          'vcf.kbd': 10,
          'vcf.adsr': 0,
        },
        notes: {
          'vcf.freq':
            'softens the sawtooth and pulses without dulling them. Lower it for a darker, more distant steel.',
          'vcf.res': 'a slight peak.',
          'vcf.kbd': 'full key tracking, so the top note is as bright as the bottom.',
          'vcf.adsr': 'the filter does not move; the swell is all in the volume.',
        },
        listen: 'a smoother, warmer pair of notes.',
      },
      {
        title: 'Swell in with the AR envelope',
        module: 'amp',
        why: 'The VCA (voltage-controlled amplifier) moves to the AR envelope for a volume-pedal swell.',
        set: {
          'vca.adsr': 0,
          'vca.ar': 10,
          'ar.a': 7,
          'ar.r': 7.5,
          'adsr.s': 7,
          'adsr.r': 3,
        },
        notes: {
          'vca.adsr': 'the ADSR (attack, decay, sustain, release envelope) leaves the volume.',
          'vca.ar':
            'AR (attack and release) opens the VCA through the linear input, which rises at an even rate.',
          'ar.a': 'each note fades in from silence with no attack.',
          'ar.r': 'a slow fade after you let go.',
        },
        listen:
          'notes rise evenly out of nothing, like a steel player bringing up the volume pedal.',
      },
      {
        title: 'Slow bends between notes',
        module: 'glide',
        why: 'Portamento slides each oscillator to its new note, so changing only the top key bends only the top voice.',
        set: {
          'porta.on': true,
          'porta.amount': 4,
        },
        notes: {
          'porta.on': 'pitch glides between notes.',
          'porta.amount':
            'half a second. Near 5 it sounds like a pedal pressed slowly; below 2 they are quick slides.',
        },
        listen:
          'hold two keys, then move only the upper one. The top note bends while the lower one rings on.',
      },
      {
        title: 'Late vibrato and a wash of reverb',
        module: 'fx',
        why: 'The LFO (low-frequency oscillator) has a delayed output for a late vibrato, and plenty of reverb washes the swells together. LFO SINE DELAYED → VCO 1 FM (LFO): replaces the plain LFO at VCO 1’s pitch input, so only the lower voice gets it.',
        set: {
          'vco1.fmLfo': 1.5,
          'lfo.speed': 4.5,
          'lfo.vibDelay': 5,
          'lfo.vibDepth': 6,
          'rev.left': 7,
          'rev.right': 7,
        },
        notes: {
          'vco1.fmLfo': 'light, as a steel player’s vibrato is narrow.',
          'lfo.speed': 'slow.',
          'lfo.vibDepth': 'arrives only on held notes.',
          'rev.right': 'a lot of spring. The app plays in mono, so they add together.',
        },
        cables: [['j.lfoDelayed', 'j.vco1Lfo']],
        listen: 'long notes start to sway gently, and each swell blurs into the next.',
      },
    ],
    context: {
      'kbd.voice':
        'DUO splits two held keys between the lower voice and UPPER VOICE. On MONO the cable carries the same note as the keyboard and the two voices play in unison.',
      'vcf.vco3': 'The level of the top voice. Lower it and the bends sit behind the held note.',
      'vco2.fine':
        'The slow beat in the lower voice. Keep it small so it reads as warmth, not out of tune.',
      'vca.ar':
        'The AR is on the VCA’s linear input, which rises and falls at an even rate: the volume-pedal swell.',
      'ar.a': 'How long each note takes to swell in, a little over half a second here.',
      'ar.r': 'How long each note takes to fade after the key is let go.',
      'porta.amount':
        'How long the bends take. Near 5 they sound like a pedal being pressed slowly; below 2 they are quick slides.',
      'vco1.fmLfo':
        'The depth of the late vibrato on the lower voice. Keep it light; a steel player’s vibrato is narrow.',
      'lfo.vibDelay': 'How long a note is held before the vibrato arrives.',
      'vcf.freq': 'The brightness of both voices. Lower it for a darker, more distant steel.',
    },
    tweaks: [
      {
        id: 'porta.amount',
        try: 'Raise to 5.5',
        hear: 'The top note takes most of a beat to reach its new pitch, like a slow pedal press.',
      },
      {
        id: 'ar.a',
        try: 'Lower to 3',
        hear: 'The swell becomes a soft attack and the notes sound picked rather than faded in.',
      },
      {
        id: 'kbd.voice',
        try: 'Switch back to MONO',
        hear: 'Both voices follow one key, so the harmony goes and every change slides the whole sound.',
      },
    ],
  },
  {
    id: 'b2600-supernature-octave-bass',
    name: 'Cosmic Disco Sequencer Bass',
    ref: 'Dark, resonant eighths over a pulse an octave down, the space-disco bass of Cerrone’s "Supernature"',
    artist: 'Cerrone',
    tags: ['bass', 'disco', 'space disco', '70s'],
    level: 2,
    blurb:
      'A dark, resonant bass pulsing in eighths, with a pulse wave an octave below giving it a deep floor.',
    how: 'VCO 3’s sawtooth plays the notes and VCO 1’s pulse sits an octave under it, both into the filter through their own sliders. The resonant filter is opened briefly by the ADSR on every note, so the line pulses with a liquid edge. This describes the style of playing, not the exact sound on the record.',
    bpm: 130,
    riff: [
      [0, 45, 0.4],
      [0.5, 45, 0.4],
      [1, 57, 0.4],
      [1.5, 45, 0.4],
      [2, 43, 0.4],
      [2.5, 43, 0.4],
      [3, 55, 0.4],
      [3.5, 43, 0.4],
      [4, 41, 0.4],
      [4.5, 41, 0.4],
      [5, 53, 0.4],
      [5.5, 41, 0.4],
      [6, 43, 0.4],
      [6.5, 43, 0.4],
      [7, 55, 0.4],
      [7.5, 47, 0.4],
    ],
    steps: [
      {
        title: 'A sawtooth and a pulse an octave down',
        module: 'osc',
        why: 'Each VCO reaches the filter through its own slider in the VCF AUDIO row. An octave below VCO 3.',
        set: {
          'vco3.freq': 4.568,
          'vcf.vco3': 7,
          'vco1.freq': 3.755,
          'vco1.pw': 50,
          'vcf.vco1': 6,
        },
        notes: {
          'vco1.freq': 'in tune with the keys.',
          'vco1.pw': 'a square.',
        },
        listen: 'a thick, low bass with a hollow floor.',
      },
      {
        title: 'A resonant filter',
        module: 'filter',
        why: 'The VCF (voltage-controlled filter) sits low with some resonance, opened a little on each note by the ADSR (attack, decay, sustain, release envelope).',
        set: {
          'vcf.freq': 4.2,
          'vcf.res': 5,
          'vcf.kbd': 5,
          'vcf.adsr': 4.5,
        },
        notes: {
          'vcf.res': 'higher notes open it a little more.',
        },
        listen: 'a dark bass with a ringing pluck.',
      },
      {
        title: 'Pulsing notes',
        module: 'env',
        why: 'The ADSR opens the filter and, through the VCA’s exponential input, the loudness.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4,
          'adsr.s': 3,
          'adsr.r': 2,
          'vca.adsr': 10,
          'mix.vca': 8,
        },
        listen: 'a pulsing, liquid disco bass.',
      },
    ],
    context: {
      'vcf.res': 'In this sound: the liquid ring. Past 8 it whistles.',
      'vcf.vco1': 'In this sound: the floor under the line.',
    },
    tweaks: [
      {
        id: 'vcf.adsr',
        try: 'Raise to 7',
        hear: 'A squelchier, more electronic pulse.',
      },
      {
        id: 'vcf.vco1',
        try: 'Lower to 0',
        hear: 'Only the sawtooth: a lighter, brighter bass.',
      },
    ],
  },
  {
    id: 'b2600-bootzilla-envelope-filter-bass',
    name: 'Envelope-Filter Funk Bass',
    ref: 'A rubbery funk bass that opens wider the harder it is hit, like a bass guitar through an envelope filter',
    artist: 'P-Funk bass',
    tags: ['bass', 'funk', 'p-funk', '70s'],
    level: 3,
    blurb:
      'A rubbery funk bass whose filter opens wider the harder each note hits, like a bass through an envelope-filter pedal.',
    how: 'An envelope-filter pedal follows how loud the bass is and opens a filter with it. The 2600 has the parts: the VCA’s output patched into the PREAMP INPUT, and the ENV FOLLOWER OUTPUT patched into the filter’s ADSR control jack, which takes the ADSR’s place. Each note’s own loudness now opens the resonant filter, and the “wow” follows the playing.',
    bpm: 104,
    riff: [
      [0, 40, 0.4],
      [0.75, 40, 0.2],
      [1, 52, 0.4],
      [1.5, 50, 0.2],
      [1.75, 47, 0.2],
      [2.5, 40, 0.4],
      [3, 43, 0.2],
      [3.25, 45, 0.4],
      [3.75, 47, 0.2],
    ],
    steps: [
      {
        title: 'A bright pulse',
        module: 'osc',
        why: 'VCO 1’s pulse, a little narrow, so the filter has plenty to work with.',
        set: {
          'vco1.freq': 4.568,
          'vco1.pw': 35,
          'vcf.vco1': 8,
          'vcf.vco3': 0,
        },
        listen: 'a buzzy, nasal tone.',
      },
      {
        title: 'A closed, resonant filter',
        module: 'filter',
        why: 'The VCF starts low with a strong peak. No ADSR yet: the follower will move it.',
        set: {
          'vcf.freq': 3.8,
          'vcf.res': 6.5,
          'vcf.kbd': 4,
          'vcf.adsr': 6,
        },
        notes: {
          'vcf.adsr': 'this slider will set the follower’s depth once its jack is patched.',
        },
        listen: 'a muffled, ringing bass.',
      },
      {
        title: 'Tight notes',
        module: 'env',
        why: 'The ADSR shapes only the loudness here.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4.5,
          'adsr.s': 6,
          'adsr.r': 2,
          'vca.adsr': 10,
          'mix.vca': 8,
        },
        listen: 'punchy, dark notes.',
      },
      {
        title: 'Let the loudness open the filter',
        module: 'patch',
        why: 'The VCA’s output goes into the preamp, which feeds the envelope follower; the follower goes to the filter. Cable VCA OUTPUT → PREAMP INPUT: the bass listens to itself. Cable ENV FOLLOWER OUTPUT → VCF CONTROL (ADSR): replaces the ADSR at the VCF CONTROL ADSR slider.',
        set: {
          'pre.range': 'x10',
          'pre.gain': 6,
          'envf.sens': 7,
        },
        notes: {
          'envf.sens': 'how hard the loudness opens the filter.',
        },
        cables: [
          ['j.vcaOut', 'j.preIn'],
          ['j.envfOut', 'j.vcfAdsr'],
        ],
        listen: 'every note saying “wow”, wider on the loud ones.',
      },
    ],
    context: {
      'envf.sens': 'In this sound: the pedal’s sensitivity.',
      'vcf.res': 'In this sound: the rubber in the “wow”.',
    },
    tweaks: [
      {
        id: 'envf.sens',
        try: 'Raise to 9',
        hear: 'A huge, quacking sweep on every note.',
      },
      {
        id: 'vcf.freq',
        try: 'Raise to 5',
        hear: 'A brighter bass that quacks less.',
      },
    ],
  },
  {
    id: 'b2600-running-away-synth-bass',
    name: 'Jazz-Funk Synth Bass',
    ref: 'A warm, round bass with a little bite, bouncing under a sunny late-1970s jazz-funk groove',
    artist: 'Late-1970s jazz-funk',
    tags: ['bass', 'jazz-funk', 'soul', '70s'],
    level: 1,
    blurb:
      'A warm, round synth bass with a little bite, bouncing through a sunny jazz-funk groove.',
    how: 'VCO 3’s sawtooth through a filter that is mostly closed, opened a little on each note. The bass sits low and round, the way late-70s jazz-funk records doubled or replaced the bass guitar.',
    bpm: 112,
    riff: [
      [0, 41, 0.7],
      [1, 41, 0.2],
      [1.5, 44, 0.4],
      [2, 46, 0.4],
      [2.5, 48, 0.4],
      [3, 46, 0.4],
      [3.5, 44, 0.4],
      [4, 41, 0.7],
      [5, 41, 0.2],
      [5.5, 39, 0.4],
      [6, 41, 0.9],
      [7, 48, 0.4],
      [7.5, 46, 0.4],
    ],
    steps: [
      {
        title: 'A sawtooth',
        module: 'osc',
        why: 'VCO 3’s sawtooth, alone.',
        set: {
          'vco3.freq': 4.568,
          'vcf.vco3': 8,
          'vcf.vco1': 0,
        },
        listen: 'a bright buzz.',
      },
      {
        title: 'Warm and round',
        module: 'filter',
        why: 'The filter mostly closed, opened a little by the ADSR.',
        set: {
          'vcf.freq': 3.6,
          'vcf.res': 2.5,
          'vcf.kbd': 5,
          'vcf.adsr': 3.5,
        },
        listen: 'a warm bass with a soft pluck.',
      },
      {
        title: 'Bouncing notes',
        module: 'env',
        why: 'A medium decay with some held level.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4.5,
          'adsr.s': 5,
          'adsr.r': 2.5,
          'vca.adsr': 10,
          'mix.vca': 8,
        },
        listen: 'a bouncing, warm groove.',
      },
    ],
    context: {
      'vcf.adsr': 'In this sound: the bite at the front of each note.',
    },
    tweaks: [
      {
        id: 'vcf.res',
        try: 'Raise to 5',
        hear: 'A rubberier, more electronic bass.',
      },
    ],
  },
  {
    id: 'b2600-hot-on-the-heels-random-filter-bass',
    name: 'Random-Colour Sequencer Bass',
    ref: 'Throbbing Gristle’s "Hot on the Heels of Love" pulse: mechanical sixteenths, each a random new colour',
    artist: 'Throbbing Gristle',
    tags: ['bass', 'industrial', 'electronic', '70s'],
    level: 3,
    blurb:
      'A cool, mechanical sixteenth-note bass whose filter jumps to a new, random colour on every step.',
    how: 'The sample-and-hold takes a reading of noise on each tick of its clock and holds it. Its output, patched into the filter’s VCO 2 control jack, replaces VCO 2’s sine there, so the cutoff jumps to a new random place on each tick, set by the slider above. With the clock running at about the riff’s sixteenths, every note has its own colour. This describes the style of playing, not the exact sound on the record.',
    bpm: 112,
    riff: [
      [0, 38, 0.2],
      [0.25, 38, 0.2],
      [0.5, 50, 0.2],
      [0.75, 38, 0.2],
      [1, 41, 0.2],
      [1.25, 38, 0.2],
      [1.5, 48, 0.2],
      [1.75, 38, 0.2],
      [2, 36, 0.2],
      [2.25, 36, 0.2],
      [2.5, 48, 0.2],
      [2.75, 36, 0.2],
      [3, 43, 0.2],
      [3.25, 41, 0.2],
      [3.5, 38, 0.2],
      [3.75, 36, 0.2],
    ],
    steps: [
      {
        title: 'A pulse',
        module: 'osc',
        why: 'VCO 1’s pulse, alone.',
        set: {
          'vco1.freq': 4.568,
          'vco1.pw': 40,
          'vcf.vco1': 8,
          'vcf.vco3': 0,
        },
        listen: 'a hollow, buzzy tone.',
      },
      {
        title: 'A resonant filter',
        module: 'filter',
        why: 'Fairly low, with peak, plucked by the ADSR.',
        set: {
          'vcf.freq': 4,
          'vcf.res': 6,
          'vcf.kbd': 4,
          'vcf.adsr': 3,
        },
        listen: 'a ringing, plucked bass.',
      },
      {
        title: 'Short notes',
        module: 'env',
        why: 'Short and even.',
        set: {
          'adsr.a': 0,
          'adsr.d': 3.8,
          'adsr.s': 2,
          'adsr.r': 2,
          'vca.adsr': 10,
          'mix.vca': 8,
        },
        listen: 'a tight, mechanical line.',
      },
      {
        title: 'A random colour on each step',
        module: 'patch',
        why: 'The sample-and-hold into the filter’s control input. Cable S/H OUT → VCF CONTROL (VCO 2): replaces VCO 2’s sine at the VCF CONTROL VCO 2 slider. VCO 2 FM S/H OUT 0 · 0%.',
        set: {
          'vcf.vco2cv': 4,
          'sh.rate': 7.1,
          'sh.level': 7,
          'vco1.fmSh': 0,
          'vco2.fmSh': 0,
        },
        notes: {
          'vcf.vco2cv': 'the size of the jumps.',
          'sh.rate': 'about sixteenth notes at this tempo.',
          'vco2.fmSh': 'the sample-and-hold stays off the pitch.',
        },
        cables: [['j.shOut', 'j.vcfVco2Cv']],
        listen: 'each sixteenth a different brightness, chattering like a machine.',
      },
    ],
    context: {
      'vcf.vco2cv': 'In this sound: how far the colour jumps.',
      'sh.rate':
        'In this sound: how often it changes. It runs freely, so it drifts against the beat.',
    },
    tweaks: [
      {
        id: 'sh.rate',
        try: 'Lower to 5',
        hear: 'A new colour every few notes.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 8',
        hear: 'Each jump rings like a struck pipe.',
      },
    ],
  },
  {
    id: 'b2600-vampires-dub-sine-bass',
    name: 'Deep Dub Sine Bass',
    ref: 'A huge, round sine bass, felt more than heard, leaving long gaps for the echoes of early-1980s dub',
    artist: 'Dub reggae',
    tags: ['bass', 'dub', 'reggae', '80s'],
    level: 2,
    blurb:
      'A huge, round sine bass that you feel more than hear, with long gaps between its notes.',
    how: 'VCO 2 has a sine output, but the filter’s VCO 2 input is pre-wired from its pulse. One cable swaps the sine in. A sine has no overtones for the filter to shape, so the filter is left open and the ADSR does the work: a soft start and a slow fade.',
    bpm: 72,
    riff: [
      [0, 38, 0.9],
      [1.5, 38, 0.4],
      [2, 45, 0.9],
      [3, 43, 0.4],
      [3.5, 41, 0.4],
      [4, 38, 0.9],
      [6, 36, 0.9],
      [7, 36, 0.4],
    ],
    steps: [
      {
        title: 'Swap in the sine',
        module: 'patch',
        why: 'VCO 2’s sine into the filter in place of its pulse. Cable VCO 2 SINE → VCF AUDIO (VCO 2): replaces the pulse at the VCF AUDIO VCO 2 slider.',
        set: {
          'vco2.freq': 3.755,
          'vcf.vco2': 9,
          'vcf.vco1': 0,
          'vcf.vco3': 0,
        },
        notes: {
          'vco2.freq': 'an octave down.',
        },
        cables: [['j.vco2sine', 'j.vcfVco2']],
        listen: 'a deep, pure boom.',
      },
      {
        title: 'Leave the filter open',
        module: 'filter',
        why: 'A sine has nothing above it to take away.',
        set: {
          'vcf.freq': 6,
          'vcf.res': 0,
          'vcf.kbd': 5,
          'vcf.adsr': 0,
        },
        listen: 'nothing changes: the sine is already pure.',
      },
      {
        title: 'A soft, round note',
        module: 'env',
        why: 'A short swell and a slow fade.',
        set: {
          'adsr.a': 4.5,
          'adsr.d': 6,
          'adsr.s': 7,
          'adsr.r': 6.5,
          'vca.adsr': 10,
          'mix.vca': 9,
        },
        listen: 'a soft, enormous dub bass.',
      },
    ],
    context: {
      'adsr.r': 'In this sound: how long the boom hangs after each note.',
    },
    tweaks: [
      {
        id: 'vcf.vco3',
        try: 'Raise to 3',
        hear: 'A little sawtooth over the sine, so the bass speaks on small speakers.',
      },
    ],
  },
  {
    id: 'b2600-your-love-house-bass',
    name: 'Warehouse Pulse Bass',
    ref: 'Soft, warm eighth notes rolling along like the synth bass under Frankie Knuckles’ "Your Love"',
    artist: 'Frankie Knuckles',
    tags: ['bass', 'house', 'chicago', '80s'],
    level: 1,
    blurb: 'A soft, warm pulse of a bass, eighth notes rolling under a deep house record.',
    how: 'VCO 1’s square, filtered warm, with a soft pluck. The notes are short so the line rolls rather than drones. This describes the style of playing, not the exact sound on the record.',
    bpm: 120,
    riff: [
      [0, 41, 0.3],
      [0.5, 41, 0.3],
      [1, 53, 0.3],
      [1.5, 41, 0.3],
      [2, 44, 0.3],
      [2.5, 44, 0.3],
      [3, 56, 0.3],
      [3.5, 46, 0.3],
    ],
    steps: [
      {
        title: 'A square',
        module: 'osc',
        why: 'VCO 1’s pulse at 50%, a square.',
        set: {
          'vco1.freq': 4.568,
          'vco1.pw': 50,
          'vcf.vco1': 8,
          'vcf.vco3': 0,
        },
        listen: 'a hollow tone.',
      },
      {
        title: 'Warm it',
        module: 'filter',
        why: 'Low, with a gentle pluck.',
        set: {
          'vcf.freq': 3.8,
          'vcf.res': 3,
          'vcf.kbd': 5,
          'vcf.adsr': 3,
        },
        listen: 'a warm, soft pluck.',
      },
      {
        title: 'Short and rolling',
        module: 'env',
        why: 'Short notes.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4,
          'adsr.s': 4,
          'adsr.r': 2,
          'vca.adsr': 10,
          'mix.vca': 8,
        },
        listen: 'a soft, rolling bass.',
      },
    ],
    context: {
      'vcf.freq': 'In this sound: how warm the bass is.',
    },
    tweaks: [
      {
        id: 'vco1.pw',
        try: 'Lower to 20',
        hear: 'A thinner, more nasal pulse.',
      },
    ],
  },
  {
    id: 'b2600-acid-slide-single-trig',
    name: 'Sliding Acid Line',
    ref: 'A squelching line whose tied notes slide without restarting, the 303 acid of Luke Vibert’s records',
    artist: 'Luke Vibert',
    tags: ['bass', 'acid', 'breaks', '00s'],
    level: 2,
    blurb:
      'A squelching acid line where overlapping notes slide without restarting the envelope, as a 303 does.',
    how: 'TRIG MODE on SINGLE restarts the envelopes only when a key is played with no other held, so overlapping notes glide on the envelope already running. With portamento on, those overlaps become the slides of an acid line, and the notes between them get a fresh squelch. The 4072 filter, driven harder, gives the bite.',
    bpm: 126,
    riff: [
      [0, 36, 0.2],
      [0.5, 36, 0.3],
      [0.75, 48, 0.4],
      [1.25, 46, 0.2],
      [1.5, 36, 0.2],
      [2, 39, 0.6],
      [2.5, 41, 0.2],
      [3, 36, 0.2],
      [3.5, 48, 0.3],
      [3.75, 43, 0.2],
    ],
    steps: [
      {
        title: 'A sawtooth',
        module: 'osc',
        why: 'VCO 3’s sawtooth.',
        set: {
          'vco3.freq': 4.568,
          'vcf.vco3': 8,
          'vcf.vco1': 0,
        },
        listen: 'a bright buzz.',
      },
      {
        title: 'A squelchy filter',
        module: 'filter',
        why: 'The 4072 with plenty of resonance, plucked by the ADSR.',
        set: {
          'vcf.mode': '4072',
          'vcf.freq': 3.8,
          'vcf.res': 7,
          'vcf.kbd': 4,
          'vcf.adsr': 5.5,
        },
        listen: 'a rubbery squelch.',
      },
      {
        title: 'Short squelches',
        module: 'env',
        why: 'A short decay with little held.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4.3,
          'adsr.s': 1.5,
          'adsr.r': 2,
          'vca.adsr': 10,
          'mix.vca': 8,
        },
        listen: 'a squelch on every note.',
      },
      {
        title: 'Slides on overlaps',
        module: 'glide',
        why: 'Single triggering, and a short portamento for the glide.',
        set: {
          'kbd.trig': 'single',
          'porta.on': true,
          'porta.amount': 2.5,
        },
        notes: {
          'kbd.trig': 'an overlapping note does not restart the envelope.',
          'porta.amount': 'every note glides, briefly.',
        },
        listen:
          'the overlapping notes slur on one squelch, like a 303’s slides; the others squelch anew.',
      },
    ],
    context: {
      'kbd.trig': 'In this sound: the slides. On MULT every note squelches anew.',
      'vcf.res': 'In this sound: the squelch.',
    },
    tweaks: [
      {
        id: 'kbd.trig',
        try: 'Switch to MULT',
        hear: 'Every note re-squelches, slides and all.',
      },
      {
        id: 'vcf.adsr',
        try: 'Raise to 7.5',
        hear: 'A screaming, wide-open squelch.',
      },
    ],
  },
  {
    id: 'b2600-machine-gun-fm-growl',
    name: 'Neurofunk FM Growl',
    ref: 'One oscillator shaking another at audio speed, a metallic neurofunk snarl close to Noisia’s "Machine Gun"',
    artist: 'Noisia',
    tags: ['bass', 'drum and bass', 'neurofunk', '10s'],
    level: 2,
    blurb: 'A snarling, metallic bass made by shaking one oscillator with another at audio speed.',
    how: 'VCO 1’s pulse is pre-wired to VCO 2’s pitch through the VCO 1 (FM) slider. At audio speed that is frequency modulation: VCO 2’s pulse grows a cloud of clashing overtones that growl. The resonant 4072 filter, plucked by the ADSR, moves through them. This describes the style of playing, not the exact sound on the record.',
    bpm: 174,
    riff: [
      [0, 31, 0.9],
      [1.5, 31, 0.4],
      [2, 34, 0.9],
      [3.5, 29, 0.4],
      [4, 31, 1.4],
      [6, 36, 0.4],
      [6.5, 34, 0.4],
      [7, 31, 0.9],
    ],
    steps: [
      {
        title: 'Two pulses, one shaking the other',
        module: 'osc',
        why: 'VCO 2 is heard; VCO 1 only modulates it.',
        set: {
          'vco2.freq': 4.568,
          'vco2.pw': 50,
          'vcf.vco2': 8,
          'vcf.vco1': 0,
          'vcf.vco3': 0,
          'vco1.freq': 5.042,
          'vco2.fmVco1': 4.5,
        },
        notes: {
          'vco1.freq': 'a fifth above VCO 2.',
          'vco2.fmVco1': 'audio-rate FM: the growl.',
        },
        listen: 'a gnarly, metallic snarl.',
      },
      {
        title: 'A driven, resonant filter',
        module: 'filter',
        why: 'The 4072, low, with peak.',
        set: {
          'vcf.mode': '4072',
          'vcf.freq': 3.6,
          'vcf.res': 5.5,
          'vcf.kbd': 3,
          'vcf.adsr': 5,
        },
        listen: 'a dark, rolling growl.',
      },
      {
        title: 'Long, snarling notes',
        module: 'env',
        why: 'A slow decay so each note snarls through its length.',
        set: {
          'adsr.a': 0,
          'adsr.d': 6,
          'adsr.s': 4,
          'adsr.r': 2.5,
          'vca.adsr': 10,
          'mix.vca': 8,
        },
        listen: 'a heavy, growling neurofunk bass.',
      },
    ],
    context: {
      'vco2.fmVco1': 'In this sound: the growl. Higher is harsher.',
      'vco1.freq': 'In this sound: the colour of the growl. Each setting is different.',
    },
    tweaks: [
      {
        id: 'vco1.freq',
        try: 'Move it slowly up and down',
        hear: 'The growl changes vowel, like a tearing mouth.',
      },
      {
        id: 'vco2.fmVco1',
        try: 'Raise to 7',
        hear: 'A hard, metallic roar.',
      },
    ],
  },
  {
    id: 'b2600-blue-wind-bending-lead',
    name: 'Fusion Bending Lead',
    ref: 'Jan Hammer’s synth on Jeff Beck’s "Blue Wind": a screaming lead that slides into notes and sings',
    artist: 'Jan Hammer',
    tags: ['lead', 'fusion', 'jazz rock', '70s'],
    level: 2,
    blurb: 'A screaming, guitar-like lead that slides into its notes and sings with vibrato.',
    how: 'A sawtooth and a pulse together, the 4072 filter open with some resonance and a quick bite from the ADSR. Portamento makes the slides that a guitarist would bend, and VCO 1’s LFO slider adds vibrato. Jan Hammer played lines like a guitar on the keyboard, bending with the pitch wheel; here the slides do that job. This describes the style of playing, not the exact sound on the record.',
    bpm: 112,
    riff: [
      [0, 69, 0.9],
      [1, 72, 0.4],
      [1.5, 74, 1.4],
      [3, 76, 0.9],
      [4, 74, 0.4],
      [4.5, 72, 0.4],
      [5, 69, 0.4],
      [5.5, 67, 0.4],
      [6, 69, 1.9],
    ],
    steps: [
      {
        title: 'Sawtooth and pulse',
        module: 'osc',
        why: 'VCO 3’s sawtooth and VCO 1’s pulse, a hair apart.',
        set: {
          'vco3.freq': 4.568,
          'vcf.vco3': 7,
          'vco1.freq': 4.568,
          'vco1.fine': 0.15,
          'vco1.pw': 40,
          'vcf.vco1': 6,
        },
        listen: 'a thick, bright, slightly moving tone.',
      },
      {
        title: 'Open, with bite',
        module: 'filter',
        why: 'Fairly open, with a quick flick from the ADSR.',
        set: {
          'vcf.mode': '4072',
          'vcf.freq': 5.8,
          'vcf.res': 4,
          'vcf.kbd': 7,
          'vcf.adsr': 3,
        },
        listen: 'a bright, singing tone.',
      },
      {
        title: 'Held notes',
        module: 'env',
        why: 'Full while held.',
        set: {
          'adsr.a': 0.5,
          'adsr.d': 5,
          'adsr.s': 8,
          'adsr.r': 3,
          'vca.adsr': 10,
          'mix.vca': 8,
        },
        listen: 'a sustained lead.',
      },
      {
        title: 'Bends and vibrato',
        module: 'glide',
        why: 'Portamento for the bends, the LFO for vibrato.',
        set: {
          'porta.on': true,
          'porta.amount': 2.8,
          'lfo.speed': 5.6,
          'vco1.fmLfo': 3,
          'rev.left': 2,
          'rev.right': 2,
        },
        notes: {
          'lfo.speed': 'about three and a half wobbles a second.',
          'vco1.fmLfo': 'only VCO 1 has an LFO slider, so only it wobbles: a slight chorus.',
        },
        listen: 'a singing, bending fusion lead.',
      },
    ],
    context: {
      'porta.amount': 'In this sound: the bend. Above 4 it lags behind the line.',
      'vco1.fmLfo': 'In this sound: the vibrato on VCO 1, which also makes the two VCOs chorus.',
    },
    tweaks: [
      {
        id: 'vcf.res',
        try: 'Raise to 7',
        hear: 'A screaming, wah-like edge.',
      },
    ],
  },
  {
    id: 'b2600-birdland-duo-line',
    name: 'Duophonic Fusion Line',
    ref: 'Hold two keys and each sings on its own oscillator, a two-voice line for Weather Report’s "Birdland"',
    artist: 'Joe Zawinul',
    tags: ['lead', 'fusion', 'duophonic', '70s'],
    level: 3,
    blurb: 'A bright, singing two-voice line: hold two keys and each plays its own oscillator.',
    how: 'Zawinul played the ARP 2600 on Heavy Weather, and its keyboard could play two notes at once. With VOICE MODE on DUO, the lower key plays through the normal keyboard CV and the higher one appears at UPPER VOICE. A cable from there into VCO 2’s KYBD CV jack gives VCO 2 the upper note, so the riff’s pairs of notes sound as pairs. This describes the style of playing, not the exact sound on the record.',
    bpm: 104,
    riff: [
      [0, 64, 0.9],
      [0, 71, 0.9],
      [1, 66, 0.4],
      [1, 74, 0.4],
      [1.5, 67, 1.4],
      [1.5, 76, 1.4],
      [3, 66, 0.9],
      [3, 74, 0.9],
      [4, 64, 0.4],
      [4, 71, 0.4],
      [4.5, 62, 0.4],
      [4.5, 69, 0.4],
      [5, 64, 2.9],
      [5, 71, 2.9],
    ],
    steps: [
      {
        title: 'Two pulses',
        module: 'osc',
        why: 'VCO 1 and VCO 2, both through their pulse sliders.',
        set: {
          'vco1.freq': 4.568,
          'vco1.pw': 40,
          'vcf.vco1': 7,
          'vco2.freq': 4.568,
          'vco2.pw': 40,
          'vcf.vco2': 7,
          'vcf.vco3': 0,
        },
        listen: 'one bright tone, both VCOs on the same note for now.',
      },
      {
        title: 'Two notes at once',
        module: 'patch',
        why: 'DUO mode, and the upper key patched to VCO 2. Cable UPPER VOICE → VCO 2 KYBD CV: VCO 2 now plays the higher of two held keys.',
        set: {
          'kbd.voice': 'duo',
        },
        cables: [['j.upper', 'j.vco2Kbd']],
        listen: 'hold two keys and hear both.',
      },
      {
        title: 'A bright, singing filter',
        module: 'filter',
        why: 'Fairly open, a small flick from the ADSR.',
        set: {
          'vcf.freq': 6,
          'vcf.res': 3,
          'vcf.kbd': 7,
          'vcf.adsr': 2.5,
        },
        listen: 'a bright, reedy pair of voices.',
      },
      {
        title: 'Held notes',
        module: 'env',
        why: 'A quick start, held, with a short tail.',
        set: {
          'adsr.a': 0.5,
          'adsr.d': 5,
          'adsr.s': 8,
          'adsr.r': 3,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 2.5,
          'rev.right': 2.5,
        },
        listen: 'a bright, two-voice line in fifths and sixths.',
      },
    ],
    context: {
      'kbd.voice': 'In this sound: DUO, so two held keys make two notes.',
      'vcf.vco2': 'In this sound: the level of the upper voice.',
    },
    tweaks: [
      {
        id: 'kbd.voice',
        try: 'Switch to MONO',
        hear: 'Only the lower note of each pair plays.',
      },
      {
        id: 'vcf.vco2',
        try: 'Lower to 4',
        hear: 'The upper voice sits behind the lower one.',
      },
    ],
  },
  {
    id: 'b2600-warriors-rock-orchestra-lead',
    name: 'Synth-Orchestra Lead',
    ref: 'A bold, brassy lead with a slow-opening filter and late vibrato, playing the theme of Synergy’s "Warriors"',
    artist: 'Synergy',
    tags: ['lead', 'prog', 'electronic', '70s'],
    level: 2,
    blurb:
      'A bold, brassy lead with a slow-opening filter and a delayed vibrato, playing a heroic theme.',
    how: 'Larry Fast built rock-orchestra records from synthesisers alone. Three oscillators slightly apart give the width of a section; the ADSR opens the filter with a slight attack, as brass speaks; and the LFO’s delayed sine comes in on the long notes through VCO 1’s LFO jack. This describes the style of playing, not the exact sound on the record.',
    bpm: 96,
    riff: [
      [0, 62, 0.9],
      [1, 69, 0.9],
      [2, 67, 0.4],
      [2.5, 65, 0.4],
      [3, 67, 1.9],
      [5, 65, 0.9],
      [6, 62, 1.9],
    ],
    steps: [
      {
        title: 'Three oscillators',
        module: 'osc',
        why: 'Each a little apart, like a section.',
        set: {
          'vco3.freq': 4.568,
          'vcf.vco3': 6,
          'vco1.freq': 4.568,
          'vco1.fine': 0.12,
          'vco1.pw': 45,
          'vcf.vco1': 5,
          'vco2.freq': 3.755,
          'vco2.fine': -0.1,
          'vco2.pw': 50,
          'vcf.vco2': 4,
        },
        listen: 'a wide, rich tone.',
      },
      {
        title: 'A brassy opening',
        module: 'filter',
        why: 'The ADSR opens the filter over a moment.',
        set: {
          'vcf.freq': 4.2,
          'vcf.res': 2,
          'vcf.kbd': 6,
          'vcf.adsr': 5,
        },
        listen: 'a dark tone, waiting to open.',
      },
      {
        title: 'Brass speaks slowly',
        module: 'env',
        why: 'A short attack, a fall to a bright held level.',
        set: {
          'adsr.a': 5.5,
          'adsr.d': 5.5,
          'adsr.s': 7,
          'adsr.r': 3.5,
          'vca.adsr': 10,
          'mix.vca': 8,
        },
        listen: 'each note blooming open like a horn.',
      },
      {
        title: 'A late vibrato',
        module: 'patch',
        why: 'The delayed sine into VCO 1’s LFO jack, in place of the plain LFO. Cable LFO SINE DELAYED → VCO 1 FM (LFO).',
        set: {
          'vco1.fmLfo': 4,
          'lfo.speed': 5.4,
          'lfo.vibDelay': 2.5,
          'lfo.vibDepth': 7,
          'rev.left': 2.5,
          'rev.right': 2.5,
        },
        notes: {
          'lfo.vibDelay': 'about three quarters of a second.',
        },
        cables: [['j.lfoDelayed', 'j.vco1Lfo']],
        listen: 'the long notes starting to sing.',
      },
    ],
    context: {
      'adsr.a': 'In this sound: how slowly the brass speaks.',
      'lfo.vibDelay': 'In this sound: how long before the vibrato.',
    },
    tweaks: [
      {
        id: 'adsr.a',
        try: 'Lower to 1',
        hear: 'A punchier, stabbing brass.',
      },
    ],
  },
  {
    id: 'b2600-dead-of-night-prog-lead',
    name: 'Odd-Metre Prog Lead',
    ref: 'A biting sync lead tearing through a riff in seven, Eddie Jobson’s synth on UK’s "In the Dead of Night"',
    artist: 'UK',
    tags: ['lead', 'prog', 'rock', '70s'],
    level: 2,
    blurb:
      'A biting, synced lead tearing through a riff in seven, the sound of late-70s progressive rock.',
    how: 'VCO 2 is hard-synced to VCO 1, so it plays VCO 1’s pitch and its own slider changes its tone. The ADSR sweeps VCO 2’s pitch through the VCO 2 FM ADSR slider; with sync on, that sweeps the tone, the tearing “yow” at the start of each note. The riff runs in seven: a bar of four, then a bar of three. This describes the style of playing, not the exact sound on the record.',
    bpm: 132,
    riff: [
      [0, 62, 0.4],
      [0.5, 65, 0.4],
      [1, 67, 0.9],
      [2, 69, 0.4],
      [2.5, 67, 0.4],
      [3, 65, 0.9],
      [4, 62, 0.4],
      [4.5, 60, 0.4],
      [5, 62, 1.9],
    ],
    steps: [
      {
        title: 'A synced pulse',
        module: 'osc',
        why: 'VCO 1 sets the note; VCO 2, synced, sets the tone.',
        set: {
          'vco1.freq': 4.568,
          'vco1.pw': 50,
          'vcf.vco1': 4,
          'vco2.sync': true,
          'vco2.freq': 5.178,
          'vco2.pw': 40,
          'vcf.vco2': 7,
          'vcf.vco3': 0,
        },
        notes: {
          'vco2.freq': 'higher than VCO 1: brighter and more nasal.',
        },
        listen: 'a hard, nasal tone.',
      },
      {
        title: 'Sweep the sync',
        module: 'mod',
        why: 'The ADSR on VCO 2’s pitch: with sync, a sweep of tone.',
        set: {
          'vco2.fmAdsr': 4,
        },
        notes: {
          'vco2.fmAdsr': 'the size of the tear.',
        },
        listen: 'a tearing “yow” on each note.',
      },
      {
        title: 'Bright filter',
        module: 'filter',
        why: 'Open with a little peak.',
        set: {
          'vcf.freq': 6.5,
          'vcf.res': 2.5,
          'vcf.kbd': 6,
          'vcf.adsr': 2,
        },
        listen: 'a biting lead.',
      },
      {
        title: 'Envelope',
        module: 'env',
        why: 'The ADSR sweeps the sync and shapes the loudness.',
        set: {
          'adsr.a': 0,
          'adsr.d': 5.2,
          'adsr.s': 5,
          'adsr.r': 3,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 2,
          'rev.right': 2,
        },
        listen: 'a snarling riff in seven.',
      },
    ],
    context: {
      'vco2.fmAdsr': 'In this sound: how far the tone tears at the start of a note.',
      'vco2.freq': 'In this sound: the resting tone of the sync.',
    },
    tweaks: [
      {
        id: 'vco2.fmAdsr',
        try: 'Raise to 6',
        hear: 'A wilder, longer tear.',
      },
    ],
  },
  {
    id: 'b2600-ra-utopia-whistle-lead',
    name: 'Space-Rock Whistle Lead',
    ref: 'Roger Powell’s space-rock synth on Utopia’s Ra: a high, whistling lead from a filter set ringing',
    artist: 'Roger Powell',
    tags: ['lead', 'prog', 'space rock', '70s'],
    level: 2,
    blurb: 'A high, whistling lead from a filter set ringing, played like a voice from space.',
    how: 'With RESONANCE near the top, the filter rings as a sine of its own at the cutoff. KYBD CV at 10 makes that ring follow the keys exactly, so the filter itself plays the melody. A quiet sawtooth underneath gives it a body, and the LFO’s delayed sine adds a late vibrato.',
    bpm: 92,
    riff: [
      [0, 72, 1.4],
      [1.5, 76, 0.4],
      [2, 79, 1.9],
      [4, 77, 0.9],
      [5, 76, 0.4],
      [5.5, 74, 0.4],
      [6, 72, 1.9],
    ],
    steps: [
      {
        title: 'A quiet sawtooth',
        module: 'osc',
        why: 'Just enough to excite the filter.',
        set: {
          'vco3.freq': 4.568,
          'vcf.vco3': 3,
          'vcf.vco1': 0,
        },
        listen: 'a soft buzz.',
      },
      {
        title: 'A filter that sings',
        module: 'filter',
        why: 'Resonance near the top; the cutoff tracks the keys fully.',
        set: {
          'vcf.freq': 5.51,
          'vcf.fine': 0,
          'vcf.res': 9.2,
          'vcf.kbd': 10,
          'vcf.adsr': 0,
        },
        notes: {
          'vcf.freq': 'the ring sits about an octave above the keys.',
          'vcf.fine': 'trims the ring’s tuning; set it by ear against the sawtooth.',
          'vcf.kbd': 'the ring plays in tune across the keys.',
        },
        listen: 'a pure, high whistle over the saw.',
      },
      {
        title: 'Held',
        module: 'env',
        why: 'A soft start.',
        set: {
          'adsr.a': 5,
          'adsr.d': 5,
          'adsr.s': 9,
          'adsr.r': 5.5,
          'vca.adsr': 10,
          'mix.vca': 7,
        },
        listen: 'a whistling, singing melody.',
      },
      {
        title: 'A late vibrato',
        module: 'patch',
        why: 'The delayed sine to VCO 3’s pitch, through its spare FM jack. Cable LFO SINE DELAYED → VCO 3 FM (VCO 2): replaces VCO 2’s sine at the VCO 3 FM VCO 2 slider.',
        set: {
          'vco3.fmVco2': 2.5,
          'lfo.speed': 5.5,
          'lfo.vibDelay': 4,
          'lfo.vibDepth': 8,
          'rev.left': 3.5,
          'rev.right': 3.5,
        },
        cables: [['j.lfoDelayed', 'j.vco3Vco2']],
        listen: 'the long notes waver once settled.',
      },
    ],
    context: {
      'vcf.res': 'In this sound: the whistle. Below about 8 it stops ringing on its own.',
      'vcf.kbd': 'In this sound: keeps the whistle in tune.',
    },
    tweaks: [
      {
        id: 'vcf.vco3',
        try: 'Raise to 6',
        hear: 'More saw: a buzzier, less pure lead.',
      },
    ],
  },
  {
    id: 'b2600-im-the-one-ring-voice',
    name: 'Ring-Modulated Voice Lead',
    ref: 'A plain tone and its clanging ring-mod shadow singing together, as Annette Peacock’s voice did on "I’m the One"',
    artist: 'Annette Peacock',
    tags: ['lead', 'avant-garde', 'jazz', '70s'],
    level: 2,
    blurb:
      'An eerie, metallic lead where a plain tone and its clangy ring-modulated shadow sing together.',
    how: 'The ring modulator multiplies VCO 1’s sawtooth by VCO 2’s sine, pre-wired. Tuned an odd interval apart, the product clangs rather than sings, and mixed with a plain tone through the filter it sounds like a voice through broken electronics. Annette Peacock put her own voice through a synthesiser; this is the instrument’s half of that. This describes the style of playing, not the exact sound on the record.',
    bpm: 84,
    riff: [
      [0, 64, 1.4],
      [1.5, 67, 0.4],
      [2, 69, 1.9],
      [4, 67, 0.9],
      [5, 64, 0.4],
      [5.5, 62, 0.4],
      [6, 64, 1.9],
    ],
    steps: [
      {
        title: 'A plain tone and a ring',
        module: 'osc',
        why: 'VCO 3’s sawtooth, and the ring modulator through its own VCF AUDIO slider.',
        set: {
          'vco3.freq': 4.568,
          'vcf.vco3': 5,
          'vco1.freq': 4.568,
          'vco2.freq': 4.947,
          'ring.a': 10,
          'ring.b': 10,
          'vcf.ring': 6,
          'vcf.vco1': 0,
          'vcf.vco2': 0,
        },
        notes: {
          'vco2.freq': 'an awkward interval above.',
        },
        listen: 'a note shadowed by a metallic clang.',
      },
      {
        title: 'Soften the edges',
        module: 'filter',
        why: 'A gentle low-pass.',
        set: {
          'vcf.freq': 5.8,
          'vcf.res': 2,
          'vcf.kbd': 6,
          'vcf.adsr': 2,
        },
        listen: 'an eerie, vocal tone.',
      },
      {
        title: 'Sung notes',
        module: 'env',
        why: 'A soft start and a long tail.',
        set: {
          'adsr.a': 5,
          'adsr.d': 5,
          'adsr.s': 8,
          'adsr.r': 6.5,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 3,
          'rev.right': 3,
        },
        listen: 'a strange, singing line.',
      },
    ],
    context: {
      'vco2.freq': 'In this sound: the clang’s colour. Each interval gives a different metal.',
    },
    tweaks: [
      {
        id: 'vcf.ring',
        try: 'Raise to 9',
        hear: 'The clang takes over from the note.',
      },
    ],
  },
  {
    id: 'b2600-space-race-synth-lead',
    name: 'Gospel-Funk Synth Lead',
    ref: 'A fat, joyful synth lead whooping between notes, the ARP that Billy Preston rides on "Space Race"',
    artist: 'Billy Preston',
    tags: ['lead', 'funk', 'soul', '70s'],
    level: 1,
    blurb: 'A fat, joyful synth lead that whoops between notes over a funk groove.',
    how: 'A sawtooth and a pulse together through a fairly open filter, with a short portamento so the leaps whoop. Billy Preston played the ARP on his early-70s instrumentals like a gospel organist, with the same swing and shout. This describes the style of playing, not the exact sound on the record.',
    bpm: 116,
    riff: [
      [0, 67, 0.4],
      [0.5, 70, 0.4],
      [1, 72, 0.9],
      [2, 79, 0.4],
      [2.5, 77, 0.4],
      [3, 75, 0.4],
      [3.5, 72, 0.4],
      [4, 70, 0.9],
      [5, 67, 0.4],
      [5.5, 70, 0.4],
      [6, 72, 1.9],
    ],
    steps: [
      {
        title: 'Saw and pulse',
        module: 'osc',
        why: 'VCO 3’s sawtooth and VCO 1’s pulse.',
        set: {
          'vco3.freq': 4.568,
          'vcf.vco3': 7,
          'vco1.freq': 4.568,
          'vco1.pw': 35,
          'vcf.vco1': 5,
        },
        listen: 'a fat, bright tone.',
      },
      {
        title: 'Fairly open',
        module: 'filter',
        why: 'A small bite on each note.',
        set: {
          'vcf.freq': 5.6,
          'vcf.res': 3,
          'vcf.kbd': 6,
          'vcf.adsr': 3,
        },
        listen: 'a bright, punchy lead.',
      },
      {
        title: 'Whoops',
        module: 'glide',
        why: 'A short portamento.',
        set: {
          'porta.on': true,
          'porta.amount': 2.2,
          'adsr.a': 0,
          'adsr.d': 5,
          'adsr.s': 8,
          'adsr.r': 2.5,
          'vca.adsr': 10,
          'mix.vca': 8,
        },
        listen: 'the leaps whooping up into place.',
      },
    ],
    context: {
      'porta.amount': 'In this sound: the whoop.',
    },
    tweaks: [
      {
        id: 'porta.amount',
        try: 'Raise to 4',
        hear: 'Lazy, sliding whoops.',
      },
    ],
  },
  {
    id: 'b2600-dancer-italo-sync-lead',
    name: 'Disco Sync Lead',
    ref: 'A tight, buzzy sync lead bouncing in sixteenths, the Italo-disco hook of Gino Soccio’s "Dancer"',
    artist: 'Gino Soccio',
    tags: ['lead', 'disco', 'italo', '70s'],
    level: 2,
    blurb: 'A tight, buzzy synced lead playing a bouncing disco hook in sixteenths.',
    how: 'VCO 3 hard-synced to VCO 1 gives a nasal, metallic edge; its slider sets how bright. Short notes and a quick pluck keep the hook bouncing. This describes the style of playing, not the exact sound on the record.',
    bpm: 124,
    riff: [
      [0, 69, 0.2],
      [0.25, 69, 0.2],
      [0.5, 72, 0.2],
      [0.75, 69, 0.2],
      [1, 76, 0.2],
      [1.25, 69, 0.2],
      [1.5, 72, 0.2],
      [1.75, 69, 0.2],
      [2, 67, 0.2],
      [2.25, 67, 0.2],
      [2.5, 71, 0.2],
      [2.75, 67, 0.2],
      [3, 74, 0.2],
      [3.25, 67, 0.2],
      [3.5, 71, 0.2],
      [3.75, 67, 0.2],
    ],
    steps: [
      {
        title: 'A synced sawtooth',
        module: 'osc',
        why: 'VCO 3’s sawtooth, synced to VCO 1, which is silent here.',
        set: {
          'vco1.freq': 4.568,
          'vcf.vco1': 0,
          'vco3.sync': true,
          'vco3.freq': 5.042,
          'vcf.vco3': 7,
        },
        notes: {
          'vco3.freq': 'above VCO 1: the brightness of the sync.',
        },
        listen: 'a nasal, buzzing tone at VCO 1’s pitch.',
      },
      {
        title: 'A quick pluck',
        module: 'filter',
        why: 'Fairly open, plucked.',
        set: {
          'vcf.freq': 5.4,
          'vcf.res': 3,
          'vcf.kbd': 6,
          'vcf.adsr': 3.5,
        },
        listen: 'a bright pluck.',
      },
      {
        title: 'Short notes',
        module: 'env',
        why: 'Short and bouncy.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4,
          'adsr.s': 3,
          'adsr.r': 2,
          'vca.adsr': 10,
          'mix.vca': 8,
        },
        listen: 'a bouncing disco hook.',
      },
    ],
    context: {
      'vco3.freq': 'In this sound: the brightness of the sync, not the note.',
    },
    tweaks: [
      {
        id: 'vco3.freq',
        try: 'Raise slowly while the hook plays',
        hear: 'The sync tears brighter and brighter.',
      },
    ],
  },
  {
    id: 'b2600-electric-lucifer-switch-trill',
    name: 'Electronic-Switch Trill',
    ref: 'Bruce Haack’s Electric Lucifer bubbling: each note flips to a fifth above and back on the electronic switch',
    artist: 'Bruce Haack',
    tags: ['seq', 'psychedelic', 'modular', '70s'],
    level: 3,
    blurb:
      'Each held note bubbles between itself and a fifth above, flipped by the 2600’s electronic switch.',
    how: 'The electronic switch passes its A input to C for half of each sample-and-hold clock cycle and its B input for the other half. With VCO 3’s sawtooth on A and VCO 2’s pulse, tuned a fifth up, on B, its output flips between the two. Patched into the filter’s ring-mod input in place of the ring modulator, that flipping is what you hear: a trill made by a switch, not by playing.',
    bpm: 100,
    riff: [
      [0, 57, 1.9],
      [2, 60, 1.9],
      [4, 55, 1.9],
      [6, 53, 1.9],
    ],
    steps: [
      {
        title: 'Two oscillators a fifth apart',
        module: 'osc',
        why: 'Neither goes to the filter through its own slider; the switch will choose between them.',
        set: {
          'vco3.freq': 4.568,
          'vco2.freq': 5.042,
          'vco2.pw': 40,
          'vcf.vco3': 0,
          'vcf.vco2': 0,
          'vcf.vco1': 0,
        },
        notes: {
          'vco2.freq': 'a fifth up.',
        },
        listen: 'silence, for now.',
      },
      {
        title: 'Through the switch',
        module: 'patch',
        why: 'Both into the switch, and its output into the filter. Cable VCO 3 SAW → ELEC SWITCH A. Cable VCO 2 PULSE → ELEC SWITCH B. Cable ELEC SWITCH C → VCF AUDIO (RING MOD): replaces the ring modulator at the VCF AUDIO RING MOD slider.',
        set: {
          'vcf.ring': 8,
          'sh.rate': 5.5,
        },
        notes: {
          'sh.rate': 'the speed of the flip, about three and a half a second.',
        },
        cables: [
          ['j.vco3saw', 'j.eswA'],
          ['j.vco2pulse', 'j.eswB'],
          ['j.eswC', 'j.vcfRing'],
        ],
        listen: 'each note bubbling between its root and fifth.',
      },
      {
        title: 'A warm filter',
        module: 'filter',
        why: 'A little resonance.',
        set: {
          'vcf.freq': 5.4,
          'vcf.res': 3.5,
          'vcf.kbd': 6,
          'vcf.adsr': 1.5,
        },
        listen: 'a warm, bubbling tone.',
      },
      {
        title: 'Held notes',
        module: 'env',
        why: 'Full while held.',
        set: {
          'adsr.a': 0.5,
          'adsr.d': 5,
          'adsr.s': 9,
          'adsr.r': 5,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 3,
          'rev.right': 3,
        },
        listen: 'a strange, burbling melody.',
      },
    ],
    context: {
      'sh.rate': 'In this sound: the speed of the switch, and so of the trill.',
      'vco2.freq': 'In this sound: the other note of the trill.',
    },
    tweaks: [
      {
        id: 'sh.rate',
        try: 'Raise to 8',
        hear: 'A flutter too fast to hear as two notes.',
      },
      {
        id: 'vco2.freq',
        try: 'Move it to an octave up',
        hear: 'An octave trill instead of a fifth.',
      },
    ],
  },
  {
    id: 'b2600-magic-fly-repeat-pulse',
    name: 'Repeating Space-Disco Melody',
    ref: 'Long notes broken into streams of sixteenth blips, the space-disco melody of Space’s "Magic Fly"',
    artist: 'Space',
    tags: ['seq', 'space disco', 'disco', '70s'],
    level: 2,
    blurb:
      'A melody of long notes, each one broken into a stream of sixteenth-note blips as it is held.',
    how: 'REPEAT on KYBD re-fires the envelopes at the LFO’s speed for as long as a key is held. With the LFO set to sixteenths and an ADSR that falls to nothing, every held note becomes a run of short blips at its pitch. The melody is played as long notes; the repeat does the rest.',
    bpm: 120,
    riff: [
      [0, 64, 1.9],
      [2, 67, 1.9],
      [4, 71, 0.9],
      [5, 69, 0.9],
      [6, 67, 1.9],
      [8, 64, 1.9],
      [10, 62, 1.9],
      [12, 64, 3.9],
    ],
    steps: [
      {
        title: 'A sawtooth and a square',
        module: 'osc',
        why: 'VCO 3’s sawtooth and VCO 1’s square.',
        set: {
          'vco3.freq': 4.568,
          'vcf.vco3': 6,
          'vco1.freq': 4.568,
          'vco1.pw': 50,
          'vcf.vco1': 5,
        },
        listen: 'a bright, full tone.',
      },
      {
        title: 'A bright filter',
        module: 'filter',
        why: 'Opened a little on each blip.',
        set: {
          'vcf.freq': 5.4,
          'vcf.res': 3,
          'vcf.kbd': 6,
          'vcf.adsr': 3,
        },
        listen: 'a bright pluck.',
      },
      {
        title: 'Short blips',
        module: 'env',
        why: 'The ADSR falls to nothing, so each firing is a blip.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4,
          'adsr.s': 0,
          'adsr.r': 3,
          'vca.adsr': 10,
          'mix.vca': 8,
        },
        listen: 'one blip at the start of each long note.',
      },
      {
        title: 'Repeat while held',
        module: 'mode',
        why: 'REPEAT re-fires the envelopes at LFO SPEED.',
        set: {
          'kbd.repeat': 'kybd',
          'lfo.speed': 7.5,
          'vco1.fmLfo': 0,
          'rev.left': 2.5,
          'rev.right': 2.5,
        },
        notes: {
          'lfo.speed': 'about eight times a second: sixteenths at this tempo.',
          'vco1.fmLfo': 'the LFO stays off the pitch.',
        },
        listen: 'every held note turning into a stream of sixteenths.',
      },
    ],
    context: {
      'kbd.repeat': 'In this sound: turns each held note into a stream.',
      'lfo.speed': 'In this sound: the speed of the stream.',
    },
    tweaks: [
      {
        id: 'lfo.speed',
        try: 'Lower to 6',
        hear: 'Eighth-note blips.',
      },
      {
        id: 'adsr.d',
        try: 'Raise to 5.5',
        hear: 'Longer blips that run into each other.',
      },
    ],
  },
  {
    id: 'b2600-einstein-organ-arpeggio',
    name: 'Minimalist Organ Arpeggio',
    ref: 'A bright, organ-like arpeggio cycling without end, the steady machinery of 1970s minimalism',
    artist: 'Minimalism',
    tags: ['seq', 'minimalism', 'classical', '70s'],
    level: 1,
    blurb:
      'A bright, organ-like arpeggio cycling over and over, the steady machine of minimalist music.',
    how: 'A square and a sawtooth an octave apart sound like an electric organ. Nothing in the patch moves: the music is the repetition, and how the figure shifts between chords.',
    bpm: 144,
    riff: [
      [0, 57, 0.45],
      [0.5, 60, 0.45],
      [1, 64, 0.45],
      [1.5, 60, 0.45],
      [2, 57, 0.45],
      [2.5, 60, 0.45],
      [3, 64, 0.45],
      [3.5, 60, 0.45],
      [4, 57, 0.45],
      [4.5, 62, 0.45],
      [5, 65, 0.45],
      [5.5, 62, 0.45],
      [6, 57, 0.45],
      [6.5, 62, 0.45],
      [7, 65, 0.45],
      [7.5, 62, 0.45],
    ],
    steps: [
      {
        title: 'Organ drawbars',
        module: 'osc',
        why: 'A square and a sawtooth an octave up.',
        set: {
          'vco1.freq': 4.568,
          'vco1.pw': 50,
          'vcf.vco1': 7,
          'vco3.freq': 5.381,
          'vcf.vco3': 3,
        },
        listen: 'a hollow, organ-like tone.',
      },
      {
        title: 'A still filter',
        module: 'filter',
        why: 'Fairly open and not moving.',
        set: {
          'vcf.freq': 6.2,
          'vcf.res': 0,
          'vcf.kbd': 5,
          'vcf.adsr': 0,
        },
        listen: 'a plain, bright organ.',
      },
      {
        title: 'Organ notes',
        module: 'env',
        why: 'Full at once, cut at once.',
        set: {
          'adsr.a': 0.5,
          'adsr.d': 5,
          'adsr.s': 10,
          'adsr.r': 2,
          'vca.adsr': 10,
          'mix.vca': 8,
        },
        listen: 'a steady, cycling arpeggio.',
      },
    ],
    context: {
      'vcf.vco3': 'In this sound: the upper drawbar.',
    },
    tweaks: [
      {
        id: 'vcf.vco3',
        try: 'Raise to 7',
        hear: 'A brighter, reedier organ.',
      },
    ],
  },
  {
    id: 'b2600-iceland-lfo-saw-filter-seq',
    name: 'Rising-Filter Sequence',
    ref: 'A cold sequence whose filter rises again and again, like wind over the ice of Richard Pinhas’s Iceland',
    artist: 'Richard Pinhas',
    tags: ['seq', 'electronic', 'cold', '70s'],
    level: 3,
    blurb:
      'A cold, steady sequence whose filter rises again and again, every few seconds, like wind over ice.',
    how: 'The LFO’s sawtooth output, patched into the filter’s ADSR control jack, takes the ADSR’s place there: the slider above it now sets how far the LFO moves the cutoff. A slow sawtooth rises and drops back, so the sequence brightens over a few seconds and falls dark again, over and over.',
    bpm: 120,
    riff: [
      [0, 52, 0.2],
      [0.25, 59, 0.2],
      [0.5, 64, 0.2],
      [0.75, 59, 0.2],
      [1, 52, 0.2],
      [1.25, 59, 0.2],
      [1.5, 62, 0.2],
      [1.75, 59, 0.2],
      [2, 52, 0.2],
      [2.25, 59, 0.2],
      [2.5, 64, 0.2],
      [2.75, 67, 0.2],
      [3, 52, 0.2],
      [3.25, 59, 0.2],
      [3.5, 62, 0.2],
      [3.75, 59, 0.2],
    ],
    steps: [
      {
        title: 'Sawtooth and pulse',
        module: 'osc',
        why: 'VCO 3’s sawtooth, and VCO 2’s pulse an octave below.',
        set: {
          'vco3.freq': 4.568,
          'vcf.vco3': 7,
          'vco2.freq': 3.755,
          'vco2.pw': 50,
          'vcf.vco2': 4,
          'vcf.vco1': 0,
        },
        listen: 'a full, buzzy tone.',
      },
      {
        title: 'A resonant filter',
        module: 'filter',
        why: 'Low, with plenty of peak.',
        set: {
          'vcf.freq': 3.8,
          'vcf.res': 6,
          'vcf.kbd': 4,
        },
        listen: 'a dark, ringing sequence.',
      },
      {
        title: 'Short notes',
        module: 'env',
        why: 'The ADSR shapes only the loudness now.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4,
          'adsr.s': 4,
          'adsr.r': 3,
          'vca.adsr': 10,
          'mix.vca': 8,
        },
        listen: 'short, even notes.',
      },
      {
        title: 'The LFO raises the filter',
        module: 'patch',
        why: 'The LFO sawtooth into the filter’s ADSR control jack. Cable LFO SAW → VCF CONTROL (ADSR): replaces the ADSR at the VCF CONTROL ADSR slider.',
        set: {
          'vcf.adsr': 4,
          'lfo.speed': 0.8,
          'vco1.fmLfo': 0,
          'rev.left': 3,
          'rev.right': 3,
        },
        notes: {
          'vcf.adsr': 'now how far the LFO sweeps.',
          'lfo.speed': 'one rise every three seconds or so.',
        },
        cables: [['j.lfoSaw', 'j.vcfAdsr']],
        listen: 'the sequence brightening, then dropping dark, again and again.',
      },
    ],
    context: {
      'lfo.speed': 'In this sound: how often the filter rises.',
      'vcf.adsr': 'In this sound: how far it rises.',
    },
    tweaks: [
      {
        id: 'lfo.speed',
        try: 'Raise to 3',
        hear: 'A rise every bar or so: busier, more urgent.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 8',
        hear: 'Each rise screams.',
      },
    ],
  },
  {
    id: 'b2600-wheres-your-child-eerie-acid',
    name: 'Eerie Ring-Mod Acid',
    ref: 'Dark, squelching acid with a ghostly ring-mod clang behind it, as menacing as Bam Bam’s "Where’s Your Child?"',
    artist: 'Bam Bam',
    tags: ['seq', 'acid', 'dark', '80s'],
    level: 2,
    blurb: 'A dark, squelching acid line with a ghostly, clanging shadow from the ring modulator.',
    how: 'VCO 3’s sawtooth into the resonant 4072 filter, plucked by the ADSR, plays the acid line. The ring modulator, mixed quietly into the filter, adds a metallic, out-of-tune shadow on every note, which makes it unsettling rather than fun. This describes the style of playing, not the exact sound on the record.',
    bpm: 120,
    riff: [
      [0, 40, 0.2],
      [0.5, 40, 0.2],
      [0.75, 52, 0.2],
      [1.5, 43, 0.2],
      [2, 40, 0.2],
      [2.5, 46, 0.2],
      [3, 40, 0.2],
      [3.25, 41, 0.2],
      [3.5, 52, 0.2],
    ],
    steps: [
      {
        title: 'A sawtooth and a ring',
        module: 'osc',
        why: 'The ring modulator kept low under the saw.',
        set: {
          'vco3.freq': 4.568,
          'vcf.vco3': 8,
          'vco1.freq': 4.568,
          'vco2.freq': 4.974,
          'ring.a': 10,
          'ring.b': 10,
          'vcf.ring': 3,
          'vcf.vco1': 0,
        },
        listen: 'a buzz with a metallic shadow.',
      },
      {
        title: 'Squelch',
        module: 'filter',
        why: 'The 4072, resonant, plucked.',
        set: {
          'vcf.mode': '4072',
          'vcf.freq': 3.6,
          'vcf.res': 7.5,
          'vcf.kbd': 4,
          'vcf.adsr': 5,
        },
        listen: 'a dark, squelching line.',
      },
      {
        title: 'Short notes',
        module: 'env',
        why: 'A short decay.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4.2,
          'adsr.s': 1,
          'adsr.r': 2,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 2,
          'rev.right': 2,
        },
        listen: 'an eerie, dark acid line.',
      },
    ],
    context: {
      'vcf.ring': 'In this sound: the ghost under the line.',
    },
    tweaks: [
      {
        id: 'vcf.ring',
        try: 'Raise to 6',
        hear: 'The ghost takes over: a clanging, broken line.',
      },
    ],
  },
  {
    id: 'b2600-trans-millenia-lagged-random',
    name: 'Gliding Random Melody',
    ref: 'Pauline Anna Strom’s Trans-Millenia Consort in miniature: a held note gliding softly to random new pitches',
    artist: 'Pauline Anna Strom',
    tags: ['seq', 'ambient', 'new age', 'calm', '80s'],
    level: 3,
    blurb:
      'A held note that wanders by itself to a new pitch every second or so, gliding softly between them.',
    how: 'The sample-and-hold, pre-wired to VCO 1’s pitch, picks a new random voltage on each tick of its slow clock. On its own it would jump. Patched through the lag processor first, each jump becomes a glide, and LAG OUT goes to VCO 1’s S/H OUT jack in its place. With a long attack and reverb, the random wandering sounds calm, not computer-like.',
    bpm: 60,
    riff: [
      [0, 57, 7.9],
      [8, 52, 7.9],
    ],
    steps: [
      {
        title: 'A soft pulse',
        module: 'osc',
        why: 'VCO 1’s pulse, alone.',
        set: {
          'vco1.freq': 4.568,
          'vco1.pw': 45,
          'vcf.vco1': 7,
          'vcf.vco3': 0,
        },
        listen: 'a hollow, soft tone.',
      },
      {
        title: 'Soft filter',
        module: 'filter',
        why: 'Warm.',
        set: {
          'vcf.freq': 5,
          'vcf.res': 2,
          'vcf.kbd': 6,
          'vcf.adsr': 0,
        },
        listen: 'a warm, round tone.',
      },
      {
        title: 'Random notes that glide',
        module: 'patch',
        why: 'The sample-and-hold into the lag, and the lag into VCO 1’s S/H OUT jack. Cable S/H OUT → LAG IN (7): replaces the envelope follower at LAG IN. Cable LAG OUT → VCO 1 FM (S/H OUT): replaces the sample-and-hold at the VCO 1 FM S/H OUT slider.',
        set: {
          'vco1.fmSh': 5,
          'sh.rate': 2,
          'sh.level': 8,
          'vp.lag': 7,
        },
        notes: {
          'vco1.fmSh': 'how far it wanders: about six semitones.',
          'sh.rate': 'a new note every second and a half.',
          'vp.lag': 'the glide between notes.',
        },
        cables: [
          ['j.shOut', 'j.vp7'],
          ['j.lagOut', 'j.vco1Sh'],
        ],
        listen: 'the note drifting from pitch to pitch.',
      },
      {
        title: 'Slow and spacious',
        module: 'env',
        why: 'A slow swell, a long fade, and reverb.',
        set: {
          'adsr.a': 7,
          'adsr.d': 5,
          'adsr.s': 10,
          'adsr.r': 7.5,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 5,
          'rev.right': 5,
        },
        listen: 'a calm, wandering melody.',
      },
    ],
    context: {
      'vp.lag': 'In this sound: the glide. At 0 the notes jump.',
      'sh.rate': 'In this sound: how often a new note comes.',
    },
    tweaks: [
      {
        id: 'vp.lag',
        try: 'Lower to 2',
        hear: 'Clean jumps between notes: the classic computer burble.',
      },
      {
        id: 'vco1.fmSh',
        try: 'Raise to 7',
        hear: 'Wider wanderings, over an octave.',
      },
    ],
  },
  {
    id: 'b2600-go-straight-game-arp',
    name: 'Beat-’em-Up Arpeggio',
    ref: 'Short, bright pulses in a punchy house arpeggio, from Yuzo Koshiro’s "Go Straight" for Streets of Rage 2',
    artist: 'Yuzo Koshiro',
    tags: ['seq', 'games', 'house', '90s'],
    level: 1,
    blurb:
      'A punchy, house-flavoured arpeggio of short, bright pulses, from a 16-bit fighting game.',
    how: 'A thin pulse with a quick pluck. Koshiro wrote club music for the Mega Drive’s FM chip; this takes the arpeggio side of it, quick and bright.',
    bpm: 140,
    riff: [
      [0, 60, 0.2],
      [0.25, 63, 0.2],
      [0.5, 67, 0.2],
      [0.75, 72, 0.2],
      [1, 67, 0.2],
      [1.25, 63, 0.2],
      [1.5, 60, 0.2],
      [1.75, 63, 0.2],
      [2, 58, 0.2],
      [2.25, 62, 0.2],
      [2.5, 65, 0.2],
      [2.75, 70, 0.2],
      [3, 65, 0.2],
      [3.25, 62, 0.2],
      [3.5, 58, 0.2],
      [3.75, 62, 0.2],
    ],
    steps: [
      {
        title: 'A thin pulse',
        module: 'osc',
        why: 'VCO 1’s pulse at a quarter width.',
        set: {
          'vco1.freq': 4.568,
          'vco1.pw': 25,
          'vcf.vco1': 8,
          'vcf.vco3': 0,
        },
        listen: 'a thin, nasal tone.',
      },
      {
        title: 'Bright pluck',
        module: 'filter',
        why: 'Fairly open.',
        set: {
          'vcf.freq': 6,
          'vcf.res': 2,
          'vcf.kbd': 6,
          'vcf.adsr': 3,
        },
        listen: 'a bright, plucky tone.',
      },
      {
        title: 'Short',
        module: 'env',
        why: 'A short decay.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4,
          'adsr.s': 2,
          'adsr.r': 2.5,
          'vca.adsr': 10,
          'mix.vca': 8,
        },
        listen: 'a punchy game arpeggio.',
      },
    ],
    context: {
      'vco1.pw': 'In this sound: how thin the pulse is.',
    },
    tweaks: [
      {
        id: 'vco1.pw',
        try: 'Raise to 50',
        hear: 'A rounder, squarer arpeggio.',
      },
    ],
  },
  {
    id: 'b2600-mahadeva-lf-vco-sweep',
    name: 'Psytrance Rolling Sequence',
    ref: 'A rolling sixteenth line under a slow filter sweep, the Goa trance drive of Astral Projection’s "Mahadeva"',
    artist: 'Astral Projection',
    tags: ['seq', 'psytrance', 'goa trance', '90s'],
    level: 3,
    blurb:
      'A rolling sixteenth-note line whose filter is swept slowly by an oscillator turned into an LFO.',
    how: 'Any of the 2600’s three VCOs can be switched to LF and become a slow modulation source. VCO 2, in LF, still reaches the filter through its pre-wired VCF CONTROL VCO 2 slider, so its slow sine sweeps the cutoff with no cable. VCO 3 and VCO 1 play the line, an octave apart. This describes the style of playing, not the exact sound on the record.',
    bpm: 145,
    riff: [
      [0, 40, 0.2],
      [0.25, 40, 0.2],
      [0.5, 52, 0.2],
      [0.75, 40, 0.2],
      [1, 40, 0.2],
      [1.25, 50, 0.2],
      [1.5, 40, 0.2],
      [1.75, 40, 0.2],
      [2, 52, 0.2],
      [2.25, 40, 0.2],
      [2.5, 40, 0.2],
      [2.75, 47, 0.2],
      [3, 40, 0.2],
      [3.25, 40, 0.2],
      [3.5, 52, 0.2],
      [3.75, 43, 0.2],
    ],
    steps: [
      {
        title: 'Two VCOs an octave apart',
        module: 'osc',
        why: 'VCO 3’s sawtooth and VCO 1’s pulse.',
        set: {
          'vco3.freq': 4.568,
          'vcf.vco3': 7,
          'vco1.freq': 5.381,
          'vco1.pw': 35,
          'vcf.vco1': 4,
        },
        listen: 'a bright, buzzy line.',
      },
      {
        title: 'A resonant pluck',
        module: 'filter',
        why: 'Low, resonant, plucked by the ADSR.',
        set: {
          'vcf.mode': '4072',
          'vcf.freq': 3.8,
          'vcf.res': 6.5,
          'vcf.kbd': 4,
          'vcf.adsr': 4,
        },
        listen: 'a squelching, rolling line.',
      },
      {
        title: 'Short notes',
        module: 'env',
        why: 'A short decay.',
        set: {
          'adsr.a': 0,
          'adsr.d': 3.8,
          'adsr.s': 1,
          'adsr.r': 2,
          'vca.adsr': 10,
          'mix.vca': 8,
        },
        listen: 'tight sixteenths.',
      },
      {
        title: 'VCO 2 as an LFO',
        module: 'lfo',
        why: 'VCO 2 switched to LF, out of the audio and onto the cutoff.',
        set: {
          'vco2.range': 'lf',
          'vco2.freq': 2.97,
          'vcf.vco2': 0,
          'vcf.vco2cv': 4,
        },
        notes: {
          'vco2.freq': 'about one sweep every five seconds.',
          'vcf.vco2': 'VCO 2 is not heard.',
          'vcf.vco2cv': 'how far it sweeps the filter.',
        },
        listen: 'the line slowly opening and closing as it rolls.',
      },
    ],
    context: {
      'vco2.range': 'In this sound: LF, so VCO 2 is a slow sweep instead of a note.',
      'vcf.vco2cv': 'In this sound: the depth of the sweep.',
    },
    tweaks: [
      {
        id: 'vco2.freq',
        try: 'Raise to 5',
        hear: 'A fast wobble of the filter.',
      },
      {
        id: 'vco2.range',
        try: 'Switch to AUDIO',
        hear: 'VCO 2 sweeps at audio speed: the line turns into a rasping growl.',
      },
    ],
  },
  {
    id: 'b2600-angelic-music-spring-swell',
    name: 'Angelic Spring Swell',
    ref: 'A luminous swell of three oscillators washed in spring reverb, the new-age glow of Iasos’s Angelic Music',
    artist: 'Iasos',
    tags: ['pad', 'new age', 'ambient', 'soft', '70s'],
    level: 2,
    blurb:
      'A soft, shimmering swell of three oscillators washed in spring reverb, slow and luminous.',
    how: 'Three VCOs a few cents apart beat gently against each other. A slow attack and a long release let each note swell up and hang, and the spring reverb, up high, turns the swells into a wash of light.',
    bpm: 60,
    riff: [
      [0, 64, 3.6],
      [4, 69, 3.6],
      [8, 67, 3.6],
      [12, 64, 3.6],
    ],
    steps: [
      {
        title: 'Three oscillators, slightly apart',
        module: 'osc',
        why: 'Two pulses and a sawtooth.',
        set: {
          'vco3.freq': 4.568,
          'vcf.vco3': 5,
          'vco1.freq': 4.568,
          'vco1.fine': 0.12,
          'vco1.pw': 50,
          'vcf.vco1': 5,
          'vco2.freq': 5.381,
          'vco2.fine': -0.1,
          'vco2.pw': 50,
          'vcf.vco2': 3,
        },
        listen: 'a gently beating, shimmering tone.',
      },
      {
        title: 'Soft and warm',
        module: 'filter',
        why: 'The filter rounds it.',
        set: {
          'vcf.freq': 5,
          'vcf.res': 1.5,
          'vcf.kbd': 5,
          'vcf.adsr': 1,
        },
        listen: 'a soft, warm shimmer.',
      },
      {
        title: 'Swell and hang',
        module: 'env',
        why: 'Nearly a second to swell, two to fade.',
        set: {
          'adsr.a': 7.5,
          'adsr.d': 6,
          'adsr.s': 10,
          'adsr.r': 7.8,
          'vca.adsr': 10,
          'mix.vca': 8,
        },
        listen: 'slow swells that overlap.',
      },
      {
        title: 'A wash of reverb',
        module: 'fx',
        why: 'The spring reverb hears the mixer.',
        set: {
          'rev.left': 7,
          'rev.right': 7,
        },
        listen: 'a luminous wash.',
      },
    ],
    context: {
      'rev.left': 'In this sound: half of the wash. The two reverb sliders add together here.',
    },
    tweaks: [
      {
        id: 'vco1.fine',
        try: 'Raise to 0.4',
        hear: 'A faster, more chorus-like shimmer.',
      },
    ],
  },
  {
    id: 'b2600-sacred-space-wandering-fifth',
    name: 'Breathing Fifth Pad',
    ref: 'An open fifth breathing slowly in brightness, its top note wavering, as on Constance Demby’s Sacred Space Music',
    artist: 'Constance Demby',
    tags: ['pad', 'new age', 'ambient', 'calm', '80s'],
    level: 3,
    blurb:
      'A wide, open fifth that slowly breathes in brightness while its upper note wavers gently.',
    how: 'VCO 1 plays the root and VCO 3 the fifth above. VCO 2, switched to LF, is a slow sine that reaches two places through pre-wired sliders: VCO 3’s pitch (the VCO 3 FM VCO 2 slider), where it makes the fifth waver, and the filter (VCF CONTROL VCO 2), where it makes the whole sound breathe. No cables, two movements from one source.',
    bpm: 60,
    riff: [
      [0, 50, 7.9],
      [8, 48, 7.9],
    ],
    steps: [
      {
        title: 'A root and a fifth',
        module: 'osc',
        why: 'VCO 1’s pulse on the note, VCO 3’s sawtooth a fifth above.',
        set: {
          'vco1.freq': 4.568,
          'vco1.pw': 50,
          'vcf.vco1': 6,
          'vco3.freq': 5.042,
          'vcf.vco3': 5,
        },
        listen: 'an open, two-note drone.',
      },
      {
        title: 'VCO 2 as a slow sine',
        module: 'lfo',
        why: 'Switched to LF, VCO 2 is out of the audio and becomes a modulator.',
        set: {
          'vco2.range': 'lf',
          'vco2.freq': 3.3,
          'vcf.vco2': 0,
          'vco3.fmVco2': 1,
          'vcf.vco2cv': 2.5,
        },
        notes: {
          'vco2.freq': 'about one cycle every four seconds.',
          'vco3.fmVco2': 'a gentle waver on the fifth.',
          'vcf.vco2cv': 'a slow breath on the filter.',
        },
        listen: 'the fifth wavering and the sound breathing.',
      },
      {
        title: 'A soft filter',
        module: 'filter',
        why: 'Warm, with a little peak.',
        set: {
          'vcf.freq': 4.6,
          'vcf.res': 3,
          'vcf.kbd': 5,
          'vcf.adsr': 0,
        },
        listen: 'a warm, breathing pad.',
      },
      {
        title: 'Slow at both ends',
        module: 'env',
        why: 'A slow swell, a long fade, and reverb.',
        set: {
          'adsr.a': 8,
          'adsr.d': 6,
          'adsr.s': 10,
          'adsr.r': 8,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 6,
          'rev.right': 6,
        },
        listen: 'a wide, calm, breathing fifth.',
      },
    ],
    context: {
      'vco3.fmVco2': 'In this sound: how much the fifth wavers.',
      'vcf.vco2cv': 'In this sound: how deep the breath is.',
    },
    tweaks: [
      {
        id: 'vco2.freq',
        try: 'Lower to 2.5',
        hear: 'A slower, longer breath.',
      },
    ],
  },
  {
    id: 'b2600-tibetan-bells-ring',
    name: 'Ring-Modulated Temple Bells',
    ref: 'Deep, slowly fading bells whose overtones drift against the note, like Tibetan bells in a quiet room',
    artist: 'Tibetan bells',
    tags: ['keys', 'ambient', 'bell', 'calm', '70s'],
    level: 2,
    blurb:
      'Deep, shimmering bells that ring and fade slowly, each with overtones that drift against the note.',
    how: 'The ring modulator multiplies VCO 1’s sawtooth and VCO 2’s sine. Tuned well apart at an odd ratio, the product is a bell’s inharmonic overtones. Sent straight into the VCA through its own slider, it skips the filter. A long, falling ADSR and plenty of reverb let each strike ring out.',
    bpm: 54,
    riff: [
      [0, 48, 3.9],
      [4, 55, 1.9],
      [6, 53, 1.9],
      [8, 48, 3.9],
      [12, 43, 3.9],
    ],
    steps: [
      {
        title: 'A bell from the ring modulator',
        module: 'osc',
        why: 'Two oscillators at an inharmonic ratio, multiplied.',
        set: {
          'vco1.freq': 4.568,
          'vco2.freq': 5.74,
          'ring.a': 10,
          'ring.b': 10,
          'vca.ring': 8,
          'vcf.vco1': 0,
          'vcf.vco3': 0,
        },
        notes: {
          'vco2.freq': 'just over an octave and a fourth above.',
          'vca.ring': 'straight into the VCA, past the filter.',
        },
        listen: 'a deep, clanging bell tone.',
      },
      {
        title: 'The filter is not in the path',
        module: 'filter',
        why: 'It is set, but nothing reaches it.',
        set: {
          'vcf.freq': 6,
          'vcf.kbd': 5,
        },
        listen: 'no change.',
      },
      {
        title: 'Strike and ring',
        module: 'env',
        why: 'Up at once, then a long fall to nothing.',
        set: {
          'adsr.a': 0,
          'adsr.d': 8,
          'adsr.s': 0,
          'adsr.r': 8,
          'vca.adsr': 10,
          'mix.vca': 8,
        },
        notes: {
          'adsr.r': 'about two and a half seconds.',
        },
        listen: 'each bell struck and slowly dying.',
      },
      {
        title: 'A temple',
        module: 'fx',
        why: 'Plenty of spring reverb.',
        set: {
          'rev.left': 6,
          'rev.right': 6,
        },
        listen: 'deep, shimmering bells in a large room.',
      },
    ],
    context: {
      'vco2.freq': 'In this sound: the bell’s metal. Small moves change its whole character.',
    },
    tweaks: [
      {
        id: 'vco2.freq',
        try: 'Move it to an exact octave above VCO 1',
        hear: 'A sweeter, more tuned bell, like a chime.',
      },
    ],
  },
  {
    id: 'b2600-circles-organ-drone',
    name: 'Slow Organ Drone',
    ref: 'A still, organ-like drone that swells in so slowly you notice it only once it is there',
    artist: 'Drone minimalism',
    tags: ['drone', 'ambient', 'minimal', 'calm', '10s'],
    level: 1,
    blurb:
      'A long, still organ-like drone that swells in so slowly you notice it only once it is there.',
    how: 'A pulse and a sawtooth an octave apart, through a soft filter, with an attack of a couple of seconds and an even longer release. The sound is plain on purpose: held long enough, its overtones become the thing you listen to.',
    bpm: 60,
    riff: [
      [0, 55, 7.9],
      [8, 53, 7.9],
    ],
    steps: [
      {
        title: 'Pulse and sawtooth an octave apart',
        module: 'osc',
        why: 'Two organ ranks.',
        set: {
          'vco1.freq': 4.568,
          'vco1.pw': 30,
          'vcf.vco1': 6,
          'vco3.freq': 5.381,
          'vcf.vco3': 3,
        },
        listen: 'a reedy, organ-like tone.',
      },
      {
        title: 'Soft',
        module: 'filter',
        why: 'A gentle low-pass.',
        set: {
          'vcf.freq': 4.8,
          'vcf.res': 1,
          'vcf.kbd': 5,
          'vcf.adsr': 0,
        },
        listen: 'a soft, warm drone.',
      },
      {
        title: 'So slow',
        module: 'env',
        why: 'Two seconds to swell, four to fade.',
        set: {
          'adsr.a': 8.5,
          'adsr.d': 6,
          'adsr.s': 10,
          'adsr.r': 8.6,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 4,
          'rev.right': 4,
        },
        listen: 'a drone that seems to appear from nowhere.',
      },
    ],
    context: {
      'adsr.a': 'In this sound: how slowly it appears.',
    },
    tweaks: [
      {
        id: 'vco1.pw',
        try: 'Move slowly between 10 and 50',
        hear: 'The reed of the drone changes colour.',
      },
    ],
  },
  {
    id: 'b2600-mother-mallard-gentle-seq',
    name: 'Gentle Triangle Sequence',
    ref: 'Soft triangle tones rippling into each other, a gentle sequence in Mother Mallard’s early-1970s Moog vein',
    artist: 'Mother Mallard’s Portable Masterpiece Co.',
    tags: ['seq', 'ambient', 'gentle', 'soft', '70s'],
    level: 2,
    blurb:
      'A soft, flowing sequence of rounded triangle tones that ripple gently into one another.',
    how: 'VCO 2’s triangle, patched into the filter in place of its pulse, gives a soft, flute-like tone. A short pluck and a long release let each note ring under the next, and the reverb blurs them into a flowing ripple.',
    bpm: 96,
    riff: [
      [0, 64, 0.45],
      [0.5, 67, 0.45],
      [1, 71, 0.45],
      [1.5, 74, 0.45],
      [2, 71, 0.45],
      [2.5, 67, 0.45],
      [3, 64, 0.45],
      [3.5, 62, 0.45],
      [4, 60, 0.45],
      [4.5, 64, 0.45],
      [5, 67, 0.45],
      [5.5, 71, 0.45],
      [6, 67, 0.45],
      [6.5, 64, 0.45],
      [7, 62, 0.45],
      [7.5, 59, 0.45],
    ],
    steps: [
      {
        title: 'A triangle',
        module: 'patch',
        why: 'VCO 2’s triangle into the filter, in place of its pulse. Cable VCO 2 TRI → VCF AUDIO (VCO 2).',
        set: {
          'vco2.freq': 4.568,
          'vcf.vco2': 9,
          'vcf.vco1': 0,
          'vcf.vco3': 0,
        },
        cables: [['j.vco2tri', 'j.vcfVco2']],
        listen: 'a soft, flute-like tone.',
      },
      {
        title: 'Gentle',
        module: 'filter',
        why: 'Open, just smoothing.',
        set: {
          'vcf.freq': 6,
          'vcf.res': 0,
          'vcf.kbd': 5,
          'vcf.adsr': 1,
        },
        listen: 'a gentle tone.',
      },
      {
        title: 'Ripple',
        module: 'env',
        why: 'A soft pluck and a long release.',
        set: {
          'adsr.a': 2,
          'adsr.d': 6,
          'adsr.s': 3,
          'adsr.r': 7,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 4.5,
          'rev.right': 4.5,
        },
        listen: 'a soft, flowing ripple.',
      },
    ],
    context: {
      'adsr.r': 'In this sound: how much each note rings into the next.',
    },
    tweaks: [
      {
        id: 'rev.left',
        try: 'Raise to 8',
        hear: 'A wash in which the notes dissolve.',
      },
    ],
  },
  {
    id: 'b2600-vapor-drawings-lagged-follower',
    name: 'Smoothed Self-Swell',
    ref: 'A soft lead whose brightness follows its own loudness, blooming like breath on Mark Isham’s Vapor Drawings',
    artist: 'Mark Isham',
    tags: ['pad', 'ambient', 'jazz', 'soft', '80s'],
    level: 3,
    blurb:
      'A soft lead whose brightness follows its own loudness, smoothed so it blooms slowly like breath.',
    how: 'The envelope follower turns loudness into a voltage, and the lag processor’s input is pre-wired from it. Feed the VCA’s output into the PREAMP INPUT and take LAG OUT to the filter’s ADSR control jack: the filter now opens as the sound gets louder, but slowly, as the lag smooths the follower. Each note blooms a moment after it sounds.',
    bpm: 68,
    riff: [
      [0, 67, 2.9],
      [3, 72, 0.9],
      [4, 71, 2.9],
      [7, 67, 0.9],
      [8, 69, 3.9],
      [12, 64, 3.9],
    ],
    steps: [
      {
        title: 'A soft pulse and sawtooth',
        module: 'osc',
        why: 'Two VCOs, a hair apart.',
        set: {
          'vco1.freq': 4.568,
          'vco1.pw': 45,
          'vcf.vco1': 5,
          'vco3.freq': 4.568,
          'vco3.fine': 0.1,
          'vcf.vco3': 5,
        },
        listen: 'a soft, slightly moving tone.',
      },
      {
        title: 'A dark filter',
        module: 'filter',
        why: 'Fairly low, waiting to be opened further.',
        set: {
          'vcf.freq': 5,
          'vcf.res': 3,
          'vcf.kbd': 5,
          'vcf.adsr': 5,
        },
        notes: {
          'vcf.adsr': 'once its jack is patched, how far the follower opens it.',
        },
        listen: 'a soft, rounded tone.',
      },
      {
        title: 'Soft swells',
        module: 'env',
        why: 'The ADSR shapes only the loudness.',
        set: {
          'adsr.a': 6,
          'adsr.d': 6,
          'adsr.s': 9,
          'adsr.r': 7,
          'vca.adsr': 10,
          'mix.vca': 8,
        },
        listen: 'soft swells.',
      },
      {
        title: 'The sound opens itself, slowly',
        module: 'patch',
        why: 'The VCA into the preamp; the lag, which hears the follower, into the filter. Cable VCA OUTPUT → PREAMP INPUT. Cable LAG OUT → VCF CONTROL (ADSR): replaces the ADSR at the VCF CONTROL ADSR slider.',
        set: {
          'pre.range': 'x10',
          'pre.gain': 6,
          'envf.sens': 7,
          'vp.lag': 8,
          'rev.left': 4,
          'rev.right': 4,
        },
        notes: {
          'vp.lag': 'how slowly the brightness follows.',
        },
        cables: [
          ['j.vcaOut', 'j.preIn'],
          ['j.lagOut', 'j.vcfAdsr'],
        ],
        listen: 'each note blooming open a moment after it swells.',
      },
    ],
    context: {
      'vp.lag': 'In this sound: how slowly the bloom follows the loudness.',
      'envf.sens': 'In this sound: how bright the bloom gets.',
    },
    tweaks: [
      {
        id: 'vp.lag',
        try: 'Lower to 3',
        hear: 'The bloom follows at once, more like a wah.',
      },
      {
        id: 'vcf.res',
        try: 'Raise to 6',
        hear: 'The bloom sings as it opens.',
      },
    ],
  },
  {
    id: 'b2600-clouds-duo-thirds',
    name: 'Soft Duophonic Thirds',
    ref: 'Two soft triangle voices drifting together in thirds, gentle as 1980s Italian ambient',
    artist: '1980s Italian ambient',
    tags: ['keys', 'ambient', 'gentle', 'soft', '80s'],
    level: 3,
    blurb: 'Two soft triangle voices moving together in thirds, gentle as drifting cloud.',
    how: 'In DUO mode the 2600 plays two held keys: the lower through the keyboard CV, the higher at UPPER VOICE. VCO 3 plays the lower note and VCO 2, patched from UPPER VOICE, the higher. Both are swapped to their triangle outputs, so the pair is soft and round.',
    bpm: 66,
    riff: [
      [0, 64, 3.6],
      [0, 67, 3.6],
      [4, 62, 3.6],
      [4, 65, 3.6],
      [8, 60, 3.6],
      [8, 64, 3.6],
      [12, 59, 3.6],
      [12, 62, 3.6],
    ],
    steps: [
      {
        title: 'Two triangles',
        module: 'patch',
        why: 'Both VCOs’ triangles into the filter, in place of the saw and pulse. Cable VCO 3 TRI → VCF AUDIO (VCO 3). Cable VCO 2 TRI → VCF AUDIO (VCO 2).',
        set: {
          'vco3.freq': 4.568,
          'vcf.vco3': 7,
          'vco2.freq': 4.568,
          'vcf.vco2': 7,
          'vcf.vco1': 0,
        },
        cables: [
          ['j.vco3tri', 'j.vcfVco3'],
          ['j.vco2tri', 'j.vcfVco2'],
        ],
        listen: 'a soft, round tone.',
      },
      {
        title: 'Two voices',
        module: 'patch',
        why: 'DUO, and the upper key to VCO 2. Cable UPPER VOICE → VCO 2 KYBD CV.',
        set: {
          'kbd.voice': 'duo',
        },
        cables: [['j.upper', 'j.vco2Kbd']],
        listen: 'two keys, two soft notes.',
      },
      {
        title: 'Gentle',
        module: 'filter',
        why: 'Open, smoothing only.',
        set: {
          'vcf.freq': 6,
          'vcf.res': 0,
          'vcf.kbd': 5,
          'vcf.adsr': 0,
        },
        listen: 'a gentle pair.',
      },
      {
        title: 'Drifting',
        module: 'env',
        why: 'A soft swell, a long release, reverb.',
        set: {
          'adsr.a': 6.5,
          'adsr.d': 6,
          'adsr.s': 9,
          'adsr.r': 7.5,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 5,
          'rev.right': 5,
        },
        listen: 'soft thirds drifting by.',
      },
    ],
    context: {
      'kbd.voice': 'In this sound: DUO, so each pair of keys sounds as a pair.',
    },
    tweaks: [
      {
        id: 'kbd.voice',
        try: 'Switch to MONO',
        hear: 'Only the lower note of each third.',
      },
    ],
  },
  {
    id: 'b2600-wild-sanctuary-crickets',
    name: 'Evening Crickets',
    ref: 'A field of high crickets on a warm evening, each chirp at a slightly different pitch',
    artist: 'Nature soundscapes',
    tags: ['fx', 'nature', 'ambient', 'calm', '70s'],
    level: 3,
    blurb:
      'A field of high, chirping crickets, each chirp a slightly different pitch, on a warm evening.',
    how: 'ENVELOPE ROUTING on S/H CLOCK fires the envelopes from the sample-and-hold clock, over and over, keys or no keys. At about twelve ticks a second with a very short ADSR, a high pulse becomes a chirp. The sample-and-hold is also pre-wired to VCO 1’s pitch, so each chirp lands on a slightly different note.',
    bpm: 60,
    riff: [
      [0, 72, 7.9],
      [8, 72, 7.9],
    ],
    steps: [
      {
        title: 'A high pulse',
        module: 'osc',
        why: 'VCO 1 two octaves up.',
        set: {
          'vco1.freq': 6.194,
          'vco1.pw': 20,
          'vcf.vco1': 7,
          'vcf.vco3': 0,
        },
        listen: 'a high, thin whistle.',
      },
      {
        title: 'Bright',
        module: 'filter',
        why: 'Open.',
        set: {
          'vcf.freq': 8,
          'vcf.res': 2,
          'vcf.kbd': 5,
          'vcf.adsr': 0,
        },
        listen: 'a bright, piercing tone.',
      },
      {
        title: 'Chirps from the clock',
        module: 'env',
        why: 'The sample-and-hold clock fires the envelopes; each firing is short.',
        set: {
          'env.src': 'sh',
          'sh.rate': 8,
          'adsr.a': 0,
          'adsr.d': 2.5,
          'adsr.s': 0,
          'adsr.r': 1,
          'vca.adsr': 10,
          'mix.vca': 7,
        },
        notes: {
          'sh.rate': 'about twelve chirps a second.',
        },
        listen: 'a fast, chirping trill.',
      },
      {
        title: 'Each chirp a little different',
        module: 'mod',
        why: 'The sample-and-hold nudges VCO 1’s pitch on each tick.',
        set: {
          'vco1.fmSh': 1.5,
          'sh.level': 8,
          'rev.left': 4,
          'rev.right': 4,
        },
        notes: {
          'vco1.fmSh': 'half a semitone or so.',
        },
        listen: 'a field of crickets on a warm evening.',
      },
    ],
    context: {
      'env.src': 'In this sound: the clock, not the keys, fires each chirp.',
      'sh.rate': 'In this sound: how fast the crickets chirp.',
    },
    tweaks: [
      {
        id: 'sh.rate',
        try: 'Lower to 6',
        hear: 'Slower chirps, like a lone cricket.',
      },
      {
        id: 'vco1.fmSh',
        try: 'Raise to 4',
        hear: 'Wildly different pitches: a dawn chorus of birds.',
      },
    ],
  },
  {
    id: 'b2600-world-of-echo-cello',
    name: 'Bowed Cello with Late Vibrato',
    ref: 'A warm bowed cello whose vibrato arrives only once each note has settled',
    artist: 'Solo cello',
    tags: ['strings', 'cello', 'gentle', 'soft', '80s'],
    level: 3,
    blurb: 'A warm, bowed cello tone with a vibrato that arrives once each note has settled.',
    how: 'A sawtooth and a pulse a little apart, with an attack of a quarter of a second, give a bowed string. The delayed vibrato from the LFO goes into a mult, so one cable from it can reach both VCO 1 and VCO 3. Each has its own FM slider, scaled differently, so the two are set to give the same width.',
    bpm: 60,
    riff: [
      [0, 55, 2.9],
      [3, 57, 0.9],
      [4, 59, 1.9],
      [6, 55, 1.9],
      [8, 52, 3.9],
      [12, 50, 3.9],
    ],
    steps: [
      {
        title: 'A bowed tone',
        module: 'osc',
        why: 'VCO 3’s sawtooth and VCO 1’s pulse.',
        set: {
          'vco3.freq': 4.568,
          'vcf.vco3': 6,
          'vco1.freq': 4.568,
          'vco1.fine': 0.08,
          'vco1.pw': 30,
          'vcf.vco1': 4,
        },
        listen: 'a rich, buzzing tone.',
      },
      {
        title: 'Warm',
        module: 'filter',
        why: 'The filter takes the rasp off.',
        set: {
          'vcf.freq': 4.6,
          'vcf.res': 2,
          'vcf.kbd': 6,
          'vcf.adsr': 2,
        },
        listen: 'a warm, woody string.',
      },
      {
        title: 'Bowed',
        module: 'env',
        why: 'A quarter-second attack, held, a gentle release.',
        set: {
          'adsr.a': 6,
          'adsr.d': 6,
          'adsr.s': 9,
          'adsr.r': 6,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 3.5,
          'rev.right': 3.5,
        },
        listen: 'notes bowed in, not struck.',
      },
      {
        title: 'A late vibrato on both',
        module: 'patch',
        why: 'The delayed sine into a mult, and from the mult to both VCOs. Cable LFO SINE DELAYED → MULT 1 (in). Cable MULT 3 (out) → VCO 1 FM (LFO): replaces the plain LFO at the VCO 1 FM LFO slider. Cable MULT 4 (out) → VCO 3 FM (VCO 2): replaces VCO 2’s sine at the VCO 3 FM VCO 2 slider.',
        set: {
          'vco1.fmLfo': 2.5,
          'vco3.fmVco2': 1.45,
          'lfo.speed': 5.3,
          'lfo.vibDelay': 2.5,
          'lfo.vibDepth': 8,
        },
        notes: {
          'vco3.fmVco2': 'the same width as VCO 1’s: this slider goes three times as far.',
        },
        cables: [
          ['j.lfoDelayed', 'j.mult1'],
          ['j.mult3', 'j.vco1Lfo'],
          ['j.mult4', 'j.vco3Vco2'],
        ],
        listen: 'long notes starting to sing after a moment.',
      },
    ],
    context: {
      'lfo.vibDelay': 'In this sound: how long the bow is held straight.',
      'adsr.a': 'In this sound: the bow catching the string.',
    },
    tweaks: [
      {
        id: 'lfo.vibDelay',
        try: 'Lower to 0',
        hear: 'Vibrato from the start of each note, more like a violin.',
      },
      {
        id: 'adsr.a',
        try: 'Lower to 3',
        hear: 'A plucked start: pizzicato.',
      },
    ],
  },
  {
    id: 'b2600-marble-index-harmonium',
    name: 'Wheezing Harmonium',
    ref: 'A cold, wheezing harmonium with air in the reeds, for a slow and solemn line',
    artist: 'Dark folk',
    tags: ['keys', 'harmonium', 'dark', 'drone', '60s'],
    level: 2,
    blurb: 'A cold, reedy harmonium tone with a breath of air in it, playing a slow, solemn line.',
    how: 'Two narrow pulses an octave apart make the reedy tone of a pump organ, and a little noise through the filter is the wheeze of its bellows. A slow attack lets each note breathe in.',
    bpm: 60,
    riff: [
      [0, 62, 1.9],
      [2, 65, 1.9],
      [4, 64, 0.9],
      [5, 62, 0.9],
      [6, 60, 1.9],
      [8, 62, 3.9],
    ],
    steps: [
      {
        title: 'Reeds',
        module: 'osc',
        why: 'Two narrow pulses an octave apart.',
        set: {
          'vco1.freq': 4.568,
          'vco1.pw': 20,
          'vcf.vco1': 6,
          'vco2.freq': 3.755,
          'vco2.pw': 30,
          'vcf.vco2': 5,
          'vcf.vco3': 0,
        },
        listen: 'a reedy, nasal pair.',
      },
      {
        title: 'Bellows',
        module: 'mixer',
        why: 'A breath of noise into the filter.',
        set: {
          'vcf.noise': 1.5,
          'noise.color': 5,
          'noise.level': 10,
        },
        listen: 'a faint wheeze under the reeds.',
      },
      {
        title: 'Soft',
        module: 'filter',
        why: 'A gentle low-pass.',
        set: {
          'vcf.freq': 5.2,
          'vcf.res': 0,
          'vcf.kbd': 5,
          'vcf.adsr': 1,
        },
        listen: 'a soft, reedy tone.',
      },
      {
        title: 'Breathing in',
        module: 'env',
        why: 'A slow attack, as the bellows fill.',
        set: {
          'adsr.a': 6.5,
          'adsr.d': 6,
          'adsr.s': 10,
          'adsr.r': 6,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 3,
          'rev.right': 3,
        },
        listen: 'a cold, solemn harmonium.',
      },
    ],
    context: {
      'vcf.noise': 'In this sound: the wheeze of the bellows.',
    },
    tweaks: [
      {
        id: 'vcf.noise',
        try: 'Raise to 4',
        hear: 'A wheezier, older instrument.',
      },
    ],
  },
  {
    id: 'b2600-brahms-lullaby-music-box',
    name: 'Lullaby Bells',
    ref: 'Johannes Brahms — "Wiegenlied" (Lullaby), Op. 49 No. 4 (1868)',
    artist: 'Johannes Brahms',
    tags: ['keys', 'classical', 'gentle', 'soft', 'calm'],
    level: 2,
    blurb: 'The first phrase of Brahms’s lullaby on soft, ringing bell tones.',
    how: 'The riff is the notes of the lullaby’s first phrase, from Brahms’s score, which is in the public domain, in a simplified rhythm that starts on the beat rather than on the opening pickup. VCO 2’s sine and VCO 3’s triangle an octave above it, both patched into the filter, make a soft, bell-like tone. Each note is struck and left to ring.',
    bpm: 84,
    riff: [
      [0, 64, 0.45],
      [0.5, 64, 0.45],
      [1, 67, 1.4],
      [2.5, 64, 0.45],
      [3, 64, 0.9],
      [4, 67, 1.9],
      [6, 64, 0.45],
      [6.5, 67, 0.45],
      [7, 72, 0.9],
      [8, 71, 1.4],
      [9.5, 69, 0.45],
      [10, 69, 0.9],
      [11, 67, 3.9],
    ],
    steps: [
      {
        title: 'A sine and a triangle',
        module: 'patch',
        why: 'VCO 2’s sine and VCO 3’s triangle, an octave up, into the filter. Cable VCO 2 SINE → VCF AUDIO (VCO 2). Cable VCO 3 TRI → VCF AUDIO (VCO 3).',
        set: {
          'vco2.freq': 4.568,
          'vcf.vco2': 8,
          'vco3.freq': 5.381,
          'vcf.vco3': 3,
          'vcf.vco1': 0,
        },
        cables: [
          ['j.vco2sine', 'j.vcfVco2'],
          ['j.vco3tri', 'j.vcfVco3'],
        ],
        listen: 'a soft, pure tone with a glint above.',
      },
      {
        title: 'Open',
        module: 'filter',
        why: 'Nothing to take away.',
        set: {
          'vcf.freq': 7,
          'vcf.res': 0,
          'vcf.kbd': 5,
          'vcf.adsr': 0,
        },
        listen: 'no change.',
      },
      {
        title: 'Struck and ringing',
        module: 'env',
        why: 'Up at once, a long fall, a long tail.',
        set: {
          'adsr.a': 0.5,
          'adsr.d': 7,
          'adsr.s': 2,
          'adsr.r': 7,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 4,
          'rev.right': 4,
        },
        listen: 'a gentle lullaby on soft bells.',
      },
    ],
    context: {
      'vcf.vco3': 'In this sound: the glint on top.',
    },
    tweaks: [
      {
        id: 'vcf.vco3',
        try: 'Raise to 6',
        hear: 'A brighter, music-box tone.',
      },
    ],
  },
  {
    id: 'b2600-fur-elise-music-box',
    name: 'Für Elise Music Box',
    ref: 'Ludwig van Beethoven — "Für Elise" (Bagatelle No. 25 in A minor, c. 1810)',
    artist: 'Ludwig van Beethoven',
    tags: ['keys', 'classical', 'music box', 'gentle'],
    level: 2,
    blurb: 'The opening of “Für Elise” on a tinkling music-box tone.',
    how: 'The riff is the opening phrase from Beethoven’s score, which is in the public domain, with its first two notes on the beat. A music box’s comb rings with a pure tone and a bright tinkle. VCO 2’s sine, patched into the filter in place of its pulse, is the tone; VCO 1’s thin pulse two octaves up, kept quiet, is the tinkle. Each note is struck and left to fade.',
    bpm: 140,
    riff: [
      [0, 76, 0.45],
      [0.5, 75, 0.45],
      [1, 76, 0.45],
      [1.5, 75, 0.45],
      [2, 76, 0.45],
      [2.5, 71, 0.45],
      [3, 74, 0.45],
      [3.5, 72, 0.45],
      [4, 69, 0.9],
      [5, 60, 0.45],
      [5.5, 64, 0.45],
      [6, 69, 0.45],
      [6.5, 71, 0.9],
      [7.5, 64, 0.45],
      [8, 68, 0.45],
      [8.5, 71, 0.45],
      [9, 72, 2.9],
    ],
    steps: [
      {
        title: 'A sine and a tinkle',
        module: 'patch',
        why: 'VCO 2’s sine into the filter, and VCO 1’s narrow pulse two octaves up. Cable VCO 2 SINE → VCF AUDIO (VCO 2).',
        set: {
          'vco2.freq': 4.568,
          'vcf.vco2': 8,
          'vco1.freq': 6.194,
          'vco1.pw': 10,
          'vcf.vco1': 2,
          'vcf.vco3': 0,
        },
        cables: [['j.vco2sine', 'j.vcfVco2']],
        listen: 'a pure tone with a faint glassy glint.',
      },
      {
        title: 'Open',
        module: 'filter',
        why: 'Nothing to take away.',
        set: {
          'vcf.freq': 8,
          'vcf.res': 0,
          'vcf.kbd': 5,
          'vcf.adsr': 0,
        },
        listen: 'no change.',
      },
      {
        title: 'Plucked tines',
        module: 'env',
        why: 'Up at once, a fall to nothing.',
        set: {
          'adsr.a': 0,
          'adsr.d': 6,
          'adsr.s': 0,
          'adsr.r': 6,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 3,
          'rev.right': 3,
        },
        listen: 'a little music box playing Beethoven.',
      },
    ],
    context: {
      'vcf.vco1': 'In this sound: the tinkle of the comb.',
    },
    tweaks: [
      {
        id: 'adsr.d',
        try: 'Raise to 7.5',
        hear: 'Longer, ringing tines, more like a celesta.',
      },
    ],
  },
  {
    id: 'b2600-pachelbel-ground-bass',
    name: 'Canon Ground Bass',
    ref: 'Johann Pachelbel — Canon in D (c. 1680–1706)',
    artist: 'Johann Pachelbel',
    tags: ['strings', 'baroque', 'classical', 'bass'],
    level: 1,
    blurb: 'The eight-note ground bass of Pachelbel’s Canon, bowed on a warm, cello-like tone.',
    how: 'The riff is the ground bass from Pachelbel’s score, which is in the public domain: eight notes that repeat under the whole piece. A sawtooth and a pulse give a bowed string, with an attack of a tenth of a second so each note is drawn rather than struck.',
    bpm: 60,
    riff: [
      [0, 50, 0.9],
      [1, 45, 0.9],
      [2, 47, 0.9],
      [3, 42, 0.9],
      [4, 43, 0.9],
      [5, 38, 0.9],
      [6, 43, 0.9],
      [7, 45, 0.9],
    ],
    steps: [
      {
        title: 'A bowed string',
        module: 'osc',
        why: 'VCO 3’s sawtooth with VCO 1’s pulse, a hair apart.',
        set: {
          'vco3.freq': 4.568,
          'vcf.vco3': 6,
          'vco1.freq': 4.568,
          'vco1.fine': 0.08,
          'vco1.pw': 35,
          'vcf.vco1': 4,
        },
        listen: 'a rich, buzzing tone.',
      },
      {
        title: 'Warm',
        module: 'filter',
        why: 'The filter takes the rasp off.',
        set: {
          'vcf.freq': 4.4,
          'vcf.res': 1.5,
          'vcf.kbd': 5,
          'vcf.adsr': 2,
        },
        listen: 'a warm, woody string.',
      },
      {
        title: 'Drawn, not struck',
        module: 'env',
        why: 'A tenth of a second to speak.',
        set: {
          'adsr.a': 5,
          'adsr.d': 6,
          'adsr.s': 9,
          'adsr.r': 5.5,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 3,
          'rev.right': 3,
        },
        listen: 'the ground bass bowed slowly.',
      },
    ],
    context: {
      'adsr.a': 'In this sound: the bow catching the string.',
    },
    tweaks: [
      {
        id: 'adsr.a',
        try: 'Lower to 0',
        hear: 'A plucked continuo bass, like a theorbo.',
      },
    ],
  },
  {
    id: 'b2600-dawn-chorus-birds',
    name: 'Synthetic Dawn Chorus',
    ref: 'High, falling chirps that each start on a different note, a flock of birds greeting the sunrise',
    artist: 'Dawn chorus',
    tags: ['fx', 'nature', 'birds', 'calm'],
    level: 3,
    blurb:
      'A flock of high, falling chirps, each starting on a different note, like birds at sunrise.',
    how: 'ENVELOPE ROUTING on S/H CLOCK fires the envelopes from the sample-and-hold clock. The ADSR, pre-wired to VCO 1’s pitch through its FM slider, makes each chirp fall as it decays. The sample-and-hold, pre-wired to the same pitch, moves each chirp to a new random starting note.',
    bpm: 60,
    riff: [
      [0, 72, 7.9],
      [8, 72, 7.9],
    ],
    steps: [
      {
        title: 'A high pulse',
        module: 'osc',
        why: 'VCO 1, two octaves up.',
        set: {
          'vco1.freq': 6.194,
          'vco1.pw': 40,
          'vcf.vco1': 9,
          'vcf.vco3': 0,
        },
        listen: 'a high whistle.',
      },
      {
        title: 'Soft',
        module: 'filter',
        why: 'Rounded a little.',
        set: {
          'vcf.freq': 7.5,
          'vcf.res': 0,
          'vcf.kbd': 5,
          'vcf.adsr': 0,
        },
        listen: 'a soft, high tone.',
      },
      {
        title: 'Chirps from the clock',
        module: 'env',
        why: 'Short envelopes, fired by the clock.',
        set: {
          'env.src': 'sh',
          'sh.rate': 6,
          'adsr.a': 0,
          'adsr.d': 3.5,
          'adsr.s': 0,
          'adsr.r': 2,
          'vca.adsr': 10,
          'mix.vca': 10,
        },
        notes: {
          'sh.rate': 'about four chirps a second.',
        },
        listen: 'a steady run of whistles.',
      },
      {
        title: 'Falling, and each from a new note',
        module: 'mod',
        why: 'The ADSR bends each chirp; the sample-and-hold picks where it starts.',
        set: {
          'vco1.fmAdsr': 4,
          'vco1.fmSh': 5,
          'sh.level': 8,
          'rev.left': 4,
          'rev.right': 4,
        },
        notes: {
          'vco1.fmAdsr': 'each chirp falls about seven semitones.',
          'vco1.fmSh': 'a random start, up to six semitones away.',
        },
        listen: 'a chattering, falling flock of chirps.',
      },
    ],
    context: {
      'vco1.fmAdsr': 'In this sound: how far each chirp falls.',
      'vco1.fmSh': 'In this sound: how different the birds are.',
    },
    tweaks: [
      {
        id: 'adsr.d',
        try: 'Raise to 5',
        hear: 'Slower, swooping calls, like a gull.',
      },
      {
        id: 'sh.rate',
        try: 'Raise to 8',
        hear: 'A frantic, crowded chorus.',
      },
    ],
  },
  {
    id: 'b2600-in-the-bush-syndrum-tom',
    name: 'Disco Syndrum Tom',
    ref: 'The booming, falling Syndrum tom of a late-1970s disco fill, as heard on Musique’s "In the Bush"',
    artist: 'Musique',
    tags: ['perc', 'disco', 'drums', '70s'],
    level: 2,
    blurb: 'A booming electronic tom that drops in pitch, the “pew” of a late-70s disco fill.',
    how: 'The ADSR is pre-wired to VCO 3’s pitch through its FM slider. Turned up, each hit starts high and falls as the ADSR decays to nothing, the pitch drop of an electronic drum. A touch of noise adds the stick.',
    bpm: 120,
    riff: [
      [0, 48, 0.2],
      [2, 48, 0.2],
      [2.5, 45, 0.2],
      [3, 43, 0.2],
      [3.5, 40, 0.2],
    ],
    steps: [
      {
        title: 'A sawtooth that drops',
        module: 'osc',
        why: 'VCO 3’s sawtooth, bent down by the ADSR.',
        set: {
          'vco3.freq': 4.568,
          'vcf.vco3': 8,
          'vcf.vco1': 0,
          'vco3.fmAdsr': 5,
        },
        notes: {
          'vco3.fmAdsr': 'about an octave of drop.',
        },
        listen: 'a falling, buzzing tone.',
      },
      {
        title: 'A stick',
        module: 'mixer',
        why: 'A little white noise.',
        set: {
          'vcf.noise': 2,
          'noise.color': 10,
          'noise.level': 10,
        },
        listen: 'a crisp edge on each hit.',
      },
      {
        title: 'Round off the top',
        module: 'filter',
        why: 'A drum is mostly body.',
        set: {
          'vcf.freq': 4.6,
          'vcf.res': 3,
          'vcf.kbd': 5,
          'vcf.adsr': 3,
        },
        listen: 'a round, booming tone.',
      },
      {
        title: 'A hit',
        module: 'env',
        why: 'Instant, falling to nothing over a third of a second.',
        set: {
          'adsr.a': 0,
          'adsr.d': 5.5,
          'adsr.s': 0,
          'adsr.r': 5,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 2.5,
          'rev.right': 2.5,
        },
        listen: 'a disco tom: “pew, pew”.',
      },
    ],
    context: {
      'vco3.fmAdsr': 'In this sound: how far each hit drops.',
    },
    tweaks: [
      {
        id: 'vco3.fmAdsr',
        try: 'Raise to 7',
        hear: 'A laser-like, wide drop.',
      },
    ],
  },
  {
    id: 'b2600-use-me-clavinet',
    name: 'Funky Pulse Clavinet',
    ref: 'A snappy, nasal synth clavinet for a choppy early-1970s soul and funk riff',
    artist: '1970s soul clavinet',
    tags: ['keys', 'funk', 'soul', '70s'],
    level: 1,
    blurb: 'A snappy, nasal clavinet-like tone for a choppy funk riff.',
    how: 'A clavinet is a struck string with a pickup: nasal, percussive and short. A narrow pulse through a resonant filter that the ADSR flicks open and shuts gives the same snap.',
    bpm: 76,
    riff: [
      [0, 52, 0.2],
      [0.25, 52, 0.2],
      [0.75, 55, 0.2],
      [1, 57, 0.2],
      [1.5, 52, 0.2],
      [1.75, 55, 0.2],
      [2, 52, 0.2],
      [2.5, 50, 0.2],
      [2.75, 52, 0.2],
      [3.25, 55, 0.2],
      [3.5, 57, 0.2],
    ],
    steps: [
      {
        title: 'A narrow pulse',
        module: 'osc',
        why: 'Thin and nasal.',
        set: {
          'vco1.freq': 4.568,
          'vco1.pw': 15,
          'vcf.vco1': 8,
          'vcf.vco3': 0,
        },
        listen: 'a thin, reedy tone.',
      },
      {
        title: 'A snap',
        module: 'filter',
        why: 'Resonant, flicked open by the ADSR.',
        set: {
          'vcf.freq': 4.5,
          'vcf.res': 5,
          'vcf.kbd': 6,
          'vcf.adsr': 5,
        },
        listen: 'a snapping, nasal pluck.',
      },
      {
        title: 'Short',
        module: 'env',
        why: 'A very short decay, nothing held.',
        set: {
          'adsr.a': 0,
          'adsr.d': 3.6,
          'adsr.s': 0,
          'adsr.r': 2,
          'vca.adsr': 10,
          'mix.vca': 8,
        },
        listen: 'a choppy funk clav.',
      },
    ],
    context: {
      'vcf.res': 'In this sound: the quack in the snap.',
    },
    tweaks: [
      {
        id: 'adsr.d',
        try: 'Raise to 4.5',
        hear: 'A longer pluck, more like a harpsichord.',
      },
    ],
  },
  {
    id: 'b2600-taboo-exotica-marimba',
    name: 'Exotica Marimba',
    ref: 'A warm, woody marimba playing a lazy tropical line from 1950s exotica',
    artist: 'Exotica',
    tags: ['keys', 'exotica', 'mallets', '50s'],
    level: 2,
    blurb: 'A warm, woody marimba playing a lazy tropical line.',
    how: 'A marimba bar rings with its note and a bright overtone about two octaves up. VCO 3’s triangle, patched into the filter, is the note; VCO 2’s sine two octaves above, kept quiet, is the overtone. A short, falling envelope with a little reverb makes it woody.',
    bpm: 92,
    riff: [
      [0, 62, 0.4],
      [0.5, 65, 0.4],
      [1, 69, 0.9],
      [2, 67, 0.4],
      [2.5, 65, 0.4],
      [3, 62, 0.9],
      [4, 60, 0.4],
      [4.5, 62, 0.4],
      [5, 65, 0.4],
      [5.5, 67, 0.4],
      [6, 65, 1.9],
    ],
    steps: [
      {
        title: 'A note and its overtone',
        module: 'patch',
        why: 'VCO 3’s triangle and VCO 2’s sine into the filter. Cable VCO 3 TRI → VCF AUDIO (VCO 3). Cable VCO 2 SINE → VCF AUDIO (VCO 2).',
        set: {
          'vco3.freq': 4.568,
          'vcf.vco3': 8,
          'vco2.freq': 6.194,
          'vcf.vco2': 2,
          'vcf.vco1': 0,
        },
        notes: {
          'vco2.freq': 'two octaves up.',
        },
        cables: [
          ['j.vco3tri', 'j.vcfVco3'],
          ['j.vco2sine', 'j.vcfVco2'],
        ],
        listen: 'a soft tone with a ring above it.',
      },
      {
        title: 'Open',
        module: 'filter',
        why: 'Nothing to take away.',
        set: {
          'vcf.freq': 7,
          'vcf.res': 0,
          'vcf.kbd': 5,
          'vcf.adsr': 0,
        },
        listen: 'no change.',
      },
      {
        title: 'Struck wood',
        module: 'env',
        why: 'A short fall to nothing.',
        set: {
          'adsr.a': 0,
          'adsr.d': 5.2,
          'adsr.s': 0,
          'adsr.r': 4.5,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 3,
          'rev.right': 3,
        },
        listen: 'a warm, woody marimba.',
      },
    ],
    context: {
      'vcf.vco2': 'In this sound: the bar’s bright overtone.',
    },
    tweaks: [
      {
        id: 'adsr.d',
        try: 'Raise to 7',
        hear: 'A long ring: a vibraphone instead.',
      },
    ],
  },
  {
    id: 'b2600-haru-no-umi-koto',
    name: 'Settling Koto Pluck',
    ref: 'A bright koto pluck that starts a touch sharp and settles onto a pentatonic note',
    artist: 'Japanese koto',
    tags: ['pluck', 'japanese', 'world', 'gentle'],
    level: 2,
    blurb:
      'A bright, plucked koto tone that starts a little sharp and settles onto its note, in a pentatonic line.',
    how: 'A koto string is plucked hard, so it sounds a fraction sharp before settling. The ADSR is pre-wired to VCO 1’s pitch: a little of it starts each note sharp and lets it fall to pitch as the envelope decays. A narrow pulse and a quick pluck give the bright twang.',
    bpm: 84,
    riff: [
      [0, 64, 0.9],
      [1, 65, 0.4],
      [1.5, 69, 0.4],
      [2, 71, 0.9],
      [3, 72, 0.9],
      [4, 71, 0.4],
      [4.5, 69, 0.4],
      [5, 65, 0.9],
      [6, 64, 1.9],
    ],
    steps: [
      {
        title: 'A bright pulse',
        module: 'osc',
        why: 'VCO 1’s narrow pulse.',
        set: {
          'vco1.freq': 4.568,
          'vco1.pw': 20,
          'vcf.vco1': 8,
          'vcf.vco3': 0,
        },
        listen: 'a bright, nasal tone.',
      },
      {
        title: 'A twang',
        module: 'filter',
        why: 'Plucked open by the ADSR.',
        set: {
          'vcf.freq': 5,
          'vcf.res': 3,
          'vcf.kbd': 6,
          'vcf.adsr': 4,
        },
        listen: 'a bright twang.',
      },
      {
        title: 'Plucked',
        module: 'env',
        why: 'A fall to nothing.',
        set: {
          'adsr.a': 0,
          'adsr.d': 5.8,
          'adsr.s': 0,
          'adsr.r': 5,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 2.5,
          'rev.right': 2.5,
        },
        listen: 'a plucked, ringing string.',
      },
      {
        title: 'Settle onto the note',
        module: 'mod',
        why: 'A little ADSR on VCO 1’s pitch.',
        set: {
          'vco1.fmAdsr': 1.5,
        },
        notes: {
          'vco1.fmAdsr': 'about a semitone sharp at the pluck.',
        },
        listen: 'each note starting sharp and settling, like a koto.',
      },
    ],
    context: {
      'vco1.fmAdsr': 'In this sound: how sharp the pluck starts.',
    },
    tweaks: [
      {
        id: 'vco1.fmAdsr',
        try: 'Raise to 3',
        hear: 'A twangy, wide settle, like a shamisen.',
      },
    ],
  },
  {
    id: 'b2600-taqsim-oud',
    name: 'Maqam Oud',
    ref: 'A warm, plucked oud improvising a taqsim through maqam Hijaz and its augmented second',
    artist: 'Arabic oud',
    tags: ['pluck', 'arabic', 'world', 'oud'],
    level: 2,
    blurb: 'A warm, plucked oud tone wandering through maqam Hijaz, with its augmented second.',
    how: 'The oud is a fretless lute, plucked with a quill, warm and round. A sawtooth and a pulse through a resonant filter, plucked by the ADSR, give the tone; a very short portamento lets notes slide a little, as a fretless string does. The line is in maqam Hijaz on D: D, E♭, F♯, G, A, B♭, C.',
    bpm: 84,
    riff: [
      [0, 62, 0.9],
      [1, 63, 0.4],
      [1.5, 66, 0.4],
      [2, 67, 0.9],
      [3, 69, 0.4],
      [3.5, 70, 0.4],
      [4, 69, 0.9],
      [5, 67, 0.4],
      [5.5, 66, 0.4],
      [6, 63, 0.4],
      [6.5, 62, 1.4],
    ],
    steps: [
      {
        title: 'Sawtooth and pulse',
        module: 'osc',
        why: 'Body and bite.',
        set: {
          'vco3.freq': 4.568,
          'vcf.vco3': 6,
          'vco1.freq': 4.568,
          'vco1.pw': 40,
          'vcf.vco1': 4,
        },
        listen: 'a full, buzzy tone.',
      },
      {
        title: 'Warm pluck',
        module: 'filter',
        why: 'Resonant, plucked.',
        set: {
          'vcf.freq': 4.6,
          'vcf.res': 4,
          'vcf.kbd': 6,
          'vcf.adsr': 4,
        },
        listen: 'a warm, round pluck.',
      },
      {
        title: 'A plucked string',
        module: 'env',
        why: 'A medium fall with little held.',
        set: {
          'adsr.a': 0,
          'adsr.d': 6,
          'adsr.s': 1,
          'adsr.r': 5,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 3,
          'rev.right': 3,
        },
        listen: 'a ringing, plucked line.',
      },
      {
        title: 'A fretless slide',
        module: 'glide',
        why: 'A very short portamento.',
        set: {
          'porta.on': true,
          'porta.amount': 1.5,
        },
        listen: 'notes sliding slightly into place.',
      },
    ],
    context: {
      'porta.amount': 'In this sound: the fretless slide. Above 3 it smears.',
    },
    tweaks: [
      {
        id: 'vcf.res',
        try: 'Raise to 6',
        hear: 'A nasal, twangier tone, nearer a saz.',
      },
    ],
  },
  {
    id: 'b2600-red-october-sonar-ping',
    name: 'Submarine Sonar Ping',
    ref: 'A single pure sonar ping ringing out into a cavernous echo, the sound of a submarine thriller',
    artist: 'Submarine films',
    tags: ['fx', 'soundtrack', 'sonar', 'tension'],
    level: 1,
    blurb: 'A single, pure ping that rings out and fades into a cavernous echo.',
    how: 'A sonar ping is a pure tone with a long, echoing tail. VCO 2’s sine, patched into the filter, struck and left to die over four seconds, with the spring reverb high.',
    bpm: 60,
    riff: [
      [0, 72, 3.9],
      [4, 72, 3.9],
    ],
    steps: [
      {
        title: 'A sine',
        module: 'patch',
        why: 'VCO 2’s sine into the filter. Cable VCO 2 SINE → VCF AUDIO (VCO 2).',
        set: {
          'vco2.freq': 4.568,
          'vcf.vco2': 9,
          'vcf.vco1': 0,
          'vcf.vco3': 0,
          'vcf.freq': 8,
          'vcf.res': 0,
          'vcf.kbd': 5,
          'vcf.adsr': 0,
        },
        cables: [['j.vco2sine', 'j.vcfVco2']],
        listen: 'a pure tone.',
      },
      {
        title: 'Ping and fade',
        module: 'env',
        why: 'Up at once, four seconds to fade.',
        set: {
          'adsr.a': 0,
          'adsr.d': 8.6,
          'adsr.s': 0,
          'adsr.r': 8.6,
          'vca.adsr': 10,
          'mix.vca': 8,
        },
        listen: 'a ringing ping.',
      },
      {
        title: 'Deep water',
        module: 'fx',
        why: 'The spring reverb high.',
        set: {
          'rev.left': 8,
          'rev.right': 8,
        },
        listen: 'a ping echoing through the deep.',
      },
    ],
    context: {
      'rev.left': 'In this sound: the size of the ocean.',
    },
    tweaks: [
      {
        id: 'vco2.freq',
        try: 'Raise by an octave',
        hear: 'A higher, more piercing ping.',
      },
    ],
  },
  {
    id: 'b2600-earth-stood-still-theremin',
    name: 'Saucer Theremin',
    ref: 'The wailing, sliding theremin of Bernard Herrmann’s The Day the Earth Stood Still, vibrato swelling in',
    artist: 'Bernard Herrmann',
    tags: ['lead', 'soundtrack', 'sci-fi', '50s'],
    level: 3,
    blurb:
      'A wailing, sliding sine with a vibrato that swells in, the sound of a 1950s flying saucer.',
    how: 'Herrmann scored the film for two theremins, a pure tone the player slides and shakes by hand. VCO 2’s sine, patched into the filter, is the tone; a slow portamento is the slide. The delayed vibrato from the LFO goes to VCO 2’s pitch through its S/H OUT jack, in place of the sample-and-hold, so each note starts still and begins to waver.',
    bpm: 60,
    riff: [
      [0, 67, 1.9],
      [2, 74, 1.9],
      [4, 72, 0.9],
      [5, 70, 0.9],
      [6, 67, 1.9],
    ],
    steps: [
      {
        title: 'A sine',
        module: 'patch',
        why: 'VCO 2’s sine into the filter. Cable VCO 2 SINE → VCF AUDIO (VCO 2).',
        set: {
          'vco2.freq': 4.568,
          'vcf.vco2': 9,
          'vcf.vco1': 0,
          'vcf.vco3': 0,
          'vcf.freq': 7,
          'vcf.res': 0,
          'vcf.kbd': 5,
          'vcf.adsr': 0,
        },
        cables: [['j.vco2sine', 'j.vcfVco2']],
        listen: 'a pure, eerie tone.',
      },
      {
        title: 'Slides',
        module: 'glide',
        why: 'A slow portamento.',
        set: {
          'porta.on': true,
          'porta.amount': 5,
        },
        notes: {
          'porta.amount': 'about three quarters of a second.',
        },
        listen: 'each note sliding slowly from the last.',
      },
      {
        title: 'A vibrato that swells in',
        module: 'patch',
        why: 'The delayed sine to VCO 2’s pitch. Cable LFO SINE DELAYED → VCO 2 FM (S/H OUT): replaces the sample-and-hold at the VCO 2 FM S/H OUT slider.',
        set: {
          'vco2.fmSh': 1.3,
          'lfo.speed': 6,
          'lfo.vibDelay': 3,
          'lfo.vibDepth': 8,
        },
        notes: {
          'vco2.fmSh': 'the width of the vibrato.',
          'lfo.speed': 'about four wobbles a second.',
        },
        cables: [['j.lfoDelayed', 'j.vco2Sh']],
        listen: 'long notes beginning to waver.',
      },
      {
        title: 'Fade in and out',
        module: 'env',
        why: 'A soft start and end.',
        set: {
          'adsr.a': 6,
          'adsr.d': 6,
          'adsr.s': 10,
          'adsr.r': 6.5,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 4,
          'rev.right': 4,
        },
        listen: 'a ghostly, wailing melody.',
      },
    ],
    context: {
      'porta.amount': 'In this sound: the hand moving through the air.',
      'lfo.vibDelay': 'In this sound: how long before the hand starts to shake.',
    },
    tweaks: [
      {
        id: 'porta.amount',
        try: 'Raise to 7',
        hear: 'Slower, more wailing slides.',
      },
    ],
  },
  {
    id: 'b2600-freestyle-noise-snare',
    name: 'Freestyle Snare',
    ref: 'A bright, snappy electronic snare with a tone dropping under the noise, as 1980s Latin freestyle used it',
    artist: 'Latin freestyle',
    tags: ['perc', 'freestyle', 'electro', '80s'],
    level: 2,
    blurb: 'A bright, snappy electronic snare with a tone that drops under the noise.',
    how: 'An electronic snare is noise for the wires and a short tone for the shell. White noise through the filter is the wires; VCO 3’s sawtooth, bent down by the ADSR through its FM slider, is the shell. Both fall to nothing quickly.',
    bpm: 112,
    riff: [
      [0, 55, 0.2],
      [2, 55, 0.2],
      [3.5, 55, 0.2],
    ],
    steps: [
      {
        title: 'Noise and a tone',
        module: 'mixer',
        why: 'White noise and VCO 3’s sawtooth into the filter.',
        set: {
          'vcf.noise': 9,
          'noise.color': 10,
          'noise.level': 10,
          'vco3.freq': 4.568,
          'vcf.vco3': 4,
          'vcf.vco1': 0,
          'vco3.fmAdsr': 3,
        },
        notes: {
          'vco3.fmAdsr': 'the shell’s drop.',
        },
        listen: 'a hiss with a tone in it.',
      },
      {
        title: 'Bright',
        module: 'filter',
        why: 'Fairly open.',
        set: {
          'vcf.freq': 7,
          'vcf.res': 1,
          'vcf.kbd': 5,
          'vcf.adsr': 2,
        },
        listen: 'a bright crack.',
      },
      {
        title: 'Snap',
        module: 'env',
        why: 'Instant, falling fast to nothing.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4.5,
          'adsr.s': 0,
          'adsr.r': 4,
          'vca.adsr': 10,
          'mix.vca': 10,
          'rev.left': 2.5,
          'rev.right': 2.5,
        },
        listen: 'a snappy electronic snare.',
      },
    ],
    context: {
      'vcf.noise': 'In this sound: the snare wires.',
    },
    tweaks: [
      {
        id: 'vcf.vco3',
        try: 'Lower to 0',
        hear: 'Only noise: a clap-like snare.',
      },
    ],
  },
  {
    id: 'b2600-black-ark-noise-crash',
    name: 'Dub Noise Crash',
    ref: 'A crash of noise whose filter falls as it fades, the kind Lee “Scratch” Perry dropped into his Black Ark dubs',
    artist: 'Lee “Scratch” Perry',
    tags: ['fx', 'dub', 'reggae', '70s'],
    level: 2,
    blurb:
      'A crash of noise whose filter falls as it fades, the kind of hit a dub engineer drops into a mix.',
    how: 'Dub engineers threw sudden sounds into their mixes: a crash, a kick of the spring reverb, a burst of noise. White noise through a resonant filter that the ADSR opens and lets fall makes a “pshhh” that darkens as it dies, and the spring reverb gives its tail a ring.',
    bpm: 72,
    riff: [
      [0, 60, 0.2],
      [3, 60, 0.2],
      [3.5, 60, 0.2],
    ],
    steps: [
      {
        title: 'Noise',
        module: 'mixer',
        why: 'White noise into the filter.',
        set: {
          'vcf.noise': 10,
          'noise.color': 10,
          'noise.level': 10,
          'vcf.vco1': 0,
          'vcf.vco3': 0,
        },
        listen: 'a hiss.',
      },
      {
        title: 'A falling filter',
        module: 'filter',
        why: 'Resonant, swept down by the ADSR.',
        set: {
          'vcf.freq': 4.5,
          'vcf.res': 4,
          'vcf.kbd': 5,
          'vcf.adsr': 5,
        },
        listen: 'a hiss with a ringing edge.',
      },
      {
        title: 'A crash',
        module: 'env',
        why: 'Up at once, falling to nothing over half a second or so.',
        set: {
          'adsr.a': 0,
          'adsr.d': 6.5,
          'adsr.s': 0,
          'adsr.r': 6.5,
          'vca.adsr': 10,
          'mix.vca': 10,
          'out.phones': 9,
        },
        listen: 'a “pshhh” that darkens as it dies.',
      },
      {
        title: 'Into the springs',
        module: 'fx',
        why: 'The reverb sliders up.',
        set: {
          'rev.left': 8,
          'rev.right': 8,
        },
        listen: 'a ring on the tail of each crash.',
      },
    ],
    context: {
      'vcf.adsr': 'In this sound: how far the crash falls.',
    },
    tweaks: [
      {
        id: 'adsr.d',
        try: 'Raise to 8',
        hear: 'A long, rolling crash like thunder.',
      },
    ],
  },
  {
    id: 'b2600-king-of-the-beats-boom-bass',
    name: 'Booming Electro Bass',
    ref: 'A tuned-808 boom that thumps and settles under a break, like the electro bass of Mantronix’s "King of the Beats"',
    artist: 'Mantronix',
    tags: ['bass', 'electro', 'hip hop', '80s'],
    level: 2,
    blurb:
      'A booming bass that thumps at the start of each note and settles, like a tuned 808 under a hip-hop break.',
    how: 'VCO 2’s sine, patched into the filter, gives the boom. The ADSR, pre-wired to VCO 2’s pitch, starts each note a few semitones high and lets it fall as it decays, which gives the thump. A little of VCO 3’s sawtooth keeps it audible on small speakers.',
    bpm: 100,
    riff: [
      [0, 36, 0.9],
      [1.5, 36, 0.4],
      [2, 39, 0.9],
      [3, 34, 0.4],
      [3.5, 36, 0.4],
    ],
    steps: [
      {
        title: 'A sine, and a little sawtooth',
        module: 'patch',
        why: 'VCO 2’s sine into the filter, with VCO 3’s sawtooth low. Cable VCO 2 SINE → VCF AUDIO (VCO 2).',
        set: {
          'vco2.freq': 4.568,
          'vcf.vco2': 9,
          'vco3.freq': 4.568,
          'vcf.vco3': 2,
          'vcf.vco1': 0,
        },
        cables: [['j.vco2sine', 'j.vcfVco2']],
        listen: 'a deep boom with a faint buzz.',
      },
      {
        title: 'A thump',
        module: 'mod',
        why: 'The ADSR on VCO 2’s pitch.',
        set: {
          'vco2.fmAdsr': 3,
        },
        notes: {
          'vco2.fmAdsr': 'about four semitones of drop.',
        },
        listen: 'each note thumping in from above.',
      },
      {
        title: 'Warm',
        module: 'filter',
        why: 'Rounded.',
        set: {
          'vcf.freq': 4.5,
          'vcf.res': 0,
          'vcf.kbd': 5,
          'vcf.adsr': 0,
        },
        listen: 'a round, deep bass.',
      },
      {
        title: 'Boom and settle',
        module: 'env',
        why: 'A fall to a held level.',
        set: {
          'adsr.a': 0,
          'adsr.d': 6,
          'adsr.s': 4,
          'adsr.r': 5,
          'vca.adsr': 10,
          'mix.vca': 9,
        },
        listen: 'a booming electro bass.',
      },
    ],
    context: {
      'vco2.fmAdsr': 'In this sound: the thump.',
    },
    tweaks: [
      {
        id: 'vco2.fmAdsr',
        try: 'Raise to 5',
        hear: 'A huge, kick-like thump.',
      },
    ],
  },
  {
    id: 'b2600-pineapple-crush-sync-pluck',
    name: 'Sunny Sync Pluck',
    ref: 'Sparkling plucked arpeggios with a tearing sync edge on every note, sunny as Lone’s "Pineapple Crush"',
    artist: 'Lone',
    tags: ['pluck', 'electronic', 'bright', '10s'],
    level: 2,
    blurb: 'A bright, sparkling plucked arpeggio with a tearing edge on every note.',
    how: 'VCO 3 hard-synced to VCO 1. The ADSR, pre-wired to VCO 3’s pitch through its FM slider, sweeps it on each note; with sync on, that sweeps the tone, so every pluck starts bright and tearing and settles to a softer buzz. This describes the style of playing, not the exact sound on the record.',
    bpm: 124,
    riff: [
      [0, 69, 0.2],
      [0.25, 76, 0.2],
      [0.5, 72, 0.2],
      [0.75, 79, 0.2],
      [1, 69, 0.2],
      [1.25, 76, 0.2],
      [1.5, 72, 0.2],
      [1.75, 81, 0.2],
      [2, 67, 0.2],
      [2.25, 74, 0.2],
      [2.5, 71, 0.2],
      [2.75, 79, 0.2],
      [3, 67, 0.2],
      [3.25, 74, 0.2],
      [3.5, 71, 0.2],
      [3.75, 78, 0.2],
    ],
    steps: [
      {
        title: 'A synced sawtooth',
        module: 'osc',
        why: 'VCO 3 synced to VCO 1, which is silent.',
        set: {
          'vco1.freq': 4.568,
          'vcf.vco1': 0,
          'vco3.sync': true,
          'vco3.freq': 4.907,
          'vcf.vco3': 8,
        },
        listen: 'a nasal buzz.',
      },
      {
        title: 'Sweep the sync',
        module: 'mod',
        why: 'The ADSR on VCO 3’s pitch.',
        set: {
          'vco3.fmAdsr': 3.5,
        },
        listen: 'a tearing start on each note.',
      },
      {
        title: 'Bright',
        module: 'filter',
        why: 'Fairly open.',
        set: {
          'vcf.freq': 6.4,
          'vcf.res': 1,
          'vcf.kbd': 6,
          'vcf.adsr': 2,
        },
        listen: 'a bright, sparkling tone.',
      },
      {
        title: 'Plucks',
        module: 'env',
        why: 'Short.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4.5,
          'adsr.s': 1,
          'adsr.r': 3,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 3,
          'rev.right': 3,
        },
        listen: 'a sunny, sparkling arpeggio.',
      },
    ],
    context: {
      'vco3.fmAdsr': 'In this sound: how much each pluck tears.',
    },
    tweaks: [
      {
        id: 'vco3.fmAdsr',
        try: 'Lower to 0',
        hear: 'A plain, steady sync buzz.',
      },
    ],
  },
  {
    id: 'b2600-get-at-the-wave-fm-bells',
    name: 'Water-Glass FM Bells',
    ref: 'Clear, glassy FM bells chiming slowly in a calm space, the kankyo ongaku of Takashi Kokubo’s Get at the Wave',
    artist: 'Takashi Kokubo',
    tags: ['keys', 'ambient', 'kankyo ongaku', 'gentle', '80s'],
    level: 2,
    blurb: 'Clear, glassy bells with shimmering overtones, chiming slowly in a calm space.',
    how: 'VCO 2’s sine is pre-wired to VCO 3’s pitch through its FM slider. With VCO 2 at audio speed, at an unusual ratio above VCO 3, that is frequency modulation, and VCO 3 grows bright, glassy overtones. VCO 3’s triangle, patched into the filter, carries them. Struck and left to ring, with reverb, it chimes like a glass.',
    bpm: 66,
    riff: [
      [0, 72, 1.9],
      [2, 79, 1.9],
      [4, 76, 0.9],
      [5, 74, 0.9],
      [6, 72, 1.9],
      [8, 69, 1.9],
      [10, 72, 1.9],
      [12, 67, 3.9],
    ],
    steps: [
      {
        title: 'FM from VCO 2',
        module: 'osc',
        why: 'VCO 2 well above VCO 3, and shaking its pitch. Cable VCO 3 TRI → VCF AUDIO (VCO 3).',
        set: {
          'vco3.freq': 4.568,
          'vcf.vco3': 8,
          'vco2.freq': 5.868,
          'vcf.vco2': 0,
          'vco3.fmVco2': 3,
          'vcf.vco1': 0,
        },
        notes: {
          'vco2.freq': 'a little over an octave and a fifth above.',
          'vco3.fmVco2': 'the overtones.',
        },
        cables: [['j.vco3tri', 'j.vcfVco3']],
        listen: 'a clear, glassy bell tone.',
      },
      {
        title: 'Open',
        module: 'filter',
        why: 'Let the shimmer through.',
        set: {
          'vcf.freq': 7.5,
          'vcf.res': 0,
          'vcf.kbd': 5,
          'vcf.adsr': 0,
        },
        listen: 'no change.',
      },
      {
        title: 'Struck and ringing',
        module: 'env',
        why: 'A strike and a long fall.',
        set: {
          'adsr.a': 0,
          'adsr.d': 7.5,
          'adsr.s': 0,
          'adsr.r': 7.5,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 5,
          'rev.right': 5,
        },
        listen: 'calm, chiming glass bells.',
      },
    ],
    context: {
      'vco3.fmVco2': 'In this sound: how glassy the bell is.',
      'vco2.freq': 'In this sound: the bell’s metal. Small moves change it.',
    },
    tweaks: [
      {
        id: 'vco3.fmVco2',
        try: 'Raise to 5',
        hear: 'A harsher, gong-like bell.',
      },
    ],
  },
  {
    id: 'b2600-uk-drill-sliding-808',
    name: 'Drill Sliding Sub',
    ref: 'A long, dark sub that slides between notes, the moving 808 under a UK drill beat',
    artist: 'UK drill',
    tags: ['bass', 'drill', 'uk', '10s'],
    level: 2,
    blurb: 'A long, dark sub bass that slides between notes, the moving 808 under a UK drill beat.',
    how: 'VCO 2’s sine, patched into the filter, with a little of VCO 3’s sawtooth for presence. Portamento makes it slide, and TRIG MODE on SINGLE keeps the envelope running through the overlapping notes, so they slide without a new attack. Drill bass lines move more than they repeat.',
    bpm: 140,
    riff: [
      [0, 37, 1.6],
      [1.5, 44, 0.6],
      [2, 42, 1.9],
      [4, 37, 0.9],
      [5, 37, 0.4],
      [5.5, 40, 0.9],
      [6.25, 42, 1.6],
    ],
    steps: [
      {
        title: 'A sine with a little edge',
        module: 'patch',
        why: 'VCO 2’s sine into the filter, VCO 3’s sawtooth low. Cable VCO 2 SINE → VCF AUDIO (VCO 2).',
        set: {
          'vco2.freq': 4.568,
          'vcf.vco2': 9,
          'vco3.freq': 4.568,
          'vcf.vco3': 1.5,
          'vcf.vco1': 0,
          'vcf.freq': 5,
          'vcf.res': 0,
          'vcf.kbd': 5,
          'vcf.adsr': 0,
        },
        cables: [['j.vco2sine', 'j.vcfVco2']],
        listen: 'a deep, dark sub.',
      },
      {
        title: 'Slides',
        module: 'glide',
        why: 'Portamento, and single triggering on the overlaps.',
        set: {
          'porta.on': true,
          'porta.amount': 2.5,
          'kbd.trig': 'single',
        },
        listen: 'the overlapping notes sliding into each other.',
      },
      {
        title: 'Long notes',
        module: 'env',
        why: 'Held and long.',
        set: {
          'adsr.a': 0,
          'adsr.d': 8,
          'adsr.s': 8,
          'adsr.r': 5,
          'vca.adsr': 10,
          'mix.vca': 9,
        },
        listen: 'a dark, sliding drill bass.',
      },
    ],
    context: {
      'porta.amount': 'In this sound: the slide.',
    },
    tweaks: [
      {
        id: 'vcf.vco3',
        try: 'Raise to 4',
        hear: 'A grittier bass that cuts through.',
      },
    ],
  },
  {
    id: 'b2600-oxygene-ii-soaring-lead',
    name: 'Soaring Oxygène Lead',
    ref: 'A soaring, gliding lead with late vibrato and a spring wash, high over Jarre’s "Oxygène (Part II)"',
    artist: 'Jean-Michel Jarre',
    tags: ['lead', 'electronic', 'space', '70s'],
    level: 2,
    blurb:
      'A soaring, gliding lead with a late vibrato and a wash of spring reverb, high over a slow rhythm.',
    how: 'Jarre used an ARP 2600 for leads and effects on Oxygène. A sawtooth and a pulse together, a short portamento between notes, and the delayed vibrato from the LFO into VCO 1’s LFO jack, so long notes start to sing. The spring reverb gives the sense of space. This describes the style of playing, not the exact sound on the record.',
    bpm: 84,
    riff: [
      [0, 69, 1.9],
      [2, 72, 0.9],
      [3, 74, 0.9],
      [4, 76, 2.9],
      [7, 74, 0.9],
      [8, 72, 1.9],
      [10, 69, 0.9],
      [11, 67, 0.9],
      [12, 69, 3.9],
    ],
    steps: [
      {
        title: 'Sawtooth and pulse',
        module: 'osc',
        why: 'VCO 3’s sawtooth and VCO 1’s pulse.',
        set: {
          'vco3.freq': 4.568,
          'vcf.vco3': 6,
          'vco1.freq': 4.568,
          'vco1.fine': 0.1,
          'vco1.pw': 40,
          'vcf.vco1': 5,
        },
        listen: 'a rich, bright tone.',
      },
      {
        title: 'A singing filter',
        module: 'filter',
        why: 'Fairly open, with some resonance.',
        set: {
          'vcf.freq': 5.6,
          'vcf.res': 3.5,
          'vcf.kbd': 7,
          'vcf.adsr': 2,
        },
        listen: 'a singing lead.',
      },
      {
        title: 'Glide and a late vibrato',
        module: 'patch',
        why: 'A short portamento, and the delayed sine into VCO 1’s LFO jack. Cable LFO SINE DELAYED → VCO 1 FM (LFO).',
        set: {
          'porta.on': true,
          'porta.amount': 3,
          'vco1.fmLfo': 3.5,
          'lfo.speed': 5.6,
          'lfo.vibDelay': 3,
          'lfo.vibDepth': 8,
        },
        cables: [['j.lfoDelayed', 'j.vco1Lfo']],
        listen: 'notes sliding into each other, then singing.',
      },
      {
        title: 'Held, in a big space',
        module: 'env',
        why: 'A soft start, held, a long tail, and reverb.',
        set: {
          'adsr.a': 5,
          'adsr.d': 6,
          'adsr.s': 9,
          'adsr.r': 6.5,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 6,
          'rev.right': 6,
        },
        listen: 'a soaring, spacious melody.',
      },
    ],
    context: {
      'lfo.vibDelay': 'In this sound: how long a note stays straight.',
      'rev.left': 'In this sound: the space.',
    },
    tweaks: [
      {
        id: 'porta.amount',
        try: 'Raise to 5',
        hear: 'Long, swooping slides between notes.',
      },
    ],
  },
  {
    id: 'b2600-rain-dance-sh-burble',
    name: 'Random Pitch-and-Filter Burble',
    ref: 'A glittering burble of random notes, each with its own brightness, from Herbie Hancock’s "Rain Dance"',
    artist: 'Herbie Hancock',
    tags: ['seq', 'jazz', 'electronic', '70s'],
    level: 3,
    blurb: 'A fast, glittering burble of random notes, each with its own random brightness.',
    how: 'Hancock’s Sextant opens with ARP 2600 sample-and-hold patterns. Here the sample-and-hold moves VCO 1’s pitch through its pre-wired slider and, patched into the filter’s VCO 2 control jack, the cutoff too. With ENVELOPE ROUTING on S/H CLOCK the envelopes fire on each tick, so every random step is a separate, plucked note. This describes the style of playing, not the exact sound on the record.',
    bpm: 100,
    riff: [
      [0, 64, 7.9],
      [8, 60, 7.9],
    ],
    steps: [
      {
        title: 'A pulse',
        module: 'osc',
        why: 'VCO 1’s pulse.',
        set: {
          'vco1.freq': 4.568,
          'vco1.pw': 30,
          'vcf.vco1': 8,
          'vcf.vco3': 0,
        },
        listen: 'a hollow, nasal tone.',
      },
      {
        title: 'A resonant filter',
        module: 'filter',
        why: 'Resonant, plucked.',
        set: {
          'vcf.freq': 5,
          'vcf.res': 6,
          'vcf.kbd': 6,
          'vcf.adsr': 3,
        },
        listen: 'a ringing tone.',
      },
      {
        title: 'Random notes and colours',
        module: 'patch',
        why: 'The sample-and-hold on the pitch (pre-wired) and on the filter (by cable). Cable S/H OUT → VCF CONTROL (VCO 2): replaces VCO 2’s sine at the VCF CONTROL VCO 2 slider. VCO 1 FM S/H OUT 6 · 60%: random steps up to about nine semitones.',
        set: {
          'vco1.fmSh': 6,
          'vcf.vco2cv': 3.5,
          'sh.rate': 7,
          'sh.level': 8,
        },
        notes: {
          'sh.rate': 'about seven steps a second.',
        },
        cables: [['j.shOut', 'j.vcfVco2Cv']],
        listen: 'a held note now burbling randomly.',
      },
      {
        title: 'A pluck on every step',
        module: 'env',
        why: 'The clock fires the envelopes.',
        set: {
          'env.src': 'sh',
          'adsr.a': 0,
          'adsr.d': 4,
          'adsr.s': 0,
          'adsr.r': 3,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 3.5,
          'rev.right': 3.5,
        },
        listen: 'a glittering stream of random plucks.',
      },
    ],
    context: {
      'sh.rate': 'In this sound: how fast it burbles.',
      'vco1.fmSh': 'In this sound: how far the notes leap.',
    },
    tweaks: [
      {
        id: 'sh.rate',
        try: 'Lower to 4',
        hear: 'A slower, dripping burble.',
      },
      {
        id: 'vcf.vco2cv',
        try: 'Raise to 6',
        hear: 'Wild jumps in brightness from note to note.',
      },
    ],
  },
  {
    id: 'b2600-funky-worm-whine-lead',
    name: 'Whining Funk Lead',
    ref: 'The high, whining, wobbling synth that gives the Ohio Players’ "Funky Worm" its name',
    artist: 'Ohio Players',
    tags: ['lead', 'funk', 'soul', '70s'],
    level: 2,
    blurb: 'A high, nasal, whining lead that slides and wobbles all over a funk groove.',
    how: 'A thin pulse, high up, through a fairly open, resonant filter. A long portamento makes every note whine from the last, and VCO 1’s LFO slider adds a wide vibrato. Its silliness is the point. This describes the style of playing, not the exact sound on the record.',
    bpm: 100,
    riff: [
      [0, 79, 0.9],
      [1, 84, 0.4],
      [1.5, 82, 0.9],
      [2.5, 79, 0.4],
      [3, 77, 0.9],
      [4, 79, 0.4],
      [4.5, 82, 0.4],
      [5, 84, 1.4],
      [6.5, 79, 1.4],
    ],
    steps: [
      {
        title: 'A thin pulse',
        module: 'osc',
        why: 'VCO 1’s narrow pulse.',
        set: {
          'vco1.freq': 4.568,
          'vco1.pw': 15,
          'vcf.vco1': 8,
          'vcf.vco3': 0,
        },
        listen: 'a thin, nasal whine.',
      },
      {
        title: 'Bright, with a peak',
        module: 'filter',
        why: 'Open, resonant.',
        set: {
          'vcf.freq': 6.5,
          'vcf.res': 4.5,
          'vcf.kbd': 7,
          'vcf.adsr': 1.5,
        },
        listen: 'a piercing tone.',
      },
      {
        title: 'Whine and wobble',
        module: 'glide',
        why: 'A long portamento and a wide vibrato.',
        set: {
          'porta.on': true,
          'porta.amount': 4,
          'vco1.fmLfo': 3.5,
          'lfo.speed': 5.8,
        },
        notes: {
          'porta.amount': 'about half a second.',
        },
        listen: 'every note whining from the last, wobbling as it goes.',
      },
      {
        title: 'Held',
        module: 'env',
        why: 'Full while held.',
        set: {
          'adsr.a': 0,
          'adsr.d': 5,
          'adsr.s': 9,
          'adsr.r': 4,
          'vca.adsr': 10,
          'mix.vca': 7.5,
        },
        listen: 'a whining, wobbling funk lead.',
      },
    ],
    context: {
      'porta.amount': 'In this sound: the whine.',
    },
    tweaks: [
      {
        id: 'porta.amount',
        try: 'Lower to 1.5',
        hear: 'A tighter, more polite lead.',
      },
    ],
  },
  {
    id: 'b2600-silver-cloud-motorik-seq',
    name: 'Bright Motorik Figure',
    ref: 'A bright, chiming eighth-note figure riding a steady motorik beat',
    artist: 'Krautrock',
    tags: ['seq', 'krautrock', 'motorik', '70s'],
    level: 1,
    blurb: 'A bright, chiming eighth-note figure that rides a steady motorik beat with joy.',
    how: 'A sawtooth with a pulse an octave above, plucked bright. The figure is simple and major, repeated over and over, which is the point of motorik music: forward motion without hurry.',
    bpm: 132,
    riff: [
      [0, 64, 0.45],
      [0.5, 71, 0.45],
      [1, 76, 0.45],
      [1.5, 71, 0.45],
      [2, 64, 0.45],
      [2.5, 71, 0.45],
      [3, 78, 0.45],
      [3.5, 71, 0.45],
      [4, 62, 0.45],
      [4.5, 69, 0.45],
      [5, 74, 0.45],
      [5.5, 69, 0.45],
      [6, 62, 0.45],
      [6.5, 69, 0.45],
      [7, 76, 0.45],
      [7.5, 69, 0.45],
    ],
    steps: [
      {
        title: 'Sawtooth and an octave pulse',
        module: 'osc',
        why: 'VCO 3’s sawtooth and VCO 1’s pulse an octave up.',
        set: {
          'vco3.freq': 4.568,
          'vcf.vco3': 7,
          'vco1.freq': 5.381,
          'vco1.pw': 40,
          'vcf.vco1': 3,
        },
        listen: 'a bright, chiming tone.',
      },
      {
        title: 'Bright',
        module: 'filter',
        why: 'Open with a small pluck.',
        set: {
          'vcf.freq': 6,
          'vcf.res': 1.5,
          'vcf.kbd': 6,
          'vcf.adsr': 2.5,
        },
        listen: 'a bright pluck.',
      },
      {
        title: 'Eighths',
        module: 'env',
        why: 'Medium length.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4.8,
          'adsr.s': 4,
          'adsr.r': 3.5,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 2.5,
          'rev.right': 2.5,
        },
        listen: 'a joyful, driving figure.',
      },
    ],
    context: {
      'vcf.vco1': 'In this sound: the chime on top.',
    },
    tweaks: [
      {
        id: 'vcf.vco1',
        try: 'Raise to 6',
        hear: 'A brighter, more organ-like chime.',
      },
    ],
  },
  {
    id: 'b2600-alison-shoegaze-swell',
    name: 'Shoegaze Swell',
    ref: 'A blurred, shimmering wall that swells in slowly and hangs in haze, a synth take on shoegaze guitar',
    artist: 'Shoegaze',
    tags: ['pad', 'shoegaze', 'dream pop', 'soft', '90s'],
    level: 2,
    blurb:
      'A blurred, shimmering wall of sound that swells in slowly and hangs in a haze of reverb.',
    how: 'Shoegaze guitars are smeared by effects until they are more texture than notes. Two oscillators slightly apart, a breath of noise, a slow swell and the spring reverb near the top give that blur; a slow, shallow vibrato on VCO 1 makes it shimmer against VCO 3.',
    bpm: 72,
    riff: [
      [0, 64, 3.6],
      [4, 62, 3.6],
      [8, 59, 3.6],
      [12, 57, 3.6],
    ],
    steps: [
      {
        title: 'Two oscillators and a breath of noise',
        module: 'osc',
        why: 'VCO 3’s sawtooth, VCO 1’s pulse, and pink noise.',
        set: {
          'vco3.freq': 4.568,
          'vcf.vco3': 6,
          'vco1.freq': 4.568,
          'vco1.fine': 0.15,
          'vco1.pw': 45,
          'vcf.vco1': 5,
          'vcf.noise': 1.5,
          'noise.color': 5,
          'noise.level': 10,
        },
        listen: 'a thick, hazy tone.',
      },
      {
        title: 'Blurred',
        module: 'filter',
        why: 'Soft and warm.',
        set: {
          'vcf.freq': 4.8,
          'vcf.res': 1,
          'vcf.kbd': 5,
          'vcf.adsr': 1.5,
        },
        listen: 'a soft blur.',
      },
      {
        title: 'Shimmer',
        module: 'lfo',
        why: 'A slow, shallow vibrato on VCO 1 only.',
        set: {
          'vco1.fmLfo': 1.5,
          'lfo.speed': 4.5,
        },
        notes: {
          'lfo.speed': 'about two wobbles a second.',
        },
        listen: 'the two oscillators shimmering against each other.',
      },
      {
        title: 'Swell into haze',
        module: 'env',
        why: 'A slow swell, a long fade, lots of reverb.',
        set: {
          'adsr.a': 7,
          'adsr.d': 6,
          'adsr.s': 10,
          'adsr.r': 7.5,
          'vca.adsr': 10,
          'mix.vca': 8,
          'rev.left': 8,
          'rev.right': 8,
        },
        listen: 'a hazy, shimmering wall.',
      },
    ],
    context: {
      'rev.left': 'In this sound: half of the haze.',
    },
    tweaks: [
      {
        id: 'vcf.noise',
        try: 'Raise to 4',
        hear: 'A noisier, more distorted wall.',
      },
    ],
  },
  {
    id: 'b2600-surgeon-industrial-kick',
    name: 'Industrial Techno Kick',
    ref: 'A hard, distorted kick punching four to the floor, the industrial techno of Surgeon’s Basictonalvocabulary',
    artist: 'Surgeon',
    tags: ['perc', 'techno', 'industrial', '90s'],
    level: 2,
    blurb: 'A hard, distorted kick that punches and drops, four to the floor.',
    how: 'VCO 2’s sine, patched into the filter, is the body. The ADSR, pre-wired to VCO 2’s pitch, starts each hit well over an octave high and drops it fast, which is the punch. The 4072 filter and its input slider pushed high drive it harder.',
    bpm: 136,
    riff: [
      [0, 36, 0.2],
      [1, 36, 0.2],
      [2, 36, 0.2],
      [3, 36, 0.2],
    ],
    steps: [
      {
        title: 'A sine, pushed',
        module: 'patch',
        why: 'VCO 2’s sine into the filter, hard. Cable VCO 2 SINE → VCF AUDIO (VCO 2).',
        set: {
          'vco2.freq': 4.568,
          'vcf.vco2': 10,
          'vcf.vco1': 0,
          'vcf.vco3': 0,
        },
        notes: {
          'vcf.vco2': 'driving the filter’s input.',
        },
        cables: [['j.vco2sine', 'j.vcfVco2']],
        listen: 'a thick, low thud.',
      },
      {
        title: 'The punch',
        module: 'mod',
        why: 'The ADSR on VCO 2’s pitch.',
        set: {
          'vco2.fmAdsr': 6,
        },
        notes: {
          'vco2.fmAdsr': 'a drop of well over an octave.',
        },
        listen: 'each hit punching down.',
      },
      {
        title: 'A driven filter',
        module: 'filter',
        why: 'The 4072, fairly open.',
        set: {
          'vcf.mode': '4072',
          'vcf.freq': 6,
          'vcf.res': 1.5,
          'vcf.kbd': 5,
          'vcf.adsr': 0,
        },
        listen: 'a hard, distorted kick.',
      },
      {
        title: 'A short hit',
        module: 'env',
        why: 'Instant, falling quickly to nothing.',
        set: {
          'adsr.a': 0,
          'adsr.d': 4.6,
          'adsr.s': 0,
          'adsr.r': 4,
          'vca.adsr': 10,
          'mix.vca': 9,
        },
        listen: 'a pounding, industrial kick.',
      },
    ],
    context: {
      'vco2.fmAdsr': 'In this sound: the punch.',
    },
    tweaks: [
      {
        id: 'adsr.d',
        try: 'Raise to 6',
        hear: 'A long, booming kick.',
      },
    ],
  },
];
