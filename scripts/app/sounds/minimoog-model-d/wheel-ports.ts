/**
 * Model D patches whose modulation is always on, brought to the Minimoog with it on the mod wheel (`f-library-blueprint`
 * t-489). `port.ts` leaves them out, since the Minimoog has no MOD DEPTH to hold them there. Here each is given what the
 * wheel changes, written by hand: its explanation, the step that sets the modulation up, a riff with notes long enough
 * to lean on, and a song whose lane is the wheel. The rest of the panel is the Model D's, through `port.ts`.
 */
import type { PatternRole } from '@prisma/client';
import type { ControlValues, PhraseNote } from '@/lib/app/synths/contract';
import { moves, wave, type Lane } from '@/scripts/app/sounds/lane-kit';
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { portModelD, portProblem } from '@/scripts/app/sounds/minimoog-model-d/port';
import { beatRiff, heldThrough, type RiffSong } from '@/scripts/app/sounds/riff-songs';

interface OnTheWheel {
  bpm?: number;
  artist?: string;
  ref?: string;
  blurb?: string;
  how: string;
  /** The step that points the modulation, in place of the Model D's. */
  step: [title: string, why: string, listen: string];
  /** What to do with the wheel, and what is heard. */
  wheel: [tryIt: string, hear: string];
  /** Notes on controls that would no longer be true; null takes one out. */
  context?: Record<string, string | null>;
  /** Other words of the Model D's that promise the modulation with the wheel down, and what to say instead. */
  say?: [from: string, to: string][];
  riff: PhraseNote[];
  song: {
    name: string;
    role: PatternRole;
    genre: string;
    b: string;
    wheel: [a: Lane, b: Lane];
    notes: string;
  };
}

/**
 * The wheel over held notes, in beats of a riff in sixteenths: from rest it rises through each span to `peak`, then
 * falls back over `fall` steps, home by the span's end.
 */
const sing =
  (peak: number, spans: [from: number, to: number][], fall = 1): Lane =>
  (c) => {
    const points: Record<number, number> = { 0: 0 };
    for (const [from, to] of spans) {
      points[from * 4] = 0;
      points[to * 4 - fall] = peak;
      points[to * 4] = 0;
    }
    return moves(points)(c);
  };

const LFO = 'the LFO (low-frequency oscillator, a slow wave that moves other controls)';

