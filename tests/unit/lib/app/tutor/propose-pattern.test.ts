/**
 * `propose_pattern` and `get_pattern` (t-84): a pattern for the sequencer, new or an edit to the open one, made with
 * `applyPatternEdit` and held to `PatternSchema`; and the open pattern as the model reads it. A proposal that fails
 * never leaves the server as one: the result is a refusal with no data, naming the step or setting. Each refusal test
 * asserts both, so it fails if the check behind it is removed and the proposal goes through.
 *
 * @see lib/app/tutor/propose-pattern.ts · lib/app/tutor/get-pattern.ts · lib/app/tutor/pattern-edit.ts
 */
import { describe, expect, it } from 'vitest';
import { GetPatternCapability } from '@/lib/app/tutor/get-pattern';
import {
  applyPatternEdit,
  PatternEditSchema,
  summarisePattern,
} from '@/lib/app/tutor/pattern-edit';
import { ProposePatternCapability } from '@/lib/app/tutor/propose-pattern';
import { MAX_LANES, type Pattern } from '@/lib/app/sequencer/pattern';
import type { CapabilityContext } from '@/lib/orchestration/capabilities/types';
import { panelContext, synth, testPage, testPattern } from '@/tests/helpers/tutor';

const tool = new ProposePatternCapability();
const read = new GetPatternCapability();
const modelD = synth('model-d');
const open = testPattern();
const withPattern = (pattern?: Pattern) => panelContext(modelD, { pattern });
const ctx = withPattern(open);
const noPanel: CapabilityContext = { userId: 'user-1', agentId: 'agent-tutor' };

const propose = (args: Record<string, unknown>, c: CapabilityContext = ctx) =>
  tool.execute(tool.validate(args), c);

/** The pattern a proposal makes from `basis`, as the tutor panel makes it again from the result. */
function made(edit: unknown, basis: Pattern | null = open): Pattern {
  const r = applyPatternEdit(basis, PatternEditSchema.parse(edit), modelD);
  if (!r.ok) throw new Error(JSON.stringify(r.problems));
  return r.pattern;
}

async function expectRefused(
  args: Record<string, unknown>,
  code: string,
  named: string[],
  c: CapabilityContext = ctx
) {
  const result = await propose(args, c);
  expect(result.success).toBe(false);
  expect(result.data).toBeUndefined();
  expect(result.error?.code).toBe(code);
  for (const n of named) expect(result.error?.message).toContain(n);
}

