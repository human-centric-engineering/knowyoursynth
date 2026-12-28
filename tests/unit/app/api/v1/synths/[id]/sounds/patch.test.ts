/**
 * GET /api/v1/synths/:id/sounds/:slug — one library patch, to play it from Home (`f-play-anywhere` t-479).
 *
 * Runs the real read (`lib/app/catalogue/patch-to-play.ts`) and the real scope rules over a mocked database holding a row
 * the seed would write for Model D. Who is asking is `getCatalogueScope`'s answer, mocked here. The database's own
 * filtering is not run, so a row it answers with by mistake has to be refused by the rules on the row.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { GET } from '@/app/api/v1/synths/[id]/sounds/[slug]/route';
import { FULL_CATALOGUE, getCatalogueScope, GUEST_PREVIEW } from '@/lib/app/catalogue/scope';
import { PatternSchema } from '@/lib/app/sequencer/pattern';
import { importPhrase } from '@/lib/app/sequencer/import';
import { presetState } from '@/lib/app/synths/lib/patch';
import { getSynthDef } from '@/lib/app/synths/defs';
import { synthRows } from '@/tests/helpers/synth-detail';
import {
  assertErrorResponse,
  assertSuccessResponse,
  createMockRequest,
  parseJsonResponse,
} from '@/tests/helpers/api';

vi.mock('@/lib/app/catalogue/scope', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/app/catalogue/scope')>()),
  getCatalogueScope: vi.fn(),
}));
vi.mock('@/lib/db/client', () => ({ prisma: { synthSound: { findFirst: vi.fn() } } }));

const { prisma } = await import('@/lib/db/client');
const row = synthRows('model-d').stored.sounds[0];
const riff = importPhrase(row.phrase as never);

interface Over {
  sound?: Record<string, unknown>;
  synth?: Record<string, unknown>;
  patterns?: unknown[];
}
/** The database holds this one patch, on a live synth and chosen for the preview unless a case says otherwise. */
const holds = ({ sound = {}, synth = {}, patterns = [] }: Over = {}) =>
  vi.mocked(prisma.synthSound.findFirst).mockResolvedValue({
    ...row,
    synthId: 'model-d',
    tryMe: true,
    synth: { listed: true, tryMe: 'LIVE', design: 'neutral', ...synth },
    patterns,
    ...sound,
  } as never);

const place = (pattern: unknown, status = 'enabled') => ({
  patternId: 'p1',
  order: 0,
  pattern: { status, pattern },
});

const ask = (id = 'model-d', slug = row.slug, headers: Record<string, string> = {}) =>
  GET(createMockRequest({ url: `http://x/api/v1/synths/${id}/sounds/${slug}`, headers }), {
    params: Promise.resolve({ id, slug }),
  });
const AnswerSchema = z.object({ data: z.record(z.string(), z.unknown()) });
const patch = async () => {
  const body = AnswerSchema.parse(await parseJsonResponse(await ask()));
  return body.data;
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getCatalogueScope).mockResolvedValue(FULL_CATALOGUE);
  holds();
});

describe('what it answers with', () => {
  it('is the finished panel and the riff, and none of the library', async () => {
    const res = await ask();
    assertSuccessResponse(await parseJsonResponse(res.clone()));
    const def = getSynthDef('model-d')!;
    const got = await patch();
    expect(got).toMatchObject({ synthId: 'model-d', slug: row.slug, name: row.name });
    expect(got.phrase).toEqual(row.phrase);
    expect(got.pattern).toBeNull();
    expect(got.fx).toBeNull();
    // The panel as the synth's page has it with the patch open.
    const { values } = got.panel as { values: Record<string, unknown> };
    expect(Object.keys(values).sort()).toEqual(Object.keys(presetState(def, null).values).sort());
    expect(JSON.stringify(got).length).toBeLessThan(20_000);
  });

  it('has the whole pattern only where its default plays more than the riff, and its effects either way', async () => {
    const fx = { on: true, echo: 0.3 };
    const plain = PatternSchema.parse(riff);
    holds({ patterns: [place(plain)] });
    expect((await patch()).pattern).toBeNull();

    const twoParts = { ...plain, parts: [plain.parts[0], plain.parts[0]], chain: [0, 1] };
    holds({ patterns: [place(twoParts)] });
    expect((await patch()).pattern).toMatchObject({ chain: [0, 1] });

    // Disabled, it is nobody's default.
    holds({ patterns: [place({ ...twoParts, fx }, 'disabled')] });
    expect(await patch()).toMatchObject({ pattern: null, fx: null });
  });

  it('has the sound’s own effects over its default pattern’s (`f-patch-effects`)', async () => {
    const own = { reverb: { size: 0.5, mix: 0.2 } };
    const patterns = { delay: { time: 0.4, feedback: 0.3, mix: 0.25 } };
    const pattern = { ...PatternSchema.parse(riff), fx: patterns };
    holds({ patterns: [place(pattern)] });
    expect((await patch()).fx).toEqual(patterns);
    holds({ sound: { fx: own }, patterns: [place(pattern)] });
    expect((await patch()).fx).toEqual(own);
  });

  it('is revalidated by ETag, and kept by no shared cache', async () => {
    const res = await ask();
    const etag = res.headers.get('ETag')!;
    expect(etag).toBeTruthy();
    expect(res.headers.get('Cache-Control') ?? '').not.toMatch(/public|max-age=[1-9]/);
    expect((await ask('model-d', row.slug, { 'if-none-match': etag })).status).toBe(304);
  });
});

describe('who is served it', () => {
  const refused = async (res: Response) => {
    expect(res.status).toBe(404);
    assertErrorResponse(await parseJsonResponse(res), 'NOT_FOUND');
  };

  it('gives a guest in the preview a chosen patch on a live synth', async () => {
    vi.mocked(getCatalogueScope).mockResolvedValue(GUEST_PREVIEW);
    expect((await ask()).status).toBe(200);
  });

  it('gives a guest nothing on a synth that is not live, nor a patch not chosen for the preview', async () => {
    vi.mocked(getCatalogueScope).mockResolvedValue(GUEST_PREVIEW);
    holds({ synth: { tryMe: 'COMING_SOON' } });
    await refused(await ask());
    holds({ sound: { tryMe: false } });
    await refused(await ask());
  });

  it('gives someone signed in both of those', async () => {
    holds({ synth: { tryMe: 'COMING_SOON' }, sound: { tryMe: false } });
    expect((await ask()).status).toBe(200);
  });

  it('is the same 404 for an unlisted synth, an unknown one, a patch that is not there and a malformed address', async () => {
    holds({ synth: { listed: false } });
    await refused(await ask());
    await refused(await ask('no-such-synth'));
    await refused(await ask('model-d', '../secrets'));
    vi.mocked(prisma.synthSound.findFirst).mockResolvedValue(null);
    await refused(await ask());
  });
});
