/**
 * Vermona PERfourMER MKII definition tests (t-433): each panel move on the channel it belongs to, the two-way knobs, what
 * passes from channel to channel, the play modes, the readouts and the routing's one-sided lines.
 *
 * Values are worked by hand from the spec's ranges and the definition's reasoned choices, so a slip shows up here with a
 * name rather than as a changed golden.
 *
 * @see lib/app/synths/defs/perfourmer-mk2.ts
 */
import { describe, expect, it } from 'vitest';
import type { ChannelVoice, ControlValues, EngineContext } from '@/lib/app/synths/contract';
import perfourmer from '@/lib/app/synths/defs/perfourmer-mk2';
import { PROBE_SR, renderNote } from '@/lib/app/synths/audio/probe';
import { explainCable } from '@/lib/app/synths/lib/explain';
import { routingActivity, SILENT, steadyMeters } from '@/lib/app/synths/lib/routing-activity';
import { routingState } from '@/lib/app/synths/lib/routing';
import { routing } from '@/lib/app/synths/routing/perfourmer-mk2';

const CTX: EngineContext = { wheel: 0, patched: {} };
const run = (set: ControlValues = {}, ctx: EngineContext = CTX) =>
  perfourmer.toEngine({ ...perfourmer.init, ...set }, ctx);
/** The four channels' params, channel 1 first. */
const channels = (set: ControlValues = {}, ctx: EngineContext = CTX): ChannelVoice[] => {
  const p = run(set, ctx);
  return [p, ...(p.channels?.rest ?? [])];
};
const route = (c: ChannelVoice, src: string, dst: string) =>
  c.routes?.find((r) => r.src === src && r.dst === dst)?.amt;
const readout = (id: string, v: number, values: ControlValues = {}): string => {
  const c = perfourmer.controls.find((x) => x.id === id);
  if (c?.kind !== 'cont' || !c.fmt) throw new Error(`${id} has no continuous readout`);
  return c.fmt(v, { ...perfourmer.init, ...values });
};

describe('PERfourMER MKII at the init patch', () => {
  it('has four channels set alike, with only the first turned up and none linked', () => {
    const all = channels();
    expect(all).toHaveLength(4);
    for (const c of all) {
      expect(c.osc[0]).toMatchObject({ level: 0.7, mix: { saw: 1 }, semi: 0, kbd: true });
      expect(c.filter).toMatchObject({ type: 'ladder', mode: 'lp', res: 0, envAmt: 0, kbd: 0 });
      expect(c.vca).toMatchObject({ envSrc: 'env1', bias: 0 });
      expect(c.routes).toEqual([]);
    }
    expect(all.map((c) => (c.vca?.gain ?? 0) > 0)).toEqual([true, false, false, false]);
    expect(all.map((c) => c.chain)).toEqual([
      undefined,
      { fm: 0, cut: 0 },
      { fm: 0, cut: 0 },
      { fm: 0, cut: 0 },
    ]);
  });

  it('plays them in unison, centred, with no tuning tone', () => {
    const p = run();
    expect(p.channels).toMatchObject({ assign: 'unison', pan: [0, 0, 0, 0] });
    expect(p.a440).toBe(false);
  });
});

