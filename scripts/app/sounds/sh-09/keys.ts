/**
 * The SH-09's keyboards and plucked strings (`f-library-blueprint` t-522): one note at a time, so each is written for a
 * line and not a chord. Songs are in `songs.ts`, effects in `effects.ts`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { beatRiff, riffLine as line } from '@/scripts/app/sounds/riff-songs';
import { step, tweak } from '@/scripts/app/sounds/sh-09/kit';

export const KEYS: SoundSpec[] = [
  {
    id: 'sh09-clav-one-finger',
    name: 'One-Finger Clavinet',
    ref: 'A sharp, rubbery electric keyboard with a hammer that thuds and a string that snaps',
    artist: 'Funk',
    tags: ['keys', 'funk', '70s', 'plucked'],
    level: 2,
    blurb: 'Dry, quick and percussive. The rests do half the playing.',
    how: 'A clavinet is a short string struck against metal, so it is thin, bright and brief. A narrow pulse set by hand is the string. The envelope bites the filter and then holds it nearly still. RELEASE is the thing to get right: a real one stops with a small thud when the key comes up, so R is just above nothing.',
    bpm: 102,
    riff: beatRiff(
      'D3*0.5 D4*0.25 C4*0.25 -*0.25 D3*0.25 F3*0.25 G3*0.25 A3*0.5 -*0.25 C4*0.25 D4*0.25 C4*0.25 A3*0.25 G3*0.25 D3*0.5 D4*0.25 F4*0.25 -*0.25 D4*0.25 C4*0.25 A3*0.25 G3*0.5 -*0.25 G#3*0.25 A3*0.5 C4*0.5'
    ),
    steps: [
      step(
        'osc',
        'A short, tight string',
        'A narrow pulse, set by hand, with no sub under it.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'manual',
          'vco.pw': 6.5,
          'vco.range': '8',
          'mix.vco': 10,
          'mix.sub': 0,
        },
        'a nasal line.'
      ),
      step(
        'filter',
        'Metal under it',
        'A medium cutoff with resonance, and a sharp bite from the envelope.',
        { 'vcf.cutoff': 5.6, 'vcf.res': 4.5, 'vcf.env': 4 },
        'a snap on each note.'
      ),
      step(
        'env',
        'Damp it',
        'A medium decay, little sustain, and a very short release.',
        { 'env.attack': 0, 'env.decay': 6, 'env.sustain': 2, 'env.release': 2 },
        'notes that stop with a thud.'
      ),
    ],
    context: { 'env.release': 'The felt on the strings.' },
    tweaks: [
      tweak('vcf.cutoff', 'Ride CUTOFF FREQ. from 4.5 to 7.5', 'A wah pedal under the keyboard.'),
      tweak('vco.pw', 'Lower PULSE WIDTH to 2', 'A different pickup: rounder, and much less rude.'),
    ],
  },
  {
    id: 'sh09-toy-piano-tine',
    name: 'Toy Piano',
    ref: 'Small metal rods struck by plastic hammers, a little out of temper',
    artist: 'Children’s music',
    tags: ['keys', 'toy', 'bell'],
    level: 1,
    blurb: 'Two notes for the price of one: the rod, and the ring inside it.',
    how: 'A toy piano’s rods do not ring in tune with themselves, and that is its charm. Here the square is the rod. A resonant filter, set a little off any harmonic, is the clashing ring. The envelope dies slowly and the release is long, because nobody puts dampers in a toy.',
    bpm: 108,
    riff: beatRiff('C5*0.5 E5*0.5 G5*1 E5*0.5 C5*0.5 D5*1 B4*0.5 D5*0.5 G5*1 F5*0.5 D5*0.5 E5*1'),
    steps: [
      step(
        'osc',
        'The rod',
        'The square, up an octave.',
        { 'vco.wave': 'square', 'vco.range': '4', 'mix.vco': 7, 'mix.sub': 0 },
        'a hollow whistle.'
      ),
      step(
        'filter',
        'The ring',
        'Strong resonance, a bit off the harmonics.',
        { 'vcf.cutoff': 6.75, 'vcf.res': 8.6, 'vcf.env': 0.4 },
        'a second, sour note in the first.'
      ),
      step(
        'env',
        'The hammer',
        'No attack, and a decay of over half a second.',
        { 'env.attack': 0, 'env.decay': 6.8, 'env.sustain': 0, 'env.release': 6.8 },
        'plinks.'
      ),
    ],
    context: { 'vcf.cutoff': 'The temper of the rods.' },
    tweaks: [
      tweak('vcf.cutoff', 'Move CUTOFF FREQ. to 6.3', 'A different factory.'),
      tweak('env.decay', 'Lower D and R to 5.4', 'A music box with a sock in it.'),
    ],
  },
  {
    id: 'sh09-chapel-flue',
    name: 'Chapel Flue Pipe',
    ref: 'One soft stop on a small organ, with a puff of air before the note',
    artist: 'Hymn',
    tags: ['keys', 'organ', 'soft'],
    level: 1,
    blurb: 'A pipe speaks a moment after you ask it to. That moment is the whole sound.',
    how: 'A stopped organ pipe has mostly odd harmonics, and so does a square wave. Filter off most of them and the pipe is there. ATTACK gives the small delay as the air fills it. An organ note does not fade, so sustain is at the top. The tone does not change either, so the filter gets nothing from the envelope.',
    bpm: 70,
    riff: beatRiff(
      'G4*1 G4*0.5 A4*0.5 B4*1 G4*1 C5*1 B4*0.5 A4*0.5 B4*2 A4*1 A4*0.5 B4*0.5 C5*1 A4*1 B4*0.5 A4*0.5 F#4*1 G4*2'
    ),
    steps: [
      step(
        'osc',
        'A stopped pipe',
        'The square, for its odd harmonics.',
        { 'vco.wave': 'square', 'vco.range': '8', 'mix.vco': 9, 'mix.sub': 2, 'sub.mode': 'sq1' },
        'a hollow buzz.'
      ),
      step(
        'filter',
        'Voice it',
        'A low cutoff, with nothing from the envelope.',
        { 'vcf.cutoff': 5.3, 'vcf.res': 1, 'vcf.env': 0 },
        'a round, woody tone.'
      ),
      step(
        'env',
        'Fill it with air',
        'A short attack, full sustain and a short release.',
        { 'env.attack': 4.6, 'env.decay': 5, 'env.sustain': 10, 'env.release': 4.6 },
        'notes that speak, stand and stop.'
      ),
    ],
    context: { 'env.attack': 'The size of the pipe. Longer pipes speak later.' },
    tweaks: [
      tweak('mix.sub', 'Raise SUB OSC to 8', 'You have pulled out the stop an octave below.'),
      tweak('env.attack', 'Raise A to 6.5', 'The organist is a long way from the pipes.'),
    ],
  },
  {
    id: 'sh09-cathedral-pedal',
    name: 'Cathedral Pedal',
    ref: 'A huge reed under everything, felt in the floor of a stone building',
    artist: 'Organ music',
    tags: ['keys', 'organ', 'sub', 'dark'],
    level: 2,
    blurb: 'The feet come in, and the windows answer.',
    how: 'The largest pipes in an organ are reeds: a buzzing tongue under a long tube. The sub-oscillator’s narrow pulse, two octaves down, is that tongue. The square two octaves above it is the rest of the chorus. The filter only trims the top. Played slowly, each change of note takes a moment to be understood.',
    bpm: 58,
    riff: beatRiff('C4*2 D4*1 D#4*1 F4*2 G4*2 G#4*2 G4*1 F4*1 D4*2 G3*2'),
    steps: [
      step(
        'osc',
        'A tongue of brass',
        'The narrow pulse, two octaves down, as loud as it goes.',
        {
          'sub.mode': 'pulse2',
          'mix.sub': 10,
          'vco.wave': 'square',
          'vco.range': '8',
          'mix.vco': 6,
        },
        'a rattling bass with an organ on top.'
      ),
      step(
        'filter',
        'A long tube',
        'A medium cutoff.',
        { 'vcf.cutoff': 4.8, 'vcf.res': 0.5, 'vcf.env': 0 },
        'the rattle turning to a roar.'
      ),
      step(
        'env',
        'Lungs',
        'A steady attack and release, with full sustain.',
        { 'env.attack': 5.6, 'env.decay': 5, 'env.sustain': 10, 'env.release': 5.8 },
        'air starting to move, and stopping.'
      ),
    ],
    context: { 'mix.sub': 'The size of the building.' },
    tweaks: [
      tweak(
        'vcf.cutoff',
        'Ride CUTOFF FREQ. from 4 to 6.5',
        'The shutters open on the great organ.'
      ),
      tweak(
        'sub.mode',
        'Switch the sub to the square, 2 OCT DOWN',
        'A flue pipe replaces the reed: darker, and less proud.'
      ),
    ],
  },
  {
    id: 'sh09-reggae-bubble',
    name: 'Organ Bubble',
    ref: 'The quiet, clicking organ that fills the gaps between a reggae guitar’s chops',
    artist: 'Reggae',
    tags: ['keys', 'organ', 'reggae'],
    level: 1,
    blurb: 'You do not notice it until it stops, and then the whole song falls over.',
    how: 'The bubble is short, hollow notes under the off-beat, played by the left hand of an organist who is thinking of something else. It wants to be felt and not heard. The VCA is on GATE for square ends, the filter is low, and a very short envelope gives it a click like a key contact.',
    bpm: 76,
    riff: beatRiff(
      '-*0.25 A3*0.25 C4*0.25 A3*0.25 -*0.25 A3*0.25 E4*0.25 A3*0.25 -*0.25 A3*0.25 C4*0.25 A3*0.25 -*0.25 A3*0.25 E4*0.25 A3*0.25 -*0.25 G3*0.25 B3*0.25 G3*0.25 -*0.25 G3*0.25 D4*0.25 G3*0.25 -*0.25 G3*0.25 B3*0.25 G3*0.25 -*0.25 G3*0.25 D4*0.25 G3*0.25'
    ),
    steps: [
      step(
        'osc',
        'A drawbar',
        'The square, with the sub an octave down.',
        { 'vco.wave': 'square', 'vco.range': '8', 'mix.vco': 7, 'mix.sub': 6, 'sub.mode': 'sq1' },
        'a hollow organ.'
      ),
      step('amp', 'On and off', 'The VCA on GATE.', { 'vca.mode': 'gate' }, 'short, blunt notes.'),
      step(
        'filter',
        'Stay out of the way',
        'A low cutoff, and a click from a very short envelope.',
        {
          'vcf.cutoff': 4.7,
          'vcf.res': 2,
          'vcf.env': 3.5,
          'env.attack': 0,
          'env.decay': 3.4,
          'env.sustain': 0,
          'env.release': 2,
        },
        'a soft, wooden patter.'
      ),
    ],
    context: { 'vcf.env': 'The click of the contacts.' },
    tweaks: [
      tweak(
        'vcf.cutoff',
        'Raise CUTOFF FREQ. to 6.5',
        'Now it is the lead, and everyone looks round.'
      ),
      tweak('vcf.env', 'Lower VCF ENV to 0', 'The click goes, and the rhythm softens to a murmur.'),
    ],
  },
  {
    id: 'sh09-frozen-celesta',
    name: 'Celesta in the Snow',
    ref: 'Pure, small bells struck by felt, a late December sound',
    artist: 'Ballet music',
    tags: ['keys', 'sine', 'bell', 'soft'],
    level: 2,
    blurb: 'No oscillator, no noise, only a filter being tapped.',
    how: 'Struck steel over a wooden box is close to a pure tone that starts at once and fades slowly. The filter at full RESONANCE is that tone. Played two octaves above the key, it is small and cold. The knock is a hair of VCF ENV. The long release lets the notes lie across one another, as snow does.',
    bpm: 92,
    riff: beatRiff('E4*0.5 G4*0.5 F#4*0.5 D#4*0.5 E4*1 B4*1 A4*0.5 F#4*0.5 D#4*0.5 F#4*0.5 E4*2'),
    steps: [
      step(
        'filter',
        'A steel plate',
        'A hair of the square to start it, RESONANCE at the top, and the cutoff two octaves above the key.',
        {
          'vco.wave': 'square',
          'vco.range': '8',
          'mix.vco': 0.8,
          'mix.sub': 0,
          'vcf.res': 10,
          'vcf.cutoff': 6.12,
        },
        'a high, pure whistle.'
      ),
      step(
        'env',
        'A felt hammer',
        'A long decay to nothing, with the same release.',
        {
          'env.attack': 0.5,
          'env.decay': 7.4,
          'env.sustain': 0,
          'env.release': 7.4,
          'out.volume': 9,
        },
        'small bells.'
      ),
      step(
        'filter',
        'Its touch',
        'The smallest amount of VCF ENV.',
        { 'vcf.env': 0.25 },
        'a tap, and then the bell.'
      ),
    ],
    context: { 'vcf.cutoff': 'Two octaves up. It is also the tuning, so be careful.' },
    tweaks: [
      tweak('vcf.env', 'Raise VCF ENV to 1.5', 'The bells turn to drops of water.'),
      tweak('mix.vco', 'Raise the VCO to 3', 'The wooden box appears under the steel.'),
    ],
  },
  {
    id: 'sh09-koto-press',
    name: 'Pressed Zither',
    ref: 'A plucked silk string pushed down after it sounds, so the note bends upward',
    artist: 'Japanese traditional',
    tags: ['pluck', 'bender', 'world'],
    level: 3,
    blurb: 'Pluck, then press. The string goes up, and a little brighter.',
    how: 'A zither player plucks with one hand, and with the other pushes the string down behind the bridge to raise the note. The lever does the pressing. The VCO slider gives about a tone, and the VCF slider brightens it a little, as a tighter string does. The pluck itself is over in an instant, so the bend has to come soon after it.',
    bpm: 72,
    riff: beatRiff(
      'D4*1 D#4*0.5 G4*0.5 A4*1.5 G4*0.5 D#4*0.5 D4*1.5 A3*1 D4*0.5 D#4*0.5 G4*2 A4*0.5 A#4*0.5 A4*1 G4*0.5 D#4*0.5 D4*3'
    ),
    steps: [
      step(
        'osc',
        'Silk',
        'A narrow pulse, set by hand.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'manual',
          'vco.pw': 7,
          'vco.range': '8',
          'mix.vco': 10,
          'mix.sub': 0,
        },
        'a thin twang.'
      ),
      step(
        'env',
        'Pluck it',
        'A decay of over a second, ringing on after the key.',
        {
          'env.attack': 0,
          'env.decay': 7.6,
          'env.sustain': 0,
          'env.release': 7,
          'vcf.cutoff': 5.4,
          'vcf.res': 3,
          'vcf.env': 3.5,
        },
        'a dry string over a long box.'
      ),
      step(
        'mod',
        'Press behind the bridge',
        'The bender’s VCO for about a tone, and its VCF for a touch of light. The song moves the pitch wheel after the pluck.',
        { 'bend.vco': 1.8, 'bend.vcf': 2.5 },
        'long notes that climb once they have been struck.'
      ),
    ],
    context: { 'bend.vco': 'At 1.8 a full press is about a whole tone.' },
    tweaks: [
      tweak(
        'bend.vco',
        'Pluck a long note, then raise the pitch wheel and let it down',
        'The string is pushed, and it sighs.'
      ),
      tweak('env.decay', 'Lower D to 6', 'The string dies before there is time to press it.'),
    ],
  },
  {
    id: 'sh09-harp-of-one',
    name: 'Harp of One String',
    ref: 'A soft plucked line that ripples up and down, each note left to ring until the next',
    artist: 'Folk',
    tags: ['pluck', 'soft', 'folk'],
    level: 1,
    blurb: 'It is one note at a time, but the ripple makes you hear a chord.',
    how: 'A single voice cannot let two strings ring. But play the notes of a chord quickly enough, and leave no gaps, and the ear holds on to them for you. RELEASE is as long as the decay, so nothing is cut off. The slow pulse sweep gives every string a slightly different tone.',
    bpm: 88,
    riff: line(
      'D3 A3 D4 F#4',
      'A4 F#4 D4 A3',
      'B2 F#3 B3 D4',
      'F#4 D4 B3 F#3',
      'G2 D3 G3 B3',
      'D4 B3 G3 D3',
      'A2 E3 A3 C#4',
      'E4 C#4 A3 E3'
    ),
    steps: [
      step(
        'osc',
        'Gut strings',
        'The pulse, with a slow, shallow sweep.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'lfo',
          'vco.pw': 5,
          'lfo.rate': 2.4,
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 0,
        },
        'a hollow ripple.'
      ),
      step(
        'env',
        'Pluck and leave',
        'No attack, no sustain, and a long decay and release.',
        { 'env.attack': 0.8, 'env.decay': 7, 'env.sustain': 0, 'env.release': 7 },
        'notes fading into each other.'
      ),
      step(
        'filter',
        'Soft fingers',
        'A medium cutoff, with a gentle opening.',
        { 'vcf.cutoff': 5.2, 'vcf.res': 1, 'vcf.env': 2.4 },
        'a harp in the corner of a room.'
      ),
    ],
    context: { 'env.release': 'As long as D, or the strings would be damped.' },
    tweaks: [
      tweak('vcf.env', 'Raise VCF ENV to 4.5', 'Nails in place of fingertips.'),
      tweak('env.release', 'Lower R to 3', 'Someone lays a hand across the strings.'),
    ],
  },
  {
    id: 'sh09-banjo-roll',
    name: 'Banjo Roll',
    ref: 'Bright, short, metallic notes in rolling groups of three',
    artist: 'Bluegrass',
    tags: ['pluck', 'folk', 'fast'],
    level: 2,
    blurb: 'Three fingers, eight notes, and the accent never where you expect.',
    how: 'A banjo is a string on a drum: loud, thin and gone. The narrow pulse is the string, and a resonant bump is the drum head. The decay is short. The rhythm is the interesting part: eight notes to the half bar, grouped three, three and two. The tune falls on the first of each group, and the SH-09 gives all of them the same strength.',
    bpm: 116,
    riff: line(
      'G3 B3 D4 G3',
      'B3 D4 G4 D4',
      'G3 C4 E4 G3',
      'C4 E4 G4 E4',
      'A3 C4 D4 A3',
      'C4 D4 F#4 D4',
      'G3 B3 D4 G3',
      'B3 D4 G4 B4'
    ),
    steps: [
      step(
        'osc',
        'A steel string',
        'A very narrow pulse, up an octave.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'manual',
          'vco.pw': 8.2,
          'vco.range': '4',
          'mix.vco': 10,
          'mix.sub': 0,
        },
        'a thin, bright line.'
      ),
      step(
        'filter',
        'A drum head',
        'Resonance at a middling cutoff, and a sharp push.',
        { 'vcf.cutoff': 6, 'vcf.res': 5.5, 'vcf.env': 2.6 },
        'a twang with a ring to it.'
      ),
      step(
        'env',
        'Gone',
        'A little over a quarter of a second.',
        { 'env.attack': 0, 'env.decay': 5.8, 'env.sustain': 0, 'env.release': 5.4 },
        'a porch, and somebody’s foot.'
      ),
    ],
    context: { 'vcf.res': 'The skin. Tighter is higher.' },
    tweaks: [
      tweak('env.decay', 'Raise D and R to 7', 'A banjo becomes a twelve-string.'),
      tweak('vcf.cutoff', 'Lower CUTOFF FREQ. to 4.8', 'A cloth stuffed in the back.'),
    ],
  },
  {
    id: 'sh09-pizzicato-steps',
    name: 'Pizzicato on Tiptoe',
    ref: 'Plucked orchestral strings creeping along a corridor',
    artist: 'Cartoon score',
    tags: ['pluck', 'strings', 'comedy'],
    level: 1,
    blurb: 'Tiptoe, tiptoe, stop. Look round. Tiptoe.',
    how: 'Many strings plucked together have a soft, broad front, because no two players are quite in time. A few milliseconds of ATTACK does the same. The body is a sawtooth with the sub an octave below, for the cellos. It is gone in a quarter of a second, and the joke is in the rests.',
    bpm: 112,
    riff: beatRiff(
      'C3*0.5 D#3*0.5 F#3*0.5 G3*0.5 -*0.5 G3*0.5 F#3*0.5 -*0.5 C3*0.5 D#3*0.5 F#3*0.5 A3*0.5 G#3*0.5 -*0.5 G3*1'
    ),
    steps: [
      step(
        'osc',
        'Violins and cellos',
        'The sawtooth, and the sub an octave below.',
        { 'vco.wave': 'saw', 'vco.range': '4', 'mix.vco': 8, 'mix.sub': 7, 'sub.mode': 'sq1' },
        'a broad buzz.'
      ),
      step(
        'env',
        'Fingertips',
        'A soft attack and a short decay.',
        { 'env.attack': 2.6, 'env.decay': 5.7, 'env.sustain': 0, 'env.release': 5.7 },
        'round little plucks.'
      ),
      step(
        'filter',
        'Wood',
        'A low cutoff and a modest opening.',
        { 'vcf.cutoff': 4.6, 'vcf.res': 1.5, 'vcf.env': 2.8 },
        'an orchestra on tiptoe.'
      ),
    ],
    context: { 'env.attack': 'The players not being quite together.' },
    tweaks: [
      tweak('env.decay', 'Raise D and R to 6.6', 'A bigger hall, and a braver burglar.'),
      tweak('mix.sub', 'Take SUB OSC to 0', 'The cellos have gone home.'),
    ],
  },
];