const PORTS: Record<string, OnTheWheel> = {
  // ── Leads ──
  'lucky-lead': {
    how: 'A square wave has only odd harmonics, which gives the hollow, clarinet-like tone. Two squares an octave apart thicken it. Glide makes the pitch slide between notes, and the filter is left fairly open so the tone stays pure. The vibrato is yours: it waits on the mod wheel until a note is long enough to deserve it.',
    step: [
      'Vibrato, waiting on the wheel',
      `OSCILLATOR MODULATION on, with ${LFO} as its source. The mod wheel decides how much of it reaches the pitch.`,
      'no change at first. Hold a long note, push the mod wheel up a little, and it starts to waver.',
    ],
    wheel: [
      'Bring the mod wheel in only on the last note',
      'The whole phrase seems to lean towards it.',
    ],
    riff: beatRiff('D4*1 F4*1 C5*2 A4*0.5 G4*0.5 D4*3'),
    song: {
      name: 'Gliding square: the long way home',
      role: 'lead_line',
      genre: 'Progressive rock',
      b: 'G4*1 A#4*1 F5*2 D5*1 C5*0.5 A4*0.5 D4*2',
      wheel: [
        sing(0.03, [
          [2.5, 4],
          [5.5, 8],
        ]),
        sing(0.045, [
          [2.5, 4],
          [6.5, 8],
        ]),
      ],
      notes:
        'Part B climbs to a high F and falls back to D. The mod wheel sings on the long notes only.',
    },
  },
  'gfunk-whistle': {
    how: 'The tone is nearly a sine wave. A triangle oscillator has very few harmonics, and the filter trims off what is left. All of the expression comes from glide and from the mod wheel, which shakes the pitch as much or as little as you like.',
    step: [
      'Vibrato, waiting on the wheel',
      `The pitch is wired to ${LFO}, and the mod wheel opens the way. A whistler lets a note settle before shaking it, and so can you.`,
      'a plain, straight whistle, then a wobble as the mod wheel comes up.',
    ],
    wheel: [
      'Push the mod wheel up after each slide has landed',
      'The note arrives straight, then shivers.',
    ],
    riff: beatRiff('A5*2 G5*0.5 E5*0.5 A5*1 C6*1.5 B5*0.5 G5*2'),
    song: {
      name: 'Coast whistle: windows down',
      role: 'lead_line',
      genre: 'West Coast hip-hop',
      b: 'F5*2 E5*0.5 C5*0.5 F5*1 G5*1.5 A5*0.5 E5*2',
      wheel: [
        sing(0.035, [
          [1, 2],
          [6.5, 8],
        ]),
        sing(0.05, [
          [1, 2],
          [6, 8],
        ]),
      ],
      notes:
        'The tune drops to F for part B. The mod wheel shakes each long note once it has landed.',
    },
  },
  'wavering-saw-lead': {
    blurb:
      'A buzzy sawtooth lead that slides between notes and starts to waver as you push the wheel.',
    how: 'Two sawtooths an octave apart make a thick, reedy tone, and glide makes each note slide in from the last one. A slow triangle LFO on pitch gives a wide, uneasy waver. On the mod wheel it can come and go, so the lead can stand cold and still for a bar and then lose its nerve.',
    step: [
      'A slow, deep waver, on the wheel',
      `The pitch is wired to ${LFO}, set slower than a normal vibrato. The mod wheel sets how far it swings.`,
      'a cold, steady line. Raise the mod wheel and it starts to sway.',
    ],
    wheel: [
      'Leave the mod wheel a quarter of the way up',
      'The pitch swings several semitones and the tune falls apart.',
    ],
    context: {
      'mod.mix': 'Fully right, so the mod wheel brings in only the LFO.',
      'osc2.freq': 'A small detune on the lower saw adds slow beating of its own.',
    },
    riff: beatRiff('E4*1.5 G4*0.5 F#4*2 B3*1 D4*1 E4*2'),
    song: {
      name: 'Wavering saw: losing its nerve',
      role: 'lead_line',
      genre: 'Early electronic pop',
      b: 'C4*1.5 E4*0.5 D4*2 G3*1 A3*1 B3*2',
      wheel: [
        sing(0.05, [
          [2, 4],
          [6, 8],
        ]),
        wave(0.02, 0.09, 32),
      ],
      notes:
        'Part A wavers only at the end of each line. In part B the mod wheel never comes home.',
    },
  },
  'singing-filter-lead': {
    blurb:
      'A vocal, gliding lead with a resonant peak on every note. The wheel’s vibrato moves the filter as well as the pitch.',
    how: 'The voice-like quality comes from three things. Emphasis at 5 with full keyboard tracking puts a resonant peak at the same place above every note, like a fixed vowel. A filter attack of about 90 ms makes each note open like a mouth. And both modulation switches are on, so the mod wheel shakes pitch and tone together, as a singer’s vibrato does. This is a two-handed sound: one on the keys and one on the wheel.',
    step: [
      'One wheel for pitch and tone',
      `OSCILLATOR MODULATION and FILTER MODULATION both on, so ${LFO} moves the two at once. The mod wheel says how far.`,
      'on long notes, push the mod wheel and hear the vowel wobble along with the pitch.',
    ],
    wheel: [
      'Shake a long note by rocking the mod wheel',
      'The vibrato swells and sinks like a singer running out of breath.',
    ],
    context: { 'mod.toFilter': 'On, so the mod wheel moves the cutoff as well as the pitch.' },
    riff: beatRiff('F4*1 G#4*0.5 A#4*0.5 C5*2 D#5*0.5 C5*0.5 A#4*1 F4*2'),
    song: {
      name: 'Singing filter: second breath',
      role: 'lead_line',
      genre: 'Progressive rock',
      b: 'F5*1.5 D#5*0.5 C5*2 G#4*0.5 A#4*0.5 C5*1 A#4*2',
      wheel: [
        sing(0.04, [
          [2.5, 4],
          [6, 8],
        ]),
        sing(0.06, [
          [0.5, 1.5],
          [2.5, 4],
          [6, 8],
        ]),
      ],
      notes:
        'Part B begins at the top of the line. The mod wheel works harder there, on three notes and not two.',
    },
  },
  'growl-filter-lead': {
    blurb:
      'A hard, brassy lead that snarls when you push the wheel: Oscillator 3 shakes the filter at audio rate.',
    how: 'Two hot sawtooths and a fast, deep filter contour give the hard front edge. The snarl is Oscillator 3, a square wave an octave below the note, sent to the filter cutoff as well as to the mixer. It moves the cutoff once per cycle, far too fast to hear as a wobble, so you hear a growl. The mod wheel sets how much. Because Oscillator 3 follows the keyboard, the growl keeps its character on every note.',
    step: [
      'Oscillator 3 to the filter',
      'MODULATION MIX fully left and FILTER MODULATION on, so Oscillator 3 reaches the cutoff at audio rate. The mod wheel lets it in.',
      'a clean, hard lead that begins to rasp as the mod wheel comes up.',
    ],
    wheel: [
      'Sweep the mod wheel to the top on a held note',
      'Clean, then a rasp, then a torn, clanging snarl.',
    ],
    context: { 'mod.mix': 'Fully left, so the mod wheel brings in only Oscillator 3.' },
    say: [
      [
        'a fast run where every note has the hard front edge and the growl, with clean gaps between.',
        'a fast run where every note has the hard front edge, with clean gaps between. Push the mod wheel up and the growl joins it.',
      ],
    ],
    riff: beatRiff(
      'D4*0.5 D4*0.25 F4*0.25 G4*0.5 A4*1.25 G4*0.25 F4*0.5 D4*0.5 C4*0.5 F4*0.25 E4*0.25 D4*0.5 A3*0.75 C4*0.25 D4*1.5'
    ),
    song: {
      name: 'Growl: bared teeth',
      role: 'lead_line',
      genre: 'Progressive rock',
      b: 'F4*0.5 F4*0.25 G#4*0.25 A#4*0.5 C5*1.25 A#4*0.25 G#4*0.5 F4*0.5 E4*0.5 G4*0.25 F4*0.25 E4*0.5 C4*0.75 B3*0.25 A3*1.5',
      wheel: [
        moves({ 0: 0.02, 5: 0.02, 10: 0.3, 14: 0.02, 25: 0.02, 31: 0.35 }),
        moves({ 0: 0.1, 5: 0.1, 10: 0.5, 14: 0.1, 24: 0.1, 29: 0.6, 31: 0.3 }),
      ],
      notes:
        'The riff is short and clean and the held notes snarl. Part B is a third higher and angrier.',
    },
  },
  'breathy-flute-lead': {
    blurb:
      'A soft, flute-like lead: a pure tone with a little breath noise and a gentle start to each note.',
    how: 'A flute or ocarina is close to a pure tone plus the sound of moving air. The triangle wave supplies the tone and a little pink noise through the same filter supplies the air. Both contours have a short attack, so notes speak softly like a blown pipe instead of clicking on. A player adds vibrato from the diaphragm once the note is steady, and here that is the mod wheel.',
    step: [
      'Vibrato from the wheel',
      `OSCILLATOR MODULATION on, so ${LFO} can reach the pitch. The mod wheel is the player’s breath.`,
      'a long note that starts plain. Push the mod wheel a very little and it warms up.',
    ],
    wheel: [
      'Raise the mod wheel slowly on the last note, then let it fall',
      'The note blooms and dies away like a breath running out.',
    ],
    riff: beatRiff('E5*1 G5*0.5 A5*0.5 B5*2 A5*0.5 G5*0.5 E5*1 D5*2'),
    song: {
      name: 'Breathy flute: over the water',
      role: 'lead_line',
      genre: 'New romantic',
      b: 'C5*1 E5*0.5 G5*0.5 A5*2 G5*0.5 E5*0.5 D5*1 E5*2',
      wheel: [
        sing(0.02, [
          [2.5, 4],
          [6.5, 8],
        ]),
        sing(0.028, [
          [2.5, 4],
          [6, 8],
        ]),
      ],
      notes:
        'Part B moves the tune under C and brings it back to E. The mod wheel breathes on the long notes.',
    },
  },
  'mellow-drift-lead': {
    blurb:
      'A warm, unhurried lead whose tone drifts brighter and darker as far as the wheel lets it.',
    how: 'Most leads get their movement from pitch vibrato. This one keeps the pitch steady and moves the tone instead. A very slow LFO, one cycle every two and a half seconds, leans on the filter, and the mod wheel says how hard. Down, the lead is still and close. Up, long notes slowly open and close. Glide of about a third of a second joins them.',
    step: [
      'Let the wheel move the tone',
      `FILTER MODULATION on, with ${LFO} turned very slow. The mod wheel sets how far the tone drifts.`,
      'a long note that stays still until the mod wheel comes up, then slowly brightens and darkens.',
    ],
    wheel: [
      'Leave the mod wheel half way up',
      'The drift becomes a tide, more than two octaves of filter each way.',
    ],
    context: {
      'mod.toFilter':
        'On, so the mod wheel moves the tone. OSCILLATOR MODULATION is off, so the pitch stays steady.',
    },
    say: [['Raise to 5', 'Raise to 5, with the mod wheel up']],
    riff: beatRiff('A4*2 C5*1 B4*1 G4*2 E4*1 G4*1'),
    song: {
      name: 'Mellow drift: afternoon light',
      role: 'lead_line',
      genre: 'Downtempo',
      b: 'F4*2 A4*1 C5*1 B4*2 G4*2',
      wheel: [moves({ 0: 0, 8: 0.05, 24: 0.18, 31: 0.05 }), moves({ 0: 0.05, 16: 0.3, 31: 0.05 })],
      notes: 'The mod wheel moves once a part, slower than the notes. Part B drifts further.',
    },
  },
  'ribbon-slide-lead': {
    how: 'On Abbey Road the Moog lines were played on a modular with a ribbon controller, a strip you slide a finger along, so the pitch moved smoothly between notes instead of stepping. GLIDE does the same job here. The tone is a soft, high wave with most of its buzz filtered off, and the filter contour has a slow attack, so a held note opens over about a second. The small shake a finger gives the ribbon is on the mod wheel.',
    step: [
      'The finger’s shake, on the wheel',
      `The pitch is wired to ${LFO} at an easy speed. The mod wheel brings in as much as a finger rocking on a ribbon would.`,
      'hold a note and rock the mod wheel at the very bottom of its travel. Without it the line sounds like an organ.',
    ],
    wheel: [
      'Keep the mod wheel barely off its rest',
      'A shimmer you feel more than hear, which is all this line wants.',
    ],
    riff: beatRiff('E5*1.5 F#5*0.5 G#5*2 B5*1 A5*0.5 G#5*0.5 E5*2'),
    song: {
      name: 'Ribbon slide: thaw',
      role: 'lead_line',
      genre: 'Late-60s pop',
      b: 'C#6*1.5 B5*0.5 A5*2 F#5*1 G#5*0.5 A5*0.5 B5*2',
      wheel: [
        sing(0.012, [
          [2.5, 4],
          [6.5, 8],
        ]),
        sing(0.018, [
          [2.5, 4],
          [6.5, 8],
        ]),
      ],
      notes:
        'Part B answers from above and stops on B, asking for the first line again. The mod wheel barely moves.',
    },
  },
  'osc3-vowel-voice': {
    artist: 'Ambient vocal',
    ref: 'An open "oh" held still by a resonant filter, whose vibrato the mod wheel brings in, not quite even',
    blurb:
      'A singing voice on an open vowel. The wheel gives it a vibrato that is never mechanically even.',
    how: 'A voice keeps its vowel in the same place whatever note it sings, so both KEYBOARD CONTROL switches are off and a resonant filter holds the vowel still while the notes move under it. The vibrato is made the way it was on the 1970 Minimoog, before it had an LFO: Oscillator 3 off the keyboard at LO range. MODULATION MIX sits mostly on Oscillator 3 with a touch of noise, which roughens the swing a little, as a throat does. The mod wheel brings both in.',
    step: [
      'Mostly Oscillator 3, a little noise',
      'The left source to OSC. 3, the right to NOISE, and MODULATION MIX just off the left end. The mod wheel sends the blend to the pitch.',
      'raise the mod wheel on a long note. The swing is regular, but not perfectly so.',
    ],
    wheel: ['Bring the mod wheel in halfway through each long note', 'A hum becomes a singer.'],
    riff: beatRiff('E4*2 G4*2 A4*3 G4*1'),
    song: {
      name: 'Vowel voice: evensong',
      role: 'lead_line',
      genre: 'Ambient',
      b: 'C5*2 B4*1 A4*1 G4*2 E4*2',
      wheel: [
        sing(0.025, [
          [1, 2],
          [5, 7],
        ]),
        sing(0.035, [
          [0.5, 2],
          [6, 8],
        ]),
      ],
      notes:
        'Part B starts at the top of the voice and settles. The mod wheel comes in late on each long note.',
    },
  },
  'warbling-glide-lead': {
    blurb:
      'A high, reedy lead that slides between notes and warbles when you push the wheel, with a small squelch on the front of each note.',
    how: 'Bernie Worrell’s Minimoog lines on Mothership Connection sit high above the band and slide about playfully. Here a narrow pulse and a sawtooth, both at 4’, give a thin, bright tone that cuts through. GLIDE makes every note slide in from the last one, a short filter contour with some EMPHASIS adds a squelch to the start of each note, and the mod wheel sets off a fast, wide warble.',
    step: [
      'A warble on the wheel',
      `The pitch is wired to ${LFO}, set fast. The mod wheel turns the warble loose.`,
      'a sliding, squelchy line. Flick the mod wheel up on a held note and it trembles.',
    ],
    wheel: [
      'Throw the mod wheel up and straight back on one long note',
      'A cartoon double-take in the middle of the line.',
    ],
    riff: beatRiff('E5*0.5 G5*1 E5*0.5 D5*0.5 C5*1.5 A4*0.5 C5*0.5 D5*0.5 E5*0.5 C5*2'),
    song: {
      name: 'Warbling glide: landing lights',
      role: 'lead_line',
      genre: 'P-funk',
      b: 'A5*0.5 C6*1 A5*0.5 G5*0.5 E5*1.5 D5*0.5 E5*0.5 G5*0.5 A5*0.5 G5*2',
      wheel: [
        sing(0.05, [
          [2.5, 4],
          [6, 8],
        ]),
        sing(0.09, [
          [0.5, 1.5],
          [2.5, 4],
          [6, 8],
        ]),
      ],
      notes:
        'Part B jumps up and warbles wider. The mod wheel moves on held notes and stays out of the quick ones.',
    },
  },
  'steel-swell-lead': {
    how: 'An ambient pedal steel moves slowly between notes with the bar and fades in and out with the volume pedal. This sound takes those two moves. A slow loudness attack stands in for the volume pedal, and a long GLIDE for the bar sliding along the strings. A soft triangle-saw tone with a quiet triangle an octave above gives a warm, rounded note. The third move is the player rocking the bar on a held note, and that is the mod wheel.',
    step: [
      'Rock the bar with the wheel',
      `The pitch is wired to ${LFO}. The mod wheel is the hand on the bar.`,
      'let a note swell in, then bring the mod wheel up as it settles.',
    ],
    wheel: [
      'Rock the mod wheel gently up and down through a long note',
      'The shake comes and goes, as it does under a real hand.',
    ],
    riff: beatRiff('B4*2 C#5*1 E5*3 D#5*1 B4*1 G#4*3 F#4*1 G#4*4'),
    song: {
      name: 'Steel swell: two horizons',
      role: 'lead_line',
      genre: 'Ambient',
      b: 'C#5*2 E5*1 F#5*3 E5*1 C#5*1 B4*3 A4*1 B4*4',
      wheel: [
        sing(
          0.016,
          [
            [4, 6],
            [9, 11],
            [13, 16],
          ],
          3
        ),
        sing(
          0.022,
          [
            [4, 6],
            [9, 11],
            [13, 16],
          ],
          3
        ),
      ],
      notes:
        'Two slow lines, the second a step higher. The mod wheel rocks each long note after it has swelled in.',
    },
  },
  'dream-weaver-lead': {
    blurb: 'A soft, floating lead that glides between notes, with a slow sway on the wheel.',
    how: 'A floaty mid-70s lead: two triangles an octave apart for a pure, flute-like tone, and a long glide so each note drifts into the next. The slow sway is on the mod wheel, so it can gather as a phrase goes on and clear for the next.',
    step: [
      'A slow sway on the wheel',
      `OSCILLATOR MODULATION on, with ${LFO} set slow. The mod wheel sets how dreamy it gets.`,
      'a smooth, floating line that begins to sway as the mod wheel rises.',
    ],
    wheel: [
      'Raise the mod wheel steadily through the whole phrase',
      'It drifts further and further from the shore.',
    ],
    riff: beatRiff('D4*2 E4*1 G4*1 B4*2 A4*1 G4*1'),
    song: {
      name: 'Dreamy glide: falling upwards',
      role: 'lead_line',
      genre: 'Soft rock',
      b: 'C4*2 E4*1 A4*1 G4*2 F#4*1 D4*1',
      wheel: [moves({ 0: 0, 12: 0, 23: 0.03, 31: 0.005 }), moves({ 0: 0.005, 23: 0.05, 31: 0 })],
      notes: 'The mod wheel gathers across each part and lets go at its end. Part B sways further.',
    },
  },
  'singing-saw': {
    blurb:
      'An eerie, pure tone that slides slowly from note to note, and wavers as you raise the wheel.',
    how: 'A musical saw is bowed while the player bends the blade, giving a ghostly, pure tone with slow slides. A triangle with the filter closing off its few harmonics is nearly a sine. A long glide and a slow fade-in do the bending and bowing, and the mod wheel is the player’s knee, which shakes the blade.',
    step: [
      'Shake the blade with the wheel',
      `The pitch is wired to ${LFO}. The mod wheel sets how hard the blade is trembling.`,
      'a still, glassy tone, then a deep waver as the mod wheel comes up.',
    ],
    wheel: [
      'Let the mod wheel follow the loudness: up as the note swells, down as it fades',
      'The waver and the note become one gesture.',
    ],
    riff: beatRiff('E5*3 D5*1 G5*2 B4*2'),
    song: {
      name: 'Singing saw: empty barn',
      role: 'lead_line',
      genre: 'Indie folk',
      b: 'C5*3 D5*1 A5*2 F#5*2',
      wheel: [
        sing(
          0.07,
          [
            [1, 3],
            [4.5, 6],
            [6.5, 8],
          ],
          2
        ),
        sing(
          0.09,
          [
            [1, 3],
            [4.5, 6],
            [6.5, 8],
          ],
          2
        ),
      ],
      notes:
        'Part B reaches up to A and hangs on F sharp. The mod wheel shakes the blade on every long note.',
    },
  },
  'plantasia-lead': {
    blurb:
      'A sweet, rounded lead made to soothe houseplants, with a bubbling vibrato on the wheel.',
    how: 'Mother Earth’s Plantasia is warm, friendly Moog music. A square and a triangle give a soft, clarinet-like tone, the filter takes the edge off, and a little glide makes it sing. The bubbling vibrato is on the mod wheel, to be given out like water: a little, and often.',
    step: [
      'Bubbles on the wheel',
      `The pitch is wired to ${LFO}. The mod wheel lets the bubbles up.`,
      'a plain, sweet tune. A touch of the mod wheel on a long note sets it bubbling.',
    ],
    wheel: [
      'Give every note of a beat or more a small push of the mod wheel',
      'The tune seems to nod at you.',
    ],
    riff: beatRiff('G4*0.5 A4*0.5 C5*1 E5*1.5 D5*0.5 C5*0.5 A4*0.5 G4*1 C5*2'),
    song: {
      name: 'Plant lead: new leaves',
      role: 'lead_line',
      genre: 'Space-age pop',
      b: 'A4*0.5 B4*0.5 D5*1 F5*1.5 E5*0.5 D5*0.5 B4*0.5 A4*1 G4*2',
      wheel: [
        sing(0.028, [
          [2.25, 3.5],
          [6.25, 8],
        ]),
        sing(0.035, [
          [1.25, 2],
          [2.25, 3.5],
          [6.25, 8],
        ]),
      ],
      notes:
        'The same tune a step up, turning back at its end. The mod wheel bubbles on the held notes.',
    },
  },
  'ecstasy-soprano': {
    blurb: 'A soaring, wordless "aah" whose operatic vibrato is in your left hand.',
    how: 'A wordless soprano soars over a spaghetti-western score. A sawtooth and a triangle through a resonant filter that tracks the keyboard give an "aah" vowel. The vibrato is deep and a little fast, and it is on the mod wheel, because a great singer does not start with it. The note comes first and the vibrato is what she does with it.',
    step: [
      'Operatic vibrato on the wheel',
      `The pitch is wired to ${LFO}. The mod wheel takes the voice from a choirboy’s to a diva’s.`,
      'a straight, clear note that opens out as the mod wheel rises.',
    ],
    wheel: [
      'Hold the top note and take four beats to raise the mod wheel',
      'The oldest trick in opera, and it still works.',
    ],
    riff: beatRiff('E5*2 G5*1 A5*1 B5*3 A5*0.5 G5*0.5'),
    song: {
      name: 'Soprano: high noon',
      role: 'lead_line',
      genre: 'Western film score',
      b: 'C6*2 B5*1 G5*1 A5*2 E5*2',
      wheel: [
        sing(0.05, [
          [0.5, 2],
          [4.5, 7],
        ]),
        sing(0.07, [
          [0.5, 2],
          [4.5, 6],
          [6.5, 8],
        ]),
      ],
      notes:
        'Part B opens on the highest note of the song. The mod wheel arrives after each note does.',
    },
  },
  'rockmore-theremin': {
    blurb:
      'A pure, singing tone that glides between every note, with the player’s vibrato on the wheel.',
    how: 'A theremin is played without touching it, so every note slides into the next. Clara Rockmore played it like a violin, with careful slides and a singer’s vibrato made by trembling the hand in the air. A triangle with its edges filtered away is nearly a sine, and a long glide makes the slides. The trembling hand is your left one, on the mod wheel.',
    step: [
      'The trembling hand',
      `The pitch is wired to ${LFO}. The mod wheel stands in for the hand in the air.`,
      'a bare, gliding tone. It turns from a test signal into a player when the mod wheel moves.',
    ],
    wheel: [
      'Drop the mod wheel to nothing for each slide and bring it back on the landing',
      'Clean slides and warm notes, which is how a careful player does it.',
    ],
    riff: beatRiff('B4*2 D5*1 G5*3 F#5*1 E5*1'),
    song: {
      name: 'Theremin: the second encore',
      role: 'lead_line',
      genre: 'Romantic recital',
      b: 'C5*2 E5*1 A5*2 G5*1 D5*2',
      wheel: [
        sing(0.035, [
          [0.75, 2],
          [3.75, 6],
        ]),
        sing(0.045, [
          [0.75, 2],
          [3.75, 5],
          [6.5, 8],
        ]),
      ],
      notes:
        'The mod wheel is down for every slide and up once the note has landed. Part B reaches a tone higher.',
    },
  },
  'telstar-clavioline': {
    blurb: 'A thin, buzzy lead from the space-race 60s, with its wobble on the wheel.',
    how: 'Joe Meek’s "Telstar" melody was played on a clavioline, a small valve keyboard with a buzzy, nasal tone and wobbly vibrato. A narrow pulse with a resonant filter gives the buzz. The clavioline had its vibrato on a switch, and here the mod wheel does better, since it can come in by degrees.',
    step: [
      'The wobble, by degrees',
      `The pitch is wired to ${LFO}, set quick. The mod wheel launches it.`,
      'a thin, straight buzz that wobbles more the higher the mod wheel goes.',
    ],
    wheel: [
      'Set the mod wheel just off its rest and leave it there',
      'The 1962 sound, wobbling on every note.',
    ],
    riff: beatRiff('D5*1 G5*1.5 F#5*0.5 E5*0.5 D5*0.5 B4*1 C5*1 A4*0.5 B4*0.5 G4*1'),
    song: {
      name: 'Clavioline: second stage',
      role: 'lead_line',
      genre: 'Instrumental pop',
      b: 'E5*1 A5*1.5 G5*0.5 F#5*0.5 E5*0.5 C#5*1 D5*1 E5*0.5 F#5*0.5 D5*1',
      wheel: [moves({ 0: 0.01, 31: 0.03 }), moves({ 0: 0.03, 31: 0.05 })],
      notes:
        'Part B lifts the tune a tone. The mod wheel climbs the whole way and never comes down until the top of the loop.',
    },
  },
  'oxygene-lead': {
    blurb:
      'A soft, whistling lead whose colour shifts, as if through a phaser, when you raise the wheel.',
    how: 'The "Oxygène" melody floats over a bubbling bed with a phasing shimmer. Two triangles and a square very slightly detuned make the tone drift by themselves. A slow LFO on a resonant filter gives the phasing, and the mod wheel says how deep it goes.',
    step: [
      'Phasing on the wheel',
      `A resonant filter, wired to ${LFO}. The mod wheel sets how far the colour swings.`,
      'a soft whistle that begins to swirl as the mod wheel comes up.',
    ],
    wheel: [
      'Raise the mod wheel to half while a note is held',
      'A deep swoosh, closer to surf than to a phaser.',
    ],
    riff: beatRiff('C5*1 D5*0.5 E5*1.5 G5*1 E5*1 D5*0.5 C5*0.5 A4*2'),
    song: {
      name: 'Phasing lead: thin air',
      role: 'lead_line',
      genre: 'French electronic',
      b: 'F5*1 E5*0.5 D5*1.5 A5*1 G5*1 E5*0.5 D5*0.5 E5*2',
      wheel: [wave(0.03, 0.2, 32), wave(0.08, 0.35, 32)],
      notes: 'The mod wheel makes one slow arch over each part, higher in part B.',
    },
  },
  // ── Wind ──
  'tenor-sax-lead': {
    how: 'A saxophone is a reed driving a wide conical tube. The tone is buzzy, but the loudest part of it sits in the middle of the range. A sawtooth supplies the harmonics and a wide pulse tuned a hair sharp sits beside it, so the pair never quite line up and the tone keeps moving. EMPHASIS builds the peak in the middle, and a little pink noise puts air inside the note. A short GLIDE slurs the joins. Vibrato and growl come in together on the mod wheel, as a player leans into a note.',
    step: [
      'Slurs, with vibrato and growl on the wheel',
      `GLIDE slurs the notes, and ${LFO} waits on the mod wheel to shake pitch and tone at once.`,
      'push the mod wheel part-way through a long note. The vibrato and growl come in together.',
    ],
    wheel: [
      'Push the mod wheel up slowly through a long note, then take it back',
      'The note starts plain, grows a growl in the middle, and settles again.',
    ],
    riff: beatRiff('E4*0.5 G4*0.5 A4*1.5 C5*0.5 A4*0.5 G4*0.5 E4*2 D4*0.5 E4*0.5 A3*1'),
    song: {
      name: 'Tenor sax: last set',
      role: 'lead_line',
      genre: 'Soul jazz',
      b: 'C5*0.5 D5*0.5 E5*1.5 D5*0.5 C5*0.5 A4*0.5 G4*2 A4*0.5 G4*0.5 E4*1',
      wheel: [
        sing(0.025, [
          [1.25, 2.5],
          [4.5, 6],
        ]),
        sing(0.04, [
          [1.25, 2.5],
          [4.25, 6],
        ]),
      ],
      notes:
        'Part B goes up for its shout and comes home. The mod wheel leans on the two long notes of each line.',
    },
  },
  'open-trumpet-lead': {
    how: 'A trumpet gets brighter as the player puts more air behind the note, and that happens after the note has started. The filter contour copies it: the cutoff rests low and the contour takes about 110 ms to push it open. Two sawtooths barely detuned give the harmonics, and both keyboard control switches keep the tone brightening as the line climbs. A trumpeter’s vibrato comes last of all, at the end of the phrase, and that is the mod wheel.',
    step: [
      'Slurs, and vibrato on the wheel',
      `GLIDE joins the notes, and ${LFO} is set up for a vibrato that stays out until the mod wheel asks for it.`,
      'bring the mod wheel in on the long note at the end of the phrase.',
    ],
    wheel: [
      'Hold the last note and push the mod wheel',
      'The vibrato arrives late in the note, where a player would put it.',
    ],
    riff: beatRiff('G4*0.75 G4*0.25 C5*1 E5*2 D5*0.5 C5*0.5 A4*1 G4*2'),
    song: {
      name: 'Open trumpet: balcony',
      role: 'lead_line',
      genre: 'Cool jazz',
      b: 'A4*0.75 A4*0.25 D5*1 F5*2 E5*0.5 D5*0.5 B4*1 C5*2',
      wheel: [
        sing(0.02, [
          [3, 4],
          [6.75, 8],
        ]),
        sing(0.03, [
          [3, 4],
          [6.5, 8],
        ]),
      ],
      notes:
        'The call, then the same call a tone up, ending at home. The mod wheel touches only the ends of notes.',
    },
  },
  'hollow-clarinet-lead': {
    how: 'A clarinet is a cylindrical tube stopped at one end, so its tone is built almost entirely from odd harmonics. A square wave is the same thing, which is where the hollow, woody quality comes from. One oscillator only, because a second would beat against it and stop it sounding like a single pipe. The contour is kept tiny, so the tone barely changes over the note. Most clarinettists play without vibrato, so treat the mod wheel here as a spice.',
    step: [
      'Slurred notes, and a wheel to use sparingly',
      `GLIDE slurs notes together, and ${LFO} sits ready for the mod wheel.`,
      'push the mod wheel late in a held note, barely off its rest, and the vibrato comes in.',
    ],
    wheel: [
      'Try the line with no mod wheel at all, then with a little on the last note',
      'Straight is the orchestra. The little shake is the jazz club.',
    ],
    riff: beatRiff('F3*0.5 A3*0.5 C4*1 D4*0.5 C4*0.5 A3*1 G3*0.5 A3*0.5 A#3*1 A3*2'),
    song: {
      name: 'Hollow clarinet: after hours',
      role: 'lead_line',
      genre: 'Early jazz',
      b: 'A#3*0.5 D4*0.5 F4*1 G4*0.5 F4*0.5 D4*1 C4*0.5 D4*0.5 E4*1 F4*2',
      wheel: [sing(0.012, [[6.75, 8]]), sing(0.022, [[6.5, 8]])],
      notes: 'The mod wheel is used once a part, on the last note.',
    },
  },
  'reedy-bassoon-solo': {
    how: 'A bassoon is a double reed on a long conical tube. It is buzzy up close, but almost all of the energy sits low, so the tone is dark and a little hoarse. A sawtooth supplies the reed buzz and a wide pulse slightly flat beside it adds the hollow body of the tube. The filter rests low with both keyboard switches on, and a small contour with a slow front lets each note find its tone. A slow vibrato waits on the mod wheel for the notes that carry the tune.',
    step: [
      'Slurs, and vibrato on the wheel',
      `GLIDE slurs the phrase, and ${LFO} waits for the mod wheel.`,
      'push the mod wheel on a long note and the vibrato comes in.',
    ],
    wheel: [
      'Push the mod wheel on the long notes and leave the short ones dry',
      'The clown of the orchestra turns out to have feelings.',
    ],
    riff: beatRiff(
      'A2*0.5~0.15 E3*0.5~0.15 A3*1.5 G3*0.5 F3*0.5~0.15 E3*0.5~0.15 D3*2 C3*0.5~0.15 D3*0.5~0.15 E3*1'
    ),
    song: {
      name: 'Bassoon: the clown alone',
      role: 'lead_line',
      genre: 'Ballet score',
      b: 'D3*0.5~0.15 A3*0.5~0.15 C4*1.5 B3*0.5 A3*0.5~0.15 G3*0.5~0.15 F3*2 E3*0.5~0.15 B2*0.5~0.15 A2*1',
      wheel: [
        sing(0.016, [
          [1.25, 2.5],
          [4.25, 6],
        ]),
        sing(0.025, [
          [1.25, 2.5],
          [4.25, 6],
        ]),
      ],
      notes: 'Short notes hop and long ones sigh. The mod wheel moves only on the sighs.',
    },
  },
  'treble-recorder-line': {
    how: 'A recorder is a nearly pure tone with a distinctive noise at the front of each note, made by the air striking the lip of the instrument. The triangle wave supplies the tone. White noise sits in the mixer under a filter that rests just above the notes, and a very short filter contour, about 70 ms, opens the filter at the start of each note and lets the noise through for exactly that long. That burst is the chiff. A light vibrato waits on the mod wheel.',
    step: [
      'Slurred joins and a wheel vibrato',
      `GLIDE joins the notes, and ${LFO} is ready for the mod wheel.`,
      'push the mod wheel during a long note and the vibrato arrives.',
    ],
    wheel: [
      'Give the mod wheel a small push on the long notes only',
      'The player stops being a school class and becomes a soloist.',
    ],
    riff: beatRiff('C5*0.5 D5*0.5 E5*0.5 F5*0.5 G5*1.5 A5*0.5 G5*0.5 F5*0.5 E5*0.5 D5*0.5 E5*2'),
    song: {
      name: 'Treble recorder: gallery dance',
      role: 'lead_line',
      genre: 'Renaissance dance',
      b: 'A5*0.5 G5*0.5 F5*0.5 E5*0.5 D5*1.5 E5*0.5 F5*0.5 E5*0.5 D5*0.5 B4*0.5 C5*2',
      wheel: [
        sing(0.012, [
          [2.25, 3.5],
          [6.25, 8],
        ]),
        sing(0.018, [
          [2.25, 3.5],
          [6.25, 8],
        ]),
      ],
      notes:
        'Up the scale, then down it and home. The mod wheel warms the two held notes of each part.',
    },
  },
  'mission-oboe': {
    blurb:
      'A sweet, nasal double-reed melody with a soft attack, and an expressive vibrato on the wheel.',
    how: 'An oboe is a double reed: nasal, focused, with a strong band of harmonics in the upper mids. A narrow pulse supplies the nasal buzz, and a resonant filter that follows the keyboard keeps a fixed "reed" peak above every note. A soft attack lets it speak gently, and the mod wheel makes it sing.',
    step: [
      'Vibrato on the wheel',
      `OSCILLATOR MODULATION on, with ${LFO} as its source. The mod wheel is the breath behind the reed.`,
      'a sweet, plain reed that begins to sing with the mod wheel.',
    ],
    wheel: [
      'Let the mod wheel rise and fall with the shape of the tune',
      'The vibrato says which notes matter.',
    ],
    riff: beatRiff('E5*1.5 D5*0.5 C5*1 A4*1 B4*0.5 C5*0.5 D5*1 G4*2'),
    song: {
      name: 'Pastoral oboe: upriver',
      role: 'lead_line',
      genre: 'Film score',
      b: 'F5*1.5 E5*0.5 D5*1 B4*1 C5*0.5 D5*0.5 E5*1 C5*2',
      wheel: [
        sing(0.025, [
          [0.5, 1.5],
          [6.25, 8],
        ]),
        sing(0.035, [
          [0.5, 1.5],
          [5, 6],
          [6.25, 8],
        ]),
      ],
      notes: 'A line and its answer. The mod wheel marks the first note and the last of each.',
    },
  },
  'lonely-pan-flute': {
    blurb: 'A breathy, hollow flute with a chiff of air at the start and a sob on the wheel.',
    how: 'Pan pipes are stopped tubes, so they sound hollow and very breathy. A triangle with a quiet square an octave up gives the tube, noise is the breath, and the filter contour gives the chiff. The wide, sobbing vibrato of the Romanian style is made by rocking the pipes against the lip, and here by rocking the mod wheel.',
    step: [
      'The sob, on the wheel',
      `The pitch is wired to ${LFO}. Rock the mod wheel as the player rocks the pipes.`,
      'a lonely, straight note that begins to sob as the mod wheel comes up.',
    ],
    wheel: [
      'Swing the mod wheel right up at the end of a long note',
      'A cry at the end of the line, and a little too much, which is the point.',
    ],
    riff: beatRiff('B4*2 D5*0.5 C#5*0.5 B4*1 F#4*1 A4*0.5 G4*0.5 F#4*2'),
    song: {
      name: 'Pan flute: the pass',
      role: 'lead_line',
      genre: 'Romanian folk',
      b: 'F#5*2 E5*0.5 D5*0.5 C#5*1 D5*1 C#5*0.5 A#4*0.5 B4*2',
      wheel: [
        sing(0.045, [
          [0.5, 2],
          [6.25, 8],
        ]),
        sing(0.07, [
          [0.5, 2],
          [6, 8],
        ]),
      ],
      notes:
        'Part B cries out from the top and comes down through a raised seventh. The mod wheel sobs on the long notes.',
    },
  },
  'duduk-lament': {
    blurb: 'A dark, mellow, breathy reed with soft slides, and a gentle vibrato on the wheel.',
    how: 'The duduk is an apricot-wood double reed with a huge reed, so it is dark and velvety. A square and a triangle give the soft reed, a low filter keeps it mellow, and noise adds the breath. A little glide gives the line its slides. The mod wheel gives the slow vibrato that swells at the end of a held note.',
    step: [
      'A slow vibrato on the wheel',
      `The pitch is wired to ${LFO}, set slow. The mod wheel brings it in at the end of a breath.`,
      'a dark, still note, then a slow waver as the mod wheel rises.',
    ],
    wheel: [
      'Hold one low note and raise and lower the mod wheel over eight beats',
      'One note is enough for a lament.',
    ],
    riff: beatRiff('A3*3 A#3*0.5 A3*0.5 D4*2 C#4*1 A#3*1'),
    song: {
      name: 'Duduk: the hill village',
      role: 'lead_line',
      genre: 'Armenian folk',
      b: 'D4*2 E4*0.5 F4*0.5 E4*1 C#4*1 A#3*1 A3*2',
      wheel: [
        sing(
          0.025,
          [
            [1, 3],
            [4.75, 6],
          ],
          2
        ),
        sing(
          0.035,
          [
            [0.75, 2],
            [6.25, 8],
          ],
          2
        ),
      ],
      notes:
        'The tune opens upward in part B and closes on the note it began with. The mod wheel swells and sinks inside each held note.',
    },
  },
  'bansuri-morning': {
    how: 'The bansuri is a bamboo flute, breathy and round, and its player slides between notes by rolling the fingers off the holes. A pure wave with a little noise gives the bamboo and the breath, and a short glide gives the slides. The mod wheel gives the slow shake a player adds to a note that is being dwelt on.',
    step: [
      'A shake for the notes you dwell on',
      `The pitch is wired to ${LFO}. The mod wheel brings it in.`,
      'a soft, even breath, then a gentle waver as the mod wheel comes up.',
    ],
    wheel: [
      'Wait two beats into a long note before touching the mod wheel',
      'Patience is most of the style.',
    ],
    riff: beatRiff('D4*2 E4*0.5 G4*0.5 A4*3 B4*0.5 A4*0.5 G4*1'),
    song: {
      name: 'Bansuri: first light',
      role: 'lead_line',
      genre: 'Indian classical',
      b: 'D5*2 B4*0.5 A4*0.5 G4*2 E4*0.5 G4*0.5 D4*2',
      wheel: [
        sing(
          0.016,
          [
            [1, 2],
            [4, 6],
          ],
          2
        ),
        sing(
          0.022,
          [
            [1, 2],
            [3.75, 5],
            [6.5, 8],
          ],
          2
        ),
      ],
      notes:
        'Up to A and rest, then down from D. The mod wheel moves only on notes that have been held a while.',
    },
  },
  // ── Strings ──
  'solo-string-line': {
    artist: 'Studio strings',
    ref: 'Detuned sawtooths that swell in like a bow, a string part built one line at a time on a 1970s monosynth',
    blurb:
      'A bowed-sounding single line: detuned sawtooths that swell in, with the vibrato in your left hand.',
    how: 'Before polyphonic string machines were common, string parts were built up one line at a time on a monosynth. The recipe: sawtooth waves, because a bowed string has the same full set of harmonics; two or three of them slightly out of tune, to sound like several players; and a loudness attack of a few hundred milliseconds in place of the bow biting the string. String players put vibrato on the notes that matter, and the mod wheel lets you do the same.',
    step: [
      'Vibrato on the wheel, and a short glide',
      `A short glide joins the notes. The pitch is wired to ${LFO}, and the mod wheel is the left hand on the strings.`,
      'long notes that sit flat until the mod wheel moves, then shimmer.',
    ],
    wheel: [
      'Raise the mod wheel through the longest note and lower it for the next',
      'The section leans in and sits back.',
    ],
    riff: beatRiff('G4*2 A#4*1 A4*1 D5*3 C5*1 A#4*2 A4*1 F4*1 G4*4'),
    song: {
      name: 'Solo strings: the second desk',
      role: 'lead_line',
      genre: 'Orchestral pop',
      b: 'D#5*2 D5*1 C5*1 A#4*3 A4*1 G4*2 C5*1 A4*1 D5*4',
      wheel: [
        sing(
          0.016,
          [
            [4.5, 7],
            [12.5, 16],
          ],
          2
        ),
        sing(
          0.024,
          [
            [0.5, 2],
            [4.5, 7],
            [12.5, 16],
          ],
          2
        ),
      ],
      notes:
        'Part B leans over the top of the line and stops on the fifth. The mod wheel warms the long bows.',
    },
  },
  'feedback-cello': {
    artist: 'Chamber music',
    ref: 'A low bowed voice with a warm, slightly grainy body, for a solo cello line with the vibrato played by hand',
    blurb:
      'A low, bowed string voice with a warm, slightly grainy body. The wheel is the cellist’s left hand.',
    how: 'The body of this sound comes from the Minimoog’s feedback path. With nothing plugged into its external input, that channel of the mixer carries the synth’s own output back into the filter. A small amount thickens and slightly saturates the tone, the way a bow pressing into a string adds grain. Two sawtooth-based waves supply the harmonics of a bowed string, and a slow loudness attack stands in for the bow. The mod wheel brings in the vibrato.',
    step: [
      'The left hand on the string',
      `The pitch is wired to ${LFO}. The mod wheel is the finger rocking on the string.`,
      'a plain, organ-like note that turns into a cello as the mod wheel comes up.',
    ],
    wheel: [
      'Start each long note with the mod wheel down',
      'The bow speaks first and the finger follows.',
    ],
    riff: beatRiff('D3*3 F3*1 E3*2 A2*2 C3*2 A#2*1 A2*1 D3*4'),
    song: {
      name: 'Bowed cello: by the window',
      role: 'lead_line',
      genre: 'Chamber music',
      b: 'A3*3 G3*1 F3*2 D3*2 E3*2 C#3*1 E3*1 D3*4',
      wheel: [
        sing(
          0.02,
          [
            [1, 3],
            [6.5, 8],
            [13, 16],
          ],
          2
        ),
        sing(
          0.03,
          [
            [1, 3],
            [6.5, 8],
            [13, 16],
          ],
          2
        ),
      ],
      notes:
        'The answer starts a fifth up and comes home through a raised seventh. The mod wheel follows the bow.',
    },
  },
  'flight-strings': {
    how: 'Quiet modern-classical strings: three sawtooths, detuned like a few players, filtered dark with a slow bow attack. In this music vibrato is a decision and not a habit. The mod wheel keeps it out until you want one note to glow.',
    step: [
      'A little warmth on the wheel',
      `The pitch is wired to ${LFO}. The mod wheel adds the smallest shake.`,
      'still, hushed strings. Lift the mod wheel slightly and one note glows.',
    ],
    wheel: [
      'Leave the mod wheel alone for the whole first line',
      'Without it the strings are cold, and very modern.',
    ],
    riff: beatRiff('A3*2 C4*2 B3*3 G3*1'),
    song: {
      name: 'Hushed strings: snow light',
      role: 'lead_line',
      genre: 'Modern classical',
      b: 'F3*2 A3*2 E4*3 D4*1',
      wheel: [moves({ 0: 0, 16: 0, 26: 0.01, 31: 0 }), moves({ 0: 0, 14: 0, 25: 0.02, 31: 0 })],
      notes: 'One rise and one fall. The mod wheel glows once a part, on its longest note.',
    },
  },
  'fusion-electric-violin': {
    blurb:
      'A singing, slightly buzzy solo violin with a quick bow, and an intense vibrato on the wheel.',
    how: 'A fusion electric violin sings like a lead synth. A sawtooth and a narrow pulse give the bowed buzz, a resonant filter that tracks the keys gives the violin’s body resonance, and a quick attack and a little glide let it run. The fast vibrato is on the mod wheel, so the runs stay clean and the held notes burn.',
    step: [
      'A fast vibrato on the wheel',
      `The pitch is wired to ${LFO}, set quick. The mod wheel sets the heat.`,
      'clean, quick runs, then a burning held note with the mod wheel up.',
    ],
    wheel: [
      'Keep the mod wheel down through a run and slam it up on the last note',
      'The run lands, and then it shouts.',
    ],
    riff: beatRiff(
      'E5*0.25 G5*0.25 A5*0.5 B5*1 A5*0.25 G5*0.25 E5*0.5 D5*1 E5*0.25 G5*0.25 A5*0.25 B5*0.25 D6*1 B5*2'
    ),
    song: {
      name: 'Electric violin: hairpin bends',
      role: 'lead_line',
      genre: 'Jazz fusion',
      b: 'C6*0.25 B5*0.25 G5*0.5 A5*1 G5*0.25 E5*0.25 C5*0.5 D5*1 F#5*0.25 G5*0.25 A5*0.25 C6*0.25 E6*1 D6*2',
      wheel: [
        sing(0.03, [
          [1.25, 2],
          [6.25, 8],
        ]),
        sing(0.045, [
          [1.25, 2],
          [5.25, 6],
          [6.25, 8],
        ]),
      ],
      notes: 'Runs with the mod wheel down, held notes with it up. Part B climbs to a high E.',
    },
  },
  'erhu-moon': {
    how: 'The erhu has a small snakeskin body and no fingerboard, so it is nasal and every note slides. A narrow pulse and a sawtooth through a resonant, key-tracking filter give its reedy voice, and a long glide gives its slides. Its players press into the string to make the note shake, wide and slow, and that sob is on the mod wheel.',
    step: [
      'The sob on the wheel',
      `The pitch is wired to ${LFO}. The mod wheel presses into the string.`,
      'a thin, sliding line that begins to sob as the mod wheel comes up.',
    ],
    wheel: [
      'Press the mod wheel in at the top of a phrase and let it out slowly',
      'The shake fades before the note does, like someone composing themselves.',
    ],
    riff: beatRiff('D5*1.5 E5*0.5 G5*2 E5*0.5 D5*0.5 B4*1 A4*2'),
    song: {
      name: 'Erhu: the river at night',
      role: 'lead_line',
      genre: 'Chinese traditional',
      b: 'A5*1.5 G5*0.5 E5*2 D5*0.5 E5*0.5 G5*1 D5*2',
      wheel: [
        sing(
          0.05,
          [
            [2.25, 4],
            [6.25, 8],
          ],
          3
        ),
        sing(
          0.07,
          [
            [0.5, 1.5],
            [2.25, 4],
            [6.25, 8],
          ],
          2
        ),
      ],
      notes:
        'Five notes, up and then down. The mod wheel sobs on each long note and eases off before it ends.',
    },
  },
  // ── Brass ──
  'shine-lead': {
    how: 'Brass instruments get brighter as the player blows harder at the start of a note. The filter contour copies that: a slow-ish attack opens the filter after the note begins, then it settles at a mellower level. Sawtooths supply the brassy harmonics, and a little glide scoops into each note. The mod wheel adds a slow vibrato when a note has been standing long enough.',
    step: [
      'A little glide, and vibrato on the wheel',
      `A little glide makes the line feel played. The pitch is wired to ${LFO}, and the mod wheel lets it through.`,
      'small scoops between notes, and a slight wobble when the mod wheel comes up.',
    ],
    wheel: [
      'Wait for the note to darken before you raise the mod wheel',
      'The brass blooms, settles, and then sings.',
    ],
    riff: beatRiff('A3*2 C4*1 D4*1 E4*3 G4*0.5 E4*0.5 D4*2 C4*2 A3*4'),
    song: {
      name: 'Horn lead: slow sunrise',
      role: 'lead_line',
      genre: 'Progressive rock',
      b: 'F4*2 E4*1 C4*1 D4*3 E4*0.5 G4*0.5 A4*2 G4*2 E4*4',
      wheel: [
        sing(
          0.016,
          [
            [5, 7],
            [13, 16],
          ],
          2
        ),
        sing(
          0.024,
          [
            [5, 7],
            [13, 16],
          ],
          2
        ),
      ],
      notes:
        'Two long lines, the second climbing to A. The mod wheel waits until each held note has settled.',
    },
  },
  'tomita-french-horn': {
    how: 'A French horn is mellow because the bell faces away from the audience and the player’s hand sits in it. Two sawtooths give the brass harmonics, and a filter that opens slowly on each note gives the "blooming" attack. The loudness swells a little behind it. Horn players use vibrato rarely and lightly, so it is on the mod wheel, for one note in a phrase.',
    step: [
      'A light vibrato on the wheel',
      `OSCILLATOR MODULATION on, with ${LFO} as its source. The mod wheel adds a section player’s light vibrato.`,
      'a round, still horn with a shimmer in it when the mod wheel lifts.',
    ],
    wheel: [
      'Use the mod wheel on one note of the phrase and no others',
      'The ear goes straight to that note.',
    ],
    riff: beatRiff('C4*1.5 G3*0.5 E4*2 D4*0.5 C4*0.5 A3*1 G3*2'),
    song: {
      name: 'French horn: across the valley',
      role: 'lead_line',
      genre: 'Orchestral',
      b: 'F4*1.5 C4*0.5 G4*2 F4*0.5 E4*0.5 D4*1 C4*2',
      wheel: [
        sing(0.018, [[2.75, 4]]),
        sing(0.024, [
          [2.75, 4],
          [6.5, 8],
        ]),
      ],
      notes:
        'A call and its answer, a fourth higher. The mod wheel picks out one note of the call.',
    },
  },
  'feels-so-good-flugelhorn': {
    how: 'The flugelhorn is a trumpet’s mellow cousin. A sawtooth and a triangle through a dark filter with a gentle bloom give a warm, round horn. A smooth-jazz player leaves the start of each note plain and lets it warm up, so the vibrato is on the mod wheel.',
    step: [
      'Warmth on the wheel',
      `The pitch is wired to ${LFO}. The mod wheel warms the end of a note.`,
      'a plain, soft horn that warms as the mod wheel rises.',
    ],
    wheel: [
      'Ease the mod wheel in over the last half of each long note',
      'Every phrase ends with a smile.',
    ],
    riff: beatRiff('E4*0.5 G4*0.5 A4*1 C5*2 B4*0.5 A4*0.5 G4*1 E4*2'),
    song: {
      name: 'Flugelhorn: Sunday drive',
      role: 'lead_line',
      genre: 'Smooth jazz',
      b: 'D4*0.5 F4*0.5 A4*1 D5*2 C5*0.5 A4*0.5 B4*1 G4*2',
      wheel: [
        sing(0.018, [
          [3, 4],
          [6.75, 8],
        ]),
        sing(0.026, [
          [2.75, 4],
          [6.5, 8],
        ]),
      ],
      notes:
        'The tune, then the same shape over a new chord. The mod wheel warms the ends of the long notes.',
    },
  },
  // ── Keys, effects, drones ──
  'clang-bell': {
    artist: '70s science fiction',
    blurb: 'A plain, soft chime that turns to clanging metal as you raise the wheel.',
    how: 'When an oscillator modulates another’s pitch fast enough, you stop hearing wobble and start hearing new, non-harmonic overtones, the same idea as FM synthesis. Oscillator 3 is freed from the keyboard and used purely as the modulator, so the overtones shift against the note and sound like struck metal. The mod wheel sets how much metal there is, from none.',
    step: [
      'Send it to pitch, by the wheel',
      'OSCILLATOR MODULATION on. As the mod wheel rises, Oscillator 1’s pitch is shaken hundreds of times a second, which is heard as extra tones that clash with the note.',
      'the triangle turning glassy, then clangorous, as the mod wheel goes up. Each key has its own metal, because the modulator stays at one pitch.',
    ],
    wheel: [
      'Strike a note with the mod wheel up, and pull it down as the note rings',
      'The clang dies first and leaves the note, as a real bell does.',
    ],
    context: { 'mod.mix': 'Fully left, so the mod wheel brings in only Oscillator 3.' },
    say: [
      [
        'Remember it; the next two steps turn it into metal.',
        'Remember it; the next two steps put the metal under the mod wheel.',
      ],
      [
        'a clang at the start that mellows as it rings out over more than a second.',
        'with the mod wheel up, a clang at the start that mellows as it rings out over more than a second. With it down, the same note rings plain.',
      ],
    ],
    riff: beatRiff('C5*1 G5*1 E5*1 C6*1 A5*1 E5*1 G5*2'),
    song: {
      name: 'Clang bell: station thirteen',
      role: 'lead_line',
      genre: 'Library music',
      b: 'D5*1 A5*1 F5*1 D6*1 B5*1 G5*1 E5*2',
      wheel: [
        moves({ 0: 0.02, 12: 0.3, 24: 0.45, 31: 0.05 }),
        moves({ 0: 0.6, 16: 0.25, 31: 0.02 }),
      ],
      notes:
        'Part A goes from chime to clang. Part B starts at its most metallic and is gently let down.',
    },
  },
  'wind-surf': {
    artist: 'Film and TV sound',
    how: 'Noise contains every frequency at once. A resonant filter picks out a band of it, and the ear hears that band as a pitch, like wind across a gap. Moving the cutoff slowly makes the wind rise and fall. A slow LFO does the moving, and the mod wheel says how hard it blows. For gusts of your own, sweep the cutoff by hand.',
    step: [
      'Weather on the wheel',
      `FILTER MODULATION on, with ${LFO} turned very slow. The mod wheel is the strength of the wind.`,
      'a steady rush that starts to rise and fall as the mod wheel comes up.',
    ],
    wheel: [
      'Raise the mod wheel over half a minute',
      'A calm evening turns into a night to stay in.',
    ],
    riff: beatRiff('C4*8'),
    song: {
      name: 'Wind: the storm comes through',
      role: 'ambient',
      genre: 'Sound design',
      b: 'C4*4 E4*4',
      wheel: [moves({ 0: 0.02, 31: 0.3 }), moves({ 0: 0.3, 12: 0.6, 31: 0.05 })],
      notes:
        'No tune at all. The mod wheel raises the wind through part A, and part B is the squall and the calm after it.',
    },
  },
  'khomus-jaw-harp': {
    blurb:
      'A twanging drone. The wheel is the mouth changing shape, and it makes the overtones sing.',
    how: 'A jaw harp plays one low note; the player changes the overtones with the mouth. A narrow pulse gives the twang and a very resonant filter picks out the singing overtones. Oscillator 3, slowed down and freed from the keys, moves that filter like a mouth, and the mod wheel says how wide it opens.',
    step: [
      'The mouth, on the wheel',
      'Oscillator 3 becomes a slow modulator. The left source to OSC. 3, MODULATION MIX fully left, FILTER MODULATION on. The mod wheel opens the mouth.',
      'a plain twang. Raise the mod wheel and a melody of overtones appears over it.',
    ],
    wheel: [
      'Move the mod wheel while the rhythm keeps going',
      'The mouth opens and shuts and the drone never moves.',
    ],
    say: [
      [
        '"boing-oing-oing".',
        '"boing-oing-oing", with the mod wheel up. With it down, one plain "boing".',
      ],
    ],
    riff: beatRiff('A2*0.5 A2*0.25 A2*0.25 A2*0.5 A2*0.25 A2*0.25 A2*0.25 A2*0.25 A2*0.5 A2*1'),
    song: {
      name: 'Jaw harp: across the ice',
      role: 'percussive',
      genre: 'Siberian folk',
      b: 'A2*0.25 A2*0.25 A2*0.5 A2*0.25 A2*0.25 A2*0.5 A2*0.5 A2*0.25 A2*0.25 A2*1',
      wheel: [wave(0.05, 0.35, 16), moves({ 0: 0.4, 3: 0.5, 12: 0.1, 15: 0.2 })],
      notes: 'One note throughout, in two rhythms. The mod wheel makes the tune.',
    },
  },
  'humpback-whale-song': {
    how: 'Whale song is long glides, moans and whoops, heard through water that removes the highs. A triangle and a sawtooth with a very long glide make the sliding calls, and a dark resonant filter puts them underwater. A slow LFO turns the vowel over, and the mod wheel decides whether a call stays closed or opens into a cry.',
    step: [
      'A changing vowel, on the wheel',
      `FILTER MODULATION on, with ${LFO} set slow. The mod wheel opens and closes the whale’s mouth.`,
      'long, dark slides that start to cry as the mod wheel rises.',
    ],
    wheel: ['Raise the mod wheel on the high call only', 'One voice answers another, further off.'],
    riff: beatRiff('D3*3 A3*1 G2*2 F3*2'),
    song: {
      name: 'Whale song: two voices',
      role: 'ambient',
      genre: 'Sound design',
      b: 'C4*2 E3*2 A3*1 D4*3',
      wheel: [
        moves({ 0: 0, 10: 0.2, 18: 0.05, 31: 0.25 }),
        moves({ 0: 0.4, 10: 0.1, 28: 0.5, 31: 0.3 }),
      ],
      notes:
        'The low voice, then the high one. The mod wheel keeps the first dark and lets the second cry.',
    },
  },
  'shortwave-drift': {
    blurb:
      'Whistles, squeals and static, like an old radio at night. The wheel is the tuning dial.',
    how: 'MODULATION MIX blends two sources: Oscillator 3, slowed to a drift with OSC. 3 CONTROL off, sweeps the pitch in long arcs, and noise adds random jitter. Both go to pitch and filter. A resonant filter makes it squeal, and a little noise in the mixer is the static. The mod wheel is the tuning dial: down, you are on a station, and up, you are lost between them.',
    step: [
      'Drift and jitter, on the wheel',
      'Oscillator 3 becomes a slow drift and is blended with noise. The left source to OSC. 3, the right to NOISE, MODULATION MIX between them. The mod wheel takes you off the station.',
      'one steady whistle in the static, then a squealing slide away from it as the mod wheel comes up.',
    ],
    wheel: [
      'Bring the mod wheel slowly back to rest',
      'Out of the squealing a single note comes into tune.',
    ],
    riff: beatRiff('C5*4 G4*2 C5*2'),
    song: {
      name: 'Shortwave: finding the station',
      role: 'held',
      genre: 'Sound design',
      b: 'D#5*3 D5*1 A#4*4',
      wheel: [
        moves({ 0: 0.5, 12: 0.3, 24: 0.01, 31: 0.01 }),
        moves({ 0: 0.01, 10: 0.01, 20: 0.3, 31: 0.5 }),
      ],
      notes: 'Part A tunes in and part B drifts off again. The mod wheel is the dial.',
    },
  },
  'overtone-chant-drone': {
    artist: 'Overtone singing',
    blurb:
      'A low held note with a clear whistling tone above it. The wheel sends the whistle up and down through the harmonics.',
    how: 'Overtone singers hold one low note and shape their mouth to pick out single harmonics above it, one after another. A resonant filter does the same: with EMPHASIS high, the harmonic nearest the cutoff rings out on its own. A slow LFO moves the cutoff, and the mod wheel says how many harmonics it climbs through. Two sawtooths give it the full series to choose from.',
    step: [
      'A slow climb, on the wheel',
      `FILTER MODULATION on, with ${LFO} set slow. The mod wheel sets how far the whistle travels.`,
      'one still whistle over the drone. Raise the mod wheel and it climbs through the harmonics and comes back.',
    ],
    wheel: [
      'Hold the mod wheel barely up, then at half',
      'First two harmonics trading places, then a whole scale of them.',
    ],
    say: [
      [
        'so the sweep carries on for as long as you hold',
        'so with the mod wheel up the sweep carries on for as long as you hold',
      ],
    ],
    riff: beatRiff('A2*8 G2*4 A2*4'),
    song: {
      name: 'Overtone chant: high pasture',
      role: 'held',
      genre: 'Overtone singing',
      b: 'D3*8 C3*4 G2*4',
      wheel: [moves({ 0: 0, 40: 0.3, 63: 0.05 }), moves({ 0: 0.05, 30: 0.45, 63: 0.05 })],
      notes:
        'Long, low notes with the melody in the whistle. The mod wheel opens its range once a part.',
    },
  },
  'yidaki-drone': {
    blurb:
      'A low, buzzing drone with breath underneath. Raise the wheel and its vowel keeps changing.',
    how: 'The yidaki is one low note whose colour the player shapes with the mouth and tongue while breathing in a circle. A low sawtooth gives the lip buzz, a resonant filter gives the vowel, and a little noise is the breath. The LFO pulses the filter, and the mod wheel is how hard the tongue works.',
    step: [
      'The tongue, on the wheel',
      `FILTER MODULATION on, with ${LFO} as its source. The mod wheel sets the strength of each pulse.`,
      'a plain low buzz that starts to say "wow-wow-wow" as the mod wheel rises.',
    ],
    wheel: ['Raise and lower the mod wheel once a bar', 'The drone breathes in a circle.'],
    riff: beatRiff('D2*8'),
    song: {
      name: 'Yidaki: one breath',
      role: 'held',
      genre: 'Drone',
      b: 'D2*3 D2*1 D2*3 D2*1',
      wheel: [wave(0.05, 0.4, 32), wave(0.15, 0.55, 16)],
      notes:
        'One note. Part B breaks it with the tongue, and the mod wheel goes round twice as often.',
    },
  },
  // ── Basses ──
  'bubbling-res-bass': {
    blurb:
      'A round funk bass that starts to bubble when you raise the wheel, about six times a second.',
    how: 'The bass itself is a sawtooth and a square through a dark, resonant filter. The bubbling comes from Oscillator 3. It is taken off the keyboard, dropped to the LO range and used as a second LFO. Its reverse sawtooth jumps up and then falls, so when it reaches the filter it throws the cutoff up and lets it drop, over and over. The mod wheel sets the size of the bubbles, so the bass can walk dry and then go under.',
    step: [
      'Bubbles on the wheel',
      'MODULATION MIX fully left and FILTER MODULATION on, so Oscillator 3’s ramp can reach the cutoff. The mod wheel lets it.',
      'a plain, dark bass. Raise the mod wheel on a long note and it goes "bwip-bwip-bwip".',
    ],
    wheel: [
      'Push the mod wheel up for one note of the bar and bring it straight back',
      'One bubble in a dry line is funnier than twenty.',
    ],
    context: { 'mod.mix': 'Fully left, so the mod wheel brings in only Oscillator 3.' },
    say: [
      [
        'a funk line with the notes joined by a small slur and each held note bubbling until you let go.',
        'a funk line with the notes joined by a small slur. Raise the mod wheel on a held note and it bubbles until you let go.',
      ],
      ['Raise to 8', 'Raise to 8, with the mod wheel up'],
    ],
    riff: beatRiff('E2*1 E2*0.5~0.3 G2*0.5 A2*1.5 B2*0.5~0.3 E2*0.5~0.3 D2*0.5 B1*1 E2*2'),
    song: {
      name: 'Bubbling bass: deep end',
      role: 'bass_line',
      genre: 'P-funk',
      b: 'A2*1 A2*0.5~0.3 C3*0.5 D3*1.5 E3*0.5~0.3 D3*0.5~0.3 C3*0.5 B2*1 B1*2',
      wheel: [
        moves({ 0: 0.02, 8: 0.02, 12: 0.35, 15: 0.02, 24: 0.02, 30: 0.4, 31: 0.3 }),
        moves({ 0: 0.1, 8: 0.1, 12: 0.5, 15: 0.1, 24: 0.1, 30: 0.6, 31: 0.5 }),
      ],
      notes:
        'The short notes stay dry and the long ones go under. Part B moves up a fourth and goes deeper.',
    },
  },
  'slow-growl-bass': {
    blurb:
      'A heavy bass for slow lines: each note opens over a quarter of a second, and growls when the wheel is up.',
    how: 'The filter contour has an attack of about 280 ms, so each note starts dark and swells open. The LFO is turned up to about 27 Hz and pointed at the cutoff. That is too fast to hear as a wobble and too slow to hear as a pitch, so it comes out as a rolled "rrr" in the tone. The mod wheel is the size of the animal. Three oscillators run hot into the mixer for weight.',
    step: [
      'A growl on the wheel',
      'FILTER MODULATION on, and the LFO (low-frequency oscillator) turned up to 27 Hz. The mod wheel lets the growl out.',
      'a smooth swell on every note, and a rolled "rrr" in it once the mod wheel is up.',
    ],
    wheel: [
      'Raise the mod wheel on the last note of each line',
      'A warning, at the end of a polite sentence.',
    ],
    context: {
      'filter.emphasis': 'Gives the opening a vowel-like edge and makes the growl easier to hear.',
    },
    riff: beatRiff('A2*2 C3*1 B2*1 G2*2 E2*2'),
    song: {
      name: 'Slow growl: something in the yard',
      role: 'bass_line',
      genre: 'Early electronic pop',
      b: 'F2*2 A2*1 G2*1 D2*2 E2*2',
      wheel: [
        moves({ 0: 0, 16: 0.03, 28: 0.2, 31: 0.03 }),
        moves({ 0: 0.05, 20: 0.2, 28: 0.4, 31: 0 }),
      ],
      notes: 'The mod wheel creeps up through each line and growls loudest at its end.',
    },
  },
  'kaytranada-bounce-bass': {
    artist: 'Kaytranada',
    blurb: 'A rubbery, bouncy bass, with a soft wobble in its filter when the wheel is up.',
    how: 'Kaytranada’s basses are round and springy. A square and a triangle through a resonant filter with a short contour bounce by themselves. A gentle LFO on the filter keeps them moving, and the mod wheel says when. Leave it down for the groove and lift it for the bar that turns round.',
    step: [
      'Movement on the wheel, and a rounder note',
      `The filter is wired to ${LFO}, and the loudness contour is set round and full. The mod wheel brings the wobble in.`,
      'a tight, bouncing bass that loosens as the mod wheel rises.',
    ],
    wheel: [
      'Lift the mod wheel for the last bar of four',
      'The groove leans back just before it comes round.',
    ],
    riff: beatRiff(
      'C2*0.5~0.4 C2*0.25~0.2 D#2*0.5~0.4 F2*0.75~0.6 G2*0.5~0.4 F2*0.25~0.2 D#2*0.5~0.4 A#1*0.75~0.7'
    ),
    song: {
      name: 'Bounce bass: turnaround',
      role: 'bass_line',
      genre: 'House',
      b: 'G#1*0.5~0.4 G#1*0.25~0.2 C2*0.5~0.4 D#2*0.75~0.6 F2*0.5~0.4 D#2*0.25~0.2 D2*0.5~0.4 B1*0.75~0.7',
      wheel: [moves({ 0: 0.01, 15: 0.06 }), moves({ 0: 0.06, 11: 0.3, 15: 0.05 })],
      notes:
        'Three bars of the groove and one that turns it round through B. The mod wheel wobbles that bar.',
    },
  },
};

