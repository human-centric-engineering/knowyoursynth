// @vitest-environment happy-dom

/**
 * Which view a synth opens in under the phone player's query (`f-phone-player` t-408): the phone player unless the
 * full panel was chosen in this browser, and nothing chosen until the client has read both.
 *
 * @see components/app/phone-player/view-choice.ts
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
  readPhoneViewChoice,
  usePhoneView,
  writePhoneViewChoice,
} from '@/components/app/phone-player/view-choice';
import { PHONE_PLAYER_QUERY } from '@/components/app/synth/rotate-prompt';
import { STORAGE_KEYS } from '@/components/app/synth/storage';

function windowIs(phoneSized: boolean) {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches: phoneSized && query === PHONE_PLAYER_QUERY,
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }) as unknown as MediaQueryList
  );
}

beforeEach(() => window.localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('readPhoneViewChoice', () => {
  it('reads the full panel only from what it writes, and anything else as no choice', () => {
    expect(readPhoneViewChoice()).toBeNull();
    window.localStorage.setItem(STORAGE_KEYS.phoneView, '"panel"');
    expect(readPhoneViewChoice()).toBe('panel');
    window.localStorage.setItem(STORAGE_KEYS.phoneView, '"phone-ish"');
    expect(readPhoneViewChoice()).toBeNull();
    window.localStorage.setItem(STORAGE_KEYS.phoneView, '{not json');
    expect(readPhoneViewChoice()).toBeNull();
  });
});

describe('usePhoneView', () => {
  it('shows the phone player on a phone-sized window, and the panel once chosen, on this page at once', () => {
    windowIs(true);
    const { result } = renderHook(() => usePhoneView());
    expect(result.current.shown).toBe('phone');
    act(() => result.current.toPanel());
    expect(result.current.shown).toBe('panel');
    expect(result.current.phoneSized).toBe(true);
    act(() => result.current.toPhone());
    expect(result.current.shown).toBe('phone');
  });

  it('still reaches the full panel where storage cannot be written', () => {
    windowIs(true);
    writePhoneViewChoice(null);
    vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    const { result } = renderHook(() => usePhoneView());
    expect(result.current.shown).toBe('phone');
    act(() => result.current.toPanel());
    expect(result.current.shown).toBe('panel');
    expect(window.localStorage.getItem(STORAGE_KEYS.phoneView)).not.toContain('panel');
  });

  it('shows the panel on a bigger window whatever was chosen', () => {
    windowIs(false);
    writePhoneViewChoice(null);
    const { result } = renderHook(() => usePhoneView());
    expect(result.current.shown).toBe('panel');
  });

  it('chooses nothing on the server', () => {
    let shown: unknown = 'unset';
    function Probe() {
      shown = usePhoneView().shown;
      return null;
    }
    renderToString(<Probe />);
    expect(shown).toBeNull();
  });
});
