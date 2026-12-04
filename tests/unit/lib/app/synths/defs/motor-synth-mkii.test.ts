/**
 * Gamechanger Audio MOTOR Synth MKII definition tests: the panel → engine mapping at init, and for each switch and menu
 * setting: the motors (WAVE, SCALE, ACCEL / BRAKE and their mode, detune), CROSS MOD, the three voices and their
 * filters and envelopes, the LINK buttons, the DCO's waves and routing, the modulators, POLY / UNISON and the
 * arpeggiator; and the panel: the motor discs, the display's pages and ALT, and the maker's marks.
 *
 * The MOTOR Synth has no prototype version (`scripts/native-synths.ts`), so these tests pin each mapping with values
 * worked by hand from the definition's ranges, so a slip shows up with a name rather than as a changed golden.
 *
 * @see lib/app/synths/defs/motor-synth-mkii.ts
 */
import { describe, expect, it } from 'vitest';

import type {
  ControlValues,
  EngineParams,
  EngineRoute,
  KnobControl,
  MotorDecor,
  ShowCondition,
  TextDecor,
  WaveDecor,
} from '@/lib/app/synths/contract';
import motor, { attackTime, fallTime, rampTime } from '@/lib/app/synths/defs/motor-synth-mkii';

const run = (set: ControlValues = {}): EngineParams =>
  motor.toEngine({ ...motor.init, ...set }, { wheel: 0, patched: {} });
/** `expMap` worked out: min × (max / min)^t. */
const exp = (t: number, min: number, max: number) => min * Math.pow(max / min, t);
const routes = (r: EngineRoute[] | undefined, src: string) =>
  (r || []).filter((x) => x.src === src);

describe('MOTOR Synth toEngine at the init patch', () => {
  const p = run();

  it('plays Voice 1’s motors on the optical saw at 8′, with nothing ramping', () => {
    expect(p.osc).toHaveLength(1);
    expect(p.osc[0]).toEqual({
      level: 1,
      semi: 0,
      motor: {
        wave: 'saw',
        mode: 'target',
        from: 0,
        to: 0,
        accel: 0,
        brake: 0,
        curve: 0,
        noise: 0.08,
      },
    });
    expect(p.vca).toEqual({ envSrc: 'env2', bias: 0, gain: 0.8 * 0.55 });
  });

  it('plays three voices on every note, four notes, with Voice 2 and the DCO silent', () => {
    expect(p.poly).toEqual({ voices: 4, stack: 1, mono: false });
    expect(p.layer!.osc[0].motor!.wave).toBe('saw');
    expect(p.layer!.vca.gain).toBe(0);
    expect(p.layer2!.osc[0]).toMatchObject({ level: 1, mix: { saw: 1 }, semi: 0 });
    expect(p.layer2!.vca.gain).toBe(0);
  });

  it('opens each filter, a ladder low-pass with nothing moving it, and drive at rest', () => {
    for (const f of [p.filter, p.layer!.filter, p.layer2!.filter])
      expect(f).toEqual({
        type: 'ladder',
        mode: 'lp',
        cutoff: 21096,
        res: 0,
        envAmt: 0,
        envSrc: 'env1',
        kbd: 0,
        drive: 0.8,
      });
  });

  it('gives each voice a plain amp envelope and a filter envelope at rest', () => {
    expect(p.env2).toEqual({ a: 0.001, d: fallTime(50), s: 1, r: fallTime(15) });
    expect(p.env1).toEqual({ a: 0.001, d: fallTime(40), s: 0, r: fallTime(20) });
    expect(fallTime(50)).toBeCloseTo(exp(0.5, 0.005, 20), 9);
  });

  it('modulates nothing, runs no drift and no arpeggio, at master volume 7', () => {
    expect(p.routes).toEqual([]);
    expect(p.drift).toBeUndefined();
    expect(p.arp).toMatchObject({ on: false, bpm: 120, hold: false });
    expect(p.volume).toBeCloseTo(0.63, 9);
  });
});

