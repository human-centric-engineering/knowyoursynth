/**
 * The lesson writer (`f-own-sequencer` t-289, `f-sound-specs` t-347): each step's text is its intro, a readout per
 * control it sets (with that control's note), a line per cable, then what to listen for. Run against real
 * definitions, the Crema's (a panel-mode control, readouts that only repeat the number) and the 0-COAST's (cables).
 *
 * @see scripts/app/sounds/lesson-writer.ts
 */
import { describe, expect, it } from 'vitest';
import { getSynthDef } from '@/lib/app/synths/defs';
import type { SynthDef } from '@/lib/app/synths/contract';
import {
  held,
  readout,
  writeSounds,
  type SoundSpec,
  type StepSpec,
} from '@/scripts/app/sounds/lesson-writer';

const defOf = (id: string): SynthDef => {
  const d = getSynthDef(id);
  if (!d) throw new Error(`no ${id}`);
  return d;
};
const crema = defOf('crema');
const coast = defOf('0-coast');

const sound = (steps: StepSpec[], extra: Partial<SoundSpec> = {}): SoundSpec => ({
  id: 'x-test',
  name: 'Test',
  ref: 'A test sound',
  artist: 'Test',
  tags: ['pad'],
  level: 1,
  blurb: 'A test.',
  how: 'A test.',
  bpm: 90,
  steps,
  context: {},
  tweaks: [],
  ...extra,
});
const whyOf = (def: SynthDef, st: StepSpec, extra?: Partial<SoundSpec>): string[] =>
  writeSounds(def, [sound([st], extra)])[0].steps[0].why.split('\n');

describe('readout', () => {
  it('prints a readout that only repeats the position once', () => {
    expect(readout(crema, 'tex_mix.volume', 8, {})).toBe('Texture Volume 8');
  });
  it('prints the position and what it does', () => {
    expect(readout(crema, 'tenv.amp.attack', 6, { 'tenv.sel': 'amp' })).toBe(
      'Texture Amp Env Attack 6 · 250 ms'
    );
  });
  it('prints a readout whose fmt is another unit every time, even where it equals the position', () => {
    const base = crema.controls.find((c) => c.id === 'tex_mix.volume');
    if (base?.kind !== 'cont') throw new Error('no Texture Volume knob');
    const semis = { ...base, id: 'x.semis', name: 'Semis', fmt: (v: number) => String(v * 2) };
    const def: SynthDef = { ...crema, controls: [semis] };
    expect(readout(def, 'x.semis', 0, {})).toBe('Semis 0');
    expect(readout(def, 'x.semis', 3, {})).toBe('Semis 3 · 6');
  });
  it('prints a readout whose fmt rounds the position, which matches it only at whole numbers', () => {
    const base = crema.controls.find((c) => c.id === 'tex_mix.volume');
    if (base?.kind !== 'cont') throw new Error('no Texture Volume knob');
    const semis = { ...base, id: 'x.st', name: 'Semis', fmt: (v: number) => String(Math.round(v)) };
    const def: SynthDef = { ...crema, controls: [semis] };
    expect(readout(def, 'x.st', 3.5, {})).toBe('Semis 3.5 · 4');
  });
  it('prints a negative position with a true minus, as the panel does', () => {
    const base = crema.controls.find((c) => c.id === 'tex_mix.volume');
    if (base?.kind !== 'cont') throw new Error('no Texture Volume knob');
    const semis = {
      ...base,
      id: 'x.semis',
      name: 'Semis',
      min: -5,
      fmt: (v: number) => `${v * 2} st`,
    };
    const def: SynthDef = { ...crema, controls: [semis] };
    expect(readout(def, 'x.semis', -2.5, {})).toBe('Semis \u22122.5 · -5 st');
  });
  it('keeps the plus of a knob either side of zero whose readout is only its position', () => {
    expect(readout(defOf('sub-37'), 'vcf.egAmt', 3.5, {})).toBe('FILTER EG AMT +3.5');
    expect(readout(defOf('sub-37'), 'vcf.egAmt', -3.5, {})).toBe('FILTER EG AMT \u22123.5');
    expect(readout(defOf('sub-37'), 'vcf.egAmt', 0, {})).toBe('FILTER EG AMT 0');
    // a position that prints as 0 has no plus
    expect(readout(defOf('sub-37'), 'vcf.egAmt', 0.004, {})).toBe('FILTER EG AMT 0');
  });
  it('says a switch is on, and a button lit', () => {
    expect(readout(defOf('behringer-odyssey'), 'vco2.sync', true, {})).toBe('VCO-2 SYNC on');
    expect(readout(defOf('teo-5'), 'osc2.saw', true, {})).toBe('OSC 2 SAW lit');
    expect(readout(defOf('teo-5'), 'osc2.saw', false, {})).toBe('OSC 2 SAW off');
  });
  it('names a control beside what the panel prints for it, in the name’s own brackets if it has some', () => {
    const pv = defOf('polivoks');
    expect(readout(pv, 'vcf.mode', 'band_pass', {})).toBe('Filter mode (ПФ / ФНЧ) Band-pass');
    const rel = pv.controls.find((c) => c.panelHint && /\)$/.test(c.name ?? ''));
    if (!rel?.name || !rel.panelHint) throw new Error('no bracketed Polivoks name');
    expect(readout(pv, rel.id, rel.def as number, {})).toContain(
      `${rel.name.slice(0, -1)}, ${rel.panelHint})`
    );
  });
  it('refuses a control the synth does not have', () => {
    expect(() => readout(crema, 'nope', 1, {})).toThrow('crema: no control nope');
  });
});

