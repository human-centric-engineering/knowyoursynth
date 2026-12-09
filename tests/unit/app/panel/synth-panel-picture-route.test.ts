/**
 * A synth's panel as a large picture, for the try-me home page's hero (`f-try-me` t-405). Pins:
 *
 * - with no sound, any listed synth's panel at its starting values, the same for everyone (`public, no-cache`);
 * - with `?sound=`, the panel at that library sound as the synth page opens it, only when the viewer's scope serves
 *   it, and `private, no-cache` since the answer depends on who asks;
 * - a sound the viewer is not served (a guest in try-me, an unticked one) is a 404 with nothing drawn;
 * - a request carrying the ETag gets a 304 and nothing is drawn; a panel that cannot be drawn is a 404;
 * - past 120 a minute from one IP, a 429 with nothing read or drawn (t-417), another IP still served.
 *
 * @see app/(panel)/synths/[id]/panel.png/route.ts
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';

const { getListedSynthDesign, getServedSound, panelPicture } = vi.hoisted(() => ({
  getListedSynthDesign: vi.fn(),
  getServedSound: vi.fn(),
  panelPicture: vi.fn(),
}));
vi.mock('@/lib/app/catalogue/read', () => ({ getListedSynthDesign, getServedSound }));
vi.mock('@/components/app/sharing/panel-picture', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/components/app/sharing/panel-picture')>()),
  panelPicture,
}));
vi.mock('@/lib/app/catalogue/scope', () => import('@/tests/helpers/catalogue-scope'));

import { GET } from '@/app/(panel)/synths/[id]/panel.png/route';
import {
  NOT_DRAWN_SECONDS,
  pictureKey,
  type PictureState,
} from '@/components/app/sharing/panel-picture';
import { getCatalogueScope, GUEST_PREVIEW } from '@/lib/app/catalogue/scope';
import {
  panelPictureLimiter,
  panelPictureLimitKey,
} from '@/components/app/sharing/panel-picture-limit';
import { getSynthDef } from '@/lib/app/synths/defs';
import { presetState } from '@/lib/app/synths/lib/patch';

const modelD = getSynthDef('model-d')!;
const PNG = Buffer.from('a png');
// a control the sound turns, to a value away from its start
const control = Object.keys(modelD.init)[0];
const preset = {
  id: 'fat-bass',
  name: 'Fat bass',
  steps: [{ set: { [control]: 0.123 } }],
  phrase: undefined,
};

const get = (id: string, query = '', headers: Record<string, string> = {}) =>
  GET(new Request(`http://localhost/synths/${id}/panel.png${query}`, { headers }), {
    params: Promise.resolve({ id }),
  });

beforeEach(() => {
  vi.clearAllMocks();
  // the IP a request with no forwarding headers is counted under
  panelPictureLimiter.reset(panelPictureLimitKey('127.0.0.1'));
  vi.mocked(getCatalogueScope).mockResolvedValue(GUEST_PREVIEW);
  getListedSynthDesign.mockResolvedValue('faithful');
  getServedSound.mockResolvedValue({ preset, design: 'neutral' });
  panelPicture.mockResolvedValue(PNG);
});

describe('GET /synths/[id]/panel.png', () => {
  it("serves a listed synth's panel at its Default patch, in its design, to anyone", async () => {
    const res = await get('model-d');
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('image/png');
    expect(res.headers.get('Cache-Control')).toBe('public, no-cache');
    // as the synth page opens with no sound: the Default patch over init, its cables included
    const start = presetState(modelD);
    const state: PictureState = {
      values: start.values,
      cables: start.cables.map(({ from, to }) => [from, to]),
    };
    expect(state.values).not.toEqual({});
    expect(res.headers.get('ETag')).toBe(pictureKey(modelD, 'faithful', state));
    expect(panelPicture).toHaveBeenCalledWith(modelD, 'faithful', state);
    expect(getServedSound).not.toHaveBeenCalled();
    expect(Buffer.from(await res.arrayBuffer())).toEqual(PNG);
  });

  it('is a 404 for a synth the catalogue does not list, or the registry does not have', async () => {
    getListedSynthDesign.mockResolvedValue(null);
    expect((await get('model-d')).status).toBe(404);
    expect((await get('not-a-synth')).status).toBe(404);
    expect(panelPicture).not.toHaveBeenCalled();
  });

  it('draws the panel at a sound the viewer is served, read through their scope, kept private', async () => {
    const res = await get('model-d', '?sound=fat-bass');
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('private, no-cache');
    expect(getServedSound).toHaveBeenCalledWith('model-d', 'fat-bass', GUEST_PREVIEW);
    const [, design, state] = panelPicture.mock.calls[0] as [
      unknown,
      string,
      { values: Record<string, unknown> },
    ];
    expect(design).toBe('neutral');
    expect(state.values[control]).toBe(0.123);
  });

  it('is a 404 for a sound the viewer is not served, with nothing drawn', async () => {
    getServedSound.mockResolvedValue(null);
    const res = await get('model-d', '?sound=unticked');
    expect(res.status).toBe(404);
    expect(res.headers.get('Cache-Control')).toBe('private, no-cache');
    expect(panelPicture).not.toHaveBeenCalled();
  });

  it('is a 404 for an empty or overlong sound, without a read', async () => {
    expect((await get('model-d', '?sound=')).status).toBe(404);
    expect((await get('model-d', `?sound=${'x'.repeat(121)}`)).status).toBe(404);
    expect(getServedSound).not.toHaveBeenCalled();
  });

  it('answers a request that has the picture already with a 304 and no drawing', async () => {
    const first = await get('model-d', '?sound=fat-bass');
    const etag = first.headers.get('ETag')!;
    panelPicture.mockClear();
    const res = await get('model-d', '?sound=fat-bass', { 'If-None-Match': etag });
    expect(res.status).toBe(304);
    expect(res.headers.get('Cache-Control')).toBe('private, no-cache');
    expect(panelPicture).not.toHaveBeenCalled();
  });

  it('compares tags weakly, among several: a held tag without its W/ still matches', async () => {
    const etag = (await get('model-d')).headers.get('ETag')!;
    panelPicture.mockClear();
    const strong = etag.replace(/^W\//, '');
    const res = await get('model-d', '', { 'If-None-Match': `"other", ${strong}` });
    expect(res.status).toBe(304);
    expect(panelPicture).not.toHaveBeenCalled();
  });

  it('is a 404, cached for as long as the failure is remembered, when the panel will not draw', async () => {
    panelPicture.mockResolvedValue(null);
    const res = await get('model-d');
    expect(res.status).toBe(404);
    expect(res.headers.get('Cache-Control')).toBe(`public, max-age=${NOT_DRAWN_SECONDS}`);
  });

  it('answers past 120 requests a minute from one IP with a 429, reading and drawing nothing (t-417)', async () => {
    const from = (ip: string) => ({ 'x-forwarded-for': ip });
    for (let i = 0; i < 120; i++) {
      expect((await get('model-d', '', from('203.0.113.7'))).status).toBe(200);
    }
    vi.clearAllMocks();
    const refused = await get('model-d', '', from('203.0.113.7'));
    expect(refused.status).toBe(429);
    expect(refused.headers.get('Retry-After')).toBeTruthy();
    expect(getListedSynthDesign).not.toHaveBeenCalled();
    expect(panelPicture).not.toHaveBeenCalled();
    // the cap is per IP: someone else is still served
    expect((await get('model-d', '', from('203.0.113.8'))).status).toBe(200);
    panelPictureLimiter.reset(panelPictureLimitKey('203.0.113.7'));
    panelPictureLimiter.reset(panelPictureLimitKey('203.0.113.8'));
  });
});
