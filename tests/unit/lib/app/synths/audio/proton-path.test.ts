/**
 * The Behringer PROTON's wavefolder, filters, VCAs and ASRs (t-436): EngineParams `proton`, run after the fixed voice's
 * oscillators, and the LFO and SHAPE inputs that came with it.
 *
 * Each test is written to fail with its feature taken out: a BOUNCE that only loops never falls over the attack's time,
 * a LINK that does nothing leaves VCF 2 on its own source, and so on.
 *
 * @see lib/app/synths/audio/proton-core.ts
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { EngineParams, ProtonAsr, ProtonParams, ProtonVcf } from '@/lib/app/synths/contract';
import {
  createProton,
  PROTON_DESTS,
  PROTON_SIGNALS,
  triFoldInt,
} from '@/lib/app/synths/audio/proton-core';
import { triFold } from '@/lib/app/synths/audio/labyrinth-core';
import {
  allFinite,
  monoParams,
  render,
  rms,
  seeded,
  type Timed,
} from '@/tests/unit/lib/app/synths/audio/render';

const SR = 48000;
const MS = SR / 1000;

const vcf = (over: Partial<ProtonVcf> = {}): ProtonVcf => ({
  mode: 'lp',
  cutoff: 15000,
  res: 0,
  mod: 0,
  env: 0,
  soft: false,
  key: false,
  ...over,
});
const asr = (over: Partial<ProtonAsr> = {}): ProtonAsr => ({
  a: 0.01,
  r: 0.04,
  loop: false,
  bounce: false,
  sustain: false,
  invert: false,
  reverse: false,
  retrig: false,
  ...over,
});
/** The folder bypassed, both filters open, VCF 1 alone into VCA 1, both VCAs shut but for their control. */
const proton = (over: Partial<ProtonParams> = {}): ProtonParams => ({
  fold: { mode: 'bypass', folds: 0.5, sym: 0 },
  vcf: [vcf(), vcf()],
  link: 0,
  mix: 0,
  noise: 0,
  ext: 0,
  bias: [0, 0],
  asr: [asr(), asr()],
  cvMix: 0,
  ...over,
});

/** The voice's own signals and destinations the core reads or writes, beside its own. */
const HOST_SIGNALS = ['oscMix', 'noise', 'env1', 'vcf1', 'vcf2', 'vca', 'out'];
const HOST_DESTS = ['res', 'extIn', 'amp', 'vcaIn', 'delayIn'];
/** The panel's own wiring: what each audio input hears with nothing in its jack. */
const NORMALS: Record<string, string> = {
  ptnWfIn: 'oscMix',
  ptnVcf1In: 'ptnWf',
  ptnVcf2In: 'ptnWf',
  vcaIn: 'ptnMix',
  ptnVca2In: 'vcf2',
  delayIn: 'vca',
};

/** The core on its own, with its signals readable and its inputs settable. */
function rig(p: ProtonParams) {
  const sig = [...PROTON_SIGNALS, ...HOST_SIGNALS],
    dst = [...PROTON_DESTS, ...HOST_DESTS];
  const SI = Object.fromEntries(sig.map((n, i) => [n, i]));
  const DI = Object.fromEntries(dst.map((n, i) => [n, i]));
  const S = new Float64Array(sig.length);
  const dv = new Float64Array(dst.length);
  const cab = new Uint8Array(dst.length);
  const from = dst.map((n) => (NORMALS[n] ? SI[NORMALS[n]] : -1));
  const core = createProton(
    SR,
    S,
    SI,
    DI,
    (d) => (from[d] >= 0 && !cab[d] ? S[from[d]] : dv[d]),
    cab
  );
  core.set(p);
  const input = (name: string, v: number, cabled = false) => {
    dv[DI[name]] = v;
    cab[DI[name]] = cabled ? 1 : 0;
  };
  // a VCA with nothing at its control is shut: open both unless a test says otherwise
  input('amp', 1);
  input('ptnVca2Cv', 1);
  /** Run `n` samples of `osc` (a function of the sample) through it, recording the named signals. */
  const run = (
    n: number,
    names: string[],
    o: { osc?: (i: number) => number; oct?: number; struck?: boolean } = {}
  ) => {
    const rec = Object.fromEntries(names.map((nm) => [nm, new Float32Array(n)]));
    for (let i = 0; i < n; i++) {
      core.control(!!o.struck && i === 0);
      S[SI.oscMix] = o.osc ? o.osc(i) : 0;
      core.voice(o.oct ?? 0);
      for (const nm of names) rec[nm][i] = S[SI[nm]];
    }
    return rec;
  };
  const host = (name: string, v: number) => (S[SI[name]] = v);
  return { core, run, input, host };
}

