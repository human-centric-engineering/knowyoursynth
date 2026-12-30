/**
 * The Jupiter-6's and Jupiter-8's KEY MODE (t-364). Both halves play the one panel (the owner's ruling): WHOLE is the
 * panel alone; SPLIT puts a copy below middle C as the engine's `layer.split`; DUAL (Jupiter-8) plays both on every
 * key. BALANCE fades one half, the Jupiter-8's PORTAMENTO UPPER ONLY glides the upper half alone, each half of a
 * split has its own share of the voices, HOLD holds notes (each half its own on the Jupiter-8), and the Jupiter-8's
 * arpeggio plays the lower half of a split. And the LFOs that the Jupiters' voices share (t-511, t-512).
 *
 * @see lib/app/synths/defs/jupiter-4.ts
 * @see lib/app/synths/defs/jupiter-8.ts
 * @see lib/app/synths/defs/jupiter-6.ts
 */
import { describe, expect, it } from 'vitest';
import type { ControlValues, EngineContext, EngineParams } from '@/lib/app/synths/contract';
import jupiter4 from '@/lib/app/synths/defs/jupiter-4';
import jupiter6 from '@/lib/app/synths/defs/jupiter-6';
import jupiter8 from '@/lib/app/synths/defs/jupiter-8';
import { render, rms, type Timed } from '@/tests/unit/lib/app/synths/audio/render';

const CTX: EngineContext = { wheel: 0, patched: {} };
const jp4 = (set: ControlValues = {}) => jupiter4.toEngine({ ...jupiter4.init, ...set }, CTX);
const jp8 = (set: ControlValues = {}) => jupiter8.toEngine({ ...jupiter8.init, ...set }, CTX);
const jp6 = (set: ControlValues = {}) => jupiter6.toEngine({ ...jupiter6.init, ...set }, CTX);

describe('Jupiter-8 KEY MODE', () => {
  const whole = jp8();
  const gain = whole.vca.gain ?? 1;

  it('plays the panel alone at WHOLE, the default, on all eight voices', () => {
    expect(jupiter8.init['kbd.keyMode']).toBe('whole');
    expect(whole.layer).toBeUndefined();
    expect(whole.poly).toMatchObject({ voices: 8, stack: 1 });
  });

  it('plays the panel on both halves of every key at DUAL, four notes, each half turned down', () => {
    const p = jp8({ 'kbd.keyMode': 'dual' });
    expect(p.layer).toBeDefined();
    expect(p.layer?.split).toBeUndefined();
    expect(p.poly).toMatchObject({ voices: 4, stack: 1 });
    expect(p.vca.gain).toBeCloseTo(gain * 0.75, 10);
    expect(p.layer?.vca.gain).toBeCloseTo(gain * 0.75, 10);
    // the lower half is the same patch as the upper
    expect(p.layer?.filter).toEqual(p.filter);
    expect(p.layer?.osc).toEqual(p.osc);
  });

  it('splits at middle C at SPLIT, eight notes across the keyboard, both halves at full level', () => {
    const p = jp8({ 'kbd.keyMode': 'split' });
    expect(p.layer?.split).toBe(60);
    expect(p.poly).toMatchObject({ voices: 8, stack: 1 });
    expect(p.vca.gain).toBeCloseTo(gain, 10);
    expect(p.layer?.vca.gain).toBeCloseTo(gain, 10);
  });

  it('keeps the wrapper settings at the top level only', () => {
    const p = jp8({ 'kbd.keyMode': 'split' });
    const layer: Record<string, unknown> = { ...p.layer };
    expect(layer.poly).toBeUndefined();
    expect(layer.arp).toBeUndefined();
    expect(layer.volume).toBeUndefined();
  });

  it('fades the upper half towards LOWER and the lower half towards UPPER with BALANCE', () => {
    const lowerWay = jp8({ 'kbd.keyMode': 'split', 'out.balance': -2.5 });
    expect(lowerWay.layer?.vca.gain).toBeCloseTo(gain, 10);
    expect(lowerWay.vca.gain).toBeCloseTo(gain * 0.5, 10);
    const upperWay = jp8({ 'kbd.keyMode': 'split', 'out.balance': 5 });
    expect(upperWay.vca.gain).toBeCloseTo(gain, 10);
    expect(upperWay.layer?.vca.gain).toBeCloseTo(0, 10);
  });

  it('leaves WHOLE as it was whatever BALANCE says', () => {
    expect(jp8({ 'out.balance': 5 })).toEqual(whole);
  });

  it('glides the upper half alone with PORTAMENTO UPPER ONLY, and both with ON', () => {
    const upper = jp8({ 'kbd.keyMode': 'split', 'glide.mode': 'upper', 'glide.time': 5 });
    expect(upper.glide.time).toBeGreaterThan(0);
    expect(upper.layer?.glide.time).toBe(0);
    const on = jp8({ 'kbd.keyMode': 'split', 'glide.mode': 'on', 'glide.time': 5 });
    expect(on.layer?.glide.time).toBe(on.glide.time);
  });

  it('gives each half of a split four voices, and the arpeggio to the lower half', () => {
    const p = jp8({ 'kbd.keyMode': 'split', 'arp.mode': 'up' });
    expect(p.layer?.voices).toBe(4);
    expect(p.arp).toMatchObject({ on: true, below: true });
    expect(jp8({ 'kbd.keyMode': 'dual', 'arp.mode': 'up' }).arp?.below).toBeUndefined();
  });

  it('holds the notes with HOLD and the arpeggio off, and latches the arpeggio with it on', () => {
    expect(jp8({ 'kbd.holdUpper': true }).poly?.hold).toBe(true);
    expect(jp8({ 'kbd.holdLower': true }).poly?.hold).toBe(true);
    const arp = jp8({ 'kbd.holdUpper': true, 'arp.mode': 'up' });
    expect(arp.poly?.hold).toBe(false);
    expect(arp.arp?.hold).toBe(true);
  });

  it('holds the notes with an arpeggio mode lit but the clock at EXT, where the arpeggio does not run', () => {
    const ext = jp8({ 'kbd.holdLower': true, 'arp.mode': 'up', 'arp.clock': 'ext' });
    expect(ext.arp?.on).toBe(false);
    expect(ext.poly?.hold).toBe(true);
    const split = jp8({
      'kbd.keyMode': 'split',
      'kbd.holdLower': true,
      'arp.mode': 'up',
      'arp.clock': 'ext',
    });
    expect(split.layer?.hold).toBe(true);
  });

  it('holds each half of a split by its own HOLD button', () => {
    const upper = jp8({ 'kbd.keyMode': 'split', 'kbd.holdUpper': true });
    expect(upper.poly?.hold).toBe(true);
    expect(upper.layer?.hold).toBe(false);
    const lower = jp8({ 'kbd.keyMode': 'split', 'kbd.holdLower': true });
    expect(lower.poly?.hold).toBe(false);
    expect(lower.layer?.hold).toBe(true);
    // with the arpeggio on, HOLD LOWER latches the arpeggio on the lower half instead
    const latched = jp8({ 'kbd.keyMode': 'split', 'kbd.holdLower': true, 'arp.mode': 'up' });
    expect(latched.arp?.hold).toBe(true);
    expect(latched.layer?.hold).toBe(false);
    expect(jp8({ 'kbd.keyMode': 'split', 'kbd.holdUpper': true, 'arp.mode': 'up' }).arp?.hold).toBe(
      false
    );
  });

  it('stacks a half’s four voices with UNISON', () => {
    expect(jp8({ 'assign.mode': 'unison' }).poly).toMatchObject({ voices: 8, stack: 8 });
    expect(jp8({ 'kbd.keyMode': 'split', 'assign.mode': 'unison' }).poly).toMatchObject({
      voices: 8,
      stack: 4,
    });
    expect(jp8({ 'kbd.keyMode': 'dual', 'assign.mode': 'unison' }).poly).toMatchObject({
      voices: 4,
      stack: 4,
    });
  });
});

