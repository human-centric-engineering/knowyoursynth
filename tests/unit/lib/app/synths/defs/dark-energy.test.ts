/**
 * Doepfer Dark Energy definition tests (t-423): what every control of the voice does to the engine, at init and for each
 * position of each switch. The II and III are built from the same kit (`dark-energy-kit.ts`), so what all three share is
 * pinned here for all three, and `dark-energy-ii.test.ts` and `dark-energy-iii.test.ts` pin what is their own.
 *
 * @see lib/app/synths/defs/dark-energy.ts
 */
import { describe, expect, it } from 'vitest';
import type { ControlValues, EngineContext, SynthDef } from '@/lib/app/synths/contract';
import one from '@/lib/app/synths/defs/dark-energy';
import two from '@/lib/app/synths/defs/dark-energy-ii';
import three from '@/lib/app/synths/defs/dark-energy-iii';
import { engineOf } from '@/lib/app/synths/lib/predict';
import { waveStory } from '@/lib/app/synths/lib/wavestory';
import { render, rms } from '@/tests/unit/lib/app/synths/audio/render';

const CTX: EngineContext = { wheel: 0, patched: {} };
const of = (def: SynthDef, set: ControlValues = {}, ctx = CTX) =>
  def.toEngine({ ...def.init, ...set }, ctx);
const run = (set: ControlValues = {}, ctx = CTX) => of(one, set, ctx);
const routeTo = (p: ReturnType<typeof run>, dst: string) =>
  (p.routes ?? []).filter((r) => r.dst === dst).map((r) => [r.src, r.amt]);

