/**
 * More of the Minimoog's own patches (`f-library-blueprint` t-489), a group for each thing it does that few others do:
 * the pitch wheel, the GLIDE switch, touch, Oscillator 3 and the filter contour on the mod wheel, feedback, and three
 * oscillators tuned apart. The last group is played on the filter by hand. `left-hand.ts` holds the first ten; the
 * songs are in `songs.ts`.
 */
import type { ControlValues } from '@/lib/app/synths/contract';
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { touched } from '@/scripts/app/sounds/minimoog-model-d/left-hand';
import { lfoAt } from '@/scripts/app/sounds/model-d/lane-sounds';
import { beatRiff } from '@/scripts/app/sounds/riff-songs';

/** An oscillator in the mixer: its range, wave, FREQUENCY and level. */
const osc = (
  n: 1 | 2 | 3,
  range: string,
  wave: string,
  level: number,
  freq = 0
): ControlValues => ({
  [`osc${n}.range`]: range,
  [`osc${n}.wave`]: wave,
  ...(n > 1 && { [`osc${n}.freq`]: freq, [`mix.osc${n}On`]: true }),
  [`mix.osc${n}`]: level,
});
/** Both contours, as attack, decay and sustain. */
const contours = (f: [number, number, number], a: [number, number, number]): ControlValues => ({
  'fenv.attack': f[0],
  'fenv.decay': f[1],
  'fenv.sustain': f[2],
  'aenv.attack': a[0],
  'aenv.decay': a[1],
  'aenv.sustain': a[2],
});
/** The filter: CUTOFF FREQUENCY, EMPHASIS, AMOUNT OF CONTOUR. */
const filter = (cutoff: number, emphasis: number, contour: number): ControlValues => ({
  'filter.cutoff': cutoff,
  'filter.emphasis': emphasis,
  'filter.contour': contour,
});

