/**
 * Each maker's own names for the lesson's ideas (`f-learn`): Moog says Contour for an envelope and Emphasis for
 * resonance. The lesson teaches the idea once, then the maker's word for it, so a learner can read any panel.
 *
 * Keyed by the brand whose words a panel uses, as `makerGroup` (`lib/app/catalogue/makers.ts`) names brands. That is
 * usually the synth's maker, but not always: the Behringer Model D copies the Minimoog's panel, names and all, so it
 * speaks Moog. `PANEL_WORDS` lists those exceptions; every other synth speaks its maker's words.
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

/** The Pro-1 copies the Pro-One's panel. */
const SEQUENTIAL: MakerWords = {
  brand: 'Sequential',
  why: 'The Pro-1 copies Sequential’s Pro-One of 1981, names and all. By then an envelope was an envelope, so the surprises are elsewhere: octaves counted from 0, and a modulation section where each source has an AMOUNT and a ROUTE.',
  basics: [
    [
      'Envelope',
      'Filter env, amp env',
      'Two, each with ATTACK, DECAY, SUSTAIN and RELEASE: the upper row moves the filter, the lower one the loudness.',
    ],
    [
      'Envelope amount',
      'Envelope amount',
      'How far the filter envelope opens the filter. At zero it does nothing.',
    ],
    [
      'Resonance',
      'Resonance',
      'A boost right at the cutoff. Turned right up, the filter whistles on its own.',
    ],
    ['Release', 'Release', 'A knob of its own on each envelope.'],
    [
      'Octave',
      'Octave, 0 to 3',
      'Whole octaves counted up from 0: 2 plays where the lesson’s 8’ does, 1 an octave lower.',
    ],
  ],
  more: [
    [
      'Key tracking',
      'Keyboard amount',
      'A knob, not a switch: at 10 the cutoff follows the keys exactly, so high notes stay as bright as low ones.',
    ],
    [
      'LFO routing',
      'Amount, route, filter',
      'Set the LFO’s AMOUNT, send it DIRECT or under the WHEEL, then set the FILTER switch to that route.',
    ],
    ['Portamento', 'Glide rate', 'Notes slide into each other instead of jumping.'],
  ],
  elsewhere: [
    ['Moog says', ['Contour', 'Emphasis', 'Glide']],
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
    ['Moog says', ['Emphasis', 'Contour', 'Glide']],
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
    ['Moog says', ['Contour', 'Emphasis', 'Glide']],
    ['Roland says', ['VCF', 'Sens.']],
  ],
};

const WORDS: Record<string, MakerWords> = {
  Moog: MOOG,
  Sequential: SEQUENTIAL,
  Roland: ROLAND,
  ARP,
};

/** Synths whose panel speaks another brand's words than their maker's, by synth id. */
const PANEL_WORDS: Record<string, string> = {
  'model-d': 'Moog',
  'pro-1': 'Sequential',
  'ms-5': 'Roland',
  'behringer-odyssey': 'ARP',
};

/** The words a synth's panel uses, or null when the lesson has none for its brand yet. */
export function wordsFor(synthId: string, maker: string): MakerWords | null {
  return WORDS[PANEL_WORDS[synthId] ?? makerGroup(maker)] ?? null;
}
