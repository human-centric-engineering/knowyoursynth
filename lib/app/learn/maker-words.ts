/**
 * Each maker's own names for the lesson's ideas (`f-learn`): Moog says Contour for an envelope and Emphasis for
 * resonance. The lesson teaches the idea once, then the maker's word for it, so a learner can read any panel.
 *
 * Keyed by the brand whose words a panel uses, as `makerGroup` (`lib/app/catalogue/makers.ts`) names brands. That is
 * usually the synth's maker, but not always: the Behringer Model D copies the Minimoog's panel, names and all, so it
 * speaks Moog. `PANEL_WORDS` lists those exceptions; every other synth speaks its maker's words. A key can also be one
panel's words rather than a brand's (`Neutron`, `MS-20`, `Minimoog`, `Sub 37`), where the brand's other synths speak differently; `brand` is
still the brand the table names.
 *
 * Every name is one the brand's panels print, checked against the synths' panel legends and their spec in
 * `.context/app/synth-data/<id>/` (t-378). Where two of a brand's synths print different names for one idea, the row
 * gives both.
 */

import { makerGroup } from '@/lib/app/catalogue/makers';

/** One row: the general idea, the maker's name for it, and what it means on that maker's panels. */
export type WordRow = readonly [idea: string, says: string, meaning: string];

export interface MakerWords {
  /** The brand, as `makerGroup` names it. */
  brand: string;
  /** Why the names look the way they do, for the "Why the odd names" note. */
  why: string;
  /** The basics: the oscillator, filter, envelopes and amplifier (Part 1). */
  basics: WordRow[];
  /** The rest: the mixer, movement and the filter's own voice (Part 2). */
  more: WordRow[];
  /** Other makers' words for the same ideas, under the table: who says them, and the words. */
  elsewhere: [who: string, words: string[]][];
}

/** The Minimoog's words, which the Model D keeps. Keyed by panel: Moog's later synths do not speak them (`SUB_37`). */
const MOOG: MakerWords = {
  brand: 'Moog',
  why: 'Moog named the parts of its synths in the 1960s, before anyone agreed what to call them. The Model D copies the Minimoog’s panel, so it keeps those names.',
  basics: [
    [
      'Envelope',
      'Contour',
      'A shape over time, fired by each key. The Model D has two: one for the filter, one for loudness.',
    ],
    [
      'Envelope amount',
      'Amount of contour',
      'How far the filter contour opens the filter. At zero it does nothing.',
    ],
    [
      'Amplifier (VCA)',
      'Loudness contour',
      'The volume stage, named after its envelope because that’s all you control.',
    ],
    [
      'Resonance',
      'Emphasis',
      'A boost right at the cutoff. Turned right up, the filter whistles on its own.',
    ],
    [
      'Release',
      'Decay switch',
      'No Release knob: switched on, the note fades over the decay time after you let go.',
    ],
    [
      'Octave',
      'Range, in feet',
      'Organ-pipe lengths: 16’ is an octave below 8’. LO drops below hearing.',
    ],
  ],
  more: [
    [
      'Key tracking',
      'Keyboard control',
      'Two switches that open the filter more for higher notes, so they stay as bright as low ones.',
    ],
    [
      'LFO routing',
      'Mod mix, Mod depth',
      'Blend two sources, set how much, then switch it on for pitch or filter.',
    ],
    ['Portamento', 'Glide', 'Notes slide into each other instead of jumping.'],
  ],
  elsewhere: [
    ['Roland panels often say', ['Res', 'Portamento']],
    ['Korg’s MS-20 says', ['Peak']],
  ],
};

/**
 * The Sub 37: a modern Moog whose panel speaks plainly, not the Minimoog's words the Model D keeps (`MOOG`), so it has
 * a row of its own.
 */
