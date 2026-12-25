/**
 * The synth route, `/synths/[id]`: the compiled-in definition plus what the catalogue says about it, read through
 * the same read layer the API serves.
 *
 * @see app/(panel)/synths/[id]/page.tsx
 */

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidElement } from 'react';
import type { ReactElement } from 'react';
import { notFound } from 'next/navigation';

import SynthRoute, { generateMetadata } from '@/app/(panel)/synths/[id]/page';
import { getComingSoonSynth, getSynthDetail, listCatalogue } from '@/lib/app/catalogue/read';
import { listFamilies } from '@/lib/app/families/read';
import type { SynthFamily } from '@/lib/app/families/read';
import type { CatalogueSynth, ComingSoonSynth, SynthDetail } from '@/lib/app/catalogue/read';
import { FULL_CATALOGUE, getCatalogueScope, GUEST_PREVIEW } from '@/lib/app/catalogue/scope';
import { ComingSoon } from '@/components/app/synth/coming-soon';

// who is asking: the whole catalogue unless a case says a guest in try-me (`f-try-me` t-401)
vi.mock('@/lib/app/catalogue/scope', () => import('@/tests/helpers/catalogue-scope'));

// The videos section's count is the links read layer's, tested there (`tests/unit/lib/app/links/read.test.ts`).
vi.mock('@/lib/app/links/read', () => ({
  summarisePublicLinks: vi.fn(async () => ({ count: 0, kinds: [] })),
  summariseSoundLinks: vi.fn(async () => ({})),
  summariseSongLinks: vi.fn(async () => new Map()),
}));
vi.mock('next/navigation', () => ({
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));

vi.mock('@/components/app/synth/synth.css', () => ({}));

vi.mock('@/components/app/synth/synth-page', () => ({
  SynthPage: () => null,
}));

vi.mock('@/lib/app/catalogue/read', () => ({
  getComingSoonSynth: vi.fn(),
  getSynthDetail: vi.fn(),
  listCatalogue: vi.fn(),
  isPlayable: (entry: object) => !('comingSoon' in entry),
}));

// The waitlist forms a guest is handed (t-403): which ones, and when, are their own test (guest-waitlist.test.tsx).
const GUEST_FORM = vi.hoisted(() => ({ form: 'guest' }));
vi.mock('@/lib/auth/signup-mode', () => ({ isInviteOnly: () => true }));
vi.mock('@/lib/app/picker/teaser', () => ({
  readTeaser: vi.fn(async (synth: { id: string }, scope: unknown) => ({ about: synth.id, scope })),
}));
vi.mock('@/components/app/try-me/guest-waitlist', () => ({
  guestWaitlist: vi.fn(async () => GUEST_FORM),
  teaserWaitlist: vi.fn(async (id: string) => ({ form: 'teaser', id })),
}));

vi.mock('@/lib/app/families/read', () => ({
  listFamilies: vi.fn(),
}));

// The site's picker settings (t-329): read in process, the defaults when that fails (its own test).
const PICKER_SITE = vi.hoisted(() => ({ group: 'name' }));
vi.mock('@/lib/app/picker/site-settings', () => ({
  sitePickerForPage: vi.fn(async () => PICKER_SITE),
}));

const props = (id: string, view?: string | string[], sound?: string | string[]) => ({
  params: Promise.resolve({ id }),
  searchParams: Promise.resolve({
    ...(view === undefined ? {} : { view }),
    ...(sound === undefined ? {} : { sound }),
  }),
});

const DETAIL = {
  synth: { id: 'model-d' },
  sounds: [],
  lineage: null,
  notes: {},
} as unknown as SynthDetail;
const LIST = [{ id: 'model-d' }, { id: 'minimoog' }] as unknown as CatalogueSynth[];
const SOON = [{ id: 'sub-37', comingSoon: true }] as unknown as ComingSoonSynth[];
const FAMILIES = [{ id: 'model-d', members: [] }] as unknown as SynthFamily[];

const render = async (
  id: string,
  view?: string | string[],
  sound?: string | string[]
): Promise<ReactElement> => {
  const el = await SynthRoute(props(id, view, sound));
  if (!isValidElement(el)) throw new Error('expected an element');
  return el;
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getSynthDetail).mockResolvedValue(DETAIL);
  vi.mocked(listCatalogue).mockResolvedValue([LIST[0], ...SOON, LIST[1]]);
  vi.mocked(listFamilies).mockResolvedValue(FAMILIES);
  vi.mocked(getComingSoonSynth).mockResolvedValue(null);
});

