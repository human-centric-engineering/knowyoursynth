/**
 * `use_page` (t-438): the closed list it holds the model to, and what it tells the tutor will wait.
 *
 * @see lib/app/tutor/use-page.ts · lib/app/tutor/page-actions.ts
 */
import { describe, expect, it } from 'vitest';
import { CapabilityValidationError } from '@/lib/orchestration/capabilities/base-capability';
import { MAX_PAGE_ACTIONS } from '@/lib/app/tutor/page-actions';
import { UsePageCapability } from '@/lib/app/tutor/use-page';
import { panelContext, synth, testPage } from '@/tests/helpers/tutor';

const tool = new UsePageCapability();
const modelD = synth('model-d');
const call = (actions: unknown[], page = testPage()) =>
  tool.execute(tool.validate({ actions }), panelContext(modelD, { page }));

describe('what it takes', () => {
  it.each([
    [{ action: 'open', view: 'routing' }],
    [{ action: 'close', view: 'sequencer' }],
    [{ action: 'go_to_step', step: 0 }],
    [{ action: 'finish_lesson' }],
    [{ action: 'default_patch' }],
    [{ action: 'restore_patch' }],
    [{ action: 'play' }],
    [{ action: 'stop' }],
    [{ action: 'play_notes', notes: [60, 64, 67], seconds: 2 }],
    [{ action: 'set_hold', on: true }],
    [{ action: 'set_octave', octave: -1 }],
    [{ action: 'set_tempo', bpm: 120 }],
    [{ action: 'set_effects', on: true, delay: { on: true, mix: 0.4 } }],
  ])('takes %j and passes it on for this synth', async (action) => {
    const result = await call([action]);
    expect(result).toMatchObject({
      success: true,
      data: { synthId: 'model-d', version: modelD.version, actions: [action] },
    });
  });

  it.each([
    ['an action not on the list', { action: 'delete_patch' }],
    ['publishing', { action: 'publish' }],
    ['a view the page does not have', { action: 'open', view: 'settings' }],
    ['a field the action does not take', { action: 'play', url: 'https://example.com' }],
    ['a step before the first', { action: 'go_to_step', step: -1 }],
    ['a note that is not one', { action: 'play_notes', notes: [128] }],
    ['no notes', { action: 'play_notes', notes: [] }],
    ['a note held too long', { action: 'play_notes', notes: [60], seconds: 60 }],
    ['an octave the keyboard does not reach', { action: 'set_octave', octave: 5 }],
    ['a tempo out of range', { action: 'set_tempo', bpm: 5000 }],
    ['a level over full', { action: 'set_effects', on: true, drive: { on: true, amount: 2 } }],
    [
      'an effect the rack does not have',
      { action: 'set_effects', on: true, flanger: { on: true } },
    ],
  ])('refuses %s', (_what, action) => {
    expect(() => tool.validate({ actions: [action] })).toThrow(CapabilityValidationError);
    // One bad action refuses the whole call.
    expect(() => tool.validate({ actions: [{ action: 'play' }, action] })).toThrow();
  });

  it('refuses two that each replace the patch, and more than it takes in one call', () => {
    expect(() =>
      tool.validate({ actions: [{ action: 'default_patch' }, { action: 'go_to_step', step: 1 }] })
    ).toThrow(CapabilityValidationError);
    const many = Array.from({ length: MAX_PAGE_ACTIONS + 1 }, () => ({ action: 'play' }));
    expect(() => tool.validate({ actions: many })).toThrow();
  });

  it('says nothing was done when there were no actions, or no synth', async () => {
    expect((await call([])).error?.code).toBe('empty_actions');
    const lost = await tool.execute(tool.validate({ actions: [{ action: 'play' }] }), {
      userId: 'u',
      agentId: 'a',
    });
    expect(lost.success).toBe(false);
  });
});

describe('what it tells the tutor', () => {
  const note = async (actions: unknown[], sound = true) =>
    (await call(actions, testPage({ sound }))).data?.note;

  it('what happens at once', async () => {
    expect(await note([{ action: 'open', view: 'scope' }])).toBe(
      'The page does the actions now, and tells the learner if one is not possible.'
    );
  });

  it('that a step waits for a press, with all that follows it', async () => {
    const said = await note([
      { action: 'open', view: 'scope' },
      { action: 'go_to_step', step: 3 },
      { action: 'play' },
    ]);
    expect(said).toContain('go_to_step waits for the learner to press its button, and so does');
    expect(said).toContain('The page does the rest now');
    // The play that waits with the step is not also said to wait for the sound.
    expect(
      await note([{ action: 'go_to_step', step: 3 }, { action: 'play' }], false)
    ).not.toContain('sound is off');
  });

  it('that playing waits when the sound is off', async () => {
    expect(await note([{ action: 'play' }], false)).toContain('sound is off');
    expect(await note([{ action: 'play' }])).not.toContain('sound is off');
  });
});
