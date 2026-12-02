/**
 * The lesson's view of the Model D (`f-learn` t-375): every control it rings, and every control the checklist's
 * "Show me" lights, is on the Model D's definition, and every option the lesson can pick is one its knob has. A
 * renamed control fails here rather than leaving a close-up silently empty. t-376 grows this into the guard over
 * every synth's lesson map.
 *
 * @see lib/app/learn/model-d.ts
 */
import { describe, expect, it } from 'vitest';

import { RANGES, WAVE_SHAPES } from '@/lib/app/learn/illustrate';
import { CHECKLIST } from '@/lib/app/learn/lesson';
import { wordsFor } from '@/lib/app/learn/maker-words';
import { LESSON_SYNTH_ID, NAMED_CONTROLS, SELECTORS } from '@/lib/app/learn/model-d';
import { getSynthDef } from '@/lib/app/synths/defs';

const def = getSynthDef(LESSON_SYNTH_ID);

describe('the lesson on the Model D', () => {
  it('names only controls the Model D has', () => {
    const ids = new Set(def?.controls.map((c) => c.id));
    const named = [...NAMED_CONTROLS, ...CHECKLIST.flatMap((s) => s.controls)];
    expect(named.filter((id) => !ids.has(id))).toEqual([]);
  });

  it('picks only options the selector knobs have, each with a pointer angle', () => {
    const options = (id: string) => {
      const c = def?.controls.find((x) => x.id === id);
      return c && c.kind === 'enum'
        ? c.options.filter((o) => o.a !== undefined).map((o) => o.v)
        : [];
    };
    const wave = Object.keys(SELECTORS).find((id) => SELECTORS[id] === 'wave') ?? '';
    const range = Object.keys(SELECTORS).find((id) => SELECTORS[id] === 'range') ?? '';
    expect(options(wave)).toEqual(expect.arrayContaining([...WAVE_SHAPES]));
    expect(options(range)).toEqual(expect.arrayContaining([...RANGES]));
  });

  it('speaks Moog, though Behringer makes it', () => {
    expect(def?.maker).toBe('Behringer');
    expect(wordsFor(LESSON_SYNTH_ID, 'Behringer')?.brand).toBe('Moog');
    expect(wordsFor('some-synth', 'Moog Music')?.brand).toBe('Moog');
    expect(wordsFor('some-synth', 'Nobody')).toBeNull();
  });
});
