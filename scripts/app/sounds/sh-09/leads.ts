/**
 * The SH-09's leads (`f-library-blueprint` t-522): vibrato that waits for a long note, a pulse the envelope or the
 * modulator moves, a filter that shuts on the note or sings by itself, and the lever on pitch and tone. Every control a
 * lesson depends on is set in it. Songs are in `songs.ts`, effects in `effects.ts`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { beatRiff, riffLine as line } from '@/scripts/app/sounds/riff-songs';
import { rateFor, step, tweak } from '@/scripts/app/sounds/sh-09/kit';

export const LEADS: SoundSpec[] = [
  {
    id: 'sh09-late-bloomer',
    name: 'Late Bloomer',
    ref: 'A plain sawtooth tune whose long notes begin to waver by themselves, the way a singer’s do',
    artist: 'Soft rock',
    tags: ['lead', 'delayed', '70s'],
    level: 1,
    blurb: 'Your first vibrato that knows when to start.',
    how: 'A singer lands on a note, holds it straight, and only then lets it waver. DELAY TIME does that for you: each new note sets the vibrato back to nothing, and it fades in while you hold. Quick notes are over too soon to have any. You get expression without lifting a hand from the keys.',
    bpm: 82,
    riff: beatRiff(
      'E4*0.5 G4*0.5 A4*2 G4*0.5 E4*0.5 D4*0.5 E4*0.5 G4*3 A4*0.5 C5*0.5 B4*2 A4*0.5 G4*0.5 E4*4'
    ),
    steps: [
      step(
        'osc',
        'A sawtooth to sing with',
        'The plainest bright wave, with a little taken off the top.',
        {
          'vco.wave': 'saw',
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 0,
          'vcf.cutoff': 6.2,
          'vcf.res': 1,
        },
        'a clear, straight tune.'
      ),
      step(
        'env',
        'Soften the edges',
        'A small attack and a short release.',
        { 'env.attack': 3.5, 'env.decay': 5, 'env.sustain': 9, 'env.release': 4 },
        'notes that join up without clicking.'
      ),
      step(
        'lfo',
        'Vibrato, but not yet',
        'The sine to the VCO, a small amount, with DELAY TIME past halfway.',
        { 'lfo.mode': 'sine', 'lfo.rate': 6.9, 'vco.mod': 1.7, 'lfo.delay': 6 },
        'short notes perfectly still, and long ones starting to waver.'
      ),
    ],
    context: {
      'lfo.delay': 'How long the note stays straight.',
      'vco.mod': 'How wide the vibrato gets.',
    },
    tweaks: [
      tweak(
        'lfo.delay',
        'Drop DELAY TIME to 0',
        'It wavers from the first instant, and sounds nervous.'
      ),
      tweak('vco.mod', 'Raise VCO MOD to 3', 'A big stage voice, on the edge of too much.'),
    ],
  },
  {
    id: 'sh09-desert-whistle',
    name: 'Desert Whistle',
    ref: 'A lone whistled tune over open country, played by a ringing filter',
    artist: 'Spaghetti western',
    tags: ['lead', 'sine', 'delayed', 'film'],
    level: 2,
    blurb:
      'A filter, whistling. It follows the keys and wavers on the long notes like a man alone.',
    how: 'With RESONANCE at the top the filter makes its own sine, at its cutoff. That means the filter’s modulation is now pitch modulation: a trace of VCF MOD is a vibrato. It has to be a trace, because that slider reaches four octaves each way. DELAY TIME holds it back until the note has settled, and PORTAMENTO slides between notes as lips do.',
    bpm: 92,
    riff: beatRiff(
      'A4*0.5 D5*0.5 A4*0.5 D5*0.5 A4*2 F4*1 G4*1 D4*2 A4*0.5 D5*0.5 A4*0.5 D5*0.5 A4*2 C5*1 G4*1 A4*2'
    ),
    steps: [
      step(
        'mixer',
        'Hardly any oscillator',
        'SUB OSC at 0 and the VCO at 1: just enough to set the filter ringing.',
        { 'vco.wave': 'square', 'vco.range': '8', 'mix.vco': 1, 'mix.sub': 0 },
        'next to nothing.'
      ),
      step(
        'filter',
        'Let the filter sing',
        'RESONANCE at the top, and CUTOFF FREQ. at 4.3, where it rings on the note you play.',
        { 'vcf.res': 10, 'vcf.cutoff': 4.3, 'vcf.env': 0 },
        'a pure whistle, in tune with the keys.'
      ),
      step(
        'glide',
        'Lips slide',
        'A short portamento and a breath of attack.',
        {
          'glide.time': 1.1,
          'env.attack': 4.8,
          'env.decay': 5,
          'env.sustain': 9,
          'env.release': 5,
        },
        'notes leaning into each other.'
      ),
      step(
        'lfo',
        'A tremble, late',
        'The least touch of VCF MOD, held back.',
        { 'lfo.mode': 'sine', 'lfo.rate': 6.8, 'lfo.delay': 5.5, 'vcf.mod': 0.12 },
        'the long notes shaking a little before they stop.'
      ),
    ],
    context: {
      'vcf.cutoff': 'The tuning. Move it and the whistler goes flat or sharp.',
      'vcf.mod': 'Vibrato, and only because the filter is the voice.',
    },
    tweaks: [
      tweak(
        'vcf.mod',
        'Raise VCF MOD to 0.5',
        'The tremble becomes a siren: that is how strong this slider is.'
      ),
      tweak('glide.time', 'Raise PORTAMENTO to 2', 'A lazier whistler, late for every note.'),
    ],
  },
  {
    id: 'sh09-opening-reed',
    name: 'Reed that Opens',
    ref: 'A pulse lead that starts pinched and fills out, like a reed taking breath',
    artist: 'Folk-electronic',
    tags: ['lead', 'pwm', 'reed'],
    level: 1,
    blurb: 'Every note starts through the nose and ends in the chest.',
    how: 'The envelope narrows the pulse, so the pulse is thinnest when the envelope is highest, which is right at the start. As it decays the wave widens to a square. The filter is open and still. All the movement you hear is the shape of the wave.',
    bpm: 96,
    riff: beatRiff(
      'D4*1 F4*0.5 G4*0.5 A4*1.5 G4*0.5 F4*0.5 G4*0.5 F4*0.5 D4*0.5 C4*2 D4*1 F4*0.5 G4*0.5 A4*1 C5*1 D5*1.5 C5*0.5 A4*2'
    ),
    steps: [
      step(
        'osc',
        'Give the pulse to the envelope',
        'Pulse Width Mod., the switch on ENV, and the slider high.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'env',
          'vco.pw': 9,
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 0,
        },
        'a very thin, pinched lead.'
      ),
      step(
        'env',
        'Let it breathe out',
        'A decay of about a second to a low sustain. The VCA is on GATE, so nothing gets quieter.',
        {
          'env.attack': 0,
          'env.decay': 7.2,
          'env.sustain': 1,
          'env.release': 3,
          'vca.mode': 'gate',
        },
        'a nasal start that rounds into a hollow tone.'
      ),
      step(
        'filter',
        'Keep it open',
        'High enough to hear the thin pulse for what it is.',
        { 'vcf.cutoff': 7.2, 'vcf.res': 0, 'vcf.env': 0 },
        'a reed with some air round it.'
      ),
    ],
    context: { 'env.decay': 'How long the reed takes to open.' },
    tweaks: [
      tweak('env.sustain', 'Raise S to 7', 'It never quite opens, and stays an oboe.'),
      tweak('vco.pw', 'Lower PULSE WIDTH to 5', 'A softer start: less nose, more flute.'),
    ],
  },
  {
    id: 'sh09-behind-the-curtain',
    name: 'Lead from behind a Curtain',
    ref: 'A solo line whose every note begins muffled and steps out into the light',
    artist: 'Downtempo',
    tags: ['lead', 'inverted', 'downtempo'],
    level: 2,
    blurb: 'Each note is played in another room, and then someone opens the door.',
    how: 'The filter envelope is inverted, so the attack of the note is its darkest moment. The tone clears as the envelope decays. A swell made with a slow attack would be quiet at first. This one is at full level from the start, and only muffled.',
    bpm: 86,
    riff: beatRiff(
      '-*0.5 E4*1.5 D4*0.5 B3*1.5 -*0.5 G4*1 F#4*0.5 D4*2 -*0.5 E4*1.5 G4*0.5 A4*1.5 -*0.5 B4*1 A4*0.5 E4*2'
    ),
    steps: [
      step(
        'osc',
        'A bright wave behind the curtain',
        'The sawtooth, so there is plenty to reveal.',
        { 'vco.wave': 'saw', 'vco.range': '8', 'mix.vco': 9, 'mix.sub': 0 },
        'a bright, plain lead.'
      ),
      step(
        'filter',
        'Draw the curtain',
        'ENV inverted, and CUTOFF FREQ. set to how bright the note should end.',
        { 'vcf.envMode': 'env_inv', 'vcf.cutoff': 6.8, 'vcf.env': 4.2, 'vcf.res': 4 },
        'a dull hum.'
      ),
      step(
        'env',
        'Open it slowly',
        'A long decay to nothing, with the VCA on GATE.',
        {
          'env.attack': 0,
          'env.decay': 7.5,
          'env.sustain': 0,
          'env.release': 4,
          'vca.mode': 'gate',
        },
        'each note walking towards you.'
      ),
    ],
    context: { 'env.decay': 'How long the door takes.', 'vcf.cutoff': 'How bright it is outside.' },
    tweaks: [
      tweak(
        'env.decay',
        'Ride D from 6 to 8.5',
        'The curtain goes from a flick to one that hardly opens before the next note.'
      ),
      tweak('vcf.env', 'Raise VCF ENV to 7', 'The note begins in near silence.'),
    ],
  },
  {
    id: 'sh09-ah-oo-ah',
    name: 'Ah-oo-ah',
    ref: 'A lead that shuts its mouth in the middle of each note and opens it again',
    artist: 'Space disco',
    tags: ['lead', 'inverted', 'vocal', 'disco'],
    level: 2,
    blurb: 'An upside-down envelope with a slow attack: open, closed, open.',
    how: 'With the envelope inverted, its attack closes the filter and its decay opens it. Give both some time and you hear the whole journey inside one note: it starts open, dips dark, and comes back. An ordinary envelope can only do the opposite. RESONANCE makes the dip sound like a mouth.',
    bpm: 114,
    riff: beatRiff('A3*2 C4*1 D4*1 E4*2 D4*1 C4*1 G3*2 A3*1 C4*1 D4*3 E4*1'),
    steps: [
      step(
        'osc',
        'A steady voice',
        'The sawtooth, with the VCA on GATE so the loudness takes no part.',
        {
          'vco.wave': 'saw',
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 2,
          'sub.mode': 'sq1',
          'vca.mode': 'gate',
        },
        'a flat, bright tone.'
      ),
      step(
        'filter',
        'A mouth that can close',
        'Inverted, with enough depth to shut and enough resonance to sound like a vowel.',
        { 'vcf.envMode': 'env_inv', 'vcf.cutoff': 6.4, 'vcf.env': 4.5, 'vcf.res': 6.5 },
        'an odd, clipped “ah”.'
      ),
      step(
        'env',
        'There and back',
        'An attack of a fifth of a second, and a decay of about half a second.',
        { 'env.attack': 6.8, 'env.decay': 6.6, 'env.sustain': 0, 'env.release': 4 },
        '“ah-oo-ah” on every long note, and “ah-oo” on the short ones.'
      ),
    ],
    context: {
      'env.attack': 'How long the mouth takes to close.',
      'env.decay': 'How long it takes to open.',
    },
    tweaks: [
      tweak('vcf.res', 'Raise RESONANCE to 8.5', 'The vowel gets a whistle in it.'),
      tweak(
        'env.attack',
        'Ride A from 4 to 8',
        'The “oo” arrives late, and then too late for the short notes.'
      ),
    ],
  },
  {
    id: 'sh09-west-coast-whine',
    name: 'West Coast Whine',
    ref: 'A high, gliding, nearly pure tone that floats over a slow funk bass',
    artist: 'West Coast hip-hop',
    tags: ['lead', 'glide', 'delayed', '90s'],
    level: 2,
    blurb: 'High, thin and sliding. It hardly plays anything, and you remember it all.',
    how: 'The tone is a sawtooth with nearly all its harmonics filtered off, two octaves up. That leaves the glide and the vibrato to do the singing. PORTAMENTO never stops on this synth, so every note slides, and the vibrato waits until the slide has landed.',
    bpm: 94,
    riff: beatRiff('E4*3 D4*0.5 E4*0.5 G4*2 E4*2 D4*3 B3*0.5 D4*0.5 E4*4'),
    steps: [
      step(
        'osc',
        'Up two octaves',
        'RANGE at 2′.',
        { 'vco.wave': 'saw', 'vco.range': '2', 'mix.vco': 10, 'mix.sub': 0 },
        'a piercing buzz.'
      ),
      step(
        'filter',
        'Down to a whine',
        'Close the filter until the buzz is nearly a sine. A little resonance gives it a nose.',
        { 'vcf.cutoff': 6.2, 'vcf.res': 3, 'vcf.env': 0 },
        'a thin, sweet tone.'
      ),
      step(
        'glide',
        'Slide everywhere',
        'About a sixth of a second between notes.',
        { 'glide.time': 1.8, 'env.attack': 3, 'env.decay': 5, 'env.sustain': 10, 'env.release': 4 },
        'one long line with bends in it.'
      ),
      step(
        'lfo',
        'Waver when it lands',
        'A narrow vibrato, delayed past the slide.',
        { 'lfo.mode': 'sine', 'lfo.rate': 7, 'lfo.delay': 5, 'vco.mod': 1.5 },
        'held notes that shiver.'
      ),
    ],
    context: { 'glide.time': 'The laziness.' },
    tweaks: [
      tweak('glide.time', 'Lower PORTAMENTO to 0.7', 'Tidier, and much less cool.'),
      tweak(
        'vco.mod',
        'Ride VCO MOD up to 2.6 on the last long note',
        'The whine grows a wobble at the end of the line.'
      ),
    ],
  },
  {
    id: 'sh09-arcade-hero',
    name: 'Arcade Hero',
    ref: 'Fast square-wave runs with nothing on them, the hero’s theme from a coin-operated game',
    artist: 'Arcade game music',
    tags: ['lead', 'chiptune', '80s'],
    level: 1,
    blurb: 'One square wave, full on, full off, and a lot of notes.',
    how: 'A game chip had no filter and hardly any envelope: a square wave was either sounding or silent. So the patch is mostly things left alone. The filter is wide open, the VCA is on GATE, and the tune has to do everything. The runs imply the chords that the chip had no spare voice to play.',
    bpm: 150,
    riff: beatRiff(
      'C5*0.5 G4*0.25 C5*0.25 E5*0.5 G5*0.5 F5*0.25 E5*0.25 D5*0.25 C5*0.25 D5*1 B4*0.5 G4*0.25 B4*0.25 D5*0.5 F5*0.5 E5*0.25 D5*0.25 C5*0.25 B4*0.25 C5*1'
    ),
    steps: [
      step(
        'osc',
        'The square',
        'Hollow and bright, straight from the VCO.',
        { 'vco.wave': 'square', 'vco.range': '8', 'mix.vco': 8, 'mix.sub': 0 },
        'a hollow buzz.'
      ),
      step(
        'filter',
        'Take the filter away',
        'CUTOFF FREQ. at the top and everything else at 0.',
        { 'vcf.cutoff': 10, 'vcf.res': 0, 'vcf.env': 0 },
        'every harmonic there is.'
      ),
      step(
        'amp',
        'A switch, not an envelope',
        'The VCA on GATE.',
        { 'vca.mode': 'gate' },
        'notes with corners.'
      ),
    ],
    context: { 'vcf.cutoff': 'Wide open: a chip had no filter to close.' },
    tweaks: [
      tweak(
        'vco.wave',
        'Set WAVEFORM to Pulse Width Mod. and PULSE WIDTH to 5',
        'The chip’s other voice: thinner, and better for a second player.'
      ),
      tweak('vco.range', 'Set RANGE to 4′', 'The hero has picked up something small and shiny.'),
    ],
  },
  {
    id: 'sh09-wedding-reed',
    name: 'Wedding Reed',
    ref: 'A loud, thin double-reed line in a scale with a wide step in it, for dancing out of doors',
    artist: 'Levantine wedding music',
    tags: ['lead', 'reed', 'world'],
    level: 1,
    blurb: 'A pulse so thin it could carry across a village square.',
    how: 'Push PULSE WIDTH near the top on MANUAL and almost nothing is left of the wave but its edge. The low harmonics are weak and the high ones are all there, which is just what a loud outdoor reed sounds like. It needs no volume to cut through.',
    bpm: 126,
    riff: beatRiff(
      'D4*0.5 D#4*0.5 F#4*0.5 G4*0.5 F#4*0.25 G4*0.25 F#4*0.25 D#4*0.25 D4*1 F#4*0.5 G4*0.5 A4*0.5 A#4*0.5 A4*0.25 A#4*0.25 A4*0.25 G4*0.25 F#4*0.5 D#4*0.5'
    ),
    steps: [
      step(
        'osc',
        'Almost no wave at all',
        'The switch on MANUAL, and the slider nearly at the top.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'manual',
          'vco.pw': 9,
          'vco.range': '8',
          'mix.vco': 10,
          'mix.sub': 0,
        },
        'a thin, bright rasp.'
      ),
      step(
        'filter',
        'Give it a throat',
        'Resonance at a middling cutoff, for the bump a wooden pipe has.',
        { 'vcf.cutoff': 6.8, 'vcf.res': 4.5, 'vcf.env': 0 },
        'a nasal, singing tone.'
      ),
      step(
        'env',
        'Tongue it',
        'A quick start and no fade. The notes run together.',
        { 'env.attack': 2, 'env.decay': 4, 'env.sustain': 9, 'env.release': 2, 'glide.time': 0.6 },
        'a line that never takes a breath.'
      ),
    ],
    context: { 'vco.pw': 'The higher, the thinner.' },
    tweaks: [
      tweak('vco.pw', 'Lower PULSE WIDTH to 4', 'The reed swells into something more polite.'),
      tweak('glide.time', 'Raise PORTAMENTO to 1.4', 'The quick ornaments melt into slides.'),
    ],
  },
  {
    id: 'sh09-lever-wah',
    name: 'Wah on the Lever',
    ref: 'A wah-wah solo with no pedal: the bender opens and shuts the filter on each phrase',
    artist: 'Psychedelic funk',
    tags: ['lead', 'bender', 'wah', 'funk'],
    level: 2,
    blurb: 'Push the lever and it says “wah”. The pitch does not move.',
    how: 'A wah pedal is a resonant filter on a hinge. The SH-09 has both parts already. Turn the bender’s VCF slider up and leave its VCO slider down, and the lever is the pedal. Push for bright, pull for dark, let go for the middle. As the lever is sprung, the resting tone is always the same.',
    bpm: 98,
    riff: beatRiff(
      'A3*0.75 C4*0.25 D4*1 -*0.5 D4*0.25 E4*0.25 G4*1 E4*0.75 D4*0.25 C4*0.5 A3*0.5 -*0.5 G3*0.5 A3*1'
    ),
    steps: [
      step(
        'osc',
        'A bright wave',
        'The sawtooth: a wah needs harmonics to pick from.',
        { 'vco.wave': 'saw', 'vco.range': '8', 'mix.vco': 9, 'mix.sub': 0 },
        'a raw lead.'
      ),
      step(
        'filter',
        'Rest it half open',
        'A strong peak, in the middle of its travel. No envelope: the hand does this.',
        {
          'vcf.cutoff': 5.7,
          'vcf.res': 7,
          'vcf.env': 0,
          'env.attack': 1,
          'env.decay': 5,
          'env.sustain': 8,
          'env.release': 3,
        },
        'a stuck wah pedal.'
      ),
      step(
        'mod',
        'Unstick it',
        'The bender’s VCF slider most of the way up, and its VCO slider at 0. The pitch wheel is the lever, and the song plays it.',
        { 'bend.vcf': 7, 'bend.vco': 0 },
        'a “wah” each time the wheel goes up.'
      ),
    ],
    context: { 'bend.vcf': 'How far the pedal travels.' },
    tweaks: [
      tweak(
        'bend.vcf',
        'Rock the pitch wheel up and down in time with the tune',
        'Each phrase opens and shuts its mouth.'
      ),
      tweak('vcf.res', 'Lower RESONANCE to 3', 'Only a tone control now. The peak was the voice.'),
    ],
  },
  {
    id: 'sh09-lever-dive',
    name: 'Dive and Darken',
    ref: 'A hard rock lead that falls an octave on the lever and loses its light on the way down',
    artist: 'Hard rock',
    tags: ['lead', 'bender', 'rock'],
    level: 3,
    blurb: 'One push of the lever drops the pitch and shuts the filter together.',
    how: 'Both of the bender’s sliders are up, so one movement does two things. Pull the lever down and the note falls an octave while the filter closes round it. It sounds heavier than a pitch bend alone, as a string goes slack and dull when its arm is pushed down. The two sliders set the balance.',
    bpm: 120,
    riff: beatRiff('E4*0.5 G4*0.5 A4*0.5 B4*0.5 D5*1 B4*0.5 A4*0.5 G4*0.5 A4*0.5 E4*3'),
    steps: [
      step(
        'osc',
        'A loud wave',
        'Sawtooth, with the square an octave below for size.',
        { 'vco.wave': 'saw', 'vco.range': '8', 'mix.vco': 10, 'mix.sub': 5, 'sub.mode': 'sq1' },
        'a thick lead.'
      ),
      step(
        'filter',
        'Bright, with a bite',
        'Fairly open. The envelope adds an edge to each note.',
        {
          'vcf.cutoff': 6.6,
          'vcf.res': 4,
          'vcf.env': 2,
          'env.attack': 0,
          'env.decay': 6,
          'env.sustain': 8,
          'env.release': 5,
        },
        'a hard front and a long body.'
      ),
      step(
        'mod',
        'Put both on the lever',
        'VCO at the top for a whole octave, and VCF high. The song pulls the pitch wheel down on the last note.',
        { 'bend.vco': 10, 'bend.vcf': 7 },
        'a long note sinking into the dark, and coming back when the wheel is let go.'
      ),
    ],
    context: {
      'bend.vco': 'At 10 the lever reaches an octave.',
      'bend.vcf': 'How dark the bottom of the dive is.',
    },
    tweaks: [
      tweak(
        'bend.vco',
        'Pull the pitch wheel all the way down on the last note',
        'An octave’s fall, with the lights going out.'
      ),
      tweak(
        'bend.vcf',
        'Set the bender’s VCF slider to 0',
        'The same dive, and strangely weightless.'
      ),
    ],
  },
  {
    id: 'sh09-harpsichordists-trill',
    name: 'Ornament by Machine',
    ref: 'A courtly tune whose long notes trill between neighbours, timed by the modulator',
    artist: 'Baroque',
    tags: ['lead', 'trill', 'baroque'],
    level: 3,
    blurb: 'The hand plays the tune. The modulator adds the trill, and only where it is wanted.',
    how: 'A square wave jumps between two values, so on the pitch it is a trill. It jumps the same distance above the key and below it, so the key you press is never heard: you hear a quarter-tone each side for a semitone’s trill. VCO MOD sets the distance, and riding it from 0 is what turns the trill on. TUNE cannot help here, so keep the trill narrow.',
    bpm: 84,
    riff: beatRiff(
      'G4*1 A4*0.5 B4*0.5 C5*1.5 B4*0.5 A4*2 D4*1 E4*1 F#4*0.5 G4*0.5 A4*1 B4*2 A4*1 G4*3'
    ),
    steps: [
      step(
        'osc',
        'A clear, plucked reed',
        'A narrow pulse with an open filter.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'manual',
          'vco.pw': 6,
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 0,
          'vcf.cutoff': 7,
          'vcf.res': 1,
          'vcf.env': 2,
        },
        'a thin, courtly tone.'
      ),
      step(
        'env',
        'Hold the long notes',
        'A pluck at the front, and enough sustain to trill on.',
        { 'env.attack': 0, 'env.decay': 6.5, 'env.sustain': 5, 'env.release': 3.5 },
        'crisp starts and steady ends.'
      ),
      step(
        'lfo',
        'Get the trill ready',
        'The modulator on the square, seven trills a second. VCO MOD stays at 0: the song brings it up on the long notes.',
        { 'lfo.mode': 'square', 'lfo.rate': 7.4, 'vco.mod': 0 },
        'no trill yet. Raise VCO MOD to 2 on a long note to hear it.'
      ),
    ],
    context: {
      'vco.mod': 'The trill, and its width: at 2 the two notes are a semitone apart.',
      'lfo.rate': 'How fast the fingers go.',
    },
    tweaks: [
      tweak(
        'vco.mod',
        'Bring VCO MOD up to 2 on each long note, and back to 0 after it',
        'A trill that starts and stops with the phrase.'
      ),
      tweak('lfo.rate', 'Lower RATE to 6', 'A slower trill, more careful than brilliant.'),
    ],
  },
  {
    id: 'sh09-chorus-of-one',
    name: 'Chorus of One',
    ref: 'A wide, shimmering lead from a single oscillator, driving at night with the windows down',
    artist: 'Synthwave',
    tags: ['lead', 'pwm', 'synthwave'],
    level: 1,
    blurb: 'A lead that sounds doubled, with nothing to double it.',
    how: 'The modulator widens and narrows the pulse all the time. As it does, the harmonics shift in and out of step, and the ear hears a second player slightly out of tune. DELAY TIME has no hold on this sweep, so the shimmer is there from the first instant of every note.',
    bpm: 104,
    riff: beatRiff('C5*1.5 B4*0.5 G4*1 E4*1 A4*1.5 G4*0.5 E4*2 F4*1.5 G4*0.5 A4*1 C5*1 B4*3 G4*1'),
    steps: [
      step(
        'osc',
        'Sweep the pulse',
        'Pulse Width Mod., the switch on LFO, and the slider well up.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'lfo',
          'vco.pw': 8,
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 0,
        },
        'a tone that will not keep still.'
      ),
      step(
        'lfo',
        'Find the speed',
        'A little over one sweep a second.',
        { 'lfo.rate': 4 },
        'two players, almost in tune.'
      ),
      step(
        'env',
        'Smooth the joins',
        'A soft attack and a medium release, through a fairly open filter.',
        {
          'env.attack': 3.5,
          'env.decay': 6,
          'env.sustain': 8,
          'env.release': 5,
          'vcf.cutoff': 6.8,
          'vcf.res': 1,
          'vcf.env': 1,
        },
        'a broad, glossy lead.'
      ),
    ],
    context: { 'vco.pw': 'The depth of the shimmer.' },
    tweaks: [
      tweak('lfo.rate', 'Lower RATE to 2', 'Slow enough to hear the wave change shape.'),
      tweak('vco.pw', 'Lower PULSE WIDTH to 3', 'The second player goes home.'),
    ],
  },
  {
    id: 'sh09-shadow-two-octaves',
    name: 'Shadow Two Octaves Down',
    ref: 'A bright tune with a deep square walking under it in exact step',
    artist: 'Filter disco',
    tags: ['lead', 'sub', 'disco', '90s'],
    level: 1,
    blurb: 'Two octaves apart is far enough to hear two instruments.',
    how: 'One octave below, the sub-oscillator thickens a note. Two octaves below, the ear stops joining them and hears a tune and a bass playing it together. The sub is made from the VCO, so the two can never drift apart, however fast you play.',
    bpm: 122,
    riff: beatRiff(
      'E4*0.5 G4*0.5 B4*0.75 A4*0.25 G4*0.5 E4*0.5 D4*0.5 E4*0.5 C4*0.5 E4*0.5 G4*0.75 A4*0.25 B4*0.5 D5*0.5 B4*0.5 A4*0.5'
    ),
    steps: [
      step(
        'osc',
        'The tune',
        'A sawtooth at normal pitch.',
        { 'vco.wave': 'saw', 'vco.range': '8', 'mix.vco': 8 },
        'a bright single line.'
      ),
      step(
        'mixer',
        'Its shadow',
        'The sub on the square, two octaves down, as loud as the tune.',
        { 'sub.mode': 'sq2', 'mix.sub': 8 },
        'a bass player who knows the tune.'
      ),
      step(
        'filter',
        'Set them in one room',
        'A medium cutoff and a push from the envelope on both.',
        {
          'vcf.cutoff': 5.8,
          'vcf.res': 3,
          'vcf.env': 3,
          'env.attack': 0,
          'env.decay': 5.8,
          'env.sustain': 4,
          'env.release': 3.5,
        },
        'one gesture, two octaves wide.'
      ),
    ],
    context: { 'mix.sub': 'The volume of the second player.' },
    tweaks: [
      tweak(
        'sub.mode',
        'Switch the sub to the square, 1 OCT DOWN',
        'They merge into one fat lead.'
      ),
      tweak(
        'vcf.cutoff',
        'Ride CUTOFF FREQ. from 4.5 to 7',
        'The bass is heard first, and the tune steps out of it.'
      ),
    ],
  },
  {
    id: 'sh09-satellite',
    name: 'Satellite',
    ref: 'A soft lead whose pitch and tone begin to turn together on the long notes',
    artist: 'Cosmic disco',
    tags: ['lead', 'delayed', 'space', 'disco'],
    level: 2,
    blurb: 'It hangs still for a moment, and then it starts to spin.',
    how: 'The delayed sine goes to two places at once, the VCO and the filter. Pitch and brightness rise and fall together, as they do when something turns towards you and away. A slow rate makes it a turn and not a vibrato. DELAY TIME covers both, so each long note begins at rest.',
    bpm: 110,
    riff: beatRiff('F4*0.5 A4*0.5 C5*3 D5*0.5 C5*0.5 A4*3 G4*0.5 A4*0.5 F4*3 E4*0.5 F4*0.5 C4*3'),
    steps: [
      step(
        'osc',
        'A mild wave',
        'The square, softened.',
        {
          'vco.wave': 'square',
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 0,
          'vcf.cutoff': 5.6,
          'vcf.res': 3.5,
          'vcf.env': 0,
        },
        'a rounded, distant tone.'
      ),
      step(
        'env',
        'Float in',
        'A slow attack and a long release.',
        { 'env.attack': 5.5, 'env.decay': 5, 'env.sustain': 9, 'env.release': 6 },
        'notes with no edges.'
      ),
      step(
        'lfo',
        'Turn slowly, after a while',
        'Under four turns a second, sent to both the pitch and the filter, with a long delay.',
        { 'lfo.mode': 'sine', 'lfo.rate': 5.9, 'lfo.delay': 7, 'vco.mod': 1.6, 'vcf.mod': 2 },
        'long notes that begin to rotate.'
      ),
    ],
    context: {
      'vcf.mod': 'The light on the side that faces you.',
      'lfo.delay': 'The moment before it spins.',
    },
    tweaks: [
      tweak('vcf.mod', 'Raise VCF MOD to 4', 'It flashes as it turns.'),
      tweak('lfo.rate', 'Ride RATE from 5 to 7', 'The satellite spins faster as it falls.'),
    ],
  },
  {
    id: 'sh09-tired-robot',
    name: 'Robot with a Loose Wire',
    ref: 'A neat little march played by something that cannot quite hold its pitch',
    artist: 'Electronic pop',
    tags: ['lead', 'sample-hold', 'robot'],
    level: 2,
    blurb: 'A small random step on the pitch, several times a second. It means well.',
    how: 'At full depth, Random (S/H) on the pitch is a computer in a film. At a tiny depth it is a fault. Each step puts the note a few cents out, and a moment later a few cents out another way. The tune is never wrong enough to be called wrong. Vibrato swings evenly. This does not.',
    bpm: 116,
    riff: beatRiff(
      'C4*0.5 C4*0.5 E4*0.5 G4*0.5 G4*1 E4*1 F4*0.5 F4*0.5 D4*0.5 F4*0.5 E4*1 C4*0.5 G3*0.5'
    ),
    steps: [
      step(
        'osc',
        'A plain, boxy voice',
        'The square, with the VCA on GATE.',
        { 'vco.wave': 'square', 'vco.range': '8', 'mix.vco': 8, 'mix.sub': 0, 'vca.mode': 'gate' },
        'a stiff little tune.'
      ),
      step(
        'filter',
        'A tin chest',
        'Resonance at a middling cutoff.',
        { 'vcf.cutoff': 6, 'vcf.res': 6, 'vcf.env': 0 },
        'the same tune through a small speaker.'
      ),
      step(
        'lfo',
        'Loosen a wire',
        'Random (S/H), about eight steps a second, and only a little of it.',
        { 'lfo.mode': 'sh', 'lfo.rate': 7.7, 'vco.mod': 1.8 },
        'every note twitching.'
      ),
    ],
    context: { 'vco.mod': 'How bad the fault is.' },
    tweaks: [
      tweak('vco.mod', 'Ride VCO MOD from 1 to 5', 'It copes, and then it does not.'),
      tweak(
        'lfo.rate',
        'Lower RATE to 5',
        'Slower twitches, about one to a note: it simply plays out of tune.'
      ),
    ],
  },
  {
    id: 'sh09-weather-lead',
    name: 'Changeable Weather',
    ref: 'A steady tune in which the light keeps changing, a new brightness on every eighth note',
    artist: 'IDM',
    tags: ['lead', 'sample-hold', 'idm'],
    level: 2,
    blurb: 'You play the same phrase twice and never hear it twice.',
    how: 'The random steps go to the filter and not to the pitch, at the speed of the notes. So the tune is dependable and its colour is not. The steps are not lined up with your keys, so some notes change halfway through. That is what keeps it from sounding like a pattern.',
    bpm: 100,
    riff: beatRiff(
      'B3*0.5 D4*0.5 F#4*0.5 A4*0.5 G4*0.5 F#4*0.5 D4*0.5 E4*0.5 B3*0.5 D4*0.5 G4*0.5 B4*0.5 A4*0.5 F#4*0.5 E4*0.5 C#4*0.5'
    ),
    steps: [
      step(
        'osc',
        'A wave with some grain',
        'A pulse, narrowed by hand.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'manual',
          'vco.pw': 4.5,
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 3,
          'sub.mode': 'sq1',
        },
        'a reedy sequence.'
      ),
      step(
        'env',
        'Let the notes overlap a little',
        'A medium decay and a longer release.',
        {
          'env.attack': 1,
          'env.decay': 6.3,
          'env.sustain': 3,
          'env.release': 5.5,
          'vcf.cutoff': 5.8,
          'vcf.res': 5,
        },
        'soft, rounded plucks.'
      ),
      step(
        'lfo',
        'Change the light',
        'Random (S/H) on the filter, once every eighth note.',
        { 'lfo.mode': 'sh', 'lfo.rate': rateFor(100, 0.5), 'vcf.mod': 3.5 },
        'sun, cloud, sun, sun, cloud.'
      ),
    ],
    context: { 'vcf.mod': 'How changeable it is.' },
    tweaks: [
      tweak('vcf.mod', 'Ride VCF MOD from 1 to 6', 'Settled weather breaks up.'),
      tweak('vcf.res', 'Raise RESONANCE to 8', 'Each change rings a small bell.'),
    ],
  },
  {
    id: 'sh09-one-breath',
    name: 'Many Notes, One Breath',
    ref: 'A long legato run that fades as it goes, breath and all, a prog solo played without lifting',
    artist: 'Progressive rock',
    tags: ['lead', 'legato', 'prog', '70s'],
    level: 2,
    blurb: 'Hold the keys together and a whole run lives on a single attack.',
    how: 'The envelope is on GATE, so joined notes share it. It decays for nearly two seconds, so the run starts bright and gets darker as it climbs, like a breath running out. Leave a gap and the next note takes a new breath. The phrasing is all in your fingers.',
    bpm: 112,
    riff: line(
      'E4^ F#4^ G4^ B4^',
      'A4^ G4^ F#4^ D4',
      '. B3^ E4^ G4^',
      'F#4:3 . . .',
      'E4^ G4^ B4^ D5^',
      'C5^ B4^ A4^ G4^',
      'F#4^ G4^ A4 .',
      'B4:4 . . .'
    ),
    steps: [
      step(
        'osc',
        'A lead with some chest',
        'Sawtooth, and a little of the square below.',
        { 'vco.wave': 'saw', 'vco.range': '8', 'mix.vco': 9, 'mix.sub': 4, 'sub.mode': 'sq1' },
        'a full lead.'
      ),
      step(
        'env',
        'One breath to a phrase',
        'The trigger switch on GATE, and a long decay.',
        { 'env.mode': 'gate', 'env.attack': 2, 'env.decay': 8, 'env.sustain': 3, 'env.release': 4 },
        'a strong start that thins as the run goes on.'
      ),
      step(
        'filter',
        'Let the light go with it',
        'The filter follows the same breath down.',
        { 'vcf.cutoff': 5, 'vcf.res': 4, 'vcf.env': 4, 'glide.time': 0.7 },
        'the run darkening, and a fresh, bright note after each gap.'
      ),
    ],
    context: {
      'env.decay': 'The size of your lungs.',
      'env.mode': 'On GATE, only a gap brings a new breath.',
    },
    tweaks: [
      tweak(
        'env.mode',
        'Set it to GATE + TRIG',
        'Every note breathes for itself, and the phrase falls into pieces.'
      ),
      tweak('env.decay', 'Lower D to 6.5', 'Short of breath: the last notes hardly speak.'),
    ],
  },
  {
    id: 'sh09-tremolo-picking',
    name: 'Twelve Plucks a Second',
    ref: 'A mandolin player’s fast, even picking that keeps a short-lived note alive',
    artist: 'Neapolitan song',
    tags: ['lead', 'rhythm', 'plucked', 'folk'],
    level: 2,
    blurb: 'A plucked string cannot hold a note, so you pluck it twelve times a second.',
    how: 'The modulator strikes the envelope over and over while a key is down. Slowly, that is a rhythm. At twelve strikes a second the ear gives up counting and hears one trembling note. The plucks are made to be short, and the speed joins them up. You play a slow tune and it does the picking.',
    bpm: 76,
    riff: beatRiff(
      'E4*1.5 F4*0.5 E4*1 C4*1 D4*1.5 E4*0.5 D4*1 B3*1 C4*1.5 D4*0.5 C4*1 A3*1 G#3*2 B3*1 E4*1'
    ),
    steps: [
      step(
        'osc',
        'A pair of strings',
        'A thin pulse, set by hand, for a wiry pluck.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'manual',
          'vco.pw': 6,
          'vco.range': '4',
          'mix.vco': 9,
          'mix.sub': 0,
        },
        'a thin, high drone.'
      ),
      step(
        'env',
        'Pick it quickly',
        'The trigger switch on LFO, with RATE high. The decay is a little longer than the gap between picks, so they join.',
        {
          'env.mode': 'lfo',
          'env.attack': 0,
          'env.decay': 5.3,
          'env.sustain': 0,
          'env.release': 5.3,
          'lfo.rate': 8.5,
        },
        'a shimmering, picked note.'
      ),
      step(
        'filter',
        'Wood round the strings',
        'Medium cutoff, and an envelope that brightens each pick.',
        { 'vcf.cutoff': 6, 'vcf.res': 2, 'vcf.env': 2.5 },
        'a mandolin on a balcony.'
      ),
    ],
    context: { 'lfo.rate': 'The speed of the wrist.' },
    tweaks: [
      tweak('lfo.rate', 'Ride RATE from 7.5 to 9 through a long note', 'The player gets excited.'),
      tweak('env.decay', 'Lower D and R to 4', 'Each pick stands alone, dry as a stick.'),
    ],
  },
  {
    id: 'sh09-gated-anthem',
    name: 'Gated Anthem',
    ref: 'A long, simple tune chopped into sixteenths by the synth itself, for a big room',
    artist: 'Trance',
    tags: ['lead', 'rhythm', 'trance', '90s'],
    level: 2,
    blurb: 'You play the anthem. The modulator plays the strobe.',
    how: 'The envelope is on LFO, at four to the beat, and the VCA follows it. So a held note comes out as a stream of sixteenths, and the tune can be as slow as a hymn. The sustain is up, so the envelope is a gate: it opens for half of each cycle and shuts for the other half.',
    bpm: 136,
    riff: beatRiff('A4*3 G4*1 F4*3 G4*1 E4*3 C4*1 D4*2 E4*2'),
    steps: [
      step(
        'osc',
        'A broad tone',
        'Pulse Width Mod. from the LFO. The same modulator will do the chopping, and it does both without being asked twice.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'lfo',
          'vco.pw': 6,
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 4,
          'sub.mode': 'sq1',
        },
        'a hollow, moving tone.'
      ),
      step(
        'env',
        'Chop it',
        'The trigger switch on LFO at sixteenths, with full sustain and a short release.',
        {
          'env.mode': 'lfo',
          'env.attack': 1,
          'env.decay': 4,
          'env.sustain': 10,
          'env.release': 3.4,
          'lfo.rate': rateFor(136, 0.25),
        },
        'a strobe where the tune was.'
      ),
      step(
        'filter',
        'Leave room to open',
        'A medium cutoff for the hand to raise.',
        { 'vcf.cutoff': 5.8, 'vcf.res': 4, 'vcf.env': 1.5 },
        'an anthem heard through the doors.'
      ),
    ],
    context: { 'env.release': 'How cleanly the gate shuts.', 'vcf.cutoff': 'The doors.' },
    tweaks: [
      tweak('vcf.cutoff', 'Ride it from 5 to 8 over eight bars', 'The doors open.'),
      tweak('env.release', 'Raise R to 6', 'The gaps fill in and the strobe turns to a flutter.'),
    ],
  },
  {
    id: 'sh09-parallel-twelfths',
    name: 'Tune in Two Parts',
    ref: 'A low tune with a pure whistle moving a twelfth above it, an organ mixture from one voice',
    artist: 'Medieval',
    tags: ['lead', 'sine', 'organ', 'medieval'],
    level: 3,
    blurb:
      'The oscillator sings the tune, and the filter sings along, an octave and a fifth higher.',
    how: 'Turn RESONANCE to the top and the filter adds a sine of its own. If the oscillator is still going, you have two voices. The filter follows the keys exactly, so whatever interval you set with CUTOFF FREQ. stays the same on every note. Here it is a twelfth. That is also the wave’s third harmonic, so the two lock together, as the pipes of an organ mixture do.',
    bpm: 78,
    riff: beatRiff('D3*1 E3*1 F3*1 D3*1 A3*2 G3*1 F3*1 E3*1 F3*1 G3*1 E3*1 D3*2 C3*1 D3*1'),
    steps: [
      step(
        'osc',
        'The lower voice',
        'The square at 8′, at a moderate level.',
        { 'vco.wave': 'square', 'vco.range': '8', 'mix.vco': 5, 'mix.sub': 0 },
        'a plain, hollow chant.'
      ),
      step(
        'filter',
        'The upper voice',
        'RESONANCE at the top. CUTOFF FREQ. is an octave and a fifth above the key.',
        { 'vcf.res': 10, 'vcf.cutoff': 5.74, 'vcf.env': 0 },
        'a whistle joining in, in parallel.'
      ),
      step(
        'env',
        'Sing it long',
        'Smooth at both ends.',
        { 'env.attack': 5, 'env.decay': 5, 'env.sustain': 10, 'env.release': 5.5 },
        'two monks, or one with a trick.'
      ),
    ],
    context: {
      'vcf.cutoff': 'It chooses the interval between the two voices.',
      'mix.vco': 'The balance: more oscillator, less whistle.',
    },
    tweaks: [
      tweak(
        'vcf.cutoff',
        'Move CUTOFF FREQ. to 5.2',
        'The whistle drops to a plain octave and hides inside the note.'
      ),
      tweak(
        'mix.vco',
        'Ride the VCO slider from 5 down to 1',
        'The lower voice falls silent and leaves the other one alone.'
      ),
    ],
  },
  {
    id: 'sh09-fed-back-lead',
    name: 'Lead Fed Back into Itself',
    ref: 'A bright solo thickened by sending the output round again, close to a guitar amplifier turned up',
    artist: 'Garage rock',
    tags: ['lead', 'follower', 'rock', 'dirty'],
    level: 3,
    blurb: 'One cable from the back of the synth to the back of the synth.',
    how: 'EXT AUDIO IN has a slider in the mixer and a follower for the filter. With OUTPUT plugged into it, both hear the synth itself. The sound comes round again and meets itself in the filter, and the follower opens the filter further as it gets louder. Hold a note and it pushes against its own ceiling. EXT and VOLUME together set how hard.',
    bpm: 128,
    riff: beatRiff(
      'A3*0.5 C4*0.5 D4*0.5 D#4*0.5 D4*1 C4*0.5 A3*0.5 -*0.5 G3*0.5 A3*1 C4*0.5 A3*1.5'
    ),
    steps: [
      step(
        'osc',
        'Start loud',
        'The sawtooth at the top of its slider, with the sub under it.',
        {
          'vco.wave': 'saw',
          'vco.range': '8',
          'mix.vco': 10,
          'mix.sub': 5,
          'sub.mode': 'sq1',
          'env.attack': 0,
          'env.decay': 6,
          'env.sustain': 8,
          'env.release': 4,
        },
        'a big, clean lead.'
      ),
      step(
        'patch',
        'Send it round',
        'A cable from OUTPUT to EXT AUDIO IN, and EXT up in the mixer. VOLUME is in the loop now.',
        { 'mix.ext': 8, 'out.volume': 9 },
        'a small change in body.',
        [['j.output', 'j.extIn']]
      ),
      step(
        'filter',
        'Let loudness open the door',
        'The switch on ENV FOL’R and ENV near the top, from a low cutoff.',
        { 'vcf.envMode': 'env_fol', 'vcf.env': 9.5, 'vcf.cutoff': 5.4, 'vcf.res': 5 },
        'a rough, forward tone that leans harder the longer you hold it.'
      ),
    ],
    context: {
      'mix.ext': 'How much of the sound goes round again.',
      'out.volume': 'How hard it pushes.',
    },
    tweaks: [
      tweak(
        'mix.ext',
        'Ride EXT from 0 to 10',
        'A clean lead gets thicker and brighter as it hears more of itself.'
      ),
      tweak(
        'out.volume',
        'Lower VOLUME to 6',
        'The amplifier is turned down, and the bite goes with it.'
      ),
    ],
  },
  {
    id: 'sh09-news-at-six',
    name: 'News at Six',
    ref: 'A bright, brassy fanfare with a firm attack, for the front of a television programme',
    artist: 'Library music',
    tags: ['lead', 'brass', '70s', 'television'],
    level: 1,
    blurb: 'Something important has happened, and here is a man at a desk.',
    how: 'Brass gets brighter as it gets louder. A filter envelope with a short attack does that: the note opens over a few hundredths of a second, and settles a little lower. Set the same envelope on the VCA and one gesture moves both. The rhythm is dotted, which is most of what makes a fanfare.',
    bpm: 116,
    riff: beatRiff('G4*0.75 G4*0.25 C5*1 G4*0.5 C5*0.5 E5*1 D5*0.75 C5*0.25 D5*0.5 A4*0.5 G4*2'),
    steps: [
      step(
        'osc',
        'A brass wave',
        'The sawtooth, with the sub an octave down for a second section.',
        { 'vco.wave': 'saw', 'vco.range': '8', 'mix.vco': 9, 'mix.sub': 4, 'sub.mode': 'sq1' },
        'a flat buzz.'
      ),
      step(
        'env',
        'Blow',
        'A short attack, a slight fall, and a high sustain.',
        { 'env.attack': 4.6, 'env.decay': 6, 'env.sustain': 7, 'env.release': 4 },
        'notes that push off.'
      ),
      step(
        'filter',
        'Brighten with the breath',
        'A low cutoff, and the envelope opening it three octaves.',
        { 'vcf.cutoff': 4.9, 'vcf.res': 1.5, 'vcf.env': 4.2 },
        'a “pah” at the front of each note.'
      ),
    ],
    context: { 'env.attack': 'The lip: longer is lazier.' },
    tweaks: [
      tweak('env.attack', 'Raise A to 6.5', 'The brass section has had lunch.'),
      tweak('vcf.env', 'Raise VCF ENV to 6', 'Breaking news.'),
    ],
  },
  {
    id: 'sh09-nerves',
    name: 'Nerves',
    ref: 'A solo whose vibrato speeds up and widens as the phrase climbs, all from two sliders',
    artist: 'Italian prog',
    tags: ['lead', 'delayed', 'prog', '70s'],
    level: 3,
    blurb: 'Vibrato has a speed as well as a depth. Move the speed, and it has a mood.',
    how: 'A real vibrato is not steady. It quickens as the player gets excited. Here DELAY TIME brings it in late on every note by itself, and the hands are free for what comes next: RATE goes up as the line climbs, and VCO MOD goes with it. Come down slowly at the end, or it sounds like a fault.',
    bpm: 72,
    riff: beatRiff('D4*2 E4*0.5 F4*0.5 A4*3 G4*0.5 F4*0.5 E4*1 D5*3 C5*0.5 A4*0.5 A#4*1 A4*3'),
    steps: [
      step(
        'osc',
        'A narrow, crying tone',
        'A pulse set by hand, a little thin.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'manual',
          'vco.pw': 5.5,
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 0,
        },
        'a nasal line.'
      ),
      step(
        'filter',
        'Keep it close to the note',
        'A medium cutoff with some resonance.',
        {
          'vcf.cutoff': 6,
          'vcf.res': 4,
          'vcf.env': 1.5,
          'env.attack': 4,
          'env.decay': 6,
          'env.sustain': 8,
          'env.release': 5,
          'glide.time': 0.9,
        },
        'a small, intense voice.'
      ),
      step(
        'lfo',
        'A calm start',
        'The delayed sine, slow and narrow. The song pushes RATE and VCO MOD up from here.',
        { 'lfo.mode': 'sine', 'lfo.rate': 6.4, 'lfo.delay': 4.5, 'vco.mod': 1.4 },
        'a gentle waver at the end of each long note.'
      ),
    ],
    context: {
      'lfo.rate': 'The pulse of the singer. Faster is more frightened.',
      'vco.mod': 'How wide the voice shakes.',
    },
    tweaks: [
      tweak('lfo.rate', 'Ride RATE from 6.4 to 7.6 as the line climbs', 'It loses its composure.'),
      tweak('vco.mod', 'Ride VCO MOD from 1.4 to 2.8 with it', 'And then it begins to plead.'),
    ],
  },
  {
    id: 'sh09-city-window',
    name: 'Window over the City',
    ref: 'A sweet, rounded lead for a warm evening on the thirtieth floor',
    artist: 'City pop',
    tags: ['lead', 'soft', '80s', 'pop'],
    level: 1,
    blurb: 'Soft at the front, soft at the back, and in love with major sevenths.',
    how: 'The square with its top filtered away is close to a flute or an ocarina. The sweetness is in what is left out: no resonance, no buzz, and an attack slow enough to have no click. The tune leans on the seventh and the ninth of each chord, which is where this kind of pop keeps its sugar.',
    bpm: 98,
    riff: beatRiff(
      'E4*0.5 G4*0.5 B4*1.5 A4*0.5 G4*0.5 E4*0.5 F#4*1 D4*0.5 F#4*0.5 A4*2 E4*0.5 G4*0.5 B4*1 D5*1 C#5*0.5 B4*0.5 A4*0.5 F#4*0.5 G4*3'
    ),
    steps: [
      step(
        'osc',
        'A square',
        'At normal pitch, alone.',
        { 'vco.wave': 'square', 'vco.range': '8', 'mix.vco': 10, 'mix.sub': 0 },
        'a hollow buzz.'
      ),
      step(
        'filter',
        'Take away the buzz',
        'Low, with no resonance. The filter follows the keys, so every note is as round as the last.',
        { 'vcf.cutoff': 5.1, 'vcf.res': 0, 'vcf.env': 1 },
        'something close to an ocarina.'
      ),
      step(
        'env',
        'No corners',
        'A few hundredths of a second to arrive, and a gentle release.',
        { 'env.attack': 4.6, 'env.decay': 6, 'env.sustain': 8, 'env.release': 5.5 },
        'a tune with rounded edges.'
      ),
    ],
    context: { 'vcf.cutoff': 'Sugar. Less is sweeter.' },
    tweaks: [
      tweak('vcf.cutoff', 'Raise CUTOFF FREQ. to 6.2', 'The lights come on across the street.'),
      tweak('env.attack', 'Lower A to 1', 'It taps on the glass.'),
    ],
  },
  {
    id: 'sh09-rave-siren-lead',
    name: 'One-Oscillator Rave',
    ref: 'A vacuum-cleaner lead that swoops into every note, from a pulse swept too fast',
    artist: 'Rave',
    tags: ['lead', 'pwm', 'rave', '90s'],
    level: 3,
    blurb:
      'Sweep a pulse at the speed of a vibrato and it stops being a chorus and becomes a machine.',
    how: 'Slow pulse-width modulation sounds like two oscillators. Five or six times a second it is a churning buzz, as each narrow and each wide moment is heard by itself. The sub-oscillator’s narrow pulse adds a growl two octaves below, and a long portamento makes the notes swoop. Three plain things, all turned up too far.',
    bpm: 138,
    riff: beatRiff('F4*1.5 G#4*0.5 F4*1 D#4*1 F4*1.5 C5*0.5 A#4*1 G#4*0.5 G4*0.5'),
    steps: [
      step(
        'osc',
        'Shake the pulse',
        'The switch on LFO, the slider at the top, and RATE fast.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'lfo',
          'vco.pw': 10,
          'vco.range': '8',
          'mix.vco': 10,
          'lfo.rate': 7,
        },
        'a rough, churning buzz.'
      ),
      step(
        'mixer',
        'Growl underneath',
        'The sub’s narrow pulse, two octaves down.',
        { 'sub.mode': 'pulse2', 'mix.sub': 8 },
        'something with an engine.'
      ),
      step(
        'glide',
        'Swoop',
        'Enough portamento that a leap takes most of a beat to land.',
        {
          'glide.time': 2.4,
          'vcf.cutoff': 7.6,
          'vcf.res': 2,
          'vcf.env': 0,
          'env.attack': 0,
          'env.decay': 5,
          'env.sustain': 10,
          'env.release': 4,
        },
        'the notes being sucked up and let down.'
      ),
    ],
    context: { 'lfo.rate': 'Below 5 it is a chorus. Above 6 it is a machine.' },
    tweaks: [
      tweak('lfo.rate', 'Ride RATE from 3 to 7.5', 'A warm lead turns, all at once, into a rave.'),
      tweak('glide.time', 'Ride PORTAMENTO from 1 to 3.5', 'The swoops get longer than the notes.'),
    ],
  },
  {
    id: 'sh09-dawn-swell',
    name: 'Dawn Swell',
    ref: 'Slow notes that rise out of nothing and sink back, one at a time',
    artist: 'Ambient',
    tags: ['lead', 'ambient', 'soft'],
    level: 1,
    blurb: 'Press a key and wait. It is worth it.',
    how: 'The attack takes more than half a second and the release takes longer. So each note is a hill and not a wall. The tune has to be slow, because the notes need the time, and the gaps between them are filled by what the last one left. The same envelope opens the filter, so the light comes up with the sound.',
    bpm: 60,
    riff: beatRiff('D4*3 A4*3 G4*2 F#4*3 E4*3 A3*2'),
    steps: [
      step(
        'osc',
        'A soft wave',
        'The sawtooth an octave up, so it can stand being filtered.',
        { 'vco.wave': 'saw', 'vco.range': '4', 'mix.vco': 9, 'mix.sub': 5, 'sub.mode': 'sq1' },
        'a bright drone.'
      ),
      step(
        'env',
        'Build the hills',
        'A long attack, full sustain and a longer release.',
        { 'env.attack': 8.2, 'env.decay': 6, 'env.sustain': 9, 'env.release': 7.6 },
        'notes arriving from far off.'
      ),
      step(
        'filter',
        'Bring up the light',
        'A low cutoff and a moderate envelope.',
        { 'vcf.cutoff': 4.8, 'vcf.res': 1.5, 'vcf.env': 2.6 },
        'each note warming as it comes over the hill.'
      ),
    ],
    context: { 'env.attack': 'How early in the morning it is.' },
    tweaks: [
      tweak('env.attack', 'Lower A to 5', 'The sun jumps up. The mood does not survive.'),
      tweak('vcf.env', 'Raise VCF ENV to 4.5', 'A clear morning.'),
    ],
  },
  {
    id: 'sh09-blues-reed-bend',
    name: 'Blues Harp on the Lever',
    ref: 'A thin reed bent down and let back up, darkening as it bends, a harmonica player’s draw notes',
    artist: 'Chicago blues',
    tags: ['lead', 'bender', 'blues', 'reed'],
    level: 3,
    blurb: 'A harp player bends a note down and it goes dark in the mouth. The lever does both.',
    how: 'To bend a note, a harmonica player reshapes the mouth, which pulls the pitch down and closes the tone at the same moment. So both of the lever’s sliders are used, and by small amounts: about a tone on the pitch, and rather more on the filter. Pull down to start low and release up into the note. That release is the blues.',
    bpm: 90,
    riff: beatRiff(
      'E4*1.5 D4*0.5 B3*0.5 A3*0.5 -*0.5 G3*0.5 A3*1.5 B3*0.5 E3*2 G4*1.5 E4*0.5 D4*0.5 B3*0.5 -*0.5 D4*0.5 B3*1 A3*0.5 G3*0.5 E3*2'
    ),
    steps: [
      step(
        'osc',
        'A reed',
        'A thin pulse, set by hand.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'manual',
          'vco.pw': 7.5,
          'vco.range': '8',
          'mix.vco': 10,
          'mix.sub': 0,
        },
        'a rasp.'
      ),
      step(
        'filter',
        'Cupped hands',
        'A medium cutoff with a bump of resonance.',
        {
          'vcf.cutoff': 5.9,
          'vcf.res': 5,
          'vcf.env': 1.5,
          'env.attack': 3.2,
          'env.decay': 5.5,
          'env.sustain': 8,
          'env.release': 3.5,
        },
        'a small, warm, honking tone.'
      ),
      step(
        'mod',
        'Bend it',
        'About a tone on the bender’s VCO slider and more on its VCF. The song pulls the pitch wheel down into the long notes.',
        { 'bend.vco': 1.8, 'bend.vcf': 5 },
        'notes that sag and brighten as they come back up.'
      ),
    ],
    context: {
      'bend.vco': 'At 1.8 the lever reaches about a whole tone.',
      'bend.vcf': 'The shape of the mouth.',
    },
    tweaks: [
      tweak(
        'bend.vco',
        'Start a long note with the pitch wheel down, and let it up slowly',
        'A bend, with the tone opening behind it.'
      ),
      tweak(
        'bend.vcf',
        'Set the bender’s VCF slider to 0',
        'The pitch bends, and the mouth stays where it was.'
      ),
    ],
  },
  {
    id: 'sh09-slow-elevator',
    name: 'Slow Elevator',
    ref: 'A tone that travels between floors without stopping, the unease of a 1950s science-fiction film',
    artist: 'Science fiction film',
    tags: ['lead', 'glide', 'film', '50s'],
    level: 1,
    blurb: 'You choose the floors. The synth takes its time between them.',
    how: 'PORTAMENTO at more than half a second means the pitch is nearly always on its way somewhere. The time is the same for a short trip and a long one, so a wide leap sweeps past faster. The vibrato never stops either: DELAY TIME is at 0 on purpose.',
    bpm: 66,
    riff: beatRiff('E4*3 C5*1 B4*3 F4*1 E4*2 A4*2 D#4*4'),
    steps: [
      step(
        'osc',
        'A hollow tone',
        'The square, softened until it is nearly pure.',
        {
          'vco.wave': 'square',
          'vco.range': '8',
          'mix.vco': 10,
          'mix.sub': 0,
          'vcf.cutoff': 4.9,
          'vcf.res': 2,
          'vcf.env': 0,
        },
        'a dark, steady note.'
      ),
      step(
        'glide',
        'Take the elevator',
        'PORTAMENTO well up.',
        {
          'glide.time': 3.4,
          'env.attack': 5,
          'env.decay': 5,
          'env.sustain': 10,
          'env.release': 6.5,
        },
        'long slides, and barely a note standing still.'
      ),
      step(
        'lfo',
        'Keep it uneasy',
        'A steady vibrato with no delay.',
        { 'lfo.mode': 'sine', 'lfo.rate': 6.8, 'lfo.delay': 0, 'vco.mod': 1.8 },
        'a tremble that never settles.'
      ),
    ],
    context: { 'glide.time': 'The speed of the elevator.' },
    tweaks: [
      tweak('glide.time', 'Lower PORTAMENTO to 1.5', 'It arrives, and becomes a tune.'),
      tweak(
        'lfo.delay',
        'Raise DELAY TIME to 6',
        'The tremble waits, and the creature sounds almost calm.'
      ),
    ],
  },
  {
    id: 'sh09-last-train-reed',
    name: 'Last Train Reed',
    ref: 'A breathy, late-night reed solo with smoke in it, for a detective with no case',
    artist: 'Film noir',
    tags: ['lead', 'reed', 'delayed', 'jazz'],
    level: 2,
    blurb: 'It slides up to the note, holds it, and thinks about it.',
    how: 'The envelope narrows the pulse at the start of each note and lets it open, so the reed bites before it sings. A small filter push goes with it. The portamento is short, just enough to scoop. And the vibrato waits nearly a second. Late vibrato is most of what makes a ballad player sound tired and wise.',
    bpm: 62,
    riff: beatRiff(
      'C4*0.5 D#4*0.5 G4*2 F#4*0.5 F4*0.5 D#4*1.5 D4*0.5 C4*2 A#3*0.5 C4*0.5 D#4*1 F4*0.5 D#4*0.5 C4*1 A3*0.5 A#3*0.5 G3*3'
    ),
    steps: [
      step(
        'osc',
        'A reed that bites',
        'The pulse on ENV: thin at the attack, wider after.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'env',
          'vco.pw': 7,
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 2,
          'sub.mode': 'sq1',
        },
        'a pinched, nasal start.'
      ),
      step(
        'env',
        'Breath behind it',
        'A soft attack, a slow fall to the middle, and an easy release.',
        {
          'env.attack': 4.4,
          'env.decay': 6.8,
          'env.sustain': 5,
          'env.release': 5,
          'vcf.cutoff': 5.4,
          'vcf.res': 2,
          'vcf.env': 1.6,
        },
        'a bite, and a sigh.'
      ),
      step(
        'glide',
        'Scoop into it',
        'A short portamento.',
        { 'glide.time': 1.3 },
        'the leaps being leaned into.'
      ),
      step(
        'lfo',
        'Think, then waver',
        'A slow vibrato after a long wait.',
        { 'lfo.mode': 'sine', 'lfo.rate': 6.5, 'lfo.delay': 6, 'vco.mod': 1.6 },
        'the long notes shaking their heads.'
      ),
    ],
    context: { 'lfo.delay': 'The thinking.', 'vco.pw': 'The bite.' },
    tweaks: [
      tweak(
        'vco.pw',
        'Ride PULSE WIDTH from 3 to 9',
        'From a clarinet in the next bar to a saxophone in your ear.'
      ),
      tweak('lfo.delay', 'Lower DELAY TIME to 2', 'A younger player, trying too hard.'),
    ],
  },
  {
    id: 'sh09-surf-trem',
    name: 'Surf Tremolo',
    ref: 'A twanging low tune through a throbbing amplifier, wet sand and chrome',
    artist: 'Surf',
    tags: ['lead', 'tremolo', '60s', 'plucked'],
    level: 2,
    blurb: 'The amplifier throbs in time and the string twangs through it.',
    how: 'A guitar amplifier’s tremolo turns the sound up and down. The SH-09 has nothing that can do that to its VCA. But a sine on a low filter does much the same: as it closes, the note gets duller and quieter. DELAY TIME is at 0, so the throb is there from the first note. RATE is set to eighths, so it rocks with the tune.',
    bpm: 132,
    riff: beatRiff(
      'E3*1 G3*0.5 A3*0.5 B3*2 A3*0.5 G3*0.5 A3*0.5 G3*0.5 E3*2 D3*1 E3*0.5 G3*0.5 A3*2 G3*0.5 F#3*0.5 D3*0.5 F#3*0.5 E3*2'
    ),
    steps: [
      step(
        'osc',
        'A wound string',
        'A narrow pulse.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'manual',
          'vco.pw': 5,
          'vco.range': '8',
          'mix.vco': 10,
          'mix.sub': 0,
        },
        'a wiry tone.'
      ),
      step(
        'env',
        'Pluck it',
        'No attack, and a decay that rings.',
        {
          'env.attack': 0,
          'env.decay': 7.4,
          'env.sustain': 1.5,
          'env.release': 5,
          'vcf.cutoff': 5.6,
          'vcf.res': 2,
          'vcf.env': 3,
        },
        'a twang that dies away.'
      ),
      step(
        'lfo',
        'Switch on the amplifier',
        'The sine on VCF MOD, two throbs to the beat, with no delay.',
        { 'lfo.mode': 'sine', 'lfo.rate': rateFor(132, 0.5), 'lfo.delay': 0, 'vcf.mod': 2.6 },
        'the twang throbbing.'
      ),
    ],
    context: { 'vcf.mod': 'The depth knob on the amplifier.' },
    tweaks: [
      tweak(
        'vcf.mod',
        'Ride VCF MOD from 1 to 5',
        'A shallow throb deepens until the notes vanish between waves.'
      ),
      tweak(
        'lfo.rate',
        `Raise RATE to ${rateFor(132, 1 / 3)}`,
        'Three to the beat: the surf gets choppy.'
      ),
    ],
  },
  {
    id: 'sh09-insect-flight',
    name: 'Insect in the Room',
    ref: 'A buzzing chromatic run that never lands, played as fast as the fingers go',
    artist: 'Novelty electronic',
    tags: ['lead', 'fast', 'chromatic'],
    level: 2,
    blurb: 'Semitones, sixteenths, and no attack: the buzz never breaks.',
    how: 'If each note had its own attack you would hear fingers. An insect has none. So the VCA is on GATE and the notes touch, and there is no envelope to hear at all. A little portamento, about as long as half a note, turns the steps into a wobbling line. The thin pulse is the wings.',
    bpm: 144,
    riff: line(
      'E4^ D#4^ D4^ C#4^',
      'D4^ C#4^ C4^ B3^',
      'C4^ C#4^ D4^ D#4^',
      'E4^ F4^ E4^ D#4^',
      'E4^ D#4^ D4^ C#4^',
      'C4^ F4^ E4^ D#4^',
      'E4^ F4^ F#4^ G4^',
      'G#4^ G4^ F#4^ F4'
    ),
    steps: [
      step(
        'osc',
        'Wings',
        'A thin pulse, set by hand.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'manual',
          'vco.pw': 8,
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 0,
        },
        'a dry, bright buzz.'
      ),
      step(
        'amp',
        'No fingers',
        'The VCA on GATE. Play the notes joined.',
        { 'vca.mode': 'gate' },
        'a run with no gaps.'
      ),
      step(
        'glide',
        'Smear the steps',
        'A very short portamento, and a resonant filter for a body.',
        { 'glide.time': 0.9, 'vcf.cutoff': 6.4, 'vcf.res': 5, 'vcf.env': 0 },
        'it stops being a scale and starts being a creature.'
      ),
    ],
    context: { 'glide.time': 'At 0 you hear a pianist. At 1 you hear a fly.' },
    tweaks: [
      tweak(
        'vcf.cutoff',
        'Ride CUTOFF FREQ. between 5 and 7.5',
        'It flies past your head and away.'
      ),
      tweak('glide.time', 'Drop PORTAMENTO to 0', 'The fly has taken piano lessons.'),
    ],
  },
  {
    id: 'sh09-warehouse-bleep',
    name: 'Warehouse Bleep',
    ref: 'A short, nearly pure tone in an empty building, with a bass somewhere under the floor',
    artist: 'Bleep techno',
    tags: ['lead', 'bleep', 'techno', '90s'],
    level: 1,
    blurb: 'A test tone with a good sense of rhythm.',
    how: 'A bleep is a sound with everything taken out: no harmonics, no movement, no tail. The square goes through a low filter with a lot of resonance, and the peak sits right on the note. What is left is almost a sine. The envelope is on or off. The gaps are where the building is.',
    bpm: 124,
    riff: beatRiff(
      'E5*0.25 -*0.25 E5*0.25 -*0.75 B4*0.25 -*0.25 E5*0.25 -*0.75 G5*0.25 -*0.75 E5*0.25 -*0.25 E5*0.25 -*0.75 B4*0.25 -*0.25 D5*0.25 -*0.25 B4*0.25 -*0.25 A4*1'
    ),
    steps: [
      step(
        'osc',
        'A square to start from',
        'At normal pitch, played high.',
        { 'vco.wave': 'square', 'vco.range': '8', 'mix.vco': 8, 'mix.sub': 0 },
        'a hollow beep.'
      ),
      step(
        'filter',
        'Boil it down',
        'The cutoff on the note itself, and strong resonance to lift the one harmonic that is left.',
        { 'vcf.cutoff': 4.4, 'vcf.res': 7.5, 'vcf.env': 0 },
        'a round, ringing tone.'
      ),
      step(
        'env',
        'On, off',
        'No attack, full sustain, and hardly any release.',
        { 'env.attack': 1.5, 'env.decay': 4, 'env.sustain': 10, 'env.release': 2.5 },
        'blips, and the space round them.'
      ),
    ],
    context: { 'vcf.cutoff': 'On the pitch of the note. Higher brings back the buzz.' },
    tweaks: [
      tweak(
        'vcf.cutoff',
        'Raise CUTOFF FREQ. to 6',
        'A second, higher bleep appears inside the first.'
      ),
      tweak('env.release', 'Raise R to 6', 'The building gets bigger.'),
    ],
  },
];