describe('propose_pattern: a good proposal', () => {
  it('edits the open pattern: the steps it lists are written, every other step and setting stays', async () => {
    const args = {
      start: 'open',
      swing: 60,
      steps: [
        { step: 13, notes: [{ note: 43, gate: 1 }], accent: true },
        { step: 15, notes: [{ note: 46, gate: 0.5, velocity: 0.6 }], ratchet: 2 },
      ],
    };
    const result = await propose(args);
    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({ length: 16, written: 2, edit: { start: 'open' } });

    const p = made(result.data?.edit);
    const steps = p.parts[0].steps;
    expect(p.swing).toBe(60);
    expect(p.bpm).toBe(100);
    expect(steps[0]).toEqual(open.parts[0].steps[0]);
    expect(steps[8]).toEqual(open.parts[0].steps[8]);
    expect(steps[12]).toEqual({ on: true, notes: [{ note: 43, gate: 1 }], accent: true });
    expect(steps[14]).toEqual({
      on: true,
      notes: [{ note: 46, gate: 0.5, velocity: 0.6 }],
      ratchet: 2,
    });
  });

  it('writes a new pattern from blank, with no panel at all (an eval run sends none)', async () => {
    const result = await propose(
      {
        start: 'blank',
        length: 8,
        bpm: 128,
        steps: [1, 3, 5, 7].map((step) => ({ step, notes: [{ note: 36, gate: 1 }] })),
      },
      noPanel
    );
    expect(result.success).toBe(true);
    const p = made(result.data?.edit, null);
    expect(p.parts[0].steps).toHaveLength(8);
    expect(p.bpm).toBe(128);
    expect(p.parts[0].steps.map((s) => s.notes.length)).toEqual([1, 0, 1, 0, 1, 0, 1, 0]);
  });

  it("keeps a replaced step's condition and mod lane values, which the edit does not name", async () => {
    const base: Pattern = structuredClone(open);
    base.lanes = ['cutoff'];
    base.parts[0].steps[8] = {
      ...base.parts[0].steps[8],
      condition: { t: 'ab', a: 1, b: 2 },
      mod: { cutoff: 3 },
    };
    const result = await propose(
      { start: 'open', steps: [{ step: 9, notes: [{ note: 50, gate: 1 }] }] },
      withPattern(base)
    );
    expect(result.success).toBe(true);
    expect(made(result.data?.edit, base).parts[0].steps[8]).toEqual({
      on: true,
      notes: [{ note: 50, gate: 1 }],
      condition: { t: 'ab', a: 1, b: 2 },
      mod: { cutoff: 3 },
    });
  });

  it('lengthens the open pattern with rests, and then writes past the old end', async () => {
    const result = await propose({
      start: 'open',
      length: 32,
      steps: [{ step: 25, notes: [{ note: 40, gate: 1 }] }],
    });
    expect(result.success).toBe(true);
    const p = made(result.data?.edit);
    expect(p.parts[0].steps).toHaveLength(32);
    expect(p.parts[0].steps[24].notes).toEqual([{ note: 40, gate: 1 }]);
    expect(p.parts[0].steps[20]).toEqual({ on: true, notes: [] });
  });
});

describe('propose_pattern: refusals the model can act on', () => {
  it('refuses a step past the end, naming the step and the length', () =>
    expectRefused(
      { start: 'open', steps: [{ step: 17, notes: [{ note: 40, gate: 1 }] }] },
      'invalid_proposal',
      ['Step 17 is past the end', 'has 16 steps', 'set length']
    ));

  it('refuses a part the pattern does not have', () =>
    expectRefused(
      { start: 'open', steps: [{ step: 1, part: 'B', notes: [{ note: 40, gate: 1 }] }] },
      'invalid_proposal',
      ['no part B']
    ));

  it('refuses a step listed twice', () =>
    expectRefused(
      {
        start: 'open',
        steps: [
          { step: 3, notes: [{ note: 40, gate: 1 }] },
          { step: 3, notes: [{ note: 41, gate: 1 }] },
        ],
      },
      'invalid_proposal',
      ['Step 3 of part A is listed twice']
    ));

  it('refuses an edit to the open pattern when none is open, and says to start from blank', () =>
    expectRefused(
      { start: 'open', steps: [{ step: 1, notes: [{ note: 40, gate: 1 }] }] },
      'no_pattern',
      ['No pattern is open', 'blank'],
      withPattern(undefined)
    ));

  it('refuses an edit with nothing in it, which is also what a call cut off arrives as', () =>
    expectRefused({ start: 'open' }, 'empty_proposal', ['empty', 'cut off']));

  it('refuses an edit that changes nothing', () =>
    expectRefused(
      { start: 'open', bpm: 100, steps: [{ step: 1, notes: [{ note: 36, gate: 2 }] }] },
      'no_change',
      ['changes nothing']
    ));

  it('refuses a pattern that plays nothing', () =>
    expectRefused({ start: 'blank', length: 8 }, 'empty_pattern', ['plays nothing']));

  it('refuses a pattern whose every note has no chance of playing', () =>
    expectRefused(
      {
        start: 'blank',
        length: 8,
        steps: [{ step: 1, notes: [{ note: 36, gate: 1 }], probability: 0 }],
      },
      'empty_pattern',
      ['plays nothing']
    ));

  it('refuses a note outside MIDI, a gate past the longest, and an unknown field at the schema', () => {
    // The dispatcher turns these into the refusal the model reads, before `execute`.
    expect(() =>
      tool.validate({ start: 'open', steps: [{ step: 1, notes: [{ note: 40, gate: 1000 }] }] })
    ).toThrow();
    expect(() =>
      tool.validate({ start: 'blank', steps: [{ step: 1, notes: [{ note: 200, gate: 1 }] }] })
    ).toThrow();
    expect(() => tool.validate({ start: 'blank', chain: [0, 1] })).toThrow();
  });
});