/** What the Model D's words say that is not so here: two decay switches where there is one, and a cable for feedback. */
const HERE: [RegExp, string][] = [
  [/\b([Ss])witch LOUDNESS DECAY off/g, '$1et the DECAY switch to off'],
  [/\. LOUDNESS DECAY on/g, '. The DECAY switch on'],
  [/\bLOUD DECAY on/g, 'the DECAY switch on'],
  [/ Minimoog players did it with a cable from the headphone socket\./g, ''],
  [/with no cable in EXT/g, 'with nothing plugged into its socket'],
];
const here = (text: string): string => HERE.reduce((t, [re, to]) => t.replace(re, to), text);
const allHere = (words: Record<string, string>): Record<string, string> =>
  Object.fromEntries(Object.entries(words).map(([id, text]) => [id, here(text)]));

/** Whether a control is only heard through the modulation, so there is nothing to hear while the wheel is down. */
function modulated(s: SoundSpec, id: string): boolean {
  if (!id.startsWith('osc3.')) return true;
  const panel: ControlValues = {};
  for (const st of s.steps) Object.assign(panel, st.set ?? {});
  return panel['mod.srcA'] === 'osc3' && Number(panel['mod.mix'] ?? 10) < 10;
}

/** A port's own rewordings, on a sentence of the Model D's. One that no sentence takes any more is an error. */
function reworded(id: string, say: [from: string, to: string][]) {
  const unused = new Set(say.map(([from]) => from));
  return {
    text: (t: string): string =>
      say.reduce((out, [from, to]) => {
        if (!out.includes(from)) return out;
        unused.delete(from);
        return out.replace(from, () => to);
      }, here(t)),
    done: () => {
      if (unused.size) throw new Error(`${id}: nothing says “${[...unused].join('”, “')}”`);
    },
  };
}