describe('the motors', () => {
  it('reads the track WAVE chooses, and plays SCALE’s octave with the detunes', () => {
    const waves = { opt_sine: 'sine', opt_saw: 'saw', opt_sq: 'sq', m: 'm' } as const;
    for (const [w, want] of Object.entries(waves))
      expect(run({ 'v1.wave': w }).osc[0].motor!.wave).toBe(want);
    const semis = { "32'": -24, "16'": -12, "8'": 0, "4'": 12, "2'": 24 };
    for (const [s, want] of Object.entries(semis))
      expect(run({ 'v2.scale': s }).layer!.osc[0].semi).toBe(want);
    const p = run({ 'v1.detune': 150, 'pitch.all': -50, 'dco.detune': 1200 });
    expect(p.osc[0].semi).toBe(1);
    expect(p.layer!.osc[0].semi).toBe(-0.5);
    expect(p.layer2!.osc[0].semi).toBe(11.5);
  });

  it('turns FROM, TO, ACCEL, BRAKE, the mode and the curve into the motor’s', () => {
    const m = run({
      'v1.from': -12,
      'v1.to': 7,
      'v1.accel': 50,
      'v1.brake': 100,
      'v1.accel_mode': 'glide',
      'v1.accel_curve': -1.5,
    }).osc[0].motor!;
    expect(m).toMatchObject({ from: -12, to: 7, mode: 'glide', curve: -1.5 });
    expect(m.accel).toBeCloseTo(exp(0.5, 0.01, 10), 9);
    expect(m.brake).toBeCloseTo(10, 9);
    expect(rampTime(0)).toBe(0);
  });

  it('gives Voice 2 Voice 1’s ACCEL settings with ACCEL LINK, and its own without', () => {
    const set = { 'v1.accel': 40, 'v1.from': 5, 'v2.accel': 0 };
    expect(run(set).layer!.osc[0].motor!.accel).toBe(0);
    expect(run({ ...set, 'link.accel': true }).layer!.osc[0].motor).toMatchObject({
      accel: rampTime(40),
      from: 5,
    });
  });

  it('lets the motors drift with DRIFT | DETUNE, and spreads them in unison', () => {
    const p = run({ 'osc.detune': 100 });
    expect(p.drift).toEqual({ depth: 0.35, rate: 0.7 });
    expect(p.layer!.drift).toEqual({ depth: 0.35, rate: 0.7 });
    expect(p.layer2!.drift).toBeUndefined();
    expect(run({ 'kbd.poly': 'unison', 'osc.detune': 100 }).poly).toEqual({
      voices: 4,
      stack: 4,
      mono: true,
      detune: 0.25,
    });
  });
});

describe('CROSS MOD', () => {
  it('adds a silent copy of Voice 2’s motor to Voice 1, only once it is up', () => {
    expect(run({ 'xmod.depth': 0 }).osc).toHaveLength(1);
    const p = run({ 'xmod.depth': 50, 'v2.scale': "4'", 'v2.wave': 'm' });
    expect(p.osc[1]).toMatchObject({ level: 0, semi: 12, motor: { wave: 'm' } });
  });

  it('frequency-modulates Voice 1 on FM, and ring-modulates it on RING', () => {
    const fm = run({ 'xmod.depth': 50 }).osc[0];
    expect(fm.fmLin).toEqual({ from: 1, depth: 0.4 });
    expect(fm.motor!.ring).toBeUndefined();
    const ring = run({ 'xmod.depth': 50, 'xmod.mode': 'ring' }).osc[0];
    expect(ring.fmLin).toBeUndefined();
    expect(ring.motor!.ring).toEqual({ from: 1, depth: 0.5 });
  });

  it('keeps the copy to the Voice 2 that is heard: V2 PITCH moves it, V1 PITCH does not', () => {
    const p = run({
      'xmod.depth': 50,
      'mod1.dest_a': 'v1_pitch',
      'mod1.depth_a': 50,
      'mod2.dest_a': 'v2_pitch',
      'mod2.depth_a': 50,
      'mod3.dest_a': 'pitch',
      'mod3.depth_a': 50,
    });
    // Voice 1's own motor is its first oscillator, the copy its second
    expect(routes(p.routes, 'lfo')).toEqual([{ src: 'lfo', dst: 'pitch1', amt: 6 }]);
    expect(routes(p.routes, 'lfo2')).toEqual([{ src: 'lfo2', dst: 'pitch2', amt: 6 }]);
    expect(routes(p.routes, 'lfo3')).toEqual([{ src: 'lfo3', dst: 'pitchAll', amt: 6 }]);
    expect(routes(p.layer!.routes, 'lfo2')).toEqual([{ src: 'lfo2', dst: 'pitchAll', amt: 6 }]);
    // with no copy, V1 PITCH moves the whole of Voice 1, and V2 PITCH none of it
    const q = run({
      'mod1.dest_a': 'v1_pitch',
      'mod1.depth_a': 50,
      'mod2.dest_a': 'v2_pitch',
      'mod2.depth_a': 50,
    });
    expect(routes(q.routes, 'lfo')).toEqual([{ src: 'lfo', dst: 'pitchAll', amt: 6 }]);
    expect(routes(q.routes, 'lfo2')).toEqual([]);
  });
});

