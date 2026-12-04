/**
 * Behringer D MINI definition tests (t-387): the panel → engine mapping at init and for each voice mode and switch,
 * the readouts, the tempo map and the brand marks.
 *
 * Values are worked by hand from the guide's ranges and the definition's reasoned choices (DETUNE's half semitone,
 * OCT's and 5TH's intervals), so a slip shows up here with a name rather than as a changed golden.
 *
 * @see lib/app/synths/defs/d-mini.ts
 */
import { describe, expect, it } from 'vitest';
import type { Control, ControlValues, EngineContext } from '@/lib/app/synths/contract';
import dMini from '@/lib/app/synths/defs/d-mini';
import { MAX_BPM, MIN_BPM } from '@/lib/app/sequencer/pattern';

const CTX: EngineContext = { wheel: 0, patched: {} };
const run = (set: ControlValues = {}, ctx: EngineContext = CTX) =>
  dMini.toEngine({ ...dMini.init, ...set }, ctx);
const semis = (set: ControlValues) => run(set).osc.map((o) => o.semi);

const control = (id: string): Control => {
  const c = dMini.controls.find((x) => x.id === id);
  if (!c) throw new Error(`no control ${id}`);
  return c;
};
const readout = (id: string, v: number): string => {
  const c = control(id);
  if (c.kind !== 'cont' || !c.fmt) throw new Error(`${id} has no continuous readout`);
  return c.fmt(v);
};

describe('D MINI at the init patch', () => {
  const p = run();

  it('deals each key a sawtooth VCO of its own at 8′, three in all, in tune', () => {
    expect(p.oscAssign).toEqual({ mode: 'poly' });
    expect(p.osc).toHaveLength(3);
    for (const o of p.osc)
      expect(o).toMatchObject({ level: 0.55, mix: { saw: 1 }, pw: 0.5, semi: 0, kbd: true });
  });

  it('opens the low-pass filter fully, with no emphasis, contour or key tracking', () => {
    expect(p.filter).toMatchObject({ type: 'ladder', mode: 'lp', res: 0, envAmt: 0, kbd: 0 });
    expect(p.filter.cutoff).toBeCloseTo(20000, 6);
  });

  it('runs one contour for the filter and the loudness, a gate with a short release', () => {
    expect(p.env1).toEqual(p.env2);
    expect(p.env2.a).toBeCloseTo(0.001, 10);
    expect(p.env2.d).toBeCloseTo(0.05, 10);
    expect(p.env2.s).toBe(1);
    expect(p.env2.r).toBeCloseTo((0.05 * 20) / 23, 10);
    expect(p.vca).toEqual({ envSrc: 'env2', bias: 0 });
  });

  it('has no noise, no modulation, no glide, and retriggers on each key', () => {
    expect(p.noise).toEqual({ level: 0, color: 'white' });
    expect(p.routes).toEqual([]);
    expect(p.glide).toEqual({ time: 0, legato: false });
    expect(p.trig).toMatchObject({ retrig: true });
    expect(p.lfo).toMatchObject({ mix: { tri: 1 }, keySync: false });
    expect(p.volume).toBeCloseTo(Math.pow(0.7, 1.7), 10);
  });
});

describe('D MINI, mode by mode', () => {
  it('stacks all three VCOs on one key in UNI, OCT and 5TH', () => {
    for (const mode of ['uni', 'oct', 'fifth'])
      expect(run({ 'voice.mode': mode }).oscAssign).toBeUndefined();
    expect(semis({ 'voice.mode': 'uni' })).toEqual([0, 0, 0]);
    expect(semis({ 'voice.mode': 'oct' })).toEqual([0, 12, -12]);
    expect(semis({ 'voice.mode': 'fifth' })).toEqual([0, 7, -12]);
  });

  it('spreads VCO 2 up and VCO 3 down with DETUNE, half a semitone at either end', () => {
    expect(semis({ 'voice.mode': 'uni', 'osc.detune': 5 })).toEqual([0, 0.5, -0.5]);
    expect(semis({ 'voice.mode': 'oct', 'osc.detune': -2.5 })).toEqual([0, 11.75, -11.75]);
    expect(semis({ 'osc.detune': 5 })).toEqual([0, 0.5, -0.5]);
  });

  it('takes the dry VCOs out and sends VCO 1 × VCO 2 to the filter in RING, on one key', () => {
    const p = run({ 'voice.mode': 'ring' });
    expect(p.osc.map((o) => o.level)).toEqual([0, 0, 0]);
    expect(p.oscAssign).toBeUndefined();
    expect(p.normals).toMatchObject({ ringA: 'osc1', ringB: 'osc2' });
    expect(p.routes).toEqual([{ src: 'ring', dst: 'vcfIn', amt: 0.9 }]);
  });

  it('deals the keys out as POLY does in RING POLY, through the ring modulator', () => {
    const p = run({ 'voice.mode': 'ringPoly' });
    expect(p.oscAssign).toEqual({ mode: 'poly' });
    expect(p.osc.map((o) => o.level)).toEqual([0, 0, 0]);
    // only the two VCOs the ring modulator multiplies take keys, so no key goes to VCO 3 unheard
    expect(p.osc.map((o) => o.kbd)).toEqual([true, true, false]);
    expect(p.routes).toEqual([{ src: 'ring', dst: 'vcfIn', amt: 0.9 }]);
  });

  it('moves all three VCOs together with SCALE, from 32′ to 1′', () => {
    expect(semis({ 'voice.mode': 'uni', 'osc.scale': '32' })).toEqual([-24, -24, -24]);
    expect(semis({ 'voice.mode': 'oct', 'osc.scale': '1' })).toEqual([36, 48, 24]);
  });

  it('plays one WAVEFORM on all three, with the guide’s pulse widths', () => {
    const wide = run({ 'osc.wave': 'wide' }).osc;
    for (const o of wide) expect(o).toMatchObject({ mix: { pulse: 1 }, pw: 0.25 });
    expect(run({ 'osc.wave': 'narrow' }).osc[2]).toMatchObject({ mix: { pulse: 1 }, pw: 0.1 });
    expect(run({ 'osc.wave': 'shark' }).osc[1].mix).toEqual({ shark: 1 });
  });
});

