/**
 * Each maker's own names for the lesson's ideas (`f-learn`): Moog says Contour for an envelope and Emphasis for
 * resonance. The lesson teaches the idea once, then the maker's word for it, so a learner can read any panel.
 *
 * Keyed by the brand whose words a panel uses, as `makerGroup` (`lib/app/catalogue/makers.ts`) names brands. That is
 * usually the synth's maker, but not always: the Behringer Model D copies the Minimoog's panel, names and all, so it
 * speaks Moog. `PANEL_WORDS` lists those exceptions; every other synth speaks its maker's words.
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
};

const WORDS: Record<string, MakerWords> = { Moog: MOOG };

/** Synths whose panel speaks another brand's words than their maker's, by synth id. */
const PANEL_WORDS: Record<string, string> = { 'model-d': 'Moog' };

/** The words a synth's panel uses, or null when the lesson has none for its brand yet. */
export function wordsFor(synthId: string, maker: string): MakerWords | null {
  return WORDS[PANEL_WORDS[synthId] ?? makerGroup(maker)] ?? null;
}