const SUB_37: MakerWords = {
  brand: 'Moog',
  why: 'The Sub 37 is a Moog of 2014, and its panel mostly says what each knob does: ENVELOPE GENERATORS rather than contours, RESONANCE rather than emphasis. Its surprises are a WAVE knob that sweeps between waves, and two MOD buses that send their LFO where you set it.',
  basics: [
    [
      'Wave shape',
      'Wave',
      'A knob, not a switch: it sweeps from triangle through sawtooth and square to a narrowing pulse.',
    ],
    [
      'Envelope',
      'Envelope generators',
      'Two, FILTER and AMP, each with ATTACK, DECAY, SUSTAIN and RELEASE. KNOB SHIFT gives the same knobs other jobs.',
    ],
    [
      'Envelope amount',
      'EG amt',
      'How far the filter envelope moves the cutoff: up right of its centre, down left of it.',
    ],
    [
      'Resonance',
      'Resonance',
      'A boost right at the cutoff. Past 7 the filter whistles on its own.',
    ],
    ['Octave', 'Octave, in feet', 'Organ-pipe lengths, 16’ to 2’: 16’ is an octave below 8’.'],
  ],
  more: [
    [
      'Key tracking',
      'KB track',
      'A knob: at half way the cutoff follows the keys exactly, fully up twice as far.',
    ],
    [
      'LFO routing',
      'Mod source, filter amt',
      'Each MOD bus picks a SOURCE, an LFO wave or the filter envelope, and FILTER AMT sends it to the cutoff, either way from its centre. No switch.',
    ],
    ['Portamento', 'Glide', 'TIME sets how long notes slide into each other; ON switches it in.'],
  ],
  elsewhere: [
    ['The Minimoog says', ['Contour', 'Emphasis', 'Keyboard control']],
    ['Roland says', ['VCF', 'Portamento']],
  ],
};

/** The Pro-1 copies the Pro-One's panel, and the PRO-800 the Prophet-600's. */
const SEQUENTIAL: MakerWords = {
  brand: 'Sequential',
  why: 'The Pro-1 copies Sequential’s Pro-One of 1981, and the PRO-800 its Prophet-600 of 1982, names and all. By then an envelope was an envelope, so the surprises are elsewhere: octaves counted in whole steps rather than feet, and modulation sections where each source has an amount and a switch for each destination.',
  basics: [
    [
      'Envelope',
      'Filter env, amp env',
      'Two, each with ATTACK, DECAY, SUSTAIN and RELEASE: the upper row moves the filter, the lower one the loudness.',
    ],
    [
      'Envelope amount',
      'Envelope amount',
      'How far the filter envelope opens the filter. At zero it does nothing; the PRO-800’s zero is the knob’s centre.',
    ],
    [
      'Resonance',
      'Resonance',
      'A boost right at the cutoff. Turned right up, the filter whistles on its own.',
    ],
    ['Release', 'Release', 'A knob of its own on each envelope.'],
    [
      'Octave',
      'Octave, 0 to 3 (Pro-1), frequency (PRO-800)',
      'Whole octaves. The Pro-1 counts them from 0, 2 playing where the lesson’s 8’ does; the PRO-800’s FREQUENCY steps two either side of its middle, which is 8’.',
    ],
  ],
  more: [
    [
      'Key tracking',
      'Keyboard amount (Pro-1), keyboard (PRO-800)',
      'The Pro-1’s is a knob, at 10 following the keys exactly; the PRO-800’s a switch, OFF, 1/2 or FULL.',
    ],
    [
      'LFO routing',
      'Amount, route, filter (Pro-1), initial amount (PRO-800)',
      'On the Pro-1, set the LFO’s AMOUNT, send it DIRECT or under the WHEEL, then set the FILTER switch to that route. On the PRO-800, set LFO-MOD’s INITIAL AMOUNT and switch its FILTER destination on.',
    ],
    [
      'Portamento',
      'Glide rate (Pro-1), glide (PRO-800)',
      'Notes slide into each other instead of jumping.',
    ],
  ],
  elsewhere: [
    ['The Minimoog says', ['Contour', 'Emphasis', 'Glide']],
    ['Roland says', ['VCF', 'Portamento']],
  ],
};

/** The SH-09 and the SH-5, and the MS-5, which copies the SH-5's panel. */
const ROLAND: MakerWords = {
  brand: 'Roland',
  why: 'Roland names each stage after its circuit: VCO, VCF and VCA, the voltage-controlled oscillator, filter and amplifier. The MS-5 copies the SH-5’s panel, so it uses the same names.',
  basics: [
    ['Oscillator', 'VCO', 'The voltage-controlled oscillator. The SH-5 has two, VCO-1 and VCO-2.'],
    ['Filter', 'VCF', 'The voltage-controlled filter. Its cutoff knob is CUTOFF FREQ.'],
    [
      'Amplifier',
      'VCA',
      'The voltage-controlled amplifier. Its switch picks what shapes the loudness.',
    ],
    [
      'Envelope',
      'ENV, ADSR, AR',
      'The SH-09 has one, its sliders A, D, S and R. The SH-5 has two: the ADSR, and the AR, which only rises and falls.',
    ],
    [
      'Envelope amount',
      'ENV (SH-09), SENS. (SH-5)',
      'How far the envelope opens the filter. At zero it does nothing.',
    ],
    ['Octave', 'Range, in feet', 'Organ-pipe lengths, 32’ to 2’: 16’ is an octave below 8’.'],
  ],
  more: [
    [
      'LFO',
      'Modulator (SH-09), LFO-1 and LFO-2 (SH-5)',
      'The slow oscillator that moves things for you.',
    ],
    [
      'LFO routing',
      'MOD',
      'A MOD slider in each section sets how far the LFO moves it. On the VCF it is the wah; there is no switch.',
    ],
    [
      'Key tracking',
      'KYBD follow',
      'The SH-5’s slider: at 10 the cutoff follows the keys, an octave for an octave. The SH-09’s filter always follows them.',
    ],
    ['Portamento', 'Portamento', 'Notes slide into each other instead of jumping.'],
  ],
  elsewhere: [
    ['The Minimoog says', ['Emphasis', 'Contour', 'Glide']],
    ['Korg’s MS-20 says', ['Peak']],
  ],
};