describe('PERfourMER MKII channels', () => {
  it('gives each its own row of knobs', () => {
    for (const ch of [1, 2, 3, 4]) {
      const all = channels({ [`ch${ch}.cutoff`]: 0, [`ch${ch}.lfo_speed`]: 10 });
      all.forEach((c, i) => {
        expect(c.filter.cutoff, `channel ${i + 1}`).toBeCloseTo(i + 1 === ch ? 20 : 20000, 5);
        if (i + 1 === ch) expect(c.lfo.rate).toBeCloseTo(250, 6);
      });
    }
  });

  it('plays the octaves, with TUNE seven semitones either way', () => {
    const semis = ['4', '8', '16', '32'].map((o) => channels({ 'ch3.octave': o })[2].osc[0].semi);
    expect(semis).toEqual([12, 0, -12, -24]);
    expect(channels({ 'ch3.tune': 5 })[2].osc[0].semi).toBe(7);
  });

  it('lets go of the keys at HI and LO, where TUNE sets the pitch', () => {
    const lo = channels({ 'ch1.octave': 'lo' })[0].osc[0];
    expect(lo).toMatchObject({ kbd: false, semi: 0 });
    expect(440 * 2 ** (((lo.fixedNote ?? 0) - 69) / 12)).toBeCloseTo(2, 6);
    expect(readout('ch1.tune', 0, { 'ch1.octave': 'hi' })).toBe('250 Hz');
    expect(readout('ch1.tune', 5)).toBe('+7 st');
  });

  it('puts noise in the oscillator’s place, and nothing at EXT', () => {
    const [noise, off] = channels({ 'ch1.wave': 'noise', 'ch2.wave': 'off' });
    expect([noise.osc[0].level, noise.noise.level]).toEqual([0, 0.7]);
    expect([off.osc[0].level, off.noise.level]).toEqual([0, 0]);
  });

  it('hears EXT IN only on the channel it is plugged into', () => {
    const all = channels({}, { wheel: 0, patched: { 'j.ch3.ext_in': true } });
    expect(all.map((c) => c.ext?.level)).toEqual([0, 0, 0.7, 0]);
  });

  it('sends the LFO to the pitch left of centre (FRQ) and to the square’s width right of it (PWM)', () => {
    const square = { 'ch2.wave': 'square' };
    const left = channels({ ...square, 'ch2.vco_lfo_int': -5 })[1];
    expect(route(left, 'lfo', 'pitch1')).toBeCloseTo(12, 10);
    expect(route(left, 'lfo', 'pw1')).toBeUndefined();
    const right = channels({ ...square, 'ch2.vco_lfo_int': 3 })[1];
    expect(route(right, 'lfo', 'pitch1')).toBeUndefined();
    expect(route(right, 'lfo', 'pw1')).toBeCloseTo(0.5, 10);
    expect(route(channels({ 'ch2.vco_lfo_int': 5 })[1], 'lfo', 'pw1')).toBeUndefined();
  });

  it('cuts the square out past 3 o’clock on LFO INT, and not before', () => {
    // the quietest 20 ms of a held note: a gap only where the width can reach nothing
    const quietest = (int: number): number => {
      const sr = PROBE_SR;
      const data = renderNote(
        run({ 'ch1.wave': 'square', 'ch1.vco_lfo_int': int, 'ch1.lfo_speed': 5 }),
        60,
        1
      );
      const n = Math.round(sr * 0.02);
      let low = Infinity;
      for (let i = Math.round(sr * 0.2); i + n < sr * 0.9; i += n) {
        let sum = 0;
        for (let k = 0; k < n; k++) sum += data[i + k] ** 2;
        low = Math.min(low, Math.sqrt(sum / n));
      }
      return low;
    };
    expect(quietest(2)).toBeGreaterThan(0.02);
    expect(quietest(5)).toBeLessThan(0.002);
  });

  it('starts to whistle at 3 o’clock on RESONANCE', () => {
    expect(channels({ 'ch4.resonance': 7.9 })[3].filter.res).toBeLessThan(1);
    expect(channels({ 'ch4.resonance': 8 })[3].filter.res).toBe(1);
  });

  it('shapes the loudness with the EG, a plain gate, or nothing', () => {
    const vca = (mode: string) => channels({ 'ch2.vca_mode': mode })[1].vca;
    expect(vca('eg')).toMatchObject({ envSrc: 'env1', bias: 0 });
    expect(vca('gate')).toMatchObject({ envSrc: 'env2', bias: 0 });
    expect(vca('on')).toMatchObject({ envSrc: 'none', bias: 1 });
  });
});

