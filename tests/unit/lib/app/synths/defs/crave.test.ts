/**
 * Behringer CRAVE definition tests (t-419): what is the CRAVE's own on top of the voice it shares with the Moog
 * Mother-32 (`mother-32-kit.ts`, which `mother-32.test.ts` pins control by control): the reverse saw, the SUSTAIN
 * level, the arpeggiator, its shorter ranges, the extra sockets, the maker's marks.
 *
 * @see lib/app/synths/defs/crave.ts
 */
import { describe, expect, it } from 'vitest';
import type { ControlValues, EngineContext } from '@/lib/app/synths/contract';
import crave from '@/lib/app/synths/defs/crave';
import m32 from '@/lib/app/synths/defs/mother-32';
import { engineOf } from '@/lib/app/synths/lib/predict';
import { render, rms } from '@/tests/unit/lib/app/synths/audio/render';

const CTX: EngineContext = { wheel: 0, patched: {} };
const run = (set: ControlValues = {}) => crave.toEngine({ ...crave.init, ...set }, CTX);

describe('CRAVE voice', () => {
  it('has every control and jack of the Mother-32, under the same ids', () => {
    const ids = new Set([...crave.controls, ...crave.jacks].map((x) => x.id));
    for (const x of [...m32.controls, ...m32.jacks]) expect(ids.has(x.id), x.id).toBe(true);
  });

  it('plays a reverse saw where the Mother-32 plays a sawtooth', () => {
    expect(run().osc[0].mix).toEqual({ rsaw: 0.8 });
    expect(run({ 'vco.wave': 'pulse' }).osc[0].mix).toEqual({ pulse: 0.75 });
  });

  it('runs its own ranges: 5 to 95 % width, 2 ms to 3 s attack, 2 ms to 5 s decay', () => {
    expect(run({ 'vco.pw': 0 }).osc[0].pw).toBeCloseTo(0.05, 10);
    expect(run({ 'eg.attack': 0 }).env1.a).toBeCloseTo(0.002, 10);
    expect(run({ 'eg.attack': 10 }).env1.a).toBeCloseTo(3, 10);
    expect(run({ 'eg.decay': 10 }).env1.d).toBeCloseTo(5, 10);
  });

  it('holds at the SUSTAIN level with the switch ON, and at nothing with it OFF', () => {
    expect(run({ 'eg.sustain_level': 4 }).env1.s).toBeCloseTo(0.4, 10);
    expect(run({ 'eg.sustain_level': 4, 'eg.sustain': 'off' }).env1.s).toBe(0);
  });

  it('arpeggiates upwards at TEMPO with ARP on, and keeps the chord when latched', () => {
    expect(run().arp).toBeUndefined();
    expect(run().poly).toBeUndefined();
    expect(run({ 'arp.on': 'on' }).poly).toEqual({ voices: 1, stack: 1, mono: true });
    expect(run({ 'arp.on': 'on' }).arp).toMatchObject({ on: true, hold: false, mode: 'up' });
    expect(run({ 'arp.on': 'on' }).arp?.bpm).toBeCloseTo(120, 8);
    expect(run({ 'arp.on': 'latch' }).arp).toMatchObject({ on: true, hold: true });
  });

  it('leaves ARP out while a cable in ENV GATE plays the envelope, so ARP does not silence it', () => {
    const p = crave.toEngine(
      { ...crave.init, 'arp.on': 'on' },
      { wheel: 0, patched: { 'j.gate_in': true } }
    );
    expect(p.arp).toBeUndefined();
    expect(p.poly).toBeUndefined();
  });

  it('keeps the LFO running between arpeggio notes, unless a cable moves its rate', () => {
    expect(run({ 'arp.on': 'on' }).lfo.common).toBe(true);
    expect(run().lfo.common).toBeUndefined();
    const patched = crave.toEngine(
      { ...crave.init, 'arp.on': 'on' },
      { wheel: 0, patched: { 'j.lfo_rate': true } }
    );
    expect(patched.lfo.common).toBeUndefined();
  });
});

describe('CRAVE VC mixer', () => {
  it('stays where VC MIX is with a cable that carries nothing in its control input', () => {
    // ASSIGN carries nothing here, so VC MIX fully left must leave the output, and so the amplifier, at 0 V
    const quiet = render(
      engineOf(
        crave,
        crave.init,
        [
          { from: 'j.assign', to: 'j.vcmix_ctrl' },
          { from: 'j.vcmix_out', to: 'j.vca_cv' },
        ],
        0
      ),
      { len: 24000, events: [] }
    ).out;
    expect(rms(quiet)).toBeLessThan(1e-4);
  });
});

describe('CRAVE panel', () => {
  it('adds PHONES, which carries the sound, and MIDI OUT and ASSIGN, which are not modelled', () => {
    expect(crave.jacks).toHaveLength(35);
    const jack = (id: string) => crave.jacks.find((j) => j.id === id);
    expect(jack('j.phones')).toMatchObject({ dir: 'out' });
    expect(jack('j.phones')).not.toMatchObject({ signal: null });
    expect(jack('j.midi_out')).toMatchObject({ dir: 'out', signal: null });
    expect(jack('j.assign')).toMatchObject({ dir: 'out', signal: null });
  });

  it('maps REC to the app’s recording, and PLAY/STOP to its transport', () => {
    expect(crave.seqButtons).toMatchObject({ 'seq.rec': 'record', 'seq.run': 'run' });
    expect(crave.year).toBe(2019);
  });

  it('tags the maker’s marks as brand', () => {
    const brand = crave.decor.filter((d) => d.brand).map((d) => (d.t === 'text' ? d.text : d.t));
    expect(brand).toEqual(['CRAVE', 'logo']);
  });
});
