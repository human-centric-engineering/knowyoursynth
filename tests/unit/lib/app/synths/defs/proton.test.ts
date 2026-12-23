/**
 * Behringer PROTON definition tests (t-429): the panel → engine mapping at init and for each switch and shared button,
 * the wiring inside, the readouts, and what the cable explanation says of the PROTON's own signals.
 *
 * Values are worked by hand from the spec's ranges and the definition's reasoned choices (how far the depths reach), so
 * a slip shows up here with a name rather than as a changed golden.
 *
 * @see lib/app/synths/defs/proton.ts
 */
import { describe, expect, it } from 'vitest';
import type { CablePair, Control, ControlValues, EngineParams } from '@/lib/app/synths/contract';
import proton from '@/lib/app/synths/defs/proton';
import { createSynth } from '@/lib/app/synths/audio/dsp-core';
import { explainCable } from '@/lib/app/synths/lib/explain';
import { cablesToEngine } from '@/lib/app/synths/lib/patch';
import { routingState } from '@/lib/app/synths/lib/routing';
import { waveStory } from '@/lib/app/synths/lib/wavestory';
import { routing as routing } from '@/lib/app/synths/routing/proton';

const run = (set: ControlValues = {}): EngineParams =>
  proton.toEngine({ ...proton.init, ...set }, { wheel: 0, patched: {} });
const path = (set: ControlValues = {}) => {
  const p = run(set).proton;
  if (!p) throw new Error('no proton path');
  return p;
};
const control = (id: string): Control => {
  const c = proton.controls.find((x) => x.id === id);
  if (!c) throw new Error(`no control ${id}`);
  return c;
};
const readout = (id: string, v: number, set: ControlValues = {}): string => {
  const c = control(id);
  if (c.kind !== 'cont' || !c.fmt) throw new Error(`${id} has no continuous readout`);
  return c.fmt(v, { ...proton.init, ...set });
};
const explain = (cables: CablePair[], set: ControlValues = {}) => {
  const [from, to] = cables[cables.length - 1];
  const x = explainCable(
    proton,
    from,
    to,
    { ...proton.init, ...set },
    cables.map(([a, b]) => ({ from: a, to: b }))
  );
  if (!x) throw new Error('no explanation');
  return x;
};

describe('PROTON cables through a utility', () => {
  it('counts a level once, whether the signal arrives by the wiring inside or by a cable', () => {
    // LFO 1 at half DEPTH through ATTEN 2 fully open, wired inside and then patched by hand
    const set = { 'lfo1.depth': 5, 'att.2': 5 };
    const wired = explain([['j.att2', 'j.shape1']], set).carries;
    const patched = explain(
      [
        ['j.lfoBi', 'j.att2In'],
        ['j.att2', 'j.shape1'],
      ],
      set
    ).carries;
    expect(wired).toContain('50% strength');
    expect(patched).toBe(wired);
  });
});

describe('PROTON at the init patch', () => {
  it('plays Oscillator 1’s sawtooth alone, in tune, with no sub and no noise', () => {
    const p = run();
    expect(p.osc).toHaveLength(2);
    expect(p.osc[0]).toMatchObject({ level: 1, mix: { saw: 1, sub: 0 }, semi: 0, syncTo: -1 });
    expect(p.osc[1]).toMatchObject({ level: 0, mix: { saw: 1, sub: 0 }, semi: 0, syncTo: -1 });
    expect(p.proton?.noise).toBe(0);
    expect(p.proton?.ext).toBe(0);
  });

  it('passes the folder by, opens VCF 1 fully and hears it alone', () => {
    const p = path();
    expect(p.fold.mode).toBe('bypass');
    expect(p.vcf[0]).toMatchObject({ mode: 'lp', res: 0, mod: 0, env: 0, soft: false, key: false });
    expect(p.vcf[0].cutoff).toBeCloseTo(15000, 6);
    expect(p.mix).toBe(0);
  });

  it('wires every input inside as the manual does', () => {
    expect(run().normals).toEqual({
      ptnWfIn: 'oscMix',
      ptnVcf1In: 'ptnWf',
      ptnVcf2In: 'ptnWf',
      ptnMod1: ['lfo', 1],
      ptnMod2: ['lfo2', 1],
      vcaIn: 'ptnMix',
      amp: 'env2',
      ptnVca2In: 'vcf2',
      ptnVca2Cv: 'env2',
      ptnGate1: 'gate',
      ptnGate2: 'gate',
      att1In: 'env1',
      att2In: ['lfo', 1],
      ptnCvA: ['lfo', 1],
      ptnCvB: ['lfo2', 1],
      sum1A: 'ptnSub1',
      sum1B: 'ptnSub2',
      multIn: ['kbd', 0.2],
    });
  });

  it('has the 64 jacks, 40 in and 24 out, each with an id of its own', () => {
    expect(proton.jacks.filter((j) => j.dir === 'in')).toHaveLength(40);
    expect(proton.jacks.filter((j) => j.dir === 'out')).toHaveLength(24);
    expect(new Set(proton.jacks.map((j) => j.id)).size).toBe(64);
  });
});