const mods = (p: Pattern, id: string, part = 0) => p.parts[part].steps.map((x) => x.mod?.[id]);
const pitches = (p: Pattern, part = 0) => p.parts[part].steps.map((x) => x.notes[0]?.note ?? null);
const G = { note: 43, gate: 1 };

describe('propose_pattern: parts, chain and conditions (t-441)', () => {
  it('adds part B from A as just written, varies it, and plays the chain', async () => {
    const result = await propose({
      start: 'open',
      partB: 'copy',
      chain: 'AAAB',
      steps: [
        { step: 5, notes: [G] },
        { step: 16, part: 'B', notes: [{ note: 46, gate: 0.5 }] },
      ],
    });
    expect(result.data).toMatchObject({ chain: 'AAAB', written: 2 });
    const p = made(result.data?.edit);
    expect(p.chain).toEqual([0, 0, 0, 1]);
    expect(p.parts[1].steps[4].notes).toEqual([G]);
    expect(p.parts[1].steps[15].notes).toEqual([{ note: 46, gate: 0.5 }]);
    expect(p.parts[0].steps[15].notes).toEqual([]);
  });

  it('plays A then B when a new B comes with no chain, and A alone once B is taken off', () => {
    const two = made({ start: 'open', partB: 'blank' });
    expect(two.chain).toEqual([0, 1]);
    expect(two.parts[1].steps.every((x) => x.notes.length === 0)).toBe(true);
    const chained = made({ start: 'open', chain: 'AAB' }, two);
    expect(made({ start: 'open', partB: 'copy' }, chained).chain).toEqual([0, 0, 1]);
    const one = made({ start: 'open', partB: 'remove' }, chained);
    expect(one.parts).toHaveLength(1);
    expect(one.chain).toEqual([0]);
  });

  it('refuses a chain through a part there is not, and removing a B there is not', async () => {
    await expectRefused({ start: 'open', chain: 'AB' }, 'invalid_proposal', ['chain']);
    await expectRefused({ start: 'open', partB: 'remove' }, 'invalid_proposal', ['no part B']);
  });

  it('refuses a pattern whose only notes are in a part the chain never plays', () =>
    expectRefused(
      { start: 'blank', partB: 'blank', chain: 'A', steps: [{ step: 1, part: 'B', notes: [G] }] },
      'empty_pattern',
      ['a part the chain plays']
    ));

  it.each([
    ['1:4', { t: 'ab', a: 1, b: 4 }],
    ['first', { t: 'first' }],
    ['notFirst', { t: 'notFirst' }],
    ['fill', { t: 'fill' }],
    ['notFill', { t: 'notFill' }],
  ])('sets the condition %s and leaves the notes, and "always" takes it off', (text, condition) => {
    const p = made({ start: 'open', steps: [{ step: 9, condition: text }] });
    expect(p.parts[0].steps[8]).toEqual({ ...open.parts[0].steps[8], condition });
    const off = made({ start: 'open', steps: [{ step: 9, condition: 'always' }] }, p);
    expect(off.parts[0].steps[8]).toEqual(open.parts[0].steps[8]);
  });

  it('refuses a condition for a loop past its own count', () =>
    expectRefused({ start: 'open', steps: [{ step: 9, condition: '5:4' }] }, 'invalid_proposal', [
      'condition',
    ]));

  it('refuses a step that names nothing to change', () =>
    expectRefused({ start: 'open', steps: [{ step: 9 }] }, 'invalid_proposal', [
      'Step 9 names nothing',
    ]));

  it.each([
    ['an accent', { accent: true }],
    ['a condition on a written rest', { notes: [], condition: '1:4' }],
    ['a mute', { on: false }],
  ])('refuses %s on a rest, which would not be heard, naming the step', (_name, names) =>
    expectRefused({ start: 'open', steps: [{ step: 3, ...names }] }, 'invalid_proposal', [
      'Step 3 of part A is a rest',
      'give it notes',
    ])
  );

  it('takes a plain rest, and a mark on a rest that a shortcut fills', () => {
    expect(made({ start: 'open', steps: [{ step: 9, notes: [] }] }).parts[0].steps[8]).toEqual({
      on: true,
      notes: [],
    });
    const p = made({
      start: 'open',
      steps: [{ step: 5, accent: true }],
      shortcuts: [{ do: 'copy', first: 1, last: 1, to: 5 }],
    });
    expect(p.parts[0].steps[4]).toEqual({ ...open.parts[0].steps[0], accent: true });
  });

  it('changes only what a step without notes names, and clears what is set back to plain', () => {
    const p = made({ start: 'open', steps: [{ step: 9, accent: false, on: false, ratchet: 2 }] });
    expect(p.parts[0].steps[8]).toEqual({
      on: false,
      notes: open.parts[0].steps[8].notes,
      ratchet: 2,
    });
  });
});

