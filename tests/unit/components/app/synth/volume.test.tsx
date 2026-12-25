// @vitest-environment happy-dom

/**
 * The volume on the play bar (t-475): kept in this browser, worked by keyboard, read out as a percentage.
 *
 * @see components/app/synth/volume.ts
 * @see components/app/synth/bar-controls.tsx
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { VolumeSlider } from '@/components/app/synth/bar-controls';
import { followVolume, setVolume } from '@/components/app/synth/volume';

const KEY = 'kys.volume';
const slider = () => screen.getByRole('slider', { name: 'App volume' });
const said = () => slider().getAttribute('aria-valuetext');

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe('VolumeSlider', () => {
  it('starts full, moves by the arrow keys, and is kept in this browser', () => {
    render(<VolumeSlider heard />);
    expect(said()).toBe('100%');
    fireEvent.keyDown(slider(), { key: 'ArrowLeft' });
    fireEvent.keyDown(slider(), { key: 'ArrowDown' });
    expect(said()).toBe('90%');
    expect(slider().getAttribute('aria-valuenow')).toBe('90');
    expect(window.localStorage.getItem(KEY)).toBe('90');
    fireEvent.keyDown(slider(), { key: 'Home' });
    expect(said()).toBe('0%');
    fireEvent.keyDown(slider(), { key: 'End' });
    expect(said()).toBe('100%');
  });

  it('opens at the level it was left at', () => {
    window.localStorage.setItem(KEY, '35');
    render(<VolumeSlider heard />);
    expect(said()).toBe('35%');
  });

  it.each(['"loud"', '-4', '900', '{}', 'not json'])('starts full where %s was stored', (raw) => {
    window.localStorage.setItem(KEY, raw);
    render(<VolumeSlider heard />);
    expect(said()).toBe('100%');
  });

  it('takes another tab’s change', () => {
    render(<VolumeSlider heard />);
    window.localStorage.setItem(KEY, '55');
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', { key: KEY, storageArea: window.localStorage })
      );
    });
    expect(said()).toBe('55%');
  });

  it('is lit only while the sound is on', () => {
    const { container, rerender } = render(<VolumeSlider heard={false} />);
    expect(container.querySelector('.kys-lit')).toBeNull();
    rerender(<VolumeSlider heard />);
    expect(container.querySelector('.kys-volume.kys-lit')).not.toBeNull();
  });

  it('is not an input, so the computer’s keys still play while it has the focus', () => {
    render(<VolumeSlider heard />);
    slider().focus();
    expect(document.activeElement).toBe(slider());
    expect(document.activeElement?.tagName).not.toBe('INPUT');
  });
});

describe('followVolume', () => {
  it('tells the level now and at each change, until it is stopped', () => {
    window.localStorage.setItem(KEY, '55');
    const hear = vi.fn();
    const stop = followVolume(hear);
    expect(hear.mock.calls).toEqual([[0.55]]);
    setVolume(80);
    expect(hear).toHaveBeenLastCalledWith(0.8);
    stop();
    setVolume(10);
    expect(hear).toHaveBeenCalledTimes(2);
  });

  it('is silent at nothing while the slider is there to turn it up, and full where there is none', () => {
    const hear = vi.fn();
    const stop = followVolume(hear);
    const { unmount } = render(<VolumeSlider heard />);
    fireEvent.keyDown(slider(), { key: 'Home' });
    expect(hear).toHaveBeenLastCalledWith(0);
    unmount();
    expect(hear).toHaveBeenLastCalledWith(1);
    render(<VolumeSlider heard />);
    expect(said()).toBe('0%');
    expect(hear).toHaveBeenLastCalledWith(0);
    stop();
  });

  it('is never too low to hear where there is no slider, and as low as it was left where there is one', () => {
    window.localStorage.setItem(KEY, '3');
    const hear = vi.fn();
    const stop = followVolume(hear);
    expect(hear.mock.calls).toEqual([[0.4]]);
    const { unmount } = render(<VolumeSlider heard />);
    expect(hear).toHaveBeenLastCalledWith(0.03);
    unmount();
    expect(hear).toHaveBeenLastCalledWith(0.4);
    // What is kept is what they chose.
    expect(window.localStorage.getItem(KEY)).toBe('3');
    stop();
  });
});
