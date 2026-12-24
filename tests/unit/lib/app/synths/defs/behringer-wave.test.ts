/**
 * Behringer WAVE definition tests: the panel → engine mapping at init and for each switch and menu setting that changes
 * it, the two groups and KEYB, the arpeggiators, and the maker's marks.
 *
 * The WAVE has no prototype version (`scripts/native-synths.ts`), so nothing holds it to an earlier rendering except
 * its own goldens. These tests pin each mapping with values worked by hand from the definition's ranges, so a slip
 * shows up with a name rather than as a changed golden.
 *
 * @see lib/app/synths/defs/behringer-wave.ts
 */
import { describe, expect, it } from 'vitest';
import type { ControlValues, EngineContext, EngineRoute } from '@/lib/app/synths/contract';
import { SOUNDS } from '@/scripts/app/sounds/behringer-wave/sounds';
import wave from '@/lib/app/synths/defs/behringer-wave';
import type { SynthMessage } from '@/lib/app/synths/audio/dsp-core';
import { render, rms } from '@/tests/unit/lib/app/synths/audio/render';

const run = (set: ControlValues = {}, ctx: Partial<EngineContext> = {}) =>
  wave.toEngine({ ...wave.init, ...set }, { wheel: 0, patched: {}, ...ctx });
const amounts = (routes: EngineRoute[] | undefined, src: string, dst: string, by?: string) =>
  (routes ?? []).filter((r) => r.src === src && r.dst === dst && r.by === by).map((r) => r.amt);
/** `expMap` worked out: min × (max / min)^t. */
const exp = (t: number, min: number, max: number) => min * Math.pow(max / min, t);
/** A moving wave, so that the routes into the table are there. */
const MOVING = { 'a.wave': 20, 'a.subWave': 30, 'a.sw': 1 };

describe('WAVE toEngine at the init patch', () => {
  const p = run();

  it('plays the main oscillator’s plain saw alone, the sub off', () => {
    expect(p.osc).toHaveLength(2);
    expect(p.osc[0].level).toBe(0.42);
    expect(p.osc[0].macro).toMatchObject({ model: 'bank', table: 66, timbre: 0 });
    expect(p.osc[0].semi).toBe(0);
    expect(p.osc[0].syncTo).toBe(-1);
    expect(p.osc[1].level).toBe(0);
    expect(p.noise.level).toBe(0);
    expect(p.normals).toBeUndefined();
  });

  it('opens the ladder fully with nothing moving it, and has no route', () => {
    expect(p.filter).toMatchObject({ type: 'ladder', mode: 'lp', res: 0, envAmt: 0, kbd: 0 });
    expect(p.filter.cutoff).toBeCloseTo(20000, 6);
    expect(p.routes).toEqual([]);
  });

  it('gates the loudness at full level, eight voices at concert pitch, and no arpeggio', () => {
    expect(p.env2.a).toBeCloseTo(0.001, 9);
    expect(p.env2.s).toBe(1);
    expect(p.env2.r).toBeCloseTo(exp(0.2, 0.005, 20), 9);
    expect(p.vca).toEqual({ envSrc: 'env2', bias: 0, gain: 1 });
    expect(p.poly).toEqual({ voices: 8, stack: 1, mono: false });
    expect(p.layer).toBeUndefined();
    expect(p.arp?.on).toBe(false);
    expect(p.tune).toBe(0);
    expect(p.glide.time).toBe(0);
    expect(p.volume).toBeCloseTo(Math.pow(0.7, 1.7), 12);
  });
});

