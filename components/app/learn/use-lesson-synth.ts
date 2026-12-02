'use client';

import { useEffect, useState } from 'react';

import type { AppSynthDef } from '@/lib/app/synths/defs';
import { loadSynthDef } from '@/lib/app/synths/defs/load';

/**
 * The picked synth's definition, fetched in the browser (`f-learn` t-376): a definition holds functions, so the server
 * cannot hand it over, and each is its own chunk (`lib/app/synths/defs/load.ts`). Null until it arrives, and when it
 * could not be fetched (`failed`), so the lesson shows its drawings without the panel rather than an error.
 */
export function useLessonSynth(id: string): { def: AppSynthDef | null; failed: boolean } {
  const [state, setState] = useState<{ id: string; def: AppSynthDef | null; failed: boolean }>({
    id,
    def: null,
    failed: false,
  });
  useEffect(() => {
    let live = true;
    const loading = loadSynthDef(id);
    if (!loading) {
      setState({ id, def: null, failed: true });
      return undefined;
    }
    loading.then(
      (def) => {
        if (live) setState({ id, def, failed: false });
      },
      () => {
        if (live) setState({ id, def: null, failed: true });
      }
    );
    return () => {
      live = false;
    };
  }, [id]);
  return state.id === id ? { def: state.def, failed: state.failed } : { def: null, failed: false };
}