describe('the filters and envelopes', () => {
  it('maps each filter’s TYPE, cutoff, resonance, drive and envelope amount', () => {
    const p = run({
      'v2.vcf_type': 'BP12',
      'v2.cutoff': 800,
      'v2.resonance': 87,
      'v2.drive': 50,
      'v2.env_amt': -50,
    });
    expect(p.layer!.filter).toMatchObject({
      type: 'svf',
      mode: 'bp',
      cutoff: 800,
      res: 1,
      drive: 2.8,
      envAmt: -3.5,
    });
    expect(run({ 'dco.vcf_type': 'HP12' }).layer2!.filter).toMatchObject({
      type: 'svf',
      mode: 'hp',
    });
    // the all-pass changes only phase: one voice heard alone is let through
    expect(
      run({ 'v1.vcf_type': 'AP24', 'v1.cutoff': 300, 'v1.resonance': 90 }).filter
    ).toMatchObject({
      cutoff: 21096,
      res: 0,
      envAmt: 0,
    });
  });

  it('tracks the keys only with KEY TRACK on, by KEY AMT', () => {
    expect(run({ 'v1.keytrack_amt': 80 }).filter.kbd).toBe(0);
    expect(run({ 'v1.keytrack': 'on', 'v1.keytrack_amt': 80 }).filter.kbd).toBe(0.8);
  });

  it('shapes the amp envelope by its mode and curve', () => {
    const set = { 'v1.amp_attack': 20, 'v1.amp_decay': 40, 'v1.amp_release': 60 };
    expect(run({ ...set, 'v1.amp_mode': 'AD' }).env2).toEqual({
      a: attackTime(20),
      d: fallTime(40),
      s: 0,
      r: fallTime(40),
    });
    expect(run({ ...set, 'v1.amp_mode': 'AD_LOOP' }).env2.loop).toBe(true);
    expect(run({ ...set, 'v1.amp_mode': 'AR' }).env2).toMatchObject({
      d: 0.001,
      s: 1,
      r: fallTime(60),
    });
    expect(run({ ...set, 'v1.amp_mode': 'ADS' }).env2.r).toBe(0.005);
    expect(run({ 'v1.amp_curve': 1 }).env2.curve).toEqual({ a: 0.9, d: 0.9, r: 0.9 });
    expect(run({ 'v1.fenv_curve': -1 }).env1.curve!.a).toBeCloseTo(0.1, 9);
  });

  it('makes Voice 2 and the DCO follow Voice 1 with ENV LINK and FILTER LINK', () => {
    const set = { 'v1.amp_attack': 70, 'v1.cutoff': 500, 'v1.fenv_decay': 80 };
    const apart = run(set);
    expect(apart.layer!.env2.a).toBe(0.001);
    expect(apart.layer2!.filter.cutoff).toBe(21096);
    const linked = run({ ...set, 'link.env': true, 'link.filter': 'on' });
    expect(linked.layer!.env2.a).toBe(attackTime(70));
    expect(linked.layer2!.env2.a).toBe(attackTime(70));
    expect(linked.layer!.filter.cutoff).toBe(500);
    expect(linked.layer2!.filter.cutoff).toBe(500);
    expect(linked.layer2!.env1.d).toBe(fallTime(80));
  });

  it('sends the DCO through Voice 1’s or Voice 2’s filter settings at ROUTE', () => {
    expect(run({ 'dco.route': 'v2_filter', 'v2.cutoff': 640 }).layer2!.filter.cutoff).toBe(640);
    expect(run({ 'dco.route': 'v1_filter', 'v1.cutoff': 320 }).layer2!.filter.cutoff).toBe(320);
  });
});