describe('PROTON oscillators', () => {
  it('moves each by RANGE, and gives TUNE thirteen semitones, or five octaves on Free', () => {
    const semi = (set: ControlValues) => run(set).osc[1].semi;
    expect(['8', '16', '32'].map((r) => semi({ 'osc2.range': r }))).toEqual([0, -12, -24]);
    expect(semi({ 'osc2.tune': 5 })).toBeCloseTo(13, 10);
    expect(semi({ 'osc2.range': '16', 'osc2.tune': -5 })).toBeCloseTo(-25, 10);
    expect(semi({ 'osc2.range': 'free', 'osc2.tune': -5 })).toBeCloseTo(-60, 10);
    expect(readout('osc1.tune', 5, { 'osc1.range': 'free' })).toBe('+60 st');
  });

  it('fades each into its own sub, and the two into each other', () => {
    expect(run({ 'osc1.submix': -5 }).osc[0].mix).toEqual({ saw: 0, sub: 1 });
    expect(run({ 'osc1.shape': 'sine', 'osc1.submix': 0 }).osc[0].mix).toEqual({
      sine: 0.5,
      sub: 0.5,
    });
    expect(run({ 'osc.mix': 2.5 }).osc.map((o) => o.level)).toEqual([0.25, 0.75]);
  });

  it('switches from wave to wave, scaled by SUB MIX, when a cable moves SHAPE', () => {
    expect(run({ 'osc2.shape': 'pulse', 'osc2.submix': 0 }).osc[1].waveScan).toEqual({
      shapes: ['tmod', 'pulse', 'saw', 'tri', 'sine'],
      pos: 1,
      step: true,
      gain: 0.5,
    });
  });

  it('sets the pulse width from 10 to 90 %, and syncs Oscillator 2 to 1', () => {
    expect(run({ 'osc1.width': 0 }).osc[0].pw).toBeCloseTo(0.1, 10);
    expect(run({ 'osc1.width': 10 }).osc[0].pw).toBeCloseTo(0.9, 10);
    expect(run({ 'osc.sync': true }).osc.map((o) => o.syncTo)).toEqual([-1, 0]);
  });

  it('with PARA lit, Oscillator 1 keeps the first key and Oscillator 2 takes the second', () => {
    /** How loud a pitch is in the last second of a held C3 with a G4 over it. */
    const heard = (mix: number, hz: number): number => {
      const sr = 24000;
      const syn = createSynth(sr, () => {});
      const p = run({
        'osc.para': true,
        'osc1.shape': 'sine',
        'osc2.shape': 'sine',
        'osc.mix': mix,
      });
      const b = new Float32Array(sr * 2);
      syn.handle({ type: 'params', p });
      syn.handle({ type: 'noteOn', n: 48, v: 0.85 });
      syn.process(b.subarray(0, 128), 128);
      syn.handle({ type: 'noteOn', n: 67, v: 0.85 });
      for (let o = 128; o + 128 <= b.length; o += 128) syn.process(b.subarray(o, o + 128), 128);
      let c = 0;
      let s = 0;
      for (let i = sr; i < b.length; i++) {
        c += b[i] * Math.cos((2 * Math.PI * hz * i) / sr);
        s += b[i] * Math.sin((2 * Math.PI * hz * i) / sr);
      }
      return (2 * Math.hypot(c, s)) / sr;
    };
    const [C3, G4] = [130.81, 392];
    expect(heard(-5, C3)).toBeGreaterThan(10 * heard(-5, G4));
    expect(heard(5, G4)).toBeGreaterThan(10 * heard(5, C3));
  });
});