describe('writeSounds', () => {
  it('writes the intro, each readout with its note, and the Listen line', () => {
    expect(
      whyOf(crema, {
        title: 'Up',
        module: 'mixer',
        why: 'Texture up.',
        set: { 'tex_mix.volume': 8, 'tenv.sel': 'amp', 'tenv.amp.attack': 6 },
        notes: { 'tex_mix.volume': 'the strings in' },
        listen: 'strings.',
      })
    ).toEqual([
      'Texture up.',
      // a panel-mode control prints too, first: the page the hand must open before the faders it shows
      '- Texture envelope edited Amp Env',
      '- Texture Volume 8: the strings in',
      '- Texture Amp Env Attack 6 · 250 ms',
      '- Listen for: strings.',
    ]);
  });

  it('prints a panel-mode control as the page to open, and leaves out an empty intro and a missing Listen line', () => {
    expect(
      whyOf(crema, { title: 'Up', module: 'mixer', why: '', set: { 'tenv.sel': 'amp' } })
    ).toEqual(['- Texture envelope edited Amp Env']);
    expect(
      whyOf(crema, { title: 'Up', module: 'mixer', why: '', set: { 'tex_mix.volume': 8 } })
    ).toEqual(['- Texture Volume 8']);
  });

  it('refuses a note for a control the step prints no readout for', () => {
    const st = (notes: Record<string, string>): StepSpec => ({
      title: 'Up',
      module: 'mixer',
      why: 'Up.',
      set: { 'tex_mix.volume': 8, 'tenv.sel': 'amp' },
      notes,
    });
    expect(() => whyOf(crema, st({ 'ens.amount': 'x' }))).toThrow(
      'crema: x-test has a note for ens.amount'
    );
    // a panel-mode control has a readout, so it may have a note
    expect(whyOf(crema, st({ 'tenv.sel': 'the amp page' }))).toContain(
      '- Texture envelope edited Amp Env: the amp page'
    );
  });

  it('writes cable lines by the jacks’ names, unplugged before set and patched after', () => {
    expect(
      whyOf(coast, {
        title: 'Patch',
        module: 'patch',
        why: 'Swap.',
        unplug: [['j.vmath_out1', 'j.dynamics_cv']],
        set: { 'balance.amount': 0 },
        cables: [['j.square', 'j.balance_in']],
        listen: 'a square.',
      })
    ).toEqual([
      'Swap.',
      '- Unplug Voltage MATH OUT 1 from DYNAMICS CV',
      `- ${readout(coast, 'balance.amount', 0, {})}`,
      // BALANCE IN says which way already, so it is not BALANCE IN input
      '- Patch Oscillator SQUARE to BALANCE IN',
      '- Listen for: a square.',
    ]);
  });

  it('carries a riff’s transposition and the tutor’s mark, false included', () => {
    const st: StepSpec = { title: 'Up', module: 'mixer', why: 'Up.' };
    const out = writeSounds(crema, [sound([st], { transpose: -12, ai: false })])[0];
    expect(out.phrase.transpose).toBe(-12);
    expect(out.ai).toBe(false);
  });

  it('loops a held C4 unless the sound says otherwise', () => {
    const st: StepSpec = { title: 'Up', module: 'mixer', why: 'Up.', set: { 'tex_mix.volume': 8 } };
    expect(writeSounds(crema, [sound([st])])[0].phrase).toEqual({
      bpm: 90,
      loop: true,
      steps: held(),
    });
    const once = writeSounds(crema, [sound([st], { loop: false, riff: [[0, 48, 2]] })])[0];
    expect(once.phrase).toEqual({ bpm: 90, loop: false, steps: [[0, 48, 2]] });
  });

  it('refuses two sounds with one id', () => {
    const st: StepSpec = { title: 'Up', module: 'mixer', why: 'Up.' };
    expect(() => writeSounds(crema, [sound([st]), sound([st])])).toThrow(
      'crema: two sounds are x-test'
    );
  });
});
