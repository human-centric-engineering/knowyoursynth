// @vitest-environment happy-dom

/**
 * A first press on a card by someone who came from a synth's page, where the engine is running already (`f-play-anywhere`
 * t-479): the context claimed for an engine that needs none is closed, not left open beside the engine's own.
 *
 * In a file of its own, since the voice is fetched once a visit.
 *
 * @see components/app/play/patch-player.ts
 */
import { expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { PlayPatch } from '@/components/app/play/play-patch';
import { takeClaimed } from '@/lib/app/synths/audio/claim';

const { voice } = vi.hoisted(() => ({
  // Running: it takes no context.
  voice: {
    startSound: vi.fn(async () => undefined),
    playTune: vi.fn(),
    setEffects: vi.fn(),
    silence: vi.fn(),
  },
}));
vi.mock('@/components/app/play/voice', () => voice);
vi.mock('@/lib/app/synths/defs/load', () => ({ loadSynthDef: async () => ({ id: 'model-d' }) }));
vi.mock('@/lib/api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/api/client')>()),
  apiClient: { get: async () => ({ panel: { values: {}, cables: [] }, phrase: {} }) },
}));

it('closes the context it claimed once the engine turns out to have its own', async () => {
  const close = vi.fn(() => Promise.resolve());
  Object.assign(window, {
    AudioContext: class {
      state = 'suspended';
      resume = () => Promise.resolve();
      close = close;
    },
  });
  render(<PlayPatch patch={{ kind: 'library', synthId: 'model-d', id: 'a' }} name="A" />);
  await userEvent.click(screen.getByRole('button', { name: 'Play A' }));
  await waitFor(() => expect(voice.playTune).toHaveBeenCalled());
  expect(close).toHaveBeenCalledTimes(1);
  expect(takeClaimed()).toBeNull();
});