describe('propose_pattern: shortcuts (t-441)', () => {
  const line = { start: 'blank', length: 8 };
  const four = [36, 38, 40, 41].map((note, i) => ({ step: i + 1, notes: [{ note, gate: 1 }] }));

  it.each([
    [
      'euclid',
      [{ do: 'euclid', hits: 3, note: 36 }],
      [],
      [36, null, null, 36, null, null, 36, null],
    ],
    ['rotate', [{ do: 'rotate', by: 1 }], four, [null, 36, 38, 40, 41, null, null, null]],
    [
      'reverse',
      [{ do: 'reverse', first: 1, last: 4 }],
      four,
      [41, 40, 38, 36, null, null, null, null],
    ],
    [
      'octave',
      [{ do: 'octave', by: 1, first: 3, last: 4 }],
      four,
      [36, 38, 52, 53, null, null, null, null],
    ],
    ['copy', [{ do: 'copy', first: 1, last: 4, to: 5 }], four, [36, 38, 40, 41, 36, 38, 40, 41]],
  ])('%s', (_name, shortcuts, steps, expected) => {
    expect(pitches(made({ ...line, steps, shortcuts }, null))).toEqual(expected);
  });

  it('degree moves notes along the pattern’s own scale', () => {
    const p = made(
      { ...line, scale: 'major', root: 0, steps: four, shortcuts: [{ do: 'degree', by: 2 }] },
      null
    );
    // C D E F up two degrees of C major: E F G A.
    expect(pitches(p).slice(0, 4)).toEqual([40, 41, 43, 45]);
  });

  it('writes a listed step again over a copy that lands on it: the same again, but the last', () => {
    const p = made(
      {
        ...line,
        steps: [...four, { step: 8, notes: [{ note: 48, gate: 1 }] }],
        shortcuts: [{ do: 'copy', first: 1, last: 4, to: 5 }],
      },
      null
    );
    expect(pitches(p)).toEqual([36, 38, 40, 41, 36, 38, 40, 48]);
  });

  it.each([
    ['a run past the end', { do: 'reverse', first: 9, last: 17 }, 'Step 17 is past the end'],
    ['a run back to front', { do: 'reverse', first: 9, last: 3 }, 'comes after'],
    ['more hits than steps', { do: 'euclid', hits: 5, note: 36, last: 4 }, '5 hits do not fit'],
    ['a copy off the end', { do: 'copy', first: 1, last: 8, to: 12 }, 'run past the end'],
  ])('refuses %s', (_name, shortcut, says) =>
    expectRefused({ start: 'open', shortcuts: [shortcut] }, 'invalid_proposal', [says])
  );

  it('refuses a field that belongs to another shortcut, at the schema', () => {
    expect(() => tool.validate({ start: 'open', shortcuts: [{ do: 'reverse', by: 2 }] })).toThrow();
  });
});