describe('PROTON wavefolder and filters', () => {
  it('sets the folder’s mode, folds and symmetry', () => {
    const modes = ['am', 'half', 'full', 'bypass'];
    expect(modes.map((m) => path({ 'wf.mode': m }).fold.mode)).toEqual(modes);
    expect(path({ 'wf.folds': 2.5, 'wf.sym': -5 }).fold).toMatchObject({ folds: 0.25, sym: -1 });
  });

  it('gives each filter its own mode, cutoff and depths', () => {
    const p = path({
      'vcf2.mode': 'hp',
      'vcf2.freq': 0,
      'vcf2.reso': 10,
      'vcf2.modDepth': 10,
      'vcf2.envDepth': 5,
    });
    expect(p.vcf[1]).toMatchObject({ mode: 'hp', mod: 5, env: 4 });
    expect(p.vcf[1].cutoff).toBeCloseTo(10, 10);
    expect(p.vcf[1].res).toBeGreaterThan(1);
    expect(p.vcf[0]).toMatchObject({ mode: 'lp', mod: 0, env: 0, res: 0 });
  });

  it('puts SOFT and KEY on neither filter, one or both', () => {
    for (const [id, key] of [
      ['vcf.soft', 'soft'],
      ['vcf.key', 'key'],
    ] as const)
      expect(
        ['off', '1', '2', 'both'].map((v) => path({ [id]: v }).vcf.map((f) => f[key]))
      ).toEqual([
        [false, false],
        [true, false],
        [false, true],
        [true, true],
      ]);
  });

  it('links VCF 2 to VCF 1’s modulation as it is, or upside down', () => {
    expect(['off', 'mod', 'inverse'].map((v) => path({ 'vcf.link': v }).link)).toEqual([0, 1, -1]);
  });
});

describe('PROTON envelopes and LFOs', () => {
  it('runs the ADSRs over the manual’s times, and longer on slow, each by itself', () => {
    const top = { 'env1.a': 10, 'env1.d': 10, 'env1.r': 10 };
    expect(run(top).env1).toMatchObject({ a: 7, d: 20, r: 24 });
    const slow = run({ ...top, 'env.fs': '1', 'env2.a': 10 });
    expect(slow.env1.a).toBeCloseTo(42, 8);
    expect(slow.env1.d).toBeCloseTo(116, 8);
    expect(slow.env1.r).toBeCloseTo(120, 8);
    expect(slow.env2.a).toBeCloseTo(7, 8);
    expect(readout('env2.a', 10, { 'env.fs': 'both' })).toBe(
      readout('env1.a', 10, { 'env.fs': '1' })
    );
  });

  it('gives each ASR its own times and buttons, whatever SHIFT is on', () => {
    const p = path({ 'asr2.a': 10, 'asr2.r': 10, 'asr2.loop': true, 'asr1.invert': true });
    expect(p.asr[1]).toEqual({
      a: 8,
      r: 31,
      loop: true,
      bounce: false,
      sustain: false,
      invert: false,
      reverse: false,
      retrig: false,
    });
    expect(p.asr[0]).toMatchObject({ loop: false, invert: true });
    expect(run({ 'lfo.shift': '2' })).toEqual(run());
  });

  it('shows one unit’s shared controls at a time', () => {
    const shared = proton.controls.filter((c) => c.show);
    // the big knob, 1 SHOT, SYNC and RETRIG, and the ASRs' six, for each of the two
    expect(shared).toHaveLength(20);
    for (const c of shared)
      expect(c.show).toEqual({ id: 'lfo.shift', eq: /^(lfo|asr)1/.test(c.id) ? '1' : '2' });
  });

  it('scales an LFO by its DEPTH everywhere it goes, its jacks included', () => {
    const p = run({ 'lfo1.depth': 5, 'lfo2.depth': 0 });
    expect(p.normals).toMatchObject({
      ptnMod1: ['lfo', 0.5],
      att2In: ['lfo', 0.5],
      ptnCvA: ['lfo', 0.5],
      ptnMod2: ['lfo2', 0],
      ptnCvB: ['lfo2', 0],
    });
    const v = { ...proton.init, 'lfo1.depth': 5 };
    expect(cablesToEngine(proton, [{ from: 'j.lfoUni', to: 'j.vcf2Freq' }], v)[0].amt).toBe(0.5);
  });

  it('runs the LFOs from 0.01 to 200 Hz, restarted by the keys only with RETRIG', () => {
    expect(run({ 'lfo2.rate': 0 }).lfo2?.rate).toBeCloseTo(0.01, 10);
    expect(run({ 'lfo2.rate': 10 }).lfo2?.rate).toBeCloseTo(200, 8);
    expect(run({ 'lfo1.shape': 'sq' }).lfo.mix).toEqual({ sq: 1 });
    expect(run({ 'lfo1.retrig': true }).lfo.keySync).toBe(true);
    expect(run({ 'lfo1.retrig': true }).lfo2?.keySync).toBe(false);
  });

  it('lets an LFO’s TRIG jack in only with 1 SHOT or RETRIG on', () => {
    const amt = (set: ControlValues) =>
      cablesToEngine(proton, [{ from: 'j.asr1', to: 'j.lfo2Trig' }], { ...proton.init, ...set })[0]
        .amt;
    expect(amt({})).toBe(0);
    expect(amt({ 'lfo1.oneshot': true })).toBe(0);
    expect(amt({ 'lfo2.oneshot': true })).toBe(1);
    expect(amt({ 'lfo2.retrig': true })).toBe(1);
  });

  it('ignores the LFOs’ SYNC, which has no clock to follow', () => {
    expect(run({ 'lfo1.sync': true, 'lfo2.sync': true })).toEqual(run());
  });
});