describe('WAVE oscillators', () => {
  it.each([
    [60, 66],
    [62, 65],
    [63, 64],
  ])('plays wave %i from the plain table %i in any wavetable', (w, table) => {
    expect(run({ 'a.wave': w, 'a.table': 12 }).osc[0].macro).toMatchObject({ table, timbre: 0 });
  });

  it('plays wave 61 as a pulse a quarter wide', () => {
    expect(run({ 'a.wave': 61 }).osc[0].macro).toMatchObject({ table: 41, timbre: 7 / 31 });
  });

  it('reads waves 0–59 as the position in the chosen table', () => {
    expect(run({ 'a.wave': 0, 'a.table': 19 }).osc[0].macro).toMatchObject({
      table: 19,
      timbre: 0,
    });
    expect(run({ 'a.wave': 59, 'a.table': 19 }).osc[0].macro?.timbre).toBe(1);
  });

  it('SW 0 follows the main; 1 plays WAVES-SUB; 3 is silent', () => {
    const at = (sw: number) => run({ ...MOVING, 'a.sw': sw }).osc[1];
    expect(at(0).macro?.timbre).toBeCloseTo(20 / 59, 12);
    expect(at(1).macro?.timbre).toBeCloseTo(30 / 59, 12);
    expect([at(0).level, at(1).level, at(3).level]).toEqual([0.42, 0.42, 0]);
  });

  it('SW 2 sweeps the sub’s waves by envelope 3 in place of envelope 1', () => {
    const set = { ...MOVING, 'a.env1Wave': 10, 'a.e3att': 5 };
    const one = run(set).routes;
    expect(amounts(one, 'env1', 'wave1')[0]).toBeCloseTo(63 / 59, 12);
    expect(amounts(one, 'env1', 'wave2')[0]).toBeCloseTo(63 / 59, 12);
    expect(amounts(one, 'env3', 'wave2')).toEqual([]);
    const two = run({ ...set, 'a.sw': 2 }).routes;
    expect(amounts(two, 'env1', 'wave2')).toEqual([]);
    expect(amounts(two, 'env3', 'wave2')[0]).toBeCloseTo(31.5 / 59, 12);
  });

  it('SW 4 syncs the main to the sub', () => {
    expect(run({ 'a.sw': 4 }).osc.map((o) => o.syncTo)).toEqual([1, -1]);
  });

  it('SW 5 sends the product to the filter and the sub itself nowhere', () => {
    const p = run({ 'a.sw': 5 });
    expect(p.normals).toEqual({ ringA: 'osc1', ringB: 'osc2' });
    expect(amounts(p.routes, 'ring', 'vcfIn')).toEqual([0.42]);
    expect(p.osc[1].level).toBe(0);
  });

  it.each([
    [1, true],
    [3, false],
    [4, true],
    [5, true],
    [6, false],
  ])('at SW %i envelope 1 moves the sub’s waves: %s', (sw, moves) => {
    const { routes } = run({ ...MOVING, 'a.env1Wave': 10, 'a.sw': sw });
    expect(amounts(routes, 'env1', 'wave2').length > 0).toBe(moves);
  });

  it('SW 6 makes noise, WAVES-SUB its level', () => {
    expect(run({ 'a.sw': 6, 'a.subWave': 63 }).noise.level).toBeCloseTo(0.42, 12);
    expect(run({ 'a.sw': 6, 'a.subWave': 0 }).noise.level).toBe(0);
  });

  it('leaves the four plain waves still', () => {
    const p = run({ 'a.sw': 0, 'a.env1Wave': 10, 'a.mw': 9, 'a.kw': 7 });
    expect((p.routes ?? []).filter((r) => r.dst.startsWith('wave'))).toEqual([]);
  });

  it.each([
    [0, 0],
    [4, 0.18],
    [5, 5],
    [6, 12],
    [7, 24],
    [8, -12],
    [9, -24],
  ])('DETU %i tunes the sub by %d semitones', (detu, semi) => {
    const { osc } = run({ 'a.detu': detu });
    expect(osc.map((o) => o.semi)).toEqual([0, semi]);
  });

  it('adds SEMIT and TUNE to the group’s pitch', () => {
    expect(run({ 'a.semit': 12 }).tune).toBe(12);
    expect(run({ 'sys.tune': 466 }).tune).toBeCloseTo(12 * Math.log2(466 / 440), 12);
  });
});

