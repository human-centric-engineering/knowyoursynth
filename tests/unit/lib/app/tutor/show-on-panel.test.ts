/**
 * `show_on_panel`: a walkthrough held to the synth and to the panel that was sent. A refused one carries no stops, and
 * names every bad id, so each refusal test fails if the check behind it goes.
 *
 * @see lib/app/tutor/show-on-panel.ts
 */
import { describe, expect, it } from 'vitest';
import { ShowOnPanelCapability } from '@/lib/app/tutor/show-on-panel';
import { MAX_STOPS } from '@/lib/app/tutor/walkthrough';
import type { CapabilityContext } from '@/lib/orchestration/capabilities/types';
import { panelContext, synth } from '@/tests/helpers/tutor';

const tool = new ShowOnPanelCapability();
const modelD = synth('model-d');
const panel = panelContext(modelD, { cables: [['j.lfoTri', 'j.cutCv']] });
const words = { title: 'The filter', text: 'It takes the edge off.' };

const show = (stops: unknown[], ctx: CapabilityContext = panel) =>
  tool.execute(tool.validate({ stops }), ctx);

async function expectRefused(stops: unknown[], code: string, ...named: string[]) {
  const result = await show(stops);
  expect(result.success).toBe(false);
  expect(result.data).toBeUndefined();
  expect(result.error?.code).toBe(code);
  for (const n of named) expect(result.error?.message).toContain(n);
}

describe('show_on_panel', () => {
  it('returns the stops in order, with the synth and version they were checked against', async () => {
    const result = await show([
      { ...words, sections: ['filter'], controls: ['filter.cutoff'] },
      { title: 'The cable', text: 'The LFO moves it.', cables: [['j.lfoTri', 'j.cutCv']] },
    ]);
    expect(result.data).toEqual({
      synthId: 'model-d',
      version: modelD.version,
      stops: [
        { ...words, sections: ['filter'], controls: ['filter.cutoff'], jacks: [], cables: [] },
        {
          title: 'The cable',
          text: 'The LFO moves it.',
          sections: [],
          controls: [],
          jacks: [],
          cables: [['j.lfoTri', 'j.cutCv']],
        },
      ],
    });
  });

  it('refuses the whole call for unknown ids, naming each one and its stop', () =>
    expectRefused(
      [
        { ...words, controls: ['filter.cutoff', 'filter.drive'] },
        { ...words, jacks: ['j.nope'], sections: ['constructor'] },
      ],
      'invalid_walkthrough',
      'stops.0.controls: model-d has no control "filter.drive"',
      'stops.1.jacks: model-d has no jack "j.nope"',
      'stops.1.sections: model-d has no section "constructor"'
    ));

  it('says where an id belongs when it is only in the wrong list', () =>
    expectRefused(
      [{ ...words, controls: ['j.cutCv'] }],
      'invalid_walkthrough',
      'it is a jack, so list it under jacks'
    ));

  it('refuses a cable that is not plugged in, one written backwards, and one to no jack', () =>
    expectRefused(
      [
        {
          ...words,
          cables: [
            ['j.filtCont', 'j.loudCv'],
            ['j.cutCv', 'j.lfoTri'],
            ['j.lfoTri', 'j.nope'],
          ],
        },
      ],
      'invalid_walkthrough',
      'Cable j.filtCont > j.loudCv is not in',
      'write it [output, input], as [j.lfoTri, j.cutCv]',
      'no jack j.nope'
    ));

  it('refuses a stop that lights nothing, and a call with no stops', async () => {
    await expectRefused([words], 'invalid_walkthrough', 'stops.0: It lights nothing');
    await expectRefused([], 'empty_walkthrough', 'no stops');
  });

  it(`takes at most ${MAX_STOPS} stops, each with a title and text`, () => {
    const stop = { ...words, controls: ['filter.cutoff'] };
    expect(() => tool.validate({ stops: Array(MAX_STOPS).fill(stop) })).not.toThrow();
    expect(() => tool.validate({ stops: Array(MAX_STOPS + 1).fill(stop) })).toThrow();
    expect(() => tool.validate({ stops: [{ title: 'No text', controls: [] }] })).toThrow();
  });

  it('refuses a turn with no panel, and a panel from another definition version', async () => {
    const stops = [{ ...words, controls: ['filter.cutoff'] }];
    expect((await show(stops, { userId: 'u', agentId: 'a' })).error?.code).toBe('no_panel');
    const old = panelContext(modelD);
    const stale = {
      ...old,
      entityContext: { ...old.entityContext, version: modelD.version + 1 },
    };
    expect((await show(stops, stale)).error?.code).toBe('stale_panel');
  });
});
