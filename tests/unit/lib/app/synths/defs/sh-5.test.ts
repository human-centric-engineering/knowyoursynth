/**
 * Roland SH-5 definition tests: the panel → engine mapping at init and for every switch position, the readouts and the
 * maker's marks. The voice is the kit the SH-5 shares with the Behringer MS-5 (`defs/sh5-kit.ts`), so this file pins
 * the kit; `ms-5.test.ts` pins what the MS-5 changes.
 *
 * The SH-5 has no prototype version (`scripts/native-synths.ts`), so nothing holds it to an earlier rendering except
 * its own goldens. These tests pin each mapping with values worked by hand from the kit's ranges, so a slip shows up
 * with a name rather than as a changed golden.
 *
 * @see lib/app/synths/defs/sh-5.ts
 * @see lib/app/synths/defs/sh5-kit.ts
 */
import { describe, expect, it } from 'vitest';
import type { Control, ControlValues, EngineContext, TextDecor } from '@/lib/app/synths/contract';
import sh5 from '@/lib/app/synths/defs/sh-5';

const CTX: EngineContext = { wheel: 0, patched: {} };
const run = (set: ControlValues = {}, ctx: EngineContext = CTX) =>
  sh5.toEngine({ ...sh5.init, ...set }, ctx);
const control = (id: string): Control => {
  const c = sh5.controls.find((x) => x.id === id);
  if (!c) throw new Error(`no control ${id}`);
  return c;
};
const readout = (id: string, v: number): string => {
  const c = control(id);
  if (c.kind !== 'cont' || !c.fmt) throw new Error(`${id} has no continuous readout`);
  return c.fmt(v);
};
/** `expMap` worked out: min × (max / min)^t. */
const exp = (t: number, min: number, max: number) => min * Math.pow(max / min, t);
/** `level10` worked out: (v / 10)^1.7 × max. */
const level = (v: number, max: number) => Math.pow(v / 10, 1.7) * max;
const routesOf = (set: ControlValues = {}, ctx: EngineContext = CTX) =>
  (run(set, ctx).routes ?? []).map(({ src, dst, amt, by }) =>
    by ? { src, dst, amt, by } : { src, dst, amt }
  );
const route = (set: ControlValues, src: string, dst: string) =>
  routesOf(set).find((r) => r.src === src && r.dst === dst);

describe('Roland SH-5 toEngine at the init patch (the Default Saw)', () => {
  const p = run();

  it('sounds VCO-1’s sawtooth at 8′ through the VCF, VCO-2 ready but silent', () => {
    expect(p.osc).toHaveLength(2);
    expect(p.osc[0]).toMatchObject({ mix: { saw: 1 }, pw: 0.5, semi: 0, kbd: true, syncTo: -1 });
    expect(p.osc[0].level).toBeCloseTo(level(8, 0.5), 10);
    expect(p.osc[1]).toMatchObject({ level: 0, mix: { saw: 1 }, semi: 0, kbd: true, syncTo: -1 });
    expect(p.osc[1].syncWeak).toBeUndefined();
    expect(p.noise).toEqual({ level: 0, color: 'white' });
    expect(p.normals).toMatchObject({
      vcfIn: 'mixer',
      gateIn: 'gate',
      envClk: 'shClk',
      out1In: 'out',
    });
  });

  it('opens the ladder fully in LPF, the band-pass beside it at 1 kHz with its level at 0', () => {
    expect(p.filter).toMatchObject({
      type: 'ladder',
      mode: 'lp',
      hpPoles: 1,
      res: 0,
      kbd: 0,
      envAmt: 0,
    });
    expect(p.filter.cutoff).toBeCloseTo(20000, 6);
    expect(p.bpf?.cutoff).toBeCloseTo(1000, 6);
    expect(p.bpf?.res).toBe(0);
    expect(route({}, 'bpf', 'vcaIn')).toBeUndefined();
  });

  it('opens the VCA on the ADSR as an organ gate, fired by the keys', () => {
    expect(p.vca).toEqual({ envSrc: 'none', bias: 0 });
    expect(route({}, 'env2', 'amp')).toEqual({ src: 'env2', dst: 'amp', amt: 1 });
    expect(p.env2).toMatchObject({ s: 1, curve: { a: 0.5, d: 0.5, r: 0.5 }, free: false });
    expect(p.env2.a).toBeCloseTo(0.002, 10);
    // RELEASE 1, half way up the taper's first leg (2 ms at 0, 100 ms at 2)
    expect(p.env2.r).toBeCloseTo(0.002 * Math.sqrt(50), 10);
    expect(p.env1).toMatchObject({ s: 1, free: false });
    expect(p.env3).toMatchObject({ a: 0.35, s: 1, r: 0.7 });
    expect(p.trig).toEqual({
      retrig: true,
      drone: false,
      repeat: false,
      src: ['gate', 'gate', 'gate'],
    });
  });

  it('runs both LFOs from each key, sets the sample and hold, and holds the outputs in the middle', () => {
    expect(p.lfo).toMatchObject({ mix: { tri: 1 }, keySync: true, vibDelay: 0, vibDepth: 1 });
    // RATE 5: the taper's middle point, a vibrato speed
    expect(p.lfo.rate).toBeCloseTo(4, 10);
    expect(p.lfo2).toMatchObject({ mix: { rsaw: 1 }, keySync: true });
    expect(p.sh?.rate).toBeCloseTo(1 / exp(0.5, 2, 0.015), 10);
    expect(p.sh?.glide).toBe(0);
    expect(p.normals?.shIn).toBe('noise');
    expect(p.outAmps?.[0].pan).toBe(0.5);
    expect(p.outAmps?.[0].level).toBeCloseTo(Math.SQRT2, 10);
    expect(p.glide).toEqual({ time: 0, legato: false });
    expect(p.tune).toBe(0);
    expect(p.volume).toBeCloseTo(level(7, 1), 10);
  });
});

