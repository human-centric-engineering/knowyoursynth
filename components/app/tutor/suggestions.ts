/**
 * The questions an empty tutor panel suggests (`f-tutor-guide` t-443): six, each for something different the tutor does,
 * that make sense on the synth that is open. Read from the definition, as it first plays, so they do not change as the
 * learner turns things.
 */
import { presetState } from '@/lib/app/synths/lib/patch';
import { engineOf } from '@/lib/app/synths/lib/predict';
import { voicesOf } from '@/lib/app/synths/lib/soundkind';
import type { SynthDef } from '@/lib/app/synths/contract';

/** Whether a cable can go from one of its jacks to another, and be heard or do something. */
const canPatch = (def: SynthDef): boolean =>
  def.jacks.some((j) => j.dir === 'out' && j.signal) &&
  def.jacks.some((j) => j.dir === 'in' && j.dest);

/** Whether it plays a chord as it first comes: three notes at once. */
function playsChords(def: SynthDef): boolean {
  const { values, cables } = presetState(def);
  return voicesOf(engineOf(def, values, cables, 0)) >= 3;
}

/** Synths that play drums, where a bass or a pad to learn from is not what they are for. */
export const DRUM_SYNTHS: ReadonlySet<string> = new Set([
  'dfam',
  'edge',
  'pearl-syncussion',
  'behringer-syncussion',
]);

/** What to find, to write and to design, by what the synth plays. */
const ASKS = {
  drums: [
    'Find me a kick drum to learn from',
    'Write a two-part rhythm that builds',
    'Design a metallic hit with a long tail',
  ],
  chords: [
    'Find me a warm pad to learn from',
    'Write a slow chord pattern in two parts, with drums',
    'Design a glassy bell with a long tail',
  ],
  notes: [
    'Find me a deep bass to learn from',
    'Write a two-part bassline that builds, with drums',
    'Design a wobbling dub bass',
  ],
} as const;

const made = new WeakMap<SynthDef, readonly string[]>();

export function suggestionsFor(def: SynthDef): readonly string[] {
  const known = made.get(def);
  if (known) return known;
  const plays = DRUM_SYNTHS.has(def.id) ? 'drums' : playsChords(def) ? 'chords' : 'notes';
  const list = [
    'Show me round this synth',
    canPatch(def)
      ? 'Suggest a cable to try, and tell me what it does'
      : 'Why does this sound the way it does?',
    'How do I make it darker and rounder?',
    ...ASKS[plays],
  ];
  made.set(def, list);
  return list;
}