/** The Behringer ODYSSEY copies the ARP Odyssey's panel. */
const ARP: MakerWords = {
  brand: 'ARP',
  why: 'ARP names the Odyssey’s sliders after what feeds them: the filter’s three are KYBD CV, S/H or LFO, and ADSR or AR, each with a switch to pick the source. The Behringer ODYSSEY copies that panel.',
  basics: [
    [
      'Oscillator',
      'VCO',
      'The voltage-controlled oscillator. The Odyssey has two, VCO-1 and VCO-2.',
    ],
    ['Cutoff', 'VCF freq', 'Where the low-pass filter starts cutting.'],
    [
      'Envelope',
      'ADSR, AR',
      'Two envelope generators: the ADSR, and the AR, which rises while a key is down and falls when you let go.',
    ],
    [
      'Envelope amount',
      'ADSR / AR',
      'The filter’s third slider: how far the envelope its switch picks opens the filter.',
    ],
    [
      'Amplifier',
      'VCA',
      'The voltage-controlled amplifier. Its AR / ADSR slider sets how far the envelope opens it.',
    ],
    [
      'Octave',
      'Frequency coarse',
      'No octave switch: a slider marked in hertz, the pitch middle C plays, from 20 Hz to 2 kHz.',
    ],
  ],
  more: [
    [
      'Key tracking',
      'KYBD CV',
      'The filter’s first slider, its switch on KYBD CV: at the top the cutoff follows the keys one to one.',
    ],
    [
      'LFO routing',
      'S/H / LFO',
      'The filter’s second slider, its switch on LFO: how far the LFO’s sine moves the cutoff.',
    ],
    ['Portamento', 'Portamento', 'Notes slide into each other instead of jumping.'],
  ],
  elsewhere: [
    ['The Minimoog says', ['Contour', 'Emphasis', 'Glide']],
    ['Roland says', ['VCF', 'Sens.']],
  ],
};

/** The CAT copies the Octave Cat's panel. */
const OCTAVE: MakerWords = {
  brand: 'Octave',
  why: 'The CAT copies the Octave Cat’s panel, which reads like an engineer’s drawing: Fc and Q for the filter’s cutoff and resonance, and transient generators for its envelopes.',
  basics: [
    [
      'Envelope',
      'Transient generators',
      'The CAT’s two envelopes together: the ADSR, and the AR, which only rises and falls.',
    ],
    ['Cutoff', 'Fc', 'Where the filter starts cutting: the engineer’s symbol for it.'],
    [
      'Resonance',
      'Q',
      'A boost right at the cutoff. Turned right up, the filter whistles on its own.',
    ],
    [
      'Envelope amount',
      'Modulation depth',
      'The filter’s right-hand MODULATION DEPTH, its switch on ADSR or AR: how far the envelope opens it.',
    ],
    [
      'Oscillator level',
      'Audio level',
      'Each of a VCO’s waves has its own level slider, so the waves are mixed, not switched.',
    ],
    [
      'Octave',
      'Coarse, octave shift',
      'No octave switch on the VCO: COARSE tunes it a little over an octave a step. OCTAVE SHIFT moves the whole keyboard two.',
    ],
  ],
  more: [
    [
      'Key tracking',
      'Keyboard control',
      'The filter’s KEYBOARD CONTROL knob: at MAX the cutoff follows the keys exactly.',
    ],
    [
      'LFO routing',
      'Modulation depth',
      'The left-hand MODULATION DEPTH in each section, its switch on the LFO’s sine, square or S+H.',
    ],
    ['Portamento', 'Glide', 'Notes slide into each other instead of jumping.'],
  ],
  elsewhere: [
    ['The Minimoog says', ['Cutoff frequency', 'Emphasis', 'Contour']],
    ['Roland says', ['Resonance', 'Envelope']],
  ],
};

