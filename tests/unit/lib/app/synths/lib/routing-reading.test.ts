/**
 * What the signal diagram writes on a block, and which block a line of sound is coloured by.
 *
 * @see lib/app/synths/lib/routing-reading.ts
 */
import { describe, expect, it } from 'vitest';
import { getSynthDef } from '@/lib/app/synths/defs';
import { blockReading, soundOf } from '@/lib/app/synths/lib/routing-reading';
import { routingState } from '@/lib/app/synths/lib/routing';
import { SYNTH_ROUTINGS } from '@/lib/app/synths/routing';
import { routing } from '@/lib/app/synths/routing/model-d';
import type { ControlValues } from '@/lib/app/synths/contract';

const found = getSynthDef('model-d');
if (!found) throw new Error('model-d is not registered');
const def = found;

const reads = (id: string, set: ControlValues = {}, max = 18) => {
  const block = routing.blocks.find((b) => b.id === id);
  if (!block) throw new Error(`no block ${id}`);
  return blockReading(def, block, { ...def.init, ...set }, max);
};

describe('blockReading', () => {
  it('says an oscillator’s range and wave, and its wave alone where there is less room', () => {
    expect(reads('osc1')).toBe("8' sawtooth");
    expect(reads('osc1', {}, 9)).toBe('Sawtooth');
  });

  it('says where a filter cuts, following the knob', () => {
    const at = reads('filter');
    expect(at).toMatch(/Hz$/);
    expect(reads('filter', { 'filter.cutoff': 0 })).not.toBe(at);
  });

  it('says how long a contour takes to fall', () => {
    expect(reads('loudness_contour')).toMatch(/^[\d.]+ m?s$/);
  });

  it('says nothing for a part with no controls', () => {
    expect(reads('vca')).toBeNull();
    expect(reads('midi')).toBeNull();
  });

  it('never runs past the room a block has, on any synth', () => {
    for (const r of SYNTH_ROUTINGS) {
      const d = getSynthDef(r.synth);
      if (!d) throw new Error(`${r.synth} is not registered`);
      for (const b of r.blocks)
        expect(
          (blockReading(d, b, d.init, 10) ?? '').length,
          `${r.synth} ${b.id}`
        ).toBeLessThanOrEqual(10);
    }
  });
});

describe('soundOf', () => {
  const from = (set: ControlValues) => {
    const values = { ...def.init, ...set };
    const sound = soundOf(routing, routingState(def, routing, { values, cables: [] }));
    const last = routing.edges.find((e) => e.from === 'vca' && e.to === 'output');
    return sound.get(last?.id ?? '');
  };

  it('takes a line back to what makes the sound: an oscillator that is turned up, else the noise', () => {
    expect(from({})).toBe('osc1');
    expect(from({ 'mix.osc1On': false, 'mix.noise': 6, 'mix.noiseOn': true })).toBe('noise');
  });

  it('has a source for every line of sound, on every synth', () => {
    for (const r of SYNTH_ROUTINGS) {
      const d = getSynthDef(r.synth);
      if (!d) throw new Error(`${r.synth} is not registered`);
      const sound = soundOf(r, routingState(d, r, { values: d.init, cables: [] }));
      const blocks = new Set(r.blocks.map((b) => b.id));
      for (const e of r.edges)
        if (e.signal === 'audio')
          expect(blocks.has(sound.get(e.id) ?? ''), `${r.synth} ${e.id}`).toBe(true);
    }
  });
});