describe('WAVE modulation menus', () => {
  it('KW moves the waves by key', () => {
    expect(amounts(run({ ...MOVING, 'a.kw': 2 }).routes, 'kbd', 'wave1')[0]).toBeCloseTo(
      12 / 59,
      12
    );
  });

  it('MW: the LFO by the wheel, the wheel, then the LFO alone', () => {
    const at = (mw: number) => run({ ...MOVING, 'a.mw': mw }).routes;
    expect(amounts(at(1), 'lfo', 'wave1', 'wheel')[0]).toBeCloseTo(24 / 59, 12);
    expect(amounts(at(2), 'wheel', 'wave1')[0]).toBeCloseTo(63 / 59, 12);
    expect(amounts(at(3), 'lfo', 'wave1')[0]).toBeCloseTo(4.5 / 59, 12);
    expect(amounts(at(9), 'lfo', 'wave2')[0]).toBeCloseTo(31.5 / 59, 12);
  });

  it('MF: the LFO by the wheel, the wheel on cutoff or emphasis, then the LFO alone', () => {
    const at = (mf: number) => run({ 'a.mf': mf }).routes;
    expect(at(1)).toEqual([{ src: 'lfo', dst: 'cutoff', amt: 2, by: 'wheel' }]);
    expect(at(2)).toEqual([{ src: 'wheel', dst: 'cutoff', amt: 5 }]);
    expect(at(3)).toEqual([{ src: 'wheel', dst: 'res', amt: 0.9 }]);
    expect(at(9)).toEqual([{ src: 'lfo', dst: 'cutoff', amt: 3 }]);
  });

  it('KF tracks the keys, 100 % at 3 and 200 % at 7', () => {
    expect([0, 3, 7].map((kf) => run({ 'a.kf': kf }).filter.kbd)).toEqual([0, 1, 2]);
  });

  it('KL favours high notes below 4 and low ones above it', () => {
    const at = (kl: number) => amounts(run({ 'a.kl': kl }).routes, 'od', 'vcaIn', 'kbd');
    expect(at(0)[0]).toBeCloseTo(0.18, 12);
    expect(at(4)).toEqual([]);
    expect(at(7)[0]).toBeCloseTo(-0.135, 12);
  });

  it('ML is tremolo, multiplying the signal', () => {
    expect(run({ 'a.ml': 'on' }).routes).toEqual([
      { src: 'od', dst: 'vcaIn', amt: 0.45, by: 'lfo' },
    ]);
  });

  it('VF and VL answer velocity', () => {
    expect(amounts(run({ 'a.vf': 'high' }).routes, 'vel', 'cutoff')).toEqual([3.5]);
    const vl = run({ 'a.vl': 'medium' }).routes;
    expect(amounts(vl, 'env2', 'amp')).toEqual([-0.65]);
    expect(amounts(vl, 'env2', 'amp', 'vel')).toEqual([0.65]);
  });

  it('MO and MS are vibrato by the wheel, on each oscillator', () => {
    expect(run({ 'a.mo': 'on' }).routes).toEqual([
      { src: 'lfo', dst: 'pitch1', amt: 1, by: 'wheel' },
    ]);
    expect(run({ 'a.ms': 'on' }).routes).toEqual([
      { src: 'lfo', dst: 'pitch2', amt: 1, by: 'wheel' },
    ]);
  });

  it('EO and ES let envelope 3 bend the pitch, nothing at 5; EO 2 to 9 also glide', () => {
    expect(run({ 'a.eo': 1 }).routes).toEqual([]);
    expect(run({ 'a.eo': 1, 'a.e3att': 10 }).routes).toEqual([
      { src: 'env3', dst: 'pitch1', amt: 24 },
    ]);
    expect(run({ 'a.es': 'on', 'a.e3att': 0 }).routes).toEqual([
      { src: 'env3', dst: 'pitch2', amt: -24 },
    ]);
    expect(run({ 'a.eo': 1 }).glide.time).toBe(0);
    expect(run({ 'a.eo': 2 }).glide.time).toBeCloseTo(0.03, 12);
    expect(run({ 'a.eo': 9 }).glide.time).toBeCloseTo(2, 12);
  });

  it('BD sends the pitch wheel to pitch, filter, waves or the sub alone', () => {
    const at = (bd: number) => run({ ...MOVING, 'a.bd': bd, 'a.bi': '12' }, { bend: -1 });
    const semis = (bd: number) => at(bd).osc.map((o) => o.semi);
    expect(semis(0)).toEqual([0, 0]);
    expect(semis(1)).toEqual([-12, -12]);
    expect(semis(4)).toEqual([0, -12]);
    expect(semis(2)).toEqual([0, 0]);
    // a route, so the cutoff at its top still opens a filter that key tracking pulls down
    expect(at(2).filter.cutoff).toBeCloseTo(20000, 6);
    expect(amounts(at(2).routes, 'one', 'cutoff')).toEqual([-1]);
    // a route too, so it adds to an envelope that has moved the wave
    expect(at(3).osc.map((o) => o.macro?.timbre)).toEqual([20 / 59, 30 / 59]);
    expect(amounts(at(3).routes, 'one', 'wave1')).toEqual([-12 / 59]);
    expect(amounts(at(3).routes, 'one', 'wave2')).toEqual([-12 / 59]);
    expect(semis(5)).toEqual([-12, -12]);
    expect(amounts(at(5).routes, 'one', 'cutoff')).toEqual([-1]);
  });

  it('BI stepped bends an octave a semitone at a time', () => {
    expect(run({ 'a.bi': 'step' }, { bend: 0.3 }).osc[0].semi).toBe(4);
    expect(run({ 'a.bi': '7' }, { bend: 1 }).osc[0].semi).toBe(7);
  });

  it.each([
    ['triangle', { tri: 1 }],
    ['ramp', { saw: 1 }],
    ['sawtooth', { rsaw: 1 }],
    ['square', { sq: 1 }],
  ])('the LFO’s %s', (v, mix) => {
    expect(run({ 'a.lfoWave': v }).lfo.mix).toEqual(mix);
  });

  it('runs the LFO from 0.2 to 12 Hz with up to 10 s of delay', () => {
    expect(run({ 'a.lfoRate': 0 }).lfo.rate).toBeCloseTo(0.2, 12);
    expect(run({ 'a.lfoRate': 10, 'a.lfoDelay': 10 }).lfo).toMatchObject({
      rate: expect.closeTo(12, 9),
      delay: 10,
    });
  });
});