describe('PROTON utilities', () => {
  it('turns an attenuverter either way from its centre', () => {
    expect(run({ 'att.1': -5, 'att.2': 2.5 }).att).toEqual([-1, 0.5]);
    expect([-5, 0, 2.5].map((v) => readout('att.1', v))).toEqual(['−100%', 'centre', '+50%']);
  });

  it('sends the keyboard at a volt an octave, so ASSIGN into OSC 2 doubles its tracking', () => {
    const [cable] = cablesToEngine(proton, [{ from: 'j.assign', to: 'j.osc2In' }], proton.init);
    // the keyboard's own signal is 1 an octave
    expect(cable.amt).toBeCloseTo(12, 10);
  });

  it('holds each VCA open with its own BIAS', () => {
    expect(path({ 'vca1.bias': 5, 'vca2.bias': 10 }).bias).toEqual([0.5, 1]);
  });

  it('glides only between held notes', () => {
    expect(run({ 'porta.time': 10 }).glide).toEqual({ time: 10, legato: true });
    expect(run().glide.time).toBe(0);
  });

  it('tags the maker’s and the synth’s names as brand, and nothing else', () => {
    const marks = proton.decor.filter((d) => d.brand).map((d) => (d.t === 'logo' ? d.text : d.t));
    expect(marks).toEqual(['behringer', 'PROTON']);
  });
});

describe('what a PROTON cable is said to do', () => {
  it('describes an ASR by its times and what its buttons make it do', () => {
    const carries = (set: ControlValues) => explain([['j.asr1', 'j.vca1Cv']], set).carries;
    expect(carries({})).toContain('ASR 1 (rises in 510 ms, falls in 2.0 s, runs once)');
    expect(carries({ 'asr1.reverse': true })).toContain('rises in 2.0 s, falls in 510 ms');
    expect(carries({ 'asr1.loop': true })).toContain('repeats while the key is held');
    expect(carries({ 'asr1.bounce': true })).toContain('plays backwards and forwards');
    expect(carries({ 'asr1.loop': true, 'asr1.sustain': true })).toContain('holds while the key');
    expect(carries({ 'asr1.invert': true })).toContain('turned upside down');
  });

  it('says an attenuverter left of centre turns its signal upside down', () => {
    const x = explain([['j.att1', 'j.wfFolds']], { 'att.1': -2.5, 'wf.mode': 'full' });
    expect(x.carries).toContain('turned upside down, at 50% strength');
    expect(x.hear).toContain('goes down by as much as 50% of the knob');
  });

  it('reads LFO 2’s own rate, not LFO 1’s', () => {
    const x = explain([['j.lfo2Bi', 'j.vcf1Freq']], { 'vcf1.modDepth': 10, 'lfo2.rate': 0 });
    expect(x.carries).toContain('LFO 2 (sine, 0.01');
  });

  it('counts MOD DEPTH in how far a cable moves the cutoff', () => {
    const at = (depth: number) =>
      explain([['j.lfo2Bi', 'j.vcf1Freq']], { 'vcf1.modDepth': depth, 'vcf1.freq': 5 });
    expect(at(5).does).toContain('as much as 2.5 octaves');
    expect(at(10).does).toContain('as much as 5 octaves');
    expect(at(0).warnings.join(' ')).toContain('MOD DEPTH 1 is at 0');
  });

  it('calls one filter into the other a re-route, and VCA 2 into EXT IN a loop', () => {
    expect(explain([['j.vcf1', 'j.vcf2In']]).kind).toBe('Audio re-route');
    expect(explain([['j.vcf2', 'j.vcf1In']]).hear).not.toContain('feedback loop');
    expect(explain([['j.vca2', 'j.extIn']], { 'ext.level': 5 }).kind).toBe('Feedback loop');
  });

  it('names only the CV MIX inputs its knob lets through', () => {
    const pair: CablePair[] = [
      ['j.asr1', 'j.cvMix2'],
      ['j.cvMix', 'j.osc2In'],
    ];
    expect(explain(pair, { 'cv.mix': 5 }).carries).not.toContain('LFO 1');
    expect(explain(pair, { 'cv.mix': 0 }).carries).toContain('LFO 1');
  });

  it('fires an ASR and restarts LFO 2 by name', () => {
    expect(explain([['j.lfo2Bi', 'j.asr1In']]).hear).toContain('ASR 1 fires on every LFO cycle');
    expect(explain([['j.asr1', 'j.lfo2Trig']], { 'lfo2.oneshot': true }).hear).toContain(
      'LFO 2 restarts its cycle'
    );
  });
});

