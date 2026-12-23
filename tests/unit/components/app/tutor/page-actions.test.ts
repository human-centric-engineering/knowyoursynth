/**
 * What the page takes from a `use_page` result, and how it says each action (t-438).
 *
 * @see components/app/tutor/page-actions.ts
 */
import { describe, expect, it } from 'vitest';
import {
  actionLabel,
  actionSaid,
  askLabel,
  readPageActions,
  withEffects,
} from '@/components/app/tutor/page-actions';
import { synth, testPage } from '@/tests/helpers/tutor';

const def = synth('model-d');
const result = (actions: unknown, over: object = {}) => ({
  success: true,
  data: { synthId: def.id, version: def.version, actions, note: 'x', ...over },
});
const PLAY = [{ action: 'play' }];
const fx = testPage().effects;

describe('readPageActions', () => {
  it('reads a use_page result for this synth', () => {
    expect(readPageActions(def, 'use_page', result(PLAY))).toEqual(PLAY);
  });

  it.each([
    ['another tool', 'get_panel', result(PLAY)],
    ['a refusal', 'use_page', { success: false, error: { code: 'x', message: 'y' } }],
    ['another synth', 'use_page', result(PLAY, { synthId: 'tb-303' })],
    ['another version', 'use_page', result(PLAY, { version: def.version + 1 })],
    ['no actions', 'use_page', result([])],
    ['an action off the list', 'use_page', result([...PLAY, { action: 'delete_patch' }])],
    [
      'two that replace the patch',
      'use_page',
      result([{ action: 'default_patch' }, { action: 'restore_patch' }]),
    ],
    ['nonsense', 'use_page', 'play'],
  ])('does nothing with %s', (_what, slug, r) => {
    expect(readPageActions(def, slug, r)).toBeNull();
  });
});

describe('how an action is said', () => {
  it('joins what one button does', () => {
    expect(askLabel([{ action: 'go_to_step', step: 3 }, { action: 'play' }])).toBe(
      'Go to step 3, then play'
    );
    expect(actionLabel({ action: 'set_octave', octave: 1 })).toBe('Set the octave to +1');
  });

  it('names the effects that are on once set', () => {
    const next = withEffects(fx, {
      action: 'set_effects',
      on: true,
      delay: { on: true, mix: 0.9 },
    });
    expect(next.delay).toEqual({ ...fx.delay, on: true, mix: 0.9 });
    // What it does not name stays as it was.
    expect(next.chorus).toEqual(fx.chorus);
    expect(actionSaid({ action: 'set_effects', on: true }, next)).toBe('Effects on: chorus, delay');
    expect(actionSaid({ action: 'set_effects', on: false }, { ...next, on: false })).toBe(
      'Effects off'
    );
  });
});