describe('WAVE groups and KEYB', () => {
  const B = { 'b.wave': 62 };
  const table = (p: ReturnType<typeof run>) => p.osc[0].macro?.table;

  it.each([
    [0, { voices: 8, stack: 1, mono: false }],
    [2, { voices: 8, stack: 4, mono: false, detune: 0.05 }],
    [3, { voices: 8, stack: 8, mono: true, detune: 0.08 }],
  ])('KEYB %i plays only the group GROUP picks', (keyb, poly) => {
    const a = run({ ...B, 'kbd.keyb': keyb });
    const b = run({ ...B, 'kbd.keyb': keyb, 'kbd.group': 'b' });
    expect([table(a), table(b)]).toEqual([66, 65]);
    expect(a.poly).toEqual(poly);
    expect(a.layer).toBeUndefined();
  });

  it('KEYB 1 layers B on A, four notes, whichever GROUP shows', () => {
    for (const g of ['a', 'b']) {
      const p = run({ ...B, 'kbd.keyb': 1, 'kbd.group': g });
      expect(p.poly?.voices).toBe(4);
      expect(table(p)).toBe(66);
      expect(p.layer?.osc[0].macro?.table).toBe(65);
      expect(p.layer?.split).toBeUndefined();
    }
  });

  it.each([
    [4, 8, 4],
    [5, 5, 4],
    [6, 8, 7],
    [7, 8, 1],
  ])('KEYB %i splits %i voices, %i of them to B below SPLT', (keyb, voices, low) => {
    const p = run({ ...B, 'kbd.keyb': keyb, 'kbd.splt': 55 });
    expect(p.poly?.voices).toBe(voices);
    expect(p.layer).toMatchObject({ split: 55, voices: low });
    expect(p.layer?.osc[0].macro?.table).toBe(65);
  });

  it('KEYB 8 gives each side one voice, which goes back to a key still held', () => {
    const p = run({ ...B, 'kbd.keyb': 8 });
    expect(p.poly).toEqual({ voices: 1, stack: 1, mono: true });
    expect(p.layer?.split).toBe(60);
    const on = (n: number): SynthMessage => ({ type: 'noteOn', n, v: 0.9 });
    const { out } = render(p, {
      len: 48000,
      events: [
        [0, on(72)],
        [9600, on(74)],
        [19200, { type: 'noteOff', n: 74 }],
      ],
    });
    expect(rms(out, 38400)).toBeGreaterThan(0.02);
  });

  it('KEYB 9 plays A alone, B waiting on a CV', () => {
    const p = run({ ...B, 'kbd.keyb': 9, 'kbd.group': 'b' });
    expect(table(p)).toBe(66);
    expect(p.layer).toBeUndefined();
  });

  it('shows one group’s controls at a time, at the same places', () => {
    const of = (g: string) => wave.controls.filter((c) => c.id.startsWith(`${g}.`));
    const place = (g: string) => of(g).map((c) => [c.id.slice(2), c.x, c.y]);
    expect(of('a').length).toBeGreaterThan(30);
    expect(place('b')).toEqual(place('a'));
    for (const c of of('b')) expect([c.show].flat()).toContainEqual({ id: 'kbd.group', eq: 'b' });
  });
});

describe('WAVE arpeggiators', () => {
  it('MOD picks the order, and the tempo follows DIV', () => {
    expect(run({ 'seq.mod': 12 }).arp).toMatchObject({ on: true, mode: 'down', bpm: 120 });
    expect(run({ 'seq.mod': 23, 'seq.div': '1/8' }).arp).toMatchObject({ mode: 'updown', bpm: 60 });
    expect(run({ 'seq.mod': 14, 'seq.div': '1/16T' }).arp?.bpm).toBeCloseTo(180, 9);
    expect(run({ 'seq.mod': 11, 'seq.gat': 25 }).arp?.gate).toBe(0.25);
  });
});

