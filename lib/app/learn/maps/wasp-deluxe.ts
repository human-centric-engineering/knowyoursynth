import { lessonStart, selector, type LessonMap, type MapLinks } from '@/lib/app/learn/lesson-map';

/**
 * The lesson on the Behringer WASP Deluxe (`f-learn` t-379), which copies Electronic Dream Plant's Wasp.
 *
 * The lesson plays OSC 1. Its waves are a sawtooth and a square whose WIDTH % thins it to a pulse; there is no
 * triangle. Its two envelopes are the panel's two, each with a job of its own:
 * - **VCA ENV**, the loudness: ATTACK, DECAY and SUSTAIN LEVEL. There is no release knob: DECAY also sets the fade
 *   after the key is let go, so the lesson's release switch is marked absent, always on. SUSTAIN fully down is
 *   REPEAT, so the lesson's sustain runs from just above it.
 * - **CONTROL ENV**, the filter, through FILTER CONTROL: ATTACK and DECAY only. It falls whether the key is held or
 *   not, so the lesson's filter sustain is marked absent (always 0), and so is its release switch.
 * The filter follows the keys by a fixed amount, with no control (`keyTrack` absent). FILTER CONTROL and the control
 * oscillator's FILTER CONTROL turn either way from 0; the lesson uses their clockwise half. The control oscillator
 * (CONTROL OSC) is the LFO, and its FILTER CONTROL knob its route and depth at once.
 *
 * The sounds are the Model D's (`maps/model-d.ts`) carried over through the two engines' curves: the same cutoff in
 * Hz (lowered by the phrase's distance below middle C for this filter's half key tracking), the same envelope times
 * in seconds, Q for its filter, FILTER CONTROL for its 7 octaves on a 1.4-power curve. Where the Model D's filter
 * contour holds at a sustain (the bass, the pad, the "wow"), the CONTROL ENV cannot, so FREQ is raised by the octaves
 * that sustain held open. There is no triangle or shark tooth, so the Pad plays a sawtooth.
 */

/** The control oscillator's sine, the smooth sweep the lesson draws. */
const LFO_ROUTE = { 'ctrl.wave': 'sine' };

/**
 * Every sound starts from this: OSC 1 alone into a low-pass filter (OSC 2 off, nothing fed back through EXT), the
 * control oscillator moving nothing, the control envelope starting at once (DELAY just above REPEAT), HOLD off.
 */
const QUIET = {
  'osc2.wave': 'off',
  'mix.osc2': 0,
  'mix.ext': 0,
  'ctrl.pitchMod': 0,
  ...LFO_ROUTE,
  'vcf.mode': 'lo',
  'cenv.delay': 0.5,
  'vca.hold': false,
  'pitch.bend': 0,
};

/** OSC 1's square at a width (50 % is square). */
const square = (width: number) => ({ 'osc1.wave': 'square', 'osc1.width': width });

const LINKS: MapLinks = {
  wave: {
    control: 'osc1.wave',
    near: 7.9,
    options: {
      saw: { 'osc1.wave': 'saw' },
      sq: square(50),
      wide: square(30),
      narrow: square(14),
    },
  },
  range: selector('osc1.ft', { '32': '32', '16': '16', '8': '8', '4': '4', '2': '2' }),
  knobs: {
    cutoff: { control: 'vcf.freq', at: [0, 10] },
    emphasis: { control: 'vcf.q', at: [0, 10] },
    amount: { control: 'vcf.envAmt', at: [0, 5] },
    filterAttack: { control: 'cenv.attack', at: [0, 10] },
    filterDecay: { control: 'cenv.decay', at: [0, 10] },
    loudAttack: { control: 'vca.attack', at: [0, 10] },
    loudDecay: { control: 'vca.decay', at: [0, 10] },
    // Fully down is REPEAT: the lesson's no sustain is just above it.
    loudSustain: { control: 'vca.sustain', at: [0.5, 10] },
  },
  release: {},
  more: {
    oscLevel: { control: 'mix.osc1', at: [0, 10] },
    noise: { control: 'mix.noise', at: [0, 10] },
    lfoRate: { control: 'ctrl.freq', at: [0, 10] },
    lfoDepth: { control: 'vcf.oscAmt', at: [0, 5] },
    lfoRoute: LFO_ROUTE,
    glide: { control: 'pitch.glide', at: [0, 10] },
    keyTrack: [],
  },
};

/** One sound: OSC 1's wave and footage, the filter, CONTROL ENV (attack, decay) and VCA ENV (attack, decay, sustain). */
const sound = (
  wave: Record<string, string | number>,
  ft: string,
  freq: number,
  q: number,
  control: number,
  cenv: [number, number],
  vca: [number, number, number]
) => ({
  ...wave,
  'osc1.ft': ft,
  'vcf.freq': freq,
  'vcf.q': q,
  'vcf.envAmt': control,
  'cenv.attack': cenv[0],
  'cenv.decay': cenv[1],
  'vca.attack': vca[0],
  'vca.decay': vca[1],
  'vca.sustain': vca[2],
});