describe('the DCO', () => {
  it('plays the wave chosen, with the pulse width and fold', () => {
    const want: Record<string, object> = {
      sine: { sine: 1 },
      tri: { tri: 1 },
      saw: { saw: 1 },
      pulse: { pulse: 1 },
      fold: { tfold: 1 },
    };
    for (const [w, mix] of Object.entries(want))
      expect(run({ 'dco.waveshape': w }).layer2!.osc[0].mix).toEqual(mix);
    expect(run({ 'dco.pw': 0 }).layer2!.osc[0].pw).toBeCloseTo(0.03, 9);
    const folded = run({ 'dco.fold': 50 }).layer2!.osc[0];
    expect(folded).toMatchObject({ mix: { sfold: 1 }, fold: 0.5 });
  });

  it('plays noise on NOISE, with its oscillator silent', () => {
    const d = run({ 'dco.waveshape': 'noise' }).layer2!;
    expect(d.osc[0].level).toBe(0);
    expect(d.noise.level).toBe(0.8);
  });

  it('sets its level with DCO VOLUME', () => {
    expect(run({ 'dco.vol': 100 }).layer2!.vca.gain).toBe(0.55);
  });
});

describe('the modulators', () => {
  it('are shared by every note, and restart on each with RESET', () => {
    const p = run({ 'mod2.rate': 3, 'mod2.shape': 'saw_down' });
    expect(p.lfo).toMatchObject({ rate: 2, mix: { tri: 1 }, keySync: false, common: true });
    expect(p.lfo2).toMatchObject({ rate: 3, mix: { rsaw: 1 } });
    expect(run({ 'mod3.phase_reset': 'on' }).lfo3).toMatchObject({ keySync: true, common: false });
    expect(run({ 'mod1.shape': 'step' }).lfo.mix).toEqual({ sh: 1 });
  });

  it('reach only the voices their destinations name, at their depth', () => {
    // Modulator 1's A defaults to V1 AMP, Modulator 2's to ALL CUTOFF
    const p = run({ 'mod1.depth_a': 50, 'mod2.depth_a': -40 });
    expect(routes(p.routes, 'lfo')).toEqual([{ src: 'lfo', dst: 'amp', amt: 0.5, by: 'env2' }]);
    expect(routes(p.layer!.routes, 'lfo')).toEqual([]);
    for (const r of [p.routes, p.layer!.routes, p.layer2!.routes])
      expect(routes(r, 'lfo2')).toEqual([{ src: 'lfo2', dst: 'cutoff', amt: -2 }]);
    const q = run({
      'mod3.dest_b': 'dco_pw',
      'mod3.depth_b': 100,
      'mod1.dest_a': 'pitch',
      'mod1.depth_a': 25,
    });
    expect(routes(q.layer2!.routes, 'lfo3')).toEqual([{ src: 'lfo3', dst: 'pw1', amt: 0.45 }]);
    expect(routes(q.layer!.routes, 'lfo')).toEqual([{ src: 'lfo', dst: 'pitchAll', amt: 3 }]);
  });

  it('reach the DCO’s cutoff through the filter ROUTE sends it to', () => {
    const own = run({ 'mod1.dest_a': 'dco_cutoff', 'mod1.depth_a': 50 });
    expect(routes(own.layer2!.routes, 'lfo')).toEqual([{ src: 'lfo', dst: 'cutoff', amt: 2.5 }]);
    const v1Cut = { 'mod1.dest_a': 'v1_cutoff', 'mod1.depth_a': 50 };
    expect(routes(run(v1Cut).layer2!.routes, 'lfo')).toEqual([]);
    const via = { 'dco.route': 'v1_filter', ...v1Cut };
    expect(routes(run(via).layer2!.routes, 'lfo')).toEqual([
      { src: 'lfo', dst: 'cutoff', amt: 2.5 },
    ]);
    const bypassed = run({
      'dco.route': 'v2_filter',
      'mod1.dest_a': 'dco_cutoff',
      'mod1.depth_a': 50,
    });
    expect(routes(bypassed.layer2!.routes, 'lfo')).toEqual([]);
    // FILTER LINK: Voice 2 and the DCO play Voice 1's filter, and hear its cutoff modulation, not their own
    const linked = run({ 'link.filter': 'on', ...v1Cut });
    expect(routes(linked.layer!.routes, 'lfo')).toEqual([{ src: 'lfo', dst: 'cutoff', amt: 2.5 }]);
    expect(routes(linked.layer2!.routes, 'lfo')).toEqual([{ src: 'lfo', dst: 'cutoff', amt: 2.5 }]);
    const own2 = run({ 'link.filter': 'on', 'mod1.dest_a': 'v2_cutoff', 'mod1.depth_a': 50 });
    expect(routes(own2.layer!.routes, 'lfo')).toEqual([]);
  });

  it('send nothing at the centre or with no destination', () => {
    expect(run({ 'mod1.dest_a': 'none', 'mod1.depth_a': 80 }).routes).toEqual([]);
  });
});

