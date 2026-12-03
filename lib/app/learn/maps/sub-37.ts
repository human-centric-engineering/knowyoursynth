import { lessonStart, selector, type LessonMap, type MapLinks } from '@/lib/app/learn/lesson-map';

/**
 * The lesson on the Moog Sub 37 (`f-learn` t-382). It plays OSC 1, and lacks one of the lesson's ideas: a filter
 * modulation switch. Each MOD bus sends its source to the cutoff by FILTER AMT, which is the route and the depth at once.
 *
 * - **WAVE is a knob**, sweeping triangle, sawtooth, square and a narrowing pulse at 0, 3.3, 6.7 and 10, so a lesson
 *   wave is a place on it. The pulse narrows from square to 20% at the end of the knob, so the wide pulse (the Model
 *   D's 30% duty) sits at 8.9 and the narrow is the knob's end, the narrowest it has (the Model D's is 14%).
 * - **OCTAVE runs 16' to 2'**: there is no 32'.
 * - **The LFO is MOD 2's.** MOD 1's depth is the mod wheel's as the Sub 37 ships (its MOD WHEEL depth at 100 %), so
 *   with the wheel at rest it does nothing; MOD 2's is always there. `base` keeps MOD 2's SOURCE on LFO 2's triangle,
 *   its other amounts at 0, and MOD 1 at 0 throughout. The lesson reads the LFO as on the filter only on the triangle,
 *   the wave it draws: on another SOURCE the cutoff still moves, but the drawing is not of it.
 * - **KB TRACK is a knob** that follows the keys exactly at half way (1:1) and twice as far at the top (2:1), so the
 *   lesson's key tracking is 5, and a knob within 0.5 of it reads as on.
 * - **The envelopes' knobs have two pages.** KNOB SHIFT turns them into DELAY, HOLD, VEL AMT and KB TRACK. `base` keeps
 *   it off, so the close-ups show ATTACK, DECAY, SUSTAIN and RELEASE, the only ones the map names.
 * - **GLIDE has an ON button** as well as TIME. `base` lights it, so the lesson's glide is TIME alone: at 0 none.
 *
 * EG AMT and MOD 2's FILTER AMT turn either way from their centres; the lesson's amount and LFO depth are their right
 * halves, and left of centre reads as 0. The mixer has a level and a lit
 * button for each source, as the Model D's has a level and a rocker. The sounds are the Model D's (`maps/model-d.ts`)
 * carried over through the two engines' curves: the same cutoff in Hz (both CUTOFF knobs run 20 Hz to 20 kHz, so the
 * Sub 37's is the Model D's plus 5), the same envelope times in seconds, resonance on the engine's common scale (the
 * Sub 37's rings on its own past 7), and EG AMT for its eight octaves at +5 to the Model D's 8.5 at 10. The attacks the
 * Model D gives as 0 are 0 here, and a release the Model D switches off is RELEASE at 0. The Pad plays a triangle, the
 * nearest wave to the shark tooth. Listening is still to do.
 */

/** WAVE's places for the lesson's waves. */
const WAVE = { tri: 0, saw: 10 / 3, sq: 20 / 3, wide: 80 / 9, narrow: 10 } as const;

/** MOD 2 sending LFO 2's triangle, the smooth sweep the lesson draws; FILTER AMT then carries it to the cutoff. */
const LFO_ROUTE = { 'mod2.source': 'triangle' };

/**
 * Every sound starts from this: OSC 1 alone into the 24 dB filter (the sub oscillator, OSC 2 and the feedback channel
 * down), no MultiDrive, no duo mode or sync, both mod buses moving nothing and MOD 2's depth all its own (no
 * controller claims a share of it), KNOB SHIFT off with nothing on the shifted
 * knobs, no looping or latched envelope, GLIDE on at no time, the arpeggiator off.
 */
const QUIET = {
  'mixer.sub': 0,
  'mixer.osc2': 0,
  'mixer.fbext': 0,
  'osc.duo': false,
  'osc2.hardSync': false,
  'vcf.slope': '-24',
  'drive.amount': 0,
  'mod1.pitchAmt': 0,
  'mod1.filterAmt': 0,
  'mod1.modAmt': 0,
  'mod2.pitchAmt': 0,
  'mod2.modAmt': 0,
  'mod2.wheelDepth': 0,
  'mod2.velDepth': 0,
  'mod2.atDepth': 0,
  'mod2.ctrl4Depth': 0,
  ...LFO_ROUTE,
  'lfo2.hiRange': false,
  'lfo2.sync': false,
  'lfo2.kbReset': false,
  'lfo2.kbTrack': 0,
  'env.knobShift': false,
  'envF.delay': 0,
  'envF.hold': 0,
  'envF.velAmt': 0,
  'envF.kbTrack': 0,
  'envF.loop': false,
  'envF.latch': false,
  'envA.delay': 0,
  'envA.hold': 0,
  'envA.velAmt': 0,
  'envA.kbTrack': 0,
  'envA.loop': false,
  'envA.latch': false,
  'glide.on': true,
  'arp.on': false,
};