function onTheWheel(s: SoundSpec, w: OnTheWheel): SoundSpec {
  const at = s.steps.findIndex((st) => Number(st.set?.['mod.depth'] ?? 0) > 0);
  if (at < 0) throw new Error(`${s.id}: no step sets MOD DEPTH`);
  const [title, why, listen] = w.step;
  const say = reworded(s.id, w.say ?? []);
  const words = { ...s.context, ...w.context, 'mod.depth': null };
  const ported: SoundSpec = {
    ...s,
    bpm: w.bpm ?? s.bpm,
    artist: w.artist ?? s.artist,
    ref: w.ref ?? s.ref,
    blurb: w.blurb ?? s.blurb,
    how: w.how,
    tags: [...s.tags, 'mod-wheel'],
    riff: w.riff,
    steps: s.steps.map((st, i) =>
      i === at
        ? { title, module: st.module, why, listen, set: { ...st.set, 'mod.depth': 0 } }
        : {
            ...st,
            why: say.text(st.why),
            ...(st.listen !== undefined && { listen: say.text(st.listen) }),
            ...(st.notes && {
              notes: Object.fromEntries(
                Object.entries(st.notes).map(([id, n]) => [id, say.text(n)])
              ),
            }),
          }
    ),
    context: allHere(
      Object.fromEntries(Object.entries(words).flatMap(([id, c]) => (c === null ? [] : [[id, c]])))
    ),
    tweaks: [
      {
        id: s.steps[at].set?.['mod.toFilter'] === true ? 'mod.toFilter' : 'mod.toOsc',
        try: w.wheel[0],
        hear: w.wheel[1],
      },
      ...s.tweaks
        .filter((t) => t.id !== 'mod.depth')
        .slice(0, 3)
        .map((t) => ({ ...t, try: say.text(t.try) }))
        .map((t) =>
          /^(lfo|mod|osc3)\./.test(t.id) && modulated(s, t.id)
            ? { ...t, try: `${t.try}, with the mod wheel up` }
            : t
        ),
    ],
  };
  say.done();
  return ported;
}

