'use client';

/**
 * The on-screen keyboard: three octaves and a top C, the mod wheel (and the pitch wheel, on a synth that has one),
 * octave shift and hold.
 *
 * Transliterated from the prototype file `prototype/src/ui/Keyboard.jsx` (decision D3). What changed (`f-phone-and-tablet`):
 * - Each pointer holds its own note, so several fingers play a chord.
 * - Under `lg` the keys and buttons are finger-sized (44 px), so the keys scroll sideways, by a strip above them that
 *   a finger or the mouse drags. A swipe on the keys themselves plays rather than scrolls: a browser pan would cancel
 *   the pointer and cut a held note.
 */

import { useEffect, useId, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { CSSProperties, Dispatch, PointerEvent, SetStateAction } from 'react';
import { useWheelWanted } from '@/components/app/synth/sound-map';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { notesStore, useStore } from '@/components/app/synth/stores';
import { noteName } from '@/components/app/sequencer/labels';
import { PlayerTip } from '@/components/app/synth/player-tip';
import type { WheelSays } from '@/lib/app/synths/lib/performance';
import type { FollowSign } from '@/lib/app/sequencer/play-along';

const WHITE = [0, 2, 4, 5, 7, 9, 11];
const HAS_SHARP: Record<number, boolean> = { 0: true, 2: true, 5: true, 7: true, 9: true };

/** Computer key → semitones above the keyboard's C. */
export const QWERTY: Readonly<Record<string, number>> = {
  a: 0,
  w: 1,
  s: 2,
  e: 3,
  d: 4,
  f: 5,
  t: 6,
  g: 7,
  y: 8,
  h: 9,
  u: 10,
  j: 11,
  k: 12,
  o: 13,
  l: 14,
  p: 15,
  ';': 16,
};
const QWERTY_LABEL: Record<number, string> = Object.fromEntries(
  Object.entries(QWERTY).map(([k, v]) => [v, k.toUpperCase()])
);

/** The lowest and highest octave shift. */
export const OCTAVE_MIN = -1;
export const OCTAVE_MAX = 2;

/**
 * Under the wheel: "Mod" and a lamp for where pushing it sends modulation (`wheelReach`). Lit amber when it reaches
 * something, glowing harder as the wheel goes up; dark, ringed in the warning colour, when it reaches nowhere. Hover or
 * click it for the readout. The words are also in the page, hidden, for the wheel's `aria-describedby`.
 */
function WheelLamp({ says, value, id }: { says: WheelSays; value: number; id: string }) {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false); // opened by a click: stays until clicked again or dismissed
  const reaches = says.to !== 'Nowhere';
  const text = [says.from, says.to, says.hint].filter(Boolean).join(' ');
  const glow: CSSProperties & Record<'--wheel', number> = { '--wheel': value };
  return (
    <div className="flex items-center gap-1.5">
      <span className="kys-label text-(--kys-faint)">Mod</span>
      <span id={id} data-testid="wheel-says" className="sr-only">
        {text}
      </span>
      <Popover
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) setPinned(false);
        }}
      >
        <PopoverTrigger
          type="button"
          data-testid="wheel-lamp"
          aria-label={`Where the mod wheel reaches: ${reaches ? says.to.replace('→ ', '') : 'nowhere'}`}
          className="kys-wheel-lamp"
          data-reach={reaches ? 'yes' : 'no'}
          style={glow}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') setOpen(true);
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse' && !pinned) setOpen(false);
          }}
          onClick={(e) => {
            e.preventDefault(); // the open state is ours: a click pins it open, or closes a pinned one
            const pin = !pinned;
            setPinned(pin);
            setOpen(pin);
          }}
        >
          <span className="kys-wheel-lamp-dot" />
        </PopoverTrigger>
        <PopoverContent
          side="top"
          align="start"
          sideOffset={8}
          className="kys-wheel-readout w-56 p-3"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <p className="kys-label flex items-center gap-1.5 text-(--kys-faint)">
            <span className="kys-wheel-lamp-dot" data-reach={reaches ? 'yes' : 'no'} />
            Mod wheel · {Math.round(value * 100)}%
          </p>
          {says.from && <p className="mt-2 text-xs text-(--kys-muted)">{says.from}</p>}
          <p
            className={`text-sm font-medium ${reaches ? 'text-(--kys-text)' : 'text-(--kys-warn)'} ${says.from ? '' : 'mt-2'}`}
          >
            {says.to}
          </p>
          {says.hint && (
            <p className="mt-1.5 text-xs leading-snug text-(--kys-muted)">{says.hint}</p>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}

/** The lane's wheel position as an outline over the wheel, for the hand to follow (play-along, t-311). */
function WheelGhost({ top, testId }: { top: number; testId: string }) {
  return (
    <div
      aria-hidden="true"
      data-testid={testId}
      className="kys-wheel-ghost absolute inset-x-1 h-3 -translate-y-1/2 rounded-sm"
      style={{ top: `${top}%` }}
    />
  );
}

/** Under the wheels while playing along: how closely the hand is following the lane. */
function FollowLine({ follow }: { follow: FollowSign | null }) {
  return (
    <span
      role="status"
      data-testid="follow-sign"
      data-level={follow?.level ?? 'none'}
      className="kys-follow kys-label"
    >
      {follow?.label ?? 'Follow the outline'}
    </span>
  );
}

/** How far along a wheel the pointer is, 0 to 1: up it, or to the right along one on its side. */
const along01 = (e: { clientX: number; clientY: number }, r: DOMRect, flat: boolean) =>
  Math.max(
    0,
    Math.min(1, flat ? (e.clientX - r.left) / r.width : 1 - (e.clientY - r.top) / r.height)
  );

function ModWheel({
  value,
  onChange,
  says,
  lane,
  ghost = null,
  flat = false,
}: {
  value: number;
  onChange: Dispatch<SetStateAction<number>>;
  says: WheelSays | null;
  lane: boolean;
  /** Where the lane has the wheel, for the hand to follow (play-along, t-311); null: none on this step. */
  ghost?: number | null;
  /** On its side, up to the right: in the sequencer's rack, which is too low for one standing. */
  flat?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const saysId = useId();
  const wanted = useWheelWanted(); // the sound map says: pushing this up would bring in the dark control being pointed at
  const set = (e: PointerEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    onChange(along01(e, ref.current.getBoundingClientRect(), flat));
  };
  return (
    <div className="kys-wheel flex flex-col items-center gap-1" data-flat={flat || undefined}>
      <div
        ref={ref}
        role="slider"
        tabIndex={0}
        aria-orientation={flat ? 'horizontal' : 'vertical'}
        aria-label="Mod wheel"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value * 100)}
        aria-valuetext={`${Math.round(value * 100)}%${lane ? ', played by a lane' : ''}${ghost !== null ? `, the lane at ${Math.round(ghost * 100)}%` : ''}`}
        aria-describedby={says && !wanted ? saysId : undefined}
        className={`relative h-24 w-11 touch-none overflow-hidden rounded-md border bg-(--kys-desk) lg:w-9 ${wanted ? 'kys-pulse border-dashed border-(--kys-text) outline-2 outline-offset-2 outline-(--kys-text) outline-dashed' : 'border-(--kys-line)'}`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          set(e);
        }}
        onPointerMove={(e) => {
          if (e.buttons) set(e);
        }}
        onKeyDown={(e) => {
          // From where the hand has it: `value` may be a lane's, while one plays the wheel (`performance.ts`).
          const dir = turnOf(e.key, flat);
          if (dir) onChange((w) => Math.max(0, Math.min(1, w + dir * 0.05)));
        }}
      >
        <div
          className={`absolute inset-x-0 bottom-0 ${lane ? 'kys-wheel-lane-fill' : 'bg-(--kys-accent)/40'}`}
          style={{ height: `${value * 100}%` }}
        />
        {/* A lane is playing the wheel: its colour down the wheel's edge (`f-performance-wheels`). */}
        {lane && (
          <div
            data-testid="wheel-lane-mark"
            className="kys-wheel-lane-mark absolute inset-y-0 left-0 w-1"
          />
        )}
        <div
          className="kys-wheel-handle absolute inset-x-1 h-3 -translate-y-1/2 rounded-sm bg-(--kys-muted) shadow"
          style={{ top: `${(1 - value) * 84 + 8}%` }}
        />
        {ghost !== null && (
          <WheelGhost top={(1 - Math.max(0, Math.min(1, ghost))) * 84 + 8} testId="wheel-ghost" />
        )}
      </div>
      {wanted || !says ? (
        <span className={`kys-label ${wanted ? 'text-(--kys-text)' : 'text-(--kys-faint)'}`}>
          {wanted ? 'Push up' : 'Mod'}
        </span>
      ) : (
        <WheelLamp says={says} value={value} id={saysId} />
      )}
    </div>
  );
}