export const TWO_HANDS: SoundSpec[] = [
  // ── The pitch wheel ──
  {
    id: 'mm-dive-bomb',
    name: 'Dive Bomb',
    ref: 'A screaming, overdriven lead whose last note is thrown off a cliff by the pitch wheel',
    artist: 'Hard rock',
    tags: ['fx', 'lead', 'pitch-wheel', '80s'],
    level: 2,
    blurb: 'A snarling lead that ends each line by falling a fifth.',
    how: 'A guitarist drops a note by slackening every string at once. Here the pitch wheel does it: hold the last note and pull the wheel all the way back, and the note falls a fifth, growling as it goes. Feedback through the external input gives the tone its teeth, so the bottom of the dive is as loud as the top.',
    bpm: 132,
    riff: beatRiff('E4*0.5 G4*0.5 A4*0.5 B4*0.5 D5*1 B4*1 A4*0.5 G4*0.5 E4*3~2.5'),
    steps: [
      {
        title: 'Two raw sawtooths',
        module: 'osc',
        why: 'The note and its octave above, a shade apart. VOLUME at 6, since it feeds the next step.',
        set: { ...osc(1, '8', 'saw', 7), ...osc(2, '4', 'saw', 5, 0.07), 'out.volume': 6 },
        listen: 'a bright, plain buzz.',
      },
      {
        title: 'Give it teeth',
        module: 'mixer',
        why: 'EXTERNAL INPUT on with nothing in its socket, so the sound is fed back into the mixer.',
        set: { 'mix.extOn': true, 'mix.ext': 5 },
        listen: 'the buzz thickening into a snarl.',
      },
      {
        title: 'Nasal, and never fading',
        module: 'filter',
        why: 'A raised EMPHASIS gives the fall a vowel to drag down with it. The loudness holds for as long as the key does, and with the DECAY switch off it stops dead when you let go, so nobody hears the wheel spring back.',
        set: {
          ...filter(0.6, 4.5, 2),
          'filter.kbd1': true,
          ...contours([0, 4, 6], [0, 3, 10]),
          'env.decay': false,
        },
        listen: 'hold a note and pull the pitch wheel right back.',
      },
    ],
    context: {
      'mix.ext':
        'The teeth. The feedback falls with the pitch, so the growl deepens on the way down.',
      'aenv.sustain': 'Full, so the note is still loud at the bottom of the dive.',
    },
    tweaks: [
      {
        id: 'mix.ext',
        try: 'Turn EXTERNAL INPUT VOLUME to 8 and pull the pitch wheel back',
        hear: 'The dive tears itself apart on the way down.',
      },
      {
        id: 'filter.emphasis',
        try: 'Raise EMPHASIS to 7',
        hear: 'The fall whistles, more bomb than guitar.',
      },
    ],
  },
  {
    id: 'mm-brass-fall',
    name: 'Section Falls',
    ref: 'A punchy horn-section line whose last note drops away on the pitch wheel, as big-band brass does',
    artist: 'Big band',
    tags: ['brass', 'swing', 'pitch-wheel', '70s'],
    level: 2,
    blurb: 'Tight horn stabs, and a lazy fall off the end of the line.',
    how: 'Brass players end a loud note by letting it slide down as they run out of breath. It is called a fall. The stabs here are three sawtooths and a filter that opens just after the note begins. The fall is the pitch wheel, pulled back slowly at first and then faster. Let go of the key before you let go of the wheel.',
    bpm: 124,
    riff: beatRiff(
      'G4*0.5~0.3 -*0.5 G4*0.25 A#4*0.75~0.6 C5*0.5~0.3 A#4*0.5~0.3 G4*1~0.8 F4*0.5~0.3 G4*0.5~0.3 A#4*0.5~0.3 D5*2.5~1.9'
    ),
    steps: [
      {
        title: 'Three horns',
        module: 'osc',
        why: 'Three sawtooths, one a little sharp and one a little flat, are a small section.',
        set: {
          ...osc(1, '8', 'saw', 6.5),
          ...osc(2, '8', 'saw', 6, 0.09),
          ...osc(3, '8', 'saw', 6, -0.1),
        },
        listen: 'a broad, slightly sour unison.',
      },
      {
        title: 'Blow',
        module: 'filter',
        why: 'A short attack on the filter contour: the note starts closed and opens at once, as air meets lip.',
        set: {
          ...filter(-1, 1.5, 5),
          'filter.kbd1': true,
          ...contours([1.1, 3.4, 4.5], [0.4, 1.6, 9]),
        },
        listen: '"bwap" on each short note. Pull the pitch wheel back on the long one.',
      },
    ],
    context: {
      'osc2.freq': 'Sharp by a hair. Real sections are never quite in tune.',
      'fenv.attack': 'The time it takes the air to arrive.',
    },
    tweaks: [
      {
        id: 'fenv.attack',
        try: 'Lengthen the filter’s ATTACK TIME to 3, and use the pitch wheel on the last note',
        hear: 'The section is tired, and the fall suits it better.',
      },
      {
        id: 'mix.osc3',
        try: 'Take Oscillators 2 and 3 out',
        hear: 'One player, and a lonely fall.',
      },
    ],
  },
  {
    id: 'mm-meend',
    name: 'Meend',
    ref: 'A buzzing plucked string that is pulled up through the notes of a raga after it is struck',
    artist: 'Raga',
    tags: ['strings', 'pluck', 'pitch-wheel', 'world'],
    level: 3,
    blurb: 'One pluck, and then three notes out of it.',
    how: 'A sitar player plucks a string once and then pulls it sideways across the fret, so one stroke sings several notes. That pull is called meend. The Minimoog has it on the pitch wheel. Strike the key, then push up a semitone, a tone or more while the string is still ringing. A long decay leaves you time, and a narrow pulse with a resonant filter gives the buzz of the bridge.',
    bpm: 72,
    riff: beatRiff('D4*2 G4*1 F#4*1 D#4*2 D4*2'),
    steps: [
      {
        title: 'A string and its bridge',
        module: 'osc',
        why: 'The narrow pulse is thin and wiry. A quiet sawtooth an octave up is the buzz of the bridge.',
        set: { ...osc(1, '8', 'narrow', 8), ...osc(2, '4', 'saw', 3, 0.04) },
        listen: 'a reedy, wiry tone.',
      },
      {
        title: 'A drone underneath',
        module: 'osc',
        why: 'Oscillator 3 off the keyboard, tuned to D by ear, sounds with every note whatever key is down.',
        set: { ...osc(3, '16', 'tri', 3.5, 0.39), 'osc3.kbd': false },
        listen:
          'a soft, fixed note under each pluck. Turn Oscillator 3’s FREQUENCY until it agrees with a D.',
      },
      {
        title: 'Pluck it once',
        module: 'env',
        why: 'The filter snaps shut quickly and the loudness takes much longer, so there is a string left to bend.',
        set: {
          ...filter(-0.4, 5.5, 4.5),
          'filter.kbd1': true,
          'filter.kbd2': true,
          ...contours([0, 4.2, 2], [0, 7, 0]),
        },
        listen:
          'a bright pluck and a long, nasal ring. Push the pitch wheel up a little while it rings.',
      },
    ],
    context: {
      'aenv.decay': 'Long, because the tune is made after the pluck.',
      'osc3.kbd': 'Off, so the drone stays put while the keys and the pitch wheel move.',
    },
    tweaks: [
      {
        id: 'aenv.decay',
        try: 'Lengthen DECAY TIME to 9 and bend one note three ways with the pitch wheel',
        hear: 'A whole phrase from a single key.',
      },
      {
        id: 'filter.emphasis',
        try: 'Raise EMPHASIS to 7',
        hear: 'The bridge buzzes and the string gets thinner.',
      },
    ],
  },
  {
    id: 'mm-tape-stop',
    name: 'Tape Stop',
    ref: 'A bright dance riff that sinks at the end of the phrase as if a hand had been put on the tape reel',
    artist: 'Electro house',
    tags: ['fx', 'house', 'pitch-wheel', '2000s'],
    level: 2,
    blurb: 'The riff runs, the machine loses power, the riff runs again.',
    how: 'Put a hand on a tape reel and the music sags as it slows. The pitch wheel fakes it. Pull it steadily back over the last beat while the notes keep going and close the filter at the same time with your other hand, since a slowing tape goes dull as well as flat. Then let both go for the first beat of the next bar.',
    bpm: 126,
    riff: beatRiff(
      'A3*0.5~0.3 A4*0.25~0.2 A3*0.25~0.2 C4*0.5~0.3 G4*0.25~0.2 E4*0.25~0.2 D4*0.5~0.3 D5*0.25~0.2 D4*0.25~0.2 E4*0.25~0.2 E4*0.25~0.2 E4*0.25~0.2 E4*0.25~0.24'
    ),
    steps: [
      {
        title: 'A hard, bright buzz',
        module: 'osc',
        why: 'A sawtooth and a square at the same pitch, both loud into the mixer.',
        set: { ...osc(1, '8', 'saw', 8), ...osc(2, '8', 'sq', 7, 0.1) },
        listen: 'a thick, bright buzz.',
      },
      {
        title: 'Short and even',
        module: 'env',
        why: 'Quick contours keep the sixteenths apart. CUTOFF starts well open, so there is somewhere to fall from.',
        set: { ...filter(1.8, 2.5, 2), ...contours([0, 2.4, 3], [0, 1.4, 8]) },
        listen: 'a riff with clean gaps. Pull the pitch wheel back over the last four notes.',
      },
    ],
    context: { 'filter.cutoff': 'Your other hand. A slowing tape gets duller as it gets lower.' },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Turn CUTOFF FREQUENCY down as the pitch wheel goes back',
        hear: 'The power goes out. With the wheel alone it only goes flat.',
      },
      {
        id: 'aenv.sustain',
        try: 'Drop SUSTAIN LEVEL to 0',
        hear: 'Clicks and blips, a smaller machine.',
      },
    ],
  },
  // ── Glide, switched ──
  {
    id: 'mm-slide-rule',
    name: 'Slide Rule',
    ref: 'A squelching acid bass with its slides put in one at a time on the GLIDE switch',
    artist: 'Acid',
    tags: ['bass', 'acid', 'glide', '80s'],
    level: 2,
    blurb: 'A rubbery sixteenth-note bass that slides only when you tell it to.',
    how: 'An acid box has its slides programmed, note by note. The Minimoog has a switch by your left hand. GLIDE is set for a quick slide and the switch is off, so the line pops. Flick the switch on across two notes and those two melt together. The squelch is EMPHASIS and a short filter contour, and it squelches more the lower the note.',
    bpm: 122,
    riff: beatRiff(
      'A1*0.25~0.15 A1*0.25~0.15 A2*0.25 G2*0.25 A1*0.25~0.15 C2*0.25~0.15 A1*0.5~0.2 A1*0.25~0.15 E2*0.25 G2*0.25 A2*0.25 A1*0.25~0.15 A1*0.25~0.15 D2*0.25 C2*0.25~0.24'
    ),
    steps: [
      {
        title: 'One sawtooth',
        module: 'osc',
        why: 'One oscillator is all this needs. The filter does the rest.',
        set: { ...osc(1, '8', 'saw', 9) },
        listen: 'a plain, bright buzz.',
      },
      {
        title: 'Squelch',
        module: 'filter',
        why: 'A low CUTOFF, a high EMPHASIS and a short, deep contour.',
        set: { ...filter(-2.2, 7, 5), ...contours([0, 2.6, 0], [0, 1.6, 7]) },
        listen: '"wow" squeezed into a sixteenth.',
      },
      {
        title: 'A slide in reserve',
        module: 'glide',
        why: 'GLIDE set for a slide a little shorter than a sixteenth, and its switch off.',
        set: { 'ctl.glide': 2.2, 'ctl.glideOn': false },
        listen: 'nothing yet. Turn the GLIDE switch on for two notes and off again.',
      },
    ],
    context: {
      'ctl.glideOn': 'Off at rest. On only across the notes that should melt.',
      'filter.emphasis': 'The squelch. Near 9 the filter begins to sing by itself.',
    },
    tweaks: [
      {
        id: 'ctl.glideOn',
        try: 'Leave the GLIDE switch on for a whole bar',
        hear: 'The line goes from pecking to oozing.',
      },
      {
        id: 'filter.cutoff',
        try: 'Raise CUTOFF FREQUENCY slowly to 0 as it runs',
        hear: 'The squelch climbs until it bites.',
      },
    ],
  },
  {
    id: 'mm-worm-turns',
    name: 'The Worm Turns',
    ref: 'A high, thin synth whine that plays its quick notes clean and slides into its long ones',
    artist: 'West Coast hip-hop',
    tags: ['lead', 'hip-hop', 'glide', '90s'],
    level: 2,
    blurb: 'A pure whine up above the beat, sly in the long notes and nimble in the short.',
    how: 'The whining lead of West Coast hip-hop always slides, so its players keep the tunes slow. The GLIDE switch gets round that. Off for a run of quick notes, on for the note the run is going to. The tone is a sawtooth with most of its top taken off, high up, where there is nothing else in the mix to hide behind.',
    bpm: 92,
    riff: beatRiff(
      'E5*0.25 G5*0.25 A5*1.5 E5*0.25 G5*0.25 A5*0.25 G5*0.25 E5*1 D5*0.25 E5*0.25 G5*1.5 E5*0.25 D5*0.25 B4*1.5'
    ),
    steps: [
      {
        title: 'High and thin',
        module: 'osc',
        why: 'One sawtooth at 4’ and a quiet triangle beside it. No bass at all.',
        set: { ...osc(1, '4', 'saw', 7), ...osc(2, '4', 'tri', 5, 0.03), 'out.volume': 9 },
        listen: 'a thin, bright line.',
      },
      {
        title: 'File the edge off',
        module: 'filter',
        why: 'CUTOFF below the middle with the keyboard switches on, so every note is trimmed alike.',
        set: {
          ...filter(-0.8, 3, 0.5),
          'filter.kbd1': true,
          'filter.kbd2': true,
          ...contours([0, 3, 6], [0.3, 2.2, 10]),
        },
        listen: 'a smooth whine, nearly a whistle.',
      },
      {
        title: 'A long slide on a switch',
        module: 'glide',
        why: 'GLIDE set for a quarter of a second, and its switch off until it is wanted.',
        set: { 'ctl.glide': 3, 'ctl.glideOn': false },
        listen: 'clean runs. Switch GLIDE on for the long note and it curls up into place.',
      },
    ],
    context: {
      'ctl.glide': 'Too long for the quick notes, which is why the switch matters.',
      'filter.kbd1': 'With its partner, keeps the whine as thin at the top as at the bottom.',
    },
    tweaks: [
      {
        id: 'ctl.glideOn',
        try: 'Leave the GLIDE switch on for the whole tune',
        hear: 'The runs smear and the tune gets drunk.',
      },
      { id: 'osc1.wave', try: 'Set Oscillator 1 to triangle', hear: 'Purer and further away.' },
    ],
  },
  {
    id: 'mm-dub-siren',
    name: 'Sound System Siren',
    ref: 'A two-note alarm that hops when GLIDE is off and wails when it is on, for a dub sound system',
    artist: 'Dub',
    tags: ['fx', 'dub', 'siren', 'glide'],
    level: 1,
    blurb: 'Two notes, one switch, and a neighbourhood that knows you are there.',
    how: 'Two notes a fourth apart, over and over, are an alarm. With the GLIDE switch off they hop, like a European police car. Switch it on and each slides into the next, and the alarm becomes a wail. There is nothing else to it: a square wave, an open filter, and an echo that never quite finishes.',
    bpm: 140,
    riff: beatRiff('E4*0.5 A4*0.5 E4*0.5 A4*0.5 E4*1 A4*1'),
    steps: [
      {
        title: 'A hollow square',
        module: 'osc',
        why: 'One square wave, loud. An alarm should not be pretty.',
        set: { ...osc(1, '4', 'sq', 8) },
        listen: 'a hard, hollow tone.',
      },
      {
        title: 'Take off the fizz',
        module: 'filter',
        why: 'CUTOFF a little down with some EMPHASIS, so it honks and does not hiss.',
        set: { ...filter(0.4, 4, 0), ...contours([0, 3, 10], [0, 1.4, 10]) },
        listen: 'a honk with a ring to it.',
      },
      {
        title: 'The wail, on a switch',
        module: 'glide',
        why: 'GLIDE set to take most of a note, and its switch off.',
        set: { 'ctl.glide': 2.9, 'ctl.glideOn': false },
        listen: 'the hop. Turn the GLIDE switch on and hear it wail.',
      },
    ],
    context: { 'ctl.glideOn': 'Hop or wail. Change it on the first beat of a bar.' },
    tweaks: [
      {
        id: 'ctl.glideOn',
        try: 'Switch GLIDE on for one bar in four',
        hear: 'The alarm loses its temper and gets it back.',
      },
      {
        id: 'filter.cutoff',
        try: 'Turn CUTOFF FREQUENCY down to −2 over a bar',
        hear: 'The siren drives away.',
      },
    ],
  },
  {
    id: 'mm-stairs-and-slides',
    name: 'Stairs and Slides',
    ref: 'A busy, angular solo lead that climbs in clean steps and comes down on long slides',
    artist: 'Progressive rock',
    tags: ['lead', 'prog', 'glide', '70s'],
    level: 3,
    blurb: 'Fast, clean climbs, and then a slide down the banister.',
    how: 'The two halves of this line want opposite things. The climb needs every note struck clean, and the descent needs one long smear. So the left hand works the GLIDE switch while the right hand plays. The tone is two square-ish waves a fifth apart, which makes the climb sound like two players and the slide like one enormous one.',
    bpm: 138,
    riff: beatRiff(
      'D4*0.25 E4*0.25 G4*0.25 A4*0.25 C5*0.25 D5*0.25 E5*0.25 G5*0.25 A5*1 D5*1 C5*0.25 D5*0.25 F5*0.25 G5*0.25 A5*0.5 C6*0.5 D6*0.75 G4*1.25'
    ),
    steps: [
      {
        title: 'Two waves a fifth apart',
        module: 'osc',
        why: 'Oscillator 2’s FREQUENCY up seven semitones. Every key plays a hollow fifth.',
        set: { ...osc(1, '8', 'sq', 7), ...osc(2, '8', 'wide', 5.5, 7) },
        listen: 'an open, slightly eastern fifth.',
      },
      {
        title: 'A quick bite',
        module: 'filter',
        why: 'The filter opens and settles fast, so each step of the climb is heard.',
        set: { ...filter(0.2, 3.5, 3.5), 'filter.kbd1': true, ...contours([0, 2.8, 4], [0, 2, 9]) },
        listen: 'a small bark at the front of each note.',
      },
      {
        title: 'The banister',
        module: 'glide',
        why: 'A long GLIDE, switched off. It goes on for the drop and off for the climb.',
        set: { 'ctl.glide': 3.2, 'ctl.glideOn': false },
        listen: 'clean steps up. Turn the GLIDE switch on for the last drop.',
      },
    ],
    context: {
      'osc2.freq':
        'A fifth above. Both oscillators slide together, so the fifth is kept all the way down.',
      'ctl.glideOn': 'On only as the line turns to fall.',
    },
    tweaks: [
      {
        id: 'ctl.glideOn',
        try: 'Turn the GLIDE switch on a beat early',
        hear: 'The top of the climb melts too.',
      },
      {
        id: 'osc2.freq',
        try: 'Set Oscillator 2’s FREQUENCY to 5',
        hear: 'Fourths, which sound harder and less settled.',
      },
    ],
  },
  // ── Touch, by a cable from VELOCITY ──
  {
    id: 'mm-felt-hammer',
    name: 'Felt Hammer',
    ref: 'A small, soft electric piano that brightens as the keys are struck harder, one note at a time',
    artist: 'Soul ballad',
    tags: ['keys', 'electric-piano', 'touch', 'patched'],
    level: 3,
    blurb: 'Whisper on it and it purrs. Dig in and it barks.',
    how: 'An electric piano is a hammer and a tine, and a harder blow brings out more tine. Take the VELOCITY socket to the filter and the Minimoog does the same. Two triangles do for the body and one quiet narrow pulse, two octaves up, for the tine. When the filter is nearly shut the tine cannot be heard, and a hard key lets it out.',
    bpm: 78,
    riff: touched(
      'G4*0.5 A#4*0.5 D5*1 C5*0.5 A#4*0.5 G4*1 F4*0.5 G4*0.5 A#4*0.75 C5*0.25 G4*2',
      [0.5, 0.65, 1, 0.75, 0.55, 0.4, 0.45, 0.6, 0.95, 0.6, 0.35]
    ),
    steps: [
      {
        title: 'Body and tine',
        module: 'osc',
        why: 'Two triangles for the body, nearly in tune. Oscillator 3 is the tine, thin, high and quiet.',
        set: {
          ...osc(1, '8', 'tri', 8),
          ...osc(2, '8', 'tri', 5, 0.05),
          ...osc(3, '2', 'narrow', 2.2),
        },
        listen: 'a soft tone with a glint on top.',
      },
      {
        title: 'Struck, and dying away',
        module: 'env',
        why: 'No sustain at all. CUTOFF is low enough to hide the tine.',
        set: {
          ...filter(-2.6, 1.5, 2.5),
          'filter.kbd1': true,
          ...contours([0, 3.6, 0], [0, 6.4, 0]),
        },
        listen: 'a round, dull note that fades.',
      },
      {
        title: 'The hammer',
        module: 'patch',
        why: 'On the top panel, patch VELOCITY into FILTER, so a harder key opens the filter further.',
        cables: [['j.velOut', 'j.cutCv']],
        listen: 'play the same key softly and then hard. The tine appears only in the second.',
      },
    ],
    context: {
      'filter.cutoff': 'Set by the softest note. If you can hear the tine there, it is too high.',
      'mix.osc3': 'Quiet, because the cable will do the rest.',
    },
    tweaks: [
      { id: 'mix.osc3', try: 'Raise Oscillator 3 to 5', hear: 'All tine, closer to a toy piano.' },
      { id: 'aenv.decay', try: 'Shorten DECAY TIME to 4', hear: 'A damper on every note.' },
    ],
  },
  {
    id: 'mm-ghost-notes',
    name: 'Ghost Notes',
    ref: 'A fingered funk bass whose quiet notes almost disappear, by a cable from VELOCITY to FILTER',
    artist: 'Funk',
    tags: ['bass', 'funk', 'touch', 'patched'],
    level: 3,
    blurb: 'Half the notes in this line are barely there. Take them out and it stops dancing.',
    how: 'A funk bassist plays as many notes you hardly hear as notes you do. They keep the hand moving. This patch sends VELOCITY to the filter, which starts closed. A firm note opens it and speaks. A light one leaves it shut, and little more than the thud of a stopped string gets out.',
    bpm: 104,
    riff: touched(
      'D2*0.5~0.35 D2*0.25~0.12 D2*0.25~0.12 F2*0.5~0.3 D2*0.25~0.12 C2*0.25~0.15 D2*0.25~0.12 D2*0.25~0.12 G2*0.5~0.35 A2*0.25~0.15 G2*0.25~0.12 F2*0.5~0.3',
      [1, 0.3, 0.35, 0.95, 0.3, 0.7, 0.3, 0.35, 1, 0.8, 0.35, 0.85]
    ),
    steps: [
      {
        title: 'A round string',
        module: 'osc',
        why: 'A triangle-saw for the string and a triangle beside it for its weight.',
        set: { ...osc(1, '8', 'shark', 8), ...osc(2, '8', 'tri', 6) },
        listen: 'a soft, thick tone.',
      },
      {
        title: 'Finger on string',
        module: 'filter',
        why: 'CUTOFF all the way down, and a small, quick contour for the fingertip leaving the string.',
        set: { ...filter(-5, 2, 1), ...contours([0, 2.2, 1.5], [0, 2.6, 5]) },
        listen: 'a dull, muffled thump. The next step wakes it.',
      },
      {
        title: 'Weight from the keys',
        module: 'patch',
        why: 'On the top panel, patch VELOCITY into FILTER. Heavy notes now open it, and light ones stay behind them.',
        cables: [['j.velOut', 'j.cutCv']],
        listen: 'the small notes falling away until you feel them more than you hear them.',
      },
    ],
    context: {
      'filter.cutoff':
        'Where the lightest notes sit. Raise it and the ghosts turn into ordinary notes.',
    },
    tweaks: [
      {
        id: 'filter.contour',
        try: 'Raise AMOUNT OF CONTOUR to 5',
        hear: 'The filter opens for every note, and the ghosts come out of hiding.',
      },
      { id: 'aenv.sustain', try: 'Drop SUSTAIN LEVEL to 0', hear: 'A palm on the strings.' },
    ],
  },
  {
    id: 'mm-soft-mallet',
    name: 'Soft Mallet',
    ref: 'A wooden mallet pattern whose accents ring brighter, with touch taken to the filter',
    artist: 'Minimal music',
    tags: ['keys', 'mallet', 'touch', 'patched'],
    level: 3,
    blurb: 'A rolling wooden pattern with a tune hidden in its accents.',
    how: 'Every note here is the same length and nearly the same pitch, so the tune has to be somewhere else. It is in how hard the notes are struck. VELOCITY goes to the filter, and two hard notes in each eight stand out as a second, slower melody. The wood is a triangle, with a touch of its twelfth for the bar’s overtone.',
    bpm: 132,
    riff: touched(
      'C4*0.25 G4*0.25 E4*0.25 C5*0.25 G4*0.25 E4*0.25 B4*0.25 G4*0.25 C4*0.25 A4*0.25 E4*0.25 C5*0.25 A4*0.25 E4*0.25 D5*0.25 A4*0.25',
      [0.45, 0.4, 0.35, 1, 0.4, 0.35, 0.95, 0.4]
    ),
    steps: [
      {
        title: 'A bar of wood',
        module: 'osc',
        why: 'A triangle, and a quiet one an octave and a fifth above, which is near the overtone a wooden bar gives.',
        set: { ...osc(1, '8', 'tri', 9), ...osc(2, '4', 'tri', 3, 7) },
        listen: 'a hollow, slightly glassy tone.',
      },
      {
        title: 'Struck with felt',
        module: 'env',
        why: 'A fast fall to nothing on both contours, and CUTOFF low.',
        set: { ...filter(-2.2, 1, 3), 'filter.kbd1': true, ...contours([0, 2, 0], [0, 3.6, 0]) },
        listen: 'a round knock.',
      },
      {
        title: 'Harder is brighter',
        module: 'patch',
        why: 'On the top panel, patch VELOCITY into FILTER.',
        cables: [['j.velOut', 'j.cutCv']],
        listen: 'the hard notes stepping forward and making a tune of their own.',
      },
    ],
    context: {
      'osc2.freq': 'A fifth above the octave. Real bars are tuned near this.',
      'aenv.decay': 'Long enough to ring, short enough to leave the next note alone.',
    },
    tweaks: [
      { id: 'aenv.decay', try: 'Lengthen DECAY TIME to 5', hear: 'Metal bars and not wood.' },
      { id: 'mix.osc2', try: 'Raise Oscillator 2 to 6', hear: 'A harder mallet.' },
    ],
  },
  {
    id: 'mm-quiet-horn',
    name: 'Horn That Listens',
    ref: 'A solo horn whose brightness follows the player’s touch, soft and covered or bright and blown',
    artist: 'Chamber jazz',
    tags: ['brass', 'solo', 'touch', 'patched'],
    level: 3,
    blurb: 'Lean on a note and the bell opens. Ease off and a hand goes back in it.',
    how: 'Loud brass is bright and quiet brass is dark, because hard air makes more overtones. One cable from VELOCITY to the filter ties the two together. Two sawtooths give it plenty of overtones to let out, and the filter contour is slow enough that each note opens after it starts.',
    bpm: 84,
    riff: touched(
      'A3*1 C4*0.5 D4*0.5 E4*2 G4*1 E4*0.5 D4*0.5 A3*2',
      [0.45, 0.55, 0.7, 1, 0.9, 0.65, 0.5, 0.35]
    ),
    steps: [
      {
        title: 'Two sawtooths',
        module: 'osc',
        why: 'A shade apart, for the width of a real bell.',
        set: { ...osc(1, '8', 'saw', 7), ...osc(2, '8', 'saw', 5, 0.05) },
        listen: 'a plain, bright pair.',
      },
      {
        title: 'A covered bell',
        module: 'filter',
        why: 'CUTOFF low, with a contour that takes a tenth of a second to open.',
        set: {
          ...filter(-2.4, 1.2, 3.5),
          'filter.kbd1': true,
          ...contours([1.8, 4.4, 5], [1.2, 2.6, 9]),
          'ctl.glide': 1.2,
        },
        listen: 'a dark, distant horn.',
      },
      {
        title: 'Breath',
        module: 'patch',
        why: 'On the top panel, patch VELOCITY into FILTER. The key you hit hardest is the one you blew hardest.',
        cables: [['j.velOut', 'j.cutCv']],
        listen: 'the middle of the phrase opening like a door.',
      },
    ],
    context: {
      'filter.cutoff': 'The hand in the bell. The cable takes it out again.',
      'fenv.attack': 'How long the air takes to arrive.',
    },
    tweaks: [
      {
        id: 'fenv.attack',
        try: 'Shorten the filter’s ATTACK TIME to 0.5',
        hear: 'From horn to trumpet.',
      },
      {
        id: 'filter.cutoff',
        try: 'Raise CUTOFF FREQUENCY to −1',
        hear: 'Even the soft notes are bright, and the touch matters less.',
      },
    ],
  },
  {
    id: 'mm-threes-in-fours',
    name: 'Threes in Fours',
    ref: 'A one-chord sequence in steady sixteenths whose accents fall every third note, by touch alone',
    artist: 'Berlin school',
    tags: ['seq', 'electronic', 'touch', 'patched'],
    level: 3,
    blurb: 'Sixteen even notes, with a second rhythm walking across them.',
    how: 'The notes are as even as a clock. Every third one is struck hard, and three does not go into sixteen, so the accent lands somewhere new on every beat and only comes home at the end of the bar. VELOCITY goes to the filter, which makes an accent a flash of brightness. The filter’s EMPHASIS turns each flash into a small "pew".',
    bpm: 120,
    riff: touched(
      'A2*0.25~0.15 E3*0.25~0.15 A3*0.25~0.15 C4*0.25~0.15 A2*0.25~0.15 E3*0.25~0.15 A3*0.25~0.15 B3*0.25~0.15 A2*0.25~0.15 E3*0.25~0.15 A3*0.25~0.15 G3*0.25~0.15 A2*0.25~0.15 E3*0.25~0.15 G3*0.25~0.15 E3*0.25~0.15',
      [1, 0.4, 0.4, 1, 0.4, 0.4, 1, 0.4, 0.4, 1, 0.4, 0.4, 1, 0.4, 0.4, 1]
    ),
    steps: [
      {
        title: 'A sequencer’s tone',
        module: 'osc',
        why: 'A sawtooth and a square an octave below, both crisp.',
        set: { ...osc(1, '8', 'saw', 7), ...osc(2, '16', 'sq', 5, 0.04) },
        listen: 'a firm, buzzy pair.',
      },
      {
        title: 'Small and dark',
        module: 'filter',
        why: 'CUTOFF low and EMPHASIS up. The contour is short, so each note is a drop of sound.',
        set: { ...filter(-3, 5.5, 3), ...contours([0, 2.1, 0], [0, 2.6, 2]) },
        listen: 'an even, muffled patter.',
      },
      {
        title: 'Let the accents through',
        module: 'patch',
        why: 'On the top panel, patch VELOCITY into FILTER.',
        cables: [['j.velOut', 'j.cutCv']],
        listen: 'every third note flashing. Tap your foot in four and hear them walk.',
      },
    ],
    context: { 'filter.emphasis': 'Turns brightness into a pitch, so the accents have a tune.' },
    tweaks: [
      {
        id: 'filter.emphasis',
        try: 'Raise EMPHASIS to 8',
        hear: 'The accents whistle and the rest nearly vanish.',
      },
      {
        id: 'fenv.decay',
        try: 'Lengthen the filter’s DECAY TIME to 4',
        hear: 'Each accent smears over the notes behind it.',
      },
    ],
  },
  // ── Oscillator 3, or the filter contour, on the mod wheel ──
  {
    id: 'mm-robot-choir',
    name: 'Robot Choirboy',
    ref: 'A pure, high voice that turns to grinding machinery when the mod wheel lets Oscillator 3 into its pitch',
    artist: 'Industrial',
    tags: ['lead', 'industrial', 'mod-wheel', 'fm'],
    level: 3,
    blurb: 'Down, an angel. Up, something with a gearbox.',
    how: 'Oscillator 3 plays an octave under the note, out of the mixer, and the mod wheel lets it shake the pitch of the other two hundreds of times a second. Because it follows the keyboard, the new overtones keep in step with the tune. A little is a sore throat and a lot is a machine. The filter stays open enough to let the damage be heard.',
    bpm: 96,
    riff: beatRiff('A4*1 B4*0.5 C5*0.5 E5*2 D5*1 B4*1 A4*2'),
    steps: [
      {
        title: 'A choirboy',
        module: 'osc',
        why: 'Two triangles an octave apart, almost without overtones.',
        set: { ...osc(1, '8', 'tri', 8), ...osc(2, '4', 'tri', 4, 0.03) },
        listen: 'a clear, hollow voice.',
      },
      {
        title: 'Soft at the edges',
        module: 'env',
        why: 'A slow start, a slow end and a short glide, so it sings and does not play.',
        set: { ...filter(2.2, 1, 0), ...contours([0, 4, 10], [2, 3.4, 9]), 'ctl.glide': 1.6 },
        listen: 'notes that breathe in.',
      },
      {
        title: 'The machine inside',
        module: 'mod',
        why: 'Oscillator 3 as a square an octave below, out of the mixer. MODULATION MIX fully left. The mod wheel lets it out.',
        set: {
          'osc3.range': '16',
          'osc3.wave': 'sq',
          'osc3.kbd': true,
          'mix.osc3On': false,
          'mod.mix': 0,
          'mod.srcA': 'osc3',
          'mod.toOsc': true,
        },
        listen: 'nothing, until the mod wheel moves. Then a rasp, then gears.',
      },
    ],
    context: {
      'osc3.range': 'An octave below, so the machine grinds in tune.',
      'osc3.wave': 'A square flips the pitch between two places, which is harsher than a triangle.',
    },
    tweaks: [
      {
        id: 'osc3.wave',
        try: 'Set Oscillator 3 to triangle, with the mod wheel up',
        hear: 'The gears get oiled.',
      },
      {
        id: 'osc3.freq',
        try: 'Turn Oscillator 3’s FREQUENCY to 6 with the mod wheel up',
        hear: 'The machine and the tune fall out, and it clangs.',
      },
    ],
  },
  {
    id: 'mm-trill-seeker',
    name: 'Trill Seeker',
    ref: 'A bright baroque-style lead whose long notes break into a trill as the mod wheel comes up',
    artist: 'Switched-on baroque',
    tags: ['lead', 'baroque', 'mod-wheel', '60s'],
    level: 2,
    blurb: 'A trill you can play with your left hand while your right hand rests.',
    how: 'A trill is two notes a step apart, very fast. Oscillator 3 can do it. Drop it to the LO range, set it to a square wave, and it flips between two values and nothing in between. Send that to the pitch and the note flips too. One lands above the key and one below, and the mod wheel sets how far apart they are. Find the place where they are a whole tone apart and remember how it feels.',
    bpm: 104,
    riff: beatRiff('G4*0.5 A4*0.5 B4*0.5 C5*0.5 D5*2 E5*0.5 D5*0.5 C5*0.5 B4*0.5 A4*1.5 G4*0.5'),
    steps: [
      {
        title: 'Reed and pipe',
        module: 'osc',
        why: 'A narrow pulse for the reed, with a square an octave up for the pipe.',
        set: { ...osc(1, '8', 'narrow', 7), ...osc(2, '4', 'sq', 4) },
        listen: 'a bright, thin organ.',
      },
      {
        title: 'Crisp',
        module: 'env',
        why: 'Instant on and quick off, with a small contour to mark each note.',
        set: { ...filter(1, 1.5, 2), 'filter.kbd1': true, ...contours([0, 2.4, 5], [0, 1.2, 9]) },
        listen: 'every note cleanly cut.',
      },
      {
        title: 'Two notes from one',
        module: 'mod',
        why: 'Oscillator 3 to LO, square, off the keyboard and out of the mixer. The mod wheel sends it to the pitch.',
        set: {
          'osc3.range': 'lo',
          'osc3.wave': 'sq',
          'osc3.kbd': false,
          'osc3.freq': 2,
          'mix.osc3On': false,
          'mod.mix': 0,
          'mod.srcA': 'osc3',
          'mod.toOsc': true,
        },
        listen:
          'raise the mod wheel a little on a held note, and it begins to flutter between two pitches.',
      },
    ],
    context: {
      'osc3.freq': 'The speed of the trill.',
      'osc3.wave': 'Square, so the pitch jumps. Any other wave would slide.',
    },
    tweaks: [
      {
        id: 'osc3.freq',
        try: 'Slow Oscillator 3’s FREQUENCY to −1, with the mod wheel up',
        hear: 'A doorbell.',
      },
      {
        id: 'osc3.wave',
        try: 'Set Oscillator 3 to triangle, with the mod wheel up',
        hear: 'The trill becomes a wide vibrato.',
      },
    ],
  },
  {
    id: 'mm-storm-lantern',
    name: 'Storm Lantern',
    ref: 'A single held light of a note that gutters and shakes as the mod wheel lets the wind in',
    artist: 'Dark ambient',
    tags: ['fx', 'ambient', 'mod-wheel', 'dark'],
    level: 3,
    blurb: 'A small, steady tone, and a mod wheel full of weather.',
    how: 'MODULATION MIX sits half way, so the mod wheel brings in two things at once: Oscillator 3 turning over slowly, which is the swing of the lantern, and pink noise, which is the wind. Both go to the filter. With the wheel down the light is still. Raise it and the flame ducks and flares and never does the same thing twice.',
    bpm: 60,
    riff: beatRiff('D3*4 F3*2 E3*2'),
    steps: [
      {
        title: 'The flame',
        module: 'osc',
        why: 'A sawtooth and a triangle an octave up, close but not in tune.',
        set: { ...osc(1, '8', 'saw', 6), ...osc(2, '4', 'tri', 5, 0.08) },
        listen: 'a warm tone, slowly beating.',
      },
      {
        title: 'Behind glass',
        module: 'filter',
        why: 'CUTOFF low and EMPHASIS high, so every movement of the filter shows. Long contours let one note fade into another.',
        set: { ...filter(-1.2, 6, 0), ...contours([0, 5, 10], [4, 6, 9]), 'ctl.glide': 2.6 },
        listen: 'a dim, glowing note.',
      },
      {
        title: 'Swing and wind',
        module: 'mod',
        why: 'Oscillator 3 slow and off the keyboard on the left of the mix, pink noise on the right, and MODULATION MIX between them. The mod wheel opens the shutter.',
        set: {
          'osc3.range': 'lo',
          'osc3.wave': 'tri',
          'osc3.kbd': false,
          'osc3.freq': -6,
          'mix.osc3On': false,
          'mod.srcA': 'osc3',
          'mod.srcB': 'noise',
          'noise.colour': 'pink',
          'mod.mix': 5,
          'mod.toFilter': true,
        },
        listen: 'the light guttering as the mod wheel rises.',
      },
    ],
    context: {
      'mod.mix': 'Left for the slow swing, right for the wind.',
      'osc3.freq': 'How slowly the lantern swings.',
    },
    tweaks: [
      {
        id: 'mod.mix',
        try: 'Turn MODULATION MIX to 9, with the mod wheel up',
        hear: 'All wind. The swing is gone and the flame is nearly out.',
      },
      {
        id: 'filter.emphasis',
        try: 'Raise EMPHASIS to 8, with the mod wheel up',
        hear: 'The wind finds a gap and whistles in it.',
      },
    ],
  },
  {
    id: 'mm-switchboard',
    name: 'Haunted Switchboard',
    ref: 'Beeps and tones that turn to ringing nonsense when a fixed Oscillator 3 is let into the pitch',
    artist: 'Radio drama',
    tags: ['fx', 'sci-fi', 'mod-wheel', '60s'],
    level: 3,
    blurb: 'A telephone exchange with something living in it.',
    how: 'Oscillator 3 is off the keyboard, so it stays at one pitch while the keys move. When the mod wheel lets it shake Oscillator 1, each key clashes with it differently, and a row of plain beeps becomes a row of unrelated noises. Low keys clang and high ones chirp. Move Oscillator 3 and the same tune is another set of noises.',
    bpm: 110,
    riff: beatRiff(
      'C5*0.25~0.15 C5*0.25~0.15 G5*0.5~0.4 E4*0.25~0.15 A5*0.25~0.15 D5*0.5~0.4 F#5*0.5~0.2 C4*0.5~0.4 A#5*0.25~0.15 A#5*0.25~0.15 E5*0.5~0.45'
    ),
    steps: [
      {
        title: 'A beep',
        module: 'osc',
        why: 'One triangle at 4’. As plain as a tone can be.',
        set: { ...osc(1, '4', 'tri', 9) },
        listen: 'a dialling tone.',
      },
      {
        title: 'Cut it square',
        module: 'env',
        why: 'No attack, no fade. The filter is open and out of the way.',
        set: { ...filter(3, 0, 0), ...contours([0, 0, 10], [0, 0.6, 10]) },
        listen: 'beeps with hard edges.',
      },
      {
        title: 'Something on the line',
        module: 'mod',
        why: 'Oscillator 3 fixed in pitch and out of the mixer. MODULATION MIX fully left. The mod wheel connects the call.',
        set: {
          'osc3.range': '4',
          'osc3.wave': 'tri',
          'osc3.kbd': false,
          'osc3.freq': 3.6,
          'mix.osc3On': false,
          'mod.mix': 0,
          'mod.srcA': 'osc3',
          'mod.toOsc': true,
        },
        listen: 'raise the mod wheel. Every key answers in a different voice.',
      },
    ],
    context: {
      'osc3.kbd': 'Off. This is what makes each key a different noise.',
      'osc3.freq': 'Which set of noises you get.',
    },
    tweaks: [
      {
        id: 'osc3.freq',
        try: 'Turn Oscillator 3’s FREQUENCY slowly while it plays, with the mod wheel up',
        hear: 'Every noise slides into another one, all in different directions.',
      },
      {
        id: 'osc3.kbd',
        try: 'Turn OSC. 3 CONTROL on, with the mod wheel up',
        hear: 'The noises fall into line and become one instrument.',
      },
    ],
  },
  {
    id: 'mm-laser-bass',
    name: 'Laser Bass',
    ref: 'A hard techno bass whose notes start to fire downwards as the mod wheel sends the contour to pitch',
    artist: 'Hard techno',
    tags: ['bass', 'techno', 'mod-wheel', 'kick'],
    level: 2,
    blurb: 'A thud, a thump, and then a ray gun, all from one key.',
    how: 'The filter contour is short and sharp. MODULATION MIX also hands it to the pitch, and the mod wheel sets how much. At rest the bass is a square thud. A little wheel gives every note a kick drum’s click. A lot fires it from most of an octave up. The pitch is home before the ear has worked out where it came from.',
    bpm: 138,
    riff: beatRiff(
      'E1*0.5~0.3 E1*0.25~0.2 E1*0.25~0.2 E1*0.5~0.3 G1*0.25~0.2 E1*0.25~0.2 E1*0.5~0.3 E1*0.25~0.2 D2*0.25~0.2 E1*0.5~0.3 B1*0.5~0.4'
    ),
    steps: [
      {
        title: 'A block of square',
        module: 'osc',
        why: 'Two squares, one an octave up and quieter so small speakers have something to hold.',
        set: { ...osc(1, '8', 'sq', 8), ...osc(2, '4', 'sq', 4, 0.05) },
        listen: 'a hollow, heavy buzz.',
      },
      {
        title: 'Short and sharp',
        module: 'env',
        why: 'The filter contour falls in under a tenth of a second.',
        set: { ...filter(-1.6, 3, 4), ...contours([0, 1.8, 0], [0, 2.2, 5]) },
        listen: 'a knock on every note.',
      },
      {
        title: 'Aim it at the pitch',
        module: 'mod',
        why: 'The left source to FILTER EG and MODULATION MIX fully left. The mod wheel pulls the trigger.',
        set: { 'mod.srcA': 'eg', 'mod.mix': 0, 'mod.toOsc': true },
        listen: 'a click, then a zap, as the mod wheel goes up.',
      },
    ],
    context: {
      'fenv.decay': 'How long the zap lasts. It closes the filter too, so the two always agree.',
      'mod.srcA': 'The same contour that shapes the filter.',
    },
    tweaks: [
      {
        id: 'fenv.decay',
        try: 'Lengthen the filter’s DECAY TIME to 4, with the mod wheel up',
        hear: 'The zap turns into a dive.',
      },
      {
        id: 'filter.emphasis',
        try: 'Raise EMPHASIS to 7',
        hear: 'A wet slap on the front of each note.',
      },
    ],
  },
  {
    id: 'mm-gong-room',
    name: 'The Gong Room',
    ref: 'Deep struck metal whose clang dies before its note does, by drawing the mod wheel back as it rings',
    artist: 'Gamelan',
    tags: ['keys', 'gong', 'mod-wheel', 'ambient'],
    level: 3,
    blurb: 'Hit it, and then take the metal out of it by hand.',
    how: 'When a gong is struck, its clashing overtones go first and a low hum is left. The Minimoog’s contours cannot fade its modulation, but your hand can. Strike with the mod wheel up and draw it down as the note rings. Oscillator 3 follows the keys here, tuned a little under a fifth above, where its overtones agree with nothing.',
    bpm: 66,
    riff: beatRiff('D3*2 A3*2 F3*2 C3*2'),
    steps: [
      {
        title: 'The hum',
        module: 'osc',
        why: 'Two triangles, one very slightly flat, so the hum turns over slowly.',
        set: { ...osc(1, '8', 'tri', 9), ...osc(2, '8', 'tri', 5, -0.06) },
        listen: 'a soft, slowly turning tone.',
      },
      {
        title: 'A long ring',
        module: 'env',
        why: 'Struck at once and fading for seconds, held or not.',
        set: { ...filter(1.5, 0.5, 1.5), 'filter.kbd1': true, ...contours([0, 6, 0], [0, 8, 0]) },
        listen: 'a deep, round bell with no metal in it yet.',
      },
      {
        title: 'The metal, by hand',
        module: 'mod',
        why: 'Oscillator 3 out of the mixer and tuned between two notes. MODULATION MIX fully left. The mod wheel is the beater.',
        set: {
          'osc3.range': '8',
          'osc3.wave': 'tri',
          'osc3.kbd': true,
          'osc3.freq': 6.6,
          'mix.osc3On': false,
          'mod.mix': 0,
          'mod.srcA': 'osc3',
          'mod.toOsc': true,
        },
        listen: 'mod wheel up, strike, then draw it down. The clang leaves and the hum stays.',
      },
    ],
    context: {
      'osc3.freq': 'Between a tritone and a fifth, so nothing it makes is in tune.',
      'aenv.decay': 'Long, so there is time to move the wheel.',
    },
    tweaks: [
      {
        id: 'osc3.freq',
        try: 'Set Oscillator 3’s FREQUENCY to 0, with the mod wheel up',
        hear: 'The gong comes into tune and turns into a reed.',
      },
      { id: 'aenv.decay', try: 'Shorten DECAY TIME to 5', hear: 'A small pot, and not a gong.' },
    ],
  },
  // ── Feedback ──
  {
    id: 'mm-amp-on-ten',
    name: 'Amp on Ten',
    ref: 'A blues-rock lead pushed into its own input until it sustains and snarls like a valve amplifier',
    artist: 'Blues rock',
    tags: ['lead', 'rock', 'feedback', '70s'],
    level: 2,
    blurb: 'A thick, singing lead that sounds as if it is hurting something.',
    how: 'A loud guitar amplifier squashes the note, so its end is as loud as its start. Feeding the Minimoog into itself does much the same. The external input is on with nothing plugged in, and its volume is past the point where the tone begins to fold up. The filter after it is the loudspeaker, which takes off everything harsh.',
    bpm: 88,
    riff: beatRiff('A4*1.5 C5*0.5 D5*0.5 C5*0.5 A4*1 G4*0.5 A4*0.5 E4*3'),
    steps: [
      {
        title: 'A guitar’s worth of wave',
        module: 'osc',
        why: 'A sawtooth and a wide pulse at the same pitch. VOLUME at 6, as it drives the feedback.',
        set: { ...osc(1, '8', 'saw', 7), ...osc(2, '8', 'wide', 6, 0.04), 'out.volume': 6 },
        listen: 'a full, plain buzz.',
      },
      {
        title: 'Turn it up',
        module: 'mixer',
        why: 'EXTERNAL INPUT on with an empty socket, and its volume high.',
        set: { 'mix.extOn': true, 'mix.ext': 6.5 },
        listen: 'the wave folding in on itself.',
      },
      {
        title: 'The loudspeaker',
        module: 'filter',
        why: 'CUTOFF just below the middle, which is about where a guitar speaker gives up.',
        set: {
          ...filter(-0.2, 2, 1.5),
          'filter.kbd1': true,
          ...contours([0, 4, 5], [0, 3, 10]),
          'ctl.glide': 1,
        },
        listen: 'the fizz gone and the snarl left.',
      },
    ],
    context: {
      'mix.ext': 'The volume knob on the amp. Under 4 it is clean.',
      'out.volume': 'Part of the loop. Turn it down and the amp goes clean as well as quiet.',
    },
    tweaks: [
      {
        id: 'mix.ext',
        try: 'Bring EXTERNAL INPUT VOLUME down to 2 for the verse and up to 8 for the chorus',
        hear: 'Two channels on one amplifier.',
      },
      {
        id: 'filter.cutoff',
        try: 'Open CUTOFF FREQUENCY to 2',
        hear: 'The loudspeaker is taken away, and you hear why it was there.',
      },
    ],
  },
  {
    id: 'mm-chapel-reeds',
    name: 'Chapel Reeds',
    ref: 'A small, wheezing pump organ warmed by a little of its own output fed back in',
    artist: 'Folk hymn',
    tags: ['keys', 'organ', 'feedback', 'folk'],
    level: 2,
    blurb: 'A harmonium with a cold, in a room with wooden pews.',
    how: 'The reeds of a harmonium are never clean, since each one buzzes against its own slot. Three narrow waves at different octaves make the stops. A small dose of feedback through the external input blurs them together, and the soft start is the bellows. Keep the dose small. More than a third of the way and the chapel is on fire.',
    bpm: 72,
    riff: beatRiff('G4*1 A4*0.5 B4*0.5 D5*2 B4*1 A4*1 G4*2'),
    steps: [
      {
        title: 'Three stops',
        module: 'osc',
        why: 'A narrow pulse at the note, one an octave below and one above, each a shade out.',
        set: {
          ...osc(1, '8', 'narrow', 7),
          ...osc(2, '16', 'narrow', 5, 0.05),
          ...osc(3, '4', 'narrow', 3.5, -0.04),
          'out.volume': 6,
        },
        listen: 'a thin, reedy organ.',
      },
      {
        title: 'Blur them',
        module: 'mixer',
        why: 'EXTERNAL INPUT on, nothing plugged in, and its volume at 2.5.',
        set: { 'mix.extOn': true, 'mix.ext': 2.5 },
        listen: 'the three stops becoming one instrument.',
      },
      {
        title: 'Bellows',
        module: 'env',
        why: 'The loudness takes a moment to rise. The filter takes the shine off.',
        set: {
          ...filter(-0.2, 1, 0),
          'filter.kbd1': true,
          ...contours([0, 4, 10], [1.8, 2.2, 10]),
        },
        listen: 'each note taking a small breath first.',
      },
    ],
    context: { 'mix.ext': 'A small dose. It is there to blur, and not to bite.' },
    tweaks: [
      {
        id: 'mix.ext',
        try: 'Turn EXTERNAL INPUT VOLUME to 6',
        hear: 'The hymn is now being played by a rock band.',
      },
      { id: 'mix.osc3', try: 'Take Oscillator 3 out', hear: 'A smaller organ in a bigger coat.' },
    ],
  },
  {
    id: 'mm-breaking-point',
    name: 'Breaking Point',
    ref: 'A low, still drone wound up on two knobs, feedback and cutoff, until it roars',
    artist: 'Drone metal',
    tags: ['drone', 'dark', 'feedback', 'evolving'],
    level: 3,
    blurb: 'One note. How much of it can you stand?',
    how: 'Nothing changes here but two knobs. One hand turns up the external input, which feeds the drone back into itself, and the other opens the filter. They work against each other. The feedback adds roar and the filter decides how much of it gets out. Start with both low, and take a long time over it.',
    bpm: 60,
    riff: beatRiff('D2*8'),
    steps: [
      {
        title: 'A chord on one key',
        module: 'osc',
        why: 'The note, the octave below and a fifth above, each slightly out so they grind.',
        set: {
          ...osc(1, '8', 'saw', 6),
          ...osc(2, '16', 'saw', 7, 0.06),
          ...osc(3, '8', 'saw', 5, 6.95),
          'out.volume': 6,
        },
        listen: 'a wide, rough fifth.',
      },
      {
        title: 'Close the door',
        module: 'filter',
        why: 'CUTOFF low and slow contours, so the drone comes up out of the floor.',
        set: { ...filter(-2, 2, 0), ...contours([0, 5, 10], [4.5, 6, 10]) },
        listen: 'the same chord in the next room.',
      },
      {
        title: 'Feed it',
        module: 'mixer',
        why: 'EXTERNAL INPUT on with an empty socket, and its volume barely up.',
        set: { 'mix.extOn': true, 'mix.ext': 1 },
        listen: 'a slight thickening. Now turn it up, slowly.',
      },
    ],
    context: {
      'mix.ext': 'The roar. The first hand.',
      'filter.cutoff': 'The door. The second hand.',
    },
    tweaks: [
      {
        id: 'mix.ext',
        try: 'Take a whole minute to turn EXTERNAL INPUT VOLUME from 1 to 9',
        hear: 'A drone, then a growl, then weather.',
      },
      {
        id: 'filter.cutoff',
        try: 'Open CUTOFF FREQUENCY to 1 at the top of the roar',
        hear: 'The door comes off.',
      },
    ],
  },
  // ── Three oscillators tuned apart ──
  {
    id: 'mm-organum',
    name: 'Organum',
    ref: 'A plainchant line in bare fifths and octaves from one key, like the first church harmony',
    artist: 'Medieval chant',
    tags: ['lead', 'medieval', 'fifths', 'vocal'],
    level: 2,
    blurb: 'Three monks, one finger.',
    how: 'The oldest harmony in the West was the tune sung twice, a fifth apart. Oscillator 2 a fifth above and Oscillator 3 an octave below do that on every key. Triangles and a soft filter keep it close to a voice. The slow start and the glide keep the three together, because whatever one of them does the others do too.',
    bpm: 66,
    riff: beatRiff('D4*1 E4*0.5 F4*0.5 G4*1 F4*0.5 E4*0.5 D4*1 C4*0.5 E4*0.5 D4*2'),
    steps: [
      {
        title: 'Tune, fifth, octave below',
        module: 'osc',
        why: 'Oscillator 2’s FREQUENCY up seven semitones, Oscillator 3 at 16’. The upper two are triangle-saws, soft but not blank.',
        set: {
          ...osc(1, '8', 'shark', 7),
          ...osc(2, '8', 'shark', 5, 7),
          ...osc(3, '16', 'saw', 5),
        },
        listen: 'a bare, open sound with no major or minor in it.',
      },
      {
        title: 'Stone walls',
        module: 'filter',
        why: 'The filter rounds it to an "oh", and the loudness rises like a breath.',
        set: {
          ...filter(-1.4, 3, 1),
          'filter.kbd1': true,
          ...contours([2, 4, 7], [2.4, 4.6, 9]),
          'ctl.glide': 1.8,
        },
        listen: 'voices, or near enough in the dark.',
      },
    ],
    context: {
      'osc2.freq':
        'A perfect fifth. Move it a semitone either way and it stops being church music.',
    },
    tweaks: [
      {
        id: 'osc2.freq',
        try: 'Set Oscillator 2’s FREQUENCY to 5',
        hear: 'Fourths: the other thing the monks sang.',
      },
      {
        id: 'filter.cutoff',
        try: 'Close CUTOFF FREQUENCY to −2.5',
        hear: 'Further down the nave.',
      },
    ],
  },
  {
    id: 'mm-pedal-to-the-floor',
    name: 'Thirty-Two Foot',
    ref: 'An organ-pedal bass on three octaves at once, felt in the floor before it is heard',
    artist: 'Cathedral organ',
    tags: ['bass', 'organ', 'octaves', 'sub'],
    level: 1,
    blurb: 'The note you feel in the bench.',
    how: 'Range is marked in feet because organ pipes were measured that way. A 32’ pipe is as tall as a house. Set the three oscillators to 32’, 16’ and 8’ and one key sounds three octaves, like drawing three stops on the pedals. The top one tells the ear which note it is and the bottom one tells the floor.',
    bpm: 72,
    riff: beatRiff('C3*2 G2*1 A2*1 F2*2 G2*2'),
    steps: [
      {
        title: 'Three pipes',
        module: 'osc',
        why: 'Ranges at 8’, 16’ and 32’. The lowest is loudest.',
        set: {
          ...osc(1, '8', 'tri', 5),
          ...osc(2, '16', 'shark', 6.5, 0.02),
          ...osc(3, '32', 'saw', 7),
        },
        listen: 'a stack of octaves.',
      },
      {
        title: 'Wind in the chest',
        module: 'env',
        why: 'A soft start and a soft end, with the filter low. Pipes have no attack to speak of.',
        set: { ...filter(-1.6, 0.5, 0), ...contours([0, 4, 10], [1.4, 3.2, 10]) },
        listen: 'a slow, wide note. On small speakers only the top of it.',
      },
    ],
    context: { 'osc3.range': 'At 32’, two octaves under the key.' },
    tweaks: [
      {
        id: 'mix.osc3',
        try: 'Take Oscillator 3 out, and put it back',
        hear: 'The floor disappears and returns.',
      },
      { id: 'filter.cutoff', try: 'Open CUTOFF FREQUENCY to 0', hear: 'The reeds are drawn.' },
    ],
  },
  {
    id: 'mm-rave-stab',
    name: 'One-Finger Rave Stab',
    ref: 'A minor chord on one key, moved about in parallel like a sampled rave stab',
    artist: 'Hardcore rave',
    tags: ['pluck', 'rave', 'chord', '90s'],
    level: 2,
    blurb: 'Hands in the air, but only one finger on the keys.',
    how: 'Early rave records sampled one minor chord and played it all over the keyboard, so every chord was the same shape. Tune the three oscillators to a root, a minor third and a fifth and the Minimoog does it with no sampler. The parallel movement that a harmony teacher would mark wrong is what makes it sound right.',
    bpm: 136,
    riff: beatRiff('A3*0.75~0.4 A3*0.75~0.4 C4*0.5~0.3 A3*0.5~0.3 G3*0.75~0.4 F3*0.75~0.5'),
    steps: [
      {
        title: 'Tune a minor chord',
        module: 'osc',
        why: 'Oscillator 2’s FREQUENCY at 3 and Oscillator 3’s at 7, with all three at 8’.',
        set: {
          ...osc(1, '8', 'saw', 6.5),
          ...osc(2, '8', 'saw', 6, 3),
          ...osc(3, '8', 'saw', 6, 7),
        },
        listen: 'a whole minor chord on one key.',
      },
      {
        title: 'Stab it',
        module: 'env',
        why: 'A quick, deep filter contour and nothing held.',
        set: { ...filter(-0.8, 3, 5), ...contours([0, 3, 0], [0, 3.6, 0]) },
        listen: 'a bright stab that shuts behind itself.',
      },
    ],
    context: { 'osc2.freq': 'The third. At 3 it is minor, at 4 major.', 'osc3.freq': 'The fifth.' },
    tweaks: [
      {
        id: 'osc2.freq',
        try: 'Set Oscillator 2’s FREQUENCY to 4',
        hear: 'The sun comes up over the field.',
      },
      { id: 'filter.emphasis', try: 'Raise EMPHASIS to 6', hear: 'More acid in it.' },
    ],
  },
  {
    id: 'mm-three-way-split',
    name: 'Three-Way Split',
    ref: 'A sequence in open tenths, with a fixed drone from Oscillator 3 that the moving notes lean against',
    artist: 'Berlin school',
    tags: ['seq', 'electronic', 'drone', '70s'],
    level: 3,
    blurb: 'Two oscillators walk and the third refuses to.',
    how: 'OSC. 3 CONTROL takes the third oscillator off the keyboard. Here it holds one low D while the other two run a sequence above it, a tenth apart. The same drone is home under one note and an argument under the next. A sequence that would be plain by itself has somewhere to come from.',
    bpm: 116,
    riff: beatRiff(
      'D3*0.25~0.2 A3*0.25~0.2 F3*0.25~0.2 A3*0.25~0.2 E3*0.25~0.2 A3*0.25~0.2 G3*0.25~0.2 A3*0.25~0.2 D3*0.25~0.2 A#3*0.25~0.2 F3*0.25~0.2 A#3*0.25~0.2 C3*0.25~0.2 G3*0.25~0.2 E3*0.25~0.2 G3*0.25~0.24'
    ),
    steps: [
      {
        title: 'A pair in tenths',
        module: 'osc',
        why: 'Oscillator 2 at 4’ with its FREQUENCY at 3: an octave and a minor third above.',
        set: { ...osc(1, '8', 'saw', 7), ...osc(2, '4', 'sq', 3.5, 3) },
        listen: 'a sweet, wide interval on every key.',
      },
      {
        title: 'The one that will not move',
        module: 'osc',
        why: 'Oscillator 3 with OSC. 3 CONTROL off, tuned by ear to a D under the sequence.',
        set: { ...osc(3, '32', 'saw', 5, 0.39), 'osc3.kbd': false },
        listen: 'one low note that stays put. Turn its FREQUENCY until it settles with a D.',
      },
      {
        title: 'Drops',
        module: 'env',
        why: 'Short contours on both, with the filter low enough that EMPHASIS can speak.',
        set: { ...filter(-1.5, 4.5, 3.5), ...contours([0, 2.6, 1], [0, 3, 3]) },
        listen: 'a running pattern over a pulse that never changes.',
      },
    ],
    context: {
      'osc3.kbd': 'Off. Without this the drone would follow and there would be no argument.',
      'osc3.freq': 'Tuned to the key of the piece, by ear.',
    },
    tweaks: [
      {
        id: 'osc3.freq',
        try: 'Turn Oscillator 3’s FREQUENCY down to 0',
        hear: 'Every note above it means something else.',
      },
      {
        id: 'filter.cutoff',
        try: 'Open CUTOFF FREQUENCY slowly to 1',
        hear: 'The tenths come up into the light.',
      },
    ],
  },
  {
    id: 'mm-coronation',
    name: 'Coronation',
    ref: 'A wide, ceremonial brass unison across three octaves, for a slow procession',
    artist: 'Ceremonial brass',
    tags: ['brass', 'orchestral', 'octaves', 'fanfare'],
    level: 2,
    blurb: 'Trumpets, trombones and tubas, with one player and no wages.',
    how: 'A brass section plays a grand tune in octaves so that nothing gets in its way. Oscillators at 4’, 8’ and 16’ are the trumpets, the trombones and the tubas. The filter contour is slow and deep, so every note swells, and a firm sustain keeps the procession moving.',
    bpm: 80,
    riff: beatRiff('A#3*1.5 C4*0.5 D4*1 F4*1 D#4*1 D4*0.5 C4*0.5 F4*2'),
    steps: [
      {
        title: 'Trumpet, trombone, tuba',
        module: 'osc',
        why: 'Three sawtooths, an octave between each and the next. The upper two are a hair out of tune with the lowest.',
        set: {
          ...osc(1, '8', 'saw', 7),
          ...osc(2, '4', 'saw', 4.5, 0.07),
          ...osc(3, '16', 'saw', 7, -0.05),
        },
        listen: 'a broad, bright stack.',
      },
      {
        title: 'Swell',
        module: 'filter',
        why: 'The filter takes about an eighth of a second to open, and settles well short of the top.',
        set: {
          ...filter(-1.4, 0.8, 4.8),
          'filter.kbd1': true,
          ...contours([1.8, 4.6, 5], [1, 2.8, 9.5]),
        },
        listen: '"bwaa" on every note, in three registers.',
      },
    ],
    context: { 'mix.osc2': 'The trumpets. Kept back so they shine and do not shout.' },
    tweaks: [
      { id: 'mix.osc2', try: 'Raise Oscillator 2 to 8', hear: 'The trumpets forget themselves.' },
      {
        id: 'fenv.attack',
        try: 'Lengthen the filter’s ATTACK TIME to 4',
        hear: 'A slower monarch.',
      },
    ],
  },
  // ── The filter, by hand, and a few more of its own ──
  {
    id: 'mm-slow-dawn',
    name: 'Slow Dawn',
    ref: 'A low held fifth that brightens over sixteen beats as one hand opens the filter',
    artist: 'Ambient drone',
    tags: ['drone', 'ambient', 'evolving', 'filter'],
    level: 2,
    blurb: 'It takes as long as it takes.',
    how: 'There is no contour and no LFO doing the work, only a hand on CUTOFF FREQUENCY turning as slowly as it can. The oscillators beat against each other very gently, and as the filter opens you hear them arrive one overtone at a time. EMPHASIS puts a small edge on the newest one, like light along a roof.',
    bpm: 60,
    riff: beatRiff('C3*8 A2*4 G2*4'),
    steps: [
      {
        title: 'A fifth in the dark',
        module: 'osc',
        why: 'Two sawtooths a hair apart and a third a fifth above.',
        set: {
          ...osc(1, '8', 'saw', 7),
          ...osc(2, '8', 'saw', 6, 0.05),
          ...osc(3, '8', 'saw', 4, 7),
          'out.volume': 9,
        },
        listen: 'a slow shimmer.',
      },
      {
        title: 'Before sunrise',
        module: 'filter',
        why: 'CUTOFF most of the way shut and EMPHASIS part way up. The loudness fades in and out over seconds.',
        set: {
          ...filter(-1.8, 4, 0),
          'filter.kbd1': true,
          ...contours([0, 5, 10], [5, 6.4, 10]),
          'ctl.glide': 3.4,
        },
        listen: 'almost nothing. Now turn CUTOFF FREQUENCY, as slowly as you can.',
      },
    ],
    context: { 'filter.cutoff': 'The sun. Eight beats is quick for it.' },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Take a minute to turn CUTOFF FREQUENCY from −1.8 to 3',
        hear: 'Overtones coming up one after another.',
      },
      {
        id: 'filter.emphasis',
        try: 'Raise EMPHASIS to 7 first',
        hear: 'You can pick out each overtone as a note.',
      },
    ],
  },
  {
    id: 'mm-glitter-filter',
    name: 'Glitter Filter',
    ref: 'A string-machine disco line, all on one voice, with the filter swept open over every two bars',
    artist: 'French house',
    tags: ['seq', 'house', 'disco', 'filter'],
    level: 2,
    blurb: 'The best part of a disco record, with the lid going up and down on it.',
    how: 'Take two bars of something happy and close the filter on it. Open it slowly and everybody waits. That is most of French house. The line is octaves and offbeats on two detuned sawtooths. The hand on CUTOFF FREQUENCY makes it a record, so the riff is kept the same on purpose.',
    bpm: 124,
    riff: beatRiff(
      'F3*0.5~0.2 F4*0.25~0.2 F3*0.25~0.2 A3*0.5~0.2 F4*0.5~0.3 D3*0.5~0.2 D4*0.25~0.2 D3*0.25~0.2 G3*0.5~0.2 E4*0.5~0.3 C3*0.5~0.2 C4*0.25~0.2 C3*0.25~0.2 E3*0.5~0.2 C4*0.5~0.3 A2*0.5~0.2 A3*0.25~0.2 A2*0.25~0.2 E3*0.5~0.2 G3*0.5~0.3'
    ),
    steps: [
      {
        title: 'Shiny',
        module: 'osc',
        why: 'Two sawtooths an octave apart with a square to fill the middle.',
        set: {
          ...osc(1, '8', 'saw', 7),
          ...osc(2, '4', 'saw', 5, 0.08),
          ...osc(3, '8', 'sq', 4, -0.07),
        },
        listen: 'a bright, busy tone.',
      },
      {
        title: 'Put the lid on',
        module: 'filter',
        why: 'CUTOFF low with enough EMPHASIS to hear it move. Short contours keep the bounce.',
        set: { ...filter(-2.4, 4.5, 1.5), ...contours([0, 2.4, 2], [0, 1.8, 8]) },
        listen: 'the party next door. Turn CUTOFF FREQUENCY and open the door.',
      },
    ],
    context: { 'filter.cutoff': 'The whole performance. Move it over bars and not beats.' },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Open CUTOFF FREQUENCY to 3 over eight bars, then drop it shut',
        hear: 'The oldest trick on the dance floor.',
      },
      {
        id: 'filter.emphasis',
        try: 'Raise EMPHASIS to 7',
        hear: 'The sweep whistles as it passes each note.',
      },
    ],
  },
  {
    id: 'mm-vowel-bass',
    name: 'Vowel Movement',
    ref: 'A bass that says "oh", "ah" and "ee" with one hand on the cutoff and the other on the emphasis',
    artist: 'Electro-funk',
    tags: ['bass', 'funk', 'vocal', 'filter'],
    level: 3,
    blurb: 'It is trying to tell you something, and it is rude.',
    how: 'A vowel is a peak in a particular place. "Oh" is low and round, "ee" is high and thin. So move the peak with CUTOFF FREQUENCY and sharpen it with EMPHASIS as it goes up, one hand to each, and the bass begins to talk. The drummer can take the notes, which stay simple and leave room for the words.',
    bpm: 100,
    riff: beatRiff('G2*1 G2*0.5 A#2*0.5 C3*1.5 A#2*0.5 G2*1 F2*0.5 D2*0.5 G2*2'),
    steps: [
      {
        title: 'A throat',
        module: 'osc',
        why: 'A wide pulse and a sawtooth at the same pitch: plenty of overtones to choose from.',
        set: { ...osc(1, '8', 'wide', 8), ...osc(2, '8', 'saw', 6, 0.06) },
        listen: 'a coarse buzz.',
      },
      {
        title: 'A mouth, shut',
        module: 'filter',
        why: 'CUTOFF low, EMPHASIS part way. No contour, because your hands are the contour.',
        set: { ...filter(-2.2, 4, 0), ...contours([0, 4, 10], [0, 2, 9]), 'ctl.glide': 1.6 },
        listen: '"oh". Turn CUTOFF FREQUENCY up a little for "ah".',
      },
    ],
    context: { 'filter.cutoff': 'Which vowel.', 'filter.emphasis': 'How clearly it is spoken.' },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Turn CUTOFF FREQUENCY from −2 to 1 and back on one long note',
        hear: '"Oh-ah-ee-ah-oh."',
      },
      {
        id: 'filter.emphasis',
        try: 'Raise EMPHASIS from 4 to 7 as CUTOFF FREQUENCY goes up',
        hear: 'The mumbling stops and the words come out.',
      },
    ],
  },
  {
    id: 'mm-elbow-grease',
    name: 'Elbow Grease',
    ref: 'A chattering clavinet line put through a wah that is worked by hand on CUTOFF FREQUENCY',
    artist: '70s funk',
    tags: ['keys', 'funk', 'clavinet', 'filter'],
    level: 2,
    blurb: 'Scratchy, busy, and always moving somewhere.',
    how: 'A wah pedal is a resonant filter with a foot on it. Here your hand is the foot. The line is choppy, all short notes and rests, and the wah moves slower than the notes do, so each one is caught in a different place. A narrow pulse has the wiry sound of a struck string held under a damper.',
    bpm: 106,
    riff: beatRiff(
      'E3*0.25~0.15 E3*0.25~0.15 -*0.25 G3*0.25~0.15 E3*0.25~0.15 A3*0.25~0.2 -*0.25 A#3*0.25~0.15 B3*0.5~0.35 A3*0.25~0.15 G3*0.25~0.15 -*0.25 E3*0.25~0.15 D3*0.25~0.15 E3*0.25~0.24'
    ),
    steps: [
      {
        title: 'Wire',
        module: 'osc',
        why: 'A narrow pulse, with another a shade apart for a second string.',
        set: { ...osc(1, '8', 'narrow', 8), ...osc(2, '8', 'narrow', 6, 0.05) },
        listen: 'thin and bright.',
      },
      {
        title: 'The pedal',
        module: 'filter',
        why: 'EMPHASIS high enough to honk. A short contour gives each note its scratch.',
        set: { ...filter(-0.8, 5.5, 2.5), ...contours([0, 1.6, 2], [0, 1.4, 8]) },
        listen: 'a nasal scratch. Rock CUTOFF FREQUENCY once a beat.',
      },
    ],
    context: {
      'filter.cutoff': 'The pedal. Slower than the notes.',
      'filter.contour': 'The scratch on each note, separate from the wah.',
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Rock CUTOFF FREQUENCY between −1.5 and 1.5 every two beats',
        hear: '"Wacka-wacka", and an urge to chase somebody across a rooftop.',
      },
      {
        id: 'osc1.wave',
        try: 'Set both oscillators to square',
        hear: 'Rounder and less scratchy, more organ than clavinet.',
      },
    ],
  },
  {
    id: 'mm-snare-to-spare',
    name: 'Snare to Spare',
    ref: 'A marching snare from white noise and a short, tuned knock, for rolls and rattles',
    artist: 'Marching band',
    tags: ['perc', 'snare', 'noise', 'march'],
    level: 1,
    blurb: 'A crack, a rattle, and a parade coming up the street.',
    how: 'A snare drum is two sounds: the knock of the skin and the rattle of the wires under it. The triangle is the skin and white noise is the wires. The filter closes a little faster than the loudness, so the rattle goes dull before it goes quiet, as it does in a street.',
    bpm: 112,
    riff: beatRiff(
      'G3*0.5~0.2 G3*0.25~0.15 G3*0.25~0.15 G3*0.5~0.2 G3*0.5~0.2 G3*0.25~0.15 G3*0.25~0.15 G3*0.25~0.15 G3*0.25~0.15 G3*1~0.9'
    ),
    steps: [
      {
        title: 'Skin and wires',
        module: 'mixer',
        why: 'A triangle for the skin and more white noise than triangle.',
        set: {
          ...osc(1, '8', 'tri', 5),
          'mix.noiseOn': true,
          'mix.noise': 9,
          'noise.colour': 'white',
        },
        listen: 'a hiss with a tone hidden in it.',
      },
      {
        title: 'Crack',
        module: 'env',
        why: 'Both contours fall at once, the filter sooner.',
        set: { ...filter(1, 1, 5), ...contours([0, 2.2, 0], [0, 3, 0]) },
        listen: 'a dry, short crack.',
      },
    ],
    context: {
      'mix.noise': 'The wires. Down is a tom, up is a snare.',
      'aenv.decay': 'How loose the wires are.',
    },
    tweaks: [
      {
        id: 'aenv.decay',
        try: 'Lengthen DECAY TIME to 4.5',
        hear: 'A bigger drum in a bigger street.',
      },
      { id: 'mix.noise', try: 'Turn NOISE down to 3', hear: 'The wires are switched off.' },
    ],
  },
  {
    id: 'mm-wet-finger',
    name: 'Wet Finger',
    ref: 'Glasses played round the rim, from a filter that sings by itself with no oscillator at all',
    artist: 'Parlour music',
    tags: ['keys', 'glass', 'filter', 'soft'],
    level: 2,
    blurb: 'No oscillators, only a filter humming to itself.',
    how: 'Turn EMPHASIS far enough and the filter rings at its own CUTOFF, a pure tone with no oscillator behind it. Both KEYBOARD CONTROL switches on make it follow the keys, and it becomes a fourth oscillator that can only sing sine waves. A trace of pink noise is the finger on the rim. Tune it with CUTOFF FREQUENCY.',
    bpm: 70,
    riff: beatRiff('E4*2 G4*1 B4*1 A4*2 F#4*1 G4*1'),
    steps: [
      {
        title: 'Silence the oscillators',
        module: 'mixer',
        why: 'All three out. A little pink noise in, to set the filter ringing and to be the finger.',
        set: { 'mix.osc1On': false, 'mix.noiseOn': true, 'mix.noise': 2, 'noise.colour': 'pink' },
        listen: 'a faint breath.',
      },
      {
        title: 'Make the filter sing',
        module: 'filter',
        why: 'EMPHASIS at the top, and both KEYBOARD CONTROL switches on so that its pitch follows the keys.',
        set: { ...filter(-0.27, 10, 0), 'filter.kbd1': true, 'filter.kbd2': true },
        listen: 'a clear, glassy note. Turn CUTOFF FREQUENCY to tune it.',
      },
      {
        title: 'Round the rim',
        module: 'env',
        why: 'A slow start and a slow end, with a slide between one glass and the next.',
        set: { ...contours([0, 4, 10], [3.4, 5.4, 9]), 'ctl.glide': 1.4 },
        listen: 'glasses that take a moment to speak.',
      },
    ],
    context: {
      'filter.cutoff': 'This is the tuning knob now.',
      'filter.emphasis': 'At the top the filter makes its own note. Below about 9 it falls silent.',
    },
    tweaks: [
      {
        id: 'filter.kbd2',
        try: 'Switch KEYBOARD CONTROL 2 off',
        hear: 'The keys still move the pitch but an octave is no longer an octave.',
      },
      { id: 'mix.noise', try: 'Raise NOISE to 5', hear: 'More finger than glass.' },
    ],
  },
  {
    id: 'mm-rain-on-tin',
    name: 'Rain on Tin',
    ref: 'Random drips and patters on a shed roof, from noise shaking a resonant filter as the mod wheel rises',
    artist: 'Field recording',
    tags: ['fx', 'rain', 'mod-wheel', 'ambient'],
    level: 3,
    blurb: 'A dry hiss, then a drip, then the whole sky.',
    how: 'The right side of MODULATION MIX can be noise, and noise is random. The mod wheel sends it to a filter that is close to singing, so the filter is knocked about at random and pings at whatever pitch it lands on. A little is a few drips. A lot is a downpour. Nothing about it repeats, which is why it sounds like weather and not like a loop.',
    bpm: 60,
    riff: beatRiff('C4*4 G4*2 C4*2'),
    steps: [
      {
        title: 'Air',
        module: 'mixer',
        why: 'Pink noise and no oscillators.',
        set: { 'mix.osc1On': false, 'mix.noiseOn': true, 'mix.noise': 5, 'noise.colour': 'pink' },
        listen: 'a soft rush.',
      },
      {
        title: 'A tin roof',
        module: 'filter',
        why: 'EMPHASIS just short of singing, so anything that touches the filter rings.',
        set: { ...filter(0.5, 8.4, 0), 'filter.kbd1': true, ...contours([0, 4, 10], [3, 5, 10]) },
        listen: 'a hollow, metallic hush.',
      },
      {
        title: 'Drops',
        module: 'mod',
        why: 'NOISE as the right-hand source, MODULATION MIX fully right and FILTER MODULATION on. The mod wheel starts the rain.',
        set: { 'mod.srcB': 'noise', 'mod.mix': 10, 'mod.toFilter': true },
        listen: 'raise the mod wheel and count the drips until you cannot.',
      },
    ],
    context: {
      'filter.emphasis': 'The tin. Lower it and the roof is thatched.',
      'filter.cutoff': 'The size of the drops.',
    },
    tweaks: [
      {
        id: 'filter.cutoff',
        try: 'Raise CUTOFF FREQUENCY to 2.5, with the mod wheel up',
        hear: 'Fine, sharp rain, close to hail.',
      },
      {
        id: 'noise.colour',
        try: 'Set the noise to WHITE, with the mod wheel up',
        hear: 'The drops run together into spray.',
      },
    ],
  },
  {
    id: 'mm-pizzicato',
    name: 'Tiptoe Pizzicato',
    ref: 'A plucked string section on tiptoe, short, round and slightly comic',
    artist: 'Cartoon score',
    tags: ['strings', 'pluck', 'orchestral', 'comic'],
    level: 1,
    blurb: 'Somebody is creeping across the kitchen for the biscuits.',
    how: 'A plucked violin is loud for an instant and then mostly wood. Two sawtooths make the string, and the filter shuts so fast that only the first moment is bright. No sustain at all, on either contour. Leave gaps between the notes, since the silence is where the creeping happens.',
    bpm: 108,
    riff: beatRiff(
      'E3*0.5~0.2 -*0.5 G3*0.5~0.2 -*0.5 A#3*0.5~0.2 A3*0.5~0.2 G3*0.5~0.2 F#3*0.5~0.2 E3*0.5~0.2 -*0.5 B3*0.5~0.2 -*0.5 E4*0.5~0.2 D#4*0.5~0.2 B3*1~0.9'
    ),
    steps: [
      {
        title: 'A few players',
        module: 'osc',
        why: 'Two sawtooths a little apart, and a triangle for the wood.',
        set: { ...osc(1, '8', 'saw', 7), ...osc(2, '8', 'saw', 6, 0.08), ...osc(3, '8', 'tri', 5) },
        listen: 'a buzzing unison.',
      },
      {
        title: 'Pluck',
        module: 'env',
        why: 'CUTOFF low, a deep and very short contour, and a loudness that dies in a quarter of a second.',
        set: {
          ...filter(-2, 1.5, 5.5),
          'filter.kbd1': true,
          ...contours([0, 1.6, 0], [0, 2.9, 0]),
        },
        listen: 'a round "pum", with a finger in it.',
      },
    ],
    context: {
      'fenv.decay': 'The fingertip. Longer is a harp.',
      'aenv.decay': 'The wood of the instrument.',
    },
    tweaks: [
      { id: 'aenv.decay', try: 'Lengthen DECAY TIME to 5', hear: 'The creeper has found a harp.' },
      {
        id: 'osc1.range',
        try: 'Drop all three oscillators to 16’',
        hear: 'Double basses, and a much heavier burglar.',
      },
    ],
  },
  {
    id: 'mm-mandolin-moon',
    name: 'Mandolin Tremolo',
    ref: 'A plucked string held alive by a fast tremolo, brought in on the mod wheel for the long notes',
    artist: 'Italian café',
    tags: ['strings', 'folk', 'tremolo', 'mod-wheel'],
    level: 3,
    blurb: 'A picked tune, with a shiver on the notes that last.',
    how: 'A mandolin’s note is over in a moment, so its players pick the long ones over and over. Here a square LFO flips the filter open and shut, and the mod wheel says how far. The short notes are plucked with the wheel down. On a long one, raise it and the pick begins to flutter. Two strings at each pitch, a little apart, are the instrument’s pairs.',
    bpm: 90,
    riff: beatRiff('E5*0.5 D5*0.5 C5*2 B4*0.5 C5*0.5 A4*2 G4*0.5 B4*0.5 C5*1'),
    steps: [
      {
        title: 'A pair of strings',
        module: 'osc',
        why: 'Two narrow pulses, one sharp by a few hundredths. Every string on a mandolin has a twin.',
        set: { ...osc(1, '8', 'narrow', 7), ...osc(2, '8', 'narrow', 6.5, 0.09) },
        listen: 'a thin, chiming pair.',
      },
      {
        title: 'Pick',
        module: 'env',
        why: 'A quick bright front, and enough sustain left under it for the tremolo to work on.',
        set: {
          ...filter(-0.6, 2.5, 4),
          'filter.kbd1': true,
          'filter.kbd2': true,
          ...contours([0, 2.4, 2], [0, 4.4, 6]),
        },
        listen: 'a plucked note with a dim tail.',
      },
      {
        title: 'The fluttering wrist',
        module: 'mod',
        why: 'FILTER MODULATION on and the LFO on its square wave, at about twelve strokes a second. The mod wheel starts the wrist.',
        set: {
          'mod.toFilter': true,
          'mod.mix': 10,
          'mod.srcB': 'lfo',
          'lfo.shape': 'sq',
          'lfo.rate': lfoAt(12),
        },
        listen: 'hold a note and raise the mod wheel. The tail breaks into picking.',
      },
    ],
    context: {
      'lfo.shape': 'Square, for separate strokes. A triangle would only shimmer.',
      'lfo.rate': 'The speed of the wrist.',
    },
    tweaks: [
      {
        id: 'lfo.rate',
        try: 'Slow the LFO to 5.5, with the mod wheel up',
        hear: 'A beginner’s wrist.',
      },
      {
        id: 'lfo.shape',
        try: 'Set the LFO to triangle, with the mod wheel up',
        hear: 'The picking melts into a shimmer.',
      },
    ],
  },
  {
    id: 'mm-upright-walk',
    name: 'Upright Walk',
    ref: 'A plucked double bass walking in quarter notes, with one bluesy push of the pitch wheel',
    artist: 'Swing jazz',
    tags: ['bass', 'jazz', 'acoustic', 'pitch-wheel'],
    level: 2,
    blurb: 'Smoke, a small stage, and four in the bar.',
    how: 'A double bass has a soft front, a woody middle and not much top. A triangle gives the note and a quiet triangle-saw an octave up the wood. The loudness fades slowly under a filter that closes fast. With no frets, a player leans into a note from just beneath it, and the pitch wheel does that: start a little under and let the spring bring it home.',
    bpm: 116,
    riff: beatRiff('F2*1 A2*1 C3*1 D3*1 A#2*1 D3*1 C3*0.75 A2*0.25 G2*1'),
    steps: [
      {
        title: 'Gut and wood',
        module: 'osc',
        why: 'A triangle for the string, with a little triangle-saw above it for the body.',
        set: { ...osc(1, '8', 'tri', 9), ...osc(2, '4', 'shark', 2.5, 0.04) },
        listen: 'a round, plain tone.',
      },
      {
        title: 'A thumb on the string',
        module: 'env',
        why: 'The filter shuts quickly for the pluck and the loudness falls slowly for the ring.',
        set: {
          ...filter(-1.8, 1.5, 3.5),
          'filter.kbd1': true,
          ...contours([0, 2.2, 0], [0.2, 5.4, 0]),
          'ctl.glide': 0.8,
        },
        listen: 'a thump that sings for a while after.',
      },
    ],
    context: {
      'mix.osc2': 'The wooden body. Too much and it is a guitar.',
      'ctl.glide': 'A trace, for a hand moving along a neck with no frets.',
    },
    tweaks: [
      {
        id: 'ctl.glide',
        try: 'Turn GLIDE to 0, strike a note with the pitch wheel held slightly back, then let it go',
        hear: 'Every lean into a note is now your hand’s, and none of it the knob’s.',
      },
      {
        id: 'aenv.decay',
        try: 'Shorten DECAY TIME to 3',
        hear: 'An old recording, with a tired string.',
      },
    ],
  },
];
