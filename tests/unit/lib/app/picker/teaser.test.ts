/**
 * What a Coming Soon synth's page shows beside its waitlist (`f-choose-a-synth` t-465).
 *
 * @see lib/app/picker/teaser.ts
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/app/catalogue/read', () => ({ listSynths: vi.fn() }));
vi.mock('@/lib/app/bank/read', () => ({ listBank: vi.fn() }));
vi.mock('@/lib/auth/utils', () => ({ getServerSession: vi.fn() }));
vi.mock('@/lib/logging', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));
vi.mock('@/lib/db/client', () => ({ prisma: { bankInstrumentSynth: { findFirst: vi.fn() } } }));

import { listSynths, type CatalogueSynth, type ComingSoonSynth } from '@/lib/app/catalogue/read';
import { GUEST_PREVIEW } from '@/lib/app/catalogue/scope';
import { PLAY_NOW, playInstead, readTeaser, teaserFacts } from '@/lib/app/picker/teaser';
import { getSynthDef } from '@/lib/app/synths/defs';
import { prisma } from '@/lib/db/client';
import { logger } from '@/lib/logging';

const SOON: ComingSoonSynth = {
  id: 'tb-303',
  name: 'TB-303',
  maker: 'Roland',
  year: 1981,
  heritage: 'The original Computer Controlled Bass Line',
  summary: 'One oscillator.',
  kind: 'sequencer',
  design: 'neutral',
  comingSoon: true,
};
const plays = (id: string, kind: string | null): CatalogueSynth => {
  const { comingSoon: _soon, ...synth } = SOON;
  return { ...synth, id, name: id, kind, definitionVersion: 1, soundCount: 3 };
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(listSynths).mockResolvedValue([plays('model-d', 'mono'), plays('crave', 'sequencer')]);
  vi.mocked(prisma.bankInstrumentSynth.findFirst).mockResolvedValue({
    instrumentId: 'roland-tb-303',
  } as never);
});

describe('playInstead', () => {
  it('offers its own kind first, then the rest in order, and no more than a row of them', () => {
    const all = [
      plays('a', 'poly'),
      plays('b', 'mono'),
      plays('c', 'poly'),
      plays('d', 'mono'),
      plays('e', 'poly'),
    ];
    expect(playInstead({ kind: 'mono' }, all).map((s) => s.id)).toEqual(['b', 'd', 'a', 'c']);
    expect(playInstead({ kind: 'mono' }, all)).toHaveLength(PLAY_NOW);
  });

  it('keeps the catalogue’s order for one of no known kind', () => {
    expect(
      playInstead({ kind: null }, [plays('a', 'poly'), plays('b', null)]).map((s) => s.id)
    ).toEqual(['a', 'b']);
  });
});

describe('teaserFacts', () => {
  const def = (id: string) => {
    const found = getSynthDef(id);
    if (!found) throw new Error(`${id} is not registered`);
    return found;
  };

  it('says its kind, its controls and its patch points, and leaves out what it has none of', () => {
    const crave = def('crave');
    const facts = teaserFacts({ heritage: 'A copy', kind: 'semi-modular' }, crave);
    expect(facts).toEqual([
      { label: 'What it is', value: 'A copy' },
      { label: 'Kind', value: 'Semi-modular' },
      { label: 'Controls', value: String(crave.controls.filter((c) => !c.ui).length) },
      { label: 'Patching', value: `${crave.jacks.length} patch points` },
    ]);
    const bare = teaserFacts({ heritage: '', kind: null }, { controls: [], jacks: [] });
    expect(bare).toEqual([]);
  });

  it('names a sequencer of its own', () => {
    expect(teaserFacts({ heritage: '', kind: null }, def('subharmonicon'))).toContainEqual({
      label: 'Sequencer',
      value: 'One of its own',
    });
  });
});

describe('readTeaser', () => {
  it('has the panel’s size, the databank’s record, and only synths the guest can play', async () => {
    const teaser = await readTeaser(SOON, GUEST_PREVIEW);
    expect(listSynths).toHaveBeenCalledExactlyOnceWith(GUEST_PREVIEW);
    expect(teaser.picture).toEqual({ width: expect.any(Number), height: expect.any(Number) });
    expect(teaser.instrumentId).toBe('roland-tb-303');
    expect(teaser.playNow.map((s) => [s.synthId, s.href, s.state])).toEqual([
      ['crave', '/synths/crave', 'plays'],
      ['model-d', '/synths/model-d', 'plays'],
    ]);
  });

  it('leaves out what it cannot read, logged, and the page still has the rest', async () => {
    vi.mocked(listSynths).mockRejectedValue(new Error('down'));
    vi.mocked(prisma.bankInstrumentSynth.findFirst).mockRejectedValue(new Error('down'));
    const teaser = await readTeaser(SOON, GUEST_PREVIEW);
    expect(teaser).toMatchObject({ playNow: [], instrumentId: null });
    expect(teaser.facts.length).toBeGreaterThan(0);
    expect(logger.warn).toHaveBeenCalledTimes(2);
  });
});