const LINKS: MapLinks = {
  wave: {
    control: 'osc1.wave',
    // The square, wide and narrow sit closer together than the rest; where two are near enough, the nearest wins. From
    // where the panel's readout says square (5.9) the whole pulse end reads as a pulse. The tolerance reaches a little
    // into the blends either side of the sawtooth; their middles (about 1.2–2.2 and 4.5–5.5) read as none.
    near: 1.15,
    options: {
      tri: { 'osc1.wave': WAVE.tri },
      saw: { 'osc1.wave': WAVE.saw },
      sq: { 'osc1.wave': WAVE.sq },
      wide: { 'osc1.wave': WAVE.wide },
      narrow: { 'osc1.wave': WAVE.narrow },
    },
  },
  range: selector('osc1.octave', { '16': "16'", '8': "8'", '4': "4'", '2': "2'" }),
  knobs: {
    cutoff: { control: 'vcf.cutoff', at: [0, 10] },
    emphasis: { control: 'vcf.resonance', at: [0, 10] },
    amount: { control: 'vcf.egAmt', at: [0, 5] },
    filterAttack: { control: 'envF.attack', at: [0, 10] },
    filterDecay: { control: 'envF.decay', at: [0, 10] },
    filterSustain: { control: 'envF.sustain', at: [0, 10] },
    loudAttack: { control: 'envA.attack', at: [0, 10] },
    loudDecay: { control: 'envA.decay', at: [0, 10] },
    loudSustain: { control: 'envA.sustain', at: [0, 10] },
  },
  release: {
    filterRelease: { kind: 'knob', control: 'envF.release', on: 7, off: 0 },
    loudRelease: { kind: 'knob', control: 'envA.release', on: 7, off: 0 },
  },
  more: {
    oscLevel: { control: 'mixer.osc1', at: [0, 10] },
    oscOn: { control: 'mixer.osc1On', on: true, off: false },
    noise: { control: 'mixer.noise', at: [0, 10] },
    noiseOn: { control: 'mixer.noiseOn', on: true, off: false },
    lfoRate: { control: 'lfo2.rate', at: [0, 10] },
    lfoDepth: { control: 'mod2.filterAmt', at: [0, 5] },
    lfoRoute: LFO_ROUTE,
    glide: { control: 'glide.time', at: [0, 10] },
    // 1:1 is mid-travel, so a knob turned by hand to about half way reads as on.
    keyTrack: [{ control: 'vcf.kbTrack', on: 5, off: 0, near: 0.5 }],
  },
};

/** One sound: OSC 1's wave and octave, the filter, the FILTER envelope and the AMP envelope, A D S R. */
const sound = (
  wave: keyof typeof WAVE,
  octave: "16'" | "8'" | "4'",
  cutoff: number,
  res: number,
  amount: number,
  envF: [number, number, number, number],
  envA: [number, number, number, number]
) => ({
  'osc1.wave': WAVE[wave],
  'osc1.octave': octave,
  'vcf.cutoff': cutoff,
  'vcf.resonance': res,
  'vcf.egAmt': amount,
  'envF.attack': envF[0],
  'envF.decay': envF[1],
  'envF.sustain': envF[2],
  'envF.release': envF[3],
  'envA.attack': envA[0],
  'envA.decay': envA[1],
  'envA.sustain': envA[2],
  'envA.release': envA[3],
});

