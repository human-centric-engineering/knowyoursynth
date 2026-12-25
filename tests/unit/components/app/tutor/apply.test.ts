/**
 * The tutor panel's rules for tool results (`f-tutor` t-56): which results are changes, how one turn's combine, and
 * what applying one does. The results come from the real tools, run on a real panel, so a client check that drifted
 * from what the server sends would refuse these and fail here.
 *
 * @see components/app/tutor/apply.ts
 */
import { describe, expect, it, vi } from 'vitest';
import {
  applyProposal,
  combine,
  offered,
  patternLabel,
  patternRows,
  proposalLabel,
  readDesign,
  readDrums,
  readPatternProposal,
  readProposal,
  samePanel,
  samePatch,
  stepRanges,
  type Proposal,
} from '@/components/app/tutor/apply';
import { ProposePatternCapability } from '@/lib/app/tutor/propose-pattern';
import { applyPatternEdit } from '@/lib/app/tutor/pattern-edit';
import { DesignSoundCapability } from '@/lib/app/tutor/design-sound';
import { ProposePanelChangeCapability } from '@/lib/app/tutor/propose-panel-change';
import type { CablePair, Control } from '@/lib/app/synths/contract';
import { presetState, type PanelState } from '@/lib/app/synths/lib/patch';
import {
  darkBassDesign,
  manyCables,
  panelContext,
  synth,
  testPattern,
} from '@/tests/helpers/tutor';

// `design_sound` checks a name against the databank's artists: none here.
vi.mock('@/lib/app/tutor/credit', () => ({ creditedArtist: async () => null }));

const modelD = synth('model-d');
const pro1 = synth('pro-1');
const cont = modelD.controls.filter(
  (c): c is Extract<Control, { kind: 'cont' }> => c.kind === 'cont'
);
const [knobA, knobB] = cont;
const [cableA, cableB] = manyCables(modelD, 2);

/** Model D's init panel with `knobA` at its minimum and `cableA` in. */
const basis: PanelState = {
  values: { ...modelD.init, [knobA.id]: knobA.min },
  cables: [{ from: cableA[0], to: cableA[1], color: 'red' }],
};
const asInput = (p: PanelState) => ({
  values: p.values,
  cables: p.cables.map((c): CablePair => [c.from, c.to]),
});

const propose = new ProposePanelChangeCapability();
/** What `propose_panel_change` returns for these arguments, on `basis`. */
const proposalResult = (args: unknown) =>
  propose.execute(propose.validate(args), panelContext(modelD, asInput(basis)));

const design = new DesignSoundCapability();
const designResult = (args: unknown = darkBassDesign()) =>
  design.execute(design.validate(args), panelContext(modelD));

describe('samePanel', () => {
  it('compares what is on the panel, not the objects that hold it', () => {
    const copy: PanelState = {
      values: { ...basis.values },
      cables: basis.cables.map((c) => ({ ...c, color: 'blue' })),
    };
    expect(samePanel(basis, copy)).toBe(true);
  });

  it('tells a moved control, another cable and another cable order apart', () => {
    expect(samePanel(basis, { ...basis, values: { ...basis.values, [knobA.id]: knobA.max } })).toBe(
      false
    );
    expect(samePanel(basis, { ...basis, cables: [] })).toBe(false);
    const two = [...basis.cables, { from: cableB[0], to: cableB[1], color: 'red' }];
    expect(samePanel({ ...basis, cables: two }, { ...basis, cables: [...two].reverse() })).toBe(
      false
    );
  });
});

describe('readProposal', () => {
  it("takes the tool's own result as the change it proposes", async () => {
    const result = await proposalResult({
      set: { [knobA.id]: knobA.max },
      removeCables: [cableA],
      addCables: [cableB],
    });
    expect(result.success).toBe(true);

    expect(readProposal(modelD, 'propose_panel_change', result)).toEqual({
      set: { [knobA.id]: knobA.max },
      addCables: [cableB],
      removeCables: [cableA],
    });
  });

  it('takes nothing from a refusal, another tool, or another synth or version', async () => {
    const refused = await proposalResult({ set: { 'no.such.control': 1 } });
    expect(refused.success).toBe(false);
    const ok = await proposalResult({ set: { [knobA.id]: knobA.max } });

    expect(readProposal(modelD, 'propose_panel_change', refused)).toBeNull();
    expect(readProposal(modelD, 'design_sound', ok)).toBeNull();
    expect(readProposal(pro1, 'propose_panel_change', ok)).toBeNull();
    expect(
      readProposal({ ...modelD, version: modelD.version + 1 }, 'propose_panel_change', ok)
    ).toBeNull();
  });

  it('checks the change again: an unknown control, a value out of range or a reversed cable is refused', () => {
    const result = (data: Record<string, unknown>) => ({
      success: true,
      data: {
        synthId: 'model-d',
        version: modelD.version,
        set: {},
        addCables: [],
        removeCables: [],
        ...data,
      },
    });
    // the same shape with a legal change passes, so each refusal below is the check's
    expect(
      readProposal(modelD, 'propose_panel_change', result({ set: { [knobA.id]: knobA.max } }))
    ).not.toBeNull();

    expect(
      readProposal(modelD, 'propose_panel_change', result({ set: { 'no.such.control': 1 } }))
    ).toBeNull();
    expect(
      readProposal(modelD, 'propose_panel_change', result({ set: { [knobA.id]: knobA.max + 100 } }))
    ).toBeNull();
    expect(
      readProposal(modelD, 'propose_panel_change', result({ addCables: [[cableB[1], cableB[0]]] }))
    ).toBeNull();
  });
});

