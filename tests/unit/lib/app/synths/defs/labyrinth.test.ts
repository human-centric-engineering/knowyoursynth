/**
 * Moog Labyrinth definition tests: the panel → engine mapping at init and for each switch and button, the BUFFER
 * controls EDIT shows, the knob ranges worked by hand from the spec, the jacks' volts, the bit lamps and the maker's
 * marks.
 *
 * The Labyrinth has no prototype version (`scripts/native-synths.ts`), so nothing holds it to an earlier rendering
 * except its own goldens. These tests pin each mapping with values worked by hand, so a slip shows up with a name
 * rather than as a changed golden.
 *
 * @see lib/app/synths/defs/labyrinth.ts
 */
import { describe, expect, it } from 'vitest';
import type {
  ButtonControl,
  Control,
  ControlValues,
  EngineContext,
  Jack,
  LabyrinthParams,
  LedDecor,
  TextDecor,
} from '@/lib/app/synths/contract';
import labyrinth from '@/lib/app/synths/defs/labyrinth';

const run = (set: ControlValues = {}) =>
  labyrinth.toEngine({ ...labyrinth.init, ...set }, {
    wheel: 0,
    patched: {},
  } satisfies EngineContext);
const lab = (set: ControlValues = {}): LabyrinthParams => {
  const p = run(set).labyrinth;
  if (!p) throw new Error('no labyrinth params');
  return p;
};
/** `expMap` worked out: min × (max / min)^t. */
const exp = (t: number, min: number, max: number) => min * Math.pow(max / min, t);
const jack = (id: string): Jack => {
  const j = labyrinth.jacks.find((x) => x.id === id);
  if (!j) throw new Error(`no jack ${id}`);
  return j;
};
const control = (id: string): Control => {
  const c = labyrinth.controls.find((x) => x.id === id);
  if (!c) throw new Error(`no control ${id}`);
  return c;
};
const OFF8 = Array(8).fill(false);
const ZERO8 = Array(8).fill(0);

describe('Labyrinth toEngine at the init patch', () => {
  const p = run();

  it('replaces the whole fixed voice with the labyrinth path, on the app’s clock', () => {
    expect(p.osc).toEqual([]);
    expect(p.noise.level).toBe(0);
    expect(p.routes).toEqual([]);
    expect(p.volume).toBe(1);
    expect(p.follow).toBe(true);
    expect(p.trig).toEqual({ retrig: true, drone: false, repeat: false });
  });

  it('is the sine VCO alone at middle C, followed by SEQ1 at QTZ, clean through the folder', () => {
    const l = lab();
    // the knob is stored to a hundredth of a turn: within 5 cents of middle C
    expect(Math.abs(1200 * Math.log2(l.vco.freq / 261.6255653005986))).toBeLessThan(5);
    expect(l.vco).toMatchObject({ eg: 0, seq: 1 });
    expect(l.mod).toMatchObject({ eg: 0, seq: 0, fm: 0 });
    expect(l.mod.freq).toBeCloseTo(exp(0.5, 0.2, 1300), 9);
    expect(l.mix).toEqual({ vco: 0.5, ring: 0, mod: 0, noise: 0, tone: 0.5 });
    expect(l.fold).toEqual({ amount: 0, eg: 0, seq: 0, bias: 0 });
    expect(l.filter).toEqual({ cutoff: 20000, eg: 0, seq: 0, res: 0, mode: 0 });
    expect(l.order).toBe('parallel');
    expect(l.blend).toBe(0);
    expect(l.umix).toBe(0);
    expect(l.volume).toBeCloseTo(Math.pow(0.7, 1.7), 12);
  });

  it('has every bit off at 0 V, both lengths 8, CV RANGE and CORRUPT down, Major on the quantiser, stopped', () => {
    const l = lab();
    const quiet = { bits: OFF8, cv: ZERO8, length: 8, corrupt: 0, range: 0 };
    expect(l.seq).toEqual([quiet, quiet]);
    expect(l).toMatchObject({ quant: 2, chain: false, run: false, trigMix: 0.5, clockDiv: 6 });
    expect(l.decay[0]).toBeCloseTo(exp(0.4, 0.01, 5), 12);
    expect(l.decay[1]).toBeCloseTo(exp(0.6, 0.01, 5), 12);
    expect(l.tempo).toBeCloseTo(exp(0.5, 0.5, 50), 12);
  });
});