describe('the arpeggiator', () => {
  it('plays at MASTER TEMPO with ARP, and holds with LATCH', () => {
    expect(run({ 'arp.on': true, 'arp.latch': true, 'seq.tempo': 90 }).arp).toEqual({
      on: true,
      bpm: 90,
      gate: 0.5,
      mode: 'up',
      octaves: 1,
      hold: true,
    });
  });
});

describe('the panel', () => {
  const motors = motor.decor.filter((d): d is MotorDecor => d.t === 'motor');
  const control = (id: string) => motor.controls.find((c) => c.id === id)!;
  const shows = (id: string): ShowCondition[] => {
    const s = control(id).show;
    return s ? (Array.isArray(s) ? s : [s]) : [];
  };

  it('draws the eight motor discs, Voice 1’s on top, each turning with its own motor', () => {
    expect(motors.map((d) => d.motor)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(motors.slice(0, 4).every((d) => d.y < motors[4].y)).toBe(true);
  });

  it('shows TO and BRAKE in place of FROM and ACCEL with ALT', () => {
    expect(shows('v1.from')).toEqual([{ id: 'ui.alt', eq: false }]);
    expect(shows('v2.brake')).toEqual([{ id: 'ui.alt', eq: true }]);
    expect(control('ui.alt').ui).toBe(true);
  });

  it('puts each envelope on the four encoders on its page, and the detunes everywhere else', () => {
    expect(shows('dco.fenv_sustain')).toEqual([{ id: 'ui.page', eq: 'dcofenv' }]);
    const detune = shows('v1.detune')[0] as { in: string[] };
    expect(detune.in).toContain('voices');
    expect(detune.in).not.toContain('v1amp');
  });

  it('shows the filter knobs of the filter chosen', () => {
    expect(shows('v2.cutoff')).toEqual([{ id: 'filter.sel', eq: 'v2' }]);
    expect(control('filter.sel').ui).toBe(true);
  });

  /** The printed glyphs round a knob, in the order the pointer meets them, and the option at each. */
  const glyphsRound = (id: string) => {
    const k = control(id) as KnobControl & { options: { v: string; a: number }[] };
    const near = motor.decor
      .filter((d): d is WaveDecor => d.t === 'wave')
      .filter((d) => Math.hypot(d.x - k.x, d.y - k.y) < k.r * 2.2)
      .map((d) => ({ shape: d.shape, a: (Math.atan2(d.x - k.x, k.y - d.y) * 180) / Math.PI }));
    return { k, near };
  };

  it('points MOD SHAPE at its printed glyph for each wave, in the hardware’s order', () => {
    const { k, near } = glyphsRound('mod1.shape');
    const glyph = { step: 'noise', tri: 'tri', sq: 'sq', saw_up: 'saw', saw_down: 'rsaw' } as const;
    for (const o of k.options) {
      const at = near.find((g) => Math.abs(g.a - o.a) < 5);
      expect(at?.shape, o.v).toBe(glyph[o.v as keyof typeof glyph]);
    }
  });

  it('points WAVE at its printed glyph for each reading, down the knob’s left side', () => {
    const { k, near } = glyphsRound('v1.wave');
    const glyph: Record<string, string> = { opt_sine: 'sine', opt_saw: 'saw', opt_sq: 'sq' };
    for (const o of k.options.filter((x) => x.v in glyph)) {
      const at = near.find((g) => Math.abs(g.a - o.a) < 8);
      expect(at?.shape, o.v).toBe(glyph[o.v]);
    }
    // M is the circled letter below the square, the last stop
    expect(k.options.map((o) => o.v).at(-1)).toBe('m');
    expect(k.options.at(-1)!.a).toBeLessThan(-120);
  });

  it('tags the maker’s marks, and nothing else', () => {
    const brand = motor.decor.filter((d) => d.brand);
    expect(brand.length).toBeGreaterThanOrEqual(4);
    const words = brand.filter((d): d is TextDecor => d.t === 'text').map((d) => d.text);
    expect(words).toContain('MOTOR SYNTH MKII');
    expect(words.some((w) => w.startsWith('G A M E C H A N G E R'))).toBe(true);
  });
});
