/**
 * The SH-5's percussion (`f-library-blueprint` t-523): metal from the ring modulator, wood and pipe from a band-pass
 * struck by a tick of noise, and drums whose skin and wires go out by different doors. Songs are in `songs.ts`, effects
 * in `effects.ts`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { beatRiff } from '@/scripts/app/sounds/riff-songs';
import { lfoFor, sampleFor, step, tweak } from '@/scripts/app/sounds/sh-5/kit';

export const PERCUSSION: SoundSpec[] = [
  {
    id: 'sh5-triangle-kick',
    name: 'Kick with a Falling Triangle',
    ref: 'A deep bass drum: a triangle wave that falls fast from a high pitch to a low one',
    artist: 'Techno',
    tags: ['perc', 'kick', 'drum'],
    level: 1,
    blurb: 'A dive of two octaves in a tenth of a second. The body feels it as a kick.',
    how: 'VCO-2’s MOD switch can take the ADSR, so its pitch can fall as an envelope does. Make the fall very quick and you do not hear a slide, you hear a thump. The AR holds the VCA for the length of the note and lets it ring a little, so the drop and the boom are set separately. VCO-2 goes straight to the VCA: no filter is needed.',
    bpm: 126,
    riff: beatRiff('C2*0.5 -*0.5 C2*0.5 -*0.5 C2*0.5 -*0.5 C2*0.5 -*0.25 C2*0.25'),
    steps: [
      step(
        'mixer',
        'A drum skin',
        'VCO-2’s triangle at 8′, straight to the VCA. VCO-1 is out.',
        {
          'mixer.vco1': 0,
          'vco2.wave': 'tri',
          'vco2.range': '8',
          'vco2.pitch': -4,
          'mixer.vco2': 9.5,
          'mixer.vco2_dest': 'vca',
        },
        'a very low hum.'
      ),
      step(
        'env',
        'Drop it',
        'VCO-2’s MOD on ADSR at the top, with a decay of about a tenth of a second.',
        {
          'vco2.mod_src': 'adsr',
          'vco2.mod': 10,
          'adsr.attack': 0,
          'adsr.decay': 2.3,
          'adsr.sustain': 0,
          'adsr.release': 2,
        },
        'a thump.'
      ),
      step(
        'amp',
        'Let it boom',
        'The VCA on the AR, with a fifth of a second to fade.',
        { 'vca.env': 'ar', 'vca.hold': 0, 'ar.attack': 0, 'ar.release': 3, 'vca.out': 8 },
        'a kick, with air behind it.'
      ),
    ],
    context: { 'adsr.decay': 'The click and the thump. Longer, and it says “pyow”.' },
    tweaks: [
      tweak('adsr.decay', 'Ride DECAY from 1 to 4', 'A click, a kick, a laser.'),
      tweak('ar.release', 'Raise RELEASE (AR) to 4.5', 'A longer boom, and less room for a bass.'),
    ],
  },
  {
    id: 'sh5-disco-drop',
    name: 'Disco Drop',
    ref: 'The falling “pyoo” of a disco drum synth, two tones diving together',
    artist: 'Disco',
    tags: ['perc', 'tom', 'disco'],
    level: 1,
    blurb: 'Pyoo. You know where it goes: just before the chorus.',
    how: 'LFO-1 starts again at the top of its slope with every key, so on VCO-1 it can drop the pitch as well as an envelope can. VCO-2 has the ADSR for the same job. The two fall by different amounts and at different speeds, so the drum opens out as it dives, where a single oscillator would only slide.',
    bpm: 118,
    riff: beatRiff('C5*1.5 -*0.5 C5*0.5 A4*0.5 F4*1 C5*1.5 -*0.5 G4*0.5 E4*0.5 C4*1'),
    steps: [
      step(
        'osc',
        'One dives on the LFO',
        'VCO-1’s triangle with MOD on LFO-1’s sawtooth, an octave each way, one slow fall.',
        {
          'vco1.wave': 'tri',
          'vco1.range': '8',
          'vco1.mod_src': 'saw',
          'vco1.mod': 7.1,
          'lfo1.reverse': 'saw',
          'lfo1.rate': 4,
          'mixer.vco1': 8,
        },
        'a falling tone.'
      ),
      step(
        'osc',
        'One dives on the envelope',
        'VCO-2’s square, quieter, with MOD on ADSR.',
        {
          'vco2.wave': 'square',
          'vco2.range': '8',
          'vco2.pitch': -5,
          'vco2.mod_src': 'adsr',
          'vco2.mod': 8,
          'mixer.vco2': 4.5,
        },
        'a second fall inside the first.'
      ),
      step(
        'env',
        'One stroke',
        'Half a second from full to nothing.',
        {
          'vcf.cutoff': 6.6,
          'vcf.res': 2,
          'vcf.sens': 0,
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 4.5,
          'adsr.sustain': 0,
          'adsr.release': 4.5,
          'vca.out': 8.5,
        },
        '“pyoo”.'
      ),
    ],
    context: { 'lfo1.rate': 'How fast it falls.' },
    tweaks: [
      tweak('lfo1.rate', 'Ride RATE (LFO-1) from 3 to 5', 'From a lazy sigh to a slap.'),
      tweak('vco1.mod', 'Raise MOD (VCO-1) to 9', 'It falls off the edge of the stage.'),
    ],
  },
  {
    id: 'sh5-shell-and-wires',
    name: 'Shell and Wires',
    ref: 'A snare drum in two parts, a drum shell and the wires under it, each with its own decay',
    artist: 'Synth-pop',
    tags: ['perc', 'snare', 'split'],
    level: 2,
    blurb: 'A snare is a small drum with a rattle tied to it. Here is the knot.',
    how: 'The shell is a triangle that goes straight to the VCA. The wires are white noise, and go through the VCF, which the AR opens and shuts by itself. The ADSR on the VCA sets the length of the whole hit and also drops the shell’s pitch. So you can make the wires tighter or looser and leave the drum as it was, just as a drummer does with the lever on the side.',
    bpm: 108,
    riff: beatRiff('-*1 E3*0.5 -*1.25 E3*0.25 E3*1'),
    steps: [
      step(
        'mixer',
        'The shell',
        'VCO-2’s triangle to the VCA, with a small drop in pitch from the ADSR.',
        {
          'mixer.vco1': 0,
          'vco2.wave': 'tri',
          'vco2.range': '8',
          'vco2.pitch': 2,
          'vco2.mod_src': 'adsr',
          'vco2.mod': 5.5,
          'mixer.vco2': 7,
          'mixer.vco2_dest': 'vca',
        },
        'a tight little drum.'
      ),
      step(
        'filter',
        'The wires',
        'White noise through a closed VCF, thrown open by the AR.',
        {
          'noise.colour': 'white',
          'mixer.noise': 8.5,
          'mixer.noise_dest': 'vcf',
          'vcf.cutoff': 4,
          'vcf.res': 1,
          'vcf.env': 'ar',
          'vcf.sens': 6,
          'ar.attack': 0,
          'ar.release': 2.6,
        },
        'a rattle tied to the drum.'
      ),
      step(
        'env',
        'One hit',
        'A quarter of a second on the VCA.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 3.6,
          'adsr.sustain': 0,
          'adsr.release': 3.6,
          'vca.out': 8,
        },
        'crack.'
      ),
    ],
    context: { 'mixer.noise': 'The wires. The drum does not change when you move this.' },
    tweaks: [
      tweak(
        'mixer.noise',
        'Ride NOISE from 0 to 10',
        'The lever goes over: tom, then snare, then mostly rattle.'
      ),
      tweak('vco2.pitch', 'Raise PITCH (VCO-2) to 6', 'A shallower drum, tuned up.'),
    ],
  },
  {
    id: 'sh5-anvil',
    name: 'Anvil',
    ref: 'A hammer on an anvil, one hard, high, tuneless clang',
    artist: 'Opera',
    tags: ['perc', 'ring-mod', 'metal'],
    level: 2,
    blurb: 'Two square waves meet once, and neither is ever the same.',
    how: 'Squares are full of odd harmonics. Multiply two squares that are not in tune and every harmonic of one is added to and taken from every harmonic of the other, which fills the top with notes that fit nothing. That is what struck iron is. The VCF on HPF removes the low differences, since an anvil has no hum in it, and a quick decay makes the hammer.',
    bpm: 92,
    riff: beatRiff('G4*0.75 G4*0.25 G4*0.5 G4*0.5 G4*0.75 G4*0.25 G4*1'),
    steps: [
      step(
        'osc',
        'Two irons, not in tune',
        'Squares at 4′ and 2′, VCO-2 pulled down until it fits nothing.',
        {
          'vco1.wave': 'square',
          'vco1.range': '4',
          'vco2.wave': 'square',
          'vco2.range': '2',
          'vco2.pitch': -3.4,
          'vco2.kybd': 'on',
          'vco.sync': 'off',
        },
        'only VCO-1, high and hollow.'
      ),
      step(
        'mixer',
        'Bang them together',
        'RING MOD up, and the two VCOs down.',
        {
          'ring.x': 'vco1',
          'ring.y': 'vco2',
          'mixer.vco1': 0,
          'mixer.vco2': 0,
          'mixer.ring': 9,
          'mixer.ring_dest': 'vcf',
        },
        'a harsh, steady clang.'
      ),
      step(
        'filter',
        'No hum',
        'HPF, and high.',
        { 'vcf.mode': 'hpf', 'vcf.cutoff': 6.6, 'vcf.res': 3, 'vcf.sens': 0 },
        'only the iron.'
      ),
      step(
        'env',
        'The hammer',
        'From full to nothing in half a second.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 4.4,
          'adsr.sustain': 0,
          'adsr.release': 4.4,
        },
        'a blacksmith, on the beat.'
      ),
    ],
    context: { 'vco2.pitch': 'The shape of the iron.' },
    tweaks: [
      tweak(
        'vco2.pitch',
        'Ride PITCH (VCO-2) from −6 to 6',
        'Horseshoe, railway line, frying pan.'
      ),
      tweak('adsr.decay', 'Lower DECAY to 2.6', 'Somebody has put a hand on it.'),
    ],
  },
  {
    id: 'sh5-agogo-pair',
    name: 'Agogo Pair',
    ref: 'Two small iron bells on one handle, a high one and a low one, short and dry',
    artist: 'Samba',
    tags: ['perc', 'ring-mod', 'bpf', 'latin'],
    level: 2,
    blurb: 'Two bells, one stick, and nobody standing still.',
    how: 'The ring modulator makes the metal, and the band-pass filter makes it small. A real agogo is a short cone with one strong ring to it, so the band is narrow and does not follow the keys. What changes with the key is what goes into it. The two notes of the pattern are a fourth apart, and they come out as two bells of the same make.',
    bpm: 104,
    riff: beatRiff(
      'A4*0.25 A4*0.25 E4*0.5 A4*0.25 E4*0.25 E4*0.25 A4*0.25 -*0.25 A4*0.25 E4*0.25 E4*0.25 A4*0.5 E4*0.5'
    ),
    steps: [
      step(
        'osc',
        'Iron',
        'Two squares at 8′ and 4′, VCO-2 pulled off the octave.',
        {
          'vco1.wave': 'square',
          'vco1.range': '8',
          'vco2.wave': 'square',
          'vco2.range': '4',
          'vco2.pitch': 2.4,
          'vco2.kybd': 'on',
          'vco.sync': 'off',
          'mixer.vco2': 0,
        },
        'one plain oscillator.'
      ),
      step(
        'mixer',
        'Clank',
        'Both VCO-1 and the ring modulator into the BPF, the ring louder.',
        {
          'mixer.vco1': 6,
          'mixer.vco1_dest': 'bpf',
          'ring.x': 'vco1',
          'ring.y': 'vco2',
          'mixer.ring': 10,
          'mixer.ring_dest': 'bpf',
        },
        'nothing yet: the band-pass is shut.'
      ),
      step(
        'filter',
        'Make it small',
        'A narrow band near 1.8 kHz, with LEVEL at the top.',
        { 'bpf.freq': 6.3, 'bpf.res': 5.5, 'bpf.level': 10, 'vca.out': 10 },
        'a small bell.'
      ),
      step(
        'env',
        'Dry it',
        'A sixth of a second.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 3.2,
          'adsr.sustain': 0,
          'adsr.release': 3.2,
        },
        'a pair of bells, up and down.'
      ),
    ],
    context: { 'bpf.freq': 'The size of the cone.' },
    tweaks: [
      tweak('bpf.freq', 'Ride FREQUENCY from 5 to 8', 'From a cowbell to a teaspoon.'),
      tweak('vco2.pitch', 'Set PITCH (VCO-2) to 0', 'In tune, and suddenly not a bell at all.'),
    ],
  },
  {
    id: 'sh5-two-square-cymbal',
    name: 'Cymbal from Two Squares',
    ref: 'A splashy cymbal, two ring-modulated squares and some noise, high-passed',
    artist: 'Analogue drum machines',
    tags: ['perc', 'ring-mod', 'high-pass', 'cymbal'],
    level: 3,
    blurb: 'Noise makes a hiss. It takes metal in it to make a cymbal.',
    how: 'Old drum machines made cymbals from a set of square waves that did not agree, filtered until only the top was left. There are two here, and the ring modulator turns two into a crowd. White noise fills the gaps between them. The VCF on HPF takes everything below about 5 kHz. The AR works the VCA with a long release, so a short tap of the key rings for a second.',
    bpm: 112,
    riff: beatRiff('C5*0.25 -*2.75 C5*0.25 -*0.75 C5*0.25 -*1.75 C5*0.25 -*0.75 C5*1'),
    steps: [
      step(
        'osc',
        'Two that do not agree',
        'Squares at 2′, VCO-2 fixed by KYBD FOLLOW off and tuned off the scale.',
        {
          'vco1.wave': 'square',
          'vco1.range': '2',
          'vco2.wave': 'square',
          'vco2.range': '2',
          'vco2.pitch': 5.4,
          'vco2.kybd': 'off',
          'vco.sync': 'off',
          'mixer.vco1': 0,
          'mixer.vco2': 0,
        },
        'nothing: they are both down.'
      ),
      step(
        'mixer',
        'A crowd, and some hiss',
        'RING MOD at the top, white noise a little lower.',
        {
          'ring.x': 'vco1',
          'ring.y': 'vco2',
          'mixer.ring': 10,
          'mixer.ring_dest': 'vcf',
          'noise.colour': 'white',
          'mixer.noise': 6.5,
          'mixer.noise_dest': 'vcf',
        },
        'an ugly mess.'
      ),
      step(
        'filter',
        'Keep the top',
        'HPF at about 5 kHz.',
        { 'vcf.mode': 'hpf', 'vcf.cutoff': 8, 'vcf.res': 2, 'vcf.sens': 0, 'vca.out': 8 },
        'the mess turning to bronze.'
      ),
      step(
        'amp',
        'Let it ring',
        'The VCA on the AR, with a release of a second and a bit.',
        { 'vca.env': 'ar', 'vca.hold': 0, 'ar.attack': 0, 'ar.release': 5.7 },
        'a crash that dies away.'
      ),
    ],
    context: { 'mixer.ring': 'The bronze. The noise is only the splash.' },
    tweaks: [
      tweak('ar.release', 'Ride RELEASE (AR) from 2 to 7', 'Closed hat, open hat, crash.'),
      tweak('mixer.noise', 'Lower NOISE to 0', 'All bronze and no air: a cheap one.'),
    ],
  },
  {
    id: 'sh5-temple-gong',
    name: 'Temple Gong',
    ref: 'A big bronze gong whose tone blooms after the stroke and then sways',
    artist: 'Ritual music',
    tags: ['perc', 'ring-mod', 'gong'],
    level: 3,
    blurb: 'The loudest part of a gong is not the part where you hit it.',
    how: 'Strike a gong and the low note speaks first, and the shimmer comes up behind it a moment later. The ring modulator supplies the bronze. The VCF is on the fixed envelope, which takes a third of a second to open and so holds the shimmer back. The ADSR on the VCA is struck at once and dies over several seconds. LFO-2’s sine sways the loudness, as a heavy disc does when it swings.',
    bpm: 60,
    riff: beatRiff('C3*0.5 -*3.5 C3*0.5 -*2.5 G2*0.5 -*0.5'),
    steps: [
      step(
        'osc',
        'Bronze',
        'A triangle and a sawtooth, VCO-2 off the octave.',
        {
          'vco1.wave': 'tri',
          'vco1.range': '8',
          'vco2.wave': 'saw',
          'vco2.range': '4',
          'vco2.pitch': -3.6,
          'vco2.kybd': 'on',
          'vco.sync': 'off',
          'ring.x': 'vco1',
          'ring.y': 'vco2',
          'mixer.vco1': 4.5,
          'mixer.vco1_dest': 'vca',
          'mixer.vco2': 0,
          'mixer.ring': 10,
          'mixer.ring_dest': 'vcf',
        },
        'a deep note with a jangle on it.'
      ),
      step(
        'filter',
        'Hold back the bloom',
        'The VCF low, on the fixed envelope.',
        { 'vcf.cutoff': 4.4, 'vcf.res': 2, 'vcf.env': 'fixed', 'vcf.sens': 7.5 },
        'the jangle arriving late.'
      ),
      step(
        'env',
        'Let it hang',
        'The VCA on the ADSR, with DECAY and RELEASE both at four or five seconds.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0.5,
          'adsr.decay': 8,
          'adsr.sustain': 0,
          'adsr.release': 8,
          'vca.out': 9,
        },
        'a stroke that hangs in the air.'
      ),
      step(
        'amp',
        'Let it swing',
        'LFO-2’s sine on the VCA, slow and shallow.',
        { 'vca.mod_src': 'sine', 'vca.mod': 4, 'lfo2.rate': 4.2, 'lfo2.delay': 0 },
        'bronze, swaying on its rope.'
      ),
    ],
    context: { 'vcf.env': 'The fixed envelope is slow to open, and a gong needs that.' },
    tweaks: [
      tweak('vco2.pitch', 'Ride PITCH (VCO-2) from −5 to −1', 'Another temple, another gong.'),
      tweak('vcf.sens', 'Ride SENS. from 4 to 9', 'A soft beater, then a hard one.'),
    ],
  },
  {
    id: 'sh5-stick-on-a-pipe',
    name: 'Stick on a Pipe',
    ref: 'A stick tapped on a hollow pipe, a tick of noise ringing in two narrow filters',
    artist: 'Junk percussion',
    tags: ['perc', 'bpf', 'wood'],
    level: 1,
    blurb: 'No oscillator at all. The filters are the pipe.',
    how: 'Hit something hollow and it answers with a note, and a fainter, higher one on top. The hit is a tick of white noise, which has every note in it. The VCF on BPF, with RESONANCE high, lets the main one through, and the band-pass filter the one above. With KYBD FOLLOW at 0 the keys do not change either of them. CUTOFF FREQ. does: turn it, and you are holding a longer or a shorter pipe.',
    bpm: 110,
    riff: beatRiff(
      'C4*0.25 -*0.25 C4*0.25 C4*0.25 -*0.5 C4*0.25 -*0.25 C4*0.25 -*0.25 C4*0.25 -*0.25 C4*0.25 C4*0.25 C4*0.5'
    ),
    steps: [
      step(
        'mixer',
        'Only noise',
        'White noise into VCF + BPF, and VCO-1 down.',
        {
          'mixer.vco1': 0,
          'mixer.vco2': 0,
          'noise.colour': 'white',
          'mixer.noise': 10,
          'mixer.noise_dest': 'vcf_bpf',
        },
        'a burst of hiss.'
      ),
      step(
        'filter',
        'The pipe',
        'The VCF on BPF near 800 Hz, just short of ringing by itself. The other filter two octaves above it.',
        {
          'vcf.mode': 'bpf',
          'vcf.cutoff': 5.35,
          'vcf.res': 7.4,
          'vcf.kybd': 0,
          'vcf.sens': 0,
          'bpf.freq': 7.5,
          'bpf.res': 7,
          'bpf.level': 6,
        },
        'a whistling wind on one note.'
      ),
      step(
        'env',
        'The stick',
        'A decay of a fifth of a second.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 3,
          'adsr.sustain': 0,
          'adsr.release': 3,
        },
        'tok.'
      ),
    ],
    context: { 'vcf.cutoff': 'The length of the pipe. The keys only do the hitting.' },
    tweaks: [
      tweak('vcf.cutoff', 'Turn CUTOFF FREQ. between taps, from 4 to 6.5', 'A whole row of pipes.'),
      tweak('vcf.res', 'Lower RESONANCE to 4', 'The pipe turns into a cardboard box.'),
    ],
  },
  {
    id: 'sh5-thumb-tongues',
    name: 'Tongues and Shells',
    ref: 'A thumb piano: a round plucked note, a buzz of loose metal, and a wooden box',
    artist: 'Southern African tradition',
    tags: ['perc', 'ring-mod', 'split', 'tuned'],
    level: 2,
    blurb: 'A clean note, a rattle beside it, and a gourd to put them in.',
    how: 'A mbira player ties shells to the instrument so that it buzzes, as the plain note is thought too clean. So this has three parts on three routes. VCO-2’s triangle goes straight to the VCA: the metal tongue. The ring modulator goes to the band-pass filter: the shells, quiet and in one place. And the VCF is not used at all.',
    bpm: 116,
    riff: beatRiff(
      'G4*0.5 D4*0.25 B4*0.25 G4*0.5 E4*0.5 D5*0.5 B4*0.25 G4*0.25 E4*0.5 D4*0.5 C4*0.5 G4*0.25 E4*0.25 C5*0.5 G4*0.5 D4*0.5 A4*0.25 F#4*0.25 D5*0.5 B4*0.5'
    ),
    steps: [
      step(
        'mixer',
        'The tongue',
        'VCO-2’s triangle at 8′, straight to the VCA.',
        {
          'vco2.wave': 'tri',
          'vco2.range': '8',
          'vco2.pitch': 0,
          'vco2.kybd': 'on',
          'mixer.vco2': 7.5,
          'mixer.vco2_dest': 'vca',
          'mixer.vco1': 0,
        },
        'a round, plain note.'
      ),
      step(
        'mixer',
        'The shells',
        'VCO-1’s square a little sharp at 2′, heard only through the ring modulator, into the BPF.',
        {
          'vco1.wave': 'square',
          'vco1.range': '2',
          'vco1.pitch': 1.3,
          'ring.x': 'vco1',
          'ring.y': 'vco2',
          'mixer.ring': 8.5,
          'mixer.ring_dest': 'bpf',
          'bpf.freq': 7.2,
          'bpf.res': 4,
          'bpf.level': 6,
        },
        'a small, loose buzz.'
      ),
      step(
        'env',
        'The thumb',
        'Quick, and gone in half a second.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 4.3,
          'adsr.sustain': 0,
          'adsr.release': 4.3,
        },
        'plucked iron, in a gourd.'
      ),
    ],
    context: { 'mixer.ring': 'The shells.' },
    tweaks: [
      tweak('mixer.ring', 'Ride RING MOD from 0 to 10', 'No shells, then far too many.'),
      tweak('bpf.freq', 'Lower FREQUENCY to 5.5', 'Bottle tops, in place of shells.'),
    ],
  },
  {
    id: 'sh5-shaker-off-clock',
    name: 'Shaker off the Clock',
    ref: 'A shaker in steady sixteenths that runs for as long as a key is held',
    artist: 'Afrobeat',
    tags: ['perc', 'self-fired', 'noise'],
    level: 2,
    blurb: 'Your arm does not get tired. It is not your arm.',
    how: 'LFO-2 fires the AR in sixteenths, and the AR swings the VCF up through white noise: that is the shake. A small attack gives it the “sh” before the “k”. The ADSR belongs to your key and works the VCA, so you start and stop the player but not the hand. The VCF is on BPF, since a shaker has no low end and not much of a top.',
    bpm: 112,
    riff: beatRiff('C4*4 C4*4'),
    steps: [
      step(
        'mixer',
        'Seeds',
        'White noise alone, into the VCF on BPF.',
        {
          'mixer.vco1': 0,
          'mixer.vco2': 0,
          'noise.colour': 'white',
          'mixer.noise': 10,
          'mixer.noise_dest': 'vcf',
          'vcf.mode': 'bpf',
          'vcf.cutoff': 4.2,
          'vcf.res': 2.5,
        },
        'a dull rush.'
      ),
      step(
        'env',
        'The wrist',
        'TRIG AR on LFO-2, in sixteenths, with a small ATTACK, and the AR on the VCF.',
        {
          'ar.trig_src': 'lfo2',
          'lfo2.rate': lfoFor(112, 0.25),
          'ar.attack': 2.2,
          'ar.release': 1.4,
          'vcf.env': 'ar',
          'vcf.sens': 5.5,
        },
        'shaka, shaka.'
      ),
      step(
        'env',
        'The player',
        'The ADSR on the keys, working the VCA.',
        {
          'adsr.trig_src': 'kybd',
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0.5,
          'adsr.decay': 5,
          'adsr.sustain': 9,
          'adsr.release': 1.5,
        },
        'a shaker you can start and stop.'
      ),
    ],
    context: { 'ar.attack': 'The seeds crossing the gourd before they hit.' },
    tweaks: [
      tweak('ar.attack', 'Ride ATTACK (AR) from 0 to 2.8', 'From a tick to a brush.'),
      tweak('vcf.sens', 'Ride SENS. from 3 to 7', 'The arm swings wider.'),
    ],
  },
  {
    id: 'sh5-tabla-halves',
    name: 'Tabla in Two Halves',
    ref: 'A pair of hand drums, one that slides up under the heel of the hand and one that rings',
    artist: 'North Indian classical',
    tags: ['perc', 'tabla', 'pitch'],
    level: 2,
    blurb: 'The left hand leans in, and the note climbs.',
    how: 'The larger drum of a tabla pair is played by leaning the heel of the hand into the skin after the stroke, so its pitch rises. Most drum patches fall. Here the ADSR on VCO-2 has an ATTACK, so the pitch climbs about four semitones and stays. Held notes slide up. Short ones let go before the climb gets going, and are the smaller drum.',
    bpm: 88,
    riff: beatRiff(
      'C3*0.75 G4*0.25 G4*0.25 C5*0.25 G4*0.5 C3*0.5 C3*0.5 G4*0.25 C5*0.25 G4*0.5 C3*0.75 G4*0.25 G4*0.25 C5*0.25 D3*0.5 G4*0.25 G4*0.25 C5*0.5 G4*1'
    ),
    steps: [
      step(
        'osc',
        'A skin',
        'VCO-2’s triangle at 8′, VCO-1’s an octave up and quiet, for the ring of the rim.',
        {
          'vco2.wave': 'tri',
          'vco2.range': '8',
          'vco2.pitch': 0,
          'mixer.vco2': 9.5,
          'vco1.wave': 'tri',
          'vco1.range': '4',
          'mixer.vco1': 4,
        },
        'a soft, plain tone.'
      ),
      step(
        'env',
        'Lean in',
        'VCO-2’s MOD on ADSR, with an ATTACK of a fifth of a second and a full SUSTAIN.',
        {
          'vco2.mod_src': 'adsr',
          'vco2.mod': 4.1,
          'adsr.attack': 4,
          'adsr.decay': 5,
          'adsr.sustain': 10,
          'adsr.release': 2.6,
        },
        'long notes climbing.'
      ),
      step(
        'amp',
        'Strike it',
        'The VCF and the VCA on the AR, with a quarter-second release, and a tick of noise.',
        {
          'vcf.env': 'ar',
          'vcf.cutoff': 4.2,
          'vcf.res': 3,
          'vcf.sens': 2.4,
          'vca.env': 'ar',
          'vca.hold': 0,
          'ar.attack': 0,
          'ar.release': 3.5,
          'noise.colour': 'pink',
          'mixer.noise': 3,
          'mixer.noise_dest': 'vcf',
        },
        'two drums, two hands.'
      ),
    ],
    context: { 'adsr.attack': 'How soon the hand leans.' },
    tweaks: [
      tweak('vco2.mod', 'Ride MOD (VCO-2) from 2.5 to 6', 'A light hand, then all your weight.'),
      tweak('ar.release', 'Lower RELEASE (AR) to 2.2', 'A dry room and a strict teacher.'),
    ],
  },
  {
    id: 'sh5-never-the-same-hit',
    name: 'Never the Same Hit',
    ref: 'A drum whose tone and pitch are a little different on every stroke',
    artist: 'Broken beat',
    tags: ['perc', 'sample-hold', 'drum'],
    level: 2,
    blurb: 'A drum machine repeats itself. A drummer cannot.',
    how: 'The sample and hold gives out a new random value several times in a beat, and here it goes two ways. A little reaches VCO-1’s pitch, less than a semitone, and rather more reaches the VCF. Whatever it holds when you strike, that hit gets. No two are alike, but they are all plainly the same drum, and that is the secret: keep the changes small.',
    bpm: 96,
    riff: beatRiff(
      'D3*0.5 -*0.25 D3*0.25 A3*0.5 D3*0.25 D3*0.25 -*0.25 D3*0.25 F3*0.5 A3*0.25 D3*0.25 D3*0.5 D3*0.5 -*0.25 D3*0.25 A3*0.5 F3*0.25 D3*0.25 -*0.25 D3*0.25 A3*0.25 F3*0.25 D3*1'
    ),
    steps: [
      step(
        'osc',
        'A drum',
        'VCO-1’s triangle at 16′ with some pink noise, through a resonant VCF.',
        {
          'vco1.wave': 'tri',
          'vco1.range': '16',
          'mixer.vco1': 10,
          'mixer.vco2': 0,
          'noise.colour': 'pink',
          'mixer.noise': 6.5,
          'mixer.noise_dest': 'vcf',
          'vcf.cutoff': 4.4,
          'vcf.res': 4,
          'vcf.sens': 3,
        },
        'a low thud with some skin on it.'
      ),
      step(
        'env',
        'One stroke',
        'A quarter of a second.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 3.5,
          'adsr.sustain': 0,
          'adsr.release': 3.5,
          'vca.out': 9,
        },
        'the same drum, every time. For now.'
      ),
      step(
        'lfo',
        'A different place on the skin',
        'S/H on RANDOM, eight values to the beat, on VCO-1 by a little and on the VCF by more.',
        {
          'sh.src': 'random',
          'sh.time': sampleFor(96, 0.125),
          'sh.lag': 0,
          'vco1.mod_src': 'sh',
          'vco1.mod': 1.8,
          'vcf.mod_src': 'sh',
          'vcf.mod': 3.6,
        },
        'a person.'
      ),
    ],
    context: { 'vcf.mod': 'How careless the drummer is.' },
    tweaks: [
      tweak('vcf.mod', 'Ride MOD (VCF) from 2.6 to 6', 'Careful, casual, falling off the stool.'),
      tweak('vco1.mod', 'Raise MOD (VCO-1) to 5', 'Now it is several drums.'),
    ],
  },
  {
    id: 'sh5-no-hands-kit',
    name: 'Drum Machine, No Hands',
    ref: 'One held key runs a kick on every beat with a different splash of noise on each',
    artist: 'Early electronic music',
    tags: ['perc', 'self-fired', 'sample-hold'],
    level: 3,
    blurb: 'Press a key. Go and make tea.',
    how: 'LFO-2 fires the ADSR once a beat. It drops VCO-2’s pitch, which is the kick, and opens the VCF on some noise, which is the splash. The sample and hold moves the VCF once a beat too, so one splash is a snap and the next a shuffle. Your key fires the AR, which holds the VCA open, so the machine runs only while you hold. A second key moves the kick’s pitch and starts the bar again.',
    bpm: 120,
    riff: beatRiff('C2*4 C2*4'),
    steps: [
      step(
        'env',
        'A clock for the ADSR',
        'TRIG ADSR on LFO-2, one to the beat, with a short decay. The AR stays with the keys, on the VCA.',
        {
          'adsr.trig_src': 'lfo2',
          'lfo2.rate': lfoFor(120, 1),
          'adsr.attack': 0,
          'adsr.decay': 3,
          'adsr.sustain': 0,
          'adsr.release': 1,
          'ar.trig_src': 'kybd',
          'vca.env': 'ar',
          'vca.hold': 0,
          'ar.attack': 0,
          'ar.release': 1,
        },
        'one steady note, while you hold a key.'
      ),
      step(
        'osc',
        'The kick',
        'VCO-2’s triangle at 16′ into the VCF, its MOD on ADSR.',
        {
          'mixer.vco1': 0,
          'vco2.wave': 'tri',
          'vco2.range': '16',
          'vco2.pitch': 5,
          'vco2.mod_src': 'adsr',
          'vco2.mod': 10,
          'mixer.vco2': 10,
          'mixer.vco2_dest': 'vcf',
          'vcf.cutoff': 0,
          'vcf.res': 1,
          'vcf.env': 'adsr',
          'vcf.sens': 8.5,
        },
        'four on the floor.'
      ),
      step(
        'mixer',
        'The splash',
        'White noise beside it, and the VCF’s MOD on S/H, one random value to the beat.',
        {
          'noise.colour': 'white',
          'mixer.noise': 6,
          'mixer.noise_dest': 'vcf',
          'vcf.mod_src': 'sh',
          'vcf.mod': 4.4,
          'sh.src': 'random',
          'sh.time': sampleFor(120, 1),
          'sh.lag': 0,
        },
        'a drummer with one good foot and a wandering hand.'
      ),
    ],
    context: { 'adsr.trig_src': 'On LFO-2 the ADSR drums. The AR only holds the door.' },
    tweaks: [
      tweak('mixer.noise', 'Ride NOISE from 0 to 8', 'Just the kick, then a whole row.'),
      tweak('lfo2.rate', `Raise RATE (LFO-2) to ${lfoFor(120, 0.5)}`, 'Double time. Hold on.'),
    ],
  },
  {
    id: 'sh5-dropped-tray',
    name: 'Dropped Tray',
    ref: 'Glasses breaking: a burst of random high chimes that thins out',
    artist: 'Sound effects',
    tags: ['perc', 'ring-mod', 'sample-hold', 'glass'],
    level: 3,
    blurb: 'Everyone in the restaurant turns round.',
    how: 'The sample and hold runs at fifteen new values a second into VCO-1’s pitch, two octaves each way, and each value is one piece of glass. The ring modulator multiplies it by VCO-2, which does not move, and so every piece rings with odd overtones. The VCF on HPF keeps it to glass and out of the crockery. A decay of a second lets the last pieces settle.',
    bpm: 84,
    riff: beatRiff('C5*2 -*1 C5*1 G5*2 E5*2'),
    steps: [
      step(
        'lfo',
        'Pieces',
        'S/H on RANDOM and very fast, onto VCO-1’s pitch at the top of its range.',
        {
          'sh.src': 'random',
          'sh.time': 7,
          'sh.lag': 0,
          'vco1.mod_src': 'sh',
          'vco1.mod': 9,
          'vco1.wave': 'tri',
          'vco1.range': '2',
        },
        'a mad, bubbling scatter.'
      ),
      step(
        'mixer',
        'Glass',
        'The ring modulator with VCO-2’s square at 2′, and both VCOs down.',
        {
          'vco2.wave': 'square',
          'vco2.range': '2',
          'vco2.pitch': 4.3,
          'vco2.kybd': 'off',
          'vco.sync': 'off',
          'ring.x': 'vco1',
          'ring.y': 'vco2',
          'mixer.vco1': 0,
          'mixer.vco2': 0,
          'mixer.ring': 10,
          'mixer.ring_dest': 'vcf',
        },
        'the scatter turning hard and bright.'
      ),
      step(
        'filter',
        'Nothing heavy',
        'HPF at about 2.5 kHz.',
        { 'vcf.mode': 'hpf', 'vcf.cutoff': 7, 'vcf.res': 3, 'vcf.sens': 0 },
        'glasses, and no plates.'
      ),
      step(
        'env',
        'Let it settle',
        'A second and a bit, from full to nothing.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 6,
          'adsr.sustain': 0,
          'adsr.release': 5,
          'vca.out': 8.5,
        },
        'the last piece, rolling under a table.'
      ),
    ],
    context: { 'vco1.mod': 'The difference between the largest piece and the smallest.' },
    tweaks: [
      tweak('sh.time', 'Ride SAMPLE TIME from 5 to 8.5', 'One glass, then the whole tray.'),
      tweak('vcf.cutoff', 'Lower CUTOFF FREQ. to 5', 'The plates went as well.'),
    ],
  },
  {
    id: 'sh5-three-hands-clapping',
    name: 'Three Hands Clapping',
    ref: 'A loose handclap: a few slaps close together, then the room',
    artist: 'Boogie',
    tags: ['perc', 'clap', 'noise'],
    level: 2,
    blurb: 'Nobody in the studio could clap in time, and that is why it is good.',
    how: 'A handclap record is several people, a little apart. LFO-1 at its fastest makes a new downward slope twenty times a second. On the VCA, that chops the noise into slaps. The ADSR over the top fades them, so you hear three or four before it is gone. LFO-1 starts at the top with each key, so the first slap is always on your finger. The band-pass gives them palms.',
    bpm: 106,
    riff: beatRiff('-*1 C4*0.5 -*1.25 C4*0.25 C4*1'),
    steps: [
      step(
        'mixer',
        'Palms',
        'White noise into VCF + BPF, both around 1 kHz.',
        {
          'mixer.vco1': 0,
          'mixer.vco2': 0,
          'noise.colour': 'white',
          'mixer.noise': 9.5,
          'mixer.noise_dest': 'vcf_bpf',
          'vcf.mode': 'bpf',
          'vcf.cutoff': 5.7,
          'vcf.res': 3,
          'vcf.sens': 0,
          'bpf.freq': 6,
          'bpf.res': 2,
          'bpf.level': 5,
        },
        'a dull rush of air.'
      ),
      step(
        'amp',
        'Several of them',
        'The VCA’s MOD on LFO-1’s sawtooth, both at the top.',
        {
          'lfo1.reverse': 'saw',
          'lfo1.rate': 10,
          'vca.mod_src': 'saw',
          'vca.mod': 10,
        },
        'a rattle of slaps.'
      ),
      step(
        'env',
        'And the room',
        'A third of a second, from full to nothing.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 3.6,
          'adsr.sustain': 0,
          'adsr.release': 3.6,
          'vca.out': 9,
        },
        'a clap, more or less together.'
      ),
    ],
    context: { 'lfo1.rate': 'How far apart the hands are. At 10 they are nearly together.' },
    tweaks: [
      tweak('lfo1.rate', 'Lower RATE (LFO-1) to 7.5', 'They have stopped looking at each other.'),
      tweak('adsr.decay', 'Raise DECAY to 4.6', 'A bigger crowd.'),
    ],
  },
  {
    id: 'sh5-electric-woodpecker',
    name: 'Electric Woodpecker',
    ref: 'Short bursts of a fast hollow knock, on whatever note you hold',
    artist: 'Exotica',
    tags: ['perc', 'self-fired', 'wood'],
    level: 1,
    blurb: 'Hold for a tree. Let go for a rest.',
    how: 'The sample and hold’s clock fires the AR about eleven times a second, and the AR snaps the VCF open and shut. That is the beak. The square wave is the trunk, and the RESONANCE hollows it out. The VCA follows the ADSR, which your key fires, so he pecks for as long as you hold, slightly quieter towards the end of the run.',
    bpm: 100,
    riff: beatRiff('A4*1 -*1 A4*0.5 -*0.5 E4*1 -*1 A4*1.5 -*0.5 D4*1'),
    steps: [
      step(
        'osc',
        'A hollow trunk',
        'VCO-1’s square at 8′ through a low, resonant VCF.',
        {
          'vco1.wave': 'square',
          'vco1.range': '8',
          'mixer.vco1': 9.5,
          'mixer.vco2': 0,
          'vcf.cutoff': 1.5,
          'vcf.res': 6,
          'vcf.sens': 7,
          'vcf.env': 'ar',
        },
        'a dull tap at the start of each note.'
      ),
      step(
        'env',
        'A beak',
        'TRIG AR on S/H, SAMPLE TIME fast, and the shortest RELEASE.',
        { 'ar.trig_src': 'sh', 'sh.time': 6.3, 'ar.attack': 0, 'ar.release': 1 },
        'a rattle of knocks.'
      ),
      step(
        'env',
        'And a bird behind it',
        'The VCA on the ADSR, with a slow fall.',
        {
          'adsr.trig_src': 'kybd',
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 6.4,
          'adsr.sustain': 2,
          'adsr.release': 1.5,
          'vca.out': 9,
        },
        'a burst, then silence, then another.'
      ),
    ],
    context: { 'sh.time': 'How badly he wants that insect.' },
    tweaks: [
      tweak('sh.time', 'Ride SAMPLE TIME from 5 to 7.5', 'From a carpenter to a drill.'),
      tweak('vcf.res', 'Raise RESONANCE to 7.5', 'A hollower tree.'),
    ],
  },
  {
    id: 'sh5-pan-lid-spinning',
    name: 'Pan Lid, Spinning',
    ref: 'A metal lid dropped on a hard floor, ringing as it wobbles round',
    artist: 'Musique concrète',
    tags: ['perc', 'ring-mod', 'metal'],
    level: 2,
    blurb: 'It falls once. It takes its time about stopping.',
    how: 'The ring modulator makes the metal. The wobble is LFO-2’s square on VCO-1’s pitch, a semitone or so, which changes every sum and difference in the ring at once: far more than the pitch itself seems to move. The ADSR takes it from full to nothing in two seconds, and the VCF closes with it, so the lid gets duller as it settles.',
    bpm: 80,
    riff: beatRiff('E4*3 -*1 B3*2 G4*2'),
    steps: [
      step(
        'osc',
        'A lid',
        'A triangle and a square, VCO-2 fixed by KYBD FOLLOW off.',
        {
          'vco1.wave': 'tri',
          'vco1.range': '4',
          'vco2.wave': 'square',
          'vco2.range': '4',
          'vco2.pitch': -1.7,
          'vco2.kybd': 'off',
          'vco.sync': 'off',
          'ring.x': 'vco1',
          'ring.y': 'vco2',
          'mixer.vco1': 0,
          'mixer.vco2': 0,
          'mixer.ring': 10,
        },
        'a sour, steady clang.'
      ),
      step(
        'lfo',
        'Round it goes',
        'VCO-1’s MOD on LFO-2’s square, about nine times a second.',
        { 'vco1.mod_src': 'square', 'vco1.mod': 2.2, 'lfo2.rate': 7.5 },
        'wow-wow-wow-wow.'
      ),
      step(
        'env',
        'Lying down',
        'Two seconds of decay on the VCA and the VCF together.',
        {
          'vcf.cutoff': 4,
          'vcf.res': 2,
          'vcf.sens': 6,
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 6.6,
          'adsr.sustain': 0,
          'adsr.release': 5,
        },
        'a lid, giving up.'
      ),
    ],
    context: { 'vco1.mod': 'How uneven the floor is.' },
    tweaks: [
      tweak(
        'lfo2.rate',
        'Ride RATE (LFO-2) from 5.5 to 10 as it rings',
        'It spins faster the flatter it gets, as they do.'
      ),
      tweak('vco2.pitch', 'Raise PITCH (VCO-2) to 3', 'A smaller pan.'),
    ],
  },
];