describe('Labyrinth knob ranges', () => {
  it('maps the VCO, the MOD VCO and the cutoff onto the spec’s ranges', () => {
    expect(lab({ 'vco.freq': 0 }).vco.freq).toBeCloseTo(20, 9);
    expect(lab({ 'vco.freq': 10 }).vco.freq).toBeCloseTo(5000, 9);
    expect(lab({ 'mvco.freq': 0 }).mod.freq).toBeCloseTo(0.2, 9);
    expect(lab({ 'mvco.freq': 10 }).mod.freq).toBeCloseTo(1300, 9);
    expect(lab({ 'vcf.cutoff': 0 }).filter.cutoff).toBeCloseTo(20, 9);
    expect(lab({ 'vcf.cutoff': 5 }).filter.cutoff).toBeCloseTo(exp(0.5, 20, 20000), 9);
  });

  it('maps both decays from 10 ms to 5 s and TEMPO from 0.5 to 50 steps a second', () => {
    expect(lab({ 'eg1.decay': 0 }).decay[0]).toBeCloseTo(0.01, 12);
    expect(lab({ 'eg2.decay': 10 }).decay[1]).toBeCloseTo(5, 12);
    expect(lab({ 'clock.tempo': 0 }).tempo).toBeCloseTo(0.5, 12);
    expect(lab({ 'clock.tempo': 10 }).tempo).toBeCloseTo(50, 12);
  });

  it('reads bipolar knobs −5..+5 as −1..1 and unipolar ones 0..10 as 0..1', () => {
    const l = lab({
      'vco.eg_amt': -5,
      'mvco.eg_amt': 2.5,
      'vcw.eg1_amt': 5,
      'vcw.bias': -2.5,
      'vcf.eg1_amt': -1,
      'vco.fm_amt': 3,
      'mvco.seq2_amt': 10,
      'vcw.fold': 4,
      'vcw.seq1_amt': 2,
      'vcf.seq2_amt': 6,
      'vcf.resonance': 8,
      'vcf.mode': 10,
      'blend.amount': 5,
      'umix.lvl1': 1,
      'trigmix.amount': 0,
      'mix.vco': 10,
      'mix.ring': 3,
      'mix.mvco': 7,
      'mix.noise': 1,
      'noise.tone': 0,
    });
    expect(l.vco.eg).toBe(-1);
    expect(l.mod.eg).toBe(0.5);
    expect(l.mod.seq).toBe(1);
    expect(l.mod.fm).toBeCloseTo(0.3, 12);
    expect(l.fold).toEqual({ amount: 0.4, eg: 1, seq: 0.2, bias: -0.5 });
    expect(l.filter).toMatchObject({ eg: -0.2, seq: 0.6, res: 0.8, mode: 1 });
    expect(l.blend).toBe(0.5);
    expect(l.umix).toBeCloseTo(0.1, 12);
    expect(l.trigMix).toBe(0);
    expect(l.mix).toEqual({ vco: 1, ring: 0.3, mod: 0.7, noise: 0.1, tone: 0 });
  });

  it('holds out-of-range knobs at their ends', () => {
    const l = lab({ 'vco.eg_amt': 9, 'mix.vco': 14, 'vcf.cutoff': -3 });
    expect(l.vco.eg).toBe(1);
    expect(l.mix.vco).toBe(1);
    expect(l.filter.cutoff).toBeCloseTo(20, 9);
  });
});

