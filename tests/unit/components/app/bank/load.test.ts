/**
 * What the databank pages read: the list rows and the names, from the bank and catalogue read layers.
 *
 * @see components/app/bank/load.ts
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readBank, readBrowseLists, readNames } from '@/components/app/bank/load';
import { browseLists } from '@/components/app/bank/lists';
import { loadBank } from '@/lib/app/bank/read';
import { listSoundNames, listSynths } from '@/lib/app/catalogue/read';
import { loadBankData } from '@/prisma/seeds/app-knowyoursynth/bank-data';
import { FULL_CATALOGUE, getCatalogueScope, GUEST_PREVIEW } from '@/lib/app/catalogue/scope';

// who is asking: the whole catalogue unless a case says a guest in try-me (`f-try-me` t-401)
vi.mock('@/lib/app/catalogue/scope', () => import('@/tests/helpers/catalogue-scope'));

vi.mock('@/lib/app/bank/read', () => ({ loadBank: vi.fn() }));
vi.mock('@/lib/app/catalogue/read', () => ({ listSynths: vi.fn(), listSoundNames: vi.fn() }));

const bank = loadBankData();
const SYNTHS = [{ id: 'model-d', maker: 'Behringer', name: 'Model D' }];

beforeEach(() => {
  vi.mocked(loadBank).mockResolvedValue(bank);
  vi.mocked(listSynths).mockResolvedValue(SYNTHS as never);
  vi.mocked(listSoundNames).mockResolvedValue({ 'model-d': { a: 'A sound' } });
});

describe('load', () => {
  it('reads the bank from the read layer', async () => {
    expect(await readBank()).toBe(bank);
  });

  it('works the list rows out with the listed synths as the ones "in this app"', async () => {
    expect(await readBrowseLists()).toEqual(browseLists(bank, new Set(['model-d'])));
  });

  it('names the listed synths and their sounds', async () => {
    const names = await readNames();
    expect(names.synths.get('model-d')).toEqual({ maker: 'Behringer', name: 'Model D' });
    expect(names.sounds).toEqual({ 'model-d': { a: 'A sound' } });
    expect(names.artists.get('kraftwerk')).toBe('Kraftwerk');
    expect(listSynths).toHaveBeenCalledWith(FULL_CATALOGUE);
    expect(listSoundNames).toHaveBeenCalledWith(FULL_CATALOGUE);
  });

  it('reads the synths and sounds a guest in try-me may load, for the "Load a sound in this style" links (f-try-me t-401)', async () => {
    // which sounds a guest is served is the read layer's answer, tested in `tests/unit/lib/app/catalogue/read.test.ts`
    vi.mocked(getCatalogueScope).mockResolvedValue(GUEST_PREVIEW);
    vi.mocked(listSoundNames).mockImplementation(
      async (scope): Promise<Record<string, Record<string, string>>> =>
        scope.preview ? { 'model-d': { a: 'A sound' } } : { 'model-d': { a: 'A sound', b: 'B' } }
    );

    const names = await readNames();

    expect(listSoundNames).toHaveBeenCalledWith(GUEST_PREVIEW);
    expect(listSynths).toHaveBeenCalledWith(GUEST_PREVIEW);
    expect(names.sounds).toEqual({ 'model-d': { a: 'A sound' } });
    vi.mocked(getCatalogueScope).mockResolvedValue(FULL_CATALOGUE);
  });
});
