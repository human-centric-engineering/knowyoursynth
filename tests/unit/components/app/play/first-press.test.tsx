// @vitest-environment happy-dom

/**
 * The very first press of a visit (`f-play-anywhere` t-479), while the voice itself is still being fetched: sound is asked
 * for in the press, on a context the engine will take, and that context is closed if the press is called off first.
 *
 * In a file of its own, since the voice is fetched once a visit.
 *
 * @see components/app/play/patch-player.ts
 */
import { expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';

import { PlayPatch } from '@/components/app/play/play-patch';

const { gate, voice } = vi.hoisted(() => {
  let open!: () => void;
  const waiting = new Promise<void>((r) => (open = r));
  return {
    gate: { waiting, open: () => open() },
    voice: { startSound: vi.fn(), playTune: vi.fn(), setEffects: vi.fn(), silence: vi.fn() },
  };
});
vi.mock('@/components/app/play/voice', async () => {
  await gate.waiting;
  return voice;
});
vi.mock('@/lib/app/synths/defs/load', () => ({ loadSynthDef: async () => ({ id: 'model-d' }) }));
vi.mock('@/lib/api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/api/client')>()),
  apiClient: { get: async () => ({ synthId: 'model-d', panel: { values: {}, cables: [] } }) },
}));

it('claims a context in the press, and closes it when its card goes before the voice arrives', async () => {
  const made: { resume: ReturnType<typeof vi.fn>; close: ReturnType<typeof vi.fn> }[] = [];
  Object.assign(window, {
    AudioContext: class {
      state = 'suspended';
      resume = vi.fn(() => Promise.resolve());
      close = vi.fn(() => Promise.resolve());
      constructor() {
        made.push(this);
      }
    },
  });
  const card = <PlayPatch patch={{ kind: 'shared', synthId: 'model-d', id: 'a' }} name="A" />;
  const { unmount } = render(card);
  expect(made).toHaveLength(0);
  // Not awaited: what has happened by the time the click returns happened inside the press.
  act(() => screen.getByRole('button', { name: 'Play A' }).click());
  expect(made).toHaveLength(1);
  expect(made[0].resume).toHaveBeenCalledTimes(1);

  unmount();
  expect(made[0].close).toHaveBeenCalledTimes(1);
  gate.open();
  await act(async () => {
    await new Promise((r) => setTimeout(r, 20));
  });
  expect(voice.startSound).not.toHaveBeenCalled();
  expect(voice.playTune).not.toHaveBeenCalled();
  expect(made).toHaveLength(1);
});