describe.each([
  ['Dark Energy', one],
  ['Dark Energy II', two],
  ['Dark Energy III', three],
])('%s, the shared voice', (_name, def) => {
  it('starts on a plain sawtooth with the filter open and the envelope on the amplifier', () => {
    const p = of(def);
    expect(p.osc).toHaveLength(1);
    expect(p.osc[0]).toMatchObject({ semi: 0, pw: 0, pwMute: true });
    expect(p.osc[0].mix).toEqual({ pulse: 0.6, saw: 0.6 });
    // 40,960 Hz: the engine's 20 kHz and the rest as a steady voltage
    expect(p.filter.cutoff).toBeCloseTo(40960, 6);
    expect(routeTo(p, 'cutoff')).toEqual([['one', expect.closeTo(Math.log2(2.048), 10)]]);
    expect(p.filter.res).toBe(0);
    expect(routeTo(p, 'amp')).toEqual([['env1', 1]]);
    expect(p.routes?.filter((r) => r.dst !== 'amp' && r.src !== 'one')).toEqual([]);
  });

  it('tunes half an octave either way, and a whole one with Octave', () => {
    expect(of(def, { 'vco.tune': 0 }).osc[0].semi).toBe(-6);
    expect(of(def, { 'vco.tune': 10 }).osc[0].semi).toBe(6);
    expect(of(def, { 'vco.range': '1' }).osc[0].semi).toBe(12);
    expect(of(def, { 'vco.range': '-1' }).osc[0].semi).toBe(-12);
  });

  it('leaves only the square with Shape off', () => {
    expect(of(def, { 'vco.wave': 'off' }).osc[0].mix).toEqual({ pulse: 0.6 });
  });

  it('sends FM, PWM and AM from the source each switch picks, and from none in the middle', () => {
    const set = { 'vco.fm': 10, 'vco.pwm': 10, 'vca.am': 10 };
    const lfos = of(def, {
      ...set,
      'vco.fm_source': 'lfo1',
      'vco.pwm_source': 'lfo2',
      'vca.am_source': 'lfo1',
    });
    expect(routeTo(lfos, 'pitch1')).toEqual([['lfo', 30]]);
    expect(routeTo(lfos, 'pw1')).toEqual([['lfo2', 0.5]]);
    expect(routeTo(lfos, 'amp')).toEqual([['lfo', 0.625]]);
    const env = of(def, {
      ...set,
      'vco.fm_source': 'adsr',
      'vco.pwm_source': 'adsr',
      'vca.am_source': 'adsr',
    });
    expect(routeTo(env, 'pitch1')).toEqual([['env1', 96]]);
    expect(routeTo(env, 'pw1')).toEqual([['env1', 1.6]]);
    expect(routeTo(env, 'amp')).toEqual([['env1', 2]]);
    const none = of(def, {
      ...set,
      'vco.fm_source': 'off',
      'vco.pwm_source': 'off',
      'vca.am_source': 'off',
    });
    expect(none.routes?.filter((r) => r.src !== 'one')).toEqual([]);
  });

  it('tracks the keys not at all, at half and in full, from CV1’s 0 V at MIDI note 36', () => {
    const low = { 'vcf.freq': 0 };
    const at = (track: string) => of(def, { ...low, 'vcf.track': track }).filter;
    expect(at('off')).toMatchObject({ kbd: 0, cutoff: 10 });
    expect(at('half')).toMatchObject({ kbd: 0.5, cutoff: 20 });
    expect(at('full')).toMatchObject({ kbd: 1, cutoff: 40 });
  });

  it('runs the envelope over three ranges, low the longest and high the shortest', () => {
    const attack = (range: string, v: number) =>
      of(def, { 'adsr.range': range, 'adsr.attack': v }).env1.a;
    expect([attack('short', 0), attack('short', 10)]).toEqual([
      expect.closeTo(0.001, 6),
      expect.closeTo(2, 6),
    ]);
    expect([attack('medium', 0), attack('medium', 10)]).toEqual([
      expect.closeTo(0.005, 6),
      expect.closeTo(10, 6),
    ]);
    expect([attack('long', 0), attack('long', 10)]).toEqual([
      expect.closeTo(0.025, 6),
      expect.closeTo(50, 6),
    ]);
    expect(of(def, { 'adsr.sustain': 4 }).env1.s).toBeCloseTo(0.4, 10);
  });

  it.each([
    ['lfo1', 'lfo'],
    ['lfo2', 'lfo2'],
  ] as const)('runs %s in three ranges, as a triangle, a square or nothing', (id, key) => {
    const rate = (range: string, v: number) =>
      of(def, { [`${id}.range`]: range, [`${id}.freq`]: v })[key]?.rate;
    expect(rate('low', 0)).toBeCloseTo(1 / 60, 6);
    expect(rate('medium', 0)).toBeCloseTo(0.15, 6);
    expect(rate('medium', 10)).toBeCloseTo(40, 6);
    expect(rate('audio', 10)).toBeCloseTo(5000, 6);
    const mix = (shape: string) => of(def, { [`${id}.shape`]: shape })[key]?.mix;
    expect(mix('triangle')).toEqual({ tri: 1 });
    expect(mix('square')).toEqual({ sq: 1 });
    expect(mix('off')).toEqual({});
  });

  it('is silent with Shape off, PW at an end and no PWM, and sounds with PW at its centre', () => {
    const level = (pw: number) =>
      rms(
        render(engineOf(def, { ...def.init, 'vco.wave': 'off', 'vco.pw': pw }, [], 0), {
          len: 12000,
          events: [[0, { type: 'noteOn', n: 60, v: 0.9 }]],
        }).out
      );
    expect(level(0)).toBeLessThan(1e-3);
    expect(level(10)).toBeLessThan(1e-3);
    expect(level(5)).toBeGreaterThan(0.05);
  });

  it('leaves the envelope to a cable in Gate, new keys over a held gate included', () => {
    expect(of(def).env1.free).toBeUndefined();
    expect(of(def, {}, { ...CTX, patched: { 'j.gate_in': true } }).env1.free).toBe(true);
  });

  it('bends nothing until CV2 is patched, and then the oscillator', () => {
    const p = of(def, {}, { ...CTX, bend: 1 });
    expect(p.normals?.multIn).toEqual(['one', 2.5]);
    expect(routeTo(p, 'pitch1')).toEqual([]);
    const cable = engineOf(def, def.init, [{ from: 'j.cv2', to: 'j.vco_f' }], 0);
    expect(cable.cables).toEqual([{ src: 'mult', dst: 'pitch1', amt: 12, add: true }]);
  });

  it('tags the maker’s marks as brand', () => {
    const brand = def.decor.filter((d) => d.brand);
    expect(brand.map((d) => (d.t === 'text' ? d.text : d.t))).toEqual([
      def.id === 'dark-energy'
        ? 'DARK ENERGY'
        : def.id === 'dark-energy-ii'
          ? 'DARK ENERGY II'
          : 'DARK ENERGY III',
      'path',
    ]);
  });
});

