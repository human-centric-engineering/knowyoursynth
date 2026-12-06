// @vitest-environment happy-dom

/**
 * The orientation tour, over the real Model D definition and the "Unusual on…" notes the read layer serves.
 *
 * The definition is passed bare, with no note attached, so every note the tour shows has come from the `notes` prop:
 * the API's rows, not the definition module.
 *
 * @see components/app/synth/tour.tsx
 */

import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { Tour } from '@/components/app/synth/tour';
import { findStore, focusStore, highlightStore } from '@/components/app/synth/stores';
import { getSynthDetail } from '@/lib/app/catalogue/read';
import { getSynthDef } from '@/lib/app/synths/defs';
import { buildTour } from '@/lib/app/synths/lib/tour';
import type { TourStop } from '@/lib/app/synths/lib/tour';
import type { UnusualNotes } from '@/lib/app/synths/contract';
import { modelDRows } from '@/tests/helpers/model-d-detail';
import { FULL_CATALOGUE } from '@/lib/app/catalogue/scope';

// The videos section's count is the links read layer's, tested there (`tests/unit/lib/app/links/read.test.ts`).
vi.mock('@/lib/app/links/read', () => ({
  summarisePublicLinks: vi.fn(async () => ({ count: 0, kinds: [] })),
  summariseSoundLinks: vi.fn(async () => ({})),
  summariseSongLinks: vi.fn(async () => new Map()),
}));
vi.mock('@/lib/db/client', () => ({
  prisma: {
    synth: { findFirst: vi.fn() },
    synthNote: { findMany: vi.fn() },
    // "Heard on" (the databank): none, unless a test says otherwise.
    bankInstrument: { findMany: vi.fn(async () => []) },
    bankSong: { findMany: vi.fn(async () => []) },
    // A synth's family (`f-synth-families`): none.
    synthFamily: { findFirst: vi.fn(async () => null) },
  },
}));

const found = getSynthDef('model-d');
if (!found) throw new Error('model-d is not registered');
const def = found;

let notes: UnusualNotes = {};
let stops: TourStop[] = [];

beforeAll(async () => {
  const { prisma } = await import('@/lib/db/client');
  const { stored, noteRows } = modelDRows();
  vi.mocked(prisma.synth.findFirst).mockResolvedValue(stored as never);
  vi.mocked(prisma.synthNote.findMany).mockResolvedValue(noteRows as never);
  const detail = await getSynthDetail('model-d', FULL_CATALOGUE);
  if (!detail) throw new Error('no Model D detail');
  notes = detail.notes.unusual;
  stops = buildTour(def, notes);
});

afterEach(() => {
  act(() => {
    findStore.set(null);
    focusStore.set(null);
    highlightStore.set([]);
  });
});

function setup(routed = true) {
  const onClose = vi.fn();
  const utils = render(<Tour def={def} notes={notes} routed={routed} onClose={onClose} />);
  return { ...utils, onClose };
}

const dialog = () => screen.getByRole('dialog', { name: 'Orientation tour of the Model D' });
const title = () => within(dialog()).getByRole('heading', { level: 2 }).textContent;
const stopIndex = (kind: TourStop['kind']) => stops.findIndex((s) => s.kind === kind);
const goTo = (i: number) =>
  fireEvent.click(screen.getByRole('button', { name: `Stop ${i + 1}: ${stops[i].title}` }));

