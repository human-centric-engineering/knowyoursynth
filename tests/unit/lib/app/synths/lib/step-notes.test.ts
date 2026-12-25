/**
 * A lesson step's text taken apart for the lesson card (`f-lesson-beside` t-457).
 *
 * @see lib/app/synths/lib/step-notes.ts
 */

import { describe, expect, it } from 'vitest';
import { presetStepNotes, stepNotes } from '@/lib/app/synths/lib/step-notes';
import { defaultPatchSound } from '@/lib/app/synths/default-patch';
import { controlMap, displayName, formatValue } from '@/lib/app/synths/lib/patch';
import { getSynthDef } from '@/lib/app/synths/defs';
import type { PresetStep, SynthDef } from '@/lib/app/synths/contract';

const need = (id: string): SynthDef => {
  const d = getSynthDef(id);
  if (!d) throw new Error(`${id} is not registered`);
  return d;
};
const def = need('model-d');
const cm = controlMap(def);
const step = (why: string, more: Partial<PresetStep> = {}): PresetStep => ({
  title: 'A step',
  module: 'filter',
  why,
  ...more,
});
/** A control's name and value as the panel prints them. */
const said = (id: string, v: number | string | boolean) => {
  const c = cm[id];
  if (!c) throw new Error(`${id} is not a control`);
  return `${displayName(def, c)} ${formatValue(c, v)}`;
};

describe('stepNotes', () => {
  it('puts what a line says of a control under that control, and the rest in the text', () => {
    const set = { 'filter.cutoff': -2, 'filter.emphasis': 4 };
    const why = [
      'A low filter keeps the lows.',
      `- ${said('filter.cutoff', -2)}: most of the buzz goes`,
      `- ${said('filter.emphasis', 4)}`,
      '- Listen for: a dark tone.',
    ].join('\n');
    expect(stepNotes(def, step(why, { set }), set)).toEqual({
      text: 'A low filter keeps the lows.',
      notes: { 'filter.cutoff': 'Most of the buzz goes' },
      listen: 'a dark tone.',
    });
  });

  it('leaves a line that names something else, or another value, as it was written', () => {
    const set = { 'filter.cutoff': -2 };
    const lines = [
      `- ${said('filter.emphasis', 4)}: a peak`,
      `- ${said('filter.cutoff', 3)}: bright`,
    ];
    const { text, notes } = stepNotes(def, step(lines.join('\n'), { set }), set);
    expect(text).toBe(lines.join('\n'));
    expect(notes).toEqual({});
  });

  it('knows a control by the words of its name in another order', () => {
    const set = { 'mix.osc1': 7 };
    const { text, notes } = stepNotes(
      def,
      step('- Osc 1 VOLUME 7: the body of the note', { set }),
      set
    );
    expect(text).toBe('');
    expect(notes).toEqual({ 'mix.osc1': 'The body of the note' });
  });

  it('drops a line that is only one of the step’s cables, and keeps one that is not', () => {
    const [from] = def.jacks.filter((j) => j.dir === 'out');
    const [into, other] = def.jacks.filter((j) => j.dir === 'in');
    const called = (j: (typeof def.jacks)[number]) => j.name ?? j.label;
    const kept = `- Unplug ${called(from)} from ${called(other)}`;
    const why = [`- Patch ${called(from)} to ${called(into)}`, kept].join('\n');
    const { text } = stepNotes(def, step(why, { cables: [[from.id, into.id]] }), {});
    expect(text).toBe(kept);
  });

  it('says how to set a control by hand, without the value printed beside it', () => {
    const d = defaultPatchSound(def);
    const k = d.steps.findIndex((s) => 'ctl.tune' in (s.set ?? {}));
    expect(presetStepNotes(def, d, k)?.notes['ctl.tune']).toBe('Straight up, at 12 o’clock');
    expect(presetStepNotes(def, d, 99)).toBeNull();
  });
});