describe('/synths/[id]', () => {
  it('404s an id the registry does not have, before any read', async () => {
    await expect(SynthRoute(props('no-such-synth'))).rejects.toThrow('NEXT_NOT_FOUND');
    expect(notFound).toHaveBeenCalled();
    expect(getSynthDetail).not.toHaveBeenCalled();
    expect(listCatalogue).not.toHaveBeenCalled();
    expect(listFamilies).not.toHaveBeenCalled();
  });

  it('lists every synth alone when the families cannot be read, rather than failing the page', async () => {
    vi.mocked(listFamilies).mockRejectedValue(new Error('no such table'));
    expect((await render('model-d')).props).toMatchObject({ synths: LIST, families: [] });
  });

  it("reads the synth and the list through the catalogue read layer, for the viewer's scope", async () => {
    await render('model-d');
    expect(getSynthDetail).toHaveBeenCalledWith('model-d', FULL_CATALOGUE);
    expect(listCatalogue).toHaveBeenCalledWith(FULL_CATALOGUE);
    expect(listFamilies).toHaveBeenCalledWith(FULL_CATALOGUE);

    vi.mocked(getCatalogueScope).mockResolvedValueOnce(GUEST_PREVIEW);
    await render('model-d');
    expect(getSynthDetail).toHaveBeenLastCalledWith('model-d', GUEST_PREVIEW);
    expect(listCatalogue).toHaveBeenLastCalledWith(GUEST_PREVIEW);
    expect(listFamilies).toHaveBeenLastCalledWith(GUEST_PREVIEW);
  });

  it('404s when the catalogue does not serve it (not listed)', async () => {
    vi.mocked(getSynthDetail).mockResolvedValue(null);
    await expect(SynthRoute(props('model-d'))).rejects.toThrow('NEXT_NOT_FOUND');
  });

  it('shows a guest in try-me a Coming Soon synth’s teaser, not the panel and not a 404 (f-try-me t-401)', async () => {
    const teaser = { id: 'model-d', name: 'Model D', comingSoon: true } as ComingSoonSynth;
    vi.mocked(getCatalogueScope).mockResolvedValueOnce(GUEST_PREVIEW);
    vi.mocked(getSynthDetail).mockResolvedValue(null);
    vi.mocked(getComingSoonSynth).mockResolvedValue(teaser);

    const el = await render('model-d');

    expect(el.type).toBe(ComingSoon);
    // with the waitlist form, this synth chosen (t-403)
    // the invitation line only while sign-ups are by invitation
    expect(el.props).toEqual({
      synth: teaser,
      teaser: { about: 'model-d', scope: GUEST_PREVIEW },
      waitlist: { form: 'teaser', id: 'model-d' },
      inviteOnly: true,
    });
    expect(getComingSoonSynth).toHaveBeenCalledWith('model-d', GUEST_PREVIEW);
    expect(notFound).not.toHaveBeenCalled();
    // read alone: none of the panel's reads would be shown
    expect(getSynthDetail).not.toHaveBeenCalled();
    expect(listCatalogue).not.toHaveBeenCalled();
  });

  it("passes the detail, the listed synths, the picker's site settings and the view to the page, keyed by synth", async () => {
    const el = await render('model-d', 'long,outline');
    expect(el.props).toEqual({
      detail: DETAIL,
      // the catalogue split: what plays, in order, and the Coming Soon ones for the picker's last group (t-403)
      synths: LIST,
      comingSoon: SOON,
      guestWaitlist: GUEST_FORM,
      families: FAMILIES,
      pickerSite: PICKER_SITE,
      viewParam: 'long,outline',
      soundParam: null,
      mineParam: null,
      memberParam: null,
    });
    expect(el.key).toBe('model-d');
  });

  it('passes no view as null', async () => {
    expect((await render('model-d')).props).toMatchObject({ viewParam: null });
  });

  it('passes an array view as null', async () => {
    expect((await render('model-d', ['long', 'outline'])).props).toMatchObject({
      viewParam: null,
    });
  });

  it('passes a view longer than 32 characters as null, and one of 32 as it is', async () => {
    expect((await render('model-d', 'x'.repeat(33))).props).toMatchObject({ viewParam: null });
    expect((await render('model-d', 'x'.repeat(32))).props).toMatchObject({
      viewParam: 'x'.repeat(32),
    });
  });

  it('passes the sound query to the page, and an array or one over 128 characters as null', async () => {
    expect((await render('model-d', undefined, 'wobble')).props).toMatchObject({
      soundParam: 'wobble',
      viewParam: null,
    });
    expect((await render('model-d', undefined, ['a', 'b'])).props).toMatchObject({
      soundParam: null,
    });
    expect((await render('model-d', undefined, 'x'.repeat(129))).props).toMatchObject({
      soundParam: null,
    });
  });

  it('opens a guest in try-me on the first ticked sound when `?sound=` names one they are not served (f-try-me t-401)', async () => {
    const ticked = {
      ...DETAIL,
      sounds: [{ id: 'fat-bass' }, { id: 'wobble' }],
    } as unknown as SynthDetail;
    vi.mocked(getSynthDetail).mockResolvedValue(ticked);

    vi.mocked(getCatalogueScope).mockResolvedValueOnce(GUEST_PREVIEW);
    expect((await render('model-d', undefined, 'unticked')).props).toMatchObject({
      soundParam: 'fat-bass',
    });
    vi.mocked(getCatalogueScope).mockResolvedValueOnce(GUEST_PREVIEW);
    expect((await render('model-d', undefined, 'wobble')).props).toMatchObject({
      soundParam: 'wobble',
    });
    // the Default patch is no library sound, and a guest may open it
    vi.mocked(getCatalogueScope).mockResolvedValueOnce(GUEST_PREVIEW);
    expect((await render('model-d', undefined, 'default-patch')).props).toMatchObject({
      soundParam: 'default-patch',
    });
    // signed in, or try-me off: the page's own rule for a sound it does not have
    expect((await render('model-d', undefined, 'unticked')).props).toMatchObject({
      soundParam: 'unticked',
    });
  });

  it('passes a sound id of the user (`?mine=`), and anything that cannot be one as null', async () => {
    const mine = async (q: unknown) =>
      (
        await SynthRoute({
          params: Promise.resolve({ id: 'model-d' }),
          searchParams: Promise.resolve({ mine: q as string }),
        })
      ).props as { mineParam: string | null };
    expect((await mine('cmabc123')).mineParam).toBe('cmabc123');
    expect((await mine('../admin')).mineParam).toBeNull();
    expect((await mine(['a', 'b'])).mineParam).toBeNull();
    expect((await mine('x'.repeat(41))).mineParam).toBeNull();
  });

  it('passes an unmodelled member (`?member=`) to open straight onto, and anything that cannot be a slug as null', async () => {
    const member = async (q: unknown) => {
      const el = await SynthRoute({
        params: Promise.resolve({ id: 'model-d' }),
        searchParams: Promise.resolve({ member: q as string }),
      });
      return { key: el.key, ...(el.props as { memberParam: string | null }) };
    };
    // Keyed by the synth, not the member: going to the blank panel and back keeps the page, and the panel on it.
    expect(await member('minimoog')).toMatchObject({ key: 'model-d', memberParam: 'minimoog' });
    expect((await member('Minimoog')).memberParam).toBeNull();
    expect((await member('../admin')).memberParam).toBeNull();
    expect((await member(['a', 'b'])).memberParam).toBeNull();
    expect((await member('x'.repeat(65))).memberParam).toBeNull();
  });

  it('lets a failed read reach the error boundary', async () => {
    vi.mocked(getSynthDetail).mockRejectedValue(new Error('db down'));
    await expect(SynthRoute(props('model-d'))).rejects.toThrow('db down');
  });
});

describe('the synth routes have no loading boundary', () => {
  // A loading.tsx wraps the page in Suspense, so Next streams the response (status 200) before the page's notFound()
  // runs: an unknown synth would become a soft 404. Checked by `curl -w %{http_code}` on /synths/nope.
  it.each(['app/(panel)/synths/loading.tsx', 'app/(panel)/synths/[id]/loading.tsx'])(
    '%s does not exist',
    (file) => {
      expect(existsSync(join(process.cwd(), file))).toBe(false);
    }
  );
});

describe('generateMetadata', () => {
  it('titles the page with the definition name', async () => {
    const { title } = await generateMetadata(props('model-d'));
    expect(title).toBe('Model D');
  });

  it('titles an unknown id plainly, and does not echo it', async () => {
    const { title } = await generateMetadata(props('<b>x</b>'));
    expect(title).toBe('Synth');
  });
});
