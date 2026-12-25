// @vitest-environment happy-dom

/**
 * The audio context a press asks for before the engine is here (`f-play-anywhere` t-479): one at a time, taken by the
 * engine, closed when nobody comes for it.
 *
 * @see lib/app/synths/audio/claim.ts
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { claimContext, dropClaimed, takeClaimed } from '@/lib/app/synths/audio/claim';

class Ctx {
  static made: Ctx[] = [];
  state = 'suspended';
  resume = vi.fn(() => {
    this.state = 'running';
    return Promise.resolve();
  });
  close = vi.fn(() => Promise.resolve());
  constructor() {
    Ctx.made.push(this);
  }
}

beforeEach(() => {
  Ctx.made = [];
  vi.stubGlobal('window', { AudioContext: Ctx });
});
afterEach(() => {
  dropClaimed();
  vi.unstubAllGlobals();
});

describe('claimContext', () => {
  it('makes one and asks it to run at once, and makes no second while it waits', () => {
    claimContext();
    expect(Ctx.made).toHaveLength(1);
    expect(Ctx.made[0].resume).toHaveBeenCalledTimes(1);
    claimContext();
    expect(Ctx.made).toHaveLength(1);
    // Running already: not asked again.
    expect(Ctx.made[0].resume).toHaveBeenCalledTimes(1);
  });

  it('asks again on the gestures after, as iOS refuses a finger landing and takes it lifting, until it is taken', () => {
    claimContext();
    const [ctx] = Ctx.made;
    ctx.state = 'suspended';
    document.dispatchEvent(new Event('pointerup'));
    expect(ctx.resume).toHaveBeenCalledTimes(2);
    ctx.state = 'suspended';
    takeClaimed();
    document.dispatchEvent(new Event('pointerup'));
    expect(ctx.resume).toHaveBeenCalledTimes(2);
  });

  it('is taken once, and then is the taker’s to close', () => {
    claimContext();
    expect(takeClaimed()).toBe(Ctx.made[0]);
    expect(takeClaimed()).toBeNull();
    dropClaimed();
    expect(Ctx.made[0].close).not.toHaveBeenCalled();
  });

  it('is closed when nobody takes it', () => {
    claimContext();
    dropClaimed();
    expect(Ctx.made[0].close).toHaveBeenCalledTimes(1);
    dropClaimed();
    expect(Ctx.made[0].close).toHaveBeenCalledTimes(1);
  });

  it('leaves a browser with no Web Audio, or that refuses, to the engine to report', () => {
    vi.stubGlobal('window', {});
    expect(() => claimContext()).not.toThrow();
    expect(takeClaimed()).toBeNull();
    vi.stubGlobal('window', {
      AudioContext: class {
        constructor() {
          throw new Error('too many');
        }
      },
    });
    expect(() => claimContext()).not.toThrow();
    expect(takeClaimed()).toBeNull();
  });
});
