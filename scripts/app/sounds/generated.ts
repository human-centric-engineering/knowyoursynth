/**
 * The synths whose library is written from specs by `write.ts` (`f-sound-specs`): id → its spec list. A synth joins
 * when its sounds are converted (`convert-synth.ts`) or first written as specs; `generated.test.ts` then fails when
 * its JSON is not what the specs write. See `.context/app/sound-specs.md`.
 *
 * The Model D's lane sounds are written by its lane kit (`model-d/lane-library.ts`) and follow its specs as PRESETS;
 * its lane and livelier writers write their patterns into the pattern batches (t-350).
 */
import type { PatternFx } from '@/lib/app/sequencer/pattern';
import type { Preset, SynthDef } from '@/lib/app/synths/contract';
import { writeSounds, type SoundSpec } from '@/scripts/app/sounds/lesson-writer';

/**
 * A synth's spec module: its specs, and sounds written by a kit of its own that follow them in the library (the Model
 * D's lane sounds).
 */
export interface SpecModule {
  SOUNDS: SoundSpec[];
  PRESETS?: Preset[];
  /** The effects its sounds come with, by id (`f-patch-effects`): of the specs' and the kit's alike. */
  EFFECTS?: Record<string, PatternFx>;
}

/** A synth's library as its spec module writes it; throws on two sounds with one id, or effects for no sound. */
export function librarySounds(def: SynthDef, mod: SpecModule): Preset[] {
  const sounds = [...writeSounds(def, mod.SOUNDS), ...(mod.PRESETS ?? [])];
  const ids = new Set<string>();
  for (const s of sounds) {
    if (ids.has(s.id)) throw new Error(`${def.id}: two sounds are ${s.id}`);
    ids.add(s.id);
  }
  const effects = mod.EFFECTS ?? {};
  for (const id of Object.keys(effects))
    if (!ids.has(id)) throw new Error(`${def.id}: effects for ${id}, which is no sound`);
  return sounds.map((s) => (effects[s.id] ? { ...s, fx: effects[s.id] } : s));
}

