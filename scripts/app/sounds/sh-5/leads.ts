/**
 * The SH-5's leads (`f-library-blueprint` t-523): sync torn by an envelope or a hand, voices made of two filters, a
 * ring modulator that arrives late, and a second string that bends into tune. Songs are in `songs.ts`, effects in
 * `effects.ts`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { beatRiff } from '@/scripts/app/sounds/riff-songs';
import { lfoFor, sampleFor, step, tweak } from '@/scripts/app/sounds/sh-5/kit';

export const LEADS: SoundSpec[] = [
  {
    id: 'sh5-tear-along-the-line',
    name: 'Tear along the Line',
    ref: 'A ripping sync lead: a synced sawtooth whose pitch the envelope drags down through its harmonics',
    artist: 'Power pop',
    tags: ['lead', 'sync', '80s'],
    level: 2,
    blurb: 'It sounds like tearing metal, and it never leaves the tune.',
    how: 'SYNC on STRONG makes VCO-2 start its wave again each time VCO-1 does, so the two share a pitch whatever VCO-2’s own knobs say. The ADSR then throws VCO-2 nearly two octaves up and lets it slide back over half a second. You never hear that slide as a pitch. You hear it as harmonics lighting up and going out. Only VCO-2 is in the mixer.',
    bpm: 126,
    riff: beatRiff(
      'E4*1.5 D4*0.5 E4*1 G4*1 A4*1.5 G4*0.5 E4*2 D4*1.5 E4*0.5 G4*1 E4*1 D4*0.5 C4*0.5 B3*3'
    ),
    steps: [
      step(
        'osc',
        'Tie the two together',
        'SYNC on STRONG, and only VCO-2 in the mixer.',
        {
          'vco1.range': '8',
          'vco2.wave': 'saw',
          'vco2.range': '8',
          'vco2.pitch': 2,
          'vco.sync': 'strong',
          'mixer.vco1': 0,
          'mixer.vco2': 9,
          'mixer.vco2_dest': 'vcf',
        },
        'a hard, bright note.'
      ),
      step(
        'env',
        'Give VCO-2 to the envelope',
        'MOD on ADSR and well up, with a decay of half a second.',
        {
          'vco2.mod_src': 'adsr',
          'vco2.mod': 9,
          'adsr.attack': 0,
          'adsr.decay': 4.4,
          'adsr.sustain': 1,
          'adsr.release': 3,
        },
        'every note ripping open.'
      ),
      step(
        'amp',
        'Let the note stand',
        'The VCA on the AR, so the loudness does not fall with the rip, and a VCF just closed enough to spare your teeth.',
        {
          'vca.env': 'ar',
          'vca.hold': 0,
          'ar.attack': 0,
          'ar.release': 2.4,
          'vcf.cutoff': 7.6,
          'vcf.res': 1,
          'vcf.sens': 0,
        },
        'a rip that settles into a solid, buzzing tone.'
      ),
    ],
    context: { 'vco2.mod': 'How far up the harmonics each note begins.' },
    tweaks: [
      tweak('adsr.decay', 'Ride DECAY from 3 to 6', 'From a zip to a long, slow tear.'),
      tweak('vco2.mod', 'Lower MOD (VCO-2) to 5', 'Only a growl at the front of the note.'),
    ],
  },
  {
    id: 'sh5-sync-by-hand',
    name: 'Tuning Knob, Locked',
    ref: 'A synced lead whose tone is swept by a hand on VCO-2’s PITCH knob, with no envelope to help',
    artist: 'Hard rock',
    tags: ['lead', 'sync', 'hands-on'],
    level: 2,
    blurb: 'One hand plays. The other turns a tuning knob, and nothing goes out of tune.',
    how: 'PITCH on VCO-2 should put it out of tune. With SYNC on STRONG it cannot: VCO-1 keeps calling it back, and what changes is the shape of the wave. So a tuning knob becomes a tone control with a grip and a snarl no filter has. VCO-2 is at 4′, so the sweep runs through a brighter stretch, from five semitones up to nineteen.',
    bpm: 134,
    riff: beatRiff('A3*0.5 A3*0.5 C4*0.5 A3*0.5 E4*1 D4*1 A3*0.5 A3*0.5 C4*0.5 D4*0.5 E4*2'),
    steps: [
      step(
        'osc',
        'A tuning knob that cannot detune',
        'VCO-2’s sawtooth at 4′, SYNC on STRONG, and VCO-1 heard a little beneath it.',
        {
          'vco1.wave': 'square',
          'vco1.range': '8',
          'mixer.vco1': 5,
          'vco2.wave': 'saw',
          'vco2.range': '4',
          'vco2.pitch': -3,
          'vco2.mod': 0,
          'vco.sync': 'strong',
          'mixer.vco2': 9,
        },
        'a snarling lead. PITCH (VCO-2) stays near −3 here: your hand, or the lane, does the rest.'
      ),
      step(
        'filter',
        'Some meat on it',
        'The VCF nearly open with a little RESONANCE.',
        { 'vcf.cutoff': 7.4, 'vcf.res': 2.5, 'vcf.sens': 1 },
        'an edge you can lean on.'
      ),
      step(
        'env',
        'Plug it straight in',
        'On at once, and off quickly.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 5,
          'adsr.sustain': 8,
          'adsr.release': 2.2,
        },
        'a lead that is ready to be turned.'
      ),
    ],
    context: { 'vco2.pitch': 'The tone, and not the tuning, for as long as SYNC is on STRONG.' },
    tweaks: [
      tweak(
        'vco2.pitch',
        'Ride PITCH (VCO-2) from −7 to 7 while a note is held',
        'One harmonic after another steps forward.'
      ),
      tweak(
        'vco.sync',
        'Set SYNC to OFF and try that again',
        'Now it is only a badly tuned oscillator.'
      ),
    ],
  },
  {
    id: 'sh5-slow-tear',
    name: 'Slow Tear',
    ref: 'A synced note that opens over most of a second, harmonics climbing one by one',
    artist: 'Symphonic rock',
    tags: ['lead', 'sync', 'swell'],
    level: 2,
    blurb: 'It starts as a clean note and slowly loses its temper.',
    how: 'A sync sweep is usually a rip downwards, because an envelope falls quickly. This one goes up, and takes its time. The ADSR has an attack of about three quarters of a second and holds at the top, so VCO-2 climbs away from VCO-1 and the harmonics arrive in order. The AR has already opened the VCA, so you hear the whole climb and not only the end.',
    bpm: 76,
    riff: beatRiff('D4*3 F4*1 E4*3 C4*1 D4*2 A4*2 G4*4'),
    steps: [
      step(
        'osc',
        'Begin in unison',
        'Both VCOs at 8′ with SYNC on STRONG, VCO-2 alone in the mixer.',
        {
          'vco1.range': '8',
          'vco2.wave': 'saw',
          'vco2.range': '8',
          'vco2.pitch': 0,
          'vco.sync': 'strong',
          'mixer.vco1': 0,
          'mixer.vco2': 9,
        },
        'a plain sawtooth.'
      ),
      step(
        'env',
        'Climb slowly',
        'VCO-2’s MOD on ADSR, with a long ATTACK and SUSTAIN near the top.',
        {
          'vco2.mod_src': 'adsr',
          'vco2.mod': 8,
          'adsr.attack': 6.1,
          'adsr.decay': 5,
          'adsr.sustain': 8,
          'adsr.release': 4,
          'vca.env': 'ar',
          'vca.hold': 0,
          'ar.attack': 1.5,
          'ar.release': 4,
        },
        'the note baring its teeth as you hold it.'
      ),
      step(
        'filter',
        'File them down',
        'The VCF part closed and still.',
        { 'vcf.cutoff': 7, 'vcf.res': 2, 'vcf.sens': 0 },
        'a climb with less glare.'
      ),
    ],
    context: { 'adsr.attack': 'How long the note keeps its temper.' },
    tweaks: [
      tweak('adsr.attack', 'Ride ATTACK (ADSR) from 5 to 7.5', 'Quick to anger, then very slow.'),
      tweak('vco2.mod', 'Raise MOD (VCO-2) to 10', 'It climbs two whole octaves before it stops.'),
    ],
  },
  {
    id: 'sh5-sirens-in-the-wire',
    name: 'Sirens in the Wire',
    ref: 'A steady note whose harmonics wail up and down, a siren that keeps its pitch',
    artist: 'Industrial rock',
    tags: ['lead', 'sync', 'lfo'],
    level: 2,
    blurb: 'All the wailing of a siren, on a note that does not move an inch.',
    how: 'LFO-2’s sine swings VCO-2’s pitch by an octave either way. Without sync that is an air raid. With SYNC on STRONG the note stays put and the wail goes into its harmonics instead. The LFO starts again with every key, so each note begins its wail at the same place, and DELAY TIME gives it a moment of calm first.',
    bpm: 98,
    riff: beatRiff('C4*2 D#4*1 F4*1 G4*3 F4*1 D#4*2 C4*1 A#3*1 C4*4'),
    steps: [
      step(
        'osc',
        'Sync them, high',
        'VCO-2 at 4′, SYNC on STRONG, VCO-1 silent.',
        {
          'vco1.range': '8',
          'vco2.wave': 'saw',
          'vco2.range': '4',
          'vco2.pitch': 2,
          'vco.sync': 'strong',
          'mixer.vco1': 0,
          'mixer.vco2': 9,
        },
        'a wiry, nasal tone.'
      ),
      step(
        'lfo',
        'Wail',
        'VCO-2’s MOD on LFO-2’s sine, wide, twice a second, and slow to arrive.',
        {
          'vco2.mod_src': 'sine',
          'vco2.mod': 7,
          'lfo2.rate': 4.1,
          'lfo2.delay': 2.4,
        },
        'the tone swooping while the note stands still.'
      ),
      step(
        'env',
        'Give it room',
        'A soft edge at each end, and a VCF that trims the top.',
        {
          'vcf.cutoff': 7.2,
          'vcf.res': 3,
          'vcf.sens': 0,
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 1.5,
          'adsr.decay': 5,
          'adsr.sustain': 9,
          'adsr.release': 4,
        },
        'a lead with an alarm trapped inside it.'
      ),
    ],
    context: { 'lfo2.delay': 'The calm before it.' },
    tweaks: [
      tweak('vco2.mod', 'Ride MOD (VCO-2) from 3 to 9', 'From unease to emergency.'),
      tweak('lfo2.rate', 'Raise RATE (LFO-2) to 6.5', 'The wail tightens into a warble.'),
    ],
  },
  {
    id: 'sh5-two-faces',
    name: 'Two Faces',
    ref: 'One note that swaps between a bright tone and a dark one in time, by jumping a synced oscillator',
    artist: 'Electroclash',
    tags: ['lead', 'sync', 'rhythmic'],
    level: 3,
    blurb: 'It says the same thing twice, once with a smile.',
    how: 'LFO-2’s square jumps VCO-2 a fifth up and then a fifth down, twice in every beat. SYNC on STRONG hides the jump in pitch, so all you hear is the note changing its face: above VCO-1 it snarls, below it goes hollow. The key starts the LFO again with the square high, so every note begins with the snarl.',
    bpm: 120,
    riff: beatRiff(
      'F3*1 G#3*1 C4*1.5 A#3*0.5 G#3*1 A#3*1 F3*2 D#3*1 F3*1 G#3*1.5 F3*0.5 C3*1 D#3*1 F3*2'
    ),
    steps: [
      step(
        'osc',
        'Tie them',
        'SYNC on STRONG, VCO-2’s sawtooth a little sharp, and VCO-1’s triangle beneath for body.',
        {
          'vco1.wave': 'tri',
          'vco1.range': '8',
          'mixer.vco1': 6,
          'vco2.wave': 'saw',
          'vco2.range': '8',
          'vco2.pitch': 2,
          'vco.sync': 'strong',
          'mixer.vco2': 9,
        },
        'a buzzing lead.'
      ),
      step(
        'lfo',
        'Swap',
        'VCO-2’s MOD on LFO-2’s square, a fifth each way, at eighth notes.',
        {
          'vco2.mod_src': 'square',
          'vco2.mod': 5.4,
          'lfo2.rate': lfoFor(120, 0.5),
        },
        'snarl, hollow, snarl, hollow.'
      ),
      step(
        'env',
        'Stand still',
        'A plain gate, and an open VCF.',
        {
          'vcf.cutoff': 6.8,
          'vcf.res': 2,
          'vcf.sens': 0,
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 4,
          'adsr.sustain': 9,
          'adsr.release': 1.6,
        },
        'a rhythm made only of tone.'
      ),
    ],
    context: { 'vco2.mod': 'How different the two faces are.' },
    tweaks: [
      tweak(
        'lfo2.rate',
        `Raise RATE (LFO-2) to ${lfoFor(120, 0.25)}`,
        'Sixteenths: it starts to stammer.'
      ),
      tweak(
        'vco2.pitch',
        'Ride PITCH (VCO-2) from −2 to 6',
        'Both faces change, and never to the same thing.'
      ),
    ],
  },
  {
    id: 'sh5-choirboy',
    name: 'Choirboy',
    ref: 'One high voice singing “ah” in a stone room, two filters making the vowel',
    artist: 'Sacred choral music',
    tags: ['lead', 'formant', 'vocal'],
    level: 2,
    blurb: 'Two bumps in the tone and a late vibrato, and somebody is standing there.',
    how: 'The ear hears a mouth when two resonances stand side by side in the right places. For “ah” they are close together, near 800 Hz and 1,300 Hz. The VCF on BPF makes the first and the band-pass filter the second, both fed by one sawtooth. Neither follows the keys, as a head does not change size when the note does. LFO-2’s sine arrives after a second, as a trained voice’s vibrato does.',
    bpm: 66,
    riff: beatRiff('A4*2 C5*1 B4*0.5 A4*0.5 G4*2 A4*1 E4*1 F4*2 G4*1 A4*1 E4*4'),
    steps: [
      step(
        'mixer',
        'Breath in the pipes',
        'VCO-1’s sawtooth at 8′ into VCF + BPF.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'mixer.vco1': 6.8,
          'mixer.vco1_dest': 'vcf_bpf',
          'mixer.vco2': 0,
        },
        'a bare buzz.'
      ),
      step(
        'filter',
        'Say “ah”',
        'The VCF on BPF for the first bump, the band-pass for the second.',
        {
          'vcf.mode': 'bpf',
          'vcf.cutoff': 5.35,
          'vcf.res': 4.5,
          'vcf.kybd': 0,
          'vcf.sens': 0,
          'bpf.freq': 5.6,
          'bpf.res': 7.5,
          'bpf.level': 5,
        },
        'a mouth, open.'
      ),
      step(
        'env',
        'Take a breath first',
        'A soft attack and a soft end.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 3.6,
          'adsr.decay': 5,
          'adsr.sustain': 9,
          'adsr.release': 3.6,
        },
        'a voice that begins and ends gently.'
      ),
      step(
        'lfo',
        'Vibrato, when it is ready',
        'LFO-2’s sine on VCO-1, about five times a second, delayed.',
        {
          'vco1.mod_src': 'sine',
          'vco1.mod': 1.3,
          'lfo2.rate': 5.7,
          'lfo2.delay': 3.6,
          'ctrl.porta_mode': 'variable',
          'ctrl.porta_time': 0.8,
        },
        'long notes that come alive halfway.'
      ),
    ],
    context: {
      'bpf.freq': 'The second resonance. It says which vowel it is.',
      'vcf.kybd': 'At 0, because a singer’s head stays the same size.',
    },
    tweaks: [
      tweak('bpf.freq', 'Raise FREQUENCY to 6.6', '“Ah” turns to “eh”.'),
      tweak(
        'bpf.level',
        'Ride LEVEL (BPF) from 0 to 7',
        'The voice walks out from inside the oboe.'
      ),
    ],
  },
  {
    id: 'sh5-ah-to-ee',
    name: 'Ah to Ee by Hand',
    ref: 'A voice that changes vowel as it sings, one hand on each filter',
    artist: 'Vocoder pop',
    tags: ['lead', 'formant', 'hands-on'],
    level: 3,
    blurb: 'Two knobs, turned opposite ways, and it is talking to you.',
    how: 'Going from “ah” to “ee” the first resonance falls and the second one climbs, so the two filters have to move apart. No modulation on the panel can do that, as the band-pass has no modulation input. Two hands can. Turn CUTOFF FREQ. down while FREQUENCY goes up, and stop where the word is.',
    bpm: 88,
    riff: beatRiff('G3*2 A#3*1 C4*1 D4*3 C4*1 A#3*2 G3*1 F3*1 G3*4'),
    steps: [
      step(
        'mixer',
        'Something to say it with',
        'Two sawtooths at 8′, slightly apart, both into VCF + BPF.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'mixer.vco1': 5.5,
          'mixer.vco1_dest': 'vcf_bpf',
          'vco2.wave': 'saw',
          'vco2.range': '8',
          'vco2.pitch': 0.07,
          'mixer.vco2': 5.5,
          'mixer.vco2_dest': 'vcf_bpf',
        },
        'a double buzz.'
      ),
      step(
        'filter',
        'Start at “ah”',
        'The VCF on BPF near 750 Hz, the band-pass near 1,150 Hz, both narrow. These are the two to ride.',
        {
          'vcf.mode': 'bpf',
          'vcf.cutoff': 5.2,
          'vcf.res': 5,
          'vcf.kybd': 0,
          'vcf.sens': 0,
          'bpf.freq': 5.3,
          'bpf.res': 8,
          'bpf.level': 6,
        },
        '“aaah”.'
      ),
      step(
        'env',
        'Hold it',
        'A soft start and a full sustain, so the vowel has time to change.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 2.8,
          'adsr.decay': 5,
          'adsr.sustain': 10,
          'adsr.release': 3.4,
        },
        'a voice waiting for its next word.'
      ),
    ],
    context: {
      'vcf.cutoff': 'The jaw. Down for “ee”.',
      'bpf.freq': 'The tongue. Up for “ee”.',
    },
    tweaks: [
      tweak('vcf.cutoff', 'Lower CUTOFF FREQ. to 3.9 as the other goes up', 'The jaw closes.'),
      tweak(
        'bpf.freq',
        'Raise FREQUENCY to 6.9 as the first goes down',
        '“Aaaaeeee”. Move only one of them and it is a vowel nobody uses.'
      ),
    ],
  },
  {
    id: 'sh5-nose-and-throat',
    name: 'Nose and Throat',
    ref: 'A bright lead with one fixed honk in it, the band-pass beside an open low-pass',
    artist: 'Synth-funk',
    tags: ['lead', 'formant', 'funk'],
    level: 1,
    blurb: 'A plain lead, with a nose added.',
    how: 'The VCF is a normal low-pass, and by itself this is a normal lead. Then the band-pass filter comes in beside it and adds a narrow honk near 1.5 kHz. It does not replace anything: the two are heard together. As the notes move, different harmonics pass through that one spot, and each comes out with a slightly different face.',
    bpm: 106,
    riff: beatRiff(
      'A3*0.5 C4*0.5 D4*0.5 E4*0.5 -*0.5 D4*0.5 C4*0.5 A3*0.5 G3*0.75 A3*0.25 C4*0.5 D4*0.5 A3*2'
    ),
    steps: [
      step(
        'mixer',
        'Both ways at once',
        'VCO-1’s sawtooth at 8′ with its switch on VCF + BPF.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'mixer.vco1': 9,
          'mixer.vco1_dest': 'vcf_bpf',
          'mixer.vco2': 0,
        },
        'a sawtooth.'
      ),
      step(
        'filter',
        'The throat',
        'The VCF part closed, with a small push from the ADSR.',
        { 'vcf.mode': 'lpf', 'vcf.cutoff': 4.8, 'vcf.res': 2, 'vcf.sens': 2.5 },
        'a round, ordinary lead.'
      ),
      step(
        'filter',
        'The nose',
        'The band-pass near 1.5 kHz, narrow, and LEVEL up until it honks.',
        { 'bpf.freq': 5.9, 'bpf.res': 8, 'bpf.level': 6 },
        'the same lead with an attitude.'
      ),
      step(
        'env',
        'Keep it moving',
        'A quick fall to a good sustain.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 4.4,
          'adsr.sustain': 6,
          'adsr.release': 2.4,
        },
        'a line that struts.'
      ),
    ],
    context: { 'bpf.level': 'How much nose.' },
    tweaks: [
      tweak('bpf.freq', 'Ride FREQUENCY from 4.5 to 7.5', 'The honk slides from duck to mosquito.'),
      tweak('bpf.level', 'Lower LEVEL (BPF) to 0', 'Back to a lead with no character reference.'),
    ],
  },
  {
    id: 'sh5-flutter-tongue',
    name: 'Flutter Tongue',
    ref: 'A clean, blown lead whose long notes break into a fast flutter by themselves',
    artist: 'Jazz-rock',
    tags: ['lead', 'ring-mod', 'delayed'],
    level: 2,
    blurb: 'Play short and it is polite. Lean on a note and it growls.',
    how: 'DELAY TIME holds back LFO-2’s sine wherever the sine is used, and that includes the ring modulator. So VCO-1 times the delayed sine is silent when a note starts, and grows over the next second. The ring gives you the note split in two, 15 Hz above and 15 Hz below. Mixed with the note itself, that is a flutter, like a flautist rolling an “r”.',
    bpm: 94,
    riff: beatRiff(
      'E4*0.5 G4*0.5 A4*2.5 G4*0.5 E4*0.5 D4*0.5 E4*3 D4*0.5 E4*0.5 G4*2 A4*1 B4*0.5 A4*3.5'
    ),
    steps: [
      step(
        'osc',
        'A clean horn',
        'VCO-1’s pulse, a little narrow, through a half-closed VCF.',
        {
          'vco1.wave': 'pulse',
          'vco1.range': '8',
          'vco1.pw_src': 'manual',
          'vco1.pw': 3.5,
          'mixer.vco1': 8,
          'mixer.vco1_dest': 'vcf',
          'mixer.vco2': 0,
          'vcf.cutoff': 5.6,
          'vcf.res': 1.5,
          'vcf.kybd': 4,
          'vcf.sens': 2,
        },
        'a smooth, reedy lead.'
      ),
      step(
        'mixer',
        'The “r”, later',
        'X on VCO-1, Y on the shape, LFO-2’s sine at 15 a second, DELAY TIME up, and RING MOD in beside the note.',
        {
          'ring.x': 'vco1',
          'ring.y': 'shape',
          'ring.shape': 'sine',
          'lfo2.rate': 9.1,
          'lfo2.delay': 3.4,
          'mixer.ring': 8.5,
          'mixer.ring_dest': 'vcf',
        },
        'long notes that start to roll.'
      ),
      step(
        'env',
        'Blow',
        'A soft, quick attack.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 2.2,
          'adsr.decay': 5,
          'adsr.sustain': 8,
          'adsr.release': 2.8,
        },
        'a player with something to say.'
      ),
    ],
    context: { 'lfo2.delay': 'It holds back the sine, and here the sine is the flutter.' },
    tweaks: [
      tweak('mixer.ring', 'Ride RING MOD from 4 to 10', 'More roll in the “r”.'),
      tweak(
        'lfo2.delay',
        'Drop DELAY TIME to 0',
        'It growls from the first instant and wears out its welcome.'
      ),
    ],
  },
  {
    id: 'sh5-three-notes-two-strings',
    name: 'Three Notes from Two Strings',
    ref: 'A thick lead of a note, a fifth, and an octave below that neither oscillator plays',
    artist: 'Stoner rock',
    tags: ['lead', 'ring-mod', 'fifth'],
    level: 2,
    blurb: 'Two oscillators and a multiplier make a power trio.',
    how: 'VCO-1 plays the key and VCO-2 a fifth above it, locked by SYNC on WEAK. Multiply them and the ring modulator adds the difference, an octave below VCO-1. A distorted guitar does the same to a power chord, and that is why it sounds bigger than its strings. Here the third note has a slider of its own.',
    bpm: 82,
    riff: beatRiff('E3*1.5 E3*0.5 G3*1 A3*1 A#3*1 A3*0.5 G3*0.5 E3*2'),
    steps: [
      step(
        'osc',
        'Two strings',
        'Sawtooths, VCO-2 at 4′ with PITCH nearly five semitones down, which is a fifth above VCO-1, and SYNC on WEAK.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'saw',
          'vco2.range': '4',
          'vco2.pitch': -4.95,
          'vco2.kybd': 'on',
          'vco.sync': 'weak',
          'mixer.vco1': 8,
          'mixer.vco2': 7.5,
        },
        'a steady power chord.'
      ),
      step(
        'mixer',
        'The third note',
        'X on VCO-1, Y on VCO-2, and RING MOD up.',
        { 'ring.x': 'vco1', 'ring.y': 'vco2', 'mixer.ring': 9.5, 'mixer.ring_dest': 'vcf' },
        'a floor opening under the chord.'
      ),
      step(
        'filter',
        'An old amplifier',
        'The VCF part closed, with some RESONANCE and a slow fall.',
        {
          'vcf.cutoff': 5.2,
          'vcf.res': 3,
          'vcf.sens': 2,
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0.3,
          'adsr.decay': 7,
          'adsr.sustain': 5,
          'adsr.release': 3,
        },
        'three notes, one finger.'
      ),
    ],
    context: { 'mixer.ring': 'The bass player.' },
    tweaks: [
      tweak('mixer.ring', 'Ride RING MOD from 0 to 10', 'The bass player arrives.'),
      tweak(
        'vco2.pitch',
        'Set PITCH (VCO-2) to −6',
        'A diminished fifth, and the third note goes somewhere horrible.'
      ),
    ],
  },
  {
    id: 'sh5-crossed-swords',
    name: 'Crossed Swords',
    ref: 'A clashing, metallic lead that is still in tune, ring modulation of an oscillator torn by sync',
    artist: 'Progressive rock',
    tags: ['lead', 'ring-mod', 'sync'],
    level: 3,
    blurb: 'Every note is two blades meeting, and they always ring in key.',
    how: 'A ring modulator makes notes that are in no scale, unless both its inputs repeat at the same rate. SYNC on STRONG makes sure of that: VCO-2 is torn by the ADSR, but it still starts again with VCO-1, and so their product does too. You get all the clash and keep the tune. The VCF is on HPF, so what comes through is mostly edge.',
    bpm: 112,
    riff: beatRiff(
      'D4*0.5 F4*0.5 G4*0.5 A4*0.5 C5*1 A4*1 G4*0.5 F4*0.5 G4*0.5 F4*0.5 D4*1 C4*0.5 D4*0.5'
    ),
    steps: [
      step(
        'osc',
        'Tear one against the other',
        'SYNC on STRONG, VCO-2’s MOD on ADSR and high.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'saw',
          'vco2.range': '8',
          'vco2.pitch': 4,
          'vco2.kybd': 'on',
          'vco.sync': 'strong',
          'vco2.mod_src': 'adsr',
          'vco2.mod': 8,
          'adsr.attack': 0,
          'adsr.decay': 4.6,
          'adsr.sustain': 2,
          'adsr.release': 3,
        },
        'only VCO-1, for now.'
      ),
      step(
        'mixer',
        'Listen to the clash',
        'RING MOD up, both VCOs down.',
        {
          'ring.x': 'vco1',
          'ring.y': 'vco2',
          'mixer.vco1': 0,
          'mixer.vco2': 0,
          'mixer.ring': 10,
          'mixer.ring_dest': 'vcf',
        },
        'steel on steel, on the note you played.'
      ),
      step(
        'filter',
        'Only the edge',
        'The VCF on HPF, following the keys, and the VCA on the AR.',
        {
          'vcf.mode': 'hpf',
          'vcf.cutoff': 4.8,
          'vcf.res': 2.5,
          'vcf.kybd': 6,
          'vcf.sens': 0,
          'vca.env': 'ar',
          'vca.hold': 0,
          'ar.attack': 0,
          'ar.release': 2.6,
          'vca.out': 9,
        },
        'a bright, hard blade.'
      ),
    ],
    context: { 'vco.sync': 'What keeps the clash in tune.' },
    tweaks: [
      tweak('vco.sync', 'Set SYNC to OFF', 'The blades miss, and the tune goes with them.'),
      tweak('vcf.cutoff', 'Ride CUTOFF FREQ. from 3 to 6.5', 'From a sword to the light on it.'),
      tweak(
        'adsr.decay',
        'Raise DECAY to 6',
        'The blades slide along each other before they part.'
      ),
    ],
  },
  {
    id: 'sh5-thin-ice',
    name: 'Thin Ice',
    ref: 'A cold, whistling lead with all its weight taken out by a resonant high-pass',
    artist: 'Cold wave',
    tags: ['lead', 'high-pass', '80s'],
    level: 2,
    blurb: 'There is nothing under it, and you can hear that.',
    how: 'The VCF on HPF takes the bottom out, and RESONANCE puts a sharp ridge right where the cut is. KYBD FOLLOW keeps that ridge the same distance above every note, so the line stays equally thin all the way up. SENS. pushes the ridge up when the note is struck and lets it settle: the ice creaks, and then it holds.',
    bpm: 132,
    riff: beatRiff('B3*1 D4*1 F#4*1.5 E4*0.5 D4*1 C#4*1 B3*2 A3*1 B3*1 D4*1.5 C#4*0.5 F#3*4'),
    steps: [
      step(
        'osc',
        'Two blades of skate',
        'A sawtooth at 8′ and a square at 4′, a hair apart.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'square',
          'vco2.range': '4',
          'vco2.pitch': 0.06,
          'mixer.vco1': 8.5,
          'mixer.vco2': 6,
        },
        'a full, bright pair.'
      ),
      step(
        'filter',
        'Take the lake away',
        'HPF, high, with a ridge of RESONANCE and full KYBD FOLLOW.',
        {
          'vcf.mode': 'hpf',
          'vcf.cutoff': 6.3,
          'vcf.res': 5.5,
          'vcf.kybd': 10,
          'vcf.sens': 1.2,
          'vca.out': 9,
        },
        'only a cold edge left.'
      ),
      step(
        'env',
        'Creak, then hold',
        'A half-second fall to a firm sustain.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0.5,
          'adsr.decay': 4.6,
          'adsr.sustain': 6,
          'adsr.release': 4,
        },
        'a crack at the front of each note.'
      ),
    ],
    context: { 'vcf.kybd': 'At 10 every note is as thin as the last.' },
    tweaks: [
      tweak(
        'vcf.cutoff',
        'Ride CUTOFF FREQ. from 4.5 to 7.5',
        'The ice gets thinner as you walk out.'
      ),
      tweak('vcf.res', 'Raise RESONANCE to 7.5', 'It begins to sing.'),
    ],
  },
  {
    id: 'sh5-telephone-solo',
    name: 'Telephone Solo',
    ref: 'A solo played down a phone line: a lead with only its middle left',
    artist: 'Lo-fi pop',
    tags: ['lead', 'bpf', 'lo-fi'],
    level: 1,
    blurb: 'Somebody is playing a solo, and they have rung you up so you can hear it.',
    how: 'A phone line keeps only the middle of a sound, and the ear knows it at once. The VCF’s BPF position does that with one switch. A little RESONANCE makes the line boxy. Then play it as if it were a huge solo. The distance does the rest.',
    bpm: 90,
    riff: beatRiff('E4*0.75 D4*0.25 E4*0.5 G4*0.5 A4*1.5 G4*0.5 E4*0.5 D4*0.5 C4*0.5 D4*0.5 E4*2'),
    steps: [
      step(
        'osc',
        'A big solo',
        'Two sawtooths at 8′, slightly apart.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'saw',
          'vco2.range': '8',
          'vco2.pitch': 0.1,
          'mixer.vco1': 6.5,
          'mixer.vco2': 6.5,
        },
        'a wide lead, in the room with you.'
      ),
      step(
        'filter',
        'Down the line',
        'The VCF on BPF at about 1.2 kHz.',
        { 'vcf.mode': 'bpf', 'vcf.cutoff': 5.9, 'vcf.res': 4, 'vcf.sens': 0 },
        'the same lead, in another town.'
      ),
      step(
        'env',
        'Play it with feeling',
        'A soft attack, a full sustain, and vibrato that arrives late.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 1.2,
          'adsr.decay': 5,
          'adsr.sustain': 9,
          'adsr.release': 3,
          'vco1.mod_src': 'sine',
          'vco1.mod': 1.4,
          'lfo2.rate': 5.8,
          'lfo2.delay': 2.5,
        },
        'a big gesture in a small box.'
      ),
    ],
    context: { 'vcf.mode': 'BPF is the phone.' },
    tweaks: [
      tweak('vcf.mode', 'Set the VCF to LPF', 'They have come round to your house.'),
      tweak(
        'vcf.cutoff',
        'Ride CUTOFF FREQ. from 4.5 to 7',
        'A worse line, and then a cheaper phone.'
      ),
    ],
  },
  {
    id: 'sh5-only-one-shakes',
    name: 'Only One Shakes',
    ref: 'A unison lead where one oscillator has vibrato and the other holds its note',
    artist: 'Italian prog',
    tags: ['lead', 'vibrato', '70s'],
    level: 2,
    blurb: 'Two players on one note. One of them is nervous.',
    how: 'Each VCO has a MOD knob of its own, so vibrato can be given to one and not the other. VCO-1 shakes. VCO-2 stands still on the same pitch. The space between them opens and closes six times a second, and that thickens the note while your ear still has one true pitch to follow. If both shook, it would only be vibrato.',
    bpm: 86,
    riff: beatRiff('G4*1.5 F4*0.5 E4*1 C4*1 D4*3 E4*1 F4*1.5 E4*0.5 D4*1 B3*1 C4*4'),
    steps: [
      step(
        'osc',
        'Two on one note',
        'Sawtooths at 8′, both at the same pitch, with SYNC off.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'saw',
          'vco2.range': '8',
          'vco2.pitch': 0,
          'vco2.mod': 0,
          'vco.sync': 'off',
          'mixer.vco1': 8,
          'mixer.vco2': 8,
        },
        'one plain sawtooth, a little louder.'
      ),
      step(
        'lfo',
        'Shake one of them',
        'LFO-2’s sine on VCO-1 only, with a short delay.',
        { 'vco1.mod_src': 'sine', 'vco1.mod': 1.8, 'lfo2.rate': 6, 'lfo2.delay': 1.2 },
        'the note thickening as the shake arrives.'
      ),
      step(
        'filter',
        'Round it',
        'The VCF part closed and following the keys.',
        {
          'vcf.cutoff': 5.6,
          'vcf.res': 2.5,
          'vcf.kybd': 5,
          'vcf.sens': 2,
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 1.5,
          'adsr.decay': 5.5,
          'adsr.sustain': 7,
          'adsr.release': 3.4,
        },
        'a warm lead with a shimmer in it.'
      ),
    ],
    context: { 'vco1.mod': 'The nervous one.' },
    tweaks: [
      tweak('vco1.mod', 'Raise MOD (VCO-1) to 3.5', 'He is not coping.'),
      tweak(
        'vcf.cutoff',
        'Ride CUTOFF FREQ. from 4.5 to 7',
        'The lights going up on both of them.'
      ),
    ],
  },
  {
    id: 'sh5-both-blades',
    name: 'Both Blades Moving',
    ref: 'Two pulse waves whose widths move in different ways, one on an LFO and one with the note',
    artist: 'Electro-pop',
    tags: ['lead', 'pwm', '80s'],
    level: 2,
    blurb: 'One blade keeps turning. The other opens once and stays.',
    how: 'VCO-1’s pulse width is on LFO-1’s sawtooth, which jumps and then slides back, over and over. VCO-2’s is on the ADSR, which goes one way and waits. So part of the shimmer is always moving and part of it belongs to the note you just played. A Model D’s pulses keep the width you set.',
    bpm: 114,
    riff: beatRiff(
      'C4*1 G4*1 F4*0.5 D#4*0.5 D4*1 D#4*1.5 D4*0.5 C4*2 A#3*1 F4*1 D#4*0.5 D4*0.5 C4*1 D4*1.5 A#3*0.5 G3*2'
    ),
    steps: [
      step(
        'osc',
        'The blade that turns',
        'VCO-1’s pulse at 8′, its PW switch on LFO-1’s sawtooth, just over once a second.',
        {
          'vco1.wave': 'pulse',
          'vco1.range': '8',
          'vco1.pw_src': 'saw',
          'vco1.pw': 7.5,
          'lfo1.reverse': 'saw',
          'lfo1.rate': 3.3,
          'mixer.vco1': 8,
        },
        'a sweep that snaps and slides.'
      ),
      step(
        'osc',
        'The blade that opens',
        'VCO-2’s pulse at 4′, its PW switch on ADSR.',
        {
          'vco2.wave': 'pulse',
          'vco2.range': '4',
          'vco2.pitch': 0.05,
          'vco2.pw_src': 'adsr',
          'vco2.pw': 8.5,
          'mixer.vco2': 7,
        },
        'a second edge, different on every note.'
      ),
      step(
        'env',
        'Let it open slowly',
        'A slow attack for the width, on the ADSR. The VCA is on the AR and does not wait.',
        {
          'adsr.attack': 5.4,
          'adsr.decay': 6,
          'adsr.sustain': 6,
          'adsr.release': 4,
          'vca.env': 'ar',
          'vca.hold': 0,
          'ar.attack': 0.8,
          'ar.release': 3,
          'vcf.cutoff': 6.6,
          'vcf.res': 1.5,
          'vcf.sens': 0,
        },
        'a lead that glitters from two directions.'
      ),
    ],
    context: { 'adsr.attack': 'How long VCO-2 takes to thin out.' },
    tweaks: [
      tweak('lfo1.rate', 'Raise RATE (LFO-1) to 5', 'The turning blade becomes a propeller.'),
      tweak('vcf.cutoff', 'Ride CUTOFF FREQ. from 5 to 8', 'More light on the steel.'),
    ],
  },
  {
    id: 'sh5-pipers-hand',
    name: 'Piper’s Hand',
    ref: 'A reedy tune over a drone that will not change, both from one key at a time',
    artist: 'Highland folk',
    tags: ['lead', 'drone', 'split', 'folk'],
    level: 1,
    blurb: 'You play the tune. The bag plays the other note.',
    how: 'KYBD FOLLOW off on VCO-2 takes it off the keyboard: it stays on one D whatever you play. VCO-1 has the tune. The drone goes straight to the VCA and the reed through a filter, so they sound like two pipes. The one VCA lets both through, so the drone stops when you lift your hand. Pipers do not lift, so play the notes joined up.',
    bpm: 84,
    riff: beatRiff(
      'D4*1 E4*0.5 F#4*0.5 A4*1 F#4*0.5 E4*0.5 D4*0.5 E4*0.5 F#4*0.5 D4*0.5 B3*1 A3*1 D4*1 E4*0.5 F#4*0.5 A4*1 B4*0.5 A4*0.5 F#4*0.5 E4*0.5 D4*3'
    ),
    steps: [
      step(
        'osc',
        'The drone pipe',
        'VCO-2’s square at 16′, PITCH up two semitones to D, KYBD FOLLOW off, straight to the VCA.',
        {
          'vco2.wave': 'square',
          'vco2.range': '16',
          'vco2.pitch': 2,
          'vco2.kybd': 'off',
          'mixer.vco2': 5.5,
          'mixer.vco2_dest': 'vca',
          'mixer.vco1': 0,
        },
        'one low D, on any key.'
      ),
      step(
        'osc',
        'The chanter',
        'VCO-1 on a narrow pulse at 8′, through the VCF.',
        {
          'vco1.wave': 'pulse',
          'vco1.range': '8',
          'vco1.pw_src': 'manual',
          'vco1.pw': 7.5,
          'mixer.vco1': 9,
          'mixer.vco1_dest': 'vcf',
        },
        'a sharp, bright reed over the drone.'
      ),
      step(
        'filter',
        'Air and leather',
        'A bump of RESONANCE, and an envelope with nothing to do but open and close.',
        {
          'vcf.cutoff': 6.8,
          'vcf.res': 3.5,
          'vcf.kybd': 3,
          'vcf.sens': 0,
          'vca.env': 'ar',
          'vca.hold': 0,
          'ar.attack': 0.5,
          'ar.release': 2,
        },
        'pipes on the next hill.'
      ),
    ],
    context: { 'vco2.kybd': 'Off, and VCO-2 forgets there is a keyboard.' },
    tweaks: [
      tweak(
        'vco2.pitch',
        'Set PITCH (VCO-2) to −3',
        'The drone moves to A, and the same tune sounds unfinished.'
      ),
      tweak('vca.hold', 'Raise HOLD to 3', 'Now the pipes never stop, even when you do.'),
    ],
  },
  {
    id: 'sh5-long-slide-home',
    name: 'Long Slide Home',
    ref: 'A slow, sliding lead over two octaves, every note reached by a long glide',
    artist: 'Space rock',
    tags: ['lead', 'glide', '70s'],
    level: 1,
    blurb: 'It never arrives anywhere without going past everything on the way.',
    how: 'PORTAMENTO on VARIABLE takes half a second to get from any key to any other. That is the same time for a small step as for a big one, so an octave rushes and a semitone crawls. The tune is written in wide jumps, to make the most of it. The switch’s other position, FIXED, takes far longer than the knob can.',
    bpm: 72,
    riff: beatRiff('A3*2 E4*2 A4*3 G4*1 D4*2 E4*2 A3*4'),
    steps: [
      step(
        'osc',
        'A plain, strong voice',
        'A sawtooth at 8′ and a triangle an octave above it, a hair sharp.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'tri',
          'vco2.range': '4',
          'vco2.pitch': 0.05,
          'mixer.vco1': 8,
          'mixer.vco2': 6,
        },
        'a simple, singing tone.'
      ),
      step(
        'glide',
        'Take the long way',
        'PORTAMENTO on VARIABLE, its TIME at half a second.',
        { 'ctrl.porta_mode': 'variable', 'ctrl.porta_time': 2.9 },
        'each note sliding in from the one before.'
      ),
      step(
        'env',
        'Leave the door open',
        'A gentle attack and a long release, with the VCF half closed.',
        {
          'vcf.cutoff': 5.8,
          'vcf.res': 2.5,
          'vcf.kybd': 4,
          'vcf.sens': 1.5,
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 2.5,
          'adsr.decay': 6,
          'adsr.sustain': 8,
          'adsr.release': 5,
        },
        'one long line with no corners.'
      ),
    ],
    context: { 'ctrl.porta_time': 'How far away home is.' },
    tweaks: [
      tweak('ctrl.porta_time', 'Ride PORTAMENTO TIME from 1 to 5', 'From a lean to a landslide.'),
      tweak('vcf.res', 'Raise RESONANCE to 5.5', 'The slides start to whistle.'),
    ],
  },
  {
    id: 'sh5-unsteady-hand',
    name: 'Unsteady Hand',
    ref: 'A lead with a human, wandering pitch, made from smoothed random steps',
    artist: 'Hauntology',
    tags: ['lead', 'sample-hold', 'lo-fi'],
    level: 2,
    blurb: 'An LFO is too regular to be a person. This is not.',
    how: 'The sample and hold picks a new random value about six times a second, and LAG TIME smooths each jump into a drift. A little of that on VCO-1’s pitch is a vibrato with no pattern in it: some notes waver, some sag, some hold. VCO-2 has none of it and stays true, so there is always a note for the wandering one to come back to.',
    bpm: 80,
    riff: beatRiff('E4*2 F#4*1 G4*1 B4*2 A4*1 G4*1 F#4*2 D4*1 F#4*1 E4*4'),
    steps: [
      step(
        'osc',
        'One steady, one not',
        'A triangle on each VCO at 8′. The unsteady one is louder.',
        {
          'vco1.wave': 'tri',
          'vco1.range': '8',
          'vco2.wave': 'tri',
          'vco2.range': '8',
          'vco2.pitch': 0,
          'vco2.mod': 0,
          'mixer.vco1': 9.5,
          'mixer.vco2': 5,
        },
        'a soft, flute-like tone.'
      ),
      step(
        'lfo',
        'Let the hand wander',
        'VCO-1’s MOD on S/H, RANDOM, six samples a second, and enough LAG TIME to lose the corners.',
        {
          'vco1.mod_src': 'sh',
          'vco1.mod': 1.6,
          'sh.src': 'random',
          'sh.time': 5,
          'sh.lag': 4.5,
        },
        'a waver you cannot predict.'
      ),
      step(
        'env',
        'An old tape',
        'The VCF a little closed, a soft attack and a slow end.',
        {
          'vcf.cutoff': 6.2,
          'vcf.res': 1,
          'vcf.sens': 0,
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 2.6,
          'adsr.decay': 5,
          'adsr.sustain': 8,
          'adsr.release': 4.4,
          'vca.out': 8.5,
        },
        'a tune half remembered.'
      ),
    ],
    context: { 'sh.lag': 'It turns random notes into a random drift.' },
    tweaks: [
      tweak('sh.lag', 'Drop LAG TIME to 0', 'The hand turns into a fault in the wiring.'),
      tweak('vco1.mod', 'Ride MOD (VCO-1) from 0.5 to 3', 'From a slight chill to real trouble.'),
    ],
  },
  {
    id: 'sh5-sparks-off-the-wheel',
    name: 'Sparks off the Wheel',
    ref: 'A held lead showered with fast random filter jumps',
    artist: 'Acid techno',
    tags: ['lead', 'sample-hold', 'acid'],
    level: 1,
    blurb: 'Hold a note against the grinder.',
    how: 'The sample and hold throws the VCF’s cutoff to a new place on every sixteenth note, and high RESONANCE turns each place into a spark. The notes underneath are long and plain. The clock does not start again with your key, so sparks and notes agree on the tempo but not always on the moment.',
    bpm: 128,
    riff: beatRiff('A3*3 C4*1 D4*3 E4*1 G4*3 E4*1 D4*2 C4*2'),
    steps: [
      step(
        'osc',
        'Metal to grind',
        'VCO-1’s sawtooth at 8′.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'mixer.vco1': 9,
          'mixer.vco2': 0,
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0.5,
          'adsr.decay': 5,
          'adsr.sustain': 9,
          'adsr.release': 3,
        },
        'a plain, bright note.'
      ),
      step(
        'filter',
        'Sharpen it',
        'The VCF half closed, with RESONANCE high.',
        { 'vcf.cutoff': 5.2, 'vcf.res': 6.5, 'vcf.sens': 0 },
        'a hollow, whistling edge.'
      ),
      step(
        'lfo',
        'Switch the wheel on',
        'The VCF’s MOD on S/H, RANDOM, a sample every sixteenth, no lag.',
        {
          'vcf.mod_src': 'sh',
          'vcf.mod': 6,
          'sh.src': 'random',
          'sh.time': sampleFor(128, 0.25),
          'sh.lag': 0,
        },
        'sparks.'
      ),
    ],
    context: { 'vcf.mod': 'How far the sparks fly.' },
    tweaks: [
      tweak('vcf.mod', 'Ride MOD (VCF) from 3 to 8', 'From a glow to a fire hazard.'),
      tweak(
        'sh.time',
        `Lower SAMPLE TIME to ${sampleFor(128, 0.5)}`,
        'Half as many, and each one lands harder.'
      ),
    ],
  },
  {
    id: 'sh5-minor-shout',
    name: 'Minor Shout',
    ref: 'A rave stab with a minor third built in, the same sad chord on every key',
    artist: 'Rave',
    tags: ['lead', 'interval', '90s'],
    level: 1,
    blurb: 'One finger, two notes, and a field full of people.',
    how: 'VCO-2 is tuned three semitones above VCO-1, so every key plays a minor third. Sampled chords did the same on rave records: one chord, moved about whole. The harmony slides around with no regard for the key it is in, and that is exactly the sound. Keep the notes short, with silence round them.',
    bpm: 136,
    riff: beatRiff(
      'E4*0.5 -*0.25 E4*0.25 -*0.5 E4*0.5 G4*0.5 -*0.5 F#4*0.5 D4*0.5 E4*0.5 -*0.25 E4*0.25 -*0.5 E4*0.5 B3*0.5 -*0.25 B3*0.25 D4*1'
    ),
    steps: [
      step(
        'osc',
        'Build the chord in',
        'Two sawtooths at 8′, VCO-2’s PITCH at 3.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'saw',
          'vco2.range': '8',
          'vco2.pitch': 3,
          'vco.sync': 'off',
          'mixer.vco1': 8.5,
          'mixer.vco2': 8.5,
        },
        'a sad little chord on every key.'
      ),
      step(
        'filter',
        'Give it a shout',
        'The VCF half closed, with a strong push from the ADSR.',
        { 'vcf.cutoff': 4.6, 'vcf.res': 3, 'vcf.sens': 4 },
        '“wah!”'
      ),
      step(
        'env',
        'And stop',
        'A quick fall and a quick stop.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 4,
          'adsr.sustain': 4,
          'adsr.release': 2.6,
        },
        'a stab, and air.'
      ),
    ],
    context: { 'vco2.pitch': 'At 3 it is minor. At 4 it is a different party.' },
    tweaks: [
      tweak('vco2.pitch', 'Set PITCH (VCO-2) to 4', 'Major: the sun comes up.'),
      tweak('vcf.sens', 'Ride SENS. from 2.5 to 6', 'The crowd getting closer.'),
    ],
  },
  {
    id: 'sh5-fuzz-into-feedback',
    name: 'Fuzz into Feedback',
    ref: 'A fuzzy guitar lead that a second filter coaxes into howling on one harmonic',
    artist: 'Shoegaze',
    tags: ['lead', 'bpf', 'hands-on', 'guitar'],
    level: 3,
    blurb: 'Walk towards the amplifier with one slider.',
    how: 'A guitar feeds back when the room picks out one harmonic of a held note and keeps giving it more. The band-pass filter at high RESONANCE does the picking: whatever harmonic of your note is nearest its FREQUENCY rings far above the rest. Its LEVEL is how near the amplifier you stand. Because the band stays still, some notes howl and others do not, and that is just as true of a guitar.',
    bpm: 78,
    riff: beatRiff('A3*3 G3*0.5 A3*0.5 C4*3 B3*0.5 A3*0.5 G3*3 E3*1 A3*4'),
    steps: [
      step(
        'mixer',
        'A fuzz box',
        'Two narrow pulses, slightly apart. VCO-1 goes to the VCF. VCO-2 goes to the band-pass filter and nowhere else, with its slider at the top.',
        {
          'vco1.wave': 'pulse',
          'vco1.range': '8',
          'vco1.pw_src': 'manual',
          'vco1.pw': 7,
          'mixer.vco1': 6.2,
          'mixer.vco1_dest': 'vcf',
          'vco2.wave': 'pulse',
          'vco2.range': '8',
          'vco2.pw_src': 'manual',
          'vco2.pw': 8.5,
          'vco2.pitch': 0.06,
          'mixer.vco2': 10,
          'mixer.vco2_dest': 'bpf',
        },
        'a ragged, buzzing string.'
      ),
      step(
        'filter',
        'The amplifier',
        'The VCF part closed, and a slow fall on the ADSR.',
        {
          'vcf.mode': 'lpf',
          'vcf.cutoff': 5.6,
          'vcf.res': 2,
          'vcf.sens': 1.5,
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 7.5,
          'adsr.sustain': 6,
          'adsr.release': 4,
        },
        'a warm, broken lead.'
      ),
      step(
        'filter',
        'The howl',
        'The band-pass at RESONANCE 9, near 880 Hz, two octaves above the A that the tune keeps coming back to. LEVEL stays low: ride it.',
        { 'bpf.freq': 4.72, 'bpf.res': 9, 'bpf.level': 3, 'vca.out': 9.5 },
        'a thin whine behind the held notes.'
      ),
    ],
    context: {
      'bpf.level': 'Your distance from the amplifier.',
      'bpf.freq': 'Which harmonic the room likes.',
    },
    tweaks: [
      tweak(
        'bpf.level',
        'Ride LEVEL (BPF) from 0 to 9 on a long note',
        'The note lets go of the string and takes off.'
      ),
      tweak(
        'bpf.freq',
        'Ride FREQUENCY from 4 to 6',
        'The howl jumps from one harmonic to the next.'
      ),
    ],
  },
  {
    id: 'sh5-second-string-bends',
    name: 'Second String Bends In',
    ref: 'A country lead with a second string pulled up into tune on every note',
    artist: 'Country rock',
    tags: ['lead', 'bend', 'guitar'],
    level: 2,
    blurb: 'One string is fretted. The other is on its way.',
    how: 'VCO-1 plays the note straight. VCO-2 begins two semitones low and is pulled up to meet it, as a guitarist bends one string while another rings. The ADSR does the bending. It rises over a third of a second and stays up, MOD sets how far it pulls, and PITCH starts VCO-2 that same distance below. The VCA is on the AR, so the note speaks before the bend has finished.',
    bpm: 104,
    riff: beatRiff('D4*1.5 E4*0.5 G4*2 E4*1 D4*0.5 B3*0.5 D4*2 G3*1 A3*0.5 B3*0.5 D4*2 E4*1 D4*3'),
    steps: [
      step(
        'osc',
        'Two strings',
        'Both VCOs at 8′. VCO-2’s PITCH at −2.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'saw',
          'vco2.range': '8',
          'vco2.pitch': -2,
          'vco.sync': 'off',
          'mixer.vco1': 7.5,
          'mixer.vco2': 8,
        },
        'two notes a tone apart, arguing.'
      ),
      step(
        'env',
        'Pull one up',
        'VCO-2’s MOD on ADSR at just under 3, which is two semitones, with a rise of a third of a second and a full sustain.',
        {
          'vco2.mod_src': 'adsr',
          'vco2.mod': 2.9,
          'adsr.attack': 4.7,
          'adsr.decay': 5,
          'adsr.sustain': 10,
          'adsr.release': 5,
          'vca.env': 'ar',
          'vca.hold': 0,
          'ar.attack': 0,
          'ar.release': 2.8,
        },
        'the argument settled, every time.'
      ),
      step(
        'filter',
        'A clean amplifier',
        'The VCF part closed, following the keys.',
        { 'vcf.cutoff': 5.4, 'vcf.res': 2, 'vcf.kybd': 5, 'vcf.sens': 0 },
        'a string leaning on another.'
      ),
    ],
    context: {
      'vco2.mod': 'It has to undo what PITCH did, and no more.',
      'adsr.attack': 'How fast the finger pushes.',
    },
    tweaks: [
      tweak(
        'adsr.attack',
        'Ride ATTACK (ADSR) from 3 to 6',
        'From a twang to a slow, painful bend.'
      ),
      tweak('vcf.cutoff', 'Raise CUTOFF FREQ. to 7', 'The bridge pickup.'),
    ],
  },
  {
    id: 'sh5-octave-flicker',
    name: 'Octave Flicker',
    ref: 'A lead that jumps an octave and back on its own, sixteen times a bar',
    artist: 'Eurodisco',
    tags: ['lead', 'trill', 'disco'],
    level: 1,
    blurb: 'Two notes for the price of one, and no practice needed.',
    how: 'LFO-2’s square on VCO-1 swings as far below the key as above it, so a six-semitone swing makes an octave with your key stuck in the middle of it. PITCH puts that right: turned up six, the lower note is the key you play and the upper is its octave. The LFO starts high with every key, so the top one always comes first.',
    bpm: 122,
    riff: beatRiff('D4*1.5 C4*0.5 A3*1 C4*1 D4*1 F4*1 G4*2 F4*1.5 D4*0.5 C4*1 A3*1 C4*1 D4*3'),
    steps: [
      step(
        'osc',
        'Off to one side',
        'VCO-1’s square at 8′, its PITCH at 6.',
        {
          'vco1.wave': 'square',
          'vco1.range': '8',
          'vco1.pitch': 6,
          'mixer.vco1': 8.5,
          'mixer.vco2': 0,
        },
        'a note half an octave too high.'
      ),
      step(
        'lfo',
        'Flicker',
        'MOD on LFO-2’s square at 5, which is six semitones each way, eight swings to the bar.',
        { 'vco1.mod_src': 'square', 'vco1.mod': 5, 'lfo2.rate': lfoFor(122, 0.5) },
        'octaves, on the key you play.'
      ),
      step(
        'env',
        'Clip it on',
        'A plain gate with a slight fall, and the VCF part closed.',
        {
          'vcf.cutoff': 6.2,
          'vcf.res': 2,
          'vcf.sens': 1.5,
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 5,
          'adsr.sustain': 7,
          'adsr.release': 2,
        },
        'a dance-floor tune from one finger.'
      ),
    ],
    context: { 'vco1.pitch': 'It moves the whole swing up, so its bottom lands on your key.' },
    tweaks: [
      tweak(
        'vco1.mod',
        'Set MOD (VCO-1) to 3.54 and PITCH to 3',
        'Half an octave: a flicker with a bad conscience.'
      ),
      tweak('vcf.cutoff', 'Ride CUTOFF FREQ. from 4.5 to 8', 'The mirror ball coming round.'),
    ],
  },
  {
    id: 'sh5-elbow-on-the-bender',
    name: 'Elbow on the Bender',
    ref: 'A lead with a wah pedal where the pitch bender used to be',
    artist: 'Afrofunk',
    tags: ['lead', 'bender', 'funk'],
    level: 2,
    blurb: 'Push the lever and the note opens its mouth. The pitch stays where it was.',
    how: 'The BENDER has a switch: VCO, or VCF. On VCF the lever stops bending the note and moves the cutoff, two octaves up or two octaves down. With a resonant filter that is a wah, and you play it with the hand that would have been bending. It comes back to the middle when you let go, as a pedal does not.',
    bpm: 108,
    riff: beatRiff(
      'G3*0.5 A#3*0.5 C4*0.5 D4*0.5 F4*0.5 D4*0.5 C4*1 A#3*0.5 C4*0.5 G3*1 F3*0.5 G3*1.5'
    ),
    steps: [
      step(
        'osc',
        'A nasal pair',
        'A sawtooth and a narrow pulse at 8′.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'pulse',
          'vco2.range': '8',
          'vco2.pw_src': 'manual',
          'vco2.pw': 7,
          'vco2.pitch': 0.05,
          'mixer.vco1': 8,
          'mixer.vco2': 6.5,
        },
        'a raw, reedy lead.'
      ),
      step(
        'filter',
        'A pedal, half down',
        'A strong RESONANCE, with CUTOFF FREQ. where there is room to go either way.',
        { 'vcf.cutoff': 5, 'vcf.res': 6, 'vcf.sens': 0 },
        'a wah stopped in the middle.'
      ),
      step(
        'mod',
        'Give it to the lever',
        'The BENDER’s switch on VCF. On the app’s keyboard strip the lever is the pitch wheel.',
        {
          'ctrl.bend_dest': 'vcf',
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 5,
          'adsr.sustain': 8,
          'adsr.release': 2.4,
        },
        'nothing new until you push.'
      ),
    ],
    context: { 'ctrl.bend_dest': 'On VCF the lever is a wah pedal for your thumb.' },
    tweaks: [
      tweak(
        'ctrl.bend_dest',
        'Push the pitch wheel up and down as you play',
        '“Wow”, “ow”, and everything between.'
      ),
      tweak('vcf.res', 'Raise RESONANCE to 7.5', 'The pedal starts to squeal.'),
    ],
  },
  {
    id: 'sh5-whistler-and-shadow',
    name: 'Whistler and His Shadow',
    ref: 'A whistled tune with a soft low note moving under it, one from the filter and one from an oscillator',
    artist: 'Italian western',
    tags: ['lead', 'sine', 'split', 'film'],
    level: 3,
    blurb: 'The filter whistles. The oscillator walks behind it.',
    how: 'With RESONANCE near the top the VCF rings by itself, and KYBD FOLLOW at 10 tunes that ring to the keys. Usually that is all you can hear, as an oscillator sent through a ringing filter only fights it. Here VCO-2’s triangle goes round, straight to the VCA. So the filter has the tune to itself, and the oscillator is its shadow an octave and more below.',
    bpm: 70,
    riff: beatRiff('E4*1 A4*1 B4*0.5 C5*0.5 B4*2 A4*1 G4*0.5 E4*0.5 D4*1 E4*4 C4*1 E4*3'),
    steps: [
      step(
        'filter',
        'The whistler',
        'No source in the VCF at all. RESONANCE at 9.5 makes it ring, and CUTOFF FREQ. puts the ring an octave above the key.',
        {
          'mixer.vco1': 0,
          'vcf.mode': 'lpf',
          'vcf.res': 9.5,
          'vcf.cutoff': 4.73,
          'vcf.kybd': 10,
          'vcf.sens': 0,
        },
        'a pure whistle.'
      ),
      step(
        'mixer',
        'The shadow',
        'VCO-2’s triangle at 16′, its switch on VCA.',
        {
          'vco2.wave': 'tri',
          'vco2.range': '16',
          'mixer.vco2': 6.5,
          'mixer.vco2_dest': 'vca',
        },
        'someone walking two octaves below.'
      ),
      step(
        'lfo',
        'Lips and nerves',
        'LFO-2’s sine on the cutoff, late, which is vibrato for the whistler alone. A short slide between notes.',
        {
          'vcf.mod_src': 'sine',
          'vcf.mod': 1.6,
          'lfo2.rate': 5.8,
          'lfo2.delay': 2.6,
          'ctrl.porta_mode': 'variable',
          'ctrl.porta_time': 1.1,
        },
        'the whistle trembling, and the shadow not.'
      ),
      step(
        'env',
        'No hurry',
        'A soft attack and a soft end.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 2.8,
          'adsr.decay': 5,
          'adsr.sustain': 9,
          'adsr.release': 4,
        },
        'an empty street.'
      ),
    ],
    context: {
      'mixer.vco2_dest': 'On VCA the triangle never touches the ringing filter.',
      'vcf.cutoff': 'The whistler’s tuning.',
    },
    tweaks: [
      tweak(
        'mixer.vco2_dest',
        'Set VCO-2’s switch to VCF',
        'The shadow walks into the whistler, and both stumble.'
      ),
      tweak('vcf.mod', 'Ride MOD (VCF) from 0.5 to 2.5', 'The whistler sees who is behind him.'),
    ],
  },
  {
    id: 'sh5-overtones-by-hand',
    name: 'Overtones by Hand',
    ref: 'A tune picked out of the harmonics of one low note, like a throat singer’s whistle',
    artist: 'Central Asian throat singing',
    tags: ['lead', 'bpf', 'drone', 'hands-on'],
    level: 3,
    blurb: 'The key hardly moves. The tune is already inside it.',
    how: 'A very narrow pulse holds every harmonic at nearly the same strength, and the harmonics are the notes of a bugle: octave, fifth, octave, third, fifth. A throat singer brings one out at a time by shaping the mouth. Here the band-pass is the mouth, narrow enough to let one through. Sweep FREQUENCY slowly over one held low note and they step forward in turn. The hum underneath is VCO-2, which goes straight to the VCA so that nothing you sweep can touch it.',
    bpm: 60,
    riff: beatRiff('D3*8 C3*4 D3*4'),
    steps: [
      step(
        'osc',
        'A note full of notes',
        'VCO-1’s pulse at 16′, as thin as it goes, its switch on BPF and its slider at the top.',
        {
          'vco1.wave': 'pulse',
          'vco1.range': '16',
          'vco1.pw_src': 'manual',
          'vco1.pw': 9.6,
          'mixer.vco1': 10,
          'mixer.vco1_dest': 'bpf',
          'mixer.vco2': 0,
        },
        'nothing: the band-pass is shut.'
      ),
      step(
        'filter',
        'The mouth',
        'The band-pass at RESONANCE 9 and full LEVEL. FREQUENCY is the tune.',
        { 'bpf.freq': 4.2, 'bpf.res': 9, 'bpf.level': 10, 'vca.out': 10 },
        'one thin whistle.'
      ),
      step(
        'mixer',
        'The chest',
        'VCO-2’s triangle at 16′, quietly, straight to the VCA.',
        {
          'vco2.wave': 'tri',
          'vco2.range': '16',
          'mixer.vco2': 2.6,
          'mixer.vco2_dest': 'vca',
        },
        'a dark hum with the whistle standing on it.'
      ),
      step(
        'env',
        'A long breath',
        'A slow start, and a full sustain for as long as you can hold it.',
        { 'vca.env': 'ar', 'vca.hold': 0, 'ar.attack': 4.4, 'ar.release': 5 },
        'a singer, breathing in.'
      ),
    ],
    context: {
      'bpf.freq': 'The tune. Go slowly: the harmonics are closer together the higher you go.',
    },
    tweaks: [
      tweak(
        'bpf.freq',
        'Ride FREQUENCY slowly from 3 to 6.5',
        'A bugle call, from inside one note.'
      ),
      tweak(
        'bpf.res',
        'Lower RESONANCE (BPF) to 6',
        'The singer is out of practice: two or three harmonics at a time.'
      ),
    ],
  },
];
