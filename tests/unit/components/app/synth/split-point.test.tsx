// @vitest-environment happy-dom

/**
 * Moving a split keyboard's split point (t-372): hold a SPLIT button on the panel and press a key, and that key
 * becomes the split instead of playing. The panel's Select marks the held button (`heldButtonStore`) from pointer down
 * until that pointer is let go anywhere, or while Enter / Space is held on it; `useSplitPoint` reads it when a key
 * arrives.
 *
 * @see components/app/synth/split-point.ts
 * @see components/app/panel/parts.tsx
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';

import { SynthPanel } from '@/components/app/panel/synth-panel';
import { useSplitPoint } from '@/components/app/synth/split-point';
import { heldButtonStore } from '@/components/app/synth/stores';
import type { SynthDef } from '@/lib/app/synths/contract';
import jupiter6 from '@/lib/app/synths/defs/jupiter-6';
import jupiter8 from '@/lib/app/synths/defs/jupiter-8';
import neutron from '@/lib/app/synths/defs/neutron';
import superGemini from '@/lib/app/synths/defs/super-gemini';

const IDENTITY = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };

beforeAll(() => {
  // happy-dom has no SVG geometry; the panel only needs the identity.
  Object.assign(SVGElement.prototype, {
    getScreenCTM: () => ({ ...IDENTITY, inverse: () => IDENTITY }),
  });
});

afterEach(() => {
  cleanup();
  heldButtonStore.set(null);
});

function panel(def: SynthDef) {
  const onChange = vi.fn();
  render(
    <SynthPanel
      def={def}
      values={def.init}
      cables={[]}
      onChange={onChange}
      onConnect={vi.fn()}
      onRemoveCable={vi.fn()}
    />
  );
  return onChange;
}

describe('holding SPLIT and pressing a key', () => {
  it.each([
    [jupiter6, 'KEY MODE: SPLIT-1'],
    [jupiter6, 'KEY MODE: SPLIT-2'],
    [jupiter8, 'KEY MODE: SPLIT'],
    [superGemini, 'KEYBOARD: SPLIT'],
  ] as const)('on the %s, %s held moves the split to the key, which does not play', (def, name) => {
    panel(def);
    const { result } = renderHook(() => useSplitPoint(def));
    expect(result.current.at).toBe(60);

    fireEvent.pointerDown(screen.getByRole('radio', { name }), { pointerId: 1 });
    let took = false;
    act(() => {
      took = result.current.take(53);
    });
    expect(took).toBe(true);
    expect(result.current.at).toBe(53);

    // let go anywhere: keys play again, and the split stays where it was put
    act(() => {
      window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1 }));
    });
    act(() => {
      took = result.current.take(72);
    });
    expect(took).toBe(false);
    expect(result.current.at).toBe(53);
  });

  it('leaves the keys alone with no button held, or with another button held', () => {
    panel(jupiter6);
    const { result } = renderHook(() => useSplitPoint(jupiter6));
    expect(result.current.take(48)).toBe(false);
    fireEvent.pointerDown(screen.getByRole('radio', { name: 'KEY MODE: WHOLE' }));
    expect(result.current.take(48)).toBe(false);
    expect(result.current.at).toBe(60);
  });

  it('holds the button from the keys too: Enter down holds it, Enter up lets go', () => {
    const onChange = panel(jupiter8);
    const { result } = renderHook(() => useSplitPoint(jupiter8));
    const split = screen.getByRole('radio', { name: 'KEY MODE: SPLIT' });

    fireEvent.keyDown(split, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledWith('kbd.keyMode', 'split');
    act(() => {
      expect(result.current.take(65)).toBe(true);
    });
    expect(result.current.at).toBe(65);

    // a held key repeats: that neither presses the button again nor lets it go
    fireEvent.keyDown(split, { key: 'Enter', repeat: true });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(heldButtonStore.get()).toEqual({ id: 'kbd.keyMode', v: 'split' });

    fireEvent.keyUp(split, { key: 'Enter' });
    expect(result.current.take(40)).toBe(false);
  });

  it('keeps the button held while another finger plays and lets go: only its own pointer releases it', () => {
    panel(jupiter6);
    const { result } = renderHook(() => useSplitPoint(jupiter6));
    fireEvent.pointerDown(screen.getByRole('radio', { name: 'KEY MODE: SPLIT-1' }), {
      pointerId: 1,
    });
    act(() => {
      window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 2 }));
      window.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 2 }));
    });
    act(() => {
      expect(result.current.take(55)).toBe(true);
    });
    act(() => {
      window.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 1 }));
    });
    expect(heldButtonStore.get()).toBeNull();
  });

  it('lets go when the window loses focus, so a release that never arrives leaves no key moving the split', () => {
    panel(jupiter8);
    const split = screen.getByRole('radio', { name: 'KEY MODE: SPLIT' });
    fireEvent.keyDown(split, { key: 'Enter' });
    expect(heldButtonStore.get()).toEqual({ id: 'kbd.keyMode', v: 'split' });
    act(() => {
      window.dispatchEvent(new Event('blur'));
    });
    expect(heldButtonStore.get()).toBeNull();
  });

  it('lets go when the held button leaves the page mid-press', () => {
    panel(jupiter8);
    fireEvent.pointerDown(screen.getByRole('radio', { name: 'KEY MODE: SPLIT' }), { pointerId: 1 });
    expect(heldButtonStore.get()).not.toBeNull();
    cleanup();
    expect(heldButtonStore.get()).toBeNull();
  });

  it('opens each synth at its own split, not one moved on another', () => {
    panel(jupiter6);
    const { result, rerender } = renderHook(({ def }) => useSplitPoint(def), {
      initialProps: { def: jupiter6 },
    });
    fireEvent.pointerDown(screen.getByRole('radio', { name: 'KEY MODE: SPLIT-1' }));
    act(() => {
      result.current.take(50);
    });
    rerender({ def: jupiter8 });
    expect(result.current.at).toBe(60);
  });

  it('has no split point on a synth whose split does not move, and never takes a key there', () => {
    const { result } = renderHook(() => useSplitPoint(neutron));
    heldButtonStore.set({ id: 'kbd.keyMode', v: 'split' });
    expect(result.current.at).toBeNull();
    expect(result.current.take(50)).toBe(false);
  });
});