describe('Labyrinth switches and the BUFFER', () => {
  it('sets each ORDER position, and falls back to parallel on a value it does not know', () => {
    expect(lab({ 'vcw.order': 'vcwVcf' }).order).toBe('vcwVcf');
    expect(lab({ 'vcw.order': 'vcfVcw' }).order).toBe('vcfVcw');
    expect(lab({ 'vcw.order': 'parallel' }).order).toBe('parallel');
    expect(lab({ 'vcw.order': 'sideways' }).order).toBe('parallel');
  });

  it('runs the sequencers with RUN / STOP lit, and chains them with CHAIN SEQ lit', () => {
    expect(lab({ 'transport.run': true }).run).toBe(true);
    expect(lab({ 'seq.chain': true }).chain).toBe(true);
  });

  it('takes each sequencer’s bits, voltages, length, CORRUPT and CV RANGE from its own controls', () => {
    const l = lab({
      'seq1.bit1': true,
      'seq1.bit4': true,
      'seq1.cv1': 2.5,
      'seq1.cv4': -5,
      'seq1.len': 5,
      'seq1.corrupt': 3,
      'seq1.cv_range': 10,
      'seq2.bit8': true,
      'seq2.cv8': 1,
      'seq2.len': 1,
    });
    expect(l.seq[0]).toEqual({
      bits: [true, false, false, true, false, false, false, false],
      cv: [0.5, 0, 0, -1, 0, 0, 0, 0],
      length: 5,
      corrupt: 0.3,
      range: 1,
    });
    expect(l.seq[1]).toMatchObject({
      bits: [false, false, false, false, false, false, false, true],
      cv: [0, 0, 0, 0, 0, 0, 0, 0.2],
      length: 1,
    });
  });

  it('rounds LENGTH to a whole bit within 1 to 8', () => {
    expect(lab({ 'seq1.len': 3.4 }).seq[0].length).toBe(3);
    expect(lab({ 'seq1.len': 12 }).seq[0].length).toBe(8);
  });

  it('sets each of the sixteen quantiser modes in the manual’s order', () => {
    for (let q = 0; q < 16; q++) expect(lab({ 'seq.quantize': q }).quant).toBe(q);
  });

  it('draws the BUFFER’s controls only while EDIT is lit, and the LENGTH presses only while it is not', () => {
    const edit = control('seq.edit');
    expect(edit).toMatchObject({ ui: true, appOnly: true, kind: 'bool', def: false });
    for (const id of ['seq1.bit1', 'seq2.cv8', 'seq1.len', 'seq.quantize'])
      expect(control(id).show).toEqual({ id: 'seq.edit', eq: true });
    expect(control('seq1.length').show).toEqual({ id: 'seq.edit', eq: false });
    // EDIT changes only what the panel shows
    expect(run({ 'seq.edit': true })).toEqual(run());
  });

  it('makes every sequencer button momentary: each sends its press and holds no setting', () => {
    const presses: Record<string, string> = {
      'trigmix.trigger': 'trigger',
      'transport.reset': 'reset',
      'transport.advance': 'next',
      'seq.buffer': 'buffer',
      'seq1.length': 'length1',
      'seq2.length': 'length2',
      'seq1.bit_shift': 'shift1',
      'seq2.bit_shift': 'shift2',
      'seq1.bit_flip': 'flip1',
      'seq2.bit_flip': 'flip2',
    };
    for (const [id, press] of Object.entries(presses)) {
      const c = control(id) as ButtonControl;
      expect([id, c.press, c.ui]).toEqual([id, press, true]);
    }
    // a press holds no value, so it can never reach the engine through the settings
    expect(run({ 'seq.buffer': true, 'transport.reset': true })).toEqual(run());
  });
});

describe('Labyrinth jacks', () => {
  it('carries 5 V a unit both ways, so a cable between two of its jacks carries the hardware’s volts', () => {
    for (const j of labyrinth.jacks) {
      if (j.dir === 'out') expect([j.id, j.gain]).toEqual([j.id, 5]);
      else if (j.dest) expect([j.id, j.amt]).toEqual([j.id, 0.2]);
    }
  });

  it('names each core signal and destination it uses, and leaves MIDI unmodelled', () => {
    expect(jack('j.seq1_cv')).toMatchObject({ dir: 'out', signal: 'lbSeq1' });
    expect(jack('j.eg2_trig')).toMatchObject({ dir: 'in', dest: 'lbEg2Trig' });
    expect(jack('j.vca_out')).toMatchObject({ dir: 'out', signal: 'lbOut' });
    expect(jack('j.midi')).toMatchObject({ dir: 'in', dest: null });
    expect(labyrinth.jacks).toHaveLength(32);
  });
});

describe('Labyrinth panel', () => {
  it('draws sixteen bit lamps, one for each bit of each sequencer', () => {
    const lamps = labyrinth.decor
      .filter((d): d is LedDecor => d.t === 'led')
      .flatMap((d) =>
        d.litWhen && typeof d.litWhen === 'object' && 'lab' in d.litWhen ? [d.litWhen] : []
      );
    expect(lamps).toEqual(
      [0, 1].flatMap((s) => [0, 1, 2, 3, 4, 5, 6, 7].map((bit) => ({ lab: s, bit })))
    );
  });

  it('tags the maker’s marks as brand', () => {
    const brand = labyrinth.decor
      .filter((d): d is TextDecor => d.t === 'text' && d.brand === true)
      .map((d) => d.text);
    expect(brand).toEqual(['LABYRINTH', 'PARALLEL GENERATIVE', 'ANALOG SYNTHESIZER', 'moog']);
  });
});

describe('Labyrinth on the app’s clock (f-own-sequencer)', () => {
  it('names RUN / STOP as its sequencer’s run control, a step a sixteenth', () => {
    expect(labyrinth.ownSequencer).toEqual({ run: 'transport.run', ppq: 4 });
    expect(labyrinth.tempo).toBe('clock.tempo');
  });

  it('makes TEMPO the app’s tempo at four steps a beat, both ways', () => {
    const map = labyrinth.tempoMap!;
    // 120 BPM is 8 steps a second: t = ln(16) / ln(100)
    const v = map.fromBpm(120);
    expect(v).toBeCloseTo((10 * Math.log(16)) / Math.log(100), 9);
    expect(map.toBpm(v)).toBe(120);
    expect(map.toBpm(0)).toBe(20);
  });
});
