/**
 * Cre8audio West Pest definition tests (t-422): its wavefolder and dynamics controller as the engine gets them, at the
 * Default patch and for each switch, and the one LFO that reaches three places. What it shares with the East Beast
 * (`cre8audio-kit.ts`) is pinned in `east-beast.test.ts`.
 *
 * @see lib/app/synths/defs/west-pest.ts
 */
import { describe, expect, it } from 'vitest';
import type { ControlValues, EngineContext } from '@/lib/app/synths/contract';
import eastBeast from '@/lib/app/synths/defs/east-beast';
import def, { FOLD_FLOOR } from '@/lib/app/synths/defs/west-pest';
import { explainCable } from '@/lib/app/synths/lib/explain';
import { isShown } from '@/lib/app/synths/lib/patch';
import { engineOf } from '@/lib/app/synths/lib/predict';
import { waveStory } from '@/lib/app/synths/lib/wavestory';
import { render, rms, type Timed } from '@/tests/unit/lib/app/synths/audio/render';

const run = (set: ControlValues = {}, ctx: Partial<EngineContext> = {}) =>
  def.toEngine({ ...def.init, ...set }, { wheel: 0, patched: {}, ...ctx });
const patched = (...jacks: string[]) => ({
  patched: Object.fromEntries(jacks.map((j) => [j, true])),
});
const SR = 48000;
const HELD: Timed[] = [[0, { type: 'noteOn', n: 48, v: 0.8 }]];
const sound = (
  set: ControlValues,
  events: Timed[] = HELD,
  cables: { from: string; to: string }[] = [],
  len = SR
) => render(engineOf(def, { ...def.init, ...set }, cables, 0), { len, events }).out;
/** How fast a sound moves for its size: a rough brightness. */
const bright = (b: Float32Array, from: number, to: number): number => {
  let d = 0;
  for (let i = from + 1; i < to; i++) d += (b[i] - b[i - 1]) ** 2;
  return Math.sqrt(d / (to - from)) / rms(b, from, to);
};

describe('West Pest at the Default patch', () => {
  it('is a saw, not folded, through a gate held open by sustain', () => {
    const p = run();
    expect(p.osc[1]).toMatchObject({ level: 1, mix: { saw: 0.7 }, semi: 0 });
    expect(p.proton?.fold).toEqual({ mode: 'full', folds: FOLD_FLOOR, floor: FOLD_FLOOR, sym: 0 });
    expect(p.env1).toMatchObject({ a: 0.001, s: 1 });
    expect(p.env1.d).toBe(p.env1.r);
    expect(p.routes).toEqual([]);
  });

  it('wires the oscillator to the folder, the folder to the gate and the gate to the output', () => {
    expect(run().normals).toMatchObject({
      ptnWfIn: 'oscMix',
      ptnVcf1In: 'ptnWf',
      vcaIn: 'ptnMix',
      amp: 'env1',
      delayIn: 'vca',
    });
    expect(def.lowPassGate).toBe(true);
  });
});

describe('West Pest wavefolder', () => {
  const SINE = { 'osc.wave': 'sine' };

  it('passes the plain wave at 0, and adds harmonics all the way up', () => {
    const b = [0, 3, 6, 10].map((v) => bright(sound({ ...SINE, 'fold.amount': v }), SR / 2, SR));
    // a sine at C3 moves by 2π · 130.8 / 48000 a sample
    expect(b[0]).toBeCloseTo((2 * Math.PI * 130.8) / SR, 3);
    expect(b[1]).toBeGreaterThan(b[0] * 1.5);
    expect(b[2]).toBeGreaterThan(b[1]);
    expect(b[3]).toBeGreaterThan(b[2]);
  });

  it('is never folded to silence, however far down a voltage takes it', () => {
    const slow = { ...SINE, 'fold.amount': 0, 'fold.mod': 10, 'lfo.rate': 10 };
    const out = sound(slow);
    for (let at = SR / 4; at < SR; at += 2400) expect(rms(out, at, at + 2400)).toBeGreaterThan(0.2);
  });

  it('has no pulse and no filter type, which are the East Beast’s', () => {
    const wave = def.controls.find((c) => c.id === 'osc.wave');
    if (wave?.kind !== 'enum') throw new Error('no osc wave');
    expect(wave.options.map((o) => o.v)).toEqual([
      'sine',
      'triangle',
      'saw',
      'combination',
      'pitched_noise',
    ]);
    expect(run({ 'osc.wave': 'combination' }).osc[1].mix).toEqual({ tri: 0.65, saw: 0.65 });
    expect(def.controls.some((c) => c.id === 'vcf.mode')).toBe(false);
  });
});