describe('PERfourMER MKII between channels', () => {
  it('sends the channel above to the pitch left of centre on FM, to the cutoff right of it', () => {
    expect(channels({ 'ch3.fm': -5 })[2].chain).toEqual({ fm: 8, cut: 0 });
    expect(channels({ 'ch3.fm': 5 })[2].chain).toEqual({ fm: 0, cut: 6 });
  });

  it('syncs the oscillator or the LFO, SPEED then being the phase, up to half a cycle', () => {
    expect(channels({ 'ch2.sync': 'vco' })[1].chain).toMatchObject({ sync: 'osc' });
    const lfo = channels({ 'ch2.sync': 'lfo', 'ch2.lfo_speed': 10 })[1].chain;
    expect(lfo).toMatchObject({ sync: 'lfo', phase: 0.5 });
    // the engine's phase runs ahead: a quarter behind is three quarters ahead
    expect(channels({ 'ch2.sync': 'lfo', 'ch2.lfo_speed': 5 })[1].chain?.phase).toBe(0.75);
    expect(channels({ 'ch2.sync': 'lfo', 'ch2.lfo_speed': 0 })[1].chain?.phase).toBe(0);
    expect(readout('ch2.lfo_speed', 5, { 'ch2.sync': 'lfo' })).toBe('90° behind');
    expect(readout('ch2.lfo_speed', 10)).toBe('250 Hz');
  });

  it('gives channel 1 no SYNC or FM', () => {
    const ids = perfourmer.controls.map((c) => c.id);
    expect(ids.filter((id) => /\.(sync|fm)$/.test(id))).toEqual([
      'ch2.sync',
      'ch2.fm',
      'ch3.sync',
      'ch3.fm',
      'ch4.sync',
      'ch4.fm',
    ]);
  });
});

describe('PERfourMER MKII as a whole', () => {
  it('deals out the keys by PLAYMODE', () => {
    const mode = (m: string) => {
      const { rest: _rest, pan: _pan, ...deal } = run({ 'global.playmode': m }).channels ?? {};
      return deal;
    };
    expect(mode('M1')).toEqual({ assign: 'unison' });
    expect(mode('M2')).toEqual({ assign: 'rotate' });
    expect(mode('D1')).toEqual({ assign: 'rotate', pairs: true });
    expect(mode('D2')).toEqual({ assign: 'poly', pairs: true });
    expect(mode('P1')).toEqual({ assign: 'poly', memory: true });
    expect(mode('P2')).toEqual({ assign: 'poly' });
  });

  it('pans each channel, tunes them all by MASTER TUNE and gives the 440 Hz tone', () => {
    const p = run({ 'ch1.pan': -5, 'ch4.pan': 2.5, 'global.trig_lock': '440' });
    expect(p.channels?.pan).toEqual([-1, 0, 0, 0.5]);
    expect(p.a440).toBe(true);
    expect(run({ 'global.trig_lock': 'lock' }).a440).toBe(false);
    expect(channels({ 'global.master_tune': -5 }).map((c) => c.tune)).toEqual([-1, -1, -1, -1]);
  });

  it('bends every channel five semitones and narrows every square with the mod wheel', () => {
    const all = channels({}, { wheel: 1, bend: 1, patched: {} });
    expect(all.map((c) => c.tune)).toEqual([5, 5, 5, 5]);
    for (const c of all) expect(c.osc[0].pw).toBeCloseTo(0.08, 10);
    expect(perfourmer.performance).toEqual({ wheel: { cc: 1 }, bend: { range: 5 } });
  });

  it('ignores the buttons that only set the hardware up', () => {
    const set = {
      'ch1.trig': true,
      'global.edit': true,
      'global.midi_ch': true,
      'global.select': '9',
    };
    expect(run(set)).toEqual(run());
  });

  it('tags the two makers’ marks as brand, and nothing else', () => {
    const marks = perfourmer.decor
      .filter((d) => d.brand)
      .map((d) => (d.t === 'text' ? d.text : d.t));
    expect(marks.sort()).toEqual([
      'MER MKII',
      'PER',
      'VERMONA',
      'four',
      'path',
      'quad analog synthesizer',
    ]);
  });

  it('gives the sequencer all four TRIG buttons', () => {
    expect(perfourmer.seqButtons).toEqual({
      'ch1.trig': 'run',
      'ch2.trig': 'run',
      'ch3.trig': 'run',
      'ch4.trig': 'run',
    });
  });
});