describe('Roland SH-5 toEngine, switch by switch', () => {
  it('sends each mixer source where its destination switch says', () => {
    const g = level(8, 0.5);
    // VCO-1 straight to the VCA: out of the VCF's mixer, routed round it
    const vca = run({ 'mixer.vco1_dest': 'vca' });
    expect(vca.osc[0].level).toBe(0);
    expect(route({ 'mixer.vco1_dest': 'vca' }, 'osc1', 'vcaIn')?.amt).toBeCloseTo(g, 10);
    // through both filters
    const both = run({ 'mixer.vco1_dest': 'vcf_bpf' });
    expect(both.osc[0].level).toBeCloseTo(g, 10);
    expect(route({ 'mixer.vco1_dest': 'vcf_bpf' }, 'osc1', 'bpfIn')?.amt).toBeCloseTo(g, 10);
    // the band-pass alone
    expect(run({ 'mixer.vco1_dest': 'bpf' }).osc[0].level).toBe(0);
    expect(route({ 'mixer.vco1_dest': 'bpf' }, 'osc1', 'bpfIn')?.amt).toBeCloseTo(g, 10);
    // the noise and VCO-2 into the VCF through the engine's mixer, the ring and the outside input by route
    const mix = run({ 'mixer.noise': 10, 'mixer.vco2': 10 });
    expect(mix.noise.level).toBeCloseTo(0.5, 10);
    expect(mix.osc[1].level).toBeCloseTo(0.5, 10);
    expect(route({ 'mixer.ring': 10 }, 'ring', 'vcfIn')?.amt).toBeCloseTo(0.5, 10);
    expect(route({ 'mixer.ext': 10, 'mixer.ext_dest': 'vca' }, 'preamp', 'vcaIn')?.amt).toBeCloseTo(
      0.5,
      10
    );
  });

  it('brings the band-pass in by its LEVEL, at its FREQUENCY and RESONANCE', () => {
    const p = run({ 'bpf.freq': 10, 'bpf.res': 7, 'bpf.level': 10 });
    expect(p.bpf?.cutoff).toBeCloseTo(10000, 6);
    expect(p.bpf?.res).toBeCloseTo(0.7, 10);
    expect(route({ 'bpf.level': 10 }, 'bpf', 'vcaIn')?.amt).toBeCloseTo(1, 10);
    expect(readout('bpf.freq', 0)).toBe('100 Hz');
  });

  it('picks each VCO’s wave, and its pulse width by hand or by an LFO or the ADSR', () => {
    expect(run({ 'vco1.wave': 'tri' }).osc[0].mix).toEqual({ tri: 1 });
    expect(run({ 'vco1.wave': 'square' }).osc[0]).toMatchObject({ mix: { pulse: 1 }, pw: 0.5 });
    // the pulse width does nothing to a square
    expect(run({ 'vco1.wave': 'square', 'vco1.pw': 10 }).osc[0].pw).toBe(0.5);
    expect(run({ 'vco1.wave': 'pulse', 'vco1.pw': 10 }).osc[0].pw).toBeCloseTo(0.97, 10);
    const swept = { 'vco1.wave': 'pulse', 'vco1.pw_src': 'tri', 'vco1.pw': 10 };
    expect(run(swept).osc[0].pw).toBeCloseTo(0.735, 10);
    expect(route(swept, 'lfoTri', 'pw1')?.amt).toBeCloseTo(0.235, 10);
    expect(route({ ...swept, 'vco1.pw_src': 'saw' }, 'lfo2', 'pw1')?.amt).toBeCloseTo(0.235, 10);
    expect(route({ ...swept, 'vco1.pw_src': 'square' }, 'lfoSq', 'pw1')?.amt).toBeCloseTo(
      0.235,
      10
    );
    const adsr = { 'vco2.wave': 'pulse', 'vco2.pw_src': 'adsr', 'vco2.pw': 5 };
    expect(run(adsr).osc[1].pw).toBe(0.5);
    expect(route(adsr, 'env2', 'pw2')?.amt).toBeCloseTo(0.235, 10);
  });

  it('brings each modulation source in on each VCO’s pitch, squared on the MOD knob', () => {
    const sources: [string, string][] = [
      ['saw', 'lfo2'],
      ['sine', 'vib'],
      ['square', 'lfoSq'],
      ['sh', 'sh'],
    ];
    for (const [v, sig] of sources)
      expect(route({ 'vco1.mod_src': v, 'vco1.mod': 5 }, sig, 'pitch1')?.amt).toBeCloseTo(6, 10);
    expect(route({ 'vco2.mod_src': 'adsr', 'vco2.mod': 10 }, 'env2', 'pitch2')?.amt).toBeCloseTo(
      24,
      10
    );
  });

  it('sets the octaves by RANGE and TRANSPOSE, PITCH and TUNE, and holds VCO-2 off the keys', () => {
    expect(run({ 'vco1.range': '32', 'vco1.pitch': 4 }).osc[0].semi).toBe(-20);
    // TRANSPOSE is on the keyboard's voltage, with TUNE: VCO-2 off the keys keeps its pitch
    expect(run({ 'vco2.range': '2', 'ctrl.transpose': 'l' }).osc[1].semi).toBe(24);
    expect(run({ 'ctrl.transpose': 'l' }).tune).toBe(-12);
    expect(run({ 'ctrl.transpose': 'h' }).osc[0].semi).toBe(0);
    expect(run({ 'ctrl.transpose': 'h' }).tune).toBe(12);
    expect(run({ 'vco2.kybd': 'off' }).osc[1]).toMatchObject({ kbd: false, fixedNote: 60 });
    // and KYBD FOLLOW carries it to the cutoff, an octave at 10 and none at 0
    const cut = (set: ControlValues) => run(set).filter.cutoff;
    expect(cut({ 'ctrl.transpose': 'h', 'vcf.kybd': 10 })).toBeCloseTo(
      2 * cut({ 'vcf.kybd': 10 }),
      6
    );
    expect(cut({ 'ctrl.transpose': 'h', 'vcf.kybd': 0 })).toBe(cut({ 'vcf.kybd': 0 }));
    // as it carries TUNE and the bender on the VCOs: a fifth's bend moves a following cutoff a fifth
    expect(cut({ 'ctrl.tune': 1.5, 'vcf.kybd': 10 })).toBeCloseTo(
      cut({ 'vcf.kybd': 10 }) * Math.pow(2, 1.5 / 12),
      6
    );
    const bent = run({ 'vcf.kybd': 10, 'ctrl.bend_range': 'quint' }, { ...CTX, bend: 1 });
    expect(bent.tune).toBe(7);
    expect(bent.filter.cutoff).toBeCloseTo(cut({ 'vcf.kybd': 10 }) * Math.pow(2, 7 / 12), 6);
    expect(run({ 'ctrl.tune': -1.5 }).tune).toBe(-1.5);
    expect(readout('vco1.pitch', 3)).toBe('+3 st');
  });

  it('locks VCO-2 to VCO-1, strong by hard sync and weak by the weak window', () => {
    expect(run({ 'vco.sync': 'strong' }).osc[1]).toMatchObject({ syncTo: 0 });
    expect(run({ 'vco.sync': 'strong' }).osc[1].syncWeak).toBeUndefined();
    expect(run({ 'vco.sync': 'weak' }).osc[1]).toMatchObject({ syncTo: 0, syncWeak: 0.03 });
  });

  it('feeds the ring modulator X and Y as its switches say', () => {
    expect(route({}, 'osc1', 'ringA')).toEqual({ src: 'osc1', dst: 'ringA', amt: 1 });
    expect(route({}, 'osc2', 'ringB')).toEqual({ src: 'osc2', dst: 'ringB', amt: 1 });
    expect(route({ 'ring.x': 'ext' }, 'preamp', 'ringA')?.amt).toBe(1);
    expect(route({ 'ring.y': 'shape', 'ring.shape': 'noise' }, 'noise', 'ringB')?.amt).toBe(1);
    expect(route({ 'ring.y': 'shape', 'ring.shape': 'sine' }, 'vib', 'ringB')?.amt).toBe(1);
    expect(run({ 'noise.colour': 'pink' }).noise.color).toBe('pink');
  });

  it('sets the VCF’s mode and resonance, and moves it by envelope, LFO and the keys', () => {
    expect(run({ 'vcf.mode': 'bpf' }).filter.mode).toBe('bp');
    expect(run({ 'vcf.mode': 'hpf' }).filter.mode).toBe('hp');
    expect(run({ 'vcf.res': 8 }).filter.res).toBeCloseTo(1, 10);
    expect(run({ 'vcf.res': 10 }).filter.res).toBeCloseTo(1.1, 10);
    expect(run({ 'vcf.kybd': 10 }).filter.kbd).toBe(1);
    expect(route({ 'vcf.sens': 10 }, 'env2', 'cutoff')?.amt).toBeCloseTo(8, 10);
    expect(route({ 'vcf.sens': 10, 'vcf.env': 'ar' }, 'env1', 'cutoff')?.amt).toBeCloseTo(8, 10);
    // the fixed envelope over a smaller range
    expect(route({ 'vcf.sens': 10, 'vcf.env': 'fixed' }, 'env3', 'cutoff')?.amt).toBeCloseTo(
      4.8,
      10
    );
    // through the guide's marks: an eighth of an octave at 2.5, three at 7.5, four at 10
    const mod = (m: number) => route({ 'vcf.mod_src': 'sh', 'vcf.mod': m }, 'sh', 'cutoff')?.amt;
    expect(mod(2.5)).toBeCloseTo(0.125, 10);
    expect(mod(7.5)).toBeCloseTo(3, 10);
    expect(mod(10)).toBeCloseTo(4, 10);
    expect(readout('vcf.cutoff', 0)).toBe('20 Hz');
  });

  it('shapes the VCA by its envelope, with HOLD weakening it and the tremolo', () => {
    const held = { 'vca.env': 'ar', 'vca.hold': 5, 'vca.mod': 10, 'vca.mod_src': 'square' };
    const p = run(held);
    expect(p.vca).toEqual({ envSrc: 'none', bias: 0.5 });
    expect(route(held, 'env1', 'amp')?.amt).toBeCloseTo(0.5, 10);
    // the tremolo moves the envelope's part and HOLD's alike, weakened by HOLD to three quarters here
    const trem = routesOf(held).filter((r) => r.src === 'lfoSq' && r.dst === 'amp');
    expect(trem).toHaveLength(2);
    expect(trem[0]).toEqual({ src: 'lfoSq', dst: 'amp', amt: expect.closeTo(0.3, 10), by: 'env1' });
    expect(trem[1]).toEqual({ src: 'lfoSq', dst: 'amp', amt: expect.closeTo(0.3, 10) });
    // at 10 the envelope stops acting, and the tremolo is at half depth on the open VCA, with no key needed
    const open = { 'vca.hold': 10, 'vca.mod': 10 };
    expect(route(open, 'env2', 'amp')).toBeUndefined();
    expect(routesOf(open).filter((r) => r.dst === 'amp')).toEqual([
      { src: 'lfo2', dst: 'amp', amt: expect.closeTo(0.4, 10) },
    ]);
    expect(route({ 'vca.env': 'fixed' }, 'env3', 'amp')?.amt).toBeCloseTo(0.6, 10);
    expect(run({ 'vca.out': 10 }).volume).toBe(1);
  });

  it('pans between the outputs, and pads them by the LEVEL switch', () => {
    expect(run({ 'vca.pan': -5 }).outAmps?.[0].pan).toBe(0);
    expect(run({ 'vca.pan': 5 }).outAmps?.[0].pan).toBe(1);
    expect(run({ 'out.level': 'l' }).outAmps?.[0].level).toBeCloseTo(Math.SQRT2 * 0.063, 10);
    expect(run({ 'ext.level': 'm' }).preamp).toEqual({ gain: 10 });
    expect(readout('vca.pan', 0)).toBe('centre');
    expect(readout('vca.pan', -2.5)).toBe('L 2.5');
  });

  it('fires each envelope from its TRIG switch, free of the keys on the S/H and LFO-2', () => {
    const p = run({ 'ar.trig_src': 'sh', 'adsr.trig_src': 'lfo2' });
    expect(p.trig.src).toEqual(['sh', 'lfo', 'gate']);
    expect(p.env1.free).toBe(true);
    expect(p.env2.free).toBe(true);
    expect(run({ 'adsr.trig_src': 'ext' }).trig.src).toEqual(['gate', 'none', 'gate']);
    expect(run({ 'adsr.trig_src': 'ext' }).env2.free).toBe(false);
  });

  it('sets the LFOs and the sample and hold', () => {
    expect(run({ 'lfo1.reverse': 'rev' }).lfo2?.mix).toEqual({ saw: 1 });
    expect(run({ 'lfo2.delay': 10 }).lfo.vibDelay).toBe(4);
    expect(run({ 'sh.src': 'saw' }).normals?.shIn).toBe('lfo2');
    expect(run({ 'sh.src': 'tri' }).normals?.shIn).toBe('lfoTri');
    expect(run({ 'sh.time': 0 }).sh?.rate).toBeCloseTo(0.5, 10);
    expect(run({ 'sh.lag': 10 }).sh?.glide).toBeCloseTo(0.5, 10);
    expect(readout('sh.time', 10)).toBe('15 ms');
  });

  it('glides as PORTAMENTO says, and bends by the bender on the pitch or the cutoff', () => {
    expect(run({ 'ctrl.porta_mode': 'variable', 'ctrl.porta_time': 10 }).glide.time).toBe(6);
    expect(run({ 'ctrl.porta_mode': 'fixed' }).glide.time).toBe(20);
    expect(run({ 'ctrl.porta_time': 10 }).glide.time).toBe(0);
    const bent = { ...CTX, bend: 1 };
    expect(run({ 'ctrl.bend_range': 'quint' }, bent).tune).toBe(7);
    expect(run({}, bent).tune).toBe(2);
    expect(run({ 'ctrl.bend_range': 'semi' }, { ...CTX, bend: -1 }).tune).toBe(-1);
    expect(run({ 'ctrl.bend_dest': 'vcf' }, bent).tune).toBe(0);
    expect(routesOf({ 'ctrl.bend_dest': 'vcf' }, bent)).toContainEqual({
      src: 'one',
      dst: 'cutoff',
      amt: 2,
    });
  });
});

describe('Roland SH-5 panel', () => {
  it('gives VCO-1’s pulse-width switch its four positions, LFO-1’s sawtooth first', () => {
    const c = control('vco1.pw_src');
    expect(c.kind === 'enum' && c.options.map((o) => o.v)).toEqual([
      'saw',
      'tri',
      'square',
      'manual',
    ]);
  });

  it('tags the maker’s marks as brand', () => {
    const texts = sh5.decor.filter((d): d is TextDecor => d.t === 'text');
    for (const t of ['Roland', 'SYNTHESIZER', 'SH-5']) {
      expect(texts.some((d) => d.text === t)).toBe(true);
      expect(texts.filter((d) => d.text === t).every((d) => d.brand)).toBe(true);
    }
    // the logo's R, beside PANNING's R, which is not a mark
    expect(texts.some((d) => d.text === 'R' && d.brand)).toBe(true);
  });

  it('declares the bender as a pitch wheel of a fifth at most', () => {
    expect(sh5.performance).toEqual({ bend: { range: 7 } });
  });
});
