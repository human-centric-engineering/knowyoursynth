/**
 * The channels of a `channels` synth (the Vermona PERfourMER MKII) as the engine runs them, for the tools that describe
 * or draw a patch: one place that knows what a channel takes from the synth and from the channel before it.
 */
import type { ChannelVoice, EngineParams } from '@/lib/app/synths/contract';

/** Every channel, the first first; a synth with none is its own only one. */
export function channelsOf(p: EngineParams): ChannelVoice[] {
  const out: ChannelVoice[] = [p];
  for (const c of p.channels?.rest ?? []) {
    // an LFO synced to the channel before runs at that one's rate, which may itself be the one before's
    const rate = c.chain?.sync === 'lfo' ? out[out.length - 1].lfo.rate : c.lfo.rate;
    out.push({ ...c, wheel: p.wheel, lfo: { ...c.lfo, rate } });
  }
  return out;
}

/** Turned up at all: its VOLUME is the VCA's gain. */
export const turnedUp = (c: Pick<ChannelVoice, 'vca'>): boolean => c.vca.gain !== 0;
