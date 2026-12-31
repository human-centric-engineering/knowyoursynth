/**
 * The MS-1's basses (`f-library-blueprint` t-521): filter FM, accents, touch and the fast LFO, each on a line that needs
 * it. Every slider a lesson depends on is set in it. Their songs are in `songs.ts`, their effects in `effects.ts`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { adsr, fm, lfoAt, mix, patch, struck, TOUCH, vcf } from '@/scripts/app/sounds/ms-1/kit';
import { riffLine as line } from '@/scripts/app/sounds/riff-songs';
import { clock, glide, step, turn } from '@/scripts/app/sounds/sh-101/kit';

export const BASSES: SoundSpec[] = [
  // ── Filter FM ──
  {
    id: 'ms1-pinch-of-grit',
    name: 'A Pinch of Grit',
    ref: 'FM AMOUNT half-way up, on a plain sawtooth bass',
    artist: 'Garage rock',
    tags: ['bass', 'fm', 'gritty'],
    level: 1,
    blurb: 'A clean bass with a little dirt under its nails.',
    how: 'FM SOURCE picks a sound, and FM AMOUNT lets that sound push the filter open and shut. The pulse here has the same pitch as the note, so the push comes once in every cycle and never goes out of tune. A little of it does not sound like an effect. It sounds like a bass through an amplifier that is slightly too small.',
    bpm: 138,
    riff: line(
      'E2:2 . E2:2 .',
      'G2:2 . E2:2 .',
      'A2:2 . A2:2 .',
      'G2:2 . D2:2 .',
      'E2:2 . E2:2 .',
      'B2:2 . A2:2 .',
      'G2:2 . G2:2 .',
      'D2:2 . D#2:2 .'
    ),
    steps: [
      step(
        'One plain wave',
        'mixer',
        'The sawtooth, with a little sub under it.',
        mix({ saw: 8, sub: 3 })
      ),
      step(
        'Close the filter part-way',
        'filter',
        'Dark enough that there is room for the grit.',
        vcf(190, 2.5, 2.5)
      ),
      step('Even notes', 'env', 'A short decay to a firm sustain.', adsr(0, 0.25, 6, 0.06)),
      step(
        'Add the pinch',
        'mod',
        'FM SOURCE on the pulse, which stays down in the mixer, and FM AMOUNT at 5.',
        fm('pulse', 5),
        'a rough edge arriving, with the note underneath unchanged.'
      ),
    ],
    context: {
      'vcf.fm_amount': 'In this sound: a seasoning. The song adds some, then takes it out again.',
    },
    tweaks: [
      turn('vcf.fm_amount', 'Move FM AMOUNT between 0 and 8', 'Clean, then used, then broken.'),
      turn('vcf.fm_source', 'Turn FM SOURCE to Sawtooth', 'A different edge at the same pitch.'),
    ],
  },
  {
    id: 'ms1-octave-below-ghost',
    name: 'The Octave Nobody Played',
    ref: 'FM SOURCE on the square an octave down, with SUB OSC at 0',
    artist: 'Dubstep',
    tags: ['bass', 'fm', 'dark'],
    level: 2,
    blurb: 'You hear a note an octave below the key, and the slider for it is at zero.',
    how: 'The square on FM SOURCE takes two cycles of the note to go round once. So the filter treats one cycle one way and the next another, and the sound as a whole only repeats every second cycle. That is what an octave lower means, and your ear supplies the note. Look at the mixer: SUB OSC is at 0.',
    bpm: 140,
    riff: line(
      'F2:6 . . .',
      '. . . .',
      '. . G#2:2 .',
      'F2:3 . . .',
      'C#2:6 . . .',
      '. . . .',
      'D#2:3 . . .',
      'C3 . B2 .'
    ),
    steps: [
      step('Sawtooth only', 'mixer', 'SUB OSC stays at 0 from start to finish.', mix({ saw: 9 })),
      step(
        'A dark room',
        'filter',
        'FREQ low, with RES up so the filter has a voice.',
        vcf(260, 4.5, 2, 3)
      ),
      step('Hold it', 'env', 'Full while the key is down.', adsr(0.004, 0.4, 8, 0.1)),
      step(
        'Let the ghost in',
        'mod',
        'FM SOURCE on the square an octave down.',
        fm('sub1', 6),
        'a second, lower note appearing under the first.'
      ),
    ],
    context: { 'mix.sub': 'In this sound: at 0. The low octave is the filter’s doing.' },
    tweaks: [
      turn(
        'vcf.fm_source',
        'Turn FM SOURCE to Pulse',
        'The low octave goes, and only the roughness stays.'
      ),
      turn('vcf.fm_amount', 'Bring FM AMOUNT up from 0 to 7', 'The ghost walking in.'),
    ],
  },
  {
    id: 'ms1-torn-in-quarters',
    name: 'Torn in Quarters',
    ref: 'FM SOURCE on the square two octaves down, deep, with the envelope closing over it',
    artist: 'Neurofunk',
    tags: ['bass', 'fm', 'aggressive'],
    level: 3,
    blurb: 'A bass ripped into strips, with each strip a different width.',
    how: 'The square two octaves down flips once for every two cycles of the note, so the filter is wide open for two and nearly shut for two. The ear hears a rattle at the bottom and a note on top. The envelope moves the middle of that swing as each note goes on, so the rattle changes its vowel all the way down. FREQ does the same by hand, and it is worth going slowly: every half a number is a new sound.',
    bpm: 172,
    riff: line(
      'D2:3 . . D2',
      '. . F2:2 .',
      'D2 . . A#1:3',
      '. . C2 C#2',
      'D2:3 . . D2',
      '. G#2:2 . F2',
      '. D2:2 . .',
      'A1:2 . C2:2 .'
    ),
    steps: [
      step(
        'Two waves to tear',
        'mixer',
        'Sawtooth and pulse, so there is plenty for the filter to work on.',
        {
          ...mix({ saw: 7, pulse: 6 }),
          'vco.pwm_mode': 'man',
          'vco.pw': 4,
        }
      ),
      step(
        'Tear it',
        'mod',
        'FM SOURCE on the square two octaves down, with FM AMOUNT past 7: more than two octaves of swing each way.',
        fm('sub2', 7.4),
        'a rattle under the note.'
      ),
      step(
        'Set the vowel',
        'filter',
        'FREQ in the lower middle, RES up, and the envelope well in.',
        vcf(230, 5.5, 4.5, 4)
      ),
      step(
        'Close over it',
        'env',
        'A medium decay, so the change is heard inside each note.',
        adsr(0, 0.3, 3, 0.05)
      ),
    ],
    context: { 'vcf.freq': 'In this sound: the vowel. The song turns it slowly.' },
    tweaks: [
      turn(
        'vcf.freq',
        'Move FREQ slowly from 3 to 6',
        'One vowel after another, with the pitch still.'
      ),
      turn(
        'vcf.fm_source',
        'Turn FM SOURCE to the pulse two octaves down',
        'Thinner, and more like spitting.'
      ),
    ],
  },
  {
    id: 'ms1-pull-the-pin',
    name: 'Pull the Pin',
    ref: 'A dull, round bass whose FM AMOUNT is ridden until it bursts',
    artist: 'Hard techno',
    tags: ['bass', 'fm', 'techno'],
    level: 2,
    blurb: 'It starts polite. One slider later it is a wall.',
    how: 'FM AMOUNT is not even along its travel. With the filter nearly shut you can push it half-way up and hear almost nothing, because the shaking all happens down where the filter lets little through. Go on, and the shake is big enough to throw the filter open in every cycle. Then the harmonics come through all together. That long quiet stretch before the burst makes it a very good slider to ride.',
    bpm: 144,
    riff: line(
      '. F1 F1 F1',
      '. F1 F1 G#1',
      '. F1 F1 F1',
      '. F1 C2 F1',
      '. F1 F1 F1',
      '. F1 F1 D#1',
      '. F1 F1 F1',
      '. G#1 G1 F1'
    ),
    steps: [
      step(
        'Plenty of powder',
        'mixer',
        'Sawtooth and sub: a lot of harmonics, all about to be hidden.',
        {
          ...mix({ saw: 9, sub: 6 }),
          'sub.wave': 'oct1_square',
        }
      ),
      step(
        'Shut it in',
        'filter',
        'FREQ very low and little else, so only the bottom gets out.',
        vcf(60, 5, 1)
      ),
      step('Short rolling notes', 'env', 'Quick, with a little held.', adsr(0, 0.14, 3, 0.04)),
      step(
        'Find the pin',
        'mod',
        'FM SOURCE on the square an octave down. FM AMOUNT rests at 3, where it does next to nothing.',
        fm('sub1', 3),
        'the same dull bass. The song does the rest.'
      ),
    ],
    context: { 'vcf.fm_amount': 'In this sound: the pin. The song pulls it.' },
    tweaks: [
      turn(
        'vcf.fm_amount',
        'Push FM AMOUNT slowly from 3 to 9',
        'Nothing, nothing, then all of it.'
      ),
      turn('vcf.freq', 'Raise FREQ to 4.5 and do it again', 'It goes off much sooner.'),
    ],
  },
  {
    id: 'ms1-chewed-bass',
    name: 'Chewed Bass',
    ref: 'A slow LFO moving the filter that the FM is already shaking',
    artist: 'Techstep',
    tags: ['bass', 'fm', 'movement'],
    level: 2,
    blurb: 'Someone is eating this bass line, slowly, with their mouth open.',
    how: 'Two things move the filter at once, at very different speeds. The sub shakes it at the pitch of the note, which you hear as tone. The LFO carries that whole shake up and down about once a second, which you hear as movement. FM on its own is one harsh sound. Once it is carried about, it chews.',
    bpm: 170,
    riff: line(
      'G1:6 . . .',
      '. . A#1:2 .',
      'G1:6 . . .',
      '. . F1:2 .',
      'G1:4 . . .',
      'C2:4 . . .',
      'A#1:4 . . .',
      'F#1:4 . . .'
    ),
    steps: [
      step('Sawtooth and pulse', 'mixer', 'A thick wave to bite on.', {
        ...mix({ saw: 8, pulse: 5 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 3,
      }),
      step(
        'Fast shake',
        'mod',
        'FM SOURCE on the square an octave down.',
        fm('sub1', 6.8),
        'a steady growl.'
      ),
      step(
        'Slow chew',
        'lfo',
        'The triangle on the filter, a little faster than once a second.',
        { ...lfoAt(1.4), 'mod.waveform': 'triangle', 'vcf.mod': 4 },
        'the growl opening and closing like a jaw.'
      ),
      step('Where the jaw rests', 'filter', 'FREQ just under the middle.', vcf(330, 4, 0, 3)),
      step(
        'Long notes',
        'env',
        'Held full, so the chewing is not cut short.',
        adsr(0.005, 0.3, 9, 0.08)
      ),
    ],
    context: { 'lfo.rate': 'In this sound: how fast it eats. The song hurries it.' },
    tweaks: [
      turn('lfo.rate', 'Ride LFO/CLK RATE from 3 up to 7.5', 'From a chew to a gnaw.'),
      turn('vcf.mod', 'Lower VCF MOD to 0', 'The jaw stops, and only the growl is left.'),
    ],
  },
  {
    id: 'ms1-bite-then-butter',
    name: 'Bite, Then Butter',
    ref: 'Filter FM that is heard only while the envelope holds the filter open',
    artist: 'Electro house',
    tags: ['bass', 'fm', 'punchy'],
    level: 2,
    blurb: 'Every note has teeth for an instant and then goes smooth.',
    how: 'FM shakes the filter by the same number of octaves all the time, but you can only hear that where there are harmonics to let through. With FREQ very low the shaking happens down where nothing much is heard. ENV throws the filter up into the harmonics for a tenth of a second, and there the shaking bites. Then it drops back, and the tail is butter.',
    bpm: 126,
    riff: line(
      'A1 . . A1',
      '. A2 . .',
      'A1 . C2 .',
      '. A1 . G1',
      'F1 . . F1',
      '. F2 . .',
      'G1 . G2 .',
      '. E1 G1 G#1'
    ),
    steps: [
      step('Weight first', 'mixer', 'Sawtooth and a strong sub.', {
        ...mix({ saw: 7, sub: 7 }),
        'sub.wave': 'oct1_square',
      }),
      step(
        'Down in the cellar',
        'filter',
        'FREQ very low, with ENV well up to throw it out.',
        vcf(53, 3, 8)
      ),
      step(
        'A quick throw',
        'env',
        'The decay is the length of the bite. The rest of the note lives on a little sustain.',
        adsr(0, 0.18, 1.5, 0.12)
      ),
      step(
        'Teeth',
        'mod',
        'FM SOURCE on the pulse, half-way up.',
        fm('pulse', 5),
        'a snarl at the front of each note only.'
      ),
    ],
    context: { 'env.decay': 'In this sound: how long the teeth show. The song lengthens it.' },
    tweaks: [
      turn('env.decay', 'Raise D from 5 to 7', 'All bite and no butter.'),
      turn('vcf.fm_amount', 'Lower FM AMOUNT to 0', 'All butter.'),
    ],
  },
  {
    id: 'ms1-filter-fuzz',
    name: 'Fuzz Made of Filter',
    ref: 'FM SOURCE on NOISE, in place of a fuzz pedal',
    artist: 'Stoner rock',
    tags: ['bass', 'distorted', 'noise'],
    level: 1,
    blurb: 'A slow, furry riff. The fur is noise, and it stops when the note does.',
    how: 'Noise in the mixer is a hiss beside the note. Noise on FM SOURCE is different: it shakes the filter at random, so the note itself is what crackles. When the note stops, the crackle has nothing to work on. It is close to what a fuzz pedal does to a bass guitar, except that you can choose how much on a slider.',
    bpm: 82,
    riff: line(
      'D2:3 . . F2',
      '. D2:2 . .',
      'G2:2 . G#2:2 .',
      'G2:2 . F2:2 .',
      'D2:3 . . F2',
      '. D2:2 . .',
      'C2:2 . A1:2 .',
      'C2:2 . C#2:2 .'
    ),
    steps: [
      step('A big square wave', 'mixer', 'Pulse with sawtooth. NOISE stays down here.', {
        ...mix({ saw: 6, pulse: 8, sub: 4 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 1,
      }),
      step(
        'Half-closed',
        'filter',
        'No envelope on it: the fuzz should be the same all through.',
        vcf(520, 3, 0, 4)
      ),
      step('Lean on each note', 'env', 'Full and steady.', adsr(0.003, 0.3, 9, 0.1)),
      step(
        'Shake it with noise',
        'mod',
        'FM SOURCE on Noise.',
        fm('noise', 6),
        'fur growing on the note.'
      ),
    ],
    context: { 'vcf.fm_amount': 'In this sound: the fuzz control.' },
    tweaks: [
      turn('vcf.fm_amount', 'Ride FM AMOUNT from 3 up to 8', 'From a worn speaker to a torn one.'),
      turn(
        'mix.noise',
        'Lower FM AMOUNT to 0 and raise NOISE to 4 instead',
        'A hiss beside the note, and no fuzz on it.'
      ),
    ],
  },
  {
    id: 'ms1-spitting-engine',
    name: 'Spitting Engine',
    ref: 'FM SOURCE on the narrow pulse two octaves down: one kick to the filter in every four cycles',
    artist: 'Bassline house',
    tags: ['bass', 'fm', 'bouncy'],
    level: 2,
    blurb: 'An engine firing on one cylinder out of four, and still in tune.',
    how: 'The two squares on FM SOURCE split their time evenly between up and down. This pulse does not: it is up for a quarter of its cycle and down for the rest. So the filter is jerked open for one cycle of the note out of every four, and the other three go by in the dark. That is the spit. It is a square’s tear with most of the body missing.',
    bpm: 136,
    riff: line(
      'C2:2 . . C3',
      '. . A#2:2 .',
      'C2:2 . D#2 .',
      '. D#2 . F2',
      'C2:2 . . C3',
      '. . G2:2 .',
      'G#1:2 . G#2 .',
      '. A#1 . B1'
    ),
    steps: [
      step('Pulse and sub', 'mixer', 'A hollow sound with a floor.', {
        ...mix({ pulse: 9, sub: 4 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 2,
        'sub.wave': 'oct1_square',
      }),
      step(
        'Nearly shut',
        'filter',
        'FREQ low, so the three quiet cycles really are dark.',
        vcf(180, 6, 3, 4)
      ),
      step(
        'Fire one in four',
        'mod',
        'FM SOURCE on the pulse two octaves down, well up.',
        fm('sub2p', 7.6),
        'a rapid spitting at the bottom of the note.'
      ),
      step('Bounce', 'env', 'Quick, with a little left over.', adsr(0, 0.22, 2.5, 0.06)),
    ],
    context: { 'vcf.res': 'In this sound: how wet the spit is. The song rides it.' },
    tweaks: [
      turn('vcf.res', 'Ride RES from 4 up to 8.5', 'Dry cough to wet rasp.'),
      turn(
        'vcf.fm_source',
        'Turn FM SOURCE to the square two octaves down',
        'Two cycles in four: heavier, and less nervous.'
      ),
    ],
  },
  {
    id: 'ms1-hit-it-to-break-it',
    name: 'Hit It to Break It',
    ref: 'Accents lifting a dark filter into heavy FM, so only the hard notes tear',
    artist: 'Electro-industrial',
    tags: ['bass', 'accent', 'fm'],
    level: 3,
    blurb: 'Soft notes thud. Hard ones rip.',
    how: 'The FM is up all the time, but FREQ is so low that you hardly know it. An accent lifts the filter by more than an octave and a half for a moment, and the FM is suddenly in the open. So the accent changes the kind of sound and not only its brightness. You are playing two basses, and which one you get depends on how hard you hit the key.',
    bpm: 118,
    riff: line(
      'E1! . E1 E1',
      '. E1 G1! .',
      'E1 . E1 E1!',
      '. E1 . D1',
      'E1! . E1 E1',
      '. E1 A#1! .',
      'A1! . G1 .',
      'E1 . F1 D1!'
    ),
    steps: [
      step('A dull thud', 'filter', 'FREQ low and hardly any ENV.', vcf(46, 5, 1, 2)),
      step('What there is to rip', 'mixer', 'Sawtooth and sub.', {
        ...mix({ saw: 9, sub: 5 }),
        'sub.wave': 'oct1_square',
      }),
      step(
        'FM waiting in the dark',
        'mod',
        'FM SOURCE on the square an octave down, half-way up. You will hardly hear it.',
        fm('sub1', 5)
      ),
      step(
        'Let the hands decide',
        'mode',
        'ACCENT off, so only the notes struck hard are lifted.',
        { 'kbd.accent': false },
        'thuds, and a rip wherever the riff hits hard.'
      ),
      step(
        'Room for the rip',
        'env',
        'Long enough for the accent to fall back inside the note.',
        adsr(0, 0.35, 4, 0.05)
      ),
    ],
    context: { 'kbd.accent': 'In this sound: off. Lit, every note rips.' },
    tweaks: [
      turn('vcf.freq', 'Raise FREQ to 4', 'The soft notes rip as well, and your hand has no say.'),
      turn('vcf.fm_amount', 'Lower FM AMOUNT to 0', 'Hard notes are only brighter now.'),
    ],
  },
  // ── Accents ──
  {
    id: 'ms1-lean-on-the-one',
    name: 'Lean on the One',
    ref: 'One accent a bar, on the first beat, as a funk bass player leans',
    artist: 'Boogie',
    tags: ['bass', 'accent', 'funk'],
    level: 1,
    blurb: 'One note in each bar is leaned on, and the whole bar stands up straighter.',
    how: 'Strike a key hard on the MS-1 and the filter opens further for a moment, then falls back. That is an accent. This riff has one in each bar, on the first beat, and none anywhere else. The other notes are all the same strength. Take the accent out and the riff still has its notes, but it no longer knows where the bar starts.',
    bpm: 112,
    riff: line(
      'A1! . . A1',
      '. . G1 .',
      'A1 . C2 .',
      '. D2 . E2',
      'A1! . . A1',
      '. . E2 .',
      'G2 . E2 .',
      'D2 . C2 G1'
    ),
    steps: [
      step('A round funk bass', 'mixer', 'Sawtooth and pulse together.', {
        ...mix({ saw: 6, pulse: 7, sub: 3 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 2,
      }),
      step(
        'Leave the filter room',
        'filter',
        'An accent opens the filter, so it has to be part-closed to begin with.',
        vcf(230, 3.5, 3.5)
      ),
      step('Tight notes', 'env', 'A quick decay to a low sustain.', adsr(0, 0.2, 3, 0.05)),
      step(
        'One hard note a bar',
        'mode',
        'ACCENT stays off. The first note of the bar is played hard and the rest are not.',
        { 'kbd.accent': false },
        'the first note of each bar standing out.'
      ),
    ],
    context: { 'vcf.freq': 'In this sound: how much is left for the accent to open.' },
    tweaks: [
      turn('kbd.accent', 'Press ACCENT', 'Every note is leaned on, so none is.'),
      turn(
        'vcf.freq',
        'Raise FREQ to 8',
        'The filter is open already, and the lean almost disappears.'
      ),
    ],
  },
  {
    id: 'ms1-threes-on-top',
    name: 'Threes on Top',
    ref: 'Accents on every third sixteenth of a line that goes in fours',
    artist: 'Acid techno',
    tags: ['bass', 'acid', 'accent'],
    level: 2,
    blurb: 'The notes go in fours and the shouts go in threes, and they only meet once a bar.',
    how: 'Nearly every note of this bass is the same key. What makes it a pattern is where the accents fall: on every third sixteenth, five times, with a last step left over to put it right for the next bar. A resonant filter turns each accent into a chirp. Mute the accents in your mind and there is almost nothing there.',
    bpm: 134,
    riff: line(
      'F1! F1 F1 F1!',
      'F1 F1 F2! F1',
      'F1 F1! F1 F1',
      'G#1! F1 F1 D#1',
      'F1! F1 F1 F1!',
      'F1 F1 F2! F1',
      'F1 B1! F1 F1',
      'C2! F1 D#1 E1'
    ),
    steps: [
      step('One wave', 'mixer', 'The sawtooth alone.', mix({ saw: 9 })),
      step(
        'A filter that chirps',
        'filter',
        'RES high and FREQ low, with a small push from ENV.',
        vcf(210, 7.6, 2.5)
      ),
      step('Running sixteenths', 'env', 'Short, and no sustain.', adsr(0, 0.17, 0, 0.05)),
      step(
        'Hard on the threes',
        'mode',
        'ACCENT off: the riff chooses.',
        { 'kbd.accent': false },
        'chirps in groups of three, crossing the beat.'
      ),
    ],
    context: { 'vcf.res': 'In this sound: the size of the chirp. The song rides it.' },
    tweaks: [
      turn(
        'vcf.res',
        'Ride RES from 5 up to 9',
        'The threes come forward until they are all you hear.'
      ),
      turn('kbd.accent', 'Press ACCENT', 'The threes vanish and the line goes flat.'),
    ],
  },
  {
    id: 'ms1-only-the-hard-ones',
    name: 'Only the Hard Ones',
    ref: 'A filter closed so far that a note is hardly there unless it is struck hard',
    artist: 'Minimal techno',
    tags: ['bass', 'accent', 'minimal'],
    level: 2,
    blurb: 'Sixteen notes go by in the dark. A few of them step into the light.',
    how: 'FREQ is so low that an ordinary note is a bump and no more. An accent is a fixed amount, about an octave and a half, and here that is the difference between a bump and a note. The quiet ones still matter: they are the floor the loud ones are standing on. This is the opposite of a gate, where the gaps are empty.',
    bpm: 125,
    riff: line(
      'G1 G1 G1! G1',
      'G1 G1 G1 G1',
      'G1! G1 G1 A#1!',
      'G1 G1 G1 G1',
      'G1 G1 G1! G1',
      'G1 G1 G1 F1!',
      'G1 G1 D2! G1',
      'G1 C2! G1 G1'
    ),
    steps: [
      step(
        'Rich but hidden',
        'mixer',
        'Sawtooth and pulse: the harmonics are what the accents will find.',
        {
          ...mix({ saw: 9, pulse: 7 }),
          'vco.pwm_mode': 'man',
          'vco.pw': 4,
        }
      ),
      step(
        'Almost shut',
        'filter',
        'FREQ near the note itself, RES up, and no ENV at all.',
        vcf(62, 6, 0)
      ),
      step('Small, even notes', 'env', 'Short.', adsr(0, 0.16, 1, 0.06)),
      step(
        'Step into the light',
        'mode',
        'ACCENT off, so the hard notes are alone in being heard properly.',
        { 'kbd.accent': false },
        'a slow, uneven tune over a constant low patter.'
      ),
    ],
    context: { 'vcf.freq': 'In this sound: how dark the dark is. The song lifts it a little.' },
    tweaks: [
      turn(
        'vcf.freq',
        'Raise FREQ slowly from 2.4 to 5',
        'The hidden notes come up through the floor.'
      ),
      turn('vcf.res', 'Lower RES to 1', 'The bumps go soft and the hard notes lose their ring.'),
    ],
  },
  {
    id: 'ms1-squeal-on-demand',
    name: 'Squeal on Demand',
    ref: 'RES at the edge of whistling, with the accent throwing the whistle upwards',
    artist: 'Acid trance',
    tags: ['bass', 'acid', 'resonant'],
    level: 3,
    blurb: 'It mutters and mutters, and then you hit it.',
    how: 'With RES this high the filter is nearly a second oscillator, and FREQ is its pitch. The accent has its own small envelope, up in a few thousandths of a second and then falling away for about half a second. Send that to a whistling filter and you hear it as a falling squeal over the bass. GLIDE slides the bass underneath, but the squeal does not follow it, because KYBD is at 0.',
    bpm: 140,
    riff: line(
      'A1 A1 A2! A1',
      'C2 A1 A1 G1!',
      'A1 A1 A1 E2',
      'D2! A1 C2 A1',
      'A1 A1 A2! A1',
      'D#2 A1 A1 A2!',
      'G1 A1 A1 C2',
      'E2! D2 C2 G#1'
    ),
    steps: [
      step('Sawtooth', 'mixer', 'On its own.', mix({ saw: 8 })),
      step(
        'To the edge',
        'filter',
        'RES at 8.8, just short of whistling by itself. KYBD at 0 keeps the squeal at one height for every key.',
        vcf(340, 8.8, 2, 0)
      ),
      step(
        'Mutter',
        'env',
        'A short decay, with a trace of sustain for the squeal to fall through.',
        adsr(0, 0.2, 1.5, 0.12)
      ),
      step('Slur it', 'glide', 'A quick GLIDE between all the notes.', {
        'porta.mode': 'on',
        'porta.time': glide(0.035),
      }),
      step(
        'Hit it',
        'mode',
        'ACCENT off. The riff has six or so hard notes in two bars.',
        { 'kbd.accent': false },
        'a squeal that starts high and falls, on those notes only.'
      ),
    ],
    context: { 'vcf.res': 'In this sound: the line between a mutter and a whistle.' },
    tweaks: [
      turn('vcf.freq', 'Ride FREQ from 4 up to 6.5', 'Every squeal starts higher.'),
      turn('vcf.res', 'Raise RES to 9.6', 'It whistles all the time and stops being special.'),
    ],
  },
  {
    id: 'ms1-swell-and-sigh',
    name: 'Every Long Note Sighs',
    ref: 'Long bass notes with VCF ENV at 0, so the accent is the only thing that moves the filter',
    artist: 'Trip hop',
    tags: ['bass', 'accent', 'slow'],
    level: 1,
    blurb: 'Press hard and the note opens its mouth, then closes it again while you hold on.',
    how: 'ENV is at 0, so the envelope does not touch the filter. SUSTAIN is at 10, so the note does not fade. And yet the hard notes start bright and go dark while you hold them. That is the accent, which has a small envelope of its own that nothing on the panel can change. It is worth hearing alone once, so you know it when it is mixed in with everything else.',
    bpm: 78,
    riff: line(
      'D2:6! . . .',
      '. . F2:2 .',
      'C2:6 . . .',
      '. . . D2',
      'A#1:6! . . .',
      '. . C2:2 .',
      'A1:4! . . .',
      'C#2:4 . . .'
    ),
    steps: [
      step('A warm mix', 'mixer', 'Sawtooth and triangle.', mix({ saw: 6, tri: 7, sub: 3 })),
      step(
        'A still filter',
        'filter',
        'ENV at 0. RES at 5, to make the accent easy to hear.',
        vcf(200, 5, 0)
      ),
      step(
        'Notes that do not fade',
        'env',
        'SUSTAIN at 10, with a soft end.',
        adsr(0, 0.2, 10, 0.15),
        'a flat, dark bass on the plain notes and a sigh on the hard ones.'
      ),
      step('Your hand, not the lamp', 'mode', 'ACCENT off.', { 'kbd.accent': false }),
    ],
    context: { 'vcf.env': 'In this sound: at 0, so what you hear moving is the accent alone.' },
    tweaks: [
      turn('kbd.accent', 'Press ACCENT', 'All the notes sigh.'),
      turn('vcf.res', 'Raise RES to 8', 'The sigh turns into a clear “ow”.'),
    ],
  },
  // ── Touch ──
  {
    id: 'ms1-ghosts-and-thumps',
    name: 'Ghosts and Thumps',
    ref: 'VELOCITY into VCF CV IN, for the half-heard ghost notes of funk bass',
    artist: 'Funk',
    tags: ['bass', 'velocity', 'funk'],
    level: 2,
    blurb: 'The notes you nearly do not hear are the ones that make it move.',
    how: 'A funk bass player fills the gaps with ghost notes, touched so lightly that they are more rhythm than pitch. The MS-1 will not play a light note any quieter, but with VELOCITY patched to the filter it plays it darker, and a dark enough bass note has the same effect. The riff has thumps at full weight and ghosts at a fifth of that, and hardly anything between.',
    bpm: 104,
    riff: struck(
      line(
        'E1 . E1 E1',
        '. E2 . E1',
        'G1 E1 . E1',
        'A1 . A#1 B1',
        'E1 . E1 E1',
        '. D2 . E1',
        'E2 E1 . E1',
        'D2 . B1 G1'
      ),
      '822 72 822 757 822 82 822 757'
    ),
    steps: [
      patch('Give your touch to the filter', 'VELOCITY into VCF CV, both on the back.', TOUCH),
      step(
        'Start very dark',
        'filter',
        'FREQ low, as every note will push it up from here. A thump gets five volts’ worth of push at most.',
        vcf(85, 4, 2.5)
      ),
      step('Popping notes', 'env', 'Short and firm.', adsr(0, 0.17, 2, 0.05)),
      step(
        'Something to reveal',
        'mixer',
        'Sawtooth and a thin pulse.',
        { ...mix({ saw: 8, pulse: 6 }), 'vco.pwm_mode': 'man', 'vco.pw': 5 },
        'ghosts you feel and thumps you hear.'
      ),
    ],
    context: { 'vcf.freq': 'In this sound: how nearly silent a ghost is.' },
    tweaks: [
      turn(
        'vcf.freq',
        'Raise FREQ to 5',
        'The ghosts become ordinary notes and the funk goes with them.'
      ),
      turn('vcf.res', 'Raise RES to 7', 'The thumps start to quack.'),
    ],
  },
  {
    id: 'ms1-acid-by-weight',
    name: 'Acid by Weight',
    ref: 'An acid line whose notes have six strengths, where an accent has two',
    artist: 'Chicago acid',
    tags: ['bass', 'acid', 'velocity'],
    level: 3,
    blurb: 'Not shout and whisper, but every shade between.',
    how: 'An accent is a switch: a note has one or it does not. VELOCITY into VCF CV IN is a dial for every note. The same riff can then climb and fall inside a bar, with one note a little brighter than the last. The strengths here run from one to eight tenths. None reaches nine, where the accent would join in and spoil the slope.',
    bpm: 122,
    riff: struck(
      line(
        'C2 C2 D#2 C2',
        'C3 C2 A#1 C2',
        'C2 G2 C2 F2',
        'C2 D#2 C2 A#1',
        'C2 C2 D#2 C2',
        'C3 C2 A#1 C2',
        'G#2 G2 C2 F#2',
        'C2 A#1 B1 C2'
      ),
      '1234 5678 7654 3212 2345 6787 8765 4321'
    ),
    steps: [
      step(
        'Resonance first',
        'filter',
        'RES high, ENV low: the touch does the work that ENV would do.',
        vcf(150, 8, 2.5)
      ),
      patch(
        'A dial for every note',
        'VELOCITY into VCF CV.',
        TOUCH,
        undefined,
        'the line swelling and shrinking though no slider moves.'
      ),
      step('One wave', 'mixer', 'A square, for a hollow kind of acid.', {
        ...mix({ pulse: 9 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 0,
      }),
      step('Quick notes', 'env', 'No sustain.', adsr(0, 0.18, 0, 0.06)),
      step('Slippery', 'glide', 'A very short GLIDE.', {
        'porta.mode': 'on',
        'porta.time': glide(0.025),
      }),
    ],
    context: { 'vcf.freq': 'In this sound: the tone of the lightest note. The song lifts it.' },
    tweaks: [
      turn('vcf.freq', 'Ride FREQ from 3.6 up to 5.5', 'The whole slope moves up together.'),
      turn('vcf.env', 'Raise ENV to 7', 'The envelope takes over and the shades are lost.'),
    ],
  },
  {
    id: 'ms1-fretless',
    name: 'Fretless',
    ref: 'The fretless bass guitar: a slide into every note and a tone that depends on the finger',
    artist: 'Jazz fusion',
    tags: ['bass', 'velocity', 'glide'],
    level: 2,
    blurb: 'It slides into its notes and says “mwah” when you dig in.',
    how: 'Without frets a string buzzes softly against the wood, and the harder it is plucked the longer it sings. Here the triangle is the string and the sawtooth is the buzz. An envelope with a slight attack opens the filter just after the pluck, which is the “mwah”, and VELOCITY decides how far. GLIDE does the sliding. The MS-1’s slides on every note or on none, so it is short enough not to get in the way.',
    bpm: 88,
    riff: struck(
      line(
        'A1:4 . . .',
        '. . E2:2 .',
        'G2:4 . . .',
        '. . E2 F#2',
        'G2:2 . D2:2 .',
        'B1:4 . . .',
        '. . C2:2 .',
        'D2:2 . G1:2 .'
      ),
      '85735645375'
    ),
    steps: [
      step(
        'String and buzz',
        'mixer',
        'Mostly triangle, with a little sawtooth.',
        mix({ tri: 9, saw: 4 })
      ),
      patch('The finger', 'VELOCITY into VCF CV, so a firm pluck is a brighter one.', TOUCH),
      step(
        '“Mwah”',
        'filter',
        'FREQ low and ENV up, with some RES to give the vowel a shape.',
        vcf(110, 4.5, 3.5, 3)
      ),
      step(
        'Open late',
        'env',
        'A slight attack puts the vowel just after the pluck.',
        adsr(0.03, 0.5, 4, 0.12),
        'each note opening its mouth a moment after it starts.'
      ),
      step('Take the frets out', 'glide', 'GLIDE on, for about a tenth of a second.', {
        'porta.mode': 'on',
        'porta.time': glide(0.1),
      }),
    ],
    context: { 'porta.time': 'In this sound: the slide of the left hand.' },
    tweaks: [
      turn('porta.mode', 'Turn GLIDE off', 'The frets are back.'),
      turn('env.attack', 'Raise A to 5', 'A slower “mwah”, almost a bowed note.'),
    ],
  },
  // ── Other sockets ──
  {
    id: 'ms1-trapdoor',
    name: 'Trapdoor',
    ref: 'GATE OUT patched to VCF CV IN: bright while the key is down, dark the instant it is up',
    artist: 'French house',
    tags: ['bass', 'patched', 'house'],
    level: 2,
    blurb: 'Let go of the key and the floor opens under the note.',
    how: 'GATE OUT is 10 volts while a note is on and nothing when it is off. In VCF CV IN that holds the filter six octaves above where FREQ is set, for exactly as long as your finger is down. Lift it, and the filter drops at once, though the note is still fading. You get a hard, bright front and a soft, dark tail, and how long each lasts is up to your hand.',
    bpm: 124,
    riff: line(
      'D2:2 . . D2',
      '. F2:3 . .',
      'D2 . A1:2 .',
      'C2 . . C#2',
      'D2:2 . . D2',
      '. A2:3 . .',
      'G2 . F2:2 .',
      'C2 . A1:2 .'
    ),
    steps: [
      step('A dark cellar', 'filter', 'FREQ very low, with nothing else moving it.', vcf(38, 3, 0)),
      step(
        'A long way to fade',
        'env',
        'High sustain and a release long enough to hear the dark.',
        adsr(0, 0.3, 8, 0.45)
      ),
      patch(
        'Hang the trapdoor',
        'GATE OUT into VCF CV.',
        [['j.gate_out', 'j.vcf_cv']],
        undefined,
        'a bright note with a dull thud after it.'
      ),
      step('A bright note to drop', 'mixer', 'Sawtooth and sub.', {
        ...mix({ saw: 8, sub: 6 }),
        'sub.wave': 'oct1_square',
      }),
    ],
    context: { 'env.release': 'In this sound: the depth of the cellar.' },
    tweaks: [
      turn('env.release', 'Lower R to 2', 'No cellar: the note just stops.'),
      turn('vcf.freq', 'Ride FREQ from 1.8 up to 4', 'The daylight reaches further down.'),
    ],
  },
  {
    id: 'ms1-steeper-than-the-keys',
    name: 'Steeper Than the Keys',
    ref: 'CV OUT patched to VCF CV IN with KYBD at 10, so the filter climbs further than the notes do',
    artist: 'Electro-disco',
    tags: ['bass', 'patched', 'octaves'],
    level: 3,
    blurb: 'The low notes wear slippers. The high ones wear tap shoes.',
    how: 'KYBD at 10 opens the filter by an octave for each octave you play, so every note has the same tone. That is as far as the slider goes. CV OUT carries the pitch of the note as a voltage, and VCF CV IN adds it on top: six tenths of an octave more. Now the filter gains on the keys. In an octave bass the lower note is a dull thump and the upper one a bright slap, as if two players had split the part between them. The voltage is nothing at middle C and falls below it, so FREQ has to be set high.',
    bpm: 120,
    riff: line(
      'D1:2 . D2 .',
      'D1 D1 D2 .',
      'F1:2 . F2 .',
      'F1 F1 D#2 F2',
      'G1:2 . G2 .',
      'G1 G1 G2 .',
      'A#1:2 . A#2 .',
      'A1 A1 G2 A2'
    ),
    steps: [
      step('Two waves', 'mixer', 'Sawtooth and pulse.', {
        ...mix({ saw: 8, pulse: 6 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 3,
      }),
      step(
        'As far as the slider goes',
        'filter',
        'KYBD at 10, with FREQ well up.',
        vcf(2600, 4, 1.5, 10),
        'low notes and high ones with one tone between them.'
      ),
      patch(
        'And a bit further',
        'CV OUT into VCF CV.',
        [['j.cv_out', 'j.vcf_cv']],
        undefined,
        'the low notes gone dark while the high ones keep their edge.'
      ),
      step('Quick feet', 'env', 'Short, with a little held.', adsr(0, 0.18, 2.5, 0.05)),
    ],
    context: { 'vcf.freq': 'In this sound: the tone at middle C. Every note below it is darker.' },
    tweaks: [
      turn('vcf.freq', 'Ride FREQ from 6.5 up to 9', 'The slippers come off.'),
      turn(
        'vcf.kybd',
        'Lower KYBD to 4',
        'Slider and cable now make one octave for one octave, and the two players turn into one.'
      ),
    ],
  },
  // ── The LFO past 30 Hz ──
  {
    id: 'ms1-chainsaw-bass',
    name: 'Chainsaw Bass',
    ref: 'LFO RATE on M, with the filter opened and shut about fifty times a second',
    artist: 'Hardcore techno',
    tags: ['bass', 'lfo', 'aggressive'],
    level: 2,
    blurb: 'A saw that idles at one speed, whatever wood you push through it.',
    how: 'At six a second an LFO on the filter is a wobble. At fifty the ear cannot follow it, and it becomes a second, very low tone stuck to the first. It does not follow the keys as filter FM does, so its buzz sits differently against every note: rough against one, almost smooth against another. That is why it sounds like a machine with an engine and not like a growling note.',
    bpm: 160,
    riff: line(
      'F1:2 . F1:2 .',
      'F1:2 . G#1:2 .',
      'F1:2 . F1:2 .',
      'C2:2 . B1:2 .',
      'F1:2 . F1:2 .',
      'F1:2 . D#1:2 .',
      'G#1:2 . G#1:2 .',
      'G1:2 . E1:2 .'
    ),
    steps: [
      step('A rough block', 'mixer', 'Sawtooth and pulse.', {
        ...mix({ saw: 9, pulse: 6 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 5,
      }),
      step(
        'Start the engine',
        'lfo',
        'LFO RATE on M and the slider near the top, past anything an SH-101’s LFO can do.',
        { ...lfoAt(52), 'mod.waveform': 'triangle', 'vcf.mod': 6.5 },
        'a wobble so fast that it has become a buzz.'
      ),
      step('Bite', 'filter', 'FREQ in the lower middle.', vcf(480, 5, 2)),
      step('Push', 'env', 'Held firmly, and cut clean.', adsr(0, 0.2, 7, 0.04)),
    ],
    context: { 'lfo.rate': 'In this sound: the engine’s speed. The song revs it.' },
    tweaks: [
      turn('lfo.rate', 'Ride LFO/CLK RATE from 6.5 up to 10', 'The engine revving.'),
      turn('lfo.range', 'Move LFO RATE to L', 'Half the speed: you can nearly count the teeth.'),
    ],
  },
  {
    id: 'ms1-long-pipe',
    name: 'Breath Through a Long Pipe',
    ref: 'The didgeridoo: one low note, with the player’s voice buzzing inside it',
    artist: 'Didgeridoo',
    tags: ['bass', 'drone', 'acoustic'],
    level: 2,
    blurb: 'One note, and all the music is in the mouth.',
    how: 'A didgeridoo plays more or less one pitch. The player hums and growls into it while blowing, and the hum rubs against the pipe’s own note. The fast LFO on the filter is that hum: at forty a second or so it is a second tone, close to the pipe’s and never quite agreeing with it. The slow movements of the mouth are FREQ, which is yours to ride.',
    bpm: 92,
    riff: line(
      'D1:6 . . .',
      '. . D1:2 .',
      'D1:3 . . D1:3',
      '. . D1:2 .',
      'D1:6 . . .',
      '. . D1:2 .',
      'D1:2 . D1:2 .',
      'D1:4 . . .'
    ),
    steps: [
      step(
        'The pipe',
        'mixer',
        'Sawtooth and triangle, with a breath of noise.',
        mix({ saw: 6, tri: 8, noise: 1 })
      ),
      step('The mouth', 'filter', 'RES up, so moving FREQ makes vowels.', vcf(330, 6, 0)),
      step(
        'The hum inside',
        'lfo',
        'LFO RATE on M, at a little over forty a second.',
        { ...lfoAt(43), 'mod.waveform': 'triangle', 'vcf.mod': 4 },
        'a burr in the note, like a voice in a tube.'
      ),
      step('Blow', 'env', 'A soft start, and no gap to speak of.', adsr(0.03, 0.3, 9, 0.08)),
    ],
    context: { 'vcf.freq': 'In this sound: the shape of the player’s mouth. The song moves it.' },
    tweaks: [
      turn('vcf.freq', 'Move FREQ slowly between 3.5 and 6', 'Vowels: “oo”, “oh”, “ah”.'),
      turn('vcf.mod', 'Lower VCF MOD to 0', 'The player stops humming.'),
    ],
  },
  {
    id: 'ms1-razor-wire',
    name: 'Razor Wire',
    ref: 'The LFO sweeping the pulse width a hundred times a second',
    artist: 'Big beat',
    tags: ['bass', 'pwm', 'metallic'],
    level: 2,
    blurb: 'A pulse wave whose edges will not keep still. Do not touch.',
    how: 'Sweep a pulse width once a second and it shimmers. Sweep it a hundred times a second and the shimmer goes too fast to hear as movement: it becomes extra tones, spaced a hundred cycles apart above and below every harmonic. They seldom fit the note, so the wave sounds barbed. A touch of the same LFO on the filter rubs salt in.',
    bpm: 114,
    riff: line(
      'G1:2 . G1 .',
      '. A#1 . G1',
      '. G1 . F2',
      'D2 . C2 .',
      'G1:2 . G1 .',
      '. A#1 . C2',
      '. C#2 . C2',
      'A#1 . F1 F#1'
    ),
    steps: [
      step('Only the pulse', 'mixer', 'With the sub square below it to hold it down.', {
        ...mix({ pulse: 9, sub: 6 }),
        'sub.wave': 'oct1_square',
      }),
      step(
        'Slow, to begin with',
        'osc',
        'PULSE WIDTH on LFO, well up.',
        {
          'vco.pwm_mode': 'lfo',
          'vco.pw': 8.5,
          ...lfoAt(1),
        },
        'an ordinary, pleasant shimmer.'
      ),
      step(
        'Now a hundred a second',
        'lfo',
        'LFO RATE on H. VCF MOD goes up a little too.',
        { ...lfoAt(100), 'mod.waveform': 'triangle', 'vcf.mod': 2 },
        'the shimmer hardening into wire.'
      ),
      step(
        'Keep the bottom',
        'filter',
        'Half-open, with a push from the envelope.',
        vcf(500, 3, 3.5)
      ),
      step('Snap', 'env', 'A short decay to a low sustain.', adsr(0, 0.22, 3, 0.05)),
    ],
    context: { 'vco.pw': 'In this sound: how sharp the barbs are. The song rides it.' },
    tweaks: [
      turn('vco.pw', 'Ride PULSE WIDTH from 2 up to 10', 'Smooth cable to razor wire.'),
      turn('lfo.range', 'Move LFO RATE to L', 'A quarter of the speed: wire to flutter.'),
    ],
  },
  // ── The pulse ──
  {
    id: 'ms1-growl-turns-over',
    name: 'The Growl Turns Over',
    ref: 'FM SOURCE on the pulse while the LFO sweeps its width: the shape of the shake is what changes',
    artist: 'Dubstep',
    tags: ['bass', 'fm', 'pwm'],
    level: 3,
    blurb: 'A growl that rolls over in its sleep.',
    how: 'The pulse is not in the mixer at all. It is only shaking the filter. But PULSE WIDTH still shapes it, and with the switch on LFO its width is always changing: at one moment it holds the filter open for half of every cycle, at the next for only a sliver. FM AMOUNT has not moved, yet the growl goes from fat to thin and back. It is a way of moving FM that leaves the cutoff alone.',
    bpm: 140,
    riff: line(
      'E1:8 . . .',
      '. . . .',
      'G1:4 . . .',
      'E1:4 . . .',
      'D1:8 . . .',
      '. . . .',
      'A1:4 . . .',
      'G1:2 . D#1:2 .'
    ),
    steps: [
      step('Sawtooth only', 'mixer', 'PULSE stays at 0. A little sub for the floor.', {
        ...mix({ saw: 9, sub: 3 }),
        'sub.wave': 'oct1_square',
      }),
      step('Growl', 'mod', 'FM SOURCE on the pulse, deep.', fm('pulse', 7.6)),
      step('A place to growl', 'filter', 'FREQ low, RES up.', vcf(240, 5.5, 0, 4)),
      step(
        'Roll it over',
        'osc',
        'PULSE WIDTH on LFO, all the way up, with the LFO at about one sweep in two seconds.',
        { 'vco.pwm_mode': 'lfo', 'vco.pw': 10, ...lfoAt(0.6), 'vcf.mod': 0 },
        'the growl thinning and fattening on a held note.'
      ),
      step('Hold', 'env', 'Full, and steady.', adsr(0.004, 0.3, 9, 0.1)),
    ],
    context: {
      'vco.pw': 'In this sound: how far the growl rolls. You never hear the pulse itself.',
    },
    tweaks: [
      turn(
        'vco.pwm_mode',
        'Move the PULSE WIDTH switch to MAN and turn the slider',
        'You are doing the rolling now.'
      ),
      turn('lfo.rate', 'Ride LFO/CLK RATE from 3 up to 7', 'Turning over, then thrashing about.'),
    ],
  },
  {
    id: 'ms1-pinch-and-punch',
    name: 'Pinch and Punch',
    ref: 'The envelope narrowing the pulse while accents open the filter',
    artist: 'Electro-funk',
    tags: ['bass', 'pwm', 'accent'],
    level: 2,
    blurb: 'Every note is pinched. Some are punched as well.',
    how: 'Two different things happen to these notes. The envelope is on PULSE WIDTH, so each one starts thin and fills out, whether it is hard or soft. The accent is on the filter, so only the hard ones flash bright. Because one works on the wave and the other on the filter, they do not fight. You can turn either down and the other still works.',
    bpm: 110,
    riff: line(
      'C2! . C2 .',
      'D#2 C2 . A#1!',
      '. C2 . C2',
      'F2! . D#2 .',
      'C2! . C2 .',
      'G2 F2 . D#2!',
      '. C2 . A#1',
      'G1 A#1! . B1'
    ),
    steps: [
      step('Pulse and a floor', 'mixer', 'The pulse with the sub square.', {
        ...mix({ pulse: 9, sub: 4 }),
        'sub.wave': 'oct1_square',
      }),
      step('The pinch', 'osc', 'PULSE WIDTH on ENV, nearly all the way.', {
        'vco.pwm_mode': 'env',
        'vco.pw': 9,
      }),
      step(
        'A quick pinch',
        'env',
        'The decay is how long it lasts.',
        adsr(0, 0.19, 1.5, 0.05),
        'a thin start and a round finish to each note.'
      ),
      step(
        'Leave room for the punch',
        'filter',
        'Part-closed, with only a touch of ENV.',
        { ...vcf(420, 3.5, 1), 'kbd.accent': false },
        'the hard notes flashing.'
      ),
    ],
    context: {
      'vco.pw': 'In this sound: the pinch. The punch is in how hard the notes are played.',
    },
    tweaks: [
      turn('vco.pw', 'Lower PULSE WIDTH to 0', 'No pinch, all punch.'),
      turn('vcf.freq', 'Raise FREQ to 9', 'No punch, all pinch.'),
    ],
  },
  // ── One held key ──
  {
    id: 'ms1-dancehall-pump',
    name: 'Digital Pump',
    ref: 'The LFO on the envelope, striking a held triangle in eighth notes',
    artist: 'Digital dancehall',
    tags: ['bass', 'triangle', 'reggae'],
    level: 1,
    blurb: 'Hold a key down and it bounces by itself, soft as a tennis ball.',
    how: 'With the envelope switch on LFO, the LFO strikes the note over and over while a key is held. The hand only has to change the note. A new key starts the LFO again, so the first bounce always lands with your finger. Two strikes to the beat is an eighth-note pump. A triangle keeps it round, and each strike has a small knock on the front from the filter.',
    bpm: 90,
    riff: line(
      'D2:7 . . .',
      '. . . .',
      'A1:4 . . .',
      'C2:4 . . .',
      'G1:7 . . .',
      '. . . .',
      'A#1:4 . . .',
      'A1:4 . . .'
    ),
    steps: [
      step('A round wave', 'mixer', 'Triangle, with some pulse for the knock.', {
        ...mix({ tri: 10, pulse: 4 }),
        'vco.pwm_mode': 'man',
        'vco.pw': 2,
      }),
      step(
        'Let the LFO strike it',
        'env',
        'The switch under the envelope on LFO, with LFO/CLK RATE at three strikes a second: two to the beat.',
        { 'env.trigger': 'lfo', 'lfo.range': 'low', 'lfo.rate': clock(90, 2) },
        'one held key, bouncing.'
      ),
      step('Shape the bounce', 'env', 'Gone before the next strike.', adsr(0, 0.22, 0, 0.1)),
      step('The knock', 'filter', 'A low filter with a quick push.', vcf(150, 2.5, 4)),
    ],
    context: { 'lfo.rate': 'In this sound: the rhythm. Two strikes to a beat of 90.' },
    tweaks: [
      turn('lfo.rate', 'Raise LFO/CLK RATE to 7.2', 'Twice as many bounces.'),
      turn('env.decay', 'Raise D to 7', 'A heavier ball.'),
    ],
  },
  {
    id: 'ms1-first-one-hardest',
    name: 'The First One Hits Hardest',
    ref: 'An accent under a held key that the LFO is striking, so each group of strikes starts bright and fades',
    artist: 'Electroclash',
    tags: ['bass', 'accent', 'gated'],
    level: 3,
    blurb: 'You press once, hard. It hits four times, each a bit further away.',
    how: 'The LFO does the striking, four to the beat, but an accent belongs to the key. It starts when you press and has mostly gone within half a second, however many times the LFO strikes in that time. So the first strike is bright, the next less so, and the rest are plain. Press again, hard or soft, and you decide whether the next group gets the same. No SH-101 can do it, because its LFO strikes are all alike.',
    bpm: 126,
    riff: line(
      'E1:4! . . .',
      'E1:4 . . .',
      'G1:3! . . E1:5!',
      '. . . .',
      'E1:4! . . .',
      'D1:4 . . .',
      'A1:3! . . G1:3!',
      '. . B1:2! .'
    ),
    steps: [
      step(
        'Strike four to the beat',
        'env',
        'The switch on LFO, and the LFO at 8.4 a second.',
        { 'env.trigger': 'lfo', 'lfo.range': 'low', 'lfo.rate': clock(126, 4) },
        'a held key turning into sixteenths.'
      ),
      step('Short strikes', 'env', 'No sustain.', adsr(0, 0.11, 0, 0.05)),
      step('Dark, with an edge', 'filter', 'RES high, FREQ low and some ENV.', {
        ...vcf(150, 6.5, 3),
        'kbd.accent': false,
      }),
      step(
        'Rough waves',
        'mixer',
        'Sawtooth and pulse.',
        { ...mix({ saw: 9, pulse: 6 }), 'vco.pwm_mode': 'man', 'vco.pw': 3 },
        'groups that begin with a bright strike and settle.'
      ),
    ],
    context: { 'kbd.accent': 'In this sound: off. Each key pressed hard starts one bright group.' },
    tweaks: [
      turn(
        'vcf.res',
        'Ride RES from 4 up to 8.5',
        'The first strike of each group begins to yelp.'
      ),
      turn('kbd.accent', 'Press ACCENT', 'The soft keys start bright groups too.'),
    ],
  },
  {
    id: 'ms1-purr',
    name: 'Purr',
    ref: 'The envelope struck by the LFO at 24 a second: too fast for a rhythm, too slow for a note',
    artist: 'Deep house',
    tags: ['bass', 'gated', 'soft'],
    level: 2,
    blurb: 'A bass with a cat asleep on it.',
    how: 'Slow the LFO’s strikes down and you can count them. Speed them up past thirty or so and they turn into a tone. In between is a narrow place where they are neither, and the note purrs. The decay is longer than the time between strikes, so the sound never gets as far as silence. It is a flutter in the level and not a row of notes.',
    bpm: 118,
    riff: line(
      '. . F1:3 .',
      '. . G#1:2 .',
      '. . C2:4 .',
      '. . . .',
      '. . F1:3 .',
      '. . D#1:2 .',
      '. . C#1:4 .',
      '. . E1:2 .'
    ),
    steps: [
      step('Soft waves', 'mixer', 'Triangle and sub.', {
        ...mix({ tri: 9, sub: 5, saw: 2 }),
        'sub.wave': 'oct1_square',
      }),
      step(
        'Find the purr',
        'env',
        'The switch on LFO, with the LFO at 24 a second.',
        { 'env.trigger': 'lfo', ...lfoAt(24) },
        'a flutter that is almost a pitch.'
      ),
      step(
        'Do not let it stop',
        'env',
        'A decay longer than the gap between strikes.',
        adsr(0.004, 0.14, 2, 0.12)
      ),
      step(
        'Warm fur',
        'filter',
        'FREQ low, and a little ENV so the tone flutters with the level.',
        vcf(260, 2, 2.5)
      ),
    ],
    context: { 'env.decay': 'In this sound: how deep the flutter is. Shorter is rougher.' },
    tweaks: [
      turn('lfo.rate', 'Ride LFO/CLK RATE from 8 up to 10', 'The cat wakes up a little.'),
      turn('env.decay', 'Lower D to 3.5', 'The purr gets claws.'),
    ],
  },
  // ── The triangle ──
  {
    id: 'ms1-church-pedal',
    name: 'Organ Pedals',
    ref: 'The soft bass pipes of a church organ, played with the feet',
    artist: 'Church organ',
    tags: ['bass', 'triangle', 'organ'],
    level: 1,
    blurb: 'More of a pressure than a sound, and then you miss it when it stops.',
    how: 'The largest pipes of an organ give a nearly pure tone, and organists play one set an octave under another for weight. The triangle is one pipe and the sub-oscillator is the other, and the filter takes the corners off the sub’s square. There is no filter movement, and no decay. A pipe is either blown or it is not.',
    bpm: 66,
    riff: line(
      'C2:4 . . .',
      'G1:4 . . .',
      'A1:4 . . .',
      'E1:4 . . .',
      'F1:4 . . .',
      'D2:2 . C2:2 .',
      'B1:4 . . .',
      'G1:4 . . .'
    ),
    steps: [
      step('Two pipes', 'mixer', 'Triangle, and the sub square an octave under it.', {
        ...mix({ tri: 9, sub: 5 }),
        'sub.wave': 'oct1_square',
      }),
      step(
        'Take the corners off',
        'filter',
        'FREQ low and everything else at 0, with KYBD half-way so the low pipes stay as clear.',
        vcf(200, 0, 0, 5)
      ),
      step(
        'Wind',
        'env',
        'The air takes a moment to reach a big pipe, and a moment to leave.',
        adsr(0.06, 0.1, 10, 0.2),
        'notes that arrive and do not strike.'
      ),
    ],
    context: { 'mix.sub': 'In this sound: the bigger of the two pipes.' },
    tweaks: [
      turn(
        'sub.wave',
        'Move the SUB OSC switch to two octaves down',
        'A cathedral’s longest pipe, if your speakers can manage it.'
      ),
      turn(
        'mix.tri',
        'Lower TRIANGLE to 0',
        'Only the lower pipe, and the tune gets hard to follow.'
      ),
    ],
  },
  {
    id: 'ms1-console-bass',
    name: 'Console Bass',
    ref: 'The triangle channel of 1980s game consoles, which had no volume control',
    artist: 'Chiptune',
    tags: ['bass', 'triangle', '80s'],
    level: 1,
    blurb: 'On or off, and off again. It has saved the world many times.',
    how: 'Some early consoles had one channel that played a triangle, and it could only be on or off: no fades, no accents. Composers used it for bass and wrote busy lines, since rhythm was the one thing they could control. The VCA on GATE gives the MS-1 the same limits. There is no filter to set either. Everything you hear is in the notes and how short they are.',
    bpm: 150,
    riff: line(
      'C2 . C3 C2',
      'G1 . G2 .',
      'A1 . A2 A1',
      'E2 . E1 .',
      'F1 . F2 F1',
      'C2 . C3 .',
      'G1 G2 G1 G2',
      'B1 . D2 .'
    ),
    steps: [
      step('One wave', 'mixer', 'The triangle, and nothing else.', mix({ tri: 10 })),
      step('No filter', 'filter', 'FREQ all the way up.', {
        'vcf.freq': 10,
        'vcf.res': 0,
        'vcf.env': 0,
        'vcf.kybd': 0,
      }),
      step(
        'On or off',
        'amp',
        'The VCA switch on GATE. The four envelope sliders now do nothing at all.',
        { 'vca.mode': 'gate' },
        'square-cornered notes with a tiny click at each end.'
      ),
    ],
    context: { 'vca.mode': 'In this sound: on GATE, so a note is either there or not.' },
    tweaks: [
      turn(
        'vca.mode',
        'Move VCA back to ENV and raise R to 5',
        'Much smoother, and no longer a console.'
      ),
      turn('mix.tri', 'Swap TRIANGLE for SAW', 'Far more buzz than the old channel could give.'),
    ],
  },
  // ── Random ──
  {
    id: 'ms1-broken-machines',
    name: 'A Room of Broken Machines',
    ref: 'GATE OUT into EXT CLK IN and RANDOM on a filter full of FM: each note lands on a different machine',
    artist: 'IDM',
    tags: ['bass', 'random', 'fm'],
    level: 3,
    blurb: 'You play the bass line. The room decides what plays it.',
    how: 'With a lot of FM, a small move of the cutoff does not make a sound brighter, it makes it a different sound: a motor, a bark, a drip. The cable gives RANDOM a new value each time a note starts, and VCF MOD hands it to the cutoff. So every note gets one of those sounds at random and keeps it until the next. The pitches are yours, and they stay in tune throughout.',
    bpm: 96,
    riff: line(
      'C2:2 . . G1',
      '. C2 . D#2',
      '. . F2:2 .',
      'C2 . F#1 G1',
      'C2:2 . . G2',
      '. A#1 . C2',
      '. . G#1:2 .',
      'G1 . D2 B1'
    ),
    steps: [
      step('Sawtooth', 'mixer', 'With some sub.', {
        ...mix({ saw: 9, sub: 4 }),
        'sub.wave': 'oct1_square',
      }),
      step(
        'Fill the filter with FM',
        'mod',
        'FM SOURCE on the square two octaves down.',
        fm('sub2', 7)
      ),
      patch(
        'One throw for each note',
        'GATE OUT into EXT CLK, so RANDOM moves on when a note starts and not with the LFO.',
        [['j.gate_out', 'j.ext_clk']],
        { 'mod.waveform': 'random', 'vcf.mod': 5 },
        'a new machine on every note.'
      ),
      step(
        'In the middle of the room',
        'filter',
        'FREQ where there are strange things on both sides.',
        vcf(380, 5.5, 2, 4)
      ),
      step('Short jobs', 'env', 'A medium decay.', adsr(0, 0.24, 2.5, 0.06)),
    ],
    context: {
      'vcf.mod':
        'In this sound: how many machines there are in the room. The song opens the door wider.',
    },
    tweaks: [
      turn(
        'vcf.mod',
        'Ride VCF MOD from 1 up to 8',
        'One machine, then several, then the whole factory.'
      ),
      turn(
        'vcf.fm_amount',
        'Lower FM AMOUNT to 0',
        'The machines are mended: only bright and dark are left.'
      ),
    ],
  },
];