describe('PERfourMER MKII signal map', () => {
  const edges = (set: ControlValues) =>
    routingState(perfourmer, routing, {
      values: { ...perfourmer.init, 'ch2.volume': 7, 'ch2.wave': 'square', ...set },
      cables: [],
    }).edges;

  it('lights one side of LFO INT and of FM at a time', () => {
    // c030 / c031 are the LFO to pitch and to width, c051 / c052 the FM to pitch and to cutoff
    const lit = (set: ControlValues) =>
      ['c030', 'c031', 'c051', 'c052'].filter((id) => edges(set)[id]);
    expect(lit({})).toEqual([]);
    expect(lit({ 'ch2.vco_lfo_int': -3 })).toEqual(['c030']);
    expect(lit({ 'ch2.vco_lfo_int': 3 })).toEqual(['c031']);
    expect(lit({ 'ch2.fm': -3 })).toEqual(['c051']);
    expect(lit({ 'ch2.fm': 3 })).toEqual(['c052']);
  });

  it('keeps a silent channel lit while it modulates the next', () => {
    const blocks = (fm: number) =>
      routingState(perfourmer, routing, {
        values: { ...perfourmer.init, 'ch1.volume': 0, 'ch2.volume': 7, 'ch2.fm': fm },
        cables: [],
      }).blocks;
    expect(blocks(0)['ch1_vco']).toBe(false);
    expect(blocks(-3)['ch1_vco']).toBe(true);
  });
});

describe('PERfourMER MKII INSERT on the signal map', () => {
  it('lights a cable into a channel whose own VOLUME is at 0', () => {
    const s = routingState(perfourmer, routing, {
      values: perfourmer.init,
      cables: [{ from: 'j.ch1.out', to: 'j.ch2.insert' }],
    });
    expect(perfourmer.init['ch2.volume']).toBe(0);
    expect(s.cables[0].live).toBe(true);
    expect(s.blocks['ch2_out']).toBe(true);
    expect(s.blocks['ch2_vca']).toBe(false);
  });
});

describe('PERfourMER MKII sockets with nothing in them', () => {
  const live = (from: string, to: string, set: ControlValues = {}) =>
    routingState(perfourmer, routing, {
      values: { ...perfourmer.init, ...set },
      cables: [{ from, to }],
    }).cables[0].live;
  const warned = (from: string, to: string, set: ControlValues = {}) =>
    explainCable(perfourmer, from, to, { ...perfourmer.init, ...set }, [
      { from, to },
    ])?.warnings.join(' ');

  it.each([
    ['j.ch2.out', 'j.ch1.ext_in', 'ch2.volume', 0, 7, 'VOLUME 2 is at 0'],
    ['j.ch2.out', 'j.ch2.insert', 'ch2.volume', 0, 7, 'VOLUME 2 is at 0'],
    ['j.ch1.vco_out', 'j.ch1.insert', 'ch1.wave', 'off', 'saw', 'WAVE 1 is on EXT'],
    ['j.out_l', 'j.ch1.ext_in', 'global.master_volume', 0, 7, 'MASTER VOLUME is at 0'],
  ] as const)(
    '%s to %s: says so, and its cable is dark, until %s is up',
    (from, to, id, off, on, why) => {
      expect(live(from, to, { [id]: off })).toBe(false);
      expect(warned(from, to, { [id]: off })).toContain(why);
      expect(live(from, to, { [id]: on })).toBe(true);
      expect(warned(from, to, { [id]: on })).not.toContain('nothing comes out');
    }
  );
});