describe('Dark Energy at the ends of its dials', () => {
  it('leaves a low note as bright with Track on as off, with the filter wide open', () => {
    // CV1 is 0 V at note 36, so Track moves nothing there
    const at = (track: string) =>
      render(engineOf(one, { ...one.init, 'vcf.track': track }, [], 0), {
        len: 12000,
        events: [[0, { type: 'noteOn', n: 36, v: 0.9 }]],
      }).out;
    const [off, full] = [at('off'), at('full')];
    expect(Math.max(...off.map((x, i) => Math.abs(x - full[i])))).toBeLessThan(1e-3);
  });

  it.each([0, 10])('goes silent when PW is turned to %s under a sounding note', (pw) => {
    const at = (v: number) => engineOf(one, { ...one.init, 'vco.wave': 'off', 'vco.pw': v }, [], 0);
    const { out } = render(at(5), {
      len: 48000,
      events: [
        [0, { type: 'noteOn', n: 60, v: 0.9 }],
        [12000, { type: 'params', p: at(pw) }],
      ],
    });
    expect(rms(out, 6000, 12000)).toBeGreaterThan(0.05);
    expect(rms(out, 36000)).toBeLessThan(1e-3);
  });

  it('describes the pulse only while it sounds', () => {
    const told = (set: ControlValues) =>
      JSON.stringify(waveStory(one, { ...one.init, ...set }, [], 0));
    expect(told({})).toContain('a sawtooth');
    expect(told({})).not.toMatch(/a pulse|pulse spends/);
    expect(told({ 'vco.pw': 5 })).toContain('a square');
    // the cutoff's steady voltage is not movement; the envelope on the loudness is
    expect(told({})).toMatch(/loudness is being moved/i);
    // a moving width brings it back
    expect(told({ 'vco.pwm': 5 })).toContain('a pulse');
  });
});

describe('Dark Energy, its own', () => {
  it('adds a triangle or a sawtooth to the square', () => {
    expect(run({ 'vco.wave': 'triangle' }).osc[0].mix).toEqual({ pulse: 0.6, tri: 0.6 });
    expect(run({ 'vco.wave': 'saw' }).osc[0].mix).toEqual({ pulse: 0.6, saw: 0.6 });
  });

  it('has a 24 dB low-pass, an XFM that only opens it, and LFM from the triangle', () => {
    expect(run().filter).toMatchObject({ type: 'ladder', mode: 'lp' });
    expect(routeTo(run({ 'vcf.freq': 5, 'vcf.xfm': 10 }), 'cutoff')).toEqual([['env1', 8]]);
    expect(
      routeTo(run({ 'vcf.freq': 5, 'vcf.xfm': 10, 'vcf.xfm_source': 'lfo2' }), 'cutoff')
    ).toEqual([['lfo2', 2.5]]);
    expect(
      routeTo(run({ 'vcf.freq': 5, 'vcf.xfm': 10, 'vcf.xfm_source': 'off' }), 'cutoff')
    ).toEqual([]);
    expect(routeTo(run({ 'vcf.lm': 5 }), 'cutoffLin')).toEqual([['o1tri', 0.5]]);
  });

  it('whistles from RES 8, in tune with the keys on full tracking', () => {
    expect(run({ 'vcf.res': 8 }).filter.res).toBeCloseTo(1, 10);
    expect(run({ 'vcf.res': 10 }).filter.res).toBeCloseTo(1.1, 10);
  });

  it('puts a cable in VCA A in the AM source’s place, with AM setting its share', () => {
    const p = run({ 'vca.am': 10 }, { ...CTX, patched: { 'j.vca_a': true } });
    expect(routeTo(p, 'amp')).toEqual([['att2', 0.25]]);
    expect(run().vca).toEqual({ envSrc: 'none', bias: 0, law: 'toe' });
  });

  it('sends LFO1 out upside down', () => {
    expect(one.jacks.find((j) => j.id === 'j.lfo1_out')).toMatchObject({
      dir: 'out',
      signal: 'lfo',
      gain: -2.5,
    });
    expect(one.year).toBe(2009);
  });
});