/** The WASP Deluxe copies Electronic Dream Plant's Wasp. */
const EDP: MakerWords = {
  brand: 'EDP',
  why: 'The WASP Deluxe copies the panel of Electronic Dream Plant’s Wasp, labels and all: short words such as FT and ENH, and a control oscillator and a control envelope for whatever moves the sound.',
  basics: [
    [
      'Envelope',
      'VCA env, control env',
      'Two envelope generators: VCA ENV shapes the loudness, CONTROL ENV moves the filter and only rises and falls.',
    ],
    ['Cutoff', 'Freq', 'The filter’s frequency: its cutoff in low-pass, its centre in band-pass.'],
    [
      'Resonance',
      '‘Q’',
      'A boost round the filter frequency. Turned right up, the filter whistles on its own.',
    ],
    [
      'Envelope amount',
      'Filter control',
      'The FILTER CONTROL knob beside CONTROL ENV: clockwise it opens the filter on each note, anticlockwise it dips it.',
    ],
    [
      'Release',
      'Decay',
      'No release knob: the VCA envelope’s DECAY also sets the fade after you let go.',
    ],
    ['Octave', 'FT, in feet', 'FT is feet: 32 is the lowest, 2 the highest, 8 the middle.'],
  ],
  more: [
    [
      'LFO',
      'Control osc',
      'The CONTROL OSC is the LFO, fast enough at the top to be heard as a growl.',
    ],
    [
      'LFO routing',
      'Filter control',
      'The FILTER CONTROL knob beside the control oscillator: how far it moves the filter, either way.',
    ],
    ['Portamento', 'Glide', 'Notes slide into each other instead of jumping.'],
  ],
  elsewhere: [
    ['The Minimoog says', ['Emphasis', 'Contour']],
    ['Roland says', ['Resonance', 'LFO']],
  ],
};

/** The Polivoks: its panel is printed in Russian, and the words follow it in English, the Russian beside them. */
const FORMANTA: MakerWords = {
  brand: 'Formanta',
  why: 'Formanta built the Polivoks in the Soviet Union, and its panel is printed in Russian. Most of its words are the plain ones, translated; the surprises are the envelope’s sustain, its pedestal, and its release, its after-sound.',
  basics: [
    ['Oscillator', 'Generator (ГЕНЕРАТОР)', 'Two, Generator I and Generator II.'],
    [
      'Envelope',
      'Envelope (ОГИБАЮЩАЯ)',
      'Two, each with all four stages: one for the filter, one for the amplifier.',
    ],
    ['Sustain', 'Pedestal (ПЬЕДЕСТАЛ)', 'The level an envelope holds while the key is down.'],
    ['Release', 'After-sound (ПОСЛЕЗВУЧ.)', 'How long the note takes to fade after you let go.'],
    [
      'Cutoff',
      'Cutoff frequency (ЧАСТОТА СРЕЗА)',
      'Where the filter starts cutting. Fully down, nothing gets through.',
    ],
    ['Octave', 'Range (ДИАПАЗОН), in feet', 'Organ-pipe lengths: 16’ is an octave below 8’.'],
  ],
  more: [
    ['LFO', 'Modulator (МОДУЛЯТОР)', 'The slow oscillator that moves things for you.'],
    [
      'LFO routing',
      'Modulation (МОДУЛЯЦИЯ)',
      'A MODULATION knob in each section: in the filter, how far the modulator moves the cutoff. No switch.',
    ],
    ['Portamento', 'Glissando (ГЛИССАНДО)', 'Notes slide into each other instead of jumping.'],
  ],
  elsewhere: [
    ['The Minimoog says', ['Emphasis', 'Contour', 'Glide']],
    ['Roland says', ['Sustain', 'Release', 'Portamento']],
  ],
};

