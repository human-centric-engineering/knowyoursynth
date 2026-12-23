/**
 * Which `show_on_panel` results the page shows, and what each stop lights.
 *
 * @see components/app/tutor/walkthrough.ts
 */
import { describe, expect, it } from 'vitest';
import {
  guideLight,
  hiddenControls,
  notDrawn,
  readWalkthrough,
  SHOW_TOOL,
  stopItems,
} from '@/components/app/tutor/walkthrough';
import { WalkthroughStopSchema } from '@/lib/app/tutor/walkthrough';
import { areaOf } from '@/lib/app/synths/lib/areas';
import { pointToShow } from '@/lib/app/synths/lib/matrix-points';
import { layoutDef } from '@/lib/app/synths/lib/layout';
import { controlMap, isShown, presetState } from '@/lib/app/synths/lib/patch';
import { synth } from '@/tests/helpers/tutor';

const modelD = synth('model-d');
const stop = (lights: object) =>
  WalkthroughStopSchema.parse({ title: 'Here', text: 'Listen.', ...lights });
const result = (over: object = {}, stops: unknown[] = [stop({ controls: ['filter.cutoff'] })]) => ({
  success: true,
  data: { synthId: 'model-d', version: modelD.version, stops, ...over },
});

describe('readWalkthrough', () => {
  it('takes a walkthrough of this synth at this version', () => {
    expect(readWalkthrough(modelD, SHOW_TOOL, result())?.stops).toHaveLength(1);
  });

  it.each([
    ['another tool', 'propose_panel_change', result()],
    ['a refusal', SHOW_TOOL, { success: false, error: { code: 'x', message: 'x' } }],
    ['another synth', SHOW_TOOL, result({ synthId: 'system-55' })],
    ['another definition version', SHOW_TOOL, result({ version: modelD.version + 1 })],
    ['no stops', SHOW_TOOL, result({}, [])],
    ['an unknown control', SHOW_TOOL, result({}, [stop({ controls: ['filter.drive'] })])],
    ['an unknown jack', SHOW_TOOL, result({}, [stop({ jacks: ['j.nope'] })])],
    ['an unknown section', SHOW_TOOL, result({}, [stop({ sections: ['nope'] })])],
    ['a cable to no jack', SHOW_TOOL, result({}, [stop({ cables: [['j.lfoTri', 'j.nope']] })])],
  ])('takes nothing from %s', (_what, slug, r) => {
    expect(readWalkthrough(modelD, slug, r)).toBeNull();
  });
});

describe('guideLight', () => {
  it('rings controls, jacks and both ends of a cable, dimming nothing', () => {
    const s = stop({
      controls: ['filter.cutoff'],
      jacks: ['j.cutCv'],
      cables: [['j.lfoTri', 'j.cutCv']],
    });
    expect(guideLight(modelD, s, [], 'k')).toEqual({
      key: 'k',
      ids: ['filter.cutoff', 'j.cutCv', 'j.lfoTri'],
      cables: ['j.lfoTri>j.cutCv'],
      spot: null,
    });
  });

  it('spotlights a section, and the sections its other controls are in so they are not ringed in the dark', () => {
    const osc = areaOf(modelD, controlMap(modelD)['osc1.wave'] ?? { x: 0, y: 0 });
    const light = guideLight(
      modelD,
      stop({ sections: ['filter'], controls: ['osc1.wave'] }),
      [],
      'k'
    );
    expect(light.spot).toEqual({ kind: 'areas', ids: ['filter', osc?.id] });
    expect(light.ids).toEqual(['osc1.wave']);
  });

  it('lights the section of a control that is on a page not showing', () => {
    const deepmind = synth('deepmind-12d');
    const { values } = presetState(deepmind);
    const away = deepmind.controls.find((c) => !isShown(c, values));
    if (!away) throw new Error('the DeepMind shows every control');
    const s = stop({ controls: [away.id] });
    const hidden = hiddenControls(deepmind, s, values);
    expect(hidden).toEqual([away.id]);
    expect(guideLight(deepmind, s, hidden, 'k')).toMatchObject({
      ids: [],
      spot: { kind: 'areas', ids: [areaOf(deepmind, away)?.id] },
    });
  });

  it("rings a matrix point's amount, which the page shows as picked, and lights the section of a second", () => {
    const microfreak = synth('microfreak');
    const { values } = presetState(microfreak);
    const amounts = microfreak.controls.flatMap((c) =>
      c.type === 'select' && c.matrix ? c.options.flatMap((o) => o.point ?? []) : []
    );
    const [a, b] = amounts.filter((id) => {
      const control = controlMap(microfreak)[id];
      if (!control) throw new Error(`no control ${id}`);
      return !isShown(control, values);
    });
    const s = stop({ controls: [a, b] });
    const hidden = hiddenControls(microfreak, s, values);
    expect(hidden).toEqual([b]);
    expect(guideLight(microfreak, s, hidden, 'k').ids).toEqual([a]);
    expect(pointToShow(microfreak.controls, [a], values)).not.toBeNull();
  });

  it('does not light a section the layout on the page leaves out', () => {
    const cs80 = synth('cs-80');
    const s = stop({ sections: ['cover'] });
    const compact = layoutDef(cs80);
    expect(notDrawn(s, compact)).toEqual(['cover']);
    expect(guideLight(cs80, s, [], 'k', compact)).toMatchObject({ ids: [], spot: null });
    // With the full faceplate drawn, it is there.
    expect(notDrawn(s, layoutDef(cs80, true))).toEqual([]);
    expect(guideLight(cs80, s, [], 'k', layoutDef(cs80, true)).spot).toMatchObject({
      ids: ['cover'],
    });
  });

  it('lights a joystick by the axis that is drawn', () => {
    const vcs3 = synth('ems-vcs3');
    const other = vcs3.controls.find((c) => c.type === 'joystick' && !!c.pairOf);
    if (other?.type !== 'joystick') throw new Error('the VCS3 has no joystick');
    expect(guideLight(vcs3, stop({ controls: [other.id] }), [], 'k').ids).toEqual([other.pairOf]);
  });
});

describe('stopItems', () => {
  it('names each thing once by its panel name, with what the Inspector needs', () => {
    const items = stopItems(
      modelD,
      stop({
        sections: ['filter'],
        controls: ['filter.cutoff', 'filter.cutoff'],
        cables: [['j.lfoTri', 'j.cutCv']],
      })
    );
    expect(items.map((x) => x.focus)).toEqual([
      expect.objectContaining({ kind: 'area', id: 'filter' }),
      expect.objectContaining({ kind: 'control', id: 'filter.cutoff' }),
      expect.objectContaining({ kind: 'cable', from: 'j.lfoTri', to: 'j.cutCv' }),
    ]);
    expect(items[1].name).toBe('CUTOFF FREQUENCY');
    expect(items[2].name).toMatch(/^Cable: .+ → .+/);
  });
});
