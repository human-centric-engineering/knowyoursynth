// @vitest-environment happy-dom

/**
 * The Sound Design Intro routes (`f-learn` t-375): the area's index lists its one lesson, and the lesson's route
 * serves Part 1 on the Model D, or a 404 when the synth it is drawn on is gone.
 *
 * @see components/app/learn/area-index.tsx
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

const { lessonPanel, getSynthDef, notFound } = vi.hoisted(() => ({
  lessonPanel: vi.fn(),
  getSynthDef: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));
vi.mock('@/components/app/learn/lesson-panel', () => ({ lessonPanel }));
vi.mock('@/lib/app/synths/defs', () => ({ getSynthDef }));
vi.mock('next/navigation', () => ({ notFound }));
vi.mock('@/components/app/learn/part-one', () => ({
  PartOne: ({ synthName }: { synthName: string }) => <p>{synthName}</p>,
}));

import IndexRoute, { metadata as indexMetadata } from '@/app/(public)/sound-design-intro/page';
import LessonRoute, {
  metadata as lessonMetadata,
} from '@/app/(public)/sound-design-intro/approaching-sound-design/page';

afterEach(cleanup);

describe('Sound Design Intro', () => {
  it('lists the first lesson on the area’s index', () => {
    expect(indexMetadata.title).toBe('Sound Design Intro');
    render(<IndexRoute />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Sound Design Intro' })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /How to approach sound design/ })).toHaveAttribute(
      'href',
      '/sound-design-intro/approaching-sound-design'
    );
  });

  it('serves Part 1 drawn on the Model D', async () => {
    getSynthDef.mockReturnValue({ id: 'model-d', name: 'Model D', maker: 'Behringer' });
    lessonPanel.mockResolvedValue({ svg: '<g/>', controls: [] });
    expect(lessonMetadata.title).toBe('How to approach sound design');
    render(await LessonRoute());
    expect(getSynthDef).toHaveBeenCalledWith('model-d');
    expect(screen.getByText('Behringer Model D')).toBeInTheDocument();
    // The panel's drawing is in the page once, from the server, not handed to the client lesson.
    expect(document.getElementById('kys-learn-panel')?.innerHTML).toBe('<g></g>');
  });

  it('is not found when the synth it is drawn on is gone', async () => {
    getSynthDef.mockReturnValue(null);
    await expect(LessonRoute()).rejects.toThrow('NEXT_NOT_FOUND');
  });
});