describe('Jupiter-6 KEY MODE', () => {
  const whole = jp6();
  const gain = whole.vca.gain ?? 1;

  it('plays the panel alone at WHOLE, the default', () => {
    expect(jupiter6.init['kbd.keyMode']).toBe('whole');
    expect(whole.layer).toBeUndefined();
    expect(whole.poly).toMatchObject({ voices: 6 });
  });

  it.each(['split1', 'split2'])(
    'splits at middle C at %s, the six voices across the keyboard',
    (mode) => {
      const p = jp6({ 'kbd.keyMode': mode });
      expect(p.layer?.split).toBe(60);
      expect(p.poly).toMatchObject({ voices: 6, stack: 1 });
      expect(p.layer?.filter).toEqual(p.filter);
      expect(p.vca.gain).toBeCloseTo(gain, 10);
    }
  );

  it('gives the lower half four voices at SPLIT-1 and two at SPLIT-2', () => {
    expect(jp6({ 'kbd.keyMode': 'split1' }).layer?.voices).toBe(4);
    expect(jp6({ 'kbd.keyMode': 'split2' }).layer?.voices).toBe(2);
  });

  it('holds the notes with HOLD and the arpeggio off, on both halves of a split', () => {
    expect(jp6({ 'arp.hold': true }).poly?.hold).toBe(true);
    expect(jp6({ 'arp.hold': true, 'arp.up': true }).poly?.hold).toBe(false);
    const p = jp6({ 'kbd.keyMode': 'split1', 'arp.hold': true });
    expect(p.poly?.hold).toBe(true);
    expect(p.layer?.hold).toBe(true);
  });

  it('fades one half with BALANCE', () => {
    const p = jp6({ 'kbd.keyMode': 'split1', 'out.balance': -5 });
    expect(p.vca.gain).toBeCloseTo(0, 10);
    expect(p.layer?.vca.gain).toBeCloseTo(gain, 10);
  });

  it('stacks three a half with SOLO UNISON when split', () => {
    const solo = { 'voice.solo': true, 'voice.assign': 'unison' };
    expect(jp6(solo).poly).toMatchObject({ voices: 6, stack: 6, mono: true });
    expect(jp6({ ...solo, 'kbd.keyMode': 'split1' }).poly).toMatchObject({ voices: 6, stack: 3 });
  });

  it('reads BALANCE as a level either side of centre', () => {
    const c = jupiter6.controls.find((x) => x.id === 'out.balance');
    if (!c || c.kind !== 'cont' || !c.fmt) throw new Error('no BALANCE readout');
    expect(c.fmt(0)).toBe('centre');
    expect(c.fmt(-2.5)).toBe('lower 50 %');
    expect(c.fmt(5)).toBe('upper 100 %');
  });
});

