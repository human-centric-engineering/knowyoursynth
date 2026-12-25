// Colour coding for the parts of a synth voice. Used by lesson steps, chips and panel highlights.
//
// Transliterated from the prototype file `src/lib/modules.js` (decision D3).
import type { SynthModule } from '@/lib/app/synths/contract';
import { PALETTE, type ModuleTone } from '@/lib/app/synths/lib/palette';

export interface ModuleInfo {
  label: string;
  /** The colour as a value, for a mark drawn on a faceplate, which is the same day and night. */
  color: string;
  /** The colour on the page: the theme's own, or the face's inside a piece drawn in the faceplate's colours. */
  tone: string;
  /** The colour to write in: nearer the text's, so a small label reads by day as well as by night. */
  text: string;
  /** What is written on the colour. */
  ink: string;
}

const info = (label: string, tone: ModuleTone): ModuleInfo => {
  const deep = tone === 'mod' || tone === 'fx';
  return {
    label,
    color: PALETTE.dark[tone],
    tone: `var(--kys-${tone})`,
    text: deep
      ? `var(--kys-${tone}-text)`
      : `color-mix(in srgb, var(--kys-${tone}) 75%, var(--kys-text))`,
    ink: `var(--kys-module-ink${deep ? '-deep' : ''})`,
  };
};

/**
 * One colour for each part of a synth (the `ModuleColours` board), so the panel, the lessons and the signal diagram
 * agree. Glide moves another control by itself, so it is modulation; the switches and the sockets pass a signal on, so
 * they are the mixer's grey.
 */
export const MODULES: Record<SynthModule, ModuleInfo> = {
  osc: info('Oscillators', 'osc'),
  mixer: info('Mixer', 'util'),
  filter: info('Filter', 'filter'),
  env: info('Envelopes', 'env'),
  amp: info('Amplifier', 'amp'),
  mod: info('Modulation', 'mod'),
  lfo: info('LFO', 'mod'),
  glide: info('Glide', 'mod'),
  mode: info('Mode', 'util'),
  util: info('Utilities', 'util'),
  fx: info('Effects', 'fx'),
  out: info('Output', 'util'),
  patch: info('Patch cables', 'util'),
};

/** The same table, read by any string (an unknown module falls back to `util`). */
const BY_NAME: Record<string, ModuleInfo | undefined> = MODULES;

export const moduleOf = (m: string | null | undefined): ModuleInfo =>
  (m != null && BY_NAME[m]) || MODULES.util;

export const CABLE_COLORS = [
  '#ffb020',
  '#38c6ff',
  '#ff5d8f',
  '#7ed267',
  '#c59bff',
  '#ff7d54',
  '#f4f1e8',
];