describe('PERfourMER MKII lamps on the signal map', () => {
  it('lights each channel’s envelopes and LFO from its own channel, not whichever sounds', () => {
    const values = {
      ...perfourmer.init,
      ...Object.fromEntries(
        [1, 2].flatMap((ch) => [
          [`ch${ch}.volume`, 7],
          [`ch${ch}.vcf_eg_int`, 9],
          [`ch${ch}.vcf_lfo_int`, 9],
          [`ch${ch}.vca_mode`, 'eg'],
        ])
      ),
    };
    const state = routingState(perfourmer, routing, { values, cables: [] });
    const rest = { gate: false, env1: 0, env2: 0, lfo: 0, lfoHz: 0 };
    const meters = {
      ...SILENT,
      // the synth's own readings are channel 2's, the only one sounding
      env1: 0.8,
      lfo: 1,
      lfoHz: 1,
      out: 0.5,
      chans: [rest, { gate: true, env1: 0.8, env2: 1, lfo: 1, lfoHz: 1 }, rest, rest],
    };
    const { blocks, pulsing } = routingActivity(routing, state, meters);
    expect(state.blocks['ch1_eg'] && state.blocks['ch1_lfo'] && state.blocks['ch2_lfo']).toBe(true);
    expect(blocks['ch1_eg']).toBe(0);
    expect(blocks['ch2_eg']).toBe(0.8);
    expect(blocks['ch1_lfo']).toBeLessThan(blocks['ch2_lfo']);
    expect(blocks['ch2_lfo']).toBe(1);
    // and asked for less motion, no channel's LFO pulses
    expect(pulsing['ch2_lfo']).toBe(true);
    expect(routingActivity(routing, state, steadyMeters(meters)).pulsing['ch2_lfo']).toBe(false);
  });
});

describe('PERfourMER MKII cables explained', () => {
  const explain = (from: string, to: string, set: ControlValues = {}) => {
    const e = explainCable(perfourmer, from, to, { ...perfourmer.init, ...set }, [{ from, to }]);
    if (!e) throw new Error(`${from} to ${to} is not explained`);
    return e;
  };

  it('calls one channel into the next a re-route, and a channel into itself or the mix into any a loop', () => {
    expect(explain('j.ch1.out', 'j.ch2.ext_in').kind).toBe('Audio re-route');
    expect(explain('j.ch1.out', 'j.ch2.ext_in').hear).toMatch(/^Channel 1’s output goes into/);
    expect(explain('j.ch1.out', 'j.ch2.ext_in').does).toContain('There is no level knob');
    expect(explain('j.ch1.out', 'j.ch2.ext_in').does).not.toContain('own level knob');
    expect(explain('j.ch1.out', 'j.ch1.ext_in').kind).toBe('Feedback loop');
    expect(explain('j.ch1.out', 'j.ch1.ext_in').hear).toMatch(/^A feedback loop/);
    expect(explain('j.out_l', 'j.ch3.ext_in').kind).toBe('Feedback loop');
  });

  it('says a channel’s own OUT changes nothing at its INSERT, and another’s takes its place', () => {
    expect(explain('j.ch2.out', 'j.ch2.insert').hear).toContain('the sound does not change');
    expect(explain('j.ch1.out', 'j.ch2.insert').hear).toMatch(
      /^Channel 1’s output takes channel 2’s place in the mix/
    );
    expect(explain('j.phones', 'j.ch2.insert').hear).toContain('feedback loop');
  });

  it('hears noise at VCO OUT, and a slow oscillator as no note at all', () => {
    const noise = explain('j.ch1.vco_out', 'j.ch2.ext_in', { 'ch1.wave': 'noise' });
    expect(noise.hear).toMatch(/^Noise goes into/);
    const slow = { 'ch1.octave': 'lo' };
    expect(explain('j.ch1.vco_out', 'j.ch2.ext_in', slow).hear).toContain('too slow to hear');
    expect(explain('j.ch1.vco_out', 'j.ch2.insert', slow).hear).toContain('too slow to hear');
  });
});
