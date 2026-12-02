'use client';

/**
 * The split point a player moves (`SynthDef.performance.split`): hold a SPLIT button on the panel and press a key, and
 * that key becomes the lowest of the upper half instead of playing. The point is the page's, like the wheels: it is
 * not saved with the panel or shared, and a synth opens at its own `at` (the Jupiter-6 manual: "not stored").
 */
import { useCallback, useState } from 'react';

import { heldButtonStore } from '@/components/app/synth/stores';
import type { SynthDef } from '@/lib/app/synths/contract';

export interface SplitPoint {
  /** The split now, a MIDI note; null on a synth whose split does not move. */
  at: number | null;
  /** A key pressed: true when a SPLIT button is held, so the key moved the split and is not to play. */
  take: (n: number) => boolean;
}

export function useSplitPoint(def: SynthDef): SplitPoint {
  // Kept with the synth it was set on, so another synth opens at its own split.
  const [moved, setMoved] = useState<{ id: string; n: number } | null>(null);
  const spec = def.performance?.split;
  const at = spec ? (moved?.id === def.id ? moved.n : spec.at) : null;
  const take = useCallback(
    (n: number) => {
      const held = heldButtonStore.get();
      if (!spec || !held || held.id !== spec.control || !spec.on.includes(held.v)) return false;
      setMoved({ id: def.id, n });
      return true;
    },
    [def.id, spec]
  );
  return { at, take };
}