export const waspDeluxeMap: LessonMap = {
  synthId: 'wasp-deluxe',
  ...LINKS,
  absent: {
    filterSustain: {
      why: 'The CONTROL ENV has no sustain: it rises over ATTACK and falls over DECAY whether the key is held or not. For a filter that stays open, raise FREQ instead.',
      reads: 0,
    },
    filterRelease: {
      why: 'The CONTROL ENV has no release: it falls over its DECAY however long you hold the key.',
      reads: true,
    },
    loudRelease: {
      why: 'No release knob: the VCA ENV’s DECAY also sets the fade after you let go. Turn it down for a note that stops sooner.',
      reads: true,
    },
    lfoToFilter: {
      why: 'No switch: the control oscillator’s FILTER CONTROL knob is both. Turned clockwise from 0, the control oscillator moves the filter; at 0 it does not.',
    },
    keyTrack: {
      why: 'No control: the WASP’s filter follows the keys a fixed amount, part of the way, not the octave for an octave the lesson means here. A whistling filter drifts out of tune as you play up the keys.',
      reads: false,
    },
  },
  base: lessonStart(LINKS, QUIET),
  sounds: {
    bass: sound({ 'osc1.wave': 'saw' }, '16', 5.4, 2.1, 3, [0, 6.3], [0, 6.1, 10]),
    acid: sound(square(50), '8', 3.5, 8.9, 4.5, [0, 5.5], [0, 6.1, 8.1]),
    pluck: sound({ 'osc1.wave': 'saw' }, '4', 4.2, 3.1, 4, [0, 5.3], [0, 6.2, 0.5]),
    pad: sound({ 'osc1.wave': 'saw' }, '8', 6.7, 1.5, 2.4, [9.4, 8.1], [9.9, 8.1, 10]),
    wow: sound(square(50), '16', 3.7, 6.2, 4.7, [7.9, 6.7], [0, 6.5, 10]),
  },
  crops: {
    oscbank: {
      areas: ['osc1'],
      settings: ['range', 'wave'],
      caption: 'The upper oscillator: FT, WIDTH % and its waveform switch.',
    },
    filter: {
      areas: ['filter'],
      settings: ['cutoff', 'emphasis'],
      caption: 'FREQ and ‘Q’, the filter’s top row.',
    },
    contours: {
      areas: ['filter', 'vcaenv', 'cenv'],
      settings: ['filterAttack', 'filterDecay', 'loudAttack', 'loudDecay', 'loudSustain', 'amount'],
      caption:
        'FILTER CONTROL beside the control envelope, then VCA ENV above and CONTROL ENV below.',
    },
    loudness: {
      areas: ['vcaenv'],
      settings: ['loudAttack', 'loudDecay', 'loudSustain'],
      caption: 'VCA ENV: ATTACK, DECAY and SUSTAIN LEVEL. DECAY is the release too.',
    },
    mixer: {
      areas: ['mixer'],
      settings: ['oscLevel', 'noise'],
      caption: 'MIX: OSC 1, OSC 2 and EXT, and NOISE SIGNAL below.',
    },
    controllers: {
      areas: ['keyboard', 'ctrl', 'filter'],
      settings: ['lfoRate', 'lfoDepth', 'lfoToFilter', 'glide'],
      caption:
        'GLIDE on the left, the control oscillator’s FREQ and shape, and its FILTER CONTROL.',
    },
    voice: {
      areas: ['filter'],
      settings: ['emphasis', 'cutoff', 'amount', 'keyTrack'],
      caption: 'The filter. It follows the keys a fixed amount, with no control for it.',
    },
  },
  where: {
    stages: 'The upper oscillator, the filter, and VCA ENV',
    octave: 'FT on the upper oscillator, in feet',
    waves: 'The upper oscillator’s switch: sawtooth or square, and WIDTH % for a pulse',
    filter: 'FREQ, then ‘Q’',
    contour: 'FILTER CONTROL beside CONTROL ENV, then its ATTACK and DECAY',
    fade: 'VCA ENV: ATTACK, DECAY and SUSTAIN LEVEL (DECAY is the release too)',
  },
  meters: { filter: 'env2', loud: 'env1' },
  copy: {
    stations: { osc: 'Oscillators', filter: 'Filter', amp: 'VCA ENV' },
    envelopes: { filter: 'control envelope', loud: 'VCA envelope' },
    octave:
      'The WASP counts in organ-pipe feet, marked FT: 16 is an octave below 8, 4 an octave above.',
    osc: 'There are two oscillators. Learn on the upper one, OSC 1: up in the MIX, OSC 2 switched OFF. Its square thins to a pulse as WIDTH % comes down from 50.',
    env: 'Two envelope generators, each with a job. CONTROL ENV moves the filter through FILTER CONTROL, and has only ATTACK and DECAY: it falls whether you hold the key or not. VCA ENV shapes the loudness; its DECAY also sets the fade after you let go. SUSTAIN fully down is REPEAT. FILTER CONTROL turns either way from 0; the lesson follows its clockwise half.',
    release: 'Release on',
    mixer:
      'A MIX knob each for OSC 1, OSC 2 and EXT, and NOISE SIGNAL below. With nothing plugged in, EXT feeds the WASP’s own output back in: keep it down unless you want it to howl.',
    lfo: 'The LFO here is the CONTROL OSC. Pick its sine, then turn its FILTER CONTROL knob clockwise: there is no separate on switch. Anticlockwise moves the filter upside down, which the lesson does not draw.',
    voice: [
      'Hold a note and raise ‘Q’ slowly. Listen for a thin whistle on top.',
      'Set the control envelope’s FILTER CONTROL to 0, so only FREQ sets the whistle’s pitch.',
      'Turn OSC 1 down in the MIX. The whistle is now the whole sound.',
      'There is no key follow to set: the filter follows the keys only part of the way, so the whistle drifts as you play up. Play near one note.',
      'Leave a touch of NOISE SIGNAL for a breathy, flute-like edge.',
    ],
    labels: {
      osc: 'OSC 1',
      emphasis: 'Q',
      amount: 'Filter control',
      envAmount: 'Filter control',
      depth: 'Control osc filter',
      toFilter: 'Control osc filter',
    },
  },
};