describe('West Pest dynamics controller', () => {
  const PLUCK = { 'dyn.sustain': 0, 'dyn.release': 6 };

  it('falls from the start of the note, held or let go', () => {
    const short: Timed[] = [...HELD, [2400, { type: 'noteOff', n: 48 }]];
    const [a, b] = [sound(PLUCK), sound(PLUCK, short)].map((o) => rms(o, SR / 4, SR / 2));
    expect(a).toBeCloseTo(b, 3);
    expect(a).toBeGreaterThan(0.005);
    expect(rms(sound(PLUCK), SR * 0.9)).toBeLessThan(0.01);
  });

  it('strikes joined notes again through MIDI gate, as through its own wiring', () => {
    const cables = [{ from: 'j.midi_gate', to: 'j.dyn_gate' }];
    const joined: Timed[] = [...HELD, [24000, { type: 'noteOn', n: 52, v: 0.8 }]];
    const second = (set: ControlValues, by: typeof cables) =>
      rms(sound({ 'dyn.sustain': 0, 'dyn.release': 3, ...set }, joined, by), 24000, 28800);
    expect(second({}, cables)).toBeCloseTo(second({}, []), 1);
    expect(second({}, cables)).toBeGreaterThan(0.05);
    expect(second({ 'ctrl.retrigger': false }, cables)).toBeLessThan(0.005);
  });

  it('gets darker as it gets quieter', () => {
    const out = sound(PLUCK);
    expect(bright(out, 0, 4800)).toBeGreaterThan(bright(out, 14400, 19200) * 2);
  });

  it('holds at sustain while the key is down', () => {
    const at = (s: number) => rms(sound({ 'dyn.sustain': s, 'dyn.release': 2 }), SR / 2);
    expect(at(10)).toBeGreaterThan(at(6) * 1.3);
    expect(at(6)).toBeGreaterThan(0.02);
    expect(at(0)).toBeLessThan(0.001);
  });

  it('peaks with resonance, without ringing by itself', () => {
    expect(run({ 'dyn.resonance': 10 }).proton?.vcf[0].res).toBeCloseTo(0.92, 10);
  });
});

describe('West Pest LFO', () => {
  const ALL = { 'osc.fm': 10, 'fold.mod': 10, 'dyn.release_mod': 10 };

  it('reaches fm, fold mod and dyn mod at once, a rising voltage lengthening the release', () => {
    expect(run(ALL).routes).toEqual([
      { src: 'lfoTri', dst: 'linFm2', amt: 1 },
      { src: 'lfoTri', dst: 'ptnFolds', amt: expect.closeTo(0.5 * (1 - FOLD_FLOOR), 10) },
      { src: 'lfoTri', dst: 'env1DecRate', amt: -2 },
    ]);
  });

  it('leaves each when a cable takes its place, and keeps the others', () => {
    const dst = (jack: string) => run(ALL, patched(jack)).routes?.map((r) => r.dst);
    expect(dst('j.fm')).toEqual(['ptnFolds', 'env1DecRate']);
    expect(dst('j.fold_mod')).toEqual(['linFm2', 'env1DecRate']);
    expect(dst('j.dyn_mod')).toEqual(['linFm2', 'ptnFolds']);
  });

  it('lets the keys set only the pitch while the LFO strikes the gate', () => {
    const cables = [{ from: 'j.lfo_sqr', to: 'j.dyn_gate' }];
    const set = { 'dyn.sustain': 0, 'dyn.release': 1, 'lfo.range': 'high', 'lfo.rate': 0 };
    // at 2 Hz the square stays high for a quarter of a second after its strike, by when that has died away
    const keyed = sound(set, [[7200, { type: 'noteOn', n: 48, v: 0.8 }]], cables);
    const quietBefore = rms(sound(set, [], cables), 7200, 10800);
    expect(rms(keyed, 7200, 10800)).toBeLessThan(Math.max(quietBefore * 3, 0.002));
  });

  it('strikes the gate with no key down once lfo sqr is in dyn gate', () => {
    const cables = [{ from: 'j.lfo_sqr', to: 'j.dyn_gate' }];
    const set = { 'dyn.sustain': 0, 'dyn.release': 2, 'lfo.rate': 10 };
    expect(rms(sound(set, [], cables))).toBeGreaterThan(0.02);
    expect(rms(sound(set, []))).toBe(0);
  });
});