export const sub37Map: LessonMap = {
  synthId: 'sub-37',
  ...LINKS,
  absent: {
    lfoToFilter: {
      why: 'No switch: MOD 2’s FILTER AMT is both. With its SOURCE on the triangle, the wave the lesson draws, turned right of centre LFO 2 moves the cutoff; at the centre it does not.',
    },
  },
  base: lessonStart(LINKS, QUIET),
  sounds: {
    bass: sound('saw', "16'", 3.4, 1.5, 2.1, [0, 7.1, 3, 7.1], [0, 6.9, 10, 6.9]),
    acid: sound('sq', "8'", 2.8, 6.4, 3.7, [0, 6.5, 0, 6.5], [0, 6.9, 8, 0]),
    pluck: sound('saw', "4'", 4, 2.2, 3.2, [0, 6.3, 0, 6.3], [0, 7, 0, 7]),
    pad: sound('tri', "8'", 4.6, 1.1, 1.6, [8.5, 8.4, 6, 8.4], [8.9, 8.4, 10, 8.4]),
    wow: sound('sq', "16'", 2.6, 4.5, 4, [7.3, 7.4, 1, 7.4], [0, 7.2, 10, 7.2]),
  },
  crops: {
    oscbank: {
      // OSC 1's row, the top of the OSCILLATORS section.
      areas: ['osc'],
      rect: { x: 1578, y: 8, w: 408, h: 270 },
      settings: ['range', 'wave'],
      caption: 'OSC 1’s OCTAVE and WAVE knobs, the top row of the OSCILLATORS.',
    },
    filter: {
      areas: ['filter'],
      settings: ['cutoff', 'emphasis'],
      caption: 'CUTOFF, the big knob, and RESONANCE below it on the left.',
    },
    contours: {
      areas: ['filter', 'env'],
      settings: [
        'filterAttack',
        'filterDecay',
        'filterSustain',
        'filterRelease',
        'loudAttack',
        'loudDecay',
        'loudSustain',
        'loudRelease',
        'amount',
      ],
      caption:
        'EG AMT at the foot of the filter, then the ENVELOPE GENERATORS: FILTER on top, AMP below, with KNOB SHIFT off.',
    },
    loudness: {
      // The AMP envelope's row, the lower half of the ENVELOPE GENERATORS.
      areas: ['env'],
      rect: { x: 2664, y: 470, w: 794, h: 314 },
      settings: ['loudAttack', 'loudDecay', 'loudSustain', 'loudRelease'],
      caption: 'The lower row, A, is the AMP envelope.',
    },
    mixer: {
      areas: ['mixer'],
      settings: ['oscLevel', 'noise'],
      caption:
        'The MIXER: a level and a lit button for each source, OSC 1, SUB 1, OSC 2, NOISE and FDBK/EXT IN.',
    },
    controllers: {
      areas: ['glide', 'mod1', 'mod2'],
      settings: ['lfoRate', 'lfoDepth', 'lfoToFilter', 'glide'],
      caption:
        'GLIDE’s TIME on the left, then MOD 2: LFO 2 RATE and MOD 2 SOURCE at the top, FILTER AMT below.',
    },
    voice: {
      areas: ['filter'],
      settings: ['keyTrack', 'emphasis', 'cutoff', 'amount'],
      caption: 'KB TRACK is the filter’s bottom right knob.',
    },
  },
  where: {
    stages: 'OSC 1, the filter, the AMP envelope',
    octave: 'OCTAVE on OSC 1',
    waves: 'WAVE on OSC 1',
    filter: 'CUTOFF, then RESONANCE',
    contour: 'EG AMT, then the FILTER envelope knobs',
    fade: 'The AMP envelope knobs, the lower row',
  },
  meters: { filter: 'env1', loud: 'env2' },
  copy: {
    stations: { osc: 'OSC 1', filter: 'Filter', amp: 'AMP envelope' },
    envelopes: { filter: 'filter envelope', loud: 'amp envelope' },
    octave:
      "The Sub 37 counts in organ-pipe feet, 16' to 2': 16' is an octave below 8'. There is no 32'.",
    osc: 'There are two oscillators and a sub oscillator. Learn on OSC 1: lit and up in the mixer, the others down. WAVE sweeps smoothly between its waves rather than switching them; the lesson sets one place at a time.',
    env: 'Two envelope generators with all four knobs, FILTER above AMP. RELEASE is a knob of its own; the lesson’s switch turns it up, or down to nothing so the note stops dead. KNOB SHIFT gives the knobs other jobs, so keep it off.',
    release: 'Release on',
    mixer:
      'Each source has a level knob and its own lit button, so you can keep a level set and drop the source in and out. Past 5 a level drives the filter harder.',
    lfo: 'No “LFO to filter” switch. MOD 2’s SOURCE picks the LFO’s wave, LFO 2 RATE its speed, and FILTER AMT how far it moves the cutoff. MOD 1 works the same way, but only with the mod wheel up.',
    voice: [
      'Hold a note and raise RESONANCE slowly. Listen for a thin whistle on top.',
      'Set EG AMT to its centre, so only CUTOFF sets the whistle’s pitch.',
      'Switch OSC 1 out of the mixer with its lit button. The whistle is now the whole sound.',
      'Turn KB TRACK to half way. The cutoff then moves an octave for every octave you play, so the whistle plays in tune.',
      'Leave a touch of NOISE in the mixer for a breathy, flute-like edge.',
    ],
    labels: {
      osc: 'OSC 1',
      emphasis: 'Resonance',
      amount: 'EG amt',
      envAmount: 'EG amt',
      depth: 'Filter amt',
      toFilter: 'Filter amt',
    },
  },
};
