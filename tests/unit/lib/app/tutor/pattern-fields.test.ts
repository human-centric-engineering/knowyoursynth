/**
 * What `propose_pattern` can write of a pattern (t-441): every field `PatternSchema` has is either made by an edit here
 * or in `LEFT_OUT` with a reason. The fields come from the schema itself, so one added to it fails this until the tool
 * writes it or the list says why not.
 *
 * @see lib/app/tutor/pattern-edit.ts · lib/app/sequencer/pattern.ts
 */
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { PatternSchema } from '@/lib/app/sequencer/pattern';
import { applyPatternEdit, LEFT_OUT, PatternEditSchema } from '@/lib/app/tutor/pattern-edit';
import { synth } from '@/tests/helpers/tutor';

type Json = Record<string, unknown>;
const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null;

/** Each field's path; the kinds a condition can be count as fields too. */
function schemaPaths(node: unknown, at: string[] = []): string[] {
  if (!isObject(node)) return [];
  const any = [node.anyOf, node.oneOf, node.allOf].flatMap((x) => (Array.isArray(x) ? x : []));
  const own = isObject(node.properties)
    ? Object.entries(node.properties).flatMap(([key, child]) => [
        [...at, key].join('.'),
        ...(key === 't' && isObject(child) ? [[...at, `t=${String(child.const)}`].join('.')] : []),
        ...schemaPaths(child, [...at, key]),
      ])
    : [];
  return [...own, ...schemaPaths(node.items, at), ...any.flatMap((x) => schemaPaths(x, at))];
}

function valuePaths(v: unknown, at: string[] = []): string[] {
  if (Array.isArray(v)) return v.flatMap((x) => valuePaths(x, at));
  if (!isObject(v)) return [];
  return Object.entries(v).flatMap(([key, child]) => [
    [...at, key].join('.'),
    ...(key === 't' ? [[...at, `t=${String(child)}`].join('.')] : []),
    // Keyed by control, not by field.
    ...(key === 'mod' ? [] : valuePaths(child, [...at, key])),
  ]);
}

/** Every setting away from a blank pattern's own, so a field counts only when the edit reached it. */
const EVERYTHING = {
  start: 'blank',
  length: 8,
  stepSize: '1/8',
  bpm: 90,
  loop: false,
  direction: 'reverse',
  swing: 60,
  transpose: 2,
  root: 3,
  scale: 'minor',
  partB: 'copy',
  chain: 'AAB',
  steps: [
    {
      step: 1,
      notes: [{ note: 40, gate: 1, velocity: 0.6, nudge: 0.1 }],
      accent: true,
      slide: true,
      ratchet: 2,
      probability: 0.5,
      condition: '1:4',
    },
    ...['first', 'notFirst', 'fill', 'notFill'].map((condition, i) => ({
      step: i + 2,
      notes: [{ note: 40, gate: 1 }],
      condition,
    })),
  ],
  lanes: [{ control: 'filter.cutoff', ramp: { from: -2, to: 2 } }],
  fx: {
    drive: { amount: 0.2, tone: 0.5 },
    chorus: { rate: 0.2, depth: 0.5 },
    delay: { time: 0.2, feedback: 0.5, mix: 0.2 },
    reverb: { size: 0.2, mix: 0.5 },
  },
};

describe('every field of a pattern', () => {
  const fields = [...new Set(schemaPaths(z.toJSONSchema(PatternSchema, { io: 'input' })))];
  const make = (edit: unknown) => {
    const r = applyPatternEdit(null, PatternEditSchema.parse(edit), synth('model-d'));
    if (!r.ok) throw new Error(JSON.stringify(r.problems));
    return r.pattern;
  };
  const all = make(EVERYTHING);

  it('is read from the schema, down to a note and an effect', () => {
    expect(fields).toEqual(
      expect.arrayContaining(['version', 'parts.steps.notes.nudge', 'fx.delay.time', 'lanes'])
    );
  });

  it('is written by propose_pattern, or left out with a reason', () => {
    const written = new Set(valuePaths(all));
    const missing = fields.filter((f) => !written.has(f) && !(f in LEFT_OUT));
    expect(missing).toEqual([]);
  });

  it('is changed by the edit, not only there: each setting differs from a blank pattern', () => {
    const blank: Json = { ...make({ start: 'blank' }) };
    const same = Object.entries(all).filter(
      ([key, v]) => !(key in LEFT_OUT) && JSON.stringify(v) === JSON.stringify(blank[key])
    );
    expect(same.map(([key]) => key)).toEqual([]);
  });

  it('is left out only where the schema has it, and with a reason', () => {
    for (const [field, reason] of Object.entries(LEFT_OUT)) {
      expect(fields).toContain(field);
      expect(reason.length).toBeGreaterThan(10);
    }
  });
});