describe('the Jupiter-6’s LFOs (t-511)', () => {
  it('are one each for every voice, on both halves of a split', () => {
    const p = jp6({ 'kbd.keyMode': 'split1' });
    for (const half of [p, p.layer])
      expect(half).toMatchObject({
        lfo: { common: true, keySync: false },
        lfo2: { common: true, keySync: false },
      });
  });
});

describe('the Jupiter-4’s and Jupiter-8’s LFOs (t-512)', () => {
  const common = { common: true, keySync: false };

  it('are one each for every voice, on both halves of the Jupiter-8’s SPLIT and DUAL', () => {
    expect(jp4()).toMatchObject({ lfo: common });
    expect(jp8()).toMatchObject({ lfo: common, lfo2: common });
    for (const keyMode of ['split', 'dual']) {
      const p = jp8({ 'kbd.keyMode': keyMode });
      for (const half of [p, p.layer]) expect(half).toMatchObject({ lfo: common, lfo2: common });
    }
  });

  /** How far two held notes, started half an LFO cycle apart, fall between their loudest and quietest 20 ms. */
  const dip = (p: EngineParams): number => {
    const cycle = Math.round(48000 / p.lfo.rate);
    const events: Timed[] = [
      [0, { type: 'noteOn', n: 60 }],
      [cycle / 2, { type: 'noteOn', n: 67 }],
    ];
    const { out } = render(p, { len: 4 * cycle, events });
    const windows: number[] = [];
    for (let at = cycle; at + 960 <= out.length; at += 960) windows.push(rms(out, at, at + 960));
    return Math.min(...windows) / Math.max(...windows);
  };
  /** The same patch with an LFO to each voice, each starting with its note. */
  const free = (p: EngineParams): EngineParams => ({
    ...p,
    lfo: { ...p.lfo, common: undefined, keySync: true },
  });

  // a square LFO shutting the VCA: voices on one phase fall away together, and on phases of their own fill each other’s gaps
  it.each([
    [
      'Jupiter-4',
      jupiter4.toEngine(
        {
          ...jupiter4.init,
          'lfo.waveform': 'square',
          'lfo.rate': 5.5,
          'bend.vca': 'lfo',
          'bend.lfoMod': 10,
        },
        { ...CTX, wheel: 1 }
      ),
    ],
    ['Jupiter-8', jp8({ 'lfo.wave': 'square', 'lfo.rate': 7, 'vca.lfo': 3 })],
  ] as const)('move the voices of a %s chord on one phase, however late one starts', (_n, p) => {
    expect(dip(p)).toBeLessThan(0.25);
    expect(dip(free(p))).toBeGreaterThan(0.4);
  });
});

describe('the split point the player moves (t-372)', () => {
  const MOVED: EngineContext = { ...CTX, split: 53 };

  it.each([
    ['Jupiter-6 SPLIT-1', jupiter6, 'split1'],
    ['Jupiter-6 SPLIT-2', jupiter6, 'split2'],
    ['Jupiter-8 SPLIT', jupiter8, 'split'],
  ] as const)('%s splits at middle C until moved, then at the key pressed', (_n, def, mode) => {
    const v = { ...def.init, 'kbd.keyMode': mode };
    expect(def.toEngine(v, CTX).layer?.split).toBe(60);
    expect(def.toEngine(v, MOVED).layer?.split).toBe(53);
  });

  it('has no split at WHOLE, or in the Jupiter-8’s DUAL, wherever the point was moved', () => {
    expect(jupiter6.toEngine(jupiter6.init, MOVED).layer).toBeUndefined();
    expect(
      jupiter8.toEngine({ ...jupiter8.init, 'kbd.keyMode': 'dual' }, MOVED).layer?.split
    ).toBeUndefined();
  });

  it.each([
    ['Jupiter-6', jupiter6, ['split1', 'split2']],
    ['Jupiter-8', jupiter8, ['split']],
  ] as const)(
    'the %s names its KEY MODE split buttons as what moves it, from middle C',
    (_n, def, on) => {
      expect(def.performance?.split).toEqual({ control: 'kbd.keyMode', on, at: 60 });
      const keyMode = def.controls.find((c) => c.id === 'kbd.keyMode');
      const values = keyMode?.type === 'select' ? keyMode.options.map((o) => o.v) : [];
      expect(values).toEqual(expect.arrayContaining([...on]));
      expect(keyMode?.help).toMatch(/press a key to move the split/);
      expect(keyMode?.help).not.toMatch(/stays at middle C/);
    }
  );
});
