/**
 * Playing notes from the computer's keyboard: which letter is which note, and where the choice to is kept
 * (`f-look-new-things` t-478). On its own, so Home can play by it without the synth page's keyboard or its storage.
 */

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

/** Semitones above the keyboard's C → the letter printed on that key. */
export const KEY_LETTER: Readonly<Record<number, string>> = Object.fromEntries(
  Object.entries(QWERTY).map(([k, v]) => [v, k.toUpperCase()])
);

/** Where "Play from the computer keyboard" is kept in this browser, with or without an account. */
export const COMPUTER_KEYS_KEY = 'kys.computerKeys';

/** The semitones a key press plays; undefined for one that plays nothing, a shortcut or a held key's repeat. */
export function keySemitone(e: {
  key: string;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
  repeat: boolean;
}): number | undefined {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return undefined;
  return QWERTY[e.key.toLowerCase()];
}

/** Somewhere letters mean something else: a field, an open list, a dialog. */
const TAKES_LETTERS =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="listbox"], [role="menu"], [role="dialog"], [role="alertdialog"], dialog';

/** Whether a press on `target` is someone typing or choosing, not playing. */
export const takesLetters = (target: EventTarget | null): boolean =>
  target instanceof Element && !!target.closest(TAKES_LETTERS);
