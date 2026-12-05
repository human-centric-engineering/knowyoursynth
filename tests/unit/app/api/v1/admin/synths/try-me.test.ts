/**
 * Unit Tests: the try-me preview's admin routes (`f-try-me` t-400).
 *
 * Real routes, real `withAdminAuth` and the real `lib/app/catalogue/try-me.ts`, over a small stateful fake of the
 * synth, sound, family and switch tables. Pins:
 *
 * - every route is admin only, and a refused request writes and audits nothing;
 * - the switch is off with no row, writes the one row, and is audited only when it changes;
 * - a family's state is read from its modelled members (`mixed` when they differ), and setting it writes every
 *   modelled member or, when refused, none;
 * - a synth in a family is never set alone (refused, naming the family); a synth in none is;
 * - ticked sounds are replaced whole, and a slug the synth does not have is refused with nothing written;
 * - the family and lone-synth writes take the families lock, and the sounds write the synth's.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import type { NextRequest } from 'next/server';
import { INSTALL_ORG_ID } from '@/lib/tenancy/constants';

const mockEnv = vi.hoisted(() => ({ TENANCY_MODE: 'single' }));
vi.mock('@/lib/env', () => ({ env: mockEnv }));
const mockGetSession = vi.hoisted(() => vi.fn());
vi.mock('@/lib/auth/config', () => ({ auth: { api: { getSession: mockGetSession } } }));
vi.mock('next/headers', () => ({ headers: vi.fn(() => Promise.resolve(new Headers())) }));

type State = 'LIVE' | 'COMING_SOON';
interface SynthRow {
  id: string;
  name: string;
  maker: string;
  listed: boolean;
  order: number;
  tryMe: State;
}
interface SoundRow {
  synthId: string;
  slug: string;
  name: string;
  order: number;
  tryMe: boolean;
}
interface MemberRow {
  familyId: string;
  slug: string;
  order: number;
  synthId: string | null;
}
interface FamilyRow {
  id: string;
  name: string;
}

const db = vi.hoisted(() => ({
  settings: null as { id: string; enabled: boolean } | null,
  synths: [] as SynthRow[],
  sounds: [] as SoundRow[],
  families: [] as FamilyRow[],
  members: [] as MemberRow[],
  locks: [] as string[],
}));

const mockPrisma = vi.hoisted(() => {
  const synthOf = (id: string) => db.synths.find((s) => s.id === id) ?? null;
  const familyOfSynth = (id: string) => {
    const m = db.members.find((x) => x.synthId === id);
    return m ? db.families.find((f) => f.id === m.familyId)! : null;
  };
  const familyView = (f: FamilyRow) => ({
    id: f.id,
    name: f.name,
    members: db.members
      .filter((m) => m.familyId === f.id && m.synthId !== null)
      .sort((a, b) => a.order - b.order)
      .map((m) => ({ synthId: m.synthId, synth: { tryMe: synthOf(m.synthId!)!.tryMe } })),
  });
  const soundsOf = (synthId: string) =>
    db.sounds.filter((s) => s.synthId === synthId).sort((a, b) => a.order - b.order);
  const matchSlug = (slug: string, where: { in?: string[]; notIn?: string[] }) =>
    where.in ? where.in.includes(slug) : !where.notIn!.includes(slug);

  return {
    $transaction: vi.fn(),
    $queryRaw: vi.fn(async (strings: TemplateStringsArray) => {
      db.locks.push(strings.join('?'));
      return [];
    }),
    tryMeSettings: {
      findUnique: vi.fn(async () => (db.settings ? { enabled: db.settings.enabled } : null)),
      upsert: vi.fn(
        async ({
          create,
          update,
        }: {
          create: { id: string; enabled: boolean };
          update: { enabled: boolean };
        }) => {
          db.settings = db.settings ? { ...db.settings, ...update } : { ...create };
          return db.settings;
        }
      ),
    },
    synthFamily: {
      findMany: vi.fn(async () =>
        [...db.families].sort((a, b) => a.name.localeCompare(b.name)).map(familyView)
      ),
      findUnique: vi.fn(async ({ where }: { where: { id: string } }) => {
        const f = db.families.find((x) => x.id === where.id);
        return f ? familyView(f) : null;
      }),
    },
    synth: {
      findMany: vi.fn(async () =>
        [...db.synths]
          .sort((a, b) => a.order - b.order)
          .map((s) => {
            const m = db.members.find((x) => x.synthId === s.id);
            return {
              id: s.id,
              name: s.name,
              maker: s.maker,
              listed: s.listed,
              tryMe: s.tryMe,
              familyMember: m ? { familyId: m.familyId } : null,
              sounds: soundsOf(s.id).map(({ slug, name, tryMe }) => ({ slug, name, tryMe })),
            };
          })
      ),
      findUnique: vi.fn(async ({ where }: { where: { id: string } }) => {
        const s = synthOf(where.id);
        if (!s) return null;
        const family = familyOfSynth(s.id);
        return {
          maker: s.maker,
          name: s.name,
          tryMe: s.tryMe,
          familyMember: family ? { family: { id: family.id, name: family.name } } : null,
        };
      }),
      update: vi.fn(async ({ where, data }: { where: { id: string }; data: { tryMe: State } }) => {
        synthOf(where.id)!.tryMe = data.tryMe;
      }),
      updateMany: vi.fn(
        async ({ where, data }: { where: { id: { in: string[] } }; data: { tryMe: State } }) => {
          for (const s of db.synths) if (where.id.in.includes(s.id)) s.tryMe = data.tryMe;
        }
      ),
    },
    synthSound: {
      findMany: vi.fn(async ({ where }: { where: { synthId: string } }) =>
        soundsOf(where.synthId).map(({ slug, tryMe }) => ({ slug, tryMe }))
      ),
      updateMany: vi.fn(
        async ({
          where,
          data,
        }: {
          where: { synthId: string; slug: { in?: string[]; notIn?: string[] } };
          data: { tryMe: boolean };
        }) => {
          for (const s of db.sounds)
            if (s.synthId === where.synthId && matchSlug(s.slug, where.slug)) s.tryMe = data.tryMe;
        }
      ),
    },
  };
});
mockPrisma.$transaction.mockImplementation(async (fn: (tx: unknown) => unknown) => fn(mockPrisma));
vi.mock('@/lib/db/client', () => ({ prisma: mockPrisma }));

vi.mock('@/lib/app/synths/defs', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/app/synths/defs')>()),
  // `ghost` stands for a catalogue row the registry has no definition for.
  getSynthDef: vi.fn((id: string) => (id === 'ghost' ? null : { id })),
}));

const mockLogAdminAction = vi.hoisted(() => vi.fn());
vi.mock('@/lib/orchestration/audit/admin-audit-logger', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/orchestration/audit/admin-audit-logger')>()),
  logAdminAction: mockLogAdminAction,
}));
const mockLog = vi.hoisted(() => ({
  info: vi.fn(),
  warn: vi.fn(),
  error: vi.fn(),
  debug: vi.fn(),
}));
vi.mock('@/lib/api/context', () => ({ getRouteLogger: vi.fn(async () => mockLog) }));
vi.mock('@/lib/logging', () => ({ logger: mockLog }));

import { GET, PUT } from '@/app/api/v1/admin/synths/try-me/route';
import { PUT as putFamily } from '@/app/api/v1/admin/synths/try-me/families/[id]/route';
import { PUT as putSynth } from '@/app/api/v1/admin/synths/try-me/synths/[id]/route';
import { PUT as putSounds } from '@/app/api/v1/admin/synths/try-me/synths/[id]/sounds/route';
import type { AdminTryMe } from '@/lib/app/catalogue/try-me';
import { createMockAuthSession } from '@/tests/helpers/auth';

function session(role: 'USER' | 'ADMIN') {
  const base = createMockAuthSession();
  return {
    ...base,
    session: { ...base.session, activeOrgId: INSTALL_ORG_ID },
    user: { ...base.user, role },
  };
}

const BASE = '/api/v1/admin/synths/try-me';
function request(method: string, url: string, body?: unknown) {
  return new Request(`http://localhost${url}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  }) as unknown as NextRequest;
}
const params = (id: string) => ({ params: Promise.resolve({ id }) });

async function json<T = unknown>(res: Response) {
  return JSON.parse(await res.text()) as { success: boolean; data: T; error?: { message: string } };
}

const stateOf = (id: string) => db.synths.find((s) => s.id === id)!.tryMe;
const tickedOf = (synthId: string) =>
  db.sounds.filter((s) => s.synthId === synthId && s.tryMe).map((s) => s.slug);

beforeEach(() => {
  vi.clearAllMocks();
  mockGetSession.mockResolvedValue(session('ADMIN'));
  db.settings = null;
  db.locks = [];
  const synth = (id: string, name: string, order: number, listed = true): SynthRow => ({
    id,
    name,
    maker: 'Maker',
    listed,
    order,
    tryMe: 'COMING_SOON',
  });
  db.synths = [
    synth('model-d', 'Model D', 1),
    synth('minimoog-model-d', 'Model D (2016)', 2),
    synth('d-mini', 'D MINI', 3),
    synth('odyssey', 'Odyssey', 4),
    synth('ghost', 'Ghost', 5, false),
  ];
  db.sounds = ['bass', 'lead', 'pad'].map((slug, i) => ({
    synthId: 'model-d',
    slug,
    name: slug.toUpperCase(),
    order: i,
    tryMe: false,
  }));
  db.families = [
    { id: 'minimoog', name: 'Minimoog' },
    { id: 'blank', name: 'Blank' },
  ];
  db.members = [
    { familyId: 'minimoog', slug: 'model-d', order: 0, synthId: 'model-d' },
    { familyId: 'minimoog', slug: 'minimoog', order: 1, synthId: null },
    { familyId: 'minimoog', slug: 'minimoog-2016', order: 2, synthId: 'minimoog-model-d' },
    { familyId: 'minimoog', slug: 'd-mini', order: 3, synthId: 'd-mini' },
    { familyId: 'blank', slug: 'only', order: 0, synthId: null },
  ];
});

describe('admin only', () => {
  it('refuses a signed-in user who is not an admin on every route, writing and auditing nothing', async () => {
    mockGetSession.mockResolvedValue(session('USER'));
    const responses = [
      await GET(request('GET', BASE)),
      await PUT(request('PUT', BASE, { enabled: true })),
      await putFamily(
        request('PUT', `${BASE}/families/minimoog`, { state: 'live' }),
        params('minimoog')
      ),
      await putSynth(
        request('PUT', `${BASE}/synths/odyssey`, { state: 'live' }),
        params('odyssey')
      ),
      await putSounds(
        request('PUT', `${BASE}/synths/model-d/sounds`, { slugs: ['bass'] }),
        params('model-d')
      ),
    ];
    expect(responses.map((r) => r.status)).toEqual([403, 403, 403, 403, 403]);
    expect(db.settings).toBeNull();
    expect(db.synths.every((s) => s.tryMe === 'COMING_SOON')).toBe(true);
    expect(tickedOf('model-d')).toEqual([]);
    expect(mockLogAdminAction).not.toHaveBeenCalled();
  });

  it('refuses a request with no session', async () => {
    mockGetSession.mockResolvedValue(null);
    expect((await PUT(request('PUT', BASE, { enabled: true }))).status).toBe(401);
    expect(db.settings).toBeNull();
  });
});

describe('the switch', () => {
  it('is off with no row, and on once an admin turns it on, audited with before and after', async () => {
    expect((await json<AdminTryMe>(await GET(request('GET', BASE)))).data.enabled).toBe(false);

    const res = await PUT(request('PUT', BASE, { enabled: true }));
    expect(res.status).toBe(200);
    expect((await json(res)).data).toEqual({ enabled: true });
    expect(db.settings).toEqual({ id: 'site', enabled: true });
    expect(mockLogAdminAction).toHaveBeenCalledOnce();
    expect(mockLogAdminAction.mock.calls[0][0]).toMatchObject({
      action: 'try_me.switch',
      entityType: 'try_me',
      entityId: 'site',
      changes: { enabled: { from: false, to: true } },
    });
    expect((await json<AdminTryMe>(await GET(request('GET', BASE)))).data.enabled).toBe(true);
  });

  it('audits nothing for a save that changes nothing', async () => {
    await PUT(request('PUT', BASE, { enabled: false }));
    expect(mockLogAdminAction).not.toHaveBeenCalled();
  });

  it('refuses a body that is not exactly { enabled: boolean }', async () => {
    for (const body of [{}, { enabled: 'yes' }, { enabled: true, extra: 1 }]) {
      expect((await PUT(request('PUT', BASE, body))).status, JSON.stringify(body)).toBe(400);
    }
    expect(db.settings).toBeNull();
  });
});

describe('GET /api/v1/admin/synths/try-me', () => {
  it('lists every family with its modelled members, and every synth with its family and sounds', async () => {
    db.sounds[1].tryMe = true;
    const { data } = await json<AdminTryMe>(await GET(request('GET', BASE)));

    expect(data.families).toEqual([
      { id: 'blank', name: 'Blank', state: 'coming-soon', synthIds: [] },
      {
        id: 'minimoog',
        name: 'Minimoog',
        state: 'coming-soon',
        synthIds: ['model-d', 'minimoog-model-d', 'd-mini'],
      },
    ]);
    expect(data.synths.map((s) => [s.id, s.familyId, s.playable, s.listed])).toEqual([
      ['model-d', 'minimoog', true, true],
      ['minimoog-model-d', 'minimoog', true, true],
      ['d-mini', 'minimoog', true, true],
      ['odyssey', null, true, true],
      ['ghost', null, false, false],
    ]);
    expect(data.synths[0].sounds).toEqual([
      { slug: 'bass', name: 'BASS', tryMe: false },
      { slug: 'lead', name: 'LEAD', tryMe: true },
      { slug: 'pad', name: 'PAD', tryMe: false },
    ]);
  });

  it('reads a family whose members differ as mixed', async () => {
    db.synths.find((s) => s.id === 'd-mini')!.tryMe = 'LIVE';
    const { data } = await json<AdminTryMe>(await GET(request('GET', BASE)));
    expect(data.families.find((f) => f.id === 'minimoog')!.state).toBe('mixed');
  });
});

describe('PUT /api/v1/admin/synths/try-me/families/:id', () => {
  it('sets every modelled member live, leaves other synths alone, takes the families lock and audits', async () => {
    const res = await putFamily(
      request('PUT', `${BASE}/families/minimoog`, { state: 'live' }),
      params('minimoog')
    );
    expect(res.status).toBe(200);
    expect(['model-d', 'minimoog-model-d', 'd-mini'].map(stateOf)).toEqual([
      'LIVE',
      'LIVE',
      'LIVE',
    ]);
    expect(stateOf('odyssey')).toBe('COMING_SOON');
    expect(db.locks.some((sql) => sql.includes('synth_family') && sql.includes('FOR UPDATE'))).toBe(
      true
    );
    expect(mockLogAdminAction.mock.calls[0][0]).toMatchObject({
      action: 'try_me.family',
      entityType: 'synth_family',
      entityId: 'minimoog',
      changes: { tryMe: { from: 'coming-soon', to: 'live' } },
    });
  });

  it('brings a mixed family back to one state', async () => {
    db.synths.find((s) => s.id === 'd-mini')!.tryMe = 'LIVE';
    await putFamily(
      request('PUT', `${BASE}/families/minimoog`, { state: 'coming-soon' }),
      params('minimoog')
    );
    expect(['model-d', 'minimoog-model-d', 'd-mini'].map(stateOf)).toEqual([
      'COMING_SOON',
      'COMING_SOON',
      'COMING_SOON',
    ]);
    expect(mockLogAdminAction.mock.calls[0][0].changes).toEqual({
      tryMe: { from: 'mixed', to: 'coming-soon' },
    });
  });

  it('refuses a family with no modelled member, writing and auditing nothing', async () => {
    const res = await putFamily(
      request('PUT', `${BASE}/families/blank`, { state: 'live' }),
      params('blank')
    );
    expect(res.status).toBe(400);
    expect(mockPrisma.synth.updateMany).not.toHaveBeenCalled();
    expect(mockLogAdminAction).not.toHaveBeenCalled();
  });

  it('answers 404 for an unknown family and 400 for an unknown state', async () => {
    expect(
      (await putFamily(request('PUT', `${BASE}/families/nope`, { state: 'live' }), params('nope')))
        .status
    ).toBe(404);
    expect(
      (
        await putFamily(
          request('PUT', `${BASE}/families/minimoog`, { state: 'hidden' }),
          params('minimoog')
        )
      ).status
    ).toBe(400);
    expect(db.synths.every((s) => s.tryMe === 'COMING_SOON')).toBe(true);
  });
});

describe('PUT /api/v1/admin/synths/try-me/synths/:id', () => {
  it('sets a synth in no family, under the families lock, and audits', async () => {
    const res = await putSynth(
      request('PUT', `${BASE}/synths/odyssey`, { state: 'live' }),
      params('odyssey')
    );
    expect(res.status).toBe(200);
    expect((await json(res)).data).toEqual({ state: 'live' });
    expect(stateOf('odyssey')).toBe('LIVE');
    expect(db.locks.some((sql) => sql.includes('synth_family'))).toBe(true);
    expect(mockLogAdminAction.mock.calls[0][0]).toMatchObject({
      action: 'try_me.synth',
      entityType: 'synth',
      entityId: 'odyssey',
      changes: { tryMe: { from: 'coming-soon', to: 'live' } },
    });
  });

  it('refuses a family member on its own, naming the family, and writes nothing', async () => {
    const res = await putSynth(
      request('PUT', `${BASE}/synths/d-mini`, { state: 'live' }),
      params('d-mini')
    );
    expect(res.status).toBe(400);
    expect((await json(res)).error?.message).toContain('Minimoog');
    expect(stateOf('d-mini')).toBe('COMING_SOON');
    expect(mockLogAdminAction).not.toHaveBeenCalled();
  });

  it('answers 404 for an unknown synth', async () => {
    expect(
      (await putSynth(request('PUT', `${BASE}/synths/nope`, { state: 'live' }), params('nope')))
        .status
    ).toBe(404);
  });
});

describe('PUT /api/v1/admin/synths/try-me/synths/:id/sounds', () => {
  const put = (id: string, body: unknown) =>
    putSounds(request('PUT', `${BASE}/synths/${id}/sounds`, body), params(id));

  it('replaces the ticked sounds whole, in library order, under the synth lock, and audits', async () => {
    db.sounds[0].tryMe = true; // bass ticked before
    const res = await put('model-d', { slugs: ['pad', 'lead'] });
    expect(res.status).toBe(200);
    expect((await json(res)).data).toEqual({ slugs: ['lead', 'pad'] });
    expect(tickedOf('model-d')).toEqual(['lead', 'pad']);
    expect(db.locks.some((sql) => sql.includes('FROM synth WHERE'))).toBe(true);
    expect(mockLogAdminAction.mock.calls[0][0]).toMatchObject({
      action: 'try_me.sounds',
      entityType: 'synth',
      entityId: 'model-d',
      changes: { tryMeSounds: { from: ['bass'], to: ['lead', 'pad'] } },
    });
  });

  it('unticks every sound for an empty list', async () => {
    db.sounds.forEach((s) => (s.tryMe = true));
    await put('model-d', { slugs: [] });
    expect(tickedOf('model-d')).toEqual([]);
  });

  it('refuses a slug the synth does not have, naming it, and writes nothing', async () => {
    const res = await put('model-d', { slugs: ['bass', 'missing'] });
    expect(res.status).toBe(400);
    expect((await json(res)).error?.message).toContain('missing');
    expect(mockPrisma.synthSound.updateMany).not.toHaveBeenCalled();
    expect(tickedOf('model-d')).toEqual([]);
    expect(mockLogAdminAction).not.toHaveBeenCalled();
  });

  it('refuses a slug sent twice, and answers 404 for an unknown synth', async () => {
    expect((await put('model-d', { slugs: ['bass', 'bass'] })).status).toBe(400);
    expect((await put('nope', { slugs: [] })).status).toBe(404);
    expect(mockPrisma.synthSound.updateMany).not.toHaveBeenCalled();
  });
});
