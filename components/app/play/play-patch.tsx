'use client';

import '@/components/app/play/play.css';

import { useEffect } from 'react';
import { Loader2, Play, RotateCcw, Square } from 'lucide-react';

import {
  leavePatch,
  patchKey,
  playerStore,
  pressPatch,
  type PatchRef,
  type PlayerState,
} from '@/components/app/play/patch-player';
import { useStore } from '@/components/app/synth/stores';
import { Button } from '@/components/ui/button';

/** How one patch stands with the page's player. */
export function usePatchPlay(patch: PatchRef): Pick<PlayerState, 'status' | 'problem'> {
  const { key, status, problem } = useStore(playerStore);
  return key === patchKey(patch) ? { status, problem } : { status: 'idle', problem: '' };
}

const LABEL: Record<PlayerState['status'], (name: string) => string> = {
  idle: (name) => `Play ${name}`,
  loading: (name) => `Stop loading ${name}`,
  playing: (name) => `Stop ${name}`,
  failed: (name) => `Try ${name} again`,
};

/**
 * Play on a patch's card or row (`f-play-anywhere` t-479): hears it without opening it. Named for what a press does.
 * Put a {@link PlaySaid} for the same patch beside the words it goes with. The patch stops when its button leaves the
 * page. Never inside a link: over one, it sits on top of it (`play.css`).
 */
export function PlayPatch({ patch, name }: { patch: PatchRef; name: string }) {
  const { status } = usePatchPlay(patch);
  const key = patchKey(patch);
  useEffect(() => () => leavePatch(key), [key]);
  return (
    <Button
      variant="secondary"
      size="icon"
      className="kys-hear"
      data-play={status}
      aria-label={LABEL[status](name)}
      aria-busy={status === 'loading' || undefined}
      onClick={() => pressPatch(patch)}
    >
      {status === 'loading' ? (
        <Loader2 aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
      ) : status === 'playing' ? (
        <Square aria-hidden="true" fill="currentColor" />
      ) : status === 'failed' ? (
        <RotateCcw aria-hidden="true" />
      ) : (
        <Play aria-hidden="true" fill="currentColor" />
      )}
    </Button>
  );
}

/** What has become of the press, told to a screen reader. Shown as well when it failed, with what to do about it. */
export function PlaySaid({ patch, name }: { patch: PatchRef; name: string }) {
  const { status, problem } = usePatchPlay(patch);
  return (
    <span role="status" className={status === 'failed' ? 'kys-hear-failed' : 'sr-only'}>
      {status === 'loading' && `Loading ${name}`}
      {status === 'playing' && `Playing ${name}`}
      {status === 'failed' && problem}
    </span>
  );
}
