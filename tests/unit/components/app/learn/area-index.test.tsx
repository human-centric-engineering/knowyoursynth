// @vitest-environment happy-dom

/**
 * The Sound Design Intro routes (`f-learn` t-375, t-376): the area's index lists its one lesson, and the lesson's
 * route serves Part 1 with the synths that have a lesson map (`lessonSynths`), or a 404 when none is left.
 *
 * @see components/app/learn/area-index.tsx
 * @see components/app/learn/lesson-synths.ts
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';

const { getSynthDef, getListedSynthDesign, loggerError, notFound } = vi.hoisted(() => ({
  getSynthDef: vi.fn(),
  getListedSynthDesign: vi.fn(),
  loggerError: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));
vi.mock('@/lib/app/synths/defs', () => ({ getSynthDef }));
vi.mock('@/lib/app/catalogue/read', () => ({ getListedSynthDesign }));
vi.mock('@/lib/logging', () => ({ logger: { error: loggerError } }));
vi.mock('next/navigation', () => ({ notFound }));
vi.mock('@/components/app/learn/sound-design-lesson', () => ({
  SoundDesignLesson: ({
    synths,
    part,
  }: {
    synths: { maker: string; name: string; design: string }[];
    part: 1 | 2;
  }) => (
    <ul aria-label={`Part ${part}`}>
      {synths.map((s) => (
        <li key={s.name}>
          {s.maker} {s.name} ({s.design})
        </li>
      ))}
    </ul>
  ),
}));

import IndexRoute, { metadata as indexMetadata } from '@/app/(public)/sound-design-intro/page';
import LessonRoute, {
  metadata as lessonMetadata,
} from '@/app/(public)/sound-design-intro/approaching-sound-design/page';
import PartTwoRoute, {
  metadata as partTwoMetadata,
} from '@/app/(public)/sound-design-intro/approaching-sound-design/going-further/page';
import { learnSitemapPaths } from '@/components/app/learn/sitemap';
import { LESSON_MAPS } from '@/lib/app/learn/maps';

afterEach(cleanup);

/** The definitions read as the Model D's alone: every other synth on the picker reads as unknown. */
const onlyModelD = () =>
  getSynthDef.mockImplementation((id: string) =>
    id === 'model-d' ? { id: 'model-d', name: 'Model D', maker: 'Behringer' } : null
  );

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
    expect(screen.getByRole('link', { name: /Part 1\s*The basics/ })).toHaveAttribute(
      'href',
      '/sound-design-intro/approaching-sound-design'
    );
    expect(screen.getByRole('link', { name: /Part 2\s*Going further/ })).toHaveAttribute(
      'href',
      '/sound-design-intro/approaching-sound-design/going-further'
    );
  });

  it('serves Part 2 on its own page, and lists both parts in the sitemap', async () => {
    onlyModelD();
    getListedSynthDesign.mockResolvedValue('faithful');
    expect(partTwoMetadata.title).toBe('How to approach sound design: going further');
    render(await PartTwoRoute());
    expect(screen.getByRole('list', { name: 'Part 2' })).toHaveTextContent(
      'Behringer Model D (faithful)'
    );
    cleanup();
    render(await LessonRoute());
    expect(screen.getByRole('list', { name: 'Part 1' })).toBeInTheDocument();
    expect(learnSitemapPaths().map((p) => p.path)).toEqual([
      '/sound-design-intro',
      '/sound-design-intro/approaching-sound-design',
      '/sound-design-intro/approaching-sound-design/going-further',
    ]);

    getSynthDef.mockImplementation(() => null);
    await expect(PartTwoRoute()).rejects.toThrow('NEXT_NOT_FOUND');
  });

  it('serves Part 1 with a picker of the synths that have a lesson map, in the maps’ order', async () => {
    getSynthDef.mockImplementation((id: string) => ({ id, name: id, maker: 'Maker' }));
    getListedSynthDesign.mockResolvedValue('faithful');
    expect(lessonMetadata.title).toBe('How to approach sound design');
    render(await LessonRoute());
    expect(
      within(screen.getByRole('list', { name: 'Part 1' }))
        .getAllByRole('listitem')
        .map((li) => li.textContent)
    ).toEqual(LESSON_MAPS.map((m) => `Maker ${m.synthId} (faithful)`));
  });

  it('draws a synth neutral when the catalogue does not list it or cannot be read', async () => {
    onlyModelD();
    getListedSynthDesign.mockResolvedValue(null);
    render(await LessonRoute());
    expect(screen.getByText('Behringer Model D (neutral)')).toBeInTheDocument();
    cleanup();

    const failure = new Error('database down');
    getListedSynthDesign.mockRejectedValue(failure);
    render(await LessonRoute());
    expect(screen.getByText('Behringer Model D (neutral)')).toBeInTheDocument();
    expect(loggerError).toHaveBeenCalledWith(
      'Sound design lesson: the panel design could not be read, drawn neutral',
      failure,
      { synthId: 'model-d' }
    );
  });

  it('is not found when no synth it can be shown on is left', async () => {
    getSynthDef.mockImplementation(() => null);
    await expect(LessonRoute()).rejects.toThrow('NEXT_NOT_FOUND');
  });
});