describe('readDesign', () => {
  it("takes the tool's own result as a sound with its lesson, marked as the tutor's", async () => {
    const result = await designResult();
    expect(result.success).toBe(true);

    const got = readDesign(modelD, 'design_sound', result);

    expect(got).not.toBeNull();
    expect(got?.id).toMatch(/^tutor-[0-9a-f]{12}$/);
    expect(got?.name).toBe('Dark round bass');
    expect(got?.preset).toMatchObject({
      name: 'Dark round bass',
      ai: true,
      artist: 'AI tutor',
      tags: ['bass'],
    });
    expect(got?.preset.steps).toHaveLength(3);
    // the lesson Save sends: the category on its own, and the riff without `loop`
    expect(got?.lesson).toMatchObject({
      category: 'bass',
      level: 1,
      phrase: { bpm: 96, steps: darkBassDesign().phrase.steps },
    });
    expect(got?.lesson.phrase).not.toHaveProperty('loop');
    // the panel it opens with is the one the steps build
    expect(presetState(modelD, got?.preset).values['filter.cutoff']).toBe(-2);
  });

  it('takes nothing from a refusal, another synth, or a sound whose lesson Save could not keep', async () => {
    const refused = await designResult({
      ...darkBassDesign(),
      steps: [{ title: 'Nothing', module: 'osc', why: 'x', set: { 'no.such': 1 } }],
    });
    expect(refused.success).toBe(false);
    const ok = await designResult();
    if (!ok.success || !ok.data) throw new Error('the design was refused');
    const sound = ok.data.sound;
    const tamper = (s: Record<string, unknown>) => ({
      success: true,
      data: { ...ok.data, sound: { ...sound, ...s } },
    });

    expect(readDesign(modelD, 'design_sound', refused)).toBeNull();
    expect(readDesign(pro1, 'design_sound', ok)).toBeNull();
    expect(readDesign(modelD, 'propose_panel_change', ok)).toBeNull();
    // ten steps: past what a saved sound's lesson may hold
    expect(
      readDesign(modelD, 'design_sound', tamper({ steps: Array(10).fill(sound.steps[0]) }))
    ).toBeNull();
    // a step setting a control Model D does not have
    expect(
      readDesign(
        modelD,
        'design_sound',
        tamper({ steps: [{ ...sound.steps[0], set: { 'no.such': 1 } }] })
      )
    ).toBeNull();
    // the untampered result still passes, so each refusal above is the check's
    expect(readDesign(modelD, 'design_sound', tamper({}))).not.toBeNull();
  });
});

describe('combine', () => {
  const p = (over: Partial<Proposal>): Proposal => ({
    set: {},
    addCables: [],
    removeCables: [],
    ...over,
  });

  it('lets a later call win a control both set, and keeps what only one set', () => {
    expect(
      combine([p({ set: { [knobA.id]: 1, [knobB.id]: 2 } }), p({ set: { [knobA.id]: 3 } })]).set
    ).toEqual({ [knobA.id]: 3, [knobB.id]: 2 });
  });

  it('lets a later call override what an earlier one did with a cable, and lists each cable once', () => {
    expect(combine([p({ addCables: [cableB] }), p({ removeCables: [cableB] })])).toEqual(
      p({ removeCables: [cableB] })
    );
    expect(combine([p({ addCables: [cableB] }), p({ addCables: [cableB] })])).toEqual(
      p({ addCables: [cableB] })
    );
  });
});

describe('applyProposal', () => {
  it('sets the controls, takes cables out, then plugs new ones in', () => {
    const after = applyProposal(basis, {
      set: { [knobA.id]: knobA.max },
      removeCables: [cableA],
      addCables: [cableB],
    });

    expect(after.values[knobA.id]).toBe(knobA.max);
    expect(after.values[knobB.id]).toBe(basis.values[knobB.id]);
    expect(after.cables.map((c) => [c.from, c.to])).toEqual([cableB]);
    expect(after.cables[0]?.color).toEqual(expect.any(String));
    // the panel it was applied to is left as it was, for Undo
    expect(basis.values[knobA.id]).toBe(knobA.min);
    expect(basis.cables).toHaveLength(1);
  });

  it('does not plug in a cable that is already in', () => {
    expect(
      applyProposal(basis, { set: {}, addCables: [cableA], removeCables: [] }).cables
    ).toHaveLength(1);
  });
});