/**
 * The pitch wheel (`f-performance-wheels`): -1 to 1, 0 in the middle, where it springs back to when let go, as the
 * hardware's does on its spring. Shown only on a synth that declares one (`SynthDef.performance.bend`).
 */
export interface PitchWheelProps {
  /** As drawn: a lane's while one plays it, else the hand's. */
  value: number;
  /** Moves the hand's pitch wheel; the arrow keys step it from the hand's own position. */
  onChange: Dispatch<SetStateAction<number>>;
  /** How far it bends at either end, in semitones. */
  range: number;
  /** A lane is playing the pitch wheel now. */
  lane: boolean;
}

/** Playing along with a pattern's wheel lanes (t-311): where they have the wheels, and how closely the hand follows. */
export interface WheelsAlong {
  /** The lanes' mod wheel and pitch wheel on the step being heard; null where a wheel has none there. */
  wheel: number | null;
  bend: number | null;
  follow: FollowSign | null;
}

/** Which way an arrow key turns a wheel: up and down, and along one on its side. */
const turnOf = (key: string, flat: boolean): 1 | -1 | null =>
  key === 'ArrowUp' || (flat && key === 'ArrowRight')
    ? 1
    : key === 'ArrowDown' || (flat && key === 'ArrowLeft')
      ? -1
      : null;