describe('PROTON inputs its switches and knobs reach', () => {
  // flt.mix runs from -5 (VCF 1 alone) to 5 (VCF 2 alone)
  const linked = {
    'vcf.link': 'mod',
    'vcf1.modDepth': 0,
    'vcf2.modDepth': 8,
    'vcf2.freq': 4,
    'flt.mix': 5,
  };

  it('passes a cable into VCA1 CV on whole, as the engine shuts it out itself with BIAS', () => {
    const cable = [{ from: 'j.adsr2', to: 'j.vca1Cv' }];
    const [c] = cablesToEngine(proton, cable, { ...proton.init, 'vca1.bias': 5 });
    expect(c.amt).toBe(1);
    const said = (bias: number) => explain([['j.lfoBi', 'j.vca1Cv']], { 'vca1.bias': bias });
    expect(said(5).warnings).toEqual([]);
    expect(said(10).warnings.join(' ')).toContain('BIAS is fully up');
  });

  it('calls the oscillator mix into the folder or EXT IN a way forward, and the folder into itself a loop', () => {
    expect(explain([['j.oscMix', 'j.wfIn']]).kind).toBe('Audio re-route');
    expect(explain([['j.oscMix', 'j.wfIn']]).hear).not.toContain('feedback');
    for (const from of ['j.oscMix', 'j.wf'])
      expect(explain([[from, 'j.extIn']], { 'ext.level': 5 }).hear).not.toContain('feedback');
    expect(explain([['j.wf', 'j.wfIn']]).kind).toBe('Feedback loop');
    expect(explain([['j.vcf1', 'j.extIn']], { 'ext.level': 5 }).kind).toBe('Feedback loop');
  });

  it('judges a cable into VCF 2 by VCF 2’s knobs', () => {
    const open = (one: number, two: number) =>
      explain([['j.asr1', 'j.vcf2Freq']], {
        'vcf1.freq': one,
        'vcf2.freq': two,
        'vcf2.modDepth': 8,
      }).warnings.join(' ');
    expect(open(10, 3)).not.toContain('almost fully open');
    expect(open(3, 10)).toContain('almost fully open');
    const res = (one: number, two: number) =>
      explain([['j.lfoBi', 'j.vcf2Res']], { 'vcf1.reso': one, 'vcf2.reso': two }).hear;
    expect(res(0, 8)).not.toContain('resonance knob is at 0');
    expect(res(8, 0)).toContain('resonance knob is at 0');
  });

  it('with LINK on, says how far a cable into VCF1 FREQ moves each filter', () => {
    const x = explain([['j.asr1', 'j.vcf1Freq']], linked);
    expect(x.does).toContain('VCF 1 by as much as 0 octaves and VCF 2 by as much as 4 octaves');
    expect(x.does).not.toContain('at zero');
    expect(x.warnings).toEqual([]);
    const inverse = explain([['j.asr1', 'j.vcf1Freq']], { ...linked, 'vcf.link': 'inverse' });
    expect(inverse.does).toContain('the opposite way');
  });

  it('with LINK on, draws a cable in VCF1 FREQ to VCF 2 in place of LFO 1', () => {
    const at = (set: ControlValues) =>
      routingState(proton, routing, {
        values: { ...proton.init, ...set },
        cables: [{ from: 'j.asr1', to: 'j.vcf1Freq' }],
        wheel: 0,
      });
    const on = at(linked);
    expect(on.edges.c029).toBe(false);
    expect(on.cables.map((c) => [c.toBlock, c.live])).toEqual([
      ['vcf1', false],
      ['vcf2', true],
    ]);
    expect(at({ ...linked, 'vcf.link': 'off' }).cables.map((c) => c.toBlock)).toEqual(['vcf1']);
  });

  it('draws WF IN dead, and the oscillators live, while the folder is bypassed', () => {
    const at = (mode: string) =>
      routingState(proton, routing, {
        values: { ...proton.init, 'wf.mode': mode, 'wf.folds': 5 },
        cables: [{ from: 'j.lfoBi', to: 'j.wfIn' }],
        wheel: 0,
      });
    expect([at('bypass').edges['c010-bypass'], at('bypass').cables[0].live]).toEqual([true, false]);
    expect([at('full').edges.c010, at('full').cables[0].live]).toEqual([false, true]);
  });

  it('passes nothing through a folder with FOLDS at zero, until a cable raises it', () => {
    const at = (cables: { from: string; to: string }[]) =>
      routingState(proton, routing, {
        values: { ...proton.init, 'wf.mode': 'full', 'wf.folds': 0 },
        cables,
      }).edges.c010;
    expect(at([])).toBe(false);
    expect(at([{ from: 'j.lfoBi', to: 'j.wfFolds' }])).toBe(true);
  });
});

