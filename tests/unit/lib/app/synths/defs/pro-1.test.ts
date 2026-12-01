/**
 * Pro-1 arpeggiator (t-365): the ARP switch turns on the engine's arpeggiator, which steps through the held keys one
 * note per LFO cycle, so LFO FREQUENCY sets its speed. It is clocked by the LFO's own cycle (`lfoClock`, with the LFO
 * `common` so it runs on while the voice rests); its fallback tempo is the one whose sixteenth lasts one LFO cycle:
 * 15 × the LFO's rate in Hz. Only with ARP on does the voice go into the poly wrapper,
 * whose output stage differs from the bare voice's, so every sound that leaves ARP off renders as it always has.
 *
 * @see lib/app/synths/defs/pro-1.ts
 */
import { describe, expect, it } from 'vitest';

import type { ControlValues, EngineContext } from '@/lib/app/synths/contract';
import pro1 from '@/lib/app/synths/defs/pro-1';

const run = (set: ControlValues = {}) =>
  pro1.toEngine({ ...pro1.init, ...set }, { wheel: 0, patched: {} } satisfies EngineContext);
/** `lfoHz` worked out: 0.08 Hz × (30 / 0.08)^(v / 10). */
const lfoHz = (v: number) => 0.08 * Math.pow(30 / 0.08, v / 10);

describe('Pro-1 arpeggiator', () => {
  it('is off at the init patch, leaving the voice bare: no arpeggiator, no poly wrapper', () => {
    const p = run();
    expect(p.arp).toBeUndefined();
    expect(p.poly).toBeUndefined();
  });

  it('plays UP over one octave, a half-step gate and no latch, on one voice in the poly wrapper', () => {
    const p = run({ 'arp.mode': 'up' });
    expect(p.poly).toEqual({ voices: 1, stack: 1, mono: true });
    expect(p.arp).toEqual({
      on: true,
      lfoClock: true,
      bpm: lfoHz(5) * 15,
      gate: 0.5,
      mode: 'up',
      octaves: 1,
      hold: false,
    });
  });

  it('steps on the LFO itself, whose phase runs on through the rests: common with ARP on, per voice with it off', () => {
    expect(run({ 'arp.mode': 'up' }).lfo.common).toBe(true);
    expect(run().lfo.common).toBeUndefined();
  });

  it('plays UP/DOWN', () => {
    expect(run({ 'arp.mode': 'updown' }).arp).toMatchObject({ on: true, mode: 'updown' });
  });

  it.each([0, 2.5, 10])('steps once per LFO cycle at LFO FREQUENCY %s', (rate) => {
    // Arrange + Act
    const bpm = run({ 'arp.mode': 'up', 'lfo.rate': rate }).arp!.bpm;

    // Assert: a sixteenth at that tempo lasts exactly one cycle of the LFO
    expect(60 / bpm / 4).toBeCloseTo(1 / lfoHz(rate), 9);
  });

  it('says it works, in the switch’s help and its area’s, while the sequencer’s still say it does not', () => {
    const arp = pro1.controls.find((c) => c.id === 'arp.mode');
    const area = pro1.areas.find((a) => a.id === 'arp');
    expect(arp?.help).toMatch(/one note per cycle of the LFO/);
    expect(area?.help).toMatch(/one note per cycle of the LFO/);
    expect(`${arp?.help} ${area?.help}`).not.toMatch(/not modelled/);
    expect(pro1.controls.find((c) => c.id === 'seq.select')?.help).toMatch(/not modelled/);
    expect(pro1.areas.find((a) => a.id === 'seq')?.help).toMatch(/not modelled/);
  });
});