/** How far an arrow key moves the pitch wheel. Let go of the key and it springs back. */
const BEND_STEP = 0.25;

const semis = (v: number, range: number) => {
  const r = Math.round(v * range * 10) / 10;
  return r === 0
    ? 'centre'
    : `${r > 0 ? '+' : '−'}${Math.abs(r)} semitone${Math.abs(r) === 1 ? '' : 's'}`;
};

function PitchWheel({
  value,
  onChange,
  range,
  lane,
  ghost = null,
  flat = false,
}: PitchWheelProps & { ghost?: number | null; flat?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const set = (e: PointerEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    onChange(along01(e, ref.current.getBoundingClientRect(), flat) * 2 - 1);
  };
  const letGo = () => onChange(0); // the spring: back to the middle
  const arrows = useRef(new Set<string>()); // the arrow keys held down: let go of the last, and it springs back
  const v = Math.max(-1, Math.min(1, value));
  const low = -range; // all the way down, in semitones
  return (
    <div className="kys-wheel flex flex-col items-center gap-1" data-flat={flat || undefined}>
      <div
        ref={ref}
        role="slider"
        tabIndex={0}
        aria-orientation={flat ? 'horizontal' : 'vertical'}
        aria-label="Pitch wheel"
        aria-valuemin={low}
        aria-valuemax={range}
        aria-valuenow={Math.round(v * range * 10) / 10}
        aria-valuetext={`${semis(v, range)}${lane ? ', played by a lane' : ''}${ghost !== null ? `, the lane at ${semis(Math.max(-1, Math.min(1, ghost)), range)}` : ''}`}
        data-testid="pitch-wheel"
        className="relative h-24 w-11 touch-none overflow-hidden rounded-md border border-(--kys-line) bg-(--kys-desk) lg:w-9"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId);
          set(e);
        }}
        onPointerMove={(e) => {
          if (e.buttons) set(e);
        }}
        onPointerUp={letGo}
        onPointerCancel={letGo}
        onLostPointerCapture={letGo}
        onBlur={() => {
          arrows.current.clear();
          letGo();
        }}
        onKeyDown={(e) => {
          const dir = turnOf(e.key, flat);
          if (!dir) return;
          e.preventDefault(); // bending, not scrolling the page
          arrows.current.add(e.key);
          // From where the hand has it: `value` may be a lane's, while one plays the pitch wheel.
          onChange((b) => Math.max(-1, Math.min(1, b + dir * BEND_STEP)));
        }}
        onKeyUp={(e) => {
          if (!turnOf(e.key, flat)) return;
          arrows.current.delete(e.key);
          if (arrows.current.size === 0) letGo();
        }}
      >
        {/* The middle, where it rests. */}
        <div className="absolute inset-x-0 top-1/2 h-px bg-(--kys-line)" />
        <div
          className={`absolute inset-x-0 ${lane ? 'kys-wheel-lane-fill' : 'bg-(--kys-accent)/40'}`}
          style={
            v >= 0 ? { bottom: '50%', height: `${v * 50}%` } : { top: '50%', height: `${-v * 50}%` }
          }
        />
        {lane && (
          <div
            data-testid="bend-lane-mark"
            className="kys-wheel-lane-mark absolute inset-y-0 left-0 w-1"
          />
        )}
        <div
          className="kys-wheel-handle absolute inset-x-1 h-3 -translate-y-1/2 rounded-sm bg-(--kys-muted) shadow"
          style={{ top: `${(1 - (v + 1) / 2) * 84 + 8}%` }}
        />
        {ghost !== null && (
          <WheelGhost
            top={(1 - (Math.max(-1, Math.min(1, ghost)) + 1) / 2) * 84 + 8}
            testId="bend-ghost"
          />
        )}
      </div>
      <span className="kys-label text-(--kys-faint)">Pitch</span>
    </div>
  );
}