describe('what the scope says of a PROTON', () => {
  const told = (id: string, set: ControlValues = {}, cables: CablePair[] = []) =>
    waveStory(
      proton,
      { ...proton.init, ...set },
      cables.map(([from, to]) => ({ from, to })),
      0
    ).stages.find((s) => s.id === id);

  it('names the oscillators, their subs, the folder and the noise', () => {
    expect(told('shape')?.text).toContain('One source is in the oscillator mix');
    expect(told('shape')?.text).toContain('a sawtooth');
    expect(told('shape', { 'osc1.submix': 0 })?.text).toContain('an octave below');
    expect(told('shape', { 'wf.mode': 'full', 'wf.folds': 5 })?.text).toContain('FOLDS at 50%');
    expect(told('shape', { 'wf.mode': 'half', 'wf.folds': 5 })?.text).toContain('half intensity');
    expect(told('shape', { 'wf.mode': 'am', 'wf.folds': 5 })?.text).toContain('on AM');
    expect(told('shape', { 'osc.mix': 0 })?.text).toContain('Two sources');
  });

  it('with the folder shut, tells noise alone, a ringing filter and silence apart', () => {
    const shut = { 'wf.mode': 'full', 'wf.folds': 0 };
    expect(told('shape', { ...shut, 'noise.level': 8 })?.text).toBe(
      'White noise is what you hear: it has no repeating shape, so it shows as fuzz on the line.'
    );
    expect(told('shape', { ...shut, 'vcf1.reso': 10 })?.text).toContain('VCF 1 ringing');
    expect(told('shape', { ...shut, 'noise.level': 3, 'vcf1.reso': 10 })?.text).toMatch(
      /^White noise sets off what you see: VCF 1 ringing/
    );
    expect(told('shape', shut)?.text).toContain('Turn FOLDS up');
    expect(told('shape', shut, [['j.osc2', 'j.vcf1In']])?.text).toContain(
      'feeds Oscillator 2 into VCF 1'
    );
  });

  it('reads the filters FLT MIX lets through, and marks the cutoff of the louder', () => {
    const two = { 'flt.mix': 5, 'vcf2.mode': 'hp', 'vcf2.freq': 4, 'vcf2.envDepth': 5 };
    expect(told('filter', two)?.text).toMatch(/^VCF 2 is high-pass/);
    expect(told('filter', two)?.text).not.toContain('VCF 1');
    expect(told('filter', two)?.text).toContain('ADSR 1 moves its cutoff by 4.0 octaves up');
    expect(told('filter', { 'flt.mix': 0 })?.text).toContain('50% of VCF 1 and 50% of VCF 2');
    expect(told('filter', { 'vcf1.reso': 5 })?.text).toContain('Its resonance is at 50%');
    expect(told('filter', { 'vcf1.reso': 10 })?.text).toContain('ring by itself');
    const story = waveStory(proton, { ...proton.init, ...two }, [], 0);
    expect(story.cutoff).toBe(path(two).vcf[1].cutoff);
  });

  it('says what opens VCA 1, and what leaves by OUT(IN)', () => {
    expect(told('amp')?.text).toContain('ADSR 2 opens VCA 1, which sets the height');
    expect(told('amp', { 'vca1.bias': 10 })?.text).toMatch(/^VCA 1 is held 100% open/);
    expect(told('amp', {}, [['j.asr1', 'j.vca1Cv']])?.text).toContain('ASR 1 opens and closes');
    expect(told('amp', {}, [['j.vca2', 'j.outIn']])?.text).toContain('VCA 2 to the output');
  });

  it('says what moves the voice, through the wiring inside as well as the cables', () => {
    expect(told('move', { 'vcf1.modDepth': 0 })?.text).toContain('Nothing is modulating');
    const both = {
      'flt.mix': 0,
      'vcf1.modDepth': 5,
      'vcf2.modDepth': 5,
      'lfo1.depth': 10,
      'lfo2.depth': 10,
    };
    expect(told('move', both)?.text).toContain('LFO 2 moves the cutoff of VCF 2');
    expect(told('move', { ...both, 'vcf.link': 'mod' })?.text).toContain(
      'LFO 1 moves the cutoff of VCF 1 and the cutoff of VCF 2'
    );
    const asr = told('move', { 'asr1.reverse': true, 'wf.mode': 'full' }, [
      ['j.asr1', 'j.wfFolds'],
    ]);
    expect(asr?.text).toContain('ASR 1 moves FOLDS');
    expect(asr?.text).toContain('ASR 1 is reversed');
    expect(asr?.on.map((e) => e.key)).toContain('asr1.a');
    expect(asr?.on.map((e) => e.key)).not.toContain('asr2.a');
  });

  /** Every control and cable listed as shaping the picture, in any part of the story. */
  const listed = (set: ControlValues = {}, cables: CablePair[] = []) =>
    waveStory(
      proton,
      { ...proton.init, ...set },
      cables.map(([from, to]) => ({ from, to })),
      0
    ).stages.flatMap((s) => [...s.on, ...s.zero].map((e) => e.key));

  it('hears the folder with FOLDS at zero once a cable raises it', () => {
    const text = told('shape', { 'wf.mode': 'full', 'wf.folds': 0 }, [
      ['j.adsr1', 'j.wfFolds'],
    ])?.text;
    expect(text).toContain('One source is in the oscillator mix');
    expect(text).toContain('a cable moving it from there');
  });

  it('lists only the filter FLT MIX lets through', () => {
    const two = listed({ 'flt.mix': 5 });
    expect(two).toContain('vcf2.freq');
    expect(two).not.toContain('vcf1.freq');
    expect(listed({ 'flt.mix': -5 })).not.toContain('vcf2.freq');
  });

  it('follows VCA 2 into OUT(IN) back to VCF 2', () => {
    const out: CablePair[] = [['j.vca2', 'j.outIn']];
    const set = { 'vca1.bias': 5, 'vca2.bias': 3, 'vcf2.freq': 4 };
    expect(told('filter', set, out)?.text).toMatch(/^VCF 2 is low-pass/);
    expect(told('amp', set, out)?.text).toContain('VCA 2 is held 30% open');
    expect(told('amp', set, out)?.text).not.toContain('VCA 1 is held');
    expect(listed(set, out)).toEqual(expect.arrayContaining(['vcf2.freq', 'vca2.bias']));
    expect(listed(set, out)).not.toContain('vcf1.freq');
    const story = waveStory(
      proton,
      { ...proton.init, ...set },
      out.map(([from, to]) => ({ from, to })),
      0
    );
    expect(story.cutoff).toBe(path(set).vcf[1].cutoff);
  });

  it('leaves out what a switch or a knob shuts off', () => {
    expect(told('move', {}, [['j.asr1', 'j.wfFolds']])?.text).toContain('Nothing is modulating');
    expect(listed({}, [['j.lfoBi', 'j.wfIn']])).not.toContain('j.lfoBi>j.wfIn');
    expect(listed({ 'wf.mode': 'full' }, [['j.lfoBi', 'j.wfIn']])).toContain('j.lfoBi>j.wfIn');
    expect(listed({ 'wf.mode': 'am', 'wf.folds': 5, 'wf.sym': 2 })).not.toContain('wf.sym');
    expect(listed({ 'wf.mode': 'full', 'wf.folds': 5, 'wf.sym': 2 })).toContain('wf.sym');
    expect(listed()).not.toContain('vca2.bias');
    const still = { 'lfo1.depth': 0, 'vcf1.modDepth': 5 };
    expect(told('move', still, [['j.lfoBi', 'j.vcf1Freq']])?.text).toContain('Nothing is');
  });

  it('counts out the oscillators when the folder is shut, but not one that a cable uses', () => {
    const surf = { 'wf.mode': 'am', 'wf.folds': 0, 'noise.level': 10 };
    expect(told('mix', surf)?.text).toMatch(/^Noise at 100%/);
    expect(told('width', { ...surf, 'osc1.shape': 'pulse' })).toBeUndefined();
    expect(listed(surf)).not.toContain('osc1.shape');
    expect(listed(surf, [['j.osc1', 'j.vcf1Freq']])).not.toContain('osc1.shape');
    expect(listed({ ...surf, 'vcf1.modDepth': 5 }, [['j.osc1', 'j.vcf1Freq']])).toContain(
      'osc1.shape'
    );
  });

  it('says an inverted ASR goes below zero', () => {
    const text = told('move', { 'asr1.invert': true, 'vcf1.modDepth': 6 }, [
      ['j.asr1', 'j.vcf1Freq'],
    ])?.text;
    expect(text).toContain('ASR 1 falls below zero over');
  });

  it('keeps the pitch and width of an oscillator heard by its own jack', () => {
    const own: CablePair[] = [['j.osc1', 'j.vcf1In']];
    const keys = listed({ 'osc1.shape': 'pulse', 'porta.time': 4 }, own);
    expect(keys).toEqual(expect.arrayContaining(['osc1.tune', 'osc1.width']));
    expect(told('shape', {}, own)?.text).not.toContain('oscillator mix');
  });

  it('counts nothing from an ATTEN at its centre, nor FOLDS raised by an inverted ASR', () => {
    const shut = { 'wf.mode': 'full', 'wf.folds': 0 };
    const att: CablePair[] = [['j.att1', 'j.wfFolds']];
    expect(told('shape', { ...shut, 'att.1': 0 }, att)?.text).toContain('Turn FOLDS up');
    expect(told('move', { ...shut, 'att.1': 0 }, att)?.text).toContain('Nothing is modulating');
    expect(told('shape', { ...shut, 'att.1': 3 }, att)?.text).toContain('a cable moving it');
    const asr: CablePair[] = [['j.asr1', 'j.wfFolds']];
    expect(told('shape', { ...shut, 'asr1.invert': true }, asr)?.text).toContain('Turn FOLDS up');
    expect(told('shape', shut, asr)?.text).toContain('a cable moving it');
  });

  it('calls only the last VCA a drone, and says when one is shut', () => {
    const loop: CablePair[] = [['j.vca2', 'j.extIn']];
    const amp = told('amp', { 'ext.level': 5, 'vca2.bias': 3 }, loop)?.text;
    expect(amp).toContain('VCA 2 is held 30% open by its BIAS');
    expect(amp).toContain('VCA 2, which sets how much goes on from there');
    expect(amp).not.toContain('drone');
    const chain: CablePair[] = [['j.vca2', 'j.vca1In']];
    expect(told('amp', { 'vca1.bias': 5 }, chain)?.text).not.toContain('drone');
    expect(told('amp', { 'vca1.bias': 5, 'vca2.bias': 5 }, chain)?.text).toContain('drone');
    const dead: CablePair[] = [['j.lfoBi', 'j.vca1Cv']];
    expect(told('amp', { 'lfo1.depth': 0 }, dead)?.text).toContain('Nothing is opening VCA 1');
    expect(told('shape', { 'lfo1.depth': 0 }, dead)?.text).toContain('reaching the output');
    expect(listed({ 'lfo1.depth': 0 }, dead)).toContain('vca1.bias');
  });

  it('with LINK on, tells a cable by the filter FLT MIX lets through', () => {
    const at = (mix: number) =>
      explain([['j.adsr1', 'j.vcf1Freq']], {
        'vcf.link': 'inverse',
        'vcf1.modDepth': 2,
        'vcf2.modDepth': 8,
        'vcf1.freq': 4,
        'flt.mix': mix,
      }).hear;
    expect(at(-5)).toContain('1 octave');
    expect(at(-5)).not.toContain('4 octaves');
    expect(at(5)).toContain('4 octaves');
  });
});