const sine =
  (hz: number, amp = 1) =>
  (i: number) =>
    amp * Math.sin((2 * Math.PI * hz * i) / SR);
/** The level of `hz` in the second half of `x`. */
function tone(x: Float32Array, hz: number): number {
  const from = x.length >> 1;
  let c = 0,
    s = 0;
  for (let i = from; i < x.length; i++) {
    const w = (2 * Math.PI * hz * i) / SR;
    c += x[i] * Math.cos(w);
    s += x[i] * Math.sin(w);
  }
  return (2 * Math.hypot(c, s)) / (x.length - from);
}
const peakAt = (x: Float32Array): number => x.reduce((m, v, i) => (v > x[m] ? i : m), 0);
/** Where `x` reaches its top (a rise that ends) each time. */
const tops = (x: Float32Array): number[] => {
  const at: number[] = [];
  for (let i = 1; i < x.length; i++) if (x[i] === 1 && x[i - 1] < 1) at.push(i);
  return at;
};
/** Where `x` comes back to zero each time. */
const zeros = (x: Float32Array): number[] => {
  const at: number[] = [];
  for (let i = 1; i < x.length; i++) if (x[i] === 0 && x[i - 1] !== 0) at.push(i);
  return at;
};

beforeEach(() => {
  vi.spyOn(Math, 'random').mockImplementation(seeded(20240919));
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('proton core: the wavefolder', () => {
  const wf = (fold: ProtonParams['fold'], n = 9600) =>
    rig(proton({ fold })).run(n, ['ptnWf'], { osc: sine(200) }).ptnWf;

  it('the fold’s integral is its own: its slope is the fold everywhere', () => {
    for (let u = -9; u < 9; u += 0.173) {
      const h = 1e-5;
      expect((triFoldInt(u + h) - triFoldInt(u - h)) / (2 * h)).toBeCloseTo(triFold(u), 3);
    }
  });

  it('BP passes the oscillators as they are, whatever FOLDS is and whatever is in WF IN', () => {
    const r = rig(proton({ fold: { mode: 'bypass', folds: 0, sym: 1 } }));
    r.input('ptnWfIn', 0.77, true);
    const x = r.run(480, ['ptnWf'], { osc: sine(200) }).ptnWf;
    expect(x[60]).toBeCloseTo(sine(200)(60), 5);
  });

  it('FOLDS at zero silences every other mode, wherever SYM is', () => {
    for (const mode of ['am', 'half', 'full'] as const)
      expect(rms(wf({ mode, folds: 0, sym: 0.8 }), 4800)).toBeLessThan(1e-4);
  });

  it('a floor keeps a voltage from taking the folder below it', () => {
    const at = (floor?: number) => {
      const r = rig(proton({ fold: { mode: 'full', folds: 1 / 7, floor, sym: 0 } }));
      r.input('ptnFolds', -1);
      return rms(r.run(9600, ['ptnWf'], { osc: sine(200) }).ptnWf, 4800);
    };
    expect(at()).toBeLessThan(1e-4);
    // at a seventh of FOLDS' travel a full sine just reaches the rails, so it passes as it is
    expect(at(1 / 7)).toBeCloseTo(Math.SQRT1_2, 2);
  });

  it('AM scales the wave and adds nothing to it', () => {
    const x = wf({ mode: 'am', folds: 0.5, sym: 0.9 });
    expect(tone(x, 200)).toBeCloseTo(0.5, 2);
    expect(tone(x, 600)).toBeLessThan(0.001);
    expect(tone(x, 400)).toBeLessThan(0.001);
  });

  it('folds: harmonics the wave never had, fewer of them at half intensity', () => {
    const high = (x: Float32Array) => tone(x, 1400) + tone(x, 1800) + tone(x, 2200);
    const full = high(wf({ mode: 'full', folds: 1, sym: 0 })),
      half = high(wf({ mode: 'half', folds: 1, sym: 0 }));
    expect(full).toBeGreaterThan(0.1);
    expect(half).toBeLessThan(full * 0.7);
  });

  it('SYM folds the top differently from the bottom: even harmonics, with no offset left behind', () => {
    const flat = wf({ mode: 'full', folds: 0.4, sym: 0 }, 19200),
      bent = wf({ mode: 'full', folds: 0.4, sym: 0.5 }, 19200);
    expect(tone(flat, 400)).toBeLessThan(0.005);
    expect(tone(bent, 400)).toBeGreaterThan(0.05);
    const tail = bent.subarray(9600);
    expect(Math.abs(tail.reduce((a, b) => a + b, 0) / tail.length)).toBeLessThan(0.01);
  });

  it('WF IN takes the oscillators’ place, and WF FOLDS and WF SYM add to their knobs', () => {
    const r = rig(proton({ fold: { mode: 'am', folds: 0.25, sym: 0 } }));
    r.input('ptnWfIn', 0.8, true);
    expect(r.run(10, ['ptnWf'], { osc: sine(200) }).ptnWf[9]).toBeCloseTo(0.2, 5);
    r.input('ptnFolds', 0.5);
    expect(r.run(10, ['ptnWf']).ptnWf[9]).toBeCloseTo(0.6, 5);
    const s = rig(proton({ fold: { mode: 'full', folds: 0.4, sym: 0 } }));
    s.input('ptnSym', 0.5);
    expect(tone(s.run(9600, ['ptnWf'], { osc: sine(200) }).ptnWf, 400)).toBeGreaterThan(0.05);
  });
});

describe('proton core: the filters', () => {
  it('each has a mode and a cutoff of its own', () => {
    const r = rig(
      proton({ vcf: [vcf({ mode: 'lp', cutoff: 500 }), vcf({ mode: 'hp', cutoff: 2000 })] })
    );
    const x = r.run(9600, ['vcf1', 'vcf2'], { osc: (i) => sine(100, 0.3)(i) + sine(8000, 0.3)(i) });
    expect(tone(x.vcf1, 100)).toBeGreaterThan(20 * tone(x.vcf1, 8000));
    expect(tone(x.vcf2, 8000)).toBeGreaterThan(20 * tone(x.vcf2, 100));
  });

  it('band-pass takes both sides away', () => {
    const r = rig(proton({ vcf: [vcf({ mode: 'bp', cutoff: 1000, res: 0.5 }), vcf()] }));
    const x = r.run(9600, ['vcf1'], {
      osc: (i) => sine(100, 0.2)(i) + sine(1000, 0.2)(i) + sine(10000, 0.2)(i),
    }).vcf1;
    expect(tone(x, 1000)).toBeGreaterThan(4 * tone(x, 100));
    expect(tone(x, 1000)).toBeGreaterThan(4 * tone(x, 10000));
  });

  it('self-oscillates at full RESO, and not with SOFT', () => {
    const ring = (soft: boolean) =>
      rms(
        rig(proton({ vcf: [vcf({ cutoff: 800, res: 1, soft }), vcf()] })).run(96000, ['vcf1']).vcf1,
        72000
      );
    expect(ring(false)).toBeGreaterThan(0.1);
    expect(ring(true)).toBeLessThan(0.001);
  });

  it('SOFT softens what VCF RES asks for as well as the knob', () => {
    const ring = (soft: boolean) => {
      const r = rig(proton({ vcf: [vcf({ cutoff: 800, soft }), vcf()] }));
      r.input('res', 1);
      return rms(r.run(96000, ['vcf1']).vcf1, 72000);
    };
    expect(ring(false)).toBeGreaterThan(0.1);
    expect(ring(true)).toBeLessThan(0.001);
  });

  it('SOFT holds back the knob and VCF RES together, each at full', () => {
    const ring = (soft: boolean) => {
      const r = rig(proton({ vcf: [vcf({ cutoff: 800, res: 1, soft }), vcf()] }));
      r.input('res', 1);
      return rms(r.run(96000, ['vcf1']).vcf1, 72000);
    };
    expect(ring(false)).toBeGreaterThan(0.1);
    expect(ring(true)).toBeLessThan(0.001);
  });

  it('SOFT comes in smoothly while a resonant high-pass sounds, with no click', () => {
    const at = (soft: boolean) =>
      proton({ vcf: [vcf({ mode: 'hp', cutoff: 200, res: 1, soft }), vcf()] });
    const r = rig(at(false));
    const before = r.run(48000, ['vcf1']).vcf1;
    r.core.set(at(true));
    const after = r.run(480, ['vcf1']).vcf1;
    /** The largest step from one sample to the next. */
    const step = (x: Float32Array, from: number) => {
      let m = 0;
      for (let i = from + 1; i < x.length; i++) m = Math.max(m, Math.abs(x[i] - x[i - 1]));
      return m;
    };
    const steady = step(before, 40000);
    expect(steady).toBeGreaterThan(0);
    // in one sample the switch would jump by many times the wave's own steepest step
    const jump = Math.max(Math.abs(after[0] - before[before.length - 1]), step(after, 0));
    expect(jump).toBeLessThan(steady * 3);
  });

  it('noise and the external input go into both, beside the folder', () => {
    const r = rig(proton({ noise: 0.5, ext: 0.5, vcf: [vcf(), vcf()] }));
    // a cable in VCF 1 IN takes the folder's place only
    r.input('ptnVcf1In', 0, true);
    r.host('noise', 0.2);
    r.input('extIn', 0.2);
    const x = r.run(480, ['vcf1', 'vcf2']);
    const want = Math.tanh((0.1 + Math.tanh(0.1)) * 0.8) * 1.25;
    expect(x.vcf1[479]).toBeCloseTo(want, 3);
    expect(x.vcf2[479]).toBeCloseTo(want, 3);
  });

  /** Each filter's level at 2 kHz with its cutoff at 500 Hz, so a cutoff moved up lets more through. */
  const through = (
    p: Partial<ProtonParams>,
    oct = 0,
    set?: (r: ReturnType<typeof rig>) => void
  ) => {
    const r = rig(proton(p));
    set?.(r);
    const x = r.run(9600, ['vcf1', 'vcf2'], { osc: sine(2000, 0.5), oct });
    return [tone(x.vcf1, 2000), tone(x.vcf2, 2000)];
  };
  const low = (over: Partial<ProtonVcf> = {}) => vcf({ cutoff: 500, ...over });

  it('ENV DEPTH is each filter’s own share of Envelope 1', () => {
    const [a, b] = through({ vcf: [low({ env: 4 }), low()] }, 0, (r) => r.host('env1', 1));
    expect(a).toBeGreaterThan(5 * b);
  });

  it('KEY follows the keyboard on the filter it is set for', () => {
    const [a, b] = through({ vcf: [low(), low({ key: true })] }, 3);
    expect(b).toBeGreaterThan(4 * a);
  });

  it('LINK gives VCF 2 what moves VCF 1, as it is or inverted, at its own depth', () => {
    const at = (link: 0 | 1 | -1) =>
      through({ link, vcf: [low(), low({ mod: 3 })] }, 0, (r) => {
        r.input('ptnMod1', 1);
        r.input('ptnMod2', 0);
      })[1];
    const own = at(0);
    expect(at(1)).toBeGreaterThan(4 * own);
    expect(at(-1)).toBeLessThan(own / 4);
  });

  it('VCF 2 RES moves the second resonance only', () => {
    const [a, b] = through({ vcf: [vcf({ cutoff: 2000 }), vcf({ cutoff: 2000 })] }, 0, (r) =>
      r.input('ptnRes2', 0.7)
    );
    expect(b).toBeGreaterThan(1.5 * a);
  });

  it('FLT MIX crossfades VCF 1 into VCF 2', () => {
    const at = (mix: number) => {
      const r = rig(proton({ mix }));
      r.input('ptnVcf1In', 0.5, true);
      r.input('ptnVcf2In', -0.5, true);
      return r.run(480, ['ptnMix']).ptnMix[479];
    };
    expect(at(0)).toBeGreaterThan(0.4);
    expect(at(0.5)).toBeCloseTo(0, 3);
    expect(at(1)).toBeCloseTo(-at(0), 3);
  });
});

describe('proton core: the VCAs', () => {
  const levels = (over: Partial<ProtonParams>, cv1: number, cv2: number) => {
    const r = rig(proton(over));
    r.input('vcaIn', 1, true);
    r.input('ptnVca2In', 1, true);
    r.input('amp', cv1);
    r.input('ptnVca2Cv', cv2);
    const x = r.run(4800, ['vca', 'ptnVca2', 'out']);
    return [x.vca[4799], x.ptnVca2[4799], x.out[4799]];
  };

  it('each follows its own control, and only VCA 1 reaches the output', () => {
    const [a, b, out] = levels({}, 0.25, 0.75);
    expect(a).toBeCloseTo(0.25, 4);
    expect(b).toBeCloseTo(0.75, 4);
    expect(out).toBe(a);
  });

  it('BIAS opens a VCA with nothing at its control, and fully up overrides it', () => {
    expect(levels({ bias: [0.4, 0] }, 0, 0)[0]).toBeCloseTo(0.4, 4);
    expect(levels({ bias: [1, 0] }, 1, 0)[0]).toBeCloseTo(1, 4);
    expect(levels({ bias: [0, 1] }, 0, 0)[1]).toBeCloseTo(1, 4);
  });
});

describe('proton core: the ASRs', () => {
  /** ASR 1 with its gate high for `on` ms of `total` ms. */
  const env = (q: Partial<ProtonAsr>, on: number, total: number) => {
    const r = rig(proton({ asr: [asr(q), asr()] }));
    r.input('ptnGate1', 1);
    const a = r.run(on * MS, ['ptnAsr1']).ptnAsr1;
    r.input('ptnGate1', 0);
    const b = r.run((total - on) * MS, ['ptnAsr1']).ptnAsr1;
    const x = new Float32Array(a.length + b.length);
    x.set(a);
    x.set(b, a.length);
    return x;
  };
  const near = (got: number[], want: number[]) => {
    expect(got).toHaveLength(want.length);
    got.forEach((g, i) => expect(Math.abs(g - want[i] * MS)).toBeLessThan(MS));
  };

  it('runs one whole cycle on a gate, however short: up over ATK, down over REL', () => {
    for (const on of [1, 200]) {
      const x = env({}, on, 300);
      near(tops(x), [10]);
      near(zeros(x), [50]);
    }
  });

  it('SUST holds the top until the gate falls', () => {
    const x = env({ sustain: true }, 100, 200);
    expect(x[90 * MS]).toBe(1);
    near(zeros(x), [140]);
  });

  it('with SUST, a gate let go early turns the rise round', () => {
    const x = env({ sustain: true }, 3, 100);
    expect(Math.max(...x)).toBeLessThan(0.75);
    expect(peakAt(x)).toBeLessThan(4 * MS);
  });

  it('LOOP repeats the cycle while the gate is high, finishing the last, and does nothing with SUST', () => {
    near(tops(env({ loop: true }, 120, 300)), [10, 60, 110]);
    near(tops(env({ loop: true, sustain: true }, 120, 300)), [10]);
  });

  it('BOUNCE runs every other cycle backwards', () => {
    // up 10 down 40, up 40 down 10, up 10 down 40
    near(tops(env({ bounce: true }, 140, 300)), [10, 90, 110]);
    near(zeros(env({ bounce: true }, 140, 300)), [50, 100, 150]);
  });

  it('REV swaps the two times and mirrors the shape', () => {
    const x = env({ reverse: true }, 200, 300),
      fwd = env({}, 200, 300);
    near(tops(x), [40]);
    near(zeros(x), [50]);
    expect(x[15 * MS]).toBeCloseTo(fwd[35 * MS], 1);
  });

  it('INV turns the output below zero', () => {
    const x = env({ invert: true, sustain: true }, 100, 200);
    expect(x[50 * MS]).toBe(-1);
    expect(Math.max(...x)).toBeLessThanOrEqual(0);
  });

  it('RETRIG starts again on a new gate; without it the cycle under way runs out first', () => {
    const again = (retrig: boolean) => {
      const r = rig(proton({ asr: [asr({ retrig }), asr()] }));
      r.input('ptnGate1', 1);
      r.run(20 * MS, ['ptnAsr1']);
      r.input('ptnGate1', 0);
      r.run(MS, ['ptnAsr1']);
      r.input('ptnGate1', 1);
      return tops(r.run(100 * MS, ['ptnAsr1']).ptnAsr1).length;
    };
    expect(again(true)).toBe(1);
    expect(again(false)).toBe(0);
  });

  it('a sustaining ASR on its way down rises again on a new gate, without RETRIG', () => {
    const r = rig(proton({ asr: [asr({ sustain: true }), asr()] }));
    r.input('ptnGate1', 1);
    r.run(50 * MS, ['ptnAsr1']);
    r.input('ptnGate1', 0);
    const fell = r.run(10 * MS, ['ptnAsr1']).ptnAsr1;
    r.input('ptnGate1', 1);
    const x = r.run(50 * MS, ['ptnAsr1']).ptnAsr1;
    // from the level it had fallen to, not from zero
    expect(x[0]).toBeGreaterThanOrEqual(fell[fell.length - 1] - 0.01);
    expect(tops(x)).toHaveLength(1);
    expect(x[x.length - 1]).toBe(1);
  });

  it('a key struck while another is held is a new gate, but not with a cable in the ASR’s jack', () => {
    const legato = (cabled: boolean) => {
      const r = rig(proton({ asr: [asr({ retrig: true }), asr()] }));
      r.input('ptnGate1', 1, cabled);
      r.run(100 * MS, ['ptnAsr1']);
      return tops(r.run(100 * MS, ['ptnAsr1'], { struck: true }).ptnAsr1).length;
    };
    expect(legato(false)).toBe(1);
    expect(legato(true)).toBe(0);
  });

  it('the two run apart, busy until both are down, and panic silences them', () => {
    const r = rig(proton());
    r.input('ptnGate2', 1);
    const x = r.run(5 * MS, ['ptnAsr1', 'ptnAsr2']);
    expect(Math.max(...x.ptnAsr1)).toBe(0);
    expect(Math.max(...x.ptnAsr2)).toBeGreaterThan(0.5);
    expect(r.core.busy()).toBe(true);
    r.core.panic();
    expect(r.core.busy()).toBe(false);
  });

  it('CV MIX crossfades its two inputs', () => {
    const at = (cvMix: number) => {
      const r = rig(proton({ cvMix }));
      r.input('ptnCvA', 1);
      r.input('ptnCvB', -0.5);
      return r.run(2, ['ptnCv']).ptnCv[1];
    };
    expect(at(0)).toBe(1);
    expect(at(0.5)).toBe(0.25);
    expect(at(1)).toBe(-0.5);
  });
});

/** The whole voice as the PROTON's definition wires it. */
const voice = (
  over: Partial<ProtonParams> = {},
  params: Partial<EngineParams> = {},
  normals: EngineParams['normals'] = {}
): EngineParams =>
  monoParams({
    osc: [{ level: 1, mix: { saw: 1 }, semi: 0 }],
    env2: { a: 0.001, d: 0.1, s: 1, r: 0.01 },
    ...params,
    proton: proton(over),
    normals: {
      ...NORMALS,
      amp: 'env2',
      ptnVca2Cv: 'env2',
      ptnMod1: 'lfo',
      ptnMod2: 'lfo2',
      ptnGate1: 'gate',
      ptnGate2: 'gate',
      ptnCvA: 'lfo',
      ptnCvB: 'lfo2',
      ...normals,
    },
  });

describe('proton in the voice', () => {
  const HOLD: Timed[] = [[0, { type: 'noteOn', n: 60, v: 0.9 }]];

  it('plays a note through its own path, falls silent after it, and gives the voice back', () => {
    const { out } = render(voice(), { len: 48000 });
    expect(allFinite(out)).toBe(true);
    expect(rms(out, 9600, 24000)).toBeGreaterThan(0.1);
    expect(rms(out, 43000)).toBeLessThan(1e-3);
    // off again, the fixed voice's own filter and VCA answer
    const back = render(voice(), {
      len: 19200,
      events: [
        [0, { type: 'params', p: monoParams() }],
        [0, { type: 'noteOn', n: 60, v: 0.9 }],
      ],
    });
    expect(rms(back.out, 9600)).toBeGreaterThan(0.05);
  });

  it('VCA 2 is heard at its jack only', () => {
    const p = voice({}, {}, { vcaIn: null });
    expect(rms(render(p, { events: HOLD }).out, 4800)).toBeLessThan(1e-6);
    const q = voice({}, {}, { delayIn: 'ptnVca2' });
    expect(rms(render(q, { events: HOLD }).out, 4800)).toBeGreaterThan(0.1);
  });

  it('BIAS drones with no key down', () => {
    expect(rms(render(voice({ bias: [1, 0] }), { events: [] }).out, 4800)).toBeGreaterThan(0.1);
    expect(rms(render(voice(), { events: [] }).out, 4800)).toBeLessThan(1e-6);
  });

  it('a pooled voice is not rested while BIAS holds it open or an ASR still runs', () => {
    const poly = { voices: 1, stack: 1, mono: true };
    // a pooled voice is made by its first note: strike one and let it go
    const events: Timed[] = [
      [0, { type: 'noteOn', n: 60, v: 0.9 }],
      [256, { type: 'noteOff', n: 60 }],
    ];
    const at = (p: EngineParams, from: number, to: number) =>
      rms(render(p, { events, len: 24000 }).out, from, to);
    expect(at(voice({ bias: [1, 0] }, { poly }), 14000, 24000)).toBeGreaterThan(0.1);
    // VCA 2 heard in VCA 1's place: held open by its own BIAS, or by what is cabled into its control
    const second = { delayIn: 'ptnVca2' };
    expect(at(voice({ bias: [0, 1] }, { poly }, second), 14000, 24000)).toBeGreaterThan(0.1);
    const held = voice({}, { poly }, { ...second, ptnVca2Cv: 'one' });
    expect(at(held, 14000, 24000)).toBeGreaterThan(0.1);
    // VCA 1 on ASR 1, still running after ADSR 2 has closed
    const slow = voice(
      { asr: [asr({ a: 0.2, r: 0.2, reverse: true }), asr()] },
      { poly },
      { amp: 'ptnAsr1' }
    );
    expect(at(slow, 8000, 11000)).toBeGreaterThan(0.05);
  });

  it('each oscillator has a sub-oscillator an octave down, whether or not the mix hears it', () => {
    const osc = [
      { level: 1, mix: { sine: 1 }, semi: 0 },
      { level: 1, mix: { sine: 1 }, semi: 12 },
    ];
    const c4 = 261.626;
    const one = render(voice({}, { osc }, { delayIn: 'ptnSub1' }), { events: HOLD, len: 24000 });
    const two = render(voice({}, { osc }, { delayIn: 'ptnSub2' }), { events: HOLD, len: 24000 });
    expect(tone(one.out, c4 / 2)).toBeGreaterThan(10 * tone(one.out, c4));
    expect(tone(two.out, c4)).toBeGreaterThan(10 * tone(two.out, c4 / 2));
  });
});

describe('the inputs that came with it', () => {
  const HOLD: Timed[] = [[0, { type: 'noteOn', n: 60, v: 0.9 }]];
  /** Hears signal `sig` at the output. */
  const hear = (
    sig: string,
    params: Partial<EngineParams>,
    normals: EngineParams['normals'] = {}
  ) => render(voice({}, params, { delayIn: sig, ...normals }), { events: HOLD, len: 24000 }).out;

  it('`lfoShape` and `lfo2Shape` step along each LFO’s shapes, and blend without `step`', () => {
    const shapes = ['sine', 'sq'] as const;
    const lfo = (step: boolean) => ({
      rate: 200,
      mix: { sine: 1 },
      keySync: true,
      scan: { shapes: [...shapes], pos: 0, step },
    });
    // a square's third harmonic is a third of its first; a sine has none
    const third = (x: Float32Array) => tone(x, 600) / tone(x, 200);
    for (const [sig, dst, key] of [
      ['lfo', 'lfoShape', 'lfo'],
      ['lfo2', 'lfo2Shape', 'lfo2'],
    ] as const) {
      const at = (cv: number, step: boolean) =>
        third(hear(sig, { volume: 0.2, [key]: lfo(step) }, { [dst]: ['one', cv] }));
      expect(at(0.4, true)).toBeLessThan(0.05);
      expect(at(0.6, true)).toBeGreaterThan(0.25);
      const blend = at(0.4, false);
      expect(blend).toBeGreaterThan(0.08);
      expect(blend).toBeLessThan(0.25);
    }
  });

  it('`lfo2Trig` restarts LFO 2', () => {
    // LFO 2, far too slow to fall by itself, is sent back to the bottom of its ramp by every rise of LFO 1
    const params: Partial<EngineParams> = {
      lfo: { rate: 100, mix: { sq: 1 }, keySync: true },
      lfo2: { rate: 25, mix: { saw: 1 }, keySync: true },
    };
    const free = hear('lfo2', params),
      reset = hear('lfo2', params, { lfo2Trig: 'lfo' });
    expect(tone(reset, 100)).toBeGreaterThan(2 * tone(reset, 25));
    expect(tone(free, 25)).toBeGreaterThan(2 * tone(free, 100));
  });

  it('a key struck legato restarts a `keySync` LFO on the PROTON, though the envelopes do not', () => {
    const at = 12032;
    const legato: Timed[] = [
      [0, { type: 'noteOn', n: 60, v: 0.9 }],
      [at, { type: 'noteOn', n: 64, v: 0.9 }],
    ];
    const lfo = { rate: 3, mix: { saw: 1 }, keySync: true };
    const p = voice(
      {},
      { lfo, trig: { retrig: false, drone: false, repeat: false } },
      { delayIn: 'lfo' }
    );
    const x = render(p, { events: legato, len: 24000 }).out;
    expect(x[at - 200] - x[at + 200]).toBeGreaterThan(0.2);
  });

  it('`waveScan` steps between shapes with `step`, at `gain`', () => {
    const osc = (step: boolean, gain: number) => [
      {
        level: 1,
        mix: { sine: gain },
        semi: 0,
        waveScan: { shapes: ['sine' as const, 'saw' as const], pos: 0, step, gain },
      },
    ];
    const c4 = 261.626;
    const x = (cv: number, step: boolean, gain = 1) =>
      hear('oscMix', { volume: 0.2, osc: osc(step, gain) }, { wave1: ['one', cv] });
    expect(tone(x(0.4, true), 2 * c4)).toBeLessThan(0.002);
    expect(tone(x(0.4, false), 2 * c4)).toBeGreaterThan(0.01);
    expect(tone(x(0.4, true, 0.5), c4) / tone(x(0.4, true), c4)).toBeCloseTo(0.5, 1);
  });
});