describe('WAVE sound', () => {
  it('keeps a soft low note sounding with KL, VL and ML at their most', () => {
    const p = run({ 'a.kl': 0, 'a.vl': 'high', 'a.ml': 'on' });
    const { out } = render(p, { len: 24000, events: [[0, { type: 'noteOn', n: 36, v: 0.5 }]] });
    expect(rms(out)).toBeGreaterThan(0.005);
  });

  it('sounds at init, and is silent with ENV 2 → LOUDNESS down', () => {
    expect(rms(render(run()).out)).toBeGreaterThan(0.02);
    expect(rms(render(run({ 'a.level': 0 })).out)).toBeLessThan(1e-4);
  });
});

describe('WAVE readouts', () => {
  const read = (id: string, v: number | string, set: ControlValues = {}) => {
    const c = wave.controls.find((x) => x.id === id);
    if (!c || !('fmt' in c) || !c.fmt) throw new Error(`${id} has no readout`);
    return (c.fmt as (v: number | string, values?: ControlValues) => string)(v, {
      ...wave.init,
      ...set,
    });
  };

  it.each([
    ['out.basis', 0, 'mono'],
    ['out.basis', 10, 'full stereo'],
    ['out.basis', 4, '4.0'],
    ['a.lfoDelay', 0, 'off'],
    ['a.lfoWave', 'ramp', 'Ramp'],
    ['a.wave', 7, '07'],
    ['a.wave', 61, '61 pulse'],
    ['a.env1Wave', 10, '63 waves'],
    ['a.e1s', 5, '5.0'],
    ['kbd.splt', 60, 'C4'],
    ['kbd.splt', 42, 'F♯2'],
    ['sys.tune', 440, '440 Hz'],
    ['a.semit', 0, '0'],
    ['a.semit', 7, '+7 semitones'],
    ['seq.bpm', 120, '120'],
    ['seq.gat', 50, '50 %'],
  ])('%s at %s reads %s', (id, v, text) => {
    expect(read(id, v)).toBe(text);
  });

  it('reads times and frequencies in their units', () => {
    expect(read('a.lfoRate', 10)).toMatch(/12.* Hz/);
    expect(read('a.cutoff', 10)).toMatch(/20.*kHz/);
    expect(read('a.lfoDelay', 10)).toMatch(/10.* s/);
    expect(read('a.e2a', 0)).toMatch(/ms/);
    expect(read('a.e3d', 10)).toMatch(/20.* s/);
  });

  it('reads WAVES-SUB as the noise at SW 6', () => {
    expect(read('b.subWave', 40, { 'b.sw': 6 })).toBe('noise 40');
    expect(read('b.subWave', 40, { 'b.sw': 1 })).toBe('40');
  });

  it('reads ENV 3 ATT by where envelope 3 goes', () => {
    expect(read('a.e3att', 10, { 'a.eo': 1 })).toBe('+24.0 st');
    expect(read('a.e3att', 0, { 'a.es': 'on' })).toBe('−24.0 st');
    expect(read('a.e3att', 10, { 'a.sw': 2 })).toBe('63 waves');
    expect(read('a.e3att', 5)).toBe('5.0');
  });
});

describe('WAVE marks', () => {
  it('tags the maker’s name and the model as brand marks', () => {
    const words = (wave.decor ?? []).filter(
      (d) => d.t === 'text' && /^(behringer|wave)$/.test(d.text)
    );
    expect(words).toHaveLength(2);
    expect(words.every((d) => d.brand === true)).toBe(true);
  });
});

describe('WAVE lessons', () => {
  it.each(SOUNDS.map((x) => [x.id, x] as const))(
    '%s sets each menu on the display page it has open',
    (_, sound) => {
      let page = wave.init['ui.page'];
      const hidden: string[] = [];
      for (const step of sound.steps) {
        page = step.set?.['ui.page'] ?? page;
        for (const id of Object.keys(step.set ?? {})) {
          const show = wave.controls.find((c) => c.id === id)?.show;
          const at = [show ?? []].flat().find((w) => 'id' in w && w.id === 'ui.page');
          if (at && 'eq' in at && at.eq !== page) hidden.push(`${step.title}: ${id}`);
        }
      }
      expect(hidden).toEqual([]);
    }
  );
});