export const GENERATED: Record<string, () => Promise<SpecModule>> = {
  '0-coast': () => import('@/scripts/app/sounds/0-coast/sounds'),
  '2-xm': () => import('@/scripts/app/sounds/2-xm/sounds'),
  b2600: () => import('@/scripts/app/sounds/b2600/sounds'),
  'behringer-odyssey': () => import('@/scripts/app/sounds/behringer-odyssey/sounds'),
  'behringer-syncussion': () => import('@/scripts/app/sounds/behringer-syncussion/sounds'),
  'buchla-easel': () => import('@/scripts/app/sounds/buchla-easel/sounds'),
  cat: () => import('@/scripts/app/sounds/cat/sounds'),
  crave: () => import('@/scripts/app/sounds/crave/sounds'),
  crema: () => import('@/scripts/app/sounds/crema/sounds'),
  'cs-80': () => import('@/scripts/app/sounds/cs-80/sounds'),
  'dark-energy': () => import('@/scripts/app/sounds/dark-energy/sounds'),
  'dark-energy-ii': () => import('@/scripts/app/sounds/dark-energy-ii/sounds'),
  'dark-energy-iii': () => import('@/scripts/app/sounds/dark-energy-iii/sounds'),
  'deckards-dream': () => import('@/scripts/app/sounds/deckards-dream/sounds'),
  'deepmind-12d': () => import('@/scripts/app/sounds/deepmind-12d/sounds'),
  dfam: () => import('@/scripts/app/sounds/dfam/sounds'),
  'donner-b1': () => import('@/scripts/app/sounds/donner-b1/sounds'),
  e7: () => import('@/scripts/app/sounds/e7/sounds'),
  edge: () => import('@/scripts/app/sounds/edge/sounds'),
  'ems-vcs3': () => import('@/scripts/app/sounds/ems-vcs3/sounds'),
  grandmother: () => import('@/scripts/app/sounds/grandmother/sounds'),
  'jp-8080': () => import('@/scripts/app/sounds/jp-8080/sounds'),
  'jupiter-4': () => import('@/scripts/app/sounds/jupiter-4/sounds'),
  'jupiter-6': () => import('@/scripts/app/sounds/jupiter-6/sounds'),
  'jupiter-8': () => import('@/scripts/app/sounds/jupiter-8/sounds'),
  k2: () => import('@/scripts/app/sounds/k2/sounds'),
  kobol: () => import('@/scripts/app/sounds/kobol/sounds'),
  labyrinth: () => import('@/scripts/app/sounds/labyrinth/sounds'),
  malevolent: () => import('@/scripts/app/sounds/malevolent/sounds'),
  mantis: () => import('@/scripts/app/sounds/mantis/sounds'),
  microfreak: () => import('@/scripts/app/sounds/microfreak/sounds'),
  'minilogue-xd': () => import('@/scripts/app/sounds/minilogue-xd/sounds'),
  matriarch: () => import('@/scripts/app/sounds/matriarch/sounds'),
  'minimoog-model-d': () => import('@/scripts/app/sounds/minimoog-model-d/sounds'),
  'd-mini': () => import('@/scripts/app/sounds/d-mini/sounds'),
  'model-15': () => import('@/scripts/app/sounds/model-15/sounds'),
  'model-d': () => import('@/scripts/app/sounds/model-d/sounds'),
  'mono-lancet-15': () => import('@/scripts/app/sounds/mono-lancet-15/sounds'),
  'mother-32': () => import('@/scripts/app/sounds/mother-32/sounds'),
  'perfourmer-mk2': () => import('@/scripts/app/sounds/perfourmer-mk2/sounds'),
  'prophet-5': () => import('@/scripts/app/sounds/prophet-5/sounds'),
  'sub-phatty': () => import('@/scripts/app/sounds/sub-phatty/sounds'),
  'behringer-wave': () => import('@/scripts/app/sounds/behringer-wave/sounds'),
  proton: () => import('@/scripts/app/sounds/proton/sounds'),
  'motor-synth-mkii': () => import('@/scripts/app/sounds/motor-synth-mkii/sounds'),
  'ms-1': () => import('@/scripts/app/sounds/ms-1/sounds'),
  'ms-5': () => import('@/scripts/app/sounds/ms-5/sounds'),
  neutron: () => import('@/scripts/app/sounds/neutron/sounds'),
  nymphes: () => import('@/scripts/app/sounds/nymphes/sounds'),
  oscar: () => import('@/scripts/app/sounds/oscar/sounds'),
  'pearl-syncussion': () => import('@/scripts/app/sounds/pearl-syncussion/sounds'),
  polivoks: () => import('@/scripts/app/sounds/polivoks/sounds'),
  'poly-d': () => import('@/scripts/app/sounds/poly-d/sounds'),
  'pro-1': () => import('@/scripts/app/sounds/pro-1/sounds'),
  'pro-800': () => import('@/scripts/app/sounds/pro-800/sounds'),
  protein: () => import('@/scripts/app/sounds/protein/sounds'),
  'se-02': () => import('@/scripts/app/sounds/se-02/sounds'),
  'sh-101': () => import('@/scripts/app/sounds/sh-101/sounds'),
  'sh-09': () => import('@/scripts/app/sounds/sh-09/sounds'),
  'sh-5': () => import('@/scripts/app/sounds/sh-5/sounds'),
  'solar-42n': () => import('@/scripts/app/sounds/solar-42n/sounds'),
  'sub-37': () => import('@/scripts/app/sounds/sub-37/sounds'),
  subharmonicon: () => import('@/scripts/app/sounds/subharmonicon/sounds'),
  'super-gemini': () => import('@/scripts/app/sounds/super-gemini/sounds'),
  'syntrx-ii': () => import('@/scripts/app/sounds/syntrx-ii/sounds'),
  'system-15': () => import('@/scripts/app/sounds/system-15/sounds'),
  'system-35': () => import('@/scripts/app/sounds/system-35/sounds'),
  'system-55': () => import('@/scripts/app/sounds/system-55/sounds'),
  'take-5': () => import('@/scripts/app/sounds/take-5/sounds'),
  'tb-303': () => import('@/scripts/app/sounds/tb-303/sounds'),
  'td-3': () => import('@/scripts/app/sounds/td-3/sounds'),
  'teo-5': () => import('@/scripts/app/sounds/teo-5/sounds'),
  'east-beast': () => import('@/scripts/app/sounds/east-beast/sounds'),
  'west-pest': () => import('@/scripts/app/sounds/west-pest/sounds'),
  'transcendent-2000': () => import('@/scripts/app/sounds/transcendent-2000/sounds'),
  'ub-xa-d': () => import('@/scripts/app/sounds/ub-xa-d/sounds'),
  'wasp-deluxe': () => import('@/scripts/app/sounds/wasp-deluxe/sounds'),
};