export interface KeyboardProps {
  octave: number;
  onOctave: (o: number) => void;
  /** The wheel as drawn: a lane's while one plays it, else the hand's. */
  wheel: number;
  /** Moves the hand's wheel; the arrow keys step it from the hand's own position. */
  onWheel: Dispatch<SetStateAction<number>>;
  /** Where the wheel sends modulation, said under it. Absent: the routing says nothing of it, and it reads "Mod". */
  wheelSays?: WheelSays | null;
  /** A lane is playing the wheel now. */
  wheelLane?: boolean;
  /** The pitch wheel, beside the mod wheel. Absent: the synth has none, and none is drawn. */
  bend?: PitchWheelProps | null;
  /** Playing along with the pattern's wheel lanes: their ghosts on the wheels, and the sign under them. */
  along?: WheelsAlong | null;
  hold: boolean;
  onHold: (h: boolean) => void;
  /** Where a split keyboard divides (a MIDI note, the upper half's lowest key), said under Hold. Absent: not split. */
  split?: number | null;
  noteOn: (n: number) => void;
  noteOff: (n: number) => void;
  /**
   * In the player's tray (`f-player-frame` t-455): the octave and Hold first, in a box, then the wheels, then taller keys.
   * `strip` is the same in one low line, for the sequencer's rack (`f-sequencer-tray` t-459), where the tray is the rack's.
   * `phone` is the phone player's (`f-phone-look`): the deck's keys, 44 px wide, with the strip that scrolls them, and the
   * octave and Hold in a line of their own.
   */
  deck?: boolean | 'strip' | 'phone';
  /** The computer's own keys play these, so each has its letter. Not where nothing hears them, or when they are switched off. */
  typed?: boolean;
  /** Whether it has a Hold of its own. Not in the strip beside the arp's, which is the same one. */
  holds?: boolean;
}

