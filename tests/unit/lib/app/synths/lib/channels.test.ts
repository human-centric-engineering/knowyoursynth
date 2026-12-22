/**
 * The channels of a `channels` synth as the engine runs them (t-435): what each takes from the synth and from the one
 * before it.
 *
 * @see lib/app/synths/lib/channels.ts
 */
import { describe, expect, it } from 'vitest';

import type { ChannelVoice, EngineParams } from '@/lib/app/synths/contract';
import { channelsOf, turnedUp } from '@/lib/app/synths/lib/channels';
import { monoParams } from '@/tests/unit/lib/app/synths/audio/render';

const at = (rate: number, over: Partial<ChannelVoice> = {}): ChannelVoice => {
  const { volume: _v, ...p } = monoParams({ lfo: { rate, mix: { tri: 1 }, keySync: false } });
  return { ...p, ...over };
};
const synth = (...rest: ChannelVoice[]): EngineParams => ({
  ...monoParams({ lfo: { rate: 5, mix: { tri: 1 }, keySync: false } }),
  wheel: 0.6,
  channels: { rest, assign: 'unison', pan: [] },
});
const rates = (p: EngineParams) => channelsOf(p).map((c) => c.lfo.rate);

describe('channelsOf', () => {
  it('a synth without channels is its own only one', () => {
    const p = monoParams();
    expect(channelsOf(p)).toEqual([p]);
  });

  it('a synced LFO takes the rate of the one before, on down the chain, until a free one', () => {
    const lfo = { chain: { sync: 'lfo' as const } };
    expect(rates(synth(at(1, lfo), at(2, lfo), at(3)))).toEqual([5, 5, 5, 3]);
    expect(rates(synth(at(1), at(2, lfo), at(3, { chain: { sync: 'osc' } })))).toEqual([
      5, 1, 1, 3,
    ]);
  });

  it('the mod wheel reaches every channel, and the panel’s own settings are left as they were', () => {
    const p = synth(at(1, { chain: { sync: 'lfo' } }));
    expect(channelsOf(p).map((c) => c.wheel)).toEqual([0.6, 0.6]);
    expect(p.channels!.rest[0].lfo.rate).toBe(1);
  });
});

describe('turnedUp', () => {
  it.each([
    [0, false],
    [0.2, true],
    [undefined, true],
  ])('a channel at gain %s: %s', (gain, up) => {
    expect(turnedUp({ vca: { envSrc: 'env2', bias: 0, gain } })).toBe(up);
  });
});