describe('West Pest in words', () => {
  const told = (set: ControlValues, id: string) =>
    waveStory(def, { ...def.init, ...set }, [], 0).stages.find((x) => x.id === id)?.text ?? '';

  it('says the wave passes with fold at 0, and folds by the knob’s share above that', () => {
    expect(told({}, 'shape')).toContain('a single wave passes as it is');
    expect(told({ 'fold.amount': 4 }, 'shape')).toContain('with the folding at 40%');
    expect(told({ 'fold.mod': 7 }, 'shape')).toContain('the LFO’s triangle moving it from there');
  });

  it('counts the LFO’s own wiring as movement, with its rate', () => {
    expect(told({}, 'move')).toContain('Nothing is modulating');
    const all = told({ 'osc.fm': 5, 'fold.mod': 7, 'dyn.release_mod': 7 }, 'move');
    expect(all).toContain('the oscillator’s frequency, the folding and the release');
    expect(all).toContain('0.21 Hz');
  });

  it('names its own parts, not the PROTON’s', () => {
    for (const id of ['shape', 'filter', 'amp', 'move'])
      expect(told({ 'fold.amount': 4, 'fold.mod': 5 }, id)).not.toMatch(/VCF|VCA|FOLDS/);
  });

  it('tells a sound cable as a feed, by the panel’s names, and not as movement', () => {
    const { stages } = waveStory(def, def.init, [{ from: 'j.osc_out', to: 'j.dyn_in' }], 0);
    const text = (id: string) => stages.find((x) => x.id === id)?.text ?? '';
    expect(text('shape')).toContain('feeds the oscillator into the dynamics controller’s input');
    expect(text('move')).toContain('Nothing is modulating');
    expect(stages.map((x) => x.text).join(' ')).not.toMatch(/VCF|VCA|FOLDS/);
  });

  it('names the multi-tool’s random voltage in a cable’s words', () => {
    const [from, to] = ['j.multi', 'j.dyn_mod'];
    const set = { ...def.init, 'mt.mode': 'random', 'dyn.release_mod': 5 };
    expect(explainCable(def, from, to, set, [{ from, to }])?.carries).toContain('stepped random');
  });
});

describe('West Pest panel', () => {
  it('shares its lower half and patchbay’s places with the East Beast', () => {
    const where = (d: typeof def) =>
      d.controls.filter((c) => c.type === 'button' && c.id !== 'vcf.mode').map((c) => [c.x, c.y]);
    for (const at of where(def)) expect(where(eastBeast)).toContainEqual(at);
    expect(def.jacks.map((j) => [j.x, j.y])).toEqual(eastBeast.jacks.map((j) => [j.x, j.y]));
  });

  it('draws all thirteen buttons whichever of Edit and Tap Clock is lit', () => {
    const xs = new Set(def.controls.filter((c) => c.show).map((c) => `${c.x},${c.y}`));
    expect(xs.size).toBe(13);
    for (const edit of [true, false])
      for (const tap of [true, false]) {
        const values = { ...def.init, 'panel.edit': edit, 'panel.tap': tap };
        const shown = def.controls.filter((c) => c.show && isShown(c, values));
        expect(new Set(shown.map((c) => `${c.x},${c.y}`)).size, `${edit} ${tap}`).toBe(13);
        expect(shown).toHaveLength(13);
      }
  });

  it('draws sync, which the manual never describes, and leaves it unwired', () => {
    expect(def.jacks.find((j) => j.id === 'j.sync')).toMatchObject({ dir: 'in', dest: null });
  });

  it('tags the maker’s marks as brand', () => {
    const brand = def.decor.filter((d) => d.brand).map((d) => (d.t === 'text' ? d.text : d.t));
    expect(brand).toEqual(['WEST PEST', 'cre8audio', 'line', 'line']);
  });
});