describe('propose_pattern: mod lanes and effects (t-441)', () => {
  it('ramps a control, with values over the ramp and null for the panel’s own', () => {
    const p = made({
      start: 'open',
      lanes: [
        {
          control: 'filter.cutoff',
          ramp: { from: -3, to: 1, first: 1, last: 5 },
          values: [
            { step: 3, value: 4 },
            { step: 4, value: null },
          ],
        },
      ],
    });
    expect(p.lanes).toEqual(['filter.cutoff']);
    expect(mods(p, 'filter.cutoff').slice(0, 6)).toEqual([-3, -2, 4, undefined, 1, undefined]);
  });

  it('moves a wheel, a switch and a choice', () => {
    const p = made({
      start: 'open',
      lanes: [
        { control: '@wheel', ramp: { from: 0, to: 1 } },
        { control: 'mix.osc2On', values: [{ step: 2, value: true }] },
        { control: 'osc1.wave', values: [{ step: 2, value: 'sq' }] },
      ],
    });
    expect(mods(p, '@wheel')[0]).toBe(0);
    expect(mods(p, '@wheel')[15]).toBe(1);
    expect(p.parts[0].steps[1].mod).toMatchObject({ 'mix.osc2On': true, 'osc1.wave': 'sq' });
  });

  it('takes a lane off both parts', () => {
    const p = made({
      start: 'open',
      partB: 'copy',
      lanes: [{ control: 'filter.cutoff', ramp: { from: 0, to: 2 } }],
    });
    expect(mods(p, 'filter.cutoff', 1)[15]).toBe(2);
    const off = made({ start: 'open', lanes: [{ control: 'filter.cutoff', remove: true }] }, p);
    expect(off.lanes ?? []).toEqual([]);
    expect(off.parts.flatMap((x) => x.steps).some((x) => x.mod)).toBe(false);
  });

  const cutoff = (over: Record<string, unknown>) => ({
    start: 'open',
    lanes: [{ control: 'filter.cutoff', ...over }],
  });
  it.each([
    [
      'an unknown control',
      { start: 'open', lanes: [{ control: 'no.such', values: [{ step: 1, value: 1 }] }] },
      'no control no.such',
    ],
    ['a value past the knob', cutoff({ values: [{ step: 1, value: 40 }] }), 'lanes.0.values.0'],
    [
      'a value of the wrong kind',
      cutoff({ values: [{ step: 1, value: 'high' }] }),
      'lanes.0.values.0',
    ],
    ['a ramp to a value past the knob', cutoff({ ramp: { from: 0, to: 40 } }), 'lanes.0.ramp.to'],
    [
      'a step past the end',
      cutoff({ values: [{ step: 17, value: 1 }] }),
      'Step 17 is past the end',
    ],
    [
      'a step twice',
      cutoff({
        values: [
          { step: 1, value: 1 },
          { step: 1, value: 2 },
        ],
      }),
      'listed twice',
    ],
    [
      'a ramp of one step',
      cutoff({ ramp: { from: 0, to: 1, first: 2, last: 2 } }),
      'at least two steps',
    ],
    ['a lane that sets nothing', cutoff({}), 'sets nothing'],
    [
      'a lane removed and written',
      cutoff({ remove: true, values: [{ step: 1, value: 1 }] }),
      'removed and written',
    ],
    ['removing a lane there is not', cutoff({ remove: true }), 'no lane for filter.cutoff'],
  ])('refuses %s', (_name, args, says) => expectRefused(args, 'invalid_proposal', [says]));

  it('refuses more lanes than a pattern holds, and has room again once one is removed', async () => {
    const ids = modelD.controls.filter((c) => c.kind === 'cont').map((c) => c.id);
    const lane = (control: string) => ({ control, values: [{ step: 1, value: 1 }] });
    const nine = ids.slice(0, MAX_LANES + 1).map(lane);
    await expectRefused({ start: 'open', lanes: nine }, 'invalid_proposal', ['at most 8']);
    const full = made({ start: 'open', lanes: nine.slice(0, MAX_LANES) });
    const swapped = made(
      { start: 'open', lanes: [nine[MAX_LANES], { control: ids[0], remove: true }] },
      full
    );
    expect(swapped.lanes).toEqual(ids.slice(1, MAX_LANES + 1));
  });

  it('refuses the tempo control and one that switches the voices', async () => {
    const on = (id: string, control: string, value: unknown) =>
      expectRefused(
        { start: 'open', lanes: [{ control, values: [{ step: 1, value }] }] },
        'invalid_proposal',
        [control],
        panelContext(synth(id), { pattern: open })
      );
    await on('tb-303', 'seq.tempo', 120);
    const arp = synth('pro-1').controls.find((c) => c.id === 'arp.mode');
    await on('pro-1', 'arp.mode', arp && 'options' in arp ? arp.options[0].v : '');
  });

  it('refuses a lane on a turn with no panel, which has no synth to check it against', async () => {
    const result = await propose(
      {
        start: 'blank',
        steps: [{ step: 1, notes: [G] }],
        lanes: [{ control: '@wheel', ramp: { from: 0, to: 1 } }],
      },
      noPanel
    );
    expect(result.success).toBe(false);
    expect(result.data).toBeUndefined();
  });

  it('sets the effects whole, and {} takes them off', () => {
    const p = made({ start: 'open', fx: { delay: { time: 0.4, feedback: 0.3, mix: 0.2 } } });
    expect(p.fx).toEqual({ delay: { time: 0.4, feedback: 0.3, mix: 0.2 } });
    expect(made({ start: 'open', fx: {} }, p).fx).toBeUndefined();
  });

  it('points to the rack when only effects are asked for and the pattern has them as asked', async () => {
    const delay = { time: 0.4, feedback: 0.3, mix: 0.2 };
    const rack = ['rack', 'use_page set_effects'];
    await expectRefused({ start: 'open', fx: {} }, 'no_change', rack);
    const echo = made({ start: 'open', fx: { delay } });
    await expectRefused({ start: 'open', fx: { delay } }, 'no_change', rack, withPattern(echo));
  });

  it('carries a beat with the pattern, and refuses one with no pattern change', async () => {
    const result = await propose({ start: 'open', swing: 58, drums: 'electro' });
    expect(result.data?.edit.drums).toBe('electro');
    await expectRefused({ start: 'open', drums: 'electro' }, 'empty_proposal', ['choose_drums']);
    expect(() => tool.validate({ start: 'open', swing: 58, drums: 'polka' })).toThrow();
  });

  it('warns of a chord with more notes than the patch plays', async () => {
    const chord = [36, 40, 43].map((note) => ({ note, gate: 1 }));
    const result = await propose({ start: 'open', steps: [{ step: 1, notes: chord }] });
    expect(result.data?.note).toContain('one note at a time');
    expect((await propose({ start: 'open', swing: 58 })).data?.note).toBeUndefined();
  });
});