/** The Model D's always-modulated patches in `PORTS`, on the Minimoog with the modulation on its wheel. */
export function portToWheel(specs: readonly SoundSpec[]): SoundSpec[] {
  const byId = new Map(specs.map((s) => [s.id, s]));
  const rewritten = Object.entries(PORTS).map(([id, w]) => {
    const spec = byId.get(id);
    if (!spec) throw new Error(`${id}: not in the Model D's library`);
    return onTheWheel(spec, w);
  });
  const problems = rewritten.flatMap((s) => {
    const problem = portProblem(s);
    return problem ? [`${s.id}: ${problem}`] : [];
  });
  if (problems.length) throw new Error(problems.join('\n'));
  return portModelD(rewritten);
}

export const WHEEL_PORT_SONGS: RiffSong[] = Object.entries(PORTS).map(([sound, { riff, song }]) => {
  const beats = Math.ceil(Math.max(...riff.map(([at, , held]) => at + held)));
  return {
    sound,
    name: song.name,
    role: song.role,
    genre: song.genre,
    chords: [heldThrough(song.b)],
    lanes: { '@wheel': song.wheel },
    chain: beats === 16 ? [0, 1] : beats === 8 ? [0, 0, 0, 1] : [0, 0, 0, 1, 0, 0, 0, 1],
    notes: song.notes,
  };
});
