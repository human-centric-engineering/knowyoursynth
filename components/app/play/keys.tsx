'use client';

import '@/components/app/play/play.css';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from 'react';

import { KEY_LETTER, keySemitone, takesLetters } from '@/components/app/play/computer-keys';
import { notesStore, useStore } from '@/components/app/synth/stores';

/** The lowest key, C2, and the C the letter A plays: the synth page's, so a tune goes over to it unchanged. */
const LOW = 36;
const LETTERS_FROM = 48;
/** C2 to C6. */
const WHITES = Array.from(
  { length: 29 },
  (_, i) => LOW + [0, 2, 4, 5, 7, 9, 11][i % 7] + 12 * Math.floor(i / 7)
);
const hasSharp = (n: number): boolean => ![4, 11].includes(n % 12) && n < WHITES[WHITES.length - 1];

const NAMES = [
  'C',
  'C sharp',
  'D',
  'D sharp',
  'E',
  'F',
  'F sharp',
  'G',
  'G sharp',
  'A',
  'A sharp',
  'B',
];
const nameOf = (n: number): string => `${NAMES[n % 12]} ${Math.floor(n / 12) - 1}`;

/**
 * Four octaves of keys, without the synth page's octave, Hold and wheels (`f-play-anywhere` t-480): by pointer, by several
 * fingers at once, by the computer's letters while `typed`, and with the arrow keys and Space from the one key that takes
 * the focus. It brings nothing with it, so a page can show it before anything can sound.
 *
 * Letters play while `within` is on the screen, and not while someone is typing or choosing from a list.
 */
export function PianoKeys({
  label,
  typed,
  within,
  onNote,
}: {
  label: string;
  typed: boolean;
  within: RefObject<HTMLElement | null>;
  onNote: (note: number, on: boolean) => void;
}) {
  const sounding = useStore(notesStore);
  // What holds each note: a finger, a letter or Space. A note two of them hold sounds until both have let go.
  const held = useRef(new Map<string, number>());
  const [down, setDown] = useState<readonly number[]>([]);
  const [focused, setFocused] = useState(LETTERS_FROM);
  const tell = useRef(onNote);
  useEffect(() => {
    tell.current = onNote;
  });

  const set = useCallback((by: string, note: number | null) => {
    const was = held.current.get(by);
    if (was === (note ?? undefined)) return;
    held.current.delete(by);
    const others = new Set(held.current.values());
    if (was !== undefined && !others.has(was)) tell.current(was, false);
    if (note !== null) {
      held.current.set(by, note);
      if (!others.has(note)) tell.current(note, true);
    }
    setDown([...held.current.values()]);
  }, []);

  useEffect(() => {
    const up = (e: globalThis.PointerEvent) => set(`pointer ${e.pointerId}`, null);
    // A release this page will not hear: every one lets go now.
    const letGo = () => [...held.current.keys()].forEach((by) => set(by, null));
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    window.addEventListener('blur', letGo);
    return () => {
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      window.removeEventListener('blur', letGo);
      letGo();
    };
  }, [set]);

  useEffect(() => {
    if (!typed) return undefined;
    // By the physical key: its character can change between the press and the release (Shift turns `;` into `:`).
    const by = (e: globalThis.KeyboardEvent) => `letter ${e.code || e.key.toLowerCase()}`;
    const onDown = (e: globalThis.KeyboardEvent) => {
      const semi = keySemitone(e);
      if (semi === undefined || takesLetters(e.target)) return;
      const box = within.current?.getBoundingClientRect();
      if (!box || box.bottom < 0 || box.top > window.innerHeight) return;
      set(by(e), LETTERS_FROM + semi);
    };
    const letGo = () =>
      [...held.current.keys()].filter((k) => k.startsWith('letter')).forEach((k) => set(k, null));
    const onUp = (e: globalThis.KeyboardEvent) => {
      set(by(e), null);
      // macOS sends no key-up for a letter let go while Command is down.
      if (e.key === 'Meta') letGo();
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      letGo();
    };
  }, [typed, within, set]);

  const row = useRef<HTMLDivElement>(null);
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (!e.repeat) set('space', focused);
      return;
    }
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    // Along the keys on the screen: a narrow one leaves some out.
    const keys = [...(row.current?.querySelectorAll<HTMLElement>('[data-note]') ?? [])]
      .filter((k) => k.offsetParent !== null || k.dataset.note === String(focused))
      .sort((a, b) => Number(a.dataset.note) - Number(b.dataset.note));
    keys[keys.findIndex((k) => k.dataset.note === String(focused)) + step]?.focus();
  };

  const key = (n: number, colour: 'white' | 'black') => {
    const lit = down.includes(n) || sounding.includes(n);
    const letter = typed ? KEY_LETTER[n - LETTERS_FROM] : undefined;
    return (
      <button
        type="button"
        aria-label={nameOf(n)}
        data-note={n}
        data-on={lit || undefined}
        tabIndex={n === focused ? 0 : -1}
        className={`kys-piano-${colour}`}
        onFocus={() => setFocused(n)}
        onBlur={() => set('space', null)}
        onKeyDown={onKeyDown}
        onKeyUp={(e) => (e.key === ' ' || e.key === 'Enter') && set('space', null)}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e: PointerEvent<HTMLButtonElement>) => {
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          // No focus from a press, so Space afterwards is still the page's.
          e.preventDefault();
          // A finger is held to the first key it touches: let go, it can slide on to the next.
          if (e.currentTarget.hasPointerCapture?.(e.pointerId))
            e.currentTarget.releasePointerCapture(e.pointerId);
          set(`pointer ${e.pointerId}`, n);
        }}
        onPointerEnter={(e: PointerEvent<HTMLButtonElement>) => {
          if (held.current.has(`pointer ${e.pointerId}`)) set(`pointer ${e.pointerId}`, n);
        }}
      >
        {letter && <kbd aria-hidden="true">{letter}</kbd>}
        {n % 12 === 0 && <span aria-hidden="true">C{n / 12 - 1}</span>}
      </button>
    );
  };

  return (
    <div ref={row} role="group" aria-label={label} className="kys-piano">
      {WHITES.map((n) => (
        <div key={n}>
          {key(n, 'white')}
          {hasSharp(n) && key(n + 1, 'black')}
        </div>
      ))}
    </div>
  );
}
