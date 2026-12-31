/**
 * The SH-09's drums and struck things (`f-library-blueprint` t-522). A ringing filter with a trace of the oscillator to
 * start it is a drum's skin; noise is its wires; the one envelope has to do the pitch, the tone and the length at once.
 * Songs are in `songs.ts`, effects in `effects.ts`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { beatRiff } from '@/scripts/app/sounds/riff-songs';
import { rateFor, step, tweak } from '@/scripts/app/sounds/sh-09/kit';

export const PERCUSSION: SoundSpec[] = [
  {
    id: 'sh09-kick-round',
    name: 'Round Kick',
    ref: 'A deep, round machine kick: a pitch that falls quickly and then rings',
    artist: 'House',
    tags: ['perc', 'drums', 'house'],
    level: 1,
    blurb: 'A kick drum is a falling note. Here is the note, and here is the fall.',
    how: 'At the top of RESONANCE the filter rings on a sine at its own cutoff. The envelope pushes that cutoff up and lets it drop, so you hear a pitch falling. The same envelope fades the VCA. A fall of a tenth of a second sounds like a beater hitting a skin.',
    bpm: 122,
    riff: beatRiff('C2*1 C2*1 C2*1 C2*1 C2*1 C2*1 C2*1 C2*0.75 C2*0.25'),
    steps: [
      step(
        'filter',
        'Find the skin',
        'RESONANCE at the top, and the cutoff low. A trace of the oscillator gets the filter ringing.',
        {
          'vco.wave': 'square',
          'vco.range': '8',
          'mix.vco': 1,
          'mix.sub': 0,
          'vcf.res': 10,
          'vcf.cutoff': 4,
        },
        'a low hum.'
      ),
      step(
        'env',
        'Hit it',
        'No attack, no sustain, and a decay of under half a second.',
        {
          'env.attack': 0,
          'env.decay': 6.3,
          'env.sustain': 0,
          'env.release': 6.3,
          'out.volume': 10,
        },
        'a soft, low thud.'
      ),
      step(
        'filter',
        'Make it fall',
        'VCF ENV starts the pitch high and drops it on to the hum.',
        { 'vcf.env': 3.6 },
        'a kick drum.'
      ),
    ],
    context: { 'vcf.env': 'The beater. More is harder.', 'env.decay': 'The size of the drum.' },
    tweaks: [
      tweak('vcf.env', 'Lower VCF ENV to 1.5', 'A felt beater: all skin and no knock.'),
      tweak('env.decay', 'Raise D and R to 7.3', 'A long, booming drum that fills the bar.'),
    ],
  },
  {
    id: 'sh09-tom-family',
    name: 'Family of Toms',
    ref: 'Tuned toms from high to low, each one dropping as it rings',
    artist: 'New romantic',
    tags: ['perc', 'drums', '80s', 'toms'],
    level: 1,
    blurb: 'One drum, played on four keys, makes a whole kit.',
    how: 'The filter follows the keyboard, so a drum made from the filter can be tuned by playing a different key. Up the keys the drum gets smaller, and down them it gets larger. The pitch drop stays the same size on all of them, and that is what makes them sound like one family.',
    bpm: 108,
    riff: beatRiff(
      'C4*0.5 C4*0.25 C4*0.25 A3*0.5 A3*0.5 F3*0.5 F3*0.25 F3*0.25 C3*1 C4*0.25 C4*0.25 A3*0.25 A3*0.25 F3*0.25 F3*0.25 C3*0.5 F3*0.5 C3*0.5 C3*1'
    ),
    steps: [
      step(
        'filter',
        'Tune the skin',
        'RESONANCE at the top, with the cutoff at the key’s own pitch and a trace of the square to start it.',
        {
          'vco.wave': 'square',
          'vco.range': '8',
          'mix.vco': 1.5,
          'mix.sub': 0,
          'vcf.res': 10,
          'vcf.cutoff': 4.3,
        },
        'a clear tone on each key.'
      ),
      step(
        'env',
        'Strike it',
        'A decay of about half a second.',
        {
          'env.attack': 0,
          'env.decay': 6.6,
          'env.sustain': 0,
          'env.release': 6.6,
          'out.volume': 10,
        },
        'soft bells.'
      ),
      step(
        'filter',
        'Drop the pitch',
        'An octave or so of VCF ENV.',
        { 'vcf.env': 1.7 },
        'toms, from high to low.'
      ),
    ],
    context: { 'vcf.env': 'The drop. The same on every drum.' },
    tweaks: [
      tweak('vcf.env', 'Raise VCF ENV to 4', 'The toms turn into laser guns.'),
      tweak('env.decay', 'Lower D and R to 5.4', 'Tape on the skins.'),
    ],
  },
  {
    id: 'sh09-hat-and-shaker',
    name: 'Hat and Shaker',
    ref: 'Closed hi-hats from bright noise, with an open one where a key is held a little longer',
    artist: 'Electro-pop',
    tags: ['perc', 'noise', 'hats'],
    level: 1,
    blurb: 'Noise, cut short. Hold a key and the hat opens.',
    how: 'Noise takes the oscillator’s place when WAVEFORM is set to it, so the keys no longer choose a pitch. But the filter still follows them, and a higher key gives a brighter hat. The envelope is short. A held key lets it run to its end, while a tapped one is cut off by the release. That is the open and the closed.',
    bpm: 118,
    riff: beatRiff(
      'C5*0.25~0.06 C5*0.25~0.06 G5*0.25~0.24 C5*0.25~0.06 C5*0.25~0.06 C5*0.25~0.06 G5*0.5~0.45 C5*0.25~0.06 C5*0.25~0.06 G5*0.25~0.24 C5*0.25~0.06 C5*0.25~0.06 G5*0.25~0.24 C5*0.25~0.06 C5*0.25~0.24'
    ),
    steps: [
      step(
        'osc',
        'Choose noise',
        'WAVEFORM to NOISE.',
        { 'vco.wave': 'noise', 'mix.vco': 9, 'mix.sub': 0 },
        'a steady hiss.'
      ),
      step(
        'filter',
        'Tune the metal',
        'A high cutoff with resonance gives the hiss a colour. There is no high-pass on this synth to thin it further.',
        { 'vcf.cutoff': 8, 'vcf.res': 6, 'vcf.env': 0 },
        'a hiss with a pitch hidden in it.'
      ),
      step(
        'env',
        'Open and closed',
        'A short decay, and a release that is shorter still.',
        { 'env.attack': 0, 'env.decay': 5.6, 'env.sustain': 0, 'env.release': 3.2 },
        '“tk” from a tap and “tss” from a hold.'
      ),
    ],
    context: { 'env.release': 'The closed hat.', 'env.decay': 'The open one.' },
    tweaks: [
      tweak('vcf.cutoff', 'Ride CUTOFF FREQ. from 6.5 to 9.5', 'From a shaker to a cymbal.'),
      tweak('env.release', 'Raise R to 6', 'The player has taken a foot off the pedal.'),
    ],
  },
  {
    id: 'sh09-snare-by-hand',
    name: 'Snare without a Snare',
    ref: 'A crack of noise with a body in it, close enough to a snare drum to keep time',
    artist: 'Synth punk',
    tags: ['perc', 'noise', 'drums', 'snare'],
    level: 2,
    blurb: 'Noise is the wires. A sub-oscillator is the drum. Mix them.',
    how: 'NOISE replaces the VCO’s wave but the sub-oscillator carries on, still tuned to the key. So the mixer has a drum on one slider and its wires on the other. The envelope opens the filter wide for an instant and shuts it, so the wires stop before the drum does, as they do on a real one.',
    bpm: 126,
    riff: beatRiff('-*1 C4*1 -*1 C4*0.75 C4*0.25 -*1 C4*1 -*0.5 C4*0.25 C4*0.25 C4*0.5 C4*0.5'),
    steps: [
      step(
        'osc',
        'The wires',
        'WAVEFORM to NOISE, loud.',
        { 'vco.wave': 'noise', 'vco.range': '8', 'mix.vco': 10, 'out.volume': 9 },
        'a burst of hiss.'
      ),
      step(
        'mixer',
        'The drum',
        'The sub on the square, one octave down.',
        { 'sub.mode': 'sq1', 'mix.sub': 6 },
        'a buzz inside the hiss.'
      ),
      step(
        'filter',
        'Crack it',
        'A medium cutoff and a big envelope.',
        { 'vcf.cutoff': 5.4, 'vcf.res': 2, 'vcf.env': 5 },
        'bright at the start, and dull after.'
      ),
      step(
        'env',
        'Stop it',
        'A little over a quarter of a second.',
        { 'env.attack': 0, 'env.decay': 5.8, 'env.sustain': 0, 'env.release': 5.8 },
        'a snare, near enough.'
      ),
    ],
    context: { 'mix.sub': 'How much drum there is under the wires.' },
    tweaks: [
      tweak('mix.sub', 'Take SUB OSC to 0', 'All wires: it might be a hand clap in another room.'),
      tweak('env.decay', 'Lower D and R to 4.8', 'A rimshot’s length, and a snare’s colour.'),
    ],
  },
  {
    id: 'sh09-clap-machine',
    name: 'Clap from the Modulator',
    ref: 'Several bursts of noise so close together that they become one untidy hand clap',
    artist: 'Chicago house',
    tags: ['perc', 'noise', 'rhythm', 'clap', 'house'],
    level: 3,
    blurb: 'A clap is several hands, not quite together. The modulator supplies the hands.',
    how: 'One burst of noise is a snare. Three or four, a few hundredths of a second apart, are a crowd clapping. With the envelope on LFO and RATE at the top, the modulator strikes twenty-five times a second for as long as you hold the key, so even a short tap holds three or four bursts. Release is long, and it is the room.',
    bpm: 120,
    riff: beatRiff('-*1 C4*1~0.24 -*1 C4*1~0.24 -*1 C4*1~0.24 -*0.75 C4*0.25~0.12 C4*1~0.24'),
    steps: [
      step(
        'osc',
        'Skin',
        'Noise and nothing else.',
        { 'vco.wave': 'noise', 'mix.vco': 10, 'mix.sub': 0, 'out.volume': 10 },
        'a hiss.'
      ),
      step(
        'filter',
        'Palms',
        'A peak of resonance in the middle, where cupped hands ring.',
        { 'vcf.cutoff': 6.3, 'vcf.res': 6, 'vcf.env': 1.5 },
        'a hollow hiss.'
      ),
      step(
        'env',
        'Hands',
        'The trigger switch on LFO with RATE at the top. The decay is very short and the release is long.',
        {
          'env.mode': 'lfo',
          'lfo.rate': 10,
          'env.attack': 0,
          'env.decay': 3.6,
          'env.sustain': 0,
          'env.release': 5.6,
        },
        'a ragged “kr-r-rack”.'
      ),
    ],
    context: { 'lfo.rate': 'How close together the hands are.' },
    tweaks: [
      tweak('lfo.rate', 'Lower RATE to 8', 'You can count the people.'),
      tweak('env.release', 'Lower R to 4.4', 'The crowd breaks up into separate ticks.'),
    ],
  },
  {
    id: 'sh09-woodblock-talk',
    name: 'Talking Woodblocks',
    ref: 'Dry wooden knocks at three pitches, answering one another',
    artist: 'Afrobeat',
    tags: ['perc', 'wood', 'afrobeat'],
    level: 2,
    blurb: 'A short, ringing knock. Pick the keys and it speaks.',
    how: 'Wood rings at one frequency and stops at once. High RESONANCE gives the ring, and a decay under a tenth of a second gives the stop. Unlike the toms, this keeps the filter just short of ringing alone, and lets a square wave strike it. The knock has more grit as a result, and it stops dead.',
    bpm: 112,
    riff: beatRiff(
      'G4*0.5 G4*0.25 D4*0.5 G4*0.25 -*0.25 D4*0.25 G4*0.5 A#4*0.25 G4*0.25 -*0.25 D4*0.75 G4*0.5 G4*0.25 D4*0.5 G4*0.25 A#4*0.5 -*0.25 D4*0.25 D4*0.5 G4*1'
    ),
    steps: [
      step(
        'osc',
        'The stick',
        'The square, which has a strong, hollow tone.',
        { 'vco.wave': 'square', 'vco.range': '8', 'mix.vco': 7, 'mix.sub': 0 },
        'a plain beep.'
      ),
      step(
        'filter',
        'The wood',
        'Resonance just short of ringing by itself, an octave and a half up.',
        { 'vcf.cutoff': 5.7, 'vcf.res': 8.8, 'vcf.env': 0.8 },
        'a hollow ring on the beep.'
      ),
      step(
        'env',
        'Stop it dead',
        'A decay of under a tenth of a second.',
        {
          'env.attack': 0,
          'env.decay': 4.4,
          'env.sustain': 0,
          'env.release': 4.4,
          'out.volume': 9,
        },
        'a dry “tok”.'
      ),
    ],
    context: { 'env.decay': 'Longer than 5 and it is not wood any more.' },
    tweaks: [
      tweak('env.decay', 'Raise D and R to 6', 'Wood turns to glass.'),
      tweak(
        'vcf.cutoff',
        'Ride CUTOFF FREQ. from 4.8 to 7',
        'The block shrinks in the player’s hand.'
      ),
    ],
  },
  {
    id: 'sh09-tabla-bend',
    name: 'Drum Bent by the Palm',
    ref: 'A tuned hand drum whose note swoops up as the heel of the hand leans on the skin',
    artist: 'Indian classical fusion',
    tags: ['perc', 'inverted', 'drums', 'world'],
    level: 3,
    blurb: 'Most drums fall in pitch. This one rises, and only an upside-down envelope can do it.',
    how: 'The player of a low hand drum strikes it and then presses the skin, and the pitch climbs. With a ringing filter the cutoff is the pitch. An inverted envelope starts it low and lets it rise, just as the drum does. The VCA is on GATE, and the key is let go before the ring can become a whistle.',
    bpm: 96,
    riff: beatRiff(
      'D3*0.75~0.6 D3*0.25~0.15 A3*0.5~0.2 D3*1~0.8 A3*0.25~0.15 A3*0.25~0.15 D3*0.5~0.4 A3*0.5~0.2 D3*0.75~0.6 A3*0.25~0.15 A3*0.5~0.2 D3*0.5~0.4 D3*1~0.8 A3*0.5~0.2 A3*0.5~0.45'
    ),
    steps: [
      step(
        'filter',
        'A tuned skin',
        'RESONANCE at the top, a trace of the sub to start it, and the cutoff at the key’s pitch.',
        {
          'vco.wave': 'square',
          'vco.range': '8',
          'mix.vco': 1.5,
          'mix.sub': 0,
          'vcf.res': 10,
          'vcf.cutoff': 4.3,
        },
        'a clear, low tone.'
      ),
      step(
        'filter',
        'Press on it',
        'ENV inverted, a little under an octave: each note starts low and rises to its pitch.',
        { 'vcf.envMode': 'env_inv', 'vcf.env': 1.3 },
        'a tone that starts too low.'
      ),
      step(
        'env',
        'Lean slowly',
        'A decay of over a third of a second, with the VCA on GATE so the rise is not lost in a fade.',
        {
          'env.attack': 0,
          'env.decay': 6.2,
          'env.sustain': 0,
          'env.release': 4,
          'vca.mode': 'gate',
          'out.volume': 10,
        },
        'a “gwoop” on the long notes, and a tap on the short ones.'
      ),
    ],
    context: { 'env.decay': 'How slowly the palm leans.', 'vcf.env': 'How far the skin gives.' },
    tweaks: [
      tweak(
        'vcf.envMode',
        'Set the switch to ENV',
        'It falls and does not rise, and becomes an ordinary tom.'
      ),
      tweak('vcf.env', 'Ride VCF ENV from 0.5 to 2.5', 'The palm presses harder with every bar.'),
    ],
  },
  {
    id: 'sh09-zap-drum',
    name: 'Zap Drum',
    ref: 'A disco drum that falls from the ceiling to the floor on every hit',
    artist: 'Disco',
    tags: ['perc', 'disco', 'zap', '70s'],
    level: 1,
    blurb: 'One drum, five octaves. It falls through all of them.',
    how: 'This is the round kick with one slider turned right up. VCF ENV starts the ringing filter far above the note, and the decay is slow enough that you hear every inch of the fall. If a drum’s pitch drops slowly enough, it stops being a drum and becomes a sound effect.',
    bpm: 124,
    riff: beatRiff('-*3 C3*1 -*1.5 C3*0.5 -*1 C3*0.5 G3*0.5'),
    steps: [
      step(
        'filter',
        'A ringing filter',
        'A trace of the sawtooth to start it, and RESONANCE at the top.',
        {
          'vco.wave': 'saw',
          'vco.range': '8',
          'mix.vco': 1,
          'mix.sub': 0,
          'vcf.res': 10,
          'vcf.cutoff': 4,
        },
        'a low hum.'
      ),
      step(
        'filter',
        'Lift it to the ceiling',
        'VCF ENV most of the way up.',
        { 'vcf.env': 7 },
        'a shriek that stays put, for now.'
      ),
      step(
        'env',
        'Drop it',
        'A slow decay.',
        { 'env.attack': 0, 'env.decay': 7, 'env.sustain': 0, 'env.release': 7, 'out.volume': 9 },
        '“peeeoow”.'
      ),
    ],
    context: { 'env.decay': 'The length of the fall.' },
    tweaks: [
      tweak('env.decay', 'Ride D and R from 5 to 8', 'Peck, zap, bomb.'),
      tweak('vcf.env', 'Lower VCF ENV to 3', 'It comes back to being a drum.'),
    ],
  },
  {
    id: 'sh09-machine-loom',
    name: 'Loom',
    ref: 'A clattering, uneven mechanism that keeps perfect time and never sounds the same',
    artist: 'Industrial',
    tags: ['perc', 'sample-hold', 'noise', 'industrial', 'rhythm'],
    level: 3,
    blurb: 'Noise, chance and a clock. Hold a key and the factory opens.',
    how: 'The modulator is on Random (S/H) and does two jobs. It picks a brightness for the noise, and it strikes the envelope, both on the same tick. So every hit has its own colour and the time never wavers. A filter this resonant gives each colour a pitch, and the ear hears levers, belts and shuttles.',
    bpm: 116,
    riff: beatRiff('C4*4 C4*2 G3*2'),
    steps: [
      step(
        'osc',
        'Raw material',
        'Noise, with the sub’s pulse for the weight of the floor.',
        {
          'vco.wave': 'noise',
          'vco.range': '8',
          'mix.vco': 9,
          'out.volume': 10,
          'sub.mode': 'pulse2',
          'mix.sub': 4,
        },
        'a hiss with a rumble in it.'
      ),
      step(
        'env',
        'Start the engine',
        'The trigger switch on LFO at sixteenths, with a tight decay.',
        {
          'env.mode': 'lfo',
          'env.attack': 0,
          'env.decay': 4.7,
          'env.sustain': 0,
          'env.release': 4.7,
          'lfo.rate': rateFor(116, 0.25),
        },
        'an even chatter.'
      ),
      step(
        'lfo',
        'Make every part different',
        'Random (S/H), well up on the filter, with high resonance.',
        { 'lfo.mode': 'sh', 'vcf.mod': 6, 'vcf.cutoff': 5.4, 'vcf.res': 7.5, 'vcf.env': 1.5 },
        'clanks, ticks and thuds, in time.'
      ),
    ],
    context: { 'vcf.mod': 'How many different parts the machine has.' },
    tweaks: [
      tweak(
        'vcf.cutoff',
        'Ride CUTOFF FREQ. from 4 to 7',
        'You walk through the building towards the machine.'
      ),
      tweak('lfo.rate', `Lower RATE to ${rateFor(116, 0.5)}`, 'A bigger, slower machine.'),
    ],
  },
  {
    id: 'sh09-scrape-guiro',
    name: 'Scraper',
    ref: 'A notched gourd drawn slowly and then quickly with a stick',
    artist: 'Cumbia',
    tags: ['perc', 'rhythm', 'noise', 'latin'],
    level: 2,
    blurb: 'A long scrape and two short ones. The notches come from the modulator.',
    how: 'A scraper is a row of clicks, and the speed of the stick is the speed of the clicks. With the envelope on LFO each cycle is one notch. Hold a key for the long stroke and tap for the short ones. RATE is near the top, just slow enough that you still hear teeth.',
    bpm: 98,
    riff: beatRiff(
      'C5*1~0.8 C5*0.5~0.2 C5*0.5~0.2 C5*1~0.8 C5*0.5~0.2 C5*0.5~0.2 C5*1~0.8 C5*0.5~0.2 C5*0.5~0.2 C5*0.75~0.6 C5*0.25~0.15 C5*0.5~0.2 C5*0.5~0.45'
    ),
    steps: [
      step(
        'osc',
        'Dry noise',
        'WAVEFORM to NOISE.',
        { 'vco.wave': 'noise', 'mix.vco': 10, 'out.volume': 10, 'mix.sub': 0 },
        'a hiss.'
      ),
      step(
        'filter',
        'A hollow gourd',
        'A narrow peak, high up.',
        { 'vcf.cutoff': 6.2, 'vcf.res': 8, 'vcf.env': 0 },
        'a hiss blown through a tube.'
      ),
      step(
        'env',
        'Cut the notches',
        'LFO trigger, very fast, and a decay to match.',
        {
          'env.mode': 'lfo',
          'lfo.rate': 9.4,
          'env.attack': 0,
          'env.decay': 3.4,
          'env.sustain': 0,
          'env.release': 3.4,
        },
        'a rasping “rrrrip, tk, tk”.'
      ),
    ],
    context: { 'lfo.rate': 'The speed of the stick.' },
    tweaks: [
      tweak(
        'lfo.rate',
        'Ride RATE from 8 to 10 during the long stroke',
        'The stick speeds up along the gourd.'
      ),
      tweak('vcf.cutoff', 'Lower CUTOFF FREQ. to 5', 'A larger gourd.'),
    ],
  },
  {
    id: 'sh09-cowbell-honk',
    name: 'Honking Cowbell',
    ref: 'A square, nasal clank for the front of a dance groove',
    artist: 'Freestyle',
    tags: ['perc', 'cowbell', '80s'],
    level: 1,
    blurb: 'It is a very short note played by a very rude pulse wave.',
    how: 'A real electronic cowbell needs two oscillators at an awkward interval. There is one here, but the filter can supply the second tone: its resonant peak sits between the harmonics and rings along with them. A pulse set by hand gives the nasal edge. The envelope is short, but not so short that you lose the note.',
    bpm: 116,
    riff: beatRiff(
      'G4*0.5 G4*0.5 G4*0.25 G4*0.5 G4*0.25 -*0.5 G4*0.5 G4*0.5 G4*0.5 G4*0.5 -*0.25 G4*0.5 G4*0.25 G4*0.5 G4*0.5 G4*0.5 G4*1'
    ),
    steps: [
      step(
        'osc',
        'A rude wave',
        'A narrow pulse, set by hand, up an octave.',
        {
          'vco.wave': 'pwm',
          'vco.pwmMode': 'manual',
          'vco.pw': 5.5,
          'vco.range': '4',
          'mix.vco': 9,
          'mix.sub': 0,
        },
        'a nasal beep.'
      ),
      step(
        'filter',
        'A second tone',
        'Strong resonance, set between two harmonics.',
        { 'vcf.cutoff': 6.35, 'vcf.res': 8.5, 'vcf.env': 0 },
        'a clank inside the beep.'
      ),
      step(
        'env',
        'Clip it',
        'A decay of under a fifth of a second.',
        { 'env.attack': 0, 'env.decay': 5.2, 'env.sustain': 0, 'env.release': 5.2 },
        'a cowbell with opinions.'
      ),
    ],
    context: {
      'vcf.cutoff': 'The second tone. Move it until it sounds wrong, and leave it there.',
    },
    tweaks: [
      tweak('vcf.cutoff', 'Ride CUTOFF FREQ. from 5.8 to 7', 'It passes through several cows.'),
      tweak('vcf.res', 'Lower RESONANCE to 3', 'The clank goes and you are left with a beep.'),
    ],
  },
];
