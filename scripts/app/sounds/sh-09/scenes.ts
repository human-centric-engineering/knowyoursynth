/**
 * The SH-09's sound effects and drones (`f-library-blueprint` t-522): weather, machines and alarms from one modulator, a
 * filter that whistles, a VCA that can be left open, and an input that hears the synth itself. Songs are in `songs.ts`,
 * effects in `effects.ts`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { beatRiff } from '@/scripts/app/sounds/riff-songs';
import { rateFor, step, tweak } from '@/scripts/app/sounds/sh-09/kit';

export const SCENES: SoundSpec[] = [
  {
    id: 'sh09-surf-breaks',
    name: 'Surf Breaking',
    ref: 'A wave that gathers, breaks and drains back down the beach',
    artist: 'Ambient',
    tags: ['fx', 'noise', 'nature', 'ambient'],
    level: 1,
    blurb: 'Noise with a slow envelope. Each key is a wave.',
    how: 'The sea is noise that gets louder and brighter together, and then takes longer to leave than it did to arrive. One envelope moves both the filter and the VCA here, so they cannot help agreeing. The attack is about a second and the release is longer. High keys give a smaller, brighter wave, because the filter follows them.',
    bpm: 60,
    riff: beatRiff('C4*4~2.5 G3*4~2 E4*3~2 C4*5~4.9'),
    steps: [
      step(
        'osc',
        'Water',
        'WAVEFORM to NOISE.',
        { 'vco.wave': 'noise', 'mix.vco': 10, 'mix.sub': 0, 'out.volume': 10 },
        'a steady hiss.'
      ),
      step(
        'env',
        'Gather and drain',
        'A long attack and a longer release.',
        { 'env.attack': 8.6, 'env.decay': 8, 'env.sustain': 5, 'env.release': 8.4 },
        'a hiss that swells and fades.'
      ),
      step(
        'filter',
        'Break',
        'A low cutoff with the envelope well up, so the crest is the brightest moment.',
        { 'vcf.cutoff': 3.6, 'vcf.res': 1.5, 'vcf.env': 5 },
        'a wave, turning over.'
      ),
    ],
    context: { 'env.release': 'The water running back.', 'vcf.env': 'The height of the wave.' },
    tweaks: [
      tweak('vcf.env', 'Lower VCF ENV to 2.5', 'A lake.'),
      tweak('env.attack', 'Lower A to 5.5', 'The waves come quickly: a harbour wall.'),
    ],
  },
  {
    id: 'sh09-kettle',
    name: 'Kettle Coming to the Boil',
    ref: 'Steam that hisses, finds its note, climbs, and will not stop until you lift it off',
    artist: 'Kitchen sound effect',
    tags: ['fx', 'noise', 'whistle'],
    level: 2,
    blurb: 'A long key press takes you from a cold stove to a scream.',
    how: 'Noise through a filter that is nearly ringing gives a hiss with a pitch in it, like steam in a spout. The attack is as slow as it goes, and the envelope drags the cutoff upwards while it lasts. So the pitch climbs, the hiss gets louder, and both arrive together. Let go and the release takes it off the heat.',
    bpm: 72,
    riff: beatRiff('C4*8~7.1'),
    steps: [
      step(
        'osc',
        'Steam',
        'Noise.',
        { 'vco.wave': 'noise', 'mix.vco': 7, 'mix.sub': 0 },
        'a hiss.'
      ),
      step(
        'filter',
        'The spout',
        'RESONANCE almost at the top.',
        { 'vcf.res': 9.6, 'vcf.cutoff': 5.4, 'vcf.env': 0 },
        'a breathy whistle on one note.'
      ),
      step(
        'env',
        'Light the gas',
        'The slowest attack there is, and VCF ENV up a couple of octaves.',
        { 'vcf.env': 3, 'env.attack': 10, 'env.decay': 8, 'env.sustain': 10, 'env.release': 6.8 },
        'the whistle climbing and climbing.'
      ),
    ],
    context: { 'env.attack': 'The gas is turned right down. It still boils.' },
    tweaks: [
      tweak('vcf.res', 'Raise RESONANCE to 10', 'The steam clears and only the whistle is left.'),
      tweak('vcf.env', 'Raise VCF ENV to 5', 'Someone has gone out and forgotten it.'),
    ],
  },
  {
    id: 'sh09-emergency',
    name: 'Emergency, Two Streets Away',
    ref: 'A two-tone siren, muffled by houses, getting nearer',
    artist: 'Street sound effect',
    tags: ['fx', 'trill', 'siren', 'city'],
    level: 1,
    blurb: 'Two notes, taking turns. You know what it means before you know what it is.',
    how: 'The modulator’s square jumps the pitch between two values, equally far above and below the key. At VCO MOD 4.1 the two notes are a major third apart, or very near it. Slowly enough, a trill becomes a siren. CUTOFF FREQ. is the distance: the houses take the top off the sound, and it comes back as the van gets closer.',
    bpm: 100,
    riff: beatRiff('A4*8'),
    steps: [
      step(
        'osc',
        'A horn',
        'The square, with the VCA on GATE.',
        { 'vco.wave': 'square', 'vco.range': '8', 'mix.vco': 9, 'mix.sub': 0, 'vca.mode': 'gate' },
        'a single, blunt note.'
      ),
      step(
        'lfo',
        'Two of them',
        'The modulator on the square, about once a second there and back.',
        { 'lfo.mode': 'square', 'lfo.rate': 3.2, 'vco.mod': 4.1 },
        '“nee-naw, nee-naw”.'
      ),
      step(
        'filter',
        'Put houses in the way',
        'A low cutoff.',
        { 'vcf.cutoff': 5, 'vcf.res': 3, 'vcf.env': 0 },
        'the same siren, streets away.'
      ),
    ],
    context: { 'vcf.cutoff': 'The distance.', 'vco.mod': 'The interval between the horns.' },
    tweaks: [
      tweak(
        'vcf.cutoff',
        'Ride CUTOFF FREQ. from 4 to 8, and back',
        'It comes round the corner, passes you, and goes.'
      ),
      tweak(
        'lfo.mode',
        'Set the modulator to the sine',
        'The horns blur into one long, wailing siren.'
      ),
    ],
  },
  {
    id: 'sh09-saucer-lands',
    name: 'Saucer Coming Down',
    ref: 'A warbling hum that sinks out of the sky, settles, and hums on',
    artist: '1950s science fiction',
    tags: ['fx', 'hold', 'drone', 'space', '50s'],
    level: 2,
    blurb: 'Held open, wobbling fast, and coming down on a lever.',
    how: 'The VCA is on HOLD, so the engine is running before you touch a key. The sine wobbles the filter, which is ringing by itself, so you hear the pitch warble. A long portamento turns a leap down the keys into a descent. Nothing about it is difficult, and every part of it is something a tidy patch would avoid.',
    bpm: 80,
    riff: beatRiff('C6*2 A5*2 F5*2 C5*2 F4*4 C4*4'),
    steps: [
      step(
        'amp',
        'Start the engine',
        'The VCA on HOLD. No key is needed.',
        { 'vca.mode': 'hold', 'out.volume': 6 },
        'a constant tone.'
      ),
      step(
        'filter',
        'Make the filter hum',
        'RESONANCE at the top over a trace of the oscillator.',
        {
          'vco.wave': 'square',
          'vco.range': '8',
          'mix.vco': 3,
          'mix.sub': 0,
          'vcf.res': 10,
          'vcf.cutoff': 4.3,
        },
        'a pure hum with a small buzz in it.'
      ),
      step(
        'lfo',
        'Warble',
        'The sine to the filter, fast and small.',
        { 'lfo.mode': 'sine', 'lfo.rate': 7.8, 'lfo.delay': 0, 'vcf.mod': 0.8 },
        'an unearthly shimmer.'
      ),
      step(
        'glide',
        'Bring it down',
        'A second and a half to travel from one key to the next.',
        { 'glide.time': 5.5 },
        'a slow descent into the field behind the house.'
      ),
    ],
    context: { 'glide.time': 'The care of the pilot.' },
    tweaks: [
      tweak('vcf.mod', 'Ride VCF MOD from 0.3 to 2', 'The engine labours.'),
      tweak('glide.time', 'Lower PORTAMENTO to 2', 'An emergency landing.'),
    ],
  },
  {
    id: 'sh09-ship-computer',
    name: 'Ship’s Computer',
    ref: 'A console that chatters in quick, pure tones while the crew argue',
    artist: 'Television science fiction',
    tags: ['fx', 'sample-hold', 'sine', 'robot'],
    level: 1,
    blurb: 'It is thinking. You can tell by the noise.',
    how: 'The filter whistles and Random (S/H) moves its cutoff, so the random steps come out as pitches, and as pure ones. If you send the steps to the VCO you hear a buzzing wave jump about. If you send them to a ringing filter, you hear beeps. The envelope is on LFO too, so each beep is separate.',
    bpm: 120,
    riff: beatRiff('C5*2~1.5 C5*1~0.8 G4*1~0.5 C5*3~2.2 E5*1~0.9'),
    steps: [
      step(
        'filter',
        'A pure voice',
        'A trace of the oscillator, and RESONANCE at the top.',
        {
          'vco.wave': 'square',
          'vco.range': '8',
          'mix.vco': 0.8,
          'mix.sub': 0,
          'vcf.res': 10,
          'vcf.cutoff': 4.6,
        },
        'a whistle.'
      ),
      step(
        'lfo',
        'Random thoughts',
        'Random (S/H) on the filter, fast.',
        { 'lfo.mode': 'sh', 'lfo.rate': 8, 'vcf.mod': 3.5 },
        'the whistle skipping about.'
      ),
      step(
        'env',
        'One at a time',
        'The trigger switch on LFO, and a short decay.',
        { 'env.mode': 'lfo', 'env.attack': 0, 'env.decay': 5, 'env.sustain': 0, 'env.release': 5 },
        'a stream of separate beeps.'
      ),
    ],
    context: { 'vcf.mod': 'How wide its vocabulary is.' },
    tweaks: [
      tweak('lfo.rate', 'Ride RATE from 6 to 9.5', 'It is asked a harder question.'),
      tweak('vcf.mod', 'Lower VCF MOD to 1', 'It only knows a few words.'),
    ],
  },
  {
    id: 'sh09-haunted-wind',
    name: 'Wind in an Empty House',
    ref: 'A wind that finds a gap under a door and moans in it, on and off, all night',
    artist: 'Horror film',
    tags: ['fx', 'noise', 'hold', 'sample-hold', 'dark'],
    level: 2,
    blurb: 'It never stops, and it never does the same thing twice.',
    how: 'The VCA is held open and the source is noise, so there is always wind. Slow random steps move a sharp resonant filter, so the gust changes its mind about once every second and a half. The steps are sudden, though, and wind is not. A key press adds a slow swell of its own, which covers the joins.',
    bpm: 70,
    riff: beatRiff('C4*6~3 F#3*6~3 A3*4~3.9'),
    steps: [
      step(
        'osc',
        'Air',
        'Noise, with the VCA on HOLD.',
        { 'vco.wave': 'noise', 'mix.vco': 8, 'mix.sub': 0, 'vca.mode': 'hold' },
        'a hiss that ignores the keys.'
      ),
      step(
        'filter',
        'A gap under the door',
        'A sharp peak, low down.',
        { 'vcf.cutoff': 4.4, 'vcf.res': 8.8 },
        'a moan.'
      ),
      step(
        'lfo',
        'Change its mind',
        'Random (S/H), as slow as it is useful, with a moderate reach.',
        { 'lfo.mode': 'sh', 'lfo.rate': 2.6, 'vcf.mod': 1.6 },
        'the moan shifting from one note to another.'
      ),
      step(
        'env',
        'A gust from the keys',
        'A slow envelope on the filter, both ways.',
        { 'vcf.env': 2, 'env.attack': 8.8, 'env.decay': 8, 'env.sustain': 6, 'env.release': 8.4 },
        'a long swell each time you press.'
      ),
    ],
    context: { 'vcf.res': 'How narrow the gap is.' },
    tweaks: [
      tweak('vcf.res', 'Raise RESONANCE to 9.8', 'The wind has a voice now. It may be a word.'),
      tweak('vcf.cutoff', 'Ride CUTOFF FREQ. from 3.5 to 5.5', 'The storm goes round the house.'),
    ],
  },
  {
    id: 'sh09-engine-room',
    name: 'Engine Room',
    ref: 'A diesel engine turning over, slow at first, with the whole hull shaking',
    artist: 'Ship sound effect',
    tags: ['fx', 'rhythm', 'machine', 'dark'],
    level: 2,
    blurb: 'Six thuds a second, two octaves below anything you would call a note.',
    how: 'An engine is a rhythm fast enough to blur. The modulator strikes the envelope, and each strike is a cylinder. The sub-oscillator’s narrow pulse gives a coarse rattle far down. RATE is the throttle. Because the strikes come from the same modulator that moves the pulse, the engine shakes in time with itself.',
    bpm: 90,
    riff: beatRiff('C3*4 C3*4'),
    steps: [
      step(
        'osc',
        'Heavy metal',
        'The narrow pulse two octaves down, with a pulse above it that the LFO shakes.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'lfo',
          'vco.pw': 8,
          'vco.range': '16',
          'mix.vco': 6,
          'sub.mode': 'pulse2',
          'mix.sub': 10,
        },
        'a rattling drone.'
      ),
      step(
        'filter',
        'Behind a bulkhead',
        'A low cutoff, with the envelope knocking on it.',
        { 'vcf.cutoff': 4.6, 'vcf.res': 4, 'vcf.env': 3 },
        'a rumble.'
      ),
      step(
        'env',
        'Turn it over',
        'The trigger switch on LFO at about six strokes a second.',
        {
          'env.mode': 'lfo',
          'lfo.rate': 7,
          'env.attack': 1,
          'env.decay': 5.4,
          'env.sustain': 1,
          'env.release': 5.4,
        },
        'a big engine, idling.'
      ),
    ],
    context: { 'lfo.rate': 'The throttle.' },
    tweaks: [
      tweak('lfo.rate', 'Ride RATE from 5 to 9', 'Full ahead.'),
      tweak('vcf.cutoff', 'Raise CUTOFF FREQ. to 6.5', 'Somebody opens the door.'),
    ],
  },
  {
    id: 'sh09-helicopter',
    name: 'Helicopter Overhead',
    ref: 'Blades beating the air above a jungle or a city, close, then gone',
    artist: 'War film',
    tags: ['fx', 'noise', 'rhythm', 'machine', 'film'],
    level: 2,
    blurb: 'Chop a hiss eleven times a second, and look up.',
    how: 'A rotor chops the air into pulses, and each has a soft start and a soft end. So this is LFO trigger with a slow attack, slow for it at least, and a release of the same length. The noise is filtered low for the weight of the air. The sub-oscillator adds the engine. CUTOFF FREQ. says how near it is.',
    bpm: 84,
    riff: beatRiff('E3*8'),
    steps: [
      step(
        'osc',
        'Air and engine',
        'Noise, with a little of the sub.',
        {
          'vco.wave': 'noise',
          'vco.range': '16',
          'mix.vco': 10,
          'out.volume': 10,
          'sub.mode': 'pulse2',
          'mix.sub': 4,
        },
        'a hiss with a growl in it.'
      ),
      step(
        'env',
        'Blades',
        'The trigger switch on LFO, fast, with the corners rounded off by A and R.',
        {
          'env.mode': 'lfo',
          'lfo.rate': 8.3,
          'env.attack': 4,
          'env.decay': 5,
          'env.sustain': 2,
          'env.release': 4.8,
        },
        'a soft, steady “fup-fup-fup”.'
      ),
      step(
        'filter',
        'Its height',
        'A low cutoff, and a push from each blade.',
        { 'vcf.cutoff': 4.8, 'vcf.res': 2, 'vcf.env': 3 },
        'something big, not far away.'
      ),
    ],
    context: { 'vcf.cutoff': 'How close it is.' },
    tweaks: [
      tweak('vcf.cutoff', 'Ride CUTOFF FREQ. from 3 to 7 and back', 'It passes overhead.'),
      tweak('lfo.rate', 'Lower RATE to 6.5', 'It is landing.'),
    ],
  },
  {
    id: 'sh09-geiger',
    name: 'Something in the Ground',
    ref: 'Dry clicks that thicken as you get closer to what you should not touch',
    artist: 'Cold War film',
    tags: ['fx', 'noise', 'sample-hold', 'film'],
    level: 3,
    blurb: 'Chance decides which clicks you hear. You decide how often it asks.',
    how: 'The modulator strikes twenty times a second, but on each strike a random step sets the filter. Most steps leave it shut, and those clicks are lost. The ones that get through come at uneven times, which is what a counter near something radioactive sounds like. Raise CUTOFF FREQ. and more of them get through.',
    bpm: 100,
    riff: beatRiff('C4*8'),
    steps: [
      step(
        'osc',
        'A tiny spark',
        'Noise, and nothing under it.',
        { 'vco.wave': 'noise', 'mix.vco': 10, 'mix.sub': 0 },
        'a hiss.'
      ),
      step(
        'env',
        'Make it a click',
        'LFO trigger, near the top of RATE, and the shortest useful decay.',
        {
          'env.mode': 'lfo',
          'lfo.rate': 9.5,
          'env.attack': 0,
          'env.decay': 3,
          'env.sustain': 0,
          'env.release': 3,
        },
        'a stream of even clicks.'
      ),
      step(
        'lfo',
        'Lose most of them',
        'Random (S/H) at the top of VCF MOD, over a cutoff that is nearly shut.',
        {
          'lfo.mode': 'sh',
          'vcf.mod': 10,
          'vcf.cutoff': 4,
          'vcf.res': 3,
          'vcf.env': 0,
          'out.volume': 10,
        },
        'a few clicks, at no fixed time.'
      ),
    ],
    context: { 'vcf.cutoff': 'How close you are.' },
    tweaks: [
      tweak('vcf.cutoff', 'Ride CUTOFF FREQ. from 2 to 7', 'You take a few more steps.'),
      tweak(
        'lfo.mode',
        'Set the modulator to the square',
        'The clicks turn regular, and it is only a machine.'
      ),
    ],
  },
  {
    id: 'sh09-lever-spaceship',
    name: 'Flown by Lever',
    ref: 'A small craft that banks and dives under one thumb, engine and all',
    artist: 'Arcade game',
    tags: ['fx', 'bender', 'space', '80s'],
    level: 2,
    blurb: 'Hold one key and fly it with the lever.',
    how: 'The bender moves the pitch by an octave and the filter by over two, together. Up is a climb: higher and brighter. Down is a dive. Since the lever springs back, the craft levels out when you let go. The random steps are the engine, a rough texture that goes up and down with the rest.',
    bpm: 110,
    riff: beatRiff('E3*8'),
    steps: [
      step(
        'osc',
        'An engine',
        'A narrow pulse over the sub.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'manual',
          'vco.pw': 6,
          'vco.range': '8',
          'mix.vco': 8,
          'mix.sub': 6,
          'sub.mode': 'sq1',
          'vca.mode': 'gate',
        },
        'a buzzing drone.'
      ),
      step(
        'lfo',
        'Run it rough',
        'Random (S/H) on the filter, fast, over some resonance.',
        {
          'lfo.mode': 'sh',
          'lfo.rate': 9.3,
          'vcf.mod': 1.6,
          'vcf.cutoff': 5.6,
          'vcf.res': 5,
          'vcf.env': 0,
        },
        'a spitting motor.'
      ),
      step(
        'mod',
        'Take the stick',
        'Both of the bender’s sliders well up. The pitch wheel flies it, and the song does the flying.',
        { 'bend.vco': 10, 'bend.vcf': 8 },
        'a climb, a bank and a dive.'
      ),
    ],
    context: {
      'bend.vco': 'How far it can climb.',
      'bend.vcf': 'How the engine note opens as it does.',
    },
    tweaks: [
      tweak(
        'bend.vcf',
        'Swing the pitch wheel slowly from one end to the other',
        'It goes over your head.'
      ),
      tweak(
        'bend.vco',
        'Set the bender’s VCO slider to 0',
        'It gets nearer and further, and no longer climbs.'
      ),
    ],
  },
  {
    id: 'sh09-tape-stop',
    name: 'Reel Stopping',
    ref: 'A tape machine losing its motor, the pitch sagging into the floor',
    artist: 'Tape sound effect',
    tags: ['fx', 'bender', 'tape', 'glitch'],
    level: 3,
    blurb: 'Someone has leaned on the tape machine. Pull the lever down and find out who.',
    how: 'When a reel slows, everything on it falls at once: pitch and brightness by the same amount. The bender’s two sliders are set to match, an octave on the VCO and about an octave on the filter, so a pull on the lever slows the whole sound. A bend with only the pitch does not sound like tape. It sounds like a synth.',
    bpm: 96,
    riff: beatRiff('C4*0.5 D#4*0.5 G4*0.5 A#4*0.5 C5*0.5 A#4*0.5 G4*1 F4*4'),
    steps: [
      step(
        'osc',
        'Something on the tape',
        'The pulse with a slow sweep, so it sounds recorded.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'lfo',
          'vco.pw': 5,
          'lfo.rate': 3,
          'vco.range': '8',
          'mix.vco': 9,
          'mix.sub': 4,
          'sub.mode': 'sq1',
        },
        'a small, wavering tune.'
      ),
      step(
        'filter',
        'Old tape',
        'A medium cutoff, with the top rolled away.',
        {
          'vcf.cutoff': 5.7,
          'vcf.res': 1.5,
          'vcf.env': 1,
          'env.attack': 2,
          'env.decay': 6,
          'env.sustain': 8,
          'env.release': 4,
        },
        'a worn copy.'
      ),
      step(
        'mod',
        'Lean on the reel',
        'The bender’s VCO at the top. VCF at 3.3 gives an octave on the filter to match.',
        { 'bend.vco': 10, 'bend.vcf': 3.3 },
        'the last note dying as the pitch wheel goes down.'
      ),
    ],
    context: { 'bend.vcf': 'Matched to the VCO slider, so tone and pitch slow together.' },
    tweaks: [
      tweak(
        'bend.vco',
        'Pull the pitch wheel down very slowly on the long note',
        'The motor is cut, and the reel runs on for a moment.'
      ),
      tweak(
        'bend.vcf',
        'Raise the bender’s VCF slider to 9',
        'The machine goes under water as it slows.'
      ),
    ],
  },
  {
    id: 'sh09-frogs-at-dusk',
    name: 'Frogs at Dusk',
    ref: 'A pond full of small croaks, each with its own idea of the time',
    artist: 'Nature sound effect',
    tags: ['fx', 'rhythm', 'sample-hold', 'nature'],
    level: 2,
    blurb: 'A croak is a buzz with a mouth. A pond is a lot of them.',
    how: 'A croak is a row of clicks inside a throat. The sub-oscillator’s narrow pulse, far down, is the clicks. The resonant filter is the throat. The modulator strikes the croaks and changes the throat for each one, by chance, so it is never the same frog twice.',
    bpm: 88,
    riff: beatRiff('C3*2~1.4 F3*1~0.5 C3*2~1.2 D#3*1~0.6 G2*2~1.9'),
    steps: [
      step(
        'osc',
        'Clicks',
        'Only the sub’s pulse, two octaves down. The VCO is silent.',
        { 'vco.range': '16', 'mix.vco': 0, 'sub.mode': 'pulse2', 'mix.sub': 10 },
        'a slow rattle.'
      ),
      step(
        'filter',
        'A throat',
        'High resonance, well above the rattle.',
        { 'vcf.cutoff': 7, 'vcf.res': 8.5, 'vcf.env': 1 },
        'a rattle with a vowel.'
      ),
      step(
        'lfo',
        'More frogs',
        'Random (S/H) on the filter, with the envelope struck by the same modulator.',
        {
          'lfo.mode': 'sh',
          'lfo.rate': 5.4,
          'vcf.mod': 2.2,
          'env.mode': 'lfo',
          'env.attack': 4,
          'env.decay': 5.8,
          'env.sustain': 0,
          'env.release': 5,
        },
        'croaks from all sides of the pond.'
      ),
    ],
    context: { 'vcf.mod': 'How many kinds of frog there are.' },
    tweaks: [
      tweak('lfo.rate', 'Ride RATE from 4 to 7.5', 'The sun goes down and they all start.'),
      tweak('vcf.cutoff', 'Raise CUTOFF FREQ. to 8.4', 'Crickets.'),
    ],
  },
  {
    id: 'sh09-drone-and-strikes',
    name: 'Drone and Strikes',
    ref: 'A bowed, unmoving low tone with bright strokes struck out of it',
    artist: 'Drone',
    tags: ['drone', 'hold', 'dark'],
    level: 2,
    blurb: 'One synth playing two parts: the floor, and whatever you drop on it.',
    how: 'HOLD keeps the VCA open, so the floor is always there. Every key strikes the filter, and the tone flares and falls back. Stay on one note and only the light changes. Move, and the floor moves too, since there is one oscillator doing both jobs. The slow pulse sweep keeps the drone alive while you wait.',
    bpm: 66,
    riff: beatRiff('D3*4~0.5 D3*3~0.5 D3*1~0.5 D3*4~0.5 C3*4~3.9'),
    steps: [
      step(
        'osc',
        'A tone with some life',
        'The pulse, swept slowly, over the sub.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'lfo',
          'vco.pw': 7,
          'lfo.rate': 1.5,
          'vco.range': '16',
          'mix.vco': 9,
          'mix.sub': 5,
          'sub.mode': 'sq1',
        },
        'a slowly turning buzz.'
      ),
      step(
        'amp',
        'Leave it on',
        'The VCA on HOLD.',
        { 'vca.mode': 'hold' },
        'the buzz going on without you.'
      ),
      step(
        'filter',
        'Close it, and strike',
        'A low cutoff, resonance, and a slow envelope from the keys.',
        {
          'vcf.cutoff': 4.2,
          'vcf.res': 5.5,
          'vcf.env': 4.5,
          'env.attack': 1,
          'env.decay': 8,
          'env.sustain': 0,
          'env.release': 8,
        },
        'a dark floor, with long flares off it.'
      ),
    ],
    context: {
      'vca.mode': 'HOLD is the floor.',
      'env.release': 'As long as D, so a tap and a hold sound the same.',
    },
    tweaks: [
      tweak(
        'vcf.cutoff',
        'Ride CUTOFF FREQ. from 3 to 6',
        'The floor rises until the strokes are lost in it.'
      ),
      tweak(
        'vcf.res',
        'Raise RESONANCE to 8.5',
        'Each flare climbs through the harmonics like a throat singer.'
      ),
    ],
  },
  {
    id: 'sh09-overtone-chant',
    name: 'Overtone Drone',
    ref: 'One low note with a whistle picking tunes out of its harmonics',
    artist: 'Overtone singing',
    tags: ['drone', 'hold', 'sample-hold', 'vocal'],
    level: 3,
    blurb: 'The note never changes. The tune is already inside it.',
    how: 'A low, rich tone holds dozens of harmonics. A sharp filter picks out one at a time, as an overtone singer’s mouth does. Random (S/H) chooses which, about twice a second, so the whistle jumps between the harmonics of a drone that never moves. High up, they are close together and make a scale. You did not tune it, and it is in tune.',
    bpm: 72,
    riff: beatRiff('G2*8~1 G2*8~7.9'),
    steps: [
      step(
        'osc',
        'A chest voice',
        'A very narrow pulse, which has strong harmonics a long way up.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'manual',
          'vco.pw': 9,
          'vco.range': '8',
          'mix.vco': 10,
          'mix.sub': 0,
          'vca.mode': 'hold',
        },
        'a coarse, constant buzz.'
      ),
      step(
        'filter',
        'A small mouth',
        'RESONANCE very high, well above the note.',
        { 'vcf.cutoff': 7.6, 'vcf.res': 9.4, 'vcf.env': 0 },
        'one whistled harmonic over the buzz.'
      ),
      step(
        'lfo',
        'Let it wander',
        'Random (S/H) on the filter, twice a second.',
        { 'lfo.mode': 'sh', 'lfo.rate': rateFor(72, 0.5), 'vcf.mod': 1.6 },
        'a tune that keeps to the notes of the harmonic series.'
      ),
    ],
    context: { 'vcf.mod': 'How far up and down the mouth can reach.' },
    tweaks: [
      tweak(
        'vcf.cutoff',
        'Set VCF MOD to 0 and move CUTOFF FREQ. slowly by hand from 6.5 to 8.5',
        'You are the singer now.'
      ),
      tweak('vcf.mod', 'Raise VCF MOD to 3', 'It leaps about, and starts to yodel.'),
    ],
  },
  {
    id: 'sh09-power-hum',
    name: 'Under the Pylons',
    ref: 'A mains hum with a crackle in it, heard in a field',
    artist: 'Dark ambient',
    tags: ['drone', 'hold', 'delayed', 'dark', 'ambient'],
    level: 1,
    blurb: 'Nobody is playing. It is just on.',
    how: 'HOLD, a square, and a low filter: three settings and it hums forever. The delayed sine is there for the keys. When you press one, the modulation is set back to nothing and fades in again over a second, so the hum goes still and then begins to beat. It is a strange thing to do to a field.',
    bpm: 60,
    riff: beatRiff('G2*8~2 F2*8~7.9'),
    steps: [
      step(
        'amp',
        'Switch it on',
        'The VCA on HOLD.',
        { 'vca.mode': 'hold', 'out.volume': 6 },
        'a loud, raw tone.'
      ),
      step(
        'osc',
        'Mains',
        'The square, with the sub’s pulse for the crackle.',
        {
          'vco.wave': 'square',
          'vco.range': '8',
          'mix.vco': 8,
          'sub.mode': 'pulse2',
          'mix.sub': 5,
        },
        'a coarse hum.'
      ),
      step(
        'filter',
        'Across a field',
        'A low cutoff and a little resonance.',
        { 'vcf.cutoff': 5, 'vcf.res': 5, 'vcf.env': 0 },
        'a hum you feel in your teeth.'
      ),
      step(
        'lfo',
        'Let it beat',
        'The sine on the filter, with DELAY TIME well up.',
        { 'lfo.mode': 'sine', 'lfo.rate': 5.4, 'lfo.delay': 8, 'vcf.mod': 1.6 },
        'the hum falling still at each key, and slowly starting to throb.'
      ),
    ],
    context: { 'lfo.delay': 'How long it holds its breath.' },
    tweaks: [
      tweak('vcf.cutoff', 'Ride CUTOFF FREQ. from 3.5 to 6.5', 'You walk under the wires.'),
      tweak('vcf.mod', 'Raise VCF MOD to 4', 'It begins to rain.'),
    ],
  },
  {
    id: 'sh09-self-hearing-swarm',
    name: 'Swarm that Hears Itself',
    ref: 'A held buzz that grows brighter the louder it gets, until it is all round you',
    artist: 'Noise',
    tags: ['fx', 'follower', 'noise', 'experimental'],
    level: 3,
    blurb: 'A cable from the output to the input, and a sound that eggs itself on.',
    how: 'With OUTPUT plugged into EXT AUDIO IN and the filter’s switch on ENV FOL’R, loudness opens the filter. A slow attack makes the tone louder, which opens the filter, which makes it louder still. So the end of the swell comes faster than the beginning. Press the key and wait. Then turn VOLUME down and watch it lose its nerve.',
    bpm: 80,
    riff: beatRiff('D3*7~6 D#3*1~0.9'),
    steps: [
      step(
        'patch',
        'Plug it into itself',
        'OUTPUT to EXT AUDIO IN, with EXT raised in the mixer and VOLUME high.',
        { 'mix.ext': 5, 'out.volume': 9.5 },
        'nothing yet, until you play.',
        [['j.output', 'j.extIn']]
      ),
      step(
        'osc',
        'Wings',
        'A shaken pulse, over the sub’s narrow one.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'lfo',
          'vco.pw': 9,
          'lfo.rate': 8,
          'vco.range': '8',
          'mix.vco': 8,
          'sub.mode': 'pulse2',
          'mix.sub': 5,
        },
        'an angry buzz.'
      ),
      step(
        'filter',
        'Let it hear',
        'The switch on ENV FOL’R, ENV at the top, and the cutoff low.',
        { 'vcf.envMode': 'env_fol', 'vcf.env': 10, 'vcf.cutoff': 5, 'vcf.res': 5 },
        'a dull buzz that brightens as it grows.'
      ),
      step(
        'env',
        'Give it time',
        'A long attack.',
        { 'env.attack': 9.2, 'env.decay': 6, 'env.sustain': 10, 'env.release': 6.5 },
        'something approaching, and then arriving all at once.'
      ),
    ],
    context: {
      'out.volume': 'It is part of the loop. Turn it down and the swarm goes dull.',
      'vcf.env': 'How easily it is excited.',
    },
    tweaks: [
      tweak('mix.ext', 'Ride EXT from 0 to 10', 'More and more of them.'),
      tweak('vcf.cutoff', 'Lower CUTOFF FREQ. to 3.5', 'The swarm is behind the wall.'),
    ],
  },
  {
    id: 'sh09-numbers-station',
    name: 'Short-Wave Night',
    ref: 'A whistle drifting through static as somebody turns a dial',
    artist: 'Radiophonic',
    tags: ['fx', 'noise', 'sine', 'radio'],
    level: 1,
    blurb: 'Noise and a pure tone, from one filter.',
    how: 'Put noise into a filter that is close to ringing and you get both at once: static, with a whistle in the middle of it. CUTOFF FREQ. tunes the whistle, so moving it by hand is turning the dial. A long portamento does the same from the keys.',
    bpm: 76,
    riff: beatRiff('C5*3~2.5 F#4*2~1.5 A4*3~2.9'),
    steps: [
      step(
        'osc',
        'Static',
        'Noise, not too much of it.',
        { 'vco.wave': 'noise', 'mix.vco': 5, 'mix.sub': 0 },
        'a quiet hiss.'
      ),
      step(
        'filter',
        'A carrier wave',
        'RESONANCE at the top, so the filter whistles through the hiss.',
        { 'vcf.res': 10, 'vcf.cutoff': 4.8, 'vcf.env': 0 },
        'a wavering whistle in static.'
      ),
      step(
        'glide',
        'Turn the dial',
        'A slow portamento, and soft edges.',
        {
          'glide.time': 4.2,
          'env.attack': 5.5,
          'env.decay': 6,
          'env.sustain': 9,
          'env.release': 7,
        },
        'the whistle sliding from station to station.'
      ),
    ],
    context: { 'mix.vco': 'The weather between you and the transmitter.' },
    tweaks: [
      tweak(
        'mix.vco',
        'Ride the VCO slider from 2 to 9',
        'The signal is lost in static, and found again.'
      ),
      tweak(
        'vcf.cutoff',
        'Move CUTOFF FREQ. slowly by hand from 4 to 6.5',
        'There is somebody else on this frequency.'
      ),
    ],
  },
  {
    id: 'sh09-steam-train',
    name: 'Steam Train Leaving',
    ref: 'Slow puffs that quicken as it pulls out of the station',
    artist: 'Railway sound effect',
    tags: ['fx', 'noise', 'rhythm', 'machine'],
    level: 1,
    blurb: 'Hold a key, raise one slider, and wave.',
    how: 'Each puff is a burst of noise with a soft front. The modulator strikes them, and RATE is the speed of the train. It is the plainest use of LFO trigger there is: one slider, from standing still to full speed. The decay is short enough that the puffs stay apart until the train is well away.',
    bpm: 90,
    riff: beatRiff('C4*8'),
    steps: [
      step(
        'osc',
        'Steam',
        'Noise.',
        { 'vco.wave': 'noise', 'mix.vco': 10, 'out.volume': 10, 'mix.sub': 0 },
        'a hiss.'
      ),
      step(
        'filter',
        'Out of a chimney',
        'A middling cutoff that each puff pushes open.',
        { 'vcf.cutoff': 5, 'vcf.res': 3, 'vcf.env': 3 },
        'a duller hiss.'
      ),
      step(
        'env',
        'Puff',
        'The trigger switch on LFO, about twice a second, with a soft attack.',
        {
          'env.mode': 'lfo',
          'lfo.rate': 4.8,
          'env.attack': 4.6,
          'env.decay': 5.8,
          'env.sustain': 0,
          'env.release': 5.8,
        },
        '“choof, choof, choof”.'
      ),
    ],
    context: { 'lfo.rate': 'The regulator. Open it gently.' },
    tweaks: [
      tweak('lfo.rate', 'Ride RATE from 3 to 8', 'It pulls out of the station.'),
      tweak('vcf.cutoff', 'Lower CUTOFF FREQ. to 3.8', 'It has gone into the tunnel.'),
    ],
  },
];