describe('the chip', () => {
  it('says how many controls and cables the change moves', () => {
    expect(
      proposalLabel({
        set: { a: 1, b: 2, c: 3 },
        addCables: [cableB],
        removeCables: [],
      })
    ).toBe('3 changes + 1 cable');
    expect(proposalLabel({ set: { a: 1 }, addCables: [], removeCables: [] })).toBe('1 change');
    expect(proposalLabel({ set: {}, addCables: [cableB], removeCables: [cableA] })).toBe(
      '2 cable changes'
    );
  });

  it('lists each change as the panel reads it, from the panel the change was made for', () => {
    const { changes, cables } = offered(modelD, basis, {
      set: { 'filter.cutoff': 3 },
      addCables: [],
      removeCables: [cableA],
    });

    expect(changes).toHaveLength(1);
    expect(changes[0]).toMatchObject({ id: 'filter.cutoff', module: 'filter', value: 3 });
    expect(changes[0].name).toMatch(/^CUTOFF/i);
    expect(changes[0].now).not.toBe(changes[0].after);
    expect(cables).toHaveLength(1);
    expect(cables[0]).toMatchObject({ pair: cableA, plug: false });
  });
});

describe('readPatternProposal (t-84)', () => {
  const tool = new ProposePatternCapability();
  const open = testPattern();
  const resultFor = (args: unknown) =>
    tool.execute(tool.validate(args), panelContext(synth('model-d'), { pattern: open }));
  const edit = { start: 'open', steps: [{ step: 16, notes: [{ note: 39, gate: 1 }] }] };

  it("makes the tool's own result into the pattern, from the pattern the turn sent", async () => {
    const p = readPatternProposal(modelD, 'propose_pattern', await resultFor(edit), open);
    expect(p?.pattern.parts[0].steps[15]).toEqual({ on: true, notes: [{ note: 39, gate: 1 }] });
    expect(p?.pattern.parts[0].steps.slice(0, 15)).toEqual(open.parts[0].steps.slice(0, 15));
    expect(p && patternLabel(p)).toBe('Apply to the pattern');
    expect(p && patternRows(modelD, p)).toEqual(['Writes step 16']);
  });

  it('takes nothing from a refusal, another tool, or an edit the basis cannot take', async () => {
    const good = await resultFor(edit);
    expect(readPatternProposal(modelD, 'propose_panel_change', good, open)).toBeNull();
    expect(
      readPatternProposal(modelD, 'propose_pattern', await resultFor({ start: 'open' }), open)
    ).toBeNull();
    // made against a 16-step pattern, it does not fit an 8-step one
    const shorter = { ...open, parts: [{ steps: open.parts[0].steps.slice(0, 8) }] };
    expect(readPatternProposal(modelD, 'propose_pattern', good, shorter)).toBeNull();
    // an edit of the open pattern, with none held
    expect(readPatternProposal(modelD, 'propose_pattern', good, null)).toBeNull();
    // a result that does not carry an edit the schema takes
    const synthOf = { id: modelD.id, version: modelD.version };
    const forged = {
      success: true,
      data: { edit: { start: 'open', chain: [0, 1] }, synth: synthOf },
    };
    expect(readPatternProposal(modelD, 'propose_pattern', forged, open)).toBeNull();
  });

  it('makes the server’s pattern from the same edit: parts, chain, shortcuts, a lane, effects', async () => {
    const full = {
      start: 'open',
      partB: 'copy',
      chain: 'AAAB',
      steps: [{ step: 13, notes: [{ note: 43, gate: 1 }], condition: '1:4' }],
      shortcuts: [{ do: 'copy', first: 1, last: 4, to: 5 }],
      lanes: [
        { control: 'filter.cutoff', ramp: { from: -3, to: 3 } },
        { control: '@wheel', part: 'B', values: [{ step: 2, value: 0.5 }] },
      ],
      fx: { delay: { time: 0.4, feedback: 0.3, mix: 0.2 } },
      drums: 'electro',
    };
    const result = await resultFor(full);
    if (!result.data) throw new Error(result.error?.message);
    const onServer = applyPatternEdit(open, result.data.edit, modelD);
    // As the page has it: through JSON, over the stream.
    const p = readPatternProposal(
      modelD,
      'propose_pattern',
      JSON.parse(JSON.stringify(result)),
      open
    );
    expect(onServer.ok && p?.pattern).toEqual(onServer.ok && onServer.pattern);
    expect(p?.pattern.parts).toHaveLength(2);
    expect(p && patternRows(modelD, p)).toEqual([
      'Writes step A 13',
      'Steps repeated (A 1–4 at 5)',
      'Part B: from part A',
      expect.stringMatching(/^Plays .*one a loop$/),
      expect.stringMatching(/^Moves cutoff[^,]* \(A\), .*wheel \(B 2\)$/i),
      'Effects: delay',
      'Drums: Electro',
    ]);
  });

  it('says which part and which steps a shortcut and a lane change (t-441)', async () => {
    const changes = {
      start: 'open',
      shortcuts: [{ do: 'reverse' }, { do: 'rotate', by: 1, first: 1, last: 8 }],
      lanes: [{ control: 'filter.cutoff', ramp: { from: 0, to: 2, first: 1, last: 4 } }],
    };
    const rowsFor = async (args: object) => {
      const p = readPatternProposal(modelD, 'propose_pattern', await resultFor(args), open);
      return p ? patternRows(modelD, p) : [];
    };
    // One part has no need of a name.
    expect(await rowsFor(changes)).toEqual([
      'Steps reversed',
      'Steps rotated (steps 1–8)',
      expect.stringMatching(/^Moves cutoff.* \(steps 1–4\)$/i),
    ]);
    const two = await rowsFor({
      ...changes,
      partB: 'copy',
      shortcuts: [...changes.shortcuts, { do: 'octave', by: 1, part: 'B' }],
      lanes: [...changes.lanes, { control: 'filter.cutoff', part: 'B', ramp: { from: 0, to: 1 } }],
    });
    expect(two).toEqual(
      expect.arrayContaining([
        'Steps reversed (A)',
        'Steps rotated (A 1–8)',
        'An octave shift (B)',
        expect.stringMatching(/^Moves cutoff.* \(A 1–4; B\)$/i),
      ])
    );
  });

  it('takes no proposal checked against another synth or version', async () => {
    const good = await resultFor(edit);
    expect(readPatternProposal(pro1, 'propose_pattern', good, open)).toBeNull();
    const older = { ...good, data: { ...good.data, synth: { id: modelD.id, version: -1 } } };
    expect(readPatternProposal(modelD, 'propose_pattern', older, open)).toBeNull();
  });

  it('says what a new pattern is and which steps it writes, as runs', async () => {
    const result = await resultFor({
      start: 'blank',
      length: 32,
      bpm: 90,
      swing: 58,
      steps: [1, 2, 3, 4, 9, 17, 18].map((step) => ({ step, notes: [{ note: 40, gate: 1 }] })),
    });
    const p = readPatternProposal(modelD, 'propose_pattern', result, open);
    expect(p && patternLabel(p)).toBe('Load into the sequencer');
    expect(p && patternRows(modelD, p)).toEqual([
      'New pattern: 32 steps of 1/16 at 90 BPM',
      'Swing: 58',
      'Writes steps 1–4, 9, 17–18',
    ]);
    expect(stepRanges([5, 3, 4, 10])).toBe('3–5, 10');
  });
});

