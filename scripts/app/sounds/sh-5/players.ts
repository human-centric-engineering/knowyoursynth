/**
 * The SH-5's instruments (`f-library-blueprint` t-523): brass, strings, winds, keys and one pad. What makes them this
 * synth's is the band-pass filter as a body that keeps its place while the notes move, noise sent its own way as breath
 * and hammer, and the ring modulator for whatever is struck. Songs are in `songs.ts`, effects in `effects.ts`.
 */
import type { SoundSpec } from '@/scripts/app/sounds/lesson-writer';
import { beatRiff } from '@/scripts/app/sounds/riff-songs';
import { lfoFor, step, tweak } from '@/scripts/app/sounds/sh-5/kit';

export const PLAYERS: SoundSpec[] = [
  // ── Brass ──
  {
    id: 'sh5-brass-with-lip',
    name: 'Brass with a Lip',
    ref: 'A solo trumpet whose notes start slightly flat and are lipped up into tune',
    artist: 'Easy listening',
    tags: ['brass', 'bend', '70s'],
    level: 2,
    blurb: 'The player arrives a moment before the note does.',
    how: 'A brass player finds the note with the lips, and you can hear the finding. VCO-2 starts two thirds of a semitone low and the ADSR lifts it to pitch as the VCF opens, so tone and tuning arrive together. VCO-1 is in tune from the start and keeps you from hearing it as a mistake.',
    bpm: 92,
    riff: beatRiff('G4*1 C5*1.5 B4*0.5 A4*1 G4*2 E4*1 F4*1 A4*1 G4*0.5 F4*0.5 D4*1 G4*3 -*2'),
    steps: [
      step(
        'osc',
        'One in tune, one looking for it',
        'Sawtooths at 8′. VCO-2’s PITCH at −0.65, its MOD on ADSR just far enough to undo that.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'mixer.vco1': 7,
          'vco2.wave': 'saw',
          'vco2.range': '8',
          'vco2.pitch': -0.65,
          'vco2.mod_src': 'adsr',
          'vco2.mod': 1.65,
          'vco.sync': 'off',
          'mixer.vco2': 8,
        },
        'two saws that take a moment to agree.'
      ),
      step(
        'env',
        'Find it',
        'An ATTACK of a tenth of a second and a full SUSTAIN, on pitch, tone and loudness together.',
        {
          'adsr.attack': 3,
          'adsr.decay': 5,
          'adsr.sustain': 10,
          'adsr.release': 3,
          'vca.env': 'adsr',
          'vca.hold': 0,
        },
        'each note settling into place.'
      ),
      step(
        'filter',
        'Blow',
        'The VCF low, pushed up a good way by the same ADSR.',
        { 'vcf.cutoff': 4, 'vcf.res': 1.5, 'vcf.kybd': 5, 'vcf.sens': 3.4 },
        'a trumpet, with someone attached.'
      ),
    ],
    context: { 'vco2.pitch': 'How flat he comes in.' },
    tweaks: [
      tweak('adsr.attack', 'Raise ATTACK to 4.6', 'He has not warmed up.'),
      tweak('vcf.sens', 'Ride SENS. from 2 to 4.5', 'From the back row to the front.'),
    ],
  },
  {
    id: 'sh5-horn-across-valley',
    name: 'Horn across the Valley',
    ref: 'A soft, round horn a long way off, with a halo of its own breath',
    artist: 'Late Romantic orchestra',
    tags: ['brass', 'soft', 'formant'],
    level: 1,
    blurb: 'It has already been round one mountain.',
    how: 'A horn is a trumpet with its brightness taken out by a hand in the bell. The VCF does that: low, following the keys, and opened only a little. The band-pass filter holds a small round bump near 450 Hz, about where a horn has one, and that keeps low notes and high notes sounding like the same instrument.',
    bpm: 72,
    riff: beatRiff('F3*1.5 C4*0.5 F4*2 D4*1 C4*3 A#3*1.5 A3*0.5 G3*1 A3*1 F3*4'),
    steps: [
      step(
        'mixer',
        'A plain tube',
        'VCO-1’s sawtooth at 8′ into VCF + BPF.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'mixer.vco1': 8.5,
          'mixer.vco1_dest': 'vcf_bpf',
          'mixer.vco2': 0,
        },
        'a buzz.'
      ),
      step(
        'filter',
        'A hand in the bell',
        'The VCF low, with half KYBD FOLLOW and a small push. The band-pass low and broad.',
        {
          'vcf.cutoff': 4,
          'vcf.res': 1,
          'vcf.kybd': 6,
          'vcf.sens': 1.8,
          'bpf.freq': 3.3,
          'bpf.res': 4,
          'bpf.level': 6,
          'vca.out': 8.5,
        },
        'a round, covered tone.'
      ),
      step(
        'env',
        'Unforced',
        'A soft ATTACK and a soft end.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 3.6,
          'adsr.decay': 5.5,
          'adsr.sustain': 7,
          'adsr.release': 4.2,
        },
        'a horn, over there.'
      ),
    ],
    context: { 'bpf.freq': 'The bell of the horn. It stays where it is.' },
    tweaks: [
      tweak('vcf.sens', 'Raise SENS. to 3.5', 'He turns round and faces you.'),
      tweak('bpf.level', 'Lower LEVEL (BPF) to 0', 'Any old synthesizer, again.'),
    ],
  },
  {
    id: 'sh5-bright-trumpet-bell',
    name: 'Trumpet, Bell Up',
    ref: 'A bold solo trumpet with a hard shine that does not move as the notes do',
    artist: 'Mariachi',
    tags: ['brass', 'formant', 'solo'],
    level: 2,
    blurb: 'Chin up, bell up, windows shaking.',
    how: 'The shine of a trumpet sits near 1.5 kHz whichever note is played. A filter that follows the keys would carry the shine up and down with the tune, and make a synth of it. The band-pass has no way to follow anything, so here it is the bell, and the VCF is the lips. LFO-2’s sine gives the fast, narrow vibrato of the style, after half a second.',
    bpm: 108,
    riff: beatRiff(
      'D5*0.5 D5*0.25 D5*0.25 F#5*1 E5*0.5 D5*0.5 A4*1 B4*0.5 C#5*0.5 D5*0.5 E5*0.5 C#5*0.5 A4*1.5'
    ),
    steps: [
      step(
        'mixer',
        'Metal tube',
        'VCO-1’s narrow pulse at 8′, into VCF + BPF.',
        {
          'vco1.wave': 'pulse',
          'vco1.range': '8',
          'vco1.pw_src': 'manual',
          'vco1.pw': 7.5,
          'mixer.vco1': 9,
          'mixer.vco1_dest': 'vcf_bpf',
          'mixer.vco2': 0,
        },
        'a pinched buzz.'
      ),
      step(
        'filter',
        'Lips and bell',
        'The VCF opened quickly by the ADSR, and the band-pass near 1.5 kHz.',
        {
          'vcf.cutoff': 4.6,
          'vcf.res': 2,
          'vcf.sens': 3,
          'bpf.freq': 5.9,
          'bpf.res': 6,
          'bpf.level': 7,
        },
        'a buzz with a shine on it.'
      ),
      step(
        'env',
        'Tongue it',
        'A fast ATTACK, a small fall, a strong SUSTAIN.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 2.2,
          'adsr.decay': 4,
          'adsr.sustain': 7,
          'adsr.release': 2.4,
        },
        '“ta!”'
      ),
      step(
        'lfo',
        'Vibrato, with pride',
        'LFO-2’s sine on VCO-1, nearly seven a second.',
        { 'vco1.mod_src': 'sine', 'vco1.mod': 1.6, 'lfo2.rate': 6.5, 'lfo2.delay': 1.6 },
        'the long notes shining.'
      ),
    ],
    context: { 'bpf.freq': 'The bell. It never follows the tune.' },
    tweaks: [
      tweak('bpf.freq', 'Lower FREQUENCY to 4.6', 'A cornet, which is rounder about everything.'),
      tweak('bpf.level', 'Ride LEVEL (BPF) from 3 to 10', 'The bell comes up.'),
    ],
  },
  {
    id: 'sh5-parallel-horns',
    name: 'Horns in Parallel',
    ref: 'A two-horn line in fourths, tight and percussive, one key for both players',
    artist: 'Afrobeat',
    tags: ['brass', 'interval', 'funk'],
    level: 1,
    blurb: 'Two horns, one brain.',
    how: 'VCO-2 is tuned a fourth above VCO-1, and the two move together whatever you play. A horn section does the same when it doubles a riff in parallel. The envelopes are short, for stabs, with enough push on the VCF to make each one bark. SYNC on WEAK holds the fourth true, so the pair are always in tune with each other, which is not true of every pair.',
    bpm: 112,
    riff: beatRiff(
      'D4*0.5 -*0.25 D4*0.25 F4*0.5 -*0.5 D4*0.25 C4*0.25 A3*0.5 C4*0.5 D4*0.5 -*1 A3*0.25 C4*0.25 D4*0.5 F4*0.5 G4*0.5 F4*0.5 D4*0.5'
    ),
    steps: [
      step(
        'osc',
        'Two players',
        'Sawtooths at 8′, VCO-2’s PITCH at 5, and SYNC on WEAK.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'saw',
          'vco2.range': '8',
          'vco2.pitch': 5.02,
          'vco.sync': 'weak',
          'mixer.vco1': 8,
          'mixer.vco2': 8,
        },
        'every note, in fourths.'
      ),
      step(
        'filter',
        'Bark',
        'The VCF low, with a strong push.',
        { 'vcf.cutoff': 3.6, 'vcf.res': 2, 'vcf.sens': 4.5 },
        'a quick “bap”.'
      ),
      step(
        'env',
        'Get off it',
        'A short ATTACK, a fast fall and no tail.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 1.8,
          'adsr.decay': 3.8,
          'adsr.sustain': 5,
          'adsr.release': 1.8,
        },
        'a section that has rehearsed.'
      ),
    ],
    context: { 'vco2.pitch': 'The gap between the players.' },
    tweaks: [
      tweak('vco2.pitch', 'Set PITCH (VCO-2) to 3', 'Thirds: a sweeter, softer pair.'),
      tweak('vcf.sens', 'Ride SENS. from 3 to 6', 'They stand up for the last chorus.'),
    ],
  },
  {
    id: 'sh5-castle-gate',
    name: 'Fanfare at the Castle Gate',
    ref: 'A broad, reedy fanfare in octaves, ancient trumpets with no valves',
    artist: 'Costume drama',
    tags: ['brass', 'octaves', 'fanfare'],
    level: 1,
    blurb: 'Somebody important is late.',
    how: 'Old trumpets could play only the notes of one harmonic series, so fanfares are built of octaves, fifths and thirds. Two sawtooths an octave apart, tied by SYNC on STRONG, give the hard, plain edge of several players blowing together. The VCF opens slower than the VCA, so each note swells into its brightness.',
    bpm: 100,
    riff: beatRiff(
      'C4*1 C4*0.5 C4*0.5 G4*1 C4*0.5 E4*0.5 G4*1.5 E4*0.5 C5*2 G4*0.5 G4*0.5 E4*1 C4*0.5 E4*0.5 G4*1 C4*4'
    ),
    steps: [
      step(
        'osc',
        'Players in octaves',
        'Sawtooths at 8′ and 4′ with SYNC on STRONG.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'saw',
          'vco2.range': '4',
          'vco2.pitch': 0,
          'vco.sync': 'strong',
          'mixer.vco1': 8,
          'mixer.vco2': 7,
        },
        'a hard, bright octave.'
      ),
      step(
        'filter',
        'Swell into it',
        'The VCF on the ADSR, with an ATTACK of a fifth of a second.',
        {
          'vcf.env': 'adsr',
          'vcf.cutoff': 3.8,
          'vcf.res': 1.5,
          'vcf.kybd': 5,
          'vcf.sens': 3.6,
          'adsr.attack': 3.8,
          'adsr.decay': 5.5,
          'adsr.sustain': 7,
          'adsr.release': 3,
        },
        'notes that flare.'
      ),
      step(
        'amp',
        'Stand to attention',
        'The VCA on the AR, faster than the filter.',
        { 'vca.env': 'ar', 'vca.hold': 0, 'ar.attack': 1.5, 'ar.release': 2.6 },
        'banners.'
      ),
    ],
    context: { 'adsr.attack': 'How long each note takes to puff its chest out.' },
    tweaks: [
      tweak('adsr.attack', 'Lower ATTACK (ADSR) to 1.5', 'He is here already!'),
      tweak('vco1.range', 'Set RANGE (VCO-1) to 16′', 'Sackbuts at the back.'),
    ],
  },
  {
    id: 'sh5-harmon-mute',
    name: 'Trumpet with a Stem Mute',
    ref: 'A small, buzzing muted trumpet at midnight, all edge and no body',
    artist: 'Cool jazz',
    tags: ['brass', 'high-pass', 'jazz'],
    level: 2,
    blurb: 'He plays with his back to you, and you lean in.',
    how: 'A metal mute with its stem out takes nearly everything from a trumpet but a small bright buzz. That is a high-pass and not a low-pass job, which is why it is a hard sound for most synths of this age. HPF takes the body out, and the band-pass adds the tinny ring of the mute itself. Keep the vibrato for the end of a note, or leave it out.',
    bpm: 62,
    riff: beatRiff('D4*0.5 F4*0.5 A4*2.5 G4*0.5 F4*1 E4*3 C4*0.5 E4*0.5 G4*2 F4*1 D4*4'),
    steps: [
      step(
        'mixer',
        'A trumpet',
        'VCO-1’s sawtooth at 8′ into VCF + BPF.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'mixer.vco1': 9,
          'mixer.vco1_dest': 'vcf_bpf',
          'mixer.vco2': 0,
        },
        'a bare buzz.'
      ),
      step(
        'filter',
        'The mute',
        'The VCF on HPF, following the keys, and the band-pass near 1.8 kHz.',
        {
          'vcf.mode': 'hpf',
          'vcf.cutoff': 6.2,
          'vcf.res': 3,
          'vcf.kybd': 6,
          'vcf.sens': 0,
          'bpf.freq': 6.3,
          'bpf.res': 7,
          'bpf.level': 5,
        },
        'a wasp with a broken heart.'
      ),
      step(
        'env',
        'Half a breath',
        'A soft ATTACK and a slow fade while held.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 2.8,
          'adsr.decay': 7,
          'adsr.sustain': 5,
          'adsr.release': 3.4,
          'ctrl.porta_mode': 'variable',
          'ctrl.porta_time': 0.8,
        },
        'one lamp, one table.'
      ),
      step(
        'lfo',
        'Only at the end',
        'LFO-2’s sine on VCO-1, small, held back nearly two seconds.',
        { 'vco1.mod_src': 'sine', 'vco1.mod': 1.1, 'lfo2.rate': 5.2, 'lfo2.delay': 4.2 },
        'the longest notes giving way.'
      ),
    ],
    context: { 'vcf.mode': 'HPF: the mute takes away the body and leaves the buzz.' },
    tweaks: [
      tweak('vcf.mode', 'Set the VCF to LPF', 'The mute comes out.'),
      tweak('bpf.level', 'Ride LEVEL (BPF) from 0 to 8', 'The mute pushed further in.'),
    ],
  },
  // ── Strings ──
  {
    id: 'sh5-cello-with-body',
    name: 'Cello, with Its Box',
    ref: 'A bowed cello with a wooden body, so that some notes bloom and others are dry',
    artist: 'Baroque',
    tags: ['strings', 'formant', 'bowed'],
    level: 2,
    blurb: 'The strings are the player’s. The box has opinions of its own.',
    how: 'A cello’s box rings more at some pitches than others, and that is why two notes side by side can sound so unlike. The band-pass filter is the box: a bump near 250 Hz that never moves. Notes that put a harmonic on it bloom. The VCF is the string, following the keys. LFO-2’s sine is the left hand, and it waits a moment.',
    bpm: 66,
    riff: beatRiff(
      'G2*0.5 D3*0.5 B3*0.5 A3*0.5 B3*0.5 D3*0.5 B3*1 G2*0.5 E3*0.5 C4*0.5 B3*0.5 C4*0.5 E3*0.5 C4*1 G2*0.5 F#3*0.5 C4*0.5 B3*0.5 C4*0.5 F#3*0.5 C4*1 G2*0.5 G3*0.5 B3*0.5 A3*0.5 B3*0.5 G3*0.5 D3*1'
    ),
    steps: [
      step(
        'mixer',
        'A bowed string',
        'VCO-1’s sawtooth at 8′, into VCF + BPF.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'mixer.vco1': 9,
          'mixer.vco1_dest': 'vcf_bpf',
          'mixer.vco2': 0,
        },
        'a buzz.'
      ),
      step(
        'filter',
        'String and box',
        'The VCF half open and following the keys, and the band-pass low.',
        {
          'vcf.cutoff': 5,
          'vcf.res': 1,
          'vcf.kybd': 6,
          'vcf.sens': 1,
          'bpf.freq': 2,
          'bpf.res': 5,
          'bpf.level': 8,
        },
        'a box round the buzz.'
      ),
      step(
        'env',
        'The bow',
        'A tenth of a second to bite, and a little fall.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 3,
          'adsr.decay': 5.5,
          'adsr.sustain': 7,
          'adsr.release': 3.6,
        },
        'a bow, turning round.'
      ),
      step(
        'lfo',
        'The left hand',
        'LFO-2’s sine on VCO-1, small, after half a second.',
        { 'vco1.mod_src': 'sine', 'vco1.mod': 1.2, 'lfo2.rate': 5.4, 'lfo2.delay': 1.8 },
        'warmth on the long notes.'
      ),
    ],
    context: { 'bpf.freq': 'The size of the box.' },
    tweaks: [
      tweak('bpf.freq', 'Raise FREQUENCY to 3.6', 'A viola, or a cello for a child.'),
      tweak('bpf.level', 'Lower LEVEL (BPF) to 0', 'Strings nailed to a plank.'),
    ],
  },
  {
    id: 'sh5-two-pulses-ensemble',
    name: 'Section from Two Pulses',
    ref: 'A string section out of two moving pulse waves, broad and slow',
    artist: 'Philadelphia soul',
    tags: ['strings', 'pwm', '70s'],
    level: 2,
    blurb: 'Two oscillators, both moving. Count the violins if you like.',
    how: 'A section is many players, none of them quite together. VCO-1’s width is swept by LFO-2’s triangle, and that alone sounds like two or three. VCO-2’s follows the ADSR, whose slow ATTACK thins it as the note swells. So the two never shift at the same moment, and a long note is never quite the same twice.',
    bpm: 100,
    riff: beatRiff('A4*3 C5*1 B4*2 G4*2 A4*3 E5*1 D5*4'),
    steps: [
      step(
        'osc',
        'Some of the players',
        'VCO-1’s pulse at 8′, its width on LFO-2’s triangle, about twice in three seconds.',
        {
          'vco1.wave': 'pulse',
          'vco1.range': '8',
          'vco1.pw_src': 'tri',
          'vco1.pw': 7.5,
          'lfo2.rate': 2.8,
          'mixer.vco1': 8,
        },
        'a shimmering reed.'
      ),
      step(
        'osc',
        'And the rest',
        'VCO-2’s pulse, a little sharp, its width on the ADSR.',
        {
          'vco2.wave': 'pulse',
          'vco2.range': '8',
          'vco2.pitch': 0.09,
          'vco2.pw_src': 'adsr',
          'vco2.pw': 7.5,
          'vco.sync': 'off',
          'mixer.vco2': 8,
        },
        'a wide, shifting tone.'
      ),
      step(
        'env',
        'Bows together, nearly',
        'A third of a second to arrive and one to leave.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 4.7,
          'adsr.decay': 6,
          'adsr.sustain': 7,
          'adsr.release': 5.2,
          'vcf.cutoff': 6.6,
          'vcf.res': 0.5,
          'vcf.kybd': 4,
          'vcf.sens': 0,
        },
        'a section, sitting up.'
      ),
    ],
    context: { 'vco1.pw': 'How far apart the players are.' },
    tweaks: [
      tweak('lfo2.rate', 'Raise RATE (LFO-2) to 4.5', 'More players, less rehearsal.'),
      tweak('vcf.cutoff', 'Ride CUTOFF FREQ. from 5 to 8', 'The conductor’s left hand.'),
    ],
  },
  {
    id: 'sh5-fiddle-open-string',
    name: 'Fiddle with an Open String',
    ref: 'A dance tune on a fiddle with the open string ringing beside it',
    artist: 'Old-time',
    tags: ['strings', 'drone', 'folk'],
    level: 1,
    blurb: 'One string for the tune, and one because it is there.',
    how: 'Fiddlers let the bow catch the next string, open, and it drones along under the tune. VCO-2 with KYBD FOLLOW off is an open string: it stays on its A whatever the left hand is up to. Some notes agree with it and some rub, and the rub is the style. The band-pass filter gives them both the same wooden box.',
    bpm: 112,
    riff: beatRiff(
      'A4*0.5 B4*0.25 C#5*0.25 E5*0.5 C#5*0.25 B4*0.25 A4*0.5 F#4*0.25 E4*0.25 F#4*0.5 A4*0.5 B4*0.5 C#5*0.25 B4*0.25 A4*0.25 F#4*0.25 E4*0.5 F#4*0.25 A4*0.25 B4*0.25 C#5*0.25 A4*1'
    ),
    steps: [
      step(
        'osc',
        'The open string',
        'VCO-2’s sawtooth at 8′, KYBD FOLLOW off, PITCH down three semitones to A below the tune.',
        {
          'vco2.wave': 'saw',
          'vco2.range': '8',
          'vco2.pitch': -3,
          'vco2.kybd': 'off',
          'vco.sync': 'off',
          'mixer.vco2': 5.5,
          'mixer.vco2_dest': 'vcf_bpf',
          'mixer.vco1': 0,
        },
        'one A, on every key.'
      ),
      step(
        'osc',
        'The tune',
        'VCO-1’s sawtooth at 8′, louder.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'mixer.vco1': 8.5,
          'mixer.vco1_dest': 'vcf_bpf',
        },
        'a tune leaning on a drone.'
      ),
      step(
        'filter',
        'One box for both',
        'The VCF three quarters open, and the band-pass near 1 kHz.',
        {
          'vcf.cutoff': 6.4,
          'vcf.res': 1,
          'vcf.sens': 0,
          'bpf.freq': 5,
          'bpf.res': 5,
          'bpf.level': 5,
        },
        'gut, rosin and pine.'
      ),
      step(
        'env',
        'Short bows',
        'A quick bite and a quick stop.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 2,
          'adsr.decay': 4,
          'adsr.sustain': 7,
          'adsr.release': 2.2,
        },
        'a porch, on a Saturday.'
      ),
    ],
    context: { 'vco2.kybd': 'Off: nobody’s finger is on that string.' },
    tweaks: [
      tweak('mixer.vco2', 'Ride VCO-2 from 2 to 8', 'The bow leans over on to the open string.'),
      tweak('vco2.pitch', 'Set PITCH (VCO-2) to 4', 'The open E in place of the A.'),
    ],
  },
  {
    id: 'sh5-trembling-bows',
    name: 'Trembling Bows',
    ref: 'Tense tremolo strings that start as a whisper and lean in',
    artist: 'Suspense film scores',
    tags: ['strings', 'tremolo', 'film'],
    level: 2,
    blurb: 'Do not go into the cellar.',
    how: 'A tremolo is a bow going back and forth as fast as it can, so the loudness flutters and the pitch does not. LFO-2’s sine does it on the VCA. DELAY TIME would hold that sine back, so it is at 0: the flutter must be there from the first instant. The slow part is the ADSR, which swells the note over a second and opens the VCF with it. HPF would be colder. LPF is closer to your neck.',
    bpm: 76,
    riff: beatRiff('E4*4 F4*4 D#4*4 E4*3 B4*1'),
    steps: [
      step(
        'osc',
        'A few players',
        'Sawtooths at 8′, a tenth of a semitone apart.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'saw',
          'vco2.range': '8',
          'vco2.pitch': 0.1,
          'vco.sync': 'off',
          'mixer.vco1': 8,
          'mixer.vco2': 8,
        },
        'a plain, broad tone.'
      ),
      step(
        'amp',
        'As fast as they can',
        'The VCA’s MOD on LFO-2’s sine, deep, nearly ten a second, with no delay.',
        { 'vca.mod_src': 'sine', 'vca.mod': 8, 'lfo2.rate': 7.7, 'lfo2.delay': 0 },
        'the tone shivering.'
      ),
      step(
        'env',
        'Leaning in',
        'An ATTACK of more than a second, on the VCA and the VCF together.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 7,
          'adsr.decay': 5,
          'adsr.sustain': 9,
          'adsr.release': 4.6,
          'vcf.cutoff': 4.4,
          'vcf.res': 1.5,
          'vcf.sens': 3.4,
        },
        'something at the bottom of the steps.'
      ),
    ],
    context: { 'lfo2.delay': 'At 0, because a tremolo does not wait its turn.' },
    tweaks: [
      tweak('vcf.sens', 'Ride SENS. from 1.5 to 5', 'It has reached the third step.'),
      tweak('lfo2.rate', 'Raise RATE (LFO-2) to 9', 'It has heard you.'),
    ],
  },
  {
    id: 'sh5-bass-section-bows',
    name: 'Double Basses, Bows Down',
    ref: 'Low orchestral basses digging in, with the scrape of rosin on top',
    artist: 'Symphonic',
    tags: ['strings', 'split', 'low'],
    level: 2,
    blurb: 'You feel the floor first and the note second.',
    how: 'What you hear of a double bass across a hall is mostly scrape. So the scrape has its own route: white noise into the band-pass filter, near 1.8 kHz, where rosin lives. The note goes through the VCF, dark. A shared ADSR starts both slowly, as heavy strings do, and the scrape is only loud enough to notice when you take it away.',
    bpm: 80,
    riff: beatRiff('E2*1.5 E2*0.5 G2*1 A2*1 B2*2 E2*1 D2*1 C2*1.5 C2*0.5 E2*1 G2*1 B1*4'),
    steps: [
      step(
        'osc',
        'Heavy strings',
        'Sawtooths at 8′ and 16′, a hair apart, into the VCF.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'mixer.vco1': 8,
          'mixer.vco1_dest': 'vcf',
          'vco2.wave': 'saw',
          'vco2.range': '16',
          'vco2.pitch': 0.05,
          'vco.sync': 'off',
          'mixer.vco2': 7,
          'mixer.vco2_dest': 'vcf',
        },
        'a deep, moving buzz.'
      ),
      step(
        'filter',
        'Across a hall',
        'The VCF low, with a slight push.',
        { 'vcf.cutoff': 4.4, 'vcf.res': 1.5, 'vcf.sens': 1.4 },
        'the same, from the balcony.'
      ),
      step(
        'mixer',
        'Rosin',
        'White noise into the BPF, high, with LEVEL low.',
        {
          'noise.colour': 'white',
          'mixer.noise': 8,
          'mixer.noise_dest': 'bpf',
          'bpf.freq': 6.3,
          'bpf.res': 3,
          'bpf.level': 3,
        },
        'a scrape on top.'
      ),
      step(
        'env',
        'Dig in',
        'A slow bite, and a firm hold.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 3.4,
          'adsr.decay': 5,
          'adsr.sustain': 7,
          'adsr.release': 3.4,
        },
        'eight people leaning on wood.'
      ),
    ],
    context: { 'mixer.noise': 'The rosin. Easy to overdo.' },
    tweaks: [
      tweak('mixer.noise', 'Ride NOISE from 0 to 10', 'Old strings, then no strings, only bow.'),
      tweak('vcf.cutoff', 'Raise CUTOFF FREQ. to 6', 'You have been moved to the front row.'),
    ],
  },
  {
    id: 'sh5-viola-double-stop',
    name: 'Viola, Two Strings at Once',
    ref: 'A slow viola line in open fifths, dusky and slightly rough',
    artist: 'Estonian minimalism',
    tags: ['strings', 'fifth', 'sync'],
    level: 1,
    blurb: 'Two strings, one bow, and a great deal of silence.',
    how: 'A string player can bow two strings together, and a fifth is the easiest pair, as the strings are tuned that way. VCO-2 is the upper string. SYNC on WEAK keeps it true to the lower, as a good player’s ear would, so there is no beating to hide behind. Play slowly and leave gaps as long as the notes.',
    bpm: 54,
    riff: beatRiff('A3*3 -*1 C4*2 B3*2 A3*3 -*1 G3*4'),
    steps: [
      step(
        'osc',
        'Two strings, a fifth apart',
        'VCO-1’s sawtooth at 8′. VCO-2’s at 4′ with PITCH nearly five semitones down, and SYNC on WEAK.',
        {
          'vco1.wave': 'saw',
          'vco1.range': '8',
          'vco2.wave': 'saw',
          'vco2.range': '4',
          'vco2.pitch': -4.95,
          'vco.sync': 'weak',
          'mixer.vco1': 8,
          'mixer.vco2': 6.5,
        },
        'a bare, still fifth.'
      ),
      step(
        'filter',
        'Dusk',
        'The VCF part closed, with a small push.',
        { 'vcf.cutoff': 5.2, 'vcf.res': 1.5, 'vcf.kybd': 4, 'vcf.sens': 1.2 },
        'the same fifth, at evening.'
      ),
      step(
        'env',
        'One long bow',
        'Slow to start, slow to stop.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 5,
          'adsr.decay': 6,
          'adsr.sustain': 7,
          'adsr.release': 5.4,
        },
        'a note that begins from nothing.'
      ),
    ],
    context: { 'vco.sync': 'WEAK is the player’s ear.' },
    tweaks: [
      tweak('mixer.vco2', 'Lower VCO-2 to 0', 'One string. Lonelier still.'),
      tweak('vcf.sens', 'Raise SENS. to 3', 'More bow.'),
    ],
  },
  // ── Winds ──
  {
    id: 'sh5-panpipe-breath',
    name: 'Panpipe, Real Breath',
    ref: 'A panpipe with a breathy chiff on each note, the breath tuned by a filter of its own',
    artist: 'Andean folk',
    tags: ['wind', 'noise', 'split', 'folk'],
    level: 2,
    blurb: 'Half of it is the note. The other half is what missed the pipe.',
    how: 'Breath over a pipe is noise, and a pipe tunes it. So the noise goes through the VCF on BPF with full KYBD FOLLOW, which moves the breath to whatever note you play. The ADSR kicks the VCF up at the start, for the chiff. The note itself is VCO-2’s triangle, straight to the VCA, clean. Two routes, and you can mix the breath against the note as you like.',
    bpm: 88,
    riff: beatRiff(
      'E4*0.5 G4*0.5 A4*1.5 B4*0.5 D5*0.5 B4*0.5 A4*1.5 G4*0.5 E4*0.5 G4*0.5 E4*0.5 D4*0.5 E4*3.5'
    ),
    steps: [
      step(
        'mixer',
        'The note',
        'VCO-2’s triangle at 8′, straight to the VCA.',
        {
          'mixer.vco1': 0,
          'vco2.wave': 'tri',
          'vco2.range': '8',
          'vco2.pitch': 0,
          'vco2.kybd': 'on',
          'mixer.vco2': 6.5,
          'mixer.vco2_dest': 'vca',
        },
        'a round, plain note.'
      ),
      step(
        'filter',
        'The breath, in tune',
        'White noise into the VCF on BPF, set to the note, with KYBD FOLLOW at 10.',
        {
          'noise.colour': 'white',
          'mixer.noise': 8,
          'mixer.noise_dest': 'vcf',
          'vcf.mode': 'bpf',
          'vcf.cutoff': 4.7,
          'vcf.res': 5.5,
          'vcf.kybd': 10,
        },
        'air that follows the tune.'
      ),
      step(
        'env',
        'The chiff',
        'The ADSR falling quickly on the VCF, and the AR on the VCA.',
        {
          'vcf.env': 'adsr',
          'vcf.sens': 2.6,
          'adsr.attack': 0,
          'adsr.decay': 3,
          'adsr.sustain': 0,
          'adsr.release': 2,
          'vca.env': 'ar',
          'vca.hold': 0,
          'ar.attack': 2.2,
          'ar.release': 3,
        },
        '“tchoo”.'
      ),
    ],
    context: { 'mixer.noise': 'How well he aims.' },
    tweaks: [
      tweak('mixer.noise', 'Ride NOISE from 5 to 10', 'A good player, then a cold morning.'),
      tweak('vcf.sens', 'Raise SENS. to 4', 'More chiff than pipe.'),
    ],
  },
  {
    id: 'sh5-clarinet-chalumeau',
    name: 'Clarinet, Low Register',
    ref: 'A dark, woody clarinet from the bottom of its range',
    artist: 'Klezmer',
    tags: ['wind', 'square', 'glide'],
    level: 1,
    blurb: 'It laughs, but it has been crying.',
    how: 'A clarinet’s pipe favours the odd harmonics, and a square wave has only the odd ones, so half the work is done by one switch. The rest is wood and manners: the VCF part closed and following the keys, a little pink breath through the band-pass, and PORTAMENTO for the scoops. The style wants the pitch bent into and out of notes, so use the lever.',
    bpm: 104,
    riff: beatRiff(
      'D4*1 D#4*0.5 F#4*0.5 G4*1 F#4*0.5 D#4*0.5 D4*1.5 C4*0.5 D4*2 A3*0.5 D4*0.5 D#4*0.5 F#4*0.5 G4*0.5 A4*0.5 F#4*0.5 D#4*0.5 D4*4'
    ),
    steps: [
      step(
        'osc',
        'Odd harmonics',
        'VCO-1’s square at 8′.',
        { 'vco1.wave': 'square', 'vco1.range': '8', 'mixer.vco1': 8.5, 'mixer.vco2': 0 },
        'most of a clarinet.'
      ),
      step(
        'filter',
        'Wood',
        'The VCF part closed, with half KYBD FOLLOW and a small push.',
        { 'vcf.cutoff': 5, 'vcf.res': 1, 'vcf.kybd': 5, 'vcf.sens': 1.6 },
        'a darker, rounder reed.'
      ),
      step(
        'mixer',
        'Breath',
        'A little pink noise into the band-pass.',
        {
          'noise.colour': 'pink',
          'mixer.noise': 6,
          'mixer.noise_dest': 'bpf',
          'bpf.freq': 6.2,
          'bpf.res': 2,
          'bpf.level': 3,
        },
        'air round the reed.'
      ),
      step(
        'env',
        'Scoops',
        'A soft ATTACK, and a short PORTAMENTO.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 2.6,
          'adsr.decay': 5,
          'adsr.sustain': 8,
          'adsr.release': 2.4,
          'ctrl.porta_mode': 'variable',
          'ctrl.porta_time': 1,
        },
        'notes that slide in sideways.'
      ),
    ],
    context: { 'vco1.wave': 'The square: odd harmonics only, as in the pipe.' },
    tweaks: [
      tweak(
        'vco1.wave',
        'Set VCO-1 to PULSE with PULSE WIDTH at 7',
        'An oboe has sat down in his chair.'
      ),
      tweak('ctrl.porta_time', 'Raise PORTAMENTO TIME to 1.8', 'He has had another drink.'),
    ],
  },
  {
    id: 'sh5-comic-bassoon',
    name: 'Bassoon with a Limp',
    ref: 'A dry, comic bassoon walking about on short notes',
    artist: 'Animated film scores',
    tags: ['wind', 'formant', 'comic'],
    level: 1,
    blurb: 'It has lost its hat and is trying to look as if it has not.',
    how: 'A bassoon has a strong resonance near 500 Hz, whatever note it plays, and that nasal “aw” is most of its character. The band-pass filter holds it there. VCO-1’s narrow pulse is the double reed. The notes are short, with air between them, and the ADSR falls quickly enough to make each one a small hop.',
    bpm: 116,
    riff: beatRiff(
      'C3*0.5 -*0.5 G2*0.5 -*0.5 C3*0.5 D3*0.5 D#3*0.5 -*0.5 F3*0.5 D3*0.5 B2*0.5 G2*0.5 C3*1 -*1'
    ),
    steps: [
      step(
        'mixer',
        'Two reeds',
        'VCO-1’s narrow pulse at 8′, into VCF + BPF.',
        {
          'vco1.wave': 'pulse',
          'vco1.range': '8',
          'vco1.pw_src': 'manual',
          'vco1.pw': 7,
          'mixer.vco1': 9.5,
          'mixer.vco1_dest': 'vcf_bpf',
          'mixer.vco2': 0,
        },
        'a pinched buzz.'
      ),
      step(
        'filter',
        '“Aw”',
        'The band-pass near 500 Hz, loud, and the VCF low behind it.',
        {
          'bpf.freq': 3.5,
          'bpf.res': 6,
          'bpf.level': 9,
          'vcf.cutoff': 4.6,
          'vcf.res': 1,
          'vcf.sens': 1,
          'vca.out': 8.5,
        },
        'a grumpy nose.'
      ),
      step(
        'env',
        'Hop',
        'A quick ATTACK and a third of a second’s fall.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 1.6,
          'adsr.decay': 4,
          'adsr.sustain': 3,
          'adsr.release': 1.8,
        },
        'a tiptoe, badly done.'
      ),
    ],
    context: { 'bpf.freq': 'The “aw”. It stays put while the tune hops.' },
    tweaks: [
      tweak('bpf.freq', 'Raise FREQUENCY to 5', 'An English horn, with no sense of humour.'),
      tweak('adsr.decay', 'Raise DECAY to 6', 'It has found the hat, and is singing.'),
    ],
  },
  // ── Keys ──
  {
    id: 'sh5-tubular-bells',
    name: 'Tubular Bells, Far End',
    ref: 'An orchestral chime: a hammer, a clang of several notes, and a long clear hum',
    artist: 'Symphonic',
    tags: ['keys', 'ring-mod', 'bell'],
    level: 2,
    blurb: 'You hear three notes. The tube is only sure about one of them.',
    how: 'A chime’s overtones do not line up as a string’s do, and the ear guesses a note from them. The ring modulator gives such a set from two triangles. It goes through the VCF, which the AR closes in about a second once the key is up, so the clang dies first. VCO-2 goes straight to the VCA underneath and lasts far longer. Any long bell does this: it gets simpler as it fades.',
    bpm: 66,
    riff: beatRiff('E4*2 C4*2 D4*2 G3*2 G3*2 D4*2 E4*2 C4*2'),
    steps: [
      step(
        'osc',
        'The tube’s own note',
        'VCO-2’s triangle at 4′, straight to the VCA.',
        {
          'vco2.wave': 'tri',
          'vco2.range': '4',
          'vco2.pitch': 0,
          'vco2.kybd': 'on',
          'vco.sync': 'off',
          'mixer.vco2': 6,
          'mixer.vco2_dest': 'vca',
          'mixer.vco1': 0,
        },
        'a plain high note.'
      ),
      step(
        'mixer',
        'The clang',
        'VCO-1’s triangle at 2′, nearly four semitones flat, times VCO-2, into the VCF.',
        {
          'vco1.wave': 'tri',
          'vco1.range': '2',
          'vco1.pitch': -3.8,
          'ring.x': 'vco1',
          'ring.y': 'vco2',
          'mixer.ring': 10,
          'mixer.ring_dest': 'vcf',
        },
        'metal round the note.'
      ),
      step(
        'filter',
        'The clang dies first',
        'The VCF shut, opened by the AR, which falls in about a second once the key is up.',
        {
          'vcf.cutoff': 2.5,
          'vcf.res': 0,
          'vcf.env': 'ar',
          'vcf.sens': 7,
          'ar.attack': 0,
          'ar.release': 5.6,
        },
        'a clang on each note.'
      ),
      step(
        'env',
        'The tube goes on',
        'Four seconds on the VCA, held or not.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 7.8,
          'adsr.sustain': 0,
          'adsr.release': 7.8,
        },
        'a chime across a hall. Play it short.'
      ),
    ],
    context: { 'ar.release': 'How long the clang lasts after you lift.' },
    tweaks: [
      tweak(
        'vco1.pitch',
        'Ride PITCH (VCO-1) from −5 to −2',
        'Different tubes, and some of them cracked.'
      ),
      tweak('mixer.ring', 'Ride RING MOD from 3 to 10', 'A soft beater, then a hammer.'),
    ],
  },
  {
    id: 'sh5-electric-piano-tine',
    name: 'Electric Piano, One Hand',
    ref: 'A mellow electric piano with a short metal tine at the front of each note',
    artist: 'Smooth soul',
    tags: ['keys', 'ring-mod', 'split', '70s'],
    level: 2,
    blurb: 'A hammer, a tine, and a tone bar. Three parts, three routes.',
    how: 'An electric piano strikes a thin metal rod joined to a heavier bar. The rod pings and is gone, and the bar sings. The bar here is VCO-1’s triangle, straight to the VCA. The rod is the ring modulator, high up, through a VCF that the ADSR shuts at once. LFO-2’s sine on the VCA is the tremolo knob on the front.',
    bpm: 78,
    riff: beatRiff(
      'G4*0.5 A#4*0.5 D5*1 C5*0.5 A#4*0.5 F4*1 D#4*0.5 G4*0.5 A#4*1 A4*0.5 F4*0.5 D4*1'
    ),
    steps: [
      step(
        'mixer',
        'The bar',
        'VCO-1’s triangle at 8′, straight to the VCA.',
        {
          'vco1.wave': 'tri',
          'vco1.range': '8',
          'mixer.vco1': 6.8,
          'mixer.vco1_dest': 'vca',
          'mixer.vco2': 0,
        },
        'a soft, round note.'
      ),
      step(
        'mixer',
        'The rod',
        'VCO-2’s triangle at 2′, off the octave, times VCO-1, into the VCF.',
        {
          'vco2.wave': 'tri',
          'vco2.range': '2',
          'vco2.pitch': 5,
          'vco2.kybd': 'on',
          'vco.sync': 'off',
          'ring.x': 'vco1',
          'ring.y': 'vco2',
          'mixer.ring': 10,
          'mixer.ring_dest': 'vcf',
        },
        'a ping that will not go away.'
      ),
      step(
        'filter',
        'Hush the rod',
        'The VCF shut, and thrown open for a quarter of a second by the ADSR.',
        {
          'vcf.cutoff': 1,
          'vcf.res': 0,
          'vcf.env': 'adsr',
          'vcf.sens': 8.5,
          'adsr.attack': 0,
          'adsr.decay': 3.2,
          'adsr.sustain': 0,
          'adsr.release': 2,
        },
        'a tink at the front of the note.'
      ),
      step(
        'amp',
        'The tremolo knob',
        'The VCA on the AR, and LFO-2’s sine on its MOD.',
        {
          'vca.env': 'ar',
          'vca.hold': 0,
          'ar.attack': 0,
          'ar.release': 3.4,
          'vca.mod_src': 'sine',
          'vca.mod': 4,
          'lfo2.rate': 5.2,
          'lfo2.delay': 0,
        },
        'late, warm and slightly seasick.'
      ),
    ],
    context: { 'mixer.ring': 'How hard you hit it.' },
    tweaks: [
      tweak('mixer.ring', 'Ride RING MOD from 4 to 10', 'Soft fingers, then a point to make.'),
      tweak('vca.mod', 'Raise MOD (VCA) to 7', 'The knob goes all the way round.'),
    ],
  },
  {
    id: 'sh5-clavichord',
    name: 'Clavichord in a Small Room',
    ref: 'A tiny, private keyboard, a brass blade on a string, with a shiver in the held notes',
    artist: 'Early keyboard music',
    tags: ['keys', 'high-pass', 'early'],
    level: 1,
    blurb: 'Quiet enough that you could play it while someone was asleep.',
    how: 'A clavichord strikes the string with a brass blade that stays against it, so a player who rocks the key can make the note tremble. No other old keyboard can. LFO-2’s sine is the rocking finger, late and small. The VCF is on HPF, as the instrument has almost no bass, and the ADSR lets each note fall away like a small voice in a large chair.',
    bpm: 84,
    riff: beatRiff(
      'A4*0.5 E4*0.5 F4*0.5 C5*0.5 B4*0.5 G#4*0.5 A4*1 C5*0.5 A4*0.5 D5*0.5 F4*0.5 E4*0.5 D4*0.5 E4*1 C4*0.5 E4*0.5 A4*0.5 G4*0.5 F4*0.5 D5*0.5 B4*1 C5*0.5 B4*0.5 A4*0.5 G#4*0.5 A4*2'
    ),
    steps: [
      step(
        'osc',
        'Brass on a string',
        'VCO-1’s narrow pulse at 8′.',
        {
          'vco1.wave': 'pulse',
          'vco1.range': '8',
          'vco1.pw_src': 'manual',
          'vco1.pw': 7,
          'mixer.vco1': 8.5,
          'mixer.vco2': 0,
        },
        'a thin, wiry tone.'
      ),
      step(
        'filter',
        'A very small box',
        'The VCF on HPF, following the keys.',
        { 'vcf.mode': 'hpf', 'vcf.cutoff': 5, 'vcf.res': 2, 'vcf.kybd': 6, 'vcf.sens': 0 },
        'the same wire, with no floor under it.'
      ),
      step(
        'env',
        'It fades at once',
        'A fall of about a second and a half, and a short stop.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 6,
          'adsr.sustain': 0,
          'adsr.release': 2.6,
          'vca.out': 8.5,
        },
        'a plucked, private voice.'
      ),
      step(
        'lfo',
        'Rock the key',
        'LFO-2’s sine on VCO-1, small, after a third of a second.',
        { 'vco1.mod_src': 'sine', 'vco1.mod': 1.5, 'lfo2.rate': 5.6, 'lfo2.delay': 0.9 },
        'a tremble in the last note.'
      ),
    ],
    context: { 'vco1.mod': 'The finger, rocking.' },
    tweaks: [
      tweak('vco1.mod', 'Raise MOD (VCO-1) to 2.8', 'Far too much feeling for the period.'),
      tweak('vcf.cutoff', 'Lower CUTOFF FREQ. to 3', 'A larger box: a spinet.'),
    ],
  },
  {
    id: 'sh5-two-rank-organ',
    name: 'Organ with Two Ranks',
    ref: 'A small pipe organ, a flute rank and a reed rank drawn separately',
    artist: 'Village church',
    tags: ['keys', 'split', 'organ'],
    level: 1,
    blurb: 'Two stops, a loose pedal, and a hymn at walking pace.',
    how: 'An organist draws stops, and each stop is a row of pipes with its own box. Here VCO-1 is the flute rank: a triangle, straight to the VCA. VCO-2 is the reed rank, a narrow pulse an octave up through the band-pass filter. Their sliders are the stops. The notes do not fade, as a pipe does not. SYNC on STRONG keeps the ranks in tune.',
    bpm: 76,
    riff: beatRiff(
      'G4*1 B4*0.5 A4*0.5 G4*1 D4*1 E4*1 G4*1 F#4*2 G4*1 A4*1 B4*0.5 C5*0.5 B4*1 A4*2 G4*2'
    ),
    steps: [
      step(
        'mixer',
        'Draw the flutes',
        'VCO-1’s triangle at 8′, its switch on VCA.',
        {
          'vco1.wave': 'tri',
          'vco1.range': '8',
          'mixer.vco1': 7.5,
          'mixer.vco1_dest': 'vca',
          'mixer.vco2': 0,
        },
        'one soft, round row of pipes.'
      ),
      step(
        'mixer',
        'Draw the reeds',
        'VCO-2’s narrow pulse at 4′, SYNC on STRONG, into the BPF near 1 kHz.',
        {
          'vco2.wave': 'pulse',
          'vco2.range': '4',
          'vco2.pw_src': 'manual',
          'vco2.pw': 6.5,
          'vco2.pitch': 0,
          'vco.sync': 'strong',
          'mixer.vco2': 9,
          'mixer.vco2_dest': 'bpf',
          'bpf.freq': 5.2,
          'bpf.res': 3,
          'bpf.level': 8,
        },
        'a bright row on top.'
      ),
      step(
        'env',
        'Wind, on and off',
        'The VCA on the AR, soft at each end by a hair.',
        { 'vca.env': 'ar', 'vca.hold': 0, 'ar.attack': 1.6, 'ar.release': 2.4 },
        'a cold church on a warm day.'
      ),
    ],
    context: { 'bpf.level': 'The reed stop, pulled out as far as you like.' },
    tweaks: [
      tweak('bpf.level', 'Ride LEVEL (BPF) from 0 to 10', 'The last verse.'),
      tweak('vco1.range', 'Set RANGE (VCO-1) to 16′', 'The pedal has come unstuck.'),
    ],
  },
  {
    id: 'sh5-steel-pan',
    name: 'Steel Pan, Quay Side',
    ref: 'A steel pan: a bright metal blip that rounds off at once into a sunny note',
    artist: 'Calypso',
    tags: ['keys', 'ring-mod', 'latin'],
    level: 2,
    blurb: 'It used to hold oil.',
    how: 'A pan’s note is tuned with its octave and is full of small metal beats round it. VCO-2 is an octave up and a hair sharp, so the ring modulator gives the note itself again, and its third harmonic, both slightly off and both wavering. That is the shimmer. The ADSR shuts the VCF quickly over it, so the metal is gone in a moment and the note is left.',
    bpm: 108,
    riff: beatRiff(
      'C5*0.5 E5*0.5 G5*0.75 E5*0.25 F5*0.5 A4*0.5 C5*1 D5*0.5 B4*0.5 G4*0.75 B4*0.25 C5*0.5 E5*0.5 C5*1'
    ),
    steps: [
      step(
        'osc',
        'The note and its octave',
        'A triangle at 8′ and another at 4′, a hair sharp.',
        {
          'vco1.wave': 'tri',
          'vco1.range': '8',
          'vco2.wave': 'tri',
          'vco2.range': '4',
          'vco2.pitch': 0.12,
          'vco2.kybd': 'on',
          'vco.sync': 'off',
          'mixer.vco1': 8,
          'mixer.vco1_dest': 'vca',
          'mixer.vco2': 5,
          'mixer.vco2_dest': 'vcf',
        },
        'a round, sweet tone.'
      ),
      step(
        'mixer',
        'Oil drum',
        'RING MOD up, into the VCF.',
        {
          'ring.x': 'vco1',
          'ring.y': 'vco2',
          'mixer.ring': 10,
          'mixer.ring_dest': 'vcf',
        },
        'a waver of metal round it.'
      ),
      step(
        'env',
        'A rubber beater',
        'Half a second on the VCA, and the VCF shutting with it.',
        {
          'vcf.cutoff': 4.6,
          'vcf.res': 3,
          'vcf.kybd': 6,
          'vcf.sens': 4,
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0.3,
          'adsr.decay': 4.6,
          'adsr.sustain': 0,
          'adsr.release': 4.4,
          'vca.out': 8.5,
        },
        'a sunny, slightly bent note.'
      ),
    ],
    context: { 'vco2.pitch': 'The dent in the drum. Keep it small.' },
    tweaks: [
      tweak('vco2.pitch', 'Raise PITCH (VCO-2) to 0.4', 'It fell off the lorry.'),
      tweak('mixer.ring', 'Ride RING MOD from 4 to 10', 'More drum.'),
    ],
  },
  {
    id: 'sh5-musette',
    name: 'Accordion by the River',
    ref: 'A sweet, trembling accordion, two reeds tuned slightly apart on purpose',
    artist: 'French musette',
    tags: ['keys', 'detuned', 'reed'],
    level: 1,
    blurb: 'It is out of tune by exactly the right amount.',
    how: 'A musette accordion sounds two reeds for every key, one of them tuned sharp on purpose, and the beat between them is the tremble. VCO-2 is a fifth of a semitone up, which beats about four or five times a second in the middle of the keyboard, and faster as you go up, as the real one does. No LFO is involved. The band-pass is the wooden case.',
    bpm: 138,
    riff: beatRiff(
      'E4*1 A4*1 C5*1 B4*1.5 A4*0.5 G#4*1 A4*2 E4*1 C4*3 D4*1 F4*1 A4*1 G#4*1.5 F4*0.5 E4*1 A4*5 -*1'
    ),
    steps: [
      step(
        'osc',
        'Two reeds',
        'Narrow pulses at 8′, VCO-2’s PITCH at 0.2, and SYNC off.',
        {
          'vco1.wave': 'pulse',
          'vco1.range': '8',
          'vco1.pw_src': 'manual',
          'vco1.pw': 5,
          'vco2.wave': 'pulse',
          'vco2.range': '8',
          'vco2.pw_src': 'manual',
          'vco2.pw': 5,
          'vco2.pitch': 0.2,
          'vco.sync': 'off',
          'mixer.vco1': 7,
          'mixer.vco1_dest': 'vcf_bpf',
          'mixer.vco2': 7,
          'mixer.vco2_dest': 'vcf_bpf',
        },
        'a sweet tremble.'
      ),
      step(
        'filter',
        'The case',
        'The VCF three quarters open, and the band-pass broad, near 800 Hz.',
        {
          'vcf.cutoff': 6.6,
          'vcf.res': 0.5,
          'vcf.sens': 0,
          'bpf.freq': 4.5,
          'bpf.res': 3,
          'bpf.level': 5,
        },
        'reeds in a box.'
      ),
      step(
        'env',
        'The bellows',
        'The VCA on the AR, quick, with a small swell.',
        { 'vca.env': 'ar', 'vca.hold': 0, 'ar.attack': 2.4, 'ar.release': 2.2 },
        'a waltz, two streets back from the water.'
      ),
    ],
    context: { 'vco2.pitch': 'The tuner’s taste. Paris likes it wide.' },
    tweaks: [
      tweak(
        'vco2.pitch',
        'Ride PITCH (VCO-2) from 0.08 to 0.35',
        'From a concert hall to a street corner.'
      ),
      tweak('vco.sync', 'Set SYNC to WEAK', 'The tremble stops, and so does the romance.'),
    ],
  },
  {
    id: 'sh5-prepared-piano',
    name: 'Screws in the Piano',
    ref: 'A piano with bolts between its strings, each key a different thud or clank',
    artist: 'Avant-garde',
    tags: ['keys', 'ring-mod', 'bpf', 'prepared'],
    level: 3,
    blurb: 'The composer has been in with a box of hardware.',
    how: 'Put a bolt between two strings and that key stops being a note. The next key, with a bit of rubber, is something else again. VCO-2 with KYBD FOLLOW off does this for the whole keyboard at once: the ring modulator’s product is new on each key. The thud is noise through the band-pass. The string that is left is VCO-1, dull and quiet. Do not play scales. Choose keys for their sound.',
    bpm: 90,
    riff: beatRiff(
      'C4*0.5 F#3*0.25 C4*0.25 A#4*0.5 D3*0.5 G4*0.25 C#4*0.25 F#3*0.5 C4*1 A#4*0.25 A#4*0.25 D3*0.5 E4*0.5 C#4*0.5 F#3*0.5 G4*0.5 D3*1'
    ),
    steps: [
      step(
        'osc',
        'What is left of the string',
        'VCO-1’s sawtooth at 8′, low in the mixer.',
        { 'vco1.wave': 'saw', 'vco1.range': '8', 'mixer.vco1': 5, 'mixer.vco1_dest': 'vcf' },
        'a dull pluck, once the envelope is in.'
      ),
      step(
        'mixer',
        'Bolts',
        'VCO-2’s square at 4′, KYBD FOLLOW off, into the ring modulator with VCO-1.',
        {
          'vco2.wave': 'square',
          'vco2.range': '4',
          'vco2.pitch': -2.3,
          'vco2.kybd': 'off',
          'vco.sync': 'off',
          'mixer.vco2': 0,
          'ring.x': 'vco1',
          'ring.y': 'vco2',
          'mixer.ring': 9,
          'mixer.ring_dest': 'vcf',
        },
        'a new clank on each key.'
      ),
      step(
        'mixer',
        'Rubber',
        'Pink noise into the band-pass, low.',
        {
          'noise.colour': 'pink',
          'mixer.noise': 8,
          'mixer.noise_dest': 'bpf',
          'bpf.freq': 2.4,
          'bpf.res': 4,
          'bpf.level': 8,
        },
        'a thud under the clank.'
      ),
      step(
        'env',
        'Hammers',
        'A fall of a third of a second, on the VCA and the VCF.',
        {
          'vcf.cutoff': 3.6,
          'vcf.res': 3,
          'vcf.sens': 4.5,
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 0,
          'adsr.decay': 4,
          'adsr.sustain': 0,
          'adsr.release': 3.6,
        },
        'a piano that has become a small orchestra.'
      ),
    ],
    context: { 'vco2.kybd': 'Off, so no two keys have been given the same bolt.' },
    tweaks: [
      tweak('vco2.pitch', 'Ride PITCH (VCO-2) from −6 to 6', 'Another box of hardware.'),
      tweak('mixer.ring', 'Lower RING MOD to 4', 'Someone has taken most of them out.'),
    ],
  },
  {
    id: 'sh5-wet-finger-glass',
    name: 'Wet Finger on Glass',
    ref: 'A glass rubbed to singing, slow to start, pure, with a faint squeak of skin',
    artist: 'Gothic chamber music',
    tags: ['keys', 'glass', 'split', 'ambient'],
    level: 2,
    blurb: 'It was once said to drive people mad. It is only a glass.',
    how: 'Rubbed glass takes a moment to speak and is then almost a pure tone. VCO-2’s triangle at 4′ is the glass, straight to the VCA. The finger is white noise through the VCF on BPF, narrow and following the keys two octaves up, so the squeak is in tune with the note. LFO-2’s sine turns the bowl round, a little louder, a little softer.',
    bpm: 63,
    riff: beatRiff('E5*2 C5*1 A4*3 B4*1 G#4*1 A4*4'),
    steps: [
      step(
        'mixer',
        'The glass',
        'VCO-2’s triangle at 4′, straight to the VCA.',
        {
          'mixer.vco1': 0,
          'vco2.wave': 'tri',
          'vco2.range': '4',
          'vco2.pitch': 0,
          'vco2.kybd': 'on',
          'mixer.vco2': 7.5,
          'mixer.vco2_dest': 'vca',
        },
        'a pure, high note.'
      ),
      step(
        'filter',
        'The finger',
        'White noise into the VCF on BPF, narrow, with full KYBD FOLLOW.',
        {
          'noise.colour': 'white',
          'mixer.noise': 4.8,
          'mixer.noise_dest': 'vcf',
          'vcf.mode': 'bpf',
          'vcf.cutoff': 5.7,
          'vcf.res': 7,
          'vcf.kybd': 10,
          'vcf.sens': 0,
        },
        'a squeak that is nearly a note.'
      ),
      step(
        'env',
        'Slow to speak',
        'Half a second to start and two to finish.',
        {
          'vca.env': 'adsr',
          'vca.hold': 0,
          'adsr.attack': 5.2,
          'adsr.decay': 5,
          'adsr.sustain': 9,
          'adsr.release': 6.4,
        },
        'a glass, waking up.'
      ),
      step(
        'lfo',
        'The bowl goes round',
        'LFO-2’s sine on the VCA, slow and small.',
        { 'vca.mod_src': 'sine', 'vca.mod': 3.5, 'lfo2.rate': 4, 'lfo2.delay': 0 },
        'a note that turns.'
      ),
    ],
    context: { 'mixer.noise': 'The finger. A wetter one squeaks less.' },
    tweaks: [
      tweak('mixer.noise', 'Ride NOISE from 2 to 9', 'From water to a dry thumb.'),
      tweak('vcf.res', 'Lower RESONANCE to 4', 'Less squeak, more breath.'),
    ],
  },
  // ── A pad ──
  {
    id: 'sh5-slow-eclipse',
    name: 'Slow Eclipse',
    ref: 'A wide, dark interval that brightens over a whole bar and closes again after you leave',
    artist: 'Cosmic ambient',
    tags: ['pad', 'fifth', 'pwm', 'ambient'],
    level: 1,
    blurb: 'It gets dark in the middle of the day, and the birds stop.',
    how: 'This synth plays one key at a time, so a pad has to come from the two oscillators and from time. VCO-1’s pulse is swept slowly by LFO-2, and VCO-2 holds a fifth above it. The VCF is on the ADSR, whose ATTACK takes two seconds, while the VCA’s AR is up in under one. So first there is a shape, and then the light comes round the edge of it.',
    bpm: 60,
    riff: beatRiff('D3*8 A#2*4 C3*4'),
    steps: [
      step(
        'osc',
        'A wide interval',
        'VCO-1’s pulse at 8′, swept by LFO-2’s triangle. VCO-2’s sawtooth a fifth above.',
        {
          'vco1.wave': 'pulse',
          'vco1.range': '8',
          'vco1.pw_src': 'tri',
          'vco1.pw': 8,
          'lfo2.rate': lfoFor(60, 4),
          'vco2.wave': 'saw',
          'vco2.range': '4',
          'vco2.pitch': -5,
          'vco.sync': 'off',
          'mixer.vco1': 8,
          'mixer.vco2': 6.5,
        },
        'a broad, turning fifth.'
      ),
      step(
        'env',
        'The light comes round',
        'The VCF low, on an ADSR that takes two seconds to rise.',
        {
          'vcf.env': 'adsr',
          'vcf.cutoff': 3,
          'vcf.res': 2.5,
          'vcf.sens': 4,
          'adsr.attack': 7.9,
          'adsr.decay': 7,
          'adsr.sustain': 5,
          'adsr.release': 7,
        },
        'a slow dawn, at noon.'
      ),
      step(
        'amp',
        'But the shape is there first',
        'The VCA on the AR, up in half a second, with four to leave.',
        { 'vca.env': 'ar', 'vca.hold': 0, 'ar.attack': 5.4, 'ar.release': 7.8 },
        'a dark disc, and then its edge.'
      ),
    ],
    context: { 'adsr.attack': 'How long the light takes.' },
    tweaks: [
      tweak('vcf.sens', 'Ride SENS. from 2 to 6', 'Partial, then total.'),
      tweak('vco2.pitch', 'Set PITCH (VCO-2) to −7', 'A fourth. The birds do not like it.'),
    ],
  },
];
