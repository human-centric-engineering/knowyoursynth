/**
 * A Ctrl-C under `npm run` arrives twice, and what the run made is still removed (`f-tutor-guide` t-443).
 *
 * @see lib/app/tutor/evals/interrupt.ts
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/logging', () => ({ logger: { warn: vi.fn(), error: vi.fn() } }));

import { onInterrupt } from '@/lib/app/tutor/evals/interrupt';
import { logger } from '@/lib/logging';

const listening = () => process.listenerCount('SIGINT') + process.listenerCount('SIGTERM');
const before = { SIGINT: process.listeners('SIGINT'), SIGTERM: process.listeners('SIGTERM') };
const noExit = (() => undefined) as unknown as typeof process.exit;
let exit = vi.spyOn(process, 'exit');

beforeEach(() => {
  // The test runner's own listeners are not to hear these.
  process.removeAllListeners('SIGINT');
  process.removeAllListeners('SIGTERM');
  exit = vi.spyOn(process, 'exit').mockImplementation(noExit);
  vi.mocked(logger.error).mockReset();
});
afterEach(() => {
  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.removeAllListeners(signal);
    for (const listener of before[signal]) process.on(signal, listener);
  }
});

describe('onInterrupt', () => {
  it('cleans up once, and hears a second signal without ending before it is done', async () => {
    let finish = () => {};
    const cleanUp = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    const stop = onInterrupt(cleanUp);

    process.emit('SIGINT');
    // Somebody listens still: with nobody, Node would end the process here.
    expect(process.emit('SIGINT')).toBe(true);
    // The run's own `finally` ends while it cleans up.
    stop();
    expect(process.emit('SIGTERM')).toBe(true);
    expect(cleanUp).toHaveBeenCalledTimes(1);
    expect(exit).not.toHaveBeenCalled();

    finish();
    await vi.waitFor(() => expect(exit).toHaveBeenCalledWith(130));
  });

  it('exits, and says so, when it could not clean up', async () => {
    onInterrupt(() => Promise.reject(new Error('no database')));
    process.emit('SIGTERM');
    await vi.waitFor(() => expect(exit).toHaveBeenCalledWith(130));
    expect(logger.error).toHaveBeenCalledWith('Could not clean up', expect.any(Error));
  });

  it('stops listening when the run is over', () => {
    const stop = onInterrupt(() => Promise.resolve());
    expect(listening()).toBe(2);
    stop();
    expect(listening()).toBe(0);
  });
});
