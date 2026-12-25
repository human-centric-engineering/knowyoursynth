/**
 * `/synths/[id]/s/[slug]`: a shared sound's page, its metadata and its social card (`f-sharing` h2).
 *
 * The reads are fakes; the definitions are the real registry's, so the card's colours are checked against each
 * synth's own theme. Pins:
 *
 * - a link and a published sound render the synth page with the sound, as the catalogue serves the synth (its design
 *   included);
 * - private, unknown and on another synth are each the 404, and so is a synth the registry or catalogue lacks;
 * - a link share is `noindex`; a published sound is canonical at its address;
 * - the card's colours are the synth's theme, so two synths give two cards, and the byline is the read's;
 * - the card carries the sound's panel, drawn in the synth's design from the catalogue (t-50).
 *
 * The panel picture itself is `panel-image.test.ts`'s; here it is a fake.
 *
 * @see app/(panel)/synths/[id]/s/[slug]/page.tsx
 * @see app/(panel)/synths/[id]/s/[slug]/opengraph-image.tsx
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const { imageResponse } = vi.hoisted(() => ({ imageResponse: vi.fn() }));
// The videos section's count is the links read layer's, tested there (`tests/unit/lib/app/links/read.test.ts`).
vi.mock('@/lib/app/links/read', () => ({
  summarisePublicLinks: vi.fn(async () => ({ count: 0, kinds: [] })),
  summariseSoundLinks: vi.fn(async () => ({})),
  summariseSongLinks: vi.fn(async () => new Map()),
}));
vi.mock('next/og', () => ({
  ImageResponse: class {
    constructor(element: ReactElement, options: unknown) {
      imageResponse(element, options);
    }
  },
}));
// the suite's setup makes notFound a no-op; here it throws, as Next's does
vi.mock('next/navigation', () => ({
  notFound: vi.fn(() => {
    throw new Error('NEXT_HTTP_ERROR_FALLBACK;404');
  }),
}));
vi.mock('@/components/app/synth/synth-page', () => ({ SynthPage: () => null }));
const mockCatalogue = vi.hoisted(() => vi.fn());

// The waitlist forms a guest is handed (t-403): which ones, and when, are their own test (guest-waitlist.test.tsx).
vi.mock('@/lib/auth/signup-mode', () => ({ isInviteOnly: () => true }));
vi.mock('@/lib/app/picker/teaser', () => ({
  readTeaser: vi.fn(async (synth: { id: string }, scope: unknown) => ({ about: synth.id, scope })),
}));
vi.mock('@/components/app/try-me/guest-waitlist', () => ({
  guestWaitlist: vi.fn(async () => null),
  teaserWaitlist: vi.fn(async (id: string) => ({ form: 'teaser', id })),
}));
vi.mock('@/lib/app/catalogue/read', () => ({
  getComingSoonSynth: vi.fn(async () => null),
  getSynthDetail: vi.fn(),
  listCatalogue: mockCatalogue,
  isPlayable: (entry: object) => !('comingSoon' in entry),
  // what plays, read from the same mock: the other routes here (and the social card) still read it alone
  listSynths: vi.fn(async (scope: unknown) =>
    ((await mockCatalogue(scope)) as object[]).filter((e) => !('comingSoon' in e))
  ),
}));
vi.mock('@/lib/app/sounds/public', () => ({ getSharedSound: vi.fn() }));
vi.mock('@/components/app/sharing/panel-image', () => ({
  panelPng: vi.fn(async () => ({ png: Buffer.from('png'), width: 1104, height: 395 })),
}));

import SharedSoundRoute, { generateMetadata } from '@/app/(panel)/synths/[id]/s/[slug]/page';
import Image from '@/app/(panel)/synths/[id]/s/[slug]/opengraph-image';
import { panelPng } from '@/components/app/sharing/panel-image';
import { SocialCard } from '@/components/app/sharing/social-card';
import { SynthPage } from '@/components/app/synth/synth-page';
import { getComingSoonSynth, getSynthDetail, listCatalogue } from '@/lib/app/catalogue/read';
import { ComingSoon } from '@/components/app/synth/coming-soon';
import type { CatalogueSynth, ComingSoonSynth, SynthDetail } from '@/lib/app/catalogue/read';
import { getSharedSound } from '@/lib/app/sounds/public';
import { FULL_CATALOGUE, getCatalogueScope, GUEST_PREVIEW } from '@/lib/app/catalogue/scope';
import type { PublicSound } from '@/lib/app/sounds/data';
import { getSynthDef } from '@/lib/app/synths/defs';

// who is asking: the whole catalogue unless a case says a guest in try-me (`f-try-me` t-401)
vi.mock('@/lib/app/catalogue/scope', () => import('@/tests/helpers/catalogue-scope'));

const SLUG = 'abcdefghjk';

const SOUND: PublicSound = {
  slug: SLUG,
  synthId: 'model-d',
  visibility: 'published',
  name: 'Glass pluck',
  notes: null,
  tags: [],
  publishedAt: '2026-10-16T10:00:00.000Z',
  author: 'patchwork',
  authorProfile: true,
  source: null,
  basedOn: null,
  fromTutor: false,
  lesson: null,
  links: [],
  definitionVersion: 1,
  playable: true,
  panel: { values: {}, cables: [] },
  problems: [],
  fitted: null,
};

const DETAIL = {
  synth: { id: 'model-d', name: 'Model D', design: 'faithful' },
  sounds: [],
} as unknown as SynthDetail;
const SYNTHS = [
  { id: 'model-d', design: 'faithful' },
  { id: 'pro-1', design: 'neutral' },
] as unknown as CatalogueSynth[];

const props = (id: string, slug = SLUG) => ({
  params: Promise.resolve({ id, slug }),
  searchParams: Promise.resolve({}),
});

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getSharedSound).mockResolvedValue(SOUND);
  vi.mocked(getSynthDetail).mockResolvedValue(DETAIL);
  vi.mocked(listCatalogue).mockResolvedValue(SYNTHS);
});

describe('the page', () => {
  it.each(['published', 'link'] as const)(
    'renders the synth page with a %s sound, and the synth as the catalogue serves it',
    async (visibility) => {
      const sound = { ...SOUND, visibility };
      vi.mocked(getSharedSound).mockResolvedValue(sound);
      const el = (await SharedSoundRoute(props('model-d'))) as ReactElement<{
        shared: PublicSound;
        detail: SynthDetail;
      }>;
      expect(el.type).toBe(SynthPage);
      expect(el.props.shared).toBe(sound);
      // the design is the catalogue's, not one the page picks
      expect(el.props.detail.synth.design).toBe('faithful');
      expect(getSharedSound).toHaveBeenCalledWith(SLUG, FULL_CATALOGUE);
    }
  );

  it('is the 404 for a sound the read does not serve (private, unknown, malformed)', async () => {
    vi.mocked(getSharedSound).mockResolvedValue(null);
    await expect(SharedSoundRoute(props('model-d'))).rejects.toThrow(
      /NEXT_HTTP_ERROR_FALLBACK;404/
    );
  });

  it('is the 404 for a sound shared on another synth', async () => {
    await expect(SharedSoundRoute(props('pro-1'))).rejects.toThrow(/404/);
  });

  it('is the 404 for a synth the registry lacks, before any read', async () => {
    await expect(SharedSoundRoute(props('no-such-synth'))).rejects.toThrow(/404/);
    expect(getSharedSound).not.toHaveBeenCalled();
  });

  it('is the 404 for a synth the catalogue does not serve', async () => {
    vi.mocked(getSynthDetail).mockResolvedValue(null);
    await expect(SharedSoundRoute(props('model-d'))).rejects.toThrow(/404/);
  });
});

describe('the metadata', () => {
  it('makes a published sound canonical at its address, and indexable', async () => {
    const meta = await generateMetadata(props('model-d'));
    expect(meta.title).toBe('Glass pluck · Model D');
    expect(meta.description).toContain('by @patchwork');
    expect(meta.alternates?.canonical).toBe(`/synths/model-d/s/${SLUG}`);
    expect(meta.robots).toBeUndefined();
  });

  it('keeps a link share out of search', async () => {
    vi.mocked(getSharedSound).mockResolvedValue({ ...SOUND, visibility: 'link', author: null });
    const meta = await generateMetadata(props('model-d'));
    expect(meta.robots).toEqual({ index: false, follow: false });
    expect(meta.alternates).toBeUndefined();
    expect(meta.description).not.toContain('@');
  });

  it('gives a miss nothing about the sound', async () => {
    vi.mocked(getSharedSound).mockResolvedValue(null);
    expect(await generateMetadata(props('model-d'))).toEqual({ title: 'Not found' });
  });

  it('gives a synth the catalogue does not serve nothing about the sound', async () => {
    vi.mocked(listCatalogue).mockResolvedValue([]);
    expect(await generateMetadata(props('model-d'))).toEqual({ title: 'Not found' });
  });

  it('hides a published sound from a guest in try-me with its Coming Soon synth, showing the synth’s teaser (f-try-me t-401)', async () => {
    // the synths a guest may play are the read layer's answer: here the Pro-One only, so the Model D is Coming Soon
    vi.mocked(getCatalogueScope).mockResolvedValue(GUEST_PREVIEW);
    vi.mocked(listCatalogue).mockImplementation(async (scope) =>
      scope.preview ? ([{ id: 'pro-1' }] as unknown as CatalogueSynth[]) : SYNTHS
    );
    expect(SOUND.visibility).toBe('published');

    expect(await generateMetadata(props('model-d'))).toEqual({ title: 'Not found' });
    const teaser = {
      id: 'model-d',
      name: 'Model D',
      maker: 'Behringer',
      comingSoon: true,
    } as ComingSoonSynth;
    vi.mocked(getComingSoonSynth).mockResolvedValue(teaser);
    const el = (await SharedSoundRoute(props('model-d'))) as ReactElement;
    expect(el.type).toBe(ComingSoon);
    // the invitation line only while sign-ups are by invitation
    expect(el.props).toEqual({
      synth: teaser,
      teaser: { about: 'model-d', scope: GUEST_PREVIEW },
      waitlist: { form: 'teaser', id: 'model-d' },
      inviteOnly: true,
    });
    expect(listCatalogue).toHaveBeenCalledWith(GUEST_PREVIEW);
    expect(getComingSoonSynth).toHaveBeenCalledWith('model-d', GUEST_PREVIEW);
    expect(await generateMetadata(props('model-d'))).toEqual({
      title: `${teaser.maker} ${teaser.name}`,
      robots: { index: false, follow: false },
    });

    // a slug that is no shared sound of this synth is the 404, Coming Soon or not
    vi.mocked(getSharedSound).mockResolvedValue(null);
    await expect(SharedSoundRoute(props('model-d'))).rejects.toThrow(/404/);
    vi.mocked(getSharedSound).mockResolvedValue({ ...SOUND, synthId: 'pro-1' });
    await expect(SharedSoundRoute(props('model-d'))).rejects.toThrow(/404/);
    vi.mocked(getComingSoonSynth).mockResolvedValue(null);
    vi.mocked(getCatalogueScope).mockResolvedValue(FULL_CATALOGUE);
  });
});

describe('the social card', () => {
  it.each(['model-d', 'pro-1'])("draws %s's card in that synth's own theme", async (id) => {
    const def = getSynthDef(id)!;
    vi.mocked(getSharedSound).mockResolvedValue({ ...SOUND, synthId: id });
    await Image({ params: Promise.resolve({ id, slug: SLUG }) });

    const [element] = imageResponse.mock.calls[0] as [ReactElement<Record<string, unknown>>];
    expect(element.type).toBe(SocialCard);
    expect(element.props).toMatchObject({
      name: 'Glass pluck',
      synthName: def.name,
      maker: def.maker,
      author: 'patchwork',
      theme: def.theme,
      panel: { src: `data:image/png;base64,${Buffer.from('png').toString('base64')}`, width: 1104 },
    });
  });

  it("draws the sound's panel in the design the catalogue gives its synth", async () => {
    // a panel no other test draws: drawn panels are kept between requests
    const panel = { values: { 'filter.cutoff': 1 }, cables: [] };
    vi.mocked(getSharedSound).mockResolvedValue({ ...SOUND, panel });
    await Image({ params: Promise.resolve({ id: 'model-d', slug: SLUG }) });
    expect(panelPng).toHaveBeenCalledWith(
      expect.objectContaining({
        def: getSynthDef('model-d'),
        values: panel.values,
        cables: panel.cables,
        design: 'faithful',
        box: { width: 1104, height: 408 },
      })
    );
  });

  it('gives two synths with different faceplates two different cards', () => {
    const a = getSynthDef('model-d')!.theme;
    const b = getSynthDef('pro-1')!.theme;
    expect(a.panel).not.toBe(b.panel);
    const html = (theme: typeof a) =>
      renderToStaticMarkup(
        <SocialCard name="X" synthName="Y" maker="Z" author={null} theme={theme} brand="B" />
      );
    for (const theme of [a, b]) {
      const out = html(theme);
      expect(out).toContain(theme.panel);
      expect(out).toContain(theme.panel2);
      expect(out).toContain(theme.ink);
    }
  });

  it('names the author only when the byline rule gives one', () => {
    const theme = getSynthDef('model-d')!.theme;
    const card = (author: string | null) =>
      renderToStaticMarkup(
        <SocialCard name="X" synthName="Y" maker="Z" author={author} theme={theme} brand="B" />
      );
    expect(card('patchwork')).toContain('@patchwork');
    expect(card(null)).not.toContain('@');
  });

  it('has no card for a sound the page would 404', async () => {
    vi.mocked(getSharedSound).mockResolvedValue({ ...SOUND, synthId: 'pro-1' });
    await expect(Image({ params: Promise.resolve({ id: 'model-d', slug: SLUG }) })).rejects.toThrow(
      /404/
    );
    expect(imageResponse).not.toHaveBeenCalled();
  });

  it('has no card for a sound on a synth the catalogue does not serve', async () => {
    vi.mocked(listCatalogue).mockResolvedValue([{ id: 'pro-1' }] as unknown as CatalogueSynth[]);
    await expect(Image({ params: Promise.resolve({ id: 'model-d', slug: SLUG }) })).rejects.toThrow(
      /404/
    );
    expect(imageResponse).not.toHaveBeenCalled();
  });
});