describe('get_pattern', () => {
  it('summarises the open pattern: its settings and one line per step that holds notes', async () => {
    const result = await read.execute(read.validate({}), ctx);
    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      length: 16,
      stepSize: '1/16',
      bpm: 100,
      loop: true,
      direction: 'forward',
      swing: 50,
      transpose: 0,
      root: 'C',
      scale: 'chromatic',
      chain: 'A',
      lanes: [],
      parts: [{ part: 'A', steps: ['1: 36 g2', '9: 48 g1 v0.7 acc'] }],
      voices: 1,
    });
  });

  it('writes a chord, a muted step and a condition so the model can read them back', () => {
    const p = structuredClone(open);
    p.parts[0].steps[4] = {
      on: false,
      notes: [
        { note: 48, gate: 4 },
        { note: 52, gate: 4, nudge: 0.25 },
      ],
      slide: true,
      ratchet: 3,
      probability: 0.5,
      condition: { t: 'fill' },
    };
    expect(summarisePattern(p).parts[0].steps[1]).toBe(
      '5: 48 g4 + 52 g4 n0.25 slide r3 p0.5 fill off'
    );
  });

  it('gives lanes with their values as runs, the effects, and a B that is the same as A', () => {
    const p = made({
      start: 'open',
      partB: 'copy',
      chain: 'AAB',
      fx: { reverb: { size: 0.5, mix: 0.2 } },
      lanes: [
        {
          control: 'filter.cutoff',
          values: [
            { step: 1, value: -3 },
            { step: 2, value: 1 },
            { step: 3, value: 1 },
          ],
        },
      ],
    });
    expect(summarisePattern(p, modelD)).toMatchObject({
      chain: 'AAB',
      lanes: ['filter.cutoff A 1:-3 2-3:1 B 1:-3 2-3:1'],
      fx: { reverb: { size: 0.5, mix: 0.2 } },
      parts: [{ part: 'A' }, { part: 'B', steps: ['same as A'] }],
    });
    expect(summarisePattern({ ...p, lanes: ['no.such'] }, modelD).lanes[0]).toContain(
      'silent: not on this synth'
    );
  });

  it('stays short on the largest pattern there can be, and says it left some out', () => {
    const ids = modelD.controls.filter((c) => c.kind === 'cont').slice(0, MAX_LANES);
    const steps = (part: string) =>
      Array.from({ length: 128 }, (_, i) => ({
        step: i + 1,
        part,
        notes: [36, 40, 43, 47].map((n) => ({ note: n + (i % 7), gate: 0.75, velocity: 0.55 })),
      }));
    const p = made(
      {
        start: 'blank',
        length: 128,
        partB: 'blank',
        steps: [...steps('A'), ...steps('B').slice(1)],
        lanes: ids.map((c) => ({ control: c.id, ramp: { from: 1, to: 2 } })),
      },
      null
    );
    const s = summarisePattern(p, modelD);
    expect(s.parts[0].steps.at(-1)).toMatch(/^\(\d+ more not listed\)$/);
    expect(JSON.stringify(s).length).toBeLessThan(18_000);
  });

  it('still reads the pattern when the panel cannot be read, and leaves out the voices', async () => {
    const stale = {
      ...ctx,
      entityContext: { ...ctx.entityContext, version: modelD.version + 1 },
    };
    const result = await read.execute(read.validate({}), stale);
    expect(result.data).toMatchObject({ length: 16, chain: 'A' });
    expect(result.data).not.toHaveProperty('voices');
  });

  it('says what the rack plays only where that is not the pattern’s own effects', async () => {
    const delay = { time: 0.4, feedback: 0.3, mix: 0.2 };
    const echo = made({ start: 'open', fx: { delay } });
    const { effects } = testPage();
    const rackOn = { ...effects, on: true, chorus: { ...effects.chorus, on: false } };
    const readWith = async (pattern: Pattern, e: typeof effects) =>
      (
        await read.execute(
          read.validate({}),
          panelContext(modelD, { pattern, page: testPage({ effects: e }) })
        )
      ).data;
    expect(await readWith(echo, effects)).toMatchObject({ fx: { delay }, rack: 'off' });
    const echoing = { ...rackOn, delay: { on: true, ...delay } };
    expect(await readWith(echo, echoing)).not.toHaveProperty('rack');
    expect(await readWith(open, echoing)).toMatchObject({ rack: { delay } });
    expect(await readWith(open, effects)).not.toHaveProperty('rack');
  });

  it('says when no pattern is open, and how to write one', async () => {
    const result = await read.execute(read.validate({}), withPattern(undefined));
    expect(result.success).toBe(false);
    expect(result.error?.code).toBe('no_pattern');
    expect(result.error?.message).toContain('start "blank"');
  });

  it('refuses a pattern that is not one the sequencer can hold', async () => {
    const bad = { ...open, bpm: 1000 };
    const result = await read.execute(read.validate({}), withPattern(bad));
    expect(result.success).toBe(false);
    expect(result.error?.code).toBe('invalid_pattern');
  });
});
