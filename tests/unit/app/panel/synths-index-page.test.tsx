/**
 * `/synths` (`f-choose-a-synth` t-464): hands what the viewer's list is to the page's component, read once.
 *
 * @see app/(panel)/synths/page.tsx
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactElement } from 'react';

import SynthsRoute, { metadata } from '@/app/(panel)/synths/page';
import { ChooseSynth } from '@/components/app/choose/choose-synth';
import { readSynthList } from '@/lib/app/picker/read';

vi.mock('@/components/app/choose/choose-synth', () => ({ ChooseSynth: () => null }));
vi.mock('@/lib/app/picker/read', () => ({ readSynthList: vi.fn() }));

beforeEach(() => {
  vi.clearAllMocks();
});

describe('/synths', () => {
  it('reads the whole list once and passes it on as it is', async () => {
    const list = {
      entries: [],
      kinds: [],
      sort: 'maker',
      order: 'name',
      mayChange: true,
      lists: null,
    };
    vi.mocked(readSynthList).mockResolvedValue(list as never);

    const el = (await SynthsRoute()) as ReactElement;

    expect(el.type).toBe(ChooseSynth);
    expect(el.props).toEqual({ list });
    expect(readSynthList).toHaveBeenCalledOnce();
  });

  it('has a title, a description, and one address however it is narrowed', () => {
    expect(metadata.title).toBe('Choose a synth');
    expect(metadata.description).toContain('Every synth');
    expect(metadata.alternates).toEqual({ canonical: '/synths' });
  });
});