describe('D MINI, switch by switch', () => {
  it('sends the LFO to pitch and cutoff at MOD DEPTH squared, with the wheel adding to it', () => {
    const p = run({ 'mod.toOsc': true, 'mod.toFilter': true, 'mod.depth': 10 });
    expect(p.routes).toEqual([
      { src: 'lfo', dst: 'pitchAll', amt: 12 },
      { src: 'lfo', dst: 'cutoff', amt: 4.5 },
    ]);
    const wheel = run({ 'mod.toOsc': true }, { wheel: 0.25, patched: {} });
    expect(wheel.routes).toEqual([{ src: 'lfo', dst: 'pitchAll', amt: 3 }]);
    expect(run({ 'mod.depth': 10 }).routes).toEqual([]);
  });

  it('chooses the LFO’s wave on the keys, RAND as the sample and hold, and syncs it to each key', () => {
    expect(run({ 'lfo.shape': 'saw' }).lfo.mix).toEqual({ saw: 1 });
    expect(run({ 'lfo.shape': 'sq' }).lfo.mix).toEqual({ sq: 1 });
    expect(run({ 'lfo.shape': 'rand' }).lfo.mix).toEqual({ sh: 1 });
    expect(run({ 'lfo.keySync': true }).lfo.keySync).toBe(true);
    expect(run({ 'lfo.rate': 0 }).lfo.rate).toBeCloseTo(0.065, 10);
    expect(run({ 'lfo.rate': 10 }).lfo.rate).toBeCloseTo(200, 6);
  });

  it('stops notes at once with CONTOUR DECAY off', () => {
    const p = run({ 'contour.decayOn': false, 'contour.decay': 8 });
    expect(p.env1.r).toBe(0.012);
    expect(p.env2.r).toBe(0.012);
    expect(p.env2.d).toBeCloseTo(5, 10);
  });

  it('reaches the guide’s longest times at the top of the contour knobs', () => {
    const p = run({ 'contour.attack': 10, 'contour.decay': 10, 'contour.sustain': 4 });
    expect(p.env2.a).toBeCloseTo(7.5, 10);
    expect(p.env2.d).toBeCloseTo(23, 10);
    expect(p.env2.r).toBeCloseTo(20, 10);
    expect(p.env2.s).toBeCloseTo(0.4, 10);
  });

  it('follows NOISE, its colour, the filter knobs and VOLUME', () => {
    const p = run({
      'mix.noise': 10,
      'noise.colour': 'pink',
      'filter.emphasis': 10,
      'filter.contour': 10,
      'out.volume': 0,
    });
    expect(p.noise).toEqual({ level: 0.8, color: 'pink' });
    expect(p.filter.res).toBeCloseTo(1.06, 10);
    expect(p.filter.envAmt).toBeCloseTo(8.5, 10);
    expect(p.volume).toBe(0);
  });

  it('ignores the sequencer’s panel-mode keys', () => {
    const quiet = run();
    const pressed = run({
      'seq.func': true,
      'seq.memory': true,
      'seq.metronome': true,
      'seq.freestyle': true,
      'seq.rate': '1/4',
      'seq.tempo': 10,
    });
    expect(pressed).toEqual(quiet);
  });
});

describe('D MINI panel', () => {
  it('makes TEMPO the app’s tempo, over 10 to 600 BPM and held to the app’s range', () => {
    expect(dMini.tempo).toBe('seq.tempo');
    const map = dMini.tempoMap!;
    expect(map.toBpm(map.fromBpm(120))).toBe(120);
    expect(map.toBpm(0)).toBe(MIN_BPM);
    expect(map.toBpm(10)).toBe(MAX_BPM);
    expect(readout('seq.tempo', 0)).toBe('10 BPM');
    expect(readout('seq.tempo', 10)).toBe('600 BPM');
  });

  it('gives PLAY/ACTIVE and RECORD/ERASE to the app’s sequencer', () => {
    expect(dMini.seqButtons).toEqual({ 'seq.play': 'run', 'seq.record': 'record' });
  });

  it('prints the contour, LFO and detune in the guide’s units', () => {
    expect(readout('contour.attack', 10)).toBe('7.5 s');
    expect(readout('contour.decay', 10)).toBe('23 s');
    expect(readout('contour.decay', 0)).toBe('2 ms');
    expect(readout('osc.detune', 0)).toBe(readout('osc.detune', -0));
  });

  it('tags the maker’s marks as brand', () => {
    const marks = dMini.decor.filter(
      (d) => d.t === 'logo' || (d.t === 'text' && d.text === 'MINI')
    );
    expect(marks).toHaveLength(3);
    for (const d of marks) expect(d.brand).toBe(true);
  });

  it('draws the function keys without the touch keys’ playing surface', () => {
    expect(dMini.controls.some((c) => c.type === 'button' && c.note !== undefined)).toBe(false);
    const lfo = control('lfo.shape');
    expect(lfo.kind === 'enum' && lfo.options.map((o) => o.v)).toEqual([
      'saw',
      'tri',
      'sq',
      'rand',
    ]);
  });
});
