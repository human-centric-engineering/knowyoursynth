/**
 * Neutron oscillator SHAPE inputs (t-366). The Neutron's SHAPE is a `mix` crossfade over tone mod → pulse → saw →
 * triangle → sine, not the engine's `morph` wave, so each oscillator also gives `waveScan`: the same five shapes and
 * the knob's position. Dests `wave1` / `wave2` add to that position, so a cable at SHAPE 1 / SHAPE 2 moves the shape
 * as turning the knob does. The LFO SHAPE input has no destination and stays dead; its help says so.
 *
 * @see lib/app/synths/defs/neutron.ts
 * @see lib/app/synths/audio/dsp-core.ts
 */
import { describe, expect, it } from 'vitest';

import type { ControlValues, EngineParams, InputJack } from '@/lib/app/synths/contract';
import neutron from '@/lib/app/synths/defs/neutron';
import { explainCable } from '@/lib/app/synths/lib/explain';
import { cablesToEngine } from '@/lib/app/synths/lib/patch';
import { render, rms, sameSamples } from '@/tests/unit/lib/app/synths/audio/render';

const jack = (id: string) =>
  neutron.jacks.find((j): j is InputJack => j.id === id && j.dir === 'in');
const engine = (v: ControlValues): EngineParams => neutron.toEngine(v, { wheel: 0, patched: {} });
/** Oscillator `n` alone: the other's level is 0 (OSC MIX hard over), so only its shape is heard. */
const only = (n: 1 | 2, over: ControlValues = {}): ControlValues => ({
  ...neutron.init,
  'osc.mix': n === 1 ? -5 : 5,
  ...over,
});
/** The Neutron at `v` with a constant +1 (signal `one`) into the jack's destination, at the jack's depth. */
const withCv = (v: ControlValues, id: string, scale = 1): EngineParams => {
  const j = jack(id)!;
  const amt = typeof j.amt === 'function' ? j.amt(v) : (j.amt ?? 1);
  return { ...engine(v), routes: [{ src: 'one', dst: j.dest!, amt: amt * scale }] };
};

describe.each([1, 2] as const)('Neutron SHAPE %i input', (n) => {
  const id = `j.shape${n}`;

  it(`drives dest wave${n}, which moves oscillator ${n}'s five-shape crossfade`, () => {
    expect(jack(id)).toMatchObject({ dest: `wave${n}`, amt: 2 });
    const o = engine({ ...neutron.init, [`osc${n}.shape`]: 1.5 }).osc[n - 1];
    expect(o.waveScan).toEqual({ shapes: ['tmod', 'pulse', 'saw', 'tri', 'sine'], pos: 1.5 });
    expect(o.mix).toEqual({ pulse: 0.5, saw: 0.5 });
  });

  it('a cable from a real output reaches it at that depth', () => {
    expect(
      cablesToEngine(neutron, [{ from: 'j.lfo', to: id }], neutron.init).map((c) => [c.dst, c.amt])
    ).toEqual([[`wave${n}`, 2]]);
  });

  it('a full-scale voltage sounds as the knob turned two shapes up: saw to sine', () => {
    const cv = render(withCv(only(n), id), { len: 4800 }).out;
    const knob = render(engine(only(n, { [`osc${n}.shape`]: 4 })), { len: 4800 }).out;
    expect(sameSamples(cv, knob)).toBe(true);
    // and the saw it started from sounds different
    const saw = render(engine(only(n)), { len: 4800 }).out;
    expect(rms(saw, 0, 4800)).toBeGreaterThan(0.01);
    expect(sameSamples(cv, saw)).toBe(false);
  });

  it('a falling voltage moves it the other way, between two shapes as the knob does', () => {
    // −0.25 × 2 = half a shape down from saw: pulse and saw at half each, as the knob at 1.5
    const cv = render(withCv(only(n), id, -0.25), { len: 4800 }).out;
    const knob = render(engine(only(n, { [`osc${n}.shape`]: 1.5 })), { len: 4800 }).out;
    expect(sameSamples(cv, knob)).toBe(true);
  });

  it('stops at the last shape, past the end of the knob', () => {
    const cv = render(withCv(only(n, { [`osc${n}.shape`]: 3 }), id, 3), { len: 4800 }).out;
    const knob = render(engine(only(n, { [`osc${n}.shape`]: 4 })), { len: 4800 }).out;
    expect(sameSamples(cv, knob)).toBe(true);
  });

  it('says it adds to the knob, not that it does nothing', () => {
    expect(jack(id)?.help).toMatch(
      new RegExp(`^Voltage control of Oscillator ${n}’s SHAPE, added`)
    );
    expect(jack(id)?.help).not.toMatch(/Not modelled/);
  });
});

describe('Neutron SHAPE inputs explained', () => {
  it('give their reach in shapes, not as a percentage of a 0..1 range', () => {
    const e = explainCable(neutron, 'j.lfo', 'j.shape1', neutron.init);
    expect(e?.does).toMatch(
      /^A full-strength signal here moves SHAPE by as much as two of its five shapes/
    );
    expect(e?.does).not.toMatch(/%/);
    expect(e?.hear).toMatch(
      /^Oscillator 1’s SHAPE sweeps back and forth .*up to 2 shapes either way/
    );
  });

  it('say a rising envelope starts each note smoother, as up the knob is towards sine', () => {
    const e = explainCable(neutron, 'j.env1', 'j.shape2', neutron.init);
    expect(e?.hear).toMatch(
      /^Oscillator 2’s SHAPE follows the envelope, by up to 2 shapes: each note starts smoother and grows buzzier/
    );
    expect(e?.hear).not.toMatch(/WAVEFORM/);
  });
});

describe('Neutron LFO SHAPE input', () => {
  it('has no destination, and says a cable does nothing', () => {
    expect(jack('j.lfoShape')?.dest).toBeNull();
    expect(jack('j.lfoShape')?.help).toMatch(/Not modelled in this app/);
  });
});
