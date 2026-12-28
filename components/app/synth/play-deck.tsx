'use client';

/**
 * The Play deck, from 1024 px up (`f-player-frame` t-455): one block at the foot of the player, a tray over the bar.
 *
 * The tray holds one thing at a time: the keys (with the scope beside them), the sequencer, the effects or the scope.
 * Opening one closes the last; `useTray` keeps which, and is the only place that says so. The bar under it never moves:
 * the patch, Play, the tempo, the tray's four switches, then MIDI, the sound's switch and full screen.
 *
 * To put something else in the tray, add it to `TRAYS` and give `DeckTray` its body. The panel over the deck refits to
 * whatever height the tray takes (`panel-fit.ts`).
 */

import { useCallback, useEffect, useState, type ReactNode, type Ref } from 'react';
import { z } from 'zod';
import { PlayerTip } from '@/components/app/synth/player-tip';
import { readStored, STORAGE_KEYS, writeStored } from '@/components/app/synth/storage';

/** What the tray can hold, in the order of its switches. */
export const TRAYS = ['keys', 'sequencer', 'effects', 'scope'] as const;
export type Tray = (typeof TRAYS)[number];
/** What is in the tray, or `null` with it put away: the bar alone, and the most room for the panel. */
export type OpenTray = Tray | null;

const TraySchema = z.enum([...TRAYS, 'none']);

/**
 * The tray this browser was left with. Before there was one (`kys.deck`, `kys.harm`), the piano was put away or not and
 * the harmonics shown or not: put away with them on is the scope now, put away without is no tray.
 */
export function storedTray(): OpenTray {
  const kept = TraySchema.safeParse(readStored(STORAGE_KEYS.tray));
  if (kept.success) return kept.data === 'none' ? null : kept.data;
  if (readStored(STORAGE_KEYS.deck) === false)
    return readStored(STORAGE_KEYS.harm) === true ? 'scope' : null;
  return 'keys';
}

export interface TrayControl {
  tray: OpenTray;
  open: (tray: OpenTray) => void;
  /** A press on a tray's switch: opens it; on the open one puts it away, for the keys, and the keys for nothing. */
  press: (tray: Tray) => void;
}

/** Which tray is open, remembered in this browser. The keys until the browser has been read. */
export function useTray(): TrayControl {
  const [tray, setTray] = useState<OpenTray>('keys');
  useEffect(() => setTray(storedTray()), []);
  const open = useCallback((next: OpenTray) => {
    setTray(next);
    writeStored(STORAGE_KEYS.tray, next ?? 'none');
  }, []);
  const press = (pressed: Tray) =>
    open(pressed !== tray ? pressed : pressed === 'keys' ? null : 'keys');
  return { tray, open, press };
}

/**
 * The tray. The keys stay on the page behind whatever is open, so their octave and wheels are as they were left; the
 * computer's keys and a MIDI keyboard never go through them, and play whatever the tray holds. The rest are drawn only
 * while they are open.
 */
export function DeckTray({
  tray,
  keys,
  sequencer,
  effects,
  scope,
}: { tray: OpenTray } & Record<Tray, ReactNode>) {
  return (
    <div className="kys-deck-tray" data-tray={tray ?? 'none'} hidden={tray === null}>
      <div className="kys-deck-tray-keys" hidden={tray !== 'keys'}>
        {keys}
      </div>
      {tray === 'sequencer' && sequencer}
      {tray === 'effects' && effects}
      {tray === 'scope' && scope}
    </div>
  );
}

/** One of the bar's switches, its lamp lit while what it opens is in the tray. */
export function TraySwitch({
  name,
  word = name,
  help,
  on,
  onPress,
  children,
  ref,
}: {
  name: string;
  /** What is printed, where it says more than the name. */
  word?: ReactNode;
  help: string;
  on: boolean;
  onPress: () => void;
  /** Drawn after its word: what it is doing while it is closed. */
  children?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}) {
  return (
    <PlayerTip name={name} help={help}>
      <button
        ref={ref}
        type="button"
        aria-pressed={on}
        aria-label={name}
        onClick={onPress}
        className="kys-tray-switch"
      >
        <span className="kys-strip-lamp" aria-hidden="true" />
        {word}
        {children}
      </button>
    </PlayerTip>
  );
}

/**
 * The tempo on the bar: the pattern's, set by typing it or with the arrow keys. `held` says why it cannot be set here,
 * where something else sets it (a MIDI clock, or a knob on the panel).
 */
export function TempoReadout({
  bpm,
  min,
  max,
  held,
  onTempo,
}: {
  bpm: number;
  min: number;
  max: number;
  held: string | null;
  onTempo: (bpm: number) => void;
}) {
  const [typed, setTyped] = useState<string | null>(null);
  const set = (to: number) => onTempo(Math.max(min, Math.min(max, Math.round(to))));
  const commit = () => {
    const to = Number(typed);
    if (typed !== null && typed.trim() !== '' && Number.isFinite(to)) set(to);
    setTyped(null);
  };
  return (
    <PlayerTip
      name="Tempo"
      help={
        held ?? 'How fast the pattern plays, in beats a minute. Type it, or use the arrow keys.'
      }
    >
      <label className="kys-tempo" data-held={held !== null || undefined}>
        <input
          aria-label="Tempo"
          inputMode="numeric"
          readOnly={held !== null}
          value={typed ?? String(Math.round(bpm))}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => setTyped(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit();
            else if (e.key === 'Escape') setTyped(null);
            else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && held === null) {
              e.preventDefault();
              setTyped(null);
              set(bpm + (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1));
            }
          }}
        />
        <span aria-hidden="true">BPM</span>
      </label>
    </PlayerTip>
  );
}