/** Behringer's own panels: the Neutron. Its copies of other makers' panels speak those makers' words. */
const BEHRINGER: MakerWords = {
  brand: 'Behringer',
  why: 'The Neutron is Behringer’s own design, not a copy, and its panel uses short modern labels: FREQ and RESO, ENV DEPTH and MOD DEPTH. Its surprises are knobs that morph rather than switch, and a patch bay that rewires it.',
  basics: [
    [
      'Wave shape',
      'Shape',
      'A knob that morphs through five waves, not a switch: lamps show which wave, or which two it blends.',
    ],
    ['Octave', 'Range, in feet', 'One button that steps 32’, 16’ and 8’, lit on the OCTAVE lamps.'],
    [
      'Cutoff',
      'Freq',
      'The filter’s frequency: its cutoff in low-pass and high-pass, its centre in band-pass.',
    ],
    [
      'Resonance',
      'Reso',
      'A boost right at the cutoff. Turned right up, the filter whistles on its own.',
    ],
    [
      'Envelope',
      'Envelope 1, envelope 2',
      'Two, each A, D, S and R: envelope 1 is wired to the amplifier, envelope 2 to the filter.',
    ],
    [
      'Envelope amount',
      'Env depth',
      'How far envelope 2 opens the filter. At zero it does nothing.',
    ],
  ],
  more: [
    [
      'Oscillator level',
      'Osc mix',
      'A crossfade, not a level: fully left is OSC 1 alone, fully right OSC 2 alone.',
    ],
    ['Key tracking', 'Key trk', 'A button that makes the cutoff follow the keys.'],
    [
      'LFO routing',
      'Mod depth',
      'The VCF’s MOD DEPTH: the LFO reaches the filter with no cable, and this sets how far. No switch.',
    ],
    ['Portamento', 'Porta time', 'Notes slide into each other instead of jumping.'],
  ],
  elsewhere: [
    ['The Minimoog says', ['Emphasis', 'Contour', 'Glide']],
    ['Roland says', ['Resonance', 'VCF', 'Portamento']],
  ],
};

/** The K-2 copies Korg's MS-20. */
const KORG: MakerWords = {
  brand: 'Korg',
  why: 'The K-2 copies the panel of Korg’s MS-20 of 1978, names and all. Korg spelt out what each knob does: PEAK for resonance, a MODULATION GENERATOR for the LFO, and a knob in each filter’s modulation named after the source it takes.',
  basics: [
    [
      'Resonance',
      'Peak',
      'A boost right at the cutoff. Turned up, the MS-20’s filters scream rather than whistle.',
    ],
    [
      'Envelope',
      'Envelope generator',
      'Two: ENVELOPE GENERATOR 2 has all four stages and a HOLD before them, and always works the amplifier; 1 only rises and falls.',
    ],
    [
      'Envelope amount',
      'EG2/EXT',
      'The knob in each filter’s CUTOFF FREQUENCY MODULATION: how far envelope 2 moves that filter.',
    ],
    [
      'Filter',
      'Highpass and lowpass',
      'Two filters in a row, each with its own CUTOFF FREQUENCY and PEAK. Leave the high-pass open to hear the low-pass alone.',
    ],
    ['Octave', 'Scale, in feet', 'Organ-pipe lengths: 16’ is an octave below 8’.'],
  ],
  more: [
    [
      'Oscillator level',
      'VCO mixer',
      'A level for each VCO. Noise is not in it: it is a position on VCO 1’s WAVE FORM.',
    ],
    ['LFO', 'Modulation generator', 'The slow oscillator that moves things for you.'],
    [
      'LFO routing',
      'MG/T.EXT',
      'The knob in each section’s modulation: how far the modulation generator moves it. No switch.',
    ],
    ['Portamento', 'Portamento', 'Notes slide into each other instead of jumping.'],
  ],
  elsewhere: [
    ['The Minimoog says', ['Emphasis', 'Contour', 'Glide']],
    ['Roland says', ['Resonance', 'LFO']],
  ],
};

/**
 * Keyed by brand, except the Neutron's, the MS-20's, the Minimoog's and the Sub 37's: Behringer's other synths copy
 * other makers' panels, Korg's later ones do not speak the MS-20, and Moog's later ones not the Minimoog, so a Behringer,
 * Korg or Moog synth with no `PANEL_WORDS` row has no words yet rather than the wrong ones.
 */
const WORDS: Record<string, MakerWords> = {
  Minimoog: MOOG,
  'Sub 37': SUB_37,
  Sequential: SEQUENTIAL,
  Roland: ROLAND,
  ARP,
  Octave: OCTAVE,
  EDP,
  Formanta: FORMANTA,
  Neutron: BEHRINGER,
  'MS-20': KORG,
};

/** Synths whose panel speaks words other than their maker's: another brand's, or one panel's own, by synth id. */
const PANEL_WORDS: Record<string, string> = {
  'model-d': 'Minimoog',
  'pro-1': 'Sequential',
  'pro-800': 'Sequential',
  'sub-37': 'Sub 37',
  'ms-5': 'Roland',
  'behringer-odyssey': 'ARP',
  cat: 'Octave',
  'wasp-deluxe': 'EDP',
  k2: 'MS-20',
  neutron: 'Neutron',
};

/** The words a synth's panel uses, or null when the lesson has none for its brand yet. */
export function wordsFor(synthId: string, maker: string): MakerWords | null {
  return WORDS[PANEL_WORDS[synthId] ?? makerGroup(maker)] ?? null;
}