export function Keyboard({
  octave,
  onOctave,
  wheel,
  onWheel,
  wheelSays = null,
  wheelLane = false,
  bend = null,
  along = null,
  hold,
  onHold,
  split = null,
  noteOn,
  noteOff,
  deck = false,
  typed = true,
  holds = true,
}: KeyboardProps) {
  const active = useStore(notesStore);
  // The keys' scroller, and the drag on the strip that scrolls it: by the page, not the browser, so a mouse drags it
  // too, and a finger is not left to a pan the browser may not start inside a scroller.
  const scroller = useRef<HTMLDivElement | null>(null);
  const strip = useRef<{ id: number; x: number; left: number } | null>(null);
  const stripProps = {
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
      const el = scroller.current;
      if (!el) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      strip.current = { id: e.pointerId, x: e.clientX, left: el.scrollLeft };
    },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
      const d = strip.current;
      const el = scroller.current;
      if (!d || !el || d.id !== e.pointerId) return;
      el.scrollLeft = d.left - (e.clientX - d.x);
    },
    onPointerUp: (e: PointerEvent<HTMLDivElement>) => {
      if (strip.current?.id === e.pointerId) strip.current = null;
    },
    onPointerCancel: (e: PointerEvent<HTMLDivElement>) => {
      if (strip.current?.id === e.pointerId) strip.current = null;
    },
  };
  // One note per finger (or mouse), so a chord holds on a poly. A mono still gets last-note priority from the engine.
  const down = useRef(new Map<number, number>());
  const base = 36 + octave * 12;
  const whites: number[] = [];
  for (let o = 0; o < 3; o++) WHITE.forEach((s) => whites.push(base + o * 12 + s));
  whites.push(base + 36);

  /** Whether a pointer other than `id` is holding note `n`: then that note keeps sounding. */
  const heldByOther = (n: number, id: number) =>
    [...down.current].some(([p, held]) => p !== id && held === n);

  // The latest `noteOff`, so the listeners below are not swapped (and the fingers let go) each time Hold changes it.
  const noteOffRef = useRef(noteOff);
  useEffect(() => {
    noteOffRef.current = noteOff;
  });
  useEffect(() => {
    const held = down.current;
    const up = (e: globalThis.PointerEvent) => {
      const n = held.get(e.pointerId);
      if (n == null) return;
      held.delete(e.pointerId);
      if (![...held.values()].includes(n)) noteOffRef.current(n);
    };
    // A release the keyboard will not hear (outside the window, or after it is gone) lets every finger go now.
    const letGo = () => {
      new Set(held.values()).forEach((n) => noteOffRef.current(n));
      held.clear();
    };
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    window.addEventListener('blur', letGo);
    return () => {
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      window.removeEventListener('blur', letGo);
      letGo();
    };
  }, []);

  const press = (id: number, n: number) => {
    const prev = down.current.get(id);
    if (prev === n) return;
    if (prev != null && !heldByOther(prev, id)) noteOff(prev);
    const sounding = heldByOther(n, id);
    down.current.set(id, n);
    if (!sounding) noteOn(n);
  };
  const keyProps = (n: number) => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      // Touch captures the pointer to the first key; releasing it lets a finger slide onto the next one.
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        /* not captured */
      }
      press(e.pointerId, n);
    },
    onPointerEnter: (e: PointerEvent<HTMLButtonElement>) => {
      if (e.buttons && down.current.has(e.pointerId)) press(e.pointerId, n);
    },
  });
  const qLabel = (n: number) => (typed ? QWERTY_LABEL[n - (base + 12)] : undefined);

  const wheels = (
    <div
      className={
        deck === 'strip'
          ? 'kys-deck-wheels'
          : deck === 'phone'
            ? 'kys-phone-wheels'
            : deck
              ? 'kys-deck-box kys-deck-wheels'
              : 'flex flex-col items-center gap-1'
      }
    >
      <div className="flex items-stretch gap-3">
        {bend && <PitchWheel {...bend} ghost={along?.bend ?? null} flat={deck === 'strip'} />}
        <ModWheel
          value={wheel}
          onChange={onWheel}
          says={wheelSays}
          lane={wheelLane}
          ghost={along?.wheel ?? null}
          flat={deck === 'strip'}
        />
      </div>
      {along && <FollowLine follow={along.follow} />}
    </div>
  );
  const keys = (
    <div
      ref={scroller}
      className={`kys-scroll min-w-0 flex-1 overflow-x-auto rounded-md ${deck === 'phone' ? 'kys-phone-scroller' : ''}`}
    >
      <div
        className={
          deck === 'strip' ? '' : deck === true ? 'min-w-[420px]' : 'min-w-[980px] lg:min-w-[620px]'
        }
      >
        {/* What a finger drags to scroll the keys, since a drag on the keys plays them. */}
        <div
          aria-hidden="true"
          data-testid="key-scroll-strip"
          {...stripProps}
          className={
            deck === 'phone'
              ? 'kys-phone-strip'
              : 'mb-1 flex h-7 cursor-grab touch-none items-center rounded-md border border-(--kys-line) bg-[repeating-linear-gradient(90deg,var(--kys-line)_0_1px,transparent_1px_10px)] select-none active:cursor-grabbing lg:hidden'
          }
        >
          <span className="kys-label sticky left-2 rounded bg-(--kys-surface) px-1.5 text-(--kys-faint)">
            Drag here to scroll the keys
          </span>
        </div>
        <div
          className={
            deck
              ? 'kys-deck-keys'
              : 'relative flex h-28 touch-none rounded-md border border-(--kys-line) bg-(--kys-desk) p-1 select-none'
          }
        >
          {whites.map((n, i) => {
            const on = active.includes(n);
            const sharp = HAS_SHARP[(n - base) % 12] && i < whites.length - 1 ? n + 1 : null;
            return (
              <div key={n} className="relative flex-1">
                <button
                  type="button"
                  aria-label={`Note ${n}`}
                  {...keyProps(n)}
                  className={
                    deck
                      ? `kys-deck-white ${on ? 'is-down' : ''}`
                      : `flex h-full w-full items-end justify-center rounded-b-[5px] border border-black/25 pb-1 font-mono text-[12px] ${on ? 'bg-(--kys-accent) text-(--kys-accent-ink)' : 'bg-[#f1efe9] text-black/60'}`
                  }
                >
                  {deck !== 'phone' && (qLabel(n) || '')}
                  {/* On the strip's narrow keys, only where no letter is. */}
                  {deck && (n - base) % 12 === 0 && !(deck === 'strip' && qLabel(n)) && (
                    <span>{noteName(n)}</span>
                  )}
                </button>
                {sharp != null && (
                  <button
                    type="button"
                    aria-label={`Note ${sharp}`}
                    {...keyProps(sharp)}
                    className={
                      deck
                        ? `kys-deck-black ${active.includes(sharp) ? 'is-down' : ''}`
                        : `absolute top-0 right-0 z-10 flex h-[60%] w-[62%] translate-x-1/2 items-end justify-center rounded-b-[4px] border border-black pb-1 font-mono text-[12px] ${active.includes(sharp) ? 'bg-(--kys-accent) text-(--kys-accent-ink)' : 'bg-[#16171a] text-white/60'}`
                    }
                  >
                    {deck !== 'phone' && (qLabel(sharp) || '')}
                  </button>
                )}
              </div>
            );
          })}
        </div>
        {/* The octaves' Cs, under their keys, so the keys keep the letters that play them. */}
        <div aria-hidden="true" className={deck ? 'hidden' : 'flex px-1 pt-1'}>
          {whites.map((n) => (
            <span
              key={n}
              className="flex-1 text-center font-mono text-[12px] leading-none text-(--kys-faint)"
            >
              {(n - base) % 12 === 0 ? `C${Math.floor(n / 12) - 1}` : ''}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
  if (deck === 'strip')
    return (
      <div className="kys-deck-strip" role="group" aria-label="The keys on screen">
        <div className="kys-deck-strip-octave">
          <PlayerTip name="Keys an octave lower" help="Moves the keys here down an octave.">
            <button
              type="button"
              className="kys-seq-tool"
              aria-label="Keys an octave lower"
              disabled={octave <= OCTAVE_MIN}
              onClick={() => onOctave(Math.max(OCTAVE_MIN, octave - 1))}
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
          </PlayerTip>
          <span className="kys-deck-value">{noteName(base)}</span>
          <PlayerTip name="Keys an octave higher" help="Moves the keys here up an octave.">
            <button
              type="button"
              className="kys-seq-tool"
              aria-label="Keys an octave higher"
              disabled={octave >= OCTAVE_MAX}
              onClick={() => onOctave(Math.min(OCTAVE_MAX, octave + 1))}
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </PlayerTip>
        </div>
        {holds && (
          <PlayerTip name="Hold notes" help="Keys let go keep sounding, until Hold is off.">
            <button
              type="button"
              aria-pressed={hold}
              aria-label="Hold notes"
              onClick={() => onHold(!hold)}
              className={`kys-seq-toggle ${hold ? 'is-on' : ''}`}
            >
              <span className={`kys-led ${hold ? 'is-lit' : ''}`} aria-hidden="true" />
              Hold
            </button>
          </PlayerTip>
        )}
        {wheels}
        {keys}
      </div>
    );
  if (deck === 'phone')
    return (
      <div className="kys-phone-keyboard">
        <div className="kys-phone-octave">
          <button
            type="button"
            className="kys-deck-cap"
            aria-label="Octave down"
            disabled={octave <= OCTAVE_MIN}
            onClick={() => onOctave(Math.max(OCTAVE_MIN, octave - 1))}
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <span className="kys-deck-value">{noteName(base)}</span>
          <button
            type="button"
            className="kys-deck-cap"
            aria-label="Octave up"
            disabled={octave >= OCTAVE_MAX}
            onClick={() => onOctave(Math.min(OCTAVE_MAX, octave + 1))}
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="kys-phone-hold">
          {split != null && (
            <span title="Hold a SPLIT button on the panel and press a key to move the split">
              Split at {noteName(split)}
            </span>
          )}
          <button
            type="button"
            aria-pressed={hold}
            onClick={() => onHold(!hold)}
            className="kys-deck-cap"
          >
            Hold notes
            <span className="kys-deck-led" aria-hidden="true" />
          </button>
        </div>
        {wheels}
        {keys}
      </div>
    );
  if (deck)
    return (
      <div className="kys-deck-row">
        <div className="kys-deck-box kys-deck-octave">
          <div className="flex items-center justify-between gap-1.5">
            <span className="kys-deck-name">Octave</span>
            <span className="flex items-center gap-1">
              <button
                type="button"
                className="kys-deck-cap is-square"
                aria-label="Octave down"
                disabled={octave <= OCTAVE_MIN}
                onClick={() => onOctave(Math.max(OCTAVE_MIN, octave - 1))}
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>
              {/* The lowest key's note, which says where the keys are better than a count of octaves does. */}
              <span className="kys-deck-value">{noteName(base)}</span>
              <button
                type="button"
                className="kys-deck-cap is-square"
                aria-label="Octave up"
                disabled={octave >= OCTAVE_MAX}
                onClick={() => onOctave(Math.min(OCTAVE_MAX, octave + 1))}
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </span>
          </div>
          <button
            type="button"
            aria-pressed={hold}
            onClick={() => onHold(!hold)}
            className="kys-deck-cap"
          >
            Hold notes
            <span className="kys-deck-led" aria-hidden="true" />
          </button>
          <p className="kys-deck-hint">
            {split != null ? (
              <span title="Hold a SPLIT button on the panel and press a key to move the split">
                Split at {noteName(split)}
              </span>
            ) : (
              `${typed ? 'Type, click' : 'Click'} or plug in a MIDI keyboard.`
            )}
          </p>
        </div>
        {wheels}
        {keys}
      </div>
    );
  return (
    // min-w-0: a grid cell would otherwise grow to the keys' full width and widen the page.
    <div className="flex min-w-0 flex-wrap items-stretch gap-3 sm:flex-nowrap">
      {/* Left of the mod wheel, as on the Minimoog. */}
      {wheels}
      {keys}
      <div className="flex shrink-0 justify-between gap-1 max-sm:order-last max-sm:w-full max-sm:items-center max-sm:gap-3 sm:w-32 sm:flex-col lg:w-[74px]">
        <div className="flex items-center justify-between rounded-md border border-(--kys-line) bg-(--kys-surface)">
          <button
            type="button"
            className="h-11 w-11 text-(--kys-muted) hover:text-(--kys-text) lg:h-auto lg:w-auto lg:px-2 lg:py-1"
            aria-label="Octave down"
            onClick={() => onOctave(Math.max(OCTAVE_MIN, octave - 1))}
          >
            −
          </button>
          <span className="font-mono text-xs text-(--kys-muted)">
            {octave > 0 ? `+${octave}` : octave}
          </span>
          <button
            type="button"
            className="h-11 w-11 text-(--kys-muted) hover:text-(--kys-text) lg:h-auto lg:w-auto lg:px-2 lg:py-1"
            aria-label="Octave up"
            onClick={() => onOctave(Math.min(OCTAVE_MAX, octave + 1))}
          >
            +
          </button>
        </div>
        <span className="kys-label text-center text-(--kys-faint) max-sm:mr-auto">Octave</span>
        <button
          type="button"
          aria-pressed={hold}
          onClick={() => onHold(!hold)}
          className={`kys-label h-11 rounded-md border px-2 lg:h-auto lg:py-1.5 ${hold ? 'border-(--kys-accent) bg-(--kys-accent) text-(--kys-accent-ink)' : 'border-(--kys-line) bg-(--kys-surface) text-(--kys-muted) hover:text-(--kys-text)'}`}
        >
          Hold
        </button>
        {split != null && (
          <span
            className="kys-label text-center text-(--kys-faint)"
            title="Hold a SPLIT button on the panel and press a key to move the split"
          >
            Split {noteName(split)}
          </span>
        )}
      </div>
    </div>
  );
}