describe('Tour', () => {
  it('has the Model D’s notes to show, or the note checks below prove nothing', () => {
    expect(def.controls.some((c) => c.unusual)).toBe(false);
    expect(Object.keys(notes).length).toBeGreaterThan(0);
    expect(stopIndex('naming')).toBeGreaterThan(0);
  });

  it('opens on the first stop, with the panel’s counts, and numbers the stops', () => {
    setup();
    const first = stops[0];
    if (first.kind !== 'intro') throw new Error('the tour does not open on its intro');
    expect(title()).toBe(first.title);
    expect(within(dialog()).getByText(`1 / ${stops.length}`)).toBeTruthy();
    expect(
      within(dialog()).getByText(
        new RegExp(`${first.counts.controls} knobs and switches, ${first.counts.jacks} sockets`)
      )
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Back' }).hasAttribute('disabled')).toBe(true);
  });

  it('shows the catalogue’s naming notes and rings every control they talk about', () => {
    setup();
    const i = stopIndex('naming');
    goTo(i);
    const stop = stops[i];
    if (stop.kind !== 'naming') throw new Error('not the naming stop');
    expect(title()).toBe(stop.title);
    for (const n of stop.notes) {
      expect(notes[n.id]).toBe(n.text);
      expect(within(dialog()).getByText(n.text)).toBeTruthy();
    }
    expect(highlightStore.get()).toEqual(stop.notes.flatMap((n) => n.ids));
  });

  it('lights a section’s areas on the panel, and keeps them lit when the faceplate clears the spotlight', () => {
    setup();
    const i = stopIndex('module');
    goTo(i);
    const stop = stops[i];
    if (stop.kind !== 'module') throw new Error('not a module stop');
    expect(findStore.get()).toEqual({ kind: 'areas', ids: stop.areaIds });
    act(() => findStore.set(null));
    expect(findStore.get()).toEqual({ kind: 'areas', ids: stop.areaIds });
  });

  it('finds a section’s control on the panel and opens it in the inspector from its chip', () => {
    setup();
    const i = stops.findIndex((s) => s.kind === 'module' && s.controls.length > 0);
    goTo(i);
    const stop = stops[i];
    if (stop.kind !== 'module') throw new Error('not a module stop');
    const c = stop.controls[0];
    const chips = within(dialog()).getByText(/What is in here/).parentElement;
    if (!chips) throw new Error('no chips');
    fireEvent.click(within(chips).getAllByRole('button')[0]);
    expect(findStore.get()).toEqual({ kind: 'control', id: c.id });
    expect(focusStore.get()).toMatchObject({ kind: 'control', id: c.id, tip: false });
  });

  it('moves with Next, Back and the arrow keys, and leaves the note keys alone', () => {
    const { onClose } = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(title()).toBe(stops[1].title);
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(title()).toBe(stops[2].title);
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(title()).toBe(stops[0].title);
    fireEvent.keyDown(window, { key: 'a' });
    expect(title()).toBe(stops[0].title);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('closes on Escape, on ×, and on Finish at the last stop', () => {
    const { onClose } = setup();
    fireEvent.keyDown(window, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'End the tour' }));
    goTo(stops.length - 1);
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('ends by pointing at the panel switches: sections, the Signal switches and the sensitive controls', () => {
    setup();
    goTo(stops.length - 1);
    for (const name of [
      'Explain sections',
      'Dim unused',
      'Live signal',
      'Signal diagram',
      'Show sensitive controls',
    ])
      expect(within(dialog()).getByText(name)).toBeTruthy();
  });

  it('leaves Live signal and Signal diagram out on a synth without a routing, where they are not on the rail', () => {
    setup(false);
    goTo(stops.length - 1);
    expect(within(dialog()).getByText('Dim unused')).toBeTruthy();
    expect(within(dialog()).queryByText('Live signal')).toBeNull();
    expect(within(dialog()).queryByText('Signal diagram')).toBeNull();
  });

  it('rings a naming note’s controls on hover, and finds the first on the panel on click', () => {
    setup();
    const i = stopIndex('naming');
    goTo(i);
    const stop = stops[i];
    if (stop.kind !== 'naming') throw new Error('not the naming stop');
    const n = stop.notes[0];
    const link = within(dialog()).getByTitle(`Find ${n.names[0]} on the panel`);
    fireEvent.pointerEnter(link);
    expect(highlightStore.get()).toEqual(n.ids);
    fireEvent.pointerLeave(link);
    expect(highlightStore.get()).toEqual([]);
    fireEvent.click(link);
    expect(findStore.get()).toEqual({ kind: n.kind, id: n.id });
    expect(focusStore.get()).toMatchObject({ kind: n.kind, id: n.id });
  });

  it('rings a control or socket on hover from its chip, and finds a socket on click', () => {
    setup();
    const i = stops.findIndex((s) => s.kind === 'module' && s.controls.length && s.jacks.length);
    goTo(i);
    const stop = stops[i];
    if (stop.kind !== 'module') throw new Error('not a module stop');
    const chips = within(dialog()).getByText(/What is in here/).parentElement;
    if (!chips) throw new Error('no chips');
    const buttons = within(chips).getAllByRole('button');
    const control = buttons[0];
    const jack = buttons[stop.controls.length];
    fireEvent.pointerEnter(control);
    expect(highlightStore.get()).toEqual([stop.controls[0].id]);
    fireEvent.pointerLeave(control);
    expect(highlightStore.get()).toEqual([]);
    fireEvent.pointerEnter(jack);
    expect(highlightStore.get()).toEqual([stop.jacks[0].id]);
    fireEvent.pointerLeave(jack);
    expect(highlightStore.get()).toEqual([]);
    fireEvent.click(jack);
    expect(findStore.get()).toEqual({ kind: 'jack', id: stop.jacks[0].id });
    expect(focusStore.get()).toMatchObject({ kind: 'jack', id: stop.jacks[0].id });
  });

  it('lights one area of a section with several from its name', () => {
    setup();
    const i = stops.findIndex((s) => s.kind === 'module' && s.areas.length > 1);
    goTo(i);
    const stop = stops[i];
    if (stop.kind !== 'module') throw new Error('not a module stop');
    const a = stop.areas[1];
    fireEvent.click(within(dialog()).getByRole('button', { name: a.label }));
    expect(findStore.get()).toEqual({ kind: 'area', id: a.id });
  });

  it('ignores keys typed into a text field', () => {
    const { onClose } = setup();
    const input = document.createElement('input');
    document.body.appendChild(input);
    try {
      fireEvent.keyDown(input, { key: 'ArrowRight' });
      fireEvent.keyDown(input, { key: 'Escape' });
      expect(title()).toBe(stops[0].title);
      expect(onClose).not.toHaveBeenCalled();
    } finally {
      input.remove();
    }
  });

  it('leaves Escape to a modal dialog over the page, and arrows something else already handled', () => {
    const { onClose } = setup();
    const modal = document.createElement('dialog');
    const inside = document.createElement('button');
    modal.appendChild(inside);
    document.body.appendChild(modal);
    try {
      fireEvent.keyDown(inside, { key: 'Escape' });
      fireEvent.keyDown(inside, { key: 'ArrowRight' });
      expect(onClose).not.toHaveBeenCalled();
      expect(title()).toBe(stops[0].title);
    } finally {
      modal.remove();
    }
    const handled = new KeyboardEvent('keydown', { key: 'ArrowRight', cancelable: true });
    handled.preventDefault();
    act(() => {
      window.dispatchEvent(handled);
    });
    expect(title()).toBe(stops[0].title);
  });

  it('clears the spotlight and highlight when it closes', () => {
    const { unmount } = setup();
    goTo(stopIndex('module'));
    expect(findStore.get()).not.toBeNull();
    unmount();
    expect(findStore.get()).toBeNull();
    expect(highlightStore.get()).toEqual([]);
  });
});