describe('readDrums (t-441)', () => {
  const result = (set: unknown) => ({ success: true, data: { set } });

  it('takes a listed beat, and nothing that is not on the list or sets nothing', () => {
    expect(readDrums('choose_drums', result({ drums: 'electro', countIn: true }))).toEqual({
      drums: 'electro',
      countIn: true,
    });
    expect(readDrums('choose_drums', result({ drums: 'polka' }))).toBeNull();
    expect(readDrums('choose_drums', result({ drums: 'electro', volume: 1 }))).toBeNull();
    expect(readDrums('choose_drums', result({}))).toBeNull();
    expect(readDrums('use_page', result({ drums: 'electro' }))).toBeNull();
    expect(readDrums('choose_drums', { success: false })).toBeNull();
  });
});

describe('whether two panels are the same patch (t-442)', () => {
  it('takes no notice of running its own sequencer, or of a cable pulled out and put back', () => {
    const dfam = synth('dfam');
    const run = dfam.ownSequencer?.run;
    if (!run) throw new Error('the DFAM has lost its sequencer');
    const at = presetState(dfam);
    const cables = [
      { from: 'a', to: 'b', color: 'red' },
      { from: 'c', to: 'd', color: 'blue' },
    ];
    const ran = { values: { ...at.values, [run]: !at.values[run] }, cables };
    expect(samePatch(dfam, { ...at, cables }, ran)).toBe(true);
    expect(samePatch(dfam, ran, { ...ran, cables: [cables[1], cables[0]] })).toBe(true);
    expect(samePatch(dfam, ran, { ...ran, cables: [cables[0]] })).toBe(false);
    const moved = { ...at.values, 'out.volume': 1 };
    expect(samePatch(dfam, at, { ...at, values: moved })).toBe(false);
  });
});
