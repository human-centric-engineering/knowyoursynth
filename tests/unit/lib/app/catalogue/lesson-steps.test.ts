/**
 * The titles of a library patch's lesson steps, read for the tutor.
 *
 * @see lib/app/catalogue/lesson-steps.ts
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({ synthSound: { findFirst: vi.fn() } }));
vi.mock('@/lib/db/client', () => ({ prisma: db }));

import { getLessonSteps } from '@/lib/app/catalogue/lesson-steps';

beforeEach(() => {
  db.synthSound.findFirst.mockReset();
});

describe('getLessonSteps', () => {
  it("gives a patch's step titles in order, and nothing else of the step", async () => {
    db.synthSound.findFirst.mockResolvedValue({
      steps: [
        { title: 'Pick a wave', text: 'Turn it.', set: { 'osc1.wave': 'saw' } },
        { title: 'Open the filter' },
      ],
    });
    expect(await getLessonSteps('model-d', 'open-bass')).toEqual([
      'Pick a wave',
      'Open the filter',
    ]);
    expect(db.synthSound.findFirst).toHaveBeenCalledWith({
      where: { synthId: 'model-d', slug: 'open-bass' },
      select: { steps: true },
    });
  });

  it('gives none for a patch the synth does not have, or steps that are not steps', async () => {
    db.synthSound.findFirst.mockResolvedValue(null);
    expect(await getLessonSteps('model-d', 'nope')).toEqual([]);
    db.synthSound.findFirst.mockResolvedValue({ steps: [{ text: 'untitled' }] });
    expect(await getLessonSteps('model-d', 'bad')).toEqual([]);
  });
});
